// Engineering Building, long axis north–south. The stair lights on the west
// elevation are half a storey out of register with the three-window groups.
import { rect } from './geo.js';
import { C, glass, metal, stone, tint } from './materials.js';
import { inscription } from './architecture.js';
import { barrier, bay, downlight, entryGlass, plan, stoop } from './exterior.js';
import { downpipe, relief } from './longmen-detail.js';
import { tiledRoof } from './tiled-roof.js';

const wall = stone(0xf1d896),
  ash = stone(0x999fa4),
  edge = stone(0xb8bab8);
const frame = metal(0x394043),
  pane = glass(0x455e69);
const width = 64.74,
  depth = 14.96,
  floor = 4.18,
  height = floor * 3;
const sides = [-1, 1];

function opening(g, x, y, span, h, w, windowH, sill, seed) {
  bay(g, x, y, 0, span, h, w, windowH, sill, wall, {
    pane,
    frame,
    upper: 1,
    cols: w < 1 ? 1 : 2,
    rows: [0.723, 1],
    bar: 0.081,
    seed,
    stoneSill: ash,
    inset: tint(ash, 0.84),
    depth: 0.243,
  });
  for (const s of sides) g.panel(ash, x + s * (w / 2 + 0.032), y + sill, 0.253, 0.068, windowH + 0.069);
  g.panel(ash, x, y + sill + windowH, 0.254, w, 0.069);
}

function pilaster(g, x, w = 0.99) {
  g.box(ash, x, 0.065, 0.253, w, height - 0.065, 0.354);
  g.box(edge, x, 0.052, 0.243, w + 0.052, 0.431, 0.432);
  for (const s of sides) {
    g.box(tint(ash, 1.084), x + s * (w / 2 - 0.059), 0.487, 0.439, 0.103, height - 0.511, 0.046);
    for (let j = 0; j < 3; j++)
      g.panel(0x788184, x + s * (w / 2 - 0.137 - 0.035 * j), height - 0.585, 0.438, 0.017, 0.51);
  }
}

// Outdoor units, their stand-offs, pipe elbows and the return beside the plaster strip.
function condenser(g, x, y, side) {
  const grey = metal(0xb1b0a2);
  g.box(0xc3c0ab, x, y, 0.664, 0.84, 0.633, 0.362);
  g.panel(0x979a8a, x - 0.096, y + 0.044, 0.852, 0.563, 0.549);
  relief(
    g,
    0x565e57,
    Array.from({ length: 12 }, (_, i) => {
      const a = (i * Math.PI) / 6;
      return [x - 0.096 + 0.24 * Math.cos(a), y + 0.316 + 0.24 * Math.sin(a)];
    }),
    0.852,
    0.014,
  );
  for (let i = 0; i < 9; i++) g.panel(grey, x - 0.096, y + 0.062 + i * 0.061, 0.874, 0.55, 0.021);
  for (const s of sides) {
    g.box(0x686b65, x + s * 0.316, y - 0.059, 0.478, 0.05, 0.057, 0.798);
    g.beam(0x797875, [x + s * 0.316, y - 0.294, 0.39], [x + s * 0.316, y - 0.057, 0.809], 0.03, 4);
  }
  const a = x + side * 0.612;
  g.box(C.ivory, a, y - 0.316, 0.329, 0.058, 3.03, 0.058);
  g.beam(C.ivory, [a, y - 0.31, 0.329], [x + side * 0.344, y - 0.26, 0.524], 0.036, 6);
  g.beam(C.ivory, [x + side * 0.344, y - 0.26, 0.524], [x + side * 0.344, y, 0.557], 0.036, 6);
}

function porch(g, model) {
  for (const [i, y] of [0, floor, floor * 2].entries()) {
    for (const s of sides)
      opening(g, s * 1.586, y, 1.306, floor, 0.64, i === 2 ? 1.96 : 2.301, i === 2 ? 1.146 : 1.09, i);
    if (i) opening(g, 0, y, 1.866, floor, 1.688, i === 2 ? 1.96 : 2.301, i === 2 ? 1.146 : 1.09, i + 2);
  }
  g.box(wall, 0, 3.43, 0.12, 1.866, 0.75, 0.246);
  entryGlass(g, 0, 0.513, 0.058, 1.852, 2.928, {
    frame,
    transom: 0.764,
    pane: glass(0x21292a),
    handles: metal(0x776952),
  });
  g.box(ash, 0, 7.957, 0.27, 3.965, 1.241, 0.109);
  g.panel(tint(ash, 0.925), 0, 8.013, 0.333, 3.854, 1.122);
  inscription(g, '工程楼', 0, 8.574, 0.333, 0.68, false, metal(0xf0c768), 1.58, 0.062);

  for (const s of sides) {
    pilaster(g, s * 2.799, 1.137);
    const x = s * 2.544;
    g.box(ash, x, 0.08, 1.913, 0.618, 3.726, 0.635);
    g.box(wall, x, 0.409, 2.222, 0.318, 3.122, 0.037);
    g.box(edge, x, 3.467, 1.913, 0.755, 0.296, 0.762);
    for (const j of [-1, 0, 1]) {
      const u = x + j * 0.237,
        y = 2.945 + Math.abs(j) * 0.246;
      g.box(ash, u, 3.471, 2.297, 0.184, 0.207, 0.087);
      relief(
        g,
        ash,
        [
          [u - 0.086, 3.482],
          [u - 0.086, y + 0.104],
          [u, y],
          [u + 0.086, y + 0.104],
          [u + 0.086, 3.482],
        ],
        2.212,
        0.075,
      );
    }
    g.box(ash, x, 0.073, 1.508, 0.746, 0.519, 1.981);
    g.box(edge, x, 0.59, 1.525, 0.795, 0.105, 2.037);
    barrier(g, model, x, 1.282, 0.726, 2.5);
    barrier(g, model, (s * (width / 2 + 2.85)) / 2, 0.158, width / 2 - 2.85, 0.6);
  }
  g.box(ash, 0, 3.76, 1.26, 5.886, 1.37, 2.346);
  for (let j = 0; j < 4; j++) {
    const d = j * 0.034;
    g.box(tint(ash, 1.057), 0, 4 + j * 0.354, 1.255 + d / 2, 6.012 + 2 * d, 0.102, 2.509 + d);
  }
  downlight(g, 0, 3.76, 1.316, 0.202);
  stoop(g, model, 4.383, 0.013, 2.241, 0.513, 3);
}

function longWall(g, model, west) {
  if (west) porch(g, model);
  else {
    for (let j = 0; j < 3; j++) opening(g, 0, j * floor, 5.598, floor, 1.89, 2.089, 1.213, 5 + j);
    for (const s of sides) pilaster(g, s * 2.799);
    barrier(g, model, 0, 0.199, width, 0.48);
  }
  for (const s of sides) {
    let start = 2.799;
    // 3 + stair + 3 per side. The narrow light drops to the half-landing
    // on the lawn side, while the court-side windows align across each floor.
    for (const [j, span] of [4.4, 4.4, 4.4, 3.22, 4.18, 4.18, 4.38].entries()) {
      const x = s * (start + span / 2),
        stair = j === 3;
      if (stair && west) {
        for (const y of [0, height / 2]) opening(g, x, y, span, height / 2, 1.14, 2.415, y ? 1.31 : 3.4, j);
      } else {
        for (let i = 0; i < 3; i++)
          opening(g, x, i * floor, span, floor, stair ? 1.109 : 1.768, 2.096, 1.185, 3 * i + j);
      }
      start += span;
      pilaster(g, s * start, j === 6 ? 1.148 : 1.017);
      if (j === 2 || j === 6) downpipe(g, s * (start - 0.303), 0.508, height - 0.136);
      if (west && j !== 3 && j !== 6) condenser(g, s * (start - 0.7), 8.63 + 0.041 * ((j + 1) % 3), -s);
    }
  }
}

function endWall(g, model, north) {
  const mid = 3.215,
    w = depth / 2 - mid / 2;
  for (const s of sides) {
    for (let j = 0; j < 3; j++) opening(g, (s * (mid + w)) / 2, floor * j, w, floor, 1.275, 1.94, 1.287, j);
    pilaster(g, s * (mid / 2 + 0.435), 1.009);
    pilaster(g, s * (depth / 2 - 0.354), 1.25);
    barrier(g, model, (s * (w + mid)) / 2, 0.217, w, 0.532);
    g.box(ash, s * 1.339, 0.06, 0.26, 0.442, 3.867, 0.673);
    if (north) downpipe(g, s * (depth / 2 - 1.197), 0.337, height - 0.194);
  }
  for (let j = 1; j < 3; j++) {
    opening(g, 0, floor * j, mid, floor, 1.765, 1.931, 1.298, j);
    g.box(edge, 0, floor * j - 0.239, 0.263, 1.78, 1.23, 0.088);
  }
  g.box(ash, 0, 3.52, 0.212, 2.717, 0.662, 0.433);
  g.box(ash, 0, 3.501, 0.495, 3.49, 0.233, 1.347);
  g.box(edge, 0, 3.723, 0.506, 3.611, 0.116, 1.417);
  entryGlass(g, 0, 0.506, 0.063, 2.236, 3, { frame, transom: 0.74 });
  stoop(g, model, 3.487, 0, 1.302, 0.506, 3);
}

export function engineering(g, d, model) {
  g.frame(94.06, -87.7, Math.PI / 2 - 0.003, () => {
    const outline = rect(-width / 2, -depth / 2, width / 2, depth / 2);
    g.prism(wall, outline, 0, height, [], 0x806551);
    model.solid(plan(g, outline));
    for (const s of sides) {
      g.frame(0, (s * depth) / 2, s > 0 ? 0 : Math.PI, () => longWall(g, model, s > 0));
      g.frame((s * width) / 2, 0, (-s * Math.PI) / 2, () => endWall(g, model, s < 0));
    }
    for (const y of [0.058, height - 0.196])
      g.line(y < 1 ? stone(0x9d968b) : C.ivory, outline, y, 0.645, y < 1 ? 0.394 : 0.196, true, 0.642);
    tiledRoof(g, width + 1.721, depth + 1.678, height + 0.23, 3.82, 0.792);
  });
}
