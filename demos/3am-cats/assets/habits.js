import {group,model,vec,step,sin,cos,wrap,clamp} from './shapes.js';
import {roomAt} from './walk.js';

// Observation is a walk, not a cutscene: the player can look away or leave.
export const watchFrom={
  luca:[-5.49,-.417,[-4.47,.212,-.529]],
  cosmo:[1.62,.895,[.62,.228,.33]],
  taco:[-4.084,-3.53,[-4.88,.216,-2.88]]
};
const stops={
  luca:[[-4.764,-.703,0],[-4.472,-.703,0],[-4.18,-.703,0]],
  cosmo:[[.575,.393,2.44]],
  taco:[[-4.99,-2.82,1.49]]
};
const pause={luca:1.684,cosmo:3.78,taco:4.7};
function fresh(at=0){
  return {stage:'idle',next:at,index:0,route:null,time:0,hesitation:0,freeze:false,blend:0,seen:0};
}
export function habits(scene,walk,night){
  let request=null;
  const target=vec(),jobs={luca:fresh(),cosmo:fresh(),taco:fresh()};
  const oat=group(scene,-4.72,.012,-2.886);
  model(oat,({ball,cord})=>{
    ball('#ce9557',0,0,0,.019,.009,.012,[0,.55,0]);
    cord('#ffe5ab',[[-.014,.004,.009],[.002,.009,0],[.014,.004,-.009]],.0018,6,4);
  });
  function watch(id){
    request=id;
    if(id)jobs[id]=fresh();
  }
  function reset(){
    watch(null);
    for(let id in jobs)jobs[id]=fresh(night.time+2.9);
    oat.position.set(-4.72,.012,-2.886);oat.rotation.set(0,0,0);
  }
  reset();
  function looking(cam,b){
    target.set(b.x,.242,b.z).project(cam);
    return target.z>0&&target.z<1&&Math.abs(target.x)<.53&&Math.abs(target.y)<.56&&
      Math.hypot(cam.position.x-b.x,cam.position.z-b.z)<4.5&&walk.canSee(cam.position,b.x,.24,b.z);
  }
  function tick(id,dt,cam,yielding){
    const p=walk.p,b=walk.feet[id],j=jobs[id],now=night.time;
    const called=request===id,active=id===night.cat;
    // Never carry a selected or perched player away. Passing a sibling wins.
    if(active||b.ledge||yielding){
      if(j.stage!=='idle')jobs[id]=fresh();
      jobs[id].next=now+(called?.25:2.75);
      if(active&&called)request=null;
      return;
    }
    const [x,z,angle]=stops[id][j.index];
    if(j.stage==='idle'){
      if(now<j.next)return;
      const near=id==='cosmo'?Math.hypot(p.x,p.z)<2.85:roomAt(p.x,p.z)==='Kitchen';
      if(!called&&!near&&!night.has(id))return;
      // Keep the original clue route available on first selection.
      if(!called&&!night.has(id)&&id==='luca'&&!near)return;
      j.route=walk.pathFor(b,x,z);
      j.stage='walking';
    }
    if(j.stage==='walking'){
      while(j.route.length&&Math.hypot(j.route[0].x-b.x,j.route[0].z-b.z)<.023)j.route.shift();
      const goal=j.route[0];
      if(goal){
        let dx=goal.x-b.x,dz=goal.z-b.z,r=Math.hypot(dx,dz);
        // A last glance before committing to a bowl or the loose oat.
        if(j.route.length<=3&&j.hesitation<.229&&j.index===0){
          j.hesitation+=dt;
          return {aim:Math.atan2(dx,dz)+.162*sin(j.hesitation*13.71),speed:0};
        }
        let stride=Math.min(r,dt*(j.index?.484:1.067));
        const X=b.x+dx/r*stride,Z=b.z+dz/r*stride;
        if(!walk.clear(X,Z)){j.stage='idle';j.next=now+.72;return}
        b.x=X;b.z=Z;
        const aim=Math.atan2(dx,dz);
        return {aim,speed:j.index?.33:.72};
      }
      if(Math.hypot(b.x-x,b.z-z)>.065){j.stage='idle';j.next=now+1;return}
      j.stage='waiting';
    }
    if(j.stage==='waiting'){
      if(!called||!walk.goal){j.stage='acting';j.time=0}
      return {aim:angle,speed:0};
    }
    return perform(id,j,b,p,angle,cam,dt);
  }
  function perform(id,j,b,p,angle,cam,dt){
    const caught=id==='taco'&&looking(cam,b);
    const phase=j.time%1.57;
    if(caught&&phase>=.607&&phase<.93)j.freeze=true;
    if(!caught)j.freeze=false;
    j.seen=clamp(j.seen+(j.freeze?dt*6:-dt*3));
    if(!j.freeze)j.time+=dt;
    if(j.time>=pause[id]){
      j.index++;
      if(j.index>=stops[id].length){
        if(request===id)request=null;
        jobs[id]=fresh(night.time+(id==='luca'?9.25:5.81));
      }else{j.stage='idle';j.next=night.time+.06}
      return;
    }
    const age=j.time;
    let sniff=0,lift=0;
    if(id==='taco'){
      const u=age%1.57;
      lift=step(.20,.62,u)*(1-step(.93,1.089,u));
      const swing=step(.94,1.22,u)-step(1.26,1.557,u);
      oat.position.set(-4.72+.049*swing,.012,-2.886+.057*swing);
      oat.rotation.y=swing*2.94;
    }else{
      const wave=id==='cosmo'?sin(age*11.8):sin(age*8.1);
      sniff=step(.22,.59,age)*(1-step(pause[id]-.52,pause[id]-.08,age))*(.925+.075*wave);
    }
    j.blend=id==='taco'?lift:sniff;
    return {aim:angle,speed:0,sniff,lift,gaze:j.seen,
      look:clamp(wrap(Math.atan2(p.x-b.x,p.z-b.z)-angle),-.95,.95)};
  }
  function state(){
    const report={};
    for(let [id,j]of Object.entries(jobs))report[id]={stage:j.stage,index:j.index,age:j.time,pose:j.blend,frozen:j.freeze};
    return report;
  }
  return {reset,watch,tick,state};
}
