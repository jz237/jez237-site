// What a thing tells the sights, and what a shot has done to it. One place answers "should I shoot this?", and the
// sights, the thumb that fires by itself, the darts, the arcs and the tempers all ask here. Nothing in here changes the game.
import { CHOIR_SIGNS, mineSign } from './signs-choir.js';
import { FIRE, SHUT, NONE, PLAIN } from './signs-say.js';
export * from './signs-say.js';

const RANK = { spare: -1, none: 0, plain: 0, shut: 1, fire: 2 }, BEST = { broken: 6, worked: 5, hurt: 4, wrong: 3, away: 2, nothing: 1, scenery: 0 };
// What is heard: [sound, loudness, seconds before the same answer is heard again]. Fast weapons answer with every shot, but they do not rattle
const SOUND = { hurt: ['hit', .55, .05], broken: ['kill', .9, .03], worked: ['struck-true', .6, .4], away: ['armor', .5, .09], nothing: ['dud', .55, .3], wrong: ['wrong', .7, .8], scenery: ['hit', .2, .09] };
// For whoever picks a target by itself. want: open to a shot now (darts, arcs, whatever flies straight there). fair: or shut, for those that come from another side (the friend, lenses, loops). And for what bursts over a whole room, spare: is this one better left alone? Machines and mines are never spared by a burst
let ask = null; export const want = (t, kind) => !ask || ask.wants(t, kind), fair = (t, kind) => !ask || ask.rank(t, kind) > 0, spare = t => !!ask && !(t.type && t.T) && t.kind !== 'mine' && ask.rank(t) < 0;
const OLD = { worked: 'hurt', nothing: 'absorb', wrong: 'absorb' };

export function createSigns(G) {
  const q = { face: 1, d: 0, dir: null, kind: 'pulse', P: null }, D = new G.THREE.Vector3(), REST = new G.THREE.Vector3(), lies = [], odd = new Set(), HELD = Array.from({ length: 4 }, () => ({ ans: '', pos: new G.THREE.Vector3(), target: null, sign: PLAIN })), heard = {}; let held = null, turn = 0, gap = 0, duds = 9;
  // The sign of target t for a shot of this kind that flies along dir. Without dir: from where the ship is. Makes nothing new.
  function of(t, kind = 'pulse', dir = null) {
    if (!t) return PLAIN; const P = G.player; D.subVectors(t.pos, P.pos); q.d = D.length(); if (q.d > 1e-4) D.divideScalar(q.d); q.dir = dir || D; q.kind = kind === 'burningglass' ? 'lens' : kind || 'pulse'; /* that lamp strikes under its glass's name */ q.P = P; const f = t.fwd; q.face = !f ? 1 : !dir && q.kind === 'lens' ? -.1 : -(q.dir.x * f.x + q.dir.y * f.y + q.dir.z * f.z); // 1: looks at me, -1: shows its back. The burning glass works from the side, wherever the ship is
    const s = t.says; if (s) return (typeof s === 'function' ? s.call(t, q) : s) || PLAIN;
    if (t.boss) return t.scale && t.scale(q.kind) < .5 ? SHUT : FIRE;
    if (t.type && t.T) { const r = CHOIR_SIGNS[t.type]; return (r ? r(t, q, G) : null) || FIRE; }
    if (t.kind === 'mine') return mineSign(q);
    if (t.kind === 'chime') { const c = G.director.chimes?.[t.i]; if (!c || c.state === 'singing') return PLAIN; const site = c.site; return site?.shot ? site.shot(q) || NONE : NONE; }
    if (!(t.prop || t.landmark || /^(prop|crystal|lamp|lens)/.test(t.kind || ''))) { const k = t.kind || '?'; if (G.test && !odd.has(k)) { odd.add(k); console.warn('no sign for target kind ' + k); } } return PLAIN;
  }
  // The solid thing in front that is no target (a hull, a gate, a stone): the collider itself may carry `says`, its own or pure function of the point
  function body(point, r = .35) { for (const f of G.colliders) { const s = f.says; if (!s) continue; D.copy(point); f(D, r, REST.set(0, 0, 0)); if (D.distanceToSquared(point) > 1e-5) return (typeof s === 'function' ? s(point) : s) || PLAIN; } return PLAIN; }
  // What one hit did, in one word. raw is what hit() gave back; sign is what of() said just before it
  function answer(t, sign, raw) {
    if (raw === 'nothing' && sign.s === 'shut') return 'away'; /* shut is shut, also in the last moments of a trouble */ if (raw === 'worked' || raw === 'nothing' || raw === 'wrong') return raw; if (raw === 'dead') return t.type || t.boss || t.weak || t.kind === 'mine' ? 'broken' : sign.s !== 'fire' ? 'scenery' : sign.who === 'task' ? 'worked' : 'broken';
    if (raw === 'hurt' && t.turns && sign.s === 'shut') return 'away'; // a beam goes on through white cloth, and yet it was turned away
    if (raw === 'armor') return sign.s === 'plain' ? 'scenery' : 'away'; if (raw === 'absorb') return sign.s === 'plain' ? 'scenery' : sign.s === 'shut' || t.ward > 0 ? 'away' : 'nothing'; // ward: checked after the hit, so an enemy file that lets a ward drink says so with ward > 0
    return sign.s === 'plain' ? 'scenery' : sign.s === 'spare' ? 'wrong' : sign.s === 'none' ? 'nothing' : sign.who === 'task' ? 'worked' : 'hurt';
  }
  const S = G.signs = { of, body, answer, lies, old: raw => OLD[raw] || raw, rank: (t, kind, dir) => t.cover ? 1 : RANK[of(t, kind, dir).s], wants: (t, kind, dir) => !t.cover && of(t, kind, dir).s === 'fire', // cover: it can be shot away, but what counts is behind it, so nothing chooses it by itself
    // From strike(): several targets struck by one burst give one answer, the best
    tell(ans, pos, t, sign = PLAIN) {
      if (G.test && t && (sign.s === 'fire' && (ans === 'away' || ans === 'nothing') || sign.s === 'none' && (ans === 'hurt' || ans === 'broken')) && lies.length < 200) lies.push({ kind: t.type || t.kind, s: sign.s, word: sign.word, ans, at: +G.time.toFixed(2) });
      if (held && !(BEST[ans] > BEST[held.ans])) return; held ||= HELD[turn = turn + 1 & 3]; held.ans = ans; held.pos.copy(pos); held.target = t; held.sign = sign;
    },
    // Everything one picture struck is one answer. The mark (ui/sights.js) hangs on the event, the sound is played here
    update(dt) { gap -= dt; duds += dt; if (!held || gap > 0) return; const h = held; held = null; gap = .04; S.sound(h.ans, h.pos); G.events.emit('answer', h); h.target = null; },
    sound(ans, pos, k = 1) {
      const [name, gain, wait] = SOUND[ans], since = G.time - (heard[ans] ?? -9); if (since >= 0 && since < wait) { if (ans === 'worked' && k === 1) S.sound('hurt', pos, .5); return; } heard[ans] = G.time; let g = gain * k; if (ans === 'nothing') { if (duds < 1.2) g *= .5; duds = 0; } /* who keeps at it has been told */
      G.audio.play(name, { pos, gain: g, rate: ans === 'worked' || ans === 'wrong' ? 1 : (ans === 'scenery' ? .76 : .92) + Math.random() * .16 });
    },
    reset() { held = null; gap = 0; duds = 9; lies.length = 0; for (const k in heard) delete heard[k]; for (const h of HELD) h.target = null; } };
  ask = S;
  return S;
}
