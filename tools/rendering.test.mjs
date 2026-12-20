import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { frameFormat } from '../src/ambient.js';
import { fitSunShadow, trackIndices } from '../src/campus-detail.js';
import { createCampusEnvironment } from '../src/environment.js';
import { createLake } from '../src/lake-renderer.js';
import { M } from '../src/materials.js';
import { createCampus } from '../src/scene.js';
import { placeById } from '../src/places.js';
import { Navigation } from '../src/navigation.js';

const model = createCampus();

test('The high-quality path keeps 4x MSAA if half float is unsupported or limited to 2x', () => {
  const gl = {
    DEPTH_COMPONENT24: 1,
    SRGB8_ALPHA8: 2,
    RGBA16F: 3,
    getExtension: () => null,
    getInternalformatParameter: (_, format) => new Int32Array(format === 3 ? [2] : [4, 2]),
  };
  assert.equal(frameFormat(gl).type, THREE.UnsignedByteType);
  gl.getExtension = () => ({});
  assert.equal(frameFormat(gl).type, THREE.UnsignedByteType);
  assert.equal(frameFormat(gl).samples, 4);
  gl.getInternalformatParameter = () => new Int32Array([8, 4, 2]);
  assert.deepEqual(frameFormat(gl), {
    type: THREE.HalfFloatType,
    colorSpace: THREE.LinearSRGBColorSpace,
    samples: 4,
  });
});

test('The day and evening shadow volumes fit the campus including rooftops and tree overhangs', () => {
  const sun = new THREE.DirectionalLight();
  sun.target.position.set(-162, 0, -86);
  sun.shadow.mapSize.setScalar(4096);
  const v = new THREE.Vector3(),
    box = new THREE.Box3(),
    local = new THREE.Matrix4();
  for (const direction of [
    [-0.61, 1.09, 0.66],
    [-0.93, 0.48, 0.49],
  ]) {
    sun.position
      .set(...direction)
      .normalize()
      .multiplyScalar(678)
      .add(sun.target.position);
    fitSunShadow(sun);
    const camera = sun.shadow.camera;
    assert.ok(camera.right - camera.left < 720 && camera.top - camera.bottom < 580);
    const projection = new THREE.Matrix4().multiplyMatrices(
      camera.projectionMatrix,
      camera.matrixWorldInverse,
    );
    box.makeEmpty();
    for (const part of [...model.parts, ...model.instances]) {
      if (part.layer === 'city') continue;
      for (const [x, y, z, a, sx, sy, sz] of part.transforms ?? [[0, 0, 0, 0, 1, 1, 1]]) {
        local
          .makeRotationY(-a)
          .scale(v.set(sx, sy, sz))
          .setPosition(x, y, z)
          .premultiply(projection);
        for (let i = 0; i < part.p.length; i += 3)
          box.expandByPoint(v.fromArray(part.p, i).applyMatrix4(local));
      }
    }
    assert.ok(box.min.toArray().every((n) => n > -1));
    assert.ok(box.max.toArray().every((n) => n < 1));
  }
});

test('Lane filtering leaves the model markings and the other sports geometry intact', () => {
  const track = model.parts.find((d) => d.id === 'track');
  const filtered = trackIndices(track);
  assert.ok(filtered.length < track.i.length);
  assert.ok(filtered.length % 3 === 0 && filtered.some((v) => track.m[v] === M.TRACK));
  assert.ok(filtered.every((v) => track.m[v] !== M.LANE_LINE));
  for (let j = 0; j < track.i.length; j += 3) {
    const line = (k) => track.m[track.i[j + k]] === M.LANE_LINE;
    assert.equal(line(0), line(1));
    assert.equal(line(1), line(2));
  }
});

test('Hiding vegetation preserves the building skyline, then restores the same tree reflections', () => {
  const env = createCampusEnvironment(model);
  const original = env.value.image.data.slice();
  assert.ok(original.some((v, i) => v > 0 && i % 4 === 2));
  assert.ok(original.some((v, i) => v > 0 && i % 4 === 0));
  env.setPlants(false);
  assert.ok(env.value.image.data.every((v, i) => v === (i % 4 < 2 ? original[i] : 0)));
  env.setPlants(true);
  assert.deepEqual(env.value.image.data, original);
});

test('The reflector skips invisible water and clips the high-resolution target around the lake', () => {
  const nav = new Navigation(model),
    camera = new THREE.PerspectiveCamera(42, 16 / 9);
  nav.fit(camera.aspect);
  const clay = { value: 0 };
  const lake = createLake(new THREE.PlaneGeometry(), { lite: false, clay });
  const target = lake.water.getRenderTarget();
  assert.deepEqual([target.width, target.height], [1792, 1152]);
  const check = (id) => {
    nav.visit(placeById.get(id), 'walk', 0);
    nav.updateCamera(camera);
    const projection = new THREE.Matrix4().multiplyMatrices(
      camera.projectionMatrix,
      camera.matrixWorldInverse,
    );
    lake.update(camera, new THREE.Frustum().setFromProjectionMatrix(projection), projection);
  };
  for (const id of ['gym', 'nianci', 'longmen']) {
    check(id);
    assert.equal(lake.animate, false, id);
    assert.equal(lake.mirror, false, id);
  }
  for (const id of ['lake', 'bridge', 'zhongxing']) {
    check(id);
    assert.ok(lake.mirror && lake.animate && target.scissorTest, id);
    const { x, y, z, w } = target.scissor;
    assert.ok(x >= 0 && y >= 0 && x + z <= target.width && y + w <= target.height && z * w > 0, id);
    assert.ok(z * w < target.width * target.height, id);
  }
  clay.value = 1;
  check('lake');
  assert.equal(lake.mirror, false);
});
