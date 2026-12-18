// The original atmosphere and the worker must generate the same volume for
// each tier. Extract the patched CPU sampler and keep Three on the main thread.
import { buildSync } from 'esbuild';
import { fileURLToPath } from 'node:url';

export function surfaceWorker(html) {
  const part = (begin, end) => {
    const i = html.indexOf(begin),
      j = html.indexOf(end, i + begin.length);
    if (i < 0 || j < 0 || i !== html.lastIndexOf(begin)) throw new Error('Sky dependency changed at ' + begin);
    return html.slice(i, j);
  };
  const random = part('function di(r){let t=r>>>0;', ',ae=(r,t,e,i)=>at') + ';';
  const density = part('const Hd=r=>r<0?0:r>1?1:r,vz=', 'return jtVolume(u,r)') + 'return u}';
  const source = `
    import { forestFloor } from './litter.js';
    import { paintFronds } from './floragen.js';
    ${random}
    ${density}
    self.onmessage=({data:{size,raised}})=>{
      const voxels=yz(size);
      self.postMessage({voxels},[voxels.buffer]);
      let leaves;
      try {
        if (typeof OffscreenCanvas!=='undefined' && 'filter' in new OffscreenCanvas(1,1).getContext('2d')) {
          leaves=paintFronds(size===48 ? 1024 : 2048,raised);
        }
      } catch { /* use the browser fallback for unsupported canvas methods */ }
      const transfer=leaves?[leaves.color.buffer]:[];
      if(leaves?.relief)transfer.push(leaves.relief.buffer);
      const floor=forestFloor();
      transfer.push(floor.buffer);
      self.postMessage({leaves,floor},transfer);
    };
  `;
  const { outputFiles } = buildSync({
    stdin: { contents: source, resolveDir: fileURLToPath(new URL('../runtime/', import.meta.url)) },
    bundle: true,
    write: false,
    format: 'iife',
    minify: true,
    target: 'es2022',
    legalComments: 'none',
  });
  const worker = outputFiles[0].text;
  if (worker.length > 30000) throw new Error('Unexpected dependencies in the surface worker');
  return worker;
}
