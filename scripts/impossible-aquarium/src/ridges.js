// A colony grows in radial files. New rows start in the spaces
// opening between older ones. Use the very same positions for the
// mineral cups on the plate and the retractile animals within them.
import * as T from 'three';
import {rng,TAU,smooth} from './base.js';

const rows=[];
function seed(){
 const R=rng(671289);
 for(let j=0;j<168;j++){
   const phase=R(0,TAU),offset=R(-.19,.19),n=R(.892,.957);
   const start=j%2?R(.482,.636):j%4?R(.245,.374):R(.06,.159);
   let a=R(-.241,.492);
   for(let r=start;r<n;r+=R(.0212,.0337)){
      a=.63*a+R(-.167,.142);
      const t=(j+.422+offset+a)*TAU/168+.093*r+.024*Math.sin(r*6.+j*TAU/12)+.006*Math.sin(17.*r+phase);
      if(R()<.147)continue;
      const size=R(.0041,.0076)*(1.-.213*smooth(.763,.963,r));
      rows.push({x:r*Math.cos(t),y:r*Math.sin(t),size,t,r,value:R()});
   }
 }
}
seed();
export const cups=rows;

export function lattice(){
 const side=1024,half=side/2;
 const data=new Uint8Array(side*side*4);
 for(const {x,y,size,value} of rows){
   const cx=x*half+half-.5,cy=y*half+half-.5;
   const width=size*half,w=width*1.827;
   for(let v=Math.ceil(cy-w);v<=cy+w;v++){
     const dy=(v-cy)/width;
     for(let u=Math.ceil(cx-w);u<=cx+w;u++){
       const dx=(u-cx)/width;
       const d=Math.sqrt(dx*dx+dy*dy);
       const i=4*(v*side+u);
       if(d>1.823)continue;
       const g=(d-.941)*2.976;
       const rim=Math.exp(-g*g)*(.743+.254*value);
       const pit=1.-smooth(.339,.947,d);
       const halo=1.-smooth(.676,1.822,d);
       data[i]=Math.max(data[i],pit*255);
       data[i+1]=Math.max(data[i+1],rim*255);
       data[i+2]=Math.max(data[i+2],value*halo*255);
       data[i+3]=Math.max(data[i+3],halo*255);
     }
   }
 }
 const tex=new T.DataTexture(data,side,side);
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;
 tex.generateMipmaps=true;tex.needsUpdate=true;
 return tex;
}
