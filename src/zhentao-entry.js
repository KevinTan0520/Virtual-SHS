import { C, glass, metal, stone, tint } from './materials.js';
import { rect } from './geo.js';
import { barrier, downlight, lights, stoop } from './exterior.js';
import { balustrade } from './west-detail.js';
import {
  aluminium,
  apron,
  axis,
  brick,
  chalk,
  flowerBox,
  graphite,
  level,
  pane,
  ramp,
  seam,
  steel,
} from './zhentao-detail.js';

const [ground, , , , top] = level;
const left = 76.168,
  right = 93.862,
  front = -138.688,
  back = axis.westEnd;
const soffit = 4.08;
const red = tint(brick, 0.885);

function glazing(g, model, length, n, doors) {
  const cell = length / n,
    transom = 3.617;
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * cell;
    g.panel(C.curtain, x, ground + 0.051, 0, cell, soffit - ground - 0.06);
    g.box(graphite, x, ground + 0.033, 0, cell - 0.041, 0.121, 0.107);
    if (doors.includes(i)) {
      const s = doors.indexOf(i) % 2 === 0 ? 1 : -1,
        a = x + s * (cell / 2 - 0.142);
      g.box(graphite, x, transom - 0.288, 0, cell, 0.101, 0.134);
      g.post(aluminium, a, ground + 0.657, 0.175, 0.024, 1.016, 8);
      for (const y of [0.72, 1.61]) g.box(steel, a, y + ground, 0.11, 0.043, 0.031, 0.189);
    } else g.box(steel, x, ground + 0.844, 0, cell, 0.059, 0.109);
    // Alternating yellow and black diagonal safety strip on the glass.
    const h = 1.631;
    g.panel(0xeeba4f, x, h, 0.063, cell, 0.119);
    for (let j = 0; j < 4; j++) {
      const a = x - cell / 2 + 0.016 + (j * cell) / 4,
        b = a + 0.114;
      g.face(
        0x333132,
        [a + 0.078, h, 0.068],
        [b + 0.078, h, 0.068],
        [b, h + 0.119, 0.068],
        [a, h + 0.119, 0.068],
      );
    }
  }
  for (let j = 0; j <= n; j++)
    g.box(graphite, (j / n - 0.5) * length, ground, 0, 0.077, soffit - ground, 0.112);
  for (const v of [ground, transom, soffit - 0.074]) g.box(graphite, 0, v, 0, length, 0.083, 0.137);
  barrier(g, model, 0, 0, length, 0.215);
}

function lobby(g, model) {
  // Full glass corner recessed behind the edge beam. A shallow lobby
  // behind the two transparent facades gives them real parallax.
  const west = 82.546,
    east = 93.147,
    door = -142.168;
  // Behind the fixed glazing, the display lobby is closed at both ends.
  barrier(g, model, (west + east) / 2, (door + back) / 2, east - west, door - back, soffit);
  g.frame((west + east) / 2, door, 0, () => glazing(g, model, east - west, 10, [1, 2, 4, 5, 7, 8]));
  g.frame(west, (back + door) / 2, Math.PI / 2, () => glazing(g, model, door - back, 8, [3, 4]));
  g.box(stone(0xd7d2c6), 87.904, ground - 0.048, -146.541, 10.689, 0.053, 8.791);
  g.box(chalk, 87.925, soffit - 0.023, -146.565, 10.693, 0.104, 8.78);
  for (let j = 0; j < 7; j++)
    g.box(C.lamp, 83.147 + 1.524 * j, soffit - 0.058, -146.594, 0.061, 0.036, 7.077);
  g.box(stone(0xdbccb7), 87.772, ground, -150.758, 10.662, 3.568, 0.186);
  for (let j = 0; j < 8; j++)
    g.box(j % 2 ? 0xcca574 : 0xd2ae7c, 84.52 + j * 0.741, ground, -150.532, 0.736, 3.502, 0.309);
  g.box(0xd9d7cf, 87.357, ground, -148.913, 4.139, 1.086, 0.867);
  g.box(0xeee6d2, 87.357, ground + 1.072, -148.913, 4.203, 0.074, 0.951);
  for (let j = 0; j < 2; j++) g.box(0x464b4b, 86.844 + j, 1.707, -149.057, 0.644, 0.306, 0.105);
  g.box(chalk, 93.479, ground, -146.335, 0.657, soffit - ground, 9.023);
  for (let j = 0; j < 5; j++)
    g.box(0xa59a81, 93.089, ground + 0.788, -143.36 - j * 1.444, 0.136, 1.514, 0.972);
  g.box(0x393837, 87.997, 3.793, door + 0.024, 10.158, 0.207, 0.212);
  for (let i = 0; i < 4; i++) g.panel(0x827f74, 87.997, 3.809 + 0.051 * i, door + 0.135, 10.157, 0.015);
}

function canopy(g, model) {
  const mid = (left + right) / 2,
    depth = front - back,
    z = (front + back) / 2;
  g.box(chalk, mid, 4.406, z, right - left, 0.677, depth);
  g.box(metal(0x57595b), mid, soffit, z - 0.084, right - left - 0.421, 0.344, depth - 0.198);
  for (let i = 0; i < 5; i++)
    g.box(0x656669, mid, soffit - 0.013, front - 0.711 - i * 2.248, right - left - 0.652, 0.026, 0.034);
  for (let j = 0; j < 7; j++) {
    const x = left + 1.12 + 2.391 * j;
    downlight(g, x, soffit - 0.013, front - 1.313);
    if (j < 3) for (let k = 1; k <= 4; k++) downlight(g, x, soffit - 0.013, front - 1.313 - k * 2.335);
  }
  g.box(chalk, right - 0.386, ground, front - 2.026, 0.772, 4.516, 4.052);
  barrier(g, model, right - 0.386, front - 2.026, 0.772, 4.052);
  // Leave room to turn south of the end pier when coming up the ramp.
  const width = right - left + 2.538,
    center = mid + 0.64,
    end = center + width / 2;
  g.frame(center, 0, 0, () =>
    stoop(g, model, width, back - 0.067, front + 1.411, ground, 3, 0.419, true, stone(0xbfc1bf)),
  );
  ramp(g, model, end + 7.463, end, -139.593, 1.696, ground);
  flowerBox(g, model, 110.05, -140.663, 12.127, 0.835, 0.082, 15);
  g.frame(76.317, -144.909, Math.PI / 2, () => flowerBox(g, model, 0, 0, 10.099, 0.554, ground, 10, true));
  lobby(g, model);
}

function cornerGlass(g, x, long, z, y, h, rail) {
  const l = -150.472,
    r = l + long;
  g.frame(x, (l + r) / 2, Math.PI / 2, () => {
    lights(g, 0, y, 0, long, h, {
      cols: 12,
      rows: [0.198, 0.81, 1],
      frame: graphite,
      pane,
      bar: 0.064,
      solid: true,
      seed: 5,
    });
    if (rail) {
      g.box(steel, 0, y + 0.99, 0.083, long, 0.061, 0.074);
      for (let i = 0; i < 54; i++) g.panel(0x67686a, long * ((i + 0.5) / 54 - 0.5), y, 0.094, 0.024, 0.967);
    }
    for (let i = 1; i < 12; i += 4) {
      const u = long * ((i + 0.5) / 12 - 0.5),
        w = long / 12;
      const a = u - w * 0.46,
        b = u + w * 0.46,
        low = y + h * 0.289,
        top = y + h * 0.803;
      g.face(glass(0x3b5763), [a, low, 0.275], [b, low, 0.275], [b, top, 0.08], [a, top, 0.08]);
      g.box(graphite, u, low, 0.274, b - a, 0.077, 0.071);
      for (const v of [a, b]) g.beam(graphite, [v, low, 0.274], [v, top, 0.073], 0.033, 5);
    }
  });
  const w = 80.371 - x;
  lights(g, x + w / 2, y, z, w, h, {
    frame: graphite,
    pane,
    cols: Math.max(1, Math.round(w)),
    rows: [0.2, 0.81, 1],
    solid: true,
  });
}

function glassBox(g) {
  const back = -150.472,
    bottom = 5.072;
  g.box(chalk, 79.511, 4.462, -150.71, 5.641, 8.67, 0.562);
  // Lower glazing is recessed. The reading bay above steps out towards the grove.
  for (const [x, y, h, z] of [
    [78.796, bottom, 3.48, -142.13],
    [77.382, 8.868, 3.922, -141.793],
  ]) {
    g.box(apron, (x + 82.61) / 2, y, (back + z) / 2, 82.61 - x - 0.034, h, z - back - 0.055);
    cornerGlass(g, x, z - back, z, y, h, y > 8);
  }
  g.box(chalk, 79.895, 8.54, -146.113, 5.184, 0.333, 8.957);
  g.box(chalk, 80.282, 12.772, -146.037, 7.746, 0.419, 10.402);
  g.box(red, 82.041, 5.065, -141.996, 3.448, 7.717, 1.088);
  seam(g, 82.041, 5.083, -141.441, 3.448, 7.673, tint(red, 0.868), 23, 2);
  g.box(brick, 80.406, 5.065, -146.108, 0.293, 7.711, 8.761);
  g.box(chalk, 84.082, 5.064, -141.967, 0.733, 7.728, 1.283);

  // S070 shows the corner parapet open to the sky with seven slim lights.
  const ring = rect(79.996, -150.98, 83.745, -141.564);
  g.prism(red, ring, 13.191, top - 13.191, [rect(80.43, -150.546, 83.306, -142.042)], stone(0xc1b9af));
  g.frame(79.996, -146.272, Math.PI / 2, () => {
    for (let j = -3; j <= 3; j++) {
      const u = j * 1.144;
      g.panel(0x63372c, u, 13.226, 0.019, 0.289, 4.083);
      g.panel(C.deep, u, 13.269, 0.03, 0.21, 3.983);
    }
    seam(g, 0, 13.201, 0.016, 9.403, 5.124, tint(red, 0.824), 15, 5);
  });
  seam(g, 81.861, 13.196, -141.551, 3.729, 5.143, tint(red, 0.829), 15, 3);
  balustrade(g, [76.659, -150.921], [76.659, -141.064], 13.203, 13.203);
  balustrade(g, [76.659, -141.064], [80.016, -141.064], 13.203, 13.203);
}

export function zhentaoEntry(g, model) {
  canopy(g, model);
  glassBox(g);
}
