// Absolute, reproducible footfalls. A walk along a curved path has two distinct shoe
// paths. The planted sole stays in world space through a turn or change in elevation.
import {T,V,group,mesh,shader,board,clamp,mix,s} from './stage.js'
import {euler,local} from './anatomy.js'
import {noShadow,noMirror} from './renderer.js'
export const sides=['r','l'],sign=k=>k==='l'?1:-1
let mat
export function floorShadow(parent){
 if(!mat)mat=shader(`
 void main(){
  vec2 p=(st-.5)*2.;
  float d=dot(p,p);
  float occlusion=.34*exp(-d*2.9)+.26*exp(-d*7.);
  gl_FragColor=vec4(.004,.004,.006,occlusion*(1.-smoothstep(.72,1.,d)));
 }`,{},{transparent:true,depthWrite:false})
 const g=group(parent)
 noShadow.push(g);noMirror.push(g)
 const shade=board(g,0,0,0,.367,.57,mat);shade.rotation.x=-Math.PI/2
 return g
}
export function shoeShadows(a,worldHeight=null){
 const list=sides.map(()=>floorShadow(a.g))
 return (level=worldHeight)=>{
  for(let [i,side] of sides.entries()){
   let k='foot_'+side,ankle=a.at[k],q=a.ori[k]
   let sole=V(0,-a.rest[k].y,.061).applyQuaternion(q).add(ankle)
   let floor=typeof level==='function'?level(sole,side):level||0
   let shadow=list[i]
   shadow.visible=sole.y-floor<.124
   shadow.position.set(sole.x,floor+.003,sole.z)
   shadow.rotation.y=new T.Euler().setFromQuaternion(q,'YXZ').y
   shadow.scale.setScalar(1+clamp(sole.y-floor)*2.4)
  }
 }
}
// At a bench, shuffle parallel to the work. Keep one sole planted through each
// transfer and let the leading shoe move first. Motion can be scrubbed in either direction.
export function shuffle(distance,cycles,fraction,width=.152,stagger=.04){
 const heels={},step=distance/cycles
 const d=clamp(fraction)*cycles,phase=d-Math.floor(d)
 for(let side of sides){
  const k=sign(side)
  const lead=k*step>0
  const u=lead?s(.018,.46,phase):s(.498,.977,phase)
  const lift=Math.sin(Math.PI*u)
  heels[side]={p:[k*width+step*(u-phase),lift*.047,k*stagger],
   q:euler(.058*lift,k*.18,Math.cos(Math.PI*u)*lift*.072)}
 }
 return heels
}
const rotate=(v,yaw)=>v.applyAxisAngle(V(0,1,0),yaw)
export function stepPath(person,route,height,start,end,options={}){
 const count=260,table=[]
 let length=0,walked=0
 const shade=shoeShadows(person)
 for(let i=0;i<=count;i++){
  const t=mix(start,end,i/count),{x,z,yaw}=route(t)
  if(i){
   let last=table[i-1]
   const dist=Math.hypot(x-last.x,z-last.z)
   length+=dist+.175*Math.abs(yaw-last.yaw)
   walked+=dist
  }
  table.push({x,z,yaw,length,walked})
 }
 const steps=Math.max(2,Math.round(length/(options.pace||.452)))
 const anchors={}
 function sample(d){
  let len=clamp(d/steps)*length
  let j=0
  while(j<count-1&&table[j+1].length<len-1e-7)j++
  let a=table[j],b=table[j+1],p=clamp((len-a.length)/Math.max(.000001,b.length-a.length))
  return {x:mix(a.x,b.x,p),z:mix(a.z,b.z,p),yaw:mix(a.yaw,b.yaw,p)}
 }
 function lock(side,key){
  let tag=side+key
  if(anchors[tag])return anchors[tag]
  let sg=sign(side)
  let p=sample(key)
  const foot=rotate(V(sg*(options.width||.116),0,0),p.yaw).add(V(p.x,0,p.z))
  let angle=p.yaw+sg*.079
  foot.y=height(foot.x,foot.z)
  return anchors[tag]={p:foot,yaw:angle}
 }
 function step(t,pose={}){
  let index=clamp((t-start)/(end-start))*count
  let i=Math.min(count-1,Math.floor(index)),a=table[i],b=table[i+1]
  const d=mix(a.length,b.length,index-i)*steps/length
  const {x,z,yaw}=route(t)
  const g=person.g
  let y=height(x,z)
  if(options.smoothHeight){
   // The hip rises between two planted feet, over a longer span than the curb itself.
   y=0
   for(let q=-5;q<=5;q++){
    const point=sample(d+q*.118)
    y+=height(point.x,point.z)*(6-Math.abs(q))/36
   }
  }
  g.position.set(x,y,z);g.rotation.y=yaw
  let heels={},floors={},sway=(options.loaded?.037:.019)*Math.sin((d+.12)*Math.PI),dy=-.02-(options.loaded?.023:.017)*Math.cos(d*2*Math.PI)
  for(let [j,side] of sides.entries()){
   let off=j^Number(!!options.swap)
   let prev=Math.floor((d-off)/2)*2+off
   const f=d-prev,next=prev+1.382
   const from=lock(side,prev-.618),to=lock(side,next)
   let u=s(.045,.84,f)
   let center=from.p.clone().lerp(to.p,u)
   let air=Math.sin(u*Math.PI)
   const rise=to.p.y-from.p.y
   let high=mix(from.p.y,to.p.y,rise>0?s(.036,.52,f):s(.5,.84,f))
   center.y=high+(options.loaded?.051+.053*s(.014,.097,Math.abs(rise)):.081)*air
   let angle=mix(from.yaw,to.yaw,u)
   let q=euler(.113*air*Math.cos(Math.PI*u),angle-yaw,.03*air*sign(side))
   let sole=local(g,center)
   heels[side]={p:sole,q}
   floors[side]=height(center.x,center.z)-y
   // Preserve the compressed leg on steps, avoiding both skating and knee stretch.
   const leg=person.legs[side],hip=person.rest[leg.a]
   const ankle=V(0,person.rest[leg.c].y,0).applyQuaternion(q).add(sole)
   const radial=(ankle.x-hip.x-sway)**2+(ankle.z-hip.z)**2
   const allowed=Math.sqrt(Math.max(.02,(leg.span-.008)**2-radial))+ankle.y-hip.y
   dy=Math.min(dy,allowed)
  }
  let bob=Math.cos(d*Math.PI)
  person.stand(pose.time??t,{turn:[0,.055*bob,-.014*bob],tilt:[.103,-.067*bob,.027*bob],
   head:[.094,-.045*bob,0],...pose,pelvis:[sway,dy-(pose.drop||0),0],heels,busy:'lr'})
  for(let side of sides)if(!pose.busy?.includes(side))person.restArm(side,pose.time??t,sign(side)*bob*(pose.swing??.135))
  shade((v,k)=>floors[k])
  return d
 }
 step.lengthM=walked
 return step
}
