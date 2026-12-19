// Only the reference track is predictable. The steering, startle reflex,
// water, predator and neighbour responses remain live at every step.
export function silverLane(out,{h,w:side,seed,dl,lag},e,smooth){
 const d=e-lag;
 const u=d*.246+.58+.91*dl+.12*side;
 const y=2.49+.82*Math.sin(1.92*u+.06*d)+h*.73+.19*Math.sin(d*1.03+seed*7);
 const radius=3.17+.5*Math.sin(.24*d)+side*.69+.089*Math.cos(d*1.2+seed*8);
 out.set(radius*Math.sin(u),y,radius*Math.cos(u));
 // Lift the lower ranks over the west spur before the slope
 // compresses several lanes against the same piece of limestone.
 const rise=1-smooth(.907,2.69,Math.hypot(out.x+2.69,(out.z+.713)*1.12));
 out.y+=rise*(.437+.713*(1.-smooth(1.09,2.691,y)));
 out.y+=.273*(1.-smooth(.331,1.233,Math.hypot(out.x+3.014,out.z+.749)))*(1.-smooth(1.91,2.525,y));
}

// This self-contained function also runs in the bundled blob worker.
function sampleBlock(lane){
 let fish,order;
 const point={set(x,y,z){this.x=x;this.y=y;this.z=z}};
 function smooth(a,b,x){x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
 self.onmessage=({data:{base,members,scan,recycle}})=>{
   if(scan){
     // Candidate pairs for schooling and collision avoidance. The
     // extra 24 cm covers movement during the round trip. The frame
     // thread rejects this table whenever the bound no longer holds.
     const {points,bits}=scan,n=points.length/3,stride=(n+31)>>5;
     bits.fill(0);
     // Sweep in x. The output remains indexed in original fish order,
     // so steering and contact impulses are solved in the same order.
     if(!order||order.length!==n)order=Uint16Array.from({length:n},(_,i)=>i);
     order.sort((a,b)=>points[3*a]-points[3*b]);
     for(let a=0;a<n;a++)for(let b=a+1;b<n;b++){
       const i=order[a],j=order[b];
       const x=points[3*i]-points[3*j];
       if(x<-.71)break;
       const y=points[3*i+1]-points[3*j+1],z=points[3*i+2]-points[3*j+2];
       if(x*x+y*y+z*z>.71*.71)continue;
       bits[i*stride+(j>>5)]|=1<<(j&31);
       bits[j*stride+(i>>5)]|=1<<(i&31);
     }
     self.postMessage({scan},[points.buffer,bits.buffer]);return;
   }
   if(members)fish=members;
   // Two seconds at 32 Hz plus the spline and velocity look-ahead.
   const data=recycle?.data||new Float32Array(70*fish.length*3);
   const drift=recycle?.drift||new Float32Array(140*fish.length);
   let index=0;
   const rhythm=recycle?.rhythm||new Float32Array(data.length);
   let j=0;
   for(let k=-1;k<69;k++)for(const f of fish){
     const e=base+k/32,cycle=e*(1.563+.426*f.seed)+5.31*f.h+f.seed*47.2;
     rhythm[j]=.106*Math.sin(e*1.2+f.seed*21);
     rhythm[j+1]=smooth(-.726,.416,Math.sin(cycle)+.321*Math.sin(cycle*2.338));
     const at=(e+17)%49.6-1.18*f.dl-f.lag;
     rhythm[j+2]=smooth(2,2.28,at)*smooth(3.68,2.43,at);
     lane(point,f,e,smooth);
     const d=e-f.lag;
     drift[index++]=.059*Math.cos(d*1.52+f.seed*28.);
     drift[index++]=.026*Math.sin(d*2.15+f.seed*55.);
     data[j++]=point.x;data[j++]=point.y;data[j++]=point.z;
   }
   self.postMessage({base,data,rhythm,drift},[data.buffer,rhythm.buffer,drift.buffer]);
 };
}
function interpolate(a,i,s,t){
 const b=a[i-s],c=a[i],d=a[i+s],e=a[i+2*s];
 return c+.5*t*((d-b)+t*((2*b-5*c+4*d-e)+t*(3*(c-d)+e-b)));
}
export function lanesAhead(fish){
 if(!globalThis.Worker||navigator.hardwareConcurrency<4)return null;
 let worker,url;
 try{
   url=URL.createObjectURL(new Blob(['(',sampleBlock.toString(),')(',silverLane.toString(),');'],{type:'text/javascript'}));
   worker=new Worker(url);
 }catch{return null}finally{if(url)URL.revokeObjectURL(url)}
 let current,next,active,recycle,pending=false;
 let members=fish.map(({lag,dl,h,w,seed})=>({lag,dl,h,w,seed}));
 const stride=fish.length*3;
 function stop(){worker?.terminate();worker=active=next=current=null}
 worker.onerror=e=>{e.preventDefault();stop()};
 worker.onmessageerror=stop;
 const n=fish.length,words=(n+31)>>5;
 const make=()=>({points:new Float32Array(3*n),bits:new Uint32Array(words*n)});
 let candidates=null,spare=make(),reserve=make(),sent=-10;
 worker.onmessage=({data})=>{
   if(data.scan){spare=candidates||reserve;reserve=null;candidates=data.scan}
   else {next=data;pending=false}
 };
 function nearby(e){
   if(!worker)return null;
   if(spare&&(e-sent>.033||e<sent)){
     for(const f of fish)f.p.toArray(spare.points,f.i*3);
     try{
       worker.postMessage({scan:spare},[spare.points.buffer,spare.bits.buffer]);
       spare=null;sent=e;
     }catch{stop();return null}
   }
   if(!candidates)return null;
   for(const f of fish)if(moved(f))return null;
   return candidates.bits;
 }
 function moved(f){
   const p=candidates.points,i=3*f.i;
   const dx=p[i]-f.p.x,dy=p[i+1]-f.p.y,dz=p[i+2]-f.p.z;
   return dx*dx+dy*dy+dz*dz>.0144;
 }
 function advance(e,live){
   active=null;
   if(!live||!worker)return;
   const base=Math.floor(e/2)*2;
   if(next?.base===base){recycle=current;current=next;next=null}
   if(current?.base===base)active=current;
   const need=active?base+2:base;
   if(!pending&&next?.base!==need&&(!active||e-base>1.2)){
     pending=true;
     try{worker.postMessage({base:need,members,recycle},recycle?[recycle.data.buffer,recycle.rhythm.buffer,recycle.drift.buffer]:[]);
       members=recycle=null}catch{stop()}
   }
 }
 function sample(out,i,e){
   if(!active)return false;
   const x=(e-active.base)*32,k=Math.floor(x),t=x-k,j=(k+1)*stride+i*3;
   const a=active.data;
   out.set(interpolate(a,j,stride,t),interpolate(a,j+1,stride,t),interpolate(a,j+2,stride,t));
   return true;
 }
 function rhythm(out,i,e){
   if(!active)return false;
   const x=(e-active.base)*32,k=Math.floor(x),t=x-k,j=(k+1)*stride+i*3;
   const a=active.rhythm;
   out.set(interpolate(a,j,stride,t),interpolate(a,j+1,stride,t),interpolate(a,j+2,stride,t));
   return true;
 }
 function sway(out,i,e){
   if(!active)return false;
   const x=(e-active.base)*32,k=Math.floor(x),u=x-k,j=2*((k+1)*n+i);
   out.x+=interpolate(active.drift,j,2*n,u);
   out.y+=interpolate(active.drift,j+1,2*n,u);
   return true;
 }
 return {advance,sample,nearby,moved,rhythm,sway};
}
