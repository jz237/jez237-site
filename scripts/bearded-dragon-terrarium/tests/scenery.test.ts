import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {TANK} from '../lib/Case';
import {BACK} from '../lib/Layout';
import {backdropAt, pictureAt} from '../lib/Backdrop';
import {OUTCROP, outcropGeometry, outcropStands} from '../lib/Outcrop';
import {SandGround} from '../lib/SandGround';
import {SandSite} from '../lib/SandSite';
import {habitat} from './locomotion-fixture';

test('the desert on the walls is one sheet whose picture goes on round both corners',()=>{
  const reach=2.35,step=.001;let last=backdropAt(-reach),seen=pictureAt(-reach);
  const sun=.142;
  for(let s=-reach+step;s<=reach;s+=step){
    const p=backdropAt(s),q=pictureAt(s);
    assert.ok(Math.abs(Math.hypot(p.x-last.x,p.z-last.z)-step)<2e-5,`no gap at ${s}`);
    assert.ok(p.nx*last.nx+p.nz*last.nz>.9997,`no crease at ${s}`);
    // Whichever of the two places of the picture is in view moves on evenly.
    if(q.blend<1)assert.ok(Math.abs(q.first-seen.first)<.0006);
    if(q.blend>0&&seen.blend>0)assert.ok(Math.abs(q.second-seen.second)<.0006);
    assert.ok(Math.abs(q.blend-seen.blend)<.05);
    for(const u of [q.first,q.second])if(q.blend<1||u===q.second)assert.ok(u>=0&&u<=1,`${u} at ${s}`);
    // One sun.
    if(s<-TANK.w/2)assert.ok(q.blend===1||Math.abs(q.first-sun)>.02);
    last=p;seen=q;
  }
});

test('the outcrop is out of reach of the animal, which does not know it',()=>{
  const p=outcropGeometry().attributes.position,{nav,surface}=habitat();let top=0,front=BACK;
  for(let i=0;i<p.count;i++){top=Math.max(top,p.getY(i));front=Math.max(front,p.getZ(i));assert.ok(Number.isFinite(p.getX(i)+p.getY(i)+p.getZ(i)));}
  assert.ok(top>.2&&top<.32,`${top} m high`);assert.ok(front<=BACK+OUTCROP.depth+.002,`${front-BACK} m deep`);
  // The middle of the body comes no nearer than its legs need.
  for(let x=OUTCROP.x0-.04;x<OUTCROP.x1+.04;x+=.01)for(let z=BACK;z<front+.055;z+=.01)assert.ok(!nav.reachable(x,z),`${x}, ${z}`);
  // Sand gathers at its foot in the picture only.
  const site=new SandSite(surface,outcropStands()),plain=new SandSite(surface),x=OUTCROP.x0+.35;
  assert.ok(site.bank(x,BACK+.065)>.001&&plain.bank(x,BACK+.10)===site.bank(x,BACK+.10));
});

test('the sand can be drawn with a quarter of its triangles, over the same ground',()=>{
  const sand=new SandGround(new THREE.MeshStandardMaterial()),g=sand.mesh.geometry,full=g.index!,p=g.attributes.position;
  const area=()=>{const i=g.index!;let sum=0;for(let k=0;k<i.count;k+=3){
    const [a,b,c]=[i.getX(k),i.getX(k+1),i.getX(k+2)],s=(p.getZ(b)-p.getZ(a))*(p.getX(c)-p.getX(a))-(p.getX(b)-p.getX(a))*(p.getZ(c)-p.getZ(a));assert.ok(s>0,'faces up');sum+=s/2;}return sum;};
  const whole=area();sand.dense=false;
  assert.ok(Math.abs(g.index!.count/full.count-.25)<.005);assert.ok(Math.abs(area()-whole)<1e-4);
  sand.dense=true;assert.equal(g.index,full);
});

test('preparing the sand does not hoard memory: a page has far less of it than this process',()=>{
  const {surface}=habitat(),before=process.memoryUsage().arrayBuffers;
  new SandGround(new THREE.MeshStandardMaterial()).settle(surface,2.4e6);
  const more=(process.memoryUsage().arrayBuffers-before)/1e6;assert.ok(more<160,`${more} MB`);
});
