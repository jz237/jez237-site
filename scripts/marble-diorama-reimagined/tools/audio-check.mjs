// node tools/audio-check.mjs [--part files|synth|events] [--demo <dir>]   plays the whole engine in a real browser and asserts on what comes out
// files: every recording decodes, music and rolling with recordings; events: every event, the voice and the last ten seconds with recordings;
// synth: all of it without a single file. All three run unless one is named. Leaves with 1 for a fault, 3 when the browser went away.
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const root = normalize(fileURLToPath(new URL('..', import.meta.url)));
const types = { '.html': 'text/html', '.mjs': 'text/javascript', '.js': 'text/javascript', '.json': 'application/json', '.mp3': 'audio/mpeg' };
const server = createServer(async (q, r) => {
  const f = normalize(join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)));
  try {
    if (!f.startsWith(root.endsWith(sep) ? root : root + sep)) throw 0;
    const b = await readFile(f);
    r.writeHead(200, { 'content-type': types[extname(f)] || 'application/octet-stream' }).end(b);
  } catch { r.writeHead(404).end(); }
}).listen(0, '127.0.0.1');
await new Promise((ok) => server.once('listening', ok));

const PARTS = ['files', 'events', 'synth'], pAt = process.argv.indexOf('--part'), named = pAt > 0 ? process.argv[pAt + 1] : null, parts = named ? [named] : PARTS, t0 = Date.now(), spent = (t = t0) => `${Math.round((Date.now() - t) / 1000)} s`;
if (named && !PARTS.includes(named)) { console.error('--part takes one of ' + PARTS.join(', ')); process.exit(2); }
console.log(named ? `Part ${named}: needs a minute or more.` : 'All parts: needs about 4 minutes. --part files, events or synth runs one of them. No verdict in the last line means it was cut short.');
const args = ['--autoplay-policy=no-user-gesture-required'];
const browser = await chromium.launch({ channel: 'chrome', args }).catch(() => chromium.launch({ args }));
const problems = [], fresh = async () => {
  const p = await browser.newPage(); p.on('pageerror', (e) => problems.push(`page error: ${e}`));
  await p.goto(`http://127.0.0.1:${server.address().port}/tools/audio-check.html`); await p.waitForFunction(() => window.ready); return p;
};
const ok = (name, pass, info = '') => { console.log(`${pass ? '  ok ' : 'FAIL '} ${name} ${info}`); if (!pass) problems.push(name); };
const common = (R, real) => {
  ok('unlocks', R.unlocked);
  ok('no exceptions', !R.errors.length, R.errors.slice(0, 3).join('\n'));
  ok('files', real ? !R.failed.length && !R.offline : !!R.offline, R.failed.join('; ') || R.offline || '');
};
const steady = (R, real) => {
  common(R, real);
  ok('music is heard', R.musicDb > -40, `${R.musicDb} dB`);
  ok('pause ducks it', R.pausedDb < R.musicDb - 4, `${R.pausedDb} dB`);
  ok('mute is silent', R.mutedDb < -80, `${R.mutedDb} dB`);
  for (const [f, a] of Object.entries(R.roll)) ok(`roll ${f} silent at rest, louder with speed`, a[0] < -60 && a[1] < a[2] && a[2] < a[3] && a[4] > a[3] - 0.5 && a[4] > -40, `0/1/3/7/14 u/s: ${a.join(' ')}`);
  ok('no rolling in the air', R.airDb < -55, `${R.airDb} dB`);
};
const events = (R, real) => {
  common(R, real);
  const quiet = Object.entries(R.events).filter(([k, v]) => v < -50 && !/unknownThing|^done$/.test(k));
  ok('every event sounds', !quiet.length, JSON.stringify(quiet)); console.log('     ', Object.entries(R.events).map((x) => x.join(' ')).join(' | '));
  ok('train sounds: heard near, one at a time, a far one does not use up the wait', Object.values(R.decor).every(([v, n, far]) => v > -40 && n === 1 && !far), JSON.stringify(R.decor));
  ok('a gate that keeps ringing fades', R.ringing.length >= 3 && R.ringing.length <= 4 && R.ringing[0] === 1 && R.ringing.every((g, i) => !i || g < R.ringing[i - 1]), JSON.stringify(R.ringing));
  ok('barrage stays under full scale', R.barragePeak < 1, `peak ${R.barragePeak.toFixed(3)}, ${R.shots} shots, ${R.hits} impacts`);
  ok('at most ten impacts', R.hits <= 10);
  if (real) {
    ok('voice: one line at a time, no nagging', R.say[0] && !R.say[1] && R.say[2] && /^goal\d$/.test(R.speaking) && !R.nag, JSON.stringify([R.say, R.speaking, R.nag]));
    ok('voice: priority interrupts', R.interrupt && /^gold\d?$/.test(R.now), R.now);
  }
  ok('last ten seconds: faster, with a heartbeat', R.rate > 1.03 && R.beats >= 8, `rate ${R.rate.toFixed(4)}, ${R.beats} beats in 5 s`);
  ok('no line comes back before the others were heard', R.bag.every((n) => n), JSON.stringify(R.bag));
  ok('music opens with speed', R.cloth[0] < 5000 && R.cloth[1] > 14000 && R.cloth[2] < 490, `low-pass standing ${R.cloth[0]}, fast ${R.cloth[1]}, paused ${R.cloth[2]} Hz`);
  ok('the instrument joins at speed only', R.joined[0] === 0 && R.joined[1] > 3, JSON.stringify(R.joined));
  ok('level() moves', Math.min(R.level.bass, R.level.mid, real ? R.level.high : 1) > 0.02, JSON.stringify(R.level));
};
try {
  const page = await fresh();
  const demoAt = process.argv.indexOf('--demo'), only = process.argv.includes('--demo-only');
  if (demoAt > 0) {
    for (const [theme, solo] of [['workbench', true], ['starglass', true], ['papersky', true], ['workbench', false]]) {
      const d = await page.evaluate(([t, s]) => window.demo(t, s), [theme, solo]), pcm = Buffer.from(d.pcm, 'base64'), h = Buffer.alloc(44);
      h.write('RIFF'); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(d.sr, 24); h.writeUInt32LE(d.sr * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
      await writeFile(join(process.argv[demoAt + 1], `${theme}${solo ? '-solo' : ''}.wav`), Buffer.concat([h, pcm]));
    }
  }
  if (only) { await browser.close(); process.exit(0); }
  for (const part of parts) {
    const t1 = Date.now(), real = part !== 'synth', base = real ? '../assets/' : '../no-such-folder/', half = (p, h) => p.evaluate(([b, k]) => window.runHalf(b, k), [base, h]);
    console.log(`\n${{ files: 'files: with recordings, music and rolling', events: 'events: with recordings, events, voice and the end of the clock', synth: 'synth: WITHOUT any files' }[part]}`);
    if (part === 'files') {
      const dec = await page.evaluate(() => window.decodeAll());
      ok('every manifest file decodes and sounds', !dec.bad.length, `${dec.n} files ${dec.bad.join('; ')}`);
      console.log('      join/neighbourhood sharpness', JSON.stringify(dec.loops));
    }
    if (part === 'synth') { const other = await fresh(), [a, b] = await Promise.all([half(page, 'steady'), half(other, 'events')]); await other.close(); steady(a, real); events(b, real); }        // side by side, each with an engine of its own
    else if (part === 'files') steady(await half(page, 'steady'), real);
    else events(await half(page, 'events'), real);
    console.log(`      ${part} took ${spent(t1)}`);
  }
} catch (e) {
  if (/Target (page, context or browser|crashed)|has been closed|Target closed|Browser closed/i.test(String(e))) { console.error(`\nThe page went away after ${spent()}. If this ran under a time limit, the limit did it: this is no verdict on the sound.`); await browser.close().catch(() => {}); process.exit(3); }
  problems.push(String(e)); console.error(e);
}
await browser.close(); server.close();
console.log(`\n${spent()} in all`);
console.log(problems.length ? `\n${problems.length} problem(s):\n- ${problems.join('\n- ')}` : '\nAll audio checks passed.');
process.exit(problems.length ? 1 : 0);
