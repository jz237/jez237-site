import {T,V,TAU,PI,group,mesh,sin,cos,U,seed,clamp,smooth,mix,bell,gate,common} from './core.js'
import {eyeBatch} from './eyes.js'

// The two generations use this same parametric animal. Material coordinates
// follow the limbs; the 3-D cross section stays open even in folded poses.
// The list per patch holds side/angle, whorl, local offset, individual padding.
export function patches(nx,ny,lanes){
 const geom=new T.InstancedBufferGeometry(),grid=new T.PlaneGeometry(1,1,nx,ny)
 geom.setIndex(grid.index);geom.setAttribute('position',grid.attributes.position)
 geom.setAttribute('uv',grid.attributes.uv)
 geom.setAttribute('lane',new T.InstancedBufferAttribute(new Float32Array(lanes.flat()),4))
 geom.instanceCount=lanes.length
 return geom
}
const surface=`
attribute vec4 lane;
uniform float phase,openFan,thrust,load,shiver,wind,grip,fill,contract,kindred;
uniform vec3 charge,heart;
varying vec3 P,N,skin;
varying vec2 st;
varying vec4 part;
const float pi=3.14159265,tau=2.*pi;
float sq(float x){return x*x;}
float bell(float t,float c,float d){return exp(-sq((t-c)/d));}
vec3 axis(float a){
 return vec3(.382*sin(a)+.039*cos(2.*a+.7),.453*cos(a)+.032*sin(a*3.),.052*sin(2.*a-.47)+.014*sin(3.*a+.6));
}
vec3 normalAt(float a){return vec3(sin(a),cos(a),.0);}
vec3 neck(float a,float b){
 vec3 outward=normalAt(a);
 float cover=.149+.033*sin(3.*a+.37)+.02*cos(2.*a)+.063*bell(a,3.15,.51)+.032*bell(a,5.43,.53);
 float crease=.006*cos(17.*b+4.*a+.62*sin(7.*a))+.0045*sin(29.*a+4.*b)+.0021*sin(56.*a+3.*b);
 float r=cover*(1.+.075*sin(3.*a-phase*2.)+.047*shiver+.073*contract)+crease;
 vec3 p=axis(a)+r*(cos(b)*outward+vec3(0.,0.,sin(b)*.86));
 return p;
}
vec3 leaf(float s,float v){
 // Each web is a pleated vane on a flexible spoke. The inner seam stays
 // planted; momentum carries the tips past each power stroke.
 float k=lane.y,side=lane.x,h=k-1.,j=k+side*.41;
 float sl=k<.5?.80:k<1.5?1.14:k<2.5?.99:.54;
 float centre=.47+k*.746+.061*sin(4.*j);
 float rib=v-.5;
 float lobe=sin(v*pi);
 float born=clamp(openFan*(.99+.067*cos(j*12.))-.14*thrust,0.,1.08);
 float scale=.14+.86*born;
 float a=side*(centre+rib*.744+.074*sin(5.*v+k));
 vec3 root=axis(a)+normalAt(a)*.069;
 float vs=.5+.5*sin(2.*phase-3.4*s+1.12*k+.31*side);
 float plica=.008*sin(122.*v+.84*sin(6.*s))+(.045+.056*(1.-born))*sin(44.*v+.7*sin(11.*v)+j);
 float end=(.74+.29*lobe+.049*sin(18.*v+3.*j)+.031*cos(v*43.+k)+.024*sin(6.*s+5.*j));
 float ext=sl*s*end*(.91+.172*cos(6.*j)+.058*side)*(.88+.28*load);
 ext*=1.-.42*bell(k,1.,.4)*bell(side,1.,.35)*bell(v,.67,.14);
 float sweep=side*(centre+.066*side*s+.77*rib+.196*sin(4.5*s-1.27*k)+s*(.19+.12*cos(j)));
 float fold=1.16*(1.-born)+.56*sin(phase*2.08-2.17*s+1.06*k+.28*side)+thrust*.62+wind*.25;
 float taper=(.07+.93*s);
 vec3 p=root;
 p+=normalAt(sweep)*ext*scale*(.64+.36*cos(fold));
 p.x+=side*.06*s*s*sin(k+phase*.87);
 p.y+=s*(.105*vs-.19*s-.15*thrust)*scale;
 p.z+=ext*(-.46-.56*sin(fold)+.26*vs)+plica*taper+.09*pow(s,3.)*sin(10.*s-phase*2.+5.*v);
 p.z+=s*.064*sin(11.*v+2.*phase+side)*born;
 return p;
}
vec3 socket(float a,float b){
 float ramp=smoothstep(.0,.19,fill);
 return axis(a)+vec3(0.,0.,.108)+vec3(.032*cos(b),.018*sin(b),.011*sin(b));
}
vec3 spine(float s){
 #ifdef RIDGE
  float a=tau*s;
  return neck(a,lane.x+.11*sin(6.*a+lane.z)+.066*cos(8.*a+lane.z));
 #endif
 #ifdef RAY
  float v=lane.z+.021*sin(s*4.3+lane.y)*sin(lane.z*pi);
  vec3 p=leaf(s,clamp(v,0.,1.));p.z+=.0036;
  return p;
 #endif
 #ifdef NERVE
  float u=.11+.74*lane.w;
  float f=u+(1.-u)*s*.86;
  float off=.079*pow(s,1.2)*(.67+.27*sin(22.*lane.w+lane.y));
  float v=lane.z+.021*sin(f*4.3+lane.y)*sin(lane.z*pi)+off+.007*s*sin(17.*s+lane.y);
  return leaf(f,clamp(v,0.,1.))+vec3(0.,0.,.004);
 #endif
 #ifdef COMB
  float a=lane.x,opening=.21+.79*openFan;
  vec3 b=neck(a,2.59+.18*lane.z);
  float w=.51+.45*lane.y;
  float length=.025+.081*w+.024*cos(8.*a)+.054*bell(a,2.54,.5);
  float hold=1.-.48*load*contract;
  vec3 side=vec3(-cos(a),sin(a),0.);
  return b+opening*length*s*(-normalAt(a)*hold+vec3(0.,0.,.59*sin(4.*a-2.*phase-2.*s)-.46)+side*(.34+.197*sin(13.*a+2.*phase+s*5.)));
 #endif
 #ifdef LASH
  float i=lane.z;
  vec3 base=leaf(1.,i);
  vec3 dir=normalize(base-leaf(.939,i));
  float t=phase*2.6-5.*s+lane.y*.65+lane.x;
  return base+(.16+.069*sin(i*12.+lane.w))*(.13+.87*openFan)*s*(dir+vec3(.16*sin(t+8.*i),.49*cos(t+i),-.79+.38*sin(t)));
 #endif
 #ifdef FEELER
  float c=lane.z,dir=lane.x;
  float a=dir*(.085+.305*c),e=.5+.5*sin(phase*1.3+s*3.+lane.y*1.43+dir);
  float curl=.25+.75*openFan;
  vec3 b=neck(a,1.193);
  float f=5.*s+1.5*c+dir;
  vec3 p=b+curl*vec3(dir*s*(.14+.33*c+.14*sin(f+phase*.77)),s*(.563-.34*c+.12*sin(s*6.+c+.8*phase)),s*(.043+.13*e)+.071*sin(3.14*s));
  vec3 q=vec3(.036*dir,.037,.66)+vec3(dir*.44*cos(s*6.02+c*2.11+.84*dir),.48*sin(s*6.02+2.11*c+.84*dir),.011*sin(10.*s+dir))*(1.-s*.88)*(.5+c*.71);
  return mix(p,mix(b,q,smoothstep(.0,.33,s)),grip);
 #endif
 #ifdef TAIL
  float side=lane.x,j=lane.z;
  float wave=s*5.4-phase*1.8+.34*side+j*.07;
  float t=.19+.81*openFan;
  float drop=s*(.65+.59*lane.w+.2*load);
  float sway=.38*wind+.145*sin(wave)+.08*sin(wave*1.69)+.24*thrust;
  vec3 p=axis(pi+side*(.18+.48*j));
  p+=vec3(t*s*(sway+side*(.11+.49*j+.076*sin(j*7.+wave))),-drop*(.39+t*.56)+s*s*.14*cos(wave*.76),-drop*(.37+.13*cos(wave)+.27*thrust));
  return p;
 #endif
 return vec3(0.);
}
vec3 form(vec2 q){
 #ifdef RING
  return neck(tau*q.x,tau*q.y);
 #endif
 #ifdef LEAF
  return leaf(q.x,q.y);
 #endif
 #ifdef CORD
  float u=q.x;vec3 mid=spine(u);
  vec3 tangent=normalize(spine(u+.0015)-spine(u-.0015));
  vec3 axisA=normalize(cross(tangent,abs(tangent.z)<.966?vec3(0,0,1):vec3(1,0,0)));
  vec3 axisB=cross(tangent,axisA);
  float radius=.002;
  #ifdef RIDGE
   radius=.0045*(1.+.31*sin(43.*u+lane.z)+.12*cos(203.*u+lane.w));
  #endif
  #ifdef RAY
   radius=(.0153-.011*u)*(.82+.27*cos(15.*lane.z));
   radius*=1.+.28*pow(.5+.5*cos(121.*u+.8*lane.y),6.);
  #endif
  #ifdef NERVE
   radius=.0038*(1.-.86*u);
  #endif
  #ifdef COMB
   radius=(.0017+.0019*lane.w)*(1.-.91*u)+.00178*bell(u,.957,.052);
  #endif
  #ifdef LASH
   radius=.00164*(1.-.83*u)+.0024*bell(u,.96,.033);
  #endif
  #ifdef FEELER
   radius=(.012-.0102*u)*(.95+.29*pow(.5+.5*cos(91.*u-lane.y),4.))+.005*bell(u,.967,.037);
  #endif
  #ifdef TAIL
   radius=(.023-.019*u)*(.5+.72*lane.w)*(.91+.21*cos(u*126.))+.008*bell(u,.971,.03);
  #endif
  return mid+radius*(axisA*cos(q.y*tau)+axisB*sin(q.y*tau));
 #endif
 #ifdef SOCKET
  float a=q.x*tau,edge=q.y,f=lane.y;
  float ridges=.063*cos(13.*a+2.4*edge+sin(14.*edge))+.035*sin(29.*a+1.37*edge);
  float r=f*(.839+.441*edge+.117*sin(3.14*edge)+ridges*edge);
  float z=lane.z+f*(.14-.71*edge+.033*sin(18.*a+shiver*.47));
  return axis(lane.x)+vec3(r*cos(a),r*sin(a)*.917,z+.023*sin(a+lane.w));
 #endif
 #ifdef SAC
  float a=lane.x,b=(q.y-.5)*pi;
  float dose=charge[int(lane.y)],hit=heart[int(lane.y)];
  float grow=clamp(.08+.92*dose,0.,1.);
  float r=lane.z*(.512+.488*grow)*(1.-.153*hit)*(1.+.032*cos(9.*q.x*tau+sin(b*4.))*cos(b));
  r*=1.+.13*sin(2.*b+lane.x*8.)+.08*cos(3.*q.x*tau+3.*b)*cos(b);
  return axis(a)+vec3(.008*sin(b*3.),.0,.089+lane.w*dose)+r*vec3(cos(q.x*tau)*cos(b),sin(b)*(1.17+.29*grow),sin(q.x*tau)*cos(b)*.78);
 #endif
 return vec3(0);
}
vec3 constrained(vec3 p){
 // Follow the curvature of each containing wall. Excess length turns
 // back along the corridor rather than disappearing through the rails.
 if(kindred<.5){
   float r=length(p.xz);
   if(r>.866)p.xz*=(.866+.018*tanh((r-.866)/.018))/r;
 }else{
   const vec2 ctr=vec2(.0,-.097);
   float r=length(p.xy-ctr);
   float radius=clamp(1.103+.081*(p.z-5.17),1.095,2.82);
   float bend=max(0.,r-.79*radius);
   if(bend>0.){
    float curve=.21*radius*tanh(bend/(.21*radius));
    p.xy=ctr+(p.xy-ctr)*((radius*.79+curve)/r);
    p.z+=.873*(bend-curve);
   }
   if(p.z<5.44)p.z=5.44-.237*tanh((5.44-p.z)/.237);
 }
 return p;
}
void main(){
 st=uv;part=lane;
 vec3 p=form(uv);skin=p;
 P=constrained((modelMatrix*vec4(p,1.)).xyz);
 vec3 uDir=constrained((modelMatrix*vec4(form(uv+vec2(.0007,0.)),1.)).xyz)-P;
 vec3 vDir=constrained((modelMatrix*vec4(form(uv+vec2(.0,.0007)),1.)).xyz)-P;
 vec3 c=cross(uDir,vDir);
 N=length(c)>1.e-17?normalize(c):normalize(mat3(modelMatrix)*vec3(p.xy,.26));
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}
`
const flesh=`
${common}
varying vec3 P,N,skin;
varying vec2 st;
varying vec4 part;
uniform float phase,openFan,thrust,load,shiver,wind,grip,fill,contract,kindred;
uniform vec3 charge,heart;
uniform vec4 peel;
void main(){
 if(kindred<.5&&peel.w<1.&&dot(P,peel.xyz)>peel.w)discard;
 vec3 n=normalize(N),v=normalize(cameraPosition-P),l=normalize(lamp-P);
 if(dot(v,n)<0.)n=-n;
 vec2 uv=st;
 #ifdef LEAF
 uv=st*vec2(.69,.43)+vec2(part.y*.31,part.x*.19);
 #endif
 vec3 m=texture2D(mapBio,uv+vec2(.197,.013)).rgb;
 vec3 m2=texture2D(mapBio,uv*vec2(3.68,2.09)).rgb;
 vec3 fine=texture2D(mapBio,uv*vec2(16.1,8.1)).rgb;
 float cap=sat(m.r*1.96+m2.r*.81+.74*m.b+.46*fine.r);
 float crypt=peak((noise(uv*vec2(17.,38.)+1.3*m.gb)-.368)*29.);
 float pigment=noise(uv*vec2(23.,16.)+.56*m2.gr);
 float whisp=peak((noise(uv*vec2(6.1,8.73)+.18*m.gr+.08*m2.gb)-.49)*23.);
 float spot=smoothstep(.69,.87,noise(uv*88.+.65*m.gb));
 float wet=pow(sat(.11+m2.g*.69+fine.g*.32),3.);
 float signal=peak((st.x-fract(.32*phase+part.y*.12))*15.);
 float F=.5+.5*sin(14.*skin.y+23.*skin.x+4.*m.g);
 float scar=noise(uv*26.+m.bg*.41);
 float grain=noise(uv*262.+m2.rg*.58);
 n=normalize(n+.095*(m.gbr-.24)+.093*(m2.grb-.24)+.057*(fine.rgb-.19));
 float edge=pow(1.-sat(dot(n,v)),2.1);
 vec3 reflection=textureCube(env,reflect(-v,n)*vec3(-1.,1.,1.)).rgb;
 float key=sat(dot(l,n)*.54+.46);
 float top=sat(dot(n,normalize(vec3(-.6,.81,.33))));
 vec3 opal=.5+.5*cos(vec3(1.84,3.35,5.11)+6.5*edge+2.4*m.g+1.6*m2.g+skin.x*2.+phase*.39);
 vec3 c=mix(vec3(.31,.142,.076),vec3(.90,.692,.424),.12+scar*.59+grain*.14);
 float alpha=1.;
 #ifdef RING
  float mantle=.5+.5*cos(6.28*st.y+2.*m.g);
  float fray=pow(sat(.5+.5*cos(124.*st.x+4.*m.g+3.6*sin(7.*st.y))),5.);
  c=mix(c,vec3(.021,.103,.13),.34+.26*mantle+.31*load);
  c=mix(c,vec3(.156,.018,.007),sat(cap+crypt*.33+.66*whisp+.25*spot));
  c*=.31+.34*pigment+.48*smoothstep(.02,.55,scar)+.09*grain;
  c+=.052*(1.-cap)*vec3(.32,.68,.76)*sin(st.y*18.+2.*m.g);
  c*=.68+.27*m.g+.21*fray+.11*F+.21*m2.g+.164*grain;
  c+=vec3(.46,.193,.022)*peak((st.x-.448)*11.)*fill*contract;
  c+=.124*opal*edge;
 #endif
 #ifdef LEAF
  float fibres=st.y*38.+.46*sin(4.*st.x+part.y)*sin(st.y*pi)+.13*m2.g;
  float fil=pow(.5+.5*cos(fibres*tau),5.);
  float fineFil=pow(.5+.5*cos((fibres*4.+m.g)*tau),6.);
  float branch=pow(sat(noise(uv*vec2(74.,186.)+m.gb)+.02),4.);
  float bone=sat(cap+.18*F+.18*branch);
  float edgeL=peak((st.x-.988)*53.)+peak((st.y-.016)*74.)+peak((st.y-.987)*74.);
  vec3 silk=mix(vec3(.12,.318,.33),vec3(.154,.046,.03),.16+.51*load+.19*F);
  c=mix(silk,vec3(.846,.589,.34),sat(.41*fil+.13*fineFil+.54*m.g+.32*edgeL));
  c=mix(c,vec3(.219,.046,.014),.79*cap);
  c*=.63+.33*pigment-.31*whisp;
  c+=opal*(.026+.17*edge+.081*fil)+vec3(.42,.206,.061)*signal*(.037+.44*fil)*(.29+load);
  c*=.57+.28*scar+.083*grain;
  c=mix(c,vec3(.114,.014,.006),.66*sat(whisp*.63+crypt*.13+.34*cap));
  c=mix(c,vec3(.53,.284,.049),.43*spot*load);
  alpha=clamp(.164+.26*bone+.17*fil+.061*fineFil+.46*edge+.29*edgeL+.21*load-.093*st.x,.1,.96);
 #endif
 #ifdef CORD
  c=mix(vec3(.186,.046,.023),vec3(.858,.733,.494),.19+.34*scar+.25*F+.17*m.g);
  c=mix(c,vec3(.086,.261,.247),.11+.097*F+.19*load);
  c*=.31+.41*pigment+.069*grain;
  c+=vec3(.18,.081,.023)*signal*(.38+.41*contract);
  #ifdef NERVE
   c=mix(vec3(.039,.006,.003),vec3(.24,.027,.014),.42+.42*signal);
  #endif
  #ifdef RAY
   c=mix(c,vec3(.24,.039,.009),.64*step(.3,part.w));
  #endif
  #ifdef COMB
   c=mix(c,vec3(.176,.314,.271),.32+.26*signal);
   c*=1.-.65*smoothstep(.87,.97,st.x);
  #endif
  #ifdef RIDGE
    c=mix(c,vec3(.208,.033,.012),step(.4,part.w)*.71);
  #endif
  #ifdef TAIL
    c=mix(c,vec3(.45,.149,.041),.37+.25*part.z);
  #endif
  #ifdef FEELER
    c+=vec3(.48,.218,.091)*smoothstep(.928,.99,st.x);
  #endif
 #endif
 #ifdef SOCKET
  float fold=.5+.5*cos(19.*tau*st.x+4.*m.g+sin(12.*st.y+part.w));
  float reach=peak((st.y-.28)*4.);
  c=mix(vec3(.107,.021,.009),vec3(.494,.267,.136),.14+.58*m.g+.22*fold);
  c=mix(c,vec3(.073,.123,.108),sat(st.y*.78));
  c=mix(c,vec3(.094,.011,.004),sat(.6*whisp+cap*.81+.16*crypt));
  c*=.54+.24*scar+.31*fold+.06*contract-.22*reach;
 #endif
 #ifdef SAC
  float dose=charge[int(part.y)],hit=heart[int(part.y)];
  float plate=.5+.5*cos(st.x*94.2+2.*m2.g+.6*sin(st.y*9.42));
  float bore=peak((st.y-.54)*3.28);
  c=mix(vec3(.115,.019,.008),vec3(.423,.106,.008),sat(.132+dose*.88));
  c=mix(c,vec3(.094,.014,.008),cap*.81);
  c*=.47+.23*plate+.26*m.g+.23*grain+.54*hit+.31*dose*bore;
  c+=vec3(.28,.063,.003)*bore*dose*(.37+.63*hit);
  c=mix(c,vec3(.051,.003,.002),sat(.63*cap+.47*crypt+.74*whisp));
  c*=.37+.41*scar+.36*pigment+.21*grain;
  c*=.46+.54*smoothstep(.113,.221,skin.z);
  c+=vec3(.021,.012,.004)*spot;
 #endif
 vec3 light=vec3(.116,.156,.169)+vec3(.91,.842,.71)*key*(.43+.57*lit)+vec3(.19,.31,.34)*top+vec3(.163,.133,.093)*white;
 float shade=1.-.21*peak((length(skin.xy)-.399)*7.);
 vec3 outLight=c*light*shade;
 vec3 hl=glint(P,n,v,.041);
 outLight+=hl*(.124+.203*edge+.52*wet)+reflection*(.022+.11*edge);
 #ifdef SAC
 outLight+=hl*.33+reflection*.068;
 #endif
 outLight+=.036*opal*edge;
 if(kindred>.5){
  float fog=exp(-.092*max(.0,P.z-5.4));
  float under=pow(sat(dot(n,normalize(vec3(.62,-.13,-1.)))),3.);
  outLight=mix(vec3(.008,.029,.033),outLight*(.56+.53*under)+under*vec3(.029,.069,.074),fog);
 }
 if(flatMode>.5)outLight=vec3(.4+.32*n.y);
 gl_FragColor=vec4(outLight,alpha);
}
`
const chambers=[[3.19,0,.119,.081],[2.548,1,.082,.073],[3.922,2,.082,.089]]
const points=(a)=>V(.382*sin(a)+.039*cos(2*a+.7),.453*cos(a)+.032*sin(3*a),.052*sin(2*a-.47)+.014*sin(3*a+.6))
export class Larva{
 constructor(scene,uni,kin=false){
  const body=this.body=group(scene);body.userData.inCube=true;body.visible=false
  this.u=U({phase:0,openFan:0,thrust:0,load:0,shiver:0,charge:V(),heart:V(),wind:0,grip:0,fill:0,contract:0,kindred:kin?1:0})
  const rnd=seed(3817),d={SOCKET:[],NERVE:[],COMB:[],RING:[],LEAF:[],RAY:[],LASH:[],TAIL:[],FEELER:[],RIDGE:[],SAC:[]}
  for(let side of [-1,1])for(let k=0;k<4;k++){
   d.LEAF.push([side,k,0,rnd()])
   for(let j=0;j<=8;j++)d.RAY.push([side,k,j/8,rnd()])
   for(let j=0;j<31;j++)d.NERVE.push([side,k,(j%8)/8,rnd()])
   for(let j=0;j<26;j++)d.LASH.push([side,k,(j+rnd()*.77)/26,rnd()])
  }
  for(let side of [-1,1]){
   for(let j=0;j<7;j++)d.TAIL.push([side,0,j/7,.12+.82*rnd()])
   for(let j=0;j<5;j++)d.FEELER.push([side,side*3.7+j,j/5,rnd()])
  }
  for(let j=0;j<227;j++)d.COMB.push([j*TAU/227,rnd(),rnd(),rnd()]);
  for(let j=0;j<12;j++)d.RIDGE.push([j*TAU/12,0,rnd()*7,rnd()])
  d.RING.push([0,0,0,0])
  d.SAC.push(...chambers)
  const add=(key,nx,ny,cord=false,translucent=false)=>{
   const mat=new T.ShaderMaterial({uniforms:{...uni,...this.u},defines:{[key]:1,...(cord?{CORD:1}:{})},side:T.DoubleSide,transparent:translucent,forceSinglePass:true,depthWrite:!translucent,vertexShader:surface,fragmentShader:flesh})
   const obj=mesh(body,patches(nx,ny,d[key]),mat);obj.frustumCulled=false
   if(translucent)obj.renderOrder=6
  }
  add('RING',184,76);add('LEAF',42,90,false,true);add('RIDGE',148,6,true)
  add('COMB',12,4,true);add('NERVE',20,4,true)
  add('RAY',31,6,true);add('LASH',9,3,true);add('FEELER',55,7,true);add('TAIL',55,6,true);add('SAC',64,36)
  this.orbits=[[-.87,.177,.141,.025,.13,.612],[.57,.104,.163,-.185,.26,.377],[1.293,.063,.156,-.19,.27,.451],[-1.67,.077,.16,.21,.35,.638],[1.725,.044,.135,-.26,.27,.116]].map(([a,r,z,yaw,roll,j])=>{
   d.SOCKET.push([a,r,z,j*5.04]);const p=points(a);p.z+=z
   return {m:new T.Matrix4().makeRotationFromEuler(new T.Euler(.06,yaw,roll)).scale(V(r,.97*r,.98*r)).setPosition(p),j}
  })
  add('SOCKET',72,20)
  this.eyes=eyeBatch(body,uni,5,72,kin?1:0)
 }
 // CPU counterparts of neck() and SAC for the tomograph. The same
 // instance parameters, pulse, filling and matrix are used on both sides.
 section(u,v,which=-1){
  const {phase,contract,shiver,heart,charge}=this.u
  let a=u*TAU,b=v*TAU
  if(which<0){
   const cover=.149+.033*sin(3*a+.37)+.02*cos(2*a)+.063*bell(a,3.15,.51)+.032*bell(a,5.43,.53)
   const crease=.006*cos(17*b+4*a+.62*sin(7*a))+.0045*sin(29*a+4*b)+.0021*sin(56*a+3*b)
   const r=cover*(1+.075*sin(3*a-phase.value*2)+.047*shiver.value+.073*contract.value)+crease
   return points(a).add(V(sin(a)*cos(b)*r,cos(a)*cos(b)*r,.86*r*sin(b))).applyMatrix4(this.body.matrixWorld)
  }
  const [q,,width,depth]=chambers[which],dose=charge.value.getComponent(which),grow=clamp(.08+.92*dose)
  b=(v-.5)*PI
  let r=width*(.512+.488*grow)*(1-.153*heart.value.getComponent(which))*(1+.032*cos(9*a+sin(b*4))*cos(b))
  r*=1+.13*sin(2*b+q*8)+.08*cos(3*a+3*b)*cos(b)
  return points(q).add(V(.008*sin(3*b)+r*cos(a)*cos(b),r*sin(b)*(1.17+.29*grow),.089+depth*dose+.78*r*sin(a)*cos(b))).applyMatrix4(this.body.matrixWorld)
 }
 update(phase,fan,thrust,load,pulse,fill,wind,grip,lids=1,cycle=null,transfers=null,returned=0){
  const u=this.u;this.body.visible=true
  u.phase.value=phase;u.openFan.value=fan;u.thrust.value=thrust;u.load.value=load
  u.shiver.value=.4*thrust+.6*pulse;u.wind.value=wind;u.grip.value=grip
  u.fill.value=fill;u.contract.value=pulse
  for(let i=0;i<3;i++){
   const dose=transfers?.[i]??1
   u.charge.value.setComponent(i,transfers ? .07+.93*dose*(1.-returned*(i===0?.61:.36)):fill)
   u.heart.value.setComponent(i,cycle?cycle[i]*dose:pulse)
  }
  this.orbits.forEach(({m,j},i)=>{
   const timer=phase*(.72+j*.3)+i*4.44
   const blink=bell(sin(timer*.54),0,.077)*(1-.42*grip)
   const open=clamp(lids*1.24-.12*i)*(1-.99*blink)
   this.eyes.put(i,m,open,j,smooth(.04,.61,open),.36+.26*sin(timer*.93)+.16*pulse)
  })
  this.eyes.done()
 }
}
