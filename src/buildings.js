import { campus, rect, bounds } from './geo.js';
import { C, stone, glass } from './materials.js';
import { block, windowBay, inscription, hip, canopy, stairs, roofDeck, door } from './architecture.js';
import * as H from './heritage.js';
import * as N from './modern.js';

const bespoke = new Map([
  [368378798, H.longmen],
  [368378799, H.xianmian],
  [-16439649, H.zhongxing],
  [368388940, H.office],
  [960668929, H.hall],
  [960668931, H.engineering],
  [960668935, N.zhentao],
  [368379409, N.nianci],
  [-16439316, N.yifu],
  [368388947, N.gym],
  [368388944, N.tennis],
  [1284115123, N.badminton],
  ...[4, 5, 6, 7, 8].map((n) => [1284115120 + n, N.westWing]),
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
  1028295609: '南门服务楼',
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
    case 368388942:
      block(g, d, { style: 'sport', floors: 2, h: 12.16, wall: stone(0xf0d8a8), doorSide: 'e', pitch: 6.34 });
      g.post(C.cream, -182.05, 0, -90.61, 5, 13.85, 28);
      g.frame(-182.05, -86.08, 0, () =>
        windowBay(g, 0, 0.88, 0.52, 3.2, 12.45, { glass: C.deep, frame: C.dark }),
      );
      g.box(0x94a8ac, -161.78, 12.15, -102.57, 34.5, 0.47, 6.4);
      for (let i = 0; i <= 14; i++) g.box(0xe4e2cf, -179 + i * 2.45, 12.6, -102.57, 0.095, 0.112, 6.37);
      break;
    case 368388943:
      block(g, d, { floors: 2, h: 8.22, style: 'school', roofExtras: true, doorSide: 'e' });
      g.post(C.cream, -100.15, 0, -165.5, 6.46, 8.67, 24);
      g.post(C.grey, -100.15, 8.67, -165.5, 6.82, 0.35, 24);
      g.frame(-100.15, -159.04, 0, () => {
        door(g, 0, 0.33, 0.02, 4.54, 3.04);
        stairs(g, 0, 0.21, 0.05, 5.43, 0.28, 2);
      });
      hip(g, -100.22, -197, 31.91, 28.89, 8.65, 4.76);
      break;
    case 960668933:
      block(g, d, { style: 'stucco', floors: 1, h: 4.86, doorSide: 's', top: false });
      g.frame(36.08, -235.13, 0.024, () => {
        hip(g, 0, 0, 51.4, 18.85, 4.86, 4.88);
        for (const x of [-17, -9, 2, 13, 21]) {
          g.box(C.cream, x, 5, 4.58, 4.72, 2.66, 3.43);
          windowBay(g, x, 5.79, 6.31, 3.06, 1.52, { glass: C.teal, frame: C.cream, bars: 3 });
          hip(g, x, 5.03, 5.44, 4.16, 7.62, 0.84);
        }
        g.box(C.terra, 1.17, 0.08, 9.47, 7.98, 4.4, 1.3);
        door(g, 1.17, 0.35, 10.15, 3.51, 3.42, C.bronze);
        hip(g, 1.17, 10.03, 9.19, 3.3, 4.34, 1.18);
        inscription(g, '美术中心', 1.17, 4.04, 10.24, 0.47, false, C.gold);
      });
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
    case 960668930:
      block(g, d, {
        floors: 4,
        h: 20.6,
        style: 'sport',
        wall: stone(0xdcd9c4),
        pitch: 5.49,
        doorSide: 'n',
        roofExtras: true,
      });
      g.box(0x858993, -3.71, 20.95, -130.45, 42.21, 0.57, 12.57);
      break;
    case 1019979774:
      block(g, d, { floors: 3, h: 14.2, style: 'school', doorSide: 'w' });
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
    case 377203973:
      block(g, d, { floors: 4, style: 'modern', doorSide: 'w', roofExtras: true });
      break;
    case 1284115122:
      g.prism(0xe4dfc5, d.p, 0, 6.43, [], 0x777e7e);
      g.frame(-322, -79.2, 0.016, () => {
        windowBay(g, 0, 0.43, 0.2, 46.5, 4.94, { bars: 24, glass: C.teal });
        canopy(g, 0, 0.2, 46.74, 1.74, 5.68);
      });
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
    model.add(String(d.id), name, 'buildings', (g) => (bespoke.get(d.id) ?? ancillary)(g, d), {
      sourceId: d.id,
    });
    if ([1276448417].includes(d.id)) continue;
    if (d.id === 368378798) {
      model.solid([
        [-33.1, -10.84],
        [33.52, -9.56],
        [33.02, 10.27],
        [23.86, 10.1],
        [23.8, 7.51],
        [-24, 6.6],
        [-24, 9.18],
        [-33.34, 9],
      ]);
      for (const [x, w] of [
        [-7.06, 1.58],
        [-2.72, 1.34],
        [2.32, 1.34],
        [6.66, 1.58],
      ])
        model.solid(rect(x - w / 2, 7, x + w / 2, 11.02));
      model.solid(rect(-7.77, 6, 7.77, 8.03));
      model.floors.push({ p: rect(-7.83, 7, 7.83, 12.52), y: 0.64, ramp: [1, 12.52, 10.94] });
    } else model.solid(d.p, d.holes);
  }
  model.add('west-gallery', '西楼连廊与架空平台', 'buildings', N.westGallery);
  model.floors.push(
    { p: rect(-423.66, -126.6, -408.64, 15.9), y: 4.16 },
    { p: rect(-413.17, -128.12, -350.59, -113.79), y: 4.16 },
    { p: rect(-405.72, -114.04, -398.25, -106.27), y: 4.16, ramp: [1, -106.31, -114] },
  );
}
