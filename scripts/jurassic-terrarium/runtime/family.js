// A bounded Triceratops family. Time advances while the terrarium is running.
// Only the clutch clock, ancestry and the animals' own needs are saved locally.
import { MathUtils } from 'three';
import { markings } from './individual.js';

const KEY = 'jez237.jurassic.family.v1';
function readFamily() {
  const entry = localStorage.getItem(KEY);
  if (!entry) return null;
  try {
    return JSON.parse(entry);
  } catch {
    return null;
  }
}
const NAMES = [
  ['Hazel', 'Flint', 'Cedar'],
  ['Pip', 'Fern', 'Bean'],
  ['Juniper', 'Reed', 'Briar'],
  ['Acorn', 'Clay', 'Wren'],
  ['Ivy', 'Russet', 'Drift'],
  ['Holly', 'Mica', 'Sprig'],
  ['Maple', 'Glen', 'Bud'],
  ['Myrtle', 'Thorn', 'Rowan'],
  ['Sage', 'Stone', 'Moss'],
];
const grownAt = 440;
const { clamp, smoothstep } = MathUtils;
const tri = (d) => d.sp.id === 'triceratops';
const label = (gen, i) => NAMES[(gen - 1) % NAMES.length][i] + (gen > NAMES.length ? ' ' + Math.ceil(gen / NAMES.length) : '');
const youngest = (n) => n.t - n.eggs[n.eggs.length - 1].at;

export class Family {
  constructor(mod, params, rand) {
    this.mod = mod;
    this.nest = mod.nest;
    this.rand = rand;
    this.generation = 1;
    this.saveIn = 12;
    this.history = [];
    this.canSave = !params.has('hatch') && !params.has('seed') && !params.has('debug');
    this.adults = mod.walkers.filter(tri);
    this.young = [];
    const n = this.nest;
    if (this.canSave) {
      try {
        const data = readFamily();
        if (
          data?.v === 1 &&
          Number.isSafeInteger(data.g) &&
          data.g > 0 &&
          data.g < 1000000 &&
          Array.isArray(data.eggs) &&
          data.eggs.length === n.eggs.length &&
          data.eggs.every((e, i) => Number.isFinite(e) && e >= 20 && e < 210 && (!i || e >= data.eggs[i - 1])) &&
          Number.isFinite(data.t) &&
          data.t >= 0 &&
          data.t < 3000
        ) {
          this.generation = data.g;
          n.t = data.t;
          n.hatchAt = data.eggs[0];
          n.eggs.forEach((egg, i) => {
            egg.at = data.eggs[i];
          });
          this.savedNeeds = data.needs;
        }
      } catch {
        this.canSave = false;
      }
      window.addEventListener('pagehide', () => this.save());
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) this.save();
      });
    }
    for (let i = Math.max(1, this.generation - 3); i < this.generation; i++) this.history.push(label(i, 0));
    this.adults.forEach((d, i) => this.name(d, this.generation, i));
  }

  name(d, g, i) {
    d.generation = g;
    d.identity = 'triceratops-' + g + '-' + i;
    d.displayName = label(g, i);
    d.parentName = g > 1 ? label(g - 1, 0) : null;
    d.cohort = i;
    markings(d, i, g);
  }

  save() {
    if (!this.canSave || !this.mod.loadDone) return;
    try {
      const n = this.nest;
      const needs = {};
      for (const d of this.mod.dinos)
        if (d.mind && d.identity) {
          needs[d.identity] = [d.full, d.mind.energy, d.mind.water].map((x) => Math.round(clamp(x || 0, 0, 1) * 100));
        }
      const entry = { v: 1, g: this.generation, t: Math.min(n.t, 1500), eggs: n.eggs.map((e) => e.at), needs };
      const prior = readFamily();
      if (prior?.v === 1 && (prior.g > entry.g || (prior.g === entry.g && prior.t > entry.t + 0.1))) return;
      localStorage.setItem(KEY, JSON.stringify(entry));
    } catch {
      this.canSave = false;
    }
  }

  restore() {
    const n = this.nest,
      m = this.mod;
    for (let i = 0; i < n.eggs.length; i++) {
      const e = n.eggs[i];
      if (n.t < e.at || !n.t) break;
      e.done = true;
      e.mesh.visible = false;
      n.hatched++;
      const heading = [-0.87, 1.5, 2.75][i],
        a = Math.min(1, (n.t - e.at) / 80);
      const at = m.mother.pos.clone();
      at.x += Math.sin(heading) * (0.41 + a * 0.85);
      at.z += Math.cos(heading) * (0.41 + a * 0.85);
      const spot = m.mother.layer.nearestOpen(at.x, at.z);
      if (spot) {
        at.x = spot.x;
        at.z = spot.z;
      }
      m.hatchling(at, e.a, true);
    }
    if (n.done) m.mother.guarding = null;
    this.restored = this.young.length > 0;
  }

  born(d) {
    const i = this.young.length;
    this.name(d, this.generation + 1, i);
    this.young.push(d);
    d.bornAt = this.nest.eggs[i].at;
    d.followSide = [-0.84, 0.78, -0.35][i];
    d.birth = {
      k: d.k,
      length: d.length,
      height: d.height,
      front: d.front / d.grow,
      back: d.back / d.grow,
      side: d.side / d.grow,
      pushR: d.pushR,
      seg: d.segLen,
      step: d.stepSize,
      pick: d.pickRadius,
    };
    this.grow(d);
    this.saveIn = 0;
  }

  grow(d) {
    const age = (d.youngAge = Math.max(0, this.nest.t - d.bornAt)),
      b = d.birth;
    const scale = 0.22 + 0.78 * smoothstep(age, 21, grownAt);
    const k = scale / b.k;
    const unroll = d._emerging > 0 ? 0.49 + 0.51 * smoothstep(age, 0, 0.83) : 1;
    d.grow = (0.45 + 0.55 * smoothstep(age, 0, 26)) * unroll;
    d.model.scale.setScalar((d.feet.birthScale * scale * d.grow) / (b.k * 0.45));
    d.k = scale;
    d.length = b.length * k;
    d.height = b.height * k;
    d.front = b.front * k * d.grow;
    d.back = b.back * k * d.grow;
    d.side = b.side * k * d.grow;
    d.pushR = b.pushR * k * d.grow;
    d.segLen = b.seg * k * d.grow;
    d.stepSize = b.step * k;
    d.pickRadius = b.pick * k * d.grow;
    if (d.snout && d.tipBones) {
      b.snout ??= d.snout / (k * d.grow);
      d.snout = b.snout * k * d.grow;
    }
    d.feet.rate = 1 / Math.max(0.6, Math.sqrt(d.feet.bindH * d.model.scale.x / d.feet.birthScale) * 2.2);
    d.feet.weight = clamp(Math.sqrt((d.length * d.grow) / 1.5), 0.35, 1.7);
    d.flex.opts.young = scale < 0.57;
    d._age = age;
  }

  get phase() {
    const n = this.nest;
    if (this.departing != null) return 'The older herd is moving on';
    if (!n.done) return n.hatching ? 'The eggs are hatching' : 'Watching the clutch';
    const age = youngest(n);
    return age < 30 ? 'Finding their feet' : age < 160 ? 'Following the herd' : age < 360 ? 'Exploring on their own' : 'Coming of age';
  }
  get familyLine() {
    return [...this.history, this.mod.mother.displayName, ...this.young.slice(0, 1).map((d) => d.displayName)].join(' → ');
  }

  migrate() {
    const m = this.mod;
    this.departing = 0;
    for (const [i, d] of this.adults.entries()) {
      d.leaving = true;
      d.guarding = null;
      const t = d.layer.nearestOpen(-4.9 + i * 0.43, -0.4 - i * 0.4);
      if (t && !d.soc)
        d.goTo(t.x, t.z, () => {
          d.timer = 40;
        });
    }
    m.guide?.signal('migration', 'The older herd is moving on', this.young[0], 2);
  }

  finishMigration() {
    const m = this.mod;
    for (const d of this.adults) {
      m.group.remove(d.root);
      d.root.visible = false;
      d.mixer.stopAllAction();
      d.mixer.uncacheRoot(d.model);
      const skeletons = new Set(),
        materials = new Set();
      d.model.traverse((o) => {
        if (o.skeleton) skeletons.add(o.skeleton);
        if (o.material?.userData?.jtOwn) materials.add(o.material);
      });
      for (const item of [...skeletons, ...materials]) item.dispose();
      for (const list of [m.walkers, m.dinos]) {
        const i = list.indexOf(d);
        if (i >= 0) list.splice(i, 1);
      }
      for (const f of m.feeding?.foods || []) {
        f.eaters = f.eaters.filter((o) => o !== d);
        f.target?.delete(d);
      }
      for (const o of m.walkers) {
        if (o.glance === d) o.glance = null;
        if (o.prey === d) o.prey = null;
      }
    }
    m.guide.journal.retire(this.adults);
    m.interact?.docu?.retire(this.adults);
    m.ecology.leaders.delete('triceratops');
    if (this.adults.includes(m.touch.hov)) m.touch.hov = null;
    if (this.adults.includes(m.touch.hold?.d)) m.touch.hold = null;
    this.departing = null;
    this.history.push(m.mother.displayName);
    if (this.history.length > 3) this.history.shift();
    this.generation++;
    // The siblings hatch a few centimetres apart. When they become
    // independent, let each learn one of the outgoing herd's ranges.
    // They can reach it on foot after their current activity ends.
    const ranges = this.adults.map((d) => d.mind?.home || d.pos);
    this.adults = this.young;
    this.young = [];
    for (const [i, d] of this.adults.entries()) {
      const range = ranges[i];
      if (range && d.mind) {
        d.mind.home = { x: range.x, z: range.z };
        d.mind.spaceAt = m.ecology.t + i * 2;
      }
      d.parent = null;
      d.grow = 1;
      d.birth = null;
      d.youngAge = null;
      d.followRadius = d.length * 1.6;
      d._age = 0;
    }
    m.mother = this.adults[0];
    this.nest.reset(95 + this.rand() * 40);
    m.mother.guarding = this.nest;
    if (!m.mother.soc) m.mother.guard();
    m.guide.render();
    m.guide.signal('succession', m.mother.displayName + ' is guarding a new clutch', m.mother, 3);
    this.save();
  }

  update(dt) {
    if (dt <= 0) return;
    const n = this.nest,
      m = this.mod;
    for (const d of this.young) this.grow(d);
    if (n.done && youngest(n) > grownAt && this.young.length === n.eggs.length) {
      const busy = this.adults.some(
        (d) =>
          d.soc ||
          d.rally ||
          d._eating ||
          d.state === 'standoff' ||
          // An explicit selection holds the animal. Filming is passive.
          // The director cuts away from leaving adults before they fade.
          m.guide?.follow === d ||
          m.predator?.prey === d,
      );
      if (busy && this.departing > 14) {
        // Keep the selected animal solid if a visitor follows it as the herd leaves.
        this.departing = 12;
        for (const d of this.adults)
          d.model.traverse((o) => {
            if (o.isMesh && o.material.userData.jtOwn) {
              o.material.opacity = 1;
              o.castShadow = true;
            }
          });
      }
      if (!busy && this.departing == null) this.migrate();
      if (!busy && this.departing != null) {
        this.departing += dt;
        if (this.departing > 14) {
          const alpha = 1 - smoothstep(this.departing, 14, 19);
          for (const d of this.adults)
            d.model.traverse((o) => {
              if (!o.isMesh) return;
              if (!o.material.userData.jtOwn) {
                o.material = o.material.clone();
                o.material.userData.jtOwn = true;
              }
              if (!o.material.transparent) {
                o.material.transparent = true;
                o.material.depthWrite = false;
                o.material.needsUpdate = true;
              }
              o.material.opacity = alpha;
              if (alpha < 0.45) o.castShadow = false;
            });
          if (alpha === 0) this.finishMigration();
        }
      }
    }
    if ((this.saveIn -= dt) <= 0) {
      this.saveIn = 12;
      this.save();
    }
  }
}
