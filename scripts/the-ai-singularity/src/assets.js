import * as THREE from 'three';
import { loadBench } from './bench.js';
import { loadWard } from './ward.js';
import { loadStreet } from './street.js';
import { loadCabin } from './cabin.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
export async function loadAll(base, r, onP) {
  const tl = new THREE.TextureLoader(), gl = new GLTFLoader(); let n = 0, N = 0; const an = Math.min(16, r.capabilities.getMaxAnisotropy()); const jobs = [];
  const done = x => { n++; onP && onP(n / N); return x; };
  const T = (f, o = {}) => { N++; const p = tl.loadAsync(`${base}tex/${f}`).then(t => { t.colorSpace = THREE.NoColorSpace; t.wrapS = t.wrapT = o.clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; t.anisotropy = o.an ?? an; if (o.near) { t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; } return done(t); }); jobs.push(p); return p; };
  const G = f => { N++; const p = gl.loadAsync(`${base}models/${f}.glb`).then(g => done(g.scene)); jobs.push(p); return p; };
  const set = async (k, m = ['diff', 'nor', 'arm']) => { const o = {}; await Promise.all(m.map(async x => { o[x] = await T(`${k}_${x}.webp`); })); return o; };
  const pair = async k => ({ a: await T(`${k}_a.webp`, { clamp: 1 }), n: await T(`${k}_n.webp`, { clamp: 1 }) });
  const tex = { sign: {} }, glb = {}; const w = [];
  for (const k of ['asphalt', 'mud', 'forest', 'grass', 'rock', 'wood', 'bench', 'floor', 'block', 'leather', 'cloth']) w.push(set(k).then(o => { tex[k] = o; }));
  w.push(pair('fir').then(o => { tex.fir = o; }), pair('sap').then(o => { tex.sap = o; }), pair('grass').then(o => { tex.grassC = o; }));
  for (const k of ['loop', 'person', 'city', 'every', 'light', 'bylight', 'blank', 'title', 'stone', 'wood', 'orders', 'good', 'neon', 'today', 'nobody', 'theend', 'd1', 'd2', 'd4', 'y1', 'y2', 'y3', 'y4', 'y5', 'l1', 'l2', 't1', 't2', 'o1', 'q1', 'q2', 'q3', 'n1', 's1', 's2', 'k1', 'k2', 'k3']) w.push(T(`sign_${k}.webp`, { clamp: 1 }).then(t => { tex.sign[k] = t; }));
  w.push(T('moon.webp', { clamp: 1 }).then(t => { tex.moon = t; }), T('earth_day.webp', { clamp: 1 }).then(t => { tex.earthDay = t; }), T('earth_cn.webp', { clamp: 1 }).then(t => { tex.earthCN = t; }), T('pics.webp', { clamp: 1 }).then(t => { tex.pics = t; }), T('pages.webp', { clamp: 1 }).then(t => { tex.pages = t; }));
  w.push(T('terrain_f.webp').then(t => { tex.terF = t; }));
  // 16-bit heights, split over two channels; decoded without colour management
  N++; w.push(fetch(`${base}tex/terrain_h.png`).then(q => q.blob()).then(b => createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' })).then(b => { const c = new OffscreenCanvas(b.width, b.height), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(b, 0, 0); const d = x.getImageData(0, 0, b.width, b.height).data, f = new Uint16Array(b.width * b.height); for (let i = 0; i < f.length; i++) f[i] = THREE.DataUtils.toHalfFloat((d[i * 4] * 256 + d[i * 4 + 1]) / 65535 * 12.4); const t = new THREE.DataTexture(f, b.width, b.height, THREE.RedFormat, THREE.HalfFloatType); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; tex.terH = t; done(); }));
  for (const [k, f] of Object.entries({ car: 'car', horse: 'horse', press: 'press', steam: 'steam', flyer: 'flyer', handaxe: 'handaxe', cat: 'cat', paintcan: 'paintcan', vice: 'bench_vice_01', chest: 'metal_tool_chest', lamp: 'hanging_industrial_lamp', hammer: 'cross_pein_hammer', wrench: 'adjustable_wrench', drivers: 'screwdrivers_02', oilTin: 'oil_tin', oilCan: 'small_oil_can_01', torch: 'brass_blowtorch', pliers: 'pliers', shelves: 'steel_frame_shelves_01', jerry: 'metal_jerrycan', can: 'can_rusted', tyre: 'old_tyre', stool: 'wooden_stool_01', firepit: 'stone_fire_pit' })) w.push(G(f).then(g => { glb[k] = g; }));
  for (const k of ['builderm', 'builderw', 'patient', 'son', 'doctor', 'walker', 'lateman', 'girl', 'scribew', 'guitar', 'dress']) { N++; w.push(gl.loadAsync(`${base}people/${k}.glb`).then(g => { glb[k] = g; done(); })); }
  for (const [k, f] of [['partyTable', 'table'], ['uke', 'uke'], ['dog', 'dog']]) { N++; w.push(gl.loadAsync(`${base}props/${f}.glb`).then(g => { g.scene.updateMatrixWorld(true); glb[k] = g.scene; done(); })); }
  glb.rocks = {}; for (const k of ['coastal_cliff_01', 'coastal_cliff_02', 'coastal_cliff_04', 'rock_face_01', 'rock_face_02', 'coast_land_rocks_02', 'coast_land_rocks_04', 'coast_rocks_05']) { N++; w.push(gl.loadAsync(`${base}rocks/${k}.glb`).then(g => { glb.rocks[k] = g.scene; done(); })); }
  N++; w.push(loadCabin(base, r).then(b => { tex.cabinData = b; done(); }));
  N++; w.push(loadStreet(base, r).then(b => { tex.streetData = b; done(); }));
  N++; w.push(loadWard(base, r).then(b => { tex.wardData = b; done(); }));
  N++; w.push(loadBench(base, r).then(b => { tex.benchData = b; done(); }));
  await Promise.all(w); await Promise.all(jobs); return { tex, glb };
}
