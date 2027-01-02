// node tools/record-sounds.mjs <page of the dev server> <out.wav> [script.json] : writes down what the page would play.
// The page itself runs, step by step, in a headless Chrome, and its own Sound plays into an OfflineAudioContext: the
// same sounds, levels, places and limiter as for a visitor, only not in real time. The default script shows the small
// sounds; another one is {"seconds":n,"at":[[seconds,"an expression; `desert` is the page"],...]}.
import {spawn} from 'node:child_process';
import {mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const [url, file, script] = process.argv.slice(2), chrome = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', wait = ms => new Promise(r => setTimeout(r, ms));
if (!file) throw new Error('node tools/record-sounds.mjs <page> <out.wav> [script.json]');
/** As soon as the last one is over. */
const habit = what => `!desert.brain.habits.doing&&desert.brain.habits.begin('${what}')`;
const plan = script ? JSON.parse(readFileSync(script, 'utf8')) : {seconds: 77, at: [
  // Close by, in the daytime.
  [0, 'close()'], [.9, habit('sneeze')], [4, habit('sneeze')], [7, habit('yawn')], [12.3, habit('scratch')], [17.6, habit('wipe')],
  // The evening: an hour and a half in seven seconds. (Its way to bed is left out: here only the crickets are to be heard.)
  [23, 'far()||void (desert.brain.restInHide=()=>{},desert.brain.goTo=()=>false,desert.rig.onFootDown=undefined)'], [23.5, 'dusk(24.5,30)'],
  // A storm comes up.
  [37, 'void (desert.sound.solo.next=0)'], [44, 'desert.sound.prepareWeather()'], [45, 'blow(0,.45,3)'], [47, 'desert.sound.thunder(.0,0)'], [50, 'blow(.5,.7,4)'], [54.5, 'desert.sound.thunder(.12,0)'], [56, 'blow(1,.95,3)'],
  [60.5, 'desert.sound.thunder(1,0)'], [69, 'blow(0,0,6)']]};

const dir = mkdtempSync(path.join(os.tmpdir(), 'record-')), child = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', '--disable-background-networking', '--disable-component-update', '--disable-sync', '--window-size=640,400', 'about:blank'], {stdio: ['ignore', 'ignore', 'pipe']});
const done = async code => {child.kill(); await wait(500); try {rmSync(dir, {recursive: true, force: true, maxRetries: 4});} catch {/* still in use */} process.exit(code);};
setTimeout(() => {console.error('took too long'); void done(2);}, 280000);
const base = await new Promise((ok, no) => {let s = ''; child.stderr.on('data', d => {s += d; const m = /ws:\/\/([^/]+)/.exec(s); if (m) ok(`http://${m[1]}`);}); setTimeout(() => no(new Error('no browser')), 20000);});
const page = (await (await fetch(`${base}/json`)).json()).find(t => t.type === 'page'), ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise(r => {ws.onopen = r;});
let id = 0; const open = new Map(), ask = (method, params = {}) => new Promise(r => {open.set(++id, r); ws.send(JSON.stringify({id, method, params}));});
ws.onmessage = m => {const d = JSON.parse(m.data); if (d.id) {open.get(d.id)?.(d.result ?? d.error); open.delete(d.id);}};
const run = async expression => {const {result, exceptionDetails: e} = await ask('Runtime.evaluate', {expression, awaitPromise: true, returnByValue: true}); if (e) {console.error(e.exception?.description ?? e.text); await done(1);} return result?.value;};
await ask('Runtime.enable'); await ask('Page.enable'); await ask('Page.navigate', {url});
for (let i = 0; i < 400 && !await run('!!window.desertReady'); i++) await wait(150);

const said = await run(`(async () => {
  const plan = ${JSON.stringify(plan)}, D = 1 / 60, rate = 48000, said = [], ctx = new OfflineAudioContext(2, plan.seconds * rate, rate);
  desert.animation?.stop(); desert.sound.on && desert.sound.toggle();
  for (let i = 0; i < 400 && !(desert.brain.mode === 'bask' && desert.brain.calm); i++) for (let k = 0; k < 6; k++) desert.simulationStep(D);
  // It stays where it is, and only the script begins a habit.
  const {brain, sound} = desert, V = desert.camera.position.constructor; brain.habits.shuffle(3); brain.habits.wait = 1e9; brain.holdFor = 1e9;
  let now = 0; const from = {hours: 12, rain: 0, wind: 0}; let dusk, gale;
  const look = (p, t) => {desert.view.touched(); desert.camera.position.copy(p); desert.controls.target.copy(t); desert.controls.update(); desert.camera.updateMatrixWorld();};
  const close = () => {const s = desert.rig.snout; look(new V(s.x + .08, s.y + .09, s.z + .24), s);};
  const far = () => look(new V(0, .42, 1.75), new V(0, .12, 0));
  const evening = (a, b) => {dusk = [a, b, 16.8];}; const blow = (rain, wind, time) => {gale = [now, time, from.rain, from.wind, rain, wind];};
  Object.defineProperty(ctx, 'state', {get: () => 'running'});
  const go = ctx.resume.bind(ctx); ctx.resume = () => Promise.resolve(); ctx.suspend = (stop => t => t === undefined ? Promise.resolve() : stop(t))(ctx.suspend.bind(ctx));
  sound.open = () => ctx; sound.toggle();
  // What the page makes in its first seconds of listening is ready when the recording begins.
  for (let i = 0; i < 900; i++) {const list = sound.missing.length ? sound.missing : sound.later, job = list.shift(); if (!job) break; if (job() === true) list.unshift(job);}
  let worst = 0, all = 0, steps = 0; const queue = [...plan.at];
  const step = () => {
    while (queue.length && queue[0][0] <= now) {const [t, what] = queue.shift(), is = new Function('desert', 'close', 'far', 'dusk', 'blow', 'return (' + what + ')')(desert, close, far, evening, blow); if (is === false) queue.unshift([now + .1, what]); else said.push(now.toFixed(1) + ' ' + what.slice(0, 60)); if (is !== true && is !== undefined && is !== false) said.push(t + ' ' + is);}
    if (dusk) {const u = Math.min(1, Math.max(0, (now - dusk[0]) / (dusk[1] - dusk[0]))); desert.hours = dusk[2] + u * (18.3 - dusk[2]);}
    if (gale) {const u = Math.min(1, (now - gale[0]) / gale[1]); from.rain = gale[2] + (gale[4] - gale[2]) * u; from.wind = gale[3] + (gale[5] - gale[3]) * u; sound.weather(from.rain, from.wind); desert.weather.rain = from.rain; desert.weather.wind = from.wind;}
    const t = performance.now(), real = sound.step; let own = 0; sound.step = dt => {const a = performance.now(); real.call(sound, dt); own = performance.now() - a;};
    desert.simulationStep(D); delete sound.step; worst = Math.max(worst, own); all += own; if (own > 5) said.push('at ' + now.toFixed(2) + ' s ' + own.toFixed(1) + ' ms'); steps++; now += D;
  };
  step();
  for (let k = 1; k * D < plan.seconds - .01; k++) void ctx.suspend(k * D).then(() => {try {step();} catch (e) {said.push(String(e));} void go();});
  const sound_ = await ctx.startRendering(), n = sound_.length, bytes = new Int16Array(n * 2), [L, R] = [0, 1].map(i => sound_.getChannelData(i)); let peak = 0;
  for (let i = 0; i < n; i++) {peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i])); bytes[2 * i] = Math.max(-1, Math.min(1, L[i])) * 32767; bytes[2 * i + 1] = Math.max(-1, Math.min(1, R[i])) * 32767;}
  window.recorded = new Uint8Array(bytes.buffer);
  return {said: said, peak, 'a step of Sound (ms), longest': worst, 'and on average': all / steps};
})()`);
console.log(said);
const parts = [], length = await run('recorded.length');
for (let i = 0; i < length; i += 3e6) parts.push(Buffer.from(await run(`(() => {let s = ''; const x = recorded.subarray(${i}, ${i + 3e6}); for (let k = 0; k < x.length; k += 8192) s += String.fromCharCode(...x.subarray(k, k + 8192)); return btoa(s);})()`), 'base64'));
const data = Buffer.concat(parts), head = Buffer.alloc(44);
head.write('RIFF', 0); head.writeUInt32LE(36 + data.length, 4); head.write('WAVEfmt ', 8); head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20); head.writeUInt16LE(2, 22); head.writeUInt32LE(48000, 24); head.writeUInt32LE(192000, 28); head.writeUInt16LE(4, 32); head.writeUInt16LE(16, 34); head.write('data', 36); head.writeUInt32LE(data.length, 40);
writeFileSync(file, Buffer.concat([head, data])); console.log(file, data.length / 192000, 's');
await done(0);
