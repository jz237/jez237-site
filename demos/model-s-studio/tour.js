const $=id=>document.getElementById(id);
const stops=[
 ["exterior","A single curve","Follow the light across the hood of the Model S. The windshield, glass roof and rear hatch trace a single curve.","./"],
 ["access","Space at both ends","Watch the hood lift at the front. There’s storage here and at the back.","./?view=operate"],
 ["exploded","Inside the shell","As the panels move apart, look for the seats and the dashboard. This model separates into three hundred and eight pieces.","./?view=parts"],
 ["battery","Under the floor","The battery pack sits beneath the cabin. This schematic separates the cover, the banks of cells and the cooling plate.","./?view=battery"],
 ["drive","One motor up front, two behind","Follow the amber arrows. The battery supplies one motor at the front and two at the rear, one for each wheel.","./?system=drive"],
 ["regen","Energy on the way back","Now the arrows reverse. As the car slows, the motors act as generators, returning some of that energy to the battery.","./?system=regen"],
 ["charge","From port to pack","The charging port is tucked into the left rear lamp. The green line traces a simplified path to the battery.","./?system=charge"],
 ["cooling","A loop for heat","Cool fluid picks up heat from the cells. Follow the warmer return path to the heat exchanger at the front.","./?system=cooling"],
 ["suspension","A bump in the road","Watch the front wheel rise over the bump. The suspension compresses, so the cabin moves far less than the wheel.","./?system=suspension"],
 ["airflow","The shape of the air","Some air travels over the roof. Some slips beneath the floor. These curves suggest how the streams meet behind the car.","./?system=airflow"],
 ["driver","Behind the yoke","From the driver’s seat, the open top of the yoke gives you a clear view of the instruments just beyond it.","cockpit"],
 ["seats","A closer look at the seat","Look at the stitching on either side of the seat. Those two lines follow the contours of the raised side supports.","cockpit?view=seats"],
 ["door","Layers in the door","Look to the left. A narrow strip of trim runs along the door, just above the padded armrest and window controls.","cockpit?view=door"],
 ["pedals","In the footwell","Down in the footwell, notice the different shapes of the pedals. The broader brake pedal sits beside the narrow accelerator.","cockpit?view=pedals"],
 ["console","Between the seats","Between the seats, the padded armrest leads forward to the console. Follow that line up to the center display.","cockpit?view=console"],
 ["display","Your turn at the controls","Try the touchscreen. Choose a route, adjust the temperature, or start a simulated charge and watch the battery level rise.","cockpit?app=navigation"]
];
const frame=$('tour-frame'),player=$('tour-play'),voice=$('tour-narration'),step=$('tour-step');
const sound=$('tour-audio'),length=10;
sound.preload='none';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const sections=['Exterior','Schematic systems','Interior'];
const section=i=>i<4?0:i<10?1:2;
const sceneFor=i=>section(i)===2?'interior':'exterior';
const number=n=>String(n).padStart(2,'0');
let index=0,elapsed=0,playing=false,narrated=false,busy=true,scene=null,clock=0;
let raf,waiting,attempt=0,sceneObserver;
const segments=stops.map(([,title],i)=>{
 const segment=document.createElement('i');
 document.querySelector('.tour-timeline').append(segment);
 step.add(new Option(number(i+1)+' · '+title,i));
 return segment;
});
function controls(){
 player.setAttribute('aria-pressed',playing);
 player.textContent=playing?'Pause tour':elapsed>=length?'Replay tour':elapsed>0?'Resume':'Play tour';
 voice.setAttribute('aria-pressed',narrated);
 voice.lastElementChild.textContent=narrated?'Narration on':'Narration off';
 voice.title=narrated?'Mute the narration':'Play with recorded narration';
 step.disabled=busy;
 $('tour-back').disabled=busy||index===0;
 $('tour-next').disabled=busy;
 player.disabled=voice.disabled=busy||!$('tour-error').hidden;
 $('tour-display').disabled=player.disabled;
}
function chapter(){
 const [key,title,description,link]=stops[index];
 $('tour-title').textContent=title;
 $('tour-description').textContent=description;
 $('tour-count').textContent=number(index+1)+' / '+stops.length+' · '+sections[section(index)].toUpperCase();
 step.value=String(index);
 $('tour-progress').value=index+1;
 $('tour-next').textContent=index===stops.length-1?'Restart ↺':'Next →';
 $('tour-explore').href=link;
 $('tour-display').hidden=key!=='display';
 document.querySelector('.tour-hint').hidden=key==='display';
 const url=new URL(location.href);
 url.searchParams.set('stop',key);
 history.replaceState(null,'',url);
 segments.forEach((el,i)=>{
  el.classList.toggle('current',i===index);
  el.style.setProperty('--played',i<index?1:0);
 });
}
function api(){
 const w=frame.contentWindow;
 return sceneFor(index)==='exterior'?w?.modelSStudio:w?.modelSCockpit;
}
function draw(){
 segments[index].style.setProperty('--played',elapsed/length);
 if(!reduced.matches)api()?.tourProgress(elapsed);
}
function stopAudio(){
 ++attempt;
 clearTimeout(waiting);
 sound.pause();
}
function silentFallback(){
 if(!narrated)return;
 stopAudio();
 narrated=false;
 clock=performance.now()-elapsed*1000;
 $('audio-status').textContent='Narration unavailable. The tour will continue with captions.';
 $('audio-status').hidden=false;
 controls();
}
function waitForSound(){
 clearTimeout(waiting);
 if(playing&&narrated&&!busy)waiting=setTimeout(silentFallback,8000);
}
sound.addEventListener('error',silentFallback);
sound.addEventListener('waiting',waitForSound);
sound.addEventListener('playing',()=>clearTimeout(waiting));
function syncAudio(){
 stopAudio();
 if(!playing||!narrated||busy)return;
 const id=attempt;
 // Fetch speech only after an explicit request. Use the same element across
 // scenes, including on mobile browsers with user-gesture playback rules.
 if(!sound.src||sound.error)sound.src='tour-narration.mp3';
 try{sound.currentTime=index*length+elapsed}catch{silentFallback();return}
 waitForSound();
 sound.play().catch(()=>{if(attempt===id)silentFallback()});
}
function tick(now){
 if(!playing||busy)return;
 // Audio owns time while enabled. Buffering never runs the animation ahead.
 if(!narrated)elapsed=Math.max(0,(now-clock)/1000);
 else if(!sound.seeking&&sound.readyState>=2)elapsed=Math.max(0,sound.currentTime-index*length);
 if(elapsed>=length||narrated&&sound.ended){
  elapsed=length;
  draw();
  if(index===stops.length-1)pause();
  else show(index+1);
  return;
 }
 draw();
 raf=requestAnimationFrame(tick);
}
function pause(){
 playing=false;
 cancelAnimationFrame(raf);
 stopAudio();
 controls();
}
function play(){
 if(busy||!$('tour-error').hidden)return;
 if(elapsed>=length){playing=true;show(0);return}
 playing=true;
 controls();
 cancelAnimationFrame(raf);
 clock=performance.now()-elapsed*1000;
 syncAudio();
 draw();
 raf=requestAnimationFrame(tick);
}
function connectScene(){
 const doc=frame.contentDocument;
 for(const type of ['pointerdown','wheel','keydown'])doc.addEventListener(type,pause,{capture:true,passive:true});
 const dialog=doc.querySelector('#screen-dialog');
 if(!dialog)return;
 sceneObserver=new MutationObserver(()=>{
  if(dialog.open)pause();
  document.body.classList.toggle('display-open',dialog.open);
  $('tour-controls').inert=dialog.open;
  document.querySelector('.topbar').inert=dialog.open;
  if(!dialog.open&&!$('tour-display').hidden)$('tour-display').focus({preventScroll:true});
 });
 sceneObserver.observe(dialog,{attributes:true,attributeFilter:['open']});
}
async function loadScene(next){
 sceneObserver?.disconnect();
 scene=null;
 $('tour-loading').hidden=false;
 const path=next==='exterior'?'./?tour=1':'cockpit?tour=1';
 await new Promise((resolve,reject)=>{
  function done(){clearTimeout(timeout);resolve()}
  const timeout=setTimeout(()=>{
   frame.removeEventListener('load',done);
   reject(Error('Scene timed out'));
  },45000);
  frame.addEventListener('load',done,{once:true});
  frame.src=path;
 });
 const start=performance.now();
 while(!api()?.getState().ready){
  if(performance.now()-start>45000||frame.contentDocument?.querySelector('#error:not([hidden]),#cockpit-error:not([hidden])'))throw Error('Scene unavailable');
  await new Promise(done=>setTimeout(done,80));
 }
 scene=next;
 connectScene();
}
async function show(next){
 cancelAnimationFrame(raf);
 stopAudio();
 busy=true;
 index=next;
 elapsed=0;
 $('tour-error').hidden=true;
 chapter();
 controls();
 try{
  const required=sceneFor(index);
  if(scene!==required)await loadScene(required);
  if(!api()?.showTourView(stops[index][0]))throw Error('Unknown stop');
  if(playing)draw();
  // Wait through a render before lifting the loading curtain.
  await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
  $('tour-loading').hidden=true;
  busy=false;
  if(playing)play();
  else controls();
 }catch{
  scene=null;
  busy=false;
  $('tour-loading').hidden=true;
  $('tour-error').hidden=false;
  pause();
 }
}
function jump(next){
 if(busy)return;
 pause();
 show(next);
}
$('tour-back').onclick=()=>jump(Math.max(0,index-1));
$('tour-next').onclick=()=>jump((index+1)%stops.length);
step.onchange=()=>jump(Number(step.value));
player.onclick=()=>playing?pause():play();
voice.onclick=()=>{
 narrated=!narrated;
 $('audio-status').hidden=true;
 if(narrated)play();
 else{
  stopAudio();
  clock=performance.now()-elapsed*1000;
  controls();
 }
};
$('tour-retry').onclick=()=>show(index);
$('tour-display').onclick=()=>{pause();api()?.openScreen()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('pagehide',pause);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')pause();
 if(busy||e.target.closest('select,button,a,input')||e.metaKey||e.altKey||e.ctrlKey)return;
 if(e.key==='ArrowRight')$('tour-next').click();
 else if(e.key==='ArrowLeft')$('tour-back').click();
 else if(e.code==='Space')player.click();
 else return;
 e.preventDefault();
});
const initial=stops.findIndex(s=>s[0]===new URLSearchParams(location.search).get('stop'));
show(Math.max(0,initial));
