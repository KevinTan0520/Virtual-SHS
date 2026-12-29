import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BufferAttribute, BufferGeometry, Mesh, Raycaster, Vector3 } from 'three';
import { createCampus } from '../src/scene.js';
import { byID, dist, lerp, side, within, transform } from '../src/geo.js';
import { M } from '../src/materials.js';
import { ground } from '../src/terrain.js';
import { Navigation, WalkSurface } from '../src/navigation.js';
import { byMesh, searchPlaces } from '../src/places.js';
import { dormitoryIDs } from '../src/dormitories.js';
import { mappedBuilding, annexAxis } from '../src/residential-site.js';
import { siteViews } from '../src/site-views.js';
import { arcAt, entranceZ, piers } from '../src/yifu-plan.js';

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

test('View 1: four solid blades around three openings with inset glazing and a plaster sign', () => {
  const west = (u, y) => cast(-16439316, [87, y, entranceZ + u], [1, 0, 0]);
  for (const u of piers) {
    const hit = west(u, 1.85);
    assert.equal(hit.mat, M.STONE);
    assert.ok(Math.abs(hit.pos.x - 90.977) < 0.024);
    assert.ok(Number.isNaN(surface.floor(91.48, entranceZ + u)));
  }
  for (const u of [-3.09, 0.461, 3.09]) {
    const hit = west(u, 1.873);
    assert.equal(hit.mat, M.GLASS);
    assert.ok(hit.pos.x > 97 && hit.pos.x < 97.4);
    assert.ok(west(u, 5.12).pos.x > 96.9);
    assert.equal(west(u, 7.236).mat, M.STONE);
  }
  const letters = Array.from({ length: 80 }, (_, k) => west(-1.48 + k * 0.038, 7.909));
  for (const pos of [15, 39, 63]) assert.ok(letters.slice(pos - 8, pos + 9).some((a) => a.mat === M.METAL));
  const ceiling = cast(-16439316, [92.4, 1.74, 32.67], [0, 1, 0]);
  assert.ok(ceiling.pos.y > 6.05 && ceiling.pos.y < 6.27);
  // The three windows peeking over the stepped wall are distinct in the
  // new photograph. A higher parapet would hide the southern pair.
  const [x, y, z] = siteViews[0].eye;
  for (const u of [28.787, 32.143, 35.218]) {
    const hit = cast(-16439316, [x, y, z], [97.989 - x, 16.041 - y, u - z]);
    assert.equal(hit.mat, M.GLASS);
    assert.ok(hit.pos.x > 97.86 && hit.pos.x < 98.09);
  }
});

test('View 2: the twin stair lights, dome, curved wing and open court align with the map', () => {
  const footprint = mappedBuilding(byID.get(-16439316));
  assert.ok(within(104, 19.5, footprint));
  assert.ok(Number.isNaN(surface.floor(104, 19.5)));
  assert.ok(!within(123, 47, footprint));
  assert.ok(Number.isFinite(surface.floor(123, 47)));
  // The court is open to the sky. Its only floor is the common paving.
  assert.equal(cast(-16439316, [123, 31, 47], [0, -1, 0]), undefined);
  assert.ok(ground.squares.some(([p, ...holes]) => within(123, 47, { p, holes })));
  for (const x of [104.059, 104.758])
    for (const y of [10.554, 14.39]) {
      const hit = cast(-16439316, [x, y, 12], [0, 0, 1]);
      assert.equal(hit.mat, M.GLASS);
      assert.ok(hit.pos.z > 22 && hit.pos.z < 24);
    }
  const dome = cast(-16439316, [108.713, 32, 30.78], [0, -1, 0]);
  assert.equal(dome.mat, M.METAL);
  assert.ok(dome.pos.y > 22.84 && dome.pos.y < 23.1);
});

test('View 3: all five curved bays have six lights on each level over an open undercroft', () => {
  for (let i = 0; i < 5; i++) {
    for (let k = 0; k < 6; k++) {
      const t = i + 0.032 + (k + 0.5) * 0.156;
      const [x, z, a] = arcAt(t, 2);
      for (const y of [5.527, 9.572]) {
        const hit = cast(-16439316, [x, y, z], [Math.sin(a), 0, -Math.cos(a)]);
        assert.equal(hit.mat, M.GLASS, [i, k, y].join('/'));
        assert.ok(Math.abs(hit.distance - 1.967) < 0.063);
      }
    }
    const [x, z, a] = arcAt(i + 0.5, 2);
    const inner = cast(-16439316, [x, 1.391, z], [Math.sin(a), 0, -Math.cos(a)]);
    assert.ok(inner.distance > 3.16);
    assert.ok(Number.isFinite(surface.floor(...arcAt(i + 0.5, -0.929).slice(0, 2))));
    assert.ok(Number.isNaN(surface.floor(...arcAt(i, 0.08).slice(0, 2))));
  }
});

test('The three broad treads and side ramp independently lead to the west doors and back', () => {
  const y = (x) => surface.floor(x, entranceZ);
  assert.deepEqual(
    [89.317, 89.89, 90.246, 90.576].map((x) => Math.round(y(x) * 100)),
    [9, 25, 40, 56],
  );
  for (const u of [-3.117, 0, 3.117]) {
    const p = { x: 87, z: entranceZ + u, ground: 0.087 };
    surface.move(p, 9.55, 0);
    assert.ok(p.x > 96.5 && Math.abs(p.ground - 0.56) < 0.001);
    surface.move(p, 2, 0);
    assert.ok(p.x < 97.24);
    surface.move(p, -10, 0);
    assert.ok(p.x < 87.25 && p.ground < 0.13);
  }
  const p = { x: 92.571, z: 46.3, ground: 0.087 };
  for (let j = 0; j < 68; j++) {
    const prev = p.ground;
    surface.move(p, 0, -0.2);
    assert.ok(p.ground >= prev && p.ground - prev < 0.026);
  }
  assert.ok(Math.abs(p.z - 32.7) < 0.01 && Math.abs(p.ground - 0.56) < 0.001);
  surface.move(p, 0, 13.6);
  assert.ok(p.ground < 0.11 && p.z > 46.2);
  for (const x of [91.708, 93.326]) assert.ok(Number.isNaN(surface.floor(x, 42.56)));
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
    // The revised grille has two horizontal braces below the ornamental strip.
    for (const h of [2.115, 2.746]) assert.equal(probe(h).mat, M.METAL);
    assert.ok(probe(15.132).distance > 3.83, String(id));
    const lower = probe(13.836),
      upper = probe(16.28);
    assert.equal(lower.mat, M.REDROOF);
    assert.equal(upper.mat, M.REDROOF);
    assert.ok(upper.distance > lower.distance + 0.68);
  }
});

test('The 1A/1B corner has a closed wall, repeated glazed bays and a continuous tiled storey on both faces', () => {
  const id = 1202230009;
  const { p } = byID.get(id);
  for (const [a, b, bays] of [
    [p[0], p[10], 7],
    [p[3], p[2], 4],
  ]) {
    const [dx, dz] = side(a, b, 1);
    const probe = (u, y) => {
      const [x, z] = lerp(a, b, u);
      return cast(id, [x - dx * 2, y, z - dz * 2], [dx, 0, dz], 3.45);
    };
    for (let k = 0; k < bays; k++) {
      const u = (k + 0.35) / bays;
      for (const y of [5.415, 8.639, 11.863, 15.14])
        assert.equal(probe(u, y)?.mat, M.GLASS, [a, k, y].join('/'));
      assert.equal(probe(u, 16.21)?.mat, M.REDROOF);
    }
    // At roof height the far ends retreat around the two mitred hips.
    for (let i = 1; i < 32; i++)
      for (const y of [1.891, 5.511, 8.624, 12.057, 15.148])
        assert.ok(probe(y > 13 ? 0.06 + (i * 0.88) / 32 : i / 32, y), [a, i, y].join('/'));
  }
});

test('The activity room has inset round vents on the path side', () => {
  const { p } = byID.get(1206310583);
  for (const u of [-6.973, -3.331, 1.847, 6.382]) {
    const [x, z] = lerp(p[3], p[0], 0.5 + u / dist(p[3], p[0]));
    assert.equal(cast(1206310583, [x, 3.032, z - 2], [0, 0, 1]).mat, M.METAL);
  }
});

test('View 5: the end walls along the northern passage are blank above grey plinths', () => {
  for (const [id, s] of [
    [960668927, -1],
    [1202230007, 1],
  ]) {
    for (const z of [-172.7, -176.86])
      for (const h of [0.38, 1.976, 5.321]) {
        const hit = cast(id, [-207.6, h, z], [s, 0, 0]);
        assert.equal(hit.mat, M.STONE);
        assert.ok(hit.distance > 0.866 && hit.distance < 2.485);
      }
  }
  const v = { x: -207.61, z: -164.35, ground: 0.087 };
  surface.move(v, 0, -17.9);
  assert.ok(v.z < -182);
});

test('Views 6 and 7: each hood projects over the approach, with distinct profiles and step counts', () => {
  for (const [id, l, r, count, depth] of [
    [1202230010, 4, 3, 4, 1.88],
    [960668928, 30, 29, 3, 1.44],
  ]) {
    const p = byID.get(id).p;
    const [x, z] = lerp(p[l], p[r], 0.5),
      [dx, dz] = side(p[l], p[r], 1);
    const hood = cast(id, [x - 3 * dx, 3.413, z - 3 * dz], [dx, 0, dz]);
    assert.ok(Math.abs(hood.distance - (3 - depth)) < 0.08);
    const ceiling = cast(id, [x - dx, 1.672, z - dz], [0, 1, 0]);
    assert.ok(ceiling.pos.y > 3.2 && ceiling.pos.y < 3.4);
    const door = cast(id, [x - 3 * dx + dz * 0.27, 1.316, z - 3 * dz - dx * 0.27], [dx, 0, dz]);
    assert.equal(door.mat, M.GLASS);
    const treads = new Set();
    for (let i = 0; i <= 60; i++) {
      const v = surface.floor(x - i * 0.05 * dx, z - i * 0.05 * dz);
      if (v > 0.11) treads.add(v);
    }
    assert.equal(treads.size, count);
  }
});

test('View 8: the east house has round parapets on two faces and matching top canopies', () => {
  const id = 377203969,
    p = byID.get(id).p;
  for (const [l, r, shift] of [
    [0, 1, -1.681],
    [5, 6, 0],
  ]) {
    const [dx, dz] = side(p[l], p[r], 1);
    const [x, z] = lerp(p[l], p[r], 0.5 + shift / dist(p[l], p[r]));
    const ray = (t, h) => cast(id, [x - 3 * dx + t * dz, h, z - 3 * dz - t * dx], [dx, 0, dz]);
    for (const y of [4.09, 7.31, 10.57, 13.784, 16.321]) {
      assert.ok(ray(1.202, y).distance > ray(0, y).distance + 0.286, [l, y]);
    }
    assert.ok(ray(0, 8.621).distance > 2.6);
  }
});

test('View 9: two timber doors above a shared landing, stairs, brick flanks and a hipped tile roof', () => {
  const id = 1202284679,
    point = transform(...annexAxis);
  const ray = (a, h) => {
    const [x, z] = point(a, 3.62),
      [u, v] = point(a, 0);
    return cast(id, [x, h, z], [u - x, 0, v - z]);
  };
  for (const s of [-1, 1]) {
    assert.equal(ray(1.66 * s, 2.102).mat, M.SOLID);
    assert.equal(ray(1.66 * s, 3.113).mat, M.GLASS);
    assert.equal(ray(1.66 * s, 1.329).mat, M.BRICK);
    assert.equal(surface.floor(...point(1.66 * s, -1.58)), 0.718);
    assert.ok(Number.isNaN(surface.floor(...point(1.66 * s, -0.64))));
    const [x, z] = point(5.211 * s, -0.595);
    assert.equal(cast(id, [x, 10, z], [0, -1, 0]).mat, M.REDROOF);
  }
});

test('Every housing entrance has a continuous approach to the top tread and back', () => {
  const landings = world.floors.filter((f) => meshes.has(f.footprint?.id));
  const topSteps = landings.filter((f) => {
    const id = f.footprint.id;
    if (id === -16439316) return !f.flight && [0.56, 0.362, 0.249].includes(f.y);
    if (id === 1202284679) return f.y === 0.718 && dist(f.p[0], f.p[1]) < 2;
    return id === 1206310583 || f.y === 0.484;
  });
  assert.equal(new Set(topSteps.map((f) => f.footprint.id)).size, 13);
  assert.equal(topSteps.length, 17);
  for (const f of topSteps) {
    const i = f.p.length === 4 ? 2 : 12;
    const [x, z] = lerp(f.p[i], f.p[i + 1], 0.5),
      [dx, dz] = side(f.p[i], f.p[i + 1], 1);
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
  assert.deepEqual(
    doc.extras.siteViews,
    siteViews.map(({ id, name, eye, look, fov }) => ({ id, name, eye, look, fov })),
  );
  const slopes = new Set([1202284679, ...dormitoryIDs, 377203968, 377203969, 377203970]);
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

test('All nine numbered field views open by name or number and have accessible ground origins', () => {
  assert.equal(siteViews.length, 9);
  assert.deepEqual(searchPlaces('补拍'), siteViews);
  const nav = new Navigation(world);
  for (const [i, v] of siteViews.entries()) {
    assert.equal(searchPlaces('方位 ' + (i + 1))[0], v);
    assert.equal(searchPlaces(v.name)[0], v);
    assert.ok(Number.isFinite(surface.floor(...v.walk)));
    for (const aspect of [1.777, 0.462]) {
      nav.fit(aspect);
      const cam = nav.stationPose(v, 'orbit');
      assert.ok(Number.isFinite(cam.fov) && cam.fov < 105);
      assert.ok(dist([cam.x, cam.z], v.walk) < 0.01);
    }
  }
});
