import {$} from './grain.js';
import {plateView} from './loupe.js';
import {registerPrints} from './register.js';
import {sleeve} from './sleeves.js';
import {initials} from './initial.js';
import {contactSheet} from './own-print.js';
import {clues,ending} from './story.js';
export function album(state,sound,controls,change,stop,returnToStreet,hold,follow,visit,release){
 const panel=$('#panel'),contents=$('#contents'),shade=$('#shade'),resume=$('#resume');
 const memory=$('#memory'),count=$('#count');
 let lastFocus=null,active=null,retire=null,unfold=null;
 const originalInert=new Map();
 const prints=contactSheet(contents,pause,dispose=>{retire=dispose});
 const layer=[$('#tools'),$('#hud'),$('#memory'),$('#back'),$('#skip'),$('#leave'),$('#study'),$('#returnBar')];
 $('#perfs').replaceChildren(...clues.map(()=>document.createElement('i')));
 $('#message h2').textContent=ending.title;
 $('#why').textContent=ending.detail;
 $('#message blockquote').textContent=ending.letter;
 const sign=$('#signed');
 sign.setAttribute('aria-label',ending.signed);sign.setAttribute('role','img');
 initials(sign.querySelector('canvas').getContext('2d'),60,60,109);
 sign.querySelector('span').textContent=ending.signed.slice(1);
 function refresh(){
  count.textContent=state.found.size+' / 5';
  $('#album').setAttribute('aria-label','Open album, '+state.found.size+' of 5 found');
  [...$('#perfs').children].forEach((n,i)=>n.classList.toggle('on',state.found.has(i)))
 }
 refresh();
 function closePanel(){
  if(!state.paused||state.contextLost)return;
  if(unfold){unfold();unfold=null;return}
  state.paused=false;shade.hidden=true;shade.className='';sound.pause(false);controls.clear();
  retire?.();retire=null;
  for(const [n,was] of originalInert)n.inert=was;
  originalInert.clear();
  if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});
  lastFocus=null;contents.removeAttribute('tabindex');contents.replaceChildren();
  return true
 }
 function pause(title,kind=''){
  lastFocus=document.activeElement;
  for(const n of layer){originalInert.set(n,n.inert);n.inert=true}
  hold();release();state.paused=true;controls.clear();sound.pause(true);
  $('#heading').textContent=title;contents.replaceChildren();shade.hidden=false;shade.className=kind;
  panel.scrollTop=0;resume.textContent=kind==='zoom'?'Back':'Resume';resume.focus({preventScroll:true})
 }
 function paragraph(text){
  const p=document.createElement('p');p.textContent=text;contents.append(p)
 }
 function help(){
  if(state.paused){closePanel();return}
  pause('The Photographer');
  if(state.phase==='study'){
   if(state.field){
    paragraph(controls.axis.touch?'Drag to aim. Pinch or tap + and − to change the lens. Tap the name to recenter.':'Drag or use WASD to aim. Change the lens with the wheel or + and −. Press 0 to recenter.');
    if(state.seenEnd)paragraph('Follow the arrows to five places on the street. Choose From here to return to where you stood.');
    paragraph('Choose Take photo'+(controls.axis.touch?'':' or press F')+' to keep this moment. The album holds your last 17 pictures until you start over. Save photograph gives you a copy.');
    return
   }
   if(state.loft){
    paragraph('Seventeen windows on the morning of June 18. Look through each one. Drag sideways to see behind a curtain or a window bar.');
    paragraph('Take photo'+(controls.axis.touch?'':' or press F')+' to print what you see, in colour. The album keeps your last 17 pictures until you start over. Save any you want to take home.')
   }
   if(state.inStudio){
    paragraph('Look through the back of the press camera on the third view. The street appears upside down. That’s how a lens sees.');
    paragraph('Drag the picture to frame your shot'+(controls.axis.touch?'':', or aim with WASD')+'. Use + for a closer crop. Choose the name to return to the diner.');
    paragraph('Choose Take photo'+(controls.axis.touch?'':' or press F')+' to make a print. Your album keeps the last 17 exposures until you start over. Choose Save photograph for a copy.');
   }
   if(state.atTable){
    paragraph('The first view is the seat where Walter took the portrait. Lift it into place. Hold the street beneath it to see the empty chair. Let go to bring her back.');
    if(!controls.axis.touch)paragraph('P lifts or lowers the picture. Hold C to look through it.');
    paragraph('Try both seats. Look behind the table number before you go.');
   }
   if(!$('#depart').hidden)paragraph('Take a ride to see the street in motion. Pause it for a closer look. You’ll return to the same clue.');
   paragraph('Drag to shift your view. Choose the arrows to see another detail, or the name to center it again.');
   if(state.onRail)paragraph('On the fifth view, choose Read along to see the other side of the paper. The last two views take you along the car cards above the windows. Drag sideways to pass them, or press A and D.');
   paragraph(controls.axis.touch?'Pinch, double-tap or use + to enlarge. Drag to pan when enlarged. '+(state.atTable?'Back to print returns you to the inscription.':state.loft?'Back to album takes you to your photographs.':'Back to clue takes you to the same photograph.'):'Use the arrows to change views and WASD to shift your angle. Zoom with the wheel or + and −. Drag to pan when enlarged. Press 0 to center, Esc to return.');
   return
  }
  if(state.phase==='back')paragraph('Open either portrait to see it up close. Sit at Table 17 to see the room from both chairs. Your album keeps this side of the print.');
  else if(state.phase==='reel')paragraph('The delivery is paused. Resume to keep watching, or choose Back to street while the film is playing.');
  else if(state.phase==='ending')paragraph('Resume to finish turning over the photograph.');
  else if(state.seenEnd)paragraph('Market Street is restored. Open the album to compare both prints, photograph the upper windows, turn the print over or revisit the five keepsakes.');
  else paragraph('Look for five circles of light. Each object brings more of Market Street back to life.');
  if(state.phase==='walk'&&state.found.has(0))paragraph('Choose Street camera in the album'+(controls.axis.touch?'':' or press F')+' to take your own photograph.');
  if(controls.axis.touch){
   paragraph('Move with the stick. Drag elsewhere to look. Use the magnifying glass to see fine details.');
   paragraph('Tap a marker or a direction to walk there. Steer to stop. If you’re already close, tap Examine.');
   paragraph('Tap Album to see the photographs. Tap CC for captions.')
  }else{
   paragraph('WASD to walk, Shift to hurry. Drag to look or use the arrow keys. Hold Z or right-click to zoom.');
   paragraph('G to follow the marker. Steer to stop. E to examine a nearby object.');
   paragraph('J for the album. CC for captions. M to mute. Esc to pause or go back.')
  }
 }
 function reel(inside){
  const button=document.createElement('button');
  button.className='delivery';button.id=inside?'follow':'another';
  button.innerHTML='<i aria-hidden="true"></i><span>Follow the prints</span><small>Short film</small>';
  button.onclick=()=>{
   if(state.contextLost||inside&&state.paused)return;
   if(!inside){closePanel();stop()}
   follow()
  };
  return button
 }
 function note(o){
  if(state.contextLost)return;
  const fresh=!state.paused;
  memory.classList.toggle('fresh',fresh);
  memory.classList.toggle('washing',fresh);
  state.drying=fresh;
  if(state.paused)closePanel();
  if(state.paused)return;
  stop();controls.clear();change('inspect');active=o;memory.hidden=false;
  $('#number').textContent='No. 0'+(o.i+1)+'  /  '+o.where;
  $('#object').textContent=o.name;$('#note').textContent=o.note;$('#restoration').textContent=o.effect;
  $('#effect').classList.toggle('together',o.i===0||o.i===3);
  $('#effect').classList.toggle('edition',o.i===3);
  if(o.i>=0&&o.i<=4){
   const b=document.createElement('button');
   b.id='inspectPane';b.className='delivery';
   const label=['Use his camera','See the blue dress','Look through the lens','The wedding guest','Board No. 17'][o.i];
   b.innerHTML='<i aria-hidden="true"></i><span>'+label+'</span><small>'+(o.i<3?'Window':o.i===3?'Taxi':'Streetcar')+'</small>';
   b.onclick=()=>visit(o.i);
   if(o.i===0)$('#effect').replaceChildren(b,reel(true));
   else if(o.i===3){
    const news=document.createElement('button');
    news.id='readNews';news.className='delivery';
    news.innerHTML='<i aria-hidden="true"></i><span>Read with them</span>';
    news.onclick=()=>visit(6);
    $('#effect').replaceChildren(b,news)
   }else $('#effect').replaceChildren(b)
  }
  $('#evidence').src='plates/'+o.key+'.jpg';$('#evidence').alt=o.name;
  $('#close').textContent=state.found.size===5&&!state.seenEnd?'Find the edge':'Keep walking';
  memory.scrollTop=0;
  sound.say(o.key);refresh()
 }
 function dismiss(){
  memory.hidden=true;active=null;controls.clear();change('walk');returnToStreet();
  if(document.activeElement?.tagName==='BUTTON')document.activeElement.blur()
 }
 function journal(){
  if(state.paused||state.phase!=='walk')return;
  // Browsing filed photographs interrupts an unfinished pickup.
  // Help, in contrast, resumes on the very same camera frame.
  if(state.subject)stop();
  pause('The photographs');
  if(!state.found.size)paragraph('Your album is empty. Walk to the circle of light near the camera shop and examine the object there.');
  if(state.seenEnd){
   const btn=document.createElement('button'),img=new Image();
   btn.id='reverse';img.src='plates/mended.webp';img.alt='';
   btn.append(img,document.createTextNode('Turn the print over'));
   btn.onclick=()=>{
    if(state.contextLost)return;
    closePanel();stop();sound.hush();
    state.fromAlbum=true;change('back');
    const back=$('#back');
    back.hidden=false;back.scrollTop=0;
    $('#explore span').textContent='Back to the street';
    $('#explore').setAttribute('aria-label','Back to the street');
    $('#explore').focus({preventScroll:true})
   };
   const windows=document.createElement('button');
   windows.id='windows';windows.className='delivery';
   windows.innerHTML='<i aria-hidden="true"></i><span>17 windows</span><small>Take photos</small>';
   windows.onclick=()=>{
    if(state.contextLost)return;
    const scroll=contents.scrollTop;
    closePanel();stop();visit(7,{scroll})
   };
   const pair=document.createElement('button');
   pair.id='twoPrints';
   pair.innerHTML='<i aria-hidden="true"></i>Compare the prints';
   pair.onclick=()=>{
    if(state.contextLost)return;
    const page=[...contents.childNodes],scroll=contents.scrollTop;
    const title=$('#heading'),was=title.textContent;
    contents.replaceChildren();title.textContent='Market Street, then and now';
    shade.className='zoom';resume.textContent='Album';
    const release=registerPrints(contents);
    unfold=()=>{
     release();shade.className='';title.textContent=was;
     resume.textContent='Resume';contents.replaceChildren(...page);
     contents.scrollTop=scroll;pair.focus({preventScroll:true})
    }
   };
   contents.append(btn,windows,pair)
  }
  for(const i of state.found){
   const o=clues[i],btn=document.createElement('button'),img=new Image();img.src='plates/'+o.key+'.jpg';img.alt='';
   btn.append(img,document.createTextNode(o.name));btn.onclick=()=>note(o);contents.append(btn);
  }
  if(state.found.has(0)){
   const camera=document.createElement('button');
   camera.id='streetPhoto';camera.className='delivery';
   camera.innerHTML='<i aria-hidden="true"></i><span>Street camera</span><small>Take a photo</small>';
   camera.onclick=()=>{
    if(state.contextLost)return;
    const scroll=contents.scrollTop;
    closePanel();stop();visit(8,{scroll})
   };
   contents.append(reel(false),camera)
  }
  prints.entry(closePanel);
  if(state.found.size<5)paragraph('Look next: '+clues.find(c=>!state.found.has(c.i)).where.toLowerCase()+'.')
 }
 $('#macro').onclick=()=>{
  if(!active||state.paused||state.contextLost)return;
  pause(active.name,'zoom');
  retire=sleeve(contents,active,$('#evidence').src);
 };
 for(const id of ['#then','#portrait']){
  const photo=$(id);
  photo.onclick=()=>{
   if(state.phase!=='back'||state.paused||state.contextLost)return;
   const image=photo.querySelector('img');
   pause(image.alt,'zoom');
   retire=plateView(contents,image.src,image.alt)
  }
 }
 $('#listen').onclick=()=>{if(active&&!state.paused&&!state.contextLost)sound.say(active.key)};
 $('#album').onclick=journal;$('#help').onclick=help;$('#close').onclick=dismiss;
 resume.onclick=closePanel;
 shade.onclick=e=>{if(e.target===shade)closePanel()};
 addEventListener('keydown',ev=>{
  if(!state.paused||ev.code!=='Tab')return;
  // In a short viewport the help paragraphs are a separate scroll area.
  // Do not introduce an extra stop into photo or album navigation.
  if(!shade.classList.contains('zoom')&&!contents.querySelector('button')&&
    contents.scrollHeight>contents.clientHeight+1)contents.tabIndex=0;
  else contents.removeAttribute('tabindex');
  const buttons=[...shade.querySelectorAll('button,[tabindex="0"]')],i=buttons.indexOf(document.activeElement);
  ev.preventDefault();buttons[(buttons.length+i+(ev.shiftKey?-1:1))%buttons.length].focus()
 });
 return {help,journal,note,dismiss,closePanel,pause,prints}
}
