// The two surveyed ends and the tangent at the east end fix the radius.
// s follows the outer face from east to west. Inward offsets share the
// same angles, so the jambs are radial and the voids have actual reveals.
import { C, stone, metal, tint } from './materials.js';
import { rect } from './geo.js';
import { downlight, entryGlass, lights } from './exterior.js';
import { link } from './west-plan.js';

const x = -269.31,
  z = -61.54;
const dx = 292.08 + x,
  dz = 93.16 + z;
const radius = (dx * dx + dz * dz) / (2 * dx);
const end = radius * Math.atan2(dz, radius - dx);
const reveal = 0.46,
  band = 4.42,
  crown = 10.26;
const pitch = 1.92,
  opening = 1.29,
  start = 13.47;
const cement = stone(0xd7d5cd),
  cap = metal(0xb9bcb9),
  dark = metal(0x555957);

export function arcPoint(s, depth = 0) {
  const a = s / radius;
  return [x - radius + (radius - depth) * Math.cos(a), z - (radius - depth) * Math.sin(a)];
}

function curve(a, b, d) {
  const n = Math.ceil(Math.abs(b - a) / 1.38);
  return Array.from({ length: n + 1 }, (_, i) => arcPoint(a + ((b - a) * i) / n, d));
}
function strip(a, b, front, back) {
  return [...curve(a, b, front), ...curve(b, a, back)];
}
function frameAt(g, s, depth, draw) {
  g.frame(...arcPoint(s, depth), -Math.PI / 2 - s / radius, draw);
}

// One through-opening per cell. Stone continues around the corners, but
// neither roof nor a backing wall closes the open-air upper gallery.
function revealFaces(g, u, y, wall) {
  const low = y + 0.012,
    high = y + opening - 0.012;
  const left = u + 0.012,
    right = u + opening - 0.012;
  const field = strip(left, right, 0, reveal);
  g.flat(tint(wall, 0.911), field, low);
  g.flat(tint(wall, 0.646), field, high, [], true);
  for (const s of [left, right]) {
    const point = (d, h) => {
      const [x, z] = arcPoint(s, d);
      return [x, h, z];
    };
    const p = [point(0, low), point(0, high), point(reveal, high), point(reveal, low)];
    g.face(tint(wall, 0.743), ...(s === left ? p.reverse() : p));
  }
}

function piercedWall(g, wall, accent) {
  const fill = (a, b, y, top) => g.prism(wall, strip(a, b, 0, reveal), y, top - y);
  const last = start + 10 * pitch + opening;
  fill(0, start, band, crown);
  for (let i = 0; i < 11; i++) {
    const u = start + i * pitch;
    if (i) fill(u - pitch + opening, u, band, crown);
    for (const k of [0, 1, 2]) {
      revealFaces(g, u, band + k * 1.75, wall);
      const low = band + k * 1.75 + opening;
      fill(u, u + opening, low, k === 2 ? crown : band + (k + 1) * 1.75);
    }
  }
  fill(last, end, band, crown);
  g.prism(cap, strip(0, end, -0.052, reveal + 0.046), crown, 0.12);
  for (const i of [0, end - 0.43]) {
    g.prism(accent, strip(i, i + 0.43, -0.065, reveal + 0.09), 0.08, crown + 0.04);
  }
}

// A splayed recess opens under the heavy sill. Each step and its collision
// surface follow the same curved edge. The railing is set inside the wall.
function lowerEntry(g, model) {
  const a = 25.92,
    b = 33.64;
  const y = 0.66;
  const approach = [
    ...curve(14.19, 37.7, 0.233),
    [-290.58, -95.92],
    [-272.15, -95.72],
    [-269.66, -91.42],
    [-270.21, -83.37],
  ];
  g.flat(C.path, approach, 0.089);
  model.floors.push({ p: approach, y: 0.089 });
  for (let i = 1; i <= 4; i++) {
    const depth = 0.25 + (i - 1) * 0.36;
    const p = strip(a, b, depth, 4.68);
    const top = 0.09 + (i * (y - 0.09)) / 4;
    g.prism(cement, p, top - 0.15, 0.15, [], C.lime);
    g.prism(0x9c9c94, strip(a, b, depth - 0.016, depth + 0.036), top - 0.038, 0.04);
    model.floors.push({ p, y: top });
  }
  for (const s of [a + 0.34, b - 0.34]) {
    const pt = (d, h) => {
      const [x, z] = arcPoint(s, d);
      return [x, h, z];
    };
    for (const [d, h] of [
      [0.32, 0.23],
      [1.5, y],
      [2.87, y],
    ]) {
      const [x, z] = arcPoint(s, d);
      g.post(dark, x, h, z, 0.034, 0.91, 7);
    }
    g.beam(dark, pt(0.32, 1.14), pt(1.5, 1.57), 0.042, 8);
    g.beam(dark, pt(1.5, 1.57), pt(2.87, 1.57), 0.042, 8);
    model.solid(strip(s - 0.045, s + 0.045, 0.3, 2.88));
  }
  frameAt(g, (a + b) / 2, 4.49, () => {
    entryGlass(g, 0, y, 0, 3.24, 2.76, { frame: dark, pairs: 2, pane: C.deep });
    for (const s of [-1, 1]) {
      lights(g, s * 2.27, 1.34, 0, 0.95, 1.99, { frame: dark, pane: C.teal, cols: 2 });
      downlight(g, 1.86 * s, 3.91, 2.31);
    }
  });
  return [...curve(0, a, 0), ...curve(a, b, 4.68), ...curve(b, end, 0)];
}

export function courtWing(g, model, wall, accent) {
  const heel = [
    [-300.19, -78.96],
    [-301.31, -76.88],
    [-276.18, -76.88],
    [-276.18, z],
  ];
  const lower = [...lowerEntry(g, model), ...heel];
  g.prism(wall, lower, 0.03, 3.88);
  model.solid(lower);
  g.prism(cement, [...curve(0, end, -0.084), ...heel], 3.91, band - 3.91, [], 0xb4b1a8);
  g.prism(0x827970, strip(0, end, -0.095, 0.05), 3.89, 0.058);
  for (const [a, b] of [
    [0, 25.92],
    [33.64, end],
  ]) {
    g.prism(0x827773, strip(a, b, -0.052, 0.05), 0.06, 0.24);
    g.prism(accent, strip(a, b, -0.046, 0.02), 0.3, 0.17);
    g.prism(0xbcb2a7, strip(a, b, -0.019, 0.01), 2.28, 0.032);
  }
  piercedWall(g, wall, accent);
  // Shallow return volumes and a low metal guard, set back from the screen.
  const east = [...curve(0, 10.5, 0.44), [-276.17, -70.79], [-276.17, z]];
  const west = [arcPoint(end, 0.39), arcPoint(37.3, 0.43), [-289.04, -77.1], [-301.2, -77.1]];
  for (const p of [east, west]) g.prism(wall, p, band, 4.66, [], 0x66686b);
  for (const i of [0, 1, 2]) {
    const h = band + 0.19 + i * 0.433;
    g.line(dark, curve(10.41, 37.36, 0.82), h, 0.051, 0.054);
  }
  for (let j = 0; j <= 80; j++) {
    const [x, z] = arcPoint(10.46 + (26.9 * j) / 80, 0.82);
    g.box(dark, x, band, z, j % 5 ? 0.024 : 0.055, 1.095, 0.04);
  }
  // The angled gym return meets the gallery at its south-east corner.
  // Close the narrow wedge beneath the rail, leaving the full deck guard intact.
  const join = [
    [link.east, link.south],
    [link.east, link.north + 1.22],
    [-292.08, -93.16],
    [-300.19, -78.96],
  ];
  g.prism(wall, join, 0.036, link.level - 0.036, [], C.concrete);
  model.solid(join, [], link.level);
  for (const [y, h, c] of [
    [0.09, 0.27, 0x857b73],
    [0.36, 0.17, accent],
    [2.28, 0.034, 0xb5afa5],
    [3.92, 0.34, cement],
  ]) {
    g.line(c, [join[1], join[2]], y, 0.107, h);
  }
  g.box(accent, link.east + 0.29, 0.08, link.north + 1.25, 0.56, 4.16, 0.26);
  const p = [
    [-300.19, -78.96],
    [-292.08, -93.16],
  ];
  g.line(cap, p, 9.08, 0.47, 0.22);
  const angle = Math.atan2(14.2, -8.11);
  g.frame(-296.135, -86.06, angle, () => {
    // Local +Z faces the court link, behind the basketball backboards.
    g.box(wall, 0, 4.2, -0.04, 16.34, 5.03, 0.34);
    for (let i = -2; i <= 2; i++) {
      const u = i * 3.16;
      g.box(accent, u - 1.5, 4.23, 0.19, 0.26, 5.14, 0.29);
      if (i > -2) lights(g, u, 5.35, 0.154, 2.58, 2.71, { frame: dark, pane: C.teal, cols: 3 });
    }
  });
}
