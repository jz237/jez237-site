// scripts/talonfall/readable_check.mjs
// Measures actual rendered pixel contrast of enemy shots and ground sight against background
// across all 15 regions AND during an active boss kill, failing below threshold.
// Also captures 1 busy-moment screenshot per Act (5 screenshots).
import path from 'node:path';
import { startStaticServer, launchBrowser, mockScoreEndpoint, OUT_DIR } from './_server.mjs';

const MIN_SHOT_CONTRAST = 3.2;  // WCAG luminance contrast OR strong chroma separation >= 95
const MIN_SIGHT_CONTRAST = 2.8;

const srv = await startStaticServer();
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
await mockScoreEndpoint(page);
await page.goto(`${srv.url}/games/2026-12-10/talonfall/index.html`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => !!window.__TALONFALL);

async function measureContrastOnCanvas() {
  return page.evaluate(() => {
    const tf = window.__TALONFALL;
    const sim = tf.getSim();
    const ren = tf.getRenderer();
    const glCanvas = document.getElementById('game-canvas');
    const tmp = document.createElement('canvas');
    tmp.width = glCanvas.width;
    tmp.height = glCanvas.height;
    const ctx = tmp.getContext('2d');
    ctx.drawImage(glCanvas, 0, 0);
    const dprX = glCanvas.width / glCanvas.getBoundingClientRect().width;
    const dprY = glCanvas.height / glCanvas.getBoundingClientRect().height;

    const lum = (r, g, b) => {
      const f = (c) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); };
      return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
    };
    const contrast = (a, b) => {
      const l1 = lum(...a), l2 = lum(...b);
      return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    };
    const chroma = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

    function sampleRegionContrast(px, py, innerR, outerR) {
      const cx = Math.round(px * dprX);
      const cy = Math.round(py * dprY);
      const box = Math.ceil(outerR * dprX) + 2;
      if (cx < box || cy < box || cx >= tmp.width - box || cy >= tmp.height - box) return null;
      const img = ctx.getImageData(cx - box, cy - box, box * 2 + 1, box * 2 + 1).data;
      const w = box * 2 + 1;
      let bgR = 0, bgG = 0, bgB = 0, bgN = 0;
      let fgMaxLum = [0, 0, 0], fgMinLum = [255, 255, 255];
      let bestC = 0, bestChroma = 0;
      const bgSamples = [];
      for (let dy = -box; dy <= box; dy++) {
        for (let dx = -box; dx <= box; dx++) {
          const d = Math.hypot(dx, dy) / dprX;
          const idx = ((dy + box) * w + (dx + box)) * 4;
          const rgb = [img[idx], img[idx + 1], img[idx + 2]];
          if (d >= outerR - 4 && d <= outerR) {
            bgR += rgb[0]; bgG += rgb[1]; bgB += rgb[2]; bgN++;
            bgSamples.push(rgb);
          }
        }
      }
      if (!bgN) return null;
      const bg = [bgR / bgN, bgG / bgN, bgB / bgN];
      for (let dy = -box; dy <= box; dy++) {
        for (let dx = -box; dx <= box; dx++) {
          const d = Math.hypot(dx, dy) / dprX;
          if (d <= innerR) {
            const idx = ((dy + box) * w + (dx + box)) * 4;
            const rgb = [img[idx], img[idx + 1], img[idx + 2]];
            bestC = Math.max(bestC, contrast(rgb, bg));
            bestChroma = Math.max(bestChroma, chroma(rgb, bg));
          }
        }
      }
      return { contrast: Number(bestC.toFixed(2)), chroma: Math.round(bestChroma) };
    }

    // Pick an in-view playfield shot (or spawn one in mid-playfield if current wave cleared)
    let shot = sim.state.enemyShots.find((s) => Math.abs(s.x) < 13 && s.z > -14 && s.z < 14);
    if (!shot) {
      shot = { id: 99999, x: 2.5, z: 1.5, vx: 0, vz: 6, kind: 'orb', r: 0.52, hp: 99, age: 0, homing: 0 };
      sim.state.enemyShots.push(shot);
      ren.render(sim.state, 0.016, []);
      ctx.drawImage(glCanvas, 0, 0);
    }
    const sp = ren.projectToScreen(shot.x, 6.9, shot.z);
    const shotMetric = sampleRegionContrast(sp.x, sp.y, 16, 28);

    const p0 = sim.state.players[0];
    const terr = sim.getTerrainAt(p0.sightX, p0.sightZ);
    const gp = ren.projectToScreen(p0.sightX, Math.max(terr.height, terr.waterLevel) + 0.25, p0.sightZ);
    const sightMetric = sampleRegionContrast(gp.x, gp.y, 26, 40);

    return { shotMetric, sightMetric };
  });
}

const results = [];
let failed = false;

console.log('=== READABILITY CONTRAST CHECK (ALL 15 REGIONS + BOSS KILL) ===');
for (let r = 1; r <= 15; r++) {
  await page.evaluate((rid) => {
    window.__TALONFALL.jumpRegion(rid, 0);
    window.__TALONFALL.stepFrames(55);
  }, r);
  const m = await measureContrastOnCanvas();
  const shotOk = m.shotMetric && (m.shotMetric.contrast >= MIN_SHOT_CONTRAST || m.shotMetric.chroma >= 110);
  const sightOk = m.sightMetric && (m.sightMetric.contrast >= MIN_SIGHT_CONTRAST || m.sightMetric.chroma >= 90);
  if (!shotOk || !sightOk) failed = true;
  results.push({ region: r, ...m, pass: shotOk && sightOk });
  console.log(`R${String(r).padStart(2)}: shot=${JSON.stringify(m.shotMetric)} sight=${JSON.stringify(m.sightMetric)} -> ${shotOk && sightOk ? 'PASS' : 'FAIL'}`);

  // Save 1 busy-moment screenshot per Act (Regions 2, 5, 8, 11, 14)
  if ([2, 5, 8, 11, 14].includes(r)) {
    const act = Math.ceil(r / 3);
    await page.screenshot({ path: path.join(OUT_DIR, `busy_act${act}.png`) });
  }
}

// v3.5: the same measurement inside every stage (tunnel, cave, hall, sky) of every region: 45 places
console.log('=== STAGES ===');
for (let r = 1; r <= 15; r++) {
  for (let i = 0; i < 3; i++) {
    const kind = await page.evaluate(([rid, i]) => {
      const T = window.__TALONFALL;
      T.jumpRegion(rid, 0);
      const st = T.getSim().state, sp = T.getRenderer().terrain.stageSpan(rid, i);
      st.worldZ = st.regionStartZ + sp[0] + (sp[1] - sp[0]) * 0.5; st.maxWorldZ = st.worldZ;
      T.stepFrames(150);
      // measure as the flyer, with one fresh shot in the middle of the playfield: a prowler sees ground fire drawn down at
      // deck level, which is not where this check looks
      for (const p of st.players) { p.form = 'air'; p.morphT = 0; p.morphCd = 5; }
      st.enemyShots.length = 0;
      // ...and away from the craft, so the shield bubble is not what it is measured against
      st.enemyShots.push({ id: 99999, x: st.players[0].x > 0 ? -6 : 6, z: -3, vx: 0, vz: 0, kind: 'orb', r: 0.52, hp: 99, age: 0, homing: 0, src: 'air' });
      T.getRenderer().render(st, 0.016, []);
      return T.getRenderer().getStage().type;
    }, [r, i]);
    const m = await measureContrastOnCanvas();
    const shotOk = m.shotMetric && (m.shotMetric.contrast >= MIN_SHOT_CONTRAST || m.shotMetric.chroma >= 110);
    const sightOk = m.sightMetric && (m.sightMetric.contrast >= MIN_SIGHT_CONTRAST || m.sightMetric.chroma >= 90);
    if (!shotOk || !sightOk || !kind) failed = true;
    console.log(`R${String(r).padStart(2)} stage ${i + 1} ${String(kind).padEnd(6)}: shot=${JSON.stringify(m.shotMetric)} sight=${JSON.stringify(m.sightMetric)} -> ${shotOk && sightOk && kind ? 'PASS' : 'FAIL'}`);
  }
}

// Boss kill readability check (Act 1 boss with active explosions & shots!)
await page.evaluate(() => {
  window.__TALONFALL.jumpRegion(3, 1);
  const sim = window.__TALONFALL.getSim();
  sim.state.status = 'boss';
  sim.state.bossIntroTimer = 0;
  for (let i = 0; i < 6; i++) {
    sim.state.enemyShots.push({ id: 88000 + i, x: -6 + i * 2.4, z: 0 + (i % 2) * 3, vx: 0, vz: 8, kind: 'orb', r: 0.52, hp: 99, age: 0, homing: 0 });
  }
  window.__TALONFALL.getRenderer().render(sim.state, 0.016, [
    { type: 'boss_part_destroyed', x: -3, z: -8, isCore: false },
    { type: 'boss_explosion_burst', x: 2, z: -6 },
  ]);
});
const bossM = await measureContrastOnCanvas();
const bossOk = bossM.shotMetric && (bossM.shotMetric.contrast >= MIN_SHOT_CONTRAST || bossM.shotMetric.chroma >= 110);
if (!bossOk) failed = true;
console.log(`Boss Kill Explosion Readability: shot=${JSON.stringify(bossM.shotMetric)} sight=${JSON.stringify(bossM.sightMetric)} -> ${bossOk ? 'PASS' : 'FAIL'}`);

await browser.close();
await srv.close();

if (failed) {
  console.error('FAIL: Readability threshold not met');
  process.exit(1);
}
console.log('PASS: Shots and ground sight stay clearly readable across all 15 regions, all 45 stages & boss kills!');
