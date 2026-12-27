import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {axes} from '../source/encrust.js'
import {crown} from '../source/coronula.js'
import {aimAt} from '../source/pin.js'

const skin=(x,a)=>[x,-4+.16*x+3.43*Math.cos(a),3.57*Math.sin(a)]
test('A follicle has distinct orthogonal tangents and an outward unit normal on either side',()=>{
  for(const a of [-1.43,.127,.5,1.191,1.677]){
    const {X,Y,Z,dx,da}=axes(skin,10.65,a)
    for(const p of [X,Y,Z])assert.ok(Math.abs(p.length()-1)<1e-9)
    assert.ok(X.clone().cross(Y).distanceTo(Z)<1e-9)
    assert.ok(Z.y*Math.cos(a)+Z.z*Math.sin(a)>.94)
    assert.ok(Math.abs(X.dot(Z))+Math.abs(Y.dot(Z))+Math.abs(X.dot(Y))<1e-8)
    assert.ok(dx>.9&&dx<1&&da>.26&&da<.31)
  }
})
test('The shell colony moves with the whale and shares an anchor between both inspection distances',()=>{
  const root=new T.Group(),lookout={},tex={close:{value:0}},variants=[]
  crown({detail:{add:(a,b)=>variants.push([a,b])},lookout,tex},root,skin)
  assert.equal(variants.length,1)
  const [patch,coarse]=variants[0]
  assert.strictEqual(patch.geometry.travel,coarse)
  assert.ok(coarse.index.count<patch.geometry.index.count/10)
  for(const g of [coarse,patch.geometry]){
    assert.ok(g.attributes.position.array.every(Number.isFinite))
    assert.ok(g.attributes.normal.array.every(Number.isFinite))
    assert.ok(g.index.array.every(i=>i<g.attributes.position.count))
  }
  const stage={lookout,keeper:{limbs:[{s:1}]}}
  const a=aimAt(stage,'barnacle',1)
  root.position.y=5.3
  const b=aimAt(stage,'barnacle',1)
  assert.ok(b.detail.height<b.height/2)
  assert.ok(Math.abs((b.y-a.y)-5.3)<1.e-6)
  assert.ok(Math.abs((b.detail.y-a.detail.y)-5.3)<1.e-6)
  assert.equal(b.x,a.x)
})
