import * as T from 'three';
import {v,meshData,put,TAU,mix,clamp,smooth,sat,rng,unit} from './base.js';
import {common,lens,marine} from './light.js';
import stoneData from './data/stone.gz';

const V=common+lens+`
 varying vec3 P,N;
 varying float A;
 attribute float occ;
 void main(){
   P=position;N=normal;A=occ;
   gl_Position=projectWet(position);
 }`;
const material=common+marine+`
 varying vec3 P,N;
 varying float A;
 vec4 rockTex(vec3 p,vec3 wn){
   return texture2D(stone,p.zy)*wn.x+texture2D(stone,p.xz)*wn.y+texture2D(stone,p.xy)*wn.z;
 }
 // Perturb a surface with a height gradient in its own tangent frame.
 vec3 relief(vec3 p,vec3 n,float h){
   vec3 dx=dFdx(p),dy=dFdy(p),r1=cross(dy,n),r2=cross(n,dx);
   float det=dot(dx,r1);
   vec3 grad=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);
   return normalize(abs(det)*n-grad+1.e-11);
 }
 void main(){
   vec3 n=normalize(N);
   vec3 nw=n*n;nw*=nw;nw/=max(.0001,nw.x+nw.y+nw.z);
   vec3 q=P;
   vec4 fat=rockTex(q*vec3(.43,.61,.43),nw);
   vec4 detail=rockTex(q*vec3(1.58,2.49,1.55)+.28,nw);
   vec4 sand=rockTex(q*4.77+.17,nw);
   float ao=A;
   vec3 c;
 #ifdef IS_SAND
   vec2 xz=P.xz;
   vec2 uv=xz*.213;
   float w=sin((xz.y+.3*xz.x+.25*fat.g)*42.+sin(xz.x*3.46)*.93+2.5*fat.r);
   float mound=texture2D(stone,xz*.64).r;
   float seam=smoothstep(-.4,.93,w);
   float contact=smoothstep(.32,.79,.6*fat.g+.4*mound);
   c=mix(vec3(.44,.29,.157),vec3(.96,.833,.617),.39+.61*sat(fat.g*1.35));
   c*=.74+seam*.21+.15*detail.g+.16*detail.b+.26*(sand.a-.5);
   c*=.49+.51*ao;
   n=relief(P,n,.0045*seam+.003*detail.b+.008*sand.r+.001*sand.a);
   c*=.89+.11*smoothstep(-5.18,-4.31,P.y);
   c=mix(vec3(.036,.024,.018)*(.62+.86*fat.r+.23*sand.b),c,smoothstep(.09,.43,ao));
 #else
   float chalk=smoothstep(.33,.67,fat.r+.23*detail.r-.1);
   float strata=smoothstep(.1,.69,fat.g+.25*detail.r-.2);
   float plate=detail.g+.26*fat.g+.19*detail.b;
   float coating=smoothstep(.65,.815,plate-.19*fat.r);
   float holes=smoothstep(.46,.285,.44*detail.b+.31*detail.r+.25*sand.r);
   float beads=smoothstep(.55,.73,.71*sand.g+.29*detail.r);
   float ledge=smoothstep(.22,.93,n.y);
   vec3 lime=mix(vec3(.094,.052,.043),vec3(.45,.329,.23),chalk);
   lime=mix(lime,vec3(.094,.106,.052),.58*ledge*strata);
   vec3 coralline=mix(vec3(.256,.051,.089),vec3(.54,.187,.246),strata);
   c=mix(lime,coralline,.89*coating);
   c=mix(c,vec3(.72,.55,.351),beads*.61);
   c*=.62+.32*detail.b+.34*sand.b;
   c*=1.-.84*holes;
   c*=.4+.6*ao;
   float h=.0055*detail.b+.0035*sand.r+.0018*sand.b+.006*beads-.012*holes;
   n=relief(P,n,h);
 #endif
   vec3 color=c*illumination(P,n,ao,.0);
   color*=.72+.28*ao;
   gl_FragColor=oceanColor(color,P);
 }
`;

async function decode(){
 const zipped=Uint8Array.from(atob(stoneData),c=>c.charCodeAt(0));
 const buff=await new Response(new Blob([zipped]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 let cur=0;
 function pull(Ty,count){
   let x=new Ty(buff.slice(cur,cur+=Ty.BYTES_PER_ELEMENT*count));return x;
 }
 const [n,m]=pull(Uint32Array,2),coords=pull(Int16Array,n*3),oct=pull(Int8Array,n*2),ao=pull(Uint8Array,n);
 const packed=pull(Uint8Array,m*12);
 const indices=new Uint32Array(m*3);
 let k=0;
 for(let i=0;i<m*3;i++)indices[i]=k+=packed[i]|packed[i+3*m]<<8|packed[i+6*m]<<16|packed[i+9*m]<<24;
 const normals=new Float32Array(3*n),pos=new Float32Array(3*n);
 for(let i=0;i<n;i++){
   let x=oct[i]/127,y=oct[i+n]/127,z=1.-Math.abs(x)-Math.abs(y);
   const t=Math.max(0,-z);
   x+=x<0?t:-t;y+=y<0?t:-t;
   let l=1/Math.hypot(x,y,z);
   normals.set([x*l,y*l,z*l],3*i);
   pos.set([coords[i]/5200,coords[i+n]/5200,coords[i+2*n]/5200],3*i);
 }
 const [sx,sy,sz]=pull(Uint32Array,3),field=pull(Int8Array,sx*sy*sz);
 function distance(x,y,z){
   x=(x+5)/.12;y=(y+5)/.12;z=(z+4.5)/.12;
   if(x<0||y<0||z<0||x>=sx-1||y>=sy-1||z>=sz-1)return 1.27;
   let a=x|0,b=y|0,c=z|0,sxStride=sy*sz,l=(a*sy+b)*sz+c;
   x-=a;y-=b;z-=c;
   const i0=mix(field[l],field[l+1],z),i1=mix(field[l+sz],field[l+sz+1],z);
   l+=sxStride;
   const j0=mix(field[l],field[l+1],z),j1=mix(field[l+sz],field[l+sz+1],z);
   return mix(mix(i0,i1,y),mix(j0,j1,y),x)*.01;
 }
 function normal(x,y,z){
   const d=.047;
   return v(distance(x+d,y,z)-distance(x-d,y,z),distance(x,y+d,z)-distance(x,y-d,z),distance(x,y,z+d)-distance(x,y,z-d)).normalize();
 }
 const geo=meshData(pos,new T.BufferAttribute(indices,1),normals);geo.setAttribute('occ',new T.Uint8BufferAttribute(ao,1,true));
 return {geo,distance,normal,pos,normals,ao};
}
export function bed(x,z){
 let r=Math.hypot(x,z);
 const trough=Math.exp(-Math.pow((x-.27*Math.cos(1.51*z)+.21*Math.sin(2.1*z))/.65,2));
 const edge=smooth(1.12,2.54,z)*smooth(1.99,.34,Math.abs(x));
 let base=-4.062+.027*r*r-.25*trough-.46*edge;
 base+=.058*Math.sin(x*4.1+z*1.96)+.032*Math.sin(z*7.4+x*3.14)+.017*Math.sin(z*19.4+1.68*x);
 return Math.max(base,-Math.sqrt(Math.max(0,5.941**2-r*r)));
}
function sediment(stone){
 const d=meshData;
 const N=260,M=84;
 const rim=a=>4.21-.34*Math.cos(2*a)-.51*Math.cos(a)-.29*Math.cos(4*a-.18)+.11*Math.sin(a*11.)+.08*Math.cos(a*17);
 const pos=[],idx=[],ao=[];
 for(let j=0;j<=M;j++)for(let i=0;i<N;i++){
   let a=TAU*i/N,r=Math.pow(j/M,.94)*rim(a);
   let x=r*Math.sin(a),z=r*Math.cos(a);
   let y=bed(x,z);
   const h=stone.distance(x,y+.06,z);
   let sand=smooth(.02,.49,h),bottom=-Math.sqrt(5.9**2-r*r);
   let taper=smooth(.79,1.,j/M);
   const over=smooth(5.71,5.94,Math.hypot(x,y,z));
   y=Math.max(y+.127*(1.-sand)*(1.-over)-(.31+.13*Math.sin(a*31)+.06*Math.sin(a*81))*taper,bottom);
   pos.push(x,y,z);ao.push((.27+.73*sand)*(.97-.86*taper));
   if(j<M){
     const p=j*N+i,q=j*N+(i+1)%N;
     idx.push(p,p+N,q,p+N,q+N,q);
   }
 }
 // Curved underside with sand adhering just below the meniscus.
 for(let j=1;j<=48;j++)for(let i=0;i<N;i++){
   let a=TAU*i/N,t=j/48,r=rim(a)*(1.-t),x=r*Math.sin(a),z=r*Math.cos(a);
   let striation=.096*Math.sin(7*x+z*2)+.055*Math.sin(z*19.-x*4.9)+.058*Math.cos(x*23.+z*16.)+.048*Math.sin(z*37.7+x*22.);
   let y=mix(pos[3*(M*N+i)+1],-5.09+.052*r*r+striation,smooth(0,.23,t));
   pos.push(x,Math.max(y,-Math.sqrt(5.86**2-r*r)),z);ao.push(.096+.079*Math.abs(Math.sin(z*3.2+x)));
   const p=(j+M-1)*N+i,q=(j+M-1)*N+(i+1)%N;
   idx.push(p,p+N,q,p+N,q+N,q);
 }
 return d(pos,idx,null,null,{occ:[ao,1]});
}
export async function geology(engine){
 const stone=await decode(),{U,land}=engine;
 const opts={vertexShader:V,fragmentShader:material,uniforms:U,side:T.DoubleSide};
 const rock=put(land,stone.geo,new T.ShaderMaterial(opts),'Archive limestone');
 const sand=put(land,sediment(stone),new T.ShaderMaterial({...opts,defines:{IS_SAND:1}}),'Aragonite channel');
 const ray=new T.Raycaster();
 function site(p,dir=v(0,-1,0)){
   ray.set(p,dir);const hit=ray.intersectObject(rock,false)[0];
   if(!hit)return null;
   return {p:hit.point,n:hit.normal};
 }
 return {...stone,rock,sand,site,bed};
}
