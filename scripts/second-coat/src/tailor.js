import {T,V,scene,cam,group,box,board,rod,orb,mesh,line,animate,bake,surface,canvas,label,rng,s,mix,U} from './stage.js'
import {actor,local,hold,frame,euler} from './anatomy.js'
import {axial} from './grips.js'
import {rounded} from './transit.js'
import {platform} from './platform.js'
import {shoeShadows} from './steps.js'
import {mark,paintV,flare,guide} from './art.js'
const pi=Math.PI,black=0x16181a,ochre=0xe49531,iron=0x666364
const random=rng(125)
import {signBrush,passAt,shoulder} from './quill.js'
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
function painterPass(p,tool,hand,pail,t,recede,stroke,first,load,dir){
 const move=first?s(71.11,76.08,t):s(631.06,634.9,t)
 const left=first?s(70.93,73.72,t):s(631.05,632.83,t)
 const right=first?s(73.83,76.61,t):s(633.01,634.95,t)
 const dx=first?.116:.051,dz=first?-.365:-.184
 const inspect=first?s(71.7,73.57,t)*(1-s(78.23,80.08,t)):s(631.51,633,t)
 // A sidelong look down the flare and one blink against the late sun.
 const sight=first?s(74.12,74.32,t)*(1-s(75.14,75.78,t)):s(632.33,632.57,t)*(1-s(633.27,633.62,t))
 const ay=first?-2.51:-2.54
 const origin=V(first?.741:.651,5.453,first?-7.417:-7.519)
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
 const ferrule=hand.position.clone().add(tool.position).addScaledVector(axis,first?.138:.099)
 let shaft=axis.applyQuaternion(inv)
 const towards=(first?V(-.214,.178-.565*recede,-1):V(1,0,0).applyQuaternion(tool.quaternion)).applyQuaternion(inv)
 const h=axial('brush','l',local(p.g,ferrule),shaft,towards,[.517,-1,-.544])
 // Rest the shaft across the web of the thumb. Reference a cross-section
 // fixed in the handle so lifting away from the wall cannot flip the hand.
 if(!first){
  const ink=load*(1-recede),turn=.129*dir*ink
  const swing=s(630.26,631.7,t)-s(633.17,634.83,t)
  const twist=1.768+.375*s(609.4,615.17,t)-1.44*recede+.548*swing+.58*turn+.028*Math.sin(3.8*t)
  h.q.premultiply(new T.Quaternion().setFromAxisAngle(shaft,twist))
  h.close=.87+.13*ink
  h.ease=[0,0,.77,1,0]
  h.adjust=[0,0,.027+.069*(1-ink),.065+.124*(1-ink)+.048*Math.cos(t*3),0]
  h.pressure=.36+.465*ink
 }
 p.arm('l',h);p.finish();tool.touch(p)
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
 const hand=group(),brush=signBrush(hand)
 const pails=[paintersPail(painter.g),paintersPail(second.g)]
 const basket=platform()
 const boots=[shoeShadows(painter,-.006),shoeShadows(second,-.004)]
 const slip=group()
 let sheet=canvas(512,512,c=>{
  c.fillStyle='#dfd2ad';c.fillRect(0,0,512,512)
  c.strokeStyle='#776148';c.lineWidth=1.1;c.strokeRect(19,18,474,444)
  c.fillStyle='#615240';c.font='bold 14px Georgia';c.fillText('VALE   SIGNS        /        RICHMOND   ST.                             1',29,488)
  paintV(c,42,33,417,'#554b3b')
 })
 board(slip,.41,-.42,.006,.82,.845,surface('base',sheet))
 for(const x of [.034,.783])rod(slip,[x,-.039,-.017],[x,-.039,.013],.012,0x665745,'metal')
 for(let j=0;j<45;j++)orb(slip,random()*.78,-.584-random()*.233,.007,.002,.002,.002,0x837967)
 bake(slip)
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
  const early=e.year<1927||e.directed&&e.t>56.235&&e.t<61,restore=e.directed&&e.t>=584&&e.t<635
  // The 1926 worker also appears when we walk back to the wall. On that
  // repeating action the time of the pose can run either way. Turn with the
  // brush off the wall and keep the completed undercoat throughout the loop.
  const repeating=early&&(!e.directed||e.t>=81)
  const beat=(e.time-81)*.326
  const t=repeating?70.9+8.1*Math.cos(beat):e.t
  let first=early
  painter.g.visible=early&&(!e.directed||t>56.235)
  slip.visible=early&&(!e.directed||e.t>=59.52);slip.position.set(2.89,6.93,-7.988);slip.rotation.y=.0018;slip.rotation.x=-.019+.011*Math.sin(t*3)
  const lift=basket(t,restore)
  second.g.visible=restore&&t>=598
  hand.visible=painter.g.visible||second.g.visible
  U.brush.value=0;U.touch.value.set(0,0,0,0);U.onLift.value=restore&&t>=588?1:0
  if(hand.visible){
   let lower=first?s(70.58,76.61,t):s(630.9,634.51,t)
   const pass=passAt(t,first),y=pass.dy
   if(repeating){
    if(Math.sin(beat)>0)pass.dir*=-1
    pass.edge=-.158
   }
   const retreat=first?s(70.39,71.71,t):s(630.51,632.02,t)
   let x=shoulder(y,e.old<.5&&!first)+.0156+.004*pass.roll
   hand.position.set(x,mark[1]+y,-7.98828+pass.lift)
   hand.position.lerp(first?V(.527,6.462,-7.41):V(.418,6.32,-7.707),lower)
   let motion=.028*Math.sin(t*3.147)+.068*pass.roll
   brush.rotation.z=(first?-.269-.18*lower-.08*retreat:-2.098+.896*lower)+.06*Math.sin(t*1.41)-.03*pass.load
   brush.rotation.x=1.032+.031*Math.sin(t*.97)+motion-.26*lower-.143*pass.load
   brush.rotation.y=.036*Math.cos(t*.91)+.09*lower+.038*pass.roll
   const working=first?s(58,60,t)*(1-retreat):s(609.5,612,t)*(1-retreat)
   brush.rotation.z+=working*(first?-.907+.242*pass.load*pass.dir:.722+.285*pass.load*pass.dir)
   brush.rotation.x+=working*((first?-.074:-.089)+pass.load*.093)
   brush.flex(pass.load,pass.dir,pass.lift+lower*.11)
   painterPass(first?painter:second,brush,hand,pails[first?0:1],t,lower,y,first,pass.load,pass.dir)
   boots[first?0:1]()
   const height=first?(e.directed&&t<60?8.96*(s(56.235,59.365,t)-1):0):lift
   if(height<0){(first?painter:second).g.position.y+=height;hand.position.y+=height}
   if(height>=-.0001){
    U.touch.value.set(hand.position.x,hand.position.y,pass.load,Math.max(0,1-pass.lift*21)*(1-lower))
    U.brushAxis.value.set(0,1,0).applyQuaternion(brush.quaternion)
    U.stockShift.value.copy(brush.position)
    U.paintLine.value=shoulder(pass.edge,e.old<.5&&!first)+.0156
    U.brush.value=(first?-1:1)*(mark[1]+pass.edge)
   }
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
