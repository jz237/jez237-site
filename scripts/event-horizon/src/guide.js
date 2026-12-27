import {lines} from './voice-points.js'
import {smooth} from './composition.js'

// Cue times follow the viewer's timeline, separately from the event time.
// A continuous quiet interval surrounds the point of convergence.
const cinema=[[.62,'edge'],[8,'ring'],[18.1,'detail'],[21.65,'glass'],
  [39.65,'arc'],[47.75,'break'],[54.55,'release'],[101.25,'seven'],[106.84,'eight'],
  [126.12,'turn'],[136.4,'inside'],[149.8,'relay'],[175.6,'left']]
const crossing=[[361,'edge'],[379,'eight'],[397.2,'seven'],[437,'turn'],[457,'inside'],[475.6,'left']]
const film=[[3.7,'detail'],[7,'glass'],[26.2,'ring'],[166.7,'arc'],[177.2,'break'],[224,'seven'],
  [288.9,'release'],[362,'edge'],[379,'eight'],[438,'turn'],[462,'inside'],[486.5,'relay']]
export const readings=Object.fromEntries(Object.entries({cinema,crossing,film,
  descent:[[486.5,'relay']],station:[[663.2,'relay']]}).map(([mode,cues])=>
  [mode,cues.map(([at,id])=>{
    const [offset,duration,text]=lines[id]
    return {id,at,offset,duration,text,end:at+Math.max(2.35,duration+.15)}
  })]))

export function cueAt(v){
  if(v.free||v.ended)return null
  const line=readings[v.mode]?.find(c=>c.at<=v.t&&v.t<c.end)
  if(line?.id==='left'&&Math.abs(v.scale-1)>.001)return null
  return line??null
}

// A single, opt-in, seekable dialogue stem. No browser speech service
// and no audio request or decoding on the normal startup path.
export class Narrator {
  constructor(mix,revision){
    this.mix=mix
    this.url='./guide.mp3?v='+revision
    this.enabled=false
    this.captions=null
    this.level=.86
    this.failed=false
  }
  subtitles(v){
    return this.captions??(v.mode==='cinema'||this.enabled&&this.failed)
  }
  load(){
    if(this.buffer||this.job||!this.enabled||this.mix.muted||this.failed)return
    this.job=fetch(this.url).then(res=>{
      if(!res.ok)throw Error('Narration unavailable')
      return res.arrayBuffer()
    }).then(async data=>{
      if(!this.mix.ctx)this.mix.prepare(true)
      const buf=await this.mix.ctx.decodeAudioData(data)
      if(buf.duration<46.5)throw Error('Incomplete narration')
      this.buffer=buf
    }).catch(()=>{
      this.failed=true
      this.onError?.()
    }).finally(()=>{this.job=null})
  }
  get current(){
    const p=this.playback
    return p&&p.origin<=this.mix.ctx.currentTime?p:null
  }
  stop(){
    const p=this.playback
    if(!p)return
    const now=this.mix.ctx.currentTime
    p.volume.gain.cancelScheduledValues(now)
    p.volume.gain.setTargetAtTime(0,now,.008)
    p.source.stop(p.origin>=now?now:now+.05)
    this.playback=null
  }
  sync(v,active){
    let cue=cueAt(v)
    const ctx=this.mix.ctx
    const usable=active&&this.enabled&&!v.trueLight&&!this.mix.muted&&!!readings[v.mode]&&!v.free
    if(usable&&!this.buffer)this.load()
    // The audio thread can start the next line while the display worker
    // advances through a busy main thread. Keep captions on the live clock.
    if(!cue&&usable&&this.buffer&&v.mode==='film'){
      cue=readings.film.find(c=>c.at>v.t&&c.at-v.t<=.4)
    }
    // Keep the original pitch. Captions still work during time-lapse.
    const pos=v.t-(cue?.at??0)
    if(!usable||!this.buffer||!cue||pos>=cue.duration||Math.abs(v.speed/v.scale-1)>.001||ctx.state!=='running'){
      this.stop()
      return 1
    }
    const now=ctx.currentTime
    if(this.playback?.cue!==cue||Math.abs(this.playback.origin+pos-now)>.14){
      this.stop()
      const source=ctx.createBufferSource(),volume=ctx.createGain()
      source.buffer=this.buffer
      source.connect(volume).connect(this.mix.guard)
      volume.gain.value=0
      const age=Math.max(0,pos),start=now+Math.max(0,-pos)
      source.start(start,cue.offset+age,cue.duration-age)
      if(pos<0)volume.gain.setTargetAtTime(this.level,start,.012)
      source.onended=()=>{source.disconnect();volume.disconnect()}
      this.playback={source,volume,origin:now-pos,cue}
    }
    if(pos<0)return 1
    this.playback.volume.gain.setTargetAtTime(this.level,now,.012)
    return 1-.72*this.level*smooth(pos/.19)*smooth((cue.duration-pos)/.25)
  }
}
