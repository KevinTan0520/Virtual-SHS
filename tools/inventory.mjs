import { writeFileSync } from 'node:fs';
import { campus, area, bounds } from '../src/geo.js';
import { createCampus } from '../src/scene.js';
import { nameFor } from '../src/buildings.js';

const model = createCampus();
const custom = {
  368378798: '阶梯女儿墙、通高门廊和屋顶旗杆',
  368378799: '朝西的三段式立面、山花和正门',
  368378801: '按轮廓分为裙房与较高厅体',
  368379409: '弧形玻璃塔和阅览室半圆转角',
  368388940: '红砖、浅色壁柱、中央门楼和坡顶',
  368388942: '浅色长墙、竖窗和圆角楼梯间',
  368388943: '浅黄墙面、两层格窗、南侧分叉楼梯、折角平台和连续扶墙',
  1028295609: '南门东侧便利店，门前分列蓝色阳伞桌，桌数与间距估算',
  368388944: '浅拱金属屋盖、上下两道横窗与白色格栅门头',
  368388947: '深色矩形高馆，弧形侧翼、凹入口、场边显示屏和东侧长窗',
  377203973: '按球场方向可见的浅色立面、赭色竖条及高低屋面估算',
  1284115122: '架空通道、采光顶、双向外梯与连续玻璃端栏，平台进深估算',
  960668929: '坡顶和舞台高区据航拍，正面细节待核',
  960668931: '浅黄色墙、三层、长坡屋面',
  960668933: '红瓦和屋顶老虎窗',
  960668935: '主体高 18.35 米，另计屋面构筑物',
  1207987637: '九曲桥接入西侧两柱之间，亭顶形制与标高为估算',
  1284115123: '朝向弯道的通长窗带、屋顶草坪与北侧顶棚，东立面外梯设休息平台',
  1284115124: '北翼。篮球场一侧有竖向玻璃窄窗、下层门廊和顶层悬挑',
  1284115125: '北侧转角，玻璃折梯向东错开，临平台开五格竖窗',
  1284115126: '中间横翼，设退台、悬挑白框及临跑道的玻璃廊',
  1284115127: '南侧横翼，临跑道的双层挑廊与阶梯形窗带相接',
  1284115128: '南端低翼，侧墙窄窗和端部阳台。层数按近景估计',
  [-16439316]: '弧形角楼和天文圆顶，翻修后待核',
  [-16439649]: '临湖三层立面，后部四层，围合内院',
};
const rows = campus.buildings.map((d) => {
  const { x, z } = bounds(d.p);
  const item = model.parts.find((o) => o.sourceId === d.id);
  const peak = item?.p.reduce((s, q, i) => (i % 3 === 1 ? Math.max(s, q) : s), 0);
  const footprint = Math.abs(area(d.p)) - (d.holes || []).reduce((s, h) => s + Math.abs(area(h)), 0);
  const id = d.id < 0 ? 'relation/' + -d.id : 'way/' + d.id;
  const ref = '[' + d.id + '](https://www.openstreetmap.org/' + id + ')';
  const note = item?.edited
    ? '使用 Blender 回写几何'
    : (custom[d.id] ??
      (/学生宿舍/.test(nameFor(d))
        ? '层数与开敞走廊按同组建筑估算'
        : '轮廓来自底图，高度与立面待核'));
  return {
    x,
    z,
    str:
      '| ' +
      [
        nameFor(d),
        ref,
        Math.round(x) + '，' + Math.round(z),
        Math.round(footprint),
        peak ? peak.toFixed(1) : '合并',
        note,
      ].join(' | ') +
      ' |',
  };
});
rows.sort((a, b) => b.x - a.x);
const intro = `# 建筑校核表

表中列出地图数据里的 ${rows.length} 个建筑轮廓，按图面从东往西排列。相连楼翼、附楼和亭子分别统计。负编号对应 OSM 关系。没有正式名称的体块采用方位或用途简称。

位置为底图轮廓外接矩形的中心。X 向图右，Z 向图下，单位为米。投影面积按底图多边形扣除内院计算。最高点取自当前三维网格，包含旗杆、设备、屋脊和圆顶，不能用作实测楼高。复原依据见[资料说明](sources.md)。

| 单体 | 地图编号 | X，Z | 投影面积（㎡） | 模型最高点（米） | 外形说明 |
| --- | --- | ---: | ---: | ---: | --- |
`;
writeFileSync(
  new URL('../docs/buildings.md', import.meta.url),
  intro + rows.map((r) => r.str).join('\n') + '\n',
);
