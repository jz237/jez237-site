// Metres throughout. The hand frame is distal +Z, radius +Y, palm +X on the right.
// A grip names a contact point in that frame. The thumb opposes the working fingers.
import {T,V,clamp} from './stage.js'
import catalogue from './grasp.json'
export const vector=v=>v?.isVector3?v.clone():V(...v)
export const Q=()=>new T.Quaternion()
export const euler=(a=0,b=0,c=0)=>Q().setFromEuler(new T.Euler(a,b,c,'YXZ'))
export function frame(distal,radial){
 const z=vector(distal).normalize(),x=vector(radial).cross(z).normalize(),y=z.clone().cross(x)
 if(x.lengthSq()<.1)return Q().setFromUnitVectors(V(0,0,1),z)
 return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))
}
export function hold(type,point,distal,radial,pole,extra={}){
 return {type,point:vector(point),q:distal?.isQuaternion?distal.clone():frame(distal,radial),pole:pole&&vector(pole),...extra}
}
// These contact poses were fitted in millimetres against the tool cross-sections.
catalogue.point={point:[0,0,0],bends:[[.013,.043,.068,.043],[.43,1.14,1.59,-.04],[.54,1.44,1.91,-.092],[.72,1.69,2.05,-.191],[.61,.45,.35,.73,.46,-.19,.02]]}
// The printer operator reaches with a slightly flexed index. The middle
// finger follows the index, the ring and little fingers settle into the palm.
catalogue['iris/point']={point:[0,0,0],bends:[
 [.084,.207,.311,.023],[.473,1.31,1.94,-.018],[.663,1.68,2.22,-.059],
 [.827,1.82,2.321,-.098],[.578,.53,.328,.48,.376,-.092,.02]]}
const relaxed={
 idle:[[.29,.61,.87,.032],[.34,.71,.97,-.02],[.43,.83,1.04,-.064],[.56,.97,1.23,-.132],[.66,.36,.11,.67,.36,-.14,0]],
 open:[[.04,.13,.23,.08],[.07,.17,.25,0],[.12,.25,.38,-.1],[.18,.32,.46,-.22],[.65,.36,.11,.66,.39,.22,0]]
}
for(let type of Object.keys(relaxed))catalogue[type]={point:type==='idle'?[0,0,0]:[16,-4,95],bends:relaxed[type]}
catalogue.cord=catalogue.bale
catalogue['otto/cord']=catalogue['otto/bale']
export function toolAxis(type,side='r'){
 let a=vector(catalogue[type].axis||[0,1,0])
 if(side==='l')a.x=-a.x
 return a.normalize()
}
// Align a brush, stylus or bar to the captured grasp. A second direction sets the wrist roll.
export function axial(type,side,point,shaft,toward,pole){
 const q=frame(shaft,toward).multiply(frame(toolAxis(type,side),V(0,0,1)).invert())
 return hold(type,point,q,null,pole)
}
const radius={tube:.0154,brush:.0072,pencil:.0047,card:.004,bar:.013,bale:.008,bolt:.005,cord:.009}
// The index and thumb pinch the margin. The other fingers tuck back
// toward the palm instead of fanning over the adhesive face.
for(const person of ['iris','vic','nick']){
 const key=person+'/sheet',src=catalogue[key]||catalogue.sheet
 const bends=src.bends.slice()
 bends[1]=[.61,1.81,2.91,.042]
 bends[2]=[.853,2.118,3.194,.047]
 bends[3]=[.934,2.187,3.226,.064]
 catalogue[key]={...src,bends}
}
// Short lettering grip above the ferrule. Keep the fitted pads of the
// first three fingers and let the two spare fingers hang in separate arcs.
const paint=catalogue['bea/brush']
paint.bends=[paint.bends[0],paint.bends[1],[.646,1.643,2.465,-.058],[.598,1.494,2.183,-.128],paint.bends[4]]
const writing=catalogue.pencil
catalogue['iris/pencil']={...writing,bends:[writing.bends[0],writing.bends[1],[.88,2.17,3.42,.052],[1.13,2.23,3.425,.051],writing.bends[4]]}
const fingers=['index','middle','ring','pinky','thumb']
const id=(key,i,side)=>key+'_0'+(i+1)+'_'+side
const unit=a=>a.normalize()
// A two-link chain with a chosen bend plane. We clamp the chord, never scale either link.
export function joint(a,b,pole,u,v){
 const dir=b.clone().sub(a),length=dir.length(),d=clamp(length,Math.abs(u-v)+.0001,u+v-.00004)
 if(length>.000001)dir.divideScalar(length);else dir.set(0,-1,0)
 const f=(u*u-v*v+d*d)/(2*d)
 const side=pole.clone().addScaledVector(dir,-dir.dot(pole))
 if(side.lengthSq()<.00001)side.set(0,0,-1).addScaledVector(dir,dir.z)
 side.normalize()
 return {bend:a.clone().addScaledVector(dir,f).addScaledVector(side,Math.sqrt(Math.max(0,u*u-f*f))),
  end:a.clone().addScaledVector(dir,d),miss:Math.abs(length-d)}
}
export function handModel(body,side,name){
 const {rest,end}=body,sign=side==='r'?1:-1
 const origin=rest['hand_'+side],toRoot=k=>rest[id(k,0,side)].clone().sub(origin)
 const bind=frame(toRoot('middle'),toRoot('index').sub(toRoot('pinky'))),inv=bind.clone().invert()
 const scales=toRoot('middle').length()/.1065
 const chains=fingers.map((f,j)=>{
  const keys=[0,1,2].map(i=>id(f,i,side))
  const points=[...keys.map(k=>rest[k]),end[keys[2]]].map(t=>t.clone().sub(origin).applyQuaternion(inv))
  const lengths=points.slice(1).map((p,i)=>p.distanceTo(points[i]))
  const axes=points.slice(1).map((p,i)=>p.clone().sub(points[i]).normalize())
  return {j,f,keys,points,lengths,axes}
 })
 const cache=new Map()
 function shape(type){
  if(cache.has(type))return cache.get(type)
  const {point,bends}=catalogue[name+'/'+type]||catalogue[type]
  const offset=vector(point).multiplyScalar(.001*scales)
  offset.x*=sign
  const positions={},rotation={},tips={}
  for(let {j,f,keys,points,lengths,axes} of chains){
   let p=points[0].clone()
   const t=bends[j]
   const dirs=t.slice(0,3).map((angle,i)=>{
    let x=Math.sin(angle)*sign,z=Math.cos(angle)
    if(j===4)return V(x*Math.cos(t[i+3]),Math.sin(t[i+3]),z*Math.cos(t[i+3]))
    return unit(V(x,t[3],z))
   })
   let transport=Q()
   for(let i=0;i<3;i++){
    const n=keys[i]
    const before=axes[i].clone().applyQuaternion(transport)
    transport.premultiply(Q().setFromUnitVectors(before,dirs[i]))
    if(f==='thumb'&&i===0)transport.premultiply(Q().setFromAxisAngle(dirs[i],sign*t[6]))
    rotation[n]=transport.clone().multiply(inv)
    positions[n]=p.clone()
    p.addScaledVector(dirs[i],lengths[i])
   }
   tips[f]=p
  }
  const item={offset,positions,rotation,tips,axis:toolAxis(type,side),radius:radius[type]||0}
  cache.set(type,item);return item
 }
 function wrist(h){
  return h.point.clone().sub(shape(h.type).offset.clone().applyQuaternion(h.q))
 }
 function pose(h,root,at,ori){
  let n='hand_'+side
  const cfg=shape(h.type)
  at[n].copy(root);ori[n].copy(h.q).multiply(inv)
  if(h.close<1||h.adjust){
   // Close one joint at a time. Advance along the rotated bones so their lengths
   // stay constant while the fingers take up a grip.
   const loose=shape(h.loose||'open')
   for(let {j,keys} of chains){
    let a=clamp((h.close??1)*1.18-[.035,0,.061,.085,.12][j])
    if(h.ease)a=1-(1-h.close)*h.ease[j]
    if(h.adjust)a=clamp(a-h.adjust[j])
    for(let i=0;i<3;i++){
     const k=keys[i]
     if(i===0)at[k].copy(cfg.positions[k]).applyQuaternion(h.q).add(root)
     else at[k].copy(body.offset[k]).applyQuaternion(ori[keys[i-1]]).add(at[keys[i-1]])
     const phase=Math.sin((h.clock||0)*2.29+j*1.867-i*.47)
     const fraction=clamp(a+a*(1-a)*(.137*j-.241*i+.17*phase))
     ori[k].copy(loose.rotation[k]).slerp(cfg.rotation[k],fraction).premultiply(h.q)
    }
   }
  }else for(let k in cfg.positions){
   at[k].copy(cfg.positions[k]).applyQuaternion(h.q).add(root)
   ori[k].copy(h.q).multiply(cfg.rotation[k])
  }
  const center=root.clone().add(cfg.offset.clone().applyQuaternion(h.q))
  body.gripShade(side,center,cfg.axis,h.q,cfg.radius*(h.close??1),h.type==='bolt'?.017:.068,h)
  return center
 }
 return {bind,inv,shape,wrist,pose}
}
