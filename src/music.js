import { C, stone, metal, glass, tint } from './materials.js';
import { rect, mix } from './geo.js';
import { block, inscription } from './architecture.js';
import { entryGlass, barrier, downlight, plan } from './exterior.js';
import { diamond, pilaster, stoneWindow, stucco, surround } from './culture.js';

const frame = metal(0x474545),
  bright = metal(0xb3b5af),
  slab = stone(0xd3c9b7);
const pitch = 4.33,
  half = pitch * 2,
  level = 0.837;
const apron = 1.91,
  run = 1.628;

function entranceSteps(g, model) {
  // Five treads wrap around both ends. A single narrow sloping strip
  // passes through the risers in front of the central pilaster.
  const side = 0.403;
  const flight = (l, r, z0, z1, h) => {
    const w = r - l,
      x = (l + r) / 2,
      z = (z0 + z1) / 2;
    g.box(tint(slab, 0.79), x, 0.046, z, w, h - 0.084, z1 - z0);
    g.box(slab, x, h - 0.038, z + 0.011, w, 0.038, z1 - z0 + 0.022);
    model.floors.push({ p: plan(g, rect(l, z0, r, z1 + 0.022)), y: h });
  };
  const low = 0.091;
  const sideRun = run / 4;
  for (let i = 0; i <= 4; i++) {
    const back = i === 0 ? -0.017 : apron + (i - 1) * sideRun;
    const front = apron + i * sideRun,
      h = mix(level, low, i / 5),
      w = half + 0.189 + 0.286 * i;
    if (i === 0) flight(-w, w, back, front, h);
    else {
      for (const s of [-1, 1]) {
        const l = s > 0 ? side : -w,
          r = s > 0 ? w : -side;
        flight(l, r, back, front, h);
        // Continue each tread along the portico return.
        flight(s > 0 ? w - 0.286 : -w, s > 0 ? w : -w + 0.286, -0.029, back - 0.022, h);
      }
    }
  }
  {
    const left = -side,
      right = side,
      end = apron + run + 0.034;
    const a = [left, level, apron],
      b = [right, level, apron],
      c = [right, low, end],
      d = [left, low, end];
    g.face(C.lime, a, d, c, b);
    g.face(slab, a, [left, low, apron], d);
    g.face(slab, c, [right, low, apron], b);
    for (let i = 1; i < 12; i++) {
      const f = i / 12;
      g.box(0x96978f, 0, mix(level, low, f), mix(apron, end, f), 0.71, 0.008, 0.016);
    }
    const toWorld = (z) => plan(g, [[0, z]])[0];
    model.floors.push({
      p: plan(g, rect(left, apron, right, end)),
      y: level,
      base: low,
      flight: [toWorld(end), toWorld(apron)],
      steps: 0,
    });
  }
}

function canopy(g) {
  const w = half + 0.41,
    reach = 3.75,
    y = 4.802;
  // The projecting steel grid is visible below a light
  // translucent surface. The paired tie rods are independent of the facade.
  g.box(glass(0x969c99), 0, y + 0.16, 1.881, w * 2, 0.094, reach);
  for (let i = -10; i <= 10; i++) {
    const x = (i * w) / 10;
    g.box(frame, x, y, 1.893, i % 2 ? 0.057 : 0.091, 0.169, reach);
    if (i % 4 === 0) for (const z of [1.1, 2.95]) downlight(g, x + 0.372, y + 0.16, z, 0.099);
  }
  for (let i = 0; i < 5; i++) g.box(frame, 0, y, (i * reach) / 4, w * 2, 0.172, 0.086);
  for (const s of [-1, 1]) {
    g.box(frame, w * s, y, 1.918, 0.107, 0.884, reach);
    for (let j = 0; j < 3; j++) g.box(bright, w * s, y + 0.063 + j * 0.295, 1.916, 0.174, 0.214, reach);
  }
  g.box(frame, 0, y, reach, w * 2 + 0.176, 0.905, 0.175);
  for (let j = 0; j < 3; j++)
    g.box(bright, 0, y + 0.063 + j * 0.295, reach + 0.091, w * 2 + 0.21, 0.214, 0.146);
  for (let i = -1.5; i <= 1.5; i++) {
    const x = pitch * i;
    g.box(0x818584, x, y + 0.251, reach - 0.17, 0.087, 0.487, 0.11);
    for (const s of [-1, 1]) {
      const u = x + s * (pitch / 2 - 0.038);
      g.beam(bright, [u, 6.406, 0.482], [x, 5.534, reach - 0.169], 0.035, 6);
      g.box(frame, u, 6.326, 0.484, 0.131, 0.154, 0.131);
    }
  }
}

// Tapered, three-dimensional red ribbon on the freestanding plaza sign.
function motif(g, control) {
  const [a, b, c, d] = control,
    n = 18;
  const point = (t) =>
    a.map(
      (v, k) => (1 - t) ** 3 * v + 3 * (1 - t) ** 2 * t * b[k] + 3 * (1 - t) * t * t * c[k] + t ** 3 * d[k],
    );
  const sides = (t) => {
    const [x, y, r] = point(t),
      [u, v] = point(t + 0.0001);
    const f = r / Math.hypot(u - x, v - y);
    return [
      [x - (v - y) * f, y + (u - x) * f],
      [x + (v - y) * f, y - (u - x) * f],
    ];
  };
  let p = sides(0);
  for (let i = 1; i <= n; i++) {
    const q = sides(i / n);
    const edge = [p[0], p[1], q[1], q[0]];
    g.face(metal(0xb81d29), ...edge.map(([x, y]) => [x, y, 0.167]));
    g.face(
      metal(0xa71c25),
      ...edge
        .slice()
        .reverse()
        .map(([x, y]) => [x, y, 0.071]),
    );
    for (const k of [0, 1]) {
      const a = [...p[k], 0.071],
        b = [...q[k], 0.071];
      const wall = [a, b, [...q[k], 0.167], [...p[k], 0.167]];
      g.face(0x831b26, ...(k ? wall : wall.reverse()));
    }
    p = q;
  }
}

function plazaSign(g, model) {
  g.box(stone(0x44464a), 0, 0.088, 0, 3.36, 0.381, 1.19);
  g.box(metal(0x56545a), 0, 0.469, 0, 3.42, 0.083, 1.23);
  barrier(g, model, 0, 0, 3.43, 1.24);
  for (const x of [-0.94, -0.54, -0.095, 0.38, 0.88]) {
    g.post(bright, x, 0.548, 0, 0.032, 4.889, 8);
    g.post(frame, x, 0.549, 0, 0.079, 0.04, 9);
  }
  inscription(g, '音乐戏剧中心', -0.696, 3.999, 0.044, 0.521, true, 0x292729, 0.984, 0.092);
  inscription(g, 'MUSIC AND DRAMA CENTER', 0.373, 3.923, 0.037, 0.197, true, 0x25252a, 1, 0.056);
  const curves = [
    [
      [0.11, 1.926, 0.015],
      [-1.53, 2.488, 0.039],
      [-1.94, 0.816, 0.054],
      [-0.464, 0.655, 0.096],
    ],
    [
      [-0.464, 0.655, 0.096],
      [0.511, 0.552, 0.141],
      [1.464, 0.897, 0.23],
      [0.885, 1.634, 0.13],
    ],
    [
      [0.885, 1.634, 0.13],
      [0.049, 2.596, 0.056],
      [1.541, 2.861, 0.019],
      [1.374, 1.99, 0.02],
    ],
    [
      [1.374, 1.99, 0.02],
      [1.24, 1.18, 0.022],
      [-0.993, 1.597, 0.027],
      [-0.129, 2.231, 0.018],
    ],
    [
      [-0.623, 1.733, 0.014],
      [-1.359, 0.987, 0.019],
      [0.418, 0.936, 0.028],
      [0.095, 1.553, 0.021],
    ],
    [
      [0.095, 1.553, 0.021],
      [-0.011, 1.769, 0.02],
      [-0.296, 1.904, 0.016],
      [-0.672, 2.017, 0.015],
    ],
  ];
  for (const c of curves) motif(g, c);
}

// The two lower wings and the taller central parapet are visible from the
// north plaza. The tall white fly tower behind them belongs to the auditorium.
export function music(g, d, model) {
  const h = 8.63;
  block(g, d, {
    floors: 2,
    h,
    style: 'school',
    wall: stucco,
    doorSide: null,
    deck: 0x777675,
    filter: (x, z, i, w) => w < 16 && x < -20,
  });
  model.solid(d.p);
  const neck = rect(-18.03, -124.81, 11.39, -123.26);
  g.prism(stucco, neck, 0.03, 8.49, [], 0x6f7273);
  model.solid(neck);
  g.frame(-3.765, -136.285, Math.PI + 0.0056, () => {
    g.box(stucco, 0, 0.055, 0.062, 2 * half, 10.37, 0.33);
    g.box(stucco, 0, 8.61, -5.775, 2 * half, 1.82, 11.64);
    g.box(surround, 0, 10.425, -5.747, 2 * half + 0.286, 0.204, 11.999);
    g.box(0x77797b, 0, 10.627, -5.741, 2 * half + 0.343, 0.109, 12.03);
    // Wide paved area in front of the steps, leaving the grove on either side.
    const court = [
      [-14.28, 0],
      [14.33, 0],
      [14.33, 5.39],
      [11.691, 9.42],
      [6.3, 11.67],
      [-7.87, 11.67],
      [-13.79, 6.16],
    ];
    g.flat(C.path, court, 0.089);
    model.floors.push({ p: plan(g, court), y: 0.089 });
    entranceSteps(g, model);
    for (let i = -1.5; i <= 1.5; i++) {
      const x = pitch * i;
      stoneWindow(g, x, 5.671, 0.23, 2.28, 1.626, 3, i + 2.5);
      if (Math.abs(i) > 1) stoneWindow(g, x, 1.366, 0.23, 2.24, 2.269);
      else {
        g.box(surround, x, level, 0.232, 3.046, 3.122, 0.241);
        entryGlass(g, x, level, 0.408, 2.772, 2.981, {
          frame: 0x625243,
          transom: 0.842,
          pane: glass(0x322f2b),
          sidelights: 0.335,
        });
        g.box(surround, x, 3.83, 0.433, 0.32, 0.312, 0.209);
        barrier(g, model, x, 0.326, 2.96, 0.556);
      }
    }
    for (let j = -2; j <= 2; j++) {
      const x = j * pitch;
      pilaster(g, x, 0.377, 10.481, 0.58);
      barrier(g, model, x, 0.298, 0.592, 0.563);
    }
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const x = s * (half + (i + 0.5) * 3.945);
        for (const y of [1.31, 5.475]) stoneWindow(g, x, y, 0.026, 1.939, 1.96, 2, i + 1);
        diamond(g, x, 4.221, 0.038, 1.731, 0.967);
        diamond(g, x, 0.689, 0.046, 1.471, 0.625);
        pilaster(g, x + s * 1.891, 0.143, h, 0.431);
      }
    }
    canopy(g);
    g.frame(7.86, 7.74, 0.078, () => plazaSign(g, model));
  });
  // Side return toward the signed media entrance.
  g.frame(16.764, -130.341, -Math.PI / 2 + 0.0056, () => {
    for (let i = -1; i <= 1; i++) {
      const x = 3.78 * i;
      for (const y of [1.26, 5.395]) stoneWindow(g, x, y, 0.088, 1.94, 2.032);
      diamond(g, x, 4.236, 0.112);
      pilaster(g, x - 1.833, 0.134, 8.73, 0.475);
    }
  });
}
