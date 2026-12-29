import { C, stone, glass, metal, tint } from './materials.js';
import { direction, dist, rect, transform } from './geo.js';
import { block, hip, railing, trim } from './architecture.js';
import { bay, lights, entryGlass, downlight } from './exterior.js';

const butter = stone(0xe7d3a4),
  coping = stone(0x918e81),
  pier = stone(0xbcbdb4);
const entrance = -169.12;
const apronLevel = 0.387,
  apronEdge = -165.53,
  apronHalf = 9.835;
const landing = 2.55,
  upper = 4.32;
const hall = [
  [-120.86, entrance],
  [-79.56, entrance],
  [-79.39, -179.06],
  [-79.58, -187.99],
  [-84.9, -188.12],
  [-84.42, -211.18],
  [-116.24, -210.97],
  [-116.41, -188.71],
  [-120.65, -188.7],
];

// Every junction is cut at the exact end of the treads. The same clear widths
// define the walking surface, the landing edges and the inside of the parapet.
const thickness = 0.28;
function flight(a, b, width, base, y, steps) {
  const run = dist(a, b),
    angle = direction(b, a) - Math.PI / 2;
  const toPlan = transform(...b, angle);
  const p = rect(-width / 2, 0, width / 2, run).map((pt) => toPlan(...pt));
  return { p, flight: [a, b], width, angle, run, base, y, steps, stairs: true };
}
const west = flight([-108.52, -158.14], [-102.66, -160.65], 1.86, 0.09, landing, 16);
const east = flight([-91.45, -158.23], [-97.34, -160.65], 1.86, 0.09, landing, 16);
const middle = flight([-100, -161.86], [-100, -165.55], 3.84, landing, upper, 11);
const flights = [west, east, middle];
const turn = [west.p[0], middle.p[3], middle.p[2], east.p[1], east.p[0], west.p[1]];
const balcony = rect(-109.03, entrance, -90.97, middle.p[0][1]);

// Directed wall paths, with the walking side on the inside of each bend.
const walls = [
  [
    [balcony[0], upper],
    [balcony[3], upper],
    [middle.p[0], upper],
    [middle.p[3], landing],
    [west.p[0], landing],
    [west.p[3], west.base],
  ],
  [
    [west.p[2], west.base],
    [west.p[1], landing],
    [east.p[0], landing],
    [east.p[3], east.base],
  ],
  [
    [east.p[2], east.base],
    [east.p[1], landing],
    [middle.p[2], landing],
    [middle.p[1], upper],
    [balcony[2], upper],
    [balcony[1], upper],
  ],
];
function section(path, i) {
  const [[x, z], y] = path[i];
  const normals = [Math.max(0, i - 1), Math.min(i, path.length - 2)].map((k) => {
    const a = path[k][0],
      b = path[k + 1][0],
      length = dist(a, b);
    return [(a[1] - b[1]) / length, (b[0] - a[0]) / length];
  });
  const [a, b] = normals;
  const dot = 1 + a[0] * b[0] + a[1] * b[1];
  // Intersect both parallel offsets at the corner; no overlapping box ends.
  const offset = (u) => [x + (u * (a[0] + b[0])) / dot, z + (u * (a[1] + b[1])) / dot];
  return {
    y,
    offset,
    at(u, h) {
      const [px, pz] = offset(u);
      return [px, y + h, pz];
    },
  };
}
const parapets = walls.map((path) => path.map((_, i) => section(path, i)));
function parapet(g, stations) {
  for (const [material, inner, outer, lo, hi] of [
    [butter, 0, 0.16, -thickness, 0.91],
    [0x66665f, -0.011, 0.169, 0.872, 0.912],
    [coping, -0.018, 0.178, 0.91, 0.977],
  ]) {
    const profile = stations.map(({ at }) => [at(inner, lo), at(outer, lo), at(outer, hi), at(inner, hi)]);
    for (let i = 1; i < profile.length; i++) {
      const a = profile[i - 1],
        b = profile[i];
      for (let j = 0; j < 4; j++) {
        const next = (j + 1) % 4;
        g.face(material, a[j], b[j], b[next], a[next]);
      }
    }
    g.face(material, ...profile[0]);
    g.face(material, ...profile.at(-1).slice().reverse());
  }
}
function stairs(g) {
  for (const {
    flight: [, b],
    angle,
    run,
    width,
    base,
    y,
    steps,
  } of flights) {
    g.frame(...b, angle, () => {
      const w = width / 2,
        step = run / steps,
        rise = (y - base) / steps;
      // Adjacent tread, non-slip strip, nosing and riser share edges.
      for (let i = 0; i < steps; i++) {
        const h = y - i * rise,
          front = (i + 1) * step;
        let back = i * step;
        for (const [z, m] of [
          [front - 0.101, i % 2 ? stone(0xc2bfb6) : stone(0xbdbab1)],
          [front - 0.089, 0x77766f],
          [front - 0.065, C.concrete],
          [front - 0.05, 0x797974],
          [front, C.lime],
        ]) {
          g.face(m, [-w, h, back], [-w, h, z], [w, h, z], [w, h, back]);
          back = z;
        }
        g.panel(pier, 0, h - rise, front, width, rise - 0.039);
        g.panel(C.lime, 0, h - 0.039, front, width, 0.039);
      }
      g.face(
        pier,
        [-w, y - thickness, 0],
        [w, y - thickness, 0],
        [w, base - thickness, run],
        [-w, base - thickness, run],
      );
    });
  }
  for (const [p, y] of [
    [turn, landing],
    [balcony, upper],
  ]) {
    g.flat(C.concrete, p, y);
    g.flat(pier, p, y - thickness, [], true);
  }
  for (const path of parapets) parapet(g, path);
  // The beams sit against the soffit, above the two paths to the ground floor.
  for (const s of [-1, 1]) {
    const x = -100 + s * 2.18;
    g.box(pier, x, 0, -160.66, 0.42, landing - thickness, 0.48);
    g.box(trimStone, x, 0.094, -160.66, 0.473, 0.39, 0.536);
    g.box(trimStone, x, 2.032, -160.66, 0.511, 0.231, 0.557);
    for (const dx of [2.32, 8.88]) {
      const u = -100 + s * dx;
      g.box(pier, u, 0, -165.96, 0.46, upper - thickness, 0.47);
      g.box(trimStone, u, apronLevel, -165.96, 0.491, 0.402, 0.521);
      g.box(trimStone, u, 3.58, -167.43, 0.471, 0.472, 3.389);
    }
    for (const dx of [4.01, 7.16]) {
      const u = -100 + s * dx;
      g.box(0x85847c, u, 3.973, -167.319, 0.378, 0.072, 1.283);
      g.box(C.lamp, u, 3.947, -167.319, 0.293, 0.069, 1.211);
    }
  }
  g.box(trimStone, -100, 2.077, -160.66, 4.62, 0.193, 0.447);
  g.box(trimStone, -100, 3.617, -165.935, 18.139, 0.424, 0.412);
  for (let i = -8; i <= 8; i++) g.box(0x918c80, -100 + 0.98 * i, 4.029, -167.53, 0.027, 0.013, 2.98);
}

const trimStone = stone(0xd6d5cb);
function cooler(g, x, y, z) {
  g.box(C.lime, x, y, z, 0.9, 0.715, 0.44);
  g.post(C.ash, x, y + 0.03, z, 0.28, 0.038, 16);
  for (let j = 0; j < 10; j++) g.box(0x727976, x - 0.28, y + 0.09 + j * 0.052, z + 0.228, 0.21, 0.017, 0.022);
  g.frame(x, z + 0.235, 0, () => {
    for (let j = 0; j < 16; j++) {
      const a = (j * Math.PI) / 8;
      g.beam(
        0x71797a,
        [0.11, y + 0.36, 0],
        [0.11 + 0.265 * Math.cos(a), y + 0.36 + 0.265 * Math.sin(a), 0],
        0.013,
      );
    }
  });
}
const sash = metal(0xe1e1d8),
  glassShade = glass(0x516873);
function lowerDoors(g, x, reverse) {
  // Four aluminium leaves. The outside pair opens towards the stone landing;
  // the recessed dark glass behind them marks the limit of the exterior model.
  const angle = reverse ? -1 : 1;
  g.box(0x393b39, x, 2.758, 0.045, 4.32, 0.842, 0.084);
  g.box(butter, x, 3.579, -0.676, 4.308, 6.846, 1.438);
  g.box(0x3d4240, x, 2.708, -0.658, 4.303, 0.091, 1.389);
  g.box(0x464640, x, 0.072, -0.635, 4.31, apronLevel - 0.072, 1.494);
  for (const u of [x - 1.21, x + 1.21]) {
    g.box(0x969990, u, 2.67, -0.719, 1.602, 0.042, 0.16);
    g.box(C.lamp, u, 2.657, -0.719, 1.442, 0.019, 0.106);
  }
  lights(g, x, apronLevel, -1.372, 4.293, 2.321, {
    pane: glass(0x253037),
    frame: 0x474a47,
    solid: true,
    cols: 4,
    rows: [0.793, 1],
  });
  lights(g, x, 2.728, 0.101, 4.288, 0.831, {
    frame: sash,
    pane: glassShade,
    cols: 4,
    rows: [1],
    solid: true,
  });
  const base = apronLevel + 0.02;
  for (const s of [-1, 1]) g.box(sash, x + s * 2.128, base, 0.164, 0.089, 2.34, 0.135);
  for (const s of [-1, 1]) {
    const open = s === angle;
    g.frame(x + s * 2.069, 0.151, open ? -s * 1.364 : 0, () => {
      lights(g, -s * 0.493, base, 0, 0.986, 2.323, {
        frame: sash,
        pane: C.curtain,
        cols: 1,
        rows: [1],
        bar: 0.074,
        solid: true,
      });
      const u = -0.876 * s;
      g.post(sash, u, 1.097, 0.181, 0.021, 0.938, 8);
      for (const y of [1.153, 1.962]) g.box(sash, u, y, 0.092, 0.042, 0.041, 0.176);
    });
    if (!open) {
      lights(g, x + s * 0.541, base, 0.158, 1.061, 2.319, {
        frame: sash,
        pane: C.curtain,
        cols: 1,
        rows: [1],
        bar: 0.065,
        solid: true,
      });
      g.post(sash, x + s * 0.129, 1.064, 0.328, 0.021, 0.907, 8);
      for (const y of [1.107, 1.938]) g.box(sash, x + s * 0.129, y, 0.25, 0.04, 0.04, 0.149);
    } else {
      // Hinged side light parked behind the open frame.
      g.frame(x + s * 2.024, 0.114, s * 1.46, () =>
        lights(g, -s * 0.498, base, 0, 0.997, 2.303, {
          frame: sash,
          pane: C.curtain,
          cols: 1,
          rows: [1],
          solid: true,
        }),
      );
      g.box(0x434d4b, x + s * 1.05, base, 0.133, 2.071, 0.042, 0.173);
    }
  }
  g.box(0x802837, x, apronLevel, 1.042, 4.227, 0.018, 1.242);
  g.box(0xab3744, x, apronLevel + 0.017, 1.042, 4.098, 0.009, 1.131);
}

function southFace(g) {
  const pitch = 4.56;
  for (let i = -4; i <= 4; i++) {
    const x = i * pitch;
    for (let j = 0; j < 2; j++) {
      const bottom = j * upper;
      if (Math.abs(i) === 1) {
        if (!j) lowerDoors(g, x, i === 1);
        else
          entryGlass(g, x, upper + 0.004, 0.101, 4.216, 3.054, {
            frame: sash,
            pairs: 2,
            handles: metal(0x999e9c),
            pane: glassShade,
            transom: 0.778,
          });
        continue;
      }
      const centre = i === 0;
      const y = bottom + (centre ? (j ? 0.114 : 0.426) : 0.969);
      const h = (j ? 7.497 : 3.575) - y;
      // The heavier uprights carry two narrow inner lights in each bay.
      bay(g, x, bottom + 0.055, 0.032, pitch, 3.659, 4.338, h, y - bottom - 0.055, butter, {
        pane: glassShade,
        frame: sash,
        depth: 0.212,
        bar: 0.069,
        stoneSill: false,
        solid: true,
        cols: 4,
        rows: centre ? [0.295, 0.748, 1] : [0.479, 0.793, 1],
        seed: i + j + 5,
      });
      if (!centre)
        for (const d of [-1.593, -0.529, 0.529, 1.593])
          g.box(sash, x + d, y + 0.043, 0.096, 0.047, h * 0.479 - 0.062, 0.068);
    }
    g.box(butter, x, 7.528, 0.192, pitch - 0.082, 2.85, 0.508);
    g.box(0xafa890, x, 7.481, 0.178, pitch - 0.029, 0.061, 0.542);
    g.box(butter, x, 3.601, 0.172, pitch - 0.112, Math.abs(i) < 2 ? 0.69 : 1.293, 0.416);
    if (Math.abs(i) === 1 || i === 0) {
      // Keep the plinth below the upper doorway and the central stair glazing.
      g.box(trimStone, x, 4.229, 0.217, pitch - 0.129, 0.077, 0.425);
    }
  }
  for (let j = -4.5; j <= 4.5; j++) {
    const u = j * pitch;
    g.box(pier, u, 0.116, 0.143, 0.219, 10.307, 0.399);
    g.box(trimStone, u, 4.36, 0.303, 0.111, 6.025, 0.11);
    g.box(0xaaa69c, u, 10.354, 0.19, 0.286, 0.153, 0.589);
  }
  for (const s of [-1, 1]) {
    g.box(C.concrete, s * 14.063, 0.087, 0.194, 12.964, 0.327, 0.304);
    g.post(0x95958c, s * 6.863, 0.286, 0.397, 0.07, 10.073, 8);
    for (let j = 1; j <= 4; j++) g.post(0x757973, s * 6.863, 2.378 * j, 0.397, 0.087, 0.063, 8);
    cooler(g, s * 9.94, 3.741, 0.488);
  }
  g.box(C.greyBlue, 0, 7.318, 1.872, 17.944, 0.261, 3.774);
  g.box(0xb7bdba, 0, 7.263, 3.703, 18.111, 0.357, 0.264);
  g.box(0x858a86, 0, 7.587, 1.904, 18.087, 0.059, 3.826);
  for (let i = -3; i <= 3; i++) downlight(g, i * 2.54, 7.317, 2.73, 0.142);
  railing(
    g,
    [
      [-20.47, 0],
      [20.47, 0],
    ],
    10.44,
    0.42,
    C.ash,
  );
}

function entranceStep(i) {
  const z = apronEdge + (2 - i) * 0.297;
  const y = 0.09 + ((i + 1) * (apronLevel - 0.09)) / 3;
  return { p: rect(-100 - apronHalf, entrance - 0.02, -100 + apronHalf, z), y };
}

export function dining(g) {
  // Two small entrance recesses end at the inner doors. Walking stops
  // at the original threshold, like the other non-enterable buildings.
  const front = [hall[0]];
  for (const s of [-1, 1]) {
    const x = -100.2 + s * 4.56;
    front.push(
      [x - 2.15, entrance],
      [x - 2.15, entrance - 1.405],
      [x + 2.15, entrance - 1.405],
      [x + 2.15, entrance],
    );
  }
  block(
    g,
    { p: [...front, ...hall.slice(1)] },
    {
      h: 10.42,
      wall: butter,
      style: 'school',
      doorSide: 'e',
      floors: 2,
      top: false,
      filter: (x, z) => z < entrance - 1.51,
    },
  );
  hip(g, -100.4, -197.2, 32.75, 28.65, 10.52, 3.73);
  trim(g, hall, 10.28, 0.19, 0.31, C.ivory);
  g.frame(-100.2, entrance, 0, () => southFace(g));
  stairs(g);
  // Shallow first-floor apron, paving joints and raised planter beds.
  for (let i = 0; i < 3; i++) {
    const { p, y } = entranceStep(i);
    g.prism(tint(coping, 1.12), p, y - 0.101, 0.101, [], trimStone);
    g.box(C.lime, -100, y - 0.034, p[2][1], apronHalf * 2, 0.034, 0.053);
  }
  for (let i = -8; i <= 8; i++) g.box(0xbebcb0, -100 + i * 1.179, apronLevel, -167.326, 0.012, 0.003, 3.487);
  for (const s of [-1, 1]) {
    const x = -100 + 15.6 * s;
    g.box(C.grey, x, 0.08, -163.78, 7.76, 0.34, 3.3);
    g.box(stone(0xdad9c8), x, 0.41, -163.78, 7.89, 0.068, 3.41);
    g.box(0x59773b, x, 0.47, -163.78, 7.62, 0.24, 3.13);
    for (let i = -3; i <= 3; i++) {
      g.ellipsoid(i % 2 ? 0x55793d : 0x426733, x + i, 0.78, -164, 0.83, i % 2 ? 0.48 : 0.65, 0.89, 10, 5);
      for (const dz of [0, 0.31])
        g.ellipsoid(i + dz > 0 ? 0xe8ba43 : 0xb9473b, x + i, 0.73, -162.83 - dz, 0.58, 0.16, 0.24, 7, 4);
    }
  }
}

export function diningAccess(model) {
  model.solid(hall);
  model.floors.push(
    ...[0, 1, 2].map(entranceStep),
    { p: balcony, y: upper, stairs: true, overhead: true },
    { p: turn, y: landing, stairs: true, overhead: true },
    west,
    east,
    { ...middle, overhead: true },
  );
  for (const s of [-1, 1]) {
    const x = -100 + 15.6 * s;
    const leaf = -100.2 + s * (4.56 + 1.974);
    model.solid(rect(leaf - 0.205, entrance, leaf + 0.171, entrance + 1.149), [], 2.764);
    model.solid(rect(x - 3.89, -165.46, x + 3.89, -162.08));
    for (const [offset, z, h] of [
      [2.18, -160.66, landing],
      [2.32, -165.96, upper],
      [8.88, -165.96, upper],
    ]) {
      const a = -100 + offset * s;
      model.solid(rect(a - 0.23, z - 0.24, a + 0.23, z + 0.24), [], h - thickness);
    }
  }
  for (const path of parapets) {
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1],
        b = path[i];
      // A short visitor clearance below an elevated rail keeps the underpass open.
      model.solid(
        [a.offset(0), b.offset(0), b.offset(0.16), a.offset(0.16)],
        [],
        Math.max(a.y, b.y) + 1,
        Math.min(a.y, b.y) - 1.98,
      );
    }
  }
}
