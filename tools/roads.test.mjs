import { test } from 'node:test';
import assert from 'node:assert/strict';
import clip from 'polygon-clipping';
import { area, byID, campus, dist, lerp, rect, within } from '../src/geo.js';
import { createCampus } from '../src/scene.js';
import { WalkSurface } from '../src/navigation.js';
import { ground, onRoute } from '../src/terrain.js';
import { mappedBuilding } from '../src/residential-site.js';
import { trackOutline } from '../src/sports.js';
import { pavingLevel } from '../src/paving.js';

const scene = createCampus();
const surface = new WalkSurface(scene);
const mesh = (id) => scene.parts.find((p) => p.id === id);
const paving = ['roads', 'foot', 'squares', 'parking', 'court'];
const layers = [...paving, 'curbs', 'lawn'];
const size = (polys) => polys.flat().reduce((s, r) => s + area(r), 0);
const covers = (mp, x, z) => mp.some(([p, ...holes]) => within(x, z, { p, holes }));

test('Campus paving, curbs and lawns are disjoint and cover dry land without isolated slivers', () => {
  for (const [i, k] of layers.entries()) {
    for (const poly of ground[k]) assert.ok(size([poly]) > 0.5, 'fragment in ' + k + ' near ' + poly[0][0]);
    for (const v of layers.slice(0, i))
      assert.ok(size(clip.intersection(ground[k], ground[v])) < 1e-6, k + ' overlaps ' + v);
  }
  const dry = clip.difference([campus.boundary], ...campus.lakes.map(({ p }) => [p]));
  const joined = clip.union(...layers.map((k) => ground[k]));
  // Five decimal places are retained in ground.json. Only the survey
  // boundary and lake masks have independent (unrounded) coordinates.
  assert.ok(size(clip.xor(joined, dry)) < 0.005);
});

test('All outdoor paving connects to the south gate, with only the enclosed Yifu court separate', () => {
  const parts = clip.union(...paving.map((k) => ground[k]));
  const yard = byID.get(-16439316).holes[0];
  const outside = parts.filter((p) => !covers([p], 123, 47));
  assert.equal(outside.length, 1);
  assert.ok(
    size(
      clip.xor(
        parts.filter((p) => !outside.includes(p)),
        [yard],
      ),
    ) < 0.001,
  );
  for (const xy of [
    [-1.6, 121],
    [79.62, -308],
    [-363.8, 109.27],
    [139.2, -124.5],
    [-131.43, 115.8],
    [-414, 38],
    [-45, -151],
    [-207.6, -173],
    [-157, -80.9],
    [160.12, 42.44],
  ]) {
    assert.ok(covers(outside, ...xy), 'outdoor route missing at ' + xy);
  }
});

test('No driveway or footpath crosses a building, the two lakes or an enclosed playing area', () => {
  const lanes = clip.union(ground.roads, ground.foot, ground.parking);
  const blocked = [
    ...campus.buildings.map(mappedBuilding),
    ...campus.lakes,
    ...campus.grounds.filter(
      (d) =>
        ['soccer', 'basketball', 'tennis', 'swimming_pool', 'running'].includes(d.kind) && d.p.length > 2,
    ),
    { name: 'track shoulder', p: trackOutline() },
    { name: 'volleyball', p: rect(-309.45, 6.33, -284.35, 30.59) },
  ];
  for (const { name, p, holes = [], id } of blocked) {
    const overlap = size(clip.intersection(lanes, [p, ...holes]));
    assert.ok(overlap < 0.001, [name || id, overlap].join(' '));
  }
});

test('Every surface triangulates at one height with matching area and no back-facing or collapsed top faces', () => {
  for (const layer of layers) {
    const { p, i } = mesh(layer);
    const expected = Math.fround(layer === 'lawn' ? 0.036 : pavingLevel);
    let total = 0;
    for (let j = 0; j < i.length; j += 3) {
      const a = i[j] * 3,
        b = i[j + 1] * 3,
        c = i[j + 2] * 3;
      if (layer === 'curbs' && (p[a + 1] !== p[b + 1] || p[b + 1] !== p[c + 1])) continue;
      for (const v of [a, b, c]) assert.equal(p[v + 1], expected, layer);
      const ar = ((p[c] - p[a]) * (p[b + 2] - p[a + 2]) - (p[c + 2] - p[a + 2]) * (p[b] - p[a])) * 0.5;
      assert.ok(ar > 0, layer + ' triangle ' + j / 3);
      total += ar;
    }
    assert.ok(Math.abs(total - size(ground[layer])) < 0.01, layer);
  }
});

test('One continuous path at the south bend, east of Music and along both sides of the dormitory', () => {
  for (const [a, b, key] of [
    [[-416.38, 82], [-386, 82], 'foot'],
    [[5, -179], [60, -179], 'foot'],
    [[-169, -134], [-169, -121], 'roads'],
    [[-166, -170], [-166, -160], 'roads'],
    [[-235, -108], [-235, -99], 'roads'],
    [[-239.5, -83.11], [-232.2, -83.11], 'foot'],
  ]) {
    const n = Math.ceil(dist(a, b) * 10);
    let count = 0,
      previous = false;
    for (let i = 0; i <= n; i++) {
      const now = covers(ground[key], ...lerp(a, b, i / n));
      if (!previous && now) count++;
      previous = now;
    }
    assert.equal(count, 1, 'section starting at ' + a);
  }
});

test('Paved approaches reach the actual stairs and gallery entries, without grass or raised edging', () => {
  for (const [a, b] of [
    [
      [85.75, 32.97],
      [89.64, 32.97],
    ],
    [
      [85.75, 56.51],
      [92.08, 56.51],
    ],
    [
      [73.19, -87.36],
      [84.13, -87.67],
    ],
    [
      [109.37, -7.06],
      [109.37, 1.56],
    ],
    [
      [-180.1, -172.59],
      [-180.1, -164.3],
    ],
    [
      [-175.33, -129.48],
      [-175.33, -128.37],
    ],
    [
      [-225.52, -110.37],
      [-224.71, -107.85],
    ],
    [
      [-223.35, -108],
      [-223.35, -94.86],
    ],
    [
      [-239.89, -165.04],
      [-234.76, -163.85],
    ],
    [
      [-207.68, -180.5],
      [-207.68, -162.63],
    ],
    [
      [-75.42, -91.04],
      [-85.69, -91.17],
    ],
    [
      [-102.13, -228.04],
      [-102.51, -218.44],
    ],
    [
      [136.77, 25.29],
      [159.42, 25.86],
    ],
    [
      [-129.19, -90.59],
      [-123.94, -90.49],
    ],
    [
      [-182.22, -81.09],
      [-182.22, -85.46],
    ],
    [
      [-380, 109.27],
      [-345, 109.27],
    ],
    [
      [-151.4, -30.08],
      [-151.4, -24.5],
    ],
    [
      [-145.1, -37.94],
      [-145.1, -24.35],
    ],
  ]) {
    const n = Math.ceil(dist(a, b) * 6);
    for (let i = 0; i <= n; i++) {
      const xy = lerp(a, b, i / n);
      assert.ok(
        paving.some((k) => covers(ground[k], ...xy)),
        'gap at ' + xy,
      );
      assert.ok(Number.isFinite(surface.floor(...xy)), 'blocked at ' + xy);
    }
  }
});

test('Walkers and bicycles can pass the west gate posts and Music plaza in either direction', () => {
  for (const [start, end, z] of [
    [-380, -345, 109.27],
    [-25.7, 24.5, -141.96],
  ]) {
    for (const ride of [false, true]) {
      const person = { x: start, z, ground: surface.floor(start, z) };
      for (const x of [end, start]) {
        const dx = x - person.x;
        surface.move(person, dx, 0, ride ? (Math.sign(dx) * Math.PI) / 2 : undefined);
        assert.ok(Math.abs(person.x - x) < 0.001, 'blocked near ' + [person.x, z]);
      }
    }
  }
});

test('Paint, drain grates, planting and all lamp bases stay on their own side of the curb', () => {
  for (const [id, layer] of [
    ['crossings', 'roads'],
    ['apron', 'parking'],
    ['housing-paths', 'roads'],
  ]) {
    const { p } = mesh(id);
    for (let i = 0; i < p.length; i += 3)
      assert.ok(covers(ground[layer], p[i], p[i + 2]), id + ' ' + [p[i], p[i + 2]]);
  }
  for (const item of scene.instances.filter(
    (o) => ['trees', 'flora'].includes(o.layer) || ['lamp', 'banner'].includes(o.id),
  )) {
    for (const [x, , z] of item.transforms) {
      assert.ok(!onRoute(x, z, 0.18) && !covers(ground.curbs, x, z), item.id + ' ' + [x, z]);
    }
  }
  const hedge = mesh('hedges').p;
  for (let i = 0; i < hedge.length; i += 3)
    assert.ok(!onRoute(hedge[i], hedge[i + 2]), 'hedge over paving at ' + [hedge[i], hedge[i + 2]]);
  const { p } = mesh('housing-lights');
  for (let i = 0; i < p.length; i += 3)
    if (p[i + 1] < 0.1) assert.ok(!onRoute(p[i], p[i + 2], 0.15), [p[i], p[i + 2]].join(','));
});
