import { icon } from './icons.js';
import { onFoot } from './navigation.js';

const $ = (s) => document.querySelector(s);
const key = 'virtual-shs.controls.v1';
const defaults = { sensitivity: 1, invertX: false, invertY: false, bob: true };

export function readPreferences() {
  const result = { ...defaults };
  try {
    const d = JSON.parse(localStorage.getItem(key));
    if (d && Number.isFinite(d.sensitivity) && d.sensitivity >= 0.25 && d.sensitivity <= 2.5)
      result.sensitivity = d.sensitivity;
    for (const id of ['invertX', 'invertY', 'bob']) if (typeof d?.[id] === 'boolean') result[id] = d[id];
  } catch {
    /* file: and private windows can disable storage. */
  }
  return result;
}

export function controls(canvas, nav, { touch, announce, interrupt, switchMode, clearDrag }) {
  const settings = (nav.settings = readPreferences());
  const modal = $('#preferences'),
    slider = $('#sensitivity');
  if (touch)
    modal.querySelector('p').textContent =
      '鸟瞰时双指拖动平移，也可点右侧「平移」后单指拖动。步行或骑行时，左侧摇杆控制移动，滑动画面环顾，点右侧人像或眼睛按钮切换人称。';
  const show = () => {
    slider.value = Math.round(settings.sensitivity * 100);
    $('#sensitivityValue').value = slider.value + '%';
    for (const id of ['invertX', 'invertY', 'bob']) $('#' + id).checked = settings[id];
    nav.dirty = true;
  };
  const save = () => {
    show();
    try {
      localStorage.setItem(key, JSON.stringify(settings));
    } catch {
      /* Keep session values. */
    }
  };
  show();
  slider.oninput = () => {
    settings.sensitivity = Number(slider.value) / 100;
    save();
  };
  for (const id of ['invertX', 'invertY', 'bob']) {
    $('#' + id).onchange = (e) => {
      settings[id] = e.target.checked;
      save();
    };
  }
  $('#defaults').onclick = () => {
    Object.assign(settings, defaults);
    save();
  };
  $('#options').onclick = () => {
    interrupt();
    modal.showModal();
  };
  $('#done').onclick = () => modal.close();

  const locked = () => document.pointerLockElement === canvas;
  const interactive = () => !touch && nav.mode !== 'orbit' && !document.querySelector('dialog[open]');
  let requesting = false,
    denied = false,
    intended = false;
  const wantsLock = () => interactive() && (document.fullscreenElement || intended);
  const perspectives = { walk: false, bike: true };
  function sync() {
    const captured = locked();
    document.body.classList.toggle('locked', captured);
    $('#lockInfo').hidden = !captured;
    $('#reticle').hidden = !captured || (onFoot(nav.mode) && nav.third);
    $('#rideInfo').hidden = nav.mode !== 'bike';
    $('#capture').hidden = !wantsLock() || captured || requesting || denied;
    $('#perspective').hidden = !onFoot(nav.mode);
    $('#perspective').title = nav.third ? '切换到第一人称 · V' : '切换到第三人称 · V';
    $('#perspective').setAttribute('aria-label', $('#perspective').title);
    $('#perspective').innerHTML = icon(nav.third ? 'show' : 'person');
    nav.dirty = true;
  }
  function perspective(third, remember = true) {
    if (!onFoot(nav.mode)) return;
    if (remember) perspectives[nav.mode] = third;
    nav.third = third;
    if (!third && nav.mode === 'bike') {
      nav.pose.yaw = nav.driver.heading;
      nav.driver.lookDelay = 0;
    }
    if (!third && nav.mode === 'walk') nav.driver.heading = nav.pose.yaw;
    sync();
  }
  $('#perspective').onclick = () => {
    perspective(!nav.third);
    announce(nav.third ? '第三人称 · 停下可环绕查看' : '第一人称');
    canvas.focus({ preventScroll: true });
  };
  function unlock() {
    intended = requesting = false;
    if (locked()) document.exitPointerLock();
    sync();
  }
  function failed() {
    if (denied || locked()) return;
    denied = true;
    requesting = false;
    sync();
    announce('鼠标锁定不可用，可按住鼠标拖动环顾');
  }
  function lock() {
    if (locked() || requesting || !interactive()) return;
    if (!canvas.requestPointerLock) return failed();
    denied = false;
    intended = requesting = true;
    clearDrag();
    canvas.focus({ preventScroll: true });
    sync();
    try {
      canvas.requestPointerLock()?.catch(failed);
    } catch {
      failed();
    }
  }
  $('#resume').onclick = lock;
  document.addEventListener('pointerlockchange', () => {
    requesting = false;
    nav.release();
    clearDrag();
    if (locked() && (!interactive() || (!intended && !document.fullscreenElement))) return unlock();
    sync();
  });
  document.addEventListener('pointerlockerror', failed);
  document.addEventListener('mousemove', (e) => {
    if (locked() && interactive()) nav.rotate(e.movementX, e.movementY, true);
  });
  window.addEventListener('blur', () => {
    nav.release();
    clearDrag();
    unlock();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      nav.release();
      clearDrag();
      unlock();
    }
  });
  document.addEventListener('fullscreenchange', () => {
    const active = !!document.fullscreenElement;
    $('#fullscreen').innerHTML = icon(active ? 'collapse' : 'expand');
    $('#fullscreen').setAttribute('aria-label', active ? '退出全屏' : '全屏');
    $('#fullscreen').title = active ? '退出全屏 · F' : '全屏漫游 · F';
    if (!active) unlock();
    sync();
  });
  async function fullscreen() {
    try {
      if (document.fullscreenElement) {
        unlock();
        await document.exitFullscreen();
        return;
      }
      if (!document.documentElement.requestFullscreen) {
        announce('当前浏览器不支持全屏，可按 H 隐藏界面');
        return;
      }
      if (!touch) {
        if (nav.mode === 'orbit') switchMode('walk');
        perspective(false, false);
        // Fullscreen consumes transient activation. Request pointer lock first,
        // synchronously within the same mouse/keyboard event.
        lock();
      }
      await document.documentElement.requestFullscreen();
    } catch {
      unlock();
      announce('浏览器未允许全屏，可按 H 隐藏界面');
    }
  }
  $('#fullscreen').onclick = fullscreen;
  return {
    locked,
    lock,
    unlock,
    sync,
    fullscreen,
    captureClick: () => wantsLock() && !denied && !locked(),
    modeChanged(changed) {
      if (changed) clearDrag();
      if (changed && onFoot(nav.mode))
        perspective(document.fullscreenElement ? false : perspectives[nav.mode], false);
      if (nav.mode === 'orbit') unlock();
      else sync();
    },
  };
}
