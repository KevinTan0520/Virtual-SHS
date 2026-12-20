import { Mesh } from './mesh.js';
import { random, TAU } from './geo.js';
import { leaf, pigment, tint, M } from './materials.js';

// Same positions and species as the high-detail scene. Reduce the repeated geometry on phones.
function sRGB(x) {
  return Math.round(255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055));
}
function sampleColor(d, start = 0, end = d.m.length) {
  let r = 0,
    g = 0,
    b = 0,
    n = 0;
  for (let i = start; i < end; i++) {
    if (d.m[i] !== M.LEAF) continue;
    r += d.c[3 * i];
    g += d.c[3 * i + 1];
    b += d.c[3 * i + 2];
    n++;
  }
  return leaf((sRGB(r / n) << 16) + (sRGB(g / n) << 8) + sRGB(b / n));
}

// At a few dozen pixels keep the asymmetry of each broadleaf tree. The tree
// generator puts the foliage of one bough together between its woody stems.
export function distantVegetation(d) {
  if (d.layer !== 'trees') return smaller(d);
  const g = new Mesh(),
    rnd = random(724 + d.id.length * 57 + Number(d.id.endsWith('0'))),
    wood = pigment(M.BARK, d.id.startsWith('plane') ? 0x8d7962 : 0x66513d);
  if (d.id.startsWith('redwood') || d.id.startsWith('cedar')) {
    const narrow = d.id.startsWith('redwood'),
      col = sampleColor(d);
    g.beam(wood, [0, 0, 0], [0, 9.62, 0], 0.193, 5, 0.04);
    for (let i = 0; i < 7; i++) {
      const y = (narrow ? 2.55 : 1.86) + i * (narrow ? 1.08 : 1.13);
      const r = (narrow ? 1.65 : 3.54) * (1 - i / 7) ** 0.74;
      g.ellipsoid(tint(col, 0.94 + i * 0.03), 0, y + 0.66, 0, r, 1.05, r, 7, 3, 0.45, rnd);
    }
  } else {
    const split = d.id.startsWith('ginkgo') ? 4.1 : /^(cherry|magnolia)/.test(d.id) ? 2.19 : 3.08;
    g.beam(wood, [0, -0.05, 0], [0, split + 3, 0], 0.28, 5, 0.11);
    for (let j = 0; j < d.m.length; ) {
      if (d.m[j] !== M.LEAF) {
        j++;
        continue;
      }
      const start = j,
        lo = [Infinity, Infinity, Infinity],
        hi = [-Infinity, -Infinity, -Infinity];
      while (d.m[j] === M.LEAF) {
        for (let a = 0; a < 3; a++) {
          lo[a] = Math.min(lo[a], d.p[j * 3 + a]);
          hi[a] = Math.max(hi[a], d.p[j * 3 + a]);
        }
        j++;
      }
      const center = lo.map((v, a) => (v + hi[a]) / 2);
      const radii = lo.map((v, a) => (hi[a] - v) * 0.5);
      const col = tint(sampleColor(d, start, j), 1.06);
      if (center[1] < split + 4.7) g.beam(wood, [0, split, 0], center, 0.12, 3, 0.04);
      g.ellipsoid(col, ...center, ...radii, 6, 3, 0.35, rnd);
    }
  }
  return { ...d, ...g.finish() };
}

export function smaller(d) {
  const g = new Mesh(),
    rnd = random(d.id.length * 122 + (d.id.endsWith('0') ? 493 : 21));
  if (d.layer === 'trees') {
    const col = tint(sampleColor(d), 1.11),
      bark = pigment(M.BARK, 0x695440);
    const narrow = d.id.startsWith('redwood'),
      spruce = d.id.startsWith('cedar');
    if (narrow || spruce) {
      g.beam(bark, [0, 0, 0], [0, 8.8, 0], 0.181, 5, 0.068);
      for (let j = 0; j < 5; j++) {
        const r = (narrow ? 1.72 : 3.15) * (1 - j * 0.159);
        g.ellipsoid(tint(col, 0.91 + j * 0.046), 0, 3.31 + j * 1.42, 0, r, 1.74, r, 7, 4, 0.59, rnd);
      }
    } else {
      const slim = d.id.startsWith('ginkgo');
      const bloom = d.id.startsWith('magnolia') || d.id.startsWith('cherry');
      const radius = slim ? 2.35 : bloom ? 3.26 : 3.85;
      g.beam(bark, [0, 0, 0], [0, 6.87, 0], 0.277, 6, 0.108);
      for (let i = 0; i < 6; i++) {
        const x = Math.cos((i * TAU) / 6) * radius * 0.58,
          z = Math.sin((i * TAU) / 6) * radius * 0.58;
        const y = (bloom ? 5.58 : 6.51) + rnd() * 1.33;
        g.beam(bark, [0, bloom ? 2.46 : 3.14, 0], [x, y, z], 0.134, 4, 0.052);
        g.ellipsoid(
          tint(col, 0.9 + 0.17 * rnd()),
          x,
          y,
          z,
          radius * 0.515,
          2.16,
          radius * 0.53,
          6,
          4,
          0.5,
          rnd,
        );
      }
      g.ellipsoid(
        tint(col, 1.079),
        0.03,
        bloom ? 7.2 : 8.44,
        0.06,
        radius * 0.72,
        bloom ? 1.88 : 2.46,
        radius * 0.75,
        8,
        5,
        0.42,
        rnd,
      );
    }
  } else if (d.id.startsWith('beds')) {
    g.ellipsoid(
      [0xf0b519, 0xffdc47, 0xb5262d, 0xd83f2c][+d.id.at(-1)],
      0,
      0.155,
      0,
      0.18,
      0.139,
      0.183,
      5,
      3,
    );
  } else if (d.id.startsWith('under')) {
    g.ellipsoid(tint(sampleColor(d), 1.07), 0, 0.44, 0, 0.82, 0.62, 0.67, 5, 3, 0.35, rnd);
  } else return d;
  return { ...d, ...g.finish() };
}
