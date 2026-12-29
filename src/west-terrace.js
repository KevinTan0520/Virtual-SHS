import { C, stone, pigment, M, leaf, grass } from './materials.js';
import { circle, rect, dist, transform, direction, bounds, eachEdge } from './geo.js';
import {
  chalk,
  deck,
  frame,
  soffit,
  trim,
  section,
  guardLine,
  balustrade,
  planter,
  slats,
} from './west-detail.js';
import { podium, lightwells, terraceStairs } from './west-plan.js';

const yellow = pigment(M.DECK, 0xf7bb4e),
  concrete = stone(0xcdcdc5);
export function guardedEdge(g, model, points, base = deck) {
  guardLine(g, points, base);
  eachEdge(
    points,
    (a, b) => {
      const local = transform(...a, direction(a, b));
      model.solid(
        rect(0, -0.064, dist(a, b), 0.064).map((pt) => local(...pt)),
        [],
        base + 1.23,
        base - 0.49,
      );
    },
    false,
  );
}
export function stairway(g, model, stairs) {
  for (const [i, flight] of stairs.flights.entries()) stairSection(g, model, stairs.width, flight, i > 0);
}
function stairSection(g, model, width, [a, b, ground, level, n], overhead) {
  const angle = direction(b, a) - Math.PI / 2,
    local = transform(...b, angle);
  const length = dist(a, b),
    rise = level - ground;
  const zone = (x0, z0, x1, z1) => rect(x0, z0, x1, z1).map((p) => local(...p));
  g.frame(...b, angle, () => {
    // The concrete stops at the inside of the rail shoe. On a slope the
    // bottom of a glass panel must not slice through the tread nosings.
    const d = length / (n || 1),
      w = width / 2 - 0.061;
    if (!n) g.flat(concrete, rect(-w, 0, w, length), level);
    for (let j = 0; j < n; j++) {
      const h = level - (rise * j) / n,
        z = d * (j + 1);
      let previous = z - d;
      for (const [end, mat] of [
        [z - 0.058, j % 2 ? concrete : C.lime],
        [z - 0.034, 0x777f7c],
        [z, 0xf2eee4],
      ]) {
        g.face(mat, [-w, h, previous], [-w, h, end], [w, h, end], [w, h, previous]);
        previous = end;
      }
      g.panel(concrete, 0, h - rise / n, z, 2 * w, rise / n);
      for (const s of [-1, 1]) {
        const face = [
          [s * w, h, z - d],
          [s * w, h, z],
          [s * w, h - rise / n, z],
        ];
        g.face(chalk, ...(s === 1 ? face : face.reverse()));
      }
    }
    g.face(
      edge,
      [-w, level - 0.247, 0],
      [w, level - 0.247, 0],
      [w, ground - 0.247, length],
      [-w, ground - 0.247, length],
    );
    for (const s of [-1, 1]) {
      const x = (s * width) / 2;
      const span = 1.38,
        pieces = Math.ceil(length / span);
      // The upper landing supplies the starting post, including at intermediate turns.
      balustrade(g, [x, 0], [x, length], level, ground, { span, startPost: false });
      const outside = x + s * 0.061,
        inside = s * w;
      const strip = [
        [inside, level, 0],
        [outside, level, 0],
        [outside, ground, length],
        [inside, ground, length],
      ];
      const soffit = strip.map(([u, h, z]) => [u, h - 0.247, z]);
      const face = (mat, points) => g.face(mat, ...(s === 1 ? points.reverse() : points));
      face(frame, strip.slice());
      face(concrete, soffit.slice().reverse());
      face(concrete, [strip[1], soffit[1], soffit[2], strip[2]]);
      const grip = x - s * 0.134;
      g.beam(trim, [grip, level + 0.91, 0], [grip, ground + 0.91, length], 0.041, 8);
      for (let k = 0; k <= pieces; k++) {
        const z = (length * k) / pieces,
          h = level - (rise * k) / pieces;
        g.beam(trim, [x, h + 0.836, z], [grip, h + 0.91, z], 0.023, 6);
      }
      model.solid(zone(x - 0.066, 0, x + 0.066, length), [], level + 1.26);
    }
  });
  model.floors.push({
    p: zone(-width / 2, -0.001, width / 2, length + 0.001),
    y: level,
    base: ground,
    flight: [a, b],
    stairs: true,
    overhead,
    steps: n,
  });
}
const edge = stone(0xc0c1ba);
function benchBeds(g, model) {
  const solid = (x, z, w, d) =>
    model.solid(rect(x - w * 0.5, z - d * 0.5, x + w * 0.5, z + d * 0.5), [], deck + 1.21, deck - 0.25);
  // Low wood-clad planters frame the clear route below the glazed bridge.
  for (const [x, z, w, d] of [
    [-413.46, -94.22, 5.63, 11.85],
    [-401.62, -94.16, 6.23, 1.61],
    [-399.01, -104.7, 0.66, 15.32],
    [-418.89, -49.32, 1.91, 11.6],
    [-417.1, 11.85, 6.53, 1.62],
    [-374.61, -120.38, 14.52, 1.13],
    [-390.01, -115.07, 8.14, 1.38],
  ]) {
    planter(g, x, z, w, d, deck, Math.round(-x));
    solid(x, z, w, d);
  }
  // Only the timber edges visible beside the planters in the two deck photos.
  for (const [x, z, w] of [
    [-414.81, -88.01, 8.9],
    [-399.81, -93.07, 2.59],
    [-403.08, -93.07, 3.23],
  ]) {
    slats(g, x, z, w, deck);
    solid(x, z, w, 0.52);
  }
  g.frame(-410.36, -94.33, Math.PI / 2, () => slats(g, 0, 0, 10.84, deck));
  solid(-410.36, -94.33, 0.526, 10.84);
  for (const [x, z, w, d] of [
    [-431.2, -93.1, 6.75, 13.22],
    [-445.64, -47.56, 9.88, 13.72],
    [-439.54, -4.24, 17.78, 9.24],
  ]) {
    const bed = [x - w / 2, z - d / 2, x + w / 2, z + d / 2];
    section(g, ...bed, deck, 0.16, grass(0x89a066));
    model.floors.push({ p: rect(...bed), y: deck + 0.16, overhead: true });
    for (let j = 0; j < 7; j++)
      g.box(C.path, x + w * 0.18, deck + 0.161, z + (j - 3) * 1.02, 1.27, 0.026, 0.41);
    for (const k of [-1, 1]) {
      model.fixture(circle(x + k * w * 0.32, z - d * 0.38, 0.09, 8), deck + 0.8, deck - 0.25);
      g.post(frame, x + k * w * 0.32, deck, z - d * 0.38, 0.072, 0.68, 7);
      g.post(C.lamp, x + k * w * 0.32, deck + 0.68, z - d * 0.38, 0.081, 0.078, 7);
    }
    const u = x - w * 0.19;
    g.box(chalk, u, deck, z, 3.21, 1.9, 5.8);
    g.box(frame, u, deck + 1.9, z, 3.42, 0.154, 6.04);
    g.box(0x354143, u + 1.624, deck + 0.33, z, 0.078, 1.21, 4.83);
    for (let j = 0; j < 10; j++) g.box(0x68736e, u + 1.686, deck + 0.39 + j * 0.116, z, 0.091, 0.038, 4.83);
    solid(u, z, 3.29, 5.8);
  }
}

export function westTerrace(g, model) {
  g.prism(chalk, podium, deck - 0.48, 0.48, lightwells, yellow);
  model.floors.push({ p: podium, holes: lightwells, y: deck, overhead: true });
  model.solid(rect(-363.02, -141.27, -359.08, -129.75), [], 8.31, deck - 0.41);
  model.solid(rect(-359.26, -130.03, -355.61, -129.49), [], 8.22, deck - 0.32);
  const column = (x, z, r = 0.278) => {
    g.box(chalk, x, 0.056, z, r * 2, deck - 0.521, r * 2);
    g.box(concrete, x - 0.008, deck - 0.908, z, r * 2.46, 0.428, r * 2.46);
    model.solid(rect(x - r, z - r, x + r, z + r), [], deck - 0.49);
  };
  for (const z of [14.52, 6.28, -1.96, -10.2, -18.44, -26.68, -34.92, -39.26, -65.34, -73.62, -80.12]) {
    column(-412.56, z);
    if (z < -36 || z > 1) column(-420.22, z);
  }
  for (const u of [-55.84, -46.81]) {
    column(-415.61, u, 0.49);
    g.box(chalk, -415.61, deck, u, 0.89, 0.994, 0.89);
    g.box(edge, -415.61, deck + 0.994, u, 0.96, 0.11, 0.96);
    model.solid(rect(-416.09, u - 0.48, -415.13, u + 0.48), [], 5.36, deck - 0.36);
  }
  for (const x of [-407, -398.26, -390, -381.76, -373.52, -365.28, -357.04, -348.8]) {
    column(x, -114.27);
    if (x < -383 || x > -365) column(x, -125.58);
  }
  for (const z of [-83.34, -90.68, -95.37, -102.62, -109.96]) column(-406.28, z);
  // Rail runs on the track side and around the entrances and light wells.
  const guard = (points) => guardedEdge(g, model, points);
  guard(podium.slice(0, 10).concat([[-393.68, -78.455]]));
  guard([
    [-393.68, -82.165],
    [-393.68, -82.92],
  ]);
  guard([
    [-347.2, -113.57],
    [-347.2, -128.9],
    [-352.1, -128.9],
    [-352.1, -144.08],
  ]);
  guard([
    [-352.1, -148.12],
    [-352.1, -149],
    [-359.32, -149],
  ]);
  guard([
    [-424.2, 16.4],
    [-424.2, 4.47],
  ]);
  for (let i = 0; i < lightwells.length; i++) {
    const hole = lightwells[i],
      b = bounds(hole);
    if (i === 0) {
      const {
        top: [x, z],
        width,
      } = terraceStairs[2];
      guard([[x - width / 2, z], hole[0], hole[3], hole[2], hole[1], [x + width / 2, z]]);
    } else guard([...hole, hole[0]]);
    if (i > 0) {
      g.box(edge, b.x, 0.08, b.z, b.w - 0.17, 0.26, b.d - 0.17);
      g.box(0x577344, b.x, 0.338, b.z, b.w - 0.5, 0.34, b.d - 0.5);
      for (let j = -2; j <= 2; j++)
        g.ellipsoid(leaf(0x667e3f), b.x + (j * b.w) / 5, 0.89, b.z, 1.24, 0.82, 1.14, 8, 5);
      model.solid(hole, [], 1.84);
    }
  }
  for (const flight of terraceStairs) stairway(g, model, flight);
  // Stair enclosures are above the open ground floor, independent of the ground footprint.
  for (const [x1, z1, x2, z2] of [
    [-416.5, -35.58, -411.71, -19.8],
    [-416.5, -81.42, -411.71, -65.6],
    [-410.64, -127.34, -405.02, -106.21],
  ]) {
    model.solid(rect(x1, z1, x2, z2), [], 12.35, deck - 0.31);
    g.box(soffit, x1 + 0.083, deck, (z1 + z2) / 2, 0.16, 3.36, z2 - z1 - 0.21);
  }
  benchBeds(g, model);
}
