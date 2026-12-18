// Assemble fights at the planted-feet pose. Keep a continuous simulation
// clock for the motor and waves; u samples the original contact poses only.
import {MathUtils as M} from 'three';
const s=M.smootherstep,{sin}=Math;
const titles={press:'Lock horns',evade:'Sidestep',sweep:'Duck',rush:'Double rush',rip:'Sever',
 crush:'Hammer drop',toss:'Broadside',drag:'Undertow'};
const moves=['press','evade','sweep','rush'],finishes=['crush','toss','drag'];
const choose=xs=>xs[Math.floor(Math.random()*xs.length)];
const between=(a,b)=>a+Math.random()*(b-a);
const draw=(list,except)=>choose(list.filter(x=>x!==except));
// Bag per finish: exhaust all ordered two- and three-move combinations,
// with and without the wrist tear. Never repeat an approach or a finish in a row.
const bags=new Map();
let lastFirst,lastEnd,lastEntry,remaining=[];
// Carry just the previous opening/finish across reloads in this tab.
// Storage is optional (e.g. private browsing); never block animation.
const recent='ih:last-duel';
try{
 const record=sessionStorage.getItem(recent);
 if(record)[lastEntry,lastFirst,lastEnd]=record.split(':');
}catch{}
function refill(){
 const bag=[];
 for(const a of moves)for(const b of moves)if(a!==b){
  for(const c of [null,...moves])if(c!==a&&c!==b){
   const base=c?[a,b,c]:[a,b];
   bag.push(base,[...base,'rip']);
  }
 }
 return bag;
}
export function encounter(){
 if(!remaining.length)remaining=finishes.slice();
 const end=draw(remaining,lastEnd)||remaining[0];remaining.splice(remaining.indexOf(end),1);
 let bag=bags.get(end);
 if(!bag?.length){bag=refill();bags.set(end,bag);}
 const options=bag.filter(r=>r[0]!==lastFirst);
 const sequence=choose(options.length?options:bag);
 bag.splice(bag.indexOf(sequence),1);lastFirst=sequence[0];lastEnd=end;
 lastEntry=draw(['stalk','flank','vault'],lastEntry);
 try{sessionStorage.setItem(recent,[lastEntry,lastFirst,end].join(':'));}catch{}
 const f={end,entry:lastEntry,sequence,parts:[],events:[],duration:0,lead:Math.random()<.5?-1:1,
  side:Math.random()<.5?-1:1,pitch:between(.89,1.09),
  drift:between(-.32,.32),hasRip:sequence.includes('rip'),offset:between(-.32,.32),
  cry:choose(['victory','snarl','bark']),angle:between(-.25,.21)};
 // Each event is consumed by both machines, camera, damage and audio.
 function part(name,from,to,speed,cues){
  const start=f.duration;
  f.parts.push({name,start,from,to,speed});
  for(const [time,id] of cues)f.events.push({at:start+(time-from)/speed,id});
  f.duration+=(to-from)/speed;
 }
 const vault=f.entry==='vault',flank=f.entry==='flank';
 f.first=vault?4.51:flank?4.08:4.32;
 f.second=vault?4.64:flank?5.16:5.08;
 part('arrival',0,5.95,vault?1.32:flank?1.08:.9,
  [[.27,'churn'],[3.14,'breach'],[3.79,'call'],[f.first,'first'],[f.second,'second'],[5.21,'answer']]);
 for(const name of sequence){
  const tempo=between(.88,1.2);
  switch(name){
   case 'press':part(name,5.95,9.43,tempo,[[6.44,'ram'],[7.72,'strain'],[8.43,'check']]);break;
   case 'rip':part(name,9.43,14.81,tempo,[[9.88,'strain'],[10.26,'rake'],[10.61,'spark'],[11.52,'bite'],[12.23,'wrench'],[12.62,'grind'],[13.56,'rip'],[13.92,'short'],[14.39,'short']]);break;
   case 'evade':part(name,0,3.75,tempo,[[.26,'threat'],[1.43,'miss'],[1.79,'scrape'],[2.66,'check']]);break;
   case 'sweep':part(name,0,3.62,tempo,[[.44,'strain'],[1.27,'swish'],[2.38,'uppercut'],[2.68,'shortHigh']]);break;
   case 'rush':part(name,0,3.48,tempo,[[.12,'bark'],[.96,'check'],[1.85,'bite'],[2.52,'ram']]);break;
  }
 }
 const final=[[15.62,end==='drag'?'call':'answer'],[17.18,end],[18.24,'sink'],[19.18,'victory']];
 if(f.hasRip)final.unshift([14.83,'drop'],[15.83,'short'],[16.55,'short']);
 if(end==='drag')final.push([16.05,'wrench']);
 if(end==='toss')final.push([16.51,'bite']);
 part(end,14.81,23.6,between(.95,1.09),final);
 f.events.sort((a,b)=>a.at-b.at);
 sample(f,0);
 return f;
}
export function sample(f,age){
 const {parts}=f;
 let i=0;
 while(i+1<parts.length&&parts[i+1].start<=age)i++;
 const {name,start,from,to,speed}=parts[i];
 const t=Math.min(to,from+(age-start)*speed);
 const P=(a,b,c,d)=>s(t,a,b)*(1-s(t,c,d));
 f.name=name;f.t=t;f.progress=(t-from)/(to-from);
 f.final=i===parts.length-1;
 f.u=from===0&&name!=='arrival'?5.95:t;
 f.missing=f.hasRip&&f.u>=13.56;
 f.title=name==='arrival'?(t<3?'Wake sighted':'Boarding'):f.final&&t>17.6?(t>19?'Pier secure':'Overboard'):name==='rip'&&t<11.52?'Armor strike':titles[name];
 f.vault=name==='arrival'&&f.entry==='vault'?P(2.98,3.92,4.01,4.77):0;
 f.flank=name==='arrival'&&f.entry==='flank'?P(.21,2.17,2.58,4.62):0;
 f.stalk=name==='arrival'&&f.entry==='stalk'?P(1.31,2.24,2.97,3.61):0;
 f.evade=name==='evade'?P(.46,1.28,1.87,2.68):0;
 f.hammer=name==='evade'?P(.1,.89,1,1.43):0;
 f.smash=name==='evade'?P(1,1.43,1.78,2.58):0;
 f.dodge=name==='sweep'?P(.53,1.18,1.61,2.4):0;
 f.sweep=name==='sweep'?P(.09,.78,1.83,2.9):0;
 f.swing=name==='sweep'?s(t,.76,1.78):0;
 f.upper=name==='sweep'?P(1.76,2.4,2.59,3.55):0;
 f.jab=name==='rush'?P(.41,.96,1.07,1.53)+P(1.44,1.85,1.98,2.39):0;
 f.chase=name==='rush'?P(2.12,2.56,2.79,3.47):0;
 f.parry=name==='evade'?P(2.19,2.67,2.88,3.72):0;
 f.haul=name==='drag'?P(15.29,16.83,17.01,17.78):0;
 f.twist=name==='toss'?P(15.46,16.57,16.72,17.31):0;
 f.cast=name==='toss'?P(16.76,17.32,17.49,18.49):0;
 f.skid=name==='toss'?s(t,16.79,18.37):0;
 f.sinkX=.71+f.side*2.71*f.skid;
 f.sinkZ=name==='toss'?5.64:6.19;
 return f;
}
export function react(a){
 const f=a.fight, {t,upper,jab,parry,evade,dodge,chase,haul,twist,cast,side}=f;
 // On a miss the Hound steps clear; a sweeping claw demands a low duck
 // and a rising counter. A rush drives the attacker back twice.
 a.px=side*1.39*evade+.31*side*cast;
 a.pz+=-.46*f.vault+.66*jab+.46*parry-.84*chase-.39*evade+.28*upper;
 a.step=Math.max(a.step,evade*.78,chase*.66,jab*.45);
 if(f.name==='evade'||f.name==='rush')a.pivot=4*f.progress;

 a.lunge+=.84*jab+.94*parry+.47*upper;
 a.low+=.95*dodge+.47*evade;
 a.crouch+=.57*dodge+.21*evade+.17*chase;
 a.scan+=side*(.34*f.flank+.59*evade-.26*parry)+.22*chase;
 a.roll+=side*(.83*dodge-.46*upper+.71*evade)-.67*chase;
 a.parry+=-.49*f.vault+.18*f.stalk+.28*dodge-.37*upper-.18*jab-.15*parry;
 a.cry+=.43*upper+.41*parry+.27*jab;
 a.vent+=.58*chase;
 if(f.final&&f.end!=='crush'){
  const hit=s(t,16.87,17.18)*(1-s(t,17.36,18.53));
  a.rear=a.fold=0;a.slam=0;
  a.cry=t<19?.36*hit:a.cry;
  a.low=.42*haul+.34*twist+.34*hit;
  a.crouch=.11+.32*haul+.16*twist+.15*hit;
  a.grip=Math.max(haul,twist);
  a.pz=1.17*haul+.47*twist-.58*hit*(f.end==='drag'?1:0);
  a.lunge=.74*hit;
  a.scan=side*(.63*twist-.95*cast);
  a.roll=side*(.88*cast-.63*twist)+haul*.41*sin(17*t);
  a.parry=-.35*twist-.22*cast+.11*haul;
  if(t<19){a.step=.66*haul;a.pivot=4*f.progress;}
 }
}
