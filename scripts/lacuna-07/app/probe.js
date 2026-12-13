import {T,V,PI,TAU,sin,cos,wrap,clamp,mix,smooth,bell,group,mesh,gate} from './core.js'
import {Braid} from './water.js'
import {box,ball,drum,ring,std,basic,batch} from './set.js'
import {eyeBatch} from './eyes.js'
import {sites} from './fauna.js'
import {foldRadius} from './tissue.js'
const Y=V(0,1,0),up=V(0,1,0)
function fit(obj,a,b){
 let t=V().subVectors(b,a),len=Math.max(.00001,t.length())
 obj.position.copy(a)
 obj.quaternion.setFromUnitVectors(Y,t.multiplyScalar(1/len))
 obj.scale.y=len
}
function clampTube(p,r=.796){
 const d=Math.hypot(p.x,p.z);if(d>r){p.x*=r/d;p.z*=r/d}
 p.y=clamp(p.y,-.87,.916);return p
}
export class Collector{
 constructor(w){
  this.world=w
  const {brushed,dark,black,ceramic,bronze,gasket,nickel}=w.well.m
  const root=this.root=group(w.scene)
  const base=this.base=group(root)
  drum(base,dark,0,.036,0,.082,.064)
  drum(base,nickel,0,.005,0,.053,.061)
  ring(base,bronze,.061,.016,.006,36)
  for(let k=0;k<8;k++){
   let a=k*PI/4;drum(base,gasket,.066*sin(a),.003,.066*cos(a),.004,.009,6)
  }
  batch(base)
  this.links=[]
  for(let k=0;k<2;k++){
   const o=group(root)
   drum(o,brushed,0,.5,0,.024,1,20)
   for(let i=0;i<3;i++){
     let a=i*TAU/3
     box(o,k?dark:ceramic,.022*cos(a),.27,.022*sin(a),.009,.53,.009,.002)
     drum(o,bronze,.021*cos(a),.713,.021*sin(a),.003,.317,8)
   }
   for(let i of [.1,.14,.49,.82,.93])drum(o,i===.14?bronze:gasket,0,i,0,.029,.027,20)
   batch(o);this.links.push(o)
  }
  this.joint=group(root)
  ball(this.joint,gasket,0,0,0,.048)
  drum(this.joint,dark,0,0,0,.038,.106,32)
  for(let sign of [-1,1]){
   ring(this.joint,bronze,.026,sign*.053,.004,24);drum(this.joint,nickel,0,sign*.057,0,.014,.008,6)
  }
  batch(this.joint)
  this.tool=group(root)
  const shell=group(this.tool)
  drum(shell,gasket,0,-.015,0,.037,.073,36)
  drum(shell,ceramic,0,-.017,0,.038,.041,36)
  drum(shell,brushed,0,.04,0,.021,.067,32)
  drum(shell,nickel,0,.093,0,.0066,.057,24)
  for(let i=0;i<8;i++)ring(shell,i===2?bronze:dark,.023,.016+i*.006,.0024,32)
  ball(shell,black,0,.12,0,.0078,.002,.0078)
  this.led=basic(0xb6f6dd,1.3)
  ring(shell,this.led,.038,.008,.00194,40)
  batch(shell)
  this.fingers=[]
  const flesh=std(0xa45132,.064,.23),vein=std(0x76321c,.17,.22)
  for(let k=0;k<3;k++){
   const m=group(this.tool);m.rotation.y=k*TAU/3
   const a=group(m,.031,.007,0)
   box(a,nickel,0,.024,0,.009,.052,.009,.003)
   ball(a,bronze,0,.048,0,.008)
   const b=group(a,0,.048,0)
   box(b,ceramic,0,.026,0,.008,.056,.007,.002)
   ball(b,gasket,0,.055,0,.0047,.008,.006)
   const pad=ball(b,flesh,0,.047,0,.008,.024,.012)
   this.fingers.push({a,b,pad})
  }
  this.cable=new Braid(root,3,31,.0041,gasket)
  this.growth=new Braid(root,12,23,.0041,vein)
  this.tongues=new Braid(root,9,22,.0025,flesh)
  this.lid=group(this.tool,0,-.019,.037)
  ball(this.lid,flesh,0,0,0,.033,.017,.014)
  ball(this.lid,std(0xd9984c,.32,.12),0,0,.009,.011,.011,.008)
  ball(this.lid,std(0x140f09,.19,.04),0,0,.014,.005,.008,.005)
  batch(this.lid)
  this.organ=eyeBatch(root,w.u,1,76,1)
  this.contactLight=new T.PointLight(0xe1f4f3,0,.51,1.46)
  w.scene.add(this.contactLight)
  this.matrix=new T.Matrix4()
  this.target=V();this.tip=V();this.elbow=V();this.wrist=V()
  this.extent=0;this.pin=0;this.coord=.0
 }
 update(s){
  let tool=s.probe
  let visible=!!tool||s.behind>0||s.incident!=null
  this.root.visible=visible
  if(!visible){this.contactLight.intensity=0;return}
  let site=sites[s.pinSite||0],a=site.a,b=site.b
  let plane=this.world.rig.basis(a,b,foldRadius(a,b))
  const pressure=tool?.push||0,reach=tool?.reach||0,age=s.life||s.t
  const infected=s.infest||0,theta=tool?clamp(Math.atan2(plane.p.x,Math.max(.31,plane.p.z)),-.96,.96):-.35+.186*(s.behind||0)
  const station=.66
  let base=this.base.position.set(station*sin(theta),.942,station*cos(theta))
  // Leave a free sight line from the front of the tank to the contact.
  let dir=plane.z.clone().multiplyScalar(.62)
  dir.x-=.28;dir.y+=.83;dir.z+=.31
  dir.normalize()
  this.target.copy(plane.p)
  let safe=base.clone().add(V(0,-.18,-.019))
  const wrist=this.wrist.copy(plane.p).addScaledVector(dir,.121-pressure*.0019)
  wrist.z+=.031*(1-reach)
  wrist.lerp(safe,1-reach)
  if(s.incident!=null){
    wrist.addScaledVector(V(sin(age*2.44),cos(age*3.7),sin(age*4.66)),.054*infected)
  }
  clampTube(wrist)
  this.contactLight.position.copy(wrist).addScaledVector(plane.z,.115);this.contactLight.intensity=.084*reach
  let approach=dir.clone().negate().lerp(V(0,-.97,-.25),1-reach).normalize()
  this.tip.copy(wrist).addScaledVector(approach,.12)
  const elbow=this.elbow.lerpVectors(base,wrist,.46)
  elbow.x+=.163*cos(theta)*(-.53-reach*.47)
  elbow.z+=.115*reach+.027*infected*sin(age*3.2)
  elbow.y-=.036
  clampTube(elbow)
  fit(this.links[0],base,elbow);fit(this.links[1],elbow,wrist)
  this.joint.position.copy(elbow);this.joint.quaternion.setFromUnitVectors(up,V().crossVectors(V().subVectors(wrist,elbow),V().subVectors(base,elbow)).normalize())
  this.tool.position.copy(wrist);this.tool.quaternion.setFromUnitVectors(up,approach)
  for(let [j,{a,b,pad}] of this.fingers.entries()){
    let curl=pressure+.47*infected*sin(j*2+age*2.91)
    a.rotation.z=-.29+.43*curl;b.rotation.z=.732-.12*curl
    pad.visible=infected>.002;pad.scale.set(.009*infected,.023*infected,.01*infected)
  }
  this.led.color.setHex(infected>.32?0xe68137:pressure>.25?0xffcf73:0x76ded7)
  const mid=elbow.clone().multiplyScalar(2).addScaledVector(base,-.5).addScaledVector(wrist,-.5)
  function center(p,t){
   return p.copy(base).multiplyScalar((1-t)**2).addScaledVector(mid,2*t*(1-t)).addScaledVector(wrist,t*t)
  }
  this.cable.update((p,i,f)=>{
   center(p,f)
   let th=i*TAU/3+f*2.6
   p.x+=.038*cos(th);p.z+=.038*sin(th);p.y-=.028*sin(PI*f)
  })
  this.lid.visible=false
  this.organ.inst.visible=this.tongues.obj.visible=this.growth.obj.visible=infected>.002
  if(infected>.002){
   const eyepos=wrist.clone().add(V(.013,-.014,.032))
   const q=.036*infected
   this.organ.put(0,this.matrix.makeScale(q,q,q).setPosition(eyepos),smooth(.04,.61,infected)*(1.-.94*bell(age%4.9,.53,.108)),.303,1.,.83)
   this.organ.done()
   this.growth.update((p,i,f)=>{
    const l=1-f*infected,h=.034+.013*sin(i*4.+l*21.+age*2.2)+.011*sin(l*44-i)
    center(p,l);p.x+=h*sin(i*5+l*7);p.z+=h*cos(i*5+l*7)
   },(k,f)=>infected*(1+1.1*sin(PI*f))*(1-.88*f))
   this.tongues.update((p,k,f)=>{
    const r=f*.071+.008,th=k*2.4+age*.92+f*2.6
    p.copy(wrist).addScaledVector(approach,.036+f*infected*(.124+.029*sin(age*2+k)))
    p.x+=r*sin(th);p.y+=r*cos(th);p.z+=r*sin(th*2.)
   },(i,f)=>infected*2.14*(1-f*.96))
  }
 }
}
