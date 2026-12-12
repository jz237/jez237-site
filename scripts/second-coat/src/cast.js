import {T,V,scene,group,box,board,rod,orb,mesh,line,dated,animate,bake,surface,canvas,copy,label,rng,s,mix,clamp,frac,tau,U} from './stage.js'
import {contact,rounded} from './transit.js'
import {mark,paintV,flare,guide} from './art.js'
import {noShadow} from './renderer.js'
const pi=Math.PI,black=0x16181a,brown=0x61341b,blue=0x1d3346,skin=0xb57855,glove=0x342f2e,white=0xe4d1b1,ochre=0xe49531,iron=0x666364
const random=rng(125)
function tailored(g,profiles,col){
 let shape=new T.LatheGeometry(profiles.map(a=>new T.Vector2(...a)),18)
 return mesh(g,shape,'base',col,0,0,0)
}
function person(coat,hat=0x333231,face=skin){
 let g=group(),torso=group(g),head=group(torso,0,1.536,0)
 let suit=tailored(torso,[[0,.774],[.173,.784],[.189,.821],[.172,.964],[.174,1.08],[.187,1.15],[.213,1.286],[.212,1.349],[.193,1.389],[.146,1.41],[.09,1.445],[.066,1.45],[.069,1.48],[0,1.48]],coat)
 suit.scale.z=.661
 for(let j=0;j<5;j++)orb(torso,0,.912+j*.106,.119,.009,.009,.012,iron)
 rod(torso,[0,1.373,0],[0,1.554,0],.077,face)
 let skull=tailored(head,[[0,-.085],[.052,-.074],[.086,-.028],[.097,.021],[.104,.084],[.098,.133],[.067,.164],[0,.179]],face)
 skull.scale.z=1.136;skull.rotation.x=-.11
 orb(head,0,.057,-.047,.109,.136,.106,0x30241c)
 for(let k of [-1,1]){
  orb(head,.094*k,.025,0,.019,.036,.018,face)
  orb(head,k*.036,.059,.098,.018,.005,.006,0x362623)
  rod(head,[k*.018,.077,.106],[k*.058,.08,.085],.005,brown)
 }
 orb(head,0,.033,.111,.018,.028,.021,face)
 line(head,[[-.025,-.014,.094],[0,-.017,.103],[.025,-.014,.094]],.003,0x6c3826,'base',5)
 orb(head,0,.133,-.013,.119,.089,.146,hat)
 orb(head,0,.101,.099,.119,.014,.104,hat)
 let legs=[],arms=[]
 for(let k of [-1,1]){
  let thigh=group(g,k*.092,.852,0),shin=group(thigh,0,-.404,0)
  rod(thigh,[0,0,0],[0,-.411,0],.096,blue,'base',.073)
  orb(thigh,0,-.398,0,.075,.081,.079,blue)
  rod(shin,[0,.033,0],[0,-.376,0],.072,blue,'base',.061)
  orb(shin,0,-.387,.054,.076,.061,.143,black)
  box(shin,0,-.42,.045,.137,.03,.237,black)
  let shoulder=group(torso,k*.195,1.346,0)
  orb(shoulder,0,-.041,0,.078,.09,.084,coat)
  rod(shoulder,[0,-.022,0],[k*.04,-.32,0],.075,coat,'base',.063)
  let fore=group(shoulder,k*.041,-.313,0)
  orb(fore,0,0,0,.061,.065,.069,coat)
  rod(fore,[0,0,0],[0,-.264,0],.064,coat,'base',.045)
  orb(fore,0,-.303,.016,.042,.082,.048,glove)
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
  let phase=distance*tau/1.388
  torso.position.y=walk?.017*Math.cos(phase*2):.002*Math.sin(distance*2)
  head.rotation.y=turn;head.rotation.x=-reach*.49
  legs.forEach(([a,b],i)=>{
   let p=phase+pi*i
   a.rotation.x=walk?.423*Math.sin(p):(i?-.119:.095)
   b.rotation.x=walk?.57*Math.max(0,Math.cos(p)):.034
   arms[i][0].rotation.x=mix(walk?-.341*Math.sin(p):-.097,i?-1.67:-.56,reach)
   arms[i][1].rotation.x=mix(-.236,i?-.451:-.78,reach)
  })
 }
 return {g,pose,arms,head,torso}
}
function brushGrip(g){
 // Contact is at the group origin, the ferrule and shaft lie in the palm axis.
 const tool=group(g)
 let fiber=tailored(tool,[[.009,0],[.013,.004],[.012,.013],[.009,.039],[.008,.055],[0,.055]],0xcd9437)
 fiber.scale.z=.47
 for(let i=0;i<73;i++){
  let x=(random()-.5)*.021
  line(tool,[[x,.0001,random()*.004],[x*1.18,.009,.0035],[x*.79,.032,.0041],[x*.412,.05,.005]],.00039,i%3===1?0xffbc28:i%3===2?0xf6a316:0xc68422,'base',6)
 }
 rod(tool,[0,.043,0],[0,.078,0],.0083,0xa29982,'metal',.0063,22)
 for(let y of [.05,.052,.071,.074])rod(tool,[0,y,0],[0,y+.001,0],.0086,0x948978,'metal')
 rod(tool,[0,.077,0],[0,.29,0],.0076,0x66311c,'base',.0049,18)
 for(let y of [.089,.177,.181])rod(tool,[0,y,0],[0,y+.002,0],.0078,0xe5b960)
 let palm=group(tool,.026,.144,0)
 orb(palm,.022,0,.003,.035,.059,.029,glove)
 for(let i=0;i<4;i++){
  let y=-.037+i*.019
  line(palm,[[.026,y,.001],[.004,y-.004,-.024],[-.019,y,-.022],[-.032,y+.004,-.012],[-.029,y+.007,.005]],.0086,glove,'base',16)
  for(let j=0;j<3;j++)line(palm,[[.002,y-.004+j*.0016,-.029],[-.004,y+j*.0015,-.031],[-.009,y+j*.0014,-.03]],.00055,0x786454,'base',5)
 }
 line(palm,[[.019,.034,.011],[.013,.013,.021],[-.004,-.006,.019],[-.025,-.019,.011]],.0125,0x453b32)
 rod(palm,[.041,.034,.008],[.441,.363,.079],.034,blue,'base',.06)
 rod(palm,[.057,.046,.009],[.081,.061,.014],.041,0x584e45,'base',.046)
 bake(palm);bake(tool)
 tool.rotation.order='ZXY';tool.rotation.x=.762;tool.rotation.z=-1.112
 return tool
}
function painters(){
 let painter=person(0xaf9d7c,0x796141),second=person(0x34444a,ochre,0x855038)
 let hand=group(),brush=brushGrip(hand)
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
 let overlay=group(scene,.2,6.83,-7.949)
 const film=canvas(1024,1024,c=>{
  c.scale(2.18,2.18);c.translate(-44,-58)
  c.strokeStyle='#ffc460';c.lineWidth=2.5;c.stroke(new Path2D(flare))
  c.strokeStyle='#b4fbfb';c.lineWidth=1.65;c.setLineDash([6,4]);c.translate(5,0);c.stroke(new Path2D(guide))
 })
 board(overlay,.77,-.259,0,3.01,3.01,surface('litAlways',film,2.72))
 let panel=group(scene,0,0,0)
 for(let k of [-1,1]){
  orb(panel,k*.302,-.101,-.004,.041,.084,.039,glove)
  for(let i=0;i<4;i++)rod(panel,[k*.321,-.051-.026*i,.014],[k*.289,-.057-.026*i,.024],.012,0x483c31)
  rod(panel,[k*.309,-.139,0],[k*.441,-.53,.456],.052,0x2d4447,'base',.079)
 }
 box(panel,0,0,0,.576,.421,.036,black)
 board(panel,0,0,.021,.497,.369,surface('litAlways',film,1.7))
 animate(e=>{
  const t=e.t,early=e.year<1927,restore=e.directed&&t>=584&&t<635
  let f=e.directed?s(64,78,t):.91
  painter.g.visible=early&&(!e.directed||t>69)
  painter.g.position.set(.654+.29*f,5.45,-7.47+f*.51);painter.g.rotation.y=-2.66
  painter.pose(e.time,1-s(.21,.71,f),.54*Math.sin(f*4),false)
  slip.visible=early;slip.position.set(2.89,6.93,-7.965);slip.rotation.y=-.31-.21*Math.sin(e.time*3)
  second.g.visible=basket.visible=restore&&t>608
  second.g.position.set(.678,5.451,-7.431);second.g.rotation.y=-2.81;second.pose(t,.27,.18,false);second.g.visible=restore&&t>631
  hand.visible=e.directed&&((t>56&&t<76)||(t>=611&&t<633))
  const reverse=t<100,dir=reverse?1:-1
  let y=reverse?.151*(1-s(56,63,t))-.43*s(65,75,t):-.521+.701*s(611,632,t)
  hand.position.set(mark[0]-.36*y,mark[1]+y,mark[2]-.002+.024*(reverse?(1-s(56,64,t)):s(630,633,t)))
  brush.rotation.z=-1.112+.087*Math.sin(t*2.1)
  overlay.visible=restore&&t<613;overlay.position.x=.201-.042*s(600,611,t)*e.old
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
   m.pose(p*5,(1-e.pull)*.94+.15+.052*Math.sin(e.time),Math.sin(e.time*.87)*.35,p>.01)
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
   m.pose(dist,0,.22*Math.sin(dist*.91))
  })
 }
 let courier=person(0x594e34,black)
 let transom=group(courier.g,.27,1.186,.081)
 box(transom,0,0,0,.035,.499,1.31,0x8aa8ac,surface('glass',null,.44))
 for(let y of [-.266,.266])box(transom,0,y,0,.056,.039,1.352,brown)
 board(transom,0,0,0,1.22,.35,surface('lit',label('O P E N',null,'#ffd170',3.4,'bold 100px Georgia',.02,false),.78),pi/2)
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
  courier.g.position.set(first?-8+13*f:-6.8+5.372*f,first?.15:.159+.16*s(.6,.76,f),first?5.959:5.991+4.328*f)
  courier.g.rotation.y=first?pi/2:.774
  courier.pose(f*10,.63,-.17)
  transom.visible=first;roll.visible=!first;roll.rotation.x=.51*s(.36,.64,f)
 })
}
function cycling(){
 let cycle=group()
 for(let x of [-.52,.52]){
  let rim=mesh(cycle,new T.TorusGeometry(.319,.021,8,24),'base',black,x,.331,0)
  for(let j=0;j<10;j++)rod(cycle,[x,.331,0],[x+.3*Math.cos(j*.628),.331+.3*Math.sin(j*.628),0],.006,iron,'metal')
 }
 for(let [a,b] of [[[-.52,.331,0],[0,.35,0]],[[0,.35,0],[-.16,.878,0]],[[-.16,.878,0],[-.52,.331,0]],[[0,.35,0],[.35,.83,0]],[[.35,.83,0],[-.139,.82,0]],[[.52,.331,0],[.29,1.11,0]],[[.29,1.11,-.26],[.29,1.11,.26]]])rod(cycle,a,b,.024,0x92331f)
 bake(cycle)
 let rider=person(0x284744,0xa53e20)
 animate(e=>{
  cycle.visible=rider.g.visible=e.directed&&e.t>=364&&e.t<396
  let d=28*s(378,396,e.t)
  cycle.position.set(-6.9+d,0,4.713)
  rider.g.position.set(cycle.position.x,.035,4.713);rider.g.rotation.y=pi/2;rider.pose(d,.54,-1.446*s(373,375,e.t)*(1-s(375,378,e.t)),d>0)
  rider.torso.rotation.x=.141
 })
}
export function cast(){painters();people();cycling()}
