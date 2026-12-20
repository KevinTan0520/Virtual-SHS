import { C, glass, metal, pigment, M, stone, tint } from './materials.js';
import { mix, random, rect } from './geo.js';
import { inscription } from './architecture.js';
import { barrier, bay, downlight, entryGlass, lights } from './exterior.js';
import { openLeaves, wicket } from './gate-iron.js';
import {
  address,
  alloy,
  graphite,
  louvres,
  pier,
  planters,
  roofBand,
  threshold,
  trafficSigns,
} from './gate-detail.js';

const granite = stone(0xdab99f),
  masonry = stone(0xc0b8aa);
export const southBeds = [
  [-10.94, 2.57, 7.97],
  [10.94, 2.57, 7.97],
];

// Front and rear shafts are separate below the screen. Each broad band
// reaches a second support outside the shaft, across the pedestrian gate.
function tower(g, s) {
  const x = s * 4.84;
  for (const z of [-1.27, 1.27]) pier(g, x, z, 1.28, 1.22, 10.46, 0.56, granite);
  g.box(granite, x, 5.49, 0, 1.26, 4.95, 1.36);
  g.box(stone(0x965044), x, 1.005, 1.904, 0.522, 2.21, 0.072);
  g.panel(stone(0xa15a4c), x, 1.034, 1.942, 0.482, 2.152);
  inscription(
    g,
    s < 0 ? '上海中學國際部' : '上海市上海中學',
    x,
    2.11,
    1.943,
    0.256,
    true,
    metal(0xffd38c),
    1.145,
    0.023,
  );
  for (const y of [0.45, 1.94, 3.99]) g.box(graphite, 4.165 * s, y - 0.079, 1.47, 0.235, 0.158, 0.132);
  for (const [y, count] of [
    [5.56, 5],
    [6.67, 6],
  ])
    louvres(g, s * 5.77, 0, 3.67, 4.43, y, count);
  louvres(g, x, 0, 1.74, 4.31, 7.92, 5);
  louvres(g, x, 0, 1.74, 4.31, 9.64, 4);
  g.box(alloy, x, 10.45, 0, 1.34, 0.064, 3.82);
  for (const z of [-1.85, 1.85]) {
    g.box(alloy, s * 7.168, 3.58, z, 0.261, 4.86, 0.34);
    g.box(graphite, s * 7.168, 3.58, z * 1.094, 0.023, 4.72, 0.029);
  }
}

function wave(g) {
  // A continuous fascia rolls over an open canopy of transverse blades.
  // The last two panels turn upwards again beyond the low point.
  const at = (x) =>
    x < 13.65
      ? 7.53 + 1.873 * Math.cos((Math.PI * Math.max(0, x - 4)) / 9.65)
      : 5.657 + 0.127 * (x - 13.65) ** 2;
  const end = 15.36;
  for (const z of [-3.286, 3.286]) roofBand(g, 3.35, end, z, 0.218, at, 0.261, 48, metal(0xcbd0d1));
  roofBand(g, 3.35, 7.36, 0, 6.355, at, 0.243, 16);
  for (let i = 0; i < 10; i++) {
    const x = 7.36 + i * 0.8;
    roofBand(g, x + 0.221, x + 0.8, 0, 6.355, at, 0.132, 3, metal(0xa8afb1));
  }
  for (const x of [7.17, 11.65, 14.825]) {
    const y = at(x);
    g.box(alloy, x, y - 0.344, 0, 0.171, 0.242, 6.535);
    if (x > 8) for (const z of [-2.75, 2.48]) g.box(alloy, x, 3.72, z, 0.19, y - 4.04, 0.244);
  }
}

// Short staggered courses of split-face stone stop at each window reveal.
// A shallow projecting ridge on each course catches light from above.
function ashlar(g, l, r, y, h, z, rng) {
  const rows = Math.round(h / 0.198);
  for (let j = 0; j < rows; j++) {
    const b = y + (j * h) / rows,
      t = b + h / rows - 0.013;
    const n = Math.max(1, Math.ceil((r - l) / 0.86));
    for (let i = 0; i < n; i++) {
      const start = l + (i ? ((i - (j % 2) * 0.43) * (r - l)) / n : 0);
      const end = (i === n - 1 ? r : l + ((i + 1 - (j % 2) * 0.43) * (r - l)) / n) - 0.008;
      const m = tint(masonry, 0.924 + rng() * 0.164);
      const mid = mix(b, t, 0.36 + rng() * 0.32),
        depth = z + 0.025 + 0.035 * rng();
      const u = [start, mid, depth],
        v = [end, mid, depth];
      g.face(m, [start, b, z], [end, b, z], v, u);
      g.face(m, u, v, [end, t, z], [start, t, z]);
    }
  }
}

function streetWall(g, s) {
  const rng = random(411 + s);
  const pane = (i, j) => (j ? glass(0x95a6a6) : i % 2 ? C.teal : C.pane);
  const reveal = (a, b, w) => {
    const x = (s * (a + b)) / 2,
      l = x - w / 2,
      r = x + w / 2;
    bay(g, x, 0.1, 2.33, b - a, 2.83, w, 1.39, 0.998, tint(masonry, 0.76), {
      cols: w < 1 ? 1 : 2,
      rows: [0.72, 1],
      pane,
      frame: C.trim,
      inset: masonry,
      depth: 0.177,
      solid: true,
      bar: 0.048,
      stoneSill: C.grey,
    });
    ashlar(g, x - (b - a) / 2, l, 0.1, 2.83, 2.511, rng);
    ashlar(g, r, x + (b - a) / 2, 0.1, 2.83, 2.511, rng);
    ashlar(g, l, r, 0.1, 0.998, 2.511, rng);
    ashlar(g, l, r, 2.488, 0.442, 2.511, rng);
  };
  reveal(6.761, 9.62, 1.712);
  if (s < 0) {
    reveal(9.62, 14.94, 1.82);
    address(g, -7.08, 2.555, 2.586, '400');
    for (const x of [-10.58, -9.83]) {
      g.box(alloy, x, 1.96, 2.589, 0.676, 0.385, 0.045);
      for (const y of [2.08, 2.155, 2.23]) g.panel(C.ash, x, y, 2.616, 0.46, 0.017);
    }
  } else {
    for (let i = 0; i < 4; i++) reveal(9.62 + i * 1.33, 10.95 + i * 1.33, 0.626);
  }
}

function gatehouse(g, s) {
  const x = 10.85 * s;
  g.box(masonry, x, 0.05, -0.55, 8.18, 2.955, 5.75);
  g.box(C.foundation, x, 0.054, -0.536, 8.228, 0.228, 5.86);
  streetWall(g, s);
  g.frame(s * 6.756, -0.516, (s * Math.PI) / 2, () => {
    bay(g, 0, 0.1, 0, 5.82, 2.91, 4.94, 1.527, 0.93, masonry, {
      pane: C.teal,
      frame: C.trim,
      solid: true,
      cols: 5,
      depth: 0.142,
    });
  });
  // The east service wing backs onto Lawson. Only the western booth
  // has an exposed rear entrance on the avenue.
  if (s < 0)
    g.frame(x, -3.438, Math.PI, () => {
      entryGlass(g, -2.36, 0.095, 0, 1.63, 2.61, { frame: C.trim });
      lights(g, 1.61, 0.929, 0, 3.81, 1.71, { cols: 4, frame: C.trim, solid: true });
      g.box(C.grey, 1.61, 0.807, 0.118, 4.032, 0.132, 0.283);
      g.box(alloy, -2.36, 2.808, 0.49, 2.51, 0.125, 1.23);
      downlight(g, -2.36, 2.808, 0.76);
    });
  // Seamed fascia and two heights of open screening above the flat roof.
  g.box(graphite, x, 2.935, -0.363, 8.52, 0.734, 6.534);
  g.box(C.roof, x, 3.666, -0.363, 8.375, 0.074, 6.483);
  for (const z of [2.944, -3.663])
    for (let i = 0; i < 11; i++)
      g.box(tint(alloy, 0.967 + 0.024 * (i % 3)), x + (i - 5) * 0.776, 2.953, z, 0.764, 0.716, 0.088);
  for (const u of [-4.285, 4.285]) g.box(alloy, x + u, 2.953, -0.365, 0.084, 0.716, 6.643);
  louvres(g, x, -0.335, 8.284, 6.41, 3.775, 6, 0.174);
  louvres(g, s * 8.803, -0.335, 4.191, 6.41, 4.819, 4, 0.174);
  for (const u of [6.89, 8.81, 10.65, 12.72, 14.73])
    for (const z of [-3.286, 2.634]) g.box(graphite, s * u, 3.709, z, 0.094, u > 11 ? 1.055 : 1.795, 0.123);
  wicket(g, 6.068 * s, 1.35, 1.151);
  g.box(alloy, 6.064 * s, 2.744, 1.263, 1.448, 0.104, 2.468);
  downlight(g, 6.05 * s, 2.744, 1.34, 0.092);
}

function drive(g) {
  const white = 0xf1edde;
  g.flat(pigment(M.TILE, 0xa68f80), rect(-4.19, -7.56, 4.19, 2.15), 0.104);
  for (let i = -6; i <= 6; i++) {
    if (!i) continue;
    const x = Math.sign(i) * (Math.abs(i) - 0.5) * 0.66;
    g.flat(white, rect(x - 0.158, -4.95, x + 0.158, -3.24), 0.116);
  }
  for (const s of [-1, 1]) {
    const x = 3.36 * s;
    g.flat(white, rect(x - 0.043, -22, x + 0.043, -5.46), 0.114);
  }
  g.flat(white, rect(-0.058, -7.78, 0.058, 1.92), 0.117);
  for (let j = 0; j < 4; j++) g.flat(white, rect(-0.05, -11 - 3 * j, 0.05, -9.65 - 3 * j), 0.112);
  g.flat(
    white,
    [
      [1.81, 0.51],
      [1.99, 0.51],
      [1.99, -1.102],
      [2.235, -1.102],
      [1.9, -1.918],
      [1.565, -1.102],
      [1.81, -1.102],
    ],
    0.117,
  );
  g.flat(
    white,
    [
      [-1.72, -1.86],
      [-1.91, -1.86],
      [-1.91, -0.8],
      [-2.34, -0.464],
      [-2.48, -0.639],
      [-2.7, 0.157],
      [-1.97, -0.154],
      [-2.212, -0.313],
      [-1.72, -0.686],
    ],
    0.117,
  );
  threshold(g, 7.85, 2.106);
}

export function south(g, model) {
  for (const s of [-1, 1]) {
    tower(g, s);
    g.frame(0, 0, s < 0 ? Math.PI : 0, () => wave(g));
    gatehouse(g, s);
    barrier(g, model, s * 4.84, 0, 1.28, 3.76, 10.51);
    barrier(g, model, s * 6.05, 1.35, 1.21, 0.096, 2.6);
    barrier(g, model, s * 10.815, -0.45, 8.366, 5.96, 5.46);
  }
  openLeaves(g, model, 4.079, 1.47, 0.258, 4.289, 0.331);
  planters(g, model, southBeds);
  trafficSigns(g, 7.82, 3.416);
  drive(g);
}
