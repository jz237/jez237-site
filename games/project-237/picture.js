/* Project 237 · Bellwether Cable · 19 September 1987
   Field production, switcher, keyed titles and station breaks.
   All cues are addressed by absolute time so they work on tape, too.
   Draw onto a 960 × 720 canvas before the receiver adds its own effects. */
(function () {
  'use strict';

  const W = 960, H = 720, PI = Math.PI, TAU = 2 * PI;
  const { sin, cos, abs, sqrt, floor, ceil, min, max, round, hypot, pow } = Math;
  const FACE = {
    sans:'Arial, Helvetica, sans-serif',
    heavy:'"Arial Black", Impact, Arial, sans-serif',
    narrow:'"Arial Narrow", "Franklin Gothic Medium", sans-serif',
    deco:'"Century Gothic", Futura, "Trebuchet MS", sans-serif',
    serif:'"Times New Roman", Georgia, serif',
    book:'"Bookman Old Style", Georgia, serif',
    slab:'Rockwell, "Courier New", serif',
    brush:'"Brush Script MT", "Segoe Script", cursive',
    hand:'"Segoe Print", "Comic Sans MS", cursive',
    mono:'"Courier New", Consolas, monospace',
    tv:'Consolas, "Courier New", monospace',
    block:'Impact, "Arial Black", Arial, sans-serif'
  };
  const MILK = '#fff9e9', INK = '#11162f', GOLD = '#ffd368';
  const cache = new Map();
  const frameMedia = new Map();
  let c, state, ch, t, block, station, cue, name, calls, host, show, title, detail, shot, u, len, p;

  function sat(v) { return min(1, max(0, v)); }
  function lerp(a, b, m) { return a + (b - a) * m; }
  function fract(v) { return v - floor(v); }
  function sm(v) { v = sat(v); return v * v * (3 - 2 * v); }
  function ease(v) { return 1 - pow(1 - sat(v), 3); }
  function envelope(x, a, b, ramp=.45) { return sm((x-a)/ramp) * sm((b-x)/ramp); }
  function upper(s) { return String(s || '').toUpperCase(); }
  function two(n) { return ('0' + floor(n)).slice(-2); }
  function clock(x=t, military=false, seconds=false) {
    return (military?'23':'11') + ':' + two(30+x/60) + (seconds?':'+two(x%60):'');
  }
  function seed(x) {
    x = Math.imul(x ^ (x >>> 16), 0x7feb352d);
    x = Math.imul(x ^ (x >>> 15), 0x846ca68b);
    return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
  }
  // Small, explicit surfaces keep moving elements independent from painted scenery.
  function buffer(key, w, h, draw) {
    if (cache.has(key)) return cache.get(key);
    const can = document.createElement('canvas');
    can.width = w; can.height = h;
    const prev = c;
    c = can.getContext('2d');
    try { draw(c, w, h); } finally { c = prev; }
    cache.set(key, can);
    return can;
  }
  function vignette(intensity=.5, color='12,10,20') {
    const gradient = c.createRadialGradient(480,340,150,480,340,618);
    gradient.addColorStop(0,'rgba('+color+',0)');
    gradient.addColorStop(1,'rgba('+color+','+intensity+')');
    fill(gradient);
  }
  function grain(alpha=.12, cell=1.5) {
    const noise = buffer('paper', 192, 144, (ctx,w,h)=>{
      const pix = ctx.createImageData(w,h);
      for (let i=0;i<pix.data.length;i+=4) {
        const g = seed(i) * 255;
        pix.data[i]=pix.data[i+1]=pix.data[i+2]=g;
        pix.data[i+3]=255;
      }
      ctx.putImageData(pix,0,0);
    });
    c.save(); c.globalAlpha *= alpha; c.scale(cell,cell);
    c.fillStyle=c.createPattern(noise, 'repeat');
    c.fillRect(-500,-500,2000,1800);
    c.restore();
  }
  function place(x,y,scale=1,angle=0,scaleY=scale) {
    c.save();
    c.translate(x,y);
    if (angle) c.rotate(angle);
    c.scale(scale,scaleY);
  }
  function done() { c.restore(); }
  function fade(alpha) { c.save(); c.globalAlpha *= sat(alpha); }
  function shade(color='#050621cf',blur=2,x=3,y=4) {
    c.shadowColor=color; c.shadowBlur=blur; c.shadowOffsetX=x; c.shadowOffsetY=y;
  }
  function clearShade() { c.shadowColor='transparent'; c.shadowBlur=c.shadowOffsetX=c.shadowOffsetY=0; }
  function glow(color,blur=12) { shade(color,blur,0,0); }
  function grad(x,y,x2,y2,...colors) {
    const g = c.createLinearGradient(x,y,x2,y2);
    colors.forEach((v,i)=>Array.isArray(v) ? g.addColorStop(v[0],v[1]) : g.addColorStop(i/(colors.length-1),v));
    return g;
  }
  function rad(x,y,r,...colors) {
    const g = c.createRadialGradient(x,y,0,x,y,r);
    colors.forEach((v,i)=>Array.isArray(v) ? g.addColorStop(v[0],v[1]) : g.addColorStop(i/(colors.length-1),v));
    return g;
  }
  function chrome(top,h) {
    return grad(0,top,0,top+h,'#fcfffe',[.20,'#d5f1ff'],[.38,'#839edc'],[.485,'#f7ffff'],[.51,'#303365'],[.74,'#abb7f1'],[1,'#ffffff']);
  }
  function gild(top,h) {
    return grad(0,top,0,top+h,'#fffad2','#ffdd77','#e4862a','#fff2a6','#c57c23');
  }
  function fill(color) { box(0,0,W,H,color); }
  function box(x,y,w,h,col) { c.fillStyle=col; c.fillRect(x,y,w,h); }
  function border(x,y,w,h,col,line=2) { c.lineWidth=line; c.strokeStyle=col; c.strokeRect(x,y,w,h); }
  function clip(x,y,w,h) { c.save(); c.beginPath(); c.rect(x,y,w,h); c.clip(); }
  function seg(x1,y1,x2,y2,col,line=2) {
    c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2); stroke(col,line);
  }
  function path(points, close=true) {
    c.beginPath(); c.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    if(close)c.closePath();
  }
  function area(col) { c.fillStyle=col; c.fill(); }
  function stroke(col,line=2) { c.strokeStyle=col; c.lineWidth=line; c.stroke(); }
  function poly(points,col,edge,width=2) {
    path(points);
    if(col)area(col);
    if(edge)stroke(edge,width);
  }
  function line(points,col,width=2) { path(points,false); stroke(col,width); }
  function oval(x,y,rx,ry,col,edge,width=2,rotation=0) {
    c.beginPath(); c.ellipse(x,y,max(0,rx),max(0,ry),rotation,0,TAU);
    if(col)area(col);
    if(edge)stroke(edge,width);
  }
  function disc(x,y,r,col,edge,width=2) { oval(x,y,r,r,col,edge,width); }
  function arc(x,y,r,a,b,col,width=2) {
    c.beginPath(); c.arc(x,y,r,a,b); stroke(col,width);
  }
  function star(x,y,w,h,col=MILK,spokes=4,angle=0) {
    c.beginPath();
    for(let i=0;i<spokes*2;i++){
      const d = angle + i*PI/spokes, r = i%2 ? .16 : 1;
      c.lineTo(x+w*cos(d)*r,y+h*sin(d)*r);
    }
    c.closePath(); area(col);
  }
  function sparkle(x,y,r,q=1,color='#fff8d7') {
    if(q<.015)return;
    fade(q);
    disc(x,y,r*1.2,rad(x,y,r*1.2,color,'#ffc67744','#ffcf6200'));
    star(x,y,r*q,r*q*1.48,'#fffef3');
    star(x,y,r*q*.36,r*q*.36,'#fffdf6',4,PI/4);
    done();
  }
  function type(s,x,y,size,color,face='sans',weight=700,align='left',width=950,edge=null,line=2) {
    if(s===undefined || s===null || s==='')return;
    c.font=weight+' '+size+'px '+(FACE[face]||face);
    c.textBaseline='middle'; c.textAlign=align;
    if(edge){ c.lineWidth=line; c.strokeStyle=edge; c.strokeText(s,x,y,width); }
    c.fillStyle=color; c.fillText(s,x,y,width);
  }
  function center(s,x,y,size,color,face='sans',weight=700,width=850,edge=null,line=2) {
    type(s,x,y,size,color,face,weight,'center',width,edge,line);
  }
  function spaced(s,x,y,size,space,col,face='sans',weight=700,width=850,align='center') {
    if(!s)return;
    c.save(); c.letterSpacing=space+'px';
    type(s,x,y,size,col,face,weight,align,width);
    done();
  }
  function raised(s,x,y,size,top,shadow,face='heavy',weight=900,width=850,depth=9) {
    c.save(); shade('#051029a6',6,7,9);
    center(s,x+depth,y+depth,size,shadow,face,weight,width);
    clearShade();
    for(let i=depth-2;i>0;i-=2)center(s,x+i,y+i,size,shadow,face,weight,width);
    center(s,x,y,size,top,face,weight,width);
    done();
  }
  function asset(key) {
    if(!key)return null;
    if(frameMedia.has(key))return frameMedia.get(key);
    const image=state.images && state.images[key];
    const available=!!image&&image.complete!==false&&image.naturalWidth!==0&&!(image.readyState<2);
    frameMedia.set(key,available?image:null);
    return available?image:null;
  }
  // If an optical insert is still loading, route an adjacent field camera.
  const neighboringViews={rain:'street',dam:'bridge',marquee:'town',table:'porch',attic:'stairwell',
    woods:'bridge',nest:'porch',dance:'marquee',keys:'key',rose:'coffee',car:'alder',reef:'dam',
    clock:'tower',visitor:'hall',starling:'tower',heron:'bridge',moth:'porch',frog:'rain',crayfish:'dam'};
  function sourceFor(key){
    return asset(key)||asset(neighboringViews[key])||asset(neighboringViews[neighboringViews[key]]);
  }
  // Every source is sampled as an intact lens plate, with no character deformation.
  function photo(key,x=0,y=0,w=W,h=H,zoom=1,fx=.5,fy=.5,paper=false) {
    const lens=state.cue?window.Lens237?.(state,key)||key:key;
    const image=(paper&&asset('still:'+lens))||sourceFor(key);
    if(!image)return false;
    const iw=image.videoWidth||image.naturalWidth||image.width, ih=image.videoHeight||image.naturalHeight||image.height;
    if(!iw||!ih)return false;
    const z=max(w/iw,h/ih)*max(1,zoom);
    const sw=w/z, sh=h/z;
    const sx=(iw-sw)*sat(fx),sy=(ih-sh)*sat(fy);
    c.drawImage(image,sx,sy,sw,sh,x,y,w,h);
    key=lens;
    if((key==='room'&&t>=1215)||key==='phone'||key==='tape'||key==='clock'){
      clip(x,y,w,h);
      place(x-sx*z,y-sy*z,iw*z/768,0,ih*z/576);
      if(key==='room')roomRelay(image);
      if(key==='phone')directoryMedallion();
      if(key==='tape')vhsLabel();
      if(key==='clock')clockDrums();
      done();done();
    }
    return true;
  }
  // Drive the four physical windows from the selected tuner or VHS clock.
  function clockDrums(){
    const cards=s=>['11',...two(30+s/60).split(''),two(s%60)];
    const before=cards((floor(t)+1799)%1800),present=cards(floor(t));
    const p=sat(fract(t)/.155);
    for(const [i,[x,w]] of [[171,135],[323,69],[406,61],[485,132]].entries()){
      const mid=x+w/2;
      place(mid,265+i*.6,1,.005);
      clip(-w*.5,-64,w,128);
      const draw=(d,half,scaleY=1)=>{
        if(scaleY<.001)return;
        place(0,0,1,0,scaleY);
        clip(-w/2,half<0?-65:0,w,65);
        box(-w/2,-65,w,130,grad(0,-65,0,65,'#0d0b0a','#1b1916','#100f0e'));
        center(d,0,6,130,half<0?'#e5daca':'#d2c6b5','Arial',800,w-8);
        if(scaleY<.96)box(-w/2,-65,w,130,'rgba(12,7,0,'+((1-scaleY)*.58)+')');
        done();done()
      };
      const moving=p<1&&before[i]!==present[i];
      draw(present[i],-1);draw(moving?before[i]:present[i],1);
      if(moving){
        const front=p<.5;
        draw(front?before[i]:present[i],front?-1:1,Math.abs(cos(p*PI)))
      }
      for(let r=-62;r<64;r+=3)box(-w/2,r,w,1,'#220b0009');
      box(-w/2,-2,w,4,'#090808');box(-w/2,2,w,1,'#e1b99e38');
      done();done()
    }
  }
  function directoryMedallion(){
    place(365,249,1,-.42,.82);
    oval(0,0,49,44,grad(0,-44,0,44,'#fff5dd','#f9e5b9'),'#c9986d',1.5);
    disc(0,0,33,null,'#976145',1.25);
    center('BT',0,-1,25,'#713f29','serif','italic 700',37);
    done();
  }
  function vhsLabel(){
    const ad=cue.kind==='ad';
    const label=ad?'RELAY':ch===20?'MUNICIPAL':ch===11?'FAMILY REEL':'NIGHT WATCH';
    box(290,195,189,94,grad(0,196,0,288,'#d4d2cb','#fffae8','#e7dfd5'));
    if(!ad&&cue.at===990&&(ch===2||ch===11))return;
    for(let j=0;j<5;j++){
      const y=201+j*7;
      poly([296,y,355-j*5,y,351-j*5,y+5,296,y+5],['#d43b2b','#ed9a3c','#eebe22','#3d998b','#2d63ae'][j]);
    }
    type(label,357,217,ad?24:16,'#181d37','sans','italic 900','left',114);
    type(ad?'VIDEO CASSETTE':ch===20?'OFFICIAL COPY':'BELLWETHER',298,250,14,'#2b3142','mono',700,'left',175);
    seg(298,267,467,267,'#383d49',1.2);
    type('VHS',465,279,11,'#181d37','sans',900,'right',37);
  }
  function roomRelay(room) {
    // The tiny screen on the far side of the return. It is another broadcast
    // plane, so it keeps the correct angle and bezel through an optical zoom.
    const nested=(t>=1245&&t<1260)||(t>=1710&&t<1725);
    const moth=ch===4&&t>=1560&&t<1590;
    const source=nested?room:moth?sourceFor('moth'):asset('stillhost2')||asset('host2');
    if(!source)return;
    const gain=.83+.039*sin(32*t);
    fade(gain);
    disc(250,242,148,rad(250,242,148,'#b1cfef38','#89aeff00'));
    c.save();
    c.transform(65/96,-36/96,8/72,42/72,199,222);
    c.beginPath();c.roundRect(0,0,96,72,8);c.clip();
    c.drawImage(source,0,0,96,72);
    if(nested){
      c.save();c.transform(.084,-.047,.013,.075,25,28);
      c.drawImage(room,0,0,96,72);done();
    }else if(!moth){
      poly([0,51,86,51,81,61,0,61],'#213c78');box(0,61,77,3,'#ef9f4e');
      center('2',11,55,13,'#fff0ca','heavy',900,12);
      type('MARA VALE',22,56,7,'#fff6ce','sans',900,'left',49);
    }
    for(let j=0;j<72;j+=3)box(0,j,96,.77,'#11151f69');
    c.globalCompositeOperation='saturation';fill('#bbb');
    done();
    disc(280,226,1.3,'#ffdbab');done();
  }
  function plate(key=shot,style=0,fx=.5,fy=.46) {
    // The cross-patch briefly gives different studios the same raw lens feed.
    if(!state.ending && ((key==='room'&&t>=1215&&t<1230) ||
      (t>=915&&t<1020&&[2,11,237].includes(ch)) ||
      (key==='table'&&t>=1095&&t<1110))) {
      style=.62;fx=.5;fy=.44;
    }
    const live=/^host/.test(key);
    const m=style||1;
    const dolly=live ? .045 : .09;
    const push=key==='room'&&[2,4,11,33].includes(ch)?sm((u-4.8)/6.6):0;
    const zoom=1.015+dolly*(m<0?(1-sm(p)):sm(p))*abs(m)+1.32*push;
    const sway=(live ? .03 : .21)*sin(.63*(cue.at||0)+2.7*p)*(1-push);
    if(push){fx=lerp(fx,.16,push);fy=lerp(fy,.32,push);}
    if(!photo(key,0,0,W,H,zoom,fx+sway,fy)) {
      if(!photo('town') && !photo('host'+ch))fill(grad(0,0,680,H,'#274259','#261735','#743d37'));
    } else if(!live && !sourceFor(key).videoWidth) {
      place((1-zoom)*W*sat(fx+sway),(1-zoom)*H*sat(fy),zoom);
      localLight(state.cue?window.Lens237?.(state,key)||key:key);
      done();
    }
  }

  function lamp(x,y,r,strength,warm=true){
    if(strength<.01)return;
    fade(strength);
    disc(x,y,r,rad(x,y,r,warm?'#fff4d2':'#fff5ef',warm?'#ffbd5f7d':'#ff3b398e',warm?'#ff953200':'#ff212100'));
    done();
  }
  function reflections(x,y,v,w,h,col) {
    for(let j=0;j<16;j++) {
      const n=seed(2683+j);
      const phase=fract(.37*v+j*.45);
      const xx=x+(seed(j+876)-.5)*w+sin(v*1.65+7*j)*w*.24;
      const yy=y+n*h+sin(v*2.3+j)*2;
      fade(.53*sin(phase*PI));box(xx,yy,3+n*17,.75+n*2,col);done();
    }
  }
  // Local lighting is drawn in lens coordinates, before any title key.
  function localLight(key) {
    if(key==='tower'){
      const f=envelope(fract(.61*t),.01,.62,.26);
      lamp(500,155,48,.91*f,false);lamp(473,158,31,.66*f,false);
      reflections(476,572,t,46,149,'#ff5645');
    }else if(key==='alder'){
      const lights=[[80,349],[216,368],[620,398],[771,426],[879,400]];
      for(let i=0;i<lights.length;i++){
        const [x,y]=lights[i], extinction=ch===4&&block===0&&u>3.5;
        lamp(x,y,50,.28+.16*sin(t*1.57+i));
        reflections(x,551,t+i,33,177,'#ffbe6c');
        if(extinction){
          fade(sm((u-3.5-i*.23)/.96));
          disc(x,y,88,rad(x,y,88,'#201715cc','#1c171900'));done();
        }
      }
      if(ch===4&&block===0) {
        fade(sm((u-4.2)/2));fill('#0d132f82');done();
        for(let i=0;i<5;i++){
          const [x,y]=lights[i];
          luna(t+.27*i,x+18*sin(t+i),y+25*cos(.94*t+i),.116,2+i);
        }
      }
    }else if(key==='town'){
      const f=envelope(fract(.08*t),.57,.74,.068);
      fade(.17*f);fill(grad(0,0,0,368,'#d3e3f9','#cce6ff00'));done();
      for(const [x,y] of [[684,293],[721,215],[457,335],[588,277]]){
        for(let j=0;j<9;j++){
          const q=fract(t*.083+j*.13);
          const xx=x-45*q+17*q*sin(t*.51+j);
          const yy=y+12-167*q;
          const r=12+41*q;
          fade(.17*sin(PI*q));
          disc(xx,yy,r,rad(xx,yy,r,'#e4d4dd','#d8e4ee00'));done();
        }
      }
      reflections(806,568,t,18,55,'#e6ac7e');
      reflections(489,476,t+1,15,73,'#ffb869');
      for(let j=0;j<14;j++){
        const x=688+seed(j+883)*260,y=241+seed(j+565)*28;
        const a=sin(.68*t+j)*.42+.43;
        lamp(x,y,3,a);
      }
    }else if(key==='bridge'){
      for(let i=0;i<3;i++)reflections(573+87*i,604,t+i,14,119,'#edb26a');
      const x=fract(t*.014)*1380-245;
      disc(x,433,296,rad(x,433,296,'#ffebd00d','#ffdccb00'));
    }else if(key==='van'){
      lamp(706,451,65,.35+.19*sin(1.8*t));
      lamp(366,121,54,.34+.1*sin(t*2.43));
      reflections(692,646,t,34,72,'#fbd263');
      reflections(176,524,t+1,21,181,'#ffb568');
    }else if(key==='exchange'){
      const bulbs=[[112,60],[156,71],[182,101],[236,93],[290,125],[379,140],[461,171],[542,187],[618,187],[688,214],[730,236]];
      for(const [i,[x,y]] of bulbs.entries()){
        const q=envelope(fract(t*.37+i*.09),.03,.73,.21);
        lamp(x,y,51-i*2.07,q*.85);
      }
    }else if(key==='receiver'){
      clip(0,0,960,148);
      rain(t,32,.17);done();
      lamp(843,65,173,.18+.084*sin(.9*t));
    }else if(key==='rain'){
      rain(t,91,.13,.11,ch===13&&block===3);
    }else if(key==='reef')caustics(t);
    else if(key==='coffee')steam(436,229,t);
  }
  function matte(a=.5,h=245) { box(0,H-h,W,h,grad(0,H-h,0,H,'#080a1900','rgba(4,5,14,'+a+')')); }
  function rain(x,amount=85,alpha=.25,drift=.18,up=false) {
    fade(alpha);
    c.beginPath();
    for(let i=0;i<amount;i++){
      const speed=(.48+.75*seed(134+i))*916;
      const dx=seed(493+i)*1150 - x*speed*drift;
      const xx=fract(dx/1140)*1140-90;
      const yy=fract(seed(567+i)+x*(up?-1:1)*speed/780)*780-30;
      c.moveTo(xx,yy); c.lineTo(xx+speed*.018*drift,yy-speed*.018*(up?-1:1));
    }
    stroke('#d4f0ff',1.5); done();
  }
  function motes(x,n=30,alpha=.45,speed=1,color='#fff3ac') {
    for(let i=0;i<n;i++){
      const z=seed(899+i), h=x*(.5+z)*speed;
      const xx=fract(seed(744+i)+.024*h)*1040-40+26*sin(.78*h+i);
      const yy=seed(579+i)*744+16*sin(.9*h+24*i);
      fade(alpha*(.65+.34*sin(1.7*h+i)));
      disc(xx,yy,1+2.4*z,color);
      done();
    }
  }
  function photoRain(key=shot) {
    if(['alder','tower','van','booth','bridge','street','ruth','town','porch','alley','marquee','car'].includes(key))
      rain(t,97,.17);
  }
  function diagonalSwipe(progress,col='#fff4c7',width=40) {
    const x=progress*1540-190;
    if(x< -width||x>1240+width)return;
    poly([x,0,x+width,0,x+width-250,H,x-250,H],col);
  }

  // A shared municipal base map appears on the news desk, the weather feed
  // and the public-access wall. The gap always lies west of the river bend.
  function county(style='weather') {
    const wx=style==='weather', paper=style==='paper';
    const palette=paper ?
      ['#efe1ad','#e7d5a1','#e7deb8','#dfd4ac','#eddab4','#f3d598'] :
      wx ? ['#317353','#2f705f','#207865','#2e6f58','#367b62','#2c7459'] :
        ['#496597','#455d95','#3d568a','#4e678e','#39568f','#405587'];
    const river=[-20,186,80,210,149,184,200,190,248,244,291,255,324,250,352,277,391,278,448,322,480,321,517,296,577,307,609,337,665,331,721,365,759,353,841,388,851,459,960,494];
    const paperLine=paper?'#9a8b6c':wx?'#8bb2a0':'#7892bb';
    c.drawImage(buffer('county'+style,960,720,()=>{
      box(0,0,W,H,palette[0]);
      const knot=(i,j)=>[144*i+21*seed(988*i+22*j),102*j+29*seed(281*i+41*j)];
      for(let i=-1;i<8;i++)for(let j=-1;j<8;j++){
        const a=knot(i,j), b=knot(i+1,j), d=knot(i+1,j+1), e=knot(i,j+1);
        poly([...a,...b,...d,...e],palette[(i+j*3+12)%6],paperLine,2);
      }
      for(let k=0;k<28;k++){
        const x=seed(19*k+22)*1100,y=seed(k+99)*760;
        c.save();c.translate(x,y);c.rotate(-.72);
        for(let i=1;i<5;i++){
          c.beginPath();
          for(let j=0;j<=25;j++){
            const a=j/25*TAU, r=.78+.15*cos(2*a+.24*k)+.07*sin(4*a-.18*k);
            c.lineTo(cos(a)*r*21*i,sin(a)*r*11*i);
          }
          stroke(paper?'#a2865638':'#dce9bb1e',1.6);
        }
        done();
      }
      line(river,paper?'#5c7b87':wx?'#164d76':'#072b63',20);
      line(river,paper?'#94b9ba':wx?'#4891d1':'#65b0d9',13);
      for(let i=0;i<3;i++){
        let x=river[i*12+6],y=river[i*12+7];
        c.beginPath(); c.moveTo(x,y);
        for(let j=0;j<25;j++){
          x+= (seed(33*i+j+851)-.68)*59;
          y+= (i%2 ? 1:-1) * (10+seed(153*j)*22);
          c.lineTo(x,y);
        }
        stroke(paper?'#7499ac':'#5787bc',4);
      }
      const highways=[
        [-40,427,125,414,196,381,350,370,457,338,520,336,590,311,646,229,755,176,977,142],
        [169,-20,160,82,196,162,276,193,390,224,432,280,454,338,456,405,390,523,408,653,392,761],
        [101,722,126,529,206,463,241,462,275,418,369,375,483,345,610,415,704,502,774,654,765,721],
        [745,-25,733,97,699,130,710,185,679,238,696,336,669,384,676,461,709,525,792,526,947,649]
      ];
      for(const road of highways){
        line(road,paper?'#893c24':wx?'#2b4749':'#253467',6.5);
        line(road,paper?'#fff5be':wx?'#fff1b3':'#e5c792',3);
      }
      for(let j=0;j<12;j++){
        const x=407+j*9, y=302+j*7;
        seg(x,307,x+17,370,paper?'#bb6858':'#e4d2b0b0',2);
        seg(405,y,515,y-9,paper?'#bb6858':'#e4d2b0b0',2);
      }
      if(paper)grain(.14);
    }),0,0);
  }
  function townLabels(dark=false,weather=false,missing=false) {
    const col=dark?'#292519':'#fffcda';
    const edge=dark?'#eee3bf':'#0b1f34';
    const nearby=[
      ['PINE RIDGE',258,150],['FERRY HILL',682,197],
      ['MILL CREEK',180,405],['HARTLEY',694,455]
    ];
    if(!weather)nearby.push(['BELLWETHER',469,350],['OLD DAM',491,223]);
    c.save(); c.lineJoin='round';
    for(const [label,x,y] of nearby){
      const size=label==='BELLWETHER'?36:26;
      disc(x,y,6.7,col,edge,3);
      center(label,x,y+26,size,col,dark?'slab':'narrow',700,284,edge,3.5);
    }
    if(!weather&&!missing){
      disc(406,303,8,dark?'#c82318':'#f3ae58',edge,2);
      type('ALDER ST.',390,304,26,dark?'#932524':'#ffd77a','sans',900,'right',220,edge,4);
    }
    done();
  }
  function grid(x,y,w,h,step,col,width=1) {
    c.beginPath();
    for(let i=x;i<=w+x;i+=step){c.moveTo(i,y);c.lineTo(i,y+h);}
    for(let j=y;j<=h+y;j+=step){c.moveTo(x,j);c.lineTo(x+w,j);}
    stroke(col,width);
  }
  function globe(x,y,r,time,color,weight=1.8) {
    place(x,y);
    disc(0,0,r,null,color,weight);
    for(let i=-3;i<=3;i++){
      const h=i/4*r, w=sqrt(r*r-h*h);
      c.beginPath(); c.moveTo(-w,h);
      c.quadraticCurveTo(0,h+24*(w/r),w,h);
      stroke(color,weight);
    }
    for(let i=0;i<10;i++){
      const a=fract(time*.034+i/10)*PI;
      c.beginPath();
      for(let j=0;j<=22;j++){
        const b=PI*j/22;
        c.lineTo(r*cos(a)*sin(b),-r*cos(b)+12*sin(a)*sin(b));
      }
      stroke(color,weight);
    }
    done();
  }

  // BVT2. A traveling sun, gold rails, cobalt wedges and a chrome face.
  function newsMark(x,y,k=.5,banner=true) {
    place(x,y,k);
    c.transform(1,0,-.13,1,0,0);
    disc(0,1,81,grad(0,-80,0,82,'#ffdb45','#ed4c1d','#991638'),'#fbd87c',4);
    c.save(); c.clip();
    for(let i=0;i<7;i++)box(-84,-2+i*12,170,2+i*.79,'#242373');
    done();
    raised('2',-4,0,218,chrome(-84,150),'#14265c','heavy',900,151,8);
    if(banner){
      box(-80,48,160,42,'#15235e');
      box(-80,48,160,3,'#ffc94d');
      spaced(calls,0,73,37,3,MILK,'sans',900,154);
    }
    done();
  }
  function newsRail(head,sub,amount=1) {
    const dx=-914*(1-ease(amount));
    place(dx,10);
    c.save(); shade('#050f2c99',5,5,8);
    poly([-60,439,843,439,806,515,-60,515],grad(0,439,0,516,'#2059a0','#17286d','#0a1345'));
    clearShade();
    poly([-10,431,854,431,849,439,-10,439],grad(0,0,856,0,'#ac2636','#ff5744','#ffd867'));
    poly([848,442,864,442,828,515,811,515],'#fab72b');
    poly([872,442,880,442,844,515,836,515],'#f47527');
    poly([-10,515,805,515,783,555,-10,555],grad(0,515,0,554,'#f8cb65','#ffa635'));
    box(181,440,5,76,'#fbdd81');
    shade('#02082b',1,3,4);
    type(head,203,480,48,'#fffeef','sans','italic 900','left',586);
    clearShade();
    type(upper(sub),201,539,28,'#131a42','narrow',900,'left',560);
    done();
    newsMark(117,490,.74,true);
    done();
  }
  function newsId() {
    const k=sm(p*1.95);
    fill(grad(0,0,775,720,'#050e3b','#194da3','#0b276c','#111332'));
    c.save();c.globalCompositeOperation='screen';
    photo('town',0,0,W,H,1.2-.18*k,.32,.68);
    done();
    fill(grad(0,0,0,720,'#0b1f5b23','#0e267c49','#000b38bc'));
    globe(596+32*sin(.4*u),310,294+38*k,t,'#74cff285',2.2);
    for(let i=0;i<8;i++){
      const y=418+i*16;
      const m=ease((u-.08*i)/.93);
      poly([0,y,1030*m,y-190,1030*m,y-177,0,y+7],i<4?'#e9482780':'#ffbd4a9a');
    }
    const dx=-820*(1-ease((u-.28)/.79));
    place(dx,0);
    poly([0,280,980,280,898,417,0,417],grad(0,280,0,417,'#222676db','#112c60e8','#081847f6'));
    poly([0,263,980,263,970,278,0,278],'#ffb733');
    box(0,422,905,8,'#f65d34');
    box(0,435,877,4,'#ffbd4e');
    newsMark(251,330,1.73,false);
    place(608,319,1);
    c.transform(1,0,-.14,1,0,0);
    raised(calls,0,14,151,chrome(-46,111),'#131547','heavy',900,485,8);
    spaced('BELLWETHER',-3,75,35,12,MILK,'sans',700,464);
    done();
    done();
    const a=envelope(u,.6,len+.4,.6);
    fade(a);
    c.save(); shade('#0a102b',2,3,5);
    center('The Night Desk',483,510,66,'#ffdb78','serif','italic 700',757);
    clearShade(); done(); done();
    sparkle(654,277,58,envelope(u,.86,1.79,.45));
    diagonalSwipe(fract((u+1.22)/5)*3-.9,'#fff1a52b',98);
    vignette(.45);
  }

  const families=[
    ['Keel','Rios','Pool'],['March','Fields','Bunce'],['Hsu','Baker','Vale'],
    ['Booker','Lane','Costa'],['Kerr','May','Ellis'],['Goodwin','Nash','Bell']
  ];
  const familySlots=[615,630,660,675,690,705];
  function rollCall(i) {
    const a=envelope(u,4.85,14.6,.39);
    fade(a); place(922*(1-ease((u-4.8)/.65)),i===2?64:0,i===2?.75:1);
    const side=i===2?84:514;
    box(side,131,359,288,grad(0,121,0,444,'#214a94ee','#0d154ae6'));
    box(side,123,359,8,'#ffc56c');box(side,414,359,6,'#ef7734');
    box(side,130,359,64,'#94162dd6');
    c.save();shade();
    type('ALDER STREET',side+23,165,32,'#fffaed','sans','italic 900','left',310);
    for(let j=0;j<3;j++){
      const q=sm((u-4.96-.51*j)/.34);
      const y=236+66*j;
      fade(q);
      type(families[i][j],side+78,y,42,'#fffbd9','sans',700,'left',247);
      line([side+22,y,side+34,y+12,side+57,y-15],'#ffd166',6);done();
    }
    done();done();done();
  }
  function erasedSheet() {
    const vanishing=cue.at===870||cue.at===1335, empty=cue.at===750;
    const q=vanishing?sm((u-7.4)/3):0;
    c.save();
    fade(envelope(u,5.14,len-.43,.52));
    fill('#081533ef');
    place(472,318,.95+.05*sm((u-5)/8),-.03+.015*sm((u-4)/8));
    shade('#060f29ba',6,8,9);
    box(-347,-224,694,445,'#ebe2cf');clearShade();
    for(let j=0;j<6;j++)seg(-311,-84+j*53,307,-84+j*53,'#766b525c',1.7);
    type('NIGHT DESK    /    CALL SHEET',-308,-167,30,'#253556','mono',700,'left',625);
    seg(-310,-140,311,-140,'#263556',3);
    for(let i=0;i<6;i++)for(let j=0;j<3;j++){
      const x=-292+201*j,y=-105+i*53;
      const alpha=1-sm((q-.09*i-.06*j)*3.6);
      if(!empty) {
        fade(alpha);type(families[i][j],x+37,y,30,'#292941','mono',700,'left',144);done();
      }
      line([x,y,x+9,y+10,x+23,y-11],'#9f2022',4);
    }
    done();done();done();
  }
  function newsComparison() {
    const n=cue.at;
    fade(envelope(u,6.75,len-.18,.42));
    fill(grad(0,0,0,690,'#1e4489','#10194f'));
    for(let j=0;j<7;j++)box(-5,439+18*j,973,6,'#3760a3');
    c.save();shade();
    center(n===405?'MAIL RETURNED':'ALDER STREET',480,108,54,'#fff8d6','heavy','italic 900',724);
    done();
    for(let j=0;j<2;j++){
      const x=73+j*421;
      box(x,179,393,300,'#0b1337');border(x,179,393,300,'#f2ba55',4);
      const key=j===0?'alder':n===405?'porch':'dam';
      if(!photo(key,x+5,184,383,289,1.03+.08*sm((u-7)/6)))photo('town',x+5,184,383,289);
      if(n===405&&j===1){
        place(x+192,329,1,-.16);
        border(-145,-44,290,81,'#d04c3c',8);
        center('VACANT',0,-1,64,'#e8513c','block',500,257);done();
      }
      c.save();shade();
      center(j===0?'OUR CAMERA':n===405?'POST OFFICE':'IMAGE ON FILE',x+194,526,34,'#ffd778','sans','italic 900',373);
      done();
    }
    done();
  }
  function news() {
    const aware=!!(state.insert||cue.reactive||t>=1200) && (shot==='host2'||offCamera);
    const isHost=shot==='host2', isMap=shot==='map';
    const first=cue.at===0 && !aware;
    if(isMap) {
      county('news');
      townLabels(false,false,cue.at!==645 && t<1200);
      const f=fract(u*.53), r=20+62*f;
      disc(406,303,19,'#ffd04849','#ffc83b',3);
      fade(1-sm(f)); disc(406,303,r,null,'#ffbd47',5); done();
      poly([0,0,980,0,920,93,0,93],'#111955');
      box(0,90,W,7,'#ffaa28');
      c.save();shade();
      type('RIVER DISTRICT',77,64,39,MILK,'heavy','italic 900','left',540);
      done();
    } else {
      plate(shot,aware?1.75:(floor(cue.at/9)%2?-.8:.78),.52,isHost?.35:.5);
      photoRain();
      matte(.48,311);
      vignette(.29);
    }
    const badge=!isMap && !isHost && !aware && !['exchange','receiver','table','key','tape','phone','visitor','hall'].includes(shot);
    const cameraTag={15:'West footbridge',30:'Alder Street',45:'West landing',75:'Lyric Theatre',90:'Uphill line',135:'South bank',165:'Relay tower'};
    const tagOut=({15:4.25,30:4.85,45:3.35})[cue.at]||(isHost||offCamera?5.7:4.75);
    const a=first?envelope(u,-1,8.2,.55):envelope(u,0,min(len,tagOut),.46);
    if(!aware||(!state.insert&&u<4.8)) {
      fade(a);
      const byline=detail || (isHost?'Mara Vale    /    The Night Desk':cameraTag[cue.at]?cameraTag[cue.at]+'   •   Bellwether':'Bellwether, Pennsylvania');
      newsRail(first?(offCamera?'Alder Street':'Mara Vale'):title||host||'Mara Vale',first?(offCamera?'South bank   /   Bellwether':'The Night Desk    •    Bellwether'):byline,first?1:u/.43);
      done();
    }
    c.save();
    if(badge){
      poly([70,57,193,57,175,97,52,97],'#ad1c28');
      const library=/file|yesterday|archive/i.test(title)||['tower','dam'].includes(shot)||[450,690].includes(cue.at);
      center(library?'FILE':'LIVE',121,80,34,'#fffcdf','sans','italic 900',112);
    }
    if(a<.4 && !aware)newsMark(832,98,.51,true);
    if(first && isHost && a>=.4) {
      shade('#0a1131af',2,3,4);
      type('11:30 PM',885,80,31,MILK,'sans','italic 900','right',189);
    }
    if(aware && (u>4.4||state.insert)) {
      fade(state.insert?sm((u-.43)/.6):sm((u-4.4)/.38));
      shade('#251d0f',3,2,3);
      type(offCamera?'RETURN FEED':'STUDIO A',109,74,25,'#fff4d0','tv',700,'left',220);
      disc(84,73,8,'#ed6b4e');
      type(clock(t,true,true),881,74,25,'#fff4d0','tv',700,'right',220);
      done();
    }
    done();
    if(state.insert)return;
    const group=familySlots.indexOf(cue.at);
    if(group>=0&&u>4.8&&!isHost)rollCall(group);
    if([750,870,1335].includes(cue.at)&&u>5.1&&!isHost)erasedSheet();
    if([405,540,1155,1530].includes(cue.at)&&u>6.72)newsComparison();
    if(cue.at===735&&u>5.86){
      fade(sm((u-5.86)/.27));plate('rain');rain(t,171,.29,.43);
      c.save();shade('#171323',3,3,3);
      type('PLAY',84,82,35,'#eee7e2','mono',700);
      type('STUDIO TAPE',883,82,32,'#eee7e2','mono',700,'right',376);
      done();done();
    }
  }

  // WILD 4. A 16 mm natural history unit with titles from a book press.
  function fir(x,y,h,color) {
    place(x,y,h/100);
    box(-1,-96,2.8,100,color);
    for(let j=0;j<7;j++){
      const y=j*11-100,w=6+2.5*j;
      poly([0,y,-w,y+20,-.47*w,y+18,-w*.95,y+24,0,y+21,w*.92,y+23,.57*w,y+18,w,y+20],color);
    }
    done();
  }
  function flock(time,xOffset=0,n=21,scale=1,tint='#10191d') {
    place(xOffset,0,scale);
    for(let i=0;i<n;i++){
      const z=.57+seed(472+i)*.84, w=seed(177+i);
      const x=fract(time*.058+seed(589+i)*.655)*1570-335;
      const y=153+sin(x*.007-1.14*time+1.8*w)*42 + w*98 + 6*sin(2.1*time+i*5);
      const beat=sin(time*(10+4*w)+19*i);
      place(x,y,z,.1*(beat-1));
      c.beginPath();c.moveTo(-13,beat*10-4);
      c.quadraticCurveTo(-6,-10+beat*6,0,0);
      c.quadraticCurveTo(5,-11+beat*7,17,beat*12-1);
      c.quadraticCurveTo(6,-6+beat*8,1,3);
      c.lineTo(-6,2); c.quadraticCurveTo(-7,beat*7-4,-13,beat*10-4);
      area(tint); oval(1,0,5,2,tint);done();
    }
    done();
  }
  function luna(time,x,y,k,angle=0) {
    place(x,y,k,angle);
    const beat=time*14+.34*sin(time*2.8);
    const hover=.68+.32*cos(beat);
    // Both forewings and trailing hindwings hinge at the thorax.
    for(const side of [-1,1]){
      place(side*2,0,side*hover,.035*sin(beat+side*.2),1);
      c.beginPath();c.moveTo(1,-6);
      c.bezierCurveTo(48,-12,63,22,35,37);
      c.bezierCurveTo(19,47,34,55,19+6*cos(beat),86);
      c.quadraticCurveTo(20,56,10,41); c.quadraticCurveTo(-2,29,1,-6);
      area(grad(0,0,38,54,'#fefaed','#cfefc2','#fcf2cf'));stroke('#c1baa0',1);
      c.beginPath(); c.moveTo(0,-9);
      c.bezierCurveTo(23,-31,47,-49,78,-54);
      c.quadraticCurveTo(74,-47,72,-10);
      c.bezierCurveTo(65,13,35,14,3,5);
      c.closePath(); area(grad(4,-24,69,-8,'#fffee9','#dcf5d7','#f0e6bc'));stroke('#b7b290',1.3);
      c.beginPath();c.moveTo(1,-9);c.quadraticCurveTo(44,-48,78,-54);
      stroke('#8e5b47',4);
      for(let j=0;j<8;j++)seg(5,-4,62-j*j*.91,-38+j*6.7,'#9ba47366',.85);
      for(const [xx,yy] of [[37,-16],[21,23]]){
        oval(xx,yy,6.5,5.5,'#975755','#af8054',1.5);
        oval(xx,yy+1,5,3.5,'#251e3d');
        disc(xx+1,yy,2.8,'#fff9c9');
      }
      done();
      c.beginPath();c.moveTo(0,-11);c.quadraticCurveTo(side*6,-23,side*14,-26);stroke('#f8ebc6',2);
    }
    oval(0,8,4,20,'#d8c799');
    oval(0,0,6,15,'#fff9e1');
    disc(0,-13,5,'#dbd1b5');
    done();
  }
  function leafmark(x,y,k,col) {
    place(x,y,k,-.19);
    c.beginPath(); c.moveTo(-5,40);
    c.bezierCurveTo(-50,3,13,-12,19,-48);
    c.quadraticCurveTo(49,3,-5,40);
    c.lineTo(15,-20); c.closePath();area(col);
    seg(-10,48,8,0,col,3);
    done();
  }
  function wildId() {
    fill(grad(0,0,0,720,'#3a4d56','#eda778','#ffdd89','#a38657'));
    const sunY=237+96*(1-sm(u/6));
    disc(509,sunY,186,'#fff3be');
    for(let k=0;k<4;k++){
      c.beginPath();c.moveTo(-10,730);
      for(let i=-1;i<=98;i++){
        const x=10*i;
        const y=337+65*k+59*sin(.008*x+.73*k)+27*sin(.016*x-4.7*k)+.35*20*seed(i+72*k);
        c.lineTo(x,y);
      }
      c.lineTo(970,730);area(['#af7761','#775449','#48574b','#193b35'][k]);
      if(k>1)for(let i=-1;i<71;i++){
        const x=15*i, y=350+65*k+59*sin(.008*x+.73*k)+27*sin(.016*x-4.7*k);
        fir(x,y,21+seed(i+97*k)*(k===2?23:73),k===2?'#48574b':'#193b35');
      }
    }
    flock(u,0,18,1,'#452f31');
    for(let j=0;j<12;j++){
      const x=(j%2?929:4)+(j%2?-1:1)*seed(j+78)*171;
      fir(x,754,205+seed(j+304)*159,'#102e2c');
    }
    c.save(); shade('#252719b5',3,3,4);
    fade(sm(u/.82));
    leafmark(275,294,1.75,'#fff3ca');
    center('WILD',512,312,152,'#ffface','serif',700,426,'#583826',3.5);
    spaced('FIELD  NOTES',474,403,39,14,'#fffbd5','serif',700,543);
    seg(232,362,733,362,'#ffedc3',3);
    done(); done();
    motes(u,26,.55);
    luna(u,775-51*u,418+61*sin(1.16*u),.6,-.58+.17*sin(u));
    grain(.075); vignette(.55,'27,22,12');
  }
  const species = {
    moth: ['Paper moon moth','Paper moon moth   /   Porch study'],
    frog: ['Telephone peeper','Telephone peeper   /   Field recording'],
    crayfish: ['Glass-claw crayfish','Glass-claw crayfish   /   Riverbed'],
    starling: ['Wire starlings','Wire starlings   /   Roost count'],
    heron: ['Beacon heron','Beacon heron   /   Dam survey']
  };

  const specimenCues={
    45:'moth',90:'moth',105:'moth',195:'moth',270:'moth',
    345:'heron',435:'heron',480:'heron',510:'heron',
    750:'crayfish',810:'crayfish',
    945:'starling',990:'starling',1020:'starling',1035:'starling',1065:'starling',1110:'starling',
    1245:'frog',1290:'frog',1335:'frog',1380:'frog',
    1470:'moth'
  };
  function specimenBird(x,y,k,v,flying=false) {
    place(x,y,k);
    if(flying) {
      const flap=sin(v*14);
      for(const s of [-1,1]) {
        place(-3,-10,s,0,1);
        c.beginPath();c.moveTo(0,1);c.quadraticCurveTo(21,flap*15-13,49,flap*36);
        c.quadraticCurveTo(34,flap*36,11,flap*14+3);c.closePath();area('#293833');
        done();
      }
    }
    poly([-11,-21,-39,-4,-17,-5,1,-13],'#27342d');
    oval(-4,-17,22,13,'#354039',null,0,-.33);
    disc(11,-29,10,'#27322b');poly([19,-31,33,-28,20,-25],'#7c5831');
    disc(14,-31,1.6,'#eac671');
    if(!flying)for(const i of [-1,1])seg(i*5,-9,i*6,-1,'#45372e',2.1);
    done();
  }
  function specimenField(key,v) {
    const brown='#533f2b', ink='#29382f', pen='#875030';
    fill(grad(30,0,960,624,'#584334','#835d3b','#3e2b22'));
    place(480,319,.985+.016*sm(v/7),-.028+.014*sin(v*.21));
    shade('#271812b8',9,4,9);box(-422,-244,844,498,'#e4d7aa');clearShade();
    box(-407,-231,814,469,grad(-410,-210,415,230,'#f2e6bf','#eee3be','#e8d4a7'));
    for(let j=0;j<11;j++) {
      disc(-400,-207+j*42,5.5,'#5c4129');
      seg(-434,-209+j*42,-398,-209+j*42,'#2e2924',6);
      seg(-434,-210+j*42,-398,-210+j*42,'#bca689',2);
    }
    type('Field Notes',-354,-168,55,ink,'serif','italic 700','left',341);
    type(species[key][0],357,-163,36,brown,'book',600,'right',364);
    seg(-351,-133,357,-133,brown,2);
    if(key==='moth'){
      for(let j=0;j<9;j++)seg(-330,-95+j*35,326,-95+j*35,'#633b241b',1);
      c.save(); shade('#60472777',6,5,8);
      luna(1.35+.023*sin(v*1.4),-133,18,1.89,-.19);
      done();
      const q=ease(v*.65);
      line([-56,-60,44,-88,44+241*q,-88],pen,2.5);
      line([-58,37,84,13,84+188*q,13],pen,2.5);
      fade(sm(v/.8));
      type('Four panes',74,-49,33,ink,'hand',700,'left',273);
      type('Clear as glass',77,55,31,ink,'hand',700,'left',281);
      for(let i=0;i<23;i++)seg(78+i*12,116,78+i*12,116+(i%5?8:20),brown,2);
      seg(77,117,346,117,brown,2);
      done();
    } else if(key==='heron') {
      // The lamplight is present only in the reflection on the second pass.
      const light=v>2.8;
      for(let i=0;i<2;i++){
        place(179,25,1,0,i===0?1:-.83);
        if(i===1)c.globalAlpha*=.64;
        poly([-118,0,-118,-69,0,-118,119,-69,119,0],'#89704e',brown,3);
        for(let j=0;j<4;j++)box(-92+53*j,-55,29,36,(light?i===1:i===0)?'#ffe994':'#342e23');
        done();
      }
      seg(-313,29,326,29,brown,4);
      for(let i=0;i<12;i++) {
        const dx=17*sin(v*1.3+i);
        seg(-296+dx,39+i*8,318+dx,39+i*8,'#476c676e',2);
      }
      for(let i=0;i<2;i++)seg(-224+27*i,-9,-229+17*i,65,brown,3);
      oval(-242,-26,59,25,'#6a6859',ink,2,-.26);
      c.beginPath();c.moveTo(-192,-30);c.bezierCurveTo(-129,-31,-229,-118,-151,-106);stroke(ink,18);
      poly([-167,-111,-93,-103,-161,-96],'#bd8244',brown,1);
      disc(-159,-103,4,'#f1d687');
      c.save();c.setLineDash([7,9]);seg(-138,-102,146,light?74:-37,pen,3);done();
      center(light?'A light in the water':'The lamp across the river',0,180,31,ink,'hand',700,636);
    } else if(key==='crayfish') {
      const reversed=[720,750,795,810].includes(cue.at);
      const change=reversed?sm((v-1)/2.6):0;
      for(let j=0;j<3;j++){
        const x=(j-1)*196*(1-2*change),y=10+(j-1)*85*sin(PI*change);
        if(j===0) {
          disc(x,y,42,rad(x-13,y-15,68,'#fffad1','#f9c72e','#a67a27'),brown,2);
          oval(x+11,y+23,8,5,'#866b2d');disc(x-13,y-16,6,'#fffcd7');
        }else if(j===1){
          poly([x-38,y-23,x-17,y-49,x+37,y-28,x+31,y+38,x-26,y+42],grad(x,y-31,x+23,y+35,'#22829a','#6fb9bb','#205783'),ink,2);
          seg(x-24,y-19,x-19,y+26,'#dffaf0',3);
        }else{
          disc(x,y,46,'#f8eac9',brown,3);disc(x,y,37,null,'#b5a078',4);
          for(let i=0;i<4;i++)disc(x+10*(i%2?1:-1),y+10*(i<2?1:-1),5.3,'#796240');
        }
      }
      center(change>.5?'Button, glass, bead':'Bead, glass, button',0,154,35,ink,'hand',700,644);
    } else if(key==='starling') {
      const depart=cue.at===1110||cue.at===1035;
      for(let row=0;row<2;row++){
        const y=-24+134*row;
        seg(-344,y,351,y,ink,3);
        for(let j=0;j<18;j++){
          const q=depart?sm((v-2.8-j*(cue.at===1110?.075:5.8))/.82):0;
          const x=-321+j*37.6;
          if(q<1)specimenBird(x+q*38,y-106*q,.53,v+j*.08,q>.02);
        }
        type(row===0?'Bridge':'Theater',-343,y-53,26,brown,'hand',700,'left',343);
      }
      const change=depart && v>3.31;
      center(change?'Same instant, both wires':'Two wires. Eighteen birds on each.',0,175,30,ink,'hand',700,677);
    } else if(key==='frog') {
      const vocal=['Telephone','Peeper'];
      for(let i=0;i<2;i++){
        const yy=-69+i*139;
        type(vocal[i],-348,yy,29,ink,'hand',700,'left',166);
        box(-145,yy-42,475,91,i?'#566c4333':'#87634b26');
        grid(-145,yy-42,475,91,22,'#a7917547',1);
        const x=fract(v*.21-i*.29);
        c.beginPath();
        for(let n=0;n<=245;n++){
          const q=n/245,m=i?1-q:q;
          const amp=24*pow(sin(PI*m*3),4)*(1.15-.59*m);
          c.lineTo(-140+n*1.88,yy+amp*sin((.35+.46*m)*n));
        }
        stroke(i?ink:pen,2.5);
        seg(-139+x*460,yy-40,-139+x*460,yy+44,pen,3);
      }
      center('He sends the call back in reverse.',0,175,30,ink,'hand',700,662);
    }
    done();grain(.075);vignette(.42,'46,30,19');
  }
  // The switcher and the projector agree on the last frame of a location
  // shot. Run the film in the time it has before an illustration takes over.
  const goodsDemonstration=new Set([60,120,345,450,675,780,945,1110,1350,1530,1770]);
  const deckInsert=new Set([600,735,780,975,1350]);
  const passengerInsert=new Set([1200,1245,1305,1545]);
  function filmEnd(channel,at){
    if(channel===4&&specimenCues[at])return [105,1065,1470].includes(at)?9.8:7.1;
    if(channel===6&&at===1785)return 9.3;
    if(channel===6&&passengerInsert.has(at))return 7.3;
    if(channel===7&&goodsDemonstration.has(at))return 6.1;
    if(channel===11&&deckInsert.has(at))return 6.4;
    return Infinity
  }
  function wild() {
    const animal=species[shot], presenter=shot==='host4';
    const specimen=specimenCues[cue.at];
    if(animal&&!asset(shot)){specimenField(shot,u);return;}
    const illustrationAt=filmEnd(ch,cue.at);
    if(specimen && u>illustrationAt){
      specimenField(specimen,u-illustrationAt);
      return;
    }
    const strike=cue.at===390&&shot==='heron';
    plate(shot,presenter?-.7:strike?.21:(floor(cue.at/5)%2?-1.73:1.7),.47,strike?.91:presenter?.41:.5);
    if(['dam','woods','nest','heron','frog','moth','crayfish'].includes(shot))motes(t,39,.42,.54);
    const lens=window.Lens237?.(state,shot)||shot;
    const fieldFilm=!!sourceFor(shot)?.videoWidth;
    // A close wildlife lens has no foreground water. The location films
    // already contain their own ripples and flocks.
    if(!fieldFilm&&['dam','heron','crayfish','frog'].includes(lens)){
      for(let i=0;i<27;i++){
        const x=seed(555+i)*W, y=389+seed(859+i)*325, m=fract(t*(.29+seed(321+i)*.37)+i*.43);
        fade(.38*sin(m*PI));
        oval(x,y,26*m,7*m,null,'#e4e1bc',1.6);
        if(m>.28)oval(x,y,(m-.28)*24,(m-.28)*6,null,'#e4e1bc',1);
        done();
      }
    }
    if((lens==='starling'&&!fieldFilm)||lens==='dam')flock(u,0,lens==='dam'?10:18,1.09);
    if(shot==='woods'&&block>=4)luna(u,865-100*u,335+38*sin(2*u),.58,-.98+sin(u)*.31);
    const strap=envelope(u,-.6,min(len,presenter?5.5:cue.at===0?6.4:4.6),.73);
    matte(.16+.59*strap,345);vignette(.4,'31,26,12');
    fade(strap);
    c.save();
    shade('#07140cde',5,3,5);
    const heading=title||(animal?animal[0]:host);
    type(heading,84,477,59,'#fff7d3','serif','italic 700','left',719);
    seg(86,510,86+493*ease((u+.04)/.9),510,'#edcb8e',2);
    type(detail||(animal?animal[1]:cue.shot==='host4'?'Bellwether field unit':'Field Notes   •   Noel Finch'),88,537,33,'#f5e3c2','book',500,'left',746);
    done(); done();
    if(presenter||u>len*.68) {
      c.save();shade('#142117cd',3,2,3);
      leafmark(751,86,.73,'#fcffe0');
      type('WILD',777,89,35,'#fcffe0','serif',700,'left',115);
      done();
    }
  }

  // ORBIT 6. The miniature's hull is a set of octagonal stations. Its
  // portholes, nacelles and radiator vanes all ride the same camera transform.
  function stars(time,n=234,speed=.019,tint='#c5d8ff') {
    fill('#070a20');
    c.drawImage(buffer('space',960,720,()=>{
      fill(grad(0,0,960,720,'#0a1337','#141331','#050815','#100e20'));
      for(let i=0;i<24;i++){
        const x=97*i+seed(i+215)*151-417,y=120+12*i+seed(117+i)*229;
        const d=48+seed(467+i)*177;
        disc(x,y,d,rad(x,y,d,i%2?'#387aca16':'#ba40771a','#0a225500'));
      }
    }),0,0);
    for(let i=0;i<n;i++) {
      const d=seed(557+i), x=fract(seed(804+i)-time*(.08+d)*speed)*978-8;
      const y=seed(651+i)*720;
      box(x,y,1+2.05*d,1+1.68*d,i%4?tint:'#ffd6a2');
      if(i%31===0)star(x,y,5+sin(3*time+i)*3,6+sin(3*time+i)*2,'#e5edff');
    }
  }
  function worldNoise(x,y) {
    const ix=floor(x),iy=floor(y), dx=sm(x-ix), dy=sm(y-iy);
    const a=ix+1523*iy;
    return lerp(lerp(seed(a),seed(a+1),dx),lerp(seed(a+1523),seed(a+1524),dx),dy);
  }
  function planetTexture() {
    return buffer('sea-world',448,448,(ctx,w,h)=>{
      const pix=ctx.createImageData(w,h), data=pix.data;
      for(let i=0;i<w;i++)for(let j=0;j<h;j++){
        const x=i/223.5-1,y=j/223.5-1,z2=1-x*x-y*y;
        if(z2<0)continue;
        const z=sqrt(z2), longitude=Math.atan2(x,z), latitude=Math.asin(y);
        const a=longitude*2.5+11, b=latitude*2.5+8;
        const continents=worldNoise(a,b)*.56+worldNoise(a*2.5,b*2.5)*.24+worldNoise(a*5.1,b*5.1)*.12+worldNoise(a*13,b*13)*.08;
        const dry=sm((continents-.533)*68);
        const storms=worldNoise(1.36*a-8,b*4+1.8*sin(a+1.2*b))*.53+worldNoise(a*6,b*13)*.31+worldNoise(a*17,b*35)*.16;
        const clouds=sm((storms-.44)*4.8)*.84;
        const sunlight=.10+1.04*sm((-.62*x-.47*y+.28*z+.08)*1.38);
        const edge=pow(1-z,3)*1.1;
        const k=(j*w+i)*4;
        data[k]=sunlight*lerp(22+71*dry,230,clouds)+7+108*edge;
        data[k+1]=sunlight*lerp(59+76*dry,244,clouds)+7+185*edge;
        data[k+2]=sunlight*lerp(160-62*dry,251,clouds)+20+210*edge;
        data[k+3]=sat(z2*100)*255;
      }
      ctx.putImageData(pix,0,0);
    });
  }
  function world(x,y,r,angle) {
    place(x,y,1,angle);
    disc(0,0,r*1.15,rad(0,0,r*1.15,'#2730a200',[.79,'#3a6dc70b'],[.864,'#568befbf'],[1,'#254fff00']));
    c.drawImage(planetTexture(),-r,-r,r*2,r*2);
    if(ch===6&&cue.kind==='program'&&shot==='earth'){
      // Commercial fishing lights guide the ferry along the old shore.
      for(let i=0;i<52;i++){
        const f=i/51,xx=(.34+.44*f+.045*sin(14*f))*r, yy=(.19-.58*f+.06*sin(10*f))*r;
        const blink=block<3?.46+.46*sin(1.31*t+.7*i):.62+.36*sin(2*t+.42*i);
        const col=cue.at===900?blink*sm(u*.18):(cue.at===180?.11:blink);
        fade(.85*col);
        disc(xx,yy,2.4+seed(883+i)*2.8,'#ffc16748');disc(xx,yy,.86+seed(393+i)*1.92,'#ffebb3');done();
      }
      if(cue.at===1350||cue.at===885||cue.at>=1530){
        sparkle(r*.61,-r*.1,19,.32+envelope(fract(t*.51),.11,.68,.27)*.65);
      }
    }
    done();
  }
  function ferryModel(time,x,y,scale=1) {
    const yaw=-.43+.64*sin(.33*time), pitch=-.12+.16*cos(.28*time), bank=-.36+.19*sin(.29*time);
    const cy=cos(yaw),sy=sin(yaw), ca=cos(pitch),sa=sin(pitch), cb=cos(bank),sb=sin(bank);
    const faces=[];
    function project(a,b,d){
      const v=b*cb-d*sb, w=b*sb+d*cb, xx=a*cy-w*sy, zz=w*cy+a*sy, q=720/(720-zz);
      return [q*(xx*ca-v*sa),q*(v*ca+xx*sa),zz,q];
    }
    function face(pts,paint,edge='#171931'){
      const a=[];let z=0;
      for(const pt of pts){a.push(pt[0],pt[1]);z+=pt[2];}
      faces.push({a,z:z/pts.length,paint,edge});
    }
    const hull=['#f8e8cf','#bfbbaf','#96a2a2','#667b88','#30384a','#35364c','#494867','#adb7bd'];
    const steel=['#a9b2ca','#68759b','#435076','#2b3860','#161731','#252d4b','#474f6d','#8b99b2'];
    const stripe=['#d49f56','#b46240','#9d4e43','#78383e','#55273d','#7d4749','#c86845','#f3bb7a'];
    const windows=['#bbddfa','#ffe796','#ffb666','#d26a48','#994e44','#9b5337','#ff962c','#fff7b8'];
    function hullPiece(positions,yOffset,zOffset,paints){
      let prev=null;
      for(let i=0;i<positions.length;i++){
        const [a,b,d]=positions[i], ring=[];
        for(let j=0;j<8;j++){
          const f=(j-.5)*TAU/8;
          ring.push(project(a,yOffset-b*cos(f),zOffset+d*sin(f)));
        }
        const palette=paints[(i-1+paints.length)%paints.length];
        if(i===0||i===positions.length-1)face(ring,palette[2]);
        if(prev)for(let j=0;j<8;j++){
          const j2=(j+1)%8;
          face([prev[j],ring[j],ring[j2],prev[j2]],palette[j]);
        }
        prev=ring;
      }
    }
    hullPiece([[-180,31,32],[-150,47,42],[-120,47,42],[-112,47,42],[-105,43,38],
      [-75,43,38],[-43,43,38],[-12,43,38],[18,43,38],[49,43,38],[80,43,38],
      [97,43,38],[120,42,37],[138,40,37],[173,23,29],[197,9,14]],0,0,
      [steel,hull,stripe,steel,hull,hull,hull,hull,hull,hull,hull,steel,steel,hull,hull]);
    hullPiece([[56,14,25],[69,21,26],[83,21,26],[118,21,26],[124,21,26],[152,8,15]],-40,0,[steel,hull,steel,hull,windows]);
    hullPiece([[-83,12,23],[-73,17,24],[18,17,24],[30,8,16]],-38,0,[steel,hull,steel]);
    hullPiece([[-62,8,15],[-37,8,15],[-32,8,15],[-22,4,11]],-53,0,[steel,stripe,hull]);
    for(let s=-1;s<=1;s+=2){
      face([project(-147,17,26*s),project(-178,9,113*s),project(-57,9,113*s),project(61,17,26*s)],'#7482a8');
      face([project(-57,9,113*s),project(61,17,26*s),project(61,24,26*s),project(-57,20,113*s)],'#35456b');
      hullPiece([[-224,16,16],[-203,22,24],[-177,22,24],[-168,19,21],[-135,19,21],[-123,19,21],[-77,19,21],[-70,19,21],[-20,11,13],[-3,4,7]],12,100*s,[steel,steel,stripe,hull,steel,hull,stripe,hull,steel]);
      for(let i=0;i<18;i++){
        const a=-97+i*10.7;
        const port=block===0&&u<3&&cue.at===0?'#445466':i%7===1?'#ffcc7d':'#fff1b7';
        face([project(a,-13,s*36.5),project(a+7,-13,s*36.5),project(a+7,-4,s*36.5),project(a,-4,s*36.5)],port);
        if(i%3===0)face([project(a,3,s*36.3),project(a+23,3,s*36.3),project(a+23,9,s*36.3),project(a,9,s*36.3)],'#a75438');
      }
      for(let i=0;i<8;i++){
        const a=-117+i*5;
        face([project(a,7,119.4*s),project(a+2,7,119.4*s),project(a+2,18,119.4*s),project(a,18,119.4*s)],'#34445e','#3e4655');
      }
      for(let i=0;i<4;i++){
        const a=86+i*8;
        face([project(a,-52,s*25.4),project(a+6,-52,s*25.4),project(a+6,-43,s*25.4),project(a,-43,s*25.4)],'#d3e5e2');
      }
    }
    place(x,y,scale);
    for(const s of [-1,1]){
      const a=project(-224,12,100*s),b=project(-329-27*sin(14*time),12,100*s);
      const col=grad(a[0],a[1],b[0],b[1],'#dcfdff','#54a9f880','#5542fa00');
      poly([a[0],a[1]-12,b[0],b[1]-26,b[0],b[1]+26,a[0],a[1]+12],col);
      disc(a[0],a[1],40,rad(a[0],a[1],40,'#e0ffff','#4a9fff77','#457bdd00'));
    }
    faces.sort((a,b)=>a.z-b.z);
    c.lineJoin='round';
    for(const f of faces)poly(f.a,f.paint,f.edge,.57);
    for(const s of [-1,1]){
      const a=project(-225,11,100*s);
      if(s<0 && sy<-.6)continue;
      const r=23+2*sin(5*time+s);
      disc(a[0],a[1],r,rad(a[0],a[1],r,'#ecffff','#52bbfc89','#2e7cec00'));
    }
    const light=project(76,-61,10);
    sparkle(light[0],light[1],13,envelope(fract(time*.83),.13,.47,.15),'#ff754f');
    done();
  }
  function orbitId() {
    stars(u,272,.035);
    world(532,976,569+76*sm(u/4),-.15+.023*u);
    const z=ease(u/1.4);
    place(468,312,.43+.57*z);
    oval(0,0,375,108,null,'#f4c870',8,-.24);
    c.save(); shade('#171431',4,4,7);
    raised('ORBIT',0,0,170,chrome(-66,122),'#364b8e','deco',900,691,14);
    done();
    c.beginPath(); c.ellipse(0,0,375,108,-.24,0,PI);stroke(gild(0,154),9);
    const a=u*1.85;
    const x=375*cos(a),y=108*sin(a);
    const xx=x*cos(.24)+y*sin(.24), yy=y*cos(.24)-x*sin(.24);
    disc(xx,yy,18,rad(xx-5,yy-9,27,'#fffef0','#aacbf3','#1c286b'));
    sparkle(xx,yy,29,.75);
    done();
    fade(sm(u-1));
    c.save();shade();
    spaced('SCIENCE  FICTION',480,490,37,13,'#fff5d1','deco',700,691);
    done();done();
    vignette(.4);
  }

  function berthState(v,green,amber,dim) {
    const voting=cue.at>=1125;
    const count=voting?17:18;
    const label=cue.at===45?'EMPTY LIST':voting?'VOTE FOR HOME':'FULL LOAD';
    center(label,346,171,38,amber,'tv',700,411);
    const reveal=floor(18*sm((v-.4)/3.1));
    for(let j=0;j<18;j++){
      const x=165+73*(j%6), y=243+76*floor(j/6), status=j<reveal && j<count;
      border(x-27,y-26,54,52,status?green:dim,2);
      if(status){
        disc(x,y,13,green);
        disc(x,y,28,rad(x,y,28,'#62fdaa89','#8eecdf00'));
      }else if(j>=count)disc(x,y,13,null,amber,3);
      else seg(x-13,y,x+13,y,dim,3);
    }
    center(voting?'ONE UNDECIDED':'NAMES ON FILE    NONE',346,475,26,green,'tv',700,474);
  }
  function shoreScope(v,green,amber,dim) {
    const route=cue.at===615||cue.at===645||cue.at===705, paid=cue.at===1575;
    center(paid?'ONE WAY':route?'HARBOR CHART':'LANDING OPTIONS',343,163,30,amber,'tv',700,474);
    if(route){
      c.beginPath();
      for(let j=0;j<63;j++){
        const x=123+j*7.2,y=291+39*sin(j*.154)+28*cos(j*.43)+12*sin(j*.78);
        if(j===0||j===36)c.moveTo(x,y);
        if(j<25||j>=36)c.lineTo(x,y);
      }
      stroke(green,3.5);
      border(290,218,92,119,amber,2);
      const z=sm((v-1)/2);
      line([151,420,223,408,223+107*z,405-110*z],amber,3);
      center('NO SERVICE',339,475,31,amber,'tv',700,407);
    } else if(paid){
      place(345,320,1);
      disc(0,0,107,null,green,5);disc(0,0,89,null,green,2);
      for(let j=0;j<12;j++){
        c.rotate(TAU/12);seg(0,93,0,102,green,2);
      }
      poly([-14,-111,16,-111,1,-87],'#071425');
      line([-14,-108,0,-90,16,-108],green,4);
      center('1',0,3,123,amber,'tv',700,135);done();
      center('PASSAGE PAID',344,476,32,amber,'tv',700,431);
    }else{
      for(let i=0;i<3;i++){
        const selected=floor(v*.64)%3===i,top=207+89*i;
        const color=selected?amber:green;
        border(142,top,398,64,color,3);
        type(['HOME PORT','SHIPYARD','ORBIT'][i],222,top+33,32,color,'tv',700,'left',285);
        if(selected)poly([165,top+15,198,top+33,165,top+51],color);
      }
    }
  }
  function ferryman(v){
    const q=sm((v-.7)/9);
    place(428+315*q,398-223*q,.06+.83*q,v*.91);
    const d=36*sin(v*1.04);
    poly([-94,-49,57,-49,89,-28,89,58,-56,58,-94,43],'#1c2036','#bcdaef',2);
    poly([-94,-49,57,-49,57,43,-94,43],grad(-94,-49,55,41,'#555b72','#1d2342'),'#93a4bf',2);
    poly([57,-49,89,-28,89,58,57,43],'#090d27','#9cacc5',2);
    box(-77,-36,116,67,'#ec713c');border(-73,-33,108,60,'#7e3227',3);
    center('RECORDER',-18,-3,21,'#301b2a','tv',700,94);
    for(let i=0;i<5;i++)seg(68,-25+i*11,80,-19+i*11,'#7181af',2.1);
    const x=51-d;
    seg(52,43,x,104,'#d7c59d',3);sparkle(x,104,22,.46+.36*sin(v*3.4));
    done();
  }
  function approachLamps(v) {
    const cy=286;
    for(let i=0;i<11;i++){
      const q=fract(i/11+v*.117);
      const d=q*q, r=3+16*d;
      for(const side of [-1,1]) {
        const x=480+side*(42+498*d),y=cy+423*d;
        sparkle(x,y,r,1,'#ffdb8d');
      }
    }
  }
  function consoleDisplay() {
    fill('#071425');
    const green='#83f5c9', dim='#276a73', amber='#ffc976';
    grid(82,109,791,408,34,'#123847',1);
    border(74,108,811,430,dim,2);
    type('NAV  /  TRANSIT',75,75,32,green,'tv',700,'left',412);
    type('P I K E',881,75,27,amber,'tv',700,'right',264);
    c.save(); glow('#29dfc354',6);
    if([45,120,135,405,480,1230].includes(cue.at))berthState(offCamera?u-cutAt:u,green,amber,dim);
    else if([615,645,705,1500,1575].includes(cue.at))shoreScope(offCamera?u-cutAt:u,green,amber,dim);
    else{
      globe(346,317,160,t,dim,1.6);
      for(let i=0;i<3;i++)oval(346,317,229+i*24,52+i*9,null,i===1?amber:dim,i===1?2.5:1.4,-.6);
      const a=t*.37, xx=253*cos(a), yy=61*sin(a);
      const x=346+xx*cos(.6)+yy*sin(.6), y=317+yy*cos(.6)-xx*sin(.6);
      poly([x-11,y+6,x+14,y,x-11,y-6,x-6,y],amber);
      seg(x,y,x,515,'#ffdb744d');
      seg(82,y,602,y,'#ffdb744d');
      if(cue.at===1425||cue.at===1740){
        const x2=353+201*cos(a+.5),y2=323+77*sin(a+.5);
        border(x2-9,y2-9,18,18,green,3);
        seg(x,y,x2,y2,green,1.5);
        type('REC',x2+12,y2-19,21,green,'tv',700,'left',67);
      }
    }
    seg(617,108,617,537,dim,3);
    for(let i=0;i<6;i++){
      const v=0.5+.43*cos(t*.79+i);
      box(659,145+i*27,176*v,8,i%3===2?amber:green);
    }
    type('BERTH  SCOPE',653,335,25,green,'tv',700,'left',195);
    for(let i=0;i<8;i++)for(let j=0;j<4;j++){
      const a=seed(i+18*j+floor(t*.53)*47);
      box(655+i*24,373+j*31,16,18,a>.86?amber:(a>.65?green:dim));
    }
    done();
    center(upper(title||'The Last Ferry'),480,561,32,green,'tv',700,795);
    vignette(.55);
  }
  function orbit() {
    const insertAt=filmEnd(ch,cue.at);
    if(cue.at===1785&&u>=insertAt){coinScene(u-insertAt,false);return;}
    if(shot==='cryo'&&(!asset('cryo')||u>insertAt)){
      passengerDeck(u);return;
    }
    if((shot==='ferry'||shot==='port')&&!asset(shot))shot=shot==='port'?'earth':'ship';
    if((shot==='cockpit'||shot==='cryo')&&!asset(shot))shot='console';
    const outer=shot==='ship'||shot==='earth';
    if(shot==='console'){ consoleDisplay();return; }
    if(outer) {
      stars(t,275,.009);
      if(shot==='earth') {
        const close=cue.at===600||cue.at===900||cue.at===1350||cue.at===1680;
        world(close?392-153*p:653-120*p,close?385:569,close?419:399+84*p,-.23+.13*sin(t*.17));
        if(cue.at===1680)ferryModel(t,826-621*p,180+211*p,.52+.34*p);
        else ferryModel(t,20+903*p,388-187*p,.25+.28*sin(p*PI));
      } else if(cue.at===1410){
        world(76-120*p,278,307,-.25+.14*p);
        ferryModel(t,425-276*p,413+66*p,1.12-.84*p);
        ferryman(u);
      } else if(cue.at===1665){
        world(476,738,527+71*p,.41+p*.14);
        approachLamps(u);
        ferryModel(t,237+243*p,340-83*p,1.87-1.4*p);
      } else if(cue.at===540||cue.at===1110){
        world(638,416,304-205*p,.3+.2*p);
        ferryModel(t,308+496*p,501-336*p,1.78-1.31*sm(p));
      } else {
        world(245-148*p,292,147,-.4+.01*t);
        ferryModel(t,226+452*p,365-110*p,1.04+.64*sm(p));
      }
    } else {
      plate(shot,floor(cue.at/6)%2?-1:1.23,.5,.42);
      if(['cryo','cockpit','port','ferry'].includes(shot)){
        for(let j=0;j<5;j++) {
          const x=fract(j*.27+u*.035)*1480-320, y=431+seed(j+984)*261;
          disc(x,y,291,rad(x,y,291,'#87cae21c','#7aa3fe00'));
        }
        if(shot==='ferry')rain(t,97,.16,.51);
      }
    }
    vignette(.59);
    if(cue.at===0 || (shot==='port'&&block>0&&cue.at%300<90) || (outer&&block===5&&t>1700)) {
      fade(envelope(u,-.25,min(len,7),.73));
      c.save(); shade('#092359',2,3,4);
      spaced('THE  LAST  FERRY',480,465,56,11,'#efeee4','deco',700,793);
      seg(186,502,773,502,'#cfb586',2);
      center(cue.at===0?show:title,480,531,31,'#ffc987','serif','italic 700',683);
      done(); done();
    }
  }

  // DAYBUY 7. Two matte keys on a satin cyc plus a mechanical price wheel.
  const lots = [
    ['umbrella','Reversible Umbrella','14','95'],
    ['clock','Electric Flip Clock','39','95'],
    ['doorbell','Walnut Doorbell','24','95'],
    ['lantern','Camp Lantern','17','95'],
    ['mirror','Hand Mirror','44','95'],
    ['house','Porcelain House','1','00']
  ];
  function satin(time) {
    fill(grad(84,0,962,780,'#965276','#daafbb','#d9afc7','#8b669e','#584079'));
    for(let i=0;i<6;i++){
      const v=i*174-60;
      const d=32*sin(time*.43+i*.91);
      c.beginPath(); c.moveTo(v-87,0);
      c.bezierCurveTo(v+211+d,272,v-337+d,500,v-183,720);
      c.lineTo(v+35,720);
      c.bezierCurveTo(v-168+d,518,v+421+d,243,v+76,0);
      area(grad(v-219,471,v+73,500,'#f9d97900','#fff1d327','#fff5ed64','#34104e3b','#44084600'));
    }
    for(let i=0;i<10;i++)sparkle(seed(i+121)*950,seed(i+305)*700,23,envelope(fract(time*.23+.37*i),.25,.61,.18));
  }
  function gem(x,y,k=1,time=0){
    place(x,y,k,sin(.45*time)*.13);
    poly([-57,-8,-30,-38,31,-38,58,-8,0,50],gild(-31,70),'#fff0bf',3);
    poly([-54,-7,-24,-7,0,47],grad(-54,0,-12,46,'#ffe9b6','#c66d32'));
    poly([-22,-7,22,-7,0,47],grad(-22,-8,21,39,'#fffedf','#ffa126','#e37145'));
    poly([24,-7,54,-7,2,47],'#e99539');
    poly([-26,-8,0,-34,24,-8],'#fff8bd');
    sparkle(32,-27,16,.68+.31*sin(2*time));
    done();
  }
  function daybuyId() {
    satin(u);
    const q=ease(u/1.5);
    place(478,310,.79+.21*q,-.061);
    c.save();shade('#371b40a9',12,14,10);
    poly([-357,-108,351,-108,307,109,-392,109],grad(0,-108,0,109,'#633965','#38204c','#562656'),gild(-112,219),8);
    border(-331,-95,630,191,'#f3c28989',2);
    clearShade();
    raised('DAYBUY',0,3,134,gild(-44,93),'#6c3043','serif','italic 700',607,6);
    done();
    gem(-11,-112,1.56,u);
    sparkle(219,-40,44,envelope(u,.88,1.98,.5));
    done();
    fade(sm(u-.57));
    c.save(); shade('#852750',2,3,3);
    center('Night Cart',487,501,91,'#fff9ec','brush',400,673);
    done();done();
    vignette(.36,'44,22,45');
  }
  function price(x,y,dollars,cents,progress=1) {
    place(x,y);
    c.save();
    shade('#40214a80',2,3,4);
    type('$',-90,-5,61,'#ffebc6','serif','italic 700','left',43);
    clip(-53,-55,108,120);
    const q=ease(progress);
    for(let j=-1;j<=0;j++)type(j===0?dollars:'—',44,6+(j+1-q)*116,96,'#fffde3','serif','italic 700','right',101);
    done();
    type(cents,52,-13,42,'#fffde3','serif',700,'left',55);
    seg(54,10,99,10,'#ffdf9e',3);
    done();done();
  }
  function lotFor(at){
    const next={270:1,570:2,885:3,1185:4,1470:5};
    return lots.find(a=>a[0]===shot)||lots[next[at]??block];
  }
  function walnut(x,y,w,h){
    clip(x,y,w,h);
    box(x,y,w,h,grad(x,y,x+w*.11,y+h,'#552715','#a55c2c','#7a381a','#a55827','#451d14'));
    for(let i=0;i<28;i++){
      c.beginPath();
      const y0=y+i*h/27;
      for(let j=0;j<=34;j++){
        const px=x+j*w/34,py=y0+3*sin(j*.6-i*.38)+sin(j*.13+i)*5;
        c.lineTo(px,py);
      }
      stroke(i%3?'#3419145b':'#ffd79d35',1+.83*seed(681+i));
    }
    done();border(x,y,w,h,'#381a13',3.7);
  }
  function canopy(v) {
    const yellow=cue.at===255||cue.at===1725||cue.at===150;
    const navy=cue.at===120||cue.at===45;
    const bright=yellow?'#ffde60':navy?'#5997bb':'#fa8352';
    const main=yellow?'#f4a71d':navy?'#213e6f':'#d63428';
    const shade=yellow?'#a86418':navy?'#171939':'#781729';
    place(-6,-27,.95,.043+.119*sin(v*.62));
    oval(0,11,220,47,grad(-8,-47,0,59,'#2f1829',shade,main));
    for(let j=-2;j<=2;j++)seg(0,-31,67*j,38,'#d79f64',2);
    box(-5,-153,10,278,grad(-5,0,5,0,'#613523','#ffe099','#613523'));
    c.save();c.lineCap='round';
    c.beginPath();c.moveTo(0,103);c.lineTo(0,139);c.bezierCurveTo(0,188,67,179,67,133);
    stroke('#4f2615',21);stroke('#a65627',14);
    arc(34,134,35,.45,2.07,'#f5bd79',3);
    done();
    for(let j=-2;j<2;j++){
      const x=j*111,y=j*111+111;
      const left=-6+abs(j)*1.8,right=-6+abs(j+1)*1.8;
      c.beginPath();c.moveTo(0,-127);
      c.bezierCurveTo(.6*x,-123,1.08*x,-60,x,left+17);
      c.quadraticCurveTo((x+y)/2,-20,y,right+17);
      c.bezierCurveTo(1.08*y,-60,.6*y,-123,0,-127);
      area(grad(x,-46,y,-12,shade,bright,main,shade));stroke(shade,1.5);
      disc(x,left+17,4,'#e3bd7d');
    }
    for(let i=0;i<5;i++){
      const a=fract(v*.93+i*.73),x=(i-2)*111;
      fade((1-a)*.77);oval(x,13+a*a*152,2.6,4+a*8,'#d4f5ff');done();
    }
    done();
  }
  function flipUnit(v){
    place(-10,-3,.98,-.029);
    poly([-231,-98,-196,-129,225,-129,211,-98],grad(-206,-125,205,-90,'#422517','#c28745','#8b4a20'));
    poly([211,-98,225,-129,226,80,211,110],'#532518');
    for(let j=0;j<2;j++)box(-203+j*356,101,47,21,'#232027');
    walnut(-231,-99,442,208);
    box(-210,-79,400,165,'#211b20');border(-209,-78,400,165,'#cbab75',2);
    for(let j=0;j<17;j++)seg(123,-60+j*8,178,-60+j*8,'#493837',3.7);
    const minute=30+floor(t/60);
    const marker=cue.at===450||cue.at===360;
    const progress=marker?fract(v*.27):fract(t/60);
    const minuteNow=marker?minute-1:minute;
    const next=progress>.72;
    const phase=sat((progress-.72)/.26);
    for(let i=0;i<2;i++){
      const x=-135+155*i;
      const face=(num,upperHalf,k=1)=>{
        place(x,-7,1,0,k);
        clip(-62,upperHalf?-63:1,124,62);
        box(-62,-63,124,127,grad(0,-63,0,62,'#353339','#171718','#08080b','#282524'));
        center(two(num),0,5,109,'#f5f1db','narrow',900,112);
        done();done();
      };
      const a=i===0?11:minuteNow,b=i===0?11:minuteNow+1;
      face(next?b:a,true);face(phase>=1?b:a,false);
      if(next&&i>0&&phase<1){
        const fold=cos(phase*PI);
        if(abs(fold)>.03)face(fold<0?b:a,fold>0,abs(fold));
      }
      box(x-62,-9,124,3,'#09070b');
      for(const s of [-1,1])box(x+s*58-3,-12,7,11,'#73614d');
    }
    for(const s of [-1,1])disc(-56,-7+s*20,5,'#ffdb90');
    for(let i=0;i<36;i++)seg(-187+i*8.5,73,-187+i*8.5,i%4?69:65,'#d1be85',1.2);
    seg(-181,64,108,64,'#c1aa8b',1);
    box(33,60,6,18,'#ee8038');
    for(let i=0;i<3;i++){box(77+i*37,-134,27,15,'#392d27');box(76+i*37,-134,29,5,'#cbac98');}
    lamp(98,32,24,.24+.52*sm(cos(v*6)),false);
    disc(98,32,5,'#ff7260');
    done();
  }
  function bellUnit(v){
    place(-6,5,1.07,.026);
    for(const s of [-1,1]){
      const h=224+s*53,x=128*s;
      const angle=.029*pow(.5+.5*sin(v*3.2),2)*sin(v*17)*s;
      place(x,-124,1,angle);
      box(-20,0,40,h,grad(-20,0,20,0,'#633611','#d2994b','#fff7c8','#d9a246','#81551d'));
      oval(0,0,20,6,'#5b3d27','#dbb96b',3);oval(0,h,20,5,'#aa732d','#cc9656',2);
      box(-3,0,5,h,'#fff9d542');done();
      box(x-22,-77,47,16,gild(-76,15));seg(x,-69,61*s,-69,'#c4995f',8);
      const q=fract(v*.42-(s+1)*.096);
      if(q<.4){fade(1-2.5*q);arc(x,-23,34+q*92,s===1?-.79:2.35,s===1?.79:3.93,'#ffe5ab',3);done();}
    }
    walnut(-96,-112,192,214);
    border(-87,-103,174,196,'#d49856',2);
    const q=fract(v*.42);
    disc(0,-22,53,gild(-86,121),'#301d1a',4);
    disc(0,-22,37,'#604027');
    disc(0,-22,32,rad(-14,-41,63,'#fffad5','#fce4aa','#8f5e2d'));
    lamp(0,-22,62,envelope(q,0,.22,.06));
    box(-66,45,132,28,gild(45,32));
    center('HILLTOP',0,61,18,'#612d1e','serif',700,105);
    done();
  }
  function oilLamp(v){
    place(-6,-13,.97);
    const red=grad(-105,0,106,0,'#5a111b','#ca3932','#f7684a','#dd4234','#851d1d','#45121d');
    const rise=cue.at===1080?sm((v-1.5)/2):1;
    const brightness=rise*(.68+.17*sin(8.7*v)+.13*cos(13.4*v));
    lamp(0,2,221,.61*brightness);
    arc(0,-67,110,PI,TAU,'#22161d',6);arc(0,-67,110,PI,TAU,'#f5c1a3',2);
    for(const s of [-1,1]){
      c.beginPath();c.moveTo(82*s,131);c.quadraticCurveTo(104*s,75,104*s,-64);c.quadraticCurveTo(98*s,-94,42*s,-91);
      stroke('#64131b',21);stroke('#d53a27',14);stroke('#ffa894',3);
    }
    oval(0,14,73,101,grad(-81,-20,75,26,'#e7e5ca','#ba6339aa','#ffa435b5','#ffee9783','#d69b69'),'#fcd8b1',2);
    lamp(0,29,145,.98*brightness);
    if(rise>.01){
      const x=sin(v*5)*5+3*sin(11*v);
      c.beginPath();c.moveTo(-21,60);c.quadraticCurveTo(-38,37,x,-43*brightness);c.quadraticCurveTo(39,39,16,61);
      area('#ffee91');oval(0,42,12,22,'#fffedc');
    }
    box(-23,61,46,37,red);
    for(let i=0;i<4;i++)box(-73-i*11,89+18*i,146+i*22,20,red);
    oval(0,90,76,8,'#b93429');oval(0,160,107,8,'#6b191a');
    box(-87,-98,174,29,red);oval(0,-69,87,9,'#74221e');
    poly([-73,-98,-54,-131,57,-131,73,-98],red);
    box(-57,-138,114,11,red);
    box(-14,-151,28,13,'#792024');
    for(let j=0;j<7;j++)box(-47+j*14,-121,10,14,'#3f1c1d');
    for(const s of [-1,1])seg(-70*s,-77,68*s,89,'#7b623e',3);
    disc(0,121,17,gild(104,34),'#531f1c',3);done();
  }
  function silverGlass(v) {
    place(-19,-27,.91,.51+.075*sin(v*.79));
    const silver=grad(-163,-151,159,213,'#364060','#fff9e7','#68677e','#fcfbf8','#976d77','#fafbfa');
    c.beginPath();c.moveTo(-25,63);c.bezierCurveTo(-38,112,-2,149,-29,209);
    c.bezierCurveTo(-43,257,38,257,27,210);
    c.bezierCurveTo(2,144,37,109,25,63);area(silver);stroke('#5e4352',3);
    oval(0,-37,118,137,silver,'#5d4b5a',3);
    for(let j=0;j<42;j++){
      const d=j*TAU/42;
      disc(106*cos(d),-37+125*sin(d),5.7,j%2?'#ece5df':'#71718a','#675563',1.6);
    }
    c.save();oval(0,-37,94,113,grad(-83,-132,90,75,'#354260','#9ba5b9','#d9e4e8','#a3a4b9'));c.clip();
    if(cue.at>=1275||ch===13||ch===16){
      place(0,-38,1,-.51);
      fade(.94);photo('room',-159,-124,320,250,1.1,.31,.4);done();done();
    }
    const d=-245+fract(.24*v)*509;
    poly([d,-155,d+45,-155,d-63,133,d-114,133],'#fff8ed7d');
    done();
    oval(0,-37,95,114,null,'#e6eee9',3.4);
    for(let i=0;i<7;i++)disc(0,117+i*14,5,i===floor(v*1.35)%7?'#ffeb90':'#7a5667','#fbf8ec',1.8);
    sparkle(-54,-151,27,envelope(fract(.27*v),.05,.6,.22));done();
  }
  function porcelain(x,y,k,v,underwater=false){
    place(x,y,k);
    const roof=underwater?'#376c81':'#453b53',wall=underwater?'#d4e8d5':'#c47f5a',trim=underwater?'#f1fff4':'#ffe1ae';
    const shadow=underwater?'#9ccfd5':'#9d553c';
    const light=cue.at===1770?sm(v*.47):1;
    box(-85,-86,168,202,wall);
    poly([83,-88,141,-67,141,100,83,116],shadow);
    for(let j=0;j<15;j++)seg(-85,-80+13*j,83,-80+13*j,'#74371924',1.6);
    box(31,-159,28,70,shadow);box(28,-166,35,13,trim);
    poly([-101,-83,-5,-156,100,-83],trim);
    poly([5,-161,58,-149,153,-67,101,-81],roof);
    line([-104,-79,-4,-159,99,-80],roof,13);
    oval(-5,-108,13,16,'#375268',trim,5);
    for(let j=0;j<4;j++){
      const xx=j%2?49:-56,yy=j<2?-36:48;
      const r=(light*.91+.08*sin(v*5+j));
      box(xx-21,yy-25,42,51,trim);
      box(xx-16,yy-20,32,41,light>.21?'#ffcc64':'#354352');
      lamp(xx,yy,43,.64*r);
      seg(xx,yy-20,xx,yy+21,trim,4);seg(xx-17,yy,xx+17,yy,trim,4);
      if(underwater&&j===1)box(xx-17,yy-20,34,42*sm((v-.19)/1.68),'#2d5160');
    }
    box(-28,32,48,84,trim);box(-22,39,36,77,'#214c52');
    box(-17,45,24,24,'#e18c43');disc(4,83,4,'#ddd881');
    box(-101,111,199,16,trim);
    poly([98,111,154,94,154,108,98,127],shadow);done();
  }
  function catalogDisplay(key,x,y,w,h,v) {
    const index=lots.findIndex(a=>a[0]===key);
    clip(x,y,w,h);place(x+w/2,y+h*.501,w/570,0,h/394);
    const background=['#4e7bb0','#b75e3f','#669879','#3f5891','#c97893','#6984b4'][index];
    box(-290,-216,580,424,rad(-39,-54,402,background,'#1c213c'));
    for(let j=0;j<8;j++){
      const xx=-263+76*j;
      seg(xx,-201,xx+72,161,'#f6dbff0e',33);
    }
    oval(0,167,258,32,grad(-252,0,250,0,'#362541','#886285','#352c43'),'#e2af8e67',1.2);
    oval(-4,164,208,19,'#190e2866');
    place(0,-8,.972+.033*sin(.48*v));
    if(key==='umbrella')canopy(v);
    else if(key==='clock')flipUnit(v);
    else if(key==='doorbell')bellUnit(v);
    else if(key==='lantern')oilLamp(v);
    else if(key==='mirror')silverGlass(v);
    else if(key==='house')porcelain(-20,14,1.08,v);
    done();done();done();
  }
  function shop() {
    const lot=lotFor(cue.at), inStudio=shot==='host7';
    const item=lot[0];
    const caption=title||lot[1];
    const display=shot===item&&(offCamera||!asset(item)||u>=filmEnd(ch,cue.at));
    const hero=!display&&((!inStudio&&shot===item&&floor(cue.at/8)%3===0)||cue.at===1095||shot==='room');
    const withdrawn=cue.at>=1665||cue.at===1440;
    if(inStudio || hero){
      plate(shot,-.75,.51,.38);
      matte(.63,286);
      const q=ease((u+.22)/.53);
      place(-230*(1-q),0);
      c.save(); shade('#1b113b93',8,5,9);
      poly([-22,445,902,445,853,548,-28,548],grad(0,446,0,548,'#802e5c','#421952'),gild(434,132),5);
      clearShade();
      type(caption,89,480,44,'#fff8d6','serif','italic 700','left',518);
      type(detail||lot[1],91,526,29,'#f9c5dc','sans',700,'left',503);
      seg(639,446,611,547,'#fbd078',3);
      if(withdrawn)center('OFF SALE',736,496,34,'#ffe7a7','serif','italic 700',169);
      else price(734,493,lot[2],lot[3],u/.64);
      done();done();
      place(143,87,1,-.091);
      poly([-82,-26,102,-26,85,27,-103,27],'#56204c',gild(-26,55),3);
      center('DAYBUY',0,1,35,'#fff6cd','serif','italic 700',166);
      done();
    } else {
      satin(t);
      place(0,0);
      shade('#301336c4',13,6,14);
      box(55,87,589,414,'#fcf2d7');
      clearShade();
      if(display)catalogDisplay(item,65,97,569,394,offCamera?u-cutAt:u);
      else if(!photo(shot,65,97,569,394,1.03+.12*sm(p),.45,.43))catalogDisplay(item,65,97,569,394,u);
      border(62,94,575,400,gild(60,426),5);
      sparkle(623,102,23,envelope(fract(u*.25),.05,.36,.15));
      c.save(); shade('#42183599',5,4,7);
      poly([623,118,906,118,906,529,623,529],grad(0,111,0,514,'#7b2760','#5a204e','#340e47'),gild(112,419),6);
      clearShade();
      center('DAYBUY',767,183,46,gild(166,41),'serif','italic 700',237);
      center('Night Cart',766,230,48,'#ffe6ea','brush',400,228);
      seg(655,270,871,270,'#fbdba4',2);
      center(withdrawn?'NOTICE':'TONIGHT',767,316,27,'#ffe6ea','sans',700,203);
      if(withdrawn)center('OFF SALE',765,391,38,'#ffe7a7','serif','italic 700',220);
      else price(757,388,lot[2],lot[3],u/.68);
      gem(762,124,.81,t);done();
      poly([0,470,970,470,970,555,0,555],grad(0,470,0,555,'#ffefd3','#f4d2bf','#fff0c7'),'#c28965',3);
      center(caption,475,500,43,'#602045','serif','italic 700',800);
      center(detail||lot[1],474,539,28,'#8e405a','sans',700,757);
      done();
    }
    if(!display&&(shot==='lantern'||shot==='house')) {
      fade(.12+.05*sin(t*1.83));
      const x=hero?480:345;
      disc(x,293,175,rad(x,293,175,'#ffea95','#ffde6700'));done();
    }
    vignette(.26,'37,12,31');
  }

  // PENCIL 9. Paper theatre photographed in twos. The bird, engine,
  // wagons, flaps and letters have separate pivots.
  const paperColors=['#e84c43','#ec9638','#ecbf40','#299888','#3c6baf','#793c72'];
  function cloud(x,y,k) {
    place(x,y,k);
    c.beginPath();c.moveTo(-86,23);
    c.bezierCurveTo(-113,-11,-82,-39,-55,-27);
    c.bezierCurveTo(-27,-85,24,-63,30,-30);
    c.bezierCurveTo(73,-56,84,-24,78,-7);
    c.quadraticCurveTo(103,1,88,20);
    c.closePath(); area('#fff2d2');
    done();
  }
  function paperSky(v) {
    fill(grad(0,0,0,630,'#49a5b7','#9addd4','#ffe5a2'));
    for(let i=0;i<3;i++){
      const x=fract(v*.017+i*.36)*1290-130;
      cloud(x,113+i*24,.71+i*.15);
    }
    place(754,148);
    c.save();c.rotate(v*.1);
    for(let j=0;j<14;j++){
      c.rotate(TAU/14);
      poly([-9,-72,11,-69,4,-96-15*seed(428+j)],'#ffbb41');
    }
    done();
    disc(0,0,60,'#ffce44','#ffd985',3);
    for(const s of [-1,1]){
      oval(s*21,-7,5,8,'#593239');disc(s*33,9,7,'#ef9042');
    }
    arc(0,1,20,.28,2.82,'#72382d',3);
    done();
    for(let i=0;i<5;i++)oval(-54+i*287,605+61*sin(i+1),335,225,i%2?'#7cb04d':'#428d65');
    for(let i=0;i<9;i++){
      const x=43+i*119, y=516+53*sin(.91*i+1.9);
      seg(x,y,x+12,y+62,'#235e46',5);
      for(let j=0;j<5;j++)disc(x+cos(j*TAU/5)*13,y+sin(j*TAU/5)*13,10,i%2?'#faeed7':'#e68a7d');
      disc(x,y,10,'#ffcb55');
    }
    poly([0,571,123,602,293,596,493,562,645,582,793,598,960,569,960,720,0,720],'#369080');
  }
  function wren(v,x,y,r=1,dir=1) {
    const hop=abs(sin(v*4.4)), peck=sm(sin(v*2.2)-.07);
    place(x,y,r*dir,0,r);
    for(const i of [-1,1]){
      const step=i*sin(v*4.4)*18;
      line([19*i,-39-hop*15,21*i+step,-16,24*i+step,0,42*i+step,0],'#683d2f',5);
    }
    place(0,-70-17*hop,1,(.46*peck-.15)*.42);
    poly([-32,-14,-97,-49,-74,-11,-99,-1,-37,17],'#274876');
    oval(-6,0,62,51,'#367aa0','#225976',2);
    oval(18,10,38,33,'#f3ead2');
    place(-21,-8,1,sin(v*5.8)*.39);
    c.beginPath(); c.moveTo(18,-9);c.quadraticCurveTo(-4,-26,-64,14);
    c.quadraticCurveTo(-10,40,18,7);c.closePath();area('#195677');
    for(let i=0;i<3;i++)seg(-41,11+i*4,-8,-1+i*7,'#4386ae',3);
    disc(7,0,6,'#e5ad5c','#833f2f',2);done();
    place(33,-36,1,.46*peck);
    disc(0,0,38,'#397fa6');
    poly([-12,-26,-39,-48,-16,-45,-21,-58,7,-30],'#1f536f');
    poly([27,-9,77,2,28,5],'#ed9d36');
    poly([30,5,72,3+abs(sin(v*6))*12,25,15],'#cf6e2a');
    const blink=fract(v*.37)>.935;
    oval(8,-7,16,blink?2:19,'#fff2d6');
    oval(13,-6,7,blink?1:11,'#37233a');
    if(!blink)disc(16,-12,2.8,'#fff');
    disc(-8,16,8,'#d57555');
    done();done();done();
  }
  function pencilWord(v,x,y,k=1) {
    place(x,y,k);
    for(let j=0;j<6;j++){
      const a=5*sin(j*2+v*3), b=3*cos(4*j+v*4);
      place((j-2.5)*108,a+b,1,.075*sin(7*j+v));
      shade('#452e3d65',3,6,6);
      poly([-49,-65,47,-62,50,66,-47,63],paperColors[j]);
      clearShade();
      border(-42,-55,84,111,'#fbe6b7c9',2);
      center('PENCIL'[j],0,3,97,'#fff2cd','slab',900,81);
      done();
    }
    done();
  }
  function pencilId() {
    const v=floor(u*12)/12;
    paperSky(v);
    wren(v,100+v*75,541,1.1,1);
    const q=1-ease(v/.86);
    pencilWord(v,483,256-391*q,.97);
    c.save();shade('#33413c90',3,3,4);
    center('Mr. Kit’s Workshop',480,378,54,'#fff8da','slab',700,744,'#4e3436',4);
    done();
    grain(.1);vignette(.28,'55,34,12');
  }
  function trainCar(x,y,k,letter,index,v) {
    place(x,y,k);
    const color=paperColors[[0,3,4][index]];
    c.save();shade('#4229285c',3,4,5);
    poly([-84,-122,80,-126,82,-4,-85,-4],color);
    clearShade();
    box(-91,-136,181,19,color);
    border(-75,-115,148,96,'#fff4d5',3);
    center(letter,0,-63,110,'#fff4ce','slab',900,128);
    box(-94,-9,187,14,'#763e31');
    for(const side of [-1,1]){
      place(side*52,17,1,v*3.1);
      disc(0,0,24,'#2d384e','#e5bb78',4);disc(0,0,8,'#f4c76d');
      seg(0,-18,0,18,'#d6874a',3);seg(-18,0,18,0,'#d6874a',3);
      done();
    }
    done();done();
  }
  function reverseLesson(v) {
    paperSky(v);
    box(0,438,960,11,'#663e28');
    for(let i=0;i<22;i++)box(i*49-8,450,31,17,'#8e5836');
    const cycle=fract(v/7.4);
    const m=sm((cycle-.225)/.244)-sm((cycle-.84)/.16);
    const q=m>.5;
    const lift=sin(m*PI),small=sm(lift/.81);
    fade(1-sm(lift*4));seg(211,397,749,397,'#5d5043',8);done();
    for(let j=0;j<3;j++){
      const s=j-1;
      const x=480+s*241*(1-2*m);
      const hop=-s*91*lift;
      trainCar(x,395-36*small+hop,.98-.53*small,'ABC'[j],j,v);
    }
    place(480,193-11*lift,1);
    poly([211,-9,-170,-9,-170,-29,-228,0,-170,31,-170,9,211,9],'#f7e7ba','#713823',3);
    done();
    const first=detail || 'Last • Middle • First';
    for(let i=0;i<3;i++){
      const selected=2-floor(fract(v*.26)*3)===i;
      const xx=480+(i-1)*112;
      if(selected)disc(xx,112,46,'#ffda67','#77442e',3);
      center('ABC'[i],xx,114,70,selected?'#7b2d24':'#fff7df','slab',900,91,'#733125',selected?1:5);
    }
    center(q?'BACKWARDS':'Start at the end',480,509,51,'#fff6db','slab',900,595,'#264936',6);
    if(q)center(first,480,559,32,'#fff1c8','book',700,636,'#355538',4);
    wren(v,88,527,.66);wren(v+.5,873,526,.66,-1);
    grain(.083);
  }

  function kitTree(x,y,k) {
    place(x,y,k);
    box(-11,-95,21,97,'#804736');
    for(const [a,b,d] of [[-33,-104,44],[32,-113,43],[0,-145,52]])disc(a,b,d,'#28735c','#234f4e',3);
    for(const [a,b] of [[-29,-117],[28,-102],[8,-153],[-12,-87]])disc(a,b,9,'#f0904e');
    done();
  }
  function kitHouse(x,y,k,shop=false,crooked=false) {
    place(x,y,k);
    const blue='#264d62';
    poly([-85,-141,79,-144,83,-2,-83,-1],shop?'#ffd57e':'#fdf1cc',blue,4);
    poly([21,-170,crooked?41:21,-225,crooked?70:47,-220,48,-155],'#b85732',blue,4);
    poly([-112,-140,0,-218,110,-140],'#d05235',blue,4);
    box(-21,-83,42,80,'#357484');
    disc(10,-42,4,'#eed874');
    for(const s of [-1,1]){
      box(s*49-18,-97,36,46,'#ffbd4f');
      border(s*49-18,-97,36,46,blue,3);
      seg(s*49,-96,s*49,-51,blue,2);seg(s*49-18,-73,s*49+18,-73,blue,2);
    }
    if(shop){
      for(let i=0;i<10;i++) {
        const a=-95+i*19;
        box(a,-139,19,35,i%2?'#de6046':'#fef0cb');disc(a+9,-104,9.5,i%2?'#de6046':'#fef0cb');
      }
      center('SHOP',0,-172,27,'#fff3d0','slab',900,78);
    }
    done();
  }
  function kitShoe(x,y,k,dir,ink,v) {
    place(x,y,k*dir,-.14*dir+.04*sin(v),k);
    c.beginPath();c.moveTo(-56,104);
    c.bezierCurveTo(-90,42,-45,-16,-57,-82);
    c.bezierCurveTo(-77,-156,19,-170,47,-122);
    c.bezierCurveTo(89,-67,33,-11,34,21);
    c.bezierCurveTo(37,78,67,117,4,129);
    c.quadraticCurveTo(-39,134,-56,104);
    area(ink);stroke('#4d3341',4);
    c.beginPath();c.moveTo(-45,69);c.quadraticCurveTo(-26,44,28,64);stroke('#fff1be',5);
    for(let i=0;i<6;i++){
      const y=-107+i*21;
      line([-39,y,-6,y+9,32,y-4],'#efe3b0',5);
    }
    done();
  }
  function kitDog(x,y,k,v) {
    place(x,y,k);
    const a=sin(v*5);
    const woof=cue.at===360?Math.exp(-pow((u-6.66)/.126,2))+Math.exp(-pow((u-7.18)/.124,2)):0;
    for(const i of [-1,1]) {
      seg(i*29,-32,i*29+10*a,0,'#6d3828',12);
      seg(i*29-15,-32,i*29-15-10*a,0,'#92613d',11);
    }
    seg(-43,-55,-70,-84+19*sin(v*5),'#865031',12);
    oval(0,-47,51,29,'#c98749','#623d2d',3);
    place(24,-59,1,-.19*woof);c.translate(-24,59);
    disc(45,-78,35,'#d69351','#623d2d',3);
    oval(23,-77,14,37,'#80412b',null,0,.3*a);
    oval(73,-68,21,15,'#fff2cf');disc(91,-74,9,'#393141');disc(59,-87,5,'#171328');
    if(woof>.02)oval(78,-59,12,8*woof,'#60232a');
    done();
    done();
  }
  function kitRoute(v) {
    if(cue.at===300||cue.at===540) {
      const pair=cue.at===540;
      kitShoe(340,366,.93,-1,'#ed6a47',v);
      kitShoe(589,366,.93,pair?-1:1,pair?'#ed6a47':'#367cac',v+.3);
      center(pair?'Two left shoes!':'Left and right',480,531,39,'#fff6cf','slab',900,699,'#252d43',4);
      return;
    }
    kitTree(222,393,.94);kitHouse(492,393,.89,true);kitDog(744,386,1.1,v);
    const home=cue.at===360,backwards=home||cue.at===390||cue.at===585||v>7.5;
    for(let j=0;j<13;j++){
      const n=backwards?12-j:j;
      const q=sm((((home?max(0,u-7.7):v)%7.5)*2.57-j)*3);
      if(q>.05)kitShoe(157+n*54,458+j%2*29,.18*q,j%2?-1:1,'#ea7749',v);
    }
    center(home&&u<8.4?'Who comes first?':backwards?'Dog, shop, tree':'Tree, shop, dog',480,548,36,'#fff5da','slab',900,726,'#303345',4);
  }
  function kitLine(v) {
    const move=([705,720,735,780,810].includes(cue.at));
    const s=move?(cue.at===780?1:sm(v/6.3)):0;
    const x=735+416*s,y=392;
    const end=cue.at===660?234+(x-234)*sm(v/5):x;
    let delta=0;
    if(cue.at===795||cue.at===810)delta=33*pow(abs(sin(v*1.48)),8);
    c.beginPath();c.moveTo(235,y-33);
    c.quadraticCurveTo((235+end)*.5,518-92*s+delta,end,y-37);
    stroke('#f4bf5e',8);stroke('#a2303c',4);
    for(const [xx,r] of [[235,-.065],[x,.085]]){
      place(xx,297,1,r);
      shade('#282c43a6',4,8,9);box(-123,-132,245,261,'#fff1cc');clearShade();
      kitHouse(0,94,.84,false,xx===235);
      masking(-18,-123,93,-.06);
      done();
    }
    const q=fract(v*.37);
    const p2=cue.at===810?1-q:q;
    const a=lerp(235,end,p2),b=lerp(y-33,y-37,p2)+2*p2*(1-p2)*(161-92*s+delta);
    disc(a,b,9,'#fff4b2','#953832',4);
    if(cue.at===615) {
      seg(248,473,475,509,'#efcd51',23);
      poly([474,498,512,513,472,520],'#956a41');
      box(247,461,22,23,'#df6a7b');
    } else wren(v,138,534,.67);
  }
  function kitCard(v,front=false) {
    const turning=cue.at===915;
    const angle=turning?PI*sm((v-4.5)/2.2):-.062+.025*sin(.94*v);
    place(478,346,.9,angle);
    shade('#2b2035ab',6,8,12);box(-332,-169,664,338,'#fff0c2');clearShade();
    border(-319,-154,638,307,'#e09f60',3);
    if(front||turning){
      kitHouse(0,105,.73);
      for(let i=0;i<51;i++){
        const x=-276+seed(246+i)*547;
        const y=-131+fract(seed(i+24)+v*.41)*257;
        seg(x,y,x+7,y+13,'#4688af',3);
      }
    }else if(cue.at===990||cue.at===975){
      poly([-271,104,-237,54,-126,54,-89,106],'#469ab6');
      seg(-276,41,-93,41,'#7d3f33',10);
      arc(-183,46,83,PI,TAU,'#7d3f33',8);
      box(-78,-52,156,123,'#bd6547');
      box(-90,-74,180,41,'#2d526a');
      center('LYRIC',0,-51,31,'#ffe795','slab',900,161);kitHouse(201,75,.66);
      const q=fract(v*.16);
      disc(-264+531*q,119+6*sin(2*PI*q),10,'#dc5934');
    } else {
      seg(-37,-129,-37,127,'#9c774b',3);
      for(let j=0;j<3;j++)seg(4,7+49*j,263,7+49*j,'#8b704b',2);
      const w=cue.at===960?231*(1-sm((v-.65)/3.1)):118+123*sm((v-.3)/2.6);
      clip(-6,-44,w,62);type('Alder Street',8,-16,32,'#243749','hand',700,'left',218);done();
      kitHouse(-184,85,.77,false,true);
      border(198,-134,87,83,'#8f5044',4);
      if(cue.at===1140) {
        fade(sm((v-1.14)/1.2));
        oval(240,-92,28,35,'#f28653');disc(229,-97,4,'#593535');disc(251,-97,4,'#593535');
        arc(240,-86,13,.23,2.92,'#623634',3);done();
      }
    }
    done();
  }
  function kitChair(v) {
    if(cue.at===1470) {kitHouse(303,418,1.04,false,true);kitHouse(656,418,sm(v/4.1));return;}
    const q=cue.at===1275?1-sm((v-1.4)/3.3):cue.at===1395?1:sm((v-1.3)/3);
    const k=1-.53*q;
    const x=247+442*sm((v-5.3)/2.6)*(cue.at===1275?0:1);
    const y=371+119*sm((v-5.3)/2.6)*(cue.at===1275?0:1);
    place(x,y,k);
    shade('#27203f65',5,5,8);box(-109,-109,218,218,'#fff3db');clearShade();
    if(q<.6)kitHouse(0,84,.81,false,true);
    const h=218*q;
    poly([-109,-109,109,-109,109,-109+h,-109,-109+h],'#dfc99c');
    seg(-109,-109+h,109,-109+h,'#a18665',1.8);done();
    const stable=cue.at===1395||x>608;
    place(629,351,1,stable?0:.09*sin(v*3.14));
    for(const side of [-1,1]){
      box(side*81-10,-163,21,182,'#a35538');box(side*92-10,10,22,side===1?110:141,'#87432a');
    }
    box(-98,-159,197,43,'#e37b43');box(-98,-102,197,35,'#de7844');
    box(-119,-8,238,42,'#d65635');box(-118,-7,235,9,'#ef955a');
    done();
    if(stable)wren(v,641,345,.83);
  }
  function kitHands(v) {
    box(229,191,502,301,'#a1ced7a8');border(224,186,512,310,'#fff0c8',13);
    seg(264,428,433,217,'#fffce581',11);seg(315,448,493,215,'#fffce559',6);
    const q=sm((v-1.2)/2.3);
    for(const s of [-1,1]){
      const x=480+s*(132*(1-q)+33),y=370+11*sin(v+s);
      place(x,y,s,.14*s,1);
      const color=s===1?'#e99b5a':'#bd7248';
      const age=cue.at===1575?u-(s<0?11.55:13.39):-999;
      c.lineCap='round';
      seg(163,93,18,21,s===1?'#d65f42':'#336c97',76);
      oval(0,0,54,68,color);
      for(let i=0;i<4;i++){
        const tap=i===2?24*Math.exp(-pow(age/.123,2)):0;
        seg(-37+25*i,-23,-38+25*i,-100-19*sin(.91*i+.16)+tap,color,21);
      }
      seg(-26,10,-72,-41,color,27);
      if(age>=0&&age<.55){
        fade(1-age/.55);
        disc(12,-102,13+81*age,null,'#fffad8',5);
        if(age>.11)disc(12,-102,6+58*age,null,'#fffad8',3);
        done()
      }
      done();
    }
    wren(v,153,536,.76);
  }
  function paperLesson(v,chalk=false) {
    if(!chalk) {
      paperSky(v);
      c.save();shade('#4b3a2f6c',2,3,3);
      center(title,480,118,46,'#fff6dc','slab',900,772,'#63362a',5);done();
    }
    if(block===1)kitRoute(v);
    else if(block===2 && cue.at!==885)kitLine(v);
    else if(block===3 || cue.at===885)kitCard(v,cue.at===885);
    else if(block===4)kitChair(v);
    else if(cue.at===1680){
      if(v<5)kitRoute(v);
      else kitCard(v,v>10);
    }else if(cue.at===1725) {
      kitHouse(238,421,.84);kitHouse(489,421,.84,false,true);
      kitHouse(745,421,.84*sm(v/4.5));
    }else kitHands(v);
    if(!chalk)grain(.083);
  }
  function workshop(v) {
    paperSky(v);
    for(let j=0;j<35;j++)box(j*38-fract(v*.91)*38,480,28,18,'#955a39');
    box(-4,473,970,9,'#4a323b');
    const x=623+112*sin(.76*v);
    seg(x-353,420,x+98,420,'#613d28',9);
    for(let j=0;j<3;j++)trainCar(x-349+151*j,438+2*sin(v*5+j),.83,'ABC'[j],j,v);
    place(x+150,428);
    box(-86,-131,86,132,'#d85e39');
    box(-95,-139,104,12,'#893d2d');
    box(-71,-111,54,49,'#ffe5af');
    box(0,-75,85,76,'#274a70');
    box(33,-112,32,39,'#2c3d50');box(22,-124,53,15,'#423849');
    box(-98,-16,187,22,'#d5983a');
    for(let j=0;j<3;j++){
      const f=fract(.48*v+j/3);
      fade(1-f);cloud(42-203*f,-141-89*f,.17+.41*f);done();
    }
    for(const s of [-1,1]){disc(48*s,13,32,'#303444','#edc273',4);disc(48*s,13,11,'#db653e');}
    done();
    wren(v,x-36,298,.61);
    c.save();shade('#6a462d75',3,3,4);
    center(title,477,143,53,'#fff4d2','slab',900,760,'#593532',5);
    done();grain(.08);
  }
  function chalkboard(v) {
    fill(grad(0,0,940,720,'#264f4a','#31564b','#143636'));
    for(let i=0;i<74;i++){
      const x=seed(i+283)*W,y=seed(i+881)*H;
      seg(x-70,y-8,x+82,y+14,'#f7efe709',7+seed(91+i)*28);
    }
    for(let i=0;i<3;i++)border(18+6*i,19+6*i,925-12*i,682-12*i,['#703a25','#b4774a','#7d4026'][i],9);
    c.lineCap='round';
    center(title,479,130,48,'#ffe3a3','hand',700,768);
    seg(203,167,758,164,'#c8dbb6',3);
    const isDoor=/door|behind|backward|other side/i.test(cue.line||'');
    if(block>0){
      paperLesson(v,true);
    } else if(isDoor){
      const a=cos(v*.82);
      place(480,344,a,0,1);
      border(-111,-140,222,278,'#fff1d6',6);
      border(-90,-120,179,232,'#fff1d6',3);
      disc(70,23,9,'#ffc090');center('KIT',0,-41,69,'#fff0ca','hand',700,145);
      done();
      center('Which side?',480,534,41,'#cbe810','hand',700,691);
    }else{
      const al=['#ffb699','#f8e984','#b3deff'];
      for(let i=0;i<3;i++){
        const x=237+i*238;
        border(x-79,249,157,140,al[i],5);
        disc(x-49,407,19,null,al[i],5);disc(x+49,407,19,null,al[i],5);
        if(i<2)seg(x+79,380,x+158,380,'#faefcc',5);
        clip(x-72,247,148*sat((v-1-i*.67)*2),133);
        center('ABC'[i],x,320,109,al[i],'hand',700,120);done();
      }
      seg(120,428,840,428,'#fff4cc',4);
      center('…and home again!',480,523,41,'#f3e1a6','hand',700,752);
      if(v>=3){
        const q=fract((v-3)/5.78);
        const x=714-477*sm(q/.82);
        fade(envelope(q,.01,.95,.11));
        seg(714,214,x,214,'#ffd669',6);
        poly([x-19,214,x+15,194,x+15,235],'#ffd669');
        const index=round((714-x)/238);
        const xx=714-238*index;
        handCircle(xx,317,72,64,'#ffd88b',.66+.33*sin(1.63*v));
        done();
      }
    }
    grain(.135);vignette(.41);
  }
  // The mailbag cut-ins are a little pile of construction paper animated in twos.
  function sandwich(v) {
    const lift=11+14*(1+sin(1.5*v));
    for(let i=0;i<2;i++){
      const y=-(i?23+lift:0);
      const crust=[-110,y-6,28,y-83,121,y+21,-18,y+95,-110,y-6];
      poly(crust.map((a,j)=>j%2?a+20:a),'#b46d32','#7c3c29',4);
      if(!i){
        poly([-101,-5,27,-84,127,19,-18,95],'#de655b','#942f30',3);
        poly([-116,-8,-6,-68,28,-79,122,21,-26,102],'#f4b630','#cd6d2c',3);
        for(let j=0;j<9;j++)oval(-17+17*j,78-9*j,22,14+6*sin(j*5),'#76a948','#3b7345',2);
        c.beginPath();c.moveTo(-82,-9);
        for(let j=0;j<21;j++)c.lineTo(-79+7*j,-8+j*2+24*sin(j*.84));
        stroke('#ffcb31',12);
      }else{
        poly(crust,'#ffe4a5','#a25c29',5);
        poly([-92,y-3,28,y-68,101,y+18,-15,y+75],'#fff3d4');
        for(let j=0;j<6;j++)disc(-23+72*seed(j+566),y-39+74*seed(j+110),3,'#ebd5a7');
      }
    }
    const m=fract(v*.49);disc(-89,33+m*81,7*sin(PI*m),'#eca920');
  }
  function mailbag(v) {
    const letter=cue.at===105?0:cue.at===525?1:2;
    const color=['#d3433a','#3e7ab4','#378162'][letter];
    const signature=['Luca','Cosmo','Taco'][letter];
    const question=[['Does a sandwich','taste the same','backwards?'],['I drew two','left shoes!'],['What if I take','one end and','walk away?']][letter];
    paperSky(v);
    const a=ease(v/.54);
    place(474,326+569*(1-a),1,-.047+.005*sin(v));
    shade('#55333694',6,8,9);
    box(-354,-210,708,420,'#fff4d4');clearShade();
    for(let i=-3;i<=3;i+=2){
      for(let j=0;j<4;j++){
        const x=i*86+39*j-56;
        for(const s of [-1,1]){
          const y=s*189;
          poly([x,y-8,x+24,y-8,x+15,y+8,x-9,y+8],j%2?color:'#e5ac31');
        }
      }
    }
    seg(-32,-146,-32,147,'#b8a581',2);
    for(let i=0;i<4;i++)seg(11,-37+52*i,315,-37+52*i,'#889d9f7a',1.9);
    if(letter===0){
      place(-195,14,.996,sin(1.4*v)*.15);
      sandwich(v);done();
    }else if(letter===1){
      kitShoe(-247,-5,.77,1,'#c9433a',v);
      kitShoe(-127,9,.77,1,'#c9433a',v+.7);
    }else{
      const s=sm(1-abs(fract(v*.21)*2-1)),x=-175+91*s;
      c.beginPath();c.moveTo(-291,-34);
      c.quadraticCurveTo((-291+x)*.5,186-158*s,x,-22);stroke('#b34636',6);
      for(const [xx,ang] of [[-291,-.27],[x,.22+.31*s]]){
        place(xx,-29,.84,ang);
        box(-12,-97,24,157,'#edb133');box(-14,-96,28,26,'#e77264');
        box(-13,-78,26,8,'#7499a1');
        poly([-12,60,12,60,0,93],'#c48c57');
        poly([-4,82,4,82,0,93],'#30384a');done();
      }
    }
    type('Dear Mr. Kit,',5,-126,31,'#684238','hand',700,'left',326);
    for(let j=0;j<question.length;j++){
      const y=-62+52*j;
      type(question[j],7,y,32,'#323e64','hand',700,'left',321);
    }
    const y=119;
    clip(8,y-53,308*sat((v-.68)/.95),97);
    type(signature,56,y,55,color,'hand',700,'left',233);
    done();
    seg(54,157,53+210*ease((v-1.63)/.61),149,color,4);
    done();
    wren(v,804,545,.83,-1);grain(.102);vignette(.26,'41,24,17');
  }
  function kids() {
    const v=floor(u*12)/12;
    if(shot==='reverse'){reverseLesson(v);return;}
    if(shot==='workshop'){if(block>0)paperLesson(v);else workshop(v);return;}
    if(shot==='chalk'){chalkboard(v);return;}
    plate(shot,-1.11);
    if(shot==='rain')rain(t,140,.5,.17,true);
    if(shot==='host9'){
      if(cue.at===0 || u<4.7) {
        matte(.57,270);
        pencilWord(v,230,436,.47);
        c.save(); shade('#462218af',3,4,3);
        type(title||name,76,526,49,'#fff2ca','slab',700,'left',611,'#59293e',4);
        done();
      }
      wren(v,794,553,.85,-1);
    }else{
      wren(v,157,534,.74);
      c.save();shade();
      center(title,541,514,43,'#fff6d7','slab',900,635,'#592b2a',4);
      done();
    }
  }

  // VEIL 11. Alma's unit lays contact-sheet frames over field recordings.
  function iris(x,y,r,v,col='#fee6a6') {
    place(x,y,r/80,-.08*sin(v*.51));
    c.save();
    disc(0,0,78,null,col,4); c.clip();
    for(let i=0;i<9;i++){
      c.rotate(TAU/9);
      const a=38+7*cos(v*1.3);
      line([-24,-a,32,-a,75,-93],col,3);
    }
    disc(0,0,15,col);
    done();
    for(const s of [-1,1]){
      c.beginPath();c.moveTo(-129,0);c.quadraticCurveTo(0,-145*s,129,0);stroke(col,4);
    }
    done();
  }
  function levelTrace(x,y,w,h,color,sweep,amplitude=1) {
    c.beginPath();
    for(let j=0;j<155;j++){
      const a=j/155;
      const phi=sweep*6-TAU*a*3;
      const wave=.24*sin(phi*3)+.17*sin(phi*9.39)+sin(.83*phi)*.51;
      const env=pow(abs(sin(a*5.31-1.3*sweep)),4)*.97+.11;
      c.lineTo(x+a*w,y+wave*env*amplitude*h);
    }
    stroke(color,2.8);
  }
  function veilId() {
    fill('#131b1d');
    fade(.48);photo('table',0,0,W,H,1.05+.24*p);done();
    fill(grad(0,0,0,H,'#0a080f1a','#091b24b2','#0c121bdd'));
    for(let i=0;i<4;i++){
      const x=355+i*72+sin(u*.36+i)*167;
      box(x,0,51,720,grad(x,0,x+51,0,'#d6d2b800','#d6d2b80c','#d6d2b800'));
    }
    c.save();shade('#111320',5,5,7);
    iris(479,206,76,2*u);
    spaced('VEIL',483,374,139,42,'#f8e7c4','serif',400,624);
    seg(218,440,740,440,'#c9a86a',2);
    spaced('OPEN HOUSE',482,501,40,14,'#efe4c8','serif',400,583);
    done();
    fade(.53);levelTrace(113,596,734,38,'#ffdda4',u);done();
    motes(u,53,.41,.45);grain(.08);vignette(.82);
  }

  function tapeReel(x,y,r,angle,roll,col) {
    place(x,y,r/126);
    c.save();shade('#06080ec4',6,4,9);
    disc(0,0,129,'#131c1a','#040708',5);
    clearShade();
    disc(0,0,roll,rad(0,0,roll,'#482a20','#332018','#532d21','#2b1814'));
    for(let j=43;j<roll;j+=7)disc(0,0,j,null,'#c58d601c',2);
    disc(0,0,126,null,grad(-80,-90,112,90,'#ccc5a2','#6c7463','#e5dcc0','#727464'),7);
    place(0,0,1,angle);
    for(let j=0;j<3;j++){
      c.rotate(TAU/3);
      c.beginPath();c.moveTo(-27,-119);
      c.quadraticCurveTo(-80,-94,-76,-82);
      c.lineTo(-41,-28);c.lineTo(14,-37);
      c.quadraticCurveTo(49,-86,41,-116);c.closePath();
      area(grad(-76,-58,42,-59,'#8a8c79','#d3ccad','#9d9e84'));stroke('#4f503f',2);
      disc(-12,-89,8,'#393b35','#d7c9a6',2);
    }
    disc(0,0,51,'#bab597','#77745e',2);
    disc(0,0,32,'#48362b','#696452',3);
    disc(0,0,17,col,'#151514',4);
    seg(-12,0,12,0,'#e7e3b9',4);
    done();done();done();
  }
  function meter(x,y,v) {
    place(x,y);
    box(-111,-46,222,89,'#211e1a');
    box(-103,-41,206,77,grad(0,-41,0,36,'#b5804c','#e7c488','#d89651'));
    clip(-99,-38,198,72);
    for(let j=0;j<=24;j++){
      const angle=-2.29+j*.061;
      const ink=j<18?'#241c17':'#af3f27';
      seg(122*cos(angle),93+122*sin(angle),(j%3?117:112)*cos(angle),93+(j%3?117:112)*sin(angle),ink,2);
    }
    center('VU',0,7,18,'#6b3724','serif',700,54);
    const needle=-1.52+.28*sin(8.65*v)+.18*cos(5.4*v)+.07*sin(18*v);
    seg(0,93,128*cos(needle),93+128*sin(needle),'#721707',3);
    done();done();
  }
  function archiveDeck(v) {
    const label=cue.at>=1335?'UNMARKED':cue.at>=735&&cue.at<870?'BELL':'VALE';
    const stopped=cue.at===645&&v>2.8;
    const spin=stopped?2.8:v;
    fill(grad(20,45,939,689,'#292c25','#504e3c','#1a221e'));
    box(68,64,828,500,grad(0,64,0,565,'#252925','#4a493a','#434536','#212321'));
    border(68,64,828,500,grad(0,64,0,565,'#9b9e88','#33372f','#757365'),8);
    for(const x of [89,867])for(const y of [86,538]){
      disc(x,y,9,'#161a15','#999071',2);
      seg(x-3,y+5,x+4,y-4,'#c3be91',2);
    }
    line([174,260,213,368,315,385,657,385,737,368,780,253],'#16120f',7);
    for(const x of [209,746]){
      disc(x,359,24,'#1d2320','#777662',4);disc(x,359,14,'#c6be98','#49483f',3);
      disc(x,359,6,'#403b33');
    }
    tapeReel(309,222,137,spin*1.67,112-spin,'#762d23');
    tapeReel(653,222,137,spin*2.16,88+spin,'#a08238');
    box(383,340,186,76,grad(0,340,0,416,'#848575','#262a26','#1b1e1b'));
    border(383,340,186,76,'#1a1e1b',4);
    center(stopped?'HOLD':'PLAY',474,383,26,'#e1d9af','mono',900,127);
    if(!stopped)disc(536,380,5,'#ffcf75');
    meter(246,480,spin);
    place(579,477,1,-.028);
    box(-168,-44,366,98,'#e9ddb5');masking(-126,-39,105,.15);
    type('FAMILY  REEL',-139,-16,21,'#514839','mono',700,'left',303);
    type(label,-138,24,35,'#2d2c3a','hand',700,'left',312);
    done();grain(.084);vignette(.68);
  }
  function thermometer(v) {
    const warm=cue.at>=1440;
    const amount=warm?sm(v/5):1-sm(v/6);
    place(755,278);
    box(-108,-131,218,265,'#0d191bd9');
    border(-109,-132,220,267,'#c4c69b',3);
    const col=warm?'#ffb474':'#b2e6e9';
    type('PROBE',-89,-95,29,'#f0e8ca','tv',700,'left',165);
    for(let i=0;i<18;i++){
      const h=-65+i*8;
      box(-87,h,14,4,17-i<14*amount+3?col:'#636854');
      if(i%3===0)seg(-70,h,-56,h,'#f1e4ba',2);
    }
    center(warm?'WARM':'COLD',21,-16,34,col,'tv',700,129);
    levelTrace(-47,42,127,22,col,v,.87);
    type('DINING ROOM',-85,102,20,'#dfdbb6','tv',700,'left',165);
    done();
  }
  function veil() {
    if(cue.at===1575&&u>5.6){seamstress('register',u-5.6);return;}
    const insertAt=filmEnd(ch,cue.at);
    if(u>insertAt){
      archiveDeck(u-insertAt);
      return;
    }
    const camera=shot==='host11'||shot==='host2';
    const field=shot==='attic'||shot==='table'||shot==='stairwell'||shot==='hall'||shot==='porch'||shot==='room';
    const thermal=[1095,1170,1260,1440].includes(cue.at);
    // A moving piece of evidence must stay in shot until its action is
    // complete. Other scenes can cut back to the investigator's photographs.
    const evidence=[60,585,645,675,1050,1155,1335,1545,1635].includes(cue.at);
    const zoom=!camera && field && !thermal && !evidence && ![915,1005,1575,1695,1785].includes(cue.at) && u>7.2;
    const onFloor=cue.at===60||cue.at===675;
    if(onFloor){c.save();c.filter='brightness(1.23)'}
    plate(shot,camera?-.82:evidence?.31:1.77,.45,onFloor?.9:.4);
    if(onFloor)done();
    photoRain();
    if(field)motes(t,19,.29,.17,'#fff0ce');
    fill(grad(0,0,0,707,'#223b3b26','#1124200d','#0c101880'));
    if(thermal&&u>3.5){
      fade(sm((u-3.5)/.6));
      if(cue.at===1440&&u<6.4){fade(sm((6.4-u)/.8));steam(463,312,t);done()}
      thermometer(u-3.5);
      done();
    }
    if(zoom){
      fade(envelope(u,7.15,len+.5,.35));
      box(0,0,W,H,'#0c0f1df3');
      place(466,304,1,.022*sin(.22*cue.at));
      c.save();shade('#020409',9,6,9);
      box(-366,-243,732,487,'#dfdac6');clearShade();
      // The loupe travels over the same place in the room that Alma
      // discusses. Keep the trunk, chair back and glasses in the print.
      const chair=cue.at===270&&shot==='table';
      const setup=({
        270:[0,.92,1.17,.112,.576],315:[.36,.6,1.27,.37,.535],
        555:[1,.52,1.24,.815,.422],1065:[0,.14,1.23,.124,.24],
        1365:[.32,.92,1.32,.343,.735],1470:[.48,.53,1.33,.496,.489],
        1665:[.62,1,1.27,.481,.808],1740:[.98,.55,1.21,.785,.536]
      })[cue.at];
      const [px,py,z0]=setup||[.49,.55,1.33+.12*p];
      photo(shot,-350,-229,701,419,z0,px,py,true);
      // Label the evidence Alma holds up, even if she is standing in a
      // different part of the house when she introduces it.
      const exhibit=offCamera&&({270:'The empty chair',315:'The place at the table',
        555:'Boxes above the landing',1065:'The dining room',1185:'The view from the set',
        1365:'Family photographs',1470:'Still warm',1665:'Dot’s photographs',
        1740:'A place for one more'})[cue.at];
      type(upper(exhibit||title),-336,214,28,'#342c2b','mono',700,'left',653);
      const focus=setup?setup.slice(3):({room:[.303,.391],stairwell:[.51,.35],hall:[840,1455].includes(cue.at)?[.555,.317]:[.346,.306],porch:[.56,.52],
        lamphall:[.454,.442],bobbin:cue.at===1545?[.412,.632]:[.728,.549],
        attic:cue.at===390?[.208,.536]:[.49,.70],table:[.49,.51]})[window.Lens237?.(state,shot)||shot]||[.5,.48];
      const x0=-350+focus[0]*701*z0-(701*z0-701)*px;
      const y0=-229+focus[1]*526*z0-(526*z0-419)*py;
      const x=max(-227,min(226,x0+13*sin(.4*u+cue.at))),y=max(-104,min(64,y0+12*cos(.42*u)));
      const z1=2.65;
      const fx=((x+350+(701*z0-701)*px)*z1/z0-(x+350))/(701*z1-701);
      const fy=((y+229+(526*z0-419)*py)*z1/z0-(y+229))/(526*z1-419);
      c.save();disc(x,y,118,'#283023');c.clip();
      if(chair||cue.at===555)c.filter='brightness(1.55)';
      photo(shot,-350,-229,701,419,z1,fx,fy,true);
      done();disc(x,y,119,null,'#efd087',4);
      arc(x,y,127,.32,2.94,'#f5dd9b94',2.1);
      done();done();done();
    }else{
      c.save();shade('#141517',3,3,4);
      iris(127,97,35,t);
      type('VEIL',197,97,32,'#f0d89f','serif',400,'left',102);
      if(!camera){
        type('FIELD TAPE',882,87,28,'#ffecd3','tv',700,'right',253);
        if(fract(t)<.55)disc(711,86,6,'#f1b984');
      }
      done();
      fade(envelope(u,-.8,min(evidence?3.6:camera?6.1:4.8,len-.3),.54));
      c.save();shade('#07100b',2,3,4);
      type(title,83,466,53,'#fff1cc','serif',500,'left',777);
      seg(84,499,698,499,'#eac383',2);
      type(detail||(shot==='host2'?'Studio relay  /  Channel Two':camera?'Bellwether field unit':'Open House     /     Bellwether'),84,531,28,'#ece1be','mono',700,'left',698);
      if(!camera)levelTrace(697,499,184,38,'#ffe9ae',t,.83);
      done();done();
    }
    vignette(.58,'9,7,12');
  }

  // RIVR 13. County polygons, a quantized precipitation raster and the
  // service engineer's four immobile range marks.
  const forecasts = [
    [['AIRPORT','RAIN','59°'],['ALDER','CLEAR','61°'],['DOWNTOWN','SHOWERS','57°']],
    [['RIVER BANK','DRY','58°'],['FOOTBRIDGE','HIGH TIDE','60°'],['ALDER','SEA FOG','61°']],
    [['WEST BANK','SUNRISE','60°'],['EAST BANK','SUNSET','60°'],['ALDER','DAYLIGHT','65°']],
    [['AIRPORT','SHOWERS','58°'],['ALDER','RAIN RISING','60°'],['DOWNTOWN','RAIN','58°']],
    [['KITCHEN','RAIN','56°'],['HALL','CLEAR','60°'],['MIRROR','FOG','56°']],
    [['BELLWETHER','RAIN','55°'],['RECEIVER','CLEAR','61°'],['DOWNTOWN','RAIN','55°']]
  ];
  function wxIcon(x,y,k,weather,v) {
    place(x,y,k);
    const sunny=/CLEAR|SUN|DAYLIGHT/.test(weather);
    const wet=/RAIN|SHOWERS/.test(weather);
    if(sunny||weather==='DRY') {
      place(0,-6,1,v*.12);
      for(let i=0;i<12;i++){
        c.rotate(TAU/12);poly([-7,-38,0,-62,7,-38],'#ffcc49');
      }
      disc(0,0,33,grad(0,-39,0,38,'#fff588','#f68f29'));done();
      if(/SUN/.test(weather)) {
        box(-76,4,152,64,'#182b69');
        for(let i=0;i<4;i++)seg(-70+7*i,8+i*10,70-7*i,8+i*10,i%2?'#f68846':'#fdd043',5);
      }
    } else if(weather==='HIGH TIDE'){
      for(let i=0;i<4;i++){
        c.beginPath();
        for(let j=0;j<70;j++)c.lineTo(2*j-70,-27+i*19+8*sin(.26*j+i-2*v));
        stroke(i%2?'#81d6f9':'#fffde6',8);
      }
    } else {
      c.beginPath(); c.moveTo(-55,5); c.bezierCurveTo(-87,2,-74,-46,-42,-36);
      c.bezierCurveTo(-33,-70,14,-77,30,-39);
      c.bezierCurveTo(66,-48,88,-4,53,7);c.closePath();
      area(grad(0,-53,0,8,'#f9fbeb','#96badd'));stroke('#2a3472',2);
      if(wet)for(let i=0;i<6;i++){
        const q=fract((weather==='RAIN RISING'?-1:1)*v*1.15+.37*i);
        seg(-41+19*i-14*q,14+36*q,-47+19*i-14*q,26+36*q,'#9dedff',5);
      }else for(let i=0;i<3;i++)seg(-66+i*8,24+13*i,66-i*8,24+13*i,'#e6eff6',5);
    }
    done();
  }
  function wxId() {
    fill(grad(0,0,0,H,'#071545','#1a58a0','#173776','#0e1545'));
    const q=ease(u/1.65);
    grid(0,0,W,H,62,'#92cad334',2);
    globe(465,289,265,t,'#8fc2e17c',3);
    for(let i=0;i<4;i++) {
      const y=145+153*i;
      c.beginPath();
      for(let j=0;j<99;j++){
        const x=j*10;
        c.lineTo(x,y+66*cos(j*.044-u*.48+i));
      }
      stroke(i%2?'#ff99668a':'#7cafe2c7',9);
    }
    place(481,316,.54+.46*q);
    box(-465,-70,930,151,'#101755cc');
    box(-455,82,914,9,'#ef6825');
    box(-455,95,914,7,'#efa636');
    c.transform(1,0,-.14,1,0,0);
    raised(calls+' 13',0,14,143,'#fcf9df','#102970','heavy',900,774,8);
    done();
    fade(sm(u-.67));
    c.save(); shade();
    center('River Forecast',478,480,57,'#ffda6a','sans','italic 900',701);
    done();done();
    wxIcon(700,161,1.07,'CLEAR',u);
    wxIcon(760,165,1.11,'RAIN',u);
    vignette(.47);
  }
  function wxBand(heading,clockOn=true) {
    const cr=clock(t);
    box(0,0,W,115,grad(0,13,0,115,'#171e61','#234988','#152762'));
    box(0,115,W,8,'#ffb33e');
    box(0,126,W,4,'#e96537');
    c.save();shade('#010d3e',1,3,4);
    type(heading,71,79,44,'#fffad7','sans','italic 900','left',clockOn?622:825);
    if(clockOn)type(cr+' PM',894,80,31,'#ffdc73','sans',700,'right',173);
    done();
  }
  function precip(v,yOffset=0) {
    const texture=buffer('precipitation',1440,864,()=>{
      const colors=['#008c57','#00b964','#22dc37','#abed21','#ffdb28','#eb842e','#e04735'];
      for(let i=0;i<1440;i+=9)for(let j=0;j<864;j+=7){
        const f=.45*worldNoise(i/153,j/109)+.37*worldNoise(i/69,j/57)+.18*worldNoise(i/25,j/17);
        const a=worldNoise(i/274+j/179,j/261-i/230);
        const n=f+.17*a+.08*sin(i*.022+j*.014);
        if(n>.582)box(i,j,9,7,colors[min(6,floor((n-.582)*24))]);
      }
    });
    const dx=(v*.037%1)*1440;
    c.drawImage(texture,dx-1440,yOffset-62);
    c.drawImage(texture,dx,yOffset-62);
  }
  function radar() {
    fill('#081935');
    const x=355, y=351,r=211;
    c.save();disc(x,y,r,'#0d2a37','#499e9e',4);c.clip();
    fade(.76);precip(t*.68,24*sin(t*.34));done();
    grid(135,131,448,448,44,'#1832349a',1);
    for(let i=1;i<=4;i++)disc(x,y,i*51,null,'#68c4a1b2',2);
    for(let j=0;j<8;j++)seg(x,y,x+cos(j*PI/4)*204,y+sin(j*PI/4)*204,'#5ac2a3',1.5);
    for(let j=0;j<7;j++){
      const a=t*1.14-j*.087;
      c.beginPath(); c.moveTo(x,y);c.arc(x,y,r,a-.094,a);c.closePath();
      fade(.18-.024*j);area('#c5ffba');done();
    }
    seg(x,y,x+r*cos(t*1.14),y+r*sin(t*1.14),'#b7faab',2.6);
    for(let j=1;j<=4;j++) {
      const yy=y-j*42, v=1+.17*sin(4*t-j);
      disc(x,yy,22,rad(x,yy,22,'#f9ffc5','#ffe87155','#ffe75d00'));
      box(x-15*v,yy-6,30*v,12,'#fff993');
      border(x-16*v,yy-7,32*v,14,'#fff6d2',2);
    }
    done();
    disc(x,y,r+7,null,'#669996',3);
    box(x-5,y-5,10,10,'#e5ebd5');
    c.save();shade('#041332',1.2,3,3);
    for(let i=0;i<4;i++)center('NESW'[i],x+233*sin(i*PI/2),y-230*cos(i*PI/2),25,'#e0f6d7','tv',700,38);
    type('RETURN',628,186,42,'#f5f6cf','tv',700,'left',224);
    type('SIGNAL',628,228,42,'#f5f6cf','tv',700,'left',224);
    seg(626,267,866,267,'#57a8a9',3);
    type('FINE TUNE',622,304,40,'#ffe076','tv',700,'left',255);
    center('+4',734,394,123,'#fffbae','tv',700,198);
    for(let i=-4;i<=4;i++){
      const xx=737+i*30;
      box(xx-5,491-abs(i)*.6,10,i===0?31:18,i===4?'#fff58f':'#64b8be');
    }
    poly([845,466,869,466,857,481],'#ffda60');
    type('−',611,536,31,'#add4dd','tv',700);type('+',839,536,31,'#f6e67d','tv',700);
    done();
    wxBand('RETURN SCOPE');
  }
  function wxMap() {
    county();
    fade(.76);precip(t,block===3?-52*sin(t*.6):0);done();
    if(block===1) {
      for(let i=0;i<6;i++){
        c.beginPath();
        for(let j=0;j<131;j++)c.lineTo(185+4.5*j,304+14*i+32*cos(j*.048+.37)+9*sin(j*.24+t*1.2));
        stroke(i%2?'#1067ac':'#80ddff',8);
      }
    } else if(block===2){
      wxIcon(242,297,.86,'SUNRISE',t);wxIcon(747,324,.86,'SUNSET',t);
    } else {
      const x=421,y=303;
      const radius=block===5?106+8*sin(t):68;
      disc(x,y,radius,'#19493fce','#ebcd8b',2.8);
      if(block===3) {
        for(let i=0;i<4;i++){
          const yy=320+15*sin(t*3.2+i);
          seg(375+31*i,yy,375+31*i,yy-37,'#78e7ff',4);
          poly([369+31*i,yy-35,381+31*i,yy-35,375+31*i,yy-47],'#78e7ff');
        }
      }else wxIcon(x,y,.68,block===4?'RAIN':'CLEAR',t);
    }
    townLabels(false,true);
    c.save();shade('#0b173e',1,2,3);
    center(block===5?'RECEIVER':'ALDER ST.',418,368,34,'#ffd967','sans',900,271,'#0e2853',3);
    done();wxBand('RIVER RADAR');
    box(0,502,W,58,'#111d54ed');
    const local=['SHOWER LINE','INLAND TIDE','DAY & NIGHT','RAIN RISING','INDOOR RAIN','CLEAR ZONE'][block];
    type(local,72,534,34,'#ffdb81','tv',700,'left',306);
    for(const [i,col] of ['#00a567','#5bde36','#f1c634','#d74337'].entries())box(526+55*i,521,54,25,col);
    type('LT',471,534,29,MILK,'tv',700);type('HVY',762,534,29,MILK,'tv',700);
  }
  function wxForecast() {
    fill(grad(0,0,0,H,'#0d1945','#1f4a8a','#0a1949'));
    wxBand('OVERNIGHT OUTLOOK');
    for(let i=0;i<3;i++){
      const [where,condition,temp]=forecasts[block][i], x=72+i*279;
      place(x,0);
      box(0,161,257,381,grad(0,161,0,539,'#305d9a','#182b69','#182b69','#132554'));
      border(0,161,257,381,'#7f9fd1',2);
      box(0,161,257,55,'#172256');
      c.save();shade('#0c1248',2,3,4);
      center(where,128,190,32,'#ffdb6a','narrow',700,227);
      wxIcon(126,307,1.15,condition,t);
      center(condition,128,409,31,'#fffbd5','narrow',700,221);
      center(temp,127,486,76,'#ffe37d','sans',900,193);
      done();done();
    }
  }
  function wx() {
    if(shot==='radar')radar();
    else if(shot==='map')wxMap();
    else if(shot==='forecast')wxForecast();
    else {
      if(shot==='mirror'&&!asset(shot))catalogDisplay('mirror',0,0,W,H,u);
      else plate(shot,-.6,.48,.38);
      if(shot!=='host13')rain(t,122,.26,.24,block===3);
      matte(.69,298);
      const q=ease((u+.3)/.7);
      place(-960*(1-q),0);
      box(0,451,909,94,grad(0,451,0,540,'#274985','#101f5c'));
      box(0,445,909,6,'#ffc23a');box(0,549,909,6,'#ed6733');
      box(0,452,223,92,'#112050');
      c.save(); shade('#071333',1,2,3);
      type(calls,70,481,38,'#fff8d2','heavy','italic 900','left',136);
      type('13',93,521,47,'#ffc94b','heavy','italic 900','left',117);
      type(title,245,484,41,'#fff7d6','sans','italic 900','left',609);
      type(detail||(clock(t)+' PM    •    '+forecasts[block][0][2]+'    BELLWETHER'),245,526,27,'#ffdc73','tv',700,'left',609);
      done();done();
    }
    vignette(.29);
  }

  // VOLT 16. The edit lists below are expressed in eight-beat phrases.
  // Every track has its own set, movement vocabulary and matching tempo.
  const cutOrder = [
    [0,1,2,'town',0,3,'keys',2,1,'car',3,0,2,'dance',0,1],
    [0,1,'dance',2,3,1,'keys',0,'key',2,1,3,'rose',0,2,1],
    [0,'rain',1,2,'bridge',3,0,'rose',2,1,'ruth',0,'booth',1,3,2],
    [0,2,1,'receiver',3,1,0,'booth',2,3,'phone',0,2,'car',1,3],
    [0,1,2,'mirror',3,0,'dance',2,'room',3,1,0,'ruth',3,1,2],
    [0,1,'alder',2,3,'rose',0,2,'keys',1,3,0,'ruth',2,1,'town']
  ];
  function voltMark(x,y,k,move=0) {
    place(x,y,k,-.085);
    c.transform(1,0,-.14,1,0,0);
    poly([-212,-67,198,-52,-44,112],null,'#55ebee',10);
    poly([-45,-124,45,-119,6,-38,65,-38,-68,133,-20,21,-90,21],'#ffdf51','#202154',5);
    c.save();shade('#1d102c',5,5,5);
    center('VOLT',0,0,129,'#ff357f','heavy','italic 900',376,'#11183d',15);
    center('VOLT',-5,-5,129,'#f9ebc9','heavy','italic 900',376);
    clearShade();
    center('16',147,81,67,'#00ffdf','brush',400,97,'#18133b',5);
    sparkle(-142+245*move,-49,43,Math.sin(move*PI)**2);
    done();done();
  }
  function voltId() {
    fill(grad(0,0,857,684,'#0e0529','#471751','#1d1648'));
    const q=ease(u/1.14),v=floor(u*16)/16;
    memphis(v*2,true);
    place(487,306,.54+.46*q,(q-1)*.64+.02*sin(u*2));
    voltMark(0,0,1.76,fract(u*.37));done();
    c.save();shade('#131037',2,4,5);
    center('After Dark',510,521,85,'#e3fdff','brush',400,597);
    done();
    vignette(.42);
  }
  function horizon(v,height=367,base='#180e40',lineColor='#d154c7',drift=.15) {
    box(0,height,W,720-height,grad(0,height,0,720,'#442059',base));
    c.beginPath();
    for(let i=-12;i<=12;i++){
      c.moveTo(480+drift*sin(v*.28)*450,height);
      c.lineTo(480+131*i+drift*sin(v*.28)*733,727);
    }
    for(let i=0;i<18;i++){
      const y=height+pow(fract(i/18+v*.056),2.65)*(720-height);
      c.moveTo(0,y);c.lineTo(960,y);
    }
    stroke(lineColor,1.65);
  }
  function sun(x,y,r,a,b,slats=true) {
    disc(x,y,r*1.55,rad(x,y,r*1.55,a+'3b',b+'00'));
    c.save();
    disc(x,y,r,grad(0,y-r,0,y+r,a,b));
    c.clip();
    if(slats)for(let i=0;i<10;i++)box(x-r,y+i*r*.11,r*2,1+i*.82,'#36134b');
    done();
  }
  function skyline(v,level,layer,palette='teal') {
    const win=palette==='gold'?['#f4ce86','#e38d4e','#fff0b2']:['#4297bf','#4be4ee','#e558a4'];
    const ink=palette==='gold'?['#713849','#31233b','#160f27']:['#482866','#201743','#110d2b'];
    const speed=[.003,.007,.013][layer];
    const strip=buffer('skyline'+palette+layer,1344,278,()=>{
      for(let i=0;i<28;i++){
        const x=i*48, h=48+seed(i+layer*91+44)*177;
        const w=28+seed(i+layer*37+24)*34;
        box(x,278-h,w,h,ink[layer]);box(x+3,272-h,w-9,7,ink[layer]);
        if(i%3===0){seg(x+w*.55,236-h,x+w*.55,278-h,ink[layer],2);disc(x+w*.55,237-h,2.3,'#ff7959');}
        for(let j=0;j<floor((w-8)/9);j++)for(let k=0;k<(h-10)/13;k++){
          const bit=seed(879*i+37*j+17*k);
          if(bit>.47)box(x+6+j*9,287-h+k*13,4.6,5,win[floor(bit*17)%3]);
        }
      }
    });
    const x=-1344*fract(v*speed);
    c.drawImage(strip,x,level-278);c.drawImage(strip,x+1344,level-278);
  }
  function ferrySilhouette(x,y,k,b,v) {
    place(x,y+3*sin(v*1.2),k,.018*sin(v*.73));
    const rim='#fd79b1',ink='#180a2b';
    poly([-216,0,176,0,237,-52,-258,-52],ink,rim,4);
    box(-192,-98,350,44,ink);
    box(-133,-131,219,33,ink);box(-90,-154,108,24,ink);
    seg(-34,-151,-34,-194,'#ffb5b7',4);
    disc(-34,-194,4,'#fafdce');
    box(-145,-137,251,6,'#8359d0');box(-209,-104,389,7,'#5eedff');
    for(let i=0;i<14;i++){
      box(-178+i*24,-89,16,22,i%4===floor(b)%4?'#fff1db':'#58cadb');
      if(i<8)box(-114+i*25,-126,17,17,'#ffbc8b');
    }
    for(let i=0;i<43;i++){
      const q=fract(v*.24+.247*i);
      box(-222-q*241,-11+17*seed(i+44)+q*18,7+38*seed(i+82),2,'#df87dc9a');
    }
    done();
  }
  function neonFerry(mode,b,v,kick,turn) {
    const x=487+229*sin(b*.062),y=244+49*cos(b*.049);
    fill(grad(0,0,0,477,'#140e32','#693270','#ea538a'));
    sun(x,y,mode===2?250:164,'#ffdd68','#ff4e88');
    if(mode===3){
      horizon(v,349,'#101941','#3eeeee',.95);
      for(let i=0;i<14;i++){
        const d=fract(i/14+v*.115), r=22+479*pow(d,2.4);
        fade(envelope(d,-.04,1,.105));
        poly([480,358-r,480+r*1.3,358+r*.83,480-r*1.3,358+r*.83],null,i%2?'#ffc274':'#ec6ebe',2+d*3);
        done();
      }
      return;
    }
    const level=mode===1?349:402;
    skyline(v,level-34,0);skyline(v,level-14,1);
    if(mode===1){
      horizon(v,level,'#0e102e','#66c8df',.78);
      for(let i=0;i<16;i++){
        const d=fract(v*.112+i/16);
        for(let j=-1;j<=1;j+=2){
          const k=pow(d,2);
          const x=480+j*(61+704*k)+77*sin(v*.43);
          box(x,350-333*k,12*k,400*k,'#241236');
          box(x,350-334*k,11*k,33*k,'#fc7287');
          if(i%3===1)sparkle(x,348-324*k,24,k*(.65+.3*kick));
        }
      }
      return;
    }
    skyline(v,level,2);
    box(0,level,960,720-level,grad(0,level,0,720,'#3f2662','#171341','#090925'));
    for(let j=0;j<133;j++){
      const h=seed(722+j);
      const xx=fract(seed(j+387)-v*(.055*h+.025))*1040-75;
      const yy=level+6+h*(720-level)+4*sin(2*v+j);
      const light=abs(xx-x)<93+h*144;
      box(xx,yy,(light?51:33)*seed(987+j)+5,1+h*2.6,light?'#ea5492bd':(j%2?'#a449ba9e':'#50cccc7e'));
    }
    if(mode===0)ferrySilhouette(141+694*turn,499,.78+.1*kick*.16,b,v);
    else ferrySilhouette(569-248*turn,576,1.47,b,v);
  }
  function memphis(b,dim=false) {
    for(let j=0;j<32;j++){
      const x=seed(38+j)*983,y=seed(721+j)*740;
      const color=['#ff696b','#ffe884','#4ae6cc','#a869d6','#fcf5dc'][j%5];
      fade(dim?.39:.87);
      place(x,y,.65+seed(685+j)*.68,j*43+.19*b);
      if(j%4===0)disc(0,0,14+7*sin(b*.3+j),null,color,6);
      if(j%4===1)poly([-30,17,0,-32,36,23],null,color,6);
      if(j%4===2)line([-29,4,-19,-12,-9,4,1,-12,11,4,21,-12,31,4],color,6);
      if(j%4===3)for(let i=0;i<3;i++)seg(-31,-12+i*11,21,-12+i*11,color,5);
      done();done();
    }
  }
  function keyShape(x,y,k,a,color,edge) {
    place(x,y,k,a);
    c.lineJoin='round';
    poly([-65,-15,103,-15,103,30,70,30,70,12,53,12,53,27,31,27,31,9,-65,9],color,edge,5);
    disc(-77,-4,51,color,edge,5);
    disc(-91,-4,19,'#27124b',edge,5);
    seg(-36,-6,92,-6,'#fef4be',4);
    done();
  }
  function danceFloor(b) {
    for(let j=0;j<13;j++){
      const y1=296+pow((j+fract(.26*b))/13,2.2)*446;
      const y2=296+pow((j+1+fract(.26*b))/13,2.2)*446;
      for(let i=-7;i<7;i++){
        const w1=(y1-277)*.62,w2=(y2-277)*.62;
        if(abs(i*w1)>840)continue;
        poly([480+i*w1,y1,480+(i+1)*w1,y1,480+(i+1)*w2,y2,480+i*w2,y2],(i+j+floor(.26*b))%2?'#fce9ae':'#211739');
      }
    }
  }
  function spareKey(mode,b,v,kick,turn) {
    fill(['#e5516b','#574784','#148c99','#f4cc72'][mode]);
    memphis(b,mode!==0);
    if(mode===0){
      const ring=sin(.39*b);
      for(let i=6;i>=0;i--)keyShape(442+i*12,338+i*8,2.13,.43*ring-.3-.037*i,i%2?'#f465a0':'#53e1c4','#24173c');
      keyShape(446,338,2.13,.43*ring-.30,'#fcca46','#24173c');
    }else if(mode===1){
      danceFloor(b);
      for(let i=0;i<5;i++){
        const a=i*TAU/5+v*.57;
        keyShape(472+246*cos(a),365+121*sin(a)+kick*21,.76+.3*sin(a),a+.9,'#ffc64b','#261639');
      }
    }else if(mode===2){
      place(480,333,1,v*.42);
      for(let j=0;j<10;j++){
        c.rotate(TAU/10);keyShape(203+19*sin(PI*b),0,.96,0,j%2?'#ffba4c':'#ff5480','#251334');
      }
      done();disc(480,331,103,'#201a3a','#ffd261',9);
      disc(480,299,34,'#fcdd84');poly([462,306,498,306,522,394,439,394],'#fcdd84');
    }else{
      for(let i=0;i<4;i++)for(let j=0;j<3;j++){
        keyShape(122+240*i,128+229*j+34*sin(b*PI/2+j+i),.81,(i+j)%2?-.71+.2*sin(b):.71+.2*sin(b),(i+j)%2?'#db5076':'#14b5a5','#342038');
      }
    }
  }
  function rainRunsUp(mode,b,v,kick,turn) {
    fill(grad(0,0,0,H,'#101231','#3e4771','#8b6389','#251d41'));
    const x=256+344*turn,y=218+25*sin(.074*b);
    sun(x,y,115+84*sin(PI*turn),'#fbe6dd','#aba1ce',false);
    skyline(v,395,1);
    skyline(v,445,2);
    box(0,447,W,274,grad(0,445,0,720,'#111432','#25264f','#151036'));
    for(let i=0;i<92;i++){
      const xx=seed(i+281)*911, yy=473+seed(i+238)*226;
      const f=fract(v*.51+seed(i+173));
      fade(.76*sin(PI*f));
      oval(xx,yy,37*f,7*f,null,i%4?'#b7bbef':'#ffcad8',1.4);done();
    }
    if(mode===1||mode===3){
      const x=mode===1?548:296;
      c.save(); glow('#fe698c',28);
      c.beginPath();c.moveTo(x-128,150);c.lineTo(x+132,150);c.lineTo(x+112,557);c.lineTo(x-104,557);c.closePath();
      stroke('#ef819c',10);clearShade();
      box(x-102,177,206,272,'#2d3445a2');
      for(let i=0;i<6;i++)seg(x-121,195+51*i,x+120,195+51*i,'#271937',8);
      seg(x,155,x,538,'#261a40',12);done();
      if(mode===1){
        const y=288+13*sin(2*v);
        disc(x+8,y,41,'#161027');oval(x+6,y+88,74,65,'#161027');
        box(x-65,y+82,145,140,'#161027');
        seg(x+24,y+10,x+91,y+76,'#161027',38);
      }
    }
    if(mode===2){
      for(let i=0;i<7;i++){
        const a=fract(.113*v+seed(632+i)),x=seed(589+i)*921;
        const y=806-953*a;
        oval(x,y,13,24,'#d2ddff2f','#dfc6f290',2,.06);
        arc(x,y-6,9,-2.94,-1.56,'#ffffffbf',3);
      }
    }
    rain(v,232,.42,.19,true);
  }
  function dialVideo(mode,b,v,kick,turn) {
    const ink='#150f20', paper='#eadcc7',red='#c6413c';
    fill(mode%2?paper:red);
    const x=mode===1?257:mode===2?713:481;
    const y=mode===1?277:367;
    for(let i=0;i<21;i++){
      const a=i*TAU/21+v*.18;
      poly([x,y,x+980*cos(a),y+980*sin(a),x+980*cos(a+.147),y+980*sin(a+.147)],i%2?ink:'#f7e1c333');
    }
    if(mode===3){
      for(let i=0;i<12;i++){
        const x=fract(v*.69+i*.081)*1240-140;
        const y=sin(i*1.56+v)*127+348;
        poly([x-145,y-31,x,y-31,x,y-54,x+77,y,x,y+54,x,y+31,x-145,y+31],i%3?ink:red,paper,5);
      }
      return;
    }
    place(x,y,mode===0?.94+kick*.044:1.41,.32*cos(v)+.67*ease(fract(b/4)));
    disc(0,0,249,ink,paper,14);
    disc(0,0,147,paper,red,8);
    for(let i=0;i<10;i++){
      const a=i*TAU/12+.26;
      disc(194*cos(a),194*sin(a),33,i===floor(b)%10?red:paper);
    }
    poly([134,90,249,29,220,119],red,paper,5);
    c.rotate(-.26);
    center('DIAL',0,-30,78,ink,'block',500,236);
    center('TWICE',0,43,77,red,'block',500,233);
    done();
    if(mode===2){
      for(let j=0;j<12;j++)box(0,97+j*45,126+127*abs(sin(j+b*.4)),10,paper);
    }
  }

  function wireMask(x,y,k,yaw,roll,color,kick=0,drift=0) {
    place(x,y,k,roll);
    const sy=sin(yaw),cy=cos(yaw);
    function point(a,b){
      const jaw=1-.34*sm((b-.36)*1.55);
      const dx=sin(a)*cos(b)*jaw;
      const dy=sin(b);
      const nose=38*Math.exp(-119*dx*dx-13*(dy-.13)**2);
      const eye=-21*Math.exp(-60*(abs(dx)-.38)**2-66*(dy+.14)**2);
      const lip=13*Math.exp(-12*dx*dx-151*(dy-.43-kick*.035)**2);
      const z=142*cos(a)*cos(b)+nose+eye+lip;
      const xx=176*dx, yy=235*dy;
      const q=878/(951+xx*sy-z*cy);
      return [(xx*cy+z*sy)*q+drift,yy*q];
    }
    c.beginPath();
    for(let j=0;j<=23;j++){
      const b=-1.49+2.95*j/23;
      for(let i=0;i<25;i++){
        const [xx,yy]=point(-1.4+i*2.8/24,b);
        if(i===0)c.moveTo(xx,yy);else c.lineTo(xx,yy);
      }
    }
    for(let i=0;i<25;i++){
      const a=-1.4+2.8*i/24;
      for(let j=0;j<=23;j++){
        const [xx,yy]=point(a,-1.49+2.95*j/23);
        if(j===0)c.moveTo(xx,yy);else c.lineTo(xx,yy);
      }
    }
    stroke(color,1.45);
    for(const s of [-1,1]){
      const [px,py]=point(.39*s,-.15);
      oval(px,py,19,6.5+kick*3.2,'#1a1130',color,2);
      disc(px,py,4,color);
    }
    done();
  }
  function borrowedFace(mode,b,v,kick,turn) {
    fill(grad(213,0,740,687,'#0c101c','#331744','#0c101c'));
    const dx=89*sin(b*.12);
    if(mode===1||mode===3){
      for(let i=0;i<15;i++){
        const f=fract(v*.077+i/15),r=48+817*f*f;
        fade(envelope(f,-.04,1,.1));
        border(480-r+dx*(1-f),342-r*.75,2*r,1.5*r,i%2?'#24657e':'#9f5087',3);
        done();
      }
    } else {
      for(let i=0;i<13;i++){
        const h=48+154*(.5+.5*sin(b+1.6*i));
        box(i*73,720-h,51,h,'#543467');
        box(i*73,0,51,h*.69,'#46254e');
      }
    }
    const angle=.83*sin(v*.71), roll=.15*sin(.35*v);
    if(mode===0){
      wireMask(459,354,1.2,angle-.13,roll,'#ef578466',kick);
      wireMask(495,352,1.2,angle,roll,'#83f9de',kick);
    }else if(mode===1){
      for(const s of [-1,1])wireMask(469+211*s,341,.85,-s*(.63+.18*sin(v)),s*roll,'#ec8ad8',kick);
    }else if(mode===2){
      for(let j=0;j<11;j++){
        const q=sin(j*3.4+v*2);
        poly([0,66*j,960,66*j-30,960,66*j-18,0,66*j+21],j%2?'#935091':'#282553');
        box(299+145*q,j*66,257+31*q,28,'#6bc6ca');
      }
      wireMask(476+dx,341,1.5,angle,-roll,'#fffaf0',kick);
    }else wireMask(479+dx,340,.49+1.08*turn,angle,.21*turn,'#f4d6ed',kick);
  }
  function streetLamps(mode,b,v,kick,turn) {
    fill(grad(0,0,0,659,'#241837','#772f57','#fe9661','#fdce77'));
    sun(631-301*turn,269,173,'#ffe39d','#f98c62',false);
    skyline(v,437,0,'gold');
    skyline(v,454,1,'gold');
    box(0,454,960,286,grad(0,454,0,720,'#5e3752','#161323'));
    for(let i=0;i<14;i++){
      const x=i*85-fract(v*.08)*85;
      seg(x,454,x-107,720,'#e893651c',5);
    }
    for(let i=0;i<6;i++){
      const x=i*203-117+28*sin(v*.44);
      const y=386+53*sin(i*1.2);
      box(x,y,203,424,'#271a33');
      poly([x-5,y,x+102,y-79,x+211,y],'#221832');
      box(x+82,y+76,49,123,'#100f22');
      for(let j=0;j<3;j++){
        const xx=x+16+64*j;
        const light=(i===2 && j===1)||(mode===0 && fract(i*.2+j*.11+v*.08)>.65);
        if(light){
          disc(xx+17,y+31,70,rad(xx+17,y+31,70,'#fbb0439f','#ef7f4300'));
          box(xx,y+12,37,44,'#ffdc8d');
        }else box(xx,y+12,37,44,'#4c3347');
        seg(xx+18,y+12,xx+18,y+56,'#271830',4);seg(xx,y+34,xx+36,y+34,'#271830',3);
      }
    }
    if(mode===1||mode===3){
      for(let i=0;i<18;i++){
        const scale=.23+.77*seed(i+986);
        const x=seed(735+i)*984+50*sin(v*.48+i);
        const y=790-960*fract(v*(.024+.049*scale)+seed(i+918));
        place(x,y,scale,.11*sin(v+i));
        disc(0,0,76,rad(0,0,76,'#ffd686b3','#ff964300'));
        poly([-25,-36,-13,33,13,33,25,-36],grad(0,-36,0,31,'#ce4740','#ff9e59','#ffdf81'));
        oval(0,-36,24,5,'#a6403a');oval(0,33,14,3,'#ffd692');done();
      }
    }
    if(mode===2){
      const x=511+50*sin(.77*v);
      place(x,333,1,.09*sin(.66*v));
      seg(0,-366,0,-72,'#1d1022',6);
      box(-31,-112,62,48,'#1d1022');
      for(let i=0;i<5;i++)box(-39,-109+9*i,78,5,'#674545');
      c.beginPath(); c.moveTo(-30,-67); c.bezierCurveTo(-33,-22,-92,-12,-92,59);
      c.bezierCurveTo(-90,188,91,186,91,54);c.bezierCurveTo(90,-11,33,-28,31,-67);
      c.closePath();area('#fcaa5f59');stroke('#fdb479',5);
      seg(-23,-62,-25,53,'#f8cd8d',4);seg(23,-62,25,53,'#f8cd8d',4);
      line([-25,53,-12,38,0,55,12,38,25,53],'#ffffcc',7);
      disc(0,52,138+11*kick,rad(0,52,138,'#fff6cbe8','#ffc96868','#ffd16c00'));
      done();
    }
    motes(v,45,.65,.5);
  }
  function musicPlate(key,v,b,turn,kick) {
    const hue=['#990062','#ed7177','#221456','#9f121c','#1e0b3c','#c5522f'][block];
    if(key==='mirror'&&!asset(key)){
      photo('room',0,0,W,H,1.19+.29*turn,.27,.46);fill('#48075486');
      place(493,354,1.52+.28*kick,.32*sin(v*.93));silverGlass(v);done();
    }else if(!photo(key,0,0,W,H,1.06+.27*turn,.45+.26*sin(v*.45),.52)){
      fill('#1e112d');memphis(b,true);
    }
    c.save(); c.globalCompositeOperation='screen';fade(.22+.07*kick); fill(hue);done();done();
    if(block===2)rain(v,176,.39,.23,true);
    if(block===3){
      c.save();c.globalCompositeOperation='saturation';fill('#888');done();
      fade(.38);fill('#a21a24');done();
    }
    if(block===4){
      for(let j=0;j<7;j++){
        const x=137*j;
        if(j%2===0)continue;
        box(x,0,137,720,'#390f4a69');
      }
    }
    if(block===1||block===0||block===5){
      for(let j=0;j<6;j++)sparkle(seed(319+j)*955,seed(493+j)*713,37,envelope(fract(b*.15+j*.69),.1,.45,.16));
    }
  }

  // The chorus and breakdown points are bar numbers supplied by the composer.
  const refrains=[32,32,30,32,32,32], breakdowns=[96,96,66,112,96,72];
  function voltChorus(b,v,kick,turn) {
    const beats=b-refrains[block]*4;
    const refrain=beats>=0&&beats<32;
    const rest=b-breakdowns[block]*4;
    if(!refrain && !(rest>=0&&rest<16))return false;
    if(refrain) {
      if(block===0) {
        neonFerry(0,b,v,kick,.24+.52*beats/32);
        const x=fract(v*.32)*1350-322;
        c.save();
        for(let i=-1;i<3;i++){
          const xx=576*i-x+400;
          poly([xx-48,720,xx-9,140,xx+22,140,xx+44,720],'#100c23');
          line([xx-40,680,xx+290,178,xx+574,680],'#16102e',15);
          seg(xx+10,146,xx+590,146,'#16102e',12);
          seg(xx+10,134,xx+590,134,'#ff956d',3);
          sparkle(xx+7,123,21,.56+kick*.41);
        }
        done();
      }else if(block===1) {
        fill(grad(0,0,896,667,'#48154b','#834686','#fc6588'));
        memphis(b,true);
        for(let i=0;i<7;i++){
          const q=fract(i/7+beats*.039);
          const k=.23+4.4*q*q;
          const col=['#fdb95f','#fa5186','#10ad9f','#292143'][i%4];
          place(479,317,k,.14*sin(v*.78));
          c.beginPath();c.arc(0,-37,69,2.16,TAU+.98);
          c.lineTo(84,160);c.lineTo(-84,160);c.closePath();stroke(col,9);
          done();
        }
        keyShape(485,341,1.72+.24*kick,b*.28,'#ffcb61','#351529');
      }else if(block===2) {
        rainRunsUp(1,b,v,kick,turn);
        for(let j=0;j<47;j++){
          const q=fract(beats*.033+j*.23);
          const x=seed(j+504)*W+42*sin(v+j);
          const y=726-780*q;
          fade(.8*sin(q*PI));
          poly([x,y-20,x-2,y+7,x+3,y+14,x+5,y+2],j%2?'#d9c5ef':'#a9fff3');done();
        }
      }else if(block===3) {
        dialVideo(3,b,v,kick,turn);
        place(480,331,.89+.08*kick,-.113+.12*cos(v));
        box(-351,-102,702,205,'#181129');
        const words=beats%4<2?'DIAL':'TWICE';
        center(words,0,8,181,words==='DIAL'?'#f3d9b9':'#e44a37','block',500,659);
        done();
      }else if(block===4) {
        fill('#171026');
        for(let j=0;j<3;j++){
          const q=fract(v*.21+j/3);
          const xx=152+327*j,yy=339+36*sin(v+j);
          wireMask(xx,yy,.87,.56*sin(2*PI*q),.11*sin(q*TAU),['#c05a9d','#83e9d7','#ffe1b1'][j],kick);
        }
      }else {
        streetLamps(3,b,v,kick,turn);
        for(let i=0;i<6;i++){
          const x=i*203-117+28*sin(v*.44),y=386+53*sin(i*1.2);
          for(let j=0;j<3;j++){
            const xx=x+16+64*j,alpha=sm(beats*1.15-(i*3+j));
            fade(alpha);lamp(xx+18,y+31,81,.9);
            box(xx,y+12,37,44,'#ffdea1');
            seg(xx+18,y+12,xx+18,y+56,'#311a34',4);seg(xx,y+34,xx+36,y+34,'#311a34',3);done();
          }
        }
      }
      return true;
    }
    const phase=rest/16;
    const cut=['bridge','clock','ruth','receiver','room','alder'][block];
    const tone=['#412e8e','#5b3446','#33284a','#611f25','#321951','#5e3f40'][block];
    fill('#101024');
    fade(.62+.32*sin(phase*PI));photo(cut,0,0,W,H,1.05+.19*phase,.5,.4);done();
    c.save();c.globalCompositeOperation='screen';fade(.51);fill(tone);done();done();
    if(block===2)rain(v,121,.52,.09,true);
    const l=31+24*sin(phase*PI);
    box(0,0,W,l,'#100e21');box(0,H-l,W,l,'#100e21');
    for(let i=0;i<3;i++){
      const q=fract(rest*.093+i/3);
      fade(.64*sin(PI*q));
      const r=86+469*q;
      disc(480,350,r,null,block===5?'#ffce81':'#e7e1ff',3);done();
    }
    return true;
  }
  function music() {
    const musicCue=station.cues?.find(v=>v.shot==='music'&&floor(v.at/300)===block);
    const song=state.track&&state.track.title?state.track:
      (window.Sound237?.track?.(t)||{start:block*300,bpm:[120,112,84,136,124,96][block],artist:musicCue?.detail||detail,title:musicCue?.title||title});
    const b=(t-song.start)*song.bpm/60, phrase=floor(b/8), local=fract(b/8);
    const v=t-song.start,kick=pow(1-fract(b),4),turn=phrase%2?1-local:local;
    if(shot==='music'){
      const cut=cutOrder[block][(phrase+3*floor(phrase/16))%16];
      if(!voltChorus(b,v,kick,turn)){
        if(typeof cut==='string')musicPlate(cut,v,b,turn,kick);
        else [neonFerry,spareKey,rainRunsUp,dialVideo,borrowedFace,streetLamps][block](cut,b,v,kick,turn);
      }
      const alpha=max(envelope(u,-.45,9,.72),envelope(len-u,.25,9,.72));
      if(alpha>.01) {
        fade(alpha);matte(.67,337);
        c.save();shade('#1f0f32',2,3,4);
        type(song.artist,83,431,46,'#fffae1','heavy','italic 900','left',656);
        type('“'+song.title+'”',83,484,43,'#fff4df','sans','italic 700','left',704);
        type('SOUTH BANK RECORDS',85,532,27,'#8fefea','sans',900,'left',569);
        done();done();
      }
      if(fract(b/48)<.31||alpha>.07)voltMark(792,114,.42,fract(v*.33));
    } else {
      plate(shot,.86,.48,.37);
      matte(.61,323);
      voltMark(198,452,.65,fract(u*.24));
      c.save(); shade('#170a30',3,4,5);
      type((v<140?'June Park':song.artist),328,472,61,'#fff6cb','brush',400,'left',559);
      type((v<140?'VOLT AFTER DARK':'“'+song.title+'”'),330,526,32,'#77fff5','sans','italic 900','left',525);
      done();
    }
    vignette(.41);grain(.038);
  }

  // BCA 20. A dedicated cable character generator, slide carousel and
  // municipal bell seal. Notices are printed a line at a time.
  function seal(x,y,k,col='#fff3d2',back='#192c56') {
    place(x,y,k);
    disc(0,0,94,back,col,5);
    disc(0,0,83,null,col,2);disc(0,0,61,null,col,2);
    const words='BELLWETHER CIVIC AUTHORITY';
    for(let i=0;i<words.length;i++){
      const a=(i-words.length/2+.5)*.199;
      place(72*sin(a),-72*cos(a),1,a);
      center(words[i],0,0,17,col,'serif',700,13);done();
    }
    for(let i=-1;i<=1;i++)star(16*i,73-2*i*i,7,7,col,5,-PI/2);
    c.beginPath(); c.moveTo(-36,14);
    c.bezierCurveTo(-15,-8,-30,-33,0,-33);
    c.bezierCurveTo(30,-33,15,-8,36,14);
    c.closePath();area(col);
    disc(0,-35,6,col);disc(0,16,7,col);
    for(let i=0;i<2;i++){
      c.beginPath();
      for(let j=0;j<36;j++)c.lineTo(-34+j*2,31+i*8+3*sin(j*.39));
      stroke(col,3);
    }
    done();
  }
  function civicId(){
    fill('#162850');
    for(let i=0;i<15;i++)box(i*70,0,34,H,i%2?'#18325a':'#14294f');
    box(0,40,W,18,'#bd482f');box(0,60,W,5,'#fff3d8');
    box(0,568,W,5,'#fff3d8');box(0,575,W,19,'#bd482f');
    seal(480,228,1.41);
    center('BELLWETHER',480,420,64,'#fffae7','serif',700,759);
    spaced('CIVIC  AUTHORITY',480,486,39,8,'#fffae7','serif',500,733);
    const beam=fract(u/4.35)*1120-80;
    box(beam-24,40,48,18,'#ffc261');
    box(960-beam-24,575,48,19,'#fcca87');
    vignette(.39);
  }
  function recordsMap() {
    county('news');
    townLabels(false,false,true);
    const f=fract(.69*u), r=16+40*f;
    const x=406, y=303;
    // The boundary survey is on a second, erasable transparency.
    const placeGone=cue.at===615||cue.at===1380;
    const final=cue.at===1725;
    const ink=final?'#8aeba0':placeGone?'#ee796c':'#ffdc7c';
    fade(1-f);disc(x,y,r,null,ink,4);done();
    seg(x-28,y,x+28,y,ink,3);seg(x,y-28,x,y+28,ink,3);
    disc(x,y,8,ink);
    const q=sm((u-3.6)/.44);
    if(q<=0)return;
    fade(q);
    fill('#0a1234ac');
    place(480,256,.22+.78*ease((u-3.6)/.44));
    box(-344,-178,688,334,'#102b53');border(-344,-178,688,334,'#dbeae8',3);
    grid(-336,-171,670,314,21,'#466ba04c',1);
    const walk=fract((u-4)*.19)*19;
    for(let i=0;i<3;i++){
      c.beginPath();for(let j=-320;j<=320;j+=4)c.lineTo(j,-130+i*9+7*sin(j*.017+1.3)+3*sin(.023*j-u*.71));
      stroke('#83d3ed',2);
    }
    const street=placeGone?'RIVER RESERVE':final?'ALDER ST.':cue.at===840?'AWAITING SIGNAL':cue.at===570?'DISTRICT LINE':'SOUTH BANK';
    if(placeGone){
      clip(-300,-85,600,202);
      for(let i=-22;i<=22;i++){
        const xx=i*20+fract(u*.31)*20;
        seg(xx,-85,xx-136,119,'#aa624f66',4);
      }
      done();
    }else{
      for(let i=0;i<18;i++){
        const xx=-294+66*(i%9),yy=i<9?-87:44;
        const lit=walk>i && walk<i+1.2;
        const checked=final && u>4.65+i*.37;
        const col=checked||lit?ink:'#aec9d8';
        border(xx,yy,62,75,col,1.6);
        const rise=seed(i+807)*9;
        box(xx+13,yy+19-rise,36,41,lit||checked?ink:'#5d7999');
        border(xx+13,yy+19-rise,36,41,col,1.7);
        box(xx+30,yy+44-rise,25,14,lit||checked?ink:'#5d7999');
        seg(xx+30,yy+37,xx+30,i<9?-12:44,'#e6e3d3',2.2);
        if(!final && lit)disc(xx+30,yy+35,5,'#172e58');
      }
    }
    box(-299,-11,599,54,'#10264f');border(-299,-11,599,54,ink,2);
    spaced(street,0,20,33,6,ink,'tv',700,561);
    seg(-307,-93,-307,125,ink,4);seg(308,-93,308,125,ink,4);
    done();done();
  }
  function civic() {
    const paper=shot==='advisory',map=shot==='map';
    if(paper){
      fill('#0c2046');
      box(0,0,W,128,'#122c58');
      box(0,125,W,8,'#f5d697');
      box(0,135,W,11,'#c4482e');
      seal(137,82,.57);
      spaced('CIVIL ADVISORY',531,81,44,7,'#fff5ce','tv',700,663);
      for(let j=0;j<4;j++){
        box(87,183+j*108,17,47,j<=floor(fract(t*.18)*4)?'#d5814f':'#365074');
        box(856,183+j*108,17,47,j<=floor(fract(t*.18)*4)?'#d5814f':'#365074');
      }
      center('BELLWETHER  CIVIC  AUTHORITY',480,211,34,'#c7d8ef','tv',700,704);
      seg(152,247,808,247,'#4e709c',2);
      const head=upper(title);
      const body=upper(detail||name);
      clip(103,259,760*sat((u+.15)/.86),83);
      center(head,480,304,52,'#ffdf87','tv',700,703);done();
      clip(103,339,760*sat((u-.52)/1.02),91);
      center(body,480,386,38,'#fffae8','tv',700,693); done();
      seg(152,445,808,445,'#4e709c',2);
      center('CABLE  20      '+clock(t,true,true),480,498,35,'#cfdeef','tv',700,655);
      if(fract(t*1.39)<.59)box(714,479,17,35,'#d3dded');
    } else {
      if(map)recordsMap();
      else{plate(shot,.32,.5,.49);photoRain();}
      fill('#1929552b');
      c.save();shade('#071337',3,2,3);seal(133,103,.59);done();
      box(0,442,W,111,'#0e2149f4');
      box(0,435,W,8,'#efd49b');
      box(0,554,W,8,'#bf563c');
      center(upper(title),480,477,40,'#ffda88','tv',700,788);
      center(upper(detail||'Bellwether Civic Authority'),480,527,32,'#eff5e8','tv',700,787);
    }
    vignette(.35);
  }

  // DOOR 24. Camera titles are recorded in the picture; the receiver's
  // tape transport reveals the separate return marks in the bottom margin.
  function securityView(key,x,y,w,h,v,sub=false) {
    clip(x,y,w,h);
    if(!photo(key,x,y,w,h,1.008,.5,.5))photo('lobby',x,y,w,h);
    if(['alley','street','porch','booth'].includes(key)){
      place(x,y,w/960,0,h/720);
      rain(v,81,.28);done();
    }
    const f=sin(4.22*v+key.length)*.026+sin(v*6.9)*.016;
    fade(.102+f);box(x,y,w,h,'#9de9de');done();
    if(key==='hall'||key==='visitor'||key==='stairwell'){
      const r=fract(v*.32+1.3);
      const x1=x+w*(.13+r*.7), y1=y+h*(.33+.09*r);
      fade(.21*sin(PI*r));disc(x1,y1,.48*w,rad(x1,y1,.48*w,'#e0fbf8','#d2f0f500'));done();
    }
    if(key==='lobby'||key==='porch'||key==='street'||key==='alley'){
      const r=fract(v*.064+key.length*.17);
      const m=envelope(r,.12,.41,.119);
      if(m>.02){
        place(x,y,w/960,0,h/720);fade(.57*m);
        const xx=key==='lobby'?611+(r-.12)*865:1034-(r-.12)*3761;
        const yy=key==='lobby'?321:248;
        disc(xx,yy,141,rad(xx,yy,141,'#ffffefd4','#f6ffde00'));
        for(const shift of [-86,66]){
          const x0=xx+shift;
          poly([x0,yy,x0+44,yy,x0-241,719,x0-527,719],grad(x0,yy,x0-282,719,'#fffffe6b','#ffffef00'));
        }
        done();done();
      }
    }
    if(sub){
      const tagX=x===0?67:x+24,tagY=y===0?75:y+173;
      box(tagX-8,tagY-17,157,34,'#0b1615');
      type(upper(key==='visitor'?'hall':key),tagX,tagY,23,'#e7f7e3','tv',700,'left',145);
      border(x+1,y+1,w-2,h-2,'#0c1718',5);
    }
    done();
  }
  function securityId(){
    fill('#0d1718');
    const feeds=['porch','stairwell','lobby','hall'];
    for(let i=0;i<4;i++)securityView(feeds[i],480*(i%2),360*floor(i/2),480,360,t+i,true);
    fill('#0a171ac2');
    const z=1-ease(u/.44);
    place(-960*z,0);
    box(84,214,792,239,'#0b1718f5');border(84,214,792,239,'#e9ebcb',4);
    spaced('DOOR 24',477,294,97,13,'#faffed','tv',700,667);
    center('N I G H T   W A T C H',480,402,41,'#c8e7c3','tv',700,680);
    done();grain(.078);vignette(.56);
  }
  function security() {
    const a=shot==='hall' && [135,450,600,735,990,1185,1335,1470,1620,1725].includes(cue.at) && !!asset('visitor');
    const visitor=a && u>3.8 && u<len-2.1;
    const key=visitor?'visitor':shot;
    fill('#0e1215');
    const switchTime=visitor?u-3.8:(a&&u>=len-2.1?u-len+2.1:u);
    securityView(key,0,0,W,H,t);
    c.save(); c.globalCompositeOperation='saturation';fill('#888');done();
    fill('#093a431b');
    if(switchTime<.16) {
      const dy=fract(11*switchTime+.07)*701;
      box(0,dy,W,9,'#f5f5d78a');box(0,dy+11,W,17,'#10211ea9');
    }
    const slip=fract(t*.086);
    box(0,slip*879-131,W,112,grad(0,slip*879-131,0,slip*879-19,'#101b1f00','#10202419','#101b1f00'));
    grain(.088,1.37);
    c.save();shade('#0a1010',1,3,3);
    const label=visitor?'WEST HALL / AUX':upper(title||key).replace(/•/g,'/');
    type(label,76,76,32,'#f9fff5','tv',700,'left',520);
    type(clock(t,true,true),883,76,35,'#f9fff5','tv',700,'right',220);
    if(visitor||key==='ruth'){
      type('ACTIVITY',80,126,27,'#fbffeb','tv',700,'left',198);
      if(fract(t*1.3)<.65)disc(234,123,7,'#f7ffe3');
    }
    if(cue.line && u<min(7,len*.63)) {
      type('DESK / AUDIO',76,453,24,'#edf7e3','tv',700,'left',195);
      levelTrace(249,451,112,17,'#f2fff1',t);
    }
    done();
    vignette(.63,'7,17,17');
  }

  // CABLE 33. Photocopies, masking tape and a borrowed overhead projector.
  function cork() {
    c.drawImage(buffer('cork',960,720,()=>{
      fill(grad(0,0,0,720,'#885736','#a56e41','#9a6136','#774120'));
      for(let i=0;i<4100;i++){
        const x=seed(i+381)*967,y=seed(i+591)*720;
        box(x,y,1+5*seed(i+391),1+3*seed(i+195),i%2?'#33150455':'#ffdba841');
      }
      grain(.17);
    }),0,0);
  }
  function masking(x,y,w,a) {
    place(x,y,1,a);
    c.save();shade('#522d164d',1,0,3);
    poly([-w/2,-15,w/2,-16,w/2-4,-10,w/2+2,-4,w/2,5,w/2+2,13,-w/2,15,-w/2+3,7,-w/2-2,-3], '#e8d396df');
    done();
    seg(-w/2+4,-12,w/2-5,-13,'#fff2b07c',2);
    done();
  }
  function pin(x,y,col='#8f221f') {
    seg(x-3,y+6,x-3,y+15,'#462f23',2);
    disc(x+3,y+8,10,'#3a210969');
    disc(x,y,10,rad(x-3,y-3,13,'#ffc4aa',col,'#631b23'));
  }
  function polaroid(key,x,y,k,angle,label) {
    place(x,y,k,angle);
    shade('#3b211aa8',7,4,6);
    box(-131,-101,262,224,'#e6ddbe');
    clearShade();
    // Only the exchange operator moves, after the studio has seen the viewer.
    const paper=!(key==='ruth'&&block>=4);
    if(!photo(key,-117,-88,234,163,1,.5,.5,paper))box(-117,-88,234,163,'#655a41');
    center(label,0,99,24,'#222331','hand',700,226);
    pin(0,-94);done();
  }
  function handCircle(x,y,w,h,col='#b52d21',progress=1) {
    c.save();c.lineCap='round';
    c.beginPath();
    c.ellipse(x,y,w,h,-.05,-1.4,-1.4+sat(progress)*6.88);stroke(col,5);
    if(progress>.95){c.beginPath();c.ellipse(x+6,y-4,w-4,h+5,-.076,.66,5.19);stroke(col,2);}
    done();
  }

  function accessSheet(override) {
    cork();
    place(476+1.5*sin(1.1*t),332+2.2*cos(1.4*t),1,-.043);
    shade('#21110fb3',6,8,9);
    box(-351,-251,700,482,'#f3dfae');clearShade();
    masking(-173,-235,157,-.07);masking(137,-233,150,.09);
    pin(7,-229);
    const pen='#303246',red='#a52c21';
    const mode=override??cue.at;
    if(mode===345||mode===390){
      center('BELLWETHER CABLE',0,-167,47,pen,'serif',900,591);
      seg(-309,-134,304,-134,pen,4);seg(-309,-127,304,-127,pen,1.5);
      const listing=[['20','Civil Advisory'],['24','Night Watch'],['33','The Sutter Method'],['237','Return']];
      for(let j=0;j<4;j++){
        const y=-85+53*j;
        type(listing[j][0],-271,y,33,j===3?red:pen,'mono',700,'left',98);
        type(listing[j][1],-138,y,34,j===3?red:pen,'serif',600,'left',427);
      }
      if(mode===345){
        const q=1-sm((u-3.9)/2.5);
        if(q>.01)masking(-56,75,512*q,.008);
      }else handCircle(-90,79,211,42,red,u/.9);
      center(mode===345?'On the original copy!':'In the event of a vacancy',0,170,33,red,'hand',700,612);
    }else if(mode===630){
      center('ALARM CLOCK TEST',0,-158,42,pen,'hand',700,579);
      for(const s of [-1,1]){
        const x=153*s;
        disc(x,-7,89,null,pen,5);
        for(let i=0;i<12;i++){
          const a=i*PI/6;
          seg(x+sin(a)*74,-7-cos(a)*74,x+sin(a)*84,-7-cos(a)*84,pen,4);
        }
        seg(x,-7,x-59,29,pen,6);seg(x,-7,x-9,-56,pen,7);
        const a=u*PI/30;
        seg(x,-7,x+72*sin(a),-7-72*cos(a),red,2);
        disc(x,-7,5,red);
        center(s<0?'Basement':'Alder',x,114,32,pen,'hand',700,272);
        center(s<0?'STILL WAITING':'YESTERDAY',x,169,28,red,'mono',700,278);
      }
    }else if(mode===1515||mode===1605) {
      center('FROM THE CORNER',0,-161,36,pen,'mono',700,603);
      place(-3,-9,1,-.065);
      border(-291,-83,582,151,red,5);
      border(-281,-73,562,133,red,2);
      center('ALDER  ST',0,-4,108,red,'block',500,528);
      for(let i=0;i<120;i++){
        const a=seed(173+i)*565-268,b=seed(212+i)*159-94;
        seg(a,b,a-55,b+50,'#f4e0baa3',1+2*seed(i+919));
      }
      done();
      handCircle(10,-12,325,129,red,sm((u-.64)/1.64));
      center('Red pencil, last spring.',0,169,33,pen,'hand',700,597);
    }else{
      center('SUTTER’S ROUTING SLIP',0,-165,38,pen,'hand',700,591);
      seg(-296,-128,286,-128,red,3);
      const tasks=['Record 24. Stop. Play.','Read right to left.','Dial 237. Fine tune +4.','Give Ruth the return number.'];
      for(let j=0;j<tasks.length;j++){
        const y=-69+j*74;
        type(tasks[j],-206,y,32,pen,'hand',700,'left',498);
        const a=sm((u-j*1.1)/.68);
        if(a>0)line([-267,y,-253,y+14,-253+31*a,y+14-42*a],red,5);
      }
    }
    done();grain(.126);vignette(.41,'48,16,9');
  }
  function chart() {
    if(ch===33 && [345,390,630,915,1020,1245,1515,1605].includes(cue.at)){
      accessSheet();return;
    }
    cork();
    place(480+1.6*sin(u*1.8),330+1.8*sin(u*1.14),.77,-.053);
    shade('#391d0ee3',6,7,7);box(-492,-367,984,734,'#eae1c8');clearShade();
    c.translate(-480,-360);county('paper');townLabels(true,false,false);
    handCircle(405,300,127,60,'#9a201c',u/.68);
    masking(71,5,167,-.23);masking(837,704,173,-.17);
    done();
    polaroid('tower',220,199,.87,-.16,'Tower');
    polaroid('ruth',728,208,.94,.12,'R. Bell');
    polaroid('exchange',655,460,.82,-.1,'Exchange');
    for(const [x,y] of [[227,125],[730,127],[651,382]]){
      seg(x+2,y+2,426,304,'#47200fcc',5);seg(x,y,426,302,'#a02d23',3);
    }
    pin(426,302);
    place(264,497,1,-.078);shade('#301e17c5',4,4,5);
    box(-174,-60,381,119,'#ffeba3');clearShade();
    center(title,13,-13,30,'#322626','hand',700,345);
    const tag=cue.at===720?'The seam':cue.at===1770?'Your copy':block===5?'One more address':'Who’s outside?';
    center(tag,13,34,28,'#a12d1e','hand',700,319);
    masking(-127,-57,97,.064);done();
    vignette(.53,'32,13,8');
  }
  function spareDial() {
    cork();
    const v=floor(u*16)/16;
    place(467+1.55*sin(1.77*v),319+1.75*sin(1.38*v),1,-.046);
    shade('#331714c5',8,9,11);
    box(-355,-234,710,495,'#f4e6b5');clearShade();
    for(let j=0;j<14;j++)seg(-351,-208+j*34,352,-208+j*34,'#698ba663',1.4);
    seg(-297,-231,-297,257,'#b14e4d77',2);
    masking(-245,-222,162,-.24);masking(218,-227,180,.19);masking(268,248,117,-.32);
    center('THE SPARE CHANNEL',12,-160,45,'#232537','hand',700,567);
    seg(-258,-129,279,-134,'#313158',4);
    for(let j=0;j<3;j++){
      const x=-151+162*j;
      place(x,-9,1,[.035,-.04,.07][j]);
      center('237'[j],0,0,157,'#272035','slab',900,146);
      handCircle(2,-1,72,84,'#b82a1c',(v-.34*j)/.47);
      done();
    }
    center('USE THE NUMBER PAD',14,122,34,'#a92a19','hand',700,602);
    center(detail&& !/keypad/i.test(detail)?detail:'Then check the weather',13,191,31,'#252238','hand',700,599);
    done();
    grain(.096);vignette(.48,'35,22,14');
  }
  function cableId() {
    cork();
    place(467+2.75*sin(u*2.1),315+1.8*sin(u*1.3),.962+.065*sm(u/9.4),-.046+.008*cos(u));
    shade('#2f1815b0',6,9,9);
    box(-353,-191,706,385,'#ece5cd');clearShade();
    const letters='CABLE';
    for(let i=0;i<letters.length;i++){
      place(-243+119*i,-65,1,.104*sin(i*3.7));
      box(-54,-69,111,133,['#bf4d31','#303951','#ccab68','#334745','#8b3736'][i]);
      center(letters[i],0,3,116,'#fff5df',i%2?'slab':'serif',900,103);done();
    }
    center('33',-166,95,124,'#302230','slab',900,205);
    handCircle(-168,88,112,72,'#9e2f1e',u/.81);
    center('Community',109,58,42,'#312330','hand',700,354);
    center('Television',109,122,42,'#312330','hand',700,354);
    masking(-227,-189,147,-.16);masking(291,178,158,-.23);pin(276,-169);
    done();grain(.09);vignette(.61);
  }
  function cable() {
    if(shot==='chart'){chart();return;}
    if(shot==='dial'){spareDial();return;}
    plate(shot,-.64,.49,.41);photoRain();
    const a=envelope(u,-.88,min(len-.27,9.25),.43);
    if(a>.01){
      fade(a);
      matte(.47,306);
      c.save();shade('#130912',1,4,4);
      type(title,80,475,47,'#fff25f','mono',900,'left',777,'#211320',2);
      type(cue.at===0?'WITH ART SUTTER':upper(detail||'ART SUTTER   /   CABLE 33'),81,531,30,'#fff8d6','mono',700,'left',756,'#211320',1.6);
      done();done();
    }
    vignette(.52,'17,13,19');
  }

  // The return circuit. Eighteen jacks, six per bay, with cross-connects
  // that can be followed by eye from left to right.
  function socket(x,y,r,on=false) {
    disc(x,y,r,rad(x-3,y-3,r*1.3,'#f7deb7','#8b653c','#28190e'),'#130f0d',2);
    disc(x,y,r*.67,'#0d0b0a','#fff4c45d',1);
    if(on){
      disc(x,y,r*2.25,rad(x,y,r*2.25,'#ffe195e8','#ffc44662','#fff2a000'));
      disc(x,y,r*.51,'#ffebaa');
    }
  }
  function cableCord(x1,y1,x2,y2,slack,col) {
    c.beginPath();c.moveTo(x1,y1);
    c.bezierCurveTo(x1,y1+slack,x2,y2+slack,x2,y2);
    stroke('#1b100e',17);stroke(col,11);
    c.save();c.translate(0,-2);
    c.beginPath();c.moveTo(x1,y1);
    c.bezierCurveTo(x1,y1+slack,x2,y2+slack,x2,y2);
    stroke('#fff0d140',2);done();
    for(const [x,y] of [[x1,y1],[x2,y2]]) {
      c.save();c.translate(x,y);
      if(y1!==y2&&y===y2)c.scale(1,-1);
      disc(0,0,14,'#22150e','#b3874d',4);
      box(-7,0,14,31,col);
      box(-8,27,16,8,'#c3aa81');
      done();
    }
  }
  function patchBoard(reversal=false,ident=false) {
    const iron=grad(0,43,0,671,'#3c271c','#6a4732','#231713','#171219');
    fill(iron);
    if(asset('exchange')){fade(.37);photo('exchange');done();}
    box(69,99,822,462,'#120e0ae0');
    border(74,103,811,456,'#9e744d',5);
    border(82,110,795,442,'#805833',2);
    for(const x of [95,864])for(const y of [122,538]){
      disc(x,y,6,'#a98854');seg(x-4,y-4,x+4,y+4,'#48271f',1.8);
    }
    if(reversal){
      center('RETURN ORDER',480,166,35,'#f2d79f','mono',700,658);
      const col=['#b75034','#927438','#276e60'];
      for(let i=0;i<3;i++){
        const x=258+222*i;
        socket(x,246,28);socket(x,454,28);
        center('ABC'[i],x-59,246,37,'#ffe3ad','mono',700,95);
        center('CBA'[i],x,510,38,'#fff2c8','mono',700,95);
      }
      for(let i=0;i<3;i++){
        const x=258+222*i;
        cableCord(x,246,960-x,454,73,col[i]);
        const m=fract(u*.41-i*.29);
        if(m>.12 && m<.75)disc(x,246,9,'#fbe69d');
        if(m>.42)disc(960-x,454,9,'#fbed91');
      }
    }else{
      spaced(ident?'BELLWETHER':'ALDER STREET',480,171,32,6,'#e6c78f','mono',700,675);
      const q=floor(t*2.5)%18;
      for(let i=0;i<18;i++){
        const x=173+123*(i%6),y=227+64*floor(i/6);
        const on=fract((i-q)/18+.96)<.78;
        socket(x,y,21,on);
      }
      for(let i=0;i<3;i++){
        const x=173+i*123;
        cableCord(x,355,788-123*i,355,117-18*i,['#954332','#977138','#276852'][i]);
      }
      c.save(); glow('#f0a35454',8);
      center(ident?'RETURN LINE':upper(title||'EIGHTEEN CALLS WAITING'),480,494,38,'#ffe6ad','mono',700,715);done();
    }
    grain(.062);vignette(.64,'15,8,5');
  }
  function privateLine(){
    // Both cameras lose the public station graphics on the private wire.
    // The last invitation is close enough to see Mara look up.
    const mara=shot==='host2',last=state.nextAt===30;
    plate(shot,last?2.3:mara?.91:.66,.5,.37);
    matte(.56,245);vignette(.42,'20,9,10');
    if(cue.at<=13){
      fade(envelope(u,-.15,3.15,.49));
      c.save();shade('#0d0804',3,3,4);
      type(upper(cue.title),85,475,41,'#ffebc8','mono',700,'left',640);
      type(mara?'THE NIGHT DESK':'ALDER EXCHANGE',85,517,29,'#ffd08a','mono',700,'left',650);
      done();done();
    }
  }
  function returnLine(){
    if(shot==='patch'||shot==='reverse'){patchBoard(shot==='reverse');return;}
    plate(shot,shot==='host237'?1.1:-1.1,.5,.38);
    photoRain();
    matte(.65,311);
    if(shot==='host237') {
      const a=envelope(u,-.56,6.9,.68);
      fade(a);c.save();shade('#130d0a',3,3,4);
      type('RUTH BELL',85,466,42,'#ffebc8','mono',700,'left',520);
      type('RETURN OPERATOR',85,514,31,'#ffd08a','mono',700,'left',642);
      done();done();
    } else {
      c.save();shade('#130b08',3,3,4);
      type(upper(title),83,503,37,'#ffeab8','mono',700,'left',779);done();
    }
    vignette(.57,'17,9,7');
  }

  // Spot reel. Each sponsor owns a separate optical matte and a cutaway.
  // A short subtitle substitution survives in the tail of every splice.
  const spotFilm = {
    phone:['receiver','ruth','exchange','alder','booth','van'],
    key:['porch','room','hall','stairwell','house','alder'],
    coffee:['table','rain','town','room','lobby','clock'],
    tape:['room','clock','marquee','table','alder','town'],
    sign:['marquee','tower','street','alder','town','bridge'],
    reef:['dam','crayfish','woods','frog','dam','rain']
  };
  function owl(x,y,k,time) {
    place(x,y,k);
    disc(0,0,96,'#ffdf8f','#f5bb62',7);
    poly([-65,-69,-24,-42,22,-42,63,-69,55,8,0,75,-55,12],'#643123');
    oval(0,5,62,62,'#743b25');
    for(const s of [-1,1]){
      disc(27*s,-11,28,'#ffcf6a');
      const a=fract(.34*time+.65)>.93?3:18;
      oval(27*s,-10,18,a,'#271c29');
      if(a>3)disc(27*s+5,-15,6,'#fff1c6');
    }
    poly([-11,8,10,8,0,26],'#ffd573');
    for(let i=0;i<3;i++)arc(i*21-21,33-4*abs(i-1),8,.31,2.83,'#e8a34f',3);
    done();
  }
  function steam(x,y,v) {
    for(let i=0;i<4;i++){
      c.beginPath();
      for(let j=0;j<25;j++){
        const q=j/24;
        c.lineTo(x-54+36*i+q*21*sin(q*10+v*1.4+2*i),y-j*7);
      }
      stroke(grad(0,y,0,y-176,'#fff2d638','#fff4e70a','#fff4e700'),7);
    }
  }
  function caustics(v) {
    for(let i=0;i<8;i++){
      const x=seed(182+i)*1240-106+64*sin(v*.33+i);
      c.beginPath();c.moveTo(x,0);c.lineTo(x+19,0);c.lineTo(x-118,575);c.lineTo(x-303,580);
      area(grad(0,0,0,595,'#c4f8ef28','#9cfdf700'));
    }
    for(let i=0;i<47;i++){
      const r=2+seed(787+i)*9;
      const y=801-fract(v*.019*r+seed(i+274))*863;
      const x=seed(345+i)*927+18*sin(y*.017+42*i);
      disc(x,y,r,'#b7f3ff15','#a9edf866',1.3);
      arc(x,y,r*.71,-2.9,-1.2,'#fffef299',1.5);
    }
  }
  function reefBranch(x,y,k,angle,level,ink,seed0){
    place(x,y,k,angle);
    c.lineCap='round';
    c.beginPath();c.moveTo(0,5);c.quadraticCurveTo(6,-39,-5,-84);stroke(ink,level*3+3);
    if(level>0){
      reefBranch(2,-49,.71,.29+.61*seed(811+seed0),level-1,ink,seed0+19);
      reefBranch(-5,-81,.74,-.26-.58*seed(463+seed0),level-1,ink,seed0+44);
    }else{
      disc(-4,-84,6,'#ffdda7');disc(-1,-51,5,ink);
    }
    done();
  }
  function reefPaint(v) {
    c.drawImage(buffer('coral',960,720,()=>{
      fill(grad(0,0,0,720,'#368493','#195378','#0c2f58','#16344f'));
      for(let i=0;i<23;i++){
        const x=seed(i+778)*1179-84,y=426+seed(i+213)*171;
        oval(x,y,124,78,rad(x-36,y-64,162,'#336577','#121f4a'));
      }
      for(let j=0;j<11;j++){
        const x=19+j*89;
        reefBranch(x,538,.54+.65*seed(289+j),-.46+.9*seed(769+j),4,j%2?'#783b71':'#697fc0',99+j);
      }
      for(const side of [-1,1]){
        for(let j=0;j<5;j++){
          const x=480+side*(293+j*62);
          reefBranch(x,583,1.11+.59*seed(j+11),side*(-.13+.17*j),4,j%2?'#ad5591':'#de795d',91+j);
        }
      }
      oval(452,738,721,248,grad(0,487,0,742,'#7faeaa','#c5b77f','#777a7a'));
      for(let i=0;i<950;i++){
        const x=seed(151+i)*972,y=488+seed(947+i)*243;
        if(y>492+38*abs((x-485)/495))disc(x,y,2*seed(729+i),i%2?'#fff4c76d':'#21435e68');
      }
      grain(.09);
    }),0,0);
    for(let j=0;j<14;j++){
      const side=j%2?1:-1;
      const x=480+side*(333+18*j);
      const height=165+seed(j+341)*192;
      const f=sin(v*.73+j)*18;
      c.beginPath();c.moveTo(x,701);
      c.bezierCurveTo(x-20,617,x+31+f,578,x+f-11,712-height);
      c.bezierCurveTo(x-f,619,x-63,628,x-31,715);
      area(grad(x,681,x+f,714-height,'#204652','#4b8d73','#89b581'));
    }
  }
  function clawMascot(v) {
    const q=sm(v/2.72);
    place(426+119*q,350+4*sin(v*13),1.02,.021*sin(v*6.4));
    oval(-6,128,199,31,'#15365472');
    for(const s of [-1,1]){
      for(let j=0;j<3;j++){
        const x=s*(77+j*21),bend=14*sin(v*10+j*1.8+s);
        const y=22+j*17;
        const xx=x+s*(61-j*15)+bend;
        const leg=[x,y,xx,y+12,xx+s*21,112+abs(bend)];
        c.lineCap='round';line(leg,'#8b302f',22-j*2);line(leg,'#eb653d',16-j*2);
        disc(xx,y+12,7,'#ffad5d');
      }
      const waving=s>0;
      const flex=waving?-.32+.21*sin(v*6.2):.16;
      place(s*95,-3,s,flex,1);
      line([0,0,57,3,95,-56],'#9e3430',30);
      line([0,0,57,3,95,-56],'#f27342',20);
      place(104,-63,1,waving?.3*sin(8*v):-.22);
      c.beginPath();c.moveTo(-14,18);c.bezierCurveTo(-75,-1,-67,-69,-42,-89);
      c.quadraticCurveTo(-32,-59,-9,-46);c.lineTo(9,-55);
      c.bezierCurveTo(21,-63,19,-92,10,-112);
      c.bezierCurveTo(81,-90,74,6,21,18);c.closePath();
      area(grad(-35,-78,37,20,'#ffaf53','#f05a37','#b3372e'));stroke('#923228',5);
      arc(4,-51,50,-.87,.17,'#ffd38a',6);done();done();
    }
    oval(0,15,146,84,grad(0,-83,0,95,'#ffa969','#ed5531','#ad352d'),'#8c312c',5);
    oval(0,39,107,47,'#ffb364');
    for(const s of [-1,1]){
      const x=53*s,y=-33+6*sin(v*2.8+s);
      seg(42*s,-14,x,y,'#da4c33',25);
      oval(x,y,34,41,'#fff8db','#9e3627',4);
      oval(x+6+3*sin(v*4),y,14,22,'#1d3151');
      disc(x+9,y-7,6,'#f5fffe');
      oval(93*s,18,16,9,'#ff9269');
    }
    arc(0,17,41,.31,2.83,'#882f2c',7);
    place(-37,-83,1,-.19);
    c.beginPath();c.moveTo(-80,2);c.bezierCurveTo(-72,-99,60,-100,73,0);
    area('#13588a');stroke('#183554',6);
    oval(39,0,99,12,'#183555','#f9bd59',4);
    center('CLAW',-2,-32,27,'#ffe5a0','heavy',900,103);done();
    done();
  }
  function postalCollectible(v){
    const key=detail==='Check under the lid'?'alder':detail==='For the night porter'?'lobby':'town';
    const tag=key==='alder'?'Alder Street':key==='lobby'?'From the lobby':'Bellwether, Pa.';
    fill('#623322');if(!photo('coffee'))fill('#73312a');
    fill('#4820159a');
    place(478,310,1+.026*v,-.049+.017*v);
    shade('#211110b9',14,12,13);box(-335,-222,670,445,'#efe3bb');clearShade();
    border(-326,-211,652,422,'#ae7951',3);
    photo(key,-307,-196,613,320,1.04+.035*v,.46,.36);
    center(tag,-30,168,47,'#772f19','brush',400,464);
    owl(256,123,.76,v);
    done();grain(.093);
  }
  function signBook(v) {
    const last=detail==='Last address';
    if(!photo('sign'))fill('#371919');
    fill('#250e0c96');
    if(last){
      place(480,310,.95+.036*v,-.034);
      shade('#150605be',8,7,11);
      box(-373,-244,746,483,'#802d1a');clearShade();
      box(-355,-230,714,456,'#fae8c3');
      center('BAUDER SIGNS',0,-175,52,'#85352b','serif',700,591);
      seg(-307,-121,302,-121,'#863f2e',2.5);
      for(let j=0;j<6;j++){
        const y=-79+51*j;
        seg(-307,y+17,307,y+17,'#9468478f',1.2);
        for(let i=0;i<3;i++){
          fade(sm(v*5-i*.26-j*.94));
          type(families[j][i],-293+204*i,y,29,'#43343b','hand',700,'left',169);done();
        }
      }
      done();grain(.077);
    }else{
      for(const s of [-1,1]){
        const y=316+s*105;
        place(478+13*s,y,1,-.06*s);
        shade('#271116a9',7,9,11);
        box(-303,-75,606,150,grad(0,-75,0,75,'#1e6350','#254536'));clearShade();
        border(-294,-66,588,131,'#efddaa',5);
        for(const x of [-268,267])disc(x,0,6,'#9f8a6b','#494336',1.8);
        center('ALDER ST',0,4,83,'#fff7cc','narrow',900,479);
        const q=fract(v*.49+.3*s);
        sparkle(561*q-282,-62,24,envelope(q,.02,.87,.3));done();
      }
    }
  }
  function relaySlate(v) {
    const key=detail==='Keep Saturday night'?'marquee':detail==='Civic archive tapes only'?'alder':'porch';
    if(!photo(key,0,0,W,H,1.08))fill('#0d1b3f');
    photoRain(key);fill('#13173983');grain(.09);
    c.save();shade('#000c2dce',2,3,4);
    type(key==='porch'?'CAM  24':'RELAY',81,78,41,'#faffed','tv',700);
    const mode=min(2,floor(v/.83));
    if(mode===0)disc(645,78,18,'#ff563c');
    if(mode===1)box(627,60,36,36,'#fffbd6');
    if(mode===2)poly([629,56,629,101,665,78],'#b3ff94');
    type(['REC','STOP','PLAY'][mode],701,78,44,'#faffed','tv',700);done();
    for(const s of [-1,1]){
      const x=s<0?102:858;
      line([x,381,x,501,x-133*s,501],'#fffcc7',4);
    }
    if(mode===2)box(240,499,480,6,'#ffe877');
  }
  function keyTest(v) {
    fill(grad(0,0,0,H,'#180d33','#411d43','#161534'));
    for(let i=0;i<7;i++)oval(467,336,240+i*87,100+i*27,null,'#b8745c63',2.2);
    const back=detail==='Last cut first'||detail==='The other side';
    place(492,300,1,-.112+.044*sin(v));
    c.save();shade('#10061985',9,11,17);
    keyShape(0,0,2.56,0,gild(-123,239),'#6c321d');
    done();
    if(detail==='Cut while you wait'){
      star(-151,24,24,24,'#73301d',5,-1.7);
      sparkle(-151,24,52,envelope(v,.36,1.8,.61));
    }else{
      for(let j=0;j<3;j++){
        const x=back?224-68*j:95+68*j;
        sparkle(x,j===1?29:73,41,envelope(v,.14+.6*j,.98+.6*j,.4));
      }
    }
    done();
    if(back){
      const x=736-372*sm(v/2.42);
      seg(739,478,x,478,'#ffe7a1',8);
      poly([x-31,478,x+6,455,x+6,501],'#ffe7a1');
    }
    vignette(.47);
  }
  function spotTitle(key,a){
    if(a<.005)return;
    fade(a);
    c.save();shade('#0e0d24b5',6,4,5);
    if(key==='coffee'){
      owl(176,412,.79,u);
      type('Night Owl',275,405,105,'#fff0c9','brush',400,'left',553,'#53211e',3);
      spaced('COFFEE',516,471,34,16,'#ffe1a4','serif',700,457);
    } else if(key==='phone'){
      place(462,403,1);
      for(let i=0;i<3;i++){
        arc(-284,3,35+13*i,-.95,.96,'#ffb56b',7);
        arc(-284,3,35+13*i,PI-.95,PI+.96,'#ffb56b',7);
      }
      disc(-284,3,14,'#ffdf94');
      type('Bellwether',-192,-12,72,'#fff9eb','deco',700,'left',548);
      spaced('TELEPHONE',34,55,35,10,'#ffde8c','deco',700,528);
      done();
    } else if(key==='key'){
      keyShape(163,425,.62,-.89,gild(-35,70),'#593a19');
      type('Holloway Keys',278,432,69,gild(398,71),'book',700,'left',589,'#572b15',3);
      seg(279,477,839,477,'#efc979',4);
    } else if(key==='tape'){
      for(let i=0;i<5;i++) {
        const y=366+i*24;
        poly([-10,y,200-12*i,y,187-12*i,y+20,-10,y+20],['#ee694c','#ffb140','#efdb62','#6ecca5','#5087c9'][i]);
      }
      type('RELAY',210,426,107,'#fffbe8','heavy','italic 900','left',423);
      c.save();border(657,381,178,83,'#fff7e6',6);
      center('VHS',747,428,69,'#fffbea','sans','italic 900',164);
      done();
    } else if(key==='sign'){
      glow('#fe6a54',16);
      center('Bauder Signs',480,419,99,'#ffe6d8','brush',400,733,'#cb3b3e',4);
      clearShade();glow('#47c8ed',9);
      seg(161,479,791,479,'#7ee9ff',4);
    } else {
      center('The Hidden Reef',484,417,81,'#ffebac','serif','italic 700',780,'#143543',4);
      for(let i=0;i<3;i++){
        c.beginPath();for(let j=0;j<=90;j++)c.lineTo(174+6.8*j,470+i*7+4*sin(.27*j-u*1.86));
        stroke(i===0?'#e5fffd':'#63e8e9',3);
      }
    }
    done();done();
  }
  function ad() {
    const key=shot;
    const alternate={
      'Reflections':'alder','Living display':'porch','Watch the water line':'dam','Lobby display':'lobby',
      'Alder Street':'alder','For the night porter':'lobby','The second ring':'porch',
      'One last connection':'exchange','After-hours assistance':'ruth','Collect call':'receiver',
      'Last address':'alder','A duplicate':'ruth','Your number stays with you':'alder',
      'Home movies':'porch','Keep one outside':'alder','Ask for Claw':'crayfish'
    }[detail]||(spotFilm[key]||spotFilm.phone)[block];
    const insert=u<4.3 || (u>=9.1&&u<11.82);
    const local=u<4.3?u/4.3:u<9.1?(u-4.3)/4.8:u<11.82?(u-9.1)/2.72:(u-11.82)/8.18;
    const mid=insert&&u>5, v=max(0,u-9.1);
    const subject=mid?({
      'After-hours assistance':'exchange','One last connection':'ruth','Collect call':'exchange',
      'Your number stays with you':'phone','When the line goes quiet':'receiver','Say it in person':'porch',
      'A service announcement':'tower','The second ring':'receiver','After hours':'lobby'
    }[detail]||key):insert?alternate:key;
    if(mid&&key==='coffee')postalCollectible(v);
    else if(mid&&key==='tape')relaySlate(v);
    else if(mid&&key==='key')keyTest(v);
    else if(mid&&key==='sign'&&['Alder Street','Last address','Street maintenance'].includes(detail))signBook(v);
    else{
      const reverse=mid&&detail==='Window lettering';
      if(reverse)place(960,0,-1,0,1);
      if(key==='reef'&&(!asset('reef')&&(!insert||mid||detail==='Ask for Claw')))reefPaint(u);
      else if(!photo(subject,0,0,W,H,1.018+.14*sm(u<5?local:1-local),.36+.18*local,.44))plate(key);
      if(reverse)done();
      if(insert)photoRain(subject);
      if(mid&&key==='reef'){
        if(detail==='Ask for Claw')clawMascot(v);
        if(detail==='Living display')porcelain(437,397,1.28,v,true);
        if(detail==='Reflections'||detail==='Lobby display'){
          fade(.43*sm(v/.82));photo(detail==='Reflections'?'alder':'lobby');done();
        }
        if(detail==='Leave one light on')lamp(461,271,193,.43*sm(v/.59));
        if(detail==='Watch the water line'||detail==='River level'){
          const y=316-157*sm(v/2.3);
          for(let j=0;j<6;j++)seg(81,163+32*j,153,163+32*j,'#fff4bf',4);
          box(0,y,960,719-y,'#8bffe535');seg(0,y,960,y,'#dbfff59c',4);
        }
      }
      if(key==='reef')caustics(u);
      if(mid&&key==='sign'&&detail==='Four lights missing'){
        for(let j=0;j<4;j++){
          const x=376+118*j,y=168-27*j;
          lamp(x,y,61,sm((v-.33*j)/.21));
        }
      }
      if(mid&&key==='sign'&&detail==='Night service'){
        const q=envelope(v,.19,2.37,.79);
        fill('rgba(12,10,19,'+(.79*q)+')');
      }
    }
    if(!insert){
      if(key==='coffee')steam(436,227,u);
      if(key==='key')sparkle(531,258,46,envelope(fract(u*.41),.03,.51,.23));
      if(key==='phone'){
        for(let i=0;i<3;i++){
          const r=fract(.77*u+i/3);
          fade(.41*(1-r));arc(460,265,175+164*r,-.72,.71,'#ffdb9c',5);arc(460,265,175+164*r,PI-.72,PI+.71,'#ffdb9c',5);done();
        }
      }
      if(key==='tape')diagonalSwipe(fract(u*.24)*1.43,'#f8eff72e',77);
      if(key==='sign')for(let j=0;j<4;j++)sparkle(378+127*j,177-27*j,35,envelope(fract(u*.39+.26*j),.01,.49,.22),'#ffddba');
    }
    if(ch===20){
      c.save();shade();seal(129,103,.59);
      type('CIVIC NOTICE',204,104,34,'#ffedbc','tv',700,'left',492);done();
    }
    if(ch===24) {
      c.save();c.globalCompositeOperation='saturation'; fill('#999');done();
      c.save();shade('#030d11',2,2,3);
      type('DESK / SPONSOR',80,81,27,'#e9ffd9','tv',700);done();
    }
    if(ch===237){ fill('#62341229');grain(.1); }
    matte(mid?.28:.91,473);
    const a=max(envelope(u,4.38,8.92,.46),envelope(u,11.91,len+.5,.5));
    if(u<4.25) {
      fade(envelope(u,-.57,4.18,.54));
      c.save();shade();
      center(detail,480,487,54,'#fff4ce','serif','italic 700',787);done();done();
    }
    spotTitle(key,a);
    const tail=len-u;
    const hidden=cue.flash && tail<=3.52 && tail>1.83;
    if(a>.07){
      fade(a);
      c.save(); shade('#080817',2,2,3);
      if(hidden) {
        box(0,499,W,63,'#100b20ad');
        center(cue.flash,480,533,39,'#ffe971','tv',700,788);
      } else center(detail,480,534,37,'#fff8eb','sans','italic 700',756);
      done();done();
    }
    vignette(.47);
  }
  function finalExchange(mode,v){
    const q=sm((v-.19)/max(1,len-cutAt-.65));
    const zoom=1.02+.23*(mode==='home'?1-pow(q,.7):q);
    // The traveling lamps are registered to the switchboard survey photograph.
    if(!photo('exchange',0,0,W,H,zoom,.31,.21,true))plate('tower');
    const lit=mode==='home'?q:1-q;
    const right=lerp(-101,1064,lit);
    const bulbs=[[16,26],[18,71],[111,57],[166,73],[181,80],[213,90],[236,94],
      [285,112],[316,121],[375,136],[403,145],[435,155],[472,173],[540,188],
      [581,201],[629,218],[706,240],[766,264]];
    const dark=grad(right-168,0,right+205,64,'#18090000','#130d1085','#0d0b13d3');
    fill(dark);
    place(.31*(1-zoom)*W,.21*(1-zoom)*H,zoom);
    for(const [i,[x,y]]of bulbs.entries()){
      const gain=sm((right-x+60)/137);
      lamp(x,y,63-i*1.63,(.59+.1*sin(v*2.61+i))*gain);
      if(abs(x-right)<63)sparkle(x,y,22,1-abs(x-right)/63);
    }
    done();
    if(mode==='silence')fill('#1b243421');
  }
  function ending() {
    const mode=state.ending;
    const v=u-cutAt;
    const lead=/^host/.test(shot);
    if(lead&&v>=0){
      offCamera=true;p=sat(v/max(.1,len-cutAt));
      if(shot==='host237'){
        if(mode==='loop')studioClock(1800*(1-sm(v/max(2.3,len-cutAt-.48))));
        else finalExchange(mode,v);
      }else{
        const key=mode==='home'?'room':mode==='loop'?'alder':'receiver';
        plate(key,-1.35,.42,.46);photoRain(key);
        if(mode==='loop')lamp(213,361,168,.43*envelope(fract(v*.58),.01,.5,.13));
      }
    }else if(shot==='clock'&&!asset('clock'))studioClock(0);
    else{
      plate(shot,mode==='home'?-.87:1.28,.5,.39);
      photoRain();
    }
    if(mode==='silence') {
      c.save(); c.globalCompositeOperation='saturation';fade(.46);fill('#888');done();done();
    }
    if(mode==='home')fill('#ffad3f0a');
    const titleLevel=1-sm((u-3.5)/.64);
    matte(.26+.56*titleLevel,322);vignette(.48);
    c.save();c.globalAlpha*=titleLevel;shade('#100c10',3,3,4);
    spaced(upper(title),480,510,35,4,mode==='silence'?'#d9e6eb':'#fff0ca','mono',700,797);
    done();
  }

  const idViews = {2:newsId,4:wildId,6:orbitId,7:daybuyId,9:pencilId,11:veilId,13:wxId,16:voltId,20:civicId,24:securityId,33:cableId,237:()=>patchBoard(false,true)};
  const showViews = {2:news,4:wild,6:orbit,7:shop,9:kids,11:veil,13:wx,16:music,20:civic,24:security,33:cable,237:returnLine};
  // Outgoing pictures keyed to the script, not to the time a set was tuned.
  // A presenter reads the lead on camera and continues over a cutaway.
  // The exceptions are the deliberate cross-patches on Two and Eleven.
  const coverage={
    2:{
      0:'alder',60:'exchange',105:'tower',150:'map',210:'map',255:'porch',285:'ruth',
      300:'street',345:'receiver',390:'porch',465:'tape',510:'tower',555:'alder',585:'phone',
      600:'exchange',660:'table',720:'receiver',750:'rain',810:'bridge',870:'rain',
      900:'phone',930:'button',960:'phone',990:'tape',1020:'attic',1110:'hall',1140:'dial',1170:'alder',
      1200:'room',1230:'audience',1260:'town',1290:'tape',1335:'rain',1365:'receiver',
      1410:'key',1455:'street',1485:'studioClock',1500:'town',1560:'tape',1605:'alder',
      1635:'register',1710:'exchange',1770:'audience',1785:'town'
    },
    4:{
      15:'woods',90:'fieldMoth',210:'porch',285:'dam',
      330:'alder',420:'table',495:'fieldHeron',585:'porch',
      615:'nest',675:'key',735:'fieldCrayfish',795:'fieldCrayfish',885:'fieldStarling',
      930:'town',975:'bridge',1035:'fieldStarling',1095:'tower',1185:'woods',
      1215:'rain',1275:'phone',1350:'fieldFrog',1410:'survey',1485:'porch',
      1530:'alder',1575:'mothWindow',1665:'porch',1755:'alder'
    },
    6:{
      15:'cockpit',60:'lunch',120:'berths',195:'ship',240:'cryo',
      315:'cockpit',360:'earth',420:'ship',465:'ferry',510:'cockpit',
      615:'coast',720:'ship',795:'cockpit',825:'earth',
      915:'ship',990:'cockpit',1050:'earth',1095:'receiver',
      1215:'port',1290:'fare',1320:'reflection',1395:'recorder',1440:'port',
      1515:'ship',1560:'fare',1620:'cockpit',1710:'earth'
    },
    7:{
      0:'demo',45:'demo',75:'swatches',150:'initials',195:'bridge',240:'invoice',270:'tomorrow',
      300:'demo',330:'invoice',360:'demo',435:'studioClock',465:'invoice',510:'alder',540:'invoice',570:'porch',
      615:'demo',660:'porch',720:'visitor',765:'demo',810:'hall',855:'ruth',885:'alder',
      915:'demo',960:'alder',1020:'hall',1050:'demo',1080:'lantern',1140:'exchange',1185:'demo',
      1215:'invoice',1245:'demo',1275:'room',1335:'demo',1365:'invoice',1410:'receiver',1440:'invoice',1470:'alder',
      1515:'demo',1560:'invoice',1620:'house',1650:'invoice',1695:'dial',1755:'table',1785:'alder'
    },
    9:{
      0:'shoes',60:'chalk',105:'mail',180:'postcard',255:'reverse',285:'shoes',
      315:'shoes',360:'route',405:'chalk',480:'tape',525:'mail',570:'route',
      600:'twins',645:'twins',705:'mail',735:'twins',795:'twins',855:'alder',
      900:'postcard',960:'address',1020:'address',1080:'tape',1125:'hands',1170:'address',
      1215:'chair',1260:'chair',1290:'twins',1335:'lobby',1410:'chair',1440:'hands',1485:'hands',
      1500:'hands',1545:'hands',1575:'hands',1635:'reverse',1710:'address',1755:'farewell',1785:'farewell'
    },
    11:{
      15:'alder',75:'attic',150:'letter',195:'phone',270:'table',
      315:'table',360:'hall',405:'alder',450:'hall',495:'receiver',555:'attic',
      615:'deck',660:'tape',705:'deck',750:'deck',795:'table',870:'phone',
      900:'exchange',930:'button',960:'phone',990:'tape',1020:'phone',1065:'table',1140:'porch',1185:'table',
      1200:'hall',1245:'room',1305:'tape',1365:'attic',1395:'porch',1470:'table',
      1530:'sleeve',1560:'sleeve',1605:'register',1665:'attic',1740:'table',1770:'coffee'
    },
    13:{
      0:'tower',45:'fine',135:'radar',195:'phone',255:'gauge',285:'dam',
      315:'marquee',390:'map',480:'ruth',525:'gauge',585:'map',
      615:'map',690:'rain',780:'exchange',825:'gauge',885:'bridge',
      915:'tower',990:'forecast',1080:'umbrella',1140:'table',1185:'forecast',
      1200:'table',1290:'rain',1365:'fine',1425:'forecast',1470:'marquee',
      1515:'table',1590:'lobby',1680:'receiver',1740:'forecast',1785:'bridge'
    },
    16:{
      0:'opening',260:'closing',300:'opening',560:'closing',600:'opening',860:'closing',
      900:'opening',1160:'closing',1200:'opening',1460:'closing',1500:'opening',1760:'closing'
    },
    33:{
      0:'chart',45:'directory',90:'ruth',135:'chart',195:'porch',240:'dam',285:'town',
      300:'tower',330:'adjustment',360:'directory',405:'hall',435:'receiver',495:'tape',540:'chart',585:'clock',
      600:'alder',645:'clock',705:'alarm',750:'porch',795:'tape',855:'clock',885:'exchange',
      900:'ruth',945:'adjustment',1005:'routing',1035:'exchange',1095:'chart',1140:'alder',1170:'table',
      1200:'table',1230:'receiver',1290:'ruth',1335:'dam',1395:'phone',1440:'alder',1470:'corner',
      1530:'routing',1695:'street',1725:'alder',1755:'porch',1785:'dial'
    },
    237:{
      0:'exchange',60:'reverse',120:'alder',165:'street',225:'tape',285:'clock',
      315:'reverse',375:'porch',435:'exchange',480:'reverse',540:'receiver',
      645:'lobby',690:'alder',750:'exchange',840:'alder',870:'tape',
      900:'exchange',975:'table',1035:'tape',1080:'table',1170:'phone',
      1200:'room',1230:'reverse',1350:'receiver',1365:'alder',1380:'table',1425:'phone',1455:'town',
      1500:'reverse',1560:'phone',1635:'exchange',1680:'patch',1770:'exchange'
    }
  };
  const reactiveCuts={printer:'ticket',cameras:'visitor',lobby:'lobby',porch:'porch',stairs:'stairwell',outside:'street',atHome:'room',playback:'tape',weather:'tower',tape:'tape',back:'audience',repeat:'alder',hold:'patch'};
  let offCamera=false,cutAt=4.5;
  function editPoint(s){
    const supplied=Number(s.cutAt);
    if(Number.isFinite(supplied)&&supplied>0)return supplied;
    if(!cue.line&&s.motion===false)return 2.45;
    return 4.5;
  }
  function lastTrain(v){
    const leaving=cue.at===1785;
    const q=leaving?sm((v-.35)/8.1):0;
    const x=330-1019*q,y=456;
    paperSky(v);
    const dusk=sm((t-1759)/37);
    fade(.67*dusk);fill(grad(0,0,0,710,'#362666','#ca6056','#323661'));done();
    box(0,496,960,11,'#532b30');
    for(let j=0;j<24;j++)box(j*46,506,29,19,'#9e6142');
    seg(x-95,445,x+470,445,'#62333a',14);
    for(let i=0;i<3;i++)trainCar(x+204*i,y+2*sin(v*3+i),.97,'CBA'[i],[2,1,0][i],-5*q);
    place(x-212,y,.92);
    box(-28,-139,105,140,'#d85434');box(-44,-149,138,16,'#854025');
    box(-17,-121,81,60,'#ffe697');box(-98,-73,79,75,'#386881');
    box(-91,-116,34,48,'#243440');box(-103,-124,57,18,'#293e4a');
    box(-105,-16,201,21,'#eda14a');
    for(let i=0;i<3;i++){
      const f=fract(.54*v+i/3);
      fade(1-f);cloud(-78+187*f,-152-72*f,.14+.32*f);done();
    }
    for(const s of [-1,1]){disc(53*s,13,32,'#303444','#edc273',4);disc(53*s,13,11,'#db653e');}
    done();
    wren(v,x+412,318,.79);
    if(leaving){
      const m=sm((v-5.1)/2.18);
      fade(m);
      c.save();shade('#2c163c',2,3,5);
      center('Good night',487,232,84,'#fff7ce','hand',700,659);done();done();
      sparkle(183,138,27,m*(.68+.23*sin(v*2)));
      sparkle(782,268,21,m*(.68+.23*cos(v*3)));
    }else{
      c.save();shade('#663645',2,3,3);
      center('Wave through the window!',369,143,45,'#fff3c9','slab',900,559);done();
    }
    grain(.087);vignette(.39,'49,26,34');
  }
  function oldTicket(v){
    plate('table',-.81);fill('#1e151288');
    place(470,311,.963+.052*sm(v/8.7),-.052);
    shade('#281a1390',12,10,15);
    box(-316,-212,632,433,'#eddfb3');clearShade();
    for(const s of [-1,1]){
      for(let j=0;j<18;j++)disc(297*s,-197+23.5*j,6,'#312828');
      c.save();c.setLineDash([6,7]);seg(278*s,-212,278*s,220,'#8f7454',1.7);done();
    }
    for(let j=0;j<6;j++)seg(-241,-125+62*j,241,-125+62*j,'#44759b44',1.8);
    center('Table News',0,-153,47,'#852724','hand',700,441);
    const lines=['First item.','Mr. Vale got his','own supper.'];
    for(let j=0;j<lines.length;j++){
      clip(-224,-117+62*j,460*sm((v-.53-j*.74)/1.11),72);
      type(lines[j],-204,-89+62*j,39,'#324869','hand',700,'left',425);done();
    }
    fade(sm((v-3.63)/.49));type('Mara',89,154,45,'#80352d','hand',700,'left',129);done();
    done();grain(.097);vignette(.54);
  }
  function paperCoverage(cut,v){
    const step=floor(v*12)/12;
    if(cut==='farewell'){lastTrain(step);return true;}
    if(cut==='mail'){mailbag(step);return true;}
    if(cut==='reverse'){reverseLesson(step);return true;}
    if(cut==='chalk'){chalkboard(step);return true;}
    if(!['shoes','postcard','route','twins','address','hands','chair'].includes(cut))return false;
    paperSky(step);
    c.save();shade('#4b3a2f6c',2,3,3);
    center(title,480,118,46,'#fff6dc','slab',900,772,'#63362a',5);done();
    if(cut==='shoes'){
      for(const s of [-1,1])kitShoe(482+129*s,343-36*max(0,s*sin(3.3*step)),.91,s,s===1?'#367cac':'#ed6a47',step*s);
      wren(step,163,544,.82);
    }else if(cut==='postcard'||cut==='address')kitCard(step,cut==='postcard');
    else if(cut==='hands')kitHands(step);
    else if(cut==='chair')kitChair(step);
    else if(cut==='twins')kitLine(step);
    else kitRoute(step);
    grain(.11);vignette(.27,'33,24,16');return true;
  }
  function wildCoverage(cut,v){
    if(cut.startsWith('field')){
      specimenField(cut.slice(5).toLowerCase(),v);return true;
    }
    if(cut==='survey'){
      const subjects=['heron','starling','alder','frog'];
      const key=subjects[min(3,floor(p*4))];
      plate(key,-1.6);photoRain(key);
      if(key==='starling')flock(v,0,14,1);
      if(key==='frog')motes(t,43,.43,.28);
      matte(.57,329);vignette(.46);
      c.save();shade();type(species[key]?.[0]||'Alder Street',88,502,47,'#fff1d4','serif','italic 700','left',710);done();
      return true;
    }
    if(cut==='mothWindow'){
      plate('room',1.19);vignette(.43);return true;
    }
    return false;
  }
  function voltCoverage(cut){
    if(cut==='opening'){shot='music';music();return;}
    const b=(t-block*300)*[120,112,84,136,124,96][block]/60;
    const key=['bridge','key','phone','ruth','room','alder'][block];
    musicPlate(key,t,b,p,pow(1-fract(b),4));
    voltMark(792,114,.42,fract(t*.33));vignette(.43);grain(.045);
  }
  function shopCoverage(cut,v){
    if(!['demo','swatches','initials','tomorrow','invoice','studioClock'].includes(cut))return false;
    const lot=lotFor(cue.at),item=lot[0];
    if(cut==='demo'||cut==='tomorrow'||cut==='studioClock'){
      shot=item;
      if(cut==='tomorrow')title='Coming up on Night Cart';
      if(cue.at===0)title='The Turnabout';
      if(cue.at===300)title='A minute in reserve';
      if(cue.at===615)title='The Hilltop';
      if(cue.at===1515)title='One condition';
      shop();return true;
    }
    satin(t);
    place(480,323,.96+.057*sm(v/7),-.077+.026*sm(v/8));
    shade('#341734a8',15,12,17);
    box(-367,-215,732,430,grad(-272,-161,337,235,'#f2d8aa','#fffbe7','#ffe9c2'));
    clearShade();border(-356,-205,710,410,'#a66551',2);
    center('DAYBUY',-180,-158,53,'#702548','serif','italic 700',260);
    center('Night Cart',165,-157,46,'#9a425f','brush',400,291);
    seg(-329,-116,329,-116,'#973746',3.6);seg(-329,-108,329,-108,'#973746',1.2);
    if(cut==='swatches'||cut==='initials'){
      const values=[['#17365f','#61b3cd','Navy'],['#782039','#ed7487','Wine'],['#e5942c','#ffef86','Telephone yellow']];
      if(cut==='swatches') {
        for(let j=0;j<3;j++){
          const [dark,light,label]=values[j], x=(j-1)*211;
          fade(sm((v-.56*j)/.43));
          place(x,-3,1,-.09*sin(j*3+.85));
          shade('#621b2e68',6,5,7);
          box(-89,-69,178,145,grad(-89,0,89,44,dark,light,dark,dark,light,dark));
          clearShade();c.setLineDash([5,5]);border(-82,-62,164,131,'#f4e6bd77',2.3);c.setLineDash([]);
          seg(-19,-52,21,-52,'#d1c8bd',4);done();
          center(label,x,132,30,'#772542','serif','italic 700',197);done();
        }
      }else{
        center('Three letters, no charge',1,-66,35,'#742543','serif','italic 700',597);
        box(-261,-8,522,113,grad(0,-8,0,101,'#b15f1a','#ffcf4c','#ecad2d','#914e18'));
        c.save();c.setLineDash([6,3]);border(-251,2,501,93,'#743918',1.5);done();
        for(let i=0;i<3;i++){
          const x=(i-1)*106;
          clip(x-36,3,90,95*sat((v-.6-i*.62)*2));
          center('ABC'[i],x,55,68,'#7a3318','serif','italic 700',77);
          done();
        }
        for(const s of [-1,1])disc(209*s,45,18,gild(27,36),'#8b4830',3);
        sparkle(209,27,22,envelope(fract(v*.37),.02,.51,.21));
      }
    }else{
      const note=({
        240:['Returned before shipment','RETURNED'],
        330:['Walnut or white','GUARANTEED'],
        465:['Use saved time before midnight','SATURDAY'],
        540:['Price as advertised','GUARANTEED'],
        1215:['Seven days of memory','SUNDAY ONLY'],
        1365:['An extra day is not covered','RETURN TO FACTORY'],
        1440:['No charge to the customer','OFF SALE'],
        1560:['Dorothy Vale','SPOKEN FOR'],
        1650:['Hold all orders','WITHDRAWN']
      })[cue.at];
      type(lot[1],-306,-61,38,'#772542','serif','italic 700','left',462);
      type('$'+lot[2]+'.'+lot[3],302,-61,41,'#5c163b','serif',700,'right',176);
      seg(-316,-31,316,-31,'#7f5248',1.4);
      const signature=cue.at===1560;
      clip(-314,-15,623*sm((v-.09)/1.15),94);
      center(note[0],0,27,signature?48:34,'#55423a',signature?'hand':'mono',700,609);done();
      const q=sm((v-2.03)/.22);
      fade(q);place(33,125,1.6-.6*q,-.052);
      border(-206,-38,412,76,'#a92c3c',5);border(-197,-31,394,62,'#a92c3c',1.8);
      center(note[1],0,3,39,'#a92c3c','block',500,358);done();done();
    }
    done();grain(.079);vignette(.39,'43,22,29');return true;
  }
  function passengerDeck(v){
    fill(grad(0,0,0,H,'#263449','#223243','#12142b'));
    const cx=478+8*cos(v*.51),cy=309+3*sin(v*.83);
    place(cx,cy);
    for(let i=-5;i<=5;i++){
      seg(i*7.5,48,i*174,490,'#5e7492',3);
      seg(i*8.9,-39,i*191,-374,'#446681',3);
    }
    for(let j=0;j<9;j++){
      const q=(j+.8*sm(v/15))/8;
      const z=.11+q*q*1.24;
      const x=249*z,y=306*z;
      seg(-x,y,x,y,'#304561',4);
      if(j%2===0)box(-x*.73,-y,x*1.46,26*z,'#83bfd3');
      for(const s of [-1,1]){
        place(s*x,-19*z,s*z,0,z);
        poly([-24,-248,91,-310,91,295,-24,244],'#2b3c4d');
        box(-11,-246,74,480,grad(-11,0,62,0,'#1b2935','#567789','#192734'));
        for(let k=0;k<3;k++)seg(-5+17*k,-238,-5+17*k,234,'#162734',5);
        seg(4,-235,4,231,'#d4f6fa91',1.5);
        const glass=grad(-71,0,75,0,'#534451','#8ad3d6','#446076','#9bdee8','#283747');
        box(-62,-152,112,305,glass);
        oval(-6,-153,56,24,'#9bd7d8','#477785',7);
        oval(-6,152,56,24,'#466172','#213043',7);
        fade(.61+.18*cos(t*.62+j));
        oval(-9,-96,21,31,'#1e3d54');
        oval(-10,30,40,104,'#233f52');box(-26,87,34,73,'#213e53');
        done();
        for(let m=0;m<6;m++){
          const a=fract(.089*v+m/6+.38*j);
          const yy=159-a*308;
          fade(.48*sin(a*PI));oval(-8,yy,58,46,rad(-8,yy,56,'#d2fff6','#a2ddeb00'));done();
        }
        box(-62,-151,12,303,'#b8e7db98');box(-39,-149,4,299,'#d6fffcb8');
        for(const m of [-1,1]){
          oval(-6,154*m,65,25,null,'#1a2433',11);
          oval(-6,154*m,68,22,null,'#40556a',5);
        }
        lamp(-14,-209,51,.47+.32*cos(1.23*t+j+s));
        box(-41,-216,51,12,'#ffd395');
        box(-52,195,87,15,'#111929');box(-41,199,34,6,'#95f8de');done();
      }
    }
    box(-27,-36,54,74,'#1e2b3b');border(-25,-32,51,68,'#74b7ca',3);
    seg(0,-30,0,34,'#436178',2);box(-19,-39,38,6,'#ffcd92');done();
    for(let i=0;i<13;i++){
      const x=fract(.027*v+i*.17)*1350-165,y=429+156*seed(i+518);
      fade(.28);disc(x,y,240,rad(x,y,240,'#afdbee','#8fbfea00'));done();
    }
    vignette(.61);
  }
  function transitCoin(x,y,r,angle,tilt,v){
    place(x,y,r/171,angle,r/171);
    c.scale(tilt,1);
    const edge='#7b451d';
    const discPath=()=>{
      c.beginPath();c.arc(0,0,163,-1.425,TAU-1.715);c.lineTo(-2,-127);c.closePath();
    };
    for(let i=8;i>0;i-=2){
      place(2,i);discPath();area(i%4?'#603820':'#bf7c3a');stroke('#442b18',1.6);done();
    }
    discPath();area(grad(-159,-112,110,140,'#683918','#dda85b','#ffe4a0','#b26c2b','#f2c582'));
    stroke('#f2c17c',4.7);
    arc(0,0,153,-1.408,TAU-1.733,edge,3);
    for(let j=0;j<54;j++){
      if(j===0||j===1||j===53)continue;
      const a=j*TAU/54;
      seg(140*sin(a),-140*cos(a),149*sin(a),-149*cos(a),edge,3.1);
    }
    disc(0,0,124,null,'#c58b43',4);
    for(let j=0;j<2;j++){
      place(j*2-1,j*3-1);
      const ink=j?'#825329':'#ffe2ab';
      center('ONE',0,-71,35,ink,'serif',700,123);
      poly([-96,11,91,11,61,39,-59,39],ink);
      box(-67,-18,129,26,ink);box(-22,-42,55,24,ink);
      for(let m=-2;m<=2;m++)box(m*21-5,-11,10,9,'#dfac62');
      center('PASSAGE',0,79,28,ink,'serif',700,177);done();
    }
    sparkle(-115,-111,32,envelope(fract(v*.33),.01,.59,.23));done();
  }
  function coinScene(v,paying){
    fill(grad(0,0,680,720,'#18253c','#34445e','#141a29'));
    if(asset('cockpit')){fade(.38);photo('cockpit',0,0,W,H,1.82,.66,.54);done();}
    const m=sm((v-2.7)/3.4),move=paying?m:0;
    const settle=paying?.69+.32*sm((v-4.7)/1.2):1;
    if(paying){
      const panel=grad(30,185,931,664,'#181f2b','#526174','#212938','#111a27');
      poly([131,302,761,302,932,738,7,738],panel,'#8995a2',3);
      box(252,410,454,51,'#0b101a');border(252,410,454,51,'#979d9f',5);
      for(const x of [226,706])for(let i=0;i<3;i++){
        const col=m<.78?'#bc752c':'#84eac4';
        box(x+i*13,358,8,15,col);
      }
      clip(0,0,W,438);
    }
    const r=paying?134:179+13*sm(v/6);
    const x=paying?465+15*m:466+26*sin(v*.45);
    const y=paying?213+405*move:324;
    const tilt=paying?.79+.21*m:.63+.36*abs(cos(.63*v));
    transitCoin(x,y,r,.38*sin(v*.71)*(1-m),tilt,v);
    if(paying){
      done();
      box(252,439,454,8,'#090d14');
      c.save();glow(m>.8?'#76efc8':'#ffb549',9);
      center(m>.8?'PAID':'DEPOSIT FARE',477,515,34,m>.8?'#b9ffda':'#ffdb8c','tv',700,385);done();
    }else{
      motes(v,22,.33,.5);
      fade(sat((settle-.5)*2));lamp(592,203,173,.13);done();
    }
    vignette(.68);
  }
  function ferryReflection(v){
    if(!photo('cryo',0,0,W,H,1.21,.3,.43))passengerDeck(v);
    fill('#071c34be');
    const frost=grad(0,43,712,619,'#364568','#96c8d7','#addde7','#597c9b','#182e4d');
    place(476,311,1+.041*sm(v/8),-.044);
    oval(0,0,349,238,'#111b28','#7996ac',23);oval(0,0,321,210,frost,'#29374b',11);
    c.save();oval(0,0,319,208,null);c.clip();
    for(let i=0;i<160;i++){
      const x=seed(i+144)*641-317,y=seed(i+54)*428-217;
      const r=seed(78+i)*34+1;
      disc(x,y,r,rad(x,y,r,'#eaffff55','#c8edfc00'));
    }
    const s=sm((v-.38)/3.8),x=-341+672*s;
    clip(-331,-207,676*s,416);
    c.beginPath();
    c.moveTo(-331,-81);c.quadraticCurveTo(-79,-202,339,-94);c.lineTo(350,167);
    c.quadraticCurveTo(-91,92,-340,212);c.closePath();c.clip();
    box(-333,-219,667,441,'#1e435d');
    fade(.51+.14*sm((v-3.7)/.8));
    const picture=asset('stillhost6')||asset('host6');
    if(picture){
      place(0,0,-1,0,1);
      c.drawImage(picture,-361,-176,716,538);done();
    }
    done();
    box(-340,-226,680,452,'#91d8ee35');
    for(let i=0;i<6;i++){
      c.beginPath();c.moveTo(-329,-81+i*3);c.quadraticCurveTo(-79,-199+i*4,339,-94+i*4);stroke('#b4e4ef9d',2);
    }
    done();
    fade(envelope(v,.32,4.75,.29));
    place(x,-63+abs(x)*.22,1,.42);
    oval(0,18,79,96,'#253342');
    box(-81,7,162,398,'#273549');box(-79,55,158,19,'#d07b46');box(-79,87,158,13,'#828997');
    done();done();done();
    for(let j=0;j<20;j++){
      const a=j*TAU/20;
      disc(347*cos(a),236*sin(a),5,'#9cb2c0','#1b2636',1.7);
    }
    done();grain(.11);vignette(.64);
  }
  function recorderBench(v){
    fill(grad(0,0,0,H,'#132537','#375265','#10101f'));
    if(asset('cockpit')){fade(.32);photo('cockpit',0,0,W,H,1.72);done();}
    place(469,327,1.09+.078*sm(v/7),-.11);
    for(let i=0;i<2;i++){
      const s=i?1:-1;
      c.beginPath();c.moveTo(123*s,-34);c.bezierCurveTo(517*s,-249,192*s,262,628*s,117);
      stroke('#0c1928',17);stroke(i?'#de8843':'#5d99ab',8);
    }
    poly([-194,-109,156,-109,222,-69,222,126,-137,126,-194,97],'#566879','#a7c2c7',3);
    poly([-194,-109,156,-109,156,98,-194,98],grad(-193,-106,161,97,'#6f8398','#28394e','#111729'),'#c7c9cb',3);
    poly([156,-109,222,-69,222,126,156,98],'#222d3e','#8da3ad',2);
    box(-171,-76,297,152,'#df6a32');border(-163,-68,281,134,'#662c26',4);
    center('RECORDER',-22,-6,44,'#331c25','tv',700,251);
    for(let j=0;j<6;j++)seg(170,-48+j*21,207,-27+j*21,'#0d1323',9);
    const a=fract(.67*v);
    disc(171,83,10,a<.35?'#ffec83':'#6f352a');lamp(171,83,51,a<.35?.75:0,false);
    done();vignette(.67);
  }
  function ferryCoverage(cut,v){
    if(cut==='fare'){coinScene(v,cue.at===1560);return true;}
    if(cut==='reflection'){ferryReflection(v);return true;}
    if(cut==='recorder'){recorderBench(v);return true;}
    if(cut==='berths'||cut==='coast'){consoleDisplay();return true;}
    return false;
  }
  function weatherCoverage(cut,v){
    if(cut==='gauge'){
      const dry=cue.at===255,wet=cue.at===825;
      plate('bridge',.48,.42,.39);
      fill('#1128559e');rain(t,61,.29,.21);
      wxBand('AT THE RIVER STATION');
      place(284,349,.96);
      const glass=grad(-114,0,114,0,'#f1ffffcf','#277bb62f','#c3d9ff55','#628cc72d','#e1fdff97');
      box(-115,176,235,26,gild(176,22));oval(2,197,119,12,'#7d4530');
      box(-100,-154,200,334,glass);oval(0,181,100,12,'#6f88aa','#b4d8de',3);
      if(!dry){
        if(wet){
          box(-97,67,194,109,'#60c1de86');
          oval(0,67,97,7+1.6*cos(v*1.7),'#88d2e59d','#c8faf8',2.5);
          for(let i=0;i<13;i++){
            const q=fract(v*.63+i*1.62);
            fade(1-sm(q));disc(-69+seed(429+i)*129,123-q*56,3,'#c9fdff');done();
          }
        }
        c.beginPath();c.moveTo(-98,174);
        for(let i=0;i<=48;i++)c.lineTo(-98+4.08*i,119+13*sin(.091*i)+seed(376+i)*4);
        c.lineTo(98,176);c.quadraticCurveTo(0,191,-98,176);area(wet?'#a68049':'#f3cf8b');
        for(let i=0;i<97;i++){
          const x=-92+184*seed(i+1632),y=135+38*seed(964+i);
          disc(x,y,.56+seed(i+1791),i%2?'#84552a':'#f9e3ad');
        }
      }
      for(let i=0;i<22;i++){
        const y=145-i*13;
        seg(-88,y,i%5?-62:-31,y,'#e4f4ff',i%5?2:3.7);
      }
      for(const s of [-1,1])seg(s*100,-154,s*100,180,'#ccedff',3);
      seg(68,-143,68,164,'#ecffff68',12);
      oval(0,-155,105,17,'#8fd5ff54','#e7ffff',5);
      sparkle(73,-166,22,envelope(fract(v*.3),.12,.71,.27));done();
      box(427,213,453,245,grad(0,213,0,458,'#29539d','#143172','#101f59'));
      box(428,213,452,8,'#ffbe41');box(428,448,452,10,'#f16831');
      center('STUDIO GAUGE',653,274,38,'#ffedc4','sans','italic 900',394);
      seg(473,316,832,316,'#86a7d3',2);
      center(dry?'EMPTY':wet?'WET SAND':'SAND',655,386,53,'#ffcd5d','heavy','italic 900',391);
      vignette(.4);return true;
    }
    if(cut==='fine'){
      fill(grad(0,0,0,720,'#112767','#306299','#10215c'));wxBand('CABLE SERVICE NOTE');
      box(93,166,775,357,'#102055');border(93,166,775,357,'#9cbee2',3);
      center('UNLISTED  CHANNEL',479,221,38,'#fef9d7','sans','italic 900',662);
      grid(155,267,650,133,22,'#46628c',1);
      const move=ease(v*.37);
      c.beginPath();
      for(let i=0;i<=326;i++){
        const a=i/326;
        const x=154+i*2;
        const peak=pow(max(0,sin(TAU*(a*4-.014)))**2,8);
        c.lineTo(x,339-58*peak*move+sin(i*1.71+t*3.3)*(6+14*(1-move)));
      }
      stroke('#7cf5c2',3.5);
      for(let j=0;j<4;j++){
        const x=198+j*163;
        const y=379;
        const active=move>(j+.4)*.25;
        box(x-40,y,80,10,active?'#ffc043':'#435d88');
        if(active)lamp(x,y+3,36,.39);
      }
      center('FINE TUNE  +4',480,460,57,'#ffdd70','heavy','italic 900',689);
      vignette(.34);return true;
    }
    return false;
  }
  function sutterCoverage(cut,v){
    const sheets={directory:345,alarm:630,routing:915,corner:1515};
    if(cut==='adjustment'){
      detail='Fine tune to +4';spareDial();return true;
    }
    if(sheets[cut]!==undefined){accessSheet(sheets[cut]);return true;}
    return false;
  }
  // Inserts photographed on the dressmaker's table. The same broken stitch
  // and the same gold button turn up on both sides of the studio patch.
  function coatButton(x,y,r,v){
    place(x,y,r/100,-.31);
    c.save();shade('#130d0cc4',7,8,10);
    disc(0,0,99,rad(-23,-44,153,'#ffeca4','#a36628','#64371a'));clearShade();
    disc(0,-4,98,gild(-103,203),'#542d17',3);
    disc(0,-4,91,grad(-80,-77,58,72,'#8c5120','#ffec95','#c8964d','#f9de8b'),'#e9c165',3);
    for(let i=0;i<44;i++){
      const a=i*TAU/44;
      disc(87*cos(a),-4+87*sin(a),3.7,i<28?'#aa6b2f':'#ffe699');
    }
    disc(0,-4,81,rad(-37,-69,149,'#ffed9d','#d49138','#c27a36','#704421'),'#532e18',2);
    for(let i=0;i<8;i++){
      place(0,-4,1,i*TAU/8);
      c.beginPath();c.moveTo(-3,34);c.bezierCurveTo(-44,47,-7,59,0,76);c.bezierCurveTo(9,55,41,45,3,34);
      stroke('#80511f',2.8);
      seg(0,41,0,63,'#ffdc79',2);
      done();
    }
    disc(0,-4,36,null,'#875220',3);
    for(let i=0;i<4;i++){
      const xx=i%2?14:-14,yy=i<2?-18:10;
      disc(xx,yy,8,rad(xx+2,yy+2,8,'#281921','#534022'),'#e4b34c',2);
    }
    seg(-14,-18,14,10,'#9b713e',4);seg(-14,10,14,-18,'#e0c693',4);
    arc(0,-4,95,-2.78,-1.52,'#ffeaae',3.3);
    sparkle(-57,-81,29,envelope(fract(.185*v+.74),.02,.45,.21));
    done();done();
  }
  function twill(x,y,w,h) {
    const cloth=buffer('cloth/'+w+'/'+h,w,h,()=>{
      box(0,0,w,h,grad(0,0,w,h,'#2d2e3a','#5d5560','#272835','#1b1c29'));
      for(let i=-h;i<w+h;i+=6)seg(i,0,i+h,h,'#e4dbcd17',1.4);
      for(let i=-h;i<w+h;i+=9)seg(i,0,i-h,h,'#18121c42',2.1);
      c.setLineDash([8,5]);seg(w-16,0,w-16,h,'#b6aaa2',1.9);
      seg(w-23,0,w-23,h,'#978777',1.2);
    });
    c.drawImage(cloth,x,y);
  }
  function measuringTape(x,y,length,theta) {
    place(x,y,1,theta);shade('#1d1517b9',6,5,7);
    box(0,0,length,54,grad(0,0,0,54,'#c2a64b','#f5df9b','#e5c465'));clearShade();
    box(0,0,29,54,gild(0,56));disc(13,27,6,'#91763f');
    for(let i=35;i<length;i+=7.5) {
      const q=(i-35)/7.5;
      const height=q%8===0?19:q%4===0?15:q%2===0?11:7;
      seg(i,0,i,height,'#492c24',1.8);
      seg(i,54,i,54-height,'#492c24',1.8);
    }
    done();
  }
  function seamstress(cut,v){
    const letter=cut==='letter',sleeve=cut==='sleeve',button=cut==='button';
    plate('table',-.33);fill('#180d08ba');
    const m=sm(v/9.3);
    place(483,327,1+.056*m,-.061+.026*m);
    if(sleeve||button){
      if(button){
        twill(-626,-451,774,930);
        measuringTape(142,-327,712,1.34);
        place(15,26,.92+.24*m,.12);
        c.beginPath();c.moveTo(-410,-420);
        c.bezierCurveTo(-457,267,-148,177,-225,0);
        c.bezierCurveTo(-380,-168,-405,171,-195,32);
        c.bezierCurveTo(-140,-3,-177,-39,-23,-9);
        stroke('#dac8a4',3);
        coatButton(-36,-15,164,v);done();
      }else{
        for(let i=0;i<2;i++){
          const y=-164+205*i;
          const end=cue.at===1560?129:129-30*i;
          c.save();shade('#221515ae',7,11,9);
          twill(-654,y,654+end,173);clearShade();
          for(let j=0;j<3;j++)coatButton(end-65-j*75,y+124,31,v+2*j);
          done();
          c.save();c.setLineDash([9,8]);seg(end,y+11,end,y-43,'#f4d675',2.5);done();
        }
        measuringTape(-448,-18,895,.007);
        const marker=cue.at===1560?129:99;
        fade(sm(v/1.1));poly([marker-10,51,marker+10,51,marker,34],'#eda454');
        poly([119,-31,139,-31,129,-15],'#eda454');done();
        c.save();shade();
        type(cue.at===1560?'A PERFECT MATCH':'HALF AN INCH',-294,-201,31,'#ffe9b3','tv',700,'left',533);
        done();
      }
    }else{
      const burgundy='#5e221d';
      c.save();shade('#140b07da',12,7,12);
      box(-337,-225,676,446,letter?'#d1a974':burgundy);clearShade();
      border(-332,-220,665,434,'#b88b54',2.3);
      for(let j=0;j<4;j++)box(-308-j*1.3,-211+1.4*j,632+2.1*j,408,j%2?'#dcc69b':'#8a7052');
      box(-313,-212,633,402,grad(-313,-213,338,-70,'#a88b64','#fff4cf','#efdbb1','#fff0cc'));
      if(letter){
        for(let j=0;j<7;j++)seg(-268,-152+j*46,277,-152+j*46,'#6e93a274',1.3);
        type('Dear Alma,',-243,-125,35,'#44323a','hand',700,'left',413);
        type('My daughter works nights',-244,-35,34,'#42343c','hand',700,'left',513);
        type('at the television station.',-244,8,34,'#42343c','hand',700,'left',513);
        type('Dot',116,103,47,'#40303c','hand',700,'left',121);
        seg(-311,43,318,44,'#8f734a54',2.2);seg(-310,47,316,47,'#fff5d79b',2.3);
      }else{
        box(-313,-212,39,402,grad(-313,0,-274,0,'#40261b','#80633c','#ae8d69','#d5b884'));
        for(let i=-1;i<=1;i++)disc(-294,116*i,6,'#603b27');
        border(-245,-183,534,339,'#997146',3);border(-239,-176,522,326,'#997146',1.5);
        spaced('ALTERATIONS  &  REPAIRS',20,-123,24,3,'#66432b','serif',700,438);
        seg(-178,-90,226,-90,'#b08753',2);
        type('Dorothy Vale',-171,-26,58,'#4c4140','hand',700,'left',393);
        type('Alder Street',-169,46,41,'#4c4140','hand',700,'left',395);
        type('Bellwether, Pa.',-169,100,37,'#4c4140','hand',700,'left',395);
        poly([-310,-214,-266,-214,-259,262,-282,251,-303,270],'#983727');
        seg(-301,-201,-292,234,'#c97251',2);
      }
      done();
      coatButton(309,117,51,v);measuringTape(-470,-309,625,1.41);
    }
    done();grain(.078);vignette(.72,'21,13,11');
  }
  function audience(v){
    // A direct return through Studio A's viewfinder. A sliver of the room
    // crosses the optical hood, not the operator's lower-third key.
    const k=1.26+.31*sm(v/8);
    photo('room',0,0,W,H,k,.17,.4);
    fill('#13233233');vignette(.82,'3,6,13');
    const col='#e4eeece0';
    for(const i of [-1,1])for(const j of [-1,1]){
      const x=480+i*380,y=318+j*236;
      line([x-i*72,y,x,y,x,y-51*j],col,3.5);
    }
    c.save();shade('#0b0e0d',2,2,3);
    type('RETURN',141,116,29,col,'tv',700,'left',240);
    type(clock(t,true,true),821,116,29,col,'tv',700,'right',255);
    const q=fract(v*.54);
    lamp(755,442,69,.32+.24*sm(q),false);
    disc(755,442,9,'#ffb6a6','#a3382c',4);
    type('ON AIR',710,488,27,col,'tv',700,'left',151);
    done();
    const beam=fract(v*.26)*1480-220;
    poly([beam,0,beam+34,0,beam-318,720,beam-421,720],'#eaf2f50c');
  }
  function studioClock(at=t){
    const minute=30+at/60;
    const sec=state.ending?at/5:floor(at)+ease((fract(at)-.91)*12);
    const hand=(a,r,l,w,col)=>{
      place(0,0,1,a);
      poly([-w,-r,w,-r,w*1.3,l,-w*1.3,l],col);done();
    };
    plate('tower',-.77);fill('#0d18327a');
    place(477,state.ending?263:307,(state.ending?.798:1)+.059*sm(p),-.015);
    c.save();shade('#000614dc',21,14,20);
    disc(0,0,237,grad(-148,-221,151,186,'#303548','#c6bdab','#3d4242','#afada4','#534b4e'));
    clearShade();
    disc(0,0,223,'#262538','#9fa7b7',5);
    disc(0,0,213,rad(0,0,220,'#fff1ce','#f4e2bb','#c3a885'),'#141327',7);
    for(let i=0;i<60;i++){
      const a=i*TAU/60;
      const x=sin(a),y=-cos(a);
      const r=i%5?191:180;
      seg(r*x,r*y,201*x,201*y,'#33374a',i%5?3:7);
      if(i%5===0)center(i/5||12,156*x,156*y,39,'#262941','narrow',900,66);
    }
    center('STUDIO A',0,84,23,'#674739','tv',700,142);
    c.save();shade('#0f132886',4,5,5);
    hand(TAU*(11+minute/60)/12,105,26,7,'#141932');
    hand(TAU*minute/60,161,31,4.5,'#151932');
    hand(TAU*sec/60,178,53,2.3,'#ae302c');
    disc(0,0,13,'#992925','#67361e',3);
    done();
    arc(0,0,228,-2.95,-1.39,'#e7ebff9a',4.8);
    done();done();vignette(.42);
  }
  function coverHost(){
    if(cue.kind!=='program'||!/^host/.test(shot)||u<cutAt)return false;
    offCamera=true;
    const v=u-cutAt;
    p=sat(v/max(.1,len-cutAt));
    const link=state.insert?.kind;
    const cut=link?reactiveCuts[link]:coverage[ch]?.[cue.at];
    if(!cut)return false;
    if(ch===9&&paperCoverage(cut,v))return true;
    if(ch===7&&shopCoverage(cut,v))return true;
    if(ch===16){voltCoverage(cut);return true;}
    if(ch===4&&wildCoverage(cut,v))return true;
    if(ch===6&&ferryCoverage(cut,v))return true;
    if(ch===13&&weatherCoverage(cut,v))return true;
    if(ch===33&&sutterCoverage(cut,v))return true;
    if(cut==='button'||cut==='sleeve'||cut==='letter'||cut==='register'){
      seamstress(cut,v);return true;
    }
    if(cut==='ticket'){oldTicket(v);return true;}
    if(cut==='deck'){archiveDeck(v);return true;}
    if(cut==='studioClock'){studioClock();return true;}
    if(cut==='audience'){audience(v);return true;}
    if(cut==='dial'&&ch!==33){
      detail='Fine tune to +4';spareDial();return true;
    }
    shot=cut;
    return false;
  }
  function draw(ctx,s) {
    c=ctx; state=s;
    ch=Number(s.ch)||2;
    t=max(0, Number(s.t)||0);
    block=min(5,floor(t/300));
    station=s.station||window.Programs237?.[ch]||{};
    name=station.name||''; host=station.host||'';
    calls=station.calls||'';
    show=(station.shows||[])[block]||name;
    cue=s.cue||station.cues?.findLast(x=>x.at<=t)||{at:0};
    title=cue.title||show;detail=cue.detail||'';shot=cue.shot||'host'+ch;
    const at=Number(cue.at)||0;
    u=max(0,t-at);
    const end=Number(s.nextAt)||station.cues?.find(x=>x.at>at)?.at||1800;
    len=max(.01,end-at);p=sat(u/len);
    cutAt=editPoint(s);offCamera=false;
    if(s.ending){
      u=max(0,(s.endingTime??t)-(cue.at??floor((s.endingTime??t)/12)*12));
      len=12;p=sat(u/12);
    }
    c.save();
    try {
      c.globalAlpha=1;c.globalCompositeOperation='source-over';
      c.letterSpacing='0px';c.lineJoin='round';c.lineCap='butt';clearShade();
      c.imageSmoothingEnabled=true;c.imageSmoothingQuality='medium';
      if(s.ending)ending();
      else if(cue.kind==='connection')privateLine();
      else if(cue.kind==='ad')ad();
      else if(cue.kind==='id')(idViews[ch]||newsId)();
      else if(coverHost())return;
      else if(shot==='reverse'&&ch!==237&&ch!==9)reverseLesson(floor(u*12)/12);
      else if(shot==='dial'&&ch!==33)spareDial();
      else if(shot==='map'&&![2,13,20].includes(ch))chart();
      else (showViews[ch]||news)();
    } finally {
      c.restore();
      frameMedia.clear();
      state=null;c=null;
    }
  }
  window.Picture237=Object.freeze({draw,filmEnd});
}());
