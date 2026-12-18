// Feeding. "Feed" opens a little menu of four foods, one for each kind of animal:
//   - ferns (a bundle of fronds and red cycad seeds) for the Triceratops and Stegosaurus, calves too;
//   - a leafy branch, hung on a rope from the lid at the height the Brachiosaurus browses, which it
//     strips;
//   - a fish, tossed into the pool, flopping and splashing until a Pteranodon dives and snatches it;
//   - meat for the T. rex: it stalks over, sniffs it, then tears at it, head shaking.
// A quick click drops the food where you click. Press and hold to feed from your hand: the food stays in
// the hand and follows it, and the animals come to it there (the Brachiosaurus reaches for the branch
// held up, a Pteranodon swoops at the fish held over the water, the T. rex snatches the meat). Let go and
// what's left falls.
// Eating shows: jaws working between bites, bits dropping, the food shrinking, crop, chew and tear
// sounds; each animal's belly fills as it eats (skin.js) and a full one lies down to sleep it off.
// At a shared pile there is jostling: the biggest pushes in and a smaller one is shoved aside (it edges
// back a little later); a Stegosaurus claims its space with a swing of the tail; calves dart in to snatch
// a mouthful and scamper back to their mother; and when the T. rex comes for its meat, every plant-eater
// near it scatters.
import { fernPile } from './fodder.js';
import { fernSite, beginVisit, endVisit } from './fern-site.js';
import { advanceGraze, graze } from './graze.js';
import { portion, takePortion } from './portion.js';
import { mealSite, setScrap, leanIn, grip } from './meal.js';
import { groundY } from './soil.js';
import { Group, Mesh, CylinderGeometry, MeshStandardMaterial, Vector3, BufferAttribute } from 'three';
import { offering, wriggle, drift } from './morsel.js';
import { plantGeometry } from './floragen.js';

const FOODS = {
  ferns: { label: 'Ferns', who: 'Triceratops and Stegosaurus', heldY: 0.224, bites: 6 },
  branch: { label: 'Branch', who: 'Brachiosaurus', bites: 8 },
  fish: { label: 'Fish', who: 'Pteranodons', heldY: 0.35, bites: 1 },
  meat: { label: 'Meat', who: 'T. rex', heldY: 0.32, bites: 7 },
};
const _v = new Vector3(), _w = new Vector3(), up = new Vector3(0, 1, 0);

export class Feeding {
  constructor(mod, flora) {
    this.mod = mod;
    this.ctx = mod.ctx;
    this.flora = flora;
    this.foods = [];
    this.kind = null;
    const input = this.ctx.input;
    input?.addHandler?.({
      name: 'jt-feed', priority: 40, tools: ['hand'], cursor: 'copy', activeCursor: 'grabbing',
      hitTest: () => (this.kind ? { distance: 0 } : null),
      onDown: (hit, ptr) => this.press(ptr),
      onMove: (ptr) => this.moveHeld(ptr),
      onFrame: (ptr, dt) => {
        if (this.press0 && !this.held && (this.press0.t += dt) > .22) this.moveHeld(ptr);
      },
      onUp: (ptr) => this.release(ptr),
    });
    window.addEventListener('keydown', (e) => e.key === 'Escape' && this.kind && this.choose(null));
  }

  // ------------------------------------------------------------------ the menu
  mount(btn, panel) {
    const menu = this.menu = document.createElement('div');
    menu.className = 'jt-foods';
    menu.innerHTML = Object.entries(FOODS).map(([k,f]) =>
      `<button data-f="${k}">${f.label}<small>${k==='ferns' ? 'Low grazers' : f.who}</small></button>`).join('') +
      '<div class="jt-hint">Tap to drop food or hold it out by hand</div>';
    panel.querySelector('#jt-feed').append(menu);
    for (const b of menu.querySelectorAll('button')) b.addEventListener('click', () => {
      this.choose(this.kind === b.dataset.f ? null : b.dataset.f);
      this.mod.guide.open('');
    });
    this.btn = btn;
    this.ctx.events.on('tool', ({tool}) => { if (tool !== 'hand' && this.kind) this.choose(null); });
  }

  choose(kind) {
    this.kind = kind;
    for (const b of this.menu?.querySelectorAll('button') || []) b.classList.toggle('on', b.dataset.f === kind);
    this.btn?.classList.toggle('on', !!kind);
    if (kind) this.ctx.input.setTool('hand');
    else {
      if (this.held) { const old=this.held; this.held=null; this.finish(old); }
      this.held = null;
      this.press0 = null;
    }
    const guide = this.mod.guide;
    guide.cancel.textContent = kind ? `Stop feeding · ${FOODS[kind].label} ×` : '';
    guide.sync();
    this.mod.interact?.tip(kind ? kind === 'fish' ? 'Tap the pool or hold a fish over the water' :
      kind === 'branch' ? 'Tap to hang a branch or hold it up' : 'Tap the ground or hold food out by hand' : '');
    this.ctx.input?.invalidateHover?.();
  }

  // ------------------------------------------------------------------ making the food
  make(kind, remains = false, count) {
    const g = new Group();
    if (kind === 'ferns') fernPile(g,count);
    else if (kind === 'branch') {
      const geo = plantGeometry('fernlet', 1);
      geo.setAttribute('aBend', new BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
      const mat = this.flora.material('fernlet');
      // a stick with sprays of leaves along it, hanging level
      const bark = new MeshStandardMaterial({ color: 0x5a4030, roughness: 0.9 });
      const stick = new Mesh(new CylinderGeometry(0.008, 0.012, 0.42, 6), bark);
      stick.rotation.z = Math.PI / 2;
      g.add(stick);
      for (let i = 0; i < 6; i++) {
        const f = new Mesh(geo, mat);
        f.scale.setScalar(2.6 + Math.random());
        f.position.set(-0.18 + i * 0.07, 0, 0);
        f.rotation.set(Math.PI + (Math.random() - 0.5), Math.random() * 6.28, (Math.random() - 0.5) * 0.8);
        g.add(f);
      }
    } else if (kind === 'fish') {
      g.add(offering());
    } else if (kind === 'meat') {
      g.add(portion(remains));
    }
    g.traverse((o) => {
      o.frustumCulled = false;
      if (o.isMesh) o.castShadow = true;
    });
    this.ctx.scene.add(g);
    return g;
  }

  // where the food goes for a pointer: on the ground (or the water) under it
  aim(ptr) {
    const T = this.ctx.terrain;
    // Aim at the visible surface, even when the camera looks across deep water.
    const W = this.ctx.modules.water, p = new Vector3();
    if (W?._rayLake?.(ptr.ray,p) != null) {
      const ground=groundY(this.ctx,p.x,p.z);
      return {p,ground,water:true,pool:true,ice:W.iceAt(p.x,p.z)>.48};
    }
    if (W?.jtRay?.(ptr.ray,p) != null) {
      return {p, ground:groundY(this.ctx,p.x,p.z), water:true, pool:false, ice:W.riverFreeze>.63};
    }
    const hit = T.raycast(ptr.ray, new Vector3());
    if (!hit) return null;
    const water = this.mod.waterSurface(hit.x, hit.z) != null;
    return { p: hit, water, ground: groundY(this.ctx, hit.x, hit.z) };
  }

  // ------------------------------------------------------------------ dropping, holding, letting go
  press(ptr) {
    const a = this.aim(ptr);
    if (!a) return false;
    const k = this.kind;
    if (k === 'fish' && (!a.pool || a.ice)) {
      this.mod.interact?.tip(a.ice ? 'The lake is frozen here. Try open water.' : 'Offer the fish over the open pool');
      return true;
    }
    if (k !== 'fish' && a.water) return void this.mod.interact?.tip('Place this on dry ground') || true;
    this.press0 = { t: 0, x: ptr.x, y: ptr.y, a };
    return true;
  }

  // held a moment (or moved): it becomes food held in the hand
  moveHeld(ptr) {
    const P = this.press0;
    if (!P) return;
    if (!this.held && (P.t > 0.22 || Math.hypot(ptr.x - P.x, ptr.y - P.y) > 8)) {
      this.held = this.add(this.kind, P.a.p, { held: true });
    }
    const a = this.aim(ptr), f = this.held;
    if (!f || !a) return;
    if (f.kind === 'fish' && (!a.pool || a.ice)) return; // the fish stays over the water
    if (f.kind !== 'fish' && a.water) return;
    f.p.copy(a.p);
    if (f.kind === 'fish') f.p.z = Math.min(f.p.z, this.ctx.box.halfD - .85);
    f.p.y = this.heldY(f, a);
    f.g.position.copy(f.p);
  }

  heldY(f, a) {
    if (f.kind === 'branch') return a.ground + this.branchY();
    if (f.kind === 'fish') return Math.max(a.ground, this.ctx.modules.water?.level ?? this.ctx.world.lakeLevel ?? .1) + FOODS.fish.heldY;
    return a.ground + FOODS[f.kind].heldY;
  }

  // how high to hang a branch: where the Brachiosaurus's mouth comes in a browse
  branchY() {
    const b = (this.mod.walkers || []).find((d) => d.sp.tooBig && d.browseReach);
    return b ? b.browseReach.up * 0.97 : 1.6;
  }

  release(ptr) {
    const P = this.press0;
    this.press0 = null;
    if (!P) return;
    if (this.held) {
      // let go: what's left falls (a branch stays hung where it was held)
      const f = this.held;
      this.held = null;
      f.held = false;
      if (f.kind === 'branch') this.hang(f);
      else f.vy = 0;
    } else this.add(this.kind, P.a.p, {});
    this.choose(null);
    if (this.menu) this.menu.hidden = true;
    void ptr;
  }

  add(kind, at, { held = false, source = null, remains = false } = {}) {
    const portions=source?(remains?3:4):FOODS[kind].bites;
    const g = this.make(kind, remains, portions);
    const f = { kind, g, p: at.clone(), held, vy: 0, landed: false, bites: 0, maxBites: portions, eaters: [], age: 0, callT: 0 };
    const T = this.ctx.terrain, box = this.ctx.box;
    if (source) {
      f.source=source.displayName;
      f.remains=remains;
      g.scale.setScalar(remains?.66:.76);
      if (kind === 'meat' && remains) setScrap(this.mod, f);
      g.position.copy(f.p);
      f.landed=remains;
      this.foods.push(f);
      return f;
    }
    if (held) {
      // Leave enough space for the outer wing between the fish and front pane.
      if (kind === 'fish') f.p.z = Math.min(f.p.z, box.halfD - .85);
      f.p.y = this.heldY(f, { ground: groundY(this.ctx, at.x, at.z) });
      g.position.copy(f.p);
    } else if (kind === 'branch') this.hang(f);
    else g.position.set(at.x, box.topY - 0.3, at.z);
    this.foods.push(f);
    this.mod.voice.play('crop', at, 1);
    this.call(f);
    return f;
  }

  // a branch hangs on a rope from the lid, at browsing height
  hang(f) {
    const T = this.ctx.terrain, box = this.ctx.box;
    f.p.y = groundY(this.ctx, f.p.x, f.p.z) + this.branchY();
    f.g.position.copy(f.p);
    f.landed = true;
    f.swing = 0.3;
    if (!f.rope) {
      const len = box.topY - f.p.y;
      f.rope = new Mesh(new CylinderGeometry(0.003, 0.003, len, 4), new MeshStandardMaterial({ color: 0x8a7552, roughness: 0.9 }));
      f.rope.position.set(f.p.x, f.p.y + len / 2, f.p.z);
      this.ctx.scene.add(f.rope);
    }
    this.call(f);
  }

  // ------------------------------------------------------------------ who comes to eat
  call(f) {
    if(f.remains || f.gone)return;
    const mod = this.mod;
    f.callT = 1.2;
    if (f.kind === 'ferns') {
      const cand = (mod.walkers || []).filter((d) => !d._greens && !(d._shovedT>0) && !d._dispute && !d.then?.greens && !d.turnThen?.greens && !d.parent && !d.leaving && !d.sp.predator && !d.sp.tooBig && d.actions.graze && d.state !== 'sleep' && !d.guarding && !/standoff|circle|social|drinking|flee/.test(d.state));
      const interest=d=>Math.hypot(d.pos.x-f.p.x,d.pos.z-f.p.z)+(d.full||0)*1.7-(d.mind?.curious||0)*.45;
      cand.sort((a,b)=>interest(a)-interest(b));
      for (const d of cand) {
        if (f.eaters.length >= 3 || f.eaters.includes(d) || d.pos.distanceTo(f.p) > 7) continue;
        this.invite(d, f);
      }
    } else if (f.kind === 'branch') {
      const d = (mod.walkers || []).find((x) => x.sp.tooBig && x.browseReach && x.state !== 'drinking');
      if (d && !f.eaters.includes(d)) {
        if (d.state === 'sleep') d.rest(0.5);
        if (this.approach(d, f, d.browseReach.fwd, () => this.browse(d, f))) f.eaters.push(d);
      }
    } else if (f.kind === 'meat') {
      const d = mod.predator;
      if (d && !f.eaters.includes(d) && !/standoff|circle/.test(d.state)) {
        if (d.state === 'sleep') (d.rest(0.5), mod.voice.play('boom', d.root.position, d.stepSize));
        d.prey = null;
        d._stalk=false;d.search=null;d._scavenge=null;
        if (this.approach(d, f, null, () => this.tear(d, f))) f.eaters.push(d);
      }
    } else if (f.kind === 'fish') {
      if(f.eaters.some(b=>b.dive?.food===f))return;
      f.callT=.72;
      const birds = mod.dinos.filter((x) => x.sp.flyer && x.state === 'fly');
      birds.sort((a, b) => a.pos.distanceTo(f.p) - b.pos.distanceTo(f.p));
      for (const b of birds) {
        if (b.planDive?.({ x: f.p.x, z: f.p.z, y: f.held ? f.p.y : null, food: f })) {
          f.eaters = [b];
          break;
        }
      }
    }
  }

  invite(d,f){
    if(f.gone || f.eaters.includes(d) || d._greens || d.then?.greens || d.turnThen?.greens) return false;
    if(!this.approach(d,f,null,()=>this.graze(d,f)))return false;
    f.eaters.push(d);
    return true;
  }

  // walk to a point `r` from the food on this side of it, and face it on arrival
  approach(d, f, r, then) {
    const a = Math.atan2(d.pos.x - f.p.x, d.pos.z - f.p.z);
    const t = f.kind === 'ferns'?fernSite(d,f):f.kind === 'meat' ? mealSite(d, f) : d.layer.nearestOpen(f.p.x + Math.sin(a) * r, f.p.z + Math.cos(a) * r);
    if (!t) return false;
    if (f.kind==='ferns') {
      const arrival=Object.assign(()=>beginVisit(d,f,then),{greens:f});
      const close=Math.hypot(t.x-d.pos.x,t.z-d.pos.z)<.038*d.grow*d.k;
      if(!close&&!d.goTo(t.x,t.z,arrival,d.parent||d.pos.distanceTo(f.p)>2.5?'run':'walk'))return false;
      f.target ||= new Map();
      f.target.set(d,{x:f.p.x,z:f.p.z,stance:t});
      if(close){d.rest(.3);arrival()}
      return true;
    }
    if (Math.hypot(t.x - d.pos.x, t.z - d.pos.z) < 0.08) {
      d.heading = Math.atan2(f.p.x - d.pos.x, f.p.z - d.pos.z);
      then();
      return true;
    }
    f.target = f.target || new Map();
    f.target.set(d, { x: f.p.x, z: f.p.z });
    const arrival = () => {
      if (f.gone) return d.rest(0.5);
      d.heading = Math.atan2(f.p.x - d.pos.x, f.p.z - d.pos.z);
      then();
    };
    if (f.kind === 'meat') {
      arrival.meat = f;
      f.arrival = arrival;
      if (d._prog) d._prog.tries = 0;
    }
    return d.goTo(t.x, t.z, arrival, d.pos.distanceTo(f.p) > 2.5 && !d.sp.noRun ? 'run' : 'walk');
  }

  near(d, f, k = 1) {
    return !f.gone && Math.hypot(d.pos.x - f.p.x, d.pos.z - f.p.z) < d.length * k;
  }

  bite(d, f, at, color, n, sound, portion=1) {
    f.bites+=portion;
    this.mod.voice.play(sound, at, 1);
    if (f.kind!=='ferns') this.mod.effects.bits?.(at, color, n);
    d.full = Math.min(1.2, (d.full || 0) + (f.kind === 'meat' ? 0.16 : f.kind === 'branch' || d.parent ? 0.1 : 0.14 * portion));
    d._chew = 1.6;
    const eco=this.mod.ecology;
    if(eco && d.mind){
      eco.remember(d,f.p,f.kind==='ferns'?'green':f.kind);
      d.mind.water=Math.min(1,d.mind.water+.024);
      eco.stats.meals++;
    }
    const k = Math.max(0, 1 - f.bites / f.maxBites);
    // Equal-size bites remove equal volumes. Keep enough height on the
    // remaining portion for the last grip, especially on sloping banks.
    const size = f.kind === 'meat' ? Math.cbrt(Math.max(0.027, k)) : 0.3 + 0.7 * k;
    if(f.kind!=='ferns') f.g.scale.setScalar((f.source ? (f.remains ? 0.66 : 0.76) : 1) * size);
    if (f.bites >= f.maxBites) this.finish(f);
  }

  // jostling at a pile: a bigger animal shoves a smaller one aside; a Stegosaurus swings its tail at
  // whoever crowds it
  jostle(d, f) {
    if (d.parent) return false;
    const rivals = f.eaters.filter((o) => o !== d && !o.parent && o._eating === 'ferns' && this.near(o, f, 1.3) && !(o._shovedT > 0));
    for (const o of rivals) {
      const steg = d.sp.id === 'stegosaurus' && o.sp.id !== 'stegosaurus';
      if (!(steg ? Math.random() < 0.35 : o.length < d.length * 0.97 && Math.random() < 0.45)) continue;
      d._focus={pos:o.pos,height:o.height,until:d.mod.clock+1.5};
      if (steg) (d.oneShot('tailswing', 0.25), this.mod.voice.play(d.sp.sounds?.tailswing || 'hiss', d.root.position, d.stepSize));
      else (d.oneShot(d.actions.threat ? 'threat' : 'alert', 0.25), this.mod.voice.play(d.sp.sounds?.threat || 'grunt', d.root.position, d.stepSize));
      this.backOff(o, f);
      d._dispute=f;
      d.mod.later(1.8, () => {
        if(d._dispute!==f)return;
        d._dispute=null;
        if(!f.gone && (d.state==='oneshot'||d.state==='idle'))graze(d,f);
      });
      return true;
    }
    return false;
  }

  // shoved aside: a start, a few steps back, then it edges in again
  backOff(o, f) {
    o._flinch = 0.35;
    endVisit(o,f);
    o._shovedT = 8;
    this.mod.voice.play('grunt', o.root.position, o.stepSize * 0.8);
    const a = Math.atan2(o.pos.x - f.p.x, o.pos.z - f.p.z), r = o.length * 0.9 + 0.3;
    const t = o.layer.nearestOpen(f.p.x + Math.sin(a) * r, f.p.z + Math.cos(a) * r);
    if (t) o.goTo(t.x, t.z, () => {
      o.heading = Math.atan2(f.p.x - o.pos.x, f.p.z - o.pos.z);
      o.mod.later(3 + Math.random() * 3, () => !f.gone && o.state === 'idle' && this.invite(o,f));
    });
  }

  graze(d,f) {
    if(!d.parent && Math.random()<.5 && this.jostle(d,f))return;
    graze(d,f);
  }

  // the branch: browse it, a bite every second or so through the middle of the reach
  browse(d, f) {
    if (f.gone || !this.near(d, f, 1.2)) return d.rest(0.6);
    d._eating = 'branch';
    d.oneShot('browse');
    d.browseDip = 0;
    const len = d.actions.browse.getClip().duration;
    for (let t = 1.6; t < len - 1.2; t += 1.1 + Math.random() * 0.5)
      d.mod.later(t, () => {
        if (f.gone || d.currentName !== 'browse') return;
        f.swing = Math.min(1, (f.swing || 0) + 0.5);
        this.bite(d, f, f.g.position.clone(), 0x4f7a2c, 5, 'crop');
        this.mod.effects?.leafBurst(f.g.position.clone(), 3);
      });
    d.mod.later(len - 0.2, () => {
      if (!f.gone && this.near(d, f, 1.2)) this.browse(d, f);
      else d._eating = null;
    });
  }

  // A route can end beside a blocked trunk, or a live offering can
  // move after the sniff. Release the visit if the animal has given up.
  retry(d, f, missed) {
    if (f.gone) return;
    const abandon = () => {
      f.eaters = f.eaters.filter(e => e !== d);
      f.target?.delete(d);
      f.arrival = null;
    };
    if (!f.held && (f.retries || 0) >= 2) return abandon();
    f.retries = (f.retries || 0) + 1;
    f.missed = missed && { x: missed.x, z: missed.z };
    // Raise the skull clear of the bank before turning.
    d._sniffFood = f;
    d.mod.later(d._mouthful ? 0.91 : 0.26, () => {
      if (d._sniffFood !== f) return abandon();
      d._sniffFood = null;
      if (f.gone || d.state !== 'idle' || !this.approach(d, f, null, () => this.tear(d, f))) abandon();
    });
  }

  // meat: a sniff, then it bends to it and tears, head shaking
  tear(d, f) {
    if (f.gone) return d.rest(0.6);
    d._eating = 'meat';
    d._sniffFood = f;
    if (f.bites === 0) d.oneShot('sniff') || d.rest(0.4);
    d.mod.later(f.bites ? 0.58 : 1.6, () => {
      if (d._sniffFood !== f) return;
      d._sniffFood = null;
      if (f.gone || !this.near(d, f, 1.32) || !['idle', 'oneshot'].includes(d.state)) return (d._eating = null);
      d.state = 'idle';
      d.timer = 99;
      d.play('idle', 0.4);
      d._tear = { f, t: 0, bow: 0 };
    });
  }

  // Called after foot planting and bank clearance, on the same pose that
  // reaches the screen. A timer alone never breaks off a piece.
  contact(d, dt) {
    const R = d._tear,
      f = R.f;
    if (!grip(d, R, dt)) return;
    f.missed = null;
    takePortion(d, f);
    if (f.held) {
      f.held = false;
      if (this.held === f) {
        this.held = null;
        this.choose(null);
      }
      f.vy = 0;
      f.landed = false;
    }
    this.bite(d, f, f.g.position.clone().add(_w.set(0, 0.03 * f.g.scale.x, 0)), 0x8a2018, 5, 'tear');
  }

  finish(f) {
    if (f.gone) return;
    f.gone = true;
    if(this.held===f){
      this.held=null;
      this.press0=null;
      this.choose(null);
    }
    f.fade = 1;
    for (const d of [...f.eaters]) {
      if (f.kind==='ferns'){
        const invited=d.then?.greens===f||d.turnThen?.greens===f;
        const active=d._greens?.f===f;
        endVisit(d,f);
        if(invited&&['walk','turn'].includes(d.state)||active&&['idle','oneshot'].includes(d.state))d.rest(.62);
        continue;
      }
      if (d.then?.meat === f) {
        d.then = null;
        if (d.state === 'walk') d.rest(0.42);
      }
      if (d._tear?.f !== f && d._sniffFood !== f) continue;
      d._sniffFood = d._tear = d._eating = null;
      if (d.state === 'idle' || d.state === 'oneshot') d.rest(0.8);
    }
  }

  // ------------------------------------------------------------------ each frame
  update(dt) {
    const T = this.ctx.terrain, t = (this.t = (this.t || 0) + dt);
    for (let i = this.foods.length - 1; i >= 0; i--) {
      const f = this.foods[i];
      if(f.kind==='ferns'&&!f.gone)for(let j=f.eaters.length-1;j>=0;j--){
        const d=f.eaters[j];
        if((d.state!=='walk'||d.then?.greens!==f) && (d.state!=='turn'||d.turnThen?.greens!==f) && d._greens?.f!==f && d._dispute!==f)endVisit(d,f);
      }
      // falling (not held, not hung)
      if (!f.held && !f.landed && f.kind !== 'branch') {
        f.vy -= 3.2 * dt;
        f.g.position.y += f.vy * dt;
        f.g.rotation.y += dt * 2;
        const soil = groundY(this.ctx, f.p.x, f.p.z);
        const floor =
          f.kind === 'fish'
            ? Math.max(soil, this.ctx.modules.water?.level ?? this.ctx.world.lakeLevel ?? 0.1)
            : soil + (f.kind === 'meat' ? 0.037 * f.g.scale.x : 0);
        if (f.g.position.y <= floor) {
          f.g.position.y = floor;
          if (f.kind === 'fish') {
            f.landed = true;
            this.mod.effects.splash(f.p.x, f.p.z, floor, 0.5);
            this.mod.voice.play('splash', f.g.position, 0.6);
          } else if (f.vy < -0.6) f.vy = -f.vy * 0.25;
          else {
            f.landed = true;
            this.mod.voice.play('step', f.g.position, 0.4);
          }
          f.p.copy(f.g.position);
          this.call(f);
        }
      }
      if (f.kind==='ferns' && f.landed && !f.tilted) {
        groundY(this.ctx, f.p.x, f.p.z, _v);
        f.g.quaternion.premultiply(f.g.quaternion.clone().setFromUnitVectors(up,_v));
        f.tilted=true;
      }
      if (f.kind === 'meat' && f.landed && !f.tilted) {
        // The group keeps the landing bearing used by the contact shadow.
        // Tip only the offering to the actual triangle it landed on.
        groundY(this.ctx, f.p.x, f.p.z, _v);
        _v.applyAxisAngle(up, -f.g.rotation.y);
        f.g.children[0].quaternion.setFromUnitVectors(up, _v);
        f.tilted = true;
      }
      // a fish flops and splashes; a held one wriggles
      if (f.kind === 'fish' && !f.gone) {
        if((f.held||f.landed) && !f.eaters.length && (f.callT-=dt)<=0) this.call(f);
        f.g.rotation.z = Math.sin(t * (f.held ? 18 : 9)) * 0.5;
        const effort=f.landed&&!f.held ? drift(f,this.ctx.modules.water,dt) : f.held ? .97 : .71;
        wriggle(f.g.children[0],dt,effort);
        if (f.landed && !f.held && (f.flopT = (f.flopT || 0) - dt) <= 0) {
          f.flopT = 0.8 + Math.random() * 1.2;
          this.ctx.modules.water?.ripple?.(f.p.x, f.p.z, 0.03, 0.8);
        }
      }
      // a hung branch sways on its rope, more after a bite
      if (f.kind === 'branch' && f.rope) {
        f.swing = Math.max(0.05, (f.swing || 0) * Math.exp(-dt * 0.5));
        f.g.rotation.z = Math.sin(t * 1.7) * 0.12 * f.swing;
        f.g.rotation.y += dt * 0.15 * f.swing;
      }
      // held food the animals are walking to: when it moves far, they re-aim at it
      if (f.held && f.target && (f.callT -= dt) <= 0) {
        f.callT = 0.8;
        for (const [d, at] of f.target) {
          if (f.kind==='ferns'){
            if(d.then?.greens===f&&d.state==='walk'&&Math.hypot(at.x-f.p.x,at.z-f.p.z)>.16){
              const t=fernSite(d,f);
              if(t&&d.goTo(t.x,t.z,d.then,d.gait))Object.assign(at,{x:f.p.x,z:f.p.z,stance:t});
            }
            continue;
          }
          if (f.kind==='meat' && d.then!==f.arrival) continue;
          if (Math.hypot(at.x - f.p.x, at.z - f.p.z) > 0.35 && d.state === 'walk') {
            at.x = f.p.x;
            at.z = f.p.z;
            const r = f.kind === 'branch' ? d.browseReach.fwd : d.length * 0.42 + 0.05;
            const a = Math.atan2(d.pos.x - f.p.x, d.pos.z - f.p.z),
              p = f.kind === 'meat' ? mealSite(d, f) : d.layer.nearestOpen(f.p.x + Math.sin(a) * r, f.p.z + Math.cos(a) * r);
            const then = d.then;
            if (p) d.goTo(p.x, p.z, then, d.gait);
          }
        }
      }
      if (!f.held && f.landed && !f.gone) {
        if (f.kind === 'meat' && f.bites > 0) f.p.y = f.g.position.y = groundY(this.ctx, f.p.x, f.p.z) + 0.037 * f.g.scale.x;
        f.age += dt;
        if (f.kind !== 'fish' && (f.bites === 0 || f.kind==='ferns'&&!f.eaters.length) && f.age > 8 && Math.floor(f.age / 8) !== Math.floor((f.age - dt) / 8)) this.call(f);
        if (f.age > (f.remains?148:120)) this.finish(f);
      }
      if (f.kind !== 'fish' && f.held && !f.eaters.length && (f.age += dt) > 1 && Math.floor(f.age / 3) !== Math.floor((f.age - dt) / 3)) this.call(f);
      if (f.gone) {
        f.fade -= dt;
        f.g.scale.multiplyScalar(Math.max(0.001, 1 - dt * 2));
        if (f.rope) f.rope.scale.x = f.rope.scale.z = Math.max(0.001, f.fade);
        if (f.fade <= 0) {
          // Food meshes are made per offering. Natural drops must also release
          // their GPU buffers during long sessions with no user intervention.
          for(const root of [f.g,f.rope]) if(root) {
            root.removeFromParent();
            const assets=new Set();
            root.traverse(o=>{if(o.isMesh)assets.add(o.geometry).add(o.material)});
            for(const asset of assets)asset.dispose();
          }
          this.foods.splice(i, 1);
        }
      }
    }
    for (const d of this.mod.walkers || []) if (d._shovedT > 0) d._shovedT -= dt;
    if ((this.scanT = (this.scanT || 0) - dt) <= 0) {
      this.scanT = 1.5;
      for (const f of this.foods) {
        if (f.gone || f.held || !f.landed) continue;
        // calves dart in for a mouthful while the grown-ups eat, then scamper back to their mother
        if (f.kind === 'ferns' && !f.eaters.some(e=>e.parent) && f.eaters.some((e) => e._eating === 'ferns')) {
          for (const c of this.mod.walkers || []) {
            if (!c.parent || c._emerging > 0 || c._stealT > 0 || c.swimming || !/idle|walk/.test(c.state) || Math.random() > 0.3) continue;
            if (c.k*c.grow<.17 || Math.hypot(c.pos.x - f.p.x, c.pos.z - f.p.z) > Math.min(2.6,.4+c.clipSpeed('run')*13)) continue;
            if(this.invite(c,f)){c._stealT=12;break}
          }
        }
        // An abandoned meal is not a threat. The visitor list can outlive
        // the hunt, and Rook may be asleep far away from the remains.
        const rex = this.mod.predator;
        if (f.kind === 'meat' && rex && rex.state !== 'sleep' &&
            (rex._tear?.f === f || (f.arrival && rex.state === 'walk' && rex.then === f.arrival) ||
             (rex._eating === 'meat' && f.eaters.includes(rex) && this.near(rex,f,1.32)))) {
          for (const d of this.mod.walkers || []) {
            if (d.sp.predator || d.sp.tooBig || d.state === 'flee' || d.state === 'sleep') continue;
            const near = Math.hypot(d.pos.x - rex.pos.x, d.pos.z - rex.pos.z);
            if (near > 2.6 || this.mod.clock - (d._fledAt ?? -10) < 5) continue;
            const ax = d.pos.x - rex.pos.x, az = d.pos.z - rex.pos.z, k = 2.5 / Math.max(0.1, Math.hypot(ax, az));
            const t = d.layer.nearestOpen(d.pos.x + ax * k, d.pos.z + az * k);
            if (t && d.goTo(t.x, t.z, null, 'run')) (d.state = 'flee', d._fledAt = this.mod.clock, d._eating = null);
          }
        }
      }
    }
    for (const d of this.mod.walkers || []) if (d._stealT > 0) d._stealT -= dt;
    // the T. rex at its meat: bending to it, tearing a mouthful every so often
    for (const d of this.mod.walkers || []) {
      if(d._greens)advanceGraze(d,dt);
      const R = d._tear;
      if (!R) continue;
      const f = R.f;
      const gap = Math.hypot(f.p.x - d.pos.x, f.p.z - d.pos.z);
      const moved = f.held && (gap < 0.49 || gap > 1.02);
      if (moved || f.gone || d.state !== 'idle' || !this.near(d, f, 0.56) || R.t > (R.next || 1.13) + 1.12) {
        d._tear = null;
        d._eating = null;
        if (d.state === 'idle') {
          d.rest(0.46);
          this.retry(d, f, moved ? null : d.pos);
        }
        continue;
      }
      leanIn(d, R, dt);
    }
  }

  // for the documentary
  static caption(d) {
    return { ferns: 'feeding', branch: 'stripping a branch', meat: 'tearing at a meal' }[d._eating] || null;
  }
}
