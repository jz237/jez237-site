// Lighting between the soft arms of the anemone. A ring on one arm
// sees its neighbours as short lengths of cylinder. Sum the solid angle
// they cover at that ring, preserving the direction of the blocked light.
// The mesh can then evaluate the result around the whole circumference.
import * as T from 'three';

export function shelter(m,stride,U){
 // The contact solver has fifteen positions from foot to tip. Integrate
 // pairs at eight of them. There is no history to reset after a seek.
 const K=(stride+1)>>1,N=m*K;
 const curve=new Float32Array(N*12);
 const tex=new T.DataTexture(curve,K*3,m,T.RGBAFormat,T.FloatType);
 tex.minFilter=tex.magFilter=T.NearestFilter;
 tex.generateMipmaps=false;tex.needsUpdate=true;
 U.shelter.value=tex;
 const cell=.084,span=cell*cell;
 const list=new Uint16Array(16*16*16),next=new Uint16Array(N);
 const radius=new Float32Array(N),area=new Float32Array(N);
 const positions=new Float32Array(N*3),axes=new Float32Array(N*3);
 const key=(i,j,k)=>(i&15)|((j&15)<<4)|((k&15)<<8);

 // Approximate the positive cosine lobe by (.4 + .6 cos theta)^2.
 // The constant, linear, squared and cross terms can all be accumulated
 // before drawing. The vertex shader uses a different normal for each side.
 function shadow(i,x,y,z,w,iso){
    const b=i*12;
    curve[b]+=w*x;curve[b+1]+=w*y;curve[b+2]+=w*z;curve[b+3]+=w;
    curve[b+4]+=w*(x*x+iso);curve[b+5]+=w*(y*y+iso);curve[b+6]+=w*(z*z+iso);
    curve[b+8]+=w*x*y;curve[b+9]+=w*y*z;curve[b+10]+=w*z*x;
 }
 function apply(p,rest){
   list.fill(0);curve.fill(0);
   for(let i=0;i<N;i++){
     const finger=Math.floor(i/K),h=i-finger*K;
     const at=finger*stride+h*2,k=4*at,u=i*3;
     const lo=h===0?k:k-4,hi=h===K-1?k:k+4;
     const dx=p[hi]-p[lo],dy=p[hi+1]-p[lo+1],dz=p[hi+2]-p[lo+2];
     const l=Math.sqrt(dx*dx+dy*dy+dz*dz+.00000001);
     axes[u]=dx/l;axes[u+1]=dy/l;axes[u+2]=dz/l;
     const x=positions[u]=p[k],y=positions[u+1]=p[k+1],z=positions[u+2]=p[k+2];
     const r=radius[i]=rest[at]*p[k+3];
     const s=area[i]=(2/Math.PI)*r*l;
     // The hash wraps, the geometry does not. A pair leaves the
     // neighbourhood with zero contribution and zero slope.
     const gx=Math.floor(x/cell),gy=Math.floor(y/cell),gz=Math.floor(z/cell);
     for(let a=gz-1;a<=gz+1;a++)for(let b=gy-1;b<=gy+1;b++)for(let c=gx-1;c<=gx+1;c++){
       for(let n=list[key(c,b,a)];n;n=next[n-1]){
         const j=n-1;
         if(j>=finger*K)continue;
         const v=3*j;
         const X=positions[v]-x,Y=positions[v+1]-y,Z=positions[v+2]-z;
         const d2=X*X+Y*Y+Z*Z;
         if(d2>=span)continue;
         const min=r+radius[j],norm=1/Math.sqrt(d2+.000128),h=d2/span,taper=1.-h*h;
         // As two tips press together their direction is less certain.
         // Distribute that portion evenly over the sphere.
         const iso=(1.-d2*norm*norm)/3;
         const ex=X*norm,ey=Y*norm,ez=Z*norm;
         const f=ex*axes[u]+ey*axes[u+1]+ez*axes[u+2];
         const g=ex*axes[v]+ey*axes[v+1]+ez*axes[v+2];
         // Convolve the projection with a patch about one knot
         // long. A neighbour cannot collapse to a singular point.
         const w=1.219*taper*taper/(d2+.000349+.144*min*min);
         // A segment seen along its axis presents less area.
         shadow(j,-ex,-ey,-ez,w*s*Math.sqrt(1.-.95*f*f),iso);
         shadow(i,ex,ey,ez,w*area[j]*Math.sqrt(1.-.95*g*g),iso);
       }
     }
     const id=key(gx,gy,gz);
     next[i]=list[id];list[id]=i+1;
   }
   tex.needsUpdate=true;
 }
 return {apply,curve,knots:K};
}

export const shadeOfArms=/*glsl*/`
 uniform highp sampler2D shelter;
 float blockedAt(ivec2 uv,vec3 n){
    vec4 linearTerm=texelFetch(shelter,uv,0);
    vec3 squareTerm=texelFetch(shelter,uv+ivec2(1,0),0).xyz;
    vec3 mixTerm=texelFetch(shelter,uv+ivec2(2,0),0).xyz;
    float second=dot(squareTerm,n*n)+2.*dot(mixTerm,n*n.yzx);
    return .16*linearTerm.w+.48*dot(n,linearTerm.xyz)+.36*second;
 }
 float nearby(int row,float t,vec3 n){
    float q=t*7.;
    int i=min(int(q),6);
    float a=blockedAt(ivec2(3*i,row),n);
    float b=blockedAt(ivec2(3*i+3,row),n);
    return max(.0,mix(a,b,q-float(i)));
 }
`;
