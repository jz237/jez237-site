import * as THREE from 'three';

/**
 * What the weather is at this moment, for whatever shows it, hears it or minds
 * it. All of it is 0 on an ordinary day; only Storm.ts changes it.
 */
export class Weather {
  /** 0..1: how black the sky behind the case is with cloud, and how far the lamps are down. */
  cloud = 0;
  /** 0..1: rain, and wind in the plants. */
  rain = 0; wind = 0;
  /** 0..1: how bright a lightning flash stands in the sky in this step, and where (m, in the case's own measure). */
  flash = 0;
  readonly strike = new THREE.Vector3(0, .4, -.6);
  /** 0..1: how much of that flash is a fork that reaches the ground (the rest lights the cloud from inside), and which of countless forks it is. */
  bolt = 0; fork = 0;
  /** 0..1: low warm light under the cloud that has gone by. */
  glow = 0;
  /** Where along the picture (m) the cloud's edge has come to, and where its end is. */
  readonly front = new THREE.Vector2(-9, -9);
  /** 0..1: how much the dragon minds it. */
  dread = 0;
  get calm() {return this.cloud === 0 && this.rain === 0 && this.wind === 0 && this.flash === 0 && this.glow === 0;}
}

/** What the picture behind the case shows: how far the night has come, and the weather. Set once a step in `applyClimate`. */
export const skyUniforms = {uNight: {value: 0}, uCloud: {value: 0}, uRain: {value: 0}, uFlash: {value: 0}, uStrike: {value: new THREE.Vector3()}, uSkyTime: {value: 0},
  // What the night needs besides (see Night.ts).
  uRidge: {value: null as THREE.Texture | null}, uMoonFace: {value: null as THREE.Texture | null}, uDeep: {value: 0}, uStars: {value: 0}, uTwinkle: {value: 1}, uZenith: {value: new THREE.Color()}, uLow: {value: new THREE.Color()},
  uGlow: {value: new THREE.Color()}, uRose: {value: new THREE.Color()}, uMoon: {value: new THREE.Vector4(0, 0, 1, 0)}, uFall: {value: new THREE.Vector4()}, uFallLight: {value: 0},
  // And a storm (see StormSky.ts).
  uBolt: {value: new THREE.Vector2()}, uAfterGlow: {value: 0}, uFront: {value: new THREE.Vector2()}, uStormNoise: {value: null as THREE.Texture | null}};
