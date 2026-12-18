import { C, stone, glass } from './materials.js';
import { direction, dist, rect, transform } from './geo.js';
import { windowBay, door, block, hip, inscription, railing, trim } from './architecture.js';

const butter = stone(0xe7d3a4),
  coping = stone(0x918e81),
  pier = stone(0xbcbdb4);
const entrance = -169.12;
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
          [front - 0.062, C.concrete],
          [front - 0.041, 0x817c71],
          [front, C.ivory],
        ]) {
          g.face(m, [-w, h, back], [-w, h, z], [w, h, z], [w, h, back]);
          back = z;
        }
        g.panel(pier, 0, h - rise, front, width, rise);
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
  for (const s of [-1, 1]) {
    g.box(pier, -100 + s * 2.18, 0, -160.66, 0.42, landing - thickness, 0.48);
    for (const x of [2.32, 8.88]) g.box(pier, -100 + s * x, 0, -165.96, 0.46, upper - thickness, 0.47);
  }
}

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
export function dining(g) {
  block(
    g,
    { p: hall },
    {
      h: 10.42,
      wall: butter,
      style: 'school',
      doorSide: 'e',
      floors: 2,
      top: false,
      filter: (x, z) => z < entrance - 0.1,
    },
  );
  hip(g, -100.4, -197.2, 32.75, 28.65, 10.52, 3.73);
  trim(g, hall, 10.28, 0.19, 0.31, C.ivory);
  g.frame(-100.2, entrance, 0, () => {
    const pitch = 4.56;
    for (let i = -4; i <= 4; i++) {
      const x = i * pitch;
      for (let j = 0; j <= 1; j++) {
        const y = j * 4.04;
        if (Math.abs(i) === 1) {
          door(g, x, y + 0.29, 0.06, 4, 3.23, C.trim, 4);
        } else {
          windowBay(g, x, y + (i === 0 ? 0.37 : 1.13), 0.055, 4.18, i === 0 ? 3.2 : 2.44, {
            glass: glass(i % 2 ? 0x496264 : 0x527079),
            frame: C.trim,
            bars: 4,
            transom: 0.52,
            sill: false,
            thick: 0.079,
          });
          g.panel(C.trim, x, y + 2.96, 0.135, 4.17, 0.064);
          if (i !== 0) for (const s of [-1, 1]) g.panel(C.trim, x + s * 1.57, y + 1.15, 0.134, 0.053, 1.2);
        }
      }
      g.box(butter, x, 7.63, 0.132, 4.35, 2.74, 0.41);
      g.box(coping, x, 7.58, 0.131, 4.36, 0.069, 0.435);
      g.box(butter, x, 3.61, 0.08, 4.33, 0.71, 0.25);
    }
    for (let j = -4.5; j <= 4.5; j++) g.box(pier, j * pitch, 0.18, 0.113, 0.24, 10.23, 0.31);
    g.box(C.concrete, 0, 0.08, 0.17, 41.27, 0.27, 0.44);
    g.box(C.greyBlue, 0, 7.52, 1.38, 14, 0.26, 2.77);
    for (let j = -1; j <= 1; j++) g.post(C.lamp, j * 4.6, 7.48, 2, 0.135, 0.065, 10);
    inscription(g, '本部食堂', 0, 8.94, 0.39, 0.78, false, C.bronze, 1.54);
    for (const s of [-1, 1]) {
      g.post(C.ash, s * 7.05, 0.11, 0.32, 0.073, 9.96);
      cooler(g, s * 9.95, 3.76, 0.33);
    }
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
  });
  stairs(g);
  // Shallow first-floor apron, paving joints and raised planter beds.
  g.box(C.path, -100, 0.077, -167.35, 19.65, 0.21, 3.68);
  for (let i = 0; i < 2; i++)
    g.box(C.concrete, -100, 0.071, -165.16 - i * 0.26, 19.68, 0.093 + i * 0.092, 0.27);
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
    { p: rect(-109.83, -169.14, -90.17, -165), y: 0.29 },
    { p: balcony, y: upper, stairs: true },
    { p: turn, y: landing, stairs: true },
    ...flights,
  );
  for (const s of [-1, 1]) {
    const x = -100 + 15.6 * s;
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
