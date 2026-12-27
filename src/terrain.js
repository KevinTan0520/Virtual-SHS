import ground from '../data/ground.json' with { type: 'json' };
import { campus, circle, area, bounds, inside, rect, random, eachEdge, TAU } from './geo.js';
import { C, M, grass, pigment, stone, tint, leaf } from './materials.js';
import { inscription } from './architecture.js';
import { bridgeHeight, columnHalf, lakeBridge, pavilionCenter, pavilionAngle } from './lake-bridge.js';
import { apron } from './yifu-plan.js';
import { housingPaths } from './residential-site.js';
export { ground };
export const WATER_LEVEL = -0.61;
export { PIER } from './lake-bridge.js';
export const FLOWER = [-0.19, 56.7];

export function landscape(model) {
  housingPaths(model);
  model.add(
    'base',
    '地基与轮廓',
    'terrain',
    (g) => {
      g.walls(0xc3bca7, campus.boundary, -2.35, 2.38);
      g.flat(0xbab09b, campus.boundary, -2.35, [], true);
      g.line(0xb6ab93, campus.boundary, -1.86, 0.14, 0.23, true);
    },
    { cast: false },
  );
  for (const [key, name, c, y] of [
    ['lawn', '草地与林下', C.grass, 0.036],
    ['parking', '硬质场地', C.asphalt, 0.051],
    ['squares', '广场与庭院', C.path, 0.058],
    ['foot', '园路与步道', pigment(M.TILE, 0xdbbda0), 0.069],
    ['roads', '校园道路', C.brick, 0.08],
  ]) {
    model.add(
      key,
      name,
      'terrain',
      (g) => {
        for (const [p, ...holes] of ground[key]) {
          g.flat(c, p, y, holes);
          if (key !== 'lawn')
            for (const ring of [p, ...holes]) g.walls(tint(c, 0.86), ring, -0.002, y + 0.002, ring !== p);
        }
      },
      { cast: false },
    );
  }
  model.add(
    'yifu-apron',
    '逸夫楼西门铺地',
    'terrain',
    (g) => {
      g.prism(C.warm, apron, 0.034, 0.065, [], C.brick);
      g.strip(stone(0xc2b5a3), apron.slice(1, -1), 0.101, 0.165);
      g.box(C.brick, 91.26, 0.028, 56.03, 5.47, 0.059, 3.78);
    },
    { cast: false },
  );
  model.add(
    'engineering-apron',
    '工程楼门前铺地',
    'terrain',
    (g) => {
      // The surveyed path turns north of the doorway. A short flush apron
      // joins the actual west stair to the parallel path beside the lawn.
      const slab = rect(79.57, -89.952, 84.58, -85.397);
      g.prism(C.grey, slab, 0.032, 0.055, [], pigment(M.TILE, 0xc69780));
      for (const z of [-89.902, -85.447]) g.box(C.warm, 82.075, 0.083, z, 5.011, 0.009, 0.098);
    },
    { cast: false },
  );
  model.add(
    'curbs',
    '缘石与斑马线',
    'site',
    (g) => {
      for (const p of ground.roads[0]) g.strip(0xc5b49c, p, 0.091, 0.224, true);
      for (const ring of ground.lawn)
        for (const p of ring) {
          if (Math.abs(area(p)) < 24) continue;
          g.strip(0xb3a68d, p, 0.081, 0.125, true);
        }
      for (const [x, z, angle, l] of [
        [-0.81, 75, 0, 9],
        [0, 37, 0, 7.3],
        [18.8, 56.03, Math.PI / 2, 6.37],
        [73.5, -109, 0.02, 6],
        [73.5, -41, 0.02, 6],
        [-129, -37, 0, 5.83],
        [-146, -24.63, Math.PI / 2, 4.92],
      ]) {
        g.frame(x, z, angle, () => {
          const n = Math.round(l / 0.72);
          for (let i = 0; i < n; i++)
            g.flat(0xe5d9c5, rect(0.72 * (i - n / 2) + 0.14, -1.14, 0.72 * (i - n / 2) + 0.5, 1.14), 0.097);
        });
      }
      // Edge bands around the principal avenue and the lawn west of Longmen.
      for (const s of [-1, 1]) {
        g.strip(
          0xb7846a,
          [
            [s * 4.06, 17],
            [s * 4.06, 42],
          ],
          0.094,
          0.25,
        );
        g.strip(
          0xb7846a,
          [
            [s * 4.61 - 0.68, 71],
            [s * 4.61 - 1.55, 119],
          ],
          0.094,
          0.25,
        );
      }
    },
    { cast: false },
  );
  model.add(
    'knolls',
    '林地微地形',
    'terrain',
    (g) => {
      const hills = [
        [-49, -183, 22, 17, 0.86],
        [18, -175, 12, 23, 0.63],
        [-55, -76, 11, 8, 0.86],
        [48, -74, 15, 9, 0.71],
        [-88, -4, 27, 12, 0.36],
        [-94, 8, 17, 5, 0.19],
        [-76, 106, 15, 6, 0.51],
        [24, 90, 14, 11, 0.42],
        [-16, 96, 7, 7, 0.34],
        [58, -73, 7, 6, 0.38],
        [145, -13, 4, 5, 0.38],
        [-282, -233, 17, 8, 0.49],
        [-114, -146, 9, 6, 0.38],
        [-206, -36, 11, 5, 0.41],
        [24, -262, 15, 5, 0.34],
      ];
      for (const [x, z, rx, rz, h] of hills) {
        // Smooth joins at the natural grade. Walk height uses the same profile.
        const k = g.mat.length,
          segments = 32;
        for (let j = 0; j <= 6; j++) {
          const t = j / 6,
            alt = 0.034 + h * (1 - t * t) ** 2;
          for (let i = 0; i < segments; i++) {
            const a = (i * TAU) / segments,
              c = Math.cos(a),
              s = Math.sin(a),
              q = 4 * h * t * (1 - t * t);
            const nx = (q * c) / rx,
              nz = (q * s) / rz,
              l = Math.hypot(nx, 1, nz);
            g.vertex([x + rx * t * c, alt, z + rz * t * s], [nx / l, 1 / l, nz / l], C.grass);
            if (!j) continue;
            const l0 = k + (j - 1) * segments + i,
              l1 = k + (j - 1) * segments + ((i + 1) % segments);
            if (j > 1) g.idx.push(l0, l1, l1 + segments);
            g.idx.push(l0, l1 + segments, l0 + segments);
          }
        }
        model.floors.push({ hill: [x, z, rx, rz, h] });
      }
    },
    { cast: false },
  );
  model.add(
    'roads-context',
    '邻接街道',
    'city',
    (g) => {
      for (const [p, ...holes] of ground.streets) g.flat(pigment(M.PAPER, 0xc1cbc6), p, -1.91, holes);
      for (const s of campus.streets)
        if (s.kind !== 'trunk') g.strip(pigment(M.PAPER, 0xeff0e6), s.p, -1.89, 0.29);
    },
    { cast: false },
  );
  model.add(
    'blocks',
    '周边街坊示意',
    'city',
    (g) => {
      for (const { p, levels, id } of campus.blocks) {
        const b = bounds(p);
        if (b.w > 140 || b.d > 130 || Math.abs(area(p)) < 12) continue;
        const h = Math.min(27, (Number(levels) || 2.5 + (id % 5)) * 2.9);
        g.prism(pigment(M.PAPER, 0xe3e5dc), p, -2, h, [], pigment(M.PAPER, 0xf2f1e8), 0.78);
      }
    },
    { cast: false },
  );
}

function pavilion(g, x, z, size, y, stoneRoof) {
  g.frame(x, z, 0, () => {
    const r = size / 2,
      frame = stoneRoof ? stone(0xb9b1a0) : 0x815033;
    if (!stoneRoof) g.box(C.concrete, 0, y - 0.32, 0, size + 0.51, 0.32, size + 0.51);
    for (const s of [-1, 1])
      for (const v of [-1, 1]) {
        g.post(frame, s * r, y, v * r, 0.16, 3.11, 8);
        g.post(C.foundation, s * r, y, v * r, 0.223, 0.38, 8);
        g.post(frame, s * r, y + 2.91, v * r, 0.263, 0.28, 8);
      }
    g.box(frame, 0, y + 3.14, 0, size + 0.51, 0.33, size + 0.51);
    const col = stoneRoof ? 0x6b7471 : 0x654f45;
    for (let j = 0; j < 4; j++)
      g.frame(0, 0, (j * Math.PI) / 2, () => {
        const line = (t, u, drop = 0) => {
          const width = (r + 0.95) * (1 - 0.955 * t);
          return [u * width, y + 3.57 + Math.pow(t, 1.91) * 2.26 + 0.45 * u * u * (1 - t) - drop, width];
        };
        for (let k = 0; k < 12; k++) {
          const a = k / 6 - 1,
            b = (k + 1) / 6 - 1;
          for (let i = 0; i < 5; i++) {
            const t = i / 5,
              f = (i + 1) / 5;
            g.face(col, line(t, a), line(t, b), line(f, b), line(f, a));
            if (stoneRoof)
              g.face(0x8f8879, line(t, a, 0.138), line(f, a, 0.138), line(f, b, 0.138), line(t, b, 0.138));
            g.beam(0x4a554f, line(t, a), line(f, a), k === 0 ? 0.105 : 0.041, 5);
          }
          if (stoneRoof) {
            // Turn the sweeping eave down and seat its underside on the square lintel.
            g.face(frame, line(0, a), line(0, a, 0.138), line(0, b, 0.138), line(0, b));
            const seat = (u) => [u * (r + 0.19), y + 3.47, r + 0.19];
            g.face(frame, line(0.2, a, 0.138), seat(a), seat(b), line(0.2, b, 0.138));
            g.beam(frame, line(0, a, 0.119), line(0.2, a, 0.119), k === 0 ? 0.092 : 0.033, 6);
          }
          g.beam(frame, line(0, a), line(0, b), 0.094, 5);
        }
        g.beam(frame, [r - 0.85, y + 3.08, r], [r, y + 2.18, r], 0.083);
        g.beam(frame, [-r + 0.85, y + 3.08, r], [-r, y + 2.18, r], 0.083);
      });
    g.post(col, 0, y + 5.76, 0, 0.33, 0.72, 8, 0.09);
    g.ellipsoid(col, 0, y + 6.21, 0, 0.23, 0.23, 0.23, 10, 5);
  });
}

export function water(model) {
  const rng = random(430);
  for (const lake of campus.lakes) {
    const { p, id, name } = lake;
    model.add(String(id), name + '水面', 'water', (g) => g.flat(C.water, p, WATER_LEVEL), { cast: false });
    model.add(id + '-banks', name + '驳岸与湖底', 'terrain', (g) => {
      g.flat(0x2e5c52, p, -2.03);
      g.walls(0x827c69, p, -2.04, 2.15, true, 0.45);
      g.line(0xb6ae94, p, -0.042, 0.56, 0.183, true, 0.15);
      g.strip(0x648f74, p, WATER_LEVEL + 0.019, 0.42, true);
      eachEdge(p, (a, b, len, ang) => {
        g.frame(...a, ang, () => {
          for (let j = 0; j < 3; j++) {
            const n = Math.max(1, Math.ceil(len / (0.93 + rng() * 0.6)));
            for (let i = 0; i < n; i++) {
              g.box(
                tint(0x868679, 0.91 + rng() * 0.18),
                (len * (i + 0.5)) / n,
                -0.71 + j * 0.226,
                0,
                len / n - 0.017,
                0.215,
                0.36,
              );
            }
          }
        });
      });
    });
  }
  model.add('lake-bridge', '九曲桥与中兴亭', 'site', (g) => {
    lakeBridge(g, model);
    g.frame(...pavilionCenter, pavilionAngle, () => pavilion(g, 0, 0, 2 * columnHalf, bridgeHeight, true));
  });
  model.add('wolong', '卧龙亭', 'site', (g) => {
    pavilion(g, -42.3, -93.39, 4.54, 0.29, false);
    inscription(g, '卧龙亭', -42.3, 3.61, -90.84, 0.36, false, C.gold);
  });
  model.add('lilies', '湖面浮叶', 'site', (g) => {
    for (const [x, z, r] of [
      [-49, 37, 3.15],
      [-55, 50, 2.23],
      [-43, 69, 1.1],
      [-50, 88, 2.1],
      [-211, -59, 2.23],
      [-188, -73, 2.6],
      [-231, -56, 2.3],
    ]) {
      for (let i = 0; i < r * 18; i++) {
        const a = rng() * TAU,
          f = Math.sqrt(rng()) * r,
          u = x + Math.cos(a) * f,
          v = z + Math.sin(a) * f;
        if (!campus.lakes.some((l) => inside(u, v, l.p))) continue;
        const y = WATER_LEVEL + 0.022 + rng() * 0.024;
        g.flat(tint(0x699441, 0.79 + rng() * 0.49), circle(u, v, 0.086 + rng() * 0.15, 8), y);
        if (rng() < 0.12) g.ellipsoid(0xffcab6, u, y + 0.061, v, 0.071, 0.097, 0.069, 7, 4);
      }
    }
  });
}

export function axisGarden(model) {
  const [x, z] = FLOWER;
  model.add('roundel', '龙门楼前花坛', 'site', (g) => {
    g.post(stone(0xb89177), x, 0.05, z, 7.03, 0.28, 78);
    g.post(0xd0b599, x, 0.33, z, 7.08, 0.14, 78);
    g.post(grass(0x749347), x, 0.47, z, 6.76, 0.1, 78);
    g.post(0x5e6d34, x, 0.57, z, 5.79, 0.07, 64);
  });
  const rng = random(161),
    flowers = [[], [], [], []];
  for (let i = 0; i < 1470; i++) {
    const a = i * 2.39996323,
      r = 5.74 * Math.sqrt(i / 1470),
      u = Math.cos(a) * r,
      v = Math.sin(a) * r;
    const t = u > Math.sin(v * 0.54) * 1.85 + 0.21 * v ? 0 : 2;
    flowers[t + (rng() < 0.31 ? 1 : 0)].push([
      x + u,
      0.635 + 0.16 * (1 - (r * r) / 33) + rng() * 0.045,
      z + v,
      rng() * TAU,
      0.77 + rng() * 0.33,
      1,
      0.85 + rng() * 0.42,
    ]);
  }
  for (let i = 0; i < 4; i++)
    model.repeat(
      'beds' + i,
      '中轴花坛 · ' + (i + 1),
      'flora',
      (g) => {
        g.ellipsoid(leaf(0x507035), 0, 0.1, 0, 0.183, 0.16, 0.179, 6, 4, 0.16, rng);
        for (let j = 0; j < 3; j++)
          g.ellipsoid(
            [0xf0b519, 0xffdc47, 0xb5262d, 0xd83f2c][i],
            Math.cos((TAU * j) / 3) * 0.068,
            0.247,
            Math.sin((TAU * j) / 3) * 0.07,
            0.074,
            0.062,
            0.079,
            5,
            3,
          );
      },
      flowers[i],
    );
  model.solid(circle(x, z, 7.06, 48));
}
