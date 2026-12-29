import { campus, clamp, TAU, inside, within, rect } from './geo.js';
import { ground } from './terrain.js';
import { whole, axis, places, searchPlaces, byMesh } from './places.js';
import { aim } from './navigation.js';
import { icon, placeIcon } from './icons.js';
import { umbrellaPoints } from './lawson.js';
import { eastField, mapFutsal } from './futsal.js';
import { pavilionFloor, slab } from './lake-bridge.js';
import { apron } from './yifu-plan.js';
import { approaches, mappedBuilding } from './residential-site.js';
import {
  podium,
  lightwells,
  linkOutline,
  roofLawn,
  roofCanopy,
  roofPlanting,
  roofOutline,
  stairFootprints,
} from './west-plan.js';

const $ = (s) => document.querySelector(s);
const outlines = campus.buildings.map(mappedBuilding);
const colors = { 教学: '#205b4e', 文体: '#984f38', 园林: '#247073', 生活: '#676043', 校门: '#735533' };
const path = (ctx, p) => {
  ctx.moveTo(p[0][0], p[0][1]);
  for (let i = 1; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1]);
  ctx.closePath();
};
export function baseMap(ctx, trees, mini = false) {
  const fill = (p, c, holes = [], border = null, w = 1) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    path(ctx, p);
    holes.forEach((h) => path(ctx, h));
    ctx.fill('evenodd');
    if (border) {
      ctx.lineWidth = w;
      ctx.strokeStyle = border;
      ctx.stroke();
    }
  };
  const line = (p, color, width) => {
    ctx.beginPath();
    p.forEach(([x, z], i) => (i ? ctx.lineTo(x, z) : ctx.moveTo(x, z)));
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  };
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  for (const [p, ...h] of ground.streets) fill(p, '#f9faf5', h, '#dcdfd5', 1.3);
  for (const b of campus.blocks) fill(b.p, '#dfe3d9');
  fill(campus.boundary, '#c7ddac', [], '#8aa68a', mini ? 2.8 : 2.1);
  for (const [type, c] of Object.entries({
    parking: '#dcded1',
    squares: '#eae6d8',
    foot: '#fcfcf4',
    roads: '#fffbef',
  })) {
    for (const [p, ...holes] of ground[type]) fill(p, c, holes);
  }
  for (const t of trees) {
    ctx.fillStyle = t.h > 10 ? '#76a178a6' : '#8aaf7ab0';
    ctx.beginPath();
    ctx.arc(t.x, t.z, t.r * 1.12, 0, TAU);
    ctx.fill();
  }
  for (const l of campus.lakes) fill(l.p, '#73b9bc', [], '#5aa3a8', 1.27);
  fill(slab, '#fff8ea', [], '#a49c83', 0.52);
  fill(pavilionFloor, '#fff8ea');
  fill(rect(-309.45, 6.33, -284.35, 30.59), '#77ad99');
  for (const x of [-303, -290.82]) {
    fill(rect(x - 4.5, 9.46, x + 4.5, 27.46), '#6099b2', [], '#fdfbf3', 0.65);
    line(
      [
        [x - 5.2, 18.46],
        [x + 5.2, 18.46],
      ],
      '#fdfbf3',
      0.72,
    );
  }
  for (const { id, kind, p } of campus.grounds) {
    if (p.length < 3 || id === 1328400967) continue;
    if (['soccer', 'basketball', 'swimming_pool', 'tennis'].includes(kind)) {
      fill(
        p,
        kind === 'swimming_pool' ? '#58afb9' : kind === 'soccer' ? '#91b97a' : '#77ad99',
        [],
        '#fdfbf3',
        1.1,
      );
    }
    if (id === eastField.id) mapFutsal((points) => line(points, '#f9f5e3', mini ? 1.1 : 0.66));
  }
  ctx.beginPath();
  ctx.roundRect(-409, -67, 92, 168, 46);
  ctx.fillStyle = '#c96f53';
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(-399, -57, 72, 148, 36);
  ctx.fillStyle = '#8dba74';
  ctx.fill();
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = '#f9f5e3';
  ctx.strokeRect(-396, -30, 66, 93);
  ctx.beginPath();
  ctx.arc(-363, 16.5, 9.15, 0, TAU);
  ctx.stroke();
  line(
    [
      [-396, 16.5],
      [-330, 16.5],
    ],
    '#f9f5e3',
    1.5,
  );
  if (!mini) {
    for (let i = 1; i < 4; i++)
      line(
        [
          [-345 + i * 19, -158],
          [-345 + i * 19, -96],
        ],
        '#f4ecd8',
        1,
      );
    line(
      [
        [-345, -127],
        [-269, -127],
      ],
      '#f4ecd8',
      1,
    );
    for (let i = 1; i < 5; i++)
      line(
        [
          [-459 + i * 15, -204],
          [-459 + i * 15, -167],
        ],
        '#f4ecd8',
        1,
      );
    for (let i = 1; i < 8; i++)
      line(
        [
          [-305 + i * 2.5, 34],
          [-307 + i * 2.5, 78],
        ],
        '#c9eee7',
        0.39,
      );
  }
  fill(podium, '#ebbb68', lightwells, '#c79144', 0.51);
  for (const p of stairFootprints) fill(p, '#f4e6cc', [], '#b1854b', 0.43);
  const landmarks = new Set([
    368378798, 368378799, 960668929, 960668931, 368388940, 960668935, 960668933, 1019979777,
  ]);
  fill(apron, '#fffbef');
  for (const { p } of approaches) fill(p, '#fcfcf4');
  for (const b of outlines) {
    if (b.id === 1284115122 || b.id === 1284115123) continue;
    ctx.save();
    ctx.translate(1.6, 2.15);
    fill(b.p, '#5364514f', b.holes);
    ctx.restore();
    fill(b.p, landmarks.has(b.id) ? '#d4a07e' : '#d4c4a7', b.holes, '#a79375', mini ? 1.8 : 0.92);
  }
  fill(linkOutline, '#ebbb68', [], '#c79144', 0.51);
  fill(roofOutline, '#d2d1c6', [], '#938972', 0.64);
  fill(roofLawn, '#96ae66');
  for (const p of roofPlanting) fill(p, '#66824c');
  fill(roofCanopy, '#fcfaf1', [], '#959995', 0.33);
  if (!mini)
    for (const [x, z] of umbrellaPoints) {
      ctx.beginPath();
      ctx.arc(x, z, 1.52, 0, TAU);
      ctx.fillStyle = '#2874b4';
      ctx.fill();
    }
  ctx.beginPath();
  ctx.arc(0, 56.6, 7.3, 0, TAU);
  ctx.fillStyle = '#c99349';
  ctx.fill();
  ctx.restore();
}

function marker(ctx, x, y, yaw, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(yaw);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, size * 4.3, -2.11, -1.03);
  ctx.closePath();
  const color = ctx.createRadialGradient(0, 0, 2, 0, 0, size * 4.3);
  color.addColorStop(0, '#224d4ccc');
  color.addColorStop(1, '#174c4c00');
  ctx.fillStyle = color;
  ctx.fill();
  ctx.fillStyle = '#1c5c50';
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = size * 0.31;
  ctx.beginPath();
  ctx.arc(0, 0, size, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.moveTo(0, -size * 0.7);
  ctx.lineTo(size * 0.51, size * 0.49);
  ctx.lineTo(0, size * 0.29);
  ctx.lineTo(-size * 0.51, size * 0.49);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
const tracked = (nav) => {
  if (nav.mode === 'orbit' && nav.place === whole && nav.station) return null;
  const [x, , z] = nav.mode === 'orbit' ? aim(nav.pose) : [nav.pose.x, 0, nav.pose.z];
  return [x, z];
};

export function createMini(nav, model) {
  const screen = $('#mini-plan'),
    base = document.createElement('canvas');
  const { width: w, height: h } = screen;
  base.width = w;
  base.height = h;
  const c = base.getContext('2d'),
    scale = 0.527,
    tx = w / 2 + 157 * scale,
    ty = h / 2 + 89 * scale;
  c.fillStyle = '#e9eee5';
  c.fillRect(0, 0, w, h);
  c.setTransform(scale, 0, 0, scale, tx, ty);
  baseMap(c, model.trees, true);
  const ctx = screen.getContext('2d');
  return () => {
    ctx.drawImage(base, 0, 0);
    const pt = tracked(nav);
    if (!pt) return;
    marker(
      ctx,
      clamp(tx + pt[0] * scale, 17, w - 17),
      clamp(ty + pt[1] * scale, 17, h - 17),
      nav.pose.yaw,
      14,
    );
  };
}

export function directory(nav, model, { visit, choose, interrupt }) {
  const dialog = $('#directory'),
    query = $('#query'),
    results = $('#results'),
    plan = $('#plan');
  const ctx = plan.getContext('2d');
  let scale = 1,
    zoom = 1,
    panX = 0,
    panY = 0,
    tx = 0,
    ty = 0,
    category = '全部',
    list = [],
    index = 0,
    hit = [],
    w,
    h;
  let pointed = null,
    compact = false,
    gesture = null,
    flat = false;
  const categories = ['全部', '教学', '园林', '文体', '生活', '校门'];
  const categoriesNode = $('#categories');
  for (const k of categories) {
    const b = document.createElement('button');
    b.textContent = k;
    b.addEventListener('click', () => {
      category = k;
      refresh();
    });
    categoriesNode.appendChild(b);
  }
  function labelOffsets(id, width, height) {
    const side = width / 2 + 8;
    const regular = [[0, -14]];
    // At campus scale the auditorium entrances are closer together than
    // their labels. Place callouts on either side of the central axis.
    switch (id) {
      case 'music':
        if (scale < 0.98)
          return [
            [-side - 4, -21],
            [-side, -17],
            [0, -27],
          ];
        return scale < 1.94 ? [[0, -24]] : regular;
      case 'media':
        if (scale < 0.98) {
          const offset = height + 2;
          return [
            [side, -offset],
            [side - 11, -offset],
            [side - 22, -offset],
            [side - 30, -offset],
            [0, -18],
            [-side, 0],
          ];
        }
        return scale < 1.94 ? [[side, -10], ...regular] : regular;
      case 'primary':
        return scale < 1.94 ? [[0, -39], ...regular] : regular;
      case 'hall':
        return scale < 0.78 ? [[0, -7]] : regular;
      case 'west-deck':
        return scale < 0.78
          ? [
              [0, -44],
              [0, -39],
            ]
          : [[0, -39]];
      case 'gym':
        return scale < 0.78 ? [[0, -10]] : regular;
      case 'field':
        // Keep both centre circles clear when the map is enlarged.
        return [[-side - 12 * scale, 0], [0, -35 * scale - height / 2], ...regular];
      case 'services':
        return scale < 2 ? [[side, -12], [side, 12], ...regular] : regular;
      case 'sports-link':
        return [...regular, [0, -18.5], [0, -(height + 2)], [17, -22], [side, -13]];
      case 'tennis':
        return [...regular, [14, -14], [20, -20]];
      case 'natatorium':
        return [...regular, [0, -11], [-13, -18], [0, -39]];
      case 'dining':
        return [...regular, [0, -19], [0, -24]];
      case 'lawson':
        return [
          [0, -39],
          [side, -12],
          [side, 10],
        ];
      case 'nianci-lake':
      case 'bridge':
        return [[0, 13]];
      default:
        return regular;
    }
  }
  function draw() {
    if (!dialog.open || compact) return;
    w = plan.clientWidth;
    h = plan.clientHeight;
    if (!w || !h) return;
    const dpi = clamp(devicePixelRatio, 1.5, 2.5);
    if (plan.width !== Math.round(w * dpi) || plan.height !== Math.round(h * dpi)) {
      plan.width = Math.round(w * dpi);
      plan.height = Math.round(h * dpi);
    }
    ctx.setTransform(dpi, 0, 0, dpi, 0, 0);
    ctx.clearRect(0, 0, w, h);
    scale = Math.min(w / 732, h / 508) * zoom;
    tx = w / 2 + 158 * scale + panX;
    ty = h / 2 + 88 * scale + panY;
    const px = (x) => tx + x * scale,
      py = (z) => ty + z * scale;
    ctx.save();
    ctx.translate(tx, ty);
    ctx.scale(scale, scale);
    baseMap(ctx, model.trees);
    ctx.restore();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (w > 420) {
      ctx.font = '12px "Microsoft YaHei",sans-serif';
      ctx.fillStyle = '#6f827a';
      ctx.fillText('上 中 路', px(-182), py(143));
      ctx.save();
      ctx.translate(px(167), py(-98));
      ctx.rotate(1.447);
      ctx.fillText('龙 川 北 路', 0, 0);
      ctx.restore();
      ctx.fillText('百 色 路', px(52), py(-339));
    }
    const p = tracked(nav);
    if (p && !flat) marker(ctx, px(p[0]), py(p[1]), nav.pose.yaw, 7);
    const focus = pointed || (query.value || category !== '全部' ? list[index] : null);
    const ordered = [...list.filter((d) => d.kind !== '全景')].sort((a, b) => (b === focus) - (a === focus));
    hit = [];
    const boxes = [],
      targets = [];
    ctx.font = '600 ' + (w < 500 ? '11' : '12') + 'px "Microsoft YaHei UI", sans-serif';
    for (const spot of ordered) {
      const x = px(spot.point[0]),
        y = py(spot.point[1]);
      if (x < 0 || y < 0 || x > w || y > h) continue;
      const active = spot === focus,
        lw = ctx.measureText(spot.name).width + 13,
        lh = w < 500 ? 19 : 22;
      const choices = labelOffsets(spot.id, lw, lh);
      const available = choices
        .map(([dx, dy]) => {
          const l = clamp(x + dx - lw / 2, 3, w - lw - 3),
            t = clamp(y + dy - lh / 2, 4, h - lh - 3);
          return { spot, l, t, r: l + lw, b: t + lh };
        })
        .find(
          ({ l, t, r, b }) => !boxes.some((o) => l < o.r + 1 && r > o.l - 1 && t < o.b + 2 && b > o.t - 2),
        );
      const covered = boxes.some((o) => x >= o.l - 2 && x <= o.r + 2 && y >= o.t - 2 && y <= o.b + 2);
      if (!covered) {
        ctx.beginPath();
        ctx.arc(x, y, active ? 5 : 3.3, 0, TAU);
        ctx.fillStyle = active ? '#c45d31' : colors[spot.kind];
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.6;
        ctx.fill();
        ctx.stroke();
        targets.push({ spot, l: x - 5, r: x + 5, t: y - 5, b: y + 5 });
      }
      if (!available) continue;
      const { l, t, r, b } = available;
      hit.push(available);
      boxes.push(available);
      const endX = clamp(x, l + 4, r - 4),
        endY = clamp(y, t + 4, b - 4);
      if (!covered && Math.hypot(endX - x, endY - y) > 10) {
        ctx.beginPath();
        ctx.strokeStyle = colors[spot.kind];
        ctx.lineWidth = 1.2;
        ctx.moveTo(x, y);
        ctx.lineTo(endX, endY);
        ctx.stroke();
      }
      ctx.fillStyle = active ? '#17483d' : '#fffef9ed';
      ctx.beginPath();
      ctx.roundRect(l, t, lw, lh, 5);
      ctx.fill();
      ctx.strokeStyle = active ? '#144537' : '#375b4a22';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = active ? '#fff' : colors[spot.kind];
      ctx.fillText(spot.name, l + lw / 2, t + lh / 2 + 0.25);
    }
    hit.push(...targets);
    // WGS84 north is offset from the rotated campus grid.
    ctx.save();
    ctx.translate(28, 35);
    ctx.rotate((campus.rotation * Math.PI) / 180);
    ctx.fillStyle = '#234e44';
    ctx.fillText('N', 0, -16);
    ctx.beginPath();
    path(ctx, [
      [0, -9],
      [5, 10],
      [0, 6],
      [-5, 10],
    ]);
    ctx.fill();
    ctx.restore();
    const length = zoom > 1.7 ? 25 : 50,
      bar = length * scale;
    ctx.fillStyle = '#38564d';
    ctx.textAlign = 'left';
    ctx.font = '11px Arial';
    ctx.fillText(length + ' m', w - bar - 20, 17);
    ctx.fillRect(w - bar - 20, 25, bar, 1.5);
    ctx.fillRect(w - 20, 21, 1.5, 5.5);
    ctx.fillRect(w - bar - 20, 21, 1.5, 5.5);
  }
  function select(i, scroll = false) {
    index = Math.max(0, Math.min(i, list.length - 1));
    Array.from(results.children).forEach((el, j) => el.setAttribute('aria-selected', String(j === index)));
    if (scroll) results.children[index]?.scrollIntoView({ block: 'nearest' });
    pointed = list[index];
    draw();
  }
  function go(d) {
    if (!d) return;
    if (flat) {
      pointed = d;
      zoom = d === whole ? 1 : 2.22;
      const s = Math.min(w / 732, h / 508) * zoom;
      panX = d === whole ? 0 : -(d.point[0] + 158) * s;
      panY = d === whole ? 0 : -(d.point[1] + 88) * s;
      $('#map-info').textContent = d.name + '　' + d.note;
      draw();
      return;
    }
    dialog.close();
    visit(d);
  }
  function refresh() {
    $('#clear').hidden = !query.value;
    for (const b of categoriesNode.children)
      b.setAttribute('aria-pressed', String(b.textContent === category));
    list = searchPlaces(query.value, category);
    if (!query.value && category === '全部') list = [whole, axis, ...places];
    results.replaceChildren();
    index = 0;
    pointed = null;
    if (!list.length) {
      const p = document.createElement('p');
      p.textContent = '未找到地点，试试“龙门楼”或“中兴湖”。';
      results.appendChild(p);
    }
    list.forEach((d, i) => {
      const el = document.createElement('button');
      el.setAttribute('role', 'option');
      el.setAttribute('aria-selected', String(i === 0));
      el.innerHTML = icon(placeIcon(d.kind)) + '<span>' + d.name + '</span><small>' + d.kind + '</small>';
      el.title = d.note;
      el.addEventListener('click', () => go(d));
      el.addEventListener('mouseenter', () => select(i));
      el.addEventListener('focus', () => select(i));
      results.appendChild(el);
    });
    results.scrollTop = 0;
    draw();
  }
  function open(search, mapOnly = false) {
    interrupt();
    flat = mapOnly;
    compact = search && !flat;
    dialog.classList.toggle('compact', compact);
    $('#dir-title').textContent = flat ? '上海中学 · 徐汇校区' : compact ? '搜索地点' : '校园地图';
    if (flat) {
      dialog.classList.add('flat');
      dialog.querySelector('.close-modal').hidden = true;
      $('#map-info').hidden = false;
      $('#map-info').textContent = '当前浏览器未能启动 WebGL 2，已切换到平面图。选择地点可放大查看。';
      dialog.querySelector('.map-note').textContent = '滚轮缩放，拖动平移';
      dialog.addEventListener('cancel', (e) => e.preventDefault());
    }
    query.value = '';
    category = '全部';
    zoom = 1;
    panX = panY = 0;
    dialog.showModal();
    refresh();
    if (compact) query.focus();
    else if (!flat) $('.dir-title .close-modal').focus();
    requestAnimationFrame(draw);
  }
  query.addEventListener('input', refresh);
  $('#clear').onclick = (e) => {
    e.preventDefault();
    query.value = '';
    refresh();
    query.focus();
  };
  query.addEventListener('keydown', (e) => {
    if (e.isComposing || !list.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      select((index + list.length + (e.key === 'ArrowUp' ? -1 : 1)) % list.length, true);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      go(list[index]);
    }
  });
  function size(f, x = w / 2, y = h / 2) {
    const target = f === 1 ? 1 : clamp(zoom * f, 1, 5);
    const scale = target / zoom;
    panX = target <= 1 ? 0 : (panX - (x - w / 2)) * scale + x - w / 2;
    panY = target <= 1 ? 0 : (panY - (y - h / 2)) * scale + y - h / 2;
    zoom = target;
    draw();
  }
  document.querySelectorAll('[data-scale]').forEach((el) => (el.onclick = () => size(+el.dataset.scale)));
  const at = (e) =>
    hit.find((b) => e.offsetX >= b.l && e.offsetX <= b.r && e.offsetY >= b.t && e.offsetY <= b.b);
  plan.onwheel = (e) => {
    e.preventDefault();
    size(Math.exp(-e.deltaY * 0.0016), e.offsetX, e.offsetY);
  };
  plan.onpointerdown = (e) => {
    plan.setPointerCapture(e.pointerId);
    gesture = { x: e.offsetX, y: e.offsetY, px: panX, py: panY, moved: false };
  };
  plan.onpointermove = (e) => {
    if (!gesture) {
      plan.style.cursor = at(e) ? 'pointer' : zoom > 1 ? 'grab' : 'crosshair';
      return;
    }
    const dx = e.offsetX - gesture.x,
      dy = e.offsetY - gesture.y;
    if (Math.hypot(dx, dy) > 4) gesture.moved = true;
    if (gesture.moved && zoom > 1) {
      panX = clamp(gesture.px + dx, -w * zoom * 0.46, w * zoom * 0.46);
      panY = clamp(gesture.py + dy, -h * zoom * 0.46, h * zoom * 0.46);
      draw();
    }
  };
  plan.onpointercancel = () => (gesture = null);
  plan.onpointerup = (e) => {
    if (!gesture || gesture.moved) {
      gesture = null;
      return;
    }
    gesture = null;
    const entry = at(e);
    if (entry) {
      go(entry.spot);
      return;
    }
    const x = (e.offsetX - tx) / scale,
      z = (e.offsetY - ty) / scale;
    const obj =
      inside(x, z, slab) || inside(x, z, pavilionFloor)
        ? 'lake-bridge'
        : [...outlines, ...campus.lakes, ...campus.grounds].find((f) => within(x, z, f))?.id;
    const place = byMesh.get(String(obj));
    if (place) {
      go(place);
      return;
    }
    if (flat) return;
    if (inside(x, z, campus.boundary)) {
      dialog.close();
      choose(x, z);
    }
  };
  new ResizeObserver(draw).observe(plan);
  return { open, draw };
}
