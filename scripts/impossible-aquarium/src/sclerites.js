// The far right fan has a small stretch of coenenchyme within a
// centimetre or two of the lens. Preserve the original growth rings
// and their sockets while resolving this surface between them.
import * as T from 'three';
import {v,col,mix,TAU,rng} from './base.js';
import {edge as centre} from './fan-current.js';
const line=v(),delta=v(),nearest=v();
function distance(a,b){
 const u=delta.subVectors(centre,a).dot(line.subVectors(b,a))/Math.max(1.e-14,line.lengthSq());
 return nearest.copy(a).addScaledVector(line,Math.min(1,Math.max(0,u))).distanceToSquared(centre);
}
export const exposed=(a,m,b)=>Math.min(distance(a,m),distance(m,b))<.099**2;
export const sub=8;
const k=36;
export const count=rows=>k*((rows+3)*sub+1);

function slopes(ring,j,side,out){
 const g=ring[j].p;
 const left=ring[j-1]?.p,right=ring[j+1]?.p;
 if(!left)return out.subVectors(right,g);
 if(!right)return out.subVectors(g,left);
 const step=g.distanceTo(side>0?right:left);
 const other=g.distanceTo(side<0?right:left);
 return out.subVectors(right,left).multiplyScalar(Math.min(step,other)*.94/(step+other+1.e-12));
}
export function skin(B,ring,phase,jitter,flow){
 const start=B.count;
 const p=v(),u=v(),z=v(),q=v(),d0=v(),d1=v(),a=v(),shade=col(0);
 const n=(ring.length-1)*sub;
 let previous=0;
 for(let j=0;j<=n;j++){
   const i=Math.min(ring.length-2,Math.floor(j/sub));
   const f=j/sub-i,t=f*f*(3-2*f);
   const A=ring[i],Z=ring[i+1];
   slopes(ring,i,1,d0);slopes(ring,i+1,-1,d1);
   p.copy(A.p).lerp(Z.p,t).addScaledVector(d0,f*(1.-f)**2).addScaledVector(d1,-f*f*(1.-f));
   u.copy(A.u).lerp(Z.u,f).normalize();
   z.copy(A.z).lerp(Z.z,f);z.addScaledVector(u,-u.dot(z)).normalize();
   const h=mix(A.h,Z.h,f),s=mix(A.s,Z.s,f),r=mix(A.r,Z.r,.69*f+.31*t);
   const fade=Math.min(1.,j/(2.*sub),(n-j)/(2.*sub));
   if(j)previous+=p.distanceTo(a);
   a.copy(p);
   const long=previous*1286.+jitter;
   for(let l=0;l<k;l++){
      const angle=TAU*l/k;
      const wave=.097*Math.sin(3*angle+4*s+jitter)+.049*Math.cos(5*angle-4*s);
      const vein=Math.sin(11*angle-.847*Math.cos(1.824*long)+.34*long);
      const wart=Math.max(0,Math.cos(6*angle+3.741*long))*Math.max(0,Math.sin(9*angle-1.852*long));
      const rib=.033*vein+.083*wart+.013*Math.sin(14*angle-4.707*long);
      const size=r*(1.+wave+fade*rib);
      q.copy(p).addScaledVector(u,Math.cos(angle)*size*1.08).addScaledVector(z,.813*Math.sin(angle)*size);
      shade.copy(A.dye).lerp(Z.dye,f).multiplyScalar(.91+.081*vein+.42*wart);
      B.sample(q,shade,2,h,flow*h*h,phase);
   }
 }
 const step=Array.from({length:ring.length},(_,i)=>i*sub);
 const medium=Array.from({length:ring.length*2-1},(_,i)=>i*sub/2);
 B.close(start,k,[11,medium],[6,step]);
}

// A tiling, linear-height field for the little mineral spindles in
// the skin. Two grain sizes interrupt the alignment of the bundles.
// Store the slope as well as the depth so distant highlights filter
// down instead of shimmering at the edge of the fan.
export function grainMap(){
 const size=512,mask=size-1,R=rng(84312);
 const field=new Float32Array(size*size);
 const shade=new Float32Array(size*size);
 for(let i=0;i<8251;i++){
    const x=R(0,size),y=R(0,size);
    const fine=i>1327;
    const family=R();
    const direction=.441+.397*Math.sin(x*TAU*3/size)+.294*Math.cos(y*TAU*4/size);
    const a=direction+(fine?R(-2.7,2.7):R(-.49,.49));
    const c=Math.cos(a),s=Math.sin(a);
    const width=fine?R(.996,2.72):R(2.143,5.331);
    const reach=width*(fine?R(1.08,2.77):R(1.97,4.638));
    const h=(fine?.272:.68)*R(.35,1.19);
    const glow=(fine?.921:.631)*family*family;
    const warp=R(-.413,.491),tilt=R(-.361,.367);
    const L=Math.ceil(Math.abs(reach*c)+width*1.53*Math.abs(s));
    const V=Math.ceil(Math.abs(reach*s)+width*1.53*Math.abs(c));
    for(let j=-V;j<=V;j++)for(let k=-L;k<=L;k++){
       const u=(k*c+j*s)/reach;
       if(Math.abs(u)>1.)continue;
       const z=(j*c-k*s)/width+warp*u*u+tilt*u;
       const rho=1.-u*u-z*z;
       if(rho<=0)continue;
       const spine=Math.sqrt(rho)*(.884+.153*Math.cos(13.414*u+2.17*z));
       const index=((Math.floor(y)+j)&mask)*size+((Math.floor(x)+k)&mask);
       const q=spine*h;
       field[index]=Math.max(field[index],q)+Math.min(field[index],q)*.216;
       shade[index]=Math.max(shade[index],spine*glow);
    }
 }
 const data=new Uint8Array(4*size*size);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const k=y*size+x;
    const gx=field[y*size+((x+1)&mask)]-field[y*size+((x-1)&mask)];
    const gy=field[((y+1)&mask)*size+x]-field[((y-1)&mask)*size+x];
    data[4*k]=Math.round(127.5+127*Math.tanh(gx*2.98));
    data[4*k+1]=Math.round(127.5+127*Math.tanh(gy*2.98));
    data[4*k+2]=Math.round(255*Math.min(1.,field[k]*1.173));
    data[4*k+3]=Math.round(255*Math.min(1.,shade[k]*1.116));
 }
 const tex=new T.DataTexture(data,size,size);
 tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;
 tex.generateMipmaps=true;tex.needsUpdate=true;
 return tex;
}
