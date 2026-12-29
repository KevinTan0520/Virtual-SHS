import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Box3, BufferAttribute, BufferGeometry, Mesh, PerspectiveCamera, Raycaster, Vector3 } from 'three';
import { createCampus } from '../src/scene.js';
import { createCharacter } from '../src/character.js';
import { placeById, searchPlaces } from '../src/places.js';
import { Navigation, WalkSurface } from '../src/navigation.js';
import { dist, eachEdge, lerp, rect, side, transform, within } from '../src/geo.js';

const world = createCampus();
const walk = new WalkSurface(world);
const hall = transform(-93.34, 58.06, 0.0155);

function close(value, wanted, label, delta = 0.0001) {
  assert.ok(Math.abs(value - wanted) < delta, label + ' expected ' + wanted + ', found ' + value);
}

function topAt(id) {
  const part = world.parts.find((o) => o.sourceId === id || o.id === id);
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(part.p, 3));
  geometry.setIndex(new BufferAttribute(part.i, 1));
  const mesh = new Mesh(geometry);
  const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0));
  return ([x, z], from) => {
    ray.ray.origin.set(x, from, z);
    return ray.intersectObject(mesh, false)[0]?.point.y;
  };
}
const lobbyTop = topAt(-16439649);

function traverse(points, initial = 0) {
  const [x, z] = points[0];
  const p = { x, z, ground: walk.floor(x, z, initial) };
  assert.ok(Number.isFinite(p.ground), 'blocked start ' + [x, z]);
  const ys = [p.ground];
  for (const goal of points.slice(1)) {
    walk.move(p, goal[0] - p.x, goal[1] - p.z);
    close(dist(goal, [p.x, p.z]), 0, 'route to ' + goal);
    close(walk.floor(p.x, p.z, p.ground), p.ground, 'stable support at ' + goal);
    ys.push(p.ground);
  }
  return ys;
}

test('Zhongxing landing spans both former cracks at every lateral offset, on screen and on foot', () => {
  // 6.5 mm at the ramp landing, 0.5 mm along the east return.
  for (const [a, b, normal] of [
    [
      [11.91, -30.50125],
      [15.61, -30.50125],
      [0, 1],
    ],
    [
      [24.29975, -29.99],
      [24.29975, -24.57],
      [1, 0],
    ],
  ]) {
    for (let k = 0; k <= 12; k++) {
      const pt = lerp(a, b, k / 12);
      const on = (d) => hall(pt[0] + d * normal[0], pt[1] + d * normal[1]);
      close(lobbyTop(on(0), 0.84), 0.549, 'visible slab at ' + pt);
      for (const d of [-0.004, -0.0025, -0.0002, 0, 0.0002, 0.0025, 0.004])
        close(walk.floor(...on(d)), 0.549, 'collision at ' + pt);
      for (const direction of [-1, 1]) {
        const route = [on(direction * 0.058), on(0), on(-direction * 0.058)];
        for (const y of traverse(route)) close(y, 0.549, 'seam ' + pt);
      }
    }
  }
});

test('Standing and sprinting across the reported lobby position keep both shoes on the stone', () => {
  const player = createCharacter(),
    nav = new Navigation(world);
  nav.third = true;
  nav.reduced = true;
  const place = placeById.get('zhongxing-hall');
  assert.equal(searchPlaces('中兴楼门厅')[0], place);
  assert.equal(searchPlaces('中兴楼')[0].id, 'zhongxing');
  nav.visit(place, 'walk', 0);
  close(nav.pose.ground, 0.549, 'portal preset');
  close(dist([nav.pose.x, nav.pose.z], hall(13.94, -30.501)), 0, 'location of the reported seam', 0.001);
  nav.station = false;
  const camera = new PerspectiveCamera(42, 2560 / 1229, 0.1, 1400);
  const [x, z] = hall(13.94, -30.501);
  const stone = lobbyTop([x, z], 0.83);
  Object.assign(nav.pose, { x, z, ground: 0.087, y: 1.727, yaw: 2.47, pitch: -0.049, fov: 82.1 });
  nav.walk.move(nav.pose, 0, 0);
  nav.tick(0.35);
  nav.updateCamera(camera);
  assert.ok(nav.showBody);
  player.update(nav);
  player.root.updateMatrixWorld(true);
  for (const side of ['左鞋', '右鞋']) {
    const shoe = player.root.getObjectByName(side);
    close(new Box3().setFromObject(shoe, true).min.y, stone, side);
  }
  for (const fps of [30, 60, 120])
    for (const sprint of [false, true]) {
      for (const direction of [-1, 1])
        for (const angle of [-0.45, 0, 0.45]) {
          nav.release();
          const [u, v] = hall(13.94, -30.501 - direction * 0.52);
          const yaw = (direction > 0 ? Math.PI : 0) + 0.0155 + angle;
          Object.assign(nav.pose, { x: u, z: v, yaw, ground: stone, y: stone + 1.64 });
          nav.driver.reset(yaw);
          nav.held.add('KeyW');
          if (sprint) nav.held.add('ShiftLeft');
          for (let i = 0; i < Math.ceil(fps * (sprint ? 0.34 : 0.62)); i++) {
            nav.tick(1 / fps);
            close(nav.pose.ground, stone, 'lobby at ' + fps + ' fps');
          }
          assert.ok(direction * (nav.pose.z - z) > 0.32, 'stuck at the lobby joint');
        }
    }
});

test('Upper Zhongxing steps and gallery select the solid top without falling into buried treads', () => {
  const entry = hall(20.3, -21.2);
  close(walk.fromAbove(...entry, false)[1], 1.31, 'side door landing');
  for (let j = 0; j < 19; j++) {
    const at = hall(17.72 - (6.21 * (j + 0.5)) / 19, -20.312);
    const y = 1.31 + (3.119 * (j + 1)) / 19;
    close(walk.floor(...at, 0), y, 'solid stair ' + j);
    close(walk.fromAbove(...at, false)[1], y, 'stair from above ' + j);
    assert.ok(Number.isNaN(walk.floor(...at, y, true)));
  }
  const walkUp = [-6.74, 1.72, 2.9, 4.11, 12.34, 13.6].map((z) => hall(-15.413, z));
  const levels = traverse([...walkUp, ...walkUp.slice(0, -1).reverse()]);
  close(levels[0], 0.136, 'courtyard');
  close(levels[2], 4.286, 'intermediate landing');
  close(levels[5], 8.572, 'terrace');
  close(levels.at(-1), 0.136, 'return');
  const below = hall(-8, 2.89);
  close(walk.floor(...below), 0.136, 'under the crossing');
  close(walk.fromAbove(...below, false)[1], 4.286, 'on the crossing');
  const table = hall(-12.284, 13.142);
  assert.ok(Number.isNaN(walk.floor(...table, 8.572)));
  close(walk.floor(...table), 0.136, 'under the terrace');
});

test('No one-way drop off a side wall, planter or landing at five entrances', () => {
  for (const [a, b] of [
    [
      [91.30644, 27.337],
      [91.30644, 27.243],
    ], // Yifu planter
    [
      [75.65, -150.87],
      [75.65, -150.98],
    ], // Zhentao
    [
      [-147.488, -37.90467],
      [-147.394, -37.90467],
    ], // Nianci
    [
      [-240.77456, -165.91781],
      [-240.77071, -166.01173],
    ], // dormitory annex
    [hall(25.518, -22.598), hall(25.518, -22.693)],
  ]) {
    const p = { x: a[0], z: a[1], ground: walk.floor(...a) };
    assert.ok(Number.isFinite(p.ground), 'blocked start ' + a);
    walk.move(p, b[0] - a[0], b[1] - a[1]);
    assert.ok(dist([p.x, p.z], b) > 0.015, 'walked off ' + a);
    close(walk.floor(p.x, p.z, p.ground), p.ground, 'invalid landing after ' + a);
  }
});

test('Entry pads, raised planting, posts and pool corners match their model coordinates', () => {
  for (const [mesh, pt, y] of [
    ['wolong', [-42.3, -93.39], 0.29],
    [1202230009, [-147.05, -165.92], 0.322],
    [1284115123, [-348.4, -110], 0.212],
    ['west-deck', [-443.3, -54.2], 4.32],
  ]) {
    close(topAt(mesh)(pt, y + 0.25), y, 'mesh ' + mesh);
    close(walk.floor(...pt, y), y, 'support ' + mesh);
  }
  close(walk.floor(-443.3, -54.2, 0), 0.087, 'clear below the upper garden');
  assert.ok(Number.isNaN(walk.floor(-42.3 + 2.27, -93.39 - 2.27)));
  for (const item of world.instances.filter((o) => ['lamp', 'banner'].includes(o.id)))
    for (const [x, , z] of item.transforms) assert.ok(Number.isNaN(walk.floor(x, z)), 'lamp ' + [x, z]);
  const pool = transform(-295.85, 55.96, 0.044);
  for (const side of [-1, 1])
    for (const z of [-22, 0, 22]) {
      assert.ok(Number.isNaN(walk.floor(...pool(side * 10.53, z))));
      assert.ok(Number.isFinite(walk.floor(...pool(side * 11.26, z))));
    }
  const courts = transform(-421.16, -186.2, 0.009);
  assert.ok(Number.isNaN(walk.floor(...courts(0, 0))));
  assert.ok(Number.isNaN(walk.floor(...courts(10, 20.65))));
  traverse([courts(0, 22), courts(0, 18), courts(0, 12.5), courts(38.4, 12.5)]);
});

test('Restoring vegetation moves a walker or bike off the trunk without crossing a wall', () => {
  const tree = { x: 0, z: 31, h: 12 };
  const nav = new Navigation({
    parts: [],
    floors: [],
    trees: [tree],
    obstacles: [{ p: rect(0.31, 29, 0.38, 33), height: 3, base: 0 }],
  });
  for (const mode of ['walk', 'bike']) {
    nav.mode = mode;
    nav.setTrees(false);
    Object.assign(nav.pose, { x: tree.x, z: tree.z, ground: 0.087 });
    nav.setTrees(true);
    const { x, z, ground } = nav.pose;
    assert.ok(x < 0.02 && dist([x, z], [0, 31]) < 0.7);
    close(nav.walk.floor(x, z, ground), ground, 'safe after showing trees');
    nav.walk.move(nav.pose, -0.4, 0);
    close(nav.pose.x, x - 0.4, 'able to leave tree');
  }
});

test('An oblique step cannot combine two drops at the dormitory annex', () => {
  const x = -240.8682322,
    z = -165.9247949;
  const p = { x, z, ground: walk.floor(x, z) };
  close(p.ground, 0.56025, 'annex upper step');
  walk.move(p, 0.14807945, -0.0402547);
  close(p.ground, 0.4025, 'one riser when sliding');
  close(p.z, z, 'second axis stayed on the step');
  walk.move(p, x - p.x, 0);
  close(p.ground, 0.56025, 'return to original step');
});

test('The third-person lobby shortcut can reach the upper platform with a single diagonal walk', () => {
  const nav = new Navigation(world);
  nav.reduced = true;
  nav.third = true;
  nav.visit(placeById.get('zhongxing-hall'), 'walk', 0);
  const { x, z } = nav.pose;
  nav.held.add('KeyW');
  nav.held.add('KeyD');
  for (let i = 0; i < 120; i++) {
    if (i === 85) nav.held.clear();
    nav.tick(1 / 24);
    assert.ok(nav.pose.ground >= 0.5489);
  }
  assert.ok(dist([x, z], [nav.pose.x, nav.pose.z]) > 8.5);
  close(nav.pose.ground, 1.31, 'side landing');
});

test('Every named station is clear in both travel modes on portrait and wide screens', () => {
  const nav = new Navigation(world);
  nav.reduced = true;
  for (const aspect of [0.464, 1.6, 2.08]) {
    nav.fit(aspect);
    for (const station of placeById.values()) {
      for (const mode of ['walk', 'bike']) {
        nav.visit(station, mode, 0);
        const { x, z, ground } = nav.pose;
        close(walk.floor(x, z, ground, mode === 'bike'), ground, station.id + ' ' + mode);
        if (mode === 'bike') continue;
        let clear = false;
        for (let i = 0; i < 16 && !clear; i++) {
          const p = { x, z, ground },
            angle = (i * Math.PI) / 8;
          walk.move(p, 0.87 * Math.cos(angle), 0.87 * Math.sin(angle));
          clear = dist([x, z], [p.x, p.z]) > 0.33;
        }
        assert.ok(clear, 'no exit from ' + station.id);
      }
    }
  }
});

test('Headroom under the north sports stair is measured from the raised court', () => {
  const below = [-344.7163, -99.9258];
  for (const previous of [0, 0.087, 0.151]) assert.ok(Number.isNaN(walk.floor(...below, previous)));
  close(walk.floor(...below, 2.2055), 2.2055, 'walk on the intermediate landing');
  const p = { x: -345.3582, z: -100.0662, ground: 0.087 };
  walk.move(p, 0.0393, 0.0341);
  close(walk.floor(p.x, p.z, p.ground), p.ground, 'clear of the soffit');
});

test('Campus-wide edge sweep: accepted steps are stable and can be retraced', () => {
  let checked = 0;
  for (const f of world.floors) {
    if (!f.p) continue;
    for (const ring of [f.p, ...(f.holes ?? [])])
      eachEdge(ring, (a, b, length) => {
        const [dx, dz] = side(a, b, 0.047);
        const count = Math.ceil(length / 0.19);
        for (let k = 0; k < count; k++) {
          const [x, z] = lerp(a, b, (k + 0.5) / count);
          for (const sign of [-1, 1]) {
            const start = [x + sign * dx, z + sign * dz];
            if (!within(...start, f)) continue;
            const y = walk.floor(...start, f.y);
            if (!Number.isFinite(y)) continue;
            const p = { x: start[0], z: start[1], ground: y };
            const target = [x - sign * dx, z - sign * dz];
            walk.move(p, -2 * dx * sign, -2 * dz * sign);
            close(walk.floor(p.x, p.z, p.ground), p.ground, 'unstable step ' + start);
            if (dist([p.x, p.z], target) > 0.0001) continue;
            checked++;
            walk.move(p, 2 * dx * sign, 2 * dz * sign);
            close(dist([p.x, p.z], start), 0, 'one-way step ' + start);
            close(p.ground, y, 'level changed at ' + start);
          }
        }
      });
  }
  assert.ok(checked > 10000, checked + ' traversable edges sampled');
});
