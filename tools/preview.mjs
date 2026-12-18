// Local browser smoke tests. No server or account required.
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { mkdirSync } from 'node:fs';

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
      ...document.querySelectorAll('header button,.side>button,.side .column button,#station>button,#mini'),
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
  assert.ok((await page.locator('.pin:visible').count()) >= 2);
  await checkViewport(page);
  if (!touch) await shot(page, 'axis');
  await click('#reset');
  assert.equal(await title(), '全校总览');
  if (!touch) await shot(page, 'campus');
  await click('#mini');
  assert.equal(await page.locator('#results button').count(), 36);
  await click('[data-scale="1.3"]');
  await click('[data-scale="1"]');
  await click('#categories button:has-text("园林")');
  assert.ok((await page.locator('#results button').count()) >= 3);
  await click('#results button:has-text("中兴湖")');
  assert.equal(await title(), '中兴湖');
  await click('#find');
  await page.fill('#query', '图书馆');
  await press('Enter');
  await render(page);
  assert.equal(await title(), '念慈楼');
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
  if (!touch) await shot(page, 'longmen');
  else assert.ok(await page.isVisible('#stick'));
  await page.keyboard.down('w');
  await page.waitForTimeout(230);
  await page.keyboard.up('w');
  await press('2');
  assert.equal(await mode(), 'bike');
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
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  console.log('No browser errors or HTTP requests');
} finally {
  await browser.close();
}
