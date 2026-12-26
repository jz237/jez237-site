import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {Ahead, Shaders, finished} from '../lib/Ahead';
import {sample} from '../lib/CricketShape';

const wait = (ms: number) => new Promise(r => setTimeout(r, ms));
/** Whether it is settled within that time. */
const settles = (p: Promise<unknown>, ms = 300) => Promise.race([p.then(() => true), wait(ms).then(() => false)]);

class Program {
  asked = 0;
  constructor(public ready = true) {}
  isReady() {return this.ready;}
  getUniforms() {this.asked++;}
}
/** As much of three's renderer as is asked for shaders; it notes what it was given to compile. */
function renderer() {
  const known = new Map<THREE.Material, Map<string, Program>>(), seen: THREE.Mesh[] = [], targets: unknown[] = [], state = {lost: false};
  let target: unknown = null;
  return {known, seen, targets, state, it: {
    properties: {get: (m: THREE.Material) => ({programs: known.get(m)})}, getContext: () => ({isContextLost: () => state.lost}),
    setRenderTarget: (t: unknown) => {target = t;},
    compile: (part: THREE.Object3D) => {
      targets.push(target); const all = new Set<THREE.Material>();
      part.traverse(o => {if (o instanceof THREE.Mesh) {seen.push(o); for (const m of [o.material].flat() as THREE.Material[]) all.add(m);}}); return all;
    },
  } as unknown as THREE.WebGLRenderer};
}
const box = new THREE.BoxGeometry();

test('waiting for shaders looks at every one, and ends though a material is gone or the graphics card is lost', async () => {
  const r = renderer(), two = new THREE.Material(), gone = new THREE.Material(), late = new Program(false), first = new Program();
  r.known.set(two, new Map([['now', first], ['before', late]]));
  const done = finished(r.it, [two, gone]);
  assert.equal(await settles(done, 60), false, 'it did not wait for the second shader of a material');
  late.ready = true; assert.equal(await settles(done), true);
  assert.equal(first.asked, 0, 'nobody asked for it to be done gently');
  late.ready = false; const lost = finished(r.it, [two]); r.state.lost = true;
  assert.equal(await settles(lost), true, 'it waits for a graphics card that is not there');
});

test('done gently, a shader is asked once in its life, and never two in a row', async () => {
  const r = renderer(), all = [new Program(), new Program(), new Program()], m = new THREE.Material();
  r.known.set(m, new Map(all.map((p, i) => [String(i), p])));
  let most = 0, before = 0; const count = () => all.reduce((n, p) => n + p.asked, 0), done = finished(r.it, [m], true);
  for (let i = 0; i < 12; i++) {await new Promise(n => setImmediate(n)); most = Math.max(most, count() - before); before = count();}
  await done; assert.ok(most <= 1, `${most} at once`); assert.deepEqual(all.map(p => p.asked), [1, 1, 1]);
  await finished(r.it, [m], true); assert.deepEqual(all.map(p => p.asked), [1, 1, 1]);
});

test('a part is compiled along with the shadows it will really throw', async () => {
  const r = renderer(), shaders = new Shaders(r.it), target = {} as THREE.WebGLRenderTarget, camera = new THREE.Camera(), scene = new THREE.Scene(), map = new THREE.Texture();
  const own = new THREE.MeshDepthMaterial(), part = new THREE.Group(), add = <T extends THREE.Mesh>(m: T, casts = true) => {m.castShadow = casts; part.add(m); return m;};
  const front = add(new THREE.Mesh(box, new THREE.MeshStandardMaterial())), both = add(new THREE.Mesh(box, new THREE.MeshStandardMaterial({side: THREE.DoubleSide})));
  const cut = add(new THREE.Mesh(box, new THREE.MeshStandardMaterial({map, alphaTest: .5, side: THREE.DoubleSide}))), bones = add(new THREE.SkinnedMesh(box, new THREE.MeshStandardMaterial()));
  const special = add(new THREE.Mesh(box, new THREE.MeshStandardMaterial())); special.customDepthMaterial = own;
  add(new THREE.Mesh(box, new THREE.MeshStandardMaterial()), false); add(new THREE.Mesh(box, new THREE.MeshStandardMaterial()));
  await shaders.make(part, camera, scene, target);
  const stand = r.seen.slice(7), of = (m: THREE.Mesh) => stand.find(s => Object.getPrototypeOf(s) === m)?.material as THREE.MeshDepthMaterial;
  assert.equal(stand.length, 5, 'one for each sort of shadow: the seventh throws the same as the first, the sixth none');
  // three draws the far side of a one-sided surface into the shadow map.
  assert.deepEqual([of(front).side, of(both).side], [THREE.BackSide, THREE.DoubleSide]);
  assert.equal(of(cut).map, map); assert.equal(of(cut).alphaTest, .5); assert.equal(of(special), own);
  assert.equal((stand.find(s => Object.getPrototypeOf(s) === bones) as THREE.SkinnedMesh).isSkinnedMesh, true, 'the stand-in has lost its bones');
  assert.ok(r.targets.every(t => t === target)); assert.equal(part.children.length, 7); assert.equal(front.parent, part);
  // The same again needs no new material: three throws a shader away with the last one that used it.
  const kept = of(front); r.seen.length = 0; await shaders.make(part, camera, scene, target); assert.equal(r.seen.slice(7)[0].material, kept);
  r.state.lost = true; r.seen.length = 0; assert.equal(await settles(shaders.make(part, camera, scene, target)), true); assert.equal(r.seen.length, 0);
});

test('work ahead goes one piece after another, in turns, past a failure, and stops when told', async () => {
  Object.assign(globalThis, {window: globalThis});
  const warn = console.warn; console.warn = () => {};
  try {
    const ahead = new Ahead(), did: string[] = []; let left = 2, open!: () => void; const gate = new Promise<void>(r => {open = r;});
    ahead.add(() => {did.push('a'); return left-- > 0;}, () => {did.push('b'); throw new Error('no');}, async () => {did.push('c'); await gate;}, () => {did.push('d');});
    ahead.begin(0); await wait(900); assert.equal(did.join(''), 'aaabc', 'the last has to wait for the one before it');
    open(); await wait(250); assert.equal(did.join(''), 'aaabcd');
    // After the graphics card was lost all of it is done once more; beginning twice is not doing it twice.
    did.length = 0; left = 0; ahead.begin(0); ahead.begin(0); await wait(800); assert.equal(did.join(''), 'abcd');
    did.length = 0; ahead.begin(0); await wait(180); ahead.stop(); const n = did.length; await wait(400); assert.equal(did.length, n);
  } finally {console.warn = warn;}
});

test('the sample of a cricket can be drawn with its one bone', () => {
  const geometry = new THREE.BoxGeometry(), n = geometry.getAttribute('position').count;
  // Bound to the last of many bones, as on the real one.
  geometry.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(new Array(n * 4).fill(20), 4)); geometry.setAttribute('skinWeight', new THREE.Float32BufferAttribute(new Array(n * 4).fill(.25), 4));
  const all = sample({geometry, material: new THREE.MeshStandardMaterial(), shade: {geometry: box, material: new THREE.MeshBasicMaterial()} as never}, true), body = all.children[0] as THREE.SkinnedMesh;
  assert.ok(body.isSkinnedMesh && body.castShadow);
  // three does this while it sorts what is to be drawn; an error there spoils the pictures after it.
  all.updateMatrixWorld(true); if (body.boundingSphere === null) body.computeBoundingSphere();
  assert.ok(body.boundingSphere);
});
