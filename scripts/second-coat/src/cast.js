import {T,V,scene,cam,group,box,board,rod,orb,mesh,line,dated,animate,bake,surface,canvas,copy,label,rng,s,mix,clamp,frac,tau,U} from './stage.js'
import {rounded} from './transit.js'
import {painters} from './tailor.js'
import {actor,hold,frame,euler,local} from './anatomy.js'
import {axial} from './grips.js'
import {sides,sign,stepPath,shoeShadows} from './steps.js'
import {freight} from './freight.js'
import {cycling} from './cycle.js'
const pi=Math.PI,black=0x16181a,brown=0x61341b,white=0xe4d1b1,ochre=0xe49531,iron=0x666364
function liftCrew(){
 for(let i of [0,1]){
  const p=actor(i?'bea':'finn')
  const route=t=>{
   const u=1-s(566,582,t)
   return {x:i?9.49+u*6:-1.48-u*4,z:-6.302+u*.186,
    yaw:i?mix(-2.54,-1.604,s(.027,.19,u)):mix(2.71,1.57,s(.027,.19,u))}
  }
  const across=stepPath(p,route,()=>.157,566,582,{pace:.44})
  let pendant=group(p.g)
  rounded(pendant,0,.016,.009,.092,.147,.046,.011,i?0x416477:0xc98432,'rubber')
  box(pendant,0,.047,-.016,.064,.047,.005,0xb6e3c2,surface('litAlways',null,.85))
  for(let j=0;j<3;j++)orb(pendant,.022*(j-1),.001,-.019,.007,.007,.004,j===0?0x973922:0x49574b)
  rod(pendant,[-.061,-.045,-.054],[.061,-.045,-.054],.012,black,'rubber')
  for(let k of [-1,1])rod(pendant,[.057*k,-.045,-.054],[.041*k,-.045,.003],.007,iron)
  bake(pendant)
  animate(e=>{
   p.g.visible=e.year>=2125.97&&!(i&&e.directed&&e.t>=588&&e.t<635)
   if(!p.g.visible)return
   let u=e.directed&&e.t>540?1-s(566,582,e.t):0
   const t=e.time,j=i?1:-1,turn=s(.164,.97,e.pull)
   const head=[-.64+.62*turn+.051*Math.sin(1.1*t+i),j*(.189+.084*Math.cos(t*.813+i)),.048*Math.sin(1.29*t)]
   const opts={time:t,busy:'r',head,tilt:[.062+.029*turn+.026*u,-.109,.028*Math.sin(t)]}
   across(e.directed&&e.t>540?e.t:582,opts)
   const place=V(-.153,1.134+.041*Math.sin(1.673*t+i)+.071*(1-turn),.371)
   const h=axial('bar','r',place,[1,0,0],[.19,.26,1],[-.62,-1,-.55])
   pendant.position.copy(p.arm('r',h)).add(V(0,.045,.054))
   pendant.rotation.x=-.23+.11*Math.sin(t*.683)
   pendant.position.sub(V(0,.045,.054)).sub(V(0,-.045,-.054).applyQuaternion(pendant.quaternion))
   const wave=1-s(.004,.117,u)
   if(wave>0){
    const jolt=.5+.5*Math.cos(t*.91)
    const from=p.handles.l
    const gesture=hold('idle',[.326,1.197+.2*jolt,.386],[.126,.24+.54*jolt,1],[-.61,1,-.38],[.65,-.78,-.54])
    gesture.q.copy(from.q.clone().slerp(gesture.q,wave))
    gesture.point.lerp(from.point,1-wave)
    gesture.point.z+=.144*Math.sin(Math.PI*wave)
    gesture.pole.lerp(from.pole,1-wave)
    p.arm('l',gesture)
   }
   p.finish()
  })
 }
}

function transomRun(){
 const courier=actor('clay')
 let transom=group(courier.g)
 box(transom,0,0,0,.035,.499,1.31,0x8aa8ac,surface('glass',null,.44))
 for(let y of [-.266,.266])box(transom,0,y,0,.056,.039,1.352,brown)
 for(let k of [-1,1])box(transom,0,0,k*.664,.056,.521,.035,brown)
 const backing=surface('lit',label('O P E N','#19352f','#ffdc80',3.1,'bold 100px Georgia',.105,true),1.56)
 // Back-painted transom. The silver backing on the nearer face reads in reverse.
 board(transom,-.023,0,0,1.242,.401,backing,pi/2)
 board(transom,.023,0,0,1.242,.401,backing,-pi/2)


 // Two rounded carrying grips clear the painted faces. The free wrist reaches over
 // the frame to steady it while the near hand bears the bottom rail.
 for(let k of [-1,1]){
  const z=k>0?.164:.052,x=k>0?0:-.074,y=k>0?.325:-.267
  for(let j of [-1,1])rod(transom,[0,.267*k,z+j*.087],[x,y,z+j*.087],.0092,0x6e5c41,'nickel')
  rod(transom,[x,y,z-.097],[x,y,z+.097],.013,0x57412d,'oak',.013,16)
 }
 bake(transom)
 let shade=shoeShadows(courier)
 animate(e=>{
  const t=e.t
  courier.g.visible=e.directed&&t>=81&&t<107
  if(!courier.g.visible)return
  const dist=(t-81)*.771,turn=s(94.46,97.12,t)*(1-s(99,102,t))
  courier.g.position.set(-11.68+dist,.158,5.773+.425*s(95.93,98.94,t))
  courier.g.rotation.y=pi*.5-.212*s(95.64,96.85,t)*(1-s(97.62,99.4,t))
  const beat=dist/1.018*tau
  courier.walk(t,dist,{stride:1.018,phase:.09,busy:'lr',head:[.091+.023*Math.sin(beat*2),-.157+.664*turn,.021],
   tilt:[.096,.235+.031*Math.sin(beat),-.068],brow:.124,smile:.214*turn})
  transom.position.set(-.222,1.232+.018*Math.sin(beat*2),.114+.021*Math.sin(beat))
  transom.rotation.set(.013*Math.sin(beat),.044+.034*Math.sin(beat),.049+.022*Math.cos(beat))
  const point=(x,y,z)=>V(x,y,z).applyQuaternion(transom.quaternion).add(transom.position)
  let axis=V(0,0,1).applyQuaternion(transom.quaternion)
  courier.arm('r',axial('bar','r',point(-.074,-.267,.052),axis,[.49,-1,.03],[-1,-.15,.038]))
  courier.arm('l',axial('bar','l',point(0,.325,.164),axis,[-1,.105,.03],[.4,-.58,.85]))
  courier.finish();shade()
 })
}
function walkers(){
 const rows=[
  // name, origin X, sidewalk Z, direction, travel, speed, start phase, baggage
  ['ruth',12,6.655,1,36,.824,.188,true],
  ['dara',-17,-6.464,-1,34,.972,.317,false],
  ['may',-14,6.519,-1,35,1.065,.013,true],
  ['jack',48,-6.232,-1,35,.912,.771,true],
  ['wes',-11.18,6.911,1,29,.879,.027,false],
  ['otto',-16.43,-6.287,1,34,.871,.143,true]
 ]
 for(let [index,[name,x,z,dir,duration,speed,phase,luggage]] of rows.entries()){
  const p=actor(name),shadow=shoeShadows(p)
  let bag=group(p.g)
  if(luggage){
   const casework=name==='jack'
   let hue=casework?0x5c3527:index%2?0x73402b:0x9c7448
   rounded(bag,0,-.211,0,.131,.284,.326,.023,hue,'cloth')
   box(bag,0,-.124,0,.134,.042,.333,0x452b20,'rubber')
   for(let sg of [-1,1]){
    line(bag,[[0,-.083,.106*sg],[0,-.024,.087*sg],[0,0,.055*sg]],.008,0x4e301d,'rubber')
    box(bag,.066,-.136,.084*sg,.009,.03,.025,0xb2844d,'nickel')
   }
   rod(bag,[0,0,-.071],[0,0,.071],.009,0x503929,'rubber')
   bake(bag)
  }
  animate(e=>{
   const cycle=frac(e.time*speed/duration+phase),dist=cycle*duration
   const xx=x+dir*dist
   const sidewalk=z>0&&e.year>2037?5.616+.12*(index%3):z
   let visible=cycle<.946
   if(index>=4){
    if(z<0&&((e.year>=2125.9||e.year<1928)&&xx>-2.9&&xx<10.91))visible=false
    if(z>0&&e.directed&&((e.t>81&&e.t<107)||(e.t>=386&&e.t<=412)))visible=false
   }
   if(name==='ruth'&&e.directed&&e.t>390.9&&e.t<402)visible=false
   if(name==='otto'&&e.directed&&e.t>97&&e.t<132)visible=false
   if(name==='jack'&&e.directed&&e.t>104&&e.t<125)visible=false
   if(name==='may'&&e.year<1950)visible=false
   // The wet-way camera travels along this sidewalk. Leave it a clear walking line.
   if(e.directed&&e.t>355&&e.t<411&&z>0&&xx<6&&xx>-9)visible=false
   if(e.directed&&e.t>450&&e.t<469&&z>0&&xx<-.5&&xx>-8)visible=false
   p.g.visible=visible&&Math.hypot(xx-cam.position.x,sidewalk-cam.position.z)<32
   if(!p.g.visible)return
   p.g.position.set(xx,.158,sidewalk)
   p.g.rotation.y=dir*pi/2
   const t=e.time,w=t*.881+index,look=s(.17,.29,cycle)*(1-s(.47,.516,cycle))
   const stride=1.059+.047*(index%3)
   p.walk(t,dist,{stride,head:[.056+.076*e.wet+.026*Math.sin(w*2),-.163*Math.sin(w*.66)+.42*look,.024*Math.cos(w*.51)],smile:.13*look,busy:luggage?'l':''})
   if(luggage){
    const swing=Math.sin(dist/stride*tau)
    const pos=p.at.upperarm_l.clone().add(V(.123,-p.arms.l.span-.048,.027+swing*.056))
    const h=axial('bale','l',pos,[0,0,1],[-.042,-1,.03],[.683,-.2,-.708])
    bag.position.copy(p.arm('l',h));bag.rotation.x=.109*swing
   }
   p.finish();shadow()
  })
 }
}

function bakerAndChair(){
 const baker=actor('otto'),tape=group()
 const stepBack=stepPath(baker,t=>{
  const leave=s(115,123,t)
  return {x:-8.151+.441*leave,z:-6.14-.911*leave,yaw:mix(-2.69,2.691-pi*2,leave)}
 },()=>.158,115,123,{pace:.382})
 const cord=rod(tape,[0,0,0],[0,1,0],.0059,white)
 const grip=group(tape)
 rod(grip,[-.079,0,0],[.079,0,0],.0093,0x735132,'oak')
 line(grip,[[-.069,0,0],[-.032,.065,0],[0,.074,0],[.032,.065,0],[.069,0,0]],.0046,0xc4a157,'nickel')
 bake(grip)
 let chair=group(scene,-6.633,.155,8.571)
 for(let k of [-1,1]){
  rod(chair,[k*.291,.015,-.237],[k*.291,.91,.199],.021,iron,'metal')
  rod(chair,[k*.291,.015,.24],[k*.291,.476,-.221],.021,iron,'metal')
 }
 box(chair,0,.435,0,.58,.061,.476,0x96402f)
 box(chair,0,.759,.128,.58,.114,.052,0x96402f).rotation.x=.396
 rod(chair,[-.291,.91,.199],[.291,.91,.199],.0125,iron,'metal',.0125,16)
 bake(chair)

 const neighbor=actor('ruth')
 const track=stepPath(neighbor,t=>({x:-6.862+.137*s(393,396,t),z:7.128+1.791*s(394,400,t),yaw:.12*(1-s(394,396,t))}),()=>.158,393,400)
 animate(e=>{
  let t=e.directed?e.t:-1
  baker.g.visible=t>=97&&t<132
  tape.visible=t>=97&&t<115.2
  if(baker.g.visible){
   const leave=s(115,123,t),lift=.5+.5*Math.sin(t*2.13)
   stepBack(t,{head:[-.66*(1-leave),.12,.032],busy:'r',tilt:[.068,0,.019]})
   if(t<115.2){
    const target=V(-.219,1.566+.244*lift,.37-.105*lift)
    const end=V(-8.581,2.927,-7.496)
    const h=axial('cord','r',target,[1,0,0],[-.071,.487+lift*.43,1],[-.76,-.717,-.581])
    const origin=baker.arm('r',h).applyQuaternion(baker.g.quaternion).add(baker.g.position)
    grip.position.copy(origin)
    grip.rotation.y=baker.g.rotation.y
    origin.y+=.074
    cord.position.copy(origin).lerp(end,.5);cord.scale.y=origin.distanceTo(end)
    cord.quaternion.setFromUnitVectors(V(0,1,0),end.sub(origin).normalize())
   }else baker.restArm('r',t,.152*Math.cos(leave*tau))
   baker.finish()
  }
  neighbor.g.visible=t>=391&&t<402
  if(neighbor.g.visible){
   let raised=s(392,394,t)*(1-s(399.86,401.42,t))
   track(t,{tilt:[.45-.27*raised,0,-.054],head:[.34-.28*raised,-.18,0],drop:.092-.073*raised,busy:'lr'})
   chair.position.copy(neighbor.g.position).add(V(.011,.126*raised,.651).applyQuaternion(neighbor.g.quaternion))
   chair.rotation.set(-.12*raised,neighbor.g.rotation.y+pi,0,'YXZ')
   for(let side of sides){
    let sg=sign(side)
    let target=V(-sg*.189,.91,.199).applyQuaternion(chair.quaternion).add(chair.position)
    neighbor.arm(side,axial('bar',side,local(neighbor.g,target),[-sg,0,0],[sg*.11,.139-.41*raised,1],[sg*.49,-.53,-.92]))
   }
   neighbor.finish()
  }else{
   let covered=e.directed?t>=402:e.wet>.47
   if(covered)chair.position.set(-6.714,.158,9.57)
   else chair.position.set(-6.773,.158,7.773)
   chair.rotation.set(0,pi+(covered?0:.12),0)
  }
 })
}
export function cast(){painters();liftCrew();walkers();transomRun();bakerAndChair();cycling();freight()}
