/* Bellwether CATV receiver, independent recording tuner, field journal and exchange.
   Times on a recording point into the immutable broadcast score. An insert on
   the news channel is stored with the recording, not re-evaluated at playback. */
(() => {
'use strict';
const PERIOD=1800, band=[2,4,6,7,9,11,13,16,20,24,33], KEY='alder:exchange:v1';
const wrap=t=>((t%PERIOD)+PERIOD)%PERIOD, clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const blank=()=>({
  t:0,loop:0,ch:2,last:4,trim:{},volume:.68,muted:false,cc:false,mask:true,soft:false,
  tapes:[{name:'Saturday night',clips:[]},{name:'Do not erase',clips:[]},{name:'Spare',clips:[]}],loaded:0,
  log:[],notes:'',prints:[],found:{},seen:[],returns:0,inspected:false,inserted:{},hint:0,serial:0,flag:false,
  endings:[],finish:'',finalTime:0,interrupted:null,calls:[{ch:2,t:0,n:1}],
  timer:null,timed:0,timerNote:''
});
const side=s=>String.fromCharCode(65+s);
const ts=t=>'11:'+String(30+Math.floor(wrap(t)/60)).padStart(2,'0')+':'+String(Math.floor(wrap(t))%60).padStart(2,'0');
const mm=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t)%60).padStart(2,'0');
const sig=(ch,trim)=>ch===237?([1,.34,.15,.056,0][Math.min(4,Math.abs(trim-4))]):ch===33&&trim===-3?.972:band.includes(ch)?1-Math.abs(trim)*.092:0;
function cueAt(ch,t){
 const cues=window.Programs237[ch]?.cues;
 if(!cues)return {cue:{at:t,kind:'static',title:'Off air',line:''},nextAt:PERIOD};
 let lo=0, hi=cues.length;
 while(lo+1<hi){const mid=(lo+hi)>>1;if(cues[mid].at<=t)lo=mid;else hi=mid}
 return {cue:cues[lo],nextAt:cues[lo+1]?.at??PERIOD};
}
function idOf(c,ch){
 let s=(c.voice||ch)+'|'+c.line,h=2166136261;
 for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);
 return (h>>>0).toString(36)
}
// The operator routes the viewer's copy, then opens two studio cameras.
// This private circuit plays while the decision holds the town clock.
function connectionAt(t){
 const cue=window.Connection237.findLast(c=>c.at<=t);
 const next=window.Connection237.find(c=>c.at>t);
 return {t,age:t-cue.at-(cue.at===0?.48:0),cue,nextAt:next?.at??30,next,stamp:idOf(cue,237)}
}
class Receiver {
 constructor(listener){
  this.emit=listener||(()=>{}); this.local=true;
  let saved=null;
  try{saved=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){this.local=false}
  this.s=Object.assign(blank(),saved);
  this.power=true; this.paused=false; this.rec=null; this.pb=null;this.pos=0;this.held=false;
  this.snow=0;this.digits='';this.timeout=0;this.display='';this.displayTime=0;this.observe=0;this.prevCue=null;
  this.choice=false; this.done=!!this.s.finish&&this.s.finalTime>=48;this.unread=false;
  this.oops=0;this.line=null;this.pickup=0;this.lastCopy=0;
  for(const tk of this.s.tapes)for(const c of tk.clips)if(c.seconds<.25)c.seconds=.25;
  this.resumeTimer()
 }
 restore(data){
   data.endings=[...new Set([...this.s.endings,...data.endings])];
   this.s=data;
   this.held=this.paused=this.choice=this.done=false;
   this.rec=this.pb=this.prevCue=this.line=null;this.observe=this.pos=this.oops=this.pickup=this.lastCopy=0;
   this.resumeTimer();this.power=true;this.unread=true;this.snow=.3;this.clearEntry();this.label(this.tag());this.save();
   this.fx('insert');this.tell('Tape box restored  ·  '+ts(this.s.t)+' PM')
 }
 get tape(){return this.s.tapes[this.s.loaded]}
 get trim(){return this.s.trim[this.s.ch]||0}
 get witness(){return this.s.tapes.some(t=>t.clips.some(c=>c.ch===24&&sig(24,c.fine)>=.6))}
 get proof(){return this.s.tapes.some(t=>t.clips.some(c=>c.ch===24&&c.inspected&&sig(24,c.fine)>=.6))}
 get ready(){return this.s.ch===237&&this.trim===4&&this.proof&&!this.pb&&this.power&&!this.s.finish}
 get locked(){return this.s.ch===237&&this.trim===4&&!this.pb}
 get current(){return cueAt(this.s.ch,this.s.t).cue}
 save(){
  try{localStorage.setItem(KEY,JSON.stringify(this.s))}
  catch(e){if(this.local)this.tell('Session storage unavailable. Keep this tab open.');this.local=false}
 }
 tell(m){this.emit('toast',m)}
 fx(name){this.emit('fx',name)}
 label(m,dt=2){this.display=m;this.displayTime=dt}
 note(id,msg,ch=this.s.ch,t=this.s.t){
  const s=this.s;
  if(id&&s.found[id])return;
  if(id)s.found[id]=1;
  s.log.unshift({id,msg,ch,t:Math.floor(t),loop:s.loop});
  if(s.log.length>150)s.log.pop();
  this.unread=true;
  this.emit('note',msg);this.save()
 }
 clearEntry(){this.digits='';this.timeout=0}
 onOff(){
  if(this.s.finish)return;
  this.power=!this.power;this.clearEntry();this.displayTime=0;
  if(this.power){this.snow=.24;this.label(this.tag());this.fx('powerOn')}else this.fx('powerOff')
 }
 tag(){return 'CH '+String(this.s.ch).padStart(2,'0')}
 tune(channel,exact=false){
  const s=this.s;
  if(!this.power||s.finish||channel<1||channel>999){this.clearEntry();return}
  this.backLive();this.clearEntry();this.paused=false;this.pickup=0;
  let old=s.ch;
  if(old!==channel){
    s.last=old;s.ch=channel;
    // The outside line knows only the stations selected in this playthrough.
    const entry={t:s.t,ch:channel,n:(s.calls.at(-1)?.n||0)+1};
    s.calls.push(entry);if(s.calls.length>6)s.calls.shift();
    if(this.rec?.tickets&&this.rec.tickets.length<250)this.rec.tickets.push({...entry,offset:this.rec.seconds});
    if(!s.seen.includes(old)&&band.includes(old))s.seen.push(old);
    if(channel===2){
      s.returns++;
      const feed=old===24&&cueAt(24,s.t).cue;
      const camera=feed&&feed.kind==='program'&&({lobby:'lobby',porch:'porch',hall:'cameras',stairwell:'stairs',alley:'outside',street:'outside',room:'atHome',ruth:'cameras'})[feed.shot];
      const kind=[s.found.printer&&'printer',s.loop&&'repeat',this.proof&&'playback',
        this.rec?.ch===24&&'tape',camera,old===13&&s.seen.length>2&&'weather',s.seen.length>=5&&'back']
        .find(k=>k&&!s.inserted[k]);
      const network=(s.t>918&&s.t<1020)||(s.t>1188&&s.t<1230)||s.t>1773;
      if(kind&&!network&&!s.interrupted){
        const x={kind,t:s.t};s.interrupted=x;s.inserted[kind]=true;
        if(this.rec?.ch===2)this.rec.inserts.push({...x,offset:this.rec.seconds});
      }
    }
  }
  if(exact)s.trim[channel]=0;
  this.fx('tune');this.snow=.29;
  this.label(this.tag()+(channel===237||this.trim?'   FINE '+(this.trim>=0?'+':'')+this.trim:''));
  this.save()
 }
 step(dir){
  const ch=this.s.ch;
  this.tune(dir>0?(band.find(x=>x>ch)||band[0]):(band.slice().reverse().find(x=>x<ch)||band.at(-1)))
 }
 fine(amount){
  if(!this.power||this.s.finish)return;
  this.backLive();
  const ch=this.s.ch;this.s.trim[ch]=clamp(this.trim+amount,-8,8);
  this.fx('knob');this.clearEntry();
  this.label(this.tag()+'   FINE '+(this.trim>=0?'+':'')+this.trim,1.8);
  if(ch===33&&this.trim===-3){this.fx('unlock');this.snow=.19}
  if(this.locked){
    this.fx('unlock');
    if(!this.s.found.lock)this.pickup=7.15;
    this.note('lock','Ruth Bell, Alder exchange. The spare line came in clearly at +4. She has eighteen houses on hold until midnight.')
  }else this.pickup=0;
  this.save()
 }
 digit(n){
  if(!this.power||this.s.finish)return;
  this.backLive();this.fx('beep');
  if(this.digits.length>=3)this.clearEntry();
  this.digits+=n;this.timeout=this.ready?12:2.5;
  this.displayTime=0;
  if(this.digits.length===3)this.commit()
 }
 commit(){
  if(!this.digits){this.label(this.tag());return}
  const d=this.digits;
  if(this.ready&&d.length===3){
    this.clearEntry();
    if(d==='816'){
      this.stopRec();this.connect();
    }else{
      this.oops++;this.label('NO RETURN  •  TRY AGAIN',2.6);this.fx('shock');
      if(this.oops===2)this.note('wrong','Ruth said to send the figures home. Mr. Kit teaches the return trip on channel 9.')
    }
  } else {
    if(!+d){this.clearEntry();this.label('NO CHANNEL');return}
    this.tune(+d)
  }
 }
 connect(){
  const all=this.s.tapes.flatMap((t,i)=>t.clips.map(clip=>({clip,side:side(i)})))
    .filter(({clip:c})=>c.ch===24&&c.inspected&&sig(24,c.fine)>=.6);
  const copy=all.find(({clip})=>clip.id===this.lastCopy)||all.sort((a,b)=>b.clip.id-a.clip.id)[0];
  if(!copy||!this.ready)return;
  this.choice=true;this.line={...copy,t:0,paused:false};
  this.paused=false;this.displayTime=this.pickup=0;this.snow=.19;
  this.fx('unlock');this.emit('choice')
 }
 reveal(){
  if(!this.choice||!this.line)return;
  this.line=null;this.emit('choice')
 }
 cancelCall(){this.choice=false;this.line=null;this.snow=.13}
 togglePause(){
  if(this.pb){this.held=!this.held;if(!this.held&&this.pos>=this.pb.seconds-.01)this.pos=0}
  else this.paused=!this.paused;
  this.fx('pause');this.label(this.held||this.paused?'Ⅱ  PAUSE':this.pb?'▶  PLAY':this.tag(),1.4)
 }
 backLive(){
  if(this.pb){this.pb=null;this.held=false;this.pos=0;this.fx('stop')}
 }
 stopRec(show=true){
  if(!this.rec)return;
  const c=this.rec;
  this.rec=null;
  c.seconds=Math.max(.25,c.seconds);
  if(this.s.timed===c.id){
    this.s.timed=0;
    this.s.timerNote='CH '+c.ch+'  ·  '+mm(Math.ceil(c.seconds))+' saved on tape '+side(this.s.loaded)
  }
  this.fx('stop');if(show)this.tell('Saved to tape '+side(this.s.loaded)+'  ·  '+mm(Math.ceil(c.seconds))+'  ·  K to play');
  this.save()
 }
 record(){
  if(this.s.finish||!this.power)return;
  if(this.rec){this.stopRec();return}
  if(!this.tape){this.tell('Choose a cassette first.');this.emit('library');return}
  if(this.pb){this.tell('Stop playback first.');return}
  if(this.tape.clips.length>=48){this.tell('Tape index full. Load another cassette.');return}
  this.paused=false;this.clearEntry();
  const s=this.s;
  this.startClip(s.ch,s.t,this.trim,sig(s.ch,this.trim)<.6?'Static · no readable signal':this.frame().cue.title||'Off air')
 }
 // One program memory, driven only by the station clock. A booked program
 // takes the line feed, leaving the front-panel tuner with the viewer.
 setTimer(ch,slot){
   if(ch!==null&&(!(band.includes(ch)||ch===237&&this.s.found.lock)||!Number.isInteger(slot)||slot<0||slot>5))return;
   this.s.timer=ch===null?null:{ch,slot};
   this.s.timerNote='';this.fx('beep');this.save()
 }
 resumeTimer(){
   const s=this.s;
   if(!s.timed)return;
   const c=this.tape?.clips.at(-1);
   if(c&&c.id===s.timed&&c.t%300===0&&s.t>=c.t&&s.t<c.t+300&&!s.finish){
     this.rec=c;c.seconds=s.t-c.t
   }else s.timed=0
 }
 runTimer(booking,elapsed){
   const {ch,slot}=booking,s=this.s,t=slot*300;
   s.timer=null;
   const fault=this.pb?'deck in playback':this.rec?'deck in use':!this.tape?'no cassette':this.tape.clips.length>=48?'tape index full':'';
   if(fault){
     s.timerNote='CH '+ch+' skipped  ·  '+fault;
     this.tell('VCR timer  ·  '+s.timerNote);this.save();return
   }
   this.startClip(ch,t,ch===237?4:0,window.Programs237[ch].shows[slot],elapsed)
 }
 startClip(ch,t,fine,title,elapsed=null){
  const s=this.s,timed=elapsed!==null;
  const c={id:++s.serial,ch,t,seconds:elapsed??0,fine,title,inserts:[]};
  if(timed){s.timed=c.id;s.timerNote=''}
  if(c.ch===33&&c.fine===-3)c.tickets=s.calls.map(e=>({...e,offset:0}));
  if(c.ch===2&&s.interrupted&&c.t-s.interrupted.t<12)c.inserts.push({...s.interrupted,offset:s.interrupted.t-c.t});
  this.rec=c;this.tape.clips.push(c);this.fx('record');
  if(!timed||!this.digits)this.label('● REC  CH '+String(ch).padStart(2,'0'),1.8);
  this.tell((timed?'Timer recording':'Recording')+' channel '+c.ch+' on '+side(s.loaded)+'  ·  S to stop');
  if(c.ch===24&&sig(c.ch,c.fine)>=.6)this.note('cam','I taped the house cameras. Check the lower edge on playback.',24,c.t);
  this.save()
 }
 play(id){
  if(this.s.finish)return;
  this.stopRec(false);if(!this.power)this.onOff();
  if(!id&&this.pb){if(this.held)this.togglePause();else this.pos=0;return}
  const clip=id?this.tape?.clips.find(c=>c.id===id):this.tape?.clips.at(-1);
  if(!clip){this.tell(this.tape?'Blank tape. Press R to record.':'Load a cassette to play.');this.emit('library');return}
  this.clearEntry();this.pos=0;this.held=false;this.pb=clip;this.paused=false;this.fx('play');this.snow=.18;
  this.label('▶  PLAY   CH '+clip.ch,1.15)
 }
 seek(delta){
  if(!this.pb){
    if(!this.tape?.clips.length){this.tell('No recording to search.');return}
    this.play()
  }
  if(!this.pb)return;
  this.pos=clamp(this.pos+delta,0,Math.max(0,this.pb.seconds-.01));
  this.snow=.12;this.fx(delta<0?'rewind':'forward')
 }
 load(n){
  this.stopRec(false);this.backLive();this.s.loaded=n;this.fx(n<0?'eject':'insert');
  this.tell(n<0?'Cassette ejected':'Tape '+side(n)+'  ·  '+this.tape.name);
  this.save()
 }
 erase(id){
  if(this.rec?.id===id)this.stopRec(false);
  if(this.pb?.id===id)this.backLive();
  this.tape.clips=this.tape.clips.filter(c=>c.id!==id);this.clearEntry();this.save()
 }
 volume(delta){
  const s=this.s;
  if(delta){s.volume=clamp(Math.round((s.volume+delta)*100)/100,0,1);s.muted=false}
  else if(!s.volume){s.volume=.3;s.muted=false}
  else s.muted=!s.muted;
  this.label(s.muted?'MUTE':'VOL  '+Math.round(s.volume*100),1.4);this.save()
 }
 finish(key){
  if(!this.choice||!window.Endings237[key])return;
  this.choice=false;this.line=null;this.s.finish=key;this.s.finalTime=0;this.paused=false;
  this.snow=.24;this.displayTime=0;this.save()
 }
 again(fresh){
  const s=this.s;this.done=false;this.choice=false;this.held=false;this.paused=false;
  this.pickup=0;this.line=null;
  if(fresh){
    this.lastCopy=0;
    const {cc,volume,muted,soft,mask,endings}=s;
    this.s=Object.assign(blank(),{cc,volume,muted,soft,mask,endings});
    this.rec=null;this.pb=null;this.unread=false;
  }else{
    s.t=0;s.ch=2;s.last=4;s.trim[2]=0;s.loop++;s.finish='';s.finalTime=0;s.interrupted=null;s.inserted={};
    s.calls.push({ch:2,t:0,n:(s.calls.at(-1)?.n||0)+1});s.calls=s.calls.slice(-6);
  }
  this.power=true;this.snow=.38;this.clearEntry();this.fx('tune');this.save()
 }
 survey(a,dt){
  if(!this.power||this.paused||this.choice||this.s.finish||this.snow>0)return;
  const {cue:c,ch,t}=a;
  if(this.pb){
    if(ch===24&&a.gain>=.6)this.lastCopy=this.pb.id;
    if(ch===24&&a.gain>=.6&&!this.pb.inspected){
      this.pb.inspected=true;
      this.note('numbers','On the recording only, three figures along the bottom.   6   1   8',24,t);this.save()
    }
    return
  }
  if(a.gain<.62)return;
  if(this.prevCue!==c){this.prevCue=c;this.observe=0}
  this.observe+=dt;
  const need=ch===2&&c.at===45&&!a.insert?7.6:2.9;
  if(this.observe<need||this.observe>need+.1+Math.max(1,dt))return;
  this.observe=30;
  const text=[c.title,c.detail,c.line].join(' ');
  const add=(id,msg)=>this.note(id,msg,ch,t);
  if(c.kind==='talkback')add('printer','The ticket machine on 33 at −3 prints every station I visit. It lists me as the person they called. I should go back to Mara.');
  else if(ch===33&&(c.shot==='dial'||/two,? three,? seven|2[ ·]*3[ ·]*7/i.test(text)))add('dial','Art found an unlisted channel. Use the number buttons to tune 2 3 7.');
  else if(ch===13&&(/fine tun|plus four|\+4|four fixed/i.test(text)))add('weather','Four fixed marks. The weather desk says to fine tune the spare channel to +4.');
  else if(ch===9&&(c.shot==='reverse'||/right to left|last.*first/i.test(text)))add('lesson','Mr. Kit’s rule for a return trip is to read the three marks from right to left.');
  else if(ch===24)add('watch','The exchange checks for a reply from these houses. The tape deck may see more than I can.');
  else if(ch===237)add('lock','I found the woman with the headset. Ruth needs a return code from someone outside Bellwether.');
  else if(ch===2&&c.reactive)add('aware','Mara knows when I switch stations. Who is watching whom?');
  else if(ch===2&&c.at!==30&&/raincoat|switchboard/i.test(text))add('coat','The operator in the yellow coat works at an exchange that supposedly closed in June.');
  else if(ch===20&&/vacan|riverbank|no reply|midnight/i.test(text))add('archive','The city counts a silent line as an empty house. Their archive changes at midnight.');
  else if(c.shot==='ruth'&&ch!==2)add('ruth','There she is again. Same yellow coat as the woman on the news.');
  else if(ch===11&&/Dot|supper|place setting/i.test(text))add('meal','Mara’s mother Dot has dinner waiting. That house is still occupied.');
  else if(ch===6&&/witness|manifest/i.test(text))add('ship','The ferry checks its passengers the same way the city checks an address.');
  else if(ch===4&&/wire|antenna|telephone|line/i.test(text))add('wild','The wildlife is following telephone lines. The signal travels farther than the exchange.');
  else if(c.kind==='ad'&&/tape|last|return|record/i.test(text))add('ad','Somebody is putting instructions into commercials. They want a witness outside town.');
 }
 tick(dt){
  const s=this.s;dt=clamp(dt,0,5);
  this.pickup=Math.max(0,this.pickup-dt);
  this.snow=Math.max(0,this.snow-dt);this.displayTime=Math.max(0,this.displayTime-dt);
  if(this.digits&&(this.timeout-=dt)<=0){
    if(this.ready)this.clearEntry();else this.commit()
  }
  if(this.choice&&this.line&&!this.line.paused){
    this.line.t+=dt;
    if(this.line.t>=30)this.reveal()
  }
  if(this.paused||this.choice||this.done)return;
  if(s.finish){
    s.finalTime=Math.min(48,s.finalTime+dt);
    if(s.finalTime>=48){
      if(!s.endings.includes(s.finish))s.endings.push(s.finish);
      this.done=true;this.save();this.emit('done')
    }
    return
  }
  const booking=s.timer;
  const until=booking?(wrap(booking.slot*300-s.t)||PERIOD):Infinity;
  s.t+=dt;
  if(s.t>=PERIOD){
    s.loop++;s.t=wrap(s.t);s.interrupted=null;s.inserted={};this.snow=.41;
    this.note('midnight','Midnight never came. The same half hour is on again. My notes and recordings survived.');
    this.tell('11:30 PM  ·  The same Saturday, again.')
  }
  if(s.interrupted&&s.t>=s.interrupted.t+12)s.interrupted=null;
  if(this.rec){
    const limit=s.timed===this.rec.id?300:PERIOD;
    this.rec.seconds+=dt;
    if(this.rec.seconds>=limit-1e-7){this.rec.seconds=limit;this.stopRec()}
  }
  if(booking&&until<=dt+1e-9)this.runTimer(booking,Math.max(0,dt-until));
  if(this.pb&&!this.held){
    this.pos+=dt;
    if(this.pos>=this.pb.seconds){
      this.held=true;this.pos=Math.max(0,this.pb.seconds-.001);this.label('Ⅱ  END OF CLIP',1.9);
      this.tell('End of recording  ·  S for live TV')
    }
  }
 }
 frame(){
  const s=this.s,pb=this.pb;
  if(this.choice&&this.line){
    const {t,clip,side}=this.line,connection=connectionAt(t);
    const live={live:s.t,ending:'',endingTime:0,track:null,connection};
    if(connection.cue.at===0){
      const used=Math.max(0,Math.min(clip.seconds-.002,t));
      const original=wrap(clip.t+used),{cue,nextAt}=cueAt(24,original);
      const receipt={side,at:clip.t,held:used<t};
      return {...live,receipt,ch:24,t:original,station:window.Programs237[24],cue,nextAt,
        stamp:idOf(cue,24),age:original-cue.at,gain:sig(24,clip.fine),fine:clip.fine}
    }
    return {...live,...connection,ch:237,station:window.Programs237[237],gain:1,fine:4}
  }
  const t=pb?wrap(pb.t+this.pos):s.t, ch=pb?pb.ch:s.ch, fine=pb?pb.fine:this.trim;
  let {cue,nextAt}=cueAt(ch,t),at=cue.at;
  const insert=pb?pb.inserts.findLast(k=>this.pos>=k.offset&&this.pos-k.offset<12):s.interrupted;
  if(ch===2&&insert){
    cue=window.Intercepts237[insert.kind];
    at=insert.t;nextAt=at+12;
  }
  if(s.finish){
    const index=Math.min(3,Math.floor(s.finalTime/12)),c=window.Endings237[s.finish][index];
    return {ch:237,t:s.finalTime,live:s.t,station:window.Programs237[237],cue:c,nextAt:(index+1)*12,age:s.finalTime-index*12,
      ending:s.finish,endingTime:s.finalTime,gain:1,fine:4,track:null,stamp:idOf(c,237)}
  }
  if(ch===33&&fine===-3){
    at=Math.floor(t/15)*15;
    cue=window.Talkback237[(at/15)%window.Talkback237.length];
    const calls=pb?(pb.tickets||[]).filter(e=>e.offset<=this.pos).slice(-6):s.calls;
    return {ch,t,live:s.t,station:window.Programs237[33],cue,nextAt:at+15,age:t-at,ending:'',endingTime:0,
            gain:sig(ch,fine),fine,track:null,stamp:idOf(cue,ch),calls}
  }
  return {ch,t,live:s.t,station:window.Programs237[ch],cue,nextAt,age:t-at,ending:'',endingTime:0,gain:sig(ch,fine),fine,
    track:ch===16?window.Sound237.track(t):null,stamp:idOf(cue,ch),insert:ch===2&&insert}
 }
}
for(const c of Object.values(window.Intercepts237))c.reactive=true;
// The cutaway continues on the camera clock. Only the off-camera
// dialogue, its captions and the listener's bookmark use this offset.
function dialogue(a){
 if(a.connection)return {...a,...a.connection,gain:1};
 if(!a.station||a.insert||a.ending||a.calls)return a;
 const part=window.Follow237?.[a.ch]?.[a.cue.at];
 if(!part||a.age<part.offset){
   const delay=window.Delays237?.[a.ch]?.[a.cue.at]||0;
   if(!delay)return a;
   return a.age<delay?{...a,cue:{...a.cue,line:''},stamp:'hold'+a.ch+'-'+a.cue.at}:{...a,age:a.age-delay}
 }
 const cue={...a.cue,line:part.line,voice:part.voice};
 return {...a,cue,stamp:idOf(cue,a.ch),age:a.age-part.offset}
}
window.Rack237={Receiver,band,ts,mm,side,clamp,wrap,cueAt,idOf,dialogue,connectionAt};
})();
