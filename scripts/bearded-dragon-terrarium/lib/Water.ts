import * as THREE from 'three';
import type {DesertTerrarium} from '../main';
import {Bath} from './Bath';
import {Drinking} from './Drinking';
import {Sneeze} from './Sneeze';
import {Mist} from './Mist';
import {Drops, Spray} from './Spray';
import {CASE_LIGHT, caseLight} from './Tub';
import {within} from './Stage';
import type {Feature} from './Tools';
import {DampSand, WetSkin} from './Wet';
import type {SandUniforms} from './SandMaterial';

/**
 * What water does wherever it comes from, a spray or a bath: skin and sand get
 * wet and dry again, wet paws leave dark prints. Nothing of it exists until the
 * first drop falls.
 */
export class Moisture implements Feature {
  sand?: DampSand;
  skin?: WetSkin;
  /** How high water stands somewhere in the case just now. */
  level?: (x: number, z: number) => number;
  /** Mist, steam and splashes. */
  air!: Spray;
  mist?: Mist;
  overlay: Feature['overlay'] = null;
  private lens?: Drops;
  private view!: THREE.Scene;
  /** Nothing is drawn before its shaders are ready: the picture would wait for them. */
  ready = false;
  private none = new THREE.Vector3();
  private seed = 0x51f3;
  constructor(readonly app: DesertTerrarium) {}

  /** Its own chance, so that no other motion depends on it. */
  readonly random = () => {this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0; return this.seed / 4294967296;};

  /** Called before the first drop. */
  begin() {
    const {app} = this;
    if (!this.sand) {
      this.sand = new DampSand(); const u = app.habitat.ground.material as {userData?: {sand?: SandUniforms}};
      if (u.userData?.sand) {u.userData.sand.uDamp.value = this.sand.texture; u.userData.sand.uDampSize.value = this.sand.size;}
    }
    this.breathe();
    if (!this.skin) {
      this.skin = new WetSkin(app.lizard);
      app.lizard.skin.uWetMap.value = this.skin.texture; app.lizard.skin.uWetPlace.value.copy(WetSkin.place);
    }
  }
  /** Called before the first drop that is only in the air. */
  breathe() {
    const {app} = this; if (this.air) return;
    this.air = new Spray(app); this.view = new THREE.Scene(); this.lens = new Drops(330, caseLight, CASE_LIGHT); this.view.add(this.lens.mesh, this.air.mesh);
    void within(app.compile?.(this.view, this.view), 6).then(() => {this.ready = true;});
  }
  after(dt: number) {
    const {app, skin, sand} = this;
    if (!skin || !sand) return;
    skin.step(dt, this.level); sand.step(dt);
    if (skin.most > .35) {
      // Wet soles darken the sand they are set down on, less at every step as they dry.
      for (const f of app.treads.footfalls) {
        const c = Math.cos(f.heading), s = -Math.sin(f.heading), much = Math.min(1, skin.share * 1.5);
        for (const d of [-.5, .3]) sand.drop(f.x + c * f.along * d, f.z + s * f.along * d, f.across * 1.35, .85 * much);
        for (const t of f.toes) for (const u of [.4, .95]) sand.drop(t.bx + (t.tx - t.bx) * u, t.bz + (t.tz - t.bz) * u, .0055, .7 * much);
      }
      // And it drips, most of all just after it has come out.
      if (this.random() < dt * 26 * Math.max(0, skin.share - .25)) {
        const p = skin.drip(this.random);
        if (p && app.surface.kindAt(p.x, p.z) === 0) {
          const fall = Math.max(0, p.y - app.surface.heightAt(p.x, p.z));
          sand.drop(p.x, p.z, .005 + this.random() * .005, .5 + this.random() * .4);
          this.air.add(p, this.none, 1, 9.8, .0009, Math.sqrt(fall / 4.9) + .02, 1);
        }
      }
    }
  }
  private paint = (behind: THREE.Texture, far: THREE.Texture) => {
    const {app} = this, {width, height} = app.post;
    this.lens!.show(behind, width, height); this.air.show(far, width, height); app.renderer.render(this.view, app.camera);
  };
  draw() {
    if (!this.air) return;
    // Mirrors in the water show the lamps as they are now.
    const {warm, daylight} = this.app.habitat;
    caseLight.uWarm.value.copy(warm.color).multiplyScalar(warm.intensity / 3.1); caseLight.uCool.value.copy(daylight.color).multiplyScalar(daylight.intensity / 2.15);
    caseLight.uDay.value = this.app.brain.heat;
    const drops = !!this.mist?.any, air = this.air.until > this.app.time;
    if (drops) this.lens!.set(this.mist!.drops());
    this.lens!.mesh.visible = drops; this.air.mesh.visible = air; this.overlay = this.ready && (drops || air) ? this.paint : null;
  }
}

/** Everything a visitor can do with water. */
export function waterFeatures(app: DesertTerrarium): Feature[] {
  const wet = new Moisture(app), mist = wet.mist = new Mist(app, wet);
  return [mist, new Bath(app, wet), wet, new Drinking(app, wet), new Sneeze(app, wet)];
}
