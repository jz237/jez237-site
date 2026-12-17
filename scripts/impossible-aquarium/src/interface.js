import {params,clamp} from './base.js';
import {chapters,end,clockText,cuts} from './film.js';
import {timeText} from './sky.js';
import {notes} from './notes.js';
import {wallChart} from './chart.js';
import {paint} from './icons.js';

export const $=id=>document.getElementById(id);
export function wire(app){
 const {w,nav,sound}=app,body=document.body;
 const levels=sound.levels;
 let lightAt=-1,open=null,toastTimer,woke=performance.now(),wakeFrame=0,panelKey='',seekPlaying=false,prev=-1,active='';
 const set=(id,state)=>$(id).setAttribute('aria-pressed',String(state));
 const onclick=(id,f)=>$(id).addEventListener('click',f);
 const icons=()=>document.querySelectorAll('[data-icon]').forEach(n=>paint(n,n.dataset.icon));
 icons();
 function label(id,text,title){$(id).setAttribute('aria-label',text);$(id).title=title||text}
 function wake(){woke=performance.now();wakeFrame=w.frames;body.classList.remove('idle')}
 function close(){
   if(open){$(open).hidden=true;$(panelKey).setAttribute('aria-expanded','false');open=null;panelKey=''}
 }
 function panel(id,btn){
   const was=open===id;close();wake();if(was)return;
   $('toast').classList.remove('visible');open=id;panelKey=btn;$(id).hidden=false;$(btn).setAttribute('aria-expanded','true');
   if(id==='settings'){showLight()}
   if($(btn).matches(':focus-visible'))$(id).querySelector('button,input')?.focus({preventScroll:true})
 }
 function toast(msg,ms=2600){
   const el=$('toast');
   if(body.classList.contains('clean')||open&&innerWidth<870)return;
   el.textContent=msg;el.classList.add('visible');
   clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),ms);
 }
 Object.assign(app,{wake,close,toast});
 function clean(on=!body.classList.contains('clean')){
   close();wake();body.classList.toggle('clean',on);if(on)$('sea').focus();
 }
 function mute(){
   levels.muted=!levels.muted;set('sound',levels.muted);if(!levels.muted)sound.start();
   paint($('sound'),levels.muted?'muted':'volume');
   label('sound',levels.muted?'Enable sound':'Mute sound',levels.muted?'Enable sound · M':'Mute · M');
   sound.step(app.t,6+w.gap(app.pose.pos),app.mode!=='play',true);
 }
 async function full(){
   try{
     if(document.fullscreenElement)await document.exitFullscreen();
     else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();
     else if(document.documentElement.webkitRequestFullscreen)document.documentElement.webkitRequestFullscreen();
     else toast('Use your browser’s fullscreen control');
   }catch{toast('Fullscreen is unavailable in this window')}
 }
 function save(){
   w.render();
   $('sea').toBlob(b=>{
     if(!b)return;
     const url=URL.createObjectURL(b),link=document.createElement('a');
     link.href=url;link.download='Impossible-Aquarium-'+clockText(app.t).replace(':','-')+'.png';link.click();
     setTimeout(()=>URL.revokeObjectURL(url),5000);
   });
 }
 function fill(el){el.style.setProperty('--pc',100*el.value/el.max+'%')}
 function showLight(){
   const value=Math.round(100*(app.manual??w.U.day.value));
   $('day').value=value;fill($('day'));
   $('day').setAttribute('aria-valuetext',value===0?'Night':value===100?'Full daylight':value+'% daylight');
   const {mode,minutes}=app.sky;
   set('sun',mode==='film');set('sync',mode==='local');set('setHour',mode==='set');
   $('hour').textContent=mode==='manual'?'Manual':mode==='film'?'':timeText(minutes);
   $('hourRow').hidden=mode!=='set';
   if(mode==='set'){$('watchDial').value=Math.floor(minutes);$('watchDial').setAttribute('aria-valuetext',timeText(minutes))}
 }
 function slider(id,fn){
   const el=$(id);fill(el);el.addEventListener('input',()=>{fill(el);fn(+el.value)});
 }
 function chapterAt(t){let x=0;for(let i=1;i<chapters.length;i++)if(t>=chapters[i][0])x=i;return x}
 function chapter(skip){let i=chapterAt(app.t);if(skip<0&&app.t>chapters[i][0]+3)skip=0;app.jump(chapters[clamp(i+skip,0,chapters.length-1)][0])}
 function togglePlay(){close();app.draw=false;app.toggle()}
 function brush(){
   close();app.free();sound.start();app.draw=!app.draw;set('brush',app.draw);
   if(app.draw){nav.take(app.pose);toast(app.w.U.day.value>.43?'Draw waves  ·  Darken the reef for light trails':'Draw light  ·  Camera locked')}
   else toast('Free camera');
 }
 const toggleDrift=()=>{close();app.mode==='drift'?app.free():app.drift()};
 const explore=()=>{close();app.free();sound.start();toast('Drag to look around  ·  Tap a fish to follow')};
 $('length').textContent=clockText(end);$('seek').max=end;document.querySelector('.total').textContent=clockText(end);
 $('chapters').classList.toggle('feature-film',end>600);
 for(const choice of $('lengths').children){
   if(+choice.dataset.min===end/60){
     choice.setAttribute('aria-current','true');choice.removeAttribute('href');
   }else{
     choice.setAttribute('title','Open the '+choice.dataset.min+' minute edition from the start');
   }
 }
 for(let [t,name] of chapters){
   let b=document.createElement('button');
   b.innerHTML='<small>'+clockText(t)+'</small><span>'+name+'</span>';
   b.addEventListener('click',()=>{close();app.jump(t)});
   $('chapterList').appendChild(b);
   if(t>0){let tick=document.createElement('b');tick.style.left=t/end*100+'%';$('ticks').appendChild(tick)}
 }
 document.querySelectorAll('[data-close]').forEach(el=>el.addEventListener('click',close));
 onclick('home',()=>{close();app.cover()});onclick('watch',togglePlay);onclick('play',togglePlay);
 onclick('glide',toggleDrift);onclick('enter',explore);onclick('brush',brush);onclick('mode',explore);onclick('auto',toggleDrift);onclick('macro',()=>{close();nav.toggleMacro()});
 onclick('config',()=>panel('settings','config'));onclick('help',()=>panel('guide','help'));
 onclick('sound',mute);onclick('fill',full);onclick('clean',()=>clean());onclick('save',save);
 const openNotes=()=>{
   if(body.classList.contains('clean'))clean(false);
   panel('observations','notes');
   if(open==='observations')$('observations').scrollTop=0;
 };
 const chart=wallChart(app);
 notes(app,$('pages'));
 for(const id of ['notes','guideNotes','chapterNotes'])onclick(id,openNotes);
 for(const id of ['endless','notesEndless'])onclick(id,()=>app.visit('endless'));
 for(const id of ['tiny','notesTiny'])onclick(id,()=>app.visit('tiny'));
 for(const id of ['night','saver'])onclick(id,()=>app.visit(id));
 onclick('outing',()=>{app.study?.next?.();$('sea').focus({preventScroll:true})});
 onclick('acts',()=>panel('chapters','acts'));
 onclick('sun',()=>{app.sky.use('film');showLight();toast('Following the film’s daylight')});
 onclick('sync',()=>{app.sky.use('local');showLight()});
 onclick('setHour',()=>{app.sky.use('set',Math.floor(app.sky.minutes));showLight()});
 slider('watchDial',x=>{app.sky.use('set',x);showLight()});
 $('reduce').checked=app.reduced;
 $('reduce').addEventListener('change',e=>{app.changeMotion(e.target.checked)});
 $('quality').addEventListener('change',e=>app.quality(e.target.value));
 slider('score',x=>{levels.score=x*.01;sound.start()});
 slider('ambient',x=>{levels.ambience=x*.01;sound.start()});
 slider('day',x=>{app.sky.use('manual');app.manual=x/100;showLight()});
 slider('seek',x=>{app.scrub(x)});
 $('seek').addEventListener('change',()=>{if(seekPlaying)app.toggle();seekPlaying=false});
 $('seek').addEventListener('pointerdown',()=>{seekPlaying=app.mode==='play'});
 document.addEventListener('fullscreenchange',()=>{
   paint($('fill'),document.fullscreenElement?'small':'full');
   label('fill',document.fullscreenElement?'Exit fullscreen':'Enter fullscreen','Fullscreen · F');
 });
 window.addEventListener('pointermove',wake,{passive:true});
 window.addEventListener('pointerdown',ev=>{
   wake();
   if(ev.target.closest('button'))ev.target.closest('button').blur();
 },true);
 window.addEventListener('pointerup',ev=>{
   if(!app.photo?.active&&body.classList.contains('clean')&&ev.pointerType==='touch'&&ev.isPrimary)clean(false);
 });
 window.addEventListener('focusin',wake);
 window.addEventListener('keydown',ev=>{
   if(app.photo?.active){app.photo.key(ev);return}
   if(ev.metaKey||ev.ctrlKey||ev.altKey)return;
   wake();
   if(!open&&!body.classList.contains('clean')&&chart.key(ev))return;
   if(ev.key==='Escape'){if(!open&&(app.guide?.locked||app.guide?.asked))app.guide.release();const trigger=panelKey;clean(false);close();$(trigger||'sea').focus({preventScroll:true});return}
   if(ev.target.closest('select,input')&&(ev.key.startsWith('Arrow')||ev.key===' '))return;
   if(ev.target.closest('button,a')&&(ev.key===' '||ev.key==='Enter')&&ev.target.matches(':focus-visible'))return;
   let handled=true;
   if(ev.shiftKey&&ev.code==='KeyS'){if(!ev.repeat)save();ev.preventDefault();return}
   if(nav.keydown(ev)){ev.preventDefault();return}
   if(ev.repeat)return;
   switch(ev.key.toLowerCase()){
    case ' ':togglePlay();break;
    case 'j':app.visit('endless');break;
    case 'k':app.visit('tiny');break;
    case 'u':app.visit('night');break;
    case 'y':app.visit('saver');break;
    case 'v':explore();break;
    case 'p':app.photo.open();break;
    case 'r':toggleDrift();break;
    case 'f':full();break;
    case 'x':nav.toggleMacro();break;
    case 'b':brush();break;
    case 'm':mute();break;
    case 'h':clean();break;
    case '?':panel('guide','help');break;
    case 'l':panel('settings','config');break;
    case 'g':if(app.guide.locked||app.guide.asked)app.guide.release();else if(!app.guide.confirm())app.visit('guide');break;
    case 'n':openNotes();break;
    case 'c':panel('chapters','acts');break;
    case '[':chapter(-1);break;
    case ']':chapter(1);break;
    case ',':case '.':{
      if(app.study?.next&&ev.key==='.'){app.study.next();break}
      const prev=ev.key===',';
      let k=prev?[...cuts].reverse().find(v=>v<app.t-.86):cuts.find(v=>v>app.t+.23);
      app.jump(k??0);break
    }
    case '`':case '~':$('diagnostics').hidden=!$('diagnostics').hidden;break;
    default:if(/^[1-9]$/.test(ev.key)&&chapters[Number(ev.key)-1])app.jump(chapters[Number(ev.key)-1][0]);else handled=false;
   }
   if(handled)ev.preventDefault();
 });
 function update(now,force=false){
   chart.step();
   const k=app.mode;
   const outing=app.study?.title||'';
   if($('outingName').textContent!==outing){
     $('outingName').textContent=outing;$('outing').hidden=!outing;force=true;
   }
   if(body.dataset.mode!==k){body.dataset.mode=k;force=true;wake()}
   if(!open&&k!=='cover'&&now-woke>3380&&w.frames-wakeFrame>=16&&!body.classList.contains('idle')&&!document.querySelector('button:focus-visible, input:focus-visible'))body.classList.add('idle');
   if(open==='settings'&&now-lightAt>163){showLight();lightAt=now}
   if(body.dataset.mode==='cover'&&!force)return;
   if(!force&&Math.abs(prev-app.t)<.137&&active===k+nav.macro+app.draw)return;
   active=k+nav.macro+app.draw;prev=app.t;
   const on=k==='play';
   paint($('play'),on?'pause':'play');
   const text=on?'Pause film':app.t>=end?'Replay film':app.t<=0?'Play film':'Resume film';
   label('play',text,text+' · Space');
   set('mode',k==='free');set('brush',!!app.draw);set('macro',nav.macro);set('auto',k==='drift');
   $('seek').value=app.t;fill($('seek'));$('position').textContent=clockText(app.t);
   const idx=chapterAt(app.t);
   $('chapter').textContent=app.study?.label||chapters[idx][1];
   $('seek').setAttribute('aria-valuetext',clockText(app.t)+' · '+chapters[idx][1]);
   Array.from($('chapterList').children).forEach((el,i)=>el.setAttribute('aria-current',String(i===idx)));

 }
 return {update,clean,save,toast,chart,get panel(){return open}};
}
