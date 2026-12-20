import { C, glass, metal, stone } from './materials.js';
import { rect, transform } from './geo.js';
import { inscription, windowBay, door } from './architecture.js';
import { downlight } from './exterior.js';

const blue = 0x07559f,
  ocean = 0x006fb7,
  red = 0xd23d3e,
  ice = 0xf6f7ed,
  steel = metal(0x899b9b);
const timber = 0xbd8250,
  bench = 0x995b34;
const x0 = 43.12,
  z0 = 116.92,
  orientation = Math.PI + 0.0189;
const world = transform(x0, z0, orientation);
const goods = [0xf0d482, 0x369e8d, 0xd84e38, 0x749fc4, 0xe69446, 0xeceac8, 0x71a447, 0xee926a];

// The school video shows a deep blue folded lightbox, raised serif letters
// and a scalloped red valance just below the fascia.
function shopSign(g) {
  const x = 14.62,
    w = 29.78;
  g.box(metal(0x12375e), x, 2.721, 1.05, w, 0.989, 0.518);
  g.box(blue, x, 2.771, 1.304, w - 0.12, 0.879, 0.071);
  g.box(ice, x, 2.736, 1.339, w, 0.065, 0.036);
  g.box(ocean, x, 3.636, 1.33, w, 0.1, 0.139);
  g.box(0x095298, x, 2.687, 1.327, w, 0.078, 0.162);
  for (let i = 1; i < 14; i++) {
    const u = x - w / 2 + (i * w) / 14;
    if (Math.abs(u - doorX) < 3.5) continue;
    g.box(0x074d89, u, 2.804, 1.343, 0.023, 0.821, 0.015);
  }
  inscription(g, 'LAWSON', doorX - 0.28, 3.217, 1.354, 0.773, false, ice, 1, 0.09);
  inscription(g, '罗森', doorX + 2.196, 3.22, 1.354, 0.434, false, ice, 1.12, 0.063);
  // Scallops follow the run of the awning, with a fine white bound edge.
  g.box(0x802139, x, 2.632, 1.167, w, 0.064, 0.491);
  const width = w / 74;
  const p = (i, f, v) => [x - w / 2 + width * (i + f), 2.49 - 0.075 * Math.sin(f * Math.PI) + v, 1.458];
  for (let i = 0; i < 74; i++) {
    for (let j = 0; j < 4; j++) {
      const a = p(i, j / 4, 0),
        b = p(i, (j + 1) / 4, 0);
      const c = [b[0], 2.661, 1.404],
        d = [a[0], 2.661, 1.404];
      g.face(0xb13649, a, b, c, d);
      g.face(0x832939, d, c, b, a);
      g.face(0xf5cebd, p(i, j / 4, -0.021), p(i, (j + 1) / 4, -0.021), b, a);
    }
  }
  for (let i = 0; i < 10; i++) {
    const u = 1.35 + i * 2.93;
    g.box(0xa9a8a0, u, 3.273, 0.35, 0.028, 0.019, 1.06);
    downlight(g, u, 3.291, 0.578, 0.104);
  }
  for (const s of [-1, 1]) {
    const u = x + s * (w / 2 - 0.077);
    g.box(0x184477, u, 2.702, 0.68, 0.167, 0.994, 1.362);
    g.box(red, u, 2.542, 0.651, 0.158, 0.142, 1.411);
  }
}

function slidingEntry(g) {
  const metalFrame = metal(0xd6d8d5);
  g.box(0x344247, doorX, 2.458, 0.121, 4.982, 0.249, 0.289);
  g.box(metalFrame, doorX, 2.504, 0.265, 5.092, 0.179, 0.084);
  g.box(0x303638, doorX, 2.485, 0.321, 0.348, 0.11, 0.093);
  g.box(0x7fc7a1, doorX, 2.526, 0.369, 0.038, 0.021, 0.019);
  for (const s of [-1, 1]) {
    // Open sliding leaves park over the sidelights, away from the approach.
    const x = doorX + s * 1.564;
    g.panel(C.curtain, x, 0.216, 0.163, 1.196, 2.27);
    for (const d of [-1, 1]) g.box(metalFrame, x + d * 0.59, 0.154, 0.182, 0.064, 2.373, 0.095);
    for (const y of [0.152, 2.36]) g.box(metalFrame, x, y, 0.171, 1.206, 0.106, 0.102);
    g.box(0x1889ae, x, 1.029, 0.202, 1.141, 0.142, 0.026);
    for (const y of [1.052, 1.134]) g.panel(0x4dabc3, x, y, 0.224, 1.138, 0.012);
    g.box(0xf3f1ed, doorX + s * 1.338, 1.546, 0.208, 0.474, 0.299, 0.02);
    inscription(g, '进口', doorX + s * 1.338, 1.693, 0.222, 0.158, false, 0x4f4544, 1.228);
    const u = doorX + s * 2.398;
    g.box(0x635f5c, u, 0.106, 0.003, 0.394, 3.201, 0.46);
    g.box(0x8c8581, u, 0.237, 0.252, 0.353, 2.918, 0.043);
    for (let i = 1; i <= 4; i++) g.box(0x5e5856, u, 0.178 + i * 0.583, 0.277, 0.354, 0.017, 0.022);
    g.box(0x434947, u, 0.114, 0.137, 0.433, 0.176, 0.34);
  }
  for (const v of [0.045, 0.148, 0.239]) g.box(steel, doorX, 0.142, v, 2.46, 0.024, 0.054);
  g.box(0x354249, doorX, 0.139, -0.571, 2.341, 0.029, 1.128);
  for (let i = -11; i <= 11; i++) g.box(0x485257, doorX + 0.097 * i, 0.168, -0.571, 0.048, 0.008, 1.061);
}

function stock(g, x, z, w, rows, seed, fridge) {
  const casing = fridge ? 0xdce3de : 0xe9ddbf;
  const h = rows * 0.33 + 0.32;
  g.box(casing, x, 0.12, z - 0.23, w, h, 0.08);
  for (const s of [-1, 1]) g.box(casing, x + s * (w / 2 - 0.025), 0.12, z, 0.05, h, 0.55);
  const count = Math.floor(w / 0.18);
  for (let j = 0; j < rows; j++) {
    const y = 0.28 + j * 0.33;
    g.box(casing, x, y, z, w, 0.045, 0.58);
    g.box(fridge ? 0x9fbaba : 0xe8ad47, x, y, z + 0.295, w, 0.049, 0.021);
    for (let k = 0; k < count; k++) {
      const u = x + (k - (count - 1) / 2) * 0.18,
        c = goods[(seed + j * 5 + Math.floor(k / 3)) % goods.length];
      const height = 0.178 + 0.031 * ((j + k + seed) % 3);
      if (fridge) {
        g.post(c, u, y + 0.045, z + 0.14, 0.066, height, 6);
        g.post(ice, u, y + 0.045 + height, z + 0.14, 0.041, 0.037, 6);
      } else g.box(c, u, y + 0.045, z + 0.14, 0.151, height, 0.188);
      g.panel(ice, u, y + 0.105, z + 0.241, 0.098, 0.033);
    }
  }
  g.box(ice, x, h + 0.12, z, w, 0.127, 0.58);
  if (fridge) {
    g.panel(blue, x, h + 0.14, z + 0.302, w, 0.071);
    g.box(steel, x, 0.15, z + 0.33, 0.044, h - 0.05, 0.048);
  }
}
// The shop faces the path. Leave the centreline of the door clear all the way
// across the tables and keep the umbrella posts in the middle of the tabletops.
const doorX = 20.8;
const tables = [
  [-6.34, 5.46],
  [-2.77, 5.46],
  [2.77, 5.46],
  [6.34, 5.46],
  [-3.7, 9.03],
  [3.7, 9.03],
].map(([dx, z]) => [doorX + dx, z]);
export const umbrellaPoints = tables.map((p) => world(...p));

function umbrella(g) {
  const pole = metal(0xd3d9dd),
    pipe = 0xc4e3f5;
  g.post(0x384752, 0, 0.056, 0, 0.233, 0.09, 12);
  g.post(pole, 0, 0.145, 0, 0.032, 2.861, 10);
  g.post(steel, 0, 0.876, 0, 0.061, 0.025, 10);
  g.post(0x324969, 0, 1.94, 0, 0.056, 0.129, 10);
  g.post(pole, 0, 2.936, 0, 0.061, 0.068, 10, 0.026);
  // Each octagonal panel is tensioned between its two ribs. A short valance
  // hangs below the rim, with a narrow contrasting bound edge.
  const rib = (i) => {
    const a = ((i + 0.5) * Math.PI) / 4;
    return [1.59 * Math.cos(a), 1.59 * Math.sin(a)];
  };
  for (let i = 0; i < 8; i++) {
    const a = rib(i),
      b = rib(i + 1);
    const cloth = i % 2 ? 0x1263ba : 0x196dc5;
    const fabric = (t, f, dy = 0) => {
      const sag = 0.045 * Math.sin(t * Math.PI) * f;
      return [(a[0] + t * (b[0] - a[0])) * f, 2.93 - 0.565 * f - sag + dy, (a[1] + t * (b[1] - a[1])) * f];
    };
    g.beam(pole, [0, 2.891, 0], fabric(0, 1, -0.019), 0.014, 6);
    g.beam(pole, [0, 2.01, 0], fabric(0, 0.61, -0.028), 0.013, 6);
    for (let k = 0; k < 4; k++) {
      const t = k / 4,
        u = (k + 1) / 4;
      const top = [0, 2.93, 0],
        a0 = fabric(t, 1),
        b0 = fabric(u, 1);
      g.face(cloth, top, b0, a0);
      g.face(0x4388c4, top, a0, b0);
      const a1 = fabric(t, 1, -0.123),
        b1 = fabric(u, 1, -0.123);
      const a2 = fabric(t, 1, -0.147),
        b2 = fabric(u, 1, -0.147);
      for (const [m, points] of [
        [cloth, [a0, b0, b1, a1]],
        [pipe, [a1, b1, b2, a2]],
      ]) {
        g.face(m, ...points);
        g.face(m, ...points.slice().reverse());
      }
    }
    g.beam(0x8bc4ed, [0, 2.931, 0], fabric(0, 1), 0.008, 5);
  }
  g.post(0x1956a0, 0, 2.87, 0, 0.16, 0.082, 8, 0.056);
}

function table(g) {
  for (const s of [-1, 1]) {
    g.box(0x3d5250, s * 0.7, 0.1, 0, 0.077, 0.705, 0.35);
    g.box(0x36484b, s * 0.7, 0.056, 0, 0.104, 0.116, 1.64);
    for (const t of [-1, 1]) g.box(steel, s * 0.7, 0.17, t * 0.637, 0.066, 0.35, 0.062);
    for (const offset of [-0.092, 0.092]) g.box(bench, 0, 0.52, s * 0.637 + offset, 1.94, 0.066, 0.169);
  }
  for (let i = -2; i <= 2; i++) g.box(timber, 0, 0.81, 0.151 * i, 2.04, 0.067, 0.145);
  umbrella(g);
}

export function lawson(g, model) {
  // Local +Z points towards the campus. The west end steps back around the gatehouse.
  const solid = (x, z, w, d) =>
    model.solid(rect(x - w / 2, z - d / 2, x + w / 2, z + d / 2).map((p) => world(...p)));
  const floor = (x, z, w, d, y) =>
    model.floors.push({ p: rect(x - w / 2, z - d / 2, x + w / 2, z + d / 2).map((p) => world(...p)), y });
  g.frame(x0, z0, orientation, () => {
    const wall = stone(0xe1dbc6);
    g.box(C.path, 14.65, 0.05, -2.76, 29.3, 0.085, 6.63);
    floor(14.65, -2.76, 29.3, 6.63, 0.14);
    g.box(wall, 14.65, 0.11, -5.96, 29.3, 3.36, 0.2);
    solid(14.65, -5.96, 29.3, 0.2);
    for (const u of [0.12, 29.2]) {
      g.box(wall, u, 0.1, -3, 0.21, 3.3, 5.98);
      solid(u, -3, 0.21, 5.98);
    }
    g.box(C.roof, 14.62, 3.45, -2.55, 29.78, 0.264, 7.27);
    g.box(C.ivory, 14.62, 3.29, -2.55, 29.79, 0.19, 7.3);
    for (const v of [0.97, -6.1]) g.box(steel, 14.62, 3.64, v, 29.79, 0.12, 0.16);
    for (let i = 0; i < 10; i++) {
      for (const v of [-0.29, -3.94]) {
        g.box(C.lamp, 1.35 + i * 2.93, 3.245, v, 1.55, 0.05, 0.18);
      }
    }
    shopSign(g);
    slidingEntry(g);
    for (const [l, r, bays] of [
      [0.16, doorX - 1.22, 11],
      [doorX + 1.22, 29.15, 4],
    ]) {
      const x = (l + r) * 0.5,
        w = r - l;
      solid(x, -0.024, w, 0.104);
      g.box(steel, x, 0.11, 0, w, 0.255, 0.144);
      const step = w / bays;
      for (let i = 0; i < bays; i++) {
        const u = l + step * (i + 0.5);
        g.panel(C.curtain, u, 0.338, 0.014, step - 0.041, 2.935);
        if (i) g.box(steel, u - step / 2, 0.32, 0, 0.072, 2.989, 0.117);
        g.box(0xd1deda, u, 0.357, 0.036, step - 0.064, 0.649, 0.018);
        for (const d of [-0.29, 0, 0.29]) {
          const a = u + d * step;
          g.panel(0xb0ccc9, a, 0.489, 0.05, 0.164, 0.167);
          g.panel(0xc5d9d4, a, 0.518, 0.055, 0.098, 0.107);
        }
      }
      for (const h of [1.006, 2.346, 2.76]) g.box(steel, x, h, 0, w, 0.062, 0.104);
      g.box(0x147b9e, x, 1.037, 0.067, w, 0.135, 0.021);
      for (const y of [1.056, 1.137]) g.box(0x47a4ba, x, y, 0.081, w, 0.012, 0.008);
    }
    for (const s of [-1, 1]) {
      const center = doorX + 4.776 * s;
      g.box(steel, doorX + s * 1.22, 0.12, 0, 0.105, 2.57, 0.155);
      solid(doorX + s * 1.564, 0.17, 1.245, 0.109);
      solid(doorX + s * 2.398, 0.061, 0.422, 0.51);
      for (const h of [0.28, 0.68, 1.08]) {
        g.box(0x6c8b92, center, h, -0.49, 6.91, 0.05, 0.63);
        if (h < 1)
          for (let k = -12; k <= 12; k++)
            g.box(goods[Math.floor((k + 12) / 4)], center + k * 0.249, h + 0.05, -0.41, 0.225, 0.246, 0.34);
      }
      solid(center, -0.51, 6.92, 0.68);
    }
    for (let i = 0; i < 14; i++) stock(g, 1.54 + i * 2, -5.51, 1.94, 5, i, true);
    solid(14.54, -5.5, 27.97, 0.7);
    for (const x of [2.6, 6.48, 10.42, 14.1, 17.68, 24.34]) {
      stock(g, x, -3.03, 2.42, 4, Math.floor(x), false);
      g.frame(x, -3.5, Math.PI, () => stock(g, 0, 0, 2.42, 4, 1, false));
      solid(x, -3.25, 2.44, 1.13);
    }
    g.box(0xace0da, 27.78, 0.13, -2.74, 1.24, 0.94, 2.79);
    g.box(ice, 27.78, 1.06, -2.74, 1.34, 0.075, 2.89);
    g.box(C.dark, 27.57, 1.14, -2.11, 0.185, 0.29, 0.5);
    g.box(0xf1e5ce, 28.08, 1.14, -3.35, 0.51, 0.49, 0.72);
    solid(27.78, -2.74, 1.34, 2.9);
    // Gate-side service rooms, ending at the existing masonry pier.
    g.box(wall, 34.25, 0.08, -1.49, 9.81, 3.36, 2.95);
    g.box(C.ash, 34.25, 3.34, -1.32, 9.94, 0.29, 3.5);
    solid(34.25, -1.49, 9.81, 2.95);
    windowBay(g, 35.66, 1.04, 0.037, 5.55, 1.46, { bars: 5, frame: C.trim, glass: glass(0x536d70) });
    door(g, 31.1, 0.13, 0.03, 1.88, 2.22);
    for (const [i, c] of [0x256988, 0x53703f, 0x51504f].entries()) {
      const x = 2.15 - i * 0.61;
      g.box(c, x, 0.128, 0.33, 0.55, 0.867, 0.48);
      g.box(C.dark, x, 0.99, 0.33, 0.595, 0.09, 0.526);
      g.box(C.white, x, 0.69, 0.578, 0.36, 0.13, 0.016);
    }
    solid(1.54, 0.33, 1.83, 0.48);
    for (const [x, z] of tables) {
      g.frame(x, z, 0, () => table(g));
      solid(x, z, 2.04, 1.64);
    }
  });
}
