import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BufferAttribute, BufferGeometry, Mesh, PerspectiveCamera, Raycaster, Vector3 } from 'three';
import { createCampus } from '../src/scene.js';
import { M } from '../src/materials.js';
import { dist, inside, byID, transform } from '../src/geo.js';
import { eastField, mapFutsal } from '../src/futsal.js';
import { Navigation, WalkSurface, aim } from '../src/navigation.js';
import { byMesh, placeById, searchPlaces } from '../src/places.js';

const model = createCampus(),
  surface = new WalkSurface(model);
const close = (actual, expected, tolerance = 0.002) =>
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} ≠ ${expected}`);

function local(id, x, z, angle) {
  const site = transform(x, z, angle);
  const part = model.parts.find((p) => p.id === id);
  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(part.p, 3));
  geo.setIndex(new BufferAttribute(part.i, 1));
  const mesh = new Mesh(geo);
  const ray = (u, y, v, dx, dy, dz) => {
    const [a, b] = site(u, v),
      [du, dv] = site(dx, dz);
    return new Raycaster(new Vector3(a, y, b), new Vector3(du - x, dy, dv - z).normalize());
  };
  const hit = (u, y, v, dx, dy, dz) => {
    const result = ray(u, y, v, dx, dy, dz).intersectObject(mesh, false)[0];
    assert.ok(result, `${id} missed at ${[u, y, v]}`);
    return { y: result.point.y, distance: result.distance, material: part.m[result.face.a] };
  };
  const clear = (...args) => !ray(...args).intersectObject(mesh, false).length;
  return { site, hit, clear, level: (u, v) => surface.floor(...site(u, v)) };
}

const south = local('south', -1.6, 123.21, 0);
const north = local('north', 80, -312.72, Math.PI + 0.163);
const field = local('eastpitch', ...eastField.frame);

function roundTrip(site, path) {
  for (const route of [path, path.slice().reverse()]) {
    for (const bike of [false, true]) {
      const [x, z] = site(...route[0]);
      const p = { x, z, ground: surface.floor(x, z) };
      assert.ok(Number.isFinite(p.ground));
      for (const point of route.slice(1)) {
        const [u, v] = site(...point),
          dx = u - p.x,
          dz = v - p.z;
        surface.move(p, dx, dz, bike ? Math.atan2(dx, -dz) : undefined);
        assert.ok(dist([u, v], [p.x, p.z]) < 0.002, `Blocked before ${point}, bike=${bike}`);
      }
    }
  }
}

test('Main gates admit walkers and bicycles between solid open leaves and piers', () => {
  for (const [gate, pier, leafX, leafZ] of [
    [south, 4.84, 3.57, -0.47],
    [north, 6.13, 4.39, -1.72],
  ]) {
    for (const x of [-2.5, 0, 2.5])
      roundTrip(gate.site, [
        [x, 9.94],
        [x, -11],
      ]);
    for (const s of [-1, 1]) {
      assert.ok(Number.isNaN(gate.level(s * pier, 0.98)));
      assert.ok(Number.isNaN(gate.level(s * leafX, leafZ)));
      const badge = gate.hit(0, 2.825, leafZ, s, 0, 0);
      assert.equal(badge.material, M.METAL);
      close(badge.distance, leafX - 0.052, 0.017);
    }
  }
});

test('South wings rise, fall and turn up with open slots above glazed guardhouses', () => {
  for (const s of [-1, 1]) {
    const at = (x, z) => south.hit(s * x, 12, z, 0, -1, 0).y;
    assert.ok(at(4, 3.28) > 9.3 && at(13.65, 3.28) < 5.7);
    assert.ok(at(15.31, 3.28) > at(13.65, 3.28) + 0.3);
    assert.ok(at(8.25, 0) < 4 && at(8.66, 0) > 7.5);
    assert.equal(south.hit(s * 8.47, 1.66, 5, 0, 0, -1).material, M.GLASS);
  }
});

test('North gate has two upturned caps and two glazed booths', () => {
  for (const s of [-1, 1]) {
    const y = (u) => north.hit(s * u, 10, 0, 0, -1, 0).y;
    assert.ok(y(6.1) < y(5.04) && y(6.16) < y(7.23));
    const end = north.hit(s * 9.15, 10, 1.76, 0, -1, 0).y;
    // The office-side fascia tucks under its roof. The free blade rises higher.
    assert.ok(s < 0 ? end > 6.3 && end < 6.465 : end > 6.9);
  }
  for (const x of [-6.47, 11.42]) assert.equal(north.hit(x, 1.6, 5, 0, 0, -1).material, M.GLASS);
});

test('North name wall, plinth and coping curve together in plan', () => {
  for (const y of [0.29, 1.19, 2.125, 3.13, 3.55]) {
    // The planter covers the plinth from the street. Sample its back in
    // the gap between masonry and office, and the higher tiers from outside.
    const depth = (dx) =>
      y < 0.5
        ? -north.hit(-13.64 + dx, y, 0.74, 0, 0, 1).distance
        : north.hit(-13.64 + dx, y, 6, 0, 0, -1).distance;
    const mid = depth(0);
    for (const s of [-1, 1]) {
      assert.ok(mid - depth(s * 3.12) > 0.77);
      assert.ok(mid - depth(s * 1.57) > 0.18);
      close(depth(s * 3.12), depth(-s * 3.12));
    }
  }
});

test('The only pedestrian gate is between the north wall and the left booth', () => {
  for (const x of [-8.97, -8.62, -8.27]) {
    roundTrip(north.site, [
      [x, 8],
      [x, -10.85],
      [-3.05, -10.85],
    ]);
    for (const y of [0.37, 1.74, 2.33]) assert.ok(north.clear(x, y, 7, 0, 0, -1));
    assert.ok(north.hit(x, 1.7, 2.14, 0, 1, 0).y > 2.6);
  }
  for (const x of [-9.94, -9.46, -7.42])
    assert.ok(Number.isNaN(north.level(x, 2.1)), 'solid jamb, folded leaf and booth');
  for (const x of [7.28, 8.298, 9.31]) {
    const panel = north.hit(x, 1.65, 6, 0, 0, -1);
    assert.equal(panel.material, M.STONE);
    assert.ok(Number.isNaN(north.level(x, 6 - panel.distance)), 'solid wall right of the main gate');
  }
});

test('Two complete futsal pitches have independent circles, penalty arcs and four 3 × 2 m clear goals', () => {
  const painted = (x, z) => close(field.hit(x, 1, z, 0, -1, 0).y, 0.152, 0.003);
  for (const center of [-16.3, 16.3]) {
    close(field.level(0, center), 0.14);
    painted(0, center);
    painted(6, center);
    for (const s of [-1, 1]) {
      painted(0, center + s * 3);
      const z = center + s * 14;
      painted(0, z - s * 6);
      painted(0, z - s * 10);
      for (const v of [-1, 1]) {
        painted(v * (1.58 + Math.sqrt(18)), z - s * Math.sqrt(18));
        close(field.hit(0, 1.37, z, v, 0, 0).distance, 1.5);
        assert.ok(Number.isNaN(field.level(v * 1.54, z)));
      }
      close(field.hit(0, 1.37, z, 0, 1, 0).y - field.level(0, center), 2);
      assert.ok(Number.isNaN(field.level(0, z + s)));
    }
  }
});

test('The west footpath connects both courts around the end of the divider', () => {
  for (const s of [-1, 1]) {
    roundTrip(field.site, [
      [-15.9, 0.93],
      [-9.55, 0.93],
      [-9.55, s * 16.3],
      [0, s * 16.3],
    ]);
    assert.ok(Number.isNaN(field.level(-10.8, 4 * s)));
    assert.ok(Number.isNaN(field.level(8.73, 32.5 * s)));
  }
  assert.ok(Number.isNaN(field.level(-2.17, 0)));
  assert.ok(Number.isFinite(field.level(-9.55, 0)));
});

test('Map markings, ground identifier and aliases refer to the same pair of courts', () => {
  const survey = byID.get(eastField.id),
    loops = [];
  mapFutsal((p) => {
    for (const point of p) assert.ok(inside(...point, survey.p));
    if (dist(p[0], p.at(-1)) < 0.001) loops.push(p);
  });
  assert.equal(loops.length, 2);
  for (const [i, ring] of loops.entries())
    for (const point of ring) close(dist(point, field.site(0, eastField.centers[i])), 3);
  for (const id of ['eastpitch', String(survey.id)]) assert.equal(byMesh.get(id).id, 'field');
  for (const name of ['东区球场', '五人制足球场', 'futsal']) assert.equal(searchPlaces(name)[0].id, 'field');
  assert.deepEqual(
    searchPlaces('排球场').map((p) => p.id),
    ['volleyball'],
  );
});

test('Gate piers and all four goals stay in frame on desktop, tablet and phone', () => {
  const nav = new Navigation(model),
    camera = new PerspectiveCamera();
  for (const aspect of [16 / 9, 4 / 3, 393 / 852, 360 / 800]) {
    nav.fit(aspect);
    camera.aspect = aspect;
    for (const [id, place, w, h, d] of [
      ['south', south, 5.48, 10.5, 1.88],
      ['north', north, 6.92, 7.94, 1.14],
      ['field', field, 1.58, 2.22, 31.44],
    ]) {
      nav.visit(placeById.get(id), 'orbit', 0);
      nav.updateCamera(camera);
      camera.updateMatrixWorld();
      for (const s of [-1, 1])
        for (const v of [-1, 1])
          for (const y of [0.14, h]) {
            const [x, z] = place.site(s * w, v * d);
            const p = new Vector3(x, y, z).project(camera);
            assert.ok(
              Math.abs(p.x) < 1 && Math.abs(p.y) < 1 && Math.abs(p.z) < 1,
              `${id} cropped at ${aspect} ${p.toArray()}`,
            );
          }
    }
  }
});

test('Vertical panning follows the drag at high and near-horizontal orbit angles', () => {
  const nav = new Navigation(model);
  for (const [width, height] of [
    [393, 852],
    [844, 390],
    [1440, 900],
  ]) {
    const camera = new PerspectiveCamera(42, width / height);
    nav.fit(camera.aspect);
    for (const id of ['north', 'south', 'field', 'campus']) {
      for (const dy of [-20, 20]) {
        nav.visit(placeById.get(id), 'orbit', 0);
        const center = new Vector3(...aim(nav.pose));
        const { yaw, pitch, radius } = nav.pose;
        nav.pan(23, dy, height);
        nav.updateCamera(camera);
        center.project(camera);
        close((center.x * width) / 2, 23, 2);
        close((-center.y * height) / 2, dy, 2);
        close(nav.pose.yaw, yaw);
        close(nav.pose.pitch, pitch);
        close(nav.pose.radius, radius);
      }
    }
  }
});
