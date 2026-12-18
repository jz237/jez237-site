// Documentary mode: a director and a camera crew, in place of the old drifting photo camera.
//
// Every second the director looks over the case for something worth filming and scores it: a hunt, a
// standoff, a stream crossing, hatchlings swimming or following their mother, a Pteranodon landing or
// fishing, a roar, a dust bath, browsing, drinking, sleep. It stays with a story for a while and cuts
// away early only for something much better. Each story is filmed in a few shots, cut between, chosen
// to suit it: a side tracking shot alongside a walker, a slow push-in, a low hero angle looking up, a slow
// orbit, a long-lens shot from across the case, a high crane shot, a bank alongside a flier. Shallow focus,
// letterbox bars, and a caption in the corner naming the animal and what it is doing.
//
// While it runs it drives the camera itself (Weatherglass's orbit rig is set aside and given back after).
import { Vector3 } from 'three';
import { Composition } from './composition.js';

const SHOTS = {
  // alongside, matching its pace, a little ahead, at eye level
  track: (s, k) => ({ side: 1.5, fwd: 0.35, up: 0.45, look: 0.25, fov: 34, follow: 1 }),
  // a slow push in from the front three-quarter
  push: (s, k) => ({ side: 1.1, fwd: 1.6 - 0.7 * k, up: 0.35, look: 0, fov: 30, follow: 0.6 }),
  // low and in front, looking up: the hero shot
  low: (s, k) => ({ side: 0.7, fwd: 1.7, up: -0.25, look: 0.1, fov: 38, follow: 0.5, ground: 0.16 }),
  // a slow orbit at middle distance
  orbit: (s, k) => ({ orbit: 0.9 + k * 0.9, dist: 2.1, up: 0.6, fov: 32, follow: 0.7 }),
  // the long lens: from far across the case, compressed, the background melting away
  tele: (s, k) => ({ side: 4.5, fwd: 1.5, up: 1.1, look: 0, fov: 13, follow: 0.35 }),
  // high and descending
  crane: (s, k) => ({ side: 1.6, fwd: -0.6, up: 2.6 - 1.4 * k, look: 0, fov: 34, follow: 0.6 }),
  // Track the turn from the outside of a wing. Keep enough forward
  // angle to read the head as the animal banks or gathers its fingers.
  bank: (s, k) => ({ side: 1.61, fwd: 1.18 - 0.42 * k, up: 0.63 - 0.21 * k, look: 0.16, fov: 33, follow: 1 }),
  shore: (s, k) => ({ side: 1.26, fwd: 0.8 + 0.48 * k, up: 0.37 - 0.18 * k, look: 0.08, fov: 31, follow: 1, ground: 0.115 }),
  roost: (s, k) => ({ side: 1.39, fwd: 1.46 - 0.65 * k, up: 0.51, look: 0, fov: 29, follow: 0.89 }),
};

// Let the audience see a whole strike. End the hold after the first
// wingbeat clear of the water, also when the animal misses its target.
function fishingPass(d) {
  const run = d.dive;
  if (!run) return false;
  return run.leg === 1 || (run.leg === 0 && (1 - run.u) * run.lens[0] < 1.12) || (run.leg === 2 && run.u * run.lens[2] < 0.74);
}

export class Docu {
  constructor(mod, ctx) {
    this.mod = mod;
    this.ctx = ctx;
    this.on = false;
    this.story = null;
    this.cam = new Vector3();
    this.look = new Vector3();
    this.camV = new Vector3();
    this.frameGuide = new Composition(mod);
  }

  // ------------------------------------------------------------ what's worth filming
  candidates() {
    const out = [],
      mod = this.mod;
    for (const d of mod.dinos || []) {
      if (!d.root.visible || d.leaving) continue;
      const name = d.sp.common,
        st = d.state,
        an = d.currentName,
        baby = !!d.parent;
      const add = (score, kind, caption, shots, partner = null) => out.push({ d, score, kind, caption, shots, partner });
      if (d.sp.flyer) {
        if (d.fishHold > 0) add(9.4, 'catch', `${name} — carrying a catch`, ['shore', 'bank', 'track']);
        else if (d.dive?.leg === 2) add(5.6, 'climb', name + ' — climbing away from the water', ['bank', 'tele', 'track']);
        else if (st === 'dive') add(d.dive?.leg === 1 ? 10 : 9, 'dive', `${name} — fishing`, ['shore', 'bank', 'tele']);
        else if (st === 'toPerch') add(8.5, 'land', `${name} — coming in to land`, ['bank', 'tele', 'track']);
        else if (st === 'perch') {
          const act = d.perch?.act,
            watch = act?.target;
          if (act?.kind === 'preen') add(7.35, 'preen', name + ' — preening a wing', ['roost', 'push', 'orbit']);
          else if (watch) add(5.7, 'watch', name + ' — watching ' + watch.displayName, ['roost', 'orbit']);
          else add(4.5, 'perch', name + ' — at rest', ['roost', 'orbit', 'push']);
        } else if (st === 'takeoff') add(8, 'takeoff', `${name} — taking off`, ['bank', 'track', 'tele']);
        else add(2.5, 'fly', `${name} — soaring`, ['bank', 'tele', 'track']);
        continue;
      }
      if (st === 'circle' || (st === 'standoff' && mod.duel)) continue; // filmed as a pair, below
      if (st === 'social' && d.soc) {
        const k = d.soc.kind;
        if (d !== d.soc.cast[0]) continue; // one story per scene
        if (k === 'play') add(9, 'play', 'Triceratops calves — at play', ['low', 'push', 'orbit'], d.soc.cast[1]);
        else if (k === 'nuzzle') add(8.5, 'nuzzle', 'Triceratops — parent and calf', ['push', 'low', 'orbit'], d.soc.cast[1]);
        else if (k === 'spar') add(9.5, 'spar', 'Stegosaurus — sparring', ['tele', 'low', 'orbit'], d.soc.cast[1]);
        continue;
      }
      if (d.sp.tooBig && d._liftT > 0) add(8, 'lift', `${name} — letting a calf pass`, ['low', 'tele']);
      if (st === 'wading') add(6.5, 'wade', `${name} — cooling off in the shallows`, ['low', 'tele', 'push']);
      else if (st === 'soak') add(8, 'soak', `${name} — wallowing in the stream`, ['low', 'push', 'orbit']);
      else if (st === 'perform' && d.perf?.kind === 'mudbath')
        add(8.5, 'mud', `${name} — a mud bath`, ['low', 'push', 'orbit']);
      if (d._eating && d._scavenge) add(9, 'scavenge', `${name} — scavenging`, ['low', 'track', 'orbit']);
      else if (d._eating)
        add(
          d._eating === 'meat' ? 9.5 : 8.5,
          'eat',
          `${name} — ${{ ferns: 'feeding', branch: 'stripping a branch', meat: 'tearing at a meal' }[d._eating]}`,
          ['low', 'push', 'orbit'],
        );
      else if (st === 'sleep' && d._napT > 0) add(5.5, 'nap', `${name} — sleeping it off`, ['push', 'orbit']);
      else if (st === 'sleep' && d.sp.herd && d._huddled && !baby)
        add(4.5, 'sleep', `${name} — the herd asleep together`, ['crane', 'orbit', 'tele']);
      if (st === 'hunt')
        add(10, 'hunt', `${name} — ${d.search?.lost ? 'searching the trail' : d._stalk ? 'stalking' : 'in pursuit'}`, [
          'track',
          'low',
          'tele',
        ]);
      else if (st === 'standoff' || an === 'threat')
        add(9.5, 'standoff', `${name} — standing its ground`, ['low', 'push', 'tele']);
      else if (st === 'flee') add(8, 'flee', `${name} — running for cover`, ['track', 'tele']);
      else if (an === 'roar') add(8.5, 'roar', `${name} — roaring`, ['low', 'push']);
      else if (d.swimming) add(8.5, 'swim', `${name} hatchling — swimming`, ['track', 'push']);
      else if (d.inWater > 0.35 && d.speed > 0.03) add(7.5, 'cross', `${name} — crossing the stream`, ['track', 'low', 'tele']);
      else if (st === 'perform') {
        const what =
          {
            dustbath: 'a dust bath',
            rub: 'scratching on a tree',
            shake: 'shaking off the water',
            yawn: '',
            scratch: 'an itch',
          }[d.perf?.kind] ?? '';
        add(d.perf?.kind === 'yawn' ? 4 : 6.5, 'perform', what ? `${name} — ${what}` : name, ['push', 'orbit', 'low']);
      } else if (an === 'browse') add(6, 'browse', `${name} — browsing the canopy`, ['low', 'tele', 'crane']);
      else if (st === 'drinking') {
        // framed on the head down at the water (and its reflection), not the body high above
        const face = () => mod.guide.camera.landmarksOf(d);
        d._drinkSubj = d._drinkSubj || {
          owner: d,
          sp: {},
          info: d.info,
          height: 0.25,
          speed: 0,
          root: { visible: true, getWorldPosition: (v) => v.copy(face().hasNose ? face().nose : face().head) },
          get length() {
            return Math.max(0.8, d.length * 0.4);
          },
          get heading() {
            return d.heading;
          },
        };
        out.push({
          d: d._drinkSubj,
          score: 8.5,
          kind: 'drink',
          caption: `${name} — drinking at the pool`,
          shots: ['low', 'push', 'tele'],
        });
      } else if (an === 'drink') add(5, 'drink', `${name} — at the water`, ['push', 'tele', 'low']);
      else if (
        baby &&
        !d._emerging &&
        !d.parent.leaving &&
        d.parent.root.visible &&
        (st === 'walk' || (this.story?.partner === d && ['idle', 'turn'].includes(st))) &&
        d.root.position.distanceTo(d.parent.root.position) < (this.story?.partner === d ? 2 : 1.48)
      )
        out.push({
          d: d.parent,
          partner: d,
          score: 6,
          kind: 'follow',
          caption: `${name} — parent and young`,
          shots: ['track', 'crane', 'tele'],
        });
      else if (st === 'walk' && d.path && d._trailWalk) add(5.5, 'trail', `${name} — on the trail`, ['track', 'tele', 'crane']);
      else if (st === 'sleep') add(2.5, 'sleep', `${name} — asleep`, ['push', 'orbit']);
      else if (an === 'graze') add(3, 'graze', `${name} — grazing`, ['push', 'orbit', 'tele']);
      else if (st === 'walk') add(3, 'walk', name, ['track', 'tele']);
      else add(1.5, 'idle', name, ['orbit', 'push']);
    }
    // a standoff: both of them in the frame, filmed from the side of the line between them
    const duel = mod.duel;
    if (duel && duel.def.root.visible && duel.rex.root.visible && duel.t < duel.len + 3) {
      const a = duel.def,
        b = duel.rex;
      this.duelSubject =
        this.duelSubject?.duel === duel
          ? this.duelSubject
          : {
              duel,
              sp: {},
              info: { name: [b.info.name, a.info.name].join(' · ') },
              root: {
                visible: true,
                getWorldPosition: (v) => v.copy(a.root.position).add(b.root.position).multiplyScalar(0.5),
              },
              get length() {
                return Math.max(1.2, Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z) + 0.68 * (a.length + b.length));
              },
              get height() {
                return Math.max(a.height, b.height);
              },
              get heading() {
                return Math.atan2(b.pos.x - a.pos.x, b.pos.z - a.pos.z) + Math.PI / 2;
              },
              speed: 0,
            };
      out.push({
        d: this.duelSubject,
        score: 12,
        kind: 'standoff',
        caption: 'Tyrannosaurus and Triceratops — a standoff',
        shots: ['tele', 'low', 'orbit', 'push'],
      });
    }
    // a hatching: the nest itself
    if (mod.nest?.hatching) {
      const nest = mod.nest;
      this.nestSubject = this.nestSubject || {
        nest,
        root: {
          visible: true,
          getWorldPosition: (v) => {
            const { x, y, z } = nest.site;
            return v.set(x, y + 0.072, z);
          },
        },
        length: 0.5,
        height: 0.12,
        heading: 0.4,
        sp: {},
        info: mod.mother?.info,
      };
      out.push({
        d: this.nestSubject,
        score: 11,
        kind: 'hatch',
        caption: nest.hatched ? 'Triceratops — first steps' : 'Triceratops — inside the nest',
        shots: ['orbit', 'crane', 'push'],
      });
    }
    return out;
  }

  retire(herd) {
    const retired = (d) => herd.includes(d?.owner || d?.duel?.def || d);
    if (retired(this.duelSubject)) this.duelSubject = null;
    if (this.recent) this.recent = this.recent.filter((d) => !retired(d));
    if (this.story && (retired(this.story.d) || retired(this.story.partner))) {
      this.story = null;
      if (this.on) this.direct(0);
    }
  }

  direct(dt) {
    const S = this.story;
    this.scan = (this.scan || 0) - dt;
    if (this.scan > 0 && S) return;
    this.scan = S?.d.sp.flyer ? 0.142 : 0.36;
    const list = this.candidates();
    if (!list.length) return;
    // Re-evaluate what the animal is doing even if a different subject wins
    // the next cut. A diving pterosaur can catch a fish and be airborne again
    // well within one shot. The caption, score and shot list must follow it.
    for (const e of list) {
      const same = S && e.d === S.d,
        history = this.recent || [];
      const distance = history.findIndex((o) => o === e.d);
      const variety = history.slice(0, 2).filter((o) => o.sp === e.d.sp).length;
      e.rank = e.score + Math.random() * 0.35;
      if (same) e.rank += (e.partner && S.partner === e.partner ? 0.75 : 0) + (e.kind === S.kind ? 0.4 : 0);
      else if (e.score < 11) {
        if (distance >= 0) e.rank -= Math.max(0, 2.9 - distance * 0.72);
        e.rank -= variety * (e.score < 8 ? 1.45 : 0.8);
      }
    }
    list.sort((a, b) => b.rank - a.rank);
    if (!S) return this.cutTo(list[0]);
    const current = list.find((e) => e.d === S.d);
    const next = list.find((e) => e.d !== S.d);
    if (!current || !S.d.root.visible) return this.cutTo(next || list[0]);
    const needCut = current.partner !== S.partner && (current.partner || S.partner);
    const refresh = current.caption !== S.caption || needCut;
    Object.assign(S, current);
    const age = S.age;
    const important = next && (next.kind === 'hatch' || next.d.duel);
    const margin = age < 5 ? 4.5 : age < 8 ? 2 : age < 12 ? 0.35 : -1;
    const nearCut = S.shotLen - S.shotT < 0.44;
    // Prefer a clean edit at the end of a shot. If an event has ended, give
    // the next animal a chance instead of spending 25 seconds on empty flight.
    if (
      next &&
      !fishingPass(S.d) &&
      S.d !== this.nestSubject &&
      ((important && age > 1.8 && next.score > S.score) ||
        ((S.shotT > 3.4 || nearCut) &&
          (next.rank > current.rank + margin || (age > 12 && nearCut && next.score > 2.6) || (age > 19 && !S.d.duel))))
    )
      return this.cutTo(next);
    if (refresh) this.caption(current);
    if (needCut && S.shotT > 2.4) this.newShot();
  }

  cutTo(e) {
    this.recent = [e.d, ...(this.recent || [])].slice(0, 3);
    this.capEl?.classList.remove('in');
    this.story = { ...e, age: 0, shotT: 0, shotLen: 0 };
    this.newShot(true);
    this.caption(e);
  }

  newShot(first = false, retry = false) {
    const S = this.story,
      F = this.frameGuide,
      old = S.shot;
    const previous = retry ? { ...S, blocked: 0, checkT: 0.58 } : null;
    F.sample(S);
    S.heading = F.yaw;
    S.den = F.den;
    S.portrait = this.ctx.camera.aspect < 1;
    S.pan = S.rise = S.panTo = S.riseTo = S.hold = 0;
    const list = S.shots.filter((s) => first || s !== old);
    const firstPick =
      S.d.dive && S.d.dive.leg !== 2 && list.includes('shore')
        ? 'shore'
        : list[Math.floor(Math.random() * list.length)] || S.shots[0];
    const order = [...new Set([firstPick, ...list, 'track', 'orbit', 'crane', ...S.shots])];
    const sign = Math.random() < 0.5 ? -1 : 1;
    S.orbit0 = Math.random() * Math.PI * 2;
    S.shotLen = (this.mod.guide.camera.reduced ? 10 : 6.8) + Math.random() * 3.2;
    S.shotT = 0;
    S.cut = true;
    S.blocked = 0;
    S.checkT = 0.12;
    let best = Infinity;
    let chosen;
    const higher = F.den ? [0, 0.28, 0.65] : [0, 0.34, 0.71, 1.15];
    const offsets = F.den ? [0, 0.25, -0.25, 0.51, -0.51] : [0, 0.46, -0.46, 1.12, -1.12];
    // Test the opening, middle and far end of the move. Start with the
    // director's preferred lens, then try the other shoulder and elevations.
    search: for (const angle of offsets) {
      for (const [i, shot] of order.entries()) {
        for (const lift of higher)
          for (const sideSign of [sign, -sign]) {
            Object.assign(S, { shot, lift, sideSign, angle });
            if (F.den && (i || sideSign !== sign)) continue;
            const start = this.mark(0);
            let score = F.cost(S, start.cam, start.look) + lift * 0.83 + i * 0.19 + Math.abs(angle) * 0.45;
            if (!first && this.cam.distanceToSquared(start.cam) < F.span * F.span * 0.52) score += retry ? 4 : 1.7;
            if (score >= best) continue;
            for (const k of [0.48, 0.91]) {
              const m = this.mark(k);
              score += 0.27 * F.cost(S, m.cam, m.look);
            }
            if (score < best) {
              best = score;
              chosen = { shot, lift, sideSign, angle };
            }
            if (best < 0.12) break search;
          }
        if (best < 1.1) break search;
      }
      if (best < 3.6) break;
    }
    Object.assign(S, chosen);
    // A pair of calves touching noses may briefly overlap from every
    // angle. Do not cut back and forth if the new view is no clearer.
    if (retry) {
      const m = this.mark(0);
      const before = F.cost(S, this.cam, this.look, true),
        after = F.cost(S, m.cam, m.look, true);
      if (after > Math.min(5, before * 0.68) || before - after < 2.5) Object.assign(S, previous);
    }
  }

  caption(e) {
    const el = this.capEl;
    if (!el || this.mod.interact.photo?.saver) return;
    const d = e.d;
    const names = d.duel
      ? [d.duel.rex.displayName, d.duel.def.displayName]
      : [d.displayName || d.owner?.displayName, e.partner?.displayName];
    const latin = [names.filter(Boolean).join(' & '), d.info?.name].filter(Boolean).join(' · ');
    const label = document.createElement('b'),
      sub = document.createElement('i');
    label.textContent = e.caption;
    sub.textContent = latin;
    el.replaceChildren(label, sub);
    clearTimeout(this.capT);
    const show = () => {
      el.classList.add('in');
      this.capT = setTimeout(() => el.classList.remove('in'), 4650);
    };
    if (el.classList.contains('in')) show();
    else this.capT = setTimeout(show, 420);
  }

  mark(k) {
    const S = this.story;
    const sh = SHOTS[S.shot](S.d, this.frameGuide.guide.reduced ? 0.38 : k);
    return this.frameGuide.aim(S, sh);
  }

  // Check the lens position we are moving toward. A small rise or sidestep
  // usually clears a boulder on the bank without interrupting a chase.
  sidestep(k) {
    const S = this.story,
      F = this.frameGuide;
    if (F.den || F.guide.reduced || S.hold > 0 || S.d.nest) return;
    const test = (pan, rise) => {
      const sh = SHOTS[S.shot](S.d, k);
      const { cam, look } = F.aim(S, sh, pan, rise);
      return F.cost(S, cam, look, true);
    };
    const p = S.panTo,
      h = S.riseTo,
      current = test(p, h);
    if (current < 4.5) {
      // As a cliff passes behind the animal, ease back down towards a
      // profile instead of carrying a high angle all the way to a pool.
      if (S.d.sp.flyer && (h > 0 || Math.abs(p) > 0.045)) {
        const pan = Math.abs(p) < 0.09 ? 0 : p * 0.68;
        const low = Math.max(0, h - 0.37);
        if (test(pan, low) < Math.min(3, current + 0.73)) {
          S.panTo = pan;
          S.riseTo = low;
          S.hold = 0.23;
        }
      }
      return;
    }
    let best = current,
      chosen = [p, h];
    for (const [dx, dy] of [
      [0, 0.34],
      [0.23, 0],
      [-0.23, 0],
      [0, 0.76],
      [0.39, 0.32],
      [-0.39, 0.32],
      [0.62, 0],
      [-0.62, 0],
      [0, -0.48],
    ]) {
      const pan = Math.max(-0.75, Math.min(0.75, p + dx));
      const rise = Math.max(0, Math.min(1.2, h + dy));
      const score = test(pan, rise) + Math.abs(dx) * 2.8 + Math.abs(dy);
      if (score < best) {
        best = score;
        chosen = [pan, rise];
      }
      if (best < 1.3) break;
    }
    [S.panTo, S.riseTo] = chosen;
    S.hold = 0.44;
  }

  frame(dt) {
    const S = this.story;
    if (!S) return;
    const F = this.frameGuide,
      step = Math.min(dt, 0.12);
    S.age += dt;
    S.shotT += dt;
    F.sample(S);
    if (S.den !== F.den || S.portrait !== this.ctx.camera.aspect < 1) this.newShot();
    const speed = S.d.sp.flyer ? 12 : 7;
    const turn = Math.atan2(Math.sin(F.yaw - S.heading), Math.cos(F.yaw - S.heading));
    // Tight turns away from a ledge can outpace a telephoto shot. Add a
    // little speed as the angle opens, before a wing passes over the eye.
    const bank = Math.min(0.55, Math.abs(turn) * 1.47);
    const rate = (F.guide.reduced ? 0.38 : S.d.sp.flyer ? 1.63 + bank : 0.72) * step;
    S.heading += Math.max(-rate, Math.min(rate, turn));
    S.checkT -= dt;
    S.hold -= dt;
    const limit = step * (S.d.sp.flyer ? 1.18 : 0.96);
    S.pan += Math.max(-limit, Math.min(limit, S.panTo - S.pan));
    S.rise += Math.max(-1.65 * limit, Math.min(1.65 * limit, S.riseTo - S.rise));
    // A tree or bank at the waterline can also trigger an emergency
    // cut. Keep steering around it during the strike and wait for the
    // first clear wingbeat before allowing either kind of cut.
    const fishing = fishingPass(S.d);
    const due = S.shotT > S.shotLen && !fishing;
    if (!due && S.checkT <= 0 && !S.cut) {
      S.checkT = 0.135;
      this.sidestep(Math.min(1, (S.shotT + 0.31) / S.shotLen));
      const cost = F.cost(S, this.cam, F.centre, true);
      S.blocked = cost >= 7 ? S.blocked + (cost >= 14 ? 2 : 1) : 0;
    }
    if (due || (!fishing && S.blocked >= 5 && S.shotT > 1.58)) this.newShot(false, !due);
    const { cam: want, look, sh } = this.mark(Math.min(1, S.shotT / S.shotLen));
    if (S.cut) {
      this.cam.copy(want);
      this.look.copy(look);
      this.camV.set(0, 0, 0);
      S.cut = false;
    } else if (step > 0) {
      // Analytic spring with a capped orbit speed. A turn changes the
      // animal's heading immediately without swinging the lens through it.
      const k = speed * (0.59 + 0.41 * (sh.follow ?? 0.6));
      const decay = Math.exp(-k * step);
      const delta = this.cam.clone().sub(want);
      const v = this.camV.addScaledVector(delta, k);
      this.cam.copy(delta).addScaledVector(v, step).multiplyScalar(decay).add(want);
      v.multiplyScalar(decay).addScaledVector(this.cam.clone().sub(want), -k);
      this.look.lerp(look, 1 - Math.exp(-step * (speed + 4)));
      const needed = Math.max(want.distanceTo(look) * 0.87, F.distance(this.cam, this.look, sh.fov) * 0.985);
      if (this.cam.distanceToSquared(this.look) < needed * needed) this.cam.sub(this.look).setLength(needed).add(this.look);
    }
    const cam = this.ctx.camera;
    cam.position.copy(this.cam);
    if (!F.guide.reduced) cam.position.y += Math.sin(S.age * 0.7) * 0.003;
    cam.lookAt(this.look);
    F.guide.keepAboveGround(cam, this.look);
    if (cam.fov !== sh.fov) {
      cam.fov = sh.fov;
      cam.updateProjectionMatrix();
    }
  }

  // ------------------------------------------------------------ in and out
  start() {
    if (this.on) return;
    const rig = this.ctx.cameraRig,
      cam = this.ctx.camera;
    this.on = true;
    this.fov0 = cam.fov;
    this.rigUpdate = rig.update;
    rig.update = (dt) => this.frame(dt);
    if (!this.capEl) {
      const css = document.createElement('style');
      css.textContent = `
.jt-cap{position:fixed;left:calc(5vw + var(--sal,0px));bottom:calc(9vh + 18px);max-width:calc(90vw - var(--sal,0px) - var(--sar,0px));text-wrap:balance;z-index:35;pointer-events:none;color:#f6efe2;
  font:400 clamp(15px,2.1vw,24px)/1.25 var(--serif,Georgia,serif);letter-spacing:.02em;text-shadow:0 1px 2px #000,0 0 9px #000d;
  opacity:0;transform:translateY(6px);transition:opacity .48s ease,transform .48s ease}
.jt-cap.in{opacity:1;transform:none}
.jt-cap b{display:block;font-weight:400}
.jt-cap i{display:block;font-size:.62em;letter-spacing:.06em;opacity:.94;margin-top:4px}
.jt-cap::before{position:absolute;z-index:-1;inset:-1.5em -3em;content:'';background:radial-gradient(ellipse at 42% 55%,#08130e88,transparent 68%);pointer-events:none}
@media(max-height:550px){
  .jt-cap{display:flex;flex-wrap:wrap;align-items:baseline;column-gap:13px;font-size:15px;bottom:max(4vh - 9px,var(--sab,0px))}
  .jt-cap i{font-size:11px;margin:0}
}
@media(prefers-reduced-motion:reduce){.jt-cap{transition:none;transform:none}}`;
      document.head.appendChild(css);
      this.capEl = document.createElement('div');
      this.capEl.className = 'jt-cap';
      document.body.appendChild(this.capEl);
    }
    this.story = null;
    this.scan = 0;
    this.direct(0);
  }

  stop() {
    if (!this.on) return;
    this.on = false;
    const rig = this.ctx.cameraRig,
      cam = this.ctx.camera;
    rig.update = this.rigUpdate;
    cam.fov = this.fov0;
    cam.updateProjectionMatrix();
    this.capEl?.classList.remove('in');
    clearTimeout(this.capT);
    this.frameGuide.cast.length = 0;
    this.story = null;
  }

  update(dt) {
    if (!this.on) return;
    this.direct(dt);
  }
}
