import * as THREE from 'three';

// Render the animated figure from the sun into its own small depth map.
// Only direct sunlight is attenuated, so the silhouette can cross steps,
// ramps and existing building shadows without a second campus shadow pass.
export function actorShadow(root) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0);
  scene.overrideMaterial = new THREE.MeshDepthMaterial({
    depthPacking: THREE.BasicDepthPacking,
    side: THREE.DoubleSide,
  });
  scene.add(root);
  const camera = new THREE.OrthographicCamera(-1.65, 1.65, 1.65, -1.65, 0.5, 10);
  const target = new THREE.WebGLRenderTarget(256, 256, {
    format: THREE.RedFormat,
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
  });
  const center = new THREE.Vector3();
  const uniforms = {
    actorVisible: { value: false },
    actorDepth: { value: target.texture },
    actorProjection: { value: new THREE.Matrix4() },
  };
  function update(renderer, sunDir, showBody) {
    uniforms.actorVisible.value = root.visible && showBody;
    if (!uniforms.actorVisible.value) return;
    center.copy(root.position);
    center.y += 0.88;
    camera.position.copy(center).addScaledVector(sunDir, 3);
    camera.lookAt(center);
    camera.updateMatrixWorld();
    uniforms.actorProjection.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const previous = renderer.getRenderTarget();
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    renderer.setRenderTarget(previous);
  }
  return { scene, uniforms, update };
}

export const actorShadowShader = `
#ifdef CAMPUS_HIGH
uniform bool actorVisible;
uniform sampler2D actorDepth;
uniform mat4 actorProjection;
float actorSunlight(vec3 world){
  if(!actorVisible) return 1.;
  vec3 uv=(actorProjection*vec4(world,1.)).xyz*.5+.5;
  if(any(lessThan(uv,vec3(0.)))||any(greaterThan(uv,vec3(1.)))) return 1.;
  vec2 size=vec2(textureSize(actorDepth,0));
  vec2 texel=uv.xy*size-.5;
  vec2 base=(floor(texel)+.5)/size;
  vec2 f=fract(texel);
  vec4 depths=vec4(texture2D(actorDepth,base).r,
                   texture2D(actorDepth,base+vec2(1.,0.)/size).r,
                   texture2D(actorDepth,base+vec2(0.,1.)/size).r,
                   texture2D(actorDepth,base+1./size).r);
  vec4 mask=step(vec4(1.003-uv.z),depths);
  float shadow=mix(mix(mask.x,mask.y,f.x),mix(mask.z,mask.w,f.x),f.y);
  return 1.-.87*shadow*(1.-smoothstep(.84,1.,uv.z));
}
#endif
`;
