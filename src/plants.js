import { campus, bounds, inside, within, near, random, TAU, along, dist, rect, mix } from './geo.js';
import { M, pigment, leaf, tint } from './materials.js';
import { ground, FLOWER, PIER, onRoute } from './terrain.js';
import { westPath } from './lake-bridge.js';
import { dormHedges, yifuPlanting } from './residential-site.js';

const bark = pigment(M.BARK, 0x66503c);
const species = {
  camphor: ['香樟', 0x517c42],
  privet: ['女贞', 0x729542],
  plane: ['悬铃木', 0x7f9d47],
  cedar: ['雪松', 0x376952],
  redwood: ['水杉', 0x568047],
  ginkgo: ['银杏', 0xa9b746],
  cherry: ['樱花', 0xe8b3b7],
  magnolia: ['玉兰', 0xe8d7ca],
  willow: ['垂柳', 0x83a143],
  maple: ['红枫', 0xb35534],
};

// Irregular layers of boughs. A handful of prototypes are instanced throughout the site.
function conifer(g, type, seed, col) {
  const rnd = random(seed),
    narrow = type === 'redwood';
  g.beam(bark, [0, 0, 0], [0.04, 9.62, 0], 0.193, 8, 0.04);
  const n = narrow ? 10 : 7,
    count = 11;
  for (let i = 0; i < n; i++) {
    const y = (narrow ? 2.51 : 1.84) + i * (narrow ? 0.724 : 1.06);
    const size = (narrow ? 1.46 : 3.15) * (1 - i / n) ** 0.72;
    const a0 = rnd() * TAU;
    const point = (j, r, dy) => [
      Math.cos(a0 + (j * TAU) / count) * r,
      dy,
      Math.sin(a0 + (j * TAU) / count) * r,
    ];
    const rim = Array.from({ length: count }, (_, j) =>
      point(j, size * (0.54 + rnd() * 0.63), y + rnd() * 0.62),
    );
    for (let j = 0; j < count; j++) {
      const a = rim[j],
        b = rim[(j + 1) % count],
        c = [0.01, y + 1.66, 0];
      const m = tint(leaf(col), 0.84 + (0.23 * i) / n + 0.14 * rnd());
      g.face(m, b, a, c);
      g.face(tint(m, 0.86), a, b, [0, y + 0.45, 0]);
      g.ellipsoid(m, a[0] * 0.77, a[1] + 0.21, a[2] * 0.77, size * 0.39, 0.42, size * 0.39, 5, 3, 0.46, rnd);
      if (i < 3 && j % 3 === 0) g.beam(bark, [0, y + 0.37, 0], a, 0.062, 4, 0.014);
    }
  }
}

function broadleaf(g, type, seed, col) {
  const rnd = random(seed);
  const bloom = type === 'cherry' || type === 'magnolia',
    slim = type === 'ginkgo',
    droop = type === 'willow';
  const top = slim ? 9.95 : bloom ? 8.68 : 9.26;
  const reach = slim ? 1.78 : bloom ? 2.75 : 2.64;
  const split = bloom ? 2.19 : slim ? 4.1 : 3.08;
  const shade = type === 'plane' ? 0x8d7962 : 0x66513d,
    wood = pigment(M.BARK, shade);
  const dx = rnd() * 0.42 - 0.18,
    dz = rnd() * 0.36 - 0.17;
  g.beam(wood, [0, -0.05, 0], [dx, split, dz], 0.289, 8, 0.197);
  g.beam(wood, [dx, split - 0.12, dz], [-0.08, top - 0.51, 0.17], 0.19, 7, 0.04);
  for (let i = 0; i < 4; i++) {
    const a = (i * TAU) / 4 + 0.2;
    g.beam(
      wood,
      [dx * 0.22, 0.84, dz * 0.22],
      [Math.sin(a) * 0.57, 0.05, Math.cos(a) * 0.57],
      0.151,
      5,
      0.076,
    );
  }
  const boughs = slim ? 9 : bloom ? 10 : 11;
  for (let j = 0; j < boughs; j++) {
    const a = j * 2.39996 + rnd() * 0.45,
      f = j / (boughs - 1);
    const r = reach * (1 - 0.86 * f ** 2) * (0.78 + 0.39 * rnd());
    const x = Math.cos(a) * r,
      z = Math.sin(a) * r,
      y = mix(split + 2.57, top, f) + rnd() * 0.75;
    const elbow = [x * 0.61 + dx, y - 1.86, z * 0.57 + dz];
    const joint = [dx * (1 - f), split - 0.35 + f * 3.33, dz * (1 - f)];
    g.beam(wood, joint, elbow, 0.135 - 0.061 * f, 6, 0.074);
    g.beam(wood, elbow, [x, y, z], 0.089, 5, 0.027);
    g.beam(wood, elbow, [x * 0.81 + 0.56, y - 0.56, z * 1.08 - 0.37], 0.057, 4, 0.015);
    const size = (bloom ? 1.02 : slim ? 1.09 : 1.72) * (0.8 + rnd() * 0.39);
    const mat = tint(leaf(col), 0.82 + 0.17 * f + 0.13 * rnd());
    const ry = slim ? size * 1.39 : droop ? size * 0.91 : size * 0.998;
    g.ellipsoid(mat, x, y, z, size, ry, size * 0.96, 8, 5, 0.46, rnd);
    const count = bloom ? 7 : 5;
    for (let i = 0; i < count; i++) {
      const s = ((i + 0.5) * TAU) / count,
        u = x + Math.cos(s) * size * 0.88,
        v = z + Math.sin(s) * size * 0.9;
      const s2 = size * (0.28 + rnd() * 0.38),
        hi = y + (rnd() - 0.49) * 1.32 * ry;
      g.ellipsoid(
        tint(mat, 0.91 + rnd() * 0.2),
        u,
        hi,
        v,
        s2,
        s2 * (0.71 + rnd() * 0.7),
        s2,
        5,
        3,
        0.53,
        rnd,
      );
      if (droop) {
        g.ellipsoid(tint(mat, 0.98), u, hi - 1.56, v, 0.24, 1.96 + rnd(), 0.26, 5, 4, 0.53, rnd);
        for (let l = 0; l < 3; l++)
          g.beam(
            mat,
            [u, hi, v],
            [u + rnd() * 0.27, hi - 2 - rnd() * 2.6, v + rnd() * 0.36],
            0.072,
            3,
            0.029,
          );
      }
    }
  }
}
function groundAltitude(floors, x, z) {
  let y = 0.032;
  for (const { hill } of floors)
    if (hill) {
      const [u, v, rx, rz, h] = hill,
        d = ((x - u) / rx) ** 2 + ((z - v) / rz) ** 2;
      if (d < 1) y = Math.max(y, 0.034 + h * (1 - d) ** 2);
    }
  return y;
}

// Fan palms in the narrow paved strip on the north shore of Nianci Lake.
// Folded blades share a mesh. The tips bend down independently of the stems.
function palm(g) {
  const bark = pigment(M.BARK, 0x79644b);
  g.post(0xb6aa93, 0, 0, 0, 0.498, 0.112, 12);
  g.post(0x715937, 0, 0.113, 0, 0.431, 0.011, 12);
  g.post(bark, 0, 0.12, 0, 0.171, 4.13, 9, 0.109);
  for (let i = 0; i < 14; i++) g.post(0x68583d, 0, 0.27 + i * 0.271, 0, 0.177 - i * 0.004, 0.039, 8);
  for (let j = 0; j < 16; j++)
    g.frame(0, 0, 2.4 * j, () => {
      const lift = 0.024 + j * 0.077,
        reach = 1.051 - j * 0.046;
      const mid = [0, 4.18 + 0.46 * lift, reach * 0.61];
      const col = leaf([0x51763c, 0x58833e, 0x447032, 0x718f42][j % 4]);
      g.beam(col, [0, 4.018, 0], mid, 0.045, 5, 0.032);
      const blade = (i, t) => {
        const ang = (i * Math.PI) / 13;
        const sag = (1.1 - 0.32 * lift) * t * t;
        return [
          0.842 * Math.sin(ang) * t,
          mid[1] + lift * t + 0.322 * t - sag + (i % 2 ? 0.057 : 0),
          mid[2] + Math.cos(ang) * t * reach,
        ];
      };
      for (let i = -5; i < 5; i++) {
        const a = blade(i, 0.51),
          b = blade(i + 1, 0.51);
        const point = blade(i + 0.5, 0.99 + (i % 2) * 0.08);
        const tone = tint(col, i % 2 ? 1.086 : 0.923);
        g.face(tone, mid, a, b);
        g.face(tone, b, a, mid);
        g.face(col, a, point, b);
        g.face(col, b, point, a);
      }
    });
}

export function plants(model) {
  const rng = random(1934),
    groups = new Map(),
    displaced = [],
    trees = model.trees;
  const land = ground.lawn.map(([p, ...holes]) => ({ p, holes, ...bounds(p) }));
  const wood = campus.groves.filter((d) => d.kind === 'forest' || d.kind === 'wood');
  const field = [
    rect(-413, -77, -313, 108),
    rect(-355, -164, -268, -91),
    rect(-472, -210, -381, -164),
    rect(-125, -126, -100, -56),
    rect(-320, -11, -282, 106),
    rect(-471, -157, -408, 53),
    rect(-416, -172, -334, -78),
    rect(105, -133, 153, -47),
    rect(-8, -85, 5, 43),
    rect(-9, 42, 9, 123),
    rect(-55, -102, -32, -84),
    rect(76, -209, 126, -138),
    rect(-92, 34, -68, 86),
  ];
  // A null footprint belongs to an already reserved pitch. Its nets and
  // posts affect movement without changing random planting across campus.
  const planting = new Set(model.obstacles.filter((o) => o.footprint !== null).map((o) => o.footprint || o));
  const obstacles = Array.from(planting, (o) => ({ ...o, ...bounds(o.p) }));
  // Exclude the paved light well, ramps and exterior stairs after sampling.
  // Rejection here must not reseed unrelated avenues or their understory.
  const entries = [...model.obstacles, ...model.floors]
    .filter((o) => o.footprint)
    .map((o) => ({ ...o, ...bounds(o.p) }));
  const atrium = campus.buildings.find((d) => d.id === -16439649).holes[0];
  const clear = (x, z, r) =>
    !inside(x, z, atrium) &&
    !onRoute(x, z, r + 0.15) &&
    !(x > 96.13 && x < 114.34 && z > 4 && z < 15.01) &&
    !(x > 115.23 && x < 119.66 && z > 16.51 && z < 20.19) &&
    !(x > 88.91 && x < 94.69 && z > 39.4 && z < 50.1) &&
    !(x > 147.36 && x < 164.6 && z > 43.22 && z < 68.1) &&
    !(x > -180.72 && x < -154.51 && z > -171.25 && z < -164.05) &&
    !(x > -188.65 && x < -167.81 && z > -131.8 && z < -123.8) &&
    !(x > -247.31 && x < -223.7 && z > -106.3 && z < -93.67) &&
    !(x > -247.09 && x < -220.02 && z > -80.17 && z < -67.06) &&
    !(x > 77.63 && x < 93.86 && z > 23.67 && z < 40.31) &&
    !(x > 110 && x < 141 && z > 39.3 && z < 55.1) &&
    !(x > 65.2 && x < 68.7 && z > 26.7 && z < 30.1) && // Xianmian north steps
    !entries.some((o) => x >= o.l - r && x <= o.r + r && z >= o.t - r && z <= o.b + r && within(x, z, o, r));
  const reserved = (x, z) =>
    (x > -114 && x < -86 && z > -162 && z < -134) ||
    (x > 13.1 && x < 31.9 && z > 101.8 && z < 124) ||
    (x > 31.9 && x < 43.7 && z > 113 && z < 124) ||
    (x > -287 && x < -265 && z > -34 && z < -19) ||
    (x > -348 && x < -299 && z > -95 && z < -68) ||
    (x > -317 && x < -281 && z > -40 && z < 31);
  const free = (x, z, r = 1) =>
    !reserved(x, z) &&
    !obstacles.some(
      (o) => x >= o.l - r && x <= o.r + r && z >= o.t - r && z <= o.b + r && within(x, z, o, r),
    ) &&
    !campus.lakes.some((l) => inside(x, z, l.p) || near(x, z, l.p, 0.67)) &&
    !near(x, z, PIER, 1.35, false) &&
    !near(x, z, westPath, 1.35, false);
  function place(x, z, type, h, w = 1, spacing = 2.54, manual = true, variation = rng) {
    const thin = type === 'redwood' || type === 'ginkgo',
      rad = h * (thin ? 0.156 : 0.34) * w;
    if (
      !free(x, z, Math.min(2.6, rad * 0.69)) ||
      dist([x, z], FLOWER) < 8.99 ||
      !inside(x, z, campus.boundary)
    )
      return;
    if (!manual && field.some((p) => inside(x, z, p))) return;
    if (trees.some((t) => (t.x - x) ** 2 + (t.z - z) ** 2 < Math.max(spacing, (t.r + rad) * 0.72) ** 2))
      return;
    const y = groundAltitude(model.floors, x, z);
    const variant = variation() < 0.5 ? 0 : 1;
    const id = type + '_' + variant;
    if (!groups.has(id)) groups.set(id, { id, type, variant, ts: [] });
    const s = h / 10;
    const t = [x, y, z, TAU * variation(), s * w, s, s * w * (0.86 + 0.25 * variation())];
    // Preserve the spacing of an avenue when a new junction cuts the row.
    if (manual && onRoute(x, z)) {
      displaced.push({ x, z, type, h, w });
      return;
    }
    groups.get(id).ts.push(t);
    trees.push({ x, z, h, r: rad, type });
  }
  function row(p, step, type, h, w = 1, jitter = 0.26, offset = 0) {
    along(
      p,
      step,
      ([x, z], ang, j) =>
        place(
          x + rng() * jitter,
          z + rng() * jitter,
          Array.isArray(type) ? type[j % type.length] : type,
          h * (0.93 + 0.14 * rng()),
          w,
          step * 0.71,
        ),
      offset,
    );
  }
  for (const s of [-1, 1]) {
    // Camphor-lined view from the south gate. Rows flank the sightline through the flower bed.
    row(
      [
        [s * 9.21, 20],
        [s * 9.92, 44],
      ],
      8.21,
      'camphor',
      11.25,
      0.83,
      0.32,
    );
    row(
      [
        [s * 8.19 - 1.26, 71],
        [s * 7.88 - 1.4, 118],
      ],
      8.48,
      'camphor',
      13.49,
      1.07,
      0.4,
    );
    row(
      [
        [s * 14.48, 24],
        [s * 18.13, 44],
      ],
      7.87,
      ['privet', 'plane'],
      11.62,
    );
    row(
      [
        [s * 18.82 - 1.66, 72],
        [s * 15.92, 116],
      ],
      8.9,
      ['redwood', 'camphor'],
      14.81,
    );
    row(
      [
        [s * 12.46, 11.21],
        [s * 28.34, 11.91],
      ],
      8.9,
      ['magnolia', 'cherry'],
      6.29,
      0.86,
    );
    row(
      [
        [s * 14, -15.3],
        [s * 35, -15.8],
      ],
      7.11,
      ['plane', 'camphor'],
      9.2,
    );
    row(
      [
        [s * 9 - 2, -39.7],
        [s * 11 - 2, -53.2],
      ],
      6.68,
      'cedar',
      10.7,
      1.12,
    );
    row(
      [
        [s * 30, -144],
        [s * 30, -206],
      ],
      5.3,
      'redwood',
      17.8,
      1.07,
    );
    row(
      [
        [s * 8.2, -150],
        [s * 8.2, -213],
      ],
      6.3,
      'redwood',
      18.2,
    );
    row(
      [
        [s * 6.5 + 79, -304],
        [s * 6.5 + 77, -260],
      ],
      6.78,
      'redwood',
      14.3,
    );
  }
  row(
    [
      [-117, -25],
      [-46, -27.6],
    ],
    7.46,
    'plane',
    9.46,
    0.92,
  );
  row(
    [
      [-116, 16.8],
      [-47, 16.2],
    ],
    7.79,
    'magnolia',
    6.23,
    0.96,
  );
  row(
    [
      [54.35, 34.8],
      [54.35, 52.2],
    ],
    5.9,
    'ginkgo',
    10.7,
    0.94,
  );
  row(
    [
      [54.35, 62.8],
      [54.35, 82.42],
    ],
    5.9,
    'ginkgo',
    10.35,
    0.94,
  );
  row(
    [
      [-63.96, 44.75],
      [-63.39, 56.35],
    ],
    5.56,
    ['maple', 'plane', 'maple'],
    6.43,
    0.78,
  );
  row(
    [
      [-62.72, 65],
      [-61, 75.29],
    ],
    6.83,
    ['plane', 'maple'],
    6.5,
    0.87,
  );
  // Cherry trees frame the south door, leaving the central approach clear.
  for (const x of [94.18, 99.15, 104.19, 114.26, 119.35, 124.55])
    place(x + 0.26 * rng(), -5.55 + 0.26 * rng(), 'cherry', 6.1 * (0.93 + 0.14 * rng()), 1.08, 4.07);
  row(
    [
      [87.7, 6.4],
      [132.83, 8.42],
    ],
    6.3,
    ['cherry', 'magnolia'],
    7.43,
  );
  row(
    [
      [88.7, 24],
      [115.4, 24],
    ],
    7.45,
    'cherry',
    6.7,
  );
  row(
    [
      [81.33, -54.14],
      [81.38, -82.3],
    ],
    7.84,
    'plane',
    11.32,
  );
  row(
    [
      [81.36, -95.2],
      [81.38, -119.88],
    ],
    7.84,
    'plane',
    11.32,
  );
  row(
    [
      [67.7, -143.2],
      [69.5, -210.65],
    ],
    5.04,
    'redwood',
    16.57,
    1.17,
  );
  row(
    [
      [40.89, -212],
      [41.58, -144],
    ],
    5.72,
    'redwood',
    17.13,
    1.2,
  );
  row(
    [
      [-69.54, -39.44],
      [-72, -208.5],
    ],
    7.93,
    ['redwood', 'plane', 'privet'],
    12.05,
  );
  row(
    [
      [-125.1, -35.6],
      [-125.2, -124.55],
    ],
    6.75,
    'redwood',
    11.75,
    0.74,
  );
  row(
    [
      [-121, -198.3],
      [-257, -198.6],
    ],
    7.15,
    ['camphor', 'plane'],
    9.6,
  );
  row(
    [
      [-242.27, -65.3],
      [-212, -70.9],
      [-197.49, -78],
    ],
    7.43,
    ['magnolia', 'camphor', 'maple'],
    7.81,
    0.92,
  );
  row(
    [
      [-182.03, -19.7],
      [-274, -16.85],
    ],
    6.36,
    'redwood',
    13.66,
  );
  row(
    [
      [-278.68, 5.53],
      [-279.54, 103.7],
    ],
    5.96,
    'redwood',
    15.31,
    0.88,
  );
  row(
    [
      [-418.86, 62.71],
      [-419, 110.47],
    ],
    6.49,
    'redwood',
    13.75,
  );
  row(
    [
      [-477.54, -215.95],
      [-278, -218.77],
    ],
    7,
    'privet',
    11.59,
  );
  row(
    [
      [-479, -181],
      [-477, 48],
    ],
    7.74,
    ['redwood', 'camphor'],
    10.28,
    0.79,
  );
  for (const pt of [
    [-42.7, 34.72],
    [-31.25, 62.68],
    [-55.23, 96.82],
    [-186, -52],
    [-218, -48.9],
    [-159, -68.5],
  ])
    place(...pt, 'willow', 7.84, 1.23);
  for (const [x, z] of [
    [-45.3, -9.09],
    [-52.86, 4.85],
    [-121.68, 2.62],
    [58.39, -19.71],
    [35.79, 31.64],
  ])
    place(x, z, 'cedar', 10.12);
  // Blue-noise-like rejection sampling, kept off playing surfaces, building outlines, paving and lake banks.
  for (let i = 0; i < 19500; i++) {
    const x = -482 + rng() * 650,
      z = -313 + rng() * 437;
    const lawn = land.find((d) => x > d.l && x < d.r && z > d.t && z < d.b && within(x, z, d));
    if (!lawn || near(x, z, lawn.p, 1.22) || lawn.holes.some((q) => near(x, z, q, 1.22))) continue;
    if (
      (x > -126 && x < -39 && z > -23 && z < 15) ||
      (x > 29 && x < 70 && z < -119 && z > -151) ||
      (x > 5 && x < 36 && z > -213 && z < -149) ||
      (x > 72 && x < 111 && z > -53 && z < 23) ||
      (x > 43 && x < 60 && z > 21 && z < 83) ||
      (x > -67 && x < 8 && z > 18 && z < 59)
    )
      continue;
    const dense = wood.some((d) => inside(x, z, d.p));
    const types = dense
      ? [
          'plane',
          'camphor',
          'privet',
          'cedar',
          'camphor',
          'redwood',
          'plane',
          'privet',
          'camphor',
          'redwood',
          'privet',
          'camphor',
          'camphor',
          'maple',
          'plane',
          'cedar',
          'privet',
        ]
      : ['camphor', 'privet', 'plane', 'ginkgo', 'cherry', 'magnolia', 'plane', 'privet', 'privet'];
    const type = types[Math.floor(rng() * types.length)];
    const h =
      (type === 'redwood' ? 14.51 : type === 'cherry' || type === 'magnolia' ? 6.54 : dense ? 11.54 : 8.29) *
      (0.77 + rng() * 0.42);
    place(x, z, type, h, 0.82 + rng() * 0.36, dense ? 4.58 : 6.33, false);
  }
  // Keep new planting at the bend independent of the established shrub
  // distribution elsewhere. No random understory here beside the stairs.
  const understoryCount = trees.length,
    westRng = random(5213);
  for (const [x, z, h] of [
    [-405, -70.9, 6.9],
    [-399.7, -74.2, 5.7],
    [-402, -67.1, 5.3],
    [-394.1, -73.5, 5.1],
    [-355.9, -75.1, 5.3],
    [-349.8, -73.6, 5.92],
    [-342.4, -72.06, 5.6],
    [-332.4, -65.6, 8.3],
    [-325.07, -65.2, 9.4],
    [-327.68, -61.9, 6.7],
  ]) {
    place(x, z, h > 8 ? 'redwood' : 'plane', h, 0.69, 3.3, true, westRng);
  }
  // Four slender trees around the Zhentao court. Keep them on the vegetation
  // layer, clear of the glazed spine, the entry ramp and the stepping stones.
  const courtRng = random(8052);
  for (const [x, z, h] of [
    [102.5, -177.79, 9.2],
    [109.44, -177.75, 7.4],
    [102.69, -164.41, 8.74],
    [108.83, -164.35, 6.94],
  ])
    place(x, z, 'ginkgo', h, 0.682, 3.2, true, courtRng);
  // Move displaced roadside trees onto the nearest available verge. Run
  // after normal planting so this cannot reseed an unrelated avenue.
  const vergeRng = random(14409);
  for (const tree of displaced) {
    const before = trees.length;
    for (let r = 1.5; r <= 6 && trees.length === before; r += 1.5) {
      for (let j = 0; j < 12 && trees.length === before; j++) {
        const a = (j * TAU) / 12,
          x = tree.x + r * Math.cos(a),
          z = tree.z + r * Math.sin(a);
        if (
          !land.some((d) => x > d.l && x < d.r && z > d.t && z < d.b && within(x, z, d)) ||
          !clear(x, z, 1.03)
        )
          continue;
        place(x, z, tree.type, tree.h, tree.w, 3.71, false, vergeRng);
      }
    }
  }
  model.trees = trees.filter((t) => clear(t.x, t.z, 0.694));
  for (const { id, type, variant, ts } of groups.values()) {
    const [name, col] = species[type];
    const make = ['redwood', 'cedar'].includes(type) ? conifer : broadleaf;
    model.repeat(
      id,
      name + ' · ' + (variant + 1),
      'trees',
      (g) => make(g, type, type.length * 371 + variant * 481, tint(col, variant ? 0.94 : 1.06)),
      ts.filter(([x, , z]) => clear(x, z, 0.694)),
    );
  }
  const shrubs = [[], [], [], []],
    types = [0x64903e, 0x406836, 0x8f433c, 0xb1ba52];
  for (let i = 0; i < 3900; i++) {
    const t = trees[Math.floor(rng() * understoryCount)],
      a = rng() * TAU,
      r = 0.78 + rng() * 2.6;
    const x = t.x + Math.cos(a) * r,
      z = t.z + Math.sin(a) * r,
      h = 0.33 + 0.89 * rng();
    if (!free(x, z, 0.4) || !land.some((d) => x > d.l && x < d.r && z > d.t && z < d.b && within(x, z, d)))
      continue;
    if (x > 73 && x < 88 && z > -92 && z < -84) continue;
    if (x > -6 && x < 5 && z > 13) continue;
    shrubs[Math.floor(rng() * types.length)].push([
      x,
      groundAltitude(model.floors, x, z),
      z,
      a,
      h,
      h * 0.92,
      h * (0.81 + rng() * 0.52),
    ]);
  }
  for (const [x, z] of [
    [-12, 10.65],
    [12, 11.17],
    [54.27, 52.4],
    [54.39, 61.38],
    [84.24, -82.48],
    [85.42, -98],
  ]) {
    shrubs[0].push([x, 0.08, z, 0, 1.43, 1.72, 1.43]);
  }
  for (let i = 0; i < 4; i++)
    model.repeat(
      'under' + i,
      '林下灌木 · ' + (i + 1),
      'flora',
      (g) => {
        g.ellipsoid(leaf(types[i]), 0, 0.43, 0, 0.83, 0.61, 0.68, 8, 5, 0.32, rng);
      },
      shrubs[i].filter(
        ([x, , z, , sx, , sz]) =>
          clear(x, z, Math.max(sx, sz) * 0.86) && !field.slice(0, 5).some((p) => inside(x, z, p)),
      ),
    );
  const palms = [];
  for (const [i, x] of [
    -174.32, -171.34, -167.31, -163.96, -159.54, -156.72, -151.37, -148.44, -144.9,
  ].entries()) {
    const z = -85.887 + (x + 159) * 0.016,
      scale = 0.892 + ((i * 7) % 5) * 0.085;
    palms.push([x, 0.047, z, i * 1.87, 1.114, scale, 1.111]);
    model.solid(rect(x - 0.166, z - 0.166, x + 0.166, z + 0.166), [], 4.4 * scale);
  }
  model.repeat('pool-palms', '泳馆临湖棕榈', 'flora', palm, palms);
  model.add('hedges', '绿篱与树池', 'flora', (g) => {
    dormHedges(g);
    yifuPlanting(g);
    const paving = ground.squares.map(([p, ...holes]) => ({ p, holes }));
    for (const t of model.trees) {
      if (!paving.some((d) => within(t.x, t.z, d))) continue;
      g.post(0xbcb6a3, t.x, 0.044, t.z, 0.93, 0.095, 14);
      g.post(0x72583a, t.x, 0.14, t.z, 0.78, 0.019, 14);
    }
    const hedge = (x, z, w, d, h = 0.73, m = 0x557637) => {
      g.box(leaf(m), x, 0.09, z, w, h, d);
      g.box(leaf(tint(m, 1.14)), x, 0.08 + h, z, w - 0.07, 0.088, d - 0.07);
    };
    for (const s of [-1, 1]) {
      // Hedges stop on either side of the art porch. Keep the central steps
      // and the plaza sign free when planting the two north entrances.
      const x = 37.15 + s * 11;
      hedge(x, -224.36 + s * 0.21, 14.47, 0.87, 0.89, 0x426330);
      hedge(x, -223.29 + s * 0.21, 14.47, 0.64, 0.47, 0x658642);
      hedge(37.15 + s * 4.067, -222.79 + s * 0.08, 0.71, 2.04, 0.48, 0x496636);
      for (let i = 0; i < 3; i++) {
        const u = -3.77 + s * (11.28 + i * 3.69);
        g.ellipsoid(leaf(0x456331), u, 0.67, -137.38, 0.979, 0.845, 0.867, 10, 6);
      }
      hedge(s * 17.72, 10.41, 13.35, 0.72, 0.65, 0x744735);
      hedge(s * 29, 10.91, 8.16, 0.79, 0.63);
      hedge(s * 5.2, 30.46, 0.68, 21.24, 0.35);
      hedge(s * 6.47 - 1, 94, 0.83, 34, 0.64);
      hedge(s * 13.99 + 108, -6.99, 9.61, 0.91, 0.72, 0x944936);
      hedge(84.46, -87.91 + s * 19.81, 0.82, 22.5);
      hedge(57.1, 57 + s * 14.43, 0.83, 15.39);
      hedge(-125, 65 + 20 * s, 0.72, 35.6);
    }
    // Track the angled north edge of the east service lane, leaving
    // clear space behind the planters for the Zhentao entrance ramp.
    for (const x of [79.31, 82.83, 91.5, 95.5, 99.5, 103.5, 107.5, 111.5]) {
      const z = Math.min(-137.34 + (x - 74.41) * 0.0267, -136.99);
      g.box(0x955344, x, 0.08, z, 1.17, 0.72, 1.17);
      g.ellipsoid(leaf(0x58803f), x, 1.02, z, 0.72, 0.64, 0.73, 9, 5, 0.19, rng);
      model.solid(rect(x - 0.585, z - 0.585, x + 0.585, z + 0.585), [], 1.68);
    }
  });
}
