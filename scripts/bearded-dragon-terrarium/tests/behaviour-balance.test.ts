import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {Cricket} from '../lib/Insects';
import {Dish} from '../lib/Dish';
import {FOOD_DISH} from '../lib/FoodTray';
import {groundHeight} from '../lib/Ground';
import {habitat} from './locomotion-fixture';

/** A warm, hungry dragon on open sand, and crickets that sit where they are put. */
function dragon(seed:number,x=.02,z=.34,heading=0){
  const random=Math.random;let s=seed;
  Math.random=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
  const a=habitat(),b=a.brain as any,r=a.rig as any,I=r.inputs,all:Cricket[]=[];
  Object.assign(I,{x,z,heading,clearance:.95,chestLift:.15});r.reset();b.bodyTemp=b.envTemp=.6;
  for(let i=0;i<60;i++)r.update(1/60);
  b.insects={available:()=>all.filter(c=>!c.caught&&!c.eaten),nearest:()=>null};
  const on=(px:number,pz:number)=>{
    const c=new Cricket(new THREE.Vector3(px,a.surface.heightAt(px,pz),pz));
    c.airborne=false;c.startle=()=>{};all.push(c);return c;
  };
  /** `far` from the middle of the body, `angle` round from straight ahead. */
  const around=(far:number,angle:number)=>on(I.x+Math.cos(I.heading+angle)*far,I.z-Math.sin(I.heading+angle)*far);
  const dish=new Dish({heightAt:groundHeight},FOOD_DISH.x,FOOD_DISH.z);
  return {...a,b,r,I,all,on,around,dish,done:()=>{Math.random=random;}};
}

test('a cricket beneath its chin or beside its shoulder is taken without a long dance',t=>{
  const times:number[]=[];
  for(const far of [.06,.09,.12])for(const angle of [0,.7,-1.4,2.4]){
    const h=dragon(11+times.length),{b}=h;
    try{
      b.boredom=1e6;const c=h.around(far,angle);b.startHunt(c);let i=0;
      for(;i<20*60&&!c.caught;i++)b.update(1/60);
      assert.ok(c.caught,`takes the one ${far} m off at ${angle}`);times.push(+(i/60).toFixed(1));
    }finally{h.done();}
  }
  t.diagnostic(JSON.stringify(times));
  assert.ok(Math.max(...times)<5,`${times}`);
  assert.ok(times.slice().sort((a,b)=>a-b)[times.length>>1]<2.8,`${times}`);
});

test('prey it cannot get at is let go after one try from another side',()=>{
  const h=dragon(5),{b,I}=h;
  try{
    // It keeps behind the body however the dragon turns.
    const c=h.around(.12,Math.PI);b.startHunt(c);let i=0;
    for(;i<40*60&&b.mode==='hunt';i++){
      c.pos.x=I.x-Math.cos(I.heading)*.12;c.pos.z=I.z+Math.sin(I.heading)*.12;b.update(1/60);
    }
    assert.ok(!c.caught&&i/60<20,`gives up (${i/60} s)`);
    assert.equal(b.status,'Watching escaped prey');assert.ok(b.ignorePrey.has(c)&&!b.canHunt(c));
    const x=I.x,z=I.z;
    for(let k=0;k<150;k++){b.update(1/60);assert.notEqual(b.mode,'hunt','it does not start all over again');}
    assert.ok(Math.hypot(I.x-x,I.z-z)<.04,'it stands and looks after it');
  }finally{h.done();}
});

test('one that got away is tried again soon, but one that keeps escaping is left alone for longer',()=>{
  const h=dragon(5),{b}=h;
  try{
    const c=h.around(.3,0),waits:number[]=[];
    for(let k=0;k<3;k++){
      b.startHunt(c);b.leavePrey(c);waits.push(b.ignorePrey.get(c)-b.t);
      assert.equal(b.status,'Watching escaped prey');assert.ok(b.holdFor<=12,`stands ${b.holdFor} s`);assert.ok(!b.canHunt(c));
    }
    assert.ok(waits[0]<=8&&waits[1]>waits[0]&&waits[2]>=20,`${waits}`);
  }finally{h.done();}
});

test('crickets that hop about by turns do not send it to and fro',()=>{
  const h=dragon(9),{b}=h;
  try{
    b.boredom=1e6;const pair=[h.on(.42,.27),h.on(.42,.41)];b.startHunt(pair[0]);let changes=0,last=b.prey;
    for(let i=0;i<9*60;i++){
      // The one it is after goes up, then sits a little farther off than the other.
      if(i%90===0&&i)for(const c of pair){const own=c===b.prey;c.airborne=own;c.pos.x=b.rig.inputs.x+(own?.46:.36);}
      if(i%90===30)for(const c of pair)c.airborne=false;
      b.update(1/60);if(b.prey&&b.prey!==last){changes++;last=b.prey;}
      if(b.mode!=='hunt'||pair.some(c=>c.caught))break;
    }
    assert.ok(changes<=1,`changed its mind ${changes} times`);
  }finally{h.done();}
});

test('after a few crickets it loses interest for some minutes, but not in one at its mouth',()=>{
  const h=dragon(8),{b}=h;
  try{
    b.boredom=1e6;b.needs.satiety=.3;const far=h.around(.42,.1);
    assert.equal(b.bestPrey(b.temptation),far,'hungry, it would go for it');
    for(let i=0;i<3;i++)b.needs.catch();
    assert.ok(b.needs.wantsPrey,'there is still room in its stomach');
    assert.equal(b.bestPrey(b.temptation),null,'now it lets it be');
    const near=h.around(b.rig.reach*1.15,0);
    assert.equal(b.bestPrey(b.temptation),near);near.eaten=true;
    for(let i=0;i<2*60;i++)b.needs.update(1,0,true);
    assert.equal(b.bestPrey(b.temptation),null,'two minutes later still');
    for(let i=0;i<4*60;i++)b.needs.update(1,0,true);
    assert.equal(b.bestPrey(b.temptation),far,'and after six it hunts again');
  }finally{h.done();}
});

test('it drinks when thirsty and digs now and then with crickets about',()=>{
  const h=dragon(3),{b}=h;
  try{
    h.on(.45,.31);h.on(.30,.20);for(let i=0;i<3;i++)b.needs.catch();
    b.needs.greens=0;b.needs.thirst=.5;b.lastDig=b.t;b.setMode('idle','Watching');
    b.chooseActivity();assert.equal(b.mode,'travel');assert.equal(b.after,'drink');
    b.needs.thirst=0;b.lastDig=-1e4;let digs=0;
    for(let i=0;i<20;i++){b.path=[];b.setMode('idle','Watching');b.chooseActivity();if(b.after==='dig'&&b.mode==='travel')digs++;}
    assert.ok(digs>=4,`${digs} of 20`);
  }finally{h.done();}
});

test('a distant cricket is dropped for fresh greens, one at the mouth is not',()=>{
  for(const [far,drops] of [[.55,true],[.15,false]] as const){
    const h=dragon(6),{b}=h;
    try{
      b.dish=h.dish;b.needs.greens=0;const c=h.around(far,0);b.startHunt(c);
      for(let i=0;i<6;i++)b.update(1/60);
      assert.equal(b.mode,'hunt');b.serveGreens();
      assert.equal(b.mode==='hunt',!drops);
      let left=0;for(let i=1;i<20*60&&!left;i++){b.update(1/60);if(b.mode==='travel'&&b.after==='graze')left=i/60;}
      assert.ok(left&&left<(drops?4:16),`sets off for the dish (${left} s)`);assert.equal(c.caught,!drops);
    }finally{h.done();}
  }
});

test('called off beside the dish it comes back to it by a short way',()=>{
  const h=dragon(2),{b,I,nav}=h as any;
  try{
    b.dish=h.dish;
    for(const [x,z] of [[-.892,.268],[-.905,.25],[-.89,.23]]){
      Object.assign(I,{x,z});h.rig.reset();const spot=b.grazeSpot(),path=nav.path(x,z,spot[0],spot[1]);
      assert.ok(path,`${x},${z}`);let long=0;
      for(let i=1;i<path.length;i++)long+=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);
      assert.ok(long<.2,`${long} m from ${x},${z}, not once round the dish`);
    }
  }finally{h.done();}
});
