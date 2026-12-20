import { campus, bounds } from './geo.js';
import { C, stone } from './materials.js';
import { block, hip, canopy, roofDeck } from './architecture.js';
import { dining, diningAccess } from './dining.js';
import { longmen, longmenAccess } from './longmen.js';
import { office } from './office.js';
import { engineering } from './engineering.js';
import { xianmian } from './xianmian.js';
import { zhongxing } from './zhongxing.js';
import { nianci } from './nianci.js';
import { zhentao } from './zhentao.js';
import { lawson } from './lawson.js';
import { gym } from './gym.js';
import { sportsLink } from './sports-link.js';
import { westWing } from './west.js';
import { westTerrace } from './west-terrace.js';
import { westGallery } from './west-gallery.js';
import { badminton, badmintonAccess, tennis } from './west-sports.js';
import { natatorium } from './natatorium.js';
import { primary } from './primary.js';
import { hall } from './heritage.js';
import { media } from './culture.js';
import { art } from './art.js';
import { music } from './music.js';
import { yifu } from './modern.js';

// Entrances and open colonnades define their own walking surfaces while drawing.
const withAccess = new Map([
  [368388947, gym],
  [368388944, tennis],
  [368388942, natatorium],
  [377203973, primary],
  [960668929, hall],
  [1019979774, media],
  [960668930, music],
  [960668933, art],
  [960668935, zhentao],
  [368379409, nianci],
  [-16439649, zhongxing],
  [368378799, xianmian],
  [368388940, office],
  [960668931, engineering],
]);
const bespoke = new Map([
  [368388943, dining],
  [368378798, longmen],
  [-16439316, yifu],
  [1284115123, badminton],
  ...[4, 5, 6, 7, 8].map((n) => [1284115120 + n, westWing]),
]);
const dormitories = new Set([960668927, 960668928, 1202230007, 1202230008, 1202230009, 1202230010]);
const names = {
  368378798: '龙门楼',
  368379409: '念慈楼',
  368388940: '办公楼',
  368388942: '游泳馆与乒乓馆',
  368388947: '体育馆',
  960668935: '甄陶楼',
  377203973: '小学楼',
  1028295609: '校内罗森',
  1202284679: '宿舍区附楼',
  1206310583: '宿舍区活动室',
  1215348067: '泳馆西附楼',
  1216753791: '北侧附楼',
  1220514054: '北门附楼一',
  1220514055: '北门附楼二',
  1220514056: '北门附楼三',
  1220514058: '东侧附楼',
  1276448417: '车棚',
  1284115122: '体育连廊',
  1324963595: '游泳池看台',
  1342439023: '北区平房',
  [-16439316]: '逸夫楼',
  [-16439649]: '中兴楼',
};
export function nameFor(d) {
  return names[d.id] || (dormitories.has(d.id) && d.name.length === 2 ? '学生宿舍 ' + d.name : d.name);
}
function ancillary(g, d) {
  const b = bounds(d.p);
  if (dormitories.has(d.id)) {
    block(g, d, { style: 'dorm', floors: 4, h: 13.26, deck: 0xa7a498, doorSide: 's', top: false });
    block(g, d, {
      style: 'modern',
      floors: 1,
      h: 3.53,
      base: 13.27,
      wall: 0x9f4641,
      deck: 0x85867e,
      doorSide: null,
    });
    if (d.id === 1202230010) roofDeck(g, -170, -139, 9.51, 1.97, 16.9, 0, 4);
    return;
  }
  switch (d.id) {
    case 368378801:
      block(g, d, { style: 'modern', floors: 2, h: 8.74, doorSide: 'w', wall: stone(0xdcdacf) });
      g.box(C.cream, 89.68, 8.74, 100.27, 20.08, 3.91, 28.43);
      g.box(0x868880, 89.68, 12.64, 100.27, 20.44, 0.29, 28.93);
      g.frame(53, 112.87, Math.PI / 2, () => canopy(g, 0, 0.15, 11.27, 2.26, 3.74));
      break;
    case 1197653047:
      block(g, d, { floors: 2, h: 7.76, style: 'stucco', top: false });
      hip(g, b.x, b.z - 2.51, 19.8, 12.96, 7.77, 2.57);
      break;
    case 960668932:
      block(g, d, { floors: 2, h: 8.71, style: 'stucco', top: false, roofExtras: false });
      hip(g, -36.83, -236.01, 43.45, 20.31, 8.76, 3.63);
      hip(g, -17.67, -241.64, 14.96, 18.16, 8.76, 3.12);
      break;
    case 1019979777:
      block(g, d, { floors: 3, h: 11.32, style: 'stucco', top: false, doorSide: 'e' });
      hip(g, b.x, b.z, 16.2, 66.79, 11.35, 3.67);
      break;
    case 377203968:
    case 377203969:
      block(g, d, { floors: 3, style: 'stucco', doorSide: 's', top: false });
      hip(g, b.x, b.z, 14.61, 11.84, 11.45, 2.79);
      break;
    case 377203970:
    case 1284115121:
      block(g, d, { floors: 5, style: 'school', h: 17.6, doorSide: 's', roofExtras: true });
      break;
    case 1324963595:
      for (let i = 0; i < 7; i++)
        g.box(i % 2 ? 0x729aa3 : 0x8badae, -315.52 + i, 0, 37.43, 0.97, 0.48 + i * 0.33, 29.24);
      g.box(0xe1e5df, -311.73, 4.61, 37.27, 8.42, 0.29, 31.29);
      for (let j = 0; j < 6; j++) g.box(C.grey, -308.2, 0, 22.78 + 5.7 * j, 0.21, 4.63, 0.21);
      break;
    case 1276448417:
      g.prism(C.grey, d.p, 2.72, 0.26);
      d.p.forEach(([x, z]) => g.post(C.ash, x, 0.04, z, 0.095, 2.68, 6));
      break;
    case 1378670440:
      block(g, d, { style: 'modern', floors: 1, h: 3.77, doorSide: 'e' });
      hip(g, b.x, b.z, 16.19, 14.71, 4.13, 2.95, 0x656760);
      break;
    default:
      block(g, d, { style: 'service', floors: d.levels ?? (b.w > 15 && b.d > 9 ? 2 : 1), doorSide: 's' });
  }
}

export function buildings(model) {
  for (const d of campus.buildings) {
    if (d.id === 1207987637) continue; // Lake pavilion is built with the bridge.
    const name = nameFor(d);
    if (withAccess.has(d.id)) {
      const start = model.obstacles.length,
        firstStep = model.floors.length;
      model.add(String(d.id), name, 'buildings', (g) => withAccess.get(d.id)(g, d, model), {
        sourceId: d.id,
      });
      // Keep the campus-wide planting seed tied to the survey, then trim
      // trees at the actual porticos after sampling.
      for (let i = start; i < model.obstacles.length; i++) model.obstacles[i].footprint = d;
      for (let i = firstStep; i < model.floors.length; i++) model.floors[i].footprint = d;
      continue;
    }
    if (d.id === 1028295609 || d.id === 1284115122) {
      const draw = d.id === 1028295609 ? lawson : sportsLink;
      model.add(String(d.id), name, 'buildings', (g) => draw(g, model), { sourceId: d.id });
      continue;
    }
    model.add(String(d.id), name, 'buildings', (g) => (bespoke.get(d.id) ?? ancillary)(g, d), {
      sourceId: d.id,
    });
    if ([1276448417].includes(d.id)) continue;
    if (d.id === 368388943) diningAccess(model);
    else if (d.id === 1284115123) badmintonAccess(model);
    else if (d.id === 368378798) longmenAccess(model);
    else model.solid(d.p, d.holes);
  }
  model.add('west-gallery', '西楼玻璃连廊与折梯', 'buildings', westGallery);
  model.add('west-deck', '西楼架空平台与花池', 'buildings', (g) => westTerrace(g, model));
}
