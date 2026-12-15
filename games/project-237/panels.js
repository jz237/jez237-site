/* Browsing the paper listings never resets a broadcast. */
'use strict';
window.panels237=({game,$,$$,svg,trigger,toast,images,printer})=>{
const sheet=$('#sheet'),paper=$('#paper'),s=()=>game.s;
const {band,ts,side,mm}=Rack237;
const esc=t=>String(t??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const btn=(action,title,cl='')=>'<button class="'+cl+'" data-act="'+action+'">'+title+'</button>';
const x=btn('close','<span aria-hidden="true">×</span><span class="sr">Close</span>','closeSheet');
const num=ch=>String(ch).padStart(2,'0');
const st=ch=>'CH '+num(ch);
let mode='',period=0,selected=0,confirm=0,more=0,archive=null,report='',edition='',largePrint=false;
let from='guide',booking=2,slot=0,liveRec=0,armed=null;
const shortTime=i=>ts(i*300).slice(0,5);
const timerLink=()=>btn('timer',timerText(),'timerLink');
function timerText(){
 const t=s().timer;
 return t?'Timer · '+st(t.ch)+'  '+shortTime(t.slot):s().timed?'Timer · REC':'VCR timer'
}
function timerCard(){
 const plan=s().timer;
 const stations=s().found.lock?[...band,237]:band;
 const channels=stations.map(ch=>'<option value="'+ch+'"'+(booking===ch?' selected':'')+'>'+num(ch)+' &nbsp; '+esc(Programs237[ch].name)+'</option>').join('');
 const hours=Programs237[booking].shows.map((n,i)=>'<option value="'+i+'"'+(slot===i?' selected':'')+'>'+shortTime(i)+' &nbsp; '+esc(n)+'</option>').join('');
 const current=plan?'Armed for '+st(plan.ch)+' at '+shortTime(plan.slot)+' PM':s().timed?'Recording on '+st(game.rec.ch):s().timerNote||'One program memory';
 const display=(name,val)=>'<div><small>'+name+'</small><b>'+val+'</b></div>';
 return title('MORROW VIDEO &nbsp; / &nbsp; SP MODE','Timer recording')+
  '<div class="dialPanel">'+display('CH',num(booking))+display('ON  PM',shortTime(slot))+display(slot===5?'OFF  AM':'OFF  PM',slot===5?'12:00':shortTime(slot+1))+display('SP',game.tape?'VHS '+side(s().loaded):'OUT')+'</div>'+
  '<div class="bookGrid"><label>Station<select id="bookCh">'+channels+'</select></label><label>Program<select id="bookTime">'+hours+'</select></label></div>'+
  '<p class="waitTime" id="waitTime"></p><p>Leave a cassette in the deck. Record one five-minute show while watching another station or with the TV off. A busy deck skips the show.</p>'+
  '<p>Only broadcast time counts. Pausing live TV, hiding this tab or closing the game stops the clock. Press Stop to end a recording early.</p>'+
  '<div class="timerBtns">'+btn('book',plan?'Replace timer':'Set timer','armTime')+(plan?btn('forget','Clear timer'):'')+btn('backFromTimer',from==='tapes'?'Tape library':'TV Guide')+'</div>'+
  '<div class="guidefoot"><span>'+esc(current)+'</span><span>'+(game.tape?'Loaded &nbsp; / &nbsp; '+esc(game.tape.name):'Cassette out')+'</span></div>'
}
function checkClock(){
 if(mode==='guide'){
   const live=$('[data-act="time:'+Math.floor(s().t/300)+'"]');
   if(live&&!live.hasAttribute('aria-current')){
     paper.querySelector('.pgtime [aria-current]')?.removeAttribute('aria-current');
     live.setAttribute('aria-current','time')
   }
 }
 if(mode==='timer'&&$('#waitTime')){
   const lead=Rack237.wrap(slot*300-s().t)||1800;
   const msg='Starts in '+mm(Math.ceil(lead))+' of TV time'+(slot*300<=s().t?'  ·  next showing':'');
   if($('#waitTime').textContent!==msg)$('#waitTime').textContent=msg
 }
 if(mode!=='timer'&&mode!=='guide'&&mode!=='tapes')return;
 if((game.rec?.id||0)===liveRec&&s().timer===armed)return;
 if(mode==='tapes'&&document.activeElement?.id==='label')return;
 if(mode==='guide'){
   const a=paper.querySelector('.timerLink');if(a)a.textContent=timerText();
   armed=s().timer;liveRec=game.rec?.id||0
 }else render()
}
const title=(eyebrow,t)=>'<header><small>'+eyebrow+'</small><h1 id="sheetTitle">'+t+'</h1></header>';
const header=t=>'<header class="paperhead"><div class="weekly"><i>CABLE</i><br>Weekly</div><div><small>SATURDAY &nbsp; / &nbsp; SEPTEMBER 19, 1987</small><h1 id="sheetTitle">Bellwether</h1><strong>THE RIVER VALLEY CABLE EDITION</strong></div><div class="price"><b>45¢</b><br>WEEKLY</div></header>';
const extra={2:'Local news',4:'Nature',6:'Science fiction',7:'Shopping',9:'Education',11:'Paranormal',13:'Weather',16:'Music',20:'Civic notice',24:'Cameras',33:'Public access'};
function listings(){
 const channels=s().found.lock?[...band,237]:band;
 return header()+'<div class="guidenote">Late edition <span>Click a station to watch it live</span></div><div class="pgtime">'+
 Array.from({length:6},(_,i)=>btn('time:'+i,ts(i*300).slice(0,5),period===i?'chosen':'')).join('')+
 '</div><div class="rows">'+channels.map(ch=>{
   const a=Programs237[ch],desc=a.shows[period];
   return btn('station:'+ch,'<b>'+num(ch)+'</b><strong>'+esc(a.calls)+'</strong><span>'+esc(a.name)+'<em class="genre">'+esc(extra[ch]||'Unlisted')+'</em></span><i>'+esc(desc)+'</i><small>'+esc(extra[ch]||'Unlisted')+'</small>',(s().ch===ch?'watching ':'')+(ch===237?'marginal':''))
 }).join('')+'</div><div class="guidefoot timerFoot">'+timerLink()+'<span>All times PM &nbsp; / &nbsp; Subject to change</span><a href="cable-weekly.pdf" target="_blank" rel="noopener">Cable Weekly &nbsp; / &nbsp; Print edition</a></div>'
}
function nextHint(){
 if(!s().found.dial&&!s().found.lock&&s().ch!==237)return ['Start with the man who runs his own station. He has a diagram of the local cable lines.','Try channel 33. Watch for Art’s drawing of a spare channel, then use the number pad.','Type 2, 3, 7 in succession. The channel buttons skip the spare line.'];
 if(!s().found.weather&&!s().found.lock)return ['That snow may be a tuning problem. Look at what the weather desk is tracking.','Watch the radar on channel 13. Count the marks that stay put.','On 237, set FINE to +4 with the lower dial or the + key.'];
 if(!game.witness)return ['Which channel sees the houses for itself? The city needs something you can keep.','Go to the camera station on 24. Set FINE to zero, press REC, wait a few seconds and press Stop.','With a tape loaded, press 2 then 4 and Enter. Use a clear picture. Press R, S, then K. Look below the camera picture.'];
 if(!game.proof)return ['Some details only show up on tape. Look at the bottom of a saved camera recording.','In Tapes, choose a clip from channel 24. Play it once before you return to live TV.','The three digits are visible on playback. Press S to go live after you write them down.'];
 if(!s().found.lesson)return ['Three figures, but which way do they go? A teacher on cable has a lesson about coming home.','Channel 9 teaches the return trip. Notice which train car goes back first.','Read the three tape marks from right to left. Use the keypad on the clear spare line.'];
 return ['Return to the off-dial station. Have your tape and the weather note ready.','With 237 tuned to +4, enter the three tape marks in reverse order.','Press 2 3 7, set FINE to +4, and give Ruth the return number 8 1 6.']
}
function journal(){
 const entries=s().log;
 return title('BELLWETHER &nbsp; / &nbsp; SAT. 9–19–87','Field notebook')+
 '<div class="book"><section><div class="redhead">Things I heard &nbsp; / &nbsp; '+entries.length+'</div><div class="ink logEntries">'+
 entries.map(v=>'<article><small>'+ts(v.t)+' &nbsp; • &nbsp; '+st(v.ch)+'</small>'+esc(v.msg)+'</article>').join('')+
 '<article class="first"><small>FOUND INSIDE A TAPE CASE</small>“They’re taking Alder Street off the map at midnight. If the phones ring, keep a copy. The man on public access knows why.”</article></div></section>'+
 '<section><div class="redhead">My notes</div><textarea id="notes" rows="5" maxlength="12000" spellcheck="false" aria-label="My notes" placeholder="Write a number, a name, a question…">'+esc(s().notes)+'</textarea>'+
 '<div class="helpers noteTools">'+btn('bookmark','+ Log broadcast')+btn('hint',more?'Another hint':'Open a hint')+
 btn('tray','Video prints &nbsp; · &nbsp; '+s().prints.length+'/6','tray')+'</div>'+
 (more?'<p class="hint">'+esc(nextHint()[more-1])+'</p>':'<p class="tiny">The notebook logs clues as you watch. Press I on live TV or a tape to keep a picture.</p>')+
 '</section></div><div class="guidefoot"><span>'+esc(game.local?'Saved automatically in this browser':'Storage disabled • session only')+'</span><span>Night '+String(1+s().loop).padStart(2,'0')+'</span></div>'
}
function tapes(){
 const t=s().tapes[selected],loaded=s().loaded===selected;
 const cards=s().tapes.map((a,i)=>btn('tape:'+i,'<span class="case"><span class="sticker">'+side(i)+' &nbsp; '+esc(a.name)+'</span><span class="spools"><i></i><i></i></span><b>VHS</b></span><span class="caseInfo">'+(i===s().loaded?'LOADED &nbsp;•&nbsp; ':'' )+a.clips.length+' CLIP'+(a.clips.length===1?'':'S')+'</span>','cassette cassette'+i+(i===selected?' selected':''))).join('');
 const clips=t.clips.slice().reverse().map(c=>{
   const warning=confirm===c.id,writing=game.rec?.id===c.id;
   return '<div class="clip">'+btn('clip:'+c.id,'<b>▶ &nbsp; '+st(c.ch)+'</b><span>'+esc(c.title)+'</span><small>'+ts(c.t)+' &nbsp; / &nbsp; '+(writing?'● REC':mm(Math.ceil(c.seconds)))+'</small>','playItem')+
    btn('erase:'+c.id,warning?'Confirm erase':'Erase',warning?'erase confirm':'erase')+'</div>'
 }).join('');
 return title('MORROW VIDEO &nbsp; / &nbsp; SP MODE','Tape library')+'<div class="cases">'+cards+'</div><div class="vhsname"><label>'+side(selected)+'<input maxlength="22" id="label" aria-label="Cassette label" value="'+esc(t.name)+'"></label>'+
 btn(loaded?'unload':'load',loaded?'Eject':'Load tape','loadKey')+
 (game.rec?btn('cut','Stop REC','loadKey'):btn('arm','● Record','loadKey arm'))+'</div>'+
 (selected===1?'<div class="ink printerNote">Inside the sleeve &nbsp; · &nbsp; “Try 33. Three clicks below zero on FINE.” &nbsp; — Art</div>':'')+
 '<div class="clips">'+(clips||'<p>Blank cassette. Record any station, then press Stop and Play.</p>')+'</div><div class="guidefoot timerFoot">'+timerLink()+'<span>'+esc(s().timerNote||'The VCR keeps its own station while you change channels.')+'</span></div>'
}
function instructions(){
 const rows=[['Select a station','0–9   Enter'],['Channel up or down','↑   ↓'],['Last channel','Backspace'],['Fine tune','−   +'],['Volume','←   →'],['Mute • Captions','M   C'],['TV power','P'],['Record • Stop','R   S'],['Play • Pause','K   Space'],['Back • Ahead 5 sec','J   L'],['Eject • Tape library','E   T'],['Guide • Notebook','G   N'],['Remote • Close view','V   Z'],['Full screen • Exit','F   Esc']];
 return title('MORROW &nbsp; / &nbsp; OWNER’S MANUAL','Your television')+
 '<p>Bellwether, Pennsylvania. The late news is on. A street is disappearing, and you have until midnight to find out why. If you miss a clue, the half hour repeats with your notes and recordings intact.</p>'+
 '<div class="controlsList">'+rows.map(([name,key])=>'<span>'+name+'<b>'+key+'</b></span>').join('')+'</div>'+
 '<p>Click either side of a dial, drag it or use the wheel. Click the glass for a closer look. A cassette is loaded. Press I to keep a picture. The notebook holds video prints, a message and optional hints.</p>'+
 '<div class="helpers">'+btn('mask','CRT texture '+(s().mask?'on':'off'))+btn('soft','Reduced effects '+(s().soft?'on':'off'))+btn('restart',confirm?'Confirm new game':'New game','danger')+'</div>'+
 '<div class="filebox"><div class="helpers">'+btn('copy','Save tape box')+btn('browse','Open tape box')+
 (s().endings.length?btn('edition:'+s().endings.at(-1),'Newspaper file ('+s().endings.length+'/3)'):'')+
 '<input id="caseFile" type="file" accept=".json,application/json" hidden>'+ (archive?btn('restore','Replace this game','danger'):'')+'</div>'+
 '<small role="status">'+esc(report||'Keep a file with your tapes, prints, notes and place in the broadcast. You can open it on another computer.')+'</small></div>'+
 '<div class="guidefoot">'+(confirm?'A new game clears notes, prints and recordings. Your endings stay unlocked.':'A work of fiction. All public notices are part of the story.')+'</div>'
}
function lineStatus(){
 const line=game.line,clock=$('#lineTime');if(!clock||!line)return;
 const state=s(),silent=state.muted||!state.volume;
 const set=(el,value)=>{if(el.textContent!==value)el.textContent=value};
 const transcript=$('#lineText'),cue=Rack237.connectionAt(line.t).cue;
 transcript.setAttribute('aria-live',silent?'polite':'off');
 const receipt=cue.at===0?'Tape '+line.side+' at '+ts(line.clip.t)+'. VITC 6 1 8. ':'';
 set(transcript,receipt+(cue.voice===237?'Ruth Bell. ':'Mara Vale. ')+cue.line);
 set(clock,mm(line.t)+' / 00:30');
 set($('[data-act="linePause"]'),line.paused?'Play':'Pause');
 set($('[data-act="lineMute"]'),silent?'Sound on':'Mute');
 const cc=$('[data-act="lineCC"]');
 cc.setAttribute('aria-pressed',String(state.cc||silent));
 cc.disabled=silent;
 cc.title=silent?'Captions stay on when muted':'Closed captions';
}
function lineControl(action){
 if(!game.line)return;
 if(action==='lineSkip'){game.reveal();return}
 if(action==='lineMute')game.volume(0);
 if(action==='lineCC'&&!s().muted&&s().volume>0){
   s().cc=!s().cc;
   game.save()
 }
 if(action==='linePause')game.line.paused=!game.line.paused;
 lineStatus()
}
function choice(){
 if(game.line)return '<div class="lineTools"><strong id="sheetTitle">Alder exchange</strong>'+
   '<div class="sr" id="lineText" aria-atomic="true"></div><span id="lineTime"></span>'+btn('linePause','Pause')+btn('lineCC','CC')+btn('lineMute','Mute')+
   btn('lineSkip','See choices &nbsp; ›')+'</div>';
 return title('RETURN LINE 237 &nbsp; / &nbsp; OUTSIDE WITNESS','Eighteen lines are waiting.')+
 '<div class="callFrame"><img src="'+Plates237.host237+'" alt="Ruth Bell at her switchboard"><p>“'+esc(Intercepts237.hold.line)+'”<br><i>Ruth Bell, night operator</i></p></div>'+
 '<p class="terms">The storm cut the return wire. The three marks on your tape prove the houses answered. At midnight, the town archive will replace Alder Street and everyone at home there with a picture of the old riverbank.</p>'+
 '<div class="choices">'+btn('end:home','<b>1 &nbsp; Return Alder Street</b><span>Send the recording. Mara and Ruth will forget this call.</span>')+
 btn('end:silence','<b>2 &nbsp; Release the line</b><span>Let the town keep its map of an empty riverbank.</span>')+
 btn('end:loop','<b>3 &nbsp; Hold the connection</b><span>Give Ruth and Mara another half hour.</span>')+'</div><div class="callAgain">'+
 btn('lineReplay','Hear the call again','subtle')+btn('cancel','Go back to the broadcast','subtle')+'</div>'
}
function done(){
 const k=s().finish;
 const titles={home:'A light in every window',silence:'The riverbank',loop:'The extra place'};
 const post={home:'A plate, still warm. A daughter at the door. Someone has folded a paper napkin into the shape of a telephone.',silence:'There is no gap in the numbering. There is no door between the bridge and the theater. The tape in your hand weighs exactly the same.',loop:'It is Saturday again. On the other side of the glass, somebody has saved you a seat.'};
 return title('BELLWETHER &nbsp; / &nbsp; ENDING '+({home:'01',silence:'02',loop:'03'})[k],titles[k])+'<p>'+post[k]+'</p>'+
 '<div class="endmark">'+['home','silence','loop'].map(a=>'<b class="'+(s().endings.includes(a)?'lit':'')+'"></b>').join('')+' '+s().endings.length+' of 3 endings heard</div>'+
 '<div class="helpers">'+btn('edition:'+k,'Read the morning paper','morning')+btn('again','Return to 11:30 with tapes')+btn('fresh',confirm?'Confirm new game':'Start over')+'</div><small>'+(confirm?'Clears tapes and notes. Completed endings stay marked.':'LAST CALL ON ALDER STREET &nbsp; • &nbsp; 1987')+'</small>'
}
function newsprint(){
 const b=['home','silence','loop'].map((q,i)=>s().endings.includes(q)?btn('edition:'+q,'0'+(i+1),q===edition?'thisissue':''):'').join('');
 return '<h1 class="sr" id="sheetTitle">The Bellwether Post</h1><div class="newsbar helpers">'+btn('fold','‹ Back')+
   (s().endings.length>1?'<div class="issues">'+b+'</div>':'')+
   '<div class="printtools">'+btn('type',largePrint?'Facsimile':'Large type')+btn('savepaper','Save front page')+'</div></div>'+
   '<div id="daily" aria-hidden="true"></div><div class="'+(largePrint?'leadread':'sr')+'">'+Post237.text(edition).map((t,i)=>[1,8].includes(i)?'<h2>'+esc(t)+'</h2>':'<p>'+esc(t)+'</p>').join('')+'</div>'
}
function render(focus=false){
 const fn={guide:listings,notebook:journal,tapes,help:instructions,choice,done,post:newsprint,prints:printer.render,timer:timerCard}[mode];
 liveRec=game.rec?.id||0;armed=s().timer;
 sheet.className=mode;
 sheet.classList.toggle('oncall',mode==='choice'&&!!game.line);
 paper.innerHTML=(['choice','done','post'].includes(mode)?'':x)+fn();
 if(mode==='choice'&&game.line)lineStatus();
 if(mode==='timer'||mode==='guide')checkClock();
 if(mode==='notebook')$('#notes').value=s().notes;
 if(mode==='post'){
   const face=Post237.print(edition,images);
   face.hidden=largePrint;$('#daily').appendChild(face);sheet.scrollTop=0
 }
 if(focus)sheet.querySelector('button')?.focus({preventScroll:true})
}
function open(type){
 const first=!sheet.open;
 mode=type;confirm=more=0;archive=null;report='';
 selected=s().loaded<0?0:s().loaded;period=Math.min(5,Math.floor(s().t/300));
 if(mode==='notebook')game.unread=false;
 if(mode==='prints')printer.reset();
 $('#tooltip').hidden=true;$('#toast').classList.remove('show');
 render();if(first)sheet.showModal();sheet.scrollTop=0;
 const head=$('#sheetTitle');head.tabIndex=-1;head.focus({preventScroll:true});
 if(!['choice','done'].includes(mode))game.fx('page')
}
function close(){
 archive=null;report='';
 if(sheet.open){sheet.close();game.save()}
}
function click(key){
 const [action,value]=key.split(':'),v=Number(value);
 if(action==='lineReplay'){game.connect();return}
 if(action.startsWith('line')){lineControl(action);return}
 if(action==='tray'){open('prints');return}
 if(action==='photo'){
   if(value==='back'){open('notebook');return}
   if(printer.handle(value))render();
   return
 }
 if(action==='edition'&&s().endings.includes(value)&&Object.hasOwn(Post237.editions,value)){
   if(mode!=='post')largePrint=matchMedia('(max-width:650px)').matches;
   edition=value;open('post');sheet.scrollTop=0;return
 }
 if(action==='fold'){open(game.done?'done':'help');sheet.scrollTop=0;return}
 if(action==='type'){largePrint=!largePrint;render();$('[data-act="type"]').focus({preventScroll:true});return}
 if(action==='savepaper'){Post237.save($('#daily canvas'),edition);return}
 if(action!=='erase'&&action!=='restart'&&action!=='fresh')confirm=0;
 switch(action){
 case 'timer':{
   from=mode;
   booking=s().timer?.ch||((band.includes(s().ch)||s().ch===237&&s().found.lock)?s().ch:2);
   const now=Math.floor(s().t/300);
   slot=s().timer?.slot??(mode==='guide'&&period!==now?period:(now+1)%6);
   open('timer');return
 }
 case 'book':game.setTimer(booking,slot);close();toast('Timer set  ·  '+st(booking)+' at '+shortTime(slot)+' PM'+(game.tape?'':'  ·  Load a cassette'),3200);return;
 case 'forget':game.setTimer(null);open(from);return;
 case 'backFromTimer':open(from);return;
 case 'copy':
   try{window.casebook237.exportCase(s());report=archive?'Copy prepared. Replace this game to restore the selected tape box.':'Copy prepared. Look in your browser’s downloads.'}
   catch(e){report='The browser could not save a copy. Your game is still here.'}
   break;
 case 'browse':$('#caseFile').click();return;
 case 'restore':if(archive){const copy=archive;close();game.restore(copy)}return;
 case 'close':case 'cancel':if(game.choice)game.cancelCall();close();return;
 case 'station':close();if(!game.power)game.onOff();game.tune(v);return;
 case 'time':period=v;game.fx('page');break;
 case 'bookmark':{
    const f=Rack237.dialogue(game.frame());
    game.note('',!game.power?'Television off':f.gain<.6?'Static · no readable signal':(f.cue.title||'Off air')+(f.cue.line?' — “'+f.cue.line+'”':''),f.ch,f.t);game.unread=false;break}
 case 'hint':more=(more+1)%4;game.fx('page');break;
 case 'tape':selected=v;break;
 case 'load':game.load(selected);break;
 case 'unload':game.load(-1);break;
 case 'clip':close();if(selected!==s().loaded)game.load(selected);game.play(v);return;
 case 'cut':game.stopRec();break;
 case 'arm':close();if(!game.power)game.onOff();if(selected!==s().loaded)game.load(selected);game.backLive();game.record();return;
 case 'erase':if(confirm===v){s().tapes[selected].clips.find(c=>c.id===v)&&erase(v);confirm=0}else confirm=v;break;
 case 'soft':s().soft=!s().soft;break;
 case 'mask':s().mask=!s().mask;break;
 case 'end':trigger('ending'+value);return;
 case 'again':trigger('again');return;
 case 'restart':case 'fresh':if(confirm){close();game.again(true);return}else confirm=1;break
 }
 game.save();render()
}
function erase(v){
 if(s().loaded===selected)game.erase(v);
 else s().tapes[selected].clips=s().tapes[selected].clips.filter(c=>c.id!==v)
}
sheet.addEventListener('click',e=>{
 let b=e.target.closest('[data-act]');
 if(b)click(b.dataset.act);
 else if(e.target===sheet&&!['choice','done','post'].includes(mode)){
   const r=sheet.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()
 }
});
sheet.addEventListener('change',e=>{
 if(mode!=='timer'||!['bookCh','bookTime'].includes(e.target.id))return;
 const id=e.target.id;
 booking=Number($('#bookCh').value);slot=Number($('#bookTime').value);
 render();$('#'+id).focus({preventScroll:true})
});
sheet.addEventListener('input',e=>{
 if(e.target.id==='notes')s().notes=e.target.value;
 if(mode==='prints'&&e.target.dataset.print!==undefined){
   const p=s().prints[+e.target.dataset.print];if(p)p.note=e.target.value
 }
 if(e.target.id==='label')s().tapes[selected].name=e.target.value||('Tape '+side(selected));
 game.save()
});
sheet.addEventListener('change',async e=>{
 const input=e.target;
 if(input.id!=='caseFile'||!input.files?.length)return;
 const file=input.files[0];archive=null;confirm=0;
 try{
   if(file.size>3100000)throw Error();
   const text=await file.text();if(!input.isConnected||!sheet.open)return;
   archive=window.casebook237.unpack(text);
   const n=archive.tapes.reduce((a,t)=>a+t.clips.length,0);
   report='Night '+(archive.loop+1)+' at '+ts(archive.t)+' PM · '+n+' recording'+(n===1?'':'s')+' and '+archive.prints.length+' prints. Replacing the game overwrites your tapes, prints and notes. Completed endings stay unlocked.'
 }catch(e){report='I couldn’t read that tape box. Choose a file saved here. Your current game is unchanged.'}
 render()
});
sheet.addEventListener('cancel',e=>{e.preventDefault();if(mode==='post'){click('fold');return}if(mode!=='done'){if(game.choice)game.cancelCall();close()}});
function key(e){
 if(e.target.matches('textarea,input,select')||e.repeat)return;
 if(mode==='choice'&&game.line){
   const action={' ':'linePause',c:'lineCC',m:'lineMute'}[e.key.toLowerCase()];
   if(action&&!(e.key===' '&&e.target.matches('button'))){e.preventDefault();lineControl(action)}
   return
 }
 if(mode==='choice'&&/^[123]$/.test(e.key)){e.preventDefault();click('end:'+['home','silence','loop'][+e.key-1]);return}
 if(mode==='choice'||mode==='done'||mode==='post')return;
 const target={n:'notebook',t:'tapes',g:'guide','?':'help',h:'help'}[e.key.toLowerCase()];
 if(target){e.preventDefault();target===mode?close():open(target)}
}
return {open,close,key,checkClock,lineStatus}
};
