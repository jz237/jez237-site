import {output} from './spatial.js';
import {marks} from './marks.js';
import {smooth} from './grain.js';

export function kit(sound){
 const ctx=sound.ctx,plays={};
 let footIndex=-1,count=0,leaf=0;
 function sample(name,level,pan=0,rate=1,bed=true,repeat=false,delay=0){
  const b=sound.buffers.contacts,mark=marks[name];
  if(!b||!mark||(!repeat&&level<.006))return;
  const [start,length]=mark;
  const src=ctx.createBufferSource(),gain=ctx.createGain();
  src.buffer=b;src.playbackRate.value=rate;gain.gain.value=level;
  const bus=output(ctx,bed?sound.amb:sound.fx,pan);
  src.connect(gain);gain.connect(bus.node);
  if(repeat){
   src.loop=true;src.loopStart=start;src.loopEnd=start+length;
   src.start(ctx.currentTime+delay,start)
  }else src.start(ctx.currentTime+delay,start,length);
  plays[name]=(plays[name]||0)+1;
  return {src,vol:gain.gain,pan:bus.position,rate:src.playbackRate}
 }
 function foot(pos,r,pace){
  if(!sound.buffers.contacts)return false;
  footIndex=(footIndex+1+Math.floor(Math.random()*5))%6;
  const kerb=smooth(6.28,6.77,Math.abs(pos.x));
  const wet=kerb<.48&&r>.06;
  const life=smooth(.03,.64,r);
  const pitch=.925+Math.random()*.127+.07*smooth(3.9,6.8,pace);
  sample((wet?'wet':'heel')+footIndex,(.23+.34*life)*(wet?.775:1)*(.895+.18*Math.random()),++count%2?-.089:.089,pitch,false);
  if(r<.36)sound.noise(1220,.17,.052*(1-life),.17,.028);
  return true
 }
 function paper(){
  return !!sample(['film','flap','turn'][leaf++%3],.43,leaf%2?-.12:.12,.98+.08*Math.random(),false)
 }
 return {sample,plays,foot,paper}
}
