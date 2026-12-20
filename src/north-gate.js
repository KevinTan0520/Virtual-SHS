import { C, M, glass, metal, pigment, stone, tint } from './materials.js';
import { direction, dist, rect } from './geo.js';
import { inscription } from './architecture.js';
import { barrier, bay, downlight, entryGlass, lights, plan } from './exterior.js';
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

const bronze = metal(0x726051),
  redStone = stone(0xa96453);
const frame = metal(0x354348),
  blue = glass(0x48646e);
const wallX = -13.64,
  wallZ = 1.4,
  radius = 6.4,
  halfWall = 3.39,
  pierOffset = 3.65;
const rise = (u) => radius - Math.sqrt(radius * radius - u * u);
const pierZ = wallZ + rise(halfWall) - 0.235;
export const northBeds = [
  [wallX, wallZ + 0.058, 6.546, rise],
  [15.98, 1.724, 3.64],
];

function tower(g, s) {
  const x = 6.13;
  pier(g, x, 0, 1.58, 2.28, 7.465, 0.586, stone(0xc4a186));
  for (const y of [0.46, 1.94, 3.88]) g.box(graphite, 5.28, y - 0.09, s * 0.72, 0.25, 0.18, 0.15);
  for (const y of [4.34, 6.245]) louvres(g, x, 0, 1.986, 2.742, y, 5, 0.213, bronze);
  // A folded cap above the upper band and a much wider, curling blade below.
  const fold = (u) => 7.58 + Math.abs(u - x) * 0.324;
  for (const a of [x - 1.315, x]) roofBand(g, a, a + 1.315, 0, 3.072, fold, 0.162, 1, graphite);
  // The left wing meets the flat roof over the office. Only its leading
  // edge projects across the screen. The right wing is open on all sides.
  const curve = (u) => 5.68 + (s < 0 ? 0.74 : 1.376) * ((u - 4.36) / 4.93) ** 2;
  for (const z of [-1.76, 1.76]) {
    const flush = s < 0 && z > 0;
    roofBand(g, 4.36, flush ? 6.84 : 9.29, z, 0.204, curve, 0.205, 24, bronze);
    if (!flush) g.beam(graphite, [6.92, 7.122, z * 0.7], [8.26, curve(8.26), z * 0.96], 0.046, 8);
  }
  roofBand(g, 4.36, 6.832, 0, 3.319, curve, 0.16, 12, bronze);
  if (s < 0) {
    roofBand(g, 6.832, 9.29, -1.17, 0.982, curve, 0.117, 12, bronze);
    return;
  }
  for (let i = 0; i < 5; i++) {
    const r = 9.29 - 0.49 * i;
    roofBand(g, r - 0.298, r, 0, 3.319, curve, 0.115, 2, bronze);
  }
}

// A cylindrical wall recessed toward the campus in plan. The masonry,
// polished panels, cap and collision outline share the same arc.
function nameWall(g, model) {
  const band = (back, front, l = -halfWall, r = halfWall, steps = 35) => {
    const edge = Array.from({ length: steps + 1 }, (_, i) => {
      const u = l + ((r - l) * i) / steps;
      return [wallX + u, wallZ + rise(u)];
    });
    return [...edge.map(([x, z]) => [x, z + back]), ...edge.reverse().map(([x, z]) => [x, z + front])];
  };
  const core = band(-0.478, -0.021);
  g.prism(stone(0x48292a), core, 0.064, 3.334);
  g.prism(stone(0x704d44), band(-0.501, 0.046), 0.085, 0.464);
  for (let i = 0; i < 7; i++) {
    const u = halfWall * ((2 * i) / 7 - 1);
    const face = band(-0.032, 0, u + 0.005, u + (2 * halfWall) / 7 - 0.005, 5);
    g.prism(tint(stone(0x703e38), 1 + (i % 3) * 0.022), face, 0.551, 2.832);
  }
  g.prism(stone(0x60332e), band(-0.5, 0.023), 3.382, 0.09);
  g.prism(alloy, band(-0.549, 0.082), 3.472, 0.154, [], C.concrete);
  model.solid(plan(g, band(-0.5, 0.046)), [], 3.626);
  for (const s of [-1, 1]) {
    const x = wallX + s * pierOffset,
      top = s < 0 ? 4.12 : 3.944;
    g.box(redStone, x, 0.073, pierZ, 0.682, top, 0.721);
    g.box(stone(0x865345), x, 0.085, pierZ, 0.747, 0.343, 0.77);
    g.box(stone(0xbeaa93), x, top - 0.042, pierZ, 0.786, 0.129, 0.816);
    g.box(C.concrete, x, top + 0.087, pierZ, 0.916, 0.179, 0.909);
    g.box(alloy, x, top + 0.266, pierZ, 0.942, 0.046, 0.945);
    barrier(g, model, x, pierZ, 0.747, 0.77, top + 0.312);
  }
  // Spacing is measured along the arc. Each raised letter sits tangent to
  // the stone at its centre, with its sides let slightly into the surface.
  for (const [name, y] of [
    ['上海市上海中学', 2.645],
    ['上海中学国际部', 1.676],
  ]) {
    Array.from(name).forEach((ch, i) => {
      const angle = ((i - 3) * 0.851) / radius,
        u = radius * Math.sin(angle);
      g.frame(wallX + u, wallZ + rise(u), angle, () => {
        inscription(g, ch, 0.016, y - 0.032, 0.016, 0.681, false, 0x3b211f);
        inscription(g, ch, 0, y, -0.004, 0.681, false, metal(0xffd586), 1, 0.067);
      });
    });
  }
  address(g, wallX + pierOffset, 3.55, pierZ + 0.376, '989');
}

function office(g) {
  // Only the roof and its upper screen span the pedestrian passage.
  const x = -11.986;
  g.box(C.warm, wallX, 0.065, -1.186, 6.81, 4.895, 3.332);
  g.box(C.foundation, wallX, 0.067, -1.186, 6.908, 0.31, 3.441);
  bay(g, wallX, 0.1, 0.49, 6.81, 4.726, 5.889, 1.392, 3.166, C.warm, {
    cols: 4,
    rows: [0.76, 1],
    pane: C.teal,
    frame: C.trim,
    depth: 0.121,
    solid: true,
  });
  g.frame(wallX + 3.411, -1.21, -Math.PI / 2, () => {
    entryGlass(g, 0.573, 0.09, 0, 1.428, 2.719, { frame: C.trim });
    lights(g, -0.938, 0.982, 0, 1.032, 1.827, { frame: C.trim, solid: true });
    lights(g, 0, 3.39, 0, 2.885, 1.11, { cols: 3, frame: C.trim, solid: true });
  });
  g.frame(wallX, -2.864, Math.PI, () => {
    for (const u of [-1.67, 1.67])
      lights(g, u, 1.038, 0, 2.832, 2.55, { cols: 3, frame: C.trim, solid: true });
  });
  g.box(C.ash, x, 4.746, -1.122, 10.124, 0.209, 3.795);
  for (const z of [-2.31, 0.08]) downlight(g, -8.567, 4.746, z);
  louvres(g, x, -1.09, 10.18, 3.902, 4.959, 7, 0.172);
  for (const u of [-16.866, -14.39, -11.98, -9.62, -7.197])
    for (const z of [-2.824, 0.651]) {
      g.box(graphite, u, 4.859, z, 0.114, 1.744, 0.126);
      g.beam(bronze, [u, 5.947, z], [u, 6.66, z + Math.sign(z) * 0.56], 0.062, 4);
    }
  g.box(metal(0x9d8b74), x - 0.23, 6.465, -0.857, 10.32, 0.304, 4.712);
  g.box(C.roof, x - 0.23, 6.769, -0.857, 10.16, 0.063, 4.581);
  for (const z of [-3.219, 1.502]) g.box(bronze, x - 0.23, 6.59, z, 10.33, 0.162, 0.043);
}

// Framed side lights wrap round a dark metal booth. Glazing and louvers
// sit outside the backing so both street and campus faces remain legible.
function booth(g, x, z, w, d) {
  g.frame(x, z, 0, () => {
    g.box(frame, 0, 0.092, 0, w, 2.949, d);
    g.box(graphite, 0, 0.086, 0, w + 0.084, 0.169, d + 0.072);
    for (const s of [-1, 1]) {
      g.frame(0, (d * s) / 2, s > 0 ? 0 : Math.PI, () => {
        lights(g, 0, 1.075, 0, w - 0.226, 1.673, {
          cols: Math.round(w / 0.984),
          pane: blue,
          frame,
          bar: 0.061,
          solid: true,
        });
        g.box(alloy, 0, 1.002, 0.066, w - 0.226, 0.068, 0.174);
        downlight(g, 0, 2.966, 0.173, 0.08);
      });
      g.frame((w * s) / 2, 0, (-s * Math.PI) / 2, () => {
        if (x * s < 0) {
          entryGlass(g, 0, 0.101, 0, Math.min(1.61, d - 0.19), 2.644, { pane: blue, frame });
          if (d > 3)
            for (const u of [-1, 1])
              lights(g, u * 1.376, 1.085, 0, 0.984, 1.656, { cols: 1, pane: blue, frame });
        } else lights(g, 0, 1.083, 0, d - 0.2, 1.667, { cols: 2, pane: blue, frame });
      });
      for (const u of [-1, 1])
        g.box(graphite, s * (w / 2 - 0.021), 0.193, u * (d / 2 - 0.02), 0.123, 2.89, 0.126);
    }
    for (let j = 0; j < 7; j++)
      g.box(metal(0x536066), 0, 0.302 + j * 0.094, d / 2 + 0.029, w - 0.183, 0.049, 0.067);
    g.box(graphite, 0, 2.967, 0, w + 0.424, 0.319, d + 0.562);
    louvres(g, 0, 0, w + 0.466, d + 0.601, 3.002, 3, 0.123, metal(0x657174));
    g.box(alloy, 0, 3.304, 0, w + 0.472, 0.062, d + 0.612);
  });
}

function returnWall(g, model) {
  // Close the notch where the campus boundary turns away from Baise Road.
  const path = [
    [13.92, 1.48],
    [17.69, 1.48],
    [17.69, -4.285],
    [6.33, -4.285],
    [4.14, -14.96],
    [6.605, -16.323],
  ];
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i],
      w = dist(a, b),
      n = Math.ceil(w / 4.86);
    g.frame(...a, direction(a, b), () => {
      const h = i > 3 ? 2.29 : 2.766;
      g.box(stone(0xe1c7a2), w / 2, 0.012, 0, w, h, 0.325);
      g.box(C.foundation, w / 2, 0.067, 0, w, 0.246, 0.387);
      g.box(C.concrete, w / 2, h, 0, w, 0.118, 0.429);
      barrier(g, model, w / 2, 0, w, 0.366, h + 0.157);
      for (let j = 0; j < n; j++) {
        const x = (w * j) / n;
        g.box(redStone, x, 0.041, 0, 0.456, h + 0.084, 0.443);
        g.box(C.concrete, x, h + 0.125, 0, 0.54, 0.125, 0.551);
      }
    });
  }
}

function pedestrianGate(g, model) {
  const left = wallX + pierOffset + 0.39,
    right = -7.836;
  const mid = (left + right) / 2,
    width = right - left;
  const paving = rect(left, -4.33, right, 3.42);
  g.flat(pigment(M.TILE, 0xc5a991), paving, 0.103);
  model.floors.push({ p: plan(g, paving), y: 0.103 });
  for (const u of [left, right]) g.box(C.foundation, u, 0.091, -0.455, 0.08, 0.016, 7.75);
  g.box(graphite, right, 0.09, pierZ, 0.118, 2.707, 0.149);
  g.box(graphite, mid, 2.783, pierZ, width + 0.24, 0.132, 1.426);
  g.box(alloy, mid, 2.915, pierZ, width + 0.255, 0.053, 1.476);
  downlight(g, mid, 2.783, pierZ, 0.084);
  barrier(g, model, right, pierZ, 0.118, 0.149, 2.8);
  // Fold the pedestrian leaf against the wall-side jamb. Its collision
  // footprint follows the open leaf, leaving the route to the avenue clear.
  const length = width - 0.151;
  for (const y of [0.426, 1.973]) g.box(graphite, left - 0.01, y, pierZ, 0.174, 0.083, 0.114);
  g.frame(left + 0.061, pierZ, -Math.PI / 2 + 0.076, () => {
    wicket(g, length / 2, 0, length);
    for (const y of [0.39, 1.93]) g.post(graphite, 0, y, 0, 0.054, 0.17, 8);
    barrier(g, model, length / 2, 0, length + 0.058, 0.092, 2.59);
  });
}

export function north(g, model) {
  for (const s of [-1, 1]) {
    g.frame(0, 0, s < 0 ? Math.PI : 0, () => tower(g, s));
    barrier(g, model, s * 6.13, 0, 1.58, 2.28, 7.99);
  }
  office(g);
  nameWall(g, model);
  booth(g, -6.767, 2.332, 1.998, 1.993);
  booth(g, 11.822, -0.969, 4.238, 4.348);
  pedestrianGate(g, model);
  // Solid continuation of the perimeter on the right of the main opening.
  g.box(stone(0xe1c7a2), 8.298, 0.065, 0.923, 2.84, 2.727, 0.344);
  g.box(C.foundation, 8.298, 0.067, 0.923, 2.84, 0.246, 0.392);
  g.box(C.concrete, 8.298, 2.792, 0.923, 2.84, 0.118, 0.437);
  for (const [x, z, w, d, h] of [
    [wallX, -1.173, 6.938, 3.53, 6.83],
    [-6.767, 2.332, 2.08, 2.14, 3.37],
    [11.822, -0.969, 4.34, 4.47, 3.37],
    [8.298, 0.923, 2.84, 0.392, 2.91],
  ])
    barrier(g, model, x, z, w, d, h);
  trafficSigns(g, 6.18, 1.448);
  returnWall(g, model);
  openLeaves(g, model, 5.219, 0.72, 0.328, 4.217, 0.385);
  planters(g, model, northBeds);
  g.flat(
    pigment(M.TILE, 0x937e71),
    [
      [-5.356, 1.747],
      [-5.356, -5.1],
      [-4.198, -12.606],
      [3.29, -12.606],
      [5.32, -4.86],
      [5.32, 1.747],
    ],
    0.102,
  );
  g.strip(
    0xe2b959,
    [
      [0.108, 1.53],
      [-0.52, -6.626],
      [-1.295, -12.566],
    ],
    0.113,
    0.098,
  );
  threshold(g, 9.883, 1.726);
}
