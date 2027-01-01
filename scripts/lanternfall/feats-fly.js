// The achievements nobody was sure of, flown: BASE=... node shot.cjs "q=low&scale=0.1&fly=twin&level=8&diff=0&n=2" out "$(cat feats-pilot.js feats-fly.js)" 640 360
// fly: twin (One Pair of Hands, level=8), whole (Not a Scratch: the warden of any level alone), soft (Hardly a Sound), deep (the ninth fathom, seed=). Each says in its answer what was earned.
// a grown pilot: every weapon known, the bench bought out
{const {UPGRADES}=await import(new URL('js/game/mods.js',document.baseURI));const p=G.save.progress;p.unlocked=10;p.upgrades=Object.fromEntries(UPGRADES.map(u=>[u.id,3]));for(const h of G.hollows)p.best[h.id]={score:1,time:900,rank:'Ember'};p.seen=p.seen||{};}
const FLY={
async twin(){
const q0=new URLSearchParams(location.search);const out=[];const V=G.THREE.Vector3,A=new V(),B=new V(),S=new V(),Q=new G.THREE.Quaternion();
for(let run=0;run<+(q0.get('n')||3);run++){let c=null,mode='',tries=0,log=[],last=0;delete G.save.progress.feats.hands;
PL.think=(w,dt)=>{c=G.director.chimes.find(x=>x.kind==='sundered');if(!c||c.state!=='asleep'||G.powers.cometT>0){if(c&&G.powers.cometT>0){turn(w,B);}return w;}const L=c.site.lines;A.set(...L[0][1]);B.set(...L[2][1]);if(P.pos.distanceTo(A)>60&&mode!=='near'){return w;}mode='near';if(P.pos.distanceTo(A)>90){mode='';return w;}
 // just behind the near bell, seen from the far one: then the comet, through both
 S.copy(A).sub(B).normalize();const back=Math.min(9,Math.max(3,(()=>{const h=G.world.raycast(A,S,14);return(h<0?14:h)-3})()));S.multiplyScalar(back).add(A);const d=S.distanceTo(P.pos);
 if(!G.world.clear(P.pos,S,1.5,true)&&d>6)return w;KEYS.fire=KEYS.alt=false;w.boost=false;const off=turn(w,B);S.sub(P.pos);if(d>1)S.multiplyScalar(Math.min(1,d/6)/d);w.x=S.dot(P.right);w.y=S.dot(P.up);w.z=S.dot(P.fwd);
 if(d<2.2&&off<.03&&G.powers.cometCool<=0&&P.light>30){TAPS.add('comet');tries++;log.push([G.time|0,+A.distanceTo(B).toFixed(0),+back.toFixed(1)]);}return w;};
function turn(w,to){const v=new V().copy(to).sub(P.pos).normalize().applyQuaternion(Q.copy(P.quat).invert());const y=Math.atan2(-v.x,-v.z),p=Math.asin(Math.max(-1,Math.min(1,v.y)));w.yaw=Math.max(-.12,Math.min(.12,y));w.pitch=Math.max(-.12,Math.min(.12,p));w.roll=0;return Math.hypot(y,p);}
const labels=[];const off=[G.events.on('comet-end',e=>log.push('bored '+Math.round(e.bored)))];const add=G.director.addScore;G.director.addScore=(n,p,l)=>{if(l)labels.push(l);return add(n,p,l)};
const r=await fly({index:+(q0.get('level')||8),verse:!!q0.get('verse'),diff:+(q0.get('diff')||0),max:500,ms:200000,until:()=>G.feats.has('hands')||tries>6||labels.includes('Together')});G.director.addScore=add;off.forEach(f=>f());out.push({kinds:G.director.chimes.map(c=>c.kind),r,tries,log,hands:G.feats.has('hands'),labels:labels.filter(l=>/hands|Together/.test(l))});}
return {out,earned};
},
async whole(){
// the warden alone, again and again: chimes sung, put at its door, then flown by hand
const q0=new URLSearchParams(location.search),out=[],N=+(q0.get('n')||3),t00=performance.now();if(q0.get('dodge'))PL.dodge=+q0.get('dodge');
for(let k=0;k<N&&performance.now()-t00<+(q0.get('ms')||500000);k++){delete G.save.progress.feats.whole;delete G.save.progress.feats.brief;let hits=[],start=0,dead=0;PL.slips=0;const off=[G.events.on('player-hit',e=>{if(start&&!dead)hits.push([+(G.time-start).toFixed(1),e.kind,Math.round(e.amount)])}),G.events.on('warden-dead',()=>{dead=G.time})];
const r=await fly({index:+(q0.get('level')||0),diff:+(q0.get('diff')||0),max:700,ms:150000,ready(){G.arrive.reset();for(let i=0;i<3;i++)G.director.sing(i);G.enemies.clear();P.place(P.pos.clone().set(...G.level.warden.pos).add(new V3(0,0,G.level.warden.r?G.level.warden.r*.5:20)),new V3(0,0,-1));},until(){if(!start&&G.wardens.current?.state==='fight')start=G.time;return dead&&G.time>dead+1||(q0.get('stop')&&hits.length>2);}});
off.forEach(f=>f());out.push({kind:G.wardens.current?.kind,fight:+((dead||G.time)-start).toFixed(1),dead:!!dead,n:hits.length,hits:hits.slice(0,5),slips:PL.slips,whole:G.feats.has('whole'),brief:G.feats.has('brief'),real:r.real});}
return {out};
},
async soft(){
// a pilot who shoots only at what sings: machines are flown round, never aimed at
function P_dawn(){G.powers.daybreak=()=>{};}
const q0=new URLSearchParams(location.search),out=[];const think=G.bot.think;G.bot.think=dt=>{const all=G.targets,L=new Set(G.enemies.list);G.targets=all.filter(t=>!(L.has(t)||L.has(t.enemy))||t.boss);try{return think(dt)}finally{G.targets=all}};
PL.dodge=1;P_dawn();for(let k=0;k<+(q0.get('n')||3);k++){delete G.save.progress.feats.softly;const by={},off=G.events.on('enemy-dead',e=>{const s=G.director.phase+':'+e.kind+':'+e.type;by[s]=(by[s]||0)+1});const r=await fly({index:+(q0.get('level')||0),diff:+(q0.get('diff')||0),max:900,ms:300000});off();out.push({r,by,softly:G.feats.has('softly')});}
return {out,earned};
},
async deep(){
// from the mouth of the fathoms down, with what it picks up on the way
const q0=new URLSearchParams(location.search),out=[];let carry=null,seed=+(q0.get('seed')||7),d=+(q0.get('from')||0);if(d){carry={score:9000,from:9000,lives:3,hull:100,v:17,how:{d:0,p:1},spoilt:0,boons:{},winds:0,light:100};for(let i=0;i<d;i++){const o=G.boons.offer(seed,i+1,carry.boons);carry=G.boons.take(carry,o[0].id);}}
const O=['relight','secondwind'];for(;d<9;d++){const r=await fly({mode:'fathoms',seed,depth:d,carry,diff:+(q0.get('diff')||0),max:1100,ms:400000});out.push([d+1,r.end,r.t,r.deaths,r.kills,G.director.lives,r.real]);console.warn('shot: '+JSON.stringify(out[out.length-1]));if(r.end!=='done')break;const c=G.director.result.carry,o=G.boons.offer(seed,d+1,c.boons);carry=G.boons.take(c,(o.find(b=>O.includes(b.id))||o[Math.floor(Math.random()*o.length)]).id);}
return {out,fathom:G.save.progress.fathom,earned};
},
};return await FLY[new URLSearchParams(location.search).get("fly")||"twin"]();
