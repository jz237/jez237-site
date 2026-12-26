import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {climbingStoneGeometry} from '../lib/ClimbingStone';
import {Surface} from '../lib/Surface';
import {LEDGE} from '../lib/Layout';
import {habitat} from './locomotion-fixture';
import {ledge} from './places';
import {SurfaceKind} from '../lib/Surface';

test('the climbing stone is closed and offers a continuous, upright contact surface',()=>{
  const geometry=climbingStoneGeometry(),index=geometry.index!,p=geometry.attributes.position,edges=new Map<string,number>();
  let volume=0;
  for(let i=0;i<index.count;i+=3){
    const ids=[index.getX(i),index.getX(i+1),index.getX(i+2)];
    for(let j=0;j<3;j++){const a=ids[j],b=ids[(j+1)%3],key=`${Math.min(a,b)}:${Math.max(a,b)}`;edges.set(key,(edges.get(key)??0)+1);}
    const [a,b,c]=ids.map(id=>new THREE.Vector3().fromBufferAttribute(p,id));volume+=a.dot(b.cross(c))/6;
  }
  assert.ok([...edges.values()].every(n=>n===2),'every mesh edge belongs to two faces');
  assert.ok(volume>0,'faces enclose a positive outward-oriented volume');
  const surface=new Surface(new THREE.Mesh(),[{mesh:new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({side:THREE.DoubleSide})),kind:1}]);
  let previous=Infinity;
  for(let i=0;i<=64;i++){
    const u=.001+.998*i/64,x=LEDGE.x+.06+.475*u,z=LEDGE.z+.055+.175*u,s=surface.cast(x,z,.5,{y:0,normal:new THREE.Vector3()});
    assert.ok(s.normal.y>.78,'the walking lane never becomes a wall');
    if(i)assert.ok(Math.abs(previous-s.y)<.006,'no abrupt ledge between neighbouring contacts');
    previous=s.y;
  }
});

test('the incline leaves the ledge over a crest that all four paws can follow',()=>{
  const {surface}=habitat(),along=[-.07,0,.075];
  // From the middle of the ledge to the sand, facing up or down: the ground under the
  // forefeet, the middle and the hind feet stays near one line. A step hidden at the
  // rim (22 mm, once) had to be climbed paw by paw.
  for(let u=-.2;u<=1.1;u+=.02){
    const h=along.map(a=>surface.heightAt(LEDGE.x+.06+.475*u+a*.938,LEDGE.z+.055+.175*u+a*.346));
    const line=h[0]+(h[2]-h[0])*.07/.145;
    assert.ok(Math.abs(h[1]-line)<.013,`${((h[1]-line)*1000).toFixed(1)} mm off the line at ${u.toFixed(2)}`);
    for(let k=0;k<20;k++){const at=(q:number)=>surface.heightAt(LEDGE.x+.06+.475*u+q*.938,LEDGE.z+.055+.175*u+q*.346),step=at(k*.001+.004)-at(k*.001);assert.ok(Math.abs(step)<.005,`a step of ${(step*1000).toFixed(1)} mm at ${u.toFixed(2)}`);}
  }
});

test('it walks up to the ledge and down again without standing still on the stone',{timeout:120000},t=>{
  const random=Math.random;let seed=20261225;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  try{
    const a=habitat(),b=a.brain as any,I=(a.rig as any).inputs;b.boredom=1e9;for(let i=0;i<60;i++)b.update(1/60);
    let on=0,stood=0,longest=0,still=0,looked=0;const v:number[]=[];
    for(let n=0;n<6;n++){
      // (Without hurry it takes its ordinary bouts and pauses, but not with paws on the way.)
      assert.ok(b.goTo(...(n%2?b.baskSpot.slice(0,2):ledge(.71,.25)) as [number,number],'idle'));b.hurry=n>3;b.boredom=1e9;
      for(let i=0;i<60*60&&b.mode==='travel';i++){
        const x=I.x,z=I.z,h=I.heading;b.update(1/60);
        v.push(Math.hypot(I.x-x,I.z-z)*60);if(v.length>7)v.shift();
        const paws=(a.rig as any).legs.filter((l:any)=>a.surface.kindAt(l.planted.x,l.planted.z)===SurfaceKind.Rock).length;
        const slope=I.x>LEDGE.x+.10&&I.x<LEDGE.x+.62&&paws>1;
        if(slope&&b.pauseT>0)looked++;
        const stands=v.reduce((p,q)=>p+q)/v.length<.010&&Math.abs(Math.atan2(Math.sin(I.heading-h),Math.cos(I.heading-h)))*60<.2;
        if(slope){on++;if(stands){stood++;still++;longest=Math.max(longest,still);}else still=0;}else still=0;
      }
      assert.equal(b.mode,'idle','arrives');b.setMode('idle','Watching');b.boredom=1e9;for(let i=0;i<30;i++)b.update(1/60);
    }
    t.diagnostic(`on the incline ${(on/60).toFixed(1)} s, standing ${(stood/60).toFixed(2)} s, longest ${(longest/60).toFixed(2)} s`);
    assert.ok(on>10*60,'it was on the incline');
    assert.ok(stood<on*.03&&longest<.4*60,'no halts on the way');
    assert.equal(looked,0,'looks about before or after, never with two paws on the way');
  }finally{Math.random=random;}
});

test('on the low end of the incline it goes on up instead of round by the foot',()=>{
  const {nav}=habitat(),path=nav.path(...ledge(.41,.21),...ledge(.06,.085));assert.ok(path);
  assert.ok(Math.max(...path.map(p=>p[0]))<LEDGE.x+.43,'never back down');
  const near=nav.path(...ledge(.43,.19),...ledge(.44,.20));assert.ok(near);
  assert.ok(near.slice(1).reduce((d,p,i)=>d+Math.hypot(p[0]-near[i][0],p[1]-near[i][1]),0)<.05,'a place beside it on the incline is reached straight');
  assert.equal(nav.walkable(...ledge(.38,.24)),false,'nor is the high front lip a place to stand or climb over');
  const [x,z]=ledge(.40,.23);nav.heedPrey({x,z});
  assert.equal(nav.walkable(...ledge(.38,.24)),true,'except for prey that lies on that very part');
  nav.heedPrey(null);assert.equal(nav.walkable(...ledge(.38,.24)),false,'and closed again afterwards');
});
