import {reel,inserts} from './director.js?v=70'
import {memory} from './witnesses.js?v=70'
import {resonator,bellows} from './acoustics.js?v=70'
import {orchestra,trip} from './ensemble.js?v=70'
let stage,curtain,coda,pit,lastFilm=-1
export function position(camera,act,t,point){stage?.(camera,act,t,point);pit?.locate(camera)}
import {ease} from './machine.js?v=70'
let chamber,air,tail,ctx,master,bank={},tracks={},mix,analyser,buf,prev=-1,last=-2,origin=0
export let muted=false,peak=0
const shots=new Map()
const studio=['scarab','terrain','drown','rite','ashes','vaultbreath','vault','winding','unfold','iris','seed','eternity','return']
export function clearShots(){
 scheduled=-1;last=-1;lastFilm=-1;pit?.clear()
 if(!ctx)return
 for(let v of voices.values()){v.g.gain.setTargetAtTime(0,ctx.currentTime,.03);v.s.stop(ctx.currentTime+.16)}voices.clear()
 for(let [s,g] of shots){
 g.gain.cancelScheduledValues(ctx.currentTime);g.gain.setTargetAtTime(0,ctx.currentTime,.028);s.stop(ctx.currentTime+.15)
 }
 shots.clear()
}
let names=['pendulum','orbit','birth','tide','strokeTip0','strokeTip1','strokeFrame0','strokeFrame1','ratchet','lock','crystal','weight',...studio]
let data=Promise.all(names.map(n=>fetch(globalThis.embeddedAudio?.[n]??('audio/'+n+(studio.includes(n)?'.mp3':['pendulum','orbit','birth','tide','weight'].includes(n)?'.flac':'.wav'))).then(r=>r.arrayBuffer()).catch(()=>null)))
function play(name,vol,pan=0,rate=1,loop=false,when=0){
 if(!bank[name])return
 let s=ctx.createBufferSource(),g=ctx.createGain(),p=ctx.createStereoPanner()
 s.buffer=bank[name];s.loop=loop;g.gain.value=vol;p.pan.value=pan;s.playbackRate.value=rate
 s.connect(g).connect(p).connect(mix)
 if(!loop){
 p.connect(chamber)
 if(name==='scarab'||name==='terrain'){
 let d=name==='scarab'?1.54:5.7,now=when||ctx.currentTime
 s.playbackRate.setValueAtTime(rate*1.15,now);s.playbackRate.linearRampToValueAtTime(rate*.89,now+d)
 p.pan.setValueAtTime(-.79,now);p.pan.linearRampToValueAtTime(.77,now+d)
 }}
 s.start(when,loop?(ctx.currentTime-origin+s.buffer.duration)%s.buffer.duration:0)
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
 // Stereo decaying impulse: concrete, glass, metal. The scene selects its send.
 chamber=ctx.createGain();chamber.gain.value=.12
 let reverb=ctx.createConvolver(),length=Math.floor(2.37*ctx.sampleRate)
 let impulse=ctx.createBuffer(2,length,ctx.sampleRate)
 for(let c=0;c<2;c++){
 let v=impulse.getChannelData(c),state=0
 for(let i=0;i<length;i++){state=state*.73+(Math.random()-.5)*.41;v[i]=state*Math.pow(1-i/length,4)}
 }
 reverb.buffer=impulse;chamber.connect(reverb).connect(mix)
 air=ctx.createBiquadFilter();air.type='lowpass';air.Q.value=-2;air.frequency.value=20200
 pit=orchestra(ctx,mix,chamber)
 stage=resonator(ctx,mix,chamber);coda=bellows(ctx,mix,chamber,shots);curtain=ctx.createGain()
 mix.connect(air).connect(curtain).connect(master).connect(analyser).connect(ctx.destination);master.gain.value=muted?0:.69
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
 if(when<ctx.currentTime||!(t<2.49||(t>28.65&&t<31.91)||(t>43.72&&t<45.8)||(t>355.5&&t<360.1)||(t>550.85&&t<585.85)))return
 let n=beat%2,distant=t>28&&t<46||t>355&&t<361
 let near=distant?0:1-ease((distance-1.4)/5)
 let pan=distant?.14:-.12,variation=.97+Math.random()*.055
 play('strokeTip'+n,(.018+.115*near)*variation,pan,1,false,when)
 play('strokeFrame'+n,(distant?.086:.213+.069*near)*variation,pan,1,false,when+.066)
}
export function score(t,pan,distance=18){
 if(!tracks.tide||held)return
 pit.play(reel.seconds);interpolations()
 if(reel.weight>.89){if(voices.size)decks(-25)}
 else {decks(t);escapement(t,distance)}
 coda(reel.branch&&t>=598?611:t)
 let now=ctx.currentTime,b=Math.floor((now-origin)*4),fade=(a,b)=>ease((t-a)/(b-a))
 let end=reel.finalBeat
 let quiet=1-.99*(fade(12.42,12.78)-fade(13.01,13.29))-.985*(fade(81.28,83)-fade(89.6,91.7))-.93*(fade(353,355.2)-fade(355.4,356.1))-.994*(fade(end-4,end-2.12)-fade(end-.33,end-.08))-fade(end+2.1,end+2.94)
 if(reel.branch)quiet*=1-fade(597.8,599.4)+fade(602,602.21)
 // Digital black is bracketed by a short ramp on either side.
 if((t>12.89&&t<13.008)||(t>83.25&&t<89.58)||(reel.branch&&t>599.48&&t<602)||(t>end-1.97&&t<end-.33)||t>end+3.2)curtain.gain.setValueAtTime(0,now)
 else curtain.gain.setTargetAtTime(Math.max(0,quiet),now,.024)
 let volumes=[.14*(1-fade(1,2.75))+.16*(fade(4,6)-fade(10,12)),.138*(fade(4.4,6)-fade(10,12)),.105*(fade(13.2,16)-fade(24,29)),.165*(fade(14,19)-fade(23,28))]
 // Bring the opening interval back in augmentation when the street lights strike.
 volumes[0]+=.104*(fade(282,289)-fade(298,303))+.137*(fade(313,324)-fade(333,344))
 volumes[2]+=.163*(fade(331,339)-fade(345,349))
 names.slice(0,4).forEach((n,i)=>tracks[n].setTargetAtTime(volumes[i]*(1-reel.weight),now,.029))
 if(b!==prev){
 if(t>4.6&&t<11.4)play('ratchet',.08+Math.random()*.08,pan,.7+Math.random()*.65)
 prev=b}
 if(t<last)last=-1
 function cue(at,...args){if(last<at&&t>=at&&t-at<.25)play(...args)}
 let under=fade(182.7,185)*(1-fade(253,261))
 air.frequency.setTargetAtTime(19800-under*17530,now,.11)
 chamber.gain.setTargetAtTime(.06+under*.44+.22*(fade(302,315)-fade(345,354)),now,.21)
 cue(568.5,'weight',.24,.18,.64);cue(574.8,'unfold',.29,-.42,.61)
 cue(582,'crystal',.119,.3,.53);cue(594.1,'vaultbreath',reel.secret?.23:.5,-.31,.72)
 if(reel.branch){cue(597.61,'lock',.127,-.32,.45);cue(607.11,'iris',.21,.11,.59);cue(626.1,'weight',.096,.38,.36);cue(646.01,'crystal',.091,.54,.41);cue(658.13,'iris',.103,-.26,.82)}
 if(last<end-.17&&t>=end-.17&&t<end+.4){
  const when=now+Math.max(0,end-t)
  play('strokeTip0',.164,0,.79,false,when);play('strokeFrame0',.344,0,.81,false,when+.066)
 }
 cue(192.54,'crystal',.112,-.53,.29);cue(198.29,'crystal',.089,.48,.4345)
 if(memory.seen&1)cue(200.82,'crystal',.208,.52,.72)
 if(memory.seen&2){
  cue(309.84,'crystal',.17,-.21,.61)
  cue(310.22,'crystal',.15,-.19,.915)
  cue(310.84,'crystal',.13,-.14,1.22)
 }
 if(memory.seen&4)for(let [i,w] of [445,461.5,473,480].entries())cue(w,'lock',.12,i%2?.54:-.54,.67+i*.041)
 cue(309.44,'strokeFrame1',.056,-.16,.73);cue(314.65,'winding',.35,.1,.72)
 cue(318.2,'scarab',.37,-.39,.49)
 cue(4.99,'scarab',1.09);cue(103.8,'terrain',.64);cue(116.3,'terrain',.41,0,.67)
 cue(138.1,'crystal',.46,0,.67);cue(182.57,'drown',1.78);cue(224.3,'vaultbreath',.66)
 cue(328,'rite',1.17);cue(346.2,'ashes',.69);cue(357.1,'lock',.34,.04,.74)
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
document.addEventListener('visibilitychange',()=>{if(ctx){if(document.hidden||held)ctx.suspend();else ctx.resume()}})
// Two rolling score decks; the preceding cue plays its four-second tail into the new act.
// Retain only the neighbouring acts in decoded memory.
const movements=['periapsis','thalassa','cathedral','larvae','archive','umbra','fold','arbor']
const accents=['ice','titan','gate','song','relay','gravity','prism','roots']
const cues=[32,52,45,7,8,49,30,25],beds=[.29,.75,.63,.33,.29,.4,.29,.68],effects=[.69,.58,1.48,.57,4.3,1.48,.75,2.4]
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
 s.buffer=buffer;p.pan.value=pan;g.gain.value=0;s.connect(g).connect(p).connect(mix)
 s.start(0,at)
 voices.set(name,v={s,g,start:now-at})
 }
 v.g.gain.setTargetAtTime((1-reel.weight)*gain*(name==="periapsis"?1-ease((at-37)/2.5)+ease((at-45.8)/4):1)*ease(at/(fade||.045))*ease((buffer.duration-at)/(fade||.22)),now,.03)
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
export function find(i){
 if(!ctx||!bank.crystal)return
 let a=[1,1.5,1.189207][i]
 play('crystal',.25,0,.61*a);play('lock',.082,.1,.73*a,false,ctx.currentTime+.23)
}
export function inspect(vault){if(ctx&&bank.crystal)play(vault?'crystal':'scarab',vault?.34:.62,0,vault?.52:1.28)}
export function hold(state){
 held=state
 if(ctx){if(state||document.hidden)ctx.suspend();else ctx.resume()}
}

// Contacts and resonances share the cam thresholds with the player piano.
const contacts=[]
for(let i=1;i<=39;i++){
 const a=inserts[0].start,x=trip(i),s=trip(i,'input',.18)
 contacts.push([a+s,'strokeTip'+(i%2),.069,-.43,.88+.08*Math.cos(i*1.73)])
 if(x!==null)contacts.push([a+x+.064,'strokeFrame'+(i%2),.152,.28,.87+.04*Math.sin(i*.26)])
 if(x!==null&&i>14)contacts.push([a+x+.153,'ratchet',.085,.49,.84+.08*Math.sin(i)])
}
for(let [i,list] of [
 [0,[[2.32,'winding',.58,-.47,.53],[10.4,'weight',.181,.14,.71],[11.62,'crystal',.11,-.26,1.34],[12.06,'lock',.236,.09,.46],[13.14,'crystal',.11,.36,.48],[15.12,'winding',.42,.48,.89],[25.5,'weight',.21,.29,.68],[35.82,'vaultbreath',.184,-.46,.81]]],
 [1,[[2.1,'drown',.43,.16,.46],[11.74,'iris',.138,-.14,.62],[15.23,'crystal',.081,.34,.47],[22.67,'drown',.166,-.23,.23],[30.12,'crystal',.074,.48,.61],[41.8,'rite',.143,.18,.61],[54.7,'ashes',.198,-.41,.73],[64.12,'crystal',.086,-.31,.39],[72.91,'drown',.91,.2,.76],[74.18,'weight',.23,-.44,.611]]],
 [2,[[.51,'vaultbreath',.248,.32,.52],[11.07,'terrain',.27,.04,.81],[19.11,'terrain',.19,.38,.56],[32.22,'scarab',.136,-.13,.48],[39.36,'terrain',.19,-.14,.41],[50.5,'vault',.35,.44,.51],[61,'weight',.291,-.12,.51],[66.73,'winding',.81,.31,.43],[72.42,'unfold',.304,-.31,.52],[79.51,'lock',.102,.34,.46]]]
])for(let [a,...p] of list)contacts.push([inserts[i].start+a,...p])
function interpolations(){
 let cut=reel.seconds+.138
 if(cut<lastFilm)lastFilm=-1
 if(reel.piece||reel.seconds<2)for(let [s,name,g,p,r] of contacts){
  if(lastFilm<s&&cut>=s&&reel.seconds-s<.14)play(name,g,p,r,false,ctx.currentTime+Math.max(0,s-reel.seconds))
 }
 lastFilm=cut
}
