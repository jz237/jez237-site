import {T,V,PI,TAU,cos,sin,wrap,smooth,clamp,mix,gate,rail} from './core.js'
import {Bench} from './bench.js'
import {World} from './world.js'
import {Sound} from './sound.js'
import {conduct,act,times,chapters,memory,touch,updateMind,SECOND,WAIT} from './director.js'
import {BIRTH,FINISH,LURE,PLEA,contactAfter,resetAfter} from './second.js'
import {Pilot,Pigment,cloneView} from './control.js'
import {Cadence} from './pacing.js'
const $=id=>document.getElementById(id),all=q=>[...document.querySelectorAll(q)]
const hide=(id,on=true)=>$(id).hidden=on,active=(id,on)=>{$(id).classList.toggle('active',!!on);$(id).setAttribute('aria-pressed',!!on)}
const on=(id,fn)=>$(id).onclick=fn,change=(id,fn)=>$(id).oninput=e=>fn(e.target)
const clock=t=>[Math.floor(t/60),Math.floor(t)%60].map(n=>String(n).padStart(2,'0')).join(':')
const opts=new URLSearchParams(location.search),debug=opts.has('qa')
let bench,w,pilot,pace,paint,snd=new Sound(),m=memory(),state,film=0,t=0,last=0,started=false,inLab=false,paused=false,speed=1,ended=false
let awake=0,uiAt=0,notice='',notifyUntil=0,ready=false,down,scanLast,perm,entryTimer=0
let chapter=0,clean=false,drawer=null,tool=null,hint='',warm=false,first=true,labFirst=false
let startWall=0,finishWall=0,filmSetup=null,carriageReturn=null
m.original=opts.has('original')
const endTime=()=>m.original?BIRTH:FINISH
const partTwo=()=>!m.original&&(+opts.get('chapter')===9||opts.has('after'))
function durationUI(){
 $('scrub').max=endTime();$('duration').textContent=clock(endTime())
 $('length').textContent=clock(endTime())
 $('cut').checked=m.original
 all('[data-scene]').forEach((b,i)=>b.hidden=m.original&&i>=8)
}
const wake=()=>{awake=performance.now();document.body.classList.remove('idle')}
const msg=(str,duration=3)=>{notice=str;notifyUntil=performance.now()+duration*1000;wake()}
const isTouch=matchMedia('(pointer:coarse)').matches
$('reduced').checked=matchMedia('(prefers-reduced-motion:reduce)').matches
function resetLearning(){
 let fresh=memory();resetAfter(m)
 if(bench){bench.line.answerAt=-1;bench.line.voices=[];bench.line.lastSong=null}
 for(let k of ['last','impact','a','attention','fear','still','point','taps','history','paths','wipePath','drewAt','pressure','familiar','pattern','chord'])m[k]=fresh[k]
 m.learned=false;m.heaveChord=null;m.commit=null;m.confirmed=null;m.mirror=null;m.fatigue=0;m.reply=null;m.lesson=null;m.discovery=false;m.lastMove=t;m.alignment=0;m.lightChanges=0;m.backlit=0
 paint.key=null
 msg('Gesture memory cleared')
}
function drawerOpen(id=null){
 if(id)bench?.close()
 drawer=drawer===id?null:id
 for(let [panel,target] of [['chapterPanel','chapters'],['soundPanel','sound'],['viewPanel','more'],['helpPanel','help']]){
  hide(panel,drawer!==panel);active(target,drawer===panel);$(target).setAttribute('aria-expanded',drawer===panel)
 }
 hide('drawer',!drawer);wake()
}
function instrument(id=null){
 if(id){bench?.close();bench?.unpin()}
 tool=tool===id?null:id
 for(let [panel,target] of [['lampPanel','lamp'],['macroPanel','macro'],['focalPanel','focal']]){
  hide(panel,tool!==panel);active(target,tool===panel||target==='macro'&&pilot.lens)
 }
 hide('instrument',!tool);wake()
}
function cleanse(on){clean=on;document.body.classList.toggle('clean',on);wake()}
function togglePause(){
 paused=!paused;snd.silence(paused);last=0;wake()
}
function toggleLab(target=!inLab){
 if(inLab===target)return
 if((ended||labFirst)&&!target){seek(0,true);paused=false;snd.silence(false);wake();return}
 if(!target){
   bench?.reset()
   if(filmSetup){
     if(filmSetup.light!==m.light&&!m.reduced&&state)carriageReturn={start:t,light:state.light}
     m.light=filmSetup.light;m.focus=filmSetup.focus;filmSetup=null
   }
   pilot.back(t,m.reduced);m.alignment=0;m.backlit=0;m.still=0;m.discovery=false;m.labScan=false;m.lesson=null;instrument();m.scan=null;m.freeze=null;m.plane=null}
 else {filmSetup={light:m.light,focus:m.focus};carriageReturn=null
  if(!pilot.walk&&!pilot.lens)pilot.orbit(t,false);m.lastMove=t}
 inLab=target;paused=false;snd.silence(false);wake()
 msg(target?'Lab · Drag to orbit or select Walk':'Film resumed')
}
function seek(f,replay=false){
 labFirst=false;bench?.reset()
 f=Number.isFinite(f)?clamp(f,0,endTime()):0;resetAfter(m,f)
 carriageReturn=null
 if(replay)filmSetup=null
 pilot.reset();pilot.restore=null;snd.stop();m.lesson=null;m.heaveChord=null
 if(replay){
  m.answer=null;m.wiped=null;m.scan=null;m.freeze=null;m.plane=null;m.follow=false;m.light=null;m.focus=null
  ended=false;inLab=false;t=0;m.last=-100;m.reply=null;m.taps=[];m.lastMove=0;startWall=performance.now();finishWall=0
 }
 if(f<SECOND)m.answer=null
 m.wiped=null;m.mirror=null;m.backlit=0;m.align=0;m.still=0
 film=f;t=f;m.last=-100;m.reply=null;m.lastMove=t;m.taps=[];m.scan=null;m.freeze=null;m.plane=null;m.follow=false;m.alignment=0
 if(f<endTime())ended=false
 last=0;paint.key=null;notifyUntil=0;drawerOpen();instrument();wake()
}
function forwardTo(f){
 if(f>=BIRTH&&m.original){m.original=false;durationUI()}
 if(inLab){
   bench.reset();inLab=false
   if(filmSetup){m.light=filmSetup.light;m.focus=filmSetup.focus;filmSetup=null}
 }
 seek(f);if(paused)togglePause();wake()
}
async function enter(lab,incident=false,from=null){
 if(started||!ready)return
 $('enter').disabled=$('labStart').disabled=$('night').disabled=$('sequel').disabled=true
 snd.settings.soft=$('quiet').checked=$('soft').checked
 m.reduced=$('motion').checked=$('reduced').checked
 let audio=true
 $('load').textContent='Opening the well…'
 try{await snd.start()}catch{audio=false}
 started=true;paused=false;snd.silence(false);snd.apply();hide('gate');hide('session',false)
 let next=opts.get('shot'),chapter=opts.get('chapter')
 if(from!=null){
  first=false;forwardTo(from)
 }else if(first){
  seek(lab?181:next!=null?Number(next):chapter?times[clamp(Math.floor(+chapter)-1,0,m.original?7:chapters.length-1)]:0)
  inLab=lab;labFirst=lab;first=false
  if(lab){filmSetup={light:null,focus:null};pilot.orbit(t,true);pilot.manual.r=2.92;pilot.manual.a=0;pilot.manual.y=.03;pilot.manual.fov=35}
 }else if(lab!==inLab)toggleLab(lab)
 startWall=performance.now();last=0;wake()
 if(!audio||snd.errors.length)msg('Some audio is unavailable. The film will still play.',7)
 $('field').focus({preventScroll:true})
 if(incident)bench.start()
 else if(lab)msg('Tools · Optics, Probe, Life and the return line',4.3)
}
function exit(){
 bench.line.save();bench.reset()
 $('study').textContent='Interactive film & living laboratory'
 started=false;paused=true;snd.stop();snd.silence(true);cleanse(false);drawerOpen();instrument()
 hide('session');hide('gate',false);$('enter').disabled=$('labStart').disabled=false
 $('night').disabled=$('sequel').disabled=false;$('sequel').textContent='After the birth · 5:00 →';$('enter').textContent=labFirst?'Start film  →':ended?'Replay film  →':'Resume film  →';$('load').textContent='Your session remains here until replay or reload.'
 $('soft').checked=snd.settings.soft;$('reduced').checked=m.reduced;pilot.keys.clear();pilot.points.clear();down=null
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
 entryTimer=0
}
function tap(hit=null){
 if(paused||bench.days)return
 if(bench.incident){bench.incident.knock();snd.knock('tap',.19,0);return}
 hit=hit||pilot.hit(innerWidth*.5,innerHeight*.5)
 let a=pilot.contactArc(hit)
 let answer=!bench.incident&&film>=SECOND&&film<SECOND+WAIT&&m.answer==null
 const gap=t-m.last
 if(!inLab&&!m.original&&film>=BIRTH)contactAfter(m,film,hit)
 touch(m,t,film,a,hit||w.rig.at(a,1.5))
 bench.tap(a,gap)
 if(film>35&&hit&&Math.abs(hit.x)<.125&&Math.abs(hit.y-.04)<.115){m.mirror=t;paint.key=null}
 snd.knock('tap',.241,hit?hit.x*.5:0)
 if(answer){snd.sample('valve',.21,'wet',1.41);snd.sample('breathB',.28,'room',.8,-.24,.54,true)}
 if(film<9.97&&m.wiped==null){m.wiped=t;snd.sample('wipe',.224)}
 if(!answer&&m.pattern&&inLab)msg('The comb holds your interval.',2)
}
function override(frame,s){
 if(!started){
  let mobile=innerWidth/innerHeight<.92
  let eye=mobile?V(.075,.08,2.14):V(-.17,.13,2.31)
  return {eye,aim:mobile?V(-.01,-.435,.06):V(-.515,.017,.15),fov:mobile?37:36,focus:2.14,aperture:4.4}
 }
 return bench.pinView(pilot.view(frame,s,m,inLab&&(!bench.incident||bench.incident.t>=164)),s)
}
function updateUI(){
 if(!started)return
 bench.ui()
 const now=performance.now()
 let scene=state.act
 if(chapter!==scene||uiAt===0){
  chapter=scene;all('[data-scene]').forEach((button,i)=>button.classList.toggle('active',i===scene))
 }
 let str=''
 if(film<8.5&&m.wiped==null)str='Drag across the print to wipe'
 else if(film>=98&&film<109&&!m.learned)str='Tap the glass · three beats'
 else if(film>=154&&film<162&&!pilot.manual)str='Move sideways to test its gaze'
 else if(film>=187.5&&film<193)str='Drag to look behind you'
 else if(film>=337&&film<348&&!m.paths.length&&!inLab)str='Draw on the mist'
 else if(film>=SECOND&&film<SECOND+WAIT&&m.answer==null)str='Knock?'
 else if(!inLab&&state.after&&state.after.a>=LURE[0]&&state.after.a<LURE[1]&&!state.after.call)str='Tap the glass to call it'
 else if(!inLab&&state.after&&state.after.a>=PLEA[0]&&state.after.a<PLEA[1]&&state.after.gift==null)str='Give it a beat?'
 else if(inLab&&t-m.lastMove<4&&film>=endTime()-.2)str=state.after?'Tap either side of the glass to call the daughter.':'The room is yours. Walk, or scan beyond the glass.'
 hide('findYoung',!state.after||state.after.a<6||!!bench.incident)
 if(loadedNotice())str=notice
 if(tool||drawer||state.scan)str=''
 if(str!==hint){$('prompt').textContent=str;hint=str}
 hide('prompt',!str)
 $('mode').textContent=innerWidth<=500?(ended?'Replay':inLab?'Film':'Lab'):ended?'Replay film':labFirst?'Start film':inLab?'Return to film':'Explore lab'
 $('play').textContent=paused?'▶':'Ⅱ'
 $('home').textContent=pilot.walk||pilot.manual||pilot.lens||pilot.restore?'Return':'Guide'
 $('home').title=pilot.walk||pilot.manual||pilot.lens?'Restore camera':'Show controls'
 active('walk',pilot.walk);active('scan',state.scan);active('draw',pilot.drawing);active('macro',pilot.lens||tool==='macroPanel')
 document.body.classList.toggle('drawing',pilot.drawing)
 hide('induce',!inLab||!snd.settings.hydro);
 hide('scanbox',!state.scan);hide('walkpad',!pilot.walk)
 if(state.scan&&w.scanner.params){
   let {a,d,elev}=w.scanner.params
   if(!scanLast){$('depth').value=d*100;$('angle').value=a*180/PI;$('tilt').value=elev*180/PI}
   $('freeze').textContent=w.scanner.frozen?'Release':'Freeze'
   active('freeze',w.scanner.frozen);active('follow',m.follow);active('wide',m.scanWide)
 }
 $('time').textContent=clock(film);$('duration').textContent=inLab?'LAB':clock(endTime())
 if(document.activeElement!==$('scrub')||!down)$('scrub').value=film
 $('scrub').style.setProperty('--p',(film/endTime()*100)+'%')
 if(m.light==null)$('lampRange').value=wrap(state.light)*180/PI
 if(!drawer&&!tool&&!bench.visible&&!bench.slide&&!paused&&!down&&now-awake>4050&&document.activeElement?.tagName!=='INPUT'&&!pilot.walk&&!state.scan&&!str)document.body.classList.add('idle')
 if(!$('stats').hidden){
  const p=pace.stats,r=w.renderer,mem=r.info.memory
  $('stats').textContent=(p?('FPS '+p.fps.toFixed(1)+'   p50 '+p.p50.toFixed(1)+'   p95 '+p.p95.toFixed(1)+' ms\nCPU '+p.cpu.toFixed(1)+' ms  '):'')+r.domElement.width+'×'+r.domElement.height+'\n'+mem.geometries+' meshes · '+mem.textures+' maps\n'+chapters[scene]+'  '+film.toFixed(2)+' s\n'+(inLab?'LAB ':'FILM ')+speed+'×'
 }
 uiAt=now
}
function loadedNotice(){return performance.now()<notifyUntil}
function render(){
 if(film>=350&&film<435&&!m.heaveChord)m.heaveChord=m.chord.slice()
 m.held=paused;state=conduct(t,film,m)
 if(started)bench.tick(state,m)
 state.afterlab=ended?Math.max(0,t-(m.terminal??t)):0
 if(carriageReturn){
   const from=carriageReturn,amount=smooth(0,1.82,t-from.start)
   const arc=wrap(state.light-from.light)
   from.arc=from.arc==null?arc:from.arc+wrap(arc-from.arc)
   state.light=from.light+from.arc*amount
   state.L.copy(rail(state.light))
   if(amount>=1)carriageReturn=null
 }
 state.dew=pilot.drawing?1:1.-smooth(4,11,t-m.drewAt)

 if(inLab&&m.light==null&&film<47)state.lit=Math.max(.75,state.lit)
 if(inLab&&m.backlit)state.signet=Math.max(state.signet,m.backlit)
 if(inLab&&pilot.walk)m.backlit=0
 if(!inLab&&pilot.manual&&!pilot.walk)m.alignment=mix(m.alignment,0,.017)
 if(m.reduced)state.shake=0
 if(m.small==null)m.small=false
 if(!started){state.lit=.81;state.white=.08;state.light=-1.21;state.L.set(-1.23,.23,.45);state.trace=0;state.wipe=1;state.smear=0}
 paint.render(m,state)
 if(bench.slide)bench.scopeDraw(t)
 else w.draw(state,m,override)
 if(started)snd.step(state,m,!inLab&&!paused,w.camera)
}
function frame(now){
 let dt=last?Math.max(0,(now-last)*.001):0;last=now
 const mark=performance.now()
 if(!started){
   if(now-entryTimer>67){entryTimer=now;const s=conduct(61+now*.00029,63,{...memory()});s.light=-1.1;s.lit=.88;s.white=.04;s.trace=0;s.smear=0;s.wipe=1;w.draw(s,{...memory()},override)}
 }else{
   if(!paused&&!document.hidden){
    let tick=dt*speed
    t+=tick
    if(!inLab)film=Math.min(endTime(),film+tick)
    if(film>=endTime()&&!ended){
      ended=true;m.terminal=t;finishWall=performance.now();inLab=true;m.lastMove=t;m.scan=null;pilot.orbit(t,true);pilot.manual.fov=35
    }
    updateMind(m,dt,t,inLab)
    if(inLab&&pilot.manual&&!pilot.walk){
     // The animal has no designated front. Expose the nearer face of
     // the opening to repeated contact, then let it return to profile.
     // A camera orbit alone must not rotate the animal like a turntable.
     let aim=.5*wrap(2*pilot.manual.a),aware=smooth(.07,.74,m.attention)
     let pitch=aim*(.072+.91*aware)*(1.-(state?.flatten??0))
     m.alignment=mix(m.alignment,pitch,clamp(dt*(.32+.74*aware)))
     if(m.light!=null)m.backlit=smooth(2.08,2.8,Math.abs(wrap(m.light-pilot.manual.a)))
    }
   }
   pilot.keysStep(Math.min(.05,dt),t)
   m.small=pace.mode==='low'||pace.mode==='auto'&&pace.factor<.73
   render()
   if(!paused&&!document.hidden)pace.sample(dt,performance.now()-mark,t)
   if(now-uiAt>92||uiAt===0)updateUI()
 }
 requestAnimationFrame(frame)
}
function wire(){
 on('night',()=>enter(true,true));on('enter',()=>enter(false,false,first&&partTwo()?BIRTH:null));on('labStart',()=>enter(true));on('leave',exit)
 on('sequel',()=>enter(false,false,first&&partTwo()?0:BIRTH))
 on('fromCase',()=>forwardTo(BIRTH))
 change('cut',e=>{m.original=e.checked;durationUI();if(film>=BIRTH)forwardTo(m.original?BIRTH-.2:BIRTH)})
 on('mode',()=>toggleLab());on('play',togglePause)
 for(let [id,panel] of [['chapters','chapterPanel'],['more','viewPanel'],['sound','soundPanel'],['help','helpPanel']])on(id,()=>drawerOpen(panel))
 for(let [id,panel] of [['lamp','lampPanel'],['macro','macroPanel'],['focal','focalPanel']])on(id,()=>instrument(panel))
 chapters.forEach((name,i)=>{
  let b=document.createElement('button');b.dataset.scene=i;b.innerHTML='<span>'+name+'</span><kbd>'+clock(times[i])+'</kbd>'
  b.onclick=()=>forwardTo(times[i]);$('sceneList').append(b)
 })
 durationUI()
 on('replay',()=>{seek(0,true);if(paused)togglePause()})
 change('scrub',e=>seek(+e.value))
 on('reset',resetLearning)
 change('quality',e=>{pace.mode=e.value;pace.resize()})
 change('service',e=>m.white=e.checked);change('motion',e=>m.reduced=e.checked)
 change('neutral',e=>m.raw=e.checked)
 on('capture',()=>{drawerOpen();cleanse(true)})
 on('full',()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.())?.catch(()=>msg('Fullscreen unavailable'))})
 for(let id of ['ambience','score','quiet','hydro','stem'])change(id,e=>{
  if(id==='ambience'||id==='score')snd.settings[id]=e.value/100
  else if(id==='stem')snd.settings.isolate=e.value
  else snd.settings[id==='quiet'?'soft':id]=e.checked
  hide('stems',!snd.settings.hydro);snd.apply()
 })
 on('induce',()=>{
   if(paused)togglePause()
   m.lesson=t;snd.lesson()
 })
 on('mute',()=>{snd.settings.mute=!snd.settings.mute;$('mute').textContent=snd.settings.mute?'Restore sound':'Mute all';$('sound').textContent=snd.settings.mute?'Muted':'Sound';snd.apply()})
 on('tap',()=>tap())
 on('walk',()=>{bench.close();bench.unpin();if(pilot.lens)pilot.useLens(t,null);pilot.turn(t,!pilot.walk);instrument()})
 on('home',()=>{if(bench.focus!=null){bench.unpin();return}if(pilot.manual||pilot.lens||pilot.walk||pilot.restore){pilot.restore=null;pilot.back(t,m.reduced);instrument()}else drawerOpen('helpPanel')})
 on('draw',()=>{bench.close();bench.unpin();pilot.drawing=!pilot.drawing;instrument();if(pilot.drawing)msg('Draw on the glass. Tap Draw again to orbit.')})
 change('lampRange',e=>{carriageReturn=null;m.light=+e.value*PI/180;m.lastMove=t;m.lightChanges++})
 on('park',()=>{carriageReturn=!m.reduced&&state?{start:t,light:state.light}:null;m.light=null;m.backlit=0})
 change('focus',e=>m.focus=.08*Math.pow(110,+e.value/1000))
 on('autoFocus',()=>m.focus=null)
 all('[data-lens]').forEach(b=>b.onclick=()=>{
   if(b.dataset.lens==='model'&&film<409){instrument();msg('Nothing is visible there yet.');return}
   pilot.useLens(t,b.dataset.lens,m.reduced);all('[data-lens]').forEach(x=>x.classList.toggle('active',x===b))
 })
 on('unlens',()=>{pilot.useLens(t,null,m.reduced);instrument()})
 on('scan',()=>{bench.close();bench.unpin();m.scan=!state.scan;m.freeze=null;m.plane=null;m.follow=false;m.labScan=inLab;instrument()})
 on('stopScan',()=>{m.scan=false;m.freeze=null})
 on('freeze',()=>{m.freeze=!w.scanner.frozen;m.dirty=true})
 on('follow',()=>{m.follow=!m.follow;m.freeze=false;m.plane=null;m.dirty=true})
 on('wide',()=>{m.scanWide=!m.scanWide;m.dirty=true})
 function plane(){
  m.plane={a:+$('angle').value*PI/180,elev:+$('tilt').value*PI/180,d:+$('depth').value/100}
  m.freeze=false;m.follow=false;m.dirty=true;m.lastMove=t
 }
 for(let n of ['depth','angle','tilt'])change(n,plane)
 const sec=$('section')
 sec.onpointerdown=e=>{sec.setPointerCapture(e.pointerId);scanLast=[e.clientX,e.clientY,+$('angle').value,+$('depth').value]}
 sec.onpointermove=e=>{if(!scanLast)return;let [x,y,a,d]=scanLast;$('angle').value=a+(e.clientX-x)*.72;$('depth').value=d+(y-e.clientY)*1.17;plane()}
 sec.onlostpointercapture=()=>scanLast=null
 const cv=$('field')
 cv.onpointerdown=e=>{
  if(!started)return
  if(clean&&e.pointerType==='touch'&&e.isPrimary){cleanse(false);return}
  if(drawer){drawerOpen();return}
  if(bench.gesture(e,0))return
  cv.focus({preventScroll:true});cv.setPointerCapture(e.pointerId);pilot.points.set(e.pointerId,[e.clientX,e.clientY])
  if(pilot.points.size>1){if(down)down.multi=true;return}
  const p=pilot.hit(e.clientX,e.clientY)
  const tracing=film<10&&m.wiped==null&&!inLab&&!pilot.drawing
  down={x:e.clientX,y:e.clientY,at:performance.now(),dist:0,p,trace:tracing,drawing:pilot.drawing||(!inLab&&film>=336&&film<348&&p&&!pilot.walk&&!pilot.lens)}
  if(down.drawing)paint.add(m,p,t,true)

  m.lastMove=t;wake()
 }
 cv.onpointermove=e=>{
  if(!started)return
  let x=e.clientX,y=e.clientY;wake()
  if(bench.gesture(e,1))return
  if(!down||!pilot.points.has(e.pointerId))return
  let prev=pilot.points.get(e.pointerId),dx=x-prev[0],dy=y-prev[1]
  pilot.points.set(e.pointerId,[x,y]);m.lastMove=t
  if(pilot.points.size>=2){
   let [a,b]=[...pilot.points.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1])
   if(down.pinch)pilot.zoom((down.pinch-d)*4.7,t)
   down.pinch=d;return
  }
  down.dist+=Math.hypot(dx,dy)
  if(down.dist<4||down.multi)return
  if(down.trace){
    if(down.dist>23&&m.wiped==null){
     m.wiped=t;snd.sample('wipe',.25);m.wipePath=[]
     paint.rememberWipe(m,down.p,t-(performance.now()-down.at)*.001)
    }
    if(m.wiped!=null)paint.rememberWipe(m,pilot.hit(x,y),t)
  }else if(down.drawing)paint.add(m,pilot.hit(x,y),t,false)
  else if(!down.multi){
    if(!inLab&&(film>=187&&film<=199||film>=520)&&!pilot.walk&&!pilot.lens)pilot.turn(t,true)
    pilot.drag(dx,dy,t)
  }
  if(Math.hypot(dx,dy)>24)m.fear=clamp(m.fear+.47*(1-m.familiar*.57))
 }
 cv.onpointerup=e=>{
  if(bench.gesture(e,2))return
  if(down&&!down.multi&&down.dist<6&&performance.now()-down.at<720)tap(down.p)
  pilot.points.delete(e.pointerId);if(!pilot.points.size)down=null
 }
 cv.onpointercancel=()=>{bench.fingers.clear();down=null;pilot.points.clear()}
 cv.onwheel=e=>{e.preventDefault();if(bench.zoom(Math.exp(-clamp(e.deltaY,-300,300)*.0023)))return;pilot.zoom(clamp(e.deltaY,-160,160),t);m.lastMove=t;if(e.deltaY<0)m.attention=clamp(m.attention+.09);wake()}
 for(let el of all('[data-key]')){
   el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);pilot.keys.add(el.dataset.key)}
   el.onlostpointercapture=()=>pilot.keys.delete(el.dataset.key)
 }
 window.onblur=()=>{bench.fingers.clear();pilot.keys.clear();down=null;pilot.points.clear()}
 document.onvisibilitychange=()=>{last=0;snd.silence(document.hidden||paused||!started);}
 document.addEventListener('focusin',wake);document.addEventListener('pointermove',wake)
 window.onkeydown=e=>{
  if(!started)return
  wake();if(e.code==='Escape'){
   if(clean)cleanse(false);else if(drawer)drawerOpen();else if(bench.visible)bench.close();else if(bench.slide)bench.endStudy();else if(bench.incident)bench.stop();else if(tool)instrument();else exit()
   return
  }
  if(e.code==='KeyG'&&!e.repeat){bench.photo();return}
  if(e.code==='KeyB'&&!e.repeat){$('bench').click();return}
  if(bench.slide){
   if(e.code==='KeyI'&&!e.repeat)$('measure').click()
   if(e.code==='KeyJ'&&bench.measureTime!=null&&!e.repeat)bench.mark(innerWidth/2,innerHeight/2)
   if(e.code==='KeyH')cleanse(!clean)
   if(e.code==='KeyM')$('mute').click()
   if(e.code==='Equal'||e.code==='Minus')bench.zoom(e.code==='Equal'?1.3:1/1.3)
   if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();togglePause()}
   return
  }
  if(bench.incident){
    if(e.code==='Digit1'||e.code==='Digit2'){if(!e.repeat)bench.answer(+e.key-1);return}
    if(['KeyE','KeyX','KeyT','KeyL'].includes(e.code)||/^[1-9]$/.test(e.key))return
  }
  // Keep native cursor/arrow controls for form elements, but a previous
  // slider adjustment must never swallow a knock or the film/lab shortcut.
  if(e.target.matches('input,select')&&!['KeyH','KeyM','KeyF','KeyK','KeyE','KeyT','KeyX','KeyL'].includes(e.code))return
  if(e.code==='Space'&&e.target.tagName==='BUTTON')return
  if(['KeyW','KeyA','KeyS','KeyD','KeyR','KeyC','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Minus','Equal'].includes(e.code)){
    e.preventDefault();pilot.keys.add(e.code);m.lastMove=t;return
  }
  if(e.repeat)return
  if(e.key==='?'){drawerOpen('helpPanel');return}
  if(e.code==='KeyH'){cleanse(!clean);return}
  if(e.code==='Backquote'){hide('stats',!$('stats').hidden);return}
  if(e.code==='KeyP'&&debug){speed=speed===1?.25:1;return}
  if(!bench.incident&&(e.key==='['||e.key===']')){
    const i=clamp(state.act+(e.key==='['?-1:1),0,m.original?7:chapters.length-1)
    forwardTo(times[i]);return
  }
  if(/^[1-9]$/.test(e.key)){forwardTo(times[+e.key-1]);return}
  let btn={KeyK:'tap',KeyX:'macro',KeyL:'lamp',KeyF:'full',KeyE:'mode',KeyT:'scan',KeyM:'mute',Space:'play',Home:'home'}[e.code]
  if(btn){e.preventDefault();$(btn).click()}
 }
 window.onkeyup=e=>pilot.keys.delete(e.code)
 window.onresize=()=>{pace.resize();wake()}
}
function init(){
 try{
  w=new World($('field'));pilot=new Pilot(w);pace=new Cadence(w);paint=new Pigment(w.optics)
  bench=new Bench({w,pilot,pace,snd,m,view:override,toggle:toggleLab,clear(){drawerOpen();instrument()},pause:togglePause,clearMemory:resetLearning,wake,msg,get state(){return state},get t(){return t},get lab(){return inLab},get paused(){return paused}})
  wire()
  // Warm material families once, outside the viewer's timeline.
  const warmState=memory()
  for(let k of [154,231,389,427,489,562,628,685,745,875,63]){let s=conduct(k,k,warmState);w.draw(s,warmState,override)}
  hide('stats',!opts.has('stats'));$('night').disabled=$('enter').disabled=$('labStart').disabled=$('sequel').disabled=false
  $('enter').textContent=partTwo()?'After the birth →':'Start film  →'
  if(partTwo()){
    $('sequel').textContent='Full film · 15:15 →'
    $('study').textContent='Second breath · 05:00'
    document.title='Second Breath · LACUNA / 07 — Jez237'
  }
  $('load').textContent='Sound on entry. Exit at any time with Esc.'
  if(debug)window.qa={bench,w,pilot,snd,pace,m,seek,render,tap,enter,exit,toggleLab,togglePause,get s(){return state},get lab(){return inLab},get wall(){return [startWall,finishWall]},get ended(){return ended},get speed(){return speed},set speed(v){speed=v},
   inspect(f,settings={}){
    seek(f);Object.assign(m,settings);paused=true;snd.silence(true);cleanse(true);render()
   }}
  ready=true;requestAnimationFrame(frame)
 }catch(e){$('load').textContent='WebGL 2 could not start. Enable hardware acceleration and reload.';console.error(e)}
}
requestAnimationFrame(()=>requestAnimationFrame(init))
