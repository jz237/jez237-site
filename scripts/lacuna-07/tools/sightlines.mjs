import {T,V,TAU,PI,sin,cos,RAIL,SPARS,POST} from '../app/core.js'
import {HEARTS} from '../app/organs.js'
import {Ribbon,SEAM,BROW} from '../app/rig.js'
import {conduct,memory,shot} from '../app/director.js'
import {writeFile} from 'node:fs/promises'
const rig=new Ribbon(),m=memory(),checks=[],samples=[],world={rig,eyes:{},organs:{}}
let min=Infinity
for(let f=0;f<=615;f+=.05){
 let s=conduct(f,f,m);rig.update(s);world.eyes.hero=rig.basis(SEAM,BROW,1.002)
 world.organs.hearts=HEARTS.map(h=>({position:rig.at(...h)}))
 const {eye,aim,fov}=shot(s,world)
 const ray=new T.Ray(eye,aim.clone().sub(eye).normalize())
 const radius=Math.hypot(eye.x,eye.z)
 min=Math.min(min,radius)
 let entry={f:+f.toFixed(2)}
 for(let j=0;j<4;j++){
  const a=j===3?s.light:POST+TAU*j/3
  const r=j===3?RAIL:SPARS
  let point=V(r*sin(a),eye.y,r*cos(a))
  let near=ray.closestPointToPoint(point,V());point.y=near.y
  let dis=near.distanceTo(point),eyeDis=Math.hypot(eye.x-point.x,eye.z-point.z)
  let front=near.distanceTo(eye)<aim.distanceTo(eye)-.05
  if(dis<(j===3?.098:.135)&&front&&eyeDis>.02)entry['cross'+j]=+dis.toFixed(3)
  if(eyeDis<(j===3?.122:.155))entry['near'+j]=+eyeDis.toFixed(3)
 }
 samples.push(entry)
}
for(let j=0;j<4;j++)for(let p of ['near','cross']){
 let label=p+j,last,sections=[]
 for(let check of samples){
  if(check[label]!=null){
    if(!last)sections.push(last=[check.f,check.f,check[label]])
    last[1]=check.f;last[2]=Math.min(last[2],check[label])
  }else last=null
 }
 if(sections.length)checks.push([label,sections])
}
console.log('Minimum camera radius',min,'m; rail / post contact times in seconds (centre ray, no cutaway):',JSON.stringify(checks))
await writeFile('review/sightlines.json',JSON.stringify({min,checks},null,2))
