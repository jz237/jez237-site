// The load path: slipping gear, roller chain, winding drum, tension spring,
// weights. Pre-integrate at 240 Hz so the same tooth is missed when seeking.
const tau=Math.PI*2
const clamp=x=>Math.max(0,Math.min(1,x))
function tick(t){
 let i=Math.floor(t),x=clamp((t-i)*3.2)
 return i+x*x*(3-2*x)
}
export const pitch=.211,rollers=16,track=18,feed=pitch*rollers/tau,r=pitch/(2*Math.sin(Math.PI/rollers)),L=track*pitch
export const SKIP=12
export function clockwork(s){
 const k=tick(s)-SKIP, tooth=Math.min(1,Math.max(0,k))
 // The ratchet holds B stationary for the entire stroke while A advances.
 const input=k*tau/36,output=(.5-k+tooth)*tau/18
 const wind=.21*output
 return {input,output,wind,teeth:k-tooth}
}
const Hz=240,count=Hz*44
const train=new Float64Array(count*5)
// The taut and return runs carry different tensions. Propagate transverse
// deflection as two damped strings with fixed tangent points, rather than
// assigning the same arbitrary sinusoid to every roller. The rack and drum
// supply the end forces. Time is sampled identically during a seek.
const N=track+1,rails=new Float32Array(2*count*N),feedShift=new Float32Array(2*count*N)
const side=new Float64Array(2*N),sway=new Float64Array(2*N)
let speed=0,previous=clockwork(0).output
function chain(i,time,load,driven,dt){
 const v=(driven-previous)*feed/dt
 const accel=(v-speed)/dt
 const shock=Math.exp(-((time-SKIP-.148)**2)/.00071)
 for(let j=0;j<2;j++){
  const k=j*N
  // Wave speed squared = line tension / roller mass per unit length.
  const c2=(j?22+1.87*load:44+4.03*load)/(pitch*pitch)
  for(let q=1;q<track;q++){
   let a=q+k,x=q/track
   let weight=j?1:.39
   let source=weight*(.29+.31*Math.abs(velocity)+.21*Math.abs(v))
   source+=weight*Math.exp(-q*.51)*(accel*.97+shock*42.)
   source+=weight*18*omega*x*x
   const force=c2*(side[a-1]-2*side[a]+side[a+1])-3.17*sway[a]+source
   sway[a]+=force*dt
  }
 }
 for(let j=0;j<2*N;j++){
  side[j]+=sway[j]*dt
  rails[i*2*N+j]=side[j]
 }
 // Project each free span back toward its pitch constraint. Redistribute
 // excess contour length along the run instead of stretching one plate.
 for(let j=0;j<2;j++){
  const k=j*N,i0=i*2*N+k
  let extra=0
  for(let q=1;q<=track;q++){
   let a=side[q+k]-side[q+k-1]
   extra+=Math.sqrt(pitch*pitch+a*a)-pitch
   feedShift[i0+q]=extra
  }
  for(let q=1;q<=track;q++)feedShift[i0+q]=feedShift[i0+q]-extra*q/track
 }
 speed=v;previous=driven
}
let h=clockwork(0).wind-.21,velocity=0,lash=0,omega=0,jiggle=0
for(let i=0;i<count;i++){
 const s=i/Hz,d=clockwork(s),dt=1/Hz
 // Rope tension cannot act in compression. Gravitational acceleration scaled
 // to the escapement. Rotary compliance couples the spring back to the spool.
 const tension=Math.max(0,43.8*(d.wind+lash*.21-h))
 velocity+=dt*(tension-9.2-1.12*velocity);h+=velocity*dt
 omega+=dt*(-170*lash-5.3*omega-.59*(tension-9.2));lash+=omega*dt
 jiggle+=dt*(6.9*(.25*Math.abs(velocity)-jiggle))
 train.set([h,velocity,lash,omega,jiggle],i*5)
 chain(i,s,tension,d.output,dt)
}
export function mechanism(s){
 const n=Math.min(count-2,Math.max(0,s*Hz)),i=Math.floor(n)*5,k=n%1
 const at=j=>train[i+j]+(train[i+j+5]-train[i+j])*k
 const drive=clockwork(s)
 return {...drive,h:at(0),velocity:at(1),lash:at(2),omega:at(3),jiggle:at(4),sample:n}
}
// Index by pitch, not circumference. The pitch is a chord. Offsetting
// the roller by a half step seats it in the gap rather than on the peak.
function deflection(c,m,j,table=rails){
 const w=Math.min(track-1e-9,Math.max(0,c/pitch)),i=Math.floor(w),f=w-i
 const at=Math.floor(m.sample)*2*N+i+j*N,k=m.sample%1
 return (1-k)*(table[at]*(1-f)+table[at+1]*f)+k*(table[at+2*N]*(1-f)+table[at+2*N+1]*f)
}
export function pin(u,m){
 const arc=feed*Math.PI,total=2*(L+arc)
 u=(u%total+total)%total
 if(u<arc)return [r*Math.cos(u/feed),r*Math.sin(u/feed)]
 u-=arc
 if(u<L){const d=u-deflection(u,m,0,feedShift);return [-r-deflection(d,m,0),-d]}
 u-=L
 if(u<arc)return [-r*Math.cos(u/feed),-L-r*Math.sin(u/feed)]
 u-=arc
 const d=L-u-deflection(L-u,m,1,feedShift)
 return [r+deflection(d,m,1),-d]
}
export function joint(i,m,slip){
 const q=(i+.5)*pitch+(m.output+slip)*feed
 // Distribute the drum's small angular compliance along each straight run,
 // keeping its wrapped portion locked to the actual drum angle.
 let y=pin(q,m)[1],a=clamp(-y/L)
 return pin(q+(m.lash-slip)*feed*a,m)
}
