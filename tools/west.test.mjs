import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  Mesh,
  PerspectiveCamera,
  Raycaster,
  Vector3,
} from 'three';
import { createCampus } from '../src/scene.js';
import { Navigation, WalkSurface } from '../src/navigation.js';
import { placeById, searchPlaces } from '../src/places.js';
import {
  deck,
  lightwells,
  stairsPlan,
  courtStair,
  trackStair,
  linkRails,
  link,
  roofLawn,
  roofCanopy,
  roofOutline,
} from '../src/west-plan.js';
import { M, guardHeights } from '../src/materials.js';
import { area, bounds, dist, eachEdge, inside, lerp } from '../src/geo.js';

const scene = createCampus(),
  walk = new WalkSurface(scene);
function route(path, level = 0) {
  const [[x, z]] = path;
  const at = { x, z, ground: walk.floor(x, z, level) };
  assert.ok(Number.isFinite(at.ground), 'start ' + [x, z]);
  const heights = [at.ground];
  for (const to of path.slice(1)) {
    walk.move(at, to[0] - at.x, to[1] - at.z);
    assert.ok(dist([at.x, at.z], to) < 0.002, 'stopped at ' + [at.x, at.z] + ' before ' + to);
    heights.push(at.ground);
  }
  return heights;
}
test('Stairs up from track, across the yellow podium and back down to the basketball courts', () => {
  const path = [
    stairsPlan[0].bottom,
    stairsPlan[0].top,
    [-397.3, -80.31],
    [-397.3, -86],
    [-397.63, -102.3],
    [-397.63, -117.1],
    [-361.7, -117.1],
    [-350.6, -117.1],
    [-350.6, -127.54],
    [-353.8, -127.54],
    [-353.8, -146.1],
    stairsPlan[1].top,
    stairsPlan[1].bottom,
  ];
  for (const way of [path, path.slice().reverse()]) {
    const heights = route(way);
    assert.ok(heights[0] < 0.2 && heights.at(-1) < 0.2);
    assert.ok(heights.slice(1, -1).every((y) => Math.abs(y - deck) < 0.002));
  }
  const below = route([
    [-397.16, -75.11],
    [-397.16, -85],
    [-397.16, -101],
    [-397.16, -113],
    [-397.16, -130],
  ]);
  assert.ok(
    below.every((y) => y < 0.2),
    'walk below the same deck',
  );
});
test('Five exterior stairways have aligned treads in both directions and no bike shortcut', () => {
  assert.equal(stairsPlan.length, 5);
  for (const [i, { bottom: bot, top, count, level: y }] of stairsPlan.entries()) {
    for (const [a, b, h] of [
      [bot, top, 0],
      [top, bot, y],
    ]) {
      const samples = Array.from({ length: count * 3 + 1 }, (_, j) => lerp(a, b, j / (count * 3)));
      const heights = route(samples, h);
      assert.ok(Math.abs(heights.at(-1) - (h ? 0 : y)) < 0.17);
      for (let j = 1; j < heights.length; j++)
        assert.ok(Math.abs(heights[j] - heights[j - 1]) < 0.21, 'stair ' + i + ' step ' + j);
    }
    assert.ok(Number.isNaN(walk.floor(...lerp(bot, top, 0.5), y / 2, true)));
  }
});
// Raycast the visible meshes as well as exercising the collision surfaces.
// A floor-only check cannot catch a column passing through a stair.
function verticalProbe(ids) {
  const meshes = scene.parts
    .filter((part) => ids.includes(part.sourceId))
    .map((part) => {
      const geo = new BufferGeometry();
      geo.setAttribute('position', new BufferAttribute(part.p, 3));
      geo.setIndex(new BufferAttribute(part.i, 1));
      const mesh = new Mesh(geo);
      mesh.material.side = DoubleSide;
      mesh.userData = part;
      return mesh;
    });
  const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0));
  return ([x, z], y = 16) => {
    ray.ray.origin.set(x, y, z);
    const hit = ray.intersectObjects(meshes, false)[0];
    return (
      hit && { y: hit.point.y, kind: hit.object.userData.m[hit.face.a], id: hit.object.userData.sourceId }
    );
  };
}
const linkProbe = verticalProbe([1284115122, 1284115123, 368388947]);
test('Both flights, intermediate landing and turn onto the sports link have clear headroom', () => {
  assert.equal(courtStair.flights.length, 3);
  assert.equal(courtStair.flights[1][4], 0);
  for (const stair of [courtStair, trackStair]) {
    for (const [a, b, start, end, n] of stair.flights) {
      const count = n || 6;
      for (let i = 0; i < count; i++) {
        const [x, z] = lerp(a, b, (i + 0.5) / count);
        const expected = start + ((end - start) * (i + 1)) / count;
        for (const f of [-0.475, -0.43, -0.36, 0, 0.36, 0.43, 0.475]) {
          const p = [x + stair.width * f, z];
          // The outermost probe can hit the handrail or its brackets.
          // Check the headroom above and the tread below those fixtures.
          const overhead = linkProbe(p);
          assert.ok(
            overhead && overhead.y < expected + 1 && overhead.id === 1284115122,
            'obstruction at ' + p,
          );
          const hit = Math.abs(f) > 0.45 ? linkProbe(p, expected + 0.6) : overhead;
          assert.equal(hit?.id, 1284115122, 'facade obstruction ' + p);
          assert.ok(Math.abs(hit.y - expected) < 0.0001, 'unexpected overhead geometry ' + p);
          if (Math.abs(f) < 0.4) assert.ok(Math.abs(walk.floor(...p, expected) - expected) < 0.0001);
        }
      }
    }
  }
  const path = [
    [-345.26, -106],
    courtStair.bottom,
    courtStair.top,
    [-345.26, -92.3],
    [-320.58, -92.3],
    trackStair.top,
    trackStair.bottom,
    [-320.58, -69.8],
  ];
  for (const points of [path, path.toReversed()]) {
    const elevations = route(points);
    assert.ok(elevations[0] < 0.17 && elevations.at(-1) < 0.17);
    for (const y of elevations.slice(2, -2)) assert.equal(y, link.level);
  }
});
test('Glass and handrails wrap the gym end, align with the stairs and leave the underpass clear', () => {
  for (const line of linkRails) {
    eachEdge(
      line,
      (a, b, length) => {
        const n = Math.ceil(length / 0.22);
        for (let j = 0; j < n; j++) {
          const p = lerp(a, b, (j + 0.5) / n);
          assert.ok(linkProbe(p)?.y > link.level + 1.08, 'missing handrail ' + p);
          assert.ok(Number.isNaN(walk.floor(...p, link.level)), 'unprotected edge ' + p);
        }
      },
      false,
    );
  }
  const mesh = scene.parts.find((part) => part.sourceId === 1284115122);
  const glass = [];
  for (let j = 0; j < mesh.m.length; j++) {
    const x = mesh.p[j * 3],
      y = mesh.p[j * 3 + 1],
      z = mesh.p[j * 3 + 2];
    assert.ok(x < link.east + 0.1, 'fixture protrudes from the gym end');
    if (mesh.m[j] === M.GUARD && Math.abs(x - link.east) < 0.001 && y > link.level + 1) glass.push(z);
  }
  glass.sort((a, b) => a - b);
  assert.ok(glass.length >= 16);
  assert.ok(Math.abs(glass[0] - link.north) < 0.02 && Math.abs(glass.at(-1) - link.south) < 0.02);
  for (let j = 2; j < glass.length; j += 2) assert.ok(glass[j] - glass[j - 1] < 0.03);
  for (const stair of [courtStair, trackStair]) {
    const [x, z] = stair.top;
    for (const s of [-1, 1]) {
      const u = x + (s * stair.width) / 2;
      // Each rail turns ninety degrees from the stringer onto the landing.
      const dz = Math.sign(stair.bottom[1] - z);
      for (const d of [0.01, 0.056, 0.18])
        for (const p of [
          [u, z + dz * d],
          [u + s * d, z],
        ]) {
          const sample = linkProbe(p);
          assert.ok(sample?.y > link.level + 0.99, 'rail missing at ' + p);
        }
    }
  }
  assert.equal(walk.fromAbove(-307.11, -91.25, false)[1], link.level);
  assert.ok(walk.floor(-307.11, -91.25, 0) < 0.2);
  assert.ok(Number.isNaN(walk.floor(link.east - 0.16, -85, link.level)));
  assert.ok(
    route([
      [-329, -96],
      [-329, -87],
      [-329, -78],
    ]).every((h) => h < 0.17),
  );
});

test('The main badminton roof is one unobstructed lawn with a low shelter along the north edge', () => {
  const probe = verticalProbe([1284115123]),
    lawn = bounds(roofLawn),
    canopy = bounds(roofCanopy);
  const proportion = Math.abs(area(roofLawn) / area(roofOutline));
  assert.ok(proportion > 0.61 && proportion < 0.75);
  for (let i = 0; i < 17; i++)
    for (let j = 0; j < 9; j++) {
      const p = [lawn.l + (lawn.w * (i + 0.5)) / 17, lawn.t + (lawn.d * (j + 0.5)) / 9];
      const hit = probe(p);
      assert.equal(hit?.kind, M.LAWN, 'unexpected roof markings ' + p);
      assert.ok(Math.abs(hit.y - 9.286) < 0.0001);
    }
  assert.ok(probe([canopy.x, canopy.z]).y > 12);
  const part = scene.parts.find((o) => o.sourceId === 1284115123);
  for (let i = 0; i < part.m.length; i++) {
    if (part.p[3 * i + 1] > 10.65)
      assert.ok(
        inside(part.p[3 * i], part.p[3 * i + 2], [
          [canopy.l - 0.2, canopy.t - 0.2],
          [canopy.r + 0.2, canopy.t - 0.2],
          [canopy.r + 0.2, canopy.b + 0.2],
          [canopy.l - 0.2, canopy.b + 0.2],
        ]),
      );
  }
});

test('Light wells, glass guards, benches and covered passage have independent collision levels', () => {
  assert.equal(lightwells.length, 4);
  assert.equal(walk.floor(-408, -90, deck), deck);
  assert.ok(walk.floor(-408, -90, 0) < 0.15);
  for (const [x, z] of [
    [-404.68, -102],
    [-398.68, -79.5],
    [-413.2, -95],
    [-401, -93.04],
    [-416.38, -94],
  ]) {
    assert.ok(Number.isNaN(walk.floor(x, z, deck)), 'raised obstruction ' + [x, z]);
  }
  assert.ok(walk.floor(-402, -99, deck) < 1, 'no invisible floor above well');
  assert.ok(walk.floor(-402, -99, 0) < 1);
  assert.ok(Number.isNaN(walk.floor(-412.56, -10.2, 0)), 'column below deck');
  assert.equal(walk.floor(-412.56, -10.2, deck), deck);
  assert.ok(Number.isNaN(walk.floor(-412.56, -34.92, deck)), 'stair enclosure above deck');
  assert.equal(walk.fromAbove(-408, -90, false)[1], deck);
  assert.ok(walk.fromAbove(-402, -99, false)[1] < 0.2);
});
test('West views work on narrow and wide screens; switching modes keeps the elevated origin', () => {
  const place = placeById.get('west-deck');
  assert.equal(searchPlaces('玻璃连廊')[0], place);
  for (const aspect of [0.46, 0.86, 1, 1.6, 2.2]) {
    const nav = new Navigation(scene),
      cam = new PerspectiveCamera(60, aspect);
    nav.reduced = true;
    nav.fit(aspect);
    nav.visit(place, 'orbit', 0);
    const start = new Vector3(nav.pose.x, nav.pose.y, nav.pose.z);
    nav.rotate(0.5, 0);
    nav.updateCamera(cam);
    assert.ok(start.distanceTo(cam.position) < 0.25, 'first drag should not jump');
    nav.visit(place, 'walk', 0);
    assert.equal(nav.pose.ground, deck);
    nav.switch('bike');
    assert.equal(nav.pose.ground, deck);
    nav.switch('walk');
    assert.equal(nav.pose.ground, deck);
    for (const id of ['west', 'track', 'courts', 'badminton', 'sports-link', 'west-deck']) {
      nav.visit(placeById.get(id), 'walk', 0);
      const from = [nav.pose.x, nav.pose.z];
      nav.takeControl();
      nav.held.add('KeyW');
      for (let i = 0; i < 75; i++) nav.tick(1 / 60);
      assert.ok(dist(from, [nav.pose.x, nav.pose.z]) > 2.7, id + ' blocked approach');
    }
  }
});
test('Roof, stair and gym end each fit the corresponding desktop or portrait view', () => {
  const nav = new Navigation(scene);
  for (const aspect of [0.36, 393 / 852, 0.75, 0.94, 1.19, 1.33, 1.6, 2.15]) {
    const camera = new PerspectiveCamera(44, aspect);
    nav.fit(aspect);
    for (const [id, mode, corners] of [
      ['badminton', 'orbit', roofLawn.map(([x, z]) => [x, 9.286, z])],
      [
        'sports-link',
        'orbit',
        courtStair.outline.map(([x, z], i) => [x, i < 2 ? link.level : courtStair.ground, z]),
      ],
      ['sports-link', 'fly', [link.north, link.south].map((z) => [link.east, link.level + 1.12, z])],
    ]) {
      nav.visit(placeById.get(id), mode, 0);
      nav.updateCamera(camera);
      for (const point of corners) {
        const p = new Vector3(...point).project(camera);
        assert.ok(
          Math.abs(p.x) < 0.75 && Math.abs(p.y) < 0.63 && Math.abs(p.z) < 1,
          id + ' ' + mode + ' at ' + aspect,
        );
      }
    }
  }
});
test('Projected gallery, lawn and transparent materials survive portable export', () => {
  const byId = (id) => scene.parts.find((d) => d.id === id);
  for (const id of [
    'west-gallery',
    'west-deck',
    '1284115122',
    '1284115123',
    '1284115124',
    '1284115125',
    '1284115126',
    '1284115127',
  ]) {
    const d = byId(id),
      gradient = guardHeights(d);
    assert.ok(
      gradient?.some((h) => h === 1),
      id + ' needs glass',
    );
    assert.equal(d.m.filter((k) => k === M.GUARD).length, 2 * gradient.reduce((a, b) => a + b, 0));
  }
  assert.ok(byId('west-gallery').m.includes(M.CURTAIN));
  const roof = byId('1284115123');
  for (const [x, z] of roofLawn) assert.ok(inside(x, z, roofOutline));
  assert.ok(roof.m.includes(M.LAWN));
  assert.ok(roof.m.includes(M.HEDGE));
  const file = readFileSync(new URL('../model/Virtual-SHS.glb', import.meta.url));
  const doc = JSON.parse(file.subarray(20, 20 + file.readUInt32LE(12)).toString());
  const surfaces = doc.materials.filter((m) => m.alphaMode === 'BLEND');
  assert.equal(surfaces.length, 2);
  assert.ok(surfaces.every((m) => m.doubleSided && m.pbrMetallicRoughness.baseColorFactor[3] < 1));
  const view = doc.extras.views.find((v) => v.id === 'west-deck');
  assert.ok(view && view.eye[1] > deck);
  assert.ok(doc.extras.views.some((v) => v.id === 'sports-link'));
});
