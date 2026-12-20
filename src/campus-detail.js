import * as THREE from 'three';
import { campus } from './geo.js';
import { M } from './materials.js';
import { track } from './sports.js';

// Bound both receivers and casters, independent of the viewer. Only the two
// daylight presets can change the projection, so no shadow shimmer while moving.
export function fitSunShadow(sun) {
  sun.updateMatrixWorld();
  sun.target.updateMatrixWorld();
  const shadow = sun.shadow,
    camera = shadow.camera;
  shadow.updateMatrices(sun);
  const bounds = new THREE.Box3(),
    p = new THREE.Vector3();
  for (const [x, z] of campus.boundary) {
    for (const y of [-3, 36]) {
      bounds.expandByPoint(p.set(x, y, z).applyMatrix4(camera.matrixWorldInverse));
    }
  }
  // Margin for crown overhangs and structures just beyond the mapped outline.
  bounds.expandByScalar(10);
  Object.assign(camera, {
    left: bounds.min.x,
    right: bounds.max.x,
    bottom: bounds.min.y,
    top: bounds.max.y,
    near: Math.max(1, -bounds.max.z),
    far: -bounds.min.z,
  });
  camera.updateProjectionMatrix();
  const texel = Math.max(camera.right - camera.left, camera.top - camera.bottom) / shadow.mapSize.x;
  shadow.normalBias = texel * 0.72;
  shadow.bias = (-0.42 * texel) / (camera.far - camera.near);
}

// Retain the physical stripes in GLB and lite mode. For the full renderer
// replace only the nine concentric lines, never the staggered start markings.
export function trackIndices(part) {
  return part.i.filter((v) => part.m[v] !== M.LANE_LINE);
}

// Integrate a periodic stripe over one pixel. At grazing angles and in the
// campus overview the pixel may contain several lanes, each only a fraction white.
const c = Math.cos(track.angle),
  s = Math.sin(track.angle);
export const trackPaint = `
if(int(surf+.5)==${M.TRACK}){
  vec2 local=mat2(${c},${-s},${s},${c})*(campusPos.xz-vec2(${track.x},${track.z}));
  float r=length(vec2(local.x,max(0.,abs(local.y)-${track.half})));
  float lane=(r-${track.radius})/${track.lane};
  float dx=max(fwidth(lane),.0001);
  float w=(lane<.5||lane>7.5?.143:.079)/${track.lane};
  vec2 edge=lane+.5*w+vec2(-.5,.5)*dx;
  vec2 paint=floor(edge)*w+min(fract(edge),vec2(w));
  float coverage=clamp((paint.y-paint.x)/dx,0.,1.);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.913,.863,.745),coverage);
}`;
