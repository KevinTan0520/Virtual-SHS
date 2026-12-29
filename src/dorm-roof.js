// The red fifth storey is a steep tiled skirt around a flat roof. The
// opening coordinates live on the slope, with a vertical reveal behind it.
import { C, M, metal, pigment, stone, tint } from './materials.js';
import { area, direction, dist, lerp, side } from './geo.js';
import { lights } from './exterior.js';

export const eave = 13.38,
  crest = 16.79,
  run = 1.034;
export const plaster = stone(0xf5e5b5),
  edge = stone(0xe9dbb3),
  deck = stone(0x696c6a);
const tile = pigment(M.REDROOF, 0xa94750),
  lining = stone(0xd3bd9b),
  seam = metal(0x76353b),
  coping = metal(0xb4b4aa);

// The floor plan, facade and top edge of the slope share corners. Solve
// the intersection of consecutive offset lines, including the two bends
// of No. 3. Parallel survey segments use the same normal.
export function insetPlan(p, setback) {
  const sign = area(p) > 0 ? -1 : 1;
  const normals = p.map((a, i) => side(a, p[(i + 1) % p.length], sign));
  return p.map(([x, z], i) => {
    const j = (i + p.length - 1) % p.length;
    const [a, b] = normals[j],
      [c, d] = normals[i];
    const u = setback(j),
      v = setback(i),
      det = a * d - b * c;
    if (!u && !v) return [x, z];
    if (Math.abs(det) < 0.31) {
      // At the 1B / 1A corner the last gallery bay and the party wall
      // are almost collinear. Keep the entire gallery recessed.
      if (!u) return [x + c * v, z + d * v];
      if (!v) return [x + a * u, z + b * u];
      const scale = u / (1 + a * c + b * d);
      return [x + (a + c) * scale, z + (b + d) * scale];
    }
    return [x + (u * d - v * b) / det, z + (a * v - c * u) / det];
  });
}

// Local X increases left to right as seen from outside. Pass through
// the mitred edges as local offsets, so the gables meet both decks.
export function elevations(g, p, top, draw) {
  const ccw = area(p) < 0;
  for (let i = 0; i < p.length; i++) {
    const j = (i + 1) % p.length,
      l = ccw ? i : j,
      r = ccw ? j : i;
    const a = p[l],
      b = p[r],
      w = dist(a, b);
    const projected = (k) =>
      ((top[k][0] - p[k][0]) * (b[0] - a[0]) + (top[k][1] - p[k][1]) * (b[1] - a[1])) / w;
    g.frame(...lerp(a, b, 0.5), direction(a, b), () => draw(i, w, projected(l), projected(r)));
  }
}

export function roofBand(g, w, openings, left, right, open = false, matte = tile) {
  const pitch = crest - eave,
    sill = 1.052,
    head = 2.486;
  const z = (y) => 0.057 - ((run + 0.057) * y) / pitch;
  const at = (x, y, d = z(y)) => [x, eave + y, d];
  const a = -w / 2,
    b = w / 2;
  // Leave continuous slivers at each end to handle non-right-angle gables.
  const start = a + Math.max(0, left) + 0.042,
    end = b + Math.min(0, right) - 0.042;
  const field = (l, r, y, h) => {
    if (r - l < 0.001) return;
    g.face(matte, at(l, y), at(r, y), at(r, h), at(l, h));
  };
  g.face(matte, at(a, 0), at(start, 0), at(start, pitch), at(a + left, pitch));
  g.face(matte, at(end, 0), at(b, 0), at(b + right, pitch), at(end, pitch));
  field(start, end, 0, sill);
  field(start, end, head, pitch);
  let cursor = start;
  for (const [x, span] of openings) {
    const l = Math.max(x - span / 2, start + 0.12),
      r = Math.min(x + span / 2, end - 0.12);
    if (r - l < 0.28 || l < cursor) continue;
    field(cursor, l, sill, head);
    const back = open ? -run : -1.202;
    for (const u of [l, r]) {
      const s = u === l ? sill : head,
        t = u === l ? head : sill;
      g.face(plaster, at(u, s), at(u, s, back), at(u, t, back), at(u, t));
    }
    g.face(lining, at(l, sill), at(r, sill), at(r, sill, back), at(l, sill, back));
    g.face(lining, at(l, head, back), at(r, head, back), at(r, head), at(l, head));
    g.box(coping, (l + r) / 2, eave + sill - 0.061, z(sill) + 0.007, r - l + 0.082, 0.075, 0.091);
    if (!open)
      lights(g, (l + r) / 2, eave + sill, back, r - l, head - sill, {
        frame: C.trim,
        cols: span > 2 ? 3 : 2,
        rows: [1],
        pane: C.pane,
        bar: 0.061,
      });
    cursor = r;
  }
  field(cursor, end, sill, head);
  g.box(seam, 0, eave - 0.108, 0.028, w + 0.032, 0.125, 0.143);
  // Course lips remain visible in the untextured GLB too.
  for (const y of [0.283, 0.589, 0.893, 2.694, 3, 3.306]) {
    const l = a + (left * y) / pitch,
      r = b + (right * y) / pitch;
    g.face(
      tint(matte, 0.79),
      at(l, y, z(y) + 0.012),
      at(r, y, z(y) + 0.012),
      at(r, y + 0.027, z(y) + 0.009),
      at(l, y + 0.027, z(y) + 0.009),
    );
  }
}

export function roofCap(g, p, q) {
  g.prism(edge, p, eave - 0.245, 0.243, [], deck);
  g.prism(deck, q, crest - 0.01, 0.147);
  g.line(0x454945, q, crest + 0.131, 0.148, 0.146, true, 0.059);
  g.line(coping, q, crest + 0.271, 0.191, 0.058, true, 0.072);
}

// Roof stairs, low tanks and a supported pair of service lines, based on
// F065. Runs follow the centre of the occupied wing, never span the court.
export function serviceRoof(g, path, cabins, base = crest + 0.132) {
  for (const [i, p] of path.entries()) {
    if (!i) continue;
    const a = path[i - 1],
      w = dist(a, p);
    g.frame(...lerp(a, p, 0.5), direction(a, p), () => {
      const n = Math.ceil(w / 4.8);
      for (let j = 0; j < n; j++) {
        const x = ((j + 0.5) / n - 0.5) * w;
        g.box(0x4b504f, x, base, 0, 0.23, 0.15, 1.019);
        g.box(C.grey, x, base + 0.15, 0, 0.16, 0.083, 0.86);
      }
      for (const s of [-1, 1]) {
        g.beam(
          coping,
          [-w / 2 - 0.074, base + 0.31, s * 0.227],
          [w / 2 + 0.074, base + 0.31, s * 0.227],
          0.096,
          6,
        );
        g.box(0x959a99, 0, base + 0.195, s * 0.227, 0.089, 0.226, 0.226);
        for (const end of [i === 1 ? -1 : 0, i === path.length - 1 ? 1 : 0]) {
          if (!end) continue;
          const x = (end * w) / 2;
          g.post(coping, x, base - 0.011, s * 0.227, 0.094, 0.396, 7);
          g.post(0x474e54, x, base - 0.01, s * 0.227, 0.166, 0.114, 7);
        }
      }
    });
  }
  for (const [x, z, w, d, angle, h] of cabins) {
    g.frame(x, z, angle, () => {
      g.box(0x484d4e, 0, base, 0, w + 0.37, 0.191, d + 0.37);
      g.box(plaster, 0, base + 0.191, 0, w, h, d);
      g.box(C.concrete, 0, base + h + 0.191, 0, w + 0.33, 0.103, d + 0.33);
      g.box(0x666968, 0, base + h + 0.294, 0, w + 0.26, 0.067, d + 0.26);
      const height = Math.min(1.86, h * 0.89);
      g.panel(0x4c5351, 0, base + 0.193, d / 2 + 0.014, w * 0.59, height);
      for (let j = 1; j < 9; j++)
        g.box(0x93958d, 0, base + 0.19 + (j * height) / 9, d / 2 + 0.049, w * 0.57, 0.047, 0.073);
      for (const s of [-1, 1]) {
        g.post(coping, s * w * 0.33, base + h + 0.353, 0, 0.107, 0.317, 7);
        g.post(0x464e52, s * w * 0.33, base + h + 0.656, 0, 0.154, 0.078, 7);
      }
    });
  }
}
