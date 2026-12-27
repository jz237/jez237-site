// The Claim Race: five rival prospectors, one after the other, each digging the same cave at the same time as you.
// A rival lives in a world of its own (the same level from the same seed, with the autopilot in it) that is kept in step with
// yours: rock either of you breaks is gone for both, and so is the gold. Only the rival itself crosses over: it is drawn in
// your cave, you can knock the gold out of its pockets, and some of them knock back.
import { makeWorld, step, drainEvents, rivalBreak, raceHit } from './sim.js?v=28';
import { Autopilot } from './ai.js?v=28';
import { T, PHYS, SOLID, TYPICAL_UP, STEP } from './config.js?v=28';

export const RIVAL0 = 100;   // rivals are miners too (render.js miner()), numbered from here
// skill: the share of the time spent working; temper: how gladly they swing at you; say: what you hear from them
export const RIVALS = [
  { name: 'TILLY TURNSTONE', title: 'THE TORTOISE', about: 'Never hurries. Never stops for long, either. Brings sandwiches.', cloth: 0x5f8f5a, helmet: 0xe8d060, beard: 0, hair: 0xb06030, scarf: 0xe07a9a, col: '#9fe08a', size: 0.93, skill: 0.4, temper: 0,
    say: { go: 'Lovely day for it, dear. Shall we?', lead: 'Oh! Am I in front? How funny.', behind: 'You go on ahead, dear.', ouch: 'My sandwiches!', out: 'That will do me. Mind the time, dear.', win: 'Well! I only came for the walk.', lose: 'Well dug, dear. Biscuit?' } },
  { name: 'CINDER JACK', title: 'THE SHOW-OFF', about: 'Fastest pick in the valley, by his own account. Keeps stopping to tell people.', cloth: 0xb8402a, helmet: 0x2a2a30, beard: 0, hair: 0x1c1410, scarf: 0xf0b030, col: '#ff8a5a', size: 1, skill: 0.54, temper: 0.35,
    say: { go: 'Try to keep up. Or watch. Watching is free.', lead: 'Is this your first time holding one of those?', behind: 'I am letting you have a turn.', ouch: 'Hey! Not the hair!', hit: 'Oops. Slippery handle.', out: 'And THAT is how it is done!', win: 'Autographs are a nugget each.', lose: 'The sun was in my eyes.' } },
  { name: 'PROFESSOR QUILL', title: 'THE GEOLOGIST', about: 'Has read every book on this mountain. Wrote most of them.', cloth: 0x4a5a86, helmet: 0xd8d8d0, beard: 0xc8c4b8, hair: 0xb8b4a8, scarf: 0x6a3a5a, col: '#9ab8ff', size: 0.98, skill: 0.68, temper: 0.1,
    say: { go: 'The seam runs north by north-east. I shall see you there.', lead: 'Exactly as I calculated.', behind: 'Fascinating. You are quite lucky.', ouch: 'My spectacles! My specimens!', hit: 'Do excuse me. Science.', out: 'Survey complete. Tick, tock.', win: 'It is all in chapter nine.', lose: 'I must revise chapter nine.' } },
  { name: 'MAD MEG', title: 'THE CLAIM JUMPER', about: 'Why dig for gold when other people carry it about? Keep your distance.', cloth: 0x6a3a7a, helmet: 0xd06a20, beard: 0, hair: 0xd84a20, scarf: 0x2a2a2a, col: '#e08aff', size: 1.04, skill: 0.78, temper: 1,
    say: { go: 'Fill your pockets, friend. I will be along for them.', lead: 'Finders keepers!', behind: 'Carry it a little longer for me.', ouch: 'Ha! I LIKE you!', hit: 'I will hold that for you!', out: 'Race you to the bank!', win: 'Pleasure robbing you.', lose: 'Next time I bring a bigger pick.' } },
  { name: 'BARON BLACKPICK', title: 'THE OWNER', about: 'Owns the lift, the lamps and the mountain next door. Has never lost.', cloth: 0x24242c, helmet: 0xc89a30, beard: 0x18181c, hair: 0x18181c, scarf: 0x9a1a1a, col: '#ffd24a', size: 1.07, skill: 0.92, temper: 0.6,
    say: { go: 'You are trespassing. Do try to make it interesting.', lead: 'Naturally.', behind: 'I have people who will look into this.', ouch: 'Do you know who I AM?', hit: 'Rent is due.', out: 'My lift. My gold. My mountain.', win: 'I shall have you billed.', lose: 'Name your price for that pick.' } },
];
export const FIRST = 1500, WHISTLE = 45, LONGEST = 240;   // gold for being first out, seconds left for the other, and when a rival has had enough
const KEEP = { crate: 1, barrel: 1, urn: 1, lamp: 1, bounce: 1, zip: 1 }, SHOWN = { pick: 1, ore: 1, smash: 1, gold: 1, gem: 1, chest: 1, clink: 1 };

export class Rival {
  // k: which rival; opts: what your makeWorld was given
  constructor(k, opts, W, seed) {
    this.k = k; this.R = RIVALS[k]; const w = this.W = makeWorld({ ...opts, carry: { up: { ...TYPICAL_UP[opts.depth] }, lives: 9, dog: null } });
    // nothing that lives in the cave bothers with a rival: you could not see it happen
    w.bats = []; w.crawlers = []; w.shades = []; w.eels = []; w.stalac = []; w.ramp = { ...w.ramp, shadeEvery: 0 }; w.things = w.things.filter((t) => KEEP[t.k]); w.jobs = [];
    this.ap = new Autopilot('demo', seed & 0xffff); this.r = this.ap.r; this.ev = []; this.n = 0; this.score = 0; this.done = null; this.first = ''; this.clock = null; this.whistle = false;
    this.idle = 1.6; this.busy = 0; this.stun = 0; this.safe = 0; this.wind = 0; this.cd = 6; this.hits = 0; this.took = 0; this.lost = 0; this.words = []; this.side = 0;
    this.mine = W.M.tiles.slice(); this.its = w.M.tiles.slice(); this.dA = W.tilesDirty || 0; this.dB = w.tilesDirty || 0;
    const by = (V) => new Map([...V.loot, ...V.things].map((q) => [q.id, q]));
    const a = by(W), b = by(w); this.pairs = []; for (const [id, q] of a) { const p = b.get(id); if (p && p.k === q.k && (q.k === 'gold' || q.k === 'gem' || q.k === 'chest' || q.k === 'crate' || q.k === 'barrel' || q.k === 'urn')) this.pairs.push([q, p, q.k === 'crate' || q.k === 'barrel' || q.k === 'urn']); }
  }
  talk(what) { const t = this.R.say[what]; if (t) this.words.push(t); }
  // once for every step of your own world, before its events are handed out
  step(W) {
    this.n++; const w = this.W, P = W.players[0], Q = w.players[0];
    if (this.n === 200) this.talk('go');
    this.share(W, w);
    if (!this.done && !this.whistle) {
      // the other one's turn: work, or stand about for a bit, as the character takes it
      let inp = { mx: 0, my: 0, jump: false, pick: false, dyn: false, flare: false };
      if (this.stun > 0) this.stun -= STEP; else if (this.wind > 0) this.swing(W, P, Q, inp);
      else if (this.idle > 0 && (Q.ground || Q.inCage) && !this.hurry) this.idle -= STEP;
      else { inp = this.ap.control(w); this.busy += STEP; if (this.busy > 5) { this.busy = 0; this.idle = 5 * (1 / this.R.skill - 1) * (0.6 + this.r() * 0.8); } }
      inp.dyn = inp.flare = false; Q.input = inp; Q.oil = Q.oilMax; Q.hp = Math.max(Q.hp, 2); if (this.hurry) this.ap.exitOnlyUntil = this.ap.t + 30;
      step(w); for (const e of drainEvents(w)) if (SHOWN[e.k]) this.ev.push(e);
      this.score = w.score; if (w.over) this.done = 'over'; else if (w.clear) this.leave('it');
      if (!this.done && W.t > LONGEST) this.hurry = true; if (!this.done && W.t > LONGEST + 40) this.leave('it');   // (a rival who cannot find the way is hauled up)
    }
    this.cd -= STEP; this.safe -= STEP;
    if (!this.done && !P.dead && !P.inCage && !W.clear) this.meet(W, P, Q);
    if (W.clear && !this.meOut) this.leave('me');
    if (this.clock !== null && !this.whistle) { this.clock -= STEP; if (this.clock < 30) this.hurry = true; if (this.clock <= 0) { this.clock = 0; this.whistle = true; } }
    // who is ahead, now and then remarked upon
    const d = W.score - this.score, side = d > 300 ? 1 : d < -300 ? -1 : 0; if (side && side !== this.side) { if (this.side && this.n - (this.saidAt || 0) > 1500) { this.saidAt = this.n; this.talk(side < 0 ? 'lead' : 'behind'); } this.side = side; }
  }
  leave(who) {
    if (who === 'it') { this.done = 'clear'; this.talk('out'); } else this.meOut = true;
    if (!this.first) { this.first = who; this.clock = WHISTLE; }
  }
  // the rock and the gold belong to whoever gets there first
  share(W, w) {
    if (W.tilesDirty !== this.dA && this.n % 40 === 0 || w.tilesDirty !== this.dB) {
      const A = W.M.tiles, B = w.M.tiles, wd = W.M.w;
      for (let i = 0; i < A.length; i++) {
        const a = A[i] !== this.mine[i], b = B[i] !== this.its[i]; if (!a && !b) continue; const x = i % wd, y = (i - x) / wd;
        if (b && B[i] === T.AIR && SOLID[A[i]]) rivalBreak(W, x, y);
        if (a && A[i] === T.AIR && SOLID[B[i]]) rivalBreak(w, x, y);
        this.mine[i] = A[i]; this.its[i] = B[i];
      }
      this.dA = W.tilesDirty; this.dB = w.tilesDirty; drainEvents(w);
    }
    if (this.n % 4 === 0) for (const p of this.pairs) {
      const [a, b, thing] = p;
      if (thing) { if (a.st === 'gone' && b.st !== 'gone') { b.st = 'gone'; b.t = 0; } else if (b.st === 'gone' && a.st !== 'gone') { a.st = 'gone'; a.t = 0; } }
      else if (a.got && !b.got) b.got = true; else if (b.got && !a.got) { a.got = true; this.took++; }
    }
  }
  // face to face: your pick and your powder knock gold out of a rival; the hot-headed ones swing back
  meet(W, P, Q) {
    const dx = Q.x - P.x, dy = Q.y - P.y, d = Math.hypot(dx, dy), struck = P.pickT > 0 && P.pickHit; let hit = 0;
    if (struck && !this.struck && Math.abs(dy) < 1.4 && (P.pickAim === 0 ? dx * P.face > -0.3 && dx * P.face < 1.75 : d < 1.6)) hit = 1;
    this.struck = struck; for (const e of W.ev) if (e.k === 'blast' && Math.hypot(e.x - Q.x, e.y - Q.y - 0.8) < (e.r || 2.6) + 0.6) hit = 1.6;
    if (hit && this.safe <= 0 && !Q.dead && !Q.inCage) {
      const v = raceHit(this.W, Q, P.x, W, hit); this.score = this.W.score; this.stun = 1.5 * hit; this.safe = 5; this.wind = 0; this.cd = Math.max(this.cd, 4); this.lost += v; this.ap.plan = []; this.ap.exec = null; this.ap.goal = null; if (this.r() < 0.7) this.talk('ouch');
    } else if (this.R.temper && this.cd <= 0 && this.stun <= 0 && !this.wind && !this.hurry && d < 1.5 && Math.abs(dy) < 0.8 && Q.ground && P.inv <= 0) { if (this.r() < this.R.temper * STEP * 6) { this.wind = 0.55; this.idle = 0; } }
  }
  // the pick goes up, there is just time to step back, and down it comes
  swing(W, P, Q, inp) {
    const was = this.wind; this.wind -= STEP; Q.face = P.x >= Q.x ? 1 : -1; if (was > 0.16 && this.wind <= 0.16) inp.pick = true;
    if (this.wind > 0) return; this.wind = 0; this.cd = 9 - this.R.temper * 4;
    if (Math.abs(P.x - Q.x) < 1.6 && Math.abs(P.y - Q.y) < 1 && !P.dead) { const v = raceHit(W, P, Q.x, W, 1, 0.6); if (v) { this.hits++; this.W.score += Math.round(v * 0.4); this.talk('hit'); } }   // (what does not fly out goes into the other pocket)
  }
  // you are out first: the rival gets what is left of the clock, worked out ahead of time a slice at a time; true when that is done
  finish(W, steps = 1e9) { while (!this.done && !this.whistle && steps-- > 0 && !W.over) this.step(W); return this.done || this.whistle || W.over; }
  // nobody below when the whistle blows keeps more than half
  result(W) {
    const over = W.over, late = !this.meOut && !W.clear, itLate = !over && this.done !== 'clear';
    const me = Math.round(W.score * (over || late ? 0.5 : 1)) + (this.first === 'me' ? FIRST : 0), it = Math.round(this.score * (itLate ? 0.5 : 1)) + (this.first === 'it' ? FIRST : 0);
    return { me, it, late: late && !over, itLate, over, first: this.first, won: !over && me >= it, lost: this.lost, hits: this.hits };
  }
  pose(M) {
    const P = this.W.players[0], S = this.S || (this.S = {}), tx = Math.floor(P.x), ty = Math.floor(P.y + 0.9);
    Object.assign(S, { x: P.x, y: P.y, face: P.face, vx: P.vx, vy: P.vy, ground: !!P.ground, climb: P.state === 'climb', swim: !!P.inWater, dead: !!P.dead, cage: !!P.inCage, aim: P.pickAim || 0, pickF: this.wind > 0.16 ? 0.12 : P.pickT > 0 ? 1 - P.pickT / PHYS.pickT : -1, throwF: -1, stun: this.stun > 0 });
    if (S.cage) S.x += 0.45; S.rope = M.tiles[ty * M.w + tx] === T.ROPE; S.ladderX = tx + 0.5; S.z = S.climb ? -0.1 : -0.42; return S;
  }
}
