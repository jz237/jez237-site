import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {PoseInterpolation} from '../lib/PoseInterpolation';
import {SimulationClock} from '../lib/SimulationClock';
import {SandGrains} from '../lib/SandGrains';
import {habitat} from './locomotion-fixture';
import {at,ledge,sand} from './places';

test('144 Hz presentation moves continuously between 60 Hz poses without moving a planted hand',()=>{
  const torso=new THREE.Bone(),hand=new THREE.Bone(),camera=new THREE.PerspectiveCamera();
  torso.matrixAutoUpdate=hand.matrixAutoUpdate=false;
  hand.matrix.makeTranslation(.1,.02,.03);
  const pose=new PoseInterpolation([torso,hand,camera]),clock=new SimulationClock();
  pose.capture();let time=0,last=-1,advances=0;
  const fixed=hand.matrix.clone();
  for(let frame=0;frame<288;frame++){
    clock.advance(1/144,dt=>{time+=dt;torso.matrix.makeTranslation(time*.12,0,0);camera.position.x=time*.1;pose.capture();});
    const accepted=torso.matrix.clone(),cameraX=camera.position.x;
    pose.render(clock.alpha,()=>{
      assert.deepEqual(hand.matrix.elements,fixed.elements);
      const x=torso.matrix.elements[12];
      if(frame>4){assert.ok(Math.abs(x-last-.12/144)<1e-10,'uniform screen-space progress at every display frame');advances++;}
      last=x;
    });
    assert.deepEqual(torso.matrix.elements,accepted.elements,'rendering restores the accepted physics pose');
    assert.equal(camera.position.x,cameraX);
  }
  assert.ok(advances>280);
});

test('render interpolation takes the short rotation and restores state even if rendering fails',()=>{
  const bone=new THREE.Bone();bone.matrixAutoUpdate=false;
  bone.matrix.makeRotationY(Math.PI-.1);const pose=new PoseInterpolation([bone]);pose.capture();
  bone.matrix.makeRotationY(-Math.PI+.1);pose.capture();const accepted=bone.matrix.clone();
  assert.throws(()=>pose.render(.5,()=>{assert.ok(bone.matrix.elements[0]<-.999);throw Error('lost graphics context');}));
  assert.deepEqual(bone.matrix.elements,accepted.elements);
});

test('the livelier tempo preserves fixed contact increments through uneven display timing',()=>{
  const run=(pattern:number[])=>{
    const clock=new SimulationClock(1.5);let wall=0,steps=0,simulation=0;
    for(let i=0;wall<4-1e-10;i++){
      const elapsed=Math.min(pattern[i%pattern.length],4-wall);wall+=elapsed;
      clock.advance(elapsed,dt=>{assert.equal(dt,1/60);steps++;simulation+=dt;});
    }
    return {steps,simulation};
  };
  const expected=run([1/60]);assert.equal(expected.steps,360);
  for(const cadence of [[1/10],[1/30],[1/144],[.012,.15,.008,.04,.02]])assert.deepEqual(run(cadence),expected);
});

test('an expensive frame yields to rendering and repays its time without a catch-up burst',()=>{
  const clock=new SimulationClock(1.5);let cost=0,steps=0;
  const tick=()=>{steps++;cost+=20;};
  clock.advance(.1,tick,()=>cost<8);
  assert.equal(steps,1,'a slow first solve yields instead of blocking on all nine');
  for(let frame=0;frame<30;frame++){
    cost=0;
    clock.advance(1/60,()=>{steps++;cost+=3;},()=>cost<8);
    assert.ok(cost<=9,'catch-up stays within one solve of the render budget');
  }
  assert.equal(steps,54,'all 0.6 seconds are simulated at the requested 1.5 tempo');
});
test('lost time is made up gently and a device that is too slow never races later',()=>{
  const clock=new SimulationClock();let steps=0,shown=0;const speeds:number[]=[];
  const frame=(dt:number,allowed:number)=>{
    let n=0;clock.advance(dt,()=>{steps++;n++;},()=>n<allowed);
    const now=steps-1+clock.alpha;speeds.push((now-shown)/(dt*60));shown=now;
  };
  for(let i=0;i<60;i++)frame(1/60,9);
  // Two steps are due in each picture and there is time for one: even slow motion.
  for(let i=0;i<120;i++)frame(1/30,1);
  assert.ok(speeds.slice(61,180).every(v=>Math.abs(v-.5)<1e-6),'the slow motion is even');
  speeds.length=0;for(let i=0;i<180;i++)frame(1/60,9);
  assert.ok(Math.max(...speeds)<1.2501&&Math.min(...speeds)>.9999,`${Math.min(...speeds)} to ${Math.max(...speeds)}`);
  assert.ok(speeds.slice(-90).every(v=>Math.abs(v-1)<1e-6),'at most a quarter of a second is made up');
});

test('shown time keeps an even pace on every display, with callback times that wander',()=>{
  for(const hz of [30,60,90,120,144]){
    const clock=new SimulationClock();let steps=0,last=0,shown=0;
    for(let i=1;i<hz*4;i++){
      const at=i/hz+[.0002,-.0002,.0001,-.0003][i%4];
      clock.advance(at-last,()=>steps++);last=at;
      const now=(steps-1+clock.alpha)/60;
      if(i>hz/4)assert.ok(Math.abs(now-shown-1/hz)<.0006,`${hz} Hz frame ${i}: ${now-shown}`);
      shown=now;
    }
  }
});

test('what the dragon holds, looks at and licks moves with it between two steps',()=>{
  const head=new THREE.Bone();head.matrixAutoUpdate=false;const prey=new THREE.Group(),late=new THREE.Group();
  let held:THREE.Object3D[]=[prey];const tongue={out:0};
  const pose=new PoseInterpolation([head],[{get:()=>tongue.out,set:v=>{tongue.out=v;}}],()=>held);
  const step=(x:number)=>{head.matrix.makeTranslation(x,0,0);prey.position.set(x+.01,0,0);tongue.out=x*10;pose.capture();};
  step(0);step(.02);
  for(const alpha of [0,.25,.7,1])pose.render(alpha,()=>{
    assert.ok(Math.abs(prey.position.x-head.matrix.elements[12]-.01)<1e-12,'the cricket stays in the jaws');
    assert.ok(Math.abs(tongue.out-.2*alpha)<1e-12);
  });
  assert.equal(prey.position.x,.03);assert.equal(tongue.out,.2,'the accepted state is untouched');
  // One that has just been dropped in does not fly in from the origin; one that is gone is let be.
  late.position.set(.5,.6,0);held=[late];step(.04);
  pose.render(.5,()=>{assert.equal(late.position.x,.5);assert.equal(prey.position.x,.05);});
});

test('a drag or a turn of the wheel between two steps is kept',()=>{
  const camera=new THREE.PerspectiveCamera(),pose=new PoseInterpolation([camera]);
  camera.position.set(0,.6,2);pose.capture();pose.capture();
  camera.position.set(.1,.6,1.8);camera.rotation.y=.2;const turned=camera.quaternion.clone();
  pose.render(.4,()=>assert.equal(camera.position.z,2,'shown from the next step on'));
  assert.deepEqual(camera.position.toArray(),[.1,.6,1.8]);assert.deepEqual(camera.quaternion.toArray(),turned.toArray());
  pose.capture();pose.render(1,()=>assert.ok(Math.abs(camera.position.z-1.8)<1e-12));
});

test('thrown sand is shown between two steps without disturbing its flight',()=>{
  const flight=(present:boolean)=>{
    const grains=new SandGrains({heightAt:()=>0}),at=new THREE.Vector3(),m=new THREE.Matrix4();
    grains.spray(new THREE.Vector3(0,.1,0),new THREE.Vector3(1,0,0),1,1);
    const xs:number[]=[];
    for(let i=0;i<8;i++){
      grains.update(1/60);
      if(present)for(const alpha of [.25,.75]){grains.present(alpha);grains.mesh.getMatrixAt(0,m);xs.push(at.setFromMatrixPosition(m).x);}
    }
    grains.present(1);grains.mesh.getMatrixAt(0,m);
    return {xs,end:m.elements.slice()};
  };
  const shown=flight(true);
  assert.deepEqual(shown.end,flight(false).end);
  const gaps=shown.xs.slice(1).map((x,i)=>x-shown.xs[i]);
  assert.ok(Math.min(...gaps)>0&&Math.max(...gaps)<Math.min(...gaps)*1.2,`even progress: ${gaps}`);
});

test('the trunk is shown at least as evenly as the contacts settle it, over sand and down off the ledge',()=>{
  const random=Math.random;let seed=20261225;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  try{for(const climb of [false,true]){
    const {rig,brain,lizard}=habitat(),b=brain as any,r=rig as any,I=rig.inputs,joints=['chest','pelvis'].map(name=>lizard.bones[lizard.bone(name)]);
    if(!climb)Object.assign(I,{...at(sand(-.5,.2)),heading:0,clearance:.95,chestLift:.15});rig.reset();
    b.bodyTemp=b.envTemp=.6;for(let i=0;i<30;i++)b.update(1/60);
    assert.ok(b.goTo(...(climb?ledge(.71,.25):sand(.5,.2)),'idle'));b.hurry=true;b.boredom=1e6;
    const past=[0,1].map(()=>joints.map(()=>[] as THREE.Vector3[])),rough=[0,0];let n=0;
    for(let i=0;i<60*60&&b.mode==='travel';i++){
      b.update(1/60);const pose=rig.gaitPresentation();
      for(const leg of r.legs)if(!leg.swing){const hand=lizard.bones[leg.data.bones.hand];assert.deepEqual((pose?.get(hand)??hand.matrix).elements,hand.matrix.elements,'a planted foot stays on its print');}
      [0,1].forEach(shown=>joints.forEach((joint,k)=>{
        const h=past[shown][k];h.push(new THREE.Vector3().setFromMatrixPosition(shown?pose?.get(joint)??joint.matrix:joint.matrix));
        if(h.length>3)h.shift();if(h.length===3)rough[shown]+=h[2].clone().add(h[0]).addScaledVector(h[1],-2).lengthSq();
      }));
      n++;
    }
    assert.ok(n>200,'moves along');
    const [solved,shown]=rough.map(q=>Math.sqrt(q/n/2)*1000);
    // (Hundredths of a millimetre are beyond seeing; a plain walk is that even already.)
    assert.ok(shown<=solved*1.02+.008,`${climb?'climb':'walk'}: shown ${shown.toFixed(3)} mm, solved ${solved.toFixed(3)} mm from tick to tick`);
  }}finally{Math.random=random;}
});

test('at a cut the camera stands at its new place at once instead of flying there',()=>{
  const camera=new THREE.Object3D(),other=new THREE.Object3D(),shown:number[]=[],poses=new PoseInterpolation([camera,other]);
  const frame=()=>poses.render(.5,()=>shown.push(camera.position.x,other.position.x));
  poses.capture();camera.position.x=1;other.position.x=1;poses.capture();frame();
  camera.position.x=5;other.position.x=5;poses.jump(camera);poses.capture();frame();
  camera.position.x=6;other.position.x=6;poses.capture();frame();
  assert.deepEqual(shown,[.5,.5,5,3,5.5,5.5]);
});

test('moments that were kept are shown again, and what goes on meanwhile is untouched',()=>{
  const bone=new THREE.Bone();bone.matrixAutoUpdate=false;let value=0;const pose=new PoseInterpolation([bone],[{get:()=>value,set:v=>{value=v;}}] as any);
  const kept=[0,1].map(i=>{bone.matrix.makeTranslation(i,0,0);value=i*10;pose.capture();const m={nodes:[],at:new Float32Array(0),values:[]} as any;pose.keep(m);return m;});
  bone.matrix.makeTranslation(7,0,0);value=70;pose.play(kept[0],kept[1],.25);pose.cut();pose.capture();
  const x=()=>{let at=NaN,v=NaN;pose.render(1,()=>{at=bone.matrix.elements[12];v=value;});return [at,v];};
  let [at,v]=x();assert.ok(Math.abs(at-.25)<1e-6&&Math.abs(v-2.5)<1e-6,`${at} ${v}`);assert.equal(bone.matrix.elements[12],7);assert.equal(value,70);
  pose.play(null);pose.cut();pose.capture();[at,v]=x();assert.deepEqual([at,v],[7,70]);
});

test('a replay is slow, and slowest while the tongue is out',async()=>{
  const {speedAt}=await import('../lib/Replay');for(let t=-1.25;t<1;t+=.01)assert.ok(speedAt(t)>.05&&speedAt(t)<=.45);
  assert.ok(speedAt(0)<.1&&speedAt(-1)>.4&&speedAt(.6)>.4);let s=0;for(let t=-1.25;t<1;t+=1/600)s+=1/600/speedAt(t);assert.ok(s>6&&s<16,`${s} s`);
});
