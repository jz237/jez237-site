// THE CLIMB: the last flight, straight up through a slice of every hollow. No timer, nothing that hurts, nobody to beat. A wind lifts the ship; every ring of light it flies through makes the wind stronger and the song fuller; each hollow's
// chime takes the song up as it is passed, its great thing answers, its warden bows, and those who were freed there come along. The map is in world/climb/; the lights, echoes and chimes too. Ends with G.finale.begin().
// Events: climb-voice {i: 0..9 on the way up, id: the hollow} as each slice is entered · climb-note {n, s} for a ring · climb-out at the top. Start it with G.start('climb') (demo: true for the autopilot).
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp, lerp, smooth, rng } from '../core/noise.js';
import { makeWay, Lights } from '../world/climb/lights.js'; import { Singers } from '../world/climb/chimes.js'; import { Echoes } from '../world/climb/echoes.js'; import { createVeil } from '../world/climb/veil.js'; import { lookOf, MATS } from '../render/terrain.js';
const V = () => new THREE.Vector3(), A = V(), B = V(), C = V(), T = V(), L = V(), O = V(), X = V(), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0), ZERO = V(), GOLD = new THREE.Color(1, .74, .40), WHITE = new THREE.Color(1, .95, .86), SOFT = new THREE.Color(.62, .47, .30), PENTA = [0, 2, 4, 7, 9];
// the air in the passages: night at the bottom, the colour of morning at the top (fog, its thickness, light of the air)
const NIGHT = [.016, .019, .052, .0026, .010, .012, .028, 1], ROSE = [.075, .036, .062, .0026, .024, .015, .026, 1.06], MORN = [.125, .082, .050, .0024, .050, .040, .034, 1.14];
// Where the eye goes in each slice while nobody steers: its great thing, from the middle of the room (and how strongly it draws the eye)
const GAZE = { shatter: [2, -16, 8, .8], garden: [0, 10, 0], orrery: [22, -14, 0, .9], heart: [-1, 9, -12], rime: [-4, 1, 21], kiln: [-22, 6, -4], nave: [1, 8, -3], geode: [0, 0, 0] };
export function createClimb(G) {
  const gfx = G.gfx, lights = new Lights(G), singers = new Singers(G), echoes = new Echoes(G), veil = createVeil(G), K = { active: false, s: 0, song: 0, gust: 0, taken: 0, voices: 0, freed: 0, out: 0, ahead: null, late: 0 };
  let level = null, way = null, rings = [], slices = [], rnd = Math.random, near = -1, idle = 0, seen = 0, wind = null, outT = 0, air = null, told = 0, room = 0, missed = 0;
  // Nothing of a slice is drawn before the way comes near it, nor once it lies behind
  gfx.preRender.push(() => { if (!K.active || G.level !== gfx.level) return; stream(); for (const L of G.landmarks.live) { const q = slices.find(q => q.zone === L.z); if (q && !(q.parts && spot) && (K.s < q.s0 - 95 || K.s > q.s1 + 70)) L.group.visible = L.fx.visible = false; } });
  // ---- what is still on its way
  // Every great thing and every chime is shaped before the start, for the way and the rings swing clear of them. But their shaders and their weight on the card, which is most of the wait, come for the first three slices only;
  // the others follow in flight, two slices ahead, a few thousandths of a second in each drawn frame. K.ahead: null = where the driver can build shaders on the side (elsewhere everything comes first, as it used to); true or false to force it
  const FIRST = 3, MS = 4; let work = null, spot = null, masks = null; const both = g => [[g.group, gfx.gScene], [g.fx, gfx.fScene]], able = () => K.ahead ?? gfx.renderer.extensions.has('KHR_parallel_shader_compile');
  function hold(q) { q.parts = []; const take = (o, s, own) => { if (o.parent === s) { s.remove(o); q.parts.push({ o, s, own }); } }; for (const L of G.landmarks.live) if (L.z === q.zone) for (const [o, s] of both(L)) take(o, s, false); if (q.chime) for (const b of [q.chime.C.body, q.chime.C.ring, q.chime.C.heart, q.chime.C.mote]) for (const w of [b.near, b.away]) if (w) take(w.mesh, b.scene, true); }
  const meshes = q => { const M = []; for (const { o, s } of q.parts) o.traverse(m => { if (m.material && m.geometry) M.push([m, s]); }); return M; };
  function* bring(q) {
    const r = gfx.renderer, was = new Set(r.info.programs), M = meshes(q); for (const [m, s] of M) { r.setRenderTarget(s === gfx.gScene ? gfx.g : gfx.hdr); r.compile(m, gfx.camera, s); r.setRenderTarget(null); yield true; }
    for (const p of r.info.programs.filter(p => !was.has(p))) { while (!p.isReady()) yield false; p.getUniforms(); yield true; }
    // then the points: each piece is drawn once where nobody can see it, some forty thousand points a frame
    masks = new Map(); for (const [m] of M) { masks.set(m, m.frustumCulled); m.layers.mask = 0; } for (const { o, s } of q.parts) s.add(o); let n = 0; spot = []; for (const [m] of M) { spot.push(m); if ((n += m.geometry.attributes.position?.count || 0) > 4e4) { yield false; n = 0; } } yield false;
  }
  function show(q, late) { if (masks) for (const [m, f] of masks) { m.layers.mask = 1; m.frustumCulled = f; } masks = spot = null; for (const { o, s } of q.parts) if (o.parent !== s) s.add(o); q.parts = null; work = null; if (late) K.late++; }
  function stream() {
    const q = slices.find(q => q.parts); if (!q) return; if (masks) for (const [m, f] of masks) { m.frustumCulled = f; m.layers.mask = 0; } // put back what the last frame borrowed
    const L = G.landmarks.live.filter(L => L.z === q.zone), close = K.s > q.s0 - 95; if (close && (K.s > q.s0 - 30 || L.some(L => L.group.visible))) return show(q, true); /* it could be seen: never a hole, sooner a pause */
    let at = 0; while (at < slices.length - 1 && K.s > slices[at + 1].s0 - 95) at++; if (q.n > at + 2) return; work ||= bring(q); spot = spot && []; const t = performance.now(), most = close ? MS * 3 : MS; try { do { const n = work.next(); if (n.done) return show(q); if (!n.value) break; } while (performance.now() - t < most); } catch (e) { console.warn('climb, slice ' + q.id, e); gfx.renderer.setRenderTarget(null); return show(q, true); }
    if (spot) { for (const l of L) l.group.visible = l.fx.visible = true; for (const m of spot) { m.layers.mask = 1; m.frustumCulled = false; } }
  }
  function drop() { for (const q of slices) if (q.parts) { for (const [m] of meshes(q)) m.layers.mask = 1; for (const { o, s, own } of q.parts) if (own) { if (o.parent !== s) s.add(o); } else o.parent?.remove(o); } work = masks = spot = null; }
  const calm = () => !!G.save.settings.reducedFlash;
  // Each great thing is built by the hollow it comes from, with the rule that keeps a landmark off the line of flight (the one the Fathoms use)
  async function greats(rest) {
    for (const q of slices) { const z = q.zone, L0 = level.spec.rooms[q.id].great; if (!L0?.length) continue; z.landmark = L0.map(o => ({ ...o })); const own = Object.assign(Object.create(level), { id: q.of, zones: [z], chimes: [], spec: { ...level.spec, id: q.of, fathom: 1 } }); await G.landmarks.load(own, rest); veil.lit(5 + q.n * .4); if (rest && await rest()) return; }
    for (let i = G.colliders.length - 1; i >= 0; i--) if (G.colliders[i] === G.landmarks.solid && G.colliders.indexOf(G.landmarks.solid) !== i) G.colliders.splice(i, 1);
  }
  // Where the chime of a slice can stand: near the way, out of it, and clear of the rock and the great thing
  function stand(q, r) { let best = null, bs = -1e9; const z = q.zone; for (let n = 0; n < 220; n++) { A.set(r() * 2 - 1, (r() * 2 - 1) * .55, r() * 2 - 1); if (A.lengthSq() > .9) continue; C.set(z.pos[0] + A.x * z.rad[0], z.pos[1] + A.y * z.rad[1], z.pos[2] + A.z * z.rad[2]); const rock = G.world.sd(C.x, C.y, C.z), s = way.find(C), off = C.distanceTo(way.at(s, B)), clear = Math.min(rock - 7.5, off - 11.5, (G.world.things?.(C.x, C.y, C.z) ?? 40) - 6.5), v = Math.min(clear, 2.5) - Math.abs(off - 15) * .12 + (s > q.s0 && s < q.s1 ? 1 : -3); if (v > bs) { bs = v; best = { pos: C.clone(), clear }; } } return best && best.clear > -5 ? { pos: best.pos, size: clamp(1 + (best.clear) * .09, .55, 1) } : null; }
  K.load = async (l, rest) => {
    if (!l.spec.slices) return; level = l; const low = gfx.quality === 'low'; rnd = rng(l.seed ^ 0x51); way = makeWay(l.spec.path, p => G.world.sd(p.x, p.y, p.z));
    slices = l.spec.slices.map((q, i) => { const z = l.zones.find(z => z.id === q.id), glow = new THREE.Color(...(z.look?.glow || l.palette.glow)), c = V().set(...q.pos); let s0 = way.len, s1 = 0; for (let k = 0; k < way.n; k++) { const p = way.pos[k], e = Math.hypot((p.x - c.x) / q.rad[0], (p.y - c.y) / q.rad[1], (p.z - c.z) / q.rad[2]); if (e < 1.02) { s0 = Math.min(s0, k * 4); s1 = Math.max(s1, k * 4); } } return { ...q, n: i, zone: z, glow, c, s0, s1, sung: false, chime: null, name: G.hollows.find(h => h.id === q.of)?.name || '' }; });
    await greats(rest); if (level !== l) return; way.tex.dispose(); way = makeWay(l.spec.path, p => Math.min(G.world.sd(p.x, p.y, p.z), G.world.things?.(p.x, p.y, p.z) ?? 40)); // again, now that the great things stand: the rings swing clear of them too
    for (const q of slices.slice(0, 10)) { const at = q.n ? stand(q, rnd) : null; if (at) q.chime = singers.add(q.of, at.pos, at.size, q.glow.clone().lerp(WHITE, .22), 2 * (q.zone.i + 1), q.n); if (rest && await rest()) return; } G.colliders.push(singers.solid); K.late = 0; if (able()) for (const q of slices) if (q.n >= FIRST) hold(q);
    // ---- the rings: near enough together to feel like a tune, and coloured by the hollow they lead to
    rings = []; for (let s = 44; s < way.len - 46;) { const next = slices.find(q => q.s1 > s + 6) || slices[10], into = slices.some(q => s > q.s0 - 4 && s < q.s1 + 4); rings.push({ s, c: next.glow.clone(), p: way.line(s, V()), t: way.dir(s, V()), hit: false }); s += into ? 34 : 46; }
    lights.load(way, rings, rnd, low); for (const r of rings) gfx.addGlow(r.p, tint(r.c), .55); for (let s = 20; s < way.len - 30; s += 22) gfx.addGlow(way.at(s, A), GOLD, .10);
    echoes.load(way, slices.slice(0, 10).map(q => { return { of: q.of, i: q.n, at: q.n ? q.s1 - 14 : 52, side: q.n % 2 ? 1 : -1, size: 1.75, c: q.glow }; }));
    Object.assign(K, { active: true, s: 0, song: 0, gust: 0, taken: 0, voices: 0, freed: 0, out: 0, all: rings.length, len: way.len }); near = 0; walls = null; wallN = -1; idle = seen = outT = told = missed = 0; room = 1; K.s = 0; air = l.zones.find(z => z.between);
  };
  const lead = new THREE.Color(1, .74, .40), GG = [0, 0, 0], tone = new THREE.Color(), tint = c => tone.copy(c).lerp(GOLD, .5);
  // The first look: level across the carousel, toward the empty seat, with the way up over your head
  K.settle = () => { const P = G.player; way.at(4, A); way.at(90, B); C.subVectors(B, A).setY(0).normalize(); C.y = .34; P.place(A, C); P.god = true; P.camera(.016); };
  // Its great thing hears its own chime again
  function answer(q) { for (const o of G.landmarks.live) if (o.z === q.zone) for (const t of o.targets.slice(0, 3)) try { t.hit?.(8, t.pos.clone(), null, 'song'); } catch (e) { console.warn('climb answer', e); } }
  function enter(q) {
    q.sung = true; if (q.n > 9) return; K.voices++; G.events.emit('climb-voice', { i: q.n, id: q.of }); G.events.emit('room', { id: '', name: q.name }); const from = q.chime ? q.chime.pos : q.c, n = Math.round((lights.max / 10) * (.55 + .09 * q.n)); if (q.chime) singers.sing(q.chime); answer(q);
    gfx.wave(from, q.glow.clone(), { speed: 34, life: 4.5, strength: calm() ? .8 : 1.8, wide: 7 }); K.freed += lights.join(from, n, q.glow, G.time, rnd); G.audio.play('climb-join', { pos: from, gain: .8 });
  }
  function takeRing(r, i) { r.hit = true; K.taken++; K.gust = Math.min(1, K.gust + .42); K.song = Math.min(1, K.song + .07); lights.take(i, G.time); G.player.boost = Math.min(1, G.player.boost + .06); G.player.refuel(20); const n = K.taken - 1; G.audio.play('climb-note', { gain: .75, rate: Math.pow(2, (PENTA[n % 5] + 12 * (Math.floor(n / 5) % 2)) / 12) }); G.events.emit('climb-note', { n: K.taken, s: r.s }); G.fx.burst?.(r.p, tint(r.c), calm() ? 8 : 22, 9, { size: .07, life: 1.1 }); if (!calm()) G.gfx.shock(r.p, 12, .018, .45); }
  // The morning comes down to meet you; and every passage has something in its air of the hollow it leads to
  function sky(h) {
    const v = air?.airV; if (!v) return; const a = h < .55 ? NIGHT : ROSE, b = h < .55 ? ROSE : MORN, k = h < .55 ? h / .55 : (h - .55) / .45, q = slices.find(q => q.s1 > K.s) || slices[10], g = q.glow, m = Math.max(g.r, g.g, g.b, .01), f = Math.max(lerp(a[0], b[0], k), lerp(a[2], b[2], k)), n = Math.max(lerp(a[4], b[4], k), lerp(a[6], b[6], k)), mix = q.n > 9 ? 0 : .62; lead.copy(g).multiplyScalar(1 / m);
    GG[0] = lead.r; GG[1] = lead.g; GG[2] = lead.b; for (let i = 0; i < 3; i++) { v[i] = lerp(lerp(a[i], b[i], k), GG[i] * GG[i] * f, mix); v[4 + i] = lerp(lerp(a[4 + i], b[4 + i], k), GG[i] * n, mix); } v[3] = lerp(a[3], b[3], k); v[10] = lerp(a[7], b[7], k); lead.lerp(GOLD, .30);
  }
  // The rock of a passage is the rock of the hollow it leads to: only the first keeps the quilting of the bell. One row of the table of rooms is rewritten, while the way behind and the way ahead are both out of sight
  let walls = null, wallFrom = null, wallTo = null, wallN = -1, wallK = 1;
  function dress(dt) {
    const t = gfx.terrainMaterial.uniforms.tRooms.value, d = t?.image?.data; if (!d || !air) return; const q = slices.findIndex(q => K.s < (q.s0 + q.s1) / 2), n = clamp(q < 0 ? 10 : q, 1, 10), o = air.i * 32;
    if (n !== wallN) { const first = wallN < 0; wallN = n; wallFrom = d.slice(o, o + 32); const h = G.hollows.find(h => h.id === slices[n].of), l = lookOf({ look: n > 1 ? h.tunnel?.look : null }, n > 1 ? h.palette : level.palette); if (n > 1) { wallTo = new Float32Array([...l.rockA, 0, ...l.rockB, 0, ...l.rockC, 0, ...l.cut, l.vein, ...l.cover, ...l.glow, 0, ...l.glow2, l.band, 0, l.glint, l.wet, l.bands]); l.mats.forEach((m, i) => { wallTo[i * 4 + 3] = Math.max(0, MATS.indexOf(m)); }); } else { wallTo = walls ||= wallFrom.slice(); } wallK = first ? .999 : 0; }
    if (wallK >= 1) return; wallK = Math.min(1, wallK + dt / .8); for (let i = 0; i < 32; i++) d[o + i] = i === 3 || i === 7 || i === 11 ? (wallK > .5 ? wallTo : wallFrom)[i] : lerp(wallFrom[i], wallTo[i], wallK); t.needsUpdate = true;
  }
  function lift(dt) {
    const P = G.player, W = G.want || {}, hands = Math.abs(W.x || 0) + Math.abs(W.y || 0) + Math.abs(W.z || 0) > .08, look = Math.abs(W.yaw || 0) + Math.abs(W.pitch || 0) > .0006; idle = hands || look ? 0 : idle + dt; const drift = smooth(1.2, 3, idle), pass = 1 - room;
    way.at(K.s, A); way.dir(K.s, T); L.subVectors(P.pos, A); const back = P.vel.dot(T) < -6 && hands; L.addScaledVector(T, -L.dot(T)); const far = L.length();
    // full thrust is worth 31 metres a second by itself; the wind adds to it in the passages, and lets you look round in the rooms
    let push = back ? 0 : lerp(3 + 11 * K.gust, 1 + 5 * K.gust, room) + drift * lerp(20, 15, room) + (hands ? 0 : lerp(6, 3.5, room)) + (back ? 0 : 12 * smooth(way.len - 130, way.len - 50, K.s)); if (K.s < 60) push = Math.max(push, 11 * smooth(0, 2.5, G.time) + (hands ? 2 : 6)); P.vel.addScaledVector(T, push * 2.35 * dt); P.slow = lerp(1, .58, room * smooth(40, 80, K.s));
    // and it keeps you off the walls: gently in the open, firmly where it is narrow
    const slack = lerp(3.6, 13, room); if (far > slack) P.vel.addScaledVector(L, -Math.min(9, (far - slack)) / far * lerp(6, 1.6, room) * (1 + drift) * dt); if (drift > 0) P.vel.addScaledVector(L, -.9 * drift * dt);
    if (drift > .01 && !G.demo) { way.dir(K.s + 16, C); const q = slices.find(q => q.n < 10 && K.s > q.s0 - 12 && K.s < q.s1), at = q && GAZE[q.of]; if (at) { A.set(q.c.x + at[0], q.c.y + at[1], q.c.z + at[2]).sub(P.pos); const d = A.length(); C.lerp(A.multiplyScalar(1 / Math.max(d, 1)), (at[3] || .66) * smooth(q.s0 - 12, q.s0 + 14, K.s) * smooth(q.s1 - 8, q.s1 - 34, K.s) * smooth(5, 12, d)).normalize(); }
      if (Math.abs(C.y) < .97) { M.lookAt(ZERO, C, UP); Q.setFromRotationMatrix(M); P.quat.slerp(Q, 1 - Math.exp(-(at ? 1.5 : .9) * drift * dt)); P.axes(); } }
  }
  function leave() { // out of the ground, into the light
    if (K.out) return; K.out = 1; outT = 0; G.events.emit('climb-out', {}); G.audio.play('climb-out', {}); gfx.post.fadeColor.copy(calm() ? SOFT : WHITE); lights.U.uTop.value = 0;
  }
  function done() {
    K.out = 2; const P = G.save.progress; if (!G.demo) { P.climbed = 1; ((P.rooms ||= {}).firstbell ||= {}).exit = 1; /* the climb comes out where the Morning is */ if (G.run.result) P.finished = true; G.save.write(); } G.events.emit('climb-done', { taken: K.taken, rings: rings.length }); const was = G.state; if (G.finale?.begin) try { Promise.resolve(G.finale.begin()).catch(e => { console.error('finale', e); ending(); }); } catch (e) { console.error('finale', e); } if (G.state === was) ending();
  }
  const ending = () => { G.setState('complete'); if (G.finale) G.menu.open('ending'); else G.events.emit('level-done', G.run.result || {}); };
  K.update = dt => {
    if (!K.active || !level) return; const P = G.player, U = lights.U, post = gfx.post; if (!seen) { seen = 1; const S = level.spec; G.hud.card?.(S.sub, S.name, S.line); const x = G.props.set?.exit || null; if (x) { x.unit.hide = x.base.hide = true; } }
    if (K.out) { outT += G.rawDt; const k = clamp(outT / 1.25); post.fade = Math.min(1, k * k * (3 - 2 * k) + (K.out === 1 ? G.rawDt * .9 : 0)); post.exposure = 1 + (calm() ? .1 : .7) * k; U.uTop.value = k; U.uNow.value = G.time; if (K.out === 1) { P.vel.y += 40 * dt; if (outT > 1.5) done(); } return; }
    P.god = true; const s = near = way.find(P.pos, near); /* lost it altogether: somebody has burned a way of their own through the rock */ if (P.pos.distanceTo(way.at(s, A)) > 70) near = way.find(P.pos); K.s = near; const i = slices.findIndex(q => K.s > q.s0 - 2 && K.s < q.s1 + 2), h = K.s / way.len; room = damp(room, i >= 0 && i < 10 ? 1 : 0, 1.8, dt); /* the last chamber is no room to linger in: the wind takes hold there */ K.gust = damp(K.gust, 0, .22, dt); K.song = Math.max(K.voices * .07, K.song - dt * .004);
    for (const q of slices) if (!q.sung && K.s > q.s0 + (q.n ? 5 : 0)) enter(q);
    for (let j = 0; j < rings.length; j++) { const r = rings[j]; if (r.hit || Math.abs(r.s - K.s) > 14) continue; A.subVectors(P.pos, r.p); const d = A.dot(r.t); if (d > -1.5 && d < 5 && A.addScaledVector(r.t, -d).length() < 6.1) takeRing(r, j); }
    if (dt > 0) lift(dt); U.uS.value = damp(U.uS.value, K.s, 7, dt); U.uNow.value = G.time; U.uGust.value = damp(U.uGust.value, clamp(K.gust * .8 + P.speed / 120), 3, dt); U.uSong.value = damp(U.uSong.value, K.song, 1.5, dt); U.uWide.value = room; way.at(K.s, A); O.subVectors(P.pos, A); U.uOff.value.lerp(O, 1 - Math.exp(-5 * dt)); U.uCalm.value = calm() ? .25 : 1;
    singers.update(dt); const said = echoes.update(dt, K.s, P.pos); if (said) { G.audio.play('climb-echo', { pos: said.pos, gain: .9, rate: 1 }); G.fx.ring?.(said.pos, UP, tint(said.c), 5, .8); } for (const o of echoes.list) if (o.mesh.visible && o.at - K.s < 60) gfx.addLight(o.pos, o.c, 60 * o.k, 16, false); for (const o of echoes.list) if (o.left) { o.left = false; K.freed += lights.join(o.pos, 2, o.c, G.time, rnd); G.fx.burst?.(o.pos, tint(o.c), 26, 6, { size: .07, life: 1.6, grav: -.1 }); }
    // a hollow that has begun to sing is lit up by it, with the beat, for as long as you are in it
    for (const q of slices) if (q.sung && q.n < 10 && Math.abs(K.s - (q.s0 + q.s1) / 2) < 150) { q.age = (q.age || 0) + dt; const k = smooth(0, 1.4, q.age) * (.45 + .55 * Math.exp(-q.age * .22)); A.set(q.c.x, q.c.y + q.rad[1] * .25, q.c.z); gfx.addLight(A, tint(q.glow), k * (calm() ? 150 : 190 + 110 * gfx.U.uBeat.value), Math.max(...q.rad) * 1.5, false); }
    // what they carry between them lights the way ahead
    if (lights.joined) { const n = lights.joined / lights.max; way.at(K.s + 15, A).addScaledVector(U.uOff.value, .5); gfx.addLight(A, GOLD, (30 + 240 * n) * (.8 + .3 * K.song), 34 + 14 * n, false); way.at(K.s + 44, A); gfx.addLight(A, lead, 70 + 260 * n, 42, false); }
    dress(dt); sky(smooth(.02, .97, h)); post.exposure = lerp(1, 1.10, h); post.bloom = .09 + .02 * K.gust; const D = G.director; way.line(Math.min(way.len - 1, K.s + 58), T); T.y += Math.max(0, K.s + 59 - way.len); (D.objective.pos ||= V()).copy(T); D.objective.text = h > .955 ? 'Out, into the morning' : K.taken < 1 ? 'Fly up through the rings of light' : 'Follow the lights up';
    G.audio.music?.('climb', { level: 'climb', intensity: clamp(.25 + .45 * h + .3 * K.gust) }); wind ||= G.audio.loop?.('climb-wind', { gain: 0 }); wind?.set?.({ gain: clamp(P.speed / 60) * (.35 + .5 * K.gust) });
    if (told === 0 && G.time > 2.2) { told = 1; G.events.emit('toast', { text: 'Nothing here will hurt you now', sub: 'A wind is going up. Fly through the rings and it carries you faster.', tone: 'good', time: 6.5 }); } if (told === 1 && h > .5) { told = 2; G.finale?.prepare?.()?.catch?.(e => console.warn('finale prepare', e)); }
    if (K.s > way.len - 22) leave();
  };
  K.reset = () => { if (level) G.player.god = false; drop(); K.active = false; level = way = air = null; rings = []; slices = []; lights.reset(); singers.reset(); echoes.reset(); wind?.stop?.(.6); wind = null; };
  G.events.on('state', ({ state }) => { if (state === 'loading' && G.mode === 'climb') veil.show(); else veil.hide(); }); G.events.on('level-start', ({ mode }) => { if (mode === 'climb' && K.active) { K.settle(); gfx.cut(); gfx.post.fadeColor.copy(calm() ? SOFT : WHITE); gfx.post.fade = 1; } });
  for (const [k, get] of Object.entries({ way: () => way, rings: () => rings, slices: () => slices })) Object.defineProperty(K, k, { get });
  Object.assign(K, { lights, singers, echoes, veil, leave,
    // Any place on the way, for tests and pictures: metres along it
    seek(s) { const P = G.player; near = K.s = clamp(s, 0, way.len - 1); for (const q of slices) if (!q.sung && s > q.s0 + 5) { q.sung = true; if (q.n < 10) { K.voices++; if (q.chime) q.chime.state = 'singing'; K.freed += lights.join(q.c, Math.round((lights.max / 10) * (.55 + .09 * q.n)), q.glow, G.time - 6, rnd); } } way.at(s, A); way.dir(s + 3, C); P.place(A, C); lights.U.uS.value = s; U0(); } });
  const U0 = () => { lights.U.uNow.value = G.time; };
  return K;
}
