import { TAU, campus, eachEdge, along, random, lerp, dist, inside, within, near } from './geo.js';
import { C, tint, metal } from './materials.js';
import { WATER_LEVEL, PIER } from './terrain.js';
import { inscription } from './architecture.js';

// Repeated details are kept in their own layer to leave the building meshes editable.
function lamp(g, banner) {
  const dark = metal(0x344541);
  g.post(0x70756c, 0, 0.035, 0, 0.205, 0.24, 8, 0.178);
  g.post(dark, 0, 0.27, 0, 0.164, 0.52, 8, 0.097);
  g.post(dark, 0, 0.78, 0, 0.082, 3.31, 8, 0.055);
  for (const height of [0.6, 0.82, 3.81, 4.08]) g.post(C.bronze, 0, height, 0, 0.098, 0.07, 8);
  g.post(dark, 0, 4.05, 0, 0.106, 0.128, 4, 0.235);
  g.post(C.lamp, 0, 4.17, 0, 0.213, 0.416, 4, 0.32);
  for (let i = 0; i < 4; i++) {
    const a = (i * TAU) / 4;
    g.beam(
      dark,
      [0.223 * Math.cos(a), 4.17, 0.223 * Math.sin(a)],
      [0.34 * Math.cos(a), 4.59, 0.34 * Math.sin(a)],
      0.022,
      4,
    );
  }
  g.post(dark, 0, 4.59, 0, 0.404, 0.19, 4, 0.079);
  g.post(C.gold, 0, 4.79, 0, 0.048, 0.118, 6, 0.01);
  if (banner) {
    for (const y of [1.67, 3.3]) g.box(dark, 0.36, y, 0, 0.82, 0.043, 0.052);
    g.box(0x97382a, 0.4, 1.7, 0, 0.581, 1.6, 0.02);
    g.box(C.gold, 0.4, 1.81, 0, 0.58, 0.042, 0.031);
    inscription(g, '上海中学', 0.4, 2.57, 0.026, 0.226, true, 0xf7dfab, 1.41);
  }
}
function woodworking(g) {
  for (const s of [-1, 1]) {
    g.box(C.dark, s * 0.725, 0.07, 0, 0.082, 0.47, 0.54);
    g.beam(C.dark, [s * 0.725, 0.38, -0.16], [s * 0.725, 0.99, -0.32], 0.048, 5);
  }
  for (let j = 0; j < 5; j++) g.box(0x916144, 0, 0.53, -0.16 + j * 0.106, 2.08, 0.07, 0.089);
  for (let j = 0; j < 3; j++) g.box(0x936043, 0, 0.666 + j * 0.127, -0.228 - 0.03 * j, 2.08, 0.105, 0.067);
}
function banks(g) {
  for (const l of campus.lakes) {
    const col = l.id === 368392993 ? 0x654d36 : 0x765f48;
    eachEdge(l.p, (a, b, w, angle) => {
      // Leave the actual bridge and pavilion approaches open.
      const n = Math.ceil(w / 2.12);
      for (let j = 0; j < n; j++) {
        const p = lerp(a, b, (j + 0.5) / n);
        if (near(...p, PIER, 1.87, false) || dist(p, [-36, 82.55]) < 3.24) continue;
        g.frame(...p, angle, () => {
          const span = w / n;
          g.box(col, 0, 0.3, 0, span + 0.045, 0.116, 0.092);
          g.box(col, 0, 0.947, 0, span + 0.045, 0.103, 0.114);
          g.box(col, 0, 0.743, 0, span + 0.045, 0.064, 0.058);
          g.box(col, -span * 0.5, 0.088, 0, 0.153, 1.063, 0.15);
          g.box(tint(col, 1.23), -span * 0.5, 1.146, 0, 0.172, 0.046, 0.172);
          for (const sign of [-1, 0, 1]) g.box(col, sign * span * 0.235, 0.39, 0, 0.06, 0.368, 0.074);
        });
      }
    });
  }
}

function spray(g) {
  const rand = random(399);
  g.post(0x767765, 0, -0.135, 0, 0.53, 0.17, 14);
  const water = 0xbcd7cc;
  for (let i = 0; i < 21; i++) {
    const a = (i * TAU) / 21;
    const r = 1.93 + rand() * 1.55,
      h = 1.24 + rand() * 0.87;
    const f = (t) => [r * t * Math.sin(a), 3.74 * t * (1 - t) * h + 0.15 * (1 - t), r * t * Math.cos(a)];
    for (let j = 0; j < 8; j++)
      g.beam(tint(water, 0.89 + 0.12 * rand()), f(j / 10), f((j + 1) / 10), 0.022 - j * 0.0014, 3);
    for (let j = 0; j < 10; j++) {
      const p = f(0.61 + rand() * 0.39);
      const size = 0.019 + rand() * 0.018;
      g.ellipsoid(water, p[0] + rand() * 0.12, p[1], p[2] + rand() * 0.12, size, size * 1.64, size, 4, 2);
    }
  }
}
export function details(model) {
  model.add('lakeside', '湖岸木栏', 'site', banks);
  const lamps = [],
    banners = [],
    benches = [];
  const nearObstacle = (x, z) =>
    model.obstacles.some((o) => within(x, z, o, 0.36)) ||
    model.trees.some((t) => Math.hypot(t.x - x, t.z - z) < 1.56) ||
    campus.lakes.some((l) => within(x, z, l, 0.66)) ||
    near(x, z, PIER, 1.35, false);
  function row(p, step, collection, rot = 0, offset = 0) {
    along(
      p,
      step,
      ([x, z], a) => {
        if (inside(x, z, campus.boundary) && !nearObstacle(x, z))
          collection.push([x, 0.04, z, a + rot, 1, 1, 1]);
      },
      offset,
    );
  }
  for (const s of [-1, 1]) {
    row(
      [
        [s * 5.81, 18.96],
        [s * 5.82, 41.6],
      ],
      16.72,
      banners,
      -Math.PI / 2,
      0.85,
    );
    row(
      [
        [s * 6.1 - 1.04, 74.9],
        [s * 6.04 - 1.53, 116],
      ],
      17.4,
      lamps,
    );
    row(
      [
        [s * 6.9 - 1.13, -39],
        [s * 6.6 - 1.33, -53],
      ],
      12.5,
      lamps,
    );
    if (s > 0)
      row(
        [
          [56.8, 25],
          [56.8, 76],
        ],
        15.91,
        lamps,
      );
    row(
      [
        [s * 13.3, -16.57],
        [s * 35.13, -16.57],
      ],
      10.88,
      benches,
      Math.PI,
    );
  }
  row(
    [
      [69.15, 7],
      [70.13, -129],
      [73.35, -206],
    ],
    21.03,
    banners,
    Math.PI * 0.5,
    3.62,
  );
  row(
    [
      [73.62, -219.53],
      [-114.56, -224.41],
    ],
    19.64,
    lamps,
  );
  row(
    [
      [-123.58, -190.68],
      [-126.52, 95],
    ],
    20.62,
    lamps,
  );
  row(
    [
      [-136.94, -20.55],
      [-281.29, -17.96],
    ],
    21.52,
    lamps,
  );
  row(
    [
      [-117.7, 16.12],
      [-47, 15.6],
    ],
    20.05,
    benches,
  );
  row(
    [
      [-213.42, -45.4],
      [-183.72, -49.22],
    ],
    9.38,
    benches,
    Math.PI,
  );
  row(
    [
      [38, -111.17],
      [65.61, -110.86],
    ],
    13.9,
    benches,
    Math.PI,
  );
  row(
    [
      [-63.49, 42.12],
      [-61.5, 71.6],
    ],
    14.37,
    lamps,
  );
  row(
    [
      [-252.95, -190.31],
      [-136.76, -190.29],
    ],
    20.83,
    lamps,
  );
  row(
    [
      [49.08, -39.86],
      [-93.45, -33.01],
    ],
    16,
    lamps,
  );
  row(
    [
      [-283.41, -162.03],
      [-357.44, -162.37],
    ],
    18.4,
    lamps,
  );
  model.repeat('lamp', '庭院灯', 'site', (g) => lamp(g, false), lamps);
  model.repeat('banner', '林荫道灯旗', 'site', (g) => lamp(g, true), banners);
  model.repeat('bench', '长椅', 'site', woodworking, benches);
  model.repeat('lake-spray', '念慈湖喷泉', 'site', spray, [
    [-191.49, WATER_LEVEL, -65.34, 0, 1, 1, 1],
    [-213.51, WATER_LEVEL, -59.58, 0, 0.85, 0.89, 0.85],
  ]);
  model.add(
    'apron',
    '硬地场区划线',
    'site',
    (g) => {
      const mark = 0xe3dbc1;
      for (let j = 0; j < 15; j++) {
        const z = -112 + j * 4.33;
        g.strip(
          mark,
          [
            [117, z],
            [127.51, z - 3.16],
          ],
          0.086,
          0.109,
        );
        g.strip(
          mark,
          [
            [142.6 + (z + 112) * 0.094, z],
            [131.41 + (z + 112) * 0.094, z - 3.16],
          ],
          0.086,
          0.109,
        );
      }
      g.strip(
        mark,
        [
          [117, -112],
          [117, -51.38],
        ],
        0.086,
        0.11,
      );
      g.strip(
        mark,
        [
          [142.6, -112],
          [148.29, -51.38],
        ],
        0.086,
        0.11,
      );
      for (let j = 0; j < 12; j++)
        g.strip(
          mark,
          [
            [60, -283 + j * 2.74],
            [65.13, -283 + j * 2.74],
          ],
          0.082,
          0.112,
        );
      for (let i = 0; i <= 11; i++)
        g.strip(
          mark,
          [
            [-264 + i * 2.65, -205],
            [-264 + i * 2.65, -199.86],
          ],
          0.082,
          0.112,
        );
    },
    { cast: false },
  );
}
