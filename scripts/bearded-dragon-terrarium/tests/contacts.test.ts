import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {habitat} from './locomotion-fixture';
import {at,hide,sand} from './places';
import {HIDE} from '../lib/Layout';

test('a bent elbow or knee is felt where its skin really is',()=>{
  const {rig,lizard}=habitat(),r=rig as any,I=rig.inputs,{geometry:g}=lizard.mesh,{position,skinIndex,skinWeight}=g.attributes;
  Object.assign(I,{...at(sand(-.2,.2)),heading:0,clearance:1,chestLift:.15});rig.reset();
  for(let i=0;i<40;i++){I.speed=.12;I.x+=.12/60;rig.update(1/60);}
  lizard.root.updateMatrixWorld(true);
  const collision=r.collision;
  for(const leg of r.legs){
    const {upper,lower}=leg.data.bones,from=lizard.bones[upper].matrix,joint=new THREE.Vector3().setFromMatrixPosition(lizard.bones[lower].matrix);
    const S=new THREE.Vector3().setFromMatrixPosition(from),pose=leg.swing?r.transferPose(leg,leg.swingT):r.transferPoseFor(leg,leg.planted,leg.normal,r.shoulder(leg));
    // Outward at the bend, a wall that the skin there reaches 3 mm into.
    const out=joint.clone().multiplyScalar(2).sub(S).sub(pose.W).normalize(),p=new THREE.Vector3();let far=-Infinity;
    for(let i=0;i<position.count;i++){
      let a=0,b=0;for(let j=0;j<4;j++){const k=skinIndex.getComponent(i,j);if(k===upper)a+=skinWeight.getComponent(i,j);else if(k===lower)b+=skinWeight.getComponent(i,j);}
      if(a+b<.98||a>.7||b>.7)continue;
      lizard.mesh.applyBoneTransform(i,p.fromBufferAttribute(position,i));far=Math.max(far,p.applyMatrix4(lizard.mesh.matrixWorld).dot(out));
    }
    const wall=far-.003;
    r.collision={projectPoint(_:THREE.Vector3,q:THREE.Vector3,radius:number){const over=q.dot(out)+radius-wall;if(over>0)q.addScaledVector(out,-over);}};
    const depth=r.limbObstruction(leg,S,pose.W,leg.bendDirection)-.0015;
    assert.ok(depth>.002,`${leg.front?'fore':'hind'} leg ${leg.side}: ${(depth*1000).toFixed(1)} mm of 3 felt`);
  }
  r.collision=collision;
});

test('an animal that has squeezed in beside the hide gets away again',{timeout:300000},()=>{
  const random=Math.random;
  try{for(const start of [2,5]){
    let s=start;Math.random=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
    const {brain,rig,nav}=habitat(),b=brain as any,I=rig.inputs;
    Object.assign(I,{...at(sand(.05,.226)),heading:0,clearance:.95,chestLift:.15});rig.reset();b.boredom=1e9;b.bodyTemp=b.envTemp=.6;
    for(let i=0;i<60;i++)b.update(1/60);
    const go=(x:number,z:number,seconds:number)=>{
      const [gx,gz]=nav.nearestWalkable(x,z,nav.mainRegion)!;assert.ok(b.goTo(gx,gz,'idle'));b.hurry=true;b.boredom=1e9;
      for(let i=0;i<seconds*60&&b.mode==='travel';i++)b.update(1/60);
      b.setMode('idle','Watching');b.boredom=1e9;return Math.hypot(I.x-gx,I.z-gz);
    };
    // As far in between its stones as it will go.
    go(...hide(-.2,0),30);assert.ok(Math.hypot(I.x-HIDE.x,I.z-HIDE.z)<.35,'came close');
    for(let i=0;i<30;i++)b.update(1/60);
    const left=go(...sand(.05,.176),45);assert.ok(left<.04,`seed ${start}: ${left} m short of the open sand`);
  }}finally{Math.random=random;}
});
