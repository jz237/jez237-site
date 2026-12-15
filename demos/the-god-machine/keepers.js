import {T,V,tau,pi,sin,cos,smooth,group,instances,ring,material,glow,lamp,obj} from './atelier.js?v=60'
import {batch,bolt,bar,band,brass,steel,black,gold,ink,ball,rim} from './forge.js?v=60'
// Gilded repair beetles. The eyes are always watching the observer.
export function keepers(scene){
 let root=group(scene),agents=[],eye=glow(0x61f7ff),shell=material(0x096775,.82,.18)
 const wing=new T.MeshPhysicalMaterial({color:0x7ed4cd,metalness:.48,roughness:.21,clearcoat:1,iridescence:.73,side:T.DoubleSide})
 const cage=group(root,4.93,2.85,.324),petals=[]
 band(cage,.328,.043,.06,0,ink);rim(cage,.33,.012,.034,gold)
 let pearl=group(cage)
 ball(pearl,shell,0,0,0,.143);rim(pearl,.217,.015,0,gold).rotation.x=1.07;rim(pearl,.241,.003,0,eye).rotation.x=1.07
 for(let j=0;j<7;j++){
 let lid=group(cage);lid.rotation.z=j*tau/7
 let hinge=group(lid,.31,0,.062)
 let cover=group(hinge,-.31)
 band(cover,.157,.311,.023,0,brass,tau/7);bar(cover,ink,.176,.036,.017,.22,.023,.032)
 bolt(cover,.278,.098,.026,.022);petals.push(hinge)
 }
 for(let i=0;i<6;i++){
 let guide=group(root),hull=group(guide),arms=[],wings=[]
 guide.rotation.z=i*pi/3;hull.userData.keeper=true
 ball(hull,ink,0,0,0,.073).scale.set(.137,.082,.062)
 for(let a=0;a<4;a++){
 let h=group(hull,-.068+a*.031,0,.013)
 rim(h,.079,.006,0,gold).rotation.y=pi/2
 }
 let head=group(hull,.097,0,.023)
 ball(head,black,0,0,0,.064);rim(head,.049,.009,.044,brass);ball(head,eye,0,0,.045,.033)
 for(let side of [-1,1]){
 let feeler=bar(head,steel,.059,.063*side,.025,.121,.006,.006);feeler.rotation.z=side*.72
 ball(head,gold,.105,.102*side,.025,.009)
 let shield=group(hull,-.014,side*.02,.052)
 let cover=ball(shield,shell,0,0,0,1);cover.scale.set(.119,.05,.039)
 shield.rotation.z=-side*.23;wings.push([shield,side,0])
 let fin=group(hull,.03,side*.035,.032)
 ball(fin,wing,-.128,side*.081,.01,1).scale.set(.151,.042,.006)
 fin.children[0].rotation.z=-side*.52
 bar(fin,gold,-.128,side*.081,.017,.272,.004,.004).rotation.z=-side*.54;wings.push([fin,side,1])
 for(let j=-1;j<=1;j++){
 let knee=group(hull,j*.071,side*.039,-.016)
 knee.rotation.z=-side*j*.51
 bar(knee,brass,0,side*.041,.018,.014,.103,.015).rotation.x=side*.38
 ball(knee,gold,0,.084*side,.036,.013)
 bar(knee,steel,0,side*.116,-.018,.013,.137,.012).rotation.x=-side*1.07
 bar(knee,black,.014,side*.146,-.076,.048,.017,.009)
 arms.push([knee,side,j])
 }}
 agents.push({hull,arms,wings,head})
 }
 let {sync,sets}=batch(root),spot=lamp(scene,0x7becff,.065,0,0,.4,.96),secret=lamp(scene,0x5ddaff,0,4.93,2.85,.79,1)
 let aperture=0
 return {sets,cage,agents,drive(t,clock,focus,gaze,dt){
 aperture+=(Number(focus)-aperture)*(1-Math.exp(-dt*3))
 pearl.position.z=aperture*.36;pearl.rotation.y=clock*.61;secret.intensity=.48*aperture
 petals.forEach((h,i)=>h.rotation.y=1.85*smooth(aperture,0,.75+i*.04))
 root.visible=t<14
 for(let o of sets)o.visible=root.visible
 if(!root.visible){spot.intensity=0;return}
 spot.intensity=.043
 agents.forEach(({hull,arms,wings,head},i)=>{
 let p=clock*1.09+i*1.59,leading=t>0&&i===0,flight=leading?smooth(t,5.85,6.65):smooth(sin(.57*p),.75,1)
 let walk=leading?smooth(t,4.35,7.5):.5+.5*sin(p*.34)
 hull.position.set(2.51+walk*2.98,-.43+flight*(.17+.092*sin(p))+gaze.y*.15*gaze.z,.46+flight*(.31+.087*cos(p)))
 hull.rotation.y=-flight*.18;hull.rotation.z=leading?.03:pi*smooth(-cos(p*.34),-.2,.2)
 head.rotation.y=gaze.x*.51*gaze.z;head.rotation.x=-gaze.y*.46*gaze.z
 for(let [h,s,j] of arms){let q=(leading?t:clock)*17+j*pi+s*pi/2
 h.rotation.z=-s*j*.51+.36*sin(q);h.rotation.x=s*(.41*flight+.31*Math.max(0,cos(q)))}
 for(let [h,s,j] of wings){h.rotation.x=s*(j?flight*(.42+.49*sin((leading?t:clock)*43)):.55*flight);h.rotation.z=-s*(j?.22+.47*flight:.23+.59*flight)}
 })
 spot.position.copy(agents[0].hull.position);spot.position.z+=.19;sync()
 }}
}
