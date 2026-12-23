import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {DEG,M_SEC,makeFall,angles,angle,toDir,dot,cross,scale,plus,unit,fromEvent} from '../src/kerr.js'
import {Voyage} from '../src/course.js'
import {lookup,decodeTable} from '../src/tables.js'
import {spread,lamp,shoot} from '../src/lantern-paths.js'
import {observatory,platform,observerSource} from '../src/station.js'
import {dualCrossing,dualEnd,dualLength,compareClocks,outward,escapeData} from '../src/experiments.js'
import {pulsar,patch,findStar} from '../src/sight.js'
import {identify} from '../src/constellation-labels.js'

const read=(p,n)=>{
  const b=readFileSync(new URL('../assets/'+p+'.f64',import.meta.url))
  return decodeTable(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),n)
}
const rows=read('geodesics'),tables={approach:read('approach'),station:read('station',59)}
const game=()=>new Voyage(rows,tables)
const near=(a,b,e=1e-8)=>assert.ok(Math.abs(a-b)<e,a+' vs '+b)
function projected(camera,lamps,w,h){
  const {yaw,pitch,roll,fov}=camera
  const forward=toDir(yaw,pitch),east=[Math.cos(yaw),0,-Math.sin(yaw)]
  const up=cross(forward,east),x=plus(scale(east,Math.cos(roll)),up,Math.sin(roll)),y=cross(forward,x)
  const k=h/2/Math.tan(.5*fov*DEG)
  return lamps.map(({d})=>[w/2+k*dot(x,d)/dot(forward,d),h/2-k*dot(y,d)/dot(forward,d)])
}
function diameter(pts){
  return Math.max(...pts.flatMap(([x,y])=>pts.map(([u,v])=>Math.hypot(x-u,y-v))))
}
test('screen separation closes and reopens at one focal length from 06:42 to 07:10',()=>{
  const v=game()
  for(const mode of ['film','crossing'])for(const comfort of [false,true]){
    for(const [w,h] of [[1920,1080],[390,844],[320,912]]){
      v.start(mode)
      v.aspect=w/h
      v.comfort=comfort
      let lens,last=Infinity
      for(let i=-18*60;i<=10*60;i++){
        v.seek(420+i/60)
        const camera=v.guide(),lamps=lookup(rows,v.proper).lamps
        if(lens===undefined)lens=camera.fov
        near(camera.fov,lens)
        if(w===1920)near(lens,1.83)
        const pts=projected(camera,lamps,w,h),span=diameter(pts)
        assert.ok(pts.every(([x,y])=>x>5&&x<w-5&&y>5&&y<h-5))
        assert.ok(i<=0?span<last:span>last)
        if(!i)assert.ok(span<1e-5)
        last=span
      }
    }
  }
})
test('the station returns to the registered pulsar and binary and eases to a stop',()=>{
  const v=game()
  function landmarksAt(t){
    v.start('film',t);v.updateLook(0)
    const {F,camera}=v.scene()
    return projected(camera,[pulsar,patch(-.23,.0895,1)].map(n=>findStar(F,n,[Math.PI,0],.014)),1920,1080)
  }
  const p=landmarksAt(66),q=landmarksAt(713)
  for(let k=0;k<2;k++)near(Math.hypot(p[k][0]-q[k][0],p[k][1]-q[k][1]),0,.01)
  let peak=0,last
  for(let i=0;i<=60*60;i++){
    v.seek(660+i/60)
    const c=v.guide(),n=toDir(c.yaw,c.pitch)
    if(last)peak=Math.max(peak,angle(n,last)/DEG*60)
    if(i>53*60)near(angle(n,last),0)
    last=n
  }
  assert.ok(peak<12.5)
})
test('two proper watches, one KS time and an earlier retarded emission',()=>{
  const f=makeFall(),at=t=>compareClocks(f,tables.station,t)
  let last=at(0)
  for(let i=1;i<=900;i++){
    const t=i*.1,c=at(t)
    assert.ok(c.station>last.station&&c.received>last.received&&c.light.g<last.light.g)
    assert.ok(c.light.em<c.t)
    assert.ok(c.emitted.r>1.6&&c.light.proper<0&&c.falling>c.received)
    if(t<dualEnd){near(c.event.t,c.t);assert.ok(c.event.r<last.event.r)}
    if(t>dualEnd)near(c.falling,last.falling)
    if(i<900){
      const a=at(t-.012),b=at(t+.012)
      near((b.received-a.received)/(b.station-a.station),c.light.g,8e-6)
    }
    if(i%15===0){
      const source=shoot(observatory(c.t),observerSource(),[...angles(c.light.d),c.light.em],{h:.009,tol:1e-9})
      assert.ok(source)
      near((source.proper-platform.tau)*M_SEC,c.received,4e-5)
      near(angle(source.d,c.light.d)/DEG,0,3e-6)
      near(source.g,c.light.g,1e-7)
    }
    last=c
  }
  const c=at(dualCrossing)
  near(c.t,0);near(c.event.r,1.6)
  near(c.emitted.r,5.26545,.00002)
  near(at(dualEnd).falling-c.falling,240,.01)
  assert.ok(at(dualLength).light.g<.03)
})
test('all seven independent launch offsets solve with fixed geometry on replay',()=>{
  const v=game()
  v.start('alignment')
  const a=v.test
  a.adjust(0,5);near(a.view(v).angle,10.71643,.000003)
  a.adjust(1,-5);assert.ok(a.view(v).angle>17)
  a.reset()
  for(const offset of [-5,-2.4,.1,2.2,5]){
    for(let i=0;i<7;i++){
      a.adjust(i,offset)
      for(const t of [390,405.25,420,438.9,450]){
        v.seek(t)
        const s=a.view(v),l=s.lamps[i]
        assert.ok(l.error<1e-9&&l.g>0&&l.beam>0&&l.em<s.F.t)
        const control=lookup(rows,v.proper)
        for(const other of s.lamps)if(other!==l)near(angle(other.d,control.lamps[other.index].d),0)
        const q=shoot(s.F,lamp(.8,i,offset*DEG),l.seed,{h:.007,tol:3e-11})
        near(angle(l.d,q.d)/DEG,0,.00001)
      }
      a.adjust(i,0)
    }
  }
  a.adjust(0,Infinity);a.adjust(33,4)
  v.seek(420);near(spread(a.view(v).lamps),0)
  a.adjust(2,45);assert.equal(a.delta[2],5)
  a.adjust(5,-3.4)
  const fov=a.view(v).camera.fov
  for(let t=390;t<=450;t+=2){
    v.seek(t)
    near(a.view(v).camera.fov,fov)
  }
})

test('the engine clock predicts coasting and stops at the actual inner event',()=>{
  const v=game()
  for(const dt of [1/60,.1,.28]){
    v.start('escape')
    const f=v.free,trial=v.test
    near(f.left,trial.baseline,.007)
    let last=f.F.r
    for(let i=0;i<3000&&!v.ended;i++){
      v.advance(dt,outward)
      const d=escapeData(f.F,trial.baseline)
      assert.ok(f.F.r<last&&d.dr<0&&d.cone<1e-8&&d.beta<=.99950001)
      last=f.F.r
    }
    assert.ok(v.ended)
    near(f.F.r,.4);near(f.left,0)
    near(trial.peak,.9995)
    near(f.elapsed,26.667,.01)
    near(trial.trace.at(-1)[1],.4)
  }
  v.start('escape')
  for(let i=0;i<23;i++)v.advance(.1,outward)
  const cut=v.free.elapsed,left=v.scene().left
  while(!v.ended&&v.free.elapsed<800)v.advance(.4)
  assert.ok(v.ended)
  near(v.free.elapsed-cut,left,.03)
})
test('experiments return to the original manual view and its untouched flight',()=>{
  const v=game()
  v.start('film',415)
  v.updateLook(0);v.fork('ship')
  v.advance(.1,[.2,0,1])
  v.speed=2
  const flight=v.free,prior=v.scene(),eye=v.camera
  for(const mode of ['dual','escape','alignment','tide','dual']){
    v.start(mode)
    v.updateLook(0)
    v.advance(.5)
    v.trueLight=true
  }
  v.closeEncounter()
  assert.equal(v.free,flight)
  assert.equal(v.mode,'film')
  assert.equal(v.speed,2)
  assert.equal(v.trueLight,true)
  assert.equal(v.engine,1)
  assert.deepEqual(v.camera,eye)
  assert.equal(prior.F,v.scene().F)
})
test('jumping straight from a demonstration to a chapter restores user settings',()=>{
  const v=game()
  v.engine=.5
  v.disk=false
  v.start('escape')
  assert.equal(v.engine,5)
  assert.equal(v.disk,true)
  v.start('alignment')
  v.start('film',220)
  assert.equal(v.engine,.5)
  assert.equal(v.disk,false)
  assert.equal(v.free,null)
  assert.equal(v.beforeStar,null)
})
test('the launch controls leave room for all lamps and the tags clear their light',()=>{
  const v=game()
  v.start('alignment')
  const trial=v.test
  for(const [w,h,top,bottom] of [[1920,1080,170,730],[320,568,102,291],[568,320,78,194],[390,844,100,542]]){
    v.aspect=w/h
    v.cutout={center:(top+bottom)*.5/h,room:(bottom-top)/h,top,bottom}
    for(const offsets of [[],[5],[5,-5,2,-3,2,2,-3],[-4,3,-3,-2,5,1,-3]]){
      trial.reset();offsets.forEach((x,i)=>trial.adjust(i,x))
      for(let t=390;t<=450;t+=5){
        v.seek(t)
        const {lamps,camera}=trial.view(v)
        const points=projected(camera,lamps,w,h).map(([x,y],i)=>({x:x/w,y:y/h,id:i+1}))
        for(const p of points)assert.ok(p.x*w>6&&p.x*w<w-6&&p.y*h>top+4&&p.y*h<bottom-4)
        const labels=identify(points,w,h,top,bottom,10,1)
        assert.ok(labels.length>0)
        for(const tag of labels)for(const p of points)assert.ok(Math.hypot(tag.left-p.x*w,tag.top-p.y*h)>12)
      }
    }
  }
})
