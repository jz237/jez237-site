import * as THREE from 'three';
import {HandShape, bothSolid, handSkin, type Meshed} from './HandField';
import type {Made, Part} from './HandWork';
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
 * before and a slow computer has them sooner: by several at once, as far as
 * there are processors for it. Where that cannot be had, or does not answer,
 * null: then it has to be done in the page, a little at a time.
 */
export class Beside {
  private free: Worker[] = [];
  private busy = new Map<Worker, Part>();
  private queue: {which: Part; cell: number}[] = [];
  private waiting = new Map<Part, (m: never) => void>();
  private closed = false;
  /** What each part took (ms), where it was made. */
  readonly took = new Map<Part, number>();
  constructor(most = Math.min(3, Math.max(1, (globalThis.navigator?.hardwareConcurrency || 2) - 1))) {
    try {for (let i = 0; i < most; i++) this.free.push(this.hire());} catch {this.close();}
  }
  private hire() {
    const w = new Worker(new URL('./HandWork.ts', import.meta.url), {type: 'module'});
    w.onmessage = e => {const {which, made, took} = e.data as {which: Part; made: never; took: number}; this.busy.delete(w); this.free.push(w); this.took.set(which, took); const go = this.waiting.get(which); this.waiting.delete(which); this.next(); go?.(made);};
    w.onerror = e => {e.preventDefault(); this.close();};
    return w;
  }
  private next() {
    while (this.free.length && this.queue.length) {const w = this.free.shift()!, q = this.queue.shift()!; this.busy.set(w, q.which); w.postMessage(q);}
  }
  /** What is asked for first is begun first. */
  make<P extends Part>(which: P, cell: number, seconds = 25) {
    return new Promise<Made[P] | null>(go => {
      if (this.closed) {go(null); return;}
      const late = setTimeout(() => this.close(), seconds * 1000);
      this.waiting.set(which, m => {clearTimeout(late); go(m);}); this.queue.push({which, cell}); this.next();
    });
  }
  close() {
    this.closed = true; for (const w of [...this.free, ...this.busy.keys()]) w.terminate();
    this.free = []; this.busy.clear(); this.queue = [];
    for (const go of this.waiting.values()) go(null as never); this.waiting.clear();
  }
}
