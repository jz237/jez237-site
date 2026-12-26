import {Bake,group,C,tint,dataGeo} from './forms.js'
import {clamp,lerp,smooth,seedRandom,SEA} from './world.js'
const {PI,sin,cos,abs,pow,min,max}=Math
const tau=2*PI

// The headlands use a common polar surface for both the rocks and the forest
// floor. The ridges, changing slopes and taper repeat at the seam.
function mountain(b,H,W,r,key){
  const angle=tau*r(),lean=(r()-.5)*.73,facets=5+Math.floor(r()*6)
  const plateau=.29+r()*.22
  const k=(u,a)=>sin(a*5+angle*4+u*.4)*.09+.058*cos(a*11+u+angle)+.043*cos(4*a-.6+angle+u*1.42)+.035*sin(17*a+u*4)+.015*sin(33*a+angle)
  const at=(u,a)=>{
    const lobe=cos(2*a+angle)*.18+.076*sin(3*a+.23)
    const lip=plateau+.64*k(u,a)+lobe*.24
    const f=smooth((u-lip)/(.86-lip))
    const ledge=.055*sin(f*10.5+angle)+.033*sin(f*26.+a*2)
    const q=u*(1+lobe+k(u,a)*1.42+pow(abs(cos(facets*a+angle)),4)*.105+f*.31+ledge*f)
    const x=(q*cos(a)+lean*(1-f))*W,z=sin(a)*q*W*.79
    const slope=(1-smooth((u-lip)/(.72-lip)))*.59+(1-smooth((u-lip)/(.93-lip)))*.39
    const t=u*(.16*sin(a+angle)+.06*sin(6*a-angle)+.065*sin(12*a+u*4)+.035*cos(u*22.+a))
    const y=H*(slope+(.07+u*.6)*k(u,a)+t*(1-f*.7)-smooth((u-.72)/.3)*.13)
    return [x,y,z]
  }
  const ring=72,rows=24,pos=[],uv=[],shade=[],idx=[]
  for(let j=0;j<=rows;j++){
    const u=j/rows
    for(let i=0;i<=ring;i++){
      const a=i/ring*tau,[x,y,z]=at(u,a)
      const rough=clamp(y/H,0,1)
      const high=smooth((rough-.78)*6)
      const hue=C('#a7b3bb').lerp(C('#b2bf91'),high)
      const q=(.77+.21*sin(a*14+angle)+.27*r())*(.47+.67*rough)
      shade.push(hue.r*q,hue.g*q,hue.b*q)
      pos.push(x,y,z);uv.push(i/ring*W*.8+key,y*.22+.15*u)
      const p=(ring+1)*j+i
      if(i>0&&j>0)idx.push(p-ring-2,p-ring-1,p,p-ring-2,p,p-1)
    }
  }
  b.add(dataGeo(pos,null,uv,shade,idx),'stone','#ffffff',0,0,0)
  return at
}

// Individually scattered, low-poly fir silhouettes for the far bank.
function fir(b,x,y,z,h,r){
  const c=C('#0d2828').lerp(C('#456f4a'),r()*.82)
  const w=h*(.11+r()*.104),slant=(r()-.5)*.113*h,rot=r()*tau
  for(let side=0;side<2;side++){
    const a=rot+side*PI/2,dx=cos(a),dz=sin(a)
    const pt=(u,rad)=>[x+slant*u+w*rad*dx,y+u*h,z+rad*w*dz]
    for(let j=0;j<7;j++){
      let f=j/7,R=(1-f*.82)*(.67+r()*.44)
      const col=tint(c,.51+.83*f+.27*r())
      const peak=pt(f+.27-f*.125,0)
      for(const s of [-1,1]){
        const edge=pt(f-.06+r()*.063,R*s)
        b.face('forest',col,peak,edge,pt(f-.073,0),1.18)
        b.face('forest',col,pt(f+.057,0),pt(f+.01,R*s*1.19),pt(f+.114,R*s*.31),1.07)
      }
    }
  }
}
export function headland(w,X,Z,H,W,index,village,house){
  const {m,scene,forms}=w,r=seedRandom(9520+8929*index)
  const b=new Bake(m),g=group(scene,X,SEA,Z)
  // Taller islands have talus slopes and broad shoulders below their trees.
  W=max(W*.9,H*.55)
  const surface=mountain(b,H,W,r,index)
  for(let n=0;n<(w.detail.mobile?47:86);n++){
    const a=r()*tau,u=.48+r()*.45,[x,y,z]=surface(u,a)
    const size=W*(.03+r()**2*.185)
    b.add(forms[n%forms.length],'stone',tint('#91a7af',.43+r()*.94),x,y-size*.26,z,size*1.45,size*(1.23+r())+.3,size*1.49,r()*.4,r()*tau,(r()-.5)*.34,1.7)
    if(y>H*.32&&n%3===1)b.add('rock_1','moss','#779966',x,y+size*.44,z,size*1.4,size*.58,size*1.19)
  }
  for(let j=0;j<(w.detail.mobile?112:208);j++){
    const a=r()*tau,u=.76*pow(r(),.43),[x,y,z]=surface(u,a)
    if(y<H*.38||village&&u<.27)continue
    const h=(.38+pow(r(),1.7)*1.97)*min(W/5.5,1.18)
    b.add('rock_0','solid',tint('#304c36',.48+r()*.98),x,y-.11,z,.66+h*.31,.42+h*.22,.66+h*.31)
    if(y>H*.62||r()>.78)fir(b,x,y-.16,z,h,r)
  }
  if(village){
    const [x,y,z]=surface(.01,.67),height=2.29+r()*1.99
    b.add('cone_12_0.61','stone','#ffeed6',x,y+height*.46,z,1.09,height*1.28,1.09)
    b.add('pipe_12','gold','#695244',x,y+height,z,1.15,.18,1.15)
    b.add('pipe_12','lit',tint('#ffbd72',4.2),x,y+height+.35,z,.76,.61,.76)
    b.add('cone_12','solid','#693334',x,y+height+1.12,z,1.24,1.02,1.24)
    b.add('pipe_6','gold','#57362a',x,y+height+1.78,z,.085,.93,.085)
    for(let j=0;j<8;j++){
      const a=j*tau/8
      b.add('pipe_5','gold','#594226',x+cos(a)*.412,y+height+.33,z+sin(a)*.412,.042,.66,.042)
    }
    for(let j=0;j<5;j++){
      const [xx,yy,zz]=surface(.18+.021*j,j*1.58+.23)
      house(b,xx,yy-.19,zz,.64+.45*r(),r,true)
    }
    b.add('rock_1','moss','#8e9956',x,y-.23,z,2.3,.67,2.61)
  }
  w.sea.shore?.add(X,Z,W*.82,W*.59,4.3)
  b.flush(g,false)
  return g
}
