import { C, stone, metal, glass } from './materials.js';
import { rect } from './geo.js';
import { link, linkOutline, linkRails, courtStair, trackStair } from './west-plan.js';
import { guardedEdge, stairway } from './west-terrace.js';
import { downlight } from './exterior.js';

const wall = stone(0xe8decc),
  pale = stone(0xf2eee3),
  grid = metal(0x536163),
  trim = metal(0xb2babb);

// Court-side details stop at the two stair openings. Keep the path beside the
// skylights free on the deck and the north–south passage clear underneath.
function fascia(g, line, base) {
  for (let i = 1; i < line.length; i++) {
    const [x, z] = line[i - 1],
      [u, v] = line[i];
    const w = Math.hypot(u - x, v - z);
    g.frame((x + u) / 2, (z + v) / 2, Math.atan2(v - z, u - x), () => {
      g.box(pale, 0, base - 0.57, 0, w, 0.51, 0.135);
      g.box(trim, 0, base - 0.12, 0, w, 0.076, 0.17);
      g.box(grid, 0, base - 0.49, 0, w, 0.04, 0.15);
      // The clips share the module of the original balustrade; they are
      // set inside the parapet so they cannot narrow the clear stair width.
      const panes = Math.ceil(w / 1.72);
      for (let k = 0; k < panes; k++) {
        const x = -w / 2 + ((k + 0.5) * w) / panes;
        const span = w / panes;
        g.box(trim, x, base + 0.034, 0, span - 0.041, 0.067, 0.101);
        for (const s of [-1, 1]) {
          const u = x + s * (span * 0.289);
          g.box(grid, u, base + 0.042, 0, 0.103, 0.129, 0.127);
          g.box(trim, u, base + 0.094, 0, 0.054, 0.049, 0.149);
        }
      }
      const n = Math.round(w / 2.9);
      for (let j = 1; j < n; j++) {
        const x = (j / n - 0.5) * w;
        g.box(0x9b9f98, x, base - 0.455, 0, 0.026, 0.335, 0.144);
      }
    });
  }
}

function skylight(g, u, z, level) {
  g.box(C.concrete, u, level, z, 5.2, 0.45, 6.08);
  g.box(grid, u, level + 0.45, z, 5.25, 0.062, 6.13);
  for (let i = -2; i <= 2; i++) {
    const x = u + i;
    for (const j of [-1, 1]) g.box(glass(0x7699a8), x, level + 0.51, z + 1.46 * j, 0.97, 0.07, 2.9);
  }
  for (let j = -2.5; j <= 2.5; j++) g.box(trim, u + j, level + 0.515, z, 0.061, 0.104, 5.96);
  for (const j of [-1, 0, 1]) g.box(trim, u, level + 0.513, z + j * 2.92, 5.1, 0.11, 0.082);
}

// An open passage below the two stair approaches, with a glazed guard
// tracing the full exposed perimeter of the upper landing.
export function sportsLink(g, model) {
  const { west, east, north, south, level } = link;
  const z = (north + south) * 0.5,
    x = (west + east) * 0.5;
  const underside = level - 0.55;
  g.prism(C.ivory, linkOutline, underside, 0.46);
  g.prism(0xe8ab46, linkOutline, level - 0.09, 0.09, [], 0xf2b74c);
  for (const line of linkRails) {
    guardedEdge(g, model, line, level);
    fascia(g, line, level);
  }
  for (const s of [-1, 1]) {
    const v = z + s * 5.58;
    g.box(pale, x, underside - 0.31, v, 44.65, 0.31, 0.52);
    g.box(0xc1c4bf, x, underside - 0.14, v + s * 0.14, 44.65, 0.14, 0.4);
    for (let j = 0; j < 7; j++) {
      const u = x + (j - 3) * 7.35;
      g.box(C.ivory, u, 0.04, v, 0.48, underside - 0.32, 0.52);
      g.box(C.grey, u, 0.08, v, 0.5, 0.35, 0.535);
      g.box(C.lime, u, underside - 0.48, v, 0.58, 0.18, 0.58);
      if (s === 1) g.box(pale, u, underside - 0.19, z, 0.38, 0.19, 10.65);
      model.solid(rect(u - 0.24, v - 0.26, u + 0.24, v + 0.26), [], underside);
      if (j < 6) {
        const mid = u + 7.35 / 2;
        g.box(grid, mid, underside - 0.071, z + s * 3.49, 1.54, 0.071, 0.285);
        for (const d of [-0.064, 0.064])
          g.box(C.lamp, mid, underside - 0.09, z + s * 3.49 + d, 1.4, 0.023, 0.078);
        for (const d of [-1.8, 1.8]) downlight(g, mid + d, underside, v + s * 0.91, 0.144);
      }
    }
    const u = x + s * 8.65;
    skylight(g, u, z, level);
    model.solid(rect(u - 2.62, z - 3.03, u + 2.62, z + 3.03), [], level + 0.78, underside);
  }
  const returnWall = rect(east - 0.54, north + 1.32, east - 0.05, south - 0.22);
  g.prism(wall, returnWall, 0, underside);
  model.solid(returnWall, [], underside);
  g.box(C.foundation, east - 0.31, 0.08, z + 0.55, 0.55, 0.38, 13.07);
  g.box(pale, east - 0.37, underside - 0.32, z + 0.55, 0.62, 0.32, 13.07);
  for (const d of [-5.7, -2.4, 0.9, 4.2, 7.0]) {
    g.box(trim, east - 0.55, 0.46, z + d, 0.054, underside - 0.79, 0.041);
    g.box(grid, east - 0.08, level - 0.14, z + d, 0.128, 0.32, 0.116);
  }
  // The intermediate landing and both stringers meet flush at the turn.
  const [a, b, y] = courtStair.flights[1];
  for (const s of [-1, 1]) {
    const x = a[0] + s * (courtStair.width / 2 - 0.06);
    g.box(trim, x, y - 0.239, (a[1] + b[1]) / 2, 0.126, 0.213, b[1] - a[1]);
  }
  model.floors.push({ p: linkOutline, y: level, overhead: true });
  // The foot of the north flight straddles the court edge and the lower path.
  const [u, v] = courtStair.bottom;
  const half = courtStair.width / 2 + 0.064;
  const sill = rect(u - half, v - 1.28, u + half, v);
  g.prism(C.concrete, sill, 0.055, courtStair.ground - 0.055, [], C.lime);
  model.floors.push({ p: sill, y: courtStair.ground });
  for (const s of [courtStair, trackStair]) stairway(g, model, s);
  // Steel edge trim follows each of the two rakes separately. The thin
  // channels and end shoes stop at the change in slope.
  for (const [[x0, z0], [x1, z1], y0, y1] of courtStair.flights) {
    for (const sign of [-1, 1]) {
      const u = sign * (half - 0.01);
      g.beam(trim, [x0 + u, y0 - 0.144, z0], [x1 + u, y1 - 0.144, z1], 0.035, 6);
      g.box(grid, x0 + sign * (half - 0.074), y0 - 0.061, z0 + 0.052, 0.146, 0.178, 0.122);
      for (let i = 0; i < 4; i++) {
        const t = (i + 0.5) / 4;
        g.box(0x646e70, x0 + u, y0 + (y1 - y0) * t - 0.141, z0 + (z1 - z0) * t, 0.084, 0.047, 0.055);
      }
    }
  }
}
