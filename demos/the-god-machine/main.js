import {chapterMenu} from './chapters.js?v=701'
import {observatory} from './observatory.js?v=70'
import {eddies} from './drift.js?v=70'
import {pressure} from './fault.js?v=70'
import {recognise} from './echo.js?v=70'
import {chasing} from './chasing.js?v=70'
import {flight} from './flight.js?v=70'
import {memory,witnesses} from './witnesses.js?v=70'
import {oilTime,keyShadow} from './temper.js?v=70'
import * as T from './vendor/three.module.js'
import {studio,rand,group,tau,PI} from './forge.js?v=70'
import {build,ease} from './machine.js?v=70'
const canvas=document.querySelector('canvas'),gl=canvas.getContext('webgl2',{antialias:true,alpha:false})
if(!gl){document.body.innerHTML='<main><img style="width:100%" src="../assets/the-god-machine.jpg">WebGL 2 is unavailable. Enable hardware acceleration and reopen in a current browser.</main>';throw Error('WebGL2 unavailable')}
let renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true})
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.03
const scene=new T.Scene,camera=new T.PerspectiveCamera(39,1,.05,250),V=T.Vector3
scene.background=new T.Color(0x020309)
studio(renderer,scene)
function key(col,p,x,y,z){let o=new T.DirectionalLight(col,p);scene.add(o);o.position.set(x,y,z);return o}
const raking=key(0xffe4bb,2.64,-10,12,12),sunShadow=keyShadow(raking,8.7)
key(0x94cfff,2.72,5,2,-3);key(0xb4daff,.47,3,-1,2)
function light(c,i,d,x,y,z){let o=new T.PointLight(c,i,d);scene.add(o);o.position.set(x,y,z);return o}
let heart=light(0xff8524,3,5,0,0,1.1)
let rimLight=light(0x9cd8ff,63,15,3,5,2); light(0xff9b42,32,11,-5,-3,1.6);let machine=build(scene),chase=chasing(scene)
import {keepers} from './keepers.js?v=70'
const crew=keepers(scene),eyes=witnesses(scene)
let notice=0,unseal=false,watched=-1

function flare(){
 let c=document.createElement('canvas');c.width=c.height=256;let ctx=c.getContext('2d'),g=ctx.createRadialGradient(128,128,0,128,128,128)
 for(let [x,a] of [[0,1],[.05,.74],[.13,.34],[.32,.1],[.65,.027],[1,0]])g.addColorStop(x,'rgba(255,255,255,'+a+')')
 ctx.fillStyle=g;ctx.fillRect(0,0,256,256);return new T.CanvasTexture(c)
}
let glow=flare()
function shine(parent,col,size,x,y,z){
 let o=new T.Sprite(new T.SpriteMaterial({color:col,map:glow,blending:T.AdditiveBlending,depthWrite:false,transparent:true,toneMapped:false}))
 parent.add(o);o.position.set(x,y,z);o.scale.setScalar(size);return o
}
let halo=shine(scene,0xff9b32,3,0,0,.86),star=shine(scene,0xffead0,.68,0,0,.89)
let points=[]
for(let i=0;i<4600;i++){let p=new V(rand()-.5,rand()-.5,rand()-.5).normalize().multiplyScalar(120);points.push(p)}
scene.add(new T.Points(new T.BufferGeometry().setFromPoints(points),new T.PointsMaterial({color:0xb5c8ec,size:.193})))
let sun=shine(scene,0x7bbaff,40,2,13,-27);shine(scene,0xd7ebff,3,2,13,-27);shine(scene,0xffffff,.65,2,13,-27)
import {universe} from './cosmos.js?v=70'
import {optics} from './lens.js?v=70'
import * as audio from './music.js?v=70'
import {cinema,starts,actAt} from './cinema.js?v=70'
const planets=[],cosmos=universe(scene,machine.sets,shine,planets),post=optics(renderer)
// Preserve the closed mechanism as the last act's morph target, regardless of the route taken.
const workshop={t:{value:0},height:{value:720}},carry=eddies(scene,workshop)
const blueprint=machine.sets.map(batch=>{
 const instance=batch.instanceMatrix.clone()
 return {geometry:batch.geometry,count:batch.count,getMatrixAt:(i,m)=>m.fromArray(instance.array,i*16)}
})
import {reel,setTime,pageStep,outside} from './director.js?v=70'
import {interludes} from './interludes.js?v=70'
const film=cinema(renderer,scene,post,blueprint),extra=interludes(renderer,scene,post,blueprint)
let frozen=false,entered=-1,graphicsLost=false
function freeze(v){frozen=v;audio.hold(v);glyph(7,v?1:7);buttons[7].setAttribute('aria-pressed',String(v))}
function jump(at){
 document.body.classList.remove("done")
 flight.toggle(false,true)
 if(at<=0){reset(true);return}
 audio.clearShots();freeze(false);manual=false;blend=0;t=setTime(at+.03);film.reset();extra.reset();entered=-1
}
renderer.info.autoReset=false
let pulse=light(0xffbf68,0,4,0,0,1),birth=light(0x8fcaff,0,13,0,0,-1)
// A moving caustic under the crystal conduit; a decaying pulse rather than a rigid tracer.
const stream=new T.Group();scene.add(stream)
for(let j=0;j<6;j++)for(let side of [-1,1]){
 let a=j*PI/3,beam=new T.Mesh(new T.BoxGeometry(1,.049,.046),new T.MeshBasicMaterial({color:0xffcb78,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 beam.rotation.z=a;beam.userData={side,a};stream.add(beam)
}
let sparks=[]
for(let i=0;i<6;i++){
 let a=i*PI/3
 for(let s of [-1,1])sparks.push(shine(scene,0xffdb87,1.3,0,0,.39))
}
// Light shafts: integrate filaments along a finite, noise-modulated cone.
let shaft=new T.Mesh(new T.ConeGeometry(2.75,7,64,1,true).rotateX(-PI/2).translate(0,0,3.5),
 new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,
 uniforms:{power:{value:0}},vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 v;uniform float power;void main(){float a=v.x*6.283185;float k=.32+.18*sin(57.*a)+.1*sin(123.*a)+.19*cos(19.*a);gl_FragColor=vec4(vec3(.49,.71,1.)*k*power*v.y*v.y,1.);}`}))
scene.add(shaft)
import {gpuOptics} from './ultra.js?v=70'
let quality=1,base=1,ultra=null,pending=0
function opticsName(){return ultra?'WebGPU + GL2':post.ultra?'Extreme GL2':'GL2'}
async function cycle(){
 let n=++pending;post.ultra=!post.ultra
 ultra?.close();ultra=null;post.clearLight();quality=1;slow=wall=penalty=0;boostAge=100
 post.quality(post.ultra)
 sunShadow.map?.dispose();sunShadow.map=null
 sunShadow.mapSize.setScalar(post.ultra?3072:1536)
 resize()
 function label(){
 glyph(9,9)
 buttons[9].setAttribute('aria-pressed',String(post.ultra))
 buttons[9].title='Extreme optics · U · '+opticsName()
 }
 label()
 if(!post.ultra)return
 try{
 let proc=await gpuOptics(canvas,post,()=>{if(n===pending){ultra=null;post.clearLight();label()}})
 if(n!==pending){proc?.close();return}
 ultra=proc;label()
 }catch(e){console.warn('WebGPU unavailable, keeping Extreme WebGL2',e.message)}
}
function resize(){
 if(renderer.xr.isPresenting)return
 camera.aspect=innerWidth/innerHeight;base=Math.max(1,1.28/camera.aspect)
 renderer.setPixelRatio(Math.min(post.ultra?2:1.55,devicePixelRatio*(post.ultra?1.18:1),Math.sqrt((post.ultra?6400000:2600000)/innerWidth/innerHeight))*quality+1e-10)
 renderer.setSize(innerWidth,innerHeight);camera.updateProjectionMatrix()
}
resize();window.onresize=resize
const nav=document.querySelector('nav'),diag=document.querySelector('pre'),buttons=[...nav.querySelectorAll('button:not(#chapters)')]
let gaze=new V(),tickPhase=0,t=-1,clock=0,hover=0,hot=false,tour=true,follow=null,manual=false,paused=false
let aim=new V(),eye=new V(),dist=22,goal=22,yaw=0,pitch=0,roll=0,local=new V(),from,blend=0
let sleep,held=new Map(),drag=0,space=0
function wakeUI(){
 nav.classList.remove('sleep');clearTimeout(sleep);if(chapters.visible)return
 sleep=setTimeout(()=>{nav.classList.add('sleep');if(nav.contains(document.activeElement)&&!document.activeElement.matches(':focus-visible'))document.activeElement.blur()},2650)
}
let ray=new T.Raycaster(),mouse=new T.Vector2()
function point(e){mouse.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2)}
function overHeart(){
 let v=new V(0,0,.65).project(camera)
 return t<0&&v.z>-1&&v.z<1&&Math.hypot((v.x-mouse.x)*camera.aspect,v.y-mouse.y)<Math.max(.08,2/camera.position.length())
}
function release(){
 eyes.mark(-1)
 unseal=false
 if(!manual){
 let d=eye.clone().sub(aim);goal=dist=d.length();yaw=Math.atan2(d.x,d.z);pitch=Math.asin(d.y/dist)
 }
 manual=true;follow=null;blend=0;tour=false
}
function reset(play){
 document.body.classList.remove("done")
 flight.toggle(false,true)
 eyes.mark(-1);if(!play){eyes.reset();reel.reset()}
 extra.reset()
 unseal=false;notice=0
 audio.clearShots();freeze(false);film.dispose();entered=-1
 if(t>=40){eye.set(10*base,-5*base,19.6*base);aim.set(0,0,0);roll=-.21}
 from=[eye.clone(),aim.clone(),roll];blend=play?0:1;t=setTime(play?0:-1);manual=false;tour=play;follow=null;hot=false
}
function action(i){
 if(graphicsLost)return
 if(headset.active&&i!==4)return
 audio.enable()
 if(i===10)flight.toggle()
 if(i===9)cycle()
 if(i===0)reset(false)
 if(i===1&&frozen)freeze(false);else if(i===1||i===3)reset(true)
 if(i===2){flight.toggle(false);if(reel.piece)extra.reset();else if(t>=46)film.reset();else release()}
 if(i===6)jump(pageStep(-1))
 if(i===7)freeze(!frozen)
 if(i===8)jump(pageStep(1))
 if(i===4){
  audio.mute();glyph(4,audio.muted?11:4)
  buttons[4].setAttribute('aria-label',audio.muted?'Restore sound · M':'Mute sound · M')
 }
 if(i===5){
  const doc=document.documentElement
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
  else if(doc.requestFullscreen)doc.requestFullscreen().catch(()=>{})
  else if(document.webkitFullscreenElement)document.webkitExitFullscreen?.()
  else doc.webkitRequestFullscreen?.()
 }
}
// Small stroked controls avoid platform-specific missing glyphs.
const icons=[
 'M3 11L12 3L21 11 M6 9V21H10V15H14V21H18V9',
 'M6 4V20L20 12Z',
 'M12 3A9 9 0 1 0 12 21A9 9 0 1 0 12 3M2 12Q12 4 22 12Q12 20 2 12M17 3L20 3L20 6',
 'M5 5V10H10M5 10A8 8 0 1 1 7 18',
 'M10 17A3 2.4 0 1 1 4 17A3 2.4 0 1 1 10 17V6L20 4V15A3 2.4 0 1 1 14 15A3 2.4 0 1 1 20 15M10 10L20 8',
 'M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15',
 'M15 5L8 12L15 19',
 'M9 5V19M15 5V19',
 'M9 5L16 12L9 19',
 'M2 9L7 4H17L22 9L12 21ZM2 9H22M8 9L12 21L16 9L12 4L8 9',
 'M12 2L21 21L12 17L3 21ZM12 17V10',
 'M4 4L20 20M9 14V18A3 2.4 0 1 1 3 18A3 2.4 0 1 1 9 18M10 6L19 4V12']
function glyph(i,k){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path')
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true')
 path.setAttribute('d',icons[k]);svg.append(path);buttons[i].replaceChildren(svg)
}
buttons.forEach((b,i)=>{glyph(i,i);b.onclick=e=>{action(i);wakeUI();if(e.detail)b.blur()};b.setAttribute('aria-label',b.title)})
if(!document.documentElement.requestFullscreen&&!document.documentElement.webkitRequestFullscreen)buttons[5].hidden=true
const chapters=chapterMenu({
 onOpen(){held.clear();audio.hold(true);wakeUI()},
 onClose(){last=performance.now();audio.hold(frozen||graphicsLost);wakeUI()},
 seek(at){audio.enable();jump(at)}
})
document.getElementById('access').onclick=wakeUI
nav.addEventListener('focusin',wakeUI)
nav.addEventListener('pointermove',wakeUI)
nav.addEventListener('focusout',wakeUI)
nav.addEventListener('pointerleave',wakeUI)
if(location.search==='?capture')document.body.classList.add('clean')
onkeydown=e=>{
 if(graphicsLost)return
 if(e.ctrlKey||e.altKey||e.metaKey)return
 if(chapters.visible){
  if(e.key.toLowerCase()==='k'||e.key==='Escape'){e.preventDefault();if(!e.repeat)chapters.close()}
  return
 }
 if(e.key.toLowerCase()==='k'&&!headset.active){e.preventDefault();if(!e.repeat)chapters.open();return}
 if(e.key.toLowerCase()==='j'&&!e.repeat){e.preventDefault();headset.enter();return}
 if(headset.active){if(e.key==='Escape')headset.close();if(e.key==='m'&&!e.repeat)action(4);return}
 if(e.key.toLowerCase()==='c'||e.key==='Escape')wakeUI()
 if(flight.key(e)){e.preventDefault();if(e.key.toLowerCase()==='v'){audio.enable();wakeUI()}return}
 if(e.repeat)return
 if(e.key==='End'){e.preventDefault();audio.enable();jump(outside(550));wakeUI();return}
 if(e.key==='d'||e.key==='D')diag.hidden=!diag.hidden
 let i=['h',' ','x','r','m','f','[','p',']','u'].indexOf(e.key.toLowerCase())
 if(i>=0&&e.target.tagName!=='BUTTON'){e.preventDefault();action(i);wakeUI()}
}
function pick(){
 ray.setFromCamera(mouse,camera)
 if(t>35){
 let nearest=ray.intersectObjects(planets,false)[0]
 if(nearest){
 release();follow=nearest.object.parent;local.set(0,0,0)
 goal=follow.scale.x*(nearest.object.userData.giant?8:5.4)*base
 return
 }}
 if(eye.z<-3&&aim.z<-5){if(t>35&&manual){from=[eye.clone(),aim.clone(),roll];blend=1;manual=false;follow=null}return}
 if(t<0){
  for(let s of eyes.sets)s.boundingSphere=null
  let h=ray.intersectObjects(eyes.sets,false)[0]
  if(h){
   let part=h.object.userData.parts[h.instanceId]
   while(part&&part.userData.eye==null)part=part.parent
   if(part){
    release();eyes.mark(part.userData.eye)
    follow=part;local.set(0,0,.16);goal=1.25
    return
   }
  }
 }
 if(t<13){
 for(let s of crew.sets)s.boundingSphere=null
 let h=ray.intersectObjects(crew.sets,false)[0]
 if(h){
 let q=h.object.userData.parts[h.instanceId]
 while(q&&q!==crew.cage&&!q.userData.keeper)q=q.parent
 if(q){
 release();follow=q;unseal=q===crew.cage;local.set(0,0,unseal?.31:0);goal=unseal?1.31:.68
 audio.inspect(unseal);return
 }
 }}
 for(let s of machine.sets)s.boundingSphere=null
 let hit=ray.intersectObjects(machine.sets,false)[0]
 if(!hit)return
 let part=hit.object.userData.parts[hit.instanceId]
 release();follow=part.parent;local.copy(hit.point);follow.worldToLocal(local)
 goal=Math.min(1.85,Math.max(.15,dist*.48))
}
function span(){let [a,b]=held.values();return a.distanceTo(b)}
function zoom(f){
 if(flight.active){flight.push(f);return}
 if(reel.piece){extra.zoom(f);return}
 if(t>=46){film.zoom(f);return}
 if(!manual)release()
 goal=T.MathUtils.clamp(goal*f,follow?.userData.planet?follow.scale.x*2.92:.072,65)
}
canvas.onpointerdown=e=>{
 audio.enable();point(e);notice=1;wakeUI();canvas.setPointerCapture(e.pointerId)
 held.set(e.pointerId,new T.Vector2(e.clientX,e.clientY));drag=0
 if(held.size===2){space=span();drag=10}
 hot=overHeart()
}
canvas.onpointermove=e=>{
 point(e);notice=1;wakeUI()
 hot=overHeart();canvas.style.cursor=hot?'pointer':held.size?'grabbing':'grab'
 let l=held.get(e.pointerId);if(!l)return
 let dx=e.clientX-l.x,dy=e.clientY-l.y;l.set(e.clientX,e.clientY);drag+=Math.hypot(dx,dy)
 if(held.size>1){let n=span();if(n>1&&space>1)zoom(space/n);space=n;return}
 if(drag>4){if(flight.active){flight.look(dx,dy);return}if(reel.piece){extra.drag(dx,dy);return}if(t>=46){film.drag(dx,dy);return}if(!manual)release();yaw-=dx*.005;pitch=T.MathUtils.clamp(pitch+dy*.005,-1.54,1.54)}
}
canvas.onpointercancel=e=>held.delete(e.pointerId)
canvas.onpointerup=e=>{
 held.delete(e.pointerId)
 if(drag<5&&!held.size){point(e);if(t>reel.finalBeat+.1){action(1);return}if(recognise(post.look,mouse)){audio.find(1);return}
 if(flight.active)return;if(reel.piece||t>=46)return;if(overHeart()||(t>35&&Math.hypot(mouse.x*camera.aspect,mouse.y)<.19&&!manual))action(1);else pick()}
}
canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(T.MathUtils.clamp(e.deltaY*(e.deltaMode?14:1)*.0015,-.5,.5)))}
function shot(s){
 let wide=base
 const frames=[
 [0,.38,-1.83,.79+.97*wide,.095,-1.36,.795,-.1],
 [1.35,.23,-1.65,.79+1.06*wide,.09,-1.34,.794,-.08],
 [1.89,.27,-1.53,.79+1.54*wide,.05,-1.17,.73,-.06],
 [3,2,-1.3,8*wide,.1,0,.3,-.07],
 [4.6,2.21,-1.14,2.71,2.49,-.26,.27,.05],
 [5.28,2.98,-.86,1.19,3.16,-.43,.5,.06],
 [5.86,3.78,-.85,1.13,3.9,-.43,.52,.04],
 [6.46,4.75,-.91,1.81,4.78,-.29,.71,.02],
 [7.55,5.24,-1.6,3.3,5.46,.12,.19,.14],
 [10,7,-5.4,16*wide,1,0,0,.25],
 [12.85,5,-3,22*wide,0,0,0,.21],
 [16,-2.1,1.2,10*wide,0,0,0,.1],
 [19.4,.12,.18,2.45,0,0,-3,.02],
 [22,-.3,-.22,-4,0,0,-14,0],
 [25,.51,.38,-9,0,0,-14.12,-.11],
 [29.9,.03,-.06,-12.79,0,0,-14.12,-.05],
 [31.9,0,0,-13.15,0,0,-14.12,0],
 [33.45,.13,.08,-12.79,0,0,-14.12,.02],
 [36.4,.43,.24,-12.38,0,0,-14.12,.11],
 [41,-.18,-.14,-14.12+1.85*wide,0,0,-14.12,.07],
 [46,-.35,-.23,-14.12+1.72*wide,0,0,-14.12,0]]
 if(t<0){eye.set(10*wide,-5*wide,19.6*wide);aim.set(0,0,0);roll=-.21;return}
 let j=1;while(j<frames.length-1&&frames[j][0]<s)j++
 let a=frames[Math.max(0,j-2)],b=frames[j-1],c=frames[j],d=frames[Math.min(frames.length-1,j+1)]
 let f=Math.min(1,(s-b[0])/(c[0]-b[0])),k=f*f*(3-2*f)
 let q=b.map((x,i)=>x+(c[i]-x)*k+.35*f*(1-f)*((c[i]-a[i])*(1-f)-(d[i]-b[i])*f))
 eye.fromArray(q,1);if(s>25&&s<41)eye.z+=.66*(wide-1)*ease((s-25)/4)*(1-ease((s-36)/5));aim.fromArray(q,4);roll=q[7]
}
function render(dt){
 if(location.search!=='?capture')document.body.classList.toggle('clean',t>reel.finalBeat-7)
 oilTime.value=t<0?clock:reel.seconds;post.clock=reel.seconds;post.settle=1;chase(post.ultra,t,clock)
 notice*=Math.exp(-dt*.34)
 gaze.lerp(new V(mouse.x,mouse.y,notice),1-Math.exp(-dt*4.1))

 post.look=null
 const detail=extra.frame(gaze,dt)
 if(detail&&reel.weight>=1){
  audio.position(detail.camera,reel.piece.act,t)
  audio.score(t,0,detail.focus)
  return
 }
 if(t>=46){
 let act=actAt(t)
 if(entered!==act){entered=act;slow=0}
 film.draw(t,quality,tickPhase,gaze,null,dt);audio.score(t,0,t>550?1+16*(1-ease((t-552)/4))+15*ease((t-560)/10):18)
 return
 }
 let f=1-Math.exp(-dt*6)
 hover+=((hot?1:0)-hover)*f
 const lost=pressure(t).delay
 workshop.t.value=t<0?clock:t-lost;workshop.height.value=canvas.height;carry(t-lost)
 machine.drive(clock,t-lost,hover,tickPhase-lost,gaze)
 crew.drive(t,clock,unseal||manual&&aim.distanceTo(crew.cage.position)<.59&&dist<2,gaze,dt)
 if(manual){
 if(follow)aim.lerp(follow.localToWorld(local.clone()),follow.userData.planet?1-Math.exp(-dt*21):Math.max(f,1-ease((dist-.08)/.72)))
 dist+=(goal-dist)*f
 eye.setFromSphericalCoords(dist,PI/2-pitch,yaw).add(aim)
 }else{
 shot(Math.max(0,t))
 if(blend>0){blend=Math.max(0,blend-dt*.71);let b=ease(blend);eye.lerp(from[0],b);aim.lerp(from[1],b);roll+=(from[2]-roll)*b}
 }
 camera.position.copy(eye);camera.lookAt(aim);camera.rotateZ(roll)

 let focus=eye.distanceTo(aim);camera.near=Math.max(.001,Math.min(.075,focus*.017));camera.updateProjectionMatrix();camera.updateMatrixWorld()
 if(reel.weight<=.5)flight.pose(camera,-1,dt)
 eyes.sense(camera.position,t,gaze,dt,manual||flight.active,i=>audio.find(i))
 if(flight.detached)focus=1.3
 for(let part of machine.sets)part.visible=camera.position.z>-9||manual||flight.detached
 let travel=(t-3.55)/4,flash=Math.sin(PI*Math.max(0,Math.min(1,travel)))**.45
 let reveal=ease((t-13)/2.4),h=(1-ease((t-12.7)/.5))*(1+hover*.59+.09*Math.sin(clock*4))
 heart.intensity=2.15*h+flash*4;star.material.opacity=h;halo.material.opacity=h*.83
 for(let b of stream.children){
 let {side,a}=b.userData,l=Math.max(0,Math.min(1.56,travel*4.6-.63)),r=1.38+4.6*travel-l/2
 b.position.set(r*Math.cos(a)-side*.43*Math.sin(a),r*Math.sin(a)+side*.43*Math.cos(a),.33)
 b.scale.x=l;b.material.opacity=flash*.5;b.visible=travel>.14&&travel<1
 }
 raking.position.x=-10+2.2*Math.sin(clock*.23+Math.max(0,t)*.12);rimLight.position.x=3+.88*Math.sin(clock*.39)
 sparks.forEach((s,i)=>{
 let a=Math.floor(i/2)*PI/3,r=1.38+4.6*travel,b=i%2?.43:-.43
 s.position.set(r*Math.cos(a)-b*Math.sin(a),r*Math.sin(a)+b*Math.cos(a),.42)
 s.material.opacity=flash*1.4;s.visible=flash>0
 })
 pulse.position.copy(sparks[1].position);pulse.position.z=.79;pulse.intensity=flash*2.8
 birth.intensity=reveal*(69+15*Math.sin(t));birth.position.z=-.71
 shaft.visible=reveal>0;shaft.material.uniforms.power.value=reveal*.18*(1-ease((t-15)/2.9));shaft.rotation.z=t*.032
 cosmos(t,canvas.height,manual&&dist<1.27)
 renderer.info.reset()
 if(t>=37&&t<41.5)film.prime(0)
 if(t>41.5)film.draw(t,quality,tickPhase,gaze,{scene,camera,focus});else if(quality>=.7||post.ultra||post.splice)post(scene,camera,focus,manual?.46:t>17?.08:focus<6?.72:.26)
 else {post.look={scene,camera,focus};renderer.render(scene,camera)}
 audio.position(camera,-1,t,flash>.1?pulse.position:null)
 audio.score(t,T.MathUtils.clamp(pulse.position.clone().project(camera).x,-1,1),camera.position.distanceTo(new V(0,-1.4,.79)))
}
document.addEventListener("visibilitychange",()=>{last=performance.now()})
let last=performance.now(),frames=0,dtSum=0,fps=0,slow=0,wall=0,boostAge=100,penalty=0
function pace(fps){
 // Recover quickly after transient load, but back off if the last attempt
 // at a sharper picture immediately pushed frame rate below budget again.
 boostAge++
 if(fps<46)slow++;else slow=0
 if(slow>=2&&quality>.56){
  penalty=boostAge<=6?Math.min(28,penalty+8):0
  quality=Math.max(11,Math.round(quality*20)-3)/20;resize();slow=wall=0
 }
 if(fps>57&&quality<.99){
  const steady=quality<.63?3:quality<.78?5:8
  if(++wall>=steady+penalty){quality=Math.min(20,Math.round(quality*20)+3)/20;resize();wall=boostAge=0}
 }else wall=0
}
const headset=observatory(renderer,()=>reel.seconds>=reel.end?null:post.look,()=>{
 const state=frozen;freeze(true);held.clear();return state
},wasFrozen=>{last=performance.now();resize();freeze(wasFrozen);if(graphicsLost)audio.hold(true);wakeUI()})
// The renderer renews its GL objects, not the *contents* of targets such
// as the city in the droplets or the environment baked from the studio.
const lost=document.getElementById('lost')
let recoveryHint=0
canvas.addEventListener('webglcontextlost',event=>{
 event.preventDefault()
 if(graphicsLost)return
 graphicsLost=true;chapters.close();audio.hold(true)
 held.clear();headset.close()
 lost.textContent='Restoring the picture…';lost.hidden=false
 recoveryHint=setTimeout(()=>lost.textContent='Graphics are still unavailable. Try reloading this page.',8000)
 film.dispose(true);extra.dispose(true)
 sunShadow.map?.dispose();sunShadow.map=null
 post.clearLight();post.look=null;post.splice=null
})
canvas.addEventListener('webglcontextrestored',()=>{
 if(!graphicsLost)return
 renderer.info.autoReset=false
 studio(renderer,scene);resize()
 // Do the cold upload and all city views before moving either clock.
 render(0)
 last=performance.now();graphicsLost=false
 clearTimeout(recoveryHint);lost.hidden=true
 audio.hold(frozen)
})
function tick(now,vr){
 if(graphicsLost){last=now;return}
 if(chapters.visible||headset.draw(now,vr)||paused||document.hidden){last=now;return}
 let elapsed=Math.max(0,Math.min(.5,(now-last)/1000)),dt=Math.min(.1,elapsed);last=now
 let beat=audio.seconds()
 tickPhase=beat??(t>=46?t:clock)
 if(reel.seconds>=reel.duration&&!frozen){if(!document.body.classList.contains("done")){flight.toggle(false,true);document.body.classList.add("done");wakeUI()}return}
 if(t>=0&&!frozen)t=setTime(Math.min(reel.duration,reel.seconds+elapsed))
 if(!frozen)clock+=dt*(t<0?1:(1-reel.weight)*(1-ease((t-.1)/2.6)))
 render(dt)
 ultra?.present()
 frames++;dtSum+=elapsed
 if(dtSum>1){
 fps=frames/dtSum;frames=dtSum=0
 pace(fps)
 if(!diag.hidden)diag.textContent='The Missing Second 7.0 · '+opticsName()+' · '+(reel.piece?.name??(t<46?'Prologue':'Act '+(actAt(t)+1)))+'\n'+fps.toFixed(1)+' fps   '+canvas.width+' × '+canvas.height+'\n'+renderer.info.render.calls+' draws   '+renderer.info.render.triangles+' triangles\n'+Math.round(audio.peak*100)+'% audio peak   '+reel.seconds.toFixed(1)+' s'
 }}
if(location.search==='?capture')window.view=s=>{paused=true;manual=false;blend=0;t=setTime(s===-50?-1:s);clock=s===-50?50:Math.min(t,1.4);tickPhase=s-.12;if(s===-50){manual=true;aim.set(3.95,0,.19);goal=dist=1.63;yaw=.08;pitch=-.42;roll=.12}
 nav.classList.add('sleep');render(.016);ultra?.present();return [renderer.info.render,canvas.width]}
renderer.setAnimationLoop(tick)

import {survey} from './regolith.js?v=70'
survey()

import {cast} from './relief.js?v=70'
cast()
