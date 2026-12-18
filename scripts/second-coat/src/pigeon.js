import {T,V,cam,group,box,rod,orb,mesh,line,bake,scene,animate,s,mix,clamp,tau,shader} from './stage.js'
import {noShadow,noMirror} from './renderer.js'
import {featherMaterials,birdForm} from './plumage.js'
import {pinion,rectrices} from './pinions.js'
const pi=Math.PI,rose=0xad554f,crimson=0x883b37,claw=0x4a3834
const height=3.756
export const touchdown=274.638
export function approach(t){
 const r=Math.max(0,touchdown-t)
 // Exponential braking has no overshoot. Yaw is the horizontal derivative.
 const travel=4.137*(r-.619*(1-Math.exp(-r/.619)))
 const zCurve=.329,release=Math.exp(-travel/.973)
 const heading=Math.atan(-zCurve*(1.-release+travel*release/.973))
 const lift=.146*travel+.294*(1-Math.exp(-r*.961))+.093*s(.003,.318,r)
 return {x:4.66-travel,z:-20.072-zCurve*travel*(1-release),y:height+lift,lift,heading}
}
function redFoot(root,side,mat){
 const toeGroup=group(root),s=side
 toeGroup.name=side===1?'Right foot':'Left foot'
 const sole=group(toeGroup,0,.00314,0)
 orb(sole,0,.00024,0,.0064,.00271,.00484,crimson,mat)
 for(let i of [-1,0,1,2]){
  const back=i===2,dx=back?-.021:i===0?.032:.024
  const dz=back?s*.006:i*.0145
  const dy=back?.001:.0011
  const N=back?3:5
  const pts=Array.from({length:N},(_,k)=>{
   let u=k/(N-1)
   return [dx*u,dy*Math.sin(u*pi)-u*.0012,dz*u]
  })
  for(let [j,p] of pts.entries()){
   let d=.00243-j*.000243
   orb(sole,...p,d*1.3,d,d,j%2?0xbf655d:rose,mat)
   if(j<N-1)rod(sole,p,pts[j+1],d*.885,j%2?crimson:rose,mat,d*.743,8)
  }
  let p=pts.at(-1)
  rod(sole,p,[dx*1.089,p[1]+.00061,dz*1.092],.00154,claw,mat,.00123,8)
  rod(sole,[dx*1.089,p[1]+.00061,dz*1.092],[dx*1.194,-.0027,dz*1.183],.00126,claw,mat,.00016,8)
 }
 bake(sole)
 const ankle=group(root),leg=group(root)
 const tibia=rod(ankle,[0,0,0],[0,1,0],.00313,0xa74e48,mat,.00324,12)
 for(let i=0;i<11;i++)rod(ankle,[0,.112+i*.081,0],[0,.143+i*.081,0],.003208,i%3?0xb25046:0xb86059,mat,.00329,10)
 bake(ankle)
 const fluff=orb(leg,0,.578,0,.0113,.532,.01087,0x69717f,mat)
 rod(leg,[0,0,0],[0,.31,0],.00336,crimson,mat,.00457)
 bake(leg)
 const heel=orb(root,0,0,0,.00423,.00408,.00384,0xa65649,mat)
 const pad=V(),bend=V(),hip=V(),up=V(0,1,0),d=V()
 function place(obj,start,end){
  obj.position.copy(start)
  d.subVectors(end,start)
  obj.scale.y=d.length()
  obj.quaternion.setFromUnitVectors(up,d.normalize())
 }
 return (time,h,flare,stretch)=>{
  const lag=time+(s>0?-.024:0)
  const opened=clamp(stretch)
  const landing=1-smooth(-.066,0,lag)
  const tx=.005+s*.01142
  const extension=Math.sin(pi*opened)
  toeGroup.position.set(mix(-.073,tx,opened)+.055*extension,.065*(1-opened)+.0076*landing,.0167*s)
  toeGroup.rotation.z=-.6*(1-opened)-.17*extension
  toeGroup.rotation.y=-s*(.156+.24*extension)
  pad.copy(toeGroup.position);pad.y+=.00388
  const crouch=clamp((.104-h)/.027)
  bend.set(mix(-.057,tx-.0185-.0142*crouch,opened)+.034*extension,mix(.071,pad.y+.029-.0061*crouch,opened),s*.0184)
  hip.set(.004-.021*(1-opened),h-.026,s*.0189)
  heel.position.copy(bend)
  place(ankle,pad,bend);place(leg,bend,hip)
 }
}
const smooth=s
function contactShadow(root){
 let mat=shader(`
  uniform float visibility;
  void main(){
   vec2 q=(st-.5)*2.;
   float a=exp(-dot(q,q)*3.1);
   float heel=exp(-dot(q*vec2(1.1,1.),q)*10.3);
   gl_FragColor=vec4(.004,.003,.004,visibility*(.551*a+.194*heel));
  }`,{visibility:0},{transparent:true,depthWrite:false})
 let m=mesh(root,new T.PlaneGeometry(),mat,0xffffff,0,.00077,0,.386,.207,1)
 m.rotation.x=-pi*.5
 noShadow.push(m);noMirror.push(m)
 return m
}
export function pigeon(){
 const bird=group(),body=group(bird)
 bird.name='Rock pigeon';body.name='Breast'
 const materials=featherMaterials()
 const form=birdForm(body,materials)
 const wings=[-1,1].map(side=>pinion(body,materials,side))
 const tail=rectrices(body,materials)
 const feet=[-1,1].map(side=>redFoot(bird,side,materials.bill))
 const shade=contactShadow(bird)
 const fly=(t,e)=>{
  const dt=t-touchdown,r=Math.max(0,-dt)
  const flap=tau*(5.53*dt+.327+.061*Math.sin(7.43*dt+.62))
  // Deceleration is continuous through toe contact. The sign of the
  // horizontal tangent is always positive. The body yaws into that tangent.
  const {x,z,y:level,lift,heading}=approach(t)
  const flare=s(.79,.163,r),tuck=s(.058,.463,dt),settled=s(.13,.49,dt)
  const open=1-tuck
  const low=s(.62,.047,r)
  const stroke=(.39+.61*s(1.35,.53,r))*(1.-s(-.052,.169,dt))
  const breath=Math.sin(t*6.142+.45)+.213*Math.sin(t*12.42)
  const bob=.0096*Math.sin(flap-.198)*stroke*(1-low)
  bird.position.set(x,level+bob,z)
  bird.rotation.y=heading
  if(e.directed&&dt<.41)e.flutter={x,y:level+.12,z,stroke,flap,open}
  let squash=s(-.037,.086,dt)*(1-s(.093,.371,dt))
  const h=.102+.011*flare*(1-settled)-.027*squash+.00097*breath*settled
  const pitch=mix(-.074,.363,flare)*(1-settled)+.067*settled-.126*squash+.027*stroke*Math.sin(flap-.927)
  body.position.set(squash*.009,h,0)
  body.rotation.z=pitch
  body.rotation.x=(.047*Math.sin(dt*3.74)+.019*Math.sin(flap))*open
  // The head stays close to level as the trunk flares. Small discrete
  // saccades alternate with a sustained look down into the lane.
  let turn=.127+.031*Math.sin(t*5.107)+.028*Math.sin(t*1.964)
  let peck=0,curiosity=0
  if(e.directed){
   const move=(a,b,c,d)=>s(a,b,t)*(1.-s(c,d,t))
   turn+=.439*move(275.419,275.57,276.418,276.63)-.293*move(276.66,276.8,277.29,277.53)+.588*move(277.581,277.789,279.16,279.334)
   peck=.528*move(275.934,276.143,276.356,276.611)+.941*move(277.643,278.242,278.56,279.019)
   curiosity=move(276.869,277.014,277.381,277.69)+.612*move(279.281,279.429,280.082,280.313)
  }else{
   turn+=.612*Math.sin(.961*t)*Math.sin(.796*t)
   peck=s(.58,.981,Math.sin(2.373*t))
  }
  const yaw=mix(-.083+.05*Math.sin(dt*8.),turn,settled)
  const offset=mix(.055-.03*flare,.003+.013*peck+.0046*Math.sin(9.33*t),settled)
  const reach=mix(-.021+.013*flare,.002+.004*curiosity-.0106*peck+.00137*breath,settled)
  const angle=-pitch-.117+.14*settled-.416*peck+.048*curiosity
  let blink=0
  if(e.directed){
   for(const at of [274.721,276.633,278.618,279.491])blink=Math.max(blink,1.-s(.002,.065,Math.abs(t-at)))
  }else blink=1.-s(.008,.075,Math.abs(t%3.371-1.21))
  form.transforms(offset,reach,yaw,angle,blink,breath)
  for(let wing of wings)wing.pose(open,flap,stroke,flare*(1-settled),low,t)
  tail.pose(.037+(.16+.803*flare)*open,mix(-.051,.049,low)-.143*settled+.027*Math.sin(t*4.4),.087*open*Math.sin(t*7.)+.018*Math.sin(t*3.5))
  for(let [i,place] of feet.entries())place(dt,h,flare,s(.618,.027+i*.032,r))
  shade.material.uniforms.visibility.value=s(.086,.015,lift)
  shade.visible=shade.material.uniforms.visibility.value>.001
 }
 animate(e=>{
  const active=e.directed&&e.t>=270.144&&e.t<280
  const parked=!e.directed||e.t<210||e.t>=280
  bird.visible=e.year>=1973&&(active||(parked&&cam.position.z<-12.2))&&cam.position.distanceToSquared(V(4.66,3.911,-20.072))<42*42
  if(!bird.visible)return
  fly(active?e.t:touchdown+1.241+(e.time%137),active?e:{...e,directed:false})
 })
}
