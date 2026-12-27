import {copse} from './botany.js'
import {Bake,group,C,tint,dataGeo} from './forms.js'
import {clamp,lerp,smooth,seedRandom,SEA} from './world.js'
const {PI,sin,cos,abs,pow,min,max}=Math
const tau=2*PI

// The headlands use a common polar surface for both the rocks and the forest
// floor. The ridges, changing slopes and taper repeat at the seam.
const wider=W=>W>7?116:96
function mountain(b,H,W,r,key){
  const angle=tau*r(),lean=(r()-.5)*.73,facets=5+Math.floor(r()*6)
  const plateau=.29+r()*.153
  const k=(u,a)=>sin(a*5+angle*4+u*.4)*.09+.058*cos(a*11+u+angle)+.043*cos(4*a-.6+angle+u*1.42)+.035*sin(17*a+u*4)+.015*sin(33*a+angle)
  const at=(u,a)=>{
    const lobe=cos(2*a+angle)*.18+.076*sin(3*a+.23)
    const lip=plateau+.64*k(u,a)+lobe*.24
    const f=smooth((u-lip)/(.86-lip))
    const ledge=.055*sin(f*10.5+angle)+.033*sin(f*26.+a*2)+.018*sin(f*31.+a*11)+.016*sin(f*6.-63.*a)
    // Project ribs and talus into the skin of the terrain. The same
    // continuous surface holds the trees and gives every spur a root.
    const strut=a*facets*2+angle+.93*sin(3.*a+angle)+.46*f
    const shelf=.019*Math.tanh(3.6*sin(18.*f+.71*cos(a*5.+angle)+.5*cos(a*7.)))
    const scar=pow(.5+.5*cos(strut),2.1)*(.72+.28*cos(8.*f+3.*a))
    const crease=pow(abs(sin(1.5*strut+u*.63)),6)
    const rock=(scar*.164+.044*crease+shelf)*smooth((u-.21)/.42)
    const q=u*(1+lobe+k(u,a)*1.17+rock+f*.35+ledge*f*.63)
    const x=(q*cos(a)+lean*(1-f))*W,z=sin(a)*q*W*.79
    const slope=(1-smooth((u-lip)/(.72-lip)))*.59+(1-smooth((u-lip)/(.93-lip)))*.39
    const t=u*(.16*sin(a+angle)+.06*sin(6*a-angle)+.065*sin(12*a+u*4)+.035*cos(u*22.+a))
    const cleft=.032*sin(a*18+u*7)+.016*sin(a*37+u*31)+.055*sin(a*4+u*8)
    const y=H*(slope+(.07+u*.6)*k(u,a)+t*(1-f*.7)+u*cleft+rock*.31-smooth((u-.72)/.28)*.24)
    return [x,y,z]
  }
  const ring=wider(W),rows=39,pos=[],uv=[],shade=[],idx=[]
  for(let j=0;j<=rows;j++){
    const u=j/rows
    for(let i=0;i<=ring;i++){
      const a=i/ring*tau,[x,y,z]=at(u,a)
      const rough=clamp(y/H,0,1)
      const high=smooth((rough-.78)*6)
      const hue=C('#a7b3bb').lerp(C('#b2bf91'),high)
      const q=(1.06+.245*sin(a*14+angle)+.128*r())*(.52+.95*rough)
      shade.push(hue.r*q,hue.g*q,hue.b*q)
      pos.push(x,y,z);uv.push(i/ring*W*.8+key,y*.22+.15*u)
      const p=(ring+1)*j+i
      if(i>0&&j>0)idx.push(p-ring-2,p-ring-1,p,p-ring-2,p,p-1)
    }
  }
  b.add(dataGeo(pos,null,uv,shade,idx),'stone','#ffffff',0,0,0)
  // Scatter onto the same two triangles the GPU draws. Re-evaluating the
  // continuous ridge would leave roots and talus suspended over steep cuts.
  return (u,a)=>{
    const s=(a/tau-Math.floor(a/tau))*ring,t=Math.min(u,.999999)*rows
    let j=Math.floor(t),i=Math.floor(s),dx=s-i,dy=t-j
    let k=(j*(ring+1)+i)*3,m=3*(ring+1)
    const triangle=dx>dy?[k,k+3,k+m+3]:[k,k+m,k+m+3]
    const weights=[1-Math.max(dx,dy),Math.abs(dx-dy),Math.min(dx,dy)]
    return [0,1,2].map(axis=>triangle.reduce((v,p,n)=>v+pos[p+axis]*weights[n],0))
  }
}

export function headland(w,X,Z,H,W,index,village,house){
  const {m,scene}=w,r=seedRandom(9520+8929*index)
  const b=new Bake({...m,stone:m.ridge}),g=group(scene,X,SEA,Z)
  // Taller islands have talus slopes and broad shoulders below their trees.
  W=max(W*.9,H*.55)
  const surface=mountain(b,H,W,r,index)
  // A boulder lies low on a shallow scree slope, embedded around a
  // measured triangle. Sheer walls use the bedrock spurs above instead.
  for(let n=0;n<(w.detail.mobile?28:49);n++){
    const a=r()*tau,u=.704+r()*.238,[x,y,z]=surface(u,a)
    if(y<-.15||y>H*.28)continue
    const size=W*(.021+r()**2*.082)
    const slope=abs(surface(u-.029,a)[1]-y)
    if(slope>size*.59)continue
    b.add('rock_1','stone',tint('#9fb2af',.73+r()*.78),x,y-size*.26,z,size*1.42,size*1.22,size*1.54,.31*r(),r()*tau,(r()-.5)*.48)
  }
  for(let j=0;j<(w.detail.mobile?231:437);j++){
    const a=r()*tau,u=.758*pow(r(),.56),[x,y,z]=surface(u,a)
    if(y<H*.38||village&&u<.27)continue
    const inner=surface(max(0,u-.024),a),outer=surface(u+.024,a)
    const grade=abs(inner[1]-outer[1])/Math.max(.075,Math.hypot(inner[0]-outer[0],inner[2]-outer[2]))
    if(grade>1.23)continue
    const h=(.87+pow(r(),1.27)*2.51)*min(W/5.5,1.28)/(1+.37*grade)
    if(y>H*.59||r()>.72)copse(b,x,y-.077,z,h,r)
  }
  if(village){
    const [x,y,z]=surface(.01,.67),height=2.29+r()*1.99
    b.add('cone_12_0.61','whitewash','#ffeed6',x,y+height*.46,z,1.09,height*1.28,1.09)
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
