import * as THREE from 'three';

/** What of a surface three draws into a lamp's shadow map, where the material itself does not say. */
const CAST = {[THREE.FrontSide]: THREE.BackSide, [THREE.BackSide]: THREE.FrontSide, [THREE.DoubleSide]: THREE.DoubleSide} as Record<THREE.Side, THREE.Side>;
interface Program {isReady(): boolean; getUniforms(): unknown}
const asked = new WeakSet<Program>();

/**
 * Resolves when every shader of these materials is there. (three's own waiting
 * looks at only one of each, and breaks off for ever if a material has been
 * thrown away meanwhile.) The first question about a finished shader takes some
 * more milliseconds: while pictures are being shown they are asked `gently`, one
 * at a time between the pictures.
 */
export function finished(renderer: THREE.WebGLRenderer, materials: Iterable<THREE.Material>, gently = false): Promise<void> {
  const programs = [...new Set([...materials].flatMap(m => [...(renderer.properties.get(m) as {programs?: Map<string, Program>}).programs?.values() ?? []]))];
  return new Promise(done => {
    const look = () => {
      if (renderer.getContext().isContextLost()) return done();
      if (!programs.every(p => p.isReady())) return void setTimeout(look, 10);
      const next = gently && programs.find(p => !asked.has(p));
      if (!next) return done();
      asked.add(next); next.getUniforms(); setTimeout(look);
    };
    look();
  });
}

/**
 * Has the graphics card make shaders before they are drawn with. three.js knows
 * how to do that for the materials of a scene, but not for the shadows they
 * throw: which shader draws those is only settled while they are drawn (by
 * whether the mesh has bones or copies, which side of it counts, its picture
 * and its normals), and the first picture with it then has to wait. So a
 * stand-in is compiled along for every sort of shadow a part can throw. (The
 * lamps that throw any are spotlights; a point light would want distances.)
 */
export class Shaders {
  /** One for each sort; they are kept, since three throws a shader away with its last material. */
  private stands = new Map<string, THREE.Material>();

  /** Pictures are being shown: nothing may hold them up any more. */
  gently = false;

  constructor(private renderer: THREE.WebGLRenderer) {}

  /** `target`: what `part` is drawn into, and `scene`: the scene it is drawn in, whose lights are part of the shader. Resolves when it can be drawn without waiting. */
  make(part: THREE.Object3D, camera: THREE.Camera, scene: THREE.Scene, target: THREE.WebGLRenderTarget | null): Promise<void> {
    const {renderer} = this;
    // (Nothing can be made while the graphics card is away; whoever brings it back starts over.)
    if (renderer.getContext().isContextLost()) return Promise.resolve();
    renderer.setRenderTarget(target);
    const all = [...renderer.compile(part, camera, scene), ...renderer.compile(this.shadows(part), camera, scene)];
    renderer.setRenderTarget(null);
    return finished(renderer, all, this.gently);
  }

  /** The meshes of `part` once more, in what three will draw their shadows with. */
  private shadows(part: THREE.Object3D) {
    const all = new THREE.Object3D();
    part.traverse(o => {
      if (!(o instanceof THREE.Mesh) || !o.castShadow) return;
      const {attributes, morphAttributes} = o.geometry as THREE.BufferGeometry;
      for (const m of [o.material].flat() as THREE.MeshStandardMaterial[]) {
        const side = m.shadowSide ?? CAST[m.side], own = o.customDepthMaterial as THREE.MeshDepthMaterial | undefined, copies = o instanceof THREE.InstancedMesh ? o : null;
        const sort = [o instanceof THREE.SkinnedMesh, !!copies, !!copies?.instanceColor, morphAttributes.position?.length, side, m.map?.channel, m.alphaMap?.channel, m.alphaTest > 0, !!attributes.normal].join();
        let stand = own ?? this.stands.get(sort) as THREE.MeshDepthMaterial | undefined;
        if (!stand) this.stands.set(sort, stand = new THREE.MeshDepthMaterial());
        else if (!own && all.children.some(c => (c as THREE.Mesh).material === stand)) continue;
        Object.assign(stand, {side, map: m.map ?? null, alphaMap: m.alphaMap ?? null, alphaTest: m.alphaTest});
        // The same mesh in all but its material; it is not taken out of its place.
        all.children.push(Object.create(o, {material: {value: stand}, children: {value: []}}));
      }
    });
    return all;
  }
}

/**
 * Work that would hold up a picture at the moment it is wanted, done while
 * nothing much is going on: one small piece at a time, whenever the page has a
 * moment to spare and the graphics card has finished what the last piece gave it.
 * A piece that answers true has more to do and gets another turn. All of it can
 * be repeated: what a lost graphics card has forgotten is made again, the rest
 * is there already. If something is wanted before its turn has
 * come, it is made then.
 */
export class Ahead {
  private work: (() => unknown)[] = [];
  private run = 0;
  /** `patience`: how long a piece waits for such a moment at most (ms). */
  constructor(private patience = 1200) {}
  add(...pieces: (() => unknown)[]) {this.work.push(...pieces);}

  /** From the first piece on, after so many milliseconds. */
  begin(after: number) {const run = ++this.run; setTimeout(() => void this.go(run), after);}
  stop() {this.run++;}
  private async go(run: number) {
    for (const piece of this.work) for (let more = true; more;) {
      await new Promise<unknown>(rest => 'requestIdleCallback' in window ? requestIdleCallback(rest, {timeout: this.patience}) : setTimeout(rest, 120));
      if (run !== this.run) return;
      // (One that fails now will fail, and say so, when it is really wanted.)
      try {more = await piece() === true;} catch (e) {more = false; console.warn(e);}
    }
  }
}
