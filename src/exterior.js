// Local +Z points out of the facade. Use the same frame for stonework and walking surfaces.
import { rect } from './geo.js';
import { C, metal, stone, tint } from './materials.js';

export const steel = metal(0xabb3b5);
export const paving = stone(0xc4bfb7);

export function plan(g, outline) {
  return outline.map(([x, z]) => {
    const [u, , v] = g.point(x, 0, z);
    return [u, v];
  });
}

export function barrier(g, model, x, z, width, depth, height = 50) {
  model.solid(plan(g, rect(x - width / 2, z - depth / 2, x + width / 2, z + depth / 2)), [], height);
}

export function landing(g, model, x, z, width, depth, y, color = paving) {
  const border = rect(x - width / 2, z - depth / 2, x + width / 2, z + depth / 2);
  g.prism(tint(color, 0.84), border, 0.045, y - 0.045, [], color);
  model.floors.push({ p: plan(g, border), y });
}

// Top step includes the landing. Successive edges may wrap around both sides.
export function stoop(
  g,
  model,
  w,
  back,
  edge,
  level,
  count,
  tread = 0.33,
  wrap = false,
  mat = paving,
  base = 0.087,
) {
  let bottom = base - 0.032;
  for (let i = 1; i <= count; i++) {
    const run = (count - i) * tread,
      front = edge + run;
    const width = w + (wrap ? run * 2 : 0),
      z = (front + back) / 2;
    const y = base + ((level - base) * i) / count;
    g.box(tint(mat, 0.75), 0, bottom, z, width, y - bottom - 0.04, front - back);
    g.box(mat, 0, y - 0.04, z + 0.014, width + 0.034, 0.04, front - back + 0.028);
    model.floors.push({ p: plan(g, rect(-width / 2 - 0.017, back, width / 2 + 0.017, front + 0.028)), y });
    bottom = y;
  }
}

// Sashes are specified by pane proportions, bottom to top. An upper fanlight
// can have its own mullion spacing. Only large stiles need solid section.
export function lights(
  g,
  x,
  y,
  z,
  w,
  h,
  {
    frame = 0x425054,
    pane = C.pane,
    cols = 2,
    rows = [0.71, 1],
    upper,
    bar = 0.066,
    seed = 0,
    solid = false,
    variation = 0.036,
  } = {},
) {
  const left = x - w / 2,
    right = x + w / 2;
  // Close the tiny gaps behind meeting rails at oblique angles.
  if (pane !== C.curtain) g.panel(0x202c30, x, y, z + 0.003, w, h);
  const stile = (x, y, w, h, depth) => {
    if (solid) g.box(frame, x, y, z + depth / 2, w, h, depth);
    else g.panel(frame, x, y, z + depth, w, h);
  };
  let lo = y + bar;
  for (const [j, f] of rows.entries()) {
    const last = j === rows.length - 1;
    const hi = y + h * f - (last ? bar : bar / 2);
    const div = (last && upper) || cols;
    const cuts = Array.isArray(div) ? div : Array.from({ length: div }, (_, i) => (i + 1) / div);
    let l = left + bar;
    for (const [i, end] of cuts.entries()) {
      const r = left + bar + (w - bar * 2) * end;
      const k = (seed * 17 + j * 7 + i * 3) % 9;
      const color = typeof pane === 'function' ? pane(i, j) : tint(pane, 1 + (k - 4) * variation);
      g.panel(color, (l + r) / 2, lo, z + 0.012, r - l, hi - lo, 0.76);
      if (i) stile(l, lo, bar * 0.84, hi - lo, 0.054);
      l = r;
    }
    if (!last) stile(x, hi, w - 2 * bar, bar, 0.061);
    lo = hi + bar;
  }
  for (const u of [left + bar / 2, right - bar / 2]) stile(u, y, bar, h, 0.072);
  for (const v of [y, y + h - bar]) stile(x, v, w - 2 * bar, bar, 0.072);
}

// One opening cut into a rectangular field. Jambs and the underside of the
// head join the recessed frame to the cladding without covering the glazing.
export function bay(g, x, y, z, width, height, w, h, sill, wall, opt = {}) {
  const { depth = 0.19, stoneSill = C.concrete, inset = wall } = opt;
  const front = z + depth,
    l = x - w / 2,
    r = x + w / 2,
    low = y + sill,
    top = low + h;
  const cheek = (width - w) / 2,
    above = height - h - sill;
  if (cheek > 0.001) {
    g.panel(wall, l - cheek / 2, y, front, cheek, height);
    g.panel(wall, r + cheek / 2, y, front, cheek, height);
  }
  if (sill > 0.001) g.panel(wall, x, y, front, w, sill);
  if (above > 0.001) g.panel(wall, x, top, front, w, above);
  g.face(inset, [l, low, z], [l, top, z], [l, top, front], [l, low, front]);
  g.face(inset, [r, low, front], [r, top, front], [r, top, z], [r, low, z]);
  g.face(inset, [l, top, z], [r, top, z], [r, top, front], [l, top, front]);
  g.face(inset, [l, low, front], [r, low, front], [r, low, z], [l, low, z]);
  lights(g, x, low, z + 0.018, w, h, opt);
  if (stoneSill) g.box(stoneSill, x, low - 0.104, front + 0.02, w + 0.16, 0.104, 0.194);
}

export function entryGlass(
  g,
  x,
  y,
  z,
  width,
  h,
  {
    pairs = 1,
    frame = 0x364244,
    pane = C.deep,
    transom = 0.72,
    handles = steel,
    sidelights = 0,
    curtain = false,
  } = {},
) {
  const w = (width - 2 * sidelights) / pairs;
  g.box(0x273238, x, y, z, width + 0.055, h + 0.04, 0.09);
  if (sidelights) {
    for (const side of [-1, 1]) {
      const u = x + (side * (width - sidelights)) / 2;
      lights(g, u, y, z + 0.05, sidelights, h, {
        cols: 1,
        rows: [transom, 1],
        frame,
        pane,
        solid: true,
      });
    }
  }
  for (let i = 0; i < pairs; i++) {
    const u = x + (i - (pairs - 1) / 2) * w;
    lights(g, u, y, z + 0.05, w, h, {
      cols: 2,
      upper: 1,
      rows: [transom, 1],
      frame,
      pane,
      bar: 0.084,
      solid: true,
    });
    for (const s of [-1, 1]) {
      const a = u + s * 0.135;
      g.post(handles, a, y + 0.56, z + 0.216, 0.021, 1.13, 7);
      for (const b of [0.63, 1.62]) g.box(handles, a, y + b, z + 0.136, 0.036, 0.036, 0.166);
    }
  }
  if (curtain) {
    const n = Math.round(width / 0.126);
    for (let i = 0; i < n; i++)
      g.panel(
        i % 2 ? 0xacada8 : 0xcecec4,
        x + ((i + 0.5) / n - 0.5) * width,
        y + 0.15,
        z + 0.074,
        width / n,
        h * transom - 0.26,
        0.83,
      );
  }
}

// Inset round downlights stay visible under the slab in both WebGL and glTF.
export function downlight(g, x, y, z, r = 0.114) {
  g.post(0x667075, x, y - 0.029, z, r, 0.032, 10);
  g.post(C.lamp, x, y - 0.036, z, r * 0.76, 0.01, 10);
}
