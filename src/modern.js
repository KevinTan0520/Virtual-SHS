import { C, stone, metal } from './materials.js';
import { TAU } from './geo.js';
import { block, windowBay, inscription, facades, roofDeck } from './architecture.js';

export function yifu(g, d) {
  block(g, d, {
    style: 'modern',
    wall: stone(0xe5dac0),
    floors: 4,
    h: 15.87,
    pitch: 4.65,
    doorSide: 'w',
    filter: (x, z, i, w) => !(x > 142 && z > 40 && z < 61),
  });
  // Curved laboratory wing and cylindrical stair tower.
  facades(
    g,
    d.p,
    (w, x, z) => {
      if (x < 140.42 || z < 40 || z > 61) return;
      for (let j = 0; j < 4; j++) {
        windowBay(g, 0, 1 + j * 3.91, 0.06, w - 0.25, 2.38, {
          bars: Math.max(2, Math.round(w / 1.37)),
          glass: C.sky,
          frame: 0x738082,
          sill: false,
        });
        g.box(C.ivory, 0, j * 3.91, 0.15, w + 0.18, 0.37, 0.38);
      }
      g.box(C.grey, -w / 2, 0.12, 0.12, 0.19, 15.84, 0.28);
    },
    false,
    0.01,
  );
  const x = 105,
    z = 32.7;
  g.post(0xe0d6bd, x, 0.05, z, 9.24, 19.37, 36);
  for (let j = 0; j < 5; j++) {
    g.post(C.grey, x, j * 3.89 + 0.06, z, 9.46, 0.31, 36);
    for (let i = 0; i < 24; i++) {
      const a = (i * TAU) / 24;
      g.frame(x, z, a, () =>
        windowBay(g, 0, j * 3.89 + 1.02, 9.2, 2.18, 2.48, {
          bars: 2,
          glass: C.pane,
          frame: C.ash,
          sill: false,
        }),
      );
    }
  }
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      g.box(C.concrete, x + sx * 7.6, 0, z + sz * 7.27, 0.71, 21.06, 0.71);
      g.box(C.concrete, x + sx * 7.6, 20.39, z, 0.68, 0.67, 15.21);
      g.box(C.concrete, x, 20.38, z + sz * 7.26, 15.71, 0.68, 0.66);
    }
  g.post(C.ivory, x, 19.4, z, 4.82, 2.26, 32);
  g.post(0x666d6b, x, 21.66, z, 4.97, 0.26, 32);
  g.ellipsoid(metal(0x9fa8ab), x, 21.86, z, 4.83, 4.7, 4.83, 32, 11, 0, null, true);
  for (let i = 0; i < 16; i++)
    g.frame(x, z, (TAU * i) / 16, () => {
      for (let t = 0; t < 9; t++) {
        const point = (a) => [
          0,
          21.91 + 4.7 * Math.sin((a * Math.PI) / 18),
          4.85 * Math.cos((a * Math.PI) / 18),
        ];
        g.beam(i === 0 ? C.ash : C.grey, point(t), point(t + 1), i === 0 ? 0.18 : 0.039, 5);
      }
    });
  g.frame(93.5, 52, Math.PI / 2, () => inscription(g, '逸夫楼', 0, 10, 0.68, 1.01, true, 0x735133));
  g.box(C.teal, 118, 6.21, 69.44, 10.89, 8.71, 1.6);
  roofDeck(g, 126.65, 60.37, 14, 2.4, 15.89, 0, 6);
  roofDeck(g, 145.15, 36, 7.6, 2.6, 15.89);
}
