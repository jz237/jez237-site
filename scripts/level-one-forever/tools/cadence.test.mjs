import {macroMenu} from '../source/macro.js'
import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Prints,splitId} from '../source/prints.js'
import {Cadence,PresentationClock,Recovery,Delivery,TransferCheck,handoff} from '../source/cadence.js'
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

test('The four mixed frames suffice on a clearly fast or slow display',()=>{
  const slow=new TransferCheck(),fast=new TransferCheck()
  for(const [draw,wait] of [[5,49],[14,39],[10,4],[6,48]]){
    slow.observe(draw,wait);fast.observe(draw,4)
  }
  assert.ok(slow.limited&&!slow.uncertain)
  assert.ok(!fast.limited&&!fast.uncertain)
})
test('A cold mixed frame prompts a cheap confirmation without counting compilation as a transfer',()=>{
  const probe=new TransferCheck()
  for(const [draw,wait] of [[4,48],[29,51],[10,39],[6,4]])probe.observe(draw,wait)
  assert.ok(probe.uncertain&&!probe.limited)
  probe.observe(2,270)
  assert.equal(probe.slow,2)
  probe.observe(1,45)
  assert.ok(probe.limited&&!probe.uncertain)
})
test('Two long transfers in a busy warm-up cannot permanently lower resolution',()=>{
  const probe=new TransferCheck()
  for(const delay of [45,39,6,4])probe.observe(7,delay)
  assert.equal(probe.uncertain,true)
  probe.observe(1,4)
  assert.equal(probe.uncertain,false)
  assert.equal(probe.limited,false)
})

test('Quick UHD frames between intermittent delays keep the same buffers',()=>{
  const q=new Cadence()
  q.step=1000/30
  for(let i=0;i<450;i++){
    const slip=i%4===0
    assert.equal(q.observe(q.step,true,slip,slip?18:4,slip?39:16),undefined)
  }
  assert.equal(q.rank,0)
  // A real workload with no slack still calls for a smaller surface.
  for(let i=0;i<56;i++)q.observe(q.step,true,i%4===0,19,31)
  assert.equal(q.rank,1)
})

test('Deep UHD reductions recover promptly when draw and delivery have spare time',()=>{
  const q=new Cadence()
  for(let i=0;i<90;i++)q.observe(33,true,true,20,33)
  assert.equal(q.rank,3)
  for(let i=0;i<270;i++)q.observe(16.67,true,false,2.5,4)
  assert.equal(q.rank,2)
  for(let i=0;i<250;i++)q.observe(16.67,true,false,2.5,4)
  assert.equal(q.rank,1)
  for(let i=0;i<230;i++)q.observe(16.67,true,false,2.5,4)
  assert.equal(q.rank,1)
  for(let i=0;i<310;i++)q.observe(16.67,true,false,2.5,4)
  assert.equal(q.rank,0)
})

// Only the low bandwidth 4K path sends an image in four pieces.
test('The hidden motion surface goes idle and wakes briefly on real input',t=>{
  let now=51
  t.mock.method(performance,'now',()=>now)
  const target={ownerDocument:new EventTarget()}
  const p=new Prints(target)
  const signal=name=>target.ownerDocument.dispatchEvent(new Event(name))
  assert.equal(p.primed(),false)
  p.followInput()
  assert.equal(p.primed(),true)
  signal('keydown')
  now+=1319
  assert.equal(p.primed(),true)
  now+=2
  assert.equal(p.primed(),false)
  for(const type of ['pointerdown','pointermove','wheel','keydown']){
    signal(type)
    assert.equal(p.primed(),true)
    now+=412
    assert.equal(p.primed(),false)
  }
  signal('pointermove')
  const lifetime=p.listening.signal
  p.clear()
  assert.ok(lifetime.aborted)
  signal('pointermove')
  assert.equal(p.primed(),false)
})

test('Only a complete 4K picture can prime the preview, never a divider or partial picture',()=>{
  const saved=globalThis.document
  const target={ownerDocument:new EventTarget(),after(){this.displayed++},displayed:0}
  const p=new Prints(target)
  p.enabled=true
  try{
    globalThis.document={createElement:()=>({setAttribute(){},appendChild(){},remove(){},getContext(){return {transferFromImageBitmap(){}}}})}
    for(const compare of [true,false]){
      const v={fixed:true,settled:true,zoom:14,peekX:0,peekY:0,blur:false,sideL:0,sideR:4,divider:.32,compare}
      for(let index=0;index<4;index++){
        p.accept({index,split:splitId(v),image:{width:1920,height:1080}},v)
        assert.equal(p.primed(),index===3&&!compare)
      }
      p.clear()
      assert.equal(p.primed(),false)
    }
    assert.equal(target.displayed,2)
  }finally{
    if(saved)globalThis.document=saved
    else delete globalThis.document
  }
})

test('Macro requests during a change of era respect cancellation and graphics readiness',()=>{
  const saved=globalThis.document
  try{
    let focus=null
    const element=()=>({dataset:{},hidden:true,setAttribute(){},appendChild(){},addEventListener(){},focus(){focus=this.dataset.pin}})
    const tabs={macro:element(),subjects:element(),closer:element(),detailName:element()}
    globalThis.document={getElementById:k=>tabs[k],createElement:element,addEventListener(){}}
    const screen={view:{fixed:true},loaded:3}
    const game={phase:'out',era:1,goal:4}
    const m=macroMenu(screen,()=>game,()=>{},()=>{})
    m.toggle(true)
    game.era=4;m.update()
    assert.equal(m.open(),false)
    screen.loaded=5;m.update()
    assert.equal(m.open(),true)
    assert.equal(focus,'visor')
    assert.equal(tabs.closer.hidden,true)
    screen.aspect=1.77
    screen.view.zoom=57
    screen.view.pin={key:'visor',width:.831,height:.447,detail:{width:.027,height:.026,label:'Sea spray'}}
    m.hide()
    assert.equal(tabs.closer.hidden,false)
    assert.equal(tabs.detailName.textContent,'Sea spray')
    m.dive()
    assert.ok(screen.view.zoom>950)
    assert.equal(tabs.detailName.textContent,'Visor')
    m.toggle()
    assert.equal(tabs.closer.hidden,true)
    m.leave()
    for(const stop of ['leave','error','goal','compare','repeat']){
      game.era=2
      m.toggle(true)
      if(stop==='leave')m.leave()
      if(stop==='repeat')m.toggle(true)
      if(stop==='error')screen.error='No WebGL'
      if(stop==='goal')game.goal=1
      if(stop==='compare')screen.view.compare=true
      m.update()
      game.era=game.goal=4;screen.error='';screen.view.compare=false
      m.update()
      assert.equal(m.open(),false,stop)
    }
  }finally{
    if(saved)globalThis.document=saved
    else delete globalThis.document
  }
})

test('A run of very slow 4K handoffs prompts a smaller preview, never a lone long timer',()=>{
  const cold=new TransferCheck()
  cold.observe(2,166);cold.observe(4,260)
  cold.observe(5,75)
  assert.equal(cold.limited,false)
  cold.observe(3,140)
  assert.ok(cold.limited)
  const busy=new TransferCheck()
  for(const delay of [7,310,8,470,97,11,315])busy.observe(4,delay)
  assert.ok(!busy.limited)
})

test('A missed 4K probe can recover during an orbit with outlying transfers',()=>{
  const d=new Delivery(),pixels=3840*2160
  const sample=[[5,5],[3,160],[5,148],[4,196],[43,245],[4,4],[5,149],[3,153],[4,101]]
  sample.forEach(([cost,ms],i)=>assert.equal(d.observe(ms,cost,pixels,true),i===8))
  assert.equal(d.limited,true)
  assert.equal(handoff(3840,2160,d.limited,true),1)
})

test('Separate delays, paused screens and high render costs do not select the slow path',()=>{
  const d=new Delivery(),pixels=3840*2160
  for(let i=0;i<11;i++){
    for(const [delay,cpu] of [[196,7],[150,10],[29,27],[39,38],[260,111],[13,4],[9,5],[11,6],[44,4],[32,4],[34,4]])assert.equal(d.observe(delay,cpu,pixels,true),false)
    d.observe(71,4,pixels,false)
  }
  for(let n=0;n<6;n++){
    for(let j=0;j<4;j++)assert.equal(d.observe(147,3,pixels,true),false)
    assert.equal(d.observe(150,6,pixels,false),false)
  }
  assert.ok(!d.limited)
})

// During a busy page task the worker can complete a frame and move the
// simulation clock forward between two real browser callbacks.
test('Worker replies between 30 Hz refreshes cannot change the display clock',()=>{
  const c=new Cadence()
  for(let i=0;i<310;i++){
    c.pulse(1000*i/30)
    if(i%4===2)c.observe(14.1,false,false,3)
    c.observe(i%4===2?19.23:1000/30,false,false,3)
  }
  assert.ok(Math.abs(c.step-1000/30)<.01)
})
test('A missed callback during a 60 Hz crossing keeps the existing motion budget',()=>{
  const c=new Cadence()
  for(let i=0;i<43;i++)c.pulse(i*1000/60)
  for(let i=1;i<=210;i++)c.pulse(700+i*1000/30,false)
  assert.ok(Math.abs(c.step-1000/60)<.01)
})
test('A full run of quicker browser callbacks corrects a slow starting estimate',()=>{
  const c=new Cadence()
  for(let i=0;i<43;i++)c.pulse(i*1000/30)
  for(let i=1;i<=8;i++)c.pulse(1400+i*1000/60,false)
  assert.ok(Math.abs(c.step-1000/30)<.01)
  for(let i=9;i<=45;i++)c.pulse(1400+i*1000/60,false)
  assert.ok(Math.abs(c.step-1000/60)<.01)
})
test('Short timing fluctuations during play leave the estimate alone',()=>{
  const c=new Cadence()
  for(let i=0;i<43;i++)c.pulse(i*1000/30)
  let t=1400
  for(let i=0;i<110;i++)c.pulse(t+=i%5===0?11.11:i%7===0?87:33.3,false)
  assert.ok(Math.abs(c.step-1000/30)<.01)
})
test('Recheck a change of display speed on the next light section',()=>{
  const c=new Cadence()
  for(let i=0;i<43;i++)c.pulse(i*1000/60)
  for(let i=1;i<=84;i++)c.pulse(700+i*1000/30,true)
  assert.ok(Math.abs(c.step-1000/30)<.01)
})
test('The original browser timestamp can train the display clock at common refresh rates',()=>{
  for(const hz of [30,40,48,50,60,72,75,90,120,144]){
    let now=0
    const c=new Cadence()
    for(let i=0;i<120;i++){
      now+=(i%8===0?2:1)*1000/hz
      c.pulse(Math.round(10*now)/10)
      c.observe(7,false,false,3)
    }
    assert.ok(Math.abs(c.step-1000/Math.min(90,hz))<.15,String(hz))
  }
})
