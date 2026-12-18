import {T,V,scene,group,mesh,box,board,line,rod,orb,bake,surface,label,animate,s,mix,tau,clamp} from './stage.js'
import {actor,local,euler,hold} from './anatomy.js'
import {axial} from './grips.js'
import {sides,sign} from './steps.js'
import {rounded,contact} from './transit.js'
const pi=Math.PI,black=0x16181a,iron=0x666364
export function cycling(){
 const cycle=group(),wheels=[]
 for(let x of [-.52,.52]){
  const wheel=group(cycle,x,.336,0)
  mesh(wheel,new T.TorusGeometry(.313,.023,10,41),'base',black,0,0,0)
  mesh(wheel,new T.TorusGeometry(.289,.008,6,37),'metal',iron,0,0,0)
  for(let j=0;j<22;j++)rod(wheel,[0,0,j%2?.027:-.027],[.289*Math.cos(j*tau/22),.289*Math.sin(j*tau/22),0],.002,0x817b75,'metal')
  rod(wheel,[0,0,-.061],[0,0,.061],.043,iron,'metal')
  box(wheel,0,.242,.011,.013,.064,.021,0xe98127,'lit')
  wheels.push(bake(wheel))
 }
 for(let [a,b] of [[[-.52,.336,0],[0,.35,0]],[[0,.35,0],[-.131,.824,0]],[[-.131,.824,0],[-.52,.336,0]],[[0,.35,0],[.35,.83,0]],[[.35,.83,0],[-.139,.792,0]],[[.52,.336,0],[.29,1.055,0]],[[.29,1.055,-.14],[.29,1.055,.14]]])rod(cycle,a,b,.022,0xa7482c)
 rod(cycle,[-.124,.749,0],[-.168,.886,0],.021,iron,'nickel')
 orb(cycle,-.15,.879,0,.121,.033,.073,black)
 rod(cycle,[.383,.932,0],[.449,.932,0],.035,0xf6d88c,surface('litAlways',null,3))
 for(let k of [-1,1]){
  rod(cycle,[.29,1.055,k*.136],[.29,1.055,k*.271],.0155,black)
  line(cycle,[[.227,1.052,k*.196],[.368,.984,k*.199],[.212,.78,k*.151],[.454,.521,k*.049]],.0053,black)
  rod(cycle,[-.52,.336,k*.055],[-.348,.742,k*.055],.009,iron,'metal')
 }
 box(cycle,-.52,.739,0,.396,.036,.207,0x34393b)
 rounded(cycle,-.473,.584,-.146,.321,.322,.15,.031,0x835638,'cloth')
 box(cycle,-.638,.521,-.147,.017,.052,.136,0xf6bf58,'lit')
 line(cycle,[[-.5,.375,.058],[0,.426,.058],[.077,.351,.06],[0,.277,.058],[-.5,.312,.058],[-.54,.35,.058],[-.5,.375,.058]],.008,0x393632,'metal',24)
 bake(cycle)

 const rider=actor('runner',cycle),cranks=[]
 const bag=group(rider.attach('spine_03'))
 rounded(bag,0,.068,-.155,.296,.384,.139,.038,0x61442f,'cloth')
 rounded(bag,0,.048,-.232,.241,.183,.048,.021,0x784732,'cloth')
 for(let k of [-1,1]){
  line(bag,[[k*.116,-.073,-.136],[k*.145,.076,.096],[k*.124,.204,.115],[k*.103,.26,-.009],[k*.127,.21,-.144]],.016,0x302421,'cloth',24)
  box(bag,k*.091,.078,-.261,.023,.168,.01,0x392a1f,'cloth')
  box(bag,k*.091,.032,-.268,.027,.016,.008,0x988470,'nickel')
 }
 box(bag,0,.2,-.226,.268,.031,.01,0xece0c0,surface('lit',null,.74))
 bake(bag)
 rider.g.rotation.y=pi/2
 for(let side of sides){
  const k=-sign(side)
  const crank=group(cycle,0,.35,.083*k)
  rod(crank,[0,0,0],[0,-.162,0],.014,iron,'nickel')
  rod(crank,[0,-.162,0],[0,-.162,k*.081],.012,black)
  const pedal=group(cycle)
  box(pedal,0,0,0,.08,.023,.121,black,'rubber')
  box(pedal,0,0,k*.061,.062,.013,.006,0xe8a343)
  cranks.push({crank:bake(crank),pedal:bake(pedal),k,side})
 }
 contact(cycle,0,0,1.545,.286,.008)
 animate(e=>{
  let t=e.t
  cycle.visible=e.directed&&t>=364&&t<398
  if(!cycle.visible)return
  const d=34*s(381.71,398,t),u=s(381.57,382.74,t),theta=-d/1.897
  cycle.position.set(-6.9+d,.011,4.652)
  wheels.forEach(w=>w.rotation.z=-d/.336)
  const lift=.009*Math.sin(theta*2),look=s(379.58,381.28,t)*(1-s(382.52,384.18,t))
  const pitch=.518+.024*Math.cos(theta-.37)
  let hip=mix(.883,.997,u)
  rider.g.position.set(-.145+.102*(1-u),hip-rider.rest.thigh_l.y+lift,.057*(1-u))
  rider.torso(t,{tilt:[pitch,-.163*look,.033*Math.sin(theta)],head:[.083+.04*Math.cos(theta),-1.31*look,-.09*look],
   gaze:[0,-.387*look,0],smile:.084,brow:.154,pelvis:[.008*Math.sin(theta),0,0]})
  for(let [i,{crank,pedal,k,side}] of cranks.entries()){
   const a=theta+i*pi-.154
   crank.rotation.z=a
   pedal.position.set(.162*Math.sin(a),.35-.162*Math.cos(a),k*.134)
   let w=side==='r'?1-u:0
   const angle=.072+.153*Math.sin(a-.44)
   pedal.rotation.z=-angle
   const foot=local(rider.g,pedal.position).add(V(0,.012,-.106).applyQuaternion(euler(angle)))
   foot.lerp(local(rider.g,V(-.072,.004,.215)),w)
   foot.y+=.103*Math.sin(Math.PI*w)
   rider.leg(side,foot,euler(angle*(1-w),w*-.24),[-k*.16,0,1])
   const grip=local(rider.g,V(.29,1.055,k*.207))
   const h=axial('bar',side,grip,[k,0,0],[0,-.719+.739*(1-u),1],[-k*.696,-.55,-.98])
   rider.arm(side,h)
  }
  rider.finish()
 })
}
