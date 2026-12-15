/* A portable case is only local game data. Files never leave the computer.
   Rebuild state from allowed fields so a hand-edited save cannot inject UI. */
(() => {
'use strict';
const label='Last Call on Alder Street';
const check=(ok)=>{if(!ok)throw new Error('That tape box is incomplete or belongs to another program.')};
const list=(v,max)=>{check(Array.isArray(v)&&v.length<=max);return v};
const count=(v,end=1e8,begin=0)=>{check(Number.isSafeInteger(v)&&v>=begin&&v<=end);return v};
const num=(v,max=1800,min=0)=>{check(Number.isFinite(v)&&v>=min&&v<=max);return v};
const str=(v,max)=>{check(typeof v==='string'&&v.length<=max);return v};
const flags=v=>{
 const r={};
 for(const k of list(Object.keys(v),48))if(/^[a-z][A-Za-z0-9]{0,22}$/.test(k)&&v[k]&&!Object.hasOwn(Object.prototype,k))r[k]=1;
 return r
};
const ch=v=>count(v,999,1);
const stamp=v=>num(v,1799.9999999999998);
const dial=v=>count(v,8,-8);
const tap=e=>({ch:ch(e.ch),t:stamp(e.t),n:count(e.n)});
function photo(value){
 // Only the game's fixed-size baseline JPEGs belong in the sleeve.
 const src=str(value,148000);
 check(/^data:image\/jpeg;base64,\/9j\/[0-9a-zA-Z+/]*={0,2}$/.test(src));
 const b=atob(src.substring(23)),n=i=>b.charCodeAt(i)*256+b.charCodeAt(i+1);
 check(n(0)===0xffd8&&n(b.length-2)===0xffd9);
 let offset=2;
 while(offset+10<b.length){
   const kind=n(offset),bytes=n(offset+2);
   check(bytes>1&&offset+bytes+2<b.length);
   if(kind===0xffc0){
     check(bytes===17&&n(offset+5)===576&&n(offset+7)===768);
     return src
   }
   check(kind===0xffdb||kind===0xffc4||(kind>=0xffe0&&kind<=0xffef));
   offset+=bytes+2
 }
 check(false)
}
const insert=k=>{check(Object.hasOwn(window.Intercepts237,k.kind));return {kind:k.kind,t:stamp(k.t)}};
function unpack(text){
 check(typeof text==='string'&&text.length<3100000);
 const box=JSON.parse(text);
 check(box&&box.title===label&&box.edition===1&&box.receiver);
 const v=box.receiver;
 const s={t:stamp(v.t),loop:count(v.loop),ch:ch(v.ch),last:ch(v.last),trim:{},volume:num(v.volume,1),muted:!!v.muted,
   cc:!!v.cc,mask:!!v.mask,soft:!!v.soft,loaded:count(v.loaded,2,-1),notes:str(v.notes,12000),
   found:flags(v.found),seen:[...new Set(list(v.seen,16).map(ch))],returns:count(v.returns),inserted:flags(v.inserted),
   serial:count(v.serial),endings:[...new Set(list(v.endings,3))],interrupted:v.interrupted?insert(v.interrupted):null,
   calls:list(v.calls,6).map(tap),finish:'',finalTime:0,inspected:false,hint:0,flag:false};
 check(s.endings.every(k=>typeof k==='string'&&Object.hasOwn(window.Endings237,k)));
 for(const [k,t] of Object.entries(v.trim))s.trim[ch(Number(k))]=dial(t);
 const indices=new Set();
 s.tapes=list(v.tapes,3).map(t=>({name:str(t.name,22),clips:list(t.clips,48).map(c=>{
    const id=count(c.id,s.serial,1);
    check(!indices.has(id));indices.add(id);
    const item={id,ch:ch(c.ch),t:stamp(c.t),seconds:Math.max(.25,num(c.seconds)),fine:dial(c.fine),title:str(c.title,96),
     inserts:list(c.inserts,32).map(x=>({...insert(x),offset:num(x.offset,1800,-12)})),inspected:c.ch===24&&!!c.inspected};
    if(c.tickets)item.tickets=list(c.tickets,250).map(x=>({...tap(x),offset:num(x.offset)}));
    return item
 })}));
 check(s.tapes.length===3);
 s.timer=null;s.timed=count(v.timed??0,s.serial);s.timerNote=str(v.timerNote??'',108);
 if(v.timer){
   const channel=ch(v.timer.ch);
   check(Rack237.band.includes(channel)||channel===237&&s.found.lock);
   s.timer={ch:channel,slot:count(v.timer.slot,5)}
 }
 if(s.timed){
   const c=s.tapes[s.loaded]?.clips.at(-1);
   check(c&&c.id===s.timed&&c.t%300===0&&s.t>=c.t&&s.t<c.t+300&&Math.abs(c.seconds-(s.t-c.t))<.251)
 }
 s.prints=list(v.prints??[],6).map(p=>({ch:ch(p.ch),t:stamp(p.t),tape:count(p.tape,2,-1),photo:photo(p.photo),note:str(p.note,48)}));
 s.log=list(v.log,150).map(e=>({id:str(e.id,28),msg:str(e.msg,1024),ch:ch(e.ch),t:stamp(e.t),loop:count(e.loop)}));
 return s
}
function exportCase(s){
 const text=JSON.stringify({title:label,edition:1,receiver:s});
 unpack(text);
 const url=URL.createObjectURL(new Blob([text],{type:'application/json'}));
 const a=document.createElement('a');
 a.download='Alder Street - night '+(s.loop+1)+' - '+Rack237.ts(s.t).replaceAll(':','.')+'.json';
 a.href=url;document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),60000)
}
window.casebook237={unpack,exportCase}
})();
