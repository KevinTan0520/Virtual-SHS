import { rect } from './geo.js';
import { C, glass, grass } from './materials.js';
import { barrier, plan as sitePlan } from './exterior.js';
import { windowBay, door, facades, roofDeck, trim as cornice } from './architecture.js';
import {
  chalk,
  edge,
  ochre,
  soffit,
  frame,
  trim,
  pane,
  deck,
  classroom,
  downlights,
  section,
  guardLine,
  balustrade,
} from './west-detail.js';

// Main classroom bars sit behind the gallery. The storeys facing the track
// have a recessed fifth floor and an outer frame that projects over it.
const top = 24.3;
const bars = {
  B: { north: -127.21, south: -105.65, face: -410.64, lip: -404.18 },
  C: { north: -81.37, south: -59.6, face: -415.94, lip: -412.16 },
  D: { north: -35.54, south: -13.7, face: -417.15, lip: -412.51 },
};
function skyGarden(g, x0, x1, z0, z1, seed) {
  const w = x1 - x0,
    d = z1 - z0,
    count = Math.max(2, Math.round(w / 6.42));
  g.box(0x6b726f, (x0 + x1) / 2, top + 0.014, (z0 + z1) / 2, w, 0.117, d);
  // The aerial shows diagonal stripes of planting, pale paths and darker service strips.
  const step = (w - 4.1) / count;
  for (let i = 0; i < count; i++) {
    const u = x0 + i * step;
    const poly = (left, right) => [
      [u + left, z0],
      [u + right, z0],
      [u + right + 4.04, z1],
      [u + left + 4.04, z1],
    ];
    const c = [0x839c42, 0x6e8b4c, 0x96a344, 0x5a804b, 0xb9ae52][(i + seed) % 5];
    g.prism(0x717363, poly(0, step - 0.88), top + 0.134, 0.196, [], grass(c));
    g.flat(0xe4c995, poly(step - 0.88, step), top + 0.16);
    const t = z0 + d * 0.47;
    g.box(0x606d64, u + step * 0.5 + 1.61, top + 0.331, t, step - 0.66, 0.027, 0.144);
  }
  for (const z of [z0, z1]) g.box(edge, (x0 + x1) / 2, top + 0.023, z, w, 0.38, 0.148);
}
function roof(g, left, right, north, south, seed) {
  const z = (north + south) / 2;
  section(g, left, north, right, south, top, 0.138, 0x969b9a);
  skyGarden(g, left + 0.49, right - 0.71, z + 0.21, south - 0.45, seed);
  const count = Math.floor((right - left - 6) / 10);
  for (let j = 0; j < count; j++)
    roofDeck(g, left + 6.24 + j * 9.77, north + 4.03, 7.24, 2.08, top + 0.167, 0, 4);
  for (let j = 0; j < 3; j++)
    section(
      g,
      left + 0.35,
      z - 1.78 + j * 0.39,
      right - 2.42,
      z - 1.55 + j * 0.39,
      top + 0.133,
      0.405,
      0xacb8b8,
    );
  section(g, left + 0.52, north + 0.64, left + 4.31, z - 1.02, top + 0.163, 2.38, chalk);
  section(g, left + 0.42, north + 0.54, left + 4.41, z - 0.92, top + 2.537, 0.19, 0x9ca5a1);
  section(g, left + 4.31, north + 0.48, right - 3.08, north + 0.62, top + 0.125, 1.26, 0x818d91);
  for (let j = 0; j < 3; j++) g.box(trim, left + 3.4, top + 2.74, north + 1.9 + j * 0.62, 1.24, 0.11, 0.354);
  guardLine(
    g,
    [
      [left + 0.27, south - 0.25],
      [right - 0.36, south - 0.25],
      [right - 0.36, north + 0.25],
      [left + 0.27, north + 0.25],
    ],
    top + 0.16,
    { height: 1.05 },
  );
}

function balcony(g, wing) {
  const { north: z0, south: z1, face, lip } = bars[wing],
    w = z1 - z0,
    z = (z0 + z1) / 2;
  const x = lip - 2.36;
  // A deep shadow line and the ochre soffit continue around the classroom ends.
  for (const [base, height] of [
    [16.34, 3.94],
    [20.28, 4.02],
  ]) {
    section(g, face - 0.15, z0, x, z1, base, height, chalk);
    g.frame(x, z, -Math.PI / 2, () => {
      windowBay(g, 0, base + 0.18, 0.02, w - 0.91, height - 0.76, {
        bars: Math.round(w / 1.22),
        sill: false,
        transom: 0,
        glass: glass(0x293b43),
        frame,
      });
      for (const s of [-1, 1]) g.box(chalk, s * (w / 2 - 0.226), base, 0.94, 0.451, height, 2.6);
      for (let j = 0; j < 4; j++)
        g.box(0x242e32, (w * (j - 1.5)) / 4, base, 0.23, 0.077, height - 0.35, 0.31);
    });
    for (const s of [-1, 1])
      g.frame(x - 0.08, z + (s * w) / 2, s < 0 ? Math.PI : 0, () => {
        const extend = x - face;
        if (extend > 1.3) {
          windowBay(g, (-s * extend) / 2, base + 1.03, 0.016, extend - 0.55, 2.12, {
            bars: Math.ceil(extend / 2),
            frame,
            glass: pane,
            sill: false,
            transom: 0,
          });
          g.box(ochre, (-s * extend) / 2, base + 0.28, 0.07, extend, 0.48, 0.18);
        }
      });
    const out = base > 20 ? lip + 0.05 : lip - 0.38;
    section(g, face - 0.06, z0 - 0.13, out, z1 + 0.13, base - 0.31, 0.39, chalk);
    section(g, x - 0.22, z0 - 0.054, out - 0.071, z1 + 0.054, base + 0.081, 0.041, 0x83898a);
    section(g, x - 0.14, z0 + 0.12, out - 0.08, z1 - 0.12, base + height - 0.52, 0.25, soffit);
    downlights(g, x + 1.38, z0 + 0.3, x + 1.38, z1 - 0.3, base + height - 0.52, 9);
    guardLine(
      g,
      [
        [x + 0.14, z0 + 0.13],
        [out - 0.083, z0 + 0.13],
        [out - 0.083, z1 - 0.13],
        [x + 0.14, z1 - 0.13],
      ],
      base + 0.125,
      { height: 1.22, span: 1.63 },
    );
    g.box(frame, out, base + 0.045, z, 0.095, 0.102, w + 0.29);
  }
  section(g, face - 0.05, z0 - 0.16, lip + 0.35, z1 + 0.15, top - 0.69, 0.69, chalk);
  section(g, face - 0.05, z0 - 0.21, lip + 0.39, z1 + 0.18, top - 0.057, 0.089, frame);
  section(g, x, z0 + 0.1, lip + 0.27, z1 - 0.1, top - 0.83, 0.15, ochre);
  g.post(trim, lip - 0.52, top + 0.12, z1 - 0.55, 0.034, 2.19, 6);
  g.box(frame, lip - 0.52, top + 1.49, z1 - 0.55, 0.24, 0.135, 0.173);
}

function northWing(g, model) {
  // Main bar of A and the offset stair tower seen beyond the basketball courts.
  const x0 = -420.38,
    x1 = -363.02,
    z0 = -154.62,
    z1 = -132.42;
  const shape = [
    [x0, z0],
    [-381.7, z0],
    [-381.7, -158.56],
    [-359.32, -158.56],
    [-359.32, -141.19],
    [x1, -141.19],
    [x1, z1],
    [-410.49, z1],
    [-410.49, -127.27],
    [x0, -127.27],
  ];
  g.prism(chalk, shape, 0, top, [], 0x8f9592);
  model.solid(shape);
  facades(g, shape, (w, x, z) => {
    if (w < 3.82 || (x > -364.1 && z < -136)) return;
    barrier(g, model, 0, 0.125, w, 0.442);
    classroom(g, w, 6, top / 6);
  });
  g.frame(-359.32, -149.875, -Math.PI / 2, () => {
    g.box(edge, 0, 0.06, 0.03, 17.38, 0.43, 0.28);
    windowBay(g, -5.92, 0.52, 0.061, 1.62, 19.4, { frame, glass: pane, bars: 2, transom: 0 });
    for (let j = 1; j < 5; j++) g.box(frame, -5.92, 4.05 * j, 0.136, 1.68, 0.164, 0.19);
    g.box(chalk, 1.27, 19.8, 1.07, 15.26, 4.53, 3.14);
    windowBay(g, 1.58, 20.23, 2.69, 14.17, 3.36, { frame, bars: 11, transom: 0, glass: C.deep, sill: false });
    for (const y of [19.77, 23.76]) {
      g.box(soffit, 1.46, y - 0.17, 2.93, 15.08, 0.21, 3.12);
      g.box(chalk, 1.46, y, 3.27, 15.13, 0.57, 2.57);
    }
    g.box(chalk, -5.98, 19.76, 3.73, 0.55, 4.53, 1.42);
    balustrade(g, [-5.71, 4.34], [8.88, 4.34], 20.34, 20.34, { height: 1.18 });
    g.box(chalk, -0.18, 0.05, 0.51, 17.12, 4.05, 1.08);
    barrier(g, model, -0.18, 0.51, 17.12, 1.23, 4.1);
    windowBay(g, -0.59, 0.24, 1.12, 15.6, 3.59, { bars: 10, glass: C.deep, frame, sill: false });
  });
  // A corner canopy above the glass doors facing the elevated walk.
  g.frame(-369.42, z1, 0, () => {
    windowBay(g, 0, 4.26, 0.248, 12.27, 3.34, { frame, glass: C.deep, bars: 9, transom: 0.81, sill: false });
    door(g, 1.53, deck, 0.34, 3.6, 3.26, frame, 4);
    g.box(soffit, 0.01, 7.76, 1.46, 13.74, 0.21, 3.05);
    g.box(chalk, 0.01, 7.95, 1.46, 13.98, 0.46, 3.19);
    downlights(g, -6.81, 2.35, 6.83, 2.35, 7.76, 7);
  });
  g.frame(-359.31, -138.04, -Math.PI / 2, () => {
    g.box(chalk, 0, deck, -1.97, 16.56, 3.85, 4.2);
    windowBay(g, 0, deck + 0.048, 0.165, 16.02, 3.21, {
      frame,
      glass: C.deep,
      bars: 13,
      transom: 0.77,
      sill: false,
    });
    door(g, -1.76, deck, 0.224, 3.73, 3.18, frame, 4);
    g.box(soffit, 0, 7.75, 1.69, 17.32, 0.21, 3.92);
    g.box(chalk, 0, 7.95, 1.69, 17.43, 0.43, 4.02);
    g.box(ochre, 0, 7.79, 3.66, 17.42, 0.16, 0.083);
    downlights(g, -8.55, 2.81, 8.55, 2.81, 7.75, 9);
    guardLine(
      g,
      [
        [-8.54, 0.07],
        [-8.54, 3.51],
        [8.56, 3.51],
        [8.56, 0],
      ],
      8.4,
    );
    g.box(chalk, -8.25, deck, 1.8, 0.46, 3.77, 3.87);
    model.fixture(sitePlan(g, rect(-8.48, -0.135, -8.02, 3.735)), deck + 3.77, deck - 0.1);
  });
  roof(g, x0, -363.3, z0, z1, 1);
  section(g, -380.92, -158.43, -359.4, -154.46, top, 0.22, 0x959c9a);
  roofDeck(g, -369.4, -156.2, 14.1, 1.95, top + 0.234, 0, 7);
  g.box(0x707c84, -369.4, top + 0.13, -145, 10.3, 2.12, 0.23);
  guardLine(
    g,
    [
      [-361, -158.32],
      [-355.13, -158.32],
      [-355.13, -142.46],
      [-362.96, -142.46],
    ],
    top + 0.04,
  );
}

function rearBar(g, wing, model) {
  const { face, north, south } = bars[wing];
  const rear = -468.65,
    inside = -456.62,
    next = wing === 'B' ? -81.56 : wing === 'C' ? -35.45 : 3.82;
  const plan = [
    [rear, north],
    [face, north],
    [face, south],
    [inside, south],
    [inside, next],
    [rear, next],
  ];
  g.prism(chalk, plan, 0, top, [], 0x899193);
  model.solid(plan);
  facades(g, plan, (w, x, z, i) => {
    if (i === 4 || w < 2.7) return;
    barrier(g, model, 0, 0.125, w, 0.442);
    if (i === 1) {
      // The gallery is in front of the eastern elevation.
      classroom(g, w, 4, 4.06, 0, 5);
      g.box(0x263339, 0, 0.07, 0.18, w - 0.36, 3.64, 0.15);
      for (let j = -2; j <= 2; j++)
        windowBay(g, j * 4.13, 0.24, 0.271, 3.93, 3.09, {
          frame,
          glass: C.deep,
          transom: 0.82,
          bars: 3,
          sill: false,
        });
      door(g, 0, deck, 0.28, 3.84, 3.21, frame, 4);
      return;
    }
    if (i === 0) {
      const n = inside - rear;
      g.frame(-n / 2, 0, 0, () => classroom(g, w - n, 6, top / 6));
    } else classroom(g, w, 6, top / 6);
  });
  balcony(g, wing);
  section(g, rear, north, inside, next, top, 0.146, 0xaaa796);
  skyGarden(g, rear + 0.23, inside - 0.23, south + 0.19, next - 0.25, 3);
  guardLine(
    g,
    [
      [rear + 0.18, north],
      [rear + 0.18, next],
      [inside - 0.18, next],
      [inside - 0.18, south],
    ],
    top + 0.15,
  );
  roof(g, rear + 0.03, bars[wing].lip, north, south, wing === 'B' ? 1 : 2);
  // Overhead return between the roof gardens along the courtyard side.
  if (wing !== 'D') {
    const x = -438.63;
    section(g, x - 1.22, south - 0.17, x + 1.22, next + 0.18, top - 0.26, 0.412, chalk);
    for (const dx of [-1.17, 1.17]) balustrade(g, [x + dx, south], [x + dx, next], top + 0.15);
  }
}

export function westWing(g, d, model) {
  const wing = d.name.slice(-1);
  if (wing === 'A') return northWing(g, model);
  if (wing !== 'E') return rearBar(g, wing, model);
  // Lower southern volume, with the nearly blank stair end beside the track.
  g.prism(chalk, d.p, 0, 20.18, [], 0xa2a39b);
  model.solid(d.p);
  facades(g, d.p, (w, x, z) => {
    if (w < 3) return;
    if (x > -425 && w < 15) {
      for (let j = 0; j < 5; j++)
        windowBay(g, -0.9, 4 * j + 0.92, 0.041, 1.57, 2.21, { frame, glass: pane, transom: 0, sill: false });
      return;
    }
    if (z > 17 && w > 38) {
      const cell = w / 10;
      barrier(g, model, w / 2 - cell, 0.77, cell * 2, 1.54);
      for (let j = 0; j < 5; j++) {
        const base = j * 4.035;
        for (let k = 0; k < 10; k++) {
          const x = (k - 4.5) * cell;
          windowBay(g, x, base + 0.79, 0.026, 3.04, 2.45, {
            bars: 3,
            frame,
            glass: pane,
            sill: false,
            transom: 0,
          });
          if (k < 8) continue;
          g.box(chalk, x, base, 0.76, cell, 0.24, 1.56);
          g.box(chalk, x, base + 0.22, 1.39, cell, 0.85, 0.26);
          g.box(edge, x - cell / 2, base, 0.68, 0.19, 4.1, 1.42);
          balustrade(g, [x - cell / 2, 1.36], [x + cell / 2, 1.36], base + 0.22);
        }
      }
      return;
    }
    barrier(g, model, 0, 0.125, w, 0.442);
    classroom(g, w, 5, 4.035);
  });
  cornice(g, d.p, 20.15, 0.29, 0.29);
  for (let i = 0; i < 3; i++) roofDeck(g, -459 + 11.16 * i, 10.6, 10.2, 2.16, 20.22, 0, 4);
  guardLine(
    g,
    [
      [-468, 4.35],
      [-468, 17.42],
      [-424, 17.42],
      [-424, 6.5],
    ],
    20.31,
  );
}
