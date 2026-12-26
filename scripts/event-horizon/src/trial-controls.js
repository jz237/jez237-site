import {$,all,text,show,pressed} from './dom.js'
import {compareClocks,dualLength,dualEnd,dualCrossing,stacked,isTrial,names} from './experiments.js'
import {timeText} from './course.js'
import {M_SEC,DEG} from './kerr.js'

const descriptions={
  dual:'Both cameras show lantern 8. The station receives a delayed, redshifted image.',
  alignment:'Each change rotates a lantern’s whole trajectory. The images come from solving for the light that reaches you.',
  escape:'At maximum thrust, the ship can reach 99.95% of light speed relative to nearby free fall.'
}
const watch=seconds=>String(Math.floor(seconds/3600)).padStart(2,'0')+':'+timeText(seconds%3600)
const sign=x=>x<0?'−':x>0?'+':''
const wide=x=>x<.000005?'0.00°':x.toFixed(x<.01?5:x<1?3:2)+'°'
const path=points=>points.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join(' ')
const setPath=(id,value)=>$(id).setAttribute('d',path(value))

export class TrialControls{
  constructor(controls){
    this.c=controls
    const v=this.v=controls.v
    const action=fn=>e=>{fn(e);e.currentTarget.blur();controls.wake()}
    for(const el of all('[data-trial]'))el.onclick=action(()=>controls.run(el.dataset.trial,undefined,el.dataset.trial==='dual'))
    for(const el of all('[data-clock]'))el.onclick=action(()=>{
      const t=+el.dataset.clock
      this.seek(t,t===0)
    })
    this.buttons=[]
    for(let i=0;i<7;i++){
      const b=document.createElement('button')
      this.buttons.push(b)
      b.textContent=i+1
      b.onclick=action(()=>{
        v.test.selected=i
        this.alignSync()
      })
      $('lantern-picker').appendChild(b)
    }
    const change=x=>{
      v.test.adjust(v.test.selected,x)
      v.target(null,true)
      this.alignSync()
      controls.wake()
    }
    $('offset').oninput=e=>change(+e.target.value)
    $('five').onclick=action(()=>change(5))
    $('zero').onclick=action(()=>{
      v.test.reset()
      change(0)
    })
    $('meet').onclick=action(()=>this.seek(420,false))
    $('approach').onclick=action(()=>this.seek(v.range[0],true))
    $('sustain').onclick=action(()=>{
      if(v.mode!=='escape'||v.ended)return
      this.locked=!this.locked
      if(this.locked)this.ignite()
      this.lockUI()
    })
    $('reset-engine').onclick=action(()=>controls.run('escape',this.v.escapeStart??undefined,false))
    this.locked=false
  }
  seek(t,playing){
    const {c,v}=this
    v.seek(t)
    v.target(null,true)
    v.playing=playing
    c.app.last=null
    c.audio.reset()
    if(playing&&!c.audio.muted)c.audio.start().catch(()=>c.sound(false))
  }
  ignite(){
    const {c,v}=this
    if(v.mode!=='escape')return
    if(!v.playing){
      if(!c.audio.muted)c.audio.start().catch(()=>c.sound(false))
      v.playing=true
      c.app.last=null
    }
    c.wake()
  }
  stop(){
    this.locked=false
    this.c.burn=0
    for(const key of ['w','a','s','d','q','e'])this.c.keys.delete(key)
    this.lockUI()
  }
  lockUI(){
    pressed($('sustain'),this.locked)
    text('sustain-text',this.locked?'Cut power':'Max outward')
  }
  sync(){
    const {mode,aspect}=this.v,trial=isTrial(mode)
    const b=document.body
    b.classList.toggle('trial',trial)
    b.dataset.trial=trial?mode:''
    b.classList.toggle('stacked',mode==='dual'&&stacked(aspect))
    show('pair',mode==='dual')
    show('flight',mode==='escape')
    show('alignment',mode==='alignment')
    show('trial-note',trial)
    text('trial-desc',descriptions[mode]||'')
    text('normal-rate',mode==='dual'?'1× · time lapse':'Real time')
    text('trial-name',mode==='dual'?'Two clocks · time lapse':names[mode]||'')
    text('burn-text',mode==='escape'?'Hold thrust':'Thrust')
    for(const el of all('[data-details]'))el.hidden=trial&&el.dataset.details!==mode
    for(const el of all('[data-trial]'))pressed(el,el.dataset.trial===mode)
    $('scrub').disabled=mode==='escape'
    $('scrub').setAttribute('aria-label',trial?'Scrub the experiment':'Scrub the film')
    text('label-option',mode==='alignment'?'Number the lanterns':'Label lanterns and pulsar')
    if(mode==='alignment')this.alignSync()
    this.lockUI()
  }
  resize(){
    const v=this.v,mode=v.mode
    if(this.c.hidden)return
    if(mode==='alignment'){
      const a=document.querySelector('#alignment .instrument-strip').getBoundingClientRect().bottom
      const b=document.querySelector('#alignment .editor').getBoundingClientRect().top
      const font=parseFloat(getComputedStyle(document.documentElement).fontSize)*.72
      const ruler=b-a>236
      const edge=b-(ruler?font*3.15:0)
      if(edge>a+40)v.cutout={center:(a+edge)*.5/innerHeight,room:(edge-a)/innerHeight,top:a,bottom:edge,font,ruler}
      show('angle-scale',ruler)
      $('angle-scale').style.top=(b-2.72*font)+'px'
    }else if(mode==='dual'){
      document.body.classList.toggle('stacked',stacked(v.aspect))
      const top=document.querySelector('.station .watch').getBoundingClientRect().bottom
      const end=document.querySelector(stacked(v.aspect)?'#dual-actions':'.station .transmission').getBoundingClientRect().top
      const section=stacked(v.aspect)?innerHeight*.5:0
      v.cutout={signal:Math.min(.5,Math.max(.38,((top+end)*.5-section)/(innerHeight-section)))}
    }else v.cutout=null
  }
  alignSync(){
    const {delta,selected}=this.v.test
    for(const [i,b] of this.buttons.entries()){
      const val=sign(delta[i])+Math.abs(delta[i]).toFixed(1)+'°'
      b.title='Lantern '+(i+1)+' · '+val
      b.setAttribute('aria-label',b.title)
      pressed(b,i===selected)
      b.classList.toggle('shifted',!!delta[i])
    }
    text('launch-label','Launch '+(selected+1))
    const offset=delta[selected]
    text('delta',sign(offset)+Math.abs(offset).toFixed(1)+'°')
    $('offset').value=offset
    $('offset').setAttribute('aria-valuetext',offset.toFixed(1)+' degrees')
    $('five').title='Rotate lantern '+(selected+1)+' by five degrees'
  }
  diagram(clock){
    const v=this.v
    const point=(lag,r)=>[8+324*lag/38.75,10+99*(8.65-r)/(8.65-1.6)]
    if(!this.signal){
      const fall=[point(0,8.65)],signal=[[0,point(0,8.65)]]
      for(let n=0;n<=dualLength*2;n++){
        const c=compareClocks(v.fall,v.tables.station,n/2)
        if(n<=2*dualEnd)fall.push(point(c.lag,c.event.r))
        signal.push([c.lag,point(c.lag,c.emitted.r)])
      }
      this.signal=signal
      setPath('path-local',fall)
    }
    const dot=point(clock.lag,clock.emitted.r)
    setPath('path-signal',this.signal.filter(p=>p[0]<clock.lag).map(p=>p[1]).concat([dot]))
    $('signal-dot').setAttribute('cx',dot[0])
    $('signal-dot').setAttribute('cy',dot[1])
  }
  clocks(s){
    const {v}=this,c=s.compare
    document.body.classList.toggle('stacked',stacked(v.aspect))
    const region=c.ended?'Inner horizon':Math.abs(v.t-dualCrossing)<.06?'Outer horizon':v.t<dualCrossing?'Outside':'Inside'
    text('fall-time',watch(c.falling))
    text('station-time',watch(c.station))
    text('sent-time',watch(c.received))
    text('fall-r','r = '+c.event.r.toFixed(3)+' · '+region)
    text('station-g',(100*c.light.g).toFixed(1)+'% of emitted frequency')
    text('sent-r','r = '+c.emitted.r.toFixed(3))
    show('after-fall',c.ended)
    if(c.ended&&this.lag!==c.lag)this.diagram(c)
    this.lag=c.lag
    for(const el of all('[data-clock]'))pressed(el,Math.abs(+el.dataset.clock-v.t)<.06)
  }

  flightReport(){
    const {test,fall,free}=this.v
    if(this.finished===test)return
    this.finished=test
    const {baseline,trace,initial}=test,elapsed=free.elapsed
    const point=([t,r])=>[5+348*t/Math.max(elapsed,baseline),9+96*(initial-r)/(initial-fall.marks.inner)]
    const start=fall.atRadius(initial)
    const nominal=Array.from({length:128},(_,i)=>{
      const t=i*baseline/127
      return point([t,fall.atTime(start.tau+t/M_SEC).r])
    })
    setPath('flight-actual',trace.map(point))
    setPath('flight-free',nominal)
    const diff=elapsed-baseline
    text('comparison','Flight '+timeText(elapsed,1)+' · Free fall '+timeText(baseline,1))
    text('end-line',Math.abs(diff)<.05?'Your watch matched free fall.':
      'You '+(diff>0?'gained ':'lost ')+Math.abs(diff).toFixed(1)+' seconds. Peak speed '+(100*test.peak).toFixed(2)+'% of light speed.')
  }
  flight(s){
    const {v,c}=this,flight=s.flight
    const powered=v.test.firing&&v.playing
    text('beta',(flight.beta*100).toFixed(2)+'% c')
    text('ship-r',s.F.r.toFixed(4))
    text('cutoff',timeText(Math.max(0,s.left),1))
    text('radial-rate','dr/dτ  '+sign(flight.dr)+(Math.abs(flight.dr)/M_SEC).toFixed(5)+' / s')
    text('thrust-label',powered?(this.locked?'Max outward thrust':'Max thrust'):v.playing?'Coasting':v.free.elapsed>0?'Paused':'Engine ready')
    $('inward').classList.toggle('hot',powered)
    $('speed-track').firstChild.style.transform='scaleX('+flight.beta+')'
    if(v.ended){
      if(this.locked||c.burn)this.stop()
      this.flightReport()
    }
  }
  update(s){
    const {v}=this
    if(v.mode==='dual')this.clocks(s)
    if(v.mode==='escape')this.flight(s)
    if(v.mode==='alignment'){
      if(v.cutout?.ruler){
        // Exact gnomonic scale at the height of the ruler. The two
        // endpoints are symmetric about the optical axis in azimuth.
        const focus=.5*innerHeight/Math.tan(v.camera.fov*DEG/2)
        const y=parseFloat($('angle-scale').style.top)-innerHeight*.5
        const distance=Math.hypot(focus,y)
        const size=degrees=>2*distance*Math.tan(.5*degrees*DEG)
        const degrees=[60,30,15,10,5,2,1,.5,.25,.1,.05,.02,.01,.005].find(n=>size(n)<=Math.min(innerWidth*.23,165))??.005
        $('angle-scale').style.width=size(degrees)+'px'
        const label=degrees+'°'
        if($('angle-scale').firstChild.textContent!==label)$('angle-scale').firstChild.textContent=label
      }
      text('gap',wide(s.angles.angle))
      text('until',Math.abs(v.t-420)<.005?'00:00.00':sign(v.t-420)+timeText(v.t-420,2))
      text('meeting-gap',wide(s.angles.meeting))
    }
  }
}
