import { C, stone, metal, glass, tint } from './materials.js';
import { block, facades } from './architecture.js';
import { barrier, bay, entryGlass, lights } from './exterior.js';

const sand = stone(0xeaddc6),
  accent = stone(0xd68b50),
  trim = stone(0xe5e3d7);
const frame = metal(0xedece6),
  pane = glass(0x3a585e),
  roof = metal(0x94958e);
const top = 15.56,
  storey = 3.79;

function rib(g, x, z, h, w = 0.412) {
  g.box(accent, x, 0.09, z, w, h - 0.09, 0.456);
  g.box(tint(accent, 1.075), x, 0.15, z + 0.228, w - 0.052, h - 0.157, 0.038);
  g.box(roof, x, h, z, w + 0.059, 0.086, 0.52);
}

function southEnd(g, model) {
  // At the west end the tower projects past the four-storey classroom wing.
  const high = 17.69;
  g.box(sand, -7.96, 0.02, -2.579, 4.074, high - 0.02, 8.346);
  barrier(g, model, -7.962, 0.796, 4.119, 1.638);
  for (const x of [-9.867, -6.061]) rib(g, x, 1.668, high, 0.321);
  for (let j = -1; j <= 1; j++) {
    const x = -7.97 + j * 0.89;
    bay(g, x, 11.79, 1.62, 0.881, 4.633, 0.396, 2.116, 1.167, sand, {
      frame: trim,
      pane,
      bar: 0.044,
      depth: 0.151,
      cols: 1,
      rows: [0.45, 1],
      stoneSill: false,
      solid: true,
    });
  }
  g.box(roof, -7.96, high, -2.601, 4.31, 0.157, 8.553);
  g.box(C.lime, -7.96, high + 0.123, 1.61, 4.362, 0.101, 0.272);
  // Narrow stair glazing returns into the shadow between the two heights.
  g.box(sand, -4.953, 0.05, -2.43, 2.072, 16.775, 6.033);
  barrier(g, model, -4.941, 0.42, 2.05, 0.935);
  g.box(roof, -4.96, 16.818, -2.421, 2.111, 0.127, 6.172);
  rib(g, -4.064, 0.571, 16.88, 0.291);
  for (let i = 0; i < 4; i++) {
    const y = 1.157 + storey * i;
    lights(g, -4.988, y, 0.623, 1.411, 3.206, {
      frame: 0x97a69f,
      pane: C.teal,
      bar: 0.067,
      cols: 1,
      rows: [0.298, 0.66, 1],
      solid: true,
    });
    g.box(0x838379, -4.981, y - 0.263, 0.668, 1.447, 0.24, 0.128);
  }
  g.box(sand, 2.993, 0.13, 0.051, 13.904, top - 0.13, 0.111);
  for (const x of [3.109, 9.746]) rib(g, x, 0.267, top + 0.318);
  for (const s of [-1, 1]) {
    const x = s < 0 ? -0.43 : 6.487;
    for (let i = 0; i < 4; i++) {
      const y = storey * i;
      if (i === 0 && s < 0) {
        entryGlass(g, x, 0.108, 0.18, 3.267, 2.927, { frame, pane: C.deep, pairs: 2 });
        g.box(trim, x, 3.176, 0.671, 4.957, 0.19, 1.525);
        barrier(g, model, x, 0.177, 3.324, 0.282);
      } else if (i === 2) {
        bay(g, x, y, 0.13, 6.089, storey, 5.694, 1.366, 1.26, sand, {
          frame,
          cols: 8,
          rows: [1],
          pane,
          stoneSill: trim,
          depth: 0.217,
          solid: true,
        });
      } else {
        for (const k of [-1, 1])
          bay(g, x + 1.418 * k, y, 0.128, 2.836, storey, 1.445, i === 3 ? 1.842 : 2.016, 1.01, sand, {
            cols: 2,
            rows: [0.748, 1],
            upper: 1,
            pane,
            frame,
            bar: 0.068,
            depth: 0.219,
            stoneSill: trim,
            solid: true,
          });
      }
      if (i > 0) g.box(trim, x, y + 0.02, 0.223, 6.329, 0.142, 0.327);
      if (i !== 2) for (const k of [-1, 1]) g.box(sand, x + k * 2.98, y, 0.234, 0.312, storey, 0.226);
      else for (const k of [-1, 1]) g.box(sand, x + k * 3.13, y, 0.235, 0.165, 3.79, 0.222);
    }
  }
  for (const y of [8.126, 11.076]) {
    g.box(0x746d5d, 3.56, y - 0.028, 0.349, 0.283, 0.284, 0.066);
    for (let j = 0; j < 4; j++) g.box(0xaaa596, 3.56, y + j * 0.065, 0.399, 0.278, 0.016, 0.052);
  }
  g.box(sand, 2.976, 14.869, -0.233, 13.92, 1.012, 1.143);
  g.box(roof, 2.973, 15.88, -0.236, 13.934, 0.102, 1.17);
  for (const s of [-1, 1]) {
    g.box(0x8d9187, s * 9.793, 0.07, 0.124, 0.32, 0.448, 0.187);
    g.post(C.lime, s * 9.591, 0.085, 0.463, 0.06, 15.551, 7);
  }
}

function eastWall(g, model) {
  // Only the high strip beyond the tennis roof is clearly exposed in S122.
  // Keep the lower classroom rhythm as an approximation.
  const lower = 11.44;
  const edges = [-19.753, -16.046, -12.339, -7.72, -3.31, 1.352, 6.014, 10.676, 15.338, 20];
  for (let i = 0; i < edges.length - 1; i++) {
    const x = (edges[i] + edges[i + 1]) / 2,
      w = edges[i + 1] - edges[i];
    for (let j = 0; j < 3; j++) {
      bay(g, x, j * storey, 0.031, w, storey, i < 2 ? 1.98 : 3.012, 2.004, 1.082, sand, {
        frame,
        cols: i < 2 ? 2 : 3,
        rows: [0.716, 1],
        pane,
        seed: i + j,
        depth: 0.169,
        stoneSill: trim,
      });
    }
  }
  for (const x of [edges[0], ...edges.slice(2, 5)]) rib(g, x, 0.19, 15.873, 0.483);
  for (const x of [-17.985, -14.522, -10.041, -5.483]) {
    const wide = x > -12.339;
    bay(g, x, lower, 0.032, wide ? 4.184 : 3.397, 4.116, wide ? 3.045 : 1.367, 2.246, 0.784, sand, {
      frame,
      cols: wide ? 3 : 2,
      upper: wide ? 2 : 1,
      rows: [0.627, 1],
      pane,
      bar: 0.079,
      solid: true,
      stoneSill: trim,
    });
  }
  g.box(sand, -11.52, 11.369, 0.103, 16.791, 0.071, 0.215);
  g.box(sand, -11.52, 15.557, 0.103, 16.791, 0.371, 0.198);
  g.box(sand, -11.546, 15.553, -1.768, 16.889, 0.341, 4.092);
  g.box(roof, -11.546, 15.889, -1.768, 16.914, 0.103, 4.15);
  g.box(sand, 8.36, 11.401, 0.075, 23.19, 4.164, 0.118);
  for (let i = 0; i < 10; i++) {
    const x = -1.649 + i * 2.162;
    bay(g, x, lower, 0.152, 2.132, 4.12, 1.047, 2.844, 0.387, sand, {
      frame,
      pane: glass(0x4d6d73),
      cols: 1,
      rows: [0.28, 0.761, 1],
      depth: 0.168,
      stoneSill: false,
      solid: true,
    });
    g.box(accent, x - 0.652, 11.761, 0.361, 0.225, 3.021, 0.289);
    g.box(accent, x - 0.044, 14.774, 0.366, 1.448, 0.171, 0.327);
  }
  g.box(roof, 8.244, 15.553, 0.16, 23.538, 0.123, 0.438);
  g.box(trim, 0, 0.088, 0.128, 39.98, 0.461, 0.213);
  barrier(g, model, 0, 0.118, 39.981, 0.248);
}

export function primary(g, d, model) {
  block(g, d, {
    style: 'school',
    h: top,
    floors: 4,
    wall: sand,
    pitch: 5.3,
    doorSide: null,
    top: false,
    filter: (x, z) => x < -361 || z < -210,
  });
  model.solid(d.p);
  facades(g, d.p, (w, x, z) => {
    if (z > -175) southEnd(g, model);
    if (x > -350) eastWall(g, model);
  });
}
