import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
import {T,V,RAIL,SPARS,POST,TAU,cos,sin} from '../app/core.js'
import {Ribbon} from '../app/rig.js'
import {HEARTS} from '../app/organs.js'
import {Young} from '../app/young.js'
import {memory,conduct,shot,times,chapters,act} from '../app/director.js'
import {contactAfter,resetAfter,BIRTH,FINISH} from '../app/second.js'

assert.equal(FINISH-BIRTH,300)
assert.deepEqual(times,[0,55,125,200,275,350,435,520,615,669,726,789,847,915])
assert.equal(chapters.length,13)
assert.equal(act(914.99),12)
let m=memory()
assert(!conduct(614.999,614.999,m).after)
assert(!conduct(615,615,{...m,original:true}).after)
for(let i=0;i<13;i++)contactAfter(m,690+i*.39,V(i-4,1,1))
assert.equal(m.calls.length,8)
contactAfter(m,806.99);assert(m.gift==null)
contactAfter(m,807.01);contactAfter(m,818.97)
assert(Math.abs(m.gift-192.01)<.00001)
resetAfter(m,807);assert.equal(m.gift,null)
resetAfter(m);assert.deepEqual(m.calls,[])
const rig=new Ribbon(),r=new T.Group()
const w={scene:new T.Scene(),u:{},renderer:{domElement:{height:900}},organs:{},eversion:{replica:r},water:{push(){}}}
const j=w.young=new Young(w)
const rows=[]
for(const route of [0,-1,1,2]){
 const test=memory()
 if(route){
  test.answer=route<0?575:581
  contactAfter(test,692,V(route<0?-.37:.386,route<0?.37:-.336,.82))
  if(route===2){
   contactAfter(test,695,V(-.33,.37,.8))
   contactAfter(test,698,V(.24,-.1,.82))
  }
  contactAfter(test,route<0?807.14:route===1?814:818.92)
 }
 let metrics={route},obstructions=[],lastP,lastV
 function low(k,value){if(!metrics[k]||value<metrics[k][0])metrics[k]=[Number(value.toFixed(5)),time]}
 function high(k,value){if(!metrics[k]||value>metrics[k][0])metrics[k]=[Number(value.toFixed(5)),time]}
 let time=BIRTH
 const step=route===0?20:10
 for(let it=0;it<=step*300;it++){
  time=BIRTH+it/step
  if(route&&time<685||route===2&&(time<689||time>727))continue
  const s=conduct(time,time,test),t=s.t
  rig.update(s);w.organs.hearts=HEARTS.map(h=>({position:rig.at(...h)}))
  r.position.set(-.034+.009*sin(t*.5),-.007+.013*cos(t*.73),.047+s.lean)
  r.rotation.y=.15+.141*sin(t*.25);r.rotation.z=.079*sin(t*.65);r.updateMatrixWorld()
  j.updateStory(s)
  const {aim,eye,focus,fov}=shot(s,w)
  const d=aim.clone().sub(eye),v=d.clone().normalize()
  assert(Number.isFinite(eye.x+eye.z+aim.x+aim.y+aim.z+focus+fov))
  assert(focus>.18&&fov>3.5)
  const ray=new T.Ray(eye,v)
  low('radius',Math.hypot(eye.x,eye.z))
  let P=j.body.position
  if(lastP)high('swim',P.distanceTo(lastP)*step)
  if(lastV)high('pan',v.angleTo(lastV)*57.29578*step)
  lastP=P.clone();lastV=v
  high('center',Math.hypot(P.x,P.z))
  for(let i=0;i<4;i++){
   let a=i===3?s.light:POST+TAU*i/3,r=i===3?RAIL:SPARS
   let c=V(r*sin(a),eye.y,r*cos(a)),q=ray.closestPointToPoint(c,V())
   c.y=q.y
   let dis=q.distanceTo(c),camera=Math.hypot(eye.x-c.x,eye.z-c.z)
   low(i===3?'rail':'posts',camera)
   if(dis<(i===3?.098:.135)&&q.distanceTo(eye)<d.length()-.05){
    const last=obstructions.at(-1)
    if(last&&last[0]===i&&time-last[2]<1.1/step)last[2]=time
    else obstructions.push([i,time,time])
   }
  }
  if(!(it%step)){
   const inv=j.body.matrixWorld.clone().invert()
   for(let i=-1;i<3;i++){
    const local=j.section(.15,.33,i).applyMatrix4(inv)
    assert(local.length()<.86&&local.length()>.12)
   }
  }
 }
 metrics.obstructions=obstructions
 rows.push(metrics)
 console.log(JSON.stringify(metrics))
 assert(metrics.radius[0]>1.02)
 assert(metrics.center[0]<.83)
 assert(metrics.swim[0]<1.15)
 assert(metrics.rail[0]>.122&&metrics.posts[0]>.155)
}
await writeFile('review/tide.json',JSON.stringify(rows,null,2))
