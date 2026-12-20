import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BufferAttribute, BufferGeometry, Mesh, Raycaster, Vector3 } from 'three';
import { createCampus } from '../src/scene.js';
import { M } from '../src/materials.js';
import { dist, transform, within } from '../src/geo.js';
import { WalkSurface } from '../src/navigation.js';
import { placeById } from '../src/places.js';

const campus = createCampus();
const walk = new WalkSurface(campus);
const sites = {
  zhentao: transform(0, 0, 0),
  office: transform(109.36, -15.062, -0.001),
  zhongxing: transform(-93.34, 58.06, 0.0155),
  nianci: transform(0, 0, 0),
  xianmian: transform(68.32, 57.07, Math.PI / 2 + 0.008),
  engineering: transform(94.06, -87.7, Math.PI / 2 - 0.003),
};
const models = {};
for (const key of Object.keys(sites)) {
  const spot = placeById.get(key);
  const part = campus.parts.find((p) => p.name === spot.name);
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(part.p, 3));
  geometry.setIndex(new BufferAttribute(part.i, 1));
  models[key] = { part, mesh: new Mesh(geometry) };
}

// Sample the first visible surface. This also catches windows covered by a
// later wall panel, which can't be detected by counting glass vertices.
function cast(id, origin, direction, far = 100) {
  const [x, y, z] = origin,
    [dx, dy, dz] = direction;
  const pos = sites[id];
  const [u, v] = pos(x, z),
    [a, b] = pos(x + dx, z + dz);
  const ray = new Raycaster(new Vector3(u, y, v), new Vector3(a - u, dy, b - v).normalize(), 0, far);
  const { part, mesh } = models[id];
  const hit = ray.intersectObject(mesh, false)[0];
  if (!hit) return null;
  return { type: part.m[hit.face.a], distance: hit.distance, height: hit.point.y };
}

test('Zhentao entrance is recessed below an open corner, separate from the west projecting glass', () => {
  const probe = (x, y) => cast('zhentao', [x, y, -131], [0, 0, -1]);
  assert.equal(probe(86.32, 2.32).type, M.CURTAIN);
  assert.ok(probe(86.32, 2.32).distance - probe(86.32, 4.69).distance > 2.9);
  assert.equal(probe(81.3, 7.73).type, M.STONE);
  const toWest = (y) => cast('zhentao', [64, y, -145.943], [1, 0, 0]);
  assert.equal(toWest(6.42).type, M.GLASS);
  assert.equal(toWest(10.71).type, M.GLASS);
  assert.ok(toWest(6.42).distance - toWest(10.71).distance > 1);
  for (let i = 0; i < 8; i++) assert.equal(probe(86.43 + 4.706 * i, 15.4).type, M.GLASS);
  const skylight = (z) => cast('zhentao', [91.618, 26, z], [0, -1, 0]);
  for (const z of [-183.23, -172.18, -159.83]) assert.equal(skylight(z).type, M.GLASS);
  assert.ok(skylight(-175.21).height > 18.35);
  assert.equal(cast('zhentao', [110.14, 21, -172], [0, -1, 0]).type, M.LAWN);
});

test('Office west side has one entrance below five narrow windows and a solid brick ground floor', () => {
  const west = (z, y) => cast('office', [-28, y, z], [1, 0, 0]);
  assert.equal(west(0.317, 2.15).type, M.GLASS);
  for (const s of [-1, 1]) assert.equal(west(s * 3.1, 1.91).type, M.BRICK);
  for (let i = -2; i <= 2; i++) assert.equal(west(i * 2.364 + 0.189, 6.267).type, M.GLASS);
  const finial = cast('office', [0.079, 11.6, 15], [0, 0, -1]);
  assert.equal(finial.type, M.STONE);
  assert.ok(finial.distance < 8);
});

test('Four open triangles, diagonal crossing and side doors survive on Zhongxing', () => {
  const up = (x, z) => cast('zhongxing', [x, 2.4, z], [0, 1, 0]);
  for (const [x, z] of [
    [10.747, -25.639],
    [19.93, -25.639],
    [15.12, -22.475],
    [15.12, -28.843],
  ])
    assert.equal(up(x, z), null);
  assert.ok(Math.abs(up(15.14, -25.644).height - 4.413) < 0.006);
  assert.equal(cast('zhongxing', [20.288, 2.724, -23], [0, 0, 1]).type, M.GLASS);
  assert.equal(cast('zhongxing', [13.292, 1.892, 29], [0, 0, -1]).type, M.GLASS);
  for (const s of [-1, 1])
    for (let j = 0; j < 4; j++)
      assert.equal(cast('zhongxing', [33, 6.644, 1.917 + s * (5.551 + 4.451 * j)], [-1, 0, 0]).type, M.GLASS);
  assert.equal(cast('zhongxing', [-4.724, 26, 0], [0, -1, 0]).height < 1, true);
  assert.equal(cast('zhongxing', [6.44, 26, 0], [0, -1, 0]).type, M.TILE);
  for (let i = 0; i < 19; i++) {
    const x = 17.72 - ((i + 0.5) * 6.21) / 19,
      y = 1.31 + ((i + 1) * (4.429 - 1.31)) / 19;
    const headroom = cast('zhongxing', [x, y + 0.014, -20.312], [0, 1, 0], 2.02);
    assert.equal(headroom, null, 'low soffit above step ' + (i + 1));
    const foot = cast('zhongxing', [x, y + 0.317, -20.312], [0, -1, 0]);
    assert.ok(Math.abs(foot.height - y) < 0.002);
  }
});

test('All 45 library tower lights are visible through the arc, with no storey bands in the glass', () => {
  const data = [];
  for (let i = 0; i < 5; i++) {
    const a = 0.387 + ((Math.PI / 2 - 2 * 0.387) * (i + 0.5)) / 5;
    const x = Math.sin(a),
      z = Math.cos(a);
    for (let j = 0; j < 9; j++) {
      const hit = cast(
        'nianci',
        [-139.91 + 17 * x, 1.582 + ((j + 0.5) * 13.158) / 9, -47.254 + 17 * z],
        [-x, 0, -z],
      );
      assert.equal(hit.type, M.MIRROR_GLASS);
      data.push(hit.distance);
    }
  }
  assert.ok(Math.max(...data) - Math.min(...data) < 0.003);
  assert.equal(cast('nianci', [-144.31, 1.91, -33], [0, 0, -1]).type, M.GLASS);
  assert.equal(cast('nianci', [-170, 1.97, -55.17], [1, 0, 0]).type, M.GLASS);
});

test('Xianmian has paired stair lights above the door and two staggered north window columns', () => {
  for (const x of [-1.048, 1.048])
    for (const y of [6.15, 10.36]) assert.equal(cast('xianmian', [x, y, 15], [0, 0, -1]).type, M.GLASS);
  for (const [z, y] of [
    [-1.37, 4.25],
    [-1.37, 8.29],
    [1.393, 6.21],
    [1.393, 10.194],
    [1.377, 1.92],
  ])
    assert.equal(cast('xianmian', [-30, y, z], [1, 0, 0]).type, M.GLASS);
  assert.equal(cast('xianmian', [-30, 6.21, -1.397], [1, 0, 0]).type, M.STONE);
  assert.equal(cast('xianmian', [-30, 14.027, -0.538], [1, 0, 0]).type, M.GLASS);
  assert.equal(cast('xianmian', [0.031, 14.212, 13], [0, 0, -1]).type, M.STONE);
});

test('Engineering west side has two stair bays, a three-part entry and room under the lintel', () => {
  const west = (x, y) => cast('engineering', [x, y, 14], [0, 0, -1]);
  for (const s of [-1, 1]) {
    assert.equal(west(s * 17.857, 4.241).type, M.GLASS);
    assert.equal(west(s * 17.857, 6.325).type, M.STONE);
    assert.equal(west(s * 1.593, 6.239).type, M.GLASS);
  }
  assert.equal(west(0.281, 6.149).type, M.GLASS);
  assert.equal(west(0.34, 1.813).type, M.GLASS);
  assert.ok(west(0.34, 1.813).distance - west(0.34, 4.417).distance > 2.1);
  for (const s of [-1, 1]) assert.equal(cast('engineering', [s * 37, 1.626, 0.43], [-s, 0, 0]).type, M.GLASS);
});

const routes = {
  office: [
    [0.326, [-25, 0], [-19.86, 0]],
    [0.334, [0, 14], [0, 7.355]],
  ],
  xianmian: [
    [0.577, [0, 17], [0, 10.56]],
    [0.469, [-32, 1.567], [-26.04, 1.567]],
  ],
  engineering: [
    [0.513, [0, 14], [0, 7.974]],
    [0.506, [-37, 0], [-32.88, 0]],
    [0.506, [37, 0], [32.89, 0]],
  ],
  zhongxing: [
    [0.825, [30.4, 1.917], [25.378, 1.917]],
    [0.549, [18.4, -35], [18.4, -25.6], [7.603, -25.6]],
    [0.549, [4.64, -31.507], [12.5, -31.507], [12.5, -25.7], [7.57, -25.7]],
    [
      1.31,
      [29.41, -26.39],
      [20, -26.39],
      [13, -25],
      [13, -21.875],
      [18.41, -21.875],
      [18.41, -20.5],
      [20.39, -20.5],
      [20.39, -20.013],
    ],
    [1.31, [28.4, -21.09], [20.7, -21.09], [20.7, -19.983]],
    [0.924, [13.2, 28], [13.2, 23.839]],
    [4.429, [28.4, -20.31], [18.17, -20.31], [7.84, -20.31]],
  ],
  zhentao: [
    [0.564, [87.1, -132], [87.1, -141.693]],
    [0.564, [81.24, -133], [81.24, -204.51]],
    [0.564, [103.79, -139.71], [94.91, -139.71], [94.91, -138.12], [88.89, -138.12], [88.89, -141.59]],
    [0.564, [118.24, -171.2], [94.815, -171.2]],
    [0.205, [120, -198.54], [116.224, -198.54]],
  ],
  nianci: [
    [0.595, [-144.66, -33], [-144.66, -41.331]],
    [
      0.595,
      [-155.125, -28.119],
      [-155.142, -29.828],
      ...Array.from({ length: 25 }, (_, i) => {
        const a = 0.136 + ((Math.PI / 2 - 0.136) * i) / 24;
        return [-155.597 + 7.524 * Math.sin(a), -37.505 + 7.524 * Math.cos(a)];
      }),
      [-148.073, -40.4],
      [-144.71, -40.4],
      [-144.71, -41.331],
    ],
    [0.208, [-165, -55.49], [-162.41, -55.49]],
  ],
};

test('Twenty-one entrance routes follow the stonework in both directions, including three ramps', () => {
  for (const [id, paths] of Object.entries(routes))
    for (const [level, ...points] of paths) {
      const line = points.map((p) => sites[id](...p));
      const [x, z] = line[0];
      const p = { x, z, ground: walk.floor(x, z) };
      for (const reverse of [false, true]) {
        if (reverse) line.reverse();
        for (const goal of line.slice(1)) {
          const distance = dist([p.x, p.z], goal);
          const n = Math.ceil(distance / 0.298);
          const dx = (goal[0] - p.x) / n,
            dz = (goal[1] - p.z) / n;
          for (let i = 0; i < n; i++) {
            walk.move(p, dx, dz);
            if (!reverse && (i % 3 === 0 || i === n - 1)) {
              const ray = new Raycaster(
                new Vector3(p.x, p.ground + 1.96, p.z),
                new Vector3(0, -1, 0),
                0,
                2.16,
              );
              const surface = ray.intersectObject(models[id].mesh, false)[0]?.point.y ?? 0.087;
              assert.ok(
                Math.abs(surface - p.ground) < 0.07,
                id + ' height at ' + [p.x, p.z] + ': ' + [surface, p.ground],
              );
            }
          }
          assert.ok(dist([p.x, p.z], goal) < 0.001, id + ' stopped before ' + goal);
        }
        if (!reverse) assert.ok(Math.abs(p.ground - level) < 0.005, id + ' landing ' + p.ground);
      }
    }
  const stairs = campus.floors.filter((f) => f.footprint);
  for (const item of campus.instances.filter((x) => x.id === 'lamp'))
    for (const [x, , z] of item.transforms) assert.ok(!stairs.some((f) => within(x, z, f)));
});

test('All six named building meshes in the GLB use the latest vertex and triangle counts', () => {
  const file = readFileSync(new URL('../model/Virtual-SHS.glb', import.meta.url));
  const doc = JSON.parse(file.subarray(20, 20 + file.readUInt32LE(12)));
  for (const [key, { part }] of Object.entries(models)) {
    const node = doc.nodes.find((n) => n.name === part.name && n.mesh !== undefined);
    const prims = doc.meshes[node.mesh].primitives;
    assert.equal(doc.accessors[prims[0].attributes.POSITION].count, part.m.length, key);
    assert.equal(
      prims.reduce((n, p) => n + doc.accessors[p.indices].count, 0),
      part.i.length,
      key,
    );
  }
});
