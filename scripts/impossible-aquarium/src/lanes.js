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
 let fish;
 const point={set(x,y,z){this.x=x;this.y=y;this.z=z}};
 function smooth(a,b,x){x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
 self.onmessage=({data:{base,members}})=>{
   if(members)fish=members;
   // Two seconds at 32 Hz plus the spline and velocity look-ahead.
   const data=new Float32Array(70*fish.length*3);
   let j=0;
   for(let k=-1;k<69;k++)for(const f of fish){
     lane(point,f,base+k/32,smooth);
     data[j++]=point.x;data[j++]=point.y;data[j++]=point.z;
   }
   self.postMessage({base,data},[data.buffer]);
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
 let current,next,active,pending=false;
 let members=fish.map(({lag,dl,h,w,seed})=>({lag,dl,h,w,seed}));
 const stride=fish.length*3;
 function stop(){worker?.terminate();worker=active=next=current=null}
 worker.onerror=e=>{e.preventDefault();stop()};
 worker.onmessageerror=stop;
 worker.onmessage=({data})=>{next=data;pending=false};
 function advance(e,live){
   active=null;
   if(!live||!worker)return;
   const base=Math.floor(e/2)*2;
   if(next?.base===base){current=next;next=null}
   if(current?.base===base)active=current;
   const need=active?base+2:base;
   if(!pending&&next?.base!==need&&(!active||e-base>1.2)){
     pending=true;
     try{worker.postMessage({base:need,members});members=null}catch{stop()}
   }
 }
 function sample(out,i,e){
   if(!active)return false;
   const x=(e-active.base)*32,k=Math.floor(x),t=x-k,j=(k+1)*stride+i*3;
   const a=active.data;
   out.set(interpolate(a,j,stride,t),interpolate(a,j+1,stride,t),interpolate(a,j+2,stride,t));
   return true;
 }
 return {advance,sample};
}
