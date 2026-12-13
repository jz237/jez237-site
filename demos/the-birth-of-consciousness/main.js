import {compass} from './compass.js'
import {canal,pilot,shoal,nurseries} from './habitat.js'
import {psyche,attend,remember} from './recognition.js'
import {imprint} from './handwriting.js'
import {chambers} from './vitreous.js'
import {conducting} from './conducting.js'
import {mirror} from './mirror.js'
import {sail} from './sense.js'
import {T,U,V,lens} from './fiber.js'
import {gap,corona,daughter,collarette,ligaments,relics,vault,shrine,anchors,hits} from './anatomy.js'
import {Trace,clamp,mix,smooth} from './memory.js'
import {Sound} from './music.js'
import {pose,direct,cuts,act,acts} from './director.js'
const $=q=>document.querySelector(q),canvas=$('canvas'),nav=$('nav'),panel=$('aside'),diag=$('pre')
if(!canvas.getContext('webgl2')){ $('#error').textContent='This film needs WebGL 2. Enable hardware acceleration and reopen in Chrome or Firefox.';throw Error('WebGL2 unavailable') }
let renderer=new T.WebGLRenderer({canvas}),cam=new T.PerspectiveCamera(38,1,.003,430),scene=new T.Scene(),draw,m=new Trace(),sound=new Sound()
let t=0,sim=0,prev=0,frame=0,quality=1,dimensions='',hz=60,chapter=0
const o={steer:0,interrupt:-100,moved:0,touch:-100,invite:610,paused:false,free:false,speed:1,low:false,stable:matchMedia('(prefers-reduced-motion)').matches,hidden:false,compare:false,follow:null,auto:true,seeked:false}
const aware=psyche(m,o,sound)
let pos=pose(0),goal={...pos},look=V(),mouse=new T.Vector2(),freeTime=0,dir=1,id=0,chosen=null
const reflect=mirror(renderer)
const spur=await (await fetch('spur.json')).json()
gap(scene,spur);draw=lens(renderer,chambers(scene,hits));vault(scene);corona(scene);ligaments(scene);collarette(scene);relics(scene);daughter(scene)
canal(scene);nurseries(scene);const visit=shoal(scene)
const surface=sail(scene)
const animate=conducting(scene);o.bypassPath=hits.gate
let script,trace,rev=-1,ui=0,points=new Map,press,flash=0
for(let k of ['fog','grade','bloom'])U[k].value=1
let now=()=>performance.now()/1000
function seek(x,pause=false){
 t=clamp(x,0,620);o.free=false;o.follow=null;o.paused=pause;o.seeked=true;pos=pose(t);o.invite=sim+Math.max(0,610-t);sound.seek(t);m.final=null;m.pred=null;m.miss=-100;o.interrupt=-100;o.orbit=false;o.active=false;if(x===0){m.echoes=0;m.pattern=[]}
 m.bridge=-100;m.choice=-1;m.nextOpen=null;m.jolt=-100;m.complete=-100
 if(t>=610)m.open=m.events.length-1
 prev=0
}
function update(dt){
 let rate=o.free||o.paused||o.hidden||t>=620?0:o.speed
 let old=t
 if(!o.paused&&!o.hidden)sim+=dt*o.speed
 if(o.free&&!o.paused&&m.final&&t<606){m.final.at+=dt*o.speed;m.final.reply+=dt*o.speed}
 t=Math.min(620,t+dt*rate)
 if(old<610&&t>=610){o.invite=sim;m.open=m.events.length-1;m.choice=-1}
 if(press&&press.hit&&points.size===1&&sim-press.t>.3&&o.paused)press.t=sim
 if(!o.paused&&press&&points.size===1&&sim-press.t>.3&&press.hit){
 let r=m.routes[press.hit.id];r.a=1.4;r.w=clamp(r.w+dt*.15)
 o.steer=clamp(-mouse.y*.6,-.45,.45);U.contact.value[0].set(...press.hit.p.toArray(),sim)
 }else o.steer*=Math.exp(-dt*3)
 m.step(sim,o.paused?0:dt*o.speed,!!press)
 if(rev!==m.rev){trace?.b.dispose();script?.dispose();trace=shrine(scene,m);script=imprint(scene,m);rev=m.rev}
 chapter=direct(t,sim,m,o);script.step(t,sim,o)
 if((t>=190&&t<250)||(t>=326&&t<364)){
 let n=Math.floor(t*4);if(n!==Math.floor(old*4)){
 let j=5+n%9,r=m.routes[j],cycle=n%15
 if((cycle===0||cycle===7||cycle===10||cycle===3||cycle===13)&&m.excite(j,sim,.68)&&r.block<sim&&(!U.shut.value||j>10)&&sound.solo<0)sound.tone([55,73.42,82.41,110][j%4],.083,.12,.56,0,true)
 }}
 if(o.free&&!o.paused&&Math.floor(sim*2)!==Math.floor((sim-dt*o.speed)*2)){
 let j=Math.floor(sim*2)%16
 if(m.excite(j,sim,.3)&&sound.solo<0&&j%3===1)sound.tone(110*2**((j%7)/12),.022,Math.sin(sim)*.6,1.9)
 }
 if(sound.solo>=0){
 let r=m.routes[sound.solo]
 if(o.soloHits!==r.hits||sim-(o.lastSolo||-10)>2.5-r.w){sound.tone(110*2**(sound.solo/12),.089,.15,2.4);o.soloHits=r.hits;o.lastSolo=sim}
 }
 o.distance=pos.r;o.pan=mouse.x;sound.frame(t,sim,m,o,rate)
 let target=o.free?goal:pose(t)
 if(!o.free&&m.bridge>=0&&!o.stable){
 let drift=smooth(2.7,9.5,sim-m.bridge)
 target.x+=.47*drift;target.y-=.074*drift;target.r+=.29*drift;target.h-=.13*drift
 }
 if(o.follow){
 let u=(sim-freeTime)/6
 let p=o.follow.getPoint(clamp(u));Object.assign(goal,{x:p.x,y:p.y,z:p.z})
 if(u>=1)o.follow=null}
 let ease=1-Math.exp(-dt*(o.stable?1.12:o.free?6:4))
 for(let k in pos)pos[k]=mix(pos[k],target[k],ease)
 let {x,y,z,r,h,v}=pos;if(o.stable&&!o.free){h*=.22;v*=.22;r=Math.max(r,.64)}
 let wide=cam.aspect<1.32?Math.min(2.6,1.32/cam.aspect):1
 r*=wide
 look.set(x,y,z);animate(t,sim,m,o,trace,look)
 cam.position.set(x+r*Math.sin(h)*Math.cos(v),y+r*Math.sin(v),z+r*Math.cos(h)*Math.cos(v))
 let inside=pilot(t,cam,look,o)
 cam.fov=38+inside*30
 if(inside)r=cam.position.distanceTo(look)
 cam.lookAt(look);cam.near=Math.max(.001,r*.003);cam.updateProjectionMatrix();cam.updateMatrixWorld()
 U.aim.value.copy(cam.position);aware(t,sim,dt,cam,r,look);visit(t,sim,o)
 let s=(a,b)=>smooth(a,b,t),search=s(510,518)-1.3*s(520,522)+.3*s(526,527),lock=s(519,528)*(1-s(551,558)),delta=sim-o.moved
 U.eye.value.lerp(new T.Vector2(2.1*search,.79*search).addScaledVector(mouse,lock*1.9*smooth(.18,.79,delta)),ease)
 U.focus.value=r+(s(8,10)-s(12,14))*(-.068)
 U.stop.value=inside?.47:o.free?.58:r<1.6?2.65:r<6?1.35:.46+lock*(1-smooth(1,7,delta))
 if(o.free&&r>38)U.iris.value=Math.max(U.iris.value,1.24*smooth(38,99,r))
 U.compare.value=+o.compare;U.flash.value=+o.low
}
let log=[],samples=[]
function frameLoop(ms){
 let dt=prev?Math.min(.23,(ms-prev)/1000):.016;prev=ms
 let w=Math.round(innerWidth*quality),h=Math.round(innerHeight*quality)
 if(dimensions!==w+':'+h){renderer.setSize(w,h,false);cam.aspect=w/h;dimensions=w+':'+h}
 update(dt);reflect();if(o.raw)renderer.render(scene,cam);else draw(scene,cam)
 samples.push(dt)
 if(samples.length>=50){
 hz=samples.length/samples.reduce((a,b)=>a+b);log.push([+t.toFixed(2),+hz.toFixed(1),dimensions,renderer.info.memory.geometries,performance.memory?.usedJSHeapSize])
 if(log.length>1500)log.shift();samples=[]
 if(o.auto&&hz<47&&quality>.55)quality=Math.max(.55,quality-.09)
 else if(o.auto&&hz>58&&quality<1)quality=Math.min(1,quality+.035)
 }
 if(frame++%9===0){
 if(!diag.hidden)diag.textContent=JSON.stringify({t:+t.toFixed(2),sim:+sim.toFixed(2),hz:Math.round(hz),dimensions,chapter:acts[chapter],beats:m.events.length,user:m.user,pred:m.pred,trust:+o.trust.toFixed(2),startle:o.startle,echo:o.attempt,returning:o.returned,remember:o.remember,missing:m.open,accents:m.accents,last:m.log.slice(-2),routes:m.routes.map(r=>r.w.toFixed(2)),captures:m.events.filter((_,i)=>i%5===0),audio:Object.keys(sound.buffers).length},null,1).slice(0,1050)
 if(!panel.hidden||now()-ui<3)nav.classList.remove('hide');else nav.classList.add('hide')
 }
 requestAnimationFrame(frameLoop)
}
window.app={goal:()=>goal,free,seek,m,o,sound,U,log,hits,cam,scene,renderer,get t(){return t},get sim(){return sim},get pos(){return pos},set quality(v){quality=v}}
function wake(){ui=now();nav.classList.remove('hide')}
function free(){if(!o.free){
 if(cam.fov>38.01){let delta=cam.position.clone().sub(look);pos={x:look.x,y:look.y,z:look.z,r:delta.length(),h:Math.atan2(delta.x,delta.z),v:Math.asin(delta.y/delta.length())}}
 o.free=true;goal={...pos}}o.paused=false}
function reply(e){
 let x=e.clientX/innerWidth*2-1,y=1-e.clientY/innerHeight*2
 mouse.set(x,y);attend(o,sim,x,y)
 let ray=new T.Raycaster();ray.setFromCamera(mouse,cam)
 let best=Infinity,q
 function probe(a){
 let p=V(),v=V()
 for(let i=1;i<a.pts.length;i++){
 let d=Math.sqrt(ray.ray.distanceSqToSegment(a.pts[i-1],a.pts[i],v,p)),z=cam.position.distanceTo(p)
 let cost=Math.max(0,d-a.w)/z+.009*Math.abs(Math.log(z/pos.r))
 if(cost<best){best=cost;q={id:a.id,p:p.clone(),path:a.path}}
 }}
 for(let a of hits)probe(a)
 for(let path of trace.paths)probe({path,id:8,w:.045,pts:path.getPoints(52)})
 let sheet=ray.ray.direction.z<0&&cam.position.z>0?surface(ray):null
 if(sheet&&(chapter===2||pos.x>2&&pos.x<5.9&&pos.r<9))q={...sheet,path:hits.find(a=>a.id===sheet.id).path}
 if(!q)return
 id=q.id;chosen=q
 if(e.type==='pointerdown'){
 let prior=m.waves.findLast(w=>w.id===id&&w.point&&sim-w.t<2.5)
 dir=q.p.x<(anchors[id]?.[0]??0)?1:-1
 if(prior&&prior.dir===-dir){let gap=prior.point.distanceTo(q.p);if(gap>.035&&gap<4&&gap>(sim-prior.t)*.5)m.meet=sim+(gap-(sim-prior.t)*.5)*.5}
 }
 if(m.excite(id,sim,.84,dir))m.waves.at(-1).point=q.p.clone()
 U.contact.value.unshift(U.contact.value.pop().set(...q.p.toArray(),sim));o.touch=sim
 let anchor=anchors[id]||[0,0,0]
 if(e.type==='pointerdown'){
 sound.room?.breath(x,y,.74);m.input(sim)
 if(t>=610&&m.bridge<0&&!o.paused){
 if(m.answer(sim,o.invite)){sound.effect('silk',.5,.63);sound.tone(549,.084,.55,2.2);sound.tone(732,.043,.73,3,.24)}
 else {sound.tone(327,.042,.56,.31);sound.tone(309,.037,.15,.56,.09)}
 }
 if(t>=270&&t<=316)o.interrupt=sim
 }
 if(!o.orbit&&!o.paused&&points.size===1&&(t<255||o.free&&t<610))m.record(q.uv||q.p.clone().sub(V(...anchor)).toArray(),id,sim,e.pressure||.6,e.type==='pointerdown')
 if(sound.solo<0||sound.solo===id)sound.tone(185*2**(id/12+y*.3),.065,x,1.2)
 return q
}
canvas.onpointerdown=e=>{wake();sound.start();canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,[e.clientX,e.clientY]);press={x:e.clientX,y:e.clientY,t:sim,hit:points.size===1&&!e.shiftKey&&e.button!==2?reply(e):null,last:sim}}
canvas.oncontextmenu=e=>e.preventDefault()
function zoom(z){free();o.follow=null;goal.r=clamp(goal.r*z,.106,205)}
let dist=()=>{let [a,b]=points.values();return Math.hypot(a[0]-b[0],a[1]-b[1])}
canvas.onpointermove=e=>{
 wake();mouse.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);attend(o,sim,mouse.x,mouse.y)
 if(!press||!points.has(e.pointerId))return
 let d=points.size===2?dist():0
 points.set(e.pointerId,[e.clientX,e.clientY])
 if(d)zoom(d/Math.max(1,dist()))
 else if(e.shiftKey||e.buttons===2||o.orbit){free();o.follow=null;goal.h-=(e.clientX-press.x)*.005;goal.v=clamp(goal.v+(e.clientY-press.y)*.005,-1.46,1.46)}
 else if(sim-press.last>.042){press.hit=reply(e);press.last=sim}
 press.x=e.clientX;press.y=e.clientY}
canvas.onpointerup=canvas.onpointercancel=e=>{points.delete(e.pointerId);press=null}
canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY*.001,-.32,.32)))}
document.onvisibilitychange=()=>{o.hidden=document.hidden;prev=0;if(sound.ctx)document.hidden?sound.ctx.suspend():sound.ctx.resume()}
requestAnimationFrame(frameLoop)
function home(){free();goal={x:0,y:-20,z:-3,r:148,h:0,v:0};o.follow=null}
function toggle(){if(o.free){o.orbit=false;o.free=false;o.follow=null;o.paused=false}else free()}
function follow(){let a=chosen||hits[0];free();o.follow=a.path;goal.r=clamp(a.path.getLength()*.32,.38,6);freeTime=sim}
function silence(){m.routes[id].block=sim+8;let r=(id+1)%16;m.excite(r,sim,1);sound.tone(95,.052,.3)}
function solo(){sound.solo=sound.solo<0?id:-1}
function clean(){nav.hidden=!nav.hidden;panel.hidden=true;diag.hidden=true}
function togglePause(){o.paused=!o.paused;if(o.paused)sound.seek(t)}
function reset(){remember(m,o,false);o.returned=false;o.trust=0;o.active=false;o.attempt=0;m.reset();o.invite=sim;o.interrupt=-100;o.follow=null;o.soloHits=-1;sound.solo=-1;chosen=null;id=0;U.contact.value.forEach(v=>v.w=-99);o.touch=-100}
function fullscreen(){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen()?.catch(()=>{})}
function button(parent,label,title,fn){
 let e=document.createElement('button');e.textContent=label;e.title=e.ariaLabel=title;e.onclick=()=>{wake();sound.start();fn();e.blur();refresh()};parent.append(e);return e}
let mute=button(nav,'♩','Enable audio / mute · M',()=>{sound.muted=mute.textContent.includes('Sound')?false:!sound.muted})
let pause=button(nav,'Ⅱ','Hold · Space',togglePause)
let roam=button(nav,'Explore','Film / instrument · X',toggle)
let select=document.createElement('select');select.ariaLabel='Movement';acts.forEach((name,i)=>select.add(new Option((i+1)+' · '+name,i)));nav.append(select)
select.onchange=()=>{sound.start();seek(cuts[+select.value]);select.blur()}
button(nav,'↺','Replay · R',()=>seek(0))
button(nav,'⛶','Fullscreen · F',fullscreen)
button(nav,'⋯','Instrument settings · ?',()=>panel.hidden=!panel.hidden)
panel.innerHTML='<label>Score <input id=music type=range min=0 max=100 value=66></label><label>Tissue <input id=fx type=range min=0 max=100 value=80></label><label>Time <input id=rate type=range min=15 max=160 value=100></label>'
for(let k of ['music','fx','rate'])$('#'+k).oninput=e=>{if(k==='rate')o.speed=e.target.value/100;else sound[k]=e.target.value/100}
let save=button(panel,'Remember on this device', 'Keep one gesture in this browser only',()=>remember(m,o,!o.remember))
let toggles=[]
for(let [label,fn,check] of [
 ['Orbit drag',()=>{o.orbit=!o.orbit;free()},()=>o.orbit],
 ['Follow · G',follow,()=>o.follow],['Whole · H',home],['Quiet · Q',silence,()=>m.routes[id].block>sim],['Solo · L',solo,()=>sound.solo>=0],['Unlearned view · B',()=>o.compare=!o.compare,()=>o.compare],['Reset memory',reset],['Still travel',()=>o.stable=!o.stable,()=>o.stable],['Low flash',()=>o.low=!o.low,()=>o.low],['Fine',()=>{quality=Math.min(devicePixelRatio,1.5);o.auto=false},()=>!o.auto&&quality>=1],['Smooth',()=>{quality=.72;o.auto=false},()=>!o.auto&&quality<1],['Adaptive',()=>o.auto=true,()=>o.auto],['Clean · C',clean],['Close',()=>panel.hidden=true]]){
 let el=button(panel,label,label,fn);if(check)toggles.push([el,check])}
panel.insertAdjacentHTML('beforeend','<p>Tap · hold · draw on a strand<br>Shift-drag to orbit · pinch to travel</p>')
function refresh(){
 save.classList.toggle('on',!!o.remember);save.setAttribute('aria-pressed',!!o.remember)
 save.textContent=o.failed?'Storage unavailable':o.remember?m.user?'✓ Remembered here':'✓ Remember next stroke':'Remember on this device'
 mute.textContent=!sound.ctx?'♪ Sound':sound.muted?'Muted':'♫';pause.textContent=o.paused?'▶':'Ⅱ';roam.textContent=o.free?'Film':'Explore'
 if(document.activeElement!==select)select.value=chapter
 for(let [e,check] of toggles)e.classList.toggle('on',!!check())
}
const journey=document.createElement('a')
journey.href='beyond.html';journey.textContent='✦ Beyond'
journey.title='Travel through the ocean gate · Beyond the Observable'
journey.style.cssText='color:#92f5f1;text-decoration:none;padding:9px 12px;background:#164e5c66;border-radius:22px'
nav.append(journey);compass(wake,nav)
setInterval(refresh,250);refresh();wake()
document.onkeydown=e=>{
 if(['INPUT','SELECT','BUTTON'].includes(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey)return
 let k=e.key.toLowerCase();let commands={' ':togglePause,p:togglePause,r:()=>seek(0),x:toggle,f:fullscreen,c:clean,d:()=>diag.hidden=!diag.hidden,h:home,g:follow,q:silence,l:solo,b:()=>o.compare=!o.compare,m:()=>sound.muted=sound.ctx?!sound.muted:false,'?':()=>panel.hidden=!panel.hidden,'[':()=>seek(cuts[Math.max(0,chapter-1)]),']':()=>seek(cuts[Math.min(8,chapter+1)]),end:()=>seek(590),escape:()=>{panel.hidden=true;nav.hidden=false;o.orbit=false},'-':()=>zoom(1.36),'=':()=>zoom(.73)}
 if(k>='1'&&k<='9')seek(cuts[+k-1]);else if(commands[k])commands[k]();else return
 e.preventDefault();sound.start();wake();refresh()}
