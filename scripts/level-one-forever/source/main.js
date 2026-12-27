import {confirm as confirmMovement} from './continuity.js'
import {PresentationClock} from './cadence.js'
import {macroMenu} from './macro.js'
import {macroLimit} from './lens.js'
import {Screen} from './screen.js'
import {Journey,clamp,approach,eras,starCount,captions,secretData,getTrial,getLesson,validProgress} from './world.js'
import {Mixer} from './audio.js'
import {MediaMixer} from './media.js'
import sounds from './sounds.json'
const $=id=>document.getElementById(id),body=document.body
const icon=id=>'<svg aria-hidden="true"><use href="#i-'+id+'"/></svg>'
const storage={
  read(key){try{return JSON.parse(localStorage.getItem('lof.'+key))}catch{return null}},
  put(key,value){try{localStorage.setItem('lof.'+key,JSON.stringify(value))}catch{}}
}
const letters={
  F:['11111110','11111110','11000000','11000000','11111100','11111100','11000000','11000000','11000000','11000000','11000000'],
  O:['01111110','11111111','11000011','11000011','11000011','11000011','11000011','11000011','11000011','11111111','01111110'],
  R:['11111110','11111111','11000011','11000011','11111111','11111110','11111000','11011100','11001110','11000111','11000011'],
  E:['11111111','11111111','11000000','11000000','11111110','11111110','11000000','11000000','11000000','11111111','11111111'],
  V:['11000011','11000011','11000011','11000011','11000011','11000011','11000011','01100110','01111110','00111100','00011000']
}
let word=''
for(let [i,letter] of [...'FOREVER'].entries())letters[letter].forEach((row,y)=>[...row].forEach((pixel,x)=>{if(pixel==='1')word+='M'+(x+i*9)+' '+y+'h1v1h-1z'}))
$('word').setAttribute('viewBox','0 0 62 11')
$('word').innerHTML='<path d="'+word+'"/>'
$('abilities').innerHTML=eras.map((e,i)=>'<div style="--c:'+e.color+'">'+icon(e.mark)+'<span><strong>'+(i+1)+' · '+e.name+' &nbsp; '+e.ability+'</strong>'+e.hint+'</span></div>').join('')
$('ticks').innerHTML=eras.map((e,i)=>'<button type="button" class="tick" title="'+e.year+' · '+e.ability+' ('+(i+1)+')" aria-label="'+e.name+', '+e.ability+'" data-id="'+i+'">'+e.name+'</button>').join('')
const ticks=[...$('ticks').children]
for(const el of [$('earlier'),$('later')])el.innerHTML=eras.map((e,i)=>'<option value="'+i+'">'+e.name+'</option>').join('')
const coarse=matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>0
const prefs={blur:true,mute:false,voice:true,subs:true,music:true,quality:'auto',touch:coarse,reduce:matchMedia('(prefers-reduced-motion: reduce)').matches,...storage.read('prefs')}
const audio=window.AudioContext||window.webkitAudioContext?new Mixer(prefs):new MediaMixer(prefs)
const sea=$('sea')
let game=new Journey(),lastSave=storage.read('progress')
let booting=true,requested=false,queuedJump=false,pendingEra=null
let d,helpKey='',hintKey='',hudKey='',quoteUntil=0,toastUntil=0,foundUntil=0,acc=0,paused=false,inspect=false,ending=false,pressed=false
let menu=$('menu'),activeKeys=new Set(),pointers=new Map(),looking=new Map(),buttonMap=new Map(),dragging=false
let lastLoop=performance.now(),recent=[],stageReady=false,now=0,previousStep=0,restartArmed=0
const STEP=1/120
const presentation=new PresentationClock()
const gamepad={axis:0,jump:false,prev:{},active:false}
function fail(msg){$('message').hidden=false;$('message').textContent=msg}
try{d=new Screen(sea)}catch(e){fail('The display could not start. Enable hardware acceleration and reload.');throw e}
const macro=macroMenu(d,()=>game,subject,timeline)
function resize(){
  const v=d.view
  const subject=v.pin&&v.zoom<=1.0001*macroLimit(v.pin,d.aspect)
  const limit=subject?macroLimit(v.pin,d.aspect):inspect?zoomLimit(d.aspect):1
  d.size(innerWidth,innerHeight)
  if(inspect){
    // Keep wide establishing shots wide and preserve the closest setting across a phone rotation.
    const next=subject?macroLimit(v.pin,d.aspect):zoomLimit(d.aspect)
    const ratio=clamp((v.zoom-2.1)/(limit-2.1),0,1)
    if(v.zoom>2.1)v.zoom=2.1+ratio*(next-2.1)
  }
}
function setup(){
  body.classList.toggle('touch',prefs.touch)
  $('sound').innerHTML=icon(prefs.mute?'mute':'volume')
  $('sound').setAttribute('aria-pressed',String(!prefs.mute))
  d.quality=prefs.quality;d.view.reduce=prefs.reduce;d.view.blur=prefs.blur;resize()
  audio.settings()
  for(let name of ['voice','subs','music','touch','blur','reduce'])$(name).checked=prefs[name]
  $('quality').value=prefs.quality
  $('resumeSave').hidden=!(validProgress(lastSave)&&(lastSave.far>=8||lastSave.stars||lastSave.falls))
  $('resumeSave').textContent=lastSave?.phase==='end'?'Revisit':'Continue'
}
function save(){
  if(game.phase==='start'||(game.phase==='out'&&game.far<8&&!game.stars&&!game.falls))return
  lastSave=game.save();storage.put('progress',lastSave)
}
function wake(){if(!paused)audio.wake()}
function start(){
  if(paused||inspect)return
  wake()
  if(booting){requested=true;return}
  if(game.phase==='start')game.start()
}
function hop(){
  if(booting)queuedJump=true
  else game.jump()
}
function readyToPlay(){
  if(!booting)return
  booting=false;body.classList.remove('booting')
  lastLoop=performance.now();acc=0
  if(requested&&!paused){
    start()
    if(pendingEra)select(...pendingEra)
    if(queuedJump)game.jump()
  }
}
function goAgain(keep=false){
  let before=game.stars
  game=new Journey()
  if(keep)game.stars=before
  if(paused)pause(false)
  if(inspect)lens(false)
  d.view.reset();audio.reset()
  timeline(false)
  hidePopups()
  ending=false;setEnd(false)
  clearInput()
  if(keep){start();game.setEra(4,'dial');save()}
  else {storage.put('progress',null);lastSave=null;setup()}
  d.view.frame(game,d.aspect,0,true)
  hudKey=helpKey='';updated()
}
function setEnd(shown){
  ending=game.phase==='end'
  if(shown)timeline(false)
  $('finish').hidden=!shown
  $('showEnd').hidden=!ending||shown
  if(ending){
    const n=starCount(game.stars),mins=Math.floor(game.elapsed/60),sec=Math.floor(game.elapsed%60)
    $('results').textContent=(n===5?'All five stars':n+' of 5 stars')+'  ·  '+game.jumps+' jumps  ·  '+mins+':'+String(sec).padStart(2,'0')
    $('explore').textContent=n===5?'Explore again':'Hunt for stars'
  }
}
function clearInput(){
  activeKeys.clear();pointers.clear();looking.clear()
  for(let el of [$('left'),$('right'),$('jump')])el.classList.remove('down')
  gamepad.axis=0;gamepad.jump=false
}
function hidePopups(){
  quoteUntil=toastUntil=foundUntil=0
  $('quote').hidden=true
  $('eraTitle').classList.remove('active');$('earned').classList.remove('active')
  $('help').hidden=true
}
function page(name){
  for(let [i,p] of ['guide','journal','settings'].entries()){
    $(p).hidden=name!==p
    $(['guideTab','starTab','prefsTab'][i]).setAttribute('aria-pressed',String(name===p))
  }
  $('clues').innerHTML=secretData.map((a,i)=>{
    const got=game.stars>>i&1
    return '<div style="--c:'+(got?'#ffcd64':'#6a7682')+'">'+icon('star')+'<span><strong>'+(got?a.name:'Star '+(i+1))+'</strong>'+a.clue+'</span></div>'
  }).join('')
}
function pause(value=true,tab='guide'){
  if(value)cleanView(false)
  clearInput()
  paused=value
  if(value)d.rest()
  body.classList.toggle('paused',value)
  if(value){
    restartArmed=0;$('restart').textContent='Start over'
    $('menuTitle').textContent=game.phase==='start'?'Level One, Forever':'Paused'
    $('continue').textContent=game.phase==='start'?'Back':'Resume'
    page(tab)
    if(!menu.open)menu.showModal()
    audio.pause(true)
  }else{
    menu.close()
    audio.pause(false)
    lastLoop=performance.now();acc=0;document.activeElement?.blur()
  }
}
function divider(value){
  let v=d.view
  v.divider=clamp(value,.02,.98)
  $('divider').style.left=(v.divider*100)+'%'
  $('divider').setAttribute('aria-valuenow',String(Math.round(v.divider*100)))
}
function pair(left,right){
  let v=d.view
  v.sideL=left;v.sideR=right
  $('earlier').value=String(left);$('later').value=String(right)
}
function compare(show){
  const v=d.view
  if(show){
    if(d.loaded<5||d.error||!inspect)return
    timeline(false)
    macro.leave()
    v.orbit=v.pitch=0
    pair(game.past===4?0:game.past,4)
    divider(.4)
  }
  v.compare=show
  body.classList.toggle('comparing',show)
  $('compare').setAttribute('aria-pressed',String(show))
  $('pair').hidden=$('divider').hidden=!show
}
function timeline(show){
  if(show&&d.view.compare)compare(false)
  body.classList.toggle('showTimeline',show)
  $('timelineSwitch').setAttribute('aria-pressed',String(show))
  if(show&&ending&&!inspect)setEnd(false)
}
function subject(id){
  const v=d.view
  v.manualFocus=false;v.subject=id;v.pitch=v.orbit=v.peekX=v.peekY=0
  const frame=Math.max(25,50.5/d.aspect)
  const target=Math.max([3.83,2.59,7.12,5.61][id],[5.11,2.38,4.22,8.84][id]/d.aspect)
  v.zoom=clamp(frame/target,2.15,19.5)
  $('subject').textContent=['Eye','Keeper','Tower','Houses'][id]+' ›'
  $('subject').setAttribute('aria-label','Show '+['keeper','lighthouse','village','eye'][id]+' close-up')
}
function cleanView(on){
  const back=$('restoreView')
  if(on===!back.hidden)return
  if(on)macro.hide()
  body.classList.toggle('clear-view',on)
  back.hidden=!on
  if(on)back.focus({preventScroll:true})
}
function lens(on){
  cleanView(false)
  macro.leave()
  compare(false)
  inspect=on;d.view.fixed=on;body.classList.toggle('inspecting',inspect)
  timeline(false)
  body.classList.remove('panning')
  $('pan').setAttribute('aria-pressed','false')
  $('glass').hidden=!on;$('inspect').setAttribute('aria-pressed',String(on))
  clearInput()
  $('subject').hidden=game.phase!=='end'
  if(on){if(game.phase==='end')subject(0);else d.view.zoom=d.aspect<.78?3.45:2.65}
  else d.view.reset()
  macro.update()
  document.activeElement?.blur()
}
function zoomLimit(aspect){
  if(d.view.pin)return macroLimit(d.view.pin.detail||d.view.pin,aspect)
  if(game.phase!=='end')return Math.max(15.9,14.7/aspect)
  const i=d.view.subject
  const minimumHeight=Math.max([.568,.72,.69,.406][i],[.467,.695,.59,.329][i]/aspect)
  return Math.max(25,50.5/aspect)/minimumHeight
}
function zoom(f){
  if(!inspect)lens(true)
  d.view.zoom=clamp(d.view.zoom*f,.67,zoomLimit(d.aspect))
}
function closest(){
  if(!inspect)lens(true)
  if(d.view.pin?.detail)return macro.dive(true)
  d.view.zoom=zoomLimit(d.aspect)
}
function select(v,mode='dial'){
  if(d.view.compare)compare(false)
  macro.leave()
  if(!inspect)start()
  if(booting){pendingEra=[v,mode];return}
  game.setEra(v,mode)
  updated()
}
function travelDir(){
  let axis=0
  const has=id=>Array.from(pointers.values()).includes(id)
  if(activeKeys.has('KeyA')||activeKeys.has('ArrowLeft')||has('left'))axis--
  if(activeKeys.has('KeyD')||activeKeys.has('ArrowRight')||has('right'))axis++
  return {axis:axis||gamepad.axis,held:has('jump')||activeKeys.has('Space')||activeKeys.has('ArrowUp')||activeKeys.has('KeyW')||gamepad.jump}
}
function fullscreen(){
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
  else document.documentElement.requestFullscreen?.().catch(()=>{})
}
function buttons(){
  const on=(id,cb)=>$(id).addEventListener('click',ev=>{ev.currentTarget.blur();cb(ev)})
  on('begin',start)
  on('resumeSave',()=>{if(!lastSave)return;wake();game.restore(lastSave);d.view.frame(game,d.aspect,0,true)})
  on('inspect',()=>lens(!inspect));on('lensBack',()=>lens(false))
  on('clearView',()=>cleanView(true));on('restoreView',()=>cleanView(false))
  on('timelineSwitch',()=>timeline(!body.classList.contains('showTimeline')))
  on('lightSwitch',()=>{game.aurora=!game.aurora;hudKey=''})
  on('subject',()=>{macro.leave();subject((d.view.subject+1)%4)})
  on('compare',()=>compare(!d.view.compare))
  for(const name of ['earlier','later'])$(name).onchange=()=>{
    const v=d.view,k=Number($(name).value)
    if(name==='earlier')pair(k,k===v.sideR?v.sideL:v.sideR)
    else pair(k===v.sideL?v.sideR:v.sideL,k)
    $(name).blur()
  }
  $('divider').addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();e.stopPropagation();divider(d.view.divider+(e.key==='ArrowLeft'?-.025:.025))
    }
  })
  on('pan',()=>{$('pan').setAttribute('aria-pressed',String(body.classList.toggle('panning')))})
  on('lensLess',()=>zoom(1/1.31));on('lensMore',()=>zoom(1.31))
  const more=$('lensMore')
  let pressTimer
  const release=()=>clearTimeout(pressTimer)
  more.addEventListener('pointerdown',event=>{
    if(event.button!==0||!event.isPrimary)return
    release()
    pressTimer=setTimeout(()=>{if(inspect&&!paused)closest()},413)
  })
  for(const type of ['pointerup','pointerleave','pointercancel','lostpointercapture'])more.addEventListener(type,release)
  addEventListener('blur',release)
  on('full',fullscreen)
  if(!document.fullscreenEnabled)$('full').hidden=true
  document.addEventListener('fullscreenchange',()=>{
    $('full').innerHTML=icon(document.fullscreenElement?'contract':'expand')
    $('full').setAttribute('aria-label',document.fullscreenElement?'Exit fullscreen':'Enter fullscreen')
    resize()
  })
  on('sound',()=>{prefs.mute=!prefs.mute;wake();setup();storage.put('prefs',prefs)})
  on('pause',()=>pause(true));on('close',()=>pause(false));on('continue',()=>pause(false))
  on('stars',()=>pause(true,'journal'));on('guideTab',()=>page('guide'));on('starTab',()=>page('journal'));on('prefsTab',()=>page('settings'))
  on('restart',()=>{
    if(game.phase==='start'&&!validProgress(lastSave)||restartArmed>performance.now()){goAgain();return}
    restartArmed=performance.now()+3800
    $('restart').textContent='Confirm restart'
  })
  menu.addEventListener('cancel',e=>{e.preventDefault();pause(false)})
  for(const name of ['touch','blur','reduce','music','voice','subs','quality']){
    $(name).onchange=()=>{
      prefs[name]=name==='quality'?$(name).value:$(name).checked
      if(name==='voice'&&!prefs.voice&&audio.narrator)try{audio.narrator.stop()}catch{}
      storage.put('prefs',prefs);setup()
    }
  }
  on('replay',()=>goAgain(false));on('explore',()=>goAgain(true));on('ride',()=>setEnd(false))
  on('showEnd',()=>setEnd(true))
  // Secondary fingers don't dispatch click. Respond to each contact on its own.
  const instant=(el,fn)=>{
    el.addEventListener('pointerdown',event=>{
      if(event.button!==0)return
      event.preventDefault();fn()
    })
    el.addEventListener('click',event=>{if(event.detail===0)fn();el.blur()})
  }
  instant($('auto'),()=>select(game.age,'auto'))
  instant($('borrow'),()=>game.borrow())
  ticks.forEach((el,i)=>instant(el,()=>select(i)))
  const slider=$('slider')
  let scrubId=-1
  function scrub(ev){
    if(scrubId!==ev.pointerId)return
    ev.preventDefault()
    const rect=$('fill').parentElement.getBoundingClientRect()
    const value=clamp((ev.clientX-rect.left)/rect.width*4,0,4)
    const near=Math.round(value)
    slider.value=String(Math.abs(near-value)<.125?near:value)
    select(Number(slider.value),'scrub')
  }
  slider.addEventListener('pointerdown',ev=>{
    if(scrubId>=0||ev.button!==0)return
    ev.preventDefault();dragging=true;scrubId=ev.pointerId;slider.setPointerCapture(ev.pointerId);scrub(ev)
  })
  slider.addEventListener('pointermove',scrub)
  slider.addEventListener('input',()=>{if(!dragging)select(Number(slider.value),'scrub')})
  function done(ev){
    if(scrubId!==ev.pointerId)return
    scrubId=-1;dragging=false;slider.blur()
  }
  for(let n of ['pointercancel','pointerup','lostpointercapture'])slider.addEventListener(n,done)
  slider.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();select(clamp(game.past+(e.key==='ArrowRight'?1:-1),0,4))}
  })
  for(let id of ['left','right','jump']){
    let el=$(id)
    el.addEventListener('pointerdown',e=>{
      if(paused||inspect)return
      e.preventDefault();start();el.setPointerCapture(e.pointerId)
      pointers.set(e.pointerId,id);el.classList.add('down')
      if(id==='jump')hop()
    })
    function release(e){
      pointers.delete(e.pointerId)
      if(!Array.from(pointers.values()).includes(id))el.classList.remove('down')
    }
    for(let type of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(type,release)
  }
}
function keyboard(e,down){
  const code=e.code
  if(!down){activeKeys.delete(code);return}
  if(e.metaKey||e.ctrlKey||e.altKey||paused)return
  if(e.target.tagName==='SELECT'||e.target===$('slider')||e.target.tagName==='BUTTON'&&['Enter','Space'].includes(code))return
  const keys=['KeyA','KeyD','KeyW','Space','ArrowRight','ArrowLeft','ArrowUp']
  if(keys.includes(code))e.preventDefault()
  if(e.repeat)return
  if(inspect&&!$('restoreView').hidden){
    e.preventDefault();cleanView(false)
    if(code==='Escape'||code==='KeyH')return
  }else if(inspect&&code==='KeyH'){e.preventDefault();cleanView(true);return}
  if(code==='Escape'&&macro.open()){e.preventDefault();macro.hide(true);return}
  if(code==='KeyX'&&game.goal===4&&game.phase!=='start'&&game.phase!=='reveal'&&!d.error){
    e.preventDefault()
    if(!inspect)lens(true)
    macro.toggle(true)
    return
  }
  if(code==='Escape'||code==='KeyP'){e.preventDefault();if(inspect)lens(false);else pause(true);return}
  if(code==='KeyB'){if(!inspect)game.borrow();return}
  if(code==='KeyM'){$('sound').click();return}
  if(code==='KeyF'){fullscreen();return}
  if(code==='KeyV'&&inspect){e.preventDefault();macro.dive();return}
  if(code==='KeyZ'){if(e.shiftKey)closest();else lens(!inspect);return}
  if(code==='KeyC'){if(!inspect)lens(true);compare(!d.view.compare);return}
  if(code==='KeyJ'){pause(true,'journal');return}
  if(code==='Equal'||code==='NumpadAdd'){zoom(1.18);return}
  if(code==='Minus'||code==='NumpadSubtract'){zoom(.85);return}
  if(code==='Enter'&&game.phase==='start'){start();return}
  if(code==='KeyQ'||code==='KeyE'){select(clamp(game.past+(code==='KeyE'?1:-1),0,4));return}
  if(/^Digit[1-5]$/.test(code)){select(Number(code[5])-1);return}
  if(code==='Digit0'){select(game.age,'auto');return}
  if(keys.includes(code)){
    if(inspect){lens(false);return}
    start();activeKeys.add(code)
    if(['Space','ArrowUp','KeyW'].includes(code))hop()
  }
}
function touchCamera(){
  let focusTap=null
  const reticle=document.createElement('i')
  reticle.id='focusMark';reticle.setAttribute('aria-hidden','true')
  document.body.appendChild(reticle)
  const len=()=>{let [a,b]=[...looking.values()];return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0}
  sea.addEventListener('pointerdown',e=>{
    if(paused)return
    e.preventDefault()
    if(game.phase==='start'&&!inspect){start();return}
    if(d.view.compare&&looking.size===0)divider(e.clientX/innerWidth)
    focusTap=inspect&&!looking.size&&!d.view.compare&&d.view.blur&&game.era>3.5&&d.quality!=='light'?{x:e.clientX,y:e.clientY,id:e.pointerId}:null
    sea.setPointerCapture(e.pointerId)
    looking.set(e.pointerId,{x:e.clientX,y:e.clientY})
    if(!inspect&&looking.size>=2){const m=new Map(looking);lens(true);looking=m}
  })
  sea.addEventListener('pointermove',e=>{
    let a=looking.get(e.pointerId);if(!a)return
    const old=len(),dx=e.clientX-a.x,dy=e.clientY-a.y
    if(focusTap&&Math.hypot(e.clientX-focusTap.x,e.clientY-focusTap.y)>5)focusTap=null
    looking.set(e.pointerId,{x:e.clientX,y:e.clientY})
    if(!inspect&&!prefs.touch&&Math.hypot(dx,dy)>2){const m=new Map(looking);lens(true);looking=m}
    if(inspect){
      let v=d.view
      if(looking.size>=2&&old>10)zoom(len()/old)
      else if(v.compare)divider(e.clientX/innerWidth)
      else if(game.era>2.5&&!e.shiftKey&&!body.classList.contains('panning')){
        v.orbit=clamp(v.orbit-dx*.006,-1.31,1.31);v.pitch=clamp(v.pitch+dy*.004,-.29,.83)
      }else{
        v.panBy(-dx/innerWidth,dy/innerHeight,game.phase==='end')
      }
    }
  })
  sea.addEventListener('pointerup',e=>{
    if(!focusTap||e.pointerId!==focusTap.id||!inspect||!looking.has(e.pointerId))return
    focusTap=null
    const v=d.view
    v.focusX=e.clientX/innerWidth;v.focusY=1-e.clientY/innerHeight;v.manualFocus=true
    reticle.style.left=e.clientX+'px';reticle.style.top=e.clientY+'px'
    reticle.animate?.([{opacity:1,transform:'scale(1.26)'},{opacity:1,transform:'scale(.86)',offset:.26},{opacity:0,transform:'scale(.86)'}],{duration:655})
  })
  for(let name of ['pointerup','pointercancel','lostpointercapture'])sea.addEventListener(name,e=>looking.delete(e.pointerId))
  sea.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(clamp(-e.deltaY*.00142,-.42,.42)))},{passive:false})
  sea.addEventListener('dblclick',()=>lens(!inspect))
}
function pad(){
  if(!navigator.getGamepads)return
  let p
  try{p=Array.from(navigator.getGamepads()).find(g=>g&&g.connected!==false)}
  catch{p=null}
  if(!p){gamepad.axis=0;gamepad.jump=false;gamepad.prev={};return}
  let hit=i=>p.buttons[i]?.pressed,down=i=>hit(i)&&!gamepad.prev[i]
  if(down(9)){
    if(inspect)lens(false)
    else if(!paused&&game.phase==='start')start()
    else pause(!paused)
  }
  if(!paused&&!inspect){
    const a=hit(14)?-1:hit(15)?1:p.axes[0]||0
    gamepad.axis=Math.abs(a)>.22?Math.sign(a)*clamp(Math.abs(a)*1.21,0,1):0
    if(gamepad.axis||down(0))start()
    gamepad.jump=!!hit(0)
    if(down(0))hop()
    if(down(4))select(clamp(game.past-1,0,4))
    if(down(5))select(clamp(game.past+1,0,4))
    if(down(2))game.borrow()
    if(down(3))select(game.age,'auto')
  }
  gamepad.prev=p.buttons.map(x=>x.pressed)
}
function events(){
  for(const e of game.events){
    audio.handle(e,game)
    if(e.type==='save'||e.type==='end')save()
    if(e.type==='end')setEnd(true)
    if(e.type==='reveal'||e.type==='bell'){hidePopups();d.view.reset();timeline(false)}
    if(e.type==='voice'&&e.id==='touch')timeline(false)
    if(e.type==='secret'){
      let n=starCount(game.stars)
      $('earned').innerHTML='<span>Star '+n+' / 5</span><strong>'+secretData[e.i].name+'</strong>'
      foundUntil=game.time+2.31
    }
    if(e.type==='era'&&!e.scrub&&game.phase==='out'){
      const q=eras[e.value]
      $('eraTitle').innerHTML='<span>'+q.year+'</span><strong>'+q.name+'</strong><em>'+q.ability+'</em>'
      toastUntil=game.time+(e.story?1.89:1.02)
    }
    if(e.type==='voice'){
      $('quote').textContent=captions[e.id]
      quoteUntil=game.time+sounds[e.id]+.41
    }
    if(e.type==='respawn')d.view.frame(game,d.aspect,0,true)
  }
  game.events.length=0
}
function guidance(){
  const h=game.hero,q=getTrial(game),x=h.x
  if(game.phase==='home')return quoteUntil>game.time?null:['Back at the beginning','Jump onto the first square.']
  if(game.phase!=='out')return null
  if(q){
    if(h.glide&&x>251||h.dive)return null
    let action=['Cross the broken span.','Climb the high wall.','Catch the updraft.','Break the bronze seal.'][q.key]
    if(game.active===q.key){
      action=['Jump near the edge and keep moving right.','Press jump again at the top of your arc.','Hold jump all the way across.','Stand on the disc. Jump and tap jump again.'][q.key]
      return [eras[q.key].ability,action]
    }
    if(game.misses[q.key]>0)action=q.hint
    return ['',action,eras[q.key].ability]
  }
  if(x<4.6&&game.age===0&&game.t>.55)return ['Jump the square',prefs.touch?'Hold → and tap ↑.':'Hold → and press Space.']
  const lesson=getLesson(game)
  if(lesson){
    if(h.glide||h.dive||h.jumps===2)return null
    if(game.active!==lesson.key)return ['',lesson.label,eras[lesson.key].ability]
    return [eras[lesson.key].ability,lesson.hint]
  }
  if(x>169&&x<181&&game.wheel&&game.mill<1)return ['Bridge rising','Follow the wheel.']
  if(x>282)return ['The last bell','Walk under the bell.']
  return null
}
let sliderValue=-2
function updated(){
  const s=game,e=eras[s.past]
  const key=[s.phase,s.past,s.auto,s.stars,s.age,s.gates,s.era===0,s.borrowed].join(',')
  if(key!==hudKey){
    hudKey=key
    body.dataset.phase=s.phase;body.style.setProperty('--accent',e.color)
    body.classList.toggle('mono',s.era===0)
    $('count').textContent=starCount(s.stars)+' / 5'
    $('objective').textContent=s.phase==='out'?'Ring the far bell →':s.phase==='return'?'Ride the wind · Hold jump to climb':s.phase==='home'?'Wake the square':''
    body.dataset.era=String(s.past)
    $('lightSwitch').hidden=!(s.phase==='end'&&s.stars===31&&s.past===4)
    $('lightSwitch').innerHTML=icon(s.aurora?'sun':'moon')
    $('lightSwitch').setAttribute('aria-label',s.aurora?'Show sunrise':'Show northern lights')
    $('auto').setAttribute('aria-pressed',String(s.auto))
    ticks.forEach((t,i)=>t.setAttribute('aria-pressed',String(i===s.past)))
    $('slider').setAttribute('aria-valuetext',e.name+' · '+eras[s.active].ability)
    body.classList.toggle('borrowing',s.borrowed>=0)
    ticks.forEach((tick,i)=>tick.classList.toggle('borrowed',s.borrowed===i))
  }
  if(s.era!==sliderValue){
    sliderValue=s.era
    const f=s.era/4*100+'%'
    $('thumb').style.left=f;$('fill').style.width=f
    if(!dragging)$('slider').value=String(s.era)
  }
  const msg=guidance()
  const nk=JSON.stringify(msg)
  if(helpKey!==nk){
    helpKey=nk;$('help').hidden=!msg
    if(msg){
      $('help').querySelector('b').textContent=msg[0]
      $('help').querySelector('span').textContent=msg[1]
      $('borrow').hidden=!msg[2];$('borrow').textContent=msg[2]?(prefs.touch?'':'B · ')+'Borrow '+msg[2].toLowerCase():''
    }
  }
  const compact=d.height<=550||d.width<610
  $('eraTitle').classList.toggle('active',s.time<toastUntil&&s.time>=foundUntil&&(!compact||!msg))
  if(msg&&$('help').hidden!==(compact&&s.time<foundUntil))$('help').hidden=compact&&s.time<foundUntil
  $('earned').classList.toggle('active',s.time<foundUntil)
  const caption=!(prefs.subs&&s.time<quoteUntil),unavailable=d.loaded<5||!!d.error
  if($('quote').hidden!==caption)$('quote').hidden=caption
  if($('compare').hidden!==unavailable)$('compare').hidden=unavailable
  if(inspect){
    macro.update()
    const label=$('glass').firstElementChild
    const hint=s.era>3.5&&d.view.blur&&!d.view.compare&&d.quality!=='light'?'Drag to look · Tap to focus':'Drag to look · Scroll or pinch to zoom'
    if(label.textContent!==hint)label.textContent=hint
  }
  const loading=s.goal>=2.58&&!d.stages[Math.round(s.goal)]
  if($('lensLabel').hidden===loading)$('lensLabel').hidden=!loading
  if(loading&&d.error&&$('lensLabel').textContent!=='3D unavailable · Pixel mode')$('lensLabel').textContent='3D unavailable · Pixel mode'
}
function frame(ts){
  requestAnimationFrame(frame)
  if(!document.hidden)d.cadence.pulse(ts,!inspect&&game.era<3.4)
  if(!paused&&!document.hidden&&game.phase!=='start'&&d.reconcile(advance))return
  advance(ts)
}
function advance(ts,shown){
  const raw=Math.max(0,ts-lastLoop)/1e3
  lastLoop=Math.max(ts,lastLoop)
  pad()
  if(paused||document.hidden)return
  const inPlay=!inspect&&d.presented&&game.phase!=='start'&&game.phase!=='end'
  // Only carry forward steps the rendering worker actually showed. The
  // oldest input supplies those steps. A new jump belongs to the next one.
  let elapsed=raw
  if(inspect&&shown?.camera&&d.view.pin&&shown.start===game.time){
    // Use the delivered pose as a starting point. Preserve new camera
    // controls, focus and target, including a drag during a long task.
    Object.assign(d.view,shown.camera)
    elapsed=Math.min(raw,d.cadence.step*.001)
  }else if(!inspect&&confirmMovement(game,d.view,d.aspect,shown)){
    elapsed=Math.min(raw,d.cadence.step*.001)
  }
  const dt=presentation.advance(elapsed,d.rendered,d.cadence.step,inPlay)
  if(import.meta.env.DEV){
    recent.push([ts,raw*1e3,game.hero.x,game.era,game.phase])
    if(recent.length>9600)recent.shift()
  }
  if(!inspect){
    acc+=dt
    const {axis,held}=travelDir()
    d.view.move=axis;d.view.held=held
    for(;acc>=STEP;acc-=STEP)game.tick(STEP,axis,held)
  }else game.era=approach(game.era,game.goal,dt*game.rate)
  // Day and night can change while the keeper and camera stay put.
  d.view.lighting=inspect&&game.phase==='end'&&game.light(dt,true)
  events();updated()
  audio.sync(game)
  d.draw(game,dt,false,raw)
}
setup();buttons();touchCamera()
audio.prepare()
addEventListener('resize',resize)
addEventListener('keydown',e=>keyboard(e,true))
addEventListener('keyup',e=>keyboard(e,false))
addEventListener('blur',clearInput)
addEventListener('pagehide',save)
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){d.rest();save();clearInput();audio.pause(true);if(['out','return','home','reveal'].includes(game.phase)&&!paused)pause()}
  else if(!paused){lastLoop=performance.now();audio.pause(false)}
})
sea.addEventListener('webglcontextlost',ev=>{ev.preventDefault();if(game.phase!=='start')save();fail('Graphics paused. Reload to resume at your last landing.')})
sea.addEventListener('webglcontextrestored',()=>location.reload())
document.addEventListener('contextmenu',e=>e.preventDefault())
updated();d.draw(game,0,true)
requestAnimationFrame(frame)
d.progress=n=>[...$('startup').children].forEach((el,i)=>el.classList.toggle('lit',i<n))
d.progress(1)
d.load(game).then(()=>{
  stageReady=true;d.progress(5)
  requestAnimationFrame(()=>requestAnimationFrame(readyToPlay))
})
// Slow connections can start playing the tiny monochrome level while artwork streams.
setTimeout(readyToPlay,2650)
if(import.meta.env.DEV){
  window.playtest={get s(){return game},get lens(){return d.view},get r(){return d},get audio(){return audio},get ready(){return stageReady&&!booting},select,recent,goAgain,get paused(){return paused},get inspect(){return inspect}}
}
