import { C, M, pigment, stone } from './materials.js';
import { rect, TAU, mix, transform, eachEdge, campus } from './geo.js';
import { south, southBeds } from './south-gate.js';
import { north, northBeds } from './north-gate.js';
import { flowers } from './gate-detail.js';
import { plan } from './exterior.js';
import { brickTone, gateRear, southGate, northGate } from './paving.js';

function ironGate(g, width, h) {
  const n = Math.round(width / 0.19);
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    const high = h + 0.45 * Math.cos(f * Math.PI);
    g.box(0x303632, width * f, 0.13, 0, 0.044, high, 0.046);
    g.post(C.bronze, width * f, 0.14 + high, 0, 0.074, 0.19, 5, 0.007);
  }
  for (const y of [0.24, 0.57, 1.41, 1.74]) {
    g.box(C.dark, width / 2, y, 0, width, 0.061, 0.065);
    g.box(C.bronze, width / 2, y + 0.07, 0, width, 0.025, 0.067);
  }
  for (let i = 0; i < 9; i++) {
    const f = i / 9,
      f2 = (i + 1) / 9;
    g.beam(
      C.bronze,
      [width * f, 0.17 + h + 0.45 * Math.cos(f * Math.PI), 0],
      [width * f2, 0.17 + h + 0.45 * Math.cos(f2 * Math.PI), 0],
      0.044,
      6,
    );
  }
  for (let j = 0; j < 6; j++) {
    const u = ((j + 0.5) * width) / 6,
      r = width / 13.7;
    for (let i = 0; i < 10; i++) {
      const p = (t) => [u + r * Math.cos(t), 1 + 0.37 * Math.sin(t), 0.047];
      g.beam(C.bronze, p((i * TAU) / 10), p(((i + 1) * TAU) / 10), 0.019, 4);
    }
  }
}
const curb = 10.65;
function forecourt(g, size, [left, right, stop]) {
  const width = size * 2;
  const rear = gateRear,
    depth = curb - rear;
  g.box(stone(0xbab2a3), 0, -1.92, (rear + curb) / 2, width, 1.963, depth);
  // One flat top, split at the drive. Keep the gate plinth and street
  // curb as built geometry, including the part outside the campus plot.
  const slab = pigment(M.TILE, 0xbdb7a9);
  g.walls(slab, rect(-size, rear, size, curb), 0.043, 0.047);
  g.flat(slab, rect(-size, rear, left, stop), 0.09);
  g.flat(slab, rect(right, rear, size, stop), 0.09);
  g.flat(slab, rect(-size, stop, size, curb), 0.09);
  g.flat(pigment(M.TILE, brickTone), rect(left, rear, right, stop), 0.09);
  for (const v of [2.39, 8.53, 10.43]) g.box(C.foundation, 0, 0.088, v, width, 0.007, 0.12);
  for (let j = -5; j <= 5; j++) g.box(C.foundation, j * 2.61, 0.09, 5.45, 0.042, 0.006, 6.076);
  for (const s of [-1, 1]) g.box(stone(0xcec8b9), s * (size - 0.096), 0.088, 6.33, 0.192, 0.046, 8.62);
  // A curb and short asphalt apron meet the edge of the raised campus.
  // The dropped middle section is level with the driveway at both gates.
  const stoneEdge = stone(0xaaa69c);
  g.box(pigment(M.ROAD, 0x74777a), 0, -1.92, curb + 2.36, width, 1.899, 4.72);
  g.box(stoneEdge, 0, -0.022, curb + 0.134, width, 0.112, 0.268);
  g.box(C.foundation, 0, -0.026, curb + 0.386, width, 0.016, 0.237);
  const throat = size * 0.32;
  g.face(
    stoneEdge,
    [-throat, 0.09, curb + 0.268],
    [-throat - 0.38, -0.018, curb + 0.93],
    [throat + 0.38, -0.018, curb + 0.93],
    [throat, 0.09, curb + 0.268],
  );
  for (const s of [-1, 1]) {
    const x = s * (throat + 1.218);
    g.box(C.dark, x, -0.023, curb + 0.51, 0.888, 0.021, 0.392);
    for (let i = -5; i <= 5; i++) g.box(0x838883, x + i * 0.073, -0.001, curb + 0.51, 0.028, 0.01, 0.376);
    g.flat(0xd1c9af, rect(s * (throat + 0.6), curb + 1.1, s * size, curb + 1.209), -0.009);
  }
}

export function entrances(model) {
  const gates = [
    ['south', '南门', ...southGate.frame, south, southGate.size, southBeds, southGate.lane],
    ['north', '北门', ...northGate.frame, north, northGate.size, northBeds, northGate.lane],
    ['west', '上中路 100 号校门', -363.8, 110.6, 0, null, 6.5],
    ['east', '东门', 141.24, -124.92, -Math.PI / 2 - 0.143, null, 6.5],
    ['side', '上中路 300 号校门', -131.1, 116, 0.13, null, 4.8],
  ];
  for (const [id, name, x, z, rot, builder, size, beds, lane] of gates) {
    const local = transform(x, z, rot);
    const first = model.obstacles.length;
    model.add(id, name, 'buildings', (g) =>
      g.frame(x, z, rot, () => {
        if (builder) {
          forecourt(g, size, lane);
          builder(g, model);
        } else {
          g.box(C.path, 0, -1.92, 4, size * 2, 1.97, 11.4);
          for (const s of [-1, 1]) {
            g.box(C.warm, s * (size - 1), 0.03, 0, 1.08, 3.35, 1.31);
            g.box(0x5b635e, s * (size - 1), 3.37, 0, 1.2, 0.29, 1.42);
            // At No. 100 the path runs just behind the posts. Fold the
            // open leaves back along the fence to leave that route clear.
            const angle = id === 'west' ? (s > 0 ? 0 : Math.PI) : -Math.PI / 2;
            g.frame(s * (size - 1), -0.5, angle, () => {
              const width = size - 0.93;
              ironGate(g, width, 2.56);
              model.fixture(plan(g, rect(0, -0.045, width, 0.08)), 3.2);
            });
          }
        }
      }),
    );
    if (builder) {
      // Sampling uses the gatehouse plot. Walking uses each pier, leaf,
      // wall and planter, including the parts outside that plot.
      const plot = { p: rect(-size, -3.2, size, 3.1).map((p) => local(...p)) };
      for (const o of model.obstacles.slice(first)) o.footprint = plot;
      model.add(id + '-beds', name + '花坛', 'flora', (g) =>
        g.frame(x, z, rot, () => flowers(g, beds, id === 'north')),
      );
      model.floors.push({
        p: rect(0.45 - size, -4.34, size - 0.45, curb).map((p) => local(...p)),
        y: 0.09,
        gate: true,
      });
    } else {
      const gap = size - 1.68;
      // The smaller gates have freestanding posts, not gatehouses. The
      // pavement passes behind them, notably between the track and No. 100.
      for (const s of [-1, 1]) {
        const u = s * (size - 1);
        model.solid(rect(u - 0.54, -0.655, u + 0.54, 0.655).map((p) => local(...p)));
      }
      model.floors.push({ p: rect(-gap, -4, gap, 9.4).map((p) => local(...p)), y: 0.09, gate: true });
    }
  }
  model.add('wall', '校界与围墙', 'site', (g) => {
    const skip = (x, z) => gates.some(([id, n, u, v, a, b, size]) => Math.hypot(x - u, z - v) < size);
    eachEdge(campus.boundary, (a, b, w, angle) => {
      const n = Math.ceil(w / 3.06);
      for (let j = 0; j < n; j++) {
        const x = mix(a[0], b[0], (j + 0.5) / n),
          z = mix(a[1], b[1], (j + 0.5) / n);
        if (skip(x, z)) continue;
        g.frame(x, z, angle, () => {
          const l = w / n;
          g.box(0xb5aa96, 0, -0.02, 0, l + 0.04, 0.56, 0.35);
          g.box(C.cream, -l / 2, 0.3, 0, 0.255, 1.89, 0.29);
          g.box(C.ash, -l / 2, 2.19, 0, 0.34, 0.105, 0.36);
          g.box(0x485850, 0, 1.94, 0, l, 0.066, 0.068);
          for (let i = 0; i < 8; i++) g.box(0x54645a, ((i - 3.5) * l) / 8, 0.51, 0, 0.036, 1.45, 0.04);
        });
      }
    });
  });
}
