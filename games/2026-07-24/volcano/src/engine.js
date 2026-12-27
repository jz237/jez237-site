import { Gpu, perspective, lookAt, mul, invert, clamp } from './gpu.js';
import { COMMON } from './common.wgsl.js';
import * as S from './sim.wgsl.js';
import * as R from './render.wgsl.js';
import * as P from './planet.wgsl.js';
import * as K from './town.js';

export const TIERS = {
  low:   { N: 512,  grid: 512,  step: 1, air: [64, 48, 64],    surge: 256, jac: 10, pts: 14000, vol: 0.50, steps: 64,  taps: 1, res: 0.78, maxPx: 1.0e6, sub: 2, pmap: 1024, psim: 512, psteps: 44, ptaps: 1, debris: 1200, trees: 130, fall: 1600, sea: 320, sa: 256, sr: 160 },
  med:   { N: 1024, grid: 512,  step: 2, air: [96, 68, 96],    surge: 256, jac: 14, pts: 36000, vol: 0.45, steps: 84,  taps: 1, res: 0.80, maxPx: 1.6e6, sub: 3, pmap: 2048, psim: 512, psteps: 60, ptaps: 1, debris: 2200, trees: 220, fall: 2600, sea: 448, sa: 384, sr: 240 },
  high:  { N: 1024, grid: 1024, step: 1, air: [140, 100, 140], surge: 512, jac: 20, pts: 90000, vol: 0.50, steps: 112, taps: 2, res: 1.0,  maxPx: 2.8e6, sub: 4, pmap: 2048, psim: 1024, psteps: 84, ptaps: 2, debris: 4000, trees: 420, fall: 4200, sea: 640, sa: 512, sr: 320 },
  ultra: { N: 1024, grid: 1024, step: 1, air: [188, 136, 188], surge: 512, jac: 22, pts: 160000, vol: 0.62, steps: 150, taps: 2, res: 1.0, maxPx: 5.2e6, sub: 4, pmap: 4096, psim: 1024, psteps: 120, ptaps: 3, debris: 6500, trees: 560, fall: 6000, sea: 640, sa: 640, sr: 400 },
};
const HDR = 'rgba16float';
const att = (view, load = 'clear') => ({ view, loadOp: load, storeOp: 'store', clearValue: [0, 0, 0, 0] });
const T = () => GPUTextureUsage, B = () => GPUBufferUsage;
export const TOWN = K.TOWN;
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
    this.u = new Float32Array(276); this.ub = g.buf('uni', 1104, B().UNIFORM | B().COPY_DST);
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
    const U = 'u', SURF = { U, tA: 't2', tN: 't2', tL: 't2', tB: 't2', tSh: 't2', tG: 't2', tLV: 't3', tSky: 't2', tNo: 't3', tDt: 't2', tW: 't2', tTw: 't2', tO: 't2', sL: 's', sR: 's', sA: 's', pick: 'ro:vec4f' };
    const pickN = (...n) => Object.fromEntries(n.map(k => [k, SURF[k] || { tD: 't3', tV: 't3', tOc: 't2', tZ: 'td', tE: 't2' }[k]]));
    const opaque = { format: 'depth32float', depthWriteEnabled: true, depthCompare: 'greater' };
    const add = [{ format: HDR, blend: { color: { srcFactor: 'one', dstFactor: 'one' }, alpha: { srcFactor: 'one', dstFactor: 'one' } } }];
    const PROP = { ...pickN('U', 'tN', 'tL', 'tB', 'tSh', 'tG', 'tLV', 'tSky', 'tNo', 'tTw', 'sL', 'sR'), tE: 't2', msh: 'ro:array<Vx>', inst: 'ro:array<vec4f>' };
    const Rn = (k, b, code, o) => g.render(k, b, code, o).then(f => { r[k] = f; });
    this._sky = o => ({ targets: [{ format: HDR }], depth: { format: 'depth32float', depthWriteEnabled: false, depthCompare: 'always' }, constants: o }); this._terr = o => ({ targets: [{ format: HDR }], depth: opaque, vconst: { GRID: q.grid, STEP: q.step }, constants: { FLOW: q.taps > 1 ? 3 : 1, ...o } }); this._surf = SURF; this._pickN = pickN; this._opaque = opaque;
    const jobs = [
      C('terrain', { oA: 'w2:rgba32float', oB: 'w2:' + F, oO: 'w2:r32float' }, S.TERRAIN),
      C('mudF', { U, tM: 't2', tF: 't2', tA: 't2', oF: 'w2:rgba32float' }, S.MUD_FLUX),
      C('mudS', { U, tM: 't2', tF: 't2', tN: 't2', tB: 't2', sL: 's', oM: 'w2:rgba32float', oW: 'w2:' + F }, S.MUD_STEP),
      C('lavaK', { U, tA: 't2', oK: 'w2:r32float' }, S.LAVA_K),
      C('lava', { U, tA: 't2', tB: 't2', tK: 't2', tS: 't2', tLV: 't3', tN: 't2', tW: 't2', sL: 's', acc: 'rw:array<atomic<u32>>', pick: 'ro:vec4f', oA: 'w2:rgba32float', oB: 'w2:' + F }, S.LAVA_STEP),
      C('derive', { tA: 't2', tB: 't2', oN: 'w2:' + F, oL: 'w2:' + F }, S.DERIVE),
      C('glow', { tL: 't2', tN: 't2', oG: 'w2:' + F }, S.GLOW),
      C('mip', { src: 't2', dst: 'w2:' + F }, S.MIP()),
      C('shadow', { U, tN: 't2', sL: 's', oS: 'w2:' + F }, S.SHADOW),
      C('surge', { U, tS: 't2', tN: 't2', sL: 's', oS: 'w2:' + F }, S.SURGE),
      C('sea', { U, tE: 't2', tN: 't2', tS: 't2', sL: 's', oE: 'w2:rgba32float', oV: 'w2:' + F, ws: 'rw:array<atomic<u32>>' }, S.SEA),
      C('seaEye', { U, tE: 't2', tN: 't2', sL: 's', ws: 'rw:array<atomic<u32>>' }, S.SEAEYE([K.SPOTS.pier.at, K.SPOTS.street.at])),
      C('curl', { tV: 't3', o3: 'w3:' + F }, S.CURL),
      C('airV', { U, tV: 't3', tD: 't3', tC: 't3', tN: 't2', tS: 't2', tNo: 't3', sL: 's', sR: 's', o3: 'w3:' + F }, S.AIR_VEL),
      C('airDiv', { U, tV: 't3', tN: 't2', sL: 's', o3: 'w3:' + F }, S.AIR_DIV),
      C('airJac', { tP: 't3', tDv: 't3', o3: 'w3:r32float' }, S.AIR_JAC),
      C('airProj', { tP: 't3', tDv: 't3', tV: 't3', o3: 'w3:' + F }, S.AIR_PROJ),
      C('dyeA', { U, tV: 't3', tD: 't3', sL: 's', o3: 'w3:' + F }, S.DYE_A),
      C('dyeB', { U, tV: 't3', tD: 't3', tF: 't3', tN: 't2', tS: 't2', tG: 't2', tNo: 't3', sL: 's', sR: 's', o3: 'w3:' + F }, S.DYE_B),
      C('lightvol', { U, tD: 't3', sL: 's', o3: 'w3:' + F }, S.LIGHTVOL),
      C('parts', { U, tV: 't3', tN: 't2', sL: 's', pts: 'rw:array<Pt>', acc: 'rw:array<atomic<u32>>' }, S.PARTICLES),
      C('town', { U, tN: 't2', tL: 't2', tS: 't2', tW: 't2', tE: 't2', sL: 's', hs: 'rw:array<House>' }, S.TOWN),
      C('pick', { U, tZ: 'td', pick: 'rw:vec4f' }, S.PICK),
      C('stats', { U, tA: 't2', tN: 't2', tL: 't2', tS: 't2', tW: 't2', tLV: 't3', sL: 's', hs: 'ro:array<House>', st: 'rw:array<atomic<u32>>' }, S.STATS),
      C('sky', { U, o2: 'w2:' + F }, R.SKY),
      C('ocean', { U, o2: 'w2:' + F }, R.OCEAN),
      C('down0', { src: 't2', spk: 't2', sL: 's', dst: 'w2:' + F }, R.BLOOM_DOWN, { FIRST: 1 }),
      C('down', { src: 't2', sL: 's', dst: 'w2:' + F }, R.BLOOM_DOWN.replace(/if \(FIRST\).*?\} return c;/s, 'return c;')),
      C('up', { src: 't2', low: 't2', sL: 's', dst: 'w2:' + F }, R.BLOOM_UP),
      Rn('skyd', pickN('U', 'tSky', 'tNo', 'sR'), R.SKYDRAW, this._sky()),
      Rn('terr', SURF, R.TERRAINDRAW, this._terr()),
      Rn('sea', pickN('U', 'tN', 'tSh', 'tG', 'tLV', 'tSky', 'tNo', 'tD', 'tOc', 'tW', 'tE', 'sL', 'sR', 'sA'), R.OCEANDRAW, { targets: [{ format: HDR }], depth: opaque, vconst: { SA: q.sa, SR: q.sr } }),
      Rn('prop', PROP, R.PROPDRAW, { targets: [{ format: HDR }], depth: opaque, vconst: { KIND: 0 } }),
      Rn('boats', PROP, R.PROPDRAW, { targets: [{ format: HDR }], depth: opaque, vconst: { KIND: 1 } }),
      Rn('trees', PROP, R.PROPDRAW, { targets: [{ format: HDR }], depth: opaque, vconst: { KIND: 2 } }),
      Rn('wake', { tG: '?t2', ...pickN('U', 'tLV', 'tSky', 'tNo', 'tE', 'sL', 'sR'), inst: 'ro:array<vec4f>' }, R.WAKE, { targets: [{ format: HDR, blend: { color: { srcFactor: 'src-alpha', dstFactor: 'one-minus-src-alpha' }, alpha: { srcFactor: 'zero', dstFactor: 'one' } } }], depth: { format: 'depth32float', depthWriteEnabled: false, depthCompare: 'greater' } }),
      Rn('fall', pickN('U', 'tN', 'tLV', 'sL'), R.FALL, { targets: add, depth: { format: 'depth32float', depthWriteEnabled: false, depthCompare: 'greater' } }),
      Rn('house', { ...pickN('U', 'tN', 'tSh', 'tG', 'tLV', 'tSky', 'tNo', 'tB', 'tTw', 'sL', 'sR'), hs: 'ro:array<House>' }, R.HOUSEDRAW, { targets: [{ format: HDR }], depth: opaque }),
      Rn('vol', pickN('U', 'tZ', 'tN', 'tG', 'tLV', 'tSky', 'tNo', 'tD', 'tV', 'sL', 'sR'), R.VOLUME, { targets: [{ format: HDR }, { format: HDR }], constants: { STEPS: q.steps, TAPS: q.taps } }),
      Rn('voltaa', { U, tC: 't2', tDm: 't2', tHi: 't2', sL: 's' }, R.VOLTAA, { targets: [{ format: HDR }] }),
      Rn('comp', { U, tZ: 'td', tS0: 't2', tVo: 't2', tVd: 't2', tNo: 't3', sL: 's', sR: 's' }, R.COMPOSITE, { targets: [{ format: HDR }] }),
      Rn('taa', { U, tC: 't2', tZ: 'td', tHi: 't2', sL: 's' }, R.TAA, { targets: [{ format: HDR }] }),
      Rn('spark', { U, pts: 'ro:array<Pt>', tVo: 't2', tDm: 't2', sL: 's' }, R.SPARKS, { targets: add, depth: { format: 'depth32float', depthWriteEnabled: false, depthCompare: 'greater' } }),
      Rn('bolts', { U, seg: 'ro:array<vec4f>', tVo: 't2', tDm: 't2', sL: 's' }, R.BOLTS, { targets: add, depth: { format: 'depth32float', depthWriteEnabled: false, depthCompare: 'greater' } }),
      Rn('final', { U, tC: 't2', spk: 't2', tB: 't2', sL: 's' }, R.FINAL, { targets: [{ format: this.format }] }),
    ];
    for (const f of ['rgba16float', 'rgba32float', 'r32float']) jobs.push(C('z2d' + f, { o: 'w2:' + f }, '@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) { textureStore(o, id.xy, vec4f(0.0)); }'));
    for (const f of ['rgba16float', 'r32float']) jobs.push(C('z3d' + f, { o: 'w3:' + f }, '@compute @workgroup_size(4, 4, 4) fn main(@builtin(global_invocation_id) id: vec3u) { textureStore(o, id, vec4f(0.0)); }'));
    let done = 0; jobs.forEach(j => j.then(() => progress(0.2 + 0.7 * ++done / jobs.length), () => {}));
    const res = await Promise.allSettled(jobs); await g.check();
    const bad = res.filter(x => x.status === 'rejected'); if (bad.length) throw Error(bad.map(b => b.reason.message).join('\n'));

    const ix = q.grid, idx = new Uint32Array((ix - 1) * (ix - 1) * 6); let o = 0;
    // strips of 32 columns keep the vertex cache warm
    for (let x0 = 0; x0 < ix - 1; x0 += 32) for (let y = 0; y < ix - 1; y++) for (let x = x0; x < Math.min(x0 + 32, ix - 1); x++) { const a = y * ix + x; idx[o++] = a; idx[o++] = a + ix; idx[o++] = a + 1; idx[o++] = a + 1; idx[o++] = a + ix; idx[o++] = a + ix + 1; }
    this.ib = g.buf('ib', idx.byteLength, B().INDEX | B().COPY_DST); d.queue.writeBuffer(this.ib, 0, idx); this.ibN = idx.length;
    this.skyT = g.tex('sky', [256, 128], F); this.oc = g.tex('ocean', [256, 256], F, { mips: 8 });
    this.pickB = g.buf('pick', 16, B().STORAGE | B().COPY_SRC); this.pickR = g.buf('pickR', 16, B().MAP_READ | B().COPY_DST);
    this.wsB = g.buf('ws', 16, B().STORAGE | B().COPY_SRC | B().COPY_DST); this.wsR = g.buf('wsR', 16, B().MAP_READ | B().COPY_DST); this.swell = [0, 0]; this.cut = 0; // highest wave, and how high the water stands round the camera (-1: not known yet), on the pier, in the street
    this.statB = g.buf('stat', 16448, B().STORAGE | B().COPY_SRC | B().COPY_DST); this.statR = g.buf('statR', 16448, B().MAP_READ | B().COPY_DST);
    this.segB = g.buf('seg', 32 * 512, B().STORAGE | B().COPY_DST); this.segN = 0;
    // the town: houses, meshes and its map never change, only what happens to them
    const H = this.homes = K.houses(), sc = K.scenery(H), store = (n, a) => { const b = g.buf(n, a.byteLength, B().STORAGE | B().COPY_DST); d.queue.writeBuffer(b, 0, a); return b; };
    this.town = { map: g.tex('town', [1024, 1024], 'rgba8unorm', { usage: T().COPY_DST }), mesh: store('mesh', sc.mesh), n: sc.mesh.length / 16, boat: store('boat', K.boat()), boats: store('boats', K.boats()), tree: null, trees: store('trees', K.trees(H, q.trees)), church: sc.church };
    { const b = K.boat(), t = K.tree(q.taps > 1), t1 = this.town; t1.nb = b.length / 16; t1.kb = K.boats().length / 8; t1.tree = store('tree', t); t1.nt = t.length / 16; t1.kt = t1.trees.size / 32; }
    d.queue.writeTexture({ texture: this.town.map.tex }, K.townMap(H, sc.poles, sc.church), { bytesPerRow: 4096 }, [1024, 1024]);
    // the planet's textures are made and blanked once, here: making 80 MB in the middle of an eruption drops frames, and far more when graphics memory is nearly full
    { const F = HDR, use = { usage: T().STORAGE_BINDING | T().RENDER_ATTACHMENT }, t = (n, w) => g.tex(n, [w, w / 2], F, use), pt = this.pt = { M: t('pmap', q.pmap), S: [t('ps0', q.psim), t('ps1', q.psim)], i: 0, row: 0, rows: q.pmap / 32, on: false }, en = d.createCommandEncoder(); for (const x of [pt.M, ...pt.S]) en.beginRenderPass({ colorAttachments: [att(x)] }).end(); d.queue.submit([en.finish()]); }
    this.kit = [{ terrain: c.terrain, sky: c.sky, skyd: r.skyd, terr: r.terr }]; this.wid = 0; this.resetWorld(); progress(1);
    this.planetReady = this._planet().then(() => { this.hasPlanet = true; }, e => { this.planetFailed = true; console.error('[volcano] planet', e.message); this.gpuErrors.push(e.message); }); // compiles behind the title screen
    this.worldsReady = this.planetReady.then(() => this._worlds()).then(() => { this.hasWorlds = true; }, e => { this.worldsFailed = true; console.error('[volcano] worlds', e.message); this.gpuErrors.push(e.message); });
  }

  // the other worlds reuse every simulation step; only the ground, the sky and what stands on them differ
  async _worlds() {
    const g = this.g, q = this.q, F = HDR, U = 'u', T0 = { oA: 'w2:rgba32float', oB: 'w2:' + F, oO: 'w2:r32float' }, pn = this._pickN, base = this.kit[0], one = async W => {
      const [terrain, sky, skyd, terr, far, vol] = await Promise.all([g.compute('terrain' + W, T0, S.TERRAIN, { WORLD: W }), ...(W < 2 ? [base.sky, base.skyd, g.render('terr' + W, this._surf, R.TERRAINDRAW, this._terr({ WORLD: W }))] : [
        g.compute('sky' + W, { U, o2: 'w2:' + F }, R.SKY, { WORLD: W }), g.render('skyd' + W, pn('U', 'tSky', 'tNo', 'sR'), R.SKYDRAW, this._sky({ WORLD: W })), g.render('terr' + W, this._surf, R.TERRAINDRAW, this._terr({ WORLD: W })),
        g.render('far' + W, { ...pn('U', 'tSky', 'tNo', 'tDt', 'sR', 'sA'), sL: '?s', tG: '?t2', tLV: '?t3' }, R.FAR, { targets: [{ format: HDR }], depth: this._opaque, vconst: { WORLD: W, SEG: q.N < 1024 ? 32 : 64 }, constants: { WORLD: W } }),
        W === 2 ? g.render('iovol', { ...pn('U', 'tZ', 'tNo', 'sR'), sL: '?s', tSky: '?t2', tG: '?t2', tLV: '?t3' }, R.IOVOL, { targets: [{ format: HDR }, { format: HDR }], constants: { STEPS: Math.round(q.steps * 0.5) } }) : null])]);
      this.kit[W] = { terrain, sky, skyd, terr, far, vol, seg: q.N < 1024 ? 32 : 64 }; };
    await Promise.all([one(1), one(2), one(3)]); await g.check();
  }
  async _planet() {
    const g = this.g, q = this.q, F = HDR, U = 'u', c = this.pc = {}, f3 = v => `vec3f(${v.map(x => x.toFixed(6)).join(', ')})`;
    const map = P.PMAP.replaceAll('VENT', f3(VENT)).replaceAll('SEED', f3([7.3, 2.1, 4.4])), draw = P.PDRAW.replaceAll('FLASHY', matchMedia('(prefers-reduced-motion: reduce)').matches ? '0.0' : '1.0');
    const add = [{ format: HDR, blend: { color: { srcFactor: 'one', dstFactor: 'one' }, alpha: { srcFactor: 'one', dstFactor: 'one' } } }];
    [c.map, c.sim, c.stats, c.draw, c.debris] = await Promise.all([
      g.compute('pmap', { U, o2: 'w2:' + F }, map), g.compute('psim', { U, tS: 't2', tNo: 't3', sR: 's', oS: 'w2:' + F }, P.PSIM), g.compute('pstats', { U, tS: 't2', tM: 't2', tNo: 't3', sL: 's', sR: 's', st: 'rw:array<atomic<u32>>' }, P.PSTATS),
      g.render('planet', { U, tM: 't2', tS: 't2', tNo: 't3', sR: 's' }, draw, { targets: [{ format: HDR }], depth: { format: 'depth32float', depthWriteEnabled: true, depthCompare: 'always' }, constants: { STEPS: q.psteps, TAPS: q.ptaps } }),
      g.render('debris', { U }, P.PDEBRIS, { targets: add, depth: { format: 'depth32float', depthWriteEnabled: false, depthCompare: 'greater' } })]); await g.check();
    // use every pipeline once on a tiny picture, so the driver finishes its work on them now and not at the cut to orbit
    const { sL, sR, noise: tNo, pt, ub } = this, col = g.tex('warm', [16, 16], F, { usage: T().RENDER_ATTACHMENT }), z = g.tex('warmz', [16, 16], 'depth32float', { usage: T().RENDER_ATTACHMENT }), en = this.device.createCommandEncoder(), p = en.beginComputePass();
    c.sim(p, { U: ub, tS: pt.S[0], tNo, sR, oS: pt.S[1] }, 1); c.stats(p, { U: ub, tS: pt.S[0], tM: pt.M, tNo, sL, sR, st: this.statB }, 1); p.end();
    const rp = en.beginRenderPass({ colorAttachments: [att(col)], depthStencilAttachment: { view: z, depthClearValue: 0, depthLoadOp: 'clear', depthStoreOp: 'store' } }); c.draw(rp, { U: ub, tM: pt.M, tS: pt.S[0], tNo, sR }); c.debris(rp, { U: ub }, x => x.draw(6, 1)); rp.end(); this.device.queue.submit([en.finish()]); col.tex.destroy(); z.tex.destroy();
  }
  // The planet's map never changes, so it is baked once, in strips, one a frame from the title screen on (see render)
  // one strip is 16 texels high; its number goes through the uniforms, so there can be one per submit
  _strip(k) { const pt = this.pt, q = this.q; this.u[242] = pt.row; this.device.queue.writeBuffer(this.ub, 968, this.u, 242, 1); const en = this.device.createCommandEncoder(), p = en.beginComputePass(); this.pc.map(p, { U: this.ub, o2: pt.M }, q.pmap / 8, 2 * k); p.end(); this.device.queue.submit([en.finish()]); pt.row += k; }
  bakePlanet(k) { const pt = this.pt; if (k && pt.row < pt.rows) this._strip(Math.min(k, pt.rows - pt.row)); return pt.row >= pt.rows; }
  openPlanet() { this.bakePlanet(this.pt.rows); this.pt.on = true; this.pstats = null; this.pgen = (this.pgen || 0) + 1; this.histReset = 1; }
  closePlanet() { if (!this.pt.on) return; this.pt.on = false; this.pgen++; this.histReset = 1; this.pvp = null; }

  resetWorld(wid = this.wid) {
    this.wid = wid;
    const g = this.g, q = this.q, F = 'rgba16float', two = (n, s, f, o) => [g.tex(n + '0', s, f, o), g.tex(n + '1', s, f, o)];
    const again = !!this.w, w = this.w ||= {
      A: two('A', [q.N, q.N], 'rgba32float'), B: two('B', [q.N, q.N], F), K: g.tex('K', [q.N, q.N], 'r32float'),
      W: g.tex('W', [q.N / 2, q.N / 2], F), Mu: two('Mu', [q.N / 2, q.N / 2], 'rgba32float'), Fl: two('Fl', [q.N / 2, q.N / 2], 'rgba32float'), O: g.tex('O', [q.N, q.N], 'r32float'), N: g.tex('N', [q.N, q.N], F), L: g.tex('L', [q.N, q.N], F), Sh: g.tex('Sh', [q.N / 2, q.N / 2], F), G: g.tex('G', [256, 256], F, { mips: 8 }),
      S: two('S', [q.surge, q.surge], F), E: two('E', [q.sea, q.sea], 'rgba32float'), Ev: g.tex('Ev', [q.sea, q.sea], F), V: two('V', q.air, F, { dim: '3d' }), D: two('D', q.air, F, { dim: '3d' }), Tm: g.tex('Tm', q.air, F, { dim: '3d' }), Cu: g.tex('Cu', q.air, F, { dim: '3d' }),
      Dv: g.tex('Dv', q.air, F, { dim: '3d' }), P: two('P', q.air, 'r32float', { dim: '3d' }), LV: g.tex('LV', q.air.map(x => x >> 1), F, { dim: '3d' }),
      pts: g.buf('pts', q.pts * 32, B().STORAGE | B().COPY_DST), acc: g.buf('acc', q.N * q.N * 4, B().STORAGE | B().COPY_DST), hs: null,
    };
    this.ix = { A: 0, S: 0, E: 0, V: 0, D: 0, P: 0, M: 0 };
    this.houses = this.homes.length / 8; w.hs ||= g.buf('hs', this.homes.byteLength, B().STORAGE | B().COPY_DST); this.device.queue.writeBuffer(w.hs, 0, this.homes);
    const en = this.device.createCommandEncoder(); if (again) { en.clearBuffer(w.pts); en.clearBuffer(w.acc); } const p = en.beginComputePass();
    // a second world reuses the first one's memory: making 420 MB again would freeze the picture
    if (again) for (const [k, v] of Object.entries(w)) for (const x of [v].flat()) if (x.tex && k !== 'G') { const d3 = x.tex.dimension === '3d', e = d3 ? 4 : 8; this.c['z' + x.tex.dimension + x.tex.format](p, { o: x }, Math.ceil(x.size[0] / e), Math.ceil(x.size[1] / e), d3 ? Math.ceil(x.size[2] / e) : 1); }
    this.kit[wid].terrain(p, { oA: w.A[0], oB: w.B[0], oO: w.O }, q.N / 8, q.N / 8); p.end(); this.device.queue.submit([en.finish()]);
    this.frame = 0; this.histReset = 1; this.stats = null; this.swell = [0, 0]; const world = this.world = (this.world || 0) + 1;
    // the ground under the town, read back once so that someone can stand on it
    const n = Math.ceil(K.MAPW * 1.3 / 16 * q.N), pitch = Math.ceil(n * 4 / 256) * 256, at = v => Math.max(0, Math.min(q.N - n, Math.round((v / 16 + 0.5) * q.N - n / 2))), x0 = at(TOWN[0]), z0 = at(TOWN[1]), b = g.buf('ground', pitch * n, B().COPY_DST | B().MAP_READ), e2 = this.device.createCommandEncoder();
    e2.copyTextureToBuffer({ texture: w.O.tex, origin: [x0, z0] }, { buffer: b, bytesPerRow: pitch }, [n, n]); this.device.queue.submit([e2.finish()]);
    b.mapAsync(GPUMapMode.READ).then(() => { if (world === this.world) this.ground = { h: new Float32Array(b.getMappedRange().slice(0)), w: pitch / 4, n, x0, z0 }; b.destroy(); }, () => {});
  }
  // height of the untouched ground near the town, metres exact; elsewhere the coarse grid
  groundAt(x, z) { const G = this.ground, N = this.q.N; if (!G) return this.heightAt(x, z); const u = (x / 16 + 0.5) * N - 0.5 - G.x0, v = (z / 16 + 0.5) * N - 0.5 - G.z0; if (u < 0 || v < 0 || u >= G.n - 1 || v >= G.n - 1) return this.heightAt(x, z); const i = u | 0, j = v | 0, a = u - i, c = v - j, h = (p, q) => G.h[q * G.w + p]; return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - c) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * c; }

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
    if (this.dead || !this.t) return; if (this.hasPlanet && !s.headless) this.bakePlanet(1); const t = this.t, w = this.w, c = this.c, r = this.r, q = this.q, d = this.device, u = this.u, ix = this.ix; const f = this.frame;
    // camera
    const halton = (i, b) => { let x = 0, k = 1; while (i > 0) { k /= b; x += k * (i % b); i = i / b | 0; } return x; };
    const jx = (halton(f % 16 + 1, 2) - 0.5) * 2 / t.w, jy = (halton(f % 16 + 1, 3) - 0.5) * 2 / t.h;
    const P = perspective(s.fov, t.w / t.h, s.near || 0.02), Vw = lookAt(s.eye, s.target, s.up); const clean = mul(P, Vw); P[8] = -jx; P[9] = -jy; const vp = mul(P, Vw);
    u.set(vp, 0); u.set(invert(vp), 16); u.set(this.pvp || clean, 32); if (!s.headless) this.pvp = clean; this.vpClean = clean;
    u.set([...s.eye, s.time], 48); u.set([...(this.peye || s.eye), this.histReset], 52); if (!s.headless) { this.peye = s.eye; this.histReset = 0; }
    u.set([t.w, t.h, 1 / t.w, 1 / t.h], 56); u.set([...s.key, s.skyI], 60); u.set([...s.keyCol, s.night], 64); u.set([...s.sun, s.exposure], 68); u.set([...s.amb, s.haze], 72);
    u.set([s.wind[0], s.wind[1], simulate ? dt : 0, f], 76); u.set(s.vent, 80); u.set(s.er, 84); u.set([jx, jy, 0, 0], 88); u.set(s.bolt, 92); u.set([...s.shock, ...(s.drift || [0, 0])], 96); u.set(s.surge, 100); u.set(s.coll, 104);
    u.set(s.brush, 108); u.set([...s.mouse, q.sub, s.rain], 112); u.set(s.pr, 116); u.set(s.misc, 120);
    for (let i = 0; i < 8; i++) u.set(s.vents[i] || [0, 0, 0, 1], 124 + i * 4); for (let i = 0; i < 16; i++) u.set(s.bombs[i] || [0, 0, 0, 0], 156 + i * 4); u.set(s.planet || [s.flash || 0, 0, 0, 0, ...VENT, 0, 0, 0, 0, 0], 220); u.set(s.after || [0, 0, 0, 0], 232); u.set(s.town || [0, 0, 0, 0], 236); u.set([...(s.probe || [0, 0]), 0, s.mud ? 1 : 0], 240); u.set(s.lit || [0, 0, 0, 1], 244); u.set(s.wld || [0, 1, 1, 0], 248); u.set(s.bld || [0, 0, 0, 0], 252); u.set(s.iop || [0, 0, 0, 0], 256); u.set(s.io2 || [0, 0, 0, 0], 260); u.set(s.wav || [0, 0, 0, 0], 264); u.set(s.sea || [0, 0, 0, 1], 268); u.set(s.se2 || [0, 0, 0, 1], 272); const nsea = s.sea?.[0] && simulate && dt > 0 ? Math.ceil(dt / 0.0175) : 0; u[269] = nsea ? dt / nsea : 0;
    d.queue.writeBuffer(this.ub, 0, u);
    const U = this.ub, { sL, sR, sA } = this, tNo = this.noise; const en = d.createCommandEncoder(); if (s.planet && this.pt.on) return this._renderPlanet(en, simulate && !s.after?.[0]); if (nsea) en.clearBuffer(this.wsB); let p = en.beginComputePass(); const n8 = q.N / 8, [ax, ay, az] = q.air.map(x => Math.ceil(x / 4));
    const kit = this.kit[this.wid], land = this.wid > 1, vac = this.wid === 2; kit.sky(p, { U, o2: this.skyT }, 32, 16); if (!land) c.ocean(p, { U, o2: this.oc.mip[0] }, 32, 32); if (!land) for (let i = 1; i < 8; i++) { const m = Math.max(1, 256 >> i + 3); c.mip(p, { src: this.oc.mip[i - 1], dst: this.oc.mip[i] }, m, m); }
    if (f > 0) c.pick(p, { U, tZ: t.z, pick: this.pickB }, 1);
    const derive = () => { c.derive(p, { tA: w.A[ix.A], tB: w.B[ix.A], oN: w.N, oL: w.L }, n8, n8); c.glow(p, { tL: w.L, tN: w.N, oG: w.G.mip[0] }, 32, 32); for (let i = 1; i < 8; i++) { const m = Math.max(1, 256 >> i + 3); c.mip(p, { src: w.G.mip[i - 1], dst: w.G.mip[i] }, m, m); } };
    if (f === 0) derive();
    if (simulate) {
      for (let i = 0; i < q.sub; i++) { c.lavaK(p, { U, tA: w.A[ix.A], oK: w.K }, n8, n8); c.lava(p, { U, tA: w.A[ix.A], tB: w.B[ix.A], tK: w.K, tS: w.S[ix.S], tLV: w.LV, tN: w.N, tW: w.W, sL, acc: w.acc, pick: this.pickB, oA: w.A[1 - ix.A], oB: w.B[1 - ix.A] }, n8, n8); ix.A ^= 1; }
      derive();
      if (s.mud && !land) { c.mudF(p, { U, tM: w.Mu[ix.M], tF: w.Fl[ix.M], tA: w.A[ix.A], oF: w.Fl[1 - ix.M] }, n8 / 2, n8 / 2); c.mudS(p, { U, tM: w.Mu[ix.M], tF: w.Fl[1 - ix.M], tN: w.N, tB: w.B[ix.A], sL, oM: w.Mu[1 - ix.M], oW: w.W }, n8 / 2, n8 / 2); ix.M ^= 1; }
      for (let i = 0; i < nsea && !land; i++) { c.sea(p, { U, tE: w.E[ix.E], tN: w.N, tS: w.S[ix.S], sL, oE: w.E[1 - ix.E], oV: w.Ev, ws: this.wsB }, Math.ceil(q.sea / 8), Math.ceil(q.sea / 8)); ix.E ^= 1; }
      // no air on Io: nothing to simulate but the lava and what it throws
      if (!vac) { c.surge(p, { U, tS: w.S[ix.S], tN: w.N, sL, oS: w.S[1 - ix.S] }, q.surge / 8, q.surge / 8); ix.S ^= 1;
      c.curl(p, { tV: w.V[ix.V], o3: w.Cu }, ax, ay, az);
      c.airV(p, { U, tV: w.V[ix.V], tD: w.D[ix.D], tC: w.Cu, tN: w.N, tS: w.S[ix.S], tNo, sL, sR, o3: w.V[1 - ix.V] }, ax, ay, az); ix.V ^= 1;
      c.airDiv(p, { U, tV: w.V[ix.V], tN: w.N, sL, o3: w.Dv }, ax, ay, az);
      for (let i = 0; i < q.jac; i++) { c.airJac(p, { tP: w.P[ix.P], tDv: w.Dv, o3: w.P[1 - ix.P] }, ax, ay, az); ix.P ^= 1; }
      c.airProj(p, { tP: w.P[ix.P], tDv: w.Dv, tV: w.V[ix.V], o3: w.V[1 - ix.V] }, ax, ay, az); ix.V ^= 1;
      c.dyeA(p, { U, tV: w.V[ix.V], tD: w.D[ix.D], sL, o3: w.Tm }, ax, ay, az);
      c.dyeB(p, { U, tV: w.V[ix.V], tD: w.D[ix.D], tF: w.Tm, tN: w.N, tS: w.S[ix.S], tG: w.G, tNo, sL, sR, o3: w.D[1 - ix.D] }, ax, ay, az); ix.D ^= 1; }
      c.parts(p, { U, tV: w.V[ix.V], tN: w.N, sL, pts: w.pts, acc: w.acc }, Math.ceil(q.pts / 64));
      if (!this.wid) c.town(p, { U, tN: w.N, tL: w.L, tS: w.S[ix.S], tW: w.W, tE: w.Ev, sL, hs: w.hs }, Math.ceil(this.houses / 64));
    }
    const big = s.sea?.[0] && !land; if (big) c.seaEye(p, { U, tE: w.Ev, tN: w.N, sL, ws: this.wsB }, 1);
    c.shadow(p, { U, tN: w.N, sL, oS: w.Sh }, n8 / 2, n8 / 2);
    if (!vac && (f < 4 || s.headless || f & 1)) c.lightvol(p, { U, tD: w.D[ix.D], sL, o3: w.LV }, Math.ceil(ax / 2), Math.ceil(ay / 2), Math.ceil(az / 2)); p.end(); // smooth and slow, so every other frame will do
    if (s.headless) { d.queue.submit([en.finish()]); this.frame++; return; }

    const surf = { U, tA: w.A[ix.A], tB: w.B[ix.A], tN: w.N, tL: w.L, tSh: w.Sh, tG: w.G, tLV: w.LV, tSky: this.skyT, tNo, tDt: this.detail, sL, sR, sA, pick: this.pickB, tD: w.D[ix.D], tV: w.V[ix.V], tOc: this.oc, tZ: t.z, hs: w.hs, tW: w.W, tTw: this.town.map, tO: w.O, tE: w.Ev }; const tn = this.town, near = Math.hypot(s.eye[0] - TOWN[0], s.eye[1], s.eye[2] - TOWN[1]);
    let rp = en.beginRenderPass({ colorAttachments: [att(t.col)], depthStencilAttachment: { view: t.z, depthClearValue: 0, depthLoadOp: 'clear', depthStoreOp: 'store' } });
    kit.skyd(rp, surf); kit.terr(rp, surf, x => { x.setIndexBuffer(this.ib, 'uint32'); x.drawIndexed(this.ibN); }); if (land) kit.far(rp, surf, x => x.draw(kit.seg * 4 * 56 * 6)); if (!this.wid) r.house(rp, surf, x => x.draw(48, this.houses));
    if (near < 9 && !this.wid) { r.prop(rp, { ...surf, msh: tn.mesh, inst: tn.boats }, x => x.draw(tn.n)); if (near < 5) r.trees(rp, { ...surf, msh: tn.tree, inst: tn.trees }, x => x.draw(tn.nt, tn.kt)); r.boats(rp, { ...surf, msh: tn.boat, inst: tn.boats }, x => x.draw(tn.nb, tn.kb)); }
    if (!land) r.sea(rp, surf, x => x.draw(s.sea?.[0] ? q.sa * (q.sr + 12) * 6 : 96 * 14 * 6)); if (near < 9 && !this.wid && s.town?.[0] > 0) r.wake(rp, { ...surf, inst: tn.boats }, x => x.draw(84, tn.kb)); rp.end();
    rp = en.beginRenderPass({ colorAttachments: [att(t.v0), att(t.vd)] }); (kit.vol || r.vol)(rp, surf); rp.end();
    const hv = f & 1; rp = en.beginRenderPass({ colorAttachments: [att(t.vh[hv])] }); r.voltaa(rp, { U, tC: t.v0, tDm: t.vd, tHi: t.vh[1 - hv], sL }); rp.end(); const vol = t.vh[hv];
    rp = en.beginRenderPass({ colorAttachments: [att(t.comp)] }); r.comp(rp, { U, tZ: t.z, tS0: t.col, tVo: vol, tVd: t.vd, tNo, sL, sR }); rp.end();
    this._post(en, hv, x => { r.spark(x, { U, pts: w.pts, tVo: vol, tDm: t.vd, sL }, y => y.draw(6, q.pts)); if (s.fall) r.fall(x, { U, tN: w.N, tLV: w.LV, sL }, y => y.draw(6, q.fall)); if (s.bolt[3] > 0.01 && this.segN) r.bolts(x, { U, seg: this.segB, tVo: vol, tDm: t.vd, sL }, y => y.draw(6, this.segN)); });

    let rd = false; if (f % 24 === 8 && this.statR.mapState === 'unmapped' && !this.reading) { rd = this.reading = true; this.probed = s.probe || [0, 0]; en.clearBuffer(this.statB); const sp = en.beginComputePass(); c.stats(sp, { U, tA: w.A[ix.A], tN: w.N, tL: w.L, tS: w.S[ix.S], tW: w.W, tLV: w.LV, sL, hs: w.hs, st: this.statB }, n8, n8); sp.end(); en.copyBufferToBuffer(this.statB, 0, this.statR, 0, 16448); }
    const wr = big && this.wsR.mapState === 'unmapped'; if (wr) en.copyBufferToBuffer(this.wsB, 0, this.wsR, 0, 16); if (!s.sea?.[0]) this.swell = [0, 0];
    const pk = this.wantPick && this.pickR.mapState === 'unmapped'; if (pk) en.copyBufferToBuffer(this.pickB, 0, this.pickR, 0, 16);
    d.queue.submit([en.finish()]);
    const world = this.world, cut = this.cut; if (wr) this.wsR.mapAsync(GPUMapMode.READ).then(() => { const a = new Uint32Array(this.wsR.getMappedRange()), v = [a[0] / 1e5, a[1] / 1e5, a[2] / 1e5, a[3] / 1e5]; this.wsR.unmap(); if (world === this.world && cut === this.cut) this.swell = v; }, () => {});
    if (rd) this.statR.mapAsync(GPUMapMode.READ).then(() => { const a = new Uint32Array(this.statR.getMappedRange().slice(0)); this.statR.unmap(); this.reading = false; if (world !== this.world) return; const ce = L => L * L; const cell = ce(16 / q.N);
      this.stats = { lava: a[0] / 16384 * cell, hotArea: a[1] * cell, land: a[2] * cell, top: a[3] / 10000, homes: a[4], fires: a[5], rock: a[15] * cell, h: a.subarray(16),
        entry: a[13] ? [((a[12] & 0xfffff) % q.N + 0.5) / q.N * 16 - 8, (((a[12] & 0xfffff) / q.N | 0) + 0.5) / q.N * 16 - 8, a[13] * (1024 / q.N) ** 2] : null, mud: a[14] / 1e5 * cell * 4, mudArea: a[11] * cell * 4,
        at: { x: this.probed[0], z: this.probed[1], ground: a[6] / 1e6 - 1, surge: a[7] / 1e6, lava: a[8] / 1e4, mud: a[9] / 1e6, ash: a[10] / 1e4 } }; }, () => { this.reading = false; });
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
    const rd = f % 24 === 8 && this.statR.mapState === 'unmapped' && !this.reading; const gen = this.pgen; if (rd) { this.reading = true; en.clearBuffer(this.statB); const p = en.beginComputePass(); pc.stats(p, { U, tS: pt.S[pt.i], tM: pt.M, tNo, sL, sR, st: this.statB }, q.psim / 8, q.psim / 16); p.end(); en.copyBufferToBuffer(this.statB, 0, this.statR, 0, 16448); }
    d.queue.submit([en.finish()]); this.frame++;
    if (rd) this.statR.mapAsync(GPUMapMode.READ).then(() => { const a = new Uint32Array(this.statR.getMappedRange().slice(0, 32)); this.statR.unmap(); this.reading = false; if (this.pt === pt && this.pgen === gen) this.pstats = { lost: a[1] / a[0], ash: a[2] / a[0], city: a[4] / Math.max(1, a[3]), ice: a[5] / a[0], green: a[6] / Math.max(1, a[7]) }; }, () => { this.reading = false; });
  }
  heightAt(x, z) { const h = this.stats?.h; if (!h) return 0; const i = clamp((x / 16 + 0.5) * 64 | 0, 0, 63), j = clamp((z / 16 + 0.5) * 64 | 0, 0, 63); return h[j * 64 + i] / 100000 - 2; }
}
