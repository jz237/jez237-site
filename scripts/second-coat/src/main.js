import {scene,cam,U,setupTextures,update} from './stage.js'
import {renderer,pavement} from './renderer.js'
import {block} from './block.js'
import {mural,mark} from './art.js'
import {shop} from './shop.js'
import {edgeView} from './apply.js'
import {transit} from './transit.js'
import {port} from './port.js'
import {changes} from './changes.js'
import {dress} from './skin.js'
import {actor,hold,ensemble} from './anatomy.js'
import {cast} from './cast.js'
import {direction,shot,point} from './scoreboard.js'
import {T,clamp,s,mix,frac,V} from './stage.js'
import {press} from './press.js'
import {history,locations,places,movements,clock,chapter,roman} from './scoreboard.js'
import {layout,panel,info,icon,$,progress} from './interface.js'
import {AudioStreet} from './audio.js'
import {travel,look,safe,clearLane,focal,fov,pick} from './explore.js'
const stage=$('stage'),sound=new AudioStreet(),keys=new Set(),touches=new Map()
const st={page:'home',mode:'normal',popup:'',t:0,time:0,year:2126,b:1926,seam:.5,lock:false,quiet:false,paused:false,focus:-1,layer:1,power:2,raking:1,door:.04,choice:null,sun:.12,wet:1,high:!matchMedia('(pointer:coarse)').matches,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,height:0,sound,debug:false,clean:false,focal:28,ride:0}
let engine,last=performance.now(),active=last,toastId,pinch=0,dirty=true,homeTime=0,priorMode,lastHist,returnPoint,frameTimes=[],still=false,interactYear=0,restored=false
const body=document.body
let firstTap
function enableSound(byButton){
 if(sound.ready)return
 if(!byButton&&!sound.master){sound.master=true;decorate()}
 sound.start();sync()
}
function alertUser(msg,ms=2800){
 clearTimeout(toastId);$('toast').innerText=msg;$('toast').classList.add('show');toastId=setTimeout(()=>$('toast').classList.remove('show'),ms)
}
function wake(){
 active=performance.now();body.classList.remove('idle')
}
function decorate(){
 wake()
 body.dataset.page=st.page;body.dataset.mode=st.mode;body.classList.toggle('locked',st.lock)
 $('sound').innerHTML=icon(sound.master?'sound':'mute')
 $('sound').title=sound.master?'Mute':'Enable sound'
 $('sound').setAttribute('aria-label',$('sound').title)
 $('jog').hidden=st.page!=='film'||!st.paused
 if($('jog').hidden)$('inspectEdge').hidden=true
 $('pause').innerHTML=icon(st.paused?'play':'pause')
 $('pause').title=st.paused?'Play':'Pause';$('pause').setAttribute('aria-label',$('pause').title)
 $('lock').innerHTML=icon(st.lock?'lock':'unlock')
 $('lock').title=st.lock?'Unlock camera':'Lock camera';$('lock').setAttribute('aria-label',$('lock').title)
 $('lock').classList.toggle('on',st.lock)
 for(let k of ['compare','loupe','ride'])$(k).classList.toggle('on',st.mode===k)
 $('ride').querySelector('span').innerText=st.mode==='ride'?'Alight':'Ride'
 $('resume').querySelector('span').innerText=st.t>0&&st.t<650?'Resume':'Film'
 $('full').innerHTML=icon(document.fullscreenElement?'exit':'enter')
 $('year').value=Math.round(st.year);$('yearB').value=Math.round(st.b)
 progress($('time'),st.year)
 $('seam').style.left=st.seam*100+'%';$('seam').setAttribute('aria-valuenow',Math.round(st.seam*100))
 $('choice').classList.toggle('show',st.page==='film'&&st.t>595&&st.t<610&&!st.choice)
 info(st);if($('raking'))progress($('raking'),st.raking)
 dirty=true
}
function audible(){return !document.hidden&&!st.popup&&!st.quiet&&!(st.page==='film'&&st.paused)}
function sync(){sound.sync(audible());last=performance.now();dirty=true}
function drawer(id=''){
 st.popup=id;keys.clear();body.classList.toggle('drawer',!!id);$('drawer').setAttribute('aria-hidden',String(!id))
 $('drawer').inert=!id;stage.inert=$('seam').inert=$('choice').inert=$('chrome').inert=!!id
 if(id){panel(id,st);for(let a of $('drawer').querySelectorAll('input[type=range]'))progress(a,a.value);$('close').focus({preventScroll:true})}
 else {stage.focus({preventScroll:true});$('drawerBody').innerHTML=''}
 sync();wake()
}
function go(view){
 st.evac=null;st.detail=null
 point(view);st.focal=focal(view[2]);st.height=cam.position.y>11.8?cam.position.y:0
 dirty=true
}
function mode(name){
 $('toast').classList.remove('show')
 if(st.mode==='ride'||st.mode==='loupe'){
  if(st.mode==='ride')go([[clamp(cam.position.x,-51,51),1.76,5.93],[clamp(cam.position.x,-51,51),2,-8],53])
  else if(returnPoint){cam.position.copy(returnPoint[0]);cam.quaternion.copy(returnPoint[1]);cam.fov=returnPoint[2];cam.updateProjectionMatrix();st.focal=returnPoint[3];st.height=returnPoint[4]}
  st.lock=!!priorMode
 }
 st.mode=name;st.focus=-1;touches.clear();st.evac=null
 if(name==='ride'||name==='loupe'){
  priorMode=st.lock
  returnPoint=[cam.position.clone(),cam.quaternion.clone(),cam.fov,st.focal,st.height]
  st.lock=false
 }
 if(name==='ride'){
  st.ride=0;st.boardAt=-48;st.boardZ=1.261;st.boardHeight=2.048;go([[-47.427,2.043,1.221],[-46.86,2.624,-7.66],60])
  alertUser('On board  ·  Drag to look around')
 }
 if(name==='loupe'){
  cam.updateMatrixWorld()
  let target=V(1.02,6.59,-7.989).project(cam)
  if(cam.position.z< -7.7||target.z>1||target.z<0||Math.abs(target.x)>.61||Math.abs(target.y)>.65){
   go(locations.wall.slice(1));cam.updateMatrixWorld();target=V(1.02,6.59,-7.989).project(cam)
  }
  U.mouse.value.set(.5+target.x*.5,.5+target.y*.5);st.layer=1
  alertUser('Move the lens across the wall')
 }
 if(name==='compare'){
  st.detail=null
  if(Math.abs(st.year-st.b)<.001)st.b=st.year>2025?1926:2126
  st.seam=.5;clearLane(st,Math.min(st.year,st.b))
 }
 decorate()
}
// When exploring a performance keep the hands and their load at the same instant.
const heldScenes=[[0,132],[174,280],[280,355],[364,422.4],[425,461],[580,635]]
const heldScene=t=>heldScenes.find(([start,end])=>t>=start&&t<end)
const rate=30,frames=650*rate,frameAt=t=>clamp(Math.floor(t*rate+1e-6),0,frames-1)
const timecode=t=>clock(frameAt(t)/rate)+':'+String(frameAt(t)%rate).padStart(2,'0')
function nudge(delta){
 const locked=st.page==='walk'&&st.mode==='normal'&&st.detail
 if(st.page!=='film'&&!locked)return
 let bounds=locked?heldScene(st.t):[0,650]
 if(!bounds)return
 const f=clamp(frameAt(st.t)+delta,bounds[0]*rate,bounds[1]*rate-1)
 st.t=f/rate
 if(st.t<595)st.choice=null
 if(locked){
  st.detail=direction(st.t)
  st.year=st.detail.year;st.time=st.t
  progress($('time'),st.year);$('year').value=Math.round(st.year)
  alertUser(timecode(st.t),720)
 }else if(!st.paused){
  st.paused=true;sound.reset();decorate();sync()
 }
 dirty=true;wake()
}
function walk(where,keep=false){
 if(st.popup)drawer()
 st.detail=null
 if(st.page==='film'&&keep){
  let e=direction(st.t)
  if(heldScene(st.t)){st.detail=e;st.door=e.door}
  st.sun=e.sun;st.wet=e.wet;st.year=e.year;st.time=st.t;st.focal=focal(cam.fov);st.height=cam.position.y>11.8?cam.position.y:0
 }
 if(st.page==='home'){st.year=2126;st.sun=.075;st.wet=1;st.time=7}
 st.page='walk';st.paused=false
 mode('normal')
 if(where==='printer'&&st.year<2011)st.year=2026
 if(where)go(locations[where].slice(1))
 else if(!keep)go(locations.corner.slice(1))
 if(keep&&!where){
  if(st.t>=500&&st.t<523){
   let pos=cam.position.clone(),orientation=cam.quaternion.clone(),degree=cam.fov
   mode('ride')
   st.boardAt=pos.x-.573;st.boardZ=pos.z;st.boardHeight=pos.y
   cam.position.copy(pos);cam.quaternion.copy(orientation);cam.fov=degree;cam.updateProjectionMatrix()
  }else safe(st)
 }
 if(where==='lane')clearLane(st)
 sound.reset();sync();decorate()
}
function visit(index){
 if(st.page!=='walk')walk()
 mode('normal');st.focus=index
 let p=places[index]
 go(p[4]);clearLane(st);st.remember=index;decorate()
}
function film(t=st.t,reset=false){
 $('toast').classList.remove('show')
 if(st.popup)drawer()
 if(st.mode!=='normal')mode('normal')
 st.detail=null;st.edge=false;st.evac=null;st.page='film';st.paused=false;st.t=t>=650?0:clamp(t,0,650);st.quiet=false
 if(reset||st.t<595)st.choice=null
 st.clean=false;st.lock=false;body.classList.remove('hidden')
 keys.clear();sound.reset();sync();decorate()
}
function openTitle(){
 drawer();mode('normal');st.page='home';st.quiet=false;st.lock=false;st.t=0;st.choice=null;st.paused=false;homeTime=0;body.classList.remove('hidden');decorate();sync()
}
function changeTime(val,b=false){
 st.detail=null
 let y=clamp(Number(val)||1926,1926,2126)
 if(b){st.b=y;$('yearB').value=Math.round(y);if(st.mode==='compare')clearLane(st,y)}
 else{
  st.year=y;progress($('time'),y)
  $('year').value=Math.round(y)
  if(st.mode==='normal'||st.mode==='compare')clearLane(st,y)
 }
 dirty=true;wake()
}
function changeLens(n){
 if(st.lock||st.page!=='walk')return
 st.focal=clamp(n,16,112);cam.fov=Math.min(105,2*Math.atan(Math.tan(fov(st.focal)*Math.PI/360)*Math.max(1,1.26/cam.aspect))*180/Math.PI);cam.updateProjectionMatrix()
 dirty=true
}
function setChoice(name){
 st.choice=name;st.choiceTime=st.t;st.slide=0;decorate()
 alertUser(name==='brush'?'The old shoulder stays.':'The straight guide stays.')
}
function action(id){
 wake()
 if(!id)return
 if(['menu','settings','toc','chapters','research','notes','places','keys','light'].includes(id)){
  if(id==='light'&&st.page!=='walk')walk()
  drawer(id==='research'?'notes':id==='chapters'?'toc':id);return
 }
 if(['close','shade'].includes(id)){drawer();return}
 if(st.popup)drawer()
 if(id==='brand'||id==='title')openTitle()
 else if(id==='sound'){sound.master=!sound.master;sound.start();decorate();sync()}
 else if(id==='full'){
  if(document.fullscreenElement)document.exitFullscreen()
  else document.documentElement.requestFullscreen?.().catch(()=>alertUser('Fullscreen unavailable in this view'))
 }
 else if(id==='play'||id==='restart')film(0,true)
 else if(id==='inspectEdge'){
  st.edge=!st.edge;dirty=true
 }
 else if(id==='backOne'||id==='aheadOne')nudge(id==='aheadOne'?1:-1)
 else if(id==='pause'){
  if(st.page!=='film')film()
  else{st.paused=!st.paused;if(st.paused)st.t=frameAt(st.t)/rate;decorate();sync()}
 }
 else if(id==='watch'||id==='resume')film()
 else if(id==='explore'||id==='interrupt') {
  let entry=st.page==='home'
  walk(null,st.page==='film')
  if(entry)alertUser('Drag to look  ·  Walk with arrows or WASD  ·  Select a detail',4350)
 }
 else if(id==='lock'){st.lock=!st.lock;decorate();alertUser(st.lock?'Camera locked  ·  Scrub the years':'Camera unlocked')}
 else if(id==='swap'){let a=st.year;changeTime(st.b);changeTime(a,true)}
 else if(id==='corner'){st.lock=false;walk('corner')}
 else if(['loupe','ride','compare'].includes(id)){
  if(st.page!=='walk')walk(null,st.page==='film')
  if(id==='ride'&&st.quiet){st.quiet=false;sync()}
  mode(st.mode===id?'normal':id)
 }
 else if(id==='clean'){body.classList.toggle('hidden');if(body.classList.contains('hidden'))setTimeout(()=>{if(body.classList.contains('hidden'))$('toast').classList.remove('show')},100)}
 else if(id==='trace'||id==='align')setChoice(id==='trace'?'brush':'guide')
 else if(id==='night'||id==='noon'){st.sun=id==='night'?.025:1;st.wet=id==='night'?1:0;st.clean=id==='noon';dirty=true}
}
function input(el,commit=false){
 const v=Number(el.value)
 if(el.type==='range')progress(el,v)
 switch(el.id){
  case 'time':changeTime(v);break
  case 'year':case 'yearB':if(commit||v>=1926&&v<=2126)changeTime(v,el.id==='yearB');break
  case 'filmTime':if(v<595)st.choice=null;st.t=st.paused?frameAt(v)/rate:v;sound.reset();break
  case 'quality':st.high=el.value==='high';engine.resize(st.high);break
  case 'music':case 'ambience':sound[el.id]=v/100;break
  case 'day':st.sun=v/100;st.clean=false;break
  case 'rain':st.wet=v/100;st.clean=false;break
  case 'raking':st.raking=v;break
  case 'layer':st.layer=v;break
  case 'power':st.power=v;break
  case 'focal':changeLens(v);break
  case 'reduce':st.reduced=el.checked;break
  case 'quiet':st.quiet=el.checked;if(st.quiet){if(st.page!=='walk')walk(null,st.page==='film');mode('normal');st.lock=true}else st.lock=false;decorate();sync();break
 }
 dirty=true;wake()
}
function bind(){
 document.addEventListener('click',ev=>{
  if(ev.target===$('shade'))return drawer()
  let b=ev.target.closest('button')
  if(!b)return
  let d=b.dataset
  if(d.chapter!==undefined)film(movements[+d.chapter][0])
  else if(d.nav)action(d.nav)
  else if(d.go)walk(d.go)
  else if(d.place!==undefined){drawer();visit(Number(d.place))}
  else if(d.year){changeTime(d.year);alertUser(places[st.focus][3].find(([a])=>a===Number(d.year))[1])}
  else if(d.stop!==undefined)mode('normal')
  else action(b.id)
 })
 document.addEventListener('input',e=>input(e.target));document.addEventListener('change',e=>input(e.target,true))
 document.addEventListener('fullscreenchange',decorate)
 document.addEventListener('visibilitychange',()=>{keys.clear();sync()})
 window.addEventListener('blur',()=>keys.clear())
 window.addEventListener('resize',()=>{engine.resize(st.high);dirty=true})
 document.addEventListener('pointermove',wake)
 document.addEventListener('pointerdown',e=>{
  wake()
  firstTap=!sound.ready&&st.page==='film'&&e.target===stage?e.pointerId:null
  if(e.target.id!=='shade')enableSound(!!e.target.closest('#sound'))
  let b=e.target.closest('[data-key]')
  if(b){b.setPointerCapture(e.pointerId);keys.add(b.dataset.key)}
  if(e.target===$('time')||e.target===$('filmTime'))interactYear=e.pointerId
 },true)
 function release(e){
  if(e.pointerId===interactYear){interactYear=0;last=performance.now()}
  let b=e.target.closest('[data-key]');if(b)keys.delete(b.dataset.key)
 }
 document.addEventListener('pointerup',release);document.addEventListener('pointercancel',release)
 stage.addEventListener('pointerdown',e=>{
  if(body.classList.contains('hidden')){body.classList.remove('hidden');return}
  stage.focus();stage.setPointerCapture(e.pointerId)
  if(st.mode==='loupe'){U.mouse.value.set(e.clientX/innerWidth,1-e.clientY/innerHeight);dirty=true}
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,m:0,enable:e.pointerId===firstTap});pinch=0
 })
 stage.addEventListener('pointermove',e=>{
  let p=touches.get(e.pointerId)
  if(st.mode==='loupe'){U.mouse.value.set(e.clientX/innerWidth,1-e.clientY/innerHeight);dirty=true}
  if(!p)return
  let x=e.clientX-p.x,y=e.clientY-p.y;p.m+=Math.hypot(x,y);p.x=e.clientX;p.y=e.clientY
  if(st.page==='film'&&st.t>=595&&st.t<610&&!st.choice){
   let dx=Math.abs(p.x-p.startX),dy=Math.abs(p.y-p.startY),limit=Math.min(innerHeight*.068,innerWidth*.12)
   if(Math.abs(p.startX/innerWidth-.5)<.415){
    st.slide=dx>dy?Math.min(1,dx/limit):0;dirty=true
    if(Math.max(dx,dy)>limit)setChoice(dx>dy?'guide':'brush')
   }
   return
  }
  if(st.page!=='walk'||st.lock||st.mode==='loupe'||st.quiet)return
  if(touches.size>1){
   let [a,b]=[...touches.values()],d=Math.hypot(a.x-b.x,a.y-b.y)
   if(pinch)changeLens(st.focal*d/pinch)
   pinch=d
  }else look(-x*.00346*cam.fov/52,-y*.00346*cam.fov/52)
  dirty=true
 })
 stage.addEventListener('pointerup',e=>{
  const p=touches.get(e.pointerId);touches.delete(e.pointerId);st.slide=0;dirty=true
  if(!p||p.m>6)return
  if(st.page==='film'){
   if(st.t>=595&&st.t<610&&!st.choice)setChoice(e.clientX<innerWidth*.5?'brush':'guide')
   else if(!p.enable&&e.pointerType!=='touch')action('pause')
   return
  }
  if(st.page==='walk'&&st.mode==='normal'&&!st.lock&&!st.quiet){
   let index=pick(e.clientX,e.clientY)
   if(index>=0)visit(index)
   else if(st.focus>=0)mode('normal')
  }
 })
 stage.addEventListener('pointercancel',e=>touches.delete(e.pointerId))
 stage.addEventListener('wheel',e=>{e.preventDefault();changeLens(st.focal*Math.exp(-e.deltaY*.0011));wake()},{passive:false})
 let split=x=>{st.seam=clamp(x,.05,.95);$('seam').style.left=100*st.seam+'%';$('seam').setAttribute('aria-valuenow',Math.round(100*st.seam));dirty=true}
 $('seam').onpointerdown=e=>{$('seam').setPointerCapture(e.pointerId);split(e.clientX/innerWidth)}
 $('seam').onpointermove=e=>{if($('seam').hasPointerCapture(e.pointerId))split(e.clientX/innerWidth)}
 window.addEventListener('keydown',e=>{
  wake()
  if(e.ctrlKey||e.metaKey||e.altKey)return
  if(e.code==='Escape'){if(st.popup)drawer();else if(body.classList.contains('hidden'))body.classList.remove('hidden');else if(st.mode!=='normal'||st.focus>=0)mode('normal');else drawer('menu');return}
  if(e.code==='Tab'&&st.popup){
   const items=[...$('drawer').querySelectorAll('button,a,input,select')].filter(x=>x.offsetParent!==null)
   if(!$('drawer').contains(document.activeElement)){e.preventDefault();(e.shiftKey?items.at(-1):items[0]).focus()}
   else if(e.shiftKey&&document.activeElement===items[0]){e.preventDefault();items.at(-1).focus()}
   else if(!e.shiftKey&&document.activeElement===items.at(-1)){e.preventDefault();items[0].focus()}
  }
  if(e.target.tagName==='INPUT'||e.target.tagName==='SELECT'){
   if(e.code==='Enter'){input(e.target,true);if(!st.popup)stage.focus()}
   if(e.target.type!=='range'||!['Space','KeyX','KeyH','Period','Comma'].includes(e.code))return
  }
  if(st.popup)return
  if((e.code==='Comma'||e.code==='Period')&&(st.page==='film'||st.detail)){
   e.preventDefault();nudge(e.code==='Period'?1:-1);return
  }
  if(e.target===$('seam')&&e.code.includes('Arrow')){split(st.seam+(e.code==='ArrowLeft'?-.03:.03));return}
  enableSound(e.code==='KeyM'||e.target===$('sound'))
  if(e.code==='KeyD'&&e.shiftKey){if(!e.repeat){st.debug=!st.debug;$('debug').style.display=st.debug?'block':'none'}return}
  if(['KeyW','KeyA','KeyD','KeyS','KeyQ','KeyE','ShiftLeft','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code)){
   if(st.page==='film'&&e.code.startsWith('Arrow')){
    st.t=clamp(st.t+(e.code==='ArrowLeft'?-5:5),0,st.paused?(frames-1)/rate:650);if(st.t<595)st.choice=null;dirty=true;sound.reset();return
   }
   if(st.page!=='walk'&&e.code!=='ShiftLeft')walk(null,st.page==='film')
   keys.add(e.code);e.preventDefault();return
  }
  if(['BracketLeft','BracketRight'].includes(e.code)){
   if(st.page!=='walk')walk(null,st.page==='film')
   changeTime(Math.round(st.year)+(e.code==='BracketLeft'?-1:1));return
  }
  if(e.repeat)return
  if(e.code==='KeyP'){still=true;dirty=true;return}
  if(e.code==='KeyL'&&st.page!=='walk')walk(null,st.page==='film')
  let id=({Space:'pause',KeyM:'sound',KeyX:st.page==='walk'?'resume':'explore',KeyH:'clean',KeyF:'full',KeyC:'compare',KeyL:'lock',KeyR:'ride',KeyI:'loupe',Digit0:'corner'})[e.code]
  if(id){e.preventDefault();action(id)}
 })
 window.addEventListener('keyup',e=>keys.delete(e.code))
}
function displayFilm(){
 let c=chapter(st.t)
 if(st.paused){
  $('timecode').textContent=timecode(st.t)
  let detail=$('inspectEdge')
  detail.hidden=st.t<324||st.t>=332
  detail.setAttribute('aria-pressed',String(!!st.edge))
  detail.textContent=st.edge?'Wide':'Edge'
  detail.title=st.edge?'Show the glass':'Inspect the felt edge'
  $('backOne').disabled=frameAt(st.t)===0
  $('aheadOne').disabled=frameAt(st.t)===frames-1
 }
 $('stamp').textContent=clock(st.t);$('movement').textContent=movements[c][1];$('roman').textContent=roman[c]
 $('epoch').textContent=Math.round(lastHist.year);progress($('filmTime'),st.t)
 $('choice').classList.toggle('show',st.t>=595&&st.t<610&&!st.choice)
 if(st.t>=610&&!st.choice){st.choice='brush';st.choiceTime=610}
}
function frame(now){
 let elapsed=Math.max(0,(now-last)/1000),dt=Math.min(.081,elapsed);last=now
 const run=audible()
 const userActive=keys.size||touches.size||interactYear
 if(document.hidden)return
 if(st.page!=='home'&&!st.popup&&!userActive&&!st.paused&&now-active>3650&&!document.activeElement.matches('input[type=number]:focus,select:focus'))body.classList.add('idle')
 if(!run&&!dirty&&!still)return
 if(!dirty&&st.page==='home'&&st.reduced&&!still)return
 let e
 if(st.page==='home'){
  if(run&&!st.reduced)homeTime+=dt
  let portrait=cam.aspect<1.05
  let wobble=st.reduced?0:Math.sin(homeTime*.136)
  if(portrait)point([[1.25+.28*wobble,1.55,6.819],[3.28,2.491,-8],51])
  else point([[-4.43+.22*wobble,1.38,6.473],[-.48,2.686,-8],53])
  e=history(2126,homeTime,.046,1);e.tramX=-12.154-.14*Math.exp(-homeTime*.71);e.door=.518
 }else if(st.page==='film'){
  if(run&&!interactYear)st.t+=Math.min(elapsed,.65)
  if(st.t>=650){
   st.t=650;st.year=2126;st.time=650;st.wet=1;st.sun=.022;walk('corner');alertUser('The street is yours  ·  1926 – 2126',4700);return
  }
  if(!st.paused||st.t<324||st.t>=332)st.edge=false
  point(st.edge?edgeView(st.t):shot(st.t,st.reduced))
  e=direction(st.t);st.year=e.year;e.old=st.choice==='guide'?0:1
  if(st.edge){e.focusAmount=0;e.feltInspection=true}
  if(st.t>=595&&st.t<613){
   if(st.choice&&st.choiceTime<610)e.selection=st.paused||st.reduced?1:s(0,.57,st.t-st.choiceTime)
   else if(!st.choice&&st.slide)e.slide=st.slide
  }
  if(st.reduced&&st.t>=500&&st.t<523)e.tramX=cam.position.x-.573
  if(st.remember!==undefined&&st.t>=380&&st.t<422){
   e.gold=.43*s(380,398,st.t)*(1-s(398,422,st.t));e.lampX=places[st.remember][1][0]
  }
  lastHist=e;displayFilm()
 }else{
  if(run&&!interactYear)st.time+=dt
  if(!st.lock&&!st.quiet&&st.mode!=='loupe')look(dt*1.27*(keys.has('ArrowLeft')-keys.has('ArrowRight')),dt*1.08*(keys.has('ArrowUp')-keys.has('ArrowDown')))
  travel(st,keys,dt)
  e=history(st.year,st.time,st.sun,st.wet);e.old=st.choice==='guide'?0:1;e.clean=Number(st.clean)
  if(st.detail&&st.mode==='normal'){
   const {t,pull,repair,lift,light,flood,tube}=st.detail
   Object.assign(e,{t,pull,repair,lift,light,flood,tube,directed:true,walkInspection:true})
  }
  if(st.evac)e.evac=s(.66,1.18,st.evac.age)
  let p=cam.position,d=Math.hypot(p.x+3.175,p.z-8.825)
  const open=st.mode!=='ride'&&d<2.068?1:.046
  const minimum=st.detail&&st.mode==='normal'?st.detail.door:0
  st.door=mix(st.door,Math.max(open,minimum),1-Math.exp(-dt*6.1));e.door=Math.max(minimum,st.door)
  if(st.mode==='ride'){
   if(run&&!interactYear)st.ride+=dt
   if(st.ride>=26){mode('normal');alertUser('Back on the curb')}
   else{
    e.tramX=mix(st.boardAt,46,s(0,26,st.ride))
    cam.position.set(e.tramX+.573,st.boardHeight,st.boardZ)
   }
  }
  if(st.mode==='loupe'){e.lens=1;e.power=st.power;e.layer=st.layer;e.lampX=st.raking}
 }
 lastHist=e
 if(st.mode==='compare'){
  let b=history(st.b,st.time,st.sun,st.wet);b.door=e.door;b.clean=e.clean;b.old=e.old;b.evac=e.evac
  engine.draw(e,-1,st.seam);engine.draw(b,1,st.seam)
 }else engine.draw(e)
 if(run)sound.tick(st.page==='walk'&&st.detail?{...e,t:-1,directed:false}:e)
 dirty=false
 if(still){
  still=false;let a=document.createElement('a');a.download='Second-Coat-'+Math.round(e.year)+'-'+Math.floor(st.t)+'.png';a.href=stage.toDataURL();a.click()
 }
 if(elapsed>0){frameTimes.push(elapsed);if(frameTimes.length>180)frameTimes.shift()}
 if(st.debug){
  let a=engine.info(),avg=frameTimes.reduce((a,b)=>a+b,0)/frameTimes.length
  $('debug').innerText=Math.round(e.year)+'  /  '+clock(st.t)+'   '+a.width+' × '+a.height+'\n'+(1/avg).toFixed(1)+' fps  '+(avg*1000).toFixed(1)+' ms  '+a.draws+' calls\n'+a.triangles+' triangles  '+a.geometries+' geometries\n'+a.textures+' textures  '+(performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576)+' MB JS':'')+'\n'+cam.position.toArray().map(x=>x.toFixed(2)).join('  ')
 }
}
async function init(){
 layout()
 await Promise.all([dress(),setupTextures(window.materials),document.fonts.load('700 100px Barlow'),document.fonts.load('600 100px Barlow'),document.fonts.load('100px Mono'),document.fonts.load('500 60px Display'),document.fonts.load('italic 500 60px Display')])
 if(window.materials.chapters)body.style.setProperty('--thumb','url('+window.materials.chapters+')')
 engine=renderer(stage);engine.resize(st.high)
 cam.rotation.order='YXZ'
 pavement(engine.road);block();mural();shop();transit();port();cast();changes();press()
 bind();decorate()
 // Compile day, rain and workshop material variants before exposing the first frame.
 for(let t of [68,289,326.1,94,8]){point(shot(t));engine.draw(direction(t))}
 const params=new URLSearchParams(location.search)
 if(params.has('test')){
  window.lab={update,actor,hold,ensemble,scene,T,state:st,engine,sound,cam,action,film,mode,go,walk,visit,changeTime,shot,direction,point,locations,info:()=>engine.info(),frameTimes,
   render(t,o={}){point(shot(t));engine.draw({...direction(t),...o})},
   edgeView,
   look(view,y,extra={}){point(view);engine.draw({...history(y,11,.53,.54),tramX:-29,...extra})},
   inspect(){return {page:st.page,mode:st.mode,t:st.t,year:st.year,choice:st.choice,paused:st.paused,info:engine.info(),pos:cam.position.toArray()}}}
 }
 if(params.has('chapter'))film(movements[clamp(Number(params.get('chapter'))-1,0,8)|0][0])
 if(params.has('t')&&Number.isFinite(Number(params.get('t'))))film(clamp(Number(params.get('t')),0,649.99))
 if(params.has('year')){walk('corner');changeTime(+params.get('year'))}
 // Open a shared shot in place. Keep the first image visible for a full frame
 // even if the driver is still compiling programs while the loader is up.
 if(st.page==='film'&&params.get('pause')==='1'){st.paused=true;st.t=frameAt(st.t)/rate;st.edge=params.get('edge')==='1'}
 if(st.page!=='home'){sound.master=false;decorate();sync()}
 last=performance.now();frame(last)
 $('load').remove()
 const loop=t=>{frame(t);requestAnimationFrame(loop)}
 requestAnimationFrame(()=>{last=performance.now();requestAnimationFrame(loop)})
}
init().catch(e=>{
 console.error(e);$('load').innerHTML='<strong>Could not open the street.</strong><small>Use a WebGL 2 browser with graphics acceleration.</small><button onclick="location.reload()">Try again</button>'
})
