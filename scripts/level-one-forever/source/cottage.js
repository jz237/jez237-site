import {tint,C} from './forms.js'
import {seedRandom} from './world.js'
const {sin,cos,PI}=Math
const timber='#533b32',cream='#f4dabe',iron='#34515a',sill='#f1deba'
import {planter} from './windowbox.js'
const shades=['#b53729','#e8b84f','#357486','#9d3b29']
const roof=['#4c4651','#874230','#3e4b59','#694032']
const shutters=['#284b53','#387366','#883a2c','#386066']

function windowFrame(b,x,y,z,q,h,index,floor,col,r){
  const w=.172*q,height=h*.223,t=.014,blind=tint('#2f261e',r()*.31+.84)
  const base=y-height/2
  b.box('siding',blind,x,y,z,w+.038,height+.052,.037)
  const room=(index*5+col+floor+1)%3
  const lit=(index+col*2+floor*3)%8?(.59+.401*r()):.074
  b.add('plane','pane',C('#ffffff').setRGB((room+.5)/3,lit,r()*.965+.01),x,y,z+.02,w,height,1)
  for(let s of [-1,1]){
    const u=x+s*(w*.5+.01)
    b.box('siding',cream,u,y,z+.023,.022,height+.049,.035)
    b.box('siding',timber,u-s*.009,y,z+.033,.007,height+.026,.02)
    b.box('siding',cream,x,y+s*(height*.5+.011),z+.034,w+.047,.023,.034)
    b.box('siding',timber,x,y+s*height*.492,z+.034,w,.007,.025)
    const oak='#b58653',seal='#3d291f'
    const edge=x+w*.5*s
    b.box('siding',seal,edge-s*.003,y,z+.025,.007,height,.011)
    b.box('siding',oak,edge-s*.004,y,z+.028,.002,height,.009)
    b.box('siding',tint(cream,.86),u+s*.011,y,z+.041,.008,height+.034,.014)
    b.box('siding',tint(cream,1.21),u+s*.004,y,z+.043,.009,height+.031,.008)
    b.box('siding',tint(cream,.82),x,y+s*(height*.5+.021),z+.048,w+.055,.011,.015)
    b.box('siding',tint(cream,1.27),x,y+s*(height*.5+.015),z+.053,w+.061,.006,.008)
    b.box('siding',oak,x+s*.0045,y,z+.038,.002,height,.004)
    for(let dir of [-1,1]){
      const yy=y+dir*height*.434
      b.add('pipe_8','copper',iron,u+s*.004,yy,z+.0472,.004,.002,.004,PI/2)
      b.add('pipe_8','copper','#cc925d',u+s*.004,yy,z+.048,.003,.001,.003,PI/2)
      // A small outer moulding and the putty line next to the glass.
      b.box('siding',oak,x,y+s*height*.1667+dir*.0035,z+.04,w,.0013,.003)
      const ix=edge-s*.013+dir*.005
      b.box('copper','#bc813d',ix,y-.1667*height,z+.042,.004,.019,.003)
      b.add('pipe_8','copper',iron,ix,y-.1667*height+.006,z+.044,.002,.001,.002,PI/2)
    }
    if(!floor){
      const p=x+s*(w*.5+.049)
      b.box('siding',shutters[index],p,y,z+.013,.048,height+.037,.019)
      for(let j=0;j<8;j++)b.box('siding',shutters[index],p,base+height*(j+.5)/8,z+.025,.038,height*.109,.009,.35)
      for(let e of [-1,1])b.box('copper',iron,p,y+e*height*.372,z+.03,.037,.009,.008)
    }
  }
  b.box('siding',timber,x,y,z+.033,.009,height,.013)
  for(let j of [-1,1])b.box('siding',timber,x,y+j*height*.1667,z+.034,w,.008,.014)
  b.box('siding',timber,x,y-.1667*height,z+.039,w,.013,.008)
  b.box('copper','#bf812d',x,y-.1667*height,z+.045,.023,.011,.004)
  b.add('orb_9_5','copper','#dfae56',x,y-.1667*height,z+.048,.007,.007,.006)
  b.box('copper','#fdc671',x+.005,y-.1667*height+.001,z+.05,.011,.002,.003,0,0,.16)
  for(const s of [-1,1])b.add('pipe_7','copper','#523220',x+.008*s,y-.1667*height,z+.047,.0027,.002,.0027,PI/2)
  b.box('siding',tint(sill,.71),x,base-.041,z+.014,w+.059,.01,.083)
  b.box('siding',tint(sill,1.1),x,base-.015,z+.026,w+.078,.012,.102,.017)
  b.box('siding',sill,x,base-.025,z+.023,w+.071,.025,.098)
  b.box('copper',iron,x,y+height*.5+.027,z+.029,w+.064,.009,.071,.094)
  if(col!==1&&floor&&index!==2)planter(b,x,base-.036,z+.081,q,index,shutters[index])
}
function entry(b,x,y,z,q,h,index){
  const w=.216*q,H=h*.374,dy=y+.062+H*.5
  const color=shutters[index]
  b.box('siding',cream,x,dy,z,w+.057,H+.044,.064)
  b.box('siding',timber,x,dy,z+.031,w+.016,H+.008,.026)
  b.box('siding',color,x,dy,z+.047,w,H,.011)
  b.box('siding',cream,x,dy+H*.5+.028,z+.021,w+.097,.039,.118)
  b.box('copper',iron,x,dy+H*.5+.055,z+.046,w+.127,.014,.158,.08)
  for(let i of [-1,1]){
    b.box('siding',timber,x+w*.208*i,dy-H*.212,z+.058,w*.325,H*.377,.009)
    b.box('siding',color,x+w*.208*i,dy-H*.212,z+.063,w*.259,H*.34,.008)
  }
  b.box('siding',cream,x,dy+.217*H,z+.055,w*.743,.316*H,.013)
  b.add('plane','pane',C('#ffffff').setRGB(.84,.94,.42),x,dy+.217*H,z+.062,w*.658,.269*H)
  for(let i of [0,1])b.box('siding',cream,x,dy+.217*H,z+.066,i?w*.694:.009,i?.009:H*.275,.007)
  b.add('orb_8_5','copper','#ffbf54',x+.078*q,dy-.018,z+.083,.024,.024,.034)
  b.box('copper','#533923',x+.078*q,dy-.034,z+.062,.022,.067,.008)
  b.add('crown_14_0.063_4','copper','#ffcc7a',x+.078*q,dy-.05,z+.068,.013,.013,.013)
  b.box('copper','#281b18',x+.078*q,dy-.053,z+.069,.004,.009,.004)
  b.box('copper','#ce954d',x,dy-.036,z+.072,w*.351,.021,.008)
  b.box('copper','#382823',x,dy-.036,z+.077,w*.29,.012,.005)
  b.box('copper','#d39d49',x,dy-.034,z+.081,w*.281,.009,.006,.34)
  for(let s of [-1,1])b.add('orb_7_4','copper','#ffdc87',x+w*.153*s,dy-.036,z+.078,.0033,.0033,.003)
  for(let j=0;j<3;j++)b.box('paving','#d6d0bd',x,y-.013+.031*j,z+.236-j*.065,.366*q-.023*j,.048,.163)
  const u=x+.159*q,v=dy+.334*H
  b.m.siding.userData.porches[index].set(u,v,z+.098)
  b.beam('copper',iron,[u,v+.057,z-.022],[u,v+.057,z+.077],.013)
  b.add('cone_8_0.31','copper',iron,u,v+.036,z+.067,.068,.031,.068)
  for(let i=0;i<6;i++){
    const a=(i+.5)*PI/3
    b.add('pipe_5','copper',iron,u+.021*sin(a),v-.003,z+.067+.021*cos(a),.0035,.066,.0035)
  }
  for(let h of [-.026,.02])b.add('crown_15_0.04_4','copper','#ffc762',u,v+h,z+.067,.046,.046,.046,PI/2)
  b.add('pipe_12','lit',tint('#ffd06a',3.7),u,v-.004,z+.067,.039,.057,.039)
  b.add('pipe_8','copper',iron,u,v-.039,z+.067,.053,.012,.053)
}

function rooftops(b,x,top,z,q,h,r,index){
  const pitch=.85,angle=Math.atan(pitch),ridge=top+.449*q
  const front=z+.501*q,shade=roof[index]
  for(let side of [-1,1]){
    const eave=x+side*.553*q
    const tileHeight=.034*q
    b.box('siding',timber,x+side*.276*q,top+.211*q,z,q*.745,q*.066,q*1.009,0,0,-side*angle)
    b.box('siding',timber,x+side*.279*q,top+.192*q,z,q*.759,q*.082,q*.982,0,0,-side*angle)
    b.box('siding',cream,x+side*.274*q,top+.223*q,front,q*.757,q*.061,q*.051,0,0,-side*angle)
    b.box('siding',shade,x+side*.272*q,top+.256*q,front+.018*q,q*.766,q*.025,q*.028,0,0,-side*angle)
    b.box('siding',timber,eave,top-.063*q,z,q*.043,q*.061,q*1.032)
    for(let j=0;j<9;j++)for(let k=0;k<11;k++){
      const u=.0339+j*.0615,v=(k-5)*.089
      const c=tint(shade,.71+r()*.59),H=ridge+q*(.024-u*pitch)
      const yy=H+tileHeight*(1-j/10)*.41+q*(r()-.5)*.008
      b.box('whitewash',c,x+side*q*u,yy,z+q*v,.103*q,tileHeight,.088*q,0,0,-side*(angle-.117))
    }
    for(let i=0;i<7;i++){
      const zz=z+(i-3)*.141*q
      b.box('siding',timber,eave-.05*side,top-.071*q,zz,.108,.036,.04,0,0,-side*angle)
      b.add('pipe_9','copper',iron,eave+.008*side,top-.045*q,zz,.061,.147*q,.061,PI/2)
    }
    const xx=eave-side*.007,zz=z+.338*q,bottom=top-h
    b.add('pipe_9','copper',iron,xx,bottom+h*.459,zz,.038,h*.962,.038)
    b.beam('copper',iron,[xx,bottom+.066,zz],[xx,bottom+.021,zz+.086],.039)
    for(let u of [.084,.496,.9])b.add('pipe_9','copper','#764632',xx,bottom+h*u,zz,.046,.021,.046)
  }
  for(let j=-5;j<=5;j++)b.add('pipe_10','whitewash',tint(shade,.76+r()*.51),x,ridge+.036*q,z+j*.095*q,.084*q,.093*q,.084*q,PI/2)
  const cx=x+(index%2?.258:-.26)*q,cz=z-.163*q
  b.box('whitewash','#af9379',cx,top+.437*q,cz,.155*q,.45*q,.172*q)
  for(let i=0;i<9;i++){
    const yy=top+q*(.279+.044*i)
    for(let s of [-1,1]){
      b.box('whitewash',tint('#9d412e',.61+r()*.792),cx+.04*s*q,yy,cz,.076*q,.041*q,.181*q)
    }
  }
  b.box('whitewash','#d7c1a6',cx,top+q*.667,cz,.201*q,.052*q,.209*q)
  for(let [d,u,H,c] of [[.142,.719,.093,shade],[.16,.766,.034,'#983e27'],[.112,.786,.012,'#221919']])
    b.add('pipe_12','whitewash',c,cx,top+q*u,cz,d*q,H*q,d*q)
  return [cx,top+.784*q,cz]
}
// All windows stay in the same physical building on the moving first ledge.
export function cottage(b,x,y,z,q,h,index){
  const r=seedRandom(4298+index*73)
  const paint=shades[index],front=z+q*.39,top=y+h
  const trim=index===1?'#f3efdc':cream
  b.box('siding',timber,x,y+h*.499,z,q*.992,h,q*.778)
  b.box('paving','#f4e2c8',x,y+.038,z,q*1.034,.151,q*.88)
  b.box('siding',paint,x,top-.069*q,z,q*.701,q*.701,q*.767,0,0,PI/4)
  for(let j=0;j<23;j++){
    const t=y+(j+.5)*h/23,c=tint(paint,.842+r()*.342)
    b.box('siding',c,x,t,front,q*.984,h/23+.003,.033,-.116)
    for(let dir of [-1,1])b.box('siding',c,x+.493*q*dir,t,z,.024,h/23+.003,.779*q,0,0,dir*.14)
    b.box('siding',c,x,t,z-q*.389,q*.984,h/23+.003,.024,.116)
    if(j%2)for(let s of [-1,1])b.add('pipe_5','copper',iron,x+s*.445*q,t-.013,front+.02,.007,.006,.007,PI/2)
  }
  for(let j=0;j<9;j++){
    const u=(j+.5)/9
    b.box('siding',tint(paint,.894+r()*.23),x,top+q*u*.421,front-.007,q*(1-u)*.982,.052*q,.043,-.076)
  }
  for(let sign of [-1,1])for(let dir of [-1,1])
    b.box('siding',trim,x+sign*.479*q,y+h*.505,z+dir*q*.389,q*.06,h*1.009,q*.07)
  b.box('siding',trim,x,y+h*.496,front+.016,q,.043,.055)
  b.box('siding',trim,x,top-.009,front+.018,q,.057,.063)
  b.box('copper',iron,x,y+h*.496+.021,front+.028,q,.016,.055)
  b.box('siding',trim,x,y+.085,front+.007,q,.034,.079)
  for(let a=0;a<2;a++)for(let i=0;i<3;i++){
    const xx=x+(i-1)*.301*q,yy=y+h*(.297+.448*a)
    if(!a&&i===1)entry(b,x,y,front+.03,q,h,index)
    else windowFrame(b,xx,yy,front+.035,q,h,index,a,i,r)
  }
  const yy=top+q*.187
  b.add('pipe_22','lit',tint('#ffc959',index===2?.271:1.16),x,yy,front+.014,.124*q,.078,.124*q,PI/2)
  b.add('crown_26_0.097_6','siding',trim,x,yy,front+.051,.136*q,.136*q,.138*q)
  for(let i of [-1,1])b.box('siding',timber,x,yy,front+.057,.139*q,.009,.011,0,0,PI/4*i)
  return rooftops(b,x,top,z,q,h,r,index)
}
