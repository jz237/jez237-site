import {T,V,scene,group,s,mix,frac,clamp,tau} from './stage.js'
import {accessories} from './kit.js'
import {outfit} from './skin.js'
import {Q,euler,vector,frame,hold,joint,handModel} from './grips.js'
export {Q,euler,vector,frame,hold}
export const ensemble=[]
const sides=['l','r']
const signOf=k=>k==='l'?1:-1
const unit=v=>v.normalize()
const set=(v,a)=>a?.isQuaternion?v.copy(a):v.copy(euler(...(a||[])))
export function local(g,point){
 return vector(point).sub(g.position).applyQuaternion(g.quaternion.clone().invert())
}
export function localQ(g,q){return g.quaternion.clone().invert().multiply(q)}
function axis(a,b,c){
 return b.clone().sub(a).cross(c.clone().sub(b)).normalize()
}
function chain(body,a,b,c){
 const r=body.rest,n=axis(r[a],r[b],r[c])
 const base=frame(body.offset[b],n).invert()
 const jointQ=frame(body.offset[c],n).invert()
 const u=body.offset[b].length(),v=body.offset[c].length()
 return {a,b,c,u,v,span:u+v,base,jointQ}
}
// All joints are solved in the actor's own coordinates. Global transform is left to the scene graph.
export function actor(name,parent=scene,armsOnly=''){
 const body=outfit(parent,name,armsOnly)
 const {g,names,rest:r,offset,face,details,skel}=body
 const at={},ori={},hands={},arms={},legs={},handles={},contacts={},attachments={}
 for(let k of names){at[k]=r[k].clone();ori[k]=Q()}
 const seed=[...name].reduce((a,c)=>(a*1.72+c.charCodeAt(0))%13,0)
 for(let side of sides){
  hands[side]=handModel(body,side,name)
  arms[side]=chain(body,'upperarm_'+side,'lowerarm_'+side,'hand_'+side)
  legs[side]=chain(body,'thigh_'+side,'calf_'+side,'foot_'+side)
 }
 function derive(k){
  const p=body.parent[k]
  return at[k].copy(offset[k]).applyQuaternion(ori[p]).add(at[p])
 }
 function copy(k){
  derive(k);ori[k].copy(ori[body.parent[k]])
 }
 function attach(k){
  if(!attachments[k])attachments[k]=group(g)
  return attachments[k]
 }
 function finish(){
  for(let k in attachments){
   attachments[k].position.copy(at[k]);attachments[k].quaternion.copy(ori[k])
  }
  body.publish(at,ori)
  return api
 }
 function solve(b,goal,pole,twist){
  const {a,b:k,c,u,v}=b
  const {end,bend,miss}=joint(at[a],goal,pole,u,v)
  at[k].copy(bend);at[c].copy(end)
  const n=axis(at[a],bend,end)
  ori[a].copy(frame(bend.clone().sub(at[a]),n)).multiply(b.base)
  ori[k].copy(frame(end.clone().sub(bend),n)).multiply(b.jointQ)
  if(twist){
   // Share pronation between forearm and wrist. Swing first to preserve both segment lengths.
   const long=unit(end.clone().sub(bend)),ref=offset[c].clone().applyQuaternion(twist).normalize()
   const toWrist=Q().setFromUnitVectors(ref,long).multiply(twist)
   ori[k].slerp(toWrist,.76)
  }
  return miss
 }
 function leg(side,sole,q=Q(),pole=V(0,0,1)){
  const b=legs[side],goal=vector(sole).add(V(0,r[b.c].y,0).applyQuaternion(q))
  const miss=solve(b,goal,vector(pole))
  ori[b.c].copy(q)
  copy('ball_'+side)
  contacts[side]={miss,goal}
  return miss
 }
 function arm(side,h){
  const b=arms[side],hand=hands[side],goal=hand.wrist(h)
  const cl='clavicle_'+side,sg=signOf(side)
  if(!armsOnly){
   // Let the shoulder blade follow the reach, retaining the actual collarbone length.
   const d=goal.clone().sub(at[b.a]),span=d.length()
   const follow=clamp((span-b.span+.025)*1.09,0,.105)
   if(follow>.0001){
    const initial=at[b.a].clone().sub(at[cl]).normalize()
    const toward=at[b.a].clone().addScaledVector(d,follow/span).sub(at[cl]).normalize()
    ori[cl].premultiply(Q().setFromUnitVectors(initial,toward))
    derive(b.a)
   }
  }
  const pole=(h.pole||V(sg*.57,-.81,-.9)).clone()
  // The wrist is most comfortable when the elbow trails the metacarpals.
  // Bias the bend plane without moving a contact point or stretching a bone.
  const bias={sheet:.72,card:.61,point:.79,pencil:.64,bar:.39,support:.44}[h.type]
  if(bias&&!armsOnly&&['iris','vic','nick'].includes(name)){
   const trail=V(0,0,-1).applyQuaternion(h.q)
   pole.normalize().addScaledVector(trail,bias)
  }
  const miss=solve(b,goal,pole,h.q.clone().multiply(hand.inv))
  const point=hand.pose(h,at[b.c],at,ori)
  handles[side]={...h,point,goal,miss}
  return point
 }
 function inset(side,h,shoulder){
  // Insert cameras see a cropped costume. The shot still has a real shoulder and elbow.
  const p=hands[side].wrist(h)
  at[arms[side].a].copy(p).add(vector(shoulder))
  return arm(side,h)
 }
 function torso(t,opts={}){
  const {pelvis,turn,tilt,head,gaze,eyes}=opts
  const breathe=Math.sin(t*1.81+seed)
  const lean=tilt||[.05+.009*breathe,.014*Math.sin(.94*t+seed),0]
  const base=at.pelvis.copy(r.pelvis).add(vector(pelvis||[0,-.024,0]))
  set(ori.pelvis,turn)
  let spine=set(Q(),lean)
  for(let [k,m] of [['spine_01',.28],['spine_02',.61],['spine_03',1]]){
   derive(k);ori[k].copy(ori.pelvis).slerp(spine,m)
  }
  for(let side of sides){
   derive('thigh_'+side)
   copy('clavicle_'+side)
   const shrug=opts['shrug_'+side]||0
   if(shrug)ori['clavicle_'+side].multiply(euler(0,0,shrug*signOf(side)))
   copy('upperarm_'+side)
  }
  derive('neck_01')
  const look=set(Q(),head||[.04+.022*Math.sin(2.1*t+seed),.087*Math.sin(.63*t+seed),.017*Math.sin(t+seed)])
  ori.neck_01.copy(spine).slerp(look,.38)
  derive('head');ori.head.copy(look)
  const d=(t+seed)%3.89,q=(t+seed*3.4)%5.65
  const wink=Math.max(s(0,.074,d)*(1-s(.081,.176,d)),s(0,.064,q)*(1-s(.07,.185,q)))
  const rot=set(Q(),gaze||[.026*Math.sin(t*.89+seed),.052*Math.sin(t*.68+seed)+.027*s(.22,.26,q),0])
  for(let side of sides){
   const key='eye_'+side
   derive(key);ori[key].copy(look).multiply(rot)
  }
  face.set(Math.max(wink,eyes?.[0]||0),Math.max(wink,eyes?.[1]||0),opts.smile||0,opts.brow||0)
  return api
 }
 function restArm(side,t,swing=0){
  const b=arms[side],sg=signOf(side),len=b.span-.024
  const d=V(sg*.063,-Math.sqrt(Math.max(.038,len*len-swing*swing-.016)),.084+swing)
  d.setLength(len).applyQuaternion(ori.spine_03)
  const goal=at[b.a].clone().add(d)
  const elbow=V(sg*.42,-.14,-1)
  let pose=hold('idle',goal,[sg*.016,-1,.29+swing*1.78],[sg*.38,.2,1],elbow)
  pose.close=.639+.138*Math.cos(t*1.397+seed+sg)
  arm(side,pose)
 }
 function stand(t,options={}){
  let {stance=.137,step=.084,heels}=options
  torso(t,options)
  for(let side of sides){
   const sg=signOf(side)
   let foot=heels?.[side]
   leg(side,foot?.p||[sg*stance,0,sg*step],foot?.q||euler(0,sg*.125),[sg*.14,0,1])
   if(!options.busy?.includes(side))restArm(side,t,.027*Math.sin(t*1.73+seed+sg))
  }
  return api
 }
 function walk(t,distance,options={}){
  // In stance the shoe is fixed to the footfall. Lift the heel around the toe before toe-off.
  const stride=options.stride||.67*details.height
  const duty=.583,phase=frac(distance/stride+(options.phase||0))
  const heels={},pole=[],direction=options.reverse?-1:1
  let rise=-.008-.046*(.5+.5*Math.cos((phase-.04)*tau*2))
  const lift=options.lift||.103
  for(let side of sides){
   const sg=signOf(side),a=frac(phase+(side==='r'?.5:0))
   const foot=legs[side].c,ankle=r[foot].y
   let toe=s(.423,duty+.034,a)*(1-s(duty+.037,.87,a))
   let heel=(1-s(0,.09,a))+s(.891,1,a)
   let z=stride*(duty*.5-a+s(duty,1,a))
   let y=lift*Math.sin(Math.PI*s(duty,.978,a))
   const pitch=(.518*toe-.145*heel)*direction
   const reach=pitch>0?details.shoe[0]:details.shoe[1]
   y+=Math.sin(pitch)*reach
   z=z*direction+reach*(1-Math.cos(pitch))
   const x=sg*((options.width||.087)+.018*Math.sin(Math.PI*s(duty,1,a)))
   let q=euler(pitch,sg*.057)
   if(options.ground)y+=options.ground(x,z,side,a)
   heels[side]={p:[x,y,z],q}
   let available=legs[side].span-.002
   let hipMax=Math.sqrt(Math.max(.06,available*available-(x-r[legs[side].a].x)**2-(z+ankle*Math.sin(pitch))**2))
   rise=Math.min(rise,hipMax+y+ankle*Math.cos(pitch)-r[legs[side].a].y)
  }
  const w=phase*tau,yaw=Math.cos(w-.33)*direction,k=.5+.5*Math.cos(2*w)
  const bodyOpts={turn:[0,-.077*yaw,-.03*Math.sin(w)],tilt:[.095+.011*k,.104*yaw,.032*Math.sin(w-.14)],
   head:[.044+.024*Math.sin(2*w),.05*yaw+.13*Math.sin(t*.69+seed),.009*Math.sin(w)],...options,
   pelvis:[.034*Math.sin(w),rise-.009+(options.drop||0),.002],heels,busy:'lr'}
  stand(t,bodyOpts)
  for(let side of sides)if(!options.busy?.includes(side))restArm(side,t,-signOf(side)*yaw*(options.swing??.164))
  return api
 }
 const api={...body,name,armsOnly,at,ori,hands,arms,legs,handles,contacts,attachments,attach,finish,torso,stand,walk,leg,arm,inset,restArm}
 if(!armsOnly)accessories(api)
 ensemble.push(api)
 finish()
 return api
}
