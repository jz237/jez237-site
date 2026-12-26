import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Prints,splitId} from '../source/prints.js'
import {Cadence,PresentationClock,Recovery,Delivery,handoff} from '../source/cadence.js'
test('Temporarily reuse projections after a missed frame, never in Inspect',()=>{
  const r=new Recovery()
  assert.equal(r.step(16,16.7,false,4,true),false)
  assert.equal(r.step(34,16.7,false,4,true),true)
  for(let i=0;i<8;i++)assert.equal(r.step(16.8,16.7,false,3,true),true)
  assert.equal(r.step(16,16.7,false,4,true),false)
  assert.equal(r.step(17,16.7,true,4,true),true)
  assert.equal(r.step(80,16.7,true,110,false),false)
  assert.equal(r.step(33.3,33.3,false,7,true),false)
})
for(let hz of [30,50,60,90,120,144]){
  test('Adapts to a '+hz+' Hz display with intermittent interruptions',()=>{
    const q=new Cadence()
    for(let i=0;i<120;i++)q.observe((i%14===8?2:1)*1000/hz,false,false,0)
    for(let i=0;i<900;i++)q.observe(i%138===94?109:1000/hz,true,false,3)
    assert.equal(q.rank,0)
  })
}
test('Sustained pressure reduces shading but brief relief does not change it back',()=>{
  const q=new Cadence()
  let changes=[]
  const run=(frames,ms,busy)=>{for(let i=0;i<frames;i++){const f=q.observe(ms,true,busy,busy?23:3);if(f)changes.push(f)}}
  run(90,33.3,true)
  assert.deepEqual(changes,[.85,.7,.55])
  run(272,16.7,false)
  assert.equal(changes.length,3)
  run(560,16.7,false)
  assert.deepEqual(changes,[.85,.7,.55,.7])
})
test('One poor interval between two good intervals keeps the same buffers',()=>{
  const q=new Cadence()
  const run=(bad)=>{for(let i=0;i<49;i++)q.observe(16.7,true,i<bad,2.5)}
  run(0);run(22);run(0);run(18);run(0)
  assert.equal(q.rank,0)
  run(18);run(17)
  assert.equal(q.rank,1)
})
test('A late worker cannot use a whole jump window before the next picture',()=>{
 const clock=new PresentationClock()
 let time=0
 for(let i=0;i<24;i++)time+=clock.advance(1/60,13,16.7,true)
 assert.ok(Math.abs(time-.05)<1e-8)
 assert.equal(clock.advance(1/60,14,16.7,true),1/60)
 assert.equal(clock.advance(.187,15,16.7,true),.05)
})
test('Common display rates advance one real second without drift',()=>{
 for(const fps of [30,50,60,90,120,144]){
   const clock=new PresentationClock()
   let t=0
   for(let i=0;i<fps;i++)t+=clock.advance(1/fps,i,1000/fps,true)
   assert.ok(Math.abs(t-1)<1e-9)
 }
})

test('Only persistent large-buffer transfer delays reduce output in motion',()=>{
  const d=new Delivery(),big=3840*2160
  for(let j=0;j<21;j++){
    assert.equal(d.observe(46,2,big,false),false)
    assert.equal(d.observe(54,37,big,true),false)
    assert.equal(d.observe(115,2,big,true),false)
    assert.equal(d.observe(14,2,big,true),false)
    assert.equal(d.observe(39,2,1920*1080,true),false)
  }
  for(let j=0;j<5;j++)assert.equal(d.observe(41,3,big,true),false)
  assert.equal(d.observe(12,2,big,true),false)
  for(let j=0;j<6;j++)assert.equal(d.observe(44,2,big,true),j===5)
  assert.equal(d.observe(42,2,big,true),false)
  assert.equal(handoff(3840,2160,true,true),1)
  assert.equal(handoff(3840,2160,false,false),1)
  assert.equal(handoff(2400,1440,true,false),1)
  const down=handoff(3840,2160,true,false)
  assert.ok(down===.5)
})

test('Only panels for the current comparison reach the screen',()=>{
  const prints=new Prints({})
  prints.enabled=true
  const v={fixed:true,settled:true,compare:true,sideL:1,sideR:4,zoom:15.9,peekX:0,peekY:0,blur:true,divider:.415}
  const id=splitId(v)
  assert.equal(prints.fits(v,id),true)
  for(const change of [{sideL:2},{sideR:0},{zoom:2.3},{divider:.437},{fixed:false},{peekX:.16},{settled:false},{compare:false},{blur:false}]){
    let closed=0
    const part={index:0,split:id,image:{close(){closed++}}}
    prints.accept(part,{...v,...change})
    assert.equal(closed,1)
    assert.equal(prints.wall,null)
  }
  assert.equal(prints.fits(v,null),false)
  assert.equal(prints.fits({...v,compare:false},null),true)
})

test('A cancelled print discards late pieces instead of displaying a partial frame',()=>{
  const prints=new Prints({})
  prints.enabled=true
  const v={fixed:true,settled:true,compare:false}
  let closed=0
  for(const index of [1,3,2]){
    prints.accept({index,split:null,image:{close(){closed++}}},v)
  }
  assert.equal(prints.wall,null)
  assert.equal(closed,3)
})
