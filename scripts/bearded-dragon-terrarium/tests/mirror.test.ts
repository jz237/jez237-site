import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {habitat,Audit,SkinAudit} from './locomotion-fixture';
import {hide,ledge,sand,type Place} from './places';
import {MirrorStand,PANE} from '../lib/MirrorStand';
import {bobAt,bobRun} from '../lib/Rival';

const VISITOR={x:0,z:3},DT=1/60;
/** The dragon at a place with nothing better to do; `random` is put back by done(). */
function start([x,z]:Place,heading:number,seed:number,trust=.5){
  const a=habitat(),b=a.brain as any,r=a.rig as any,I=r.inputs,random=Math.random;let s=seed;
  Math.random=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
  b.trust=trust;b.bodyTemp=b.envTemp=.6;b.needs.prey=0;b.setMode('idle','x');b.holdFor=30;I.x=x;I.z=z;I.heading=heading;r.reset();
  const audit=new Audit(),skin=new SkinAudit(a.lizard,true),stand=new MirrorStand(a.brain);let n=0;
  const step=(seconds:number,each?:()=>unknown)=>{for(let i=0;i<Math.round(seconds*60);i++){
    b.update(DT);stand.step();audit.sample(a.rig,a.surface);if(n++%9===0)skin.sample(a.rig,a.surface,n);if(each?.())return true;}return false;};
  step(.5);
  return {...a,b,r,I,audit,skin,stand,step,put(){const at=stand.choose(null,VISITOR);assert.ok(at&&stand.put(at),'there is room for it');return at!;},
    sound(){
      assert.ok(audit.maxSlide<.0001&&audit.maxFloat<.0005&&audit.maxPenetration<.0005,'planted soles keep real contact '+JSON.stringify(audit.report()));
      assert.ok(audit.maxJump<.01&&audit.maxHeadJump<.012&&audit.maxLimbError<.00015,'no body jumps or stretched limbs '+JSON.stringify(audit.report()));
      assert.ok(skin.maxPenetration<.003,'the body clears the mirror and all else '+JSON.stringify(skin.worst));
    },done(){Math.random=random;}};
}

test('a run of bobs starts quick, grows slower and shallower, and ends at rest',()=>{
  let s=7;const rnd=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
  for(let k=0;k<40;k++){
    const run=bobRun(k/40,rnd),all=run.reduce((t,b)=>t+b.time,0);
    assert.ok(run.length>=6&&run.length<=12&&all>2&&all<7);
    assert.ok(run.at(-1)!.time>run[0].time*1.4&&run.at(-1)!.height<Math.max(...run.map(b=>b.height))*.85);
    let last=0,fastest=0;
    for(let t=0;t<all;t+=DT){const y=bobAt(run,t)!;fastest=Math.max(fastest,Math.abs(y-last));last=y;}
    assert.ok(last<.06&&fastest<.25,`starts and ends low, never faster than the forelegs push (${fastest})`);
    assert.equal(bobAt(run,all+.01),null);
  }
});

test('it takes its image for another dragon, threatens it, and loses interest',()=>{
  for(const [seed,at,heading] of [[3,sand(.05,.29),-.3],[11,sand(-.25,.27),2.2]] as [number,Place,number][]){
    const a=start(at,heading,seed);
    try{
      a.put();const rival=a.b.rival,I=a.I;
      let noticed=0,t=0,bobs=0,was=0,high=0,low=9,near=9,black=0,flat=0,planted=true,neck=[9,0];
      const gone=a.step(150,()=>{
        t+=DT;rival.answer='threat';
        if(!noticed&&rival.phase!=='off')noticed=t;
        if(rival.phase==='bob'){
          if(I.bob>.3&&was<=.3)bobs++;
          const y=a.r.spinePoints()[1].y;neck=[Math.min(neck[0],y),Math.max(neck[1],y)];
          planted&&=!a.r.legs.some((l:any)=>l.swing);near=Math.min(near,Math.hypot(I.x-rival.glass.x,I.z-rival.glass.z));
          high=Math.max(high,I.bob);low=Math.min(low,I.bob);black=Math.max(black,I.beardDark);flat=Math.max(flat,I.flatten);
        }
        was=I.bob;return rival.bouts>0&&rival.phase==='off';
      });
      assert.ok(noticed>.3,`not at once (${noticed})`);assert.ok(gone,'it ends by itself');
      assert.ok(rival.bouts>=2&&rival.bouts<=4&&bobs>=10,`${rival.bouts} bouts, ${bobs} bobs`);
      assert.ok(planted,'the paws stay where they stand while it bobs');
      assert.ok(neck[1]-neck[0]>.007&&neck[1]-neck[0]<.03,`the forelegs lift the chest visibly (${neck[1]-neck[0]})`);
      assert.ok(near>.12&&near<.36,`near the glass (${near})`);assert.ok(black>.85&&flat>.6,'beard black, body flattened');
      // The black goes over several seconds, and the mirror is no news for a good while.
      const dark=I.beardDark;a.step(1.5);assert.ok(I.beardDark>dark*.4,'not at once');a.step(18);assert.ok(I.beardDark<.12&&I.display<.02,`${I.beardDark}`);
      assert.ok(!a.step(25,()=>rival.phase!=='off'),'has had enough of it');
      a.sound();
    }finally{a.done();}
  }
});

test('one that feels small crouches and waves one arm, the others planted',()=>{
  const a=start(sand(.05,.29),-.3,5,.05);
  try{
    a.put();const rival=a.b.rival;let waves=0,phase=0,still=true,lift=0,lowest=9,stroke=0;
    const over=a.step(140,()=>{
      rival.answer='yield';const d=a.r.digging;
      if(d?.kind==='wave'){
        if(d.stroke!==stroke){stroke=d.stroke;waves++;}
        phase=Math.max(phase,d.phase);lowest=Math.min(lowest,a.I.clearance);
        for(const l of a.r.legs)if(l!==a.r.dig?.leg)still&&=!l.swing;else lift=Math.max(lift,a.r.dig.foot.y-l.planted.y);
      }else stroke=0;
      return rival.bouts>0&&rival.phase==='off';
    });
    assert.ok(over&&waves>=2,`${waves} rounds`);assert.ok(still,'three paws carry it');assert.ok(lift>.025,`the hand comes up high (${lift})`);
    assert.ok(lowest<.3,'crouching');assert.ok(!a.r.digging&&a.I.beardDark<.1,'the arm is down again, the beard pale');
    a.sound();
  }finally{a.done();}
});

test('whenever it says that it waves, the hand goes up, also right after a turn',()=>{
  for(const [seed,x,heading] of [[1,.05,2.6],[2,.12,2.4],[4,0,-2.2],[9,.08,1.6]] as number[][]){
    const a=start(sand(x,.33),heading,seed,.05);
    try{
      a.put();const lifts:number[]=[];let was=false,idle=0,longest=0;
      a.step(110,()=>{
        const r=a.b.rival,d=a.r.digging?.kind==='wave'?a.r.dig:null;r.answer='yield';
        if(d&&!was)lifts.push(0);was=!!d;
        if(d)lifts[lifts.length-1]=Math.max(lifts.at(-1)!,d.foot.y-a.r.legs.find((l:any)=>l!==d.leg&&l.front).planted.y);
        idle=/^Waving/.test(a.b.status)&&!d?idle+DT:0;longest=Math.max(longest,idle);
        return r.bouts>0&&!d&&r.phase!=='cower';
      });
      assert.ok(lifts.length&&lifts.every(l=>l>.025),`${seed}: every start becomes a wave (${lifts.map(l=>(l*1000).toFixed(0))} mm)`);
      assert.ok(longest<.1,'the words come with the hand');assert.ok(!a.r.digging);a.step(1);a.sound();
    }finally{a.done();}
  }
});

test('taken out in the middle of a bout, nothing of it stays behind',()=>{
  const a=start(sand(.05,.29),-.3,3);
  try{
    const cost=a.nav.cost.slice(),at=a.put(),h=a.surface.heightAt(at.x,at.z);
    assert.ok(a.surface.heightAt(at.x-Math.sin(at.yaw)*.005,at.z-Math.cos(at.yaw)*.005)>at.y+PANE.h*.9,'it is solid while it stands');
    assert.ok(a.step(60,()=>{a.b.rival.answer='threat';return a.b.rival.phase==='bob'&&a.I.bob>.4&&a.I.beardDark>.4;}));
    a.stand.take();const dark=a.I.beardDark;a.step(1);
    assert.ok(a.I.beardDark>dark*.6&&a.b.mode==='display','it stares at the empty place, still dark');
    a.step(5);assert.notEqual(a.b.mode,'display');
    assert.ok(a.step(40,()=>!a.b.rival),'and is itself again');assert.equal(a.I.sideLean,0);
    assert.deepEqual(a.nav.cost,cost);assert.ok(a.surface.heightAt(at.x,at.z)<h);
    a.sound();
  }finally{a.done();}
});

test('what is more pressing comes first',()=>{
  const cases:[string,Place,number,(a:any)=>void][]=[
    ['asleep',sand(.1,.3),.4,a=>{a.b.night=true;a.b.setMode('sleep','Asleep');}],
    ['in the hide',hide(.01,.06),-1.57,()=>{}],
    ['on the ledge',ledge(.02,.12),-1.2,()=>{}],
    ['too cold',sand(-.1,.3),1,a=>{a.b.bodyTemp=a.b.envTemp=.1;}],
  ];
  for(const [name,at,heading,prepare] of cases){
    const a=start(at,heading,9);
    try{
      prepare(a);const spot=a.stand.choose(null,VISITOR);
      if(spot&&a.stand.put(spot)){
        // (From the ledge it comes down to look: see mirror-notice.test.ts.)
        const up=name==='on the ledge',busy=a.step(8,()=>!up&&a.b.mode==='display');
        assert.ok(!busy,`${name}: it lets the mirror be`);
        a.stand.take();a.step(up?40:2);assert.equal(a.b.rival,null);
      }
      a.sound();
    }finally{a.done();}
  }
});

test('frightened in the middle of a bout, it goes about that instead',()=>{
  const a=start(sand(.05,.29),-.3,3);
  try{
    a.put();assert.ok(a.step(60,()=>{a.b.rival.answer='threat';return a.b.rival.phase==='bob'&&a.I.bob>.3;}));
    a.b.startle(new THREE.Vector3(a.I.x+.1,.2,a.I.z+.3));a.step(.2);
    assert.notEqual(a.b.rival.phase,'bob');assert.ok(a.I.bob<.05);a.step(12);a.sound();
  }finally{a.done();}
});

test('it is stood only where there is room, and never on the dragon',()=>{
  const a=start(sand(.05,.29),-.3,3);
  try{
    let stood=0;
    for(let x=-.6;x<=.61;x+=.2)for(let z=-.3;z<=.51;z+=.2){
      const at=a.stand.choose({x,z},VISITOR);if(!at)continue;stood++;
      assert.ok(Math.hypot(at.x-x,at.z-z)<.23);
      for(const p of [a.r.snout,...a.r.spinePoints(),...a.r.pawPlaces,...Array.from({length:11},(_,i)=>a.r.tailPoint(i))]){
        const c=Math.cos(at.yaw),s=Math.sin(at.yaw),dx=p.x-at.x,dz=p.z-at.z;
        assert.ok(Math.abs(dx*c-dz*s)>PANE.w/2||Math.abs(dx*s+dz*c)>.03,'clear of the animal');
      }
      if(a.stand.bring({x,z},VISITOR)){assert.ok(a.nav.reachable(at.x+Math.sin(at.yaw)*.2,at.z+Math.cos(at.yaw)*.2));a.stand.take();a.b.rival=null;}
    }
    assert.ok(stood>=8,`${stood}`);
    // From behind, it is a board.
    const at=a.put();a.b.rival.glass={...at,yaw:at.yaw+Math.PI};assert.equal(a.b.rival.sees(a.b),null);
  }finally{a.done();}
});

test('something put across its way while it walks: it goes round, and a map that has not changed is not asked again',()=>{
  const a=start(sand(-.45,.3),0,5);
  try{
    let plans=0;const replan=a.b.replan.bind(a.b);a.b.replan=()=>{plans++;replan();};
    assert.ok(a.b.goTo(.45,.3,'idle'));a.step(2);assert.equal(plans,0);assert.equal(a.b.mode,'travel');
    const clear=()=>{let [x,z]=[a.I.x,a.I.z];return a.b.path.slice(a.b.pathI).every(([u,v]:number[])=>{const ok=a.nav.lineClear(x,z,u,v,Infinity);[x,z]=[u,v];return ok;});};
    assert.ok(clear());const at=a.stand.choose({x:.1,z:.3},VISITOR)!;assert.ok(a.stand.put(at));a.b.rival=null;
    assert.ok(!clear(),'it stands in the way');assert.ok(a.step(8,clear),'after a look at it, another way is found');assert.equal(plans,1);
    assert.ok(a.step(40,()=>a.b.mode!=='travel'));assert.ok(Math.hypot(a.I.x-.45,a.I.z-.3)<.08,`${a.I.x},${a.I.z}`);assert.ok(plans<4,`${plans} plans`);a.sound();
  }finally{a.done();}
});
