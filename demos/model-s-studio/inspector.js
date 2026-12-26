import * as THREE from 'three';
import {findParts,inSystem,systems} from './catalog.js?v=2';

const $=id=>document.getElementById(id);
const featured=[
 {number:94,label:'Hood',point:[.22,.84,1.84],dx:-1,dy:-1},
 {number:249,label:'Left headlight lens',point:[.67,.715,2.21],dx:-1,dy:1},
 {number:128,label:'Panoramic roof',point:[0,1.48,-.35],dx:1,dy:-1},
 {number:299,label:'Cooling plate',point:[.56,.203,.69],dx:1,dy:1}
];

// The illustrated drivetrain and the other studies are separate from the
// 308-piece model. Offer the right view without inventing extra parts.
const relatedStudies=[
 [/\b(motors?|powertrain|drivetrain|drive unit|energy flow)\b/i,'drive','Drive · battery to motors'],
 [/\b(regen|regeneration|regenerative braking)\b/i,'regen','Regenerative braking'],
 [/\b(charging|charger|charge|plug|connector|charging cable)\b/i,'charge','Charging · port to pack'],
 [/\b(coolant|thermal|cooling|heat exchanger)\b/i,'cooling','Cooling loop'],
 [/\b(suspension|struts?|shocks?|dampers?|air springs?)\b/i,'suspension','Suspension'],
 [/\b(aero|aerodynamics?|air ?flow|wind tunnel|drag)\b/i,'airflow','Airflow']
];

function row(p,choose,label,number){
 const b=document.createElement('button');
 b.type='button';b.dataset.piece=p.id+1;b.className='piece-row';
 if(number){
  const index=document.createElement('span');index.className='pin-number';index.textContent=number;
  b.append(index);
 }
 b.append(label||p.label);
 b.onclick=()=>choose(p);
 return b;
}

export function createInspector(parts,state,select,showSystem){
 const search=$('search'),list=$('part-list'),results=$('results'),featuredRows=$('quick-parts');
 const phone=matchMedia('(max-width:760px) and (orientation:portrait), (max-width:589px)');
 const toggle=$('panel-toggle');
 function setExpanded(open){
  const collapsed=phone.matches&&!open;
  document.body.classList.toggle('collapsed',collapsed);
  toggle.setAttribute('aria-expanded',!collapsed);
  toggle.setAttribute('aria-label',collapsed?'Expand controls':'Collapse controls');
  $('panel-scroll').inert=collapsed;
 }
 toggle.onclick=e=>{
  if(e.detail&&Math.abs(e.clientY-dragY)>=15)setExpanded(e.clientY<dragY);
  else setExpanded(document.body.classList.contains('collapsed'));
 };
 phone.addEventListener('change',()=>setExpanded(true));
 let dragY;
 toggle.addEventListener('pointerdown',e=>{dragY=e.clientY;toggle.setPointerCapture(e.pointerId)});

 document.querySelector('.skip-link').addEventListener('click',()=>setExpanded(true));
 const pins=[], leader=document.createElementNS('http://www.w3.org/2000/svg','svg');
 leader.setAttribute('aria-hidden','true');$('labels').append(leader);
 let options=[],filterKey='',origin=null;
 const choose=p=>{
  origin=document.activeElement;
  select(p);
  if(origin?.matches('.piece-row,.hotspot,#search'))$('isolate').focus({preventScroll:true});
 };
 const groupList=$('group-list');
 for(const [key,title] of Object.entries(systems)){
  const section=document.createElement('details'),summary=document.createElement('summary');
  const group=parts.filter(p=>p.group===key);
  section.dataset.system=key;
  summary.textContent=title+' ('+group.length+')';
  section.append(summary);groupList.append(section);
  section.ontoggle=()=>{
   if(section.open && section.childElementCount===1)section.append(...group.map(p=>row(p,choose)));
  };
 }
 featured.forEach((feature,i)=>{
  const p=parts[feature.number-1];
  // Store each anchor in the mesh's own space so it follows disassembly and hinges.
  const local=p.mesh.worldToLocal(new THREE.Vector3(...feature.point));
  const b=document.createElement('button'),line=document.createElementNS(leader.namespaceURI,'line'),dot=document.createElementNS(leader.namespaceURI,'circle');
  b.className='hotspot';b.type='button';b.setAttribute('aria-label','Inspect '+feature.label.toLowerCase());
  b.innerHTML='<span class="pin-number">'+(i+1)+'</span><span class="pin-label">'+feature.label+'</span>';
  b.onclick=()=>choose(p);
  dot.setAttribute('r','3.3');leader.append(line,dot);$('labels').append(b);
  const item=row(p,choose,feature.label,i+1);
  featuredRows.append(item);
  for(const el of [item,b]){
   for(const ev of ['pointerenter','pointerleave','focus','blur']){
    el.addEventListener(ev,()=>{
     const on=ev==='pointerenter'||ev==='focus';
     item.classList.toggle('lit',on);b.classList.toggle('lit',on);
    });
   }
  }
  pins.push({p,local,feature,b,line,dot,item});
 });
 search.oninput=()=>refresh(true);
 search.onkeydown=e=>{
  if(e.key==='Enter'&&!e.isComposing){
   e.preventDefault();
   if(options.length)choose(options[0]);
   else results.querySelector('button')?.click();
  }
  if(e.key==='Escape'&&search.value){e.preventDefault();e.stopPropagation();search.value='';refresh(true)}
 };
 list.onchange=()=>select(list.value===''?null:parts[Number(list.value)]);
 function refresh(force=false){
  const needle=search.value.trim(), filter=[state.system,state.cabin,needle].join('/');
  if(force||filter!==filterKey){
   filterKey=filter;
   options=findParts(parts.filter(p=>inSystem(p,state)),needle);
   list.replaceChildren(new Option(options.length?'Jump to a piece…':'No matching components',''));
   const showAll=state.system==='all'&&!state.cabin;
   for(const [key,title] of Object.entries(systems)){
    const items=options.filter(p=>p.group===key);
    const section=groupList.querySelector('[data-system="'+key+'"]');
    section.hidden=!items.length;
    if(!items.length)continue;
    const group=document.createElement('optgroup');group.label=title;
    group.append(...items.map(p=>new Option(p.label,p.id)));
    list.append(group);
   }
   $('groups').hidden=!!needle;
   $('matches').hidden=!needle;
   results.replaceChildren();
   if(needle){
    $('match-count').textContent=options.length?options.length+' matching '+(options.length===1?'piece':'pieces'):(showAll?'No match. Try hood, seat, tire or battery.':'No match in this view. Choose Complete vehicle below.');
    const study=relatedStudies.find(([test])=>test.test(needle));
    if(study){
     const [,key,label]=study;
     if(!options.length)$('match-count').textContent='Explore this in Systems';
     const open=document.createElement('button');
     open.className='piece-row';open.type='button';open.dataset.systemLink=key;
     open.textContent='Systems · '+label;
     open.onclick=()=>{
      showSystem(key);
      document.querySelector('[data-study="'+key+'"]').focus({preventScroll:true});
     };
     results.append(open);
    }
    const renderBatch=offset=>{
     const batch=options.slice(offset,offset+15);
     results.append(...batch.map(p=>row(p,choose)));
     if(offset+batch.length<options.length){
      const more=document.createElement('button');more.type='button';more.className='more';more.textContent='Show more';
      more.onclick=()=>{more.remove();renderBatch(offset+batch.length)};results.append(more);
     }
    };
    renderBatch(0);
   }
   for(const {p,item} of pins)item.hidden=!inSystem(p,state);
  }
  list.value=state.selected?String(state.selected.id):'';
  $('featured').hidden=!!(needle||state.selected||state.system!=='all'||state.cabin||state.board);
  $('part-inspector').hidden=!state.selected;
  $('ghost').hidden=state.board;
  $('ghost').disabled=state.isolated;
  $('ghost').setAttribute('aria-pressed',state.ghost&&!state.isolated);
  $('locate').disabled=!!state.placing;
  $('locate').textContent=state.placing?'Locating…':'Show in place';
 }
 function reveal(){
  $('tooltip').hidden=true;
  $('panel-scroll').scrollTop=0;
  if(state.selected){
   setExpanded(true);
   $('groups').open=false;
  }else{
   if(origin?.getClientRects().length)origin.focus({preventScroll:true});
   origin=null;
  }
  refresh();
 }
 const v=new THREE.Vector3(),direction=new THREE.Vector3();
 function updateMarkers(camera,hidden){
  const area=$('labels');
  const hide=hidden||state.mode!=='inspect'||!state.pins||state.board||state.isolated||!!state.selected||state.system!=='all'||state.cabin;
  if(area.hidden!==hide)area.hidden=hide;
  if(hide)return;
  const w=area.clientWidth,h=area.clientHeight;
  const small=w<550,used=[];
  camera.getWorldDirection(direction);
  area.classList.toggle('named',state.labels&&w>550);
  for(const {p,local,feature,b,line,dot} of pins){
   v.copy(local).applyMatrix4(p.mesh.matrixWorld).project(camera);
   const x=(v.x+1)*w/2,y=(1-v.y)*h/2;
   const visible=p.mesh.visible&&v.z<1&&v.z>-1&&x>4&&x<w-4&&y>4&&y<h-4&&
    (p.id!==298||state.amount>.32)&&(p.id!==93||direction.z<-.05||direction.y<-.8)&&
    (p.id!==248||direction.z<-.13&&direction.x<.36&&direction.y>-.85);
   let endX=0,endY=0,ok=false;
   if(visible){
    const dx=Math.min(115,w*.127)*feature.dx,dy=Math.min(102,h*.18)*feature.dy;
    for(const [a,c] of [[dx,dy],[dx*1.25,0],[dx,-dy],[0,dy],[-dx,dy]]){
     endX=THREE.MathUtils.clamp(x+a,24,w-24);
     endY=THREE.MathUtils.clamp(y+c,small?55:60,h-(small?73:74));
     if(endY<58&&endX<215||endY>h-35||Math.hypot(x-endX,y-endY)<19)continue;
     if(used.some(([xx,yy])=>Math.abs(xx-endX)<46&&Math.abs(yy-endY)<46))continue;
     ok=true;used.push([endX,endY]);break;
    }
   }
   b.hidden=!ok;
   line.style.display=dot.style.display=ok?'':'none';
   if(!ok)continue;
   b.style.left=endX+'px';b.style.top=endY+'px';
   b.classList.toggle('right',endX>w/2);
   line.setAttribute('x1',x);line.setAttribute('x2',endX);
   line.setAttribute('y1',y);line.setAttribute('y2',endY);
   dot.setAttribute('cx',x);dot.setAttribute('cy',y);
  }
 }
 return {refresh,reveal,updateMarkers,setExpanded};
}
