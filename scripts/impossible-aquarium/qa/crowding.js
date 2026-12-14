// Measure clearances on the actual curves uploaded to the lens.
// Overlap uses bounding spheres, including the moving tips. The
// tucked bases where arms join the oral disc are intentionally shared.
import assert from 'node:assert/strict';
import {outline} from './qa/outline.js';
const {arms,meal,pair}=w.hosts;
const {solve,metrics,samples,packed,rest,restX,restY,restZ,x,y,z,length,stride,sections}=arms;
const rate=Number(process.env.HZ||60),steps=Number(process.env.STEPS||5);
const frames=Number(process.env.SECONDS||12)*rate,start=Number(process.env.AT||183);
const old=packed.slice(),summary=[],where=v(),nearest=v(),dir=v(),measure=v();
const probe=Math.max(1,Math.ceil(rate/6));
const upper=(row,key,n,t,j,k)=>{
   if(row[key]&&row[key][0]>=n)return;
   row[key]=[+n.toFixed(6),round(t),j,k];
};
// The neighbouring capsules are deliberately a little wider than
// the fish to make room for fins. Also compare the centre of every
// ring with the actual cross sections around the curved vertebrae.
function checkBody(row,t,f){
 const test=outline(f);
 for(let i=0;i<samples.length;i++){
    const intrusion=test(x[i],y[i],z[i]);
    upper(row,'skin',intrusion,t,i,pair.indexOf(f));
    if(intrusion>0)row.pierced++;
 }
}
function distance(row,t,out){
 const [X,Y,Z]=out?[x,y,z]:[restX,restY,restZ];
 const key=out?'after':'before';
 let hits=0,deep=0;
 for(let i=0;i<samples.length;i++){
    if(i%stride<6)continue;
    const s=out?packed[4*i+3]:1;
    const l=i-i%stride+stride;
    const dx=X[i],dy=Y[i],dz=Z[i],r=rest[i]*s;
    for(let j=l+6;j<samples.length;j++){
       if(j%stride===0)j+=6;
       const u=dx-X[j];
       if(u>r+.029||u< -r-.029)continue;
       const a=dy-Y[j],b=dz-Z[j],d=u*u+a*a+b*b;
       const g=rest[j]*(out?packed[4*j+3]:1)+r;
       if(d>=g*g)continue;
       const touch=(g-Math.sqrt(d))*1000;
       hits++;
       if(touch>3)deep++;
       upper(row,key+'Worst',touch,t,i,j);
    }
 }
 row[key]+=hits;row[key+'Deep']+=deep;
}
for(const phase of (process.env.PHASE||'noon,brush,night').split(',')){
 const row={phase,before:0,beforeDeep:0,after:0,afterDeep:0,probes:0,fishDeep:0,pierced:0};
 const timings=[];
 let unseated=0,sum=0;
 for(let j=0;j<=frames;j++){
    const t=start+j/rate;
    w.U.time.value=t;
    w.U.day.value=phase==='night'?0:1;
    w.U.surge.value=.5+.5*Math.sin(t*.22);
    const repeat=phase==='brush'?7.4:phase==='rapid'?1.53:0;
    if(repeat&&j%Math.round(repeat*rate)===Math.round(.692*rate)){
       const q=w.hosts.frame(where,.012+.046*Math.sin(3.*t),.057,.189);
       w.life.touch(q,.729);w.garden.sway.touch(q,t,.918);
    }
    w.garden.sway.cycle(t,!j);w.hosts.swim(t,1/rate,!j);
    const stamp=performance.now();solve(t,steps);
    const cost=performance.now()-stamp;
    timings.push(cost);sum+=cost;
    if(j%probe===0){
       distance(row,t,false);distance(row,t,true);row.probes++;
       for(const f of pair)checkBody(row,t,f);
    }
    upper(row,'candidates',metrics.pairs,t);upper(row,'pressure',metrics.press,t);
    for(let i=0;i<samples.length;i++){
       const m=i*4,g=packed[m+3];
       if(j%probe===0&&i%stride>=1){
         where.set(x[i],y[i],z[i]);
         for(const a of [0,2]){
            const h=w.U.companions.value[a],l=w.U.companions.value[a+1];
            nearest.set(l.x,l.y,l.z);
            dir.subVectors(h,l);
            const u=Math.max(0,Math.min(1,measure.subVectors(where,nearest).dot(dir)/Math.max(1.e-7,dir.lengthSq())));
            nearest.addScaledVector(dir,u);
            const touch=(l.w+(h.w-l.w)*u+rest[i]*g-where.distanceTo(nearest))*1000;
            if(touch>3)row.fishDeep++;
            upper(row,'fish',touch,t,i,a);
         }
       }
       if(j>0){
         const a=x[i]-old[m],b=y[i]-old[m+1],c=z[i]-old[m+2];
         upper(row,'step',Math.sqrt(a*a+b*b+c*c)*1000,t,i);
         upper(row,'strain',Math.abs(g-old[m+3]),t,i);
       }
       if(i%stride===0){
         if(Math.abs(restX[i]-x[i])+Math.abs(restY[i]-y[i])+Math.abs(restZ[i]-z[i])>.00001)unseated++;
       }else{
         const a=x[i]-x[i-1],b=y[i]-y[i-1],c=z[i]-z[i-1];
         const d=Math.sqrt(a*a+b*b+c*c);
         upper(row,'stretch',d/length[i],t,i);
         upper(row,'shortening',1.-d/length[i],t,i);
       }
       if(!meal.state.missed&&meal.state.fold>.998&&t>meal.state.release&&t<meal.state.release+.614&&
          i%stride===sections&&samples[i].seed===meal.state.fingers[0].seed){
           upper(row,'held',where.set(x[i],y[i],z[i]).distanceTo(meal.state.anchor)*1000,t,i);
       }
    }
    if(!packed.every(Number.isFinite))throw Error('Invalid curve');
    old.set(packed);
 }
 timings.sort((a,b)=>a-b);
 row.average=round(sum/timings.length);
 row.p95=round(timings[Math.floor(.95*timings.length)]);
 row.unseated=unseated;
 summary.push(row);
 console.log(JSON.stringify(row));
}
assert.equal(samples.length,103*stride);
for(const row of summary){
   assert.equal(row.unseated,0,'foot');
   assert.equal(row.pierced,0,'tentacle centre through body');
   assert(row.after<row.before,'more room between fingers');
   if(row.held)assert(row.held[0]<2.5,'handover');
   if(row.phase==='noon')assert(row.afterDeep<row.beforeDeep*.01,'deep overlaps');
   assert(row.afterDeep<row.beforeDeep*.05,'separation');
}
