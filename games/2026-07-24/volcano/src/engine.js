import { Gpu, perspective, lookAt, mul, invert, clamp } from './gpu.js';
import { COMMON } from './common.wgsl.js';
import * as S from './sim.wgsl.js';
import * as R from './render.wgsl.js';
import * as P from './planet.wgsl.js';

export const TIERS = {
  low:   { N: 512,  grid: 512,  step: 1, air: [64, 48, 64],    surge: 256, jac: 10, pts: 14000, vol: 0.50, steps: 64,  taps: 1, res: 0.78, maxPx: 1.0e6, sub: 2, pmap: 1024, psim: 512, psteps: 44, ptaps: 1, debris: 1200 },
  med:   { N: 1024, grid: 512,  step: 2, air: [96, 68, 96],    surge: 256, jac: 14, pts: 36000, vol: 0.45, steps: 84,  taps: 1, res: 0.80, maxPx: 1.6e6, sub: 3, pmap: 2048, psim: 512, psteps: 60, ptaps: 1, debris: 2200 },
  high:  { N: 1024, grid: 1024, step: 1, air: [140, 100, 140], surge: 512, jac: 20, pts: 90000, vol: 0.50, steps: 112, taps: 2, res: 1.0,  maxPx: 2.8e6, sub: 4, pmap: 2048, psim: 1024, psteps: 84, ptaps: 2, debris: 4000 },
  ultra: { N: 1024, grid: 1024, step: 1, air: [188, 136, 188], surge: 512, jac: 28, pts: 160000, vol: 0.62, steps: 150, taps: 2, res: 1.0, maxPx: 5.2e6, sub: 4, pmap: 4096, psim: 1024, psteps: 120, ptaps: 3, debris: 6500 },
};
const HDR = 'rgba16float';
const att = (view, load = 'clear') => ({ view, loadOp: load, storeOp: 'store', clearValue: [0, 0, 0, 0] });
const T = () => GPUTextureUsage, B = () => GPUBufferUsage;
export const TOWN = [2.45, 3.75];
const VA = 1.2, VE = 0.24; export const VENT = [Math.cos(VA) * Math.cos(VE), Math.sin(VE), Math.sin(VA) * Math.cos(VE)]; // where the island is on the planet

export class Engine {
  static async create(canvas, tier, onProgress = () => {}) {
    if (!navigator.gpu) throw Error('nogpu');
    const adapter = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' });
    if (!adapter) throw Error('nogpu');
    const device = await adapter.requestDevice({});
    const e = new Engine(); e.canvas = canvas; e.device = device; e.adapter = adapter;
    e.lost = device.lost.then(i => { if (i.reason !== 'destroyed') { e.dead = true; e.onlost?.(i); } });
    e.gpuErrors = []; device.addEventListener('uncapturederror', ev => { if (e.gpuErrors.length < 8) { e.gpuErrors.push(ev.error.message); console.error('[volcano]', ev.error.message); } });
    e.ctx = canvas.getContext('webgpu'); e.format = navigator.gpu.getPreferredCanvasFormat();
    e.ctx.configure({ device, format: e.format, alphaMode: 'opaque' });
    e.g = new Gpu(device, COMMON); e.frame = 0; e.scale = 1;
    await e._init(tier, onProgress); if (e.dead) throw Error('lost');
    return e;
  }

  async _init(tier, progress) {
    const g = this.g, d = this.device;
    this.u = new Float32Array(232); this.ub = g.buf('uni', 928, B().UNIFORM | B().COPY_DST);
    this.sL = d.createSampler({ magFilter: 'linear', minFilter: 'linear', mipmapFilter: 'linear' });
    this.sR = d.createSampler({ magFilter: 'linear', minFilter: 'linear', mipmapFilter: 'linear', addressModeU: 'repeat', addressModeV: 'repeat', addressModeW: 'repeat' });
    this.sA = d.createSampler({ magFilter: 'linear', minFilter: 'linear', mipmapFilter: 'linear', addressModeU: 'repeat', addressModeV: 'repeat', maxAnisotropy: 8 });
    // bakes, timed: the noise volume doubles as a GPU speed test
    this.noise = g.tex('noise', [128, 128, 128], 'rgba8unorm', { dim: '3d' });
    this.detail = g.tex('detail', [1024, 1024], 'rgba8unorm', { mips: 10 });
    const noise = await g.compute('noise3', { o3: 'w3:rgba8unorm' }, S.NOISE3);
    const det = await g.compute('detail', { o2: 'w2:rgba8unorm' }, S.DETAIL);
    const mip8 = await g.compute('mip8', { src: 't2', dst: 'w2:rgba8unorm' }, S.MIP());
    await g.check(); progress(0.12);
    const bake = () => { const en = d.createCommandEncoder(), p = en.beginComputePass(); noise(p, { o3: this.noise }, 32, 32, 32); p.end(); d.queue.submit([en.finish()]); return d.queue.onSubmittedWorkDone(); };
    await bake(); const t0 = performance.now(); await bake(); await bake(); this.bench = (performance.now() - t0) / 2;
    // some browsers only report finished work every 100 ms, so time a batch before believing a slow result
    if (this.bench > 60) { const t1 = performance.now(); let w; for (let i = 0; i < 16; i++) w = bake(); await w; this.bench = Math.min(this.bench, (performance.now() - t1) / 16); }
    { const en = d.createCommandEncoder(), p = en.beginComputePass(); det(p, { o2: this.detail.mip[0] }, 128, 128); for (let i = 1; i < 10; i++) { const n = Math.max(1, (1024 >> i) / 8 | 0); mip8(p, { src: this.detail.mip[i - 1], dst: this.detail.mip[i] }, n, n); } p.end(); d.queue.submit([en.finish()]); }
    const mobile = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && Math.min(screen.width, screen.height) < 900);
    this.tierName = tier && TIERS[tier] ? tier : mobile ? (this.bench < 45 ? 'med' : 'low') : this.bench < 7 ? 'ultra' : this.bench < 24 ? 'high' : this.bench < 90 ? 'med' : 'low';
    const q = this.q = TIERS[this.tierName];
    progress(0.2);

    const c = {}; this.c = c; const r = {}; this.r = r;
    const F = 'rgba16float', C = (k, b, code, k2) => g.compute(k, b, code, k2).then(f => { c[k] = f; });
    const U = 'u', SURF = { U, tA: 't2', tN: 't2', tL: 't2', tB: 't2', tSh: 't2', tG: 't2', tLV: 't3', tSky: 't2', tNo: 't3', tDt: 't2', sL: 's', sR: 's', sA: 's', pick: 'ro:vec4f' };
    const pickN = (...n) => Object.fromEntries(n.map(k => [k, SURF[k] || { tD: 't3', tV: 't3', tOc: 't2', tZ: 'td' }[k]]));
    const opaque = { format: 'depth32float', depthWriteEnabled: true, depthCompare: 'greater' };
    const add = [{ format: HDR, blend: { color: { srcFactor: 'one', dstFactor: 'one' }, alpha: { srcFactor: 'one', dstFactor: 'one' } } }];
    const Rn = (k, b, code, o) => g.render(k, b, code, o).then(f => { r[k] = f; });
    const jobs = [
      C('terrain', { oA: 'w2:rgba32float', oB: 'w2:' + F }, S.TERRAIN),
      C('lavaK', { U, tA: 't2', oK: 'w2:r32float' }, S.LAVA_K),
      C('lava', { U, tA: 't2', tB: 't2', tK: 't2', tS: 't2', tLV: 't3', sL: 's', acc: 'rw:array<atomic<u32>>', pick: 'ro:vec4f', oA: 'w2:rgba32float', oB: 'w2:' + F }, S.LAVA_STEP),
      C('derive', { tA: 't2', tB: 't2', oN: 'w2:' + F, oL: 'w2:' + F }, S.DERIVE),
      C('glow', { tL: 't2', tN: 't2', oG: 'w2:' + F }, S.GLOW),
      C('mip', { src: 't2', dst: 'w2:' + F }, S.MIP()),
      C('shadow', { U, tN: 't2', sL: 's', oS: 'w2:' + F }, S.SHADOW),
      C('surge', { U, tS: 't2', tN: 't2', sL: 's', oS: 'w2:' + F }, S.SURGE),
      C('curl', { tV: 't3', o3: 'w3:' + F }, S.CURL),
      C('airV', { U, tV: 't3', tD: 't3', tC: 't3', tN: 't2', tS: 't2', tNo: 't3', sL: 's', sR: 's', o3: 'w3:' + F }, S.AIR_VEL),
      C('airDiv', { U, tV: 't3', tN: 't2', sL: 's', o3: 'w3:' + F }, S.AIR_DIV),
      C('airJac', { tP: 't3', tDv: 't3', o3: 'w3:r32float' }, S.AIR_JAC),
      C('airProj', { tP: 't3', tDv: 't3', tV: 't3', o3: 'w3:' + F }, S.AIR_PROJ),
      C('dyeA', { U, tV: 't3', tD: 't3', sL: 's', o3: 'w3:' + F }, S.DYE_A),
      C('dyeB', { U, tV: 't3', tD: 't3', tF: 't3', tN: 't2', tS: 't2', tG: 't2', tNo: 't3', sL: 's', sR: 's', o3: 'w3:' + F }, S.DYE_B),
      C('lightvol', { U, tD: 't3', sL: 's', o3: 'w3:' + F }, S.LIGHTVOL),
      C('parts', { U, tV: 't3', tN: 't2', sL: 's', pts: 'rw:array<Pt>', acc: 'rw:array<atomic<u32>>' }, S.PARTICLES),
      C('town', { U, tN: 't2', tL: 't2', tS: 't2', sL: 's', hs: 'rw:array<House>' }, S.TOWN),
      C('pick', { U, tZ: 'td', pick: 'rw:vec4f' }, S.PICK),
      C('stats', { tA: 't2', hs: 'ro:array<House>', st: 'rw:array<atomic<u32>>' }, S.STATS),
      C('sky', { U, o2: 'w2:' + F }, R.SKY),
      C('ocean', { U, o2: 'w2:' + F }, R.OCEAN),
      C('down0', { src: 't2', spk: 't2', sL: 's', dst: 'w2:' + F }, R.BLOOM_DOWN, { FIRST: 1 }),
      C('down', { src: 't2', sL: 's', dst: 'w2:' + F }, R.BLOOM_DOWN.replace(/if \(FIRST\).*?\} return c;/s, 'return c;')),
      C('up', { src: 't2', low: 't2', sL: 's', dst: 'w2:' + F }, R.BLOOM_UP),
      Rn('skyd', pickN('U', 'tSky', 'tNo', 'sR'), R.SKYDRAW, { targets: [{ format: HDR }], depth: { format: 'depth32float', depthWriteEnabled: false, depthCompare: 'always' } }),
      Rn('terr', SURF, R.TERRAINDRAW, { targets: [{ format: HDR }], depth: opaque, vconst: { GRID: q.grid, STEP: q.step }, constants: { FLOW: q.taps > 1 ? 3 : 1 } }),
      Rn('sea', pickN('U', 'tN', 'tSh', 'tG', 'tLV', 'tSky', 'tNo', 'tD', 'tOc', 'sL', 'sR', 'sA'), R.OCEANDRAW, { targets: [{ format: HDR }], depth: opaque }),
      Rn('house', { ...pickN('U', 'tN', 'tSh', 'tG', 'tLV', 'tSky', 'tNo', 'sL', 'sR'), hs: 'ro:array<House>' }, R.HOUSEDRAW, { targets: [{ format: HDR }], depth: opaque }),
      Rn('vol', pickN('U', 'tZ', 'tN', 'tG', 'tLV', 'tSky', 'tNo', 'tD', 'tV', 'sL', 'sR'), R.VOLUME, { targets: [{ format: HDR }, { format: HDR }], constants: { STEPS: q.steps, TAPS: q.taps } }),
      Rn('voltaa', { U, tC: 't2', tDm: 't2', tHi: 't2', sL: 's' }, R.VOLTAA, { targets: [{ format: HDR }] }),
      Rn('comp', { U, tZ: 'td', tS0: 't2', tVo: 't2', tVd: 't2', tNo: 't3', sL: 's', sR: 's' }, R.COMPOSITE, { targets: [{ format: HDR }] }),
      Rn('taa', { U, tC: 't2', tZ: 'td', tHi: 't2', sL: 's' }, R.TAA, { targets: [{ format: HDR }] }),
      Rn('spark', { U, pts: 'ro:array<Pt>', tVo: 't2', tDm: 't2', sL: 's' }, R.SPARKS, { targets: add, depth: { format: 'depth32float', depthWriteEnabled: false, depthCompare: 'greater' } }),
      Rn('bolts', { U, seg: 'ro:array<vec4f>', tVo: 't2', tDm: 't2', sL: 's' }, R.BOLTS, { targets: add, depth: { format: 'depth32float', depthWriteEnabled: false, depthCompare: 'greater' } }),
      Rn('final', { U, tC: 't2', spk: 't2', tB: 't2', sL: 's' }, R.FINAL, { targets: [{ format: this.format }] }),
    ];
    let done = 0; jobs.forEach(j => j.then(() => progress(0.2 + 0.7 * ++done / jobs.length), () => {}));
    const res = await Promise.allSettled(jobs); await g.check();
    const bad = res.filter(x => x.status === 'rejected'); if (bad.length) throw Error(bad.map(b => b.reason.message).join('\n'));

    const ix = q.grid, idx = new Uint32Array((ix - 1) * (ix - 1) * 6); let o = 0;
    // strips of 32 columns keep the vertex cache warm
    for (let x0 = 0; x0 < ix - 1; x0 += 32) for (let y = 0; y < ix - 1; y++) for (let x = x0; x < Math.min(x0 + 32, ix - 1); x++) { const a = y * ix + x; idx[o++] = a; idx[o++] = a + ix; idx[o++] = a + 1; idx[o++] = a + 1; idx[o++] = a + ix; idx[o++] = a + ix + 1; }
    this.ib = g.buf('ib', idx.byteLength, B().INDEX | B().COPY_DST); d.queue.writeBuffer(this.ib, 0, idx); this.ibN = idx.length;
    this.skyT = g.tex('sky', [256, 128], F); this.oc = g.tex('ocean', [256, 256], F, { mips: 8 });
    this.pickB = g.buf('pick', 16, B().STORAGE | B().COPY_SRC); this.pickR = g.buf('pickR', 16, B().MAP_READ | B().COPY_DST);
    this.statB = g.buf('stat', 16448, B().STORAGE | B().COPY_SRC | B().COPY_DST); this.statR = g.buf('statR', 16448, B().MAP_READ | B().COPY_DST);
    this.segB = g.buf('seg', 32 * 512, B().STORAGE | B().COPY_DST); this.segN = 0;
    this.resetWorld(); progress(1);
    this.planetReady = this._planet().then(() => { this.hasPlanet = true; }, e => { this.planetFailed = true; console.error('[volcano] planet', e.message); this.gpuErrors.push(e.message); }); // compiles behind the title screen
  }

  async _planet() {
    const g = this.g, q = this.q, F = HDR, U = 'u', c = this.pc = {}, f3 = v => `vec3f(${v.map(x => x.toFixed(6)).join(', ')})`;
    const map = P.PMAP.replaceAll('VENT', f3(VENT)).replaceAll('SEED', f3([7.3, 2.1, 4.4])), draw = P.PDRAW.replaceAll('FLASHY', matchMedia('(prefers-reduced-motion: reduce)').matches ? '0.0' : '1.0');
    const add = [{ format: HDR, blend: { color: { srcFactor: 'one', dstFactor: 'one' }, alpha: { srcFactor: 'one', dstFactor: 'one' } } }];
    [c.map, c.sim, c.stats, c.draw, c.debris] = await Promise.all([
      g.compute('pmap', { o2: 'w2:' + F }, map), g.compute('psim', { U, tS: 't2', tNo: 't3', sR: 's', oS: 'w2:' + F }, P.PSIM), g.compute('pstats', { tS: 't2', tM: 't2', sL: 's', st: 'rw:array<atomic<u32>>' }, P.PSTATS),
      g.render('planet', { U, tM: 't2', tS: 't2', tNo: 't3', sR: 's' }, draw, { targets: [{ format: HDR }], depth: { format: 'depth32float', depthWriteEnabled: true, depthCompare: 'always' }, constants: { STEPS: q.psteps, TAPS: q.ptaps } }),
      g.render('debris', { U }, P.PDEBRIS, { targets: add, depth: { format: 'depth32float', depthWriteEnabled: false, depthCompare: 'greater' } })]); await g.check();
  }
  // textures only exist while the planet is on screen
  openPlanet() {
    if (this.pt) return; const q = this.q, g = this.g, F = HDR; this.pt = { M: g.tex('pmap', [q.pmap, q.pmap / 2], F), S: [g.tex('ps0', [q.psim, q.psim / 2], F), g.tex('ps1', [q.psim, q.psim / 2], F)], i: 0 }; this.pstats = null; this.pgen = (this.pgen || 0) + 1; this.histReset = 1;
    const en = this.device.createCommandEncoder(), p = en.beginComputePass(); this.pc.map(p, { o2: this.pt.M }, q.pmap / 8, q.pmap / 16); p.end(); this.device.queue.submit([en.finish()]);
  }
  closePlanet() { if (!this.pt) return; for (const x of [this.pt.M, ...this.pt.S]) x.tex.destroy(); this.pt = null; this.histReset = 1; this.pvp = null; }

  resetWorld() {
    const g = this.g, q = this.q, F = 'rgba16float', two = (n, s, f, o) => [g.tex(n + '0', s, f, o), g.tex(n + '1', s, f, o)];
    if (this.w) for (const v of Object.values(this.w)) for (const x of [v].flat()) { x.tex ? x.tex.destroy() : x.destroy?.(); }
    const w = this.w = {
      A: two('A', [q.N, q.N], 'rgba32float'), B: two('B', [q.N, q.N], F), K: g.tex('K', [q.N, q.N], 'r32float'),
      N: g.tex('N', [q.N, q.N], F), L: g.tex('L', [q.N, q.N], F), Sh: g.tex('Sh', [q.N / 2, q.N / 2], F), G: g.tex('G', [256, 256], F, { mips: 8 }),
      S: two('S', [q.surge, q.surge], F), V: two('V', q.air, F, { dim: '3d' }), D: two('D', q.air, F, { dim: '3d' }), Tm: g.tex('Tm', q.air, F, { dim: '3d' }), Cu: g.tex('Cu', q.air, F, { dim: '3d' }),
      Dv: g.tex('Dv', q.air, F, { dim: '3d' }), P: two('P', q.air, 'r32float', { dim: '3d' }), LV: g.tex('LV', q.air.map(x => x >> 1), F, { dim: '3d' }),
      pts: g.buf('pts', q.pts * 32, B().STORAGE), acc: g.buf('acc', q.N * q.N * 4, B().STORAGE), hs: null,
    };
    this.ix = { A: 0, S: 0, V: 0, D: 0, P: 0 };
    // a little harbour town on a loose street grid
    let s = 1234567; const rnd = () => ((s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0) >>> 0) / 4294967296;
    const h = []; const ta = Math.atan2(TOWN[1], TOWN[0]);
    for (let i = -9; i <= 9; i++) for (let j = -7; j <= 7; j++) for (let k = 0; k < 2; k++) {
      const u = i * 0.082 + (k - 0.5) * 0.034 + (rnd() - 0.5) * 0.014, v = j * 0.074 + (rnd() - 0.5) * 0.018; const e = Math.hypot(u / 0.74, v / 0.5);
      if (e > 0.55 + rnd() * 0.45) continue; const cs = Math.cos(ta + 0.3), sn = Math.sin(ta + 0.3);
      h.push(TOWN[0] + (v * cs - u * sn), TOWN[1] + (v * sn + u * cs), ta + 0.3 + (rnd() < 0.5 ? 0 : Math.PI / 2) + (rnd() - 0.5) * 0.15, 0.0075 + rnd() * 0.0055, 1, 0, rnd(), -1);
    }
    this.houses = h.length / 8; w.hs = g.buf('hs', h.length * 4, B().STORAGE | B().COPY_DST); this.device.queue.writeBuffer(w.hs, 0, new Float32Array(h));
    const en = this.device.createCommandEncoder(), p = en.beginComputePass();
    this.c.terrain(p, { oA: w.A[0], oB: w.B[0] }, q.N / 8, q.N / 8); p.end(); this.device.queue.submit([en.finish()]);
    this.frame = 0; this.histReset = 1; this.stats = null; this.world = (this.world || 0) + 1;
  }

  resize(cssW, cssH) {
    const q = this.q, dpr = Math.min(window.devicePixelRatio || 1, 2); let W = Math.round(cssW * dpr), H = Math.round(cssH * dpr);
    const cap = Math.sqrt(q.maxPx * 1.6 / (W * H)); if (cap < 1) { W = Math.round(W * cap); H = Math.round(H * cap); }
    let k = q.res * this.scale; k = Math.min(k, Math.sqrt(q.maxPx / (W * H)));
    const w = Math.max(320, Math.round(W * k)), h = Math.max(200, Math.round(H * k));
    if (this.canvas.width !== W || this.canvas.height !== H) { this.canvas.width = W; this.canvas.height = H; }
    if (this.t && this.t.w === w && this.t.h === h) return;
    const g = this.g, RT = T().RENDER_ATTACHMENT; if (this.t) for (const v of Object.values(this.t)) for (const x of [v].flat()) x.tex?.destroy();
    const vw = Math.max(2, Math.round(w * q.vol)), vh = Math.max(2, Math.round(h * q.vol)), rt = (n, a, b, f = HDR) => g.tex(n, [a, b], f, { usage: RT });
    this.t = { w, h, col: rt('col', w, h), z: rt('z', w, h, 'depth32float'), v0: rt('v0', vw, vh), vd: rt('vd', vw, vh), vh: [rt('vh0', vw, vh), rt('vh1', vw, vh)], comp: rt('comp', w, h), hi: [rt('hi0', w, h), rt('hi1', w, h)], spk: rt('spk', w, h) };
    this.t.dn = []; this.t.up = []; for (let i = 0, a = w, b = h; i < 7; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); this.t.dn.push(g.tex('dn' + i, [a, b], HDR)); this.t.up.push(g.tex('up' + i, [a, b], HDR)); }
    this.histReset = 1;
  }

  setBolt(arr) { this.segN = arr.length / 8; this.device.queue.writeBuffer(this.segB, 0, new Float32Array(arr)); }

  // s: scene state assembled by the director
  render(s, dt, simulate = true) {
    if (this.dead || !this.t) return; const t = this.t, w = this.w, c = this.c, r = this.r, q = this.q, d = this.device, u = this.u, ix = this.ix; const f = this.frame;
    // camera
    const halton = (i, b) => { let x = 0, k = 1; while (i > 0) { k /= b; x += k * (i % b); i = i / b | 0; } return x; };
    const jx = (halton(f % 16 + 1, 2) - 0.5) * 2 / t.w, jy = (halton(f % 16 + 1, 3) - 0.5) * 2 / t.h;
    const P = perspective(s.fov, t.w / t.h, 0.02), Vw = lookAt(s.eye, s.target, s.up); const clean = mul(P, Vw); P[8] = -jx; P[9] = -jy; const vp = mul(P, Vw);
    u.set(vp, 0); u.set(invert(vp), 16); u.set(this.pvp || clean, 32); this.pvp = clean; this.vpClean = clean;
    u.set([...s.eye, s.time], 48); u.set([...(this.peye || s.eye), this.histReset], 52); this.peye = s.eye; this.histReset = 0;
    u.set([t.w, t.h, 1 / t.w, 1 / t.h], 56); u.set([...s.key, s.skyI], 60); u.set([...s.keyCol, s.night], 64); u.set([...s.sun, s.exposure], 68); u.set([...s.amb, s.haze], 72);
    u.set([s.wind[0], s.wind[1], simulate ? dt : 0, f], 76); u.set(s.vent, 80); u.set(s.er, 84); u.set([jx, jy, 0, 0], 88); u.set(s.bolt, 92); u.set([...s.shock, 0, 0], 96); u.set(s.surge, 100); u.set(s.coll, 104);
    u.set(s.brush, 108); u.set([...s.mouse, q.sub, s.rain], 112); u.set(s.pr, 116); u.set(s.misc, 120);
    for (let i = 0; i < 8; i++) u.set(s.vents[i] || [0, 0, 0, 1], 124 + i * 4); for (let i = 0; i < 16; i++) u.set(s.bombs[i] || [0, 0, 0, 0], 156 + i * 4); u.set(s.planet || [s.flash || 0, 0, 0, 0, ...VENT, 0, 0, 0, 0, 0], 220);
    d.queue.writeBuffer(this.ub, 0, u);
    const U = this.ub, { sL, sR, sA } = this, tNo = this.noise; const en = d.createCommandEncoder(); if (s.planet && this.pt) return this._renderPlanet(en, simulate); let p = en.beginComputePass(); const n8 = q.N / 8, [ax, ay, az] = q.air.map(x => Math.ceil(x / 4));
    c.sky(p, { U, o2: this.skyT }, 32, 16); c.ocean(p, { U, o2: this.oc.mip[0] }, 32, 32); for (let i = 1; i < 8; i++) { const m = Math.max(1, 256 >> i + 3); c.mip(p, { src: this.oc.mip[i - 1], dst: this.oc.mip[i] }, m, m); }
    if (f > 0) c.pick(p, { U, tZ: t.z, pick: this.pickB }, 1);
    const derive = () => { c.derive(p, { tA: w.A[ix.A], tB: w.B[ix.A], oN: w.N, oL: w.L }, n8, n8); c.glow(p, { tL: w.L, tN: w.N, oG: w.G.mip[0] }, 32, 32); for (let i = 1; i < 8; i++) { const m = Math.max(1, 256 >> i + 3); c.mip(p, { src: w.G.mip[i - 1], dst: w.G.mip[i] }, m, m); } };
    if (f === 0) derive();
    if (simulate) {
      for (let i = 0; i < q.sub; i++) { c.lavaK(p, { U, tA: w.A[ix.A], oK: w.K }, n8, n8); c.lava(p, { U, tA: w.A[ix.A], tB: w.B[ix.A], tK: w.K, tS: w.S[ix.S], tLV: w.LV, sL, acc: w.acc, pick: this.pickB, oA: w.A[1 - ix.A], oB: w.B[1 - ix.A] }, n8, n8); ix.A ^= 1; }
      derive();
      c.surge(p, { U, tS: w.S[ix.S], tN: w.N, sL, oS: w.S[1 - ix.S] }, q.surge / 8, q.surge / 8); ix.S ^= 1;
      c.curl(p, { tV: w.V[ix.V], o3: w.Cu }, ax, ay, az);
      c.airV(p, { U, tV: w.V[ix.V], tD: w.D[ix.D], tC: w.Cu, tN: w.N, tS: w.S[ix.S], tNo, sL, sR, o3: w.V[1 - ix.V] }, ax, ay, az); ix.V ^= 1;
      c.airDiv(p, { U, tV: w.V[ix.V], tN: w.N, sL, o3: w.Dv }, ax, ay, az);
      for (let i = 0; i < q.jac; i++) { c.airJac(p, { tP: w.P[ix.P], tDv: w.Dv, o3: w.P[1 - ix.P] }, ax, ay, az); ix.P ^= 1; }
      c.airProj(p, { tP: w.P[ix.P], tDv: w.Dv, tV: w.V[ix.V], o3: w.V[1 - ix.V] }, ax, ay, az); ix.V ^= 1;
      c.dyeA(p, { U, tV: w.V[ix.V], tD: w.D[ix.D], sL, o3: w.Tm }, ax, ay, az);
      c.dyeB(p, { U, tV: w.V[ix.V], tD: w.D[ix.D], tF: w.Tm, tN: w.N, tS: w.S[ix.S], tG: w.G, tNo, sL, sR, o3: w.D[1 - ix.D] }, ax, ay, az); ix.D ^= 1;
      c.parts(p, { U, tV: w.V[ix.V], tN: w.N, sL, pts: w.pts, acc: w.acc }, Math.ceil(q.pts / 64));
      c.town(p, { U, tN: w.N, tL: w.L, tS: w.S[ix.S], sL, hs: w.hs }, Math.ceil(this.houses / 64));
    }
    c.shadow(p, { U, tN: w.N, sL, oS: w.Sh }, n8 / 2, n8 / 2);
    c.lightvol(p, { U, tD: w.D[ix.D], sL, o3: w.LV }, Math.ceil(ax / 2), Math.ceil(ay / 2), Math.ceil(az / 2)); p.end();
    if (s.headless) { d.queue.submit([en.finish()]); this.frame++; return; }

    const surf = { U, tA: w.A[ix.A], tB: w.B[ix.A], tN: w.N, tL: w.L, tSh: w.Sh, tG: w.G, tLV: w.LV, tSky: this.skyT, tNo, tDt: this.detail, sL, sR, sA, pick: this.pickB, tD: w.D[ix.D], tV: w.V[ix.V], tOc: this.oc, tZ: t.z, hs: w.hs };
    let rp = en.beginRenderPass({ colorAttachments: [att(t.col)], depthStencilAttachment: { view: t.z, depthClearValue: 0, depthLoadOp: 'clear', depthStoreOp: 'store' } });
    r.skyd(rp, surf); r.terr(rp, surf, x => { x.setIndexBuffer(this.ib, 'uint32'); x.drawIndexed(this.ibN); }); r.house(rp, surf, x => x.draw(48, this.houses)); r.sea(rp, surf, x => x.draw(96 * 14 * 6)); rp.end();
    rp = en.beginRenderPass({ colorAttachments: [att(t.v0), att(t.vd)] }); r.vol(rp, surf); rp.end();
    const hv = f & 1; rp = en.beginRenderPass({ colorAttachments: [att(t.vh[hv])] }); r.voltaa(rp, { U, tC: t.v0, tDm: t.vd, tHi: t.vh[1 - hv], sL }); rp.end(); const vol = t.vh[hv];
    rp = en.beginRenderPass({ colorAttachments: [att(t.comp)] }); r.comp(rp, { U, tZ: t.z, tS0: t.col, tVo: vol, tVd: t.vd, tNo, sL, sR }); rp.end();
    this._post(en, hv, x => { r.spark(x, { U, pts: w.pts, tVo: vol, tDm: t.vd, sL }, y => y.draw(6, q.pts)); if (s.bolt[3] > 0.01 && this.segN) r.bolts(x, { U, seg: this.segB, tVo: vol, tDm: t.vd, sL }, y => y.draw(6, this.segN)); });

    let rd = false; if (f % 24 === 8 && this.statR.mapState === 'unmapped' && !this.reading) { rd = this.reading = true; en.clearBuffer(this.statB); const sp = en.beginComputePass(); c.stats(sp, { tA: w.A[ix.A], hs: w.hs, st: this.statB }, n8, n8); sp.end(); en.copyBufferToBuffer(this.statB, 0, this.statR, 0, 16448); }
    const pk = this.wantPick && this.pickR.mapState === 'unmapped'; if (pk) en.copyBufferToBuffer(this.pickB, 0, this.pickR, 0, 16);
    d.queue.submit([en.finish()]);
    const world = this.world; if (rd) this.statR.mapAsync(GPUMapMode.READ).then(() => { const a = new Uint32Array(this.statR.getMappedRange().slice(0)); this.statR.unmap(); this.reading = false; if (world !== this.world) return; const ce = L => L * L; const cell = ce(16 / q.N);
      this.stats = { lava: a[0] / 16384 * cell, hotArea: a[1] * cell, land: a[2] * cell, top: a[3] / 10000, homes: a[4], fires: a[5], h: a.subarray(16) }; }, () => { this.reading = false; });
    if (pk) { const cb = this.wantPick; this.wantPick = null; this.pickR.mapAsync(GPUMapMode.READ).then(() => { const a = [...new Float32Array(this.pickR.getMappedRange())]; this.pickR.unmap(); cb(a); }, () => {}); }
    this.frame++;
  }
  // temporal filter, additive sprites, bloom, tone map: shared by the island and the planet
  _post(en, hv, sprites) {
    const t = this.t, c = this.c, r = this.r, U = this.ub, sL = this.sL;
    let rp = en.beginRenderPass({ colorAttachments: [att(t.hi[hv])] }); r.taa(rp, { U, tC: t.comp, tZ: t.z, tHi: t.hi[1 - hv], sL }); rp.end();
    rp = en.beginRenderPass({ colorAttachments: [att(t.spk)], depthStencilAttachment: { view: t.z, depthReadOnly: true } }); sprites(rp); rp.end();
    const p = en.beginComputePass(), g8 = v => [Math.ceil(v.size[0] / 8), Math.ceil(v.size[1] / 8)];
    c.down0(p, { src: t.hi[hv], spk: t.spk, sL, dst: t.dn[0] }, ...g8(t.dn[0])); for (let i = 1; i < 7; i++) c.down(p, { src: t.dn[i - 1], sL, dst: t.dn[i] }, ...g8(t.dn[i]));
    let low = t.dn[6]; for (let i = 5; i >= 0; i--) { c.up(p, { src: t.dn[i], low, sL, dst: t.up[i] }, ...g8(t.up[i])); low = t.up[i]; } p.end();
    rp = en.beginRenderPass({ colorAttachments: [att(this.ctx.getCurrentTexture().createView())] }); r.final(rp, { U, tC: t.hi[hv], spk: t.spk, tB: low, sL }); rp.end();
  }

  _renderPlanet(en, simulate) {
    const t = this.t, pt = this.pt, pc = this.pc, q = this.q, d = this.device, U = this.ub, { sL, sR } = this, tNo = this.noise, f = this.frame, hv = f & 1;
    if (simulate) { const p = en.beginComputePass(); pc.sim(p, { U, tS: pt.S[pt.i], tNo, sR, oS: pt.S[1 - pt.i] }, q.psim / 8, q.psim / 16); p.end(); pt.i ^= 1; }
    const rp = en.beginRenderPass({ colorAttachments: [att(t.comp)], depthStencilAttachment: { view: t.z, depthClearValue: 0, depthLoadOp: 'clear', depthStoreOp: 'store' } }); pc.draw(rp, { U, tM: pt.M, tS: pt.S[pt.i], tNo, sR }); rp.end();
    this._post(en, hv, x => pc.debris(x, { U }, y => y.draw(6, q.debris)));
    const rd = f % 24 === 8 && this.statR.mapState === 'unmapped' && !this.reading; const gen = this.pgen; if (rd) { this.reading = true; en.clearBuffer(this.statB); const p = en.beginComputePass(); pc.stats(p, { tS: pt.S[pt.i], tM: pt.M, sL, st: this.statB }, q.psim / 8, q.psim / 16); p.end(); en.copyBufferToBuffer(this.statB, 0, this.statR, 0, 16448); }
    d.queue.submit([en.finish()]); this.frame++;
    if (rd) this.statR.mapAsync(GPUMapMode.READ).then(() => { const a = new Uint32Array(this.statR.getMappedRange().slice(0, 32)); this.statR.unmap(); this.reading = false; if (this.pt === pt && this.pgen === gen) this.pstats = { lost: a[1] / a[0], ash: a[2] / a[0], city: a[4] / Math.max(1, a[3]) }; }, () => { this.reading = false; });
  }
  heightAt(x, z) { const h = this.stats?.h; if (!h) return 0; const i = clamp((x / 16 + 0.5) * 64 | 0, 0, 63), j = clamp((z / 16 + 0.5) * 64 | 0, 0, 63); return h[j * 64 + i] / 100000 - 2; }
}
