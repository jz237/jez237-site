// The Lantern: six-axis flight, hull, light, and the camera that rides it.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp, lerp } from '../core/noise.js';
const V = new THREE.Vector3(), V2 = new THREE.Vector3(), N = new THREE.Vector3(), Q = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
export class Player {
  constructor(G) { this.G = G; this.pos = new THREE.Vector3(); this.vel = new THREE.Vector3(); this.quat = new THREE.Quaternion(); this.ang = new THREE.Vector3(); this.fwd = new THREE.Vector3(0, 0, -1); this.right = new THREE.Vector3(1, 0, 0); this.up = new THREE.Vector3(0, 1, 0); this.radius = 1.7; this.trauma = 0; this.kick = new THREE.Vector3(); this.recoil = 0; this.chase = false; this.camPos = new THREE.Vector3(); this.reset(); }
  reset() { const m = k => this.G.mods?.get(k) ?? 1; this.vel.set(0, 0, 0); this.ang.set(0, 0, 0); this.hullMax = Math.round(100 * m('hull')); this.lightMax = Math.round(100 * m('light')); this.hull = this.hullMax; this.light = this.lightMax; this.boost = 1; this.alive = true; this.invuln = 0; this.hurtT = 0; this.speed = 0; this.hitDir = null; this.sinceHit = 99; this.boosting = false; this.trauma = 0; this.control = true; this.leveling = false; this.lean = 0; }
  // keep: goes on as fast as before, only the other way
  place(pos, dir, { keep = false } = {}) { const v = keep ? this.vel.length() : 0; this.pos.copy(pos); Q.setFromRotationMatrix(new THREE.Matrix4().lookAt(pos, V.copy(pos).add(dir), Math.abs(dir.y) > .98 ? Z : Y)); this.quat.copy(Q); this.vel.set(0, 0, 0); this.axes(); if (keep) this.vel.copy(this.fwd).multiplyScalar(v); this.camPos.copy(pos); }
  axes() { this.fwd.set(0, 0, -1).applyQuaternion(this.quat); this.right.set(1, 0, 0).applyQuaternion(this.quat); this.up.set(0, 1, 0).applyQuaternion(this.quat); }
  // want: {x,y,z,yaw,pitch,roll, boost}. Comes from Input.read or from the autopilot.
  update(dt, want) {
    const G = this.G, S = G.save.settings; this.invuln = Math.max(0, this.invuln - dt); this.sinceHit += dt; this.hurtT = Math.max(0, this.hurtT - dt * 1.6); this.trauma = Math.max(0, this.trauma - dt * 1.5); this.recoil = damp(this.recoil, 0, 9, dt);
    if (!this.alive) { this.vel.multiplyScalar(Math.exp(-.5 * dt)); this.pos.addScaledVector(this.vel, dt); G.world.collide(this.pos, this.radius, N); this.camera(dt); return; }
    if (!this.control) want = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0 };
    if (G.state === 'play' && !G.demo) { if (G.input.pressed('level')) this.leveling = true; if (G.input.pressed('view') && G.powers.dawnState === 'idle') this.chase = !this.chase; } if (want.roll) this.leveling = false; if (this.light < (G.mods.has('patient') ? this.lightMax : this.lightMax * .6)) this.refuel(2.5 * G.mods.get('regen') * dt);
    // turning: mouse is direct, with a touch of banking weight
    this.quat.multiply(Q.setFromAxisAngle(Y, clamp(want.yaw, -.35, .35))).multiply(Q.setFromAxisAngle(X, clamp(want.pitch, -.35, .35))); this.ang.z = damp(this.ang.z, want.roll * 2.3 / G.pace.time, 9, dt); this.quat.multiply(Q.setFromAxisAngle(Z, this.ang.z * dt)); this.turnX = damp(this.turnX || 0, want.yaw * G.pace.time / Math.max(dt, .004), 8, dt); this.turnY = damp(this.turnY || 0, want.pitch * G.pace.time / Math.max(dt, .004), 8, dt);
    if (S.autoLevel && !want.roll && Math.abs(this.fwd.y) < .9) { const roll = Math.atan2(this.right.y, this.up.y); this.quat.multiply(Q.setFromAxisAngle(Z, -roll * Math.min(1, dt * 1.6))); }
    if (this.leveling) { const roll = Math.atan2(this.right.y, this.up.y); this.quat.multiply(Q.setFromAxisAngle(Z, -roll * Math.min(1, dt * 6))); if (Math.abs(roll) < .01) this.leveling = false; } this.quat.normalize(); this.axes();
    const canBoost = want.boost && this.boost > .02 && (Math.abs(want.x) + Math.abs(want.y) + Math.abs(want.z) > .1); if (canBoost && !this.boosting && this.boost > .15) { this.boosting = true; G.audio.play('boost', { gain: .4 + .6 * this.boost }); this.kick.addScaledVector(this.fwd, -.25); } if (!canBoost) this.boosting = false; this.boost = clamp(this.boost + (this.boosting ? -dt / (2.6 * G.mods.get('boost')) : G.slip?.rest > 0 ? 0 : dt / 4.2)); if (this.boost <= .02) this.boosting = false;
    const acc = (this.boosting ? 128 : 74 * (G.mode === 'climb' ? 1 : G.pace.cruise)) * G.mods.get('speed'), drag = 2.35; V.set(0, 0, 0).addScaledVector(this.right, want.x).addScaledVector(this.up, want.y).addScaledVector(this.fwd, want.z); if (V.lengthSq() > 1) V.normalize(); this.vel.addScaledVector(V, acc * dt * (this.slow || 1)); const under = G.level?.liquid?.kind === 'water' && this.pos.y < G.level.liquid.y; this.under = under; this.vel.multiplyScalar(Math.exp(-(under ? 3.3 : drag) * dt)); this.slow = 1; this.thrust = V.length() * (this.boosting ? 1.6 : 1);
    let left = this.vel.length() * dt; const steps = Math.max(1, Math.ceil(left / .8)); for (let i = 0; i < steps; i++) { this.pos.addScaledVector(this.vel, dt / steps); this.touch(dt); } this.speed = this.vel.length();
    if (G.level?.liquid?.kind === 'melt' && this.pos.y < G.level.liquid.y + 2.2) { this.hurt(38 * dt, null, 'melt', true); this.vel.y += 90 * dt; }
    this.camera(dt);
  }
  touch() {
    const G = this.G, d = G.world.collide(this.pos, this.phasing ? .6 : this.radius, N); if (d > 0) { const into = -this.vel.dot(N); if (into > 0) { this.vel.addScaledVector(N, into * 1.25); if (into > 9) { G.fx.impact(V.copy(this.pos).addScaledVector(N, -this.radius), N, 'rock', clamp(into / 34)); this.shake(clamp(into / 60) * .8); G.audio.play('scrape', { gain: clamp(into / 34) }); G.noise?.make('bump', this.pos, .15 * clamp(into / 16, .6, 1)); if (into > 27 && !this.phasing) this.hurt((into - 27) * .32, null, 'rock'); } } }
    for (const f of G.colliders) f(this.pos, this.radius, this.vel); // gates and other solid props push here
  }
  hurt(amount, from, kind = 'shot', quiet) {
    const G = this.G; if (G.arrive?.on && amount < 5000) return; /* nobody is hurt who has only just come in: see arrive.js */ if (G.slip?.active && this.alive && !quiet) G.slip.through(from, kind); if (!this.alive || this.invuln > 0 || G.state === 'complete' || this.god) return; amount *= ([.55, 1, 1.5][G.save.settings.difficulty] ?? 1) * G.mods.get('guard'); this.hull -= amount; this.sinceHit = 0; this.hurtT = Math.min(1, this.hurtT + amount / 26); if (!quiet) { this.shake(clamp(amount / 30) + .12); G.audio.play('hurt', { gain: clamp(.4 + amount / 30) }); } this.hitDir = from ? from.clone() : null; G.events.emit('player-hit', { amount, from, kind }); if (this.hull <= 0 && amount < 5000 && G.boons?.secondWind()) return; if (this.hull <= 0) { this.hull = 0; this.alive = false; G.events.emit('player-dead', { kind, from }); }
  }
  heal(n) { this.hull = Math.min(this.hullMax, this.hull + n); } refuel(n) { this.light = Math.min(this.lightMax, this.light + n); }
  spend(n) { if (this.light < n) return false; this.light -= n; return true; }
  shake(n) { this.trauma = clamp(this.trauma + n * (this.G.save.settings.shake ?? 1)); }
  // How far along the sight line something solid is
  aim(max = 260) { const d = this.G.world.raycast(this.pos, this.fwd, max); return d < 0 ? max : d; }
  // The lens never stands in the skin of the water, where it would see nothing but white: a hand's breadth from it, it is held on the side it came from until it is through
  dry(p) { const L = this.G.level?.liquid; if (L?.kind !== 'water') { this.wetSide = 0; return; } const h = p.y - L.y; if (Math.abs(h) >= .28 || !this.wetSide) this.wetSide = h < 0 ? -1 : 1; if (Math.abs(h) < .28) p.y = L.y + .28 * this.wetSide; }
  camera(dt) {
    const G = this.G, c = G.gfx.camera, t = G.gfx.time, s = this.trauma * this.trauma; this.kick.multiplyScalar(Math.exp(-7 * dt)); c.quaternion.copy(this.quat); if (this.lean) c.quaternion.multiply(Q.setFromAxisAngle(Z, this.lean)); if (s > 1e-4) c.quaternion.multiply(Q.setFromEuler(new THREE.Euler(s * .06 * Math.sin(t * 47), s * .06 * Math.sin(t * 39 + 1), s * .10 * Math.sin(t * 33 + 2))));
    const want = lerp(G.save.settings.fov, G.save.settings.fov + 13, this.boosting ? 1 : 0); this.fov = damp(this.fov || want, want, 5, dt); if (G.state !== 'photo') c.fov = this.fov + this.recoil * 1.5; this.chaseK = damp(this.chaseK || 0, this.chase ? 1 : 0, 6, dt);
    V.copy(this.pos).add(this.kick); if (this.chaseK > .01) { V2.copy(this.fwd).multiplyScalar(-9.5).addScaledVector(this.up, 2.9).multiplyScalar(this.chaseK); const L = V2.length(); V2.normalize(); const h = G.world.raycast(this.pos, V2, L, .7); V.addScaledVector(V2, h < 0 ? L : Math.max(.2, h)); } this.dry(V); c.position.copy(V);
    const l = G.gfx.lamp; l.pos.copy(this.pos).addScaledVector(this.up, -.75).addScaledVector(this.right, .35); l.dir.copy(this.fwd);
  }
}
