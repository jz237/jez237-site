// Camera direction: title orbit, fly-in, follow, free look, replay cameras and photo mode.
import * as THREE from 'three/webgpu';
import { clamp, lerp, smooth } from '../sim/math.mjs';
const V3 = THREE.Vector3, EYE = new V3(), AIM = new V3(), SIDE = new V3(), RAD = Math.PI / 180, PROBE = [[0, 0, 4], [1.6, 0, 1], [-1.6, 0, 1], [0, 1.4, 1], [0.8, -0.2, 1], [-0.8, -0.2, 1]], k = (rate, dt) => 1 - Math.exp(-rate * dt);
export class CameraRig {
  constructor(aspect) { this.cam = new THREE.PerspectiveCamera(24, aspect, 1, 900); this.t = new V3(); this.yaw = 45; this.pitch = 40; this.dist = 40; this.mode = 'title'; this.user = { yaw: 0, pitch: 0, zoom: 1 }; this.shake = 0; this.time = 0; this.focus = 40; this.look = new V3(); this.vel = new V3(); this.drop = 0; this.offset = [0, 0]; this.baseYaw = 45; }
  setCourse(c) { const { min, max } = c.bounds; this.center = new V3((min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2); this.radius = Math.hypot(max[0] - min[0], max[1] - min[1], max[2] - min[2]) / 2; this.baseYaw = c.camYaw ?? 45; this.view = c.camera || {}; this.pads = (c.zones || []).filter((z) => z.kind === 'launch'); this.leap = null; this.over = null; this.rise = 0; this.gala = this.foresee = null; }
  setMode(m, o = {}) { if (m === this.mode && !o.restart) return; this.from = { t: this.t.clone(), yaw: this.yaw, pitch: this.pitch, dist: this.dist }; this.mode = m; this.time = 0; this.opt = o; if (m === 'follow' || m === 'intro') { this.user.yaw = 0; this.user.pitch = 0; } if (o.cut) this.cut = true; if (m === 'replay') { this.from = null; this.cut = true; this.shot = -1; } }
  drag(dx, dy) { this.user.yaw -= dx * 0.28; this.user.pitch = clamp(this.user.pitch + dy * 0.2, -30, 45); this.touched = 0; }
  zoom(f) { this.user.zoom = clamp(this.user.zoom * f, 0.45, 2.4); }
  kick(a) { this.shake = Math.min(1.2, Math.max(this.shake, a)); }
  /** marbles: [{pos:[..], vel:[..], alive}] */
  update(dt, marbles) {
    this.thrown(dt, marbles);
    this.time += dt; this.touched = (this.touched ?? 9) + dt; const live = marbles.filter((m) => m.alive), M = live.length ? live : marbles, portrait = this.cam.aspect < 1, fit = portrait ? clamp(1 / this.cam.aspect, 1, 2) ** 0.75 : 1; let t, yaw, pitch, dist, rate = 7;
    const mid = new V3(); for (const m of M) mid.add(new V3(...m.pos)); if (M.length) mid.divideScalar(M.length); const spread = M.length > 1 ? Math.hypot(M[0].pos[0] - M[1].pos[0], M[0].pos[2] - M[1].pos[2]) : 0;
    const v = M[0]?.vel || [0, 0, 0]; this.vel.lerp(new V3(v[0], v[1] * 0.25, v[2]), k(2.2, dt)); this.drop += (Math.max(0, Math.abs(v[1]) - 5) - this.drop) * k(Math.abs(v[1]) - 5 > this.drop ? 5 : 1.6, dt); /* long falls and launches: step back to show where they end */ const vw = this.view, base = { yaw: this.baseYaw, pitch: vw.pitch ?? 41, dist: (vw.dist ?? 40) * fit }; if (vw.areas) this.overlook(base, mid, dt, fit);
    if (this.mode === 'title') { const a = this.time * 5; t = this.center.clone(); yaw = this.baseYaw + a + this.user.yaw; pitch = 27 + Math.sin(this.time * 0.13) * 4 + this.user.pitch; dist = (this.radius || 40) * 4.1 * this.user.zoom * (portrait ? 1.7 : 1); rate = 3; }
    else if (this.mode === 'free' || this.mode === 'photo') { t = this.mode === 'photo' && this.opt.pos ? new V3(...this.opt.pos) : mid; yaw = base.yaw + this.user.yaw; pitch = clamp(base.pitch + this.user.pitch, 4, 86); dist = base.dist * this.user.zoom; rate = 10; }
    else if (this.mode === 'replay') { // slow television cameras: change angle every few seconds, always near the marble
      this.age = (this.age ?? 0) + dt; this.blind = this.blocked ? (this.blind || 0) + dt : 0; const film = this.foresee && marbles.length === 1; /* the tape knows what comes: cut just before the marble goes behind something, never sooner than a second and a half after the last cut */
      if (this.shot < 0 || this.age > 5.5 || (film ? this.age > 1.5 && (this.blind > 0.12 || this.hides(0.35)) : this.age > 1 && this.blind > 0.4)) { this.shot = this.shot < 0 ? 0 : this.shot + 1; this.age = 0; this.blind = 0; this.cut = true; this.angle = this.frame(this.shot, mid, v, base, fit, film); }
      const A = this.angle; t = mid.clone().addScaledVector(this.vel, 0.12); yaw = A.yaw + this.age * 5; pitch = A.pitch; dist = A.dist; rate = 9; }
    else if (this.mode === 'party') { // the finish, a little closer and lower, turning slowly
      const s = this.opt.calm ? 0 : this.time, e = smooth(s / 4), o = this.opt, W = this.gala; t = new V3(...o.pos); if (W) { if (o.calm && !o.there) o.there = this.cut = true; /* no long way back for those who asked for less motion: it is simply seen from there */ t.set(...W.at); yaw = W.yaw + Math.sin(s * 0.22) * 4; pitch = W.pitch; dist = W.dist; rate = (0.5 + 1.7 * smooth(this.time / 1.6)) * (portrait ? 1.8 : 1); } else { if (o.low === undefined) { const y = base.yaw * RAD, p = (base.pitch - 9) * RAD; EYE.set(Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p)).multiplyScalar(base.dist).add(t); o.low = this.sees?.(EYE, t) === false ? 0 : 9; }
      yaw = base.yaw + Math.sin(s * 0.22) * 16; pitch = base.pitch - e * o.low; dist = base.dist * (1 - e * 0.06); rate = 0.4 + 2.2 * smooth(this.time / 1.6); } }
    else { t = mid.clone().addScaledVector(this.vel, 0.42); if (this.leap && !document.documentElement.classList.contains('calm')) this.ahead(t, mid); yaw = base.yaw + this.user.yaw; pitch = clamp(base.pitch + this.user.pitch, 15, 80); dist = base.dist * this.user.zoom * (1 + this.vel.length() * 0.011 + Math.min(0.3, this.drop * 0.02)) + spread * 1.5; if (this.touched > 2.5) { this.user.yaw *= 1 - k(1.6, dt); this.user.pitch *= 1 - k(1.6, dt); } }
    if (this.from && this.mode !== 'replay') { const T = this.opt.dur ?? (this.mode === 'intro' ? 3.6 : 1.4), a = smooth(this.time / T); if (a >= 1) { this.from = null; if (this.mode === 'intro') this.mode = 'follow'; } else { const f = this.from; let dy = ((yaw - f.yaw + 540) % 360) - 180; this.t.lerpVectors(f.t, t, a); this.yaw = f.yaw + dy * a; this.pitch = lerp(f.pitch, pitch, a); this.dist = Math.exp(lerp(Math.log(f.dist), Math.log(dist), a)); } }
    if (!this.from) { const q = this.cut ? 1 : k(rate, dt); this.cut = false; this.t.lerp(t, q); this.yaw += (yaw - this.yaw) * q; this.pitch += (pitch - this.pitch) * q; this.dist += (dist - this.dist) * k(rate * 0.5, dt); if (q === 1) this.dist = dist; }
    this.shake *= Math.exp(-6 * dt); const y = this.yaw * Math.PI / 180, p = this.pitch * Math.PI / 180, c = this.cam, s = this.shake * 0.35, n = this.time * 47;
    c.position.set(this.t.x + Math.sin(y) * Math.cos(p) * this.dist + Math.sin(n) * s, this.t.y + Math.sin(p) * this.dist + Math.sin(n * 1.31) * s, this.t.z + Math.cos(y) * Math.cos(p) * this.dist); c.lookAt(this.t); this.focus = M.length && this.mode !== 'title' ? c.position.distanceTo(mid) : this.dist;
    const [ox, oy] = this.offset, w = 1000, h = w / c.aspect; if (ox || oy) c.setViewOffset(w, h, -ox * w, oy * h, w, h); else c.clearViewOffset(); c.updateProjectionMatrix();
  }
  /** Lanes sunk between walls are looked into more steeply: camera.areas = [{x, z, w, d, pitch, dist}], coming on over the last four units before the area, and unhurriedly. */
  overlook(base, p, dt, fit) {
    let a = null, most = 0; for (const q of this.view.areas) { const w = 1 - Math.max(0, q.x - p.x, p.x - q.x - q.w, q.z - p.z, p.z - q.z - q.d) / 4; if (w > most) { most = w; a = q; } }
    const o = this.over; if (!o) this.over = { a, w: smooth(most) }; else { if (a) o.a = a; o.w += (smooth(most) - o.w) * (this.cut ? 1 : k(2.2, dt)); } const { a: at, w } = this.over; if (at) { base.pitch = lerp(base.pitch, at.pitch, w); base.dist = lerp(base.dist, at.dist * fit, w); }
  }
  /** Has a catapult just thrown the marble? Read off its place and speed, so a race, a demo and a sent run all look alike. */
  thrown(dt, marbles) {
    if (this.leap && (this.leap.age += dt) > this.leap.dur + 0.3) this.leap = null; const m = marbles.length === 1 && marbles[0].alive ? marbles[0] : null; if (!m) { this.leap = null; this.rise = 0; return; }
    const v = m.vel, p = m.pos; if (v[1] - this.rise > 3) for (const z of this.pads || []) { const b = z.box, near = (k, w, a) => p[a] > b[k] - 1.5 && p[a] < b[k] + b[w] + 1.5; if (near('x', 'w', 0) && near('y', 'h', 1) && near('z', 'd', 2) && Math.hypot((z.to[0] - p[0]) / z.t - v[0], (z.to[2] - p[2]) / z.t - v[2]) < 2.5) this.leap = { to: z.to, dur: z.t, age: 0 }; } this.rise = v[1];
  }
  /** Look half way to where it will come down, easing in and out (not for those who asked for less motion). Nothing is left to do by the time it lands. */
  ahead(t, mid) { const L = this.leap; AIM.set(...L.to).sub(mid).multiplyScalar(0.5); const more = AIM.length() - EYE.subVectors(t, mid).length(); t.lerp(AIM.add(mid), smooth(clamp(L.age / 0.7, 0, 1)) * smooth(clamp(more / 3, 0, 1))); }
  /** Choose a television angle: a different one for every shot, but one that sees the marble and the floor round it now
   *  and a second from now. The last resort looks down from the usual side. */
  frame(n, mid, v, base, fit, film = false) {
    if (film && this.sees) return this.direct(n, mid, base, fit); let best = null, most = -1; for (let j = 0; j < 8; j++) {
      const s = Math.sin(n * 12.9898 + j * 4.1) * 43758.5453, r = s - Math.floor(s), A = j === 7 ? { yaw: base.yaw, pitch: 50, dist: 26 * fit } : { yaw: base.yaw + (r - 0.5) * 100, pitch: 12 + r * 32, dist: (15 + 16 * ((r * 7) % 1)) * fit }; if (!this.sees) return A; let q = 0;
      for (const T of [0, 0.5, 1.1]) { const y = (A.yaw + T * 5) * RAD, p = A.pitch * RAD; AIM.set(mid.x + v[0] * T, mid.y + v[1] * T * 0.5, mid.z + v[2] * T); EYE.set(Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p)).multiplyScalar(A.dist).add(AIM); SIDE.set(Math.cos(y), 0, -Math.sin(y)); const x = AIM.x, h = AIM.y, z = AIM.z; for (const [a, b, w] of PROBE) { AIM.set(x + SIDE.x * a, h + b, z + SIDE.z * a); if (this.sees(EYE, AIM)) q += w * (T ? 1 : 2); } }
      if (q > most + 0.5) { most = q; best = A; } if (most >= 36) break;
    }
    return best;
  }
  /** Will the marble be out of sight s seconds from now, if this shot goes on? */
  hides(s) { const p = this.foresee(s), A = this.angle; if (!p || !this.sees) return false; AIM.set(p[0], p[1], p[2]); return !this.sees(this.stand(A, this.age + s, AIM), AIM); }
  /** Where the camera of shot A stands when it is `age` old and the marble is at `at`. */
  stand(A, age, at) { const y = (A.yaw + age * 5) * RAD, p = A.pitch * RAD; return EYE.set(Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p)).multiplyScalar(A.dist).add(at); }
  /** frame() for a run that is on tape: the angle that will see the marble longest. The road ahead is known, so nothing is guessed. */
  direct(n, mid, base, fit) {
    const road = []; for (let T = 0; T <= 4; T += T < 2 ? 0.25 : 0.5) { const p = T ? this.foresee(T) : [mid.x, mid.y, mid.z]; if (!p) break; road.push([T, p[0], p[1], p[2]]); } let best = null, most = -1;
    for (let j = 0; j < 14; j++) {
      const s = Math.sin(n * 12.9898 + j * 4.1) * 43758.5453, r = s - Math.floor(s), last = j > 11, A = last ? { yaw: base.yaw + (j - 12) * 25, pitch: 50, dist: 26 * fit } : { yaw: base.yaw + (r - 0.5) * 100, pitch: 14 + r * 32, dist: (15 + 16 * ((r * 7) % 1)) * fit }; let q = 0, long = 0, open = true;
      for (const [T, x, y, z] of road) { AIM.set(x, y, z); this.stand(A, T, AIM); SIDE.set(Math.cos((A.yaw + T * 5) * RAD), 0, -Math.sin((A.yaw + T * 5) * RAD)); if (!this.sees(EYE, AIM)) { open = false; if (T < 1.6) q -= 6; continue; } if (open) long = T; q += 1; for (let i = 1; i < 6 && T <= 1.5; i++) { const [a, b, w] = PROBE[i]; AIM.set(x + SIDE.x * a, y + b, z + SIDE.z * a); if (this.sees(EYE, AIM)) q += w * 0.25; } }
      q += long * 6 - (last ? 3 : 0); if (q > most || !best) { most = q; best = A; } if (long >= road[road.length - 1][0] && j > 2 && !last) break;
    }
    return best;
  }
  /** Turn stick/keys (x right, y up) into world x/z for the current view. */
  /** diagonal: 1 to follow the tiles instead of the screen, -1 to do so in the looking glass. */
  steer(x, y, diagonal = 0) { const a = (this.yaw + 45 * diagonal) * Math.PI / 180, r = [Math.cos(a), -Math.sin(a)], u = [-Math.sin(a), -Math.cos(a)]; return { x: x * r[0] + y * u[0], z: x * r[1] + y * u[1] }; }
}
