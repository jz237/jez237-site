import {T,V,U,group,mesh,seed,common} from './core.js'
import {patches} from './larva.js'

// A pleated chorion grown on the miniature hand. The same shape is used
// for its veins and shell. The five leaflets relax at different rates and
// curl backwards on their own ribs. Neither the animal nor the hand swaps.
const vtx=`
attribute vec4 lane;
uniform float time,age,systole;
uniform vec3 base;
varying vec3 N,P;
varying vec2 st;
varying float wake;
const float pi=3.14159265,tau=2.*pi;
float sat(float v){return clamp(v,0.,1.);}
float relax(){return smoothstep(12.4+lane.y*2.,18.83+lane.y*3.,age);}
vec3 skin(float u,float v){
 float wet=smoothstep(2.31,10.97,age),curl=relax();
 float dist=v*(1.-.07*cos(3.7*u+lane.y*23.));
 float flap=curl*dist*dist;
 float l=.27+wet*.73;
 float span=1.001-.21*flap;
 float a=(lane.x+.5+(u-.5)*span)*tau/5.+.51*v+.26;
 float fold=.08*cos(a*14.+1.34*sin(5.*v))+.059*cos(a*27.+v*4.19+lane.y*4.);
 float dome=pow(max(0.,sin(pi*sat(v))),.74);
 float width=.0014+.0162*wet*dome+.0016*v+.0018*dome*systole;
 width+=.025*flap*(.61+.62*lane.y)+.0011*curl*sin(v*5.27+time*.86);
 float r=width*(1.+fold+.079*cos(5.*a)+.04*sin(a*9.+v*26.-time*1.51));
 float z=-.0018+.0405*dist*wet-flap*(.037+.014*lane.y)+.00071*cos(a*5.+v*16.);
 float settle=1.-smoothstep(24.3,37.27,age);
 return base+settle*l*vec3(sin(a)*r*(1.+.13*v),cos(a)*r-dome*.0021-.012*flap,z);
}
vec3 at(vec2 p){
 #ifdef VASCULAR
  float v=p.x,a=p.y*tau;
  float u=clamp(lane.z+sin(v*15.+lane.w*9.3)*.041+.067*sin(lane.w*5.1+7.*v),.013,.987);
  vec3 C=skin(u,v),w=normalize(skin(u,v+.001)-C),U=normalize(skin(u+.001,v)-C);
  float r=.000163*(1.-.78*v)*(.66+lane.w)*(1.-smoothstep(22.,35.,age));
  return C+r*(U*cos(a)+normalize(cross(U,w))*sin(a));
 #else
  return skin(p.x,p.y);
 #endif
}
void main(){
 st=uv;
 P=at(uv);N=normalize(cross(at(uv+vec2(.001,0.))-P,at(uv+vec2(0.,.001))-P));
 wake=relax();
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`
const frag=`
${common}
varying vec3 N,P;
varying vec2 st;
varying float wake;
uniform float age,systole;
void main(){
 vec3 n=normalize(N),v=normalize(cameraPosition-P);
 if(dot(n,v)<0.)n=-n;
 vec3 c1=texture2D(mapBio,st*.572).rgb,c2=texture2D(mapBio,st*vec2(2.6,3.67)).rgb;
 n=normalize(n+.091*(c2.gbr-.14));
 float edge=1.-sat(dot(n,v)),line=peak((st.x-.5)*34.);
 vec3 sheen=textureCube(env,reflect(-v,n)*vec3(-1.,1.,1.)).rgb;
 float pore=smoothstep(.73,.82,noise(st*62.+c1.bg));
 float vein=sat(1.56*c1.r+.8*c2.r+1.1*c2.b+.33*c1.b);
 float border=1.-smoothstep(0.,.046,min(st.x,1.-st.x));
 float base=.39+.61*sat(dot(n,normalize(lamp-P)));
 vec3 col=mix(vec3(.304,.127,.066),vec3(.673,.522,.301),c1.g+edge*.42);
 col=mix(col,vec3(.112,.014,.013),vein);
 col*=base*(.32+c2.g*.72+.16*c1.g+.28*systole);
 col+=glint(P,n,v,.059)*.38+sheen*(.091+.27*edge)+vec3(.141,.26,.21)*pore*.36;
 float alpha=.124+edge*.29+.086*line+.335*vein+.35*border+.44*pore+.084*c2.g;
 #ifdef VASCULAR
   col=mix(vec3(.077,.009,.012),vec3(.31,.067,.027),.32+c1.g+.43*systole);
   col*=base;col+=glint(P,n,v,.068)*.155;
   alpha=.79;
 #endif
 alpha*=smoothstep(2.24,6.23,age)*(1.-smoothstep(26.,36.92,age));
 if(flatMode>.5)col=vec3(.35+.26*n.y);
 gl_FragColor=vec4(col,alpha);
}`
export class Veil{
 constructor(g,u){
  const root=this.root=group(g)
  this.u=U({base:V(),age:0,systole:0})
  const rnd=seed(197),petals=[],capillaries=[]
  for(let i=0;i<5;i++){
   const v=rnd()
   petals.push([i,v,0,rnd()])
   for(let j=0;j<9;j++)capillaries.push([i,v,(j+.5)/9,rnd()])
  }
  for(let veins of [true,false]){
   const m=new T.ShaderMaterial({defines:veins?{VASCULAR:1}:{},uniforms:{...u,...this.u},vertexShader:vtx,
    fragmentShader:frag,side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true})
   const obj=mesh(root,veins?patches(52,5,capillaries):patches(61,52,petals),m)
   obj.frustumCulled=false;obj.renderOrder=veins?8:9
  }
 }
 update(a,A,pulse){
  this.root.visible=a>2.24&&a<36.93
  if(!this.root.visible)return
  this.u.age.value=a;this.u.base.value.copy(A);this.u.systole.value=pulse
 }
}
