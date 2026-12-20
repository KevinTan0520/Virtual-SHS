import { area, eachEdge, oriented, simplify, inside, bounds, mix } from './geo.js';
import { C, glass, stone, tint } from './materials.js';
import { triangulate } from './mesh.js';
import lettering from '../data/inscriptions.json' with { type: 'json' };

// Facade local axes: +x to the viewer's right, +z towards the viewer.
export function facades(g, p, draw, inner = false, tolerance = 0.14) {
  const path = oriented(simplify(p, tolerance), inner);
  eachEdge(path, (a, b, w, angle, i) => {
    const x = (a[0] + b[0]) / 2,
      z = (a[1] + b[1]) / 2;
    g.frame(x, z, angle + Math.PI, () => draw(w, x, z, i, angle));
  });
}

const letters = new Map();
function glyph(ch) {
  if (letters.has(ch)) return letters.get(ch);
  const rings = (lettering[ch] || []).filter((r) => r.length > 2);
  const marks = rings
    .filter((p) => area(p) > 0)
    .map((p) =>
      triangulate(
        p,
        rings.filter((q) => area(q) < 0 && inside(...q[0], p)),
      ),
    );
  letters.set(ch, marks);
  return marks;
}
export function inscription(
  g,
  text,
  x,
  y,
  z,
  size,
  vertical = false,
  color = C.gold,
  spacing = 1.22,
  depth = 0,
) {
  // Keep Latin type in a single outline to preserve its original kerning and baseline.
  const line = lettering[text] ? [text] : Array.from(text);
  line.forEach((ch, i) => {
    const f = (i - (line.length - 1) / 2) * spacing * size;
    const point = ([u, v], d) => {
      // A vertical Latin line is read down the sign, rotated as a single run.
      if (vertical && ch.length > 1) [u, v] = [-v, u];
      return [x + (u * size) / 400 + (vertical ? 0 : f), y - (v * size) / 400 - (vertical ? f : 0), z + d];
    };
    for (const [pts, ind] of glyph(ch)) {
      const k = g.mat.length;
      for (const p of pts) g.vertex(point(p, depth), [0, 0, 1], color);
      for (let j = 0; j < ind.length; j += 3) g.idx.push(k + ind[j], k + ind[j + 2], k + ind[j + 1]);
    }
    if (depth) {
      const edge = tint(color, 0.62);
      for (const ring of lettering[ch] ?? []) {
        eachEdge(ring, (a, b) => g.face(edge, point(b, 0), point(a, 0), point(a, depth), point(b, depth)));
      }
    }
  });
}

// Bend a single line around a round plaque. A negative radius reads along
// the lower edge, still left to right. The centre of the circle is (x, y).
export function arcInscription(g, text, x, y, z, radius, size, color) {
  for (const [pts, indices] of glyph(text)) {
    const k = g.mat.length;
    for (const [u, v] of pts) {
      const angle = (u * size) / (400 * radius),
        r = radius - (v * size) / 400;
      g.vertex([x + r * Math.sin(angle), y + r * Math.cos(angle), z], [0, 0, 1], color);
    }
    for (let j = 0; j < indices.length; j += 3)
      g.idx.push(k + indices[j], k + indices[j + 2], k + indices[j + 1]);
  }
}

export function windowBay(g, x, y, z, w, h, opt = {}) {
  const {
    glass: gl = C.pane,
    frame = C.trim,
    bars = 2,
    transom = 0.67,
    sill = true,
    thick = 0.064,
    deep = 0.045,
  } = opt;
  const half = w * 0.5;
  g.panel(C.black, x, y - 0.05, z + 0.012, w + 0.16, h + 0.1);
  g.panel(gl, x, y, z + 0.021, w, h, 0.69);
  // Thin mullions are planar. Recesses, piers and projecting sills supply the big shadows.
  for (let i = 0; i <= bars; i++)
    g.panel(
      frame,
      x - half + (w * i) / bars,
      y - 0.02,
      z + deep,
      thick * (i === 0 || i === bars ? 1.36 : 1),
      h + 0.045,
    );
  for (const f of transom ? [0, transom, 1] : [0, 1])
    g.panel(frame, x, y + h * f - thick / 2, z + deep + 0.003, w + 0.08, thick);
  if (sill) g.box(opt.sillColor ?? frame, x, y - 0.13, z + 0.105, w + 0.27, 0.115, 0.26);
}
export function door(g, x, y, z, w, h, frame = C.ash, panes = 2, shade = C.deep) {
  g.box(tint(frame, 0.74), x, y, z + 0.045, w + 0.26, h + 0.16, 0.11);
  windowBay(g, x, y + 0.025, z + 0.112, w, h - 0.04, {
    glass: shade,
    frame,
    bars: panes,
    transom: 0.79,
    sill: false,
    thick: 0.092,
  });
  for (const s of [-1, 1]) g.box(C.gold, x + s * 0.12, y + 0.88, z + 0.205, 0.05, 0.57, 0.08);
}
export function stairs(g, x, z, y, w, rise, n, run = 0.32, color = C.concrete) {
  for (let i = 0; i < n; i++) {
    g.box(
      i === n - 1 ? color : tint(color, 1 - 0.022 * (i % 2)),
      x,
      y,
      z + (n - i - 0.5) * run,
      w,
      ((i + 1) * rise) / n,
      run + 0.001,
    );
    g.box(tint(color, 1.13), x, y + ((i + 1) * rise) / n - 0.038, z + (n - i) * run, w, 0.038, 0.065);
  }
}
export function trim(g, p, y, h = 0.21, w = 0.2, c = C.ivory) {
  g.line(c, p, y, w, h, true, 0.08);
}
export function roofDeck(g, x, z, w, d, y, rot = 0, boxCount = 3) {
  g.frame(x, z, rot, () => {
    g.box(0x606768, 0, y, 0, w, 0.15, d);
    for (let i = 0; i < boxCount; i++) {
      const cell = w / boxCount,
        u = -w / 2 + cell * (i + 0.5),
        cw = Math.min(1.62, cell * 0.82),
        cd = Math.min(d - 0.1, 1.5);
      g.box(0xbabeba, u, y + 0.15, 0, cw, 1.05, cd);
      g.box(0x778389, u, y + 0.31, cd * 0.5, cw * 0.82, 0.64, 0.055);
      g.post(0x535d5e, u, y + 1.21, 0, Math.min(cw, cd) * 0.39, 0.035, 10);
      g.post(0x9aa6a6, u, y + 1.25, 0, 0.11, 0.035, 8);
    }
  });
}
export function hip(g, x, z, width, depth, y, rise, mat = C.tile, hipLength = 0) {
  if (depth > width)
    return g.frame(x, z, Math.PI / 2, () => hip(g, 0, 0, depth, width, y, rise, mat, hipLength));
  const a = width / 2,
    b = depth / 2,
    l = Math.max(0.01, a - (hipLength || b * 0.84));
  const p = [x - a, y, z - b],
    q = [x + a, y, z - b],
    r = [x + a, y, z + b],
    s = [x - a, y, z + b];
  const left = [x - l, y + rise, z],
    right = [x + l, y + rise, z];
  g.face(mat, p, left, right, q);
  g.face(mat, q, right, r);
  g.face(mat, r, right, left, s);
  g.face(mat, s, left, p);
  for (const [f, t] of [
    [p, left],
    [q, right],
    [r, right],
    [s, left],
    [left, right],
  ])
    g.beam(tint(mat, 0.85), f, t, 0.135, 6);
  g.box(tint(mat, 0.78), x, y - 0.16, z, width, 0.17, depth);
  g.box(C.cream, x, y - 0.32, z, width - 0.23, 0.16, depth - 0.23);
}
export function canopy(g, x, z, w, d, y, top = C.ivory) {
  g.box(0x485458, x, y - 0.12, z + d * 0.5, w, 0.15, d);
  g.box(top, x, y, z + d * 0.5, w + 0.12, 0.22, d + 0.12);
  if (d > 1.9)
    for (const s of [-1, 1]) g.box(C.concrete, x + s * (w / 2 - 0.28), 0.05, z + d - 0.3, 0.3, y - 0.15, 0.3);
}
export function entry(g, w = 4.5, face = 0.13, y = 0.09) {
  door(g, 0, y, face, w, 3, C.ash, w > 4 ? 4 : 2);
  canopy(g, 0, face, w + 0.8, 1.42, y + 3.18);
}
const sets = {
  school: [C.cream, C.grey, C.pane, C.ivory, C.roof],
  stucco: [stone(0xf5d397), stone(0xece3cf), C.teal, 0x4f5b56, C.tile],
  red: [C.red, 0xf3e5c6, C.teal, C.ivory, C.tile],
  modern: [C.ivory, C.concrete, C.teal, 0x4e6365, C.roof],
  dorm: [C.cream, C.ivory, C.sky, 0x536564, 0x9f483a],
  service: [stone(0xddd4bc), 0xb1a898, C.pane, 0x687471, C.roof],
  sport: [stone(0xebe6d2), C.ivory, C.pane, 0x959fa0, C.roof],
};

export function facadeRow(g, w, h, floors, style, opts = {}) {
  const [wall, piers, pane, frames] = sets[style];
  const fh = h / floors;
  const n =
    opts.count ??
    Math.max(
      1,
      Math.round((w - 0.35) / (opts.pitch ?? (style === 'dorm' ? 4.25 : style === 'modern' ? 4.65 : 3.88))),
    );
  const gap = (w - 0.38) / n,
    ww = Math.min(
      gap * (style === 'stucco' || style === 'red' ? 0.51 : style === 'modern' ? 0.87 : 0.72),
      5.25,
    );
  if (ww < 0.78) return;
  if (style === 'dorm') {
    for (let i = 0; i <= n; i++) g.box(piers, (i - n / 2) * gap, 0, 0.42, 0.29, h, 0.94);
    for (let j = 0; j < floors; j++) {
      g.box(C.ivory, 0, fh * j, 0.44, w, 0.24, 1.18);
      g.box(0xe3dac8, 0, fh * j + 0.14, 1.02, w, 0.62, 0.12);
      for (const r of [0.84, 1.04]) g.box(0x8b928b, 0, fh * j + r, 1.02, w, 0.055, 0.065);
    }
  } else if (style !== 'service') {
    const interval = style === 'stucco' ? 2 : 1;
    for (let i = 0; i <= n; i += interval)
      g.box(
        piers,
        (i - n / 2) * gap,
        0.18,
        0.088,
        style === 'modern' ? 0.23 : 0.34,
        h - 0.16,
        style === 'red' ? 0.38 : 0.26,
      );
  }
  for (let j = 0; j < floors; j++) {
    const high = style === 'sport',
      ht = high ? fh * 0.4 : fh * (style === 'modern' ? 0.62 : 0.56);
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * gap,
        base = j * fh;
      if (opts.door && j === 0 && Math.abs(x) < opts.door / 2 + ww * 0.45) continue;
      const glow = (i * 17 + j * 31 + Math.round(Math.abs(g.x))) % 9;
      const cols = ww > 2.6 ? 3 : 2;
      windowBay(g, x, base + fh * (high ? 0.42 : 0.255), 0.014, ww, ht, {
        frame: frames,
        glass: tint(pane, 0.83 + 0.036 * glow),
        bars: cols,
        transom: high ? 0 : 0.7,
        sill: !['dorm', 'sport', 'service'].includes(style),
        sillColor: piers,
      });
    }
    if (style === 'modern' || style === 'sport') g.box(piers, 0, (j + 1) * fh - 0.3, 0.13, w, 0.2, 0.34);
  }
  if (opts.door) entry(g, opts.door);
}
export function block(g, feature, options = {}) {
  const { p, holes = [] } = feature;
  const {
    floors = feature.levels || 2,
    style = 'school',
    base = 0,
    h = floors * 3.8,
    top = true,
    doorSide = 's',
    filter = () => true,
    pitch,
    roofExtras = false,
  } = options;
  const [wall, piers, pane, frame, deck] = sets[style];
  const b = bounds(p);
  g.prism(options.wall ?? wall, p, base, h, holes, options.deck ?? deck, 0.83);
  const rim = options.rim ?? C.trim;
  if (top) {
    trim(g, p, base + h - 0.24, 0.28, 0.37, rim);
    trim(g, p, base + h + 0.04, 0.32, 0.19, tint(piers, 0.96));
    trim(g, p, base + h + 0.35, 0.075, 0.27, tint(rim, 0.97));
    holes.forEach((q) => trim(g, q, base + h - 0.07, 0.42, 0.23, rim));
  }
  trim(g, p, base + 0.05, 0.37, 0.18, C.foundation);
  let entrance = false;
  for (const ring of [p, ...holes]) {
    facades(
      g,
      ring,
      (w, x, z, i, a) => {
        if (w < 2.55 || !filter(x, z, i, w, a)) return;
        const vertical = Math.abs(Math.cos(a)) < 0.35;
        const side = vertical ? (x > b.x ? 'e' : 'w') : z > b.z ? 's' : 'n';
        const hasDoor = ring === p && w > 7 && side === doorSide && !entrance;
        g.frame(
          0,
          0,
          0,
          () => facadeRow(g, w, h, floors, style, { door: hasDoor ? Math.min(4.1, w * 0.39) : 0, pitch }),
          base,
        );
        if (hasDoor) entrance = true;
      },
      ring !== p,
    );
  }
  if (roofExtras && !holes.length && inside(b.x, b.z, p))
    roofDeck(g, b.x, b.z, Math.min(8, b.w * 0.55), 2.4, h + 0.02, b.d > b.w ? Math.PI / 2 : 0, 3);
}

export function railing(g, p, y, h = 0.95, col = 0x899697, closed = false, span = 2.2) {
  eachEdge(
    p,
    (a, b, len) => {
      for (const t of [0.35, 1])
        g.beam(col, [a[0], y + t * h, a[1]], [b[0], y + t * h, b[1]], t === 1 ? 0.045 : 0.028, 5);
      const count = Math.ceil(len / span);
      for (let i = 0; i < count; i++) {
        const f = i / count;
        g.box(col, mix(a[0], b[0], f), y, mix(a[1], b[1], f), 0.068, h, 0.068);
      }
    },
    closed,
  );
}

export function roofGarden(g, x, z, w, d, y, seed = 0) {
  g.box(0x837567, x, y, z, w, 0.08, d);
  const count = Math.max(1, Math.round(w / 5.2));
  for (let i = 0; i < count; i++) {
    const dx = w / count,
      u = x - w / 2 + (i + 0.5) * dx;
    const garden = [0x889847, 0x7d9d51, 0x536831, 0xb1ab48][(i + seed) % 4];
    g.box(C.concrete, u, y + 0.08, z, dx - 0.28, 0.23, d - 0.38);
    g.box(garden, u, y + 0.305, z, dx - 0.55, 0.09, d - 0.68);
    for (let row = -1; row <= 1; row++)
      g.box(
        tint(garden, row === 0 ? 1.1 : 0.93),
        u + row * dx * 0.24,
        y + 0.38,
        z,
        dx * 0.17,
        0.12,
        d - 0.83,
      );
  }
}
