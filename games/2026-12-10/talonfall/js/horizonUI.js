import { WINGS } from './arcade.js?v=16';
import { createHorizon, GEAR, MODES, CHAPTERS, region, rank, clock } from './horizon.js?v=16';
import { hangar } from './gfx/arcadeScene.js?v=16';

const $=id=>document.getElementById('hz-'+id);
const storage='talonfall.horizon.v1';
const medals=['First landing','All rescues','Fleet guardian','Secret channel','Ace hunter','Flawless','Undersea','Skyline'];
export function flightDeck(host,meta,options,input,launch,saveShips){
  const data={mode:'story',finish:0,badge:0,gear:0,light:0,xp:0,medals:[],best:{}};
  try{Object.assign(data,JSON.parse(localStorage.getItem(storage)||'{}'));}catch{}
  if(!Object.hasOwn(MODES,data.mode))data.mode='story';
  if(!Number.isSafeInteger(data.xp)||data.xp<0)data.xp=0;
  if(!Array.isArray(data.medals))data.medals=[];
  if(!data.best||typeof data.best!=='object')data.best={};
  for(const v of ['finish','badge','light'])if(![0,1,2].includes(data[v]))data[v]=0;
  if(!GEAR[data.gear]||GEAR[data.gear][2]>meta.rings)data.gear=0;
  let chapter=0,preview,spin,tilt=0,drag,recording,playing=false,slow=false,flight;
  const canvas=$('preview');
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];spin??=0;
  };
  canvas.onpointermove=e=>{
    if(!drag)return;
    spin+=(e.clientX-drag[0])*.017;
    tilt=Math.max(-1,Math.min(1,tilt+(e.clientY-drag[1])*.012));
    drag=[e.clientX,e.clientY];
  };
  canvas.onlostpointercapture=()=>{drag=null;};
  canvas.ondblclick=()=>{spin=undefined;tilt=0;};
  function save(){
    try{localStorage.setItem(storage,JSON.stringify(data));}
    catch{$('record').textContent='Local storage unavailable';}
  }
  function buttons(name,list,selected,change){
    const row=$(name);row.replaceChildren();
    list.forEach(([value,label,locked,color])=>{
      const b=document.createElement('button');
      if(color){b.style.background=color;b.setAttribute('aria-label',label);}
      else b.textContent=label;
      b.setAttribute('aria-pressed',selected===value);
      b.disabled=!!locked;b.onclick=()=>{change(value);save();saveShips();open();};row.append(b);
    });
  }
  function open(){
    $('modal').hidden=false;
    const mode=data.mode;
    $('rank').textContent=rank(data.xp)+'  /  '+meta.rings+' RINGS';
    buttons('modes',Object.entries(MODES).map(([id,[label]])=>[id,label]),mode,v=>data.mode=v);
    $('desc').textContent=MODES[mode][1];
    $('map').hidden=['endless','survival'].includes(mode);
    $('sectors').hidden=mode!=='free';
    buttons('sectors',CHAPTERS.map((o,i)=>[i,o[1]]),chapter,v=>chapter=v);
    const best=data.best[mode];
    $('record').textContent=mode==='free'?'Choose your starting sector':mode==='trial'?
      best?'GHOST   '+clock(best):'SET YOUR FIRST TIME':'PERSONAL BEST   '+(best||0).toLocaleString();
    $('medals').textContent=medals.map((m,i)=>(data.medals.includes(i)?'★ ':'◇ ')+m).join('   ');
    buttons('ships',WINGS.map((w,i)=>[i,w.name+(meta.rings<w.need?' · '+w.need:''),meta.rings<w.need]),meta.wing,v=>meta.wing=v);
    buttons('paint',['#e55629','#159ced','#b965e5','#26ca92'].map((c,i)=>[i,['Solar','Azure','Orchid','Jade'][i],false,c]),meta.paint,v=>meta.paint=v);
    $('gear').replaceChildren();
    GEAR.forEach(([name,desc,n],i)=>{
      const o=new Option(name+' · '+(meta.rings>=n?desc:n+' rings'),i);o.disabled=meta.rings<n;$('gear').add(o);
    });
    for(const id of ['gear','finish','light','badge']){
      $(id).selectedIndex=data[id];$(id).onchange=()=>{data[id]=$(id).selectedIndex;save();};
    }
    const key=id=>options().keymap[id].replace(/^Key/,'').toUpperCase();
    $('guide').textContent=(input.isTouchDevice?'Drag to fly. Tap View to switch cameras. ':
      'WASD / arrows to fly · '+key('view')+' view · '+key('boost')+' boost · '+key('roll')+' roll · ')+
      (mode==='free'?(input.isTouchDevice?'Hold Brake to hover.':key('hold')+' brake'):mode==='trial'?'Boost between rings.':input.isTouchDevice?'Automatic fire. Tap Pulse to clear nearby threats.':key('fire')+' fire · '+key('special')+' pulse')+'   /   Drag the aircraft to rotate.';
    $('launch').textContent=MODES[mode][0].toUpperCase()+'   /   LAUNCH ❯';
  }
  $('launch').onclick=()=>launch(false);
  $('replay').onclick=()=>launch(true);
  $('skip').onclick=()=>flight?.skip();
  $('slow').onclick=()=>{slow=!slow;$('slow').textContent=slow?'¼×':'1×';};
  function start(replay,rejoin){
    playing=replay;slow=false;
    $('slow').textContent='1×';$('slow').hidden=!playing;
    $('skip').hidden=playing||data.mode!=='free';
    if(!playing){
      const config={mode:data.mode,chapter,gear:data.gear,finish:data.finish,badge:data.badge,
        seed:['survival','endless'].includes(data.mode)?Math.floor(Math.random()*1e6):432,
        wing:meta.wing,difficulty:options().difficulty};
      if(rejoin){
        const {s,branch}=flight.a;
        config.restart=s>=4390?6:s>=3620?5:s>=2660?4:s>=1750?3:branch<0?1:2;
        config.branch=branch;
      }
      if(data.mode==='trial'){
        try{
          const samples=JSON.parse(localStorage.getItem(storage+'.ghost')||'null');
          if(Array.isArray(samples)&&samples.every(s=>Array.isArray(s)&&s.length===7&&s.every(Number.isFinite)))config.ghost=samples;
        }catch{}
      }
      recording={config,frames:[],full:true};
    }
    flight=createHorizon(recording.config);
    const advance=flight.step;
    flight.step=(dt,i)=>advance(dt,controls(i));
    return flight;
  }
  function controls(i){
    const k=flight.a.ticks;
    if(playing){
      const [mx,mz,f]=recording.frames[k];
      return {mx,mz,fire:f&1,roll:f&2,boost:f&4,special:f&8,hold:f&16};
    }
    if(data.mode!=='free'){
      if(k<108000){
        const flags=(i.fire?1:0)|(i.roll?2:0)|(i.boost?4:0)|(i.special?8:0)|(i.hold?16:0);
        recording.frames.push([i.mx,i.mz,flags]);
      }
      else recording.full=false;
    }
    return i;
  }
  function finish(a){
    const win=a.phase==='won',time=a.time+a.miss*2;
    const title=playing?'REPLAY COMPLETE':win?'TOUCHDOWN':!a.convoy&&a.mode==='survival'?'FLEET LOST':'FLIGHT ENDED';
    const grade=win?(a.damage===0&&a.rings>=28?'S':a.rings>=20?'A':a.rings>=9?'B':'C'):'—';
    let line=a.mode==='trial'?clock(time)+'  ·  '+a.miss+' penalties':a.score.toLocaleString()+' pts  ·  '+a.kills+' destroyed';
    if(a.mode==='free')return [title,'Tour complete'];
    line+='  ·  '+a.rings+' rings';
    if(win)line+='  ·  Grade '+grade;
    if(a.mode==='story'&&!a.config.restart)line+='  ·  '+a.rescued+'/3 rescues'+(a.branch>0?'  ·  '+a.convoy+'/5 convoy':'');
    if(a.config.restart)line+='  ·  Sector retry';
    if(a.landedClean)line+='  ·  Precision landing';
    if(playing)return [title,line];
    const before=rank(data.xp),old=data.best[a.mode];
    data.xp+=a.rings+a.aceWins*2+(win?8:0);
    if(before!==rank(data.xp))line+='  ·  Promoted to '+rank(data.xp);
    if(a.mode==='trial'){
      if(win&&(!old||time<old)){
        data.best.trial=time;line+='  ·  Personal best';
        try{localStorage.setItem(storage+'.ghost',JSON.stringify(a.ghost));}catch{}
      }
    }else data.best[a.mode]=Math.max(old||0,a.score);
    [win,a.rescued===3,win&&!a.config.restart&&a.mode==='story'&&a.branch>0&&a.convoy===5,a.secret,a.aceWins>=2,
      win&&!a.config.restart&&!a.damage&&!a.miss,win&&a.branch<0,win&&a.branch>0].forEach((ok,i)=>{
        if(ok&&!data.medals.includes(i)){line+='  ·  ★ '+medals[i];data.medals.push(i);}
      });
    save();return [title,line];
  }
  function draw(dt){
    if($('modal').hidden)return;
    preview ||= hangar(host,canvas);
    preview(dt,meta.wing,meta.paint,{...data,light:[0xffe1b7,0x98eaff,0xff8bc5][data.light],spin,tilt});
  }
  return {open,start,draw,finish,get playing(){return playing;},get speed(){return slow?.25:1;},
    canReplay:()=>recording?.full&&data.mode!=='free',region,clock};
}
