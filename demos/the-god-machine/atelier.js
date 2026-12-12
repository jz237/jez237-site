import * as T from './vendor/three.module.js'
export {T}
export const V=T.Vector3,pi=Math.PI,tau=pi*2,sin=Math.sin,cos=Math.cos
export function smooth(x,a=0,b=1){x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
export function rng(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
export function group(p,x=0,y=0,z=0){let o=new T.Group;p.add(o);o.position.set(x,y,z);return o}
export function obj(p,g,m,x=0,y=0,z=0){let o=new T.Mesh(g,m);p.add(o);o.position.set(x,y,z);return o}
export function rail(t,frames){
 let j=1;while(j<frames.length-1&&t>frames[j][0])j++
 let a=frames[Math.max(0,j-2)],b=frames[j-1],c=frames[j],d=frames[Math.min(frames.length-1,j+1)]
 let f=Math.min(1,Math.max(0,(t-b[0])/(c[0]-b[0])))
 return b.slice(1).map((x,i)=>{i++;return x+(c[i]-x)*smooth(f)+.41*f*(1-f)*((c[i]-a[i])*(1-f)-(d[i]-b[i])*f)})
}
export const common=`
uniform float t;
const float PI=3.14159265;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float noise3(vec3 p){vec3 i=floor(p),s=fract(p);s=s*s*(3.-2.*s);
 vec2 d=vec2(0,1);return mix(mix(mix(hash(i),hash(i+d.yxx),s.x),mix(hash(i+d.xyx),hash(i+d.yyx),s.x),s.y),
 mix(mix(hash(i+d.xxy),hash(i+d.yxy),s.x),mix(hash(i+d.xyy),hash(i+1.),s.x),s.y),s.z);}
float fb(vec3 p){float f=0.,a=.5;for(int i=0;i<5;i++){f+=a*noise3(p);p=p*2.07+3.74;a*=.51;}return f;}
float sat(float x){return clamp(x,0.,1.);}
float ramp(float a,float b,float x){return smoothstep(0.,1.,(x-a)/(b-a));}
vec3 stars(vec3 p){vec3 q=p*270.;float h=hash(floor(q));float l=max(0.,1.-length(fract(q)-.5)*2.);
 return mix(vec3(.4,.62,1.),vec3(1.,.8,.56),fract(h*445.))*pow(h,115.)*l*l*3.;}
`
export function shader(u,vert,frag,options={}){
 return new T.ShaderMaterial({uniforms:u,vertexShader:common+vert,fragmentShader:common+frag+`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,...options})
}
export function sky(scene,u,frag){
 let s=obj(scene,new T.SphereGeometry(110,40,24),shader(u,`varying vec3 ray;
 void main(){ray=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}`,
 'varying vec3 ray;'+frag,{side:T.BackSide,depthWrite:false}))
 s.frustumCulled=false;s.renderOrder=-10;return s
}
export function clouds(scene,u,n,gen,move='',opts={}){
 let p=[],c=[],s=[],seed=[]
 for(let i=0;i<n;i++)gen((x,y,z,col,b,r,v)=>{let a=new T.Color(col);p.push(x,y,z);c.push(a.r*b,a.g*b,a.b*b);s.push(r);seed.push(v)},i)
 let g=new T.BufferGeometry
 for(let [k,a,l] of [['position',p,3],['color0',c,3],['size',s,1],['seed',seed,1]])g.setAttribute(k,new T.Float32BufferAttribute(a,l))
 let o=new T.Points(g,shader(u,`uniform float height;attribute vec3 color0;attribute float size,seed;varying vec3 energy;
 void main(){vec3 p=position;float b=1.,r=size;${move}
 vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;
 float px=height*r/max(.01,-q.z);gl_PointSize=clamp(px,1.2,100.);
 energy=b*color0*min(1.,px*.8)*smoothstep(.04,.8,-q.z);}`,
 `varying vec3 energy;void main(){vec2 v=gl_PointCoord*2.-1.;float d=dot(v,v);if(d>1.)discard;gl_FragColor=vec4(energy*(exp(-d*5.)+.9*exp(-d*28.)),1.);`,
 {transparent:true,depthWrite:false,blending:T.AdditiveBlending,...opts}))
 o.frustumCulled=false;scene.add(o);return o
}
export function instances(p,g,m,n,set){
 let batch=new T.InstancedMesh(g,m,n),o=new T.Object3D;p.add(batch)
 for(let i=0;i<n;i++){o.position.set(0,0,0);o.rotation.set(0,0,0);o.scale.setScalar(1);let c=set(o,i);o.updateMatrix();batch.setMatrixAt(i,o.matrix);if(c!==undefined)batch.setColorAt(i,new T.Color(c))}
 return batch
}
export function wire(p,list,mat){let o=new T.LineSegments(new T.BufferGeometry().setFromPoints(list),mat);p.add(o);return o}
export function material(color,metalness=.84,roughness=.28){return new T.MeshStandardMaterial({color,metalness,roughness})}
export function ring(p,r,a,m){return obj(p,new T.TorusGeometry(r,a,8,160),m)}
export function glow(c){return new T.MeshBasicMaterial({color:c})}
export function lamp(scene,c,p,x,y,z,d=50){let o=new T.PointLight(c,p,d);scene.add(o);o.position.set(x,y,z);return o}
