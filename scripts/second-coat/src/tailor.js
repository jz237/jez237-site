import {T,V,group,orb,mesh,rod,line,bake,rng,clamp} from './stage.js'

// A worn work sleeve between a measured point on the brush grip and the shoulder.
// The cloth is cut in rings, with material left for a bend at the elbow.
const axis=V(0,1,0)
function sleeve(parent,color,profile,seed){
 const g=group(parent),random=rng(seed)
 const shape=new T.LatheGeometry(profile.map(([y,r])=>new T.Vector2(r,y)),24)
 const a=shape.attributes.position
 for(let i=0;i<a.count;i++){
   const y=a.getY(i),k=Math.atan2(a.getX(i),a.getZ(i))
   const r=1+.031*Math.sin(6*k+y*31)+.037*Math.cos(3*k-y*7)
   a.setXYZ(i,a.getX(i)*r,y+.018*Math.sin(k*3+y*26)*Math.sin(y*Math.PI),a.getZ(i)*r)
 }
 shape.computeVertexNormals()
 mesh(g,shape,'cloth',color,0,0,0)
 line(g,profile.filter(a=>a[1]>.01).map(([y,r])=>[r,y,0]),.00147,0x867664,'glove',32)
 bake(g)
 return (a,b)=>{
  const delta=b.clone().sub(a)
  g.position.copy(a);g.scale.y=delta.length()
  g.quaternion.setFromUnitVectors(axis,delta.normalize())
 }
}
export function workingArm(parent,tool){
 const coats=[0x977f5d,0x29434c].map((color,index)=>{
  let g=group(parent)
  let upper=sleeve(g,color,[[0,.036],[.02,.065],[.058,.079],[.15,.083],[.25,.078],[.288,.081],[.32,.077],[.36,.078],[.58,.069],[.69,.071],[.83,.064],[.91,.071],[.96,.067],[1,.029]],index+2)
  let lower=sleeve(g,color,[[0,.056],[.036,.073],[.087,.063],[.142,.071],[.167,.07],[.19,.06],[.245,.064],[.36,.062],[.68,.052],[.74,.057],[.79,.046],[.815,.052],[.84,.048],[.861,.055],[.882,.046],[.894,.047],[.94,.047],[.956,.045],[.985,.044],[1,.038]],index+4)
  let join=orb(g,0,0,0,.069,.072,.069,color,'cloth')
  let wrist=orb(g,0,0,0,.038,.039,.039,0x473828,'glove')
  return {g,upper,lower,join,wrist}
 })
 return function pose(actor,first){
  let outfit=coats[first?0:1]
  for(let a of coats)a.g.visible=a===outfit
  const upper=actor.arms[1][0]
  upper.visible=false
  let a=upper.getWorldPosition(V()),b=tool.localToWorld(V(.072,.176,.009))
  let span=a.distanceTo(b),toward=b.clone().sub(a).normalize()
  let normal=V(-.61,-1,.58).normalize()
  normal.addScaledVector(toward,-normal.dot(toward)).normalize()
  let elbow=a.clone().lerp(b,.515).addScaledVector(normal,Math.sqrt(Math.max(.001,.319*.319-span*span*.25)))
  outfit.join.position.copy(elbow);outfit.wrist.position.copy(b)
  outfit.upper(a,elbow);outfit.lower(elbow,b)
 }
}
export function paintersPail(fore){
 const g=group(fore,0,-.30,.016)
 line(g,[[-.084,-.163,0],[-.062,-.052,0],[0,0,0],[.063,-.048,0],[.084,-.163,0]],.0038,0xaaa896,'nickel',22)
 rod(g,[0,-.325,0],[0,-.128,0],.081,0x51636b,'metal',.086,30)
 for(let y of [-.131,-.32])rod(g,[0,y,0],[0,y+.009,0],.088,0xc2c0a4,'nickel',.088,30)
 rod(g,[0,-.127,0],[0,-.12,0],.081,0xf4b440,'base',.081,30)
 for(let i=0;i<5;i++){
  const k=i*.44+1
  line(g,[[.082*Math.sin(k),-.119,.082*Math.cos(k)],[.087*Math.sin(k),-.127,.087*Math.cos(k)],[.085*Math.sin(k),-.15-i*.017,.085*Math.cos(k)]],.0026,0xedb53b)
 }
 return bake(g)
}
