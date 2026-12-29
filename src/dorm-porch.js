// Site views 4, 6 and 7. Work in the tangent plane of each straight
// gallery bay. The handrail and the ground-floor grilles are different.
import { C, glass, metal, stone, tint } from './materials.js';
import { downlight, entryGlass, barrier, stoop } from './exterior.js';
import { edge, plaster } from './dorm-roof.js';

const steel = metal(0xa5b1b5),
  light = metal(0xe6e9e3),
  iron = metal(0x566367);
const sides = [-1, 1];

// A narrow strip in the facade plane. The wrought band is only 12 cm
// tall, so reserve solid sections for the actual bars and perimeter.
function stroke(g, mat, x, y, z, u, v, width) {
  const f = width / 2 / Math.hypot(x - u, y - v),
    dx = (v - y) * f,
    dy = (x - u) * f;
  g.face(mat, [x + dx, y + dy, z], [u + dx, v + dy, z], [u - dx, v - dy, z], [x - dx, y - dy, z]);
}

function emblem(g, x, y, z) {
  const point = (t) => [x + Math.cos(t) * 0.054, y + Math.sin(t) * 0.054];
  for (let i = 0; i < 10; i++) {
    const [a, b] = point((i * Math.PI) / 5),
      [c, d] = point(((i + 1) * Math.PI) / 5);
    stroke(g, iron, a, b, z, c, d, 0.014);
  }
  stroke(g, steel, x - 0.029, y + 0.022, z + 0.002, x + 0.028, y - 0.022, 0.01);
}

function lozenge(g, x, y, z) {
  for (const k of [-0.042, 0.042])
    for (const s of sides) {
      stroke(g, steel, x + k - 0.088, y, z, x + k, y + s * 0.053, 0.012);
      stroke(g, steel, x + k, y + s * 0.053, z, x + k + 0.088, y, 0.012);
    }
}

export function grillePanel(g, x, y, w, h) {
  const z = -0.018,
    n = Math.ceil(w / 2.12),
    panel = w / n;
  const top = y + h - 0.143;
  for (const offset of [0, 0.338, 0.676, 1])
    g.box(steel, x, y + (h - 0.143) * offset - 0.014, z, w, 0.031, 0.038);
  g.box(iron, x, y + h - 0.025, z - 0.002, w, 0.05, 0.063);
  for (let i = 0; i <= n; i++) {
    const u = x + (i - n / 2) * panel;
    g.box(iron, u, y - 0.01, z - 0.025, 0.048, h + 0.01, 0.055);
    if (i === n) continue;
    lozenge(g, u + panel / 2, top + 0.058, z + 0.016);
    for (const s of sides) emblem(g, u + panel * (0.5 + s * 0.308), top + 0.058, z + 0.015);
    const count = Math.round(panel / 0.133);
    for (let k = 1; k < count; k++) {
      const a = u + (k * panel) / count;
      // Two crossing fins also read as a bar from the end of the gallery.
      g.panel(steel, a, y, z + 0.012, 0.026, h - 0.147);
      for (const dir of sides)
        g.face(
          iron,
          [a, y, z - 0.017 * dir],
          [a, y, z + 0.017 * dir],
          [a, top, z + 0.017 * dir],
          [a, top, z - 0.017 * dir],
        );
      if (k % 2)
        for (const v of [0.214, 0.861]) g.panel(light, a, y + v * (h - 0.18), z + 0.017, 0.039, 0.041);
    }
  }
}

export function shortRail(g, x, y, w, lower = false) {
  const h = lower ? 0.391 : 0.254;
  const n = Math.ceil(w / (lower ? 0.111 : 0.146));
  for (let i = 1; i < n; i++) {
    const a = x + (i / n - 0.5) * w;
    g.panel(lower ? iron : light, a, y, 0.018, 0.031, h);
    if (!(i % 7)) g.box(steel, a, y, 0.002, 0.04, h, 0.045);
  }
  g.box(iron, x, y + h, -0.003, w, 0.031, 0.062);
  g.box(steel, x, y + h + 0.022, 0.007, w, 0.018, 0.059);
}

function foldedHood(g, width, project, lip) {
  // Curved at the leading edge in plan, with a sloping face and higher
  // cheeks in section. Each low return has its own underside.
  const y = 3.28,
    n = 14,
    p = (i, h) => {
      const t = (i / n) * 2 - 1;
      return [(t * width) / 2, y + h, project - 0.271 * t * t - Math.max(0, h - 0.267) * 0.316];
    };
  const back = (i, h) => [p(i, h)[0], y + h, -0.123];
  for (let i = 0; i < n; i++) {
    const j = i + 1;
    g.face(edge, back(i, 0), back(j, 0), p(j, 0), p(i, 0));
    for (const [a, b] of [
      [0, 0.267],
      [0.267, lip],
    ])
      g.face(i % 3 === 0 ? tint(plaster, 0.985) : plaster, p(i, a), p(j, a), p(j, b), p(i, b));
    g.face(C.concrete, p(i, lip), p(j, lip), back(j, lip), back(i, lip));
    g.face(edge, back(i, lip), back(j, lip), back(j, 0), back(i, 0));
    g.face(C.ivory, p(i, lip - 0.039), p(j, lip - 0.039), p(j, lip + 0.008), p(i, lip + 0.008));
  }
  for (const s of sides) {
    const x = (s * width) / 2;
    const end = project - 0.265;
    const ring = [
      [0, -0.136],
      [0, end],
      [0.344, end],
      [lip + 0.132, end - (lip - 0.21) * 0.31],
      [lip + 0.132, -0.136],
    ];
    const profile = (u, k) => [u, y + ring[k][0], ring[k][1]];
    for (let k = 0; k < 5; k++) {
      const l = (k + 1) % 5;
      g.face(edge, profile(x - 0.07, k), profile(x + 0.07, k), profile(x + 0.07, l), profile(x - 0.07, l));
    }
    for (const sign of sides) {
      const u = x + 0.07 * sign;
      for (let k = 1; k <= 3; k++)
        g.face(plaster, profile(u, 0), profile(u, sign > 0 ? k + 1 : k), profile(u, sign > 0 ? k : k + 1));
    }
  }
  downlight(g, 0, y, 0.783, 0.121);
}

function sortingStation(g, model, x) {
  // Four contrasting receptacles beside the east jamb, as seen in #7.
  g.box(0x343c3d, x, 0.085, 0.535, 2.192, 0.119, 0.789);
  for (const [j, c] of [0x2485b2, 0xb53f3f, 0x414c49, 0x4e4642].entries()) {
    const u = x + (j - 1.5) * 0.542;
    g.box(0x343b40, u, 0.204, 0.528, 0.534, 1.157, 0.706);
    g.box(c, u, 0.253, 0.889, 0.501, 0.772, 0.028);
    g.box(0xc0beb0, u, 1.043, 0.89, 0.496, 0.282, 0.026);
    g.box(0x283336, u, 1.143, 0.909, 0.258, 0.089, 0.024);
    g.panel(0xe1e3db, u, 0.562, 0.908, 0.217, 0.038);
    g.panel(0xe1e3db, u, 0.676, 0.908, 0.079, 0.092);
  }
  barrier(g, model, x, 0.535, 2.192, 0.789, 1.37);
}

export function galleryEntry(g, model, w, level, kind) {
  const main = kind === 'south',
    opening = main ? 1.47 : 1.594,
    span = main ? 3.784 : 3.578;
  g.box(plaster, 0, 0.027, -0.102, w, 3.495, 0.353);
  g.box(C.foundation, 0, 0.06, 0.088, w, 0.243, 0.07);
  for (const s of sides) g.box(edge, s * (opening / 2 + 0.033), level, 0.096, 0.079, 2.592, 0.166);
  entryGlass(g, 0, level, 0.123, opening, 2.649, {
    frame: light,
    pane: glass(0x314044),
    handles: steel,
    transom: 0.818,
  });
  // The plaque colour and its position are visible. Avoid guessing text.
  g.box(0xedece0, opening / 2 + 0.347, 2.633, 0.108, 0.497, 0.393, 0.087);
  g.box(main ? 0x23375b : 0x183a42, opening / 2 + 0.347, 2.643, 0.16, 0.469, 0.367, 0.028);
  for (const s of sides) g.panel(steel, opening / 2 + 0.347 + s * 0.195, 2.799, 0.177, 0.026, 0.026);
  g.box(0x202927, -opening / 2 - 0.198, 1.681, 0.124, 0.114, 0.21, 0.058);
  foldedHood(g, Math.min(w + 0.086, 4.023), main ? 1.91 : 1.47, main ? 1.187 : 0.614);
  stoop(g, model, span, -0.012, main ? 1.446 : 1.185, level, main ? 4 : 3, 0.305, false, stone(0xc6b3a4));
  if (!main) sortingStation(g, model, span / 2 + 1.174);
}
