import { pressure, wantsRoom, rangeWalk } from './range.js';
import { calfProfile } from './individual.js';
import { settle } from './rest.js';
// Small, local decisions for the residents. A memory is a place and a time, not
// a live pointer to another animal. A predator can lose a trail, and a feeding
// patch can be empty when an animal returns.
import { MathUtils, Vector3 } from 'three';
const { clamp, smoothstep } = MathUtils;
const metre = new Vector3();
const gap = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const angle = (d, p) => Math.atan2(p.x - d.pos.x, p.z - d.pos.z);
const point = (p) => ({ x: p.x, z: p.z });
const range = (x) => clamp(x, 0, 1);
const resting = (d) => d.state === 'sleep' || d.state === 'perch' || d.state === 'soak';
const feeding = (d) => d._eating || d._tear || d.mod.feeding?.foods.some((f) => !f.gone && f.eaters.includes(d) && f.age < 32);
const available = (d) =>
  !d.soc &&
  !d.guarding &&
  !d.rally &&
  !d.leaving &&
  !d._emerging &&
  !d._lean &&
  !feeding(d) &&
  ['idle', 'walk', 'oneshot'].includes(d.state);

// Confidence, curiosity, sociability, pace. Individuals keep the same traits
// when the model loader finishes in a different order, or the visitor returns.
const profiles = {
  Rook: ['Territorial', 0.87, 0.62, 0.11, 0.99],
  Hazel: ['Protective', 0.92, 0.39, 0.96, 0.94],
  Flint: ['Bold', 0.81, 0.75, 0.55, 1.04],
  Cedar: ['Watchful', 0.42, 0.5, 0.87, 1.01],
  Ash: ['Cautious', 0.34, 0.38, 0.85, 0.92],
  Ember: ['Inquisitive', 0.65, 0.92, 0.56, 1.07],
  Willow: ['Patient', 0.76, 0.51, 0.43, 0.93],
  Kite: ['Adventurous', 0.78, 0.9, 0.51, 1.09],
  Skye: ['Observant', 0.48, 0.56, 0.68, 0.96],
};

export class Ecology {
  constructor(mod, rand) {
    this.mod = mod;
    this.rand = rand;
    this.t = 0;
    this.senseIn = 0;
    this.plants = mod.flora.plants.filter((p) => /^(fern|fernlet|horsetail)$/.test(p.kind));
    this.cropped = new Set();
    this.leaders = new Map();
    this.stats = {
      graze: 0,
      browse: 0,
      scavenge: 0,
      catches: 0,
      meals: 0,
      discoveries: 0,
      cover: 0,
      contests: 0,
      stalk: 0,
      chase: 0,
    };
    this.range = { x: mod.den.mouth.x, z: mod.den.mouth.z };
  }

  join(d) {
    if (d.mind || !d.identity) return;
    let h = 31;
    for (const c of d.identity) h = (Math.imul(h, 33) + c.charCodeAt(0)) >>> 0;
    const f = (i) => ((h >>> i) & 255) / 255;
    const [trait, bold, curious, social, pace] = profiles[d.displayName] || calfProfile(d);
    const saved = this.mod.family?.savedNeeds?.[d.identity];
    const recall = (i, fallback) => (Array.isArray(saved) && Number.isFinite(saved[i]) ? range(saved[i] / 100) : fallback);
    d.full = recall(0, d.sp.predator ? 0.32 : d.parent ? 0.54 : 0.31 + 0.33 * f(1));
    d.mind = {
      trait,
      bold,
      curious,
      social,
      pace,
      rank: bold * 0.72 + social * 0.28,
      energy: recall(1, 0.74 + 0.25 * f(14)),
      water: recall(2, 0.57 + 0.39 * f(4)),
      alert: 0,
      food: [],
      safety: null,
      intent: '',
      until: 0,
      territory: 0,
      home: point(d.pos),
      temper: f(2),
      restAt: 0,
      exploreAt: 0,
      fearAt: -60,
    };
    if (d.sp.flyer) d.speed *= pace;
  }

  intent(d, label, seconds = 10) {
    if (!d.mind) return;
    d.mind.intent = label;
    d.mind.until = this.t + seconds;
  }

  update(dt, env) {
    const mod = this.mod;
    for (const d of mod.dinos) this.join(d);
    if (dt <= 0) return;
    this.t += dt;
    const life = mod.ctx.modules.life?.env || {};
    this.heat = smoothstep(life.temp ?? 18, 23, 38);
    this.cold = 1 - smoothstep(life.temp ?? 18, -6, 9);
    this.rain = env.rain;
    this.storm = env.storm;
    this.env = env;
    for (const d of mod.dinos) {
      const b = d.mind;
      if (!b) continue;
      // Activity burns reserves. Panting in hot weather costs more water.
      const fast = d.state === 'flee' || (d.currentName === 'run' && d.speed > 0.08) || d.state === 'takeoff';
      const effort = resting(d)
        ? 0
        : d.sp.flyer
          ? 0.18 + 0.68 * d.flapW
          : fast
            ? 1
            : d.speed > 0.01
              ? 0.42
              : d.soc?.kind === 'play'
                ? 0.68
                : 0.08;
      const still = resting(d) ? 0.026 : d.state === 'idle' || d._eating || d.currentName === 'graze' ? 0.0066 : 0;
      b.energy = range(b.energy + dt * (still - (0.0034 + 0.0014 * this.cold) * effort - (fast ? 0.0019 : 0)));
      d.full = clamp(d.full - dt * (0.0014 + effort * 0.00136) * (1 + this.cold * 0.4) * (d.parent ? 1.18 : 1), 0, 1.15);
      b.water = range(b.water - dt * (0.00123 + 0.00125 * effort) * (1 + 0.55 * this.heat) * (1 - 0.33 * env.rain));
      if (d._atWater || d.state === 'soak' || d.fishHold > 0)
        b.water = range(b.water + dt * (d._atWater ? .24 : .125));
      if (d.inWater > 0.4) b.water = range(b.water + dt * 0.033);
      if (
        d.state === 'walk' &&
        d.parent &&
        !b.alert &&
        !d._emerging &&
        this.t > (b.pauseAt || 0) &&
        this.t > (b.excursion || 0) &&
        (gap(d.parent.pos, d.pos) < d.parent.length * 1.29 || b.energy < 0.17 || d.full < 0.23)
      ) {
        b.pauseAt = this.t + 12 + this.rand() * 10;
        if (d.parent.state !== 'flee' && !feeding(d)) {
          d.rest(0.48);
          d.timer = 1 + this.rand() * 1.7;
          if (gap(d.parent.pos, d.pos) < 2.25) this.young(d);
        }
      }
      if (d.state === 'sleep' || d.state === 'shelter') b.safety = { ...point(d.pos), t: this.t };
      b.alert = Math.max(0, b.alert - dt * 0.084);
      if (b.until < this.t || d.state === 'flee' || d.state === 'sleep') b.intent = '';
      if (d._inspect > 0) d._inspect -= dt;
      if (d.sp.flyer) {
        if (b.energy < 0.3 && d.state === 'fly') d.perchT = Math.min(d.perchT ?? 5, 4);
        if (d.full < 0.28 && b.energy > 0.32 && d.state === 'fly' && !d.fishHold) d.fishT = Math.min(d.fishT ?? 6, 4);
        continue;
      }
      const waiting =
        d === mod.mother && this.mod.family?.young.some((o) => o.k < 0.52 && (gap(d.pos, o.pos) > 1.65 || o.mind?.energy < 0.3));
      d.pace =
        (waiting && d.state === 'walk' ? 0.69 : 1) *
        b.pace *
        (0.81 + 0.19 * smoothstep(b.energy, 0.08, 0.61)) *
        (d._stalk ? 0.64 : 1);
      if (d.currentName === 'graze' || d.currentName === 'browse') this.harvest(d);
      else d._bitClip = null;
    }
    this.regrow(dt, life);
    if ((this.senseIn -= dt) > 0) return;
    this.senseIn = 0.37;
    this.observe();
    this.herds();
  }

  // Context multiplies existing species preferences. Keep quiet moments even in
  // a busy herd, and preserve the interests of animals without a matching clip.
  weigh(d, opts) {
    const b = d.mind;
    if (!b) return;
    const hunger = 1 - range(d.full),
      travel = 0.48 + b.energy * 0.7;
    for (const entry of opts) {
      const k = entry[0];
      if (k === 'hunt') entry[1] *= hunger * hunger * 2.45 * travel * (b.energy < 0.24 ? 0.04 : 1);
      if (k === 'graze' || k === 'browse') entry[1] *= 0.12 + hunger * hunger * 3.2;
      if (k === 'drink') entry[1] *= 0.025 + Math.pow(1 - b.water, 3) * 9.3;
      if (k === 'alert' || k === 'threat') entry[1] *= 0.32 + b.alert * 2.2 + b.bold * 0.37;
      if (k === 'wander' || k === 'trail')
        entry[1] *= (k === 'trail' ? 0.61 : 1.22) * travel * (0.54 + b.curious) * (0.92 - this.storm * 0.48);
      if (k === 'yawn') entry[1] *= 0.52 + (1 - b.energy) * 2.6;
      if (k === 'cool') entry[1] *= 1 + 0.6 * this.heat;
      if (k === 'dustbath') entry[1] *= 1 - this.rain;
    }
  }

  decide(d) {
    const b = d.mind,
      mod = this.mod;
    if (!b || !available(d)) return false;
    if (d === mod.mother && mod.family?.young.length && this.t > (b.waitUntil || 0)) {
      const calf = mod.family.young.find((o) => o.k < 0.65 && (gap(d.pos, o.pos) > 1.8 || o.mind?.energy < 0.3));
      if (calf && b.alert < 0.12) {
        b.waitUntil = this.t + 24;
        d._focus = { pos: calf.root.position, height: calf.height, until: this.t + 6.5 };
        d.timer = 5.4;
        this.intent(d, 'Waiting for ' + calf.displayName, 5.3);
        if (gap(d.pos, calf.pos) > 3.5) {
          const h = angle(calf, d.pos);
          const t = d.layer.nearestOpen(calf.pos.x + Math.sin(h) * 1.2, calf.pos.z + Math.cos(h) * 1.2);
          if (t && d.goTo(t.x, t.z)) this.intent(d, 'Checking on ' + calf.displayName, 15);
        }
        return true;
      }
    }
    if (b.energy < 0.26 && d.actions.rest && !b.alert && this.t > b.restAt) {
      b.restAt = this.t + 62;
      const nap = () => settle(d,1.3,20+this.rand()*13);
      if (b.safety && gap(d.pos, b.safety) < 3 && gap(d.pos, b.safety) > 0.36 && d.goTo(b.safety.x, b.safety.z, nap))
        this.intent(d, 'Returning to shelter', 16);
      else nap();
      return true;
    }
    if (d.full < 0.29 && !d.sp.predator && !d.parent && this.t > (b.foodAt || 0)) {
      b.foodAt = this.t + 12;
      if (d.sp.tooBig) {
        const tree = mod.nearTree(d);
        if (tree && gap(tree, d.pos) < 1.25) {
          d.state = 'turn';
          d.turnTo = angle(d, { x: tree.tx, z: tree.tz });
          d.turnThen = () => {
            d.oneShot('browse');
            d.cropT = 1.6;
            d.browseDip = tree.dip || 0;
          };
          this.intent(d, 'Reaching into the canopy', 9);
        } else d.act('browse');
      } else if (d.full < 0.16 || !this.forage(d)) d.oneShot('graze');
      return true;
    }
    if (b.water < 0.34 && this.t > (b.drinkAt || 0)) {
      b.drinkAt = this.t + 35;
      d.act('drink');
      if (d.state === 'walk') this.intent(d, 'Heading to water', 25);
      return true;
    }
    if (d.sp.predator && this.scavenge(d)) return true;
    if (d.sp.predator && this.t > b.territory && d.full > 0.34 && this.rand() < 0.31) {
      b.territory = this.t + 66;
      const t = d.layer.nearestOpen(this.range.x + (this.rand() - 0.5) * 2.25, this.range.z + 0.44);
      if (t && d.goTo(t.x, t.z, () => d.oneShot('sniff') || d.rest())) {
        this.intent(d, 'Patrolling the den', 24);
        return true;
      }
    }
    // Once immediate needs are met, prefer vacant ground to converging
    // on the same crossing. Keep calves with their mother.
    if (wantsRoom(d, this.t) && rangeWalk(d, this.rand, true)) {
      this.intent(d, d.sp.predator ? 'Patrolling' : 'Exploring', 14);
      return true;
    }
    const lead = this.leaders.get(d.sp.id);
    if (
      d.sp.herd &&
      lead &&
      lead !== d &&
      gap(lead.pos, d.pos) > 5.17 &&
      gap(lead.pos, b.home) < 4.1 &&
      this.rand() < b.social * 0.44
    ) {
      const a = lead.heading + Math.PI + (b.temper - 0.5) * 1.6;
      const t = d.layer.nearestOpen(lead.pos.x + Math.sin(a) * 1.45, lead.pos.z + Math.cos(a) * 1.45);
      if (t && pressure(d, t.x, t.z) < 1.7 && d.goTo(t.x, t.z)) {
        this.intent(d, 'Rejoining ' + lead.displayName, 19);
        return true;
      }
    }
    if (b.exploreAt < this.t && b.alert < 0.16 && this.rand() < b.curious * 0.26) {
      b.exploreAt = this.t + 27;
      const near = mod.dinos.filter((o) => o !== d && !o.sp.predator && gap(d.pos, o.pos) < 2.8 && !o.leaving);
      const where = near[Math.floor(this.rand() * near.length)];
      if (where) {
        d._focus = { pos: where.root.position, height: where.height, until: mod.clock + 4.1 };
        d._inspect = 3.8;
        d.timer = 4;
        this.intent(d, 'Watching ' + where.displayName, 3.9);
        this.stats.discoveries++;
        return true;
      }
    }
    return false;
  }

  // Grazers aim their muzzle, not the centre of their body, at a living fern.
  // A fresh patch can be remembered, but only seen by a nearby animal.
  forage(d) {
    const b = d.mind;
    if (!b || !d.actions.graze || d.guarding || d.parent || feeding(d)) return false;
    const reach = d.length * 0.5,
      forward = { x: d.pos.x + Math.sin(d.heading) * reach, z: d.pos.z + Math.cos(d.heading) * reach };
    const memo = b.food.find((p) => this.t - p.t < 140 && p.kind === 'green');
    let best = Infinity,
      target;
    for (const p of this.plants) {
      if ((p.growth ?? 1) < 0.54 || p.y < 0.01 || p.H < 0.065) continue;
      const dist = gap(d.pos, p),
        seen = memo && gap(p, memo) < 0.43;
      if (dist > (seen ? 3.9 : 2.4) || (this.mod.predator && !resting(this.mod.predator) && gap(this.mod.predator.pos, p) < 1.62))
        continue;
      const score =
        gap(forward, p) * 0.76 + Math.abs(dist - reach) * 0.35 + (1 - (p.growth ?? 1)) * 0.49 - (seen ? 0.36 : 0) - p.H * 0.22;
      if (score >= best) continue;
      const dir = angle(d, p),
        x = p.x - Math.sin(dir) * reach,
        z = p.z - Math.cos(dir) * reach;
      if (!d.layer.walkable(x, z) || !d.clearOfGlass(x, z)) continue;
      const total = score + pressure(d, x, z) * 0.44;
      if (total >= best) continue;
      best = total;
      target = { p, x, z, seen };
    }
    if (!target) return false;
    const { p, x, z, seen } = target;
    const eat = () => {
      d._forage = p;
      d.oneShot('graze');
      this.intent(d, 'Grazing', d.timer);
    };
    const face = () => {
      if ((p.growth ?? 1) < 0.31) {
        d.rest();
        return;
      }
      if (Math.abs(Math.atan2(Math.sin(angle(d, p) - d.heading), Math.cos(angle(d, p) - d.heading))) < 0.27) return eat();
      d.state = 'turn';
      d.turnTo = angle(d, p);
      d.turnThen = eat;
    };
    if (gap(d.pos, target) < 0.15) {
      face();
      return true;
    }
    if (d.goTo(x, z, face)) {
      this.intent(d, seen ? 'Revisiting a patch' : 'Seeking ferns', 16);
      d._focus = { pos: p, height: 0.03, until: this.mod.clock + 4.2 };
      return true;
    }
    return false;
  }

  remember(d, pos, kind) {
    const b = d.mind;
    if (!b) return;
    b.food = [{ ...point(pos), kind, t: this.t }, ...b.food.filter((o) => gap(o, pos) > 0.31)].slice(0, 4);
  }

  harvest(d) {
    if (!d.current || d._eating || (d._bitClip === d.current && d.current.time >= d._bitTime)) return;
    d._bitClip = null;
    const phase = d.current.time / d.current.getClip().duration;
    if (phase < 0.34 || phase > 0.72 || !d.headBone) return;
    d._bitClip = d.current;
    d._bitTime = d.current.time;
    const mouth = d.headBone.getWorldPosition(metre);
    if (d.currentName === 'browse') {
      d.full = range(d.full + 0.28);
      d.mind.water = range(d.mind.water + 0.12);
      this.remember(d, mouth, 'crown');
      this.stats.browse++;
      if (this.t > (this.leafFallAt || 0) && this.mod.feeding && this.mod.feeding.foods.length < 5) {
        const t = this.mod.layers.triceratops.nearestOpen(mouth.x, mouth.z);
        if (t && gap(mouth, t) < 0.68) {
          this.leafFallAt = this.t + 92;
          this.mod.feeding.add('ferns', new Vector3(t.x, mouth.y - 0.09, t.z), { source: d });
        }
      }
      return;
    }
    const reach = d.length * d.grow * 0.108;
    const muzzle = { x: mouth.x + Math.sin(d.heading) * reach, z: mouth.z + Math.cos(d.heading) * reach };
    let crop = null,
      dist = 0.18 + d.k * 0.175;
    for (const p of this.plants) {
      const diff = gap(muzzle, p);
      if (diff < dist && (p.growth ?? 1) > 0.35) {
        crop = p;
        dist = diff;
      }
    }
    if (!crop && d._forage && (d._forage.growth ?? 1) > 0.35 && gap(muzzle, d._forage) < 0.52) crop = d._forage;
    d._forage = null;
    const at = crop
      ? metre.set(crop.x, crop.y + crop.H * 0.68, crop.z)
      : metre.set(muzzle.x, this.mod.ctx.terrain.height(muzzle.x, muzzle.z) + 0.055, muzzle.z);
    if (at.y < 0.005 || this.mod.ctx.terrain.lakeMask(at.x, at.z) > 0.58) return;
    if (crop) {
      crop.growth = Math.max(0.19, (crop.growth ?? 1) - 0.56);
      crop.renderGrowth ??= 1;
      this.cropped.add(crop);
      this.remember(d, crop, 'green');
    }
    this.mod.effects.bits?.(at, 0x7e913b, 3);
    this.mod.voice.play('crop', at, 0.5);
    d._chew = 0.94;
    d.full = range(d.full + (crop ? 0.211 : 0.125));
    d.mind.water = range(d.mind.water + (crop ? 0.104 : 0.069));
    this.stats.graze++;
  }

  regrow(dt, seasons) {
    if (!this.cropped.size) return;
    const rate = (1 + 0.83 * this.rain + 0.42 * (seasons.spring || 0) - 0.66 * this.cold) / 128;
    for (const p of this.cropped) {
      p.growth = Math.min(1, p.growth + dt * rate);
      p.renderGrowth += (p.growth - p.renderGrowth) * (1 - Math.exp(-dt * 6));
      if (Math.abs((p.drawn ?? 1) - p.renderGrowth) > 0.01 || p.growth === 1) {
        p.drawn = p.growth === 1 ? 1 : p.renderGrowth;
        const M = p.matrices,
          idx = 16 * p.i;
        if (M) {
          p.baseSize ??= [M.array[idx], M.array[idx + 5], M.array[idx + 10], M.array[idx + 2], M.array[idx + 8]];
          const side = 0.58 + 0.42 * p.drawn;
          M.array[idx] = p.baseSize[0] * side;
          M.array[idx + 5] = p.baseSize[1] * p.drawn;
          M.array[idx + 10] = p.baseSize[2] * side;
          M.array[idx + 2] = p.baseSize[3] * side;
          M.array[idx + 8] = p.baseSize[4] * side;
          M.needsUpdate = true;
        }
      }
      if (p.growth === 1) this.cropped.delete(p);
    }
  }

  // A bird's discarded scraps remain at the bank for the predator to find.
  // Remains don't summon the rex from the far end of the enclosure.
  catch(d, at, handFed) {
    if (!d.mind) return;
    d.full = range(d.full + 0.31);
    d.mind.energy = range(d.mind.energy + 0.045);
    this.stats.catches++;
    const m = this.mod;
    if (
      !m.predator ||
      !m.feeding ||
      this.t < (this.scrapAt || 0) ||
      m.feeding.foods.length >= 4 ||
      m.feeding.foods.some((f) => f.remains && !f.gone)
    )
      return;
    this.scrapAt = this.t + 90;
    // Carry the catch out of the dive. The remains fall along the
    // bird's actual path, which may cross either bank of the pool.
    m.later(2.74, () => {
      if (m.feeding.foods.length >= 4 || !d.root.visible) return;
      const drop = d.headBone?.getWorldPosition(metre) || d.pos || at;
      const bank = m.predator.layer.nearestOpen(drop.x, drop.z);
      if (!bank || gap(bank, drop) > 1.55) return;
      const t = new Vector3(bank.x, m.ctx.terrain.height(bank.x, bank.z) + 0.021, bank.z);
      const f = m.feeding.add('meat', t, { source: d, remains: true });
      f.handFed = handFed;
      const r = m.predator;
      if (available(r) && !r.prey && r.full < 0.65 && gap(r.pos, t) < 3.8) this.scavenge(r);
    });
  }

  scavenge(d) {
    const m = this.mod;
    if (!m.feeding || !d.sp.predator || !d.mind || d.full > 0.64) return false;
    // Small scraps have a short scent trail. An earlier failed
    // approach shouldn't send the hunter back to the same bottleneck.
    const nose = d.full < 0.18 ? 3.88 : d.full < 0.36 ? 3.17 : 2.43;
    const f = m.feeding.foods.find(
      (o) => o.remains && !o.gone && o.landed && gap(d.pos, o.p) < nose && !(o.retry > this.t) && !(o.visits >= 2),
    );
    if (!f) return false;
    const ok = m.feeding.approach(d, f, () => {
      if (f.gone || gap(f.p, d.pos) > d.length * 0.8) {
        d.rest();
        return;
      }
      m.feeding.tear(d, f);
      this.stats.scavenge++;
      this.remember(d, f.p, 'scraps');
      m.guide.signal('scraps', d.displayName + ' found leftovers', d, 2);
    });
    if (!ok) return false;
    f.retry = this.t + 35;
    f.visits = (f.visits || 0) + 1;
    if (!f.eaters.includes(d)) f.eaters.push(d);
    d.gait = 'walk';
    d._scavenge = f;
    this.intent(d, 'Following a scent', 23);
    return true;
  }

  // Limited view and hearing. Hard terrain and dense tree trunks hide an animal.
  sees(d, o, reach = 4.4) {
    const p = d.pos,
      q = o.pos,
      dist = gap(p, q);
    if (dist < 0.8) return true;
    if (dist > reach) return false;
    const look = d.heading + (d.flex?.headYaw || 0) * 0.61;
    if (Math.cos(angle(d, q) - look) < (d.sp.predator ? -0.12 : -0.53)) return false;
    const y0 = d.root.position.y + d.height * d.grow * 0.67,
      y1 = o.root.position.y + o.height * o.grow * 0.61;
    for (let i = 1; i < 8; i++) {
      const k = i * 0.125,
        x = p.x + (q.x - p.x) * k,
        z = p.z + (q.z - p.z) * k,
        h = y0 + (y1 - y0) * k;
      if (this.mod.ctx.terrain.height(x, z) > h - 0.02) return false;
      const cell = this.mod.trunkGrid.get(Math.floor(x * 2) + ',' + Math.floor(z * 2));
      if (cell?.some((t) => h < t.crownY && (x - t.x) ** 2 + (z - t.z) ** 2 < (t.r + 0.064) ** 2)) return false;
    }
    return true;
  }

  observe() {
    const m = this.mod,
      r = m.predator;
    if (!r?.mind) return;
    const sight = 1 - 0.27 * this.rain - 0.44 * this.env.night;
    const alarm = [];
    for (const d of m.walkers) {
      const b = d.mind;
      if (!b || d === r || d.leaving) continue;
      b.seesRex = !resting(r) && this.sees(d, r, 4.65 * sight);
      const dist = gap(d.pos, r.pos);
      const loud = (r.gait === 'run' && !r._stalk && r.speed > 0.24) || r.currentName === 'roar';
      const heard = dist < (loud ? 3.15 : r._stalk ? 0.94 : 1.54) * (0.94 - 0.36 * this.storm) && !resting(r);
      if ((heard || b.seesRex) && d.state !== 'sleep') {
        b.lastDanger = { ...point(r.pos), t: this.t };
        b.alert = Math.max(b.alert, range((4.4 - dist) * 0.29));
        if ((r.state === 'hunt' || loud) && dist < 3.1) alarm.push(d);
      }
      if (r.prey === d && this.sees(r, d, 5.7 * sight)) r.mind.trail = { ...point(d.pos), t: this.t };
    }
    for (const witness of alarm)
      for (const d of m.walkers) {
        if (!d.mind || d.sp !== witness.sp || d === witness || gap(d.pos, witness.pos) > 2.3) continue;
        d.mind.alert = Math.max(0.64, d.mind.alert);
        d.mind.lastDanger = witness.mind.lastDanger;
        if (d.state === 'idle') d._focus = { pos: witness.root.position, height: witness.height, until: m.clock + 1.3 };
      }
    if (r.state === 'hunt' && r.prey && !m.duel) this.defend(r);
    if (r.state !== 'hunt') r._stalk = false;
    if (r._scavenge?.gone || (r._scavenge && !r._eating && r.state !== 'walk')) r._scavenge = null;
  }

  alerted(d) {
    const b = d.mind;
    return !b || b.seesRex || (b.lastDanger && this.t - b.lastDanger.t < 4);
  }

  defend(rex) {
    const m = this.mod,
      n = m.nest,
      mother = m.mother;
    if (!n || !mother || this.t < (rex.mind.repelled || 0)) return;
    const calves = m.family?.young || [];
    const danger = calves.find((d) => gap(d.pos, rex.pos) < 2.48) || (!n.done && gap(n.site, rex.pos) < 2.75 ? n : null);
    if (!danger && !rex.prey?.parent) return;
    const at = danger === n ? n.site : danger?.pos || mother.pos;
    const defenders = m.walkers.filter(
      (d) =>
        d.sp === mother.sp &&
        !d.parent &&
        !d.leaving &&
        d.state !== 'sleep' &&
        !d.soc &&
        gap(d.pos, at) < 3.35 &&
        d.actions.threat &&
        !d._eating &&
        !!d.mind,
    );
    const score = (d) => gap(d.pos, rex.pos) - d.mind.bold * 0.87 - (d === mother ? 0.28 : 0);
    const guard = defenders.sort((a, b) => score(a) - score(b))[0];
    if (!guard) return;
    if (gap(guard.pos, rex.pos) < 2.65) {
      guard.heading = angle(guard, rex.pos);
      m.standoff(guard, rex);
      rex.mind.repelled = this.t + 68;
      guard.mind.rank += 0.12;
    } else if (!guard.mind.intercept || this.t > guard.mind.intercept) {
      guard.mind.intercept = this.t + 5;
      const h = angle(rex, at);
      const t = guard.layer.nearestOpen(at.x - Math.sin(h) * 0.96, at.z - Math.cos(h) * 0.96);
      if (t && guard.goTo(t.x, t.z, null, 'run')) this.intent(guard, 'Protecting the young', 6);
    }
  }

  cover(def, rex) {
    const m = this.mod;
    if (!m.family || def.sp !== m.mother.sp) return;
    this.stats.cover++;
    for (const [i, d] of m.family.young.entries()) {
      if (d._emerging || gap(d.pos, def.pos) > 4.5) continue;
      const h = angle(rex, def.pos) + (i - 1) * 0.55;
      const t = d.layer.nearestOpen(def.pos.x + Math.sin(h) * (1 + d.k * 0.46), def.pos.z + Math.cos(h) * (1 + d.k * 0.46));
      if (
        t &&
        d.goTo(
          t.x,
          t.z,
          () => {
            d.rest();
            d.timer = 3;
          },
          'run',
        )
      ) {
        d._coverUntil = this.t + 8;
        d.mind.alert = 1;
        this.intent(d, 'Taking cover', 8);
      }
    }
  }

  prey(r) {
    const m = this.mod;
    const targets = m.walkers.filter(
      (d) => !d.sp.predator && !d.sp.tooBig && !d.parent && !d.leaving && d.state !== 'sleep' && !d.soc && d.root.visible,
    );
    const score = (d) => {
      let cost = gap(r.pos, d.pos);
      const nearby = m.walkers.filter((o) => o !== d && o.sp === d.sp && !o.parent && gap(d.pos, o.pos) < 1.7);
      cost += nearby.length * 0.56 + (d.mind?.energy || 0) * 0.32;
      if (d.mind?.seesRex) cost += 0.51;
      if (!this.sees(r, d, 5.5)) cost += 0.83;
      if (r.mind?.lastRival === d.identity) cost += 1.37;
      return cost;
    };
    return targets.map((d) => ({ d, c: score(d) })).sort((a, b) => a.c - b.c)[0]?.d;
  }

  beginHunt(d, prey) {
    this.stats.stalk++;
    d._stalk = true;
    d._trailWalk = false;
    d._heldCorner = 0;
    d.gait = 'walk';
    d.search = { side: this.rand() < 0.5 ? -1 : 1, started: this.t, committed: false, freeze: 0, lost: 0, fail: 0 };
    d.mind.trail = { ...point(prey.pos), t: this.t };
  }

  hunt(r, dt) {
    const prey = r.prey,
      S = r.search;
    if (
      !prey ||
      !prey.mind ||
      !S ||
      r.deterred ||
      r.huntT <= 0 ||
      prey.leaving ||
      r.mind.energy < 0.12 ||
      r.full > 0.86 ||
      S.fail >= 3 ||
      r._heldCorner > 1.5
    ) {
      const roar = !!r.deterred || (S?.committed && !S?.lost);
      r._stalk = false;
      r._heldCorner = 0;
      r.prey = null;
      r.search = null;
      r.deterred = null;
      r.path = null;
      r.speed = 0;
      r.huntCool = this.mod.clock + 20 + this.rand() * 26;
      r.oneShot(roar ? 'roar' : 'sniff', 0.45) || r.rest(0.58);
      return;
    }
    r.huntT -= dt;
    const dist = gap(prey.pos, r.pos);
    const aware = this.alerted(prey);
    const trail = r.mind.trail;
    const elapsed = this.t - S.started,
      memory = this.t - trail.t;
    if (!S.committed && (dist < 1.82 || (dist < 2.86 && aware) || (elapsed > 10 && dist < 3.42))) {
      S.committed = true;
      r._stalk = false;
      r.replan = 0;
      this.stats.chase++;
    }
    S.lost = memory > 5.8;
    if (!S.committed && !S.paused && elapsed > 2.5 && dist > 2.5 && !aware) {
      S.paused = true;
      S.freeze = 0.75 + this.rand() * 0.85;
    }
    if (S.freeze > 0 && !S.committed) {
      S.freeze -= dt;
      r.speed = Math.max(0, r.speed - dt * 0.42);
      r._inspect = 0.4;
      r.play('idle', 0.52);
      return;
    }
    if (dist < r.length * 0.52 || (S.lost && (gap(r.pos, trail) < 0.36 || memory > 9))) {
      r.huntT = 0;
      if (!S.lost) {
        r.mind.lastRival = prey.identity;
        prey.mind.alert = 1;
      }
      return;
    }
    r.gait = S.committed && !S.lost ? 'run' : 'walk';
    r.replan -= dt;
    if (r.replan <= 0 || (!r.path && r.replan <= 0.16)) {
      r.replan = S.committed ? 0.84 : 1.7;
      let x = trail.x,
        z = trail.z;
      if (memory < 1 && S.committed) {
        const lead = clamp(prey.speed * 0.96, 0, 0.37);
        x += Math.sin(prey.heading) * lead;
        z += Math.cos(prey.heading) * lead;
      } else if (!S.committed && memory < 3) {
        const h = angle(r, trail) + Math.PI;
        const arc = clamp(dist * 0.27, 0.68, 1.23);
        x += Math.sin(h + S.side * 0.68) * arc;
        z += Math.cos(h + S.side * 0.68) * arc;
      }
      const t = r.layer.nearestOpen(x, z);
      const path = t && r.layer.path(r.pos.x, r.pos.z, t.x, t.z);
      if (path && path.length > 1) {
        r.path = path;
        r.pathIdx = 1;
        S.fail = 0;
      } else S.fail++;
    }
    if (r.path) r.walkStep(dt, true);
    else {
      r.speed = Math.max(0, r.speed - dt * 0.54);
      r.play('idle', 0.34);
    }
  }

  // A good grazing spot can be defended for a while. Yesterday's winner can
  // yield to a better-rested rival. Calves and nesting adults don't compete.
  herds() {
    const m = this.mod;
    for (const id of ['triceratops', 'stegosaurus']) {
      const herd = m.walkers.filter((d) => d.sp.id === id && !d.leaving && d.mind && !d.parent);
      if (!herd.length) continue;
      const score = (d) =>
        d.mind.rank * 0.52 +
        d.mind.energy * 0.29 +
        d.mind.social * 0.14 +
        (this.leaders.get(id) === d ? 0.042 : 0) -
        (d.guarding ? 0.35 : 0);
      const lead = herd.sort((a, b) => score(b) - score(a))[0];
      this.leaders.set(id, lead);
      for (const d of herd) {
        const b = d.mind;
        b.leader = lead;
        if (d.currentName === 'graze' && !d._eating && !d.guarding && !b.patch) b.patch = { ...point(d.pos), until: this.t + 38 };
        if (b.patch && this.t > b.patch.until) b.patch = null;
        if (!b.patch || !available(d) || gap(d.pos, b.patch) > 1.28 || b.alert > 0.1 || this.t < (this.clashAt ?? 28)) continue;
        const rival = herd.find(
          (o) => o !== d && available(o) && !o.mind.alert && gap(o.pos, b.patch) < 1.48 && gap(o.pos, d.pos) < 1.51,
        );
        if (!rival) continue;
        this.contest(d, rival);
      }
    }
  }

  contest(a, b) {
    const m = this.mod;
    const force = (d) => d.mind.rank * 0.35 + d.mind.energy * 0.32 + d.mind.bold * 0.19 + (1 - d.full) * 0.14 + this.rand() * 0.33;
    const [winner, other] = force(a) + 0.07 > force(b) ? [a, b] : [b, a];
    const heading = angle(winner, other.pos);
    const spot = other.layer.nearestOpen(other.pos.x + Math.sin(heading) * 1.28, other.pos.z + Math.cos(heading) * 1.28);
    if (!spot || gap(spot, other.pos) < 0.4) return;
    this.clashAt = this.t + 65;
    this.stats.contests++;
    winner.mind.rank = range(winner.mind.rank + 0.14);
    other.mind.rank = range(other.mind.rank - 0.11);
    this.leaders.set(winner.sp.id, winner);
    winner.mind.patch = { ...point(winner.pos), until: this.t + 44 };
    other.mind.patch = null;
    winner._focus = { pos: other.root.position, height: other.height, until: m.clock + 3.8 };
    winner.heading = heading;
    winner.speed = 0;
    winner.oneShot(winner.actions.threat ? 'threat' : 'alert', 0.45);
    other.speed = 0;
    other.oneShot('alert', 0.42) || other.rest();
    this.intent(winner, 'Defending a patch', 5);
    this.intent(other, 'Giving way', 7);
    m.guide.signal('contest', winner.displayName + ' claims a feeding patch', winner, 2);
    m.later(1.7, () => {
      if (available(other) && m.walkers.includes(other)) other.goTo(spot.x, spot.z);
    });
  }

  // Youngsters explore within sight of the parent and return to the far flank
  // during an alarm. Small calves need the guardian to wait at a crossing.
  young(d) {
    if (!d.parent || !d.mind || d.mind.alert > 0.1 || d._emerging || d.parent.state === 'flee' || d.state !== 'idle') return false;
    const m = d.parent,
      dist = gap(m.pos, d.pos);
    const b = d.mind;
    if (d.k < 0.19 || (dist > 2.7 + d.k && b.energy > 0.17 && d.full > 0.26)) return false;
    if (b.energy < 0.3 && d.actions.rest) {
      return settle(d,.7,12+this.rand()*6);
    }
    if (b.water < 0.41 && this.t > (b.drinkAt || 0) && d.k > 0.33) {
      b.drinkAt = this.t + 28;
      d.act('drink');
      if (d.state === 'walk') {
        b.excursion = this.t + 28;
        d.replanT = 28;
        this.intent(d, 'Going for a drink', 25);
        return true;
      }
    }
    if ((d.full < 0.37 || (d.full < 0.59 && this.rand() < 0.63)) && d.actions.graze) return d.oneShot('graze');
    if (d.k > 0.36 && this.rand() < d.mind.curious * 0.53) {
      const a = this.rand() * Math.PI * 2;
      const t = d.layer.nearestOpen(m.pos.x + Math.sin(a) * (1.1 + d.k * 1.66), m.pos.z + Math.cos(a) * (1.1 + d.k * 1.66));
      if (t && d.goTo(t.x, t.z)) {
        d.replanT = 4.5 + d.k * 5;
        this.intent(d, 'Exploring nearby', d.replanT);
        return true;
      }
    }
    return false;
  }
}
