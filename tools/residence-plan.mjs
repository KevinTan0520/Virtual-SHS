// Local insets use the same polygons as the 3D ground and the campus plan.
import clip from 'polygon-clipping';
import { campus, rect } from '../src/geo.js';
import ground from '../data/ground.json' with { type: 'json' };
import { mappedBuilding } from '../src/residential-site.js';
import { writeFileSync } from 'node:fs';
const content = [
  '<svg xmlns="http://www.w3.org/2000/svg" width="1700" height="1000" viewBox="0 0 1700 1000" role="img" aria-labelledby="title desc"><title id="title">逸夫楼与宿舍区实拍方位</title><desc id="desc">左侧为逸夫楼，右侧为宿舍区域，数字对应九个实拍视角。两幅图的上方均朝百色路。</desc><style>text{font-family:"Microsoft YaHei","PingFang SC",sans-serif;fill:#1e403a} .label{font-weight:600;paint-order:stroke;stroke:#f8f6ed;stroke-width:5;stroke-linejoin:round}.number{fill:white;font-family:Arial;font-weight:700} .small{fill:#4b665d} .muted{fill:#60736f}</style><rect width="1700" height="1000" fill="#fbfaf6"/>',
];
function add(s) {
  content.push(s);
}
function text(x, y, txt, size = 25, cls = '', anchor = 'start', props = '') {
  add(
    '<text x="' +
      x +
      '" y="' +
      y +
      '" text-anchor="' +
      anchor +
      '" class="' +
      cls +
      '" font-size="' +
      size +
      '" ' +
      props +
      '>' +
      txt +
      '</text>',
  );
}
text(52, 73, '实拍方位', 47, '', 'start', 'font-weight="bold"');
text(298, 69, '逸夫楼与念慈湖北侧宿舍区', 29, 'small');
text(1644, 68, '图上方朝百色路　 /　两图比例不同', 22, 'small', 'end');
add('<path d="M52 106H1648" stroke="#33655d" stroke-width="3"/>');
text(55, 164, '逸夫楼', 32, '', 'start', 'font-weight="bold"');
text(770, 164, '西门、北面圆顶与东南弧窗', 23, 'small', 'end');
text(815, 164, '学生宿舍与湖畔短楼', 32, '', 'start', 'font-weight="bold"');
text(1643, 164, '内院、北排、两处入口、阳台与附楼', 23, 'small', 'end');
const chosen = [
  -16439316, 1202230007, 1202230008, 1202230009, 1202230010, 1202284679, 1206310583, 960668927, 960668928,
  377203968, 377203969,
];
function area(key, x, y, width, height, x0, z0, s, labels, marks) {
  const pt = ([a, b]) => [(x + (a - x0) * s).toFixed(1) * 1, (y + (b - z0) * s).toFixed(1) * 1];
  const path = (p) =>
    'M' +
    p
      .map(pt)
      .map((v) => v.join(' '))
      .join('L');
  add(
    '<defs><clipPath id="' +
      key +
      '"><rect x="' +
      x +
      '" y="' +
      y +
      '" width="' +
      width +
      '" height="' +
      height +
      '"/></clipPath></defs><g clip-path="url(#' +
      key +
      ')"><rect x="' +
      x +
      '" y="' +
      y +
      '" width="' +
      width +
      '" height="' +
      height +
      '" fill="#e8eee0"/>',
  );
  const near = (p) =>
    p.some(([a, b]) => a > x0 - 13 && a < x0 + width / s + 13 && b > z0 - 14 && b < z0 + height / s + 14);
  const frame = [rect(x0, z0, x0 + width / s, z0 + height / s)];
  for (const [layer, color] of Object.entries({
    squares: '#f4ebdb',
    parking: '#d4d8cf',
    foot: '#fffdf7',
    roads: '#fffdf7',
  })) {
    for (const rings of clip.intersection(ground[layer], frame)) {
      add(
        '<path d="' +
          rings.map((p) => path(p) + 'Z').join('') +
          '" fill-rule="evenodd" fill="' +
          color +
          '"/>',
      );
    }
  }
  for (const b of campus.lakes)
    if (near(b.p)) add('<path d="' + path(b.p) + 'Z" fill="#abd2d3" stroke="#699995" stroke-width="2"/>');
  for (const b of campus.buildings.map(mappedBuilding).filter((b) => near(b.p))) {
    const sel = chosen.includes(b.id);
    add(
      '<path d="' +
        [b.p, ...(b.holes ?? [])].map((p) => path(p) + 'Z').join('') +
        '" fill-rule="evenodd" fill="' +
        (sel ? '#e4c49b' : '#d7dad2') +
        '" stroke="' +
        (sel ? '#906b41' : '#a1ab9e') +
        '" stroke-linejoin="round" stroke-width="' +
        (sel ? 2.65 : 1.7) +
        '"/>',
    );
  }
  for (const [u, v, label, font = 22, rot = 0, sel = true] of labels) {
    let [a, b] = pt([u, v]);
    add('<g transform="translate(' + a + ' ' + b + ') rotate(' + rot + ')">');
    text(0, 0.36 * font, label, font, sel ? 'label' : 'muted', 'middle');
    add('</g>');
  }
  for (const [id, u, v, xx, zz] of marks) {
    let [a, b] = pt([u, v]),
      [c, d] = pt([xx, zz]);
    const len = Math.hypot(c - a, d - b),
      angle = (Math.atan2(d - b, c - a) * 180) / Math.PI;
    add(
      '<g transform="translate(' +
        a +
        ' ' +
        b +
        ') rotate(' +
        angle.toFixed(1) +
        ')"><path d="M14 0H' +
        (len - 10).toFixed(1) +
        '" stroke="#a63e28" stroke-width="5.7"/><path d="M' +
        len.toFixed(1) +
        ' 0l-18 10v-20Z" fill="#a63e28"/></g>',
    );
    add('<circle cx="' + a + '" cy="' + b + '" r="18.5" stroke="#fffefb" stroke-width="3" fill="#a63e28"/>');
    text(a, b + 7.6, id, 22, 'number', 'middle');
  }
  add('</g>');
}
area(
  'east',
  52,
  195,
  717,
  654,
  54.4,
  -9.54,
  6.42,
  [
    [67.8, 53, '先棉堂', 24, -90, false],
    [101.1, -4, '办公楼', 21, 0, false],
    [124.2, 61.6, '逸夫楼', 28],
    [122.2, 49.03, '天井', 20, 0, false],
    [105.26, 29.5, '圆顶', 20],
    [84.52, 4.96, '花园', 20, 0, false],
    [80.16, 87.88, '先棉堂辅楼', 18, 0, false],
  ],
  [
    [1, 74.46, 22.8, 93.12, 32.9],
    [2, 94.55, 9.33, 102.4, 20.67],
    [3, 157.51, 63.01, 149.18, 54.72],
  ],
);
area(
  'north',
  811,
  195,
  837,
  654,
  -273.65,
  -199.74,
  4.66,
  [
    [-159.48, -177.96, '1B'],
    [-194.27, -175.82, '1C'],
    [-138.87, -156.34, '1A'],
    [-162.039, -139.42, '1D'],
    [-220.42, -172.7, '2 号楼', 20],
    [-243.18, -114.41, '3 号楼', 21, -12],
    [-170.8, -155.82, '活动室', 18],
    [-251, -165.25, '附楼', 19],
    [-250.86, -82.1, '西栋', 18],
    [-222.63, -90.1, '东栋', 18],
    [-160.2, -104.3, '游泳馆', 23, 0, false],
    [-107.3, -173.5, '食堂', 21, 0, false],
    [-192.31, -64.319, '念慈湖', 21, 0, false],
  ],
  [
    [4, -165.38, -165.6, -149.03, -171.37],
    [5, -209, -158, -207.51, -170.35],
    [6, -183.25, -125.26, -176.1, -131.83],
    [7, -237.56, -100.61, -227.82, -111.3],
    [8, -236.1, -74, -222.08, -84.25],
    [9, -235.31, -156.49, -243.74, -164.23],
  ],
);
text(54, 902, '编号沿用原补拍方位图，箭头指向实拍立面。打开漫游，按 G 搜索「方位」和数字即可查看。', 25);
text(54, 954, '图中机位为示意。楼翼代号沿用底图，湖边两栋短楼的现用编号待核。', 21, 'small');
text(1647, 954, '地图 © OpenStreetMap contributors  ·  ODbL 1.0', 20, 'small', 'end');
add('</svg>');
writeFileSync(new URL('../docs/residence-angles.svg', import.meta.url), content.join('\n'));
