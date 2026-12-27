import {onFilm} from './sensor.js';
import {breeds,roomAt} from './walk.js';
import {vec,clamp,sin,cos,step} from './shapes.js';
import {scents} from './senses.js';
import {leads} from './traces.js';
import {footfalls} from './sound.js';

export const $=id=>document.getElementById(id);
export const touch=matchMedia('(pointer:coarse)').matches;
const paths={
 paw:'<ellipse cx="7" cy="14" rx="2.6" ry="3.8" transform="rotate(-21 7 14)"/><ellipse cx="13" cy="9" rx="2.7" ry="4"/><ellipse cx="21" cy="9" rx="2.7" ry="4"/><ellipse cx="27" cy="14" rx="2.6" ry="3.8" transform="rotate(21 27 14)"/><path d="M17 16C23 16 29 29 22 28Q17 26 12 28C5 29 11 16 17 16Z"/>',
 ears:'<path d="M8 28Q3 17 9 6Q23 9 22 18Q21 22 18 22M11 21Q8 16 11 11Q18 14 17 18M24 9Q30 14 25 22M27 5Q36 14 29 26M9 27Q14 25 16 29"/>',
 air:'<path d="M5 9Q17 7 29 15M3 16Q18 14 29 19M6 25Q19 19 30 23M7 31Q17 24 28 26M4 4Q13 3 20 7"/><circle cx="29" cy="9" r="1.2"/><circle cx="24" cy="4" r=".8"/>',
 scent:'<path d="M7 19Q17 15 27 19C25 23 20 26 17 26S9 23 7 19ZM17 26V30M10 13C5 9 15 9 10 4M17 13C12 9 22 9 17 2M24 13C19 9 29 8 24 5"/>',
 sound:'<path d="M5 13H11L19 6V28L11 21H5ZM23 12Q28 17 23 22M26 8Q35 17 26 26"/>',
 quiet:'<path d="M4 13H10L18 6V28L10 21H4ZM23 13L31 21M31 13L23 21"/>',
 book:'<path d="M4 7Q13 6 17 10Q22 6 30 7V26Q23 25 17 28Q12 25 4 26ZM17 10V28M8 13L13 14M8 17L13 18M21 14L26 13M21 18L26 17"/>',
 close:'<path d="M8 8L26 26M26 8L8 26"/>'
};
export const icon=name=>'<svg aria-hidden="true" viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7">'+paths[name]+'</svg>';
export const info={
  luca:{icon:'ears',prompt:'Find the scratch that falls between the clock ticks.',sign:'Uneven scratching',fact:'Cats turn their ears toward sounds and hear pitches well above our range. A clock is regular. Tiny feet are not.',found:'Two footfalls. A pause. Two more. They’re behind the clock.'},
  cosmo:{icon:'air',prompt:'Find the loose brass grille. Bring your whiskers close.',sign:'Loose grille',fact:'Whiskers bend in nearby air currents. Nerves around their roots register the smallest deflection.',found:'Four puffs through the bent grille, with a little lull in the middle.'},
  taco:{icon:'scent',prompt:'Follow the fresh oat scent to the gnawed wood.',sign:'Fresh trail',fact:'Cats can tell familiar and unfamiliar scents apart. A fresh trail is stronger than a lingering trace.',found:'Two pairs of tiny tracks in the flour. The oat scent slips into the wall.'}
};
const ids=Object.keys(breeds);
function journal(night,memory){
  $('instructions').textContent=touch?
    'Slide the left pad to walk or tap the floor. Drag to look. Pinch to zoom. Tap a glimmer to follow, then use your sense up close. Tap a cat to swap or the red yarn to bat it.':
    'WASD to walk, drag to look, or click the floor. 1–3 switch cats. E senses, Q follows, Space jumps, Z or wheel zooms. B bats the yarn. M toggles sound.';
  $('journal').innerHTML=ids.map(id=>{
    const b=breeds[id],d=info[id];
    const known=memory.history[id].map(s=>'<div class="known">✓ '+s+'</div>').join('');
    const watch='<button class="watch" data-watch="'+id+'">Watch '+b.name+' <span aria-hidden="true">→</span></button>';
    return '<div class="entry" style="color:'+b.tint+'">'+icon(d.icon)+'<div><b>'+b.name+' · '+b.sense+(night.has(id)?' ✓':'')+'</b><p>'+d.fact+'</p><p><em>'+(night.has(id)?d.found:d.prompt)+'</em></p>'+known+watch+'</div></div>';
  }).join('');
}
export function field(night,audio,walk,props,memory,observe,watch){
  $('journal').onclick=e=>{
    const button=e.target.closest('button[data-watch]');
    if(button)watch(button.dataset.watch);
  };
  const cards=[...document.querySelectorAll('.cat')],tags=[];
  for(let el of document.querySelectorAll('[data-icon]'))el.innerHTML=icon(el.dataset.icon);
  for(let {label,color,path}of scents){
    let el=document.createElement('span');
    el.className='tag';el.textContent=label;el.style.color=color;
    $('sense-tags').append(el);
    const [x,y,z]=path[Math.floor(path.length*(label.startsWith('Oats')?.4:.35))];
    tags.push({el,pos:[x,y+.246,z]});
  }
  const extras=Array.from({length:2},(_,i)=>{
    const button=document.createElement('button');
    button.className='lead';button.hidden=true;
    button.innerHTML='<i></i><span></span>';
    button.onclick=()=>observe(leads[night.cat][i]);
    $('other-signs').append(button);
    let el=document.createElement('span');el.className='tag';el.hidden=true;$('sense-tags').append(el);
    return {button,el};
  });
  const hairs=[...document.querySelectorAll('#wisps svg')].map(svg=>{
    let ary=[];
    for(let j=0;j<6;j++){
      const p=document.createElementNS(svg.namespaceURI,'path');
      p.setAttribute('stroke','#f8e2be');p.setAttribute('stroke-width',.76-.056*j);p.setAttribute('fill','none');
      svg.appendChild(p);ary.push(p);
    }return ary;
  });
  const cursor=vec();
  const tagRoom=[];
  function labelTrail(cam,ob,show){
    const {el,pos}=ob;
    if(!show){el.hidden=true;return}
    onFilm(cursor.fromArray(pos).project(cam));
    const w=innerWidth,h=innerHeight,wide=w>h;
    if(cursor.z>1||cursor.z< -1||Math.abs(cursor.x)>.94||Math.abs(cursor.y)>.925){el.hidden=true;return}
    const x=clamp(w*(1+cursor.x)/2,80,w-80),base=h*(1-cursor.y)/2;
    for(let offset of [-9,-54,41,-89]){
      let y=base+offset;
      if(y<(wide?86:146)||y>h-(wide?98:184))continue;
      if(tagRoom.some(([u,v,dx,dy])=>Math.abs(x-u)<dx&&Math.abs(y-v)<dy))continue;
      el.hidden=false;el.style.left=x+'px';el.style.top=y+'px';
      tagRoom.push([x,y,149,35]);return;
    }
    el.hidden=true;
  }
  let last=0,until=0,pinned=false,guide=false,wait=0;
  const trace=$('trace'),hint=$('hint');
  const pulses=document.createElement('span');
  pulses.className='beats';pulses.setAttribute('aria-hidden','true');
  const beats=footfalls.map(()=>pulses.appendChild(document.createElement('i')));
  function note(message,seconds=4){
    hint.textContent=message;
    hint.classList.toggle('on',!!message);
    until=night.time+seconds;
  }
  function update(){
    document.body.dataset.phase=night.phase;
    const id=night.cat,b=breeds[id];
    document.documentElement.style.setProperty('--cat',b.tint);
    for(let card of cards){
      let c=card.dataset.cat,known=night.has(c);
      card.setAttribute('aria-pressed',String(id===c));
      card.setAttribute('aria-label',breeds[c].name+' · '+breeds[c].sense+(known?' · clue found':''));
      card.querySelector('i').textContent=known?'✓':'';
    }
    $('sense-icon').innerHTML=icon(info[id].icon);
    for(let [i,{button}]of extras.entries()){
      const title=leads[id][i].title;
      button.children[1].textContent=title;
      button.setAttribute('aria-label',info[id].icon+' · '+title);
      button.classList.toggle('learned',memory.history[id].includes(title));
      button.hidden=true;
    }
    $('reveal').hidden=!night.complete;
    $('start').hidden=night.phase!=='asleep';
    $('truth').hidden=night.phase!=='morning';
    $('cinema').hidden=night.phase!=='bed';
    if(night.phase!=='hunt')trace.hidden=true;
    if(night.phase==='morning')$('again').focus({preventScroll:true});
    journal(night,memory);
  }
  function sound(){
    let ic=icon(audio.muted?'quiet':'sound');
    for(let id of ['mute','film-mute','sound-view']){
      $(id).innerHTML=ic;$(id).setAttribute('aria-label',audio.muted?'Turn on sound':'Mute sound');
    }
    $('first-sound').children[0].innerHTML=ic;
    $('first-sound').children[1].textContent=audio.muted?'Sound off · Turn on':'Sound on · Headphones recommended';
  }
  function project(cam,point,el,limit=0){
    onFilm(cursor.fromArray(point).project(cam));
    const w=innerWidth,h=innerHeight;
    let x=w*(.5+.5*cursor.x),y=h*(.5-.5*cursor.y);
    if(cursor.z>1||cursor.z< -1||x<10||x>w-10||y<0||y>h-8){el.hidden=true;return false}
    el.hidden=false;
    el.style.left=clamp(x,64,w-64)+'px';el.style.top=clamp(y,80,h-(h<520?94:128))+'px';return true;
  }
  function draw(camera,t,d,near,busy,active,feel,assist,reading,cue){
    let id=night.cat,b=breeds[id],p=walk.p,known=night.has(id),room=roomAt(p.x,p.z);
    if(cue>=0){
      if(!pulses.parentNode)hint.append(pulses);
      for(let i=0;i<beats.length;i++)beats[i].classList.toggle('heard',cue>=footfalls[i]);
    }else if(pulses.parentNode)pulses.remove();
    if(night.time>=until)hint.classList.remove('on');
    let total=Math.floor(night.time),stamp=(180+Math.floor(total/60))%1440;
    const set=(el,value)=>{if(el.textContent!==value)el.textContent=value};
    set($('clock'),String(Math.floor(stamp/60)).padStart(2,'0')+':'+String(stamp%60).padStart(2,'0'));
    set($('room'),room);
    let available=walk.available();
    $('leap').hidden=!available;
    if(available)set($('where'),available.occupant?'Switch · '+breeds[available.occupant].name:
      available.id==='Jump down'?available.id:'Jump · '+available.id);
    set($('verb'),busy?['Hush','Still','Breathe'][ids.indexOf(id)]:b.act);
    $('focus').classList.toggle('reading',busy);
    if(busy)$('focus').style.setProperty('--read',Math.round(reading*360)+'deg');
    $('focus').classList.toggle('lit',near&&!known||busy||active>.72);
    if(!busy&&!known&&!walk.goal&&!p.ledge&&room===b.slot&&(assist||near)){
      const [x,y,z]=props.anchors[id];
      project(camera,[x,y+.134,z],trace);
      set(trace.children[1],near?b.act:'Follow');
    }else trace.hidden=true;
    tagRoom.length=0;
    if(!trace.hidden)tagRoom.push([parseFloat(trace.style.left),parseFloat(trace.style.top),119,48]);
    for(let [i,{button,el}]of extras.entries()){
      const other=leads[id][i],source=other.p;
      onFilm(cursor.fromArray(source).project(camera));
      let x=(1+cursor.x)*innerWidth*.5,y=(1-cursor.y)*innerHeight*.5;
      const ok=assist&&!busy&&!walk.goal&&!p.ledge&&room===b.slot&&!near&&cursor.z>0&&cursor.z<1&&x>48&&x<innerWidth-48&&y>(innerHeight>innerWidth?151:89)&&y<innerHeight-(innerHeight>innerWidth?215:110)&&!tagRoom.some(([u,v])=>Math.hypot(x-u,y-v)<98);
      button.hidden=!ok;
      if(ok){button.style.left=x+'px';button.style.top=y+'px';tagRoom.push([x,y,106,43])}
      const recent=memory.near[i];
      if(recent&&id==='taco'&&active>.35){
        set(el,breeds[recent.id].name+' · '+Math.floor(recent.age)+'s ago');
        el.style.color=breeds[recent.id].tint;labelTrail(camera,{el,pos:recent.pos},true);
      }else el.hidden=true;
    }
    for(let item of tags)labelTrail(camera,item,id==='taco'&&active>.33&&Math.hypot(item.pos[0]-p.x,item.pos[2]-p.z)<3.918);
    if(t-last>.044){
      last=t;let v=5.2+37*feel;
      $('wisps').style.opacity=String((id==='cosmo'?.84:.317)+feel*.183);
      for(let [i,ary]of hairs.entries())for(let j=0;j<ary.length;j++){
        let y=148-j*9,x=124+39*sin(j*.49+.32);
        let k=v*sin(t*2.066+i*1.3+j*.12)-v*.61;
        ary[j].setAttribute('d','M-3 '+y+' Q'+(44+j*5)+' '+(86-j*12+k*.69)+' '+x+' '+(109-j*18+k));
      }
    }
  }
  function toggle(value){
    guide=value;
    $('guide').hidden=!value;
    $('stage').inert=value;
    for(let e of document.querySelectorAll('.play'))e.inert=value;
    if(value){journal(night,memory);$('guide-scroll').scrollTop=0;$('close').focus({preventScroll:true})}
    else $('stage').querySelector('canvas').focus({preventScroll:true});
  }
  function film(s){
    const eyes=$('blackout');
    eyes.style.opacity=s.lid;
    eyes.style.setProperty('--open',s.title==='What woke the human'?Math.max(.01,(1-s.lid)*99-2)+'%':'.01%');
    if($('point').textContent!==s.title)$('point').textContent=s.title;
    if($('subtitle').textContent!==(s.caption||''))$('subtitle').textContent=s.caption||'';
  }
  update();sound();
  return {note,update,draw,film,toggle,sound,get open(){return guide}};
}
