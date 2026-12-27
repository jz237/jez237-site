import {atOnce, work, type Meshed, HandShape, LEFT, RIGHT} from './HandField';
import {skinPaint, sleeveCloth, type Cloth, type Painted} from './HandPaint';

/** What there is to make: 0 and 1 the right and the left hand, 2 both as one body to stand on, then the skin and the sleeve of either. */
export interface Made {0: Meshed; 1: Meshed; 2: Meshed; skin0: Painted; skin1: Painted; sleeve0: Cloth; sleeve1: Cloth}
export type Part = keyof Made;

/** The work for one of them; `cell` (mm) matters to the first three only. */
export function* making<P extends Part>(which: P, cell: number): Generator<void, Made[P]> {
  if (which === 0 || which === 1 || which === 2) return (yield* work(which as 0 | 1 | 2, cell)) as Made[P];
  const left = String(which).endsWith('1'), shape = new HandShape(left ? LEFT : RIGHT);
  return (String(which).startsWith('skin') ? yield* skinPaint(shape, left ? 5 : 4) : sleeveCloth(shape, left ? 7 : 6)) as Made[P];
}

/** In a worker of its own: asked for a part, it answers with its numbers (see Beside in HandShape). In the page, and in Node, this file only lends its work. */
const here = globalThis as unknown as {document?: unknown; WorkerGlobalScope?: unknown; onmessage: ((e: MessageEvent<{which: Part; cell: number}>) => void) | null; postMessage(m: object, move: Transferable[]): void};
if (here.WorkerGlobalScope && !here.document) here.onmessage = e => {
  const {which, cell} = e.data, from = performance.now(), made = atOnce(making(which, cell));
  here.postMessage({which, made, took: performance.now() - from}, Object.values(made).flatMap(a => ArrayBuffer.isView(a) ? [a.buffer as ArrayBuffer] : []));
};
