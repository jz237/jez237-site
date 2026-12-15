// The mechanism and the score retain their authored time. The projection
// clock keeps going while the camera enters a single lost second.
import {memory} from './witnesses.js?v=70'
export const inserts=[
 {name:'The governor',at:2.06,span:40,cross:1.04,gate:10,act:-1},
 {name:'The still tide',at:155,span:78,cross:4.6,gate:11,act:2},
 {name:'Verdigris',at:277,span:82,cross:4.8,gate:12,act:5}]
let offset=0
inserts.forEach((x,i)=>{
 x.i=i;x.start=x.at+offset-x.cross*.5;x.len=x.span+x.cross;x.end=x.start+x.len;offset+=x.span
})
export const extra=offset
export const reel={seconds:-1,base:-1,piece:null,local:0,weight:0,tail:0,answer:false,seen:0,glint:-100,signal:0,focus:0,
 get secret(){return this.answer||memory.seen===7},
 get end(){return 610+extra+(this.secret?54:0)},
 get finalBeat(){return this.end-extra},
 get duration(){return this.end+3.5},
 get branch(){return this.secret&&this.base>=592},
 get after(){return this.base-592},
 reset(){this.answer=false;this.seen=0;this.glint=-100;this.signal=0}
}
export function outside(t){return t+inserts.reduce((v,c)=>v+(t>c.at?c.span:0),0)}
export const stops=[0,inserts[0].start+1.09,46+40,98+40,142+40,inserts[1].start+2,186+118,232+118,261+118,inserts[2].start+2,305+200,366+200,430+200,494+200,550+200]
export function setTime(v){
 const r=reel
 r.seconds=v;r.piece=null;r.weight=r.local=r.tail=0
 let t=v
 for(const p of inserts){
  if(v<p.start)break
  if(v>=p.end){t-=p.span;continue}
  const left=v-p.start,right=p.end-v,k=p.cross
  r.piece=p;r.local=left;r.tail=right
  // Positional and first-derivative continuity as real time separates
  // from the time inside the machine, then falls back into step.
  t=p.at
  if(left<k)t-=(k-left)**2/(2*k)
  if(right<k)t+=(k-right)**2/(2*k)
  r.weight=Math.min(1,left/k,right/k)
  break
 }
 r.signal=Math.max(0,1-Math.abs(v-r.glint)/2)
 return r.base=t
}
export function pageStep(dir){
 let i=stops.findLastIndex(x=>x<=reel.seconds+.08)
 i+=dir
 return stops[i]??0
}
