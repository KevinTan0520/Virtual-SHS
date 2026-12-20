import { circle, mix, rect, random } from './geo.js';
import { C, M, leaf, metal, pigment, stone, tint } from './materials.js';
import { inscription } from './architecture.js';
import { relief } from './longmen-detail.js';
import { plan } from './exterior.js';

export const alloy = metal(0xbcc1c2);
export const graphite = metal(0x465155);

// Folded metal sections wrap the piers. The opening through the middle
// matters from below and where the longer sections reach past the masonry.
export function louvres(g, x, z, w, d, y, count, pitch = 0.18, color = alloy) {
  const l = x - w / 2,
    r = x + w / 2,
    b = z - d / 2,
    f = z + d / 2;
  const outer = rect(l, b, r, f),
    inner = rect(l + 0.19, b + 0.19, r - 0.19, f - 0.19);
  const shadow = tint(color, 0.68),
    highlight = tint(color, 1.15);
  for (let i = 0; i < count; i++) {
    const base = y + i * pitch;
    g.walls(shadow, outer, base, pitch * 0.21);
    g.walls(color, outer, base + pitch * 0.21, pitch * 0.38);
    g.walls(shadow, inner, base, pitch * 0.59, true);
    g.flat(highlight, outer, base + pitch * 0.59, [inner]);
    g.flat(shadow, outer, base, [inner], true);
  }
}

export function pier(g, x, z, w, d, h, pitch, col) {
  // Recess the joints into the stone instead of drawing stripes over the face.
  g.box(tint(col, 0.56), x, 0.025, z, w - 0.024, h - 0.04, d - 0.024);
  for (let i = 0; i * pitch < h; i++) {
    const y = i * pitch;
    g.box(tint(col, 1 - ((i * 7) % 5) * 0.009), x, y, z, w, Math.min(h - y, pitch - 0.014), d);
  }
  g.box(tint(col, 0.74), x, 0.052, z, w + 0.047, 0.136, d + 0.047);
}

// A deep fascia, top and soffit follow the same section. All spans are
// ordered along local +X, including the reflected wing of a canopy.
export function roofBand(g, a, b, z, depth, at, thickness, steps = 1, color = alloy) {
  const p = (x, h, s) => [x, at(x) - h, z + (s * depth) / 2];
  const bottom = tint(color, 0.66),
    top = tint(color, 0.89);
  for (let j = 0; j < steps; j++) {
    const l = mix(a, b, j / steps),
      r = mix(a, b, (j + 1) / steps);
    const A = p(l, 0, 1),
      B = p(r, 0, 1),
      D = p(l, 0, -1),
      E = p(r, 0, -1);
    const u = p(l, thickness, 1),
      v = p(r, thickness, 1);
    const q = p(l, thickness, -1),
      t = p(r, thickness, -1);
    g.face(top, A, B, E, D);
    g.face(bottom, q, t, v, u);
    g.face(color, u, v, B, A);
    g.face(color, t, q, D, E);
    if (!j) g.face(color, q, u, A, D);
    if (j === steps - 1) g.face(color, v, t, E, B);
  }
}

export function address(g, x, y, z, number) {
  g.box(metal(0xdce3d4), x, y - 0.126, z, 0.392, 0.252, 0.043);
  g.panel(0x087461, x, y - 0.114, z + 0.024, 0.37, 0.228);
  inscription(g, number, x, y + 0.015, z + 0.028, 0.167, false, C.white);
  g.panel(C.trim, x, y - 0.084, z + 0.029, 0.253, 0.009);
}

export function trafficSigns(g, x, z) {
  g.frame(x, z, 0, () => {
    const red = 0xc32e24;
    g.post(alloy, 0, 0.076, 0, 0.036, 2.73, 8);
    for (const y of [2.124, 2.754]) {
      relief(g, alloy, circle(0, y, 0.311, 32), 0.017, 0.042);
      relief(g, red, circle(0, y, 0.295, 32), 0.059, 0.014);
      relief(g, C.white, circle(0, y, 0.24, 32), 0.073, 0.009);
    }
    inscription(g, '5', 0, 2.754, 0.085, 0.434, false, 0x161922);
    relief(
      g,
      0x25272b,
      [
        [-0.165, 2.033],
        [-0.036, 2.1],
        [0.149, 2.1],
        [0.149, 2.153],
        [-0.036, 2.153],
        [-0.165, 2.21],
      ],
      0.083,
      0.009,
    );
    g.beam(red, [-0.183, 2.307, 0.097], [0.183, 1.941, 0.097], 0.026, 6);
  });
}

export function threshold(g, width, z) {
  // Alternating rubber segments follow a low arched section across the drive.
  const n = Math.round(width / 0.263) | 1;
  g.frame(0, z, Math.PI / 2, () => {
    for (let i = 0; i < n; i++)
      roofBand(
        g,
        -0.178,
        0.178,
        ((i + 0.5 - n / 2) * width) / n,
        width / n,
        (v) => 0.158 - 1.82 * v * v,
        0.062,
        5,
        i % 2 ? 0xe9b939 : 0x333338,
      );
  });
}

function bedOutline(x, z, w, pad, curve, hedge = false) {
  const half = w / 2 - pad;
  const edge = (front, steps) =>
    Array.from({ length: steps + 1 }, (_, i) => {
      const t = i / steps,
        u = mix(-half, half, t);
      const depth = hedge ? 1.1 : 1.13 + 0.62 * Math.sin(t * Math.PI);
      return [x + u, z + (curve?.(u) ?? 0) + (front ? depth - pad : pad)];
    });
  return [...edge(false, curve ? 20 : 1), ...edge(true, curve ? 20 : 16).reverse()];
}

export function planters(g, model, beds) {
  for (const [x, z, w, curve] of beds) {
    const rim = bedOutline(x, z, w, 0, curve),
      soil = bedOutline(x, z, w, 0.103, curve);
    g.prism(stone(0xb58e77), rim, 0.062, 0.344, [], 0x544232);
    g.prism(stone(0xbe9b84), rim, 0.406, 0.057, [soil], stone(0xdec5ad));
    model.solid(plan(g, rim), [], 1.14);
  }
}

export function flowers(g, beds, north) {
  const rng = random(400989);
  const colors = north
    ? [0xe13a28, 0xef5536, 0xbf2a32, 0xf5592d, 0xff9361]
    : [0xe8aa28, 0xf2c442, 0xe37b24, 0xe9b623, 0xffdf6a];
  for (const [x, z, w, curve] of beds) {
    const l = x - w / 2,
      n = Math.floor(w / 0.37);
    const hedge = pigment(M.HEDGE, 0x476836);
    if (curve) g.prism(hedge, bedOutline(x, z, w, 0.18, curve, true), 0.408, 0.612);
    else g.box(hedge, x, 0.408, z + 0.55, w - 0.38, 0.612, 0.77);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n,
        u = l + 0.18 + t * (w - 0.36);
      const back = z + (curve?.(u - x) ?? 0);
      g.ellipsoid(leaf(0x557833), u, 0.88 + rng() * 0.063, back + 0.59, 0.32, 0.214, 0.421, 7, 4, 0.18, rng);
      const depth = 0.13 + 0.57 * Math.sin(t * Math.PI);
      g.ellipsoid(leaf(0x73883b), u, 0.484, back + 0.85 + depth / 2, 0.29, 0.148, depth / 2, 7, 4, 0.15, rng);
      for (const c of colors) {
        g.ellipsoid(
          c,
          u + (rng() - 0.5) * 0.33,
          0.62 + rng() * 0.062,
          back + 0.91 + rng() * depth * 0.7,
          0.07,
          0.047,
          0.071,
          5,
          3,
          0.18,
          rng,
        );
      }
    }
  }
}
