// scripts/talonfall/verify_browser.mjs
// Comprehensive headless Chrome verification:
// - ?test=1 self-test passes with ZERO console/page errors and ZERO real score POSTs
// - Captures: Region 1 spacing, all 5 bosses, live 3D cutscene, World Score Board, Trophy Room,
//   Phone Portrait (412x915) & Phone Landscape (915x412), plus original 1280x720 card artwork!
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { startStaticServer, launchBrowser, mockScoreEndpoint, OUT_DIR, REPO_ROOT } from './_server.mjs';

const srv = await startStaticServer();
const browser = await launchBrowser();

const errors = [];
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
page.on('console', (m) => { if (m.type() === 'error') errors.push(`console.error: ${m.text()}`); });
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
const scoreMock = await mockScoreEndpoint(page);

// 1. Run ?test=1 self-test
await page.goto(`${srv.url}/games/2026-12-10/talonfall/index.html?test=1`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => !!window.__TALONFALL_SELFTEST, { timeout: 15000 });
const selfTest = await page.evaluate(() => window.__TALONFALL_SELFTEST);
console.log('?test=1 Self-Test:', selfTest);
if (!selfTest.passed || scoreMock.getPostHits() !== 0) {
  console.error('FAIL: ?test=1 self-test failed or score POST leaked', { selfTest, postHits: scoreMock.getPostHits() });
  process.exit(1);
}

// 2. Load normal Title Screen -> verify World Leaderboard visible immediately -> screenshot
await page.goto(`${srv.url}/games/2026-12-10/talonfall/index.html`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => !!window.__TALONFALL);
await page.waitForTimeout(700);
await page.screenshot({ path: path.join(OUT_DIR, 'title_world_board.png') });

// 3. Open Trophy Room -> screenshot
await page.evaluate(() => window.__TALONFALL.openTrophyRoom());
await page.waitForTimeout(250);
await page.screenshot({ path: path.join(OUT_DIR, 'trophy_room.png') });

// 4. Region 1 Spacing Screenshot (early warm-up ~12s in) + Original Card Artwork Render!
await page.evaluate(() => {
  window.__TALONFALL.returnToTitle();
  window.__TALONFALL.startRun({ mode: 'campaign', difficulty: 'normal', startRegion: 1, seed: 202612, isDemo: true, isTest: true, ranked: false, aiLabel: 'REGION 1 WARM-UP' });
  window.__TALONFALL.stepFrames(520);
});
await page.waitForTimeout(200);
await page.screenshot({ path: path.join(OUT_DIR, 'region1_spacing.png') });

// Clean card art render (hide HUD/AI panel briefly over sunlit Veridian Basin action!)
await page.evaluate(() => {
  document.getElementById('hud').hidden = true;
  document.getElementById('ai-panel').hidden = true;
  window.__TALONFALL.stepFrames(35);
});
const rawCardPng = path.join(OUT_DIR, 'card_render_raw.png');
await page.screenshot({ path: rawCardPng });
const previewWebp = path.join(REPO_ROOT, 'games', 'previews', 'talonfall.webp');
execFileSync('ffmpeg', ['-y', '-i', rawCardPng, '-vf', 'scale=640:360:flags=lanczos', '-c:v', 'libwebp', '-q:v', '88', '-preset', 'picture', previewWebp], { stdio: 'ignore' });
await page.evaluate(() => { document.getElementById('hud').hidden = false; });

// 5. All 5 Act Boss Screenshots
for (let b = 1; b <= 5; b++) {
  await page.evaluate((bossNum) => {
    window.__TALONFALL.jumpRegion(bossNum * 3, bossNum);
    const sim = window.__TALONFALL.getSim();
    sim.state.status = 'boss';
    sim.state.bossIntroTimer = 0;
    if (sim.state.boss) sim.state.boss.z = sim.state.boss.targetZ;
    window.__TALONFALL.stepFrames(45);
  }, b);
  await page.screenshot({ path: path.join(OUT_DIR, `boss_${b}.png`) });
}

// 6. Live 3D Cutscene Screenshot
await page.evaluate(() => {
  window.__TALONFALL.showCutscene('intro');
  window.__TALONFALL.getCutscenes().update(5.2);
});
await page.waitForTimeout(150);
await page.screenshot({ path: path.join(OUT_DIR, 'cutscene_intro.png') });

// Verify NO voice clip ever played outside cutscenes
const audioDiag = await page.evaluate(() => window.__TALONFALL.getAudio().getDiagnostics());
console.log('Audio Diagnostics:', audioDiag);
if (audioDiag.voicePlayedOutsideCutscene !== 0) {
  console.error('FAIL: Voice played outside cutscene!', audioDiag);
  process.exit(1);
}

// 7. Phone Portrait (Galaxy S25 Ultra CSS 412x915) & Phone Landscape (915x412)
const phonePortrait = await browser.newPage({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
phonePortrait.on('console', (m) => { if (m.type() === 'error') errors.push(`portrait console.error: ${m.text()}`); });
phonePortrait.on('pageerror', (e) => errors.push(`portrait pageerror: ${e.message}`));
await mockScoreEndpoint(phonePortrait);
await phonePortrait.goto(`${srv.url}/games/2026-12-10/talonfall/index.html`, { waitUntil: 'domcontentloaded' });
await phonePortrait.waitForFunction(() => !!window.__TALONFALL);
await phonePortrait.evaluate(() => {
  window.__TALONFALL.startRun({ mode: 'campaign', startRegion: 1, seed: 3001, isTest: true, ranked: false });
  window.__TALONFALL.stepFrames(340);
});
await phonePortrait.screenshot({ path: path.join(OUT_DIR, 'phone_portrait.png') });

await phonePortrait.setViewportSize({ width: 915, height: 412 });
await phonePortrait.waitForTimeout(200);
await phonePortrait.evaluate(() => window.__TALONFALL.stepFrames(30));
await phonePortrait.screenshot({ path: path.join(OUT_DIR, 'phone_landscape.png') });
await phonePortrait.close();

await browser.close();
await srv.close();

console.log({ errors, realScorePostHits: scoreMock.getPostHits(), previewWebp });
if (errors.length > 0 || scoreMock.getPostHits() !== 0) {
  console.error('FAIL: Console/page errors or leaked score POSTs detected', errors);
  process.exit(1);
}
console.log('PASS: Full headless browser verification succeeded with 0 errors!');
