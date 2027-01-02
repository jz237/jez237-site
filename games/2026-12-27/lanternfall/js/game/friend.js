// The KINSONG: hold one of the choir in your light and it sings with you for half a minute.
// While it does, its mind is handed a stand-in where the ship would be: a ship-shaped nothing at the place of its nearest foe (enemies.js, C.P).
// What it does to the stand-in is done to that foe. The gong and the swell have trades that need the whole room, so those two are played from here.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp, smooth } from '../core/noise.js';
import { spare } from './signs.js';
import { build, flat, MIX } from './weapons.js'; // only used inside functions
import { strands, ST } from './arms-far.js';
const TAU = Math.PI * 2, H = Math.PI / 2, rnd = Math.random, v3 = () => new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(1, 0, 0);
const A = v3(), B = v3(), C = v3(), D = v3(), E = v3(), N = v3(), U = v3(), M = v3(), Q = new THREE.Quaternion();
const FIT = new Set(['shrike', 'cantor', 'mirror', 'lithic', 'burr', 'gong', 'swell', 'harker', 'skein']);
const COURT = 1.8, SONG = 30, HALF = 15 /* the song it passes on */, REACH = 45, LOSE = 54, CONE = Math.cos(12 * Math.PI / 180), WIDE = Math.cos(21 * Math.PI / 180), WHOLE = .6, STRONG = 2.5, NOTES = 6, KEEN = { shrike: 1.9, lithic: 2.4, burr: 1.6, cantor: 1.3, harker: 1.7, skein: 2.2 }; // the ones who strike seldom strike harder
export const KIN = new THREE.Color(1, .80, .26); // candle gold
// A ship-shaped nothing: everything a machine asks of the ship it hunts (C.P in enemies.js), with nobody in it. Put pos and vel where it should be. hurt() is told what would have hit it
export const standIn = (o = {}) => ({ pos: v3(), vel: v3(), fwd: new THREE.Vector3(0, 0, -1), right: new THREE.Vector3(1, 0, 0), up: new THREE.Vector3(0, 1, 0), quat: new THREE.Quaternion(), kick: v3(), ang: v3(), radius: 2, alive: true, control: true, invuln: 0, boosting: false, hull: 100, hullMax: 100, light: 60, lightMax: 100, speed: 0, slow: 0, recoil: 0, sinceHit: 9, shake() { }, push() { }, refuel() { }, heal() { }, spend() { return true; }, hurt() { }, ...o });

// One that sings along is a paper lantern: porcelain and glass turn to lit paper with the flame behind it, brass and iron stay as its frame
const PAPER = /* glsl */`if(uKin>0.){float w=.55+.45*vnoise(q*1.3-vec3(0.,uTime*.7,0.)),inn=pow(nv,1.5),fl=.93+.07*sin(uTime*6.3+sin(uTime*2.1)*3.);bool sheet=id==1||id==4||id==6||id==9;float seam=sheet?s.metal:0.;
if(sheet){s.albedo=mix(s.albedo,vec3(.26,.07,.012)*(1.-.7*seam),uKin);s.metal*=1.-uKin;s.rough=mix(s.rough,.8,uKin);s.sss*=1.-uKin;em=mix(em,(mix(vec3(.80,.12,.010),vec3(1.,.50,.045),inn)*(.22+3.6*inn*inn)*w*(1.+.6*chg)+vec3(1.,.72,.18)*pow(inn,4.)*w*w*5.)*(1.-.88*sat(seam))*fl*(1.-dimm),uKin);}
else{s.albedo=mix(s.albedo,vec3(.80,.42,.12),.7*uKin);em+=vec3(1.,.40,.06)*(.05+.22*pow(1.-nv,2.))*uKin;}}
`, LAST = 's.albedo*=mix(.35,1.,ao);';

export const heavies = [{ id: 'kinsong', name: 'Kinsong', short: 'KIN', color: new THREE.Color(1, .92, .50), start: 1, max: 3, wait: .5, bot: (t, d) => !t.boss && FIT.has(t.type) && d < 40 && (t.type === 'swell' || t.hp > t.hpMax * (WHOLE + .05)) ? 1 : 0 }];
const star = (R, r, d, n = 5) => { const s = new THREE.Shape(); for (let i = 0; i <= n * 2; i++) { const a = i / n * Math.PI + H, q = i & 1 ? r : R; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } return flat(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: d * .6, bevelSize: d * .5, bevelSegments: 1, steps: 1 }).translate(0, 0, -d / 2)); };
// A tube along a curve that opens as it goes
const horn = (pts, r0, r1, n = 64, k = 12) => { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), g = new THREE.TubeGeometry(c, n, 1, k, false), p = g.attributes.position; for (let i = 0; i <= n; i++) { const f = i / n, r = r0 + (r1 - r0) * Math.pow(f, 2.2) + (f > .92 ? (f - .92) * 1.9 : 0); c.getPointAt(f, A); for (let j = 0; j <= k; j++) { const q = i * (k + 1) + j; p.setXYZ(q, A.x + (p.getX(q) - A.x) * r, A.y + (p.getY(q) - A.y) * r, A.z + (p.getZ(q) - A.z) * r); } } g.computeVertexNormals(); return g; };
export const relics = {
  // a horn that has curled up round a star, and three notes it has let go
  kinsong: () => { const pts = []; for (let i = 0; i <= 14; i++) { const f = i / 14, a = -2.2 + f * 8.4, r = .40 + .34 * f; pts.push([Math.cos(a) * r, Math.sin(a) * r, .30 - .62 * f]); } pts.push([1.02, -.30, -.30], [1.24, .10, -.12]); return build([[horn(pts, .035, .15), MIX.brass], [star(.34, .15, .10), MIX.glow, [0, 0, .06]], [star(.44, .10, .03), MIX.glint, [0, 0, .02], [0, 0, .628]], [new THREE.TorusGeometry(.30, .035, 6, 24), MIX.glint, [1.27, .19, -.09], [H, .1, .35]], ...[[-.72, .62, .30], [-1.0, .10, .12], [-.80, -.52, .26]].map((p, i) => [note(.62 - i * .08), MIX.glow, p])]); }
};
// One quaver: head, stem and flag, about 1 high
function note(s = 1) { const g = new THREE.BufferGeometry(), P = [], I = [], add = q => { q = q.toNonIndexed ? q.index ? q.toNonIndexed() : q : q; const a = q.attributes.position; for (let i = 0; i < a.count; i++) { P.push(a.getX(i) * s, a.getY(i) * s, a.getZ(i) * s); I.push(I.length); } };
  add(new THREE.SphereGeometry(.21, 10, 7).scale(1.2, .85, .7).rotateZ(.45).translate(-.17, -.42, 0)); add(new THREE.CylinderGeometry(.034, .034, .88, 6).translate(.045, .02, 0)); const f = new THREE.Shape(); f.moveTo(.045, .47); f.quadraticCurveTo(.12, .26, .33, .12); f.quadraticCurveTo(.42, -.02, .29, -.20); f.quadraticCurveTo(.32, .02, .045, .16); add(new THREE.ExtrudeGeometry(f, { depth: .07, bevelEnabled: false, curveSegments: 6 }).translate(0, 0, -.035));
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I); g.computeVertexNormals(); return flat(g); }

export function create(kit) {
  const { G, gfx, P, W, GLOW, RIB, WHITE, glow, rib, spark, strike } = kit, world = G.world, def = kit.def('kinsong'), KC = def.color, strand = strands(kit, 120), mNote = kit.model(build([[note(1), MIX.glow]]), 26), snd = (n, o) => G.audio.play(n, o);
  let court = null, pal = null, hintT = 0, told = -9, deaf = false; /* one press asks once */ const shy = []; // the one being sung to, the one that sings along, those who shook their heads
  G.events.on('unlock', e => { if (e.id === 'kinsong' && !G.demo) hintT = 1.6; });
  const say = (text, sub) => { if (!G.demo && G.time - told > 6) { told = G.time; G.events.emit('toast', { text, sub, tone: 'info', time: 5 }); } };
  const foeOf = t => t.alive && !t.ghost && !t.friend?.P && (t.boss || !!t.T), left = () => pal ? clamp(1 - pal.t / pal.song) : 0;

  // ---------------------------------------------------------------- its body in your colour
  // A second pair of materials per kind, made the first time one joins: the same shader, the same shape, another uAcc. The choir's own drawing does the rest
  const suits = {}; let art = null;
  function suit(type) {
    const have = suits[type]; if (have) return have; const K = art.kinds[type]; if (!K) return null; const cap = type === 'skein' ? 8 : 1, acc = { value: KIN.clone() }, turn = { value: 0 }, A1 = {}; for (const n in K.A) { const a = A1[n] = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4); a.setUsage(THREE.DynamicDrawUsage); }
    const mk = (m, scene) => { if (!m) return null; const was = m.material, U0 = was.uniforms; was.uniforms = {}; const mat = was.clone(); was.uniforms = U0; mat.uniforms = { ...U0, uAcc: acc, uKin: turn }; if (scene === gfx.gScene) mat.fragmentShader = mat.fragmentShader.replace('uniform vec3 uAcc;', 'uniform vec3 uAcc;uniform float uKin;').replace(LAST, PAPER + LAST);  const g0 = m.geometry, g = new THREE.BufferGeometry(); for (const n in g0.attributes) g.setAttribute(n, A1[n] || g0.attributes[n]); g.setIndex(g0.index); g.boundingSphere = g0.boundingSphere; const o = new THREE.InstancedMesh(g, mat, cap); o.frustumCulled = false; o.matrixAutoUpdate = false; o.count = 0; o.visible = false; scene.add(o); return o; };
    const solid = mk(K.solid, gfx.gScene), clear = mk(K.clear, gfx.fScene); solid.instanceMatrix.setUsage(THREE.DynamicDrawUsage); if (clear) { clear.instanceMatrix = solid.instanceMatrix; clear.renderOrder = 1; }
    const S = {}; for (const n in A1) S[n] = new Float32Array(cap * 4); const k = suits[type] = { solid, clear, A: A1, cap, n: 0, lo: null, r: K.r, ball: new Float32Array(cap * 4), M: new Float32Array(cap * 16), S, acc: acc.value, turn, warm: 0 }; art.sets.push(k); return k;
  }
  // The first frames of a hollow draw one too small to see, so that the lit paper is ready before anybody sings
  let warm = 4; function heat() { if (warm <= 0 || !art) return; warm--; const K = suit('shrike'); if (!K || K.n) return; const c = gfx.camera.position; gfx.camera.getWorldDirection(A); K.n = 1; K.M.fill(0); K.M[0] = K.M[5] = K.M[10] = 1e-4; K.M[15] = 1; K.M[12] = K.ball[0] = c.x + A.x * 4; K.M[13] = K.ball[1] = c.y + A.y * 4; K.M[14] = K.ball[2] = c.z + A.z * 4; K.ball[3] = 1; for (const n in K.S) K.S[n].fill(0); K.S.iC[3] = 1; }
  gfx.preRender.unshift(heat); gfx.ahead.push(() => { dress(); if (warm > 0 && art) suit('shrike'); });
  const mine = (e, o) => { if (!o) return false; if (e === o) return true; const s = o.sk; if (s) for (let i = 0; i < s.birds.length; i++) if (s.birds[i].b === e) return true; return false; };
  function dress() {
    const a = G.enemies?.art; if (!a || a === art) return; art = a; const body = a.body; a.body = function (e) { /* one that sings with you is drawn with its own */
      const own = pal && mine(e, pal.e), wooed = !own && court && court.t > .2 && mine(e, court.e); if (!own && !wooed) return body.call(this, e); const K0 = this.kinds[e.type], K = suit(e.type); if (!K) return body.call(this, e);
      const k = own ? 1 : smooth(.1, 1, court.t / COURT); if (own || !pal || pal.e.type !== e.type) { K.acc.copy(e.T?.col || KIN).lerp(KIN, k); K.turn.value = k; } this.kinds[e.type] = K; body.call(this, e); this.kinds[e.type] = K0; const i = K.n - 1; if (i >= 0) { const q = i * 4; K.S.iB[q] = Math.max(K.S.iB[q], own ? .22 * pal.beat * kit.calm() : 0); }
    };
  }

  // ---------------------------------------------------------------- asking
  // What the sights rest on: anything that could be asked, the nearest to the middle
  function seek(cone, most) { let best = null, bc = cone; for (const t of G.targets) { if (!foeOf(t)) continue; A.subVectors(t.pos, P.pos); const d = A.length(); if (d > most + t.radius) continue; const c = A.dot(P.fwd) / Math.max(d, .1), c2 = Math.min(1, c + t.radius * .4 / Math.max(d, 1) * Math.sqrt(Math.max(0, 1 - c * c))); if (c2 > bc && world.clear(P.pos, t.pos, .1)) { bc = c2; best = t; } } return best; }
  const lord = t => t.boss || t.type === 'bellwether' || t.type === 'ragpicker', able = t => FIT.has(t.type) && !lord(t), whole = t => t.type === 'swell' /* its hull falls as it fills */ || t.hp >= t.hpMax * WHOLE;
  function refuse(t, why) { snd('kinsong-no', { pos: t.pos, gain: .9 }); if (!shy.some(s => s.t === t)) shy.push({ t, k: 0 }); A.subVectors(P.pos, t.pos).normalize().multiplyScalar(t.radius + .8).add(t.pos); G.fx.ring(A, null, t.col || KC, t.radius * 1.5, .4); say(why ? 'It has lost too much to sing' : 'This one shakes its head', why ? 'Ask one that is still whole.' : 'Ask another. Nine kinds of the choir know your song.'); }
  // A warden cannot be asked, but it loses its place for a breath
  function falter(t) { const h = !t.boss && kit.hold?.(t); if (h) h.stun = Math.max(h.stun, 1); else if (!t.falter?.(1)) { /* still on its guard from the last time, or between two parts: the charge comes back */ snd('kinsong-no', { pos: t.pos, gain: .6, rate: .85 }); say('It does not listen just now', 'Wait a few breaths and ask again.'); return false; } else kit.wipeShots(t.pos, t.radius + 24); snd('kinsong-no', { pos: t.pos, gain: 1, rate: .7 }); D.subVectors(t.pos, P.pos).normalize(); A.copy(t.pos).addScaledVector(D, -t.radius); strike(t, 30, A, D, 'kinsong'); G.fx.ring(A, null, KC, 9, .6); G.gfx.wave?.(A, KC, { speed: 40, life: .8, strength: .8, wide: 3 }); G.fx.burst(A, KC, 26, 14, { life: .7 }); say('It loses its place for a breath', 'A warden sings only its own song.'); return true; }
  function begin(t) { court = { e: t, t: 0, slip: 0, loop: G.audio.loop('kinsong-loop', { gain: .01 }), at: 0 }; G.enemies.release?.(t); if (t.state === 'wind' || t.state === 'act') { t.state = 'rest'; t.t = 0; } }
  function quit(back) { if (!court) return; court.loop?.stop?.(.3); if (back) { def.ammo = Math.min(Math.round(def.max * G.mods.get('ammo')), def.ammo + 1); snd('kinsong-no', { gain: .5, rate: 1.2 }); } court = null; }
  function stepCourt(dt) {
    if (!court) return; const t = court.e, on = G.state === 'play' && P.alive && P.control; if (!on || !foeOf(t)) { quit(true); return; } if (dt <= 0) { stave(t, court.t / COURT); return; }
    A.subVectors(t.pos, P.pos); const d = A.length(), inside = A.dot(P.fwd) > d * WIDE - t.radius * .5 && d < LOSE && world.clear(P.pos, t.pos, .1), held = G.demo || W.currentAlt() === def && G.input.held('alt'); court.slip = inside ? Math.max(0, court.slip - dt * 2) : court.slip + dt; if (!held || court.slip > .45) { quit(true); return; }
    if (inside) court.t += dt; const h = kit.hold?.(t); if (h) h.slow = Math.max(h.slow, .15); t.cool = Math.max(t.cool, .8); const k = clamp(court.t / COURT); court.loop?.set?.({ gain: .25 + .65 * k, rate: .8 + .45 * k }); stave(t, k); gfx.addLight(A.copy(t.pos).addScaledVector(P.fwd, -t.radius - 1), KC, 12 + 34 * k, 13);
    if (k >= 1) { court.loop?.stop?.(.4); court = null; join(t); }
  }
  // Three lines of light from the nose of the ship, and the notes that go along them
  const SN = 11, sp = new Float32Array(SN * 3), su = new Float32Array(SN), sk = new Float32Array(SN);
  function stave(t, k) {
    const a = E.copy(P.pos).addScaledVector(P.fwd, 4.2).addScaledVector(P.up, -1.9).addScaledVector(P.right, 2.6), T = gfx.time, L = a.distanceTo(t.pos), reach = clamp(k * 5); D.subVectors(t.pos, a).normalize(); U.crossVectors(D, Y); if (U.lengthSq() < .02) U.copy(X); U.normalize(); N.crossVectors(U, D);
    const at = (f, j, o) => { const w = Math.sin(f * Math.PI); return o.lerpVectors(a, t.pos, f * reach).addScaledVector(N, (j * (.34 + .3 * f) + 1.1 * Math.sin(f * 5.5 - T * 3.4)) * w + j * .30 * (1 - f * .6)).addScaledVector(U, 1.5 * Math.sin(f * 4.1 + T * 2.1) * w); };
    for (let j = -1; j <= 1; j++) { for (let i = 0; i < SN; i++) { const f = i / (SN - 1); at(f, j, M); sp[i * 3] = M.x; sp[i * 3 + 1] = M.y; sp[i * 3 + 2] = M.z; su[i] = f * L; sk[i] = (.8 + 1.1 * k) * smooth(0, .10, f); } strand.run(sp, su, sk, SN, false, .13, KIN, ST.cord, .15 + .5 * k, j * 3.1, 0); }
    for (let i = 0; i < 5; i++) { const f = (i / 5 + T * .55) % 1, j = [0, 1, -1, .5, -.5][i]; at(f, j, M); if (M.distanceToSquared(P.pos) < 16) continue; Q.copy(P.quat); mNote.put(M, Q, (1.0 + .7 * f) * smooth(0, .1, f) * smooth(1, .9, f), KC, 2.4); }
    for (let i = 0; i < NOTES; i++) if (k > i / NOTES) { const an = i / NOTES * TAU + T * 1.1, R = t.radius * 1.5 + .8; M.copy(t.pos).addScaledVector(P.right, Math.cos(an) * R).addScaledVector(P.up, Math.sin(an) * R); mNote.put(M, P.quat, (.9 + .35 * t.radius) * clamp((k * NOTES - i) * 2), KIN, 2.4); }
    B.copy(P.fwd).negate(); rib.put(RIB.orbit, t.pos, B, .09, KC, .5 + 1.1 * k, t.radius * 1.5 + .8, .3, (T * (.6 + k)) % 1);
  }

  // ---------------------------------------------------------------- the stand-in
  const ghost = standIn({ alive: false, foe: null,
    hurt(n, from) { const f = ghost.foe; if (!pal || !f || !f.alive || !(n > 0)) return; C.copy(from?.isVector3 ? from : pal.e.pos); D.subVectors(f.pos, C).normalize(); C.copy(f.pos).addScaledVector(D, -f.radius * .8); land(f, n, C, D); } });
  function land(f, n, at, d) { strike(f, n, at, d, 'kin'); if (pal) pal.beat = 1; spark(GLOW.star, at, KIN, 2.6, .18, 1); G.fx.sparks(at, M.copy(d).negate(), 8, { color: KIN, speed: 13, spread: .9, life: .45, size: .05 }); }
  function choose(e) { let best = null, bd = 1e9; for (const t of G.targets) { if (!foeOf(t) || t === e) continue; const a = t.pos.distanceTo(e.pos), b = t.pos.distanceTo(P.pos); if (a > 62 || b > 72) continue; const q = G.signs.rank(t, 'kin'); if (q < 1) continue; /* what is shut comes last: from its own side it may find it open */ const v = a + b * .35 - (t === ghost.foe ? 9 : 0) - (W.aimTarget === t ? 14 : 0) + (world.clear(e.pos, t.pos, .1) ? 0 : 40) + (q > 1 ? 0 : 30); if (v < bd) { bd = v; best = t; } } return best; }

  // ---------------------------------------------------------------- singing along
  function join(e, song = SONG) {
    if (pal) part(true); const Ch = G.enemies; Ch.release?.(e); const i = G.targets.indexOf(e); if (i >= 0) G.targets.splice(i, 1); pal = { e, t: 0, song, out: 0, beat: 1, pick: 0, lost: 0, trade: 1.2, trail: new Float32Array(16 * 3), wave: null, step: 0, side: P.right.dot(A.subVectors(e.pos, P.pos)) < 0 ? -1 : 1 };
    for (let k = 0; k < 16; k++) e.pos.toArray(pal.trail, k * 3); e.friend = { P: ghost }; e.dmg *= STRONG * (KEEN[e.type] || 1); e.col = KIN; if (e.sk) for (const q of e.sk.birds) q.b.col = KIN; e.ward = 0; if (e.fill !== undefined) e.fill = 0; e.state = 'hunt'; e.t = 0; e.cool = .3; e.awake = true; e.flare = 1; ghost.foe = null; ghost.alive = false;
    snd('kinsong-join', { pos: e.pos, gain: 1.1 }); snd('kinsong-join', { gain: .35 }); spark(GLOW.star, e.pos, KIN, e.r * 3.4, .3, 1.2); G.fx.ring(e.pos, null, KIN, e.r * 3, .5); G.fx.burst(e.pos, KIN, 46, 15, { life: 1.2 }); G.fx.flash(e.pos, KIN, 160 * kit.calm(), 26, .4); gfx.wave?.(e.pos, KIN, { speed: 34, life: 1.2, strength: .9, wide: 4 });
    const s = G.director.stats; if (s) s.hits++; if (song < SONG) say('It has passed the song on', 'A quarter of a minute, and then it is over.'); else say('It sings with you', 'Half a minute, and then it sleeps for good.');
  }
  // PASSING ON, its second nature: when its time is over the nearest who knows the song and can be seen from here takes it up, for half as long, and does not hand it further
  function heir(e) { let best = null, bd = 48; for (const t of G.targets) { if (t === e || !foeOf(t) || !able(t) || t.fixed || t.state === 'dive' || t.a.form < 1) continue; const d = t.pos.distanceTo(e.pos) + (whole(t) ? 0 : 20); if (d < bd && world.clear(e.pos, t.pos, .1)) { bd = d; best = t; } } return best; }
  function passOn() {
    const e = pal.e, t = pal.song === SONG && kit.T?.on('kinsong') ? heir(e) : null; if (!t) return false; const a = e.pos.clone(), b = t.pos.clone(); snd('kinsong-part', { pos: a, gain: .6, rate: 1.25 }); end(); join(t, HALF); gifts.push({ a, b, t: 0, to: t }); return true;
  }
  // The song on its way: six notes in a bow from the one to the other
  const gifts = []; function stepGifts(dt) {
    for (let i = gifts.length - 1; i >= 0; i--) {
      const g = gifts[i]; g.t += dt; if (g.t > 1.5) { gifts.splice(i, 1); continue; } if (g.to.alive) g.b.copy(g.to.pos); const L = g.a.distanceTo(g.b), hi = 2 + L * .16; const at = (f, o) => { o.lerpVectors(g.a, g.b, f); o.y += Math.sin(f * Math.PI) * hi; return o; };
      for (let j = 0; j < SN; j++) { const f = j / (SN - 1); at(f, M).toArray(sp, j * 3); su[j] = f * L; sk[j] = 2.6 * Math.exp(-(((f - g.t * .95) / .30) ** 2)) * smooth(1.5, 1.0, g.t); } strand.run(sp, su, sk, SN, false, .22, KIN, ST.cord, .5, 2.2, 0);
      for (let j = 0; j < NOTES; j++) { const f = g.t * 1.25 - j * .07; if (f <= 0 || f >= 1) continue; at(f, M); mNote.put(M, gfx.camera.quaternion, 1.5 * smooth(0, .12, f) * smooth(1, .88, f), KIN, 2.6); if (!j) gfx.addLight(M, KIN, 60, 18); }
    }
  }
  // It has given what it had. It goes out like a lamp, not like a machine
  function part(now) { if (!pal || pal.out) { if (now && pal) end(); return; } pal.out = 1e-3; ghost.alive = false; ghost.foe = null; snd('kinsong-part', { pos: pal.e.pos, gain: 1 }); if (now) end(); }
  function end() {
    const e = pal.e, Ch = G.enemies, i = Ch.list.indexOf(e); pal = null; if (!e.alive) return; G.fx.burst(e.pos, KIN, 30, 6, { life: 1.5 }); G.fx.flash(e.pos, KIN, 60 * kit.calm(), 18, .6); G.fx.ring(e.pos, null, KIN, e.r * 3, .8); e.alive = false; e.ghost = false; if (i >= 0) Ch.list.splice(i, 1); const j = G.targets.indexOf(e); if (j >= 0) G.targets.splice(j, 1); if (Ch.quakeBy === e) Ch.quakeBy = null;
    G.events.emit('enemy-dead', { enemy: e, pos: e.pos, type: e.type, score: Math.round(e.T.score * (e.elite ? 2.5 : 1) / 5) * 5, kind: 'self' }); for (let k = 0; k < 2; k++) G.pickups.drop?.('shard', e.pos.clone());
  }
  function stepPal(dt) {
    if (!pal) return; const p = pal, e = p.e, Ch = G.enemies; if (!e.alive || Ch.list.indexOf(e) < 0) { for (let k = 0; k < NOTES; k++) spark(GLOW.star, A.copy(e.pos).add(B.set(rnd() - .5, rnd() - .5, rnd() - .5).multiplyScalar(4)), KIN, 1.6, .3); pal = null; ghost.alive = false; ghost.foe = null; return; }
    if (dt > 0) {
      p.t += dt; p.beat = damp(p.beat, 0, 5, dt); const j = G.targets.indexOf(e); if (j >= 0) G.targets.splice(j, 1); /* the drill puts itself back when it comes out of the rock */ if (p.t > p.song && !p.out && !e.ghost) { if (passOn()) return; part(); }
      if (p.out) { p.out += dt; const k = 1 - p.out / 1.3; e.a.form = clamp(k) - dt / .9; e.state = 'patrol'; e.wp.copy(e.pos).addScaledVector(Y, 5); e.wpT = 9; e.awake = false; e.aware = 0; if (k <= 0) { end(); return; } }
      else {
        const f = ghost.foe; if ((p.pick -= dt) <= 0 || f && !foeOf(f)) { p.pick = .4; ghost.foe = choose(e); } const foe = ghost.foe, far = e.pos.distanceTo(P.pos), seen = world.clear(e.pos, P.pos, .2); ghost.alive = !!foe && far < 78; e.aware = 0; e.awake = true; e.lost = Math.min(e.lost, 1); e.token = 0; e.cool -= dt * .7;
        if (ghost.alive) {
          D.subVectors(foe.pos, e.pos); const d = D.length() || 1; D.divideScalar(d); ghost.pos.copy(foe.pos); ghost.radius = Math.min(foe.radius, 5); if (foe.vel) ghost.vel.copy(foe.vel); else ghost.vel.set(0, 0, 0); ghost.fwd.copy(D).negate(); ghost.right.crossVectors(ghost.fwd, Y); if (ghost.right.lengthSq() < .01) ghost.right.copy(X); ghost.right.normalize(); ghost.up.crossVectors(ghost.right, ghost.fwd); ghost.quat.setFromUnitVectors(M.set(0, 0, -1), ghost.fwd); if (e.state === 'patrol' || e.state === 'notice' || e.state === 'cover') { e.state = 'hunt'; e.t = 0; }
          if (e.state === 'act' && (e.type === 'lithic' || e.type === 'burr')) e.aim.lerp(D, 1 - Math.exp(-4 * dt)).normalize(); if (e.type === 'lithic' && d < 34) e.planT = Ch.time + 1; /* near enough to charge: no need of the long way through the rock */
          if (e.type === 'gong') tollFor(dt, foe, d); else if (e.type === 'swell') breatheFor(dt, foe, d); if (d > 34 && !e.ghost && e.state === 'hunt') e.vel.lerp(A.copy(D).multiplyScalar(22 * (G.pace?.cruise ?? 1)), 1 - Math.exp(-1.4 * dt));
        } else if (!e.ghost) { // nobody to sing against: it keeps to the side of the ship, a little ahead
          ghost.pos.copy(P.pos); if (e.state !== 'dive' && e.state !== 'under') e.state = 'patrol'; A.copy(P.pos).addScaledVector(P.right, p.side * (5 + e.r * 1.4)).addScaledVector(P.up, 1.2).addScaledVector(P.fwd, 11 + e.r); if (world.sd(A.x, A.y, A.z) < e.r + .6) A.copy(P.pos).addScaledVector(P.fwd, 7 + e.r); B.subVectors(A, e.pos); const d = B.length(); e.wpT = 9; e.wp.copy(A).addScaledVector(B, 6 / Math.max(d, .1)); if (seen) e.vel.lerp(B.multiplyScalar(1.6).clampLength(0, 30).addScaledVector(P.vel, .85), 1 - Math.exp(-3 * dt));
        }
        if (!e.ghost && e.state !== 'act') { const r = e.r + 9; B.subVectors(e.pos, P.pos); const d = B.length() || 1, ah = B.dot(P.fwd); if (d < r) e.vel.addScaledVector(B, 34 * dt * (1 - d / r) / d); if (ah > 0 && ah < 26) { B.addScaledVector(P.fwd, -ah); const w = B.length(), q = e.r + 3.2; if (w < q) e.vel.addScaledVector(w > .1 ? B : B.copy(P.right), 30 * dt * (1 - w / q) / Math.max(w, .1)); } } // it does not stand in your light
        if (far > 48 && !seen && !e.ghost) p.lost += dt; else p.lost = 0; if (p.lost > 5) { p.lost = 0; G.fx.ring(e.pos, null, KIN, 4, .5); const q = world.freeSpot(P.pos, 14, e.r + 1); e.pos.copy(q); e.vel.set(0, 0, 0); e.path = null; for (let k = 0; k < 16; k++) q.toArray(p.trail, k * 3); snd('kinsong-join', { pos: q, gain: .5, rate: 1.2 }); G.fx.ring(q, null, KIN, 5, .5); G.fx.burst(q, KIN, 18, 8, { life: .7 }); }
      }
      stepWave(dt); if ((p.step += dt) > .05) { p.step = 0; p.trail.copyWithin(3, 0, 45); }
    } if (pal) crown(p, e);
  }
  // The gong: a round wall of sound that has no door for the choir
  function tollFor(dt, foe, d) { const p = pal, e = p.e; e.cool = 9; if (e.state === 'wind' || e.state === 'act') e.state = 'hunt'; p.trade -= dt; if (p.trade < .8) { e.a.charge = Math.max(e.a.charge, 1 - p.trade / .8); G.enemies.art.glint(e.pos, 4, KIN, 1.1 * (1 - p.trade / .8), 2, 1 - p.trade / .8, e.r, e.seed); } if (p.trade > 0 || d > 36) { p.trade = Math.max(p.trade, 0); return; } p.trade = 3; e.flare = 1; p.beat = 1; if (e.a.vx !== undefined) e.a.vx += 1.4; p.wave = { c: e.pos.clone(), r: e.r, got: new Set(), dmg: 13 * e.dmg }; snd('gong-strike', { pos: e.pos, gain: .9, rate: 1.22 }); gfx.shock?.(e.pos, 30, .04 * kit.calm(), .7); }
  function stepWave(dt) { const w = pal?.wave; if (!w) return; w.r += 30 * dt; const k = smooth(42, 26, w.r); if (k <= 0) { pal.wave = null; return; } for (let i = 0; i < 3; i++) { N.set(i === 1 ? .5 : i === 2 ? -.5 : 0, 1, i ? .3 : 0).normalize(); rib.put(RIB.orbit, w.c, N, .32 - i * .08, KIN, (1.5 - i * .4) * k, w.r, i * .3, 0); } for (let j = G.targets.length - 1; j >= 0; j--) { const t = G.targets[j]; if (!t || !foeOf(t) || spare(t) || w.got.has(t)) continue; const d = t.pos.distanceTo(w.c) - t.radius; if (d > w.r || d < w.r - 9) continue; w.got.add(t); if (!world.clear(w.c, t.pos, .1)) continue; D.subVectors(t.pos, w.c).normalize(); A.copy(t.pos).addScaledVector(D, -t.radius * .8); land(t, w.dmg, A, D); t.push?.(B.copy(D).multiplyScalar(14)); } }
  // The swell: it goes in among them, fills, and lets go, and has breath for another
  function breatheFor(dt, foe, d) { const p = pal, e = p.e, near = d - foe.radius; ghost.pos.addScaledVector(D, 13); ghost.radius = 0; e.quietT = e.alone = 0; if (near > 6) e.vel.lerp(A.copy(D).multiplyScalar(24 * (G.pace?.cruise ?? 1)), 1 - Math.exp(-3.5 * dt)); if (near < 11) { const k0 = Math.floor(e.fill / e.full * 4); e.fill += e.full * dt / 1.7; if (Math.floor(e.fill / e.full * 4) > k0) snd('swell-fill', { pos: e.pos, gain: .7, rate: .8 + .25 * k0 }); } else e.fill = Math.max(0, e.fill - e.full * dt * .08); if (e.fill < e.full * .97) return; e.fill = 0; e.sizeV = -6; e.flare = 1; p.beat = 1; kit.splash(e.pos, 11.5, 30 * e.dmg, 'kin', 4); snd('swell-burst', { pos: e.pos, gain: .9, rate: 1.15 }); G.fx.ring(e.pos, null, KIN, 12, .5); W.bloom(e.pos, KIN, 11, .5, 1.2); G.fx.burst(e.pos, KIN, 40, 20, { life: .7 }); G.fx.flash(e.pos, KIN, 150 * kit.calm(), 24, .3); }

  // A crown of six notes, and one goes out every five seconds. A ribbon shows the way it came
  const tp = new Float32Array(16 * 3), tu = new Float32Array(16), tk = new Float32Array(16);
  function crown(p, e) {
    const T = gfx.time, k = p.out ? clamp(1 - p.out / 1.3) : Math.min(1, p.t * 3), n = left() * NOTES, R = e.r * 1.25 + .9, up = e.r * 1.15 + 1.3 + .15 * Math.sin(T * 2.1), late = p.t > p.song - 4 ? .6 + .4 * Math.sin(T * 12) : 1; if (e.ghost) return;
    for (let i = 0; i < NOTES; i++) { const life = clamp((n - i) * 6); if (life <= 0) continue; const a = i / NOTES * TAU + T * .9; M.copy(e.pos); M.x += Math.cos(a) * R; M.z += Math.sin(a) * R; M.y += up + .22 * Math.sin(T * 3 + i * 2) + .5 * p.beat; Q.copy(gfx.camera.quaternion); mNote.put(M, Q, (.75 + .42 * e.r + .35 * p.beat) * life * k, KIN, 2.6 * late); }
    A.copy(e.pos).setY(e.pos.y + up); rib.put(RIB.orbit, A, Y, .16, KIN, (1.6 + p.beat) * k * late, R, .2, (T * .5) % 1); rib.put(RIB.orbit, A, Y, .05, KC, .8 * k, R * .72, .6, (1 - T * .35 % 1)); gfx.addLight(A, KIN, (26 + 40 * p.beat * kit.calm()) * k, 16); glow.put(GLOW.soft, e.pos, e.pos, e.r * 2.1, KIN, .22 * k); if (rnd() < G.dt * 9 && k > .5) G.fx.burst(M.copy(e.pos).add(B.set(rnd() - .5, rnd(), rnd() - .5).multiplyScalar(e.r * 1.6)), KIN, 1, 1.5, { life: 1.3 });
    e.pos.toArray(p.trail, 0); let u = 0; for (let i = 0; i < 16; i++) { const o = i * 3; for (let c = 0; c < 3; c++) tp[o + c] = p.trail[o + c]; if (i) u += Math.hypot(tp[o] - tp[o - 3], tp[o + 1] - tp[o - 2], tp[o + 2] - tp[o - 1]); tu[i] = u; tk[i] = k * 1.7 * (1 - i / 15) * smooth(e.r * .6, e.r * 1.6, u); } if (u > 1.5) strand.run(tp, tu, tk, 16, false, .30, KIN, ST.cord, .25 + .4 * p.beat, 1.7, .03);
  }

  const kinsong = {
    ready: () => !court && !deaf,
    fire() { if (court) return false; const t = seek(CONE, REACH); if (!t) { if (!G.demo) snd('kinsong-no', { gain: .6 }); return false; } deaf = !G.demo; if (lord(t)) return falter(t); if (!able(t) || !whole(t)) { refuse(t, able(t)); return false; } begin(t); return true; },
    step(dt) {
      dress(); if (deaf && !G.input.held('alt')) deaf = false; if (hintT > 0 && (hintT -= dt) <= 0) G.events.emit('toast', { text: 'Hold one in your light', sub: 'Keep a whole machine in your sights until its colour turns. Then it sings with you.', tone: 'info', time: 6 });
      stepCourt(dt); stepPal(dt); stepGifts(dt); if (pal) for (let i = W.shotCount() - 1; i >= 0; i--) { const s = W.shots[i]; if (s.friend && s.as === 'kin' && !s.lean) s.color.copy(KC); } /* and its shots are not the colour of danger */ for (let i = shy.length - 1; i >= 0; i--) { const s = shy[i], t = s.t; s.k += dt; if (s.k > .6 || !t.alive) { shy.splice(i, 1); continue; } if (dt > 0 && t.vel && t.T) { D.subVectors(t.pos, P.pos); N.crossVectors(D, Y).normalize(); t.pos.addScaledVector(N, Math.cos(s.k / .6 * TAU * 2) * 7 * dt * (1 - s.k / .6)); } }
    },
    clear() { quit(false); shy.length = gifts.length = 0; if (pal) { const e = pal.e, Ch = G.enemies, i = Ch?.list.indexOf(e) ?? -1; pal = null; e.friend = null; if (i >= 0) { e.alive = false; Ch.list.splice(i, 1); } } ghost.foe = null; ghost.alive = false; },
    reticle(pen) { // while you ask: how far its colour has turned. After: how much song is left. Otherwise: whether the one in the sights would come
      const { x, y, K, c } = pen; if (court) { const k = clamp(court.t / COURT), r = 34 * K; pen.arc(x, y, r, 0, TAU); pen.stroke(pen.color, 1.2, .3); pen.arc(x, y, r, -H, -H + TAU * k); pen.stroke(pen.color, 3.4, 1); for (let i = 0; i < NOTES; i++) { const a = -H + (i + 1) / NOTES * TAU, on = k * NOTES > i + 1 - .02; pen.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, (on ? 3.4 : 2) * K, 0, TAU); c.fillStyle = pen.color; c.globalAlpha = on ? 1 : .45; c.fill(); } c.globalAlpha = 1; return; }
      const dy = pen.gap + 17 * K; if (pal && !pal.out) { const n = left() * NOTES; for (let i = 0; i < NOTES; i++) { const px = x + (i - (NOTES - 1) / 2) * 7.5 * K; pen.arc(px, y + dy, 2.4 * K, 0, TAU); if (n > i) { c.fillStyle = pen.color; c.fill(); } else pen.stroke(pen.color, 1, .4); } return; }
      if ((look -= 1) <= 0) { look = 8; near = seek(CONE, REACH); } const t = near; if (!t || !t.alive) return; const ok = able(t) && whole(t), s = 5.5 * K; if (ok || lord(t)) { pen.arc(x, y + dy, s, 0, TAU); pen.stroke(pen.color, 1.6, .95); pen.arc(x, y + dy, 1.8 * K, 0, TAU); c.fillStyle = pen.color; if (ok) c.fill(); } else { pen.arc(x, y + dy, s, 0, TAU); pen.stroke(pen.color, 1.1, .5); pen.seg(x - s * .7, y + dy + s * .7, x + s * .7, y + dy - s * .7); pen.stroke(pen.color, 1.3, .7); }
    },
    get tell() { return { court: court ? court.t / COURT : 0, pal: pal?.e || null, left: left(), foe: ghost.foe, wave: pal?.wave?.r || 0, suits: Object.keys(suits).length }; }
  };
  let look = 0, near = null; return { kinsong };
}
