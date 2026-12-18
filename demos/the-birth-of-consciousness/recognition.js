// Only the opt-in phrase survives a visit. All responsiveness is page-local.
import {clamp,mix,smooth} from './memory.js'
import {chart} from './handwriting.js'
import {T,V,U} from './fiber.js'
const key='afterimage.local.phrase.v3'
export function loadGesture(m,o){
 try{
 let data=JSON.parse(localStorage.getItem(key))
 if(!data)return
 if(!Array.isArray(data)||data.length<3||data.length>60||data[0].t!==0||data.at(-1).t<.13||
 data.some((e,i)=>!e||!Number.isInteger(e.id)||e.id<0||e.id>15||
 ![e.x,e.y,e.z,e.t,e.w].every(v=>Number.isFinite(v)&&Math.abs(v)<3600)||e.w<0||e.w>1||(i&&e.t<data[i-1].t)))return
 m.install(data,true);o.remember=true;o.returned=true;o.trust=.71
 }catch{}
}
export function remember(m,o,on){
 try{
 if(!on)localStorage.removeItem(key)
 else if(m.user){
 let compact=m.events.map(({x,y,z,id,t,w,start})=>({x,y,z,id,t,w,start:!!start}))
 localStorage.setItem(key,JSON.stringify(compact))
 }
 o.remember=on;o.failed=false
 }catch{o.failed=true}
}
export function attend(o,sim,x,y){
 if(o.lastMove!==undefined){
 let d=Math.hypot(x-o.mx,y-o.my),dt=Math.max(.016,sim-o.lastMove)
 if(d>.043&&d/dt>2.6){o.startle=sim;o.trust*=.88}
 if(d>.001)o.moved=sim
 }
 o.mx=x;o.my=y;o.lastMove=sim
}
export function psyche(m,o,sound){
 Object.assign(o,{mx:0,my:0,trust:0,startle:-90,returned:false,remember:false,attempt:0,recallStart:-90,active:false,failed:false})
 loadGesture(m,o)
 let rev=m.rev,lastTone=-20,lastNote=-1,lastActivity=0,returnedCue=false,next=17,wet=0,proximity=0
 const pointer=new T.Vector3(),ahead=new T.Vector3(),near=new T.Vector3()
 return function(t,sim,dt,camera,distance,look){
 if(m.rev!==rev){
 rev=m.rev
 if(o.remember&&m.user)remember(m,o,true)
 next=sim+12;lastNote=-1;o.active=false;o.attempt=0
 }
 if(o.active&&sim-o.recallStart>7)o.active=false
 const speed=o.paused||o.hidden?0:dt*o.speed
 const last=Math.max(o.touch,o.moved)
 if(last>lastActivity){
 lastActivity=last;next=last+13;o.attempt=0
 if(o.active&&!o.greeting&&o.touch===last){
 sound.tone(366,.036,-.31,1.1);sound.tone(549,.04,.32,1.88,.24)
 o.active=false;o.trust=clamp(o.trust+.22)
 }
 }
 let fright=Math.exp(-Math.max(0,sim-o.startle)*1.35)
 // Sedate approach, faster retreat. The attraction lives in the focal plane.
 ahead.copy(look).sub(camera.position).normalize()
 pointer.set(o.mx,o.my,.5).unproject(camera).sub(camera.position).normalize()
 pointer.multiplyScalar(distance/Math.max(.25,pointer.dot(ahead))).add(camera.position)
 let attentive=o.lastMove!==undefined&&sim-o.lastMove<8
 let calm=attentive&&fright<.06
 if(calm)o.trust=clamp(o.trust+speed*.039)
 let stage=t<55?.12:t<120?.41:t<190?.7:t<255?.91:t<320?.63:t<378?.07:t<465?.71:.94
 if(t>=320&&t<365)fright=Math.max(fright,smooth(320,342,t)*.85)
 near.lerp(pointer,1-Math.exp(-speed*(2.7+5*o.trust)))
 wet=mix(wet,attentive?1:0,1-Math.exp(-speed*2))
 proximity=wet*(.25+.48*o.trust+.37*stage)
 U.feeler.value.copy(near)
 U.mood.value.set(proximity,fright,o.trust,stage)
 if(attentive&&sim-lastTone>3.8&&sim-o.startle<.25&&!(t>526&&t<550)){
 sound.room?.breath(o.mx,o.my,.5);lastTone=sim
 }
 if(o.returned&&sound.ctx&&!sound.muted&&!returnedCue&&t<510&&!o.paused){
 returnedCue=true;o.greeting=true;o.active=true;o.attempt=0;o.recallStart=sim+.22;lastNote=-1;next=sim+22
 }
 if(!o.paused&&m.user&&sim>=next&&sim-last>11&&!o.active&&(o.free||t>117&&t<182||t>256&&t<270||t>396&&t<461)&&!(t>=490&&t<=550||t>=590)){
 o.active=true;o.greeting=false;o.recallStart=sim;o.attempt++;lastNote=-1;next=sim+14+Math.min(o.attempt*2,16)
 }
 let u=(sim-o.recallStart)/5.25,vary=o.attempt%2===0&&!o.greeting
 let amp=o.active?smooth(-.01,.095,u)*smooth(1.32,1,u):0
 if(o.active&&u>=0&&!o.paused&&sound.ctx&&sound.solo<0){
 for(let i of m.accents)if(i>lastNote&&m.beats[i]<=u){
 let p=m.shape[i],note=Math.round(7*p[1]+3*p[0])
 let f=220*2**(((vary?5-note:note)+(o.greeting?12:0))/12)
 sound.tone(f,.048*m.events[i].w+.009,(vary?-1:1)*p[0]*.76,1.76)
 lastNote=i
 }
 }
 U.answer.value.set(amp,chart(m,clamp(u)),vary?1:0,o.greeting?1:0)
 }
}
