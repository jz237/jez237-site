import * as T from 'three'
import {V} from './forms.js'
import {smooth,seedRandom} from './world.js'

const {cos,sin,PI,abs}=Math,TAU=2*PI

// A cut end or a tiny length of wool lifting free from a ply. The tip is
// tapered and both roots stay in the moving yarn's own coordinate system.
export function floss(pile,at,radius,amount,palette,random,loose=.37,span=1){
  const normal=V(),binormal=V(),line=V(),base=V(),p=V()
  for(let j=0;j<amount;j++){
    const from=random()*.88
    const length=Math.min(1.-from,(.043+random()*.246)*span)
    const spin=random()*TAU,wiggle=(random()-.5)*.67
    const end=random()<loose,raise=radius*(.14+.68*random()+.77*random()**4)
    const a=radius*(.76+.114*random())
    line.fromArray(at(from+.0003)).sub(base.fromArray(at(from))).normalize()
    normal.set(0,1,0)
    if(abs(line.y)>.73)normal.set(0,0,1)
    // Carry the same cross section along each free fibre. A fixed
    // reference direction can flip as the curl doubles back on itself.
    const point=u=>{
      const t=Math.min(.99967,from+length*u),phase=spin+u*wiggle+.129*sin(8.*u+spin)
      base.fromArray(at(t))
      line.fromArray(at(t+.0003)).sub(base).normalize()
      binormal.crossVectors(line,normal).normalize()
      normal.crossVectors(binormal,line)
      const r=a+raise*sin(PI*u*(end?.46:1))
      return p.copy(base).addScaledVector(normal,cos(phase)*r).addScaledVector(binormal,sin(phase)*r).toArray()
    }
    // Yarn.sew takes centre and half-step tangent samples. Visit them
    // once, in increasing order, so the transported frame never rewinds.
    const n=span>.5?(amount>12?21:12):amount>16?17:10
    const trace=[]
    for(let i=0;i<=2*n;i++)trace.push(point(i/(2*n)))
    // A free tip springs back across an inside bend instead of
    // following every corner of the much thicker strand underneath.
    for(let pass=0;pass<3;pass++)for(let axis=0;axis<3;axis++){
      let before=trace[0][axis]
      for(let i=1;i<trace.length-1;i++){
        const cur=trace[i][axis]
        trace[i][axis]=.235*(before+trace[i+1][axis])+.53*cur
        before=cur
      }
    }
    if(end){
      const m=Math.floor(n*.83),tip=trace[m],last=trace[2*n]
      const d=V(...tip).sub(V(...trace[m-4])).normalize()
      const reach=Math.min(radius*2.35,V(...tip).distanceTo(V(...last)))
      for(let i=m+1;i<=2*n;i++){
        const q=(i-m)/(2*n-m)
        const curl=radius*(.24+.58*wiggle)*q*q
        for(let k=0;k<3;k++){
          const f=tip[k]+d.getComponent(k)*reach*q+normal.getComponent(k)*curl
          trace[i][k]+=(f-trace[i][k])*smooth(q*1.87)
        }
      }
    }
    pile.sew(n,u=>trace[Math.round(u*2*n)],.0000084+random()*.0000138,palette[Math.floor(random()*palette.length)],.042,3)
  }
}

// Each row threads back through the previous one. Coordinates are in
// stitches, stitches and millimetres, then projected onto the folded scarf.
const pattern=[
 [-.579,-.077,1.52],[-.301,.003,1.41],[-.19,.219,.718],[-.168,.447,1.84],
 [-.271,.848,2.79],[-.24,1.088,3.16],[-.107,1.256,3.12],[.015,1.282,3.09],
 [.194,1.169,3.16],[.267,.955,2.876],[.187,.503,1.975],[.161,.239,.712],[.29,.017,1.29],[.581,-.077,1.52]]
const ivory=['#f4d698','#ffdfa5','#f9c374','#ddb274']
const cochineal=['#9a100e','#d42f13','#bc2117','#96100b','#b02a19','#ea4625']
export function mend(stage,body,sample,Yarn,course){
  const thread=new Yarn(true),pile=new Yarn(),rand=seedRandom(1712)
  const u0=.016,v0=.512,du=.002849,dv=.0328
  for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++){
    const reach=Math.max(abs(i),abs(j))
    if((reach===5&&abs(i)+abs(j)>8)||(stage.detail.mobile&&reach===5))continue
    const gold=abs(i)+abs(j)===2
    const palette=gold?ivory:cochineal
    const stitches=pattern.map(([x,y,h],n)=>{
      const drift=sin((i+x)*2.03+.769*(j+y))
      const u=u0+du*(i+x+.063*drift+.031*(rand()-.5))
      const v=v0+dv*(j+y-.535+.048*drift+.044*(rand()-.5))
      const fade=smooth((Math.max(abs(i+x),abs(j+y-.535))-3.52)*.65)
      const lift=(h+rand()*.26+(gold?.18:0)-3.21*fade)*.001
      return V(...sample(u,v,lift))
    })
    const loop=new T.CatmullRomCurve3(stitches),quality=reach<=3&&!stage.detail.mobile
    const centre=quality&&reach<=2
    const n=centre?102:quality?62:32,cord=[[],[],[]]
    const at=q=>loop.getPoint(Math.max(.0,Math.min(1,q))).toArray()
    const turns=1.847+rand()*.613
    const width=(.000706+.000091*rand())*(gold?1.04:1.)
    course(n,at,(t,p,u,v)=>{
      for(let k=0;k<3;k++){
        const angle=TAU*(k/3+turns*t)
        const r=width*(.877+.077*sin(t*11.+k))
        cord[k].push(p.clone().addScaledVector(u,cos(angle)*r).addScaledVector(v,sin(angle)*r))
      }
    })
    for(const points of cord){
      const path=new T.CatmullRomCurve3(points),color=palette[Math.floor(rand()*palette.length)]
      const pick=f=>path.getPoint(Math.max(.0,Math.min(1,f))).toArray()
      thread.sew(n,pick,width*1.121,color,.959,centre?17:quality?11:6)
      if(reach<5)floss(pile,pick,width*1.136,quality?26:5,gold?palette:[...palette,'#ff9b75','#efa577','#f26c42'],rand,.66,.82)
    }
  }
  const piece=thread.attach(stage,body,.935,1,1.81)
  piece.rotation.set(.02,0,-.022)
  piece.castShadow=true
  piece.material.roughness=.864
  pile.attach(stage,body,.88,1,.466).rotation.copy(piece.rotation)
  stage.mending={piece,point:sample(u0,v0,.00241)}
}
