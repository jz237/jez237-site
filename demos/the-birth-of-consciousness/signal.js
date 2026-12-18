import {crossing} from './transit.js'
import {compass} from './compass.js'
import {picker,editor} from './revision.js'
import {T,V,clock,time,touch,optics} from './photon.js'
import {Trace,clamp,smooth} from './memory.js'
import {Sound} from './music.js'
import {remember,loadGesture} from './recognition.js'
import {boot,tide,forest} from './genesis.js'
import {city,vault,nova} from './worlds.js'
import {dreams,witness} from './self.js'
const cuts=[0,55,120,190,255,320,395,465,550,620]
const acts=['First bit','The tidal gate','Glass forest','A billion voices','Archive','Collapse','Salvage','The witness','The last signal']
const $=q=>document.querySelector(q),canvas=$('canvas'),nav=$('nav'),panel=$('aside'),diag=$('pre')
if(!canvas.getContext('webgl2')){$('#error').textContent='This film needs WebGL 2. Enable hardware acceleration and reload.';throw Error('WebGL2 unavailable')}
let renderer=new T.WebGLRenderer({canvas}),m=new Trace(),sound=new Sound(),post=optics(renderer,crossing)
let t=0,sim=0,prev=0,quality=1,chapter=0,ui=0,rev=0,frames=[],log=[],id=0,hz=60
const o={paused:false,free:false,speed:1,low:false,stable:matchMedia('(prefers-reduced-motion)').matches,hidden:false,auto:true,mx:0,my:0,pan:0,invite:610,touch:-100}
loadGesture(m,o)
let memories=Array.from({length:6},()=>new T.WebGLRenderTarget(512,288)),worlds=[],construct=[boot,tide,forest,city,vault,nova,()=>dreams(memories),()=>witness(memories),()=>boot(true)]
const cam=new T.PerspectiveCamera(50,1,.01,850),aim=V(),now=()=>performance.now()/1000
let orbit=new T.Spherical(),center=V(),points=new Map(),last=-1,ready=0
function world(i){return worlds[i]??=construct[i]()}
const shots=[.24,.48,.35,.51,.38,.58],pick=picker(canvas,cam)
let visit=null,lag=0,held=false
function windows(){return chapter===6&&t<462.5?worlds[6]?.panels:null}
function enter(i){
 const saved={t,sim,paused:o.paused,free:o.free,orbit:orbit.clone(),center:center.clone(),lag,index:i}
 seek(cuts[i]+shots[i]*(cuts[i+1]-cuts[i]))
 visit=saved;wake();refresh()
}
function leave(){
 if(!visit)return
 const saved=visit
 seek(saved.t,saved.paused)
 lag=saved.lag+sim-saved.sim
 o.free=saved.free;orbit.copy(saved.orbit);center.copy(saved.center)
 wake();refresh()
}
const redraw=editor(events=>{
 m.pending=[];m.install(events,true);m.final=null;m.bridge=-100
 o.invite=sim+Math.max(0,610-t);o.returned=false
 if(o.remember)remember(m,o,true)
},()=>{
 held=o.paused;o.paused=true;panel.hidden=true;points.clear();pick.clear();sketch()
 if(!held)sound.seek(t)
},()=>{o.paused=held;prev=0;wake();refresh()})
function seek(x,pause=false){
 if(!Number.isFinite(x))return
 visit=null;lag=0;pick.clear()
 t=clamp(x,0,620);m.pending=[];o.free=false;o.paused=pause;o.invite=sim+Math.max(0,610-t);sound.seek(t);m.final=null;m.pred=null;m.miss=-100
 m.bridge=-100;m.choice=-1;m.nextOpen=null;m.jolt=-100;m.complete=-100;m.open=m.events.length-1
 if(t===0){m.echoes=0;m.pattern=[]}
 prev=0
}
function render(i,u,aspect,still=false){
 let a=world(i)
 cam.aspect=aspect;cam.fov=50+Math.min(37,Math.max(0,1.42-aspect)*36)
 a.route(u,cam,aim)
 if(o.free&&!still){
 cam.position.setFromSpherical(orbit).add(center);aim.copy(center)
 }else if(o.stable)cam.position.lerp(aim,-.26)
 if(i===8&&m.bridge>=0&&!o.free){
 let k=smooth(1.1,9,sim-m.bridge)
 cam.position.lerp(V(0,18,6),k)
 aim.lerp(V(0,0,0),k)
 }
 cam.near=Math.min(.14,Math.max(.003,cam.position.distanceTo(aim)*.002))
 cam.lookAt(aim);cam.updateProjectionMatrix()
 time.value=u;a.step(u,i===6?sim-lag:sim,m,o,cam);renderer.render(a.scene,cam)
}
// Capture real miniature views, a single plate per frame before the archive opens.
function recall(){
 let before=renderer.getRenderTarget()
 do{
 renderer.setRenderTarget(memories[ready]);render(ready,shots[ready],16/9,true);ready++
 }while(ready<6&&chapter>=6)
 renderer.setRenderTarget(before)
}
function loop(ms){
 let dt=prev?clamp((ms-prev)/1000,0,.17):.016;prev=ms
 let w=Math.round(innerWidth*quality),h=Math.round(innerHeight*quality)
 if(canvas.width!==w||canvas.height!==h)renderer.setSize(w,h,false)
 let old=t,rate=o.free||o.paused||o.hidden||t>=620?0:o.speed,ds=o.paused||o.hidden?0:dt*o.speed
 sim+=ds;t=Math.min(620,t+dt*rate);clock.value=sim
 if(visit&&t>=cuts[visit.index+1]-2.5){leave();old=t}
 chapter=Math.min(8,cuts.findLastIndex(x=>t>=x))
 if(old<610&&t>=610){o.invite=sim;m.open=m.events.length-1;m.choice=-1}
 if(t>=610)m.invitation(sim,o.invite)
 if(old<601&&t>=601)m.final=m.anticipate(sim,5)
 if(m.final&&o.free){m.final.at+=ds;m.final.reply+=ds}
 if(m.final&&sim>=m.final.at)m.final.arrived=true
 m.step(sim,ds,points.size>0)
 if(rev!==m.rev){rev=m.rev;if(m.user&&o.remember)remember(m,o,true);ready=0}
 o.distance=cam.position.distanceTo(aim);o.pan=o.mx
 sound.frame(t,sim,m,o,rate)
 let beat=Math.floor(t*4)
 if(beat!==Math.floor(old*4)&&((chapter===3&&beat%7<3)||(chapter===5&&t<364&&beat%8===0))){
 sound.tone([55,73.42,82.41,110][beat%4],.073,.32*Math.sin(beat),.55,0,true)}
 if(o.returned&&!o.greet&&sound.ctx&&!o.paused){o.greet=true;for(let j of m.accents.slice(0,6))sound.tone(220*2**(Math.round(m.shape[j][1]*7)/12),.039,m.shape[j][0]*.8,.94,2*m.beats[j])}
 if(ready<6&&(chapter>=6||t>377))recall()
 let start=cuts[chapter],end=cuts[chapter+1],u=(t-start)/(end-start)
 if(!worlds[chapter+1]&&chapter<8&&t>end-6)world(chapter+1)
 let x=o.free||chapter===8?0:smooth(end-2.5,end,t)
 if(!windows()&&canvas.style.cursor)pick.clear()
 const gate=!o.free&&chapter===1&&t>109?smooth(109,120,t):0
 post(n=>render(chapter+n,n?0:u,w/h),gate?0:x,o.low,gate,0,o.stable||o.low)
 frames.push(dt)
 if(frames.length>=60){
 hz=frames.length/frames.reduce((a,b)=>a+b);frames=[];log.push([t,hz,w,h,renderer.info.memory.geometries]);if(log.length>900)log.shift()
 if(o.auto&&hz<47)quality=Math.max(.55,quality-.09)
 else if(o.auto&&hz>58)quality=Math.min(1,quality+.035)
 }
 if(!diag.hidden)diag.textContent=JSON.stringify({t,sim,hz,w,h,chapter,user:m.user,beats:m.beats,pred:m.pred,last:m.log.slice(-2),audio:Object.keys(sound.buffers).length},null,1)
 nav.classList.toggle('hide',panel.hidden&&now()-ui>3)
 requestAnimationFrame(loop)
}
window.app={free,seek,m,o,sound,worlds,renderer,cam,log,get t(){return t},get sim(){return sim},set quality(v){quality=v}}
const ink=document.createElement('canvas');ink.style.pointerEvents='none';canvas.after(ink)
function sketch(){
 let ctx=ink.getContext('2d');ink.width=innerWidth;ink.height=innerHeight
 if(!points.size)return
 ctx.strokeStyle='#ffecbb';ctx.lineWidth=2;ctx.shadowBlur=10;ctx.shadowColor='#ff9d20';ctx.beginPath()
 for(let p of m.pending)ctx.lineTo(innerWidth*.5+p.x*innerHeight*.5,(1-p.y)*innerHeight*.5)
 ctx.stroke()
}
function wake(){ui=now();nav.classList.remove('hide')}
function free(){
 if(!o.free){center.copy(aim);orbit.setFromVector3(cam.position.clone().sub(aim));o.free=true}o.paused=false
}
function zoom(z){pick.clear();free();orbit.radius=clamp(orbit.radius*z,.21,145)}
function aimAt(e){o.mx=e.clientX/innerWidth*2-1;o.my=1-e.clientY/innerHeight*2}
function answer(e,down){
 aimAt(e);let {mx:x,my:y}=o;id=clamp(Math.floor(8+8*x),0,15)
 if(!down&&sim-last<.042)return
 last=o.touch=sim;touch.value.set(.5+.5*x,.5+.5*y,sim)
 if(down){
 sound.room?.breath(x,y,.67);m.input(sim)
 if(t>=610&&m.bridge<0&&!o.paused){
 if(m.answer(sim,o.invite)){sound.effect('silk',.42,.45);sound.tone(549,.084,.52,2)}
 else sound.tone(291,.073,.17,.51)
 }}
 if(!o.paused&&t<255&&!m.user){m.record([x*innerWidth/innerHeight,y,0],id,sim,e.pressure||.6,down);sketch()}
 if(down||m.pending.length%3===0)sound.tone(185*2**(id/12+y*.32),.037,x,.69)
}
let dist=()=>{let [a,b]=points.values();return Math.hypot(a[0]-b[0],a[1]-b[1])}
canvas.onpointerdown=e=>{
 wake();sound.start();canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,[e.clientX,e.clientY])
 if(points.size===1&&e.button===0&&!e.shiftKey&&pick.down(e,windows()))return
 if(points.size===1&&!o.free&&!e.shiftKey&&e.button!==2)answer(e,true)
 if(points.size===2){pick.clear();m.pending=[];sketch()}
}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointermove=e=>{
 wake();aimAt(e);if(pick.move(e,windows()))return;let a=points.get(e.pointerId);if(!a)return
 let d=points.size===2?dist():0;points.set(e.pointerId,[e.clientX,e.clientY])
 if(d)zoom(d/Math.max(1,dist()))
 else if(e.shiftKey||e.buttons===2||o.free){free();orbit.theta-=(e.clientX-a[0])*.005;orbit.phi=clamp(orbit.phi-(e.clientY-a[1])*.005,.02,3.12)}
 else answer(e,false)
}
canvas.onpointerup=e=>{
 let i=pick.up(e);points.delete(e.pointerId);sketch()
 if(i!==null&&windows()&&!points.size)enter(i)
}
canvas.onpointercancel=e=>{pick.clear();points.delete(e.pointerId);sketch()}
canvas.onpointerleave=()=>{if(!points.size)pick.clear()}
canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY*.001,-.32,.32)))}
document.onvisibilitychange=()=>{o.hidden=document.hidden;prev=0;if(sound.ctx)document.hidden?sound.ctx.suspend():sound.ctx.resume()}
requestAnimationFrame(loop)
function home(){o.free=false;o.paused=false}
function toggle(){if(o.free)home();else free()}
function clean(){nav.hidden=!nav.hidden;panel.hidden=true;diag.hidden=true}
function togglePause(){o.paused=!o.paused;if(o.paused)sound.seek(t)}
function reset(){remember(m,o,false);o.returned=false;m.reset();o.invite=sim;ready=0}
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
panel.innerHTML='<label>Score <input id=music type=range min=0 max=100 value=66></label><label>Signals <input id=fx type=range min=0 max=100 value=80></label><label>Time <input id=rate type=range min=15 max=160 value=100></label>'
for(let k of ['music','fx','rate'])$('#'+k).oninput=e=>{if(k==='rate')o.speed=e.target.value/100;else sound[k]=e.target.value/100}
let save=button(panel,'Remember on this device', 'Keep one gesture in this browser only',()=>remember(m,o,!o.remember))
button(panel,'Erase & Redraw','Replace drawing · E',redraw.open)
let quick=button(nav,'Erase & Redraw','Replace drawing · E',redraw.open)
let back=button(document.body,'↩ Back to 7','Return to Salvage · Esc',leave)
back.id='return';back.hidden=true
let hint=document.createElement('span');hint.textContent='Tap a window to revisit it';nav.append(hint)
let toggles=[]
for(let [label,fn,check] of [
 ['Reset memory',reset],['Still travel',()=>o.stable=!o.stable,()=>o.stable],['Low flash',()=>o.low=!o.low,()=>o.low],['Fine',()=>{quality=Math.min(devicePixelRatio,1.5);o.auto=false},()=>!o.auto&&quality>=1],['Smooth',()=>{quality=.72;o.auto=false},()=>!o.auto&&quality<1],['Adaptive',()=>o.auto=true,()=>o.auto],['Clean · C',clean],['Close',()=>panel.hidden=true]]){
 let el=button(panel,label,label,fn);if(check)toggles.push([el,check])}
panel.insertAdjacentHTML('beforeend','<p>Draw a line before 4:15 · drag in Explore to orbit<br>Pinch or scroll to travel · X to return<br><a style="color:#ffcf91" href="recognition.html">Original film · Recognition</a></p>')
function refresh(){
 quick.hidden=!m.user&&!m.pending.length
 back.hidden=!visit||nav.hidden||!panel.hidden
 hint.hidden=chapter!==6||!!visit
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
 if(redraw.active||['INPUT','SELECT','BUTTON'].includes(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey)return
 let k=e.key.toLowerCase();let commands={' ':togglePause,p:togglePause,r:()=>seek(0),x:toggle,f:fullscreen,c:clean,d:()=>diag.hidden=!diag.hidden,h:home,e:redraw.open,m:()=>sound.muted=sound.ctx?!sound.muted:false,'?':()=>panel.hidden=!panel.hidden,'[':()=>seek(cuts[Math.max(0,chapter-1)]),']':()=>seek(cuts[Math.min(8,chapter+1)]),end:()=>seek(590),escape:()=>{if(visit&&panel.hidden)leave();panel.hidden=true;nav.hidden=false;o.orbit=false},'-':()=>zoom(1.36),'=':()=>zoom(.73)}
 if(k>='1'&&k<='9')seek(cuts[+k-1]);else if(commands[k])commands[k]();else return
 e.preventDefault();sound.start();wake();refresh()}
