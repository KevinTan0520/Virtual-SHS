import { C, stone, grass, metal, M, pigment, tint } from './materials.js';
import { rect, bounds, random } from './geo.js';
import { block, door, windowBay, inscription } from './architecture.js';
import {
  chalk,
  edge,
  soffit,
  frame,
  pane,
  deck,
  guardLine,
  balustrade,
  section,
  downlights,
} from './west-detail.js';
import { link, roofOutline, roofLawn, roofCanopy, roofPlanting } from './west-plan.js';

const roofLevel = 9.21;
const roofPaving = stone(0xb5b5ae);
const baseWall = -349.67;
const hallBase = rect(-395.99, -113.45, baseWall, -83.55);
const eastBay = rect(-355.85, -83.55, link.west, link.south);

// A continuous, slightly variegated lawn. Colour changes are interpolated
// across common vertices so the same turf reads smoothly in GLB and Blender.
function lawn(g, y) {
  const { l, t, w, d } = bounds(roofLawn),
    rand = random(4139);
  const n = 38,
    m = 19;
  g.walls(0x626c47, roofLawn, y, 0.076);
  const first = g.mat.length;
  for (let i = 0; i <= n; i++)
    for (let j = 0; j <= m; j++) {
      const x = l + (w * i) / n,
        z = t + (d * j) / m;
      const f =
        0.965 +
        0.095 * rand() +
        0.046 * Math.sin(0.33 * x + 0.23 * z) +
        0.033 * Math.cos(0.47 * z - 0.18 * x);
      g.vertex([x, y + 0.076, z], [0, 1, 0], tint(grass(0x809643), f));
      if (!i || !j) continue;
      const a = first + (i - 1) * (m + 1) + j - 1,
        b = a + m + 1;
      g.idx.push(a, a + 1, b + 1, a, b + 1, b);
    }
}

function planting(g, y) {
  const rand = random(45391);
  for (const p of roofPlanting) {
    const { l, t, w, d } = bounds(p);
    g.prism(stone(0x96978a), p, y, 0.089, [], grass(0x51632d));
    const nx = Math.ceil(w / 0.78),
      nz = Math.ceil(d / 0.63);
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        const x = l + ((i + 0.5) * w) / nx,
          z = t + ((j + 0.5) * d) / nz;
        const hue = [0x718832, 0x758b3a, 0x536e31, 0x59722b, 0x637b38][Math.floor(rand() * 5)];
        g.ellipsoid(
          pigment(M.HEDGE, hue),
          x,
          y + 0.147,
          z,
          (w / nx) * 0.727,
          0.087 + rand() * 0.092,
          (d / nz) * 0.726,
          6,
          3,
          0.22,
          rand,
        );
      }
  }
}
function roofGarden(g) {
  const y = roofLevel;
  g.prism(chalk, roofOutline, 8.91, 0.21);
  g.prism(frame, roofOutline, 9.12, 0.09, [], roofPaving);
  lawn(g, y);
  planting(g, y);
  // A paved service strip with three groups of low, white parallel runs.
  const strip = rect(-370.42, -111.16, -353.48, -106.52);
  g.prism(stone(0x99988f), strip, y, 0.048, [], stone(0xd0cfc6));
  for (let k = 0; k < 14; k++) {
    const x = -370.28 + k * 1.28;
    g.box(0xb9bab3, x, y + 0.048, -108.84, 0.022, 0.008, 4.6);
    for (const z of [-110.81, -106.87]) g.box(0x93958f, x + 0.032, y + 0.052, z, 0.096, 0.015, 0.096);
  }
  for (const [x0, x1, n] of [
    [-372.11, -366.48, 3],
    [-364.92, -359.67, 2],
    [-358.29, -351.55, 3],
  ]) {
    for (let i = 0; i < n; i++) {
      const z = -108.84 + (i - (n - 1) * 0.5) * 1.23;
      const a = x0 + i * 0.14,
        b = x1 - i * 0.11;
      for (const x of [a + 0.52, b - 0.52]) g.box(edge, x, y + 0.048, z, 0.26, 0.251, 0.4);
      section(g, a, z - 0.239, b, z + 0.239, y + 0.296, 0.176, 0xe0e3e2);
      section(g, a - 0.018, z - 0.255, b + 0.018, z + 0.255, y + 0.472, 0.063, 0xfcfcf9);
    }
  }
  // Open shelter along the north side. The grey recess faces the lawn.
  const { l, r, t, b, w, x, z } = bounds(roofCanopy);
  section(g, l, t, r, b, y + 3.07, 0.33, chalk);
  section(g, l + 0.18, t + 0.18, r - 0.18, b - 0.18, y + 3.4, 0.044, stone(0x888f95));
  g.line(edge, roofCanopy, y + 3.4, 0.136, 0.126, true, 0.124);
  section(g, l, t, r, t + 0.23, y, 3.07, chalk);
  section(g, l, t + 0.23, l + 0.36, b, y, 3.07, chalk);
  section(g, r - 0.36, t + 0.23, r, t + 0.64, y, 3.07, chalk);
  section(g, r - 0.36, b - 0.35, r, b, y, 3.07, chalk);
  section(g, r - 8.44, b - 0.21, r - 2.94, b, y, 3.07, chalk);
  g.frame(x, t + 0.24, 0, () =>
    windowBay(g, 0, y + 0.115, 0.015, w - 1.35, 2.82, {
      glass: C.deep,
      bars: 12,
      frame,
      transom: 0.79,
      sill: false,
    }),
  );
  section(g, l + 0.38, t + 0.26, r - 8.46, b + 2.34, y, 0.032, stone(0x88878a));
  downlights(g, l + 0.3, z, r - 0.3, z, y + 3.07, 7);

  const run = [
    [l, b],
    [-395.82, -82.19],
    [-355.5, -82.19],
    [-355.5, -79.94],
    [-347.61, -79.94],
    [-347.61, -113.17],
    [r, -113.17],
  ];
  g.line(edge, run, y, 0.199, 0.123, false, 0.18);
  guardLine(g, run, y + 0.123, { height: 1.055, span: 1.53 });
}
// The east wall is set behind both flights. All piers and window reveals
// finish on the building side of the adjoining stair's inside stringer.
const eastWall = rect(baseWall, -106.24, link.west, link.north);
const entryCore = rect(-355.85, -83.55, -351.27, link.south);
function eastFacade(g) {
  g.prism(chalk, eastWall, 0.06, 3.65);
  g.prism(chalk, entryCore, 0.06, 3.65);
  g.frame(link.west, 0, -Math.PI / 2, () => {
    // Two pairs of classroom windows, each with a narrow side light.
    for (const u of [95.38, 102.56]) {
      windowBay(g, u, 4.99, 0.021, 3.44, 2.86, { frame, glass: C.teal, bars: 2, transom: 0.68, sill: false });
      windowBay(g, u - 2.73, 4.99, 0.021, 1.1, 2.86, {
        frame,
        glass: pane,
        bars: 1,
        transom: 0.68,
        sill: false,
      });
    }
    windowBay(g, 104.25, 0.82, 0.024, 1.18, 2.34, { frame, glass: pane, bars: 1, sill: false });
    section(g, 94.35, -0.06, 106.24, 0.051, 0.06, 0.26, C.foundation);
    for (const u of [91.15, 98.98, 106.43]) g.box(edge, u, 3.8, 0.014, 0.027, 5.11, 0.015);
  });
  g.frame(baseWall, -109.77, -Math.PI / 2, () => {
    windowBay(g, 0, 0.29, 0.025, 6.3, 3.11, { bars: 6, frame, glass: C.deep, transom: 0.79, sill: false });
    door(g, -0.28, 0.21, 0.142, 2.9, 3.11, frame, 4, C.teal);
    section(g, -3.27, 0, 3.27, 2.09, 0.06, 0.152, edge);
    downlights(g, -2.9, 1, 2.9, 1, 3.71, 3);
  });
  g.frame(-351.27, -81.65, -Math.PI / 2, () => {
    door(g, 0, 0.19, 0.014, 3.07, 3.1, frame, 4);
    downlights(g, -1.37, 2, 1.37, 2, 3.71, 3);
  });
  // An alcove at the head of the yellow walk. No sill projects over the stair.
  g.frame(link.west, -87.43, -Math.PI / 2, () => {
    windowBay(g, 0, 4.36, 0.021, 7.55, 3.46, { frame, glass: C.deep, bars: 6, transom: 0.79, sill: false });
    door(g, -0.47, link.level, 0.085, 3.06, 3.29, frame, 4, C.teal);
  });
}
export function badminton(g) {
  g.prism(chalk, hallBase, 0.04, 3.67);
  const upper = rect(-395.99, -113.45, link.west, -83.55);
  g.prism(chalk, upper, 3.71, 5.2);
  g.prism(chalk, eastBay, 3.71, 5.2);
  // Recessed upper strip facing the track.
  g.frame(-375.92, -83.55, 0, () => {
    g.box(C.foundation, 0, 0.04, 0.022, 40.11, 0.31, 0.241);
    windowBay(g, 0, 4.23, 0.025, 38.6, 3.32, {
      glass: C.deep,
      bars: 28,
      frame,
      transom: 0.83,
      thick: 0.077,
      sill: false,
    });
    for (let i = -7; i <= 7; i++) g.box(0x344448, i * 2.69, 4.15, 0.177, 0.128, 3.7, 0.238);
    section(g, -20.07, 0.018, 20.07, 1.39, deck - 0.29, 0.29, chalk);
    g.box(frame, 0, deck - 0.094, 1.39, 40.14, 0.096, 0.103);
    balustrade(g, [-17.76, 1.31], [20.07, 1.31], deck, deck, { span: 1.62 });
    g.box(soffit, 0, 7.57, 0.62, 40.14, 0.134, 1.38);
    g.box(chalk, 0, 7.69, 0.74, 40.14, 1.22, 1.72);
    g.box(frame, 0, 8.83, 1.54, 40.14, 0.084, 0.134);
  });
  eastFacade(g);
  g.frame(-396, -97.7, Math.PI / 2, () => {
    for (const j of [-2, -1, 0, 2])
      windowBay(g, j * 5.64, 4.64, 0.054, 2.95, 3.16, {
        glass: C.teal,
        frame,
        bars: 2,
        transom: 0,
        sill: false,
      });
    g.box(soffit, 4.74, 4.14, 0.35, 6.7, 3.8, 0.85);
    door(g, 4.74, deck, 0.83, 4.38, 3.13, frame, 4);
  });
  section(g, -395.99, -113.57, link.west, -113.45, deck - 0.22, 0.22, edge);
  section(g, -396.04, -113.57, -395.99, -82.92, deck - 0.22, 0.22, edge);
  roofGarden(g);
}
export function badmintonAccess(model) {
  for (const p of [hallBase, eastWall, entryCore]) model.solid(p);
  model.solid(rect(baseWall, -113.45, link.west, -83.55), [], 9.21, 3.42);
  model.solid(eastBay, [], 9.21, 3.42);
  model.solid(rect(-396.84, -96.36, -395.86, -89.55), [], 8.2, 3.98);
}
export function tennis(g, d) {
  const x = -306.9,
    z = -185.99;
  g.prism(stone(0xc1c4c4), d.p, 0.04, 6.08, [], 0x9aa0a1);
  g.frame(x, z, 0.012, () => {
    const arc = (i, u) => [u, 6.21 + 2.46 * Math.sin((Math.PI * i) / 22), -21.32 + (43.13 * i) / 22];
    for (let j = 0; j < 22; j++) {
      g.face(metal(0xb0bbc4), arc(j, -35.88), arc(j + 1, -35.88), arc(j + 1, 35.88), arc(j, 35.88));
      for (const s of [-1, 1]) {
        const a = arc(j, 35.64 * s),
          b = arc(j + 1, 35.64 * s);
        const side = [a, b, [b[0], 6, b[2]], [a[0], 6, a[2]]];
        g.face(C.lime, ...(s > 0 ? side : side.reverse()));
      }
      for (let i = -9; i <= 9; i++) g.beam(0x909ea7, arc(j, i * 3.77), arc(j + 1, i * 3.77), 0.032, 4);
    }
    // A thin zinc canopy casts a shadow above the paired clerestory and low windows.
    section(g, -36.35, 20.22, 36.35, 22.82, 5.94, 0.27, 0x57646a);
    g.box(metal(0x939fa4), 0, 6.19, 22.82, 72.72, 0.24, 0.128);
    g.box(C.grey, 0, 0.1, 20.85, 71.39, 5.94, 0.23);
    for (let i = -8; i <= 8; i++) {
      const u = i * 4.16;
      if (i === 0 || Math.abs(i) === 1 || Math.abs(i) === 7) {
        door(g, u, 0.153, 21.05, Math.abs(i) === 7 ? 2.03 : 3.74, 3.16, edge, 3, C.teal);
      } else
        windowBay(g, u, 1.54, 21.04, 3.51, 1.54, {
          bars: 3,
          frame: chalk,
          glass: C.teal,
          transom: 0,
          sill: false,
        });
      windowBay(g, u, 3.86, 21.04, 3.63, 1.37, {
        bars: 3,
        frame: chalk,
        glass: C.deep,
        transom: 0,
        sill: false,
      });
      g.box(0xd9dcde, u, 3.46, 21.17, 4.17, 0.19, 0.29);
      g.box(0x969fa3, u + 2.07, 0, 21.05, 0.184, 5.9, 0.38);
    }
    g.box(frame, 0, 5.69, 21.72, 7.6, 0.33, 2.85);
    for (const s of [-1, 1]) g.box(chalk, s * 3.58, 0.13, 22.62, 0.241, 10.11, 0.42);
    for (let i = 0; i <= 28; i++) {
      const u = -3.43 + (6.86 * i) / 28;
      if (Math.abs(u) < 1.77) g.box(edge, u, 3.6, 22.69, 0.053, 6.56, 0.103);
      else g.box(edge, u, 0.1, 22.69, 0.058, 10.06, 0.125);
    }
    for (let i = 0; i <= 37; i++) {
      const y = 0.26 + i * 0.264;
      if (y > 3.6) g.box(chalk, 0, y, 22.77, 7.07, 0.06, 0.117);
      else for (const s of [-1, 1]) g.box(chalk, 2.71 * s, y, 22.77, 1.75, 0.06, 0.12);
    }
    for (const y of [3.55, 6.31, 10.12]) g.box(chalk, 0, y, 22.74, 7.39, 0.165, 0.32);
    inscription(g, '网球中心', 0, 8.69, 23.012, 1.13, false, 0x263537, 1.43);
  });
}

export function primary(g, d) {
  const sand = stone(0xd8bc8c);
  block(g, d, {
    style: 'school',
    h: 15.56,
    floors: 4,
    wall: stone(0xe8e1d4),
    pitch: 5.3,
    doorSide: 's',
    top: false,
  });
  g.frame(-356.3, -171.46, 0.009, () => {
    g.box(edge, 0, 0.05, -0.16, 19.93, 15.54, 1.28);
    for (const x of [-8.51, -3.6, 2.2, 7.56]) g.box(sand, x, 0.26, 0.67, 0.49, 15.83, 0.6);
    for (let j = 0; j < 4; j++) {
      const y = 0.98 + j * 3.81;
      for (const x of [-6.02, -0.67, 4.96])
        windowBay(g, x, y, 0.567, 3.91, 2.13, { bars: 3, glass: C.teal, frame: chalk, transom: 0.71 });
    }
    g.box(chalk, -8.72, 0, 1.08, 1.38, 16.88, 1.23);
    g.box(C.concrete, -8.72, 16.79, -3, 2.49, 0.28, 9.23);
  });
}
