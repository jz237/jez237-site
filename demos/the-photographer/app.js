import {$} from './grain.js';
import {makePrint} from './paper.js';
import {handglass} from './handglass.js';
import {observe} from './stockroom.js';
import {guard} from './opening.js';
import {Sound} from './sound.js';

const stage=$('#stage'),start=$('#start'),sound=new Sound($('#caption'));
const volume=$('#mute'),cc=$('#cc'),status=$('#status');
const symbol=on=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z"/><path d="'+(on?'M16 8q3 4 0 8M19 5q6 7 0 14':'M16 9l6 6m0-6-6 6')+'"/></svg>';
volume.innerHTML=symbol(true);
volume.onclick=()=>{
 sound.toggleMute();volume.innerHTML=symbol(!sound.muted);
 volume.setAttribute('aria-pressed',String(!sound.muted));
};
cc.onclick=()=>{
 sound.cc=!sound.cc;cc.setAttribute('aria-pressed',String(sound.cc));
 if(!sound.cc)$('#caption').textContent=''
};
function failure(error){
 console.error(error);
 status.hidden=false;status.textContent='The street could not load. Check your connection and WebGL 2 support, then reload.';
 start.textContent='Reload';start.disabled=false;start.onclick=()=>location.reload()
}
async function open(){
 const [push]=await Promise.all([makePrint(),document.fonts.load('18px Block')]);
 stage.classList.add('developed');start.textContent='Step inside';start.disabled=false;
 handglass($('#mount'));
 sound.load('air');
 // Reserve the first pass for the photograph. Fetch both large shared
 // dependencies together once the print is ready to examine.
 for(const part of ['module','core']){
  const link=document.createElement('link');
  link.rel='modulepreload';link.href='vendor/three.'+part+'.min.js';
  document.head.append(link)
 }
 const gallery=import('./game.js');
 gallery.catch(()=>{});
 let scene;
 observe((ready,total)=>{
  if(stage.dataset.phase!=='loading'||!total)return;
  start.textContent=ready===total?'Focusing…':'Developing · '+Math.floor(ready*100/total)+'%';
 });
 const load=opening=>scene??=gallery.then(m=>m.setup({sound,stage,push,opening})).catch(e=>{opening.finish();sound.hush();failure(e);return null});
 window.__photo={ready:false,state:()=>({phase:stage.dataset.phase})};
 start.onclick=async()=>{
  if(stage.dataset.phase!=='title')return;
  sound.unlock();sound.rustleCard();
  start.disabled=true;start.textContent='Opening…';
  stage.dataset.phase='loading';
  const game=await load(guard($('#gl'),sound,status));if(!game)return;
  start.blur();$('#title-card').inert=true;game.begin()
 };
}
open().catch(failure);
export {};
