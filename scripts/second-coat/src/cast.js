import {T,V,scene,group,box,board,rod,orb,mesh,line,dated,animate,bake,surface,canvas,copy,label,rng,s,mix,clamp,frac,tau,U} from './stage.js'
import {contact,rounded} from './transit.js'
import {mark,paintV,flare,guide} from './art.js'
import {workingArm,paintersPail} from './tailor.js'
import {noShadow} from './renderer.js'
const pi=Math.PI,black=0x16181a,brown=0x61341b,blue=0x1d3346,skin=0xb57855,glove=0x342f2e,white=0xe4d1b1,ochre=0xe49531,iron=0x666364
const random=rng(125)
function tailored(g,profiles,col,material='cloth'){
 let shape=new T.LatheGeometry(profiles.map(a=>new T.Vector2(...a)),18)
 return mesh(g,shape,material,col,0,0,0)
}
function person(coat,hat=0x333231,face=skin,special=false){
 let g=group(),torso=group(g),head=group(torso,0,1.536,0)
 let suit=tailored(torso,[[0,.774],[.173,.784],[.189,.821],[.172,.964],[.174,1.08],[.187,1.15],[.213,1.286],[.212,1.349],[.193,1.389],[.146,1.41],[.09,1.445],[.066,1.45],[.069,1.48],[0,1.48]],coat)
 suit.scale.z=.661
 let trim=new T.Color(coat).multiplyScalar(.68).getHex()
 for(let k of [-1,1]){
  line(torso,[[k*.064,1.446,.028],[k*.077,1.424,.078],[k*.065,1.375,.115],[k*.016,1.336,.133]],.019,trim,'cloth',11)
  line(torso,[[k*.174,1.08,.006],[k*.169,.941,.024],[k*.177,.812,.039]],.003,trim,'cloth',9)
 }
 line(torso,[[0,.817,.125],[0,1.12,.12],[0,1.29,.142],[0,1.352,.138]],.006,trim,'cloth',11)
 box(torso,.093,1.211,.109,.103,.122,.015,trim,'cloth')
 box(torso,.093,1.271,.12,.107,.031,.019,coat,'cloth')
 if(special){
  for(const k of [-1,1]){
   line(torso,[[k*.13,1.021,-.075],[k*.118,1.148,-.11],[k*.086,1.391,-.084],[k*.084,1.432,0],[k*.104,1.375,.121],[k*.098,1.245,.126]],.019,0x4d4d3a,'cloth',20)
   line(torso,[[k*.168,.832,.075],[k*.153,1.033,.093],[k*.122,1.205,.105]],.014,0x9e885a,'cloth',13)
   orb(torso,k*.088,1.267,.144,.013,.016,.012,0xc7a375,'nickel')
  }
  box(torso,0,1.071,.119,.291,.443,.037,0x515744,'cloth')
  box(torso,0,.97,.14,.221,.142,.023,0x434d3c,'cloth')
  rod(torso,[.061,1.029,.149],[.074,1.146,.157],.008,0xb66533)
  for(let j=0;j<9;j++)orb(torso,.124*Math.sin(j*27),.96+.26*Math.cos(j*7),.157,.007+j*.0006,.006,.003,j%2?0xf7c665:0xb0ab83)
 }
 for(let j=0;j<5;j++)orb(torso,0,.912+j*.106,.119,.009,.009,.012,iron)
 rod(torso,[0,1.373,0],[0,1.554,0],.068,face,'skin')
 const darkHair=hat===black?0x241d19:hat===ochre?0x282125:0x4a3022
 const skull=tailored(head,[[0,-.086],[.044,-.078],[.075,-.043],[.084,-.012],[.092,.028],[.095,.049],[.093,.068],[.098,.093],[.088,.139],[.061,.166],[0,.18]],face,'skin')
 let points=skull.geometry.attributes.position
 for(let j=0;j<points.count;j++){
  const y=points.getY(j),z=points.getZ(j),x=points.getX(j),front=s(-.026,.067,z)
  const chin=(1-s(-.075,.011,y))*.048
  const cheek=Math.exp(-((y-.022)**2/.00051))*.01
  const eyes=Math.exp(-((y-.059)**2/.00017))*Math.exp(-((Math.abs(x)-.034)**2/.00054))*.009
  points.setXYZ(j,x,y,z*1.107+chin+front*(cheek-eyes))
 }
 skull.geometry.computeVertexNormals()
 orb(head,0,.065,-.059,.103,.122,.092,darkHair,'cloth')
 let brows=group(head,0,0,0)
 for(let k of [-1,1]){
  orb(head,.091*k,.029,-.004,.017,.034,.022,face,'skin')
  orb(head,.103*k,.029,-.003,.007,.023,.011,0x82452b,'skin')
  line(head,[[k*.091,.031,.037],[k*.093,.081,.017],[k*.068,.117,.043]],.011,darkHair,'cloth',9)
  orb(brows,k*.036,.058,.093,.018,.006,.005,0xd7b995,'skin')
  orb(brows,k*.035,.058,.098,.0059,.0058,.0045,0x261a0f)
  line(brows,[[k*.016,.058,.099],[k*.032,.064,.099],[k*.051,.061,.088],[k*.056,.055,.08]],.0022,0x583521,'skin',8)
  line(head,[[k*.015,.077,.104],[k*.036,.082,.099],[k*.061,.072,.079]],.0046,darkHair,'cloth',9)
  orb(head,k*.0102,.024,.116,.009,.006,.007,0x8b5738,'skin')
  if(special){
   let rim=mesh(head,new T.TorusGeometry(.03,.0019,6,25),'metal',0x664427,k*.036,.058,.1191)
   rim.scale.y=.902;rim.rotation.y=.16*k
   rod(head,[k*.063,.065,.115],[k*.103,.063,.002],.00197,iron,'metal')
  }
 }
 if(special)rod(head,[-.01,.067,.121],[.01,.067,.121],.0026,iron,'metal')
 orb(head,0,.044,.106,.012,.032,.013,face,'skin').rotation.x=-.228
 orb(head,0,.026,.12,.014,.012,.014,face,'skin')
 line(head,[[-.028,-.012,.095],[-.012,-.012,.104],[0,-.014,.104],[.013,-.013,.103],[.024,-.012,.098]],.003,0x663727,'skin',10)
 line(head,[[-.021,-.016,.098],[0,-.019,.103],[.019,-.016,.098]],.0039,0xa05f42,'skin',6)
 if(special){
  line(head,[[-.032,-.009,.092],[-.022,.001,.103],[0,.003,.108],[.021,.001,.103],[.031,-.009,.092]],.0066,0x543425,'cloth',12)
  line(head,[[-.088,.033,.033],[-.073,-.026,.064],[-.048,-.051,.069],[0,-.069,.084],[.05,-.045,.067],[.078,-.012,.058],[.089,.033,.029]],.014,0x523a2e,'cloth',21)
 }
 bake(brows)
 orb(head,0,.142,-.013,.118,.079,.145,hat,'cloth')
 orb(head,0,.106,.098,.114,.012,.098,hat,'cloth')
 for(let k of [-1,1])line(head,[[k*.089,.11,.075],[k*.074,.169,.081],[0,.22,.011]],.0019,trim,'cloth',13)
 if(hat===ochre){
  rod(head,[0,.104,-.01],[0,.117,-.01],.141,hat,'base',.131,24)
  for(let j=-1;j<=1;j++)line(head,[[j*.043,.159,.107],[j*.036,.211,.042],[j*.042,.199,-.082]],.0099,hat)
 }
 let legs=[],arms=[],feet=[]
 for(let k of [-1,1]){
  let thigh=group(g,k*.092,.852,0),shin=group(thigh,0,-.404,0)
  rod(thigh,[0,0,0],[0,-.411,0],.096,blue,'cloth',.073)
  orb(thigh,0,-.398,0,.075,.081,.079,blue)
  rod(shin,[0,.033,0],[0,-.376,0],.072,blue,'cloth',.061)
  rod(shin,[0,-.302,0],[0,-.338,0],.068,0x293746,'cloth',.066)
  const shoe=group(shin,0,-.387,0)
  orb(shoe,0,.002,.053,.076,.059,.139,black,'rubber')
  rounded(shoe,0,-.046,.053,.146,.029,.236,.012,0x1c1612,'rubber')
  for(let j=0;j<3;j++)rod(shoe,[-.037,.049-j*.008,.068+j*.023],[.037,.05-j*.008,.066+j*.023],.0032,0x4c4136)
  feet.push(bake(shoe))
  let shoulder=group(torso,k*.195,1.346,0)
  orb(shoulder,0,-.041,0,.078,.09,.084,coat)
  rod(shoulder,[0,-.022,0],[k*.04,-.32,0],.075,coat,'cloth',.063)
  let fore=group(shoulder,k*.041,-.313,0)
  orb(fore,0,0,0,.061,.065,.069,coat)
  rod(fore,[0,0,0],[0,-.264,0],.064,coat,'cloth',.045)
  rod(fore,[0,-.23,0],[0,-.266,0],.051,trim,'cloth',.046)
  orb(fore,0,-.297,.012,.039,.055,.042,glove,'glove')
  for(let j=0;j<4;j++)rod(fore,[-.003,-.317,.042-j*.02],[k*.012,-.364+j*.003,.044-j*.021],.0103,glove,'glove',.0089,7)
  orb(fore,-k*.024,-.294,.046,.014,.037,.019,glove,'glove')
  fore.rotation.x=-.25
  legs.push([bake(thigh),bake(shin)]);arms.push([bake(shoulder),bake(fore)])
 }
 if(hat===ochre){
  for(let k of [-1,1])box(torso,k*.127,1.166,-.109,.038,.44,.02,0xe7ce94,surface('lit',null,.55))
  box(torso,0,1.047,-.118,.337,.045,.023,0xded8b2,surface('lit',null,.55))
 }
 bake(torso);bake(head)
 contact(g,0,0,.721,.56,.014)
 function pose(distance,reach=0,turn=0,walk=true){
  // Distance drives the stride. During stance an ankle moves at exactly
  // the opposite speed to the pelvis. Solve the knee from that ankle position.
  const stride=1.20
  let cycle=distance/(stride*g.scale.x),phase=cycle*tau
  let rise=walk?-.046-.026*Math.cos((phase-.126)*2):.002*Math.sin(distance*2)
  torso.position.y=rise
  torso.rotation.y=walk?.039*Math.sin(phase):0
  head.rotation.y=turn;head.rotation.x=-reach*.49
  let blink=frac(distance*.317+.19)
  brows.scale.y=1-.956*s(.846,.864,blink)*(1-s(.864,.884,blink));brows.position.y=.058*(1-brows.scale.y)
  legs.forEach(([a,b],i)=>{
   let p=phase+pi*i
   a.position.y=.852+(walk?rise:0)
   if(walk){
    let step=frac(cycle+.5*i)
    let u=clamp((step-.54)/.46)
    let z=stride*(.27-step+s(0,1,u))
    let lift=.098*Math.sin(pi*u)**2
    let down=a.position.y-.062-lift
    let bend=Math.acos(clamp((down*down+z*z-.404**2-.387**2)/(2*.404*.387),-1,1))
    let hip=-Math.atan2(z,down)-Math.atan2(.387*Math.sin(bend),.404+.387*Math.cos(bend))
    a.rotation.x=hip;b.rotation.x=bend
    feet[i].rotation.x=-hip-bend+.32*Math.sin(u*2*pi)*Math.sin(u*pi)
   }else{
    a.rotation.x=i?-.119:.095;b.rotation.x=.034
    feet[i].rotation.x=-a.rotation.x-b.rotation.x
   }
   arms[i][0].rotation.x=mix(walk?.314*Math.cos(p):-.097,i?-1.67:-.56,reach)
   arms[i][1].rotation.x=mix(-.236,i?-.451:-.78,reach)
  })
 }
 return {g,pose,arms,head,torso,legs,brows}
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
 rod(tool,[0,.077,0],[0,.29,0],.0076,0x66311c,'base',.0049,18)
 for(let y of [.089,.177,.181])rod(tool,[0,y,0],[0,y+.002,0],.0078,0xe5b960)
 let palm=group(tool,.026,.144,0)
 orb(palm,.022,0,.003,.035,.059,.029,glove,'glove')
 for(let i=0;i<4;i++){
  let y=-.037+i*.019
  line(palm,[[.026,y,.001],[.004,y-.004,-.024],[-.019,y,-.022],[-.032,y+.004,-.012],[-.029,y+.007,.005]],.0086,glove,'glove',22)
  for(let j=0;j<3;j++)line(palm,[[.002,y-.004+j*.0016,-.029],[-.004,y+j*.0015,-.031],[-.009,y+j*.0014,-.03]],.00055,0x786454,'base',5)
 }
 line(palm,[[.019,.034,.011],[.013,.013,.021],[-.004,-.006,.019],[-.025,-.019,.011]],.0125,0x453b32,'glove')
 orb(palm,.04,.027,.008,.032,.037,.029,glove,'glove')
 line(palm,[[.004,.05,.021],[.019,.035,.032],[.04,.022,.033],[.057,.016,.018]],.0014,0x7a7269,'glove',18)
 rod(palm,[.057,.046,.009],[.081,.061,.014],.041,0x584e45,'base',.046)
 bake(palm);bake(tool)
 tool.rotation.order='ZXY';tool.rotation.x=.762;tool.rotation.z=-1.112
 return tool
}
function painters(){
 let painter=person(0xaf9d7c,0x796141,skin,true),second=person(0x34444a,ochre,0x855038)
 let hand=group(),poseRig=group(),brush=brushGrip(hand)
 const connect=workingArm(poseRig,brush)
 const pails=[painter,second].map(m=>paintersPail(m.arms[0][1]))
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
 for(let k of [-1,1]){
  orb(panel,k*.302,-.101,-.004,.041,.084,.039,glove)
  for(let i=0;i<4;i++)rod(panel,[k*.321,-.051-.026*i,.014],[k*.289,-.057-.026*i,.024],.012,0x483c31)
  rod(panel,[k*.309,-.139,0],[k*.441,-.53,.456],.052,0x2d4447,'base',.079)
 }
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
 animate(e=>{
  const t=e.t,early=e.year<1927,restore=e.directed&&t>=584&&t<635
  let f=e.directed?s(69,78,t):.91
  const first=t<150,actor=first?painter:second
  painter.g.visible=early&&(!e.directed||t>69)
  painter.g.position.set(.624+.29*f,5.45,-7.527+f*.51);painter.g.rotation.y=-2.755+.26*f
  painter.pose(e.time,.108,.48*Math.sin(f*4),false)
  slip.visible=early;slip.position.set(2.89,6.93,-7.965);slip.rotation.y=-.31-.21*Math.sin(e.time*3)
  basket.visible=restore&&t>608
  second.g.position.set(.64,5.451,-7.536);second.g.rotation.y=-2.81;second.pose(t,.071,.18,false);second.g.visible=restore&&t>630
  hand.visible=early&&(!e.directed||t>56)||restore&&t>=611
  poseRig.visible=hand.visible
  U.brush.value=0
  if(hand.visible){
   const lower=first?f:s(630.1,634.7,t)
   const y=first?.151*(1-s(56,63,t))-.173*s(65,74,t):-.197+.383*s(611,632,t)
   const air=first?1-s(56,64,t):1-s(611,615,t)
   hand.position.set(mark[0]-.36*y,mark[1]+y,mark[2]-.0027+.023*air)
   hand.position.lerp(V(actor.g.position.x-.363,6.392,actor.g.position.z-.271),lower)
   brush.rotation.z=-1.112+.044*Math.sin(e.time*1.41)+.33*lower
   brush.rotation.x=.729+.071*Math.sin(e.time*.97)-.35*lower
   connect(actor,first)
   let arm=actor.arms[0]
   arm[0].rotation.x=-.11-.052*Math.sin(e.time*1.17)
   arm[1].rotation.x=-.463
   pails[first?0:1].rotation.x=.463-arm[0].rotation.x
   U.brush.value=first?-hand.position.y:mark[1]+y
  }
  overlay.visible=restore&&t<613
  const shift=e.selection||0
  corrected.position.x=.038*(1.-s(602,611,t))*(1.-(e.slide||0))*(1.-shift)
  if(e.old>.5)corrected.position.x+=.085*shift
  original.visible=t<609.6&&shift<.99||e.old>.5;corrected.visible=t<609.6&&shift<.99||e.old<.5
  panel.visible=restore&&t<592;panel.position.set(-.31,1.15,-5.981);panel.rotation.x=-.36
 })
}
function people(){
 let crew=[]
 for(let j=0;j<2;j++){
  const m=person(j?0x934528:0x2e3e49,ochre,j?0x6a3826:skin)
  crew.push(m)
  animate(e=>{
   m.g.visible=e.year>=2125.97
   let p=e.directed&&e.t>540?1-s(566,582,e.t):0
   m.g.position.set(j?9.49+p*6:-1.48-p*4,.156,-6.431+p*.18)
   m.g.rotation.y=j?-2.511:2.745
   m.pose(p*(j?6:4),(1-e.pull)*.94+.15+.052*Math.sin(e.time),Math.sin(e.time*.87)*.35,p>.01)
  })
 }
 for(let [i,coat] of [0x45392d,0x454638,0x7b402d,0x233139,0x977b5d,0x2b4242].entries()){
  let m=person(coat,i%2?black:0x6c4336,i%3?skin:0x744b35)
  m.g.scale.setScalar(.92+.026*i)
  let bag=group(m.g,.294,.705,0)
  box(bag,0,-.11,0,.136,.33,.31,i%2?0xba986b:0x492f23)
  line(bag,[[0,.051,-.089],[0,.171,.012],[0,.041,.119]],.009,brown)
  bake(bag)
  animate(e=>{
   let p=frac(e.time/(42+i*5)+i*.171+.39),dist=p*37
   let side=i%2?1:-1,dir=i%3?1:-1
   m.g.visible=p<.898
   m.g.position.set(i<2?16+dist:i<4?-55+dist:-14+dist,.158,side*(i<4?6.023:5.956))
   if(i>=4)m.g.position.x=-8.44+dist
   m.g.rotation.y=pi/2
   if(i>=4&&e.year>2037&&side===1)m.g.position.z=5.42
   if(i===4&&e.year>=2125.97&&m.g.position.x>-1.99&&m.g.position.x<9.91)m.g.visible=false
   if(e.directed&&e.t>=105&&e.t<123&&i%2===0&&m.g.position.x>16&&m.g.position.x<29)m.g.visible=false
   m.pose(dist,0,.22*Math.sin(dist*.91))
  })
 }
 let courier=person(0x594e34,black)
 let transom=group(courier.g,-.301,1.184,.08)
 box(transom,0,0,0,.035,.499,1.31,0x8aa8ac,surface('glass',null,.44))
 for(let y of [-.266,.266])box(transom,0,y,0,.056,.039,1.352,brown)
 for(let k of [-1,1])box(transom,0,0,k*.664,.056,.521,.035,brown)
 const backing=surface('lit',label('O P E N','#19352f','#ffdc80',3.1,'bold 100px Georgia',.105,true),1.56)
 // Back-painted transom. The silver backing on the nearer face reads in reverse.
 board(transom,-.023,0,0,1.242,.401,backing,pi/2)
 board(transom,.023,0,0,1.242,.401,backing,-pi/2)
 bake(transom)
 let roll=group(courier.g,.281,1.24,.112)
 rod(roll,[0,-.26,-.817],[0,.26,.817],.112,white,'base',.112,22)
 rod(roll,[0,.26,.817],[0,.265,.839],.083,0x916943)
 let chair=group(scene,-6.633,.155,8.571)
 for(let k of [-1,1]){
  rod(chair,[k*.291,.015,-.237],[k*.291,.91,.199],.021,iron,'metal')
  rod(chair,[k*.291,.015,.24],[k*.291,.476,-.221],.021,iron,'metal')
 }
 box(chair,0,.435,0,.58,.061,.476,0x96402f)
 box(chair,0,.82,.168,.58,.226,.059,0x96402f);bake(chair)
 animate(e=>{
  let t=e.t,first=t>=81&&t<107
  chair.position.x=-6.633;chair.position.z=8.571+e.wet*.366
  courier.g.visible=e.directed&&(first||t>=389&&t<410)
  let f=first?s(81,107,t):s(389,410,t)
  courier.g.position.set(first?-8+13*f:-6.8+5.372*f,first?.15:.159+.16*s(.6,.76,f),first?5.959+.548*s(95.3,99,t):5.991+4.328*f)
  courier.g.rotation.y=first?pi/2:.774
  courier.pose(first?f*13:f*6.9,first?.21:.71,first?-.17+.66*s(95,98,t)*(1-s(100,102,t)):-.17)
  if(first){
   courier.arms[0][0].rotation.x=-.16;courier.arms[0][1].rotation.x=-1.34
   courier.arms[0][0].rotation.z=-.145
  }else{
   courier.arms[0][0].rotation.z=0
   courier.arms[1][0].rotation.x=-.083;courier.arms[1][1].rotation.x=-1.421
  }
  transom.visible=first;roll.visible=!first;roll.rotation.x=.51*s(.36,.64,f)
 })
}
function cycling(){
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
 for(let [a,b] of [[[-.52,.336,0],[0,.35,0]],[[0,.35,0],[-.131,.824,0]],[[-.131,.824,0],[-.52,.336,0]],[[0,.35,0],[.35,.83,0]],[[.35,.83,0],[-.139,.792,0]],[[.52,.336,0],[.29,1.055,0]],[[.29,1.055,-.26],[.29,1.055,.26]]])rod(cycle,a,b,.022,0xa7482c)
 rod(cycle,[-.124,.749,0],[-.168,.886,0],.021,iron,'nickel')
 orb(cycle,-.15,.879,0,.121,.033,.073,black)
 rod(cycle,[.383,.932,0],[.449,.932,0],.035,0xf6d88c,surface('litAlways',null,3))
 for(let k of [-1,1]){
  rod(cycle,[.29,1.055,k*.136],[.29,1.055,k*.271],.024,black)
  line(cycle,[[.227,1.052,k*.196],[.368,.984,k*.199],[.212,.78,k*.151],[.454,.521,k*.049]],.0053,black)
  rod(cycle,[-.52,.336,k*.055],[-.348,.742,k*.055],.009,iron,'metal')
 }
 box(cycle,-.52,.739,0,.396,.036,.207,0x34393b)
 rounded(cycle,-.473,.584,-.146,.321,.322,.15,.031,0x835638,'cloth')
 box(cycle,-.638,.521,-.147,.017,.052,.136,0xf6bf58,'lit')
 line(cycle,[[-.5,.375,.058],[0,.426,.058],[.077,.351,.06],[0,.277,.058],[-.5,.312,.058],[-.54,.35,.058],[-.5,.375,.058]],.008,0x393632,'metal',24)
 bake(cycle)
 const rider=person(0x26453f,0xa44b29,0x945637),cranks=[]
 for(let j=0;j<5;j++){
  let x=(j-2)*.03
  line(rider.head,[[x,.163,-.117],[x,.218-Math.abs(x)*.21,0],[x,.171,.113]],.01,0xe3894b,'cloth')
 }
 box(rider.torso,0,1.233,-.14,.309,.41,.149,0x674629,'cloth')
 box(rider.torso,0,1.294,-.219,.319,.041,.013,0xf8c387,'lit')
 for(let k of [-1,1]){
  line(rider.torso,[[k*.122,1.089,-.13],[k*.144,1.223,.077],[k*.136,1.412,.047],[k*.142,1.343,-.15]],.017,0x62412f,'cloth')
  const crank=group(cycle,0,.35,.083*k)
  rod(crank,[0,0,0],[0,-.162,0],.014,iron,'nickel')
  rod(crank,[0,-.162,0],[0,-.162,k*.077],.022,black)
  cranks.push(bake(crank))
 }
 bake(rider.head);bake(rider.torso)
 function bend(parts,dist,forward,lenA,lenB,side){
   const D=clamp(Math.hypot(dist,forward),.08,lenA+lenB-.0001)
   const knee=Math.acos(clamp((D*D-lenA*lenA-lenB*lenB)/(2*lenA*lenB),-1,1))*side
   parts[0].rotation.x=-Math.atan2(forward,dist)-Math.atan2(lenB*Math.sin(knee),lenA+lenB*Math.cos(knee))
   parts[1].rotation.x=knee
 }
 animate(e=>{
  const visible=e.directed&&e.t>=364&&e.t<398
  cycle.visible=rider.g.visible=visible
  if(!visible)return
  const d=34*s(381.71,398,e.t),u=s(381.5,383.23,e.t),theta=-d/1.897
  cycle.position.set(-6.9+d,.01,4.652)
  wheels.forEach(w=>w.rotation.z=-d/.336)
  const lift=.053+.009*Math.sin(theta*2)
  rider.g.position.set(cycle.position.x-.154,.014+lift,4.652)
  rider.g.rotation.y=pi/2
  rider.pose(d,0,-1.17*s(380.1,381.36,e.t)*(1-s(382.97,384.4,e.t)),false)
  const pitch=.304+.014*Math.cos(theta)
  rider.torso.rotation.x=pitch
  rider.torso.position.set(0,.846*(1-Math.cos(pitch)),.011-.846*Math.sin(pitch))
  rider.head.rotation.x=-pitch*.81
  for(let i=0;i<2;i++){
   const a=theta+i*pi+.71
   cranks[i].rotation.z=a
   const footTouch=i===0?1-u:0
   const footX=.154+.162*Math.sin(a)-.051
   const footY=.35-.162*Math.cos(a)+.063
   bend(rider.legs[i],.852+lift-mix(footY,.095,footTouch),mix(footX,-.036,footTouch),.404,.391,1)
   rider.legs[i][0].rotation.z=(i?1:-1)*(.024+.189*footTouch)
   bend(rider.arms[i],.846+.5*Math.cos(pitch)+lift-1.052,.443-.5*Math.sin(pitch),.313,.303,-1)
   rider.arms[i][0].rotation.x-=pitch
  }
 })
}
function morningDelivery(){
 // The two workers share the transform of the rigid crate. Their elbows change
 // angle as they lift, turn away from the flatbed and set it down.
 let crew=[person(0x856a4b,0x554535,0x965738),person(0x565f65,0x342620,0xc58361)]
 let crate=group(),cart=group(scene,20.57,.153,-6.19)
 box(crate,0,0,0,1.173,.524,.617,0xb2926c,'oak')
 for(let k of [-1,1]){
  for(let x of [-.489,.489])box(crate,x,0,k*.317,.059,.541,.033,0xd8af72,'oak')
  for(let y of [-.229,.229])box(crate,0,y,.324*k,1.168,.047,.026,0xc39262,'oak')
  box(crate,.601*k,0,0,.06,.081,.59,0x553824,'oak')
  box(cart,.589*k,.173,0,.069,.229,.652,iron,'metal')
  for(let i of [-1,1])rod(cart,[k*.461,.113,.229*i],[k*.461,.113,.294*i],.106,black)
 }
 board(crate,0,.042,.322,.621,.238,surface('base',label('FENNER','#b39467','#2a1d18',2.87,'bold 100px Georgia',.107,true)))
 box(cart,0,.261,0,1.494,.072,.68,0x925e37,'oak')
 bake(cart);bake(crate)
 const baker=person(0x849486,0x685947,0x9d6038)
 const tape=group()
 let cord=rod(tape,[0,0,0],[0,1,0],.0085,white)
 animate(e=>{
   let on=e.directed&&e.t>=107&&e.t<131
   cart.visible=crate.visible=on
   for(let m of crew)m.g.visible=on
   if(on){
    let lift=s(114,116.58,e.t),turn=s(116.05,120.54,e.t),drop=s(120.28,121.95,e.t)
    const x=20.19+.827*Math.sin(turn*2.66),z=-3.922-2.268*turn
    const y=1.097+.242*lift-.633*drop
    const a=.13+Math.sin(turn*pi)*.844-.13*turn
    crate.position.set(x,y,z);crate.rotation.y=a;crate.rotation.z=.016*Math.sin(e.t*4.16)
    for(let i=0;i<2;i++){
     let k=i?1:-1,p=crew[i]
     // Both face the broad faces as the package clears the truck bed.
     let offset=.682+.084*s(123,124,e.t)
     let xx=x+Math.sin(a)*offset*k,zz=z+Math.cos(a)*offset*k
     p.g.position.set(xx,.015+.136*s(5.345,5.64,-zz),zz)
     p.g.rotation.y=a+(i?pi:0)
     p.pose(turn*2.72,.33,.248*Math.sin(e.t*1.73+i),turn>.012&&turn<.985)
     let dy=(1.346+p.g.position.y+p.torso.position.y-y)
     for(let j=0;j<2;j++){
      const reach=.342
      const flex=Math.acos(clamp((reach*reach+dy*dy-.313**2-.301**2)/(2*.313*.301),-1,1))
      p.arms[j][0].rotation.x=-Math.atan2(reach,dy)+flex*.486
      p.arms[j][1].rotation.x=-flex
     }
     p.torso.position.y-=drop*.249
     p.torso.rotation.x=.144*drop
    }
   }
   let show=e.directed&&e.t>=97&&e.t<132
   baker.g.visible=tape.visible=show
   if(show){
    let pull=s(106,115,e.t),f=Math.sin(e.t*2.1),leave=s(115,126,e.t)
    baker.g.position.set(-8.151+.441*leave,.158,-6.14-.911*leave)
    baker.g.rotation.y=-2.69
    baker.pose(e.t*1.247,.73-.42*leave,.26,false)
    let active=baker.arms[1]
    active[0].rotation.x=-2.423+.549*f-.01*pull
    active[1].rotation.x=-.168
    let origin=active[1].localToWorld(V(0,-.297,.01))
    let end=V(-8.581,2.927,-7.496)
    cord.position.copy(origin).lerp(end,.5);cord.scale.y=origin.distanceTo(end)
    cord.quaternion.setFromUnitVectors(V(0,1,0),end.sub(origin).normalize())
    tape.visible=e.t<115.2
    if(e.t>115.2)active[0].rotation.x=-2.25+2.19*s(115.2,116.43,e.t)
   }
 })
}
export function cast(){painters();people();cycling();morningDelivery()}
