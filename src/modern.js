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

const westWall = stone(0xf3eee2),
  bronze = 0xa46430,
  greenGlass = glass(0x2e535d);
function westWallRow(g, w, h, n, end = false, blind = false) {
  for (let j = 0; j < n; j++) {
    const y = (h / n) * j,
      fh = h / n;
    if (!blind) {
      const count = Math.max(1, Math.round(w / (end ? 6.8 : 4.76))),
        cell = w / count;
      for (let i = 0; i < count; i++) {
        const x = cell * (i + 0.5) - w / 2;
        windowBay(g, x, y + fh * 0.257, 0.012, cell * (end ? 0.85 : 0.789), fh * 0.57, {
          frame: 0x415557,
          glass: tint(greenGlass, 0.85 + ((i + 2 * j) % 4) * 0.1),
          bars: 3,
          transom: 0.77,
          sill: false,
        });
      }
    }
    if (!blind || j === n - 1) {
      g.box(bronze, 0, y + fh - 0.34, 0.11, w + 0.04, 0.23, 0.35);
      g.box(westWall, 0, y + fh - 0.11, 0.16, w + 0.17, 0.15, 0.47);
    }
  }
}
export function westWing(g, d) {
  const wing = d.name.slice(-1),
    h = wing === 'E' ? 16.2 : 24.26,
    n = wing === 'E' ? 4 : 6;
  const { p } = d;
  g.prism(westWall, p, 0.01, h, [], 0x878f8e);
  facades(g, p, (w, x, z, i, a) => {
    if (w < 3 || (x < -455 && Math.abs(Math.cos(a)) > 0.98 && z > -155 && z < 5 && w < 15)) return;
    const end = x > -430 && Math.abs(Math.sin(a)) > 0.88;
    westWallRow(g, w, h, n, end, x < -467 && w < 10);
    if (!end || w < 14) return;
    g.box(0x485c60, 0, h - 4.34, 0.34, w - 0.5, 0.5, 0.84);
    g.box(0xb47942, 0, h - 4.07, 0.62, w + 1, 0.17, 1.31);
    g.box(westWall, 0, h - 3.89, 0.67, w + 1.29, 0.26, 1.56);
    g.box(westWall, 0, h - 0.36, 0.63, w + 1.08, 0.38, 1.32);
  });
  trim(g, p, h, 0.64, 0.29, westWall);
  const a = wing === 'A';
  const z = { A: -143.81, B: -116.5, C: -70.6, D: -24.49, E: 10.42 }[wing];
  const x0 = a ? -418.73 : -455.22,
    right = { A: -363.95, B: -411.27, C: -416.79, D: -417.98, E: -424.42 }[wing];
  const cx = (x0 + right) / 2;
  if (wing !== 'E') {
    roofGarden(g, cx, z + 4.74, right - x0 - 0.96, 8.41, h + 0.04, 2);
    for (let j = 0; j < 4; j++) {
      const xx = x0 + 4.32 + 10.36 * j;
      g.frame(xx, z + 4.71, -0.69, () => g.box(0xddbe88, 0, h + 0.55, 0, 1.04, 0.03, 9.43));
    }
    g.box(0x61686a, cx, h + 0.01, z - 4.53, right - x0 - 0.36, 0.07, 7.71);
    for (let j = 0; j < (a ? 3 : 2); j++) roofDeck(g, x0 + 7 + 11 * j, z - 5, 8.8, 2.82, h + 0.08, 0, 4);
    g.box(westWall, x0 + 2, h + 0.07, z - 5.68, 3.35, 2.75, 6.14);
    g.box(0xadb3b0, x0 + 2, h + 2.82, z - 5.68, 3.6, 0.19, 6.34);
    for (let j = 0; j < 3; j++)
      g.box(0x9cacae, cx, h + 0.09, z - 1.31 + j * 0.37, right - x0 - 0.87, 0.47, 0.27);
    railing(
      g,
      [
        [x0, z + 9.67],
        [right, z + 9.67],
        [right, z - 9.66],
      ],
      h + 0.63,
      0.6,
      C.ash,
    );
  }
  if (!a) {
    roofGarden(g, -462.4, z, 10.37, wing === 'E' ? 10 : 17.24, h + 0.04, 1);
    if (wing !== 'D' && wing !== 'E') roofGarden(g, -462.48, z + 23.1, 10.08, 21.87, h + 0.04, 2);
  }
}

// The west gallery has open lower levels and an undulating, white-framed glazed ribbon.
export function westGallery(g) {
  g.box(C.concrete, -416.16, 3.6, -55.35, 15, 0.51, 142.5);
  g.box(0xd89b3a, -416.16, 4.1, -55.35, 15.08, 0.06, 142.55);
  g.box(C.concrete, -381.89, 3.62, -121, 62.6, 0.49, 14.41);
  g.box(0xd89b3a, -381.89, 4.11, -121, 62.68, 0.06, 14.56);
  for (let i = 0; i < 18; i++) {
    const z = -123.9 + i * 7.96;
    for (const s of [-1, 1]) g.box(westWall, -413.24 + 3.53 * s, 0.02, z, 0.48, 3.62, 0.48);
  }
  for (let i = 0; i < 8; i++) g.box(westWall, -403.5 + i * 7.35, 0.02, -117.03, 0.55, 3.62, 0.55);
  railing(
    g,
    [
      [-408.57, 15.6],
      [-408.57, -81.15],
      [-397.02, -81.15],
    ],
    4.13,
    1.04,
    0x556458,
  );
  for (const [z0, z1, x] of [
    [-106, -81.53, -415.01],
    [-60, -35.1, -418.48],
    [-13.77, 4.7, -420.19],
  ]) {
    g.box(westWall, x, 12.34, (z0 + z1) / 2, 5.91, 4.36, z1 - z0 + 0.16);
    for (const s of [-1, 1]) {
      g.frame(x + s * 2.968, (z0 + z1) / 2, (-s * Math.PI) / 2, () => {
        const l = z1 - z0;
        windowBay(g, 0, 12.77, 0.02, l - 0.06, 3.58, {
          bars: Math.round(l / 0.95),
          transom: 0,
          frame: C.ivory,
          glass: C.pane,
          thick: 0.16,
          sill: false,
        });
        g.box(westWall, 0, 16.46, 0.08, l + 0.08, 0.33, 0.46);
      });
    }
  }
  g.frame(-411, -73.87, -Math.PI / 2, () => {
    const length = 112,
      count = 112;
    const wave = (x) => 0.94 * Math.sin(x * 0.143 + 0.43) + 0.27 * Math.sin(x * 0.29);
    for (let i = 0; i < count; i++) {
      const x = i - length / 2,
        a = 9.18 + wave(x),
        b = 9.18 + wave(x + 1);
      g.face(C.pane, [x, a, 1.17], [x + 1, b, 1.17], [x + 1, 12.78, 1.17], [x, 12.78, 1.17]);
      g.face(C.teal, [x, a, -7.18], [x, 12.78, -7.18], [x + 1, 12.78, -7.18], [x + 1, b, -7.18]);
      g.face(C.cream, [x, a, -7.18], [x + 1, b, -7.18], [x + 1, b, 1.17], [x, a, 1.17]);
      g.box(C.ivory, x, a, 1.23, 0.134, 12.85 - a, 0.25);
      g.beam(westWall, [x, a, 1.27], [x + 1, b, 1.27], 0.17, 5);
    }
    for (const sign of [-1, 1]) g.box(westWall, 56 * sign, 9.34, -3, 0.28, 3.61, 8.56);
    g.box(westWall, 0, 12.7, -3, length + 0.4, 0.43, 8.65);
    g.box(0x807463, 0, 13.13, -2.93, length, 0.09, 7.97);
    railing(
      g,
      [
        [-55.9, 1.12],
        [55.9, 1.12],
      ],
      13.16,
      0.9,
      C.ash,
    );
    for (let j = -1; j <= 1; j++) {
      const x = j * 44;
      g.box(C.teal, x, 5.02, -3.02, 19.9, 6, 8.18);
      for (let i = -10; i <= 10; i++) g.box(westWall, x + i * 0.97, 5.11, 1.21, 0.124, 5.89, 0.24);
      g.box(westWall, x, 4.16, -3.03, 20, 0.91, 8.55);
      for (const s of [-1, 1]) {
        g.beam(C.ivory, [x, 5.22, 1.38], [x + s * 9.72, 8.24, 1.38], 0.19, 6);
        g.beam(C.ivory, [x, 8.24, 1.36], [x + s * 9.72, 5.22, 1.36], 0.19, 6);
      }
    }
  });
  // Pedestrian connections over the courtyards.
  for (const [z, x, top] of [
    [-104, -418.18, 24.39],
    [-59, -419.12, 24.39],
    [-13.2, -425.46, 16.48],
  ]) {
    g.box(0xbdbbb0, -439.5, 16.12, z, 35, 0.29, 2.31);
    railing(
      g,
      [
        [-456, z + 1],
        [-422, z + 1],
      ],
      16.43,
    );
    railing(
      g,
      [
        [-456, z - 1],
        [-422, z - 1],
      ],
      16.43,
    );
    g.box(C.concrete, x, top - 0.54, z + 11.24, 2.05, 0.54, 25.51);
    for (const s of [-1, 1])
      railing(
        g,
        [
          [x + s * 0.94, z - 0.84],
          [x + s * 0.94, z + 23.31],
        ],
        top,
        0.91,
      );
  }
  stairs(g, -402, -114, 0.08, 7.5, 4.08, 23, 0.334);
  for (const s of [-1, 1]) {
    g.beam(C.grey, [-402 + s * 3.64, 5.12, -114], [-402 + s * 3.64, 1.04, -106.31], 0.066);
    for (let j = 0; j <= 5; j++)
      g.post(C.grey, -402 + s * 3.64, 4.1 - j * 0.804, -114 + j * 1.536, 0.049, 1.04);
  }
  // Elevated terrace heading out to the courts.
  g.box(C.cream, -328.6, 3.68, -86.86, 53.34, 0.44, 6.34);
  g.box(0xdea536, -328.6, 4.12, -86.86, 53.4, 0.06, 6.28);
  for (let i = 0; i < 7; i++) g.box(westWall, -344 + i * 7, 0, -86.8, 0.6, 3.72, 0.6);
}

export function badminton(g, d) {
  block(g, d, { floors: 2, h: 8.64, style: 'modern', wall: westWall, doorSide: 'e', pitch: 6.15 });
  g.box(0x7e9851, -372.17, 8.66, -97.2, 45.35, 0.25, 27.49);
  for (const s of [-1, 1]) g.box(C.ivory, -372.17, 8.88, -97.2 + s * 13.24, 46.22, 0.41, 0.28);
  g.box(0x9a9e94, -391.23, 8.93, -97.23, 6.53, 0.1, 27.55);
  for (const i of [-1, 0, 1]) g.box(C.white, -391.16 + i * 1.3, 9.03, -99.3, 0.89, 0.36, 16.74);
  g.box(C.concrete, -376.48, 8.61, -114.2, 2.27, 0.46, 34.33);
  railing(
    g,
    [
      [-375.4, -131.2],
      [-375.4, -97.1],
    ],
    9.06,
  );
}

export function gym(g, d) {
  // Fan-shaped main volume with a lower south entrance and long gallery east.
  g.prism(stone(0xe4d7ae), d.p, 0, 6.69, [], 0xa2aaa3);
  const fan = [
    [-304.4, -78.3],
    [-292.08, -93.16],
    [-284.32, -87.88],
    [-278.1, -82.82],
    [-273.49, -77.05],
    [-270.43, -69.32],
    [-269.31, -61.54],
    [-271.11, -51.18],
    [-275.49, -42.92],
    [-283.84, -26.84],
    [-292.93, -22.04],
    [-303.62, -38.97],
  ];
  g.prism(stone(0xe9ddb9), fan, 0.2, 16.42, [], 0x65696b);
  g.box(stone(0xece3c5), -302.5, 0, -58.28, 21.28, 17.65, 38.55);
  g.box(0x464747, -302.5, 17.63, -58.28, 21.83, 0.37, 39.05);
  g.line(C.ivory, fan, 16.46, 0.3, 0.38, true);
  for (let i = 0; i < 15; i++) g.box(0x55575a, -312 + i * 1.4, 18, -58.28, 0.075, 0.065, 38.92);
  facades(g, fan, (w, x, z, i) => {
    if (i === 0 || x < -298) return;
    g.box(C.concrete, -w / 2, 0, 0.14, 0.34, 16.57, 0.39);
    g.box(C.warm, 0, 12.39, 0.29, w, 0.54, 0.82);
    windowBay(g, 0, 12.95, 0.19, w - 0.5, 2.48, { bars: Math.ceil(w / 1.8), transom: 0, sill: false });
  });
  g.frame(-255.98, -26.65, 0.005, () => {
    for (let i = 0; i < 9; i++) {
      windowBay(g, (i - 4) * 5.68, 0.66, 0.13, 4.83, 5.05, { glass: C.pane, frame: 0x8f9b9c, bars: 4 });
      g.box(C.ivory, (i - 4.5) * 5.68, 0.03, 0.47, 0.5, 6.64, 1.19);
    }
    g.box(C.ivory, 0, 6.53, 0.23, 55, 0.55, 1.94);
  });
  g.frame(-312.98, -58.21, Math.PI * 0.5, () => {
    g.box(C.cream, 0, 0, 0.1, 29.46, 6.69, 2.1);
    windowBay(g, 0, 0.28, 1.21, 25.42, 5.53, { bars: 15, glass: C.deep });
    canopy(g, 0, 1.31, 27.19, 1.7, 6.1);
    inscription(g, '体育馆', 0, 10, 0.24, 1.43, false, C.bronze, 1.75);
  });
}

export function tennis(g, d) {
  g.prism(0xdddcd2, d.p, 0, 7.73, [], 0xa3b4b9);
  const x = -306.9,
    z = -185.99;
  // Shallow barrel roof with transverse steel seams.
  g.frame(x, z, 0.012, () => {
    const point = (i, u) => [u, 7.69 + 2.48 * Math.sin((Math.PI * i) / 20), -21.23 + (42.46 * i) / 20];
    for (let i = 0; i < 20; i++) {
      g.face(0xd6dcdb, point(i, -35.81), point(i + 1, -35.81), point(i + 1, 35.81), point(i, 35.81));
      for (const s of [-1, 1]) {
        const p = point(i, 35.56 * s),
          q = point(i + 1, 35.56 * s);
        const poly = [p, q, [q[0], 7.48, q[2]], [p[0], 7.48, p[2]]];
        g.face(C.ivory, ...(s === 1 ? poly : poly.reverse()));
      }
      for (let j = -5; j <= 5; j++) g.beam(0xbfc6c6, point(i, j * 6.82), point(i + 1, j * 6.82), 0.067, 5);
    }
    for (let i = -8; i <= 8; i++) {
      g.box(C.ivory, i * 4.06, 0.04, 20.84, 0.27, 7.48, 0.61);
      windowBay(g, i * 4.06 - 1.97, 1.28, 20.93, 3.72, 4.14, {
        bars: 3,
        glass: C.pane,
        frame: C.grey,
        transom: 0.49,
      });
    }
    g.box(C.ivory, 0, 0, 21.36, 9.77, 10.41, 1.06);
    for (let i = 0; i < 25; i++) g.box(0xb4beb8, 0, 5.22 + 0.2 * i, 21.94, 9.46, 0.062, 0.13);
    door(g, 0, 0.14, 22, 4.24, 3.94, C.ash, 4);
    inscription(g, '网球中心', 0, 9.43, 22.06, 1.03, false, 0x303b39, 1.55);
  });
}
