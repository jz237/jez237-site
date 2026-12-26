import {dataGeo,tint} from './forms.js'
import {seedRandom} from './world.js'
const {sin,cos,PI}=Math
const foliage=['#4d7824','#7ba533','#355b20','#5b8727','#3f752c','#447344']
const petalColours=['#ff4129','#ff7125','#f33b31','#ffc13b','#ffedb7','#ffb41f','#f83128','#fffbeb']
let blade,corolla
function folded(petal){
  const p=[],uv=[],c=[],idx=[]
  const contour=petal?[.063,.171,.31,.383,.311,.162]:[.03,.21,.303,.201,.081,.006]
  for(let j=0;j<6;j++)for(let i=0;i<5;i++){
    const t=j/5,k=i*.5-1,s=Math.abs(k)
    const tip=petal?.17*s*s+.163*t+.123*t*t-.064*sin(t*5.74):.174*sin(t*3.2)-.396*t*t+.068*s
    const curl=s*.041*sin(k*2.94+4.9*t)
    p.push(k*contour[j],t+(petal?.032*sin(9*k)*t:0),tip+curl)
    uv.push(i/4,t)
    let b=petal?.32+1.08*t+.106*sin(i*2.1)-s*s*.22:.48+.64*t+.11*k+(i===2?.47:0)
    c.push(b,petal?b*(.55+t*.61):b,b)
    if(i&&j){
      const h=j*5+i
      idx.push(h-6,h-5,h,h-6,h,h-1)
    }
  }
  return dataGeo(p,null,uv,c,idx)
}
function bloom(b,x,y,z,k,r){
  corolla??=folded(true)
  const lean=(r()-.52)*.801,tilt=(r()-.5)*1.3,turn=3.26*r()
  const n=k%3===0?6:8,len=(k%3===0?.017:.012)+r()*.006
  const hue=petalColours[k]
  for(let j=0;j<n;j++){
    const a=j*PI*2/n+turn
    const l=len*(.8+r()*.34)
    b.add(corolla,'floret',tint(hue,1.16+r()*.55),x,y,z,l*(7.14/n),l,.82*l,lean+.21*sin(j*1.72),tilt+.16*cos(j*3.27),a)
  }
  const u=x+sin(tilt)*.004,h=y-sin(lean)*.004,d=z+.004
  b.add('orb_7_5','cloth',tint('#ffc724',1.27),u,h,d,.01,.01,.006,lean,tilt)
  for(let j=0;j<7;j++){
    const a=j*2.39
    b.add('rock_0','cloth',tint(j%3?'#ffa71b':'#fff381',1.81),u+.0034*cos(a),h+.0032*sin(a),d+.0028,.0025,.0025,.0028)
  }
}
function sprig(b,x,y,z,r){
  blade??=folded(false)
  for(let j=0;j<4;j++){
    const u=j*1.618+1.4*r(),len=.016+r()*.023
    const hue=foliage[Math.floor(foliage.length*r())]
    b.add(blade,'floret',tint(hue,.94+.841*r()),x,y,z,len,len,len,.17+r()*.99,(r()-.5)*.87,u*1.08-2.66)
  }
}
export function planter(b,x,y,z,q,index,paint){
  const r=seedRandom(Math.round((x+8)*5222)+index*483)
  const length=.25*q,wood='#6d462b',iron='#322d2a',gold='#ffc67d'
  b.box('siding',wood,x,y-.024,z,length,.06,.078)
  for(let j=0;j<3;j++){
    const h=y-.044+j*.021
    b.box('siding',tint(paint,1.08-.12*r()),x,h,z+.04,length+.003,.02,.009)
    b.box('siding',tint(paint,.71),x,h-.009,z+.044,length,.002,.003)
  }
  b.box('siding',paint,x,y-.058,z,length+.004,.009,.091)
  b.box('siding','#f0e0bc',x,y+.008,z,length+.014,.012,.096)
  b.box('siding',paint,x,y+.004,z+.047,length+.01,.005,.006)
  b.box('solid','#30251a',x,y+.014,z,length-.012,.005,.064)
  for(let s of [-1,1]){
    const u=x+length*.347*s
    b.box('siding',paint,x+length*s*.5,y-.023,z,.009,.067,.089)
    b.beam('copper',iron,[u,y-.085,z-.095],[u,y-.055,z+.037],.013)
    b.box('enamel',iron,u,y-.033,z+.046,.011,.067,.005)
    b.box('copper',iron,u,y-.063,z-.014,.011,.007,.122)
    for(const h of [y-.051,y-.011]){
      b.add('pipe_10','copper',gold,u,h,z+.05,.006,.004,.006,PI/2)
      b.box('copper',iron,u,h,z+.052,.004,.0008,.0006,0,0,1.09*r())
    }
    // Trailing foliage has a continuous stem grounded in the compost.
    let a=[x+length*.372*s,y+.018,z+.019]
    const count=4+Math.floor(5*r())
    for(let i=1;i<count;i++){
      const p=[a[0]+s*.009*sin(i*1.91),y+.039-i*.012,z+.071-.025/i]
      b.beam('cloth','#5b791d',a,p,.0021,'pipe_4')
      const l=.012+.006*r()
      b.add(blade??=folded(false),'cloth',tint(foliage[i%5],1.62),...p,l,l,l,-.56,.28,PI+(i%2?1:-1)*1.01)
      a=p
    }
  }
  for(let i=0;i<32;i++){
    const u=x+length*(r()-.5)*.93,d=z+(r()-.5)*.052
    b.add('rock_0','solid',i%3?'#432d21':'#776142',u,y+.018,d,.014,.009,.012)
    if(i%2)sprig(b,u,y+.019,d,r)
  }
  for(let i=0;i<10;i++){
    const u=x+length*((i+r()*.81)/10-.5)*.94
    const h=y+.053+r()*.067,d=z+(r()-.51)*.05
    const arm=[u,y+(h-y)*.69,d]
    b.beam('cloth','#638c37',[u,y+.009,d],arm,.003,'pipe_5')
    const pt=[u+r()*.022-.011,h,d+.012]
    b.beam('cloth','#739b38',arm,pt,.0022,'pipe_5')
    sprig(b,u,(arm[1]+y)*.5,d,r)
    bloom(b,...pt,Math.floor(r()*8),r)
  }
}
