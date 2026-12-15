import {Voyage,newSeed,rates} from './passage.js'
import {atlas,Journey,acts,clock,HOUR} from './atlas.js'
import {crossings} from './passages.js'

const $=id=>document.getElementById(id),q=(action,el=document)=>el.querySelector('[data-do="'+action+'"]')
const panel=$('panel'),hud=$('hud'),body=$('panelBody'),canvas=$('space'),seek=$('seek')
const glyphs={
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9.1 9a3 3 0 1 1 4.5 2.6Q12 12.5 12 14m0 3h.01',
 settings:'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10M11 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0M17 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0M11 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
 fullscreen:'M8 4H4v4m12-4h4v4M4 16v4h4m8 0h4v-4',smaller:'M4 8h4V4m8 0v4h4M4 16h4v4m8 0v-4h4',
 play:'M6 3.9v16.2a.8.8 0 0 0 1.26.66l12.34-8.1a.8.8 0 0 0 0-1.32L7.26 3.24A.8.8 0 0 0 6 3.9Z',
 pause:'M6 5h4v14H6zM14 5h4v14h-4z',speaker:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q6 7 0 14',
 mute:'M3 9h4l5-4v14l-5-4H3zM17 10l4 4m0-4-4 4',
 phones:'M3.5 13v-2a8.5 8.5 0 1 1 17 0v2M4 12h3v8H5q-2 0-2-2v-4q0-2 1-2Zm16 0h-3v8h2q2 0 2-2v-4q0-2-1-2Z',
 restore:'M3 5v5h5M3.5 10a8.7 8.7 0 1 1 2.1 8.3M12 7v5l3 2',
 back:'M20 12H4m7-7-7 7 7 7',close:'M5 5l14 14M5 19 19 5',
 prev:'M6 5v14m13 0L8 12l11-7z',next:'M18 5v14M5 5l11 7-11 7z',
 atlas:'M2.8 5.1Q7 3.2 12 6q4.2-2.8 9.2-.9V19Q17 17 12 20q-5-3-9.2-1ZM12 6v14',info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6m0-10h.01',
 replay:'M4.3 6.8A9 9 0 1 1 3 15M3 3v6h6m1 0 5 3-5 3z',
 orbit:'M17 6.3a7.5 7.5 0 1 0 1.4 10M2 15C-2 23 24 11 22 7Q21 5 17.5 6a1.65 1.65 0 1 1 0-.01',
 look:'M3 12Q12-2 21 12 12 26 3 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 save:'M5.5 21V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v16L12 17Z',
 hide:'M3 12Q12-2 21 12 12 26 3 12ZM4 3l16 18',
 infinite:'M12 12Q4 1-0 12q4 11 12 0 8-11 11 0Q20 23 12 12Z',
 shuffle:'M3 6h3q3 0 6 6t6 6h3m-3-3 3 3-3 3M3 18h3q1.5 0 3-2m5-7q2-3 4-3h3m-3-3 3 3-3 3',
 copy:'M8 8h12v13H8zM4 16V3h12',trash:'M4 7h16m-14 0 1 14h10l1-14M9 7V3h6v4M10 11v6m4-6v6'
}
function icon(el,key,caption){
 if(!el||!glyphs[key])return
 if(key!==el.dataset.glyph||!el.firstElementChild){
   let svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
   svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true')
   let path=document.createElementNS(svg.namespaceURI,'path')
   for(let [att,val] of Object.entries({d:glyphs[key],fill:['play','pause'].includes(key)?'currentColor':'none',stroke:'currentColor','stroke-width':['play','pause'].includes(key)?'.25':'1.65','stroke-linecap':'round','stroke-linejoin':'round'}))path.setAttribute(att,val)
   svg.append(path);el.querySelector('svg')?.remove();el.prepend(svg);el.dataset.glyph=key
 }
 if(caption){el.setAttribute('aria-label',caption);el.title=caption}
}
document.querySelectorAll('[data-icon]').forEach(el=>icon(el,el.dataset.icon))
let timer,tagTimer,hideAt=0,lastDisplay=0,usedKeyboard=false,activePanel='',keepPlaying=false
let infinite=false,spoilers=false,grabbing=false,choosing=false,ready=false
export let flight
function showError(title,remedy){
 $('problem').textContent=title;$('remedy').textContent=remedy
 if(panel.open)panel.close()
 $('fallback').hidden=false
}
function fatal(error){
 if(!flight)showError('WebGL 2 is needed','Use a recent browser with hardware acceleration turned on, then reload. If your device cannot run WebGL 2, try another device.')
 else flight.fail(error)
}
function toast(text,duration=2250){
 clearTimeout(timer);$('notice').textContent=text;$('notice').hidden=false
 timer=setTimeout(()=>$('notice').hidden=true,duration)
}
function wake(ms=3050){
 if(!flight?.live)return
 hideAt=performance.now()+ms;hud.classList.remove('away');document.body.classList.remove('cinema')
 linkTag(false)
}
function hide(){
 if(!flight?.live||panel.open||grabbing||choosing)return
 if(hud.contains(document.activeElement))document.activeElement.blur()
 hud.classList.add('away');document.body.classList.add('cinema')
 $('notice').hidden=true
}
function linkTag(val){
 clearTimeout(tagTimer);$('nameTag').hidden=!val
 if(val){$('nameTag').textContent=flight.row.name;tagTimer=setTimeout(()=>$('nameTag').hidden=true,5050)}
}
// Only on an explicit opt-in and only during visible, active playback.
// Permission and low-battery refusals never interfere with the voyage.
let screenHandle=null,acquiring=false,refused=false
function wantsDisplay(){
 return flight.prefs.awake&&flight.live&&!flight.lost&&!flight.paused&&!flight.sleeping&&!document.hidden
}
async function displayPower(){
 if(!navigator.wakeLock?.request)return
 if(!wantsDisplay()){
   const handle=screenHandle;screenHandle=null
   if(handle)try{await handle.release()}catch{}
   return
 }
 if(acquiring||screenHandle||refused)return
 acquiring=true
 try{
   const handle=await navigator.wakeLock.request('screen')
   if(!wantsDisplay()){await handle.release();return}
   screenHandle=handle
   handle.addEventListener('release',()=>{if(handle===screenHandle)screenHandle=null},{once:true})
 }catch{
   if(wantsDisplay()){
     refused=true
     toast('This device can’t keep the screen awake. Check its sleep settings.',4700)
   }
 }finally{acquiring=false}
}
function selected(flag){
 infinite=flag
 q('director').setAttribute('aria-pressed',String(!flag))
 q('infinite').setAttribute('aria-pressed',String(flag))
 $('directorText').hidden=flag;$('seedPane').hidden=!flag
}
function renderState(){
 let f=flight,wait=f.mode==='opening'
 document.body.dataset.page=f.mode
 document.body.classList.remove('cinema')
 $('lobby').hidden=f.mode!=='lobby'&&!wait
 hud.hidden=!f.live;$('end').hidden=f.mode!=='end'
 $('starting').hidden=ready&&!wait
 $('starting').textContent=wait?'Preparing your route…':'Preparing the first view…'
 for(let x of ['begin','silent','director','infinite'])q(x).disabled=!ready||wait
 $('resume').hidden=!f.resumePoint||wait||!ready
 if(f.resumePoint){
   let p=f.resumePoint,r=new Journey(p.seed,!!p.infinite).get(p.idx)
   $('resume').textContent='Resume '+(p.infinite?'endless · '+(p.idx+1):'at '+clock(r.start+p.age))+'  ·  '+r.name
   icon($('resume'),'restore')
 }
 if(f.live){wake(3850);renderControls();setVisit()}else{linkTag(false);$('notice').hidden=true}
}
function setVisit(){
 const f=flight,r=f.row
 $('progress').textContent=f.journey.infinite?'Passage   /   '+(r.idx+1):String(r.id).padStart(2,'0')+'  /  60'
 $('place').textContent=r.name
 renderControls();redraw(performance.now(),true)
 if(f.prefs.names&&hud.classList.contains('away'))linkTag(true)
}
function renderControls(){
 const f=flight;if(!f)return
 for(let el of document.querySelectorAll('[data-do=fullscreen]')){
   const full=!!(document.fullscreenElement||document.webkitFullscreenElement)
   icon(el,full?'smaller':'fullscreen',full?'Leave fullscreen · F':'Fullscreen · F')
 }
 if(!f.live)return
 const play=f.paused
 icon(q('pause'),play?'play':'pause',play?'Play · Space':'Pause · Space')
 icon(q('sound'),f.prefs.mute?'mute':'speaker',f.prefs.mute?'Enable sound · M':'Mute · M')
 q('prev').disabled=!(f.destination?.idx??f.idx)
 q('next').disabled=!f.journey.infinite&&(f.destination?.idx??f.idx)>=59
 $('speed').textContent=f.speed+'×'
 const explore=f.explore
 icon($('explore'),explore?'play':'orbit',explore?'Rejoin voyage · E':'Explore · E')
 $('explore').setAttribute('aria-pressed',String(explore))
 $('explore').querySelector('span').textContent=explore?'Rejoin':'Explore'
}
function setSlider(input){
 let p=(input.value-input.min)/(input.max-input.min)
 input.style.setProperty('--progress',(100*p)+'%')
}
function redraw(now,force=false){
 const f=flight
 if(!f.live)return
 if(now>hideAt&&!hud.classList.contains('away')&&!panel.open&&(!usedKeyboard||!hud.contains(document.activeElement)))hide()
 if(!force&&(now-lastDisplay<108||hud.classList.contains('away')))return
 lastDisplay=now
 if(!choosing){
   seek.max=f.journey.infinite?f.row.duration:HOUR;seek.step='0.01'
   seek.value=f.journey.infinite?f.age:f.time;setSlider(seek)
   seek.setAttribute('aria-valuetext',clock(Number(seek.value))+' of '+clock(Number(seek.max)))
   seek.setAttribute('aria-label',f.journey.infinite?'Seek within this encounter':'Seek in the one-hour voyage')
   $('elapsed').textContent=clock(f.journey.infinite?f.age:f.time)
   $('total').textContent=f.journey.infinite?clock(f.row.duration):'60:00'
 }
}
function node(tag,text,cls,parent=body){
 let a=document.createElement(tag)
 if(text!==undefined)a.textContent=text
 if(cls)a.className=cls
 parent.append(a);return a
}
function choice(action,label,container=body,cls='text-link'){
 const b=node('button',label,cls,container)
 b.dataset.do=action;return b
}
const p=text=>node('p',text)
const heading=t=>node('h3',t)
function link(parent,href,title){
 let b=node('a',title,'',parent)
 b.href=href;b.rel='noopener';b.target='_blank';return b
}
function showPanel(title,key){
 if(!panel.open){
   keepPlaying=flight.live&&!flight.paused
   if(keepPlaying)flight.pause()
 }
 activePanel=key
 body.replaceChildren();$('panelTitle').textContent=title
 if(!panel.open)panel.showModal()
 panel.querySelector('.scroll').scrollTop=0
}
function closePanel(){
 if(!panel.open)return
 panel.close();activePanel=''
 if(keepPlaying&&flight.live&&flight.paused)flight.pause()
 keepPlaying=false
 wake(3200)
}
function settings(){
 showPanel('Settings','settings')
 const f=flight
 const field=(key,label,values)=>{
   const box=node('label',undefined,'entry')
   node('span',label,null,box)
   let input=node(values?'select':'input',undefined,null,box)
   input.id='pref-'+key
   if(values)for(let [id,name] of values){let opt=node('option',name,null,input);opt.value=id;opt.selected=f.prefs[key]===id}
   else{input.type='checkbox';input.checked=!!f.prefs[key]}
   input.addEventListener('change',()=>{
     f.prefs[key]=values?input.value:input.checked;f.apply()
     if(key==='awake'){refused=false;displayPower()}
     if(!f.prefs.names)linkTag(false)
   })
 }
 field('quality','Picture',[['auto','Auto · adaptive'],['low','Economy'],['full','Full HD'],['4k','Ultra · up to 4K']])
 field('gentle','Gentle motion')
 field('names','Show arrival names')
 field('compare','Earth scale model at the Sun')
 if(navigator.wakeLock?.request)field('awake','Keep screen awake during playback')
 heading('Sound')
 field('mix','Listening on',[['tv','TV / speakers'],['phones','Headphones'],['night','Night · quieter']])
 for(let [name,label] of [['volume','Master'],['music','Music'],['effects','Effects'],['bass','Bass']]){
   let box=node('label',undefined,'entry')
   node('span',label,null,box)
   let input=node('input',undefined,null,box),output=node('output',undefined,null,box)
   input.id='pref-'+name;input.type='range';input.min=0;input.max=100;input.step=1;input.value=Math.round(f.prefs[name]*100)
   const update=()=>{output.textContent=input.value+'%';setSlider(input);f.prefs[name]=input.value/100;f.apply()}
   input.addEventListener('input',update);setSlider(input);output.textContent=input.value+'%'
 }
 if(f.live)choice('sound',f.prefs.mute?'Enable sound':'Mute sound')
 p('Start low and raise the volume slowly. Use Auto for a smoother ride. Ultra increases the drawing resolution on supported devices.')
 choice('help','Controls and accessibility')
}
function help(){
 showPanel('Travel controls','help')
 p('Drag to orbit your subject. Shift-drag or drag with two fingers to turn in place. Scroll or pinch to move closer. The route waits while you explore.')
 for(let [label,key] of [['Pause / play','Space'],['Explore / rejoin','E'],['Previous / next','←  ·  →'],['Replay a crossing','R'],['Look behind you','B'],['Orbit · hold Shift to look','J L · ↑ ↓'],['Approach / pull back','+  ·  −'],['Save this moment','K'],['Atlas & bookmarks','A'],['Encounter notes','I'],['Mute / enable sound','M'],['Change speed','[  ·  ]'],['Hide / show controls','H'],['Fullscreen','F'],['Settings','S'],['Close / exit','Esc']]){
   let box=node('div',undefined,'entry');node('span',label,null,box);node('kbd',key,null,box)
 }
 p('A single tap brings back the controls. The slider scrubs the full hour, or the current encounter on an endless journey. Pause freezes the world; Explore lets it move without leaving. Select Rejoin to return to the guided flight.')
 p('For less roll, softer light and slower peripheral motion, choose Gentle motion in Settings. Avoid fullscreen if motion makes you uncomfortable.')
 p('Bookmarks keep your viewing angle and zoom in Explore. Your route, preferences, bookmarks and a short curve traced during exploration stay in this browser. No sign-in, camera or microphone is used.')
 choice('settings','Open settings')
}
function credits(){
 showPanel('Credits','credits')
 heading('Beyond the Observable II')
 p('The Infinite Passage is an original work in Jez237’s Digital Consciousness series. A journey by Jez and Claw. Rendered as you travel, with no video playback.')
 heading('The sky and the planets')
 let a=p('Star field adapted from ')
 link(a,'https://svs.gsfc.nasa.gov/4851/','Deep Star Maps 2020')
 a.append(' — NASA / Goddard Space Flight Center Scientific Visualization Studio, using Gaia DR2 (ESA / Gaia / DPAC), Hipparcos and Tycho data. Combined, tone-mapped and compressed, with procedural populations added.')
 a=p('Earth surface, night lights, clouds, Jupiter and Saturn: ')
 link(a,'https://www.solarsystemscope.com/textures/','Solar System Scope');a.append(' · ');link(a,'https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')
 a.append('. Resampled, compressed, relit and animated here. Other bodies, landscapes and structures are original reconstructions or inventions.')
 a=p('Electric fields: ')
 link(a,'https://space.physics.uiowa.edu/plasma-wave/voyager/data/','Voyager 1 Plasma Wave Science')
 a.append(', NASA Planetary Data System / University of Iowa. W. S. Kurth, J. B. Faden, L. J. Granroth and C. W. Piker. Spectrum analyzer channels 11 and 8, 29 April 2013, 04:25–04:27 UTC. Time compressed and remapped to glass tones and light.')
 a=p('Microwave temperature variations: NASA / WMAP Science Team, ')
 link(a,'https://lambda.gsfc.nasa.gov/product/wmap/dr5/ilc_map_info.html','nine-year internal linear combination map')
 a.append(', via NASA’s Legacy Archive for Microwave Background Data Analysis (LAMBDA). Reprojected in Galactic coordinates, color-mapped and interpreted as music. We acknowledge the use of the Legacy Archive for Microwave Background Data Analysis (LAMBDA), part of the High Energy Astrophysics Science Archive Center (HEASARC). HEASARC/LAMBDA is a service of the Astrophysics Science Division at the NASA Goddard Space Flight Center.')
 heading('Listening to a vacuum')
 p('An original score arranged in the browser from thirteen individually synthesized instruments. Fifty-three original effects created for this voyage with ElevenLabs Sound Effects v3. Sounds suggest vibrations and translations of fields, not airborne sound in space.')
 heading('Reading the atlas')
 p('Colors, motion, distances and time are composed for the journey, not to a single scale. Locations inspired by science have notes on what is observed, reconstructed or imagined.')
 a=p('Astronomy references: ');link(a,'https://science.nasa.gov/solar-system/','NASA Solar System');a.append(' · ');link(a,'https://science.nasa.gov/universe/','NASA Universe');a.append(' · ');link(a,'https://www.esa.int/Science_Exploration/Space_Science/Planck','ESA Planck')
 a=p('Three-dimensional rendering with ');link(a,'https://threejs.org/','Three.js');a.append(' · ');link(a,'../the-birth-of-consciousness/vendor/LICENSE','MIT license')
 p('Typeset in Outfit and Playfair Display, distributed under the SIL Open Font License.')
 a=p('Travel back to ');link(a,'/demos/the-birth-of-consciousness/beyond','the original');a.append(' or ');link(a,'/demos/','all demos')
}
function info(){
 const f=flight,r=f.row
 showPanel(r.name,'info')
 node('div',r.category,'eyebrow')
 p(r.note)
 if(r.id===4){
   const label=node('label',undefined,'entry')
   node('span','Show the Earth scale model',null,label)
   const compare=node('input',undefined,null,label)
   compare.type='checkbox';compare.checked=f.prefs.compare
   compare.addEventListener('change',()=>{f.prefs.compare=compare.checked;f.apply()})
 }
 let left=clock(Math.max(0,r.duration-f.age))
 if(f.crossing)p('Traveling by '+crossings[r.lane].toLowerCase()+'.')
 p(clock(f.age)+' into this visit · '+left+' remaining.')
 if(f.journey.infinite){
   p('Journey seed: '+f.journey.seed)
   choice('copyseed','Copy this seed')
 }
 const actions=node('div',undefined,'end-actions')
 choice('bookmark','Bookmark',actions,'action');choice('atlas','Open atlas',actions,'quiet')
}
function atlasPanel(){
 const f=flight
 showPanel('Atlas','atlas')
 const j=f.journey,base=j.infinite?Math.floor(f.idx/60)*60:0
 if(j.infinite){
   let b=p('Seed: '+j.seed+'  ·  Cycle '+(base/60+1)+'. ')
   choice('copyseed','Copy seed',b)
 }
 if(f.marks.length){
   heading('Bookmarks')
   let saved=node('div',undefined,'saved')
   for(let [index,m] of f.marks.entries()){
     let r=new Journey(m.seed,!!m.infinite).get(m.idx)
     const div=node('div',undefined,'archive',saved)
     let b=choice('returnmark','',div,'visit')
     node('small',m.infinite?'∞':'I',null,b);node('span',r.name,null,b);node('time',clock(m.age),null,b)
     b.dataset.value=index;b.title=(m.infinite?m.seed:'Director’s Voyage')+(m.view?' · Saved viewpoint':'')
     if(m.view)b.querySelector('small').textContent='◎'
     let clear=choice('remove','',div,'tool');clear.dataset.value=m.stamp;icon(clear,'trash','Remove bookmark for '+r.name)
   }
 }
 heading(f.known.size+' / 60 discovered')
 const a=p('Unvisited destinations stay hidden. ')
 choice('spoilers',spoilers?'Hide undiscovered names':'Reveal all destinations',a)
 let list
 for(let i=0;i<60;i++){
   let r=j.get(base+i),known=f.known.has(r.id)||spoilers
   if(i%12===0){
     heading(j.infinite?'Passages '+(base+i+1)+' – '+(base+i+12):(known?acts[r.act]:'Movement '+(r.act+1)))
     list=node('div',undefined,'atlas-list')
   }
   const el=choice('jump','',list,'visit')
   el.disabled=!known;el.dataset.value=r.idx
   if(r.idx===f.idx)el.setAttribute('aria-current','true')
   node('small',String(base+i+1).padStart(2,'0'),null,el)
   node('span',known?r.name:'Undiscovered',null,el)
   node('time',clock(j.infinite?r.duration:r.start),null,el)
 }
}
function exit(){
 showPanel('Leave the voyage?','exit')
 p(flight.saved!==false?'Your place has been saved on this device. You can resume from the title screen.':'Local storage is unavailable. Leaving will lose your place.')
 const a=node('div',undefined,'end-actions')
 choice('close','Keep traveling',a,'action');choice('home','Exit to title',a,'quiet')
}
function full(){
 const el=document.documentElement
 if(document.fullscreenElement||document.webkitFullscreenElement)return (document.exitFullscreen||document.webkitExitFullscreen)?.call(document)
 const start=el.requestFullscreen||el.webkitRequestFullscreen
 if(!start){toast('Fullscreen isn’t available here. Try landscape mode.');return}
 return start.call(el)
}
function copyseed(){
 const s=flight.live?flight.journey.seed:$('seed').value
 if(!flight.live)flight.archiveSeed(s)
 if(navigator.clipboard?.writeText)return navigator.clipboard.writeText(s).then(()=>{
    if(panel.open){let b=body.querySelector('[data-do=copyseed]');if(b)b.textContent='Seed copied'}
    else toast('Seed copied')
 }).catch(()=>toast('Journey seed: '+s,7900))
 toast('Journey seed: '+s,7900)
}
async function act(key,value){
 const f=flight
 if(key==='reload'){location.reload();return}
 if(!f)return
 if(f.live)wake()
 switch(key){
 case 'director':selected(false);break
 case 'infinite':selected(true);break
 case 'shuffle':$('seed').value=newSeed();f.archiveSeed($('seed').value);break
 case 'copyseed':await copyseed();break
 case 'begin':case 'silent':
   if(!ready||f.mode!=='lobby')return
   await f.start({infinite,seed:$('seed').value,sound:key==='begin'});break
 case 'resume':await f.start({position:f.resumePoint,sound:!f.prefs.mute});break
 case 'continue':await f.start({infinite:true,seed:newSeed(),sound:!f.prefs.mute});break
 case 'home':keepPlaying=false;closePanel();await f.home();$('seed').value=f.seed;break
 case 'help':help();break
 case 'info':if(f.live)info();break
 case 'credits':credits();break
 case 'settings':settings();break
 case 'atlas':atlasPanel();break
 case 'spoilers':spoilers=!spoilers;atlasPanel();break
 case 'jump':closePanel();await f.goto(+value);break
 case 'returnmark':{
    let mark=f.marks[+value];keepPlaying=false;closePanel()
    if(mark)await f.start({position:mark,sound:!f.prefs.mute})
    break
 }
 case 'remove':f.removeMark(+value);atlasPanel();break
 case 'close':closePanel();break
 case 'exit':exit();break
 case 'next':await f.skip(1);break
 case 'prev':await f.skip(-1);break
 case 'pause':f.pause();break
 case 'replay':await f.replay();break
 case 'glance':f.glance();wake(4900);break
 case 'bookmark':{
   let ok=f.bookmark()
   if(panel.open)closePanel()
   toast(ok?'Moment saved in the atlas':'This browser can’t keep bookmarks permanently')
   break
 }
 case 'explore':
   f.detour()
   if(f.explore)toast('Drag to orbit · Pinch or scroll to approach')
   else wake(1700)
   break
 case 'sound':
    await f.sound(f.prefs.mute);if(activePanel==='settings')settings()
    break
 case 'fullscreen':try{await full()}catch{toast('Fullscreen is blocked in this browser.')};break
 case 'hide':hide();break
 case 'speed':case 'faster':case 'slower':{
   let i=rates.indexOf(f.speed)+(key==='slower'?-1:1)
   if(key==='speed'&&i===rates.length)i=0
   f.changeRate(rates[Math.max(0,Math.min(i,rates.length-1))]);break
 }
 }
}
const attempt=(key,value)=>act(key,value).catch(fatal)
document.addEventListener('click',e=>{
 let b=e.target.closest('button[data-do]')
 if(b&&!b.disabled){if(!usedKeyboard)b.blur();attempt(b.dataset.do,b.dataset.value)}
})
panel.addEventListener('cancel',e=>{e.preventDefault();closePanel()})
panel.addEventListener('click',e=>{if(e.target===panel)closePanel()})
$('seed').addEventListener('change',()=>flight?.archiveSeed($('seed').value))
document.addEventListener('fullscreenchange',renderControls)
document.addEventListener('webkitfullscreenchange',renderControls)
seek.addEventListener('input',()=>{
 choosing=true;setSlider(seek);wake()
 $('elapsed').textContent=clock(Number(seek.value))
})
seek.addEventListener('change',()=>{
 choosing=false
 let value=Number(seek.value)
 let r=flight.journey.infinite?flight.row:atlas.findLast(a=>a.start<=value)
 flight.goto(r.idx,Math.min(r.duration-.02,value-(flight.journey.infinite?0:r.start))).catch(fatal)
})
seek.addEventListener('blur',()=>choosing=false)
let touches=new Map(),trip=0,atPointer=0,hiddenBefore=false
function pair(){
 let [a,b]=[...touches.values()]
 return {x:(a.x+b.x)*.5,y:(a.y+b.y)*.5,d:Math.max(9,Math.hypot(a.x-b.x,a.y-b.y))}
}
document.addEventListener('pointerdown',()=>usedKeyboard=false,{passive:true})
let lastX=0,lastY=0
document.addEventListener('pointermove',e=>{
 if(!flight?.live||panel.open||e.pointerType==='touch'||touches.size)return
 if(Math.hypot(lastX-e.clientX,lastY-e.clientY)>3){
   usedKeyboard=false;wake();lastX=e.clientX;lastY=e.clientY
 }
},{passive:true})
canvas.addEventListener('pointerdown',e=>{
 if(!flight?.live||e.button!==0)return
 canvas.setPointerCapture(e.pointerId)
 if(!touches.size){trip=0;atPointer=performance.now();hiddenBefore=hud.classList.contains('away')}
 touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
 grabbing=true;wake(4800)
})
canvas.addEventListener('pointermove',e=>{
 let prev=touches.get(e.pointerId)
 if(!prev||!flight.live)return
 let m=touches.size===2?pair():null
 let x=e.clientX,y=e.clientY,a=x-prev.x,b=y-prev.y
 touches.set(e.pointerId,{x,y})
 trip+=Math.abs(a)+Math.abs(b)
 if(trip<4)return
 let scale=(flight.prefs.gentle?1.87:2.76)/Math.min(canvas.clientWidth,canvas.clientHeight)
 if(m){let n=pair();flight.move((n.x-m.x)*scale,(n.y-m.y)*scale,-Math.log(n.d/m.d)*1.48,true)}
 else flight.move(a*scale,b*scale,0,e.shiftKey)
 wake()
})
function release(e){
 if(!touches.has(e.pointerId))return
 touches.delete(e.pointerId)
 if(touches.size)return
 grabbing=false
 if(e.type==='pointerup'&&trip<4&&performance.now()-atPointer<550&&!hiddenBefore)hide()
 else wake()
}
for(let type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,release)
canvas.addEventListener('wheel',e=>{
 if(!flight?.live||panel.open)return
 e.preventDefault()
 let change=e.deltaY*(e.deltaMode?.087:.0014)
 flight.move(0,0,Math.max(-.36,Math.min(.36,change)));wake(3900)
},{passive:false})
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||!flight)return
 usedKeyboard=true
 let code=e.key.toLowerCase()
 if(panel.open)return
 if(code==='tab'){wake(10000);return}
 if(e.target.matches?.('input,select,textarea')&&code!=='escape')return
 if(e.target.closest?.('button,a')&&[' ','enter'].includes(code))return
 if(code==='f'){e.preventDefault();attempt('fullscreen');return}
 if(!flight.live){if(code==='?')attempt('help');return}
 const map={' ':'pause',arrowright:'next',arrowleft:'prev',r:'replay',m:'sound',b:'glance',k:'bookmark',h:'hide',a:'atlas',e:'explore',s:'settings',i:'info','?':'help','/':'help',escape:'exit','[':'slower',']':'faster'}
 if(code==='h'&&hud.classList.contains('away')){wake();return}
 if(map[code]){e.preventDefault();if(!e.repeat)attempt(map[code]);return}
 let step=e.repeat?.084:.136
 const move={j:[-step,0],l:[step,0],u:[0,step],o:[0,-step],arrowup:[0,step],arrowdown:[0,-step],'+':[0,0,-step],'=':[0,0,-step],'-':[0,0,step]}
 if(move[code]){e.preventDefault();wake();let [x,y,z]=move[code];flight.move(x,y,z||0,e.shiftKey)}
})
async function init(){
 try{
   const f=flight=new Voyage(canvas)
   $('seed').value=f.seed
   for(let e of ['controls','state','visibility','disconnected','restored','finish','failure'])f.addEventListener(e,displayPower)
   for(let e of ['controls','state','visit','ready'])f.addEventListener(e,()=>{
      if(e==='controls')renderControls()
      if(e==='state')renderState()
      if(e==='visit')setVisit()
      if(e==='ready'){ready=true;renderState()}
   })
   f.addEventListener('failure',()=>showError('The voyage was interrupted','Reload this page. If possible, your last position will be available on the title screen.'))
   f.addEventListener('unavailable',()=>toast('Audio is unavailable. Continuing silently.'))
   f.addEventListener('restoredview',()=>toast('View restored · Select Rejoin to continue the flight',5200))
   f.addEventListener('mapdetail',()=>toast('Using lower-resolution sky data for this connection.',4000))
   f.addEventListener('missingaudio',()=>toast('Some audio couldn’t load. The flight will continue.',4200))
   f.addEventListener('buffer',()=>toast('The next view is still arriving…'))
   f.addEventListener('disconnected',()=>showError('Graphics paused','Waiting for the graphics connection to recover. If it does not come back, reload the page.'))
   f.addEventListener('restored',()=>{$('fallback').hidden=true;wake()})
   f.updated=redraw
   await f.mount()
 }catch(e){fatal(e)}
}
init()
