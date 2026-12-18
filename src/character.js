import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { wheelRadius, wheelbase, crankLength, angleDelta } from './movement.js';
import { clamp, TAU } from './geo.js';

// Metres, Y up, forward along -Z. One draw call per rigid animated section.
// Clothing, facial marks and wheel details are all geometry, with no photo textures.
const vec = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const up = vec(0, 1, 0),
  down = vec(0, -1, 0);
const navy = 0x142748,
  seam = 0x0d1934,
  white = 0xf4f6fc,
  blue = 0x1553a0,
  cyan = 0x3eb7ef;
const skin = 0xffc387,
  hair = 0x242636;
const frame = 0x078d8c,
  shade = 0x14595c,
  steel = 0x9faeb7,
  rim = 0xe7e9e0;
const rubber = 0x202835,
  saddle = 0x713c29,
  amber = 0xffa326;
const rearZ = wheelbase / 2,
  frontZ = -rearZ;
const bottomBracket = vec(0, 0.33, 0.035),
  headset = vec(0, 0.91, -0.446);
const lever = 0.302;

function group(parent, name) {
  const g = new THREE.Group();
  g.name = name;
  if (parent) parent.add(g);
  return g;
}

function kit() {
  const material = new THREE.MeshLambertMaterial({ vertexColors: true });
  material.name = '校园 · 顶点色';
  const pieces = [];
  function add(geo, c, pos, q) {
    if (q) geo.applyQuaternion(q);
    geo.translate(pos.x, pos.y, pos.z);
    const result = geo.index ? geo.toNonIndexed() : geo;
    result.deleteAttribute('uv');
    const col = new THREE.Color(c);
    const rgb = new Float32Array(result.attributes.position.count * 3);
    for (let i = 0; i < rgb.length; i += 3) col.toArray(rgb, i);
    result.setAttribute('color', new THREE.BufferAttribute(rgb, 3));
    pieces.push(result);
  }
  function box(c, x, y, z, w, h, d, r = 0, rotZ = 0, rotX = 0) {
    add(
      r ? new RoundedBoxGeometry(w, h, d, 1, r) : new THREE.BoxGeometry(w, h, d),
      c,
      vec(x, y, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(rotX, 0, rotZ)),
    );
  }
  function rod(c, a, b, r, n = 8) {
    const p = vec(...a),
      v = vec(...b).sub(p);
    const len = v.length();
    add(
      new THREE.CylinderGeometry(r, r, len, n),
      c,
      p.addScaledVector(v, 0.5),
      new THREE.Quaternion().setFromUnitVectors(up, v.normalize()),
    );
  }
  function ring(c, x, y, z, r, t, start = 0, span = TAU, n = 40) {
    // The circle lies in the wheel's YZ plane. Zero is at the top.
    const geo = new THREE.TorusGeometry(r, t, 7, n, span);
    geo.rotateZ(start + Math.PI / 2);
    geo.rotateY(Math.PI / 2);
    add(geo, c, vec(x, y, z));
  }
  function part(parent, name, draw) {
    draw();
    const mesh = new THREE.Mesh(mergeGeometries(pieces), material);
    pieces.length = 0;
    mesh.name = name;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
  return { part, box, rod, ring };
}

function bicycle(parent, { part, box, rod, ring }) {
  const bike = group(parent, '通勤车');
  const fork = group(bike, '转向轴');
  fork.position.copy(headset);
  part(bike, '车架与传动', () => {
    const seat = [0, 0.845, 0.155],
      axle = [0, 0.34, rearZ],
      stem = [0, 0.85, -0.431];
    rod(frame, bottomBracket.toArray(), seat, 0.026);
    rod(frame, bottomBracket.toArray(), [0, 0.71, -0.465], 0.034, 10);
    rod(frame, [0, 0.73, 0.135], stem, 0.024);
    rod(shade, [0, 0.7, -0.47], headset.toArray(), 0.038, 10);
    for (const t of [0.54, 0.61, 0.68]) {
      const mark = (f) => [0, 0.33 + 0.38 * f, 0.035 - 0.5 * f];
      rod(t === 0.61 ? amber : rim, mark(t), mark(t + 0.04), 0.0355, 10);
    }
    rod(steel, seat, [0, 0.938, 0.176], 0.019);
    box(saddle, 0, 0.929, 0.19, 0.193, 0.066, 0.19, 0.029);
    box(saddle, 0, 0.926, 0.074, 0.094, 0.053, 0.155, 0.024);
    for (const s of [-1, 1]) {
      const a = [s * 0.073, 0.34, rearZ];
      rod(frame, seat, a, 0.013);
      rod(shade, [s * 0.043, 0.33, 0.035], a, 0.015);
      rod(steel, a, [s * 0.074, 0.735, 0.653], 0.008);
      rod(steel, [s * 0.074, 0.73, 0.317], [s * 0.074, 0.73, 0.757], 0.011);
      rod(steel, [s * 0.074, 0.73, 0.317], seat, 0.007);
    }
    for (let j = 0; j < 6; j++)
      rod(steel, [-0.074, 0.73, 0.32 + j * 0.085], [0.074, 0.73, 0.32 + j * 0.085], 0.008);
    ring(shade, 0, 0.34, rearZ, 0.362, 0.022, -1.14, 2.88, 24);
    box(0xc43727, 0, 0.716, 0.766, 0.1, 0.053, 0.031, 0.012);
    rod(steel, [-0.09, 0.34, axle[2]], [0.09, 0.34, axle[2]], 0.027);
    ring(steel, 0.079, 0.34, rearZ, 0.042, 0.009);
    for (const s of [-1, 1])
      rod(rubber, [0.079, 0.33 + s * 0.1, 0.035], [0.079, 0.34 + s * 0.043, rearZ], 0.006);
  });
  part(fork, '前叉、灯与车把', () => {
    for (const s of [-1, 1]) {
      rod(frame, [0, -0.19, -0.022], [s * 0.063, -0.57, frontZ - headset.z], 0.017);
      rod(steel, [0, 0.175, -0.094], [s * 0.226, 0.205, -0.063], 0.014);
      rod(saddle, [s * 0.218, 0.205, -0.063], [s * 0.37, 0.205, -0.063], 0.023, 12);
      rod(rim, [s * 0.213, 0.205, -0.063], [s * 0.232, 0.205, -0.063], 0.025);
      rod(rubber, [s * 0.218, 0.202, -0.066], [s * 0.231, 0.181, -0.126], 0.011);
      rod(steel, [s * 0.231, 0.181, -0.126], [s * 0.33, 0.177, -0.109], 0.009);
      const cable = new THREE.CatmullRomCurve3([
        vec(s * 0.213, 0.19, -0.098),
        vec(s * 0.115, 0.078, -0.179),
        vec(-s * 0.062, 0.013, -0.156),
        vec(-s * 0.041, -0.165, -0.033),
      ]);
      addCable(cable);
    }
    function addCable(curve) {
      const points = curve.getPoints(12);
      for (let i = 1; i < points.length; i++)
        rod(rubber, points[i - 1].toArray(), points[i].toArray(), 0.004, 5);
    }
    rod(steel, [0, -0.19, -0.022], [0, 0.152, 0.018], 0.023);
    rod(steel, [0, 0.135, 0.017], [0, 0.175, -0.094], 0.021);
    box(shade, 0, 0.177, -0.09, 0.056, 0.054, 0.049, 0.009);
    rod(rubber, [0, -0.144, -0.054], [0, -0.144, -0.15], 0.053, 16);
    rod(0xffefbc, [0, -0.144, -0.15], [0, -0.144, -0.161], 0.045, 16);
    rod(amber, [-0.167, 0.201, -0.071], [-0.167, 0.25, -0.071], 0.031, 14);
    rod(rubber, [-0.167, 0.25, -0.071], [-0.167, 0.258, -0.071], 0.009);
    ring(frame, 0, -0.57, frontZ - headset.z, 0.36, 0.021, -0.71, 1.88, 20);
  });
  function wheel(parent, name, y, z) {
    const mesh = part(parent, name, () => {
      ring(rubber, 0, 0, 0, wheelRadius - 0.025, 0.025);
      ring(0xdec59f, 0, 0, 0, 0.307, 0.017);
      ring(steel, 0, 0, 0, 0.286, 0.012);
      rod(steel, [-0.061, 0, 0], [0.061, 0, 0], 0.021);
      for (let i = 0; i < 24; i++) {
        const a = (i * TAU) / 24;
        rod(steel, [i % 2 ? 0.028 : -0.028, 0, 0], [0, 0.286 * Math.cos(a), 0.286 * Math.sin(a)], 0.0019, 4);
      }
      box(amber, 0, 0.216, 0, 0.017, 0.067, 0.025, 0.004);
      box(rubber, 0, -0.27, 0, 0.009, 0.022, 0.01);
    });
    mesh.position.set(0, y, z);
    return mesh;
  }
  const back = wheel(bike, '后轮', 0.34, rearZ),
    front = wheel(fork, '前轮', -0.57, frontZ - headset.z);
  const crank = part(bike, '曲柄与牙盘', () => {
    ring(steel, 0.079, 0, 0, 0.097, 0.013);
    for (let i = 0; i < 5; i++) {
      const a = (i * TAU) / 5;
      rod(steel, [0.079, 0, 0], [0.079, 0.09 * Math.cos(a), 0.09 * Math.sin(a)], 0.009);
    }
    rod(steel, [-0.105, 0, 0], [0.105, 0, 0], 0.024);
    for (const s of [-1, 1]) rod(steel, [s * 0.101, 0, 0], [s * 0.101, s * crankLength, 0], 0.014);
  });
  crank.position.copy(bottomBracket);
  const pedals = [-1, 1].map((s) =>
    part(bike, s === 1 ? '右脚踏' : '左脚踏', () => {
      box(rubber, 0, 0, 0, 0.121, 0.03, 0.089, 0.008);
      box(amber, 0, 0, 0.044, 0.082, 0.014, 0.004);
    }),
  );
  return { bike, fork, front, back, crank, pedals };
}

function student(parent, { part, box, rod }) {
  const rider = group(parent, '校服角色');
  const torso = part(rider, '运动服 · 立领与肩片', () => {
    box(navy, 0, 0.228, 0, 0.471, 0.556, 0.286, 0.036);
    box(seam, 0, -0.029, 0, 0.463, 0.056, 0.288, 0.019);
    box(white, 0, 0.402, 0, 0.475, 0.216, 0.292, 0.026);
    for (const s of [-1, 1]) {
      box(seam, s * 0.2, 0.513, 0, 0.045, 0.012, 0.257, 0.004);
      box(white, s * 0.11, 0.519, 0.012, 0.102, 0.082, 0.188, 0.012, -s * 0.22);
      box(blue, s * 0.112, 0.549, 0.012, 0.089, 0.019, 0.16, 0.005, -s * 0.22);
      box(0x355378, s * 0.152, 0.11, -0.144, 0.013, 0.126, 0.008, 0.002, -s * 0.54);
      for (const side of [-1, 1]) {
        // Two bands wrap from the shoulders into a V on both faces.
        for (const [offset, color, width] of [
          [0.062, white, 0.048],
          [0.017, blue, 0.045],
          [-0.016, white, 0.026],
          [-0.046, cyan, 0.036],
        ]) {
          box(
            color,
            0.113 * s,
            0.316 + offset,
            side * (0.15 - offset * 0.015),
            0.256,
            width,
            0.009,
            0,
            s * 0.405,
          );
        }
      }
    }
    box(seam, 0, 0.232, -0.157, 0.019, 0.539, 0.011);
    box(0xcad3d5, 0, 0.418, -0.166, 0.024, 0.055, 0.01, 0.003);
    box(skin, 0, 0.548, 0, 0.176, 0.108, 0.166, 0.017);
  });
  const head = part(rider, '积木笑脸', () => {
    box(skin, 0, 0, 0, 0.435, 0.415, 0.404, 0.082);
    for (const s of [-1, 1]) {
      box(seam, s * 0.088, -0.017, -0.205, 0.029, 0.052, 0.012, 0.006);
      box(white, s * 0.088 - 0.003, -0.005, -0.212, 0.009, 0.012, 0.003);
      box(skin, s * 0.215, -0.01, 0, 0.045, 0.087, 0.072, 0.021);
      box(hair, s * 0.203, 0.092, 0.008, 0.055, 0.155, 0.31, 0.025);
    }
    for (let i = -3; i < 3; i++) {
      const p = (t) => [0.019 * t, -0.103 + 0.003 * t * t, -0.205];
      rod(0x613c31, p(i), p(i + 1), 0.007);
    }
    box(hair, 0, 0.054, 0.15, 0.439, 0.306, 0.143, 0.05);
    box(hair, 0, 0.177, 0, 0.474, 0.145, 0.448, 0.055);
    for (let i = -2; i <= 2; i++)
      box(
        i === 0 ? 0x303144 : hair,
        i * 0.081,
        0.142 + 0.016 * Math.cos(i * 2),
        -0.184,
        0.103,
        0.129,
        0.084,
        0.023,
        0.14,
      );
  });
  const limbs = [-1, 1].map((s) => {
    const side = s === 1 ? '右' : '左';
    const thigh = part(rider, side + '大腿', () => {
      box(navy, 0, -0.19, 0, 0.195, 0.415, 0.224, 0.032);
      box(white, 0.097 * s, -0.195, 0, 0.007, 0.381, 0.042);
    });
    const shin = part(rider, side + '小腿', () => {
      box(navy, 0, -0.168, 0, 0.182, 0.385, 0.198, 0.031);
      box(white, 0.091 * s, -0.17, 0, 0.008, 0.359, 0.042);
      box(seam, 0, -0.337, 0, 0.18, 0.044, 0.194, 0.013);
    });
    const shoe = part(rider, side + '鞋', () => {
      box(white, 0, -0.029, -0.042, 0.187, 0.104, 0.29, 0.025);
      box(0xced6dc, 0, -0.078, -0.042, 0.194, 0.032, 0.292, 0.013);
      box(blue, 0, -0.01, 0.074, 0.189, 0.05, 0.053, 0.009);
      box(cyan, 0, 0.014, -0.091, 0.123, 0.021, 0.022);
    });
    const sleeve = part(rider, side + '袖 · 蓝白条', () => {
      box(navy, 0, -0.123, 0, 0.171, 0.344, 0.229, 0.036);
      box(white, 0, -0.031, 0, 0.176, 0.171, 0.235, 0.03);
      box(seam, 0, 0.053, 0, 0.053, 0.013, 0.194, 0.005);
      for (const [y, h, c] of [
        [-0.114, 0.034, blue],
        [-0.143, 0.025, white],
        [-0.174, 0.036, cyan],
      ])
        box(c, 0, y, 0, 0.179, h, 0.235, 0.01);
    });
    const cuff = part(rider, side + '前臂', () => {
      box(navy, 0, -0.093, 0, 0.161, 0.246, 0.169, 0.028);
      box(seam, 0, -0.207, 0, 0.146, 0.042, 0.154, 0.013);
    });
    const hand = part(rider, side + '手', () => box(skin, 0, 0, 0, 0.127, 0.125, 0.148, 0.038));
    return { s, thigh, shin, shoe, sleeve, cuff, hand };
  });
  return { rider, torso, head, limbs };
}

// Two-link solve with knee/elbow poles keeps feet on pedals and palms on grips.
const axis = vec(),
  projection = vec(),
  joint = vec(),
  delta = vec();
function segment(mesh, start, end, length) {
  mesh.position.copy(start);
  delta.subVectors(end, start);
  mesh.scale.y = delta.length() / length;
  mesh.quaternion.setFromUnitVectors(down, delta.normalize());
}
function limb(a, b, start, end, pole, l1, l2) {
  axis.subVectors(end, start);
  const d = Math.max(axis.length(), 0.001);
  axis.normalize();
  projection.copy(pole).addScaledVector(axis, -pole.dot(axis)).normalize();
  const along = clamp((l1 * l1 - l2 * l2 + d * d) / (2 * d), 0, d);
  const height = Math.sqrt(Math.max(0, l1 * l1 - along * along));
  joint.copy(start).addScaledVector(axis, along).addScaledVector(projection, height);
  segment(a, start, joint, l1);
  segment(b, joint, end, l2);
}

export function createCharacter() {
  const root = group(null, '校园漫游');
  const parts = kit();
  const { bike, fork, front, back, crank, pedals } = bicycle(root, parts);
  const { torso, head, limbs } = student(root, parts);
  const hip = vec(),
    shoulder = vec(),
    pole = vec(),
    ankle = vec(),
    palm = vec();
  function pose(d, cycling, first = false, look = 0) {
    bike.visible = cycling;
    torso.visible = head.visible = !first;
    root.rotation.z = cycling ? -d.lean * (first ? 0.22 : 1) : 0;
    root.rotation.x = cycling ? Math.atan(d.grade) : 0;
    fork.rotation.y = -d.steer;
    front.rotation.x = back.rotation.x = -d.wheel;
    crank.rotation.x = -d.crank;
    const stride = cycling ? 0 : d.stride;
    const step = Math.sin(d.step) * stride;
    torso.rotation.set(cycling ? -0.33 : -0.04 * stride, -0.075 * step, 0.018 * step);
    torso.position.set(
      0,
      cycling ? 0.981 : 0.827 + 0.015 * stride * Math.cos(2 * d.step),
      cycling ? 0.17 : 0,
    );
    head.position.set(0, 0.746, 0).applyQuaternion(torso.quaternion).add(torso.position);
    head.rotation.set(cycling ? -0.052 : 0, -0.43 * Math.sin(look), 0);
    for (let i = 0; i < 2; i++) {
      const { s, thigh, shin, shoe, sleeve, cuff, hand } = limbs[i];
      thigh.visible = shin.visible = shoe.visible = sleeve.visible = !first;
      const pedal = pedals[i];
      pedal.position
        .set(s * 0.157, s * crankLength, 0)
        .applyQuaternion(crank.quaternion)
        .add(bottomBracket);
      hip.copy(torso.position);
      hip.x = s * (cycling ? 0.147 : 0.113);
      if (cycling) {
        ankle.copy(pedal.position);
        ankle.y += 0.11;
        ankle.z += 0.048;
        palm
          .set(s * lever, 0.213, -0.063)
          .applyQuaternion(fork.quaternion)
          .add(headset);
      } else {
        ankle.set(s * 0.118, 0.094 + 0.129 * Math.max(0, s * Math.cos(d.step)) * stride, -s * step * 0.344);
        palm.set(s * 0.33, 0.674 + Math.abs(step) * 0.124, s * step * 0.245 - 0.065);
      }
      shoe.position.copy(ankle);
      limb(thigh, shin, hip, ankle, pole.set(0.065 * s, 0, -1), 0.383, 0.361);
      shoulder
        .set(s * 0.319, 0.427, 0)
        .applyQuaternion(torso.quaternion)
        .add(torso.position);
      limb(sleeve, cuff, shoulder, palm, pole.set(s * 0.35, -0.72, 1), 0.273, 0.281);
      hand.position.copy(palm);
      hand.rotation.y = cycling ? -d.steer : 0;
    }
  }
  root.rotation.order = 'YXZ';
  function update(nav) {
    const cycling = nav.mode === 'bike',
      d = nav.driver,
      p = nav.pose;
    root.visible = !nav.motion && (cycling || (nav.mode === 'walk' && nav.showBody));
    if (!root.visible) return;
    root.position.set(p.x, p.ground, p.z);
    root.rotation.y = -d.heading;
    pose(d, cycling, !nav.showBody, angleDelta(d.heading, p.yaw));
  }
  return { root, pose, update };
}
