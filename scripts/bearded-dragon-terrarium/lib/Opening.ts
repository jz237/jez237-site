import * as THREE from 'three';
import type {DesertTerrarium} from '../main';
import type {Feature} from './Tools';
import {TANK} from './Case';

/** So long (s) the dragon is seen close up, and so long the picture then takes to draw back. */
const CLOSE = 3.2, BACK = 4.2;
const {smoothstep, clamp} = THREE.MathUtils;

/**
 * The page opens on the dragon itself, close up, and then draws back until the
 * whole case is seen. Whoever touches anything has their own view at once.
 */
export class Opening implements Feature {
  private guest: {position: THREE.Vector3; quaternion: THREE.Quaternion; fov: number} | null = null;
  private t = 0;
  private side = 0; private up = .16; private far = .5;
  private eye = new THREE.PerspectiveCamera();
  private at = new THREE.Vector3();
  private ray = new THREE.Raycaster();

  constructor(private app: DesertTerrarium) {
    const {view} = app, grab = view.onGrab;
    view.onGrab = () => {if (this.on) this.end(.9); else grab?.();};
    // (Not in pictures without controls, nor in a page that a script draws, nor where the address says what is shown.)
    const params = new URLSearchParams(location.search), own = ['ui', 'capture', 'frames', 'film', 'cam', 'target', 'follow', 'sim'].some(k => params.has(k));
    // (Nor after the furniture was moved: that picture goes on as it was.)
    this.wanted = !own && !document.querySelector('#veil.still') && !matchMedia('(prefers-reduced-motion:reduce)').matches;
    for (const k of ['pointerdown', 'keydown', 'wheel'] as const) addEventListener(k, () => {if (this.on) this.end(1.1);}, {capture: true, passive: true});
  }
  private wanted: boolean;
  private get on() {return !!this.guest && this.app.view.guest === this.guest;}

  /** Before the first picture. */
  begin() {
    if (!this.wanted) return;
    const {app} = this, {rig, camera} = app;
    this.look(this.at);
    // A narrow picture needs more room before the head; never farther than a wide one shows it whole.
    this.far = clamp(.115 / (Math.tan(THREE.MathUtils.degToRad(15)) * camera.aspect), .40, .72);
    // From in front of the case, as far round toward its face as nothing stands between.
    const face = Math.atan2(rig.headForward.x, rig.headForward.z), hard = app.habitat.hard.map(h => h.mesh), things = [...hard, ...app.habitat.group.children.filter(o => o.name.startsWith('photographic'))];
    const from = new THREE.Vector3(); let best = Infinity, side = 0;
    for (let a = -1.2; a <= 1.21; a += .15) for (const up of [.16, .30, .46]) {
      this.place(a, up, this.far, from); if (Math.abs(from.x) > TANK.w / 2 + .3) continue;
      const to = this.at.clone().sub(from), l = to.length(); this.ray.set(from, to.divideScalar(l)); this.ray.far = l - .05;
      if (this.ray.intersectObjects(things, true).length) continue;
      const turn = Math.abs(Math.atan2(Math.sin(a - face), Math.cos(a - face))), cost = Math.abs(turn - .75) + .35 * Math.abs(a) + 1.2 * (up - .16);
      if (cost < best) {best = cost; side = a; this.up = up;}
    }
    if (best === Infinity) return;
    this.side = side; this.t = 0; this.guest = {position: new THREE.Vector3(), quaternion: new THREE.Quaternion(), fov: 30}; this.frame(0); app.view.lend(this.guest);
  }

  /** Its head, and a little of what comes behind it. */
  private look(to: THREE.Vector3) {const {rig} = this.app; return to.copy(rig.snout).lerp(rig.spinePoints()[1], .55).add(this.app.raised);}
  private place(side: number, up: number, far: number, to: THREE.Vector3) {return to.set(Math.sin(side) * Math.cos(up), Math.sin(up), Math.cos(side) * Math.cos(up)).multiplyScalar(far).add(this.at);}
  private frame(dt: number) {
    const {guest, eye} = this, go = this.t / CLOSE; if (!guest) return;
    this.at.lerp(this.look(new THREE.Vector3()), 1 - Math.exp(-dt / .5));
    // It never quite stands still: a slow move round and in.
    this.place(this.side + .10 * (.5 - smoothstep(go, -.3, 1.6)), this.up, this.far * (1.05 - .08 * smoothstep(go, -.3, 1.6)), eye.position); eye.lookAt(this.at);
    guest.position.copy(eye.position); guest.quaternion.copy(eye.quaternion);
  }

  after(dt: number) {
    if (!this.guest) return;
    if (!this.on) {this.guest = null; return;}
    if (!document.body.classList.contains('ready')) return;
    this.t += dt; this.frame(dt);
    if (this.t > CLOSE) this.end(BACK);
  }
  private end(took: number) {this.guest = null; this.app.view.giveBack(true, took);}
}
