// Browser checks for the Vesper Run. Use normal controls for launch, maneuvers,
// pause and hangar changes. Fast-forward the longer sections through fixed steps.
import assert from 'node:assert/strict';
import path from 'node:path';
import { startStaticServer, launchBrowser, mockScoreEndpoint, OUT_DIR } from './_server.mjs';

const site = process.env.TF_LIVE ? { url: 'https://jez237.com', close() {} } : await startStaticServer();
const browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const scores = await mockScoreEndpoint(page);
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  page.on('console', msg => { if (msg.type() === 'error' && /shader|webgl|uncaught/i.test(msg.text())) errors.push(msg.text()); });
  await page.goto(site.url + '/games/2026-12-10/talonfall/');
  await page.waitForFunction(() => window.__TALONFALL?.getFlightRun);
  const snap = name => page.screenshot({ path: path.join(OUT_DIR, name + '.png') });
  const launch = async () => {
    await page.click('#av-launch');
    await page.waitForFunction(() => window.__TALONFALL.getFlightRun()?.a.s > 4);
  };
  await page.click('#btn-flight'); await page.click('#btn-arcade');
  await page.click('#av-paints button[aria-label="Ocean blue"]');
  await page.waitForFunction(() => document.querySelector('#av-preview').width > 300);
  assert.equal(await page.locator('#av-wings button:disabled').count(), 2);
  await snap('hangar');
  await launch();
  await page.keyboard.down('b');
  await page.waitForFunction(() => window.__TALONFALL.getFlightRun().a.thrust > .7);
  await page.keyboard.up('b');
  await page.keyboard.press('r');
  await page.waitForFunction(() => window.__TALONFALL.getFlightRun().a.rolling > .1);
  await page.keyboard.press('f');
  await page.waitForFunction(() => window.__TALONFALL.getFlightRun().a.view === 'chase');
  await page.click('#av-view');
  await page.waitForFunction(() => window.__TALONFALL.getFlightRun().a.eye === 1);
  await page.click('#av-pause');
  const clock = () => page.evaluate(() => window.__TALONFALL.getFlightRun().a.time);
  const frozen = await clock();
  await page.waitForTimeout(250);
  assert.equal(await clock(), frozen);
  await page.click('#av-resume');
  await page.waitForFunction(t => window.__TALONFALL.getFlightRun().a.time > t, frozen);
  await page.click('#av-pause');
  await page.click('#av-retry');
  for (const [distance, expected] of [[1050,'chase'], [1900,'cockpit'], [2820,'side'], [3750,'boss'], [4060,'escape'], [4377,'escape']]) {
    const state = await page.evaluate(distance => {
      const run = window.__TALONFALL.getFlightRun(), { a } = run, branch = 1;
      for (let i = 0; a.s < distance && i < 11000 && a.phase !== 'lost'; i++) {
        const aim = a.phase === 'boss' ? a.targets.find(e => e.hp > 0) : a.hoops.find(e => !e.checked);
        const steer = x => Math.max(-1, Math.min(1, x * .33));
        const mx = a.s > 720 && a.s < 761 ? branch : aim ? steer(aim.x - a.x) : 0;
        const mz = aim ? steer(a.y - aim.y) : 0;
        run.step(1 / 60, { mx, mz, fire: true, special: a.hp < 3 && a.shots.some(b => b.foe), roll: i % 133 === 0 });
        a.fx.length = 0;
      }
      return a.phase === 'run' ? a.wanted : a.phase;
    }, distance);
    assert.equal(state, expected);
    if (distance < 4377) {
      await page.waitForTimeout(150);
      await snap('arcade-' + expected);
    }
  }
  await page.waitForSelector('#av-loadout:visible');
  assert.equal(await page.textContent('#av-result'), 'ARK CLEARED');
  await page.click('#av-loadout');
  await page.click('#av-wings button:nth-child(3)');
  await page.reload();
  await page.click('#btn-flight'); await page.click('#btn-arcade');
  assert.equal(await page.locator('#av-wings button:disabled').count(), 0);
  assert.equal(await page.getAttribute('#av-paints button[aria-label="Ocean blue"]', 'aria-pressed'), 'true');
  await launch();
  assert.equal(await page.evaluate(() => window.__TALONFALL.getFlightRun().a.wing), 2);
  await page.evaluate(() => {
    const run = window.__TALONFALL.getFlightRun();
    for (let i = 0; i < 12000 && run.a.phase !== 'lost'; i++) {
      run.step(1 / 60, { mx: 0, mz: 0 });
      run.a.fx.length = 0;
    }
  });
  await page.click('#av-continue');
  await page.waitForFunction(() => window.__TALONFALL.getFlightRun().a.s >= 825);
  assert.equal(await page.evaluate(() => window.__TALONFALL.getFlightRun().a.score), 0);
  await page.click('#av-pause');
  await page.click('#av-quit');
  await page.click('#btn-flight'); await page.click('#btn-chase-run');
  await page.keyboard.down('b');
  await page.waitForFunction(() => window.__TALONFALL.getSim().state.players[0].thrust > .3);
  await page.keyboard.up('b');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await page.waitForFunction(() => window.__TALONFALL.getSim().state.players[0].rollCd > 0);
  assert.equal(scores.getPostHits(), 0);
  assert.deepEqual(errors, []);
  console.log(await page.evaluate(() => window.__TALONFALL.VERSION), 'Arcade flight, unlocks, retry, campaign boost and roll passed at', site.url);
} finally {
  await browser.close();
  await site.close();
}
