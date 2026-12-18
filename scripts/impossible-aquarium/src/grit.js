// Real loose aragonite above the finer, continuous bed. The particles
// and the underlying sand share a shadow and a shallow feeding hollow.
import * as T from 'three';
import {v,rng,smooth,TAU,up,unit,col} from './base.js';
import {receiver} from './penumbra.js';
import {common,marine,lens} from './light.js';
import {bedSite,bedTrace} from './scoop.js';
const width=.56,depth=.421,x0=bedSite.x-.031,z0=bedSite.z+.019;
export const hollow=/*glsl*/`
 ${receiver}
 uniform vec4 scoop;
 vec2 grainUV(vec3 p){
   return (p.xz-vec2(${x0},${z0}))/vec2(${width},${depth})+.5;
 }
 float detailAt(vec3 p){
   return 1.-smoothstep(.591,1.041,distance(cameraPosition,p));
 }
 // The lower jaw draws in a mouthful. Nearby fragments sink into the
 // pocket, the larger ones coming to rest as the jaw lifts.
 float scooping(vec3 p){
   vec3 d=p-watchman[4].xyz;
   float phase=scoop.x+.19*scoop.y;
   vec2 s=d.xz*vec2(75.,88.);
   return exp(-dot(s,s))*(.08+.92*min(1.,phase))*(1.-smoothstep(.011,.026,-d.y));
 }
`;

const vertex=common+lens+hollow+/*glsl*/`
 attribute vec4 chip;
 attribute float light;
 varying vec3 P,N,C;
 varying float edge,opening;
 void main(){
   vec3 base=instanceMatrix[3].xyz;
   mat3 m=mat3(instanceMatrix);
   float k=chip.w;
   vec3 q=position;
   float r=length(m[0]);
   float notch=fract(q.x*13.57+q.y*4.2+q.z*8.241+k*9.42);
   q*=.817+.333*notch;
   q.y+=.121*k*q.x*q.x;
   vec3 shift=m*q;
   float dip=scooping(base);
   vec3 pull=watchman[4].xyz-base;
   P=base+shift;
   P.y-=r*(.91*dip+1.41*(1.-detailAt(base)));
   P.xz+=pull.xz*dip*.084;
   vec2 bedOffset=base.xz-watchman[1].xz;
   float seat=exp(-dot(bedOffset,bedOffset)*611.);
   P.y-=seat*r*(.88+.19*scoop.x);
   P.xz+=seat*bedOffset*.039;
   // Slightly larger grains shiver into a new seat beside the gill.
   vec2 offsetFromMouth=base.xz-watchman[3].xz;
   float gain=exp(-dot(offsetFromMouth,offsetFromMouth)*438.)*smoothstep(.24,.92,k);
   float tick=sin(22.*time+39.*k);
   float kick=gain*scoop.z*(.63+.37*tick);
   P.y+=kick*r*(.49+1.1*k);
   P.xz+=kick*offsetFromMouth*.024;
   P.xz+=r*.74*gain*vec2(sin(time*2.03+13.*k),cos(time*1.48+k))*(.23+.77*scoop.w);
   vec3 length2=vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]));
   N=normalize(m*(position/length2));
   C=chip.rgb;opening=light;
   edge=q.y;
   gl_Position=projectWet(P);
 }
`;
const fragment=common+marine+hollow+/*glsl*/`
 uniform sampler2D contacts;
 varying vec3 P,N,C;
 varying float edge,opening;
 void main(){
   vec3 face=cross(dFdx(P),dFdy(P));
   vec3 n=normalize(normalize(N)+.401*face*inversesqrt(max(1.e-26,dot(face,face))));
   vec3 v=normalize(cameraPosition-P);
   float coat=.36+.53*smoothstep(-.198,.637,edge)+.097*sat(n.y);
   float sky=.38+.62*texture2D(contacts,P.xz*.1+.5).r;
   vec2 filterLight=shelterBelow(P);
   float shade=filterLight.y*sky;
   vec3 clear=illumination(P,n,opening,.183,filterLight.x);
   float glint=pow(sat(dot(normalize(sun+v),n)),37.);
   vec3 silica=texture2D(stone,P.xz*22.83).rgb;
   float tint=.868+.143*n.y+.092*sat(dot(n,sun))+.296*(silica.g-.5);
   vec3 fleck=mix(C,vec3(.76,.642,.51),.241)*tint;
   fleck*=.963-.244*smoothstep(.724,.968,silica.g);
   vec3 c=(clear*(fleck+.087*glint)+C*vec3(.008,.009,.01)*day)*shade*coat;
   c*=mix(.227,1.,opening)*mix(.127,1.,smoothstep(.09,.43,opening));
   if(P.y< -4.2)c*=1.-.93*reveal;
   gl_FragColor=oceanColor(c,P);
 }
`;

// Index one small hull. Each instance changes the 12 corners as well as
// its size and attitude. No moving sand is added to the shadow atlas.
function hull(){
 const stone=new T.IcosahedronGeometry(1,0);
 const map=new Map(),flat=[],idx=[],pos=stone.attributes.position;
 for(let i=0;i<pos.count;i++){
   const xyz=v().fromBufferAttribute(pos,i).toArray(),code=xyz.join();
   if(!map.has(code)){map.set(code,flat.length/3);flat.push(...xyz)}
   idx.push(map.get(code));
 }
 stone.dispose();
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(flat,3));
 geometry.setIndex(idx);
 return geometry;
}

export function looseSand(w){
 const {sand,sandSkin,sandLight}=w.reef;
 const N=w.mobile?768:1024,M=N*3/4;
 const values=new Uint8Array(N*M);values.fill(255);
 const map=new T.DataTexture(values,N,M,T.RedFormat);
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
 map.generateMipmaps=true;map.needsUpdate=true;
 sand.material.uniforms.gritShadow=unit(map);
 const geometry=hull(),R=rng(237521);
 const material=new T.ShaderMaterial({uniforms:{...w.U,contacts:sand.material.uniforms.contacts},
   vertexShader:vertex,fragmentShader:fragment});
 const n=w.mobile?5700:15100;
 const chip=new T.InstancedBufferAttribute(new Float32Array(4*n),4);
 const lighting=new T.InstancedBufferAttribute(new Float32Array(n),1);
 geometry.setAttribute('light',lighting);
 geometry.setAttribute('chip',chip);
 const grains=new T.InstancedMesh(geometry,material,n);
 const normal=v(),point=v(),scale=v(),roll=new T.Quaternion(),rot=new T.Quaternion(),pose=new T.Matrix4();
 const palette=[0xffefd3,0xfff2dd,0xf9e5c3,0xffedd1,0xe0c5a9,0xdab699,0xcfad9b,
                0xf3e9d8,0xd9c8b3,0xcebeab,0xfff2d8,0xdbd5ac,0xa98471,0x8d6151,0xf4d1c2].map(col);
 const paint=col(0xffffff);
 let total=0;
 function print(u,v,r,s,cos,sin){
   const ix=u*N-.5,iz=v*M-.5,rx=N*r/width,rz=N*s/width;
   const m=Math.ceil(2.39*rx);
   for(let j=Math.max(0,Math.floor(iz)-m);j<=Math.min(iz+m,M-1);j++){
     for(let i=Math.max(0,Math.floor(ix)-m);i<=Math.min(ix+m,N-1);i++){
       const dx=i-ix,dz=j-iz;
       const d=((cos*dx-sin*dz)/rx)**2+((sin*dx+cos*dz)/rz)**2;
       if(d<4.6)values[j*N+i]*=1.-.719*Math.exp(-.82*d);
     }
   }
 }
 for(let i=0;i<n;i++){
   const u=R(),v=R(),t=Math.hypot(2*u-1,2*v-1);
   if(R()>1.-smooth(.713,.996,t))continue;
   const x=x0+(u-.5)*width,z=z0+(v-.5)*depth;
   const furrow=z-bedTrace(x);
   const edge=smooth(.017,.056,Math.abs(furrow));
   const ripple=Math.cos(135.*z+41.*x+.47*Math.sin(123.*x))+Math.cos(82.*x-40.*z);
   if(R()>.76+.135*ripple+.218*edge)continue;
   const coarse=R()**1.58,half=(.00032+.000924*coarse)*(.803+.197*edge);
   const length=half*R(.456,.997);
   const height=half*R(.33,.837);
   const angle=R(0,TAU);
   const h=sandSkin(x,z);
   lighting.setX(total,sandLight(x,z));
   normal.set(sandSkin(x-half,z)-sandSkin(x+half,z),half*2,sandSkin(x,z-half)-sandSkin(x,z+half)).normalize();
   point.set(x,h,z).addScaledVector(normal,height*R(-.296,.293));
   rot.setFromUnitVectors(up,normal).multiply(roll.setFromAxisAngle(up,angle));
   scale.set(half,height,length);
   grains.setMatrixAt(total,pose.compose(point,rot,scale));
   paint.copy(palette[Math.floor(R(0,palette.length))]).multiplyScalar(R(.749,1.27));
   chip.setXYZW(total,paint.r,paint.g,paint.b,R());
   print(u,v,half*1.219,length*1.176,Math.cos(angle),Math.sin(angle));
   total++;
 }
 grains.name='Aragonite · loose grains';grains.count=total;
 grains.computeBoundingSphere();
 w.mist.add(grains);
 return grains;
}
