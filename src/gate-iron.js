import { circle, clamp, mix, TAU } from './geo.js';
import { metal } from './materials.js';
import { arcInscription, inscription } from './architecture.js';
import { relief } from './longmen-detail.js';
import { barrier } from './exterior.js';

const iron = metal(0x25282a),
  edge = metal(0x474343),
  brass = metal(0xf8cf79);

// Sweep a diamond section around a planar curve. Rings share vertices all
// the way around, including the seam, and are visible from both approaches.
function wire(g, path, r, z = 0, material = iron, closed = false) {
  const start = g.mat.length,
    count = path.length;
  for (const [i, [x, y]] of path.entries()) {
    const a = path[i - 1] ?? (closed ? path.at(-1) : path[i]);
    const b = path[i + 1] ?? (closed ? path[0] : path[i]);
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      len = Math.hypot(dx, dy);
    const nx = -dy / len,
      ny = dx / len;
    g.vertex([x + r * nx, y + r * ny, z], [nx, ny, 0], material);
    g.vertex([x, y, z + r], [0, 0, 1], material);
    g.vertex([x - r * nx, y - r * ny, z], [-nx, -ny, 0], material);
    g.vertex([x, y, z - r], [0, 0, -1], material);
    if (!i && !closed) continue;
    const u = start + ((i + count - 1) % count) * 4,
      v = start + i * 4;
    for (let j = 0; j < 4; j++) {
      const k = (j + 1) % 4;
      g.idx.push(u + j, u + k, v + k, u + j, v + k, v + j);
    }
  }
}

function scroll(g, x, y, rx, ry, foot, z = 0) {
  const points = [foot];
  // Lead into the spiral tangentially on the long stems of the lower panel.
  if (Math.abs(ry) > 0.19 && Math.abs(foot[1] - y + ry) > 0.32)
    for (let j = 1; j < 5; j++) {
      const t = j / 5;
      points.push([mix(foot[0], x, t), mix(foot[1], y - ry, t * t * (3 - 2 * t))]);
    }
  const n = Math.abs(ry) < 0.1 ? 12 : 22;
  for (let j = 0; j <= n; j++) {
    const t = j / n,
      a = 1.17 * TAU * t,
      r = 1 - 0.78 * t;
    points.push([x + rx * r * Math.sin(a), y - ry * r * Math.cos(a)]);
  }
  wire(g, points, 0.014, z);
}

function roundel(g, x, y, r) {
  relief(g, metal(0x302c2a), circle(x, y, r, 48), -0.051, 0.102);
  for (const angle of [0, Math.PI])
    g.frame(x, 0, angle, () => {
      for (const f of [0.66, 0.955]) wire(g, circle(0, y, r * f, 48), 0.009, 0.055, brass, true);
      inscription(g, '上海中學', 0, y, 0.058, r * 0.296, false, brass, 1.01);
      arcInscription(g, 'SHANG HAI ZHONG XUE', 0, y, 0.058, r * 0.8, r * 0.207, brass);
      arcInscription(g, '1865', 0, y, 0.058, -r * 0.804, r * 0.265, brass);
    });
}

// Radial petals and opposing tendrils in each lower panel.
function flower(g, x, w) {
  const y = 1.21,
    radius = Math.min(w * 0.34, 0.35);
  wire(g, circle(x, y, radius, 24), 0.014, 0, iron, true);
  relief(g, edge, circle(x, y, 0.084, 12), -0.027, 0.054);
  for (let j = 0; j < 10; j++) {
    const a = (j * TAU) / 10;
    const point = (d, delta) => [x + d * Math.cos(a + delta), y + d * Math.sin(a + delta)];
    wire(
      g,
      [
        point(0.078, -0.07),
        point(radius * 0.76, -0.178),
        point(radius * 0.91, -0.142),
        point(radius, 0),
        point(radius * 0.91, 0.142),
        point(radius * 0.76, 0.178),
        point(0.078, 0.07),
      ],
      0.009,
    );
  }
  for (const s of [-1, 1]) {
    for (const v of [-1, 1]) {
      scroll(g, x + s * w * 0.306, y + v * 0.518, s * w * 0.207, v * 0.214, [x, y + v * 0.716]);
      scroll(g, x + s * w * 0.408, y + v * 0.22, s * w * 0.087, v * 0.083, [x + s * radius, y + v * 0.026]);
    }
    g.box(iron, x, y + (s < 0 ? -0.72 : radius), 0, 0.021, 0.72 - radius, 0.024);
  }
}

function grille(g, width, panels) {
  for (const [y, h] of [
    [0.158, 0.084],
    [0.419, 0.061],
    [1.925, 0.066],
  ])
    g.box(iron, width / 2, y, 0, width, h, 0.067);
  const n = Math.round(width / 0.19);
  for (let i = 0; i < n; i++)
    wire(g, circle(((i + 0.5) * width) / n, 0.33, width / (2 * n), 12, 0.095), 0.013, 0, iron, true);
  for (let i = 0; i < panels; i++) {
    if (i) g.box(iron, (width * i) / panels, 0.465, 0, 0.039, 1.47, 0.04);
    flower(g, ((i + 0.5) * width) / panels, width / panels);
  }
  g.box(iron, width / 2, 1.199, -0.015, width, 0.022, 0.022);
}

// x runs from hinge to latch on either side. The two drops and the slight
// return at the meeting stile are visible even with the leaves folded in.
function leaf(g, width, height, r) {
  const step = (t) => clamp(t, 0, 1) ** 2 * (3 - 2 * clamp(t, 0, 1));
  const top = (t) =>
    height -
    0.34 * step((t - 0.29) / 0.16) -
    0.11 * step((t - 0.43) / 0.29) -
    0.43 * step((t - 0.72) / 0.18) +
    0.12 * step((t - 0.9) / 0.085);
  const bars = Math.round(width / 0.153);
  grille(g, width, Math.round(width));
  for (const t of [0, 1]) g.box(iron, width * t, 0.149, 0, 0.094, top(t) - 0.11, 0.095);
  for (let i = 1; i < bars; i++) {
    const t = i / bars,
      x = t * width;
    g.box(iron, x, 1.973, 0, 0.032, top(t) - 1.98, 0.038);
    const s = i % 2 ? 1 : -1;
    scroll(g, x, 2.152, s * 0.077, 0.077, [x - s * 0.066, 1.972], 0.021);
  }
  const path = Array.from({ length: 49 }, (_, i) => [(width * i) / 48, top(i / 48)]);
  wire(g, path, 0.062);
  for (const d of [-1, 1]) wire(g, path, 0.014, d * 0.056, edge);
  const curls = Math.round(width / 0.41);
  for (let i = 0; i < curls; i++) {
    const a = i / curls,
      t = (i + 0.5) / curls;
    const h = mix(0.233, 0.134, t);
    scroll(g, t * width, top(t) + h, 0.206, h, [a * width, top(a) + 0.025]);
  }
  wire(
    g,
    path.map(([x, y]) => [x, y + (1 - x / width) * 0.243 + 0.184]),
    0.018,
  );
  for (const t of [0, 1]) {
    const y = top(t),
      h = t ? 0.184 : 0.427,
      s = t ? -1 : 1;
    wire(
      g,
      [
        [width * t, y + 0.034],
        [width * t + s * 0.065, y + h * 0.56],
        [width * t, y + h],
      ],
      0.024,
    );
  }
  for (const h of [0.46, 1.93, height - 0.3]) {
    g.post(edge, 0, h - 0.11, 0, 0.077, 0.22, 10);
    g.box(iron, 0.13, h - 0.043, 0, 0.26, 0.086, 0.096);
  }
  roundel(g, width * 0.5, 2.825, r);
}

export function openLeaves(g, model, hinge, z, angle, height, radius) {
  const width = hinge - 0.06;
  for (const s of [-1, 1])
    g.frame(s * hinge, z, -Math.PI / 2 - s * angle, () => {
      leaf(g, width, height, radius);
      barrier(g, model, width * 0.5, 0, width + 0.1, 0.126, height + 0.46);
    });
}

export function wicket(g, x, z, width) {
  g.frame(x - width / 2, z, 0, () => {
    grille(g, width, 1);
    for (const u of [0, width]) g.box(iron, u, 0.129, 0, 0.056, 2.46, 0.061);
    for (let i = 1; i < 9; i++) g.box(iron, (width * i) / 9, 1.96, 0, 0.026, 0.59, 0.032);
    g.box(iron, width / 2, 2.54, 0, width, 0.054, 0.056);
  });
}
