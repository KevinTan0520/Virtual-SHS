import { C, metal, glass, stone, tint } from './materials.js';
import { block, inscription, hip } from './architecture.js';
import { barrier, lights, plan, stoop } from './exterior.js';
import { relief } from './longmen-detail.js';

const wall = stone(0xf2dfa9),
  trim = stone(0xdad9ce),
  tile = tint(C.tile, 0.953);
const wood = 0x75412a,
  dark = 0x4a2a1c,
  grille = metal(0x484a45),
  level = 0.552;

function artDoor(g) {
  // Twin solid timber leaves. The stepped rails surround recessed panels.
  g.box(dark, 0, level, 0.121, 2.726, 2.906, 0.195);
  for (const s of [-1, 1]) {
    g.box(wood, s * 0.638, level + 0.022, 0.234, 1.255, 2.742, 0.101);
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < 3; i++) {
        const x = s * (0.273 + i * 0.363),
          y = level + 0.139 + j * 0.507;
        g.box(0x4d291e, x, y, 0.289, 0.288, 0.426, 0.034);
        g.box(0x975235, x, y + 0.017, 0.31, 0.262, 0.392, 0.042);
        g.box(wood, x, y + 0.053, 0.336, 0.205, 0.318, 0.026);
      }
    for (let i = 0; i < 3; i++) {
      const u = 1.299 + 0.061 * i,
        d = 0.383 - i * 0.043;
      g.box(i === 1 ? dark : wood, s * u, level, d, 0.062, 2.84 + 0.066 * i, 0.114);
      if (s === 1) g.box(i === 1 ? dark : wood, 0, level + 2.858 + 0.066 * i, d, 2 * u + 0.077, 0.066, 0.114);
    }
    g.post(0xb69b76, s * 0.105, level + 0.894, 0.45, 0.022, 0.621, 8);
    for (const y of [0.931, 1.464]) g.box(C.bronze, s * 0.105, level + y, 0.364, 0.043, 0.044, 0.178);
    g.box(0xb18257, s * 0.106, level + 0.78, 0.298, 0.061, 0.094, 0.031);
  }
  g.box(0x893e30, 0, level + 0.003, 1.069, 2.769, 0.018, 1.11);
  for (const s of [-1, 1]) {
    const x = 1.852 * s;
    g.box(0x935631, x, 2.279, 0.129, 0.787, 0.688, 0.092);
    if (s > 0) {
      inscription(g, '美术中心', x, 2.703, 0.182, 0.138, false, dark, 1.264);
      inscription(g, 'Art Center', x, 2.49, 0.182, 0.095, false, dark);
    } else {
      for (const [label, y, size] of [
        ['上海中学', 2.831, 0.101],
        ['Shanghai High School', 2.704, 0.057],
        ['校史陈列馆', 2.541, 0.105],
        ['History Exhibition', 2.411, 0.066],
      ])
        inscription(g, label, x, y, 0.182, size, false, dark, 1.28);
    }
  }
  g.box(0x493c34, 1.51, 1.721, 0.125, 0.108, 0.16, 0.093);
  g.box(0xb4ae97, 1.51, 1.769, 0.182, 0.06, 0.076, 0.035);
}

function awning(g, model) {
  const w = 6.93,
    depth = 2.448,
    h = 3.958;
  stoop(g, model, 5.586, -0.098, 1.919, level, 3, 0.349);
  barrier(g, model, 0, 0.137, 5.588, 0.299);
  g.box(wall, 0, 0.042, 0.004, 6.443, 4.73, 0.159);
  for (const s of [-1, 1]) {
    const x = 2.593 * s;
    g.box(wall, x, level, 1.617, 0.381, 3.204, 0.521);
    g.box(trim, x, 0.226, 0.968, 0.462, 0.531, 1.908);
    g.box(C.warm, x, 0.714, 0.992, 0.523, 0.093, 1.927);
    barrier(g, model, x, 0.962, 0.471, 1.927);
    const p = [
      [2.343, 1.88],
      [2.837, 1.88],
      [3.145, 2.819],
      [2.819, 2.819],
    ].map(([a, b]) => [s * a, b]);
    g.prism(C.warm, p, 0.062, 0.633, [], trim);
    g.prism(trim, p, 0.693, 0.066);
    model.solid(plan(g, p));
  }
  hip(g, 0, 1.13, w, depth, h, 0.546, tile, 1.31);
  // Terracotta rolls on the lower slope and a timber plank soffit.
  for (let j = 1; j < 6; j++) {
    const t = j / 6,
      a = w / 2 - 1.31 * t,
      z = 1.13 + (depth * (1 - t)) / 2;
    g.beam(0x98472e, [-a, h + 0.546 * t + 0.015, z], [a, h + 0.546 * t + 0.015, z], 0.036, 5);
  }
  for (let i = -23; i <= 23; i++) {
    const x = i * 0.14,
      t = Math.min(1, (w / 2 - Math.abs(x)) / 1.31);
    g.beam(0xbc6243, [x, h, 2.361], [x, h + 0.546 * t, 2.354 - (depth * t) / 2], 0.03, 5);
  }
  for (let i = -16; i <= 16; i++)
    g.box(i % 2 ? 0x976043 : 0x915936, 0.201 * i, h - 0.358, 1.157, 0.2, 0.044, 2.191);
  g.box(grille, 0, 3.435, 1.15, 0.565, 0.186, 0.553);
  for (const i of [-1, 0, 1])
    for (const j of [-1, 0, 1]) g.box(C.lamp, i * 0.169, 3.41, 1.15 + j * 0.165, 0.158, 0.134, 0.15);
  artDoor(g);
}

function ironWindow(g, x) {
  lights(g, x, 1.19, 0.057, 2.644, 2.019, {
    cols: [0.243, 0.757, 1],
    rows: [0.746, 1],
    frame: C.trim,
    pane: glass(0x505f5d),
    solid: true,
  });
  g.box(trim, x, 1.059, 0.136, 2.855, 0.125, 0.304);
  for (const y of [1.246, 1.431, 2.625, 2.826]) g.box(grille, x, y, 0.243, 2.664, 0.03, 0.033);
  for (let i = -7; i <= 7; i++) {
    const u = x + i * 0.173;
    g.box(grille, u, 1.16, 0.239, 0.022, 1.831, 0.029);
    g.box(0x696759, u, 2.932, 0.239, 0.044, 0.061, 0.042);
    for (const side of [-1, 1]) {
      const a = [u, 1.361, 0.235],
        b = [u + side * 0.047, 1.779, 0.225],
        c = [u, 2.433, 0.235];
      g.beam(grille, a, b, 0.009, 4);
      g.beam(grille, b, c, 0.009, 4);
    }
  }
}

function dormer(g, x) {
  // Roof pitch is continuous under the cheeks. The white sash starts at the
  // flashing, not at the eave. The two side lights are narrower than the centre.
  const front = -0.967,
    h = 5.739,
    top = 7.41,
    end = -4.599;
  g.box(wall, x, h - 0.204, -2.616, 2.798, top - h + 0.204, 3.304);
  lights(g, x, h + 0.136, front + 0.026, 2.395, 1.299, {
    cols: [0.223, 0.777, 1],
    rows: [1],
    frame: C.white,
    pane: glass(0x465558),
    solid: true,
    bar: 0.084,
  });
  g.box(C.white, x, h - 0.054, front + 0.078, 2.9, 0.202, 0.239);
  g.box(0x9d533a, x, h - 0.12, front + 0.112, 2.974, 0.079, 0.319);
  g.box(trim, x, top - 0.21, -2.718, 3.18, 0.213, 4.22);
  g.box(wood, x, top - 0.02, end, 3.298, 0.43, 0.101);
  const p = (s, f) => [x + s * 1.677, top + f * 0.42, -0.554 + (end + 0.554) * f];
  g.face(tile, p(-1, 0), p(1, 0), p(1, 1), p(-1, 1));
  for (let j = 0; j < 12; j++)
    g.beam(j ? 0x994932 : 0xb04932, p(-1, j / 12), p(1, j / 12), j ? 0.03 : 0.092, 6);
  for (const s of [-1, 1]) {
    g.beam(C.ridge, p(s, 0), p(s, 1), 0.091, 7);
    const a = [x + s * 1.641, top - 0.024, -0.58],
      b = [x + s * 1.641, top - 0.024, end];
    const c = [x + s * 1.641, top + 0.411, end];
    g.face(wood, ...(s > 0 ? [a, b, c] : [a, c, b]));
  }
}

export function art(g, d, model) {
  block(g, d, {
    style: 'stucco',
    floors: 1,
    h: 4.833,
    wall,
    doorSide: null,
    top: false,
    filter: (x, z, i, w) => z < -226.54 || w < 8,
  });
  model.solid(d.p);
  g.frame(37.15, -225.837, 0.0196, () => {
    // The central pair flank the porch. The outer dormers remain approximate.
    hip(g, 0.81, -8.999, 44.14, 19.788, 4.861, 4.823, tile, 8.306);
    hip(g, -23.41, -11.79, 13.022, 11.961, 4.868, 2.706, tile);
    hip(g, 22.734, -8.837, 9.516, 9.184, 4.864, 2.256, tile);
    for (let i = 1; i < 33; i++) {
      const f = i / 33,
        w = 22.07 - 8.306 * f,
        y = 4.871 + 4.823 * f;
      for (const s of [-1, 1]) {
        const z = -8.999 + s * 9.894 * (1 - f);
        g.beam(C.ridge, [0.81 - w, y, z], [0.81 + w, y, z], 0.024, 4);
      }
    }
    for (const x of [-14.57, -4.531, 4.531, 12.68, 19.327]) dormer(g, x);
    for (let i = -4; i <= 4; i++) {
      if (i === 0) continue;
      const x = 4.45 * i;
      ironWindow(g, x);
      g.box(trim, x, 3.861, 0.097, 4.462, 0.682, 0.217);
      for (let j = -2; j <= 2; j++) {
        const v = x + j * 0.861;
        relief(
          g,
          0xc4c4b8,
          [
            [v - 0.421, 4.462],
            [v, 3.874],
            [v + 0.421, 4.462],
            [v, 4.066],
          ],
          0.204,
          0.056,
        );
      }
      const u = x + Math.sign(i) * 2.238;
      g.box(trim, u, 0.11, 0.113, 0.45, 4.43, 0.29);
      g.box(trim, u, 0.08, 0.128, 0.544, 0.505, 0.324);
    }
    ironWindow(g, 21.09);
    g.box(trim, 0.854, 3.821, 0.189, 41.84, 0.103, 0.159);
    g.box(0x766761, 0.761, 4.736, 0.885, 44.19, 0.133, 0.151);
    for (let i = -16; i <= 16; i++) g.box(trim, i * 1.292, 4.719, 0.88, 0.091, 0.167, 0.193);
    for (const x of [-15.79, -3.229, 3.229, 15.84]) {
      g.box(C.white, x, 0.171, 0.198, 0.108, 4.097, 0.14);
      g.box(trim, x, 4.217, 0.232, 0.226, 0.124, 0.231);
      g.beam(C.trim, [x, 4.32, 0.232], [x, 4.741, 0.89], 0.078, 6);
    }
    const approach = [
      [-3.4, 0],
      [3.4, 0],
      [3.4, 6.13],
      [4.22, 7.22],
      [-4.22, 7.22],
      [-3.4, 6.13],
    ];
    g.flat(C.path, approach, 0.089);
    model.floors.push({ p: plan(g, approach), y: 0.089 });
    awning(g, model);
  });
}
