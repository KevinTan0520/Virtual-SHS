// Related masonry details on the plaza entrance and the east lawn return.
import { C, stone, glass, metal, tint } from './materials.js';
import { block, inscription } from './architecture.js';
import { rect } from './geo.js';
import { relief } from './longmen-detail.js';
import { barrier, downlight, entryGlass, lights, stoop } from './exterior.js';

export const stucco = stone(0xf3e1bb),
  surround = stone(0xd6d6cc);
const sash = metal(0x383f3e),
  sill = stone(0xc2c3b8),
  roof = metal(0x73767a);

export function diamond(g, x, y, z, w = 1.32, h = 0.81) {
  relief(
    g,
    surround,
    [
      [x - w / 2, y],
      [x, y + h / 2],
      [x + w / 2, y],
      [x, y - h / 2],
    ],
    z,
    0.073,
  );
}
export function pilaster(g, x, z, h, w = 0.48) {
  g.box(surround, x, 0.087, z, w, h - 0.087, 0.34);
  for (const d of [-0.34, 0, 0.34]) g.box(0xb9b9b1, x + w * d, 0.71, z + 0.173, 0.024, h - 0.992, 0.017);
  g.box(sill, x, 0.09, z + 0.016, w + 0.07, 0.42, 0.394);
}

export function stoneWindow(g, x, y, z, w, h, n = 2, seed = 2) {
  lights(g, x, y, z + 0.026, w, h, {
    frame: sash,
    pane: glass(0x45534f),
    cols: n,
    rows: [0.71, 1],
    bar: 0.076,
    seed,
    solid: true,
  });
  for (const s of [-1, 1])
    g.box(surround, x + (s * (w + 0.128)) / 2, y - 0.07, z + 0.092, 0.14, h + 0.216, 0.226);
  g.box(surround, x, y + h, z + 0.096, w + 0.196, 0.121, 0.22);
  g.box(sill, x, y - 0.199, z + 0.124, w + 0.28, 0.11, 0.247);
  g.box(surround, x, y - 0.109, z + 0.187, w + 0.49, 0.137, 0.414);
  relief(
    g,
    C.lime,
    [
      [x - 0.155, y + h + 0.207],
      [x + 0.155, y + h + 0.207],
      [x + 0.086, y + h - 0.16],
      [x - 0.086, y + h - 0.16],
    ],
    z + 0.095,
    0.185,
  );
}

function marker(g, model) {
  // The site map uses “媒体”. The actual brick marker in S080 reads “传媒”.
  g.box(C.red, 0, 0.071, 0, 1.67, 2.734, 0.516);
  g.box(tint(C.red, 0.94), 0, 2.802, 0, 1.71, 0.089, 0.559);
  g.box(stone(0x776c5b), 0, 0.074, 0, 1.717, 0.14, 0.534);
  relief(
    g,
    stone(0x717169),
    [
      [-0.34, 0.62],
      [0.34, 0.62],
      [0.34, 3.21],
      [-0.34, 3.048],
    ],
    0.248,
    0.107,
  );
  inscription(g, '影视传媒中心', 0, 1.868, 0.363, 0.319, true, 0x232829, 1.202, 0.043);
  barrier(g, model, 0, 0.041, 1.72, 0.65);
}

function mediaDoor(g, model) {
  const top = 8.67;
  // Recessed glazing behind a small stone canopy, paired ventilation lights
  // on the lower wing and a wider four-light window directly above the door.
  g.box(stucco, 2.153, 0.05, 0.36, 4.27, top - 0.05, 0.88);
  g.box(surround, 2.153, top, 0.326, 4.403, 0.19, 1.153);
  g.box(roof, 2.153, top + 0.19, 0.327, 4.472, 0.061, 1.24);
  pilaster(g, 0.078, 0.772, top, 0.32);
  stoneWindow(g, 2.2, 4.74, 0.803, 2.971, 1.862, 4);
  g.frame(2.18, 0.786, 0, () => {
    stoop(g, model, 3.773, -0.117, 1.071, 0.344, 2, 0.314, true, stone(0xae9381));
    entryGlass(g, 0, 0.346, 0.109, 3.07, 2.414, { frame: 0x78807b, sidelights: 0.5, transom: 0.897 });
    g.box(0x79534c, 0, 0.35, 0.725, 2.031, 0.024, 0.628);
    for (const s of [-1, 1]) {
      g.box(sill, s * 1.65, 0.316, 0.19, 0.198, 2.55, 0.378);
      g.box(0xede1d0, s * 0.771, 1.381, 0.244, 1.473, 0.135, 0.014);
      for (let i = 0; i < 9; i++) g.panel(0xa05345, s * (0.177 + i * 0.119), 1.413, 0.257, 0.066, 0.061);
    }
    barrier(g, model, 0, 0.039, 4.22, 0.5);
    for (let j = 0; j < 3; j++)
      g.box(
        j === 1 ? sill : surround,
        0,
        2.785 + 0.102 * j,
        0.669,
        3.69 + j * 0.165,
        0.107,
        1.327 + j * 0.104,
      );
    g.box(surround, 0, 3.086, 0.745, 4.066, 0.369, 1.566);
    g.box(sill, 0, 3.437, 0.739, 4.161, 0.073, 1.655);
    for (let j = -5; j <= 5; j++) {
      const x = 0.354 * j;
      relief(
        g,
        C.lime,
        [
          [x - 0.158, 3.108],
          [x + 0.129, 3.326],
          [x + 0.129, 3.108],
        ],
        1.522,
        0.057,
      );
    }
    for (const s of [-1, 1]) downlight(g, s * 0.813, 2.785, 0.841, 0.092);
  });
  g.frame(4.534, 2.938, 0, () => marker(g, model));
  for (const [x, y] of [
    [4.414, 0.1],
    [0.38, 0.082],
  ]) {
    g.post(0xb5b2a6, x, y, 0.24, 0.073, 8.147, 8);
    for (const v of [0.6, 3.48, 6.28, 8.05]) g.post(0x817e75, x, v, 0.24, 0.091, 0.064, 8);
  }
  for (const x of [5.77, 8.403]) {
    stoneWindow(g, x, 4.892, 0.044, 1.65, 1.78);
    diamond(g, x, 4.011, 0.057, 1.46);
    diamond(g, x, 0.871, 0.057, 1.46);
    lights(g, x, 2.423, 0.081, 1.6, 0.672, { frame: sash, pane: C.teal, solid: true, rows: [1] });
    // Top-hung vent in the right half of each narrow window.
    const l = x + 0.031,
      r = x + 0.764,
      y = 2.472;
    g.face(glass(0x5a6664), [l, y, 0.254], [r, y, 0.254], [r, 3.043, 0.14], [l, 3.043, 0.14]);
    for (const a of [l, r]) g.beam(sash, [a, y, 0.254], [a, 3.034, 0.14], 0.027, 5);
    g.box(sash, x + 0.39, y, 0.25, 0.767, 0.047, 0.045);
  }
  pilaster(g, 7.086, 0.115, 8.203, 0.432);
  pilaster(g, 9.783, 0.115, 8.203, 0.516);
  g.box(C.lime, 4.769, 4.701, 0.38, 0.827, 0.713, 0.451);
  for (let j = 0; j < 10; j++) g.box(0x596060, 4.694, 4.769 + j * 0.058, 0.607, 0.544, 0.036, 0.028);
  for (const x of [4.46, 5.038]) g.box(sash, x, 4.658, 0.306, 0.046, 0.061, 0.69);
}

export function media(g, d, model) {
  // The rear stage block remains higher than the low wing on the east lawn.
  const p = [
    [-23.88, -123.4],
    [16.49, -123.38],
    [16.49, -113.27],
    [-21.55, -113.08],
    [-23.84, -119.65],
  ];
  block(
    g,
    { p },
    {
      style: 'school',
      h: 8.16,
      floors: 2,
      wall: stucco,
      doorSide: 'w',
      filter: (x, z, i, w) => x < -20 && w < 14,
    },
  );
  model.solid(p);
  g.box(stone(0xe2e1d8), -3.275, 8.17, -118.174, 28.85, 5.98, 10.24);
  g.box(roof, -3.275, 14.15, -118.174, 29.064, 0.202, 10.48);
  for (const s of [-1, 1])
    for (const z of [-122.54, -117.48, -113.86])
      g.box(surround, -3.275 + 14.421 * s, 8.15, z, 0.29, 6.01, 0.344);
  g.frame(16.49, -113.27, -Math.PI / 2, () => mediaDoor(g, model));
  const path = rect(16.45, -120.55, 23.04, -112.41);
  g.flat(C.path, path, 0.089);
  model.floors.push({ p: path, y: 0.089 });
}
