import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {makeFall,fromEvent,position,metric,angle,toDir,DEG,M_SEC} from '../src/kerr.js'
import {Voyage,timeText} from '../src/course.js'
import {filmTau,exterior} from '../src/film.js'
import {flightStep,skyFactor} from '../src/dynamics.js'
import {decodeTable,lookup} from '../src/tables.js'
import {measureRay,emitterVelocity} from '../src/probe.js'
import {pulsar,findStar} from '../src/sight.js'
import {lamp} from '../src/lantern-paths.js'

const read=(p,n)=>{
  const b=readFileSync(new URL('../assets/'+p+'.f64',import.meta.url))
  return decodeTable(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),n)
}
const rows=read('geodesics'),tables={approach:read('approach'),station:read('station',59)}
const near=(a,b,e=1e-8)=>assert.ok(Math.abs(a-b)<e,a+' vs '+b)
test('the full film has one continuous observer until the coda',()=>{
  let last
  for(let k=0;k<6600;k++){
    const t=k/10,F=exterior(t)
    near(F.m.inner(F.u,F.u),-1)
    if(last)assert.ok(F.t>last.t)
    last=F
    if(t>=360)near(filmTau(t),(t-420)/M_SEC)
  }
  const v=new Voyage(rows,tables)
  v.start('film',360)
  for(const t of [360,399,420,458,505,593,659.99]){
    v.seek(t)
    const s=v.scene()
    near(s.left,660-t,.002)
    assert.equal(s.lamps.length,7)
    assert.equal(s.fade,1)
  }
  v.seek(660)
  assert.equal(v.scene().fade,0)
  v.seek(674)
  assert.equal(v.scene().lamps.length,8)
  assert.equal(timeText(239.99807,1),'04:00.0')
})
test('scrubbing is reversible across three timeline scales',()=>{
  const v=new Voyage(rows,tables)
  for(const mode of ['crossing','film','lab']){
    v.start(mode)
    for(let i=0;i<=100;i++)near(v.fraction(v.scrubTime(i/100)),i/100)
  }
  v.start('film',89.13);v.playing=false;v.setRadius(4)
  v.setRadius(12)
  assert.equal(v.anchor.t,89.13)
  assert.equal(v.anchor.playing,false)
  near(v.scene().F.r,12)
  assert.equal(v.scene().lamps.length,7)
  v.setRadius(54)
  assert.equal(v.scene().lamps.length,7)
})
test('gentle turning reduces peak angular speed and preserves the alignments',()=>{
  const v=new Voyage(rows,tables)
  v.start('film')
  const check=comfort=>{
    v.comfort=comfort
    let peak=0,last
    for(let k=0;k<7200;k++){
      v.seek(k/10)
      const eye=v.guide(),d=toDir(eye.yaw,eye.pitch)
      if(k&&k!==6600)peak=Math.max(peak,angle(d,last)*10/DEG)
      last=d
      if(comfort)assert.equal(eye.roll,0)
      if(k===280)near(Math.cos(eye.yaw),Math.cos(12.12*DEG))
      if(k===4200)assert.ok(angle(d,v.scene().lamps[0].d)<.01*DEG)
    }
    return peak
  }
  assert.ok(check(true)<.5*check(false))
})
test('entering flight preserves every solved lamp at the handoff',()=>{
  const v=new Voyage(rows,tables)
  for(const t of [20,146,250,298,367,420,522,654,679]){
    v.start('film',t)
    const s=v.scene()
    v.fork('ship')
    const next=v.scene()
    near(next.F.r,s.F.r)
    near(next.beat,s.beat)
    assert.equal(next.lamps.length,s.lamps.length)
    s.lamps.forEach((l,i)=>{
      near(angle(next.lamps[i].d,l.d),0)
      near(next.lamps[i].g,l.g)
    })
    v.advance(.01)
    assert.equal(v.scene().lamps.length,s.lamps.length)
  }
})
test('piloting across a pole and late redshift of a dropped lantern',()=>{
  for(const [r,dir,frames] of [[2.2,[0,1,0],5],[10,[1,0,0],116]]){
    const v=new Voyage(rows,tables)
    v.start('lab')
    v.setMass(7.44)
    v.setRadius(r)
    v.fork('ship')
    v.speed=60
    v.engine=5
    v.addDrop()
    for(let step=0;step<frames&&!v.ended;step++){
      v.advance(1/60,dir)
      const scene=v.scene()
      const retired=v.free.sources.concat(v.customDrops).filter(x=>x.exhausted)
      assert.equal(scene.lamps.length,8-retired.length,'r='+r+' step '+step)
      if(step<72)assert.equal(retired.length,0)
      for(const l of retired)assert.ok(l.lastRoot.image.g<.00015)
    }
  }
})
test('maximum sustained thrust ends on the inner boundary',()=>{
  const f=makeFall()
  for(const r of [1.59,1.31,.83,.46])for(const yaw of [0,1.57,Math.PI,4.85]){
    let F=fromEvent(f.atRadius(r)),ended=false
    for(let j=0;j<5000&&!ended;j++){
      const result=flightStep(F,.001,{dir:toDir(yaw,.005),rate:120})
      assert.ok(result.F.r<F.r)
      F=result.F
      ended=result.ended
    }
    assert.ok(ended)
    near(F.r,.4,1e-7)
  }
})
test('probe identifies black, sky, the disk and a beacon',()=>{
  const v=new Voyage(rows,tables)
  v.start('film',420)
  const s=v.scene()
  const sky=measureRay(s,[0,0,-1],.001)
  assert.equal(sky.type,'SKY')
  near(sky.g,.47644,.0001)
  assert.equal(measureRay(s,[0,0,1],.001).g,0)
  near(measureRay(s,s.lamps[0].d,.001).g,s.lamps[0].g)
  v.setRadius(10)
  const disk=measureRay(v.scene(),toDir(-49*DEG,-13*DEG),.001)
  assert.equal(disk.type,'DISK')
  near(disk.g,1.719075,.00002)
  for(const a of [0,.5,.8,.99])for(const r of [2,2.85,3.2,6,20]){
    const x=position(r,Math.PI/2,.7,a),u=emitterVelocity(x,a),m=metric(x,a)
    near(m.inner(u,u),-1)
  }
})
test('pulsar clock phase derivative and independent pointing solve',()=>{
  const f=makeFall()
  let seed=[Math.PI,0]
  for(const t of [-60,-10,0,30,80,120,200,233,238]){
    const tau=t/M_SEC,h=.05/M_SEC
    const s=findStar(fromEvent(f.atTime(tau)),pulsar,seed,.015)
    assert.ok(s)
    seed=s.seed
    if(t===0)near(angle(s.d,[0,0,-1]),0,.00005)
    const d=(lookup(rows,tau+h).phase-lookup(rows,tau-h).phase)/(2*h)
    near(s.g,d,.0002)
  }
})
test('bound fourth source has a finite launch for near-extremal spin',()=>{
  assert.ok(lamp(.99,3).launch<-3.1)
  assert.equal(lamp(.8,3).launch,undefined)
})
