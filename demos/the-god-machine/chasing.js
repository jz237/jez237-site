// Extreme inlays: braided metal wires and raised pins on the working bridge.
// A single matrix stream keeps the geometry budget out of the mobile path.
import {T,V,tau,cos,sin,instances,material} from './atelier.js?v=70'
export function chasing(scene){
 let hub=new T.Group();scene.add(hub)
 let burnish=material(0xe9b76b,.87,.26),bronze=material(0x945736,.82,.4)
 let pins=instances(hub,new T.SphereGeometry(.006,10,6),burnish,720,(o,i)=>{
  let a=i*tau/720,r=1.673+.008*cos(a*72)
  o.position.set(r*cos(a),r*sin(a),.66);o.scale.y=1.32;o.rotation.z=a
 })
 for(let j=0;j<2;j++){
  let f=new T.Curve()
  f.getPoint=(t,v=new V())=>{
   const a=t*tau,r=1.99+.013*sin(144*a+j*Math.PI)
   return v.set(r*cos(a),r*sin(a),.649+.006*cos(a*144+j*Math.PI))
  }
  let o=new T.Mesh(new T.TubeGeometry(f,2304,.005,6,true),j?bronze:burnish)
  o.receiveShadow=true;hub.add(o)
 }
 let pin=instances(hub,new T.BoxGeometry(1,1,1),bronze,432,(o,i)=>{
  let a=i*tau/432
  o.position.set(2.045*cos(a),2.045*sin(a),.664)
  o.rotation.z=a;o.scale.set(.045,.009,.013)
 })
 return (enabled,t,clock)=>{
  hub.visible=enabled&&t<20
  hub.rotation.z=clock*.075
 }
}
