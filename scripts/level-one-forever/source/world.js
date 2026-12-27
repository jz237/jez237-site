// Distances are in metres. Every renderer and every era reads this same world.
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
export const lerp=(a,b,t)=>a+(b-a)*t
export const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
export const approach=(a,b,k)=>a<b?Math.min(b,a+k):Math.max(b,a-k)
export const ease=(a,b,rate,dt)=>lerp(a,b,1-Math.exp(-rate*dt))
export function seedRandom(seed){
  let x=seed|0
  return ()=>{x=Math.imul(x,1664525)+1013904223|0;return (x>>>0)/4294967296}
}
export const eras=[
  {name:'Mono',year:'1972',ability:'Moon jump',hint:'Run and jump to float across wide gaps.',g:10.2,jump:9.55,speed:6.65,color:'#ffffff',mark:'moon'},
  {name:'8-bit',year:'1985',ability:'Double jump',hint:'Jump a second time at the top of your arc.',g:22,jump:11.35,speed:6.25,color:'#ffcf57',mark:'rise'},
  {name:'16-bit',year:'1992',ability:'Glide',hint:'Hold jump in the air to spread your sail.',g:23,jump:10.2,speed:6.45,color:'#78fae3',mark:'wing'},
  {name:'Early 3D',year:'1997',ability:'Ground pound',hint:'Jump, then tap jump again to dive straight down.',g:24,jump:10.85,speed:6.2,color:'#d8bcff',mark:'dive'},
  {name:'Modern',year:'Today',ability:'Stride',hint:'Build speed for a running leap.',g:22,jump:10.3,speed:6.4,color:'#ffd891',mark:'sun'}
]
export const SEA=-3.3, SQUARE=5.5, BOX=1.55, MILL=174.35, DRUM=278, BELL=290.2
export const thresholds=[0,36,84.5,144,196]
export const beacons=thresholds.slice(1)
export const lands=[
 // Each stable ID is shared by collision, graphics, checkpoints and the camera.
 // Positions are measured along one continuous causeway.
 [-5,10,0,'home'],[11.45,21.5,0,'grass'],[45.6,52.6,3.55,'ruin'],
 [55.1,65.5,2.7,'grass'],[89.2,95.7,1.35,'ruin'],
 [104.2,109,.4,'grass'],[110.65,114.45,.12,'raft'],[116.2,124.5,.35,'grass'],
 [150.15,156.8,1.38,'ruin'],[159.35,167.45,1.05,'grass'],
 [192.3,199,.45,'dock'],[201,214,.5,'grass'],
 [223.15,231.5,.5,'ruin'],[231.5,239.7,5.3,'cliff'],[241.95,250,5.6,'grass'],
 [263,272,7.12,'ruin'],[274.5,283,6.68,'drum'],[283,296,6.68,'bell'],
 [SQUARE-BOX/2,SQUARE+BOX/2,BOX,'box'],
 [47.8,51.3,6.41,'loft'],[161.1,164.45,3.25,'loft'],
 [30.25,43,0,'ruin'],[68.15,74.25,4.38,'ruin'],[77,87.5,1.08,'grass'],
 [133,147.5,.7,'ruin'],[169.3,179.7,.45,'drum'],[181,190.45,.61,'lift']
].map(([l,r,y,kind],i)=>({i,l,r,y,kind,w:r-l,x:(l+r)*.5,checkpoint:!['raft','loft','box'].includes(kind)}))
export const secretData=[
  [-3.55,3.38,'The first star','Look west of the starting point.'],
  [49.49,7.73,'The lookout','Use a second double jump above the first colored ruins.'],
  [112.55,-.17,'Low tide','Stay aboard the little wooden ferry as it sinks.'],
  [163.04,5.16,'The watch','A star hangs above the last old watchtower. Try a moon jump.'],
  [255.48,13.08,'Updraft','Catch the rising air above the last gulf.']
].map(([x,y,name,clue],i)=>({x,y,name,clue,i}))
export const trials=[
  {x:212.5,y:.5,from:205,to:223.15,label:'The broken span',hint:'Run to the bright line and jump in Mono.',key:0},
  {x:229.7,y:.5,from:223.15,to:231.5,label:'The high wall',hint:'Use 8-bit. Jump again at the very top.',key:1},
  {x:248.6,y:5.6,from:241.95,to:263,label:'The updraft',hint:'Use 16-bit. Hold jump and ride the wind.',key:2},
  {x:278,y:6.68,from:272,to:282,label:'The bronze seal',hint:'Use Early 3D. Jump above the disc, then jump again.',key:3}
]
export const lessons=[
  {x:20.25,y:0,from:13.6,to:30.25,label:'The moonlit gap',hint:'Run to the edge. Jump and keep moving right.',key:0},
  {x:41.25,y:0,from:37.5,to:45.6,label:'The lookout',hint:'Jump near the edge. Jump again as you rise.',key:1},
  {x:94.4,y:1.35,from:89,to:104.2,label:'The sea breeze',hint:'Hold jump to open your sail. Ride the gust.',key:2},
  {x:123.3,y:.35,from:119.1,to:133,label:'The second wind',hint:'Hold jump until you clear the gap.',key:2},
  {x:MILL,y:.45,from:168.9,to:181,label:'The sunken bridge',hint:'Jump on the disc and tap jump again to raise the bridge.',key:3}
]
export const windZones=[[96.18,102.87,3.36],[124.84,131.82,5.37],[250.35,259.7,12.25]]
export const captions={
  coast:'The tide has been out for a hundred years. Today, I heard a bell.',
  echo:'The bridge remembers how you used to jump.',
  turn:'There. That little light, right back where you started. Follow the wind.',
  touch:'Jump onto the square. He knows your footsteps.',
  home:'All those years, I thought we lived on an island.',
  stars:'Look. He’s carrying every star you found.'
}
export const levelY=(p,t,mill=0)=>p.kind==='raft'?p.y+Math.sin(t*1.32)*1.07:p.kind==='lift'?lerp(SEA-1.8,p.y,smooth(mill)):p.y
export function terrain(x,t=0,ceil=Infinity,mill=0){
  let h=SEA
  for (const p of lands) if (x>=p.l&&x<=p.r){
    let y=levelY(p,t,mill)
    if (y<=ceil+.001)h=Math.max(h,y)
  }
  return h
}
export const newHero=()=>({x:0,y:0,vx:0,vy:0,face:1,feet:0,walk:0,tilt:0,squish:0,carry:0,air:0,
  coyote:.13,buffer:0,jumps:0,glide:false,dive:false,wind:0,hang:0})
export const getTrial=s=>s.phase==='out'&&trials.find((p,i)=>s.hero.x>=p.from&&s.hero.x<p.to&&!(s.gates&(1<<i)))
export const getLesson=s=>s.phase==='out'&&lessons.find(p=>s.hero.x>=p.from&&s.hero.x<p.to&&(p.key!==3||!s.wheel))
const challenge=s=>getTrial(s)||getLesson(s)
export const starCount=mask=>secretData.filter(a=>mask>>a.i&1).length
export function validProgress(s){
  if(!s||s.version!==2||!['out','home','return','reveal','end'].includes(s.phase))return false
  if(!Number.isInteger(s.check?.i)||s.check.i<0||!lands[s.check.i]?.checkpoint)return false
  const p=lands[s.check.i]
  if(p.kind==='lift'&&!s.wheel)return false
  if(![s.falls,s.jumps,s.gates,s.stars].every(Number.isSafeInteger))return false
  return Number.isFinite(s.check.x)&&s.check.x>=p.l&&s.check.x<=p.r&&
    [s.far,s.elapsed,s.falls,s.jumps,s.gates,s.stars].every(n=>Number.isFinite(n)&&n>=0)&&
    s.far<=296&&s.gates<=15&&s.stars<=31
}
export class Journey {
  constructor(){
    this.events=[]
    this.hero=newHero()
    this.time=0; this.elapsed=0; this.runTime=0
    this.phase='start';this.t=0
    this.far=0;this.era=0;this.auto=true;this.age=0;this.goal=0;this.past=0
    this.stars=0;this.gates=0;this.hit=0;this.chimes=0;this.breath=0;this.carryHeight=0;this.rise=0;this.tower=0
    this.falls=0;this.sink=0;this.check={x:0,i:0};this.stepCount=0;this.bursts=[]
    this.night=0;this.aurora=true;this.wheel=false;this.mill=0;this.wheelAngle=0;this.borrowFrom=0;this.borrowTo=0
    this.borrowed=-1;this.rate=1.24;this.retry=0;this.misses=[0,0,0,0]
    this.sayFlags={};this.locked=false;this.passed=false;this.jumps=0
  }
  send(type,data={}){this.events.push({type,...data})}
  speak(id){if(!this.sayFlags[id]){this.sayFlags[id]=true;this.send('voice',{id})}}
  save(){
    const h=this.hero,p=lands[h.feet]
    const check=h.feet===this.check.i&&p&&this.phase==='out'&&this.sink===0?
      {i:h.feet,x:clamp(h.x,p.l+.95,p.r-.95)}:{...this.check}
    return {version:2,wheel:this.wheel,far:this.far,gates:this.gates,stars:this.stars,check,phase:this.phase,
      wheelAngle:this.wheelAngle,auto:this.auto,goal:this.goal,borrowed:this.borrowed,misses:[...this.misses],time:this.time,
      flight:this.phase==='return'?{x:h.x,y:h.y,t:this.t}:undefined,
      sayFlags:{...this.sayFlags},falls:this.falls,elapsed:this.elapsed,jumps:this.jumps,passed:this.passed}
  }
  restore(info){
    if(!validProgress(info))return
    for(const name of ['far','elapsed','falls','jumps','gates','stars'])this[name]=info[name]
    this.check={...info.check};this.passed=!!info.passed;this.sayFlags={...info.sayFlags}
    if(info.misses?.length===4)this.misses=this.misses.map((_,i)=>Math.max(0,info.misses[i]|0))
    this.wheel=!!info.wheel;this.mill=+this.wheel
    if(this.wheel&&Number.isFinite(info.wheelAngle))this.wheelAngle=info.wheelAngle%(Math.PI*2)
    this.phase=['out','return'].includes(info.phase)?info.phase:'home'
    if(Number.isFinite(info.time))this.time=clamp(info.time,0,1e7)
    this.hero=newHero()
    if(this.phase==='home'){this.check={i:0,x:8.5};this.hero.face=-1;delete this.sayFlags.home;delete this.sayFlags.stars}
    this.place()
    if(this.phase==='return'){
      const p=info.flight
      const ok=p&&[p.x,p.y,p.t].every(Number.isFinite)&&p.x>=8.5&&p.x<=296&&p.y>=-.05&&p.y<=32&&p.t>=0&&p.t<=120
      this.t=ok?p.t:0
      Object.assign(this.hero,{x:ok?p.x:BELL,y:ok?p.y:lands[17].y,face:-1,
        feet:this.t>2?-1:17,glide:this.t>2,coyote:0})
      if(!ok)delete this.sayFlags.turn
    }
    this.age=thresholds.reduce((a,x,i)=>this.far>=x?i:a,0)
    this.auto=info.auto!==false||!Number.isFinite(info.goal)
    this.era=this.goal=this.auto?this.age:clamp(info.goal,0,4)
    this.past=Math.round(this.era)
    const q=challenge(this)
    if(q&&q.key===info.borrowed){this.borrowed=q.key;this.borrowFrom=q.from;this.borrowTo=q.to}
    this.hero.carry=this.active
    this.chimes=+!!(this.gates&8)
    this.send('restore')
  }
  start(){if(this.phase==='start'){this.phase='out';this.t=0;this.send('start')}}
  place(){
    let h=this.hero
    h.x=this.check.x;h.feet=this.check.i;h.y=levelY(lands[h.feet],this.time,this.mill)
    h.vx=h.vy=h.buffer=h.jumps=h.hang=h.air=h.wind=0;h.coyote=.13;h.dive=h.glide=false
  }
  get active(){return this.borrowed>=0?this.borrowed:this.past}
  borrow(){
    const q=challenge(this)
    if(!q||this.phase!=='out'||(this.borrowed===q.key&&this.borrowFrom===q.from))return
    this.borrowed=q.key;this.borrowFrom=q.from;this.borrowTo=q.to
    if(this.hero.feet>=0)this.hero.carry=q.key
    this.burst(this.hero.x,this.hero.y+.68,'jump',16)
    this.send('borrow',{i:q.key})
  }
  setEra(v,mode='dial'){
    const auto=mode==='auto'
    if(mode==='story'&&!this.auto)return
    this.auto=auto||mode==='story'
    this.borrowed=-1
    this.goal=clamp(auto?this.age:v,0,4)
    this.rate=mode==='story'?1.24:Math.max(3.9,Math.abs(this.era-this.goal)*2.45)
    if(mode==='scrub')this.era=this.goal
    const next=Math.round(this.goal)
    if(next!==this.past){
      const old=this.past
      this.past=next;this.send('era',{value:next,old,story:mode==='story',scrub:mode==='scrub'})
    }
  }
  burst(x,y,kind='dust',n=9){
    this.bursts.push({x,y,kind,n,t:this.time,seed:this.bursts.length+this.stepCount+Math.floor(this.time*7)})
  }
  jump(){
    if(this.phase==='start')this.start()
    if(this.phase==='out'||this.phase==='home')this.hero.buffer=.16
  }
  leap(again){
    const h=this.hero
    if(!again){h.carry=this.active;h.jumps=1;this.jumps++}
    else h.jumps=2
    h.vy=eras[h.carry].jump
    h.feet=-1;h.buffer=0;h.coyote=0;h.air=0;h.squish=-.16
    this.burst(h.x,h.y,again?'jump':'dust',again?17:7)
    this.send('jump',{again,era:h.carry})
  }
  unlock(i){
    if(this.gates&(1<<i))return
    this.gates|=1<<i;this.send('gate',{i});this.burst(this.hero.x,this.hero.y+.2,'spark',32)
    if(this.borrowed===i)this.borrowed=-1
    this.send('save')
  }
  fall(){
    if(this.sink>0)return
    const q=getTrial(this)
    if(q)this.misses[q.key]++
    const plate=lands[this.check.i],h=this.hero
    if(this.phase==='out'&&h.x>=plate.r&&plate.w>3.1){
      this.check.x=Math.max(plate.l+1.15,plate.r-(q?3.94:3.04))
      if(plate.i===25&&!this.wheel)this.check.x=MILL
    }
    this.sink=.48;this.falls++;this.burst(h.x,SEA,'spray',26)
    this.send('fall');this.send('save')
  }
  gather(){
    const h=this.hero
    for(const star of secretData)if(!(this.stars>>star.i&1)&&Math.hypot(star.x-h.x,star.y-h.y-.74)<1.03){
      this.stars|=1<<star.i;this.burst(star.x,star.y,'spark',32);this.send('secret',{i:star.i});this.send('save')
    }
  }
  feather(dt,axis,jumpHold){
    // Fly back along the actual causeway. The wind carries a stationary player.
    const h=this.hero
    const sp=lerp(10,19,smooth((this.t-2)/2))*smooth((this.t-2)/.84)*(.58+.42*smooth((h.x-8)/19))
    h.vx=-sp*(1-.62*axis);h.x=Math.max(8.5,h.x+h.vx*dt)
    h.face=-1;h.glide=true;h.feet=-1;h.dive=false
    const lift=1.94+4.87*smooth((h.x-221)/16)
    const y=lift+(3.25+Math.sin(h.x*.12)*1.1+1.15*Math.cos(h.x*.2)+(jumpHold?3.85:0))*smooth((h.x-6)/16)
    const ridge=Math.max(terrain(h.x,this.time),terrain(h.x-2.1,this.time),terrain(h.x-3.8,this.time),terrain(h.x-5.1,this.time))
    const dest=h.x<10.1?0:Math.max(y,ridge+.58)
    h.y=ease(h.y,dest,4.3,dt)
    if(h.x>10.1)this.gather()
    if(h.x<=8.5&&h.y<.13){
      this.phase='home';this.t=0;this.check={i:0,x:8.5};this.place()
      this.speak('touch');this.send('save')
    }
  }
  back(){
    const h=this.hero
    this.phase='return';this.t=0;this.setEra(4,'auto')
    this.burst(BELL,8.1,'spark',55);this.send('bell');this.send('save')
    h.vx=h.vy=0;h.face=-1
  }
  reveal(){
    this.phase='reveal';this.t=0
    this.hero.vx=this.hero.vy=0
    this.setEra(4,'auto')
    this.send('reveal');this.burst(SQUARE,1.3,'spark',60)
  }
  light(dt,inspect=false){
    const intensity=this.stars===31&&this.aurora?smooth((this.t-9.9)/5.3):0
    this.night=approach(this.night,intensity,dt*(inspect?.86:.43))
    return this.night!==intensity
  }
  tick(dt,axis=0,held=false){
    this.time+=dt;this.t+=dt
    this.bursts=this.bursts.filter(b=>this.time-b.t<2.4)
    this.era=approach(this.era,this.goal,dt*this.rate)
    if(this.phase==='start')return
    if(this.phase!=='end'&&this.phase!=='reveal')this.elapsed+=dt
    this.hit=Math.max(this.hit-dt,0)
    this.mill=approach(this.mill,+this.wheel,dt*.87)
    if(this.wheel)this.wheelAngle+=dt*.18
    this.chimes=approach(this.chimes,(this.gates&8)?1:0,dt*.75)
    const h=this.hero
    if(this.phase==='reveal'||this.phase==='end'){
      const old=this.t-dt
      this.rise=smooth((this.t-1.6)/7)
      this.light(dt)
      this.carryHeight=17*this.rise+Math.sin(this.time*.9)*.44*this.rise
      this.tower=smooth((this.t-.2)/4.8)*4.2
      h.x=ease(h.x,SQUARE,4,dt);h.y=BOX+this.carryHeight+this.tower
      h.squish=ease(h.squish,0,9,dt);h.tilt=ease(h.tilt,0,9,dt)
      if(old<1.5&&this.t>=1.5)this.send('emerge')
      if(old<4.8&&this.t>=4.8)this.send('call')
      for(let j=0;j<5;j++){
        const mark=5.44+.55*j
        if((this.stars>>j&1)&&old<mark&&this.t>=mark)this.send('glint',{i:j})
      }
      if(this.t>8.1)this.speak('home')
      if(this.t>12.1&&this.stars===31)this.speak('stars')
      if(this.t>16.2&&this.phase!=='end'){this.phase='end';this.send('end')}
      return
    }
    if(this.phase==='return'){
      if(this.t>1.75)this.speak('turn')
      if(this.t>2&&Math.floor((this.t-dt)/3)!==Math.floor(this.t/3))this.send('save')
      if(this.t>2)this.feather(dt,axis,held)
      return
    }
    if(this.sink>0){
      this.sink-=dt
      if(this.sink<=0){this.sink=0;this.place();this.retry=.21;this.burst(h.x,h.y,'jump',18);this.send('respawn')}
      return
    }
    if(this.retry>0){this.retry-=dt;if(h.buffer<=0)return;this.retry=0}
    // A little more time to aim on small screens. Keep the exact same trajectory in metres.
    dt*=.88
    if(this.borrowed>=0&&h.feet>=0&&(h.x<this.borrowFrom-.63||h.x>=this.borrowTo||this.borrowFrom<190&&this.borrowed===3&&this.wheel))this.borrowed=-1
    const airborne=h.feet===-1
    if(!airborne){
      h.y=levelY(lands[h.feet],this.time,this.mill)
      h.coyote=.135;h.jumps=0;h.carry=this.active;h.air=0;h.dive=h.glide=false
    } else {h.air+=dt;h.coyote=Math.max(h.coyote-dt,0)}
    if(h.buffer>0){
      h.buffer-=dt
      if(h.coyote>0)this.leap(false)
      else if(h.carry===1&&h.jumps===1)this.leap(true)
      else if(h.carry===3&&!h.dive&&h.jumps>0){
        h.dive=true;h.buffer=0;h.vy=-17;h.vx*=.12;this.send('dive')
      }
    }
    const e=eras[h.carry], ground=h.feet>=0
    if(axis!==0)h.face=Math.sign(axis)
    const maxSpeed=h.dive?1.15:e.speed
    h.vx=approach(h.vx,axis*maxSpeed,dt*(ground?(axis?48:57):(axis?28:18)))
    const prevX=h.x,prevY=h.y
    h.x=clamp(h.x+h.vx*dt,-4.6,295.7)
    if(this.phase==='home')h.x=Math.min(h.x,9.65)
    // Only the first cube, cliff riser, and gate block from the side. Ledges are one-way.
    for(const i of [18,13]){
      const p=lands[i]
      if(h.y<p.y-.01&&h.y>=-.23&&h.x>=p.l-.27&&h.x<=p.r+.27){
        if(prevX<=p.l-.269){h.x=p.l-.27;h.vx=0}
        if(prevX>=p.r+.269){h.x=p.r+.27;h.vx=0}
        if(i===18&&h.x<p.l&&h.x>p.l-.27){h.x=p.l-.27;h.vx=0}
        if(i===18&&h.x>p.r&&h.x<p.r+.27){h.x=p.r+.27;h.vx=0}
      }
    }
    if(this.chimes<.78&&h.x>281.34){h.x=281.34;h.vx=0}
    if(ground){
      const p=lands[h.feet]
      if(h.x<p.l-.15||h.x>p.r+.15){h.feet=-1;h.vy=0}
    }
    h.wind=0
    if(h.feet<0){
      h.vy-=e.g*dt
      if(h.carry===2&&held&&!h.dive){
        const wz=windZones.find(([l,r])=>h.x>l&&h.x<r)
        if(wz&&h.y>wz[2]-8){
          h.wind=1
          h.vy=approach(h.vy,clamp((wz[2]-h.y)*3,-1.4,5.4),dt*56)
        }
        if(h.vy<-.3||wz){
          if(!h.glide)this.send('sail')
          h.glide=true;h.vy=Math.max(h.vy,-1.58)
        }
      }else h.glide=false
      h.y+=h.vy*dt
      if(this.phase==='home'&&h.y>BOX&&Math.abs(h.x-SQUARE)<.85){
        h.hang=1
      }
      if(h.hang&&this.phase==='home'){
        h.x=ease(prevX,SQUARE,7.8,dt)
        h.vx=0
      }
      let best=-1,top=-Infinity
      for(const p of lands){
        if(h.x<p.l-.15||h.x>p.r+.15)continue
        const y=levelY(p,this.time,this.mill)
        if(prevY>=levelY(p,this.time-dt,this.mill)-.008&&h.y<=y+.002&&h.vy<=0&&y>top){best=p.i;top=y}
      }
      if(best>=0){
        h.feet=best;h.y=top
        const slam=h.dive
        h.squish=slam?.34:clamp(-h.vy*.014,.02,.19)
        if(h.vy<-1.7){
          this.send('land',{slam,kind:lands[best].kind})
          this.burst(h.x,h.y,slam?'jump':'dust',slam?23:9)
        }
        if(slam&&Math.abs(h.x-MILL)<1.9&&best===25&&!this.wheel){
          this.wheel=true;this.hit=.56;this.burst(MILL,.61,'spark',36)
          this.send('mill');this.send('save')
        }
        if(slam&&Math.abs(h.x-DRUM)<1.72&&best===16){this.unlock(3);this.hit=.63}
        h.vy=h.air=0;h.glide=h.dive=false;h.coyote=.135
        if(this.phase==='home'&&best===18)this.reveal()
      }
      if(h.y<SEA-.06)this.fall()
    }
    if(h.feet>=0){
      h.walk+=Math.abs(h.vx)*dt*2.9
      const foot=Math.floor(h.walk/Math.PI)
      if(this.stepCount!==foot){
        this.stepCount=foot;this.send('step',{parity:foot%4,kind:lands[h.feet].kind})
        if(foot%2===0)this.burst(h.x,h.y,'dust',3)
      }
    }
    h.squish=ease(h.squish,0,10,dt)
    h.tilt=ease(h.tilt,h.vx*.023+.08*h.glide,8,dt)
    this.gather()
    if(this.phase!=='out')return
    this.far=Math.max(this.far,h.x)
    for(let i=1;i<5;i++){
      if(this.age<i&&this.far>=thresholds[i]){
        this.age=i;this.setEra(i,'story');this.burst(h.x,h.y+.85,'jump',22);this.send('save')
      }
    }
    if(h.x>SQUARE+.8)this.passed=true
    if(this.far>151&&this.past>=3)this.speak('coast')
    if(this.far>204&&this.past===4)this.speak('echo')
    if(h.feet>=0&&lands[h.feet].checkpoint){
      if(h.feet<=17)for(let n=0;n<3;n++)if(h.feet>=[12,13,15][n])this.unlock(n)
      if(h.feet!==26||this.mill>.94){
        const p=lands[h.feet]
        if(this.check.i!==h.feet&&h.x>p.l+.19&&h.x<p.r-.19){
          this.check={i:h.feet,x:clamp(h.x,p.l+.95,p.r-.95)}
          this.send('save')
        }
      }
      if(h.feet===17&&h.x>BELL-.7)this.back()
    }
  }
}
