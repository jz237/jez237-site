/* Hand-built animated cover illustrations. No game code or remote assets loaded. */
(() => {
  const entries = {
    'Mini Moto — Pine Ridge Park':['moto','#ff963d','#87c785',0],
    'After the Storm: Coastal Racing':['coastal','#ffa467','#76dce7',0],
    'Philadelphia Relief':['relief','#69d7e9','#e8c58c',0],
    'Final Blow: Philly After Dark':['fighter','#fe685e','#85a9e9',0],
    'Pinball Illusions':['pinball','#e861be','#91e6ef',0],
    'Pinball Fantasies HD':['pinball','#ffc34f','#e9618f',1],
    'Pinball Dreams HD':['pinball','#69cfff','#ad8bff',2],
    'Commando HD':['commando','#d5c27c','#a0bc6a',0],
    'Volcano':['volcano','#ff723d','#b898c8',0],
    'Smoke Lab':['smoke','#db83ed','#63d9ed',0],
    'Living Aquascape — 3D':['aquarium','#6adee9','#ffb55d',0],
    'Skyhook: Ruin Runner':['skyhook','#f1d396','#7fcfce',0],
    'Chrome Riot':['robot','#fa627b','#65e3dc',0],
    'VOIDFORGE':['space','#c6a2ff','#f68954',0],
    'LUMEN':['grove','#b6eb83','#69e3de',0],
    'Marble Madness':['marble','#79c9ec','#c8a5ef',0],
    'Shatter Storm':['bricks','#69dce7','#ffb479',0],
    'Missile Command':['missile','#ffbc69','#85d7eb',0],
    'Shard Assault':['shard','#78e3ef','#c39bff',0],
    'Joust':['joust','#f0ca77','#ff756b',0],
    'Vector Arena':['vector','#63ece3','#ed76d2',0],
    'Steel Ribbon Racer':['racer','#fd7995','#88caf0',1],
    'Steel Duel':['tank','#d9b271','#95d9cf',0],
    'Snake Awakening':['snake','#b6e87d','#e5a96e',0],
    'Pay Dirt':['mine','#f4ce6c','#87bde8',0],
    'Eddy':['eddy','#67d8dc','#d3e99e',0],
    'Iron Ridge':['tank','#b1c891','#e4ac72',1],
    'Glimmer Grotto':['grove','#c79be9','#91e1c0',1],
    'Hollow Deep':['cave','#ecbb72','#8eb9bc',0],
    'Millipede':['millipede','#abd474','#cf8bd9',0],
    'Emerald Mine II':['mine','#90e3b5','#e1c075',1],
    'Night Fireworks Show':['fireworks','#ffc66a','#e2a0eb',0],
    'Hard Hat Mac':['construction','#eebc6e','#93cbe9',0],
    'Crystal Cavern':['cave','#d294e9','#74d7e7',1],
    'Plasma Pong':['pong','#91cafa','#e596cf',0],
    'Asteroids HD':['space','#8ad8ed','#edb574',1],
    'Invaders':['invaders','#afe587','#ff9797',0],
    'Fluid Lab':['fluid','#ee87ad','#65d9e1',0],
    'Particle Graphics Cat':['cat','#79dcea','#d89ce4',0],
    'Stellar Drift':['space','#ebaf68','#9ec5eb',2],
    'Bellwether':['bellship','#f0b64a','#ff7a3c',0],
    'Lunar Lander':['lander','#e7ca87','#9fc5de',0],
    'Skyhold 2026':['skyhold','#8fd8ff','#ffc25a',0],
    'Sini 2026':['sini','#52ffd8','#ffb347',0],
    'Gold Digger':['golddigger','#ffc65a','#ffe9b0',0],
    'Lancewing 2026':['lancewing','#ffb347','#ffd9a0',0],
    'Rimstorm 2026':['rimstorm','#7fd4ff','#ffb347',0],
    'Berserk 2026':['voltmaze','#7fe0ff','#ff6a4a',0],
    'Swarmbreak':['swarm','#ffb347','#7fe0ff',0],
    'Crater Runner':['craterrun','#ffb347','#9fd8ff',0],
    'Neon Qix':['qix','#e2a3e9','#7bdade',0],
    'Sky Joust':['joust','#e1b77d','#9ecedc',1],
    'Depth Charge':['submarine','#75c7d0','#e2bc79',0],
    'Glassrail Bastion':['train','#a0cbea','#d6a6eb',0],
    'PRIMORDIA':['primordia','#82d2c3','#e2a0ca',0],
    'Choplifter: Rescue Run':['helicopter','#e5bd73','#92cfd7',0],
    'Subway Siege: Blackout':['train','#e6b678','#76b8b5',1],
    'Subway Siege':['train','#81c5e3','#dc8e86',2],
    'Slash':['slash','#e6a9c5','#8ed8d5',0],
    'Gravity Weaver':['gravity','#b2a2ea','#93decd',0],
    'Descent II: Browser Edition':['descent','#ff8a2b','#6fc3ff',0]
  };
  let serial=0;
  const path=(d,fill='none',stroke='',w=1,extra='')=>`<path d="${d}" fill="${fill}"${stroke?` stroke="${stroke}" stroke-width="${w}"`:''} ${extra}/>`;
  const circle=(x,y,r,fill,stroke='',w=1,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"${stroke?` stroke="${stroke}" stroke-width="${w}"`:''} ${extra}/>`;
  const rect=(x,y,w,h,fill,rx=0,stroke='',extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"${stroke?` stroke="${stroke}" stroke-width=".7"`:''} ${extra}/>`;
  const ellipse=(x,y,rx,ry,fill,stroke='',extra='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"${stroke?` stroke="${stroke}" stroke-width=".65"`:''} ${extra}/>`;
  const group=(body,transform='',motion='',extra='')=>`<g${transform?` transform="${transform}"`:''} ${extra}>${motion?`<g class="ca-motion ${motion}">${body}</g>`:body}</g>`;
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const blink=(body,delay=0)=>group(body,'','ca-glimmer',`style="--lag:${delay}s"`);
  // Stable phases keep a game's choreography intact when filtering the catalog.
  const phaseFor=title=>-([...title].reduce((h,c)=>(Math.imul(h,31)+c.codePointAt(0))>>>0,7)%720)/100;

  function atmosphere(type,a,b,id){
    const water=['aquarium','submarine','eddy','primordia'].includes(type);
    const space=['space','lander','gravity','vector'].includes(type);
    const embers=['volcano','commando','tank','robot','fighter'].includes(type);
    const specks=repeat(7,i=>group(circle(7+(i*29)%87,10+(i*17)%49,.25+(i%3)*.13,i%2?a:b,'',1,'opacity=".65"'),' ',water?'ca-water-mote':embers?'ca-ember':'ca-dust',`style="--lag:${-i*.83}s"`));
    const rays=water?group(path('M18 0 7 68H19L28 0ZM53 0 41 68H47L59 0Z',`url(#${id}-rays)`),'','ca-light-water'):'';
    const streaks=space?repeat(3,i=>group(path(`M${12+i*37} ${7+i*5}l-3 7`,'none',b,.45,'opacity=".5"'),'','ca-star-streak',`style="--lag:${-i*1.7}s"`)):'';
    return rays+specks+streaks;
  }

  function makeScene(type,a,b,v,id){
    const metal=`url(#${id}-metal)`,lit=`url(#${id}-lit)`,haze=`url(#${id}-haze)`;
    if(type==='moto'){
      const wheel=(x)=>circle(x,0,7,'#080f17','#b4bdba',1.1)+circle(x,0,4,'#273541',b,.5)+path(`M${x-4} 0h8M${x} -4v8`,'none','#a6babf',.65);
      const bike=wheel(-15)+wheel(16)+path('M-15 0 -5-12 7-10 16 0M-15 0 4 0 -5-12M4 0 7-10 12-14 16-14','none','#becbd1',1.7)+path('M-11-13 5-14 8-9-5-9Z',a)+path('M-18-8q7-5 12-1M11-8q7-3 12 2','none',a,2)+path('M-2-22 4-20 1-14-5-10 2-3M3-19 9-14 14-14','none','#e8e1d0',3,'stroke-linecap="round"')+circle(1,-25,4.1,a)+path('M1-27h5v3H1Z','#11242e');
      return path('M0 31 15 20 33 31 49 15 67 28 86 18 100 29V68H0Z','#19312d')+repeat(8,i=>group(path('M0-15-6-3H-4L-8 5H8L4-3H6Z',i%2?'#365343':'#467052')+rect(-1,4,2,5,'#756346'),`translate(${7+i*13} ${28+i%3*5}) scale(.65)`))+path('M0 56Q20 53 42 40T100 34V68H0Z','#846344')+path('M0 60Q20 57 44 44T100 38','none','#c69b69',8)+path('M5 65 22 59M67 43 96 41','none','#503c30',.8)+ellipse(51,57,29,4,'#0006')+group(repeat(4,i=>circle(-23-i*4,2+i%2,2-i*.25,'#c39b68','','',`opacity="${.5-i*.1}"`)),'translate(48 50)','ca-dust')+group(bike,'translate(50 50) rotate(-9)','ca-drive')+path('M88 14V37','none','#c2cec4',1)+rect(88,14,10,7,'#efeadd')+rect(88,14,3,3,'#17232d')+rect(94,14,3,3,'#17232d')+rect(91,17,3,4,'#17232d');
    }
    const stars=repeat(24,i=>circle(5+(i*37)%91,3+(i*19)%43,i%4===0?.55:.28,i%3?a:b,'',1,`opacity="${.22+(i%4)*.15}"`));
    const horizon=path('M0 40 12 32 22 38 36 22 48 35 66 20 85 34 100 28V68H0Z','#182538')+path('M0 51 19 39 37 50 54 34 74 43 89 36 100 47V68H0Z','#0d1825');
    const floor=path('M0 48H100V68H0Z','#091420')+repeat(6,i=>path(`M${-30+i*32} 68 50 39`,'none',a,.35,'opacity=".13"'))+repeat(4,i=>path(`M0 ${49+i*i*1.7}H100`,'none',a,.35,'opacity=".14"'));
    const skyline=(y=44)=>repeat(16,i=>{const x=i*7-3,h=7+(i*13)%22;return rect(x,y-h,5,h,'#142333')+rect(x+1,y-h+2,.7,h-4,i%3?b:a,0,'','opacity=".28"')});
    const crystal=(x,y,s,color=a)=>group(path('M0 -13 5 -5 4 5 0 10-5 3-4-7Z','#152333',color,.6)+path('M0-13 1 1 0 10-4-7Z',color)+path('M0-13 5-5 1 1Z','#e4f8f9')+path('M1 1 4 5 0 10Z',color,'',1,'opacity=".55"'),`translate(${x} ${y}) scale(${s})`);
    const fish=(x,y,s,color,delay=0)=>group(path('M-8 0Q-1-8 9 0Q1 7-8 0L-13-5-12 5Z',color)+path('M-6-1Q1-5 7-1','none','#f4f3d0',.5)+circle(5,-1,.6,'#08141a')+path('M-2-4 1-8 4-4Z',color),`translate(${x} ${y}) scale(${s})`,'ca-swim',`style="--lag:${delay}s"`);
    const tank=(x,y,s,color)=>group(ellipse(0,9,18,4,'#03070d')+rect(-15,-2,7,13,'#0a1017',2,'#697583')+rect(8,-2,7,13,'#0a1017',2,'#697583')+repeat(5,i=>path(`M-14 ${i*2.5}h5M9 ${i*2.5}h5`,'none','#677078',.7))+path('M-11-5 8-7 13 5 9 9-10 9-13 3Z',color,'#b3bcb0',.5)+path('M-11-5 8-7 10-3-8 0Z',metal)+ellipse(0,0,7,5,'#26383a','#9baaa2')+rect(-2,-16,3,16,metal,.7)+rect(-3,-17,5,3,'#34494e',.6)+circle(-5,4,1,a),`translate(${x} ${y}) scale(${s})`);
    const ship=(x,y,s)=>group(ellipse(0,12,11,3,haze)+path('M0-15 13 12 4 8 0 14-4 8-13 12Z',metal,'#bfd5df',.5)+path('M0-10 4 5 0 9-4 5Z',a)+path('M-8 8-6 14M8 8 6 14','none',b,2)+group(path('M-3 11 0 24 3 11Z',b),'','ca-thrust')+path('M0-8 1 3-1 3Z','#f3fcff'),`translate(${x} ${y}) scale(${s})`,'ca-hover');
    const person=(x,y,s,color,pose=0)=>group(circle(0,-10,2.5,'#d1aa92')+path(pose?'M-3-6 3-6 5 2-4 3Z':'M-3-6 3-6 3 2-3 2Z',color)+path(pose?'M-2 2-7 10M2 2 9 8M-3-4-9-1M3-4 10-8':'M-2 2-3 11M2 2 4 11M-3-4-7 2M3-4 8-2','none',color,3,'stroke-linecap="round"'),`translate(${x} ${y}) scale(${s})`);
    const flame=(x,y,s=1)=>group(path('M0 10Q-9 2-3-9L0-4 4-14Q4-3 7 1 10 8 0 10Z',a)+path('M0 8Q-4 2 1-5 5 4 0 8Z','#fff0b1'),`translate(${x} ${y}) scale(${s})`,'ca-flicker');
    const leaves=(x,y,h,color)=>path(`M${x} ${y}Q${x-5} ${y-h/2} ${x+2} ${y-h}M${x} ${y-4}q-10-3-7-10M${x} ${y-10}q9-1 8-8M${x} ${y-17}q-7-1-5-7`,'none',color,1.7,'stroke-linecap="round"');

    switch(type){
      case 'coastal': {
        const sea=rect(0,24,100,44,'#285463')+repeat(12,i=>group(path(`M${-10+(i*19)%100} ${28+i*2.8}h${9+(i%3)*6}`,'none',i%3?b:'#ffe2b0',.55,'opacity=".45"'),'','ca-sea',`style="--lag:${-i*.6}s"`));
        const cliff=path('M0 28 15 19 29 21 39 26 51 28 54 36 33 40 20 52 0 53Z','#385454')+path('M0 25 15 17 30 19 40 24 47 26 30 28 15 40 0 39Z','#77907d')+path('M0 46 22 36 34 35 24 47 9 60 0 60Z','#8e8a73');
        const road=path('M26 68C27 52 70 47 55 36S30 35 31 27','none','#bcc5b6',22)+path('M26 68C27 52 70 47 55 36S30 35 31 27','none','#3a454b',19)+path('M26 68C27 52 70 47 55 36S30 35 31 27','none','#748e94',14,'opacity=".35"')+path('M26 68C27 52 70 47 55 36S30 35 31 27','none','#e6d6a0',.8,'class="ca-motion ca-road-flow" stroke-dasharray="4 6"')+path('M16 68C16 53 53 48 53 44','none','#deece8',.8)+repeat(6,i=>path(`M${59-i*4.3} ${45+i*2.5}v3.5`,'none','#d5e3db',.6));
        const car=ellipse(0,11,15,3,'#081820')+path('M-13 0-9-10H8L13 0 12 10H-12Z',`url(#${id}-paint)`,'#fed9be',.5)+path('M-7-8H6L9-1H-9Z','#123342','#bad8d8',.5)+path('M-8 0H9L10 4H-10Z','#8e5544')+path('M-14-1H14M-9 6H-4M4 6H9','none','#ffc09a',1.5)+path('M-13 0V7M13 0V7','none','#142431',2)+path('M-11 7H-5M5 7H11','none','#ff544c',1.6)+rect(-2,7,4,1,'#d7e7dd')+path('M-10 11 0 13 11 11','none','#dcebef',.6);
        return rect(0,0,100,30,'#668b9b')+ellipse(75,22,28,19,`url(#${id}-lamp)`)+circle(75,21,7,'#ffe2a8')+group(path('M-6 13Q10 1 25 8T54 8Q69 1 92 10L109 17H-6Z','#304b5f')+path('M-5 16Q15 10 37 15T85 14L106 19H-5Z','#456477'),'','ca-cloud')+sea+cliff+road+group(ellipse(39,64,17,3,b,'','opacity=".14"'),'','ca-glimmer')+group(car,'translate(42 48) rotate(14)','ca-coastal-car')+repeat(4,i=>group(path(`M${29+i*8} 59l-3 4`,'none','#e2f8f2',.65),'','ca-spray',`style="--lag:${-i*.3}s"`))+path('M4 18V9l4-3 4 3v9M3 18h10M5 12h6','none','#f1dfbb',.6);
      }
      case 'relief': return stars+path('M8 47 44 24 94 40 59 63Z','#122932',a,.8)+path('M8 47v5l51 16v-5Z','#102029')+path('M59 63 94 40v6L59 68Z','#1e4149')+repeat(7,i=>path(`M${13+i*4} ${45+i}q15-15 33-7t32-1`,'none',a,.45,'opacity=".25"'))+path('M56 28Q43 34 62 39T63 60','none','#53bfcf',4)+repeat(20,i=>{const x=23+(i*17)%49,y=41+(i*7)%10,h=3+(i*11)%17;return path(`M${x} ${y}v-${h}l3-2 3 1v${h}l-3 2Z`,metal)+path(`M${x+3} ${y-2}v-${h}`,'none',b,.65)})+path('M63 43 78 49M66 40v8M75 44v8','none',b,.8)+blink(circle(52,32,1.1,a)+circle(74,47,1,b));
      case 'fighter': {
        const fighter=(color,opponent=false)=>ellipse(0,19,14,2.5,'#020a12')+path('M-4 4-10 17-14 18M3 4 11 15 15 16','none','#263847',4,'stroke-linecap="round"')+path('M-5-7Q0-10 5-6L6 4-4 6-7 1Z',color,'#e3c3aa',.5)+path('M-3-4 3-4M-3 2 4 1','none','#fff0de',.5,'opacity=".5"')+circle(0,-13,3.5,'#cca58e')+path('M-4-14Q-2-19 3-16L4-13 1-14Z','#202131')+path('M-5-6-10-1-6 2','none',color,3.4,'stroke-linecap="round"')+group(path('M4-6 10-9 17-8','none',color,3.5,'stroke-linecap="round"')+circle(17,-8,2.2,'#e0b79a'),' ',opponent?'ca-guard':'ca-punch');
        return skyline()+floor+rect(7,10,27,10,'#1d2030',1,a)+path('M10 13h21M13 17h15','none',a,.7)+blink(ellipse(20,15,21,12,haze),-.6)+path('M0 59 100 52M0 66 100 57','none','#6a7387',.6)+repeat(7,i=>path(`M${8+i*14} 52l-8 16`,'none','#394956',.45))+group(fighter('#aacfe1'),'translate(34 39)','ca-fighter-step')+group(fighter('#e5846d',true),'translate(68 39) scale(-1 1)','ca-rival-step')+group(path('M53 28 57 25 56 30 62 29 58 33 61 36 55 34 51 37 52 32 48 30Z','#fff1bb')+circle(55,31,7,'none',a,.6),'','ca-hit')+ellipse(47,62,28,3,haze)+path('M75 10V36M88 17v19','none','#3a5667',1)+blink(rect(76,13,11,7,a,.5,'','opacity=".4"'),-2.1);
      }
      case 'pinball': {
        const bumper=(x,y,n)=>circle(x,y,7,`url(#${id}-lamp)`,'',1,`class="ca-motion ca-bumper-glow ca-bumper-${n}"`)+circle(x,y,4.6,metal,b,.6)+circle(x,y,3,a,'#edfaff',.4)+circle(x-1,y-1,1,'#fff7cd');
        const lights=repeat(9,i=>group(path('M-1 1 0-1 1 1Z',i%2?a:b),`translate(${29+i*5.5} ${44-(i%3)*3})`,'ca-insert',`style="--lag:${-i*.18}s"`));
        return floor+ellipse(50,57,39,10,haze)+path('M25 5H74L86 60 79 66H18L12 60Z','#0c1829','#d4e5ed',.85)+path('M28 8H71L79 57H20Z',v===1?'#341e30':v===2?'#172e43':'#292141',a,.65)+path('M31 13Q15 28 29 46M67 13Q84 30 69 46','none','#10212f',4)+path('M31 13Q15 28 29 46M67 13Q84 30 69 46','none',metal,1.2)+path('M25 48C45 37 20 13 49 17S48 42 68 47','none','#6c879b',3,'opacity=".45"')+path('M25 47C45 36 20 12 49 16S48 41 68 46','none',b,.55)+path('M74 57 68 12','none',metal,1)+rect(38,9,25,5,'#050e1e',.8,a)+repeat(12,i=>rect(40+i*1.7,10.5,.7,1.6,i<v+5?a:'#364153',.1))+repeat(3,i=>rect(24+i*3.5,31-i*.8,2,4,b,.4))+bumper(37,25,0)+bumper(61,24,1)+bumper(50,36,2)+lights+path('M25 42 37 49 24 50ZM72 42 61 49 74 50Z',`url(#${id}-lit)`,metal,.5)+group(path('M28 54 44 58','none',metal,3.4,'stroke-linecap="round"')+circle(28,54,1.2,a),'','ca-flipper-left')+group(path('M71 54 56 58','none',metal,3.4,'stroke-linecap="round"')+circle(71,54,1.2,a),'','ca-flipper-right')+group(circle(50,52,2.1,`url(#${id}-ball)`,'#e6f8ff',.25),'','ca-ball-run')+path('M16 61H83','none',a,1)+repeat(5,i=>circle(25+i*12,63,.6,i%2?a:b));
      }
      case 'commando': return horizon+path('M25 68 39 25 57 25 81 68Z','#454937')+repeat(9,i=>group(leaves(4+(i*23)%93,45+(i%3)*12,18,'#324c3e'),'','ca-sway'))+rect(65,37,17,12,'#575a40',1,'#adb17d')+repeat(3,i=>rect(13+i*7,44,5,8,i%2?'#727050':'#604735',1))+person(47,45,1.3,'#b5c17e',1)+path('M55 38 68 31','none',metal,2)+blink(path('M69 31 76 29M70 32 74 34','none','#fff1bd',1.5))+path('M37 59 62 61','none',a,.8);
      case 'volcano': return stars+ellipse(54,42,39,20,haze)+group(repeat(8,i=>circle(48+Math.sin(i*2)*10,30-i*4,5+i*.55,i%2?'#584256':'#372d42','','',`opacity="${.75-i*.06}"`)),'','ca-plume')+path('M0 65 20 49 39 26 47 30 55 25 76 47 100 64Z','#302a35','#80686c',.5)+path('M0 65 37 31 30 50 49 62 59 36 75 47 100 65Z','#171d2a')+path('M43 30 47 40 42 45 50 55 45 66M53 29 57 40 65 49 70 65','none',a,2.3)+path('M43 30 47 40 42 45 50 55','none','#ffdfa5',.7)+flame(48,25,.43)+repeat(10,i=>blink(circle(25+(i*13)%53,9+(i*7)%30,.65,i%2?a:'#ffe8af'),-i*.31));
      case 'smoke': return floor+rect(20,8,60,46,'#0e1d2d',3,'#506070')+repeat(8,i=>path(`M22 ${13+i*5}h56`,'none',b,.25,'opacity=".22"'))+rect(37,41,27,11,metal,2)+group(path('M48 46C20 37 64 36 38 25S63 11 47 4','none',a,8,'opacity=".22" stroke-linecap="round"')+path('M51 45C72 29 25 34 58 18S40 6 62 3','none',b,6,'opacity=".34" stroke-linecap="round"')+path('M50 44C29 32 62 28 47 18S49 8 54 5','none','#efe0ff',1.2,'opacity=".8"'),'','ca-smoke')+blink(circle(49,44,2,a))+rect(29,57,42,3,'#374655',1)+repeat(5,i=>circle(34+i*8,58.5,.7,i%2?a:b));
      case 'aquarium': return rect(7,8,86,51,'#092c39',4,'#60858e')+path('M8 13Q30 9 51 13T93 13','none','#b5eef1',1.3)+path('M8 55Q35 48 58 55T92 53V61H8Z','#263c3d')+repeat(8,i=>group(leaves(13+i*11,56,14+(i*7)%20,i%2?'#46745d':'#6b9170'),'','ca-sway',`style="--lag:${-i*.4}s"`))+path('M35 56 41 42 52 47 57 57Z','#465d61','#7b9390',.5)+fish(38,28,1.2,b)+fish(69,38,.85,a,-1.3)+fish(23,43,.6,'#c6b5d9',-2.2)+repeat(6,i=>group(circle(77+(i%2)*3,51-i*6,.8,'none','#a3e3e8',.5),'','ca-bubble',`style="--lag:${-i*.5}s"`))+path('M10 10v44M89 11v44','none','#ccf8ff',.6,'opacity=".4"');
      case 'skyhook': return stars+ellipse(48,22,50,30,haze)+path('M0 40Q18 30 40 39T100 36V68H0Z','#213b49')+repeat(3,i=>group(path('M-14 0 10-4 17 1 0 21Z','#2c4145')+path('M-14 0 10-4 17 1-7 6Z','#98a79a')+rect(-7,-14,5,17,'#b7b89b')+rect(5,-19,5,18,'#c7c8aa')+path('M-7-14 10-19','none',b,2),`translate(${15+i*37} ${42-(i%2)*20})`))+circle(48,13,3,a)+path('M48 13Q50 33 65 38','none',b,.7)+group(person(65,45,.9,'#e7bd80'),'','ca-swing')+blink(circle(48,13,5,'none',a,.5));
      case 'robot': return (v? horizon:skyline())+floor+ellipse(51,56,29,9,haze)+group(path('M40 25 58 23 65 39 58 51H40L33 38Z',metal,'#9aaebd',.7)+path('M42 27 56 26 59 38 40 40Z','#263c47',a,.7)+circle(49,33,3,a)+rect(41,14,17,13,metal,3)+path('M43 20h12','none',a,2)+path('M37 30 25 33 21 45M61 29 74 31 83 23M42 48 38 61M55 48 61 61','none',metal,6,'stroke-linecap="round"')+path('M73 28 86 23','none','#263741',5)+blink(path('M87 22 94 20M87 24 94 26','none',b,1.5)),'','ca-stance')+repeat(4,i=>circle(13+i*24,58,.7,a));
      case 'racer': {
        const roadway=path(v?'M0 60 35 28 60 27 100 55 100 68 0 68Z':'M0 65 33 26 62 26 100 64V68H0Z','#263447','#849398',.6)+path('M4 65 36 28M96 65 59 28','none',a,1.6)+path('M50 29v39','none','#e7dfc5',1.2,'stroke-dasharray="4 6" class="ca-motion ca-road-flow"')+repeat(6,i=>path(`M${5+i*17} 67 48 28`,'none',b,.35,'opacity=".15"'));
        const wheel=x=>group(circle(x,7,5,'#07111d','#94a7b7',.8)+repeat(5,i=>path(`M${x} 3v8`,'none','#8596a5',.4,`transform="rotate(${i*36} ${x} 7)"`))+circle(x,7,1.2,'#dfeef1'),'','ca-wheel');
        const car=ellipse(0,14,25,4,haze)+wheel(-18)+wheel(18)+path('M-22 4-13-9 9-11 21 1 20 13-19 13Z',`url(#${id}-paint)`,'#e2d2c4',.65)+path('M-11-7 8-8 14 0-15 1Z','#102e46','#bddee8',.65)+path('M-9-5 7-6 11-2-12-1Z',b,'',1,'opacity=".25"')+path('M-18 5 18 3M-18 12H19','none','#fff0d8',.55)+rect(-17,6,8,2,'#fff6cf',.8)+rect(10,5,7,2,'#fff6cf',.8)+path('M-6 10h13','none','#132536',2.5)+path('M-23-5H21','none','#263a47',2)+path('M-17-4v5M16-4v4','none',metal,.6);
        return stars+circle(76,17,9,`url(#${id}-lamp)`)+skyline(39)+roadway+repeat(5,i=>group(path(`M${4+i*23} 40l-8 19`,'none',b,.6,'opacity=".5"'),'','ca-speed',`style="--lag:${-i*.3}s"`))+group(path('M-15 7-28 22H-7L-10 7M14 6 27 22H6L10 6Z','#fff1c7','','', 'opacity=".12"')+car,`translate(${v?54:48} 45)`,'ca-race-car');
      }
      case 'space': {
        const planet=circle(78,18,16,'#24354d',b,.4)+path('M65 9Q86 5 92 23M63 23Q83 15 92 26','none',b,1.5,'opacity=".24"')+ellipse(78,19,24,4,'none',b,'transform="rotate(-22 78 19)" opacity=".4"');
        const rocks=repeat(5,i=>group(path('M-5-8 4-7 9-1 5 6-4 9-9 2Z','#394b60','#b4c2cc',.55)+path('M-5-3 1-4 4 0-2 4Z','#1b2c40')+path('M-5-8 1-4 4-7M4 0 9-1M-2 4-4 9','none','#8295a9',.5),`translate(${12+(i*23)%78} ${11+(i*17)%41}) scale(${.5+(i%3)*.16})`,'ca-asteroid',`style="--lag:${-i*1.3}s"`));
        const engine=group(path('M-5 9Q-8 17 0 27 8 17 5 9Z',b,'',1,'opacity=".7"')+path('M-2 11 0 22 2 11Z','#e6faff'),'','ca-thrust');
        const craft=engine+path('M0-20 5-4 19 11 18 16 6 10 0 16-6 10-18 16-19 11-5-4Z',metal,'#e1f2fc',.65)+path('M0-20 0 15-5 8-5-4Z','#5c7c96')+path('M0-12 4 3 0 9-4 3Z',a,'#e6f7ff',.45)+path('M-16 10-9 8M9 8 16 10','none',b,1.3)+path('M0-10 1 1-1 3Z','#fff4dc')+rect(-13,10,2,4,'#91effb',.4)+rect(11,10,2,4,'#91effb',.4);
        return stars+ellipse(70,15,37,26,haze)+planet+(v===1?rocks:repeat(3,i=>group(path('M0-7 9 6 0 2-9 6Z',b,'#ffe4c6',.5)+path('M0-3 2 2-2 2Z','#182b41'),`translate(${17+i*32} ${12+(i%2)*8})`,'ca-enemy',`style="--lag:${-i*.6}s"`)))+group(path('M36 27V9M60 24V4','none',a,1,'opacity=".8"'),'','ca-laser')+group(craft,'translate(48 43)','ca-bank')+blink(circle(90,42,2,`url(#${id}-lamp)`),-1.5);
      }
      case 'grove': return stars+path('M0 0 16 11 9 45 22 68H0Z','#10262c')+path('M100 0 82 12 92 41 80 68H100Z','#15212d')+ellipse(50,52,40,12,haze)+path('M0 59Q36 47 49 57T100 55V68H0Z','#132d32')+repeat(7,i=>group(leaves(13+i*13,64,14+(i*11)%24,i%2?'#3d6464':'#31584d'),'','ca-sway',`style="--lag:${-i*.6}s"`))+(v?crystal(52,39,1.4,a)+fish(29,43,.45,b):group(path('M51 57Q48 40 52 26','none','#99b29a',2)+repeat(6,i=>group(ellipse(0,-7,3.5,9,a,'#ddf5be','opacity=".8"'),`translate(52 29) rotate(${i*60})`))+circle(52,29,4,'#edf4c7'),'','ca-breathe'))+repeat(9,i=>blink(circle(17+(i*31)%71,18+(i*7)%39,.7,i%2?a:b),-i*.5));
      case 'marble': return stars+path('M12 33 44 16 90 32 58 50Z','#8dacc0')+path('M12 33v12l46 18V50Z','#30445f')+path('M58 50 90 32v13L58 63Z','#526785')+path('M21 33 43 23 58 29 43 37 61 44 80 35','none','#e1d4eb',5)+path('M21 33 43 23 58 29 43 37 61 44 80 35','none','#38465f',3)+repeat(4,i=>path(`M${18+i*12} ${35+i*4}v10`,'none','#9eacc2',.5))+group(ellipse(0,6,6,2,'#102030')+circle(0,0,6,metal,a,.5)+circle(-2,-2,1.5,'#f0fbff'),`translate(47 26)`,'ca-marble')+circle(79,33,3,'#1a2541',b,1);
      case 'bricks': return stars+floor+repeat(24,i=>rect(10+(i%6)*14,10+Math.floor(i/6)*7,12,5,i%3===0?a:i%3===1?b:'#718faa',1,'#d2dfdf'))+group(rect(33,57,34,4,metal,2,a),'','ca-paddle')+group(path('M58 40 49 48 45 52','none',b,1,'opacity=".6"')+circle(59,39,2.7,'#fff1d5'), '','ca-pinball')+blink(path('M57 33 61 28M65 36l5-2M55 36l-5-2','none',a,.9));
      case 'missile': return stars+skyline(59)+ellipse(55,30,26,22,haze)+group(circle(53,27,14,'none',a,1.2)+circle(53,27,10,'none',b,.5),'','ca-shock')+path('M10 0 36 39M85 0 66 27M49 62 60 31','none',a,.9)+blink(circle(36,39,2,'#fff0c5')+circle(66,27,1.8,a))+path('M36 64 43 55H55L64 64Z',metal)+path('M48 55 55 42','none','#d9e3e9',2);
      case 'joust': return stars+horizon+path('M0 55 25 49 32 53 54 49 73 54 100 49V68H0Z','#3c2a31')+path('M0 61Q26 54 51 61T100 59','none',v?b:a,2)+group(ellipse(0,0,13,7,metal)+path('M6-3Q18-13 19-6L12 5M-8 0-20-6-15 4Z',a)+path('M-3 5-8 17M4 5 10 17','none',a,1.6)+circle(18,-7,3,a)+circle(19,-8,.7,'#122132')+person(-1,-11,.75,'#b0bdc7')+path('M0-14 33-16','none','#ebddb0',1),`translate(${v?58:43} ${v?29:33})`,'ca-hover')+path('M11 44h22l-4 5H8Z','#6d6a65',b,.5)+blink(circle(84,19,1,b));
      case 'vector': return floor+stars+repeat(4,i=>path(`M${10+i*5} ${14+i*3}H${92-i*5}V${62-i*3}H${10+i*5}Z`,'none',i%2?a:b,.5,'opacity=".28"'))+group(path('M50 18 66 45 51 39 35 46Z','none',a,1.7)+path('M50 24 56 36H44Z',a),'','ca-hover')+group(path('M16 23 21 16 28 21 23 28Z','none',b,1.3),'','ca-drift')+group(path('M78 46 84 38 90 46 84 54Z','none',a,1.2),'','ca-glimmer')+path('M43 49 39 57M58 49 62 57','none',b,1.2);
      case 'tank': return (v?horizon:floor)+(!v?repeat(6,i=>path(`M${8+i*16} ${12+(i%3)*9}v18h9`,'none','#59636d',4)):repeat(9,i=>path(`M${i*13} 45l5-18 6 18Z`,'#2e493d')))+tank(v?54:39,v?44:37,v?1.2:1,v?'#78866c':'#977f57')+(!v?group(tank(76,28,.55,'#638b88'),'rotate(145 76 28)'):'')+blink(path('M49 14 53 8 56 15M50 17 43 13M57 17l7-3','none',b,1.2));
      case 'snake': return floor+repeat(36,i=>rect(10+(i%9)*9,17+Math.floor(i/9)*10,7,8,'#203b34',1,'#365449'))+path('M21 49H70Q81 49 81 38T66 28H37Q26 28 26 39H51','none','#375c43',9,'stroke-linecap="round"')+path('M21 47H70Q79 47 79 38T66 30H37Q28 30 28 39H51','none',a,5,'stroke-linecap="round"')+repeat(12,i=>circle(24+i*4,47,.65,'#e7f1bf'))+group(ellipse(55,39,7,5,a)+circle(58,37,1,'#132820')+path('M62 40h5l2-2m-2 2 2 2','none',b,.8),'','ca-breathe')+blink(circle(54,19,3,b)+path('M54 16q0-4 3-4','none',a,1));
      case 'mine': return path('M0 0H100V68H0Z','#12212a')+repeat(9,i=>rect((i%3)*34+1,Math.floor(i/3)*23+2,32,21,i%2?'#243139':'#1d2b33',2))+path('M8 14H92M8 37H92M8 60H92','none',v?'#819581':'#967b59',3)+repeat(2,i=>path(`M${27+i*43} 16v43m6-43v43m-6-35h6m-6 7h6m-6 7h6m-6 7h6m-6 7h6`,'none','#a48f6d',1))+repeat(5,i=>crystal(14+i*17,29+(i%2)*23,.45,v?a:b))+person(45,29,.7,a)+blink(circle(45,20,2,b))+path('M77 8 77 28','none','#647178',.8)+rect(72,26,10,6,'#576568',1);
      case 'eddy': return stars+ellipse(50,34,43,27,haze)+repeat(8,i=>group(path(`M${10+i} ${30+i*2}C${18+i*3} ${-10+i*3} ${97-i*2} ${5+i*4} ${86-i*3} ${39+i}S${12+i*2} ${79-i*2} ${21+i*3} ${36-i}`,'none',i%2?a:b,.6,`opacity="${.15+i*.06}"`),'','ca-current'))+ellipse(53,35,11,7,'#122f38',a,.7)+repeat(15,i=>blink(circle(20+(i*19)%65,14+(i*13)%44,.6+(i%3)*.4,i%3?a:b),-i*.23))+path('M68 51q10-9 18-1-10 9-18 1Z','#24343e',a,.5)+circle(83,50,.7,b);
      case 'descent': return repeat(6,i=>{const k=1-i*.15,x=50-44*k,y=34-30*k,w=88*k,h=60*k,c=w*.28;return path(`M${x+c} ${y}H${x+w-c}L${x+w} ${y+c}V${y+h-c}L${x+w-c} ${y+h}H${x+c}L${x} ${y+h-c}V${y+c}Z`,i?'#0d1824':'#162533',i%2?'#3c5466':'#56707f',.6,`opacity="${1-i*.1}"`)})+repeat(4,i=>path(`M${[6,94,6,94][i]} ${[4,4,64,64][i]} ${[37,63,37,63][i]} ${[25,25,43,43][i]}`,'none','#4b6676',.5,'opacity=".5"'))+ellipse(50,34,14,10,haze)+group(circle(50,34,4.5,'#1b2b38',b,.7)+circle(50,34,1.8,a)+path('M44 31 40 28M56 31 60 28M45 38 41 41M55 38 59 41','none',b,.8),'','ca-enemy')+repeat(4,i=>blink(circle(16+(i*23)%70,14+(i*17)%38,.6,i%2?a:b),-i*.6))+group(path('M37 46 47 37M63 46 53 37','none',a,1.2,'stroke-linecap="round"'),'','ca-laser')+group(path('M30 56 50 44 70 56 58 54 50 58 42 54Z',metal,'#c8d8e0',.5)+path('M46 50 50 46 54 50 50 53Z','#203a4c',a,.5)+path('M33 55 30 60M67 55 70 60','none',a,1.4),'','ca-bank');
      case 'shard': return stars+path('M0 38 9 31 17 35 27 19 34 31 45 25 53 33 63 13 71 28 81 22 90 31 100 26V68H0Z','#18233a')+ellipse(63,24,22,16,haze)+crystal(27,25,1.1,b)+crystal(63,22,1.6,a)+crystal(85,31,.8,b)+path('M0 45 22 44 34 46 41 50 43 68H0Z','#121c2a','#56707f',.6)+path('M41 51H100V68H41Z','#0b3340')+path('M41 51H100','none','#bff4f2',.7)+repeat(5,i=>group(path(`M${46+i*11} ${55+(i%3)*3}h${5+(i%2)*4}`,'none',i%2?a:'#d9fbf6',.5,'opacity=".5"'),'','ca-sea',`style="--lag:${-i*.7}s"`))+group(ellipse(72,51.5,8,1.3,'none',b,'opacity=".7"'),'','ca-glimmer')+repeat(3,i=>group(crystal(48+i*8,38-i*3,.32,i%2?b:a),'','ca-hover',`style="--lag:${-i*1.4}s"`))+person(22,33,1.15,'#a9bccb',1)+path('M33 24 38 22.5','none',metal,2.2)+blink(path('M38 22.5 56 21','none',a,1.2)+circle(38,22.5,1.5,'#f2fdff'),-.4);
      case 'cave': return stars+path('M0 0H100V10L85 5 72 20 63 8 47 16 33 4 25 23 11 12 0 29Z','#23313a')+path('M0 0 13 19 8 43 23 68H0M100 0 86 24 95 49 82 68H100Z','#26313a')+path('M11 66 29 48 42 55 67 49 89 65Z','#19272f')+(v?crystal(35,40,1.2,a)+crystal(65,46,1.4,b)+crystal(48,53,.65,a):ellipse(49,48,24,20,haze)+path('M47 0 48 37','none','#908777',.6)+rect(43,36,11,16,metal,1)+rect(45,39,7,10,'#ffe2a2',1)+path('M43 42h11M49 37v15','none','#634f35',.8))+repeat(7,i=>blink(circle(19+(i*23)%68,24+(i*13)%29,.5,a),-i*.5));
      case 'millipede': return stars+floor+repeat(9,i=>group(path('M-5 0Q-5-7 0-7T5 0Z',i%2?a:b)+rect(-1,0,2,6,'#a8b4a3',.6)+circle(-2,-3,.7,'#ecedc9'),`translate(${12+(i*19)%78} ${29+(i*13)%27})`))+group(repeat(8,i=>circle(19+i*8,17+Math.sin(i*.9)*5,4.2,i===7?b:a,'#d4dfac',.5))+repeat(8,i=>path(`M${19+i*8} ${17+Math.sin(i*.9)*5}l-3 7m3-7 3 7`,'none',a,.6))+circle(77,18,1,'#111c1e'),'','ca-crawl')+path('M48 60 52 52 56 60Z',metal)+blink(path('M52 48v-7','none',b,1));
      case 'fireworks': return stars+skyline(59)+path('M0 60H100V68H0Z','#101f2d')+repeat(3,i=>group(repeat(18,j=>path(`M0 -4V-${10+(j%3)*4}`,'none',j%3?a:b,.75,`transform="rotate(${j*20})"`))+circle(0,0,2,'#ffefcd'),`translate(${24+i*27} ${20+(i%2)*12})`,'ca-firework',`style="--lag:${-i*1.1}s"`))+repeat(10,i=>path(`M${i*11} 63h5`,'none',i%2?a:b,.8,'opacity=".5"'));
      case 'construction': return skyline(60)+repeat(3,i=>path(`M9 ${24+i*17}H91`,'none','#b0804b',3))+repeat(5,i=>path(`M${13+i*18} 23v37m0-37 16 17m-16 0 16 17`,'none','#645444',1))+path('M22 20V6H78M26 6l15 13M41 6 26 19M42 6 57 19M58 6 43 19','none',a,1)+path('M75 6v24','none','#c8c2a1',.7)+path('M75 29q0 5-4 5','none',metal,1.5)+person(43,45,.9,'#8eacbb')+path('M39 35q4-6 8 0Z',a)+rect(66,45,12,11,metal,1)+blink(circle(22,7,1.3,b));
      case 'pong': return floor+path('M12 9H88V57H12Z','none','#9bbac9',.7)+path('M50 12v43','none',b,.6,'stroke-dasharray="2 3"')+group(rect(15,21,4,19,metal,1,a),'','ca-paddle')+group(rect(81,30,4,19,metal,1,b),'','ca-paddle','style="--lag:-1.3s"')+group(path('M36 39 49 34','none',a,2,'opacity=".35"')+circle(51,33,3,'#eaf6f2',a,.5),'','ca-pong')+ellipse(50,62,35,3,haze);
      case 'invaders': return stars+floor+repeat(12,i=>group(path('M-5-4H5V-1H8V4H5V6H2V3H-2V6H-5V4H-8V-1H-5Z',i<4?b:a)+rect(-4,-1,2,2,'#0b1a23')+rect(2,-1,2,2,'#0b1a23'),`translate(${18+(i%4)*21} ${12+Math.floor(i/4)*13}) scale(.7)`,'ca-invader',`style="--lag:${-i*.11}s"`))+path('M41 62V55H47V49H53V55H59V62Z',metal,a,.5)+group(path('M50 46V38M28 43v8','none',b,1.2),'','ca-bolt');
      case 'fluid': return stars+ellipse(48,35,38,27,haze)+group(path('M17 41C-2 1 82-7 83 27S9 67 25 35 79 28 64 46 40 57 36 46','none',a,8,'opacity=".42" stroke-linecap="round"')+path('M15 30C29 2 97 28 65 53S0 44 35 23 81 17 74 33','none',b,5,'opacity=".62" stroke-linecap="round"')+path('M21 39C12 9 72 0 80 26S18 60 29 38 71 31 60 44','none','#e8d5e6',.8),'','ca-current')+repeat(12,i=>blink(circle(16+(i*23)%71,11+(i*13)%48,.65,i%2?a:b),-i*.4));
      case 'cat': return stars+ellipse(50,55,33,8,haze)+path('M29 52Q25 31 31 19L31 8 42 20Q49 17 58 20L70 9 69 31Q75 50 62 56H37Z','#132c3c',a,.7)+path('M64 52Q92 57 82 40','none',a,2)+path('M33 12 36 25M67 13 63 25M43 38 49 43 55 38','none',b,.8)+blink(path('M35 31q5-4 9 0M56 31q5-4 9 0','none','#dcffcb',1.7))+path('M48 38h4l-2 3ZM42 40 20 35M42 43 18 43M58 40 79 35M58 43 83 43',b,b,.6)+repeat(68,i=>{const x=32+(i*17)%36,y=22+(i*11)%31;return blink(circle(x,y,.45,i%3?a:b),-i*.17)});
      case 'bellship': {
        const ring=(x,y,r,i)=>group(ellipse(0,0,r,r*.3,'none',a)+ellipse(0,0,r*.9,r*.27,'none',a,'opacity=".35"'),`translate(${x} ${y})`,'ca-shock',`style="--lag:${-i*1.6}s"`);
        const seams=path('M62 42 68 50 63 58 53 60M68 50 80 48 86 40M80 48 82 60M63 58 68 68M70 33 72 40 68 50M72 40 80 48M53 60 45 66','none',b,1.3);
        const ribs=repeat(7,i=>path(`M${-14+i*4.4} ${9-Math.abs(3-i)*.7}Q${-19+i*6} 1 ${-15+i*4.8} ${-6-(i%2)}`,'none','#7d5f74',1.5,'stroke-linecap="round"'));
        const bell=group(path('M-5 3Q-3.4 1-3.2-3 -3-7 0-7.4 3-7 3.2-3 3.4 1 5 3Z',`url(#${id}-paint)`,'#ffe9b4',.4)+circle(0,4,1.1,'#ffe9b4'),'translate(0 1)','ca-swing');
        const flag=(x,y,l,c,i)=>group(path(`M0 0Q${-l*.35}-2.2 ${-l*.65} .2T${-l} 0L${-l+2} 1.4 ${-l} 2.8Q${-l*.7} 1.8 ${-l*.45} 2.6T0 2.6Z`,c),`translate(${x} ${y})`,'ca-current',`style="--lag:${-i*2.2}s"`);
        const hull=path('M-20 3Q-15 13-2 14T19 3Q8 6-2 6T-20 3Z','#3a2836','#c98f55',.6)+path('M-16 4Q-2 8 15 4','none',a,1.4,'stroke-dasharray="1 1"')+ribs+path('M17 4Q24 2 23-3T18-5 20-1','none','#d9a06a',1.8,'stroke-linecap="round"')+path('M-20 3Q-26 1-27-2M-20 3Q-26 3-28 2','none','#4f9b86',1.2,'stroke-linecap="round"')+path('M-10 4V-19M9 4V-15M-10-19 0-10 9-15','none','#c98f55',.6);
        const scrap=(x,y,i)=>group(path('M-2-1.4 1.6-2 2 1.2-1 2Z','#e9e2cf'),`translate(${x} ${y}) rotate(${i*50})`,'ca-drift',`style="--lag:${-i*1.3}s"`);
        return stars+ellipse(70,52,44,24,haze)+circle(68,54,21,'#1b1a24','#4a4256',.6)+`<g class="ca-motion ca-glimmer">${seams}</g>`+path('M0 62Q30 54 47 60T100 60V68H0Z','#0d1430','',1,'opacity=".82"')+path('M0 63Q30 56 47 61T100 61','none',a,.5,'opacity=".6"')
          +ring(36,38,17,0)+ring(36,38,26,1)+ring(36,38,36,2)
          +group(flag(-10,-19,17,'#c9372c',0)+flag(9,-15,13,'#e7b04a',1)+hull+bell+blink(circle(-17,-1,1.4,'#fff0b8'),-1),'translate(38 28)','ca-hover')
          +repeat(6,i=>scrap(8+(i*31)%86,8+(i*17)%34,i));
      }
      case 'craterrun': {
        const wheel=(x)=>circle(x,0,3.1,'#0b1219','#9aa6ad',.8)+circle(x,0,1.2,'#3a4650');
        const rover=group(rect(-11,-9,22,5,'#d9dcdf',1.2,'#5d646b')+rect(-4,-13,8,4,'#cfd4d8',1,'#5d646b')+rect(-10,-11,6,2,'#c9932f',.4)+path('M-9-13V-19','none','#aab3b9',.6)+circle(-9,-19.5,1.4,'none','#e6eaed',.5)+path('M2-13 6-19','none','#3a4046',1.2)+rect(10,-8,4,1.4,'#ffe2a6',.5)+wheel(-8)+wheel(0)+wheel(8),'translate(34 52)','ca-hover');
        const attacker=group(path('M-6 0 4-3 7 0 4 3Z','#4a5058','#9aa2aa',.4)+circle(-5,0,1,'#ff5a3a'),'translate(72 15)','ca-hover');
        return stars+circle(80,13,7.5,'#1c4f8a','#9fd8ff',.6)+path('M74 10q4-3 9 0q-2 5-7 5z','#5f8a4a','',1,'opacity=".8"')+path('M0 40 14 33 26 38 41 27 55 36 70 29 86 35 100 31V68H0Z','#232629')
          +path('M0 47 20 43 42 46 63 42 82 45 100 43V68H0Z','#4a4844')+ellipse(62,56,12,3.2,'#1d1c1a','#7a766f')+ellipse(18,61,7,2,'#24221f','#6f6b64')+ellipse(88,51,6,1.6,'#2a2825','#6f6b64')
          +rover+attacker+path('M38 38v-12','none',b,.9,'opacity=".8"')+path('M47 47h10','none',a,.9)+repeat(5,i=>circle(24-i*3,58+(i%2),1.2+i*.4,'#8f8a82','',1,`opacity="${.4-i*.06}"`));
      }
      case 'lander': return stars+circle(76,16,9,'#284459',a,.5)+path('M0 52 13 44 27 49 40 45 58 50 72 42 86 47 100 43V68H0Z','#556471')+ellipse(20,57,9,3,'#344656','#86939a')+ellipse(81,60,13,4,'#344656','#89949a')+group(path('M-9-7-5-16H6L10-7 7 2H-6Z',metal,b,.5)+rect(-4,-13,8,6,'#1a3d56',1,'#d3e7ec')+path('M-8 0-17 16h-5M8 0 17 16h5','none',metal,1.8)+rect(-10,0,20,5,b,1)+group(path('M-3 5 0 19 3 5Z','#ffe5a2'),'','ca-thrust'),'translate(48 34)','ca-hover')+path('M64 47V35l9 3-9 3','none',a,.8);
      case 'qix': return floor+rect(12,8,76,49,'#0d1d31',1,'#95a8bb')+path('M13 9H41V28H65V44H87V56H13Z','#294256',a,.6)+repeat(12,i=>path(`M${27+i*2.3} ${14+(i*7)%32} ${68-i*1.4} ${12+(i*11)%36}`,'none',i%2?a:b,.8,'class="ca-motion ca-glimmer"'))+path('M13 41H31V56','none','#e8eedc',1.2)+blink(circle(31,41,1.7,a)+circle(73,8,1.3,b));
      case 'submarine': return path('M0 15Q17 11 35 15T70 15T100 15V68H0Z','#102e3b')+path('M0 15Q17 11 35 15T70 15T100 15','none',a,1)+path('M12 11h29l-6 7H19Z',metal)+rect(24,6,6,7,'#879da5',1)+path('M28 6V2','none',b,.8)+group(ellipse(54,46,23,7,metal)+rect(47,34,9,8,metal,1)+path('M51 34v-7h5M75 45l10-5v12l-10-5','none',a,1.2)+repeat(5,i=>circle(39+i*7,44,1,'#233f4e')),'','ca-swim')+group(circle(32,30,1.5,b)+path('M32 22v5','none',b,.6),'','ca-bubble')+path('M3 64h94','none','#425b63',2);
      case 'train': return (v===0?stars+path('M0 49 16 30 33 44 48 29 68 45 87 27 100 40V68H0Z','#202a42'):repeat(5,i=>path(`M${5+i*6} 65V${24+i*4}Q50 ${-16+i*10} ${95-i*6} ${24+i*4}V65`,'none',i%2?'#334a55':'#1e303e',2)))+path('M0 67 47 34M100 67 55 34','none',metal,1.2)+repeat(5,i=>path(`M${22-i*5} ${43+i*5}h${55+i*8}`,'none','#4b5d69',1))+group(path('M31 49 35 17Q50 10 66 17L72 49 66 57H37Z',v===1?'#394849':metal,'#aebfc7',.7)+path('M38 21H62L65 35H36Z','#133749',a,.65)+path('M50 22v13','none','#8dabad',.5)+rect(39,40,22,3,'#18303e',1)+circle(38,47,2.1,'#ffedbf')+circle(64,47,2.1,'#ffedbf')+path('M44 51h13','none','#132330',2),'','ca-drive')+(v===1?path('M38 47 7 66H48Z','#e9cc84','','','opacity=".1"'):'');
      case 'primordia': return stars+ellipse(48,36,45,25,haze)+repeat(6,i=>group(leaves(8+i*17,68,14+(i*9)%27,'#335a61'),'','ca-sway'))+group(ellipse(0,0,17,8,'#203e45',a,.7)+repeat(7,i=>circle(-11+i*3.7,Math.sin(i)*2,1.1,i%2?a:b))+path('M-17 0-28-6-25 6Z','#437976')+circle(11,-1,1.2,'#ecf2c9'),'translate(45 34)','ca-swim')+repeat(5,i=>group(circle(0,0,2,b)+path('M-2 1q-5 5-8 1','none',a,.65),`translate(${20+(i*19)%69} ${15+(i*13)%36})`,'ca-drift',`style="--lag:${-i*.7}s"`))+path('M74 68 79 51 85 68Z','#38575b')+group(circle(81,48,2,a),'','ca-bubble');
      case 'helicopter': return stars+skyline(59)+group(path('M-21 2-5 0Q0-13 13-8L22 0Q24 9 11 10H-1L-8 5-23 7Z',metal,a,.5)+path('M5-8 12-7 19 0H4Z','#20445c','#b0dae3',.7)+path('M-22 5-28-5-28 8Z',b)+path('M-4 10-7 14H20M14 10v4M0-8v-7','none',metal,1.2)+group(path('M-28-15H32','none','#d1dce0',1.1),'','ca-rotor')+circle(-25,2,2,'none',b,.7),'translate(48 29)','ca-hover')+path('M65 39 82 62H40Z','#f1d99f','','','opacity=".11"')+person(63,56,.43,b)+person(73,58,.35,a);
      case 'slash': return stars+floor+repeat(3,i=>group(crystal(0,0,1,i%2?a:b),`translate(${26+i*25} ${25+(i%2)*14}) rotate(${i*25-20})`,'ca-drift'))+group(path('M15 54Q44 35 83 13','none','#e8faf6',3,'stroke-linecap="round"')+path('M15 55Q43 40 84 14','none',a,6,'opacity=".2"'),'','ca-slash')+repeat(8,i=>blink(path(`M${39+i*4} ${23+(i%3)*7}l${i%2?3:-3} -3`,'none',b,.8),-i*.16));
      case 'gravity': return stars+repeat(6,i=>path(`M${8+i*15} 8Q${15+i*12} 49 ${8+i*15} 60M8 ${9+i*10}Q49 ${5+i*7} 94 ${9+i*10}`,'none',a,.45,'opacity=".35"'))+group(ellipse(50,34,25,14,'none',b)+ellipse(50,34,14,25,'none',a),'','ca-current')+circle(50,34,8,'#142339',a,.8)+circle(48,31,3,haze)+group(circle(26,30,3,metal)+circle(74,39,2,b),'','ca-current')+blink(circle(50,34,3,'#e7dff2'));
      case 'skyhold': {
        return stars+circle(84,12,4.5,'#cfd2d6','#ffffff',.3)+ellipse(50,70,70,30,'#8fd8ff','','opacity=".12"')
          +path('M-6 70Q50 36 106 70Z','#1f4a3a','#8fd8ff',.6)+path('M-6 70Q50 44 106 70Z','#173a5a')
          +path('M44 51a6 6 0 0 1 12 0Z','#c8d2dc','#ffd27a',.4)+repeat(4,i=>blink(circle(46+i*2.7,49.5,.6,'#ffd27a'),-i*.3))
          +path('M60 51v-8M60 43h2','none','#9aa4ae',.6)+blink(circle(60,42.5,.7,'#ff6a50'),-.5)
          +person(39,52,.26,'#8dff8a')+person(66,51,.26,'#ffb347')
          +path('M70 30 64.5 50H76L72.5 30Z','#9dff7a','','','opacity=".2"')
          +group(ellipse(0,0,5.5,1.7,'#3a4632','#9dff7a',.5)+circle(0,-1.1,1.1,'#d8ffb0')+path('M-3 1.5-4.5 4M3 1.5 4.5 4','none','#9dff7a',.6),'translate(71 28)','ca-hover')
          +group(path('M-7 0 5-2.2 8.5 0 5 2.2Z','#3f86d8','#cfe6ff',.5)+path('M-2-1.6-4-4.5H-1L2-1.6Z','#2f6ab8')+path('M-7 0H-12','none','#ffb070',1.3),'translate(24 25)','ca-hover')
          +blink(path('M33 25H58','none','#ff6a50',1),-.2)+blink(circle(64,25,1.2,'#ffd2a0'),-.25);
      }
      case 'sini': {
        const rock=(x,y,r,i)=>group(path(`M${-r} ${r*.2}Q${-r*.9} ${-r*.8} ${-r*.1} ${-r}Q${r*.8} ${-r*.9} ${r} ${-r*.1}Q${r*.9} ${r*.8} ${r*.1} ${r}Q${-r*.8} ${r*.9} ${-r} ${r*.2}Z`,'#3a3430','#7a6a5a',.5)+circle(-r*.3,-r*.25,r*.18,'#2a2522')+circle(r*.35,r*.3,r*.12,'#2a2522'),`translate(${x} ${y})`,'ca-drift',`style="--lag:${-i*.9}s"`);
        const plate=(k)=>{const t=k/8*Math.PI*2;return path(`M${(80+Math.cos(t)*7).toFixed(1)} ${(22+Math.sin(t)*7).toFixed(1)}L${(80+Math.cos(t+.7)*7).toFixed(1)} ${(22+Math.sin(t+.7)*7).toFixed(1)}L${(80+Math.cos(t+.35)*10).toFixed(1)} ${(22+Math.sin(t+.35)*10).toFixed(1)}Z`,'#4a4e58','#c8a070',.4)};
        return stars+ellipse(30,58,40,14,'#2a1608','','opacity=".5"')+circle(80,22,5,'#ff8a3a','#ffd9a0',.6)+circle(80,22,2.4,'#fff0c0')
          +[0,1,2,3,5,6].map(plate).join('')+blink(circle(80,22,11,'none',b,.4,'opacity=".6"'))
          +rock(22,22,8,0)+rock(55,48,6,1)+rock(10,52,4,2)+rock(48,14,3.5,3)
          +repeat(3,i=>blink(path(`M${27+i*3} ${14+i*4}l1.6-3 1.6 3-1.6 3Z`,a),-i*.4))
          +group(path('M-6 3 0-5 6 3 0 1Z','#3d7fd9','#cfe6ff',.5)+path('M-3 3-2 6M3 3 2 6','none','#9fd8ff',1),'translate(38 34) rotate(-60)','ca-hover')
          +group(path('M32 31 25 26','none','#ffd27a',1,'stroke-dasharray="2 2"'),'','ca-glimmer')
          +group(path('M-4 0 4-2 2 0 4 2Z','#3a2a2e','#ff4a4a',.5)+circle(4,0,.8,'#ff4a4a'),'translate(66 52)','ca-hover')
          +group(circle(0,0,1.6,'#c8b0ff')+path('M-1 0H-7','none','#a880ff',.8,'opacity=".7"'),'translate(64 30)','ca-drift');
      }
      case 'golddigger': {
        const stal=(x,y,h,c)=>path(`M${x-2.2} ${y}L${x} ${y+h}L${x+2.2} ${y}Z`,c);
        return rect(0,0,100,68,'#140d08')+ellipse(52,30,46,24,'#2a1c12','','opacity=".55"')
          +path('M0 0H100V13Q86 18 72 12T44 15T18 11T0 14Z','#3a281a','#6a4a2c',.5)
          +path('M0 68V52Q14 47 30 51T58 48T80 52T100 49V68Z','#3a281a','#7a5634',.5)
          +stal(14,12,6,'#4a3322')+stal(27,14,9,'#4a3322')+stal(49,13,5,'#4a3322')+stal(78,12,8,'#4a3322')+stal(90,13,4,'#4a3322')
          +path('M63 14V50M69 14V50','none','#9a7444',1)+repeat(7,i=>path(`M63 ${17+i*5}h6`,'none','#9a7444',.8))
          +group(rect(6,24,13,16,'none',1,'#a8adb2')+path('M8 24v16M12.5 24v16M17 24v16','none','#8a9096',.4)+path('M12.5 0V24','none','#a8adb2',.5),'','ca-hover')
          +path('M40 39 98 22 98 52Z','#ffe2a8','','','opacity=".14"')+path('M40 39 98 30 98 44Z','#fff3d0','','','opacity=".1"')
          +person(37,50,.55,'#b85a34')+path('M38.5 36.5h3','none','#6a4a2a',1.2)+circle(40.6,36.6,1.3,'#fff6cc')
          +path('M33 40 28 33','none','#c8b490',.9)+path('M26.5 31.5 30 34.5','none','#d8dde2',1.2)
          +path('M76 44 82 38 90 41 87 47Z','#5a3e26')+repeat(5,i=>circle(78+i*2.2,42+(i%2),.8,a))
          +repeat(7,i=>blink(path(`M${72+(i*9)%24} ${26+(i*7)%20}l1.4-1.4 1.4 1.4-1.4 1.4Z`,i%3?a:b),-i*.35))
          +circle(14,56,1.6,'#ff9a3a','','',' opacity=".8"')+group(path('M12 57q2-5 4 0','none','#ffcf70',.8),'','ca-flicker');
      }
      case 'lancewing': {
        const ledge=(x,y,w)=>path(`M${x} ${y}h${w}l-${w*.2} 6h-${w*.6}Z`,'#5a4038','#c99a6a',.4)+path(`M${x+1} ${y}h${w-2}`,'none',a,.6);
        const ray=(x,y,s,col,lance,flip,lag)=>group(path('M-12 0Q-6-7 0-3Q6-7 12 0Q6 2 0 4Q-6 2-12 0Z',col,'#efe2cc',.4)+path('M0 4Q1 8 3 11','none',col,.8)+person(0,-3,.3,'#d8c49a')+path('M1-6 15-9','none',lance,.9),`translate(${x} ${y}) scale(${flip?-s:s} ${s})`,'ca-hover',`style="--lag:${lag}s"`);
        return ellipse(70,22,30,18,haze)+circle(70,22,6,'#ffd9a0')+path('M0 50Q25 47 50 50T100 49V68H0Z','#3b4256')
          +repeat(6,i=>group(path(`M${(i*17)%90} ${53+i*2.4}h${8+(i%3)*5}`,'none','#ffd9a0',.5,'opacity=".4"'),'','ca-glimmer',`style="--lag:${-i*.5}s"`))
          +path('M45 52 47 14Q50 9 53 14L55 52Z','#4a3a3c','#a07a62',.5)+blink(circle(50,13,1.6,b))
          +ledge(12,40,16)+ledge(70,36,18)+ledge(28,26,12)+ledge(62,50,14)
          +ray(30,19,1,metal,'#fff3d6',false,0)+ray(78,30,.8,'#7a3b3b','#e0a080',true,-1.3)
          +blink(circle(67,48,1.8,a,'#fff2c0',.5),-.8);
      }
      case 'rimstorm': {
        const N=12,P=(k,r)=>{const t=k/N*Math.PI*2+Math.PI/2;return `${(50+Math.cos(t)*r*1.35).toFixed(1)} ${(30+Math.sin(t)*r).toFixed(1)}`};
        const poly=r=>'M'+Array.from({length:N},(_,k)=>P(k,r)).join('L')+'Z';
        const foe=(k,r,col,i)=>group(path('M-2.6 0 0-2.6 2.6 0 0 2.6Z',col,'#ffe0d0',.4),`translate(${P(k,r)})`,'ca-hover',`style="--lag:${-i*.7}s"`);
        return stars+circle(88,62,20,'#8a5a3a','#e8b27a',.5,'opacity=".7"')+path('M66 60q20-6 40 0','none','#f0c890',.8,'opacity=".5"')
          +path(poly(30),'#0e1f33','',1,'opacity=".8"')
          +repeat(N,k=>path(`M${P(k,4)}L${P(k,30)}`,'none',k===0?b:a,k===0?.9:.45,'opacity=".85"'))
          +[30,20,13,8,4].map((r,i)=>path(poly(r),'none',a,i?.4:.9,`opacity="${(1-i*.15).toFixed(2)}"`)).join('')
          +circle(50,30,3,haze)+blink(circle(50,30,1.2,'#e6f6ff'))
          +group(path('M50 56 50 36','none','#fff4c0',1,'stroke-dasharray="2 3"'),'','ca-glimmer')
          +foe(0,12,'#ff5a4a',0)+foe(3,16,'#6bd88a',1)+foe(8,10,'#ff5a4a',2)+foe(10,22,'#ffb347',3)
          +group(path('M-7 2-4-2H4L7 2 4 4H-4Z',metal,'#cfe6ff',.4)+circle(-5,2,1.1,b)+circle(5,2,1.1,b)+path('M0-2V-5','none','#e8f2ff',.8),'translate(50 57)','ca-hover');
      }
      case 'voltmaze': {
        const bot=(x,y,i)=>group(circle(0,0,2.4,'#3a4048','#aab4be',.5)+circle(0,-.4,.8,'#ff4a3a')+path('M-2.2 1.6H2.2','none','#ffcf6a',.5),`translate(${x} ${y})`,'ca-hover',`style="--lag:${-i*.4}s"`);
        const wall=d=>path(d,'none',a,1.6,'opacity=".55"')+path(d,'none','#eaffff',.5);
        return rect(6,5,88,58,'#141c26',1.5)+repeat(10,i=>path(`M${10+i*8.4} 6V62`,'none','#223040',.4))+repeat(6,i=>path(`M7 ${10+i*9}H93`,'none','#223040',.4))
          +group(wall('M6 5H43M57 5H94V28M94 40V63H57M43 63H6V40M6 28V5')+wall('M28 20V36H44M66 22H80M70 44V56'),'','ca-glimmer')
          +rect(43,3.5,14,3,'#ff5a3a',.5)+rect(94.5,29,3,10,'#6bd88a',.5,'','opacity=".8"')
          +[[20,14],[58,30],[80,16],[52,50],[78,52]].map(([x,y],i)=>bot(x,y,i)).join('')
          +path('M58 30 37 41','none','#ff6a4a',.8,'opacity=".9" stroke-dasharray="2 2"')
          +person(34,46,.42,b,1)
          +group(circle(0,0,4.5,'#2a1830','#c06aff',.5)+circle(0,0,1.6,'#ff2a2a')+path('M-6-3q-3 3 0 6M6-3q3 3 0 6','none','#c08aff',.5),'translate(86 10)','ca-drift');
      }
      case 'swarm': {
        const bot=(x,y,i)=>group(circle(0,0,2.3,'#5a2a22','#c0563a',.5)+circle(1.2,-.2,.7,'#ff4a3a')+path('M-2-2-4-4M2-2 4-4M-2 2-4 4M2 2 4 4','none','#8a94a0',.5),`translate(${x} ${y})`,'ca-hover',`style="--lag:${-i*.3}s"`);
        const surv=(x,y)=>circle(x,y,3,'none','#7dff9a',.6,'opacity=".7"')+person(x,y+2.2,.32,'#d94a3a')+blink(circle(x,y-5.5,.8,'#9dffb0'));
        return rect(6,5,88,58,'#1a1f28',1.5,a)+repeat(10,i=>path(`M${10+i*8.4} 6V62`,'none','#2c3442',.4))+repeat(6,i=>path(`M7 ${10+i*9}H93`,'none','#2c3442',.4))
          +ellipse(88,34,4.5,6,'#ff3a2a','','opacity=".35"')+surv(22,20)+surv(76,54)
          +repeat(8,i=>bot(18+(i*23)%64,12+(i*17)%44,i))
          +group(path('M51 35 82 22','none',b,1.1,'opacity=".9" stroke-dasharray="3 3"'),'','ca-glimmer')
          +group(circle(0,0,5.5,'none',b,.6,'opacity=".7"')+circle(0,0,3.2,'#2f6fd8','#cfe6ff',.6)+path('M1-1 6-3.5','none','#e8f2ff',1.4)+circle(-1,0,1,b),'translate(50 36)','ca-hover');
      }
      default: return stars+crystal(50,36,2,a);
    }
  }

  let observer;
  document.addEventListener('visibilitychange',()=>document.body.classList.toggle('gallery-motion-paused',document.hidden));
  window.GameCardArt={
    entries,
    mount(){
      observer?.disconnect();
      document.body.classList.toggle('gallery-motion-paused',document.hidden);
      const covers=document.querySelectorAll('.cover-art');
      if(!('IntersectionObserver' in window)){covers.forEach(el=>el.classList.add('cover-visible'));return}
      observer=new IntersectionObserver(items=>items.forEach(({target,isIntersecting})=>target.classList.toggle('cover-visible',isIntersecting)),{rootMargin:'120px'});
      covers.forEach(el=>observer.observe(el));
    },
    render(g){
      const entry=entries[g.title];if(!entry)return null;
      const [type,a,b,v]=entry,id=`cover-${++serial}`;
      const svg=`<svg viewBox="0 0 100 68" class="arcade-svg cover-art" aria-hidden="true" focusable="false" style="--scene-phase:${phaseFor(g.title)}s" data-cover="${type}" data-cover-title="${g.title.replaceAll('&','&amp;').replaceAll('"','&quot;')}">
        <defs>
          <linearGradient id="${id}-sky" x2=".2" y2="1"><stop stop-color="#101b2e"/><stop offset="1" stop-color="#030912"/></linearGradient>
          <linearGradient id="${id}-metal" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="#e3edf0"/><stop offset=".3" stop-color="#90a4b5"/><stop offset=".49" stop-color="#dce7eb"/><stop offset=".53" stop-color="#415567"/><stop offset="1" stop-color="#a3b5c0"/></linearGradient>
          <linearGradient id="${id}-lit"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
          <radialGradient id="${id}-haze"><stop stop-color="${a}" stop-opacity=".34"/><stop offset="1" stop-color="${a}" stop-opacity="0"/></radialGradient>
          <radialGradient id="${id}-lamp"><stop stop-color="#fffce5"/><stop offset=".2" stop-color="${a}" stop-opacity=".8"/><stop offset="1" stop-color="${a}" stop-opacity="0"/></radialGradient>
          <radialGradient id="${id}-ball" cx=".3" cy=".25" r=".8"><stop stop-color="#fff"/><stop offset=".2" stop-color="#d7f4ff"/><stop offset=".45" stop-color="#60788c"/><stop offset=".7" stop-color="#172c40"/><stop offset="1" stop-color="#adccdc"/></radialGradient>
          <linearGradient id="${id}-rays" x2="0" y2="1"><stop stop-color="#b1faff" stop-opacity=".2"/><stop offset="1" stop-color="#b1faff" stop-opacity="0"/></linearGradient>
          <linearGradient id="${id}-paint" x2=".25" y2="1"><stop stop-color="#fff4de"/><stop offset=".12" stop-color="${a}"/><stop offset=".57" stop-color="${a}"/><stop offset="1" stop-color="#172c40"/></linearGradient>
          <linearGradient id="${id}-shade" x2="0" y2="1"><stop stop-color="#020710" stop-opacity=".15"/><stop offset=".55" stop-color="#020710" stop-opacity="0"/><stop offset="1" stop-color="#020710" stop-opacity=".32"/></linearGradient>
          <clipPath id="${id}-clip"><rect width="100" height="68" rx="4"/></clipPath>
        </defs>
        <g clip-path="url(#${id}-clip)">${rect(0,0,100,68,`url(#${id}-sky)`)}${makeScene(type,a,b,v,id)}${atmosphere(type,a,b,id)}${rect(0,0,100,68,`url(#${id}-shade)`)}</g>
        ${path('M3 16V5Q3 3 5 3H19M81 3H95Q97 3 97 5V16M3 52V63Q3 65 5 65H19M81 65H95Q97 65 97 63V52','none',a,.45,'opacity=".45"')}
      </svg>`;
      return `<span class="icon-wrap particle-icon-wrap gallery-cover" style="--icon-a:${a};--icon-b:${b};--icon-c:${b};--icon-hot:#e0edf1;--icon-cool:${a}" aria-hidden="true"><span class="arcade-icon icon-cover">${svg}</span></span>`;
    }
  };
})();
