/** Seeded before/after measurements of ordinary movement in the real habitat.
 * node --import tsx tools/measure-motion.ts sand|descend|ascend|tour|flat [seed] [seconds]
 * Prints one JSON line: progress, stop-start behaviour, girdle and tail excursions,
 * contact quality and simulation cost. */
import * as THREE from 'three';
import {habitat,model,Audit,SkinAudit} from '../tests/locomotion-fixture';
import {dish,hide,ledge,sand} from '../tests/places';
import {LizardRig} from '../lib/LizardRig';

const [scenario='sand',seedText='1',secondsText='30']=process.argv.slice(2);
let state=Number(seedText)*7919>>>0;
Math.random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
const flat=scenario==='flat';
const a:any=flat?null:habitat();
const flatGround={heightAt:()=>0,normalAt:(_x:number,_z:number,out=new THREE.Vector3())=>out.set(0,1,0)};
const lizard=flat?model():a.lizard,r=(flat?new LizardRig(lizard,flatGround):a.rig) as any,I=r.inputs;
const audit=new Audit(),skin=new SkinAudit(lizard,true);
const flatSpeed=Number(process.argv[5]??.12);
let done=false;
const seconds=Number(secondsText);
let goals:[number,number,string][]=[];
if(flat)Object.assign(I,{x:-.6,z:0,heading:0,clearance:1.15,chestLift:.15}),r.reset();
else{
  const b=a.brain;b.chooseActivity=()=>{b.setMode('idle','Watching');};
  const place=(x:number,z:number,h:number)=>{I.x=x;I.z=z;I.heading=h;I.clearance=.12;I.chestLift=.45;r.reset();};
  if(scenario==='sand'){place(...sand(.10,.10),0);goals=[[...sand(.38,.15),'idle'],[...sand(.12,.09),'idle'],[...sand(.34,.12),'idle'],[...sand(.16,.15),'idle']];}
  if(scenario==='descend')goals=[[...ledge(.66,.33),'idle']];
  if(scenario==='ascend'){place(...ledge(.66,.33),Math.PI);goals=[[b.baskSpot[0],b.baskSpot[1],'bask']];}
  if(scenario==='tour')goals=[[...ledge(.66,.33),'idle'],[...hide(-.015,-.018),'shelter'],[...hide(-.135,.30),'idle'],[b.baskSpot[0],b.baskSpot[1],'bask'],[...sand(.12,.12),'idle'],[...dish(.18,-.002),'idle']];
}
const yawOf=(p:THREE.Vector3,q:THREE.Vector3)=>Math.atan2(-(p.z-q.z),p.x-q.x),wrap=(v:number)=>Math.atan2(Math.sin(v),Math.cos(v));
const S={ticks:0,moving:0,still:0,distance:0,jerk:0,recover:0,climb:0};
const chest:number[]=[],hips:number[]=[],heads:number[]=[],tailTip:number[]=[],tailMid:number[]=[],tailSide:number[]=[],legs:number[]=[];
const arrivals:any[]=[];let last=0,goal=-1,since=0,worst=0;
const started=performance.now();
for(let i=0;i<seconds*60&&!done;i++){
  const x=I.x,z=I.z;
  const tick=performance.now();
  if(flat){I.speed=flatSpeed*(1-Math.exp(-i/12));I.x+=I.speed/60;r.update(1/60);}
  else{
    const b=a.brain;
    if(b.mode!=='travel'&&b.mode!=='startle'){
      if(goal>=0&&!arrivals[goal])arrivals[goal]={seconds:+((i-since)/60).toFixed(1),off:+Math.hypot(I.x-goals[goal][0],I.z-goals[goal][1]).toFixed(3),status:b.status};
      if(b.modeT>.4||goal<0){goal++;since=i;if(goal>=goals.length){done=true;break;}
        if(!b.goTo(goals[goal][0],goals[goal][1],goals[goal][2]))arrivals[goal]={failed:true};}
    }
    b.update(1/60);
    if(b.mode==='travel'&&b.pauseT<=0&&b.leadT<=0){
      S.moving++;if(Math.hypot(I.x-x,I.z-z)<.00008&&Math.abs(r.motion.turnRate)<.05)S.still++;
      if(b.retreatT>0||b.pivotRecovery)S.recover++;if(r.maneuver==='climb')S.climb++;
    }
  }
  worst=Math.max(worst,performance.now()-tick);
  S.ticks++;S.distance+=Math.hypot(I.x-x,I.z-z);
  S.jerk+=Math.abs(r.motion.speed-last);last=r.motion.speed;
  audit.sample(r,flat?undefined:a.surface);if(!flat&&i%12===0)skin.sample(r,a.surface,i);
  const p=r.spinePoints();
  if(Math.abs(r.motion.speed)>.02){
    chest.push(wrap(yawOf(p[1],p[2])*.0+yawOf(p[2],p[3])-I.heading));hips.push(wrap(yawOf(p[4],p[5])-I.heading));
    heads.push(wrap(Math.atan2(-r.headForward.z,r.headForward.x)-I.heading));
    const floor=(v:THREE.Vector3)=>flat?0:a.surface.heightAt(v.x,v.z);
    const t=r.tailPoint(10),m=r.tailPoint(4),base=p[5];
    tailTip.push(t.y-floor(t));tailMid.push(m.y-floor(m));
    tailSide.push((t.x-base.x)*Math.sin(I.heading)+(t.z-base.z)*Math.cos(I.heading));
    legs.push(r.legs.filter((l:any)=>l.swing).length);
  }
}
const q=(v:number[],p:number)=>{const s=[...v].sort((a,b)=>a-b);return s.length?+s[Math.floor(p*(s.length-1))].toFixed(4):null;};
const range=(v:number[])=>v.length?[q(v,.05),q(v,.95)]:null,deg=(v:number[])=>range(v)?.map(x=>+(x!*57.3).toFixed(1));
const R=audit.report();
console.log(JSON.stringify({scenario,seed:Number(seedText),seconds:+(S.ticks/60).toFixed(1),distance:+S.distance.toFixed(3),
  stillShare:+(S.still/Math.max(1,S.moving)).toFixed(3),recoverShare:+(S.recover/Math.max(1,S.moving)).toFixed(3),climbShare:+(S.climb/Math.max(1,S.moving)).toFixed(3),
  meanTravelSpeed:+(S.distance/Math.max(1,flat?S.ticks:S.moving)*60).toFixed(4),speedChange:+(S.jerk/Math.max(1,S.ticks)*60).toFixed(3),
  chestYaw:deg(chest),hipYaw:deg(hips),headYaw:deg(heads),tailTipHeight:range(tailTip),tailMidHeight:range(tailMid),tailTipSide:range(tailSide),airborne:+(legs.reduce((a,b)=>a+b,0)/Math.max(1,legs.length)).toFixed(2),
  arrivals,slide:R.slide,jump:+R.jump.toFixed(4),headJump:+R.headJump.toFixed(4),float:+R.float.toFixed(5),sink:+R.penetration.toFixed(5),limbError:+R.limbError.toFixed(6),skin:+skin.maxPenetration.toFixed(4),skinAt:skin.maxPenetration>.003?skin.worst.bone:undefined,
  msPerTick:+((performance.now()-started)/Math.max(1,S.ticks)).toFixed(2),worstTickMs:+worst.toFixed(1)}));
