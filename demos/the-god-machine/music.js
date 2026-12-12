import {ease} from './machine.js?v=2'
let ctx,master,bank={},tracks={},mix,analyser,buf,prev=-1,last=-2,origin=0
export let muted=false,peak=0
const shots=new Map()
const studio=['vault','winding','unfold','iris','seed','eternity','return']
export function clearShots(){
 last=-1
 if(!ctx)return
 for(let [s,g] of shots){
 g.gain.cancelScheduledValues(ctx.currentTime);g.gain.setTargetAtTime(0,ctx.currentTime,.028);s.stop(ctx.currentTime+.15)
 }
 shots.clear()
}
let names=['pendulum','orbit','birth','tide','tick','ratchet','lock','crystal','weight',...studio]
let data=Promise.all(names.map(n=>fetch(globalThis.embeddedAudio?.[n]??('audio/'+n+(studio.includes(n)?'.mp3':'.wav'))).then(r=>r.arrayBuffer()).catch(()=>null)))
function play(name,vol,pan=0,rate=1,loop=false){
 if(!bank[name])return
 let s=ctx.createBufferSource(),g=ctx.createGain(),p=ctx.createStereoPanner()
 s.buffer=bank[name];s.loop=loop;g.gain.value=vol;p.pan.value=pan;s.playbackRate.value=rate
 s.connect(g).connect(p).connect(mix);s.start(0,loop?(ctx.currentTime-origin)%s.buffer.duration:0)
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
 if(ctx){if(ctx.state==='suspended')ctx.resume();return}
 ctx=new AudioContext();ctx.resume();master=ctx.createGain();mix=ctx.createDynamicsCompressor()
 mix.threshold.value=-9;mix.ratio.value=10;mix.attack.value=.002
 analyser=ctx.createAnalyser();buf=new Float32Array(analyser.fftSize)
 mix.connect(master).connect(analyser).connect(ctx.destination);master.gain.value=muted?0:.69
 await Promise.allSettled((await data).map(async (a,i)=>bank[names[i]]=await ctx.decodeAudioData(a)))
 origin=ctx.currentTime
 names.slice(0,4).forEach((n,i)=>tracks[n]=play(n,0,[.21,-.36,0,0][i],1,true))
}
export function mute(){muted=!muted;if(ctx)master.gain.setTargetAtTime(muted?0:.69,ctx.currentTime,.022)}
export function seconds(){return tracks.tide?ctx.currentTime-origin:null}
export function score(t,pan){
 if(!tracks.tide)return
 let now=ctx.currentTime,b=Math.floor((now-origin)*4),fade=(a,b)=>ease((t-a)/(b-a))
 let volumes=[.14*(1-fade(1,2.75))+.16*(fade(4,6)-fade(10,12)),.138*(fade(4.4,6)-fade(10,12)),.105*(fade(13.2,16)-fade(24,29)),.165*(fade(14,19)-fade(23,28))]
 names.slice(0,4).forEach((n,i)=>tracks[n].setTargetAtTime(volumes[i],now,.029))
 if(b!==prev){
 if(!(b%2)&&(t<2.6||(t>28.7&&t<32)||t>43.8))play('tick',.19,pan*.27,(b%4?1:.83)+Math.random()*.04)
 if(t>4.6&&t<11.4)play('ratchet',.08+Math.random()*.08,pan,.7+Math.random()*.65)
 prev=b}
 if(t<last)last=-1
 function cue(at,...args){if(last<at&&t>=at&&t-at<.25)play(...args)}
 cue(1.41,'vault',.67,-.1);cue(3.99,'winding',2.7,.32);cue(8.05,'unfold',.39,-.14)
 cue(13.04,'iris',.93,.16);cue(13.25,'eternity',.81)
 cue(31.87,'return',.74);cue(32.06,'seed',1.42)
 cue(2.53,'lock',.22);cue(3.6,'crystal',.21,-.2,.5)
 for(let i=0;i<6;i++)cue(4.55+i*.12,'ratchet',.18,pan,1+i*.08)
 cue(7.42,'crystal',.22,pan);cue(8.33,'weight',.18);cue(9.6,'lock',.33,.22,.74)
 cue(13.22,'crystal',.19,0,1.5);cue(14.21,'weight',.26,0,.75)
 last=t;analyser.getFloatTimeDomainData(buf)
 for(let v of buf)peak=Math.max(peak,Math.abs(v))
}
document.addEventListener('visibilitychange',()=>{if(ctx){if(document.hidden)ctx.suspend();else ctx.resume()}})
