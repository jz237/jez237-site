import test from 'node:test'
import assert from 'node:assert/strict'
import {Pipeline} from '../source/pipeline.js'
import {Congestion,motionScale,handoff} from '../source/cadence.js'

const pixels=3840*2160
test('The third credit only follows moving 4K views on fast displays',()=>{
  let next=0,complete=0
  const released=[]
  const q=new Pipeline({
    TIMEOUT_EXPIRED:1,
    fenceSync:()=>++next,
    clientWaitSync:(id,flags,timeout)=>{
      assert.equal(flags+timeout,0)
      return id>complete?1:0
    },
    deleteSync:id=>released.push(id),
    flush(){}
  })
  for(const [size,period,action,n] of [[pixels,0,true,2],[pixels,33,true,2],[pixels,16,false,2],
    [2560*1440,11,true,2],[pixels,1000/60,true,3]]){
    q.pace(size,period,action)
    assert.equal(q.limit,n)
  }
  q.mark(10);q.mark(26)
  assert.equal(q.full(42),false)
  q.mark(42)
  assert.equal(q.full(58),true)
  assert.equal(q.read(),48)
  complete=1
  q.pace(pixels,16,false)
  assert.ok(q.full(59))
  assert.deepEqual(released,[1])
  complete=2
  assert.ok(!q.full(60))
  assert.deepEqual(released,[1,2])
  assert.equal(q.slots.length,1)
})
test('A busy 4K display can use a 1080p scene while keeping full delivery and photo resolution',()=>{
  for(const scale of [.55,.7,.85,1])for(const nominal of [.58,.7,.79]){
    const r=motionScale(3840,2160,nominal,scale)
    assert.ok(r>=.5&&r<=nominal)
    assert.equal(handoff(3840,2160,false,false),1)
    assert.equal(handoff(3840,2160,true,true),1)
    assert.equal(handoff(3840,2160,true,false),.5)
    assert.equal(motionScale(1700,900,nominal,scale),nominal*scale)
  }
})
test('Headroom accumulates across intermittent scheduling jitter and resets on another full blockage',()=>{
  const c=new Congestion()
  for(let i=0;i<4;i++)c.observe(63,79,true)
  assert.ok(c.active)
  for(let i=0;i<295;i++)c.observe(0,17,true)
  c.observe(117,135,true)
  assert.equal(c.clear,0)
  for(let i=0;i<468;i++){
    if(i%108===107)c.observe(9,52,true)
    else c.observe(0,17,true)
    if(i<400)assert.ok(c.active)
  }
  assert.ok(!c.active)
})
