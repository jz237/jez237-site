// All coordinates relative to the touched organ. No storage, network or wall clock.
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), mix=(a,b,t)=>a+(b-a)*t
export function smooth(a,b,x){let u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
const fallback=[[0,-1,-.18],[.47,-.78,.22],[.96,-.45,.08],[1.98,.06,-.23],[2.21,.26,-.26],[2.73,.51,.26],[3.64,1,.14]].map(([t,x,y],i)=>({t,x,y,z:Math.sin(i)*.1,id:2,w:i===3?1:.67}))
export class Trace{
 constructor(){this.reset()}
 reset(){
 this.pending=[];this.pattern=[];this.last=-99;this.routes=Array.from({length:16},()=>({w:.14,a:0,block:0,recovery:0,hits:0}))
 this.queue=[];this.log=[];this.history=[];this.pred=null;this.miss=-100;this.repeat=-100;this.bridge=-100;this.open=0;this.echoes=0;this.meet=-100;this.waves=[];this.final=null;this.install(fallback,false)
 }
 install(events,user){
 this.open=events.length-1;this.choice=-1;this.complete=-100;this.jolt=-100;this.nextOpen=null;this.user=user;this.events=events.map(e=>({...e}));this.rev=(this.rev||0)+1
 let ax=k=>events.map(e=>e[k]),mid=k=>(Math.max(...ax(k))+Math.min(...ax(k)))/2
 let size=Math.max(...['x','y','z'].map(k=>Math.max(...ax(k))-Math.min(...ax(k))),.00001)
 this.shape=events.map((e,i)=>[size<.001?2*i/(events.length-1)-1:2*(e.x-mid('x'))/size,2*(e.y-mid('y'))/size,1.2*(e.z-mid('z'))/size])
 this.span=Math.max(.001,events.at(-1).t);this.beats=events.map(e=>e.t/this.span)
 // Preserve meaningful accents, without converting raw pointer frequency to pitch bursts.
 this.accents=[]
 for(let i=0;i<events.length;i++){
 let a=this.shape[i-1],b=this.shape[i],c=this.shape[i+1]
 let turn=0
 if(a&&c){
 let dx=b[0]-a[0],dy=b[1]-a[1],ex=c[0]-b[0],ey=c[1]-b[1]
 turn=1-(dx*ex+dy*ey)/(Math.hypot(dx,dy)*Math.hypot(ex,ey)||1)
 }
 let delta=this.beats[i]-(this.beats[this.accents.at(-1)]??-1)
 if(!a||!c||events[i].start||(delta>.048&&turn>.45)||delta>.135)this.accents.push(i)
 }
 this.middle=this.accents.slice(1,-1).reduce((best,i)=>best===null||Math.abs(this.beats[i]-.53)<Math.abs(this.beats[best]-.53)?i:best,null)??Math.floor(this.beats.length/2)
 if(!this.accents.includes(this.middle))this.accents.splice(1,0,this.middle)
 this.pattern=[];this.history=[];this.pred=null;this.echoes=0
 }
 record(p,id,t,w,start){
 if(this.user)return
 if(!this.pending.length)this.origin=t
 let [x,y,z]=p,e={x,y,z,t:t-this.origin,id,w,start}
 let q=this.pending.at(-1)
 if(q&&!start&&e.t-q.t<.042)return
 if(q&&!start&&e.t-q.t>.24)this.pending.push({...q,t:e.t-.046,w:.06,start:false})
 this.pending.push(e);this.last=t
 // Evict the least informative point, protecting stops, corners and taps
 while(this.pending.length>60){
 let cost=Infinity,j=1
 for(let i=1;i<this.pending.length-1;i++){
 let [a,b,c]=this.pending.slice(i-1,i+2),r=(b.t-a.t)/(c.t-a.t||1)
 let n=Math.hypot(...['x','y','z'].map(k=>mix(a[k],c[k],r)-b[k]))+(b.start?1:0)+Math.max(b.t-a.t,c.t-b.t)*.005
 if(n<cost){cost=n;j=i}
 }this.pending.splice(j,1)
 }}
 commit(){if(this.pending.length>2&&this.pending.at(-1).t>.14)this.install(this.pending,true);this.pending=[]}
 excite(id,t,w=1,dir=1){
 let r=this.routes[id];if(!r||r.block>t)return false
 let u=w*(.56+r.w)*(r.recovery>t?.34:1)
 r.a=clamp(r.a+u,0,2);r.w=clamp(r.w+.12*w);r.hits++;r.recovery=t+.24
 this.waves.push({t,id,dir});if(this.waves.length>32)this.waves.shift()
 this.queue.push({t:t+.68-.38*r.w,id:(id+dir+16)%16,w:u,dir});if(this.queue.length>36)this.queue.shift()
 return true
 }
 input(t){
 let h=this.history,p=this.pred
 if(p && !p.arrived && Math.abs(p.at-t)>.22){this.miss=this.jolt=t;this.note({kind:'surprise',t,expected:p.at});this.pred=null}
 if(p&&Math.abs(p.at-t)<=.22)p.arrived=true;h.push(t);if(h.length>9)h.shift()
 if(h.length>=4){let v=h.slice(-3).map((x,i)=>x-h.at(i-4)),avg=v.reduce((a,b)=>a+b)/3
 if(avg>.13&&avg<4&&v.every(x=>Math.abs(x-avg)<avg*.21)){this.repeat=t;this.pred={at:t+avg,reply:t+.7*avg};this.note({...this.pred,kind:'tap'})}}
 }
 invitation(now,origin){
 let elapsed=Math.max(0,now-origin),cycle=Math.floor(elapsed/9),phase=elapsed-9*cycle
 if(this.choice!==cycle){
  if(this.nextOpen!=null)this.open=this.nextOpen
  this.nextOpen=null;this.choice=cycle
 }
 this.target=3.8*this.beats[this.open]
 if(phase>=7&&this.nextOpen==null&&this.bridge<0){
  this.complete=now;this.nextOpen=this.open===this.beats.length-1?this.middle:this.beats.length-1
  this.note({kind:'completion',t:now,beat:this.open})
 }
 return phase
 }
 answer(now,origin){
 if(this.bridge>=0)return false
 let phase=this.invitation(now,origin),error=phase-this.target
 let hit=error>=-.42&&error<=.72
 this.note({kind:hit?'answer':'offbeat',t:now,error,beat:this.open})
 if(hit)this.bridge=now
 else {this.miss=now;this.jolt=now}
 return hit
 }
 note(e){this.log.push(e);if(this.log.length>32)this.log.shift()}
 learn(){let a=this.beats.slice(1).map((x,i)=>(x-this.beats[i])*this.span)
 this.pattern=a.map((x,i)=>this.pattern.length?mix(this.pattern[i],x,.32):x);this.echoes++}
 anticipate(now,duration){
 if(this.echoes<2)return null
 // Scale the learned intervals to the current traversal tempo.
 // Long stops increase the prediction horizon; closely clustered taps shorten it.
 let intervals=this.pattern.map(x=>x*duration/this.span)
 let dt=intervals.reduce((a,b)=>a+b,0)
 let horizon=clamp(.49+.53*Math.max(...intervals)+.15*intervals.at(-1),.51,1.39)
 this.pred={at:now+dt,reply:now+dt-horizon,horizon}
 this.note({kind:'phrase',...this.pred,cycles:this.echoes});return this.pred
 }
 step(t,dt,down){
 if(!down&&this.pending.length&&t-this.last>1.52)this.commit()
 for(let r of this.routes){r.a*=Math.exp(-dt*2.7);r.w=.065+(r.w-.065)*Math.exp(-dt*.004)}
 for(let e of this.queue)if(e.t<=t){
 let r=this.routes[e.id];if(r.block>t){r=this.routes[(e.id+e.dir+16)%16]}
 if(r.block<=t){r.a=clamp(r.a+e.w,0,2);r.w=clamp(r.w+.034);r.hits++}}
 this.queue=this.queue.filter(e=>e.t>t)
 if(this.pred&&t>this.pred.at+.24){if(!this.pred.arrived)this.miss=t;this.pred=null}
 }
}
