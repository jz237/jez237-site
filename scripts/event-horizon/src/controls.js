import {DEG,M_SEC,MASS,SPIN,clamp,dot,unit,plus,toDir} from './kerr.js'
import {asView,viewBasis} from './gpu.js'
import {skyFactor} from './dynamics.js'
import {icon,initIcons} from './icons.js'
import {chapterFor,chapterNames,starts,timeText,rad,pointAt} from './course.js'

const $=id=>document.getElementById(id)
const all=selector=>Array.from(document.querySelectorAll(selector))
const text=(id,val)=>{if($(id).textContent!==val)$(id).textContent=val}
const show=(id,on)=>{if($(id).hidden===on)$(id).hidden=!on}
const pressed=(el,v)=>{if(el.getAttribute('aria-pressed')!==String(v))el.setAttribute('aria-pressed',String(v))}
const setIcon=(id,key,title)=>{
  if($(id).dataset.current===key)return
  $(id).dataset.current=key
  $(id).innerHTML=icon(key)
  if(title){$(id).title=title;$(id).setAttribute('aria-label',title)}
}
const setWidth=(el,f)=>{el.style.width=(f*100)+'%'}
const label=(name,value)=>'<div><span>'+name+'</span>'+value+'</div>'
const names={about:'About the fall',help:'Controls',instruments:'Lab',chapters:'Chapters'}
export class Controls {
  constructor(app){
    this.app=app
    this.v=app.v
    this.audio=app.audio
    initIcons()
    this.panel=null
    this.tab='observe'
    this.pointers=new Map()
    this.mouse={x:.5,y:.5}
    this.keys=new Set()
    this.pad={}
    this.activeAt=performance.now()
    this.probe=false
    this.stats=false
    this.hidden=false
    this.burn=0
    this.touch=false
    const v=this.v
    v.comfort=matchMedia('(prefers-reduced-motion: reduce)').matches
    $('comfort').checked=v.comfort
    const click=(id,fn)=>$(id).addEventListener('click',e=>{this.wake();fn(e);e.currentTarget.blur()})
    const input=(id,fn)=>$(id).addEventListener('input',e=>{fn(e.target.value);this.wake()})
    click('short',()=>this.run('crossing'))
    click('long',()=>this.run('film'))
    click('menu',()=>this.home())
    click('explore',()=>{
      this.run('crossing',420,false)
      v.look=rad(0,0,103)
      v.readout=true
      this.note('Drag to look around. Open Lab to fly.')
    })
    click('exit-film',()=>this.home())
    click('again',()=>this.run(v.mode,v.range[0]))
    click('more',()=>{
      if(v.mode==='crossing')this.run('film',480)
      else if(v.free){v.release();v.playing=true}
      else this.run('crossing')
    })
    click('audible',()=>this.sound(true))
    click('silent',()=>this.sound(false))
    click('play',()=>this.toggle())
    click('full',()=>this.fullscreen())
    click('light',()=>this.change('trueLight'))
    click('sound',()=>this.sound(this.audio.muted))
    click('close',()=>this.open(null))
    click('rejoin',()=>this.rejoin())
    click('face-out',()=>v.view('out'))
    click('drop',()=>this.drop())
    click('escape',()=>this.escape())
    click('reset-fly',()=>this.rejoin())
    click('image',()=>this.save())
    click('link',()=>this.copyLink())
    click('cross',()=>{v.setRadius(v.fall.marks.outer);this.sync();this.note('Outer horizon')})
    click('calibrate',()=>{v.setSpin(SPIN);v.setMass(MASS);this.sync()})
    for(const el of all('[data-open]'))el.onclick=()=>this.open(this.panel===el.dataset.open?null:el.dataset.open)
    for(const el of all('[data-tab]'))el.onclick=()=>this.tabTo(el.dataset.tab)
    for(const el of all('[data-view]'))el.onclick=()=>{v.view(el.dataset.view);this.wake()}
    for(const el of all('[data-bind]'))el.onchange=()=>this.change(el.dataset.bind,el.checked)
    for(const el of all('[data-frame]'))el.onclick=()=>this.travel(el.dataset.frame)
    for(const el of all('[data-burn]')){
      el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);this.burn=el.dataset.burn==='forward'?1:-1;v.playing=true}
      el.onpointerup=el.onlostpointercapture=el.onpointercancel=()=>{this.burn=0}
    }
    input('quality',q=>{app.quality=q;app.rescale()})
    input('rate',q=>{v.speed=+q})
    input('radius',x=>{v.setRadius(this.minR()*(54/this.minR())**x);this.sync()})
    input('mass',x=>{v.setMass(MASS*10**x);this.sync()})
    input('spin',x=>{text('spin-val',(+x).toFixed(2))})
    $('spin').onchange=()=>{try{v.setSpin(+$('spin').value);this.sync()}catch{v.setSpin(SPIN);this.sync();this.note('Could not find the light path for this spin.')}}
    input('thrust',x=>{v.engine=+x;this.sync()})
    input('probe',()=>{this.probe=$('probe').checked;if(this.probe)v.readout=true;this.sync()})
    for(const [i,key] of ['music','air','events'].entries())input(key,x=>{this.audio.levels[i]=+x})
    const bar=$('scrub')
    bar.onpointerdown=e=>{this.seeking=true;bar.setPointerCapture(e.pointerId)}
    bar.onpointerup=bar.onlostpointercapture=bar.onpointercancel=()=>{this.seeking=false;this.wake()}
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
    if(!this.audio.muted)this.audio.start().catch(()=>this.sound(false))
    this.wake()
    this.open(null)
    this.app.title=false
    document.body.classList.remove('title')
    this.v.start(mode,t)
    this.v.playing=play
    this.v.updateLook(0)
    this.audio.reset()
    this.app.last=null
    this.sync()
    this.app.renderNow=true
    this.app.rescale()
    $('sky').focus({preventScroll:true})
  }
  home(){
    this.open(null)
    this.v.playing=this.v.ended=false
    this.audio.update(0,false,0,1)
    this.app.title=true
    document.body.classList.add('title')
    this.wake()
    show('finish',false)
    this.app.rescale()
  }
  rejoin(){
    this.open(null)
    const v=this.v
    if(v.mode==='lab'){
      const watch=clamp(v.t,360,659.98),view=v.camera
      this.run(watch<=480?'crossing':'film',watch,v.playing)
      v.camera=view
    }
    v.release()
    this.wake()
  }
  toggle(){
    if(this.title){this.run('crossing');return}
    if(this.v.ended){this.run(this.v.mode);return}
    this.v.playing=!this.v.playing
    if(!this.audio.muted&&this.v.playing)this.audio.start().catch(()=>this.sound(false))
    this.wake()
  }
  sound(on){
    this.audio.muted=!on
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
    const v=this.v
    if(!v.free||v.free.F.r>v.fall.marks.outer){
      if(v.scene().F.r>v.fall.marks.outer-.005){
        v.setRadius(v.fall.marks.outer-.24*(v.fall.marks.outer-v.fall.marks.inner))
      }
    }
    this.travel('ship')
    v.view('out')
    this.note('Face out. Hold Thrust and watch the radius.')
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
    for(const el of all('[data-bind]'))el.checked=!!v[el.dataset.bind]
    for(const el of all('[data-frame]'))pressed(el,v.free?.mode===el.dataset.frame)
    pressed($('light'),v.trueLight)
    pressed($('audible'),!this.audio.muted)
    pressed($('silent'),this.audio.muted)
    setIcon('sound',this.audio.muted?'mute':'speaker',this.audio.muted?'Enable sound (M)':'Mute (M)')
    setIcon('full',document.fullscreenElement?'collapse':'full','Fullscreen (F)')
    $('glow').disabled=v.trueLight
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
      const [a,b]=v.range
      const marks=v.mode==='crossing'?[420]:v.mode==='film'?starts.slice(1):[420]
      $('divisions').innerHTML=marks.map(t=>'<span style="left:'+100*v.fraction(t)+'%"></span>').join('')
    }
    if(this.panel==='chapters'){
      for(const el of all('[data-chapter]'))el.classList.toggle('current',+el.dataset.chapter===chapterFor(v.t))
    }
  }
  makeBookmarks(){
    $('jump').innerHTML=starts.map((t,i)=>'<button data-chapter="'+i+'"><small>'+timeText(t)+'</small>'+chapterNames[i]+'</button>').join('')
    for(const el of all('[data-chapter]'))el.onclick=()=>this.run('film',starts[+el.dataset.chapter])
    const choices=[
      ['Outer horizon',420,'in'],['The Seven',374,'seven'],['Lantern glass',409,rad(-86,4,20)],
      ['Stamped 8',432,'plate'],['Pulsar',420,'out'],['Blue rim',446,'rim'],
      ['Disk off',420,'in'],['Star cluster',420,rad(-114,16,38)]]
    for(const [name,t,view] of choices){
      const b=document.createElement('button')
      b.textContent=name
      b.onclick=()=>{
        const v=this.v
        this.run('crossing',t,false);v.disk=name!=='Disk off'
        if(typeof view==='string')v.view(view)
        else v.target(view)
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
    const v=this.v,c=v.camera
    url.searchParams.set('mode',v.mode)
    url.searchParams.set('t',v.t.toFixed(3))
    url.searchParams.set('view',[c.yaw/DEG,c.pitch/DEG,c.fov,c.roll/DEG].map(a=>a.toFixed(4)).join(','))
    if(v.trueLight)url.searchParams.set('light','true')
    if(!v.disk)url.searchParams.set('disk','off')
    if(v.mode==='lab'){
      url.searchParams.set('r',v.scene().F.r.toFixed(6))
      url.searchParams.set('spin',v.spin)
      url.searchParams.set('mass',v.mass)
    }
    try{await navigator.clipboard.writeText(url.href);this.note('View link copied')}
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
      el.setPointerCapture(e.pointerId)
      this.touch=e.pointerType==='touch'
      this.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
      this.lastPointer=midpoint()
      this.wake()
    }
    document.addEventListener('pointermove',e=>{
      this.mouse.x=e.clientX/innerWidth;this.mouse.y=e.clientY/innerHeight
      if(!this.hidden)this.wake()
      if(!this.pointers.has(e.pointerId))return
      this.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
      const current=midpoint(),old=this.lastPointer
      const gain=Math.tan(.5*v.camera.fov*DEG)*2/innerHeight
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
      if(e.metaKey||e.altKey||e.ctrlKey)return
      if(key==='escape'){
        if(this.panel)this.open(null)
        else if(!this.title)this.wake()
        return
      }
      if(/^(select|input)$/i.test(e.target.tagName)&&![' ','l','i','m','h','t','c','f','r'].includes(key))return
      if(key===' '&&e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible'))return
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
      if(key==='?')this.open(this.panel==='help'?null:'help')
      if(key==='f')this.fullscreen()
      if(key==='m')this.sound(this.audio.muted)
      if(key===' ')this.toggle()
      if(this.title)return
      const views={1:'in',2:'around',3:'out',4:'lamp',5:'seven',6:'rim'}
      if(views[key])v.view(views[key])
      if(key==='r')this.rejoin()
      if(key==='l')this.change('trueLight')
      if(key==='g')this.change('grid')
      if(key==='b')this.change('glow')
      if(key==='i')this.change('readout')
      if(key==='t')this.open(this.panel==='instruments'?null:'instruments')
      if(key==='c')this.open(this.panel==='chapters'?null:'chapters')
      if(key==='n')this.save()
      if(key==='j')this.drop()
      if(key==='`')this.stats=!this.stats
      if(key===','||key==='.'){v.playing=false;v.seek(v.t+(key==='.'?.01:-.01))}
    })
    document.addEventListener('keyup',e=>this.keys.delete(e.key.toLowerCase()))
    window.addEventListener('blur',()=>{this.keys.clear();this.pointers.clear();this.burn=0})
  }
  inputStep(dt){
    const v=this.v
    const keys=this.keys, k=key=>Number(keys.has(key))
    const gp=navigator.getGamepads?.()?.find?.(Boolean)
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
    const movement=[k('d')-k('a')+gx,k('e')-k('q'),k('w')-k('s')+this.burn-gy]
    if(movement.some(Boolean)&&v.inFlight){
      this.wake()
      return unit(movement.reduce((dir,amount,i)=>plus(dir,viewBasis(v.camera)[i],amount),[0,0,0]))
    }
  }
  update(scene,now){
    const v=this.v,F=scene.F,camera=v.camera
    if(this.title)return
    if(this.marks!==v.mode+'-'+v.spin)this.sync()
    const quiet=!this.panel&&(this.hidden||!this.pointers.size&&!this.seeking&&now-this.activeAt>(v.playing?this.touch?3500:3000:5500))
    document.body.classList.toggle('quiet',quiet)
    show('hud',v.readout||this.probe)
    show('return-row',!!v.look||!!v.free||v.mode==='lab')
    show('drive',!!v.inFlight&&!this.panel)
    show('finish',v.ended)
    if(v.ended){
      text('end-title',v.free?'End of flight':v.mode==='crossing'?'One minute inside':v.mode==='lab'?'Inner horizon':'From the Station')
      text('end-line',v.free?'Your film is still waiting.':v.mode==='crossing'?'Three minutes remain on your watch.':'')
      text('more',v.free?'Rejoin film':v.mode==='crossing'?'Continue the fall':'Watch the crossing')
    }
    const [a,b]=v.range
    if(!this.seeking)$('scrub').value=v.progress
    $('scrub').setAttribute('aria-valuetext',timeText(v.t-a))
    setWidth($('elapsed'),v.progress)
    text('clock',timeText(v.mode==='lab'?Math.max(0,(b-v.t)*v.scale):v.t-a))
    text('length',v.mode==='lab'?' left':' / '+timeText(b-a))
    text('chapter-title',v.mode==='film'?chapterNames[chapterFor(v.t)]:v.mode==='lab'?'Free look':'The crossing')
    setIcon('play',v.playing?'pause':'play',v.playing?'Pause (Space)':'Play (Space)')
    const state=[v.trueLight?'TRUE LIGHT':'',v.free?({ship:'ENGINE',orbit:'ORBIT',hover:'HOVER',fall:'FREE FALL'})[v.free.mode]:'',v.speed!==1?v.speed+'×':''].filter(Boolean).join('   ·   ')
    show('status-line',!!state);text('status-line',state)
    const view=asView(camera,v.aspect)
    show('crosshair',this.probe&&!this.panel)
    if(v.readout||this.probe){
      text('read-r',F.r.toFixed(4))
      let g=scene.behind
      if(this.probe){
        const {x,y}=this.mouse,[right,up,fw]=view.basis
        g=skyFactor(F,unit(plus(plus(fw,right,(2*x-1)*view.sx),up,(1-2*y)*view.sy)))
        $('crosshair').style.left=x*100+'%';$('crosshair').style.top=y*100+'%'
      }
      text('read-g',g>0?g.toFixed(this.probe?5:3)+'×':'—')
      text('g-label',this.probe?'SKY AT POINTER':'LIGHT FROM BEHIND')
      const time=scene.left
      text('read-time',Number.isFinite(time)?timeText(Math.max(0,time),1):'—')
      text('clock-label',v.inFlight?'COAST TO INNER':scene.clock||'TO INNER HORIZON')
    }
    const userDrops=scene.lamps.filter(l=>l.n)
    show('marker',userDrops.length>0)
    if(userDrops.length){
      const [right,up,fw]=view.basis
      $('marker').innerHTML=userDrops.map(l=>{
        const z=dot(fw,l.d)
        if(z<=0)return ''
        return '<b style="left:'+50*(1+dot(l.d,right)/(z*view.sx))+'%;top:'+50*(1-dot(l.d,up)/(z*view.sy))+'%">'+l.n+'</b>'
      }).join('')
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
