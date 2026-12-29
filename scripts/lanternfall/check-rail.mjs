// node check-rail.mjs [all]: the line of the train (world/rail.js) on both side doors and 50 Fathoms (all: on every hollow): inside the map, no gaps, clear of the flight lines, not too steep. JS=folder to test a snapshot
const B=process.env.JS||new URL('../../games/2026-12-27/lanternfall/js',import.meta.url).href;
const {HOLLOWS,compileLevel,fathomSpec}=await import(B+'/world/levels.js');const {railOf,TALL}=await import(B+'/world/rail.js');
const v={set(x,y,z){this.x=x;this.y=y;this.z=z;return this}},w={...v};let bad=0;
function look(name,l,hard){const t=performance.now(),r=railOf(l);const ms=performance.now()-t;if(!r){console.log(name,'NO RAIL');bad++;return}
 let out=0,gap=0,kink=0,prev=null;for(let s=0;s<r.length;s+=1){r.at(s,v);const a=[v.x,v.y,v.z];r.at(r.wrap(s+1),w);const st=Math.hypot(w.x-v.x,w.y-v.y,w.z-v.z);gap=Math.max(gap,st);r.dir(s,v);const d=[v.x,v.y,v.z];if(prev){const c=d[0]*prev[0]+d[1]*prev[1]+d[2]*prev[2];kink=Math.max(kink,Math.acos(Math.min(1,c)))}prev=d;for(let k=0;k<3;k++)if(Math.abs(a[k])>l.size[k]/2-4)out++;}
 const ok=out===0&&gap<1.6&&(!hard||r.clear>=7&&r.steep<=14.2);if(!ok)bad++;
 console.log(name.padEnd(22),r.loop?'loop':'line',r.way.join('-').padEnd(20),'L',r.length.toFixed(0),'size',r.size.toFixed(2),'clear',r.clear.toFixed(1),'(/size',(r.clear/r.size).toFixed(1)+')','steep',r.steep.toFixed(1),'tightest R',(1/kink).toFixed(1),'out',out,ms.toFixed(0)+'ms',r.stops.map(q=>q.node+':'+q.s.toFixed(0)).join(' '),ok?'':'  <<<<');}
for(const h of HOLLOWS)if(h.aside)look(h.id,compileLevel(h,{plain:true}),h.id==='nightline');
if(process.argv[2])for(const h of HOLLOWS)if(!h.aside)look(h.id,compileLevel(h,{plain:true}));
for(let i=0;i<50;i++){let s=fathomSpec(1000+i*37,i%14);look(i+' '+s.id+' s'+(1000+i*37)+' d'+i%14,compileLevel(s,{plain:true}));}
console.log(bad?bad+' BAD':'all ok');
process.exit(bad?1:0);
