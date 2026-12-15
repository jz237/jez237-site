(() => {
'use strict';
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const {Receiver,ts,mm,side,clamp,wrap}=window.Rack237;
const $room=$('#stage'),$scene=$('#scene'),$remote=$('#remote'),$toast=$('#toast'),$tip=$('#tooltip'),$sheet=$('#sheet');
const sound=window.Sound237, picture=window.Picture237, placements=window.Plates237;
const prefersReduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const stills=Object.create(null), waiting=new Map(), loaded=[];
function loadStill(k){
 if(!Object.hasOwn(placements,k)||stills[k])return;
 if(waiting.has(k))return waiting.get(k);
 const img=new Image();img.decoding='async';img.src=placements[k];
 const done=img.decode().then(()=>{stills[k]=img;waiting.delete(k)}).catch(()=>setTimeout(()=>waiting.delete(k),12000));
 waiting.set(k,done);return done
}
const images=new Proxy(stills,{get:(target,k)=>{if(!target[k])loadStill(k);return target[k]}});
const cinema=window.projector237(images);
for(const k of ['alder','bridge','table'])loaded.push(loadStill(k));
const icons={
 speaker:'M2 9h4l6-5v16l-6-5H2z M16 8q4 4 0 8M19 5q7 7 0 14',
 muted:'M2 9h4l6-5v16l-6-5H2z M16 9l6 6m0-6-6 6',
 guide:'M2 5h20v14H2z M2 10h20 M2 14.5h20 M8 5v14 M15 10v9',
 book:'M5 3h15v18H5z M3 7h4M3 12h4M3 17h4 M10 3v18 M13 8h4',
 tape:'M2 5h20v14H2z M5 19l2-4h10l2 4 M9 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M19 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M9 10h6',
 remote:'M7 4q0-2 2-2h6q2 0 2 2v16q0 2-2 2H9q-2 0-2-2z M10 6h4 M10 10h.4m3.2 0h.4 M10 14h.4m3.2 0h.4 M10 18h4',
 zoom:'M17 17l5 5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M6.5 10h7 M10 6.5v7',
 full:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4.5 2.6Q12 12.5 12 14 M12 17h.01'
};
const svg=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
$$('[data-icon]').forEach(el=>el.innerHTML=svg(el.dataset.icon));
const frame=document.createElement('canvas');frame.width=960;frame.height=720;
const pen=frame.getContext('2d',{alpha:false,willReadFrequently:false});
const sample=document.createElement('canvas');sample.width=sample.height=1;
const meter=sample.getContext('2d',{willReadFrequently:true});
const display=document.createElement('canvas');display.width=960;display.height=720;
const overlay=display.getContext('2d');
const tube=window.createTube237($('#glass'),frame,display);
const game=new Receiver(event), body=document.body;
const opening=game.frame();
loaded.push(loadStill(opening.cue.shot),cinema.warm(opening));
let litColor=null,pressed='',keyUp,choiceStart=0;
const g=()=>game.s;
const printer=window.Printer237(game,frame,display);
const panels=window.panels237({game,$,$$,svg,trigger,toast,images,printer});
let active=false,ready=false,shoot=0,prev=performance.now(),lastPaint=-1,stored=0,lastUI=0, zoom=false,remotePref=null,
  toastTimer,ledTimer,animTime=0,scale=1,power=1,mx=0,my=0,volState='',lastTitle='';
body.classList.add('loading');
function toast(m,dt=2600){
 if($sheet.open&&!game.done)return;
 $toast.textContent=m;$toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$toast.classList.remove('show'),dt)
}
function event(k,v){
 if(k==='fx'){
   if(v==='play'){clearTimeout(toastTimer);$toast.classList.remove('show')}
   if(active)sound.fx(v)
 }
 else if(k==='toast')toast(v)
 else if(k==='note'){$('#dot').classList.add('lit');if(active&&game.power){sound.fx('pencil');if(!$toast.classList.contains('show'))toast('New observation  ·  Notebook',1750)}}
 else if(k==='library')panels.open('tapes')
 else if(k==='choice'){choiceStart=performance.now();panels.open('choice')}
 else if(k==='done')panels.open('done')
}
function layout(){
 const w=$room.clientWidth,h=$room.clientHeight;
 const narrow=w/h<1.39, small=w<820||h<532;
 const useRemote=remotePref===null?!zoom&&!narrow&&!small:remotePref;
 const portrait=w/h<1.03;
 body.classList.toggle('portable',portrait);
 let left,top;
 if(portrait){
   const rs=Math.min((w-24)/396,(h*.453)/346,1.42);
   const topSpace=h-rs*346-94-(game.pb?50:0);
   scale=Math.min(w/(zoom?663:987),topSpace/(zoom?513:850));
   left=w/2-scale*(zoom?640:720);top=topSpace/2-scale*(zoom?343:426);
   $room.style.setProperty('--split',(topSpace+14)+'px');
   $room.style.setProperty('--bank',rs);
   $room.style.setProperty('--lower',(h-rs*173-18)+'px');
 }else if(zoom){
    const rw=useRemote&&w/h>=1.55?w*.80:w;
    scale=Math.min(rw/660,h/510);left=(rw-1280*scale)/2;top=(h-684*scale)/2
 }else{
    const usable=h-(game.pb&&h<610?(w<=680?37:25):0);
    scale=Math.min(usable/851,w/(useRemote&&!narrow?1544:1040));
    const cx=useRemote&&!narrow?841:720;
    left=w/2-cx*scale;top=(usable-854*scale)/2;
    if(w<680&&w/h<1)top=h*.08;
 }
 // Keep the lamp and window on the same photographic plane as the set.
 // Only panoramic and very tall views need to fall off into the surround.
 const wide=1672*scale<w+2,tall=!portrait&&941*scale<h+2;
 if(!wide)left=clamp(left,w+1-1672*scale,-1);
 if(!portrait&&!tall)top=clamp(top,h+1-941*scale,-1);
 $scene.classList.toggle('wideFrame',wide);
 if(wide)$room.style.setProperty('--lamp',Math.round(left+50*scale+36)+'px');
 $scene.classList.toggle('tallFrame',tall||portrait&&top>0);
 $scene.style.transform='translate('+Math.round(left)+'px,'+Math.round(top)+'px) scale('+scale+')';
 const rs=Math.min(1.44,(h*(narrow||small?.91:.84))/$remote.offsetHeight,(w-38)/260);
 const roomRight=left+1195*scale,rx=zoom?w-151*rs:Math.min(w-153*rs,Math.max(w*.77,roomRight+(Math.min(w,left+1672*scale)-roomRight)*.49));
 $remote.style.left=(narrow||small?Math.max(w/2,w-155*rs):rx)+'px';
 $remote.style.top=h*.52+'px';$remote.style.setProperty('--rs',rs);
 const show=portrait?remotePref!==false:useRemote;
 $remote.classList.toggle('away',!show);$remote.inert=!show;
 $('[data-do=remote]').setAttribute('aria-pressed',String(show));
 $('#back').hidden=!zoom;
 body.classList.toggle('zoom',zoom);
 for(const key of $$('#controlPanel button:not(#screen)')){
    key.tabIndex=zoom?-1:0;
    if(zoom&&key===document.activeElement)key.blur()
 }
 $('#screen').setAttribute('aria-label',zoom?'Return to room':'Watch close up');
 $('#screen').dataset.tip=zoom?'Return to room  ·  Z':'Watch close up  ·  Z';
 tube.resize(zoom,scale)
}
layout();addEventListener('resize',layout);
function begin(){
 if(!active){
   active=true;prev=performance.now();$('#startSound').hidden=true;
   sound.update({muted:g().muted,volume:g().volume,power:game.power,paused:true});
   sound.start()
 }
}
let voice=new Audio();voice.preload='auto';
let nextVoice=new Audio(),queued='';
window.prepareVoice237=key=>{
 if(!active||!window.Voice237[key]||key===queued||key===playing||g().muted||!g().volume)return;
 queued=key;nextVoice.preload='auto';nextVoice.src='assets/voices/'+key+'.mp3'
};
let playing='',lastRetry=0;
function talk(a,audible,info,vol){
 if(!info||a.age>=info[0]||!audible||a.age<0){
   if(!voice.paused)voice.pause();
   return
 }
 if(playing!==a.stamp){
   playing=a.stamp;voice.pause();
   if(queued===playing&&!nextVoice.error){[voice,nextVoice]=[nextVoice,voice];queued=''}
   else voice.src='assets/voices/'+playing+'.mp3';
   lastRetry=0;
   voice.currentTime=Math.max(0,a.age)
 }
 voice.volume=clamp(vol,0,1);
 if(voice.readyState>=1&&Math.abs(voice.currentTime-a.age)>.22)voice.currentTime=a.age;
 if(voice.paused&&performance.now()-lastRetry>280&&a.age<info[0]-.08){
    lastRetry=performance.now();voice.play().catch(()=>{})
 }
}
function osd(str,x,y,align='left',color='#cbffad',size=44,back=false){
 const pen=overlay;
 pen.save();pen.textAlign=align;pen.textBaseline='middle';pen.font='700 '+size+'px "Consolas",monospace';
 if(back){
   const w=pen.measureText(str).width+32;
   pen.fillStyle='#060b0ad9';pen.fillRect(Math.floor(x-(align==='center'?w/2:align==='right'?w-16:16)),y-size*.72,Math.ceil(w),size*1.38);
 }
 pen.shadowColor='#000';pen.shadowBlur=3;pen.shadowOffsetX=3;pen.shadowOffsetY=3;pen.fillStyle=color;
 pen.fillText(str,x,y,830);pen.restore()
}
const chunks=new Map();
function captions(a,info){
 const text=a.cue.line;
 if(!text||a.gain<.6)return;
 const duration=info?info[0]:Math.min(12,Math.max(4,text.length/15));
 if(a.age>duration+.7)return;
 let pieces=chunks.get(a.stamp);
 if(!pieces){
   const words=text.split(/\s+/);
   const start=i=>info?.[2]?.[i]??duration*i/words.length;
   // Keep the starts tied to the spoken words, and never cross a long pause.
   pieces=[];
   let first=0;
   const honor=s=>/^(Mr|Mrs|Ms|Dr|Prof|St)\.$/i.test(s);
   const penalty=i=>honor(words[i-1])?100:/^(a|an|the|my|your|our|their|of|for|at|to|on|in|with|and|or|cable|Mr|Mrs)$/i.test(words[i-1])?14:/[,;:.!?]$/.test(words[i-1])?-8:0;
   const cols=39;
   function commit(end){
     if(end<=first)return;
     const choices=[];choices[end]={cost:0};
     for(let i=end-1;i>=first;i--){
       for(let j=i+1;j<=end;j++){
         const line=words.slice(i,j).join(' ');
         if(line.length>2*cols+1&&j>i+1)break;
         let rows=[line],rag=0;
         if(line.length>cols&&j>i+1){
           rag=Infinity;
           for(let k=i+1;k<j;k++){
             const a=words.slice(i,k).join(' '),b=words.slice(k,j).join(' ');
             if(a.length>cols||b.length>cols)continue;
             const cost=Math.abs(a.length-b.length)+penalty(k);
             if(cost<rag){rag=cost;rows=[a,b]}
           }
           if(!Number.isFinite(rag))break
         }
         const cost=500+choices[j].cost+rag+(j<end?penalty(j)*2:0)+(j-i<3?120:0)+Math.pow(53-line.length,2)/75;
         if(!choices[i]||cost<choices[i].cost)choices[i]={j,rows,cost}
       }
     }
     while(first<end){
       const take=choices[first];
       pieces.push({at:start(first),rows:take.rows.map(s=>({s}))});first=take.j
     }
   }
   for(let i=1;i<words.length;i++){
     const last=words[i-1],gap=start(i)-start(i-1);
     if(/\.\.\.$/.test(last)||gap>1.38||
        (!honor(last)&&/[.?!][”’"]?$/.test(last)&&start(i)-start(first)>1.32&&words.length-i>1))commit(i);
   }
   commit(words.length);
   chunks.set(a.stamp,pieces)
 }
 const part=pieces.findLast(p=>p.at<=a.age+.18)||pieces[0];
 if(body.classList.contains('portable')&&active){
   const rail=$('#subtitles');rail.hidden=false;
   const line=part.rows.map(row=>row.s).join(' ');
   if(rail.textContent!==line)rail.textContent=line;
   return
 }
 const y=game.pb?.ch===24||a.receipt?550:653;
 part.rows.forEach((row,i)=>osd(row.s,480,y-(part.rows.length-1-i)*43,'center','#fffbe3',32,true))
}
function overlays(a,info){
 const pen=overlay;
 pen.clearRect(0,0,960,720);
 $('#subtitles').hidden=true;
 // Provide the glass-only controls and recorded markings as text too.
 // Announce tuner changes once. Leave ongoing dialogue available on demand.
 const readoutText=$('#readout');
 const stampVisible=(game.pb?.ch===24||a.receipt)&&a.gain>=.6;
 const setting='Channel '+a.ch+'. Fine tune '+(a.fine>0?'+':'')+(a.fine||0)+'.';
 const word=!game.power?'Television off':game.choice||a.ending?'':
   game.pb?'Playing tape '+side(g().loaded)+'. Channel '+a.ch+'.'+(stampVisible?' VITC 6 1 8.':''):
   game.ready&&game.displayTime>0&&game.display.includes('TRY AGAIN')?game.display:
   game.ready?setting+' Return code. '+game.digits.split('').join(' '):
   game.digits?'Channel entry. '+game.digits.split('').join(' '):setting;
 if(readoutText.textContent!==word)readoutText.textContent=word;
 if(!game.power)return;
 const s=g();
 const spoken=Rack237.dialogue(a),voiceInfo=window.Voice237[spoken.stamp];
 if(!active||s.cc||s.muted||s.volume===0||!voiceInfo){
   const mark=(!active||s.cc||s.muted||s.volume===0)&&sound.subtitle?.(a);
   if(mark&&(!voiceInfo||spoken.age>voiceInfo[0]+.7)){
     captions({...spoken,cue:{line:mark},age:0,stamp:'effect '+mark},[2])
   }else captions(spoken,voiceInfo)
 }
 if(stampVisible){
   osd('VITC   6   1   8',480,644,'center','#fff3be',39,true);
   pen.fillStyle='#fff7caaf';
   for(let i=0;i<94;i++)if(i*147%19<9)pen.fillRect(283+i*4,672,2,6)
 }
 if(a.connection){
   if(a.receipt)osd('OUTSIDE COPY   •   VHS '+a.receipt.side+'   '+ts(a.receipt.at),480,159,'center','#f3d999',31,true);
   return
 }
 if(s.finish){if(game.paused)osd('Ⅱ',94,96);return}
 const readout=[2,24].includes(a.ch)?146:89;
 if(game.displayTime>0&&!game.digits){
    osd(game.display,84,readout,'left',game.display.startsWith('●')?'#ff7660':'#beff91',40,true);
 }else if(game.pickup>0&&game.locked&&!game.digits){
   osd('RUTH BELL  •  ALDER EXCHANGE',480,88,'center','#ffe4a9',36,true)
 }else if(game.ready){
   osd('RETURN  '+game.digits.padEnd(3,'_').split('').join(' '),480,88,'center','#cfedb0',38,true);
 }else if(game.digits)osd('CH '+game.digits.padEnd(3,'_'),88,readout,'left','#bcff92',46,true);
 else if(game.paused)osd('Ⅱ  PAUSE',81,readout,'left','#dcffb7',36,true);
 else if(a.ch===237&&a.gain<.8)osd('237   FINE  '+(a.fine>=0?'+':'')+a.fine,480,110,'center','#f0ffc5',42,true);
 else if(a.cue.kind==='static')osd('CH '+a.ch,94,96,'left','#bfff98',48,true);
 else if(game.rec)osd('● '+String(game.rec.ch).padStart(2,'0'),86,readout,'left','#ff7660',31,true);
 if(game.pb&&game.displayTime<=0)osd(game.held?'Ⅱ  STILL':'▶  SP',96,readout,'left','#dcffbd',29,true)
}
function hardware(){
 const s=g(),t=game.tape;
 $('#dial i').style.transform='rotate('+((s.ch-2)*26.6%360)+'deg)';
 $('#fine i').style.transform='rotate('+(game.trim*14)+'deg)';
 body.classList.toggle('off',!game.power);
 body.classList.toggle('soft',s.soft);
 body.classList.toggle('recording',!!game.rec);
 body.classList.toggle('playing',!!game.pb);
 body.classList.toggle('held',game.held||game.paused);
 $('#slot').classList.toggle('open',!t);
 $('#slot span').textContent=t?'VHS    •    '+side(s.loaded)+'    /    '+t.name.toUpperCase():'';
 // Playback holds just inside the final frame. Both counters read the full
 // running time there, while the picture keeps its original time of day.
 const position=game.pb?mm(game.pos>=game.pb.seconds-.005?Math.ceil(game.pb.seconds):game.pos):'';
 $('#deckTime').textContent=game.rec?mm(game.rec.seconds):game.pb?position:ts(s.t).slice(0,5);
 $('#deckLabel').textContent=t?'SP '+side(s.loaded):'—';
 $('#deckSide').textContent=game.rec?'REC':game.pb?(game.held?'Ⅱ':'▶'):'PM';
 $('#deckLamp').textContent=game.rec?'●':s.timer?'TIMER':'';
 if($sheet.open)panels.checkClock?.();
 if($('#tapeBar').hidden===!!game.pb){
   $('#tapeBar').hidden=!game.pb;
   if($room.clientHeight<610||body.classList.contains('portable'))layout()
 }
 if(game.pb){
    $('#cassName').textContent='VHS '+side(s.loaded);
    $('#seek').value=Math.round(1000*game.pos/game.pb.seconds)||0;
    $('#seekTime').textContent=position+' / '+mm(Math.ceil(game.pb.seconds))
 }
 $('#ccKey').setAttribute('aria-pressed',String(s.cc));
 const m=s.muted||s.volume===0;
 $('#muteKey').setAttribute('aria-pressed',String(m));
 const v=m?'muted':'speaker';
 if(volState!==v){
   volState=v;$('#volume .ico').innerHTML=svg(v);$('#volume').setAttribute('aria-label',m?'Unmute sound':'Mute sound');
   $('#volume').dataset.tip=m?'Unmute  ·  M':'Mute  ·  M'
 }
 $('#dot').classList.toggle('lit',game.unread)
}
function loop(now){
 const dt=clamp((now-prev)/1000,0,5);prev=now;
 if(!document.hidden&&active&&ready)game.tick(dt);
 const a=game.frame(),s=g();
 const held=!active||game.paused||game.held||(game.choice&&!game.line)||game.line?.paused||game.done||document.hidden;
 const info=window.Voice237[a.stamp],spoken=Rack237.dialogue(a);
 const soundInfo=window.Voice237[spoken.stamp],speaking=!!soundInfo&&spoken.age<soundInfo[0];
 const unstable=clamp(game.snow/.24,0,1),gain=a.gain*(1-unstable);
 if(active&&!document.hidden&&!$sheet.open)game.survey(a,dt);
 if(active&&now-lastUI>40){
   const muted=s.muted||!s.volume;
   sound.update({ch:a.connection?237:a.ch,t:a.connection?.t??a.t,volume:s.volume,muted,power:game.power,paused:held,tape:!!(game.pb||a.receipt),signal:a.connection?1:gain,speaking,
      kind:a.connection?'connection':a.cue.kind,shot:a.connection?'private':a.cue.shot,voice:spoken.cue.voice??a.ch,ending:a.ending,endingTime:a.endingTime,insert:!!a.insert});
   if(game.choice&&!game.line){
     const stamp=Rack237.idOf(Intercepts237.hold,237);
     talk({stamp,age:(now-choiceStart)/1000},!muted&&!document.hidden,Voice237[stamp],s.volume)
   }else talk(spoken,game.power&&!held&&!muted&&gain>.38,soundInfo,s.volume*(a.connection?1:gain**1.2));
   if(game.line)panels.lineStatus();
   lastUI=now
 }
 if(now-stored>1700&&active){game.save();stored=now}
 if((now-lastPaint>1000/30-1||shoot>0)&&ready&&!document.hidden){
   const delta=Math.min(.12,(now-lastPaint)/1000);
   lastPaint=now;animTime+=delta;shoot=0;
   power=clamp(power+delta*(game.power?2.6:-4.4),0,1);
   if(game.power||power>0){
     const c=a.cue;
     if(!a.station){cinema.pause();pen.fillStyle='#1b1e21';pen.fillRect(0,0,960,720)}
     else {
       const source=cinema.frameIn(a,held||a.receipt?.held||!game.power,info);
       const cue=a.insert?{...c,at:a.insert.t}:a.ending?{...c,at:a.t-a.age}:c;
       if(a.calls)window.testJack237(pen,a);
       else picture.draw(pen,{...a,cue,images:source});
       cinema.frameOut()
     }
     const titleKey=game.power?(gain>=.6?[a.ch,c.at,spoken.stamp].join('/'):'noise'+a.ch):'off';
     if(lastTitle!==titleKey){
       lastTitle=titleKey;
       $('#ticker').textContent=!game.power?'Television off':a.station&&gain>=.6?
         [a.ch,a.station.name,c.title,spoken.cue.line].filter(Boolean).join('. ').replace(/([?!…])\. /g,'$1 '):'Channel '+a.ch+'. No signal.'
     }
     overlays(a,info)
     printer.update(a,gain);
   }
   if(power>0||game.power||!$('#glass').hidden||tube.type==='Three.js'){
     tube.draw({gain,beam:Math.min(1.15,1.17*power**2.8+.003),warmth:clamp(power*2,0,1),vhs:game.pb||a.receipt?1:0,switched:unstable,
       salt:a.ch,mask:s.mask?1:0,time:animTime,mx,my,channel:s.ch,fine:game.trim,color:litColor,
       pressed,playing:!!game.pb,paused:game.held||game.paused,still:prefersReduced||s.soft})
   }
   $('#glass').hidden=tube.type!=='Three.js'&&!game.power&&!power;
   if((Math.floor(animTime*30)%10===0||power<1)&&game.power){
     meter.drawImage(frame,0,0,1,1);const rgb=litColor=meter.getImageData(0,0,1,1).data;
     $('#spill').style.setProperty('--glow',Array.from(rgb.slice(0,3),x=>Math.min(255,55+x*1.33)).join(' '));
   }
   $('#spill').style.opacity=(.28+((s.soft||prefersReduced)?0:.008*Math.sin(animTime*33)))*power;
   window.Rain237.draw(s.t,s.soft||prefersReduced,zoom);
   hardware()
 }
 requestAnimationFrame(loop)
}
function trigger(action,el){
 if(!action)return;
 begin();$tip.hidden=true;
 pressed=action;clearTimeout(keyUp);keyUp=setTimeout(()=>pressed='',190);
 if(game.done&&action!=='again'&&action!=='fresh'){panels.open('done');return}
 if(game.choice&&!action.startsWith('ending')&&action!=='cancel'){panels.open('choice');return}
 if(g().finish&&!['pause','mute','cc','quieter','louder','full','zoom','remote','again','fresh'].includes(action))return;
 if($remote.contains(el)||$remote.querySelector('[data-do="'+action+'"]')){
  $('#ir').classList.add('flash');clearTimeout(ledTimer);ledTimer=setTimeout(()=>$('#ir').classList.remove('flash'),140)
 }
 if(action.startsWith('num'))game.digit(action.slice(-1));
 else if(action.startsWith('ending')){panels.close();game.finish(action.slice(6))}
 else switch(action){
  case 'listen':
   if(!document.fullscreenElement&&document.fullscreenEnabled)document.documentElement.requestFullscreen?.().catch(()=>{});
   if(g().muted)game.volume(0);else if(!g().volume)game.volume(.3);break;
  case 'power':game.onOff();break;
  case 'prev':game.step(-1);break;
  case 'next':game.step(1);break;
  case 'last':game.tune(g().last);break;
  case 'enter':game.commit();break;
  case 'up':game.fine(1);break;
  case 'down':game.fine(-1);break;
  case 'louder':game.volume(.06);break;
  case 'quieter':game.volume(-.06);break;
  case 'mute':game.volume(0);break;
  case 'cc':g().cc=!g().cc;game.label(g().cc?'CC  ON':'CC  OFF');game.save();break;
  case 'record':game.record();break;
  case 'play':game.play();break;
  case 'stop':game.pb?game.backLive():game.stopRec();game.paused=false;game.clearEntry();game.label(game.tag());break;
  case 'rewind':game.seek(-5);break;
  case 'forward':game.seek(5);break;
  case 'pause':game.togglePause();break;
  case 'print':{
    const message=printer.keep();
    if(message&&g().prints.length===6){panels.open('prints');break}
    toast(message||('Print kept  ·  '+g().prints.length+'/6  ·  N to view'),2300);break
  }
  case 'eject':game.load(-1);panels.open('tapes');break;
  case 'screen':case 'zoom':zoom=!zoom;remotePref=null;layout();break;
  case 'remote':remotePref=$remote.classList.contains('away');layout();break;
  case 'full':if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else document.documentElement.requestFullscreen?.().catch(()=>toast('Full screen unavailable'));break;
  case 'notebook':case 'help':case 'tapes':case 'guide':panels.open(action);break;
  case 'again':case 'fresh':panels.close();game.again(action==='fresh');break;
  case 'cancel':game.cancelCall();panels.close();break;
 }
 shoot++;hardware()
}
$('#seek').addEventListener('input',e=>{if(game.pb){game.pos=game.pb.seconds*+e.target.value/1000;game.snow=.09;shoot++}});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]');
 if($sheet.contains(e.target))return;
 if(!active&&!b){begin();return}
 if(!b||b.disabled)return;
 if(e.detail>0)b.blur();
 if(b.classList.contains('knob')){if(e.detail===0)trigger(b.id==='dial'?'next':'up',b);return}
 if(b.closest('#remote'))sound.fx('click');
 trigger(b.dataset.do,b)
});
for(let k of $$('.knob')){
 let drag;
 const nudge=n=>{if(k.id==='dial')game.step(n);else game.fine(n);shoot++};
 k.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  begin();$tip.hidden=true;
  k.setPointerCapture(e.pointerId);
  drag={start:e.clientX-e.clientY,moved:false,right:e.clientX>=k.getBoundingClientRect().left+k.offsetWidth*scale/2}
 });
 k.addEventListener('pointermove',e=>{
  if(!drag)return;
  const delta=e.clientX-e.clientY-drag.start;
  if(Math.abs(delta)>Math.max(10,23*scale)){nudge(Math.sign(delta));drag.start=e.clientX-e.clientY;drag.moved=true}
 });
 k.addEventListener('pointerup',()=>{if(drag&&!drag.moved)nudge(drag.right?1:-1);drag=null});
 k.addEventListener('pointercancel',()=>{drag=null});
 k.addEventListener('wheel',e=>{e.preventDefault();begin();nudge(-Math.sign(e.deltaY))},{passive:false})
}
document.addEventListener('pointermove',e=>{
 mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;
 const b=e.target.closest('[data-tip]');
 if(!b||e.buttons||$sheet.open||e.pointerType==='touch'){$tip.hidden=true;return}
 if(b.id!=='screen'&&b.dataset.tip){
   $tip.textContent=b.dataset.tip;$tip.hidden=false;
   $tip.style.left=clamp(e.clientX+13,4,innerWidth-$tip.offsetWidth-6)+'px';
   $tip.style.top=Math.min(e.clientY+19,innerHeight-$tip.offsetHeight-40)+'px';
 }else $tip.hidden=true
});
const map={ArrowUp:'next',ArrowDown:'prev',ArrowLeft:'quieter',ArrowRight:'louder','[':'down',']':'up','-':'down','=':'up','+':'up',Enter:'enter',
 Backspace:'last',p:'power',m:'mute',c:'cc',g:'guide',n:'notebook',t:'tapes',v:'remote',z:'zoom',f:'full','?':'help',h:'help',
 j:'rewind',k:'play',l:'forward',' ':'pause',s:'stop',r:'record',e:'eject',i:'print'};
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 if($sheet.open){panels.key(e);return}
 if(e.target.id==='seek'&&e.key.startsWith('Arrow'))return;
 if(e.key==='Escape'){
    if(game.digits)game.clearEntry();else if(game.pb)game.backLive();else if(zoom)trigger('zoom');else if(!$remote.classList.contains('away'))trigger('remote');
    return
 }
 if(e.key==='Backspace'&&game.digits){game.digits=game.digits.slice(0,-1);e.preventDefault();return}
 if(e.key==='Enter'&&e.target.matches('button:focus-visible'))return;
 if(/^\d$/.test(e.key)&&e.target.matches('button'))e.target.blur();
 const a=/^\d$/.test(e.key)?'num'+e.key:map[e.key]||map[e.key.toLowerCase()];
 if(!a)return;
 e.preventDefault();
 if(e.repeat&&!['up','down','quieter','louder','next','prev','forward','rewind'].includes(a))return;
 trigger(a);
 const b=$remote.querySelector('[data-do="'+a+'"]');if(b){b.classList.add('press');setTimeout(()=>b.classList.remove('press'),110)}
});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){game.save();voice.pause();sound.update({paused:true});cinema.pause()}
 prev=performance.now()
});
addEventListener('pagehide',()=>{game.save();voice.pause();sound.update({paused:true})});
Promise.all(loaded).then(()=>{
 ready=true;prev=performance.now();body.classList.remove('loading');hardware();
 if(game.done)panels.open('done')
});
requestAnimationFrame(loop);
})();
