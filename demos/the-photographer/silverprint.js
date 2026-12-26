// The shutter fixes the last exposed image before the first await.
// Meter, turn upright and print in slices, leaving input and the street live.
import {surface} from './grain.js';
const rest=()=>globalThis.scheduler?.yield?.()||new Promise(r=>setTimeout(r,0));
const curve=Float32Array.from({length:2041},(_,i)=>{
 const n=i/2040;return 250*(n-.085*Math.sin(6.2831853*n))
});
function jpeg(canvas){
 return new Promise((resolve,reject)=>{
  canvas.toBlob(blob=>{
   if(!blob){reject(new Error('No exposure'));return}
   const reader=new FileReader();
   reader.onload=()=>resolve(reader.result);
   reader.onerror=reader.onabort=()=>reject(new Error('No print'));
   reader.readAsDataURL(blob)
  },'image/jpeg',.938)
 })
}
export async function positive(renderer,target,count){
 const w=target.width,h=target.height,pixels=new Uint8Array(4*w*h);
 await renderer.readRenderTargetPixelsAsync(target,0,0,w,h,pixels);
 if(renderer.getContext().isContextLost())return '';
 const margin=Math.round(w*.049),foot=margin*3;
 const W=w+margin*2,H=h+margin+foot;
 const g=surface(W,H),plate=g.createImageData(W,H),data=plate.data;
 const edgeX=Float32Array.from({length:w},(_,i)=>1-.414*(i/w-.5)**2);
 let seed=7153+count;
 function grain(){
  seed=(Math.imul(1664525,seed)+1013904223)>>>0;
  return seed/4294967296-.5
 }
 let light=0,last=performance.now();
 for(let row=0;row<H;row++){
  const y=row-margin,v=.414*(y/h-.5)**2;
  const trim=y<0||y>=h;
  let i=((h-y-1)*w)*4;
  for(let col=0,j=row*W*4;col<W;col++,j+=4){
   const x=col-margin;
   if(trim||x<0||x>=w){
    const n=grain()*7;
    data[j]=236+n;data[j+1]=223+n;data[j+2]=194+n
   }else{
    const warm=.258*pixels[i]+.607*pixels[i+1]+.135*pixels[i+2];
    const val=7+(edgeX[x]-v)*curve[(warm*8+.5)|0]+8*grain();
    light+=warm;i+=4;
    data[j]=val+6;data[j+1]=val+1;data[j+2]=val*.946
   }
   data[j+3]=255
  }
  if(row%21===0&&performance.now()-last>2.1){
   await rest();last=performance.now()
  }
 }
 if(light/(w*h)<.65)return '';
 g.putImageData(plate,0,0);
 const y=h+margin+foot*.642;
 g.fillStyle='#31291d';g.font=w*.057+'px Hand';
 g.fillText('Market St.   June 18, 1946',margin,y,w*.716);
 g.textAlign='right';g.fillStyle='#7d3a23';g.font=w*.035+'px Block';
 g.fillText('No. '+String(count).padStart(2,'0'),W-margin,y,w*.15);
 return jpeg(g.canvas)
}

// Colour prints on the last roll use the exact displayed image, after
// processing but before the controls. Do not wait for the next street tick.
export async function windowPrint(expose,count,caption){
 const {w,h,rgba}=await expose();
 if(!rgba?.length)return '';
 const s=Math.min(w,h),border=Math.max(9,Math.round(.044*s));
 const foot=Math.round(s*.142);
 const g=surface(w+border*2,h+border+foot);
 g.fillStyle='#efe1c5';g.fillRect(0,0,g.canvas.width,g.canvas.height);
 const tile=g.createImageData(w,h);
 let last=performance.now();
 for(let j=0;j<h;j++){
  const i=w*4*(h-1-j);
  tile.data.set(rgba.subarray(i,i+4*w),4*w*j);
  if(j%72===0&&performance.now()-last>2.1){await rest();last=performance.now()}
 }
 g.putImageData(tile,border,border);
 const baseline=h+border+foot*.604;
 g.fillStyle='#3c2b19';g.font=s*.071+'px Hand';
 g.fillText(caption,border,baseline,w*.554);
 g.textAlign='right';g.fillStyle='#75391e';g.font=s*.036+'px Block';
 g.fillText('JUNE 18, 1946    /    '+String(count).padStart(2,'0'),border+w,baseline,w*.392);
 return jpeg(g.canvas)
}
