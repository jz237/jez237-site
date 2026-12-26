import {atOnce, work, type Meshed} from './HandField';

/** Runs in a worker of its own: asked for a mesh, it answers with its numbers (see Beside in HandShape). */
const here = self as unknown as {onmessage: ((e: MessageEvent<{which: 0 | 1 | 2; cell: number}>) => void) | null; postMessage(m: {which: number; mesh: Meshed}, move: Transferable[]): void};
here.onmessage = e => {
  const {which, cell} = e.data, mesh = atOnce(work(which, cell));
  here.postMessage({which, mesh}, [mesh.position, mesh.index, mesh.normal, mesh.tip, mesh.bend].flatMap(a => a ? [a.buffer as ArrayBuffer] : []));
};
