// Deterministic input-only flights through the whole course and both branches.
import assert from 'node:assert/strict';
import { createHorizon, FINISH, CHAPTERS } from '../../games/2026-12-10/talonfall/js/horizon.js';
import { basis } from '../../games/2026-12-10/talonfall/js/gfx/horizonWorld.js';

function fly(config,branch){
  const {mode}=config, run=createHorizon(config), {a}=run;
  const frames=[], parts=new Set();
  for(let i=0;i<18000&&!['won','lost'].includes(a.phase);i++){
    const aim=a.targets.find(e=>!e.dead)||a.hoops.find(o=>!o.checked);
    const steer=x=>Math.max(-1,Math.min(1,x*.33));
    const mx=a.s>754&&a.s<=815?branch:aim?steer(aim.x-a.x):0;
    const mz=aim?steer(a.y-aim.y):0;
    const input={mx,mz,fire:true,boost:mode==='trial',special:a.hp<4&&a.shots.some(b=>b.foe),roll:a.hp<3&&i%127===0};
    frames.push(input);
    run.step(1/60,input);
    if(a.phase==='duel')parts.add(a.s);
    if(i%30===0){
      const {at,q}=basis(a.s,a);
      assert.ok(Number.isFinite(at.length())&&Math.abs(q.length()-1)<.001);
      assert.ok(Math.abs(a.x)<=11.2&&Math.abs(a.y)<=5.1);
    }
    a.fx.length=0;
  }
  const replay=createHorizon(config);
  for(const input of frames){replay.step(1/60,input);replay.a.fx.length=0;}
  assert.deepEqual(a,replay.a);
  if(a.loop){
    assert.ok(a.wave>=5);
    assert.equal(a.phase,'lost');
    assert.ok(a.hp===0||a.convoy===0);
  }else{
    assert.equal(a.phase,'won');
    assert.equal(a.branch,branch);
    assert.ok(a.secret&&a.s===FINISH&&a.rings>=35&&a.landedClean);
    if(mode==='story'){
      assert.deepEqual([...parts],[3630,4010]);
      assert.ok(a.crash>0&&a.rescued===3);
    }else assert.equal(a.kills,0);
    if(mode==='trial')assert.ok(a.ghost.length>600);
  }
  console.log(mode,config.wing,a.branch,a.phase,a.rings,'rings',a.score,'pts');
}
for(const wing of [0,1,2])for(const b of [-1,1])fly({mode:'story',wing,seed:432},b);
for(const mode of ['free','trial','survival','endless'])fly({mode,wing:0,seed:432},1);
const tour=createHorizon({mode:'free'});
for(const [d] of CHAPTERS){
  assert.equal(tour.a.s,d);
  tour.step(1/60,{mx:0,mz:0,hold:true});
  assert.equal(tour.a.s,d);
  tour.skip();
}
const retry=createHorizon({mode:'story',restart:5,branch:-1,gear:2});
assert.equal(retry.a.s,3620);
assert.equal(retry.a.branch,-1);
assert.equal(retry.a.max,11);
assert.equal(retry.a.score,0);
console.log('All recorder, course, free-flight and retry checks passed');
