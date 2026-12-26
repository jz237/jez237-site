// Capture frames from the presentation itself for the chapter menu and the gallery.
const { chromium } = require('playwright');
const { join, resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const { mkdirSync } = require('node:fs');
const sharp = require('sharp');
const [file, output, ...selection] = process.argv.slice(2);
if (!file || !output) throw Error('Specify a standalone build and a separate review directory.');
const frames = {
  office: [2, 10.5],
  tower: [2, 8.4],
  boat: [1, 16.9],
  loop: [3, 11],
  swarm: [0, 8.76],
  tuesday: [1, 14.79],
  dominoes: [2, 8.4],
  lamp: [0, 6.6],
  selectall: [2, 18.65],
  aim: [2, 8.8],
  futures: [2, 25.9],
  pile: [1, 9.05],
  questions: [0, 4.26],
};
const gallery = {
  reflection: ['tuesday', 0, 5.1],
  skyline: ['tuesday', 0, 3.33],
  bend: ['tuesday', 1, 15.29],
  solar: ['selectall', 2, 16.7],
  water: ['selectall', 2, 3.68],
  boat: ['boat', 0, 6.5],
  bench: ['futures', 2, 70.35],
  hand: ['tuesday', 3, 13.17],
  eclipse: ['selectall', 2, 5.38],
  eyes: ['selectall', 3, 33.13],
  coast: ['lamp', 2, 16.66],
  bridge: ['tuesday', 2, 27.88],
  boats: ['boat', 1, 17.8],
};
(async () => {
  mkdirSync(output, { recursive: true });
  const b = await chromium.launch({
    executablePath: process.env.LBS_CHROME || undefined,
    headless: true,
    args: ['--enable-unsafe-swiftshader'],
  });
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    await p.context().setOffline(true);
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.goto(pathToFileURL(resolve(file)).href + '?headless&px=1', { timeout: 94000 });
    await p.waitForFunction(() => window.ready);
    const ids = await p.evaluate(() => {
      window.captureWall = true;
      __deck.setAuto(false);
      return LBS.scenes.map((s) => s.id);
    });
    if (ids.some((id) => !frames[id])) throw Error('Missing chapter art');
    const capture = async (id, beat, time) => {
      const data = await p.evaluate(
        async ({ id, beat, time }) => {
          LBS.split = 0.5;
          await __deck.test.seek(id, beat, time);
          if (id === 'pile') {
            await new Promise((r) => setTimeout(r, 890));
            __deck.R[__deck.cur].step(0.01);
            __deck.test.draw();
          }
          return document.querySelector('#stage').toDataURL('image/jpeg', 0.97).split(',')[1];
        },
        { id, beat, time },
      );
      if (errors.length) throw Error(errors.join(' ').slice(0, 245));
      return sharp(Buffer.from(data, 'base64'));
    };
    for (const [id, [beat, time]] of Object.entries(frames)) {
      if (selection.length && !selection.includes(id)) continue;
      await (
        await capture(id, beat, time)
      )
        .resize(512, 288)
        .jpeg({ quality: 86 })
        .toFile(join(output, 'thumb-' + id + '.jpg'));
    }
    if (!selection.length || selection.includes('gallery')) {
      for (const [label, shot] of Object.entries(gallery))
        await (
          await capture(...shot)
        )
          .resize(1280, 720)
          .jpeg({ quality: 90 })
          .toFile(join(output, 'cover-' + label + '.jpg'));
    }
    console.log('Captured chapter stills and gallery options.');
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e.message.slice(0, 370));
  process.exitCode = 1;
});
