// Shared sight lines for the field guide and the film director. Use the live skeleton for
// framing, and cheap proxies for obstructions. A raycast against the whole forest every
// time a shot is proposed can easily cost more than the frame.
import { Vector3, MathUtils, Box3 } from 'three';
import { Horizon } from './horizon.js';

const turn = (to, from) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
const { clamp } = MathUtils;
const closer = (a, b) => b + turn(a, b);
const headShots = {
  trex: [0.99, 0.41],
  triceratops: [1.31, 0.21],
  brachiosaurus: [0.69, 0.34],
  stegosaurus: [0.54, 0.39],
  pteranodon: [0.83, 0.27],
};
const from = new Vector3(),
  fromBody = new Vector3(),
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
    this.muzzle = new Vector3();
    this.focus = new Vector3();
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
        top,
        r: t.r + 0.035,
        crown: t.leafY ?? t.crownY,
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
        top: ground + Math.max(0.21, r.r * 1.45),
        r: r.r + 0.045,
        crown: 99,
        width: 0,
      });
    }
    const update = rig.update.bind(rig);
    rig.update = (dt) => {
      rig._updateFit();
      if (this.aspect !== camera.aspect) {
        this.aspect = camera.aspect;
        this.caseFit = Math.max(1, 22.5 / (2 * Math.tan((camera.fov * Math.PI) / 360) * camera.aspect * 21.5));
        if (this.animal && !this.manual) this.reframe(true);
      }
      const fit = this.mode === 'case' ? this.caseFit : 1;
      rig.fit = dt && !this.reduced ? rig.fit + (fit - rig.fit) * (1 - Math.exp(-8 * dt)) : fit;
      // The orbit rig normally eases a fixed fraction of *all* remaining
      // travel per frame. Limit automatic corrections, especially a change
      // of side when a second animal walks into a close-up.
      const goal = rig.goal.theta;
      const paced = this.animal && !this.manual && dt > 0 && !this.reduced && !mod.interact?.docu?.on;
      if (paced) {
        const rate = this.intro > 0 ? 3.35 : this.portrait ? 1.84 : 1.46;
        const step = (rate * dt) / (1 - Math.exp(-7 * dt));
        rig.goal.theta = rig.theta + clamp(turn(goal, rig.theta), -step, step);
        this.intro = Math.max(0, this.intro - dt);
      }
      update(dt);
      if (paced) rig.goal.theta = closer(goal, rig.theta);
      if (this.mode !== 'case') this.keepAboveGround(camera, rig.target);
      const raised =
        this.animal && !this.manual && this.aspect < 0.9 && !mod.guide?.card?.hidden && !mod.guide?.tab && !mod.interact?.photo;
      const desired = raised ? -0.128 : 0;
      this.shift = this.reduced || !dt ? desired : (this.shift || 0) + (desired - (this.shift || 0)) * (1 - Math.exp(-10 * dt));
      if (this.shift && this.mode !== 'case') camera.rotateX(this.shift);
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
    const idx = (x, y, z) => Math.floor((x - lo.x) / cell) + n * (Math.floor((y - lo.y) / cell) + m * Math.floor((z - lo.z) / cell));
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
    if (Math.abs(p.x) < box.halfW && Math.abs(p.z) < box.halfD) {
      const floor = Math.max(0.04, this.ctx.terrain.height(p.x, p.z)) + 0.14;
      if (p.y < floor) {
        p.y = floor;
        camera.lookAt(point);
      }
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
      place(c.target.x, c.target.y, c.target.z, c.theta, c.phi, c.radius);
    } else if (mode === 'ground') {
      place(0.75, 0.98, -0.48, 0.38, 1.43, 5.8);
    } else if (mode === 'aerial') {
      place(0, 0.45, 0, portrait ? -1.42 : -0.1, 0.32, portrait ? 15.5 : 13.6);
    } else {
      if (portrait) place(-0.075, 1.38, -0.94, 0.345, 1.633, 7.67);
      else place(-0.14, 1.37, -0.64, 0.244, 1.526, 8.95);
    }
    r.poke();
    this.leaves.value.w = this.face.value.w = this.clearance = 0;
    if (immediate || this.reduced) r.update(0);
  }

  // Sample the animated hips, chest, head and tail once per framing check.
  // A tall animal can completely mask a calf even when its feet are off the ray.
  bodies() {
    if (this.sampledAt === this.mod.clock && this.occluders) return;
    this.sampledAt = this.mod.clock;
    const list = (this.occluders ||= []);
    let index = 0;
    const mark = (d, bone, r) => {
      if (!bone) return;
      const o = (list[index] ||= { centre: new Vector3() });
      bone.getWorldPosition(o.centre);
      o.d = d;
      o.r = r;
      index++;
    };
    for (const d of this.mod.walkers || []) {
      if (!d.root.visible) continue;
      const size = d.length * d.grow;
      const r = Math.max(0.017, d.bodyRadius());
      for (const b of d.pushBones) mark(d, b, Math.max(r * 1.17, size * 0.122));
      mark(d, d.headBone, Math.max(r * 0.78, size * (d.sp.id === 'triceratops' ? 0.15 : 0.089)));
      mark(d, d.flex.neck[1], r * 0.83);
      mark(d, d.flex.tail[1], r * 0.78);
      for (const leg of d.feet.legs) mark(d, leg.b, r * 0.46);
    }
    list.length = index;
  }

  // A short ray segment checked against terrain, rock, trunks, canopy and neighbours.
  // Callers supply the eyes as well as the body — a visible tail is not a clear shot.
  obstruction(cam, point, d) {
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
      if (sq < b.r * b.r) cost += 6;
      else if (y > b.crown - 0.05 && sq < b.width * b.width) cost += 1.5;
      if (cost >= 12) return 12;
    }
    this.bodies();
    const inv = 1 / Math.max(0.00001, dx * dx + dy * dy + dz * dz);
    for (const { d: other, centre: p, r } of this.occluders) {
      if (other === d || other === d?.owner || other === d?.duel?.rex || other === d?.duel?.def) continue;
      const t = clamp(((p.x - cam.x) * dx + (p.y - cam.y) * dy + (p.z - cam.z) * dz) * inv, 0, 0.97);
      const x = cam.x + dx * t - p.x,
        y = cam.y + dy * t - p.y,
        z = cam.z + dz * t - p.z;
      const limit = r + 0.04 + Math.min(0.16, d?.length * 0.08 || 0.08) * (1 - t);
      const frac = (x * x + y * y + z * z) / (limit * limit);
      if (frac < 1) cost += 6 + (1 - frac) * 16;
      else if (frac < 1.65) cost += 1.65 - frac;
    }
    return cost;
  }

  centre(d, out) {
    const p = d.root.position;
    if (this.portrait && d.headBone) {
      d.headBone.getWorldPosition(out);
      const tip = d.skinMesh?.geometry.userData.jtSkin?.snoutIdx ?? -1;
      if (this.mod.weather?.vert(d, tip, this.muzzle)) {
        const dx = this.muzzle.x - out.x,
          dz = this.muzzle.z - out.z;
        this.bearing = dx * dx + dz * dz > 0.00013 ? Math.atan2(dx, dz) : d.heading;
        out.lerp(this.muzzle, headShots[d.sp.id][1]);
      } else this.bearing = d.heading;
      return out;
    }
    out.copy(p);
    if (!d.sp.flyer) {
      out.y += d.height * (d.grow ?? 1) * 0.53;
      if (d.headBone) {
        d.headBone.getWorldPosition(temp);
        out.lerp(temp, 0.14);
      }
    }
    return out;
  }

  radius(d) {
    const cam = this.ctx.camera;
    const half = Math.tan((cam.fov * Math.PI) / 360);
    if (this.portrait && d.headBone) {
      const scale = (d.k ?? 1) * (d.grow ?? 1);
      const width = headShots[d.sp.id][0] * scale;
      return Math.max(0.35, width * Math.max(1, 1.055 / cam.aspect));
    }
    if (d.isNest) return Math.max(0.9, Math.min(1.45, 0.52 / cam.aspect));
    const width = d.sp.flyer ? Math.max(0.95, d.length * 2.35) : d.length * (d.grow ?? 1);
    const height = d.height * (d.grow ?? 1);
    const portrait = cam.aspect < 0.72;
    // Use both axes. On a phone the narrow horizontal field limits the fit.
    return clamp(
      Math.max(width / ((portrait ? 1.72 : 1.48) * half * cam.aspect), height / (1.1 * half), width * 1.52),
      d.parent ? 0.9 : 1.2,
      11.8,
    );
  }

  frameCost(cam, d, point) {
    let score = this.obstruction(cam, point, d);
    if (d.headBone) {
      d.headBone.getWorldPosition(to);
      score += this.obstruction(cam, to, d) * 1.2;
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
        if (temp.addScaledVector(fromBody, -f).lengthSq() < o.r * o.r * 0.67) score += 5;
      }
    }
    return score;
  }

  closeUp(on) {
    if (!this.animal?.headBone) return;
    this.portrait = on;
    this.manual = false;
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
    const low = this.portrait ? 1.37 : d.isNest ? 0.84 : d.parent ? 0.92 : d.sp.flyer ? 1.51 : 1.27;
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
    const candidates = this.portrait ? [1.15, -1.15, 0.82, -0.82, 1.47, -1.47, 0.48, -0.48, 0.16, -0.16] : offsets;
    for (const phi of [low, 1.04, 0.75, 0.46, 1.54, 0.26]) {
      for (const a of candidates) {
        const theta = heading + a,
          h = distance * Math.sin(phi);
        from.set(p.x + h * Math.sin(theta), p.y + distance * Math.cos(phi), p.z + h * Math.cos(theta));
        let score = this.frameCost(from, d, p);
        score += Math.abs(turn(theta, rig.theta)) * (first ? 0.44 : 1.15) + Math.abs(Math.abs(turn(a, 0)) - 1.24) * 1.1;
        score += Math.abs(low - phi) * 2.1;
        if (this.portrait) {
          const sun = this.ctx.uniforms.uLightDir.value;
          score -= 0.73 * (sun.x * Math.sin(theta) + sun.z * Math.cos(theta));
        }
        if (from.z < -3.15) score += 3.6;
        if (Math.abs(from.x) > 8.65) score += 1.5;
        if (d.sp.predator && d.inDen?.()) score += Math.abs(turn(theta, 0)) * 2.5;
        if (score < best) {
          best = score;
          goal = { theta: closer(theta, rig.theta), phi, radius: distance };
        }
      }
      if (best < 2.7) break;
    }
    if (goal) {
      Object.assign(rig.goal, goal);
      if (this.portrait) this.relativeAngle = turn(goal.theta, heading);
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
    this.showCase(false);
    this.reframe(true);
  }

  // Cloud bodies are drawn after the animal update. Attenuate only those actually
  // between us and the subject. Cloud shadows, wind, rain and simulation are unchanged.
  beforeRender(dt) {
    const p = this.ctx.camera.position;
    const film = this.mod.interact?.docu;
    const target = film?.on ? film.look : this.animal ? this.focus : null;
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
      this.centre(d, this.focus);
      r.goalTarget.copy(this.focus);
      if (!this.manual && this.trackedSize && Math.abs(d.length / this.trackedSize - 1) > 0.13) {
        r.goal.radius = this.radius(d);
        this.trackedSize = d.length;
      }
      if (this.portrait) {
        // Follow translation quickly enough to keep a running animal framed.
        // Let the head turn independently within a dead band to avoid camera bob.
        const near = r.target.distanceToSquared(this.focus) < r.goal.radius * r.goal.radius * 0.24;
        r.target.lerp(this.focus, 1 - Math.exp(-(near ? 20 : 3) * dt));
        if (!this.manual && !this.reduced) {
          const drift = turn(this.bearing + this.relativeAngle, r.goal.theta);
          const correction = drift - clamp(drift, -0.24, 0.24);
          r.goal.theta += clamp(correction * 2.8, -1.24, 1.24) * dt;
        }
      } else if (d.sp.flyer) {
        r.target.lerp(this.focus, 1 - Math.exp(-13 * dt));
      }
      r.idle = 0;
      if (!this.manual && !this.reduced && (this.hold -= dt) <= 0) {
        this.hold = this.portrait ? 0.18 : 0.32;
        const cost = this.frameCost(this.ctx.camera.position, d, this.focus);
        this.obscured = cost >= 5 ? this.obscured + 1 : 0;
        if (this.obscured >= 3 || (this.obscured >= 1 && cost >= 9)) {
          this.reframe();
          // More frequent short corrections are preferable to a long hold
          // behind a sibling, but give the orbit time to reach the new angle.
          if (this.portrait) this.hold = clamp(Math.abs(turn(r.goal.theta, r.theta)) * 0.52, 0.48, 1.85);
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
