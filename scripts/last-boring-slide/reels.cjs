// Rebuild the moving wall from a portable build of the presentation.
// Use a separate output directory to preview the strips before replacing them.
const { chromium } = require('playwright');
const sharp = require('sharp');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');
const { resolve, join } = require('node:path');
const source = process.argv[2],
  out = process.argv[3],
  chosen = process.argv.slice(4);
if (!source || !out) throw Error('Specify a standalone HTML file and a directory for the WebP filmstrips');
const range = {
  office: [2, 9.2, 4.3],
  tower: [2, 2, 4.8],
  boat: [1, 10.36, 8.08],
  loop: [3, 2.6, 3.6],
  swarm: [1, 1.2, 5.1],
  dominoes: [2, 1.9, 9.5],
  calendar: [1, 1.2, 4.6],
  lamp: [2, 4, 6],
  selectall: [2, 14.13, 9.24],
  aim: [2, 6, 4.5],
  futures: [2, 61.67, 9.29],
  tuesday: [4, 14.42, 16.51],
};
async function render() {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({
    headless: true,
    executablePath: process.env.LBS_CHROME || undefined,
    args: ['--enable-unsafe-swiftshader'],
  });
  try {
    const p = await b.newPage({ viewport: { width: 384, height: 216 }, deviceScaleFactor: 1 });
    await p.context().setOffline(true);
    await p.goto(pathToFileURL(resolve(source)).href + '?headless&px=1');
    await p.waitForFunction(() => window.ready);
    for (const [id, [beat, t, d]] of Object.entries(range)) {
      if (chosen.length && !chosen.includes(id)) continue;
      const tiles = [];
      for (let frame = 0; frame < 20; frame++) {
        const bytes = await p.evaluate(
          async ({ id, beat, t, d, frame }) => {
            const deck = window.__deck;
            if (!frame) await deck.test.seek(id, beat, t);
            else {
              const r = deck.R[deck.cur];
              for (let i = 0; i < 8; i++) r.step(d / 19 / 8);
              deck.test.draw();
            }
            return document.getElementById('stage').toDataURL('image/jpeg', 0.96).split(',')[1];
          },
          { id, beat, t, d, frame },
        );
        tiles.push({
          input: Buffer.from(bytes, 'base64'),
          left: (frame % 5) * 384,
          top: Math.floor(frame / 5) * 216,
        });
      }
      await sharp({ create: { width: 1920, height: 864, channels: 3, background: '#000' } })
        .composite(tiles)
        .webp({ quality: 83 })
        .toFile(join(out, id + '.webp'));
      console.log(id);
      await p.evaluate(() => __deck.R[__deck.cur].park(true));
    }
  } finally {
    await b.close();
  }
}
render().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
