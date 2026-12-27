import * as THREE from 'three';
import {Audit, SkinAudit, habitat} from './locomotion-fixture';
import {Shed} from '../lib/Shed';
import {Stage} from '../lib/Stage';
import {Tools} from '../lib/Tools';
import {mulberry32} from '../lib/Textures';
import {waterFeatures} from '../lib/Water';

// (What is made ahead waits for the page to have a moment to spare.)
Object.assign(globalThis, {window: {requestIdleCallback: 1}, requestIdleCallback: (done: () => void) => setTimeout(done)});

/** A shedding dragon in the real case, `on` that far (0..1), without pictures. `run` lets time pass and keeps an eye on paws, skin and leaps. */
export async function shedding(seed: number, on: number | null, at: [number, number, number] = [.15, .25, 0]) {
  Math.random = mulberry32(seed);
  const h = habitat(), b = h.brain as any, I = h.rig.inputs, said: string[] = [], moments: string[] = [], quiet = new Proxy({}, {get: () => () => {}, set: () => true}) as any;
  const app: any = {...h, said, frames: 1, time: 0, modest: false, scene: new THREE.Scene(), compile: async () => {}, say: (t: string) => said.push(t), moments: {happened: (m: string) => moments.push(m)},
    insects: {crickets: [], scatter() {}}, sound: quiet, grains: quiet, trust: {level: .7, feel() {}}, treads: {footfalls: []}, habitat: {plants: [], ground: {material: {}}}, tools: new Tools(), watching: {dissolve() {}}, camera: new THREE.PerspectiveCamera()};
  app.stage = new Stage(app); app.features = [app.stage, ...waterFeatures(app)];
  [I.x, I.z, I.heading] = at; h.rig.reset(); b.setMode('idle', 'Watching'); b.heat = 1; b.bodyTemp = b.trust = .6; b.preyT = 1e9;
  const g = globalThis as any, was = Object.getOwnPropertyDescriptor(g, 'location'); if (on !== null) Object.defineProperty(g, 'location', {value: {search: `?shed=${on}`}, configurable: true});
  const shed = app.shed = new Shed(app) as Shed; if (was) Object.defineProperty(g, 'location', was); else delete g.location;
  app.features.push(shed); (shed as any).rnd = mulberry32(seed + 5);
  const audit = new Audit(), skin = new SkinAudit(h.lizard, true); let n = 0, most = 0; const seen = new Set<string>();
  const step = (look = true) => {
    app.time += 1 / 60; app.frames++; b.envTemp = .6; for (const f of app.features) f.before?.(1 / 60);
    b.update(1 / 60); h.lizard.root.updateMatrixWorld(true); for (const f of app.features) f.after?.(1 / 60); shed.draw();
    if (look) {audit.sample(h.rig, h.surface); if (n % 6 === 0) skin.sample(h.rig, h.surface, n);} n++; seen.add(b.mode); most = Math.max(most, shed.bits.length);
  };
  const run = (seconds: number, until: () => boolean = () => false, look = true) => {for (let k = 0; k < seconds * 60; k++) {step(look); if (until()) return true;} return false;};
  /** Until the skin has been cut and its shaders are there. */
  const ready = async () => {for (let k = 0; k < 4000 && !shed.course; k++) {shed.before(1 / 60); app.frames++; await new Promise(r => setTimeout(r, 1));} return !!shed.course;};
  const sound = () => {
    const q = audit.report(), bad: string[] = [], check = (name: string, x: number, limit: number) => {if (!(x <= limit)) bad.push(`${name} ${x}`);};
    check('a planted paw slides', q.slide, .001); check('a sole leaves its place', q.anchor, .001); check('the body leaps', q.jump, .012); check('the head leaps', q.headJump, .018);
    check('a sole sinks in', q.penetration, .002); check('skin in something solid', skin.maxPenetration, .006); check('a limb comes apart', q.limbError, .002); return bad;
  };
  return {...h, b, I, app, shed, said, moments, run, ready, sound, seen, get most() {return most;}};
}
