// East axis. Proportions of the portal, attic, glazing and roof equipment are photographic estimates.
import { rect, TAU } from './geo.js';
import { C, stone, metal, tint, glass } from './materials.js';
import {
  block,
  facadeRow,
  windowBay,
  roofDeck,
  inscription,
  hip,
  stairs,
  door,
  railing,
} from './architecture.js';

const ice = stone(0xd8e3e5),
  iceTrim = stone(0xb5c7cd),
  granite = stone(0xc3b8a7),
  limestone = stone(0xeee2c8);
const darkWindow = glass(0x44616a);

function flag(g, x, y, z, h) {
  g.post(metal(0xa2a89f), x, y, z, 0.052, h, 8, 0.033);
  g.ellipsoid(C.gold, x, y + h + 0.02, z, 0.096, 0.096, 0.096, 8, 4);
  const point = (t, v) => [
    x + 0.05 + t * 2.94,
    y + h - 0.23 - v * 1.96 - 0.13 * Math.sin(t * 5) + 0.1 * t,
    z + 0.2 * Math.sin(7.2 * t) - 0.1 * t + 0.06 * v,
  ];
  for (let i = 0; i < 22; i++) {
    const u = i / 22,
      v = (i + 1) / 22;
    const a = point(u, 0),
      b = point(u, 1),
      c = point(v, 1),
      d = point(v, 0);
    g.face(0xd51e19, a, b, c, d);
    g.face(0xcf201b, d, c, b, a);
  }
  for (const [u, v, r, rot] of [
    [5, 5, 3, 0],
    [10, 2, 1, 0.98],
    [12, 4, 1, 1.43],
    [12, 7, 1, 1.84],
    [10, 9, 1, 2.25],
  ]) {
    const p = (ang, size) => {
      const q = point((u + Math.sin(ang) * size) / 30, (v - Math.cos(ang) * size) / 20);
      q[2] += 0.017;
      return q;
    };
    for (let j = 0; j < 5; j++) {
      const a = rot + (j * TAU) / 5;
      g.face(0xffdc49, p(a, r), p(a - TAU / 10, r * 0.4), p(a, 0), p(a + TAU / 10, r * 0.4));
    }
  }
}

// Three inset panels between rows of steel-framed windows.
function historicBay(g, x, y, z, w, frame = C.white, gl = C.sky) {
  windowBay(g, x, y, z, w, 2.05, { glass: gl, frame, bars: w > 2.5 ? 4 : 2, transom: 0.54, thick: 0.081 });
  g.box(tint(frame, 0.93), x, y - 1.6, z + 0.05, w + 0.14, 1.24, 0.16);
  g.panel(0xead8a8, x, y - 1.51, z + 0.139, w - 0.06, 1.06);
  g.panel(0xc8d3d3, x, y - 1.42, z + 0.148, w - 0.23, 0.88);
}

export function longmen(g) {
  const h = 13.28;
  g.frame(0, 0, 0.019, () => {
    const outline = [
      [-33.1, -10.2],
      [33.1, -10.2],
      [33.1, 9.65],
      [24, 9.65],
      [24, 7.05],
      [7.75, 7.05],
      [7.75, 7.73],
      [-7.75, 7.73],
      [-7.75, 7.05],
      [-24, 7.05],
      [-24, 9.65],
      [-33.1, 9.65],
    ];
    g.prism(ice, outline, 0, h, [], 0x81847f, 0.87);
    g.line(C.foundation, outline, 0.05, 0.26, 0.62, true);
    g.line(iceTrim, outline, h - 0.08, 0.33, 0.32, true);
    g.line(C.white, outline, h + 0.24, 0.28, 0.11, true);
    // Paired end projections flanking four bays on each side of the main portico.
    for (const s of [-1, 1]) {
      for (const [start, end, z, n] of [
        [7.82, 23.92, 7.05, 4],
        [24.05, 33.1, 9.65, 2],
      ]) {
        const span = (end - start) / n;
        for (let j = 0; j <= n; j++) {
          const x = s * (start + span * j);
          g.box(iceTrim, x, 0.48, z + 0.1, 0.39, h - 0.23, 0.31);
          g.box(ice, x, 0.62, z + 0.29, 0.26, h - 0.62, 0.09);
          if (j === n) continue;
          for (let i = 0; i < 3; i++) {
            const u = s * (start + span * (j + 0.5)),
              b = 1.57 + i * 3.86;
            historicBay(
              g,
              u,
              b,
              z + 0.01,
              span - 0.94,
              C.white,
              tint(C.pane, 0.88 + 0.06 * ((i + j * 3) % 6)),
            );
          }
        }
      }
      // Narrow white rainwater pipes and covered joints.
      for (const x of [8.22, 23.55, 32.67])
        g.post(0xe5e4dc, s * x, 0.24, (x > 24 ? 9.65 : 7.05) + 0.28, 0.058, 12.78, 7);
      g.frame(s * 33.1, -0.25, (-s * Math.PI) / 2, () =>
        facadeRow(g, 19.7, h, 3, 'school', { count: 5, door: 3.1 }),
      );
      g.frame(s * 24, 8.3, (s * Math.PI) / 2, () => {
        for (let i = 0; i < 3; i++) windowBay(g, 0, 1.56 + 3.86 * i, 0, 1.12, 2.05);
      });
    }
    g.frame(0, -10.2, Math.PI, () => facadeRow(g, 66, h, 3, 'school', { count: 16, door: 4 }));
    // Recessed south lobby. The three full-height openings are real voids.
    g.box(limestone, 0, 0.25, 7.8, 15.12, 8.44, 0.18);
    for (const [x, w] of [
      [-4.8, 2.15],
      [0, 2.36],
      [4.8, 2.15],
    ]) {
      door(g, x, 0.63, 7.94, w, 3.02, 0xcac9bf, 2, x === 0 ? C.deep : C.ash);
      g.box(granite, x, 3.63, 8.08, w + 0.5, 0.22, 0.3);
      g.box(C.trim, x, 3.85, 8.01, w + 0.72, 0.15, 0.34);
      windowBay(g, x, 5.55, 7.91, w + 0.16, 2.16, { glass: C.teal, frame: 0xccc9bc, bars: x === 0 ? 3 : 2 });
    }
    g.face(0xcebca2, [-0.68, 3.98, 8.19], [0.68, 3.98, 8.19], [0, 4.54, 8.19]);
    g.box(granite, 0, 0.03, 9.36, 15.44, 0.59, 3.22);
    stairs(g, 0, 10.97, 0.065, 15.78, 0.565, 4, 0.38, granite);
    for (const [x, w] of [
      [-6.86, 1.58],
      [-2.52, 1.34],
      [2.52, 1.34],
      [6.86, 1.58],
    ]) {
      g.box(granite, x, 0.6, 9.41, w, 8.96, 3.04);
      g.box(0xb5aca0, x, 0.5, 9.36, w + 0.1, 0.35, 3.26);
      for (const s of [-1, 1]) {
        g.box(0xd7ccba, x + s * (w * 0.5 - 0.16), 0.83, 10.956, 0.087, 9.35, 0.07);
        g.box(0xafa798, x + s * (w * 0.5 - 0.29), 0.86, 10.957, 0.038, 9.19, 0.04);
      }
    }
    g.box(granite, 0, 8.07, 9.4, 15.3, 2.18, 3.08);
    for (let i = -15; i <= 15; i++) g.box(0xb1a99b, i * 0.471, 8.19, 10.946, 0.023, 2.07, 0.023);
    for (const [x, w] of [
      [-4.63, 2.88],
      [0, 3.7],
      [4.63, 2.88],
    ]) {
      for (const s of [-1, 1]) {
        const a = x + (s * w) / 2;
        const p = [
          [a, 7.71, 10.98],
          [a, 8.1, 10.98],
          [a - s * 0.34, 8.1, 10.98],
        ];
        g.face(granite, ...(s > 0 ? p : p.reverse()));
      }
      g.box(0xd6cab7, x, 8.05, 10.98, 0.32, 0.64, 0.15);
      g.box(0xe3d8c9, x, 8.66, 11, 0.4, 0.09, 0.18);
    }
    g.box(0xebe0cb, 0, 10.24, 9.42, 15.46, 0.12, 3.22);
    // Stepped Art Deco attic and the narrow, gold-lettered central cartouche.
    for (const [w, top, depth] of [
      [15.6, 13.69, 1.24],
      [11.96, 14.04, 1.42],
      [9.88, 14.42, 1.49],
      [7.39, 14.78, 1.56],
      [5.98, 15.38, 1.65],
      [4.25, 16.05, 1.76],
      [2.52, 16.48, 1.89],
      [1.58, 16.85, 2.01],
    ]) {
      g.box(ice, 0, 10.28, 7.2 + depth / 2, w, top - 10.28, depth);
      g.box(iceTrim, 0, top, 7.2 + depth / 2, w + 0.09, 0.14, depth + 0.14);
    }
    for (let i = -3; i <= 3; i++) {
      const x = i * 1.55;
      windowBay(g, x, 10.39, 9.22, 1.17, 1.57, {
        bars: 2,
        glass: C.teal,
        frame: C.white,
        transom: 0.67,
        sill: false,
      });
    }
    for (const s of [-1, 1]) {
      for (const [x, y] of [
        [1.13, 16.51],
        [2.06, 16.07],
        [3, 15.44],
        [5.78, 14.09],
        [7.48, 13.7],
      ]) {
        g.box(iceTrim, s * x, 10.34, 9.24, 0.17, y - 10.34, 0.2);
        g.box(ice, s * x, 10.35, 9.37, 0.09, y - 10.45, 0.07);
      }
      for (let j = 0; j < 7; j++) g.box(0x92aaaf, s * (3.32 + j * 0.341), 13.08, 8.91, 0.098, 0.53, 0.13);
    }
    g.box(0xe2e8e6, 0, 12.11, 9.3, 1.66, 4.69, 0.33);
    inscription(g, '龙门楼', 0, 14.37, 9.48, 1.03, true, 0x9a6929, 1.29);
    inscription(g, '龙门楼', -0.023, 14.399, 9.5, 1.03, true, 0xe6b959, 1.29);
    flag(g, 0, 16.82, 8.18, 5.7);
    for (const s of [-1, 1]) {
      g.box(C.lime, s * 21.4, h, -5.7, 4.6, 1.93, 4.1);
      g.box(0x707675, s * 21.4, h + 1.93, -5.7, 4.98, 0.17, 4.36);
      roofDeck(g, 11.95 * s, -1.6, 5.2, 2.7, h, 0.01, 2);
      g.box(0x909795, 12.1 * s, h, 0.6, 1.29, 0.68, 3.2);
    }
    g.box(0x94978e, 0, h, -1.9, 27, 0.12, 1.65);
  });
}

// Mirrored heritage elevations across the lake axis, with independently dimensioned porticos.
function front(g, w, h, name, isNew) {
  const face = isNew ? stone(0x9aaeb7) : stone(0xd3dcdc);
  const trim = isNew ? stone(0x8199a1) : stone(0xb1bfc1);
  const n = isNew ? 4 : 5,
    bay = ((w - 8.1) * 0.5) / n;
  g.box(face, 0, 0.08, 0.07, w, h - 0.08, 0.18);
  for (const s of [-1, 1]) {
    for (let j = 0; j < n; j++) {
      const x = s * (4.05 + (j + 0.5) * bay);
      g.box(trim, x - s * bay * 0.5, 0.2, 0.22, 0.29, h - 0.1, 0.45);
      for (let i = 0; i < 3; i++) {
        const fh = h / 3,
          y = i * fh;
        g.box(isNew ? 0xc8b694 : 0xf1ddb1, x, y + 0.2, 0.172, bay - 0.44, 1.16, 0.09);
        g.panel(isNew ? 0x92a1a5 : 0xd5dddc, x, y + 0.31, 0.239, bay - 0.66, 0.94);
        windowBay(g, x, y + 1.56, 0.19, bay - 0.84, fh - 1.99, {
          frame: 0x405859,
          glass: tint(darkWindow, 0.94 + ((j + i * 3) % 4) * 0.08),
          bars: 3,
          transom: 0.74,
          sillColor: trim,
        });
      }
    }
    g.box(trim, s * (w * 0.5 - 0.22), 0.06, 0.23, 0.4, h, 0.5);
  }
  g.box(trim, 0, 0.07, 0.18, w, 0.42, 0.46);
  g.box(face, 0, h - 0.26, 0.19, w, 0.34, 0.44);
  // Projecting entrance with a shallow triangular crest.
  g.box(face, 0, 0.24, 0.46, 7.5, h + 0.18, 0.97);
  for (const s of [-1, 1]) {
    g.box(trim, s * 3.44, 0.08, 0.64, 0.82, h + 0.48, 1.12);
    g.box(face, s * 3.44, 0.21, 1.22, 0.48, h + 0.32, 0.05);
    for (const y of [5.44, 9.55])
      windowBay(g, s * 1.36, y, 0.98, 1.15, 2.21, { frame: 0x435b5b, bars: 1, glass: C.pane });
  }
  const peak = h + 1.19;
  g.face(face, [-3.5, h + 0.4, 1.01], [3.5, h + 0.4, 1.01], [0, peak, 1.01]);
  for (const s of [-1, 1]) g.beam(trim, [0, peak, 1.06], [s * 3.2, h + 0.42, 1.06], 0.098, 6);
  g.box(trim, 0, 5.45, 1.08, 0.23, 7.73, 0.22);
  door(g, 0, 0.48, 1.13, 3.92, 3.4, 0x63777a, 4);
  for (const s of [-1, 1]) {
    g.box(trim, s * 2.42, 0.37, 1.96, 0.55, 3.94, 1.98);
    g.box(C.dark, s * 2.42, 0.04, 1.96, 0.65, 0.82, 2.09);
    g.box(C.trim, s * 2.42, 3.94, 1.97, 0.64, 0.25, 2.08);
  }
  g.box(face, 0, 4.19, 1.93, 5.66, 0.86, 2.28);
  for (let i = -8; i <= 8; i++) {
    for (const s of [-1, 1])
      g.beam(0xdacba9, [i * 0.302, 4.47, 3.09], [i * 0.302 + s * 0.147, 4.69, 3.09], 0.043, 4);
  }
  g.box(trim, 0, 4.97, 1.92, 5.9, 0.15, 2.5);
  g.box(C.grey, 0, 0.05, 2.02, 4.6, 0.44, 1.68);
  stairs(g, 0, 2.86, 0.072, 4.6, 0.417, 3, 0.34);
  inscription(g, name, 0, 10.29, 1.25, 0.786, true, 0xe1b462, 1.42);
}
export function xianmian(g, d) {
  g.frame(68.32, 57.07, Math.PI / 2 + 0.008, () => {
    g.box(ice, 0, 0, 0, 51.7, 13.2, 19.42);
    g.frame(0, 9.71, 0, () => front(g, 51.7, 13.24, '先棉堂', false));
    g.frame(0, -9.71, Math.PI, () => facadeRow(g, 51.62, 13.18, 3, 'school', { door: 3.7, count: 12 }));
    for (const s of [-1, 1])
      g.frame(25.85 * s, 0, (-s * Math.PI) / 2, () => facadeRow(g, 19.42, 13.2, 3, 'school', { count: 4 }));
    g.box(0x949b99, 0, 13.2, 0, 51.87, 0.12, 19.55);
    trimRect(g, 0, 0, 51.74, 19.43, 13.32, 0.45, ice);
    roofDeck(g, -13, -4, 7, 2.8, 13.32);
    g.box(ice, 18, 13.3, -4, 5.5, 1.82, 4.5);
    g.box(0x7c8483, 18, 15.12, -4, 5.82, 0.12, 4.75);
  });
}

function trimRect(g, x, z, w, d, y, h, m) {
  g.line(m, rect(x - w / 2, z - d / 2, x + w / 2, z + d / 2), y, 0.24, h, true);
}
export function zhongxing(g, d) {
  const h = 13.15;
  block(g, d, {
    style: 'modern',
    floors: 3,
    h,
    wall: stone(0xe8e6db),
    doorSide: 'n',
    filter: (x, z, i, w) => !(x > -72 && w > 35),
    pitch: 3.86,
  });
  g.frame(-68.87, 60.36, -Math.PI / 2 + 0.013, () => front(g, 42.64, h, '中兴楼', true));
  const upper = [
    [-117.1, 27.6],
    [-86.14, 27.75],
    [-86.1, 43.47],
    [-105.5, 43.1],
    [-105.5, 41.41],
    [-113.4, 41.3],
    [-113.8, 74.1],
    [-84.6, 74.4],
    [-84.7, 88.56],
    [-117.62, 88.1],
  ];
  block(g, { p: upper }, { style: 'modern', floors: 1, h: 4.24, base: h + 0.06, doorSide: null });
  for (const z of [33.2, 79.1]) {
    g.frame(-84.38, z, -Math.PI / 2, () => {
      for (let i = 0; i < 14; i++)
        g.box(i % 2 ? 0xd7993d : 0xb56c2d, (i - 6.5) * 0.4, 4.65, 0.18, 0.15, 12.8, 0.31);
    });
  }
  railing(
    g,
    [
      [-84, 87.9],
      [-84, 81.1],
      [-69.38, 81.07],
      [-69.15, 39.75],
      [-86.1, 39.17],
    ],
    13.63,
    0.85,
  );
  g.box(0xcdd1c6, -78, 4.08, 32, 23, 1.05, 12);
  g.box(0xe8e9db, -78, 5.13, 32, 23.24, 0.14, 12.2);
  for (const x of [-68, -76, -84]) g.beam(C.grey, [x, 0.06, 27], [x + 1, 4.1, 27], 0.22, 8);
  g.box(C.concrete, -100, 0.08, 58, 23, 0.1, 30);
  g.box(C.cream, -100, 7.94, 58, 23.94, 0.64, 2.32);
  railing(
    g,
    [
      [-113, 56.92],
      [-89, 56.92],
    ],
    8.58,
  );
  railing(
    g,
    [
      [-113, 59.08],
      [-89, 59.08],
    ],
    8.58,
  );
  roofDeck(g, -100, 81, 9, 2.5, 17.48, 0, 4);
  roofDeck(g, -104, 34, 9, 2.5, 17.48, 0, 4);
}

export function hall(g, d) {
  // Long red-tiled nave, lower side aisles and the raised fly tower at the stage end.
  g.frame(-3.05, -85.48, -0.007, () => {
    g.box(stone(0xe3d5b8), 0, 0, 0, 36.35, 8.25, 54.8);
    g.box(stone(0xf3eade), 0, 8.25, -0.9, 26.8, 3.32, 46.9);
    hip(g, 0, 1.72, 28.6, 47.9, 11.56, 5.12, C.tile, 11);
    for (const s of [-1, 1]) {
      g.box(C.roof, s * 15.95, 8.25, 0, 4.47, 0.12, 54.77);
      g.frame(18.18 * s, 0, (-s * Math.PI) / 2, () => {
        for (let i = 0; i < 10; i++) {
          const x = (i - 4.5) * 5.22;
          g.box(C.cream, x - 2.55, 0.26, 0.09, 0.44, 8.05, 0.37);
          windowBay(g, x, 1.83, 0, 2.82, 4.75, { bars: 3, glass: C.teal, frame: 0x536866 });
        }
        g.box(C.ivory, 0, 8.17, 0, 55, 0.35, 0.42);
      });
    }
    g.frame(0, 27.4, 0, () => {
      g.box(ice, 0, 0.02, 0, 24.5, 10.29, 1.94);
      for (const [w, t] of [
        [18, 11.2],
        [14.6, 11.9],
        [9.6, 12.6],
        [6.9, 13.3],
      ]) {
        g.box(ice, 0, 10.31, 0.28, w, t - 10.31, 1.46);
        g.box(iceTrim, 0, t, 0.26, w + 0.16, 0.13, 1.6);
      }
      for (const s of [-1, 1]) {
        for (let i = 0; i < 3; i++)
          windowBay(g, s * (8.02 + i * 3.58), 2.04, i === 2 ? 0 : 1, 1.75, 5.9, { bars: 2, frame: 0x536265 });
      }
      for (const i of [-1, 0, 1]) {
        door(g, 3.37 * i, 0.61, 1.09, 2.58, 3.42, C.bronze, 2);
        windowBay(g, 3.37 * i, 5.69, 1.01, 1.93, 2.94, { glass: C.teal, bars: 2 });
      }
      for (const i of [-1.5, -0.5, 0.5, 1.5]) g.box(C.ivory, 3.37 * i, 0.4, 2.28, 0.53, 9, 2.6);
      g.box(ice, 0, 9.4, 2.28, 11.66, 1.01, 2.85);
      g.box(iceTrim, 0, 10.41, 2.3, 12, 0.17, 3.06);
      g.box(0xc3bfae, 0, 0.01, 2.28, 12.4, 0.58, 2.99);
      stairs(g, 0, 3.78, 0.05, 12.7, 0.54, 4);
      inscription(g, '大礼堂', 0, 11.55, 1.05, 1.09, false, C.bronze);
    });
    g.box(stone(0xe3e1d5), 0, 0, -23.4, 29, 18.8, 8.05);
    for (const s of [-1, 1]) {
      g.box(C.ash, s * 9.85, 6.6, -19.31, 0.94, 12.19, 0.31);
      g.box(iceTrim, s * 9.85, 6.6, -19.1, 0.56, 12.19, 0.21);
      g.box(C.cream, s * 13.41, 8.06, -19.22, 0.28, 10.62, 0.28);
    }
    g.box(C.grey, 0, 17.59, -19.23, 29.09, 0.9, 0.22);
    g.box(C.ash, 0, 18.8, -23.4, 29.8, 0.32, 8.8);
  });
}

export function office(g, d) {
  block(g, d, { style: 'red', floors: 2, h: 8.55, top: false, doorSide: null, pitch: 3.68 });
  hip(g, 109.35, -15.2, 40.56, 14.1, 8.52, 3.26);
  hip(g, 109, -22.26, 17.2, 10.6, 8.55, 2.14);
  g.frame(109, -8.66, 0, () => {
    g.box(C.cream, 0, 0.04, 0.84, 8.35, 8.69, 1.73);
    g.box(C.cream, 0, 8.73, 0.91, 6.56, 0.68, 1.76);
    g.box(C.cream, 0, 9.41, 0.78, 3.8, 0.43, 1.79);
    for (const s of [-1, 1]) {
      g.box(C.trim, 3.01 * s, 0.09, 1.35, 0.87, 9.32, 1.1);
      g.box(0xdac8ad, 3.01 * s, 9.4, 1.35, 1.02, 0.17, 1.21);
      for (const y of [1, 5.6]) windowBay(g, 3.42 * s, y, 1.91, 0.91, 2.04, { bars: 1, frame: C.bronze });
    }
    door(g, 0, 0.4, 1.77, 3.15, 3.06, C.bronze);
    windowBay(g, 0, 4.63, 1.77, 3.08, 2.6, { frame: C.bronze, bars: 4 });
    g.box(C.trim, 0, 3.93, 2.07, 4.29, 0.39, 1.11);
    railing(
      g,
      [
        [-2, 2.57],
        [2, 2.57],
      ],
      4.3,
      0.8,
      C.bronze,
      false,
      0.23,
    );
    g.box(C.cream, 0, 9.7, 1, 1.63, 1.36, 1.15);
    g.post(C.trim, 0, 11, 1, 1.08, 1.45, 4, 0.43);
    stairs(g, 0, 1.8, 0.08, 4.72, 0.32, 3);
    inscription(g, '办公楼', 0, 8.43, 1.79, 0.7, false, 0x564735);
  });
}

export function engineering(g, d) {
  g.frame(94.06, -87.7, Math.PI / 2 - 0.003, () => {
    const w = 65.1,
      h = 12.52;
    g.box(stone(0xeed596), 0, 0, 0, w, h, 15.35);
    for (const s of [-1, 1]) {
      g.frame(0, s * 7.675, s === 1 ? 0 : Math.PI, () =>
        facadeRow(g, w, h, 3, 'stucco', { count: 17, door: 3.52 }),
      );
      g.frame((s * w) / 2, 0, (-s * Math.PI) / 2, () => facadeRow(g, 15.32, h, 3, 'stucco', { count: 4 }));
    }
    g.box(C.grey, 0, 8.28, 7.87, 4.63, 1.42, 0.36);
    inscription(g, '工程楼', 0, 8.99, 8.1, 0.82, false, C.gold, 1.5);
    for (const s of [-1, 1]) g.box(0xd3c4aa, s * 2.57, 0.07, 8.29, 0.48, 3.52, 1.47);
    hip(g, 0, 0, w + 1.09, 16.48, h, 3.97);
  });
}
