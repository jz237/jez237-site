import {inwardBound} from './src/surface.js';
import {passages} from './src/paths.js';
import {rng} from './src/base.js';
const lanes=await passages(),R=rng(78641);
const A=v(-1.84,-2.573,3.151),B=v(.21,-5.72,1.34),C=v(1.55,-1.42,-3.67),D=v(-1.849,-1.619,.57);
const queries=[
 [A,B],[B,C],[C,D],[D,B],[A,D],[A,C],[C,v(.12,-3.66,-1.12)],[v(0,3.71,0),B]
];
const rand=()=>v(R(-6,6),R(-6,6),R(-6,6));
for(let i=0;i<526;i++)queries.push([rand(),rand()]);
let lost=0,worst=1,edge=100,marks=[],rock=5,sand=5,concern=0,samples=0,durations=[];
for(let i=0;i<queries.length;i++){
 const [a,b]=queries[i];
 const got=performance.now(),t=lanes.path(a,b);
 durations.push(performance.now()-got);
 if(!t){lost++;continue}
 if(i<8)console.log(i,pt(t.first),pt(t.last),round(t.length),t.line.length,round(durations[i]));
 for(let s=0;s<=t.length;s+=.029){
   const q=t.at(s),g=gap(q),h=d(q),margin=Math.min(g,h,6-inwardBound(q.y/q.length())-q.length());
   rock=Math.min(rock,h);sand=Math.min(sand,g);
   if(margin<edge){edge=margin;marks=[i,s,pt(q),round(g),round(h)]}
   if(!lanes.room(q))concern++;
   samples++;
 }
}
let sorted=durations.sort((a,b)=>a-b);
console.log({lost,rock,sand,margin:edge,marks,concern,samples,metrics:lanes.metrics,median:sorted[267],p95:sorted[505],longest:sorted.at(-1)});
if(lost||edge<.05)throw Error('A route entered a solid');
