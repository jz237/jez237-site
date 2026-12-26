// Hand-placed, integer-pixel details for the painted coast.
import {lerp,seedRandom,clamp} from './world.js'
import {sheet,rect,circle,line,star,poly} from './ink.js'
const {round:I,abs,min,max,PI,sin,cos}=Math

function arch(c,x,y,w,h){
  let r=I(w*.39)
  for(let n=-w/2;n<w/2;n++){
    let hole=abs(n)<r
    const v=hole?h-I(Math.sqrt(r*r-n*n)):h+26
    rect(c,x+n,y,1,v,'#474a75')
    if(hole)rect(c,x+n,y+v-3,1,3,'#745679')
    else if(n>0)rect(c,x+n,y,1,v,'#785978')
    if(hole&&n%6===0)rect(c,x+n,y+v-3,1,2,'#af737d')
  }
  rect(c,x-w*.5,y-5,w,7,'#484973')
  rect(c,x-w*.5,y-5,w,1,'#f39883')
  rect(c,x-w*.5,y+1,w,1,'#9c6681')
  for(let n=0;n<w;n+=6)rect(c,x-w*.5+n,y-8,3,3,'#484973')
}
function home(c,x,y,w,h,tower,r){
  const l=x-I(w*.5),b=y-h,rh=tower?I(w*1.18):I(w*.51),nw=I(w/6)
  rect(c,l,b,w,h,'#454063');rect(c,l,b,3,h,'#a86c7d')
  rect(c,l+w-2,b,2,h,'#2f395e')
  for(let n=1;n<h/13;n++){
    rect(c,l-1,b+n*11,w+2,1,'#714b70')
    for(let i=0;i<nw;i++){
      const u=l+I(w*(i+.5)/nw),v=b+n*11-6
      rect(c,u-1,v-1,4,6,'#372d59')
      if(r()>.44){
        rect(c,u,v,2,4,r()>.4?'#ffc989':'#ffe4a1')
        rect(c,u,v+1,2,1,'#dc846b')
      }
    }
  }
  for(let n=0;n<rh;n++){
    let e=I(n*(w*.5+3)/rh)
    rect(c,x-e,b-rh+n,e*2+1,1,'#b45162')
    rect(c,x-I(e*.55),b-rh+n,e+I(e*.55)+1,1,n%4===3?'#763866':'#803f65')
    rect(c,x-e,b-rh+n,1,1,'#ff9f72')
  }
  rect(c,l-3,b,w+6,2,'#302b55')
  if(tower){
    rect(c,l-1,b+3,w+2,1,'#ec9070')
    line(c,x,b-rh,x,b-rh-13,'#343455')
    rect(c,x,b-rh-13,10,4,'#fc675a');rect(c,x+9,b-rh-12,6,3,'#b63958')
    rect(c,x,b-rh-14,2,2,'#ffd589')
  }else{
    rect(c,l+w-5,b-rh+2,3,5,'#363453')
    rect(c,l+w-6,b-rh+1,5,1,'#d78173')
  }
}
function shore(){
  const c=sheet(1140,180),r=seedRandom(9113)
  for(let a=-1;a<3;a++){
    const x=215+a*525,y=166
    for(let n=0;n<(a%2?2:3);n++)arch(c,x+39+52*n,y-44,52,28)
    for(const side of [0,1]){
      const u=x+(side?(a%2?124:166):0),v=y-(side?0:I(r()*10))
      for(let dx=-62;dx<63;dx++){
        let edge=Math.pow(abs(dx/63),1.64)
        const h=(1-edge)*(27+r()*6)
        rect(c,u+dx,v-h,1,h+19,'#294263')
        if(r()>.66)rect(c,u+dx,v-h,1,h*r()*.54,'#415579')
      }
      const count=side?3:5
      if(!side||a%2)home(c,u,v-22,side?14:22,side?36:61,true,r)
      for(let i=0;i<count;i++)home(c,u+(i-(count-1)/2)*13,v-14,I(11+r()*7),I(12+r()*13),!side&&i===1,r)
      for(let n=0;n<10;n++){
        const ix=u-39+I(r()*78),h=I(5+r()*12)
        for(let j=0;j<h;j++)rect(c,ix-I(j/4),v-9-h+j,1+2*I(j/4),1,'#263858')
      }
      for(let i=0;i<94;i++)rect(c,u-63+I(r()*126),v-10+r()*18,1+r()*8,2,r()>.85?'#567287':'#25405d')
    }
  }
  return c.canvas
}
function boat(c,x,y,k,side){
  const d=k===1?'#253580':'#383356',shade=k===1?'#ffab57':'#df6554'
  c.save();c.translate(I(x),I(y));c.scale(side,1)
  rect(c,0,-27,1,26,d)
  for(let j=1;j<=19;j++){
    let w=I(j*.64)
    rect(c,-w-1,j-23,w,1,k===1?'#ffe893':j%5===4?'#f2a573':'#ffe0a5')
    rect(c,2,j-24,w*.64,1,shade)
  }
  rect(c,0,-27,7,2,shade)
  for(let j=0;j<4;j++)rect(c,-15+j,-4+j,29-2*j,1,j===1?'#c47750':d)
  rect(c,-16,0,35,1,'#ffe6a0')
  c.globalAlpha=.42
  for(let j=0;j<6;j++)rect(c,-10+j*2,j*2+2,22-j*3,1,j>3?shade:d)
  c.restore()
}
export class Harbour{
  constructor(){this.shore=shore()}
  paint(c,t,v,W,H,horizon,U,P){
    const scale=clamp(H/366,.68,1.42),base=I(horizon+H*.011)
    const w=I(this.shore.width*scale),h=I(this.shore.height*scale)
    const dx=I(v.x*.36*U)
    c.save();c.beginPath();c.rect(0,0,W,base);c.clip()
    c.globalAlpha=.94
    for(let x=-((dx%w+w)%w);x<W;x+=w)c.drawImage(this.shore,x,I(base-h*.963),w,h)
    c.restore()
    const r=seedRandom(5305)
    for(let i=0;i<330;i++){
      let q=r(),x=I((r()*w-dx+sin(q*11+t*4)*3)%w)
      if(x<0)x+=w
      const y=base+(q**2)*h*.265
      c.globalAlpha=.45*(1-q)
      let b=I(((x+dx)%w+w)%w/scale)
      const col=b%39<4?P.sun:'#314673'
      for(let j=x;j<W;j+=w){
        c.drawImage(this.shore,b,I(171-q*58),6,1,j,y,9,2)
        if(q<.55)rect(c,j,y+2,2+8*r(),1,col)
      }
    }
    c.globalAlpha=1
    for(let i=0;i<2;i++){
      const x=((W+250)*(.41+i*.53)+t*(i?-4:5)-v.x*U*.445)%(W+250)
      boat(c,(x+W+250)%(W+250)-55,base+H*(.029+.052*i)+sin(t*1.63+i),2,i?-1:1)
    }
  }
}
export function lightWaves(c,W,H,y,X,t,P){
  // A narrow band of wind-rippled sunlight. The foreground stays readable.
  const rnd=seedRandom(300)
  const m=H-y
  if(m<1)return
  for(let i=0;i<6;i++){
    const spread=.012+i*.018
    c.globalAlpha=.108-i*.013
    poly(c,[X-H*spread*.45,y,X+H*spread*.45,y,X+H*spread,H,X-H*spread,H],P.sun)
  }
  for(let a=0;a<151;a++){
    const q=rnd(),dx=(rnd()-.5)*(.1+q*.26)+sin(t*1.5+a)*.027
    const x=X+dx*H
    c.globalAlpha=(.4+.5*Math.abs(sin(a+t*1.9)))*(1-q*.6)
    rect(c,x,y+q*m,1+rnd()*H*.053,1,rnd()>.69?'#ffc184':'#fffac1')
  }
  c.globalAlpha=1
}
function rim(c,x,y,r,b,colors,frame){
  for(let j=max(-I(r),frame.top);j<=min(I(r),frame.bottom-1);j++){
    let width=I(Math.sqrt(max(0,r*r-j*j))),n=I(Math.sqrt(max(0,(r-b)**2-j*j)))
    const col=j<-r*.7?colors[2]:j>r*.7?colors[0]:colors[1]
    c.fillStyle=col
    if(x-n>=frame.left&&x-width<frame.right)c.fillRect(x-width,y+j,width-n+1,1)
    if(x+width>=frame.left&&x+n<frame.right)c.fillRect(x+n,y+j,width-n+1,1)
  }
}
export function waterwheel(c,k,x,y,r,a,P){
  const b=k===2?['#2a223e','#7c3e48','#ef9061']:P.bridge
  const frame={left:-I(x),right:c.canvas.width-I(x),top:-I(y),bottom:c.canvas.height-I(y)}
  c.save();c.translate(I(x),I(y))
  if(k===2)c.globalAlpha=.95
  for(let i of [-1,1]){
    for(let j of [-.41,.41]){
      line(c,i*.65*r,j*r,0,r,b[0],I(r*.045),frame)
      rect(c,i*.63*r,-.51*r,.061*r,1.81*r,b[0])
      rect(c,i*.63*r,-.51*r,.024*r,1.81*r,b[1])
    }
  }
  for(let j=0;j<16;j++){
    const theta=a+PI*j/8,f=cos(theta),g=sin(theta),u=I(.86*r*f),v=I(.86*r*g)
    if(j%2===0){
      line(c,0,0,u,v,b[0],max(2,I(r*.089)),frame)
      line(c,0,0,u,v,b[1],max(1,I(r*.05)),frame)
    }
    const x1=r*f-.106*r*g,x2=r*f+.106*r*g,y1=r*g+.106*r*f,y2=r*g-.106*r*f
    line(c,u,v,x1,y1,b[0],max(1,I(r*.046)),frame)
    line(c,u,v,x2,y2,b[0],max(1,I(r*.046)),frame)
    line(c,x1,y1,x2,y2,b[0],max(2,I(r*.064)),frame)
    line(c,x1,y1,x2,y2,b[1],max(1,I(r*.047)),frame)
    line(c,x1,y1,x2,y2,b[2],1,frame)
  }
  rim(c,0,0,r*.88,r*.09,b,frame);rim(c,0,0,r*.73,r*.026,b,frame)
  for(let i=0;i<16;i++){
    const q=a+PI*i/8
    rect(c,r*.84*cos(q),r*.84*sin(q),max(1,r*.035),max(1,r*.035),P.spark)
  }
  circle(c,0,0,r*.21,b[0]);circle(c,0,0,r*.16,b[1]);circle(c,0,0,r*.095,b[2]);circle(c,0,0,r*.05,b[0])
  c.restore()
}
export function plantBed(c,x,y,w,U,p,t,P){
  const rnd=seedRandom(426+p.i*4047),n=I(p.w*.77)
  for(let j=0;j<n;j++){
    const dx=x+.4*U+I(rnd()*(w-.8*U)),h=(.17+.27*rnd())*U
    const bloom=rnd()>.53
    const f=sin(t*1.55+j*5)
    for(let i=-1;i<=1;i++){
      let a=dx+i*h*.58+f*1.7,b=y-h*(i?.64:1)
      line(c,dx,y-1,a,b,P.leaf[1],2);line(c,dx,y-2,a,b,P.leaf[3])
      for(let v of [.35,.66])for(let s of [-1,1]){
        const px=lerp(dx,a,v),py=lerp(y,b,v)
        line(c,px,py,px+s*.24*h,py-h*.15,P.leaf[2],2)
        line(c,px,py-1,px+s*.2*h,py-h*.15-1,P.leaf[4])
      }
      if(bloom){
        const col=j%3===2?'#f36d72':'#fff6bb',r=max(1,I(h*.135))
        rect(c,a-r-1,b-1,2*r+3,2,col);rect(c,a-1,b-r,2,2*r+1,col);rect(c,a-1,b,2,1,'#ffad58')
      }
    }
  }
}
