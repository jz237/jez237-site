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

function shellModels(){
  const root=new T.Group(),variants=[]
  crown({detail:{add:(patch,travel)=>variants.push(patch.geometry,travel)},lookout:{},tex:{close:{value:1}}},root,skin)
  return variants
}

test('Each of the twelve cups closes at one shared point with an outward normal',()=>{
  const a=new T.Vector3(),b=a.clone(),c=a.clone(),n=a.clone()
  for(const g of shellModels()){
    const {position,normal}=g.attributes,faces=g.index.array
    const degree=new Uint16Array(position.count)
    let smallest=Infinity
    for(let k=0;k<faces.length;k+=3){
      const i=faces[k],j=faces[k+1],h=faces[k+2]
      degree[i]++;degree[j]++;degree[h]++
      a.fromBufferAttribute(position,i)
      b.fromBufferAttribute(position,j).sub(a)
      c.fromBufferAttribute(position,h).sub(a)
      smallest=Math.min(smallest,b.cross(c).lengthSq())
    }
    assert.ok(smallest>0,'all triangles have area')
    const centers=[]
    for(let i=0;i<degree.length;i++)if(degree[i]>8){
      centers.push(degree[i])
      n.fromBufferAttribute(normal,i)
      assert.ok(n.z>.94)
      assert.ok(Math.abs(n.length()-1)<1e-6)
    }
    assert.equal(centers.length,12)
    assert.ok(Math.max(...centers)>=18)
  }
})

test('The valves have 48 separate growth surfaces on the close and travel meshes',()=>{
  for(const g of shellModels()){
    const {uv}=g.attributes,index=g.index.array
    const link=Uint32Array.from({length:uv.count},(_,i)=>i)
    const root=i=>{
      while(i!==link[i])i=link[i]=link[link[i]]
      return i
    }
    let mixed=0
    for(let k=0;k<index.length;k+=3){
      const i=index[k],j=index[k+1],h=index[k+2]
      const shell=uv.getX(i)<1.5
      if((uv.getX(j)<1.5)!==shell||(uv.getX(h)<1.5)!==shell)mixed++
      if(shell)continue
      const r=root(i)
      link[root(j)]=r
      link[root(h)]=r
    }
    assert.equal(mixed,0)
    const panels=new Map()
    for(let i=0;i<uv.count;i++)if(uv.getX(i)>1.5){
      const id=root(i),u=uv.getX(i)-2,v=uv.getY(i)
      const corners=(u===0||u===1)&&(v===0||v===1)
      panels.set(id,(panels.get(id)||0)+(corners?1:0))
    }
    assert.equal(panels.size,48)
    for(const count of panels.values())assert.equal(count,4)
  }
})
