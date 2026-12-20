import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { campus, random } from './geo.js';
import { shared, surface, surfaceNormal, skyVertex, skyFragment } from './shaders.js';
import { createLake } from './lake-renderer.js';
import { createCampusEnvironment } from './environment.js';
import { fitSunShadow, trackPaint, trackIndices } from './campus-detail.js';
import { contactPass } from './ambient.js';
import { hedgeGeometry, leafCore, leavesGeometry, leavesTexture } from './canopy.js';
import { smaller, distantVegetation } from './low-detail.js';
import { visibilityBatch } from './vegetation.js';
import { createCharacter } from './character.js';
import { actorShadow } from './actor-shadow.js';
import { glazingMaterial, extractGlazing } from './glazing.js';

function geometry(part) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(part.p, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(part.n, 3));
  g.setAttribute('color', new THREE.BufferAttribute(part.c, 3));
  g.setAttribute('surfaceID', new THREE.BufferAttribute(part.m, 1));
  g.setIndex(new THREE.BufferAttribute(part.i, 1));
  g.computeBoundingSphere();
  return g;
}
function noiseTexture() {
  const size = 512,
    data = new Uint8Array(size * size * 4),
    rng = random(1076);
  for (let i = 0; i < data.length; i++) data[i] = rng() * 256;
  const tex = new THREE.DataTexture(data, size, size);
  tex.magFilter = THREE.LinearFilter;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

function contactSheet(model, showPlants) {
  const canvas = document.createElement('canvas'),
    k = 3;
  canvas.width = 768 * k;
  canvas.height = 576 * k;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.scale(k, k);
  ctx.translate(534, 370);
  function trace(p) {
    ctx.moveTo(...p[0]);
    for (let i = 1; i < p.length; i++) ctx.lineTo(...p[i]);
    ctx.closePath();
  }
  ctx.beginPath();
  for (const b of campus.buildings) {
    trace(b.p);
    b.holes?.forEach(trace);
  }
  ctx.lineJoin = 'round';
  for (const [size, a] of [
    [7, 0.045],
    [4, 0.09],
    [2, 0.13],
    [0.74, 0.21],
  ]) {
    ctx.lineWidth = size;
    ctx.strokeStyle = 'rgba(0,0,0,' + a + ')';
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(0,0,0,.23)';
  ctx.fill('evenodd');
  ctx.beginPath();
  for (const b of campus.lakes) trace(b.p);
  ctx.strokeStyle = 'rgba(20,30,18,.25)';
  ctx.lineWidth = 1;
  ctx.stroke();
  if (showPlants) {
    for (const { x, z, r } of model.trees) {
      const grad = ctx.createRadialGradient(x, z, 0.11, x, z, r * 1.47);
      grad.addColorStop(0, 'rgba(22,24,16,.47)');
      grad.addColorStop(0.36, 'rgba(25,32,22,.19)');
      grad.addColorStop(1, 'rgba(32,35,28,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(x - r * 1.52, z - r * 1.52, r * 3.04, r * 3.04);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.flipY = false;
  return tex;
}

export function createRenderer(canvas, model, { lite = false } = {}) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    // In the full path the multisampled target is resolved before the final screen quad.
    antialias: lite,
    powerPreference: 'high-performance',
    alpha: false,
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const scene = new THREE.Scene(),
    layers = {};
  const post = !lite ? contactPass(renderer) : null;
  const maxTexture = renderer.capabilities.maxTextureSize;
  const sun = new THREE.DirectionalLight(0xffebcf, 2.23);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(Math.min(maxTexture, lite ? 2048 : 4096));
  Object.assign(sun.shadow.camera, { left: -392, right: 392, top: 355, bottom: -355, near: 5, far: 1360 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -0.000071;
  // A low resolution shadow texel spans twice as much ground. Keep the
  // basketball surface out of its own shadow at shallow viewing angles.
  sun.shadow.normalBias = sun.shadow.mapSize.x <= 2048 ? 0.25 : 0.145;
  sun.shadow.intensity = 0.98;
  sun.target.position.set(-162, 0, -86);
  const hemi = new THREE.HemisphereLight(0xe0eefb, 0xf0d8b8, 1.84);
  const skyLight = new THREE.AmbientLight(0xfff7f0, 0.18);
  scene.add(sun, sun.target, hemi, skyLight);
  const player = createCharacter();
  const actor = lite ? null : actorShadow(player.root);
  // Static campus shadows stay cached. This contact patch follows the rider.
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader:
        'varying vec2 q; void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec2 q; void main(){gl_FragColor=vec4(.025,.036,.05,.36*pow(max(0.,1.-dot(q,q)),2.));}',
    }),
  );
  shadow.rotation.order = 'YXZ';
  shadow.rotation.x = -Math.PI / 2;
  scene.add(actor?.scene ?? player.root, shadow);
  const sunDir = { value: new THREE.Vector3() },
    twilight = { value: 0 },
    clockS = { value: 0 },
    clay = { value: 0 };
  const grain = { value: noiseTexture() },
    contact = { value: contactSheet(model, true) },
    campusEnv = lite ? null : createCampusEnvironment(model);
  const aoMaps = [null, contact.value];
  const material = new THREE.MeshLambertMaterial({ vertexColors: true });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { clockS, clay, grain, contact, twilight, sunDir });
    if (!lite) {
      shader.defines = { ...shader.defines, CAMPUS_HIGH: 1 };
      Object.assign(shader.uniforms, { campusEnv }, actor.uniforms);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <color_fragment>', '#include <color_fragment>\n' + trackPaint)
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + surfaceNormal);
    }
    shader.vertexShader =
      'attribute float surfaceID; varying vec3 campusPos; varying float surf;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `
        surf=surfaceID;
        vec4 at=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          at=instanceMatrix*at;
        #endif
        campusPos=(modelMatrix*at).xyz;
        #include <project_vertex>`,
      );
    shader.fragmentShader =
      shared +
      shader.fragmentShader.replace(
        'vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;',
        surface,
      );
  };
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(20, 32, 18),
    new THREE.ShaderMaterial({
      defines: lite ? {} : { CAMPUS_HIGH: 1 },
      uniforms: { warmth: twilight, sunDir, grain },
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: skyVertex,
      fragmentShader: skyFragment,
    }),
  );
  sky.frustumCulled = false;
  // Fill only the remaining far-depth pixels before drawing transparent glass.
  sky.renderOrder = 1000;
  scene.add(sky);
  const base = new THREE.Mesh(
    new THREE.PlaneGeometry(4200, 4200),
    new THREE.MeshBasicMaterial({ color: 0xe6eae3 }),
  );
  base.rotation.x = -Math.PI / 2;
  base.position.y = -1.99;
  scene.add(base);
  const buildingMeshes = [];
  const boom = new THREE.Raycaster(),
    hits = [];
  // The walking surface handles horizontal obstacles. Check the actual geometry
  // above the player as well, including shop eaves and the underside of stairs.
  function cameraLimit(x, y, z, dx, dy, dz) {
    boom.ray.origin.set(x, y, z);
    boom.ray.direction.set(dx, dy, dz);
    boom.far = boom.ray.direction.length();
    boom.ray.direction.normalize();
    hits.length = 0;
    boom.intersectObjects(buildingMeshes, false, hits);
    return hits.length ? Math.max(0, (hits[0].distance - 0.2) / boom.far) : 1;
  }
  function add(mesh, d) {
    let layer = layers[d.layer];
    if (!layer) {
      layer = layers[d.layer] = new THREE.Group();
      layer.name = d.layer;
      scene.add(layer);
    }
    mesh.name = d.name;
    mesh.userData.id = d.id;
    mesh.castShadow = d.cast !== false;
    mesh.receiveShadow = true;
    // The pavilion roof and pitch fences also stop third-person cameras.
    // Selecting either pitch in the orbit view frames the pair.
    if (d.layer === 'buildings' || d.id === 'lake-bridge' || d.id === 'eastpitch') buildingMeshes.push(mesh);
    layer.add(mesh);
  }
  const ponds = [];
  const clear = glazingMaterial(twilight, clay, sunDir, !lite, campusEnv);
  for (const d of model.parts) {
    const geo = geometry(d);
    if (d.layer === 'water') {
      ponds.push(geo);
      continue;
    }
    if (!lite && d.id === 'track') geo.setIndex(new THREE.BufferAttribute(trackIndices(d), 1));
    const sheet = extractGlazing(d, geo);
    add(new THREE.Mesh(geo, material), d);
    if (sheet) add(new THREE.Mesh(sheet, clear), { ...d, cast: false });
  }
  const matrix = new THREE.Matrix4(),
    scale = new THREE.Vector3();
  const foliage = new THREE.MeshLambertMaterial({
    map: lite ? null : leavesTexture(),
    vertexColors: true,
    alphaTest: 0.4,
    alphaToCoverage: true,
    side: THREE.DoubleSide,
  });
  foliage.onBeforeCompile = material.onBeforeCompile;
  const batches = [],
    frustum = new THREE.Frustum();
  for (const d of model.instances) {
    const geo = geometry(lite ? smaller(d) : d),
      mesh = new THREE.InstancedMesh(geo, material, d.transforms.length);
    d.transforms.forEach(([x, y, z, angle, sx, sy, sz], i) => {
      matrix
        .makeRotationY(-angle)
        .scale(scale.set(sx, sy, sz))
        .setPosition(x, y, z);
      mesh.setMatrixAt(i, matrix);
    });
    mesh.computeBoundingSphere();
    add(mesh, d);
    const proxy = lite ? d : distantVegetation(d);
    let detail;
    if (proxy !== d) {
      const layer = (g, mat = material) => {
        const part = new THREE.InstancedMesh(g, mat, mesh.count);
        part.instanceMatrix.array.set(mesh.instanceMatrix.array);
        part.computeBoundingSphere();
        add(part, { ...d, cast: false });
        return part;
      };
      const core = leafCore(d);
      detail = { solid: layer(core === d ? geo : geometry(core)), proxy: layer(geometry(proxy)) };
      if (d.layer === 'trees' || d.id.startsWith('under'))
        detail.leaves = layer(leavesGeometry(core), foliage);
      if (d.layer === 'trees') detail.tips = layer(leavesGeometry(core, true), foliage);
    }
    batches.push(visibilityBatch(mesh, canvas, frustum, detail));
  }
  for (const hedges of model.parts) {
    if (lite || !(hedges.id === 'hedges' || hedges.id === 'north-beds' || hedges.id === 'south-beds')) continue;
    for (const g of hedgeGeometry(hedges)) {
      const sprays = new THREE.Mesh(g, foliage);
      add(sprays, { ...hedges, cast: false });
      batches.push((_, mirror, camera) => {
        // A spray spans about 40 cm. Hold its state between 7 and 9 pixels.
        const distance = g.boundingSphere.distanceToPoint(camera.position);
        const focal = canvas.height * camera.projectionMatrix.elements[5];
        sprays.visible = distance * (sprays.visible ? 7 : 9) < focal * 0.2;
      });
    }
  }
  const lake = createLake(mergeGeometries(ponds), { lite, clockS, sunDir, twilight, clay, grain });
  const water = lake.water;
  // Reflector defaults to half float even on devices that cannot render to it.
  if (
    !renderer.extensions.has('EXT_color_buffer_float') &&
    !renderer.extensions.has('EXT_color_buffer_half_float')
  ) {
    water.getRenderTarget().texture.type = THREE.UnsignedByteType;
  }
  const mirrorRender = water.onBeforeRender.bind(water);
  let waterDirty = true;
  water.onBeforeRender = (r, s, c) => {
    if (lake.mirror && waterDirty) {
      waterDirty = false;
      mirrorRender(r, s, c);
    }
  };
  scene.add(water);
  scene.fog = new THREE.FogExp2(0xdce8e8, 0.00125);

  function invalidate() {
    renderer.shadowMap.needsUpdate = true;
    waterDirty = true;
  }
  function setSun(warm = false) {
    twilight.value = warm ? 1 : 0;
    sunDir.value.set(...(warm ? [-0.93, 0.48, 0.49] : [-0.61, 1.09, 0.66])).normalize();
    sun.position.copy(sun.target.position).addScaledVector(sunDir.value, 678);
    if (!lite) fitSunShadow(sun);
    sun.intensity = warm ? 3.34 : 2.84;
    sun.color.set(warm ? 0xffc084 : 0xffebce);
    hemi.color.set(warm ? 0xc1d3eb : 0xc6defc);
    hemi.groundColor.set(warm ? 0xe0aa86 : 0xf3dabc);
    hemi.intensity = warm ? 1.45 : 1.46;
    scene.fog.color.set(warm ? 0xefc4a0 : 0xdce9eb);
    base.material.color.set(warm ? 0xeadac7 : 0xe5eae4);
    invalidate();
  }
  function setPlants(visible) {
    layers.trees.visible = layers.flora.visible = visible;
    campusEnv?.setPlants(visible);
    const index = +visible;
    contact.value = aoMaps[index] ??= contactSheet(model, visible);
    invalidate();
  }
  function setStyle(mode) {
    clay.value = mode === 'clay' ? 1 : 0;
    setSun(mode === 'dusk');
  }
  function setCity(visible) {
    layers.city.visible = visible;
    waterDirty = true;
  }
  setSun();
  function resize(width, height) {
    const ratio = Math.min(
      window.devicePixelRatio || 1,
      lite ? 1.05 : 1.75,
      Math.sqrt((lite ? 1420000 : 4100000) / (width * height)),
    );
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    post?.setSize(canvas.width, canvas.height);
    waterDirty = true;
  }
  function render(camera, t, changed = true, nav) {
    if (nav) {
      player.update(nav);
      actor?.update(renderer, sunDir.value, nav.showBody);
      shadow.visible = player.root.visible;
      shadow.position.copy(player.root.position);
      shadow.position.y += 0.014;
      shadow.rotation.y = player.root.rotation.y;
      shadow.scale.set(1.26, nav.mode === 'bike' ? 2.55 : 1.06, 1);
    }
    clockS.value = t;
    const { y } = camera.position;
    if (changed) waterDirty = true;
    // On a shadow refresh the sun needs every caster, including those behind
    // the observer. Mirrored bounds account for the second camera by the lakes.
    const full = renderer.shadowMap.needsUpdate;
    frustum.setFromProjectionMatrix(
      matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    );
    water.visible = lake.update(camera, frustum, matrix);
    const mirror = waterDirty && lake.mirror;
    for (const batch of batches) batch(full ? null : frustum, mirror, camera);
    scene.fog.density = (post ? 0.00096 : 0.00142) / (1 + Math.max(y - 15, 0) * 0.0039);
    if (post) post.draw(scene, camera);
    else renderer.render(scene, camera);
  }
  return {
    renderer,
    scene,
    layers,
    buildingMeshes,
    cameraLimit,
    needsWaterAnimation: () => lake.animate,
    resize,
    render,
    setStyle,
    setPlants,
    setCity,
    invalidate,
  };
}
