import {patch,atWindow} from './projection.js'
import {dataGeo,tint} from './forms.js'
import {seedRandom} from './world.js'
const {sin,cos,PI}=Math
const foliage=['#4d7824','#7ba533','#355b20','#5b8727','#3f752c','#447344']
const petalColours=['#ff4129','#ff7125','#f33b31','#ffc13b','#ffedb7','#ffb41f','#f83128','#fffbeb']
let blade
const petalForms=[]
function folded(petal,k=0,close=false){
  const p=[],uv=[],c=[],idx=[]
  const m=close?42:petal?11:6,n=close?48:petal?12:9
  const phase=k*3.912
  for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
    const t=j/n,u=i/m,a=u*2-1,s=Math.abs(a)
    let x,y,z,b
    if(petal){
      // The petal grows from a narrow claw to two uneven lobes. Arch the
      // rib, flute the free end and roll just one side towards the viewer.
      const cup=sin(t*PI),lip=t**4,edge=s**3
      const width=.056+.484*Math.pow(Math.max(.0,sin(PI*(.033+.917*t**1.34))),.655)
      const ruffle=.49*sin(21.*u+19.*t+phase)+.22*sin(9.41*u+phase+t)+.27*cos(37.*t-3.*a)
      x=a*width*(.951+.061*sin(u*7.+phase))+.049*t*sin(phase+2.36*t)+.029*edge*ruffle
      y=t+lip*(.047*sin(7.5*u+phase)-.058*s**5-.029*cos(6.29*a)+.016*ruffle)
      z=.124*t+.157*t*t-.029*sin(4.73*t)+.153*edge*t+.064*cup*a
      z+=.037*cup*sin(a*11.+4.*t+phase)+.029*lip*ruffle+.108*sin(phase)*lip-.042*lip
      b=.239+.93*smoothRamp(t)+.11*s-.037*cup+.14*ruffle
      c.push(b,b*(.54+t*.518),b*(.49+t*.519))
    }else{
      const width=.006+(.299+.1*sin(4.73*t-.271))*Math.pow(Math.max(0.,sin(t*PI)),.713)
      const serrate=.039*sin(31.*t+3.*a)*s*s*sin(PI*t)
      x=a*(width+serrate)+t*.108
      y=t+.017*sin(7.19*a)*t
      z=.192*sin(t*3.4)-.294*t*t+.103*s*sin(PI*t)+.018*sin(29.*t+a*2.)*s
      b=.421+.523*t+.18*a+.094*sin(t*21.+2.*a)+(i===m/2?.267:0)
      c.push(b,b,b)
    }
    p.push(x,y,z);uv.push(u,t)
    if(i&&j){
      const h=j*(m+1)+i
      idx.push(h-m-2,h-m-1,h,h-m-2,h,h-1)
    }
  }
  const g=dataGeo(p,null,uv,c,idx)
  g.userData.walk=patch(m,n,petal?3:2,petal?4:3)
  return g
}
function smoothRamp(v){v=Math.min(1,v*1.73);return v*v*(3-2*v)}
// An annulus of individual pollen sacs around the ovary. Bake the tiny
// florets into the existing window box material for one draw per surface.
function pollen(b,center,lean,tilt,k,close){
  if(close)b.visitor.anthers=[]
  const [x,y,z]=center
  const random=seedRandom(k*28547+Math.round((x+z)*6153))
  const top=(a,r,h)=>{
    const u=r*cos(a),v=r*sin(a),p=sin(tilt)*h+cos(tilt)*u,s=cos(tilt)*h-sin(tilt)*u
    return [x+p,y+v*cos(lean)-s*sin(lean),z+v*sin(lean)+cos(lean)*s]
  }
  const tone=k===0||k===6?'#68321a':'#bf4d08'
  b.add('orb_14_9','cloth',tone,...center,.0084,.0084,.0057,lean,tilt)
  for(let j=0;j<43;j++){
    const a=j*2.39996+random()*.19,scale=Math.sqrt(j/42)
    const r=scale*.0056,h=.0048-.0021*scale+.001*random(),w=.00091+random()*.00054
    const tip=top(a,r,h)
    if(j>19||close)b.beam('cloth',tint(tone,close?2.46:1.67),top(a,r*.67,-.00086),tip,close?.000273:.00049,close?'pipe_8':'pipe_4')
    const hue=tint(j%5?(k===6?'#ed8622':'#ffb314'):'#fff195',.9+random()*1.14)
    if(close){
      // The pollen sits in the long split between two tapered lobes.
      // Keep the exact position of each anther for the grains.
      const angle=a+.47*sin(21.1*j)
      const axis=top(angle,0,h)
      b.add('orb_10_8','cloth',tint('#a44e13',.681),...tip,.46*w,w*1.24,.632*w,lean,tilt,angle)
      for(const side of [-1,1]){
        const lobe=top(angle,side*w*.215,h+.098*w).map((f,i)=>f+tip[i]-axis[i])
        b.add('orb_14_9','cloth',tint(hue,.692+.214*sin(j*1.71)),...lobe,.536*w,w*1.246,.724*w,lean,tilt,angle)
      }
      b.visitor.anthers.push({tip,angle,w,lean,tilt})
    }else b.add('orb_5_4','cloth',hue,...tip,w,w*.87,w*1.36,lean,tilt,a)
  }
}
function bloom(b,x,y,z,k,r){
  const close=b.visitor?.[0]===x
  const lean=(r()-.52)*(close?.297:.801),tilt=(r()-.5)*(close?.41:1.3),turn=3.26*r()
  const n=k%3===0?6:8,len=(k%3===0?.017:.012)+r()*.006
  const hue=petalColours[k]
  for(let j=0;j<n;j++){
    const a=j*PI*2/n+turn
    const l=len*(.8+r()*.34)
    const i=(k*2+j)%7,g=petalForms[i+(close?7:0)]??=folded(true,i,close)
    b.add(g,'floret',tint(hue,1.04+r()*.42),x,y,z,l*(6.41/n),l,l,lean+(close?.14:.274)*sin(j*1.72),tilt+(close?.094:.192)*cos(j*3.27),a)
  }
  const start=[x+sin(tilt)*.0022,y-sin(lean)*.0022,z+.0021]
  pollen(b,start,lean,tilt,k,close)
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
  const normal=b.runner
  b.runner=atWindow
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
      b.add(blade??=folded(false),'floret',tint(foliage[i%5],1.62),...p,l,l,l,-.56,.28,PI+(i%2?1:-1)*1.01)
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
    const pt=[u+r()*.022-.011,h,d+.012]
    const stem=t=>[u+(pt[0]-u)*t*t+.0045*sin(i*2.31)*sin(t*PI),y+.011+t*(h-y-.011),d+.012*t*t+.004*cos(i*.87)*sin(t*PI)]
    for(let j=0;j<7;j++)b.beam('cloth',tint('#779b3d',.66+.071*j),stem(j/7),stem((j+1)/7),.00196-j*.000096,'pipe_8')
    for(let j=0;j<3;j++){
      const t=.34+.196*j,l=(.026-.0053*j)*(.95+.201*cos(i*1.43))
      b.add(blade,'floret',tint(foliage[(i+j)%5],1.11),...stem(t),l*.73,l,l,.52+.37*sin(i+j),.39*cos(2*i+j),((i+j)%2?1:-1)*(1.293-.291*t+.181*sin(i*2)))
    }
    b.add('orb_10_6','cloth','#506717',pt[0],h-.0021,pt[2]-.0027,.007,.006,.007)
    if(index===1&&x<-3.29&&i>=4&&i<7&&(!b.visitor||pt[1]>b.visitor[1]))b.visitor=pt
    sprig(b,u,(arm[1]+y)*.5,d,r)
    bloom(b,...pt,Math.floor(r()*8),r)
  }
  b.runner=normal
}
