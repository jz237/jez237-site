// Pre-render the actual camera moves and transitions for the non-WebGL player.
// Use a fresh portable build. The movies contain no sound or player controls.
// node cinema.cjs <portable.html> <scratch-folder> [chapter IDs ...]
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const [source, out, ...choose] = process.argv.slice(2);
if (!source || !out) throw Error('Specify the standalone film and a separate folder for review.');
const fps = 24,
  width = 1024,
  height = 576;
const motion = async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.LBS_CHROME || undefined,
    args: ['--enable-unsafe-swiftshader', '--disable-background-timer-throttling'],
  });
  try {
    const p = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
    await p.context().setOffline(true);
    const errors = [];
    p.on('pageerror', (err) => errors.push(err.message));
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 250));
    });
    await p.goto(pathToFileURL(path.resolve(source)).href + '?headless&px=1', { timeout: 90000 });
    await p.waitForFunction(() => window.ready);
    const chapters = await p.evaluate(() => {
      const d = window.__deck;
      d.setAuto(false);
      window.captureWall = true;
      window.LBS.renderingClip = true;
      window.times = d.scenes.map((def, index) =>
        LBS.cues.filter((x) => x.index === index).map((x) => x.length),
      );
      return d.scenes.map((c, j) => ({ id: c.id, seconds: times[j].reduce((x, y) => x + y, 0), j }));
    });
    const variants = chapters.flatMap((c) =>
      c.id === 'futures'
        ? [
            { ...c, side: 1 },
            { ...c, id: 'riverbank', side: 0 },
          ]
        : [c],
    );
    const last = chapters.at(-1).j;
    for (const ending of ['skies', 'apply', 'cancel', 'theater'])
      variants.push({
        id: ending,
        ending,
        j: last,
        seconds: ending === 'theater' ? 16 : ending === 'skies' ? 12 : 13,
      });
    for (const { id, j, seconds, side, ending } of variants) {
      if (choose.length && !choose.includes(id)) continue;
      const start = Date.now(),
        file = path.join(out, id + '.mp4');
      await p.evaluate(
        async ({ j, side, ending }) => {
          const d = __deck;
          LBS.coda = null;
          if (ending) {
            await d.test.seek('questions', 2, 10);
            window.advanceMovie = (index, fps) => {
              const t = index / fps;
              LBS.coda = {
                choice: ending === 'skies' ? null : ending,
                time: ending === 'skies' ? t : 5 + t,
                elapsed: t,
                still: false,
              };
              d.test.draw();
            };
            return;
          }
          LBS.city = side ?? null;
          LBS.split = side ?? 0.5;
          LBS.keepShore = side !== undefined;
          if (d.R[j].ready) d.R[j].park(true);
          const k = j > 0 ? j - 1 : 0;
          const previous = d.R[k];
          if (previous.ready) previous.park(false);
          await d.test.seek(previous.def.id, 0, 0);
          if (j) {
            for (let i = 0; i < times[k].length; i++) {
              previous.s.beat = i;
              const count = Math.round(32 * times[k][i]);
              for (let f = 0; f < count; f++) previous.step(1 / 32);
            }
            d.test.draw();
            await d.go(j, { with: d.R[j].def.enterWith || 'fade' });
          }
          window.advanceMovie = (index, fps) => {
            if (index > 0) {
              const row = d.R[j];
              if (
                !d.trans &&
                row.s.beat + 1 < row.s.n &&
                row.s.since(row.s.beat) + 0.00001 >= times[j][row.s.beat] - 1 / fps
              ) {
                for (let q = 0; q < 3; q++) d.test.advanceFrame(1 / (3 * fps));
                row.s.beat++;
                row.s.dir = 1;
              } else for (let q = 0; q < 3; q++) d.test.advanceFrame(1 / (3 * fps));
            }
            d.test.draw();
          };
          window.advanceMovie(0, 24);
          if (d.R[j].def.id === 'pile') await new Promise((done) => setTimeout(done, 800));
        },
        { j, side, ending },
      );
      const ff = spawn(
        'ffmpeg',
        [
          '-hide_banner',
          '-loglevel',
          'error',
          '-y',
          '-f',
          'image2pipe',
          '-framerate',
          String(fps),
          '-vcodec',
          'mjpeg',
          '-i',
          'pipe:0',
          '-an',
          '-vf',
          'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p',
          '-c:v',
          'libx264',
          '-color_primaries',
          'bt709',
          '-colorspace',
          'bt709',
          '-color_trc',
          'bt709',
          '-g',
          String(2 * fps),
          '-crf',
          '21',
          '-preset',
          'medium',
          '-threads',
          '4',
          '-maxrate',
          '1560k',
          '-bufsize',
          '3000k',
          '-movflags',
          '+faststart',
          file,
        ],
        { windowsHide: true, stdio: ['pipe', 'ignore', 'inherit'] },
      );
      const closed = once(ff, 'close');
      try {
        const count = seconds * fps;
        for (let i = 0; i < count; i += 12) {
          const frames = await p.evaluate(
            ({ i, fps }) => {
              const stage = document.querySelector('#stage'),
                result = [];
              for (let q = i; q < i + 12; q++) {
                advanceMovie(q, fps);
                result.push(stage.toDataURL('image/jpeg', 0.95).split(',')[1]);
              }
              return result;
            },
            { i, fps },
          );
          if (errors.length) throw Error(errors[0]);
          for (const data of frames)
            if (!ff.stdin.write(Buffer.from(data, 'base64'))) await once(ff.stdin, 'drain');
          if (i % (fps * 20) === 0)
            console.log(id, i / fps, 'of', seconds, 'in', Math.round((Date.now() - start) / 1000), 's');
        }
      } finally {
        ff.stdin.end();
      }
      const [code] = await closed;
      if (code !== 0 || fs.statSync(file).size >= 25 * 1024 * 1024) throw Error('Check ' + file);
      console.log(
        'Finished',
        id,
        seconds * fps,
        'frames',
        fs.statSync(file).size,
        'bytes,',
        Math.round((Date.now() - start) / 1000),
        's',
      );
      await p.evaluate(
        (j) =>
          __deck.R.forEach((row, idx) => {
            if (idx < j && row.ready) row.park(true);
          }),
        j,
      );
    }
  } finally {
    await browser.close();
  }
};
motion().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
