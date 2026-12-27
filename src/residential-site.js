// Short links from surveyed paths to the modelled doorways. Trim vegetation
// after sampling so that adding a landing doesn't move trees elsewhere.
import { byID, direction, dist, lerp, rect, within } from './geo.js';
import { C, leaf, metal, stone, tint } from './materials.js';

export const approaches = [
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
].map((p) => ({ p }));

export function housingPaths(model) {
  model.add(
    'housing-paths',
    '宿舍入口铺地',
    'terrain',
    (g) => {
      for (const { p } of approaches) g.prism(C.warm, p, 0.036, 0.059, [], C.brick);
    },
    { cast: false },
  );

  // The narrow white lamp and the grey wall opposite the first-floor
  // grilles share the courtyard path in F030.
  model.add('housing-lights', '宿舍院路灯', 'site', (g) => {
    for (const [x, z] of [
      [-176.98, -162.168],
      [-164.97, -163.613],
    ]) {
      g.post(stone(0xaaa99f), x, 0.05, z, 0.17, 0.256, 8);
      g.post(metal(0xd2d4cc), x, 0.286, z, 0.071, 3.044, 9, 0.048);
      g.post(C.lamp, x, 3.317, z, 0.129, 0.267, 9, 0.217);
      g.post(0x757d7a, x, 3.57, z, 0.241, 0.103, 9, 0.138);
    }
  });
}

export const onApproach = (x, z, r) => approaches.some((a) => within(x, z, a, r));

export function dormHedges(g) {
  // Trimmed privet follows the GRILLED side only. Keep steps and the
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
  for (const [x, z] of [
    [-178.22, -162.13],
    [-169.787, -162.51],
    [-163.931, -163.12],
  ])
    g.ellipsoid(leaf(0x638638), x, 0.661, z, 0.906, 0.836, 0.844, 11, 6);
}
