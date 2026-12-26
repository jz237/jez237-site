// Validate actual picture changes without a GPU, then repeat without a video decoder.
// Requires Playwright and a portable build. No external requests are permitted.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { resolve } = require('node:path');
const url = pathToFileURL(resolve(process.argv[2])).href;
const chrome = process.env.LBS_CHROME || undefined;
async function test(mode) {
  const browser = await chromium.launch({
    headless: true,
    executablePath: chrome,
    args: ['--disable-gpu', '--disable-webgl'],
  });
  try {
    const p = await browser.newPage({ viewport: { width: 1104, height: 621 }, reducedMotion: 'reduce' });
    await p.context().setOffline(true);
    const issues = [];
    p.on('pageerror', (e) => issues.push(e.message));
    p.on('request', (r) => {
      if (/^https?:/.test(r.url())) issues.push(r.url());
    });
    p.on('console', (m) => {
      if (m.type() === 'error') issues.push(m.text().slice(0, 155));
    });
    if (mode === 'frames') {
      await p.addInitScript(() => {
        HTMLMediaElement.prototype.canPlayType = () => '';
      });
    }
    await p.goto(url, { timeout: 96000, waitUntil: 'domcontentloaded' });
    await p.waitForFunction(() => window.ready);
    assert(await p.evaluate(() => __deck.compatible && !document.getElementById('openingMotion').checked));
    await p.click('#beginBtn');
    await p.waitForFunction(() => __deck.R[0].s.t > 0.47 && __deck.auto);
    await p.keyboard.press('Space');
    const visit = async (scene, i, at) => {
      await p.evaluate(
        ({ scene, i, at }) => {
          const seek = document.getElementById('seek');
          seek.value = LBS.cues.find((c) => c.id === scene && c.i === i).start + at;
          seek.dispatchEvent(new Event('change', { bubbles: true }));
        },
        { scene, i, at },
      );
      await p.waitForFunction(
        ({ scene, i, at, mode }) => {
          const d = __deck,
            info = d.info(),
            c = LBS.cues.find((x) => x.id === scene && x.i === i);
          const time = c.start - LBS.cues.find((x) => x.id === scene).start + at;
          return (
            info.scene === scene &&
            info.beat === i &&
            d.media?.id === scene &&
            d.media.ready &&
            Math.abs(d.media.time - time) < 0.11 &&
            d.media.path === mode
          );
        },
        { scene, i, at, mode },
        { timeout: 19000 },
      );
    };
    await visit('tuesday', 0, 2.4);
    const start = await p.evaluate(() => document.querySelector('#stage').toDataURL('image/jpeg', 0.65));
    await p.keyboard.press('Space');
    await p.waitForFunction(() => __deck.R[5].s.since(0) > 3.36);
    await p.keyboard.press('Space');
    assert(
      start !== (await p.evaluate(() => document.querySelector('#stage').toDataURL('image/jpeg', 0.65))),
    );
    console.log(mode, 'moving image with operating system motion reduction enabled');
    await visit('tuesday', 1, 17);
    const stage = await p.locator('#stage').boundingBox();
    await p.mouse.move(stage.width * 0.32, stage.height * 0.58);
    await p.mouse.down();
    await p.mouse.move(stage.width * 0.53, stage.height * 0.72, { steps: 15 });
    await p.mouse.up();
    const ink = await p.evaluate(() => LBS.river.at(0.5));
    assert(await p.evaluate(() => LBS.river.changed && !__deck.auto));
    await visit('boat', 1, 13);
    if (mode === 'film') {
      // Emulate a driver reporting a moving clock with no new pictures.
      await p.evaluate(() => {
        const v = [...document.querySelectorAll('video')].find(
          (v) => v.readyState >= 2 && Math.abs(v.currentTime - __deck.media.time) < 0.2,
        );
        if (!v) throw Error('Missing boat decoder');
        v.getVideoPlaybackQuality = () => ({ totalVideoFrames: 38, droppedVideoFrames: 0 });
      });
      await p.keyboard.press('Space');
      await p.waitForFunction(() => __deck.media?.path === 'frames' && __deck.media.ready, null, {
        timeout: 6200,
      });
      const first = await p.evaluate(() => document.querySelector('#stage').toDataURL());
      await p.waitForTimeout(760);
      await p.keyboard.press('Space');
      assert.notEqual(await p.evaluate(() => document.querySelector('#stage').toDataURL()), first);
      console.log('PASS decoder stall recovered through timed pictures');
      await visit('tower', 1, 6);
      await p.evaluate(() => {
        const v = [...document.querySelectorAll('video')].find(
          (v) => v.readyState >= 2 && v.currentTime > 1,
        );
        if (!v) throw Error('Missing tower decoder');
        Object.defineProperties(v, { videoWidth: { value: 1 }, videoHeight: { value: 1 } });
        LBS.redraw();
      });
      await p.waitForFunction(() => __deck.media?.path === 'frames' && __deck.media.ready, null, {
        timeout: 6200,
      });
      const colors = await p.evaluate(() => {
        const g = document.querySelector('#stage').getContext('2d');
        return new Set(g.getImageData(259, 122, 512, 280).data).size;
      });
      assert(colors > 30, 'Missing picture detail after a one-pixel placeholder');
      console.log('PASS single-pixel decoder output replaced by a complete picture');
    }
    await visit('tuesday', 2, 17.1);
    await visit('selectall', 2, 19.46);
    await visit('selectall', 3, 22.35);
    await visit('selectall', 3, 37);
    await p.mouse.move(22, 302);
    await p.waitForTimeout(155);
    assert(await p.evaluate(() => LBS.gaze()[0] < -0.5));
    await p.waitForTimeout(1000);
    assert(await p.evaluate(() => Math.abs(LBS.gaze()[0]) < 0.012));
    await visit('futures', 2, 12);
    assert.equal(await p.evaluate(() => LBS.river.at(0.5)), ink);
    await visit('futures', 2, 20);
    const split = await p.evaluate(() => LBS.split);
    assert(split > 0.61);
    await p.mouse.move(stage.x + stage.width * split, stage.y + stage.height / 2);
    await p.mouse.down();
    await p.mouse.move(stage.width * 0.73, stage.height / 2);
    await p.mouse.up();
    assert(Math.abs((await p.evaluate(() => LBS.split)) - 0.73) < 0.01);
    await visit('futures', 2, 55);
    await visit('futures', 2, 69);
    assert(Math.abs((await p.evaluate(() => LBS.split)) - 0.73) < 0.01);
    console.log(mode, 'drawing, gaze, remembered river and draggable shoreline');
    await visit('questions', 2, 10);
    await p.click('[data-act=skip]');
    await p.waitForSelector('#reality');
    await p.click(mode === 'film' ? '#cancel' : '#apply');
    await p.evaluate(() => {
      LBS.coda.elapsed = 16.24;
      LBS.redraw();
    });
    await p.waitForSelector('#route:not([hidden])');
    assert.equal(await p.evaluate(() => LBS.river.at(0.5)), ink);
    assert.equal(await p.evaluate(() => LBS.engine.ctx.state), 'suspended');
    await p.evaluate(() => {
      LBS.coda.elapsed = 23.45;
      LBS.redraw();
    });
    await p.waitForFunction(
      (mode) =>
        __deck.media?.id === 'theater' &&
        __deck.media.path === mode &&
        __deck.media.ready &&
        __deck.media.time > 13.6,
      mode,
      { timeout: 42000 },
    );
    assert.equal(await p.evaluate(() => LBS.river.at(0.5)), ink);
    assert.equal(await p.evaluate(() => LBS.engine.ctx.state), 'suspended');
    await p.waitForSelector('#again');
    assert.deepEqual(issues, []);
    console.log(mode, 'silent animated ending and offline asset checks passed');
  } finally {
    await browser.close();
  }
}
(async () => {
  for (const mode of ['film', 'frames']) await test(mode);
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
