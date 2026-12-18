// scripts/talonfall/sound_check.mjs
// Checks the packed sound effects and the stage sound in a real browser:
//   1. every effect in js/sfx_pack.js starts where the table says it does once Chrome has decoded the MP3
//      (an encoder delay would clip the attack of every gunshot), and the gaps between effects are silent;
//   2. each ambience loop wraps onto itself;
//   3. in play, the pack is loaded, a stage switches its ambience on and off, the voice limit holds,
//      and no narration plays outside a cutscene.
import { startStaticServer, launchBrowser, mockScoreEndpoint } from './_server.mjs';

const srv = await startStaticServer();
const browser = await launchBrowser(['--autoplay-policy=no-user-gesture-required']);
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
const scores = await mockScoreEndpoint(page);
await page.goto(`${srv.url}/games/2026-12-10/talonfall/index.html`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => !!window.__TALONFALL, { timeout: 30000 });

let fail = 0;
const check = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) fail++; };

const pack = await page.evaluate(async () => {
  const { SFX, AMB } = await import('./js/sfx_pack.js');
  const AC = window.OfflineAudioContext;
  const dec = async (url) => new AC(1, 44100, 44100).decodeAudioData(await (await fetch(url)).arrayBuffer());
  const buf = await dec('./assets/audio/sfx_pack.mp3');
  const d = buf.getChannelData(0), sr = buf.sampleRate;
  const out = { count: Object.keys(SFX).length, seconds: buf.duration, worstOnsetMs: 0, worstId: '', quiet: [], noisyGap: [], early: [] };
  for (const [id, [start, len]] of Object.entries(SFX)) {
    const a = Math.floor(start * sr), b = Math.min(d.length, Math.floor((start + len) * sr));
    let pk = 0;
    for (let i = a; i < b; i++) pk = Math.max(pk, Math.abs(d[i]));
    if (pk < 0.1) out.quiet.push(id);
    // nothing may sound before its table entry; the sharp ones (guns, clicks) must also start right on it
    let first = -1, on = -1;
    for (let i = Math.max(0, a - Math.floor(0.08 * sr)); i < b; i++) {
      if (first < 0 && Math.abs(d[i]) > 0.004) first = i;
      if (Math.abs(d[i]) > pk * 0.06) { on = i; break; }
    }
    if ((a - first) / sr > 0.006) out.early.push(id);
    if (/^(gun|cannon|ui_click|sight_lock|reflect|drone)/.test(id)) {
      const ms = Math.abs((on - a) / sr) * 1000;
      if (ms > out.worstOnsetMs) { out.worstOnsetMs = ms; out.worstId = id; }
    }
    let g = 0, n = 0;
    for (let i = Math.max(0, a - Math.floor(0.09 * sr)); i < a - Math.floor(0.03 * sr); i++) { g += d[i] * d[i]; n++; }
    if (n && Math.sqrt(g / n) > 0.004) out.noisyGap.push(id);
  }
  out.loops = {};
  for (const [id, period] of Object.entries(AMB)) {
    const lb = await dec(`./assets/audio/amb_${id}.mp3`);
    const x = lb.getChannelData(0), s0 = Math.floor(0.05 * sr), s1 = Math.floor((0.05 + period) * sr), n = Math.floor(0.4 * sr);
    let ab = 0, aa = 0, bb = 0;
    for (let i = 0; i < n && s1 + i < x.length; i++) { ab += x[s0 + i] * x[s1 + i]; aa += x[s0 + i] ** 2; bb += x[s1 + i] ** 2; }
    out.loops[id] = { seconds: lb.duration, period, wrap: ab / Math.sqrt(aa * bb + 1e-12) };
  }
  return out;
});
console.log(`pack: ${pack.count} effects in ${pack.seconds.toFixed(1)} s`);
check(pack.count >= 45, `the pack lists ${pack.count} effects`);
check(pack.worstOnsetMs < 15, `guns, cannons and clicks start within 15 ms of their table entry (worst ${pack.worstOnsetMs.toFixed(1)} ms: ${pack.worstId})`);
check(pack.early.length === 0, `no effect sounds before its table entry ${pack.early.join(' ')}`);
check(pack.quiet.length === 0, `no effect is silent ${pack.quiet.join(' ')}`);
check(pack.noisyGap.length === 0, `the gaps between effects are silent ${pack.noisyGap.join(' ')}`);
for (const [id, l] of Object.entries(pack.loops)) check(l.seconds > l.period + 0.6 && l.wrap > 0.9, `ambience ${id}: ${l.period} s loop wraps onto itself (match ${l.wrap.toFixed(3)})`);

// in play: region 4 opens with a tunnel
// `want` is the ambience expected: the page is polled for it (up to 20 s), because a software-rendered browser
// draws only a few frames a second and the stage light and sound follow the frames.
const play = async (region, stageIndex, want = null) => page.evaluate(async ([region, stageIndex, want]) => {
  const T = window.__TALONFALL;
  T.returnToTitle();
  T.getAudio().unlock();
  T.startRun({ mode: 'campaign', difficulty: 'normal', startRegion: region, seed: 20261211, isDemo: true, isTest: true, ranked: false, aiLabel: 'SOUND' });
  const st = T.getSim().state;
  if (stageIndex >= 0) {
    const sp = T.getRenderer().terrain.stageSpan(st.region, stageIndex);
    st.worldZ = st.regionStartZ + (sp[0] + sp[1]) / 2; st.maxWorldZ = st.worldZ;
  }
  await new Promise((r) => setTimeout(r, 3500));
  for (let i = 0; want && i < 66 && T.getAudio().getDiagnostics().ambience !== want; i++) await new Promise((r) => setTimeout(r, 250));
  const d = T.getAudio().getDiagnostics();
  return { ...d, running: T.getAudio().isRunning(), stage: T.getRenderer().getStage().type, kinds: T.getRenderer().terrain.stagesOf(st.region) };
}, [region, stageIndex, want]);

const inTunnel = await play(4, 0, 'tunnel');
console.log(JSON.stringify(inTunnel));
check(inTunnel.running, 'the audio context is running');
check(inTunnel.sfxPack === 'loaded', 'the effects pack is loaded in the game');
check(inTunnel.stage === 'tunnel' && inTunnel.kinds[0] === 'tunnel', 'region 4, first stage: the renderer reports a tunnel');
check(inTunnel.ambience === 'tunnel', 'the tunnel ambience is playing');
check(inTunnel.voices <= 30, `voice limit holds (${inTunnel.voices} playing)`);
const inSky = await play(7, 0, 'sky');
check(inSky.stage === 'sky' && inSky.ambience === 'sky', `region 7, first stage: sky, with its ambience (${inSky.stage}, ${inSky.ambience})`);
const open = await play(4, -1);
check(open.stage === null && open.ambience === null, `on open ground there is no stage and no ambience (${open.stage}, ${open.ambience})`);
check(open.voicePlayedOutsideCutscene === 0, 'no narration outside a cutscene');
check(scores.getPostHits() === 0, 'no score was posted');
check(errors.length === 0, `no page errors ${errors.slice(0, 3).join(' | ')}`);

await browser.close();
await srv.close();
console.log(fail ? `\nSOUND CHECK FAILED (${fail})` : '\nSOUND CHECK PASSED');
process.exit(fail ? 1 : 0);
