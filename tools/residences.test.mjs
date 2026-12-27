import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BufferAttribute, BufferGeometry, Mesh, Raycaster, Vector3 } from 'three';
import { createCampus } from '../src/scene.js';
import { byID, dist, lerp, side, within } from '../src/geo.js';
import { M } from '../src/materials.js';
import { Navigation, WalkSurface } from '../src/navigation.js';
import { byMesh, searchPlaces } from '../src/places.js';
import { dormitoryIDs } from '../src/dormitories.js';
import { mappedBuilding } from '../src/yifu-plan.js';

const world = createCampus();
const surface = new WalkSurface(world);
const ids = [-16439316, ...dormitoryIDs, 1206310583, 1202284679, 377203968, 377203969, 377203970, 1284115121];
const meshes = new Map(
  ids.map((id) => {
    const part = world.parts.find((p) => p.sourceId === id);
    const geom = new BufferGeometry();
    geom.setAttribute('position', new BufferAttribute(part.p, 3));
    geom.setIndex(new BufferAttribute(part.i, 1));
    return [id, { part, mesh: new Mesh(geom) }];
  }),
);

function cast(id, from, dir, far = 100) {
  const { part, mesh } = meshes.get(id);
  const ray = new Raycaster(new Vector3(...from), new Vector3(...dir).normalize(), 0, far);
  const hit = ray.intersectObject(mesh, false)[0];
  return hit && { mat: part.m[hit.face.a], pos: hit.point, distance: hit.distance };
}

test('Yifu portico: nine by three curtain wall, central sign, recessed doors and three roof lights', () => {
  const west = (z, y) => cast(-16439316, [87, y, 32.97 + z], [1, 0, 0]);
  for (let k = -4; k <= 4; k++) {
    for (const y of [5.13, 7.084, 9.117]) {
      const hit = west(k * 1.14 + 0.168, y);
      if (y === 7.084 && Math.abs(k) <= 2) assert.ok([M.STONE, M.METAL].includes(hit.mat));
      else assert.equal(hit.mat, M.GLASS, 'panel ' + [k, y]);
      assert.ok(hit.pos.x > 91.41 && hit.pos.x < 91.66);
    }
  }
  for (const z of [-3.14, -1.32, 0.44, 2.26]) {
    const hit = west(z, 1.756);
    assert.equal(hit.mat, M.GLASS);
    assert.ok(hit.pos.x > 97 && hit.pos.x < 97.4);
  }
  for (const [i, x] of [93.17, 96.756, 100.342].entries()) {
    const hit = cast(-16439316, [x, 30, 33.38], [0, -1, 0]);
    assert.equal(hit.mat, M.GLASS);
    assert.ok(Math.abs(hit.pos.y - (11.23 + 3.088 * i)) < 0.05);
  }
  const dome = cast(-16439316, [108.27, 32, 28.08], [0, -1, 0]);
  assert.equal(dome.mat, M.METAL);
  assert.ok(dome.pos.y > 25.84 && dome.pos.y < 26);
});

test('The garden curve, portico columns and open light well agree with the map and collision model', () => {
  const footprint = mappedBuilding(byID.get(-16439316));
  assert.ok(within(104, 19.5, footprint));
  assert.ok(Number.isNaN(surface.floor(104, 19.5)));
  assert.ok(!within(123, 47, footprint));
  assert.ok(Number.isFinite(surface.floor(123, 47)));
  assert.ok(cast(-16439316, [123, 31, 47], [0, -1, 0]).pos.y < 0.12);
  for (const z of [27.31, 38.63]) assert.ok(Number.isNaN(surface.floor(93.47, z)));
  for (const z of [31, 32.97, 35]) {
    const v = { x: 87, z, ground: 0.087 };
    surface.move(v, 9.55, 0);
    assert.ok(v.x > 96.5 && Math.abs(v.ground - 0.542) < 0.001);
    surface.move(v, 2, 0);
    assert.ok(v.x < 97.24);
    surface.move(v, -10, 0);
    assert.ok(v.x < 87.25 && v.ground < 0.13);
  }
});

test('Gallery walls are recessed, with floor-one grilles, upper parapets and true openings in sloped tiles', () => {
  // Coordinates start at the left end as seen from the path.
  for (const [id, i, j, u] of [
    [1202230008, 29, 28, 0.094 + 0.183 * 0.31],
    [1202230010, 5, 4, 0.265],
    [960668928, 32, 31, 0.161],
  ]) {
    const { p } = byID.get(id);
    const point = lerp(p[i], p[j], u),
      [dx, dz] = side(p[i], p[j], 1);
    const probe = (y) => cast(id, [point[0] - dx * 2, y, point[1] - dz * 2], [dx, 0, dz]);
    assert.ok(probe(5.846).distance > 3.87, String(id));
    assert.equal(probe(4.184).mat, M.STONE);
    assert.ok(probe(4.184).distance < 2.11);
    assert.equal(probe(2.501).mat, M.METAL);
    assert.ok(probe(15.132).distance > 3.83, String(id));
    const lower = probe(13.836),
      upper = probe(16.28);
    assert.equal(lower.mat, M.REDROOF);
    assert.equal(upper.mat, M.REDROOF);
    assert.ok(upper.distance > lower.distance + 0.68);
  }
});

test('The east link is open above its base, and the activity room has inset round vents on the path side', () => {
  assert.ok(!cast(1202230009, [-148, 8.624, -169.82], [1, 0, 0], 17));
  assert.equal(cast(1202230009, [-148, 7.5, -169.82], [1, 0, 0], 17).mat, M.STONE);
  const { p } = byID.get(1206310583);
  for (const u of [-6.973, -3.331, 1.847, 6.382]) {
    const [x, z] = lerp(p[3], p[0], 0.5 + u / dist(p[3], p[0]));
    assert.equal(cast(1206310583, [x, 3.032, z - 2], [0, 0, 1]).mat, M.METAL);
  }
});

test('Every housing entrance has a continuous approach to the top tread and back', () => {
  const landings = world.floors.filter((f) => meshes.has(f.footprint?.id));
  const topSteps = landings.filter(
    (f) =>
      f.y > 0.4 ||
      [1202284679, 1206310583].includes(f.footprint.id) ||
      (f.footprint.id === -16439316 && [0.362, 0.4].includes(f.y)),
  );
  assert.equal(new Set(topSteps.map((f) => f.footprint.id)).size, 13);
  assert.equal(topSteps.length, 17);
  for (const f of topSteps) {
    const [x, z] = lerp(f.p[2], f.p[3], 0.5),
      [dx, dz] = side(f.p[2], f.p[3], 1);
    const visitor = { x: x + dx * 1.24, z: z + dz * 1.24, ground: 0.087 };
    const tag = f.footprint.id + ' at ' + [x, z];
    assert.ok(Number.isFinite(surface.floor(visitor.x, visitor.z)), tag);
    surface.move(visitor, -dx * 1.35, -dz * 1.35);
    assert.ok(Math.abs(visitor.ground - f.y) < 0.005, tag);
    surface.move(visitor, dx * 1.35, dz * 1.35);
    assert.ok(visitor.ground < 0.141, tag);
  }
});

test('Roof type, materials, search aliases and all 13 GLB buffers agree with the live scene', () => {
  for (const [q, id] of [
    ['1B', 'dorms'],
    ['3号楼', 'dorm3'],
    ['外教宿舍楼5', 'lake-housing'],
    ['教师公寓', 'staff-housing'],
    ['外教宿舍', 'track-housing'],
    ['天文台', 'yifu'],
  ])
    assert.equal(searchPlaces(q)[0].id, id);
  const bytes = readFileSync(new URL('../model/Virtual-SHS.glb', import.meta.url));
  const n = bytes.readUInt32LE(12);
  const doc = JSON.parse(bytes.subarray(20, 20 + n));
  const slopes = new Set([...dormitoryIDs, 377203968, 377203969, 377203970]);
  for (const [id, { part }] of meshes) {
    const place = byMesh.get(String(id));
    assert.ok(
      doc.extras.views.some((v) => v.id === place.id),
      place.id,
    );
    assert.equal(part.m.includes(M.REDROOF), slopes.has(id), part.name);
    for (const material of [M.GLASS, M.METAL, M.STONE]) assert.ok(part.m.includes(material), part.name);
    const node = doc.nodes.find((d) => d.extras?.id === part.id);
    assert.equal(node.name, part.name);
    const prims = doc.meshes[node.mesh].primitives;
    const attr = doc.accessors[prims[0].attributes.POSITION],
      view = doc.bufferViews[attr.bufferView];
    const begin = 28 + n + (view.byteOffset ?? 0) + (attr.byteOffset ?? 0);
    assert.equal(attr.count, part.m.length);
    assert.ok(Buffer.from(part.p.buffer).equals(bytes.subarray(begin, begin + part.p.byteLength)), part.name);
    assert.equal(
      prims.reduce((a, p) => a + doc.accessors[p.indices].count, 0),
      part.i.length,
    );
  }
});

test('On desktop and portrait phones the detail cameras stay distinct and steps start on clear ground', () => {
  const nav = new Navigation(world);
  const places = new Set(ids.map((id) => byMesh.get(String(id))));
  assert.equal(places.size, 6);
  for (const aspect of [1.6, 390 / 844]) {
    nav.fit(aspect);
    for (const d of places) {
      const portrait = aspect < 0.94 ? d.portrait : undefined;
      const walk = nav.stationPose(d, 'walk'),
        fly = nav.stationPose(d, 'fly');
      const orbit = nav.stationPose(d, 'orbit');
      assert.ok(dist([walk.x, walk.z], portrait?.walk ?? d.walk) < 0.01, d.id);
      assert.ok(Math.abs(fly.y - (portrait?.fly ?? d.fly).eye[1]) < 0.01, d.id);
      assert.ok(orbit.y > fly.y, d.id);
    }
  }
});
