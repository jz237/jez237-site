import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {gull,Gulls} from '../source/gulls.js'
import {SEA} from '../source/world.js'

const camera=new T.PerspectiveCamera(25,16/9,.035,260)
const first={x:0,y:5,z:-10.36,phase:0,size:.73,v:.31,excursion:1}
const close=(a,b,e=1e-5)=>assert.ok(Math.abs(a-b)<e,`${a} and ${b} differ`)

test('A single indexed gull carries both wings, normals and feather markings',()=>{
  const g=gull(),p=g.attributes.position,n=g.attributes.normal
  assert(g.isInstancedBufferGeometry)
  assert(g.index.count<=4800)
  assert(Math.max(...g.index.array)<p.count)
  for(const a of Object.values(g.attributes)){
    assert(a.array.every(Number.isFinite))
    assert.equal(a.count,p.count)
  }
  const span=[0,0]
  for(let i=0;i<n.count;i++){
    close(Math.hypot(n.getX(i),n.getY(i),n.getZ(i)),1)
    if(g.attributes.feather.getX(i)){
      const z=p.getZ(i),side=+(z>0)
      span[side]=Math.max(span[side],Math.abs(z))
    }
  }
  close(span[0],span[1])
  assert(span[0]>.9&&span[0]<1.12)
})

test('Above the camera a bird can still be visible in the sea or the glass',()=>{
  const group=new Gulls(new T.Scene(),2)
  camera.position.set(0,3,12)
  camera.lookAt(0,2*SEA-first.y,-10)
  const high={y:15,height:1}
  group.place([first],0,camera,high,false)
  assert.equal(group.mesh.visible,false)
  assert.equal(group.geometry.instanceCount,0)
  group.place([first],0,camera,{y:SEA,height:2},false)
  assert.equal(group.geometry.instanceCount,1)
  group.place([first],0,camera,high,true)
  assert.equal(group.geometry.instanceCount,1)
  camera.lookAt(0,5,-10)
  group.place([first,{...first,x:80}],0,camera,high,false)
  assert.equal(group.mesh.visible,true)
  assert.equal(group.geometry.instanceCount,1)
  for(const b of group.buffers)assert.deepEqual(b.updateRanges,[{start:0,count:4}])
})

test('The bill follows the ellipse as the wrist lags, flaps and glides',()=>{
  const group=new Gulls(new T.Scene(),2),v={y:6,height:12}
  const bird={...first,excursion:22}
  let before,rest=0,strong=0,lag=0,turn=0
  const pose=t=>group.place([bird],t,camera,v,true)
  for(let i=0;i<1200;i++){
    const t=i/60,u=t*bird.v
    pose(t)
    const c=group.course,o=group.origin,b=group.bank,w=group.tip
    const dx=Math.cos(u),dz=-.36*Math.sin(u)
    close(c.getX(0)*dx+c.getY(0)*dz,Math.hypot(dx,dz))
    close(Math.hypot(c.getZ(0),c.getW(0)),1)
    close(Math.hypot(b.getX(0),b.getY(0)),1)
    if(before)assert(Math.hypot(o.getX(0)-before[0],o.getY(0)-before[1],o.getZ(0)-before[2])<.124)
    before=o.array.slice(0,3)
    if(Math.abs(b.getW(0)-.112)<.04&&Math.abs(w.getY(0)+.09)<.046)rest++
    if(b.getW(0)>.5)strong++
    if(Math.abs(b.getW(0)-w.getY(0))>.46)lag++
    if(b.getY(0)>.23)turn++
  }
  assert(rest>80&&strong>45&&lag>80&&turn>45)
  const frozen=group.buffers.map(b=>b.array.slice())
  pose(0);pose(1199/60)
  assert.deepEqual(group.buffers.map(b=>b.array),frozen)
})
