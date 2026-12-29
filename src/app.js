import * as THREE from 'three';
import { createCampus } from './scene.js';
import { createRenderer } from './renderer.js';
import { Navigation, onFoot } from './navigation.js';
import { controls } from './controls.js';
import { createMini, directory } from './map.js';
import { clamp, campus, inside } from './geo.js';
import { axis, whole, places, placeById, byMesh, featured } from './places.js';
import { siteViews } from './site-views.js';
import { icon, placeIcon, mountIcons } from './icons.js';

const $ = (s) => document.querySelector(s),
  all = (s) => Array.from(document.querySelectorAll(s));
const query = new URLSearchParams(location.search);
const canvas = $('#view'),
  start = $('#loading'),
  params = ['orbit', 'walk', 'bike', 'fly'];
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 3400);
const reduced = window.matchMedia('(prefers-reduced-motion:reduce)').matches;
const model = createCampus();
const nav = new Navigation(model);
nav.reduced = reduced;
let view = null,
  tour = 0,
  tourAt = 0,
  toastTimer = 0,
  tipTimer = 0,
  showLabels = true;
let hover = null,
  style = 'day',
  lastTime = performance.now(),
  lastFrame = 0,
  uiHidden = false;
const touch = matchMedia('(pointer:coarse)').matches;
const hasTouch = touch || navigator.maxTouchPoints > 0;
let panByTouch = false;
const lite =
  query.get('quality') === 'low' ||
  (query.get('quality') !== 'high' &&
    (touch || navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 4));
const pins = [],
  modal = () => $('dialog[open]');
const ray = new THREE.Raycaster(),
  mouse = new THREE.Vector2(),
  v = new THREE.Vector3();
const map = directory(nav, model, { visit, choose, interrupt });
const drawMini = createMini(nav, model);
const labels = {
  orbit: '左键旋转　<span>·</span>　右键平移　<span>·</span>　滚轮缩放',
  walk: 'WASD 移动　<span>·</span>　Shift 跑步　<span>·</span>　F 全屏　<span>·</span>　V 切换人称',
  bike: 'W 踩踏　<span>·</span>　A / D 转向　<span>·</span>　S 刹车　<span>·</span>　V 切换人称',
  fly: 'WASD 移动　<span>·</span>　E 上升　<span>·</span>　Q 下降',
};
const shortcuts = [
  ['0', '鸟瞰'],
  ['1', '步行'],
  ['2', '骑行'],
  ['3', '飞行'],
  ['M', '校园地图'],
  ['G', '搜索地点'],
  ['R', '全校总览'],
  ['P', '自动导览'],
  ['T', '切换植被'],
  ['L', '地名标记'],
  ['H', '隐藏 / 显示界面'],
  ['F', '全屏'],
  ['O', '操作设置'],
  ['V', '切换人称'],
  ['Tab', '释放鼠标'],
  ['空格', '骑行急刹'],
  ['← ↑ ↓ →', '旋转视角'],
  ['− / +', '缩放或调整速度'],
];
function announce(s) {
  const box = $('#toast');
  box.textContent = s;
  box.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.remove('on'), 1900);
}
function hint() {
  const el = $('#tip');
  el.innerHTML =
    touch && nav.mode === 'orbit'
      ? (panByTouch ? '单指平移' : '单指旋转') + '　<span>·</span>　双指拖动平移　<span>·</span>　捏合缩放'
      : labels[nav.mode];
  el.classList.remove('fade');
  clearTimeout(tipTimer);
  tipTimer = setTimeout(() => el.classList.add('fade'), 5300);
}
function closePops() {
  $('#settings').hidden = $('#picks').hidden = true;
  $('#where').setAttribute('aria-expanded', 'false');
  $('#layers').setAttribute('aria-expanded', 'false');
}
function stopTour() {
  if (!tour) return;
  tour = 0;
  $('#tour').innerHTML = icon('play') + '<span>自动导览</span>';
  $('#tour').classList.remove('playing');
  $('#tour').setAttribute('aria-label', '开始自动导览');
  $('#progress').hidden = true;
  $('#caption').hidden = true;
}
function interrupt(keepLock = false) {
  if (keepLock !== true) input.unlock();
  nav.release();
  stopTour();
  closePops();
  $('#tip').classList.add('fade');
}
function toggleTour() {
  if (tour) {
    stopTour();
    return;
  }
  interrupt();
  tour = 1;
  tourAt = performance.now();
  $('#tour').classList.add('playing');
  $('#tour').innerHTML = icon('pause') + '<span>暂停导览</span>';
  $('#tour').setAttribute('aria-label', '暂停导览');
  $('#progress').hidden = false;
  nav.visit(placeById.get(featured[0]), 'orbit', 1.24);
  updateMode();
}
function nextStation(delta) {
  interrupt();
  const photo = siteViews.indexOf(nav.place);
  if (photo >= 0) {
    visit(siteViews[(photo + delta + siteViews.length) % siteViews.length]);
    return;
  }
  let i = featured.indexOf(nav.place?.id);
  if (i < 0) i = 1;
  visit(placeById.get(featured[(i + delta + featured.length) % featured.length]));
}
function updateMode() {
  const changed = document.body.dataset.mode !== nav.mode;
  document.body.dataset.mode = nav.mode;
  input.modeChanged(changed);
  all('#modes button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === nav.mode)));
  $('#touch').hidden = nav.mode === 'orbit';
  $('#pan').hidden = !hasTouch || nav.mode !== 'orbit';
  all('#picks button').forEach((b) =>
    b.setAttribute('aria-pressed', String(b.dataset.pick === nav.place?.id)),
  );
  if (nav.place) $('#current').textContent = nav.place.name;
  if (tour && nav.place) {
    const caption = $('#caption');
    caption.innerHTML =
      '<b>' +
      String(tour).padStart(2, '0') +
      ' / ' +
      featured.length +
      '</b><span>' +
      nav.place.note +
      '</span>';
    caption.hidden = false;
  }
  nav.dirty = true;
}
function visit(d, mode = nav.mode, seconds) {
  if (!d) return;
  interrupt();
  hover = null;
  if (d === whole) mode = 'orbit';
  if (!view) {
    map.open(false);
    return;
  }
  nav.visit(d, mode, seconds);
  updateMode();
}
function choose(x, z) {
  interrupt();
  nav.at(x, z);
  updateMode();
}
function switchMode(mode) {
  interrupt(mode !== 'orbit');
  if (!view) {
    map.open(false);
    return;
  }
  if (mode === nav.mode) {
    if (mode === 'orbit') visit(nav.place || axis, 'orbit');
    else hint();
    return;
  }
  if (nav.switch(mode) === false) {
    announce('请先走下楼梯，再切换骑行');
    return;
  }
  updateMode();
  if (document.fullscreenElement && mode !== 'orbit') input.lock();
  hint();
}
function changeStyle(mode) {
  style = mode;
  all('[data-style]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.style === style)));
  view?.setStyle(style);
  nav.dirty = true;
}
function vegetation(show) {
  nav.walk.trees = show;
  $('#showTrees').checked = show;
  view?.setPlants(show);
  nav.dirty = true;
}
function toggleUI() {
  uiHidden = !uiHidden;
  document.body.classList.toggle('clean', uiHidden);
  $('#restore').hidden = !uiHidden || !touch;
  closePops();
  nav.dirty = true;
}
function showHelp() {
  interrupt();
  $('#instructions').showModal();
}
function buildControls() {
  mountIcons();
  $('#shortcuts').innerHTML = shortcuts
    .map(([key, text]) => '<span><kbd>' + key + '</kbd>' + text + '</span>')
    .join('');
  all('#modes button').forEach((b) => (b.onclick = () => switchMode(b.dataset.mode)));
  all('[data-style]').forEach((b) => (b.onclick = () => changeStyle(b.dataset.style)));
  $('#showTrees').onchange = (e) => vegetation(e.target.checked);
  $('#showPins').onchange = (e) => {
    showLabels = e.target.checked;
    nav.dirty = true;
  };
  $('#showCity').onchange = (e) => {
    view?.setCity(e.target.checked);
    nav.dirty = true;
  };
  $('#brand').onclick = () => visit(axis, 'orbit');
  $('#reset').onclick = () => visit(whole, 'orbit');
  $('#prev').onclick = () => nextStation(-1);
  $('#next').onclick = () => nextStation(1);
  $('#find').onclick = () => map.open(true);
  $('#mini').onclick = () => map.open(false);
  $('#restore').onclick = toggleUI;
  $('#help').onclick = showHelp;
  $('#tour').onclick = toggleTour;
  $('#compass').onclick = () => {
    interrupt();
    nav.faceNorth();
  };
  $('#plus').onclick = () => {
    interrupt();
    nav.zoom(0.825);
  };
  $('#minus').onclick = () => {
    interrupt();
    nav.zoom(1 / 0.825);
  };
  const panButton = $('#pan');
  panButton.onclick = () => {
    interrupt();
    panByTouch = !panByTouch;
    panButton.setAttribute('aria-pressed', String(panByTouch));
    announce(panByTouch ? '单指拖动平移' : '单指拖动旋转');
    hint();
  };
  // Touch browsers can suppress the compatibility click just after a drag.
  // Activate once on release inside the button, retaining keyboard clicks.
  panButton.addEventListener(
    'touchend',
    (e) => {
      if (!e.cancelable) return;
      e.preventDefault();
      if (e.touches.length || e.changedTouches.length !== 1) return;
      const { clientX, clientY } = e.changedTouches[0];
      if (panButton.contains(document.elementFromPoint(clientX, clientY))) panButton.click();
    },
    { passive: false },
  );
  for (const [button, box] of [
    ['layers', 'settings'],
    ['where', 'picks'],
  ]) {
    $('#' + button).onclick = () => {
      const menu = $('#' + box),
        open = menu.hidden;
      interrupt();
      menu.hidden = !open;
      $('#' + button).setAttribute('aria-expanded', String(open));
    };
  }
  $('[data-dismiss]').onclick = closePops;
  for (const id of featured) {
    const d = placeById.get(id),
      b = document.createElement('button');
    b.innerHTML = icon(placeIcon(d.kind)) + '<span>' + d.name + '</span>';
    b.dataset.pick = id;
    b.onclick = () => visit(d);
    b.title = d.note;
    $('#picks').appendChild(b);
  }
  for (const dialog of all('dialog')) {
    dialog.querySelector('.close-modal').onclick = () => dialog.close();
    dialog.addEventListener('click', (e) => {
      if (e.target !== dialog || dialog.classList.contains('flat')) return;
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientY < r.top || e.clientX > r.right || e.clientY > r.bottom)
        dialog.close();
    });
    dialog.addEventListener('close', () => {
      nav.release();
      input.sync();
      nav.dirty = true;
    });
  }
  document.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('#settings,#layers,#picks,#where')) closePops();
  });
  const priority = [
    'longmen',
    'lake',
    'west',
    'hall',
    'track',
    'zhentao',
    'nianci',
    'xianmian',
    'south',
    'yifu',
    'zhongxing',
    'north',
    'nianci-lake',
    'engineering',
  ];
  for (const d of places) {
    const el = document.createElement('button');
    el.className = 'pin';
    el.dataset.place = d.id;
    el.dataset.kind = d.kind;
    el.innerHTML = icon(placeIcon(d.kind)) + '<span>' + d.name + '</span>';
    el.hidden = true;
    el.title = d.note;
    el.onclick = (e) => {
      // Touch taps in orbit are resolved on pointerup alongside camera gestures.
      if (e.pointerType !== 'touch' || nav.mode !== 'orbit') visit(d);
    };
    $('#pins').appendChild(el);
    pins.push({ el, d, rank: priority.indexOf(d.id) < 0 ? 50 : priority.indexOf(d.id) });
  }
}
function placePins() {
  const w = innerWidth,
    h = innerHeight,
    mobile = w < 711,
    top = mobile && h > 530 ? 126 : 91,
    boxes = [];
  const wide = nav.mode === 'orbit' && nav.pose.radius > 480;
  const detailed = nav.mode === 'orbit' && nav.pose.radius < 112;
  const max = mobile ? 4 : wide ? 9 : 6;
  const visible = showLabels && !uiHidden && (nav.mode === 'orbit' || nav.mode === 'fly');
  const options = [];
  for (const { el, d, rank } of pins) {
    const active = d === hover;
    if (
      !visible ||
      (nav.motion && nav.mode !== 'orbit') ||
      (nav.station && nav.place === d && !active) ||
      (detailed && !active && nav.station) ||
      (!active && rank > 12 && wide)
    ) {
      el.hidden = true;
      continue;
    }
    const [x, z, y] = d.point;
    const distance = Math.hypot(x - nav.pose.x, y - nav.pose.y, z - nav.pose.z);
    if (!active && (distance < 34 || (!wide && distance > Math.max(130, nav.pose.radius * 1.64)))) {
      el.hidden = true;
      continue;
    }
    v.set(x, y + 1.1, z).project(camera);
    const px = (v.x * 0.5 + 0.5) * w,
      py = (-v.y * 0.5 + 0.5) * h;
    const width = d.name.length * (mobile ? 12 : 14) + (mobile ? 34 : 44),
      left = px - width / 2 - 8,
      right = px + width / 2 + 8;
    const y0 = py - (mobile ? 38 : 46),
      foot = py + 12;
    if (
      v.z > 1 ||
      v.z < 0 ||
      left < 5 ||
      right > w - 12 ||
      y0 < top ||
      foot > h - 40 ||
      (right > w - 90 && foot > h * 0.5 - 150 && y0 < h * 0.5 + 147) ||
      (foot > h - 113 && right > w * 0.5 - 200 && left < w * 0.5 + 200) ||
      (left < (mobile ? 74 : 237) && foot > h - (mobile ? 110 : 210))
    ) {
      el.hidden = true;
      continue;
    }
    const score = active ? -1000 : rank + distance / (wide ? 200 : 37) + (d === nav.place ? -0.5 : 0);
    options.push({ el, px, py: y0, l: left, r: right, t: y0 - 10, b: foot, score });
  }
  for (const o of options.sort((a, b) => a.score - b.score)) {
    if (boxes.length >= max || boxes.some((b) => b.l < o.r && b.r > o.l && b.t < o.b && b.b > o.t)) {
      o.el.hidden = true;
      continue;
    }
    o.el.hidden = false;
    o.el.style.transform =
      'translate3d(' + Math.round(o.px) + 'px,' + Math.round(o.py) + 'px,0) translateX(-50%)';
    boxes.push(o);
  }
}
function refreshHud() {
  if (uiHidden) return;
  const p = nav.pose;
  if (nav.mode === 'bike') $('#kmh').textContent = Math.round(nav.driver.velocity * 3.6);
  $('#compass svg').style.transform = 'rotate(' + (campus.rotation - (p.yaw * 180) / Math.PI) + 'deg)';
  if (!nav.station) {
    const { place, distance } = nav.nearestPlace();
    $('#current').textContent =
      nav.mode === 'orbit' && p.radius > 488 ? '全校总览' : distance < 57 ? place.name : '自由视角';
  }
  drawMini();
  placePins();
}
function rayAt(x, y) {
  mouse.set((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2);
  ray.setFromCamera(mouse, camera);
}
function pickBuilding(x, y) {
  if (!view || nav.mode !== 'orbit' || nav.motion) return null;
  rayAt(x, y);
  const hit = ray.intersectObjects(view.buildingMeshes, false)[0];
  return hit ? byMesh.get(String(hit.object.userData.id)) || null : null;
}
const active = new Map();
let drag = null,
  pair = null,
  hoverTime = 0;
function touchPair() {
  const [[x, y], [u, v]] = active.values();
  return { x: (x + u) / 2, y: (y + v) / 2, span: Math.hypot(x - u, y - v) };
}
// The browser dispatches a separate move per finger. Sample them together
// so a parallel drag doesn't briefly zoom when the first event arrives.
function applyPair() {
  if (!pair || !pair.pending) return;
  const next = touchPair();
  const dx = next.x - pair.x,
    dy = next.y - pair.y;
  if (pair.span > 4 && next.span > 4) {
    if (Math.abs(next.span - pair.span) >= 1) nav.zoom(pair.span / next.span);
    else next.span = pair.span;
  }
  if (nav.mode === 'orbit' && (dx || dy)) nav.pan(dx, dy, canvas.clientHeight);
  pair = next;
}
function clearDrag() {
  for (const id of active.keys()) if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
  active.clear();
  drag = null;
  pair = null;
  canvas.classList.remove('pressing');
  $('#stick span').style.transform = '';
}
const input = controls(canvas, nav, { touch, announce, interrupt, switchMode, clearDrag });
function gestures() {
  canvas.oncontextmenu = (e) => e.preventDefault();
  // Pins sit above the canvas. A touch starting on a pin still belongs to
  // the scene, and is only a visit if it ends as a single stationary tap.
  $('#scene').addEventListener('pointerdown', (e) => {
    if (!view || input.locked()) return;
    const pin = e.target.closest('.pin');
    if (e.target !== canvas && !(pin && e.pointerType === 'touch' && nav.mode === 'orbit')) return;
    e.preventDefault();
    if (e.pointerType === 'mouse' && input.captureClick()) return input.lock();
    stopTour();
    closePops();
    $('#tip').classList.add('fade');
    canvas.focus({ preventScroll: true });
    hover = null;
    canvas.setPointerCapture(e.pointerId);
    applyPair();
    active.set(e.pointerId, [e.clientX, e.clientY]);
    pair = active.size === 2 ? touchPair() : null;
    drag = {
      x: e.clientX,
      y: e.clientY,
      pin: pin?.dataset.place,
      pan:
        e.button === 2 ||
        e.button === 1 ||
        e.shiftKey ||
        (e.pointerType === 'touch' && nav.mode === 'orbit' && panByTouch),
      multi: active.size > 1,
      moved: active.size > 1,
    };
    canvas.classList.add('pressing');
  });
  canvas.addEventListener('pointermove', (e) => {
    if (input.locked()) return;
    if (!drag || !active.has(e.pointerId)) {
      if (e.pointerType === 'mouse' && nav.mode === 'orbit' && !tour && performance.now() - hoverTime > 85) {
        hoverTime = performance.now();
        const d = pickBuilding(e.clientX, e.clientY);
        if (d !== hover) {
          hover = d;
          canvas.classList.toggle('hover', !!d);
          placePins();
        }
      }
      return;
    }
    const [u, v] = active.get(e.pointerId),
      x = e.clientX,
      y = e.clientY;
    if (Math.hypot(x - drag.x, y - drag.y) > 3) drag.moved = true;
    active.set(e.pointerId, [x, y]);
    if (pair) pair.pending = true;
    else if (drag.moved && !drag.multi) {
      if (drag.pan) nav.pan(x - u, y - v, innerHeight);
      else nav.rotate(x - u, y - v);
    }
  });
  const end = (e) => {
    if (!active.has(e.pointerId)) return;
    applyPair();
    active.delete(e.pointerId);
    pair = active.size === 2 ? touchPair() : null;
    if (drag && !drag.moved && e.type === 'pointerup' && e.button === 0) {
      const d = drag.pin ? placeById.get(drag.pin) : pickBuilding(e.clientX, e.clientY);
      if (d) visit(d);
    }
    if (!active.size) {
      drag = null;
      canvas.classList.remove('pressing');
    }
  };
  canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = end;
  canvas.addEventListener('dblclick', (e) => {
    if (nav.mode !== 'orbit' || nav.motion || !view) return;
    rayAt(e.clientX, e.clientY);
    const p = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Vector3());
    if (p && inside(p.x, p.z, campus.boundary)) choose(p.x, p.z);
  });
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      stopTour();
      hover = null;
      closePops();
      $('#tip').classList.add('fade');
      nav.zoom(Math.exp(clamp(e.deltaY * (e.deltaMode === 1 ? 0.029 : 0.00135), -0.43, 0.43)));
    },
    { passive: false },
  );
  const stick = $('#stick'),
    knob = stick.firstElementChild;
  const steer = (e) => {
    const r = stick.getBoundingClientRect(),
      a = e.clientX - r.left - r.width / 2,
      b = e.clientY - r.top - r.height / 2;
    const length = Math.max(31, Math.hypot(a, b));
    nav.stick = [a / length, b / length];
    knob.style.transform = 'translate(' + nav.stick[0] * 30 + 'px,' + nav.stick[1] * 30 + 'px)';
  };
  stick.onpointerdown = (e) => {
    stopTour();
    stick.setPointerCapture(e.pointerId);
    nav.takeControl();
    steer(e);
  };
  stick.onpointermove = (e) => {
    if (stick.hasPointerCapture(e.pointerId)) steer(e);
  };
  stick.onlostpointercapture = () => {
    nav.stick = [0, 0];
    knob.style.transform = '';
  };
  all('[data-lift]').forEach((button) => {
    button.onpointerdown = (e) => {
      button.setPointerCapture(e.pointerId);
      nav.takeControl();
      nav.lift = Number(button.dataset.lift);
    };
    button.onlostpointercapture = () => (nav.lift = 0);
  });
}
function keyboard() {
  const movement = [
    'KeyW',
    'KeyA',
    'KeyS',
    'KeyD',
    'ArrowUp',
    'ArrowDown',
    'ArrowLeft',
    'ArrowRight',
    'KeyQ',
    'KeyE',
    'Space',
    'ShiftLeft',
    'ShiftRight',
  ];
  window.addEventListener('keydown', (e) => {
    const code = e.code;
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    if (modal()) {
      if (code === 'KeyO' && $('#preferences').open && !e.repeat) $('#preferences').close();
      if (view && code === 'KeyM' && $('#directory').open && e.target !== $('#query'))
        $('#directory').close();
      return;
    }
    if (code === 'Escape') {
      if (uiHidden) toggleUI();
      interrupt();
      return;
    }
    if (code === 'Tab' && input.locked()) {
      e.preventDefault();
      interrupt();
      return;
    }
    if (code === 'Space' && e.target.tagName === 'BUTTON' && !['fly', 'bike'].includes(nav.mode)) return;
    if (movement.includes(code)) {
      if (
        (code === 'Space' || code === 'KeyE' || code === 'KeyQ') &&
        nav.mode !== 'fly' &&
        !(code === 'Space' && nav.mode === 'bike')
      )
        return;
      e.preventDefault();
      if (!e.repeat) {
        stopTour();
        nav.takeControl();
        nav.held.add(code);
        $('#tip').classList.add('fade');
      }
      return;
    }
    if (e.repeat) return;
    if (code === 'KeyG' || code === 'KeyM') {
      e.preventDefault();
      map.open(code === 'KeyG');
    } else if (code === 'KeyR') visit(whole, 'orbit');
    else if (code === 'KeyH') toggleUI();
    else if (code === 'KeyF') input.fullscreen();
    else if (code === 'KeyO') $('#options').click();
    else if (code === 'KeyV' && onFoot(nav.mode)) $('#perspective').click();
    else if (code === 'KeyT') vegetation(!$('#showTrees').checked);
    else if (code === 'KeyL') {
      $('#showPins').checked = showLabels = !showLabels;
      nav.dirty = true;
    } else if (code === 'KeyP') toggleTour();
    else if (code === 'Slash') showHelp();
    else if (/^(Digit|Numpad)[0-3]$/.test(code)) switchMode(params[Number(code.at(-1))]);
    else if (['Equal', 'Minus', 'NumpadAdd', 'NumpadSubtract'].includes(code)) {
      const factor = code === 'Equal' || code === 'NumpadAdd' ? 1.25 : 0.8;
      if (nav.mode === 'orbit') nav.zoom(1 / factor);
      else {
        nav.speed = clamp(nav.speed * factor, 0.42, 3);
        announce('速度 × ' + nav.speed.toFixed(2));
      }
    }
  });
  window.addEventListener('keyup', (e) => nav.held.delete(e.code));
}
function layout() {
  if (!view) return;
  camera.aspect = innerWidth / innerHeight;
  view.resize(innerWidth, innerHeight);
  nav.fit(camera.aspect);
  nav.dirty = true;
}
function frame(t) {
  applyPair();
  const dt = Math.min((t - lastTime) / 1000, 0.083);
  lastTime = t;
  if (tour) {
    const f = (t - tourAt) / 6650;
    $('#progress').style.transform = 'scaleX(' + clamp(f, 0, 1) + ')';
    if (f >= 1) {
      if (tour >= featured.length) stopTour();
      else {
        nav.visit(placeById.get(featured[tour++]), 'orbit', 1.44);
        tourAt = t;
        updateMode();
      }
    }
  }
  const changed = nav.tick(dt);
  if (changed || (!modal() && !reduced && view.needsWaterAnimation() && t - lastFrame > (lite ? 115 : 55))) {
    nav.updateCamera(camera, view.cameraLimit);
    view.render(camera, t / 1000, changed, nav);
    lastFrame = t;
    if (changed) refreshHud();
  }
  requestAnimationFrame(frame);
}
function unavailable() {
  view = null;
  start.hidden = true;
  document.body.classList.add('clean');
  document.body.dataset.fallback = 'true';
  map.open(false, true);
}
buildControls();
keyboard();
gestures();
try {
  view = createRenderer(canvas, model, { lite });
  layout();
  window.addEventListener('resize', layout);
  const viewId = query.get('view') || location.hash.substring(1);
  const d = placeById.get(viewId === 'seating' ? 'lawson' : viewId) || axis;
  const mode = params.includes(query.get('mode')) ? query.get('mode') : 'orbit';
  nav.visit(d, mode, 0);
  if (['clay', 'dusk'].includes(query.get('style'))) changeStyle(query.get('style'));
  if (query.get('trees') === '0') vegetation(false);
  if (query.get('labels') === '0') $('#showPins').checked = showLabels = false;
  if (query.get('city') === '0') {
    view.setCity(false);
    $('#showCity').checked = false;
  }
  if (query.get('ui') === '0') toggleUI();
  updateMode();
  if (onFoot(nav.mode) && query.has('third')) {
    nav.third = query.get('third') === '1';
    input.sync();
  }
  hint();
  nav.tick(0);
  nav.updateCamera(camera, view.cameraLimit);
  view.render(camera, 0, true, nav);
  refreshHud();
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    announce('正在恢复三维画面…');
  });
  canvas.addEventListener('webglcontextrestored', () => {
    view.invalidate();
    nav.dirty = true;
  });
  requestAnimationFrame(() => {
    start.className = 'hide';
    window.setTimeout(() => (start.hidden = true), 480);
    document.body.dataset.ready = 'true';
    lastTime = performance.now();
    requestAnimationFrame(frame);
  });
} catch (err) {
  console.error(err);
  unavailable();
}
