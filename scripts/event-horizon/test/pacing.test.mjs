import assert from 'node:assert/strict'
import test from 'node:test'
import {sampleCount,nextFactor,stripLayout} from '../src/pacing.js'
import {Voyage} from '../src/course.js'

const frames=(fn)=>Array.from({length:sampleCount},(_,i)=>fn(i))

test('a short interruption cannot start an automatic resolution change',()=>{
  for(let start=0;start<=80;start+=10){
    const pauses=frames(i=>i>=start&&i<start+20?83.3:16.67)
    assert.equal(nextFactor(1,pauses),1)
    assert.equal(nextFactor(.89,pauses),.89)
  }
  assert.equal(nextFactor(1,frames(i=>i===60?700:16.67)),1)
})

test('sustained pressure and recovery keep the existing scale bounds',()=>{
  assert.equal(nextFactor(1,frames(()=>33)),.89)
  assert.equal(nextFactor(1,frames(i=>i%9===0?50:16.7)),.89)
  assert.equal(nextFactor(.51,frames(()=>40)),.51)
  assert.equal(nextFactor(.99,frames(()=>16.7)),1)
  assert.equal(nextFactor(.78,frames(()=>16.7)),.78+.035)
  assert.equal(nextFactor(.91,frames(()=>19)),.91)
})

test('one reusable workspace covers the canvas and every reflection',()=>{
  const hd=stripLayout(1920,1080,1024)
  assert.equal(hd.height,180)
  assert.deepEqual(stripLayout(1709,961,1024,hd),hd)
  const ultra=stripLayout(3840,2160,1024,hd)
  assert.equal(ultra.height,216)
  assert.deepEqual(stripLayout(1920,1080,1024,ultra),hd)
  for(const [w,h,env] of [[1919,1079,1024],[390,844,512],[799,461,512],[4095,721,1024],[2,2,1024]]){
    const buf=stripLayout(w,h,env)
    assert.equal(buf.width%2,0)
    assert.equal(buf.height%2,0)
    assert.ok(buf.width>=Math.max(w,env)&&buf.width<=4096)
    assert.ok(buf.height>=2&&buf.height<=4096)
  }
})

test('only the guided crossing can prepare and show the same 18-second pair',()=>{
  const v=new Voyage([])
  for(const [mode,start] of [['cinema',111],['film',411],['crossing',411]]){
    v.start(mode,start-2)
    v.paired=true
    assert.equal(v.splitStart,start)
    assert.equal(v.split,false)
    v.t=start
    assert.equal(v.split,true)
    v.t=start+18
    assert.equal(v.split,false)
    v.look={yaw:0}
    assert.equal(v.splitStart,Infinity)
    v.look=null
    v.paired=false
    assert.equal(v.splitStart,Infinity)
  }
})
