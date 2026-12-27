import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {fixedLayout} from '../source/layout.js'
import {simplerIndex} from '../source/dispatch.js'
import {runoff} from '../source/runoff.js'

test('The rigid mesh shares exact positions, signed normals and high dynamic range between indices',()=>{
  const g=new T.SphereGeometry(5.23,60,24)
  const {position,normal,uv}=g.attributes
  const colors=new Float32Array(position.count*3)
  for(let i=0;i<colors.length;i+=3)colors.set([.00074,.469,3.653],i)
  g.setAttribute('color',new T.BufferAttribute(colors,3))
  fixedLayout(g)
  const other=simplerIndex(g,[[0,g.index.count,0,[3,2,1]]])
  assert.equal(g.attributes.position,position)
  for(let [k,v] of Object.entries(g.attributes))assert.equal(other.attributes[k],v)
  const a=new T.Vector3(),b=a.clone()
  for(let j=0;j<normal.count;j++){
    a.fromBufferAttribute(g.attributes.normal,j)
    b.fromBufferAttribute(normal,j)
    assert.ok(a.distanceTo(b)<.00003)
    assert.ok(Math.abs(g.attributes.uv.getX(j)-uv.getX(j))<.000008)
    assert.ok(Math.abs(g.attributes.uv.getY(j)-uv.getY(j))<.000008)
    const color=g.attributes.color
    assert.ok(Math.abs(color.getX(j)-colors[0])<4.e-7)
    assert.ok(Math.abs(color.getZ(j)-colors[2])<.001)
    if(color.itemSize===4)assert.equal(color.getW(j),1)
  }
})
test('Signed machining charts and long yarns keep their full range and precision',()=>{
  for(const v of [-3,26.375]){
    const g=new T.BufferGeometry(),uv=new T.Float32BufferAttribute([0,0,1,1,.29,v],2)
    g.setAttribute('uv',uv)
    fixedLayout(g)
    assert.equal(g.attributes.uv,uv)
    assert.equal(g.attributes.uv.getY(2),v)
  }
})
test('The wake uses a single static mesh and follows the exact reveal clock',()=>{
  const root=new T.Group()
  const visit=runoff({detail:{mobile:false},tex:{},sea:{params:{night:{value:0}}}},root,
    (x,a,r)=>[x,-4+(3+r)*Math.cos(a),(3.7+r)*Math.sin(a)])
  assert.equal(root.children.length,1)
  const o=root.children[0],g=o.geometry
  const {position,release,speed}=g.attributes
  for(const a of [position,release,speed])assert.ok(a.array.every(Number.isFinite))
  assert.equal(position.count,release.count)
  assert.equal(speed.count,release.count)
  assert.ok(g.index.array.every(i=>i<position.count))
  for(const t of [1,2.08,2.3,4.9,7.8,10,16]){
    visit({t,time:82+t},11)
    assert.equal(o.visible,t>2.1&&t<9.88)
    if(o.visible){
      const {moment,clock,rise}=o.material.uniforms
      assert.deepEqual([moment.value,clock.value,rise.value],[t,82+t,11])
    }
  }
  assert.equal(position.version,0)
  assert.equal(o.castShadow,false)
  assert.equal(o.material.depthWrite,false)
})
