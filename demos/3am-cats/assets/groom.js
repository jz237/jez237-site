// One seamless field in fibre coordinates, shared by all six skins. The
// coarse ridges set the parting of a lock. The finer strands arc together
// near its tip. Mip levels integrate the pattern as the cat walks away.
import * as T from './three.module.min.js';
let field;
export function grooming(){
  if(field)return field;
  const d=512,mask=d-1,size=d*d;
  const locks=new Float32Array(size),fibres=new Float32Array(size);
  let next=370041;
  const random=()=>((next=Math.imul(next,1664525)+1013904223>>>0)/4294967296);
  // Row-addressable triangles for tapered, wrapped curved needles. No
  // canvas compositing or GPU readbacks during loading or play.
  for(let k=0;k<3100;k++){
    const u0=random()*d,v0=0|random()*d;
    const arc=(random()-.5)*10,turn=(random()-.5)*12,L=28+Math.floor(random()*83);
    const slope=random()-.5,width=3+random()*8;
    for(let j=0;j<L;j++){
      const s=j/L;
      const x=u0+s*turn+arc*s*(1-s),y=(v0+j&mask)*d;
      const w=1+width*(1-s*.87);
      for(let i=Math.floor(x-w);i<=x+w;i++){
        const h=1-Math.abs(x-i)/w;
        if(h>0)locks[y+(i&mask)]+=h*slope*(1-Math.abs(s-.45)*1.74);
      }
    }
    for(let h=0;h<9;h++){
      const root=(random()-.5)*width*2.2,tilt=(random()-.5)*6;
      const length=14+Math.floor(L*random()*.92);
      const y0=v0+Math.round(random()*L*.34);
      const intensity=(random()-.458)*1.64;
      for(let j=0;j<length;j++){
        const s=j/length,y=(y0+j&mask)*d,t=(j+y0-v0)/L;
        const x=u0+t*turn+arc*t*(1-t)+root*(1-.49*s)+tilt*s;
        const ix=Math.floor(x),h=x-ix;
        const w=intensity*Math.min(1,7*s,1.85-1.81*s);
        fibres[y+(ix&mask)]+=w*(1-h);
        fibres[y+(ix+1&mask)]+=w*h;
      }
    }
  }
  const byte=x=>Math.round(Math.min(255,Math.max(0,x*255)));
  const data=new Uint8Array(size*4);
  for(let i=0;i<size;i++){
    const a=i&~mask;
    data[4*i]=byte(.5+.374*fibres[i]);
    data[4*i+1]=byte(.5+.416*(fibres[a+(i+1&mask)]-fibres[a+(i-1&mask)]));
    data[4*i+2]=byte(.5+.742*locks[i]);
    data[4*i+3]=byte(.5+.945*(locks[a+(i+2&mask)]-locks[a+(i-2&mask)]));
  }
  const tex=new T.DataTexture(data,d,d);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.generateMipmaps=true;tex.minFilter=T.LinearMipMapLinearFilter;
  tex.magFilter=T.LinearFilter;tex.anisotropy=2;tex.needsUpdate=true;
  field=tex;return tex;
}
