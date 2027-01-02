import * as THREE from 'three';
import {stage} from './stage-fixture';
import {Storm} from '../lib/Storm';
import {Weather} from '../lib/Weather';

/** The stage of the other tests, with a sky that can turn bad. Nothing is drawn; what the lamps and the sky would show is there to be read. */
export function stormy(seed: number, at: readonly [number, number, number], trust = .5, still = false, scene?: Parameters<typeof stage>[3]) {
  const s = stage(seed, at, trust, scene), {app, b} = s, lamp = () => {const l = new THREE.SpotLight(0xffffff, 2); return l;};
  const sheet = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial()); sheet.name = 'printed-backdrop';
  const thunder: {near: number; late: number}[] = [], sky: [number, number][] = [];
  Object.assign(app, {weather: new Weather(), fill: new THREE.DirectionalLight(), ambient: new THREE.HemisphereLight(), rim: new THREE.DirectionalLight(), view: {away: false, skyward: 0}, watching: {soon: () => false}, rehearse: async () => {}, moments: {happened() {}}, night: {get moonlit() {return !!b.night;}}});
  Object.assign(app.habitat, {group: {children: [sheet]}, warm: lamp(), daylight: lamp(), bulbs: []}); Object.assign(app.sound, {prepareWeather() {}, thunder: (near: number, late: number) => thunder.push({near, late}), weather: (rain: number, wind: number) => sky.push([rain, wind])});
  app.camera.aspect = 1.6; app.camera.updateProjectionMatrix(); app.camera.updateMatrixWorld();
  const match = globalThis.matchMedia; (globalThis as any).matchMedia = () => ({matches: still}); const storm = new Storm(app) as any; globalThis.matchMedia = match; storm.seed = () => seed * 101 + 7;
  app.post = {beyond: new THREE.Color()}; const day = {warm: 3.1, cool: 2.15}, lights: number[] = [];
  app.features.unshift({before() {app.habitat.warm.intensity = day.warm; app.habitat.daylight.intensity = day.cool; app.ambient.intensity = .58; app.fill.intensity = .62; app.rim.intensity = .7; app.scene.environmentIntensity = .32; b.storm = app.weather.cloud; b.raining = app.weather.rain > .2; storm.climate(b.night ? 0 : 1); lights.push(app.weather.flash);}});
  app.features.push(storm);
  /** What happened, and when: of the sky, and of the animal. */
  const log: {t: number; mode: string; stage: string | null; door: string; phase: string; status: string}[] = []; let last = '', t0 = 0;
  const note = () => {
    const {course, fear} = storm, now = {mode: b.mode, stage: fear?.stage ?? null, door: fear?.door ?? '', phase: course?.phase ?? '', status: b.status}, key = Object.values(now).join('|');
    if (key !== last) {last = key; log.push({t: app.time - t0, ...now});}
  };
  const begin = async () => {t0 = app.time; storm.toggle(); await new Promise(go => setImmediate(go));};
  /** Goes on until the storm is over and the animal is done with it. */
  const through = (limit = 160) => s.run(limit, () => {note(); return !storm.wanted && !storm.course;});
  const first = (test: (e: typeof log[0]) => boolean) => log.find(test)?.t ?? Infinity;
  return {...s, storm, sheet, thunder, sky, lights, log, begin, through, first, note, lamps: app.habitat};
}
