import { C, metal, stone, tint } from './materials.js';
import { inscription } from './architecture.js';
import { cap, granite, plaster, pier, render, relief, sash, doubleDoor, steps, steppedBase } from './longmen-detail.js';
import { longmenSign } from './longmen-sign.js';

// South elevation, in building coordinates. The middle passage is wider than the two side openings.
const frontEdge = 10.96;
export const portico = {
  piers: [-1, 1].flatMap((s) => [
    { x: s * 5.44, w: 1.04, back: 7.46 },
    { x: s * 2.18, w: 1.1, back: frontEdge - 0.93 },
  ]),
  front: frontEdge,
  doorPlane: 7.75,
  hardwareDepth: 0.28,
  steps: steps(12.76, 7.41, 11.44, 4, 0.36, 0.64),
};
const openings = [[-3.825, 2.19], [0, 3.26], [3.825, 2.19]];
const stoneEdge = stone(0xb1a69f);
const brass = metal(0x645c50);

// Carved inner edge of the stone door surround.
function rope(g, x, y, z, length, horizontal) {
  const count = Math.round(length / 0.1);
  const point = (t, u, d) => horizontal ? [x + t, y + u, z + d] : [x - u, y + t, z + d];
  for (let i = 0; i < count; i++) {
    const t = i * length / count;
    g.face(stoneEdge, point(t, 0, 0), point(t + 0.062, 0, 0.02),
      point(t + 0.119, 0.102, 0.02), point(t + 0.057, 0.102, 0));
    g.face(granite, point(t + 0.062, 0, 0.02), point(t + 0.097, 0, 0),
      point(t + 0.154, 0.102, 0), point(t + 0.119, 0.102, 0.02));
  }
}

function entranceDoor(g, centre) {
  const z = portico.doorPlane, y = 0.64;
  const w = centre ? 1.73 : 1.65;
  doubleDoor(g, 0, y, z, w, 3.01, 0.68, true);
  for (const s of [-1, 1]) {
    g.box(granite, s * (w / 2 + 0.204), y, z + 0.06, 0.397, 3.39, 0.27);
    g.box(0xb1a091, s * (w / 2 + 0.031), y, z + 0.147, 0.064, 3.12, 0.13);
    rope(g, s * (w / 2 + 0.115) + 0.051, y, z + 0.197, 3.03, false);
    for (const v of [1.68, 2.98])
      g.panel(stoneEdge, s * (w / 2 + 0.28), v, z + 0.199, 0.22, 0.013);
  }
  g.box(granite, 0, 3.67, z + 0.087, w + 0.95, 0.444, 0.256);
  g.box(0x94877a, 0, 3.676, z + 0.205, w + 0.31, 0.107, 0.04);
  rope(g, -w / 2 - 0.1, 3.678, z + 0.227, w + 0.13, true);
  g.box(stoneEdge, 0, 4.108, z + 0.1, w + 1.01, 0.046, 0.294);
  if (centre) {
    const half = [[0, 4.64], [0.085, 4.61], [0.13, 4.52], [0.31, 4.49],
      [0.355, 4.39], [0.43, 4.28], [0.566, 4.2], [0.566, 4.134]];
    const outline = [...half, ...half.slice(1).reverse().map(([x, v]) => [-x, v])];
    relief(g, stoneEdge, outline, z - 0.023, 0.195);
    relief(g, granite, outline.map(([x, v]) => [0.88 * x, 4.14 + (v - 4.14) * 0.934]), z + 0.17, 0.039);
  }
}

function lobby(g) {
  const z = portico.doorPlane - 0.01;
  g.box(render, 0, 0.62, z - 0.16, 11.83, 7.35, 0.32);
  for (const [x] of openings)
    g.frame(x, 0, 0, () => entranceDoor(g, x === 0));
  for (const s of [-1, 1]) {
    g.box(granite, 2.22 * s, 0.645, z + 0.025, 1.16, 0.197, 0.095);
    // Tall frosted sconces, retaining bands, and two different small wall plaques.
    const x = s * 2.01;
    g.box(brass, x, 3.57, z + 0.061, 0.272, 1.19, 0.125);
    g.box(C.lamp, x, 3.614, z + 0.162, 0.218, 1.1, 0.103);
    for (const side of [-1, 1]) {
      g.box(brass, x + side * 0.092, 3.58, z + 0.221, 0.014, 1.18, 0.024);
      for (let i = 0; i < 3; i++)
        g.box(brass, x, 4.16 + side * (0.46 + i * 0.049), z + 0.16, 0.253, 0.018, 0.168);
    }
    g.box(s < 0 ? metal(0xb2b5b5) : 0xe9e3d2, x, 2.58, z + 0.025, 0.67, 0.48, 0.057);
    for (const edge of [-1, 1]) {
      for (const side of [-1, 1])
        g.panel(brass, x + side * 0.292, 2.81 + 0.194 * edge, z + 0.059, 0.017, 0.017);
      if (s < 0) {
        g.panel(0x626267, x + edge * 0.294, 2.626, z + 0.058, 0.004, 0.388);
        g.panel(0x626267, x, 2.818 + edge * 0.194, z + 0.058, 0.589, 0.004);
      }
    }
    if (s < 0) inscription(g, '全国文明单位', x, 2.866, z + 0.062, 0.079, false, 0x3c3934, 1.12);
    else inscription(g, '文明校园', x, 2.927, z + 0.062, 0.108, false, 0x8f3024);
    for (const [j, w] of [0.16, 0.327].entries())
      g.panel(0x675d51, x, 2.684 + j * 0.039, z + 0.059, w, 0.011);
    sash(g, 3.82 * s, 5.58, 1.89, 1.91, 2, 0.709, { z, seed: 6 });
  }
  for (const i of [-1, 0, 1])
    sash(g, 1.147 * i, 5.58, 0.89, 1.91, 2, 0.709, { z, upper: 1, seed: 7 + i });
}

function arcade(g) {
  const { front, steps, piers } = portico;
  steppedBase(g, steps);
  g.box(0x4d4b48, 6.964, 0.263, 7.359, 1.033, 0.49, 0.068);
  inscription(g, '龙门楼', 6.964, 0.548, 7.403, 0.121, false, 0xe4dfcf, 1.44);
  const lintel = 7.54;
  for (const { x, w, back } of piers) {
    g.box(granite, x, 0.64, (back + front) / 2, w, lintel - 0.64, front - back);
    g.box(granite, x, lintel, front - 0.158, w, 2.25, 0.316);
    // The fascia steps up over each column. Narrow grooves continue down to the paving.
    g.box(granite, x, 0.64, front + 0.009, w * 0.67, 9.29, 0.083);
    for (const s of [-1, 1]) {
      g.box(stoneEdge, x + s * w * 0.341, 0.64, front + 0.03, 0.018, 9.11, 0.035);
      g.box(granite, x + s * w * 0.298, 0.64, front + 0.057, 0.067, 9.2, 0.043);
    }
  }
  for (const [x, w] of openings) {
    const l = x - w / 2, r = x + w / 2;
    // Chamfer both upper corners through the full thickness of the opening.
    relief(g, granite, [[l, lintel - 0.195], [l + 0.19, lintel], [r - 0.19, lintel],
      [r, lintel - 0.195], [r, 9.49], [l, 9.49]], front - 0.76, 0.76);
    const n = x === 0 ? 11 : 7;
    for (let j = 1; j < n; j++) {
      const u = l + j * w / n;
      g.box(stoneEdge, u, lintel, front + 0.009, 0.018, 1.94, 0.02);
      g.panel(0xe4dad0, u + 0.017, lintel, front + 0.014, 0.013, 1.94);
    }
    g.box(stoneEdge, x, lintel + 0.02, front + 0.013, w - 0.112, 0.024, 0.03);
    g.post(brass, x, lintel - 0.067, 9.03, 0.223, 0.07);
    g.post(C.lamp, x, lintel - 0.078, 9.03, 0.186, 0.014);
  }
  // Shallow terrace in front of the five third-floor window groups.
  g.box(granite, 0, lintel, 9.03, 11.91, 0.89, 3.18);
  g.box(0x756e66, 0, 8.43, 9.03, 11.62, 0.066, 3.2);
  for (const s of [-1, 1])
    g.box(granite, 5.81 * s, 8.427, 9.035, 0.3, 1.105, 3.26);
}

// The outer pilasters rise above the neighbouring steps, producing two notches per side.
const skyline = [
  [0.742, 16.39], [1.18, 15.976], [1.57, 15.562], [1.79, 15.66],
  [2.535, 15.78], [2.73, 15.65], [2.931, 14.89], [3.55, 14.515],
  [4.45, 14.18], [5.052, 13.854], [5.375, 13.76], [6.145, 13.916],
];
function crest(g) {
  const right = skyline.flatMap(([x, y], i) => [[i ? skyline[i - 1][0] : 0, y], [x, y]]);
  const outline = [...right.slice(1).reverse().map(([x, y]) => [-x, y]), ...right.slice(1)];
  const ends = [[6.145, 11.758], [-6.145, 11.758]];
  relief(g, plaster, [...outline, ...ends], 6.985, 0.536);
  // Offset both ends of each riser together. At a notch the miter reverses.
  const border = (offset) => outline.map(([x, y], i) => {
    const j = i % 2 ? i : i - 1;
    if (j < 0 || j + 1 >= outline.length) return [x, y + offset];
    const turn = Math.sign(outline[j][1] - outline[j + 1][1]);
    return [x + offset * turn, y + offset];
  });
  relief(g, cap, [...border(0.084), ...border(-0.04).reverse()], 6.909, 0.713);

  const flutes = (x, y, w, h, n) => {
    g.box(pier, x, y, 7.54, w, h, 0.113);
    for (let i = 0; i < n; i++) {
      const u = x + (i - (n - 1) / 2) * w / n;
      g.box(plaster, u, y + 0.074, 7.606, w * 0.51 / n, h - 0.074, 0.083);
    }
    g.box(plaster, x, y, 7.614, w, 0.081, 0.078);
  };
  for (const s of [-1, 1]) {
    for (const [x, w, top] of [[5.761, 0.762, 13.916], [2.16, 0.746, 15.78]]) {
      g.box(plaster, s * x, 9.01, 7.563, w, top - 9.01, 0.25);
      g.box(cap, s * x, top, 7.58, w + 0.084, 0.136, 0.347);
    }
    g.box(plaster, s * 0.593, 9.12, 7.564, 0.242, 6.484, 0.24);
    g.box(0xe1e6e6, s * 0.6, 11.88, 7.688, 0.139, 3.672, 0.048);
    flutes(s * 3.83, 13.15, 2.235, 0.44, 9);
    flutes(s * 1.249, 14.613, 1.068, 0.494, 5);
    g.box(pier, s * 1.249, 12.016, 7.565, 0.773, 2.437, 0.138);
    g.box(plaster, s * 1.249, 12.134, 7.64, 0.493, 2.213, 0.069);
    for (let i = 0; i < 15; i++)
      g.panel(cap, s * 5.077, 11.817 + 0.125 * i, 7.54, 0.178, 0.018);
  }
  g.box(plaster, 0, 12.022, 7.599, 0.746, 3.294, 0.172);
  flutes(0, 15.314, 0.746, 0.752, 3);
  longmenSign(g, 7.676);
}

export function southEntrance(g) {
  lobby(g);
  arcade(g);
  for (const s of [-1, 1])
    sash(g, s * 3.824, 9.121, 1.955, 2.569, 2, 0.73, { z: 7.461, seed: 3 });
  for (const i of [-1, 0, 1])
    sash(g, i * 1.237, 9.121, 0.916, 2.569, 2, 0.73, { z: 7.461, upper: 1, seed: i + 6 });
  crest(g);
}
