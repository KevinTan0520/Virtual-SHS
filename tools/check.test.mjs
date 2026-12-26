import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import validator from 'gltf-validator';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Box3, BufferAttribute, BufferGeometry, Mesh, PerspectiveCamera, Raycaster, Vector3 } from 'three';
import { createCampus } from '../src/scene.js';
import { campus, area, inside, within, dist, byID, eachEdge, transform } from '../src/geo.js';
import { M } from '../src/materials.js';
import { PIER, ground, WATER_LEVEL } from '../src/terrain.js';
import { allPlaces, places, whole, searchPlaces, byMesh } from '../src/places.js';
import { Navigation, WalkSurface, aim } from '../src/navigation.js';

const world = createCampus();
const surface = new WalkSurface(world);
const file = readFileSync(new URL('../model/Virtual-SHS.glb', import.meta.url));

test('All 56 mapped footprints are represented and both courtyard holes survive', () => {
  assert.equal(campus.buildings.length, 56);
  const ids = world.parts.map((d) => d.sourceId);
  for (const b of campus.buildings) {
    if (b.id === 1207987637) assert.ok(world.parts.some((p) => p.id === 'lake-bridge'));
    else assert.ok(ids.includes(b.id), String(b.id));
  }
  for (const k of [-16439649, -16439316]) assert.equal(byID.get(k).holes.length, 1);
  const zhentao = world.parts.find((d) => d.sourceId === 960668935);
  assert.ok(zhentao.p.some((v, i) => i % 3 === 1 && Math.abs(v - 18.35) < 0.001));
});

test('Longmen doorways, the north oculus and the five south upper windows are visible through the trim', () => {
  const part = world.parts.find((d) => d.sourceId === 368378798);
  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(part.p, 3));
  geo.setIndex(new BufferAttribute(part.i, 1));
  const mesh = new Mesh(geo);
  const site = transform(0, 0, 0.019);
  const hit = (x, y, z, dx, dz) => {
    const [u, v] = site(x, z), [a, b] = site(dx, dz);
    const ray = new Raycaster(new Vector3(u, y, v), new Vector3(a, 0, b));
    return ray.intersectObject(mesh)[0];
  };
  for (const x of [-3.83, -1.23, 0, 1.23, 3.83])
    assert.equal(part.m[hit(x + 0.21, 10.52, 21, 0, -1).face.a], M.GLASS);
  for (const x of [-3.83, 0, 3.83])
    assert.ok(hit(x + 0.22, 2.25, 13, 0, -1).distance > 5, 'portico opening at ' + x);
  for (const y of [4.83, 8.06, 10.85])
    assert.equal(part.m[hit(0.24, y, -15, 0, 1).face.a], M.GLASS);
  assert.equal(part.m[hit(0.75, 10.85, -15, 0, 1).face.a], M.STONE);
  for (const s of [-1, 1])
    assert.equal(part.m[hit(s * 37, 0.688, -0.29, -s, 0).face.a], M.GLASS, 'side door clears plinth');
});

test('Longmen landings follow each tread, with clear passages and solid piers', () => {
  const site = transform(0, 0, 0.019);
  const level = (x, z) => surface.floor(...site(x, z));
  for (const x of [-3.83, 0, 3.83]) {
    const heights = [12.62, 12.36, 12, 11.62, 11.27, 9.1].map((z) => level(x, z));
    assert.deepEqual(heights.map((h) => Math.round(h * 100)), [9, 22, 36, 50, 64, 64]);
    assert.ok(Number.isNaN(level(x, 7.9)));
  }
  for (const s of [-1, 1]) {
    for (const x of [2.18, 5.44]) assert.ok(Number.isNaN(level(x * s, 10.44)));
    assert.ok(Number.isNaN(level(34.4 * s, 0.43)));
    const heights = [35.29, 34.89, 34.54, 34.1].map((x) => level(s * x, -0.68));
    assert.deepEqual(heights.map((h) => Math.round(h * 100)), [9, 22, 37, 51]);
  }
  assert.ok(level(0, -11.1) < 0.1 && Number.isNaN(level(0, -10.51)));
});

test('The paved and green surfaces partition the site, excluding both lakes', () => {
  const plan = Object.entries(ground)
    .filter(([k]) => k !== 'streets')
    .flatMap(([, g]) => g.flat(1));
  const water = campus.lakes.reduce((a, l) => a + Math.abs(area(l.p)), 0);
  const patchArea = plan.reduce((a, p) => a + area(p), 0);
  const total = Math.abs(area(campus.boundary));
  assert.ok(Math.abs(total - patchArea - water) < 0.5);
  assert.ok(total > 200000 && total < 210000);
  for (const lake of campus.lakes) {
    const waterMesh = world.parts.find((p) => p.id === String(lake.id));
    assert.ok(waterMesh.p.every((a, i) => i % 3 !== 1 || Math.abs(a - WATER_LEVEL) < 1e-5));
  }
});

test('No out-of-range indices, invalid normals or coordinates. IDs are unique.', () => {
  const ids = new Set();
  for (const { p, n, c, i, m, id, transforms } of [...world.parts, ...world.instances]) {
    assert.ok(id && !ids.has(id), id);
    ids.add(id);
    assert.ok(p.every(Number.isFinite) && n.every(Number.isFinite) && c.every(Number.isFinite), id);
    assert.equal(p.length, m.length * 3);
    assert.equal(n.length, p.length);
    assert.equal(c.length, p.length);
    assert.ok(i.length > 0 && i.length % 3 === 0);
    assert.ok(
      i.every((idx) => idx < m.length),
      id,
    );
    for (let j = 0; j < n.length; j += 3)
      assert.ok(Math.abs(n[j] ** 2 + n[j + 1] ** 2 + n[j + 2] ** 2 - 1) < 0.001, id);
    if (transforms)
      assert.ok(
        transforms.every((t) => t.length === 7 && t.every(Number.isFinite) && t.slice(4).every((q) => q > 0)),
      );
  }
});

test('Raised terrain stays in green space and planted objects stay off the pitches', () => {
  const green = ground.lawn.map(([p, ...holes]) => ({ p, holes }));
  const paths = [...ground.roads, ...ground.foot].map(([p, ...holes]) => ({ p, holes }));
  for (const t of world.trees) assert.ok(!paths.some((path) => within(t.x, t.z, path)));
  const parks = world.parts.find((d) => d.id === 'knolls').p;
  for (let i = 0; i < parks.length; i += 3) {
    assert.ok(
      green.some((f) => within(parks[i], parks[i + 2], f)),
      'Raised lawn over paving at ' + [parks[i], parks[i + 2]],
    );
  }
  const pitches = campus.grounds.filter(
    (g) => ['soccer', 'basketball', 'swimming_pool', 'tennis', 'running'].includes(g.kind) && g.p.length > 2,
  );
  for (const item of world.instances.filter((o) => o.layer === 'trees' || o.layer === 'flora')) {
    for (const [x, , z] of item.transforms)
      assert.ok(!pitches.some((g) => inside(x, z, g.p)), item.id + ' ' + [x, z]);
  }
});

test('Deterministic vegetation, including mobile and desktop collision footprints', () => {
  const checksum = (trees) => createHash('sha256').update(JSON.stringify(trees)).digest('hex');
  assert.equal(checksum(world.trees), checksum(createCampus().trees));
  assert.ok(world.trees.length > 950);
  for (const t of world.trees) {
    assert.ok(inside(t.x, t.z, campus.boundary));
    assert.ok(!campus.lakes.some((l) => inside(t.x, t.z, l.p)));
  }
  for (const item of world.instances.filter((o) => ['lamp', 'banner'].includes(o.id))) {
    for (const [x, y, z] of item.transforms) assert.ok(!campus.lakes.some((l) => inside(x, z, l.p)), item.id);
  }
});

test('40 destinations, 2 overviews, pin links and lookup aliases', () => {
  assert.equal(places.length, 40);
  assert.equal(new Set(allPlaces.map((d) => d.id)).size, 42);
  for (const d of places) {
    assert.equal(searchPlaces(d.name)[0].id, d.id);
    for (const id of d.codes) assert.equal(byMesh.get(String(id)), d);
  }
  for (const [q, want] of [
    ['图书馆', 'nianci'],
    ['先棉堂', 'xianmian'],
    ['longmen', 'longmen'],
    ['新南门', 'westgate'],
    ['黄色平台', 'west-deck'],
    ['九曲桥', 'bridge'],
    ['中兴亭', 'bridge'],
    ['屋顶草坪', 'badminton'],
    ['羽毛球馆外梯', 'sports-link'],
    ['400号', 'south'],
    ['影视传媒中心', 'media'],
    ['影视媒体中心', 'media'],
    ['游泳馆与乒乓馆', 'natatorium'],
    ['方孔', 'gym'],
  ]) {
    assert.equal(searchPlaces(q)[0].id, want);
  }
});

test('Every ground preset starts on an accessible surface, facing its building', () => {
  const nav = new Navigation(world);
  for (const d of allPlaces) {
    const [x, z] = d.walk;
    assert.ok(Number.isFinite(surface.floor(x, z, d.level)), d.id);
    for (const mode of ['walk', 'bike']) {
      const p = nav.stationPose(d, mode);
      assert.ok(dist([p.x, p.z], d.walk) < 0.01, d.id);
      assert.ok([p.x, p.y, p.z, p.pitch, p.yaw].every(Number.isFinite));
      const [a, b, c] = d.walkLook ?? d.look;
      assert.ok((a - x) * Math.sin(p.yaw) - (c - z) * Math.cos(p.yaw) > 0);
    }
  }
});

test('A continuous ground path joins each landing to the Longmen forecourt', () => {
  const x0 = -486,
    z0 = -326,
    width = 660,
    height = 462,
    grid = new Uint8Array(width * height);
  const start = (34 - z0) * width - x0;
  const queue = [start];
  grid[start] = 2;
  for (let q = 0; q < queue.length; q++) {
    for (const i of [queue[q] - 1, queue[q] + 1, queue[q] - width, queue[q] + width]) {
      if (i < 0 || i >= grid.length || grid[i]) continue;
      const x = (i % width) + x0,
        z = Math.floor(i / width) + z0;
      grid[i] = Number.isFinite(surface.floor(x, z)) ? 2 : 1;
      if (grid[i] === 2) queue.push(i);
    }
  }
  const missed = allPlaces.filter(({ walk: [x, z] }) => {
    const i = (Math.round(z) - z0) * width + Math.round(x) - x0;
    return ![0, -1, 1, -width, width].some((k) => grid[i + k] === 2);
  });
  assert.deepEqual(
    missed.map((d) => d.id),
    [],
  );
  assert.ok(queue.length > 127000);
});

test('Walls and water stop a moving visitor. The paved bridge can be crossed.', () => {
  const p = { x: 0, z: 19, ground: 0 };
  surface.move(p, 0, -36);
  assert.ok(p.z > 7.7 && p.z < 9);
  assert.ok(!Number.isFinite(surface.floor(-48, 58)));
  assert.ok(!Number.isFinite(surface.floor(-211, -60)));
  const start = { x: PIER[0][0], z: PIER[0][1], ground: 0.372 };
  eachEdge(
    PIER,
    (a, b) => {
      surface.move(start, b[0] - a[0], b[1] - a[1]);
      assert.ok(dist([start.x, start.z], b) < 0.02);
    },
    false,
  );
  const landing = { x: -402, z: -105, ground: 0.08 };
  surface.move(landing, 0, -13);
  assert.ok(landing.ground > 4 && landing.z < -116);
  surface.move(landing, 0, 13);
  assert.ok(landing.ground < 0.15);
});

test('Full-school framing contains the outline at wide and narrow aspect ratios', () => {
  for (const aspect of [1.6, 16 / 9, 2.1, 1.28, 1, 0.8, 393 / 852, 360 / 800]) {
    const nav = new Navigation(world),
      camera = new PerspectiveCamera(42, aspect, 0.1, 3500);
    nav.fit(aspect);
    nav.visit(whole, 'orbit', 0);
    nav.updateCamera(camera);
    let max = 0;
    for (const [x, z] of campus.boundary) {
      const v = new Vector3(x, 0, z).project(camera);
      max = Math.max(max, Math.abs(v.x), Math.abs(v.y));
    }
    assert.ok(max < 0.99, 'aspect ' + aspect + ', projected edge ' + max);
  }
});

test('Both approaches, the stone spans and the pavilion roof fit in the bridge preset', () => {
  const nav = new Navigation(world),
    bridge = world.parts.find((o) => o.id === 'lake-bridge');
  const v = new Vector3();
  for (const aspect of [360 / 900, 393 / 852, 0.75, 0.93, 0.94, 1, 1.19, 4 / 3, 1.6, 16 / 9, 2.1]) {
    const camera = new PerspectiveCamera(44, aspect, 0.1, 3400);
    nav.fit(aspect);
    nav.visit(byMesh.get('lake-bridge'), 'orbit', 0);
    nav.updateCamera(camera);
    for (let i = 0; i < bridge.p.length; i += 3) {
      v.fromArray(bridge.p, i);
      if (v.y < 0) continue;
      v.project(camera);
      assert.ok(
        Math.abs(v.x) < 0.85 && Math.abs(v.y) < 0.75 && Math.abs(v.z) < 1,
        'clipped at aspect ' + aspect,
      );
    }
  }
});

test('Orbit, pan, zoom, mode transitions and interrupted flights stay finite', () => {
  const nav = new Navigation(world);
  for (const d of allPlaces) {
    nav.visit(d, 'orbit', 0);
    const v = aim(nav.pose);
    if (d !== whole) assert.ok(v.every((x, i) => Math.abs(x - d.look[i]) < 0.0001));
    nav.rotate(104, 13);
    nav.pan(26, 18, 800);
    nav.zoom(0.81);
    nav.switch('fly');
    nav.tick(0.15);
    nav.takeControl();
    nav.held.add('KeyW');
    nav.tick(0.02);
    nav.visit(d, 'walk', 0.1);
    nav.tick(0.2);
    nav.switch('bike');
    nav.takeControl();
    nav.held.add('KeyA');
    nav.tick(0.05);
    nav.switch('orbit');
    nav.tick(1.45);
    assert.ok(Object.values(nav.pose).every(Number.isFinite));
  }
});

test('The offline page includes the full project license and third-party notices', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const license = readFileSync(new URL('../LICENSE', import.meta.url), 'utf8');
  const embedded = html.match(/<pre id="project-license">([\s\S]*?)<\/pre>/);
  assert.ok(embedded);
  const text = embedded[1].replaceAll('&lt;', '<').replaceAll('&amp;', '&');
  assert.equal(text.replaceAll('\r\n', '\n'), license.replaceAll('\r\n', '\n'));
  assert.match(html, /OpenStreetMap contributors/);
  assert.match(html, /three.js authors/i);
});

test('No external scripts, styles or runtime models are required', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.doesNotMatch(html, /<script[^>]+src=|<link[^>]+stylesheet|__APP__|__NOTICES__|__PROJECT_LICENSE__|__STYLES__/i);
});

test('Khronos glTF validation and an independent GLTFLoader round trip', async () => {
  const report = await validator.validateBytes(file, { maxIssues: 12 });
  assert.equal(report.issues.numErrors, 0, JSON.stringify(report.issues));
  assert.equal(report.issues.numWarnings, 0, JSON.stringify(report.issues));
  const { scene } = await new GLTFLoader().parseAsync(
    file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength),
    '',
  );
  assert.equal(scene.children.length, 7);
  assert.ok(!world.instances.some((o) => o.id === 'bench'));
  scene.traverse((o) => assert.doesNotMatch(o.name, /长椅|^bench\b/i));
  assert.ok(scene.getObjectByName('九曲桥与中兴亭'));
  const b = new Box3().setFromObject(scene);
  assert.ok(b.max.x - b.min.x > 650 && b.max.z - b.min.z > 440);
  assert.ok(b.min.y < -0.6 && b.max.y > 24 && b.max.y < 35);
  const buildings = scene.children.find((g) => g.name.includes('建筑'));
  for (const name of ['中兴楼', '龙门楼', '甄陶楼', '先棉堂', '逸夫楼', '西楼B'])
    assert.ok(buildings.getObjectByName(name), name);
});
