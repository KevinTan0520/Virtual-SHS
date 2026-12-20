// The 1930s south front faces down the school axis. All depths are measured
// from the wall behind the doors. The upper frieze and canopy are separate.
import { C, stone, metal, glass } from './materials.js';
import { relief } from './longmen-detail.js';
import { barrier, downlight, lights, plan } from './exterior.js';
import { rect } from './geo.js';

const grey = stone(0xd3d2ca),
  light = stone(0xe6e3db),
  recess = stone(0x9a9e9b);
const buff = stone(0xf1deba),
  plinth = stone(0x98978f);
const timber = 0x81442b,
  bronze = metal(0xaf8255);
const level = 1.39,
  width = 9.56,
  nose = 3.37;

function steps(g, model) {
  // The flared flight is wider at the foot. Its side walls have sloping caps
  // with a curved profile, and follow the outside corners of the treads.
  const n = 8,
    step = (level - 0.087) / n,
    tread = 0.374;
  const edge = (t) => width / 2 + 0.4 + 1.5 * t + 0.69 * t * t;
  const profile = (t) => [edge(t), 0.48 + 1.34 * Math.pow(1 - t, 1.6) + 0.13 * (1 - t), nose + n * t * tread];
  for (let j = 0; j < n; j++) {
    const y = level - step * j,
      z = nose + j * tread;
    const l = j ? z : 0.031;
    const w = edge((j + 0.5) / n) * 2;
    const mat = j % 2 ? stone(0xbdbbb3) : stone(0xc9c6bb);
    g.box(plinth, 0, 0.041, (l + z + tread) / 2, w, y - 0.088, z + tread - l);
    g.box(mat, 0, y - 0.047, (l + z + tread) / 2 + 0.012, w, 0.047, z + tread - l + 0.024);
    g.box(0x767974, 0, y - 0.064, z + tread + 0.003, w, 0.017, 0.022);
    model.floors.push({ p: plan(g, rect(-w / 2, l, w / 2, z + tread + 0.024)), y });
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < n * 2; i++) {
      const [x, y, z] = profile(i / (2 * n)),
        [u, h, v] = profile((i + 1) / (2 * n));
      const p = (k, d, drop = 0) => [s * ((k ? u : x) + d), (k ? h : y) - drop, k ? v : z];
      for (const side of [-1, 1]) {
        const a = p(0, side * 0.25),
          b = p(1, side * 0.25);
        const face = [a, b, [b[0], 0.04, v], [a[0], 0.04, z]];
        g.face(grey, ...(s * side > 0 ? face : face.reverse()));
        const rim = [
          p(0, side * 0.31),
          p(1, side * 0.31),
          p(1, side * 0.31, 0.105),
          p(0, side * 0.31, 0.105),
        ];
        g.face(0x666966, ...(s * side > 0 ? rim : rim.reverse()));
      }
      g.face(0x797a72, p(0, -0.31 * s), p(1, -0.31 * s), p(1, 0.31 * s), p(0, 0.31 * s));
    }
    const [start, high] = profile(0);
    g.box(grey, s * start, 0.03, nose - 0.09, 0.5, high - 0.066, 0.184);
    const [x, y, z] = profile(1);
    g.box(grey, s * x, 0.04, z + 0.19, 0.5, y - 0.08, 0.41);
    g.box(0x777971, s * x, y - 0.1, z + 0.2, 0.61, 0.105, 0.47);
    const path = [0, 0.25, 0.5, 0.75, 1].map(profile);
    model.solid(
      plan(g, [
        ...path.map(([x, , z]) => [s * (x - 0.24), z]),
        ...path.reverse().map(([x, , z]) => [s * (x + 0.27), z]),
      ]),
    );
    barrier(g, model, s * x, z + 0.19, 0.57, 0.47);
  }
  g.flat(
    C.path,
    [
      [-7.86, 6.26],
      [7.86, 6.26],
      [5.57, 8.16],
      [-5.57, 8.16],
    ],
    0.088,
  );
}

function woodDoors(g) {
  g.box(timber, 0, level, 0.095, 8.53, 3.81, 0.164);
  for (let i = -1; i <= 1; i++) {
    const x = 2.78 * i;
    lights(g, x, level + 0.067, 0.187, 2.677, 3.625, {
      frame: timber,
      pane: glass(0x26332f),
      cols: 2,
      bar: 0.177,
      rows: [0.802, 1],
      solid: true,
      seed: i + 2,
    });
    for (const s of [-1, 1]) {
      const u = x + 0.679 * s;
      for (const side of [-1, 1]) g.box(0x965435, u + side * 0.525, level + 0.18, 0.244, 0.088, 2.64, 0.094);
      g.box(0x904f33, u, level, 0.254, 1.29, 0.278, 0.08);
      g.box(0x914e2d, u, level + 2.748, 0.261, 1.306, 0.18, 0.074);
      g.post(bronze, x + 0.14 * s, level + 0.89, 0.382, 0.024, 0.664, 7);
      for (const y of [0.93, 1.51]) g.box(bronze, x + s * 0.14, level + y, 0.308, 0.045, 0.046, 0.15);
    }
  }
  for (const s of [-1, 1]) {
    g.box(grey, s * 4.356, level, 0.149, 0.154, 3.944, 0.34);
    for (let i = 0; i < 21; i++)
      g.box(recess, s * 4.459, level + 0.12 + i * 0.179, 0.129, i % 3 === 0 ? 0.125 : 0.081, 0.04, 0.05);
  }
  g.box(grey, 0, level + 3.806, 0.143, 8.869, 0.133, 0.34);
}

// V-patterns are raised stonework. The paired fans differ from the central
// lozenges. Keeping them as geometry also preserves them on the white model.
function chevron(g, x, y, z, half, height, weight, color = light) {
  const p = [
    [-half, 0],
    [0, height],
    [half, 0],
    [half - weight, 0],
    [0, height * (1 - weight / half)],
    [-half + weight, 0],
  ];
  relief(
    g,
    color,
    p.map(([a, b]) => [x + a, y + b]),
    z,
    0.058,
  );
}

function fan(g, x, y, z, half, h) {
  relief(
    g,
    grey,
    [
      [x - half, y],
      [x + half, y],
      [x, y + h],
    ],
    z,
    0.076,
  );
  chevron(g, x, y, z + 0.073, half, h, 0.087);
  chevron(g, x, y, z + 0.074, half * 0.82, h * 0.79, 0.072);
  for (let j = -3; j <= 3; j++) {
    const height = Math.abs(h) * (0.609 - Math.abs(j) * 0.12);
    g.box(recess, x + j * half * 0.14, y + (h < 0 ? -height : 0), z + 0.083, 0.032, height, 0.021);
  }
}

function upperFrieze(g) {
  const z = 1.095;
  g.box(buff, 0, 7.41, 0.45, 22.28, 3.71, 1.22);
  g.box(grey, 0, 10.14, 0.815, 22.46, 0.196, 0.642);
  g.box(grey, 0, 7.83, 0.82, 22.47, 0.221, 0.655);
  for (let i = -4; i <= 4; i++) {
    const x = i * 2.134;
    g.box(grey, x, 8.05, 1.099, 0.637, 2.09, 0.104);
    if (i < 4) {
      for (const s of [-1, 1]) fan(g, x + 1.067, s > 0 ? 8.05 : 10.14, z, 0.748, s * 0.776);
    }
  }
  g.box(grey, 0, 10.935, 0.83, 22.45, 0.89, 0.616);
  for (let i = -8; i <= 8; i++) {
    const x = i * 1.224;
    for (const f of [1, 0.68, 0.39]) chevron(g, x, 10.96, 1.139, 0.606, 0.728 * f, 0.101);
    if (i < 8) chevron(g, x + 0.612, 11.695, 1.135, 0.347, -0.46, 0.08);
  }
  for (let i = -67; i <= 67; i++) g.box(light, 0.157 * i, 11.78, 1.15, 0.128, 0.21, 0.11);
  g.box(light, 0, 11.998, 0.398, 22.7, 0.231, 1.739);
  for (const s of [-1, 1]) {
    for (const x of [4.341, 10.529]) {
      g.box(grey, x * s, 7.43, 1.129, 0.935, 4.95, 0.328);
      g.box(light, x * s, 12.369, 1.027, 1.06, 0.12, 0.644);
      chevron(g, x * s, 12.12, 1.292, 0.46, -0.926, 0.107);
      chevron(g, x * s, 10.29, 1.293, 0.46, 0.926, 0.107);
    }
  }
}

function canopy(g) {
  g.box(grey, 0, 5.59, 1.912, 11.64, 2.22, 3.11);
  g.box(buff, 0, 5.79, 3.47, 10.82, 1.784, 0.057);
  g.box(light, 0, 7.789, 1.836, 11.95, 0.166, 3.543);
  g.box(0x858584, 0, 7.955, 2.339, 11.79, 0.057, 2.39);
  for (const y of [5.624, 7.633]) g.box(light, 0, y, 3.504, 11.36, 0.128, 0.161);
  for (const s of [-1, 1]) {
    g.box(grey, s * 2.64, 6.12, 3.535, 2.925, 1.165, 0.098);
    for (let i = 0; i < 3; i++)
      g.box(
        i === 0 ? grey : light,
        s * (4.45 + 0.352 * i),
        5.51 - 0.095 * i,
        3.396 + 0.131 * i,
        0.383,
        2.444 + 0.095 * i,
        0.574,
      );
    for (let i = 0; i < 6; i++)
      g.box(
        recess,
        s * (4.489 + i * 0.126),
        5.78,
        3.679 + 0.131 * Math.floor((i + 1) / 3),
        0.034,
        1.964,
        0.06,
      );
  }
  g.box(light, 0, 5.264, 3.577, 1.322, 3.796, 0.677);
  g.box(grey, 0, 7.157, 3.857, 1.654, 1.862, 0.204);
  g.box(light, 0, 7.064, 3.865, 1.786, 0.135, 0.246);
  for (const s of [-1, 1]) {
    const y = s > 0 ? 7.247 : 8.95;
    fan(g, 0, y, 3.956, 0.73, s * 0.85);
  }
  for (const x of [-3.3, 0, 3.3]) downlight(g, x, 5.59, 2.18);
}

export function auditoriumFront(g, model) {
  steps(g, model);
  woodDoors(g);
  barrier(g, model, 0, 0.163, width, 0.346);
  g.box(buff, 0, 5.53, 0.334, width, 2.24, 0.761);
  for (const s of [-1, 1]) {
    g.box(buff, s * 7.91, 0.02, 0.477, 6.34, 7.92, 1.14);
    g.box(plinth, s * 7.91, 0.025, 0.938, 6.34, 1.26, 0.35);
    barrier(g, model, s * 7.91, 0.566, 6.34, 1.14);
    g.box(grey, s * 5.335, 0.02, 1.799, 1.096, 7.95, 3.48);
    barrier(g, model, s * 5.335, 1.82, 1.14, 3.541);
    for (const x of [5.91, 8.83, 10.523]) g.box(grey, s * x, 1.19, 1.118, 0.394, 6.728, 0.21);
    for (const x of [7.35, 9.636]) {
      const half = x < 9 ? 0.806 : 0.467;
      g.box(grey, s * x, 1.263, 1.099, half * 2, 1.13, 0.137);
      for (let j = -4; j <= 4; j++) g.box(recess, s * x + (j * half) / 5, 1.38, 1.178, 0.035, 0.913, 0.024);
      for (const k of [-1, 1]) fan(g, s * x, k === 1 ? 2.382 : 5.456, 1.069, half, k * 1.024);
    }
  }
  upperFrieze(g);
  canopy(g);
}
