// West portico and stepped skylights. Local +x runs south along the wall,
// +z points west across the forecourt. The apron meets path 1206310584.
import { C, glass, metal, stone, tint } from './materials.js';
import { TAU } from './geo.js';
import { inscription } from './architecture.js';
import { barrier, downlight, entryGlass, lights, stoop } from './exterior.js';
import { entranceZ, jamb, west } from './yifu-plan.js';

const ash = stone(0xc1c7c8),
  frame = metal(0x999d97),
  rail = metal(0x606971),
  dark = glass(0x253745),
  band = stone(0xf4e8c7);
const half = jamb,
  base = 4.37,
  cap = 10.22,
  depth = 2.26,
  signs = metal(0xe2ad54);
const sides = [-1, 1];

// Nine lights across, three tiers, two lights on each return. The name
// replaces the centre five panes of the middle row (C035, C044, C045).
function lantern(g) {
  const dy = (cap - base) / 3;
  g.box(0x212e39, 0, base, (depth - 3.7) / 2, half * 2 - 0.06, cap - base, depth + 3.65);
  const skin = (count, pitch, front) => {
    for (let j = 0; j < 3; j++) {
      const y = base + dy * j;
      for (let i = 0; i < count; i++) {
        if (front && j === 1 && i >= 2 && i <= 6) continue;
        const v = 0.87 + 0.05 * j + 0.034 * ((i * 3 + j) % 5);
        g.panel(tint(glass(0x354e69), v), (i + 0.5 - count / 2) * pitch, y, 0, pitch, dy, 0.82);
      }
      for (let i = 0; i <= count; i++) {
        if (front && j === 1 && i > 2 && i < 7) continue;
        g.box(frame, (i - count / 2) * pitch, y, 0.036, 0.072, dy, 0.109);
      }
    }
    for (let j = 0; j <= 3; j++)
      g.box(frame, 0, base + j * dy - 0.035, 0.043, pitch * count + 0.079, 0.07, 0.116);
  };
  g.frame(0, depth, 0, () => skin(9, (2 * half) / 9, true));
  for (const s of sides) g.frame(s * half, depth / 2, (-s * Math.PI) / 2, () => skin(2, depth / 2, false));

  const centre = (base + cap) / 2;
  g.box(stone(0xf4f1e7), 0, base + dy + 0.04, depth + 0.013, (10 * half) / 9 - 0.08, dy - 0.08, 0.068);
  inscription(g, '逸夫楼', 0, centre - 0.012, depth + 0.058, 1.045, false, signs, 1.52, 0.079);
  g.box(ash, 0, cap, depth - 0.061, 10.48, 0.19, 0.381);
  g.box(rail, 0, cap + 0.187, depth - 0.053, 10.56, 0.051, 0.397);
}

function portico(g, model) {
  const level = 0.542;
  // Ceiling and recessed lights span the whole return to the back wall.
  g.box(ash, 0, 4.12, -0.62, 10.38, 0.251, 5.932);
  g.box(0x737675, 0, 4.085, -0.62, 10.21, 0.04, 5.74);
  for (let i = -4; i <= 4; i++) {
    for (let j = -2; j <= 2; j++) {
      const x = i * 1.125,
        z = j * 1.132 - 0.61;
      g.box(0xc7c8bf, x, 4.052, z, 1.092, 0.04, 1.095);
      if (!(i % 2) && j % 2 === 0) downlight(g, x, 4.051, z, 0.147);
    }
  }
  for (const s of sides) {
    const x = s * (half + 0.53);
    g.box(ash, x, 0.069, -1.4, 1.093, 8.946, 4.47);
    g.box(C.grey, x, 0.054, -1.4, 1.148, level + 0.096, 4.514);
    g.box(metal(0xb5b8b4), x, 9.015, -1.4, 1.164, 0.085, 4.55);
    barrier(g, model, x, -1.4, 1.15, 4.54);
    // Small wall plaques face the portico, no conjectural lettering.
    g.box(metal(0x74583c), s * 4.23, 1.998, -3.511, 0.524, 0.396, 0.05);
    g.panel(metal(0xaa8359), s * 4.23, 2.035, -3.48, 0.465, 0.32);
  }
  entryGlass(g, 0, level, -3.497, 7.31, 3.376, {
    pairs: 4,
    frame: metal(0x879391),
    pane: dark,
    transom: 0.688,
  });
  stoop(g, model, 10.08, -3.55, 2.49, level, 3, 0.362, true, stone(0xbdb4a7));
  for (let i = -3; i <= 3; i++) g.box(stone(0x968d81), i * 1.27, level, -0.48, 0.014, 0.005, 5.905);
  g.box(0x645951, 0, level + 0.004, -2.581, 6.88, 0.022, 1.133);
}

// Three distinct sloping lights with opaque ends, a clerestory and an
// exposed frame on each riser. The beams stand clear of the glass.
function roofLights(g) {
  const w = 10.21;
  for (let j = 0; j < 3; j++) {
    const front = depth - j * 3.586,
      back = front - 3.586;
    const bottom = cap + 0.18 + j * 3.088,
      top = bottom + 1.878;
    const p = (x, f, h = 0) => [x, bottom + f * (top - bottom) + h, front + f * (back - front)];
    g.box(band, 0, 8.58, (front + back) / 2 - 0.051, w - 0.102, bottom - 8.58, front - back - 0.09);
    g.box(ash, 0, bottom - 0.135, front, w + 0.206, 0.167, 0.168);
    for (const s of sides) {
      const x = (s * w) / 2;
      g.face(band, p(x, s < 0 ? 0 : 1), p(x, s < 0 ? 1 : 0), [x, bottom, back]);
      g.box(ash, s * (w / 2 + 0.212), 8.57, back + 0.098, 0.504, top - 8.57 + 0.575, 0.575);
      g.box(ash, s * (w / 2 + 0.212), top + 0.053, back - 1.718, 0.492, 0.521, 3.618);
    }
    for (let i = 0; i < 12; i++) {
      const x = ((i - 6) * w) / 12,
        u = x + w / 12;
      g.face(tint(glass(0x6a8089), 0.86 + (i % 4) * 0.051), p(x, 0), p(u, 0), p(u, 1), p(x, 1));
      g.beam(frame, p(x, 0, 0.038), p(x, 1, 0.038), 0.045, 5);
    }
    for (const f of [0.33, 0.66, 1]) g.beam(rail, p(-w / 2, f, 0.01), p(w / 2, f, 0.01), 0.034, 4);
    for (const s of sides) g.beam(ash, p((s * w) / 2, 0, 0.035), p((s * w) / 2, 1, 0.035), 0.147, 4);
    g.box(ash, 0, top + 0.016, back + 0.119, w + 0.929, 0.565, 0.608);
    g.box(ash, 0, top + 0.09, back + 0.111, 0.418, 1.17, 0.45);
    lights(g, 0, top + 0.518, back + 0.075, w, 0.626, {
      cols: 14,
      rows: [1],
      pane: dark,
      frame: C.trim,
      bar: 0.045,
    });
  }
  g.box(ash, 0, 19.603, -9.526, w + 0.911, 0.52, 2.114);
  // Open rectangle above the highest sawtooth.
  for (const s of sides) {
    g.box(ash, s * 5.32, 19.18, -10.218, 0.526, 2.07, 0.524);
    g.box(ash, s * 5.32, 20.836, -7.32, 0.485, 0.524, 6.29);
    g.box(ash, s * 5.32, 15.86, -4.358, 0.523, 5.37, 0.502);
  }
  for (const z of [-4.36, -10.22]) g.box(ash, 0, 20.8, z, 10.59, 0.57, 0.521);
  g.box(ash, 0, 20.833, -7.3, 0.321, 0.524, 5.86);
}

function observatory(g) {
  const radius = 3.68,
    y = 22.032;
  g.post(C.grey, 0, 19.244, 0, 4.056, 0.39, 48);
  g.post(ash, 0, 19.63, 0, 3.629, 2.095, 48);
  for (let i = 0; i < 20; i++) {
    g.frame(0, 0, (TAU * i) / 20, () => {
      g.box(rail, 0, 20.08, 3.608, 0.791, 0.659, 0.166);
      for (let j = 0; j < 4; j++) g.box(frame, 0, 20.144 + j * 0.144, 3.713, 0.792, 0.061, 0.114);
    });
  }
  g.post(rail, 0, 21.672, 0, radius + 0.17, 0.296, 48);
  g.post(frame, 0, 21.965, 0, radius + 0.205, 0.114, 48);
  g.ellipsoid(metal(0x9ca9b4), 0, y, 0, radius, radius, radius, 48, 16, 0, null, true);
  // Raised shutter runs over the crown on two parallel tracks.
  const sweep = (x, angle, r) => [x, y + Math.cos(angle) * r, Math.sin(angle) * r];
  for (let i = 0; i < 24; i++)
    g.frame(0, 0, (TAU * i) / 24, () => {
      for (let j = 0; j < 12; j++) {
        const a = (j * Math.PI) / 24;
        g.beam(rail, sweep(0, a, radius + 0.014), sweep(0, a + Math.PI / 24, radius + 0.014), 0.028, 4);
      }
    });
  g.frame(0, 0, -0.27, () => {
    for (let j = -16; j < 16; j++) {
      const a = (j * Math.PI) / 32,
        b = a + Math.PI / 32;
      const p = (s, angle, h) => sweep(s * 0.958, angle, radius + h);
      g.face(metal(0x8396aa), p(-1, a, 0.173), p(-1, b, 0.173), p(1, b, 0.173), p(1, a, 0.173));
      for (const s of sides) {
        const u = s > 0 ? a : b,
          v = s > 0 ? b : a;
        g.face(rail, p(s, u, -0.19), p(s, u, 0.18), p(s, v, 0.18), p(s, v, -0.19));
        g.beam(frame, p(s, a, 0.183), p(s, b, 0.183), 0.057, 5);
      }
      if (!(j % 4)) g.beam(rail, p(-1, a, 0.175), p(1, a, 0.175), 0.023, 4);
    }
  });
}

export function westEntrance(g, model) {
  g.frame(west, entranceZ, Math.PI / 2, () => {
    portico(g, model);
    lantern(g);
    roofLights(g);
    g.frame(-4.89, -14.42, 0, () => observatory(g));
  });
}
