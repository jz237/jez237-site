import {T,V,scene,group,mesh,box,board,line,rod,orb,bake,surface,label,animate,s,mix,tau,clamp} from './stage.js'
import {actor,local,euler,hold} from './anatomy.js'
import {axial} from './grips.js'
import {stepPath,sign,sides} from './steps.js'
const pi=Math.PI,black=0x16181a,iron=0x666364

function bars(load,end,out,top,width,metal){
 for(let k of [-1,1]){
  for(let x of [-width,width]){
   rod(load,[x,top,k*end],[x,top,k*out],.012,metal,'metal',.012,14)
   rod(load,[x,top,k*(end-.005)],[x,top,k*(end+.012)],.032,metal,'nickel',.03,16)
  }
  rod(load,[-width,top,k*out],[width,top,k*out],.0131,metal,'metal',.0131,16)
  for(let j of [-1,1])rod(load,[j*width*.395,top,k*out],[j*width*.88,top,k*out],.0146,0x463931,'rubber',.0146,14)
 }
}
function team(load,names,rig,route,floor,start,end){
 const crew=names.map((name,i)=>{
  const p=actor(name),k=i?1:-1
  const path=t=>{
   let pose=route(t)
   let distance=rig.distance+(pose.release||0)
   return {x:pose.x+k*distance*Math.sin(pose.yaw),z:pose.z+k*distance*Math.cos(pose.yaw),
    yaw:pose.yaw+(i?pi:0)}
  }
  const step=stepPath(p,path,floor,start,end,{pace:start>390?(i?.361:.423):(i?.405:.457),swap:i,width:.12,smoothHeight:true,loaded:start>390})
  return {p,k,path,step}
 })
 return (t,show)=>{
  load.visible=show
  for(let {p} of crew)p.g.visible=show
  if(!show)return
  let state=route(t)
  const {x,z,yaw,lift,roll,pitch,squat}=state
  load.position.set(x,lift,z)
  load.quaternion.copy(euler(pitch||0,yaw,roll||0))
  for(let [i,{p,k,path,step}] of crew.entries()){
   const glance=state.glance||0
   const lean=state.lean??.18
   const door=start>390
   const stepOver=door?s(i?402.73:405.38,i?403.54:406.08,t)-s(i?403.86:406.44,i?404.57:407.24,t):0
   const brace=door?s(400.6+.34*i,401.48+.34*i,t)-s(402.45+.31*i,403.48+.31*i,t):0
   const follow=door?.069*Math.sin((t-401.5)*2.46+i*1.81)+.164*stepOver-.087*brace:0
   const drop=(squat||0)+(i?.025:.013)+.033*stepOver+.017*brace
   const d=step(t,{
    shrug_r:start>390?.048+.035*Math.sin(t*4.1+i):0,
    shrug_l:start>390?.048-.028*Math.sin(t*4.1+i):0,
    tilt:[lean+.009*Math.sin(t*2.1)+.105*stepOver+.071*brace,.048*k*Math.sin(t*1.1)+follow,-.011+k*.06*stepOver],
    head:[.076+lean*.24+.172*stepOver+(i?.168:.264)*glance+.042*Math.sin(t*3.84+i),.057*Math.sin(t*2.37+i)+glance*(i?-1.08:.25),.034*k],
    gaze:[.059-.1*glance,-.12*glance,0],brow:.221+.28*glance,smile:i?.117:.064,drop,busy:'lr'
   })
   for(let side of sides){
    const sg=sign(side)
    // Shift one palm along the end bar while the other takes the load.
    const seat=(i?402.11:404.76)+(sg>0?.77:0)
    const regrip=door?s(seat,seat+.27,t)-s(seat+.5,seat+.94,t):0
    const target=V(-sg*k*(rig.grip-.012*regrip),rig.y,k*rig.out).applyQuaternion(load.quaternion).add(load.position)
    const bar=V(k*sg,0,0).applyQuaternion(load.quaternion).applyQuaternion(p.g.quaternion.clone().invert())
    const h=axial('bar',side,local(p.g,target),bar,[.012*sg,.327-.97*drop+.051*Math.sin(d*pi)*sg,1],[sg*.49,-.91,-1])
    if(start>390){
     const effort=.5+.5*Math.sin(d*pi+sg*.34+i*.68)
     h.close=.897+.099*effort-.225*regrip;h.ease=[.381,.047,.097,.49,.12]
     h.pole.x+=sg*(.084*effort+.112*brace+.079*stepOver)
     h.pressure=.62+.191*effort+.145*s(.012,.17,drop)-.42*regrip
     h.adjust=[.061,0,0,.073,.015].map((v,j)=>v*(1-effort)*(.68+.32*Math.cos(t*2.61+j*1.58)))
    }
    p.arm(side,h)
    if(door){
     const axis=bar.normalize()
     const forward=V(0,0,1).applyQuaternion(h.q)
     const fore=p.hands[side].wrist(h).sub(p.at['lowerarm_'+side]).projectOnPlane(axis).normalize()
     const a=Math.atan2(axis.dot(forward.clone().cross(fore)),forward.dot(fore))
     h.q.premultiply(new T.Quaternion().setFromAxisAngle(axis,a*.61))
     p.arm(side,h)
    }
   }
   if(start>390){
    const work=p.handles.r.point.clone().lerp(p.handles.l.point,.5+.32*Math.sin(t*1.56+i))
    p.watch(work,.23+.26*glance)
   }
   p.finish()
  }
 }
}

function truckUnload(){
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

 const frame={distance:1.104,grip:.164,out:.718,y:.076}
 const cargo=group()
 cargo.add(crate);crate.rotation.y=-pi/2
 bars(cargo,.598,frame.out,frame.y,.243,0x7d796b)
 const turn=t=>{
  const lift=s(114.23,116.29,t),f=s(116.06,120.54,t),lower=s(120.28,121.903,t)
  const x=21.179-.609*f+.305*Math.sin(f*pi),z=-3.922-2.268*f
  const y=1.012+.157*lift-.455*lower
  const yaw=pi/2-.081-.408*Math.sin(f*pi)+.081*f
  return {x,z,yaw,lift:y,roll:.008*Math.sin(t*4.16)*(1-lower),pitch:.024*Math.sin(f*pi),glance:s(116.35,117.75,t)*(1-s(118.13,119.4,t)),
   squat:.043*(1-lift)+.255*lower,lean:.144+.412*lower+.069*(1-lift)}
 }
 const floor=(x,z)=>.014+.14*s(5.373,5.471,-z)
 const perform=team(cargo,['artie','ben'],frame,turn,floor,116.06,120.54)
 animate(e=>{
  cart.visible=e.directed&&e.t>=107&&e.t<131
  perform(e.t,cart.visible)
 })
}
function throughTheDoor(){
 // One roll, two transport cradles. One mover backs up over the sill while the other
 // lifts his end to clear the angled jamb. They follow the two ends of the same load.
 const roll=group()
 const width=.724
 rod(roll,[0,0,-width],[0,0,width],.114,0xe0d9bd,'stock',.114,34)
 for(let k of [-1,1]){
  rod(roll,[0,0,k*(width-.099)],[0,0,k*(width-.066)],.115,0x6d9c9b,'base',.115,34)
  rod(roll,[0,0,k*(width-.02)],[0,0,k*(width+.007)],.119,0x9b7a51,'cloth',.119,32)
  rod(roll,[0,0,k*(width+.007)],[0,0,k*(width+.008)],.048,0x57361e,'oak',.048,23)
  rod(roll,[0,0,k*(width+.007)],[0,0,k*(width+.009)],.031,0x292526)
  for(let i of [-1,1]){
   rod(roll,[.213*i,0,.701*k],[.079*i,-.086,.701*k],.015,0x625144,'metal')
   rod(roll,[.079*i,-.086,.701*k],[0,-.116,.701*k],.015,0x625144,'metal')
  }
 }
 const frame={distance:1.13,grip:.148,out:.799,y:0}
 bars(roll,.698,frame.out,0,.224,0x766d5a)
 let band=surface('base',label('BANKSIDE    /    RIVER LINE','#eee7d3','#213636',6.28,'600 100px Barlow',.11))
 for(let k of [-1,1]){
  board(roll,k*.114,0,0,.423,.066,band,k*pi*.5)
  line(roll,[[.108*k,-.036,-.67],[.11*k,-.033,0],[.108*k,-.036,.67]],.001,0xb1a079)
 }
 bake(roll)
 const plane=(x,z)=>((x+3.175)+(z-8.825))*Math.SQRT1_2
 const floor=(x,z)=>{
  const d=plane(x,z)
  return .158+.056*s(-.914,-.807,d)+.096*s(-.364,-.25,d)
 }
 const carry=t=>{
  // Shorten the pace on approach to the jamb and again at the raised sill.
  let d=(t-405.32)*.733
  d+=.194*(s(398.84,400.75,t)-s(401.14,402.01,t))
  d+=.154*(s(401.96,402.83,t)-s(403.06,403.91,t))
  d+=.129*(s(404.41,405.5,t)-s(405.89,406.6,t))
  // Approach along the sidewalk before turning onto the 45 degree entry tile.
  let curve=clamp((-d-2.588)/1.274)
  const yaw=pi*.25+.774*s(0,1,curve)+.114*s(-2.78,-1.1,d)*(1-s(-.66,.415,d))
  const a=pi*.25+.387*curve
  const shift=.174*s(-2.685,-.979,d)*(1-s(.352,2.816,d))
  const exit=s(1.48,4.18,d)
  const x=-3.175+Math.SQRT1_2*Math.max(d,-2.588)+Math.min(0,d+2.588)*Math.sin(a)-shift+.362*exit
  const z=8.825+Math.SQRT1_2*Math.max(d,-2.588)+Math.min(0,d+2.588)*Math.cos(a)+shift-.377*exit
  const entered=s(-2.38,-1.081,d),tail=s(-.271,1.027,d)
  const rise=.076*(entered+tail)+.029*(s(401.84,402.89,t)-s(404.21,405.07,t))+.021*(s(405.74,406.32,t)-s(406.8,407.52,t))
  return {x,z,yaw:yaw+.324*exit,lift:1.225+rise+.007*Math.sin(d*14.91)+.006*Math.cos(d*16.55),pitch:-.074*(entered-tail)+.012*Math.sin(d*8.543),roll:.025*Math.sin(d*5.76)+.031*(entered-tail),
   glance:s(401.1,402.2,t)*(1-s(403.47,404.03,t))+.68*s(405.73,406.53,t)*(1-s(407.36,408.63,t)),lean:.113}
 }
 const perform=team(roll,['nick','iris'],frame,carry,floor,394.2,410.97)
 animate(e=>perform(e.t,e.directed&&e.t>=394.2&&e.t<410.97))
}
export function freight(){truckUnload();throughTheDoor()}
