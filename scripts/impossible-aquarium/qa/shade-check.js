// Check the light lost to neighbouring tentacles. Exercise the release
// contact solver with the pair moving normally, startled and asleep.
import assert from 'node:assert/strict';
const {arms}=w.hosts,{cover,rest,packed,stride}=arms;
const {knots:K,curve}=cover;
const N=curve.length/12,D=8,step=Math.max(1,Number(process.env.STEP||1));
const frames=Number(process.env.FRAMES||720);
const old=new Float32Array(N*D);
const dirs=Array.from({length:D},(_,i)=>v(i&1?1:-1,i&2?1:-1,i&4?1:-1).normalize());
const stats=a=>{
   a.sort((x,y)=>x-y);
   return [0,.05,.25,.5,.75,.95,.99,1].map(f=>+a[Math.round(f*(a.length-1))].toFixed(5));
};
const start=Number(process.env.AT||182);
assert.equal(K,8);assert.equal(N,103*K);
const sample=(i,n)=>{
   const {x:a,y:b,z:c}=n,k=i*12;
   const h=curve[k]*a+curve[k+1]*b+curve[k+2]*c;
   const q=curve[k+4]*a*a+curve[k+5]*b*b+curve[k+6]*c*c;
   const t=curve[k+8]*a*b+curve[k+9]*b*c+curve[k+10]*c*a;
   return .16*curve[k+3]+.48*h+.36*(q+2*t);
};
function reference(){
  const x=[],y=[],z=[],r=[],m=[],finger=[];
  for(let i=0;i<N;i++){
    const j=Math.floor(i/K),h=i%K,at=j*stride+2*h;
    const u=at*4,a=h?u-4:u,b=h===K-1?u:u+4;
    const dir=v().fromArray(packed,b).sub(v().fromArray(packed,a));
    const radius=rest[at]*packed[u+3];
    x.push(packed[u]);y.push(packed[u+1]);z.push(packed[u+2]);
    m.push({area:2/Math.PI*radius*Math.sqrt(dir.lengthSq()+1e-8),axis:dir.multiplyScalar(1/Math.sqrt(dir.lengthSq()+1e-8))});
    r.push(radius);finger.push(j);
  }
  let delta=0,count=0;
  for(let i=0;i<N;i+=7){
    const out=dirs.map(()=>0);
    for(let j=0;j<N;j++){
       if(finger[i]===finger[j])continue;
       const q=v(x[j]-x[i],y[j]-y[i],z[j]-z[i]),sq=q.lengthSq();
       if(sq>.084*.084)continue;
       q.multiplyScalar(1/Math.sqrt(sq+.000128));
       const k=(r[i]+r[j])**2,fall=(1.-(sq/.084**2)**2)**2;
       const f=m[j].axis.dot(q),spread=Math.sqrt(1.-.95*f*f);
       const scale=1.219*fall*spread*m[j].area/(sq+.000349+.144*k);
       for(let id=0;id<dirs.length;id++)out[id]+=scale*((.4+.6*q.dot(dirs[id]))**2+.12*(1-q.lengthSq()));
    }
    for(let id=0;id<dirs.length;id++){
       count++;delta=Math.max(delta,Math.abs(out[id]-sample(i,dirs[id])));
    }
  }
  assert(delta<5e-6,'Reference error '+delta);
  return {count,delta};
}
for(const phase of (process.env.PHASE||'noon,brush,night').split(',')){
 const times=[],occlusion=[[],[],[]],frameMax=[],contributions=[];
 let where=[],incr=Array(K).fill(0),valid=0,jump=0,maxDiff=0,refs=0,repeated=0,checked=0;
 for(let j=0;j<=frames;j+=step){
   const t=start+j/60;
   w.U.time.value=t;w.U.day.value=phase==='night'?0:1;
   w.U.surge.value=.5+.5*Math.sin(t*.22);
   if(phase==='brush'&&j%173===55){
     const q=w.hosts.frame(v(),.037,.057,.189);
     w.life.touch(q,.729);w.garden.sway.touch(q,t,.918);
   }
   w.garden.sway.cycle(t,!j);w.hosts.swim(t,step/60,!j);
   arms.solve(t);
   const before=performance.now();cover.apply(packed,rest);times.push(performance.now()-before);
   if(j%137===0){
     const snap=curve.slice();
     const test=reference();maxDiff=Math.max(test.delta,maxDiff);refs+=test.count;
     cover.apply(packed,rest);assert.deepEqual(curve,snap);repeated++;
   }
   let max=0;
   for(let i=0;i<N;i++){
      const k=12*i;
      if(!(Math.abs(curve[k+3]-curve[k+4]-curve[k+5]-curve[k+6])<.00002))throw Error('Trace failed '+[phase,j,i,...curve.slice(k,k+12)].join(' '));
      if(j%24===0)contributions.push(curve[k+3]);
      for(let l=0;l<D;l++){
         const q=sample(i,dirs[l]),index=i*D+l;
         if(!(q>=-.00001&&Number.isFinite(q)))throw Error('Negative weight '+[phase,j,i,l,q]);
         if(j){
            const change=Math.abs(q-old[index]);
            if(change>jump){jump=change;where=[j,i,i%K,l,q,old[index]]}
            incr[i%K]=Math.max(change,incr[i%K]);
            if(change>max)max=change;
         }
         if(j%24===0)occlusion[i%K<3?0:i%K<6?1:2].push(q);
         old[index]=q;valid++;
      }
   }
   frameMax.push(max);checked++;
 }
 assert(valid===D*N*checked&&maxDiff<.000005);
 assert(occlusion[0].length&&occlusion[2].length);
 assert(contributions.some(x=>x>.1)&&repeated>0);
 console.log(JSON.stringify({phase,N,checked,valid,repeated,refs,maxDiff,ms:stats(times),jump,where,incr,change:stats(frameMax),amount:stats(contributions),blocks:occlusion.map(stats)}));
}
