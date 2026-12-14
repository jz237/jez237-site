// Test both fish at normal speed, asleep and returning to the anemone
// after a disturbance. Body samples follow the actual curved midline.
import assert from 'node:assert/strict';
import {moveSection} from './src/spine.js';
import {closest} from './src/school.js';
const {pair,root,normal,side,vertical}=w.hosts;
const total=Number(process.env.DURATION||384),hz=Number(process.env.HZ||60),dt=1/hz,near=[];
let samples=0,swings=0;
w.garden.patches.forEach(({centres:c},family)=>{
 for(let i=0;i<c.length;i+=4){
    const q=v().fromArray(c,i);
    if(q.distanceTo(root)>.682||family===2&&c[i+3]>.23&&q.distanceTo(root)<.18)continue;
    near.push({family,q,radius:c[i+3]*(family===1?.772:family===6?1.04:.931)});
 }
});
const distance=(p,r,t,name,store)=>{
 if(!store[name]||r<store[name][0])store[name]=[round(r),round(t),...pt(p)];
};
const tip=v(),section=v(),delta=v(),wet=v();
const rows=[[-.46,.063],[-.294,.084],[-.111,.177],[.064,.197],[.248,.187],[.397,.129],[.484,.05]];
const results=[];
for(const sim of ['noon','night','brush','dawn']){
 const day=sim==='night'?0:1;
 const state={sim},n=(sim==='noon'?total:total*.25)*hz;
 let collided=0,scrape=0,run=0,drop=0,headOn=0,turn=0,bad=0,swerves=0;
 const measure=distance;
 const prior=pair.map(()=>({p:v(),d:v(),q:new T.Quaternion()}));
 for(let j=0;j<n;j++){
   const e=j*dt;
   w.U.time.value=e;
   w.U.day.value=sim==='dawn'?(.5-.5*Math.cos(.363*e)):day;
   if(sim==='brush'&&j%Math.round(8.63*hz)===Math.round(hz*.57)){
     w.life.touch(tip.copy(root).addScaledVector(normal,.322),.79);swings++;
   }
   w.hosts.swim(e,dt,!j);
   const gap=Math.sqrt(closest(...pair))-.22*(pair[0].size+pair[1].size);
   measure(pair[0].p,gap,e,'other',state);
   if(gap<0)collided++;
   for(let i=0;i<2;i++){
      const f=pair[i],{p,q,size,heading}=f;
      const row=prior[i];
      const h=delta.subVectors(p,root).dot(normal);
      measure(p,h,e,'depth',state);measure(p,-h,e,'above',state);
      if(j){
         const angle=q.angleTo(row.q)*180/Math.PI;
         const speed=delta.subVectors(p,row.p).length()*hz/size;
         turn=Math.max(turn,angle*hz);
         if(speed>run){run=speed;state.fast=[round(e),i,round(speed)]}
         if(speed>.6){
           const offset=heading.angleTo(delta)*180/Math.PI;
           if(offset>66)headOn++;
           if(offset>drop){drop=offset;state.slip=[round(e),i,round(offset)]}
         }
         if(angle>14.)swerves++;
      }
      row.p.copy(p);row.q.copy(q);
      for(const [x,radius] of rows){
         const chain=f.uniforms.vertebrae.value;
         const sample=section.set(moveSection(chain,x,0,0),0,moveSection(chain,x,0,1)).multiplyScalar(size).applyQuaternion(q).add(p);
         const depth=d(sample)-size*radius;
         if(depth<0)bad++;
         measure(p,depth,e,'rock',state);
         for(const o of near){
           const h=o.radius+size*radius;
           if(Math.abs(sample.x-o.q.x)>h+.044||Math.abs(sample.z-o.q.z)>h+.044)continue;
           const dx=sample.distanceTo(o.q)-h;
           if(dx<0)scrape++;
           measure(p,dx,e,'neighbour',state);
         }
         samples++;
      }
   }
 }
 results.push({...state,scrape,bad,collided,n,headOn,turn:round(turn),swerves});
}
console.log(samples,'spine stations',swings,'touches');
for(const r of results)console.log(JSON.stringify(r));
for(const r of results)assert.equal(r.bad+r.collided,0);
