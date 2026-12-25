import test from 'node:test';
import assert from 'node:assert/strict';
import {habitat} from './locomotion-fixture';
import {at,sand} from './places';
test('a paw let down in passing and refused again still lands on the ground, never in the air',()=>{
  for(const wait of [2,6,10]){
    const {rig,surface}=habitat(),r=rig as any,I=rig.inputs;
    Object.assign(I,{...at(sand(-.3,.2)),heading:0,clearance:1.15,chestLift:.15});rig.reset();
    const walk=()=>{I.speed=.12;I.x+=.12/60;rig.update(1/60);};
    const stands=()=>{for(const l of r.legs)if(!l.swing){const off=l.planted.y-surface.heightAt(l.planted.x,l.planted.z);assert.ok(Math.abs(off)<.001,`stands ${off} m off the sand`);}};
    let paw:any;
    for(let i=0;i<120&&!paw;i++){walk();paw=r.legs.find((l:any)=>i>40&&l.front&&l.swing&&l.swingT>.4&&l.swingT<.6);}
    assert.ok(paw&&r.letDown(paw,r.footPosition(paw)),'takes a new way down from where it hangs');
    for(let i=0;i<wait;i++)walk();
    // Stone closes that way as well.
    const obstruction=r.limbObstruction.bind(r);let wall=.01;const {wrest,settleBlockedFoot}=r;
    r.wrest=()=>false;r.settleBlockedFoot=()=>{};
    r.limbObstruction=(leg:any,...rest:any[])=>leg===paw&&paw.swing?wall+=.00003:obstruction(leg,...rest);
    for(let i=0;i<60&&!paw.returning;i++)walk();assert.ok(paw.returning);
    r.limbObstruction=obstruction;for(let i=0;i<40;i++){walk();stands();}
    Object.assign(r,{wrest,settleBlockedFoot});
    for(let i=0;i<150;i++){walk();stands();}
    assert.ok(!paw.returning,'and walks on');
  }
});
