// Red Building. Coordinates relative to the middle of the long roof.
// S043 / S004 give different groupings for the two long elevations.
// The ground floor facing the lawn is solid on either side of the west door (F076, F127).
import { C, M, glass, metal, pigment, stone } from './materials.js';
import { circle } from './geo.js';
import { hip, inscription } from './architecture.js';
import { bay, barrier, downlight, entryGlass, lights, plan, stoop } from './exterior.js';
import { relief, downpipe } from './longmen-detail.js';
import { tiledRoof } from './tiled-roof.js';

const brick = pigment(M.BRICK, 0xad583f),
  stucco = stone(0xe7e3da),
  moulding = stone(0xf3f0e6);
const plinth = stone(0x9d9488),
  frame = metal(0x523e33),
  iron = metal(0x353435);
const cream = metal(0xc9c4af),
  h = 8.3,
  half = 19.5,
  side = 6.2;

function guard(g, x, y, z, width, height) {
  const n = Math.round(width / 0.152);
  for (let j = 0; j <= n; j++) {
    const u = x + width * (j / n - 0.5);
    const a = [u, y + 0.025, z],
      b = [u, y + 0.295, z + 0.092];
    g.beam(iron, a, b, 0.014, 4);
    g.beam(iron, b, [u, y + height, z + 0.039], 0.014, 4);
  }
  for (const b of [0.083, height - 0.119]) g.box(iron, x, y + b, z + 0.041, width + 0.1, 0.037, 0.054);
  for (const s of [-1, 1]) g.box(iron, x + (s * width) / 2, y, z - 0.044, 0.034, height, 0.21);
}

function windowPair(g, x, span, count, width = 1.01, guards = false, seed = 0) {
  const gap = span / count;
  for (let j = 0; j < count; j++) {
    const u = x + (j - (count - 1) / 2) * gap;
    for (let i = 0; i < 2; i++) {
      const y = i ? 5.63 : 1.19,
        hh = i ? 2.31 : 2.37;
      bay(g, u, 4.15 * i, 0, gap, 4.15, width, hh, y - 4.15 * i, brick, {
        seed: seed + i + j,
        pane: glass(0x435156),
        frame,
        bar: 0.057,
        upper: 1,
        rows: i ? [0.65, 0.82, 1] : [0.715, 1],
        depth: 0.175,
        stoneSill: stucco,
      });
      // Narrow soldier course above the lintel.
      g.panel(0x97442d, u, y + hh, 0.184, width + 0.17, 0.165);
      for (let a = -6; a <= 6; a++)
        g.panel(0xb76248, u + (a * (width + 0.17)) / 13, y + hh + 0.006, 0.189, (width + 0.01) / 13, 0.153);
      if (guards && !i) guard(g, u, y - 0.042, 0.297, width + 0.12, 1.87);
      if (i && guards) {
        g.box(frame, u, y - 0.127, 0.306, width + 0.28, 0.051, 0.32);
        for (let p = -3; p <= 3; p++)
          g.beam(iron, [u + p * 0.163, y - 0.085, 0.44], [u + p * 0.163, y + 0.104, 0.357], 0.017, 4);
        g.box(iron, u, y + 0.089, 0.358, width + 0.12, 0.037, 0.034);
      }
    }
  }
}

function pier(g, x, w = 0.72, y = 0.045) {
  g.box(stucco, x, y, 0.111, w, h - y, 0.366);
  if (y < 1) g.box(plinth, x, y, 0.12, w + 0.02, 0.36, 0.375);
}

function westEntrance(g, model) {
  const span = (side * 2 - 0.58) / 5;
  for (let i = -2; i <= 2; i++) {
    const u = i * span;
    bay(g, u, 4.12, 0, span, h - 4.12, 1.04, 2.87, 0.98, brick, {
      seed: i + 2,
      pane: glass(0x455059),
      frame,
      rows: [0.646, 0.825, 1],
      upper: 1,
      bar: 0.057,
      stoneSill: stucco,
    });
  }
  for (const s of [-1, 1]) {
    g.box(brick, s * 3.46, 0, 0.076, 5.48, 4.12, 0.194);
    g.box(plinth, s * 3.75, 0.04, 0.149, 4.97, 0.36, 0.11);
    pier(g, s * 1.016, 0.546, 4.02);
    pier(g, s * (side - 0.262), 0.9);
    g.box(stucco, s * 1.02, 0.08, 0.313, 0.49, 3.5, 0.674);
    g.box(moulding, s * 1.02, 3.13, 0.362, 0.55, 0.101, 0.677);
    for (let i = -1; i <= 1; i++)
      relief(g, moulding, circle(1.02 * s + i * 0.136, 3.034, 0.057, 8), 0.647, 0.042);
    barrier(g, model, s * 3.48, 0.255, 5.42, 0.78);
  }
  g.box(stucco, 0, 3.24, 0.305, 2.54, 0.944, 0.682);
  g.box(moulding, 0, 3.92, 0.36, 2.76, 0.193, 0.82);
  g.box(stone(0xaba49a), 0, 4.115, 0.363, 2.82, 0.085, 0.87);
  g.box(0x453629, 0, 0.326, 0.034, 1.59, 2.91, 0.068);
  entryGlass(g, 0, 0.326, 0.081, 1.47, 2.81, { frame, pane: glass(0x282528), transom: 0.815 });
  stoop(g, model, 1.726, -0.01, 0.861, 0.326, 2, 0.313, true, plinth);
  downlight(g, 0, 3.24, 0.401, 0.081);
}

// The tall grille behind the front balcony has a fan above two stems of paired leaves.
function grille(g) {
  const z = 1.195;
  const wire = (a, b, r = 0.016) => g.beam(cream, [...a, z], [...b, z], r, 5);
  const line = (points, r) => points.slice(1).forEach((p, i) => wire(points[i], p, r));
  const arch = (x, y, w, h, half = false) =>
    line(
      Array.from({ length: half ? 11 : 17 }, (_, i) => {
        const a = (i * Math.PI) / (half ? 10 : 8);
        return [x + Math.cos(a) * w, y + Math.sin(a) * h];
      }),
    );
  lights(g, 0, 3.56, 0.716, 2.27, 3.993, { cols: 3, rows: [0.28, 0.65, 1], frame, pane: C.deep });
  arch(0, 6.145, 0.29, 0.29, true);
  for (let i = -5; i <= 5; i++) {
    const a = Math.PI / 2 - i * 0.219;
    wire(
      [0.29 * Math.cos(a), 6.145 + 0.29 * Math.sin(a)],
      [Math.max(-0.625, Math.min(0.625, i * 0.186)), Math.min(7.53, 8.78 - 0.375 * Math.abs(i))],
    );
  }
  for (const h of [3.61, 4.18, 4.42, 6.145, 7.54]) wire([-1.02, h], [1.02, h], 0.022);
  for (const s of [-1, 1]) {
    for (const x of [0.29, 0.628, 1.02]) wire([x * s, 4.42], [x * s, x < 0.5 ? 6.145 : 7.54], 0.022);
    wire([s * 1.02, 3.61], [s * 1.02, 4.42], 0.023);
    const stem = 0.456 * s,
      center = 0.824 * s;
    wire([stem, 4.42], [stem, 5.986]);
    arch(stem, 6.047, 0.071, 0.071);
    for (let i = 0; i < 5; i++) {
      const y = 4.423 + i * 0.293;
      for (const d of [-1, 1])
        line(
          [
            [stem, y],
            [stem + d * 0.131, y + 0.067],
            [stem + d * 0.148, y + 0.145],
            [stem + d * 0.065, y + 0.117],
            [stem, y],
          ],
          0.012,
        );
    }
    for (const u of [-1, 0, 1]) wire([center + u * 0.101, 4.565], [center + u * 0.101, 7.123]);
    for (const v of [4.43, 4.57, 6.121, 6.253])
      line([
        [center - 0.19, v + 0.166],
        [center, v],
        [center + 0.19, v + 0.166],
      ]);
    arch(center, 7.327, 0.082, 0.082);
    wire([center - 0.19, 7.123], [center + 0.19, 7.123]);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const p = (r) => [center + r * Math.cos(a), 7.327 + r * Math.sin(a)];
      wire(p(0.082), p(i % 2 ? 0.264 : 0.19));
    }
  }
  for (let j = -4; j <= 4; j++) {
    const x = j * 0.223;
    arch(x, 4.305, 0.068, 0.106);
    line([
      [x - 0.108, 4.18],
      [x, 4.074],
      [x + 0.108, 4.18],
    ]);
    wire([x - 0.085, 3.607], [x - 0.085, 4.18]);
    wire([x + 0.085, 3.607], [x + 0.085, 4.18]);
  }
}

function crown(g) {
  const outline = [
    [-0.88, 9.51],
    [0.88, 9.51],
    [0.88, 10.64],
    [0.38, 12.34],
    [-0.38, 12.34],
    [-0.88, 10.64],
  ];
  relief(g, stucco, outline, 0.812, 0.602);
  for (const s of [-1, 1]) {
    const shape = [
      [0.738, 9.56],
      [0.873, 9.56],
      [0.873, 10.64],
      [0.38, 12.34],
      [0.235, 12.34],
      [0.738, 10.631],
    ];
    relief(
      g,
      moulding,
      shape.map(([x, y]) => [x * s, y]),
      1.409,
      0.101,
    );
    for (let j = 0; j < 3; j++)
      g.box(stucco, s * (0.674 - 0.121 * j), 9.62, 1.427, 0.108, 0.849 - j * 0.158, 0.061);
  }
  for (let i = 0; i < 3; i++) {
    const r = 0.304 - i * 0.072,
      top = 12.358 + i * 0.036,
      point = 10.344 + i * 0.164;
    relief(
      g,
      moulding,
      [
        [-r, top],
        [-r, point + r],
        [0, point],
        [r, point + r],
        [r, top],
      ],
      1.413 + i * 0.065,
      0.068,
    );
  }
  g.post(steelColor, 0, 12.372, 1.334, 0.023, 1.43, 6, 0.009);
}
const steelColor = metal(0x8e9191);

function southEntrance(g, model) {
  for (const s of [-1, 1]) {
    g.box(stucco, s * 2.97, 0.033, 0.41, 2.33, 8.585, 0.974);
    for (const [x, w, z] of [
      [1.53, 0.76, 1.44],
      [1.29, 0.39, 1.315],
      [1.158, 0.15, 1.166],
      [3.732, 0.774, 1.1],
    ])
      g.box(stucco, s * x, 0.03, z / 2, w, 8.68, z);
    g.box(stucco, s * 2.17, 0.035, 0.797, 0.62, 8.603, 0.813);
    const u = s * 2.914;
    g.box(stucco, u, 0.08, 0.909, 0.913, 8.331, 0.121);
    lights(g, u, 1.228, 0.976, 0.906, 1.47, { cols: 2, rows: [1], pane: C.deep, frame });
    guard(g, u, 1.189, 1.164, 0.984, 1.584);
    lights(g, u, 4.072, 0.976, 0.904, 3.262, {
      frame,
      pane: C.teal,
      cols: 1,
      rows: [0.17, 0.34, 0.51, 0.68, 0.84, 1],
    });
    for (const y of [1.116, 3.956]) g.box(moulding, u, y, 1.075, 1.098, 0.105, 0.274);
    g.box(moulding, u, 8.442, 1.026, 1.04, 0.598, 0.404);
    g.box(stucco, u, 9.032, 1.054, 1.102, 0.095, 0.438);
    for (const [x, n, top, z] of [
      [2.17, 2, 8.709, 1.208],
      [2.914, 3, 9.039, 1.231],
      [3.732, 2, 8.71, 1.111],
    ]) {
      g.box(moulding, s * x, top - 0.052, z, n * 0.344 + 0.079, 0.081, 0.078);
      for (let j = 0; j < n; j++) {
        const a = s * (x + (j - (n - 1) / 2) * 0.318);
        relief(g, moulding, circle(a, top - 0.294, 0.115, 12, 0.148), z - 0.02, 0.043);
        relief(g, stucco, circle(a, top - 0.293, 0.089, 12, 0.127), z + 0.022, 0.021);
      }
    }
    barrier(g, model, s * 2.623, 0.64, 3.096, 1.404);
  }
  g.box(stucco, 0, 0.18, 0.225, 2.294, 7.382, 0.458);
  entryGlass(g, 0, 0.334, 0.508, 1.93, 2.786, { pane: glass(0x292827), frame, transom: 0.84 });
  stoop(g, model, 3.96, 0.412, 1.638, 0.334, 2, 0.329, false, stone(0x89514a));
  barrier(g, model, 0, 0.314, 2.38, 0.773);
  g.box(stucco, 0, 3.166, 1.054, 2.413, 0.398, 1.245);
  g.box(moulding, 0, 3.519, 1.08, 2.546, 0.083, 1.341);
  downlight(g, 0, 3.161, 1.23, 0.148);
  for (let i = -4; i <= 4; i++)
    relief(
      g,
      moulding,
      [
        [i * 0.253, 3.217],
        [i * 0.253 + 0.123, 3.465],
        [i * 0.253 - 0.123, 3.465],
      ],
      1.673,
      0.027,
    );
  grille(g);
  g.box(stucco, 0, 7.531, 0.685, 3.76, 1.323, 1.492);
  for (let j = 0; j < 3; j++) {
    const w = 3.53 - 0.433 * j,
      y = 8.81 + j * 0.237;
    g.box(stucco, 0, y, 0.913, w, 0.291, 1.002);
    g.box(moulding, 0, y + 0.212, 0.903, w + 0.068, 0.066, 1.137);
  }
  for (let i = -6; i <= 6; i++) relief(g, moulding, circle(i * 0.187, 9.351, 0.092, 10), 1.414, 0.022);
  for (const s of [-1, 1]) {
    for (let j = 0; j < 5; j++)
      g.box(moulding, s * (1.296 + j * 0.115), 7.876, 1.479, 0.072, 0.121 + j * 0.148, 0.119);
    g.box(moulding, s * 1.142, 7.926, 1.46, 0.051, 0.912, 0.077);
    g.box(moulding, 0, 8.369 + s * 0.436, 1.462, 2.291, 0.052, 0.082);
  }
  inscription(g, '辦公樓', 0, 8.39, 1.43, 0.552, false, metal(0xe6bd6b), 1.236, 0.061);
  g.box(0x9e5338, 0.987, 8.064, 1.46, 0.097, 0.096, 0.064);
  crown(g);
}

export function office(g, d, model) {
  g.frame(109.36, -15.062, -0.001, () => {
    const outline = [
      [-half, -side],
      [-8.34, -side],
      [-8.34, -12.08],
      [7.62, -12.08],
      [7.62, -side],
      [half, -side],
      [half, side],
      [-half, side],
    ];
    g.prism(brick, outline, 0, h, [], 0x604a39);
    model.solid(plan(g, outline));
    g.frame(0, side, 0, () => {
      for (const s of [-1, 1]) {
        const width = (half - 4.1) / 4;
        for (let i = 0; i < 4; i++) {
          windowPair(g, s * (4.1 + (i + 0.5) * width), width, 2, 0.983, true, i);
          if (i) pier(g, s * (4.1 + i * width), 0.617);
        }
        pier(g, s * (half - 0.217), 0.788);
        g.box(plinth, s * 11.8, 0.038, 0.169, 15.43, 0.356, 0.084);
        downpipe(g, s * 19.024, 0.341, 8.19);
      }
      southEntrance(g, model);
    });
    g.frame(-half, 0, Math.PI / 2, () => westEntrance(g, model));
    g.frame(half, 0, -Math.PI / 2, () => {
      for (const s of [-1, 1]) {
        windowPair(g, s * 3.1, 6.2, 3, 0.933);
        pier(g, s * (side - 0.21), 0.81);
      }
      pier(g, 0);
    });
    g.frame(-0.36, -12.08, Math.PI, () => {
      windowPair(g, 0, 8.23, 4, 0.81, true);
      for (const s of [-1, 1]) {
        windowPair(g, s * 6.05, 3.87, 2, 0.855);
        pier(g, s * 4.115, 0.71);
        pier(g, s * 7.74, 0.823);
        downpipe(g, s * 7.39, 0.32, 8.147);
      }
    });
    for (const s of [-1, 1]) {
      const x = s * 7.98 - 0.36;
      g.frame(x, -9.14, (-s * Math.PI) / 2, () => {
        windowPair(g, 0, 5.88, 3, 0.863);
        pier(g, -s * 2.7, 0.81);
      });
      const w = half - s * x;
      g.frame(x + (s * w) / 2, -side, Math.PI, () => {
        windowPair(g, 0, w, 6, 0.944);
        for (let j = 1; j < 3; j++) pier(g, ((j - 1.5) * w) / 3, 0.647);
        pier(g, -s * (w * 0.5 - 0.23), 0.832);
      });
    }
    g.line(plinth, outline.slice(0, 6), 0.06, 0.428, 0.335);
    tiledRoof(g, 40.44, 13.72, 8.54, 3.181, 0.666, pigment(M.REDROOF, 0xa34c38), stucco);
    hip(g, -0.36, -7.63, 17.38, 10.38, 8.54, 2.135, pigment(M.REDROOF, 0xa34c38));
  });
}
