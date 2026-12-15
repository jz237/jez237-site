// Metres here are acoustic scale, not scenery units. Rebase around the camera
// for the astronomical shots; each emitter has its own radial velocity history.
import {T,V,smooth} from './atelier.js?v=60'
import {memory} from './witnesses.js?v=60'
const up=new V(),forward=new V(),world=new V(),v=new V(),direction=new V(),prev=new V()
const axes=[['positionX','positionY','positionZ'],['forwardX','forwardY','forwardZ'],['upX','upY','upZ']]
function vector(node,axis,v,time){
 for(let i=0;i<3;i++)node[axes[axis][i]].setTargetAtTime(v.getComponent(i),time,.021)
}
const tune=[36.708,43.654,32.703,48.999,36.708,27.5,32.703,36.708,27.5,43.654,36.708]
const gates=[46,98,142,186,232,261,305,366,430,494]
const anchors=[
 [0,-1.37,.75],[0,0,0],[0,0,-12],[0,1.5,0],[0,-3,0],[0,0,0],[0,0,0],[0,8,0],[0,0,0],[0,0,-9],[0,-1,0]
]
const scale=[1.6,.47,.29,.39,.58,.74,.53,.46,1.1,.74,.74]
function aperture(t,a,b,c,d){return smooth(t,a,b)*(1-smooth(t,c,d))}
export function resonator(ctx,dry,reflections){
 const listener=ctx.listener
 let rng=21,noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*3.79),ctx.sampleRate),data=noise.getChannelData(0)
 let state=0;for(let j=0;j<data.length;j++){rng=(Math.imul(rng,1103515245)+12345)>>>0;state=.79*state+(rng/4294967296-.5)*.52;data[j]=state}
 // Low reinforcement is mono; location comes from the upper partials.
 const sub=ctx.createOscillator(),bass=ctx.createGain(),octave=ctx.createOscillator(),body=ctx.createGain()
 sub.connect(bass).connect(dry);octave.connect(body).connect(dry)
 bass.gain.value=body.gain.value=0;sub.start();octave.start()
 let send=ctx.createGain();send.gain.value=0
 for(let [time,pan,mix] of [[.037,-.59,.23],[.084,.57,.18],[.183,-.32,.116],[.257,.33,.083]]){
  const d=ctx.createDelay(1),p=ctx.createStereoPanner(),a=ctx.createGain(),cut=ctx.createBiquadFilter()
  d.delayTime.value=time;p.pan.value=pan;a.gain.value=mix;cut.frequency.value=2680
  send.connect(d).connect(cut).connect(a).connect(p).connect(dry)
 }
 const emitters=Array.from({length:3},(_,i)=>{
  let s=i===2?ctx.createBufferSource():ctx.createOscillator(),tone=ctx.createBiquadFilter(),g=ctx.createGain(),p=ctx.createPanner()
  if(i===2){s.buffer=noise;s.loop=true;tone.type='bandpass';tone.Q.value=.91}
  else{s.type=i?'sine':'triangle';tone.frequency.value=530}
  g.gain.value=0
  p.panningModel='HRTF';p.rolloffFactor=.46;p.refDistance=2;p.maxDistance=40
  s.connect(tone).connect(g).connect(p);p.connect(dry);p.connect(reflections);p.connect(send)
  s.start()
  return {s,p,g,tone,r:0}
 })
 let then=0,act=-2,slide=0
 const to=(param,x,k=.044)=>param.setTargetAtTime(x,ctx.currentTime,k)
 function frame(camera,id,t,point){
  if(ctx.state!=='running'||!isFinite(t))return
  let now=ctx.currentTime,dt=now-then
  if(dt<.018&&act===id)return
  let reset=act!==id||dt>.24
  then=now;act=id
  let idx=id+1,rate=scale[idx],f=tune[idx],u=Math.max(0,t)
  camera.getWorldDirection(forward);up.set(0,1,0).applyQuaternion(camera.quaternion)
  if(listener.forwardX){vector(listener,1,forward,now);vector(listener,2,up,now)}
  else listener.setOrientation(...forward.toArray(),...up.toArray())
  let rush=0
  for(let end of gates)rush+=aperture(t,end-4.8,end-1.94,end-1.62,end+.29)
  let water=aperture(t,179,186,249,260),hall=aperture(t,185,191,222,231)+aperture(t,303,309,333,346)
  let structure=aperture(t,3,9,10,12.41)+aperture(t,13.5,15.85,16.1,18.25)+aperture(t,326,330,333,349)+aperture(t,560,571,575,581)
  let guest=aperture(t,590,600,604,607.8)
  let rumble=aperture(t,102,105,109,113)+aperture(t,115,119,121,125)+aperture(t,150,155,158,162)+aperture(t,381,389,399,422)
  const space=1-aperture(t,12.46,12.8,13.12,13.71)-aperture(t,81.3,83,89.8,93)-aperture(t,353,356,360,362)-smooth(t,605,607.75)
  let note=(memory.last<0?1:[1,1.5,1.189207][memory.last])
  to(send.gain,.08+.77*hall+.22*water)
  let bassLine=f*(1-.17*guest+.043*Math.sin(t*.9)*rush)
  to(sub.frequency,bassLine,.13);to(octave.frequency,2*bassLine,.1)
  let a=Math.min(.2,.122*rush+.108*structure+.089*rumble+.168*guest+.024*hall)*space
  to(bass.gain,a*(.84+.16*Math.cos(4*Math.PI*u)),.084);to(body.gain,a*.38,.063)
  let motion=reset?0:Math.min(1,camera.position.distanceTo(prev)*rate/(8*dt))
  slide+=(motion-slide)*.25;prev.copy(camera.position)
  world.fromArray(anchors[idx])
  if(id===1)world.set(camera.position.x+.7,0,camera.position.z-4)
  if(point)world.copy(point)
  for(let i=0;i<3;i++){
   let e=emitters[i];v.copy(world)
   if(i===1)v.add(direction.set(Math.cos(t*.58)*3,Math.sin(t*.81)*1.55,-Math.sin(t*.58)*3))
   if(i===2){
    v.copy(camera.position).add(direction.set(Math.sin(t*2.1)*3,1.3*Math.cos(t),4*Math.cos(t*2.1)))
    if(t>101&&t<142)v.set(camera.position.x+1.7,camera.position.y-1,Math.round(camera.position.z/9)*9)
   }
   v.sub(camera.position).multiplyScalar(rate)
   let r=v.length(),speed=reset?0:(r-e.r)/dt;e.r=r
   // Only the upper voices glide. Bound discontinuities on chapter jumps.
   let doppler=T.MathUtils.clamp(84/(84+T.MathUtils.clamp(speed,-20,26)),.79,1.29)
   v.clampLength(.05,34)
   if(e.p.positionX)vector(e.p,0,v,now);else e.p.setPosition(v.x,v.y,v.z)
   if(i<2){
    let k=i===0?3:6*note
    to(e.s.frequency,f*k*doppler*(1+.006*Math.cos(t*.72)),.046)
    to(e.g.gain,space*(.007+structure*.035+hall*.013+guest*.04+water*.008)*(i?.54:1))
   }else{
    to(e.s.playbackRate,doppler*.93)
    to(e.tone.frequency,138+762*slide+410*rush+124*hall)
    to(e.g.gain,space*(.011+.084*slide+.31*rush+.18*water+.25*rumble+.13*structure+.25*guest))
   }
  }
 }
 return frame
}

// A canon for two tuned rings. A slow seven-note wheel keeps the original
// half-second escapement, a five-note wheel answers on the open eighths.
// All notes are scheduled in audio time and enter the same acoustic chamber.
export function bellows(ctx,mix,room,shots){
 const reed=ctx.createPeriodicWave(new Float32Array(8),Float32Array.of(0,1,.35,.12,.05,.02,.04,.008))
 const bell=ctx.createPeriodicWave(new Float32Array(8),Float32Array.of(0,1,.078,.22,.059,.097,.013,.025))
 const lead=[0,7,12,14,19,15,7]
 const answer=[[24,26,31,19,22],[27,31,26,19,24],[31,19,24,26,27],[26,27,22,19,31]]
 let slot=-1,at=-1
 function strike(note,when,gain,pan,attack,length,brass){
  const voice=ctx.createOscillator(),vel=ctx.createGain(),p=ctx.createStereoPanner()
  voice.setPeriodicWave(brass?reed:bell)
  const hertz=73.4162*Math.pow(2,note/12)
  voice.frequency.setValueAtTime(hertz*(brass?.996:1.004),when)
  voice.frequency.exponentialRampToValueAtTime(hertz,when+attack*1.8)
  vel.gain.value=0
  vel.gain.setValueAtTime(0,when)
  vel.gain.linearRampToValueAtTime(gain,when+attack)
  vel.gain.exponentialRampToValueAtTime(.00003,when+length)
  p.pan.value=pan
  voice.connect(vel).connect(p);p.connect(mix);p.connect(room)
  voice.start(when);voice.stop(when+length+.01)
  shots.set(voice,vel);voice.onended=()=>shots.delete(voice)
 }
 return function play(t){
  if(t<563.78||t>=605.5){at=slot=-1;return}
  const i=Math.floor((t+.122-564)*4)
  if(t<at||t-at>.52)slot=-1
  at=t
  if(i<0||slot===i)return
  slot=i
  const time=564+i*.25,when=ctx.currentTime+Math.max(0,time-t)
  const breath=smooth(time,563,575)*(1-smooth(time,591,605.5))
  const chord=answer[memory.last+1]
  if(!(i%16)){
   const bass=[-5,-5,0,0,-2,-4,-5,0,-5,-5,0][i/16]
   strike(bass,when,.063*breath,0,.83,5.51,true)
   strike(bass+19,when,.021*breath,.28,.96,5.78,true)
  }
  if(i%2===0){
   const b=i/2,slow=1-smooth(time,586,598)
   if(b%7!==5&&slow>.01)strike(lead[b%7],when,breath*(b%7?.031:.066)*slow,-.39*Math.cos(.31*b),.031,1.77,true)
  }else if(i>=25&&i%10!==7){
   const j=(i-1)/2
   if(time<594||j%4===0)strike(chord[j%5],when,.027*breath,.71*Math.sin(i*.29),.016,2.58,false)
  }
 }
}
