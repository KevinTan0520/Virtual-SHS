// Xianmian Hall. The central opening, the first two bays and the outer
// three bays sit in three different planes (S052, S057 and F113).
import { rect } from './geo.js';
import { C, M, glass, metal, pigment, stone, tint } from './materials.js';
import { roofDeck } from './architecture.js';
import { barrier, bay, entryGlass, lights, plan, stoop } from './exterior.js';
import { downpipe } from './longmen-detail.js';
import { schoolPortal } from './school-front.js';

const sand = stone(0xeaddb8), wall = stone(0xbfcbda), edge = stone(0xa5b2c2);
const buff = stone(0xf8e2af), tile = pigment(M.BRICK, 0x8e9090), trim = stone(0x9eaaae);
const frame = metal(0x425b5e), sill = stone(0xd1d9da), deck = 12.846;
const half = 25.63, end = 9.45, height = 13.219;
const sides = [-1, 1];

function windowGroup(g, u, j, w, face, seed, bars = false) {
  const y = 1.532 + 3.893 * j, h = 2.335;
  lights(g, u, y, face, w, h, {
    frame, pane: (i, row) => {
      const k = (3 * i + j * 2 + seed * 5) % 17;
      if (!row && k < 3) return glass(0x8c9796);
      return glass(k > 11 ? 0x3f5862 : 0x576f78);
    }, cols: 4, upper: 2, rows: [0.719, 1], bar: 0.068,
  });
  g.box(tint(frame, 1.1), u, y + 0.005, face + 0.065, 0.089, h - 0.008, 0.063);
  g.box(sill, u, y - 0.105, face + 0.112, w + 0.181, 0.106, 0.323);
  const low = j ? y - 1.558 : 0.554, head = y - low - 0.11;
  g.box(sand, u, low, face + 0.071, w + 0.126, head, 0.185);
  if (j) g.box(wall, u, low + 0.237, face + 0.194, w - 0.551, head - 0.465, 0.093);
  if (bars) {
    const n = 22;
    for (let i = 0; i <= n; i++)
      g.box(0x626965, u + (i / n - 0.5) * w, y, face + 0.181, 0.025, h, 0.024);
    for (const v of [0.59, 1.192, 1.756]) g.box(0x636967, u, y + v, face + 0.18, w, 0.042, 0.04);
  } else if ((seed + j) % 4 !== 2) {
    const shade = (0.14 + ((seed * 3 + j * 5) % 7) * 0.095) * h;
    for (let i = 0; i < 4; i++) {
      const a = u + (i - 1.5) * ((w - 0.07) / 4);
      const drop = Math.min(1.487, shade * (i > 1 ? 0.814 : 1));
      g.panel(glass(0x8f9e9e), a, y + h * 0.712 - drop, face + 0.029, w / 4 - 0.075, drop, 0.922);
    }
  }
}

function classroomWing(g, model, s) {
  // A broad blank pier separates the two and three window groups.
  const widths = [1.02, 0.803, 2.212, 0.805, 0.818, 1.221];
  const clear = (half + 0.36 - 3.87 - widths.reduce((a,b) => a + b)) / 5;
  let left = 3.87;
  for (const [i, w] of widths.entries()) {
    const x = s * (left + w / 2), face = i < 2 ? 0.197 : 0.026;
    const top = height + (i === 1 || i === 3 || i === 4 ? 0.091 : 0);
    g.box(wall, x, 0.058, 0.156 + face / 2, w, top - 0.058, 0.512 + face);
    g.box(trim, x, top, 0.153 + face / 2, w + 0.071, 0.156, 0.634 + face);
    if (i === 2) g.box(edge, x, 0.193, 0.431, w - 0.499, height - 0.193, 0.076);
    if (!i || i === 5) downpipe(g, x - s * (i === 5 ? 0.265 : 0.127), 0.485 + face, 12.29);
    left += w;
    if (i === 5) break;
    const u = s * (left + clear / 2);
    for (let j = 0; j < 3; j++)
      windowGroup(g, u, j, clear + 0.023, face, i + (s > 0 ? 7 : 0), s < 0 && i === 0 && !j);
    g.box(wall, u, 11.649, face + 0.075, clear + 0.015, top - 11.649, 0.203);
    left += clear;
  }
  g.box(tile, s * 14.111, 0.059, 0.254, 23.465, 0.513, 0.448);
  g.box(sill, s * 14.111, 0.568, 0.226, 23.465, 0.05, 0.529);
  barrier(g, model, s * 14.95, 0.207, 22.072, 0.731);
  // Small condensers against the base of the facade, below the classroom sills.
  for (const x of [7.687, 11.745, 15.863, 22.792]) {
    const u = x * s, z = x < 13 ? 0.795 : 0.675;
    g.box(0x8c8980, u, 0.079, z, 1.066, 0.162, 0.544);
    g.box(0xd0ccbc, u, 0.241, z, 0.977, 0.765, 0.442);
    g.panel(0x686b61, u - 0.102, 0.292, z + 0.227, 0.674, 0.649);
    for (let j = 0; j < 10; j++) g.panel(0xbcb7a9, u - 0.1, 0.341 + 0.06 * j, z + 0.238, 0.672, 0.018);
    barrier(g, model, u, z, 1.08, 0.538, 1.3);
  }
}

function west(g, model) {
  for (const s of sides) classroomWing(g, model, s);
  schoolPortal(g, model, {
    text: '先棉堂', wall, edge, trim: buff, frame, half: 3.87, inner: 2.526,
    opening: 4.39, column: 0.645, front: 2.497, door: 4.026, level: 0.577,
    steps: 3, diamonds: 9, curtains: true,
  });
  // Small heritage plaque and dark stone base on the south jamb.
  g.box(metal(0x846450), 3.45, 0.831, 1.008, 0.696, 0.504, 0.072);
  for (const s of sides) g.box(tile, s * 3.376, 0.056, 0.944, 0.984, 0.522, 0.118);
  for (const y of [0.905, 0.977, 1.139, 1.225])
    g.panel(0xe3cd9d, 3.45, y, 1.056, y > 1 ? 0.417 : 0.573, y > 1 ? 0.034 : 0.017);
}

// In S064 the left pair is on the stair landings. The right pair sits
// over the inset door. Wide blank yellow fields flank both.
function north(g, model) {
  for (const s of sides) {
    for (const [x, w] of [[3.309, 1.565], [6.087, 1.234], [9.083, 1.224]]) {
      g.box(wall, s * x, 0.049, 0.132, w, height, 0.427);
      g.box(trim, s * x, height, 0.143, w + 0.065, 0.154, 0.51);
    }
  }
  g.box(wall, 0, 0.057, 0.146, 1.227, height - 0.057, 0.426);
  const frameOpt = { cols: 2, upper: 1, frame, pane: C.deep, stoneSill: edge };
  for (const [i, low] of [3.272, 7.108].entries())
    bay(g, -1.566, low - 0.256, 0, 1.946, 3.836, 1.389, 2.043, 0.256, sand, frameOpt);
  for (const low of [5.311, 9.242])
    bay(g, 1.566, low - 1.113, 0, 1.946, 3.93, 1.437, 2.206, 1.113, sand, frameOpt);
  g.box(sand, 1.567, 3.39, 0.199, 1.94, 1.774, 0.12);
  g.box(edge, 1.567, 3.352, 0.153, 1.95, 0.104, 0.383);
  entryGlass(g, 1.567, 0.469, 0.077, 1.892, 2.88, { frame });
  g.frame(1.567, 0, 0, () => stoop(g, model, 3.282, 0.018, 0.997, 0.469, 3, 0.33, true));
  barrier(g, model, -4.426, 0.157, 10.021, 0.438);
  barrier(g, model, 5.999, 0.16, 6.938, 0.446);
  g.box(tile, -4.473, 0.055, 0.263, 10.051, 0.414, 0.276);
  g.box(tile, 5.995, 0.055, 0.263, 6.981, 0.414, 0.276);
}

function rear(g, model) {
  // The east wall is incompletely photographed. Use the classroom module
  // and keep the existing central exit rather than copying the west portal.
  const pitch = (2 * half - 0.612) / 12;
  for (let i = 0; i < 12; i++) {
    const u = (i - 5.5) * pitch;
    for (let j = 0; j < 3; j++) {
      if (!j && Math.abs(u) < 3) continue;
      bay(g, u, j * 4.116, 0, pitch, 4.116, 3.046, 2.275, 1.352, sand, {
        frame, pane: C.pane, cols: 4, upper: 2, seed: i + j, stoneSill: sill,
      });
    }
    if (i === 6) continue;
    g.box(wall, (i - 6) * pitch, 0.088, 0.118, 0.837, height - 0.088, 0.459);
  }
  g.box(wall, 6 * pitch, 0.088, 0.118, 0.837, height - 0.088, 0.459);
  g.box(wall, 0, 4.116, 0.118, 0.837, height - 4.116, 0.459);
  g.box(wall, 0, 3.37, 0.587, 4.34, 0.227, 1.744);
  entryGlass(g, 0, 0.465, 0.078, 3.537, 2.898, { frame, sidelights: 0.741 });
  stoop(g, model, 4.43, 0, 1.373, 0.465, 3);
}

function roof(g, outline) {
  g.line(wall, outline, deck, 0.373, height - deck, true, 0.347);
  g.line(trim, outline, height, 0.46, 0.143, true, 0.454);
  // Flat stair head with a horizontal north clerestory (S056 and S064).
  g.box(sand, -22.64, deck, -0.212, 5.96, 1.971, 5.921);
  g.box(edge, -22.64, deck + 1.961, -0.212, 6.34, 0.159, 6.227);
  g.box(0x787f7f, -22.64, deck + 2.111, -0.212, 6.433, 0.085, 6.32);
  g.frame(-25.633, -0.212, Math.PI / 2, () =>
    lights(g, 0, deck + 0.832, 0, 4.61, 0.824, { cols: 4, rows: [1], frame, pane: C.deep, solid: true }));
  lights(g, -24.314, deck + 0.847, 2.775, 0.873, 0.77, { cols: 1, rows: [1], frame });
  entryGlass(g, -21.071, deck, 2.772, 1.028, 1.857, { frame });
  roofDeck(g, -12.85, -5.867, 7.05, 2.437, deck);
  g.box(sand, 19.154, deck, -4.184, 5.245, 1.792, 4.442);
  g.box(edge, 19.154, deck + 1.788, -4.184, 5.577, 0.126, 4.729);
  for (let i = 0; i < 6; i++) g.panel(0x596468, 19.154, deck + 0.568 + i * 0.093, -1.937, 3.71, 0.062);
}

export function xianmian(g, d, model) {
  g.frame(68.32, 57.07, Math.PI / 2 + 0.008, () => {
    const outline = rect(-half, -end, half, end);
    g.prism(sand, outline, 0, deck, [], stone(0x96999b));
    model.solid(plan(g, outline));
    g.frame(0, end, 0, () => west(g, model));
    g.frame(-half, 0, Math.PI / 2, () => north(g, model));
    g.frame(0, -end, Math.PI, () => rear(g, model));
    g.frame(half, 0, -Math.PI / 2, () => {
      for (const x of [-9.08, -5.912, -3.138, 0, 3.138, 5.912, 9.08])
        g.box(wall, x, 0.052, 0.122, 1.22, height - 0.052, 0.425);
      for (const s of sides) {
        for (const y of [5.327, 9.237])
          bay(g, s * 1.564, y - 1, 0, 1.944, 3.909, 1.397, 2.173, 1, sand, { frame, upper: 1 });
      }
    });
    roof(g, outline);
  });
}
