import { C, stone, metal, tint, glass } from './materials.js';
import { rect } from './geo.js';
import { facades, trim, windowBay, door, inscription, stairs } from './architecture.js';
import { link, linkOutline, linkRails, courtStair, trackStair } from './west-plan.js';
import { guardedEdge, stairway } from './west-terrace.js';

const wall = stone(0xe5d5ad),
  rib = stone(0xc6c6b5),
  pale = stone(0xf2e9d2);
const slate = metal(0x444954),
  grid = metal(0x586162);
const hall = rect(-313.15, -77.45, -275.84, -39.05);
const wing = [
  [-303.62, -38.97],
  [-292.93, -22.04],
  [-283.84, -26.84],
  [-283.72, -31.52],
  [-271.22, -31.52],
  [-271.22, -26.78],
  [-228.36, -26.57],
  [-228.25, -39.44],
  [-277.65, -39.91],
  [-275.49, -42.92],
  [-271.11, -51.18],
  [-269.31, -61.54],
  [-270.43, -69.32],
  [-273.49, -77.05],
  [-278.1, -82.82],
  [-284.32, -87.88],
  [-292.08, -93.16],
  [-300.19, -78.96],
  [-301.31, -77.02],
];

function stadiumRoof(g) {
  g.prism(wall, hall, 0.05, 16.27, [], slate);
  // Rectangular high hall and dark, longitudinally seamed roof above the lower apron.
  for (let i = 0; i < 4; i++) {
    const x = -308.48 + i * 9.33;
    g.box(tint(slate, 0.95 + (i % 2) * 0.085), x, 16.32, -58.25, 9.32, 0.245, 38.87);
    g.box(0x71777a, x - 4.64, 16.56, -58.25, 0.134, 0.146, 38.8);
    for (let j = -4; j <= 4; j++) g.box(0x555b62, x + j, 16.56, -58.25, 0.034, 0.042, 38.84);
  }
  trim(g, hall, 16.14, 0.31, 0.39, rib);
  facades(g, hall, (w, x, z) => {
    const n = 6;
    for (let j = 0; j <= n; j++) {
      const u = (j / n - 0.5) * w;
      g.box(rib, u, 0.1, 0.045, 0.38, 16.36, 0.32);
      if (j > 0 && j < n && (x < -310 || z < -72)) {
        g.post(C.mullion, u, 0.22, 0.26, 0.086, 15.79, 8);
        g.box(C.grey, u, 0.15, 0.24, 0.28, 0.58, 0.23);
      }
    }
    g.box(rib, 0, 13.47, 0.13, w, 0.28, 0.29);
    for (let j = 0; j < 30; j++) g.box(pale, ((j - 14.5) * w) / 30, 13.74, 0.19, 0.124, 0.326, 0.13);
    g.box(C.foundation, 0, 0.03, 0.08, w, 0.54, 0.19);
    if (x < -310) {
      for (const u of [-12.8, -6.4, 6.4, 12.8]) {
        windowBay(g, u, 3.39, 0.04, 4.31, 6.91, { bars: 5, transom: 0.56, glass: C.teal, frame: rib });
        g.box(pale, u, 2.93, 0.08, 4.54, 0.52, 0.38);
      }
      door(g, 0, 0.17, 0.1, 4.65, 3.48, C.trim, 4);
      g.box(pale, 0, 3.82, 1.05, 6.92, 0.28, 2.39);
    }
  });
}
function recessedEntry(g) {
  g.frame(-277.47, -26.8, 0, () => {
    g.box(C.path, 0, 0.07, -1.84, 12.59, 0.48, 6.13);
    stairs(g, 0, 1.18, 0.088, 10.18, 0.465, 3, 0.37);
    for (const s of [-1, 1]) {
      g.box(rib, 6.22 * s, 0.05, -1.95, 0.484, 10.31, 6.54);
      g.box(pale, 6.22 * s, 0.13, 1.3, 0.526, 10.43, 0.22);
      for (const x of [5, 5.47]) {
        g.beam(grid, [s * x, 0.98, 2.36], [s * x, 1.47, 1.07], 0.046, 7);
        for (const z of [1.1, 2.27]) g.post(grid, s * x, z < 2 ? 0.51 : 0.17, z, 0.032, 0.898, 7);
      }
      g.box(wall, s * 5.84, 0.1, -1.71, 0.381, 8.42, 5.87);
      for (const y of [7.23, 8.22]) {
        g.panel(C.deep, 5.86 * s, y, 1.245, 0.47, 0.52);
      }
    }
    g.box(pale, 0, 9.21, -1.79, 12.63, 0.53, 6.23);
    g.box(wall, 0, 8.39, -1.86, 12.24, 0.86, 6.16);
    g.box(C.concrete, 0, 8.29, -1.83, 12.22, 0.13, 6.16);
    for (let i = -2; i <= 2; i++) g.post(C.lamp, i * 2, 8.235, 0.47, 0.129, 0.065, 10);
    windowBay(g, 0, 4.52, -4.62, 11.27, 3.49, { glass: C.deep, bars: 8, frame: grid, transom: 0.62 });
    door(g, 0, 0.55, -4.58, 6.15, 3.11, grid, 6);
    for (const s of [-1, 1])
      windowBay(g, s * 4.44, 0.87, -4.61, 2.24, 2.76, { bars: 2, frame: grid, glass: C.deep });
    g.box(0x17605e, 0, 3.61, -4.21, 11.67, 0.877, 0.91);
    inscription(g, '上海中学体育馆', 0, 4.04, -3.716, 0.558, false, C.white, 1.45);
    g.box(pale, 8.61, 0, -2.04, 4.52, 11.48, 4.68);
    g.box(wall, 8.58, 0, 0.26, 3.85, 11.08, 0.23);
    for (const y of [0.95, 3.87, 6.69]) {
      for (const u of [8.19, 8.95])
        windowBay(g, u, y, 0.393, 0.36, 0.682, {
          bars: 1,
          transom: 0,
          sill: false,
          frame: rib,
          glass: C.deep,
        });
    }
    inscription(g, '体育馆', 8.62, 9.11, 0.418, 0.643, false, 0x825638, 1.55);
  });
}

function glazedApron(g) {
  g.frame(-298.27, -30.505, 1.007, () => {
    for (let i = -2; i <= 2; i++) {
      const x = i * 3.93;
      g.box(rib, x - 1.965, 0.1, 0.33, 0.317, 8.98, 0.81);
      for (const y of [0.49, 4.72])
        windowBay(g, x, y, 0.06, 3.56, 3.18, { bars: 3, glass: C.pane, frame: C.trim, sill: false });
    }
    g.box(pale, 0, 8.34, 0.24, 19.94, 0.41, 0.84);
    for (const s of [-1, 1]) {
      g.box(pale, 6.42 * s, 0, 1.42, 0.35, 8.94, 0.38);
      g.box(pale, 6.42 * s, 8.58, 0.72, 0.35, 0.37, 1.66);
    }
    g.box(0x8c9390, 0, 4.53, 1.56, 12.9, 4.7, 0.38);
    g.box(0x393d40, 0, 4.64, 1.78, 12.7, 4.51, 0.19);
    g.panel(0x181b22, 0, 4.74, 1.902, 12.51, 4.31);
  });
}
export function gym(g) {
  stadiumRoof(g);
  g.prism(wall, wing, 0, 8.59, [], 0x646a70);
  trim(g, wing, 8.33, 0.37, 0.39, pale);
  facades(g, wing, (w, x, z) => {
    if (z > -26 && x < -284) {
      for (const k of [-1, 0, 1]) {
        const u = (k * w) / 3;
        windowBay(g, u, 0.32, 0.094, w / 3 - 0.41, 3.41, { bars: 3, frame: C.trim, glass: C.deep });
        windowBay(g, u, 4.67, 0.094, w / 3 - 0.41, 2.62, { bars: 2, frame: grid, glass: C.pane });
        g.box(pale, u - w / 6, 0.05, 0.34, 0.31, 8.56, 0.86);
      }
      g.box(pale, 0, 8.13, 0.27, w, 0.44, 1.17);
      return;
    }
    if ((z > -33 && x < -271) || x < -301 || w < 3.6) return;
    const south = z > -29,
      n = Math.max(1, Math.round(w / (south ? 5.52 : 5.91)));
    for (let j = 0; j < n; j++) {
      const span = w / n,
        u = (j + 0.5 - n / 2) * span;
      g.box(rib, u - span / 2, 0.07, 0.201, 0.42, 8.91, 0.77);
      for (const y of [0.91, 4.89]) {
        windowBay(g, u, y, 0.032, span - 1.18, 2.83, {
          glass: glass(south ? 0x385765 : 0x45636a),
          frame: grid,
          bars: 4,
          transom: 0.67,
          sillColor: rib,
        });
      }
      if (south) g.box(pale, u, 8.23, 0.41, span, 0.37, 1.05);
    }
    g.box(C.foundation, 0, 0.03, 0.076, w, 0.48, 0.135);
  });
  glazedApron(g);
  recessedEntry(g);
  g.frame(-300.7, -18.26, 0, () => {
    for (const s of [-1, 1]) {
      const x = 6.8 * s;
      g.box(C.concrete, x, 0.1, 0, 3.95, 0.37, 0.91);
      for (let i = -2; i <= 2; i++)
        g.ellipsoid(i % 2 === 0 ? 0x416537 : 0x79903e, x + i * 0.73, 0.61, 0, 0.573, 0.39, 0.48, 8, 5);
    }
  });
}
export function gymAccess(model) {
  model.solid(hall);
  model.solid(wing);
  model.solid(rect(-271.19, -31.42, -266.5, -26.42));
  for (const s of [-1, 1]) {
    const x = -277.47 + s * 6.11;
    model.solid(rect(x - 0.42, -31.6, x + 0.42, -25.36));
    const u = -300.7 + 6.8 * s;
    model.solid(rect(u - 2, -18.72, u + 2, -17.8));
  }
  model.solid(rect(-279, -31.52, -275.94, -31.19));
  model.floors.push({
    p: rect(-282.51, -31.56, -272.44, -24.4),
    y: 0.56,
    ramp: [1, -24.43, -25.67],
    base: 0.09,
    stairs: true,
  });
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
    // The fascia terminates at the stair stringers, not across the top tread.
    g.line(pale, line, level - 0.194, 0.154, 0.204, false, 0);
  }
  for (const s of [-1, 1]) {
    const v = z + s * 5.58;
    for (let j = 0; j < 7; j++) {
      const u = x + (j - 3) * 7.35;
      g.box(C.ivory, u, 0.04, v, 0.48, underside - 0.04, 0.52);
      model.solid(rect(u - 0.24, v - 0.26, u + 0.24, v + 0.26), [], underside);
      // Centre the fittings in the six spans, never past the outside columns.
      if (j < 6) g.box(C.lamp, u + 7.35 / 2, underside - 0.064, z + s * 3.49, 1.44, 0.064, 0.21);
    }
    const u = x + s * 8.65;
    g.box(C.ivory, u, level, z, 5.2, 0.51, 6.08);
    g.box(C.sky, u, level + 0.51, z, 4.86, 0.07, 5.71);
    for (let j = -2; j <= 2; j++) g.box(grid, u + j * 1.09, level + 0.58, z, 0.083, 0.103, 5.92);
    model.solid(rect(u - 2.62, z - 3.03, u + 2.62, z + 3.03), [], level + 0.78, underside);
  }
  const returnWall = rect(east - 0.54, north + 1.32, east - 0.05, south - 0.22);
  g.prism(wall, returnWall, 0, underside);
  model.solid(returnWall, [], underside);
  model.floors.push({ p: linkOutline, y: level, overhead: true });
  // The foot of the north flight straddles the court edge and the lower path.
  const [u, v] = courtStair.bottom;
  const half = courtStair.width / 2 + 0.064;
  const sill = rect(u - half, v - 1.28, u + half, v);
  g.prism(C.concrete, sill, 0.055, courtStair.ground - 0.055, [], C.lime);
  model.floors.push({ p: sill, y: courtStair.ground });
  for (const s of [courtStair, trackStair]) stairway(g, model, s);
}
