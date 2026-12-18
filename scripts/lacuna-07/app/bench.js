import {T,V,TAU,PI,clamp,smooth,gate,wrap,mix,sin,cos} from './core.js'
import {Lineage,Pressure,KEY} from './lineage.js'
import {sites} from './fauna.js'
import {Incident,windows,endings,duration} from './incident.js'
import {Scope} from './scope.js'
const $=id=>document.getElementById(id),all=q=>[...document.querySelectorAll(q)]
const set=(el,text)=>{if(el.textContent!==text)el.textContent=text}
const label=(id,t)=>set($(id),t)
const btn=(id,fn)=>$(id).onclick=fn
const status=(el,on)=>{el.setAttribute('aria-pressed',!!on);el.classList.toggle('active',!!on)}
const clock=t=>[Math.floor(t/60),Math.floor(t)%60].map(k=>String(k).padStart(2,'0')).join(':')
function storage(){try{return window.localStorage}catch{return null}}
const copies=['Sleeper colony','Circulating cells','Mantle grazer','Spore crown']
export class Bench{
 constructor(io){
  this.io=io
  this.world=io.w
  this.line=new Lineage(storage())
  this.pressure=new Pressure()
  // Only fixed robotic site IDs can return as lasting scars. Never persist
  // a coordinate, force, tap sequence or path from the glass.
  for(let [i,{a,b}] of sites.entries())if(this.line.d.scarMask&(1<<i)){
   this.pressure.marks.push({a,b,size:.56,age:60})
  }
  this.samples=new Map()
  this.band=0;this.tab='study';this.slot=0;this.lifeNote='';this.selection=-1
  this.last=-1;this.lastUse=-20;this.feed=-16;this.sinceLight=-20
  this.days=0;this.morph=null;this.arm=null;this.approach=0;this.focus=null;this.exposure=null;this.incident=null
  this.slide=null;this.stage=null;this.fingers=new Map();this.memory=null
  this.bind()
  $('persist').checked=this.line.saved
  if(this.line.saved){
   this.line.newNote='While you were away: '+this.line.advanced.toFixed(1)+' hours of growth.'
   label('labStart','Return to lab')
  }
  addEventListener('pagehide',()=>this.line.save())
  addEventListener('storage',e=>{
    if(e.key===null||e.key===KEY&&e.newValue===null){this.line.saved=false;$('persist').checked=false}
  })
  document.addEventListener('visibilitychange',()=>{if(document.hidden)this.line.save()})
 }
 get visible(){return !$('rack').hidden}
 close(){
  $('rack').hidden=true;status($('bench'),false);$('bench').setAttribute('aria-expanded','false')
  this.io.wake()
 }
 show(tab=this.tab){
  if(this.incident||this.slide)return
  let {io}=this
  if(!io.lab)io.toggle(true)
  io.clear();io.m.scan=false
  if(io.pilot.walk)io.pilot.turn(io.t,false)
  $('rack').hidden=false;status($('bench'),true);$('bench').setAttribute('aria-expanded','true')
  this.chooseTab(tab)
 }
 chooseTab(id){
  if(id!=='life')this.forecast(0)
  if(id!=='sample'&&this.focus!==null)this.unpin()
  this.tab=id
  for(let el of all('[data-kit]')){
    let show=el.dataset.kit===id
    status(el,show);$(el.dataset.kit+'Kit').hidden=!show
  }
  $('kitBody').scrollTop=0
  if(id==='sample')this.position(this.slot)
  else if(this.focus!==null)this.unpin()
  if(id==='life')this.overview()
  if(id==='alert'){
    let list=endings.filter((item,i)=>this.line.d.endMask&(1<<i))
    label('casebook',list.length?list.length+' / 6 outcomes · '+list.map(a=>a[0]).join(' / '):'Six possible outcomes. Some need a return visit to the lab.')
  }
  this.io.wake()
 }
 setBand(j,remember=true){
  this.band=j
  for(let b of all('[data-band]'))status(b,Number(b.dataset.band)===j)
  label('bandHint',['Drag to orbit. The white lamp travels around the outside of the well.','Simulated heat · follow the bright fronts as the three pumps contract.','Fluorescence · the vessels and grazing colonies reflect different wavelengths.'][j])
  $('palette').hidden=j!==1
  if(j===2&&remember&&this.line.phase-this.sinceLight>5){this.line.event('light');this.sinceLight=this.line.phase}
 }
 position(k){
  const {io}=this
  if(this.arm)return
  this.morph=null;this.slot=k;$('site').selectedIndex=k
  if(io.pilot.lens)io.pilot.useLens(io.t,null,true)
  if(this.focus==null)this.base={manual:io.pilot.manual,view:io.pilot.fromNow()}
  this.pinFrom=io.pilot.fromNow()
  this.focus=k;this.pinAt=io.t;this.pitch=0;this.yaw=0;this.magnification=1
  io.pilot.reset();io.m.lastMove=io.t;this.fingers.clear()
  this.approach=0
  $('slice').checked=false;$('blade').hidden=true
  label('toolNote','Tracking '+sites[k].name.toLowerCase()+'. Press gently to observe its response.')
  this.redrawSlides()
 }
 unpin(){
  if(this.focus==null)return
  const {io}=this
  this.focus=null;this.morph=null;this.arm=null;this.approach=0;this.fingers.clear()
  io.pilot.reset()
  if(this.base){
    io.pilot.manual=this.base.manual
    if(!io.pilot.manual){io.pilot.restore=this.base.view;io.pilot.lastInteraction=io.t}
    if(!io.m.reduced)io.pilot.blend(io.t,.85)
    this.base=null
  }
  this.available(true)
 }
 pinView(f,s){
  if(this.focus==null)return f
  const w=this.world,e=(this.morph==null?w.probe.target:w.anatomy.target[this.morph]).clone()
  const p=e.clone(),portrait=w.camera.aspect<=.93
  let near=this.focus===2
  const side=this.focus===2?.31:this.focus===3?-.14:.224
  const eye=V(e.x*.78+side+.44*sin(this.yaw),e.y*.86-.187+.48*sin(this.pitch),1.21+.14*cos(this.yaw))
  const vec=V().subVectors(e,eye),right=V().crossVectors(vec,V(0,1,0)).normalize()
  let angle=this.morph!=null?(14.4+9.11*s.traits[this.morph])*this.magnification:(near?5.3:this.focus===0?9.5:12.8)*this.magnification
  if(this.arm)angle+=smooth(0,.63,this.arm.time)*(1-smooth(2.3,3.14,this.arm.time))*(near?4.3:2.42)
  let progress=this.io.m.reduced?1:smooth(0,.88,this.io.t-this.pinAt)
  let distance=vec.length()
  if(this.visible&&!portrait&&!this.renderingStill)p.addScaledVector(right,distance*Math.tan(angle*PI/360)*Math.min(.68,328/innerHeight))
  // Narrow displays use the film gate offset, not an inclined lens.
  let origin=this.pinFrom
  // The guide reaches the subject by orbit, never by crossing the tank.
  const az=Math.atan2(origin.eye.x,origin.eye.z),a=az+progress*wrap(Math.atan2(eye.x,eye.z)-az)
  const r=mix(Math.hypot(origin.eye.x,origin.eye.z),Math.hypot(eye.x,eye.z),progress)
  const point=V(r*sin(a),mix(origin.eye.y,eye.y,progress),r*cos(a))
  let aim=origin.aim.clone().lerp(p,progress)
  return {eye:point,aim,fov:mix(origin.fov,angle,progress),focus:mix(origin.focus||origin.eye.distanceTo(origin.aim),distance,progress),aperture:4.21}
 }
 contact(force,a,learned=false,phase=1.44,press=false){
   this.line.contact(force,learned);this.pressure.impulse(a,force,phase,press||force>.68)
   let p=this.world.rig.at(a,phase)
   this.world.water.push(p.x,p.y,p.z,force*3.6)
 }
 tap(a,dt){
  if(this.incident){this.incident.knock();return}
  let force=dt<.36?.93:dt<.67?.62:.164
  this.contact(force,a,this.io.m.pattern)
 }
 available(ok){
  for(let id of ['site','press','collect','force'])$(id).disabled=!ok
 }
 operate(sample){
  const {io}=this
  if(this.arm)return
  if(io.paused)io.pause()
  if(this.focus===null)this.position(this.slot)
  this.arm={time:0,sample,hit:false,force:+$('force').value*.01,site:this.slot}
  io.snd.ring(172,.035,1.4,'shell',-.31,0,.14,-60)
  io.snd.sample('valve',.091,'shell',1.45,-.1)
  this.available(false)
  label('toolNote',sample?'Collecting a drop…':'The fingers are approaching the membrane.')
 }
 moveArm(dt,s){
  let tool=this.arm
  const {io,slot}=this
  this.approach=clamp(this.approach+dt*(this.focus!=null?.96:-1.22))
  if(this.focus==null&&this.approach<=0)return
  let k=sites[slot]
  s.pinSite=slot;s.pinB=k.b;s.sampleArc=k.a
  let push=0,reach=.70*smooth(0,1,this.approach)
  if(tool){
   tool.time+=dt
   const t=tool.time
   let z=gate(.34,1.21,1.89,2.79,t)
   push=gate(1.01,1.32,1.64,2.04,t)*(.36+.64*tool.force)
   reach=mix(reach,1,z)
   if(t>=1.19&&!tool.hit){
    tool.hit=true;this.contact(.25+.75*tool.force,k.a,false,k.b,tool.force>.43)
    io.snd.sample('peelB',.127,'wet',1.5,.14)
    io.snd.ring(134,.032,1.47,'wet',.29,0,.075,-36)
    if(tool.force>.43)this.line.d.scarMask|=1<<slot
    this.line.event('probes')
    label('toolNote',tool.force>.43?'Local tissue darkened. Watch the repair line form.':'The fold yields, then follows the collector.')
   }
   if(t>=2.23&&tool.sample&&!tool.done){
    tool.done=true
    this.samples.set(slot,{kind:slot,seed:(this.line.d.seed+this.line.d.probes*8191+slot*301)>>>0,size:s.traits[slot%3],motion:1-this.line.d.stress*.38,source:this.world.probe.target.toArray(),time:this.line.phase})
    io.snd.knock('pipe',.118,.16)
    this.redrawSlides()
    label('toolNote',sites[slot].name+' slide ready. Open it below to examine the sample.')
    if(this.visible&&this.tab==='sample')$('kitBody').scrollTop=$('kitBody').scrollHeight
   }
   if(t>3.05){this.arm=null;this.available(true)}
  }
  s.probe={reach,push}
 }
 redrawSlides(){
  const root=$('slides')
  root.replaceChildren()
  this.samples.forEach((sample,k)=>{
    const el=document.createElement('button')
    el.textContent=sites[k].name+'  ↗';el.dataset.sample=k
    el.onclick=()=>this.study(sample);root.append(el)
  })
  label('count',this.samples.size+' / 4')
 }
 study(sample){
  if(this.arm&&!this.arm.done)return
  if(!this.stage)this.stage=new Scope(this.world)
  this.stage.reset();this.slide=sample;this.caliper(false)
  this.close();this.io.clear()
  document.body.dataset.mode='scope';$('scopeHud').hidden=false
  $('sensor').selectedIndex=0;status($('scopePan'),false)
  label('scopeLabel',copies[sample.kind])
  this.fingers.clear();this.io.pilot.keys.clear()
 }
 endStudy(open=true){
  if(!this.slide)return
  this.caliper(false);this.slide=null;delete document.body.dataset.mode;$('scopeHud').hidden=true;this.fingers.clear()
  this.io.clear()
  if(open)this.show('sample')
 }
 caliper(on){
   status($('measure'),on);this.measureTime=on?this.stage.uniforms.clock.value:null
   label('measure',on?'Resume':'Measure')
   this.landmarks=[];$('calipers').toggleAttribute('hidden',!on);$('distance').hidden=!on
   label('distance','Field held · tap two points')
   if(on)this.placePins()
 }
 mark(x,y){
   let pt=this.stage.surface(x,y),a=this.landmarks
   if(!pt){label('distance','Aim for a surface');return}
   if(a.length>=2)a.length=0
   a.push(pt)
   label('distance',a.length===1?'Tap the other point':(100*a[0].distanceTo(a[1])).toFixed(2)+' µm · 3D span')
   this.placePins()
 }
 placePins(){
   const toScreen=pt=>{
     let v=pt.clone().project(this.stage.cam)
     return [innerWidth*.5*(1+v.x),innerHeight*.5*(1-v.y)]
   }
   const line=$('spanRule')
   line.style.display=this.landmarks.length===2?'':'none'
   for(let i=0;i<2;i++){
     const p=this.landmarks[i],node=$(i?'pinB':'pinA')
     node.style.display=p?'':'none'
     if(p){
      let [x,y]=toScreen(p)
      node.setAttribute('cx',x);node.setAttribute('cy',y)
      line.setAttribute('x'+(i+1),x);line.setAttribute('y'+(i+1),y)
     }
   }
   $('reticle').setAttribute('transform','translate('+innerWidth/2+' '+innerHeight/2+')')
 }
 scopeDraw(t){
   this.stage.render(this.slide,this.measureTime??t)
   if(this.measureTime!=null)this.placePins()
   let f=this.stage.range*100,um=100
   while(um*innerHeight/f>Math.min(innerWidth*.176,147))um/=2
   $('ruler').style.width=(um*innerHeight/f).toFixed(1)+'px'
   label('microns',+um.toPrecision(3)+' µm')
   label('scopeLabel',copies[this.slide.kind]+' · '+Math.round(this.stage.zoom*200)+'×')
 }
 gesture(e,phase){
   const slide=this.slide,focus=this.focus
   if(!slide&&focus==null)return false
   if(!phase){
    $('field').setPointerCapture(e.pointerId);this.fingers.set(e.pointerId,[e.clientX,e.clientY,0]);this.pinch=null
    if(this.fingers.size>1)for(let v of this.fingers.values())v[2]=100
    this.io.wake();return true
   }
   let q=this.fingers.get(e.pointerId)
   if(!q)return false
   if(phase===2){
    if(slide&&this.measureTime!=null&&q[2]<5)this.mark(e.clientX,e.clientY)
    this.fingers.delete(e.pointerId);this.pinch=null;return true
   }
   let x=e.clientX-q[0],y=e.clientY-q[1];q[0]=e.clientX;q[1]=e.clientY;q[2]+=Math.hypot(x,y)
   if(this.fingers.size>1){
    let [a,b]=this.fingers.values(),d=Math.hypot(a[0]-b[0],a[1]-b[1])
    if(this.pinch&&d>0)this.zoom(d/this.pinch)
    this.pinch=d;return true
   }
   if(slide){if(this.measureTime==null||q[2]>=5)this.stage.orbit(x,y,e.shiftKey)}
   else{this.yaw=clamp(this.yaw-x*.007,-1.5,1.5);this.pitch=clamp(this.pitch+y*.007,-1.38,1.38)}
   return true
 }
 zoom(ratio){
   if(this.slide)this.stage.scale(ratio)
   else if(this.focus!=null)this.magnification=clamp(this.magnification/ratio,.19,3.4)
   else return false
   return true
 }
 syncGrowth(){
  for(let b of all('[data-organ]'))status(b,this.morph===+b.dataset.organ)
 }
 forecast(d){
   this.days=d;$('future').value=d;label('offset',d?'+'+d+' d':'Now')
   $('projected').hidden=!d
   $('forecastBadge').hidden=!d;label('forecastBadge','Growth preview · +'+d+' d')
   for(let k of ['feed','signal','rest','newSpecimen'])$(k).disabled=!!d
 }
 overview(){
  this.syncGrowth()
  const {line:l}=this,d=l.d
  label('nature',l.temper+' · '+(l.listening>.68?'dormant':d.stress>.49?'guarded':l.trust>.57?'familiar':'alert'))
  label('age',d.hours>=1?d.hours.toFixed(1)+' hours · '+d.contacts+' contacts · '+d.probes+' probes':'New growth · '+d.contacts+' contacts · '+d.probes+' probes')
  const v=this.days?l.preview(this.days):l.traits;v.forEach((t,i)=>$('g'+i).value=t)
  label('fieldNote',this.days?'Predicted form with no further contact. Select an organ for a close look.':l.newNote||'Try a slow rhythm, then look away. Each field of light leaves a different trace.')
  label('retention',l.unavailable?'Storage unavailable. This session still works in memory.':l.saved?'Traits and outcomes saved locally. Growth continues between visits.':'Off by default. Only traits and progress are saved in this browser, never your drawings.')
 }
 reset(){
   this.endStudy(false);this.stop(false);this.close();this.unpin()
   this.setBand(0,false);this.forecast(0);this.arm=null;this.approach=0;this.last=-1
   this.fingers.clear();this.line.lastTouch=-100
   $('slice').checked=false;$('blade').hidden=true
 }
 start(){
   const {io}=this
   if(this.incident)return
   if(!io.lab)io.toggle(true)
   if(io.paused)io.pause()
   this.reset();io.clear()
   this.memory={view:io.pilot.fromNow(),manual:io.pilot.manual,light:io.m.light,focus:io.m.focus,scan:io.m.scan}
   io.pilot.reset();io.m.light=io.m.focus=null;io.m.scan=false;io.snd.stop()
   this.incident=new Incident(this.line,io.snd,this.samples.size);this.selection=-5
   document.body.dataset.mode='case';$('incident').hidden=false
   this.caseUI()
 }
 stop(open=true){
   if(!this.incident)return
   let {io}=this,old=this.memory
   this.incident=null;$('incident').hidden=true;delete document.body.dataset.mode
   io.pilot.reset();io.snd.stop()
   if(old){
    io.pilot.manual=old.manual
    if(!old.manual){io.pilot.restore=old.view;io.pilot.lastInteraction=io.t}
    io.m.focus=old.focus;io.m.light=old.light;io.m.scan=old.scan
   }
   if(open){if(io.paused)io.pause();this.show('alert')}
   this.memory=null
 }
 caseUI(){
   let c=this.incident;if(!c)return
   const i=c.index,end=c.t>=duration
   const state=end?3:i>=0&&c.choices[i]===-1?i:-1
   label('timeLeft',clock(Math.ceil(duration-c.t)))
   label('holdCase',this.io.paused?'Resume':'Pause')
   label('caseName',end?'Aftermath':'Return line')
   if(this.selection!==state){
    this.selection=state
    $('fromCase').hidden=!(state===3&&c.end===4)
    $('decision').hidden=state<0
    if(state===3){
     label('question',endings[c.end].join('\n'));label('a0','Stay here');label('a1','Try again')
     $('decisionTime').hidden=true
    }else if(state>=0){
     let q=windows[state];label('question',q[2]);label('a0',q[3]);label('a1',q[4])
     $('decisionTime').hidden=false
    }
   }
   if(state>=0&&state<3){
    let [a,b]=windows[state];$('decisionTime').style.transform='scaleX('+clamp((b-c.t)/(b-a))+')'
   }
 }
 answer(j){
  const c=this.incident
  if(!c||this.io.paused)return
  if(c.t>=duration){
   if(j===0){$('decision').hidden=true;this.io.pilot.turn(this.io.t,true)}
   else{this.stop(false);this.start()}
  }else{c.choose(j);this.caseUI()}
 }
 tick(s,m){
   const {line,io}=this
   let dt=this.last<0?0:clamp(s.t-this.last,0,.18)
   this.last=s.t
   s.dt=io.paused?0:dt
   const lab=io.lab
   s.experiment=lab
   s.instrumentUse=lab&&(this.visible||this.focus!=null||this.band!==0)
   // Move the optical centre above the mobile tray, without displacing
   // contact, focus or parallax on the actual tank. Still exports stay centred.
   const tray=this.visible&&lab&&!this.slide&&innerWidth/innerHeight<=.93
   this.gateShift=mix(this.gateShift||0,tray?.197:0,m.reduced?1:1-Math.exp(-dt*14))
   s.tray=this.gateShift
   line.tick(s.dt,s,m,lab&&!this.incident&&!this.slide&&!this.days,this.world,io.snd)
   if(this.incident){
    s.after=null;s.heatLoss=0
    if(s.dt)this.incident.advance(s.dt)
    s.story=this.incident;this.incident.modify(s)
   }else if(lab){
    s.spectral=this.band
    if(this.days)s.traits=line.preview(this.days)
    if(this.morph!=null)s.morphFocus=this.morph
    if(this.focus!==null||this.band||$('slice').checked||this.visible){
     s.lit=Math.max(s.lit,.94)
     if(this.focus!==null||$('slice').checked||this.visible&&s.flatten>.07){
      s.flatten=0;s.opacityBody=1;s.filmSkin=0;s.bodyAngle*=.095;s.lean*=.13
      s.light=-1.27;s.L.set(1.856*sin(s.light),.23,1.856*cos(s.light))
     }
    }
    if($('slice').checked)s.dissection={depth:+$('sliceDepth').value*.01,angle:+$('sliceTurn').value*PI/180}
    if(this.morph==null)this.moveArm(s.dt,s)
    if(this.focus!=null&&s.ev>0){s.ev=0;s.heave=0;s.unzip=0;s.hideCuff=true}
    if(this.focus==null&&s.behind){s.infest=Math.min(1,s.behind*.24);s.probe={reach:.13*s.behind,push:0};s.pinSite=s.behind%4}
    s.feeding=clamp((line.phase-this.feed)/9)
    s.feedCharge=gate(0,.5,6,9,line.phase-this.feed)
    if(s.feedCharge>0){
      s.lean+=.083*s.feedCharge;s.bodyAngle+=.092*sin(s.life)*s.feedCharge
      s.inflate=Math.max(s.inflate,s.feedCharge*(.46+.31*sin(s.life*3)))
    }
   }
   this.pressure.step(s.dt,s.probe?.push||0,sites[s.pinSite||0].a)
   s.spring=this.pressure.p;s.wounds=this.pressure.marks
 }
 ui(){
  if(this.incident)this.caseUI()
  if(this.visible&&this.tab==='life')this.overview()
 }
 async photo(){
   if(this.busy)return
   const {io,world:w}=this
   const r=w.renderer,cn=r.domElement,limits=r.capabilities
   if(limits.maxTextureSize<4096||r.getContext().getParameter(r.getContext().MAX_RENDERBUFFER_SIZE)<3840){
     io.msg('4K is not supported on this graphics device.');return
   }
   this.busy=true
   let blob
   const prior=w.camera.aspect
   try{
    const rt=w.optics.target
    if(rt.samples){rt.samples=0;rt.dispose()}
    r.setPixelRatio(1);r.setSize(3840,2160,false);w.camera.aspect=16/9
    const s=io.state
    this.renderingStill=true
    if(this.slide)this.stage.render(this.slide,this.measureTime??s.t)
    else w.draw({...s,dt:0},io.m,io.view)
    blob=new Promise(ok=>cn.toBlob(ok,'image/png'))
   }catch{io.msg('This device could not render a 4K frame.')}
   finally{
    this.renderingStill=false
    w.camera.aspect=prior;io.pace.resize()
    if(this.slide)this.stage.render(this.slide,this.measureTime??io.state.t)
    else w.draw({...io.state,dt:0},io.m,io.view)
    this.busy=false
   }
   const b=await blob
   if(!b)return
   const a=document.createElement('a'),url=URL.createObjectURL(b)
   a.download='Lacuna-07-'+(this.slide?'sample-'+this.slide.kind:this.incident?'return-line':clock(io.state.f).replace(':','-'))+'-4K.png'
   a.href=url;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),40000)
 }
 bind(){
  const {io}=this
  btn('bench',()=>this.visible?this.close():this.show())
  btn('foldKit',()=>this.close())
  all('[data-kit]').forEach(b=>b.onclick=()=>this.chooseTab(b.dataset.kit))
  all('[data-band]').forEach(b=>b.onclick=()=>this.setBand(+b.dataset.band))
  this.setBand(0,false)
  $('slice').onchange=()=>{$('blade').hidden=!$('slice').checked}
  btn('findSmall',()=>{this.slot=2;this.chooseTab('sample')})
  $('site').onchange=()=>this.position($('site').selectedIndex)
  $('force').oninput=()=>label('forceOut',$('force').value)
  btn('parkArm',()=>{this.unpin();label('toolNote','Arm retracted. Select a site or open a slide.')})
  btn('press',()=>this.operate(false));btn('collect',()=>this.operate(true))
  btn('scopeBack',()=>this.endStudy())
  btn('measure',()=>this.caliper(this.measureTime==null))
  btn('scopeZero',()=>{this.caliper(false);this.stage.reset();$('sensor').selectedIndex=0;status($('scopePan'),false)})
  btn('scopePlus',()=>this.zoom(1.61));btn('scopeMinus',()=>this.zoom(.62))
  btn('scopePan',()=>status($('scopePan'),this.stage.pan=!this.stage.pan))
  $('sensor').onchange=()=>this.stage.mode=$('sensor').selectedIndex
  for(let key of ['savePNG','scopeStill','kitShot'])btn(key,()=>this.photo())
  btn('startIncident',()=>this.start());btn('abort',()=>this.stop())
  btn('holdCase',()=>{io.pause();this.caseUI()})
  for(let j of [0,1])btn('a'+j,()=>this.answer(j))
  $('future').oninput=()=>this.forecast(+$('future').value)
  btn('present',()=>this.forecast(0))
  for(let k of all('[data-organ]'))k.onclick=()=>{
    let i=+k.dataset.organ
    if(this.morph===i){this.unpin();this.syncGrowth();return}
    this.position(0);this.morph=i;this.syncGrowth()
  }
  btn('signal',()=>{
    if(this.line.phase-this.lastUse<2)return
    if(io.paused)io.pause()
    if(!this.line.signal(io.m.learned?io.m.chord:null))return
    this.lastUse=this.line.phase
    io.snd.knock('pipe',.175,.53);this.line.newNote=this.line.d.song&&io.m.learned?'It has adopted your intervals. Watch the choir valves as it answers.':'A call through the supply pipe. Listen to the intervals in its answer.'
  })
  btn('feed',()=>{
    if(io.paused)io.pause()
    if(this.line.phase-this.feed<9)return
    this.feed=this.line.phase;this.line.event('meals');io.snd.sample('eddy',.17,'wet',1.62)
    this.line.newNote='The gill is filtering the suspended grains.'
  })
  btn('rest',()=>{
    if(io.paused)io.pause()
    io.m.lastMove=io.t-10;this.line.rest=7.01;this.line.newNote='Let it settle. Watch the lids at the edge of the fold.'
  })
  $('persist').onchange=e=>{
    if(e.target.checked)e.target.checked=this.line.enable()
    else{
     try{this.line.store.removeItem(KEY);this.line.saved=false}
     catch{e.target.checked=true;this.line.unavailable=true}
    }
    this.overview()
  }
  btn('newSpecimen',()=>{
    if(!this.confirmUntil||performance.now()>this.confirmUntil){
      this.confirmUntil=performance.now()+4800;label('newSpecimen','Confirm new specimen?')
      setTimeout(()=>{if(performance.now()>=this.confirmUntil)label('newSpecimen','Forget & start a new life')},4900);return
    }
    this.confirmUntil=0
    if(!this.line.forget()){this.overview();return}
    this.forecast(0);this.unpin();this.syncGrowth();this.samples.clear();this.redrawSlides();this.pressure=new Pressure()
    this.feed=-20;this.sinceLight=-20;this.lastUse=-20
    $('persist').checked=false;label('labStart','Explore lab');io.clearMemory();this.overview()
    label('newSpecimen','Forget & start a new life')
  })
 }
}
