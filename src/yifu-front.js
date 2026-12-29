// West portico as seen in site view 1. Local +X is south, +Z west.
import { C, metal, stone, tint } from './materials.js';
import { TAU, rect, mix } from './geo.js';
import { inscription } from './architecture.js';
import { barrier, downlight, entryGlass, lights, plan } from './exterior.js';
import { entranceZ, west, piers, ramp, entryLevel as level } from './yifu-plan.js';
import { wall, trim, shade, frame, dark, cap, glassBlue, roof, pier } from './yifu-skin.js';

const sides = [-1, 1],
  rail = metal(0x4d5961),
  granite = stone(0xcacac3);
const front = 2.368,
  underside = 6.16,
  lintel = 9.025;

// The three broad granite treads turn around the left corner. The far
// side of the top landing is flush with the head of the ramp.
function steps(g, model) {
  for (let j = 0; j < 3; j++) {
    const r = 0.465 + (2 - j) * 0.354,
      edge = 2.95 + r;
    const ring = [
      [-5.215 - r, -3.553],
      [5.68, -3.553],
      [5.68, 2.16],
      [5.215 + r, 2.16],
    ];
    for (const s of [1, -1])
      for (let i = 0; i <= 8; i++) {
        const a = (Math.PI * (s === 1 ? i : 8 - i)) / 16;
        ring.push([s * (5.215 + r * Math.cos(a)), 2.95 + r * Math.sin(a)]);
      }
    const y = mix(0.093, level, (j + 1) / 3);
    g.prism(tint(granite, 0.81), ring, y - 0.16, 0.113);
    g.prism(granite, ring, y - 0.049, 0.049);
    model.floors.push({ p: plan(g, ring), y });
    for (let k = -4; k <= 4; k++) g.panel(0x8d908f, k * 1.16, y - 0.141, edge + 0.005, 0.009, 0.139);
  }
  for (let k = -4; k <= 4; k++) g.box(0xacaeaa, k * 1.16, level, -0.024, 0.011, 0.003, 6.816);
  for (const z of [-1.87, -0.67, 0.53, 1.73, 2.93]) g.box(0xafaead, 0, level, z, 10.923, 0.003, 0.009);
  g.box(0x4a4b45, 0, level + 0.004, -2.561, 6.045, 0.018, 1.201);
}

function accessRamp(g, model) {
  const { landing: a, end: b, back: l, front: r } = ramp;
  const mat = metal(0xb5bdc0);
  const h = (x) => mix(level, 0.095, (x - a) / (b - a));
  const flight = plan(g, [
    [b, l],
    [a, l],
  ]);
  model.floors.push({ p: plan(g, rect(a, l, b, r)), flight, base: h(b), y: level });
  g.face(granite, [a, h(a), l], [a, h(a), r], [b, h(b), r], [b, h(b), l]);
  for (const z of [l, r]) {
    const x = z === r ? a : b,
      u = z === r ? b : a;
    g.face(shade, [x, 0.038, z], [u, 0.038, z], [u, h(u), z], [x, h(x), z]);
    for (const v of [0.142, 0.409, 0.686, 0.942])
      g.beam(mat, [a, level + v, z], [b, h(b) + v, z], v > 0.8 ? 0.035 : 0.021, 7);
    for (let i = 0; i <= 6; i++) {
      const p = mix(a, b, i / 6);
      g.post(mat, p, h(p) - 0.032, z, 0.027, 0.981, 7);
      g.post(rail, p, h(p) - 0.013, z, 0.066, 0.056, 8);
    }
    barrier(g, model, (a + b) / 2, z, b - a, 0.052, 1.52);
  }
  for (let j = 0; j < 10; j++) {
    const x = mix(a, b, (j + 0.5) / 10);
    g.box(0xa2a29b, x, h(x), (r + l) / 2, 0.015, 0.003, r - l);
  }
}

function portico(g, model) {
  steps(g, model);
  accessRamp(g, model);
  // Four full-height blades stand free of the recessed double-height
  // glazing. The southern aisle runs behind the last two supports.
  for (const [i, x] of piers.entries()) {
    const w = i === 0 || i === 3 ? 0.725 : 0.802;
    pier(g, x, level, front, w, lintel - level + 0.196, 1.011);
    barrier(g, model, x, front, w, 1.011, lintel);
  }
  for (const [i, x] of piers.slice(0, 3).entries()) {
    const pitch = piers[i + 1] - x,
      mid = x + pitch / 2;
    g.box(wall, mid, underside, 0.157, pitch, lintel - underside, 4.942);
    // Shadow groove above the lintel and a fine drip edge.
    g.box(shade, mid, underside + 0.219, 2.635, pitch - 0.71, 0.102, 0.029);
    g.box(trim, mid, underside + 0.334, 2.686, pitch - 0.707, lintel - underside - 0.298, 0.153);
    g.box(trim, mid, underside, 2.656, pitch - 0.703, 0.212, 0.078);
    g.box(roof, mid, lintel + 0.014, 0.026, pitch - 0.644, 0.035, 4.805);
  }
  g.box(wall, 0, underside, -2.946, 10.173, lintel - underside, 1.479);
  g.box(trim, 0, underside - 0.049, -0.442, 9.931, 0.074, 6.084);
  for (const x of [-3.336, 0, 3.336])
    for (const z of [-2.18, 0.774]) downlight(g, x, underside - 0.052, z, 0.094);
  // Letters stand proud of the plaster and cast their own shadow.
  inscription(g, '逸夫樓', 0, 7.918, 2.766, 0.764, false, metal(0x493c2e), 1.269, 0.085);
  entryGlass(g, 0, level, -3.497, 6.541, 3.067, {
    pairs: 3,
    sidelights: 0.694,
    frame,
    pane: dark,
    transom: 0.733,
  });
  lights(g, 0, 4.373, -3.497, 6.55, 1.263, { cols: 6, rows: [1], pane: dark, frame, solid: true });
  for (const s of sides) {
    g.box(metal(0x967642), s * 3.715, 1.917, -3.513, 0.453, 0.331, 0.058);
    for (let i = 0; i < 3; i++) g.panel(0x5c4827, s * 3.715, 1.982 + i * 0.077, -3.474, 0.337, 0.017);
    g.box(0x635e55, s * 3.722, 2.693, -3.46, 0.091, 0.162, 0.121);
    g.box(wall, s * 5.104, 0.097, -1.774, 0.282, 8.883, 3.673);
    barrier(g, model, s * 5.104, -1.774, 0.282, 3.673);
  }
}

// Above the entrance the new stepped facade has a large relief on each
// side of three narrower vertical panels. No glazed tiers show in view 1.
function steppedWall(g) {
  const face = -1.631,
    y = 8.86;
  // Leave the tops of all three high windows visible above the relief.
  g.box(wall, 0, y, face - 1.851, 10.415, 5.127, 3.721);
  g.box(roof, 0, 13.961, face - 1.953, 10.184, 0.051, 3.665);
  for (const x of piers) {
    const h = Math.abs(x) < 2 ? 5.431 : 5.297;
    pier(g, x, y, face + 0.111, 0.467, h, 0.637);
  }
  for (const s of sides) {
    g.box(trim, s * 3.318, 10.488, face + 0.067, 1.594, 2.982, 0.179);
    g.box(wall, s * 3.318, 8.92, face + 0.025, 2.361, 0.466, 0.168);
    g.frame(s * 5.206, face - 1.712, (-s * Math.PI) / 2, () => {
      lights(g, 0, 10.475, 0.028, 1.976, 2.033, {
        cols: 2,
        rows: [0.712, 1],
        frame,
        pane: glassBlue,
        solid: true,
      });
      g.box(trim, 0, 10.383, 0.092, 2.032, 0.106, 0.239);
      g.box(0x4a5c6d, 0, 8.957, 0.047, 1.976, 1.421, 0.083);
    });
  }
  g.box(wall, 0, 9.302, face + 0.115, 3.461, 4.807, 0.366);
  for (const x of [-0.848, 0, 0.848]) g.box(trim, x, 10.438, face + 0.36, 0.708, 3.083, 0.158);
  for (const s of sides) g.box(shade, s * 3.301, 8.964, face - 0.129, 0.936, 0.886, 0.586);
}

function observatory(g) {
  const radius = 3.68,
    y = 17.667;
  g.post(C.grey, 0, 15.773, 0, 4.056, 1.145, 48);
  g.post(wall, 0, 16.84, 0, 3.629, 0.561, 48);
  for (let i = 0; i < 20; i++) {
    g.frame(0, 0, (TAU * i) / 20, () => {
      g.box(rail, 0, 16.994, 3.608, 0.791, 0.326, 0.166);
      for (let j = 0; j < 4; j++) g.box(frame, 0, 17.016 + j * 0.075, 3.713, 0.792, 0.027, 0.114);
    });
  }
  g.post(rail, 0, 17.314, 0, radius + 0.17, 0.296, 48);
  g.post(cap, 0, 17.605, 0, radius + 0.205, 0.114, 48);
  g.ellipsoid(metal(0x596778), 0, y, 0, radius, radius, radius, 48, 16, 0, null, true);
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
      g.face(metal(0x465668), p(-1, a, 0.173), p(-1, b, 0.173), p(1, b, 0.173), p(1, a, 0.173));
      for (const s of sides) {
        const u = s > 0 ? a : b,
          v = s > 0 ? b : a;
        g.face(rail, p(s, u, -0.19), p(s, u, 0.18), p(s, v, 0.18), p(s, v, -0.19));
        g.beam(cap, p(s, a, 0.183), p(s, b, 0.183), 0.057, 5);
      }
      if (!(j % 4)) g.beam(rail, p(-1, a, 0.175), p(1, a, 0.175), 0.023, 4);
    }
  });
}

export function westEntrance(g, model) {
  g.frame(west, entranceZ, Math.PI / 2, () => {
    portico(g, model);
    steppedWall(g);
  });
  g.frame(108.713, 30.78, 0.131, () => observatory(g), 1.417);
}
