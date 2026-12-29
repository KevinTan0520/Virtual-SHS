import { mkdirSync, writeFileSync } from 'node:fs';
import { campus, rect } from '../src/geo.js';
import { ground } from '../src/terrain.js';
import { pavilionFloor, slab } from '../src/lake-bridge.js';
import { apron } from '../src/yifu-plan.js';
import { approaches, mappedBuilding } from '../src/residential-site.js';
import { createCampus } from '../src/scene.js';
import { nameFor } from '../src/buildings.js';
import { umbrellaPoints } from '../src/lawson.js';
import { mapFutsal } from '../src/futsal.js';
import {
  podium,
  lightwells,
  linkOutline,
  roofLawn,
  roofCanopy,
  roofPlanting,
  roofOutline,
  stairFootprints,
} from '../src/west-plan.js';

const out = new URL('../docs/', import.meta.url);
mkdirSync(out, { recursive: true });
const svg = [];
const draw = (s) => svg.push(s);
const round = (f) => Math.round(f * 100) / 100;
const polygon = (p) => 'M' + p.map(([x, z]) => round(x) + ' ' + round(z)).join('L') + 'Z';
const shape = (p, c, stroke = 'none', lw = 0.5, holes = []) =>
  draw(
    '<path fill="' +
      c +
      '" stroke="' +
      stroke +
      '" stroke-width="' +
      lw +
      '" fill-rule="evenodd" d="' +
      [p, ...holes].map(polygon).join('') +
      '"/>',
  );
const route = (p, c, width) =>
  draw(
    '<path d="M' +
      p.map((a) => a.join(',')).join('L') +
      '" fill="none" stroke="' +
      c +
      '" stroke-width="' +
      width +
      '"/>',
  );
const label = (x, z, name, sz = 7.2, color = '#253d34', angle = 0) =>
  draw(
    '<text class="name" font-size="' +
      sz +
      '" transform="translate(' +
      x +
      ' ' +
      z +
      ') rotate(' +
      angle +
      ')" fill="' +
      color +
      '">' +
      name +
      '</text>',
  );
const dot = (x, z, r, color, alpha = 1) =>
  draw(
    '<circle cx="' +
      round(x) +
      '" cy="' +
      round(z) +
      '" r="' +
      round(r) +
      '" fill="' +
      color +
      '" fill-opacity="' +
      alpha +
      '"/>',
  );
const school = '#dcaf83',
  historic = '#bf7960',
  housing = '#c7bf9e',
  parks = '#d3e2b9',
  water = '#72b5b3',
  sport = '#79ae9e';
draw(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1880 1480" width="1880" height="1480" role="img">
<title>上海中学 · 徐汇校区总平面图</title>
<desc>龙门楼位于东区中轴，西侧是中兴湖。念慈湖连接中部和西区田径场。非官方外观模型的平面投影。</desc>
<style>
text{font-family:'Microsoft YaHei','Noto Sans SC',sans-serif}
.name{text-anchor:middle;dominant-baseline:central;paint-order:stroke;stroke:#fffff4;stroke-width:1.34;stroke-linejoin:round;font-weight:550}
.english{font-family:Arial,sans-serif;letter-spacing:3.5px}
</style>
<defs>
<clipPath id="sheet"><rect x="64" y="157" width="1752" height="1196" rx="8"/></clipPath>
<pattern id="grid" width="125" height="125" patternUnits="userSpaceOnUse" x="89" y="101"><path d="M125 0H0V125" fill="none" stroke="#758b7b" stroke-opacity=".15" stroke-width="1.5"/></pattern>
<clipPath id="plot"><path d="${polygon(campus.boundary)}"/></clipPath>
</defs>
<rect width="1880" height="1480" fill="#fbfaf5"/>
<g transform="translate(66 43)">
<rect width="75" height="75" rx="13" fill="#174b40"/>
<g transform="scale(1.56)" stroke="#f6e5b9" stroke-width="1.55" stroke-linejoin="round" fill="none">
  <path d="M6 36h36M8 34V18h8v-3h4v-3h2V9h4v3h2v3h4v3h8v16M16 34V22h16v12m-11 0V22m6 12V22m-3-8v5M11.9 21v3m0 2v3m0 2v3m24.2-13v3m0 2v3m0 2v3M19 17v3m10-3v3M12 39h24"/>
</g></g>
<text x="164" y="79" fill="#153f38" font-size="42" font-weight="700" letter-spacing="3">上海中学</text>
<path d="M377 45v39" stroke="#99aa9d" stroke-width="2"/>
<text x="409" y="78" font-size="31" letter-spacing="4" fill="#38574b">徐汇校区总平面图</text>
<text x="166" y="115" font-size="15.6" class="english" fill="#58756e">SHANGHAI HIGH SCHOOL   /   XUHUI CAMPUS</text>
<text x="1812" y="71" text-anchor="end" font-size="22" font-weight="600" fill="#27594f">校园外观模型</text>
<text x="1812" y="111" text-anchor="end" font-size="16.5" class="english" fill="#657d76">2026.12</text>
<g clip-path="url(#sheet)">
<rect x="64" y="157" width="1752" height="1196" fill="#eef0e8"/>
<g transform="translate(1339 976) scale(2.5)" stroke-linejoin="round">`);
draw('<g id="context">');
for (const b of campus.blocks) shape(b.p, '#e4e8df');
for (const [p, ...holes] of ground.streets) shape(p, '#fffef7', '#d6dcd3', 0.41, holes);
draw('</g>');
shape(campus.boundary, parks, '#79957d', 1.43);
draw('<g id="paving" clip-path="url(#plot)">');
for (const [k, c] of Object.entries({
  squares: '#f2ebda',
  parking: '#dfded2',
  roads: '#fffaf0',
  foot: '#fffdf7',
})) {
  for (const [p, ...holes] of ground[k]) shape(p, c, 'none', 0.46, holes);
}
draw('</g><g id="planting" clip-path="url(#plot)">');
for (const t of createCampus().trees) {
  const c = t.type === 'redwood' ? '#6a9984' : t.type === 'cherry' ? '#cb9081' : '#73a072';
  dot(t.x, t.z, t.r * 0.96, c, 0.41);
  dot(t.x + 0.42, t.z - 0.42, t.r * 0.58, c, 0.29);
}
draw('</g><g id="hydrography">');
for (const feature of campus.lakes) shape(feature.p, water, '#428b88', 0.63);
shape(slab, '#faf0d8', '#8f8666', 0.45);
shape(pavilionFloor, '#faf0d8', '#8f8666', 0.45);
draw('</g><g id="grounds">');
for (const { id, p, kind } of campus.grounds) {
  if (p.length < 3 || id === 1328400967) continue;
  if (kind === 'tennis' || kind === 'basketball' || kind === 'swimming_pool' || kind === 'soccer')
    shape(p, kind === 'swimming_pool' ? water : kind === 'soccer' ? '#90bb7d' : sport, '#fffef0', 0.64);
}
draw('<g id="eastpitch"><title>东区球场 · 两片五人制足球场</title>');
mapFutsal((p) => route(p.map(([x, z]) => [round(x), round(z)]), '#fffef0', 0.54));
draw('</g>');
for (let j = 0; j < 8; j++)
  route(
    [
      [-304.9 + 2.53 * j, 33.4],
      [-306.45 + 2.52 * j, 77.64],
    ],
    '#cde3da',
    0.36,
  );
for (let j = 0; j < 4; j++)
  for (let s = 0; s < 2; s++) {
    const x = -342.8 + j * 18.5,
      z = -157.12 + s * 31;
    shape(rect(x, z, x + 15, z + 28), 'none', '#eff2d9', 0.42);
    route(
      [
        [x, z + 14],
        [x + 15, z + 14],
      ],
      '#eff2d9',
      0.37,
    );
  }
for (let j = 0; j < 5; j++) {
  const x = -456.81 + j * 14.98;
  shape(rect(x, -198.11, x + 10.97, -174.34), 'none', '#eff2d9', 0.44);
  route(
    [
      [x, -186.2],
      [x + 10.97, -186.2],
    ],
    '#eff2d9',
    0.38,
  );
}
draw(`<rect x="-409.5" y="-71.5" width="93" height="177" rx="46.5" fill="#bd6a4e"/>
<rect x="-399.7" y="-61.7" width="73.4" height="157.4" rx="36.7" fill="#91b676"/>
<g stroke="#f7f4d9" fill="none" stroke-width=".53"><rect x="-397" y="-30" width="68" height="94"/><path d="M-397 17h68"/><circle cx="-363" cy="17" r="9.15"/><path d="M-383-30v16h40v-16M-383 64V48h40v16"/></g>`);
for (let i = 0; i < 8; i++)
  draw(
    `<rect x="${-409.5 + i * 1.22}" y="${-71.5 + i * 1.22}" width="${93 - 2.44 * i}" height="${177 - 2.44 * i}" rx="${46.5 - i * 1.22}" fill="none" stroke="#f8ebd8" stroke-width=".21"/>`,
  );
shape(podium, '#f0c473', '#c79144', 0.42, lightwells);
for (const p of stairFootprints) shape(p, '#f4e6cc', '#b1854b', 0.39);
dot(0, 56.7, 7.12, '#80a063');
dot(0, 56.7, 5.75, '#d8a644');
draw('</g><g id="buildings">');
shape(apron, '#f4e6cc');
for (const { p } of approaches) shape(p, '#f4e6cc');
for (const b of campus.buildings.map(mappedBuilding)) {
  const name = nameFor(b) || '附属建筑';
  const c = [368378798, 368378799, 368388940, 960668929, 960668931].includes(b.id)
    ? historic
    : /宿舍|公寓|附楼|食堂|平房|罗森|服务/.test(name)
      ? housing
      : school;
  draw('<g id="b' + b.id + '"><title>' + name + '</title>');
  if (b.id === 1284115122 || b.id === 1284115123) {
    if (b.id === 1284115122) shape(linkOutline, '#f0c473', '#c79144', 0.42);
    else {
      shape(roofOutline, '#d2d1c6', '#938972', 0.55);
      shape(roofLawn, '#96ae66');
      for (const p of roofPlanting) shape(p, '#66824c');
      shape(roofCanopy, '#fcfaf1', '#959995', 0.33);
    }
    draw('</g>');
    continue;
  }
  draw('<g transform="translate(1.17 1.3)" fill-opacity=".24">');
  shape(b.p, '#223a2e', 'none', 0, b.holes);
  draw('</g>');
  shape(b.p, c, '#806950', 0.56, b.holes);
  draw('</g>');
}
draw('</g><g id="captions">');
label(-407.38, -93.89, '西楼平台', 4.1, '#74501d', -90);
for (const [x, z, t] of [
  [0, 0, '龙门楼'],
  [-3, -82, '大礼堂'],
  [-89, 60, '中兴楼'],
  [-155, -49, '念慈楼'],
  [-163, -104, '室内游泳馆'],
  [-100, -185, '本部食堂'],
  [35, -235, '美术中心'],
  [108, -15, '办公楼'],
  [-307, -186, '网球中心'],
  [-295, -58, '体育馆'],
  [-371, -97, '羽毛球馆'],
  [123, 49, '逸夫楼'],
  [99, -194, '甄陶楼'],
])
  label(x, z, t);
for (const [x, z] of umbrellaPoints) dot(x, z, 1.52, '#2874b4');
label(22.4, 119.7, '校内罗森', 4.6);
shape(rect(-309.45, 6.33, -284.35, 30.59), '#77ad99');
for (const x of [-303, -290.82]) shape(rect(x - 4.5, 9.46, x + 4.5, 27.46), '#6099b2', '#eff2d9', 0.52);
label(-296.9, 18.46, '排球场', 5.33);
label(-3.68, -130.52, '音乐戏剧中心', 5.17);
label(-3.49, -118.44, '影视媒体中心', 5.13);
label(-324.5, -87.05, '体育连廊', 5.33, '#74501d');
for (const [x, z, t] of [
  [68, 57, '先棉堂'],
  [94, -87, '工程楼'],
  [-94, -89, '总务楼'],
  [-356, -191, '小学楼'],
  [-296, 56, '室外泳池'],
])
  label(x, z, t, 6.8, '#274239', -90);
label(-128.44, -91.21, '五人制足球场 × 2', 5.3, '#28533d', -90);
for (const [x, z, t] of [
  [-190, -149, '学生宿舍'],
  [-241, -116, '学生宿舍'],
  [-36, -236, '国际部第一食堂'],
  [84, 107, '先棉堂辅楼'],
  [-442, 46, '外教宿舍'],
  [-442, -149, '教师公寓'],
  [-389, -144, '西楼 A'],
  [-440, -116, '西楼 B'],
  [-440, -70, '西楼 C'],
  [-440, -25, '西楼 D'],
  [-441, 11, '西楼 E'],
])
  label(x, z, t, 5.9);
for (const [x, z, t] of [
  [-363, 18, '田径场'],
  [-307, -127, '篮球场'],
  [-421, -186, '室外网球场'],
  [-39, -176, '小树林'],
  [-90, -5, '大草坪'],
  [-207, -62, '念慈湖'],
  [-47, 57, '中兴湖'],
])
  label(x, z, t, 7.2, t.includes('湖') ? '#185655' : '#28533d');
for (const [x, z, u, v, t] of [
  [-1, -237, 0, -257, '校史陈列馆'],
  [-51, 77.4, -55, 104, '九曲桥'],
  [-36, 83, -27, 104, '中兴亭'],
  [-42, -93, -48, -82, '卧龙亭'],
]) {
  route(
    [
      [x, z],
      [u, v],
    ],
    '#5f715b',
    0.5,
  );
  dot(x, z, 1.3, '#31544b');
  label(u, v, t, 5.87);
}
for (const [x, z, u, v, t] of [
  [-1.6, 124.8, -1, 136, '南门 · 上中路 400 号'],
  [-364, 112, -363, 123, '上中路 100 号门'],
  [79.5, -313.6, 78, -321, '北门 · 百色路 989 号'],
  [141.3, -125, 152, -139, '东门'],
]) {
  dot(x, z, 3.22, '#fffbf4');
  dot(x, z, 2.32, '#bd6846');
  label(u, v, t, 7.22, '#813a26');
}
label(-205, 139, '上　中　路', 8.1, '#89958a', 3.1);
label(168, -61, '龙 川 北 路', 7.38, '#89958a', 81);
label(-208, 47, '上海小学', 8.6, '#929b92');
draw(`</g></g>
<rect x="64" y="157" width="1752" height="1196" fill="url(#grid)" pointer-events="none"/>
<g transform="translate(1724 240) rotate(16.85)">
  <circle r="52" fill="#fbfcf6" stroke="#c5cec3"/>
  <text x="0" y="-29" text-anchor="middle" font-weight="700" font-size="17" fill="#244d40">N</text>
  <path d="M0-22 12 17 0 10-12 17Z" fill="#af5137"/><path d="M0 31-12 17 0 10 12 17Z" fill="#23594c"/>
</g>
<g transform="translate(107 202)">
<rect width="754" height="92" rx="8" fill="#fbfaf5" stroke="#d7ddcf"/>
<text x="25" y="33" font-size="17" font-weight="650" fill="#2b5243">图例</text>`);
for (const [i, [c, t]] of [
  [historic, '中轴及老建筑'],
  [school, '其他建筑'],
  [housing, '生活及附属建筑'],
  [parks, '绿地'],
  [water, '水面'],
  [sport, '球场'],
].entries()) {
  const x = [25, 182, 307, 489, 574, 660][i];
  draw(
    `<rect x="${x}" y="53" width="21" height="16" rx="2" fill="${c}"/><text x="${x + 30}" y="67" fill="#4c5e51" font-size="16">${t}</text>`,
  );
}
draw(`</g></g>
<g fill="#486155" font-size="16">
<text x="66" y="1400" font-weight="600">校方导览图与公开地图校核 · 非官方模型</text>
<text x="66" y="1433">地图数据 © OpenStreetMap contributors · ODbL 1.0 · openstreetmap.org/copyright</text>
<text x="1815" y="1434" text-anchor="end">图上方沿校园纵轴，指北针指示真北</text>
</g>
<g transform="translate(1564 1393)" fill="#235145"><rect width="250" height="9" fill="#fbfaf5" stroke="#235145" stroke-width="1.4"/><path d="M0 0h62.5v9H0zm125 0h62.5v9H125z"/><g font-family="Arial" font-size="14.5" text-anchor="middle"><text x="0" y="-7">0</text><text x="62.5" y="-7">25</text><text x="125" y="-7">50</text><text x="250" y="-7">100 m</text></g></g>
</svg>`);
writeFileSync(new URL('campus-plan.svg', out), svg.join('\n') + '\n');
