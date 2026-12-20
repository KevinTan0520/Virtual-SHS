import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { bounds, campus, d2segment, eachEdge } from './geo.js';
import { WATER_LEVEL } from './terrain.js';
import { waterShader } from './shaders.js';

// One red channel encodes the first four metres from the stone banks. Only
// texels close to each surveyed edge need a distance test, once at startup.
function shoreDistance() {
  const { l, t, w, d } = bounds(campus.lakes.flatMap((lake) => lake.p));
  const scale = 4,
    width = Math.ceil(w * scale) + 2,
    height = Math.ceil(d * scale) + 2;
  const data = new Uint8Array(width * height).fill(255);
  for (const { p } of campus.lakes) {
    eachEdge(p, (a, b) => {
      const x0 = Math.max(0, Math.floor((Math.min(a[0], b[0]) - l - 4) * scale));
      const x1 = Math.min(width, Math.ceil((Math.max(a[0], b[0]) - l + 4) * scale) + 1);
      const z0 = Math.max(0, Math.floor((Math.min(a[1], b[1]) - t - 4) * scale));
      const z1 = Math.min(height, Math.ceil((Math.max(a[1], b[1]) - t + 4) * scale) + 1);
      for (let j = z0; j < z1; j++) {
        for (let i = x0; i < x1; i++) {
          const dist = Math.sqrt(d2segment(l + i / scale, t + j / scale, a, b));
          const k = j * width + i;
          data[k] = Math.min(data[k], Math.round(dist * (255 / 4)));
        }
      }
    });
  }
  const texture = new THREE.DataTexture(data, width, height, THREE.RedFormat);
  texture.minFilter = texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return {
    shore: { value: texture },
    shoreUV: {
      value: new THREE.Vector4(
        scale / width,
        scale / height,
        (0.5 - l * scale) / width,
        (0.5 - t * scale) / height,
      ),
    },
  };
}

// Clip a horizontal polygon against a half-plane in campus coordinates.
function clip(p, a, b, c) {
  if (!p.length) return p;
  const out = [];
  let [x, z] = p[p.length - 1];
  let prev = a * x + b * z + c;
  for (const v of p) {
    const next = a * v[0] + b * v[1] + c;
    if (prev < 0 !== next < 0) {
      const f = prev / (prev - next);
      out.push([x + (v[0] - x) * f, z + (v[1] - z) * f]);
    }
    if (next >= 0) out.push(v);
    x = v[0];
    z = v[1];
    prev = next;
  }
  return out;
}

function coverage({ p, box }, eye, frustum, projection, rect) {
  // Water lies below grade. A ray hitting it must also clear the top of
  // the bank at y=0.14 within the lake bounds. This rules out the grazing
  // views from the gym and library without reading back the depth buffer.
  const t = (eye.y - 0.14) / (eye.y - WATER_LEVEL);
  if (t > 0) {
    p = clip(p, t, 0, (1 - t) * eye.x - box.min.x);
    p = clip(p, -t, 0, box.max.x - (1 - t) * eye.x);
    p = clip(p, 0, t, (1 - t) * eye.z - box.min.z);
    p = clip(p, 0, -t, box.max.z - (1 - t) * eye.z);
  }
  for (const { normal: n, constant } of frustum.planes) {
    p = clip(p, n.x, n.z, n.y * WATER_LEVEL + constant);
  }
  if (p.length < 3) return 0;
  const v = new THREE.Vector3();
  let lastX,
    lastY,
    area = 0;
  for (let i = -1; i < p.length; i++) {
    const [x, z] = p[i < 0 ? p.length - 1 : i];
    v.set(x, WATER_LEVEL, z).applyMatrix4(projection);
    // The reflected camera flips handedness, reversing horizontal UVs.
    v.x = 0.5 - 0.5 * v.x;
    v.y = 0.5 + 0.5 * v.y;
    rect.expandByPoint(v);
    if (i >= 0) area += lastX * v.y - lastY * v.x;
    lastX = v.x;
    lastY = v.y;
  }
  return Math.abs(area) * 0.5;
}

export function createLake(geo, { lite, clockS, sunDir, twilight, clay, grain }) {
  geo.translate(0, -WATER_LEVEL, 0);
  geo.rotateX(Math.PI / 2);
  const water = new Reflector(geo, {
    textureWidth: lite ? 384 : 1792,
    textureHeight: lite ? 256 : 1152,
    multisample: 0,
    clipBias: 0.0024,
    shader: waterShader,
  });
  water.rotation.x = -Math.PI / 2;
  water.position.y = WATER_LEVEL;
  const { material } = water;
  material.uniforms.seconds = clockS;
  material.uniforms.warmth = twilight;
  if (!lite) {
    material.defines.CAMPUS_HIGH = 1;
    material.lights = water.receiveShadow = true;
    Object.assign(material.uniforms, THREE.UniformsUtils.clone(THREE.UniformsLib.lights), shoreDistance(), {
      sunDir,
      grain,
    });
  }
  const lakes = campus.lakes.map(({ p }) => {
    const { l, t, r, b } = bounds(p);
    const box = new THREE.Box3(new THREE.Vector3(l, WATER_LEVEL, t), new THREE.Vector3(r, WATER_LEVEL, b));
    return { p, box };
  });
  const rect = new THREE.Box2(),
    target = water.getRenderTarget();
  let animate = false;
  function update(camera, frustum, projection) {
    rect.makeEmpty();
    let visible = false,
      area = 0;
    for (const lake of lakes) {
      if (camera.position.y <= WATER_LEVEL || !frustum.intersectsBox(lake.box)) continue;
      visible = true;
      const distance = lake.box.distanceToPoint(camera.position);
      if (distance >= 180) continue;
      const fraction = coverage(lake, camera.position, frustum, projection, rect);
      area += fraction * (1 - THREE.MathUtils.smoothstep(distance, 120, 180));
    }
    // Keep the surface even when the projected sliver is too small to
    // justify a second scene render. Fade the mirror in as the lake opens up.
    animate = area > 0.004;
    const weight = lite || clay.value > 0.5 ? 0 : THREE.MathUtils.smoothstep(area, 0.004, 0.025);
    material.uniforms.mirror.value = weight;
    if (weight > 0) {
      // Keep a guard band around the clipped outline for ripple refraction.
      const { width, height } = target;
      const x = Math.max(0, Math.floor(rect.min.x * width) - 24);
      const y = Math.max(0, Math.floor(rect.min.y * height) - 24);
      const r = Math.min(width, Math.ceil(rect.max.x * width) + 24);
      const b = Math.min(height, Math.ceil(rect.max.y * height) + 24);
      target.scissorTest = true;
      target.scissor.set(x, y, r - x, b - y);
    }
    return visible;
  }
  return {
    water,
    update,
    get mirror() {
      return material.uniforms.mirror.value > 0;
    },
    get animate() {
      return animate;
    },
  };
}
