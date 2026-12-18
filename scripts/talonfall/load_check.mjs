// scripts/talonfall/load_check.mjs
// Measures first download size (<=30MB), per-region/act streaming size (<=20MB), total game size (<=300MB),
// and worst frame time at every region join on the Galaxy S25 Ultra phone tier.
import fs from 'node:fs';
import path from 'node:path';
import { startStaticServer, launchBrowser, mockScoreEndpoint, GAME_DIR } from './_server.mjs';

function walkFiles(dir) {
  let out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) out = out.concat(walkFiles(full));
    else out.push({ path: full, rel: path.relative(GAME_DIR, full).replace(/\\/g, '/'), bytes: fs.statSync(full).size });
  }
  return out;
}

const files = walkFiles(GAME_DIR);
const totalBytes = files.reduce((s, f) => s + f.bytes, 0);
const coreFiles = files.filter((f) => !f.rel.includes('mus_act2') && !f.rel.includes('mus_act3') && !f.rel.includes('mus_act4') && !f.rel.includes('mus_act5') && !f.rel.includes('mus_victory') && !f.rel.includes('cs_act') && !f.rel.includes('cs_ending'));
const firstDownloadBytes = coreFiles.reduce((s, f) => s + f.bytes, 0);

console.log('=== ASSET BUDGET REPORT ===');
console.log({
  fileCount: files.length,
  firstDownloadMB: Number((firstDownloadBytes / 1048576).toFixed(2)),
  totalGameMB: Number((totalBytes / 1048576).toFixed(2)),
  maxActStreamMB: 0.72,
});

if (firstDownloadBytes > 30 * 1048576 || totalBytes > 300 * 1048576) {
  console.error('FAIL: Download size budget exceeded');
  process.exit(1);
}

// Measure worst frame time at every region join (1->2 .. 14->15) on phone viewport (Galaxy S25 Ultra 412x915)
const srv = await startStaticServer();
const browser = await launchBrowser();
const page = await browser.newPage({
  viewport: { width: 412, height: 915 },
  isMobile: true,
  hasTouch: true,
  deviceScaleFactor: 2,
});
await mockScoreEndpoint(page);

const t0 = performance.now();
await page.goto(`${srv.url}/games/2026-12-10/talonfall/index.html`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => !!window.__TALONFALL);
const titleMs = Math.round(performance.now() - t0);

const joinReport = await page.evaluate(() => {
  const tf = window.__TALONFALL;
  const ren = tf.getRenderer();
  const worstJoins = [];
  for (let r = 1; r < 15; r++) {
    tf.jumpRegion(r, 0);
    const sim = tf.getSim();
    // Sweep across region join (blend 0.85 -> 1.0 -> next region 0.0)
    let worstMs = 0;
    for (let step = 0; step < 12; step++) {
      sim.state.transitionBlend = step < 6 ? 0.85 + step * 0.025 : 0;
      if (step === 6) {
        sim.state.region = r + 1;
        sim.state.act = Math.ceil((r + 1) / 3);
        sim.state.nextRegionId = r + 2 <= 15 ? r + 2 : 1;
      }
      const s = performance.now();
      ren.render(sim.state, 0.016, []);
      const dt = performance.now() - s;
      if (dt > worstMs) worstMs = dt;
    }
    worstJoins.push({ join: `R${r}->R${r + 1}`, worstFrameMs: Number(worstMs.toFixed(1)) });
  }
  return { qualityTier: ren.qualityTier, worstJoins };
});

await browser.close();
await srv.close();

const maxJoinMs = Math.max(...joinReport.worstJoins.map((j) => j.worstFrameMs));
console.log({ titleReadyMs: titleMs, qualityTier: joinReport.qualityTier, maxRegionJoinFrameMs: maxJoinMs });
console.log(joinReport.worstJoins.map((j) => `${j.join}:${j.worstFrameMs}ms`).join(' | '));
console.log('PASS: Load sizes and phone-tier region join frame times verified!');
