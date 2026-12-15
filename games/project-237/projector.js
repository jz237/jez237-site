// The current picture and the next cut share up to six reusable browser video decks.
(() => {
'use strict';
const {clamp}=window.Rack237;
const bank=window.Motion237;
const live=new Map(),bad=new Map();
const limit=6;
let now=0;
function eject(k){
 const d=live.get(k);if(!d)return;
 live.delete(k);
 if(d.player){d.player.pause();d.player.removeAttribute('src');d.player.load()}
}
window.print237=(k,source)=>{
 const d=live.get(k);
 if(!d||d.player)return;
 const f=document.createElement('video');d.player=f;
 f.playsInline=true;f.defaultMuted=true;f.muted=true;f.preload='auto';
 f.addEventListener('error',()=>{if(live.get(k)?.player===f){bad.set(k,performance.now()+12000);eject(k)}},{once:true});
 f.src=source;
};
function getDeck(k){
 const keep=live.get(k);if(keep)return keep;
 if(bad.get(k)>performance.now())return null;
 bad.delete(k);
 if(live.size>=limit){
   const stale=Array.from(live.values()).filter(d=>d.last!==now).sort((a,b)=>a.last-b.last)[0];
   if(!stale)return null;
   eject(stale.k)
 }
 const d={k,player:null,last:now,busy:false,seek:-1e6};
 live.set(k,d);
 window.print237(k,'assets/motion/'+k+'.mp4');
 return d
}
function spin(print,t,rate,held){
 const d=getDeck(print.id);
 if(!d)return null;
 d.last=now;
 const f=d.player;
 if(!f||f.readyState<1||!Number.isFinite(f.duration))return null;
 const target=clamp(t,0,Math.max(0,f.duration-.049));
 const diff=Math.abs(f.currentTime-target);
 if(diff>(held?.04:.115)&&!f.seeking&&performance.now()-d.seek>115){
   d.seek=performance.now();f.currentTime=target
 }
 if(held||target>=f.duration-.058){
   if(!f.paused)f.pause()
 }else{
   if(f.playbackRate!==rate)f.playbackRate=rate;
   if(f.paused&&!d.busy){
     d.busy=true;
     f.play().catch(()=>{}).finally(()=>{d.busy=false})
   }
 }
 if(f.readyState<2||f.seeking&&diff>.6)return null;
 return f
}
function choose(key,a){
 return window.Take237(bank,key,a)
}
function cut(a,d,info){
 const speech=info?.[0]||Math.max(2,(a.cue.line||'').length/15);
 if(!a.cue.line)return 2.45;
 if(!d||d.voice!==a.stamp)return clamp(speech-.08,2.93,4.58);
 const end=clamp(Math.min(d.seconds-.15,speech+.1),2.7,6.45);
 if(!info||speech<end+.38)return end;
 // Cut between phrases if the shot needs to end before the line does.
 for(let i=Math.floor(end*25);i>Math.max(75,(end-1.45)*25);i--){
   if(/^[0-2]{4}$/.test(info[1].slice(i-2,i+2)))return i/25
 }
 return end
}
function make(contact){
 let frame,held,actor,direct;
 const visited=new Map();
 const still=k=>contact[k];
 function camera(a){
   const lens=window.Lens237?.(a);
   return lens&&window.Plates237[lens]?lens:a.cue.shot
 }
 function pick(key){
   if(typeof key!=='string')return contact[key];
   if(key.startsWith('still:'))return still(key.slice(6));
   if(key.startsWith('stillhost'))return still(key.slice(5));
   const main=key===frame.cue.shot;
   if(main)key=camera(frame);
   if(!bank[key])return still(key);
   if(visited.has(key))return visited.get(key);
   const print=main?direct:choose(key,frame);
   if(!print)return still(key);
   const span=frame.nextAt-frame.t+frame.age;
   const footage=print.seconds-.07;
   let rate=1,target=frame.age;
   if(key.startsWith('host')){
     if(frame.age>=frame.cutAt)return still(key);
     target=frame.age
   }else if(span>32){
     // Long music cuts are edited on the master song clock.
     rate=.97;
     target=(frame.t*rate)%footage
   }else{
     const entry=key==='visitor'&&frame.ch===24&&frame.cue.shot==='hall';
     if(entry&&(frame.age<=3.8||frame.age>=span-2.1)){
       if(!held&&frame.age>3&&frame.age<=3.8)getDeck(print.id);
       return still(key)
     }
     const offset=entry?3.8:actor&&frame.age>=frame.cutAt?frame.cutAt:0;
     const linked=[2,11,237].includes(frame.ch)&&frame.cue.at>=915&&frame.cue.at<=1005;
     const cut=main&&!actor&&!frame.ending&&!linked&&frame.cue.kind==='program'
       ?window.Picture237?.filmEnd?.(frame.ch,frame.cue.at)??span:span;
     const duration=Math.min(span,cut)-offset-(entry?2.1:0);
     rate=clamp(footage/Math.max(1,duration),.32,1);
     target=Math.min(footage,(frame.age-offset)*rate)
   }
   const lens=spin(print,target,rate,held)||still(key);
   visited.set(key,lens);
   return lens
 }
 const images=new Proxy(contact,{get:(_,key)=>pick(key)});
 function pause(){
   for(let d of live.values())if(d.player&&!d.player.paused)d.player.pause()
 }
 function frameIn(a,frozen,info){
   now++;frame=a;held=frozen;visited.clear();
   actor=!!a.cue.shot?.startsWith('host');
   direct=choose(camera(a)||'',a);
   a.motion=!!direct;
   a.cutAt=a.connection&&!a.receipt?a.nextAt-a.cue.at+.02:actor?cut(a,direct,info):4.5;
   return images
 }
 function frameOut(){
   for(const d of live.values()){
     if(d.last!==now&&d.player&&!d.player.paused)d.player.pause()
   }
   // Stage the next on-camera read just before its cut.
   const a=frame;
   if(navigator.connection?.saveData || document.hidden)return;
   if(a?.connection){
     const {next,t,nextAt}=a.connection;
     if(next&&nextAt-t<.92){
       const p=choose(next.shot,{ch:237,cue:next,stamp:Rack237.idOf(next,237)});
       if(p)getDeck(p.id)
     }
     return
   }
   if(a&&!held&&actor&&a.cue.kind==='program'&&!a.ending&&!a.insert&&!a.calls&&a.age<a.cutAt&&a.age>=a.cutAt-1.8){
     for(const key of window.Cutaway237?.[a.ch+'_'+a.cue.at]||[]){
       const p=choose(key,a);if(p)getDeck(p.id)
     }
   }
   if(a&&!held&&a.station&&!a.ending&&!a.insert&&!a.calls&&a.nextAt-a.t<1.8&&a.nextAt<1800){
     const {cue}=Rack237.cueAt(a.ch,a.nextAt);
     const next={ch:a.ch,cue,stamp:Rack237.idOf(cue,a.ch)};
     window.prepareVoice237?.(next.stamp);
     const p=choose(camera(next)||'',next);
     if(p)getDeck(p.id)
   }
 }
 function warm(a){
   const print=choose(camera(a)||'',a);if(!print)return;
   const deck=getDeck(print.id);if(!deck)return;
   const start=performance.now();
   return new Promise(resolve=>{
     const check=()=>{
       if(deck.player?.readyState>=2||performance.now()-start>840||bad.has(print.id))resolve();
       else setTimeout(check,20)
     };
     check()
   })
 }
 return {frameIn,frameOut,pause,warm}
}
window.projector237=make
})();
