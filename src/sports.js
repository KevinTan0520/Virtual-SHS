import { C, pigment, M, metal } from './materials.js';
import { TAU, circle, rect, mix, transform } from './geo.js';
import { railing } from './architecture.js';
import { plan } from './exterior.js';
import { futsal } from './futsal.js';

const white = 0xf5efe0,
  clay = pigment(M.RUBBER, 0x9c3431);
export const track = { x: -363.24, z: 17.02, angle: -0.005, radius: 36.5, half: 42.195, lane: 1.22 };
const stripe = (g, x, z, w, d, y = 0.161, c = white) =>
  g.flat(c, rect(x - w / 2, z - d / 2, x + w / 2, z + d / 2), y);
function arc(g, x, z, r, a, b, w = 0.106, y = 0.165, col = white, n = 36) {
  g.strip(
    col,
    Array.from({ length: n + 1 }, (_, i) => [
      x + r * Math.cos(mix(a, b, i / n)),
      z + r * Math.sin(mix(a, b, i / n)),
    ]),
    y,
    w,
  );
}
function outline(g, x, z, w, d, t = 0.108, y = 0.162) {
  for (const s of [-1, 1]) {
    stripe(g, x, z + (s * d) / 2, w + t, t, y);
    stripe(g, x + (s * w) / 2, z, t, d, y);
  }
}
function goal(g, model, x, z, w = 7.32, h = 2.44) {
  g.frame(x, z, 0, () => {
    for (const s of [-1, 1]) {
      const u = s * w * 0.5;
      model.fixture(plan(g, rect(u - 0.065, -0.065, u + 0.065, 1.72)), h + 0.15);
      g.post(white, u, 0.15, 0, 0.065, h, 8);
      g.beam(white, [(s * w) / 2, 0.14, 1.72], [(s * w) / 2, h + 0.15, 0.41], 0.052, 6);
      g.beam(white, [(s * w) / 2, h + 0.15, 0], [(s * w) / 2, h + 0.15, 0.41], 0.048, 6);
    }
    model.fixture(plan(g, rect(-w / 2, 0.41, w / 2, 1.73)), h + 0.15);
    g.box(white, 0, h + 0.11, 0, w + 0.11, 0.11, 0.12);
    const rows = Math.ceil(h / 0.19),
      cols = Math.ceil(w / 0.195);
    for (let j = 0; j <= rows; j++)
      g.box(0xe4e6df, 0, 0.15 + (h * j) / rows, 1.72 - (1.31 * j) / rows, w, 0.012, 0.014);
    for (let i = 0; i <= cols; i++) {
      const u = w * (i / cols - 0.5);
      g.beam(0xdde4de, [u, 0.14, 1.72], [u, h + 0.15, 0.41], 0.007, 4);
    }
  });
}
function soccer(g, model, w, d) {
  const r = 9.15,
    h = d / 2,
    n = 12;
  for (let i = 0; i < n; i++)
    stripe(g, 0, -h + (d * (i + 0.5)) / n, w, d / n, 0.143, pigment(M.STRIPE, i % 2 ? 0x658d43 : 0x6a9146));
  outline(g, 0, 0, w, d, 0.17);
  stripe(g, 0, 0, w, 0.126);
  arc(g, 0, 0, r, 0, TAU, 0.144, 0.17, white, 56);
  g.flat(white, circle(0, 0, 0.28, 15), 0.17);
  for (const s of [-1, 1])
    g.frame(0, s * h, s === 1 ? 0 : Math.PI, () => {
      const bw = 40.32,
        bd = 16.5,
        m = 11;
      stripe(g, 0, -bd, bw, 0.155);
      for (const v of [-1, 1]) {
        stripe(g, (v * bw) / 2, -bd / 2, 0.15, bd);
        stripe(g, v * 9.16, -2.75, 0.136, 5.5);
      }
      stripe(g, 0, -5.5, 18.32, 0.136);
      g.flat(white, circle(0, -m, 0.2, 12), 0.168);
      arc(g, 0, -m, r, -Math.PI * 0.79, -Math.PI * 0.21, 0.14);
      goal(g, model, 0, 0.06);
      for (const v of [-1, 1]) {
        arc(g, (v * w) / 2, 0, 1.02, v > 0 ? Math.PI : -Math.PI / 2, v > 0 ? 1.5 * Math.PI : 0);
        g.post(white, (v * w) / 2, 0.16, 0, 0.042, 1.42, 6);
        g.box(0xf1ba44, (v * w) / 2 + 0.17, 1.22, 0, 0.34, 0.36, 0.023);
      }
    });
}
function stadium(r, half) {
  const p = [];
  for (const s of [-1, 1]) {
    for (let i = 0; i <= 66; i++) {
      const a = (Math.PI * i) / 66;
      p.push([s * r * Math.cos(a), s * (half + r * Math.sin(a))]);
    }
  }
  return p;
}
// Use the same rotated outside edge for the walk, map and rendered apron.
const shoulder = 1.88,
  shoulderWidth = 2.32;
export const trackEdge = track.radius + 8 * track.lane + shoulder + shoulderWidth / 2;
export function trackOutline(r = trackEdge) {
  const site = transform(track.x, track.z, track.angle);
  return stadium(r, track.half).map((p) => site(...p));
}

function running(g, model) {
  model.floors.push({ p: trackOutline(), y: 0.148 });
  g.frame(track.x, track.z, track.angle, () => {
    const { radius: r, half, lane } = track,
      outer = r + 8 * lane;
    g.prism(clay, stadium(outer + 0.84, half), 0.04, 0.077);
    g.strip(pigment(M.RUBBER, 0x97403b), stadium(outer + shoulder, half), 0.106, shoulderWidth, true);
    stripe(g, -r - 5.07, -3.6, 10.4, 126, 0.12, clay);
    stripe(g, r + 5.07, 3.6, 10.4, 126, 0.12, clay);
    // Alternating track tones and individual staggered lane markings.
    for (let i = 0; i < 8; i++) {
      const p = stadium(r + (i + 0.5) * lane, half);
      g.strip(pigment(M.TRACK, i % 2 ? 0xa33130 : 0xa93733), p, 0.124, lane, true);
      if (i > 0) {
        const rad = r + (i + 0.5) * lane,
          a = (TAU * (i * lane - 0.1)) / rad;
        for (const s of [-1, 1])
          g.frame(s * Math.cos(a) * rad, s * (half + Math.sin(a) * rad), a, () =>
            stripe(g, 0, 0, lane - 0.01, 0.105, 0.141, white),
          );
      }
    }
    for (let i = 0; i <= 8; i++) {
      g.strip(
        pigment(M.LANE_LINE, white),
        stadium(r + i * lane, half),
        0.136,
        i === 0 || i === 8 ? 0.143 : 0.079,
        true,
      );
      for (const s of [-1, 1]) stripe(g, s * (r + i * lane), s * (-half - 8.6), 0.072, 17.23, 0.138);
    }
    for (const s of [-1, 1]) {
      stripe(g, s * (r + 4.88), s * half, 9.87, 0.21, 0.14);
      for (const z of [-21, 0, 21])
        for (let i = 0; i < 8; i++)
          stripe(g, s * (r + 0.59 + i * 1.22), z, 0.49, 0.123, 0.142, i % 2 ? 0xeee9e0 : 0xe6c365);
      stripe(g, 0, s * 61.5, 39.53, 1.35, 0.136, 0xd17758);
      for (const t of [-1, 1]) stripe(g, t * 20.64, s * 61.5, 6.27, 3.83, 0.14, 0xe3bb85);
      stripe(g, 0, s * 61.5, 24, 0.092, 0.144);
      if (s < 0) {
        model.fixture(plan(g, rect(-3.47, -53.5, 3.47, -49.56)), 0.97);
        g.box(0x3974a3, 0, 0.14, s * 51.53, 6.9, 0.73, 3.88);
        g.box(0x64a7cb, 0, 0.87, s * 51.53, 6.94, 0.1, 3.94);
      }
    }
    soccer(g, model, 68, 94.5);
    for (const z of [-34, -5, 28]) g.frame(-33.68, z, Math.PI / 2, () => goal(g, model, 0, 0, 3.68, 1.94));
    for (const z of [-21, 23]) g.frame(33.68, z, -Math.PI / 2, () => goal(g, model, 0, 0, 3.68, 1.94));
  });
}
function trackRail(g, model) {
  const chrome = pigment(M.STEEL, 0xc3cacc),
    foot = metal(0x696e73);
  // Low stainless-steel rail at the southern bend and on the spectator side.
  // Keep access gaps at the gate, between the sections and by the pool.
  for (const [x, z, length, angle] of [
    [-388.6, 106.74, 11.17, 0],
    [-375.38, 106.74, 8.4, 0],
    [-360.55, 106.74, 15.11, 0],
    [-315.61, -37.5, 21.64, Math.PI / 2],
    [-315.61, -9.2, 13.62, Math.PI / 2],
    [-315.61, 9.21, 10.6, Math.PI / 2],
  ]) {
    const here = transform(x, z, angle);
    model.solid(
      rect(0, -0.065, length, 0.065).map((p) => here(...p)),
      [],
      1.42,
    );
    g.frame(x, z, angle, () => {
      const count = Math.round(length / 2.12);
      for (const h of [0.2, 1.074, 1.242])
        g.beam(chrome, [0, h, 0], [length, h, 0], h === 1.242 ? 0.034 : 0.024, 8);
      for (let j = 0; j <= count; j++) {
        const u = (length * j) / count;
        g.post(foot, u, 0.058, 0, 0.069, 0.127, 8);
        g.post(chrome, u, 0.126, 0, 0.033, 1.253, 8);
        g.ellipsoid(chrome, u, 1.377, 0, 0.059, 0.059, 0.059, 14, 8);
        if (j > 0)
          for (let k = 1; k < 15; k++)
            g.box(chrome, u - (length * k) / (15 * count), 0.2, 0, 0.017, 0.881, 0.02);
      }
    });
  }
}
function hoop(g, x, z, shared, pole) {
  const green = 0x247658,
    bar = 0x437a69,
    red = 0xc3482b;
  g.frame(x, z, 0, () => {
    const support = shared ? 1.58 : 0.43;
    if (pole) {
      g.post(green, 0, 0.14, support, 0.147, 3.89, 10);
      g.post(0x378858, 0, 0.147, support, 0.217, 2.04, 12);
      g.post(0x56a46a, 0, 2.13, support, 0.216, 0.094, 12);
    }
    for (const sign of [-1, 1]) {
      const u = sign * 0.59;
      g.beam(green, [0, 2.99, support], [u, 3.4, -1.17], 0.057);
      g.beam(bar, [0, 3.97, support], [u, 4.06, -1.17], 0.045);
      g.beam(green, [0, 3.31, support], [u, 4.05, -1.17], 0.039);
    }
    g.box(green, 0, 3.31, (support - 1.19) * 0.5, 0.117, 0.152, 1.19 + support);
    g.panel(C.curtain, 0, 3, -1.18, 1.81, 1.108);
    for (const s of [-1, 1]) {
      g.box(white, s * 0.904, 2.96, -1.18, 0.046, 1.16, 0.063);
      g.box(red, s * 0.299, 3.18, -1.214, 0.027, 0.435, 0.036);
    }
    for (const h of [2.97, 4.092]) g.box(white, 0, h, -1.18, 1.85, 0.045, 0.065);
    for (const h of [3.18, 3.587]) g.box(red, 0, h, -1.214, 0.625, 0.023, 0.036);
    g.box(red, 0, 3.172, -1.275, 0.19, 0.041, 0.159);
    g.line(red, circle(0, -1.549, 0.232, 16), 3.182, 0.035, 0.031, true);
    for (let i = 0; i < 10; i++) {
      const t = (i * TAU) / 10;
      g.beam(
        0xf3f3de,
        [0.23 * Math.cos(t), 3.18, -1.549 + 0.23 * Math.sin(t)],
        [0.154 * Math.cos(t + 0.43), 2.819, -1.549 + 0.154 * Math.sin(t + 0.43)],
        0.006,
        4,
      );
    }
  });
}
function basketball(g, row) {
  stripe(g, 0, 0, 15, 28, 0.148, 0x87938e);
  outline(g, 0, 0, 15, 28, 0.094);
  stripe(g, 0, 0, 15, 0.09);
  arc(g, 0, 0, 1.8, 0, TAU);
  for (const s of [-1, 1])
    g.frame(0, 14 * s, s === 1 ? 0 : Math.PI, () => {
      stripe(g, 0, -2.89, 4.92, 5.78, 0.152, 0x84918e);
      outline(g, 0, -2.89, 4.92, 5.78, 0.08);
      arc(g, 0, -5.78, 1.8, 0, TAU, 0.082);
      arc(g, 0, -1.59, 6.67, Math.PI, TAU, 0.088);
      for (const d of [-1, 1]) stripe(g, d * 6.67, -0.795, 0.08, 1.59);
      hoop(g, 0, 0, s !== row, s === row || row > 0);
    });
}
function tennisCourt(g, model) {
  model.fixture(plan(g, rect(-6.11, -0.058, 6.11, 0.058)), 1.216);
  stripe(g, 0, 0, 13.4, 26.8, 0.144, 0x568ca1);
  outline(g, 0, 0, 10.97, 23.77, 0.085);
  for (const s of [-1, 1]) {
    stripe(g, s * 4.117, 0, 0.075, 23.77);
    stripe(g, 0, s * 6.4, 8.24, 0.075);
    g.post(C.dark, 6.05 * s, 0.134, 0, 0.058, 1.07, 8);
  }
  stripe(g, 0, 0, 0.08, 12.81);
  g.box(white, 0, 1.14, 0, 12.1, 0.076, 0.05);
  for (let j = 0; j < 7; j++) g.box(C.dark, 0, 0.24 + j * 0.128, 0, 12.1, 0.022, 0.023);
}
function net(g, model, p, height = 3.05) {
  railing(g, p, 0.15, height, 0x407169, false, 4.4);
  for (let i = 0; i < p.length - 1; i++) {
    const [x, z] = p[i],
      [u, v] = p[i + 1],
      n = Math.ceil(Math.hypot(u - x, v - z) / 0.68);
    model.fixture(
      plan(
        g,
        rect(Math.min(x, u) - 0.04, Math.min(z, v) - 0.04, Math.max(x, u) + 0.04, Math.max(z, v) + 0.04),
      ),
      height + 0.15,
    );
    for (let j = 0; j < n; j++)
      g.box(0x416f63, mix(x, u, j / n), 0.15, mix(z, v, j / n), 0.022, height, 0.022);
    for (let j = 0; j < 5; j++) g.beam(0x487869, [x, 0.32 + j * 0.56, z], [u, 0.32 + j * 0.56, v], 0.016, 4);
  }
}
function pool(g, model) {
  g.frame(-295.85, 55.96, 0.044, () => {
    // Pool coping and starting blocks share the rotation of the water.
    model.solid(plan(g, rect(-10.75, -23.63, 10.75, 23.63)));
    model.floors.push({ p: plan(g, rect(-11.73, -24.3, 11.73, 24.3)), y: 0.1 });
    g.box(0xe1dfcf, 0, 0.04, 0, 23.46, 0.06, 48.6);
    g.box(C.pool, 0, 0.095, 0, 20.41, 0.075, 45.99);
    for (const s of [-1, 1]) {
      g.box(0xeee9d6, s * 10.49, 0.1, 0, 0.52, 0.17, 46.81);
      g.box(0xeee9d6, 0, 0.1, s * 23.18, 20.5, 0.22, 0.43);
    }
    for (let i = 0; i < 8; i++) {
      const x = (i - 3.5) * 2.5;
      stripe(g, x, 0, 0.189, 42, 0.181, 0x227086);
      for (const s of [-1, 1]) {
        stripe(g, x, s * 20.9, 1.09, 0.18, 0.185, 0x227086);
        g.box(white, x, 0.24, s * 23.29, 0.67, 0.49, 0.61);
        g.box(0x438fbb, x, 0.73, s * 23.28, 0.7, 0.06, 0.67);
      }
    }
    for (let i = -3; i <= 3; i++)
      for (let j = -5; j <= 5; j++) {
        g.box(
          Math.abs(j) === 5 ? 0xd35642 : j % 2 ? white : 0x4093b1,
          i * 2.5,
          0.189,
          j * 4.16,
          0.105,
          0.084,
          4.17,
        );
      }
  });
  for (const [x, z, r] of [
    [-291.9, 93.5, 4.9],
    [-291.9, 86.81, 3.47],
  ]) {
    model.solid(circle(x, z, r + 0.21, 36));
    g.post(C.pool, x, 0.09, z, r, 0.062, 28);
    g.strip(white, circle(x, z, r, 36), 0.19, 0.42, true);
  }
}
export function sports(model) {
  model.add('volleyball', '体育馆南侧排球场', 'sports', (g) => {
    const z = 18.46;
    g.box(0x6e9e8c, -296.9, 0.052, z, 25.1, 0.085, 24.25);
    model.floors.push({ p: rect(-309.45, 6.33, -284.35, 30.59), y: 0.16 });
    for (const x of [-303, -290.82]) {
      stripe(g, x, z, 9, 18, 0.144, 0x5086a6);
      outline(g, x, z, 9, 18, 0.072, 0.15);
      for (const k of [-1, 0, 1]) stripe(g, x, z + 3 * k, 9.01, 0.057, 0.156);
      for (const s of [-1, 1]) {
        const u = x + 5.16 * s;
        g.post(0x2e6e51, u, 0.14, z, 0.072, 2.62, 9);
        g.box(0x48905c, u, 0.14, z, 0.27, 1.54, 0.27);
        g.box(white, u, 1.43, z, 0.277, 0.07, 0.277);
      }
      for (let j = 0; j < 10; j++) g.box(0x454f4b, x, 1.47 + 0.109 * j, z, 10.35, 0.011, 0.012);
      for (let j = -40; j <= 40; j++) g.box(0x454f4b, x + j * 0.127, 1.47, z, 0.01, 0.97, 0.012);
      g.box(white, x, 2.42, z, 10.38, 0.067, 0.029);
      g.box(white, x, 1.44, z, 10.38, 0.033, 0.017);
      model.solid(rect(x - 5.32, z - 0.082, x + 5.32, z + 0.082));
    }
    for (const k of [-1, 1]) {
      const x = -296.9 + k * 12.47;
      for (let j = -3; j <= 3; j++) {
        g.post(0x416859, x, 0.14, z + 3.96 * j, 0.063, 3.45, 7);
      }
      for (let j = 0; j <= 10; j++) g.box(0x597c69, x, 0.29 + 0.325 * j, z, 0.031, 0.022, 23.79);
      for (let i = -47; i <= 47; i++) g.box(0x597c69, x, 0.285, z + i * 0.25, 0.018, 3.26, 0.018);
      model.solid(rect(x - 0.045, z - 11.88, x + 0.045, z + 11.88));
    }
  });
  model.add('track', '西区田径场 · 400 米环道', 'sports', (g) => running(g, model));
  model.add('track-rail', '田径场边栏与球形柱头', 'sports', (g) => trackRail(g, model));
  model.add('pool', '室外游泳池', 'sports', (g) => pool(g, model));
  model.add('courts', '篮球场', 'sports', (g) => {
    g.frame(-307, -127.48, 0.012, () => {
      model.floors.push({ p: plan(g, rect(-37.995, -31.4, 37.995, 31.4)), y: 0.151 });
      g.box(0x899591, 0, 0.047, 0, 75.99, 0.09, 62.8);
      for (let i = -1.5; i <= 1.5; i++)
        for (let j of [-1, 1]) g.frame(i * 18.37, j * 15.58, 0, () => basketball(g, j));
      for (let i = -1.5; i <= 1.5; i++)
        for (const j of [-30.01, 0, 30.01]) {
          const [x, , z] = g.point(i * 18.37, 0, j);
          model.solid(circle(x, z, 0.216, 8));
        }
    });
  });
  model.add('tennis', '室外网球场', 'sports', (g) => {
    g.frame(-421.16, -186.2, 0.009, () => {
      g.box(0x649981, 0, 0.06, 0, 75.4, 0.075, 41.72);
      model.floors.push({ p: plan(g, rect(-37.7, -20.86, 37.7, 20.86)), y: 0.144 });
      for (let i = -2; i <= 2; i++) g.frame(i * 14.63, 0, 0, () => tennisCourt(g, model));
      // Keep the court accessible from the paths to the south and east.
      // Fence runs and their collision strips share the same two openings.
      net(
        g,
        model,
        [
          [1.2, 20.65],
          [37.5, 20.65],
          [37.5, 13.7],
        ],
        3.45,
      );
      net(
        g,
        model,
        [
          [37.5, 11.3],
          [37.5, -20.65],
          [-37.5, -20.65],
          [-37.5, 20.65],
          [-1.2, 20.65],
        ],
        3.45,
      );
    });
    g.box(0x729479, -464, 0.043, -185.6, 10.87, 0.1, 42.41);
  });
  const firstNet = model.obstacles.length;
  model.add('eastpitch', '东区球场 · 两片五人制足球场', 'sports', (g) => futsal(g, model));
  for (const o of model.obstacles.slice(firstNet)) o.footprint = null;
  model.add('east-straight', '工程楼东侧直跑道', 'sports', (g) => {
    g.box(0xb5614f, 111, 0.07, -89.76, 5.14, 0.05, 84.84);
    for (let i = -2; i <= 2; i++) stripe(g, 111 + 1.21 * i, -89.75, 0.07, 84.68, 0.132);
  });
}
