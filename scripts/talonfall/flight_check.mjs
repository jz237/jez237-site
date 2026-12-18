// Browser regression for the automatic cameras and practice routes. No live score submissions.
import assert from 'node:assert/strict';
import path from 'node:path';
import { startStaticServer, launchBrowser, mockScoreEndpoint, OUT_DIR } from './_server.mjs';

const site = process.env.TF_LIVE ? { url: 'https://jez237.com', close() {} } : await startStaticServer();
const browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, reducedMotion: 'no-preference' });
  const scores = await mockScoreEndpoint(page);
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  page.on('console', msg => { if (msg.type() === 'error' && /shader|webgl|uncaught/i.test(msg.text())) errors.push(msg.text()); });
  await page.goto(site.url + '/games/2026-12-10/talonfall/');
  await page.waitForFunction(() => window.__TALONFALL?.getRenderer().flight);
  const snap = name => page.screenshot({ path: path.join(OUT_DIR, name + '.png') });
  const waitFor = (axis, target) => page.waitForFunction(([axis, target]) =>
    window.__TALONFALL.getRenderer().flight[axis] === target, [axis, target], { timeout: 12000 });
  const pos = () => page.evaluate(() => {
    const tf = window.__TALONFALL, p = tf.getSim().state.players[0], rr = tf.getRenderer();
    return { ...rr.projectToScreen(p.x, 6.5, p.z), altitude: rr.camera.position.y, mode: rr.flight.mode };
  });
  const hold = async code => {
    await page.keyboard.down(code);
    await page.waitForTimeout(260);
    await page.keyboard.up(code);
  };
  await page.click('#btn-flight'); await page.click('#btn-side-run');
  await waitFor('wanted', 'side');
  assert.ok(await page.evaluate(() => window.__TALONFALL.getRenderer().flight.side < 1));
  await waitFor('side', 1);
  const p = await pos();
  assert.ok(p.inView);
  await snap('side-flight');
  await hold('ArrowUp');
  const higher = await pos();
  assert.ok(higher.y < p.y - 12);
  await hold('ArrowRight');
  assert.ok((await pos()).x > higher.x + 12);
  await page.keyboard.press('f');
  await waitFor('side', 0);
  assert.equal((await pos()).mode, 'top');
  await page.click('#btn-view');
  await waitFor('chase', 1);
  await page.click('#btn-view');
  await waitFor('eye', 1);
  assert.ok((await pos()).altitude < 9);
  await page.evaluate(() => window.__TALONFALL.returnToTitle());
  await page.click('#btn-flight'); await page.click('#btn-cockpit-run');
  await waitFor('eye', 1);
  await snap('cockpit');
  await hold('e');
  await page.waitForFunction(() => window.__TALONFALL.getSim().state.players[0].morphT > 0.95);
  assert.ok((await pos()).altitude < 6);
  await page.keyboard.press('f');
  await waitFor('eye', 0);
  assert.ok((await pos()).altitude > 25);
  await page.evaluate(() => window.__TALONFALL.returnToTitle());
  await page.click('#btn-flight'); await page.click('#btn-chase-run');
  await waitFor('wanted', 'chase');
  await page.waitForFunction(() => {
    const flight = window.__TALONFALL.getRenderer().flight;
    return flight.chase > 0.15 && flight.chase < 0.95;
  });
  await waitFor('chase', 1);
  const chase = await pos();
  assert.equal(chase.mode, 'chase');
  assert.ok(chase.inView && chase.y > 380 && chase.y < 630);
  assert.ok(chase.altitude > 9 && chase.altitude < 17);
  const cam = () => page.evaluate(() => {
    const tf = window.__TALONFALL, rr = tf.getRenderer(), p = tf.getSim().state.players[0];
    return { x: rr.camera.position.x, z: rr.camera.position.z, dx: rr.camera.position.x - p.x,
      dz: rr.camera.position.z - p.z, ahead: rr.projectToScreen(p.x, 6.5, p.z - 22) };
  });
  const start = await cam();
  assert.ok(start.dz > 6 && start.ahead.inView && start.ahead.y < chase.y - 90);
  await snap('chase');
  await hold('ArrowRight');
  await page.waitForTimeout(350);
  const turn = await cam();
  assert.ok(turn.x > start.x + 1 && Math.abs(turn.dx) < 1.5);
  await hold('ArrowUp');
  await page.waitForTimeout(350);
  const move = await cam();
  assert.ok(move.z < turn.z - 1 && move.dz > 6);
  await hold('e');
  await page.waitForFunction(() => window.__TALONFALL.getSim().state.players[0].morphT > 0.95);
  await page.waitForTimeout(300);
  assert.ok((await pos()).altitude < chase.altitude - 1);
  await page.keyboard.press('f');
  await waitFor('eye', 1);
  assert.equal((await pos()).mode, 'cockpit');
  // Cross stage edges using the track's world-space bounds.
  const jump = (i, edge, coop = false) => page.evaluate(([i, edge, coop]) => {
    const tf = window.__TALONFALL;
    if (!edge) tf.startRun({ mode: coop ? 'coop' : 'practice', coop, seed: 434, ranked: false });
    const st = tf.getSim().state;
    st.worldZ = st.maxWorldZ = tf.getRenderer().terrain.stageSpan(1, i)[edge] + (edge ? 12 : 62);
    st.players[0].invuln = 20;
  }, [i, edge, coop]);
  await jump(0, 0);
  await waitFor('chase', 1);
  assert.ok((await pos()).inView);
  await snap('machine-hall');
  await jump(0, 1);
  await waitFor('chase', 0);
  await jump(1, 0);
  await waitFor('eye', 1);
  await snap('tunnel');
  await jump(1, 1);
  await waitFor('eye', 0);
  await jump(2, 0);
  await waitFor('side', 1);
  await jump(2, 1);
  await waitFor('side', 0);
  await jump(1, 0, true);
  await page.waitForFunction(() => window.__TALONFALL.getSim().state.stage === 'tunnel');
  await waitFor('wanted', 'top');
  await page.evaluate(() => window.__TALONFALL.jumpRegion(3, 1));
  await waitFor('wanted', 'top');
  assert.equal(scores.getPostHits(), 0);
  assert.deepEqual(errors, []);
  console.log(await page.evaluate(() => window.__TALONFALL.VERSION), 'Flight cameras, steering, form change, exits and shared view passed at', site.url);
} finally {
  await browser.close();
  await site.close();
}
