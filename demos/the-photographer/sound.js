import {smooth} from './grain.js';
import {output,slide} from './spatial.js';
import {lines,durations,portraitHold} from './story.js';
const beds=['air','square','steps','motors','tram'];
const time=(ctx)=>ctx.currentTime;
function gain(ctx,dest,value=1){
 const node=ctx.createGain();node.gain.value=value;node.connect(dest);return node;
}
function meter(ctx,dest){
 const node=ctx.createAnalyser();node.fftSize=1024;node.connect(dest);
 const buffer=new Float32Array(node.fftSize);
 return {node,rms:()=>{node.getFloatTimeDomainData(buffer);let sum=0;for(let x of buffer)sum+=x*x;return Math.sqrt(sum/buffer.length)}};
}
// Give the room, the portrait and the print their own quiet turn.
// Copy each sample once, splitting within a -77 dB pause, never
// time-stretching a voice. This is still a single seekable take.
function spaceForRose(ctx,take){
 const cut=Math.round(2.72*take.sampleRate);
 const hold=Math.round(portraitHold*take.sampleRate);
 const length=take.length+hold;
 const out=ctx.createBuffer(take.numberOfChannels,length,take.sampleRate);
 for(let i=0;i<take.numberOfChannels;i++){
  const from=take.getChannelData(i),to=out.getChannelData(i);
  to.set(from.subarray(0,cut));
  to.set(from.subarray(cut),cut+hold)
 }
 return out
}
export class Sound{
 constructor(caption){
  this.caption=caption;this.muted=false;this.cc=true;this.active=null;this.paused=false;
  this.loads={};this.buffers={};this.loops={};this.failures=[];this.heard=[];this.rings=0;
  this.load('nar-intro');
 }
 load(name){
  return this.loads[name]??=fetch('audio/'+name+'.mp3').then(res=>{
   if(!res.ok)throw Error(name+' HTTP '+res.status);return res.arrayBuffer()
  }).catch(e=>{this.failures.push(e.message);return null})
 }
 async decode(name){
  if(!this.ctx||this.buffers[name])return this.buffers[name];
  const data=await this.load(name);if(!data)return;
  try{
   const take=await this.ctx.decodeAudioData(data.slice(0));
   return this.buffers[name]??=(name==='nar-final'?spaceForRose(this.ctx,take):take)
  }
  catch(e){this.failures.push(name+': '+e.message)}
 }
 unlock(){
  if(this.ctx){this.ctx.resume().catch(()=>{});return}
  try{
   const c=this.ctx=new (window.AudioContext||window.webkitAudioContext)();
   c.resume().catch(e=>this.failures.push(String(e)));
   const comp=c.createDynamicsCompressor();comp.threshold.value=-9;comp.ratio.value=4;
   comp.connect(c.destination);
   this.out=gain(c,comp,this.muted?0:.94);
   this.mix=meter(c,this.out);this.voice=meter(c,this.out);
   this.fx=gain(c,this.mix.node,.77);
   // Only outside sources pass through the pane. The paper, dialogue,
   // tableware and the diner's close clock live on the listener's side.
   const pane=this.windowTone=c.createBiquadFilter();pane.type='highshelf';
   pane.frequency.value=1380;pane.gain.value=0;pane.connect(this.mix.node);
   this.amb=gain(c,pane,.6);
   this.rustle=c.createBuffer(1,Math.round(c.sampleRate*2),c.sampleRate);
   let data=this.rustle.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
   this.bed('air');
  }catch(e){this.failures.push(e.message);this.ctx=null}
 }
 street(){
  if(!this.ctx||this.fetched)return;
  this.fetched=true;
  for(const key of ['c1','c2','c3','c4','c5','final'])this.decode('nar-'+key);
  for(const key of beds.slice(1))this.bed(key);
  this.decode('shutter');this.decode('contacts');
 }
 async bed(key){
  const ctx=this.ctx,buffer=await this.decode(key);if(!buffer||!ctx)return;
  const node=ctx.createBufferSource();node.buffer=buffer;node.loop=true;
  const level=gain(ctx,this.amb,0);
  const channel=['square','steps','tram'].includes(key)?output(ctx,level):{node:level};
  node.connect(channel.node);node.start();
  this.loops[key]={node,level,pan:channel.position};
 }
 hush(){
  if(this.active?.source){try{this.active.source.stop()}catch{}}
  this.caption.textContent='';this.active=null;
 }
 async say(key){
  this.hush();
  const c=this.ctx;
  const rec=this.active={key,t:0,source:null,start:c?time(c):0,duration:durations[key],played:false};
  if(!c)return;
  const buf=await this.decode('nar-'+key);if(!buf||this.active!==rec)return;
  // The caption and picture start together. Late sound joins where they are,
  // never rewinding a line or starting a sentence over the next scene.
  const offset=Math.max(rec.t,time(c)-rec.start,0);
  if(offset>=buf.duration-.025)return;
  const source=c.createBufferSource();source.buffer=buf;source.connect(this.voice.node);
  rec.duration=buf.duration;rec.start=time(c)-offset;rec.source=source;rec.played=true;
  source.start(0,offset);this.heard.push(key);
 }
 toggleMute(){
  this.muted=!this.muted;
  if(this.ctx){
   const level=this.out.gain,now=time(this.ctx),target=this.muted?0:.94;
   level.cancelScheduledValues(now);
   if(this.paused)level.setValueAtTime(target,now);
   else{
    this.ctx.resume().catch(()=>{});
    level.setTargetAtTime(target,now,.013);level.setValueAtTime(target,now+.105)
   }
  }
  return this.muted;
 }
 pause(on){this.paused=on;const c=this.ctx;if(c)(on?c.suspend():c.resume()).catch(()=>{})}
 play(key,amount=1){
  const c=this.ctx,buf=this.buffers[key];if(!buf||!c)return;
  const src=c.createBufferSource();src.buffer=buf;src.connect(gain(c,this.fx,amount));src.start()
 }
 noise(freq,q,vol,dur,delay=0){
  const c=this.ctx;if(!c)return;
  const src=c.createBufferSource();src.buffer=this.rustle;src.loop=dur>1;
  const filter=c.createBiquadFilter();filter.type='bandpass';filter.Q.value=q;filter.frequency.value=freq;
  const g=gain(c,this.fx,0),t=time(c)+delay;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+Math.min(.08,.16*dur));
  g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  src.connect(filter);filter.connect(g);src.start(t,Math.random()*.65);src.stop(t+dur+.02);
 }
 rustleCard(){
  if(this.field?.paper())return;
  this.noise(1750,.8,.14,.33);this.noise(3400,.4,.088,.26,.12);this.noise(600,.6,.13,.21,.32)
 }
 foot(pos,r,pace){
  if(this.field&&pos&&this.field.foot(pos,r,pace))return;
  this.noise(154+Math.random()*45,.8,.20,.14);this.noise(1270,.3,.043,.17,.05)
 }
 flash(){
  this.play('shutter',.58);this.noise(185,.7,.38,.09,.02);
  this.noise(3600,1.4,.105,.05,.08);this.noise(780,.82,.24,.12,.14)
 }
 bell(vol=.13,pan=0){
  const ctx=this.ctx;if(!ctx)return;
  this.rings++;this.noise(2350,1,.12,.055);
  const dest=output(ctx,this.fx,pan).node;
  for(const [f,a,life] of [[767,1,2.2],[1585,.43,1.3],[2111,.33,.7],[3290,.1,.6],[780,.45,1.5]]){
   const t=time(ctx);const o=ctx.createOscillator(),g=gain(ctx,dest,0);
   o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol*a,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+life);
   o.connect(g);o.start();o.stop(t+life+.02)
  }
 }
 tick(dt,r,eye,tram,h,yaw,state){
  const c=this.ctx,rec=this.active;
  if(rec){
   if(c?.state==='running')rec.t=Math.max(rec.t,time(c)-rec.start);
   else rec.t+=dt;
   let text='';
   for(const [at,line] of lines[rec.key])if(at<=rec.t)text=line;
   if(!this.cc||rec.t>=rec.duration)text='';
   if(this.caption.textContent!==text)this.caption.textContent=text;
   if(rec.t>rec.duration+.1)this.active=null;
  }
  if(!c||!this.amb)return;
  const open=smooth(4.6,10.8,state?.clock||0);
  const wants={air:state?.phase==='intro'?.067+.105*open:.172+.319*smooth(0,.95,h[0])+.041*r,
   square:.35*smooth(0,.95,h[1]),steps:.255*smooth(.06,.95,h[2]),
   motors:.247*smooth(.12,.96,h[3]),tram:.13*smooth(.04,.96,h[4])};
  if(state&&this.field)this.field.update(state,eye,yaw,wants);
  slide(this.windowTone.gain,state?.atTable?-13:0,c,.108);
  const under=rec?.key?.startsWith('c')||rec?.key==='final';
  slide(this.amb.gain,under?.29:.77,c,under?.14:.45);
  for(const [key,b] of Object.entries(this.loops))
   slide(b.level.gain,wants[key],c,key==='tram'?.185:.47);

 }
 state(){
  return {context:this.ctx?.state,muted:this.muted,cc:this.cc,loaded:Object.keys(this.buffers),heard:[...this.heard],active:this.active?.key||'',t:this.active?.t||0,voice:this.voice?.rms()||0,ambience:this.mix?.rms()||0,master:this.out?.gain.value,glass:this.windowTone?.gain.value,rings:this.rings,spatial:this.field?.status(),errors:this.failures.slice(),layers:Object.fromEntries(Object.entries(this.loops).map(([k,v])=>[k,v.level.gain.value]))}
 }
}
