import test from 'node:test'
import assert from 'node:assert/strict'
import {Pipeline} from '../source/pipeline.js'
import {Congestion} from '../source/cadence.js'
import {Continuity} from '../source/continuity.js'
import {Journey} from '../source/world.js'
import {Lens} from '../source/lens.js'

function driver(){
  return {
    SYNC_GPU_COMMANDS_COMPLETE:123,TIMEOUT_EXPIRED:37147,
    count:0,completed:0,polls:0,flushes:0,freed:[],
    fenceSync(type,flags){
      assert.equal(type,123);assert.equal(flags,0)
      return ++this.count
    },
    clientWaitSync(token,flags,timeout){
      this.polls++
      assert.equal(flags,0);assert.equal(timeout,0)
      return token<=this.completed?37146:this.TIMEOUT_EXPIRED
    },
    deleteSync(token){this.freed.push(token)},
    flush(){this.flushes++}
  }
}
test('A single submission never polls the GPU. Only query a full queue with zero timeout',()=>{
  const gl=driver(),p=new Pipeline(gl)
  p.mark(1)
  assert.equal(p.full(27),false)
  assert.equal(gl.polls,0)
  p.mark(31)
  assert.equal(p.full(47),true)
  assert.equal(p.read(),46)
  assert.equal(p.read(),0)
  gl.completed=1
  assert.equal(p.full(52),false)
  assert.deepEqual(gl.freed,[1])
  for(let i=3;i<=203;i++){
    p.mark(i*30)
    gl.completed=i-1
    assert.equal(p.available(),undefined)
    assert.equal(p.slots.length,1)
  }
  assert.equal(gl.flushes,203)
  assert.equal(gl.freed.length,202)
})
test('A late driver returns a slot to the real page first, without blocking the event loop',async()=>{
  const gl=driver(),p=new Pipeline(gl),v=new Lens(),s=new Journey(),line=new Continuity()
  s.start()
  const scene={pipe:p,view:v,aspect:1.71,draw(){assert.fail('No frame while the page has priority')}}
  p.mark();p.mark()
  const credit=p.available()
  assert.equal(p.waiting,true)
  try{
    line.accept(scene,s,202)
    clearTimeout(line.id)
    gl.completed=2
    line.poll()
    assert.equal(line.extra,0)
    await credit
    assert.equal(p.waiting,false)
  } finally{line.rest()}
})
test('One burst of congestion cannot resize a scene. Repeated debt eventually clears',()=>{
  const state=new Congestion()
  for(let t=0;t<80;t++)assert.equal(state.observe(210,215,false),undefined)
  assert.equal(state.observe(412,144,true),undefined)
  for(let t=0;t<13;t++)assert.equal(state.observe(6,16,true),undefined)
  assert.equal(state.observe(198,170,true),undefined)
  assert.equal(state.observe(68,31,true),true)
  for(let t=0;t<363;t++)assert.equal(state.observe(3,17,true),undefined)
  assert.equal(state.active,true)
  let changed=0
  for(let t=0;t<100;t++)if(state.observe(6,17,true)===false)changed++
  assert.equal(changed,1)
  assert.equal(state.active,false)
})
test('Auto quality under transient graphics load still covers a missed page refresh',()=>{
  const v=new Lens(),s=new Journey(),line=new Continuity()
  s.start();v.period=1000/60
  try{
    line.accept({view:v,strain:true},s,0)
    assert.ok(line.next<21)
  }finally{line.rest()}
})
