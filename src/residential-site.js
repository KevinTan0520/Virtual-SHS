// Short links from surveyed paths to the modelled doorways. Trim vegetation
// after sampling so that adding a landing doesn't move trees elsewhere.
import { byID, direction, dist, lerp, rect, within, transform } from './geo.js';
import { C, M, pigment, leaf, metal, stone, tint } from './materials.js';
import { cx, cz, radius, arcAt, eastLine, yifuOutline } from './yifu-plan.js';

// View 9: the pair of doors is behind a brick terrace, between two
// projecting bays. The survey gives the side walls and path centre.
export const annexAxis = [-240.724, -165.037, -Math.PI / 2 + 0.041];
export const annexFootprint = [
  [-7.006, -18.834],
  [-7.006, -0.208],
  [-6.745, 0],
  [-3.214, 0],
  [-3.214, -2.522],
  [3.206, -2.522],
  [3.206, -0.909],
  [4.048, 0.113],
  [6.124, 0.113],
  [7.018, -0.963],
  [7.018, -18.834],
];
const annexPoint = transform(...annexAxis);
export const annexOutline = annexFootprint.map(([x, z]) => annexPoint(x, z));
export function mappedBuilding(b) {
  if (b.id === -16439316) return { ...b, p: yifuOutline(b) };
  if (b.id === 1202284679) return { ...b, p: annexOutline };
  return b;
}
const doorPaths = [
  rect(-241.71, -167.92, -238.415, -162.15),
  rect(-181.59, -172.94, -178.58, -164.09), // 1B
  rect(-174.32, -165.14, -172.09, -160.78), // activity room
  [
    [-178.28, -130.61],
    [-173.42, -131.037],
    [-173.42, -128.94],
    [-178.28, -128.87],
  ],
  [
    [-228.89, -110.79],
    [-224.09, -112.42],
    [-223.35, -109],
    [-228.24, -107.28],
  ],
  rect(-262.43, -103.1, -259.49, -101.576),
  rect(-423, 44.043, -414.97, 47.469),
];
const brickWalks = [
  [...eastLine(7.837, 0, 4.874), ...eastLine(3.478, 0, 4.874).reverse()],
  // Paths visible in 4–7 continue all the way to the end of each wall.
  [
    [-193.9, -165.007],
    [-147.1, -167.99],
    [-147.4, -164.09],
    [-193.9, -161.51],
  ],
  [
    [-209.21, -179.6],
    [-206.229, -179.92],
    [-205.96, -162.55],
    [-209.286, -162.44],
  ],
  [
    [-203.93, -128.839],
    [-131.05, -133.306],
    [-131.03, -129.41],
    [-203.9, -124.93],
  ],
  [
    [-253.33, -103.095],
    [-227.94, -109.06],
    [-222.03, -110.75],
    [-204.92, -118.01],
    [-204.96, -114.2],
    [-221.88, -106.41],
    [-227.39, -105.295],
    [-253.48, -99.83],
  ],
];
const eastApron = [
  [141.557, 68.16],
  [145.7, 74.087],
  [165.86, 74.013],
  [164.863, 60.672],
  [162.33, 51.06],
  ...eastLine(7.599, 0, 3.461).reverse(),
];
export const approaches = [
  { p: eastApron, stone: true },
  ...doorPaths.map((p) => ({ p, brick: false })),
  ...brickWalks.map((p) => ({ p, brick: true })),
];

export function housingPaths(model) {
  model.add(
    'housing-paths',
    '逸夫楼弧形步道与宿舍入口铺地',
    'terrain',
    (g) => {
      for (const { p, brick, stone: slab } of approaches) {
        const y = slab ? 0.086 : brick ? 0.104 : 0.096;
        g.prism(
          C.warm,
          p,
          0.036,
          y - 0.036,
          [],
          slab ? stone(0xb6b3aa) : brick ? pigment(M.TILE, 0xba8e78) : C.brick,
        );
      }
      for (const offset of [3.487, 7.829]) g.strip(stone(0xc6bbb0), eastLine(offset, 0, 4.874), 0.115, 0.196);
      for (let i = 0; i < 14; i++) {
        const t = i * 0.343;
        g.strip(0x99816b, [arcAt(t, 3.59), arcAt(t, 7.71)], 0.109, 0.031);
      }
      // Short yellow paint strip across the court paving in photo 4.
      g.frame(-167.64, -164.917, -0.063, () => {
        for (const s of [-1, 1]) g.box(0xe5c148, 0, 0.106, s * 1.019, 0.083, 0.006, 1.516);
      });
      for (const [x, z] of [
        [-208.027, -165.319],
        [-181.822, -128.809],
        [86.34, 35.49],
      ]) {
        g.box(stone(0xc5b9ab), x, 0.084, z, 0.832, 0.026, 0.646);
        g.box(metal(0x606560), x, 0.106, z, 0.736, 0.011, 0.55);
        for (let i = 0; i < 12; i++) g.box(0x364142, x + (i - 5.5) * 0.057, 0.116, z, 0.024, 0.008, 0.458);
      }
    },
    { cast: false },
  );

  // The narrow white lamp and the grey wall opposite the first-floor
  // grilles share the courtyard path in F030.
  model.add('housing-lights', '宿舍院路灯', 'site', (g) => {
    for (const [x, z] of [
      [-185.91, -161.668],
      [-133.987, -150.012],
      [-235.79, -163.46],
      [-229.62, -103.112],
      [-158.64, -127.068],
      [144.527, 65.42],
      [158.68, 47.947],
    ]) {
      g.post(stone(0xaaa99f), x, 0.05, z, 0.17, 0.256, 8);
      g.post(metal(0xd2d4cc), x, 0.286, z, 0.071, 3.044, 9, 0.048);
      g.post(0x60706f, x, 3.218, z, 0.077, 0.132, 8, 0.109);
      for (let i = 0; i < 3; i++) {
        const a = (2 * i * Math.PI) / 3;
        g.beam(0x415154, [x, 3.302, z], [x + 0.356 * Math.cos(a), 3.894, z + 0.356 * Math.sin(a)], 0.014, 5);
      }
      g.ellipsoid(C.lamp, x, 3.896, z, 0.231, 0.161, 0.231, 12, 6);
      g.post(metal(0x515f61), x, 3.884, z, 0.448, 0.123, 16, 0.197);
      g.post(0x576564, x, 4.003, z, 0.189, 0.044, 10, 0.078);
    }
  });
}

export const onApproach = (x, z, r) => approaches.some((a) => within(x, z, a, r));

export function dormHedges(g) {
  // Trimmed privet follows the grilled side only. Keep steps and the
  // strip between No. 3 and the lakeside entrances clear.
  const plant = (a, b, offset = 0.731) => {
    g.frame(...lerp(a, b, 0.5), direction(a, b), () => {
      const w = dist(a, b);
      g.box(stone(0x908c7c), 0, 0.037, offset, w, 0.117, 0.793);
      g.box(leaf(0x405928), 0, 0.147, offset, w - 0.03, 0.577, 0.698);
      const n = Math.ceil(w / 1.339);
      for (let i = 0; i < n; i++) {
        const depth = 0.747 + 0.011 * (i % 3);
        g.box(
          leaf(tint(0x607d3c, 0.941 + ((i * 7) % 5) * 0.025)),
          ((i + 0.5 - n / 2) * w) / n,
          0.462,
          offset,
          w / n,
          0.327 + 0.027 * ((i * 3) % 4),
          depth,
        );
      }
    });
  };
  const north = byID.get(1202230008).p,
    south = byID.get(1202230010).p,
    bend = byID.get(960668928).p;
  plant(lerp(north[29], north[28], 0.118), lerp(north[29], north[28], 0.966));
  plant(lerp(south[5], south[4], 0.048), lerp(south[5], south[4], 0.93));
  plant(lerp(south[3], south[2], 0.038), lerp(south[3], south[2], 0.923));
  plant(lerp(bend[33], bend[32], 0.32), bend[32], 0.496);
  plant(bend[32], bend[31], 0.52);
  plant(bend[31], lerp(bend[31], bend[30], 0.766), 0.528);
  plant(lerp(bend[29], bend[28], 0.049), lerp(bend[29], bend[28], 0.877));
  plant([-205.4, -170.22], [-182.6, -172.02]);
  plant([-231.38, -166.05], [-210.81, -168.06]);
  plant([-178.603, -161.94], [-174.586, -162.162], 0.08);
  plant([-171.09, -162.416], [-153.1, -163.52], 0.115);
  for (const [x, z, r] of [
    [-237.22, -166.61, 0.89],
    [-237.892, -169.782, 0.936],
    [-177.953, -131.003, 0.58],
    [-172.612, -130.634, 0.61],
    [-231.37, -109.367, 0.512],
    [-210.351, -164.719, 0.522],
    [-204.894, -168.679, 0.466],
  ]) {
    g.ellipsoid(leaf(0x486737), x, 0.177 + r * 0.639, z, r, 1.067 * r, r, 14, 8);
  }
  for (const [x, z] of [
    [-178.22, -162.13],
    [-169.787, -162.51],
    [-163.931, -163.12],
  ])
    g.ellipsoid(leaf(0x638638), x, 0.661, z, 0.906, 0.836, 0.844, 11, 6);
}

export function yifuPlanting(g) {
  const ring = (r) =>
    Array.from({ length: 52 }, (_, i) => {
      const a = 0.049 + ((Math.PI - 0.131) * i) / 51;
      return [cx - r * Math.cos(a), cz - r * Math.sin(a)];
    });
  g.prism(
    leaf(0x365233),
    [...ring(radius + 2.311), ...ring(radius + 1.643).reverse()],
    0.388,
    0.417,
    [],
    leaf(0x506835),
  );
  for (const t of [0.145, 0.531, 1.043, 1.571, 2.087, 2.586, 2.913]) {
    const r = radius + 1.217,
      x = cx - r * Math.cos(t),
      z = cz - r * Math.sin(t);
    g.ellipsoid(leaf(0x385933), x, 1.493, z, 1.064, 1.018, 1.041, 16, 9);
  }
  const line = (r) => eastLine(r, 0.21, 3.993);
  g.prism(leaf(0x33542b), [...line(1.29), ...line(0.652).reverse()], 0.127, 0.89, [], leaf(0x45652f));
  for (const t of [0.291, 1.038, 2.066, 2.94, 3.895]) {
    const [x, z] = arcAt(t, 1.038);
    g.ellipsoid(leaf(0x466434), x, 1.019, z, 1.067, 1.063, 1.099, 16, 9);
  }
}
