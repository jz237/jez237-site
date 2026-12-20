// The Vesper Run. s is distance along the route, x and y are relative to its banked cross-section.
import { maneuver, resetFlight } from './maneuvers.js?v=21';
import { collide, solidOf } from './solids.js?v=21';
export const LIMIT = 4380, CITADEL = 3820;
export const WINGS = [
  {name:'Kestrel', need:0, speed:18, armor:6, width:1, length:1, info:'Balanced handling'},
  {name:'Swift', need:5, speed:24, armor:4, width:0.78, length:1.1, info:'Quick steering'},
  {name:'Manta', need:14, speed:15, armor:9, width:1.29, length:0.88, info:'Heavy shields'},
];
export const clamp = (x,a,b) => Math.max(a, Math.min(x,b));
export function sector(s, branch) {
  if (s < 760) return 'Aurelia Gorge';
  if (s < 1740) return branch < 0 ? 'Thunder Falls' : 'Ember Rift';
  if (s < 2250) return 'Vector Tunnel';
  if (s < 2620) return 'Vesper City';
  if (s < 3170) return 'Cloud Sea';
  if (s < 3540) return 'Midnight Reach';
  if (s < CITADEL) return 'Solaris Ark';
  return 'Core Escape';
}
export function createRun(wing, difficulty) {
  const ship = WINGS[wing], hard = difficulty === 'hard', easy = difficulty === 'easy';
  const max = ship.armor + (easy ? 3 : hard ? -1 : 0);
  const a = { s:0,x:0,y:0,z:0,vx:0,vy:0, bank:0, pitch:0, time:0, hp:max, max, inv:2, score:0,
    branch:0, wing, rings:0, kills:0, pulse:2, pulseCd:0, cd:0, speed:32, phase:'run',
    enemies:[], targets:[], shots:[], hoops:[], hazards:[], view:'auto', wanted:'chase', side:0, top:0, eye:0, fx:[],
    message:'FLY THROUGH THE GOLD RINGS', ttl:3.4, lock:null, rear:0, hit:0, flash:0, alert:0 };
  resetFlight(a);
  const event = (kind,x,y,s,size=1)=>a.fx.push({kind,x,y,s,size});
  const say = (msg,time=2.4)=>{a.message=msg; a.ttl=time;};
  const burst = (obj,k=1)=>event('burst',obj.x,obj.y,obj.s,k);
  let wave=160, waveN=0, nextRing=88, ringN=0, nextHazard=388, hazardN=0, fireT=2.6, salvo=0;
  const hp = hard ? 11 : easy ? 5 : 8;
  for (let i=0;i<3;i++) a.targets.push({x:(i-1)*8,y:i===1?4:-2.3,s:CITADEL-9, hp,max:hp,id:i});
  a.targets.push({x:0,y:0,s:CITADEL-5,hp:hp*2,max:hp*2,id:3,core:true});
  const shot = (e, spread=0)=>{
    const dz = a.s - e.s;
    const v = hard ? 32 : easy ? 18 : 24;
    const t = Math.max(0.45, Math.abs(dz) / (dz>0 ? v : v + a.speed));
    a.shots.push({ x:e.x,y:e.y,s:e.s, vx:(a.x-e.x+spread)/t,vy:(a.y-e.y)/t,vs:dz>0 ? a.speed+v : -v,foe:true,life:4 });
  };
  const hit = (solid=false)=>{
    if (a.inv>0 || (!solid && a.rolling>0.1)) return;
    a.hp--; a.inv=easy?2.3:1.65; a.hit=1; event('hurt',a.x,a.y,a.s);
    if (!a.hp) {a.phase='lost'; burst(a,2);}
  };
  const near=(e,r)=>Math.hypot((e.x-a.x)*(1-a.side),e.y-a.y)<r;
  // Recover at the last sector entrance without replaying a fork or spawning
  // every missed wave on the same frame. The new attempt starts a fresh score.
  function recover(s,branch){
    a.s=s; a.time=s/32; a.branch=branch;
    a.inv=4; a.eye=s===1800?1:0; a.side=s===2690?1:0;
    wave=s+120; waveN=Math.floor(s/186); nextRing=s+85;
    nextHazard=s+155; hazardN=Math.floor(s/110);
    say('REJOINED  ·  '+sector(s,branch).toUpperCase());
  }
  function setView() {
    const list=['auto','chase','cockpit','top'];
    a.view=list[(list.indexOf(a.view)+1)%list.length];
    say(({auto:'AUTO',chase:'CHASE',cockpit:'COCKPIT',top:'OVERHEAD',side:'SIDE FLIGHT'})[a.view],1.1);
  }
  function step(dt, inp) {
    if (a.phase==='won'||a.phase==='lost') return;
    const prev=a.s, boss=a.phase==='boss';
    a.time+=dt;
    for (const k of ['inv','cd','ttl','pulseCd','rear','alert']) a[k]=Math.max(0,a[k]-dt);
    a.hit=Math.max(0,a.hit-dt*2.5); a.flash=Math.max(0,a.flash-dt*2.7);
    let wanted=a.view==='auto'?(a.s>1745&&a.s<2230?'cockpit':a.s>2640&&a.s<3140?'side':'chase'):a.view;
    if(wanted==='top' && ((a.s>1660 && a.s<2260)||a.s>3490))wanted='chase';
    if (a.s>3490 && a.s<3900 && (wanted==='top'||wanted==='side')) wanted='chase';
    a.wanted=wanted;
    const move=(n,yes,speed)=>clamp(a[n]+(yes?1:-1)*dt*speed,0,1);
    a.eye=move('eye',wanted==='cockpit' && !a.side && !a.top,0.82);
    a.side=move('side',wanted==='side' && !a.eye && !a.top,0.61);
    a.top=move('top',wanted==='top' && !a.eye && !a.side,0.67);
    const lastThrust=a.thrust, rolling=a.rolling;
    const roll=maneuver(a,inp,dt,true,!boss);
    if (!rolling && a.rolling)event('roll');
    if (lastThrust<.4 && a.thrust>=.4)event('boost');
    const steering=ship.speed*(1+a.thrust*0.16);
    const k=1-Math.exp(-dt*11);
    a.vx+=(inp.mx*steering+roll-a.vx)*k;
    a.vy+=(-inp.mz*steering*0.74-a.vy)*k;
    // In the broadside section, horizontal input moves along the course.
    a.z+=(a.side*inp.mx*8-a.z)*Math.min(1,dt*4.5);
    a.x=clamp(a.x+a.vx*dt*(1-a.side),-11.2,11.2)*(1-dt*a.side*5);
    a.y=clamp(a.y+a.vy*dt,-5.1,5.1);
    a.bank+=(-a.vx*0.032-a.bank)*k;
    a.pitch+=(a.vy*0.016-a.pitch)*k;
    a.knock=Math.max(0,(a.knock||0)-dt);a.jolt=Math.max(0,(a.jolt||0)-dt*2.4);
    a.speed=boss ? 0 : (a.s>3710 && a.s<3750 ? 19 : 32)*(1+0.92*a.thrust)*(1-.55*Math.min(1,a.knock*2));
    a.s+=dt*a.speed;
    // v5.5: obstacles are solid (not in the broadside section, where the course is seen from the side).
    if(a.side<.5)collide(a,a.hazards,prev,dt,(h,o)=>{
      a.knock=.5;hit(true);
      a.fx.push({kind:'scrape',x:o.shape==='bar'?a.x:(a.x+(o.x??a.x))/2,y:o.shape==='col'?a.y:(a.y+(o.y??a.y))/2,s:a.s+1.8,size:1});
    },ship.width);
    const crossed=n=>prev<n && a.s>=n;
    if(crossed(580))say('FORK   ←  THUNDER FALLS    /    EMBER RIFT  →',5.5);
    if(crossed(760)) {
      a.branch=a.x<0?-1:1;
      say(a.branch<0?'THUNDER FALLS  ·  AVOID LIGHTNING':'EMBER RIFT  ·  DODGE THE FLARES');
    }
    if(crossed(1695))say('VECTOR TUNNEL  ·  CLEAR THE GATES');
    if(crossed(2240))say('VESPER CITY  ·  NIGHTFALL');
    if(crossed(2590))say('CLOUD SEA  ·  INTERCEPTORS');
    if(crossed(3480))say('SOLARIS ARK  ·  BREAK THE THREE LOCKS',4);
    if(crossed(3750)) {a.phase='boss';a.s=3750;a.enemies=[];a.shots=[];event('boss');}
    if(crossed(3850))say('REACTOR BREACH  ·  BOOST CLEAR');
    if(a.s>=LIMIT) { a.phase='won'; a.score+=2500+a.hp*300; event('win'); return; }
    // Rings are laid out in connected slaloms. A clean line recharges the craft.
    if(a.s+165>nextRing && nextRing<3500) {
      const n=ringN++;
      a.hoops.push({s:nextRing,x:n<1?0:Math.sin(n*0.95)*7.2,y:Math.sin(n*1.24)*3.4});
      nextRing+=82;
    }
    for(const r of a.hoops){
      if(r.checked || a.s+a.z<r.s) continue;
      r.checked=true;
      if(!near(r,3.45)) continue;
      r.got=true;a.score+=250;a.rings++;a.fuel=Math.min(1,a.fuel+0.38);event('ring',r.x,r.y,r.s);
      if(a.rings%3===0){a.hp=Math.min(a.max,a.hp+1);a.pulse=Math.min(4,a.pulse+1);say('SHIELD +1   ·   PULSE +1',1.2);}
    }
    a.hoops=a.hoops.filter(r=>!r.got && r.s>a.s-20);
    if (a.s+155>nextHazard && nextHazard<4320) {
      const d=nextHazard,n=hazardN++;
      const fork=d>930 && d<1620;
      const type=fork?(a.branch===-1?'bolt':'fire'):d>3800?'debris':d>1750&&d<2250?'gate':'spire';
      if((d<3520||d>3900) && (d<2590||d>3170)) {
        a.hazards.push({s:d,x:type==='gate'?0:(n%2?-1:1)*(3+Math.sin(n*7)*3),y:type==='gate'?(n%2?-2:2):0,type});
      }
      nextHazard+=d>3800?72:fork?87:122;
    }
    for(const h of a.hazards){
      if(crossed(h.s)){
        if(!solidOf(h)&&Math.abs(h.x-a.x)<(h.type==='bolt'?2.1:2.8)) hit();
        if(h.type==='debris') burst(h,1.5);
      }
    }
    a.hazards=a.hazards.filter(h=>h.s>a.s-24);
    if(a.s>=wave && a.s<3440) {
      const n=waveN++, rear=n%3===1, num=rear?2:(a.branch===1&&a.s<1700?4:3);
      for(let i=0;i<num;i++){
        const lane=(i-(num-1)/2)*6, y=Math.sin(n*2+i)*3;
        a.enemies.push({x:lane,y,s:a.s+(rear?-26-i*5:108+i*6),lane,y0:y,phase:n+i*2,age:0,
          rear, fired:false,hp:hard?4:2, fire:1.1+i*0.32,kind:rear?'interceptor':n%2?'gunship':'escort'});
      }
      if(rear){a.rear=3;event('warning');}
      wave+=hard?152:easy?226:186;
    }
    for(const e of a.enemies){
      e.age+=dt; e.fire-=dt;
      const d=e.s-a.s;
      if(e.rear){
        if(e.age<1.45){
          e.x+=clamp(a.x-e.x,-4,4)*dt*0.6;
          e.s+=dt*(a.speed+10);
          if(e.age>0.65&&!e.fired){shot(e);e.fired=true;}
        } else if(e.age<3.55){
          e.x+=(Math.sign(e.lane)*8-e.x)*dt*2.5;
          e.s+=dt*(a.speed+23);
        } else e.s+=dt*(a.speed-16-a.thrust*15);
      } else {
        e.s-=dt*6; e.x=e.lane+Math.sin(e.age*1.7+e.phase)*3;
      }
      e.y=e.y0+Math.cos(e.phase+e.age*2)*1.45;
      if(d>12&&d<82&&e.fire<=0){shot(e);e.fire=hard?1.15:1.85;}
      if(Math.abs(d-a.z)<2 && near(e,2.2)){hit();e.dead=true;burst(e);}
    }
    a.enemies=a.enemies.filter(e=>!e.dead&&e.s>a.s-45 && e.age<9);
    for(const d of [2310,2490,3270,3440]) if(crossed(d-49))event('tower',d%4===2?-15:15,5,d);
    const locks=a.targets.filter(e=>!e.core && e.hp>0);
    const active=locks.length?locks:[a.targets[3]];
    if(boss) {
      fireT-=dt;
      if(fireT<=0){
        const e=active[salvo++%active.length];
        for(const dx of [-5,0,5])shot(e,dx);
        fireT=locks.length?(hard?1.6:2.2):1.3;
        event('salvo',e.x,e.y,e.s);
      }
    }
    const targets=a.enemies.slice();
    if(a.s>3650 && a.phase!=='escape')targets.push(...active);
    let best=Infinity;a.lock=null;
    for(const e of targets) {
      const d=e.s-a.s, off=Math.hypot((e.x-a.x)*(1-a.side),e.y-a.y);
      if(d>a.z+1 && d<110 && off<(e.id!=null?4.6:5.4) && off+d*0.021<best){
        a.lock=e;best=off+d*0.021;
      }
    }
    if(inp.fire && !a.cd){
      const e=a.lock, t=e?clamp((e.s-a.s)/172,0.06,0.8):1;
      a.shots.push({s:a.s+a.z+2,x:a.x,y:a.y,vx:e?(e.x-a.x)/t:0,vy:e?(e.y-a.y)/t:0,vs:172,life:0.85});
      event('gun');a.cd=0.105;
    }
    if(inp.special && a.pulse && !a.pulseCd){
      a.pulse--;a.pulseCd=1.1;a.inv=1.25;a.flash=0.75;
      a.shots=a.shots.filter(b=>!b.foe);
      for(const e of a.enemies){burst(e);a.score+=180;a.kills++;}
      a.enemies=[];targets.splice(0,targets.filter(t=>t.id==null).length);event('pulse');
    }
    for(const b of a.shots) {
      b.life-=dt;b.s+=b.vs*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
      if(b.foe){
        if(Math.abs(b.s-a.s-a.z)<1.45 && near(b,1.48)){hit();b.life=0;}
      }else for(const e of targets){
        if(e.dead || e.hp<=0 || Math.abs(b.s-e.s)>2.4 || Math.hypot((e.x-b.x)*(1-a.side),e.y-b.y)>(e.id!=null?3.5:2.25)) continue;
        b.life=0;
        if(--e.hp<=0){
          burst(e,e.id!=null?2.5:1); e.dead=true;a.kills++;a.score+=e.id!=null?1200:300;
          if(e.core){a.phase='escape';a.flash=1;event('collapse',0,0,CITADEL);say('ARK FALLING  ·  FLY THROUGH');a.shots=[];a.inv=3;}
          else if(e.id!=null && locks.length===1) say('CORE EXPOSED  ·  CENTER YOUR FIRE');
        } else event('spark',e.x,e.y,e.s);
        break;
      }
    }
    if (!a.hp) a.phase='lost';
    a.shots=a.shots.filter(b=>b.life>0);
    for(const d of [324,1270,2360,3340,3920,4080,4230]) if(crossed(d-13))event('bridge',0,7,d);
  }
  return {a,step,setView,recover};
}
