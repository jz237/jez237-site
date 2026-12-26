import {tint,lathe} from './forms.js'
import {Hardware} from './hardware.js'
import {capBolt} from './instrument.js'
import {lightGlass} from './fresnel.js'
const {sin,cos,PI,sqrt}=Math,TAU=PI*2
const brass='#efb960',brass2='#ca8333',bronze='#915a3d',iron='#483537',deep='#192e32',red='#be3827'
const ivory='#fff0ca',ochre='#e4a745',teal='#30635d'

function compass(b,sign){
  const y=.774
  const post=(r,h,offset,c,m='copper')=>b.add('pipe_56',m,c,0,y,sign*offset,r,h,r,PI/2)
  const ring=(d,w,z,c)=>b.add('crown_54_'+w+'_8','copper',c,0,y,z*sign,d,d,d)
  b.add('tile','copper',bronze,0,y,.751*sign,1.288,1.288,.064)
  b.add('cube','enamel',deep,0,y,.78*sign,1.186,1.186,.028)
  post(1.094,.071,.804,bronze)
  post(1.041,.066,.816,brass)
  post(.946,.062,.832,deep,'enamel')
  post(.792,.028,.856,teal,'enamel')
  ring(1.068,.017,.821,brass)
  ring(.951,.013,.852,iron)
  ring(.761,.021,.868,brass)
  ring(.697,.008,.874,brass)
  for(let j=0;j<48;j++){
    const a=j/48*TAU,major=j%4===0
    const r=major?.43:.446
    b.box('copper',major?ivory:brass,r*sin(a),y+r*cos(a),sign*.869,major?.023:.012,major?.076:.034,.013,0,0,-a)
  }
  for(let j=0;j<8;j++){
    let a=TAU*j/8
    const v=(r,d,h)=>[r*sin(a+d),y+r*cos(a+d),sign*h]
    const e=v(j%2?.273:.339,0,.879),mid=v(.134,0,.932)
    const p=v(.139,-.45*sign,.88),q=v(.139,.45*sign,.88)
    b.face('copper',j%2?bronze:brass,e,p,mid)
    b.face('copper',j%2?brass2:ivory,e,mid,q)
  }
  post(.356,.088,.913,bronze)
  ring(.351,.046,.949,brass)
  b.add('tile','lit',tint('#ffb63a',3.82),0,y,sign*.969,.228,.228,.048,0,0,PI/4)
  b.add('cube','copper',deep,0,y,.999*sign,.132,.132,.022,0,0,PI/4)
  b.add('orb_16_10','lit',tint('#ffe590',5.9),0,y,1.018*sign,.115,.115,.061)
  for(let side of [-1,1])for(let dir of [-1,1]){
    const x=.535*side,z=.83*sign,r=y+.535*dir
    b.add('pipe_10','copper',brass,x,r,sign*.809,.083,.047,.083,PI/2)
    b.box('copper',iron,x,r,z+.004*sign,.047,.009,.006,0,0,dir*side*.76)
    b.box('copper',brass,x*.816,r,.805*sign,.064,.067,.019,0,0,PI/4)
  }
}

// The square always occupies the collision box. It turns into the counterweight
// and gallery roof as the hidden watch mechanism rises out of the ground.
export function navigator(w,parent){
  const b=new Hardware(w)
  b.add('tile','copper',brass2,0,.778,0,1.483,1.425,1.482)
  for(let side of [-1,1]){
    compass(b,side)
    b.box('enamel',teal,side*.755,.76,0,.05,1.166,1.17)
    for(let j=0;j<9;j++){
      const z=(j-4)*.114
      b.box('copper',brass,side*.787,.77,z,.047,1.013,.03)
      for(let k of [-1,1])b.add('orb_8_5','copper',brass,side*.793,.77+k*.461,z,.032,.034,.033)
    }
    for(let d of [-1,1]){
      const x=.683*side,z=.687*d
      b.add('pipe_16','copper',brass,x,.78,z,.132,1.28,.132)
      for(const j of [0,.071,1.104,1.185])b.add('pipe_16','copper',bronze,x,.183+j,z,.165,.042,.165)
    }
  }
  for(const [y,size,h,c] of [[.058,1.627,.099,brass],[.113,1.59,.04,bronze],[.15,1.535,.032,brass],
    [1.405,1.562,.065,brass2],[1.452,1.641,.04,bronze],[1.492,1.668,.063,brass]]){
    b.add('tile','copper',c,0,y,0,size,h,size)
  }
  for(let s of [-1,1])for(let j=-4;j<=4;j++)
    b.add('pipe_10','copper',j%3?brass2:brass,j*.175,1.49,.831*s,.034,.015,.034,PI/2)
  // Make a real walking surface under the keeper.
  b.add('tile','enamel',deep,0,1.525,0,1.53,.02,1.53)
  b.add('pipe_64','copper',brass,0,1.534,0,1.421,.017,1.421)
  b.add('pipe_64','enamel',teal,0,1.541,0,1.297,.012,1.297)
  for(const d of [.44,.528,.918,1.15,1.292,1.415])
    b.add('crown_66_0.006_5','copper',brass,0,1.548,0,d,d,d,PI/2)
  for(let j=0;j<40;j++){
    const a=j*TAU/40
    b.box('copper',brass,.516*sin(a),1.548,.516*cos(a),.016,.006,j%5?.052:.127,0,a)
    if(j%2===0)b.add('pipe_8','copper',iron,.682*sin(a),1.542,.682*cos(a),.023,.011,.023)
  }
  for(let s of [-1,1])for(let d of [-1,1]){
    b.box('copper',brass,s*.616,1.535,d*.616,.18,.023,.18,0,PI/4)
    b.add('pipe_6','copper',iron,s*.621,1.545,d*.618,.05,.019,.05)
  }
  b.flush(parent)
}

function stairs(b){
  const n=29,step=TAU*1.316/n
  const start=PI*.683,top=2.857
  const angle=j=>start+j*step
  const point=(i,r,dy=0)=>[r*cos(angle(i)),i/n*top+dy,r*sin(angle(i))]
  const track=(i,r,dy,key,color,thick)=>b.beam(key,color,point(i,r,dy),point(i+1,r,dy),thick,'pipe_9')
  for(let i=0;i<n;i++){
    const a=angle(i)
    const lumber=i%2?'#deae7a':'#efbe84'
    const r=.935-.28*i/n,outer=1.522-.138*i/n
    const mid=(r+outer)/2
    const xyz=point(i,mid)
    // Trapezoidal treads follow the cone. Five surfaces, a metal nosing and
    // two brackets prevent disconnected stairs when seen from underneath.
    const p=(u,d)=>point(i+u,d,.013-u*top/n)
    const A=p(-.51,r-.04),B=p(.55,r-.04),C=p(.55,outer),D=p(-.51,outer)
    b.face('siding',lumber,A,B,C);b.face('siding',lumber,A,C,D)
    b.box('siding',lumber,xyz[0],xyz[1]-.019,xyz[2],outer-r+.053,.052,.341,0,-a)
    b.beam('copper',iron,A,D,.026)
    b.beam('copper',brass2,C,D,.034)
    if(i%2===0){
      b.beam('copper',bronze,point(i,outer-.031,-.014),point(i,r-.03,-.291),.057)
      b.beam('copper',teal,point(i,outer,-.027),point(i,outer,.484),.043,'pipe_10')
      b.add('orb_9_6','copper',brass,...point(i,outer,.479),.074,.071,.075)
      for(let k of [.043,.352])b.add('pipe_8','copper',brass2,...point(i,outer,k),.065,.053,.061)
    }
    for(const dy of [.189,.469]){
      const thickness=dy>.4?.051:.021
      const r=1.522-.138*i/n,t=1.522-.138*(i+1)/n
      b.beam('copper',dy>.4?brass:bronze,point(i,r,dy),point(i+1,t,dy),thickness,'pipe_10')
    }
  }
  for(let i=0;i<n;i++)track(i,1.083,-.084,'copper',bronze,.092)
}
function masonry(b){
  const n=15
  for(let i=0;i<n;i++){
    const rr=i=>.95-.304*i/n
    const bottom=.008+2.754*i/n,top=.008+2.754*(i+1)/n
    const r=rr(i),s=rr(i+1)
    const g=lathe([[r-.017,bottom],[r,bottom+.014],[s,top-.008],[s-.016,top]],44)
    const paint=i>=6&&i<10?red:i===0?bronze:ivory
    b.add(g,'whitewash',tint(paint,.93+.085*cos(i*9.2)),0,0,0)
    if(i%4===2||i===0){
      const ring=rr(i)+.041
      b.add('pipe_44','copper',i===0?iron:teal,0,bottom+.033,0,ring*2,.068,ring*2)
      b.add('pipe_44','copper',brass2,0,bottom+.059,0,ring*2+.014,.019,ring*2+.014)
    }
  }
  // Spare ports in the masonry, backed with amber glass.
  for(let i=0;i<4;i++){
    const a=PI*.5*i,y=.878+.841*(i%3),r=.978-y*.111
    const u=sin(a),v=cos(a)
    b.add('pipe_20','copper',iron,u*r,y,v*r,.442,.084,.442,PI/2,0,-a)
    b.add('crown_28_0.092_6','copper',brass2,u*(r+.037),y,v*(r+.037),.349,.349,.349,0,a,0)
    b.add('orb_20_12','lit',tint('#ffbb39',1.9),u*(r+.046),y,v*(r+.046),.277,.276,.069,0,a)
    for(let j=0;j<2;j++)b.box('copper',bronze,u*(r+.081),y,v*(r+.081),.314,.019,.025,0,a,j*PI*.5)
  }
}
function balcony(b){
  for(let [r,y,h,c] of [[.787,2.535,.118,teal],[.91,2.616,.081,bronze],[1.06,2.68,.085,brass2],
    [1.16,2.762,.107,teal],[1.201,2.819,.048,bronze],[1.21,2.86,.032,brass],
    [.834,2.921,.101,deep],[.797,3,.055,brass2],[.694,3.051,.069,iron],
    [.62,3.097,.047,brass],[.607,3.134,.035,teal],
    [.633,4.044,.048,brass],[.762,4.105,.085,teal],[.87,4.158,.056,bronze]]){
    b.add('pipe_52','copper',c,0,y,0,r*2,h,r*2)
  }
  for(let i=0;i<14;i++){
    const a=(i+.5)*TAU/14,point=(r,y)=>[sin(a)*r,y,cos(a)*r]
    b.beam('copper',bronze,point(.656,2.383),point(1.1,2.71),.093,'pipe_10')
    b.add('orb_9_6','copper',brass,...point(1.172,2.76),.052,.052,.052)
    for(let r of [.69,1.17]){
      const h=r<1?1.062:.414,y=r<1?3.006:2.867
      if(r>1&&i===6)continue
      b.add(r<1?'pipe_18':'pipe_10','copper',r<1?'#9b683f':bronze,...point(r,y+h*.5),.033,h,.033)
      for(let yy of [y+.026,y+h-.043])
        b.add('pipe_10','copper',brass2,...point(r,yy),.062,.084,.062)
    }
    for(let y of [3.169,3.598,4.017]){
      b.add('tile','copper',bronze,...point(.603,y),.039,.027,.178,0,a)
      b.add('cube','copper',brass2,...point(.613,y+.014),.018,.007,.135,0,a)
      if(y<3.3||y>4.)continue
      // Split clamp with an enamel insulator, brass ferrules and a
      // domed slotted screw facing out from the gallery.
      b.add('pipe_18','enamel',deep,...point(.69,y),.051,.086,.051)
      b.add('pipe_18','copper',brass2,...point(.69,y),.059,.054,.059)
      for(const s of [-1,1]){
        b.add('pipe_18','copper',brass,...point(.69,y+s*.036),.058,.009,.058)
        b.add('crown_18_0.072_5','copper',brass2,...point(.69,y+s*.071),.036,.036,.036,PI/2)
        b.add('pipe_16','copper',iron,...point(.69,y+s*.281),.037,.011,.037)
        b.add('pipe_16','copper',brass,...point(.69,y+s*.293),.041,.014,.041)
        b.add('cube','copper',brass2,...point(.528,y+s*.008),.063,.006,.029,0,a)
      }
      b.add('pipe_16','copper',iron,...point(.721,y),.046,.014,.046,PI/2,0,-a)
      b.add('crown_32_0.038_8','copper',brass,...point(.728,y),.043,.043,.046,0,a)
      capBolt(b,...point(.72,y),1,.034,.36+.53*sin(i*7.11),a)
      b.add('pipe_18','copper',brass,...point(.568,y+.019),.019,.008,.019)
    }
  }
  for(let [r,y,t,c] of [[1.172,3.118,.004,bronze],[1.172,3.277,.009,brass],[.68,3.144,.018,brass],
    [.68,4.02,.012,brass],[.526,3.598,.005,bronze],[.522,3.609,.0027,brass],[.522,3.587,.0027,brass],[.553,4.014,.033,teal],[.543,3.173,.027,brass2]]){
    b.add('crown_54_'+t+'_6','copper',c,0,y,0,r*2,r*2,r*2,PI/2)
  }
}
export function tower(w,parent){
  const b=new Hardware(w)
  masonry(b);stairs(b);balcony(b)
  b.flush(parent)
  lightGlass(w,parent)
}
