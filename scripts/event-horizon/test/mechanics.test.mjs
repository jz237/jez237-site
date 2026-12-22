import assert from 'node:assert/strict'
import test from 'node:test'
import {makeFall,fromEvent,frame,photon,position,pair,dot,scale,plus,unit,M_SEC,SPIN,DEG,angles,angle,toDir} from '../src/kerr.js'
import {worldState,flightStep,coast,predict,push,station,drop,observeDrop,skyFactor} from '../src/dynamics.js'
import {state,norm2} from '../src/hamilton.js'
import {track,spread} from '../src/lantern-paths.js'
import {decodeTable,lookup} from '../src/tables.js'
import {readFileSync} from 'node:fs'
const f=makeFall()
const near=(a,b,eps=1e-8)=>assert.ok(Math.abs(a-b)<eps,a+' vs '+b)
test('rain tetrads and horizons',()=>{
  near(M_SEC*f.duration,240,.1)
  for(const r of [.4,.42,.72,1.6,1.604,3,5,8,10,30]){
    const E=f.atRadius(r),F=fromEvent(E)
    near(f.atTime(E.tau).r,r)
    const basis=[...F.basis,F.u]
    for(let i=0;i<4;i++)for(let j=0;j<4;j++)near(F.m.inner(basis[i],basis[j]),i===j?(i===3?-1:1):0)
    const k=photon(F,[0,0,-1])
    near(pair(k.p,k.k),0)
    near(pair(k.p,F.u),-1)
    near(norm2(worldState(F),F.a),-1)
    if(r>1.601){
      const Z=station(F)
      near(dot(Z.m.grad,Z.u),0)
      const q=Z.m.lower(Z.u)
      near(q[1]*Z.x[0]-q[0]*Z.x[1],0)
    }
  }
})
test('coast and proper clock',()=>{
  const F=fromEvent(f.atRadius(1.6))
  near(predict(F)*M_SEC,240,.1)
  const A=flightStep(F,.45),B=fromEvent(f.atTime(.45))
  near(A.F.r,B.r,1e-8)
  near(A.F.t,B.t,1e-8)
  near(A.F.psi,B.psi,1e-8)
})
test('one thousand seeded engine impulses inside',()=>{
  let seed=11307757
  const random=()=> (seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296
  let least=1
  for(let i=0;i<1000;i++){
    const r=.42+random()*1.179
    const F=fromEvent(f.atRadius(r))
    const dir=toDir(2*Math.PI*random(),Math.asin(2*random()-1))
    const A=push(F,dir,3.0*random()),B=flightStep(A,.00005,{dir,rate:random()*330})
    assert.ok(B.F.r<r)
    assert.ok(B.F.t>A.t)
    least=Math.min(least,r-B.F.r)
  }
  console.log('minimum radius decrease',least)
})
test('user drop is a timelike source seen at a retarded event',()=>{
  const F=station(fromEvent(f.atRadius(8)))
  const source=drop(F,9)
  const res=observeDrop({...F,t:F.t+.07},source)
  assert.ok(res&&res.em>source.t&&res.em<F.t+.07)
  assert.ok(res.r<F.r)
})
test('seven light cone intersections and 5 degree control',()=>{
  const data=readFileSync(new URL('../assets/geodesics.f64',import.meta.url))
  const table=decodeTable(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength))
  for(const [sec,s] of [[-3663,63],[-1465,42],[-183,12.8],[-46,3.2],[0,0],[54,3.3],[126,6.7],[198,11],[f.atRadius(.46).tau*M_SEC,27]]){
    near(spread(lookup(table,sec/M_SEC).lamps),s,sec===0?.05:.5)
  }
  near(spread(lookup(table,234/M_SEC).lamps),26.12698,.0001)
  const point=track([0],{h:.006,tol:1e-10})[0].pt
  const gs=[.86,.72,.57,.46,.42,.41,.37]
  point.forEach((p,i)=>near(p.g,gs[i],.005))
  assert.ok(spread(point)<.05)
  assert.ok(spread(track([0],{offset:5*DEG})[0].pt)>10)
})
