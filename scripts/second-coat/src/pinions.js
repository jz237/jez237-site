import {T,V,s,clamp,mix,tau,rng} from './stage.js'
import {dynamic} from './plumage.js'

const pi=Math.PI
// The folded coverts, secondaries and outer primaries are the same individual
// vanes in every pose. A wrist hinge changes the outer fan independently of
// the forearm. Primary tips lag and separate during recovery.
export function pinion(parent,mat,side){
 const rand=rng(8174+side)
 const sheet=dynamic(parent,mat.vanes,side<0?'Near wing':'Far wing')
 const x0=[],y0=[],z0=[],dx=[],dy=[],dz=[],sweep=[],tips=[]
 function vane(index,count,start,end,width,color,layer,grid,style){
  let root=(index+.5)/count,age=rand()-.5
  const primaries=style===0&&root>.539
  const depth=.000447*(layer+1)+.000092*(index%2)
  const gleam=1+age*.183
  const edging=new T.Color(0xc3c6c3)
  sheet.grid(grid,style===0?13:9,(u,v,id,i,j)=>{
   let edge=2*Math.abs(u-.5)
   let upper=style!==0
   let featherWidth=(upper?.94:.79)+.297*Math.sin(pi*v)
   if(primaries)featherWidth*=1.-.361*s(.56,.996,v)
   featherWidth*=1.-.28*s(.88,1,v)
   let q=clamp(root+(u-.5)*width*featherWidth/count)
   let t=mix(start,end,v-((primaries?.066:.134)*edge**(upper?2.3:3.14))*v**4)
   const q0=clamp((q-.518)/.482)
   const bar=.039*Math.sin(q*4.6)
   const tipSoft=s(.653,.958,v)
   t+=v*(age*.013+bar*.44)
   const flutter=.00036*Math.sin(v*35.+u*.84+root*123.)
   let lift=depth+.00084*(1.-edge*edge)+.000233*tipSoft+.00016*age+flutter
   // Around the scapula, the coverts wrap the upper flank and taper back
   // over the rump. The outer primaries finish just short of the tail band.
   const startX=.017+.036*Math.sin(pi*q*.895)
   const endX=-.068-.104*Math.pow(Math.sin(q*pi*.557),1.21)+.014*s(.877,1,q)
   const foldedX=mix(startX,endX,t)
   const foldedY=mix(.051-.062*q,.027-.053*Math.pow(q,.8),t)+(.016-.036*q)*Math.sin(pi*t)
   const a=(foldedX+.016)/.151,b=(foldedY-.005)/.057
   let foldedZ=(.0042+.0532*Math.sqrt(Math.max(.11,1-a*a-b*b)))*(.746+.254*s(-.133,-.041,foldedX))
   foldedZ-=.006*(1-s(.0,.193,t))*(1-s(.061,.523,q))
   x0.push(foldedX);y0.push(foldedY+lift*(.23+.39*(1-q)));z0.push(foldedZ+lift*(.64+.33*q))
   let span0=clamp(q/.518)
   const leadX=.036+.027*span0+.008*Math.sin(pi*q0)
   const leadZ=.023+.133*span0+.049*q0
   let endZ=.049+.138*span0+.148*Math.sin(q0*pi*.481)
   endZ-=.04*s(.724,1.,q0)**2
   endZ+=.012*age
   const tailX=-.106+.031*span0+.146*Math.pow(q0,1.281)
   const flex=Math.sin(pi*t)
   const spreadX=mix(leadX,tailX,t)+.0058*flex*q0
   const spreadZ=mix(leadZ,endZ,t)+.00037*(1-edge)
   const spreadY=.029-.024*t+.017*flex-.019*t*q0+lift
   dx.push(spreadX);dy.push(spreadY-.029);dz.push(Math.max(0,spreadZ-.023));sweep.push(q0*t)
   // Blue-bar pigeon. Two separate transverse bars lie in successive
   // rows of coverts. The rest of the primaries are naturally darker.
   let col=new T.Color(color)
   if(style===0){
    col.lerp(new T.Color(0x323844),.17+.7*q0)
    col.multiplyScalar(.741+.209*s(.691,.963,v))
    col.lerp(edging,.075*s(.924,1,v))
   }
   if(style<=2){
    const z=t+.035*q-.059*t*q
    const bow=Math.sin(q*4.16)*.018
    const stripe=(d,h)=>1-s(h-.017,h+.016,Math.abs(d)-bow)
    const band=Math.max(stripe(z-.541,.037),stripe(z-.722,.036))*(1.-s(.613,.981,q))
    col.lerp(new T.Color(0x1f2530),.964*band)
    col.lerp(new T.Color(0x536075),.344*s(.69,.99,q))
   }
   col.multiplyScalar(gleam*(.971-.158*edge+.164*tipSoft))
   if(index===Math.ceil(count*.778)&&v===1&&u===.5&&style===0)tips.push(id)
   return [V(foldedX,foldedY,side*foldedZ),[col.r,col.g,col.b]]
  })
 }
 // Continuous leading edge and underside, followed by ten secondaries and
 // ten primaries and three smaller overlapping tiers of contour feathers.
 const outline=dynamic(parent,mat.vanes,'Wing lining')
 const leading=[]
 outline.grid(36,14,(q,v,id)=>{
  let t=v*.807
  let y=mix(.047-.059*q,.024-.048*Math.pow(q,.81),t)+(.013-.031*q)*Math.sin(pi*t)
  let x=mix(.016+.038*Math.sin(pi*q*.865),-.068-.104*Math.pow(Math.sin(q*pi*.557),1.21),t)
  let z=.001+.0513*Math.sqrt(Math.max(.082,1-((x+.016)/.15)**2-((y-.005)/.057)**2))
  z*=.746+.254*s(-.133,-.041,x)
  z-=.007*(1-s(.0,.193,t))*(1-s(.061,.523,q))
  let a=clamp(q/.518),b=clamp((q-.518)/.482)
  let spreadX=mix(.038+.027*a+.008*Math.sin(pi*b),-.101+.028*a+.146*Math.pow(b,1.281),t)
  let spreadZ=mix(.024+.133*a+.048*b,.047+.138*a+.144*Math.sin(b*pi*.481)-.042*s(.724,1,b)**2,t)
  let spreadY=.027-.024*t+.016*Math.sin(pi*t)-.019*t*b-.008*s(.21,0,v)
  leading.push([x,y,z,spreadX,spreadY-.029,spreadZ-.023,b*t])
  return [V(x,y,side*z),[.177,.197,.239]]
 })
 for(let i=0;i<20;i++)vane(i,20,.103,1,1.526,0x626b79,0,6,0)
 for(let i=0;i<18;i++)vane(i,18,.272,.831-.068*(i/18),1.561,0x909aad,1,6,1)
 for(let i=0;i<16;i++)vane(i,16,.141,.641-.063*(i/16),1.592,0x919ba8,2,6,2)
 for(let i=0;i<16;i++)vane(i,16,.061,.462-.08*(i/16),1.584,0x8794a6,3,6,3)
 for(let i=0;i<15;i++)vane(i,15,.009,.328-.055*(i/15),1.586,0x848f9e,4,6,3)
 for(let i=0;i<12;i++)vane(i,12,.0,.159-.025*(i/12),1.617,0x778494,5,6,3)
 const wing=sheet.commit(),lining=outline.commit()
 let folded=false
 const tip=V()
 function pose(openness,phase,activity,brake,low,clock){
  const open=clamp(openness)
  if(open<.00001&&folded)return
  folded=open<.00001
  const beat=phase+side*.063
  const gather=s(.063,.969,Math.sin(beat))*.68*activity
  let arm=.047+activity*(.227+.933*Math.sin(beat))+.405*brake-.13*low
  let wrist=.01+activity*(.193+1.22*Math.sin(beat-.571))+.427*brake
  const flick=Math.sin(beat-.873)*.018*activity
  const curl=.041*activity*Math.cos(beat)+.084*brake
  const p=Math.sin(pi*open)
  const banking=.023*side*Math.sin(clock*11.)*activity
  arm+=banking;wrist+=banking
  arm=Math.max(-.85+.621*low,arm)
  wrist=Math.max(-1.101+.81*low,wrist)
  arm=Math.min(1.394,arm);wrist=Math.min(1.457,wrist)
  const armCos=Math.cos(arm),armSin=Math.sin(arm),handCos=Math.cos(wrist),handSin=Math.sin(wrist)
  function deform(buffer,i,x,y,z,a,b,c,tipFactor){
   const near=Math.min(.132,c),far=Math.max(0,c-near)
   const outer=clamp(far/.119)
   let ex=a+curl*outer-.052*gather*outer-.024*activity*Math.cos(beat-.44)
   let ey=.029+near*armSin+far*handSin+b*mix(armCos,handCos,outer)+flick*tipFactor
   let ez=.023+near*armCos+far*handCos-b*mix(armSin,handSin,outer)
   ez*=1.-.146*gather*outer
   const x2=mix(x,ex,open)-p*(.034+.063*outer)
   const y2=mix(y,ey,open)+p*.021*outer
   const z2=mix(z,Math.max(.018,ez),open)+p*(.026+.041*outer)
   buffer.setXYZ(i,x2,y2,side*z2)
  }
  for(let i=0;i<x0.length;i++)deform(wing,i,x0[i],y0[i],z0[i],dx[i],dy[i],dz[i],sweep[i])
  for(let i=0;i<leading.length;i++)deform(lining,i,...leading[i])
  sheet.flush();outline.flush()
  if(tips.length)tip.fromBufferAttribute(wing,tips[0])
 }
 return {pose,tip}
}

export function rectrices(parent,mat){
 const feathers=dynamic(parent,mat.vanes,'Twelve tail feathers')
 const rest=[]
 const rand=rng(321)
 for(let j=0;j<12;j++){
  const k=(j-5.5)/5.5
  const shade=rand()*.14+.93
  feathers.grid(6,16,(u,v,id)=>{
   const edge=Math.abs(u-.5)*2
   const tip=v-.041*edge*edge*v*v
   const width=(u-.5)*(.007+.0162*s(.01,.511,tip))*(1-.231*s(.833,.998,tip))
   const d=.15-.0068*k*k+rand()*.00013
   rest.push({k,tip,width,x:d*tip,camber:(1-edge*edge)*.00079})
   const band=s(.719,.777,tip)*(1-s(.937,.977,tip))
   const col=new T.Color(0x606a7d).lerp(new T.Color(0x222632),.95*band)
   col.multiplyScalar(shade*(.842+.226*s(.43,.91,tip)))
   return [V(-.07-d*tip,-.024,0),[col.r,col.g,col.b]]
  })
 }
 const pos=feathers.commit()
 const pose=(spread,tilt,twist)=>{
  for(let [i,a] of rest.entries()){
   const theta=a.k*(.076+spread*.613)
   let x=-.066-a.x*Math.cos(theta)+a.width*Math.sin(theta)
   let z=a.k*.0181+a.x*Math.sin(theta)+a.width*Math.cos(theta)
   const y=-.021+a.x*tilt+.031*a.x*(1.-a.k*a.k)+a.camber+twist*z-.006*a.k*a.k
   pos.setXYZ(i,x,y,z)
  }
  feathers.flush()
 }
 return {pose}
}
