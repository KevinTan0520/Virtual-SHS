import { C, metal, stone, tint } from './materials.js';

// The two red roofs both have a little triangular gable ABOVE each end hip.
// t is the fraction of the roof rise reached by the upper edge of the hip.
export function tiledRoof(g, width, depth, y, rise, t, tile = C.tile, trim = C.ivory) {
  const a = width / 2,
    b = depth / 2,
    end = a - b * t,
    r = b * (1 - t);
  const crest = y + rise,
    shoulder = y + rise * t;
  const glaze = tint(tile, 0.84),
    gutter = metal(0xd2d3c7);
  const board = 0x605048;
  g.box(trim, 0, y - 0.25, 0, width - 0.23, 0.15, depth - 0.23);
  g.box(board, 0, y - 0.1, 0, width - 0.06, 0.105, depth - 0.06);
  for (const s of [-1, 1]) {
    g.frame(0, 0, s === 1 ? 0 : Math.PI, () => {
      const hip = (x) => [x * end, shoulder, r],
        corner = (x) => [x * a, y, b];
      g.face(tile, corner(-1), corner(1), hip(1), hip(-1));
      g.face(tile, hip(-1), hip(1), [end, crest, 0], [-end, crest, 0]);
      g.face(tile, corner(1), [a, y, -b], [end, shoulder, -r], hip(1));
      g.face(stone(0x8a7769), hip(1), [end, shoulder, -r], [end, crest, 0]);
      for (const dir of [-1, 1]) {
        g.beam(glaze, [a, y + 0.04, dir * b], [end, shoulder + 0.04, dir * r], 0.101, 8);
        g.beam(glaze, [end + 0.04, shoulder, dir * r], [end + 0.04, crest, 0], 0.112, 8);
        g.beam(trim, [end + 0.05, shoulder - 0.074, dir * r], [end + 0.05, crest - 0.074, 0], 0.084, 6);
      }
      g.beam(gutter, [-a, y - 0.082, b], [a, y - 0.082, b], 0.079, 7);
      g.beam(gutter, [a, y - 0.082, -b], [a, y - 0.082, b], 0.078, 7);
      // Courses follow the sloping boundaries, including the short tiles below the gable.
      const courses = Math.round(Math.hypot(b, rise) / 0.355);
      for (let i = 1; i < courses; i++) {
        const f = i / courses,
          z = b * (1 - f),
          h = y + rise * f + 0.009;
        const x = Math.max(end, a - b * f);
        g.beam(glaze, [-x, h, z], [x, h, z], 0.026, 4);
        if (f < t) g.beam(glaze, [x, h, -z], [x, h, z], 0.025, 4);
      }
    });
  }
  g.beam(glaze, [-end - 0.15, crest, 0], [end + 0.15, crest, 0], 0.114, 10);
  for (let x = -end; x < end; x += 0.51) g.beam(glaze, [x, crest, 0], [x + 0.048, crest, 0], 0.131, 8);
}
