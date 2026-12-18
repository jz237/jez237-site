// The worker runs the same patched river, den and noise functions as the main thread.
// Assert the boundaries and execute a tiny bake during the build to catch bundle drift.
import { runInNewContext } from 'node:vm';

export function terrainWorker(html) {
  const part=(begin,end)=>{
    const i=html.indexOf(begin);
    const j=html.indexOf(end,i+begin.length);
    if(i<0||j<0 || html.lastIndexOf(begin)!==i) throw new Error('Terrain dependency changed at '+begin);
    return html.slice(i,j);
  };
  const core=[
    'const window=self;',
    'const '+part('N={halfW:9,halfD:4',',mr={radius:')+';',
    part('function di(r){let t=r>>>0;',',ae=(r,t,e,i)=>at')+';',
    part('window.__jtDen={','window.__jtDenAt='),
    part('const ar=co(20240917)','const $T=Object.freeze'),
  ].join('\n');
  const sample=runInNewContext(core+'\nDy(16,12)',{self:{}},{timeout:2000});
  if(sample.data.length!==768 || !sample.data.every(Number.isFinite)) throw new Error('Invalid height field');
  return core+`
self.onmessage = ({data:{start,rows}})=>{
  // Keep the original cell centres. Rows are independent, including the normals,
  // because the river and noise functions are sampled in world coordinates.
  const step=Pt.sizeZ/256;
  Pt.minZ+=start*step;
  Pt.sizeZ=rows*step;
  const result=Dy(384,rows);
  self.postMessage({start,data:result.data},[result.data.buffer]);
};`;

}
