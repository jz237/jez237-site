import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {Breathing} from '../lib/Breathing';
import {LizardRig} from '../lib/LizardRig';
import {TailDynamics} from '../lib/TailDynamics';
import {habitat,model,Audit} from './locomotion-fixture';

const wrap=(v:number)=>Math.atan2(Math.sin(v),Math.cos(v));
const yaw=(p:THREE.Vector3,q:THREE.Vector3)=>Math.atan2(-(p.z-q.z),p.x-q.x);
const spread=(v:number[])=>{const s=[...v].sort((a,b)=>a-b);return (s[Math.floor(.95*(s.length-1))]-s[Math.floor(.05*(s.length-1))])*180/Math.PI;};
const seeded=(value:number)=>{let s=value;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};};
function withSeed(value:number,run:()=>void){const original=Math.random;Math.random=seeded(value);try{run();}finally{Math.random=original;}}
const flat={heightAt:()=>0,normalAt:(_x:number,_z:number,out=new THREE.Vector3())=>out.set(0,1,0)};

test('a walk bends the trunk in opposite waves at hips and shoulders while the head stays steady',()=>withSeed(3,()=>{
  const r=new LizardRig(model(),flat) as any,I=r.inputs,chest:number[]=[],hips:number[]=[],head:number[]=[],tail:number[]=[];
  Object.assign(I,{x:-.7,z:0,heading:0,clearance:1.15,chestLift:.15});r.reset();
  let product=0,pairs=0;
  for(let i=0;i<360;i++){
    I.speed=.15*(1-Math.exp(-i/12));I.x+=I.speed/60;r.update(1/60);
    const swinging=r.legs.filter((l:any)=>l.swing);
    if(swinging.length>1){pairs++;assert.equal(swinging.length,2);assert.ok(swinging[0].front!==swinging[1].front&&swinging[0].side!==swinging[1].side,'only a diagonal pair shares the air');}
    if(i<90)continue;
    const p=r.spinePoints(),c=wrap(yaw(p[2],p[3])-I.heading),h=wrap(yaw(p[4],p[5])-I.heading);
    chest.push(c);hips.push(h);product+=c*h;head.push(wrap(Math.atan2(-r.headForward.z,r.headForward.x)-I.heading));tail.push(r.tailPoint(10).z);
  }
  assert.ok(pairs>40,'diagonal steps overlap');
  // Pelvic yaw is about +/-18 degrees at any speed in Dipsosaurus; the heavier
  // dragon may use somewhat less, never the few degrees of a rigid toy.
  assert.ok(spread(hips)>22&&spread(hips)<60,`hips turn through ${spread(hips)}`);
  assert.ok(spread(chest)>14&&spread(chest)<45,`shoulders turn through ${spread(chest)}`);
  assert.ok(product<0,'girdles turn against each other');
  assert.ok(spread(head)<14,`the head hardly swings: ${spread(head)}`);
  assert.ok(Math.max(...tail)-Math.min(...tail)>.02,'the tail follows in a wave');
}));

test('a gaze ahead does not swing with the trunk wave',()=>withSeed(3,()=>{
  for(const [ahead,aside] of [[.11,0],[.30,-.06]]){
    const r=new LizardRig(model(),flat) as any,I=r.inputs,head:number[]=[],goals:number[]=[];
    Object.assign(I,{x:-.7,z:0,heading:0,clearance:1.15,chestLift:.15});r.reset();I.look=new THREE.Vector3();
    for(let i=0;i<360;i++){
      I.speed=.15*(1-Math.exp(-i/12));I.x+=I.speed/60;I.look.set(I.x+ahead,.03,aside);r.update(1/60);
      if(i>=90){head.push(Math.atan2(-r.headForward.z,r.headForward.x));goals.push(r.headGoalYaw);}
    }
    assert.ok(spread(head)<14,`head swings ${spread(head)} with a target ${ahead} m ahead`);
    assert.ok(spread(goals)<8,`the gaze goal itself wanders ${spread(goals)}`);
  }
}));

test('a carried tail settles back up after touching something, without springing off it',()=>{
  const touch={beginStep(){},touchesSolid:false,resolve(){}} as any,collision=new Proxy(touch,{get:(t,k)=>k in t?t[k]:()=>undefined});
  for(const raise of [0,.9]){
    const tail=new TailDynamics(Array(12).fill(.022),Array(12).fill(.004),collision),root=new THREE.Vector3(0,.4,0),back=new THREE.Vector3(-1,0,0);
    tail.reset(root,back);let worst=0;
    for(let i=0;i<360;i++){
      touch.touchesSolid=i>=180&&i<200;const before=tail.points.map(p=>p.clone());tail.update(1/60,root,back,0,.95,raise);
      if(i>=200)tail.points.forEach((p,k)=>{worst=Math.max(worst,p.distanceTo(before[k]));});
    }
    assert.ok(worst<.012,`moves ${worst} m in one tick after the contact ends (raise ${raise})`);
    assert.ok(!raise||tail.points[11].y>tail.points[6].y&&tail.points[6].y>tail.points[2].y,'an alert tail curves up to its tip');
  }
});

test('among rock, hide and glass the tail bends in smooth curves and never jumps',()=>withSeed(7919,()=>{
  const a=habitat(),b=a.brain as any,r=a.rig as any,I=r.inputs,t=r.tailDynamics;
  b.chooseActivity=()=>b.setMode('idle','Watching');b.boredom=1e6;
  let before=t.points.map((p:THREE.Vector3)=>p.clone()),jump=0,crumpled=0,n=0;
  for(const [x,z] of [[.25,.25],[.485,.03],[.0,.355]]){
    assert.ok(b.goTo(x,z,'idle'));b.hurry=true;
    for(let i=0;i<40*60&&b.mode==='travel';i++){
      b.update(1/60);n++;
      t.points.forEach((p:THREE.Vector3,k:number)=>{jump=Math.max(jump,p.distanceTo(before[k]));});before=t.points.map((p:THREE.Vector3)=>p.clone());
      // Sideways turning that alternates along the tail instead of adding up to a curve.
      const line=[t.anchor,...t.points],turns:number[]=[];
      for(let k=1;k<line.length-1;k++)turns.push(wrap(yaw(line[k+1],line[k])-yaw(line[k],line[k-1])));
      const total=turns.reduce((s,v)=>s+Math.abs(v),0)-Math.abs(turns.reduce((s,v)=>s+v,0));
      if(total>1.75)crumpled++;
    }
    assert.ok(Math.hypot(I.x-x,I.z-z)<.06,`reached ${x},${z}`);
  }
  // Slipping off a stone used to move the tail up to 0.27 m in one tick.
  assert.ok(jump<.018,`the tail moves ${jump} m in one tick`);
  assert.ok(crumpled/n<.12,`crumpled for ${crumpled/n} of the way`);
}));

test('the tail trails into the hide and out again without folding back or bunching up',()=>withSeed(7919,()=>{
  const a=habitat(),b=a.brain as any,r=a.rig as any,I=r.inputs,t=r.tailDynamics;
  b.chooseActivity=()=>b.setMode('idle','Watching');b.boredom=1e6;
  const full=t.lengths.reduce((s:number,v:number)=>s+v,0);
  // How far the tip is from the hips, as a share of the tail's length, and how
  // far the tail as a whole points away from straight behind.
  const shape=()=>{
    const tip=t.points.at(-1),back=yaw(r.bodyFwd.clone().negate(),new THREE.Vector3());
    return {reach:tip.distanceTo(t.anchor)/full,aside:Math.abs(wrap(yaw(tip,t.anchor)-back))};
  };
  Object.assign(I,{x:.25,z:.27,heading:0,clearance:.35,chestLift:.9});r.reset();
  for(const visit of [0,1]){
    assert.ok(b.goTo(.46,-.04,'idle'));b.hurry=visit===0;
    let reach=1,aside=0,i=0;
    for(;i<45*60&&b.mode==='travel';i++){b.update(1/60);if(I.z<.2&&I.x>.4){const s=shape();reach=Math.min(reach,s.reach);aside=Math.max(aside,s.aside);}}
    assert.ok(Math.abs(I.x-.485)<.03&&I.z<.06,`visit ${visit} settles inside (${I.x}, ${I.z})`);
    for(let k=0;k<20*60;k++){b.update(1/60);const s=shape();reach=Math.min(reach,s.reach);aside=Math.max(aside,s.aside);}
    // Backed in, the tail was pulled round the doorpost: .38 of its length and 2.4 rad aside.
    assert.ok(reach>.7,`visit ${visit}: bunched up to ${reach} of its length`);
    assert.ok(aside<.9,`visit ${visit}: folded ${aside} rad aside`);
    assert.ok(r.snout.z>-.125,'the nose stays clear of the back wall');
    assert.ok(b.goTo(.25,.27,'idle'));b.hurry=true;reach=1;let curled=0;
    for(i=0;i<45*60&&b.mode==='travel';i++){b.update(1/60);const s=shape().reach;reach=Math.min(reach,s);if(s<.6)curled+=1/60;}
    assert.ok(Math.hypot(I.x-.25,I.z-.27)<.06,'leaves again');
    // Turning away beside the glass sweeps the tail round once, briefly.
    assert.ok(reach>.48&&curled<2,`visit ${visit}: curled to ${reach} of its length, ${curled} s, on the way out`);
  }
}));

test('from the hide to the drinking spot right behind it, it backs clear and comes about without dithering',()=>{
  for(const seed of [7919,11,222])withSeed(seed,()=>{
    const a=habitat(),b=a.brain as any,r=a.rig as any,I=r.inputs,t=r.tailDynamics,full=t.lengths.reduce((s:number,v:number)=>s+v,0);
    b.chooseActivity=()=>b.setMode('idle','Watching');b.boredom=1e6;
    Object.assign(I,{x:.485,z:.036,heading:Math.PI/2,clearance:.35,chestLift:.9});r.reset();
    const spot=b.drinkSpot();assert.ok(b.goTo(spot[0],spot[1],'idle'));b.hurry=true;
    let i=0,curled=0;for(;i<45*60&&b.mode==='travel';i++){b.update(1/60);if(t.points.at(-1).distanceTo(t.anchor)<.6*full)curled+=1/60;}
    assert.ok(Math.hypot(I.x-spot[0],I.z-spot[1])<.04,'reaches the water');
    assert.ok(i/60<16,`seed ${seed}: took ${i/60} s`);assert.ok(curled<2.5,`seed ${seed}: tail curled for ${curled} s`);
  });
});

test('crossing open sand and turning round is one continuous movement, not a series of stalls',()=>withSeed(7919,()=>{
  const a=habitat(),b=a.brain as any,r=a.rig as any,I=r.inputs,audit=new Audit();
  b.chooseActivity=()=>b.setMode('idle','Watching');b.boredom=1e6;
  Object.assign(I,{x:.10,z:.35,heading:0,clearance:.12,chestLift:.45});r.reset();
  let moving=0,still=0;
  for(const [x,z] of [[.38,.30],[.12,.36],[.34,.33],[.16,.30]]){
    assert.ok(b.goTo(x,z,'idle'));b.hurry=true;let t=0;
    for(;t<25*60&&b.mode==='travel';t++){
      const px=I.x,pz=I.z;b.update(1/60);audit.sample(r,a.surface);
      if(b.leadT<=0){moving++;if(Math.hypot(I.x-px,I.z-pz)<.00008&&Math.abs(r.motion.turnRate)<.05)still++;}
    }
    assert.ok(Math.hypot(I.x-x,I.z-z)<.04,`reached ${x},${z}`);
  }
  // Before the rebuilt gait this share was .32-.38.
  assert.ok(still/moving<.2,`stood still for ${still/moving} of the journey`);
  assert.ok(audit.maxSlide<.0001&&audit.maxLimbError<.00015);
}));

test('a stance beside the rock foot sidles into the clear line instead of turning to the glass',()=>withSeed(7,()=>{
  const a=habitat(),b=a.brain as any,r=a.rig as any,I=r.inputs;b.chooseActivity=()=>b.setMode('idle','Watching');b.boredom=1e6;
  Object.assign(I,{x:-.05,z:.33,heading:0,clearance:.35,chestLift:.9});r.reset();
  for(let i=0;i<30;i++)r.update(1/60);
  assert.ok(b.goTo(.36,.32,'idle'));b.hurry=true;let widest=0,t=0;
  for(;t<40*60&&b.mode==='travel';t++){b.update(1/60);widest=Math.max(widest,Math.abs(wrap(I.heading)));}
  // The former route wheeled 1.96 rad away from its line and took 32 s.
  assert.ok(Math.hypot(I.x-.36,I.z-.32)<.04&&t<15*60,`arrives in ${t/60} s`);
  assert.ok(widest<.6,`never faces the pane: ${widest}`);
}));

test('breathing follows body temperature, holds between breaths and deepens after exertion',()=>{
  const breath=new Breathing(),random=seeded(5);
  assert.ok(breath.rate(25)>6&&breath.rate(25)<8&&breath.rate(35)>12&&breath.rate(35)<13.5,'measured resting rates');
  const run=(seconds:number,celsius:number,speed:number)=>{let held=0,breaths=0,low=1,was=false;
    for(let i=0;i<seconds*60;i++){breath.update(1/60,celsius,speed,0,random);const full=breath.air>.999;if(full)held++;if(was&&!full)breaths++;was=full;low=Math.min(low,breath.air);assert.ok(breath.air>=0&&breath.air<=1&&breath.throat>=0&&breath.throat<=1);}
    return {held:held/seconds/60,rate:breaths/seconds*60,low};};
  const rest=run(240,30,0);
  assert.ok(rest.held>.5,'a resting lizard is mostly motionless between breaths');
  assert.ok(rest.rate>6.5&&rest.rate<11.5,`resting rate ${rest.rate}`);
  run(20,33,.3);const winded=run(20,33,0),calm=(run(120,33,0),run(120,33,0));
  assert.ok(winded.rate>calm.rate*1.2,`${winded.rate} then ${calm.rate}`);
});

test('the eyes look about independently while the head is still',()=>withSeed(11,()=>{
  const r=new LizardRig(model(),flat) as any,I=r.inputs;
  Object.assign(I,{clearance:.3,chestLift:.6});r.reset();let one=0,both=0;
  let before=r.eyeGoals.map((g:THREE.Vector2)=>g.clone());
  for(let i=0;i<120*60;i++){r.update(1/60);const moved=r.eyeGoals.map((g:THREE.Vector2,k:number)=>g.distanceTo(before[k])>1e-9);
    if(moved[0]!==moved[1])one++;else if(moved[0])both++;before=r.eyeGoals.map((g:THREE.Vector2)=>g.clone());}
  assert.ok(one>3&&both>3,`${one} one-eyed and ${both} paired eye movements in two minutes`);
}));
