// Coordinates are local to each elevation. Window and door depths start at the backing wall.
import { oriented } from './geo.js';
import { triangulate } from './mesh.js';
import { C, M, glass, metal, pigment, stone, tint } from './materials.js';

export const plaster = stone(0xd1e0eb);
export const pier = stone(0xc1d1dd);
export const render = stone(0xf4e4c3);
export const cap = stone(0xb6c1c8);
export const granite = stone(0xcfc8c0);
export const baseTile = pigment(M.BRICK, 0x797979);
const aluminium = 0xeff0eb;
const steel = pigment(M.STEEL, 0xb2b0a3);

// Extrude an XY profile out of a facade, with the back visible above the roofline.
export function relief(g, material, outline, z, depth) {
  const p = oriented(outline);
  const [, indices] = triangulate(p);
  for (const front of [true, false]) {
    const k = g.mat.length;
    for (const [x, y] of p) g.vertex([x, y, front ? z + depth : z], [0, 0, front ? 1 : -1], material);
    for (let j = 0; j < indices.length; j += 3) {
      const a = indices[j], b = indices[j + 1], c = indices[j + 2];
      g.idx.push(k + a, k + (front ? b : c), k + (front ? c : b));
    }
  }
  p.forEach(([x, y], i) => {
    const [u, v] = p[(i + 1) % p.length];
    g.face(material, [x, y, z], [u, v, z], [u, v, z + depth], [x, y, z + depth]);
  });
}

// Wide classroom windows have a heavy central meeting stile and narrower outer sashes.
// The top lights of the end windows sit much higher than the classroom transoms.
export function sash(g, x, y, w, h, cols, split, { z = 0, upper = cols, seed = 0, sill = true } = {}) {
  const l = x - w / 2, r = x + w / 2, top = y + h;
  const rim = cols === 4 ? 0.09 : 0.073, mid = y + h * split;
  g.panel(0x414947, x, y - 0.025, z + 0.012, w + 0.084, h + 0.09);
  for (const [row, low, high, n] of [[0, y, mid, cols], [1, mid, top, upper]]) {
    const stride = (w - rim) / n;
    for (let i = 0; i < n; i++) {
      const u = l + rim / 2 + stride * (i + 0.5);
      const k = (seed * 7 + i * 3 + row * 5) % 17;
      const pane = k < 3 ? 0xadb6b5 : k < 8 ? 0x334950 : 0x58717d;
      g.panel(glass(pane), u, low, z + 0.024, stride, high - low, 0.69);
      if (cols === 4 && !row && (k === 3 || k === 9)) {
        // A sash slid partway across the lower light, with a darker opening beside it.
        const open = i % 2 ? 1 : -1;
        g.panel(0x26353b, u + open * stride * 0.235, low, z + 0.039, stride * 0.51, high - low);
        g.panel(aluminium, u - open * stride * 0.03, low, z + 0.064, 0.052, high - low);
      }
      if (cols === 4 && row && (seed + Math.floor(i / 2)) % 5 === 1)
        g.panel(0xa6b5b7, u, high - 0.299, z + 0.038, stride, 0.299);
      if (i) {
        const t = n === 4 ? (i % 2 ? 0.078 : 0.151) : 0.085;
        g.panel(aluminium, u - stride / 2, low, z + 0.061, t, high - low);
      }
    }
  }
  // The outer frame touches the reveals. Only its front and inside edges are exposed.
  const a = l + rim, b = r - rim, front = z + 0.085, back = z + 0.023;
  for (const u of [a, b]) {
    g.panel(aluminium, u === a ? l + rim / 2 : r - rim / 2, y, front, rim, h);
    const points = [[u, y, back], [u, top, back], [u, top, front], [u, y, front]];
    g.face(0xcfcdc9, ...(u === a ? points : points.reverse()));
  }
  const bar = cols === 4 ? 0.143 : 0.11;
  for (const [v, thick] of [[y, rim], [mid - bar / 2, bar], [top - rim, rim]]) {
    g.panel(aluminium, x, v, front, b - a, thick);
    if (v > y) g.face(0xb9b9b6, [a,v,back], [b,v,back], [b,v,front], [a,v,front]);
    const t = v + thick;
    if (t < top) g.face(aluminium, [a,t,front], [b,t,front], [b,t,back], [a,t,back]);
  }
  // Recessed head and jambs continue up to the raised plaster face.
  g.face(0x8f9899, [l,top,back], [r,top,back], [r,top,z+0.166], [l,top,z+0.166]);
  if (sill) g.box(0xd9d9cf, x, y - 0.118, z + 0.137, w + 0.19, 0.118, 0.29);
}

export function spandrel(g, x, bottom, width, height, z = 0) {
  g.box(render, x, bottom, z + 0.078, width, height, 0.164);
  g.box(plaster, x, bottom + 0.19, z + 0.181, width - 0.36, height - 0.38, 0.059);
}

// Metal double doors. The three south doors have pale drawn curtains behind the glass.
export function doubleDoor(g, x, y, z, w, h, transom, curtained = false) {
  const leaf = w / 2, head = h - transom;
  g.box(0x514e47, x, y, z, w + 0.1, h + 0.055, 0.11);
  g.panel(curtained ? glass(0xa5a5a1) : C.deep, x, y, z + 0.065, w, h, 0.77);
  if (curtained) {
    for (let i = 0; i < 22; i++) {
      const u = x + (i - 10.5) * (w / 22);
      g.panel(i % 3 ? 0xbebfba : 0x969a95, u, y + 0.07, z + 0.074, 0.025, h - 0.13, 0.81);
    }
  }
  for (const u of [-leaf + 0.042, leaf - 0.042, 0])
    g.box(aluminium, x + u, y, z + 0.09, u ? 0.084 : 0.113, u ? h : head, 0.08);
  for (const v of transom ? [0, head - 0.05, h - 0.089] : [0, h - 0.089])
    g.box(aluminium, x, y + v, z + 0.1, w - 0.17, 0.089, 0.079);
  for (const s of [-1, 1]) {
    const u = x + s * 0.135;
    g.post(steel, u, y + 0.11, z + 0.245, 0.023, 1.19, 8);
    for (const v of [0.15, 1.29])
      g.beam(steel, [u, y + v, z + 0.06], [u, y + v, z + 0.25], 0.024, 8);
  }
}

export function downpipe(g, x, z, top = 12.37) {
  const paint = metal(0xe4e5e2);
  g.box(paint, x, 0.085, z, 0.109, top - 0.085, 0.106);
  for (let h = 0.91; h < top; h += 2.21) g.box(0xb8bec0, x, h, z, 0.148, 0.043, 0.136);
  g.box(paint, x, top - 0.15, z, 0.2, 0.18, 0.174);
  g.box(paint, x, top + 0.03, z, 0.287, 0.078, 0.228);
}

// Nested rectangles give the same riser positions for footsteps and visible stonework.
export function steps(width, back, front, count, tread, level, wrap = true) {
  return Array.from({ length: count }, (_, i) => {
    const d = (count - i - 1) * tread;
    return { half: width / 2 + (wrap ? d : 0), back, edge: front + d, y: 0.08 + (level - 0.08) * (i + 1) / count };
  });
}

export function steppedBase(g, flight, material = granite) {
  let start = 0.06;
  for (const { half, back, edge, y } of flight) {
    const z = (back + edge) / 2, d = edge - back;
    g.box(tint(material, 0.78), 0, start, z, half * 2, y - start - 0.043, d);
    g.box(material, 0, y - 0.043, z + 0.015, half * 2 + 0.06, 0.043, d + 0.03);
    start = y;
  }
}
