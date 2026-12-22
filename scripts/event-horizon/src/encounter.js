import {DEG,SPIN,frame,M_SEC} from './kerr.js'
import {fixed} from './station.js'
import {curve,rad,mix} from './composition.js'
import aim from './aim.json' with {type:'json'}

// A separate two-minute experiment. Columns are projection seconds,
// reception time (M), yaw, pitch, vertical lens angle, roll, tracking.
// Only camera motion is authored here. Flux and sky position are evaluated
// by the same null tracing pass as in the principal film.
export const timeline=[
  [0,44.08,0,0,.36,0,1],[5,48.4,0,0,.33,0,1],
  [11,65.5,0,0,.46,0,1],[17,95,0,0,.62,-4,1],
  [24,136,0,0,.68,-8,1],[30,170,0,0,.91,-14,1],
  [34,188,0,0,2.31,-8,1],[37,199,4.1,1.1,10,-6,.4],
  [40,209,.8,0,18,-5,0],[46,240,.6,0,20,-5,0],
  [51,266,.6,0,25,-4,0],[60,338,.2,-3,43,-1,0],
  [67,447,0,-9,63,3,0],[72,503,0,-6,58,6,0],
  [76,541,-9,10.1,29,-4,0],[80,559,-13.2,16.1,6.1,-5,0],
  [82,562,-13.7,15.9,4.1,-5,0],[85,573,-15.3,15.1,8.55,-4,0],
  [92,664,-3.1,-4,53,-2,0],[99,767,.84,-1,31,-6,0],
  [103,795,.65,-.2,22,-5,0],[107,803,-1.2,-2.7,12,-4,0],
  [110,806,.1,-3.1,10,-3,0],[114,814,1.3,-.3,17,-3,0],
  [120,847,.6,-1,34,-3,0]
]
export const watch=120
export function encounter(t){
  const [ks,y,p,fov,roll,follow]=curve(timeline,t)
  const [yy,pp,r,g,em]=curve(aim.rows,ks)
  const camera=rad(mix(y,yy,follow),mix(p,pp,follow),fov,roll)
  const F=fixed(frame(aim.r,aim.theta*DEG,aim.psi*DEG,SPIN))
  F.t=ks
  return {F,camera,tracking:follow,r,g,em,hours:(ks-timeline[0][1])*M_SEC/3600/F.u[3]}
}
export function experimentStage(t){
  return t<16?'Orange giant':t<35?'Tidal stretch':t<57?'First passage':t<74?'Debris stream':
    t<88?'Outer crossing':t<108?'The return':'Inner crossing'
}
export async function prepareGiant(build){
  const worker=new Worker('./stellar.js?v='+build,{type:'module'})
  try{
    return await new Promise((resolve,reject)=>{
      worker.onmessage=e=>resolve(e.data)
      worker.onerror=()=>reject(Error('Could not load the stellar model.'))
    })
  }finally{worker.terminate()}
}
