// The white piers, terracotta casings and grey aprons have distinct depths.
// Shared levels tie the glazing, roof slabs and garden paths together.
import { M, glass, metal, pigment, stone, tint } from './materials.js';
import { barrier, lights, plan } from './exterior.js';
import { rect } from './geo.js';

export const chalk = stone(0xe0e1df),
  sand = stone(0xdeae74),
  brick = stone(0xa3523c);
export const joints = stone(0x9b7952),
  graphite = metal(0x434044),
  aluminium = metal(0x8d908d);
export const apron = metal(0x616369),
  pane = glass(0x638396),
  steel = metal(0x5c6165);
export const level = [0.564, 4.419, 8.636, 12.853, 18.35];
export const axis = {
  south: -141.355,
  west: 78.192,
  north: -206.998,
  east: 122.09,
  southStart: 84.082,
  southEnd: 121.728,
  westStart: -198.248,
  westEnd: -150.85,
};
export const wing = { spine: 94.841, south: -158.808, north: -183.304, east: 115.489 };
export const upper = [
  [80.55, -206.82],
  [112.712, -206.82],
  [112.712, -193.878],
  [115.28, -193.878],
  [115.28, -183.34],
  [94.836, -183.34],
  [94.836, -158.797],
  [121.856, -158.797],
  [121.856, -143.419],
  [83.745, -143.419],
  [83.745, -150.98],
  [80.55, -150.98],
];

export function seam(g, x, y, z, w, h, color, count, vertical = 0) {
  for (let j = 1; j < count; j++) g.panel(color, x, y + (h * j) / count, z, w, 0.015);
  for (let j = 1; j < vertical; j++) g.panel(color, x + w * (j / vertical - 0.5), y, z, 0.012, h);
}

export function screen(g, x, y, z, w, h, horizontal = true) {
  g.box(steel, x, y, z, w, h, 0.143);
  g.panel(0x2f3031, x, y + 0.034, z + 0.081, w - 0.111, h - 0.065);
  const n = Math.round((horizontal ? h : w) / 0.119);
  for (let i = 1; i < n; i++) {
    if (horizontal) g.panel(0x706c65, x, y + (h * i) / n, z + 0.094, w - 0.112, 0.041);
    else g.panel(0x706c65, x + w * (i / n - 0.5), y + 0.048, z + 0.094, 0.039, h - 0.096);
  }
}

export function wideWindow(g, x, y, z, w, h, seed) {
  const k = seed % 7;
  lights(g, x, y, z, w, h, {
    frame: graphite,
    cols: [0.246, 0.774, 1],
    rows: [0.706, 1],
    upper: [0.246, 1],
    bar: 0.079,
    pane: (i, j) => tint(pane, 0.818 + 0.052 * ((3 * i + seed + 2 * j) % 7)),
  });
  g.box(graphite, x, y + 0.704 * h, z + 0.048, w, 0.097, 0.081);
  g.box(apron, x, y - 0.111, z + 0.042, w + 0.082, 0.114, 0.179);
  if (k === 0 || k === 3) {
    g.panel(glass(0x929991), x + w * 0.127, y + h * 0.496, z + 0.026, w * 0.681, h * 0.194);
    g.panel(0x8c8680, x + w * 0.127, y + h * 0.497, z + 0.031, w * 0.684, 0.028);
  }
  if (k === 2 || k === 5) {
    const u = x - w * 0.366;
    // Projected metal opening light, hinged at the transom.
    const l = u - w * 0.104,
      r = u + w * 0.104,
      v = y + 0.688 * h,
      a = y + 0.137,
      front = z + 0.272;
    g.face(glass(0x527182), [l, a, front], [r, a, front], [r, v, z + 0.084], [l, v, z + 0.084]);
    for (const p of [l, r]) g.beam(graphite, [p, a, front], [p, v, z + 0.084], 0.04, 5);
    g.box(graphite, u, a - 0.034, front, r - l + 0.063, 0.081, 0.069);
  }
}

export function flowerBox(g, model, x, z, width, depth, y, n, brown = false) {
  const material = brown ? 0x864d34 : 0x59554e;
  g.box(material, x, y, z, width, 0.464, depth);
  g.box(tint(material, 1.138), x, y + 0.444, z, width + 0.046, 0.066, depth + 0.046);
  for (let i = 0; i < n; i++) {
    const a = x + ((i + 0.5) / n - 0.5) * width;
    if (i) g.panel(0x342d2a, a - width / n / 2, y, z + depth / 2 + 0.012, 0.034, 0.463);
    g.box(
      pigment(M.HEDGE, [0x657034, 0x596b37, 0x814833, 0x994939, 0x506539][(i * 7) % 5]),
      a,
      y + 0.505,
      z,
      width / n - 0.025,
      0.153 + 0.055 * (i % 3),
      depth - 0.082,
    );
  }
  barrier(g, model, x, z, width, depth, y + 0.807);
}

export function ramp(g, model, x0, x1, z, width, y, railMat = aluminium) {
  const p = rect(x0, z - width / 2, x1, z + width / 2);
  const heights = [0.09, y, y, 0.09];
  const pts = p.map(([x, v], i) => [x, heights[i], v]);
  g.face(stone(0xbbbcb9), ...(x1 > x0 ? pts.reverse() : pts));
  for (const s of [-1, 1]) {
    const v = z + (s * width) / 2;
    const edge = [
      [x0, 0.052, v],
      [x1, 0.052, v],
      [x1, y, v],
      [x0, 0.09, v],
    ];
    g.face(chalk, ...(s * Math.sign(x1 - x0) > 0 ? edge : edge.reverse()));
    const count = Math.ceil(Math.abs(x1 - x0) / 1.491);
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      g.post(railMat, x0 + t * (x1 - x0), 0.09 + t * (y - 0.09), v, 0.031, 0.946, 7);
    }
    for (const h of [0.229, 0.648, 0.945]) g.beam(railMat, [x0, 0.09 + h, v], [x1, y + h, v], 0.028, 7);
    barrier(g, model, (x0 + x1) / 2, v, Math.abs(x1 - x0), 0.064, 1.8);
  }
  const site = plan(g, p);
  model.floors.push({ p: site, flight: [site[0], site[1]], base: 0.09, y });
}
