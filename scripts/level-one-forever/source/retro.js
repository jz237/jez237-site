import {lands, terrain, levelY, clamp, lerp, smooth, seedRandom, SEA, SQUARE, BOX, BELL, DRUM, trials, lessons, beacons, secretData, windZones, eras} from './world.js'
const PI=Math.PI, sin=Math.sin, cos=Math.cos, I=Math.round
import {sheet,rect,circle,line,poly,star} from './ink.js'
import {Harbour,waterwheel,lightWaves,plantBed} from './harbour.js'
import {pixelWhale,homeLights,beacon} from './pixelending.js'
const grassInk=new Uint32Array(new Uint8Array([0x10,0x17,0x31,255]).buffer)[0]
const palettes=[
  {sky:['#000','#000'],peaks:['#000','#000','#000'],sun:'#fff',rays:'#fff',water:['#000','#000','#000','#000'],stones:['#fff','#000','#000','#fff','#fff','#fff'],grass:['#fff','#000','#fff'],leaf:['#fff','#000','#fff'],bridge:['#fff','#000','#000'],spark:'#fff'},
  {sky:['#101437','#252377','#3044bc','#518ee8','#8ec6eb','#f5c299'],peaks:['#6475cc','#424bb7','#293381','#1b2154'],sun:'#ffe17a',rays:'#fff7b5',water:['#3da6e9','#2367ca','#273b9c','#142563'],stones:['#1b1544','#311f64','#503080','#894790','#ce7284','#f4a664'],grass:['#126c89','#00b69a','#8dfa84'],leaf:['#143369','#007b89','#36dfa3'],bridge:['#58234f','#aa455d','#ffc072'],spark:'#ffbf46'},
  {sky:['#1d2457','#474c9c','#af76b7','#fc8b87','#ffc176','#fff4bf'],peaks:['#bc7e9b','#8763a4','#425a91','#224369'],sun:'#fff8cb',rays:'#ffd77a',water:['#84ddd1','#3cafa9','#187987','#164c6d'],stones:['#17182f','#27213f','#3e3359','#6a5062','#967575','#e1a378'],grass:['#045465','#18836c','#75bc59','#d6dc60','#fff295'],leaf:['#102c4b','#185456','#488458','#86ab51','#dcce6b'],bridge:['#3f243f','#9a4742','#ffa663'],spark:'#ffcb59'}
]
function cachedPeaks(k,layer){
  const P=palettes[k],r=seedRandom(298+layer*562),W=1024,H=230,c=sheet(W,H)
  const v=[.47,.73,1,.78][layer]
  const base=H-2,clr=P.peaks[layer],dark=P.peaks[Math.min(3,layer+1)]
  const hill=x=>{
    const a=x*2*PI/W
    return (34+34*Math.pow((sin(7*a+4*layer)+1)/2,3)+27*cos(3*a+layer*.8)+14*sin(11*a+2)+sin(a*19)*6+cos(a*47)*3+sin(a*84)*1.4)*v
  }
  if(!k){
    for(let x=0;x<W;x++){
      const y=base-I(hill(x)*.8)
      if(r()>.22)rect(c,x,y,1,1,'#fff')
      if(r()>.72)rect(c,x,y+I(r()*8),1,1,'#fff')
    }
    return c.canvas
  }
  for(let x=0;x<W;x++){
    const height=Math.max(0,I(hill(x)+r()*3))
    let y=base-height
    rect(c,x,y,1,height,clr)
    if(hill((x+W-2)%W)>height||r()>.92){
      c.globalAlpha=.24;rect(c,x,y+2,1,I(height*.73*r()),dark);c.globalAlpha=1
    }
    if(k===2&&layer<2&&height>44*v&&!((x+3)%5===2&&r()<.42)){
      c.globalAlpha=.38;rect(c,x,y,1,Math.min(height*.18,2+(height-44*v)*r()*.6),P.sun);c.globalAlpha=1
    }
    if(layer>1&&r()>.49){
      let h=I((4+Math.pow(r(),3)*17)*(layer===3?1.3:.64))
      const top=y-h
      for(let j=0;j<h;j++){
        const sw=I(j*.23*(.68+.32*sin(j*2.5)))
        rect(c,x-sw,top+j,sw*2+1,1,clr)
      }
    }
  }
  return c.canvas
}
function clouds(k){
  const r=seedRandom(4917),c=sheet(1024,160)
  if(!k)return c.canvas
  const colors=k===2?['#8263aa','#b978a5','#e48a9a','#ffb087','#ffdfae']:['#4f67da','#748dee','#a1c1fc','#e7e2f7']
  for(let i=0;i<26;i++){
    let x=r()*1024-50,y=r()*114+18,size=r()*.9+.34
    const off=[]
    for(let j=0;j<10;j++)off.push([x+size*(j*7+r()*5),y+size*(r()*3-6),size*(r()*10+4+sin(j*.35)*9)])
    for(let j=0;j<colors.length;j++)for(const [cx,cy,rad] of off){
      const scale=(1-j*.095)
      const sy=cy+j*size*2
      for(let d=0;d<rad*scale;d+=k===1?2:1){
        let w=Math.sqrt(Math.max(0,(rad*scale)**2-d*d))
        rect(c,cx-w,sy-d,2*w,k===1?2:1,colors[colors.length-j-1])
      }
    }
    for(let j=0;j<9;j++)rect(c,x-5+r()*79,y+r()*12,r()*34+1,k===1?2:1,colors[I(r()*(colors.length-1))])
  }
  return c.canvas
}
const tinyHero=[
 '     KKKKKK    ',
 '   KKLLHHHOK   ',
 '  KLHHLHHHOOK  ',
 ' KLHHOOKKKKKK  ',
 ' KLHOKTTTTTTTK ',
 ' KHHOKTWWTWWTK ',
 ' KHHOKTWWTWWTK ',
 '  KOOKTTTTTTK  ',
 '   KRRRRRRRK   ',
 '  KRRRRRAARK   ',
 '  KOKHHHHOOK   ',
 '  KOKHHHHOKOK  ',
 '  KGKOOAOOGGK  ',
 '  KKKGGAGGKK   ',
 '    KGGKGK     ']
function heroSprite(out,s,k,X,Y,U,c){
  const h=s.hero, t=s.time, leg=h.feet<0?.85:sin(h.walk)*Math.min(1,Math.abs(h.vx)*.22)
  const ratio=U/(k?13.4:14)
  c.clearRect(0,0,48,40)
  c.save();c.translate(24,36)
  c.translate(0,h.feet<0?0:I(Math.abs(leg)*-1.4))
  const cur=k===1?{K:'#180d31',L:'#fffcb7',H:'#ffbf3b',O:'#d74c2f',T:'#132452',W:'#eefff7',R:'#f72653',A:'#ffff89',G:'#533161'}:{K:'#170f32',L:'#fff9c9',H:'#ffca47',O:'#e2742f',T:'#0c3643',W:'#9bfff4',R:'#f13237',A:'#ff9e38',G:'#574067'}
  const boot=k?cur.K:'#fff'
  if(h.glide){
    for(let j=-15;j<16;j++){
      const y=-24+I(j*j*.022+sin(t*6)*.5)
      rect(c,j,y,1,4,k?(j%5===0?'#ffe396':'#da4445'):'#fff')
    }
    line(c,-14,-17,-5,-8,boot);line(c,14,-17,5,-8,boot)
  }
  for(let i=0;i<13;i++){
    const y=-9+2*sin(i*.38-t*7)-Math.abs(h.vx)*i*.044+(h.dive?-i:0)
    rect(c,-4-i,y,1,i===12?1:3,k?cur.R:'#fff')
    if(k===2&&i<11)rect(c,-4-i,y,1,1,'#ff8650')
  }
  for(const side of [-1,1]){
    const x=side*2+leg*side*3,y=side*leg>0?-3:-4
    rect(c,x-2,y,4,3,boot)
    if(k)rect(c,x-1,y,3,1,cur.G)
  }
  if(!k){
    rect(c,-5,-17,10,13,'#fff')
    rect(c,-4,-4,8,2,'#fff')
    rect(c,-3,-14,9,5,'#000')
    if(t%4.1>.12){rect(c,-1,-13,1,3,'#fff');rect(c,2,-13,1,3,'#fff')}
    rect(c,-6,-8,12,1,'#000')
  }else{
    for(let y=0;y<tinyHero.length;y++)for(let x=0;x<15;x++){
      let q=tinyHero[y][x]
      if(q!==' '){
        if(q==='W'&&t%4.1<.12)q='T'
        rect(c,x-7,y-18,1,1,cur[q])
      }
    }
    if(k===2){
      rect(c,-5,-13,2,2,'#ffec8b');rect(c,-4,-12,1,2,'#b05839');rect(c,1,-14,4,1,'#397186')
      rect(c,2,-9,2,1,'#ffd374')
    }
  }
  c.restore()
  const w=I(24*ratio*(1+(k?h.squish*.38:0))),r=ratio*(1-(k?h.squish:0))
  out.save();out.translate(X(h.x),Y(h.y));out.scale(h.face,1)
  out.drawImage(c.canvas,-w,-I(36*r),w*2,I(40*r));out.restore()
}
function makeCliff(k,p,scale){
  const W=Math.ceil(scale*p.w),H=I(scale*(p.y-SEA+1.7)),c=sheet(W,H+24)
  const P=palettes[k],r=seedRandom(p.i*225+1993)
  if(!k){
    rect(c,0,6,W,Math.max(3,scale*.28),'#fff')
    for(let x=0;x<W;x+=3){
      const h=I(r()**4*13)
      if(h)rect(c,x,6+scale*.25,1,h,'#fff')
    }
    for(let y=7+scale*.26;y<H;y+=4){
      if(r()>.24)rect(c,0,y,1,3,'#fff')
      if(r()>.24)rect(c,W-1,y,1,3,'#fff')
    }
    return c.canvas
  }
  const bg=P.stones
  const tilt=k===2?1:.7
  rect(c,0,7,W,H,bg[0])
  let x=0
  while(x<W){
    const w=I((6+r()*12)*tilt),y=I(9+r()*5)
    const n=r()>.75?2:1
    rect(c,x,y,w-1,H,bg[n])
    for(let i=0;i<w;i++)if(r()>.66)rect(c,x+i,y,1,r()*H,bg[n+1])
    let v=y
    for(let j=0;v<H;j++){
      const h=I((8+r()*24)*tilt)
      const dry=r()<.35
      rect(c,x,v,w-2,h-1,bg[dry?0:n])
      rect(c,x+1,v,w-3,2,bg[n+1])
      rect(c,x,v,1,h-2,bg[n+1])
      rect(c,x+1,v+2,1,r()*h*.55,bg[n+2])
      if(k===2)for(let a=0;a<h;a++){
        if(r()>.36)rect(c,x+I(r()*(w-2)),v+r()*h,I(r()*3),1,bg[I(r()*2)+n-1])
      }
      v+=h
    }
    x+=w
  }
  for(let x=0;x<W;){
    const w=I(6+r()*8),h=I(5+4*r())
    rect(c,x,6,w-1,h,bg[3]);rect(c,x,6,w-1,2,bg[5]);rect(c,x,10,w-1,1,bg[2])
    rect(c,x,8,1,h-2,bg[4])
    x+=w
  }
  if(['grass','home','cliff','ruin'].includes(p.kind)){
    const green=P.grass
    for(let x=0;x<W;x++){
      const vy=I(6+sin(x*.2)*2+4*sin(x*.045)+5*r())
      const m=p.kind==='ruin'&&sin(x*.06)>.2
      if(m)continue
      rect(c,x,7,1,vy+2,green[0]);rect(c,x,6,1,I(vy*.7),green[1])
      rect(c,x,6-I(r()*3),1,3+I(r()*2),green[2])
      if(k===2)rect(c,x,5,1,1+I(r()*2),green[I(r()*2)+2])
      if(r()>.85){
        const l=r()*33
        for(let j=0;j<l;j+=2)rect(c,x+sin(j*.16)*1.6,10+j,r()>.6?2:1,3,green[r()>.85?1:0])
      }
    }
  }
  for(let a=0;a<8;a++){
    c.globalAlpha=a*.08;rect(c,0,8+(1+a)*H*.11,W,H*.11+1,bg[0])
  }
  c.globalAlpha=1
  return c.canvas
}
function pine(c,x,y,h,P,k,sway,r){
  rect(c,x-1,y-h,3,h,P.stones[1])
  for(let j=0;j<6;j++){
    const sz=h*(.25+j*.017)
    const X=x+(1-j/6)*sway,Y=y-h+j*h*.11
    for(let l=0;l<sz;l+=2){
      const dx=l*(.35+j*.055), u=r()*2
      rect(c,X-dx-u,Y+l,2*dx+u,2,P.leaf[0])
      rect(c,X-dx,Y+l,dx*.98,2,P.leaf[1])
      if(k===2||r()>.58)rect(c,X-dx,Y+l,u+dx*.28,1,P.leaf[2])
    }
  }
}
function gate(c,x,y,u,k,t,P){
  if(!k){
    for(let a=0;a<15;a++){
      rect(c,x-1,y-u*.4-a*u*.22,2,2,'#fff')
    }
  }else{
    const b=P.bridge
    for(let s of [-1,1]){
      rect(c,x+s*.92*u-2,y-2.65*u,4,2.65*u,b[0]);rect(c,x+s*.92*u-2,y-2.65*u,2,2.65*u,b[1])
      rect(c,x+s*.92*u-4,y-.43*u,8,.43*u,b[0])
      for(let m=0;m<3;m++)rect(c,x+s*.92*u-4,y-u*(2.53-m*.21),8,2,b[2])
    }
    rect(c,x-1.37*u,y-2.8*u,2.74*u,.23*u,b[0])
    rect(c,x-1.37*u,y-2.8*u,2.74*u,2,b[2])
    rect(c,x-.99*u,y-2.42*u,1.98*u,2,b[1])
  }
  const hy=y-u*3.16+sin(t*3)*2
  for(const dir of [-1,1]){
    line(c,x-u*.33,hy,x,hy+u*.33*dir,P.spark,k?2:1)
    line(c,x+u*.33,hy,x,hy+u*.33*dir,P.spark,k?2:1)
  }
}
export class Retro {
  constructor(k){
    this.sprite=sheet(48,40);this.k=k;this.p=palettes[k];this.c=sheet(1,1);this.canvas=this.c.canvas
    if(k===2)this.harbour=new Harbour()
    this.u=[15,19,29][k];this.tiles=lands.map(p=>makeCliff(k,p,this.u))
    this.cloud=clouds(k);this.hills=[0,1,2,3].map(i=>cachedPeaks(k,i))
    const r=seedRandom(86)
    this.stars=Array.from({length:112},()=>[r(),r(),r()*8,r()])
  }
  // All the swaying grasses use one opaque ink. Rasterize the 2 × 2
  // nibs in a reusable transparent strip, then composite that strip once.
  reeds(c,W,H,t,left){
    if(this.grass?.canvas.width!==W){
      this.grass=sheet(W,40)
      this.mask=this.grass.createImageData(W,40)
      this.dots=new Uint32Array(this.mask.data.buffer)
    }
    const dots=this.dots,color=grassInk
    dots.fill(0)
    for(let n=0;n<7;n++){
      const x=I(((n*123-left*1.25+W*25)%(W+140)+(W+140))%(W+140)-70)
      if(x+21<0||x-20>=W)continue
      for(let i=0;i<21;i++){
        const height=I(22+16*sin(i*.8+n*15)),b=x+i-10
        const tip=b+10*sin(n+i*.4+t*.35)
        const steps=I(Math.max(Math.abs(tip-b),height))
        for(let j=0;j<=steps;j++){
          const f=j/steps,u=I(lerp(b,tip,f))
          if(u< -1||u>=W)continue
          const index=(I(lerp(H-3,H-3-height,f))-H+41)*W+u
          if(u>=0)dots[index]=dots[index+W]=color
          if(u+1<W)dots[index+1]=dots[index+1+W]=color
        }
      }
    }
    this.grass.putImageData(this.mask,0,0)
    c.drawImage(this.grass.canvas,0,H-41)
  }
  paint(s,v){
    const {c,k,p:P}=this
    // Keep the GPU canvas allocation fixed during zoom, lead changes and the ending.
    const W=I(Math.max(216,Math.min(1152,clamp(v.aspect*12.4,13.55,34)*this.u))),H=I(W/v.aspect),U=W/v.width
    if(this.canvas.width!==W||this.canvas.height!==H){this.canvas.width=W;this.canvas.height=H;c.imageSmoothingEnabled=false}
    const X=x=>I((x-v.x)*U+W*.5),Y=y=>I((v.y-y)*U+H*.5)
    const t=s.time,sy=Y(SEA),horizon=I(clamp(H*.595+(v.y-2.25)*this.u*.135,H*.22,H*.83))
    if(!k)rect(c,0,0,W,H,'#000')
    else if(k===1){
      for(let n=0;n<P.sky.length;n++)rect(c,0,n*horizon/6,W,horizon/6+1,P.sky[n])
    }else{
      const g=c.createLinearGradient(0,0,0,horizon)
      P.sky.forEach((color,j)=>g.addColorStop(j/(P.sky.length-1),color))
      c.fillStyle=g;c.fillRect(0,0,W,H)
    }
    for(const [x,y,d,b] of this.stars){
      if(k&&y>.57)continue
      const n=(x*W-v.x*.124+W*2)%W,m=y*horizon
      if(!k&&s.phase==='start'&&m>H*.087&&m<H*.418&&Math.abs(n-W*.5)<Math.min(W*.47,H*.525))continue
      if(sin(t*1.3+d)>.12||b>.54)rect(c,n,m,1,1,k?'#ffefcf':'#fff')
      if(b>.953&&sin(t*1.3+d)>.81)star(c,n,m,k?3:2,P.rays)
    }
    const sunX=I(W*.774-v.x*this.u*.016),sunY=I(horizon*(k?.6:.42))
    if(k){
      const R=I(H*(k===2?.108:.117))
      if(k===2)for(let a=5;a>=1;a--){c.globalAlpha=.06;circle(c,sunX,sunY,R*(1+a*.38),'#ffedab')}
      c.globalAlpha=1;circle(c,sunX,sunY,R,P.sun)
      if(k===1)for(let a=1;a<=5;a++)rect(c,sunX-R,sunY+R*.19*a,R*2+1,1,'#f9ad68')
      const co=((v.x*.44+t*1.33)%1024+1024)%1024
      for(let i=-1;i<3;i++)c.drawImage(this.cloud,I(i*1024-co),I(.014*H),1024,I(horizon*.86))
    }else{
      const R=I(Math.min(W*.057,H*.058)),intro=s.phase==='start'
      const mx=intro?I(W*.867):sunX,my=intro?I(H*(v.aspect<1?.103:.225)):sunY
      circle(c,mx,my,R,'#fff')
      circle(c,mx-R*.44,my-R*.21,R*.94,'#000')
    }
    if(k||s.phase!=='start'){
      for(let i=k?0:1;i<(k?4:2);i++){
        const speed=[.045,.11,.225,.34][i],offset=v.x*U*speed
        const Hh=I(H*(k?(k===2?.78:.88):.46))
        const w=I(Hh*4.45)
        const l=I(horizon+H*(i-2)*.032)
        for(let x=-((offset%w+w)%w)-w;x<W;x+=w)c.drawImage(this.hills[i],I(x),l-Hh,w,Hh+2)
      }
    }
    const seaTop=k?horizon:clamp(sy,0,H-1)
    if(k){
      for(let i=0;i<4;i++)rect(c,0,seaTop+(H-seaTop)*i*.25,W,(H-seaTop)*.25+1,P.water[i])
      if(k===1)for(let a=-3;a<=25;a++){
        let x=I(a*171+86-v.x*U*.31), y=seaTop+I(3*sin(a*21))
        if(x<-90||x>W+90)continue
        if(a%3===1){
          const col=P.peaks[3]
          rect(c,x-11,y-42,22,43,col);rect(c,x-32,y-15,64,15,col)
          for(let n=-5;n<=5;n++)rect(c,x+n*6,y-17-Math.abs(n%3)*5,4,17+Math.abs(n%3)*5,col)
          for(let n=0;n<3;n++)rect(c,x-6+5*n,y-32,2,5,P.spark)
          line(c,x,y-57,x,y-42,col);rect(c,x,y-56,11,5,'#fa6148')
        }
      }
    }
    const rnd=seedRandom(1347)
    for(let n=0;n<(k?560:72);n++){
      const x=((rnd()*W*2+t*(.4+rnd()*2)-v.x*U*.48)%W+W)%W
      const z=rnd(),y=seaTop+(H-seaTop)*z
      const light=k&&Math.abs(x-sunX)<H*(.016+rnd()*.19)
      let col=k?(light?P.sun:P.water[I(rnd()*2)]):'#fff'
      rect(c,x+sin(n+t*2)*3,y,1+rnd()*11*(k?1:.48),1,col)
    }
    if(k===2){
      lightWaves(c,W,H,seaTop,sunX,t,P)
      this.harbour.paint(c,t,v,W,H,seaTop,U,P)
    }
    if(k){
      for(let a=0;a<7;a++){
        const x=((t*(10+a)+W*3-16*a-v.x*U*.27)%(W+122)+(W+122))%(W+122)-44
        const y=I(H*.25+6*sin(t*.66+a*.46)+4*a),flap=I(3*sin(t*5+a))
        line(c,x-4,y-flap,x,y,P.peaks[3]);line(c,x,y,x+4,y-flap,P.peaks[3])
      }
    }
    if(s.rise>0){pixelWhale(c,s,k,X,Y,U,P);homeLights(c,s,k,X,Y,U,P)}
    if(k)for(const [xx,yy,r] of [[107.1,.71,3.8],[179.3,1.18,4.55],[268.1,4.82,5.14]]){
      if(X(xx+r)<0||X(xx-r)>W)continue
      const a=xx===179.3?s.mill*3.4+s.wheelAngle:t*.31
      waterwheel(c,k,X(xx),Y(yy),U*r*.83,a,P)
    }
    if(k)for(const [x,y] of [[34,0],[60,2.7],[70,4.38],[80,1.08],[91,1.35],[119,.35],[137,.7],[160,1.05],[207,.5],[225,.5],[246,5.6],[267,7.1]]){
      if(X(x)<-120||X(x)>W+120)continue
      const r=seedRandom(x)
      for(let i=0;i<6;i++){
        const xx=X(x)+i*16-29,yy=Y(y)+4,h=U*(1+r()*2.1)
        pine(c,xx,yy,h,P,k,2*sin(t*1.4+i),r)
      }
    }
    for(const [l,r,target] of windZones)if(X(r)>0&&X(l)<W){
      for(let a=0;a<23;a++){
        const val=(t*(.31+(a%4)*.036)+a*.34)%1,x=X(lerp(l,r,(a*.61)%1)),y=Y(target-7.7+val*8.7)
        rect(c,x+sin(a+t)*4,y,1,U*.3,k?'#adffed':'#fff')
      }
    }
    for(const p of lands){
      if(X(p.r)<-20||X(p.l)>W+20)continue
      const home=p.i===0||p.kind==='box',y=Y(levelY(p,t,s.mill)+(home?s.carryHeight:0)),x=X(p.l),w=X(p.r)-x
      const plank=['raft','dock','loft','lift'].includes(p.kind)
      if(p.kind==='box'){
        beacon(c,s,k,X,Y,U,P)
      }else if(plank){
        rect(c,x,y,w,U*.38,k?P.bridge[0]:'#fff')
        if(k){
          const count=Math.ceil(p.w/.58)
          for(let n=0;n<count;n++){
            rect(c,x+n*w/count,y,w/count-1,U*.22,P.bridge[1]);rect(c,x+n*w/count,y,w/count-1,2,P.bridge[2])
          }
          for(let side of [0,1])rect(c,x+w*side-2,y-4,4,U*.65,P.bridge[1])
        }
      }else{
        const tile=this.tiles[p.i]
        const lift=p.i===0?s.rise:0
        const scale=(1-.66*lift)*U/this.u
        const tileY=I(y-6*scale)
        const tileH=I(tile.height*scale)
        if(k&&lift<.15&&tileY+tileH>sy+U){
          const cut=Math.max(1,I(sy+U-tileY))
          c.drawImage(tile,0,0,tile.width,tile.height*cut/tileH,x,tileY,w,cut)
        }else c.drawImage(tile,x,tileY,w,tileH)
        if(k===2)plantBed(c,x,y,w,U,p,t,P)
        if(k){
          const r=seedRandom(592*p.i+2)
          for(let a=0;a<p.w*(k===2?1.1:1.9);a++){
            const dx=x+I(r()*w),h=I(r()*U*.42),swing=sin(a+t*2)
            line(c,dx,y-1,dx+swing,y-h,P.grass[1]);if(r()>.46)rect(c,dx+swing-1,y-h,3,2,r()>.46?'#ff525e':'#fff3b4')
          }
        }
      }
    }
    if(k&&sy<H&&sy>=-4){
      for(const p of lands){
        if(p.kind==='loft'||p.kind==='box'||p.kind==='raft'||p.i===0&&s.rise>.1)continue
        const x=X(p.l),w=X(p.r)-x
        if(x>W||x+w<0)continue
        const r=seedRandom(622+p.i*13)
        for(let i=0;i<11;i++){
          const v=I(.12*i*U)
          c.globalAlpha=.11+i*.079
          rect(c,x,sy+v,w,I(U*.125)+1,P.water[clamp(Math.floor(4*(sy+v-seaTop)/(H-seaTop)),0,3)])
        }
        c.globalAlpha=1
        for(let n=0;n<p.w*6;n++){
          let dx=r(),yy=sy+sin(dx*19+t*1.63)*2+I(r()**3*5)
          rect(c,x-3+dx*w,yy,2+r()*U*.31,1,k===2?'#b3faf1':'#84c5fd')
        }
      }
    }
    for(let b of beacons)if(X(b)>-50&&X(b)<W+50)gate(c,X(b),Y(terrain(b,t)),U,k,t,P)
    for(const q of [...trials,...lessons]){
      if(X(q.x)<-50||X(q.x)>W+50)continue
      const y=Y(q.y),x=X(q.x),u=U*.35
      rect(c,x-1.17*U,y-2,2.34*U,3,k?P.sun:'#fff')
      if(trials.includes(q)?s.gates>>q.key&1:q.key===3&&s.wheel)continue
      const yy=y-U*(1.01+.09*sin(t*4)),d=q.key===3?-1:1
      for(let i=0;i<(q.key===1?2:1);i++){
        line(c,x-u,yy-i*6,x,yy-d*u-i*6,P.sun,2);line(c,x+u,yy-i*6,x,yy-d*u-i*6,P.sun,2)
      }
    }
    const gx=X(282),gy=Y(6.68+s.chimes*6.4)
    if(s.chimes<.95){
      rect(c,gx-U*.45,gy-U*6,U*.9,U*6,k?P.bridge[0]:'#fff')
      for(let n=0;n<16;n++)rect(c,gx-U*.45,gy-U*n*.38,U*.9,1,k?P.bridge[2]:'#000')
    }
    if(X(BELL)>-130&&X(BELL)<W+130){
      const b=P.bridge,xx=X(BELL),yy=Y(6.68)
      for(let d of [-1,1])rect(c,xx+d*U*1.5-3,yy-U*5,6,U*5,b[0])
      rect(c,xx-U*2,yy-U*5,U*4,6,b[0])
      circle(c,xx,yy-U*3.5,.91*U,P.spark)
      rect(c,xx-U*.89,yy-U*3.5,U*1.78,U*1.36,P.spark)
      rect(c,xx-U*1.18,yy-U*2.14,U*2.36,U*.23,P.sun)
      circle(c,xx,yy-U*1.84,.26*U,P.sun)
    }
    for(const item of secretData){
      if(s.stars>>item.i&1||X(item.x)<-22||X(item.x)>W+22)continue
      const x=X(item.x),y=Y(item.y+sin(t*3)*.12+(item.i===0?s.carryHeight:0))
      star(c,x,y,U*.48,P.spark)
      for(let j=0;j<4;j++)rect(c,x+cos(t*2+j*1.57)*U*.58,y+sin(t*2+j*1.57)*U*.55,1,1,P.spark)
    }
    for(let b of s.bursts){
      const a=(t-b.t),f=seedRandom(b.seed)
      for(let i=0;i<b.n;i++){
        const life=.35+f()*.7
        if(a>life)continue
        const m=b.kind==='dust'?.5:1,xd=(f()-.5)*6*a*m,yd=(f()*6.5*a-a*a*6)*m
        rect(c,X(b.x+xd),Y(b.y+yd),2-a,2-a,b.kind==='spark'?P.spark:P.sun)
      }
    }
    const h=s.hero
    if(h.feet>=0&&s.sink<=0&&k){
      c.globalAlpha=.54
      rect(c,X(h.x)-U*.44,Y(h.y),.88*U,Math.max(1,.061*U),P.stones[0])
      c.globalAlpha=1
    }
    if(s.sink<=0)heroSprite(c,s,k,X,Y,U,this.sprite)
    if(k===2){
      for(let i=0;i<28;i++){
        const x=((i*151-v.x*U*.88+t*9+sin(i+t*.55)*22)%W+W)%W,y=H*(.39+.48*((i*.618)%1))+sin(t*.89+i*5)*17
        c.globalAlpha=.54+.31*sin(i+t*2)
        rect(c,x,y,i%3?1:2,1,i%3?'#fffdb2':'#feab76')
      }
      c.globalAlpha=1
      if(s.rise<.35&&v.zoom<=1.59)this.reeds(c,W,H,t,v.x*U)
    }
    return this.canvas
  }
}
