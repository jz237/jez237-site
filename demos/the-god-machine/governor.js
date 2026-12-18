import {eddies} from './drift.js?v=70'
import {corundum} from './cutstone.js?v=70'
// The first room is inside the endstone. One pitch of the driven pinion
// disappears; all the downstream parts remember the lost pitch.
import {T,V,pi,tau,cos,sin,smooth,rail,obj,material,instances,lamp,rng,clouds,shader} from './atelier.js?v=70'
import {group,polar,bar,ball,rim,band,bolt,batch,wheel,gold,brass,steel,bronze,ink,black,dial} from './forge.js?v=70'
import {mechanism,rollers,track,SKIP,pitch,r,L,joint} from './escapology.js?v=70'
import {keyShadow} from './temper.js?v=70'
export function governor(scene,u){
 const R=rng(6991),layer=group(scene),A=group(layer,-2.16,0,0),B=group(layer,1.08,0,0)
 const key=new T.DirectionalLight(0xffdfb7,2.65);key.position.set(-7,7,5)
 scene.add(key);const shadow=keyShadow(key,5.6);shadow.normalBias=.0018
 const edge=new T.DirectionalLight(0x97deff,1.39);edge.position.set(4,2,-3);scene.add(edge)
 const heat=lamp(scene,0xff7e25,1.92,0,-1,-1.85,8),pinlight=lamp(scene,0x81cfff,1.8,1.9,-2,.67,5)
 scene.environmentIntensity=.48
 const core=lamp(scene,0xffb550,0,0,.003,.29,1.72)
 const jewel=new T.MeshPhysicalMaterial({color:0x7f0015,metalness:.43,roughness:.112,clearcoat:1,clearcoatRoughness:.051,emissive:0x500005})
 const ruby=corundum(u)
 const coreMat=material(0x164d52,.4,.145)
 function chaton(g,r,z,gem){
  band(g,r*.89,r*.33,.074,z,bronze);rim(g,r,.013,z+.036,gold)
  band(g,r*.66,r*.21,.057,z+.04,gold)
  let stone=ball(g,gem===jewel?ruby:gem,0,0,z+.053,r*.60);stone.scale.z=r*.275
  for(let i=0;i<8;i++){let h=polar(g,i*tau/8)
   bar(h,i%2?gold:steel,.79*r,0,z+.08,r*.29,r*.09,.07)
   if(i%2===0)bolt(h,.879*r,0,z+.12,r*.062)
  }
 }
 // A single complete escapement train. Centred radii are n × .12 / 2.
 wheel(A,36,brass,.12,false,0);wheel(B,18,steel,.12)
 band(A,1.89,.11,.044,.089,bronze);band(A,1.89,.075,.01,.114,dial)
 for(let part of [A,B]){
  let h=part===A?1.73:.725
  for(let i=0;i<12;i++){
   let f=polar(part,tau*i/12)
   bar(f,bronze,h*.73,0,-.019,h*.75,.051,.085)
   if(i%2===0){
    bar(f,gold,h*.73,0,.043,h*.57,.017,.011)
    for(const m of [.54,.85])bolt(f,h*m,0,.062,.03)
   }
  }
  band(part,h,.077,.095,0,ink);rim(part,h,.012,.053,gold)
 }
 chaton(A,.39,.119,jewel)
 // The shearing insert fills the missing casting until its retaining dogs fail.
 const housing=group(A,2.022,0,0),keyStone=group(housing)
 const tooth=new T.Shape()
 ;[[.0,-.123],[.241,-.052],[.25,-.032],[.25,.032],[.241,.052],[0,.123]].forEach(([x,y],i)=>i?tooth.lineTo(x,y):tooth.moveTo(x,y))
 obj(keyStone,new T.ExtrudeGeometry(tooth,{depth:.1,bevelSize:.006,bevelThickness:.005,bevelSegments:3}),gold,0,0,-.05)
 for(let sign of [-1,1]){
  bar(housing,ink,-.024,.085*sign,.067,.134,.031,.024)
  bolt(housing,-.044,.085*sign,.086,.019)
  bar(keyStone,bronze,.087,sign*.028,.057,.143,.009,.008).rotation.z=-sign*.18
 }
 ball(keyStone,jewel,.14,0,.058,.021).scale.z=.012
 const heel=group(layer,1.08,-L,0)
 function sprocket(p,stone){
  band(p,.143,.17,.406,.202,ink)
  wheel(p,rollers,bronze,2*r/rollers)
  const a=group(p,0,0,.419);wheel(a,rollers,steel,2*r/rollers)
  band(a,.333,.063,.073,.042,brass)
  rim(a,.351,.013,.078,gold);rim(a,.312,.007,.087,gold)
  chaton(a,.215,.101,stone)
 }
 // Only the rear bearing carries the 18 tooth pinion. The two smaller
 // sprockets and the free end of the drum sit ahead of that gear plane.
 const spindle=group(B,0,0,.122)
 sprocket(spindle,coreMat)
 const drum=group(heel,0,0,.122);sprocket(drum,jewel)
 for(let i=0;i<9;i++)rim(heel,.254,.018,-.12-i*.041,bronze)
 for(let z of [-.097,-.479])band(heel,.175,.312,.04,z,gold)
 // Ladder of real link plates. Adjacent plates pivot about a shared pin.
 const links=[]
 for(let i=0;i<rollers+2*track;i++){
  let mount=group(layer,0,0,.541),pivot=group(mount),frame=group(mount)
  band(pivot,.033,.044,.246,0,steel)
  band(pivot,.046,.05,.101,0,black)
  for(let k of [-1,1]){
   let z=k*(.078+.026*(i%2))
   let m=i%2?brass:bronze
   bar(frame,m,pitch/2,0,z,pitch,.09,.022)
   for(let x of [0,pitch]){let cap=group(frame,x,0,z);band(cap,.038,.049,.024,0,m)}
   bar(frame,ink,pitch/2,0,z+.012*k,.073,.019,.005)
  }
  bolt(pivot,0,0,.126,.029,i%2?steel:gold)
  links.push([mount,frame])
 }
 // Winch cable, two guide tubes and coil under tension.
 let block=group(layer),weight=group(layer)
 const railX=1.337
 for(let k of [-1,1]){
  let x=railX+k*.35
  bar(layer,steel,x,-6.95,-.288,.053,6.19,.053)
  for(let y of [-4.53,-9.42])bolt(layer,x,y,-.21,.079)
  bar(weight,gold,k*.274,-.061,0,.169,.142,.087)
 }
 bar(layer,bronze,railX,-9.51,-.41,1.04,.21,.24)
 bar(layer,ink,railX,-6.87,-.86,1.1,5.74,.29)
 const cylinder=new T.CylinderGeometry(.204,.204,.688,48)
 obj(weight,cylinder,brass,0,-.34,0)
 for(let i=0;i<13;i++)obj(weight,new T.CylinderGeometry(.213,.213,i%3?.014:.042,40),i%3?bronze:ink,0,-.647+.051*i,0)
 ball(weight,bronze,0,-.703,0,.23).scale.y=.142
 bolt(weight,0,-.337,.213,.093,steel)
 bar(block,gold,0,0,0,.311,.107,.222);bolt(block,0,0,.11,.048)
 const topGuide=group(layer,railX,-4.51,-.281)
 bar(topGuide,bronze,0,0,-.089,.836,.066,.083)
 for(const k of [-1,1])bolt(topGuide,.35*k,0,-.038,.037)
 const helix=[]
 for(let i=0;i<=324;i++){let a=i*tau/27;helix.push(new V(.12*cos(a),-i/324,.12*sin(a)))}
 const spring=obj(scene,new T.TubeGeometry(new T.CatmullRomCurve3(helix),360,.019,10,false),material(0xd28c4c,.81,.19))
 const thread=obj(scene,new T.CylinderGeometry(.016,.016,1,12),material(0xc2ab82,.72,.32))
 // Receding ranks of dark brass bearing plates and gauges.
 const deep=[]
 for(let j=0;j<3;j++){
  const floor=group(layer,0,0,-1.44-j*1.72)
  for(let i=-2;i<=2;i++){
   let beam=group(floor,i*3.43+.37*j,-2.32,-.54)
   bar(beam,ink,0,0,0,.28,18,.324);bar(beam,bronze,.107,0,.16,.022,18,.029)
   for(let n=0;n<6;n++)bolt(beam,0,2.04*n-5.2,.181,.081)
   for(let y of [-4.21,0,4.21]){
    let f=group(floor,i*3.43+.37*j,y-j*.72,-.145)
    band(f,1.531,.15,.15,0,ink);rim(f,1.474,.018,.075,bronze)
    band(f,.97,.215,.071,0,bronze);rim(f,1.079,.017,.05,brass)
    for(let n=0;n<6;n++){let m=polar(f,n*pi/3);bar(m,ink,.726,0,0,1.41,.131,.072)}
    deep.push([f,(i+j)%2?1:-1])
   }
  }
 }
 for(let x of [-2.16,1.08,-4.7,4.59]){
  let panel=group(layer,x,-2.7,-.88)
  bar(panel,black,0,0,0,.68,15,.226)
  bar(panel,bronze,.309,0,.12,.041,15,.047)
  bar(panel,brass,-.307,0,.12,.016,15,.033)
  for(let i=0;i<18;i++)bolt(panel,.205*(i%2?1:-1),i*.599-5.4,.122,.043)
 }
 for(let polarPart of [A]){
  band(polarPart,.73,.19,.034,.096,dial)
  for(let i=0;i<36;i++){
   const ray=polar(polarPart,i*tau/36)
   bar(ray,i%3?bronze:gold,.54,0,.106,i%3?.067:.127,.014,.009)
   if(i%6===0)bolt(ray,.46,0,.112,.031,gold)
  }
  rim(polarPart,.612,.008,.106,gold)
 }
 const packed=batch(layer);for(let b of packed.sets)b.userData.shared=b.userData.original=true
 // A single meniscus stretches between the keeper and its brass tooth.
 const oil=new T.MeshPhysicalMaterial({color:0x5c3422,roughness:.091,metalness:.55,iridescence:1,iridescenceIOR:1.47,iridescenceThicknessMinimum:220,iridescenceThicknessMaximum:530,clearcoat:1})
 const film=obj(scene,new T.SphereGeometry(1,24,12),oil)
 const stains=instances(scene,new T.SphereGeometry(1,12,8),oil,160,(o,i)=>{
  const a=tau*i/160,r=1.703+R()*.08
  o.position.set(r*cos(a)-2.16,r*sin(a),.054);o.scale.setScalar(.003+R()**4*.017)
 })
 const beads=instances(scene,new T.SphereGeometry(1,18,10),oil,29,()=>{})
 const bead=new T.Object3D(),seeds=Array.from({length:beads.count},()=>[R(),R(),R(),R()])
 const wind=eddies(scene,u,true)
 const p0=new V(),p1=new V(),up=new V(0,1,0),delta=new V()
 scene.userData.dispose=()=>{jewel.dispose();coreMat.dispose();ruby.dispose()}
 return s=>{
  wind(s)
  let m=mechanism(s),t=s-SKIP,b=smooth(t,-1.07,.16),fall=Math.max(0,t-.22)
  const slip=.037*Math.exp(-Math.abs(t)*3.71)*sin(t*31)
  A.rotation.z=m.input;B.rotation.z=m.output+slip;heel.rotation.z=m.output+m.lash
  for(let [o,d] of deep)o.rotation.z=m.output*d*.39
  const free=Math.min(3.1,fall)
  keyStone.position.set(.043*b+.041*free-.12*free*free,-.082*b-.54*free*free,.39*b+.316*free)
  keyStone.rotation.set(.53*b+free*3.33,.19*b-.8*free,-.17*b-.65*free)
  keyStone.visible=t<3.1
  for(let i=0;i<links.length;i++){
   const [x,y]=joint(i,m,slip),[a,b]=joint(i+1,m,slip),[parent,f]=links[i]
   parent.position.set(x+1.08,y,.541);f.rotation.z=Math.atan2(b-y,a-x)
   f.scale.x=Math.hypot(b-y,a-x)/pitch
  }
  const top=-5.12+m.wind+.21*m.lash, mass=-6.11+m.h
  block.position.set(railX,top,-.276);weight.position.set(railX,mass,-.276)
  spring.position.copy(block.position);spring.scale.y=Math.max(.1,top-mass)
  thread.position.set(railX,(top-L)*.5,-.276);thread.scale.y=-L-top
  packed.sync()
  housing.getWorldPosition(p0);keyStone.getWorldPosition(p1)
  delta.subVectors(p1,p0);let length=delta.length()
  film.visible=t>-.98&&t<.21&&length>.012
  if(film.visible){film.position.lerpVectors(p0,p1,.5);film.quaternion.setFromUnitVectors(up,delta.normalize());film.scale.set(.011,.51*length,.011)}
  beads.visible=t>-.04&&t<3.16
  if(beads.visible){
   let k=Math.max(0,t+.04)
   seeds.forEach(([a,c,d,e],i)=>{
    bead.position.set(-.06+(a-.5)*.62*k,-.126+.58*c*k-.41*k*k,.21+.217*k*(.2+d))
    bead.scale.setScalar((.003+.01*e*e)*smooth(k,.01,.14)*(1-smooth(k,1.4,3.16)))
    bead.updateMatrix();beads.setMatrixAt(i,bead.matrix)
   })
   beads.instanceMatrix.needsUpdate=true;beads.frustumCulled=false
  }
  const flash=smooth(t,-1,0)*(1-smooth(t,.35,1.7))
  core.position.lerpVectors(p1,p0,.27);core.position.z+=.26
  core.intensity=.033+.25*flash;core.visible=t>-3&&t<2
  key.position.set(-7+12*smooth(s,2,30),7.2,4.31+sin(.53*s))
  pinlight.position.y=-1.9-4.3*smooth(s,18,29)+6*smooth(s,30,39)
  heat.intensity=3.9+1.74*sin(s*.53)
  jewel.emissiveIntensity=1.22+flash*3.1
  const c=rail(s,[
   [0,-1.85,-.32,1.6,-2.16,0,.12,.05,40,.96,.51],
   [3,-2.63,.61,2.38,-2.08,-.02,.12,-.02,42,2.32,.36],
   [6,-2.1,1.91,5.8,-.92,0,.08,.15,44,6.1,.15],
   [8.7,-.455,.53,1.74,-.028,-.58,.06,.15,44,1.88,.4],
   [10.43,.084,-.76,1.18,-.026,-.417,.033,.015,42,1.184,.45],
   [11.65,-.43,-.62,1.08,-.044,-.3,.172,-.06,41,1.05,.44],
   [12.28,-.51,-.36,1.145,-.04,-.018,.249,-.08,41,.947,.52],
   [13.23,-.62,-.246,1.49,-.057,-.481,.619,-.23,40,1.13,.42],
   [14.69,.093,-.86,2.88,.4,-1.6,.366,-.37,46,2.39,.21],
   [17.51,1.98,-.61,3.14,.86,-.021,.41,-.13,43,2.93,.41],
   [20.18,1.04,-1.1,1.53,1.58,-1.32,.533,.09,44,1.13,.44],
   [23.6,2.21,-3.88,2.54,1.14,-3.61,.326,.25,42,2.38,.42],
   [27.2,1.9,-5.67,1.18,1.32,-5.81,-.27,-.08,41,1.58,.45],
   [30,.56,-6.92,1.32,1.38,-7.53,-.27,.04,45,1.86,.34],
   [34,-.36,-3.91,7,1.09,-4.11,0,-.28,46,7.16,.17],
   [37,.81,-1.23,8,-.49,-1.4,0,.095,43,8.12,.19],
   [40.34,-2.36,.18,1.92,-2.16,0,.2,-.04,39,1.65,.55],
   [41.04,-2.18,-.1,1.04,-2.16,0,.23,0,39,.81,.62]
  ])
  return c
 }
}
