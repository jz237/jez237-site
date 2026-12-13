import * as T from 'three';
import {v,meshData,put,TAU,mix,clamp,smooth,sat,rng,unit} from './base.js';
import {common,lens,marine} from './light.js';
import {aragonite} from './calcium.js';
import stoneData from './data/stone.gz';

const V=common+lens+`
 varying vec3 P,N;
 varying float A;
 attribute float occ;
 #ifdef IS_SAND
 attribute float underside;
 varying float lower;
 #endif
 void main(){
   P=position;N=normal;A=occ;
   #ifdef IS_SAND
   lower=underside;
   #endif
   gl_Position=projectWet(position);
 }`;
// An animal in the den can borrow the colour and relief of this very stone.
export const minerals=`
 uniform sampler2D carbonate;
 #ifdef IS_SAND
 uniform sampler2D contacts;
 varying float lower;
 #endif
 vec2 substructure(vec3 p, vec3 weights, out vec3 gradients){
  vec4 a=texture2D(carbonate,p.zy);
  vec4 b=texture2D(carbonate,p.xz);
  vec4 c=texture2D(carbonate,p.xy);
  gradients=vec3(.0);
  gradients.zy+=weights.x*(a.gb-.5);
  gradients.xz+=weights.y*(b.gb-.5);
  gradients.xy+=weights.z*(c.gb-.5);
  return a.ra*weights.x+b.ra*weights.y+c.ra*weights.z;
 }
 vec3 grainNormal(vec3 n,vec3 slope){
   return normalize(n+(slope-n*dot(n,slope)));
 }
 vec4 rockTex(vec3 p,vec3 wn){
   return texture2D(stone,p.zy)*wn.x+texture2D(stone,p.xz)*wn.y+texture2D(stone,p.xy)*wn.z;
 }
 // Perturb a surface with a height gradient in its own tangent frame.
 vec3 relief(vec3 p,vec3 n,float h){
   vec3 dx=dFdx(p),dy=dFdy(p),r1=cross(dy,n),r2=cross(n,dx);
   float det=dot(dx,r1);
   vec3 grad=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);
   vec3 bump=grad/max(1.e-11,abs(det));
   return normalize(n-bump*min(1.,.78/max(.0001,length(bump))));
 }
 vec3 limestone(vec3 P,inout vec3 n,vec3 nw,float ao,vec4 fat,vec4 detail,vec4 sand){
   vec3 c;
   float chalk=smoothstep(.33,.67,fat.r+.23*detail.r-.1);
   float strata=smoothstep(.1,.69,fat.g+.25*detail.r-.2);
   float plate=detail.g+.26*fat.g+.19*detail.b;
   float coating=smoothstep(.65,.815,plate-.19*fat.r);
   float holes=1.-smoothstep(.276,.453,.44*detail.b+.31*detail.r+.25*sand.r);
   float beads=smoothstep(.55,.73,.71*sand.g+.29*detail.r);
   float ledge=smoothstep(.22,.93,n.y);
   vec3 bump;
   vec2 crust=substructure(P*vec3(1.36,1.53,1.41)+.078*fat.rgb+.016*detail.bgr,nw,bump);
   float pits=1.-smoothstep(.102,.426,crust.x);
   float scrape=smoothstep(.67,.86,crust.y);
   float seam=1.-smoothstep(.0,.052,abs(.371-fat.b*.33-detail.r*.28-.178*detail.g+.054*sand.g));
   float rim=1.-smoothstep(.0,.058,abs(.752-plate+.19*fat.r+.016*detail.g));
   float filmGrain=.25*detail.g+.22*sand.b+.43*fat.g+.21*detail.b;
   vec3 lime=mix(vec3(.094,.052,.043),vec3(.45,.329,.23),chalk);
   lime=mix(lime,vec3(.094,.106,.052),.58*ledge*strata);
   vec3 coralline=mix(vec3(.256,.051,.089),vec3(.54,.187,.246),strata);
   c=mix(lime,coralline,.89*coating);
   c=mix(c,vec3(.69,.542,.328),beads*.52);
   c=mix(c,c*vec3(.45,.57,.48),smoothstep(.56,.84,filmGrain)*.61);
   c+=vec3(.16,.091,.103)*rim*(.18+.8*coating);
   c*=.625+.29*detail.b+.36*sand.b;
   c*=1.-.81*holes;
   c*=1.-.41*pow(seam,3.)*smoothstep(.35,.57,detail.r);
   c*=1.+.65*(crust.x-.5)+.67*(crust.y-.5);
   c*=1.-.62*pits;
   c=mix(c,vec3(.75,.692,.47),scrape*.83);
   c*=.4+.6*ao;
   float h=.004*detail.b+.0017*sand.r+.0007*sand.b+.0034*beads-.007*holes+.0014*rim-.002*seam;
   n=relief(P,n,h);
   n=grainNormal(n,bump*(1.16-.68*coating));
   return c;
 }
`;
const material=common+marine+minerals+`
 #ifndef IS_SAND
 uniform vec4 cleft,grips[58];
 // A narrow overhang already blocks direct sun. Approximate the lost
 // skylight under each arm with a moving chain of tapered capsules.
 float shelter(vec3 P){
   vec3 offset=P-cleft.xyz;
   if(cleft.w<.001||dot(offset,offset)>.671)return 1.;
   float darkness=0.;
   for(int i=0;i<8;i++){
     vec4 a=grips[i*7];
     for(int j=1;j<7;j++){
       vec4 b=grips[i*7+j];
       vec3 axis=b.xyz-a.xyz;
       float k=clamp(dot(P-a.xyz,axis)/max(.00001,dot(axis,axis)),0.,1.);
       vec3 q=P-mix(a.xyz,b.xyz,k);
       float r=mix(a.w,b.w,k)+.004;
       float v=r*r/(r*r*.43+dot(q,q));
       darkness=max(darkness,v);
       a=b;
     }
   }
   for(int j=56;j<58;j++){
     vec4 head=grips[j];vec3 q=P-head.xyz;
     darkness=max(darkness,head.w*head.w/(.008+dot(q,q)));
   }
   return 1.-.887*min(.972,darkness)*cleft.w;
 }
 #endif
 varying vec3 P,N;
 varying float A;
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
   vec4 grain=texture2D(carbonate,xz*1.97);
   float w=sin((xz.y+.3*xz.x+.25*fat.g)*42.+sin(xz.x*3.46)*.93+2.5*fat.r);
   float mound=texture2D(stone,xz*.64).r;
   float seam=smoothstep(-.4,.93,w);
   float contact=smoothstep(.32,.79,.6*fat.g+.4*mound);
   c=mix(vec3(.44,.29,.157),vec3(.96,.833,.617),.39+.61*sat(fat.g*1.35));
   c*=.68+seam*.18+.16*detail.g+.16*detail.b+.14*(sand.a-.5);
   c*=1.+.56*(grain.r-.5)+.81*(grain.a-.5);
   c=mix(c,c*vec3(.64,.74,.59),contact*.33);
   c+=vec3(.17,.16,.145)*smoothstep(.66,.84,grain.a);
   c*=.74+.26*smoothstep(.104,.423,grain.a);
   c*=.49+.51*ao;
   c*=.14+.86*texture2D(contacts,P.xz*.1+.5).r;
   n=relief(P,n,.0035*seam+.0018*detail.b+.004*sand.r+.00036*sand.a);
   n=grainNormal(n,vec3(grain.g-.5,0.,grain.b-.5)*.92);
   c*=.89+.11*smoothstep(-5.18,-4.31,P.y);
   c=mix(vec3(.036,.024,.018)*(.62+.86*fat.r+.23*sand.b),c,smoothstep(.09,.43,ao));
   // At the lip the aragonite gives way to cemented, perforated hardpan.
   // The top catches the sun. Light scattered from below is much cooler.
   if(lower>.001){
     float weight=lower*(1.-.934*reveal);
     vec3 crustN=normalize(N);
     float shelter=.25+.24*smoothstep(.22,.76,detail.r+.22*sand.b);
     float seam=smoothstep(.34,.69,detail.g+.168*grain.r-.098);
     vec3 crust=limestone(P,crustN,nw,shelter,fat,detail,sand);
     crust*=mix(vec3(.52,.774,.727),vec3(.903,.711,.564),seam);
     c=mix(c,crust,weight);ao=mix(ao,shelter,weight);
     n=normalize(mix(n,crustN,weight));
   }
 #else
   c=limestone(P,n,nw,ao,fat,detail,sand);
   c*=shelter(P);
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
 // Preserve the growth distribution when the offline mesh loses loose
 // chips. Only the sparse index changes are stored alongside the field.
 const nRedirect=pull(Uint32Array,1)[0],redirect=pull(Uint32Array,nRedirect*2);
 const bank=new Uint32Array(n+nRedirect);
 for(let i=0,k=0;i<bank.length;i++){
   if(i===redirect[2*k]){bank[i]=redirect[2*k+1];k++}
   else bank[i]=i-k;
 }
 function siteIndex(random){return 3*bank[Math.floor(random(0,bank.length))]}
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
 return {geo,distance,normal,pos,normals,ao,siteIndex};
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
 const N=612,M=96,K=120;
 const rim=a=>4.21-.34*Math.cos(2*a)-.51*Math.cos(a)-.29*Math.cos(4*a-.18)+.11*Math.sin(a*11.)+.08*Math.cos(a*17);
 const pos=[],idx=[],ao=[],underside=[];
 for(let j=0;j<=M;j++)for(let i=0;i<N;i++){
   let a=TAU*i/N,r=Math.pow(j/M,.94)*rim(a);
   let x=r*Math.sin(a),z=r*Math.cos(a);
   let y=bed(x,z);
   const h=stone.distance(x,y+.06,z);
   let sand=smooth(.02,.49,h),bottom=-Math.sqrt(5.9**2-r*r);
   let taper=smooth(.79,1.,j/M);
   const over=smooth(5.71,5.94,Math.hypot(x,y,z));
   const lip=.31+.13*Math.sin(a*31)+.06*Math.sin(a*81);
   const groove=.269+.042*Math.sin(a*9.)+.036*Math.sin(5.67*Math.sin(a*3.)+.86)+
       .012*Math.sin(a*36.+.63*Math.cos(7*a))+.019*Math.cos(18*a+1.61*Math.sin(11*a))+.0051*Math.sin(71*a+1.1);
   y=Math.max(y+.127*(1.-sand)*(1.-over)-mix(lip,groove,smooth(.46,.83,Math.cos(a)))*taper,bottom);
   pos.push(x,y,z);ao.push((.27+.73*sand)*(.97-.86*taper));underside.push(.388*smooth(.932,1,j/M));
   if(j<M){
     const p=j*N+i,q=j*N+(i+1)%N;
     idx.push(p,p+N,q,p+N,q+N,q);
   }
 }
 // The underside must stay below the top even in the deep grooves and
 // near the bubble, where there can be less than a handspan of water.
 for(let j=1;j<=K;j++)for(let i=0;i<N;i++){
   const a=TAU*i/N,t=j/K,r=rim(a)*(1.-t),x=r*Math.sin(a),z=r*Math.cos(a);
   const seam=.071*Math.sin(4.1*x+z*2.78)+.044*Math.sin(z*7.62-x*3.1)+
       .018*Math.cos(x*11.46+z*12.31)+.008*Math.sin(z*18.9+x*6.7)+.0047*Math.sin(x*36.-z*27.);
   const k=M*Math.pow(1.-t,1/.94),row=Math.floor(k);
   const hi=mix(pos[3*(row*N+i)+1],pos[3*((row+1)*N+i)+1],k-row);
   const low=-Math.sqrt(5.937**2-r*r);
   const margin=(.096+.017*Math.cos(a*21.))*Math.sqrt(smooth(0,.096,t));
   const lip=pos[3*(M*N+i)+1]-.039*Math.sqrt(smooth(0,.027,t));
   const balanced=mix(lip,-5.081+.049*r*r+seam,smooth(0,.217,t));
   const crumb=(.0041*Math.sin(81*x+16*z)+.0021*Math.cos(29.4*x-73.1*z)+.006*Math.cos(37*x+8*z))*smooth(0,.045,t);
   const y=Math.max(low,Math.min(hi-margin,balanced+crumb));
   pos.push(x,y,z);ao.push(.106+.09*Math.abs(Math.sin(z*3.2+x)));
   underside.push(.388+.612*smooth(0,.033,t));
   const p=(j+M-1)*N+i,q=(j+M-1)*N+(i+1)%N;
   idx.push(p,p+N,q,p+N,q+N,q);
 }
 // Sample the same irregular top, skirt and underside the viewer sees.
 // This leaves the opening pocket under the reef accessible to a diver.
 const heights=new Float32Array(pos.length/3),radii=new Float32Array(N);
 for(let i=0;i<N;i++)radii[i]=rim(TAU*i/N);
 for(let i=0;i<heights.length;i++)heights[i]=pos[3*i+1];
 function at(k,i,j,u){
   const a=Math.floor(k)*N,f=k-Math.floor(k);
   return mix(mix(heights[a+i],heights[a+j],u),mix(heights[a+N+i],heights[a+N+j],u),f);
 }
 function sandTop(x,z){
   const a=(Math.atan2(x,z)/TAU+1)%1*N,i=Math.floor(a),j=(i+1)%N,u=a-i;
   const limit=mix(radii[i],radii[j],u),s=Math.min(1,Math.hypot(x,z)/limit);
   return at(M*Math.pow(s,1/.94),i,j,u);
 }
 function sandGap(x,y,z){
   if(y>-2.41)return 2;
   const a=(Math.atan2(x,z)/TAU+1)%1*N,i=Math.floor(a),j=(i+1)%N,u=a-i;
   const r=Math.hypot(x,z),limit=mix(radii[i],radii[j],u);
   if(r>limit+.15)return r-limit;
   const s=Math.min(1,r/limit);
   const hi=at(M*Math.pow(s,1/.94),i,j,u),lo=at(M+Math.min(K-.00001,(1.-s)*K),i,j,u);
   return Math.max(r-limit,y-hi,lo-y);
 }
 return {geometry:d(pos,idx,null,null,{occ:[ao,1],underside:[underside,1]}),sandGap,sandTop};
}
export async function geology(engine){
 const stone=await decode(),{U,land}=engine;
 const opts={vertexShader:V,fragmentShader:material,uniforms:{...U,carbonate:unit(aragonite())},side:T.DoubleSide};
 const rock=put(land,stone.geo,new T.ShaderMaterial(opts),'Archive limestone');
 const {geometry,sandGap,sandTop}=sediment(stone);
 const sand=put(land,geometry,new T.ShaderMaterial({...opts,uniforms:{...U,carbonate:unit(aragonite(true))},defines:{IS_SAND:1}}),'Aragonite channel');
 const ray=new T.Raycaster();
 function site(p,dir=v(0,-1,0)){
   ray.set(p,dir);const hit=ray.intersectObject(rock,false)[0];
   if(!hit)return null;
   return {p:hit.point,n:hit.normal};
 }
 return {...stone,rock,sand,site,bed,sandGap,sandTop};
}
