import * as T from 'three';
import {rng,TAU,sat} from './base.js';

// A square of calcium carbonate, stamped at several scales before it is
// projected onto the three axes of the rock. Independent normals keep
// sub-centimetre pores legible without screen-space derivative blocks.
export function aragonite(grains=false){
  const N=512,M=N-1,rand=rng(grains?127:731),L=N*N;
  const height=new Float32Array(L),wear=new Float32Array(L);
  const idx=(x,y)=>(x&M)+N*(y&M);
  const data=new Uint8Array(L*4);
  for(let i=0;i<L;i++)height[i]=rand(-.069,.069)+rand(-.069,.069);
  function stamp(x,y,a,b,theta,bias,lip,pigment,uneven=.17){
    const sin=Math.sin(theta),cos=Math.cos(theta);
    const w=Math.ceil(1.38*Math.max(a,b));
    const x0=Math.floor(x),y0=Math.floor(y),k=rand(0,TAU);
    for(let j=y0-w;j<=y0+w;j++)for(let i=x0-w;i<=x0+w;i++){
       const dx=i-x,dy=j-y;
       let u=(dx*cos+dy*sin)/a,t=(dy*cos-dx*sin)/b;
       let r2=u*u+t*t;
       if(r2>1.88)continue;
       const r=Math.sqrt(r2)+uneven*(.74*Math.sin(t*4+k)*Math.cos(u*5-k)+.31*Math.sin(u*6+7*t+k));
       if(r>=1.21)continue;
       const h=sat((1.-r*r)*1.67);
       const l=sat(1.-4.78*Math.abs(r-.90));
       const mask=h*h*(3-2*h);
       const m=idx(i,j);
       height[m]+=bias*mask+lip*l*l;
       wear[m]+=pigment*mask-.15*lip*l;
    }
  }
  if(grains){
    for(let j=0;j<26700;j++){
      const w=rand(.41,1.87);
      stamp(rand(0,N),rand(0,N),w,w*rand(.51,.98),rand(0,TAU),rand(.12,.38),.0,rand(-.36,.38),.09);
    }
    for(let j=0;j<260;j++){
      const w=rand(1.56,4.81);
      stamp(rand(0,N),rand(0,N),w,w*rand(.23,.66),rand(0,TAU),rand(.13,.27),-.13,rand(-.47,.43),.069);
    }
  }else{
    for(let j=0;j<2960;j++){
      const w=rand(1.,6.97);
      stamp(rand(0,N),rand(0,N),w,w*rand(.41,1),rand(0,TAU),rand(-.25,.26),.03,rand(-.079,.087));
    }
    // Open the older, larger borings first. Adjoining holes break through,
    // leaving irregular pockets with just a fragment of the original rim.
    for(let j=0;j<48;j++){
      const x=rand(0,N),y=rand(0,N),w=rand(5.3,15.8),a=rand(0,TAU);
      stamp(x,y,w,w*rand(.43,.96),a,rand(-.43,-.24),.108,-.118,.21);
      for(let i=0;i<6;i++){
        const p=a+rand(-1.19,1.19)+Math.PI*(i%2),f=w*rand(.5,1.47);
        stamp(x+Math.cos(p)*f,y+Math.sin(p)*f,w*rand(.19,.57),w*rand(.18,.51),p,rand(-.32,-.132),.099,-.074);
      }
    }
    // Repeated grazing leaves arcs of short pale scratches following one another.
    for(let j=0;j<18;j++){
      const ang=rand(0,TAU),x=rand(0,N),y=rand(0,N);
      const count=rand(3,9),space=rand(2.6,4.2);
      for(let k=0;k<count;k++){
        const a=ang+.051*k;
        stamp(x+Math.cos(a)*k*space,y+Math.sin(a)*k*space,rand(3.6,7.2),rand(.61,1.98),a+1.57,-.117,.067,rand(.23,.46),.09);
      }
    }
    // Irregular boring sponges, on top of exposed patches of smaller corallites.
    for(let j=0;j<377;j++){
      let x=rand(0,N),y=rand(0,N),diam=rand(1.13,5.38),phase=rand(0,TAU);
      let count=rand(5,18);
      for(let k=0;k<count;k++){
        const a=2.4*k+phase,r=Math.sqrt(k)*diam*2.36,w=diam*rand(.44,1.12);
        stamp(x+r*Math.sin(a),y+r*Math.cos(a),w,w*rand(.59,1.),rand(0,TAU),rand(-.56,-.216),rand(.085,.224),rand(-.223,-.1));
      }
    }
    // Paired tooth rows crop a little patch of turf back to bare lime.
    for(let k=0;k<17;k++){
      const x=rand(0,N),y=rand(0,N),a=rand(0,TAU),s=Math.sin(a),c=Math.cos(a);
      const size=rand(.51,1.32);
      for(let j=0;j<2;j++)for(let m=0;m<12;m++){
        const f=m/11-.5,r=(j-.5)*7.3-5.6*f*f,b=f*13;
        stamp(x+size*(r*c-b*s),y+size*(r*s+b*c),size*rand(2.71,3.93),
          size*rand(.51,.92),a-.18*f,-.032,.014,rand(.133,.239),.037);
      }
    }
    for(let j=0;j<11200;j++){
      const w=rand(.42,1.46);
      stamp(rand(0,N),rand(0,N),w,w*rand(.68,1.),rand(0,TAU),rand(-.31,.106),.05,rand(-.154,.14),.07);
    }
  }
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
    const m=idx(i,j),z=4*m;
    const slope=grains?.76:.92;
    data[z]=255*sat(height[m]+.5);
    data[z+1]=255*sat(.5+slope*(height[idx(i-1,j)]-height[idx(i+1,j)]));
    data[z+2]=255*sat(.5+slope*(height[idx(i,j-1)]-height[idx(i,j+1)]));
    data[z+3]=255*sat(wear[m]+.5);
  }
  const tile=new T.DataTexture(data,N,N,T.RGBAFormat);
  tile.wrapS=tile.wrapT=T.RepeatWrapping;
  tile.minFilter=T.LinearMipMapLinearFilter;tile.magFilter=T.LinearFilter;tile.generateMipmaps=true;
  tile.anisotropy=2;tile.needsUpdate=true;
  return tile;
}
