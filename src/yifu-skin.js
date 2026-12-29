// Site views 1–3. Dark aluminium sashes, pale stone lips and continuous
// graphite spandrels are common to the two curved wings and the stair.
import { C, glass, metal, stone, tint } from './materials.js';
import { bay, lights } from './exterior.js';

export const wall = stone(0xeff3ee),
  trim = stone(0xfcf9ee),
  shade = stone(0xd4d2c7);
export const spandrel = stone(0x4b627b),
  frame = metal(0x24333e),
  cap = metal(0x939894);
export const glassBlue = glass(0x158ac6),
  dark = glass(0x1a394d),
  roof = stone(0x999b98);
export const rise = 4.02,
  low = 8.91,
  high = 12.98;

// The transom has half as many panes as the lower sliding sashes.
export function sash(g, x, y, z, w, h, cols = 4, seed = 0, ground = false) {
  const pane = (k, j) => tint(ground ? dark : glassBlue, 0.87 + ((seed + 3 * k) % 7) * 0.041 + j * 0.121);
  lights(g, x, y, z, w, h, {
    cols,
    upper: Math.ceil(cols / 2),
    rows: [0.706, 1],
    frame,
    pane,
    bar: 0.069,
    solid: true,
  });
  g.box(trim, x, y - 0.093, z + 0.135, w + 0.143, 0.102, 0.32);
  if (!ground) g.box(shade, x, y + h, z + 0.116, w + 0.096, 0.062, 0.246);
}

// One vertical stack, with a shadow joint at both sides of the infill.
// A narrow end bay has two lower lights and a single transom.
export function stack(g, x, w, start, count, seed, opts = {}) {
  const { z = 0, span = Math.min(w - 0.744, 3.14), cols = span < 1.9 ? 2 : 4, depth = 0.23 } = opts;
  for (let j = start; j < start + count; j++) {
    const y = rise * j,
      sill = j ? 0.965 : 0.854,
      h = j ? 2.176 : 2.287;
    bay(g, x, y + 0.012, z + 0.012, w, rise - 0.012, span, h, sill, wall, {
      cols,
      upper: Math.ceil(cols / 2),
      rows: [0.706, 1],
      bar: 0.068,
      seed: seed + j,
      pane: (k, i) => tint(j ? glassBlue : dark, 0.85 + ((seed + j + 3 * k) % 7) * 0.043 + 0.13 * i),
      frame,
      depth,
      stoneSill: trim,
      inset: shade,
    });
    if (cols > 2) g.box(frame, x, y + sill + 0.017, z + 0.091, 0.076, h, 0.076);
    const bottom = j ? y - 0.871 : 0.076;
    g.box(spandrel, x, bottom, z + depth + 0.019, span + 0.025, y + sill - 0.068 - bottom, 0.06);
    g.box(frame, x, y + 3.151, z + depth + 0.02, span + 0.01, 0.041, 0.08);
    g.box(trim, x, y + 3.194, z + depth + 0.067, span + 0.119, 0.054, 0.173);
  }
}

export function pipe(g, x, z, top) {
  const enamel = metal(0xe3e4db);
  g.post(enamel, x, 0.098, z, 0.058, top - 0.19, 8);
  for (let i = 0.665; i < top - 0.2; i += 1.935) {
    g.post(0xc0c5bc, x, i, z, 0.076, 0.054, 8);
    g.box(0xa7aca9, x, i, z - 0.089, 0.076, 0.056, 0.191);
  }
  g.post(enamel, x, top - 0.259, z, 0.07, 0.215, 8, 0.133);
  g.box(trim, x, top - 0.062, z - 0.05, 0.25, 0.115, 0.31);
}

export function pier(g, x, y, z, w, h, d = 0.414) {
  g.box(wall, x, y, z, w, h, d);
  g.box(trim, x, y + h - 0.033, z, w + 0.028, 0.067, d + 0.031);
  if (y < 0.2) g.box(C.grey, x, 0.057, z, w + 0.024, 0.113, d + 0.02);
}
