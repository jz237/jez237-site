import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {Bake} from '../source/forms.js'
import {Detail} from '../source/detail.js'
import {livingIvy,ivyAtDistance} from '../source/garden.js'
import {headland} from '../source/headland.js'
import {waterline} from '../source/islands.js'
import {SEA} from '../source/world.js'

test('Tide marks remain on the same stone when the starting island rises',()=>{
  for(const height of [-1.02,0,5.3]){
    const root=new T.Group(),b=new Bake({stone:new T.MeshBasicMaterial()})
    waterline(b,height)
    b.add('rock_1','stone','#949698',.43,-height-2.92,1.98,1.2,1.3,.74,.29,.93,-.47)
    waterline(b,height)
    b.flush(root)
    const a=root.children[0].geometry.attributes
    root.position.y=height+10
    root.updateMatrixWorld()
    for(let i=0;i<a.position.count;i++){
      assert.ok(Math.abs(a.uv.getY(i)-(a.position.getY(i)+height-SEA))<1.e-6)
    }
  }
})
test('All nine leaf forms share positions between their two index sets',()=>{
  const scene=new T.Scene(),b=new Bake({ivy:new T.MeshBasicMaterial(),solid:new T.MeshBasicMaterial()})
  const detail=new Detail(false)
  for(let i=0;i<5;i++)livingIvy(b,i,.3,1.9,1.62,234+i)
  b.flush(scene)
  ivyAtDistance({scene,detail})
  const [{fine,coarse,object}]=detail.variants
  assert.equal(fine.travel,coarse)
  assert.ok(coarse.index.count<.4*fine.index.count)
  for(let entry of Object.keys(fine.attributes))assert.equal(fine.attributes[entry],coarse.attributes[entry])
  for(let idx of coarse.index.array)assert.ok(idx<fine.attributes.position.count)
  for(const grade of ['auto','fine'])for(const fixed of [false,true,false]){
    detail.update({fixed,zoom:1},grade,1)
    assert.equal(object.geometry,fixed?fine:coarse)
  }
})
test('The high cliffs are part of the headland mesh and every loose stone sits at the foot',()=>{
  for(let k=0;k<8;k++){
    const m={ridge:new T.MeshStandardMaterial(),spruce:new T.MeshStandardMaterial()}
    const scene=new T.Scene(),h=10+k,w=6+k
    const g=headland({m,scene,detail:new Detail(false),sea:{}},-21,-30,h,w,k,false)
    assert.equal(g.children.find(o=>o.name==='moss'),undefined)
    assert.equal(g.children.filter(o=>o.name==='stone').length,1)
    const a=g.children.find(o=>o.name==='stone').geometry.attributes.position
    const ring=Math.max(w*.9,h*.55)>7?116:96
    for(let j=0;j<=39;j++){
      const start=(ring+1)*j
      for(let q of ['getX','getY','getZ'])assert.ok(Math.abs(a[q](start)-a[q](start+ring))<.00001)
    }
    for(let i=40*(ring+1);i<a.count;i++)assert.ok(a.getY(i)<.428*h)
  }
})
