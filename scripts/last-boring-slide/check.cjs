// Browser acceptance checks. Provide Playwright on NODE_PATH and a fresh standalone file.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');

async function check() {
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.LBS_CHROME || undefined,
    args: ['--enable-unsafe-swiftshader'],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1060, height: 665 },
      reducedMotion: 'no-preference',
    });
    const issues = [],
      warnings = [];
    page.on('pageerror', (e) => {
      console.error('Page error', e.message.slice(0, 260));
      issues.push(e.message);
    });
    page.on('console', (m) => {
      if (m.type() === 'error' || m.text().startsWith('music ')) warnings.push(m.text().slice(0, 460));
    });
    page.on('request', (r) => {
      if (/^https?:/.test(r.url())) issues.push('Network: ' + r.url().slice(0, 70));
    });
    await page.context().setOffline(true);
    const file = pathToFileURL(resolve(process.argv[2] || 'The Last Boring Slide.html')).href;
    const $ = (s) => page.locator(s);
    const press = (s) => page.keyboard.press(s);
    const click = async (s) => {
      if (s === '[data-act=menu]') await page.mouse.move(800, 640);
      await $(s).click({ timeout: 10500 });
    };
    const current = () => page.evaluate(() => __deck.info().scene + '-' + __deck.info().beat);
    const seek = async (id, i, t = 0) => {
      await page.evaluate(
        ([id, i, t]) => {
          const el = document.getElementById('seek');
          el.value = LBS.cues.find((c) => c.id === id && c.i === i).start + t;
          el.dispatchEvent(new Event('change', { bubbles: true }));
        },
        [id, i, t],
      );
      await page.waitForFunction(
        ([id, i]) =>
          __deck.info().scene === id &&
          __deck.info().beat === i &&
          document.querySelector('#player').dataset.scene === id,
        [id, i],
      );
    };
    await page.goto(file + '?px=0.65', { timeout: 90000 });
    await page.waitForFunction(() => window.ready);
    console.log('Ready');
    assert.deepEqual(
      await page.evaluate(() => [LBS.scenes.length, LBS.cues.length, LBS.total]),
      [13, 44, 686],
    );
    await page.evaluate(() => {
      window.cueAudio = [];
      const start = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start = function (...args) {
        if (this.buffer?.duration > 24)
          cueAudio.push({
            length: this.buffer.duration,
            offset: args[1] || 0,
            startedAt: this.context.currentTime,
          });
        return start.apply(this, args);
      };
    });
    await click('#beginBtn');
    await page.waitForFunction(() => window.LBS.engine?.ctx.state === 'running');
    await page.evaluate(() => {
      const E = LBS.engine;
      window.probe = E.ctx.createAnalyser();
      probe.fftSize = 4096;
      E.master.connect(probe);
      window.volume = () => {
        const buf = new Float32Array(probe.fftSize);
        probe.getFloatTimeDomainData(buf);
        return Math.max(...buf.map(Math.abs));
      };
    });
    await page.waitForFunction(() => volume() > 0.00001);
    console.log('Master output active');
    await press('m');
    await page.waitForFunction(() => __deck.muted && volume() < 0.00001);
    await press('m');
    await page.waitForFunction(() => !__deck.muted && volume() > 0.00001);
    console.log('Mute toggle passed');
    await press('Space');
    await page.waitForFunction(() => LBS.engine.ctx.state === 'suspended');
    const before = await page.evaluate(() => __deck.R[0].s.t);
    await page.waitForTimeout(275);
    assert.equal(await page.evaluate(() => __deck.R[0].s.t), before);
    await press('Space');
    await press('o');
    await page.waitForFunction(() => LBS.engine.ctx.state === 'suspended');
    await page.waitForFunction(() =>
      [...document.querySelectorAll('#chapters img')].every((img) => img.naturalWidth > 0),
    );
    assert.equal(await $('#chapters button').count(), 13);
    await click('#chapters button:nth-child(6)');
    await page.waitForFunction(
      () => __deck.info().scene === 'tuesday' && LBS.engine.ctx.state === 'running',
    );
    await press('c');
    assert.equal(await $('#sub').getAttribute('aria-pressed'), 'false');
    await press('c');
    assert.match(await $('#caption').textContent(), /drop to fall/);
    console.log('PASS  offline launch, playback, pause, resume, mute, chapter art, captions');
    await press('n');
    assert.match(await $('#ui .notes p').textContent(), /Mara/);
    await press('n');
    assert.equal(await $('#ui .notes').count(), 0);
    await press('p');
    await page.waitForFunction(() => typeof LBS.presenter === 'function');
    const pop = page
      .context()
      .pages()
      .find((p) => p !== page);
    assert(pop, 'Presenter window');
    assert.match(await pop.locator('#n').textContent(), /Mara/);
    await pop.keyboard.press('ArrowRight');
    await page.waitForFunction(() => __deck.info().beat === 1);
    await pop.close();
    await page.bringToFront();
    await click('[data-act=menu]');
    await click('[data-act=read]');
    const text = await $('dialog pre').textContent();
    assert(text.includes('The slide tilts by one degree.') && !text.includes('Say it flatly'));
    for (const phrase of [
      'clatter of keyboards',
      'The pointer pauses over the bend',
      '4,096 identical paper boats',
      'coffee ring',
      'sunken paper boats',
      'Robots weld the brace',
      'rotating panels',
      'reflected in the eye',
      'delivery driver',
      'a bench',
      'projector beam',
      'The Future of Humanity',
    ])
      assert(text.includes(phrase), phrase);
    assert.equal((text.match(/\[\d+:\d+\]/g) || []).length, 44);
    assert.doesNotMatch(
      text,
      /April 12|plumbing|Riemann|spare washer|At the clinic|superintelligence|3.6 months/,
    );
    assert.match(text, /TH1.1 and TH2/);
    const download = page.waitForEvent('download');
    await click('#download');
    assert.equal((await download).suggestedFilename(), 'The Last Boring Slide.txt');
    await press('Escape');
    await click('#kind');
    assert((await $('dialog.sources a').count()) >= 8);
    await press('Escape');
    console.log('PASS  notes, separate presenter window, source panel, text download');
    await seek('boat', 1, 5);
    await click('[data-act=release]');
    await page.waitForFunction(() => __deck.info().beat === 2);
    assert.equal(await $('#mode').inputValue(), 'film');
    await seek('swarm', 3, 12);
    await page.waitForFunction(() =>
      cueAudio.some((a) => Math.abs(a.length - 27) < 0.1 && a.offset >= 11.9 && a.offset < 17),
    );
    await seek('tuesday', 0, 2);
    await page.waitForFunction(() =>
      cueAudio.some((a) => Math.abs(a.length - 27) < 0.1 && a.offset >= 18.9),
    );
    await seek('tuesday', 1, 15);
    await page.waitForFunction(() => LBS.musicTime >= 35 && volume() > 0.001);
    console.log('PASS  rain recording on both sides of the kitchen window, drawing lesson');
    await seek('dominoes', 0, 6);
    await $('#growth').press('End');
    assert.equal(await page.evaluate(() => LBS.ratio), 2);
    assert.match(await $('#tools output').textContent(), /5,369 km/);
    await click('[data-act=fall]');
    await page.waitForFunction(() => __deck.info().beat === 1);
    await seek('dominoes', 1, 16);
    await $('#growth').press('Home');
    assert.equal(await page.evaluate(() => LBS.ratio), 1.1);
    assert.match(await $('#tools output').textContent(), /15.86 cm/);
    await $('#growth').evaluate((el) => {
      el.value = '1.5';
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await seek('dominoes', 2, 9);
    await page.waitForFunction(
      () => __deck.R[6].s.since(2) > 10.6 && __deck.R[6].s.since(2) < 12 && volume() === 0,
    );
    await page.waitForFunction(() => __deck.R[6].s.since(2) > 12.25 && volume() > 0.01);
    await seek('lamp', 2, 9.51);
    await page.waitForFunction(() => {
      const line = document.querySelector('#caption');
      return line.textContent.includes('valley') && line.getBoundingClientRect().bottom < innerHeight / 3;
    });
    await seek('selectall', 1, 12.4);
    await page.waitForFunction(() => LBS.earthBounds?.every(Number.isFinite));
    await seek('selectall', 2, 4.2);
    await page.waitForFunction(() =>
      cueAudio.some((a) => Math.abs(a.length - 116) < 0.15 && a.offset > 41),
    );
    // Hold the picture while the audio clock advances. The next organ attack
    // must still hit the first bright frame, even if the device was busy.
    await page.evaluate(() => {
      const frame = LBS.frame,
        resume = performance.now() + 740;
      LBS.frame = (ms, d) => {
        if (performance.now() < resume) return -1;
        LBS.frame = frame;
        return frame(ms, d);
      };
    });
    await page.waitForFunction(
      () => LBS.musicTime > 45 && document.querySelector('#caption').textContent === '',
    );
    await page.waitForFunction(() => LBS.musicTime >= 46);
    const errorAtOrgan = await page.evaluate(() => {
      const score = cueAudio.findLast((a) => Math.abs(a.length - 116) < 0.15);
      return Math.abs(LBS.engine.ctx.currentTime - score.startedAt + score.offset - LBS.musicTime);
    });
    assert(errorAtOrgan < 0.25, 'Organ timing error in seconds ' + errorAtOrgan);
    console.log('PASS  organ synchronisation after a delayed frame', errorAtOrgan.toFixed(3));
    await seek('selectall', 2, 15);
    await page.waitForFunction(() => LBS.musicTime > 53);
    await seek('selectall', 3, 23);
    await page.waitForFunction(() => LBS.musicTime > 93);
    await seek('selectall', 3, 36.7);
    await page.waitForFunction(
      () =>
        document.querySelector('#player.selected') &&
        getComputedStyle(document.querySelector('#observer')).opacity === '1',
    );
    assert.equal(await $('#observer i').count(), 8);
    assert.equal(await $('#observer').evaluate((el) => getComputedStyle(el).pointerEvents), 'none');
    console.log('PASS  silent street, impact, eclipse, artificial mind and full-frame selection');
    await seek('aim', 0, 6);
    await $('#angle').press('Home');
    assert.equal(await page.evaluate(() => LBS.angle), 0.01);
    await $('#angle').press('End');
    assert.equal(await page.evaluate(() => LBS.angle), 5);
    await click('[data-act=fire]');
    await page.waitForFunction(() => __deck.info().beat === 1);
    await seek('tuesday', 2, 13.8);
    assert.match(await $('#timeplace').textContent(), /eighth span/);
    await seek('tuesday', 3, 3);
    assert.match(await $('#caption').textContent(), /yard no longer/);
    await seek('futures', 2, 21.8);
    await page.waitForFunction(() => LBS.split > 0.75);
    await seek('futures', 2, 28.2);
    await page.waitForFunction(() => LBS.split < 0.22);
    await seek('futures', 2, 2);
    await page.waitForFunction(() => document.querySelector('#timeplace').textContent.includes('2030'));
    await page.waitForFunction(() => document.querySelector('#timeplace').textContent.includes('2050'));
    assert.equal(await $('#shore').isVisible(), false);
    await seek('futures', 2, 44);
    const rect = await $('#stage').boundingBox();
    await page.mouse.move(rect.width * 0.5, rect.height * 0.5);
    await page.mouse.down();
    await page.mouse.move(rect.width * 0.75, rect.height * 0.5, { steps: 4 });
    await page.mouse.up();
    assert(Math.abs((await page.evaluate(() => LBS.split)) - 0.75) < 0.01);
    await seek('futures', 2, 68.8);
    assert(
      Math.abs((await page.evaluate(() => LBS.split)) - 0.75) < 0.01,
      'Dragging the shoreline must override the camera.',
    );
    console.log(
      'PASS  anchor, domino and angle ranges, bridge edit, automatic comparison and manual override',
    );
    await seek('pile', 0, 8);
    await page.waitForFunction(
      () => Object.keys(LBS_ASSETS).filter((k) => k.startsWith('reel/')).length === 11,
    );
    await page.waitForFunction(() => __deck.info().scene === 'pile' && __deck.R[__deck.cur].s.since(0) > 9);
    await click('[data-act=menu]');
    await $('#motion').check();
    await $('#rate').selectOption('0.5');
    await press('Escape');
    assert.equal(await page.evaluate(() => LBS.rate), 0.5);
    assert.equal(await page.evaluate(() => __deck.auto), false);
    await press('ArrowRight');
    await page.waitForFunction(() => __deck.info().beat === 1);
    await click('[data-act=menu]');
    await $('#motion').uncheck();
    await $('#rate').selectOption('1');
    await press('Escape');
    await seek('questions', 2, 9.75);
    await $('#answer').waitFor({ state: 'visible' });
    await $('#answer').fill('Keep this completely private.');
    await page.waitForTimeout(3250);
    console.log('Ending peak after settling', await page.evaluate(() => volume()));
    assert((await page.evaluate(() => volume())) < 0.00001);
    await $('#answer').press('Enter');
    await $('#reality').waitFor();
    assert.equal(await $('#answer').inputValue(), '');
    assert.equal(await $('#promptReality').textContent(), 'Apply changes to reality?');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'cancel');
    assert.equal(await page.evaluate(() => LBS.engine.ctx.state), 'suspended');
    await press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'apply');
    await press('Enter');
    assert.equal(await page.evaluate(() => LBS.coda.choice), 'apply');
    await page.waitForFunction(() => LBS.coda?.elapsed >= 6 && __deck.ctx.riverEnding);
    assert.match(await $('#choiceDescription').textContent(), /straight canal/);
    assert.equal(await page.evaluate(() => LBS.engine.ctx.state), 'suspended');
    await $('#finale.reflect').waitFor({ timeout: 55000 });
    assert.equal(await $('#answer').inputValue(), '');
    assert.equal(
      await page.evaluate(() =>
        [location.href, JSON.stringify(localStorage), JSON.stringify(sessionStorage)].some((s) =>
          s.includes('Keep this'),
        ),
      ),
      false,
    );
    assert.match(await $('#reflection').textContent(), /what might you lose/);
    await $('#finale.theater').waitFor({ timeout: 23000 });
    await page.waitForFunction(() => LBS.coda?.choice === 'theater' && LBS.coda.elapsed >= 13.65);
    assert.equal(await page.evaluate(() => LBS.engine.ctx.state), 'suspended');
    assert.match(await $('#choiceDescription').textContent(), /grown son/);
    await $('#finale.dark').waitFor();
    assert.equal(await $('#again').isVisible(), false);
    await $('#afterTitle.blink').waitFor();
    assert.equal(await $('#afterTitle h1').textContent(), 'The Future of Humanity');
    assert.equal(await $('#afterTitle p').textContent(), 'An Overview');
    assert.equal(await $('#again').isVisible(), false);
    await $('#again').waitFor();
    assert.equal(await $('#afterTitle.blink').count(), 0);
    await click('#again');
    await $('#opening').waitFor();
    assert.equal(await current(), 'office-0');
    assert.equal(await $('#answer').inputValue(), '');
    console.log('PASS  wall, speed, reduced motion, silent ending, private response, fade and restart');
    await $('#pick').selectOption('explore');
    await click('#beginBtn');
    await click('#chapters button:nth-child(4)');
    await page.waitForFunction(() => __deck.info().scene === 'loop');
    assert.equal(await page.evaluate(() => __deck.auto), false);
    await $('#mode').selectOption('presenter');
    await $('#mode').blur();
    await press('ArrowRight');
    assert.equal(await current(), 'loop-1');
    await press('ArrowLeft');
    await page.waitForFunction(() => __deck.info().beat === 0);
    await press('b');
    assert.equal(
      await page.evaluate(() => document.querySelector('#player').classList.contains('blackout')),
      true,
    );
    await press('b');
    await seek('questions', 2, 10);
    await click('[data-act=skip]');
    await $('#reality').waitFor();
    await press('Escape');
    assert.equal(await page.evaluate(() => LBS.coda.choice), 'cancel');
    await page.waitForFunction(() => LBS.coda?.elapsed >= 6);
    assert.match(await $('#choiceDescription').textContent(), /One handmade/);
    await $('#finale.reflect').waitFor({ timeout: 55000 });
    console.log('PASS  both outcomes of the reality dialog, including keyboard and no-answer path');
    assert.equal(await page.evaluate(() => __deck.audio._?.err?.message), undefined);
    assert.deepEqual(issues, []);
    assert.deepEqual(warnings, []);
    console.log('PASS  Explore, Presenter, navigation, no network requests or browser errors');
  } finally {
    await browser.close();
  }
}
check().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
