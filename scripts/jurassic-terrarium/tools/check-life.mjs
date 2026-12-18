// Test the generated demo locally with a fresh, non-persistent Playwright profile.
// node tools/check-life.mjs [--phone] [--channel chrome]
import { chromium } from 'playwright';
import { existsSync } from 'node:fs';
import { extname, join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const channel = process.argv.indexOf('--channel');
const phone = process.argv.includes('--phone');
const root = fileURLToPath(new URL('../../../demos/jurassic-terrarium/', import.meta.url));
const browser = await chromium.launch({
  channel: channel > -1 ? process.argv[channel + 1] : undefined,
  headless: true,
  args:
    process.platform === 'win32' ? ['--enable-gpu', '--use-angle=d3d11'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const page = await browser.newPage({
  viewport: phone ? { width: 390, height: 844 } : { width: 1400, height: 820 },
  isMobile: phone,
  hasTouch: phone,
});
const errors = [];
const origin = 'http://terrarium.local';
const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.glb': 'model/gltf-binary',
  '.skin': 'application/octet-stream',
  '.json': 'application/json',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text().slice(0, 350));
});
await page.route('**/*', (route) => {
  const url = new URL(route.request().url());
  if (url.origin !== origin) return route.abort();
  const file = join(root, decodeURIComponent(url.pathname) === '/' ? 'index.html' : decodeURIComponent(url.pathname));
  if (!file.startsWith(root.endsWith(sep) ? root : root + sep) || !existsSync(file)) return route.fulfill({ status: 404 });
  return route.fulfill({ path: file, contentType: types[extname(file)] || 'application/octet-stream' });
});
const ready = () =>
  page.waitForFunction(() => window.__dinos?.loadDone && document.body.classList.contains('ready'), null, { timeout: 100000 });
const jump = (delta, steps = 8) =>
  page.evaluate(
    ([delta, steps]) => {
      const m = window.__dinos;
      m.nest.t = m.nest.hatchAt + delta;
      for (let i = 0; i < steps; i++) m.update(1 / 30);
      m.guide.refresh();
    },
    [delta, steps],
  );
const status = () =>
  page.evaluate(() => {
    const m = window.__dinos;
    return {
      parent: m.mother.displayName,
      gen: m.family.generation,
      count: m.dinos.length,
      young: m.family.young.map((d) => [d.displayName, d.parent.displayName, Math.round(d.k * 100)]),
      selected: m.guide.follow?.identity,
      err: window.__wg.errors,
    };
  });
try {
  await page.goto(origin + '/?quality=low&view=valley&paused');
  await ready();
  assert.equal((await status()).count, 9);
  await jump(-6);
  await page.locator('.jt-jump').click();
  assert.equal((await status()).selected, 'nest');
  await jump(12);
  await page.locator('[data-a=details]').click();
  await page.locator('[data-a=young]').click();
  assert.equal((await status()).selected, 'triceratops-2-0');
  await jump(135);
  const saved = await status();
  assert.equal(saved.count, 12);
  assert.equal(saved.young[0][0], 'Pip');
  await page.evaluate(() => window.__dinos.family.save());
  await page.reload();
  await ready();
  assert.deepEqual((await status()).young, saved.young);
  await jump(456);
  const stats = await page.evaluate(() => {
    const m = window.__dinos;
    const last = new Map();
    let maxTurn = 0,
      minHeight = Infinity,
      peak = 0;
    for (let i = 0; i < 960; i++) {
      m.update(1 / 30);
      peak = Math.max(peak, m.dinos.length);
      for (const d of m.dinos) {
        const v = d.pos;
        if (!Number.isFinite(v.x + v.y + v.z + d.heading)) throw Error('invalid pose');
        if (d.sp.flyer) minHeight = Math.min(minHeight, v.y - m.ctx.terrain.height(v.x, v.z));
        const dh = d.heading - (last.get(d) ?? d.heading);
        maxTurn = Math.max(maxTurn, 30 * Math.abs(Math.atan2(Math.sin(dh), Math.cos(dh))));
        last.set(d, d.heading);
      }
    }
    m.family.save();
    return { maxTurn, minHeight, peak };
  });
  assert.ok(stats.maxTurn <= 3.11);
  assert.ok(stats.minHeight > -0.04);
  assert.equal(stats.peak, 12);
  assert.equal((await status()).gen, 2);
  await page.reload();
  await ready();
  assert.equal((await status()).parent, 'Pip');
  await jump(12);
  const next = await status();
  assert.equal(next.young[0][0], 'Juniper');
  assert.equal(next.count, 12);
  assert.deepEqual(next.err, []);
  assert.deepEqual(errors, []);
  console.log('Nest, camera, hatching, persistence, movement and next generation passed.', stats);
} finally {
  await browser.close();
}
