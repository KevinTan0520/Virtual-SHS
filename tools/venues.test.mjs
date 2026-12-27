import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  Raycaster,
  Vector3,
} from 'three';
import { createCampus } from '../src/scene.js';
import { area, byID, bounds, dist, transform } from '../src/geo.js';
import { WalkSurface } from '../src/navigation.js';
import { triangulate } from '../src/mesh.js';
import { arcPoint } from '../src/gym-court.js';
import { M } from '../src/materials.js';
import { link } from '../src/west-plan.js';
import { allPlaces, placeById, byMesh, searchPlaces } from '../src/places.js';
import lettering from '../data/inscriptions.json' with { type: 'json' };

const world = createCampus();
const surface = new WalkSurface(world);
const names = {
  gym: 368388947,
  hall: 960668929,
  media: 1019979774,
  music: 960668930,
  art: 960668933,
  dining: 368388943,
  lawson: 1028295609,
  tennis: 368388944,
  natatorium: 368388942,
  'sports-link': 1284115122,
  primary: 377203973,
};
const models = {};
for (const [name, code] of Object.entries(names)) {
  const part = world.parts.find((p) => p.sourceId === code);
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(part.p, 3));
  geometry.setIndex(new BufferAttribute(part.i, 1));
  models[name] = { part, mesh: new Mesh(geometry, new MeshBasicMaterial({ side: DoubleSide })) };
}
function cast(key, eye, dir, far = 100) {
  const { mesh, part } = models[key];
  const ray = new Raycaster(new Vector3(...eye), new Vector3(...dir).normalize(), 0, far);
  const hit = ray.intersectObject(mesh, false)[0];
  return hit && { material: part.m[hit.face.a], distance: hit.distance, point: hit.point };
}
function probe(key, local) {
  return (x, y, z, far) => {
    const [u, v] = local(x, z),
      [a, b] = local(x, z - 1);
    return cast(key, [u, y, v], [a - u, 0, b - v], far);
  };
}
const close = (a, b, eps = 0.007) => assert.ok(Math.abs(a - b) < eps, a + ' vs ' + b);

test('North screen has 33 physical openings, solid mullions and a separate entry below', () => {
  const radial = (s, y, far = 1.88) => {
    const [x, z] = arcPoint(s, -1),
      [u, v] = arcPoint(s, 0);
    return cast('gym', [x, y, z], [u - x, 0, v - z], far);
  };
  for (let i = 0; i < 11; i++) {
    const s = 14.115 + i * 1.92;
    for (const v of [5.065, 6.815, 8.565]) {
      for (const d of [-0.43, 0, 0.43])
        assert.equal(radial(s + d, v + 0.16, 1.698), undefined, 'closed cell ' + [i, v, d]);
      close(radial(s - 0.96, v).distance, 1, 0.025);
      close(radial(s, v + 0.851).distance, 1, 0.025);
    }
  }
  assert.ok(radial(29.36, 1.88, 8).distance > 4.8);
  assert.equal(radial(23.6, 1.88).material, M.STONE);
});

test('Six divided west bays on each register and four clear holes in the entrance blade', () => {
  const west = probe('gym', transform(-313.15, -58.25, Math.PI / 2));
  for (let i = -3; i < 3; i++)
    for (const y of [6.11, 11.12]) {
      const x = (i + 0.5) * 4.62 + 0.39;
      assert.equal(west(x, y, 12).material, M.GLASS);
      assert.equal(west(x, 8.87, 12).material, M.STONE);
      if (i > -3) assert.ok(west(i * 4.62 + 0.239, y, 12).distance < west(x, y, 12).distance - 0.42);
    }
  for (const z of [-26.14, -24.842]) {
    for (const h of [6.985, 8.245]) assert.equal(cast('gym', [-284.128, h, z], [1, 0, 0], 1.067), undefined);
    assert.equal(cast('gym', [-284.128, 7.56, z], [1, 0, 0], 1.067).material, M.STONE);
  }
  const front = probe('gym', transform(-277.47, -26.8, 0));
  assert.ok(front(0.36, 2.12, 7).distance > 11);
  assert.ok(front(0.36, 9.48, 7).distance < 6.1);
});

test('Hall relief projects past the timber doors, and the two north venues have distinct entrances', () => {
  const hall = probe('hall', transform(-3.05, -85.48, -0.007));
  const door = hall(0.63, 2.33, 35);
  assert.equal(door.material, M.GLASS);
  assert.ok(door.distance - hall(0.63, 6.504, 35).distance > 3.04);
  assert.ok(hall(1.027, 9.67, 35).distance < hall(1.027, 9.12, 35).distance);
  const media = probe('media', transform(16.49, -113.27, -Math.PI / 2));
  assert.equal(media(2.627, 1.829, 8).material, M.GLASS);
  assert.ok(media(4.47, 1.697, 8).distance < 5);
  assert.ok(media(2.627, 3.285, 8).distance < 6);
  assert.equal(media(5.52, 2.617, 8).material, M.GLASS);
  const music = probe('music', transform(-3.765, -136.285, Math.PI + 0.0056));
  for (const s of [-1, 1]) {
    assert.equal(music(s * 2.58, 2.31, 9).material, M.GLASS);
    assert.equal(music(s * 6.075, 2.34, 9).material, M.GLASS);
  }
  for (const y of [4.94, 5.24, 5.53]) assert.ok(music(0.737, y, 9).distance < 5.2);
});

test('Art porch has two separate columns, panelling and a dormer on either side', () => {
  const front = probe('art', transform(37.15, -225.837, 0.0196));
  for (const s of [-1, 1]) {
    assert.ok(front(s * 2.593, 2, 8).distance < 6.3);
    assert.ok(front(s * 0.52, 2, 8).distance > 7.5);
    assert.equal(front(s * 4.531, 6.32, 8).material, M.GLASS);
    assert.equal(front(s * 4.45, 2.002, 8).material, M.METAL);
  }
  assert.ok(front(0, 3.84, 8).distance < 5.9);
});

test('Dining soffit clears both paths, and the open shop has glass on each side but none in the doorway', () => {
  for (const s of [-1, 1]) {
    const x = -100 + s * 4.01;
    const overhead = cast('dining', [x, 1.41, -167.319], [0, 1, 0]);
    assert.equal(overhead.material, M.LAMP);
    assert.ok(overhead.point.y > 3.9);
    const face = probe('dining', transform(-100.2, -169.12, 0));
    assert.equal(face(s * 13.39, 6.13, 4).material, M.GLASS);
  }
  const shop = probe('lawson', transform(43.12, 116.92, Math.PI + 0.0189));
  for (const s of [-1, 1]) {
    assert.equal(shop(20.8 + s * 1.564, 1.31, 2).material, M.CURTAIN);
    assert.ok(shop(20.8 + s * 1.564, 1.081, 2).material !== M.CURTAIN);
  }
  for (const x of [20.31, 20.8, 21.28]) assert.equal(shop(x, 1.72, 2, 3.4), undefined);
});

test('Court sign is open above the projecting eave. The primary school ribs stop beside the windows', () => {
  const court = probe('tennis', transform(-306.9, -185.99, 0.012));
  assert.equal(court(0.191, 8.147, 27, 5.79), undefined);
  assert.equal(court(1.164, 8.04, 27).material, M.METAL);
  assert.ok(court(0.35, 6.1, 27).distance < 4.1);
  for (const x of [5.67, -5.67])
    for (const h of [2.53, 4.44]) assert.equal(court(x, h, 27).material, M.GLASS);
  const school = probe('primary', transform(-346.375, -191.345, -1.567545));
  for (const x of [-17.41, -14.42, -9.81, -5.26])
    for (const y of [2.18, 5.9, 9.46, 13.33])
      assert.equal(school(x, y, 5).material, M.GLASS, [x, y].join(','));
});

test('The pool tower has continuous reflective blue glazing and the lakeside wall has solid spandrels', () => {
  const tower = probe('natatorium', transform(-182.673, -86.464, 0.016));
  for (const y of [0.912, 3.654, 6.826, 9.764, 12.09]) {
    assert.equal(tower(0.52, y, 9).material, M.MIRROR_GLASS);
    assert.ok(tower(0.52, y, 9).distance > tower(1.977, y, 9).distance + 0.32);
  }
  const lake = probe('natatorium', transform(-158.055, -90.685, 0.01512));
  for (let j = -2; j <= 1; j++) {
    const x = 8.014 * j + 0.33;
    for (const y of [2.176, 4.724, 10.347]) assert.equal(lake(x, y, 6).material, M.GLASS);
    for (const y of [3.538, 8.444]) assert.equal(lake(x, y, 6).material, M.STONE);
  }
  assert.equal(lake(16.11, 10.347, 6).material, M.STONE);
});

test('Venue lettering retains interior counters after triangulation', () => {
  for (const key of [
    'LAWSON',
    'Art Center',
    'MUSIC AND DRAMA CENTER',
    'History Exhibition',
    'SHANG HAI ZHONG XUE',
    '1865',
    '400',
    '989',
    '學',
    '國',
    '際',
    '传',
    '乐',
    '陈',
  ]) {
    assert.ok(lettering[key]?.length, key);
    for (const path of lettering[key]) {
      const [p, idx] = triangulate(path);
      let sum = 0;
      for (let j = 0; j < idx.length; j += 3) sum += area([p[idx[j]], p[idx[j + 1]], p[idx[j + 2]]]);
      close(sum, Math.abs(area(path)), 0.04);
    }
  }
});

test('The gym end of the link keeps the glass above the new underpass beams and lights', () => {
  const key = 'sports-link',
    part = models[key].part;
  const lamps = [];
  for (let i = 0; i < part.m.length; i++) if (part.m[i] === M.LAMP) lamps.push(part.p[3 * i + 1]);
  assert.ok(lamps.length > 200);
  assert.ok(Math.min(...lamps) > 3.41 && Math.max(...lamps) < link.level - 0.48);
  for (const z of [-93.2, -90.62, -84.64, -80.45]) {
    const end = cast(key, [link.east + 0.55, 4.745, z], [-1, 0, 0]);
    assert.equal(end.material, M.GUARD);
    close(end.distance, 0.55);
  }
  for (const x of [-329, -314.84, -307.11]) {
    const ceiling = cast(key, [x, 0.25, -87.14], [0, 1, 0]);
    assert.ok(ceiling.point.y > 3.2 && ceiling.point.y < link.level);
  }
});

test('Both directions across the revised entrance steps, ramp strips and shop threshold', () => {
  const hall = transform(-3.05, -85.48, -0.007);
  const art = transform(37.15, -225.837, 0.0196);
  const media = transform(16.49, -113.27, -Math.PI / 2);
  const music = transform(-3.765, -136.285, Math.PI + 0.0056);
  const store = transform(43.12, 116.92, Math.PI + 0.0189);
  const routes = [
    ['gym', 0.56, [-277.47, -19.44], [-277.47, -30.61]],
    ...[-1, 1].map((s) => ['gym', 0.56, [-277.47 + s * 5.22, -20], [-277.47 + s * 5.22, -27.13]]),
    ['gym', 0.66, arcPoint(29.81, -3.3), arcPoint(29.81, 3.82)],
    ['hall', 1.39, hall(0, 36.52), hall(0, 28.21)],
    ['art', 0.552, art(0, 6.32), art(0, 0.834)],
    ['media', 0.344, media(2.18, 6), media(2.18, 1.64)],
    ['music', 0.837, music(-2.17, 7.1), music(-2.17, 1.19)],
    ['music', 0.837, music(0, 7.1), music(0, 1.43)],
    ['dining', 0.387, [-100, -155.98], [-100, -167.58]],
    ['lawson', 0.14, store(20.8, 10.88), store(20.8, -2.12)],
  ];
  for (const [key, top, a, b] of routes) {
    const ground = surface.floor(...a);
    assert.ok(Number.isFinite(ground), key);
    const p = { x: a[0], z: a[1], ground };
    for (const [start, end, goal] of [
      [a, b, top],
      [b, a, ground],
    ]) {
      const n = Math.ceil(dist(start, end) / 0.09);
      for (let j = 0; j < n; j++) {
        surface.move(p, (end[0] - start[0]) / n, (end[1] - start[1]) / n);
        assert.ok(Number.isFinite(p.ground), key);
      }
      assert.ok(dist([p.x, p.z], end) < 0.002, key + ' blocked at ' + [p.x, p.z]);
      close(p.ground, goal);
    }
  }
  assert.ok(!Number.isFinite(surface.floor(...art(2.593, 1.61))));
  assert.ok(!Number.isFinite(surface.floor(...media(4.53, 2.95))));
  assert.ok(!Number.isFinite(surface.floor(...music(7.85, 7.74))));
});

test('All eleven mapped venues have local bounds and distinct, correctly wired viewpoints', () => {
  assert.equal(searchPlaces('影视传媒中心')[0].id, 'media');
  assert.equal(byMesh.get('960668930').id, 'music');
  for (const [key, id] of Object.entries(names)) {
    const d = placeById.get(key);
    assert.equal(byMesh.get(String(id)), d, key);
    assert.ok(d.fly?.eye.every(Number.isFinite) && d.walkLook.every(Number.isFinite), key);
    const f = bounds(byID.get(id).p),
      { part } = models[key];
    for (let i = 0; i < part.p.length; i += 3) {
      const x = part.p[i],
        z = part.p[i + 2];
      assert.ok(
        x >= f.l - 13 && x <= f.r + 13 && z >= f.t - 13 && z <= f.b + 13,
        key + ' out of bounds at ' + [x, z],
      );
    }
  }
});

test('Portable GLB positions and topology match each revised web mesh', () => {
  const bytes = readFileSync(new URL('../model/Virtual-SHS.glb', import.meta.url));
  const n = bytes.readUInt32LE(12);
  const doc = JSON.parse(bytes.subarray(20, 20 + n));
  assert.equal(doc.extras.views.length, allPlaces.length);
  const parts = Object.values(models).map(({ part }) => part);
  for (const id of ['south', 'north', 'eastpitch']) parts.push(world.parts.find((p) => p.id === id));
  for (const part of parts) {
    const key = part.id;
    const node = doc.nodes.find((n) => n.extras?.id === part.id && n.mesh !== undefined);
    assert.equal(node?.name, part.name);
    const prims = doc.meshes[node.mesh].primitives;
    const attr = doc.accessors[prims[0].attributes.POSITION];
    const view = doc.bufferViews[attr.bufferView];
    assert.equal(attr.count, part.m.length, key);
    const begin = 28 + n + (view.byteOffset ?? 0) + (attr.byteOffset ?? 0);
    const raw = bytes.subarray(begin, begin + part.p.byteLength);
    assert.ok(Buffer.from(part.p.buffer).equals(raw), key + ' stale position buffer');
    assert.equal(
      prims.reduce((a, p) => a + doc.accessors[p.indices].count, 0),
      part.i.length,
      key,
    );
  }
});
