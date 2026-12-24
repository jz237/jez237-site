// The film clock. evaluate(T) sets the whole world from one number, so pause, scrub and replay always agree.
import * as THREE from 'three';
import { U, key, smooth, smoother, clamp, lerp, v3, LANE } from './common.js';
import { W, WRAP } from './world.js';
import { C, EYE } from './car.js';

export const END = 766;
export const CH = [
  { n: 0, t: 0, name: 'The AI Singularity' }, { n: 1, t: 60, name: 'The Slow Miles' }, { n: 2, t: 135, name: 'Machines That Follow Orders' }, { n: 3, t: 190, name: 'Machines That Learn' }, { n: 4, t: 265, name: 'Today' },
  { n: 5, t: 335, name: 'The Loop' }, { n: 6, t: 415, name: 'As Smart As…' }, { n: 7, t: 510, name: 'The End of the Map' }, { n: 8, t: 540, name: 'By Its Light' }, { n: 9, t: 625, name: 'Nobody Knows' }, { n: 10, t: 690, name: 'The End of the Road' }, { n: 11, t: 740, name: 'Today' }];

// metres a second; the needle on the dial is a picture of this, not a reading of it
export const SPEED = [[0, 0], [2.6, 0], [6, 9], [9, 8.5], [12.5, 2.0], [23.5, 2.0], [27.5, 9], [47, 9.5], [50.5, 5.5], [54, 5.5], [57, 10], [58.6, 2], [87, 2], [89, 3.4], [95, 4.2], [97, 8], [103, 11], [106, 12], [110, 22], [120, 26], [135, 22], [156, 15], [161, 6], [166, 1.7], [186, 1.4], [189.5, 8], [196, 12], [203, 7], [206, 3.2], [222, 3], [226, 6], [238, 8], [246, 13], [256, 12], [266.5, 0], [320.5, 0], [326, 9], [335, 13], [341, 9], [347.4, 0], [409.6, 0], [413, 6], [419, 15], [426, 27], [434, 38], [438, 52], [444, 80], [450, 92], [470, 88], [486, 80], [492, 66], [505, 36], [512, 22], [536, 13], [548.5, 0], [625, 0], [627.5, 6], [634.4, 0], [644.6, 0], [647, 8], [657, 9], [659.6, 0], [END, 0]];
const N = 8, S_ = new Float64Array(END * N + 2); for (let i = 1; i < S_.length; i++) S_[i] = S_[i - 1] + key((i - .5) / N, ...SPEED) / N;
export const speedAt = t => key(t, ...SPEED);
export const distAt = t => { const x = clamp(t, 0, END) * N, i = Math.floor(x), f = x - i; const a = S_[i], b = S_[Math.min(i + 1, S_.length - 1)]; return a + (b - a) * f; };
/** Road distance of a sign that we pass at film time t. */
const at = t => distAt(t);
const D = Math.PI / 180;

export class Film {
  constructor(o) {
    Object.assign(this, o); this.look = { yaw: 0, pitch: 0 }; this.gentle = false; this.q = new THREE.Quaternion(); this.eu = new THREE.Euler(0, 0, 0, 'YXZ'); this.P = { sky: this.sky, shadowCenter: v3(0, 4, -40), mirror: { pos: v3(), quat: new THREE.Quaternion() } }; this.T = -1; this.clock = 0;
    const s = this.signs.S; this.place = [[s.loop, at(342.2), 6.6, -.10], [s.person, at(422.4), 10.6, -.14], [s.city, at(428.4), 15.6, -.12], [s.every, at(437.0), 0, 0]];
  }
  /** T: film seconds. clock: free-running seconds for rain, flicker and breath. */
  evaluate(T, clock = T, rate = 1) {
    const { e, car, sky, signs } = this, f = e.fx, P = this.P; const jump = Math.abs(T - this.T) > .5; this.T = T; this.clock = clock; if (jump) e.envDirty = 1;
    const v = this.over ? this.over.v : speedAt(T), s = this.over ? this.over.s : distAt(T); this.s = s; this.v = v;
    U.uT.value = T; U.uClock.value = clock % 3600; U.uS.value = s % WRAP; W.uTex.value = s % 64; U.uSpeed.value = v * rate; this.rate = rate; this.R = clock;
    // ---------- defaults, then each chapter's say
    f.exposure = 1; f.bloom = .11; f.vignette = .42; f.grain = .030; f.black = 0; f.cabin = 1; f.glass = 1; f.farMesh = 0; f.near = 1; f.refl = 1; P.lamp = null; f.dof = 0; f.cloud = null; U.uSweep.value.set(0, 0, 0, 0); this.world.forest.visible = false; this.world.field.visible = T >= 448 && T < 492; f.focus = 5; f.sat = 1; f.tint = [1, 1, 1]; f.shutter = .55; f.air = 1; f.mirror = 1;
    U.uBend.value.set(0, 0); W.uOpen.value.set(1e5, 1e5); W.uOpen.value.x = -1e5; W.uOpen.value.y = -1e5; W.uDensity.value = .92; W.uCliff.value = 0; W.uLines.value = 1; W.uDirt.value = 0; W.uPole.value = 1; W.uPoleZ.value = 1e5; W.uClearX.value.set(12, 19, 26, 17); W.uPuddle.value = 1; W.uRoadEnd.value.set(1e5, -1e5); W.uTown.value.set(1e5, -1e5);
    U.uWet.value = 1; U.uRain.value = .55; U.uWind.value = .25; U.uLean.value = 0; U.uAmb.value.set(.0035, .0052, .0085); U.uFog.value.set(.0065, .16, 0, 0); U.uFogC.value.set(.0022, .0032, .0050); U.uEnvI.value = 1; U.uSpot.value.w = 0; U.uSpot2.value.w = 0; U.uLSoft.value = 1.4;
    U.uHeadI.value.set(1, .84, .62).multiplyScalar(3400); C.uHeadsOn.value = 1; C.uTail.value = .9; C.uDash.value.set(1, .62, .28).multiplyScalar(.55); C.uPhone.value.set(0, 0, 0); C.uMirOn.value = 1;
    sky.u.uStars.value = 0; sky.u.uCloud.value = .75; sky.u.uDay.value = 0; sky.u.uWall.value.set(0, 60, 46, 0); sky.u.uWall2.value.set(0, 1, 0, 0); sky.u.uGlow.value.set(.03, 0, 1, 0); sky.u.uLight.value.set(1, .86, .66); sky.u.uSkyHi.value.set(.0011, .0018, .0036); sky.u.uSkyLo.value.set(.0032, .0046, .0072);
    this.world.uFall.value = clock * 8.2; this.world.uHeavy.value = 0; this.world.uMoth.value = v < 9 ? 22 : 0;
    for (const [g, d, x, r] of this.place) { const z = -(d - s); g.visible = z > -900 && z < 30; g.position.set(x, 0, z); g.rotation.y = r; }
    this.place.forEach(([, d], i) => U.uClear.value.setComponent(i, -(d - s))); signs.S.light.visible = false; signs.S.bylight.visible = false; const cam = this.cam = { x: LANE + EYE.x, y: EYE.y, z: EYE.z, yaw: 0, pitch: -.035, roll: 0, fov: 54, out: 0 };
    for (const q of ['trees', 'saps', 'grass', 'poles', 'wires', 'posts', 'ground', 'farm', 'rain']) this.world[q].visible = true;
    if (this.town && !this.over) this.town.g.children.forEach(c => { c.visible = true; }); this.world.group.visible = true; car.exterior.visible = true; U.uCarSh.value.w = 1; U.uCarSrc.value.w = 0; f.veil = [0, 0, 0, 0]; car.wheel.visible = true; car.rim.visible = true; this.headP = null; for (const k in signs.S) if (!this.place.some(q => q[0] === signs.S[k])) { signs.S[k].visible = false; signs.S[k].scale.setScalar(1); }
    // the Light, behind us from Chapter 2 on
    this.mirrorLight(T);
    if (T >= 415 && T < 510) this.passing(T, clock); else if (T >= 510 && T < 540) this.dark(T, clock); 
    this.eras?.set(this, T, clock); this.town?.set(this, T, clock); this.garage?.set(this, T, clock); this.reveal?.set(this, T, clock); this.roads?.set(this, T, clock); this.space?.set(this, T, clock);
    if (this.drive) this.drive.scene(this, clock);
    // ---------- car body: road shake, needle, wheel
    const out = cam.out, g = this.gentle ? .25 : 1; const sh = g * clamp(v / 60, 0, 1.2); const n = (a, b) => Math.sin(clock * a + b) * .6 + Math.sin(clock * a * 2.37 + b * 3.1) * .4;
    if (!out && !cam.still) { cam.y += .0045 * sh * n(9.1, 0) + .0012 * n(1.3, 2); cam.x += .003 * sh * n(6.3, 1); cam.pitch += .0022 * sh * n(7.7, 4); cam.roll += .0022 * sh * n(5.1, 2); }
    car.move(this.needle ?? clamp(Math.pow(v / 88, .62) * .98, 0, 1.06)); if (!out && f.cabin) car.pose(this.turn ?? (.050 * n(1.1, 0) + .022 * n(3.7, 1)) * clamp(v / 10, 0, 1) + .006 * n(.6, 3), clock, this.turn === undefined ? clamp((1.5 - v) / 1.3, 0, 1) : 0); this.turn = undefined; this.needle = undefined;
    // ---------- lens
    const c = e.cam; c.fov = cam.fov * (this.fovK || 1); if (c.aspect < 1.2) c.fov = Math.min(96, c.fov * (1 + (1.2 - c.aspect) * .62));
    c.position.set(cam.x, cam.y, cam.z); this.eu.set(cam.pitch + this.look.pitch, cam.yaw + this.look.yaw, cam.roll); c.quaternion.setFromEuler(this.eu); c.near = cam.near || (out ? .1 : .05); c.far = cam.far || 1100;
    f.cabin = out ? 0 : f.cabin; C.uIn.value = out ? 0 : 1; if (out) f.glass = 0; e.compP.u.uGlass.value.copy(car.glass); e.compP.u.uGlass2.value.copy(car.glass2);
    // the mirror sees what is behind, from where the glass hangs
    const m = car.mirror.position; const mp = v3(LANE + m.x, m.y, m.z), eye = v3(cam.x, cam.y, cam.z); P.mirror.pos.set(LANE - .05, 1.30, 1.9); P.mirror.quat.setFromEuler(new THREE.Euler(.012, Math.PI, 0, 'YXZ')); e.mirCam.fov = 13.5; e.mirCam.aspect = 3.6; e.mirCam.far = 1100;
    car.mirror.lookAt(v3().copy(eye).sub(mp).multiplyScalar(.5).add(mp).add(v3(0, -.035, .55)).sub(v3(LANE, 0, 0)).add(v3(LANE, 0, 0)));
    U.uHeadP.value.set(...(this.headP || [LANE, .68, -2.32])); U.uHeadD.value.set(0, -.030, -1).normalize();
    P.prepare = this.reveal && T >= 540 && T < 625 ? (r, f) => this.reveal.prepare(r, f) : null; e.compP.u.uSide.value = v; P.gentle = this.gentle; P.wipe = this.wipe ?? 1; this.wipe = undefined;
    return cam;
  }
  mirrorLight(T) {
    const g = this.sky.u.uGlow.value; if (T < 138) { g.set(.03, 0, 1, 0); const m = key(T, [0, .02], [9, .05], [56, .05], [60, .30], [103, .30], [106, .12], [130, .10], [137.9, .0]); U.uLDir.value.set(.42, .62, -.66).normalize(); U.uLCol.value.set(.62, .74, 1).multiplyScalar(m); U.uLSoft.value = 1.6; return; } const k = this.sky.u; // angular radius and brightness grow without a jump, all the way to Chapter 6
    const r = Math.exp(key(T, [138, -6.4], [190, -5.3], [265, -3.9], [335, -3.2], [415, -2.35], [440, -1.35], [446, -.05], [452, .2])); const b = key(T, [138, 0], [142, .25], [190, .55], [265, 1.0], [335, 1.25], [415, 1.8], [440, 3.2], [445, 5.5], [450, 2.0], [455, 0]);
    g.set(r, b, 1, 0); U.uLDir.value.set(-.06, clamp(.035 + r * .55, 0, .16), 1).normalize(); const I = key(T, [138, 0], [190, .004], [265, .10], [335, .28], [415, .9], [436, 2.6]); U.uLCol.value.set(1, .74, .46).multiplyScalar(I);
  }
  passing(T, clock) {
    const { e, sky, signs, car, P, cam } = this, f = e.fx, k = sky.u; const x = T;
    W.uOpen.value.x = lerp(-900, 80, smooth(430, 444, x)); W.uOpen.value.y = lerp(-900, 80, smooth(440, 452, x)) * (x > 440 ? 1 : 1); W.uDensity.value = lerp(.92, .70, smooth(430, 446, x));
    U.uRain.value = lerp(.55, .75, smooth(415, 430, x)); U.uLean.value = smoother(440, 452, x) * (1 - .4 * smooth(480, 490, x)); U.uWind.value = lerp(.25, 1.5, smoother(440, 454, x)) * (1 - .5 * smooth(482, 491, x));
    // how far the front of it has come: kilometres, behind (+) to ahead (-)
    const z = key(x, [430, 62], [440, 34], [448, 10], [453, 0], [462, -10], [474, -25], [484, -50], [489, -78], [492, -100]); k.uWall.value.set(smoother(436, 449, x), z, 52, 0); k.uWall2.value.set(key(x, [440, 0], [462, 3], [486, 0]), 1, this.s * .001 % 400, 0);
    const L = key(x, [415, [-.06, .085, 1]], [440, [-.05, .10, 1]], [446.5, [-.07, .10, 1]], [450.5, [-.50, .17, .85]], [455, [-.95, .30, .42]], [463, [-1, .40, -.02]], [474, [-.95, .36, -.42]], [484, [-.55, .20, -.85]], [491, [-.18, .09, -1]]); U.uLDir.value.set(...L).normalize();
    const I = key(x, [415, .9], [432, 2.4], [440, 8], [445, 22], [450, 15], [455, 9.5], [462, 8.5], [474, 7.5], [484, 6], [488, 5], [491.5, 3]); U.uLCol.value.set(1, .73, .45).multiplyScalar(I);
    k.uLight.value.set(1, .84, .62).multiplyScalar(key(x, [415, 1], [445, 1.15], [458, 1.0], [484, 1.1], [492, .8])); U.uFog.value.set(key(x, [415, .0065], [450, .0085], [490, .007]), .10, 0, 0); U.uLSoft.value = key(x, [440, 1.2], [455, 3.4], [486, 1.4]);
    U.uSweep.value.set(.85 * smooth(446, 456, x) * (1 - smooth(486, 491, x)), 0, clock * -.055 + this.s * -.0, 0); k.uCloud.value = lerp(.75, .35, smooth(438, 452, x)); k.uStars.value = .25 * smooth(444, 456, x);
    f.exposure = key(x, [415, 1], [441, .92], [452, .76], [464, .72], [482, .80], [491, 1.0]); f.shutter = .62;
    // eyes: road, mirror, road, window, up, up; then out to see how small we are; then back
    cam.yaw = key(x, [437, 0], [439.2, -.30], [441.8, -.30], [444, 0], [448.5, 0], [454, 1.28], [460, 1.42], [466, 1.50], [478, 1.18], [483.5, .25], [485.5, .06], [492, 0]);
    cam.pitch = key(x, [415, -.035], [437, -.035], [439.2, .10], [441.8, .10], [444, -.03], [449, -.02], [454, .06], [458, .22], [462, .36], [466, .22], [474, .16], [480, .10], [484, -.01], [490, -.03]);
    { const lean = smooth(451, 457, x) * (1 - smooth(478, 484, x)); cam.x -= .27 * lean * (1 - smooth(462.5, 465, x)); cam.y += .03 * lean; }
    cam.fov = key(x, [415, 54], [440, 58], [452, 60], [464, 58], [470, 52], [480, 52], [485, 56]);
    const o = smoother(463.5, 472, x) * (1 - smoother(476.5, 484.2, x)); cam.x += o * 30; cam.y += 6.6 * Math.pow(o, .55) * smooth(.018, .10, o); cam.z += o * 9; cam.out = cam.x > LANE + .78 ? 1 : 0; f.black = Math.max(f.black, .985 * Math.exp(-Math.pow((cam.x - (LANE + .80)) / .16, 2)) * (x > 462 && x < 486 ? 1 : 0));
    if (cam.out) U.uRain.value *= .22; P.shadowCenter.set(0, 4, -30); P.shadowW = 95; P.shadowT = 34; P.shadowB = -16;
    if (x >= 492) { // our own lamps go out; one last sign; then nothing
      U.uHeadI.value.set(0, 0, 0); C.uHeadsOn.value = 0; C.uTail.value = 0; C.uDash.value.set(0, 0, 0); U.uLCol.value.set(0, 0, 0); k.uWall.value.x = 0; k.uGlow.value.y = 0; k.uStars.value = 0; k.uCloud.value = 0; k.uSkyHi.value.set(0, 0, 0); k.uSkyLo.value.set(0, 0, 0); U.uAmb.value.set(0, 0, 0); U.uFogC.value.set(0, 0, 0); f.grain = .012; e.envDirty = 1; f.exposure = 1;
      const a = smoother(493.4, 495.6, x) * (1 - smoother(501.6, 504.2, x)); const g = signs.S.light; g.visible = a > .001; g.position.set(0, 0, -36 - 7 * (1 - smooth(493, 504, x))); g.userData.uA.value = a; const l = a * 1; U.uSpot.value.set(0, 7.4, g.position.z + 3, 90); U.uSpotC.value.set(1, .84, .62).multiplyScalar(70 * l); cam.pitch = key(x, [492, -.03], [495, .055]); cam.fov = 56; f.black = x > 504.2 ? 1 : 0;
    }
  }
  // black. Then, very faintly, the road is still moving under us
  dark(T) { const f = this.e.fx, k = this.sky.u; if (T < 528.5) { f.black = 1; return; } U.uHeadI.value.multiplyScalar(.060 * smooth(529, 536, T)); C.uHeadsOn.value = 0; C.uTail.value = 0; C.uDash.value.set(0, 0, 0); U.uLCol.value.set(0, 0, 0); k.uGlow.value.y = 0; k.uCloud.value = 0; k.uStars.value = 0; k.uSkyHi.value.set(0, 0, 0); k.uSkyLo.value.set(0, 0, 0); U.uAmb.value.set(0, 0, 0); U.uFogC.value.set(0, 0, 0); f.grain = .012; f.exposure = 1.4; f.mirror = 0; C.uMirOn.value = 0; }
}
