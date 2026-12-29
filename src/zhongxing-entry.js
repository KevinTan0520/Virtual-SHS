// The north entrance canopy spans the recess between the classroom buildings.
// Plan coordinates shared with zhongxing.js. East is +x and south is +z.
import { rect } from './geo.js';
import { C, glass, metal, stone, tint, M, pigment } from './materials.js';
import { barrier, downlight, entryGlass, landing, lights, plan, stoop } from './exterior.js';
import { balustrade, guardLine } from './west-detail.js';

const chalk = stone(0xe7e7df),
  fascia = stone(0xdedfdc),
  jamb = metal(0x283235);
const paving = stone(0xb8bab9),
  trim = metal(0x8a8e8c),
  hedge = pigment(M.HEDGE, 0x586848);
const floor = 0.549,
  soffit = 4.413;
// The ramp, entrance slab and L-shaped stairs share the same edges.
const rampEnd = 11.42,
  porchFront = -32.543,
  vestibule = -30.498,
  porchEast = 24.3,
  stairEdge = 24.896,
  returnEnd = -22.589;

function planter(g, model, x, z, w, d, base, tall = 0.404) {
  const edge = tall > 0.5 ? paving : 0x493b35;
  g.box(edge, x, base, z, w, tall, d);
  g.box(tint(edge, 1.18), x, base + tall - 0.04, z, w + 0.051, 0.055, d + 0.051);
  const n = Math.max(1, Math.round(w / 0.74));
  for (let i = 0; i < n; i++)
    g.box(
      tint(hedge, 0.932 + (i % 3) * 0.071),
      x + (i - (n - 1) / 2) * ((w - 0.086) / n),
      base + tall,
      z,
      (w - 0.086) / n,
      0.207 + 0.032 * ((3 * i) % 5),
      d - 0.093,
    );
  barrier(g, model, x, z, w, d, base + tall + 0.386);
}

// Four triangular voids, not a glass decal. The space between them forms
// two continuous diagonal roof beams and a common node at the crossing.
function skylight() {
  const x = 15.12,
    z = -25.639,
    a = 6.683,
    b = 3.935;
  const dx = 0.475,
    dz = (dx * b) / a;
  const holes = [];
  for (const s of [-1, 1]) {
    holes.push([
      [x - a + dx, z + s * b],
      [x + a - dx, z + s * b],
      [x, z + s * dz],
    ]);
    holes.push([
      [x + s * a, z - b + dz],
      [x + s * a, z + b - dz],
      [x + s * dx, z],
    ]);
  }
  return holes;
}

function canopy(g, model) {
  const outline = [
    [-10.05, -32.79],
    [25.063, -32.79],
    [25.063, -19.17],
    [16.415, -19.17],
    [16.415, -21.319],
    [6.875, -21.319],
    [6.875, -30.48],
    [-10.05, -30.48],
  ];
  const holes = skylight();
  g.prism(fascia, outline, soffit, 0.926, holes, stone(0xb1b6aa));
  g.line(trim, outline, soffit + 0.915, 0.103, 0.084, true, 0.105);
  for (const tri of holes) g.line(chalk, tri, soffit + 0.916, 0.076, 0.066, true, 0.09);
  for (const z of [-31.895, -20.23])
    for (let i = z > -21 ? 4 : 0; i < 8; i++) downlight(g, 7.69 + 2.344 * i, soffit, z);
  for (const x of [7.498, 23.571]) for (let i = 0; i < 4; i++) downlight(g, x, soffit, -29.49 + i * 2.558);
  for (let j = 0; j < 7; j++) downlight(g, -8.929 + j * 2.313, soffit, -31.713);

  for (const [x, z, dx, dz, base] of [
    [23.916, -31.565, -0.92, 0.756, floor],
    [23.718, -22.487, -0.793, 0.687, 1.46],
    [19.348, -22.365, 0.578, 0.117, 1.46],
    [8.69, -31.005, -0.836, 0.771, floor],
    [7.934, -21.128, 0.312, 0.19, floor],
    [23.951, -23.719, -0.261, 0.126, floor],
  ]) {
    g.beam(chalk, [x, base, z], [x + dx, soffit, z + dz], 0.214, 14);
    barrier(g, model, x + dx * 0.28, z + dz * 0.28, 0.564 + Math.abs(dx) * 0.33, 0.566 + Math.abs(dz) * 0.33);
  }
}

function entrance(g, model) {
  // The transparent corner is set into a dark vestibule, not a continuation
  // of the pale masonry above. The two visible elevations meet at a post.
  g.frame(6.87, -25.003, -Math.PI / 2, () => {
    g.box(0x343f43, 0, floor, 0.032, 11.011, soffit - floor, 0.102);
    for (const [x, w, n] of [
      [-3.733, 3.568, 3],
      [4.25, 2.547, 2],
    ])
      lights(g, x, floor, 0.102, w, soffit - floor, {
        cols: n,
        rows: [0.793, 1],
        solid: true,
        bar: 0.094,
        pane: C.teal,
        frame: jamb,
      });
    entryGlass(g, 0.508, floor, 0.123, 4.914, 3.819, {
      frame: jamb,
      transom: 0.792,
      pairs: 2,
      sidelights: 0.512,
      pane: glass(0x335058),
    });
    for (const x of [-1.949, 2.971]) g.box(jamb, x, floor, 0.191, 0.158, 3.805, 0.219);
    barrier(g, model, 0, 0.133, 11.08, 0.392);
  });
  g.frame(-1.63, -30.5, Math.PI, () => {
    g.box(0x343f43, 0, 0.066, 0.018, 17.048, soffit - 0.066, 0.082);
    lights(g, 0, 0.332, 0.064, 17.136, 4.065, {
      cols: 13,
      rows: [0.794, 1],
      solid: true,
      bar: 0.092,
      pane: glass(0x3d595f),
      frame: jamb,
    });
    g.box(jamb, -8.574, 0.149, 0.102, 0.159, 4.263, 0.164);
    barrier(g, model, 0, 0.107, 17.14, 0.244);
  });
  for (let j = 0; j < 9; j++) planter(g, model, -8.719 + j * 1.462, -31.087, 1.433, 0.557, 0.08);
  // A longitudinal run beside the arrival steps. Its surface and the
  // height calculation for pedestrians use exactly the same two endpoints.
  const l = 5.144,
    r = rampEnd,
    a = porchFront,
    b = -30.532;
  const points = [
    [l, 0.091, a],
    [l, 0.091, b],
    [r, floor, b],
    [r, floor, a],
  ];
  g.face(paving, ...points);
  g.face(fascia, [l, 0.06, a], points[0], points[3], [r, 0.06, a]);
  g.face(fascia, [r, 0.06, b], points[2], points[1], [l, 0.06, b]);
  const p = plan(g, rect(l, a, r, b));
  model.floors.push({ p, flight: [p[0], p[1]], base: 0.091, y: floor });
  for (const z of [a, b]) {
    balustrade(g, [l, z], [r, z], 0.091, floor);
    barrier(g, model, (l + r) / 2, z, r - l, 0.068, 1.773);
  }
  guardLine(
    g,
    [
      [r, a],
      [15.56, a],
    ],
    floor,
  );
  barrier(g, model, (r + 15.56) / 2, a, 15.56 - r, 0.072, 1.832);
  planter(g, model, 10.42, -32.817, 10.063, 0.501, 0.084);
}

function stairs(g, model) {
  // The top tread, ramp landing and covered lobby form a single slab.
  // Drawing the same outline we walk on avoids seams at the two returns.
  const outline = [
    [6.87, vestibule],
    [rampEnd, vestibule],
    [rampEnd, porchFront],
    [stairEdge, porchFront],
    [stairEdge, returnEnd],
    [porchEast, returnEnd],
    [porchEast, -19.508],
    [6.87, -19.508],
  ];
  g.prism(tint(paving, 0.84), outline, 0.045, floor - 0.045, [], paving);
  model.floors.push({ p: plan(g, outline), y: floor });
  for (let j = 1; j <= 2; j++) {
    const x = stairEdge + j * 0.339,
      z = porchFront - j * 0.339,
      y = floor - j * 0.154;
    const p = [
      [15.668, z],
      [x, z],
      [x, returnEnd],
      [porchEast, returnEnd],
      [porchEast, vestibule],
      [15.668, vestibule],
    ];
    g.prism(tint(paving, 0.78), p, y - 0.154, 0.154, [], paving);
    model.floors.push({ p: plan(g, p), y });
  }
  for (let j = 0; j < 5; j++) g.box(0x969c9a, 15.696, floor - 0.007, -29.657 + j * 1.41, 16.99, 0.012, 0.018);

  const upper = 1.31;
  g.frame(14.427, -19.22, Math.PI, () =>
    stoop(g, model, 8.681, 0.006, 2.808, upper, 5, 0.322, false, paving, floor),
  );
  landing(g, model, 21.514, -20.959, 5.493, 3.133, upper, paving);
  g.frame(24.218, -21.067, -Math.PI / 2, () => stoop(g, model, 3.112, 0.002, 0.467, upper, 8, 0.306));
  planter(g, model, 21.546, -22.56, 5.556, 0.823, floor, 0.936);
  // Side door, handrail and the return of the lake wing.
  g.frame(20.641, -19.21, Math.PI, () => {
    entryGlass(g, 0, upper, 0.224, 1.884, 2.884, { frame: jamb });
    g.box(0xa68150, 1.173, 2.66, 0.196, 0.198, 0.272, 0.069);
    barrier(g, model, 0, 0.221, 2.05, 0.401);
  });
  balustrade(g, [10.18, -23.343], [10.18, -22.009], floor, upper);
  guardLine(
    g,
    [
      [10.18, -22.009],
      [10.18, -21.332],
    ],
    upper,
  );
  barrier(g, model, 10.18, -22.34, 0.11, 2.023, 2.493);
  returnFlight(g, model, upper);
}

// The flight behind the lower stairs turns west along the blue wall (S091).
// Its high end passes through the notch between canopy and classroom wing.
function returnFlight(g, model, base) {
  const start = 17.72,
    end = 11.51,
    north = -21.218,
    south = -19.417;
  const level = 4.429,
    steps = 19,
    run = (start - end) / steps;
  const z = (north + south) / 2;
  for (let i = 0; i < steps; i++) {
    const x = start - (i + 0.5) * run,
      y = base + ((i + 1) * (level - base)) / steps;
    g.box(paving, x, base - 0.011, z, run, y - base - 0.024, south - north);
    g.box(tint(paving, 1.151), x, y - 0.035, z, run, 0.035, south - north);
  }
  const p = plan(g, rect(start, north, end, south));
  model.floors.push({ p, base, y: level, steps, stairs: true, flight: [p[0], p[1]] });
  g.box(paving, (start + end) / 2, base - 0.047, z, start - end, 0.068, south - north + 0.131);
  landing(g, model, (end + 6.87) / 2, z, end - 6.87, south - north, level, paving);
  balustrade(g, [start, north], [end, north], base + 0.064, level + 0.064);
  balustrade(g, [end, north], [6.998, north], level + 0.064);
  barrier(g, model, (start + 6.87) / 2, north, start - 6.87, 0.125, level + 1.15);
  g.beam(trim, [start, base + 0.947, south], [end, level + 0.947, south], 0.041, 7);
  g.frame(6.87, z, -Math.PI / 2, () => {
    entryGlass(g, 0, level, 0.344, 1.557, 3.305, { frame: jamb, pane: C.teal });
    barrier(g, model, 0, 0.315, 1.753, 0.431);
  });
}

export function zhongxingEntry(g, model) {
  canopy(g, model);
  entrance(g, model);
  stairs(g, model);
}

export function southStair(g, model) {
  // The small glass cover beside the south steps is visible from the stone bridge (S089).
  g.frame(13.085, 23.044, 0, () => {
    const level = 0.924;
    entryGlass(g, 0, level, 0.213, 1.885, 2.693, { frame: jamb });
    barrier(g, model, 0, 0.203, 1.986, 0.4);
    stoop(g, model, 5.324, 0, 1.561, level, 6, 0.318, false, paving);
    for (const s of [-1, 1]) {
      const x = s * 2.569;
      guardLine(
        g,
        [
          [x, 0.22],
          [x, 1.563],
        ],
        level,
      );
      balustrade(g, [x, 1.563], [x, 3.33], level, 0.086);
      barrier(g, model, x, 1.743, 0.081, 3.186, 2.14);
    }
  });
  g.frame(20.035, 23.4, 0, () => {
    g.box(fascia, 0, 0.05, 1.236, 5.451, 0.792, 2.454);
    g.box(0x383c3e, 0, 0.849, 1.259, 5.399, 0.016, 2.347);
    for (let j = 0; j < 6; j++) {
      const x = j * 1.075 - 2.6875;
      g.box(trim, x, 0.85, 2.404, 0.065, 1.914, 0.069);
      g.beam(trim, [x, 2.764, 2.404], [x, 1.875, 0.069], 0.043, 5);
      if (j < 5) {
        g.panel(C.curtain, x + 0.538, 0.85, 2.407, 1.071, 1.904);
        g.face(
          C.curtain,
          [x, 2.764, 2.404],
          [x + 1.075, 2.764, 2.404],
          [x + 1.075, 1.875, 0.069],
          [x, 1.875, 0.069],
        );
      } else {
        g.face(C.curtain, [x, 0.843, 2.404], [x, 0.843, 0.069], [x, 1.875, 0.069], [x, 2.764, 2.404]);
      }
    }
    g.box(trim, 0, 2.724, 2.404, 5.565, 0.089, 0.136);
    barrier(g, model, 0, 1.244, 5.469, 2.494);
  });
}
