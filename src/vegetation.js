import * as THREE from 'three';
import { WATER_LEVEL } from './terrain.js';

// Diameter in drawing-buffer pixels. Each threshold adds one layer of detail.
const treeSteps = [36, 68, 250];
const shrubSteps = [24, 50];
const flowerSteps = [20];

function level(px, steps, previous) {
  for (let i = 0; i < steps.length; i++) {
    const margin = previous < 0 ? 1 : previous > i ? 0.9 : 1.1;
    if (px < steps[i] * margin) return i;
  }
  return steps.length;
}

// The sun always sees the original solids, even behind the camera. Keep their
// matrices immutable and share them as the source for the culled draw lists.
function showCasters() {
  this.count = this.instanceMatrix.count;
}
function hideCasters() {
  this.count = 0;
}

function drawList(mesh) {
  const attr = mesh.instanceMatrix;
  attr.setUsage(THREE.DynamicDrawUsage);
  const ids = new Int32Array(attr.count).fill(-1);
  let count = 0,
    dirty = false;
  return {
    append(source, id) {
      const slot = count++;
      if (ids[slot] === id) return;
      ids[slot] = id;
      for (let i = 0; i < 16; i++) attr.array[slot * 16 + i] = source[id * 16 + i];
      dirty = true;
    },
    finish() {
      mesh.visible = count > 0;
      mesh.count = count;
      if (dirty) attr.needsUpdate = true;
      dirty = false;
      count = 0;
    },
  };
}

// Culling for all repeated objects. Only the high-quality vegetation has extra
// lists. Trees at adjacent levels still share a single draw for the solid crown.
export function visibilityBatch(mesh, canvas, viewFrustum, detail) {
  const source = detail ? mesh.instanceMatrix.array : mesh.instanceMatrix.array.slice();
  const sphere = mesh.geometry.boundingSphere.clone();
  const solid = drawList(detail?.solid ?? mesh);
  const proxy = detail && drawList(detail.proxy);
  const leaves = detail?.leaves && drawList(detail.leaves);
  const tips = detail?.tips && drawList(detail.tips);
  const steps = tips ? treeSteps : leaves ? shrubSteps : flowerSteps;
  const previous = new Int8Array(mesh.count).fill(-1);
  if (detail) {
    for (const part of Object.values(detail)) {
      if (!part.geometry.boundingSphere) part.geometry.computeBoundingSphere();
      sphere.union(part.geometry.boundingSphere);
    }
    mesh.onBeforeShadow = showCasters;
    mesh.onAfterShadow = hideCasters;
    mesh.count = 0;
  }
  const matrix = new THREE.Matrix4();
  const instances = Array.from({ length: mesh.instanceMatrix.count }, (_, i) => {
    matrix.fromArray(source, i * 16);
    return sphere.clone().applyMatrix4(matrix);
  });
  const reflected = new THREE.Sphere();
  return (frustum, mirror, camera) => {
    if (mesh.parent?.visible === false) return;
    if (detail) {
      mesh.visible = !frustum;
      frustum ??= viewFrustum;
    }
    const focal = canvas.height * camera.projectionMatrix.elements[5];
    for (let i = 0; i < instances.length; i++) {
      const bound = instances[i];
      if (frustum && !frustum.intersectsSphere(bound)) {
        if (!mirror) continue;
        reflected.copy(bound);
        reflected.center.y = 2 * WATER_LEVEL - reflected.center.y;
        if (!frustum.intersectsSphere(reflected)) continue;
      }
      if (detail) {
        const px = (bound.radius * focal) / Math.max(0.1, bound.center.distanceTo(camera.position));
        const tier = level(px, steps, previous[i]);
        previous[i] = tier;
        if (!tier) {
          proxy.append(source, i);
          continue;
        }
        if (tier >= 2) leaves.append(source, i);
        if (tier >= 3) tips.append(source, i);
      }
      solid.append(source, i);
    }
    solid.finish();
    proxy?.finish();
    leaves?.finish();
    tips?.finish();
  };
}
