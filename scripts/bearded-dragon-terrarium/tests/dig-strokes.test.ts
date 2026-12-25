import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {habitat,Audit} from './locomotion-fixture';
import {ledge,sand,type Place} from './places';
import type {DigStroke} from '../lib/LizardRig';

type Kind='scoop'|'kick';
const mm=(v:number)=>+(v*1000).toFixed(2);
/** Head low and chest a little raised, as the behaviour is meant to hold it. */
const POSE={clearance:.45,chestLift:1,headPitch:-.3,speed:0,turnRate:0};

function stand([x,z]:Place,heading:number,pose=POSE){
  const a=habitat(),r=a.rig as any;
  Object.assign(r.inputs,pose,{x,z,heading});r.reset();
  for(let i=0;i<60;i++)r.update(1/60);
  const strokes:DigStroke[]=[];r.onDigStroke=(e:DigStroke)=>strokes.push(e);
  return {...a,r,I:r.inputs,strokes};
}
const place=(a:any,bone:number)=>new THREE.Vector3().setFromMatrixPosition(a.lizard.bones[bone].matrix);
const turn=(a:any,bone:number)=>new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().extractRotation(a.lizard.bones[bone].matrix));

/** Fastest a hand moves (m/s) and a limb bone turns (rad/frame). */
class Pace {
  speed=0;joint=0;private last=new Map<number,{p:THREE.Vector3;q:THREE.Quaternion}>();
  sample(a:any,leg:any){
    const {upper,lower,hand}=leg.data.bones;
    for(const bone of [upper,lower,hand]){
      const p=place(a,bone),q=turn(a,bone),old=this.last.get(bone);
      if(old){this.joint=Math.max(this.joint,old.q.angleTo(q));if(bone===hand)this.speed=Math.max(this.speed,old.p.distanceTo(p)*60);}
      this.last.set(bone,{p,q});
    }
  }
}

/** Skin of the working hand and toes, for how deep it really goes. */
function handSkin(a:any,leg:any){
  const g=a.lizard.mesh.geometry,bones=new Set([leg.data.bones.hand,...leg.data.bones.digits]),ids:number[]=[];
  for(let i=0;i<g.attributes.position.count;i+=2)for(let j=0;j<4;j++)
    if(bones.has(g.attributes.skinIndex.getComponent(i,j))&&g.attributes.skinWeight.getComponent(i,j)>.7){ids.push(i);break;}
  const p=new THREE.Vector3();
  return ()=>{
    a.lizard.root.updateMatrixWorld(true);let depth=0;
    for(const i of ids){
      p.fromBufferAttribute(g.attributes.position,i);a.lizard.mesh.applyBoneTransform(i,p);p.applyMatrix4(a.lizard.mesh.matrixWorld);
      depth=Math.max(depth,a.surface.heightAt(p.x,p.z)-p.y);
    }
    return depth;
  };
}

function dig(a:ReturnType<typeof stand>,kind:Kind,side:-1|1,strokes:number,each?:(frame:number)=>void){
  const {r,I}=a,h=I.heading,f=new THREE.Vector3(Math.cos(h),0,-Math.sin(h)),out=new THREE.Vector3(Math.sin(h),0,Math.cos(h)).multiplyScalar(side);
  assert.ok(r.beginDig(kind,side,strokes),`${kind} ${side} must start on open sand, heading ${h}`);
  assert.equal(r.beginDig(kind,side,strokes),false,'one run at a time');
  const leg=r.legs.find((l:any)=>l.front===(kind==='scoop')&&l.side===side),others=r.legs.filter((l:any)=>l!==leg);
  const stance=place(a,leg.data.bones.hand),feet=others.map((l:any)=>place(a,l.data.bones.hand)),root=[I.x,I.z];
  const audit=new Audit(),pace=new Pace(),skin=handSkin(a,leg),tail=r.tailPoint(9).clone();
  const run={frames:0,starts:[] as number[],ahead:-1,behind:1,inward:0,deepest:0,tail:0,trunk:0,audit,pace,f,out,stance,leg};
  let stroke=0;
  while(r.digging&&run.frames<900){
    each?.(run.frames);r.update(1/60);run.frames++;audit.sample(r,a.surface);pace.sample(a,leg);
    const p=place(a,leg.data.bones.hand).sub(stance);
    run.ahead=Math.max(run.ahead,p.dot(f));run.behind=Math.min(run.behind,p.dot(f));run.inward=Math.max(run.inward,-p.dot(out));
    if(run.frames%2)run.deepest=Math.max(run.deepest,skin());
    run.tail=Math.max(run.tail,r.tailPoint(9).distanceTo(tail));
    run.trunk=Math.max(run.trunk,Math.hypot(r.digShift[0],r.digShift[1]));
    const d=r.digging;if(d&&d.stroke!==stroke){stroke=d.stroke;run.starts.push(run.frames);}
    if(d){assert.ok(d.kind===kind&&d.side===side&&d.phase>=0&&d.phase<=1);assert.ok(others.every((l:any)=>!l.swing),'three feet stay down');}
    others.forEach((l:any,i:number)=>assert.ok(place(a,l.data.bones.hand).distanceTo(feet[i])<1e-9,'a standing foot must not move at all'));
  }
  assert.equal(r.digging,null,'the run ends by itself');
  assert.ok(!leg.swing&&Math.hypot(I.x-root[0],I.z-root[1])<1e-6,'the paw is down and the animal has not travelled');
  for(let i=0;i<30;i++){r.update(1/60);audit.sample(r,a.surface);pace.sample(a,leg);}
  return run;
}

const walkPace=()=>{
  // An ordinary brisk walk on the same sand, for comparison.
  const a=stand(sand(-.30,.30),0,{...POSE,clearance:.95,chestLift:.15,headPitch:.05}),pace=a.r.legs.map(()=>new Pace());
  for(let i=0;i<150;i++){a.I.speed=.22;a.I.x+=.22/60;a.r.update(1/60);if(i>30)a.r.legs.forEach((l:any,k:number)=>pace[k].sample(a,l));}
  return {speed:Math.min(...pace.map((p:Pace)=>p.speed)),joint:Math.min(...pace.map((p:Pace)=>p.joint))};
};

for(const kind of ['scoop','kick'] as const)test(`${kind} strokes dig with one paw while three feet stand`,t=>{
  const walk=walkPace(),report:any[]=[];
  for(const [place,heading] of [[sand(.24,.15),0],[sand(.20,.17),2.4],[sand(.10,.60),0],[sand(.10,.60),3.14]] as const)for(const side of [1,-1] as const){
    const a=stand(place,heading),count=kind==='scoop'?5:3,run=dig(a,kind,side,count),{audit,pace}=run;
    const cycles=run.starts.slice(1).map((s,i)=>(s-run.starts[i])/60);
    report.push({heading,side,cycles,ahead:mm(run.ahead),behind:mm(run.behind),deepest:mm(run.deepest),speed:+pace.speed.toFixed(2),joint:+pace.joint.toFixed(2),trunk:mm(run.trunk),tail:mm(run.tail),jump:mm(audit.maxJump)});
    assert.equal(cycles.length,count-1);
    if(kind==='scoop'){
      assert.ok(cycles.every(c=>c>=.4&&c<=.56),`scoops of .4 to .55 s: ${cycles}`);
      assert.ok(run.ahead>.024&&run.ahead<.036,`reach ahead ${mm(run.ahead)}`);
      assert.ok(run.ahead-run.behind>.04&&run.ahead-run.behind<.062,`drawn back ${mm(run.ahead-run.behind)}`);
      assert.ok(run.inward>.022,`toward the midline ${mm(run.inward)}`);
    }else{
      assert.ok(cycles.every(c=>c>=.55&&c<=.67),`a kick every .6 s: ${cycles}`);
      assert.ok(run.ahead>.010&&run.ahead<.022,`set forward ${mm(run.ahead)}`);
      assert.ok(run.ahead-run.behind>.05&&run.ahead-run.behind<.072,`thrown back ${mm(run.ahead-run.behind)}`);
    }
    assert.ok(new Set(cycles.map(c=>c.toFixed(2))).size>1,'strokes are not copies of each other');
    assert.ok(audit.maxSlide<1e-8&&audit.maxFloat<.0005&&audit.maxPenetration<.0005,JSON.stringify(audit.report()));
    assert.ok(audit.maxLimbError<.00015&&audit.maxJump<.0025,JSON.stringify(audit.report()));
    assert.ok(run.deepest>.001&&run.deepest<.0033,`claws ${mm(run.deepest)} mm into the sand`);
    assert.ok(pace.speed<walk.speed&&pace.joint<walk.joint&&pace.speed<(kind==='scoop'?.75:.85)&&pace.joint<.40,
      `no faster than a walking step: ${JSON.stringify({speed:pace.speed,joint:pace.joint,walk})}`);
    assert.ok(run.trunk>.002&&run.trunk<.006&&run.tail<.009,`trunk ${mm(run.trunk)}, tail ${mm(run.tail)}`);
    assert.equal(a.strokes.length,count,'one event a stroke');
    for(const e of a.strokes){
      assert.ok(e.kind===kind&&e.side===side&&e.strength>0&&e.strength<=1);
      assert.ok(Math.abs(e.dir.length()-1)<1e-9&&e.dir.y===0&&e.dir.dot(run.f)<-.8,'the sand goes backwards');
      const from=e.at.clone().sub(run.stance);
      assert.ok(Math.abs(from.dot(run.f))<.035&&Math.abs(from.dot(run.out))<.035&&Math.abs(e.at.y-a.surface.heightAt(e.at.x,e.at.z))<.0005,'at the paw, on the ground');
    }
  }
  t.diagnostic(JSON.stringify({kind,walk,report}));
});

/** Sets off as the behaviour does: rising into the walking posture, up to a hurried pace. */
function flee(a:ReturnType<typeof stand>,turning:boolean,each:(i:number)=>void){
  const {r,I}=a,x=I.x,z=I.z,h=I.heading,k=1-Math.exp(-4/60);
  for(let i=1;i<=150;i++){
    I.clearance+=(1.15-I.clearance)*k;I.chestLift+=(.15-I.chestLift)*k;
    if(turning)I.turnRate=Math.min(1.4,I.turnRate+.1);else I.speed=Math.min(.25,I.speed+.02);
    I.heading+=I.turnRate/60;I.x+=Math.cos(I.heading)*I.speed/60;I.z-=Math.sin(I.heading)*I.speed/60;
    r.update(1/60);each(i);
  }
  return turning?I.heading-h:Math.hypot(I.x-x,I.z-z);
}

for(const kind of ['scoop','kick'] as const)test(`a fright in the middle of a ${kind} puts the paw down and walks off`,t=>{
  const results:any[]=[],plain=[false,true].map(turning=>flee(stand(sand(-.10,.35),0),turning,()=>{}));
  for(const side of [1,-1] as const)for(const at of kind==='scoop'?[.10,.24,.33]:[.12,.26,.42])for(const turning of [false,true]){
    const a=stand(sand(-.10,.35),0),{r}=a,audit=new Audit(),pace=new Pace();
    assert.ok(r.beginDig(kind,side,4));const leg=r.legs.find((l:any)=>l.front===(kind==='scoop')&&l.side===side),others=r.legs.filter((l:any)=>l!==leg);
    for(let i=0;i<Math.round((.5+at)*60);i++){r.update(1/60);audit.sample(r,a.surface);pace.sample(a,leg);}
    let down=0;
    const gone=flee(a,turning,i=>{
      audit.sample(r,a.surface);if(!down)pace.sample(a,leg);
      if(!down&&r.digging)assert.ok(others.every((l:any)=>!l.swing),'nobody steps before the paw is down');else down||=i/60;
      assert.ok(!r.needsRecovery,'the landing is an ordinary support');
    });
    results.push({side,at,turning,down:+down.toFixed(3),gone:+gone.toFixed(3),speed:+pace.speed.toFixed(2),joint:+pace.joint.toFixed(2),jump:mm(audit.maxJump)});
    assert.ok(down>0&&down<=.27,`down within a quarter second: ${down}`);
    assert.ok(gone>plain[Number(turning)]*.6,`the gait takes over: ${JSON.stringify([plain,results.at(-1)])}`);
    assert.ok(audit.maxSlide<.0001&&audit.maxFloat<.0005&&audit.maxPenetration<.0005&&audit.maxLimbError<.00015&&audit.maxJump<.0065,JSON.stringify(audit.report()));
    assert.ok(pace.speed<.9&&pace.joint<.45,JSON.stringify(results.at(-1)));
    assert.ok(r.digShift.every((v:number)=>v===0),'the trunk is back on its line');
  }
  t.diagnostic(JSON.stringify({kind,plain,results}));
});

test('a run can be ended early, cleared, refused and repeated, and never hangs',()=>{
  const a=stand(sand(.24,.15),0),{r,I}=a;
  for(const kind of ['scoop','kick'] as const){
    a.strokes.length=0;assert.ok(r.beginDig(kind,1,6));
    for(let i=0;i<48;i++)r.update(1/60);
    r.endDig();const stroke=r.digging.stroke;let frames=0;
    while(r.digging&&frames<200){assert.equal(r.digging.stroke,stroke,'no new stroke after endDig');r.update(1/60);frames++;}
    assert.ok(frames<60&&a.strokes.length===stroke&&r.legs.every((l:any)=>!l.swing));
  }
  // Straight on to the next run, and the other side after it.
  for(const [kind,side] of [['scoop',1],['kick',1],['scoop',-1],['kick',-1]] as const){
    assert.ok(r.beginDig(kind,side,2));let frames=0;while(r.digging&&frames++<240)r.update(1/60);
    assert.equal(r.digging,null);
  }
  assert.ok(r.beginDig('scoop',1,1e6));let frames=0;while(r.digging&&frames++<60*12)r.update(1/60);
  assert.equal(r.digging,null,'an absurd request is still bounded');
  assert.ok(r.beginDig('scoop',1,3));for(let i=0;i<20;i++)r.update(1/60);
  r.reset();assert.ok(r.digging===null&&r.legs.every((l:any)=>!l.swing)&&r.digShift.every((v:number)=>v===0),'reset clears it');
  r.update(1/60);assert.equal(r.beginDig('scoop',1,0),false);
  I.speed=.1;assert.equal(r.beginDig('scoop',1,3),false,'not on the move');I.speed=0;
  I.turnRate=.5;assert.equal(r.beginDig('kick',1,3),false,'not while turning');I.turnRate=0;
  const rock=stand(ledge(0,.04),0);assert.equal(rock.r.beginDig('scoop',1,3),false,'not on the stone');
  for(const side of [1,-1] as const){
    const glass=stand(sand(.2,.05),Math.PI/2);assert.equal(glass.r.beginDig('kick',side,3),false,'not into the glass');
    const open=stand(sand(.2,.17),0);assert.equal(open.r.beginDig('kick',side,3),true,'but on open sand');
  }
});

test('strokes follow sand that sinks under the working paw',()=>{
  for(const kind of ['scoop','kick'] as const){
    const a=stand(sand(.24,.15),0),s=a.surface as any,pits:{x:number;z:number;d:number}[]=[];
    const lower=(x:number,z:number)=>Math.max(-.0065,pits.reduce((y,p)=>y-p.d*Math.exp(-((x-p.x)**2+(z-p.z)**2)/.012**2),0));
    const cast=s.cast.bind(s),height=s.heightAt.bind(s);
    s.cast=(x:number,z:number,y:number,out:any)=>{cast(x,z,y,out);out.y+=lower(x,z);return out;};
    s.heightAt=(x:number,z:number)=>height(x,z)+lower(x,z);
    a.r.onDigStroke=(e:DigStroke)=>pits.push({x:e.at.x,z:e.at.z,d:.002});
    const run=dig(a,kind,1,kind==='scoop'?6:3);
    assert.ok(run.pace.speed<.9&&run.pace.joint<.45,`no pop as the ground drops: ${run.pace.speed} ${run.pace.joint}`);
    assert.ok(run.audit.maxSlide<1e-8&&run.audit.maxFloat<.0005&&run.audit.maxPenetration<.0005&&run.audit.maxLimbError<.00015,JSON.stringify(run.audit.report()));
    assert.ok(run.deepest<.0045,`the claws follow the pit: ${mm(run.deepest)}`);
  }
});

test('sand dropping under a digging paw is followed over several frames, not in one',()=>{
  const trace=(kind:Kind,drop:number)=>{
    const a=stand(sand(.24,.15),0),s=a.surface as any,out:number[]=[];let low=0;
    a.r.beginDig(kind,1,1);const leg=a.r.dig.leg;
    // The floor drops under the paw alone, halfway through its stroke.
    const support=a.r.footSupport.bind(a.r);a.r.footSupport=(x:number,z:number,...q:any[])=>{const p=support(x,z,...q);if(low)p.y=Math.min(p.y,s.heightAt(x,z)-low);return p;};
    for(let i=0;i<60&&a.r.dig;i++){if(a.r.dig.age>.2)low=drop;a.r.update(1/60);if(a.r.dig)out.push(a.r.dig.foot.y);}
    assert.ok(leg&&out.length>20);return out;
  };
  for(const kind of ['scoop','kick'] as const){
    const flat=trace(kind,0),sunk=trace(kind,.002),n=Math.min(flat.length,sunk.length),gap=flat.slice(0,n).map((y,i)=>y-sunk[i]);
    const step=Math.max(...gap.slice(1).map((g,i)=>Math.abs(g-gap[i])));
    assert.ok(Math.max(...gap)>.0018,`the paw goes down with the sand: ${mm(Math.max(...gap))}`);
    assert.ok(step<.0008,`but not all at once: ${mm(step)}`);
  }
});

test('strokes repeat exactly from the same start',()=>{
  const trace=()=>{const a=stand(sand(.24,.15),0),out:number[]=[];a.r.beginDig('scoop',1,3);for(let i=0;i<110;i++){a.r.update(1/60);out.push(...a.lizard.bones[a.r.legs.find((l:any)=>l.front&&l.side===1).data.bones.hand].matrix.elements);}return out;};
  assert.deepEqual(trace(),trace());
});
