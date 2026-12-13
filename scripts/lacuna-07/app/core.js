import * as T from 'three'
export {T}
export const {sin,cos,sqrt,abs,max,min,pow,PI,atan2,exp,floor}=Math, TAU=2*PI
export const V=(...args)=>new T.Vector3(...args), clamp=(x,a=0,b=1)=>min(b,max(a,x)), mix=(a,b,t)=>a+(b-a)*t
export const smooth=(a,b,t)=>{t=clamp((t-a)/(b-a));return t*t*(3-2*t)}
export const bell=(t,c,w)=>exp(-(((t-c)/w)**2)), gate=(a,b,c,d,t)=>smooth(a,b,t)*(1-smooth(c,d,t))
export const wrap=a=>atan2(sin(a),cos(a))
export function seed(k){return ()=>((k=Math.imul(1664525,k)+1013904223>>>0)/4294967296)}
export function mesh(parent,geo,mat,x=0,y=0,z=0){
 const obj=new T.Mesh(geo,mat);obj.position.set(x,y,z);parent.add(obj);return obj
}
export const group=(parent,x=0,y=0,z=0)=>{let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
export function canvasMap(w,h,draw,repeat=true){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h)
 let map=new T.CanvasTexture(c);if(repeat) map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;return map
}
export function surface(w,h,fn){
 const g=new T.PlaneGeometry(1,1,w,h),p=g.attributes.position
 for(let i=0;i<p.count;i++)p.setXYZ(i,...fn(i%(w+1)/w,floor(i/(w+1))/h))
 g.computeVertexNormals();return g
}
export function pipe(points,r=.01,n=10,s=0,closed=false){
 return new T.TubeGeometry(new T.CatmullRomCurve3(points,closed),s||points.length*3,r,n,closed)
}
export const U=o=>Object.fromEntries(Object.entries(o).map(([k,value])=>[k,{value}]))
export function setU(u,data){for(let k in data)u[k].value=data[k]}
export const RAIL=1.856,SPARS=1.62,POST=PI+.56
export const rail=a=>V(RAIL*sin(a),.23,RAIL*cos(a))
export const common=`
uniform vec3 lamp;
uniform float time,white,pulse,heat,lit,flatMode;
uniform samplerCube env;
uniform sampler2D mapBio;
const float pi=3.14159265, tau=6.28318531;
float sat(float f){return clamp(f,0.,1.);}
float sq(float f){return f*f;}
float peak(float f){return exp(-f*f);}
vec3 film(vec3 c){c=max(c,vec3(.0));return clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);}
float hash(vec2 p){vec3 v=fract(p.xyx*vec3(.1031,.103,.0973));v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float lightBar(vec3 p,vec3 r,float width){
 vec3 front=normalize(vec3(lamp.x,0.,lamp.z));float d=dot(r,front);
 vec3 h=p+r*dot(lamp-p,front)/max(.02,d)-lamp;
 return smoothstep(.04,.25,d)*peak(dot(h,cross(front,vec3(0,1,0)))/width)*(1.-smoothstep(.58,.72+width,abs(h.y)));
}
vec3 glint(vec3 p,vec3 n,vec3 v,float rough){
 vec3 r=reflect(-v,n);
 float d=lightBar(p,r,rough+.047);
 float a=pow(sat(dot(r,normalize(vec3(-1.,1.6,-.65)-p))),36.);
 float b=pow(sat(dot(r,normalize(vec3(1.65,.8,-.86)-p))),120.);
 return vec3(.85,.96,1.03)*(d*lit*2.06+a*(.65+white*.65))+b*vec3(1.,.70,.44)*.57;
}
`
