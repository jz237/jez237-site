import {clamp,rng,s,tau} from './stage.js'

// Construct dry mono sources first. The mixer moves, filters and layers each one
// in the listening position. A damped pair of poles colors the individual grains.
function ring(hz,decay,rate){
 const r=Math.exp(-1/(rate*decay)),a=2*r*Math.cos(tau*hz/rate),b=r*r
 const scale=Math.sin(tau*hz/rate)
 let y=0,z=0
 return excitation=>{
   let v=excitation*scale+a*y-b*z
   z=y;y=v;return v
 }
}
function excite(ctx,length,seed){
 const rate=ctx.sampleRate,buf=ctx.createBuffer(1,Math.round(rate*length),rate),out=buf.getChannelData(0)
 const rand=rng(seed)
 let w=0,m=0
 const tap=ring(1133,.00174,rate),grit=ring(2817,.00036,rate),wood=ring(331,.00329,rate)
 for(let i=0;i<out.length;i++){
   let t=i/rate
   let dirty=(.21+.64*Math.pow(Math.abs(Math.cos(t*11.2-Math.sin(t*7))),1.28)+.08*Math.sin(t*44.1))
   if(rand()<855/rate)w=(rand()-.5)*(.26+rand()*.49)
   m+=.29*((rand()-.5)*(.082+Math.abs(w))-m)
   w*=.854
   let skip=.57+.43*s(.013,.19,Math.abs((t+.317)%1.513-.201))
   let series=grit(w*.13)+tap(w*.078)+wood(w*.044)
   out[i]=clamp((m*1.414+series)*dirty*skip,-.9,.9)
 }
 return buf
}
function adhesive(ctx){
 const rate=ctx.sampleRate,buf=ctx.createBuffer(1,rate*5,rate),out=buf.getChannelData(0)
 const rand=rng(1812),paper=ring(782,.0024,rate),snap=ring(4482,.00063,rate)
 let x=0,k=0,body=0
 for(let i=0;i<out.length;i++){
   let t=i/rate
   let tension=.58+.21*Math.sin(t*9.422)+.17*Math.cos(t*28.902)+.084*Math.cos(t*121.893)
   k*=.87
   if(rand()<tension*346/rate)k+=Math.pow(rand(),1.43)
   let impulse=k*(rand()-.5)
   let clean=rand()<.0033?(rand()-.5)*.142:0
   x=.611*x+.389*impulse
   body=.88*body+.12*(rand()-.5)
   out[i]=clamp((paper((x+clean)*.23)+snap((impulse+clean)*.72)+body*.451+clean)*tension*2.39,-.944,.944)
 }
 return buf
}
// A pad crossing the grain of the paper. A broad rushing sound underneath two
// short, damped resonances. Playback rate and pressure come from the moving edge.
function felt(ctx){
 const rate=ctx.sampleRate,buf=ctx.createBuffer(1,rate*4,rate),out=buf.getChannelData(0)
 const random=rng(8421),fibres=ring(2130,.00036,rate),rub=ring(592,.00121,rate)
 let friction=0,dust=0
 for(let i=0;i<out.length;i++){
  const t=i/rate,w=random()-.5
  const grain=.85+.075*Math.sin(t*tau*18)+.088*Math.sin(t*tau*6.5)+.11*Math.cos(t*tau*2.25)
  friction+=.218*(w-friction)
  dust=dust*.734+(random()<1430/rate?(random()-.5)*.275:0)
  const pressure=fibres((w+dust)*.127)+rub((friction+dust)*.054)
  out[i]=clamp((.68*friction+pressure+.078*w)*grain,-.81,.81)
 }
 return buf
}
function servomotor(ctx){
 let r=ctx.sampleRate,buf=ctx.createBuffer(1,r*2,r),d=buf.getChannelData(0)
 const random=rng(905)
 let z=0
 for(let i=0;i<d.length;i++){
  let a=tau*i/r,p=a*330+.024*Math.sin(127*a)
  z=z*.65+.35*(random()-.5)
  d[i]=.294*Math.sin(p)+.246*Math.sin(p*2)+.1*Math.sin(p*4.5)+.081*Math.sin(p*6)+.084*Math.sin(116*a)+.755*z
 }
 return buf
}
function channelRain(ctx){
 let rate=ctx.sampleRate,buf=ctx.createBuffer(1,Math.floor(7.3*rate),rate),d=buf.getChannelData(0)
 const rand=rng(1739)
 let tick=ring(2826,.00128,rate),tap=ring(887,.00321,rate),low=ring(186,.00678,rate)
 for(let i=0;i<d.length;i++){
  const p=rand()<67/rate?Math.pow(rand(),4)*.392:0
  d[i]=(tick(p)*.68+tap(p)*.53+low(p)*.24)
 }
 return buf
}
export function foley(ctx){
 return {brush:excite(ctx,6,1926),mask:adhesive(ctx),servo:servomotor(ctx),drops:channelRain(ctx),felt:felt(ctx)}
}
