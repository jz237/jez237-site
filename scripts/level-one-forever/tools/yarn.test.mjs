import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {Yarn} from '../source/threadwork.js'
import {Detail} from '../source/detail.js'
import {limbKit} from '../source/outfit.js'
import {nap} from '../source/pile.js'
import {grains} from '../source/anthers.js'

const scene=mobile=>({m:{},tex:{},dynamic:[],detail:new Detail(mobile)})
function checkRange(g){
  const {start,count}=g.drawRange,indices=g.index.array
  const end=Math.min(indices.length,start+count)
  assert.ok(end>start&&end%3===0)
  let last=0
  for(let j=start;j<end;j++)last=Math.max(last,indices[j])
  assert.ok(last<g.attributes.position.count)
}

for(const plied of [true,false]){
  test('The moving lens keeps the end rings of each '+(plied?'plied thread':'loose fibre'),()=>{
    const w=scene(false),yarn=new Yarn(plied)
    const runs=55,n=53,sides=9,stride=plied?sides+1:sides
    for(let j=0;j<runs;j++){
      yarn.sew(n,t=>[j,t,t*.09],.00031,'#be9158',.25,sides)
    }
    const whole=yarn.idx.length
    assert.ok(whole>120000)
    const mesh=yarn.attach(w,new T.Group()),g=mesh.geometry
    const show=props=>{
      const lens={height:.57,zoom:20,fixed:true,...props}
      for(const update of w.dynamic)update({era:4},lens)
    }
    show({})
    assert.ok(mesh.visible)
    checkRange(g)
    assert.equal(g.drawRange.start,whole)
    const steps=Math.ceil(n/(plied?2:3)),row=Math.ceil(sides/2)*6
    assert.equal(g.drawRange.count,runs*steps*row)
    const elements=g.index.array
    for(let i=0;i<runs;i++){
      const start=whole+i*steps*row,a=(n+1)*stride*i
      assert.equal(elements[start],a)
      for(let j=0;j<steps;j++){
        const end=start+(j+1)*row
        const last=a+stride*Math.min((j+1)*(plied?2:3),n)
        assert.equal(elements[end-2],last+(plied?sides:0))
        assert.equal(elements[end-1],last+sides-1)
      }
    }
    for(const props of [{settled:true},{compare:true},{lighting:true},{height:.027}]){
      show(props)
      assert.deepEqual(g.drawRange,{start:0,count:whole})
      show({})
      assert.equal(g.drawRange.start,whole)
    }
    show({fixed:false})
    assert.equal(mesh.visible,false)
  })
}

test('Rolled edges share the same boot vertices and restore all sections before inspection',()=>{
  const w=scene(false),parts=Array.from({length:4},()=>new T.Group())
  limbKit(w,...parts,1)
  const entries=w.detail.variants.filter(({fine})=>fine.travel)
  assert.ok(entries.length)
  for(const {object,fine,coarse} of entries){
    for(const key in fine.attributes)assert.equal(fine.attributes[key],fine.travel.attributes[key])
    assert.ok(fine.travel.index.count<fine.index.count)
    assert.ok(coarse.index.count<fine.travel.index.count)
    for(const [zoom,fixed,grade,geometry] of [
      [1,false,'auto',coarse],[1,false,'fine',fine.travel],
      [1,true,'fine',fine],[1,false,'fine',fine.travel],
      [4,false,'fine',fine],[1,false,'light',coarse],[33,true,'light',fine]
    ]){
      w.detail.update({zoom,fixed},grade,1)
      assert.equal(object.geometry,geometry)
      checkRange(geometry)
    }
  }
})

for(const mobile of [false,true]){
  test('The '+(mobile?'phone':'desktop')+' ruff shares its root positions across both magnifications',()=>{
    const w=scene(mobile),root=new T.Group()
    const fur=nap(w,root),g=fur.g
    const sockets=root.children.find(o=>o.geometry.attributes.socket)
    const roots=sockets.geometry.attributes.socket
    assert.equal(roots.array.buffer,fur.startRadius.buffer)
    assert.ok(roots.count>800&&roots.count<g.instanceCount)
    assert.equal(roots.count,sockets.geometry.instanceCount)
    for(const height of [.03,.005,.03]){
      for(const update of w.dynamic)update({night:.3},{height,fixed:true})
      const near=height<.012
      assert.equal(sockets.visible,near)
      assert.equal(g.drawRange.count,near?(mobile?8:12)*6:24)
      checkRange(g)
    }
  })
}

test('A tilted anther and the carried pollen use bounded ellipsoids, one quad per solid',()=>{
  const w=scene(false),root=new T.Group(),head=new T.Group()
  const tip=[1,2,3],flower=[1,1.996,2.999]
  flower.anthers=[{tip,angle:.32,w:.0012,lean:.19,tilt:-.2}]
  grains(w,root,flower,head)
  const flowerDust=root.children[0].children[0]
  assert.equal(flowerDust.count,166)
  const view=new T.Matrix4(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
  for(const dust of [head.children[0],flowerDust]){
    assert.equal(dust.geometry.index.count,6)
    assert.ok(dust.count>0&&dust.count<=dust.instanceMatrix.count)
    for(let i=0;i<dust.count;i++){
      dust.getMatrixAt(i,view)
      view.extractBasis(a,b,c)
      // The vertex shader uses the longest axis to bound all three,
      // and the transpose of the orthogonal frame scaled by squared radii.
      const largest=Math.max(a.length(),b.length(),c.length())
      assert.ok(largest<.068&&Math.min(a.length(),b.length(),c.length())>.009)
      const p=new T.Vector3(.41,-.57,.44).normalize()
      const q=p.clone().applyMatrix3(new T.Matrix3().setFromMatrix4(view))
      assert.ok(q.length()<=largest)
      const unit=new T.Vector3(q.dot(a)/a.lengthSq(),q.dot(b)/b.lengthSq(),q.dot(c)/c.lengthSq())
      assert.ok(unit.distanceTo(p)<1.e-6)
      assert.ok(Math.abs(a.dot(b))+Math.abs(a.dot(c))+Math.abs(c.dot(b))<1.e-8)
    }
  }
})
