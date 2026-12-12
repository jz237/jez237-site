import {readFileSync} from 'node:fs';
const x=JSON.parse(readFileSync(process.argv[2]));
console.log(x.gpu,x.release,x.viewport,x.browser,x.wallSeconds,x.end,x.mode);
console.log(x.stats,x.issues,x.skipped,x.minimum,x.warnings?.length);
let col=i=>x.samples.map(a=>a[i]);
for(let [i,k] of ['time','JS heap (MiB)','geometries','textures','programs','notes','rms','peak','scale'].entries()){
 const data=col(i);
 console.log(k,'range',Math.min(...data),Math.max(...data),'end',data.at(-1));
}
console.table(x.acts);
console.log('long frames',x.slow?.slice(0,7),'turns',x.motion?.filter((r,i)=>!i||r[0]-x.motion[i-1][0]>.24).slice(0,8));
