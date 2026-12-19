import { C, tint, stone, metal, glass } from './materials.js';
import { TAU } from './geo.js';
import {
  block,
  windowBay,
  inscription,
  facades,
  door,
  roofDeck,
  roofGarden,
  railing,
  canopy,
  stairs,
  trim,
} from './architecture.js';

export function zhentao(g, d) {
  // Three deep colonnades support the raised terracotta fourth storey.
  const sand = stone(0xe7c689),
    brick = 0xb25c36,
    concrete = stone(0xd5d3c6);
  const p = d.p;
  g.prism(sand, p, 0, 13.08, [], 0xa19480, 0.82);
  facades(g, p, (w, x, z, idx, a) => {
    const n = Math.max(2, Math.round(w / 4.85)),
      gap = w / n;
    const inner = x > 94 && x < 122 && z > -184 && z < -158;
    const open = x < 79 || z > -142;
    const pier = inner ? brick : concrete;
    for (let i = 0; i <= n; i++) {
      const u = -w / 2 + gap * i;
      g.box(pier, u, 0.12, 0.29, 0.55, 12.92, 0.81);
      if (i === n) continue;
      const v = u + 0.5 * gap;
      for (let j = 0; j < 3; j++) {
        const base = j * 4.28,
          tall = j === 0 && open;
        const isScreen = inner && Math.abs(a) > 1 && w > 23;
        windowBay(
          g,
          v,
          base + (tall ? 0.27 : isScreen ? 0.16 : 0.94),
          0.014,
          tall || isScreen ? gap - 0.43 : gap * 0.69,
          tall ? 3.93 : isScreen ? 4.08 : 2.89,
          {
            glass: tint(C.teal, 1 + 0.06 * ((i + j) % 4)),
            frame: 0x484745,
            bars: 3,
            transom: 0.64,
            sill: false,
          },
        );
        if (isScreen) g.box(metal(0xad7240), v, base, 0.11, 0.16, 4.26, 0.36);
      }
      if (open) g.box(0x515151, v, 4.31, 0.38, gap - 0.53, 0.21, 0.75);
    }
    g.box(concrete, 0, 12.98, 0.17, w + 0.2, 0.32, 1.04);
    if (x < 79) {
      for (let j = 0; j < 4; j++) g.box(C.ash, 0, 0.03 + j * 0.102, 1.42 - j * 0.3, w, 0.11, 1.24 - j * 0.17);
    }
  });
  const upper = [
    [80.18, -205.4],
    [114.7, -205.4],
    [114.7, -183.68],
    [95.12, -183.68],
    [95.12, -158.98],
    [121.8, -158.98],
    [121.8, -143.2],
    [80.18, -143.2],
  ];
  g.prism(brick, upper, 13.16, 5.19, [], 0x957860);
  facades(g, upper, (w, x, z) => {
    const n = Math.round(w / 4.78),
      gap = w / n,
      outer = x < 81 || z > -144;
    for (let i = 0; i < n; i++) {
      const u = (i - (n - 1) / 2) * gap;
      if ((i === 0 || i === n - 1) && w < 25) continue;
      if (outer) g.box(0x934e30, u, 13.29, 0.29, gap * 0.52, 4.81, 0.68);
      windowBay(g, u, 13.63, outer ? 0.64 : 0.01, gap * (outer ? 0.38 : 0.74), 4.08, {
        frame: 0x5e3c31,
        glass: C.pane,
        bars: outer ? 1 : 2,
        transom: 0.74,
        sill: false,
      });
      if (outer) g.box(0xc57b4e, u, 17.94, 0.44, gap * 0.57, 0.17, 1.09);
    }
    g.box(0xd9c9ac, 0, 18.24, 0.07, w + 0.14, 0.16, 0.26);
  });
  // Projecting southwest corner bay wraps on two sides.
  g.box(C.teal, 81.32, 4.23, -144.91, 8.89, 8.65, 9.09);
  for (const [x, z, w, rot] of [
    [76.86, -144.68, 8.6, Math.PI / 2],
    [81.24, -140.34, 8.86, 0],
  ]) {
    g.frame(x, z, rot, () => {
      for (let j = 0; j < 2; j++)
        windowBay(g, 0, 4.35 + j * 4.25, 0, w - 0.17, 3.93, {
          frame: C.dark,
          bars: 5,
          transom: 0.74,
          sill: false,
        });
      for (const y of [4.2, 8.47, 12.8]) g.box(concrete, 0, y, 0.23, w + 0.64, 0.3, 0.85);
    });
  }
  g.frame(83.76, -141.13, 0, () => {
    door(g, 0, 0.42, 0, 5.33, 3.53, C.dark, 4);
    stairs(g, 0, 0.4, 0.06, 11.34, 0.36, 3);
  });
  g.frame(117.8, -141.12, 0, () => inscription(g, '甄陶楼', 0, 8.9, 0.35, 1.03, true, C.gold));
  // Garden bands and the glazed, linear skylight in the spine.
  g.box(0x987e65, 86.6, 18.35, -174.1, 9.2, 0.09, 61);
  roofGarden(g, 83.42, -174.1, 5.34, 59.2, 18.4);
  for (const [z, w, x, d] of [
    [-150.05, 32, 104, 7.5],
    [-197.76, 26, 100, 11.8],
  ])
    roofGarden(g, x, z, w, d, 18.38);
  g.box(0x9cadaf, 93, 18.35, -174.3, 3.5, 0.56, 36);
  for (let i = 0; i < 18; i++) g.box(C.sky, 93, 18.91, -191.3 + 2 * i, 3.25, 0.05, 1.89);
  railing(g, upper, 18.52, 0.97, 0x84847b, true, 2.3);
  roofDeck(g, 115, -154, 7.3, 2, 18.4);
  roofDeck(g, 94, -190.2, 4.9, 2, 18.4, 0, 2);
  g.box(C.warm, 119.22, 18.36, -150.72, 4.7, 2.57, 8.28);
  g.box(0xaba59a, 119.22, 20.93, -150.72, 4.95, 0.13, 8.56);
  g.box(C.cream, 112, 18.4, -193.15, 4.6, 2.7, 10.53);
  g.box(0xb9afa1, 112, 21.1, -193.15, 4.88, 0.22, 10.85);
  for (let i = 0; i < 6; i++) g.box(0xe3dac3, 94.82 + 3.38 * i, 0.08, -170.91, 2.33, 0.09, 1.18);
}

export function nianci(g, d) {
  const w = stone(0xe9d9b7),
    piers = stone(0xc6c8bd);
  g.prism(w, d.p, 0, 11.83, [], 0xa4a7a2);
  facades(g, d.p, (len, x, z) => {
    if (len < 3.2) return;
    const n = Math.max(1, Math.round(len / 5.84));
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < 3; j++) {
        const u = ((i - (n - 1) / 2) * len) / n;
        if (j === 0 && z > -34 && x > -175) continue;
        windowBay(g, u, 1.22 + 3.85 * j, 0.025, len / n - 0.37, 2.21, {
          bars: 4,
          transom: 0.79,
          frame: 0x84908c,
          glass: C.pane,
        });
      }
      g.box(piers, -len / 2 + (len * i) / n, 0.08, 0.26, 0.35, 11.99, 0.64);
    }
    for (let j = 0; j <= 3; j++) g.box(C.ivory, 0, j * 3.85 + 0.15, 0.18, len + 0.04, 0.47, 0.52);
  });
  trim(g, d.p, 11.79, 0.52, 0.28);
  g.box(w, -147.99, 11.8, -52.94, 25.63, 3.35, 17.92);
  g.box(0x9a9d99, -147.99, 15.13, -52.94, 26.06, 0.24, 18.38);
  g.frame(-147.99, -43.98, 0, () => {
    for (let i = -2; i <= 2; i++) windowBay(g, i * 4.99, 12.56, 0.03, 3.93, 1.72);
  });
  // Full-height curved glazed tower at the southeast corner, smaller rounded reading bays to the west.
  const tower = [-139.82, -46.18],
    r = 6.45;
  g.post(w, tower[0], 0.01, tower[1], r, 15.56, 40);
  g.post(C.cream, tower[0], 15.5, tower[1], r + 0.16, 0.3, 40);
  for (let j = 0; j < 8; j++) {
    const a = (j - 3.5) * 0.123;
    g.frame(tower[0], tower[1], -0.61 + a, () => {
      g.box(C.deep, 0, 0.99, r, 0.839, 12.57, 0.14);
      g.box(C.mullion, -0.395, 1, r + 0.082, 0.053, 12.6, 0.09);
      for (let i = 0; i < 9; i++) g.box(C.grey, 0, 1 + i * 1.55, r + 0.085, 0.84, 0.057, 0.087);
    });
  }
  g.frame(tower[0], tower[1], 0.077, () => inscription(g, '念慈楼', 0, 9.25, r + 0.06, 0.82, true, C.bronze));
  g.frame(-145.4, -39.91, 0, () => {
    door(g, 0, 0.16, 0.13, 5.65, 3, C.dark, 4);
    canopy(g, 0, 0.23, 6.44, 2.54, 3.47);
  });
  g.frame(-163.96, -31.33, 0.03, () =>
    inscription(g, '图书信息中心', 0, 2.32, 0.55, 0.74, false, 0x534631, 1.32),
  );
  for (const x of [-159.8, -169]) {
    for (let j = 1; j < 3; j++) {
      g.post(C.pane, x, 3.85 * j + 0.36, -33.64, 3.74, 3.21, 24);
      g.post(C.cream, x, 3.85 * j + 3.51, -33.64, 3.95, 0.87, 24);
      for (let i = -3; i <= 3; i++)
        g.frame(x, -33.64, i * 0.237, () => g.box(0x6b7170, 0, 3.85 * j + 0.46, 3.74, 0.077, 3.26, 0.1));
    }
  }
  roofDeck(g, -147.85, -55.14, 8, 2.64, 15.4);
}

export function yifu(g, d) {
  block(g, d, {
    style: 'modern',
    wall: stone(0xe5dac0),
    floors: 4,
    h: 15.87,
    pitch: 4.65,
    doorSide: 'w',
    filter: (x, z, i, w) => !(x > 142 && z > 40 && z < 61),
  });
  // Curved laboratory wing and cylindrical stair tower.
  facades(
    g,
    d.p,
    (w, x, z) => {
      if (x < 140.42 || z < 40 || z > 61) return;
      for (let j = 0; j < 4; j++) {
        windowBay(g, 0, 1 + j * 3.91, 0.06, w - 0.25, 2.38, {
          bars: Math.max(2, Math.round(w / 1.37)),
          glass: C.sky,
          frame: 0x738082,
          sill: false,
        });
        g.box(C.ivory, 0, j * 3.91, 0.15, w + 0.18, 0.37, 0.38);
      }
      g.box(C.grey, -w / 2, 0.12, 0.12, 0.19, 15.84, 0.28);
    },
    false,
    0.01,
  );
  const x = 105,
    z = 32.7;
  g.post(0xe0d6bd, x, 0.05, z, 9.24, 19.37, 36);
  for (let j = 0; j < 5; j++) {
    g.post(C.grey, x, j * 3.89 + 0.06, z, 9.46, 0.31, 36);
    for (let i = 0; i < 24; i++) {
      const a = (i * TAU) / 24;
      g.frame(x, z, a, () =>
        windowBay(g, 0, j * 3.89 + 1.02, 9.2, 2.18, 2.48, {
          bars: 2,
          glass: C.pane,
          frame: C.ash,
          sill: false,
        }),
      );
    }
  }
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      g.box(C.concrete, x + sx * 7.6, 0, z + sz * 7.27, 0.71, 21.06, 0.71);
      g.box(C.concrete, x + sx * 7.6, 20.39, z, 0.68, 0.67, 15.21);
      g.box(C.concrete, x, 20.38, z + sz * 7.26, 15.71, 0.68, 0.66);
    }
  g.post(C.ivory, x, 19.4, z, 4.82, 2.26, 32);
  g.post(0x666d6b, x, 21.66, z, 4.97, 0.26, 32);
  g.ellipsoid(metal(0x9fa8ab), x, 21.86, z, 4.83, 4.7, 4.83, 32, 11, 0, null, true);
  for (let i = 0; i < 16; i++)
    g.frame(x, z, (TAU * i) / 16, () => {
      for (let t = 0; t < 9; t++) {
        const point = (a) => [
          0,
          21.91 + 4.7 * Math.sin((a * Math.PI) / 18),
          4.85 * Math.cos((a * Math.PI) / 18),
        ];
        g.beam(i === 0 ? C.ash : C.grey, point(t), point(t + 1), i === 0 ? 0.18 : 0.039, 5);
      }
    });
  g.frame(93.5, 52, Math.PI / 2, () => inscription(g, '逸夫楼', 0, 10, 0.68, 1.01, true, 0x735133));
  g.box(C.teal, 118, 6.21, 69.44, 10.89, 8.71, 1.6);
  roofDeck(g, 126.65, 60.37, 14, 2.4, 15.89, 0, 6);
  roofDeck(g, 145.15, 36, 7.6, 2.6, 15.89);
}
