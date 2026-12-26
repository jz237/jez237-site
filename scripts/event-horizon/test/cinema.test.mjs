import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import {DEG,M_SEC,toDir,dot,angle,cross} from '../src/kerr.js'
import {spread} from '../src/lantern-paths.js'
import {decodeTable} from '../src/tables.js'
import {Voyage} from '../src/course.js'
import {sceneIndex,filmTime,reel} from '../src/cinema.js'
import {cueAt,readings,Narrator} from '../src/guide.js'
import {lines} from '../src/voice-points.js'
import {splitAspect,compareClocks,dualCrossing,outward} from '../src/experiments.js'
const read=(name,n)=>{
  const b=readFileSync(new URL('../assets/'+name+'.f64',import.meta.url))
  return decodeTable(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),n)
}
const rows=read('geodesics'),tables={approach:read('approach'),station:read('station',59)}
const voyage=(mode='cinema',t)=>{
  const v=new Voyage(rows,tables)
  v.start(mode,t)
  v.updateLook(0)
  return v
}
const near=(a,b,eps=1e-8)=>assert.ok(Math.abs(a-b)<eps,a+' vs '+b)
const at=(v,t)=>{v.seek(t);v.updateLook(0);return v.scene()}

test('three-minute cut keeps the same last two minutes as the crossing, including the pulsar and lamps',()=>{
  const c=voyage(),f=voyage('film'),x=voyage('crossing')
  assert.deepEqual(c.range,[0,180])
  assert.deepEqual(f.range,[0,720])
  assert.deepEqual(x.range,[360,480])
  for(const [i,[t,,source,last]] of reel.entries()){
    assert.equal(sceneIndex(t),i)
    near(filmTime(t),source)
    near(filmTime((reel[i+1]?.[0]??180)-1e-7),last,2e-6)
    assert.ok((reel[i+1]?.[0]??180)-t<=20)
  }
  let live=-Infinity
  for(let i=0;i<=1800;i++){
    const t=i/10,s=at(c,t)
    assert.ok(s.F.t>live,'time at '+t)
    live=s.F.t
    assert.ok([s.camera.yaw,s.camera.pitch,s.camera.roll,s.camera.fov,s.beat,s.pg].every(Number.isFinite))
    near(c.scrubTime(c.fraction(t)),t)
    near(s.scoreTime,300+t)
    if(t<60)continue
    const full=at(f,300+t),short=at(x,300+t)
    near(s.F.tau*M_SEC,t-120)
    near(s.left,360-t,.002)
    near(s.F.r,short.F.r)
    near(s.F.r,full.F.r)
    near(s.beat,short.beat)
    near(s.pg,full.pg)
    assert.deepEqual(s.lamps,full.lamps)
  }
  c.advance(.02)
  assert.ok(c.ended&&!c.playing)
  near(c.t,180)
})

function checkField(camera,aspect,lamps,t){
  const {yaw,pitch,roll,fov}=camera
  assert.equal(roll,0)
  const f=toDir(yaw,pitch),x=[Math.cos(yaw),0,-Math.sin(yaw)],y=cross(f,x)
  const size=Math.tan(.5*fov*DEG)
  for(const l of lamps){
    const h=size*dot(f,l.d)
    const u=Math.abs(dot(x,l.d))/(h*aspect),v=Math.abs(dot(y,l.d))/h
    assert.ok(h>0&&u<.96&&v<.96,'lamp '+(l.index+1)+' cropped at '+[t,aspect,u,v])
  }
}
test('seven lights stay framed at a fixed focal length through convergence on tall, wide and square screens',()=>{
  const v=voyage()
  for(const ratio of [320/912,390/844,768/1024,1,1.16,16/9,2,21/9]){
    v.aspect=ratio
    for(const paired of [true,false]){
      v.paired=paired
      let old=Infinity,focal
      for(let k=0;k<18*30;k++){
        const t=111+k/30,s=at(v,t)
        assert.equal(s.lamps.length,7)
        checkField(s.camera,paired?splitAspect(ratio):ratio,s.lamps,t)
        if(paired)checkField(s.remote.camera,splitAspect(ratio),s.remote.lamps,t)
        focal??=s.camera.fov
        near(focal,s.camera.fov)
        const d=spread(s.lamps)
        assert.ok(t<=120?d<old:d>old)
        if(t===120)near(d,0,1e-6)
        old=d
      }
    }
    for(const t of [101,102,105.49]){
      const s=at(v,t)
      checkField(s.camera,ratio,s.lamps,t)
    }
  }
})
test('the station sees earlier light at the same event time, independent of the fall camera',()=>{
  const v=voyage()
  const exact=compareClocks(v.fall,tables.station,dualCrossing)
  for(const [mode,start] of [['cinema',111],['film',411],['crossing',411]]){
    v.start(mode)
    assert.equal(v.dualEnabled,mode==='cinema')
    v.paired=true
    assert.ok(!at(v,start-.01).remote)
    for(let i=0;i<18*8;i++){
      const s=at(v,start+i/8),r=s.remote
      assert.equal(r.lamps.length,1)
      const [lamp]=r.lamps
      assert.equal(lamp.index,7)
      assert.ok(lamp.proper<0&&lamp.em<r.F.t&&lamp.g<.45)
      near(r.F.t,s.F.t)
      near(r.F.r,8.65)
      near(angle(toDir(r.camera.yaw,r.camera.pitch),lamp.d),0,1e-7)
      if(i===9*8){
        near(lamp.proper,exact.light.proper)
        near(-lamp.proper*M_SEC,1685.604,.001)
        near(s.F.r,1.6)
      }
    }
    assert.ok(!at(v,start+18).remote)
    at(v,start+9)
    v.move(.03,.02)
    assert.ok(!v.scene().remote)
    v.target(null,true);v.updateLook(0)
    assert.ok(v.scene().remote)
    v.inspecting=true
    assert.ok(!v.scene().remote)
    v.inspecting=false
    v.paired=null
  }
})
test('film, engine and station endings depart from the right place and engine return restores the choice',()=>{
  const v=voyage('cinema',179.99)
  v.advance(.02)
  const F=v.scene().F
  assert.ok(v.ended)
  v.start('escape',480)
  near(v.free.F.r,F.r)
  near(v.test.baseline,180,.002)
  v.advance(.16,outward)
  assert.ok(v.free.F.r<F.r&&v.test.firing)
  v.start('escape',v.escapeStart)
  near(v.free.F.r,F.r)
  v.closeEncounter()
  assert.ok(v.ended&&v.mode==='cinema'&&v.t===180)
  v.start('descent')
  near(v.scene().F.t,F.t)
  assert.deepEqual(v.range,[480,660])
  v.advance(180)
  assert.ok(v.ended)
  near(v.scene().F.r,.4,.000002)
  near(v.scene().fade,0)
  v.start('station')
  near(v.scene().F.r,8.65)
  near(v.range[1]-v.t,60)
})
test('voice cues are isolated, seekable and silent through the alignment',()=>{
  const v=voyage()
  const guide=new Narrator({muted:false},'test')
  assert.ok(!guide.enabled&&guide.subtitles(v))
  assert.deepEqual(readings.cinema.map(c=>c.id),Object.keys(lines))
  for(const [mode,cues] of Object.entries(readings)){
    v.start(mode)
    let last=v.range[0]
    for(const c of cues){
      assert.ok(c.at>=last&&c.end<v.range[1])
      assert.ok(c.text&&c.offset>=0&&c.offset+c.duration<46.78)
      assert.ok(c.end<(mode==='cinema'?111:411)||c.at>(mode==='cinema'?126:429))
      at(v,c.at)
      assert.equal(cueAt(v),c)
      at(v,c.end)
      assert.equal(cueAt(v),null)
      last=c.end
    }
  }
  v.start('cinema',8.1)
  assert.ok(cueAt(v))
  v.fork('fall')
  assert.equal(cueAt(v),null)
  v.start('dual',8.1)
  assert.equal(cueAt(v),null)
})
