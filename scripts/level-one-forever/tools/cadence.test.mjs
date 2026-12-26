import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Cadence,PresentationClock} from '../source/cadence.js'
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
