import {section,mouth} from './silhouette.js'
import {clamp,lerp,smooth,seedRandom,SQUARE,BOX} from './world.js'
import {rect,poly,line,circle,star} from './ink.js'
const {abs,max,min,round:I,sin,cos,PI}=Math

export function pixelWhale(c,s,k,X,Y,U,P){
  const t=s.time,a=t*.9+sin(t*.34)*.21,dy=s.carryHeight-4.45*(1-smooth((s.t-1)/2.7))
  const wave=x=>sin(a+x*.143)*3.7*clamp((-x-1.2)/15.4,0,1)**2
  const body=k?'#142945':'#fff',bright=k?k===2?'#397f93':'#425fa9':'#fff',shadow=k?'#0d1a36':'#000'
  const belly=k?k===1?'#959ade':'#86babe':'#fff',glow=k?'#9ffff8':'#000'
  const tail=Y(dy-3.47+wave(-16.55)),motion=cos(a-2.42)*1.56
  for(let side of [-1,1]){
    const end=tail-(motion+2.18*side+.72)*U
    poly(c,[X(-15.6),tail,X(-16.8),tail-side*1.21*U,X(-19.4),end+.26*side*U,X(-22.5),end,X(-20.1),end+1.36*side*U,X(-18),tail+side*.46*U],body)
    line(c,X(-18),tail+side*.46*U,X(-21.85),end+.22*U*side,bright,max(1,I(.12*U)))
  }
  const width=c.canvas.width,L=X(-17.6),R=X(16.3)
  for(let n=max(0,L);n<=min(width,R);n++){
    let x=lerp(-17.6,16.3,(n-L)/(R-L))
    const [,y,r]=section(x),m=Y(dy+y+wave(x)),h=r*U,stop=I(m+h)
    const b=I(m+h*(.37+.08*sin(x*.52)+.028*cos(x*5.6)))
    rect(c,n,m-h,1,stop-I(m-h)+1,body)
    if(k){
      rect(c,n,m-h,1,.23*h,bright)
      if(k===2)rect(c,n,m-h*.81,1,.21*h,'#204862')
      rect(c,n,m-h*.98,1,1+.07*h,'#a8d2b7')
      rect(c,n,m+h*.22,1,.63*h,shadow)
    }
    if(x>-13){
      rect(c,n,b,1,stop-b,belly)
      if(k===2)rect(c,n,stop-h*.17,1,h*.16,'#4c7596')
      if(x>4.34&&k===2)for(let j=0;j<6;j++){
        const q=2.14+j*.128
        rect(c,n,m-h*cos(q),1,max(1,h*.012),'#516686')
      }
      if(!k)rect(c,n,b,1,1,'#000')
    }
    if(x>6.62)rect(c,n,m-h*cos(mouth(x)),1,max(1,U*.115),k?'#070e1c':'#000')
    rect(c,n,stop-1,1,1,shadow)
  }
  const r=seedRandom(4407)
  if(k)for(let i=0;i<(k===1?113:353);i++){
    const x=r()*29-14.6,a=1.09+.26*cos(x*1.37)+(r()-.5)*.63
    if(X(x)<0||X(x)>width)continue
    let [,y,h]=section(x)
    const u=max(1,U*(.025+r()**5*.08)),v=Y(dy+y+wave(x)+h*cos(a))
    rect(c,X(x),v,u,u,i%9?i%3?'#306381':glow:'#fffbb3')
  }
  let m=Y(dy-5.1),v=Y(dy-10.98+1.07*sin(a*1.21+2.14))
  poly(c,[X(4.03),m,X(1.05),m+U*.52,X(-1.45),v-1.5*U,X(-5.02),v,X(-2.12),v-.04*U,X(1.06),v-1.43*U,X(3.26),m+2.72*U],k?bright:'#000')
  poly(c,[X(4.08),m,X(2.73),m,X(-.29),v-2.15*U,X(-4.68),v-.12*U,X(-1.72),v-.43*U,X(.84),v-1.8*U,X(3.3),m+2*U],body)
  line(c,X(-4.74),v,X(-.85),v-U*.61,belly,max(1,.14*U))
  const ex=X(6.91),ey=Y(dy-3.81)
  const radius=max(2,.286*U)
  if(abs(ex-width/2)<width/2+radius*2){
    const open=smooth((s.t-3.62)/1.35)*(1-.93*max(0,sin(t*.89))**150)
    c.save();c.translate(ex,ey);c.scale(1,max(.13,open))
    circle(c,0,0,radius*1.42,bright);circle(c,0,0,radius*1.29,shadow)
    circle(c,0,0,radius,P.spark);circle(c,0,0,radius*.69,'#020d21')
    if(k===2&&U>30)for(let i=0;i<18;i++){
      const theta=i*PI/9
      rect(c,cos(theta)*radius*.82,sin(theta)*radius*.82,radius*.12,radius*.12,i%2?'#cc6538':'#fff3a5')
    }
    circle(c,-radius*.2,-radius*.28,radius*.22,'#fff')
    c.restore()
  }
  const anchors=[[-10.7,1.6],[-7,1.12],[-3.6,1.48],[.11,1.13],[3.65,1.22]]
  for(const [i,[x,a]] of anchors.entries())if((s.stars>>i&1)&&s.t>=5.11+i*.55){
    let [,y,h]=section(x),py=Y(dy+y+wave(x)+h*cos(a))
    if(X(x)<-U||X(x)>width+U)continue
    star(c,X(x),py,U*.58,P.spark,k?P.sun:'#000')
  }
}
export function homeLights(c,s,k,X,Y,U,P){
  const f=smooth((s.t-1.13)/1.97)
  if(f===0)return
  const b=P.bridge
  for(let j=0;j<4;j++){
    const x=X(-1.95+j*1.16),g=Y(s.carryHeight),h=U*(1.13+sin(61*j)*.16)*f,d=I(U*.49),y=g-I(h)
    if(x<-U||x>c.canvas.width+U)continue
    rect(c,x-d,y,d*2,h,k?'#371e3d':'#fff')
    rect(c,x-d,y,d*.46,h,k?'#72334b':'#fff')
    rect(c,x+d*.48,y-h*.65,d*.31,h*.66,k?b[0]:'#fff')
    rect(c,x+d*.45,y-h*.69,d*.4,h*.16,k?b[2]:'#fff')
    for(let i=0;i<d*1.27;i++){
      let w=I(i*1.04)
      rect(c,x-w,y+f*(i-d*1.27),w*2+1,1,k?b[1]:'#fff')
      if(k===2)rect(c,x-w,y+f*(i-d*1.27),max(1,w*.3),1,'#e9643e')
      if(k)rect(c,x+w,y+f*(i-d*1.27),1,1,b[2])
    }
    if(f>.51){
      rect(c,x-d*1.18,y,d*2.36,max(1,h*.08),k?b[0]:'#000')
      for(let n of [-1,1]){
        const u=x+n*d*.52
        for(let m=0;m<2;m++){
          rect(c,u-d*.18,y+h*(.19+m*.42),max(1,d*.36),max(1,h*.22),k?P.sun:'#000')
          if(k===2&&d>18)line(c,u,y+h*(.19+m*.42),u,y+h*(.41+m*.42),b[0])
        }
      }
      rect(c,x-.13*d,g-h*.4,d*.26,h*.4,k?b[1]:'#000')
      if(k===2){
        rect(c,x-d*.2,y-h*.24,d*.37,h*.18,P.spark)
        if(j%2===0)for(let n=0;n<4;n++){
          const s0=(s.time*.53+n*.25)%1
          c.globalAlpha=(1-s0)*.5
          circle(c,x+d*.59+s0*d*.57,y-h*(.76+s0),max(1,d*(.095+s0*.29)),'#ffe6bf')
        }
        c.globalAlpha=1
      }
    }
  }
  const y=Y(s.carryHeight)
  for(let j=0;j<=26;j++){
    const u=j/26,py=y-U*f*(1.64-.94*sin(u*PI))
    const x=X(1.54+u*3.18)
    if(j)line(c,X(1.54+(u-1/26)*3.18),y-U*f*(1.64-.94*sin((u-1/26)*PI)),x,py,k?b[0]:'#fff')
    if(j%3===1)circle(c,x,py+1,max(1,.042*U),P.spark)
  }
}
export function beacon(c,s,k,X,Y,U,P){
  const t=s.time,y=Y(BOX+s.tower+s.carryHeight),x=X(SQUARE-BOX/2),w=X(SQUARE+BOX/2)-x,b=P.bridge,h=s.tower*U
  const cx=X(SQUARE)
  if(h>.04){
    const foot=Y(s.carryHeight)
    for(let j=0;j<h;j++){
      const q=j/h,v=I(U*(.93-.35*q)),m=foot-j
      rect(c,cx-v,m,2*v+1,1,k?I(q*9)%3?'#ffdea1':'#ab3847':'#fff')
      if(k)rect(c,cx+.35*v,m,v*.65,1,I(q*9)%3?'#a46e69':'#772e4a')
    }
    for(let i=0;i<23;i++){
      const u=cos(i*.378),v=foot-h*i/30
      if(sin(i*.378)<0)continue
      rect(c,cx+u*1.18*U-U*.29,v,U*.63,max(1,h*.017),k?b[0]:'#000')
      rect(c,cx+u*1.37*U,v-h*.14,max(1,h*.01),h*.14,k?b[2]:'#000')
    }
    const a=foot-h*.81
    rect(c,cx-.72*U,foot-h,1.44*U,h*.24,P.sun)
    for(let i=-3;i<=3;i++)rect(c,cx+i*.23*U,foot-h,max(1,.044*U),h*.24,k?b[0]:'#000')
    rect(c,cx-.98*U,foot-.76*h,1.96*U,h*.042,k?b[0]:'#fff')
    c.globalAlpha=k?.29:.14
    for(let dir of [-1,1]){
      const l=cos(t*.91)*U*dir*21
      poly(c,[cx,a,cx+l,a-abs(l)*.17,cx+l,a+abs(l)*.074],P.sun)
    }
    c.globalAlpha=1
  }
  rect(c,x,y,w,w,k?P.stones[0]:'#fff')
  if(k){
    for(let i=1;i<=5;i++){
      const m=I(i*w*.042)
      rect(c,x+m,y+m,w-2*m,w-2*m,[b[1],b[2],b[0],b[1],P.stones[1]][i-1])
    }
    star(c,cx,y+w/2,w*.27,P.spark,s.phase==='home'||h>0?'#fff':b[2])
    for(let i=0;i<4;i++)rect(c,x+(i%2?w*.86:w*.085),y+(i<2?w*.085:w*.86),max(1,w*.06),max(1,w*.06),P.sun)
    for(let i=0;i<5;i++)if(s.stars>>i&1)rect(c,cx+w*(i-2)*.121,y+w*.903,max(1,w*.044),max(1,w*.055),P.sun)
  }else if(h>0)star(c,cx,y+w*.5,U*.55,'#000','#000')
}
