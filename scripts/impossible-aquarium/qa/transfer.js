// Test encounters at real-time steps across multiple hours. Check
// pressure before, during and after the catch, with daylight and
// night and a partial transition into dawn. Work in world metres.
import assert from 'node:assert/strict';
import {nextMeal} from './src/sharing.js';
import {outline} from './qa/outline.js';
const hz=Number(process.env.HZ||60),dt=1/hz,range=Number(process.env.N||62);
const {meal,pair:[fish,small],normal,side,root}=w.hosts;
const {state}=meal,food=state.food;
const q=v(),last=v(),tip=v(),prior=v(),turn=new T.Quaternion(),arm=v(),path=v();
const neighbours=[];
w.garden.patches.forEach(({centres:c},family)=>{
  for(let i=0;i<c.length;i+=4){
     const q=v().fromArray(c,i);
     if(q.distanceTo(root)>1.36||family===2&&c[i+3]>.23&&q.distanceTo(root)<.18)continue;
     neighbours.push({family,q,radius:c[i+3]*(family===1?.772:family===6?1.04:.931)});
  }
});
let count=0,bad=0,errors=[];
function extreme(g,key,x,t,index){
  if(!g[key]||x>g[key][0])g[key]=[+x.toFixed(7),round(t),index];
}
const a0=v(),v0=v(),m0=v();
const results=[];
for(const test of ['noon','missed','startle','release','night','dawn']){
 let low=1e8,start=0,visible=0,carried=0,caught=0;
 const scan={test};
 for(let i=0;i<range;i++){
   const pick=nextMeal(start)+1.843;
   start=pick+10;
   let real=false,handed=false,served=false,hit=false,lastD=1e5,lastFold=0;
   let lead=test==='missed'?-.37-(i%27)*.149:test==='startle'?-.204+(i%17)*.066:test==='release'?1.24+i%13*.071:110;
   for(let j=0;j<=hz*14.01;j++){
      const t=pick-5.5+j*dt;
      w.U.time.value=t;w.U.day.value=test==='night'?0:test==='dawn'?.531:1;
      w.U.surge.value=.5-.5*Math.cos(.13*t);
      if(t>pick+lead&&!hit){
          hit=true;w.life.touch(q.copy(fish.p).addScaledVector(side,.057),.74);
          w.garden.sway.touch(fish.p,t,.74);
      }
      w.garden.sway.cycle(t,!j);
      w.hosts.swim(t,dt,!j);count++;
      if(!food.visible){real=false;continue}
      const {grab,release,grip,fold,food:{position:p,quaternion:rot}}=state;
      visible++;
      const s=food.scale.x;
      if(s>.016){
        for(const {radius,q} of neighbours){
           if(Math.abs(p.x-q.x)>radius+.11||Math.abs(p.z-q.z)>radius+.11)continue;
           extreme(scan,'nearby',radius+.018*s-p.distanceTo(q),t,i);
        }
      }
      const f=tip.subVectors(p,root).dot(normal);
      const c=d(p);low=Math.min(c,low);
      if(s>.1&&(f<.019||c<.006||!Number.isFinite(p.x+p.y+p.z+rot.x+s))){
         bad++;if(errors.length<7)errors.push([round(t),test,round(c),round(f),pt(p)]);
      }
      if(real&&s>.05){
         extreme(scan,'speed',last.distanceTo(p)*hz,t,i);
         extreme(scan,'turn',turn.angleTo(rot)*hz,t,i);
         extreme(scan,'scale',Math.abs(s-lastD)*hz,t,i);
         if(lastFold>.04&&fold>.04)extreme(scan,'bend',prior.distanceTo(q.fromArray(w.U.reaching.value[0].toArray()))*hz,t,i);
      }
      if(grip>.999&&t-grab>.094&&t<release){
         extreme(scan,'grip',p.distanceTo(state.tip),t,i);handed=true;
      }
      if(fold>.0&&t-release>=0&&t-release<.711&&test==='noon'){
         let dist=1;
         for(let k=0;k<4;k++){
           const b=state.fingers[k];
           const spoke=state.crown.tip(arm,b,t);
           spoke.add(path.fromArray(w.U.reaching.value[k].toArray()));
           dist=Math.min(dist,state.anchor.distanceTo(spoke));
         }
         extreme(scan,'pass',dist,t,i);
         served=true;
      }
      if(s>.83&&(state.missed&&t-grab>-.1||t>release+.41)){
         const [h,l]=w.U.companions.value;
         a0.set(l.x,l.y,l.z);v0.subVectors(h,l);
         const u=Math.max(.0,Math.min(1.,m0.subVectors(p,a0).dot(v0)/v0.lengthSq()));
         const gap=p.distanceTo(a0.addScaledVector(v0,u))-(l.w+u*(h.w-l.w));
         extreme(scan,'body',-gap,t,i);
      }
      if(s>.93&&fold>.968&&t<release+.627){
         const b=state.fingers[0];
         const spoke=state.crown.tip(arm,b,t);
         spoke.add(path.fromArray(w.U.reaching.value[0].toArray()));
         const measure=outline(fish);
         extreme(scan,'touch',measure(spoke.x,spoke.y,spoke.z),t,i);
         extreme(scan,'anchor',measure(state.anchor.x,state.anchor.y,state.anchor.z),t,i);
         extreme(scan,'lip',measure(p.x,p.y,p.z),t,i);
      }
      if(s>.93&&pick-t>.2)extreme(scan,'other',-p.distanceTo(small.p),t,i);
      last.copy(p);turn.copy(rot);lastD=s;lastFold=fold;
      prior.fromArray(w.U.reaching.value[0].toArray());real=true;
   }
   if(handed)carried++;if(served)caught++;
 }
 results.push({...scan,low:round(low),visible,carried,caught});
}
for(const s of results)console.log(JSON.stringify(s));
console.log(count,'frames',bad,'invalid',errors);
assert.equal(bad,0,'misses');
for(const z of results)if(z.visible)assert(z.nearby[0]<0,'neighbouring colonies');
for(const test of results.slice(0,4)){
   assert(test.body[0]<-.005,'release clear of cheek');
   assert(test.touch[0]<0&&test.anchor[0]<0&&test.lip[0]<0,'across the jaw');
   assert(test.speed[0]<1.4,'no one-frame jumps');
}
assert.equal(results[0].grip[0],0,'grip');
assert.equal(results[0].carried,range,'daytime catch');
assert.equal(results[0].caught,range,'handover');
assert(results[0].pass[0]<.0025,'tentacle on shell');
assert.equal(results[1].carried,0,'startled before pickup');
assert.equal(results[4].visible,0,'night');
