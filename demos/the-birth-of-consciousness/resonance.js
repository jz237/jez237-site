// A continuous, breathing D ninth, spreading from one reed to eight.
// Independent of the narrative clock: leaving the rail does not stop the score.
import {clamp,smooth} from './memory.js'
export function room(a,score,bus){
 const chorus=a.createGain(),tone=a.createBiquadFilter()
 chorus.gain.value=0;tone.type='lowpass';tone.frequency.value=540
 chorus.connect(tone).connect(score)
 const voices=[73.416,110,146.832,220,293.66,329.63,440,587.33]
 let filters=[]
 for(let [i,hz] of voices.entries()){
 let pan=a.createStereoPanner(),v=a.createGain(),osc=a.createOscillator(),lfo=a.createOscillator(),depth=a.createGain()
 osc.type=i<3?'triangle':'sine';osc.frequency.value=hz*(1+.00073*Math.sin(i*15))
 v.gain.value=0;lfo.frequency.value=.036+i*.013;depth.gain.value=2.9
 lfo.connect(depth).connect(osc.detune);osc.connect(v).connect(pan).connect(chorus)
 osc.start();lfo.start();filters.push({v,pan})}
 // A tiny stereo room, excited by nearby membranes rather than the full mix.
 let air=a.createBuffer(1,a.sampleRate*2,a.sampleRate),d=air.getChannelData(0),seed=38
 for(let i=0;i<d.length;i++){seed=(seed*16807)%2147483647;d[i]=seed/1073741824-1}
 let listen=a.createGain(),reverb=a.createConvolver(),ir=a.createBuffer(2,a.sampleRate*1.7,a.sampleRate)
 for(let k=0;k<2;k++){let channel=ir.getChannelData(k);for(let i=0;i<channel.length;i++)channel[i]=d[(i+k*773)%d.length]*Math.pow(1-i/channel.length,4)}
 reverb.buffer=ir;listen.gain.value=.24;listen.connect(reverb).connect(bus)
 let next=0
 return {
 breath(x,y,strength){
 let now=a.currentTime;if(now<next)return;next=now+.22
 let src=a.createBufferSource(),p=a.createPanner(),g=a.createGain(),filter=a.createBiquadFilter()
 src.buffer=air;filter.type='bandpass';filter.frequency.value=720+440*y;filter.Q.value=4
 filter.frequency.exponentialRampToValueAtTime(310+strength*210,now+1.3)
 p.panningModel='HRTF';p.positionX.value=x*1.45;p.positionY.value=y*.6;p.positionZ.value=-.6
 g.gain.value=0;g.gain.linearRampToValueAtTime(.084*strength,now+.19);g.gain.exponentialRampToValueAtTime(.0001,now+1.44)
 src.connect(filter).connect(g).connect(p);p.connect(bus);p.connect(listen);src.start(now,.19);src.stop(now+1.45)
 },
 step(o,sim,offset){
 let t=a.currentTime,z=smooth(-1,2.15,Math.log10(o.distance||1))
 chorus.gain.setTargetAtTime(o.free&&!o.paused?.74:0,t,o.paused?.032:o.free?.49:.39)
 tone.frequency.setTargetAtTime(385+z*2000,t,.29)
 for(let [i,{v,pan}] of filters.entries()){
 let amount=(.016+.018*Math.sin(.07*sim+i*3.85)**2)*(i===2||i===3?1:.08+.92*smooth(0,.24+i*.085,z))
 v.gain.setTargetAtTime(amount,t,.22)
 pan.pan.setTargetAtTime(clamp((i%2?1:-1)*z*.79+offset*.12,-1,1),t,.12)
 }
 }}
}
