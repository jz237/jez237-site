import * as T from 'three';
import {v,forward,col,put,unit,TAU,PI,smooth,gate,clamp,mix,rng} from './base.js';
import {MeshBatch} from './tissue.js';
import {common,marine,lens} from './light.js';
import {refuge} from './refuge.js';

// Make a local relief map of the actual limestone. The navigation field
// samples every 12 cm. The tube feet need a surface down to millimetres.
// Rasterise the part of the archive facing +X once, including the small
// displacements used when the lens comes close.
export function contour(w,sweep=false){
 const N=247,y0=-3.891,z0=2.228,h=.004,grid=new Float32Array(N*N).fill(-1.91);
 const g=w.reef.display,points=g.attributes.position.array,delta=g.attributes.rounded?.array;
 const index=(g.nearIndex||g.index).array;
 const vertex=(n,i)=>points[n+i]+(delta?.[n+i]||0);
 for(let t=0;t<index.length;t+=3){
   const a=3*index[t],b=3*index[t+1],c=3*index[t+2];
   if(points[a]>-.54||points[a]<-2.14||Math.abs(points[a+1]+3.4)>.808||Math.abs(points[a+2]-2.719)>.806)continue;
   const ay=(vertex(a,1)-y0)/h,az=(vertex(a,2)-z0)/h;
   const by=(vertex(b,1)-y0)/h,bz=(vertex(b,2)-z0)/h;
   const cy=(vertex(c,1)-y0)/h,cz=(vertex(c,2)-z0)/h;
   const j0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),j1=Math.min(N-1,Math.max(ay,by,cy));
   const k0=Math.max(0,Math.ceil(Math.min(az,bz,cz))),k1=Math.min(N-1,Math.max(az,bz,cz));
   if(j0>j1||k0>k1)continue;
   const dy=by-ay,dz=bz-az,ey=cy-ay,ez=cz-az;
   const det=dy*ez-dz*ey;
   if(Math.abs(det)<1e-8)continue;
   const ax=vertex(a,0),bx=vertex(b,0)-ax,cx=vertex(c,0)-ax;
   for(let j=j0;j<=j1;j++)for(let k=k0;k<=k1;k++){
     const u=((j-ay)*ez-(k-az)*ey)/det;
     const r=(dy*(k-az)-dz*(j-ay))/det;
     if(u<0||r<0||u+r>1)continue;
     const value=ax+bx*u+cx*r;
     if(value<-.881)grid[j*N+k]=Math.max(value,grid[j*N+k]);
   }
 }
 if(sweep){
   // The leading edge of a ledge can present a vertical step. A spine
   // rolls over it, then reaches down the far side. Sweep a conservative
   // slope limit both ways to keep the path continuous over that edge.
   const side=h*.92,diagonal=side*1.414;
   for(const d of [1,-1]){
     for(let i=1;i<N-1;i++)for(let j=1;j<N-1;j++){
       const k=d===1?i*N+j:(N-1-i)*N+(N-1-j);
       grid[k]=Math.max(grid[k],grid[k-d*N]-side,grid[k-d]-side,
          grid[k-d*N-1]-diagonal,grid[k-d*N+1]-diagonal);
     }
   }
   for(let i=0;i<4;i++){
     const prev=grid.slice();
     for(let k=N+1;k<N*N-N-1;k++){
       const average=(prev[k-1]+prev[k+1]+prev[k-N]+prev[k+N])*.25;
       grid[k]=mix(prev[k],average,average>prev[k]?.69:.247);
     }
   }
 }
 return (y,z)=>{
   const p=clamp((y-y0)/h,.001,N-1.001),q=clamp((z-z0)/h,.001,N-1.001);
   const a=p|0,b=q|0,k=a*N+b;
   return mix(mix(grid[k],grid[k+1],q-b),mix(grid[k+N],grid[k+N+1],q-b),p-a);
 };
}

// The aboral disc is fluted around the five paired radial shields. The
// underside turns in towards the crevice. Project the study piecewise so
// that each shield always sits over the socket of the corresponding arm.
const angle=.296;
function ossicles(){
 const B=new MeshBatch(),uSteps=160,vSteps=65,uv=new T.Color(),p=v(),n=v();
 for(let i=0;i<=vSteps;i++){
   const t=i*PI/vSteps,span=Math.sin(t),h=Math.cos(t);
   const exposed=smooth(-.48,.63,h);
   const origin=B.count;
   for(let j=0;j<uSteps;j++){
     const a=j*TAU/uSteps,b=a+angle,five=Math.cos(5*a);
     const shape=1.-span*span*(.026*five+.014*Math.sin(7*a+.43)+.009*Math.cos(13*a));
     const floor=.00053*Math.cos(37*a+2.81*span)*Math.sin(87*span)+.00031*Math.sin(21*a-73*span);
     const radius=.0464*shape+span*span*floor;
     const roof=.0167*h*(1.+.083*five*span*span)+(exposed*.00014+floor)*span;
     const slot=.0023*smooth(.73,.991,five)*smooth(.52,.937,span);
     p.set(roof-slot,span*radius*Math.sin(b),span*radius*Math.cos(b));
     n.set(3.04*h,span*Math.sin(b),span*Math.cos(b)).normalize();
     const arc=span*(.998+.012*Math.sin(a*2+.5));
     uv.setRGB(.499+Math.sin(a)*arc*.337,.452-Math.cos(a)*arc*(.347-.041*Math.cos(a)),exposed);
     B.vertex(p,n,uv,0,h,0,0);
   }
   if(i)B.join(origin-uSteps,uSteps);
 }
 const g=B.make();
 g.computeVertexNormals();
 return g;
}

// A single segment carries a broad dorsal ossicle, paired lateral plates,
// combs of translucent spines and two tube feet. X is always outward, Y
// follows the bend of the arm. Each segment gets a different signal in
// the vertex shader so the feet and tiny sensory spines can move.
function link(){
 const B=new MeshBatch(),p=v(),n=v(),color=new T.Color();
 const count=18;
 let k=0;
 for(const [y,r,wy] of [[-.67,.74,-.71],[-.496,.9,-.588],[-.31,.986,-.16],[.02,1,.071],[.31,.926,.33],[.483,.827,.64],[.64,.662,.85]]){
   const first=B.count;
   for(let j=0;j<count;j++){
     const a=TAU*j/count,x=Math.cos(a),z=Math.sin(a);
     const w=y+.106*Math.cos(3*a+.14)+.081*x;
     p.set(.758*x*r,w,z*r);
     n.set(1.17*x,wy,z).normalize();
     color.setRGB(.78+.164*x,.74+.201*x,.71+.212*x);
     B.vertex(p,n,color,0,w+.49,0,0);
   }
   if(k++)B.join(first-count,count);
 }
 const root=col(0xbf814f),edge=col(0xfff7df);
 for(const s of [-1,1]){
   for(let i=0;i<4;i++){
     const a=(i-1.24)*.416,ex=Math.sin(a),rz=Math.cos(a);
     const length=1.36-.31*Math.abs(i-1.87);
     const base=v(ex*.55,.09,rz*.799*s);
     const hinge=v(ex*.78,.054,rz*.991*s);
     const mid=v(ex*(.784+length*.417)+.16,.116+.31*length,(rz+length*.537)*s);
     const tip=v(ex*(.613+length*.71)+.318,.216+.558*length,(rz+length*.916)*s);
     B.tube([base,hinge,mid,tip],[.17,.138,.077,.012],root,edge,1,0,6,.173*i+.088*s);
   }
   const ext=v(-1.32,.404,.717*s);
   B.tube([v(-.393,-.141,.497*s),v(-.717,-.092,.56*s),v(-1.131,.042,.661*s),ext],
     [.124,.091,.073,.043],col(0xcc7746),col(0xffce88),2,0,5,s);
 }
 return B.make();
}

const vertex=common+lens+/*glsl*/`
attribute vec3 aCol;
attribute vec4 life;
varying vec3 P,N,radial,q;
varying vec4 m;
#ifdef BRITTLE_ARM
attribute vec4 rings;
#endif
void main(){
 q=position;
 m=life;
 #ifdef BRITTLE_ARM
   float path=rings.z+.047*life.w;
   float grain=fract(sin(173.71*rings.z+7.63*life.w)*4338.45);
   if(m.x<.5){
     float seam=m.y*7.39+grain*.62;
     q.x+=.031*sin(seam)+.023*cos(9.7*q.z+path*31.);
   }else{
     float tip=smoothstep(.0,.89,m.y);
     q.z*=1.-tip*(.258-.213*grain);
     q.y+=tip*(.38*grain-.21);
     q.x+=tip*(.19+.32*grain-.32*life.w);
     q=mix(vec3(.0),q,rings.w);
   }
   if(m.x>1.5){
     float reach=.314*sin(9.21*path-time*3.28+.41*sin(11.1*path));
     q.x+=reach*m.y;
     q.y+=.23*cos(path*10.81-time*3.77)*m.y;
   }else if(m.x>.5){
     q.y+=.119*sin(time*1.77+7.72*path)*m.y*m.y;
     q.x+=.084*cos(11.3*path-time*1.745+m.w*3.2)*m.y;
   }
   mat4 M=modelMatrix*instanceMatrix;
   mat3 A=mat3(M);
   vec3 tangent=normal/vec3(dot(A[0],A[0]),dot(A[1],A[1]),dot(A[2],A[2]));
   N=normalize(A*tangent);
   radial=rings.xyz;
 #else
   mat4 M=modelMatrix;
   N=normalize(mat3(M)*normal);
   radial=aCol;
 #endif
 P=(M*vec4(q,1.)).xyz;
 gl_Position=projectWet(P);
}`;
const fragment=common+marine+/*glsl*/`
varying vec3 P,N,radial,q;
varying vec4 m;
uniform sampler2D plate;
void main(){
 vec3 n=normalize(N),V=normalize(cameraPosition-P);
 if(dot(n,V)<0.)n=-n;
 vec3 c;
 float ao=.951,trans=.076,glint=1.;
 #ifdef BRITTLE_ARM
   vec2 uv=vec2(q.z*.042+.498,.017+.052*radial.x);
   vec3 tile=texture2D(plate,uv).rgb;
   float brown=radial.y;
   vec3 stoneDust=texture2D(stone,vec2(q.z*.281+radial.z,m.y*.181+q.x*.201)).rgb-.5;
   if(m.x<.5){
     float shell=smoothstep(.11,.417,q.x);
     vec3 tail=mix(vec3(.094,.022,.019),vec3(.971,.581,.289),brown);
     c=mix(tail,tile*tile,.64+.192*shell);
     float spine=sin(q.z*11.72+.184*sin(m.y*3.6)+.21*stoneDust.y);
     float enamel=texture2D(stone,vec2((q.z+q.x*.19)*.594+radial.z,m.y*.46)).a;
     c*=.864+.269*enamel;
     c+=.196*stoneDust.r*vec3(.77,.41,.09)*smoothstep(.036,.57,c.r);
     c=mix(c,c*vec3(.662,.43,.369),smoothstep(.179,.48,stoneDust.r)*.539);
     n=normalize(n+vec3(.031*spine,stoneDust.r*.39,stoneDust.b*.249));
     c*=1.-.24*smoothstep(.47,.938,spine)*shell;
     c*=1.+.479*stoneDust.g+.13*stoneDust.b;
     float overlap=smoothstep(-.122,.27,m.y)*(1.-smoothstep(.68,1.15,m.y));
     ao=.49+.501*overlap;
     c*=ao;
     n=normalize(n+vec3(.097,.091,.097)*stoneDust);
   }else if(m.x<1.5){
     float band=smoothstep(.24,.79,m.y+.186*stoneDust.r);
     c=mix(vec3(.206,.091,.047),vec3(.916,.658,.419),.199*brown+.542*band);
     c*=1.+.379*stoneDust.g;
     c*=.45+.505*smoothstep(.074,.514,m.y);
     trans=.42+.356*m.y;
     glint=.621;
   }else{
     c=vec3(.672,.237,.138)*(.621+.41*m.y);
     trans=.74;
   }
 #else
   vec2 uv=radial.xy;
   vec2 dp=1./vec2(textureSize(plate,0));
   vec3 base=texture2D(plate,uv).rgb;
   vec3 x=texture2D(plate,uv+vec2(dp.x,0.)).rgb;
   vec3 y=texture2D(plate,uv+vec2(0.,dp.y)).rgb;
   vec2 h=vec2(lum(x-base),lum(y-base));
   vec2 delta=mat2(.9565,.2917,.2917,-.9565)*h;
   n=normalize(n+.828*vec3(.0,delta)*radial.z);
   float ridge=clamp(.71+.278*radial.z-.62*(h.x+h.y),.31,1.26);
   c=mix(vec3(.271,.109,.041),base*base*vec3(1.12,1.016,.945),radial.z)*ridge;
   ao=.431+.546*radial.z;
 #endif
 // Light grazes the face of the crevice. Only the parts turned toward
 // the water catch the narrow blue rim and the orange light of the cups.
 vec3 lit=illumination(P,n,ao,trans);
 vec3 key=normalize(vec3(.703,.583,.402));
 float direct=sat(dot(n,key)*.607+.407);
 float back=sat(dot(n,vec3(.22,-.347,.924)));
 float crest=pow(sat(dot(normalize(key+V),n)),53.);
 float diffuse=ao*(.224+.54*direct+.274*max(.0,n.x));
 lit+=(1.-day)*diffuse*vec3(.226,.304,.391);
 lit+=back*vec3(.053,.025,.007)*ao;
 vec3 wetness=glint*(.017*sq(1.-sat(dot(n,V)))+.076*crest)*vec3(.58,.796,.923);
 float atLip=.5*(P.y+3.491)+.866*(P.z-2.542);
 float well=length(vec2(atLip/.162,(.866*(P.y+3.491)-.5*(P.z-2.542))/.151));
 float exposed=.112+.888*smoothstep(.738,1.28,well);
 gl_FragColor=oceanColor((c*lit+wetness*ao)*exposed,P);
}`;

export function armature(w){
 refuge(w);
 const group=new T.Group();
 group.name='Banded brittle star';
 w.fauna.add(group);
 const U={...w.U,plate:unit(w.U.coats?.value.ophiuroid)};
 const shader=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide,uniforms:U});
 const disc=put(group,ossicles(),shader,'Radial shields');
 const count=61,links=link(),R=rng(162);
 const spine=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide,uniforms:U,defines:{BRITTLE_ARM:1}});
 const legs=new T.InstancedMesh(links,spine,5*count);
 legs.name='Articulated ossicles and tube feet';
 legs.instanceMatrix.setUsage(T.DynamicDrawUsage);
 group.add(legs);
 legs.frustumCulled=false;
 const pattern=new T.InstancedBufferAttribute(new Float32Array(4*5*count),4);
 links.setAttribute('rings',pattern);
 for(let i=0;i<5;i++){
   let step=count*i,dark=i!==1;
   while(step<(i+1)*count){
     const n=3+Math.floor(R(0,3));
     for(let j=0;j<n&&step<(i+1)*count;j++,step++){
       let shade=(j+.5)/n;
       const uv=dark?.112+.374*shade:.509+.445*shade;
       pattern.setXYZW(step,uv,dark?R(.0,.106):R(.761,1),i*2.14+step/count,.093+.907*smooth(.0,3,step-i*count));
     }
     dark=!dark;
   }
 }

 const slope=v(),socket=v(),wallN=v();
 const steps=count+1;
 const arc=Array.from({length:5*steps},()=>v()),radii=new Float32Array(steps);
 const relief=new Float32Array(steps);
 // Two of the arms wind in opposite directions on withdrawal.
 // Lift one over the other by the thickness of the plates. Propagate
 // that lift into the next few joints so they articulate continuously.
 function drape(i){
   const start=i*steps;
   relief.fill(0);
   for(let j=3;j<=count;j++){
     const point=arc[start+j];
     const r=radii[j];
     if(j>13){
       const distance=point.distanceTo(disc.position);
       relief[j]=Math.max(.0,disc.position.x+.018+r-point.x)*smooth(.066,.031,distance);
     }
     for(let k=0;k<start;k++){
       const a=arc[k];
       const gap=radii[k%steps]+r+.0024;
       const d=(point.y-a.y)**2+(point.z-a.z)**2;
       if(d>gap*gap*20.)continue;
       const h=(a.x-point.x+gap)*smooth(20.,.87,d/(gap*gap));
       if(h>relief[j])relief[j]=h;
     }
   }
   for(let j=count-1;j>0;j--)relief[j]=Math.max(relief[j],relief[j+1]-.00149);
   for(let j=1;j<=count;j++){
     relief[j]=Math.max(relief[j],relief[j-1]-.00149);
     arc[start+j].x+=relief[j]*smooth(0,6,j);
   }
 }
 const place=contour(w,true),M=new T.Matrix4(),s=v(),p=v(),prev=v(),mid=v(),axis=v(),dorsal=v(),side=v();
 function update(t,e){
   const day=w.U.day.value;
   let rise=gate(t,406,421,438,461);
   if(t<380||t>547)rise=1.-smooth(.03,.31,day);
   const nocturnal=(1.-smooth(.071,.38,day))*(.84+.14*Math.cos(e*.074));
   const stretch=nocturnal*(1.-gate(e%109,53,69,80,104));
   rise=mix(rise,stretch,w.roam);
   const y=-3.471+.136*rise,z=2.594+.193*rise+.006*Math.sin(e*.73);
   const step=.026;
   slope.set(2*step,place(y-step,z)-place(y+step,z),place(y,z-step)-place(y,z+step));
   slope.normalize();
   const base=place(y,z);
   disc.position.set(base+.0178/Math.max(.68,slope.x),y,z);
   disc.quaternion.setFromUnitVectors(forward,slope);
   group.visible=day<.41&&w.camera.position.distanceToSquared(disc.position)<26;
   if(!group.visible)return;
   for(let i=0;i<5;i++){
     const a=TAU*i/5+angle;
     const reach=gate(t,402+i*1.34,413+i*2.13,440+i,463);
     const emerge=t>=380&&t<545?mix(reach,stretch,w.roam):rise;
     // Root just inside the edge of the disc. Successive waves leave
     // the socket still while reaching out to grip the limestone.
     socket.set(-.0047,.036*Math.sin(a),.036*Math.cos(a)).applyQuaternion(disc.quaternion);
     p.copy(disc.position).add(socket);
     const start=i*steps;
     arc[start].copy(p);
     for(let j=0;j<count;j++){
       const u=(j+.5)/count;
       const r=.00846*(1.-.898*Math.pow(u,1.11));
       prev.copy(p);
       const wave=.247*Math.sin(.92*e+5*u+i)+.246*Math.cos(8*u+i*1.39-e*.37);
       const bend=.81*Math.sin(i+u*6.5+.61*e)-.138*Math.sin(e*.347+11*u);
       const collect=1.-(.84*emerge+.16*rise);
       let theta=a+smooth(.016,.23,u)*(wave+.136*Math.sin(i+e*.57))+u*bend+collect*u*(i===0?-7.71:7.71);
       // Two arms skirt the sun coral, one on either side. Bias
       // heading in advance of the lip so a moving tip cannot enter
       // a corallite while it is extending its feeding crown.
       if(i===0){
         const avoid=smooth(2.689,2.82,prev.z)*smooth(-3.412,-3.315,prev.y);
         theta=mix(theta,Math.min(theta,-.029-.53*smooth(-3.367,-3.318,prev.y)+.218*Math.cos(u*8.1+e*.971)),avoid);
       }
       if(i===1){
         const avoid=smooth(-3.373,-3.306,prev.y)*smooth(2.677,2.776,prev.z);
         theta=mix(theta,Math.max(theta,1.72+.21*smooth(2.711,2.771,prev.z)),avoid);
       }
       // Last few ossicles curl like a hook, feeling above the grit.
       const feel=smooth(.734,1.,u)*smooth(.62,.98,emerge);
       const hook=1.269*Math.sin(1.036*e+i*2.17)+.794*Math.cos(.579*e+4.3*i);
       theta+=feel*hook;
       const ds=(.00602-.00283*u)*(.79+.21*emerge);
       // Walk a fixed arclength along the wall. A steeply sloping
       // surface uses up part of each step, as does a lifting tip.
       const dy=Math.sin(theta),dz=Math.cos(theta);
       const foot=r*(1.12+.149*Math.sin(u*15.8+e*1.26));
       const lift=feel*.0046+u*u*.0051*(1.+Math.cos(6.23*u+theta+e*1.31));
       let len=ds;
       for(let iter=0;iter<3;iter++){
         p.y=prev.y+len*dy;p.z=prev.z+len*dz;
         const height=place(p.y,p.z)+foot+lift;
         const dx=clamp((height-prev.x)/ds,-.916,.916);
         p.x=prev.x+dx*ds;
         len=mix(len,ds*Math.sqrt(1.-dx*dx),.872);
       }
       arc[start+j+1].copy(p);
       radii[j]=r;
     }
     radii[count]=radii[count-1];
     if(i>=3)drape(i);
     for(let j=0;j<count;j++){
       const u=(j+.5)/count,r=radii[j];
       p.copy(arc[start+j+1]);prev.copy(arc[start+j]);
       axis.subVectors(p,prev);
       s.set(r,axis.length()*1.22,r);
       axis.normalize();
       // Hold the spines out to the sides even where the arm doubles
       // back. A shortest-arc rotation would roll them through the wall.
       const k=.009;
       wallN.set(k*2,place(p.y-k,p.z)-place(p.y+k,p.z),place(p.y,p.z-k)-place(p.y,p.z+k)).normalize();
       dorsal.set(1,.11*Math.sin(u*14+e*.734+i),.12*Math.sin(u*7+e*.345)).lerp(wallN,.76);
       side.crossVectors(dorsal,axis).normalize();
       dorsal.crossVectors(axis,side).normalize();
       mid.lerpVectors(prev,p,.5);
       M.makeBasis(dorsal,axis,side).scale(s).setPosition(mid);
       legs.setMatrixAt(i*count+j,M);
     }
   }
   legs.instanceMatrix.needsUpdate=true;
 }
 return {disc,legs,update};
}
