import * as THREE from 'three';
import {HandShape, bothSolid, handSkin, work, type Meshed} from './HandField';
export * from './HandField';

/** The numbers as three.js wants them. */
export function dressed(m: Meshed) {
  const g = new THREE.BufferGeometry(), add = (name: string, a: Float32Array | null | undefined, n: number) => {if (a) g.setAttribute(name, new THREE.BufferAttribute(a, n));};
  add('position', m.position, 3); g.setIndex(new THREE.BufferAttribute(m.index, 1)); add('normal', m.normal, 3); add('aTip', m.tip, 3); add('aBend', m.bend, 2);
  if (!m.normal) g.computeVertexNormals();
  return g;
}
/** One hand as it is seen, and both hands with their sleeves as one closed body to be stood on. */
export function* handGeometry(shape: HandShape, cell: number) {return dressed(yield* handSkin(shape, cell));}
export function* bothHands(right: HandShape, left: HandShape, cell: number) {return dressed(yield* bothSolid(right, left, cell));}

/**
 * The same, worked out beside the page, so that pictures and dragon go on as
 * before and a slow computer has them sooner. Where that cannot be had, or does
 * not answer, null: then it has to be done here, a little at a time.
 */
export class Beside {
  private worker: Worker | null = null;
  private waiting = new Map<number, (m: Meshed | null) => void>();
  constructor() {
    try {
      this.worker = new Worker(new URL('./HandWork.ts', import.meta.url), {type: 'module'});
      this.worker.onmessage = e => {this.waiting.get(e.data.which)?.(e.data.mesh); this.waiting.delete(e.data.which);};
      this.worker.onerror = e => {e.preventDefault(); this.close();};
    } catch {this.close();}
  }
  make(which: Parameters<typeof work>[0], cell: number, seconds = 25) {
    return new Promise<Meshed | null>(go => {
      if (!this.worker) {go(null); return;}
      const late = setTimeout(() => this.close(), seconds * 1000);
      this.waiting.set(which, m => {clearTimeout(late); go(m);}); this.worker.postMessage({which, cell});
    });
  }
  close() {this.worker?.terminate(); this.worker = null; for (const go of this.waiting.values()) go(null); this.waiting.clear();}
}
