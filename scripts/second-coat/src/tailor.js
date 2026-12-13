import {T,V,scene,cam,group,box,board,rod,orb,mesh,line,animate,bake,surface,canvas,label,rng,s,mix,U} from './stage.js'
import {actor,local,hold,frame,euler} from './anatomy.js'
import {axial} from './grips.js'
import {rounded} from './transit.js'
import {mark,paintV,flare,guide} from './art.js'
const pi=Math.PI,black=0x16181a,ochre=0xe49531,iron=0x666364
const random=rng(125)
function tailored(g,profiles,col,material='cloth'){
 let shape=new T.LatheGeometry(profiles.map(a=>new T.Vector2(...a)),18)
 return mesh(g,shape,material,col,0,0,0)
}

function brushGrip(g){
 // Contact is at the group origin, the ferrule and shaft lie in the palm axis.
 const tool=group(g)
 let fiber=tailored(tool,[[.009,0],[.013,.004],[.012,.013],[.009,.039],[.008,.055],[0,.055]],0xdb9a41,'base')
 fiber.scale.z=.47
 for(let i=0;i<128;i++){
  let x=(random()-.5)*.024
  line(tool,[[x,-random()*.0026,.0049+random()*.0019],[x*1.1,.009,.0062],[x*.79,.032,.0049],[x*.412,.045,.004]],.00024,i%3===1?0xffbc28:i%3===2?0xf6a316:0xc68422,'base',6)
 }
 rod(tool,[0,.043,0],[0,.078,0],.0085,0xa29982,'nickel',.00673,32)
 for(let y of [.05,.052,.071,.074])rod(tool,[0,y,0],[0,y+.001,0],.00883,0x948978,'nickel',.00883,25)
 rod(tool,[0,.077,0],[0,.312,0],.0076,0x66311c,'base',.0049,18)
 for(let y of [.089,.177,.181])rod(tool,[0,y,0],[0,y+.002,0],.0078,0xe5b960)

 bake(tool)
 tool.rotation.order='ZXY'
 return tool
}
function paintersPail(fore){
 const g=group(fore)
 // The wooden bail grip turns inside the fist as the can swings.
 for(let k of [-1,1]){
  line(g,[[k*.089,-.163,0],[k*.089,-.026,0],[k*.086,-.008,0],[k*.077,0,0],[k*.06,0,0]],.0031,0xaaa896,'nickel',17)
  rod(g,[k*.082,-.162,0],[k*.093,-.162,0],.011,0x999781,'metal')
 }
 rod(g,[-.066,0,0],[.066,0,0],.0074,0x8d542c,'oak',.0074,17)
 rod(g,[0,-.325,0],[0,-.128,0],.081,0x51636b,'metal',.086,30)
 for(let y of [-.131,-.32])rod(g,[0,y,0],[0,y+.009,0],.088,0xc2c0a4,'nickel',.088,30)
 rod(g,[0,-.127,0],[0,-.12,0],.081,0xf4b440,'base',.081,30)
 for(let i=0;i<5;i++){
  const k=i*.44+1
  line(g,[[.082*Math.sin(k),-.119,.082*Math.cos(k)],[.087*Math.sin(k),-.127,.087*Math.cos(k)],[.085*Math.sin(k),-.15-i*.017,.085*Math.cos(k)]],.0026,0xedb53b)
 }
 return bake(g)
}
function painterPass(p,tool,hand,pail,t,recede,stroke,first){
 const move=first?s(71.11,76.08,t):s(631.06,634.9,t)
 const left=first?s(70.93,73.72,t):s(631.05,632.83,t)
 const right=first?s(73.83,76.61,t):s(633.01,634.95,t)
 const dx=first?.116:.051,dz=first?-.365:-.184
 const inspect=first?s(71.7,73.57,t)*(1-s(78.23,80.08,t)):s(631.51,633,t)
 // A sidelong look down the flare and one blink against the late sun.
 const sight=first?s(74.12,74.32,t)*(1-s(75.14,75.78,t)):s(632.33,632.57,t)*(1-s(633.27,633.62,t))
 const ay=first?-2.51:-2.54
 const origin=V(first?.782:.709,5.453,first?-7.398:-7.479)
 p.g.rotation.y=ay
 const delta=V(dx,0,dz).applyQuaternion(p.g.quaternion)
 p.g.position.copy(origin).addScaledVector(delta,move)
 let low=first?-.028:-.016
 const liftAct=first?.015:.187
 const bend=first?.174:.136
 p.stand(t,{
  pelvis:[.012,low-.017*Math.sin(move*pi),-.005],
  tilt:[bend*(1-.69*move)+.018*Math.sin(t*1.77),-.115+.127*move,.028*Math.sin(1.119*t)],
  head:[(first?.044:.031)-stroke*.96-.11*inspect,.068+.102*inspect-.14*s(77.17,80.9,t)*(first?1:0),.041+inspect*.118],
  gaze:[.047-.102*inspect,.062+.084*inspect,.002],brow:.178+.29*sight,
  eyes:[sight,.177*sight],smile:.237*s(75.6,79.19,t)*(first?1:0),
  heels:{l:{p:[.139+dx*(left-move),.063*Math.sin(pi*left),.072+dz*(left-move)],q:euler(0,.087)},
   r:{p:[-.143+dx*(right-move),.054*Math.sin(pi*right),-.083+dz*(right-move)],q:euler(0,-.195)}},
  shrug_l:liftAct*(1-recede)+.064,shrug_r:-.049,busy:'lr'
 })
 const reach=p.arms.r
 const sway=.052*Math.sin((t-71)*2.27)*move+.024*Math.sin(t*1.37)
 // Let the weight of the can set the arm. The handle is transverse, so the
 // forearm and the palm share a line as the paint sways on the step back.
 const upper=V(-.286,-1,.131+sway*.71).normalize()
 const lower=V(.027,-1,.485+sway).normalize()
 const wrist=p.at[reach.a].clone().addScaledVector(upper,reach.u).addScaledVector(lower,reach.v)
 const hb=axial('bale','r',V(),[1,0,0],lower,upper.clone().sub(lower))
 hb.point.copy(wrist).add(p.hands.r.shape('bale').offset.clone().applyQuaternion(hb.q))
 pail.position.copy(p.arm('r',hb))
 pail.rotation.x=sway*1.41
 // Transform the brush itself to this actor's frame before solving the entire arm.
 const inv=p.g.quaternion.clone().invert()
 const axis=V(0,1,0).applyQuaternion(tool.quaternion)
 const ferrule=hand.position.clone().addScaledVector(axis,.138)
 let shaft=axis.applyQuaternion(inv)
 const towards=V(-.214,.178-(first?.565:-.273)*recede,-1).applyQuaternion(inv)
 const h=axial('brush','l',local(p.g,ferrule),shaft,towards,[.517,-1,-.544])
 p.arm('l',h);p.finish()
}
function proofGrips(panel){
 // One field technician. The lens looks from eye level over her shoulders.
 // Two insulated side grips let the forearms come forward without either wrist
 // having to fold sideways around the edge of a very wide proof.
 const reader=actor('bea'),rail=group(panel)
 const handle=side=>V(side*.343,side>0?-.042:-.055,.036)
 const cant=euler(.551)
 for(const sign of [-1,1]){
  const seat=handle(sign)
  const post=y=>V(0,y,0).applyQuaternion(cant).add(seat).toArray()
  for(const k of [-1,1]){
   const [x,y,z]=post(.09*k)
   rod(rail,[.283*sign,y,0],[.32*sign,y,z],.009,0x676664,'metal')
   rod(rail,[.32*sign,y,z],[x,y,z],.0095,0x474644,'metal')
   rod(rail,post(.09*k),post(.066*k),.0095,0x5c5650,'metal')
   rod(rail,post(.064*k),post(.069*k),.014,0xc69a61,'metal')
  }
  rod(rail,post(-.064),post(.064),.012,0x332e29,'rubber',.012,18)
  for(let i=-5;i<=5;i++)rod(rail,post(i*.011),post(i*.011+.0013),.0124,0x211d1d,'rubber')
 }
 bake(rail)
 reader.g.rotation.y=Math.PI
 reader.g.position.set(-.31,.158,-5.482)
 return t=>{
  reader.g.visible=panel.visible
  if(!panel.visible)return
  reader.stand(t,{busy:'lr',step:.093,tilt:[.085,.031,.008],head:[.616,.01,.015]})
  const axis=V(0,1,0).applyQuaternion(cant).applyQuaternion(panel.quaternion).applyQuaternion(reader.g.quaternion.clone().invert())
  for(let side of ['r','l']){
   const sign=side==='r'?1:-1
   const seat=handle(sign).applyQuaternion(panel.quaternion).add(panel.position)
   const h=axial('bar',side,local(reader.g,seat),axis,[-sign*.344,.184,1],[-sign*.192,-1.45,-.208])
   reader.arm(side,h)
  }
  reader.finish()
  const pov=cam.position.distanceTo(reader.at.head.clone().applyQuaternion(reader.g.quaternion).add(reader.g.position))<.47
  reader.firstPerson(pov)
  reader.attach('head').visible=!pov
 }
}
export function painters(){
 const painter=actor('miles'),second=actor('bea')
 const hand=group(),brush=brushGrip(hand)
 const pails=[paintersPail(painter.g),paintersPail(second.g)]
 let basket=group()
 box(basket,.65,5.367,-7.026,2.37,.16,1.431,iron,'metal')
 for(let x of [-.49,1.79])rod(basket,[x,5.397,-6.377],[x,6.423,-6.377],.036,ochre)
 rod(basket,[-.49,6.423,-6.377],[1.79,6.423,-6.377],.036,ochre)
 for(let j=0;j<3;j++)for(let k of [-1,1])rod(basket,[.68-k,1.85*j+.116,-6.894],[.68+k,1.85*(j+1)-.145,-6.894],.057,iron,'metal')
 bake(basket)
 const slip=group()
 let sheet=canvas(512,512,c=>{c.fillStyle='#dfd2ad';c.fillRect(0,0,512,512);paintV(c,42,48,424,'#6b6557')})
 board(slip,.41,-.42,.08,.82,.845,surface('base',sheet))
 for(let j=0;j<45;j++)orb(slip,random()*.78,-.604-random()*.484,.127,.003,.004,.003,0xe1daba)
 const outline=(straight=false)=>canvas(1536,1536,c=>{
  // Place the proof in the exact physical scale of the lettering master.
  c.scale(1536/500,1536/500);c.translate(-3,-40);c.scale(.985,1)
  c.strokeStyle=straight?'#9ee9ff':'#ffbb42';c.lineWidth=straight?1.13:1.57
  if(straight)c.setLineDash([5,3]);c.stroke(new Path2D(straight?guide:flare))
 })
 let film=outline(),overlay=group(scene,.8666667,6.5666667,-7.9849)
 let original=board(overlay,0,0,0,10/3,10/3,surface('litAlways',film,2.03))
 let corrected=board(overlay,0,0,.0005,10/3,10/3,surface('litAlways',outline(true),3.34))
 let panel=group(scene,0,0,0)

 rounded(panel,0,0,0,.576,.421,.036,.013,0x262527,'metal')
 rounded(panel,0,0,.012,.561,.401,.015,.006,black)
 for(let i of [-1,1])for(let j of [-1,1])rod(panel,[i*.265,j*.188,.015],[i*.265,j*.188,.021],.004,iron,'nickel')
 let glass=board(panel,.017,.01,.023,.512,.37,surface('glass',null,.08))
 for(let j=0;j<22;j++){
  box(panel,-.234+j*.021,.168,.023,.0008,j%5===0?.013:.006,.001,0xe6cb8d)
 }
 board(panel,-.075,-.157,.024,.301,.023,surface('lit',label('V   /   01        1  :  10      •      6.3 mm',null,'#c8ebdb',12,'100px Mono',.02,false),1.6))
 bake(panel)
 board(panel,0,0,.021,.497,.369,surface('litAlways',film,1.7))

 const hands=proofGrips(panel)
 animate(e=>{
  const early=e.year<1927,restore=e.directed&&e.t>=584&&e.t<635
  const t=early&&(!e.directed||e.t>=81)?70.5+8.5*Math.cos((e.time-81)*.326):e.t
  let first=early
  painter.g.visible=early&&(!e.directed||t>56)
  slip.visible=early;slip.position.set(2.89,6.93,-7.965);slip.rotation.y=-.31-.21*Math.sin(e.time*3)
  basket.visible=restore&&t>608
  second.g.visible=restore&&t>=611
  hand.visible=painter.g.visible||second.g.visible
  U.brush.value=0
  if(hand.visible){
   let lower=first?s(69.4,76.61,t):s(630.32,634.51,t)
   let y=first?.151*(1-s(56,63,t))-.173*s(65,71.06,t):-.197+.383*s(611,631.5,t)
   const air=first?1-s(56,64,t):1-s(611,615,t)
   let retreat=first?s(69.43,71.22,t):s(630.31,631.73,t)
   hand.position.set(mark[0]-.36*y,mark[1]+y,mark[2]-.0027+.023*air+.045*retreat)
   hand.position.lerp(first?V(.527,6.462,-7.41):V(.418,6.32,-7.707),lower)
   let motion=.017*Math.sin(e.time*3.147)
   brush.rotation.z=-1.08+.04*Math.sin(e.time*1.41)+(first?.52*lower+.087*retreat:-.078*lower)
   brush.rotation.x=.747+.037*Math.sin(e.time*.97)+motion-.15*lower
   brush.rotation.y=.022*Math.cos(e.time*.91)+.09*lower
   painterPass(first?painter:second,brush,hand,pails[first?0:1],t,lower,y,first)
   U.brush.value=first?-hand.position.y:mark[1]+y
  }
  overlay.visible=restore&&t<613
  const shift=e.selection||0
  corrected.position.x=.038*(1.-s(602,611,t))*(1.-(e.slide||0))*(1.-shift)
  if(e.old>.5)corrected.position.x+=.085*shift
  original.visible=t<609.6&&shift<.99||e.old>.5;corrected.visible=t<609.6&&shift<.99||e.old<.5
  panel.visible=restore&&t<592;panel.position.set(-.31,1.412+.004*Math.sin(t*1.711),-5.981);panel.rotation.x=-.383+.013*Math.sin(t*1.981)
  hands(t)
 })
}
