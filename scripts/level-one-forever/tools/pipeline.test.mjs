import test from 'node:test'
import assert from 'node:assert/strict'
import {Pipeline,pixelLayer} from '../source/pipeline.js'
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
test('Only fresh moving 4K inputs on a slow display yield to the preceding swap',()=>{
  const gl=driver(),p=new Pipeline(gl)
  const x=3840*2160
  assert.equal(p.phase(x,33.33,.3,true),4)
  for(const age of [1,2.7,4.75,6,7.9])assert.equal(p.phase(x,33,age,true),4)
  for(const age of [8,12,31,72,Infinity,NaN])assert.equal(p.phase(x,33,age,true),0)
  for(const hz of [40,50,60,75,90,120,144,165,180,240])assert.equal(p.phase(x,1000/hz,0,true),0)
  assert.equal(p.phase(x,33,0,false),0)
  assert.equal(p.phase(2560*1440,33,0,true),0)
  assert.equal(gl.polls,0)
  assert.equal(p.read(),0)
})
test('A busy driver may take one fresh 4K pose, never a fifth, idle exposure or a prediction',()=>{
  const gl=driver(),p=new Pipeline(gl),x=3840*2160
  p.pace(x,16.67,true)
  p.mark(1);p.mark(18);p.mark(35)
  assert.equal(p.pending(46),true)
  assert.equal(p.pending(49),false)
  assert.equal(p.full(49),true)
  assert.equal(p.pending(76),true)
  p.pace(x,16.67,true,false)
  assert.equal(p.pending(49),true)
  p.pace(x,16.67,true)
  p.mark(51)
  assert.equal(p.pending(68),true)
  gl.completed=1
  assert.equal(p.pending(68),false)
  assert.deepEqual(gl.freed,[1])
  assert.ok(p.read()>=70)
  gl.completed=3
  assert.equal(p.pending(70),false)
  assert.deepEqual(gl.freed,[1,2])
  p.pace(x,33.33,true)
  assert.equal(p.pending(75),false)
  assert.deepEqual(gl.freed,[1,2,3])
  for(const [pixels,period,moving] of [[x,33,true],[x,16,false],[1920*1080,16,true],[x,NaN,true]]){
    p.pace(pixels,period,moving)
    assert.equal(p.limit,2)
    assert.equal(p.spare(80),false)
  }
})
test('Short waits only lower automatic shading when they repeatedly hold old work on a fast display',()=>{
  for(const [delay,old,period,live] of [[21,84,33.3,true],[0,86,16,true],[17,48,16,true],[27,77,16,false]]){
    const c=new Congestion()
    for(let i=0;i<200;i++)assert.equal(c.observe(delay,22,live,old,period),undefined)
    assert.equal(c.active,false)
  }
  const c=new Congestion()
  for(let i=0;i<200;i++)c.observe(20,18,true,i%14===0?79:48,16.66)
  assert.equal(c.active,false)
  for(let i=0;i<56;i++)c.observe(20,18,true,i%5===0?79:38,16.66)
  assert.equal(c.active,true)
  for(let i=0;i<690;i++)c.observe(19,18,true,i%6===0?73:38,16.66)
  assert.equal(c.active,true)
  for(let i=0;i<400;i++)c.observe(0,18,true,0,16.66)
  assert.equal(c.active,false)
})

test('Several deep waits in rapid succession release headroom on a fast 4K display',()=>{
  for(const period of [8.3,13.3,16.67,22]){
    const c=new Congestion()
    assert.equal(c.observe(100,105,true,138,period),undefined)
    assert.equal(c.observe(69,72,true,176,period),true)
    assert.equal(c.active,true)
    for(let i=0;i<8;i++)assert.equal(c.observe(81,97,true,165,period),undefined)
    for(let i=0;i<400;i++)assert.equal(c.observe(0,17,true,0,period),undefined)
    assert.equal(c.active,true)
    assert.equal(c.observe(0,18,true,0,period),undefined)
    assert.equal(c.observe(0,24,true,0,period),false)
    assert.equal(c.observe(100,105,true,138,period),undefined)
  }
})
test('Sustained moderate waits count towards relief before the fifth old marker',()=>{
  const c=new Congestion()
  for(let i=0;i<3;i++)assert.equal(c.observe(42,47,true,86,16.67),undefined)
  assert.equal(c.observe(42,47,true,86,16.67),true)
})
test('Page pauses, cold tabs, single stalls and 30 Hz transfers never add fast-display wait credit',()=>{
  for(const [wait,elapsed,old,period] of [[0,105,125,16],[48,53,52,16],[41,50,87,33],[47,51,98,0]]){
    const c=new Congestion()
    for(let i=0;i<200;i++)assert.equal(c.observe(wait,elapsed,true,old,period),undefined)
    assert.equal(c.active,false)
  }
  const one=new Congestion()
  assert.equal(one.observe(330,350,true,383,16),undefined)
  for(let i=0;i<30;i++)one.observe(0,16.7,true,0,16.7)
  assert.equal(one.observe(104,108,true,168,16),undefined)
  one.observe(0,1,false,0,16)
  assert.equal(one.observe(88,93,true,150,16),undefined)
  assert.equal(one.active,false)
})
test('Only a stable pixel era can be displayed without a 4K shader pass',()=>{
  const large=3840*2160
  for(const era of [0,1,2]){
    const s={era,goal:era}
    assert.equal(pixelLayer(s,{},large,true),era)
    assert.equal(pixelLayer(s,{},large,false),-1)
    assert.equal(pixelLayer(s,{},1920*1080,true),-1)
    assert.equal(pixelLayer(s,{compare:true},large,true),-1)
    assert.equal(pixelLayer(s,{fixed:true},large,true),-1)
    assert.equal(pixelLayer({...s,goal:era+.01},{},large,true),-1)
  }
  for(const era of [-1,.1,.99,1.01,2.4,3,3.99,4])
    assert.equal(pixelLayer({era,goal:era},{},large,true),-1)
})

test('Pixel art can continue without waiting on an old 3D queue',()=>{
  const gl=driver(),p=new Pipeline(gl)
  for(let i=0;i<3;i++)p.mark(5+i*16)
  p.pace(8294400,16,true,true,0)
  for(let i=0;i<50;i++){
    assert.equal(p.full(i*16+60),false)
    assert.equal(p.available(),undefined)
    p.mark(i*16+61)
  }
  assert.equal(gl.polls,0)
  assert.equal(gl.count,3)
  assert.equal(gl.flushes,3)
  assert.equal(p.read(),0)
  assert.equal(p.slots.length,3)
  assert.equal(p.phase(8294400,33,1,true),0)
  p.pace(8294400,16,true)
  assert.equal(p.full(1300),true)
  gl.completed=3
  assert.equal(p.full(1301),false)
  assert.deepEqual(gl.freed,[1])
  assert.equal(p.phase(8294400,33,1,true),4)
})

test('A held jump still gets a fresh pixel pose if the graphics queue is full',()=>{
  const gl=driver(),p=new Pipeline(gl),view=new Lens(),s=new Journey(),line=new Continuity()
  s.start()
  p.mark(1);p.mark(17);p.mark(33)
  p.pace(8294400,16,true,true,1)
  s.era=s.goal=1
  view.held=true;view.move=1;view.period=16
  let rendered=0
  const scene={pipe:p,view,aspect:16/9,draw(frame){assert.equal(frame.era,1);rendered++}}
  try{
    line.accept(scene,s,10)
    clearTimeout(line.id)
    line.when-=38
    line.poll()
    assert.equal(rendered,1)
    assert.equal(gl.count,3)
    assert.equal(gl.polls,0)
  }finally{line.rest()}
})

test('The graphics queue needs real 3D completions to restore extra smoothing',()=>{
  const state=new Congestion()
  for(let j=0;j<6;j++)state.observe(73,80,true,151,16)
  assert.equal(state.active,true)
  for(let j=0;j<2200;j++)state.observe(0,16.7,false,0,16.7)
  assert.equal(state.active,true)
  for(let j=0;j<420;j++)state.observe(0,16.7,true,0,16.7)
  assert.equal(state.active,false)
})
