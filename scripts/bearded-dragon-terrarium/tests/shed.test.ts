import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {model} from './locomotion-fixture';
import {shedding} from './shed-fixture';
import {addMilk, addShed, ShedMap} from '../lib/ShedSkin';
import {Calendar, Course, DULL, fits, type Remembered} from '../lib/ShedCourse';
import {mulberry32} from '../lib/Textures';

const cut = (seed: number, m = model()) => {const g = ShedMap.make(m, seed); for (;;) {const s = g.next(); if (s.done) return s.value;}};
const HOUR = 36e5, DAY = 24 * HOUR;

test('the skin is cut into pieces that hold all of it, the same ones for the same shed', () => {
  const m = model(), a = cut(5, m), b = cut(5, m), c = cut(6, m), all = m.mesh.geometry.index!.count / 3;
  assert.ok(a.pieces.length > 90 && a.pieces.length < 200, `${a.pieces.length} pieces`);
  assert.deepEqual(a.pieces.map(p => p.at.toArray()), b.pieces.map(p => p.at.toArray())); assert.notDeepEqual(a.pieces.map(p => p.at.toArray()), c.pieces.map(p => p.at.toArray()));
  const held = new Set<number>(); for (const p of a.pieces) for (const t of a.of(p.id)) held.add(t); assert.ok(held.size > all * .97, `${held.size} of ${all} triangles`);
  for (const part of ['head', 'throat', 'back', 'belly', 'arm', 'leg', 'foot', 'tail']) assert.ok(a.pieces.some(p => p.part === part), part);
  // Nothing stands off as long as nothing is loose.
  const index = new Uint32Array(all * 3); assert.equal(a.loosened(index), 0);
  const p = a.pieces.find(p => p.part === 'back')!; a.lift(p, null, mulberry32(1)); p.loose = .5; const n = a.loosened(index); assert.ok(n > 30 && n < all * .2, `${n}`);
});

test('its shaders still find their places in the dragon\'s own', () => {
  const m = model(), own = m.mesh.material as THREE.MeshPhysicalMaterial;
  for (const layer of ['skin', 'loose', 'fallen'] as const) {
    const shader: any = {uniforms: {}, vertexShader: THREE.ShaderLib.physical.vertexShader, fragmentShader: THREE.ShaderLib.physical.fragmentShader}; own.onBeforeCompile(shader, null as any); const before = shader.fragmentShader;
    addShed(shader, layer); assert.notEqual(shader.fragmentShader, before);
    // What the old skin borrows from the skin's own shader is there before it is used, and it names nothing a second time: otherwise the graphics card draws no dragon at all.
    const text: string = shader.fragmentShader, main = text.slice(text.indexOf('void main()')), from = main.indexOf('// --- the old skin'), to = main.indexOf('// Drops standing on the scales'); assert.ok(from > 0 && to > from);
    const names = (part: string) => {
      const found: string[] = []; let depth = 0, flat = ''; for (const c of part.replace(/\/\/.*$/gm, '')) {if (c === '}') {depth--; flat += ';';} else if (c === '{') depth++; else if (!depth) flat += c;}
      while (/\([^()]*\)/.test(flat)) flat = flat.replace(/\([^()]*\)/g, '');
      for (const [, list] of flat.matchAll(/\b(?:float|bool|int|vec[234]|Shed)\s+([^;]*);/g)) for (const one of list.split(',')) found.push(one.trim().split(/\W/)[0]); return found;
    };
    const earlier = names(main.slice(main.indexOf('{') + 1, from)), own_ = names(main.slice(from, to)), later = names(main.slice(to)); assert.ok(own_.includes('old') && own_.includes('filmK'));
    for (const name of own_) assert.equal([...earlier, ...own_, ...later].filter(n => n === name).length, 1, `${layer}: ${name} twice`);
    for (const name of ['P', 'sdir', 'freq', 'elong', 'limb', 'headK', 'detail', 'sCell', 'sH', 'wet', 'col', 'vc', 'vgb', 'rel']) assert.ok(earlier.includes(name) || own_.includes(name), `${layer}: ${name}`);
  }
  const lid = m.eyes[0].lid.material as THREE.MeshPhysicalMaterial, shader: any = {uniforms: {}, vertexShader: THREE.ShaderLib.physical.vertexShader, fragmentShader: THREE.ShaderLib.physical.fragmentShader}; lid.onBeforeCompile(shader, null as any); addMilk(shader); assert.match(shader.fragmentShader, /uMilk/);
});

test('it goes dull first, then comes off piece by piece from the head to the tail, and is over in the end', () => {
  const m = model();
  for (const seed of [1, 5, 22]) {
    const {pieces} = cut(seed, m), course = new Course(pieces, seed), off: number[] = [], when: number[] = []; course.onOff = p => {off.push(p.id); when.push(course.at); return true;};
    const phases: string[] = []; let dullest = 0; for (let t = 0; t < 4000 && course.phase !== 'over'; t++) {course.step(1); if (phases.at(-1) !== course.phase) phases.push(course.phase); if (course.phase === 'dull') dullest = Math.max(dullest, course.milk);}
    assert.deepEqual(phases, ['dull', 'loose', 'fresh', 'over']); assert.equal(off.length, pieces.length); assert.ok(dullest > .3); assert.ok(when[0] > DULL && when[0] < DULL + 90, `${when[0]}`); assert.ok(when.at(-1)! < 1300);
    // Never all at once.
    for (let i = 0; i < when.length; i++) assert.ok(when.filter(t => t >= when[i] && t < when[i] + 20).length < 16);
    const rank = (part: string) => {const r = off.map((id, i) => pieces[id].part === part ? i : -1).filter(i => i >= 0); return r.reduce((a, b) => a + b, 0) / r.length;};
    assert.ok(rank('head') < rank('tail') && rank('head') < rank('foot'));
  }
});

test('a shed is taken up where it was, and what is wetted or rubbed comes off next', () => {
  const m = model(), a = new Course(cut(5, m).pieces, 5); for (let t = 0; t < 600; t++) a.step(1);
  const gone = a.pieces.filter(p => p.gone).map(p => p.id), b = new Course(cut(5, m).pieces, 5); b.resume(600, gone);
  assert.deepEqual(b.pieces.filter(p => p.gone).map(p => p.id), gone); assert.equal(b.phase, 'loose');
  const p = b.pieces.find(p => !p.gone && b.ways[p.id].from > 700)!; b.hasten(p, 20); let t = 0; while (!p.gone && t < 100) {b.step(.1); t += .1;} assert.ok(t > 5 && t < 25, `${t} s`);
  // In a visitor's hands it does not come off, but afterwards.
  let held = true; b.onOff = () => !held; const q = b.pieces.find(p => !p.gone)!; b.hasten(q, 5); for (let k = 0; k < 40; k++) b.step(1); assert.equal(q.gone, 0); held = false; for (let k = 0; k < 20; k++) b.step(1); assert.equal(q.gone, 1);
});

test('the first shed comes after eight minutes or on the return, the next after about a week', () => {
  let now = 1.8e12; const rnd = mulberry32(3), make = (kept: Remembered = Calendar.fresh(now)) => new Calendar(kept, () => now);
  let c = make(); c.arrive(rnd); assert.ok(!c.kept.shed && !c.near); c.watch(400, rnd); assert.ok(c.near && !c.kept.shed); c.watch(79, rnd); assert.ok(!c.kept.shed); c.watch(2, rnd); assert.ok(c.kept.shed);
  // A short look, and back after hours.
  c = make(); c.watch(100, rnd); now += HOUR; c.arrive(rnd); assert.ok(!c.kept.shed); now += 4 * HOUR; c.arrive(rnd); assert.ok(c.kept.shed);
  // It goes on while nobody is there.
  c.kept.shed!.at = 300; now += 12 * HOUR; c.arrive(rnd); assert.ok(c.kept.shed!.at > 450 && c.kept.shed!.at < 600, `${c.kept.shed!.at}`); now += 3 * DAY; c.arrive(rnd); assert.ok(c.kept.shed!.at > 1300);
  c.end(rnd); now += 5 * DAY; c.arrive(rnd); assert.ok(!c.kept.shed); now += 4 * DAY; c.arrive(rnd); assert.ok(c.kept.shed);
  // A clock put back does no harm.
  now -= 90 * DAY; c.arrive(rnd); assert.ok(c.kept.shed!.at >= 0);
  // One that was years ahead when the last was over does not put the next one off for years.
  c = make({...Calendar.fresh(now), next: now + 4000 * DAY}); assert.ok(c.kept.next < now + 9 * DAY);
  // Another window counts if it is further on: it has finished, has got on with it, or has only watched longer.
  const at = (watched: number, next: number, shed: number | null) => make({v: 1, watched, seen: now, next, shed: shed === null ? null : {seed: 1, at: shed, gone: [], told: true, seenOff: false}});
  for (const [far, near] of [[at(900, now + 6 * DAY, null), at(900, 0, 800)], [at(500, 0, 300), at(520, 0, 200)], [at(300, 0, null), at(200, 0, null)]]) {assert.ok(near.behind(far)); assert.ok(!far.behind(near));} assert.ok(!at(206, 0, 105).behind(at(212, 0, 111)));
  c.kept.shed = {seed: 1, at: 1, gone: [], told: false, seenOff: false};
  assert.ok(fits(JSON.parse(JSON.stringify(c.kept)))); for (const bad of [{}, null, 5, {v: 1}, {...c.kept, watched: 'x'}, {...c.kept, shed: {seed: 1, at: 0, gone: [999]}}]) assert.ok(!fits(bad));
});

test('two windows: the one that comes back goes on from where the other has got to, and does not begin again when that is over', async () => {
  const g = globalThis as any, was = Object.getOwnPropertyDescriptor(g, 'localStorage'), kept = new Map<string, string>(), KEY = 'bearded-dragon-shed', now = Date.now();
  Object.defineProperty(g, 'localStorage', {value: {getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k)}, configurable: true});
  try {
    const mine: Remembered = {v: 1, watched: 700, seen: now, next: 0, shed: {seed: 5, at: 330, gone: [], told: true, seenOff: true}}; kept.set(KEY, JSON.stringify(mine));
    const w = await shedding(3, null), {shed} = w, own = w.lizard.mesh.material; assert.ok(await w.ready()); w.run(7, undefined, false); const gone = () => shed.course!.pieces.filter(p => p.gone).length, was = gone(), bits = shed.bits.length;
    kept.set(KEY, JSON.stringify({...mine, watched: 1000, shed: {...mine.shed, at: 630}})); w.run(7, undefined, false);
    assert.ok(shed.course!.at > 630 && gone() > was + 20, `${was} then ${gone()}`); assert.ok(shed.bits.length < bits + 8, 'not all at once before its eyes'); assert.ok(JSON.parse(kept.get(KEY)!).shed.at >= 630);
    const next = now + 7 * DAY; kept.set(KEY, JSON.stringify({...mine, watched: 1500, next, shed: null})); w.run(7, undefined, false); assert.equal(shed.course, undefined); assert.equal(w.lizard.mesh.material, own); w.run(7, undefined, false);
    const last = JSON.parse(kept.get(KEY)!); assert.equal(last.shed, null); assert.equal(last.next, next);
  } finally {if (was) Object.defineProperty(g, 'localStorage', was); else delete g.localStorage;}
});

test('without a shed near there is nothing of it, and it never touches the dragon', async () => {
  const w = await shedding(3, null), own = w.lizard.mesh.material; w.run(5); assert.equal(w.shed.skin, undefined); assert.equal(w.lizard.mesh.material, own); assert.equal(w.said.length, 0); assert.equal(w.moments.length, 0);
});

test('a whole shed in the case: told once, bits fall and lie, water hurries it, all is taken off in the end', async () => {
  const w = await shedding(4, .3), own = w.lizard.mesh.material, shared = w.lizard.mesh.geometry.attributes.position; assert.ok(await w.ready()); assert.notEqual(w.lizard.mesh.material, own);
  const {shed} = w, course = shed.course!, left = () => course.pieces.filter(p => !p.gone).length;
  const a = left(); w.run(30, undefined, false); const dry = a - left(); assert.ok(shed.bits.length > 0); assert.equal(w.said.filter(t => /bath/.test(t)).length, 1);
  for (const b of shed.bits) {const p = b.mesh.position; assert.ok(Number.isFinite(p.y) && p.y > w.surface.heightAt(p.x, p.z) - .012, `${p.toArray()}`);}
  const water = w.app.features.find((f: any) => 'sand' in f || f.constructor.name === 'Moisture'); water.begin(); for (let k = 0; k < 14; k++) water.skin.spray(w.rig.spinePoints()[3].clone().setY(.4), () => .25);
  const b = left(); w.run(30, undefined, false); assert.ok(b - left() > dry * 1.5, `dry ${dry}, wet ${b - left()}`); assert.ok(w.most < 40, `${w.most} pieces about`);
  // A tap takes one that lies there.
  const lying = shed.bits.find(x => x.phase === 'lies')!, ray = new THREE.Raycaster(lying.mesh.position.clone().add(new THREE.Vector3(0, .5, .5)), new THREE.Vector3(0, -1, -1).normalize()); assert.ok(shed.tap({ray, point: lying.mesh.position} as any)); assert.ok(shed.bits.some(x => x.phase === 'taken')); void lying;
  assert.ok(!shed.tap({ray: new THREE.Raycaster(new THREE.Vector3(0, 3, 0), new THREE.Vector3(0, 1, 0)), point: null} as any));
  // Time flies.
  for (let k = 0; k < 4000 && shed.course; k++) {shed.after(1); if (k % 40 === 0) shed.draw();} assert.equal(shed.course, undefined); assert.equal(w.lizard.mesh.material, own); assert.equal(w.lizard.mesh.geometry.attributes.position, shared);
  for (let k = 0; k < 1200 && shed.bits.length; k++) shed.after(1); assert.equal(shed.bits.length, 0); assert.ok(w.moments.includes('shedding') && w.moments.includes('fresh'));
});

test('loose skin goes where the dragon goes, and shines through only under the lamp', async () => {
  const w = await shedding(4, .5); assert.ok(await w.ready()); const loose = w.shed.skin!.loose;
  // (HandVisit raises the root and takes the skin's own mesh back by as much: what hangs on the root is raised twice.)
  assert.ok(loose.parent === w.lizard.mesh && w.lizard.mesh.parent === w.lizard.root);
  const shader: any = {uniforms: {}, vertexShader: THREE.ShaderLib.physical.vertexShader, fragmentShader: THREE.ShaderLib.physical.fragmentShader}; loose.material.onBeforeCompile(shader, null as any);
  const glow = shader.fragmentShader.split(';').filter((s: string) => /totalEmissiveRadiance \+=/.test(s) && /uKeyDirView/.test(s)); assert.ok(glow.length > 0 && glow.every((s: string) => /uLamp/.test(s)), glow.join());
});

test('a piece that has come to rest touches the ground, and none stays on the visitor\'s hands', async () => {
  const w = await shedding(4, .5); assert.ok(await w.ready()); const {shed} = w; w.run(40, undefined, false);
  const lying = shed.bits.filter(b => b.phase === 'lies'), v = new THREE.Vector3(); assert.ok(lying.length > 2, `${lying.length}`);
  for (const b of lying) {
    b.mesh.updateMatrixWorld(true); const p = b.mesh.geometry.attributes.position; let low = Infinity; for (let i = 0; i < p.count; i++) {v.fromBufferAttribute(p, i).applyMatrix4(b.mesh.matrixWorld); low = Math.min(low, v.y - w.surface.heightAt(v.x, v.z));}
    assert.ok(low < .0012, `${low} above the ground`);
  }
  const course = shed.course!, p = course.pieces.find(p => !p.gone)!; (w.b as any).guide = {aboard: true}; assert.equal(course.onOff!(p), false); (w.b as any).guide = null; assert.notEqual(course.onOff!(p), false);
});

test('it is told of when nothing else is being said', async () => {
  const w = await shedding(4, .5), g = globalThis as any, was = g.document; let on = true; assert.ok(await w.ready());
  g.document = {getElementById: () => ({classList: {contains: () => on}})};
  try {w.run(6, undefined, false); assert.equal(w.said.length, 0); on = false; w.run(.1, undefined, false); assert.equal(w.said.length, 1); w.run(2, undefined, false); assert.equal(w.said.length, 1);} finally {g.document = was;}
});
