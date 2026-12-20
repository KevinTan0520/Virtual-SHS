import { eachEdge, TAU } from './geo.js';
import { C, metal, stone } from './materials.js';
import { cap, plaster } from './longmen-detail.js';

function flag(g, x, y, z, h) {
  g.post(metal(0xa2a89f), x, y, z, 0.052, h, 8, 0.033);
  g.ellipsoid(C.gold, x, y + h + 0.02, z, 0.096, 0.096, 0.096, 8, 4);
  const point = (t, v) => [
    x + 0.05 + t * 2.94,
    y + h - 0.23 - v * 1.96 - 0.13 * Math.sin(t * 5) + 0.1 * t,
    z + 0.2 * Math.sin(7.2 * t) - 0.1 * t + 0.06 * v,
  ];
  for (let i = 0; i < 22; i++) {
    const u = i / 22,
      v = (i + 1) / 22;
    const a = point(u, 0),
      b = point(u, 1),
      c = point(v, 1),
      d = point(v, 0);
    g.face(0xd51e19, a, b, c, d);
    g.face(0xcf201b, d, c, b, a);
  }
  for (const [u, v, r, rot] of [
    [5, 5, 3, 0],
    [10, 2, 1, 0.98],
    [12, 4, 1, 1.43],
    [12, 7, 1, 1.84],
    [10, 9, 1, 2.25],
  ]) {
    for (const side of [-1, 1]) {
      const p = (ang, size) => {
        const q = point((u + Math.sin(ang) * size) / 30, (v - Math.cos(ang) * size) / 20);
        q[2] += 0.018 * side;
        return q;
      };
      for (let j = 0; j < 5; j++) {
        const a = rot + (j * TAU) / 5;
        const b = side * TAU / 10;
        g.face(0xffdc49, p(a, r), p(a - b, r * 0.382), p(a, 0), p(a + b, r * 0.382));
      }
    }
  }
}

const membrane = stone(0x686464);
const flange = metal(0x8a8d87);
const casing = metal(0xdadad0);

function parapet(g, path, deck, top) {
  // Low dark waterproofing returns on the inner face. The two central pediments
  // have their own coping profiles.
  eachEdge(path, ([x, z], [, v], length, yaw) => {
    const isNorth = z === v && z < 0, isFront = z === v && length > 40 && z > 0;
    g.frame(x, z, yaw, () => {
      const wall = (a, b, raised) => {
        const mid = (a + b) / 2, w = b - a;
        g.box(plaster, mid, deck, 0.011, w, top - deck, 0.329);
        g.box(membrane, mid, deck, 0.182, w, top - deck - 0.058, 0.031);
        if (raised) return;
        g.box(cap, mid, top, -0.022, w, 0.094, 0.455);
        const count = Math.ceil(w / 2.72);
        for (let j = 0; j < count; j++)
          g.post(flange, a + (j + 0.5) * w / count, top + 0.09, 0.046, 0.015, 0.117, 5);
        g.box(flange, mid, top + 0.192, 0.046, w, 0.03, 0.03);
      };
      if (isFront || isNorth) {
        const w = length / 2, gap = isFront ? 6.145 : 3;
        wall(0, w - gap, false);
        wall(w - gap, w + gap, true);
        wall(w + gap, length, false);
      } else wall(0, length, false);
    });
  });
}

function roofHouse(g, x, y) {
  const z = -7.21, width = 3.37, d = 5.93;
  g.box(plaster, x, y, z, width, 2.035, d);
  g.box(membrane, x, y, z, width + 0.098, 0.203, d + 0.08);
  g.box(cap, x, y + 2.035, z, width + 0.226, 0.105, d + 0.217);
  g.box(membrane, x, y + 2.14, z, width + 0.08, 0.052, d + 0.063);
  for (const s of [-1, 1]) {
    g.frame(x + s * width / 2, z, -s * Math.PI / 2, () => {
      for (let j = -2; j <= 2; j++) {
        g.box(0xf2efdd, j * 1.047, y + 1.209, 0.022, 1.034, 0.516, 0.082);
        g.panel(C.deep, j * 1.047, y + 1.261, 0.07, 0.947, 0.411);
      }
    });
  }
  g.box(cap, x, y + 0.073, z + d / 2, 1.227, 1.835, 0.103);
  g.panel(0xc4c8c6, x, y + 0.121, z + d / 2 + 0.056, 1.087, 1.683);
  g.box(flange, x + 0.378, y + 0.981, z + d / 2 + 0.097, 0.167, 0.036, 0.112);
}

function plantGroup(g, x, y, z) {
  g.box(0x545451, x, y, z, 4.263, 0.118, 5.215);
  for (const q of [-1, 1]) {
    for (const j of [-1, 0, 1]) {
      g.frame(x + q * 0.909, z + j * 1.657, -q * Math.PI / 2, () => {
        g.box(flange, 0, y + 0.118, 0, 1.19, 0.175, 1.064);
        g.box(casing, 0, y + 0.293, 0, 1.371, 1.591, 1.022);
        g.box(0x636b6c, 0, y + 0.372, 0.51, 1.149, 1.231, 0.033);
        for (let k = -3; k <= 3; k++)
          g.panel(0x9fa6a1, k * 0.139, y + 0.387, 0.534, 0.032, 1.205);
        g.post(0xa3a89f, 0, y + 1.884, 0, 0.432, 0.053, 16);
        g.post(0x5b6564, 0, y + 1.937, 0, 0.365, 0.017, 16);
        g.post(casing, 0, y + 1.954, 0, 0.108, 0.031, 8);
        for (let k = -1; k <= 1; k++) g.box(flange, k * 0.161, y + 1.957, 0, 0.018, 0.018, 0.65);
      });
    }
  }
}

export function longmenRoof(g, { path, deck, top, stairBay }) {
  parapet(g, path, deck, top);
  for (const s of [-1, 1]) {
    roofHouse(g, s * stairBay, deck);
    plantGroup(g, s * 13.162, deck, -3.72);
    g.box(flange, s * 15.97, deck + 0.09, -3.72, 0.369, 0.139, 6.162);
    g.post(flange, s * 29.72, deck, -3.87, 0.033, 3.63, 7);
    for (const x of [5.9, 10.4, 19.66, 27.61]) {
      g.post(casing, x * s, deck, 1.53, 0.091, 0.255, 8);
      g.post(cap, x * s, deck + 0.249, 1.53, 0.147, 0.068, 8);
    }
  }
  g.box(casing, 0, deck + 0.087, -3.778, 32.236, 0.126, 0.21);
  for (let k = -7; k <= 7; k++) g.box(cap, k * 2.16, deck, -3.778, 0.173, 0.091, 0.342);
  // Small cantilevered cover over the north oculus and the flagpole fixed behind the steps.
  for (const s of [-1, 1]) g.post(flange, -1.612 + s * 0.39, deck, -9.925, 0.04, 2.168, 8);
  g.box(membrane, -1.612, 14.861, -9.942, 1.408, 0.091, 1.217);
  g.post(0x6f7269, -1.612, 14.708, -10.19, 0.166, 0.154, 10);
  g.box(0x8e8881, 0, deck, 6.492, 0.642, 0.36, 0.61);
  g.post(flange, 0, deck + 0.31, 6.73, 0.089, 3.449, 10);
  for (const h of [13.87, 15.99]) g.box(flange, 0, h, 6.791, 0.275, 0.081, 0.421);
  flag(g, 0, 16.426, 6.73, 6.078);
}
