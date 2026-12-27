import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {Detail} from '../source/detail.js'
import {Hardware} from '../source/hardware.js'
import {planter} from '../source/windowbox.js'
import {patch} from '../source/projection.js'
import {capBolt} from '../source/instrument.js'

test('The two index windings cover a patch with no missing edges or sliver at the seam',()=>{
  for(const [w,h,n,m] of [[42,48,3,4],[11,12,3,4],[6,9,2,3],[94,24,47,12],[1,16,1,6],[23,7,14,4]]){
    for(const rev of [false,true]){
      const ids=patch(w,h,n,m,rev)
      assert.equal(ids.length,n*m*6)
      let area=0
      for(let j=0;j<ids.length;j+=3){
        const tri=ids.slice(j,j+3)
        const [a,b,c]=tri.map(k=>k%(w+1)),[u,v,t]=tri.map(k=>Math.floor(k/(w+1)))
        const signed=(b-a)*(t-u)-(c-a)*(v-u)
        assert.equal(Math.sign(signed),rev?-1:1)
        assert.ok(Math.max(u,v,t)<=h)
        area+=Math.abs(signed)
      }
      assert.equal(area,2*w*h)
      for(const corner of [0,w,h*(w+1),h*(w+1)+w])assert.ok(ids.includes(corner))
    }
  }
})
test('A moving window box retains stems and petals in every mode, with the original pollen at rest',()=>{
  const w={m:{},detail:new Detail(false)}
  const b=new Hardware(w),root=new T.Group()
  const prior=b.runner
  planter(b,-3.71,.9,.26,1,1,'#a54a37')
  assert.equal(b.runner,prior)
  b.flush(root)
  const selected=w.detail.variants.filter(({object})=>['cloth','floret'].includes(object.name))
  assert.equal(selected.length,2)
  for(const {object,fine,coarse} of selected){
    assert.ok(fine.index.count>5*coarse.index.count)
    assert.ok(coarse.index.count>1500)
    for(const name in fine.attributes)assert.equal(fine.attributes[name],coarse.attributes[name])
    for(const index of coarse.index.array)assert.ok(index<fine.attributes.position.count)
  }
  for(const grade of ['light','auto','fine']){
    for(const fixed of [false,true,false]){
      w.detail.update({fixed,zoom:1},grade,1)
      for(const {object,coarse,fine} of selected){
        assert.equal(object.visible,true)
        assert.equal(object.geometry,fixed?fine:coarse)
      }
    }
  }
})
test('A fastener retains both faces and both walls of the slot in the travelling view',()=>{
  const w={m:{},detail:new Detail(false)},b=new Hardware(w)
  capBolt(b,0,0,0,1,.031,.77)
  const part=b.part('copper'),[start,end,base,ids]=part.travel[0]
  assert.ok((end-start)>8*ids.length)
  const n=(17*17+34)
  for(const delta of [0,n]){
    for(const i of [0,16,288,289,322])assert.ok(ids.includes(i+delta))
  }
  assert.ok(base+Math.max(...ids)<part.p.length/3)
})
