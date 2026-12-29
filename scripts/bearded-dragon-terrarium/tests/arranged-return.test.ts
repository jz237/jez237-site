import assert from 'node:assert/strict';
import test from 'node:test';
import {parsed} from '../lib/Places';
import {arranged} from './arranged-fixture';

// (One arrangement to a file, see arranged-swap.test.ts.)
test('back in a changed case: damaged notes about it do no harm, and the journal hears of it when the dragon is out on the sand and tastes it', async () => {
  const {hard, obstacles, dish, scene} = await arranged(parsed('ledge:.34,hide:-.605,log:-.38,water:-.97,greens:.97:.25'));
  const {Arrange} = await import('../lib/Arrange'), {Audit, habitat} = await import('./locomotion-fixture'), g = globalThis as any, kept = new Map<string, string>(), random = Math.random; let seed = 41;
  Object.assign(g, {addEventListener() {}, matchMedia: () => ({matches: false}), location: {search: ''}, sessionStorage: {getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k)}});
  Object.assign(g.document, {body: {classList: {contains: (c: string) => c === 'ready'}}, querySelector: () => null});
  Math.random = () => {seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296;};
  /** The page opens with this kept from before, and the dragon on its ledge. */
  const open = (back: object | string, night = false) => {
    const a = habitat({hard, obstacles}), b = a.brain as any, seen: string[] = [], said: string[] = [], audit = new Audit(); b.dish = dish; b.bodyTemp = b.envTemp = .6; b.heat = 1; b.lampOnIt = 1; b.night = night;
    for (const p of (dish as any).pieces) p.mesh.visible = true;
    kept.set('bearded-dragon-return', typeof back === 'string' ? back : JSON.stringify(back));
    const app: any = {...a, habitat: scene, dish, hours: 11.5, tools: {add() {}}, lizard: {...a.lizard, morph: 'normal'}, say: (t: string) => said.push(t), moments: {happened: (m: string) => seen.push(m)}};
    const it = new Arrange(app); assert.equal(kept.size, 0, 'it is read once');
    const run = (seconds: number, until = () => false) => {for (let i = 0; i < seconds * 60 && !until(); i++) {b.update(1 / 60); it.after(1 / 60); audit.sample(a.rig, a.surface);}};
    return {b, app, seen, said, run, audit, surface: a.surface, I: a.rig.inputs};
  };
  const normal = {back: true, hours: 11.5, running: false, morph: 'normal', needs: {satiety: .9, greens: .1, thirst: .1}, temp: .6, eaten: [2, 5]};
  try {
    const full = dish.eaten.length;
    for (const bad of [{...normal, eaten: 5}, {...normal, eaten: ['__proto__', 1e9, -1, null, 1.5]}, {...normal, eaten: [], needs: {hungry: 1e300, satiety: -7, play: 'x'}}, '7', '"x"', '{"back":']) {
      const {b, app} = open(bad); assert.equal(dish.eaten.length, full); for (const v of Object.values(b.needs)) assert.ok(typeof v === 'boolean' || (v as number) >= 0 && (v as number) <= 1, JSON.stringify(b.needs)); assert.equal(app.hours, 11.5);
    }
    const v = open(normal), from = {x: v.I.x, z: v.I.z}; assert.equal(dish.eaten.length, full + 2); assert.equal(v.b.needs.satiety, .9);
    v.run(6); assert.deepEqual(v.said, ['The dragon is back in, and finds its case changed.']); assert.deepEqual(v.seen, [], 'not while it is still on the ledge');
    v.run(60, () => v.seen.length > 0); assert.deepEqual(v.seen, ['moved']); assert.equal(v.b.act, 'travel'); assert.ok(v.surface.heightAt(v.I.x, v.I.z) < .1 && Math.hypot(v.I.x - from.x, v.I.z - from.z) > .25); assert.ok(v.I.tongue > .7, 'its tongue is out');
    let most = 0; v.run(2, () => {most = Math.max(most, v.b.pauseT); return false;}); v.run(40, () => v.b.act !== 'travel'); assert.deepEqual(v.seen, ['moved'], 'once'); assert.notEqual(v.b.act, 'travel', 'it goes on and arrives'); assert.ok(most < 3);
    const r = v.audit.report(); assert.ok(r.slide < 1e-3 && r.jump < .012 && r.penetration < .004, JSON.stringify(r));
    // Told which piece was moved, it goes up to that and tastes it, and then to its own business.
    const w = open({...normal, moved: 'water'}); let out = 0; w.run(70, () => {out = Math.max(out, w.b.guide ? w.I.tongue : 0); return w.seen.length > 0;}); assert.deepEqual(w.seen, ['moved'], w.b.status); assert.match(w.said[1], /tastes the water bowl you moved/); assert.equal(w.b.status, 'Tasting the water bowl');
    w.run(20, () => !w.b.guide); assert.equal(w.b.guide ?? null, null); assert.equal(w.said.length, 2); const q = w.audit.report(); assert.ok(q.slide < 1e-3 && q.jump < .012 && q.penetration < .004, JSON.stringify(q));
    // What is no piece is left alone.
    open({...normal, moved: '__proto__'}).run(6);
    // Put back in at night it goes to bed: that is not reported.
    const n = open(normal, true); n.run(40); assert.notEqual(n.b.act, 'bask'); assert.deepEqual(n.seen, []);
  } finally {Math.random = random;}
});
