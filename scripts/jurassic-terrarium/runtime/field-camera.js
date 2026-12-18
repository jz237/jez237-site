// Shared sight lines for the field guide and the film director. Use the live skeleton for
// framing, and cheap proxies for obstructions. A raycast against the whole forest every
// time a shot is proposed can easily cost more than the frame.
import { Vector3, MathUtils, Box3 } from 'three';
import { FlightFrame, flightRadius, silhouette } from './flight-frame.js';
import { PortraitSight } from './portrait-sight.js';
import { Horizon } from './horizon.js';
import { groundY } from './soil.js';

const turn = (to, from) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
const { clamp } = MathUtils;
const closer = (a, b) => b + turn(a, b);
// Base distance, fraction from skull to nose, horizontal fit on small screens.
const headShots = {
  trex: [0.89, 0.42, 0.802],
  triceratops: [1.09, 0.2, 0.89],
  brachiosaurus: [0.51, 0.35, 0.795],
  stegosaurus: [0.356, 0.37, 0.746],
  pteranodon: [0.525, 0.33, 0.909],
};
const from = new Vector3(),
  fromBody = new Vector3(),
  mid = new Vector3(),
  to = new Vector3(),
  temp = new Vector3();

export class FieldCamera {
  constructor(mod) {
    this.mod = mod;
    this.ctx = mod.ctx;
    const { cameraRig: rig, camera, modules } = this.ctx;
    this.rig = rig;
    this.motion = matchMedia('(prefers-reduced-motion: reduce)');
    // The same preference governs thunder and the smaller impulses from
    // a heavy footfall. Honor OS changes during an open session as well.
    const shake = rig.shake.bind(rig);
    rig.shake = (amplitude) => {
      if (!this.motion.matches) shake(amplitude);
    };
    this.motion.addEventListener?.('change', () => {
      if (this.motion.matches) rig.shakeAmount = 0;
    });
    this.caseFit = rig.fit;
    this.casePose = { ...rig.goal, target: rig.goalTarget.clone() };
    this.mode = 'case';
    this.portrait = false;
    this.minRadius = rig.limits.minRadius;
    this.landmarks = new WeakMap();
    this.focus = new Vector3();
    this.flight = new FlightFrame();
    this.shot = new PortraitSight();
    this.leaves = mod.flora.viewClear;
    this.face = mod.flora.headClear;
    this.clearance = 0;
    this.blockers = [];
    for (const t of mod.trunks) {
      const h = t.crownY - t.y0 || 0;
      const top = t.top ?? t.y0 + h / (t.kind === 'cabin' ? 1 : 0.3);
      this.blockers.push({
        x: t.x,
        z: t.z,
        y: t.y0,
        top: top + (t.kind === 'cabin' ? 0.17 : 0),
        r: t.r + (t.kind === 'cabin' ? 0.145 : 0.035),
        crown: t.leafY ?? t.crownY,
        fades: t.kind !== 'cabin',
        width: t.kind === 'cabin' ? t.r : Math.min(0.85, (top - t.y0) * 0.32),
      });
    }
    for (const r of [...(mod.rocks?.obstacles || []), ...(mod.ground?.obstacles || []), ...(modules.terrain?.rocks || [])]) {
      if (!r.r || r.r < 0.07) continue;
      const ground = this.ctx.terrain.height(r.x, r.z);
      this.blockers.push({
        x: r.x,
        z: r.z,
        y: ground - 0.15,
        top: ground + Math.max(0.095, r.r * 1.35),
        rock: true,
        r: r.r + 0.045,
        crown: 99,
        width: 0,
      });
    }
    // A view which clears the roof can still put the white plume right
    // across a face. Give it a smaller penalty than a solid obstacle.
    const chimney = modules.life?.props?.chimneyTop;
    if (chimney)
      this.blockers.push({
        x: chimney.x,
        z: chimney.z,
        y: chimney.y - 0.15,
        top: chimney.y + 0.84,
        r: 0.26,
        crown: chimney.y,
        width: 0.38,
        haze: true,
      });
    const update = rig.update.bind(rig);
    rig.update = (dt) => {
      rig._updateFit();
      if (this.aspect !== camera.aspect) {
        this.aspect = camera.aspect;
        // Leave room for the brass corners at 16:9. On wider monitors
        // move closer until the lid and plinth use most of the height.
        const span = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.aspect;
        const margin = 0.052 * clamp((camera.aspect - 1.6) / 0.18, 0, 1);
        this.caseFit = Math.max(0.876, 22.5 / (span * 21.5) + margin);
        if (this.animal && !this.manual) this.reframe(true);
      }
      const fit = this.mode === 'case' ? this.caseFit : 1;
      rig.fit = dt && !this.reduced ? rig.fit + (fit - rig.fit) * (1 - Math.exp(-8 * dt)) : fit;
      // The orbit rig normally eases a fixed fraction of *all* remaining
      // travel per frame. Limit automatic corrections, especially a change
      // of side when a second animal walks into a close-up.
      const goal = rig.goal.theta,
        elevation = rig.goal.phi;
      const paced = this.animal && !this.manual && dt > 0 && !this.reduced && !mod.interact?.docu?.on;
      if (paced) {
        const rate = this.intro > 0 ? 3.35 : this.portrait ? 1.84 : 1.46;
        const step = (rate * dt) / (1 - Math.exp(-7 * dt));
        rig.goal.theta = rig.theta + clamp(turn(goal, rig.theta), -step, step);
        const vertical = (this.intro > 0 ? 0.82 : 0.54) * step;
        rig.goal.phi = rig.phi + clamp(elevation - rig.phi, -vertical, vertical);
        this.intro = Math.max(0, this.intro - dt);
      }
      // The base shake uses a fresh random sample per frame and decays
      // in simulation time. A paused footfall must not vibrate forever.
      if (dt === 0) rig.shakeAmount = 0;
      update(dt);
      if (paced) {
        rig.goal.theta = closer(goal, rig.theta);
        rig.goal.phi = elevation;
      }
      if (this.mode !== 'case') this.keepAboveGround(camera, rig.target);
      mod.guide?.panelFrame?.update(dt);
    };
    // A manual adjustment wins until the user explicitly asks to reframe.
    for (const key of ['rotate', 'zoom', 'pan']) {
      const original = rig[key].bind(rig);
      rig[key] = (...args) => {
        if (this.animal && !mod.interact?.photo) {
          if (key === 'pan') mod.guide?.release(false);
          else this.manual = true;
        }
        return original(...args);
      };
    }
    this.indexDen();
    this.horizon = new Horizon(mod);
    this.glass = modules.glass?.group;
    const glass = modules.glass;
    if (glass?._onTap) {
      const tap = glass._onTap.bind(glass);
      glass._onTap = (e) => this.mode === 'case' && !this.mod.interact?.photo && tap(e);
    }
    const requested = this.ctx.params.get('view');
    const portrait = camera.aspect < 0.94 && !this.ctx.params.has('cam');
    this.set(['case', 'valley', 'ground', 'aerial'].includes(requested) ? requested : portrait ? 'valley' : 'case', true);
  }

  // A loose bounding box would seal the cave mouth. Index the rock surface in
  // small cells once so the camera can still see a resting animal through the opening.
  indexDen() {
    const den = this.mod.group.getObjectByName('den');
    if (!den || this.den) return;
    den.updateWorldMatrix(true, true);
    const box = new Box3().setFromObject(den).expandByScalar(0.1);
    const cell = 0.065,
      lo = box.min;
    const n = Math.ceil((box.max.x - lo.x) / cell) + 2;
    const m = Math.ceil((box.max.y - lo.y) / cell) + 2;
    const l = Math.ceil((box.max.z - lo.z) / cell) + 2;
    const data = new Uint8Array(n * m * l);
    const idx = (x, y, z) =>
      Math.floor((x - lo.x) / cell) + n * (Math.floor((y - lo.y) / cell) + m * Math.floor((z - lo.z) / cell));
    den.traverse((o) => {
      if (!o.isMesh) return;
      const pos = o.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        temp.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
        const p = idx(temp.x, temp.y, temp.z);
        data[p] = data[p - 1] = data[p + 1] = data[p - n] = data[p + n] = data[p - n * m] = data[p + n * m] = 1;
      }
    });
    this.den = { box, cell, idx, data };
  }

  keepAboveGround(camera, point) {
    const p = camera.position,
      box = this.ctx.box;
    const q = Math.max(0, Math.abs(p.x) - box.halfW, Math.abs(p.z) - box.halfD);
    const near = 1 - MathUtils.smoothstep(q, 0.54, 2.15);
    // The outer apron shares the height of its matching point at the edge.
    // Glide down to the foreground floor even when a manual pan goes below it.
    const h = near ? this.ctx.terrain.height(p.x / (1 + q / box.halfW), p.z / (1 + q / box.halfD)) : 0;
    const apron = Math.min(1, q) * (0.12 + 0.48 * near);
    const floor = Math.max(0.04, h * near + apron) + (this.portrait && this.animal?.headBone ? 0.076 : 0.14);
    if (p.y < floor) {
      p.y = floor;
      camera.lookAt(point);
    }
  }

  showCase(show) {
    if (this.glass) this.glass.visible = show;
    this.horizon.display(!show);
    document.body.classList.toggle('jt-inside', !show);
    // The wipe tool belongs to the glass. Hand, rain, fog and wind still work inside.
    if (!show && this.ctx.input.tool === 'wipe') this.ctx.input.setTool('hand');
  }

  set(mode, immediate = false) {
    const r = this.rig;
    this.animal = null;
    this.meal = null;
    this.portrait = false;
    r.limits.minRadius = this.minRadius;
    this.manual = false;
    this.mode = mode;
    this.showCase(mode === 'case');
    const portrait = this.ctx.camera.aspect < 0.94;
    const place = (x, y, z, theta, phi, radius) => {
      r.goalTarget.set(x, y, z);
      Object.assign(r.goal, { theta: closer(theta, r.theta), phi, radius });
    };
    if (mode === 'case') {
      const c = this.casePose;
      const desktop = !portrait && !this.ctx.params.has('cam');
      place(c.target.x, desktop ? 0.86 : c.target.y, c.target.z, c.theta, desktop ? 1.294 : c.phi, c.radius);
    } else if (mode === 'ground') {
      place(0.75, 0.98, -0.48, 0.38, 1.43, 5.8);
    } else if (mode === 'aerial') {
      place(0, 0.45, 0, portrait ? -1.42 : -0.1, 0.32, portrait ? 15.5 : 13.6);
    } else {
      if (portrait) place(-0.075, 1.38, -0.94, 0.345, 1.633, 7.67);
      else if (this.ctx.camera.aspect >= 1.4) {
        // Leave an open view across both banks on a desktop. Ease
        // forward on ultrawides without cropping the waterfall.
        const wide = MathUtils.smoothstep(this.ctx.camera.aspect, 1.82, 2.39);
        place(-0.31, 1.49, -0.37, 0.176, 1.473 + 0.025 * wide, 9.73 - 0.82 * wide);
      } else place(-0.14, 1.37, -0.64, 0.244, 1.526, 8.95);
    }
    r.poke();
    this.leaves.value.w = this.face.value.w = this.clearance = 0;
    if (immediate || this.reduced) r.update(0);
  }

  // Sample the animated hips, chest, head and tail once per framing check.
  // A tall animal can completely mask a calf even when its feet are off the ray.
  bodies() {
    const close = this.portrait && !this.mod.interact?.docu?.on;
    if (this.sampledAt === this.mod.clock && this.sampledClose === close && this.occluders) return;
    this.sampledClose = close;
    this.sampledAt = this.mod.clock;
    const list = (this.occluders ||= []);
    let index = 0;
    const mark = (d, bone, r, wing = false, end = null) => {
      if (!bone) return;
      const o = (list[index] ||= { centre: new Vector3() });
      bone.getWorldPosition(o.centre);
      if (end) o.centre.lerp(end.getWorldPosition(mid), 0.5);
      o.d = d;
      o.r = r;
      o.wing = wing;
      index++;
    };
    for (const d of this.mod.walkers || []) {
      if (!d.root.visible) continue;
      const size = d.length * d.grow;
      const r = Math.max(0.017, d.bodyRadius());
      for (const b of d.pushBones) mark(d, b, Math.max(r * 1.17, size * 0.122));
      mark(d, d.headBone, Math.max(r * 0.78, size * (d.sp.id === 'triceratops' ? 0.15 : 0.089)));
      // A sauropod can reach across the entire frame with its tail
      // while its hips are out of shot. Taper both chains to their tips.
      const { neck, tail } = d.flex;
      for (let j = 0; j < neck.length; j++) mark(d, neck[j], r * (0.83 - (0.43 * j) / neck.length));
      for (let j = 1; j < tail.length; j++) mark(d, tail[j], r * (0.98 - (0.9 * j) / tail.length));
      // A portrait lens can fit between the old pelvis and shoulder
      // samples, or between a knee and an ankle on a tall animal.
      if (close) {
        for (const b of d.flex.spine) mark(d, b, r * 1.15);
        if (d.headBone) {
          const point = this.landmarksOf(d);
          if (point.hasNose) {
            mark(d, d.headBone, r * 0.64);
            list[index - 1].centre.lerp(point.nose, 0.73);
          }
        }
      }
      for (const leg of d.feet.legs) {
        if (close) {
          mark(d, leg.a, r * 0.62, false, leg.b);
          mark(d, leg.b, r * 0.44, false, leg.c);
        }
        mark(d, leg.b, r * 0.49);
        mark(d, leg.c, r * 0.33);
      }
    }
    for (const d of this.mod.dinos || []) {
      if (!d.sp.flyer || !d.root.visible) continue;
      mark(d, d.headBone, 0.05);
      mark(d, d.root, 0.09);
      for (const wing of d._wf?.sides || []) {
        for (const { b } of wing.joints) mark(d, b, 0.065, true);
      }
    }
    list.length = index;
  }

  // A short ray segment checked against terrain, rock, trunks, canopy and neighbours.
  // Callers supply the eyes as well as the body — a visible tail is not a clear shot.
  obstruction(cam, point, d, moving = false, film = false) {
    const dx = point.x - cam.x,
      dy = point.y - cam.y,
      dz = point.z - cam.z;
    const norm = 1 / Math.max(0.0001, dx * dx + dz * dz);
    const T = this.ctx.terrain,
      box = this.ctx.box;
    let cost = 0;
    if (this.den) {
      const {
        box: { min, max },
        data,
        cell,
        idx,
      } = this.den;
      if (
        Math.min(cam.x, point.x) < max.x &&
        Math.max(cam.x, point.x) > min.x &&
        Math.min(cam.z, point.z) < max.z &&
        Math.max(cam.z, point.z) > min.z
      ) {
        const step = (cell * 0.78) / Math.max(0.01, Math.hypot(dx, dy, dz));
        for (let t = 0; t < 0.985; t += step) {
          const x = cam.x + t * dx,
            y = cam.y + t * dy,
            z = cam.z + t * dz;
          if (x < min.x || x > max.x || y < min.y || y > max.y || z < min.z || z > max.z) continue;
          if (data[idx(x, y, z)]) return 30;
        }
      }
    }
    for (let s = 1; s < 15; s++) {
      const t = s / 15,
        x = cam.x + t * dx,
        z = cam.z + t * dz;
      if (Math.abs(x) > box.halfW || Math.abs(z) > box.halfD) continue;
      if (Math.max(0.005, T.height(x, z)) > cam.y + t * dy - 0.025) return 12;
    }
    for (const b of this.blockers) {
      const t = clamp(((b.x - cam.x) * dx + (b.z - cam.z) * dz) * norm, 0, 1);
      if (t > 0.98) continue;
      const y = cam.y + dy * t;
      if (y < b.y || y > b.top + 0.06) continue;
      const x = cam.x + dx * t - b.x,
        z = cam.z + dz * t - b.z;
      const sq = x * x + z * z;
      // Clear foreground vegetation in place. Only change sides for
      // hard obstacles or a trunk at the animal itself.
      if (moving && b.fades && t < 0.9) continue;
      if (sq < b.r * b.r) cost += b.haze ? 3.4 : 6;
      else if (!moving && y > b.crown - 0.05 && sq < b.width * b.width) cost += 1.5;
      if (cost >= 12) return 12;
    }
    this.bodies();
    const inv = 1 / Math.max(0.00001, dx * dx + dy * dy + dz * dz);
    const portrait = this.portrait && !film && d?.headBone;
    const margin = portrait ? Math.min(0.235, 0.227 / Math.sqrt(inv)) : 0;
    for (const { d: other, centre: p, r } of this.occluders) {
      if (other === d || other === d?.owner || other === d?.duel?.rex || other === d?.duel?.def) continue;
      const along = ((p.x - cam.x) * dx + (p.y - cam.y) * dy + (p.z - cam.z) * dz) * inv;
      // In a two-shot it is natural for the partners to touch. A
      // neighbour just behind an eye never obscures that eye.
      if (film && (along > 1 || along < 0)) continue;
      const t = clamp(along, 0, 0.97);
      const x = cam.x + dx * t - p.x,
        y = cam.y + dy * t - p.y,
        z = cam.z + dz * t - p.z;
      // Behind a face, a broad torso can be a perfectly good
      // background. In front, avoid placing the lens or the whole
      // lower edge of the shot between a neighbour's legs.
      if (portrait && along > 1) continue;
      const limit = portrait
        ? r * 0.96 + 0.014 + (1 - t) * margin
        : film
          ? r * 0.91 + 0.004 + Math.min(0.105, d?.length * 0.056 || 0.04) * (1 - t)
          : r + 0.04 + Math.min(0.16, d?.length * 0.08 || 0.08) * (1 - t);
      const frac = (x * x + y * y + z * z) / (limit * limit);
      if (portrait && along < 0.19 && frac < 1) cost += (1 - frac) * 36;
      if (frac < 1) cost += 6 + (1 - frac) * 16;
      else if (frac < 1.65) cost += 1.65 - frac;
    }
    return cost;
  }

  // Only skin the tip once for a full sweep of potential viewpoints.
  landmarksOf(d) {
    let a = this.landmarks.get(d);
    if (!a) {
      a = { head: new Vector3(), nose: new Vector3() };
      this.landmarks.set(d, a);
    }
    if (a.at !== this.mod.clock || a.mesh !== d.skinMesh || a.bone !== d.headBone) {
      a.at = this.mod.clock;
      a.mesh = d.skinMesh;
      a.bone = d.headBone;
      d.headBone.getWorldPosition(a.head);
      if (d.sockets) {
        a.eyes ??= d.sockets.map(() => ({ point: new Vector3(), axis: new Vector3() }));
        for (let i = 0; i < d.sockets.length; i++) {
          a.eyes[i].point.copy(d.sockets[i].point).applyMatrix4(d.headBone.matrixWorld);
          a.eyes[i].axis.copy(d.sockets[i].axis).transformDirection(d.headBone.matrixWorld);
        }
      }
      const tip = d.skinMesh?.geometry.userData.jtSkin?.snoutIdx ?? -1;
      a.hasNose = !!this.mod.weather?.vert(d, tip, a.nose);
    }
    return a;
  }

  // Frame a feeding sequence around the two things the viewer needs to
  // see. Aim at the whole path between the eyes and the meal. Following
  // each nod would lose the food and pitch the lens at every mouthful.
  mealFrame(d, dt, initial = false) {
    let m = this.meal;
    const next = d?.then?.meat;
    const early = next && !next.gone && Math.hypot(next.p.x - d.pos.x, next.p.z - d.pos.z) < 1.015;
    const food = this.portrait && d?.sp?.predator && !this.manual && (d._tear?.f || d._sniffFood || (early && next));
    if (m?.owner !== d || !this.portrait) this.meal = m = null;
    // Anticipate the landing point as the offering falls and bounces.
    const point = food && (food.held || food.landed ? food.g.position : food.p);
    if (!m && food) {
      this.meal = m = { owner: d, anchor: point.clone(), phase: initial ? 1 : 0 };
    }
    if (!m) return;
    const active = food && !food.gone;
    m.phase = clamp(m.phase + (active ? 1.94 : -1.47) * dt, 0, 1);
    m.blend = MathUtils.smoothstep(m.phase, 0, 1);
    const aboutToBite = active && !d._tear;
    m.setup = clamp((m.setup ?? (aboutToBite ? 1 : 0)) + (aboutToBite ? 2.45 : -1.41) * dt, 0, 1);
    if (active) {
      // A held piece drops out of the hand on the first bite. Reserve
      // space for the ground now, then settle with the falling piece.
      m.hand = food.held ? 1 : Math.max(0, (m.hand || 0) - dt * 1.53);
      temp.copy(point);
      if (!food.landed) {
        const floor = groundY(this.ctx, point.x, point.z) + 0.037 * food.g.scale.x;
        temp.y = floor + clamp(food.g.position.y - floor, 0, 0.139) * m.hand;
      }
      m.anchor.lerp(temp, initial ? 1 : 1 - Math.exp(-17 * dt));
    }
    // Allow the full final head lift into the exit shot. Restore the
    // viewer's lens controls immediately after an explicit adjustment.
    if (!this.manual) this.rig.goal.radius = this.radius(d);
    if (!active && !m.phase) this.meal = null;
  }

  centre(d, out) {
    const p = d.root.position;
    if (d.isNest && this.portrait) {
      this.bearing = 0;
      this.mod.nest.closeFocus(out);
      return out;
    }
    if (this.portrait && d.headBone) {
      const { head, nose, hasNose } = this.landmarksOf(d);
      out.copy(head);
      if (hasNose) {
        const dx = nose.x - out.x,
          dz = nose.z - out.z;
        this.bearing = dx * dx + dz * dz > 0.00013 ? Math.atan2(dx, dz) : d.heading;
        out.lerp(nose, headShots[d.sp.id][1]);
      } else this.bearing = d.heading;
      if (d.sp.flyer && d.perch?.act?.kind === 'preen') this.bearing = d.heading;
      const m = this.meal;
      if (m?.owner === d) {
        const level = m.anchor.y;
        const dy = out.y - level;
        const middle = level + 0.247 + 0.16 * clamp(dy - 0.28, -0.19, 0.15) + 0.44 * Math.max(0, dy - 0.41);
        out.x += (m.anchor.x - out.x) * m.blend * 0.7;
        out.z += (m.anchor.z - out.z) * m.blend * 0.7;
        out.y += (middle - out.y) * m.blend;
        this.bearing += turn(d.heading, this.bearing) * m.blend;
      }
      return out;
    }
    if (d.sp.flyer) return out.copy(silhouette(this, d).centre);
    out.copy(p);
    out.y += d.height * (d.grow ?? 1) * 0.53;
    if (d.headBone) {
      d.headBone.getWorldPosition(temp);
      out.lerp(temp, 0.14);
    }
    return out;
  }

  radius(d) {
    if (d.sp.flyer) return flightRadius(this, d);
    const cam = this.ctx.camera;
    const half = Math.tan((cam.fov * Math.PI) / 360);
    if (this.portrait && d.headBone) {
      const scale = (d.k ?? 1) * (d.grow ?? 1);
      const width = headShots[d.sp.id][0] * scale;
      const base = Math.max(0.35, width * Math.max(1, headShots[d.sp.id][2] / cam.aspect));
      const m = this.meal;
      if (m?.owner !== d) return base;
      const ready = Math.max(m.setup, 0.81 * (m.hand || 0));
      const controls = window.innerHeight <= 620 && cam.aspect > 1.4 ? 0.175 : 0;
      const span = 1.202 + controls + 0.346 * MathUtils.smoothstep(ready, 0, 1);
      return base + m.blend * Math.max(0, span - base);
    }
    if (d.isNest && this.portrait) return Math.max(0.439, 0.323 / cam.aspect);
    if (d.isNest) return Math.max(0.9, Math.min(1.45, 0.52 / cam.aspect));
    const width = d.length * (d.grow ?? 1);
    const height = d.height * (d.grow ?? 1);
    const portrait = cam.aspect < 0.72;
    // Use both axes. On a phone the narrow horizontal field limits the fit.
    return clamp(
      Math.max(width / ((portrait ? 1.72 : 1.48) * half * cam.aspect), height / (1.1 * half), width * 1.52),
      d.parent ? 0.9 : 1.2,
      11.8,
    );
  }

  atEntrance(d) {
    if (!d.sp.den || !d.headBone) return false;
    const p = this.landmarksOf(d).head,
      den = this.mod.den;
    // Protect the arc of the lens outside the pillars too. Otherwise
    // a small nod across the threshold can send a close-up the long
    // way round the post. Leave a little room before releasing it.
    const margin = this.atDen && this.animal === d ? 0.21 : 0;
    const approaching = !this.portrait && d.state === 'walk' && p.z < d.pos.z - 0.26;
    return Math.abs(p.x - den.x) < den.hx * 1.39 + margin && p.z < den.mouth.z + (approaching ? 1.02 : 0.18) + margin;
  }

  // A side view works on the meadow. Ease towards the entrance as the
  // head disappears under the arch so neither post can hide the snout.
  gateAngle(d) {
    const front = this.mod.den.mouth.z + 0.67;
    return clamp(1.46 + (d.pos.z - front) * 0.53, 0.63, 1.46);
  }

  // Steer the muzzle away from dark rocks just behind its outline. They
  // can make it look buried even when nothing obstructs the actual view.
  background(cam, d) {
    const { head, nose, hasNose } = this.landmarksOf(d);
    const p = hasNose ? nose : head;
    temp.subVectors(p, cam).normalize();
    const pad = Math.min(0.13, d.height * (d.grow ?? 1) * 0.17);
    for (const o of this.blockers) {
      if (!o.rock || o.top < p.y - pad - 0.18 || o.y > p.y + pad) continue;
      const x = o.x - p.x,
        z = o.z - p.z;
      const depth = x * temp.x + z * temp.z;
      if (depth < 0 || depth > 0.53 || o.top + pad < p.y + temp.y * depth) continue;
      const r = o.r + pad;
      if ((x - depth * temp.x) ** 2 + (z - depth * temp.z) ** 2 < r * r) return 1.58;
    }
    return 0;
  }

  // Measure each eye on the posed head. A clear ray to the skull can
  // still put the lens above the plates, or behind a turning animal.
  faceCost(cam, d) {
    const eyes = this.landmarksOf(d).eyes;
    if (!eyes) return 0;
    let front = -2,
      focus;
    for (const { point, axis } of eyes) {
      const alignment = temp.subVectors(cam, point).normalize().dot(axis);
      if (alignment > front) {
        front = alignment;
        focus = point;
      }
    }
    const rise = temp.subVectors(cam, focus).normalize().y;
    const tilt = MathUtils.smoothstep(rise, 0.43, 0.92);
    const glance = 1 - MathUtils.smoothstep(front, 0.24, 0.86);
    const visible = this.obstruction(cam, focus, d, true);
    return Math.min(42, visible) + 9 * tilt + 12 * glance + 1.4 * (1 - front);
  }

  frameCost(cam, d, point, moving = false) {
    const close = this.portrait && d.headBone;
    // The foliage is cleared by the shader when the shot begins.
    if (close) moving = true;
    let score = this.obstruction(cam, point, d, moving);
    if (d.headBone) {
      const { head, nose, hasNose } = this.landmarksOf(d);
      score += this.obstruction(cam, head, d, moving) * 1.55;
      if (hasNose) score += this.obstruction(cam, nose, d, moving) * (this.portrait ? 0.96 : 0.55);
      // A clear ray through the arch can still put the tail directly
      // over the face. Read the silhouette from the head, so a turn
      // near the threshold opens towards a three-quarter view.
      if (this.atDen && !close && d.sp.den) {
        const back = Math.atan2(head.x - cam.x, head.z - cam.z) - d.heading;
        score += 14 * MathUtils.smoothstep(Math.cos(back), 0.42, 0.91) + 0.31 * this.faceCost(cam, d);
      }
      if (this.meal?.owner === d && this.meal.blend > 0.45) score += this.obstruction(cam, this.meal.anchor, d, true);
    }
    if (close) {
      score += this.faceCost(cam, d);
      // A terrain or den hit can short-circuit a ray before it has
      // tested neighbours. Never put the lens inside one in a crowd.
      if (score > 4) {
        this.bodies();
        for (const { d: other, centre, r } of this.occluders) {
          if (other !== d && cam.distanceToSquared(centre) < (r + 0.016) ** 2) {
            score += 300;
            break;
          }
        }
      }
    }
    if (this.portrait) {
      // Reject a shot looking through the subject's own shoulder or neck.
      fromBody.subVectors(point, cam);
      const length2 = fromBody.lengthSq();
      this.bodies();
      for (const o of this.occluders) {
        if (o.d !== d) continue;
        temp.subVectors(o.centre, cam);
        const f = temp.dot(fromBody) / Math.max(0.001, length2);
        if (f < -0.12 || f > 0.81) continue;
        if (temp.addScaledVector(fromBody, -f).lengthSq() < o.r * o.r * (o.wing ? 1.32 : 0.67)) score += 5;
      }
    }
    return score;
  }

  closeUp(on) {
    if (!this.animal?.headBone && !this.animal?.isNest) return;
    this.portrait = on;
    this.manual = false;
    this.mealFrame(this.animal, 0, true);
    this.reframe(true);
  }

  reframe(first = false) {
    const d = this.animal;
    if (!d) return;
    const rig = this.rig,
      distance = this.radius(d),
      p = this.centre(d, this.focus);
    const heading = this.portrait ? this.bearing : (d.heading ?? 0);
    rig.limits.minRadius = this.portrait ? Math.min(this.minRadius, Math.max(0.27, distance * 0.47)) : this.minRadius;
    let best = Infinity,
      goal;
    const beak = this.portrait && d.sp.flyer;
    this.atDen = this.atEntrance(d);
    const low =
      d.isNest && this.portrait
        ? 0.83
        : this.atDen
          ? 1.51
          : beak
            ? 1.21
            : this.portrait
              ? 1.37
              : d.isNest
                ? 0.84
                : d.parent
                  ? 0.92
                  : d.sp.flyer
                    ? 1.245
                    : 1.27;
    const offsets = [
      1.1,
      -1.1,
      1.52,
      -1.52,
      0.62,
      -0.62,
      2.02,
      -2.02,
      0,
      2.68,
      -2.68,
      Math.PI,
      -heading,
      0.3 - heading,
      -0.3 - heading,
    ];
    const candidates =
      d.sp.flyer && !beak
        ? [0.82, -0.82, 1.15, -1.15, 0.5, -0.5, 1.49, -1.49, 0, 2.12, -2.12, Math.PI]
        : beak
          ? [0.78, -0.78, 0.55, -0.55, 1, -1, 0.26, -0.26]
          : this.portrait
            ? [1.15, -1.15, 0.87, -0.87, 1.47, -1.47, 0.6, -0.6, 1.72, -1.72, 0.33, -0.33, 1.93, -1.93]
            : offsets;
    // While Rook walks into the cave, every forward-facing shot would
    // have to look through its back wall. Keep the lens in the opening.
    if (this.atDen) {
      const out = Math.atan2(this.mod.den.x - p.x, Math.max(0.35, this.mod.den.mouth.z - p.z));
      for (const delta of [0, 0.24, -0.24, 0.5, -0.5, 0.78, -0.78]) candidates.push(out + delta - heading);
      if (this.portrait) for (const delta of [-0.95, 0.95, -1.16, 1.16, -1.34, 1.34]) candidates.push(out + delta - heading);
    }
    const depth = this.atDen ? MathUtils.smoothstep(this.mod.den.mouth.z - d.pos.z, 0, 0.89) : 0;
    const gate = this.atDen && !this.portrait ? this.gateAngle(d) : Math.PI;
    const heights = this.atDen
      ? [low, 1.36, 1.56]
      : this.portrait && d.headBone
        ? [low, 1.54, 1.22, 1.04, 0.87, 0.68, 0.46, 0.26]
        : [low, 1.04, 0.75, 0.46, 1.54, 0.26];
    const close = this.portrait && d.headBone;
    const search = (radius, elevations) => {
      for (const phi of elevations) {
        for (const a of candidates) {
          const theta = heading + a,
            h = radius * Math.sin(phi);
          from.set(p.x + h * Math.sin(theta), p.y + radius * Math.cos(phi), p.z + h * Math.cos(theta));
          if (close && Math.abs(from.x) < this.ctx.box.halfW && Math.abs(from.z) < this.ctx.box.halfD) {
            const floor = Math.max(0.04, this.ctx.terrain.height(from.x, from.z)) + 0.076;
            if (from.y < floor) from.y = floor;
          }
          let score = this.frameCost(from, d, p, !first);
          if (radius < distance) score += 2.5;
          // Avoid orbiting back and forth as a neighbour or tail passes.
          // Prefer a small tilt on the current side of the body.
          if (!first && !this.atDen) {
            score += Math.abs(phi - rig.phi) * 0.94;
            if (this.portrait && Math.sign(a) !== Math.sign(this.relativeAngle)) score += 3.15;
          }
          if (this.portrait && !d.isNest && !beak && !this.atDen && score < 6) score += this.background(from, d);
          score +=
            Math.abs(turn(theta, rig.theta)) * (first ? 0.44 : 1.15) +
            Math.abs(Math.abs(turn(a, 0)) - (d.sp.flyer ? 0.82 : 1.24)) * (d.sp.flyer ? 2.5 : 1.1);
          score += Math.abs(low - phi) * 2.1;
          if (this.portrait) {
            const sun = this.ctx.uniforms.uLightDir.value;
            score -= 0.73 * (sun.x * Math.sin(theta) + sun.z * Math.cos(theta));
          }
          if (from.z < -3.15) score += 3.6;
          if (Math.abs(from.x) > 8.65) score += 1.5;
          if (this.atDen) {
            const angle = Math.abs(turn(theta, 0));
            score += angle * (this.portrait ? 1.52 : 0.78 + depth * 3.02);
            score += Math.max(0, angle - gate) * 18 + (Math.cos(theta) < 0 ? 55 : 0);
          }
          if (score < best) {
            best = score;
            goal = { theta: closer(theta, rig.theta), phi, radius };
          }
        }
        if (best < 2.7) break;
      }
    };
    search(distance, heights);
    // If a rock or shoulder fills the whole orbit, try the clear
    // space just inside it, reserving more room for the flying bill.
    if (close && best > 8 && !beak && distance > 0.37) {
      search(
        Math.max(0.35, distance * (d.sp.id === 'triceratops' ? 0.873 : 0.79)),
        this.atDen ? [1.5, 1.28, 1.62] : [1.37, 1.54, 1.13, 0.95],
      );
    }
    if (goal) {
      Object.assign(rig.goal, goal);
      if (this.portrait || d.sp.flyer) this.relativeAngle = turn(goal.theta, heading);
      if (d.sp.flyer) this.flight.reset(this, d);
    }
    this.intro = first ? 0.82 : 0;
    this.trackedSize = d.length;
    rig.goalTarget.copy(p);
    this.hold = d.parent || d.isNest ? 0.67 : first ? 1.4 : 2.4;
    this.obscured = 0;
    if (this.reduced) rig.update(0);
  }

  follow(d) {
    if (!this.animal) this.returnMode = this.mode;
    this.mode = 'track';
    this.portrait = !!(this.portrait && this.animal && this.animal.sp === d.sp && d.headBone);
    this.animal = d;
    this.manual = false;
    this.mealFrame(d, 0, true);
    this.showCase(false);
    this.reframe(true);
  }

  // Cloud bodies are drawn after the animal update. Attenuate only those actually
  // between us and the subject. Cloud shadows, wind, rain and simulation are unchanged.
  beforeRender(dt) {
    this.shot.update(this, dt);
    const p = this.ctx.camera.position;
    const film = this.mod.interact?.docu;
    const target = film?.on ? film.look : this.animal ? this.focus : null;
    if (film?.on && film.story) {
      // The director runs after the guide. Refresh the rays at the cut
      // itself so the first frame never clears the previous backdrop.
      const S = film.story,
        a = S.d.duel?.def || S.d.owner || S.d;
      const b = S.partner || S.d.duel?.rex;
      this.clearance = clamp((S.d.length || 0.55) * 0.39, 0.24, 1.02);
      this.leaves.value.set(target.x, target.y, target.z, this.clearance);
      if (a.headBone) {
        const head = this.landmarksOf(a).head;
        this.face.value.set(head.x, head.y, head.z, clamp(a.length * 0.24, 0.13, 0.7));
      } else this.face.value.w = 0;
      if (b?.headBone) {
        const head = this.landmarksOf(b).head;
        // Overshoot the smaller subject slightly, keeping leaflets
        // across a calf's face in front of the end of the fade.
        to.copy(p).lerp(head, 1.12);
        this.leaves.value.set(to.x, to.y, to.z, clamp(b.length * 0.38, 0.21, 0.86));
      }
    }
    for (const c of this.ctx.modules.clouds?.list || []) {
      const u = c.material?.uniforms?.uLook2;
      if (!u) continue;
      let alpha = 1;
      if (target) {
        from.subVectors(target, p);
        const t = clamp(temp.subVectors(c.position, p).dot(from) / Math.max(0.01, from.lengthSq()), 0, 1);
        const gap = temp.addScaledVector(from, -t).length();
        const size = c.size * 1.28 + this.clearance * 0.34;
        alpha = MathUtils.smoothstep(gap, size + 0.26, size + 0.88);
      } else if (this.mode === 'aerial') alpha = 0.24;
      c.jtAlpha = (c.jtAlpha ?? alpha) + (alpha - (c.jtAlpha ?? alpha)) * (dt && !this.reduced ? 1 - Math.exp(-10 * dt) : 1);
      u.value.x *= c.jtAlpha;
      if (c.jtAlpha < 0.01) c.mesh.visible = false;
    }
  }

  get reduced() {
    return this.motion.matches;
  }

  update(dt) {
    const r = this.rig,
      d = this.animal,
      film = this.mod.interact?.docu;
    if (d && !film?.on) {
      this.mealFrame(d, dt);
      this.centre(d, this.focus);
      r.goalTarget.copy(this.focus);
      if (!this.manual && this.trackedSize && Math.abs(d.length / this.trackedSize - 1) > 0.13) {
        r.goal.radius = this.radius(d);
        this.trackedSize = d.length;
      }
      if (!this.manual && !this.reduced && this.atDen !== this.atEntrance(d)) this.reframe();
      if (this.atDen && !this.portrait && !this.manual && !this.reduced) {
        const angle = turn(r.goal.theta, 0);
        const gate = this.gateAngle(d);
        r.goal.theta += clamp(clamp(angle, -gate, gate) - angle, -dt * 1.6, dt * 1.6);
      }
      if (this.atDen && this.portrait && !this.manual && !this.reduced) {
        // Follow the safe part of the entrance as Rook rounds either
        // post. Waiting for a ray to hit the jamb leaves the lens inside
        // stone for half a stride during the turn.
        const h = this.landmarksOf(d).head;
        const exit = Math.atan2(this.mod.den.x - h.x, Math.max(0.69, this.mod.den.mouth.z - h.z + 0.14));
        const lead = turn(exit, r.goal.theta);
        const band = clamp(0.57 + (h.z - this.mod.den.mouth.z) * 0.315, 0.19, 0.53);
        r.goal.theta += clamp(lead - clamp(lead, -band, band), -dt * 2.1, dt * 2.1);
      }
      if (d.sp.flyer) this.flight.update(this, d, dt);
      else if (this.portrait) {
        // Follow translation quickly enough to keep a running animal framed.
        // Let the head turn independently within a dead band to avoid camera bob.
        const near = r.target.distanceToSquared(this.focus) < r.goal.radius * r.goal.radius * 0.24;
        r.target.lerp(this.focus, 1 - Math.exp(-(near ? 20 : 3) * dt));
        if (!this.manual && !this.reduced && !this.atDen) {
          const drift = turn(this.bearing + this.relativeAngle, r.goal.theta);
          const band = 0.24;
          const correction = drift - clamp(drift, -band, band);
          r.goal.theta += clamp(correction * 2.8, -1.24, 1.24) * dt;
        }
      }
      r.idle = 0;
      if (!this.manual && !this.reduced && (this.hold -= dt) <= 0) {
        this.hold = this.portrait ? 0.18 : 0.32;
        // A preening bill deliberately meets its own hand. Test the eye
        // separately so that contact cannot send the lens over the crest.
        const cost =
          d.sp.flyer && d.state === 'perch' && d.perch.act
            ? this.obstruction(this.ctx.camera.position, this.landmarksOf(d).head, d, true)
            : this.frameCost(this.ctx.camera.position, d, this.focus, true);
        this.obscured = cost >= 9 ? this.obscured + 1 : 0;
        if (this.obscured >= 3 || (this.obscured >= 2 && cost >= 22) || (this.atDen && cost >= 20)) {
          this.reframe();
          // More frequent short corrections are preferable to a long hold
          // behind a sibling, but give the orbit time to reach the new angle.
          if (this.portrait) this.hold = clamp(Math.abs(turn(r.goal.theta, r.theta)) * 0.59, this.atDen ? 0.26 : 0.74, 1.85);
        }
      }
    }
    const target = film?.on ? film.look : d ? this.focus : null;
    const amount =
      this.portrait && d && !film?.on
        ? clamp(r.goal.radius * 0.36, 0.15, 0.56)
        : target
          ? Math.min(1.05, Math.max(0.24, (film?.on ? film.story?.d?.length : d.length) * 0.38 || 0.4))
          : 0;
    this.clearance += (amount - this.clearance) * (dt && !this.reduced ? 1 - Math.exp(-6 * dt) : 1);
    // A long neck can carry the face a full canopy away from the hips.
    // Keep a second, narrower sight line clear to the moving head.
    const subject = film?.on ? film.story?.d : d;
    if (subject?.headBone && target) {
      subject.headBone.getWorldPosition(to);
      this.face.value.set(to.x, to.y, to.z, Math.max(0.14, this.clearance * (subject.sp.tooBig ? 0.68 : 0.54)));
    } else this.face.value.w = 0;
    if (target) this.leaves.value.set(target.x, target.y, target.z, this.clearance);
    else this.leaves.value.w = this.clearance < 0.01 ? 0 : this.clearance;
  }
}
