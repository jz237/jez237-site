import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {Cricket} from '../lib/Insects';
import {Dish} from '../lib/Dish';
import {FOOD_DISH} from '../lib/FoodTray';
import {groundHeight} from '../lib/Ground';
import {habitat,Audit,SkinAudit} from './locomotion-fixture';
import {hide,ledge} from './places';

function cricket(x:number,y:number,z:number,resting=true){
  const g=new THREE.SphereGeometry(.001,4,2),m=new THREE.MeshBasicMaterial();
  const c=new Cricket(new THREE.Vector3(x,y,z),{body:g,wing:g,eye:g,seg:g,femur:g,spines:g,antenna:g,cercus:g,ovipositor:g,mats:{body:m,femur:m,wing:m,eye:m,leg:m,dark:m}});
  c.airborne=!resting;
  // The choice between crickets is at issue here, not whether one escapes.
  if(resting)c.startle=()=>{};
  return c;
}
/** The dragon on open sand, warm and hungry, and crickets that all can be seen. */
function hunter(seed:number,x=.02,z=.34,heading=0){
  const random=Math.random;let s=seed;
  Math.random=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
  const a=habitat(),b=a.brain as any,r=a.rig as any,I=r.inputs,all:Cricket[]=[];
  Object.assign(I,{x,z,heading,clearance:.95,chestLift:.15});r.reset();b.bodyTemp=b.envTemp=.6;b.boredom=1e6;
  for(let i=0;i<60;i++)r.update(1/60);
  b.insects={available:()=>all.filter(c=>!c.caught&&!c.eaten),nearest:()=>null};
  const on=(px:number,pz:number,resting=true)=>{const c=cricket(px,a.surface.heightAt(px,pz),pz,resting);all.push(c);return c;};
  const ahead=(far:number,side=0)=>on(r.mouth.x+Math.cos(I.heading)*far+Math.sin(I.heading)*side,r.mouth.z-Math.sin(I.heading)*far+Math.cos(I.heading)*side);
  return {...a,b,r,I,all,on,ahead,done:()=>{Math.random=random;}};
}

test('a cricket landing in front of the mouth is taken in the middle of a chase',()=>{
  for(const seed of [3,14,59]){
    const h=hunter(seed),{b,r,I}=h;
    try{
      const far=h.on(.45,.31);b.startHunt(far);
      for(let i=0;i<150&&!(b.huntPhase==='approach'&&r.motion.speed>.1);i++)b.update(1/60);
      assert.equal(b.prey,far);assert.ok(r.motion.speed>.1,'the chase is under way');
      const near=h.ahead(.03,.006);let changed=-1,seconds=0;
      for(let i=0;i<240&&!near.caught;i++){b.update(1/60);seconds=(i+1)/60;if(changed<0&&b.prey===near)changed=seconds;}
      assert.ok(changed>=0&&changed<.25,`notices at once (${changed} s)`);
      assert.ok(near.caught&&!far.caught&&seconds<3,`takes the near one at once (${seconds} s)`);
    }finally{h.done();}
  }
});

test('an easier cricket wins the chase over without a stop, the gaze going first',()=>{
  for(const [side,seed] of [[-.05,5],[.03,8]]){
    const h=hunter(seed),{b,r,I}=h;
    try{
      const far=h.on(.50,.31);b.startHunt(far);
      for(let i=0;i<150&&!(b.huntPhase==='approach'&&r.motion.speed>.1);i++)b.update(1/60);
      const near=h.ahead(.15,side);let changed=-1,slowest=9,turn=0,head=0;const heading=I.heading,yaw=r.headYaw;
      for(let i=0;i<90&&b.huntPhase==='approach';i++){
        b.update(1/60);
        if(b.prey!==near)continue;
        if(changed<0)changed=i/60;
        const since=i/60-changed;
        if(since<.5)slowest=Math.min(slowest,r.motionSpeed);
        if(!turn&&Math.abs(I.heading-heading)>.03)turn=since;
        if(!head&&Math.abs(r.headYaw-yaw)>.06)head=since;
      }
      assert.ok(changed>=0&&changed<.4,'changes over');
      assert.ok(slowest>.05,`keeps moving (slowest ${slowest} m/s)`);
      assert.ok(!turn||head<=turn,`looks (${head} s) before it turns (${turn} s)`);
      for(let i=0;i<360&&!near.caught;i++)b.update(1/60);
      assert.ok(near.caught&&!far.caught);
    }finally{h.done();}
  }
});

test('it never wavers between two crickets that are much alike',()=>{
  const h=hunter(21),{b}=h;
  try{
    const pair=[h.on(.33,.29),h.on(.33,.38)];b.startHunt(pair[0]);let changes=0,last=b.prey;
    for(let i=0;i<900&&!pair.some(c=>c.caught);i++){
      // Both fidget about a centimetre, in and out of step.
      pair.forEach((c,k)=>{c.pos.x=.33+.008*Math.sin(i/17+k*2);c.pos.z=(k?.38:.29)+.008*Math.cos(i/23+k);});
      b.update(1/60);if(b.prey&&b.prey!==last){changes++;last=b.prey;}
    }
    assert.ok(pair.some(c=>c.caught),'catches one of them');assert.ok(changes<=1,`changed its mind ${changes} times`);
  }finally{h.done();}
});

test('crickets behind stone, in the air or above a climb do not call off a good chase',()=>{
  // Before the hide with one behind it, close by as the crow flies, and below the ledge with one up on the stone.
  for(const near of ['hide','ledge'] as const){
    const h=hunter(33,...near==='hide'?hide(-.375,.30):ledge(.56,.30)),{b,r,surface}=h;
    try{
      const good=h.on(...near==='hide'?hide(-.075,.31):ledge(.86,.31));b.startHunt(good);for(let i=0;i<50;i++)b.update(1/60);
      const out=h.on(...near==='hide'?hide(.02,-.26):ledge(.36,.17));
      if(near==='hide')assert.ok(!surface.visibleFrom(r.snout,out.pos.clone().add(new THREE.Vector3(0,.006,0))));
      else assert.ok(Math.abs(out.pos.y-surface.heightAt(r.inputs.x,r.inputs.z))>.03,'up on the stone');
      const flying=h.ahead(.05,0);flying.airborne=true;flying.pos.y+=.09;
      for(let i=0;i<20;i++){b.update(1/60);assert.equal(b.prey,good);}
      assert.equal(b.ignorePrey.get(flying),undefined,'one in the air is judged again when it is down');
      // Down again, right in front of it, it is worth taking.
      flying.airborne=false;flying.pos.copy(r.mouth);flying.pos.x+=Math.cos(r.inputs.heading)*.03;flying.pos.z-=Math.sin(r.inputs.heading)*.03;
      flying.pos.y=surface.heightAt(flying.pos.x,flying.pos.z);
      for(let i=0;i<15;i++)b.update(1/60);
      assert.equal(b.prey,flying);
    }finally{h.done();}
  }
});

test('with one in its mouth, or being struck at, it leaves the others alone',()=>{
  const h=hunter(4),{b}=h;
  try{
    const first=h.ahead(.03);b.startHunt(first);
    let struck=false;
    for(let i=0;i<240&&!first.caught;i++){
      b.update(1/60);
      if(b.huntPhase==='strike'&&!struck){struck=true;h.ahead(.02,.01);}
      assert.equal(b.prey,first);
    }
    assert.ok(struck&&first.caught);
    for(let i=0;i<300&&!first.eaten;i++){b.update(1/60);assert.equal(b.prey,first);}
  }finally{h.done();}
});

test('a cricket under its nose is snapped up on a journey, even by a full and distracted animal',()=>{
  const h=hunter(12),{b,r}=h;
  try{
    b.needs.satiety=.95;b.needs.fatigue=.2;assert.ok(b.goTo(.45,.31,'idle'));b.boredom=1e6;
    for(let i=0;i<120&&r.motion.speed<.08;i++)b.update(1/60);
    const aside=h.on(.30,.40);
    for(let i=0;i<15;i++)b.update(1/60);
    assert.equal(b.mode,'travel','one farther off does not interest it');
    aside.eaten=true;const near=h.ahead(.03,.005);
    for(let i=0;i<180&&!near.caught;i++)b.update(1/60);
    assert.ok(near.caught);
  }finally{h.done();}
});

function served(seed:number,x?:number,z?:number,heading=Math.PI){
  const random=Math.random;let s=seed;
  Math.random=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
  const a=habitat(),b=a.brain as any,r=a.rig as any,I=r.inputs,dish=new Dish({heightAt:groundHeight},FOOD_DISH.x,FOOD_DISH.z);
  b.dish=dish;b.bodyTemp=b.envTemp=.6;b.boredom=1e6;
  if(x!==undefined){Object.assign(I,{x,z,heading,clearance:.35,chestLift:.9});r.reset();}
  b.setMode('idle','Watching');
  for(let i=0;i<30;i++)b.update(1/60);
  return {...a,b,r,I,dish,done:()=>{Math.random=random;}};
}

test('its mouth reaches the leaves in the dish, takes them along and swallows them',{timeout:120000},t=>{
  const h=served(5),{b,r,I,dish,surface}=h;
  try{
    const spot=b.grazeSpot();Object.assign(I,{x:spot[0],z:spot[1],heading:spot[2],clearance:.35,chestLift:.9});r.reset();
    const hanging=()=>dish.group.children.filter(o=>o.name==='mouthful');
    const audit=new Audit(),skin=new SkinAudit(h.lizard,true);
    let meals=0,mouthfuls=0,frame=0,lowest=9,nearestPaw=9,reach=0,longest=0,wait=0;
    while(dish.remaining&&meals<9){
      const left=dish.remaining;b.needs.greens=1;b.after='graze';b.arrive();meals++;
      for(let i=0;i<80*60&&b.mode==='graze';i++){
        const had=dish.inJaws,before=(dish as any).pieces.filter((p:any)=>p.mesh.visible);
        b.update(1/60);audit.sample(r,surface);if(++frame%12===0)skin.sample(r,surface,frame);
        lowest=Math.min(lowest,r.mouth.y-dish.centre.y);wait+=1/60;
        if(!had&&dish.inJaws){
          mouthfuls++;longest=Math.max(longest,wait);wait=0;
          const taken=before.filter((p:any)=>!p.mesh.visible);
          assert.ok(taken.length>0&&taken.length<4);
          // (measured where the mouth has got to one tick later)
          reach=Math.max(reach,...taken.map((p:any)=>dish.distance(p,r.mouth)));
        }
        for(const leaf of hanging())assert.ok(leaf.position.distanceTo(r.mouth)<.012,'the mouthful goes with the jaws');
        for(const l of r.legs){
          const dx=l.planted.x-dish.centre.x,dz=l.planted.z-dish.centre.z;
          if(!l.swing)nearestPaw=Math.min(nearestPaw,Math.hypot(dx,dz)/dish.rim(dx,dz));
        }
      }
      assert.notEqual(b.mode,'graze','a meal comes to an end');assert.ok(dish.remaining<left,'the heap goes down');
    }
    t.diagnostic(JSON.stringify({meals,mouthfuls,lowest,nearestPaw,reach,longest,skin:skin.maxPenetration,head:audit.maxHeadJump}));
    assert.equal(dish.remaining,0,'every piece can be got at');
    assert.ok(mouthfuls>=dish.capacity/3&&meals>=3,'several bites to a meal, several meals to a dish');
    assert.ok(reach<.006,`the mouth itself touches what it takes (${reach} m)`);
    assert.ok(lowest<dish.foodHeight-.004,'the head goes down inside the rim');
    assert.ok(longest<12,`no long fumbling between bites (${longest} s)`);
    assert.ok(nearestPaw>1.05,`the paws stand outside the dish (${nearestPaw} of the way to the rim)`);
    assert.ok(audit.maxSlide<.0001&&audit.maxFloat<.0005&&audit.maxPenetration<.0005&&audit.maxLimbError<.00015);
    assert.ok(audit.maxHeadJump<.012&&skin.maxPenetration<.003,'a smooth dip of the head, clear of the stone');
    for(let i=0;i<120;i++)b.update(1/60);
    assert.equal(hanging().length,0,'nothing is left hanging from its mouth');
    dish.refill();assert.equal(dish.remaining,dish.capacity);
    assert.ok((dish as any).pieces.every((p:any)=>p.at.equals(p.home)&&p.mesh.visible));
  }finally{h.done();}
});

test('fresh greens are noticed at once, walked to and eaten',{timeout:120000},t=>{
  for(const [x,z,heading] of [[.10,.31,Math.PI],[.30,.31,0]]){
    const h=served(7,x,z,heading),{b}=h;
    try{
      b.holdFor=60;b.needs.greens=0;
      assert.equal(b.serveGreens(),'coming');let notice=0,leave=0,bite=0;
      for(let i=1;i<75*60&&!bite;i++){
        b.update(1/60);
        if(!notice&&b.status==='Noticing the fresh greens')notice=i/60;
        if(!leave&&b.mode==='travel'){assert.equal(b.after,'graze');leave=i/60;}
        if(h.dish.inJaws)bite=i/60;
      }
      t.diagnostic(JSON.stringify({x,heading,notice,leave,bite}));
      assert.ok(notice&&notice<1,'looks up');assert.ok(leave&&leave<4,'and sets off within a few seconds');
      assert.ok(bite,'and eats');assert.ok(b.needs.greens<.9);
    }finally{h.done();}
  }
});

test('pressing for greens again and again does not stop the dragon on its way to them',()=>{
  const h=served(7,.10,.31,Math.PI),{b}=h;
  try{
    b.holdFor=60;b.needs.greens=0;let notices=0,before='',bite=0;
    for(let i=0;i<50*60&&!bite;i++){
      if(i%90===0)b.serveGreens();
      b.update(1/60);
      if(b.status!==before&&b.status==='Noticing the fresh greens')notices++;
      before=b.status;if(h.dish.inJaws)bite=i/60;
    }
    assert.equal(notices,1,'looks up once');assert.ok(bite,'arrives and eats');
  }finally{h.done();}
});

test('a trip to bed is called off for greens once the day is back',()=>{
  const h=served(5,.10,.31),{b}=h;
  try{
    b.night=true;b.restInHide();for(let i=0;i<60;i++)b.update(1/60);
    assert.equal(b.after,'sleep');b.night=false;
    assert.equal(b.serveGreens(),'coming');
    let left=0;for(let i=1;i<8*60&&!left;i++){b.update(1/60);assert.notEqual(b.mode,'sleep');if(b.mode==='travel'&&b.after==='graze')left=i/60;}
    assert.ok(left,'turns round for the dish');
  }finally{h.done();}
});

test('greens wait while it sleeps, is really cold or has a cricket in its mouth, and are not forgotten',()=>{
  const h=served(9,.10,.31),{b,I}=h;
  try{
    b.setMode('sleep','Asleep');assert.equal(b.serveGreens(),'asleep');assert.equal(b.meal,null);assert.ok(b.needs.wantsGreens,'it wakes up hungry');
    b.setMode('idle','Watching');b.holdFor=60;b.needs.greens=0;b.bodyTemp=.2;b.envTemp=.2;
    assert.equal(b.serveGreens(),'cold');
    for(let i=0;i<180;i++)b.update(1/60);
    assert.notEqual(b.after==='graze'&&b.mode==='travel',true,'it warms up first');
    b.bodyTemp=b.envTemp=.6;b.meal=null;
    const c=cricket(I.x,0,I.z);c.caught=true;Object.assign(b,{prey:c,huntPhase:'chew',bites:12});b.setMode('hunt','Eating');
    assert.equal(b.serveGreens(),'busy');
    while(!c.eaten){b.update(1/60);assert.equal(b.mode,'hunt');}
    let left=0;for(let i=1;i<8*60&&!left;i++){b.update(1/60);if(b.mode==='travel'&&b.after==='graze')left=i/60;}
    assert.ok(left&&left<5,`goes as soon as it has swallowed (${left} s)`);
    // An easy catch on the way is worth a stop, but the meal is still on.
    for(let i=0;i<60;i++)b.update(1/60);
    const near=cricket(h.rig.mouth.x+Math.cos(I.heading)*.03,h.rig.mouth.y,h.rig.mouth.z-Math.sin(I.heading)*.03);near.pos.y=h.surface.heightAt(near.pos.x,near.pos.z);
    b.insects={available:()=>near.caught||near.eaten?[]:[near],nearest:()=>null};
    for(let i=0;i<30*60&&!near.eaten;i++)b.update(1/60);
    assert.ok(near.eaten,'takes the cricket');
    let again=false;for(let i=0;i<6*60&&!again;i++){b.update(1/60);again=b.mode==='travel'&&b.after==='graze';}
    assert.ok(again,'and goes on to the greens');
  }finally{h.done();}
});

test('left to itself it goes for greens when its appetite is back',{timeout:120000},()=>{
  const h=served(17,.10,.31),{b}=h;
  try{
    b.needs.greens=.97;b.boredom=1e6;let bites=0,had=false;
    for(let i=0;i<150*60&&bites<3;i++){b.update(1/60);if(h.dish.inJaws&&!had)bites++;had=h.dish.inJaws;}
    assert.equal(bites,3);
  }finally{h.done();}
});
