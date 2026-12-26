// Keep the player's last roll only in this walk. Nothing is sent,
// persisted or downloaded unless the player chooses Save photograph.
import {$} from './grain.js';
import {plateView} from './loupe.js';
import {windowPrint} from './silverprint.js';

export function contactSheet(host,front,back){
 const roll=[];
 function display(fresh=false){
  if(!roll.length)return;
  let frame=roll.length-1,dispose;
  front('Your photographs','zoom');
  const row=document.createElement('div'),save=document.createElement('button');
  row.className='pair';save.id='saveProof';save.textContent='Save photograph';
  function mount(index){
   frame=(index+roll.length)%roll.length;
   const {src,number,name}=roll[frame],id=String(number).padStart(2,'0');
   const title=(name||'Market Street, from the window of the camera shop')+' · No. '+id;
   row.setAttribute('aria-label',title);
   save.onclick=()=>{
    const download=document.createElement('a');
    download.download='Market-St-1946-'+id+'.jpg';
    download.href=src;download.click()
   };
   dispose?.();host.replaceChildren(row);
   dispose=plateView(host,src,title)
  }
  function page(label,direction){
   const b=document.createElement('button');
   b.textContent=direction<0?'‹':'›';b.className='leaf';
   b.setAttribute('aria-label',label+' photograph');
   b.onclick=()=>{mount(frame+direction);b.focus({preventScroll:true})};
   return b
  }
  if(roll.length>1)row.append(page('Previous',-1),save,page('Next',1));
  else row.append(save);
  mount(frame);back(()=>dispose?.());
  if(fresh)host.querySelector('.loupe img').classList.add('silvering')
 }
 function entry(close){
  if(!roll.length)return;
  const item=document.createElement('button'),print=new Image();
  item.id='ownPrint';print.src=roll.at(-1).src;print.alt='';
  item.append(print,document.createTextNode(roll.length<2?'Your latest photograph':'Your photographs · '+roll.length));
  item.onclick=()=>{if(close())display()};host.append(item)
 }
 return {keep(src,number,name){
  roll.push({src,number,name});roll.sort((a,b)=>a.number-b.number);
  if(roll.length>17)roll.shift()
 },display,entry}
}

export function shutter(state,world,sound,can,album,reduce){
 const trip=$('#trip'),shut=$('#shut');
 const note=$('#frameNote');
 let count=0,until=0,busy=false,opening=0,finished=false,unlock=0;
 function ready(on){
  opening++;finished=busy=false;until=0;trip.hidden=!on;trip.disabled=true;shut.hidden=true;
  if(on){unlock=state.time+2.85;note.textContent='Drag to frame'}
 }
 async function expose(){
  if(!can()||trip.hidden||trip.disabled||busy)return;
  const page=opening,n=++count,view=state.loft||state.field;
  busy=true;trip.disabled=true;finished=false;
  until=state.time+.57;shut.hidden=reduce;sound.flash();
  note.textContent='Developing…';
  let shot;
  try{shot=view?await windowPrint(world.windowShot,n,view.name):await world.take(n)}catch{}
  if(shot){
   album.keep(shot,n,view?.name);
   world.pin(shot,n)
  }
  // Let an interrupted print finish in the album, without opening it
  // over a different view or interrupting a second exposure.
  if(opening!==page)return;
  if(!shot){
   if(count===n)count--;
   busy=false;shut.hidden=true;note.textContent='Try again';return
  }
  finished=true
 }
 function update(){
  if(trip.hidden||!can())return;
  if(!busy){
   const view=state.loft||state.field;
   const ok=view?view.drawn&&(state.time>unlock||view.sharp&&(!!state.field||world.inFocus())):world.focused();
   if(trip.disabled===ok)trip.disabled=!ok;
   return
  }
  if(state.time<until||!finished)return;
  busy=false;trip.disabled=false;shut.hidden=true;
  note.textContent='Drag to frame';
  trip.focus({preventScroll:true});album.display(true)
 }
 trip.onclick=expose;
 return {ready,expose,update}
}
