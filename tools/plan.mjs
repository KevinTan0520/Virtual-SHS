// Offline polygon operations. All maps, exported meshes and planting
// masks use this one partition. No overlapping apron or edging meshes.
import { writeFileSync } from 'node:fs';
import clip from 'polygon-clipping';
import { campus, circle } from '../src/geo.js';
import { mappedBuilding } from '../src/residential-site.js';
import { trackOutline } from '../src/sports.js';
import { flowerCentre } from '../src/paving.js';
import { paving } from './roads.mjs';
import { alignEdges, border, normalize, ribbon, unite } from './paving-geometry.mjs';

const { roads, foot, squares, parking, court } = paving();
const lakes = campus.lakes.map((l) => [l.p]);
// A survey line may end just behind the facade or fence. Use the actual
// facade, including Yifu's semicircle, as the end stop for those approaches.
const limits = clip.union(
  [trackOutline()],
  ...campus.buildings.map(mappedBuilding).map(({ p, holes = [] }) => [p, ...holes]),
  ...campus.grounds
    .filter((d) => ['basketball', 'soccer', 'tennis', 'swimming_pool'].includes(d.kind))
    .map((d) => [d.p]),
);
const outside = (shapes) => clip.difference(unite(shapes), limits);
let lawn = clip.difference([campus.boundary], ...lakes);
function allocate(space) {
  const result = normalize(clip.intersection(lawn, space));
  lawn = normalize(clip.difference(lawn, space));
  return result;
}
// Hardstanding and main lanes terminate at each other. Stone forecourts
// absorb the smaller paths leading to individual doors and stairs.
const data = {};
data.court = allocate(unite(court));
data.roads = allocate(clip.difference(outside(roads), [circle(...flowerCentre, 7, 78)]));
data.parking = allocate(outside(parking));
data.squares = allocate(unite(squares));
data.foot = allocate(outside(foot));
data.curbs = allocate(border(lawn, campus, 0.145));
data.lawn = lawn;
alignEdges(data);
data.streets = unite(
  campus.streets
    .filter((s) => s.kind !== 'trunk')
    .flatMap((s) => ribbon(s.p, s.kind === 'secondary' ? 12.8 : 8.2)),
);

writeFileSync(new URL('../data/ground.json', import.meta.url), JSON.stringify(data) + '\n');
console.log(
  'Terrain',
  Object.entries(data)
    .map(([k, v]) => k + ' ' + v.length)
    .join(' · '),
);
