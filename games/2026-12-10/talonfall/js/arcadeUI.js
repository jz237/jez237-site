import { createRun, sector, LIMIT, WINGS } from './arcade.js?v=14';
import { createArcadeScene, hangar } from './gfx/arcadeScene.js?v=14';

const $=id=>document.getElementById(id);
const SAVE='talonfall.vesper.v1';
const cyan='#82fffb',gold='#ffc567',bg='#031124dc';
export function setupArcade(host,audio,input,options,enter,exit){
  let scene,run,acc=0,paused=false,boost=false,roll=false,pulse=false,ended=false;
  let meta={rings:0,record:0,wing:0,paint:0};
  try {Object.assign(meta,JSON.parse(localStorage.getItem(SAVE)||'{}'));}catch{}
  function save(){try{localStorage.setItem(SAVE,JSON.stringify(meta));}catch{}}
  const overlay=$('av-flight'), modal=$('av-modal'), canvas=$('av-glass'),g=canvas.getContext('2d');
  if(!WINGS[meta.wing]||!Number.isSafeInteger(meta.rings)||meta.rings<0||meta.rings<WINGS[meta.wing].need)meta.wing=0;
  if(!Number.isSafeInteger(meta.rings)||meta.rings<0)meta.rings=0;
  if(!Number.isSafeInteger(meta.record)||meta.record<0)meta.record=0;
  if(!Number.isInteger(meta.paint)||meta.paint<0||meta.paint>3)meta.paint=0;
  function open(){
    modal.hidden=false;
    $('av-record').textContent=meta.rings+' RINGS  /  BEST '+meta.record.toLocaleString();
    $('av-wings').replaceChildren();
    WINGS.forEach((w,i)=>{
      const b=document.createElement('button'),locked=meta.rings<w.need;
      b.disabled=locked;b.setAttribute('aria-pressed',meta.wing===i);
      b.innerHTML='<strong>'+w.name.toUpperCase()+'</strong><span>'+(locked?'Unlock at '+w.need+' rings':w.info)+'</span>';
      b.onclick=()=>{meta.wing=i;save();open();};$('av-wings').append(b);
    });
    $('av-paints').querySelectorAll('button').forEach((el,i)=>{
      el.setAttribute('aria-pressed',meta.paint===i);
      el.onclick=()=>{meta.paint=i;save();open();};
    });
    const key=n=>options().keymap[n].replace('Key','').toUpperCase();
    $('av-guide').textContent=input.isTouchDevice?'Drag to steer and climb. Guns fire automatically. Tap Roll to evade, Pulse to clear fire or hold Boost.':
      'WASD or arrows to steer and climb. Hold '+key('fire')+' to fire and '+key('boost')+' to boost. Double-tap left or right to roll. '+key('special')+' releases a pulse.';
  }
  function start(rejoin=false){
    const last=run?.a;
    audio.unlock();audio.playUiClick();enter();modal.hidden=true;overlay.hidden=false;
    $('av-panel').hidden=true;$('av-touch').hidden=!input.isTouchDevice;
    input.requestWakeLock();audio.setMusicMuffled(false);audio.ensureActMusic(1,false);
    if(!scene)scene=createArcadeScene(host,audio);
    run=createRun(meta.wing,options().difficulty);
    if(rejoin===true && last)run.recover(checkpoint(last.s),last.branch);
    run.a.view=['top','chase','cockpit'].includes(options().view)?options().view:'auto';
    acc=0;paused=ended=roll=boost=pulse=false;
    $('av-launch').blur();
  }
  function checkpoint(s){ return [3500,2690,2250,1800,825,0].find(d=>s>=d); }
  function panel(title,line){
    $('av-panel').hidden=false;
    $('av-result').textContent=title;
    $('av-summary').textContent=line;
    $('av-resume').hidden=ended;
    $('av-loadout').hidden=!ended;
    $('av-continue').hidden=run.a.phase!=='lost'||!checkpoint(run.a.s);
  }
  function pause(auto=false){
    if(!run||ended||auto&&paused)return;
    paused=!paused;boost=false;roll=pulse=false;audio.setMusicMuffled(paused);
    if(paused)panel('FLIGHT PAUSED',sector(run.a.s,run.a.branch)+'  ·  '+Math.round(100*run.a.s/LIMIT)+'%');
    else $('av-panel').hidden=true;
  }
  function leave(){
    run=null;overlay.hidden=true;boost=false;audio.setMusicMuffled(false);exit();
  }
  function change(){if(run&&!paused&&!ended)run.setView();}
  $('btn-arcade').onclick=open;$('av-launch').onclick=start;
  $('av-resume').onclick=()=>pause();$('av-pause').onclick=()=>pause();
  $('av-continue').onclick=()=>start(true);
  $('av-quit').onclick=leave;$('av-retry').onclick=start;$('av-view').onclick=change;
  $('av-loadout').onclick=()=>{leave();open();};
  $('av-boost').onpointerdown=e=>{boost=true;e.target.setPointerCapture(e.pointerId);};
  $('av-boost').onlostpointercapture=$('av-boost').onpointercancel=$('av-boost').onpointerup=()=>{boost=false;};
  $('av-roll').onpointerdown=()=>{roll=true;};$('av-pulse').onpointerdown=()=>{pulse=true;};
  const text=(str,x,y,size=12,color='white',align='center')=>{
    g.font='bold '+size+'px Consolas,monospace';g.fillStyle=color;g.textAlign=align;g.fillText(str,x,y);
  };
  function hud(a,project){
    const w=innerWidth,h=innerHeight,tiny=w<700,short=h<510,c=w/2,scale=Math.min(1.5,devicePixelRatio);
    if(canvas.width!==Math.round(w*scale)||canvas.height!==Math.round(h*scale)){
      canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
    }
    g.setTransform(scale,0,0,scale,0,0);g.clearRect(0,0,w,h);
    if(a.eye>.5){
      g.save();g.globalAlpha=(a.eye-.5)*2;
      for(const side of [-1,1]){
        g.save();g.translate(side===1?0:w,0);g.scale(side,1);
        g.beginPath();g.moveTo(.21*w,-12);g.quadraticCurveTo(-w*.15,h*.27,w*.1,h*.79);
        for(const [s,col] of [[.043,'#0a1324'],[.026,'#456075'],[.015,'#07101b']]){
          g.lineWidth=Math.min(h,w)*s;g.strokeStyle=col;g.stroke();
        }
        g.beginPath();g.moveTo(0,h*.65);g.lineTo(w*.15,h*.81);g.lineTo(c+1,h*.94);g.lineTo(c+1,h);g.lineTo(0,h);
        g.fillStyle='#091423';g.fill();g.strokeStyle='#4a697a';g.lineWidth=3;g.stroke();g.restore();
      }
      // A moving artificial horizon and route-relative instruments sit on the glareshield.
      if(!tiny&&!short){
        const y=h-40;
        g.fillStyle='#06121c';g.strokeStyle='#44617a';g.lineWidth=2;
        g.beginPath();g.moveTo(c-162,h);g.lineTo(c-148,h-59);g.lineTo(c-45,h-65);
        g.lineTo(c-28,h-79);g.lineTo(c+28,h-79);g.lineTo(c+45,h-65);
        g.lineTo(c+148,h-59);g.lineTo(c+162,h);g.fill();g.stroke();
        text('SPEED',c-94,y,10,cyan);text(Math.round(a.speed*3.6)+' KM/H',c-94,y+22,15);
        text('ALTITUDE',c+94,y,10,cyan);text((a.y+8).toFixed(1)+' M',c+94,y+22,15);
        g.save();g.translate(c,y+2);
        g.beginPath();g.arc(0,0,31,0,Math.PI*2);g.strokeStyle='#468495';g.stroke();g.clip();
        g.fillStyle='#103455';g.fillRect(-33,-33,66,66);
        g.rotate(a.bank+a.rollAngle);g.translate(0,a.pitch*46);
        g.fillStyle='#653c25';g.fillRect(-33,0,66,66);
        g.fillStyle=cyan;g.fillRect(-33,-1,66,2);
        for(const dy of [-18,-9,9,18])g.fillRect(-7,dy,14,1);
        g.restore();
        g.fillStyle=gold;for(const dx of [-21,7])g.fillRect(c+dx,y,14,3);
      }
      g.restore();
    }
    const bar=(x,y,width,value,col)=>{g.fillStyle='#ffffff3d';g.fillRect(x,y,width,4);g.fillStyle=col;g.fillRect(x,y,width*Math.max(0,Math.min(1,value)),4);};
    const label=sector(a.s,a.branch).toUpperCase(),pct=Math.floor(a.s*100/LIMIT);
    g.fillStyle=bg;g.fillRect(9,9,tiny?105:165,50);
    text(a.score.toLocaleString(),20,30,18,'white','left');
    text('◯ '+a.rings+(a.rings===1?' RING':' RINGS'),20,49,11,gold,'left');
    const middle=tiny?Math.min(180,w-140):282,mid=tiny?w/2+5:c;
    const yy=w<490?65:10;
    g.fillStyle=bg;g.fillRect(mid-middle/2,yy,middle,45);
    text(label,mid,yy+17,tiny?12:15);
    text(a.wanted.toUpperCase()+'  /  '+pct+'%',mid,yy+33,11,cyan);
    bar(mid-middle/2,yy+41,middle,a.s/LIMIT,cyan);
    const pad=tiny?10:18, card=tiny?149:209,b=h-77;
    g.fillStyle=bg;g.fillRect(pad,b,card,65);
    text('SHIELD  '+a.hp+'/'+a.max,pad+10,b+16,11,'white','left');
    text('◈ '+a.pulse,pad+card-12,b+16,12,gold,'right');
    bar(pad+10,b+22,card-20,a.hp/a.max,a.hp>2?cyan:'#ff644e');
    text(a.hot?'COOLING':a.thrust>.1?'AFTERBURNER':'BOOST',pad+10,b+43,11,gold,'left');
    text(a.rollCd?'R '+a.rollCd.toFixed(1):'ROLL',pad+card-11,b+43,11,cyan,'right');
    bar(pad+10,b+50,card-20,a.fuel,gold);
    const tag=(s,y,color)=>{
      const size=Math.min(short?12:15,(w-36)/(.63*s.length)),bw=size*s.length*.63+20;
      g.fillStyle=bg;g.fillRect(c-bw/2,y-18,bw,27);text(s,c,y,size,color);
    };
    if(a.s>580 && a.s<760){
      tag(a.x<0?'◀  THUNDER FALLS':'EMBER RIFT  ▶',tiny?h*.72:h-(short?82:111),a.x<0?cyan:gold);
    }
    if(a.ttl>0)tag(a.message,w<490?136:short?81:98,gold);
    if(a.rear>0 && !(a.s>580&&a.s<760))tag('◀  REAR ATTACK  ·  ROLL  ▶',tiny?h*.72:h-(short?81:109),'#ff977e');
    const hazard=a.hazards.find(o=>o.s>a.s && o.s-a.s<Math.max(35,a.speed*1.25));
    const danger=hazard && (hazard.type==='gate'?Math.abs(hazard.y-a.y)<1.65:Math.abs(hazard.x-a.x)<2.9);
    if(danger && !a.rolling && a.inv<.3){
      const prompt=hazard.type==='gate'?(hazard.y<0?'▲ CLIMB':'▼ DIVE'):(hazard.x<0?'EVADE ▶':'◀ EVADE');
      tag(prompt,Math.max(h*.27,short?112:165),'#ff9881');
    }
    const blip=(p,r,col)=>{
      if(p.z>1||p.z<-1)return;
      const x=(p.x+1)*c,y=(1-p.y)*h*.5;
      g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.strokeStyle='#021020';g.lineWidth=3.6;g.stroke();
      g.strokeStyle=col;g.lineWidth=1.65;g.stroke();
    };
    const shotPoint=project(a.x,a.y,a.s+a.z+(a.side>.5?14:38));
    blip(shotPoint,8,cyan);
    if(a.lock && !a.lock.dead) blip(project(a.lock.x,a.lock.y,a.lock.s),17,gold);
    if(a.phase==='boss' && a.ttl<=0) {
      const n=a.targets.slice(0,3).filter(t=>t.hp>0).length;
      tag(n ? 'ALIGN WITH GOLD TARGETS  ·  '+n+' LEFT' : 'CORE EXPOSED', w<490?138:short?84:97, gold);
    }
    if(a.s>3650 && a.phase!=='escape' && a.phase!=='won'){
      const targets=a.targets.slice(0,3).some(t=>t.hp>0)?a.targets.slice(0,3):[a.targets[3]];
      for(const e of targets)if(e.hp>0){
        const p=project(e.x,e.y,e.s),x=(p.x+1)*c,y=(1-p.y)*h*.5;
        bar(x-19,y-27,38,e.hp/e.max,gold);
      }
    }
    // A cross-section display gives an unambiguous steering reference through bends.
    const wide=!tiny&&!short&&!input.isTouchDevice;
    const rw=wide?164:99,rh=rw*.52,rx=wide?w-rw-22:pad,ry=wide?h-rh-20:b-rh-8;
    g.fillStyle=bg;g.fillRect(rx,ry,rw,rh);
    g.save();g.translate(rx+rw/2,ry+rh/2);
    g.strokeStyle='#559aaf8c';g.lineWidth=1;g.beginPath();
    g.rect(-rw*.5,-rh*.5,rw,rh);
    g.moveTo(-rw/2,0);g.lineTo(rw/2,0);g.moveTo(0,-rh/2);g.lineTo(0,rh/2);g.stroke();
    const plot=(e,col,r)=>{
      g.beginPath();g.arc(e.x*rw/26,-e.y*rh/13,r,0,Math.PI*2);g.fillStyle=col;g.fill();
    };
    for(const h of a.hazards)if(h.s>a.s && h.s<a.s+48){
      g.fillStyle='#ff46384d';
      if(h.type==='gate')g.fillRect(-rw/2,-(h.y+1.5)*rh/13,rw,rh*3/13);
      else g.fillRect((h.x-2.6)*rw/26,-rh/2,5.2*rw/26,rh);
    }
    for(const e of a.enemies)if(e.s>a.s-24)plot(e,e.s<a.s?'#ff4270':'#ff8870',3);
    for(const e of a.shots)if(e.foe&&Math.abs(e.s-a.s)<28)plot(e,'#ff4ca5',2);
    const next=a.hoops.find(r=>!r.checked);
    if(next)plot(next,gold,4);
    if(a.phase==='boss')for(const e of a.targets)if(e.hp>0&&(!e.core||a.targets.slice(0,3).every(t=>t.hp<=0)))plot(e,gold,5);
    plot(a,cyan,4);g.restore();
  }
  function tick(dt){
    if(!run||paused||ended)return;
    const a=run.a;
    acc+=dt;
    while(acc>=1/60&&!ended&&!paused){
      const i=input.poll(false,true)[0];
      i.fire ||= input.isTouchDevice;i.boost ||= boost||i.hold;i.roll ||= roll;i.special ||= pulse;
      roll=pulse=false;
      run.step(1/60,i);acc-=1/60;
      if(a.phase==='won'||a.phase==='lost'){
        ended=true;const before=meta.rings;meta.rings+=a.rings;meta.record=Math.max(meta.record,a.score);save();
        audio.playTrack(a.phase==='won'?'victory':'gameover');
        const unlocked=WINGS.filter(w=>before<w.need&&meta.rings>=w.need).map(w=>w.name+' unlocked');
        panel(a.phase==='won'?'ARK CLEARED':'FLIGHT ENDED',[a.score.toLocaleString()+' points',a.rings+' rings',a.kills+' destroyed',...unlocked].join('  ·  '));
      }
    }
    hud(a,scene.render(a,dt,meta.paint,options()));
  }
  let drawPreview;
  function preview(dt){
    if(modal.hidden)return;
    drawPreview ||= hangar(host,$('av-preview'));
    drawPreview(dt,meta.wing,meta.paint);
  }
  return {tick,pause,change,preview,getRun:()=>run};
}
