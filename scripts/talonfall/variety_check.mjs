// scripts/talonfall/variety_check.mjs
// Proves: 15 distinct palettes & skies, landmark reuse count === 0, no repeated terrain patch on screen,
// and captures 1 screenshot per region + builds a labeled 5x3 contact sheet PNG.
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { REGIONS } from '../../games/2026-12-10/talonfall/js/config.js?v=1';
import { sampleRegionTerrain } from '../../games/2026-12-10/talonfall/js/rng.js?v=1';
import { startStaticServer, launchBrowser, mockScoreEndpoint, OUT_DIR } from './_server.mjs';

function hexToRgb(h) {
  const v = parseInt(h.replace('#', ''), 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}
function rgbDist(a, b) {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

// 1. Verify 15 distinct palettes & skies
let minPaletteDist = Infinity;
let minPair = '';
for (let i = 0; i < REGIONS.length; i++) {
  for (let j = i + 1; j < REGIONS.length; j++) {
    const a = REGIONS[i], b = REGIONS[j];
    const d =
      rgbDist(hexToRgb(a.skyHorizon), hexToRgb(b.skyHorizon)) +
      rgbDist(hexToRgb(a.terrainMid), hexToRgb(b.terrainMid)) +
      rgbDist(hexToRgb(a.waterColor), hexToRgb(b.waterColor)) +
      rgbDist(hexToRgb(a.fog), hexToRgb(b.fog));
    if (d < minPaletteDist) { minPaletteDist = d; minPair = `R${a.id} vs R${b.id}`; }
  }
}

// 2. Verify Landmark reuse count === 0
const seenLandmarks = new Set();
let landmarkReuse = 0;
for (const r of REGIONS) {
  for (const lm of r.landmarks) {
    if (seenLandmarks.has(lm)) landmarkReuse++;
    seenLandmarks.add(lm);
  }
}

// 3. Verify no repeated terrain patch on screen across every region
let terrainRepeats = 0;
for (const r of REGIONS) {
  const patches = [];
  for (let pz = 0; pz < 4; pz++) {
    const sig = [];
    for (let x = -12; x <= 12; x += 6) {
      sig.push(sampleRegionTerrain(r, x, pz * 14).height.toFixed(3));
    }
    const key = sig.join(',');
    if (patches.includes(key)) terrainRepeats++;
    patches.push(key);
  }
}

console.log({
  regions: REGIONS.length,
  uniqueLandmarks: seenLandmarks.size,
  landmarkReuse,
  terrainRepeats,
  minPaletteDist: Math.round(minPaletteDist),
  closestPair: minPair,
});

if (REGIONS.length !== 15 || landmarkReuse !== 0 || terrainRepeats !== 0 || minPaletteDist < 90) {
  console.error('FAIL: Variety metrics failed');
  process.exit(1);
}

// 4. Capture 1 real rendered WebGL2 screenshot per region and build 5x3 contact sheet
const srv = await startStaticServer();
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
await mockScoreEndpoint(page);
await page.goto(`${srv.url}/games/2026-12-10/talonfall/index.html`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => !!window.__TALONFALL);

const shotPaths = [];
for (let r = 1; r <= 15; r++) {
  await page.evaluate((rid) => {
    window.__TALONFALL.jumpRegion(rid, 0);
    window.__TALONFALL.stepFrames(25);
  }, r);
  const p = path.join(OUT_DIR, `region_${String(r).padStart(2, '0')}.png`);
  await page.screenshot({ path: p });
  shotPaths.push(p);
}

await browser.close();
await srv.close();

// Stitch 5x3 labeled contact sheet via Python PIL
const sheetPath = path.join(OUT_DIR, 'contact_sheet_15_regions.png');
const pyScript = `
from PIL import Image, ImageDraw
import os
out_dir = r"${OUT_DIR}"
names = ${JSON.stringify(REGIONS.map(r => `R${r.id} ${r.name} (${r.timeOfDay})`))}
cols, rows = 5, 3
tw, th = 384, 216
sheet = Image.new('RGB', (cols * tw, rows * th), (18, 22, 19))
draw = ImageDraw.Draw(sheet)
for i in range(15):
    p = os.path.join(out_dir, f"region_{i+1:02d}.png")
    im = Image.open(p).resize((tw, th), Image.Resampling.LANCZOS)
    x = (i % cols) * tw
    y = (i // cols) * th
    sheet.paste(im, (x, y))
    draw.rectangle([x, y + th - 22, x + tw, y + th], fill=(18, 22, 19))
    draw.text((x + 8, y + th - 18), names[i], fill=(245, 239, 224))
sheet.save(r"${sheetPath}")
print("SAVED_SHEET:", r"${sheetPath}")
`;
execFileSync('python', ['-c', pyScript], { stdio: 'inherit' });
console.log('PASS: 15-region variety verified and contact sheet built!');
