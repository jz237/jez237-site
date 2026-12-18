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
 const shop=['iris','vic','nick'].includes(name)
 const manner={iris:[1.57,.014,.017],vic:[1.29,.022,.023],nick:[1.83,.017,.032]}[name]||[1.6,.009,.017]
 const restShoulder={l:Q(),r:Q()}
 let breath=0,time=0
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
   // Signed axial component before rotating the rigid bone. Keep the skin
   // near the elbow quiet even if the hand rolls over the top of a tool.
   const delta=toWrist.clone().multiply(ori[k].clone().invert())
   const roll=2*Math.atan2(delta.x*long.x+delta.y*long.y+delta.z*long.z,delta.w)
   b.roll=Math.sin(roll)*1.16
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
   if(shop){
    // Reset before each solve so a second pass (e.g. a relaxed wrist) is
    // independent of solver call order. The scapula glides forward on a
    // reach, rotates up overhead and retracts when the hand returns.
    const source=restShoulder[side]
    ori[cl].copy(source)
    derive(b.a)
    const lift=s(-.36,.39,goal.y-at[b.a].y)
    const reach=s(.034,.536,goal.z-at[cl].z)
    const high=s(-.052,.311,goal.y-at[b.a].y)
    const across=s(-.19,.3,-sg*(goal.x-at[b.a].x))
    const protract=.131*reach+.073*across+.038*high
    const raise=.059*lift+.124*high+.027*(h.pressure||0)+.009*breath
    ori[cl].multiply(euler(.06*high,-sg*protract,sg*raise))
    derive(b.a)
   }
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
  if(bias&&!armsOnly&&shop){
   const trail=V(0,0,-1).applyQuaternion(h.q)
   const pull=h.type==='card'?1.36:h.type==='pencil'?1.15:h.type==='sheet'?1.08:bias
   const far=s(.31,.49,goal.distanceTo(at[b.a]))
   pole.normalize().addScaledVector(trail,pull)
   // Under the shoulder the elbow folds towards the ribs. Leave room
   // for the other hand on a crossing reach.
   pole.x+=sg*(far*.108-.147)*(1-s(-.05,.24,goal.y-at[b.a].y))
   pole.y-=.082*(1-far)
  }
  const miss=solve(b,goal,pole,h.q.clone().multiply(hand.inv))
  h.clock=time+seed+sg;h.roll=b.roll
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
  time=t
  const phase=t*manner[0]+seed+.21*Math.sin(.412*t+seed)
  const breathe=breath=.82*Math.sin(phase)+.18*Math.sin(phase*2-.51)
  const nod=.5-.5*Math.cos(t*1.27+seed)
  const lean=tilt||[.05+.009*breathe,.014*Math.sin(.94*t+seed),0]
  const base=at.pelvis.copy(r.pelvis).add(vector(pelvis||[0,-.024,0]))
  set(ori.pelvis,turn)
  let spine=set(Q(),lean)
  if(shop)spine.multiply(euler(-manner[1]*.42*breathe,.009*Math.sin(t*.94+seed),.005*breathe))
  for(let [k,m] of [['spine_01',.28],['spine_02',.61],['spine_03',1]]){
   derive(k);ori[k].copy(ori.pelvis).slerp(spine,m)
  }
  for(let side of sides){
   derive('thigh_'+side)
   copy('clavicle_'+side)
   const shrug=opts['shrug_'+side]||0
   if(shrug)ori['clavicle_'+side].multiply(euler(0,0,shrug*signOf(side)))
   restShoulder[side].copy(ori['clavicle_'+side])
   copy('upperarm_'+side)
  }
  derive('neck_01')
  const look=set(Q(),head||[.04+.022*Math.sin(2.1*t+seed),.087*Math.sin(.63*t+seed),.017*Math.sin(t+seed)])
  if(shop)look.multiply(euler(manner[2]*(nod-.48)+.008*breathe,.018*Math.sin(.92*t+seed),.013*Math.sin(phase*.55)))
  ori.neck_01.copy(spine).slerp(look,.38)
  derive('head');ori.head.copy(look)
  const d=(t+seed+.213*Math.sin(t*.61))%3.89,q=(t+seed*3.4+.273*Math.cos(t*.33))%5.65
  const wink=Math.max(s(0,.074,d)*(1-s(.081,.176,d)),s(0,.064,q)*(1-s(.07,.185,q)))
  const rot=set(Q(),gaze||[.026*Math.sin(t*.89+seed),.052*Math.sin(t*.68+seed)+.027*s(.22,.26,q),0])
  const closeWork=shop&&((t>282&&t<295)||(t>312&&t<340)||(t>=411&&t<422.4))
  const seek=s(.235,.293,d)-s(.744,.831,d)+s(2.06,2.133,d)-s(2.28,2.354,d)
  rot.multiply(euler(.013*seek,-.029*seek+.011*Math.sin(phase*.72)))
  for(let side of sides){
   const key='eye_'+side
   derive(key);ori[key].copy(look).multiply(rot)
   if(closeWork)ori[key].multiply(euler(0,-.045*signOf(side)))
  }
  const squint=closeWork?.082+.043*nod:0
  face.set(Math.max(wink,eyes?.[0]||squint),Math.max(wink,eyes?.[1]||squint*.87),
   (opts.smile||0)+.047*nod+.023*breathe,(opts.brow||0)+.062*seek+.026*breathe)
  return api
 }
 // Aim each eye from its own origin. Limit eye rotation within the head.
 // The additional correction sits on top of the shot's glances and blinks.
 function watch(target,strength=.89){
  const focus=vector(target),front=V(0,0,1).applyQuaternion(ori.head)
  for(const side of sides){
   const k='eye_'+side,ray=focus.clone().sub(at[k]).normalize()
   const arc=Q().setFromUnitVectors(front,ray)
   const limit=Math.min(1,.438/Math.max(.0001,front.angleTo(ray)))
   const desired=Q().slerp(arc,limit).multiply(ori.head)
   ori[k].slerp(desired,strength)
  }
 }
 function restArm(side,t,swing=0){
  const b=arms[side],sg=signOf(side),len=b.span-.024
  const d=V(sg*.063,-Math.sqrt(Math.max(.038,len*len-swing*swing-.016)),.084+swing)
  d.setLength(len).applyQuaternion(shop?Q().slerp(ori.spine_03,.46):ori.spine_03)
  const goal=at[b.a].clone().add(d)
  const elbow=V(sg*.42,-.14,-1)
  let pose=hold('idle',goal,[sg*.016,-1,.29+swing*1.78],[sg*.38,.2,1],elbow)
  pose.close=.639+.138*Math.cos(t*1.397+seed+sg)
  if(shop){
   pose.adjust=[.133,.056,.038,-.05,.072].map((a,i)=>a*Math.sin(.93*t+sg+seed+i*.719))
   pose.q.premultiply(euler(.016*breath,.058*Math.cos(.85*t+seed),sg*.04*breath))
  }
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
 const api={...body,name,armsOnly,at,ori,hands,arms,legs,handles,contacts,attachments,attach,watch,finish,torso,stand,walk,leg,arm,inset,restArm}
 if(!armsOnly)accessories(api)
 ensemble.push(api)
 finish()
 return api
}
