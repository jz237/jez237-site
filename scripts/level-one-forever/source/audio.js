import sounds from './sounds.json'
import {clamp} from './world.js'
const music=['','bits','fields','ruins','dawn']
export class Mixer{
  constructor(options){
    this.options=options;this.ctx=null;this.buffers={};this.pending={};this.layers=new Map()
    this.queue=[];this.busy=0;this.session=0;this.shots=new Set();this.voiceSerial=0;this.voices=true;this.lastStep=0;this.lastHit=0;this.started=false;this.silent=false
  }
  prepare(){
    // Ask for the device format while the title loads. No source plays or
    // connects to the output until the player's first explicit gesture.
    if(this.ctx||this.clips)return
    try{
      const A=window.AudioContext||window.webkitAudioContext
      this.ctx=new A({latencyHint:'interactive'})
      if(this.ctx.state==='running')this.ctx.suspend().catch(()=>{})
    }catch{}
  }
  async wake(){
    if(!this.out){
      this.prepare()
      if(!this.ctx){this.silent=true;return}
      const c=this.ctx
      this.out=c.createGain();this.out.gain.value=this.options.mute?0:.77
      this.out.connect(c.destination)
      for(let k of ['score','foley','voices','breeze']){
        this[k]=c.createGain();this[k].connect(this.out)
      }
      this.score.gain.value=this.options.music?.61:0
      this.warm(['bits','rush','glass','fields'])
    }
    if(this.ctx.state!=='running')await this.ctx.resume().catch(()=>{})
    this.started=true
  }
  warm(ids){
    for(const id of ids)if(!this.pending[id]&&!this.queue.includes(id))this.queue.push(id)
    this.pump()
  }
  pump(){
    // Keep two music/ambience decodes in flight at most. A sound explicitly
    // requested by a jump or a change of era can skip ahead of this queue.
    while(this.queue.length&&this.busy<2){
      const id=this.queue.shift()
      if(this.pending[id])continue
      this.busy++
      this.decode(id).finally(()=>{this.busy--;setTimeout(()=>this.pump(),17)})
    }
  }
  async decode(id){
    if(!this.ctx||!sounds[id])return null
    if(this.buffers[id])return this.buffers[id]
    if(!this.pending[id]){
      this.pending[id]=fetch('sound/'+id+'.mp3')
        .then(r=>{if(!r.ok)throw Error(String(r.status));return r.arrayBuffer()})
        .then(buf=>this.ctx.decodeAudioData(buf))
        .then(v=>this.buffers[id]=v)
        .catch(()=>{delete this.pending[id];return null})
    }
    return this.pending[id]
  }
  ramp(node,value,time=.065){
    const p=node.gain,now=this.ctx.currentTime
    p.cancelScheduledValues(now)
    p.setTargetAtTime(value,now,time)
  }
  async sound(id,volume=1,rate=1,category='foley',offset=0,duration=0){
    if(!this.ctx)return
    const c=this.ctx,session=this.session,serial=this.voiceSerial,at=c.currentTime,b=await this.decode(id)
    if(!b||session!==this.session||category==='voices'&&(serial!==this.voiceSerial||!this.options.voice)||category==='foley'&&c.currentTime-at>.43)return
    let clip=c.createBufferSource(),g=c.createGain()
    this.shots.add(clip);clip.onended=()=>this.shots.delete(clip)
    clip.buffer=b;clip.playbackRate.value=rate
    clip.connect(g);g.connect(this[category])
    const now=c.currentTime
    g.gain.value=volume
    if(duration){
      g.gain.setValueAtTime(.001,now);g.gain.linearRampToValueAtTime(volume,now+.01)
      g.gain.setTargetAtTime(0,now+duration*.7,.017)
      clip.start(now,offset,duration)
    }else{clip.start(now,offset)}
    return clip
  }
  beep(f=645,length=.082,end=f,type='square',amp=.053,delay=0){
    const c=this.ctx;if(!c)return
    const wave=c.createOscillator(),gain=c.createGain()
    wave.connect(gain);gain.connect(this.foley)
    wave.type=type
    const at=c.currentTime+delay
    wave.frequency.setValueAtTime(f,at);wave.frequency.exponentialRampToValueAtTime(end,at+length)
    gain.gain.setValueAtTime(.0001,at)
    gain.gain.linearRampToValueAtTime(amp,at+.004);gain.gain.exponentialRampToValueAtTime(.0001,at+length+.07)
    wave.start(at);wave.stop(at+length+.08)
  }
  async layer(id,value){
    const c=this.ctx
    let l=this.layers.get(id)
    if(!l){
      if(value<.001)return
      l={goal:value};this.layers.set(id,l)
      const b=await this.decode(id);if(!b||l!==this.layers.get(id))return
      const clip=c.createBufferSource(),g=c.createGain()
      const ambient=id==='surf'||id==='wind'
      clip.buffer=b;clip.loop=true
      clip.loopStart=.059;clip.loopEnd=Math.max(.5,b.duration-.038)
      clip.connect(g);g.gain.value=0;g.connect(ambient?this.breeze:this.score)
      l.clip=clip;l.g=g;clip.start(0,.06)
    }else if(Math.abs(l.goal-value)<.005)return
    else l.goal=value
    if(l.g)this.ramp(l.g,l.goal,.24)
  }
  settings(){
    if(this.out)this.ramp(this.out,this.options.mute?0:.77)
  }
  pause(paused){
    if(!this.out)return
    if(paused)this.ctx.suspend().catch(()=>{})
    else this.ctx.resume().catch(()=>{})
  }
  reset(){
    this.session++
    for(const c of this.shots)try{c.stop()}catch{}
    this.shots.clear()
    for(const l of this.layers.values())try{l.clip.stop()}catch{}
    this.layers.clear()
    this.lastKey='';this.duckEnd=0
    for(let clip of [this.narrator,this.finale])try{clip?.stop()}catch{}
  }
  sync(s){
    const c=this.ctx
    if(!c||!this.started)return
    const key=[s.past,s.phase,s.hero.glide,this.options.music,c.currentTime<this.duckEnd].join('-')
    if(this.lastKey===key)return
    this.lastKey=key
    const ending=['end','reveal'].includes(s.phase),bits=s.past<3
    if(s.past>=2&&!this.clips){
      this.warm(['cloth','feet','surf','wind','ruins','dawn','splash','wood','cogs','coast','echo'])
      if(s.past===4)this.warm(['bell','turn','touch','geyser','flight','call','home','stars'])
    }
    const voice=c.currentTime<this.duckEnd
    this.ramp(this.score,this.options.music?(voice?.22:.7):0,.21)
    this.ramp(this.breeze,voice?.44:.93,.14)
    for(let j=1;j<=4;j++)this.layer(music[j],s.past===j&&!ending&&s.phase!=='start'?1:0)
    this.layer('surf',bits||s.phase==='start'?0:ending?.16:s.past===3?.21:.29)
    this.layer('wind',bits||s.phase==='start'?0:s.phase==='return'?.34:ending?.23:s.hero.glide?.17:.065)
  }
  async handle(e,s){
    const c=this.ctx;if(!c||!this.out)return
    const isMono=s.past===0,pixel=s.past===1||s.past===2
    switch(e.type){
      case 'start':this.beep();break
      case 'jump':
        if(isMono){if(s.elapsed>.16)this.beep();break}
        if(pixel)this.beep(e.again?562:330,.136,e.again?1173:783,s.past===1?'square':'triangle',.085)
        else {this.sound('cloth',.23,1.12+Math.random()*.12);this.beep(220,.11,660,'sine',.046)}
        break
      case 'land':
        if(isMono)break
        if(pixel)this.beep(156,.05,68,'triangle',.075)
        else if(e.slam)this.sound('wood',.81,.67)
        else this.sound('feet',.47,.89,'foley',.02,.36)
        break
      case 'step':
        if(s.past>=3&&c.currentTime-this.lastStep>.235){
          this.lastStep=c.currentTime
          this.sound('feet',.205,.93+Math.random()*.16,'foley',[.02,.52,.983,1.45][e.parity],.302)
        }break
      case 'sail':if(!isMono)this.sound('cloth',.54,.91);break
      case 'borrow':this.sound('glass',.62,.82+e.i*.09);break
      case 'dive':this.beep(420,.16,93,'triangle',.12);break
      case 'mill':this.sound('cogs',.79,.81);this.sound('splash',.43,.73);break
      case 'gate':if(e.i===3)this.sound('cogs',.86);else this.sound('glass',.68,.72+e.i*.1);break
      case 'era':
        if(!e.scrub&&c.currentTime-this.lastHit>.27){
          this.lastHit=c.currentTime
          if(e.value===0)this.beep()
          else if(e.value===1)this.beep(640,.25,1260,'square')
          else this.sound('rush',.26,1.18)
        }break
      case 'fall':if(!isMono)this.sound('splash',.63);else this.beep();break
      case 'secret':if(!isMono)this.sound('glass',.77,1+e.i*.04);else this.beep();break
      case 'voice':
        if(!this.options.voice)return
        try{this.narrator?.stop()}catch{}
        this.voiceSerial++;this.duckEnd=c.currentTime+sounds[e.id]+.45
        this.narrator=await this.sound(e.id,1.12,1,'voices')
        break
      case 'bell':this.sound('bell',1.18,.92);break
      case 'reveal':this.sound('cogs',.77);this.finale=await this.sound('flight',1.34,1,'score');break
      case 'glint':this.sound('glass',.19,.81+e.i*.05);break
      case 'emerge':this.sound('geyser',1.07);break
      case 'call':this.sound('call',1.2,.88);break
    }
  }
}
