import { hallFrame } from './paving.js';
// Heritage auditorium on the campus axis. Its coloured south entrance and
// the canopy facing the north plaza belong to two different buildings.
import { C, stone, tint, glass } from './materials.js';
import { bay } from './exterior.js';
import { hip } from './architecture.js';
import { relief } from './longmen-detail.js';
import { auditoriumFront } from './auditorium-front.js';

const buff = stone(0xefdfbf),
  edge = stone(0xd4d6cf),
  grey = stone(0xb9bcb9);
const tile = tint(C.tile, 0.96);

function roof(g) {
  const half = 14.3,
    z = 1.72,
    depth = 23.95,
    h = 11.56,
    rise = 5.12;
  hip(g, 0, z, half * 2, depth * 2, h, rise, tile, 11);
  for (const s of [-1, 1]) {
    const row = tint(tile, 0.836);
    for (let i = 1; i < 42; i++) {
      const t = i / 42,
        u = s * half * (1 - t),
        span = depth - t * 11;
      g.beam(row, [u, h + rise * t + 0.012, z - span], [u, h + rise * t + 0.012, z + span], 0.021, 4);
    }
    for (let i = 1; i < 34; i++) {
      const t = i / 34,
        v = z + s * (depth - 11 * t),
        w = half * (1 - t);
      g.beam(row, [-w, h + rise * t + 0.012, v], [w, h + rise * t + 0.012, v], 0.024, 4);
    }
    g.box(0x676760, s * 15.79, 8.25, 0, 4.74, 0.12, 54.74);
    g.box(edge, s * 18.03, 8.32, 0, 0.26, 0.45, 54.88);
    g.box(0x858880, s * 18.045, 8.77, 0, 0.341, 0.077, 54.98);
    g.box(edge, 15.73 * s, 8.25, 27.32, 4.953, 0.65, 0.277);
    g.box(edge, s * 13.436, 8.34, 0, 0.26, 3.18, 46.42);
    g.box(0x998f80, 13.49 * s, 11.16, 0.83, 0.18, 0.21, 47.82);
  }
}

// The east end of the side aisle forms the three diamond panels seen
// beside the signed entrance of the media centre.
function aisle(g, east) {
  const pitch = 5.26;
  for (let i = 0; i < 10; i++) {
    const x = (i - 4.5) * pitch;
    g.box(edge, x - 2.56, 0.08, 0.111, 0.424, 8.56, 0.4);
    if (east && i >= 7) {
      for (const y of [0.91, 3.83, 6.64]) {
        if (i === 8 && y < 6) continue;
        relief(
          g,
          edge,
          [
            [x - 1, y],
            [x, y - 0.705],
            [x + 1, y],
            [x, y + 0.705],
          ],
          0.028,
          0.076,
        );
      }
      if (i === 8) {
        g.box(grey, x, 0.06, 0.077, 4.36, 4.49, 0.129);
        g.box(0x696a63, x, 4.49, 0.433, 4.725, 0.2, 1.19);
        relief(
          g,
          0x3d443e,
          [
            [x - 0.844, 2.43],
            [x, 1.865],
            [x + 0.844, 2.43],
            [x, 2.995],
          ],
          0.143,
          0.046,
        );
      }
      continue;
    }
    for (let j = 0; j < 2; j++)
      bay(g, x, 0.427 + j * 3.89, 0.017, pitch, 3.89, 2.85, 2.38, 0.751, buff, {
        cols: 3,
        frame: 0x425255,
        pane: glass(0x466167),
        stoneSill: edge,
        seed: i + j,
      });
  }
  g.box(edge, 26.36, 0.02, 0.11, 0.412, 8.6, 0.347);
  g.box(grey, 0, 0.05, 0.067, 54.82, 0.414, 0.247);
  g.box(edge, 0, 8.17, 0, 55, 0.35, 0.42);
}

export function hall(g, d, model) {
  model.solid(d.p);
  g.frame(...hallFrame, () => {
    g.box(buff, 0, 0, 0, 36.35, 8.25, 54.8);
    g.box(stone(0xede4ce), 0, 8.25, 0, 26.8, 3.32, 49.08);
    g.box(buff, 0, 8.25, 25.89, 22.16, 3.709, 3.04);
    g.box(0x686662, 0, 11.96, 25.95, 22.24, 0.086, 3.18);
    roof(g);
    for (const s of [-1, 1]) {
      g.frame(18.18 * s, 0, (-s * Math.PI) / 2, () => aisle(g, s > 0));
      g.box(edge, 11.1 * s, 7.97, 25.977, 0.353, 4.32, 3.688);
      g.box(edge, 17.7 * s, 0.032, 27.41, 0.664, 8.75, 0.424);
      g.box(grey, 14.529 * s, 0.08, 27.442, 6.892, 0.907, 0.21);
      g.box(edge, 14.53 * s, 7.89, 27.448, 6.88, 0.256, 0.228);
      for (const u of [12.01, 15.04]) g.box(edge, s * u, 0.98, 27.431, 0.337, 7, 0.23);
    }
    g.frame(0, 27.4, 0, () => auditoriumFront(g, model));

    // Retain the fly tower footprint and height seen in the aerial.
    g.box(stone(0xe3e1d5), 0, 0, -23.4, 29, 18.8, 8.05);
    for (const s of [-1, 1]) {
      g.box(edge, s * 9.85, 8.35, -19.31, 0.52, 10.43, 0.31);
      for (const z of [-26.6, -23.4, -20.2]) g.box(edge, s * 14.57, 8.26, z, 0.34, 10.53, 0.34);
    }
    g.box(edge, 0, 18.52, -23.4, 29.72, 0.35, 8.74);
    g.box(0x68676b, 0, 18.86, -23.4, 29.8, 0.26, 8.8);
  });
}
