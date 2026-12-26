import {Mixer} from './audio.js'
import sounds from './sounds.json'
import {clamp} from './world.js'

// Direct media URLs keep playback available in browsers without Web Audio
// and on engines that do not implement HTML media for Blob URLs.
export class MediaMixer extends Mixer{
  constructor(prefs){
    super(prefs);this.clips=new Set();this.buffers.beep='sound/beep.wav'
  }
  wake(){
    if(this.started)return
    this.started=true
    this.ctx={get currentTime(){return performance.now()/1000},state:'running'}
    this.score={volume:.6};this.breeze={volume:.92};this.foley=this.voices={volume:1}
    this.out={volume:this.options.mute?0:.77}
    for(const name of Object.keys(sounds))this.buffers[name]='sound/'+name+'.mp3'
  }
  ramp(group,value){
    group.volume=value
    for(let c of this.clips)this.level(c)
  }
  level(c){
    c.el.volume=clamp(c.volume*c.bus.volume*this.out.volume,0,1)
    c.el.muted=!c.el.volume
  }
  run(c){
    try{c.el.play()?.catch(()=>{if(!c.el.loop)c.stop()})}catch{c.stop()}
  }
  play(url,volume,rate,category,loop=false,offset=0,duration=0){
    if(!url||this.clips.size>18)return
    const el=new Audio(url),c={el,volume,bus:this[category]}
    el.loop=loop;el.preload='auto';el.playbackRate=clamp(rate,.55,1.9);el.preservesPitch=false
    c.stop=()=>{el.pause();this.clips.delete(c)}
    el.onended=el.onerror=c.stop
    if(offset||duration){
      el.onloadedmetadata=()=>{el.currentTime=offset}
      if(duration)el.ontimeupdate=()=>{if(el.currentTime>offset+duration)c.stop()}
    }
    this.clips.add(c);this.level(c)
    if(this.ctx.state==='running')this.run(c)
    return c
  }
  async sound(id,volume=1,rate=1,category='foley',offset=0,duration=0){
    return this.play(this.buffers[id],volume,rate,category,false,offset,duration)
  }
  beep(f=645){this.play(this.buffers.beep,.41,f/645,'foley')}
  async layer(id,value){
    const old=this.layers.get(id)
    if(old?.goal===value)return
    if(!value){old?.clip?.stop();this.layers.delete(id);return}
    if(old?.clip){old.goal=value;old.clip.volume=value;this.level(old.clip);return}
    const l={goal:value};this.layers.set(id,l)
    if(this.layers.get(id)===l)l.clip=this.play(this.buffers[id],value,1,id==='surf'||id==='wind'?'breeze':'score',true)
  }
  pause(stop){
    if(!this.ctx)return
    this.ctx.state=stop?'suspended':'running'
    for(const c of this.clips)if(stop)c.el.pause();else this.run(c)
  }
  reset(){for(const c of this.clips)c.stop();super.reset()}
}
