// Records what the real game plays while the autopilot rolls each world, whole mix and separate parts, and measures it.
//   node tools/audio-mix.mjs [world,world] [--keep] [--out tmp/mix] [--quality 0] [--jobs 3]      needs ffmpeg; about a minute a world, three browsers at a time
// Any course id will do (classic-beginner …); by default the seven worlds and one classic, since the six classics share their sound.
// Prints per world: integrated loudness of the race (LUFS), true peak, the level of music, effects and voice on their own,
// how far the music steps back under the voice, and the loudness of the last seconds. Exits with 1 when a target is missed.
import { serve, launch, open, arg } from './play.mjs'; import { spawnSync } from 'node:child_process'; import { mkdir, writeFile, rm } from 'node:fs/promises';
const ALL = ['practice', 'beginner', 'intermediate', 'aerial', 'silly', 'ultimate', 'express', 'classic-practice'], out = String(arg('out', 'tmp/mix')), PARTS = ['mix', 'music', 'sfx', 'voice'];
const ids = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2].split(',') : ALL;
/** In the page: four lossless recorders on the audio thread, so a slow frame cannot tear the recording. */
export const RECORD = () => {
  const A = MM.game.audio, n = A.n, log = (window.LOG = []), R = (window.REC = {});
  const tone = A.ctx.createConstantSource(); tone.offset.value = 1e-5; tone.start();   // keeps a silent bus on the clock, or the parts drift apart
  for (const [k, node] of Object.entries({ mix: n.out, music: n.musicVol, sfx: n.sfxVol, voice: n.voiceVol })) { const d = A.ctx.createMediaStreamDestination(); node.connect(d); tone.connect(d); const r = new MediaRecorder(d.stream, { mimeType: 'audio/webm;codecs=pcm' }), c = []; r.ondataavailable = (e) => c.push(e.data); r.start(500); R[k] = { r, c, d, node }; }
  const t0 = A.ctx.currentTime, note = (x) => log.push([+(A.ctx.currentTime - t0).toFixed(3), x]), ev = A.event, sp = A._speak;
  A.event = function (e, i) { if (e.type !== 'impact') note(e.type + (e.k ?? '')); return ev.call(this, e, i); };
  A._speak = function (k, ...r) { note('say ' + k); return sp.call(this, k, ...r); };
};
export const TAKE = async (k) => { const { r, c, d, node } = window.REC[k]; if (r.state !== 'inactive') await new Promise((ok) => { r.onstop = ok; r.stop(); }); node.disconnect(d); const u = new Uint8Array(await new Blob(c).arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
const ff = (...a) => { const r = spawnSync('ffmpeg', ['-hide_banner', ...a], { maxBuffer: 1 << 29 }); return { out: r.stdout, err: String(r.stderr) }; };
export const pcm = (f, from = 0, len = 1e4) => { const b = ff('-v', 'error', '-ss', String(from), '-t', String(len), '-i', f, '-ac', '1', '-ar', '48000', '-f', 'f32le', '-').out; return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~3))); };
export const lufs = (f, from = 0, len = 1e4) => { const e = ff('-ss', String(from), '-t', String(len), '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-').err.split('Summary:').pop(); const g = (r) => +(e.match(r)?.[1] ?? -99); return { I: g(/I:\s+(-?[\d.]+) LUFS/), LRA: g(/LRA:\s+(-?[\d.]+) LU/), peak: g(/Peak:\s+(-?[\d.]+) dBFS/) }; };
export const db = (x, a = 0, z = x.length) => { let s = 0; a = Math.max(0, a | 0); z = Math.min(x.length, z | 0); for (let i = a; i < z; i++) s += x[i] * x[i]; return 10 * Math.log10(s / Math.max(1, z - a) + 1e-12); };
export async function record(b, url, id, end = 'MM.state==="results"') {
  const g = await open(b, url, { size: [640, 360], query: `qa=1&noidle=1&autoplay=1&quality=${arg('quality', 0)}` }), ev = (f, a) => g.page.evaluate(f, a); await g.ready();
  await ev(() => MM.game.audio.unlock()); await ev(async (id) => { const G = MM.game; if (!G.items.some((x) => x.id === id)) await G.shelf(id.startsWith('classic-') ? 'classics' : 'worlds'); await G.pick(G.items.findIndex((x) => x.id === id)); }, id); await g.until('!MM.game.presenting', 60000); await ev(() => MM.go('play')); await g.until('MM.state==="race"', 40000); await ev(RECORD); await g.until(end, 150000); await g.page.waitForTimeout(400);
  const r = { id, log: await ev(() => LOG), t: await ev(() => MM.sim.marbles[0].finishT), errs: await ev(() => MM.game.audio.errors), files: {} };
  for (const k of PARTS) { const f = `${out}/${id}-${k}.webm`; await writeFile(f, Buffer.from(await ev(TAKE, k), 'base64')); r.files[k] = f; } await writeFile(`${out}/${id}.json`, JSON.stringify(r)); await g.ctx.close(); return r;
}
export function measure(r) {
  const at = (x) => r.log.find((l) => l[1].startsWith(x))?.[0], goal = at('goal') ?? 45, F = r.files, race = Math.max(5, goal - 2), m = lufs(F.mix, 2, race), row = { id: r.id, race: m.I, LRA: m.LRA, peak: lufs(F.mix).peak, music: lufs(F.music, 2, race).I, sfx: lufs(F.sfx, 2, race).I, voice: lufs(F.voice).I };
  // how much quieter the music bus is while a line is spoken than in the second before it: the duck is a gain, so compare the same music
  const mu = pcm(F.music), vo = pcm(F.voice), sr = 48000, duck = []; for (const [t, w] of r.log) if (w.startsWith('say ')) { const i = (t + 0.35) * sr; if (db(vo, i, i + sr * 0.4) > -50) duck.push([w.slice(4), +db(vo, i, i + sr * 0.4).toFixed(1), +db(mu, i, i + sr * 0.4).toFixed(1)]); }
  row.lines = duck; return row;
}
if (process.argv[1].replaceAll('\\', '/').endsWith('tools/audio-mix.mjs')) {
  await mkdir(out, { recursive: true }); const s = await serve(), rows = [], todo = [...ids]; let bad = 0;
  await Promise.all(Array.from({ length: +arg('jobs', 3) }, async () => { const b = await launch(); for (let id; (id = todo.shift()); ) { try { const r = await record(b, s.url, id), m = measure(r); if (r.errs.length) { bad++; console.log(id, 'errors', r.errs); } rows.push(m); console.log(id.padEnd(13), `race ${m.race} LUFS, range ${m.LRA}, peak ${m.peak} | music ${m.music}, effects ${m.sfx}, voice ${m.voice} | ${r.t?.toFixed(1)} s | voice over music: ${m.lines.map((l) => `${l[0]} ${(l[1] - l[2]).toFixed(1)}`).join(', ')}`); if (!arg('keep', false)) for (const f of Object.values(r.files)) await rm(f, { force: true }); } catch (e) { bad++; console.log('FAIL', id, String(e.message).slice(0, 500)); } } await b.close(); })); s.close();
  if (rows.length > 1) { const L = rows.map((r) => r.race), spread = Math.max(...L) - Math.min(...L); if (spread > 1.5) bad++; console.log(`spread between worlds ${spread.toFixed(1)} LU (1.5 allowed)`); } if (rows.some((r) => r.peak > -0.3)) { bad++; console.log('a peak is too close to full scale'); }
  process.exit(bad ? 1 : 0);
}
