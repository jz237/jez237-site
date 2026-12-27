import test from 'node:test'
import assert from 'node:assert/strict'
import {stud} from '../source/stud.js'

for(const compact of [true,false])test('The bell screws have two solid lips and a through slot on '+(compact?'mobile':'desktop'),()=>{
  const g=stud(compact),{position:p,normal:n,color:c}=g.attributes
  for(const a of [p,n,c])assert.ok(a.array.every(Number.isFinite))
  assert.ok(g.userData.walk.length<g.index.count*.51)
  for(const indices of [g.index.array,g.userData.walk]){
    let top=0,bottom=0
    for(let i=0;i<indices.length;i+=3){
      const a=indices[i],b=indices[i+1],d=indices[i+2]
      assert.ok(d<p.count&&b<p.count&&a<p.count)
      const y=p.getY(a)
      assert.ok(Math.abs(y)>.049)
      assert.ok(y*p.getY(b)>0&&y*p.getY(d)>0)
      const dx=p.getX(b)-p.getX(a),dy=p.getY(b)-y
      const u=p.getX(d)-p.getX(a),v=p.getY(d)-y
      assert.ok(dx*v-dy*u>=-1e-9)
      if(p.getZ(a)>.2)top++
      if(p.getZ(a)<0)bottom++
    }
    assert.ok(top&&bottom)
  }
})
