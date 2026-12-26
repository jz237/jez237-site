import {DEG,M_SEC,MASS,SPIN,clamp,dot,unit,plus,toDir} from './kerr.js'
import {asView,viewBasis} from './gpu.js'
import {measureRay} from './probe.js'
import {pulsar,findStar} from './sight.js'
import {experimentStage} from './encounter.js'
import {icon,initIcons} from './icons.js'
import {chapterNames,starts,timeText,rad,pointAt} from './course.js'

import {$,all,text,show,pressed} from './dom.js'
import {cueAt,readings} from './guide.js'
import {reel,endings} from './cinema.js'
import {TrialControls} from './trial-controls.js'
import {identify,tags} from './constellation-labels.js'
import {isTrial,names as trials,dualCrossing,dualEnd,stacked,outward} from './experiments.js'
const setIcon=(id,key,title)=>{
  if($(id).dataset.current===key)return
  $(id).dataset.current=key
  $(id).innerHTML=icon(key)
  if(title){$(id).title=title;$(id).setAttribute('aria-label',title)}
}
const setWidth=(el,f)=>{el.style.width=(f*100)+'%'}
const label=(name,value)=>'<div><span>'+name+'</span>'+value+'</div>'
const names={experiments:'Experiments',about:'About the fall',help:'Controls',instruments:'Lab',chapters:'Chapters'}
export class Controls {
  constructor(app){
    this.app=app
    this.v=app.v
    this.audio=app.audio
    this.voice=app.voice
    this.voice.onError=()=>{
      this.voice.enabled=false
      this.voice.captions=true
      this.sync()
      this.note('The narration could not load. Captions are on.')
    }
    initIcons()
    this.panel=null
    this.tab='observe'
    this.pointers=new Map()
    this.mouse={x:.5,y:.5}
    this.keys=new Set()
    this.pad={}
    this.activeAt=performance.now()
    this.probe=false
    this.labels=false
    this.stats=false
    this.hidden=false
    this.burn=0
    this.touch=false
    const v=this.v
    this.trials=new TrialControls(this)
    v.comfort=matchMedia('(prefers-reduced-motion: reduce)').matches
    $('comfort').checked=v.comfort
    const click=(id,fn)=>$(id).addEventListener('click',e=>{this.wake();fn(e);e.currentTarget.blur()})
    const input=(id,fn)=>$(id).addEventListener('input',e=>{fn(e.target.value);this.wake()})
    click('cinema',()=>this.run('cinema'))
    click('short',()=>this.run('crossing'))
    click('long',()=>this.run('film'))
    click('menu',()=>this.home())
    click('explore',()=>{
      this.run('crossing',420,false)
      v.look=rad(0,0,103)
      v.readout=true
      this.note('Drag to look around. Open Lab to fly.')
    })
    click('fall-on',()=>this.run('descent'))
    click('resist',()=>this.run('escape',480,false))
    click('see-out',()=>this.run('station'))
    click('exit-film',()=>this.home())
    click('again',()=>{
      if(v.mode==='escape')this.run('escape',v.escapeStart??undefined,false)
      else if(v.free||v.mode==='lab')this.rejoin()
      else this.run(v.mode,v.range[0])
    })
    click('more',()=>{
      if(v.free||v.mode==='lab'||v.special)this.rejoin()
      else if(v.mode==='crossing'||v.mode==='cinema')this.run('descent')
      else this.run('crossing')
    })
    click('audible',()=>{this.voice.enabled=false;this.sound(true)})
    click('narrate',()=>this.narrate(true))
    click('subtitles',()=>this.captions(!this.voice.subtitles(v)))
    input('narrator',()=>this.narrate($('narrator').checked))
    input('captions',()=>this.captions($('captions').checked))
    input('voice-level',x=>{this.voice.level=+x})
    input('paired',()=>{v.paired=$('paired').checked;this.sync()})
    click('silent',()=>this.sound(false))
    click('play',()=>this.toggle())
    click('full',()=>this.fullscreen())
    click('light',()=>this.change('trueLight'))
    click('sound',()=>this.sound(this.audio.muted))
    click('close',()=>this.open(null))
    click('rejoin',()=>this.rejoin())
    click('face-out',()=>{v.view('out');this.wake()})
    click('drop',()=>this.drop())
    click('follow',()=>v.target())
    for(const el of all('[data-giant]'))el.onclick=()=>this.beginGiant()
    for(const el of all('[data-return]'))el.onclick=()=>this.rejoin()
    for(const el of all('[data-tidal-time]'))el.onclick=()=>this.run('tide',+el.dataset.tidalTime)
    click('escape',()=>this.escape())
    click('reset-fly',()=>this.rejoin())
    click('image',()=>this.save())
    click('link',()=>this.copyLink())
    click('cross',()=>{v.setRadius(v.fall.marks.outer);this.sync();this.note('Outer horizon')})
    click('calibrate',()=>{v.setSpin(SPIN);v.setMass(MASS);this.sync()})
    for(const el of all('[data-open]'))el.onclick=()=>this.open(this.panel===el.dataset.open?null:el.dataset.open)
    for(const el of all('[data-tab]'))el.onclick=()=>this.tabTo(el.dataset.tab)
    for(const el of all('[data-view]'))el.onclick=()=>{v.view(el.dataset.view);el.blur();this.wake()}
    for(const el of all('[data-bind]'))el.onchange=()=>this.change(el.dataset.bind,el.checked)
    for(const el of all('[data-frame]'))el.onclick=()=>this.travel(el.dataset.frame)
    for(const el of all('[data-burn]')){
      const fire=()=>{
        if(v.ended||!v.inFlight)return
        if(v.mode==='escape'){this.trials.stop();this.trials.ignite()}
        this.burn=el.dataset.burn==='forward'?1:-1;v.playing=true
      }
      el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);fire()}
      el.onpointerup=el.onlostpointercapture=el.onpointercancel=el.onblur=()=>{this.burn=0}
      el.onkeydown=e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();fire()}}
      el.onkeyup=e=>{if(e.key===' '||e.key==='Enter')this.burn=0}
    }
    input('quality',q=>{app.quality=q;app.rescale()})
    input('rate',q=>{v.speed=+q})
    input('radius',x=>{v.setRadius(this.minR()*(54/this.minR())**x);this.sync()})
    input('mass',x=>{v.setMass(MASS*10**x);this.sync()})
    input('spin',x=>{text('spin-val',(+x).toFixed(2))})
    $('spin').onchange=()=>{try{v.setSpin(+$('spin').value);this.sync()}catch{v.setSpin(SPIN);this.sync();this.note('Could not find the light path for this spin.')}}
    input('thrust',x=>{v.engine=+x;this.sync()})
    input('probe',()=>{this.probe=$('probe').checked;this.sync()})
    input('labels',()=>{this.labels=$('labels').checked;this.sync()})
    for(const [i,key] of ['music','air','events'].entries())input(key,x=>{this.audio.levels[i]=+x})
    const bar=$('scrub')
    bar.onpointerdown=e=>{this.seeking=true;bar.setPointerCapture(e.pointerId)}
    bar.onpointerup=bar.onlostpointercapture=bar.onpointercancel=()=>{this.seeking=false;bar.blur();this.wake()}
    bar.onpointermove=e=>{
      const rect=bar.getBoundingClientRect(), s=clamp((e.clientX-rect.left)/rect.width,0,1)
      const [a,b]=v.range
      $('scrub-label').style.left=(clamp(s,.04,.96)*100)+'%'
      text('scrub-label',v.mode==='lab'?timeText((b-v.scrubTime(s))*v.scale)+' left':timeText(s*(b-a)))
    }
    input('scrub',x=>{
      const [a,b]=v.range
      v.seek(v.scrubTime(+x))
      this.audio.reset()
      this.app.renderNow=true
    })
    this.input()
    this.makeBookmarks()
    this.sync()
  }
  get title(){return this.app.title}
  minR(){return Math.max(.05,this.v.fall.marks.inner+.0001)}
  note(msg){
    text('notice',msg)
    $('notice').classList.add('show')
    clearTimeout(this.messageTimer)
    this.messageTimer=setTimeout(()=>$('notice').classList.remove('show'),2500)
  }
  wake(){this.activeAt=performance.now();this.hidden=false;document.body.classList.remove('quiet');this.app.renderNow=true}
  run(mode,t,play=true){
    clearTimeout(this.messageTimer)
    $('notice').classList.remove('show')
    if(!this.v.special){
      this.returnTitle=this.app.title
      this.returnLabels=this.labels
    }
    if(mode==='alignment'&&this.v.mode!==mode)this.labels=$('labels').checked=true
    if(this.v.mode==='alignment'&&mode!=='alignment')this.labels=$('labels').checked=!!this.returnLabels
    this.trials.stop()
    if(isTrial(mode))this.tabTo('observe')
    if(!this.audio.muted)this.audio.start().catch(()=>this.sound(false))
    this.wake()
    this.open(null)
    this.app.title=false
    show('finish',false)
    document.body.classList.remove('title')
    this.v.start(mode,t)
    if(readings[mode]&&!this.v.trueLight&&play)this.voice.load()
    this.v.playing=play
    this.v.updateLook(0)
    this.audio.reset()
    this.app.last=null
    this.sync()
    this.app.renderNow=true
    this.app.rescale()
    this.v.updateLook(0)
    $('sky').focus({preventScroll:true})
  }
  async beginGiant(){
    const {v,app}=this
    if(app.frozen||v.mode==='tide')return
    if(!this.audio.muted)this.audio.start().catch(()=>this.sound(false))
    this.open(null)
    this.audio.update(0,false,0,1)
    this.keys.clear()
    this.burn=0
    const active=v.playing
    app.frozen=true
    $('stage').inert=true
    text('star-progress','Releasing the star')
    show('preparing',true)
    try{
      await app.prepareGiant()
      text('star-progress','Tracing the debris')
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
      this.run('tide',0,false)
      app.draw(v.scene())
      app.flush()
      v.playing=true
    }catch(e){
      if(v.mode==='tide')v.closeEncounter()
      v.playing=active
      this.note('The stellar model could not load. Try again.')
      app.giantReady=null
      console.warn(e)
    }finally{
      $('stage').inert=false
      show('preparing',false)
      this.sync()
      app.frozen=false
      app.last=null
      this.wake()
      $('sky').focus({preventScroll:true})
    }
  }
  home(){
    this.open(null)
    this.trials.stop()
    if(this.v.mode==='alignment')this.labels=$('labels').checked=!!this.returnLabels
    if(this.v.special)this.v.closeEncounter()
    this.v.playing=this.v.ended=false
    this.sync()
    this.audio.update(0,false,0,1)
    this.app.title=true
    document.body.classList.add('title')
    this.wake()
    if(!$('finish').hidden)$('cinema').focus({preventScroll:true})
    show('finish',false)
    this.app.rescale()
  }
  rejoin(){
    this.open(null)
    const v=this.v
    if(v.special){
      this.trials.stop()
      if(v.mode==='alignment')this.labels=$('labels').checked=!!this.returnLabels
      if(this.returnTitle&&isTrial(v.mode)){this.home();return}
      v.closeEncounter()
      this.audio.reset()
      this.app.last=null
      this.sync();this.wake()
      return
    }
    if(v.mode==='lab'){
      const watch=clamp(v.t,360,659.98),view=v.camera,a=v.anchor
      this.run(a?.mode??(watch<=480?'crossing':'film'),a?.t??watch,a?.playing??v.playing)
      if(a)v.speed=a.speed
      v.camera=view
    }
    v.release()
    this.sync();this.wake()
  }
  toggle(){
    if(this.title){this.run('cinema');return}
    if(this.v.ended){
      if(this.v.mode==='escape')this.run('escape',this.v.escapeStart??undefined,false)
      else if(this.v.free||this.v.mode==='lab')this.rejoin()
      else this.run(this.v.mode,this.v.range[0])
      return
    }
    this.v.playing=!this.v.playing
    if(!this.v.playing&&this.v.mode==='escape')this.trials.stop()
    if(!this.audio.muted&&this.v.playing)this.audio.start().catch(()=>this.sound(false))
    this.wake()
  }
  narrate(on){
    if(on&&this.voice.failed)this.voice.failed=false
    this.voice.enabled=on
    if(on){
      this.sound(true)
      if(!this.title&&(this.v.trueLight||Math.abs(this.v.speed/this.v.scale-1)>.001))this.note('Voice plays in film light at normal speed.')
      else this.voice.load()
    }else{
      this.voice.stop()
      this.sync()
    }
  }
  captions(on){
    this.voice.captions=on
    this.sync()
  }
  sound(on){
    this.audio.muted=!on
    if(!on)this.voice.stop()
    if(on&&!this.title)this.audio.start().catch(()=>this.sound(false))
    this.sync()
  }
  fullscreen(){
    const p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
    if(!p)this.note('Use the browser’s fullscreen command.')
    else p.catch(()=>this.note('Use the browser’s fullscreen command.'))
  }
  change(key,value=!this.v[key]){
    this.v[key]=value
    if(key==='comfort'&&!this.v.look)this.v.target()
    this.sync();this.wake()
    if(key==='trueLight')this.note(value?'True Light · fixed exposure':'Film light · adaptive exposure')
  }
  travel(mode){
    try{
      this.v.fork(mode)
      this.v.readout=true
      this.v.playing=true
      this.sync()
      this.open(null)
      this.note(({fall:'Free fall',orbit:'Circular orbit',hover:'Hover · zero angular momentum',ship:'Hold W or Thrust to fire the engine'})[mode])
    }catch(e){this.note(e.message)}
  }
  escape(){
    this.run('escape',undefined,false)
  }
  drop(){
    try{
      const n=this.v.addDrop()
      this.open(null)
      this.v.target(rad(0,0,74))
      this.note('Lantern '+n+' released')
    }catch(e){this.note(e.message)}
  }
  open(name){
    if(name&&this.v.mode==='escape'){this.trials.stop();this.v.playing=false}
    this.wake()
    this.panel=name
    show('panel',!!name)
    for(const id in names)show(id,id===name)
    if(name){
      text('panel-heading',names[name])
      $('panel').scrollTop=0
      this.tabTo(this.tab)
      this.sync()
      $('close').focus({preventScroll:true})
    }
    $('panel').inert=!name
  }
  tabTo(id){
    this.tab=id
    for(const tab of all('[data-tab]')){
      const selected=tab.dataset.tab===id
      show(tab.dataset.tab,selected)
      pressed(tab,selected)
    }
    this.sync()
  }
  sync(){
    const v=this.v
    this.trials.sync()
    for(const el of all('[data-bind]'))el.checked=!!v[el.dataset.bind]
    for(const el of all('[data-frame]'))pressed(el,v.free?.mode===el.dataset.frame)
    pressed($('light'),v.trueLight)
    const voices=!!readings[v.mode]
    v.inspecting=this.probe||this.labels
    pressed($('audible'),!this.audio.muted&&!this.voice.enabled)
    pressed($('narrate'),!this.audio.muted&&this.voice.enabled)
    $('paired').checked=v.dualEnabled
    $('narrator').checked=this.voice.enabled
    $('captions').checked=this.voice.subtitles(v)
    pressed($('subtitles'),this.voice.subtitles(v))
    for(const id of ['subtitles','pair-option','voice-options'])show(id,voices)
    pressed($('silent'),this.audio.muted)
    setIcon('sound',this.audio.muted?'mute':'speaker',this.audio.muted?'Enable sound (M)':'Mute (M)')
    setIcon('full',document.fullscreenElement?'collapse':'full','Fullscreen (F)')
    const stellar=v.mode==='tide'
    document.body.classList.toggle('stellar',stellar)
    text('return-text',v.special?'Leave experiment':'Rejoin film')
    $('rejoin').title=v.special?'Leave experiment (R)':'Rejoin the film (R)'
    $('glow').disabled=v.trueLight
    $('thrust').value=v.engine
    $('spin').value=v.spin
    $('mass').value=Math.log10(v.scale)
    $('rate').value=String(v.speed).replace(/^0\./,'.')
    $('quality').value=this.app.quality
    text('spin-val',v.spin.toFixed(2))
    text('power',v.engine.toFixed(2)+'×')
    text('mass-val',(v.mass).toFixed(2)+' M☉ × 10⁶')
    const key=v.mode+'-'+v.spin
    if(this.marks!==key){
      this.marks=key
      this.makeChapters()
      const marks=endings[v.mode]||v.mode==='cinema'?this.parts.slice(1).map(c=>c[0]):v.mode==='dual'?[dualCrossing,dualEnd,79]:v.mode==='escape'?[]:stellar?[38,78,103]:v.mode==='crossing'?[420]:v.mode==='film'?starts.slice(1):[420]
      $('divisions').innerHTML=marks.map(t=>'<span style="left:'+100*v.fraction(t)+'%"></span>').join('')
    }
    if(this.panel==='chapters'){
      text('link-label',v.free?'Copy link to departure':'Copy link to this view')
      this.markChapter()
    }
  }
  makeChapters(){
    const {mode}=this.v
    const movie=mode==='cinema'||endings[mode]?mode:'film'
    const parts=this.parts=movie==='cinema'?reel:endings[movie]??starts.map((t,i)=>[t,chapterNames[i]])
    this.currentChapter=null
    $('jump').innerHTML=parts.map(([t,name],i)=>'<button data-chapter="'+i+'"><small>'+timeText(t-parts[0][0])+'</small>'+name+'</button>').join('')
    for(const el of all('[data-chapter]'))el.onclick=()=>this.run(movie,parts[+el.dataset.chapter][0])
  }
  markChapter(){
    const i=this.v.special?-1:this.parts.findLastIndex(c=>c[0]<=this.v.t)
    if(this.currentChapter===i)return
    this.currentChapter=i
    for(const el of all('[data-chapter]'))el.classList.toggle('current',+el.dataset.chapter===i)
  }
  makeBookmarks(){
    const choices=[
      ['Outer horizon',420,'in'],['The Seven',374,'seven'],['Lantern glass',409,rad(-86,4,20)],
      ['Stamped 8',432,'plate'],['Pulsar',420,'out'],['Blue rim',446,'rim'],
      ['Disk off',420,'in'],['Star cluster',420,rad(-108,11,15)],
      ['Bent star',28],['The far side',116],['Warm magnesium',420,rad(184,1.7,29)],
      ['Carbon violet',654,rad(180,2,58)],['The last light',674],['At release',290],
      ['Binary stars',420,rad(154.12,9.35,11)],['Dust lanes',463,rad(217.095,12.515,19)],
      ['Stellar eclipse',56,rad(172.865,14.765,6)],['Supernova',65.25,rad(192.829,4.482,12)],
      ['Galaxy jets',66,rad(203.609,15.257,17)],['Second pair',420,rad(122.377,-7.986,5)],
      ['Afterglow',420,rad(166.705,-8.256,7)],['Last ember',686],['Magnetic loops',171],['The return',713],
      ['Disk underside',610.5838351137936,rad(-126.4508406445384,-48.45782651757175,66)],
      // From r=8 the near four events cross the thin plunge. The fifth
      // reaches the bright gas just beyond the innermost stable orbit.
      ['Fifth image',420,rad(-10.759842079032298,10.437476799841626,0.12),8]]
    for(const [name,t,view,radius] of choices){
      const b=document.createElement('button')
      b.textContent=name
      b.onclick=()=>{
        const v=this.v
        this.run(t>=360&&t<=480?'crossing':'film',t,false)
        if(radius!=null)v.setRadius(radius)
        v.disk=name!=='Disk off'
        if(typeof view==='string')v.view(view)
        else if(view)v.target(view,radius!=null)
        this.sync()
      }
      $('bookmarks').append(b)
    }
  }
  save(){
    this.app.captureFrame().then(blob=>{
      const a=document.createElement('a'),url=URL.createObjectURL(blob)
      a.href=url;a.download='Event-Horizon-'+this.v.t.toFixed(2)+'.png'
      a.click()
      setTimeout(()=>URL.revokeObjectURL(url),15000)
      this.note('Frame saved')
    })
  }
  async copyLink(){
    const url=new URL(location.pathname,location.href)
    const v=this.v,departure=v.free?.departure,c=departure?.camera??v.camera
    url.searchParams.set('mode',v.mode)
    url.searchParams.set('t',v.t.toFixed(3))
    if(v.mode==='alignment'){
      url.searchParams.set('angles',v.test.delta.join(','))
      url.searchParams.set('lamp',String(v.test.selected+1))
    }
    if(readings[v.mode]){
      if(this.voice.enabled)url.searchParams.set('voice','on')
      if(v.paired!=null)url.searchParams.set('pair',v.paired?'on':'off')
      if(this.voice.captions!=null)url.searchParams.set('cc',this.voice.captions?'on':'off')
    }
    if(v.look||(!readings[v.mode]&&!isTrial(v.mode)))url.searchParams.set('view',[c.yaw/DEG,c.pitch/DEG,c.fov,c.roll/DEG].map(a=>a.toFixed(c.fov<1?8:4)).join(','))
    if(v.trueLight)url.searchParams.set('light','true')
    if(v.mode==='tide'){if(v.disk)url.searchParams.set('disk','on')}
    else if(!v.disk)url.searchParams.set('disk','off')
    if(v.grid)url.searchParams.set('grid','on')
    if(!v.glow)url.searchParams.set('glow','off')
    if(v.mode==='lab'){
      url.searchParams.set('r',(departure?.r??v.scene().F.r).toFixed(7))
      url.searchParams.set('spin',v.spin)
    }
    if(!v.special&&v.mass!==MASS)url.searchParams.set('mass',v.mass)
    try{await navigator.clipboard.writeText(url.href);this.note(departure?'Departure copied. Flight and drops stay local.':'View link copied')}
    catch{window.prompt('Copy this link',url.href)}
  }
  input(){
    const el=$('sky'),v=this.v
    const midpoint=()=>{
      const [a,b]=this.pointers.values()
      return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,r:Math.hypot(a.x-b.x,a.y-b.y)}:{...a,r:0}
    }
    el.onpointerdown=e=>{
      if(this.panel){this.open(null);return}
      if(this.title)return
      this.mouse={x:e.clientX/innerWidth,y:e.clientY/innerHeight}
      el.setPointerCapture(e.pointerId)
      this.touch=e.pointerType==='touch'
      this.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
      this.lastPointer=midpoint()
      this.wake()
    }
    document.addEventListener('pointermove',e=>{
      this.mouse.x=e.clientX/innerWidth;this.mouse.y=e.clientY/innerHeight
      if(!this.hidden)this.wake()
      else if(this.pointers.size)this.app.renderNow=true
      if(!this.pointers.has(e.pointerId))return
      this.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
      const current=midpoint(),old=this.lastPointer
      const gain=Math.tan(.5*v.camera.fov*DEG)*2/innerHeight*(v.mode==='dual'&&stacked(v.aspect)?2:1)
      v.move((old.x-current.x)*gain,(current.y-old.y)*gain,current.r>2&&old.r>2?old.r/current.r:1)
      this.lastPointer=current
    })
    el.onpointerup=el.onlostpointercapture=el.onpointercancel=e=>{
      this.pointers.delete(e.pointerId)
      if(this.pointers.size)this.lastPointer=midpoint()
    }
    el.addEventListener('wheel',e=>{
      if(this.title)return
      e.preventDefault()
      v.move(0,0,Math.exp(clamp(e.deltaY,-200,200)*.00145))
      this.wake()
    },{passive:false})
    el.ondblclick=()=>this.fullscreen()
    document.addEventListener('fullscreenchange',()=>this.sync())
    document.addEventListener('keydown',e=>{
      const key=e.key.toLowerCase()
      if(!this.app.ready||this.app.frozen||e.metaKey||e.altKey||e.ctrlKey)return
      if(!$('finish').hidden&&key==='tab'&&!this.panel){
        const list=all('#finish button').filter(el=>el.getClientRects().length)
        const i=list.indexOf(document.activeElement)
        e.preventDefault()
        list[(i<0?e.shiftKey?list.length-1:0:(i+(e.shiftKey?-1:1)+list.length)%list.length)]?.focus()
        return
      }
      if(key==='escape'){
        if(this.panel)this.open(null)
        else if(isTrial(v.mode))this.rejoin()
        else if(v.ended)this.home()
        else if(!this.title)this.wake()
        return
      }
      if(/^(select|input)$/i.test(e.target.tagName)&&(key.startsWith('arrow')||['home','end','pageup','pagedown'].includes(key)))return
      if(key===' '&&((e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible'))||e.target.type==='checkbox'))return
      if([' ','arrowleft','arrowright','arrowup','arrowdown'].includes(key))e.preventDefault()
      if(key==='h'&&!this.title&&!e.repeat){
        this.hidden=!this.hidden
        if(this.hidden)this.activeAt=0
        else this.wake()
        return
      }
      this.wake()
      this.keys.add(key)
      if(e.repeat&&!['.',','].includes(key))return
      if(key==='x')this.open(this.panel==='experiments'?null:'experiments')
      if(key==='?')this.open(this.panel==='help'?null:'help')
      if(key==='f')this.fullscreen()
      if(key==='v'&&(this.title||readings[v.mode]))this.narrate(!this.voice.enabled||this.audio.muted)
      if(key==='m')this.sound(this.audio.muted)
      if(key===' ')this.toggle()
      if(this.title||v.ended&&!isTrial(v.mode))return
      const views={1:'in',2:'around',3:'out',4:'lamp',5:'seven',6:'rim'}
      if(views[key])v.view(views[key])
      if(key==='r'){this.rejoin();return}
      if(key==='l')this.change('trueLight')
      if(key==='g')this.change('grid')
      if(key==='b')this.change('glow')
      if(key==='i')this.change('readout')
      if(key==='k'){$('labels').checked=this.labels=!this.labels;this.sync()}
      if(key==='t')this.open(this.panel==='instruments'?null:'instruments')
      if(key==='c')this.open(this.panel==='chapters'?null:'chapters')
      if(key==='n')this.save()
      if(key==='j')this.drop()
      if(key==='`')this.stats=!this.stats
      if(v.mode!=='escape'&&(key===','||key==='.')){v.playing=false;v.seek(v.t+(key==='.'?.01:-.01))}
    })
    document.addEventListener('keyup',e=>this.keys.delete(e.key.toLowerCase()))
    const release=()=>{
      this.keys.clear();this.pointers.clear();this.trials.stop()
      if(v.mode==='escape'){v.playing=false;this.app.renderNow=true}
    }
    window.addEventListener('blur',release)
    document.addEventListener('visibilitychange',()=>{if(document.hidden)release()})
    el.addEventListener('webglcontextlost',release)
  }
  inputStep(dt){
    const v=this.v
    const keys=this.keys, k=key=>Number(keys.has(key))
    const gp=navigator.getGamepads?.()?.find?.(Boolean)
    if(!gp)this.pad={}
    let px=0,py=0,gx=0,gy=0,z=0
    if(gp){
      const press=i=>{const c=gp.buttons[i]?.pressed,act=c&&!this.pad[i];this.pad[i]=c;return act}
      const axis=i=>Math.abs(gp.axes[i])>.16?gp.axes[i]:0
      if(press(0))this.toggle()
      if(!this.title){
        if(press(1))this.rejoin()
        for(const [i,id] of [[12,'in'],[13,'out'],[14,'around'],[15,'lamp']])if(press(i))v.view(id)
        px=axis(2);py=axis(3);gx=axis(0);gy=axis(1)
        z=(gp.buttons[6]?.value||0)-(gp.buttons[7]?.value||0)
      }
    }
    if(this.title)return
    const gain=v.camera.fov*DEG*dt*(v.comfort?.42:.93)
    const dx=k('arrowright')-k('arrowleft')+px,dy=k('arrowup')-k('arrowdown')-py
    z+=k('-')-k('=')
    if(dx||dy||z){v.move(dx*gain,dy*gain,Math.exp(dt*z));this.wake()}
    if(v.mode==='escape'&&this.panel)return
    if(v.mode==='escape'&&this.trials.locked&&v.playing&&!v.ended)return outward
    const movement=[k('d')-k('a')+gx,k('e')-k('q'),k('w')-k('s')+this.burn-gy]
    if(movement.some(Boolean)&&v.inFlight&&!v.ended){
      if(!v.playing)this.trials.ignite()
      if(!v.playing)v.playing=true
      this.wake()
      return unit(movement.reduce((dir,amount,i)=>plus(dir,viewBasis(v.camera)[i],amount),[0,0,0]))
    }
  }
  update(scene,now){
    const v=this.v,F=scene.F,camera=v.camera
    if(this.title)return
    if(this.marks!==v.mode+'-'+v.spin)this.sync()
    const trial=isTrial(v.mode)
    if(!v.playing&&!v.free&&!this.seeking&&readings[v.mode]&&v.t===v.range[1])v.ended=true
    if(this.panel==='chapters')this.markChapter()
    const quiet=!this.panel&&(this.hidden||!trial&&(v.playing||scene.fade>.1)&&!this.pointers.size&&!this.seeking&&now-this.activeAt>(v.playing?this.touch?3500:3000:5500))
    document.body.classList.toggle('quiet',quiet)
    const subtitles=!this.hidden&&this.voice.subtitles(v)&&cueAt(v)
    show('caption',!!subtitles)
    if(subtitles)text('caption',subtitles.text)
    show('witness',!!scene.stationLight&&!this.hidden)
    $('witness').classList.toggle('vertical',stacked(v.aspect))
    if(scene.stationLight){
      const delay=-scene.stationLight.proper*M_SEC*v.scale
      const age=Math.floor(scene.F.tau*M_SEC*v.scale)
      // Reveal the comparison only once the beams have actually met.
      text('fall-caption',age<0?'':age===0?'At the horizon':age+' s inside')
      text('station-caption',age<0?'':'Sent '+Math.floor(delay/60)+'m '+Math.floor(delay%60)+'s before crossing')
    }
    show('hud',!trial&&(v.readout||this.probe))
    if(trial)this.trials.update(scene)
    const tidal=v.mode==='tide'
    show('return-row',!trial&&(tidal||!!v.look||!!v.free||v.mode==='lab'))
    show('drive',!!v.inFlight&&!this.panel)
    const end=v.ended&&(!trial||v.mode==='escape')
    const opening=end&&$('finish').hidden
    if(opening&&this.panel)this.open(null)
    const paths=end&&!v.free&&!!readings[v.mode]
    show('end-paths',paths)
    show('fall-on',v.mode!=='descent')
    show('see-out',v.mode!=='station')
    show('more',!paths)
    show('finish',end)
    show('flight-log',end&&v.mode==='escape')
    if(end&&v.mode==='escape'){
      // The flight report has already written the elapsed-time comparison.
      text('end-title','Inner horizon')
      text('more','Leave experiment')
      show('again',true)
    }else if(paths){
      const finish={
        film:['Another ending','Go back to the moment you had three minutes left.'],
        descent:['Inner horizon','Your fall ends here. Your light is still on its way.'],
        station:['The last light','What did it look like from inside?']
      }[v.mode]??(Math.abs(v.scale-1)<.001?['One minute inside','Three minutes remain on your watch. What will you do?']:
        ['Inside the horizon','Choose an ending at the original mass and speed.'])
      text('end-title',finish[0])
      text('end-line',finish[1])
      show('again',true)
    }else if(end){
      text('end-title',tidal?'Tidal disruption':v.free?'End of flight':v.mode==='crossing'?'One minute inside':v.mode==='lab'?'Inner horizon':'From the Station')
      text('end-line',v.free?'Your film is still waiting.':v.mode==='crossing'?'Three minutes remain on your watch.':'')
      text('more',tidal?'Leave experiment':v.free||v.mode==='lab'?'Rejoin film':v.mode==='crossing'?'Continue the fall':'Watch the crossing')
      show('again',!v.free&&v.mode!=='lab')
    }
    const [a,b]=v.range
    if(opening)$('finish').focus({preventScroll:true})
    // Keep a focused slider and the fade-out smooth. Once fully hidden,
    // refresh the range on each clock tick instead of laying out a new
    // progress bar and repainting its thumb on every frame.
    const slider=$('scrub'),elapsed=timeText(v.t-a)
    if(!quiet)this.lastVisible=now
    const tick=slider.getAttribute('aria-valuetext')!==elapsed
    if(tick)slider.setAttribute('aria-valuetext',elapsed)
    if(tick||!quiet||!v.playing||this.seeking||document.activeElement===slider||now-this.lastVisible<500){
      const progress=v.progress
      if(!this.seeking)slider.value=progress
      setWidth($('elapsed'),progress)
    }
    text('clock',timeText(v.mode==='escape'?v.free.elapsed:v.mode==='lab'?Math.max(0,(b-v.t)*v.scale):v.t-a))
    text('length',v.mode==='escape'?' aboard':v.mode==='lab'?' left':' / '+timeText(b-a))
    text('chapter-title',trial?trials[v.mode]:tidal?experimentStage(v.t):v.mode==='cinema'||v.film?this.parts.findLast(c=>c[0]<=v.t)?.[1]:v.mode==='lab'?'Free look':'The crossing')
    if(v.ended&&trial)setIcon('play','return','Replay (Space)')
    else setIcon('play',v.playing?'pause':'play',v.playing?'Pause (Space)':'Play (Space)')
    const state=[tidal?'GIANT  ·  '+scene.hours.toFixed(1)+' h':'',v.trueLight?'TRUE LIGHT':'',v.free?({ship:'ENGINE',orbit:'ORBIT',hover:'HOVER',fall:'FREE FALL'})[v.free.mode]:'',v.speed!==1?v.speed+'×':''].filter(Boolean).join('   ·   ')
    show('status-line',!trial&&!!state);text('status-line',state)
    const view=asView(camera,v.aspect)
    show('crosshair',!trial&&this.probe&&!this.panel)
    if(!trial&&(v.readout||this.probe)){
      text('read-r',F.r.toFixed(4))
      let g=scene.behind,where='LIGHT FROM BEHIND'
      if(this.probe){
        const {x,y}=this.mouse,[right,up,fw]=view.basis
        const d=unit(plus(plus(fw,right,(2*x-1)*view.sx),up,(1-2*y)*view.sy))
        const lamp=this.app.gpu.lamp
        if(scene.companion!==false&&lamp.visible(camera,v.aspect,scene.companionYaw)&&lamp.covers(d)){
          g=1
          where='LOCAL SURFACE'
        }else{
          const ray=measureRay(scene,d,2*view.sy/innerHeight)
          g=ray.g
          where=ray.type
        }
        $('crosshair').style.left=x*100+'%';$('crosshair').style.top=y*100+'%'
      }
      text('read-g',g>0?g.toFixed(this.probe?5:3)+'×':'—')
      text('g-label',where)
      const time=scene.left
      text('read-time',Number.isFinite(time)?timeText(Math.max(0,time),1):'—')
      text('clock-label',v.inFlight?'COAST TO INNER':scene.clock||'TO INNER HORIZON')
    }
    const sources=scene.lamps.filter(l=>l.n||this.labels).map(l=>({...l,name:l.n??(l.previous?'EARLY':l.index+1)}))
    if(this.labels&&!v.ended&&!trial){
      const star=findStar(F,pulsar,this.starSeed??[Math.PI,0],.036)
      if(star){
        this.starSeed=star.seed
        sources.push({d:star.d,name:'PULSAR',star:true})
      }else this.starSeed=null
    }
    show('marker',sources.length>0)
    if(sources.length){
      const [right,up,fw]=view.basis
      const groups=[],lights=[]
      for(const l of sources){
        const z=dot(fw,l.d)
        if(z<=0)continue
        const x=.5*(1+dot(l.d,right)/(z*view.sx)),y=.5*(1-dot(l.d,up)/(z*view.sy))
        if(x<0||x>1||y<0||y>1)continue
        if(v.mode==='alignment'){lights.push({x,y,id:l.index+1});continue}
        const prev=groups.find(p=>!l.star&&Math.abs(p.x-x)*innerWidth<41&&Math.abs(p.y-y)*innerHeight<30)
        if(prev){
          prev.x+=(x-prev.x)/(prev.names.length+1)
          prev.y+=(y-prev.y)/(prev.names.length+1)
          prev.names.push(l.name)
        }else groups.push({x,y,names:[l.name]})
      }
      if(v.mode==='alignment'){
        const box=v.cutout
        const content=tags(identify(lights,innerWidth,innerHeight,box?.top??0,box?.bottom??innerHeight,box?.font??11,v.test.selected+1))
        if(this.lastLabels!==content){$('marker').innerHTML=content;this.lastLabels=content}
      }else{
      this.lastLabels=null
      $('marker').innerHTML=groups.map(p=>{
        const label=p.names.join('·')==='1·2·3·4·5·6·7'?'1–7':p.names.join('·')
        return '<b class="'+(p.x>.7?'flip':'')+'" style="left:'+100*p.x+'%;top:'+100*p.y+'%"><span>'+label+'</span></b>'
      }).join('')
      }
    }
    if(this.panel==='instruments'){
      const {inner,outer,isco}=v.fall.marks
      $('radius').value=clamp(Math.log(F.r/this.minR())/Math.log(54/this.minR()),0,1)
      text('radius-val',F.r.toFixed(4))
      const km=1.47662504*v.mass*1e6
      const tide=2*.002*299792.458**2/(F.r**3*km**2)*1000
      $('measurements').innerHTML=label('Outer · inner',outer.toFixed(3)+' · '+inner.toFixed(3))+label('Stable orbit',isco.toFixed(3))+label('GM/c³',(M_SEC*v.scale).toFixed(2)+' s')+label('Outer radius',(km*outer/1e6).toFixed(1)+' M km')+label('Tide over 2 m ≈',tide.toExponential(2)+' m/s²')
      $('travel-stat').innerHTML=label('Radius',F.r.toFixed(4))+label('Region',F.r<outer?'Inside':'Exterior')
      text('travel-help',F.r<outer?'Every future direction leads inward. Turn to face out and hold Thrust. The watch estimates remaining coast time.':'Hover holds your radius while frame dragging carries you around. Orbit starts at the innermost stable circular orbit. Select Engine for free flight.')
    }
    show('diagnostics',this.stats)
    if(this.stats)text('diagnostics',this.app.diagnostics())
  }
}
