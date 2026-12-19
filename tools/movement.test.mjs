import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import validator from 'gltf-validator';
import {
  AnimationMixer,
  BufferAttribute,
  BufferGeometry,
  Mesh,
  PerspectiveCamera,
  Raycaster,
  Vector3,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createCharacter } from '../src/character.js';
import { createCampus } from '../src/scene.js';
import { Navigation, WalkSurface } from '../src/navigation.js';
import { placeById, searchPlaces } from '../src/places.js';
import { wheelRadius } from '../src/movement.js';
import { dist, lerp, transform, TAU } from '../src/geo.js';
import { umbrellaPoints } from '../src/lawson.js';
import { bridgeHeight, PIER, pavilionCenter, rails, slab, westPath, westShore } from '../src/lake-bridge.js';

const model = createCampus(),
  surface = new WalkSurface(model);
const start = (mode = 'walk', view = 'longmen') => {
  const n = new Navigation(model);
  n.reduced = true;
  n.visit(placeById.get(view), mode, 0);
  n.takeControl();
  return n;
};
function run(n, seconds, hz = 60) {
  for (let i = 0; i < Math.round(seconds * hz); i++) n.tick(1 / hz);
}
const close = (a, b, tolerance = 1e-5) => assert.ok(Math.abs(a - b) < tolerance, a + ' vs ' + b);

test('Horizontal/vertical preferences scale and flip relative and drag motion independently', () => {
  for (const mode of ['walk', 'bike', 'orbit', 'fly']) {
    for (const locked of [true, false]) {
      const n = start(mode, 'axis'),
        { yaw, pitch } = n.pose;
      n.rotate(18, -15, locked);
      const dx = n.pose.yaw - yaw,
        dy = n.pose.pitch - pitch;
      assert.ok(dx > 0 && dy > 0);
      n.settings.invertX = true;
      n.settings.sensitivity = 2;
      n.rotate(18, -15, locked);
      close(n.pose.yaw, yaw - dx);
      close(n.pose.pitch, pitch + dy * 3);
      n.settings.invertX = false;
      n.settings.invertY = true;
      n.settings.sensitivity = 0.5;
      n.rotate(18, -15, locked);
      close(n.pose.yaw, yaw - dx / 2);
      close(n.pose.pitch, pitch + dy * 2.5);
    }
  }
});
test('Walk acceleration, sprint, side steps and a full stop on focus loss', () => {
  const n = start();
  n.held.add('KeyD');
  const x = n.pose.x;
  run(n, 0.5);
  assert.ok(n.pose.x > x + 1 && n.driver.stride > 0.5);
  const speed = n.driver.velocity;
  n.held.add('ShiftLeft');
  run(n, 0.25);
  assert.ok(n.driver.velocity > speed * 1.7);
  n.release();
  const stopped = { ...n.pose };
  run(n, 0.5);
  assert.deepEqual(n.pose, stopped);
  assert.equal(n.driver.velocity, 0);
});
test('Rolling resistance, freewheel, progressive braking and emergency stop', () => {
  const n = start('bike'),
    z = n.pose.z;
  n.held.add('KeyW');
  run(n, 0.3);
  const slow = n.driver.velocity;
  assert.ok(slow > 0 && slow < 1.5);
  run(n, 1.4);
  const { velocity, crank, wheel } = n.driver;
  assert.ok(velocity > slow * 3 && n.pose.z < z - 3);
  n.held.delete('KeyW');
  run(n, 0.3);
  assert.ok(n.driver.velocity < velocity && n.driver.velocity > velocity * 0.8);
  close(n.driver.crank, crank);
  assert.notEqual(n.driver.wheel, wheel);
  n.held.add('KeyS');
  run(n, 0.3);
  assert.ok(n.driver.velocity < velocity - 1.3);
  n.held.add('Space');
  run(n, 0.55);
  close(n.driver.velocity, 0);
  const end = n.pose.z;
  run(n, 0.5);
  close(n.pose.z, end);
});
test('Steering turns the frame, mouse look remains independent and recovers while moving', () => {
  const n = start('bike'),
    initial = n.driver.heading;
  n.rotate(280, 0, true);
  close(n.driver.heading, initial);
  n.held.add('KeyW');
  run(n, 0.6);
  assert.ok(n.pose.yaw > initial + 0.5);
  run(n, 1.5);
  close(n.pose.yaw, n.driver.heading, 0.013);
  n.held.add('KeyD');
  run(n, 0.4);
  assert.ok(n.driver.heading > initial + 0.1 && n.driver.lean > 0 && n.driver.steer > 0);
  n.release();
  close(n.driver.velocity, 0);
  n.switch('walk');
  const camera = new PerspectiveCamera();
  n.third = true;
  n.updateCamera(camera);
  assert.ok(n.showBody);
  assert.ok(camera.position.distanceTo(new Vector3(n.pose.x, n.pose.y, n.pose.z)) > 1);
});
test('Bike never strafes, stops before walls, and turns the wheels by actual distance', () => {
  const n = start('bike'),
    { x, z } = n.pose;
  n.held.add('KeyA');
  run(n, 0.25);
  close(n.pose.x, x);
  close(n.pose.z, z);
  n.release();
  n.driver.heading = n.pose.yaw = 0;
  n.held.add('KeyW');
  n.held.add('ShiftLeft');
  run(n, 6);
  assert.ok(n.pose.z > 8.86 && n.pose.z < 9.24, 'wall at ' + n.pose.z);
  close(n.driver.velocity, 0);
  close(n.driver.wheel, ((z - n.pose.z) / wheelRadius) % TAU);
  const stopped = n.driver.crank;
  run(n, 0.5);
  close(n.driver.crank, stopped);
});
test('Physics is stable across frame rates and touch stick input', () => {
  const paths = [20, 60, 144].map((hz) => {
    const n = start('bike');
    n.stick = [0, -1];
    run(n, 1, hz);
    n.stick = [0.3, -0.9];
    run(n, 1, hz);
    return [n.pose.x, n.pose.z];
  });
  assert.ok(dist(paths[0], paths[2]) < 0.035);
});
function walkPath(points) {
  const [[x, z]] = points;
  const p = { x, z, ground: surface.floor(x, z) };
  const levels = [];
  for (const [a, b] of points) {
    surface.move(p, a - p.x, b - p.z);
    close(p.x, a, 0.01);
    close(p.z, b, 0.01);
    levels.push(p.ground);
  }
  return levels;
}
test('Both dining stairs reach the upper doors, allow descent and preserve the lower passage', () => {
  const route = [
    [-108.52, -158.14],
    [-102.48, -160.65],
    [-100, -160.65],
    [-100, -167.5],
    [-104, -167.5],
    [-100, -167.5],
    [-100, -160.65],
    [-97.52, -160.65],
    [-91.45, -158.23],
  ];
  for (const r of [route, route.slice().reverse()]) {
    const heights = walkPath(r);
    close(heights[2], 2.55);
    close(heights[4], 4.32);
    assert.ok(heights.at(-1) < 0.15);
  }
  assert.ok(
    walkPath([
      [-100, -153],
      [-100, -167.5],
    ]).every((y) => y < 0.4),
  );
  const n = start();
  Object.assign(n.pose, { x: -100, z: -166.97, ground: 4.32 });
  assert.equal(n.switch('bike'), false);
  assert.equal(n.mode, 'walk');
});
function surfaceHeight(id) {
  const part = model.parts.find((m) => m.sourceId === id || m.id === id);
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(part.p, 3));
  geometry.setIndex(new BufferAttribute(part.i, 1));
  const mesh = new Mesh(geometry);
  const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0));
  return (x, z, from = 12) => {
    ray.ray.origin.set(x, from, z);
    return ray.intersectObject(mesh, false)[0]?.point.y;
  };
}
test('The actual bridge deck, both bends, posts and stone rails have no gaps', () => {
  const height = surfaceHeight('lake-bridge');
  const n = PIER.length;
  const across = (i, f) => lerp(slab[i], slab[2 * n - i - 1], f);
  for (let i = 1; i < n; i++) {
    for (const t of [0.0001, 0.01, 0.15, 0.45, 0.65, 0.98, 0.9999]) {
      for (const f of [0.16, 0.24, 0.5, 0.76, 0.84]) {
        const p = lerp(across(i - 1, f), across(i, f), t);
        close(height(...p, 1.91), bridgeHeight);
        // A visitor needs 29 cm clearance in addition to the rail itself.
        if (f < 0.2 || f > 0.8) assert.ok(Number.isNaN(surface.floor(...p, bridgeHeight)));
        else close(surface.floor(...p, bridgeHeight), bridgeHeight);
      }
    }
    for (const rail of rails) {
      const a = rail[i - 1],
        b = rail[i];
      const count = Math.ceil(dist(a, b) / 0.09);
      for (let j = 0; j <= count; j++) {
        const p = lerp(a, b, j / count);
        assert.ok(height(...p, 1.91) > bridgeHeight + 0.95, 'open handrail at ' + p);
        assert.ok(Number.isNaN(surface.floor(...p, bridgeHeight)), 'walk through rail at ' + p);
      }
    }
  }
  close(dist(westShore, PIER.at(-1)), 0.305);
  assert.ok(height(...westPath.at(-1), 1) < bridgeHeight);
  for (const d of [0.2, 0.5, 0.8]) {
    const p = lerp(westPath[0], westPath[1], d);
    assert.equal(height(...p), undefined, 'bridge extends over dry path');
    assert.ok(surface.floor(...p) < 0.1);
  }
  for (const t of [-0.0001, 0.0001, 0.24, 0.6, 1]) {
    const p = lerp(PIER[0], pavilionCenter, t);
    close(height(...p, 1.91), bridgeHeight);
    close(surface.floor(...p, bridgeHeight), bridgeHeight);
  }
});

test('Both pavilion exits and the west approach connect in both directions on foot and by bike', () => {
  for (const exit of [
    [-32.16, 82.75],
    [-36.01, 79.36],
  ]) {
    const route = [westPath[0], westPath[1], ...PIER.toReversed(), pavilionCenter, exit];
    for (const path of [route, route.toReversed()])
      for (const bike of [false, true]) {
        const [x, z] = path[0],
          pose = { x, z, ground: surface.floor(x, z) };
        for (const [u, v] of path.slice(1)) {
          const dx = u - pose.x,
            dz = v - pose.z;
          surface.move(pose, dx, dz, bike ? Math.atan2(dx, -dz) : undefined);
          close(pose.x, u);
          close(pose.z, v);
        }
        assert.ok(pose.ground < 0.1);
      }
  }
  const nav = start('walk', 'bridge');
  nav.held.add('KeyW');
  run(nav, 4.75);
  assert.ok(dist([nav.pose.x, nav.pose.z], PIER.at(-2)) < 0.3 && nav.pose.ground === bridgeHeight);
});

test('Dining treads, coping and landing share edges and match the walking surface', () => {
  const height = surfaceHeight(368388943);
  const deck = model.floors.find((f) => !f.flight && f.y === 2.55);
  const flights = model.floors.filter((f) => f.steps && (f.y === 2.55 || f.base === 2.55));
  assert.equal(flights.length, 3);
  // Sample either side of all three joints, across the full usable width.
  for (const stair of flights) {
    const atTop = stair.y === deck.y;
    const [a, b] = atTop ? stair.p.slice(0, 2) : stair.p.slice(2, 4);
    for (const p of [a, b]) assert.ok(deck.p.some((v) => dist(v, p) < 1e-6));
    const [lo, hi] = stair.flight;
    for (const f of [0.04, 0.2, 0.5, 0.8, 0.96]) {
      const [x, z] = lerp(a, b, f);
      for (const d of [-0.006, 0.006]) {
        const u = x + ((hi[0] - lo[0]) * d) / stair.run,
          v = z + ((hi[1] - lo[1]) * d) / stair.run;
        const expected = deck.y + (!atTop && d > 0 ? (stair.y - stair.base) / stair.steps : 0);
        close(height(u, v, 3.35), expected);
        if (f > 0.1 && f < 0.9) close(surface.floor(u, v, deck.y), expected);
      }
    }
  }
  // The three non-stair edges of the hexagonal landing all need parapets.
  for (const i of [0, 2, 4]) {
    const a = deck.p[i],
      b = deck.p[i + 1];
    const dx = (b[1] - a[1]) / dist(a, b),
      dz = (a[0] - b[0]) / dist(a, b);
    for (const f of [0.12, 0.5, 0.88]) {
      const [x, z] = lerp(a, b, f);
      close(height(x + dx * 0.075, z + dz * 0.075, 3.9), 3.527);
      assert.ok(!Number.isFinite(surface.floor(x, z, deck.y)));
    }
  }
});
test('Gym foyer, north gallery and volleyball courts are accessible', () => {
  const local = transform(-323.87, -86.84, 0.018);
  const heights = walkPath([17, 9, 2, -6, 0, 8, 17].map((z) => local(3.4, z)));
  close(heights[2], 4.26);
  assert.ok(heights.at(-1) < 0.2);
  const path = walkPath([
    [-277.47, -21.8],
    [-277.47, -30.71],
  ]);
  close(path[1], 0.56);
  walkPath([
    [-296.9, 5.92],
    [-296.9, 31.06],
  ]);
  assert.ok(!Number.isFinite(surface.floor(-303, 18.46)));
});
test('Lawson has one map entry, six umbrella tables and a clear approach to the door', () => {
  assert.deepEqual(
    searchPlaces('罗森').map((o) => o.id),
    ['lawson'],
  );
  assert.equal(umbrellaPoints.length, 6);
  const height = surfaceHeight(1028295609);
  for (const [x, z] of umbrellaPoints) {
    assert.ok(!Number.isFinite(surface.floor(x, z)));
    assert.ok(z < 113 && z > 105 && Math.abs(x - 22.4) < 7);
    assert.ok(height(x, z) > 2.9);
    for (const sign of [-1, 1]) {
      assert.ok(height(x + sign, z) > 2.32);
      close(height(x + sign * 0.5, z, 1.3), 0.877);
    }
  }
  for (const aspect of [1.6, 393 / 852]) {
    const nav = start('walk', 'lawson');
    nav.fit(aspect);
    nav.visit(placeById.get('lawson'), 'walk', 0);
    nav.takeControl();
    nav.held.add('KeyW');
    run(nav, 5);
    assert.ok(nav.pose.z > 118.7, 'the store should be reachable by walking straight ahead');
  }
  walkPath([
    [22.32, 105.7],
    [22.32, 119.25],
    [22.32, 114.12],
    [40.92, 114.12],
  ]);
  const store = transform(43.12, 116.92, Math.PI + 0.0189);
  walkPath(
    [
      [20.8, 1.7],
      [20.8, -1.9],
      [6.2, -1.9],
      [4.57, -1.9],
      [4.57, -4.5],
    ].map((p) => store(...p)),
  );
  for (const [x, z] of [
    [6.48, -3.15],
    [17.68, -3.26],
    [4.58, 0],
    [27.7, -2.66],
  ]) {
    assert.ok(!Number.isFinite(surface.floor(...store(x, z))));
  }
  for (const [query, id] of [
    ['罗森', 'lawson'],
    ['LAWSON', 'lawson'],
    ['蓝色阳伞', 'lawson'],
    ['排球场', 'volleyball'],
    ['本部食堂', 'dining'],
  ])
    assert.equal(searchPlaces(query)[0]?.id, id);
});
test('Student and moving bicycle keep contact at the hands and both shoes', () => {
  const { pose, root } = createCharacter();
  const n = start('bike');
  const get = (name) => root.getObjectByName(name);
  for (let frame = 0; frame < 60; frame++) {
    const angle = (frame * TAU) / 60;
    Object.assign(n.driver, {
      steer: Math.sin(angle) * 0.49,
      lean: Math.sin(angle) * 0.28,
      wheel: angle * 2.6,
      crank: angle,
    });
    pose(n.driver, true);
    root.updateMatrixWorld();
    for (const [side, s] of [
      ['左', -1],
      ['右', 1],
    ]) {
      const shoe = get(side + '鞋').position,
        pedal = get(side + '脚踏').position;
      close(shoe.x, pedal.x);
      close(shoe.y, pedal.y + 0.11);
      const grip = get('转向轴').localToWorld(new Vector3(s * 0.302, 0.213, -0.063));
      close(grip.distanceTo(get(side + '手').getWorldPosition(new Vector3())), 0);
    }
    root.traverse((node) => assert.ok(node.matrixWorld.elements.every(Number.isFinite)));
  }
});
test('Animated models pass glTF validation, load independently and play their tracks', async () => {
  for (const name of ['Rider', 'Student']) {
    const file = readFileSync(new URL('../model/' + name + '.glb', import.meta.url));
    const result = await validator.validateBytes(file, { maxIssues: 6 });
    assert.equal(result.issues.numErrors + result.issues.numWarnings, 0, JSON.stringify(result.issues));
    const { scene, animations } = await new GLTFLoader().parseAsync(
      file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength),
      '',
    );
    assert.equal(animations.length, 1);
    const mixer = new AnimationMixer(scene);
    mixer.clipAction(animations[0]).play();
    const joint = scene.getObjectByName(name === 'Rider' ? '前轮' : '左大腿');
    const initial = joint.quaternion.clone();
    mixer.update(0.2);
    assert.ok(joint.quaternion.angleTo(initial) > 0.08);
    assert.equal(!!scene.getObjectByName('通勤车'), name === 'Rider');
  }
});
