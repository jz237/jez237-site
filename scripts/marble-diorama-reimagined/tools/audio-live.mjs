// Listening to the engine inside the running game (used by play-more's `mix`): surfaces, force, ducking, the last ten seconds, pause, suspension.
import assert from 'node:assert/strict';
export async function live(g) {
  const p = g.page, ev = (f, a) => p.evaluate(f, a), wait = (ms) => p.waitForTimeout(ms), out = [];
  await p.mouse.click(5, 5); await g.until('MM.game.audio.ctx?.state==="running"', 5000);
  await ev(() => MM.go('play')); await g.until('MM.state==="race"', 40000); await ev(() => MM.game.audio.worldReady);
  // surfaces: the same marble at the same speed on each material, by ear of an analyser on the rolling bus
  const S = await ev(async () => {
    const A = MM.game.audio, L = { pos: [0, 14, 14], right: [1, 0, 0] }, real = A.update, an = A.ctx.createAnalyser(); an.fftSize = 4096; an.smoothingTimeConstant = 0; A.n.roll.connect(an); A.update = () => {};
    const f = new Float32Array(2048), hz = A.ctx.sampleRate / 4096, R = {}, nap = (ms) => new Promise((r) => setTimeout(r, ms));
    for (const fam of ['wood', 'metal', 'porcelain', 'paper', 'glass', 'candy', 'snow']) { R[fam] = []; for (const sp of [2, 6, 12]) { let x = 0, last = performance.now(); const band = new Float64Array(24); let n = 0; const t0 = last; while (performance.now() - t0 < 900) { await nap(16); const now = performance.now(), dt = (now - last) / 1000; last = now; x += sp * dt; real.call(A, { dt, marbles: [{ pos: [x, 0, 0], speed: sp, grounded: true, mat: fam, alive: true }], listener: { pos: [x, 14, 14], right: [1, 0, 0] }, timeLeft: 60, intensity: 0.5 }); if (now - t0 > 350) { an.getFloatFrequencyData(f); n++; for (let i = 2; i < 2048; i++) { const b = Math.floor(Math.log2((i * hz) / 60) * 3); if (b >= 0 && b < 24) band[b] += 10 ** (f[i] / 10); } } }
        const e = [...band].map((v) => v / n), all = e.reduce((s, v) => s + v, 0); R[fam].push({ db: +(10 * Math.log10(all + 1e-12)).toFixed(1), mid: Math.round(e.reduce((s, v, i) => s + v * 60 * 2 ** ((i + 0.5) / 3), 0) / all), e: e.map((v) => 10 * Math.log10(v / all + 1e-6)) }); } }
    // force: single knocks, then forty in a third of a second
    const an2 = A.ctx.createAnalyser(); an2.fftSize = 8192; A.n.sfx.connect(an2); const t = new Float32Array(8192), hit = [];
    real.call(A, { dt: 0.016, marbles: [], listener: L }); await nap(900);
    for (const speed of [1, 3, 6, 12]) { let best = 0; for (let k = 0; k < 3; k++) { A.event({ type: 'impact', speed, mat: 'wood', kind: 'static', i: 0, pos: [0, 0, 0] }, {}); await nap(150); an2.getFloatTimeDomainData(t); let m = 0; for (const v of t) m = Math.max(m, Math.abs(v)); best += m / 3; await nap(350); } hit.push(+(20 * Math.log10(best)).toFixed(1)); }
    let started = 0; const play = A.play; A.play = function (k, o) { if (/^(hit|body)_/.test(k)) started++; return play.call(A, k, o); }; for (let k = 0; k < 40; k++) { A.event({ type: 'impact', speed: 5, mat: 'wood', kind: 'static', i: 0, pos: [0, 0, 0] }, {}); await nap(8); } A.play = play; const took = 40 * 8;
    A.update = real; A.n.roll.disconnect(an); A.n.sfx.disconnect(an2); return { R, hit, started, took };
  });
  const names = Object.keys(S.R), far = []; for (const f of names) { const [a, b, c] = S.R[f]; assert.ok(a.db < b.db - 2 && b.db < c.db - 1, `${f} does not grow with speed: ${[a.db, b.db, c.db]}`); assert.ok(c.mid > a.mid * 1.15, `${f} does not brighten with speed: ${a.mid} ${c.mid}`); }
  for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) { const a = S.R[names[i]][1].e, b = S.R[names[j]][1].e; far.push([Math.sqrt(a.reduce((s, v, k) => s + (Math.max(v, -40) - Math.max(b[k], -40)) ** 2, 0) / a.length), names[i] + '/' + names[j]]); }
  far.sort((a, b) => a[0] - b[0]); assert.ok(far[0][0] > 2.5, `two surfaces sound alike: ${far[0]}`);
  out.push(`rolling at 2/6/12: ${names.map((f) => `${f} ${S.R[f].map((x) => x.db).join('/')} dB, ${S.R[f][1].mid} Hz`).join('; ')}; closest pair ${far[0][1]} ${far[0][0].toFixed(1)} dB apart`);
  assert.ok(S.hit.every((v, i) => !i || v > S.hit[i - 1] + 1.5), `knocks do not follow force: ${S.hit}`); assert.ok(S.started <= 16, `machine gun: ${S.started} knocks`); out.push(`knocks ${S.hit.join('/')} dB, forty in a burst start ${S.started} sounds`);
  // the toymaker speaks: the music and the marble step back, and return
  const duck = await ev(async () => { const A = MM.game.audio, nap = (ms) => new Promise((r) => setTimeout(r, ms)); while (A._voice.now) await nap(50); await nap(1500); const a = A.n.speechDuck.gain.value; A.say('goal', { priority: 3 }); await nap(700); const b = A.n.speechDuck.gain.value, r = A.n.rollDuck.gain.value; while (A._voice.now) await nap(50); await nap(1700); return [a, b, r, A.n.speechDuck.gain.value].map((x) => +x.toFixed(2)); });
  assert.ok(duck[0] > 0.95 && duck[1] < 0.56 && duck[2] < 0.75 && duck[3] > 0.95, `ducking ${duck}`); out.push(`ducking ${duck.join(' ')}`);
  // the last ten seconds
  await ev(() => { MM.sim.marbles[0].time = 9.4; }); await wait(2600); const last = await ev(() => ({ st: MM.state, hurry: MM.game.audio._hurry, rate: MM.game.audio._track.src.playbackRate.value })); assert.ok(last.hurry && last.rate > 1.03, JSON.stringify(last)); await ev(() => { MM.sim.marbles[0].time = 60; }); await wait(300); assert.equal(await ev(() => MM.game.audio._hurry), false); out.push(`hurry ${last.rate.toFixed(3)}`);
  // pause: a warm blanket, and off again
  await p.keyboard.press('Escape'); await g.until('MM.state==="pause"', 4000); await wait(700); const lp = () => ev(() => Math.round(MM.game.audio.n.musicLP.frequency.value)), shut = await lp(); assert.ok(shut < 520, `paused low-pass ${shut}`); await ev(() => MM.game.acts?.resume ? MM.game.acts.resume() : MM.go('resume')); await g.until('MM.state==="race"', 8000); await wait(1200); const open = await lp(); assert.ok(open > 2400, `after the pause ${open}`); out.push(`pause ${shut} Hz, back ${open} Hz`);
  // the browser takes the sound away, and the tab is left and found again
  const st = () => ev(() => MM.game.audio.ctx.state); await ev(() => MM.game.audio.ctx.suspend()); assert.equal(await st(), 'suspended'); await p.mouse.click(400, 300); await wait(500); assert.equal(await st(), 'running', 'a click does not bring the sound back');
  const hide = (h) => ev((v) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => v }); document.dispatchEvent(new Event('visibilitychange')); }, h); await hide(true); await wait(500); assert.equal(await st(), 'suspended'); await hide(false); await wait(700); assert.equal(await st(), 'running');
  const heard = await ev(async () => { const A = MM.game.audio, an = A.n.meter, t = new Float32Array(an.fftSize); let m = 0; for (let k = 0; k < 20; k++) { an.getFloatTimeDomainData(t); for (const v of t) m = Math.max(m, Math.abs(v)); await new Promise((r) => setTimeout(r, 50)); } return m; }); assert.ok(heard > 0.02, `silent after coming back (${heard})`); assert.deepEqual(await ev(() => MM.game.audio.errors), []); out.push('back after suspension and a tab switch');
  return out.join('\n       ');
}
