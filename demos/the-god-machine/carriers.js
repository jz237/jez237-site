import {T,V,tau,pi,cos,sin,group,instances,obj,glow,material,ring,lamp,shader,smooth} from './atelier.js?v=60'
// Tenders carry real assemblies. A cargo's original matrices are not
// reconstructed: we add its shared transit offset until its clutch closes.
export function flotilla(shrine,machine){
 const alloy=material(0xb67f42,.79,.33),dark=material(0x122637,.64,.31),ivory=material(0xe1c89d,.61,.36),plasma=glow(0xffc364)
 const goods=new Map(),boats=[]
 const rib=new T.BoxGeometry(),tank=new T.SphereGeometry(1,24,14),rail=new T.CylinderGeometry(.023,.023,1,9)
 for(let [j,n,arrival] of [[0,2,16.7],[2,1,14.8],[3,2,19.1],[5,1,20.2]]){
  const cargo=machine.gears[j][n],p=cargo.getWorldPosition(new V()),side=Math.sign(p.x)||1
  const ship=group(shrine),hull=group(ship),screws=[],ropes=[]
  const offset=new V()
  goods.set(cargo,offset)
  let hold=obj(hull,tank,dark);hold.scale.set(1.16,.232,.46)
  obj(hull,tank,ivory,side*.47,.154,0).scale.set(.51,.164,.36)
  obj(hull,tank,dark,side*.71,.18,0).scale.set(.322,.144,.318)
  for(let s of [-1,1]){
   obj(hull,rib,alloy,0,-.025,.43*s).scale.set(1.82,.104,.29)
   let g=group(hull,0,-.084,.62*s)
   obj(g,tank,alloy).scale.set(.95,.151,.162)
   instances(g,new T.TorusGeometry(.164,.014,6,22).rotateY(pi*.5),dark,10,(o,i)=>{
    let a=(i-4.5)*.157;o.position.x=a;o.scale.setScalar(Math.sqrt(1-a*a))})
   let prop=group(g,-side*.85)
   screws.push(prop)
   for(let m=0;m<2;m++){
    let r=ring(prop,.35-m*.06,.026,m?plasma:alloy);r.rotation.y=pi*.5
   }
   instances(prop,rib,alloy,6,(o,i)=>{
    let a=i*pi/3;o.position.set(0,sin(a)*.19,cos(a)*.19);o.scale.set(.039,.091,.24);o.rotation.x=-a
   })
   for(let x of [-1,1]){
    const cable=obj(ship,rail,alloy,x*.361,-.55,s*.121)
    ropes.push(cable)
   }
  }
  instances(hull,rib,plasma,14,(o,i)=>{
   o.position.set((i%7-3)*.112,.119,(i>6?1:-1)*.421);o.scale.set(.044,.041,.033)
  })
  boats.push(t=>{
   const z=t-arrival,f=smooth(z,-7.5,0),lift=smooth(z,-9,-1),release=smooth(z,0,1.4),exit=smooth(z,.45,6)
   offset.set(side*(9.4+sin(arrival)*2.4)*(1-f),(-7.8-p.y)*(1-lift)+3.24*sin(pi*f),(1-f)*6.11+sin(f*pi)*2.9)
   ship.position.copy(p).add(offset);ship.position.y+=1.62+exit*8
   ship.position.x+=side*exit*11;ship.position.z+=exit*3.43
   hull.rotation.z=side*.14*sin(f*pi)-side*.53*exit
   hull.rotation.y=side*exit*.7
   ship.visible=z>=-9.1&&z<6.7
   for(let screw of screws)screw.rotation.x=t*16.8
   for(let rope of ropes){
    rope.scale.y=1.13*(1-release);rope.position.y=-.25-rope.scale.y*.5;rope.visible=release<1
   }
  })
 }
 return {advance(t){for(let boat of boats)boat(t)},track(o){
  for(let p=o;p;p=p.parent)if(goods.has(p))return goods.get(p)
 }}
}
