// Local browser smoke tests. No server or account required.
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { mkdirSync } from 'node:fs';
import { allPlaces } from '../src/places.js';

const url = new URL('../index.html', import.meta.url).href;
const out = fileURLToPath(new URL('../docs/views/', import.meta.url));
const update = process.argv.includes('--images');
if (update) mkdirSync(out, { recursive: true });
const options = { headless: true, args: ['--enable-unsafe-swiftshader'] };
if (process.env.SHS_BROWSER) options.executablePath = process.env.SHS_BROWSER;
else options.channel = 'chrome';
const browser = await chromium.launch(options);
const errors = [],
  external = [];
async function open(width, height, touch = false, params = '', still = true) {
  const p = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: 1,
    hasTouch: touch,
    isMobile: touch,
    reducedMotion: still ? 'reduce' : 'no-preference',
    locale: 'zh-CN',
  });
  p.on('pageerror', (e) => errors.push(e.stack));
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  p.on('request', (req) => {
    if (/^https?:/.test(req.url())) external.push(req.url());
  });
  await p.goto(url + params);
  await p.waitForSelector('body[data-ready=true]', { state: 'attached', timeout: 25000 });
  await p.waitForSelector('#loading[hidden]', { state: 'attached' });
  return p;
}
const render = (page) =>
  page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
  );
async function shot(page, name) {
  await render(page);
  if (update) await page.screenshot({ path: out + name + '.jpg', quality: 94 });
}
// At a few resolutions a half-pixel error in depth reconstruction used to leave bands
// across the flat background. Check neighbouring rows on the clear part of the canvas.
async function checkShading(page) {
  for (const [width, height] of [
    [1366, 768],
    [1024, 768],
    [1440, 900],
    [1890, 948],
    [1267, 911],
  ]) {
    await page.setViewportSize({ width, height });
    await render(page);
    const strip = await page.screenshot({
      clip: { x: Math.floor(width * 0.33), y: 10, width: Math.floor(width * 0.34), height: 70 },
    });
    const delta = await page.evaluate(async (encoded) => {
      const data = Uint8Array.from(atob(encoded), (s) => s.charCodeAt(0));
      const bmp = await createImageBitmap(new Blob([data], { type: 'image/png' }));
      const c = new OffscreenCanvas(bmp.width, bmp.height).getContext('2d');
      c.drawImage(bmp, 0, 0);
      const img = c.getImageData(0, 0, bmp.width, bmp.height);
      let worst = 0,
        last;
      for (let y = 0; y < img.height; y++) {
        let avg = 0;
        for (let x = 0; x < img.width; x++) avg += img.data[(y * img.width + x) * 4 + 1] / img.width;
        if (y) worst = Math.max(worst, Math.abs(avg - last));
        last = avg;
      }
      return worst;
    }, strip.toString('base64'));
    assert.ok(delta < 3, 'Horizontal bands at ' + width + 'x' + height + ' (' + delta + ')');
  }
  console.log('Shading across viewport sizes passed');
}
async function checkViewport(page) {
  const invalid = await page.evaluate(() => {
    const buttons = [
      ...document.querySelectorAll('header button,#repo,.side>button,.side .column button,#station>button,#mini'),
    ].filter((b) => b.offsetWidth);
    return buttons
      .filter((b, i) => {
        const r = b.getBoundingClientRect();
        if (r.left < 0 || r.top < 0 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) return true;
        return buttons.slice(i + 1).some((other) => {
          const a = other.getBoundingClientRect();
          return (
            Math.min(a.right, r.right) - Math.max(a.left, r.left) > 2 &&
            Math.min(a.bottom, r.bottom) - Math.max(a.top, r.top) > 2
          );
        });
      })
      .map((e) => e.id || e.dataset.mode);
  });
  assert.deepEqual(invalid, [], 'overlapping controls ' + JSON.stringify(page.viewportSize()));
}
async function run(page, touch) {
  const press = (key) => page.keyboard.press(key);
  const click = async (s) => {
    if (touch) await page.tap(s);
    else await page.click(s);
    await render(page);
  };
  const title = () => page.textContent('#current');
  const mode = () => page.getAttribute('body', 'data-mode');
  assert.equal(await title(), '校园中轴');
  assert.equal(await mode(), 'orbit');
  assert.equal(await page.getAttribute('#repo', 'href'), 'https://github.com/KevinTan0520/Virtual-SHS');
  assert.ok(await page.isVisible('#repo'));
  assert.equal(await page.getAttribute('#repo', 'target'), '_blank');
  assert.ok((await page.locator('.pin:visible').count()) >= 2);
  await checkViewport(page);
  if (!touch) await shot(page, 'axis');
  await click('#reset');
  assert.equal(await title(), '全校总览');
  if (!touch) await shot(page, 'campus');
  await click('#mini');
  assert.equal(await page.locator('#results button').count(), allPlaces.length);
  await click('[data-scale="1.3"]');
  await click('[data-scale="1"]');
  await click('#categories button:has-text("园林")');
  assert.ok((await page.locator('#results button').count()) >= 3);
  await click('#results button:has-text("中兴湖")');
  assert.equal(await title(), '中兴湖');
  await click('#find');
  await page.fill('#query', '中兴亭');
  await press('Enter');
  await render(page);
  assert.equal(await title(), '九曲桥');
  await click('#find');
  await page.fill('#query', '图书馆');
  await press('Enter');
  await render(page);
  assert.equal(await title(), '念慈楼');
  await click('#find');
  await page.fill('#query', '方位');
  assert.equal(await page.locator('#results button').count(), 9);
  await press('Enter');
  await render(page);
  assert.equal(await title(), '方位 1 · 逸夫楼西门');
  await click('#prev');
  assert.equal(await title(), '方位 9 · 宿舍区附楼');
  await click('#next');
  assert.equal(await title(), '方位 1 · 逸夫楼西门');
  await press('g');
  await page.fill('#query', '龙门楼');
  await press('Enter');
  await render(page);
  assert.equal(await title(), '龙门楼');
  await click('#layers');
  await click('[data-style=clay]');
  await click('#showTrees');
  assert.equal(await page.isChecked('#showTrees'), false);
  await click('[data-dismiss]');
  if (!touch) await shot(page, 'massing');
  await click('#layers');
  await click('[data-style=day]');
  await click('#showTrees');
  await click('[data-dismiss]');
  await click('#modes [data-mode=walk]');
  assert.equal(await mode(), 'walk');
  await click('#perspective');
  assert.match(await page.getAttribute('#perspective', 'aria-label'), /第一人称/);
  await click('#perspective');
  if (!touch) await shot(page, 'longmen');
  else assert.ok(await page.isVisible('#stick'));
  await page.keyboard.down('w');
  await page.waitForTimeout(230);
  await page.keyboard.up('w');
  await press('2');
  assert.equal(await mode(), 'bike');
  assert.ok(await page.isVisible('#rideInfo'));
  await checkViewport(page);
  await click('#options');
  assert.ok(await page.isVisible('#preferences'));
  await click('#invertX');
  await click('#defaults');
  assert.equal(await page.isChecked('#invertX'), false);
  await click('#done');
  await press('3');
  assert.equal(await mode(), 'fly');
  if (touch) {
    assert.ok(await page.isVisible('#elevator'));
    const r = await page.locator('#stick').boundingBox();
    await page.mouse.move(r.x + 50, r.y + 50);
    await page.mouse.down();
    await page.mouse.move(r.x + 60, r.y + 19);
    await render(page);
    await page.mouse.up();
  }
  await press('0');
  assert.equal(await mode(), 'orbit');
  await press('r');
  await render(page);
  await page.mouse.move(196, 269);
  await page.mouse.down();
  await page.mouse.move(255, 245, { steps: 4 });
  await page.mouse.up();
  await page.mouse.wheel(0, -170);
  await render(page);
  await click('#compass');
  await click('#tour');
  assert.equal(await page.getAttribute('#tour', 'aria-label'), '暂停导览');
  await click('#tour');
  assert.equal(await page.getAttribute('#tour', 'aria-label'), '开始自动导览');
  await click('#where');
  await click('[data-pick=west]');
  assert.equal(await title(), '西楼');
  if (!touch) await shot(page, 'west');
  await press('m');
  if (!touch) await shot(page, 'map');
  await click('#directory .close-modal');
  await click('#help');
  await click('#instructions .close-modal');
  await press('h');
  assert.equal(await page.locator('#modes').isVisible(), false);
  await press('h');
  assert.equal(await page.locator('#modes').isVisible(), true);
  console.log(touch ? 'touch layout' : 'desktop layout', 'passed');
}

async function checkControls(p) {
  const press = (key) => p.keyboard.press(key);
  const locked = async (active) => {
    await p.waitForFunction(
      (want) => !!document.pointerLockElement === want && document.body.classList.contains('locked') === want,
      active,
      { timeout: 5500 },
    );
  };
  const compass = () =>
    p.locator('#compass svg').evaluate((el) => parseFloat(el.style.transform.split('(')[1]));
  const turn = async () => {
    const before = await compass();
    await p.mouse.move(510, 376);
    await p.mouse.move(600, 370);
    await render(p);
    return (await compass()) - before;
  };
  await press('o');
  await p.focus('#sensitivity');
  await press('End');
  assert.equal(await p.textContent('#sensitivityValue'), '250%');
  await p.click('#invertX');
  await p.click('#invertY');
  await p.click('#bob');
  await p.click('#done');
  await p.reload();
  await p.waitForSelector('#loading[hidden]', { state: 'attached' });
  assert.equal(await p.inputValue('#sensitivity'), '250');
  assert.equal(await p.isChecked('#invertX'), true);
  assert.equal(await p.isChecked('#invertY'), true);
  assert.equal(await p.isChecked('#bob'), false);
  await p.mouse.move(510, 376);
  await press('f');
  await locked(true);
  assert.equal(await p.getAttribute('body', 'data-mode'), 'walk');
  assert.equal(await p.evaluate(() => !!document.fullscreenElement), true);
  assert.equal(await p.isVisible('#reticle'), true);
  await render(p);
  const inverted = await turn();
  assert.ok(inverted > 1, 'Expected inverted horizontal look, got ' + inverted);
  await press('o');
  await locked(false);
  await p.click('#defaults');
  assert.equal(await p.inputValue('#sensitivity'), '100');
  await p.click('#done');
  await p.click('#resume');
  await locked(true);
  await p.mouse.move(510, 376);
  await render(p);
  const normal = await turn();
  assert.ok(normal < -1, 'Expected standard horizontal look, got ' + normal);
  await press('v');
  assert.equal(await p.isVisible('#reticle'), false);
  await press('2');
  await locked(true);
  assert.ok(await p.isVisible('#reticle'));
  await p.keyboard.down('w');
  await p.waitForFunction(() => Number(document.querySelector('#kmh').textContent) > 3);
  await p.keyboard.up('w');
  await p.keyboard.down('Space');
  await p.waitForFunction(() => Number(document.querySelector('#kmh').textContent) === 0);
  await p.keyboard.up('Space');
  await press('Tab');
  await locked(false);
  await p.click('#resume');
  await locked(true);
  await press('m');
  await locked(false);
  assert.ok(await p.isVisible('#directory'));
  await p.click('#directory .close-modal');
  await p.click('#view', { position: { x: 440, y: 425 } });
  await locked(true);
  await press('0');
  await locked(false);
  assert.equal(await p.getAttribute('body', 'data-mode'), 'orbit');
  await press('1');
  await locked(true);
  await press('f');
  await locked(false);
  await p.waitForFunction(() => !document.fullscreenElement);
  for (const [term, name] of [
    ['LAWSON', '校内罗森'],
    ['蓝色阳伞', '校内罗森'],
    ['食堂', '本部食堂'],
    ['体育馆', '体育馆'],
    ['西楼平台', '西楼平台'],
    ['屋顶草坪', '羽毛球馆'],
    ['羽毛球馆外梯', '体育连廊'],
    ['网球中心', '网球中心'],
    ['中兴楼门厅', '中兴楼门厅'],
    ['影视传媒中心', '影视媒体中心'],
    ['影视媒体中心', '影视媒体中心'],
    ['音乐戏剧中心', '音乐戏剧中心'],
    ['游泳馆与乒乓馆', '室内游泳馆'],
    ['上中路400号', '南门'],
    ['百色路989号', '北门'],
    ['五人制足球场', '东区球场'],
    ['方位 1', '方位 1 · 逸夫楼西门'],
    ['方位 6', '方位 6 · 宿舍 1D 入口'],
    ['补拍9', '方位 9 · 宿舍区附楼'],
    ['排球场', '排球场'],
  ]) {
    await press('g');
    await p.fill('#query', term);
    await press('Enter');
    await render(p);
    assert.equal(await p.textContent('#current'), name);
  }
  console.log('Settings, pointer lock, fullscreen, motion, store and gym search passed');
}

async function featureImages() {
  for (const [name, params, drag, scroll] of [
    ['quality-dusk', 'quality=high&view=bridge&mode=walk&style=dusk'],
    ['quality-rider', 'quality=high&view=axis&mode=bike&third=1'],
    ['quality-south', 'quality=high&view=south'],
    ['quality-north', 'quality=high&view=north'],
    ['quality-north-wall', 'quality=high&view=north&mode=fly'],
    ['quality-field', 'quality=high&view=field'],
    ['zhongxing-hall', 'view=zhongxing-hall&mode=walk&third=1'],
    ['student', 'view=longmen&mode=walk&third=1', [603, 60], -96],
    ['rider', 'view=longmen&mode=bike&third=1', [-528, -13], -116],
    ['handlebars', 'view=axis&mode=bike&third=0'],
    ['dining', 'view=dining&mode=walk'],
    ['gym', 'view=gym&mode=walk'],
    ['lawson', 'view=lawson&mode=walk'],
    ['umbrellas', 'view=lawson'],
    ['track-south', 'view=track&mode=walk'],
    ['west-deck', 'view=west-deck'],
    ['lake-bridge', 'view=bridge'],
    ['bridge-walk', 'view=bridge&mode=walk'],
    ['west-field', 'view=west&mode=walk'],
    ['west-courts', 'view=courts&mode=walk'],
    ['west-garden', 'view=west-deck&mode=walk'],
    ['west-roof', 'view=badminton'],
    ['west-stairs', 'view=sports-link'],
    ['west-end', 'view=sports-link&mode=fly'],
    ['west-link', 'view=sports-link&mode=walk'],
  ]) {
    const p = await open(name.startsWith('quality-') ? 1600 : 1440, 900, false, '?ui=0&' + params);
    if (drag) {
      await p.mouse.move(720 - drag[0] / 2, 450);
      await p.mouse.down();
      await p.mouse.move(720 + drag[0] / 2, 450 + drag[1]);
      await p.mouse.up();
      await p.mouse.wheel(0, scroll);
    }
    await shot(p, name);
    await p.close();
  }
  const north = await open(393, 852, true, '?view=north');
  await north.tap('#pan');
  await shot(north, 'touch-pan');
  await north.close();
}

// Send two touch contacts to Chromium, including one on the label
// layer. A mouse drag in a touch viewport cannot exercise this interaction.
async function checkTouchOrbit(page) {
  const session = await page.context().newCDPSession(page);
  const send = (type, points) =>
    session.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: points.map(([x, y], id) => ({ x, y, id })),
    });
  const drag = async (start, delta, end = 'touchEnd') => {
    await send('touchStart', start);
    for (let j = 1; j <= 4; j++)
      await send(
        'touchMove',
        start.map(([x, y], i) => [x + (delta[i][0] * j) / 4, y + (delta[i][1] * j) / 4]),
      );
    await send(end, []);
    await render(page);
  };
  const heading = () => page.locator('#compass svg').evaluate((el) => el.style.transform);
  const marker = page.locator('.pin[data-place="longmen"]');
  const point = async () => {
    const b = await marker.boundingBox();
    assert.ok(b, 'Longmen marker visible');
    return [Math.round(b.x + b.width / 2), Math.round(b.y + b.height / 2)];
  };
  const reset = async () => {
    await page.keyboard.press('r');
    await render(page);
  };
  try {
    await reset();
    const [x, y] = await point(),
      north = await heading();
    const moved = async () => {
      const [u, v] = await point();
      assert.ok(Math.abs(u - x - 36) < 6 && Math.abs(v - y - 36) < 7, 'pan follows both axes');
      assert.equal(await heading(), north, 'parallel drag must not rotate');
    };
    for (const points of [
      [
        [94, 343],
        [217, 343],
      ],
      [
        [x, y],
        [x, y + 110],
      ],
      [
        [x, y + 110],
        [x, y],
      ],
    ]) {
      await drag(points, [
        [36, 36],
        [36, 36],
      ]);
      await moved();
      await reset();
    }
    await page.tap('#pan');
    assert.equal(await page.getAttribute('#pan', 'aria-pressed'), 'true');
    await drag([[x, y]], [[36, 36]]);
    await moved();
    await page.tap('#pan');
    assert.equal(await page.getAttribute('#pan', 'aria-pressed'), 'false');
    await drag([[88, 350]], [[36, 0]], 'touchCancel');
    assert.notEqual(await heading(), north, 'single-finger rotation restored');
    await reset();
    await drag(
      [
        [120, 350],
        [270, 350],
      ],
      [
        [-36, 0],
        [36, 0],
      ],
    );
    assert.equal(await heading(), north);
    const [u, v] = await point();
    assert.ok(Math.hypot(u - 196, v - 426) > Math.hypot(x - 196, y - 426) * 1.25, 'pinch zoom');
    await reset();
    await marker.tap();
    await render(page);
    assert.equal(await page.textContent('#current'), '龙门楼', 'stationary touch still visits a pin');
    await reset();
    console.log('Bird’s-eye two-finger pan, label drag, pan toggle, rotation and pinch passed');
  } finally {
    await session.detach();
  }
}

async function checkSmallScreens(page) {
  await page.keyboard.press('2');
  for (const [width, height] of [
    [320, 568],
    [375, 812],
    [568, 320],
    [844, 390],
  ]) {
    await page.setViewportSize({ width, height });
    await render(page);
    await checkViewport(page);
    await page.tap('#options');
    const bounds = await page.locator('#done').boundingBox();
    assert.ok(bounds.y >= 0 && bounds.y + bounds.height <= height, 'Unreachable settings at ' + width);
    await page.tap('#done');
    await page.tap('#where');
    // The bicycle joystick and the right toolbar must not eat taps on the menu.
    await page.tap('[data-pick=gym]', { timeout: 3000 });
    assert.equal(await page.textContent('#current'), '体育馆');
    await page.tap('#where');
    await page.tap('[data-pick=lawson]', { timeout: 3000 });
    assert.equal(await page.textContent('#current'), '校内罗森');
  }
}

async function checkFallback() {
  const p = await open(1080, 720, false, '?mode=walk&view=longmen');
  await p.addInitScript(() => {
    Object.defineProperty(HTMLCanvasElement.prototype, 'requestPointerLock', {
      value: () => Promise.reject(new Error('lock denied')),
    });
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('no storage');
      },
    });
  });
  await p.reload();
  await p.waitForSelector('#loading[hidden]', { state: 'attached' });
  await p.keyboard.press('f');
  await p.waitForFunction(() => document.fullscreenElement && !document.pointerLockElement);
  await render(p);
  const heading = () => p.locator('#compass svg').evaluate((el) => el.style.transform);
  const before = await heading();
  await p.mouse.move(405, 290);
  await p.mouse.down();
  await p.mouse.move(510, 335);
  await p.mouse.up();
  await render(p);
  assert.notEqual(await heading(), before);
  await p.keyboard.press('o');
  await p.click('#invertY');
  assert.equal(await p.isChecked('#invertY'), true);
  await p.close();
}

try {
  const desktop = await open(1440, 900);
  await run(desktop, false);
  for (const [width, height] of [
    [1280, 720],
    [1041, 750],
    [1024, 768],
    [831, 550],
    [760, 600],
    [712, 480],
  ]) {
    await desktop.setViewportSize({ width, height });
    await render(desktop);
    await checkViewport(desktop);
  }
  await desktop.close();
  const phone = await open(393, 852, true);
  await run(phone, true);
  await checkTouchOrbit(phone);
  for (const [width, height] of [
    [360, 800],
    [320, 625],
    [390, 840],
    [844, 390],
    [667, 375],
    [568, 320],
  ]) {
    await phone.setViewportSize({ width, height });
    await render(phone);
    await checkViewport(phone);
  }
  await checkSmallScreens(phone);
  await phone.close();
  const landing = await open(1440, 900, false, '?view=lake&mode=walk', false);
  assert.equal(await landing.textContent('#current'), '中兴湖');
  assert.equal(await landing.getAttribute('body', 'data-mode'), 'walk');
  await landing.keyboard.press('h');
  await shot(landing, 'lake');
  await landing.keyboard.press('h');
  await landing.keyboard.press('r');
  await landing.waitForTimeout(1350);
  assert.equal(await landing.textContent('#current'), '全校总览');
  assert.ok((await landing.locator('.pin:visible').count()) > 4);
  await landing.close();
  const shading = await open(1366, 768, false, '?view=campus&ui=0&city=0');
  await checkShading(shading);
  await shading.close();
  const controls = await open(1366, 768);
  await checkControls(controls);
  await controls.close();
  await checkFallback();
  if (update) await featureImages();
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  console.log('No browser errors or HTTP requests');
} finally {
  await browser.close();
}
