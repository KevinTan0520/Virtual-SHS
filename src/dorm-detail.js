// Shared residential details. Keep the fine bars inexpensive at campus
// scale, but give them returns so they remain legible at a grazing angle.
import { C, glass, metal, stone, tint } from './materials.js';
import { bay, downlight, entryGlass, lights, stoop } from './exterior.js';
import { eave, edge, plaster } from './dorm-roof.js';
import { galleryEntry, grillePanel, shortRail } from './dorm-porch.js';

const enamel = metal(0xe4e6de),
  grille = metal(0x687374),
  lining = stone(0xd9dcd7),
  dado = stone(0xa6b1b5);
export const base = 0.484,
  rise = (eave - base) / 4,
  recess = 2.164;
const sides = [-1, 1];

export function bars(g, x, y, z, w, h, step = 0.139, m = grille) {
  const n = Math.max(2, Math.round(w / step)),
    width = Math.min(0.035, step / 4);
  for (let i = 1; i < n; i++) {
    const a = x + (i / n - 0.5) * w;
    g.panel(m, a, y, z, width, h);
    if (h > 0.84) {
      const d = width * 0.74;
      g.face(m, [a, y, z - d], [a, y, z + d], [a, y + h, z + d], [a, y + h, z - d]);
      g.face(m, [a, y, z + d], [a, y, z - d], [a, y + h, z - d], [a, y + h, z + d]);
    }
  }
  if (h > 0.64) {
    for (const v of [0.023, h * 0.51, h - 0.023]) g.box(m, x, y + v - 0.02, z - 0.017, w, 0.044, 0.063);
    for (const s of sides) g.box(m, x + s * (w / 2 - 0.034), y, z - 0.021, 0.068, h, 0.076);
  }
}

export function condenser(g, x, y, z, s = 1) {
  const cover = metal(0xcacbc2);
  g.box(cover, x, y, z + 0.245, 0.826, 0.568, 0.343);
  const a = x - s * 0.09;
  const point = (i) => [
    a + 0.225 * Math.cos((i * Math.PI) / 6),
    y + 0.286 + 0.225 * Math.sin((i * Math.PI) / 6),
    z + 0.421,
  ];
  for (let i = 0; i < 12; i++) g.face(0x465052, [a, y + 0.286, z + 0.421], point(i), point(i + 1));
  for (let i = -3; i <= 3; i++)
    g.panel(0x929892, a, y + 0.277 + i * 0.06, z + 0.43, 0.431 - 0.016 * i * i, 0.021);
  g.panel(0x797972, x + s * 0.27, y + 0.419, z + 0.422, 0.15, 0.069);
  for (const dir of sides) {
    const u = x + dir * 0.292;
    g.box(grille, u, y - 0.05, z + 0.187, 0.063, 0.058, 0.459);
    g.beam(grille, [u, y - 0.252, z - 0.025], [u, y - 0.037, z + 0.326], 0.023, 4);
  }
  g.box(C.grey, x + s * 0.461, y + 0.11, z + 0.09, 0.118, 0.091, 0.223);
}

export function roomBay(g, x, y, width, j, options = {}) {
  const { narrow = false, ac = false, seed = 0, wall = plaster, height = rise, plain = false } = options;
  const w = Math.min(width * (narrow ? 0.38 : 0.638), narrow ? 0.905 : 2.271);
  const sill = j === 0 ? (plain ? 1.346 : 1.268) : 0.927;
  const h = Math.min(1.593, height - sill - 0.146);
  bay(g, x, y, 0.013, width, height, w, h, sill, wall, {
    frame: enamel,
    pane: (k, row) => {
      const pos = (j * 3 + seed * 7 + k) % 13;
      if (!narrow && !row && pos === 3) return glass(0x969a93);
      return tint(C.pane, 0.834 + (pos % 5) * 0.069 + row * 0.047);
    },
    cols: narrow ? 1 : plain ? 3 : 2,
    upper: narrow ? 1 : 2,
    rows: [0.79, 1],
    bar: plain ? 0.076 : 0.057,
    stoneSill: plain ? null : edge,
    depth: 0.143,
  });
  if (j === 0 && !narrow && !plain) bars(g, x, y + sill, 0.188, w, h, 0.158, metal(0x858782));
  if (!narrow && !plain) g.box(edge, x, y + sill + h + 0.027, 0.208, w + 0.212, 0.084, 0.277);
  if (plain) {
    for (const v of [sill - 0.021, sill + h + 0.012])
      for (const s of sides)
        g.panel(0x7e7558, x + (s * (width + w)) / 4, y + v, 0.161, (width - w) / 2, 0.019);
    if (j === 0) g.box(dado, x, 0.072, 0.153, width, 0.562, 0.032);
  }
  if ((j > 0 || plain) && ac) {
    const s = seed % 2 === 1 ? -1 : 1;
    condenser(g, x + s * Math.min(width / 2 - 0.54, w / 2 + 0.36), y + sill - 0.626, 0.173, s);
  }
}

export function entrance(g, model, w, canopy = true) {
  const span = Math.min(3.52, w - 0.139);
  g.box(plaster, 0, 0.027, -0.104, w, base + rise - 0.222, 0.332);
  entryGlass(g, 0, base, 0.106, Math.min(1.864, w * 0.6), 2.591, {
    pane: glass(0x3b5359),
    frame: enamel,
    transom: 0.814,
  });
  if (w > 2.57) {
    // Card reader and enamel plaque. No number is legible in the wide shots.
    g.box(0x557269, -1.165, 2.539, 0.092, 0.317, 0.217, 0.07);
    g.box(grille, -1.113, 1.542, 0.136, 0.146, 0.341, 0.083);
    g.panel(0x132625, -1.113, 1.67, 0.187, 0.11, 0.169);
  }
  if (canopy) {
    g.box(edge, 0, 3.151, 0.644, w + 0.387, 0.206, 1.524);
    g.box(C.ivory, 0, 3.327, 0.647, w + 0.432, 0.077, 1.641);
    downlight(g, 0, 3.15, 0.848);
  }
  stoop(g, model, span, -0.016, 0.811, base, 3, 0.313, false, stone(0xb49c88));
}

// White door/window sets are behind the posts, with a grey dado and
// fanlights. Narrow end bays are open stair landings in the reference.
function galleryWall(g, x, y, w, seed, landing) {
  const z = -recess + 0.018;
  g.panel(lining, x, y, z, w, rise);
  g.panel(dado, x, y, z + 0.008, w, 0.894);
  g.panel(0x727b7b, x, y, z + 0.012, w, 0.111);
  if (landing) {
    lights(g, x, y + 1.07, z + 0.026, 0.633, 1.417, { cols: 1, pane: C.sky, frame: enamel });
    g.box(metal(0x995649), x + w * 0.314, y, z + 0.098, 0.092, rise, 0.095);
    return;
  }
  const n = w > 5.7 ? 2 : 1;
  const pitch = w / n;
  for (let k = 0; k < n; k++) {
    const u = x + (k - (n - 1) / 2) * pitch;
    const dir = k ? -1 : 1;
    const door = u - dir * pitch * 0.254,
      win = u + dir * pitch * 0.142;
    const doorW = Math.min(0.985, pitch * 0.345);
    g.panel(0xe9e9e6, door, y, z + 0.029, doorW + 0.095, 2.537);
    g.panel(seed % 3 ? 0x485452 : 0x606960, door, y, z + 0.047, doorW, 2.045);
    g.panel(0xe0ded0, door, y + 0.033, z + 0.053, doorW - 0.064, 1.975);
    g.panel(C.deep, door, y + 1.306, z + 0.062, 0.244, 0.329);
    g.panel(0x283f49, door, y + 2.117, z + 0.056, doorW, 0.324);
    g.panel(enamel, door + dir * 0.276, y + 0.954, z + 0.068, 0.142, 0.054);
    lights(g, win, y + 0.924, z + 0.033, pitch * 0.417, 1.609, {
      cols: 2,
      frame: enamel,
      rows: [0.722, 1],
      bar: 0.062,
      pane: C.deep,
      seed: seed + k,
    });
  }
}

// One bay per structural span. In F099 the upper rail is a short metal
// extension to an opaque wall. Full-height grilles only enclose level one.
export function gallery(g, model, w, spans, door, verges = [], kind = null) {
  let l = -w / 2;
  const openings = [];
  for (const [i, fraction] of spans.entries()) {
    const span = w * fraction,
      x = l + span / 2,
      clear = span - 0.364;
    const landing = span < 4.39;
    const sep = Math.min(2.441, clear * 0.383);
    const pairW = Math.min(2.07, sep - 0.27);
    if (span > 5.21) openings.push([x - sep / 2, pairW], [x + sep / 2, pairW]);
    else openings.push([x, Math.min(1.706, clear * 0.624)]);
    for (let j = 0; j <= 4; j++) {
      const y = base + j * rise;
      galleryWall(g, x, y, span, j * 2 + i, landing);
      if (j === 4) continue;
      if (!j && i === door) {
        g.frame(x, 0, 0, () =>
          kind
            ? galleryEntry(g, model, span - 0.252, base, kind)
            : entrance(g, model, span - 0.252, !landing),
        );
        continue;
      }
      const start = j ? y - 0.225 : 0.045;
      g.box(plaster, x, start, -0.062, span - 0.277, y + 0.954 - start, 0.211);
      g.box(edge, x, y + 0.933, -0.062, span - 0.288, 0.065, 0.259);
      const lowRail = !j && kind === 'landing' && i === spans.length - 1;
      if (j || lowRail) {
        shortRail(g, x, y + 0.99, clear, lowRail);
        g.box(tint(edge, 0.848), x, y - 0.246, -0.014, span - 0.325, 0.038, 0.177);
        if (lowRail) {
          g.box(0x91453e, x + 0.761, y + 0.697, -1.582, 0.604, 0.735, 0.218);
          g.box(0xb9584c, x + 0.761, y + 0.729, -1.461, 0.541, 0.668, 0.032);
        }
      } else {
        g.box(stone(0x696f71), x, 0.035, -0.022, span - 0.3, 0.215, 0.166);
        grillePanel(g, x, y + 1, clear, rise - 1.214);
      }
      const ceiling = y + rise - 0.224;
      downlight(g, x, ceiling, -1.098, 0.177);
      g.box(tint(C.ivory, 0.88), x, ceiling - 0.062, -1.966, span - 0.228, 0.067, 0.084);
      if (span > 4.13) {
        for (const s of sides) {
          const a = x + s * span * 0.331;
          g.box(edge, a, ceiling - 0.106, -1.118, 0.146, 0.108, 1.974);
          g.box(C.ivory, a, ceiling - 0.189, -1.087, 0.077, 0.089, 0.94);
        }
      }
    }
    const posts = [i ? l : l + 0.167];
    if (i === spans.length - 1) posts.push(l + span - 0.167);
    for (const a of posts) {
      g.box(plaster, a, 0.04, -0.12, 0.359, eave - 0.204, 0.521);
      for (let j = 1; j < 5; j++) g.box(edge, a, base + j * rise - 0.431, -1.11, 0.251, 0.221, 2.136);
    }
    if (verges.includes(i)) {
      const u = l + span;
      g.box(plaster, u, eave - 0.36, -0.492, 0.264, 3.96, 1.356);
      g.box(enamel, u, eave + 3.594, -0.49, 0.308, 0.067, 1.406);
    }
    l += span;
  }
  return openings;
}
