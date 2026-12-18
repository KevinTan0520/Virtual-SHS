import { C, pigment, M } from './materials.js';
import { TAU, circle, rect, mix } from './geo.js';
import { railing } from './architecture.js';

const white = 0xf5efe0,
  clay = 0xb64f3e;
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
function goal(g, x, z, w = 7.32, h = 2.44) {
  g.frame(x, z, 0, () => {
    for (const s of [-1, 1]) {
      g.post(white, s * w * 0.5, 0.15, 0, 0.065, h, 8);
      g.beam(white, [(s * w) / 2, 0.14, 1.72], [(s * w) / 2, h + 0.15, 0.41], 0.052, 6);
      g.beam(white, [(s * w) / 2, h + 0.15, 0], [(s * w) / 2, h + 0.15, 0.41], 0.048, 6);
    }
    g.box(white, 0, h + 0.11, 0, w + 0.11, 0.11, 0.12);
    for (let j = 0; j <= 6; j++)
      g.box(0xced8ca, 0, 0.22 + (h * j) / 6, 1.72 - (1.31 * j) / 6, w, 0.023, 0.024);
    for (let i = 0; i <= 17; i++) {
      const u = w * (i / 17 - 0.5);
      g.beam(0xcdd7ca, [u, 0.14, 1.72], [u, h + 0.15, 0.41], 0.012, 4);
    }
  });
}
function soccer(g, w, d) {
  const big = w > 45,
    r = big ? 9.15 : 3.55,
    h = d / 2;
  const n = big ? 12 : 8;
  for (let i = 0; i < n; i++)
    stripe(g, 0, -h + (d * (i + 0.5)) / n, w, d / n, 0.143, pigment(M.STRIPE, i % 2 ? 0x76a754 : 0x6c9d4e));
  outline(g, 0, 0, w, d, big ? 0.17 : 0.12);
  stripe(g, 0, 0, w, 0.126);
  arc(g, 0, 0, r, 0, TAU, 0.144, 0.17, white, 56);
  g.flat(white, circle(0, 0, 0.28, 15), 0.17);
  for (const s of [-1, 1])
    g.frame(0, s * h, s === 1 ? 0 : Math.PI, () => {
      const bw = big ? 40.32 : 12.8,
        bd = big ? 16.5 : 6.7,
        m = big ? 11 : 4.4;
      stripe(g, 0, -bd, bw, 0.155);
      for (const v of [-1, 1]) {
        stripe(g, (v * bw) / 2, -bd / 2, 0.15, bd);
        if (big) stripe(g, v * 9.16, -2.75, 0.136, 5.5);
      }
      if (big) stripe(g, 0, -5.5, 18.32, 0.136);
      g.flat(white, circle(0, -m, 0.2, 12), 0.168);
      arc(g, 0, -m, r, -Math.PI * 0.79, -Math.PI * 0.21, 0.14);
      goal(g, 0, 0.06, big ? 7.32 : 4.2, big ? 2.44 : 2.05);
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
function running(g) {
  g.frame(-363.24, 17.02, -0.005, () => {
    const r = 36.5,
      half = 42.195,
      outer = r + 8 * 1.22;
    g.prism(clay, stadium(outer + 0.84, half), 0.04, 0.077);
    stripe(g, -r - 5.07, -3.6, 10.4, 126, 0.12, clay);
    stripe(g, r + 5.07, 3.6, 10.4, 126, 0.12, clay);
    // Alternating track tones and individual staggered lane markings.
    for (let i = 0; i < 8; i++) {
      const p = stadium(r + (i + 0.5) * 1.22, half);
      g.strip(i % 2 ? 0xb94e3e : 0xbc5442, p, 0.124, 1.22, true);
      if (i > 0) {
        const rad = r + i * 1.22 + 0.61,
          a = (TAU * (i * 1.22 - 0.1)) / rad;
        for (const s of [-1, 1])
          g.frame(s * Math.cos(a) * rad, s * (half + Math.sin(a) * rad), a, () =>
            stripe(g, 0, 0, 1.21, 0.105, 0.141, white),
          );
      }
    }
    for (let i = 0; i <= 8; i++) {
      g.strip(white, stadium(r + i * 1.22, half), 0.136, i === 0 || i === 8 ? 0.143 : 0.079, true);
      for (const s of [-1, 1]) stripe(g, s * (r + i * 1.22), s * (-half - 8.6), 0.072, 17.23, 0.138);
    }
    for (const s of [-1, 1]) {
      stripe(g, s * (r + 4.88), s * half, 9.87, 0.21, 0.14);
      for (const z of [-21, 0, 21])
        for (let i = 0; i < 8; i++)
          stripe(g, s * (r + 0.59 + i * 1.22), z, 0.49, 0.123, 0.142, i % 2 ? 0xeee9e0 : 0xe6c365);
      stripe(g, 0, s * 61.5, 39.53, 1.35, 0.136, 0xd17758);
      for (const t of [-1, 1]) stripe(g, t * 20.64, s * 61.5, 6.27, 3.83, 0.14, 0xe3bb85);
      stripe(g, 0, s * 61.5, 24, 0.092, 0.144);
      g.box(0x3974a3, 0, 0.14, s * 51.53, 6.9, 0.73, 3.88);
      g.box(0x64a7cb, 0, 0.87, s * 51.53, 6.94, 0.1, 3.94);
    }
    soccer(g, 68, 94.5);
  });
}
function hoop(g, x, z) {
  g.post(0x296f69, x, 0.14, z + 0.3, 0.108, 3.39, 8);
  g.beam(0x367c71, [x, 3.1, z + 0.3], [x, 3.7, z - 1.11], 0.095, 6);
  g.box(0xdce4da, x, 2.97, z - 1.12, 1.8, 1.07, 0.07);
  g.line(0xd76848, circle(x, z - 1.39, 0.233, 14), 3.18, 0.049, 0.041, true);
  for (const t of [-1, 1]) g.box(0xde835e, x + t * 0.317, 3.17, z - 1.164, 0.034, 0.43, 0.02);
  g.box(0xde835e, x, 3.59, z - 1.164, 0.66, 0.032, 0.02);
}
function basketball(g) {
  stripe(g, 0, 0, 15, 28, 0.148, 0x538e83);
  outline(g, 0, 0, 15, 28, 0.094);
  stripe(g, 0, 0, 15, 0.09);
  arc(g, 0, 0, 1.8, 0, TAU);
  for (const s of [-1, 1])
    g.frame(0, 14 * s, s === 1 ? 0 : Math.PI, () => {
      stripe(g, 0, -2.89, 4.92, 5.78, 0.152, 0xbd775a);
      outline(g, 0, -2.89, 4.92, 5.78, 0.08);
      arc(g, 0, -5.78, 1.8, 0, TAU, 0.082);
      arc(g, 0, -1.59, 6.67, Math.PI, TAU, 0.088);
      for (const d of [-1, 1]) stripe(g, d * 6.67, -0.795, 0.08, 1.59);
      hoop(g, 0, 0);
    });
}
function tennisCourt(g) {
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
function net(g, p, height = 3.05) {
  railing(g, p, 0.15, height, 0x407169, true, 4.4);
  for (let i = 0; i < p.length; i++) {
    const [x, z] = p[i],
      [u, v] = p[(i + 1) % p.length],
      n = Math.ceil(Math.hypot(u - x, v - z) / 0.68);
    for (let j = 0; j < n; j++)
      g.box(0x416f63, mix(x, u, j / n), 0.15, mix(z, v, j / n), 0.022, height, 0.022);
    for (let j = 0; j < 5; j++) g.beam(0x487869, [x, 0.32 + j * 0.56, z], [u, 0.32 + j * 0.56, v], 0.016, 4);
  }
}
function pool(g) {
  g.frame(-295.85, 55.96, 0.044, () => {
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
  model.add('track', '西区田径场 · 400 米环道', 'sports', running);
  model.add('pool', '室外游泳池', 'sports', pool);
  model.solid(rect(-306.43, 32.62, -284.93, 79.06));
  model.solid(circle(-292, 92, 4.8, 20, 8.2));
  model.add('courts', '篮球场', 'sports', (g) => {
    g.frame(-307, -127.48, 0.012, () => {
      g.box(0x829790, 0, 0.047, 0, 75.99, 0.09, 62.8);
      for (let i = -1.5; i <= 1.5; i++)
        for (let j of [-1, 1]) g.frame(i * 18.37, j * 15.58, 0, () => basketball(g));
      for (let i = -1.5; i <= 1.5; i++)
        for (let s of [-1, 1])
          g.frame(i * 18.35, s * 30.54, s === 1 ? 0 : Math.PI, () => goal(g, 0, 0, 3.27, 2.06));
    });
  });
  model.add('tennis', '室外网球场', 'sports', (g) => {
    g.frame(-421.16, -186.2, 0.009, () => {
      g.box(0x649981, 0, 0.06, 0, 75.4, 0.075, 41.72);
      for (let i = -2; i <= 2; i++) g.frame(i * 14.63, 0, 0, () => tennisCourt(g));
      net(g, rect(-37.5, -20.65, 37.5, 20.65), 3.45);
    });
    g.box(0x729479, -464, 0.043, -185.6, 10.87, 0.1, 42.41);
  });
  model.add('eastpitch', '东区球场', 'sports', (g) => {
    g.frame(-112.61, -91.21, 0.017, () => {
      g.box(0x739751, 0, 0.05, 0, 21.96, 0.081, 65.3);
      soccer(g, 19.65, 60);
      net(g, rect(-10.85, -32.57, 10.85, 32.57), 3.33);
    });
    g.box(0xb5614f, 111, 0.07, -89.76, 5.14, 0.05, 84.84);
    for (let i = -2; i <= 2; i++) stripe(g, 111 + 1.21 * i, -89.75, 0.07, 84.68, 0.132);
  });
}
