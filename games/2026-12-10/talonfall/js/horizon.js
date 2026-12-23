// Ocean to Orbit. The flight recorder and time-trial ghost use fixed simulation ticks.
import { WINGS, clamp } from './arcade.js?v=21';
import { maneuver, resetFlight } from './maneuvers.js?v=21';
import { collide, solidOf } from './solids.js?v=21';

export const FINISH=5200;
export const MODES={
  story:['Campaign','Rescue pilots, escort the convoy and breach the Helix. Steer left at the fork to dive, or right to fly through the city.'],
  free:['Free flight','Explore a sector with no enemies or damage. Hold the brake to hover. Use Skip to visit the next sector.'],
  trial:['Time trial','Beat your best ghost. Every missed ring adds two seconds. Look for the cyan shortcut at the coast.'],
  endless:['Endless','Fly new island chains and canyons each run. Every kilometre brings faster traffic and tighter gaps.'],
  survival:['Survival','Stop raiders before they reach the fleet. Defeat an ace to recover one ship. Every third ring restores a shield and a pulse.']
};
export const CHAPTERS=[[0,'Carrier launch'],[880,'Pearl Trench'],[880,'Port Meridian'],[1750,'Stormwall'],[2660,'Orbital belt'],[3620,'Helix station'],[4390,'Reentry']];
export const GEAR=[['Standard','Factory loadout',0],['Vector','Longer boost',4],['Titan','Armor +3',9],['Aegis','Pulse repairs shield',15],['Echo','Twin pulse charge',24]];
export const RANKS=['Cadet','Ensign','Lieutenant','Commander','Captain','Admiral'];
export const rank=x=>RANKS.filter((_,i)=>x>=[0,10,30,60,100,160][i]).at(-1);
export const clock=t=>{
  const cs=Math.round(t*100);
  return Math.floor(cs/6000)+':'+(cs%6000/100).toFixed(2).padStart(5,'0');
};
const {sin,cos,abs,hypot}=Math;
export function region(a){
  if(a.loop)return (a.mode==='survival'?'Wave '+Math.max(1,a.wave):'Chain '+(1+Math.floor(a.s/1000)));
  const d=a.s;
  if(a.secret&&d>1330&&d<1660)return 'Prism channel';
  return d<200?'CV Meridian':d<815?'Coral Strait':d<1700?a.branch<0?'Pearl Trench':'Port Meridian':
    d<2200?'Stormwall':d<2600?'Stratosphere':d<3050?'Orbital belt':d<3450?'Inversion arch':
    d<4310?'Helix station':d<4800?'Reentry':'Carrier approach';
}
export function createHorizon(config){
  const {wing=0,mode='story',difficulty='normal',gear=0,seed=1,chapter=0}=config;
  const free=mode==='free', trial=mode==='trial', story=mode==='story', survival=mode==='survival';
  const loop=survival||mode==='endless', combat=story||loop;
  const ship=WINGS[wing], hard=difficulty==='hard', easy=difficulty==='easy';
  const max=ship.armor+(easy?5:hard?0:2)+(gear===2?3:0);
  const a={horizon:true,config,mode,wing,seed,loop,combat,phase:'run',s:0,x:0,y:0,z:0,vx:0,vy:0,bank:0,pitch:0,
    branch:0,speed:32,time:0,ticks:0,score:0,hp:max,max,inv:3,pulse:3,pulseCd:0,rings:0,kills:0,wave:0,
    eye:0,top:0,side:0,view:'auto',wanted:'chase',lock:null,rear:0,hit:0,flash:0,hoops:[],hazards:[],enemies:[],shots:[],targets:[],fx:[],
    ttl:0,message:'',rescued:0,convoy:5,aceWins:0,miss:0,secret: false, wingman:null,crash:0,slow:0,scars:[],sub:0,landing:false,
    brake:false,record:[],ghost:[],hits:0,fireCount:0,damage:0};
  resetFlight(a);
  let ring=135,n=0,wave=245,danger=327,gun=0,support=0,salvo=0,cool=0;
  let rng=seed>>>0;
  function random(){rng=(Math.imul(1664525,rng)+1013904223)>>>0;return rng/4294967296;}
  const tell=(msg,t=2.8)=>{a.message=msg;a.ttl=t;};
  const effect=(kind,o=a,size=1)=>a.fx.push({kind,x:o.x,y:o.y,s:o.s,size});
  const near=(o,r)=>hypot(o.x-a.x,o.y-a.y)<r;
  const hurt=(solid=false)=>{
    if(free||a.inv>0||(!solid&&a.rolling>.1))return;
    a.inv=easy?2.5:1.9;a.hit=1;effect('hurt');a.damage++;
    if(trial){a.miss++;tell('COLLISION   +2 SEC',1.1);return;}
    if(--a.hp<=0){a.phase='lost';effect('burst',a,2);}
  };
  const scar=o=>{
    effect('tower',o,1.5);a.scars.push({...o,at:a.time});
  };
  function seek(i,branch){
    a.s=CHAPTERS[i][0];a.branch=i===1?-1:i===2?1:branch||0;
    a.sub=i===1?1:0;a.inv=4;
    a.hoops=[];a.enemies=[];a.hazards=[];a.shots=[];a.targets=[];a.scars=[];
    n=Math.round(a.s/90);ring=a.s+92;danger=a.s+151;wave=a.s+98;
    if(i===1||i===2){ring=945;n=9;}
    a.secret=false;a.x=0;a.y=0;a.vx=0;a.vy=0;
    a.eye=0;a.top=0;a.fly=0;
    tell(CHAPTERS[i][1].toUpperCase());
  }
  if(config.restart)seek(config.restart,config.branch);
  else if(free&&chapter)seek(chapter);
  else tell(free?'FREE FLIGHT   ·   HOLD BRAKE TO HOVER':trial?'TIME TRIAL   ·   THREAD THE RINGS':loop?'STAY AIRBORNE   ·   COLLECT GOLD RINGS':'MERIDIAN   /   CLEARED FOR LAUNCH');
  function setView(){
    const list=['auto','chase','cockpit','top','flyby'];
    a.view=list[(list.indexOf(a.view)+1)%list.length];tell(a.view.toUpperCase(),1);
  }
  function skip(){
    if(free)seek(a.s<815?1:a.s<1700&&a.branch<0?2:a.s<1700?3:a.s<2600?4:a.s<3530?5:a.s<4310?6:0);
  }
  function formation(){
    const ace=loop?(a.wave+1)%5===0:a.wave===2||a.wave===7||a.wave===11;
    const pattern=a.wave++%3;
    const count=ace?1:loop?Math.min(6,2+Math.floor(a.wave/3)):3;
    const enemy=ace?(a.aceWins%2?'VEX':'ROOK'):'';
    if(ace)tell(enemy+(enemy==='ROOK'?'   /   TRY TO KEEP UP':'   /   I OWN THE SKY'));
    for(let j=0;j<count;j++){
      const lane=(j-(count-1)/2)*Math.min(6,19/count);
      a.enemies.push({lane,x:lane,y:0,age:0,s:a.s+100+abs(lane),kind:ace?'gunship':pattern?'interceptor':'escort',
        ace:enemy,hp:ace?12:hard?4:2,fire:.65+j*.19,p:random()*6,pattern});
    }
    wave=a.s+(loop?Math.max(survival?75:118,(survival?148:195)-a.wave*3):249);
  }
  function aimShot(o,offset){
    const v=hard?33:23, t=Math.max(.25,(o.s-a.s)/(v+a.speed));
    a.shots.push({s:o.s,x:o.x,y:o.y,vx:(a.x-o.x+offset)/t,vy:(a.y-o.y)/t,vs:-v,foe:true,life:4});
  }
  function strike(o,points){
    if(o.dead)return;
    o.hp-=points;
    if(o.hp>0){effect('spark',o,.45);return;}
    o.dead=true;effect('burst',o,o.ace||o.node?2.4:1);
    a.score+=o.ace||o.node?1500:260;a.kills++;
    if(o.ace){if(survival)a.convoy=Math.min(5,a.convoy+1);a.aceWins++;tell(o.ace+'   /   DISENGAGING',1.45);}
    if(o.structure)scar(o);
    if(o.node&&a.targets.every(t=>t.dead)){
      a.shots=[];a.inv=3;a.phase='run';a.flash=.8;
      if(o.core){
        a.crash=a.time;a.slow=1.1;effect('collapse',o,4);tell('HELIX DOWN   ·   RETURN TO MERIDIAN',3.7);
      }else tell('FLY UNDER THE HULL   ·   FIND THE CORE',3);
    }
  }
  function engage(core){
    a.s=core?4010:3630;a.phase='duel';a.shots=[];a.enemies=[];cool=1.9;
    a.targets=(core?[[0,0]]:[[-8,-2],[8,2]]).map(([x,y])=>{
      const hp=(hard?11:easy?5:7)*(core?2:1);
      return {x,y,hp,max:hp,s:a.s+62,node:true,core};
    });
    effect('boss');tell(core?'FIRE INTO THE CORE':'MATCH ALTITUDE   ·   BREAK BOTH RELAYS');
  }
  function step(dt,inp){
    if(a.phase==='won'||a.phase==='lost')return;
    a.ticks++;a.time=a.ticks/60;
    for(const k of ['inv','ttl','pulseCd','slow','rear'])a[k]=Math.max(0,a[k]-dt);
    a.hit=Math.max(0,a.hit-2.7*dt);a.flash=Math.max(0,a.flash-2*dt);
    const prev=a.s,duel=a.phase==='duel', launch=!loop&&a.s<105, land=!loop&&a.s>5000;
    const dive=!loop&&a.branch<0&&a.s>820&&a.s<1600;
    a.sub=clamp(a.sub+(dive?1:-1)*dt*1.12,0,1);
    let view=a.view==='auto'?(!loop&&((a.s>1040&&a.s<1360)||(a.s>1980&&a.s<2360)||(a.s>3775&&a.s<3930))?'cockpit':'chase'):a.view;
    if((a.sub>0||(!loop&&a.s>3510&&a.s<4280))&&view==='top')view='chase';
    if(a.slow&&a.view==='auto')view='flyby';
    if(a.crash){
      const age=a.time-a.crash;
      for(let j=1;j<=8;j++){
        if(age>=j*.24&&age-dt<j*.24)effect('burst',{s:4086,x:21*sin(j*2.8),y:20*cos(j*2.8)},2.1);
      }
    }
    a.wanted=view;
    a.eye=clamp(a.eye+(view==='cockpit'&&!a.top?1:-1)*dt,0,1);
    a.top=clamp(a.top+(view==='top'&&!a.eye?1:-1)*dt,0,1);
    a.fly=clamp((a.fly||0)+(view==='flyby'?1:-1)*dt*1.9,0,1);
    const thrust=a.thrust,rolling=a.rolling;
    const roll=maneuver(a,inp,dt,!land,!duel&&!land);
    if(gear===1&&a.thrust>.5)a.fuel=Math.min(1,a.fuel+.122*dt);
    if(!rolling&&a.rolling)effect('roll');
    if(thrust<.4&&a.thrust>=.4)effect('boost');
    a.knock=Math.max(0,(a.knock||0)-dt);a.jolt=Math.max(0,(a.jolt||0)-dt*2.4);
    const speed=ship.speed*(1-.19*a.sub),f=1-Math.exp(-dt*10);
    a.vx+=((land?0:inp.mx*speed+roll)-a.vx)*f;
    a.vy+=((land?0:-inp.mz*speed*.75)-a.vy)*f;
    a.x=clamp(a.x+a.vx*dt,-11.2,11.2);a.y=clamp(a.y+a.vy*dt,-5.1,5.1);
    if(launch){a.y=Math.max(a.y,-.11);a.x=clamp(a.x,-9,9);}
    if(land){a.x*=1-dt*2;a.y*=1-dt*2;a.y=Math.max(a.y,-.16);}
    a.bank+=(-a.vx*.029-a.bank)*f;a.pitch+=(a.vy*.016-a.pitch)*f;
    const cruise=loop?Math.min(58,32+a.s*.0016):land?Math.max(14,39-(a.s-5000)*.13):free?24:34;
    a.brake=free&&!!inp.hold;
    a.speed=duel||a.brake?0:cruise*(1+.92*a.thrust)*(launch?.6+.4*a.s/105:1)*(a.secret&&a.s<1800?1.6:1);
    a.speed*=1-.55*Math.min(1,a.knock*2);
    a.s+=dt*a.speed;
    // v5.5: obstacles are solid. Hold the nose at the face and push the craft to the open side.
    collide(a,a.hazards.concat(a.enemies.filter(e=>e.structure)),prev,dt,(h,o)=>{
      a.knock=.5;hurt(true);
      a.fx.push({kind:'scrape',x:o.shape==='bar'?a.x:(a.x+(o.x??a.x))/2,y:o.shape==='col'?a.y:(a.y+(o.y??a.y))/2,s:a.s+1.8,size:1});
    },ship.width);
    const cross=n=>prev<n&&a.s>=n;
    if(!loop){
      if(cross(200)&&story)tell('RESCUE   /   FLY THROUGH THE GREEN RINGS',3);
      if(cross(637))tell('◀  PEARL TRENCH    /    PORT MERIDIAN  ▶',5);
      if(cross(815)){a.branch=a.x<0?-1:1;tell(a.branch<0?'DIVE   /   SUB MODE':story?'COVER THE CONVOY   /   STOP RAIDERS':'PORT MERIDIAN');}
      if(cross(1130))tell('SECRET CHANNEL   /   FOLLOW THE CYAN RING');
      if(cross(1660))tell('STORMWALL   /   PULL UP THROUGH THE CLOUDS');
      if(cross(2150))tell('ICE FRONT   /   CLIMB');
      if(cross(2590))tell('ORBIT INSERTION');
      if(cross(2980))tell('INVERSION   /   FOLLOW THE ARCH');
      if(cross(3460))tell('HELIX   /   INBOUND');
      if(story&&cross(3630))engage(false);
      if(story&&cross(4010))engage(true);
      if(cross(4310)){
        ring=4420;danger=4490;
        tell('REENTRY   /   FOLLOW THE BEACONS');
      }
      if(cross(4810))tell('LANDING   /   CENTER ON THE LAST RING',4.5);
      if(cross(5000)){
        a.landedClean=hypot(a.x,a.y)<2.45;
        if(a.landedClean)a.score+=1200;
        tell(a.hp<3?'EMERGENCY RECOVERY   /   GEAR DOWN':a.landedClean?'PRECISION LANDING   +1,200':'MERIDIAN   /   GEAR DOWN');
      }
      if(cross(5090))effect('roll');

      if(a.s>=FINISH){a.s=FINISH;a.phase='won';a.landing=true;a.score+=story?2000+a.hp*200+(a.branch>0?a.convoy*120:0):0;return;}
    }
    if(a.s+164>ring&&(loop||ring<3500||ring>=4420&&ring<4990)){
      const rescue=story&&n>=2&&n<=4, secret=!loop&&n===13;
      const final=!loop&&ring>4860;
      a.hoops.push({s:ring,x:final?0:secret?8:n?sin(n*.92)*7:0,y:final?0:secret?1:sin(n*1.31)*3.25,rescue,secret});
      n++;ring+=loop?70+random()*40:90;
    }
    for(const o of a.hoops){
      if(o.checked||a.s<o.s)continue;
      o.checked=true;
      if(!near(o,3.7)){a.miss++;continue;}
      o.got=true;a.rings++;a.score+=250;a.fuel=Math.min(1,a.fuel+.37);effect('ring',o);
      if(a.rings%3===0){a.hp=Math.min(max,a.hp+1);a.pulse=Math.min(5,a.pulse+(gear===4?2:1));}
      if(o.rescue){a.rescued++;a.score+=600;tell('PILOT RECOVERED   /   '+a.rescued+' OF 3',1.4);}
      if(o.secret){a.secret=true;a.score+=1200;tell('SECRET CHANNEL   /   SLIPSTREAM',2.7);}
    }
    a.hoops=a.hoops.filter(o=>!o.got&&o.s>a.s-14);
    if(danger<a.s+150&&(loop||danger<3540||danger>=4490&&danger<4790)){
      const type=loop?(random()<.4?'gate':'spire'):danger>4400?'gate':danger<820?'spire':danger<1620?'gate':danger<2530?'bolt':'rock';
      a.hazards.push({type,s:danger,x:type==='gate'?0:random()*16-8,y:type==='gate'?(random()<.5?2:-2):type==='rock'?random()*8-4:0});
      danger+=loop?Math.max(75,141-a.s*.003)+random()*32:141;
    }
    for(const o of a.hazards)if(!solidOf(o)&&cross(o.s)&&abs(o.x-a.x)<2.45)hurt();
    a.hazards=a.hazards.filter(o=>o.s>a.s-14);
    if(combat&&a.s>=wave&&(loop||a.s<3410))formation();
    if(story&&a.branch>0)for(const [s,x] of [[950,-10],[1120,10],[1460,-10]]){
      if(cross(s-96))a.enemies.push({x,lane:x,y:0,s,hp:3,age:0,structure:true,kind:'tower',type:'tower'});
    }
    if(story&&cross(1530)&&a.branch>0&&a.convoy>0)tell('CONVOY SAFE   /   '+a.convoy+' INTACT');
    for(const e of a.enemies){
      if(e.structure)continue;
      e.age+=dt;e.fire-=dt;
      e.s+=dt*(e.ace&&e.age<6?a.speed-10:-5);
      e.x=e.ace?sin(e.age*(e.ace==='ROOK'?1.1:2.1))*9:e.lane+sin(e.p+e.age*2)*2.3;
      e.y=sin(e.p+e.age*1.5)*3.8;
      const d=e.s-a.s;
      if(e.fire<=0&&d>10&&d<91){
        aimShot(e,0);if(e.ace)aimShot(e,4);
        e.fire=e.ace?1.15:hard?1.45:1.93;
      }
      if(abs(d)<1.8&&near(e,2)){hurt();e.dead=true;effect('burst',e);}
      if(survival&&d<0&&!e.dead&&!e.passed&&a.time>(a.lastRaid||0)+4){
        a.lastRaid=a.time;e.passed=true;
        a.convoy=Math.max(0,a.convoy-1);tell('RAIDER THROUGH   /   FLEET HIT');
        if(!a.convoy){a.phase='lost';tell('FLEET LOST');}
      }
      if(d<0&&!e.dead&&!e.passed&&story&&a.branch>0&&a.s<1520){
        e.passed=true;a.convoy=Math.max(0,a.convoy-1);
        tell('CONVOY HIT   /   '+a.convoy+' LEFT',1.25);effect('burst',{s:a.s+20,x:9,y:-4});
      }
    }
    a.enemies=a.enemies.filter(e=>!e.dead&&e.s>a.s-6);
    a.scars=a.scars.filter(o=>o.s>a.s-100);
    const active=a.phase==='duel'?a.targets.filter(e=>!e.dead):a.enemies;
    if(a.phase==='duel'&&(cool-=dt)<=0&&active.length){
      const source=active[salvo++%active.length];
      for(const x of [-5,0,5])aimShot(source,x);
      effect('salvo',source);cool=source.core?1.32:1.9;
    }
    a.lock=null;let best=Infinity;
    for(const e of active){
      const d=e.s-a.s,r=hypot(e.x-a.x,e.y-a.y);
      if(d>2&&d<114&&r<(e.node?4.5:5.5)&&r+.018*d<best){best=r+.018*d;a.lock=e;}
    }
    const fire=(x,y,s,target,ally=false)=>{
      const t=target?Math.max(.07,(target.s-s)/176):1;
      a.shots.push({x,y,s,vx:target?(target.x-x)/t:0,vy:target?(target.y-y)/t:0,vs:176,life:.79,ally});
    };
    gun-=dt;support-=dt;
    if(combat&&!land&&inp.fire&&gun<=0){fire(a.x,a.y,a.s+2,a.lock);effect('gun');gun=.107;a.fireCount++;}
    if(story&&a.s>165&&a.s<4900&&!a.sub){
      const e=a.enemies.find(e=>!e.structure&&e.s>a.s+18);
      const avoid=a.hazards.find(o=>o.s>a.s+4&&o.s<a.s+38&&o.x<0);
      const x=avoid?6:clamp(a.x*.44-6+sin(a.time)*1.5,-10,0);
      const follow=a.wingman?.x??x;
      a.wingman={x:follow+(x-follow)*dt*2.75,y:a.y*.38+sin(a.time*1.7)*2,s:a.s+9+cos(a.time*.75)*4};
      if(support<=0&&e){fire(a.wingman.x,a.wingman.y,a.wingman.s,e,true);support=1.2;}
    }else a.wingman=null;
    if(combat&&inp.special&&!a.pulseCd&&a.pulse){
      a.pulse--;a.pulseCd=1.3;a.inv=1.6;a.flash=.85;
      if(gear===3)a.hp=Math.min(a.max,a.hp+1);
      for(const o of a.enemies)strike(o,5);
      a.shots=a.shots.filter(b=>!b.foe);effect('pulse');
    }
    for(const b of a.shots){
      b.s+=b.vs*dt;b.life-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
      if(b.foe){if(abs(b.s-a.s)<1.5&&near(b,1.56)){hurt();b.life=0;}}
      else for(const e of active){
        if(e.dead||abs(b.s-e.s)>2.3||hypot(b.x-e.x,b.y-e.y)>(e.node?3.3:2.25))continue;
        b.life=0;strike(e,1);if(!b.ally)a.hits++;break;
      }
    }
    a.shots=a.shots.filter(o=>o.life>0);
    if(!a.hp)a.phase='lost';
    if(trial&&a.ticks%6===0)a.ghost.push([a.s,a.x,a.y,a.bank,a.pitch,a.rollAngle,a.branch].map(x=>Math.round(x*100)/100));
  }
  return {a,step,setView,skip,seek};
}
