import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createCampus } from '../src/scene.js';
import { M } from '../src/materials.js';
import { WATER_LEVEL } from '../src/terrain.js';
import { visibilityBatch } from '../src/vegetation.js';
import { distantVegetation } from '../src/low-detail.js';
import { leafCore, leavesGeometry, hedgeGeometry } from '../src/canopy.js';

function scene(points, lite = false) {
  const canvas = { height: 1000 };
  const camera = new THREE.PerspectiveCamera(90, 1, 0.1, 200);
  const frustum = new THREE.Frustum().setFromProjectionMatrix(camera.projectionMatrix);
  const geo = new THREE.BufferGeometry();
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1);
  const group = () => new THREE.InstancedMesh(geo, undefined, points.length);
  const mesh = group();
  points.forEach((p, i) => mesh.setMatrixAt(i, new THREE.Matrix4().makeTranslation(...p)));
  const detail = lite ? null : { solid: group(), proxy: group(), leaves: group(), tips: group() };
  const batch = visibilityBatch(mesh, canvas, frustum, detail);
  const draw = (full = false, mirror = false) => batch(full ? null : frustum, mirror, camera);
  return { draw, mesh, camera, canvas, frustum, ...detail };
}

test('A shadow refresh sees every high-detail caster without changing the colour pass', () => {
  const { draw, mesh, solid, proxy, leaves, tips } = scene([-3, -10, -20, -60, 10].map((z) => [0, 0, z]));
  const depths = (part) =>
    Array.from({ length: part.count }, (_, i) => part.instanceMatrix.array[i * 16 + 14]);
  draw(true);
  assert.ok(mesh.visible);
  mesh.onBeforeShadow();
  assert.deepEqual(depths(mesh), [-3, -10, -20, -60, 10]);
  mesh.onAfterShadow();
  assert.equal(mesh.count, 0);
  assert.deepEqual(depths(solid), [-3, -10, -20]);
  assert.deepEqual(depths(proxy), [-60]);
  assert.deepEqual(depths(leaves), [-3, -10]);
  assert.deepEqual(depths(tips), [-3]);
  const version = solid.instanceMatrix.version;
  draw();
  assert.equal(mesh.visible, false);
  assert.equal(solid.instanceMatrix.version, version);
});

test('Projected diameter follows zoom and has hysteresis on both sides of a threshold', () => {
  const { draw, canvas, camera, leaves, proxy } = scene([[0, 0, -10]]);
  for (const [height, count] of [
    [700, 1],
    [640, 1],
    [590, 0],
    [700, 0],
    [760, 1],
  ]) {
    canvas.height = height;
    draw();
    assert.equal(leaves.count, count);
  }
  camera.zoom = 0.3;
  camera.updateProjectionMatrix();
  draw();
  assert.equal(proxy.count, 1);
  assert.equal(leaves.visible, false);
});

test('Reflections include trees outside the main view and lite keeps its single list', () => {
  const { draw, frustum, solid } = scene([[0, 8, -3]]);
  frustum.planes[2].setComponents(0, -1, 0, WATER_LEVEL);
  frustum.planes[3].setComponents(0, 1, 0, 20);
  draw();
  assert.equal(solid.count, 0);
  draw(false, true);
  assert.equal(solid.count, 1);
  assert.equal(solid.instanceMatrix.array[13], 8);
  const lite = scene(
    [
      [0, 0, 3],
      [0, 0, -60],
    ],
    true,
  );
  lite.draw();
  assert.equal(lite.mesh.count, 1);
  assert.equal(lite.mesh.instanceMatrix.array[14], -60);
  lite.draw(true);
  assert.equal(lite.mesh.count, 2);
  assert.equal(lite.mesh.instanceMatrix.array[14], 3);
});

test('Far crowns fit their species and sprigs stay attached to finite, bounded geometry', () => {
  const model = createCampus();
  function extent(tree) {
    const box = new THREE.Box3(),
      v = new THREE.Vector3();
    tree.m.forEach((m, i) => {
      if (m === M.LEAF) box.expandByPoint(v.fromArray(tree.p, 3 * i));
    });
    return box.getSize(v);
  }
  for (const d of model.instances) {
    if (d.layer === 'trees') {
      const proxy = distantVegetation(d);
      const ratio = extent(proxy).divide(extent(d));
      assert.ok(
        ratio.toArray().every((v) => v > 0.8 && v < 1.2),
        d.id,
      );
      assert.ok(proxy.i.length < 0.2 * d.i.length, d.id);
      assert.ok(proxy.n.every(Number.isFinite), d.id);
    }
    if (d.layer === 'trees' || d.id.startsWith('under')) {
      const original = d.p.slice();
      const core = leafCore(d);
      assert.deepEqual(d.p, original);
      assert.ok(core.p.every((v, i) => d.m[Math.floor(i / 3)] === M.LEAF || v === original[i]));
      for (const tips of d.layer === 'trees' ? [false, true] : [false]) {
        const g = leavesGeometry(core, tips);
        assert.ok(Number.isFinite(g.boundingSphere.radius) && g.boundingSphere.radius > 0);
        assert.ok(g.index.count > 0 && g.index.count <= d.i.length);
      }
    }
  }
  const hedges = hedgeGeometry(model.parts.find((d) => d.id === 'hedges'));
  assert.ok(hedges.length > 1 && hedges.every((g) => g.boundingSphere.radius < 27));
});
