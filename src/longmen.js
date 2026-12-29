// Longmen Building. Local +z faces the round garden. The footprint and reference
// photographs in docs/sources.md supply the proportions.
import { circle, rect, transform } from './geo.js';
import { C, glass, stone, tint } from './materials.js';
import {
  plaster, pier, render, cap, baseTile, relief, sash, spandrel, doubleDoor, downpipe, steppedBase, steps,
} from './longmen-detail.js';
import { portico, southEntrance } from './longmen-front.js';
import { longmenRoof } from './longmen-roof.js';

const angle = 0.019;
const half = 33.1, north = -10.2, south = 7.05, wing = 23.98, end = 9.65;
const deck = 12.72, top = 13.53;
function outline(extra) {
  const x = half + extra, inner = wing - extra;
  const n = north - extra, s = south + extra, e = end + extra;
  return [[-x, n], [x, n], [x, e], [inner, e], [inner, s], [-inner, s], [-inner, e], [-x, e]];
}
const path = outline(0);
const sideDoorZ = -0.68;
const jamb = { x: 1.114, width: 0.429, depth: 0.951, cheek: 1.852 };
// The low stone cheeks constrain the side steps to one width, unlike the main stair.
const sideStairs = steps(1.826, -0.02, 1.27, 3, 0.323, 0.51, false);
const stairBay = 22.88;
const signs = [-1, 1];

function windowStack(g, x, width, seed, side, hasDoor) {
  const cols = side ? 2 : 4;
  for (let i = hasDoor ? 1 : 0; i < 3; i++) {
    const y = 1.692 + 3.907 * i;
    sash(g, x, y, width, 2.234, cols, side ? 0.757 : 0.47, { seed: seed + i * 5 });
    if (i) {
      spandrel(g, x, y - 1.637, width + 0.06, 1.51);
    } else g.box(render, x, 0.855, 0.072, width + 0.06, 0.719, 0.16);
  }
  g.box(plaster, x, 11.779, 0.078, width + 0.06, top - 11.779, 0.164);
}

function landingWindows(g, x) {
  // Short stair windows are between classroom levels. The top landing breaks the roofline.
  g.box(pier, x, 0.83, 0.099, 3.588, 13.016, 0.226);
  g.box(cap, x, 13.845, 0.092, 3.66, 0.102, 0.361);
  for (let i = 0; i < 4; i++) {
    const y = 0.928 + i * 3.633;
    sash(g, x, y, 1.28, 1.267, 2, 0.673, { z: 0.214, upper: 1, seed: i + 5 });
    if (i) spandrel(g, x, y - 2.27, 1.38, 2.144, 0.212);
  }
}

// Paired openings leave broader wall fields between classrooms.
function bays(g, l, r, openings, side = false) {
  let edge = l;
  const wall = (to) => {
    const w = to - edge;
    if (w <= 0.001) return;
    const u = edge + w / 2;
    const depth = side ? 0.264 : w < 1 ? 0.253 : 0.201;
    g.box(plaster, u, 0.865, depth / 2, w, top - 0.865, depth);
    g.box(cap, u, top, depth / 2, w + 0.035, 0.117, depth + 0.073);
  };
  for (const [x, w, type] of openings.sort((a, b) => a[0] - b[0])) {
    const span = type === 'stairs' ? 1.793 : w / 2 + 0.03;
    wall(x - span);
    if (type === 'stairs') landingWindows(g, x);
    else windowStack(g, x, w, Math.round(3.4 * Math.abs(x)) + (x < 0 ? 2 : 0), side, type === 'door');
    edge = x + span;
  }
  wall(r);
}

function frontWings(g) {
  for (const s of signs) {
    const row = (a, b, z, xs) => g.frame(0, z, 0, () => {
      bays(g, s > 0 ? a : -b, s > 0 ? b : -a, xs.map((x) => [s * x, 2.766]));
      for (const x of [a + 0.18, b - 0.18]) downpipe(g, s * x, 0.263);
    });
    row(6.145, wing, south, [8.56, 12.242, 17.59, 21.272]);
    row(wing, half, end, [26.44, 30.122]);
    // The two returns look into the shallow recesses on either side of the portico.
    g.frame(s * wing, 0, s * Math.PI / 2, () => {
      const start = south + 0.18;
      bays(g, s > 0 ? start : -end, s > 0 ? end : -start, [[s * 8.39, 1.076]], true);
    });
  }
  g.box(plaster, 0, 0.06, 7.23, 12.29, 12.74, 0.46);
  southEntrance(g);
}

function oculus(g) {
  const y = 10.847;
  // A square casement inside a round reveal. The stepped surround is flat across its top.
  const surround = [[-0.966, y], [-0.966, y + 1.015], [-0.504, y + 1.015],
    [-0.504, y + 1.623], [0.504, y + 1.623], [0.504, y + 1.015], [0.966, y + 1.015], [0.966, y]];
  relief(g, pier, surround, 0.15, 0.112);
  relief(g, glass(0x344754), circle(0, y, 0.776, 40), 0.256, 0.033);
  const profile = [[0.799, 0.139], [0.799, 0.287], [0.76, 0.324], [0.692, 0.324], [0.679, 0.289]];
  const rings = profile.map(([r, z]) => circle(0, y, r, 40).map(([u, v]) => [u, v, z]));
  for (let j = 1; j < rings.length; j++) {
    const a = rings[j - 1], b = rings[j];
    const m = [null, cap, plaster, pier, 0x7d858a][j];
    for (let i = 0; i < 40; i++) {
      const k = (i + 1) % 40;
      g.face(m, a[i], a[k], b[k], b[i]);
    }
  }
  for (const s of signs) {
    g.box(C.white, s * 0.451, y - 0.465, 0.299, 0.046, 0.93, 0.036);
    g.box(C.white, 0, y + 0.441 * s - 0.024, 0.299, 0.86, 0.048, 0.036);
  }
}

function northEntrance(g) {
  for (const s of signs) {
    const opening = [6.12, 9.76, 15.122, 18.762, 27.09, 30.73].map((x) => [s * x, 2.745]);
    opening.push([s * stairBay, 1.28, 'stairs']);
    bays(g, s < 0 ? -half : 4.21, s < 0 ? -4.21 : half, opening);
    for (const x of [4.45, 11.6, 20.79, 25.15, 32.55]) downpipe(g, s * x, 0.268, 12.42);
    g.box(plaster, s * 2.792, 0.847, 0.069, 2.834, top - 0.847, 0.164);
    g.box(pier, s * 3.488, 0.847, 0.149, 1.073, 12.777, 0.199);
    g.box(cap, s * 3.488, 13.612, 0.149, 1.17, 0.09, 0.269);
  }
  relief(g, plaster, [[-2.939, 13.38], [-2.939, 13.56], [0, 14.022],
    [2.939, 13.56], [2.939, 13.38]], -0.267, 0.405);
  relief(g, render, [[-1.375, 0.85], [-1.375, 13.79], [0, 14.009],
    [1.375, 13.79], [1.375, 0.85]], 0.018, 0.154);
  for (const s of signs)
    relief(g, cap, [[0, 14.02], [0, 14.113], [s * 3, 13.651], [s * 3, 13.558]], -0.283, 0.544);
  oculus(g);
  for (const y of [4.496, 7.748])
    sash(g, 0, y, 2.626, 1.383, 4, 0.639, { z: 0.162, upper: 2, seed: 3 });
  spandrel(g, 0, 5.956, 2.73, 1.648, 0.148);
  doubleDoor(g, 0, 0.1, 0.18, 1.74, 2.35, 0);
  for (const s of signs) {
    g.box(pier, s * 1.073, 0.087, 0.2, 0.356, 2.59, 0.239);
    g.box(cap, s * 0.957, 0.089, 0.305, 0.083, 2.4, 0.086);
    g.box(plaster, s * 1.162, 0.09, 0.31, 0.117, 2.599, 0.098);
    relief(g, cap, circle(2.4 * s, 2.467, 0.096, 12), 0.145, 0.067);
    relief(g, C.black, circle(2.4 * s, 2.467, 0.076, 12), 0.209, 0.009);
  }
  g.box(pier, 0, 2.477, 0.26, 2.55, 0.342, 0.23);
  for (let j = 0; j < 4; j++)
    g.box(j % 2 ? pier : plaster, 0, 2.702 + j * 0.098, 0.294, 1.5 + 0.052 * j, 0.093, 0.252);
  g.box(cap, 0, 2.449, 0.343, 0.4, 0.744, 0.243);
  g.box(plaster, 0, 2.473, 0.45, 0.301, 0.683, 0.07);
  // Small service panel beside the entrance.
  g.box(0x677476, -2.125, 0.089, 0.232, 0.687, 1.952, 0.173);
  g.box(0xa9b5b9, -2.125, 0.102, 0.322, 0.63, 1.874, 0.025);
  g.panel(C.charcoal, -2.125, 1.758, 0.339, 0.628, 0.017);
  g.box(C.charcoal, -1.884, 1.005, 0.35, 0.142, 0.042, 0.072);
}

function endWall(g, s) {
  // West end from north to south: two regular stacks, door, narrow stack, wide, narrow.
  // The east doorway is partly hidden by foliage. Its trim follows the west entrance.
  const x = (z) => -s * (z - sideDoorZ);
  const panes = [[-7.987, 1.925], [-4.349, 1.925], [sideDoorZ, 1.925, 'door'],
    [2.113, 1.025], [5.765, 1.925], [8.478, 1.021]];
  bays(g, Math.min(x(north), x(end)), Math.max(x(north), x(end)),
    panes.map(([z, w, type]) => [x(z), w, type]), true);
  downpipe(g, x(-9.687), 0.306);
  downpipe(g, x(3.061), 0.306);
  const stepStone = stone(0xc6afa0);
  steppedBase(g, sideStairs, stepStone);
  doubleDoor(g, 0, sideStairs.at(-1).y, 0.048, 1.644, 2.92, 0.711);
  g.box(pier, 0, 3.472, 0.456, 2.812, 0.394, 1.033);
  g.box(cap, 0, 3.865, 0.479, 2.934, 0.093, 1.097);
  g.box(plaster, 0, 3.959, 0.484, 2.975, 0.094, 1.142);
  g.post(C.lamp, 0, 3.438, 0.513, 0.162, 0.035, 12);
  for (const q of signs) {
    const u = q * jamb.x;
    g.box(stepStone, u, 0.061, jamb.cheek / 2, jamb.width + 0.063, 0.462, jamb.cheek - 0.013);
    g.box(tint(stepStone, 1.086), u, 0.523, jamb.cheek / 2, jamb.width + 0.089, 0.061, jamb.cheek);
    g.box(pier, u, 0.58, 0.424, jamb.width, 2.895, jamb.depth);
    for (let i = -2; i <= 2; i++) {
      g.box(0x98a5b1, u + i * 0.063, 0.585, 0.895, 0.038, 2.36, 0.024);
      g.box(plaster, u + i * 0.063 + 0.023, 0.585, 0.906, 0.026, 2.354, 0.035);
    }
    g.box(plaster, u, 2.999, 0.921, 0.145, 0.395, 0.096);
    g.box(plaster, u, 3.116, 0.929, 0.374, 0.151, 0.085);
    relief(g, pier, circle(u, 3.19, 0.148, 8), 0.966, 0.062);
    relief(g, plaster, circle(u, 3.19, 0.12, 8), 1.024, 0.031);
  }
  for (const [j, w] of [2.563, 2.158, 1.806].entries())
    g.box(plaster, 0, 4.053 + 0.097 * j, 0.783, w, 0.097, 0.351);
  g.box(render, 0, 4.316, 0.072, 1.985, 1.155, 0.164);
  g.box(plaster, 0, 4.379, 0.171, 1.59, 0.93, 0.067);
  // A stippled buff strip runs past the narrow windows on the south side.
  g.box(render, x(3.067), 0.868, 0.265, 0.756, 10.905, 0.019);
}

export function longmen(g) {
  g.frame(0, 0, angle, () => {
    g.prism(plaster, path, 0, deck, [], stone(0x746f6d), 0.89);
    for (const s of signs) {
      const rear = [[s * 1.1, north], [s * half, north], [s * half, sideDoorZ - 1]];
      const front = [[s * half, sideDoorZ + 1], [s * half, end], [s * wing, end],
        [s * wing, south], [s * 5.8, south]];
      for (const band of [rear, front]) {
        g.line(baseTile, band, 0.036, 0.555, 0.791, false, 0.055);
        g.line(cap, band, 0.827, 0.584, 0.043, false, 0.06);
      }
    }
    frontWings(g);
    g.frame(0, north, Math.PI, () => northEntrance(g));
    for (const s of signs)
      g.frame(s * half, sideDoorZ, -s * Math.PI / 2, () => endWall(g, s));
    longmenRoof(g, { path, deck, top, stairBay });
  });
}

export function longmenAccess(model) {
  const place = transform(0, 0, angle);
  const world = (p) => p.map(([x, z]) => place(x, z));
  model.solid(world(outline(0.17)));
  const solid = (local, x, z, w, d) => model.solid(world(
    rect(x - w / 2, z, x + w / 2, z + d).map(([u, v]) => local(u, v)),
  ));
  function landing(local, flight) {
    for (const { half, back, edge, y } of flight) {
      // Match the projecting front lip and side edges drawn by steppedBase.
      const p = rect(-half - 0.03, back, half + 0.03, edge + 0.03).map(([x, z]) => local(x, z));
      model.floors.push({ p: world(p), y });
    }
  }
  const straight = transform(0, 0, 0);
  solid(straight, 0, south, 12.29, portico.doorPlane + portico.hardwareDepth - south);
  solid(straight, 0, north - 0.45, 2.6, 0.46);
  for (const { x, w, back } of portico.piers) {
    solid(straight, x, back, w, portico.front - back + 0.08);
  }
  landing(straight, portico.steps);
  for (const s of signs) {
    const local = transform(s * half, sideDoorZ, -s * Math.PI / 2);
    for (const q of signs) solid(local, q * jamb.x, 0, jamb.width + 0.089, jamb.cheek);
    landing(local, sideStairs);
  }
}
