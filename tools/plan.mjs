// Offline polygon operations. Preserve the measured lake outlines as real ground cut-outs.
import { writeFileSync } from 'node:fs';
import clip from 'polygon-clipping';
import { campus, area, rect, circle, side, dist, eachEdge } from '../src/geo.js';
import { westPath } from '../src/lake-bridge.js';

function rounded(p) {
  return p.map(([x, z]) => [Math.round(x * 1000) / 1000, Math.round(z * 1000) / 1000]);
}

function united(rings) {
  return clip.union(...rings.map((p) => [rounded(p)]));
}

function stroke(p, r, ends = true) {
  const shapes = [];
  eachEdge(
    p,
    ([x, z], [u, v]) => {
      const [a, b] = side([x, z], [u, v], r);
      // A short lap avoids very small edges from coincident ends at bends.
      const dx = -b * 0.017,
        dz = a * 0.017;
      shapes.push([
        [x + a - dx, z + b - dz],
        [u + a + dx, v + b + dz],
        [u - a + dx, v - b + dz],
        [x - a - dx, z - b - dz],
      ]);
    },
    false,
  );
  for (let i = ends ? 0 : 1; i < p.length - (ends ? 0 : 1); i++)
    shapes.push(circle(...p[i], r, r > 2 ? 12 : 8));
  return shapes;
}

function tidy(mp) {
  return mp
    .map((poly) =>
      poly
        .map((r) => rounded(r.slice(0, -1)).filter((p, i, a) => dist(p, a[(i + 1) % a.length]) > 0.002))
        .filter((p) => p.length > 2 && Math.abs(area(p)) > 0.01),
    )
    .filter((p) => p.length);
}

const main = [],
  paths = [],
  terraces = [],
  asphalt = [];
const widths = {
  368377927: 7.2,
  368377928: 6.2,
  368377929: 10,
  368377930: 8.4,
  368377931: 5.3,
  368377932: 9,
  368377935: 6.6,
  368377936: 5.4,
  368377937: 4.7,
  368377942: 5.2,
  368377945: 6,
  1204166162: 3.2,
  1197653062: 3.6,
  1220514060: 1.8,
  1197653052: 4.2,
  1197653069: 4.2,
  1202562460: 4.2,
  1202562462: 4.2,
  1267437049: 2.4,
  1202284688: 3.5,
  1202284686: 2.5,
  1213291816: 3.0,
  1328400965: 3.1,
  1296804664: 4.0,
  1342439019: 3.05,
};
for (const { id, p, kind } of campus.paths) {
  const isMain = kind === 'service';
  const w = widths[id] ?? (isMain ? 4.5 : kind === 'track' ? 2.8 : 1.95);
  const rings = stroke(p, w / 2);
  if ([368377945, 1202562462, 1276448416, 1303938708, 1324963596].includes(id)) asphalt.push(...rings);
  else if (isMain) main.push(...rings);
  else paths.push(...rings);
}
const extra = [
  westPath,
  [
    [-2, 123],
    [-2, 130],
  ],
  [
    [-77, 91],
    [-88, 92],
    [-130, 92],
  ],
  [
    [-65, 87],
    [-82, 92],
  ],
  [
    [-63, 78],
    [-66, 95],
    [-54, 102],
    [-27, 111],
    [-2, 112],
  ],
  [
    [-32, 80],
    [-20, 86],
    [-12, 83],
    [-7, 70],
  ],
  [
    [-52, -142],
    [-33, -143],
  ],
  [
    [-70, -143],
    [-74, -115],
  ],
  [
    [-29, -143],
    [-22, -122],
  ],
  [
    [-271, -165],
    [-267, -165],
  ],
  [
    [-472, -165],
    [-472, -214],
    [-331, -214],
    [-268, -212],
    [-266, -195],
  ],
  [
    [-175, -80],
    [-153, -80],
    [-129, -80],
  ],
  [
    [-146, -40],
    [-129, -42],
  ],
  [
    [-132, -72],
    [-170, -81],
  ],
  [
    [-224, -46],
    [-197, -46],
    [-184, -49],
    [-175, -50],
    [-165, -49],
  ],
  [
    [-245, -104],
    [-244, -86],
    [-232, -73],
  ],
  [
    [-276, -163],
    [-268, -164],
  ],
  [
    [-224, -24],
    [-228, -44],
    [-250, -47],
    [-256, -58],
    [-250, -66],
    [-231, -68],
  ],
  [
    [107, -1],
    [115, 11],
    [114, 27],
  ],
  [
    [109, -1],
    [128, -4],
    [148, 1],
  ],
  [
    [97, 19],
    [104, 18],
    [108, 8],
    [121, 3],
  ],
  [
    [95, 55],
    [84, 55],
  ],
  [
    [50, 57],
    [60, 57],
  ],
  [
    [-415, 52],
    [-414, 94],
    [-409, 107],
    [-366, 110],
  ],
  [
    [-312, -80],
    [-316, -58],
  ],
  [
    [-416, 30],
    [-408, 90],
    [-399, 107],
    [-369, 109],
  ],
  [
    [-269, -108],
    [-267, -182],
  ],
  [
    [-284, -6],
    [-306, -5],
    [-313, 8],
    [-312, 22],
  ],
  [
    [-2, -268],
    [24, -248],
  ],
  [
    [66, -251],
    [80, -251],
  ],
  [
    [75, -222],
    [78, -244],
  ],
  [
    [-36, 13],
    [-35, -26],
  ],
  [
    [-95, 15],
    [-95, 21],
  ],
  [
    [-103, -158],
    [-103, -132],
  ],
  [
    [23, -117],
    [30, -157],
    [36, -213],
  ],
  [
    [-4, -228],
    [-4, -252],
  ],
];
for (const p of extra) paths.push(...stroke(p, 1.04));
terraces.push(
  rect(-9.3, 9.6, 9.3, 15.7),
  rect(-9, -61, 6, -52),
  rect(-8, -17, 6, -10),
  rect(49, 51, 60, 63),
  rect(45, 93, 61, 106),
  rect(72, -141, 126, -129),
  rect(72, -211, 79, -136),
  rect(124, -48, 151, -33),
  rect(88, -3, 131, -12),
  rect(-64, -247, 66, -216),
  rect(91, -48, 112, -40),
  rect(-93, 81, -65, 94),
  rect(-81, 21, -65, 39),
  rect(-124, 22, -113, 92),
  rect(-119, 89, -76, 93),
  rect(-124, -159, -78, -171),
  rect(-110, -159.4, -90, -157.45),
  rect(4, 113.5, 45.5, 123.12),
  rect(14.22, 105.53, 30.94, 115),
  rect(-317, -40, -281, -13.1),
  rect(-131, -197, -117, -170),
  rect(-131, -222, -77, -211),
  rect(-165, -66, -129, -43),
  rect(-182, -46, -129, -23),
  rect(-195, -122, -130, -82),
  rect(-194, -92, -187, -80),
  rect(-347, -165, -266, -93),
  rect(-353, -98, -307, -73),
  rect(-322.93, -73.2, -313.44, -69.17),
  rect(-476, -164, -343, -155),
  rect(-379, -210, -336, -165),
  rect(-471, -210, -372, -164),
  rect(-474, -157, -418, 35),
  rect(-422, -164, -343, -75),
  rect(-423, -83, -412, 27),
  rect(-403, -118, -321, -77),
  rect(-324, -95, -291, -77),
  rect(-318, -19, -283, 106),
  rect(-363, 103, -317, 111),
  rect(52, 72, 103, 121),
  rect(81, -317, 121, -269),
  rect(73, -290, 91, -238),
  rect(-26, -138, 21, -115),
  rect(-268, -95, -243, -86),
  rect(-223, -100, -208, -81),
  rect(-266, -179, -206, -165),
  rect(-209, -182, -129, -171),
  rect(-203, -151, -131, -132),
  rect(60, -247, 80, -215),
  rect(75, -241, 117, -212),
);
asphalt.push(...campus.grounds.filter((g) => g.kind === 'parking').map((g) => g.p));
const lakes = campus.lakes.map((l) => [l.p]);
const plot = clip.difference([campus.boundary], ...lakes);
let lawn = plot;
function allocate(shapes) {
  const space = tidy(united(shapes));
  const result = clip.intersection(lawn, space);
  lawn = tidy(clip.difference(lawn, space));
  return result;
}
const roads = allocate(main);
const foot = allocate(paths);
const squares = allocate(terraces);
const parking = allocate(asphalt);
const streets = united(
  campus.streets
    .filter((s) => s.kind !== 'trunk')
    .flatMap((s) => stroke(s.p, s.kind === 'secondary' ? 6.4 : 4.1)),
);

const data = Object.fromEntries(
  Object.entries({ roads, foot, squares, parking, lawn, streets }).map(([k, v]) => [
    k,
    k === 'lawn' ? v : tidy(v),
  ]),
);
writeFileSync(new URL('../data/ground.json', import.meta.url), JSON.stringify(data) + '\n');
console.log(
  'Terrain',
  Object.entries(data)
    .map(([k, v]) => k + ' ' + v.length)
    .join(' · '),
);
