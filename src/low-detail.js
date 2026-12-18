import { Mesh } from './mesh.js';
import { random, TAU } from './geo.js';
import { leaf, pigment, tint, M } from './materials.js';

// Same positions and species as the high-detail scene. Reduce the repeated geometry on phones.
function sRGB(x) {
  return Math.round(255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055));
}
function sampleColor(d) {
  let r = 0,
    g = 0,
    b = 0,
    n = 0;
  for (let i = 0; i < d.m.length; i++) {
    if (d.m[i] !== M.LEAF) continue;
    r += d.c[3 * i];
    g += d.c[3 * i + 1];
    b += d.c[3 * i + 2];
    n++;
  }
  return leaf((sRGB(r / n) << 16) + (sRGB(g / n) << 8) + sRGB(b / n));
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
