// "A Measure Too Short" — chamber score in three interpolations and a nocturne.
// MIDI pitches, actual seconds. The performance is played note by note. The
// source is isolated real players, never a recording of the finished piece.
import {reel,inserts,outside} from './director.js?v=70'
import {mechanism,SKIP} from './escapology.js?v=70'
import {returns} from './fault.js?v=70'
const keys={pc:[43,50,57],pv:[62,72],cb:[34,42],vc:[40,47,53,60],va:[59,65],vn:[62,69,76],fl:[72,81],ob:[65,74],hn:[43,50,57],hp:[37.9,44.93,54.89,61.92,71.94],ti:[46.8,52.4]}
const stage={vn:-.48,va:-.22,vc:.31,cb:.54,ob:-.05,fl:.17,hn:-.38,hp:.62,ti:.1,pc:.33,pv:-.52}
const swell={vn:.56,vc:.43,va:.46,fl:.22,ob:.13,hn:.4,cb:.31}
const parts=[]
let origin=0,hidden=false
function put(i,at,key,d,v,pan=stage[i]){
 // The high oboe and upper bass sample retain the thinner reed and
 // rasping bow attack when played slightly down, instead of pitching up.
 const a=keys[i]
 const j=(i==='ob'&&key>=69)||(i==='cb'&&key>=38)?1:a.reduce((b,p,j)=>Math.abs(p-key)<Math.abs(a[b]-key)?j:b,0)
 const file=i+j
 parts.push({file,i,at:origin+at,key,d,v,pan,rate:2**((key-a[j])/12),attack:swell[i]??.002,hidden})
}
function line(name,arr,v=1){for(let [at,k,d,g=1,pan] of arr)put(name,at,k,d,v*g,pan)}
// The cam opens at 36% travel. Find its exact crossing, even as the
// pinion stops but the input, chain tension and the hoist continue.
export function trip(i,shaft='teeth',f=.36){
 let a=i,b=i+.34
 let x=mechanism(a)[shaft],dx=mechanism(b)[shaft]-x
 if(Math.abs(dx)<.000001)return null
 for(let k=0;k<12;k++){let m=.5*(a+b);if((mechanism(m)[shaft]-x)/dx<f)a=m;else b=m}
 return .5*(a+b)
}
function governor(){
 origin=inserts[0].start
 let scale=[50,57,62,64,53,60,62,69,43,50,57,62,55,62,57,52,45,52,55,57,50,57,60,64]
 const violin=[69,74,76,77,69,72,76,79,65]
 for(let i=0;i<=39;i++){
  const got=trip(i),tap=trip(i,'input',.18)
  if(tap===null)continue
  // Left-hand upper string is driven directly, low strings by the B wheel.
  if(i%3===2||i>24&&i%2===0)put('pv',tap,violin[(Math.floor(i/3)+3)%9],.84,.136)
  if(got===null)continue
  let w=mechanism(got+.085),j=Math.round(w.teeth+SKIP)
  const v=Math.min(.33,.117+Math.abs(w.velocity)*1.21+Math.abs(w.omega)*.21)
  const k=scale[j%scale.length]
  if(i!==13)put('pc',got,k,.86,v,.37+.15*Math.sin(w.output))
  if(i>14&&(j%4===2||j%4===3))put('hp',got+.248+w.lash,k+12,2,v*.54,-.51)
  if(i>20&&j%3!==0)put('pv',got+.52,violin[(j+3)%9],.85,v*.54)
 }
 line('vc',[[.11,38,6],[5,41,3.3],[8,43,3.7],[13.4,38,6],[18.4,33,4],[22,40,5],[26.5,41,5],[31,43,4],[35,45,4.8]],.236)
 line('va',[[2.26,57,4],[6.36,60,3],[9,62,2.8],[15.04,53,5],[19.2,55,3],[22.3,57,5],[27,60,4],[31,59,4],[34.4,57,5.7]],.171)
 line('ob',[[4.34,69,2.04],[6.6,67,1.37],[8.1,65,2.3],[10.52,64,1.23],[16.65,69,2.6],[19.37,67,1.6],[21.11,64,4.1]],.106)
 line('vn',[[9.47,76,2.22],[20.1,69,4.27],[24.6,72,2.7],[27,74,3.72],[30.75,76,2.42],[33.12,71,1.34],[34.6,69,5.55]],.154)
 line('hn',[[14.7,50,4.3],[27.31,45,4.3],[31,43,3.5],[34.56,50,5.2]],.16)
 line('ti',[[12.09,45,4.06,1.5],[24.15,50,2.21,.55],[31.11,43,4,.65],[38.15,45,2.5,.44]],.215)
 line('cb',[[12.28,26,5.14],[23.1,33,5.45],[29.8,31,4.66],[35,33,4.8]],.18)
}
// Tide: a seven-beat pendulum. At the instant of suspension the bass and
// pulse disappear. The harp and flute pass the rhythm between the cities.
function littoral(){
 origin=inserts[1].start
 const bars=[
 [0,38,57,64,69],[5.1,41,57,60,69],[10,43,58,62,70],
 [18.4,50,57,64,69],[24,46,53,62,69],[29,45,57,60,67],
 [34.1,41,53,64,69],[39.2,36,55,64,72],[44.2,38,53,62,69],
 [49.4,34,53,62,65],[54.7,43,58,62,67],[60,41,57,65,69],
 [65,40,55,62,67],[69.7,45,57,64,69],[74.2,38,57,62,65]]
 for(let [i,[s,b,h,m,n]] of bars.entries()){
  let ocean=i<3||i>=12,wide=i>=6&&i<9
  if(ocean||wide||i===10)put('cb',s,b<40?b:b-12,5.31,ocean?.202:.117)
  if(i!==3&&i!==4)put('vc',s+.13,b,5.22,ocean?.227:.151)
  put('va',s+.32,h,5.34,ocean?.19:.122)
  put('vn',s+.59,n,5.17,ocean?.152:.114)
  let notes=[h-12,n,m,b+12,m+12,h,n],p=[0,2,4,5,7,10,12]
  notes.forEach((k,j)=>{
   if(i===2&&j>4||i===3&&j<3||i%3===1&&j===4||i===13&&j>3)return
   let u=Math.sin(i*2.14+.317*j)
   put('hp',s+.091+.351*p[j]+u*.021,k,2.92,.093+(j%3===0?.079:0),u*.7)
  })
  if(ocean)put('hn',s+.11,m-12,4.68,.154)
 }
 line('fl',[[5,76,2.5],[7.61,77,2.2],[10,81,2.08],[12.2,79,2.85],
 [20.24,76,1.91],[22.38,74,1.31],[23.99,69,3.45],[27.55,72,1.32],[29.12,69,4.23],
 [35.4,76,2.23],[37.69,79,1.45],[39.29,81,3.17],[42.68,79,1.48],[44.37,77,2.12],[46.63,76,1.24],[48.18,74,2.79],
 [59,72,1.21],[60.33,69,3],[63.45,67,1.35],[65.31,64,3.54]],.114)
 line('ob',[[31.43,64,2.71],[34.27,65,3.89],[38.36,67,3.51],[43.99,69,3.76],[48.07,65,1.32],[49.51,62,4.21],[55.33,58,3.11],[60.12,60,3.42],[65.34,64,4.3],[69.88,69,3.19]],.106)
 line('ti',[[.12,50,3],[10.1,43,3.7],[72.92,45,3.54,1.2],[74.45,50,4,1.55]],.174)
}
// Descent and ascent: the 5+4 figure turns inside out as the tooth resolves.
function faultline(){
 origin=inserts[2].start
 const bass=[38,33,34,31,29,36,38,33,34,31,29,33,34,36,38,33]
 const roof=[69,64,65,67,69,67,65,64,65,62,60,64,65,67,69,76]
 const steps=[0,7,14,15,7,12,14,19,26]
 for(let j=0;j<16;j++){
  let x=j*5.16,k=bass[j],m=roof[j],strength=.72+.27*Math.cos(.42*j)
  let alt=[29,34].includes(k),dusk=j===6||j===7
  if(!dusk&&j!==5)put('cb',x,k,5.93,.192*strength)
  put('vc',x+.11,k+12,5.47,dusk?.112:.18)
  put('va',x+.41,m-7,5.31,dusk?.086:.152)
  if(j%3!==0||j>9)put('vn',x+.22,m,5.47,dusk?.11:.13)
  if(j<3||j>8)put('hn',x+.16,m-12,5.35,j>10?.197:.152)
  for(let i=0;i<9;i++){
   let a=x+i*.566+.055,step=steps[j<9?i:8-i]
   if(step===15&&alt)step++
   if(dusk&&i%3!==0||j<2&&i%4!==0)continue
   if(step<13)put('pc',a,k+step+12,1.27,.173*strength)
   if(i%2===0||j>10)put('hp',a+.17,k+step+12,2.17,.143*strength,.65*Math.cos(j*.71+i*.4))
   if(j>8&&i%2===1)put('pv',a+.29,k+step+24,.74,.089)
  }
  if(j>9||j===2)put('ti',x,k+12,3.4,j%2?.176:.092)
 }
 line('ob',[[14.44,67,1.08],[15.66,65,2.91],[18.8,62,1.92],[20.94,60,4.02],[25.92,64,4.19],
  [31.43,69,2.16],[33.89,67,1.21],[35.24,65,.91],[36.29,64,3.83],[41.66,62,2.9],[44.85,58,3.1],
  [52.03,60,3.08],[55.41,57,2.01],[57.55,64,3.19]],.146)
 line('fl',[[2.28,76,2.71],[5.29,74,2.95],[8.4,69,2.42],[10.81,72,2.9],[23.14,69,1.97],[25.99,67,3.72],
  [46.95,74,3.61],[50.8,76,2.52],[53.56,77,3.44],[57.23,76,4.15],[62.1,74,3.03],[65.28,72,1.87],
  [67.3,74,4.55],[72.56,77,2.6],[75.24,79,1.81],[77.63,81,4.69]],.132)
}
// A paired accent arrives out of step in each world, on an open fifth
// taken from the local electronic bed. The counterphrase is in the lens.
function answers(){
 const root=[33,38,38,33,38,38,33,31,31,31,31,38]
 for(let [j,t] of returns.entries()){
  const k=root[j],side=j%2?1:-1
  origin=outside(t)
  put('hp',-.43,k+24,2.06,.151,side*.6)
  put('pc',.033,k+12,1.56,.197,-side*.32)
  put('ti',.071,k+12,2.87,.081,0)
  put('va',.18,k+24,4.04,.082)
  put('vn',1.32,k+31,4.13,.082)
  put('hp',2.43,k+31,2.7,.116,-side*.6)
  if(j>1)put(j%3?'hn':'vc',-.8,k+12,4.57,.081)
 }
 origin=outside(558)
 for(let i=0;i<6;i++){
  let a=[8,12,10,6,4,2][i]*.5,k=[50,57,62,64,69,74][i]
  put(i<2?'pc':'pv',a+.11,k,1.414,.171,Math.sin(i*Math.PI/3)*.67)
  put(i<2?'vc':i<4?'va':'vn',a+.15,k,4.56,.12)
 }
 line('hn',[[9.11,50,5.27],[14.1,45,5.82],[20.32,46,4.12],[25.32,43,4.9],[30.21,45,5.08]],.141)
 line('vn',[[10.44,69,4.83],[15.44,74,4.93],[20.43,77,4.93],[25.42,76,4.93],[30.42,74,4.83]],.105)
 hidden=true
 line('cb',[[80,26,5.26],[85.29,31,4.88],[90.1,33,5.3],[95.51,26,5.63]],.135)
 line('vc',[[80.87,50,4.68],[85.48,46,4.91],[90.25,45,5.29],[95.57,38,5.27]],.146)
 line('va',[[81.05,57,4.42],[85.34,55,5.17],[90.42,57,5.16],[95.67,57,5.59]],.092)
 line('vn',[[81.19,69,4.48],[85.49,67,4.81],[90.52,64,5.24],[95.79,66,5.29]],.099)
 line('fl',[[81.43,76,2.59],[84.41,74,2.67],[87.45,69,2.71],[90.57,76,3.72],[95.63,74,5.05]],.086)
 line('hp',[[89.95,45,3.11],[90.59,52,4.12],[91.37,64,3.42],[92.13,69,4.31],[96.91,62,4.16],[98.2,69,3.99]],.132)
 // Leave a full breath of digital black between the final release and the answer.
 line('cb',[[35.3,26,5.45],[48.74,26,5.2],[54.05,34,5.8],[59.64,31,5.4],[65,33,5.7],[70,38,5],[75.16,26,5.88]],.19)
 line('hn',[[49.2,38,4.93],[54.31,41,5.21],[59.66,43,5.44],[65,45,5.31],[70,50,5.53],[75.21,50,5.92]],.153)
 line('vc',[[49.54,45,4.67],[54.59,50,5.07],[59.78,46,5.16],[65.36,52,4.76],[70.49,53,4.9],[75.41,50,5.43]],.178)
 line('vn',[[50.46,69,4.53],[55.04,65,4.44],[59.95,67,5.12],[65.49,69,4.72],[70.2,76,5.04],[75.53,74,5.32]],.142)
 line('ob',[[55.14,62,3.54],[60.12,65,3.67],[65.11,64,3.55],[69.77,69,1.12],[71.21,67,1.16],[72.64,65,1.21],[74.21,64,1.08],[75.62,62,4.4]],.124)
 line('hp',[[44.23,50,4.33],[45.77,57,4.1],[47.28,64,4.11],[48.53,69,4.23],[69.87,57,3.87],[70.33,64,3.48],[71,69,4.13],[71.6,74,4],[76,50,4.1],[76.57,57,3.68],[77.18,62,3.76]],.156)
}
governor();littoral();faultline();answers()
parts.sort((a,b)=>a.at-b.at)
export const scoreParts=parts

// Small look-ahead for stable attacks, not an independent playback clock.
// On a chapter seek renew only held notes. Release the old voices, including
// sources which were scheduled but have not started sounding yet.
export function orchestra(ctx,mix,hall){
 let active=new Set(),buffer=new Map(),cursor=0,last=-1,field=0,side=0,fired=0
 const queue=[...new Set(parts.map(p=>p.file))]
 const pool=async()=>{
  while(queue.length){
   let name=queue.shift()
   try{
    const r=await fetch('audio/orchestra/'+name+'.mp3')
    if(!r.ok)continue
    const b=await ctx.decodeAudioData(await r.arrayBuffer())
    buffer.set(name,b)
   }catch{}
  }
 }
 for(let n=0;n<4;n++)pool()
 const stage=ctx.createStereoPanner(),bus=ctx.createGain(),wet=ctx.createGain()
 wet.gain.value=.67;bus.gain.value=.85
 bus.connect(stage);stage.connect(mix);stage.connect(wet).connect(hall)
 function note(p,when,elapsed){
  const bank=buffer.get(p.file)
  if(!bank)return
  const at=Math.max(0,elapsed),dur=Math.min(p.d,bank.duration/p.rate-.014)-at
  if(dur<.073||at>.18&&p.attack<.1)return
  let start=ctx.currentTime+Math.max(0,when)
  const s=ctx.createBufferSource(),g=ctx.createGain(),pan=ctx.createStereoPanner()
  const one={s,g}
  s.buffer=bank;s.playbackRate.value=p.rate
  pan.pan.value=p.pan
  const a=Math.min(.34*dur,at>.12?.076:p.attack),b=Math.min(dur*.38,p.attack>.04?.704:.247)
  const energy=p.v*(p.i==='hp'?1.31:p.i==='ti'?.88:p.i==='vn'||p.i==='vc'?1.12:1)
  g.gain.setValueAtTime(0,start)
  g.gain.linearRampToValueAtTime(energy,start+a)
  g.gain.linearRampToValueAtTime(energy*(p.attack>.04?.97:.74),start+dur-b)
  g.gain.linearRampToValueAtTime(0,start+dur)
  s.connect(g).connect(pan).connect(bus)
  s.start(start,at*p.rate);s.stop(start+dur+.01)
  active.add(one);fired++
  s.onended=()=>{active.delete(one);s.disconnect();g.disconnect();pan.disconnect()}
 }
 function clear(){
  for(const {s,g} of active){
   const a=ctx.currentTime
   if(g.gain.cancelAndHoldAtTime)g.gain.cancelAndHoldAtTime(a)
   else {const now=g.gain.value;g.gain.cancelScheduledValues(a);g.gain.setValueAtTime(now,a)}
   g.gain.linearRampToValueAtTime(0,a+.039);s.stop(a+.048)
  }
  active.clear();cursor=0;last=-1
 }
 function play(sec){
  if(sec<0){if(last>=0)clear();return}
  if(last>=0&&(sec<last-.012||sec>last+.73))clear()
  if(last<0){while(cursor<parts.length&&parts[cursor].at<sec-8)cursor++}
  while(cursor<parts.length&&parts[cursor].at<=sec+.156){
   const p=parts[cursor++],dt=p.at-sec
   if((!p.hidden||reel.secret)&&dt+p.d>.045)note(p,dt,-dt)
  }
  last=sec
  let release=reel.piece?.i===0?mechanism(reel.local).velocity:0
  stage.pan.setTargetAtTime(Math.max(-.61,Math.min(.61,side*.27+release*.59)),ctx.currentTime,.087)
  wet.gain.setTargetAtTime(.67+.39*field,ctx.currentTime,.17)
 }
 return {clear,play,locate(camera){
   side=camera.matrixWorld.elements[8]
   field=Math.min(1,camera.position.length()*.042)
  },get stats(){return {loaded:buffer.size,fired,voices:active.size,score:parts.length,cursor}}}
}
