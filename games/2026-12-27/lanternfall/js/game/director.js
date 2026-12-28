// The run of a hollow: wake three chimes, pass the gate, face the warden, then race the light back up to the sky.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, rng, damp } from '../core/noise.js';
import { SITES } from './sites/index.js';
const V = new THREE.Vector3(), A = new THREE.Vector3(), WHITE = new THREE.Color(1, .9, .72);
// What each hollow sends, by [type, weight, from-threat]
const CAST = {
  geode: [['mote', 4], ['cantor', 3], ['shrike', 1.2], ['burr', 1], ['mirror', .5]],
  nave: [['mote', 2.6], ['cantor', 2.6], ['thurible', 1.8], ['shrike', 1.2], ['gong', 1.6], ['chorister', 1.4], ['stalk', 1], ['weaver', .6]],
  kiln: [['lithic', 2], ['shrike', 1.6], ['thurible', 1.4], ['mote', 1.6], ['toller', 1.6], ['burr', 1.6], ['reliquary', .9], ['tick', 1.2]],
  rime: [['mirror', 2], ['weaver', 1.8], ['shrike', 1.8], ['chorister', 1.2], ['stalk', 1.4], ['canticle', 1], ['tick', 1.2], ['mote', 1.4]],
  heart: [['hush', 2], ['shrike', 1.4], ['mirror', 1.2], ['lithic', 1], ['gong', 1.2], ['toller', 1], ['canticle', 1.2], ['reliquary', 1], ['twin', .9], ['mote', 1.8], ['chorister', .9]]
};
const HARSH = new Set(['shrike', 'hush', 'twin', 'canticle', 'reliquary', 'lithic', 'fulgur', 'gong', 'toller', 'mirror']);
const COST = { mote: .5, cantor: 2, shrike: 2.2, thurible: 2.4, lithic: 3.4, mirror: 3, weaver: 3, hush: 3.6, gong: 3.2, chorister: 2.6, reliquary: 4, tick: 1.1, burr: 1.6, toller: 3.2, stalk: 2, canticle: 5, twin: 4.5, winder: 2.4, sower: 2.6, fulgur: 3.6, watcher: 2.2, pendle: 3 };
// Relics lie in the caches; a chime that sings may give one too (voices: by order of singing)
const GIFTS = { geode: ['prism', 'nova'], nave: ['arc', 'singularity'], kiln: ['auger', 'kindle'], rime: ['halo', 'stillwater'], heart: ['chorus', 'well-core'] };
const VOICES = { geode: [null, null, 'tether'], nave: [null, 'tidebow', 'vesper'], kiln: [null, 'seedstone'] };
const LINES = {
  start: ['Three chimes sleep in this hollow. Wake them all.', 'Lantern lit'], waking: ['The choir has heard it. Hold until the note settles.', 'The chime is waking'], sing: ['One more voice in the dark.', 'The chime sings'], gate: ['The gate knows the chord. It is letting you in.', 'The gate is open'], fall: ['Everything they held up is coming down. Back to the sky!', 'The hollow is falling'], vault: ['Its vault stands open, if you dare the seconds.', '']
};
import { bound } from '../ui/dom.js';
export function createDirector(G) {
  const D = { phase: 'done', chimes: [], score: 0, combo: 1, comboT: 0, objective: { text: '', pos: null }, fallTime: 0, fallMax: 0, stats: null, wave: null, tide: 0, checkpoint: null, lives: Infinity };
  let r = rng(1), level = null, patrolT = 0, hintT = 0, entered = false, fallPath = [], fallLen = [], deadT = 0, rockT = 0, doneT = 0, gate = 0, vault = 0, threat = 1, tideAt = .35;
  const giftsOf = h => [...(h.gifts || GIFTS[h.id] || []), ...(h.voices || VOICES[h.id] || [])].filter(g => g && g !== 'well-core' && !g.startsWith('temper:')); // second natures are the pilot's own finds: nobody is handed one
  const held = g => g.startsWith('temper:') && G.tempers.has(g.slice(7)), gift = g => g.includes(':') ? g : 'weapon:' + g;
  const say = (k, tone) => { const [sub, text] = LINES[k]; G.events.emit('toast', { text, sub, tone }); G.audio.say?.(k); };
  const vec = a => new THREE.Vector3(...a);
  const diff = () => G.save.settings.difficulty ?? 1;
  // The first flight of the first hollow teaches the controls, one short line at a time
  let lesson = -1, lessonT = 0, wayT = 0; const newcomer = () => G.mode === 'campaign' && !(G.run.index || 0);
  const flame = () => Math.round(G.powers.COMET_COST * G.mods.get('comet')), LESSONS = [
    () => dev(k => [`${k('forward')} ${k('left')} ${k('back')} ${k('right')} to fly`, 'The mouse turns the ship. Follow the gold mark to a chime.'], ['Left stick to fly', 'Right stick turns the ship. Follow the gold mark to a chime.'], ['Left thumb to fly', 'Right thumb turns the ship. Follow the gold mark to a chime.']),
    () => dev(k => [`${k('fire')} to fire`, `Light is your ammunition. ${k('alt')} fires a heavy weapon.`], ['Right trigger to fire', 'Light is your ammunition. Left trigger fires a heavy weapon.'], ['The ring button fires', 'Light is your ammunition. Drag on it to aim as you fire.']),
    () => { if (G.save.progress.seen.slip) return null; G.save.progress.seen.slip = 1; return ['Slip through what they throw', `${G.slip.hint()} Nothing can touch you while you slide.`]; },
    () => dev(k => [`Lost? ${k('guide')} shows the way`, `${k('map')} opens the map.`], ['Lost? Left on the D-pad shows the way', 'Back opens the map.'], ['Lost? The path button shows the way', 'The map is at the top right.']),
    () => dev(k => [`${k('up')} and ${k('down')} to rise and sink`, `${k('boost')} to boost.`], ['A and B to rise and sink', 'Click the left stick to boost.'], ['The arrows rise and sink', 'Push the stick past its ring to boost.']),
    () => dev(k => [`${k('comet')} burns straight through rock`, `Comet costs ${flame()} light. No wall down here is final.`], ['Click the left stick twice for Comet', `It burns straight through rock, for ${flame()} light.`], ['The comet button burns through rock', `It costs ${flame()} light. No wall down here is final.`])
  ];
  const dev = (keys, pad, touch) => G.input.touch.active ? touch : G.input.device === 'pad' ? pad : keys(a => bound(G.save.settings, a));
  function teach(dt) { if (lesson < 0 || D.phase !== 'chimes' || (lessonT -= dt) > 0) return; const said = LESSONS[lesson](); if (said) G.events.emit('toast', { text: said[0], sub: said[1], tone: 'info', time: 5.5 }); lessonT = said ? 9 : 0; if (++lesson >= LESSONS.length) lesson = -1; }
  // Spends a threat budget on a mixed group round a point
  // soft: near the way in of the late hollows only the plainer voices stand, so nobody is met by lances and hushes in the first minute (hard keeps them). The share deals the whole hollow anew: at .8 the rooms after the first came out harsher in VIII
  const late = () => G.mode === 'campaign' && (G.run.index || 0) >= 7 && diff() < 2;
  D.muster = (at, spread, budget, awake, soft) => {
    let cast = (level.spec.cast || CAST[level.id] || CAST.geode).filter(c => G.enemies.types?.includes(c[0])); if (soft) { const s = cast.filter(c => !HARSH.has(c[0])); if (s.length) { cast = s; budget *= .9; } } const got = [], full = awake ? 48 : 38; let guard = 0; const cost = { ...COST, ...(G.enemies.cost || {}) };
    // Late hollows are full of sleepers from the start: a waking chime may go over the limit, or nobody would come
    while (budget > .4 && guard++ < 40 && (G.enemies.list?.length || 0) < full) {
      const pool = cast.filter(c => (cost[c[0]] || 2) <= budget + .3); if (!pool.length) break; let t = r() * pool.reduce((s, c) => s + c[1], 0), type = pool[0][0]; for (const c of pool) if ((t -= c[1]) <= 0) { type = c[0]; break; }
      const n = type === 'mote' ? Math.min(7, Math.max(3, Math.floor(budget / cost.mote))) : 1, c = G.world.freeSpot(at, spread, type === 'lithic' ? 2 : 4.5, r); const elite = type !== 'mote' && threat > 2.2 && r() < .08 + threat * .02;
      if (awake && c.distanceTo(G.player.pos) < 16) continue; for (let i = 0; i < n; i++) { V.set(r() - .5, r() - .5, r() - .5).multiplyScalar(n > 1 ? 7 : 0).add(c); if (G.world.sd(V.x, V.y, V.z) < 1.2) V.copy(c); const e = G.enemies.spawn?.(type, V.clone(), { awake, elite, home: at.clone() }); if (e) got.push(e); } budget -= (cost[type] || 2) * n * (elite ? 2 : 1);
    } return got;
  };
  D.load = l => {
    if (l.spec.slices) { quiet(l); return; } level = l; r = rng((l.seed ^ 0x51a7) >>> 0); const idx = G.mode === 'fathoms' ? 1 + (G.run.depth || 0) * .75 : (G.run.index || 0); threat = (1 + idx * .5) * [.75, 1, 1.3][diff()]; D.threat = threat;
    D.phase = 'chimes'; D.chimes = l.chimes.map(c => ({ state: 'asleep', charge: 0, pos: vec(c.pos), r: c.r, node: c.node, wave: [], t: 0 })); D.focus = null; if (!(G.mode === 'fathoms' && G.run.carry)) { D.score = 0; } else D.score = G.run.carry.score; D.combo = 1; D.comboT = 0; D.fallTime = 0; entered = false; gate = 0; vault = 0; patrolT = newcomer() ? 75 : 26; lesson = !G.demo && newcomer() && !G.save.progress.best.geode ? 0 : -1; lessonT = 6; hintT = 1.5; deadT = 0; doneT = 0; D.tide = 0; D.lives = G.mode === 'fathoms' ? (G.run.carry?.lives ?? 3) : Infinity;
    D.stats = { time: 0, kills: 0, wisps: 0, wispsMax: 0, deaths: 0, shots: 0, hits: 0, carved: 0, best: 1, grazes: 0, alts: 0, lost: 0, shards: 0 }; D.checkpoint = { pos: vec(l.start.pos), dir: vec(l.start.dir) };
    // sleepers and wanderers already in the rooms
    for (const n of l.nodeList) { if (['start', 'warden', 'exit'].includes(n.role)) continue; const near = Math.hypot(n.pos[0] - l.start.pos[0], n.pos[1] - l.start.pos[1], n.pos[2] - l.start.pos[2]) < 88; if (near && newcomer()) continue; D.muster(vec(n.pos), n.r * .6, (n.role === 'cache' ? 1.6 : near ? 1.6 : 1.6 + n.r * .055) * threat, false, near && late()); }
    // relics and lost lights
    const gifts = l.spec.gifts || GIFTS[l.id] || [], own = new Set(G.save.progress.arms || []); l.caches.forEach((c, i) => { const g = gifts[i] || 'well-core', p = vec(c.pos); if (g === 'well-core' || own.has(g) || held(g) || G.mode === 'fathoms') G.pickups.drop?.('well-core', p); else G.pickups.drop?.(gift(g), p); wisp(c, 1); }); l.wells.forEach(w => wisp(w, 1)); const v = last() ? null : l.vault; if (v) { wisp(v, 2); }
    for (const c of l.chimes) if (r() < .7) wisp(c, 1); for (const id of own) G.weapons.unlock?.(id, true); if (G.mode === 'campaign') for (let i = 0; i < (G.run.index || 0); i++) for (const g of giftsOf(G.hollows[i])) G.weapons.unlock?.(g, true);
    { const pocket = G.mods.get('ammo'); if (pocket > 1) for (const w of G.weapons.alts) if (w.unlocked && w.id !== 'lamp') w.ammo = Math.max(w.ammo, Math.round(w.start * pocket)); } hoards = l.caches.map(c => ({ p: vec(c.pos), n: 3, near: 45 })); if (v) hoards.push({ p: vec(v.pos), n: 6, near: 70 });
    if (G.run.carry) { G.player.hull = Math.min(G.player.hullMax, G.run.carry.hull + 35); }
    troubles();
  };
  // The last hollow of all does not fall. She has sung, nothing is angry any more, and the light that is left lifts the ship out: see climb.js. (The autopilot of the title screen keeps that to itself.)
  const last = () => G.mode === 'campaign' && (G.run.index || 0) === G.hollows.length - 1, rises = () => last() && (!G.demo || !!G.run.climb); let sung = 0;
  function sang(pos) { D.phase = 'sung'; sung = 4.2; D.fallTime = 40; D.addScore(8000, pos, 'Warden'); if (!G.demo) { G.save.progress.runs++; keep(); G.save.write(); } D.objective.pos = null; D.objective.text = 'Listen'; G.enemies.clear?.(); G.weapons.clearShots?.(); G.player.invuln = Math.max(G.player.invuln, sung + 1); G.player.heal(200); G.player.refuel(100); G.gfx.wave(pos ? pos.clone() : vec(level.warden.pos), WHITE, { speed: 40, life: 6, strength: 2.6, wide: 12 }); }
  // The climb: nobody to fight, nothing to wake, nothing to lose
  function quiet(l) { level = l; hoards = []; r = rng(l.seed); D.phase = 'climb'; D.chimes = []; D.focus = null; D.score = G.run.result?.score || 0; D.combo = 1; D.comboT = D.fallTime = doneT = deadT = 0; hintT = 0; lesson = -1; D.tide = 0; D.lives = Infinity; D.stats = { time: 0, kills: 0, wisps: 0, wispsMax: 0, deaths: 0, shots: 0, hits: 0, carved: 0, best: 1, grazes: 0, alts: 0, lost: 0, shards: 0 }; D.checkpoint = { pos: vec(l.start.pos), dir: vec(l.start.dir) }; }
  // Each chime's own trouble (sites/): made once the rooms are full, so it can find a quiet corner
  const troubles = () => { const kinds = G.run.sites || level.chimes.map(c => c.kind); D.chimes.forEach((c, i) => { c.kind = SITES[kinds[i]] ? kinds[i] : 'chime'; c.site = SITES[c.kind](G, D, c, i, { level, rnd: r, threat }); }); };
  // Shards: what the bench is paid in. A hollow holds about thirty: some in the caches and the vault, the rest in the choir itself.
  // The ones lying in wait are only set out as the ship comes near, because a loose shard goes dark after a while.
  let hoards = [], far = null, fed = 0; const spill = (p, n, v = 9) => { for (let i = 0; i < n; i++) { const q = G.pickups.drop?.('shard', p.clone(), new THREE.Vector3(Math.random() - .5, Math.random() - .3, Math.random() - .5).multiplyScalar(v * 2)); if (q) q.d = far ||= Object.assign({}, q.d, { m: 20 }); } }; // they feel the lantern from further off than other things do
  const showHoards = () => { for (let i = hoards.length - 1; i >= 0; i--) if (hoards[i].p.distanceTo(G.player.pos) < hoards[i].near) { spill(hoards[i].p, hoards[i].n, 6); hoards.splice(i, 1); } };
  const worth = (e, small) => { const thin = (G.mode === 'fathoms' ? .5 : 1) * (fed > 22 ? .35 : 1); if (e.enemy?.elite) return Math.ceil(4 * thin); // a crowded hollow is not a richer one
    const c = G.enemies.cost?.[e.type] ?? COST[e.type] ?? 2, k = (small ? .08 : Math.min(1.7, c * .32)) * thin; return Math.floor(k) + (Math.random() < k % 1 ? 1 : 0); };
  // Somewhere near the middle of a room, but never inside the chime that hangs there
  const beside = (p, spread, room) => { let q = null; for (let n = 0; n < 12; n++) { q = G.world.freeSpot(p, spread, room, r); if (q.distanceTo(p) > 5.5) return q; } return q; };
  const wisp = (at, n) => { for (let i = 0; i < n; i++) { G.pickups.drop?.('wisp', beside(vec(at.pos), at.r * .55, 3)); D.stats.wispsMax++; } };
  D.reset = () => { hoards = []; fed = 0; for (const c of D.chimes) c.site?.dispose?.(); D.chimes = []; D.focus = D.called = null; blooms = []; G.gfx.U.uTide.value.w = -1; D.phase = 'done'; D.objective.pos = null; D.wave = null; fallPath = []; G.gfx.post.exposure = 1; G.gfx.post.bloom = .09; };
  D.addScore = (n, pos, label) => { const v = Math.round(n * D.combo * G.mods.get('score')); D.score += v; G.events.emit('score', { n: v, pos, label }); };
  const chain = () => { const was = Math.floor(D.combo); D.comboT = 4.5; D.combo = Math.min(8, D.combo + .25); if (Math.floor(D.combo) > was) G.audio.play('combo-up', { gain: .6, rate: Math.pow(2, (Math.floor(D.combo) - 2) / 12) }); D.stats.best = Math.max(D.stats.best, D.combo); };
  G.events.on('enemy-dead', e => { if (!D.stats || D.phase === 'done') return; D.stats.kills++; if (!G.demo) G.save.progress.kills++; D.addScore(e.score || 100, e.pos, e.type); chain(); if (e.score > 0) { const n = worth(e, e.type === 'mote' || e.enemy?.T?.small); if (n) { fed += n; spill(e.pos, n); } } });
  G.events.on('pickup', e => { if (e.kind === 'wisp') { D.stats.wisps++; D.addScore(500, G.player.pos, 'Lost light'); } else if (e.kind === 'shard') { D.addScore(100, G.player.pos); if (D.stats) D.stats.shards += G.mods.bank(1); G.audio.play('shard', { gain: .7, rate: .95 + Math.random() * .25 }); } });
  G.events.on('unlock', e => { if (G.mode === 'campaign' && !G.demo) { const a = new Set(G.save.progress.arms || []); a.add(e.id); G.save.progress.arms = [...a]; G.save.write(); } });
  G.events.on('player-hit', () => { D.combo = Math.max(1, D.combo - .5); });
  G.events.on('carve', e => { if (D.stats) D.stats.carved += e.op.r ** 3 * 4; });
  G.events.on('chime-hit', ({ i, amount }) => { const c = D.chimes[i]; if (c && c.state !== 'singing' && D.phase === 'chimes') c.site?.hit?.(amount); });
  // For the sites. wake: the chime has heard, and so has everything else. budget scales what comes to stop it
  D.wake = (c, i, { budget = 1, line = 'waking' } = {}) => {
    if (c.state !== 'asleep') return; c.charge = 1; c.state = 'waking'; c.t = 0; G.props.setChime?.(i, { charge: 1, state: 'waking' }); G.events.emit('chime-waking', { i }); if (line) say(line, 'warn'); G.gfx.shock(c.pos, 60, .06, 1.2); G.gfx.wave(c.pos, new THREE.Color(1, .35, .2), { speed: 55, life: 2.6, strength: 1.2 }); G.player.shake(.35); c.wave = budget > 0 ? D.muster(c.pos, c.r * .75, (4.2 + D.chimes.filter(q => q.state === 'singing').length * 1.6) * threat * budget, true, late() && !D.chimes.some(q => q.state === 'singing')) : []; c.second = false;
  };
  // Call each frame while waking: sings once the wave is beaten (or has been outlasted)
  D.outlast = (c, i) => { const live = c.wave.filter(e => e.alive !== false && !e.dead); if (!c.second && c.t > 9 && threat > 1.3 && live.length < 3) { c.second = true; c.wave.push(...D.muster(c.pos, c.r * .8, 2.6 * threat, true, late() && !D.chimes.some(q => q.state === 'singing'))); } else if ((!live.length && c.t > 3) || c.t > 50) sing(c, i); };
  D.sing = i => { const c = D.chimes[i]; if (c && c.state !== 'singing') sing(c, i); };
  // The cave blooms: spires of real crystal climb out of the walls as the note reaches them. They keep clear of the ways through.
  let blooms = [];
  function bloom(from, n) {
    const O = new THREE.Vector3(), H = new THREE.Vector3(), N = new THREE.Vector3(), T2 = new THREE.Vector3(), Q = new THREE.Vector3(); const open = (a, b, rad) => { for (let k = 0; k <= 4; k++) { Q.lerpVectors(a, b, k / 4); for (const e of level.edges) for (let j = 0; j < e.pts.length; j++) { const p = e.pts[j]; if (Math.hypot(Q.x - p[0], Q.y - p[1], Q.z - p[2]) < rad + 6.5) return false; } for (const w of [...level.wells, ...level.caches]) if (Math.hypot(Q.x - w.pos[0], Q.y - w.pos[1], Q.z - w.pos[2]) < (w.r || 6) + 3) return false; for (const c of D.chimes) if (Q.distanceTo(c.pos) < 13) return false; if (D.checkpoint && Q.distanceTo(D.checkpoint.pos) < 10) return false; } return true; };
    for (let tries = 0, got = 0; tries < n * 5 && got < n; tries++) { O.set(r() - .5, (r() - .5) * 1.2, r() - .5).normalize(); const d = G.world.raycast(from, O, 85); if (d < 9) continue; H.copy(from).addScaledVector(O, d); G.world.normal(H, N); N.x += (r() - .5) * .9; N.y += (r() - .5) * .9; N.z += (r() - .5) * .9; N.normalize(); const len = 8 + r() * r() * 20, rad = 1.9 + len * .075, a = H.clone().addScaledVector(N, -2.5), b = T2.copy(H).addScaledVector(N, len).clone(); if (G.world.sd(b.x, b.y, b.z) < 2.5 || !open(H, b, rad)) continue; blooms.push({ t: d / 42 + r() * .2, a, b, r: rad, k: 0 }); got++; }
  }
  function growBlooms(dt) { let n = 0; for (let i = blooms.length - 1; i >= 0; i--) { const q = blooms[i]; q.t -= dt; if (q.t > 0 || n > 1) continue; n++; q.k++; const f = [.38, .72, 1][q.k - 1], tip = V.copy(q.a).lerp(q.b, f).clone(); if (tip.distanceTo(G.player.pos) < q.r + 7) { blooms.splice(i, 1); continue; } G.world.spire(q.a, tip, q.r * (.55 + .45 * f)); q.t = .07; const g = i % 2 ? level.palette.glow2 : level.palette.glow, c = new THREE.Color(...g); G.fx.burst?.(tip, c, 7, 9, { life: 1 }); if (q.k === 1 && tip.distanceTo(G.player.pos) < 70) G.audio.play?.('chime-hit', { pos: tip, gain: .35, rate: 1.2 + r() * .9 }); if (q.k === 3) { G.gfx.addGlow?.(tip, c, .25); blooms.splice(i, 1); } } }
  function sing(c, i) {
    c.state = 'singing'; G.props.setChime?.(i, { charge: 1, state: 'singing' }); const left = D.chimes.filter(q => q.state !== 'singing').length; G.events.emit('chime-singing', { i, left }); D.addScore(1500, c.pos, 'Chime'); spill(c.pos.clone().lerp(G.player.pos, .4), 3, 7); say('sing', 'good'); G.player.refuel(100); G.player.heal(30); G.gfx.shock(c.pos, 90, .08, 1.8); { const P = level.palette, a = new THREE.Color(...(i % 2 ? P.glow2 : P.glow)); G.gfx.wave(c.pos, a, { speed: 42, life: 6.5, strength: 2.6, wide: 6 }); G.gfx.wave(c.pos, WHITE, { speed: 30, life: 6, strength: .5, wide: 3 }); } G.fx.ring?.(c.pos, new THREE.Vector3(0, 1, 0), new THREE.Color(...level.palette.glow), 50, 1.6); D.checkpoint = { pos: beside(c.pos, c.r * .5, 4).clone(), dir: null }; bloom(c.pos, 34);
    if (G.mode === 'campaign') { const g = (level.spec.voices || VOICES[level.id] || [])[2 - left]; if (g && !(G.save.progress.arms || []).includes(g) && !held(g) && !G.weapons.has?.(g)) G.pickups.drop?.(gift(g), beside(c.pos, Math.max(8, c.r * .3), 4)); }
    if (!left) { D.phase = 'gate'; G.events.emit('gate-open', {}); setTimeout(() => { if (D.phase === 'gate') say('gate', 'good'); }, 2600); }
  }
  G.events.on('warden-dead', ({ pos } = {}) => { if (pos) spill(pos.clone().lerp(G.player.pos, .35), 5, 9);
    if (D.phase !== 'warden') return; if (last()) { sang(pos); return; } D.phase = 'fall'; D.addScore(8000, pos, 'Warden'); if (!G.demo) G.save.progress.runs++; const from = pos ? pos.clone() : vec(level.warden.pos); fallPath = G.world.route(from, vec(level.exit.pos), e => e.kind !== 'exit'); fallLen = [0]; for (let i = 1; i < fallPath.length; i++) fallLen[i] = fallLen[i - 1] + fallPath[i].distanceTo(fallPath[i - 1]); const L = fallLen[fallLen.length - 1];
    D.fallMax = D.fallTime = Math.round(14 + L / [13, 16, 19][diff()] / G.pace.cruise); tideAt = .7 - .35 * G.pace.cruise; /* a slower ship has longer, and the light sets out later */ D.tide = -60; wayT = .1; collapse(L); G.props.setExit?.(true); G.enemies.clear?.(); G.weapons.clearShots?.(); G.player.heal(60); G.player.refuel(100); G.events.emit('fall-start', { time: D.fallTime }); say('fall', 'danger'); G.gfx.wave(from, WHITE, { speed: 70, life: 4.5, strength: 3.2, wide: 9 }); D.checkpoint = { pos: from.clone(), dir: null, fall: true }; for (const q of [.12, .3, .48, .66, .84]) hoards.push({ p: pointAt(L * q).clone(), n: 1, near: 60 }); setTimeout(() => { if (D.phase === 'fall') say('vault'); }, 3500);
  });
  G.events.on('player-dead', () => { if (D.phase !== 'done') { deadT = 2.6; G.slowmo = 1.2; D.stats.deaths++; if (G.mode === 'fathoms' && !G.demo && D.lives <= 0) { const P = G.save.progress; P.fathomScore = Math.max(P.fathomScore, D.score); G.save.write(); } } });
  D.canRetry = () => D.lives > 0 && !!D.checkpoint;
  D.retry = () => {
    if (!D.canRetry()) return false; D.lives--; D.score = Math.round(D.score * .9); D.combo = 1; const c = D.checkpoint, p = G.player; p.reset(); G.weapons.clearShots?.(); if (D.phase === 'chimes') for (const c of D.chimes) if (c.state !== 'singing') c.site.retry?.();
    if (D.phase === 'warden') { const won = Math.max(G.wardens.phase, G.wardens.current?.won || 0); /* also when it goes dark again before she has fully woken */ G.wardens.reset?.(); G.wardens.load?.(level); G.wardens.resume?.(won); D.phase = 'gate'; entered = false; gate = 1; const g = level.gate; const q = vec(g.pos).addScaledVector(vec(g.dir), 20); p.place(G.world.sd(q.x, q.y, q.z) > 2.5 ? q : vec(g.pos), vec(g.dir).negate()); }
    else { const to = D.objective.pos || vec(level.chimes[0].pos); if (D.phase === 'fall') { D.fallTime = D.fallMax; D.tide = -60; } const way = c.dir || V.copy((G.world.route(c.pos, to)[2] || to)).sub(c.pos).normalize().clone(); p.place(c.pos, way); for (const e of [...(G.enemies.list || [])]) if (e.pos && e.pos.distanceTo(c.pos) < 26) e.push?.(V.copy(e.pos).sub(c.pos).normalize().multiplyScalar(30)); }
    p.invuln = 3; G.gfx.cut(); G.gfx.post.fade = 1; G.setState('play'); if (!G.demo && !G.test && !G.input.touch.active) G.input.lock(); return true;
  };
  D.rank = () => { const s = D.stats, par = 420 + (level.edges.length * 12); let k = 0; k += s.time < par ? 2 : s.time < par * 1.6 ? 1 : 0; k += s.deaths === 0 ? 2 : s.deaths < 2 ? 1 : 0; k += s.wisps >= s.wispsMax ? 2 : s.wisps >= s.wispsMax / 2 ? 1 : 0; return ['Ember', 'Ember', 'Taper', 'Candle', 'Lantern', 'Beacon', 'Daystar'][k]; };
  // A hollow won is won: the last one is written down as soon as her song begins, so leaving during it loses nothing
  D.won = () => { if (D.phase === 'warden' && last() && !G.demo) { keep(); G.save.write(); } };
  function keep() { const P = G.save.progress, b = P.best[level.id] || {}, rank = D.rank(); P.best[level.id] = { score: Math.max(b.score || 0, D.score), time: Math.min(b.time || 1e9, D.stats.time), rank: !b.rank || order(rank) > order(b.rank) ? rank : b.rank }; P.unlocked = Math.max(P.unlocked, Math.min(G.hollows.length, (G.run.index || 0) + 2)); if ((G.run.index || 0) === G.hollows.length - 1) P.finished = true; }
  function finish() {
    if (D.phase === 'done') return; D.phase = 'done'; const bonus = Math.round(D.fallTime * 120) + D.stats.wisps * 400; D.score += bonus; const rank = D.rank(), P = G.save.progress, vows = G.vows.settle(); if (G.mode === 'fathoms') D.stats.shards += G.mods.bank(4 + (G.run.depth || 0)); doneT = 2.4; G.setState('complete'); G.player.vel.multiplyScalar(.6); G.gfx.post.fadeColor.copy(WHITE); if (rises() && G.save.settings.reducedFlash) G.gfx.post.fadeColor.setRGB(.62, .47, .30); // as soft as the light the climb begins and ends in
    if (!G.demo) { if (G.mode === 'campaign') keep(); else { P.fathom = Math.max(P.fathom, (G.run.depth || 0) + 1); P.fathomScore = Math.max(P.fathomScore, D.score); } G.save.write(); }
    D.result = { score: D.score, stats: { ...D.stats }, rank, bonus, vows, carry: { score: D.score, lives: D.lives, hull: G.player.hull, dawn: G.powers?.dawn || 0, boons: { ...(G.run.carry?.boons || {}) }, winds: G.run.carry?.winds || 0 } }; G.audio.play?.('exit');
  }
  const order = k => ['Ember', 'Taper', 'Candle', 'Lantern', 'Beacon', 'Daystar'].indexOf(k);
  // Where along the way out is this point (metres from the warden's chamber)?
  const along = p => { let b = 1e9, s = 0; for (let i = 0; i < fallPath.length; i++) { const d = p.distanceTo(fallPath[i]); if (d < b) { b = d; s = fallLen[i]; } } return s; };
  const pointAt = s => { s = clamp(s, 0, fallLen[fallLen.length - 1]); for (let i = 1; i < fallPath.length; i++) if (fallLen[i] >= s) return A.lerpVectors(fallPath[i - 1], fallPath[i], (s - fallLen[i - 1]) / Math.max(.01, fallLen[i] - fallLen[i - 1])); return A.copy(fallPath[fallPath.length - 1]); };
  const music = () => { let near = 0, awake = 0; for (const e of G.enemies.list || []) if (e.awake !== false && e.pos && e.pos.distanceToSquared(G.player.pos) < 6400) { near++; awake += COST[e.type] || 1; } D.heat = damp(D.heat || 0, clamp(awake / 8), .8, G.dt); const m = D.phase === 'fall' ? 'fall' : D.phase === 'warden' ? G.wardens.current?.mood || 'warden' : D.heat > .16 ? 'combat' : 'explore'; G.audio.music?.(m, { level: level.id, intensity: D.phase === 'warden' ? 1 - (G.wardens.health ?? 1) * .5 : m === 'combat' ? D.heat : .3 }); };
  D.update = dt => {
    if (!level) return; const P = G.player; if (G.state === 'complete') { if (doneT > 0) { doneT -= G.rawDt; G.gfx.post.fade = Math.min(1, G.gfx.post.fade + G.rawDt * 1.4); if (doneT <= 0) { if (rises()) G.start('climb', { result: D.result, demo: G.demo }); else G.events.emit('level-done', D.result); } } return; }
    if (!P.alive) { if (deadT > 0) { deadT -= G.rawDt; if (deadT <= 0) { G.setState('dead'); if (G.demo) D.lives = 9; } } return; }
    D.stats.time += dt; if (D.phase === 'climb') return; if (D.phase === 'sung') { G.gfx.post.exposure = Math.min(1.9, G.gfx.post.exposure + dt * .16); G.gfx.post.bloom = Math.min(.2, G.gfx.post.bloom + dt * .025); if ((sung -= dt) <= 0) finish(); return; } if (hoards.length) showHoards(); growBlooms(dt); teach(dt); if (D.comboT > 0) { D.comboT -= dt; if (D.comboT <= 0) D.combo = 1; } if (hintT > 0 && (hintT -= dt) <= 0) say('start'); music();
    gate = damp(gate, D.phase === 'gate' || D.phase === 'fall' ? 1 : 0, 1.6, dt); vault = damp(vault, D.phase === 'fall' ? 1 : 0, 1.2, dt); G.props.setGate?.(gate); G.props.setExitGate?.(vault);
    if (D.phase === 'chimes') {
      let best = null, bd = 1e9; D.waking = null;
      for (let i = 0; i < D.chimes.length; i++) { const c = D.chimes[i]; c.t += dt; if (c.state === 'waking') D.waking = c; if (c.state !== 'singing') { c.site.update(dt); if (D.phase !== 'chimes') return; } if (c.state !== 'singing') { const at = c.site.goal(); if (P.pos.distanceTo(c.pos) < 46) D.called = c; // the mark leads to what this chime has just asked for, even when another is nearer
        const d = at.distanceTo(P.pos) - (c.state === 'waking' ? 500 : c.site.busy ? 300 : c === D.called && at.distanceTo(c.pos) > 46 ? 250 : 0) - (c === D.focus ? 12 : 0); if (d < bd) { bd = d; best = c; } } }
      D.focus = best; if (best) { D.objective.pos = best.site.goal(); D.objective.text = best.site.text(); }
    } else if (D.phase === 'gate') { const w = vec(level.warden.pos); D.objective.pos = w; D.objective.text = 'Go through the gate'; if (!entered && P.pos.distanceTo(w) < level.warden.r * .82) { entered = true; D.phase = 'warden'; G.enemies.clear?.(); G.audio.play?.('gate-shut'); G.events.emit('warden-start', {}); G.wardens.begin?.(); } }
    else if (D.phase === 'warden') { const goal = G.wardens.current?.goal; D.objective.pos = goal?.pos || null; D.objective.text = goal?.text || 'Quiet ' + (G.wardens.name || 'the warden').replace(/^The /, 'the '); if (P.pos.distanceTo(V.set(...level.warden.pos)) > level.warden.r * 1.6 + 26) { P.vel.add(V.sub(P.pos).normalize().multiplyScalar(60 * dt)); } }
    else if (D.phase === 'fall') fall(dt);
    if (D.phase === 'chimes' || D.phase === 'gate') { patrolT -= dt; if (patrolT <= 0) { patrolT = 24 + r() * 14; if ((G.enemies.count?.(P.pos, 90) ?? 9) < 2 && (G.enemies.list?.length || 0) < 26) { const far = level.nodeList.filter(n => !['warden', 'exit', 'start', 'cache'].includes(n.role)).map(n => ({ n, d: V.set(...n.pos).distanceTo(P.pos) })).filter(q => q.d > 60 && q.d < 190).sort((a, b) => a.d - b.d)[0]; if (far) { const g = D.muster(vec(far.n.pos), far.n.r * .5, 2.2 * threat, false); for (const e of g) e.hunt?.(P.pos); } } } }
  };
  // Slabs that will drop into the way out as the ship nears them. Each leaves a gap on one side, so the route is never shut.
  let slabs = [];
  function collapse(L) { slabs = []; for (let s = 48; s < L - 34; s += 26 + r() * 14) slabs.push({ s, done: false }); }
  function dropSlabs(me) {
    for (const q of slabs) if (!q.done && q.s - me < 46) {
      q.done = true; if (q.s - me < 20) continue; const c = pointAt(q.s).clone(), dir = pointAt(q.s + 4).clone().sub(c).normalize(), room = Math.min(15, G.world.sd(c.x, c.y, c.z)); if (room < 5.5) continue; V.set(r() - .5, r() * .8, r() - .5); V.addScaledVector(dir, -V.dot(dir)).normalize(); const R = room * .62, at = c.clone().addScaledVector(V, room - R * .55); if (at.distanceTo(G.player.pos) < R + 14) continue;
      if (G.powers?.cometT > 0) continue; G.world.fill(at, R, { rough: .3, heat: .7 }); G.fx.debris?.(at, 14, 12); G.fx.smoke?.(at, new THREE.Vector3(0, -3, 0), 9, 3); G.fx.sparks?.(at, V.clone().negate(), 40, { speed: 22, spread: 1, life: 1.2 }); G.gfx.shock(at, 26, .04, .6); G.player.shake(.3); G.audio.play?.('explode-m', { pos: at });
    }
  }
  // The light comes up behind you, and the roof comes down in front
  function fall(dt) {
    const P = G.player, L = fallLen[fallLen.length - 1]; D.fallTime -= dt; D.objective.pos = vec(level.exit.pos); D.objective.text = 'Back to the sky'; if (!G.demo && (wayT -= dt) <= 0) { wayT = 9; G.hud.guide?.(); } const k = 1 - D.fallTime / D.fallMax; D.tide = -60 + (L + 60) * Math.pow(clamp((k - tideAt) / (1 - tideAt)), 1.25); const me = along(P.pos), behind = me - D.tide; dropSlabs(me); const s = clamp(1 - behind / 90); { const q = pointAt(D.tide - 34); G.gfx.U.uTide.value.set(q.x, q.y, q.z, 34); }
    for (let i = 0; i < 4; i++) { const q = pointAt(D.tide - i * 14); if (q.distanceTo(P.pos) < 170) G.gfx.addLight(q, WHITE, 1500 + 500 * Math.sin(G.time * 9 + i), 60, i === 0); } G.gfx.post.exposure = 1 + s * .7; G.gfx.post.bloom = .09 + .13 * clamp(1.3 - behind / 160); P.shake(dt * (.55 + s * 1.2)); if (behind < 0) P.hurt((14 - behind * .5) * dt * 2, null, 'tide', true);
    rockT -= dt; if (rockT <= 0) { rockT = .32 + r() * .4; const ahead = pointAt(me + 12 + r() * 55).clone(); V.set(r() - .5, .7, r() - .5).normalize(); const h = G.world.raycast(ahead, V, 60); if (h > 0) { ahead.addScaledVector(V, h); G.fx.debris?.(ahead, 7, 9); G.fx.smoke?.(ahead, V.clone().multiplyScalar(-4), 5, 2.4); if (r() < .3) { G.world.carve(ahead, 2 + r() * 3, { heat: .5 }); G.audio.play?.('explode-m', { pos: ahead, gain: .7 }); G.player.shake(.15); } } const b = pointAt(D.tide - 6).clone(); if (b.distanceTo(P.pos) < 120) G.fx.explode?.(b, { size: 11, heat: 1, color: WHITE, light: 500 }); }
    if (P.pos.distanceTo(V.set(...level.exit.pos)) < 11) finish(); else if (D.fallTime <= 0) { P.god = false; P.invuln = 0; P.hurt(9999, null, 'tide'); }
  }
  // Test hooks
  D.skipTo = phase => { if (phase === 'gate' || phase === 'warden') D.chimes.forEach((c, i) => { if (c.state !== 'singing') sing(c, i); }); if (phase === 'warden') { const g = level.gate; G.player.place(vec(g.pos), vec(g.dir).negate()); gate = 1; } };
  return D;
}
