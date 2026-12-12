import {ease} from './machine.js?v=4'
let ctx,master,bank={},tracks={},mix,analyser,buf,prev=-1,last=-2,origin=0
export let muted=false,peak=0
const shots=new Map()
const studio=['vaultbreath','vault','winding','unfold','iris','seed','eternity','return']
export function clearShots(){
 scheduled=-1;last=-1
 if(!ctx)return
 for(let v of voices.values()){v.g.gain.setTargetAtTime(0,ctx.currentTime,.03);v.s.stop(ctx.currentTime+.16)}voices.clear()
 for(let [s,g] of shots){
 g.gain.cancelScheduledValues(ctx.currentTime);g.gain.setTargetAtTime(0,ctx.currentTime,.028);s.stop(ctx.currentTime+.15)
 }
 shots.clear()
}
let names=['pendulum','orbit','birth','tide','strokeTip0','strokeTip1','strokeFrame0','strokeFrame1','ratchet','lock','crystal','weight',...studio]
let data=Promise.all(names.map(n=>fetch(globalThis.embeddedAudio?.[n]??('audio/'+n+(studio.includes(n)?'.mp3':'.wav'))).then(r=>r.arrayBuffer()).catch(()=>null)))
function play(name,vol,pan=0,rate=1,loop=false,when=0){
 if(!bank[name])return
 let s=ctx.createBufferSource(),g=ctx.createGain(),p=ctx.createStereoPanner()
 s.buffer=bank[name];s.loop=loop;g.gain.value=vol;p.pan.value=pan;s.playbackRate.value=rate
 s.connect(g).connect(p).connect(mix);s.start(when,loop?(ctx.currentTime-origin+s.buffer.duration)%s.buffer.duration:0)
 if(!loop){
 shots.set(s,g);s.onended=()=>shots.delete(s)
 if(studio.includes(name)){
 let end=ctx.currentTime+s.buffer.duration/rate
 g.gain.setValueAtTime(vol,end-(name==='return'||name==='eternity'?2.15:.19))
 g.gain.linearRampToValueAtTime(0,end)
 }
 }
 return g.gain
}
export async function enable(){
 if(ctx){if(!held&&ctx.state==='suspended')ctx.resume();return}
 ctx=new AudioContext();ctx.resume();master=ctx.createGain();mix=ctx.createDynamicsCompressor()
 mix.threshold.value=-9;mix.ratio.value=10;mix.attack.value=.002
 analyser=ctx.createAnalyser();buf=new Float32Array(analyser.fftSize)
 mix.connect(master).connect(analyser).connect(ctx.destination);master.gain.value=muted?0:.69
 await Promise.allSettled((await data).map(async (a,i)=>bank[names[i]]=await ctx.decodeAudioData(a)))
 origin=ctx.currentTime+.12
 names.slice(0,4).forEach((n,i)=>tracks[n]=play(n,0,[.21,-.36,0,0][i],1,true))
}
export function mute(){muted=!muted;if(ctx)master.gain.setTargetAtTime(muted?0:.69,ctx.currentTime,.022)}
export function seconds(){return tracks.tide?ctx.currentTime-origin:null}
let scheduled=-1
function escapement(t,distance){
 // Schedule the two contacts on the audio clock, independent of rAF jitter.
 let beat=Math.floor((ctx.currentTime-origin+.112)*2)
 if(beat<=scheduled)return
 scheduled=beat
 let when=origin+.5*beat
 if(when<ctx.currentTime||!(t<2.49||(t>28.65&&t<31.91)||(t>43.72&&t<45.8)||t>550.85))return
 let n=beat%2,distant=t>28&&t<46
 let near=distant?0:1-ease((distance-1.4)/5)
 let pan=distant?.14:-.12,variation=.97+Math.random()*.055
 play('strokeTip'+n,(.018+.115*near)*variation,pan,1,false,when)
 play('strokeFrame'+n,(distant?.086:.213+.069*near)*variation,pan,1,false,when+.066)
}
export function score(t,pan,distance=18){
 if(!tracks.tide||held)return
 decks(t);escapement(t,distance)
 let now=ctx.currentTime,b=Math.floor((now-origin)*4),fade=(a,b)=>ease((t-a)/(b-a))
 let volumes=[.14*(1-fade(1,2.75))+.16*(fade(4,6)-fade(10,12)),.138*(fade(4.4,6)-fade(10,12)),.105*(fade(13.2,16)-fade(24,29)),.165*(fade(14,19)-fade(23,28))]
 names.slice(0,4).forEach((n,i)=>tracks[n].setTargetAtTime(volumes[i],now,.029))
 if(b!==prev){
 if(t>4.6&&t<11.4)play('ratchet',.08+Math.random()*.08,pan,.7+Math.random()*.65)
 prev=b}
 if(t<last)last=-1
 function cue(at,...args){if(last<at&&t>=at&&t-at<.25)play(...args)}
 cue(226.1,'vaultbreath',.63);cue(1.41,'vault',.67,-.1);cue(3.99,'winding',2.7,.32);cue(8.05,'unfold',.39,-.14)
 cue(13.04,'iris',.93,.16);cue(13.25,'eternity',.81)
 cue(31.87,'return',.74);cue(32.06,'seed',1.42)
 cue(2.53,'lock',.22);cue(3.6,'crystal',.21,-.2,.5)
 for(let i=0;i<6;i++)cue(4.55+i*.12,'ratchet',.18,pan,1+i*.08)
 cue(7.42,'crystal',.22,pan);cue(8.33,'weight',.18);cue(9.6,'lock',.33,.22,.74)
 cue(13.22,'crystal',.19,0,1.5);cue(14.21,'weight',.26,0,.75)
 last=t;analyser.getFloatTimeDomainData(buf)
 for(let v of buf)peak=Math.max(peak,Math.abs(v))
}
document.addEventListener('visibilitychange',()=>{if(ctx){if(document.hidden||held)ctx.suspend();else ctx.resume()}})
// Two rolling score decks; the preceding cue plays its four-second tail into the new act.
// Retain only the neighbouring acts in decoded memory.
const movements=['periapsis','thalassa','cathedral','larvae','archive','umbra','fold','arbor']
const accents=['ice','titan','gate','song','relay','gravity','prism','roots']
const cues=[33,24,47,28,23,49,30,25],beds=[.29,.75,.63,.33,.29,.4,.29,.68],effects=[.69,.58,1.48,.57,4.3,1.48,.75,2.4]
let buffers=new Map(),voices=new Map(),loading=new Set(),held=false
function preload(file){
 if(loading.has(file)||buffers.has(file))return
 loading.add(file)
 fetch(globalThis.embeddedAudio?.[file]??('audio/'+file+'.mp3')).then(r=>r.arrayBuffer()).then(a=>ctx.decodeAudioData(a)).then(a=>buffers.set(file,a)).catch(()=>buffers.set(file,null)).finally(()=>loading.delete(file))
}
function filmTrack(name,at,gain,pan=0,fade=0){
 let buffer=buffers.get(name),v=voices.get(name),now=ctx.currentTime
 if(!buffer||at<0||at>=buffer.duration)return
 if(v&&Math.abs(now-v.start-at)>.29){v.s.stop();voices.delete(name);v=null}
 if(!v){
 let s=ctx.createBufferSource(),g=ctx.createGain(),p=ctx.createStereoPanner()
 s.buffer=buffer;p.pan.value=pan;g.gain.value=0;s.connect(g).connect(p).connect(mix);s.start(0,at)
 voices.set(name,v={s,g,start:now-at})
 }
 v.g.gain.setTargetAtTime(gain*(name==="periapsis"?1-ease((at-37)/2.5)+ease((at-45.8)/4):1)*ease(at/(fade||.045))*ease((buffer.duration-at)/(fade||.22)),now,.03)
}
function decks(t){
 let n=Math.floor((t-46)/64)
 let keep=new Set()
 for(let i=Math.max(0,n-1);i<=Math.min(n+1,7);i++){
 let age=t-46-i*64
 if(age>69||age< -17||(age>64&&!voices.has(movements[i])))continue
 keep.add(movements[i]);keep.add(accents[i]);preload(movements[i]);preload(accents[i])
 filmTrack(movements[i],age,beds[i],0,3.8)
 filmTrack(accents[i],age-cues[i],effects[i],.33*Math.sin(i*7))
 }
 for(let [key,v] of voices)if(!keep.has(key)){
 v.g.gain.setTargetAtTime(0,ctx.currentTime,.024);v.s.stop(ctx.currentTime+.16);voices.delete(key)
 }
 for(let key of buffers.keys())if(!keep.has(key))buffers.delete(key)
}
export function hold(state){
 held=state
 if(ctx){if(state)ctx.suspend();else ctx.resume()}
}
