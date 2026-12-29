// Site angle 8 looks northeast at the southwestern shoulder of the
// eastern house. The two rounded stacks flank a stepped pair of rooms.
import { C, glass, metal, stone, tint } from './materials.js';
import { lights, bay } from './exterior.js';
import { base, rise, condenser } from './dorm-detail.js';
import { eave } from './dorm-roof.js';
const plaster = stone(0xf3dfb1),
  pale = stone(0xeee2c6),
  enamel = metal(0xe8e6db);
const rail = metal(0x939a9e),
  sill = stone(0xc6b18e);

function curvedBalcony(g, y, w, run, bulge, canopy) {
  const n = 16;
  const edge = (off) => {
    const r = w / 2 - off,
      d = bulge - off;
    const front = Array.from({ length: n + 1 }, (_, i) => {
      const a = (Math.PI * i) / n;
      return [-r * Math.cos(a), run + d * Math.sin(a)];
    });
    return [[-r, 0], ...front, [r, 0]];
  };
  const outer = edge(0),
    inner = edge(0.124);
  g.prism(pale, outer, y - 0.217, 0.224, [], canopy ? stone(0xb3a995) : sill);
  g.box(pale, 0, y - 0.349, run * 0.53, 0.21, 0.147, run * 1.16);
  if (canopy) {
    g.prism(plaster, [...outer, ...inner.reverse()], y - 0.009, 0.147);
    return;
  }
  g.prism(plaster, [...outer, ...inner.reverse()], y, 0.858, [], pale);
  const path = edge(0.057);
  path.forEach(([x, z], i) => {
    if (i) {
      const [a, b] = path[i - 1];
      g.beam(rail, [a, y + 1.074, b], [x, y + 1.074, z], 0.033, 6);
    }
    if (i % 4 === 1 || !i || i === path.length - 1) g.post(rail, x, y + 0.837, z, 0.018, 0.244, 6);
  });
}

export function stackOfBalconies(g, x, w, front = false) {
  const run = front ? 0.349 : 0.65,
    bulge = front ? 1.258 : 1.417;
  g.frame(x, 0, 0, () => {
    for (let j = 1; j < 5; j++) {
      const y = base + rise * j;
      curvedBalcony(g, y, w, run, bulge, false);
      lights(g, -0.457, y + 0.018, 0.033, 0.941, 2.47, {
        frame: enamel,
        cols: 1,
        rows: [0.822, 1],
        pane: C.deep,
        solid: true,
      });
      lights(g, 0.543, y + 0.924, 0.039, 0.924, 1.557, { frame: enamel, cols: 1, seed: j });
      g.post(pale, -w / 2 + 0.247, y, 0.147, 0.059, rise, 8);
    }
    curvedBalcony(g, base + rise * 5 - 0.14, w + 0.062, run, bulge + 0.034, true);
    lights(g, 0, 1.194, 0.034, 1.753, 1.798, {
      frame: enamel,
      cols: 2,
      rows: [0.76, 1],
      pane: C.pane,
      solid: true,
    });
  });
}

// The narrow reveals between projecting rooms have no regular window
// stack. They have horizontal joints and a projecting shelf per floor.
export function returnWall(g, w, hasShelf) {
  for (let j = 0; j <= 4; j++) {
    const y = base + j * rise;
    for (const v of [0.716, 2.477]) g.panel(0x9d8d72, 0, y + v, 0.017, w, 0.02);
    if (hasShelf) {
      g.box(pale, -0.12, y + 0.542, 0.324, 0.931, 0.107, 0.674);
      g.box(sill, -0.12, y + 0.472, 0.192, 0.806, 0.075, 0.41);
      g.box(0xb7ab91, -0.552, y + 0.59, 0.167, 0.044, j === 4 ? 1.79 : rise, 0.073);
    }
  }
}

export function lakeRooms(g, w, seed, n, wall) {
  const pitch = w / n;
  const openings = [];
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * pitch;
    for (let j = 0; j < 4; j++) {
      const y = j ? base + j * rise : 0,
        h = j ? rise : base + rise;
      const width = Math.min(pitch * 0.566, 1.938);
      bay(g, x, y, 0.012, pitch, h, width, 1.674, h - 2.282, wall, {
        frame: enamel,
        cols: width > 1.36 ? 3 : 2,
        upper: 2,
        rows: [0.816, 1],
        depth: 0.143,
        stoneSill: null,
        pane: tint(glass(0x677e83), 0.907 + ((i + j * 2 + seed) % 5) * 0.054),
        seed: i + j,
      });
      for (const s of [-1, 1]) {
        g.panel(0x9f8e72, x + s * (width + pitch) * 0.25, y + h - 2.294, 0.16, (pitch - width) / 2, 0.019);
        g.panel(0x9f8e72, x + s * (width + pitch) * 0.25, y + h - 0.625, 0.16, (pitch - width) / 2, 0.019);
      }
      if (j > 0 || seed === 7) {
        const s = (seed + i) % 2 ? 1 : -1;
        const u = x + s * Math.min(pitch / 2 - 0.537, width / 2 + 0.172);
        condenser(g, u, y + h - 2.754, 0.172, s);
        g.box(0xe1d9c5, u + s * 0.446, y + 0.486, 0.184, 0.044, 0.66, 0.047);
      }
    }
    openings.push([x, Math.min(1.519, pitch * 0.47)]);
  }
  // Bright tile folds over the cream soffit at the foot of each slope.
  g.box(pale, 0, eave - 0.318, 0.115, w, 0.206, 0.324);
  return openings;
}
