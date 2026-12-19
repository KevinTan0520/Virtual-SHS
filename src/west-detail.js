import { C, glass, metal, stone, tint, pigment, M } from './materials.js';
import { dist, mix, random } from './geo.js';
import { windowBay } from './architecture.js';

export const chalk = stone(0xf1eee7),
  edge = stone(0xdcdedb),
  ochre = 0xce9455,
  soffit = 0x945f38,
  frame = metal(0x35464c),
  trim = metal(0x919f9e),
  pane = glass(0x405466);
export { deck } from './west-plan.js';
export const section = (g, x1, z1, x2, z2, y, h, color) =>
  g.box(color, (x1 + x2) / 2, y, (z1 + z2) / 2, x2 - x1, h, z2 - z1);

// Continuous handrail, separate metal shoes and glass panels. Heights are
// measured from the walking surface so the same rail works on a flight.
export function balustrade(
  g,
  a,
  b,
  base,
  end = base,
  { span = 1.72, height = 1.13, posts = true, startPost = true } = {},
) {
  const w = dist(a, b),
    pieces = Math.max(1, Math.ceil(w / span));
  const pos = (t, h) => [mix(a[0], b[0], t), mix(base, end, t) + h, mix(a[1], b[1], t)];
  const rail = (mat, h, r) => g.beam(mat, pos(0, h), pos(1, h), r, 6);
  rail(frame, 0.045, 0.047);
  rail(trim, height - 0.01, 0.025);
  rail(0xd9e2de, height - 0.16, 0.013);
  for (let j = 0; j < pieces; j++) {
    const lo = j / pieces + 0.011 / w,
      hi = (j + 1) / pieces - 0.011 / w;
    g.face(C.guard, pos(lo, 0.063), pos(lo, height - 0.036), pos(hi, height - 0.036), pos(hi, 0.063));
  }
  if (posts)
    for (let j = startPost ? 0 : 1; j <= pieces; j++) {
      const t = j / pieces;
      g.beam(trim, pos(t, 0), pos(t, height), 0.022, 5);
      if (w < 35) {
        const [x, y, z] = pos(t, height - 0.19);
        g.box(frame, x, y, z, 0.078, 0.042, 0.078);
      }
    }
}

export function guardLine(g, points, y, options = {}) {
  const closed = dist(points[0], points.at(-1)) < 0.001;
  for (let i = 1; i < points.length; i++)
    balustrade(g, points[i - 1], points[i], y, y, { ...options, startPost: i === 1 && !closed });
}

// Mullions, selected top-hung opening lights and a low interior guard.
export function glazedBay(g, l, r, z, bottom, top, n = 0, openings = true) {
  const count = n || Math.max(1, Math.round((r - l) / 1.19)),
    cell = (r - l) / count;
  const h = top - bottom;
  for (let j = 0; j < count; j++) {
    const x = l + cell * (j + 0.5);
    g.panel(C.curtain, x, bottom, z, cell, h);
    if (openings && j % 4 === 2) {
      const y = bottom + h * 0.37;
      g.box(edge, x, y, z + 0.04, cell - 0.08, 0.076, 0.105);
      for (const s of [-1, 1]) g.box(chalk, x + s * (cell / 2 - 0.111), y, z + 0.038, 0.042, top - y, 0.071);
      g.box(chalk, x, top - 0.077, z + 0.029, cell - 0.09, 0.05, 0.071);
    }
  }
  for (let j = 0; j <= count; j++) g.box(chalk, l + cell * j, bottom, z + 0.018, 0.12, h, 0.19);
  for (const y of [bottom, top - 0.08]) g.box(edge, (l + r) / 2, y, z + 0.01, r - l + 0.12, 0.091, 0.2);
  if (openings) {
    g.box(trim, (l + r) / 2, bottom + 0.91, z - 0.27, r - l, 0.045, 0.05);
    for (let j = 0; j < count * 4; j++)
      g.box(trim, l + ((j + 0.5) * cell) / 4, bottom, z - 0.27, 0.019, 0.91, 0.022);
  }
}
export function downlights(g, x0, z0, x1, z1, y, n) {
  for (let j = 0; j < n; j++) {
    const t = (j + 0.5) / n;
    const x = mix(x0, x1, t),
      z = mix(z0, z1, t);
    g.post(0x62503c, x, y - 0.026, z, 0.123, 0.028, 8);
    g.post(C.lamp, x, y - 0.042, z, 0.085, 0.024, 8);
  }
}

export function classroom(g, w, n, fh, base = 0, bays = 0) {
  const count = bays || Math.max(1, Math.round(w / 4.48)),
    pitch = w / count;
  for (let j = 0; j < n; j++) {
    const y = base + j * fh;
    const ground = y < 0.25;
    const h = ground ? 2.75 : 2.18;
    for (let i = 0; i < count; i++) {
      const x = -w / 2 + pitch * (i + 0.5),
        ww = Math.min(pitch - 0.32, pitch * (i % 2 === 0 ? 0.823 : 0.785));
      if (ww < 0.65) continue;
      windowBay(g, x, y + (ground ? 0.57 : 1.08), 0.018, ww, h, {
        glass: tint(pane, 0.81 + 0.066 * ((i * 7 + j * 3) % 6)),
        frame,
        bars: ww > 2.8 ? 3 : 2,
        transom: 0,
        sill: false,
        thick: 0.06,
      });
      g.box(edge, x, y + (ground ? 0.44 : 0.94), 0.093, ww + 0.25, 0.127, 0.266);
      if (!ground && i % 3 === 2) g.box(0x43545a, x + ww * 0.325, y + 1.09, 0.108, 0.056, h - 0.03, 0.067);
      if (ww > 2.8) {
        const lower = y + (ground ? 0.57 : 1.08);
        for (const side of [-1, 1])
          g.box(0x37454a, x + side * (ww * 0.5 + 0.023), lower, 0.1, 0.081, h, 0.14);
        g.box(0x625645, x, lower + h, 0.104, ww + 0.13, 0.071, 0.166);
      }
    }
    g.box(ochre, 0, y + 0.33, 0.063, w - 0.14, 0.42, 0.145);
    g.box(soffit, 0, y + 0.74, 0.105, w - 0.14, 0.108, 0.208);
    g.box(chalk, 0, y + 0.847, 0.156, w + 0.15, 0.139, 0.38);
    g.box(chalk, 0, y + 0.027, 0.103, w + 0.13, 0.313, 0.273);
  }
}

export function planter(g, x, z, w, d, y, seed = 0) {
  const rand = random(581 + seed);
  g.box(0x60432c, x, y, z, w, 0.41, d);
  for (let i = 0; i < 5; i++)
    g.box(i % 2 ? 0x7d4930 : 0x905839, x, y + 0.028 + i * 0.091, z, w + 0.063, 0.076, d + 0.061);
  g.box(0xa46d46, x, y + 0.474, z, w + 0.11, 0.052, d + 0.115);
  g.box(0x586739, x, y + 0.526, z, w - 0.14, 0.126, d - 0.14);
  const count = Math.ceil(w / 0.58),
    rows = Math.ceil(d / 0.57);
  for (let i = 0; i < count; i++)
    for (let j = 0; j < rows; j++) {
      const u = x + w * ((i + 0.5) / count - 0.5),
        v = z + d * ((j + 0.5) / rows - 0.5);
      g.ellipsoid(
        pigment(M.HEDGE, [0x81944e, 0x718549, 0x9ba75f, 0x738647][Math.floor(rand() * 4)]),
        u,
        y + 0.657 + rand() * 0.075,
        v,
        (w / count) * 0.83,
        0.185 + rand() * 0.095,
        (d / rows) * 0.88,
        6,
        3,
        0.27,
        rand,
      );
    }
}
export function slats(g, x, z, w, y) {
  g.box(0x483a30, x, y + 0.029, z, w - 0.052, 0.396, 0.483);
  for (let j = 0; j < 5; j++) {
    g.box(j % 2 ? 0x824d31 : 0x9b5f3c, x, y + 0.033 + j * 0.081, z, w, 0.071, 0.516);
    g.box(j % 2 ? 0x985d3f : 0xae6f49, x, y + 0.436, z + (j - 2) * 0.106, w + 0.009, 0.053, 0.096);
  }
}
