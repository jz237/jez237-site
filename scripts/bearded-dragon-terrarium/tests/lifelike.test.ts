import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {Breathing} from '../lib/Breathing';
import {LizardRig} from '../lib/LizardRig';
import {TailDynamics} from '../lib/TailDynamics';
import {habitat,model,Audit} from './locomotion-fixture';
import {at,hide,ledge,sand} from './places';
import {FRONT,HIDE,LEDGE} from '../lib/Layout';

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
  for(const [x,z] of [hide(-.225,.25),hide(.01,.03),sand(0,.095)]){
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
  Object.assign(I,{...at(hide(-.225,.27)),heading:0,clearance:.35,chestLift:.9});r.reset();
  for(const visit of [0,1]){
    assert.ok(b.goTo(...hide(-.015,-.04),'idle'));b.hurry=visit===0;
    let reach=1,aside=0,i=0;
    for(;i<45*60&&b.mode==='travel';i++){b.update(1/60);if(I.z<HIDE.z+.2&&I.x>HIDE.x-.075){const s=shape();reach=Math.min(reach,s.reach);aside=Math.max(aside,s.aside);}}
    assert.ok(Math.abs(I.x-HIDE.x-.01)<.03&&I.z<HIDE.z+.06,`visit ${visit} settles inside (${I.x}, ${I.z})`);
    for(let k=0;k<20*60;k++){b.update(1/60);const s=shape();reach=Math.min(reach,s.reach);aside=Math.max(aside,s.aside);}
    // Backed in, the tail was pulled round the doorpost: .38 of its length and 2.4 rad aside.
    assert.ok(reach>.7,`visit ${visit}: bunched up to ${reach} of its length`);
    assert.ok(aside<.9,`visit ${visit}: folded ${aside} rad aside`);
    assert.ok(r.snout.z>HIDE.z-.125,'the nose stays clear of the back wall');
    assert.ok(b.goTo(...hide(-.225,.27),'idle'));b.hurry=true;reach=1;let curled=0;
    for(i=0;i<45*60&&b.mode==='travel';i++){b.update(1/60);const s=shape().reach;reach=Math.min(reach,s);if(s<.75)curled+=1/60;}
    assert.ok(Math.hypot(I.x-HIDE.x+.225,I.z-HIDE.z-.27)<.06,'leaves again');
    // Drawn aside before the turn, it no longer sweeps round in a curl along the glass.
    assert.ok(reach>.62&&curled<.4,`visit ${visit}: curled to ${reach} of its length, ${curled} s, on the way out`);
  }
}));

test('from the hide to the drinking spot right behind it, it backs clear and comes about without dithering',()=>{
  for(const seed of [7919,11,222])withSeed(seed,()=>{
    const a=habitat(),b=a.brain as any,r=a.rig as any,I=r.inputs,t=r.tailDynamics,full=t.lengths.reduce((s:number,v:number)=>s+v,0);
    b.chooseActivity=()=>b.setMode('idle','Watching');b.boredom=1e6;
    Object.assign(I,{...at(hide(.01,.036)),heading:Math.PI/2,clearance:.35,chestLift:.9});r.reset();
    const spot=b.drinkSpot();assert.ok(b.goTo(spot[0],spot[1],'idle'));b.hurry=true;
    let i=0,curled=0,sharp=0;for(;i<45*60&&b.mode==='travel';i++){b.update(1/60);if(sharpest(t)>.8)sharp+=1/60;if(t.points.at(-1).distanceTo(t.anchor)<.75*full)curled+=1/60;}
    assert.ok(Math.hypot(I.x-spot[0],I.z-spot[1])<.04,'reaches the water');
    assert.ok(i/60<16,`seed ${seed}: took ${i/60} s`);assert.ok(curled<.4,`seed ${seed}: tail curled for ${curled} s`);
    // Passes over the rim of the dish, and is not jammed into the corner behind it.
    assert.ok(sharp<.8,`seed ${seed}: tail sharply bent for ${sharp} s`);
  });
});

/** The sharpest bend between neighbouring pieces of the tail (rad). */
const sharpest=(t:any)=>{
  const line=[t.anchor,...t.points] as THREE.Vector3[];let most=0;
  for(let k=1;k<line.length-1;k++)most=Math.max(most,line[k].clone().sub(line[k-1]).angleTo(line[k+1].clone().sub(line[k])));
  return most;
};

test('leaving the hide, the tail lies behind the turn instead of curling up along the front glass',()=>{
  for(const [x,z] of [sand(0,.095),sand(-.1,.12),sand(.36,.15),sand(.40,.09)])withSeed(11,()=>{
    const a=habitat(),b=a.brain as any,r=a.rig as any,I=r.inputs,t=r.tailDynamics,full=r.tailLength;
    b.chooseActivity=()=>b.setMode('idle','Watching');b.boredom=1e6;
    Object.assign(I,{...at(hide(.01,.036)),heading:Math.PI/2,clearance:.35,chestLift:.9});r.reset();
    assert.ok(b.goTo(x,z,'idle'));b.hurry=true;
    let reach=1,folded=0,top=0;
    for(let i=0;i<45*60&&b.mode==='travel';i++){
      b.update(1/60);const tip=t.points.at(-1);reach=Math.min(reach,tip.distanceTo(t.anchor)/full);top=Math.max(top,tip.y);
      // (Trailing straight behind a turn on open sand is not a fold.)
      if(Math.abs(wrap(yaw(tip,t.anchor)-I.heading-Math.PI))>1.2&&tip.distanceTo(t.anchor)<.75*full)folded+=1/60;
    }
    assert.ok(Math.hypot(I.x-x,I.z-z)<.06,`reaches ${x},${z}`);
    // It used to double up to .5 of its length and trail 3 to 6 s folded to one side.
    assert.ok(reach>.62,`to ${x},${z}: curled to ${reach} of its length`);
    assert.ok(folded<.6,`to ${x},${z}: folded aside for ${folded} s`);
    assert.ok(top<.23,`to ${x},${z}: tail held ${top} m up`);
  });
});

test('coming about beside the front glass, the tail is lifted over and laid down again',()=>{
  for(const gap of [.15,.12,.095])for(const side of [0,1])withSeed(7919,()=>{const z=FRONT-gap;
    const a=habitat(),b=a.brain as any,r=a.rig as any,I=r.inputs,t=r.tailDynamics,full=r.tailLength,name=`${gap} m from the glass, ${side?'right':'left'}ward`;
    b.chooseActivity=()=>b.setMode('idle','Watching');b.boredom=1e6;
    Object.assign(I,{x:.22,z,heading:side?Math.PI:0,clearance:.35,chestLift:.9});r.reset();for(let i=0;i<20;i++)b.update(1/60);
    assert.ok(b.goTo(side?.42:.03,z,'idle'));b.hurry=true;
    let curled=0,jump=0,high=0,i=0;const last=t.points.map((p:THREE.Vector3)=>p.clone());
    const tick=()=>{b.update(1/60);if(t.points.at(-1).distanceTo(t.anchor)<.6*full)curled+=1/60;t.points.forEach((p:THREE.Vector3,k:number)=>{jump=Math.max(jump,p.distanceTo(last[k]));last[k].copy(p);});};
    for(;i<30*60&&b.mode==='travel';i++){tick();if(t.points.at(-1).y>t.anchor.y+.12)high+=1/60;}
    // Hard against the glass it first walks on to where there is room to turn.
    if(gap<.15)assert.ok(i/60<(gap<.11?9:7),`${name}: took ${i/60} s`);
    assert.ok(high<1.3,`${name}: tail up in the air for ${high} s`);
    assert.ok(Math.hypot(I.x-(side?.42:.03),I.z-z)<.06,`${name}: arrives`);
    assert.ok(curled<.15,`${name}: doubled up for ${curled} s`);assert.ok(jump<.018,`${name}: moves ${jump} m in one tick`);
    for(i=0;i<4*60;i++)tick();
    assert.ok(!I.tailSteer,`${name}: the tail is let go`);
    assert.ok(t.points.at(-1).y<.12,`${name}: the tail comes down again (${t.points.at(-1).y})`);
  });
});

test('it does not stop to look about halfway through bringing its tail round',()=>withSeed(7919,()=>{
  const a=habitat(),b=a.brain as any,r=a.rig as any,I=r.inputs;
  b.chooseActivity=()=>b.setMode('idle','Watching');b.boredom=1e6;
  Object.assign(I,{...at(sand(.22,.12)),heading:0,clearance:.35,chestLift:.9});r.reset();for(let i=0;i<20;i++)b.update(1/60);
  // (This is the turn with the tail to the glass, not the one it prefers where there is room.)
  b.makeRoom=()=>{};b.cleanAbout=()=>null;
  assert.ok(b.goTo(...sand(.03,.12),'idle'));b.hurry=false;b.leadT=0;
  let crossing=0,paused=0;
  for(let i=0;i<30*60&&b.mode==='travel';i++){
    if(b.tailCrossing){b.burstLeft=-1;crossing++;}
    b.update(1/60);if(b.tailCrossing&&b.pauseT>0)paused++;
  }
  assert.ok(crossing>30,'the tail does have to come round');assert.equal(paused,0);
}));

test('once the tail is on its way over it goes over, whatever the feet or the next thought do',()=>{
  // Steps turn the body in jerks, prey moves, plans change: none may drop the tail halfway or lift it twice.
  for(const upset of ['stutter','stop'])for(const side of [0,1])withSeed(7919,()=>{
    // Where there is room the head goes round by the glass and no flick is needed; this is the turn without it.
    const a=habitat(),b=a.brain as any,r=a.rig as any,I=r.inputs,t=r.tailDynamics;b.makeRoom=()=>{};b.cleanAbout=()=>null;
    b.chooseActivity=()=>b.setMode('idle','Watching');b.boredom=1e6;
    Object.assign(I,{...at(sand(.22,.12)),heading:side?Math.PI:0,clearance:.35,chestLift:.9});r.reset();for(let i=0;i<20;i++)b.update(1/60);
    assert.ok(b.goTo(...sand(side?.42:.03,.12),'idle'));b.hurry=true;
    let lifts=0,up=false,began=0,reach=1;const start=Math.sign(t.points.at(-1).x-t.anchor.x);
    for(let i=0;i<20*60&&b.mode==='travel'&&(!began||i<began+90);i++){
      if(began&&upset==='stutter')b.turned=Math.floor(i/8)%2?0:b.turned; // the feet hold the body back again and again
      if(began&&upset==='stop'&&b.flick?.across)b.path=[],b.goal=null,b.setMode('idle','Watching');
      b.update(1/60);const now=I.tailLift>.3;if(now&&!up){lifts++;began||=i;}up=now;
      if(began)reach=Math.min(reach,t.points.at(-1).distanceTo(t.anchor)/r.tailLength);
    }
    for(let i=0;i<60;i++){b.update(1/60);const now=I.tailLift>.3;if(now&&!up)lifts++;up=now;reach=Math.min(reach,t.points.at(-1).distanceTo(t.anchor)/r.tailLength);}
    const name=`${upset}, ${side?'right':'left'}ward`;
    assert.equal(lifts,1,`${name}: lifted ${lifts} times`);
    assert.equal(Math.sign(t.points.at(-1).x-t.anchor.x),-start,`${name}: the tail ends up on the other side`);
    assert.ok(reach>.4,`${name}: folded to ${reach}`);
  });
});

test('backing out after prey that runs to and fro, the tail stays on the side it chose',()=>withSeed(7919,()=>{
  const a=habitat(),b=a.brain as any,r=a.rig as any,I=r.inputs;
  b.chooseActivity=()=>b.setMode('idle','Watching');b.boredom=1e6;
  Object.assign(I,{...at(hide(.01,.036)),heading:Math.PI/2,clearance:.35,chestLift:.9});r.reset();for(let i=0;i<30;i++)b.update(1/60);
  // As if a pane stood close in front of the hide: nothing in the tank is near enough to make it choose.
  Object.defineProperty(b,'roomBehind',{get:()=>HIDE.z+.44-r.spinePoints()[5].z});
  assert.ok(b.goTo(...hide(-.115,.30),'idle'));b.hurry=true;const sides=new Set<number>();
  for(let i=0;i<20*60&&b.caveExit;i++){b.goal[0]=Math.floor(i/30)%2?HIDE.x-.115:HIDE.x+.145;b.update(1/60);if(b.caveExit&&I.tailSteer>.3)sides.add(Math.sign(I.tailAside));}
  assert.equal(sides.size,1);
}));

test('when it is really bound the other way, the tail gives up the side it had chosen',()=>{
  for(const [first,then] of [[hide(-.225,.27),hide(.145,.30)],[hide(.145,.30),hide(-.225,.27)]])withSeed(7919,()=>{
    const a=habitat(),b=a.brain as any,r=a.rig as any,I=r.inputs,t=r.tailDynamics;
    b.chooseActivity=()=>b.setMode('idle','Watching');b.boredom=1e6;
    Object.assign(I,{...at(hide(.01,.036)),heading:Math.PI/2,clearance:.35,chestLift:.9});r.reset();for(let i=0;i<30;i++)b.update(1/60);
    // It changes its mind while backing out of the hide.
    assert.ok(b.goTo(first[0],first[1],'idle'));b.hurry=true;for(let i=0;i<20*60&&I.z<HIDE.z+.17;i++)b.update(1/60);
    assert.ok(b.goTo(then[0],then[1],'idle'));b.hurry=true;
    let reach=1;for(let i=0;i<12*60;i++){b.update(1/60);reach=Math.min(reach,t.points.at(-1).distanceTo(t.anchor)/r.tailLength);}
    assert.ok(reach>.6,`bound for ${then}: folded to ${reach}`);
  });
  // Turned back in mid-flick beside the glass, before the hips are round.
  withSeed(7919,()=>{
    const a=habitat(),b=a.brain as any,r=a.rig as any,I=r.inputs,t=r.tailDynamics;
    b.chooseActivity=()=>b.setMode('idle','Watching');b.boredom=1e6;
    Object.assign(I,{...at(sand(.22,.11)),heading:0,clearance:.35,chestLift:.9});r.reset();for(let i=0;i<20;i++)b.update(1/60);
    b.makeRoom=()=>{};b.cleanAbout=()=>null;
    assert.ok(b.goTo(...sand(.03,.11),'idle'));b.hurry=true;
    for(let i=0;i<10*60&&!b.flick?.across;i++)b.update(1/60);assert.ok(b.flick?.across);
    assert.ok(b.goTo(...sand(.42,.11),'idle'));b.hurry=true;
    let reach=1;for(let i=0;i<6*60;i++){b.update(1/60);reach=Math.min(reach,t.points.at(-1).distanceTo(t.anchor)/r.tailLength);}
    assert.ok(reach>.6,`turned back: folded to ${reach}`);
  });
});

test('crossing open sand and turning round is one continuous movement, not a series of stalls',()=>withSeed(7919,()=>{
  const a=habitat(),b=a.brain as any,r=a.rig as any,I=r.inputs,audit=new Audit();
  b.chooseActivity=()=>b.setMode('idle','Watching');b.boredom=1e6;
  Object.assign(I,{...at(sand(.10,.10)),heading:0,clearance:.12,chestLift:.45});r.reset();
  let moving=0,still=0;
  for(const [x,z] of [sand(.38,.15),sand(.12,.09),sand(.34,.12),sand(.16,.15)]){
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
  Object.assign(I,{...at(ledge(.41,.33)),heading:0,clearance:.35,chestLift:.9});r.reset();
  for(let i=0;i<30;i++)r.update(1/60);
  assert.ok(b.goTo(...ledge(.82,.32),'idle'));b.hurry=true;let widest=0,t=0;
  for(;t<40*60&&b.mode==='travel';t++){b.update(1/60);widest=Math.max(widest,Math.abs(wrap(I.heading)));}
  // The former route wheeled 1.96 rad away from its line and took 32 s.
  assert.ok(Math.hypot(I.x-LEDGE.x-.82,I.z-LEDGE.z-.32)<.04&&t<15*60,`arrives in ${t/60} s`);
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
