// The walk itself: an even advance, beside edges and walls as well as on open ground.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {Glide} from '../lib/Gait';
import {LizardBrain} from '../lib/LizardBrain';
import {LizardRig} from '../lib/LizardRig';
import {Nav} from '../lib/Nav';
import {Surface} from '../lib/Surface';
import {habitat,model,Audit,SkinAudit} from './locomotion-fixture';
import {ledge} from './places';

const wrap=(a:number)=>Math.atan2(Math.sin(a),Math.cos(a));
const ground=(height:(x:number,z:number)=>number)=>({heightAt:height,normalAt:(_x:number,_z:number,out=new THREE.Vector3())=>out.set(0,1,0)});
const seeded=(seed:number)=>{const random=Math.random;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};return ()=>{Math.random=random;};};

test('the body never runs past the speed it is after when its footing changes',()=>{
  for(let ticks=1;ticks<12;ticks++){
    const g=new Glide(2);
    for(let i=0;i<ticks;i++)g.follow([.17,0],1.35,.05,1/60);
    for(let i=0;i<60;i++)assert.ok(g.follow([.17,0],.8,.10,1/60)[0]<.171,`${g.rate[0]} m/s after ${ticks} ticks`);
    const top=g.rate[0];
    for(let i=0;i<60;i++)assert.ok(g.follow([.05,0],.8,.10,1/60)[0]<=top+1e-9,'nor on in the old direction');
    assert.ok(Math.abs(g.rate[0]-.05)<.002,'and it gets there');
  }
});

test('it does not lean along or rear up against a wall, but does follow a step',()=>{
  const frame=(height:(x:number,z:number)=>number)=>{
    const rig=new LizardRig(model(),ground(height)) as any;
    Object.assign(rig.inputs,{x:0,z:0,heading:0,clearance:.95,chestLift:.15});rig.computeBodyFrame(0,true);
    return {pitch:Math.abs(rig.bodyPitch),roll:Math.abs(rig.bodyRoll)};
  };
  const level=frame(()=>0);
  for(const wall of [frame((x)=>x>.04?.08:0),frame((_x,z)=>z>.02?.08:0),frame((_x,z)=>z>.02?-.12:0)]){
    assert.ok(Math.abs(wall.pitch-level.pitch)<.02,`${wall.pitch}`);assert.ok(Math.abs(wall.roll-level.roll)<.02,`${wall.roll}`);
  }
  assert.ok(frame(x=>x>.04?.03:0).pitch>level.pitch+.1,'the nose does come up for a step');
  assert.ok(frame((_x,z)=>z*.2).roll>.1,'and it lies along a slope');
});

test('beside a drop it walks on, among stones it still places each foot',()=>{
  const shape=(height:(x:number,z:number)=>number)=>{
    return (new LizardRig(model(),ground(height)) as any).footingShape(0,0,0);
  };
  assert.deepEqual(shape(()=>0),{relief:0,slope:0,shelf:false});
  const edge=shape((x,z)=>x>.02&&z>.02?-.1:0);
  assert.ok(edge.shelf&&edge.relief<.009&&edge.slope<.01,JSON.stringify(edge));
  const stone=shape((x,z)=>x>.02&&z>.02?.04:0);
  assert.ok(!stone.shelf&&stone.relief>.009,JSON.stringify(stone));
});

test('its ways over the ledge keep off places where it could not turn round',()=>{
  const a=habitat(),nav=a.nav as any;
  const hard=(x:number,z:number)=>nav.awkwardness(x,z,a.surface.heightAt(x,z));
  assert.ok(hard(...ledge(.10,.12))<hard(...ledge(.02,.12)),'the rim is worse than the middle');
  for(const [from,to] of [[[.10,.12],[.40,.12]],[[.36,.20],[.06,.12]],[[.10,.12],[.71,.25]]] as const){
    const path=a.nav.path(...ledge(...from),...ledge(...to));assert.ok(path);
    for(const [x,z] of path!.slice(1,-1))assert.ok(hard(x,z)<.99,`${x},${z}`);
  }
});

/** The sand alone, without any furniture. */
function openSand(){
  const surface=new Surface(new THREE.Mesh(),[]),nav=new Nav(surface,[]),rig=new LizardRig(model(),surface);
  return {surface,nav,rig,brain:new LizardBrain(rig,nav,surface,{nearest:()=>null} as any)};
}

for(const [name,heading] of [['ahead',.2],['to its left',1.7],['to its right',-1.6]] as const)
  test(`over open sand it walks to a place ${name} without halting or backing`,()=>{
  const done=seeded(11);
  try{
    const a=openSand(),b=a.brain as any,r=a.rig,I=r.inputs,audit=new Audit();
    Object.assign(I,{x:-.15,z:.05,heading,clearance:.95,chestLift:.15});r.reset();
    for(let i=0;i<30;i++)r.update(1/60);
    b.boredom=1e6;assert.ok(b.goTo(.15,.05,'idle'));b.hurry=true;
    let stood=0,back=0,slow=0,moving=0,i=0;
    for(;i<900&&b.mode==='travel';i++){
      const x=I.x,z=I.z,h=I.heading;b.update(1/60);audit.sample(r,a.surface);
      const along=((I.x-x)*Math.cos(I.heading)-(I.z-z)*Math.sin(I.heading))*60,turn=Math.abs(wrap(I.heading-h))*60;
      if(along>.02||turn>.3)moving++;else if(moving>0&&b.mode==='travel'&&b.remaining()>.05)stood++;
      if(along<-.005)back++;if(i>30&&along<.02&&b.mode==='travel'&&b.remaining()>.05)slow++;
    }
    assert.equal(b.mode,'idle');assert.ok(Math.hypot(I.x-.15,I.z-.05)<.04,'it arrives');
    assert.equal(back,0,'it never backs up');assert.equal(stood,0,'nor stops on the way');
    assert.equal(slow,0,'and it advances while it turns');
    assert.ok(i<400,`without delay (${i/60} s)`);
    assert.ok(audit.maxSlide<.0001&&audit.maxJump<.004,'on planted feet');
  }finally{done();}
});

test('along the ledge it keeps going, with a trunk that rises and sinks gradually',{timeout:120000},t=>{
  const totals={asked:0,still:0,longest:0,seconds:0},jolts:number[]=[];
  const audit=new Audit();let depth=0;
  for(const seed of [3,8]){
    const done=seeded(seed);
    try{
      const a=habitat(),b=a.brain as any,r=a.rig as any,I=r.inputs,skin=new SkinAudit(a.lizard,true),mine=new Audit();let rise=0;
      for(let i=0;i<30;i++)r.update(1/60);
      for(const [x,z] of [ledge(.40,.14),ledge(.10,.12),ledge(.71,.25),b.baskSpot]){
        b.boredom=1e6;assert.ok(b.goTo(x,z,'idle'));b.hurry=true;let still=0,i=0;
        for(;i<60*60&&b.mode==='travel';i++){
          const old={x:I.x,z:I.z,h:I.heading,y:r.bodyY};
          b.update(1/60);mine.sample(r,a.surface);if(i%12===0)skin.sample(r,a.surface,i);
          const now=(r.bodyY-old.y)*60;jolts.push(Math.abs(now-rise));rise=now;
          if(Math.hypot(I.speed,I.lateralSpeed??0)<.01&&Math.abs(I.turnRate)<.1)continue;
          totals.asked++;
          if(Math.hypot(I.x-old.x,I.z-old.z)*60<.003&&Math.abs(wrap(I.heading-old.h))*60<.05){totals.still++;still++;totals.longest=Math.max(totals.longest,still/60);}else still=0;
        }
        assert.equal(b.mode,'idle','it arrives');totals.seconds+=i/60;
      }
      depth=Math.max(depth,skin.maxPenetration);
      for(const k of ['maxSlide','maxLimbError','maxJump'] as const)audit[k]=Math.max(audit[k],mine[k]);
    }finally{done();}
  }
  const jolt=jolts.sort((a,b)=>a-b)[Math.floor(jolts.length*.99)];
  t.diagnostic(JSON.stringify({...totals,jolt,share:totals.still/totals.asked,depth,slide:audit.maxSlide,jump:audit.maxJump}));
  assert.ok(totals.still/totals.asked<.10,`it stands still ${totals.still/totals.asked} of the time it means to move`);
  assert.ok(totals.longest<1.5,`nor for long (${totals.longest} s)`);
  assert.ok(totals.seconds<175,`and loses no time (${totals.seconds} s)`);
  assert.ok(jolt<.045,`its trunk rises and sinks gradually (${jolt} m/s in a tick)`);
  assert.ok(audit.maxSlide<.0001&&audit.maxLimbError<.00015&&audit.maxJump<.004,'on planted feet and limbs of their own length');
  assert.ok(depth<.003,`clear of the stone (${depth} m)`);
});
