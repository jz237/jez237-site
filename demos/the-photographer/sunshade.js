import * as T from 'three';
import {Batch,mat} from './batch.js';
import {elevation} from './frontage.js';
import {collars} from './stipple.js';
import {duckWeave} from './webbing.js';

// One breadth of duck. UV.x counts the sewn widths. The last unit of
// UV.y follows the roller and valance, including the turn at the hem.
const columns=Array.from({length:17},(_,i)=>(1-Math.cos(Math.PI*i/16))*.5);
const run=[0,.215,.51,.753,.941,1,1.079,1.192,1.73,2];
const coarse=[4,4,4,4,4,2,2,2,1,1];
const sin=Math.sin,pi=Math.PI;
function pattern(){
 const ix=[],p=new Float32Array(run.length*columns.length*3);
 const uv=new Float32Array(run.length*columns.length*2);
 const piece=new T.BufferGeometry();
 piece.setAttribute('position',new T.BufferAttribute(p,3));
 piece.setAttribute('uv',new T.BufferAttribute(uv,2));
 const dye=new Float32Array(run.length*columns.length);
 piece.setAttribute('dye',new T.BufferAttribute(dye,1));
 const n=columns.length;
 for(let j=0;j<run.length-1;j++){
  const step=coarse[j],next=coarse[j+1];
  for(let k=0;k<n-1;k+=step){
   const a=j*n+k;
   if(step!==next)ix.push(a,a+n,a+n+next,a,a+n+next,a+step,a+step,a+n+next,a+n+step);
   else ix.push(a,a+n,a+step,a+step,a+n,a+n+step)
  }
 }
 piece.setIndex(ix);
 return (i,count,depth,w,stitch)=>{
  let idx=0;
  for(const v of run)for(const u of columns){
   const across=(i+u)/count;
   const hem=Math.sqrt(Math.max(0,4*u*(1-u)));
   const drape=sin(across*pi);
   const wave=sin((i+u)*.87+stitch);
   const stretch=.012*drape+.0015*wave;
   let y,z;
   if(v<=1){
    const slack=.029+.017*wave+.068*drape+.012*hem;
    y=-.928*v-slack*sin(v*pi)-stretch*v;
    z=.035+v*(depth-.028)
   }else{
    const q=v-1;
    const fall=.192+.111*hem+.004*sin((i+u)*2.843+stitch);
    y=-.928-stretch-(q<=.192?q*.409:.07853+(fall-.054)*(q-.192)/.808);
    z=depth+.007+.044*sin(Math.min(q/.192,1)*pi/2)+
      (wave*.016+.008*hem+.004*sin(7*(i+u)))*q*q
   }
   p[idx*3]=w*u;p[idx*3+1]=y;p[idx*3+2]=z;
   uv[idx*2]=i+u;uv[idx*2+1]=v;
   dye[idx]=(.964+.033*wave)*(1-.084*drape*hem-.092*Number(v===1.192));
   idx++
  }
  piece.computeVertexNormals();
  return piece
 }
}

export function draper(map){
 map.colorSpace=T.NoColorSpace;
 const cloth=mat(map,{side:T.DoubleSide});
 cloth.customProgramCacheKey=()=>'twill';
 cloth.onBeforeCompile=duckWeave;
 const shades=new Batch(cloth),apron=elevation(shades);
 const cut=pattern(),tone=new T.Color();
 function fit(basis,x,y,width,tint,depth,striped){
  const count=Math.round(width/.32),w=width/count;
  shades.basis=basis;
  for(let i=0;i<count;i++){
   const where=x-width/2+i*w;
   tone.set(i%2&&striped?0xe9d6af:tint).multiplyScalar(1.071+.084*sin((i+.4)*6.72+width));
   shades.add(cut(i,count,depth,w,width),where,y,0,1,1,1,tone)
  }
  apron.section()
 }
 function mount(block){
  const group=shades.flush(block);
  group.name='Cotton duck • nine sunshades';apron.index(group)
 }
 return {fit,mount,metal:collars(map)}
}
