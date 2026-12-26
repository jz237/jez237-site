// The Unspent Light. A deterministic chamber score for two drifting
// oscillators, low strings, struck glass and an almost inaudible mechanism.
// The mix follows the observer's watch. Seeking re-enters held notes.
import {clamp} from './kerr.js'
const envelopes=[8,8,12,12,6,.75,.25]
const chords=[[38,45,50,53,64],[34,41,50,57,60],[36,43,50,55,64],[31,43,50,58,62],
              [38,45,52,53,60],[41,48,53,57,67],[34,46,50,53,60],[33,45,52,55,62]]
const sequence=[0,2,1,0,3,2,6,7, 0,1,2,4,5,2,6,7, 3,4,1,5,0,6,3,7, 4,0,2,1,4,3,6,0,
  0,2,3,4,7,4,0,0, 0,0,1,3,2,6,4,0, 1,3,6,4,2,4,0,1, 6,0,3,1,4,7,0,0, 0,0,0,2,1,3,4,0]
const motif=[74,69,76,77,64,65,72,67,69,62,64,69,65,62,57,62]
const db=n=>Math.pow(2,n/12)
const sm=x=>{x=clamp(x,0,1);return x*x*(3-2*x)}
function shape(t,points) {
  for(let i=1;i<points.length;i++){
    if(t>points[i][0])continue
    const [a,x]=points[i-1],[b,y]=points[i]
    return x+(y-x)*sm((t-a)/(b-a))
  }
  return points.at(-1)[1]
}
function notes(){
  const rows=[]
  const add=(start,length,instrument,note,amp,p,attack,release)=>rows.push({
    start,length,instrument,amp,p,attack,release,rate:db(note-[45,50,0,0,69][instrument])})
  for(let i=0;i<72;i++){
    const start=i*10,c=chords[sequence[i]]
    if((start>=390&&start<430)||start===650)continue
    for(let j=0;j<5;j++){
      const p=[-.16,.25,-.44,.56,.18][j]*(i%3===1?-1:1)
      const bowed=(i>3&&i<33&&j>=2&&j<=3)||(i>44&&i<61&&j===2)
      const gain=[.20,.127,.103,.067,.044][j]
      add(start+j*.39,15.7-j*.28,bowed?1:0,c[j],gain,p,4.3+j*.39,6.7)
    }
    if(i%4!==2 && i<63 && i!==38){
      const n=motif[i%16]
      add(start+3.05,5.6,4,n,.057,-.37,.09,3.3)
      if(i%3===1)add(start+6.9,6.7,4,n-5,.032,.58,.09,3.9)
    }
  }
  add(384,53,0,50,.094,0,11,9)
  add(393,28,1,57,.024,-.19,10,13)
  add(425,26,1,50,.055,.27,9,11)
  for(let i=0;i<4;i++)add(670+i*10.4,7,4,motif[i],.053,.24*Math.sin(i),.16,4)
  return rows
}
export const score=notes()
export function bank(buffer){
  const bytes=new Int16Array(buffer)
  if(bytes.length!==24000*47)throw new Error('Instrument bank incomplete')
  return bytes
}
export class Music {
  constructor(data) {
    this.data=data
    this.muted=false
    this.levels=[.87,.62,.72]
    this.tracks=new Map()
    this.events=new Set()
  }
  // No voices are created here. Keep the output suspended until a
  // gesture starts playback. Some browsers require that gesture even
  // for construction, so the same setup can run on first play.
  prepare(suspended=false){
    if(!this.ctx){
      const ctx=this.ctx=new AudioContext({latencyHint:'interactive'})
      if(suspended&&ctx.state==='running')ctx.suspend().catch(()=>{})
      this.master=ctx.createGain()
      this.master.gain.value=0
      const guard=this.guard=ctx.createDynamicsCompressor()
      guard.threshold.value=-7
      guard.ratio.value=5
      guard.attack.value=.006
      guard.release.value=.35
      this.master.connect(guard)
      guard.connect(ctx.destination)
      const convolver=this.room=ctx.createConvolver()
      const dur=ctx.sampleRate*3
      const room=ctx.createBuffer(2,dur,ctx.sampleRate)
      let seed=322
      for(let i=0;i<2;i++){
        const buf=room.getChannelData(i)
        for(let j=0;j<dur;j++){
          seed=(Math.imul(seed,1664525)+1013904223)>>>0
          buf[j]=(seed/2147483648-1)*Math.exp(-6*j/dur)*sm(j/700)
        }
      }
      convolver.buffer=room
      const wet=this.wet=ctx.createGain()
      wet.gain.value=.31
      convolver.connect(wet).connect(this.master)
      this.buses=this.levels.map(()=>{
        const b=ctx.createGain()
        b.gain.value=0
        b.connect(this.master)
        b.connect(convolver)
        return b
      })
      let offset=0
      this.pcm=envelopes.map(secs=>{
        const buffer=ctx.createBuffer(1,secs*24000,24000)
        const dst=buffer.getChannelData(0)
        for(let j=0;j<dst.length;j++)dst[j]=this.data[offset++]/32768
        return buffer
      })
    }
  }
  get audioTap(){
    if(!this.tap){
      this.tap=this.ctx.createMediaStreamDestination()
      this.guard.connect(this.tap)
    }
    return this.tap
  }
  async start(){
    this.prepare()
    if(this.ctx.state!=='running')await this.ctx.resume()
  }
  voice(i,bus,rate,pan,amount,at=0,loop=false){
    const c=this.ctx
    const src=c.createBufferSource(),gain=c.createGain(),panner=c.createStereoPanner()
    src.buffer=this.pcm[i];src.loop=loop
    src.playbackRate.value=rate
    gain.gain.value=amount
    panner.pan.value=pan
    src.connect(gain).connect(panner).connect(this.buses[bus])
    src.start(0,(at%src.buffer.duration+src.buffer.duration)%src.buffer.duration)
    const sound={src,gain}
    if(bus===2)this.events.add(sound)
    src.onended=()=>{this.events.delete(sound);src.disconnect();gain.disconnect();panner.disconnect()}
    return sound
  }
  reset(){
    this.narrator?.stop()
    for(const {src,gain} of [...this.tracks.values(),...this.events]){
      gain.gain.setTargetAtTime(0,this.ctx.currentTime,.02)
      src.stop(this.ctx.currentTime+.12)
    }
    this.events.clear()
    this.tracks.clear()
    if(this.wet){
      const now=this.ctx.currentTime
      this.wet.gain.cancelScheduledValues(now)
      this.wet.gain.setTargetAtTime(0,now,.018)
      this.wet.gain.setTargetAtTime(.31,now+.4,.37)
    }
    this.lastBeacon=this.lastBeat=this.lastTick=undefined
  }
  update(t,active,beat,pg,trueLight=false,beacon,duck=1){
    if(!this.ctx)return
    const now=this.ctx.currentTime
    const silent=!active||this.muted||trueLight||t>=660&&t<661
    const closing=t>=660&&t<=720?sm((720-t)/1.86):1
    this.master.gain.setTargetAtTime(silent?0:1.53*closing,now,.023)
    if(silent){this.narrator?.stop();if(this.tracks.size||this.events.size)this.reset();return}
    if(Math.abs(t-(this.lastT??t))>.44)this.reset()
    this.lastT=t
    const energy=shape(t,[[0,.19],[15,.6],[66,.95],[100,.82],[186,1.12],[254,.57],[308,.93],[358,.72],[385,.51],
      [409,.22],[419,.094],[422,.094],[447,.57],[511,.72],[573,.61],[622,.4],[649,.19],[659,0],[662,0],[676,.72],[686,.38],[691,.055],[696,.07],[704,.47],[713,.17],[718,0],[720,0]])
    const quiet=sm((Math.abs(t-420)-1.4)/17)*sm(Math.abs(t-660)/4)*(.055+.945*sm((Math.abs(t-692)-1.4)/7))
    this.buses[0].gain.setTargetAtTime(energy*this.levels[0]*duck,now,.09)
    this.buses[1].gain.setTargetAtTime(.165*quiet*this.levels[1]*duck,now,.15)
    this.buses[2].gain.setTargetAtTime(this.levels[2]*Math.sqrt(duck),now,.07)
    if(!this.tracks.has(-1)){
      this.tracks.set(-1,this.voice(2,1,1,-.84,1,t,true))
      this.tracks.set(-2,this.voice(3,1,1,.84,1,t,true))
    }
    for(let i=0;i<score.length;i++){
      const n=score[i],age=t-n.start
      let v=this.tracks.get(i)
      if(age<0 || age>n.length){
        if(v){
          v.gain.gain.setTargetAtTime(0,now,.03)
          v.src.stop(now+.13)
          this.tracks.delete(i)
        }
        continue
      }
      if(!v){
        v=this.voice(n.instrument,0,n.rate,n.p,0,age*n.rate,n.instrument<2)
        this.tracks.set(i,v)
      }
      v.gain.gain.setTargetAtTime(n.amp*sm(age/n.attack)*sm((n.length-age)/n.release),now,.03)
    }
    const cycle=Math.floor(beat), tick=Math.floor(t*1.02)
    if(this.lastBeat!==undefined && cycle!==this.lastBeat && quiet>.01)this.voice(5,2,clamp(pg,.03,18),.11,.114*quiet)
    if(this.lastTick!==undefined && tick!==this.lastTick && Math.abs(t-420)>.6 && t<660)this.voice(6,2,.88,-.28,.011*(1.-.6*quiet))
    const n=beacon==null?null:Math.floor(beacon)
    if(n!=null&&this.lastBeacon!=null&&n!==this.lastBeacon)this.voice(6,2,.63,.38,.052)
    this.lastBeacon=n
    this.lastBeat=cycle;this.lastTick=tick
  }
}
