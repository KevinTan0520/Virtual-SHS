import { C, metal, stone } from './materials.js';
import { rect, TAU, mix, transform, eachEdge, along, campus } from './geo.js';
import { inscription, windowBay, door } from './architecture.js';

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
function south(g) {
  const beam = metal(0x6e7778),
    cap = metal(0xabaeaa),
    pier = stone(0xcbac88);
  for (const s of [-1, 1]) {
    const p = 4.88 * s;
    // Two stone piers and curved open steel louvres, based on the Shangzhong Road photograph.
    g.box(pier, p, 0, 0, 1.36, 10.16, 3.86);
    g.box(0xc5ae91, p, 0.09, 0, 1.58, 0.42, 4.12);
    for (let i = 1; i < 17; i++) g.box(0xa89072, p, 0.1 + i * 0.586, 0, 1.396, 0.021, 3.88);
    g.box(0x944322, p, 1.06, 1.947, 0.67, 2.76, 0.052);
    inscription(g, '上海市上海中学', p, 2.43, 1.99, 0.303, true, 0xf9d88c, 1.18);
    g.box(C.ash, 10.17 * s, 0.02, -0.25, 8.64, 4.06, 5.89);
    g.box(0xb6b4a6, 10.17 * s, 0.06, -0.28, 8.37, 3.24, 5.83);
    windowBay(g, s * 9.05, 1.28, 2.67, 2.87, 1.55, { glass: C.teal, frame: C.ivory, bars: 3 });
    g.frame(5.84 * s, -0.13, (s * Math.PI) / 2, () => door(g, 0, 0.2, 0.03, 1.96, 2.73));
    g.box(beam, s * 10.11, 3.43, 0, 8.42, 0.76, 6.18);
    for (let i = 0; i < 11; i++)
      g.box(i % 2 ? beam : cap, s * 10.22, 4.22 + i * 0.157, -0.1, 8.11, 0.108, 6.11);
    for (let i = 0; i < 8; i++) {
      const y = 5.8 + i * 0.329 + (i > 3 ? 0.23 : 0);
      g.box(i % 2 ? cap : beam, s * 5.69, y, 0, 3.58, 0.206, 5.85);
    }
    for (let i = 0; i < 5; i++) g.box(i % 2 ? cap : beam, p, 9.41 + i * 0.184, -0.08, 1.71, 0.128, 4.33);
    const point = (t, v) => [s * (3.68 + 11.51 * t), 7.49 + 1.87 * Math.cos(t * Math.PI), v];
    for (let i = 0; i < 32; i++) {
      for (const z of [-3.41, 3.41]) g.beam(beam, point(i / 32, z), point((i + 1) / 32, z), 0.188, 6);
      if (i % 2 === 0) g.beam(0x69716e, point(i / 32, -3.41), point(i / 32, 3.41), 0.13, 6);
    }
    g.box(C.grey, p, 8.21, 0, 0.28, 1.23, 5.71);
    // Both leaves are modelled in the open position to allow walking along the avenue.
    g.frame(s * 4.23, -1.73, -Math.PI / 2 + (s === 1 ? -0.065 : 0.065), () => ironGate(g, 4.22, 4.31));
    g.box(C.concrete, 10.45 * s, 0.04, 3.18, 7.6, 0.52, 1.23);
    g.box(0x507738, 10.45 * s, 0.55, 3.18, 7.41, 0.64, 1.08);
  }
}
function north(g) {
  for (const s of [-1, 1]) {
    const x = 6.85 * s;
    g.box(C.terra, x, 0, 0, 1.37, 6.83, 1.64);
    for (let i = 0; i < 6; i++) g.box(i % 2 ? C.cream : C.dark, x, 5.31 + i * 0.33, 0, 1.88, 0.154, 2.05);
    for (let i = 0; i < 4; i++) g.box(C.cream, x, 1 + i, 0, 1.41, 0.09, 1.74);
    g.frame(x - s * 0.69, -0.8, -Math.PI / 2, () => ironGate(g, 5.52, 3.22));
  }
  g.box(C.terra, -12.64, 0.02, -1.36, 10.36, 4.34, 5.33);
  g.box(C.cream, -12.49, 4.36, -1.17, 11.38, 0.41, 6.32);
  for (let i = 0; i < 7; i++) g.box(C.ash, -12.68, 4.91 + 0.165 * i, -1.23, 10.48, 0.11, 5.51);
  g.box(C.grey, -12.26, 6.21, -0.87, 11.66, 0.42, 6.68);
  inscription(g, '上海市上海中学', -12.44, 3.05, 1.36, 0.98, false, 0xe5c580);
  inscription(g, '上海中学国际部', -12.44, 1.92, 1.36, 0.83, false, 0xe5c580);
  g.box(C.terra, 11, 0.15, -1, 6.86, 4.03, 5.34);
  windowBay(g, 11, 1, 1.7, 4.76, 2.2, { bars: 4 });
  g.box(C.cream, 11, 4.15, -1, 7.59, 0.48, 6.18);
}
export function entrances(model) {
  const gates = [
    ['south', '南门', -1.6, 123.21, 0, south, 15.2],
    ['north', '北门', 80, -312.72, Math.PI + 0.163, north, 18],
    ['west', '上中路 100 号校门', -363.8, 110.6, 0, null, 6.5],
    ['east', '东门', 141.24, -124.92, -Math.PI / 2 - 0.143, null, 6.5],
    ['side', '上中路 300 号校门', -131.1, 116, 0.13, null, 4.8],
  ];
  for (const [id, name, x, z, rot, builder, size] of gates) {
    const local = transform(x, z, rot);
    model.add(id, name, 'buildings', (g) =>
      g.frame(x, z, rot, () => {
        g.box(C.path, 0, -1.92, 4, size * 2, 1.97, 11.4);
        if (builder) builder(g);
        else
          for (const s of [-1, 1]) {
            g.box(C.warm, s * (size - 1), 0.03, 0, 1.08, 3.35, 1.31);
            g.box(0x5b635e, s * (size - 1), 3.37, 0, 1.2, 0.29, 1.42);
            g.frame(s * (size - 1), -0.5, -Math.PI / 2, () => ironGate(g, size - 0.93, 2.56));
          }
      }),
    );
    const gap = id === 'south' ? 3.83 : id === 'north' ? 5.66 : size - 1.68;
    for (const s of [-1, 1]) model.solid(rect(s * gap, -3.2, s * size, 3.1).map((p) => local(...p)));
    model.floors.push({ p: rect(-gap, -4, gap, 9.4).map((p) => local(...p)), y: 0.09 });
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
