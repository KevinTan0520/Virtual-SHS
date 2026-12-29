// The new Zhongxing Building has a three-storey lake wing and a taller
// U-shaped block. Its glazed atrium and stepped roof terraces have separate outlines.
import { rect } from './geo.js';
import { C, M, glass, metal, pigment, stone } from './materials.js';
import { barrier, bay, entryGlass, lights, plan } from './exterior.js';
import { balustrade, guardLine } from './west-detail.js';
import { schoolPortal } from './school-front.js';
import { southStair, zhongxingEntry } from './zhongxing-entry.js';

const lake = stone(0x9aafbe),
  copings = stone(0x81939e),
  white = stone(0xe6e5de);
const frame = metal(0x3a4247),
  trim = metal(0x828688),
  pane = glass(0x486574);
const spandrel = metal(0x53595e),
  warm = stone(0xe8b669),
  plinth = stone(0x929497);
const level = 4.286,
  terrace = 2 * level,
  frontRoof = 3 * level,
  rearRoof = 4 * level;
const outer = [
  [-24.2, 30.51],
  [9.77, 30.51],
  [9.77, 23.045],
  [24.2, 23.045],
  [24.2, -19.21],
  [6.87, -19.21],
  [6.87, -30.5],
  [-24.2, -30.5],
];
const atrium = [
  [-11.07, -8.281],
  [-11.07, -15.523],
  [-19.669, -15.523],
  [-19.669, 15.589],
  [4.051, 15.589],
  [4.051, -8.281],
];
const court = rect(-19.669, -15.523, 9.747, 15.589);
const top = [
  [-24.2, -30.5],
  [6.87, -30.5],
  [6.87, -15.523],
  [-19.669, -15.523],
  [-19.669, 15.589],
  [9.77, 15.589],
  [9.77, 30.51],
  [-24.2, 30.51],
];
const paving = pigment(M.TILE, 0xc1bdb2);
const rail = { height: 1.058, span: 1.787 };

function fins(g, x, y, z, w, h, count) {
  const ochres = [0xe2aa3f, 0xc77e32, 0xedb52f, 0xcb7529, 0xd48e29];
  for (const v of [y, y + h - 0.119]) g.box(trim, x, v, z + 0.286, w + 0.302, 0.119, 0.681);
  for (const s of [-1, 1]) g.box(white, x + s * (w / 2 + 0.109), y, z + 0.228, 0.183, h, 0.662);
  for (let j = 0; j < count; j++) {
    const u = x + ((j + 0.5) / count - 0.5) * w;
    g.frame(u, z + 0.387, j % 2 ? 0.103 : -0.103, () =>
      g.box(metal(ochres[(3 * j) % 5]), 0, y + 0.074, 0, 0.102, h - 0.161, 0.424),
    );
  }
}

// Deep, vertical modules on the outer block and around the courtyard.
// Narrow bronze strips and darker apron panels belong to individual windows.
function grid(g, x, z, angle, length, count, first, floors, opt = {}) {
  g.frame(x, z, angle, () => {
    const pitch = length / count,
      w = pitch * (opt.slim ? 0.565 : 0.641);
    for (let i = 0; i < count; i++) {
      const u = (i - (count - 1) / 2) * pitch;
      for (let j = first; j < first + floors; j++) {
        if (opt.skip?.(i, j)) continue;
        const y = level * j,
          door = opt.door?.(i, j);
        if (door) {
          entryGlass(g, u, y + 0.064, 0.099, w, 3.616, { frame, pane, transom: 0.795 });
          g.box(white, u, y + 3.695, 0.077, pitch, 0.59, 0.276);
          for (const s of [-1, 1])
            g.box(white, u + (s * (pitch + w)) / 4, y, 0.072, (pitch - w) / 2, 3.699, 0.311);
          continue;
        }
        const height = j ? 3.297 : 3.459,
          bottom = j ? 0.467 : 0.329;
        bay(g, u, y, 0, pitch, level, w, height, bottom, white, {
          depth: 0.312,
          inset: stone(0xbfbbb2),
          seed: i + j * 4,
          stoneSill: false,
          frame,
          pane,
          cols: [0.632, 1],
          rows: [0.221, 0.795, 1],
          upper: 1,
          bar: 0.069,
        });
        g.panel(spandrel, u, y + bottom + 0.046, 0.104, w - 0.064, height * 0.22 - 0.026);
        g.panel(frame, u, y + bottom + height * 0.22, 0.123, w - 0.011, 0.043);
        if (!opt.plain) {
          const a = u - w / 2 - 0.275;
          g.panel(0xb7a798, a, y + bottom, 0.324, 0.326, height);
          for (let k = -1; k <= 1; k++) g.panel(0xd6c4ad, a + k * 0.093, y + bottom, 0.331, 0.028, height);
        }
      }
    }
    g.box(white, 0, level * (first + floors) - 0.318, 0.188, length, 0.318, 0.264);
  });
}

function lakeFacade(g, model) {
  const half = 21.13,
    center = 3.326;
  g.frame(24.2, 1.917, -Math.PI / 2, () => {
    for (const s of [-1, 1]) {
      const pitch = (half - center) / 4;
      for (let i = 0; i < 4; i++) {
        const x = s * (center + pitch * (i + 0.5)),
          w = pitch - 1.294;
        for (let j = 0; j < 3; j++) {
          const y = 0.326 + 3.781 * j;
          bay(g, x, y, 0, pitch, 3.781, w, 2.064, 1.653, lake, {
            frame,
            pane,
            seed: i * 3 + j,
            cols: [0.199, 0.805, 1],
            rows: [0.763, 1],
            depth: 0.313,
            stoneSill: false,
            bar: 0.077,
          });
          g.box(warm, x, y + 0.018, 0.197, w + 0.01, 1.499, 0.263);
          g.box(lake, x, y + 0.212, 0.334, w - 0.404, 1.11, 0.053);
          g.box(copings, x, y + 1.52, 0.192, w + 0.075, 0.127, 0.391);
        }
        if (i) g.box(lake, s * (center + pitch * i), 0.149, 0.22, 1.312, 11.494, 0.477);
      }
      g.box(lake, s * (half - 0.171), 0.053, 0.191, 0.961, 11.721, 0.603);
      g.box(lake, (s * (center + half)) / 2, 11.615, 0.185, half - center + 0.646, 1.662, 0.737);
      g.box(copings, (s * (center + half)) / 2, 13.269, 0.202, half - center + 0.818, 0.129, 0.864);
      g.box(plinth, (s * (center + half)) / 2, 0.042, 0.149, half - center + 0.512, 0.286, 0.492);
      barrier(g, model, (s * (center + half)) / 2, 0.187, half - center, 0.512);
    }
    schoolPortal(g, model, {
      text: '中興樓',
      wall: lake,
      edge: copings,
      trim: warm,
      frame,
      half: center,
      inner: 2.409,
      opening: 4.587,
      column: 0.565,
      front: 2.082,
      door: 4.364,
      level: 0.825,
      steps: 5,
      diamonds: 12,
      lamps: 2,
    });
  });
  for (const [x, z, a] of [
    [15.547, -19.21, Math.PI],
    [16.978, 23.045, 0],
  ]) {
    const len = z < 0 ? 17.345 : 14.477;
    g.frame(x, z, a, () => {
      g.box(lake, 0, 0.12, 0.074, len, 13.123, 0.194);
      for (let j = 1; j < 3; j++) {
        const u = (z < 0 ? 1 : -1) * (len / 2 - 3.525);
        lights(g, u, 1.982 + j * 3.785, 0.178, 2.487, 2.039, {
          cols: 2,
          rows: [0.777, 1],
          frame,
          solid: true,
        });
        g.box(warm, u, 0.416 + j * 3.785, 0.156, 2.493, 1.391, 0.099);
        g.panel(lake, u, 0.592 + j * 3.785, 0.225, 2.167, 1.045);
      }
    });
  }
}

function rearBlock(g, model) {
  // Window reveals and the projecting fins sit outside the core outline.
  for (const footprint of [
    rect(-24.54, -30.5, -24.2, 30.51),
    rect(-25.11, 3.05, -24.2, 15.27),
    rect(-24.2, -30.85, -10.05, -30.5),
    rect(-24.2, 30.51, 9.77, 30.85),
    rect(9.77, 23.045, 10.05, 30.51),
    rect(9.77, 23.045, 24.2, 23.26),
  ])
    model.fixture(plan(g, footprint));
  // North, west and south. The north storefront takes the eastern half of the ground floor.
  grid(g, -8.665, -30.5, Math.PI, 31.07, 11, 0, 4, { skip: (i, j) => !j && i < 6 });
  grid(g, -24.2, 0, Math.PI / 2, 61.01, 20, 0, 4, { plain: true });
  grid(g, -7.215, 30.51, 0, 33.97, 12, 0, 4);
  g.frame(-8.665, -30.5, Math.PI, () => fins(g, -2.848, 8.592, 0.303, 6.049, 8.397, 16));
  g.frame(-24.2, 0, Math.PI / 2, () => {
    fins(g, -3.064, 8.694, 0.281, 12.2, 8.202, 31);
    fins(g, 9.158, 0.497, 0.294, 12.189, 3.317, 26);
  });
  g.frame(-7.215, 30.51, 0, () => fins(g, 1.452, 12.936, 0.295, 8.315, 3.991, 19));
  // East-facing ends: a blank return to the north, side entrance to the south.
  g.frame(6.87, -23.002, -Math.PI / 2, () => {
    g.box(white, 0, 4.301, 0.103, 15.02, 12.908, 0.379);
    lights(g, -3.479, 8.57, 0.312, 7.36, 8.109, { cols: 5, rows: [0.5, 1], frame });
    fins(g, -3.479, 12.683, 0.379, 7.365, 4.072, 18);
    guardLine(
      g,
      [
        [-7.067, 0.663],
        [0.215, 0.663],
      ],
      8.578,
      rail,
    );
    g.box(white, -3.397, 8.28, 0.376, 7.813, 0.309, 0.799);
  });
  g.frame(9.77, 26.765, -Math.PI / 2, () => {
    g.box(white, 0, 0.063, 0.108, 7.544, rearRoof - 0.048, 0.328);
    lights(g, -0.57, 5.13, 0.289, 4.352, 6.843, { cols: 3, rows: [0.459, 1], frame });
    fins(g, -0.57, 5.097, 0.324, 4.472, 6.899, 9);
  });
}

function stairhead(g, x, z, base, side) {
  g.frame(x, z, side, () => {
    g.box(white, 0, base, 0, 8.503, 2.971, 4.673);
    g.box(trim, 0, base + 2.943, 0, 8.694, 0.111, 4.865);
    g.box(white, 0, base + 3.031, 0, 8.408, 0.134, 4.518);
    entryGlass(g, 1.824, base + 0.072, 2.392, 1.606, 2.475, { frame });
    lights(g, -1.425, base + 0.074, 2.353, 4.982, 2.583, { cols: 4, frame });
    fins(g, -1.427, base + 0.044, 2.407, 4.95, 2.708, 12);
    for (let j = 0; j < 2; j++) g.box(C.sky, j * 3.72 - 1.86, base + 3.161, 0, 3.556, 0.075, 3.374);
  });
}

function terraces(g) {
  // Only the uncovered eastern strip has a low parapet here.
  g.line(white, outer.slice(2, 6), frontRoof, 0.223, 0.362, false, 0.207);
  g.line(white, top, rearRoof - 0.03, 0.42, 0.414, true, 0.438);
  g.line(trim, top, rearRoof + 0.38, 0.461, 0.082, true, 0.461);
  const loop = [...top, top[0]];
  guardLine(g, loop, rearRoof + 0.458, { ...rail, span: 2.2 });
  const walk = [
    [7.23, -19.286],
    [24.131, -19.286],
    [24.131, 23.037],
    [10.08, 23.037],
  ];
  guardLine(g, walk, 13.366, rail);
  guardLine(
    g,
    [
      [10.042, -15.222],
      [10.042, 15.281],
    ],
    frontRoof + 0.048,
    rail,
  );
  g.box(paving, 16.975, frontRoof + 0.001, 1.936, 13.785, 0.048, 41.93);
  g.box(pigment(M.TILE, 0xb69783), -21.893, rearRoof + 0.002, 0, 3.912, 0.053, 60.34);
  for (const s of [-1, 1]) {
    const length = s < 0 ? 30.34 : 33.207;
    const x = s < 0 ? -8.657 : -7.21;
    g.box(pigment(M.TILE, 0xb89988), x, rearRoof + 0.001, s * 23.023, length, 0.046, 14.176);
    g.box(stone(0xa09f94), x, rearRoof + 0.049, s * 28.137, length - 0.479, 0.167, 3.74);
    g.box(pigment(M.LAWN, 0x849958), x, rearRoof + 0.214, s * 28.137, length - 0.736, 0.041, 3.51);
    stairhead(g, -17.62, s * 22.251, rearRoof + 0.048, -Math.PI / 2);
  }
  const sides = [
    [-6.393, -15.523, 0, 26.539, 8],
    [-4.95, 15.589, Math.PI, 29.407, 9],
    [-19.669, 0, -Math.PI / 2, 31.11, 10],
  ];
  for (const [x, z, a, len, n] of sides)
    grid(g, x, z, a, len, n, 2, 2, { door: (i, j) => j === 2 && (i === 1 || i === n - 2) });
  g.frame(-6.393, -15.523, 0, () => fins(g, 3.303, terrace + 0.26, 0.31, 6.325, 8.089, 14));
  g.frame(-4.95, 15.589, Math.PI, () => fins(g, 3.169, terrace + 0.26, 0.31, 6.21, 8.089, 14));
  guardLine(
    g,
    [
      [-19.044, -14.878],
      [-19.044, 14.811],
    ],
    frontRoof,
    rail,
  );
  g.box(white, -19.288, frontRoof - 0.209, 0, 0.882, 0.216, 30.083);
  // Lake-wing return facing the inner terrace.
  g.frame(9.747, 0, Math.PI / 2, () => {
    for (let j = -3; j <= 3; j++) {
      if (!j) entryGlass(g, 0, terrace + 0.061, 0.115, 2.453, 3.159, { frame });
      else
        bay(g, j * 4.29, terrace, 0, 4.29, level, 3.025, 2.145, 1.093, lake, {
          cols: 2,
          upper: 1,
          frame,
          pane,
          stoneSill: copings,
        });
    }
  });
}

function atriumDeck(g, model) {
  // Open rectangular light well. Extend the deck independently of the surveyed
  // ground-floor notch, leaving room for the internal flight seen in S094.
  const hole = rect(-16.703, -7.369, 2.984, 11.892);
  g.prism(white, atrium, terrace - 0.288, 0.288, [hole], paving);
  model.floors.push({ p: plan(g, court), holes: [plan(g, hole)], y: terrace, overhead: true });
  const guard = [[-14.238, 11.892], hole[2], hole[1], hole[0], hole[3]];
  for (let j = 1; j < guard.length; j++) {
    const [a, b] = guard[j - 1],
      [c, d] = guard[j];
    model.fixture(
      plan(
        g,
        rect(Math.min(a, c) - 0.094, Math.min(b, d) - 0.094, Math.max(a, c) + 0.094, Math.max(b, d) + 0.094),
      ),
      terrace + 1.15,
      terrace - 0.28,
    );
  }
  g.line(trim, guard, terrace, 0.187, 0.091, false, 0.187);
  guardLine(g, guard, terrace + 0.087, rail);
  g.box(white, -8.143, 0.083, 0, 22.743, 0.053, 29.784);
  model.floors.push({ p: plan(g, rect(-19.5145, -14.892, 3.2285, 14.892)), y: 0.136 });
  for (const [x, z, a, w, n] of [
    [-7.851, 15.589, Math.PI, 23.64, 8],
    [-19.669, 0, -Math.PI / 2, 31.11, 10],
    [4.051, 3.654, Math.PI / 2, 23.85, 8],
    [-3.515, -8.281, 0, 15.132, 5],
  ]) {
    g.frame(x, z, a, () => {
      for (let j = 0; j < 2; j++) {
        lights(g, 0, 0.4 + j * level, 0.039, w - 0.184, 3.211, { cols: n * 2, rows: [0.772, 1], frame });
        g.box(white, 0, 3.637 + j * level, 0.111, w, 0.556, 0.362);
      }
      for (let i = 0; i < n; i++) g.box(white, (i / n - 0.5) * w, 0.062, 0.147, 0.281, terrace - 0.15, 0.431);
    });
  }
  g.box(0xb3c667, -7.744, 3.746, 2.913, 23.49, 0.54, 2.473);
  model.floors.push({ p: plan(g, rect(-19.489, 1.6765, 4.001, 4.1495)), y: level, overhead: true });
  for (const z of [1.698, 4.117]) {
    for (const [x1, x2] of [
      [-19.572, -16.548],
      [-14.296, 4.026],
    ])
      model.fixture(plan(g, rect(x1, z - 0.04, x2, z + 0.04)), level + 1.15, level - 0.3);
    g.beam(trim, [-14.296, 5.365, z], [4.026, 5.365, z], 0.039);
    for (let i = 0; i < 55; i++) g.box(white, -14.296 + i * 0.337, 4.281, z, 0.039, 1.079, 0.04);
    g.beam(trim, [-19.572, 5.365, z], [-16.548, 5.365, z], 0.039);
    for (let i = 0; i < 10; i++) g.box(white, -19.572 + i * 0.337, 4.281, z, 0.039, 1.079, 0.04);
  }
  // Each flight ends flush with its landing, leaving an opening in the rails.
  for (const [a, b, low, high] of [
    [-6.192, 1.679, 0.136, level],
    [4.145, 11.892, level, terrace],
  ]) {
    const rise = (high - low) / 24,
      run = (b - a) / 24;
    model.floors.push({
      p: plan(g, rect(-16.527, a, -14.299, b)),
      flight: plan(g, [
        [-15.413, a],
        [-15.413, b],
      ]),
      steps: 24,
      stairs: true,
      base: low,
      y: high,
      overhead: low === level,
    });
    for (let k = 0; k < 24; k++)
      g.box(plinth, -15.413, low + (k + 1) * rise - 0.246, a + (k + 0.5) * run, 2.228, 0.246, run + 0.003);
    for (const x of [-16.485, -14.342]) {
      model.fixture(plan(g, rect(x - 0.064, a, x + 0.064, b)), high + 1.2, low - 0.3);
      balustrade(g, [x, a], [x, b], low, high, rail);
      g.beam(white, [x, low - 0.057, a], [x, high - 0.057, b], 0.126, 5);
    }
  }
}

// Loose terrace furniture is placed by group as in S093 / S094. No indoor
// layout is inferred from the outdoor photographs.
function studyTerrace(g, model) {
  const blue = metal(0x34839d),
    dark = metal(0x474444);
  const chair = (x, z, s, color) => {
    g.box(color, x, terrace + 0.441, z, 0.434, 0.043, 0.438);
    g.box(color, x, terrace + 0.652, z + 0.179 * s, 0.454, 0.218, 0.044);
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        g.box(color, x + 0.171 * a, terrace, z + 0.176 * b, 0.029, b === s ? 0.802 : 0.448, 0.029);
  };
  for (let j = 0; j < 5; j++) {
    const x = -12.284 + 3.418 * j,
      z = 13.142;
    model.fixture(plan(g, rect(x - 0.67, z - 0.94, x + 0.67, z + 0.94)), terrace + 1, terrace - 0.17);
    g.box(blue, x, terrace + 0.746, z, 1.324, 0.061, 0.751);
    for (const s of [-1, 1]) {
      g.box(blue, x + 0.502 * s, terrace, z, 0.061, 0.746, 0.063);
      g.box(blue, x + 0.502 * s, terrace, z, 0.06, 0.048, 0.65);
      for (const a of [-1, 1]) chair(x + a * 0.357, z + 0.628 * s, s, blue);
    }
  }
  g.frame(5.832, 9.683, -0.132, () => {
    model.fixture(plan(g, rect(-0.83, -1.13, 0.83, 1.13)), terrace + 2.79, terrace - 0.17);
    g.post(dark, 0, terrace, 0, 0.51, 0.072, 12);
    g.post(dark, 0, terrace, 0, 0.061, 2.797, 8);
    g.post(0x635c55, 0, terrace + 0.74, 0, 0.815, 0.058, 12);
    g.post(0xf2e6d5, 0, terrace + 2.346, 0, 1.716, 0.437, 12, 0.116);
    for (const s of [-1, 1]) for (const a of [-1, 1]) chair(s * 0.474, a * 0.841, a, dark);
  });
  for (let i = 0; i < 7; i++) {
    const z = 7.314 - i * 1.264;
    g.post(chalkPot, 3.572, terrace, z, 0.109, 0.258, 9, 0.197);
    g.ellipsoid(pigment(M.HEDGE, 0x719548), 3.572, terrace + 0.328, z, 0.235, 0.196, 0.208, 6, 3);
  }
}
const chalkPot = stone(0xe2dfd1);

export function zhongxing(g, d, model) {
  g.frame(-93.34, 58.06, 0.0155, () => {
    g.prism(white, outer, 0, terrace, [atrium], paving);
    g.prism(white, outer, terrace, level, [court], paving);
    g.prism(white, top, frontRoof, level, [], paving);
    model.solid(plan(g, outer), [plan(g, atrium)], terrace);
    model.solid(plan(g, outer), [plan(g, court)], 50, terrace);
    lakeFacade(g, model);
    rearBlock(g, model);
    zhongxingEntry(g, model);
    southStair(g, model);
    terraces(g);
    atriumDeck(g, model);
    studyTerrace(g, model);
  });
}
