import test from 'node:test'
import assert from 'node:assert/strict'
import {Journey,lands} from '../source/world.js'
import {runway,extend,Continuity,confirm} from '../source/continuity.js'
import {Lens,macroLimit} from '../source/lens.js'
const play=()=>{const s=new Journey();s.start();s.era=s.goal=s.past=4;return s}
test('Stop short of a takeoff or a midair ability, even after a long pause',()=>{
  const s=play(),h=s.hero
  for(const t of lands){
    h.feet=t.i;h.x=t.r-.82;h.y=t.y;h.vx=6
    assert.equal(runway(s,1,false),6)
    h.x=t.l+.242;h.vx=-6
    assert.equal(runway(s,-1,false),6)
  }
  h.feet=0;h.x=2.68
  assert.equal(runway(s,1,false),6)
  h.feet=1;h.x=13.68
  assert.ok(runway(s,1,false)>36)
  h.feet=-1;h.jumps=1;h.carry=1;h.vy=2.4
  assert.equal(runway(s,1,false),6)
  h.carry=2
  assert.equal(runway(s,1,false),6)
  h.carry=3
  assert.ok(runway(s,1,false)<=7)
})
test('An older waiting frame never consumes a fresh jump or repeats a confirmed tick',()=>{
  for(const ahead of [0,2,5,6]){
    const s=play(),v=new Lens(),target=play()
    const shown={start:s.time,buffer:0,steps:12,move:1,held:false}
    for(let i=0;i<12;i++){
      target.tick(1/120,1,false)
      if(i<ahead)s.tick(1/120,1,false)
    }
    s.jump()
    const buffered=s.hero.buffer
    assert.ok(buffered>0)
    assert.equal(confirm(s,v,1.78,shown),true)
    assert.equal(s.time,target.time)
    assert.equal(s.hero.x,target.hero.x)
    assert.equal(s.hero.buffer,buffered)
    assert.equal(confirm(s,v,1.78,shown),false)
    s.tick(1/120,1,true)
    assert.equal(s.hero.jumps,1)
  }
})
test('Time slows progressively and remains bounded in every travel window',()=>{
  for(let cap=6;cap<196;cap++){
    let before=0
    for(let frame=0;frame<162;frame++){
      const steps=extend(cap,frame*2)
      assert.ok(steps>=before&&steps<=cap&&steps<=before+2)
      before=steps
    }
  }
})
test('The worker runs the same physics on an isolated clone and stops on inspection',()=>{
  const s=play(),copy=structuredClone(s)
  s.hero.x=copy.hero.x=13.45;s.hero.feet=copy.hero.feet=1
  const v=new Lens(),line=new Continuity()
  let draws=0
  const stage={view:v,draw(){draws++},aspect:1.9}
  v.move=1;v.held=true;v.period=1000/60
  const poll=()=>{
    clearTimeout(line.id)
    line.when=performance.now()-(draws+1)*16.67
    line.poll()
  }
  try{
    line.accept(stage,copy,102)
    for(let i=0;i<11;i++)poll()
    assert.ok(draws>=11)
    assert.equal(s.hero.x,13.45)
    for(let i=0;i<line.steps;i++)s.tick(1/120,v.move,v.held)
    assert.deepEqual(copy.hero,s.hero)
    assert.deepEqual(copy.events,s.events)
    assert.equal(copy.time,s.time)
    v.fixed=true
    line.accept(stage,structuredClone(s),117)
    assert.equal(line.id,null)
    assert.equal(line.snapshot,null)
    v.fixed=false;stage.limitedTransfer=true
    line.accept(stage,structuredClone(s),118)
    assert.ok(line.next>90)
  }finally{line.rest()}
})
test('The worker never fills a missed interval with a single time jump',()=>{
  const s=play(),v=new Lens(),line=new Continuity()
  s.phase='reveal'
  try{
    line.accept({view:v,aspect:1.8,draw(){}},s,100)
    clearTimeout(line.id)
    line.when=performance.now()-765
    line.poll()
    assert.ok(line.steps<=4)
    assert.ok(s.time<=4/120)
  }finally{line.rest()}
})
test('Second magnification holds both subjects and follows the short arc across pi',()=>{
  const s=play()
  for(const aspect of [.398,.7,1.78,2.04]){
    const v=new Lens(),detail={x:2.3,y:.83,z:-1.1,distance:.166,az:-3.11,el:.085,height:.026,width:.027}
    v.fixed=true;v.pin={x:2.1,y:.98,z:-1.15,distance:.614,az:3.121,el:.02,height:.447,width:.831,detail}
    const first=macroLimit(v.pin,aspect),last=macroLimit(detail,aspect)
    let h=Infinity
    for(let i=0;i<=140;i++){
      v.zoom=first*(last/first)**(i/140);v.frame(s,aspect,1/60,true)
      assert.ok(v.height<h&&v.azimuth>3.1&&v.azimuth<3.19)
      h=v.height
    }
    for(let key of ['x','y','z','distance'])assert.ok(Math.abs(v[key]-detail[key])<1e-6)
    assert.ok(Math.abs(v.height-Math.max(detail.height,detail.width/aspect))<1e-7)
  }
})
test('Magnification can finish during a blocked page with a frozen hero and no early exposure',()=>{
  const s=play(),v=new Lens(),line=new Continuity()
  const copy=structuredClone(s)
  const pin={key:'visor',x:1.74,y:1,z:1.18,distance:.6,width:.831,height:.447,az:.03,el:.16,
    detail:{x:1.62,y:1.17,z:1.225,az:.219,el:.143,height:.026,width:.027,distance:.166}}
  const aspect=16/9
  let renders=0
  v.fixed=true;v.period=1000/60;v.pin=pin;v.zoom=macroLimit(pin,aspect)
  v.frame(copy,aspect,1/60,true)
  v.zoom=macroLimit(pin.detail,aspect);v.frame(copy,aspect,1/60)
  const old=v.height
  const stage={view:v,aspect,draw(){
    renders++
    assert.equal(v.settled,false)
    assert.equal(copy.time,s.time)
    assert.equal(copy.ambient,s.time)
    assert.deepEqual(copy.hero,s.hero)
  }}
  try{
    line.accept(stage,copy,1010)
    for(let i=1;i<125&&line.snapshot;i++){
      clearTimeout(line.id)
      const now=performance.now()
      line.when=now-i*16.66
      line.last=now-16.66
      line.poll()
    }
    assert.ok(line.camera.height<old*.14)
    assert.equal(line.steps,0)
    assert.equal(line.snapshot,null)
    assert.ok(renders>46&&renders<121)
    assert.equal(line.camera.zoom,undefined)
    assert.equal(line.camera.pin,undefined)
    v.frame(copy,aspect,1/60)
    assert.equal(v.settled,true)
    line.accept(stage,structuredClone(s),1030)
    assert.equal(line.camera,null)
    assert.equal(line.snapshot,null)
    assert.ok(Number.isFinite(line.offset))
  }finally{line.rest()}
})
test('A 30 Hz handoff can fill the middle of a long refresh without taking more than two ticks',()=>{
  const s=play(),v=new Lens(),line=new Continuity()
  s.time=44;v.period=1000/30;v.move=1;v.held=false
  const stage={view:v,limitedTransfer:true,quality:'auto',w:3840,h:2160,aspect:16/9,draw(){}}
  try{
    for(const [key,value] of [['w',1690],['quality','fine'],['strain',true],['limitedTransfer',false]]){
      line.accept({...stage,[key]:value},structuredClone(s),100)
      assert.equal(line.middle,false)
    }
    const fresh=play()
    line.accept(stage,structuredClone(fresh),102)
    assert.equal(line.middle,false)
    const copy=structuredClone(s)
    line.accept(stage,copy,120)
    assert.equal(line.next,16)
    clearTimeout(line.id)
    line.when=performance.now()-20
    line.poll()
    assert.equal(line.steps,2)
    for(let k=0;k<2;k++)s.tick(1/120,v.move,v.held)
    assert.deepEqual(copy.hero,s.hero)
    assert.equal(copy.time,s.time)
    assert.ok(line.next>42)
    clearTimeout(line.id)
    line.when=performance.now()-58
    line.poll()
    assert.ok(line.steps>=4&&line.steps<=7)
    v.period=16.67
    line.accept(stage,structuredClone(s),144)
    assert.equal(line.middle,false)
  }finally{line.rest()}
})
test('A moving inspection has a separate clock on a slow 4K transfer and no catch-up jump',()=>{
  const state=play(),lens=new Lens(),line=new Continuity(),deltas=[]
  lens.period=1000/30;lens.fixed=true
  lens.pin={key:'gauge'}
  lens.frame=(s,aspect,dt)=>deltas.push(dt)
  const scene={view:lens,quality:'auto',aspect:16/9,limitedTransfer:true,w:3840,h:2160,draw(){}}
  try{
    line.accept(scene,structuredClone(state),20)
    assert.equal(line.next,16)
    assert.equal(line.middle,false)
    clearTimeout(line.id)
    line.last=line.when=performance.now()-256
    line.poll()
    assert.ok(deltas.length===1&&deltas[0]>.015&&deltas[0]<=.021)
    assert.ok(line.camera)
    assert.equal(line.steps,0)
    lens.settled=true
    line.accept(scene,structuredClone(state),32)
    assert.equal(line.camera,null)
    assert.equal(line.snapshot,null)
    assert.equal(line.id,null)
  }finally{line.rest()}
})

test('Leaving a held 30 Hz 4K view fills one gap before the next camera pose',()=>{
  const state=play()
  for(const [w,h,period,warm] of [[3840,2160,33.33,true],[3840,2160,16.67,false],[1920,1080,33.33,false]]){
    const lens=new Lens(),line=new Continuity(),deltas=[]
    lens.fixed=lens.settled=true;lens.period=period
    lens.frame=(s,a,t)=>deltas.push(t)
    const scene={view:lens,w,h,quality:'fine',aspect:16/9,draw(){}}
    try{
      line.accept(scene,structuredClone(state),1)
      lens.pin={key:'visor'};lens.settled=false
      const first=structuredClone(state)
      line.accept(scene,first,2)
      assert.equal(line.next===16,warm)
      clearTimeout(line.id)
      if(warm){
        line.when=line.last=performance.now()-17
        line.poll()
        assert.equal(line.extra,1)
        assert.equal(line.steps,0)
        assert.equal(first.time,state.time)
        assert.ok(deltas[0]>=.016&&deltas[0]<=.045)
      }
      line.accept(scene,structuredClone(state),3)
      assert.ok(line.next>period)
      assert.equal(line.camera,null)
      lens.settled=true
      line.accept(scene,structuredClone(state),4)
      assert.equal(line.id,null)
    }finally{line.rest()}
  }
})
test('One intermediate exposure of the changing sky leaves the journey frozen',()=>{
  for(const day of [false,true]){
    const s=play(),v=new Lens(),line=new Continuity(),frames=[]
    s.phase='end';s.stars=31;s.t=16;s.time=76
    s.aurora=!day;s.night=day?1:0
    v.fixed=v.settled=true;v.period=1000/30
    const scene={view:v,w:3840,h:2160,aspect:16/9,draw:q=>frames.push(q.night)}
    try{
      line.accept(scene,structuredClone(s),1)
      v.lighting=true;v.settled=false
      const copy=structuredClone(s)
      line.accept(scene,copy,2)
      assert.equal(line.next,16)
      clearTimeout(line.id)
      line.when=line.last=performance.now()-21
      line.poll()
      assert.ok(frames[0]>0&&frames[0]<1)
      assert.ok(Math.abs(s.night-frames[0])<.017)
      assert.equal(frames.length,1)
      assert.equal(line.snapshot,null)
      assert.equal(copy.time,s.time)
      assert.deepEqual(copy.hero,s.hero)
      assert.equal(line.camera,null)
      assert.equal(line.steps,0)
      const second=structuredClone(s)
      line.accept(scene,second,3)
      assert.equal(line.id,null)
      assert.equal(line.offset,0)
      assert.equal(second.ambient,s.time)
    }finally{line.rest()}
  }
})
test('A drag on a stationary wipe never inserts a new zoom exposure',()=>{
  const s=play(),v=new Lens(),line=new Continuity()
  v.fixed=v.settled=true;v.period=1000/30
  const scene={view:v,w:3840,h:2160,quality:'fine',aspect:16/9,draw(){}}
  try{
    line.accept(scene,structuredClone(s),1)
    v.pin={key:'lamp'};v.settled=false;v.compare=true
    line.accept(scene,structuredClone(s),2)
    assert.equal(line.id,null)
    assert.equal(line.snapshot,null)
  }finally{line.rest()}
})
