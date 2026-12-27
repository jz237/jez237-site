import {strict as assert} from 'node:assert'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {Projection,capacity,nextPicture,FrameSpacing,refreshPeriod,displayFactor} from '../src/projection.js'
import {Voyage} from '../src/course.js'
import {Narrator,cueAt,readings} from '../src/guide.js'
import {decodeTable} from '../src/tables.js'

test('the reserve is bounded by duration and RGBA pixel storage',()=>{
  const dt=1000/60
  assert.equal(capacity(1920,1080,dt),24)
  assert.equal(capacity(3840,2160,dt),6)
  assert.equal(capacity(1920,1080,dt,true),64)
  assert.equal(capacity(3840,2160,dt,true),16)
  for(const hz of [50,60,75,90,120,144,165,240])
    for(const [w,h] of [[1920,1080],[1440,900],[3840,2160],[4096,2048],[1080,1920],[800,600]]){
      const limit=capacity(w,h,1000/hz)
      assert.ok(limit*4*w*h<=192*1024*1024)
      assert.ok((limit-1)/hz<=.4)
    }
})

test('Auto bases its decision on ten windows of displayed pictures',()=>{
  const periods=Array(10).fill(1000/60)
  assert.equal(displayFactor(.89,periods),.925)
  assert.equal(displayFactor(1,periods),1)
  assert.equal(displayFactor(1,Array(10).fill(1000/30)),1)
  for(let i=0;i<7;i++)periods[i]=58
  assert.equal(displayFactor(1,periods),1)
  periods[7]=58
  assert.equal(displayFactor(1,periods),.89)
  assert.equal(displayFactor(1,periods,2),.89)
  assert.equal(displayFactor(1,periods,3),1)
  assert.equal(displayFactor(1,Array(10).fill(40),14),1)
  assert.equal(displayFactor(.51,periods),.51)
})

test('desktop Auto changes the amount prepared without changing the active picture',()=>{
  const p=Object.assign(Object.create(Projection.prototype),{
    app:{factor:1,w:1920,h:1080},extended:true,disabled:false,visible:true,
    epoch:11,key:'guided',fullReserve:64,smallReserve:24,bound:64,periods:[],queued:0
  })
  const check=(ms,depth)=>{
    p.queued=depth
    p.periods=Array(10).fill(ms)
    assert.equal(p.balanceReserve(),true)
    assert.equal(p.periods.length,0)
    assert.equal(p.epoch,11)
    assert.deepEqual(p.app,{factor:1,w:1920,h:1080})
    return p.bound
  }
  assert.equal(check(42,9),64)
  assert.equal(check(61,0),24)
  assert.equal(check(34,17),24)
  assert.equal(check(16.7,3),24)
  for(const next of [32,40,48,56,64,64])assert.equal(check(16.7,p.bound-3),next)
  p.key=null
  p.visible=false
  p.view=()=>null
  assert.equal(p.balanceReserve(),false)
  p.view=()=>'guided'
  assert.equal(p.balanceReserve(),true)
  p.extended=false
  assert.equal(p.balanceReserve(),false)
  p.extended=true
  p.disabled=true
  assert.equal(p.balanceReserve(),false)
})

test('missed refreshes do not halve the measured rate on a fast display',()=>{
  for(const hz of [50,60,75,90,120,144,165,240]){
    const expected=1000/hz
    const frames=Array.from({length:12},(_,i)=>i%3===0?2*expected:expected+(i%2?.05:-.05))
    assert.ok(Math.abs(refreshPeriod(frames)-expected)<.01)
  }
})

test('a busy startup can begin with no clean refreshes and then learn a faster display',()=>{
  for(const initial of [[],[8.33,16.67,16.67],[16.67,16.67,16.67,16.67,16.67]]){
    const messages=[],v={t:0},app={v,w:1280,h:720,gpu:{gl:{}}}
    const p=Object.assign(Object.create(Projection.prototype),{
      app,ready:true,worker:{postMessage:x=>messages.push(x)},pump(){},warm:[],
      view:()=>'film',extended:true,epoch:0,fences:[],source:{classList:{remove(){}}}
    })
    let now=0
    const tick=dt=>{
      now+=dt
      v.t=now/1000
      p.show(now,dt)
      assert.ok(!p.disabled)
    }
    for(const dt of initial)tick(dt)
    for(let i=0;i<5&&!p.key;i++)tick(67)
    assert.equal(p.key,'film')
    assert.equal(messages.length,1)
    assert.ok(now-p.warmingSince<307)
    if(!initial.length)assert.ok(Math.abs(p.step-1000/60)<.01)
    for(let i=0;i<18;i++)tick(1000/120)
    assert.ok(Math.abs(p.step-1000/120)<.01)
    assert.equal(p.bound,capacity(1280,720,p.step,true))
    assert.equal(messages.length,1)
    p.stop()
    tick(67)
    assert.equal(p.key,null)
    assert.equal(p.warmingSince,now)
    p.stop()
    assert.equal(p.warmingSince,null)
    assert.equal(p.warm.length,0)
  }
})

test('short interruptions drain real frames without gaps or repeated film times',()=>{
  for(const hz of [50,59.94,60,75,90,120,144]){
    const step=1000/hz,limit=capacity(1920,1080,step)
    let through=limit*step,stamp=step
    for(let i=0;i<600;i++){
      stamp+=step*(i===150?Math.min(limit-2,Math.round(hz*.333)):1)
      while(through<stamp+(limit-1)*step-.01){
        const at=nextPicture(stamp+2,through,stamp,step)
        assert.ok(Math.abs(at-through-step)<.001)
        through=at
      }
      assert.ok(through-stamp<=step*limit+.001)
    }
    const later=through+10*step
    assert.ok(nextPicture(later+step*.3,through,later,step)>=later-.001)
    assert.ok(nextPicture(later+step*.8,through,later,step)>=later+step-.001)
  }
})

test('the three back-to-back delays at 10:03 fit the desktop HD reserve',()=>{
  const dt=1000/60
  const bound=capacity(1920,1080,dt,true)
  const {send,tick,images,released}=displayHarness()
  send({epoch:1,start:true,w:1920,h:1080})
  const sendAt=(id,at)=>send({epoch:1,at,step:dt,bound,image:{id,close:()=>released.push(id)}})
  // One refresh can fall just inside the leading edge of the interruption.
  for(let i=0;i<bound-2;i++)sendAt(i,i*dt)
  const holds=[[0,333.3],[366.6,333.4],[733.3,283.5]]
  // Include both short gaps. No new pictures arrive during the cluster.
  const end=holds.at(-1)[0]+holds.at(-1)[1]
  for(let i=0;i*dt<end;i++){
    tick(i*dt)
    assert.equal(images.length,i+1)
    assert.equal(images[i],i)
  }
  const through=(images.length-1)*dt
  const wake=nextPicture(end,through,through,dt)
  const count=images.length
  sendAt(count,wake)
  tick(through+dt)
  assert.equal(images.length,count+1)
  assert.deepEqual(released,[])
})

const read=(name,n)=>{
  const data=readFileSync(new URL('../assets/'+name+'.f64',import.meta.url))
  return decodeTable(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),n)
}
const rows=read('geodesics'),tables={approach:read('approach'),station:read('station',59)}
test('preparing future pictures leaves the original clock and camera untouched',()=>{
  const v=new Voyage(rows,tables),check=new Voyage(rows,tables)
  const future=Object.create(v)
  for(const options of [
    {comfort:false,paired:false,aspect:16/9},
    {comfort:true,paired:true,aspect:9/16},
    {comfort:false,paired:true,aspect:1.8,grid:true,trueLight:true,disk:false}
  ]){
    for(const view of [v,check]){
      view.start('film',0)
      Object.assign(view,options)
    }
    for(const t of [0,.375,9,66,120,160,220,275.9,289.95,359.98,410.72,419.93,428.82,563,610.58,659.82,719.5]){
      v.seek(t)
      v.updateLook(0)
      const current=v.camera,baseline=v.scene()
      for(const lead of [1/60,.16,.3333,.4,.73,1.05]){
        future.t=Math.min(t+lead,720)
        future.camera=future.guide()
        check.seek(t+lead)
        check.updateLook(0)
        const ff=future.scene(),expected=check.scene()
        // Frame metrics contain closures. Compare their data, including
        // the tetrad, redshifts, lamp positions and secondary camera.
        assert.equal(JSON.stringify(ff),JSON.stringify(expected))
        assert.equal(v.t,t)
        assert.equal(v.camera,current)
        assert.equal(JSON.stringify(v.scene()),JSON.stringify(baseline))
      }
    }
  }
})
test('a fast monitor can present slower full-detail renders at their measured pace',()=>{
  for(const hz of [90,120,144,165,240]){
    const step=1000/hz
    const timing=new FrameSpacing()
    // One frame short of the target allows normal pacing with a
    // negligible refill cost. An empty reserve has a larger correction.
    const ahead=58
    let total=0
    for(let i=0;i<480;i++){
      const slots=timing.next(22,step,ahead,64)
      if(i>=120)total+=slots*step
    }
    assert.ok(Math.abs(total/360-22)<1)
  }
})

test('render submission leaves the display compositor room under load',()=>{
  const draws=[],deleted=[]
  let ready=0
  const gl={
    TIMEOUT_EXPIRED:1,WAIT_FAILED:2,ALREADY_SIGNALED:3,SYNC_GPU_COMMANDS_COMPLETE:4,
    clientWaitSync(f,flags,timeout){
      assert.equal(flags,0)
      assert.equal(timeout,0)
      return f.id<=ready?this.ALREADY_SIGNALED:this.TIMEOUT_EXPIRED
    },
    deleteSync:f=>deleted.push(f.id),
    fenceSync:()=>({id:draws.length}),
    flush(){}
  }
  const p=Object.assign(Object.create(Projection.prototype),{
    app:{gpu:{gl},v:{t:0}},fences:[],warm:[],key:'film',view:()=>'film',time:0,
    origin:performance.now(),step:1000/60,bound:64,fullReserve:64,spacing:new FrameSpacing(),
    source:{classList:{remove(){}}},send:t=>draws.push(t)
  })
  p.through=p.stamp=p.origin
  const pump=()=>{
    p.submitted=-Infinity
    p.pump()
    clearTimeout(p.timer)
  }
  for(let i=0;i<12;i++)pump()
  assert.equal(draws.length,4)
  assert.deepEqual(deleted,[])
  ready=2
  for(let i=0;i<8;i++)pump()
  assert.equal(draws.length,6)
  assert.deepEqual(deleted,[1,2])
  // A healthy reserve must leave the GPU more room for composition.
  ready=6
  p.stamp=performance.now()
  p.through=p.stamp+40*p.step
  p.spacing.period=.7
  for(let i=0;i<8;i++)pump()
  assert.equal(draws.length,9)
  assert.deepEqual(deleted,[1,2,3,4,5,6])
  assert.equal(p.fences.length,3)
  // Near parity, a fourth in-flight picture can break a plateau.
  p.spacing.period=1
  for(let i=0;i<8;i++)pump()
  assert.equal(p.fences.length,4)
  assert.equal(draws.length,10)
  ready=10
  p.spacing.period=1.2
  for(let i=0;i<6;i++)pump()
  assert.equal(p.fences.length,2)
  assert.equal(draws.length,12)
  p.stop()
  assert.deepEqual(deleted,[1,2,3,4,5,6,7,8,9,10,11,12])
  pump()
  assert.equal(draws.length,12)
})

test('the first syllable is scheduled, seekable and cancellable across a busy frame',()=>{
  const starts=[],stops=[],levels=[]
  const gain={value:0,setTargetAtTime(...args){levels.push(args)},cancelScheduledValues(){}}
  const ctx={state:'running',currentTime:10,
    createBufferSource:()=>({connect:g=>g,start:(...a)=>starts.push(a),stop:t=>stops.push(t)}),
    createGain:()=>({gain,connect(){}})
  }
  const voice=new Narrator({ctx,muted:false},'test')
  voice.enabled=true
  voice.buffer={}
  const v=new Voyage(rows,tables)
  v.start('film',3.2)
  voice.sync(v,true)
  assert.equal(starts.length,0)
  v.t=3.45
  ctx.currentTime=10.25
  const first=readings.film[0]
  assert.equal(voice.sync(v,true),1)
  assert.deepEqual(starts,[[10.5,first.offset,first.duration]])
  assert.equal(levels[0][1],10.5)
  assert.equal(voice.current,null)
  assert.equal(cueAt(v),null)
  ctx.currentTime=10.58
  v.t=3.78
  assert.ok(voice.sync(v,true)<1)
  assert.equal(voice.current.cue,first)
  assert.equal(cueAt(v),first)
  assert.equal(starts.length,1)
  voice.sync(v,false)
  assert.equal(voice.current,null)
  v.t=6.71
  voice.sync(v,true)
  assert.equal(starts.length,2)
  voice.sync(v,false)
  assert.equal(stops.at(-1),ctx.currentTime)
  v.t=3.95
  voice.sync(v,true)
  assert.deepEqual(starts.at(-1),[10.58,first.offset+.25,first.duration-.25])
  voice.stop()
  for(const mode of ['cinema','crossing','station']){
    v.start(mode,readings[mode][0].at-.23)
    voice.sync(v,true)
    assert.equal(voice.playback,null)
  }
})
function displayHarness(){
  const images=[],released=[],events=[]
  let callback
  const self={performance:{timeOrigin:0,now:()=>0},
    requestAnimationFrame:fn=>{callback=fn;return 1},cancelAnimationFrame:()=>{callback=null},
    postMessage:x=>events.push(x)}
  self.self=self
  runInNewContext(readFileSync(new URL('../src/projector-worker.js',import.meta.url),'utf8'),self)
  const canvas={getContext:()=>({transferFromImageBitmap:image=>images.push(image.id)})}
  const send=data=>self.onmessage({data})
  send({canvas})
  assert.ok(events[0].ready)
  return {send,canvas,images,released,events,tick:t=>callback(t),get callback(){return callback}}
}
test('a slow but responsive display stays active without altering the measurement window',()=>{
  const {send,tick,events}=displayHarness()
  send({epoch:7,start:true,w:1280,h:720})
  for(let i=0;i<13;i++){
    const at=125*i
    send({epoch:7,at,step:1000/60,bound:10,image:{id:i,close(){}}})
    tick(at)
  }
  assert.ok(events.some(e=>e.alive&&e.epoch===7))
  assert.deepEqual(events.filter(e=>e.lit).map(e=>e.period),[null,125])
})
test('the display owns only the active take and presents complete images once',()=>{
  const worker=displayHarness()
  const {send,canvas,images,released,tick}=worker
  const put=(id,at,epoch=1)=>send({epoch,at,step:10,bound:4,image:{id,close:()=>released.push(id)}})
  send({epoch:1,start:true,w:1920,h:1080})
  put('a',10)
  put('c',30)
  put('b',20)
  put('duplicate',20)
  tick(10)
  tick(20)
  put('stale',10)
  put('d',40)
  tick(41)
  put('e',50)
  send({stop:true})
  assert.equal(worker.callback,null)
  assert.deepEqual(images,['a','b','d'])
  assert.deepEqual(released,['duplicate','stale','c','e'])
  send({epoch:2,start:true,w:1280,h:720})
  put('late',60)
  put('g',80,2)
  put('f',70,2)
  tick(61)
  tick(69)
  tick(80)
  assert.deepEqual(images,['a','b','d','f','g'])
  assert.equal(released.at(-1),'late')
  assert.equal(canvas.width,1280)
  assert.equal(canvas.height,720)
})
test('during sustained contention the available full-size frames keep regular deadlines',()=>{
  const step=1000/60
  const run=(cost,adaptive=true)=>{
    let now=0,last=0,through=0
    const slots=[],spacing=new FrameSpacing()
    for(const ms of cost){
      now=Math.max(now+ms,through-61*step)
      const stamp=Math.floor(now/step)*step
      let due=nextPicture(now,through,stamp,step)
      if(adaptive){
        const count=spacing.next(now-last,step,(through-now)/step,64)
        due=Math.max(due,through+count*step)
      }
      slots.push(Math.round((due-through)/step))
      last=now
      through=due
    }
    return slots
  }
  const steady=Array.from({length:3600},(_,i)=>4+Math.sin(i*3)*.5)
  for(const times of [steady,steady.map((ms,i)=>i%200===70?303:ms)]){
    assert.ok(run(times).every(n=>n===1))
  }
  // A producer that exactly matches the display cannot fill an empty
  // reserve with one submission per refresh. Bound the cost of filling
  // it to one queue and require a single slot thereafter.
  for(const times of [steady.map(()=>step),steady.map((_,i)=>step+(i%2?9:-9))]){
    const intervals=run(times)
    assert.ok(intervals.every(n=>n===1||n===2))
    assert.ok(intervals.filter(n=>n===2).length<=64)
    assert.ok(intervals.slice(600).every(n=>n===1))
  }
  const stretch=steady.map((ms,i)=>i<120||i>3400?ms:19.5+(i%6===5?17:0))
  const regular=run(stretch),without=run(stretch,false)
  assert.ok(without.some(n=>n>2))
  assert.ok(regular.every(n=>n===1||n===2))
  assert.ok(regular.slice(-120).every(n=>n===1))
  // Regaining the reserve costs at most one queue. Once filled, the
  // rate must match the original throughput to within a single refresh.
  const sum=seq=>seq.reduce((n,x)=>n+x,0)
  assert.ok(Math.abs(sum(regular)-sum(without))<=64)
  const steadyTotal=a=>sum(a.slice(400,3300))
  assert.ok(Math.abs(steadyTotal(regular)-steadyTotal(without))<=1)
})
test('a GPU matching the display rate can still cover the 10:03 interruptions',()=>{
  const step=1000/60
  for(const interval of [[step],[step-.3],[step+.2],[7.5,7.5,35],[12,11,26]]){
    const spacing=new FrameSpacing()
    let t=0,through=0,last=0,lead
    for(let i=0;t<16000;i++){
      // The two gaps between the three holds are short enough for the
      // page to miss a submission. Include them in the unavailable time.
      if(t>=11170&&t<12187)t=12187
      t=Math.max(t+interval[i%interval.length],through-61*step)
      const stamp=Math.floor(t/step)*step
      const slots=spacing.next(t-last,step,(through-t)/step,64)
      const at=Math.max(nextPicture(t,through,stamp,step),through+slots*step)
      if(t<11170)lead=at-t
      assert.ok(at-through<=50.5)
      last=t
      through=at
    }
    assert.ok(lead>=965)
  }
})
test('prolonged delivery below 20 fps can recover a reserve without lowering detail',()=>{
  const step=1000/60
  for(const ms of [65,82,97]){
    let now=0,through=0
    const spacing=new FrameSpacing()
    for(let i=0;i<720;i++){
      now+=ms
      const count=spacing.next(ms,step,(through-now)/step,64)
      const stamp=Math.floor(now/step)*step
      through=Math.max(nextPicture(now,through,stamp,step),through+count*step)
      if(i>360)assert.ok(through-now>900&&through-now<64*step)
    }
    for(let i=0;i<60;i++)spacing.next(step,step,56,64)
    assert.equal(spacing.next(step,step,56,64),1)
  }
})
test('even below 30 fps a full-quality reserve survives a short interruption',()=>{
  // 36 ms per picture, including a case with recurring driver delays.
  // Even a 60 Hz monitor occasionally needs three slots per image here.
  for(const dt of [1000/59.94,1000/60,1000/120,1000/144,1000/240]){
    for(const pattern of [[36],[80,22,22,22]]){
      const pacing=new FrameSpacing()
      let now=0,through=0,at300
      for(let i=0;i<1500;i++){
        const cost=i===800?158:pattern[i%pattern.length]
        now+=cost
        const stamp=Math.floor(now/dt)*dt
        const deadline=nextPicture(now,through,stamp,dt)
        const extra=pacing.next(cost,dt,(through-now)/dt,64)
        const at=Math.max(deadline,through+extra*dt)
        if(i>300){
          assert.ok(at-through<=50.5)
          assert.ok(at>=now)
        }
        if(i===300)at300=at
        if(i===799){
          assert.ok(at-now>=165)
          if(dt>=16)assert.ok(at-now>=950)
        }
        through=at
      }
      const average=(through-at300)/1199
      const expected=pattern.reduce((sum,n)=>sum+n,0)/pattern.length
      assert.ok(Math.abs(average-expected)<.4)
    }
  }
})
