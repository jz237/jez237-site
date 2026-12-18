import {T,V,mesh,U,sin,cos,PI,TAU,seed,mix,clamp,smooth,bell,common,group} from './core.js'
import {rigShader,SEAM,BROW} from './rig.js'
// Batched parametric patches and tapered tubes. Two finite-difference material coordinates give
// smooth normals even at a concertina fold, without a per-frame CPU normal rebuild.
class Fabric{
 constructor(){this.p=[];this.da=[];this.db=[];this.uv=[];this.tags=[];this.idx=[]}
 patch(w,h,fn,tags){
  let start=this.p.length/3
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
   let a=i/w,b=j/h,e=.0004,p=fn(a,b)
   this.p.push(...p);this.da.push(...fn(a+e,b));this.db.push(...fn(a,b+e))
   this.uv.push(a,b);this.tags.push(...tags(a,b))
   if(j*i){let k=start+j*(w+1)+i;this.idx.push(k-w-2,k-w-1,k,k-w-2,k,k-1)}
  }
 }
 cord(path,rad,n=42,sides=7,kind=2,col=0,free=0){
  let base=this.p.length/3
  let old=V(0,0,1),sc=V(.45,.155,.13),isc=V(1/.45,1/.155,1/.13)
  for(let i=0;i<=n;i++){
   let f=i/n,p=V(...path(f)),r=typeof rad==='function'?rad(f):rad
   let dir=V(...path(f+.001)).sub(V(...path(f-.001))).multiply(sc).normalize()
   let u=V().crossVectors(dir,old).normalize();old.crossVectors(u,dir).normalize()
   for(let j=0;j<=sides;j++){
    let b=j/sides*TAU,offset=u.clone().multiplyScalar(cos(b)*r).addScaledVector(old,sin(b)*r).multiply(isc)
    const P=p.clone().add(offset),q=P.clone().addScaledVector(dir.clone().multiply(isc),.001)
    let v=P.clone().add(u.clone().multiplyScalar(-sin(b)*.001).addScaledVector(old,cos(b)*.001).multiply(isc))
    this.p.push(...P);this.da.push(...q);this.db.push(...v)
    this.tags.push(kind,typeof free==='function'?free(f):free,col);this.uv.push(f,j/sides)
    if(i*j){let k=base+i*(sides+1)+j;this.idx.push(k-sides-2,k-sides-1,k,k-sides-2,k,k-1)}
   }
  }
 }
 finish(parent,uniforms,blend,order){
  let geo=new T.BufferGeometry()
  for(let [key,arr,n] of [['position',this.p,3],['pa',this.da,3],['pb',this.db,3],['tags',this.tags,3],['uv',this.uv,2]])geo.setAttribute(key,new T.Float32BufferAttribute(arr,n))
  geo.setIndex(this.idx)
  let mat=new T.ShaderMaterial({uniforms,transparent:blend,forceSinglePass:true,depthWrite:true,side:T.DoubleSide,vertexShader:`
   ${common}
   ${rigShader}
   attribute vec3 pa,pb,tags;
   uniform vec4 shadeBodies[21];
   varying vec3 extinction;
   vec3 attenuation(vec3 p){
     vec3 ray=normalize(lamp-p);
     vec3 result=vec3(0.);
     for(int i=0;i<21;i++){
       vec4 lump=shadeBodies[i];
       vec3 d=lump.xyz-p;
       float z=dot(d,ray),d2=dot(d,d);
       float projected=max(0.,d2-z*z);
       float radius=lump.w+.102*max(.0,z);
       float fill=sat(1.-projected/(radius*radius));
       float segment=smoothstep(.016,.187,z)*fill*fill;
       float contact=sat(1.-d2/(lump.w*lump.w*2.8));
       if(i<18){
         result.x+=segment;result.y+=contact*contact;
       }else{
         result.z+=contact*contact;result.x+=segment*1.24;
       }
     }
     return vec3(exp(-.508*result.x),exp(-.36*result.y),sat(result.z));
   }
   varying vec3 P,N,F,Tg,stat;
   varying vec2 st;
   void main(){
    float f=tags.y;
    P=bindPoint(position,f);vec3 X=bindPoint(pa,f)-P,Y=bindPoint(pb,f)-P;
    extinction=tags.x<1.5?attenuation(P):vec3(1.,1.,0.);
    N=normalize(cross(X,Y));F=position;Tg=tags;st=uv;
    stat=vec3(frame(position.x,0).w,frame(position.x,1).w,frame(position.x,2).w);
    gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
   }`,fragmentShader:`
   ${common}
   varying vec3 P,N,F,Tg,stat;
   varying vec2 st;
   uniform float reveal,seamPulse,flow,unzip,opacityBody,signet;
   varying vec3 extinction;
   uniform vec3 touchPoint; uniform sampler2D lesson;
   uniform float touchGlow,spectral,markCount,mottle,alternate,communication;
   uniform vec4 scar[6],peel;
   void main(){
    vec3 v=normalize(cameraPosition-P),n=normalize(N);if(dot(n,v)<0.)n=-n;
    vec3 toLamp=lamp-P;vec3 l=normalize(toLamp);
    float a=F.x,b=F.y,f=Tg.y,k=Tg.x;
    if(peel.w<1.&&dot(P,peel.xyz)>peel.w&&((k<1.5||k>3.5)||(k<2.5&&peel.w<-.17)))discard;
    vec2 tissue=vec2(a/6.2831853,b/tau)+vec2(.54,.38);
    if(k>.5&&k<1.5)tissue=st*vec2(.71,.8)+Tg.z*.15;
    vec3 bio=texture2D(mapBio,tissue).rgb;
    vec3 micro=texture2D(mapBio,tissue*5.0).rgb;
    vec3 fine=texture2D(mapBio,tissue*21.).rgb;
    float fiber=bio.g*.44+micro.g*.25+fine.g*.16;
    vec3 detail=vec3(micro.g-.18,bio.b-.066,fine.g-.22);
    n=normalize(n+.14*detail+.073*vec3(fiber,bio.g,micro.b));
    float facing=sat(dot(n,v)),edge=1.-facing,light=sat(dot(l,n)*.63+.39),back=sat(-dot(l,n));
    float power=lit/(.51+dot(toLamp,toLamp)*.53);
    float filterLight=mix(.38,1.,extinction.x);
    power*=filterLight;
    vec3 sky=vec3(.47,.64,.71)*(.17+white*.34)*(.51+.44*n.y);
    vec3 fill=sky+vec3(.86,.79,.67)*.10+vec3(.84,.91,.97)*power*(light*.76+.127);
    vec3 gl=glint(P,n,v,.08),R=reflect(-v,n);
    vec3 ref=textureCube(env,vec3(-R.x,R.yz)).rgb;
    vec3 opal=.5+.5*cos(vec3(.35,2.5,4.7)+facing*12.+fiber*3.2+sin(a*6.+b*4.));
    float seam=peak((a-.43)*2.6)*peak((b-1.44)*2.3);
    float front=peak((length(touchPoint-P))*8.)*touchGlow;
    float twitch=stat.x*.61+seamPulse*seam+front;
    vec3 albedo=vec3(.58,.46,.33);
    float alpha=1.,cavity=1.;
    float dendrite=noise(tissue*vec2(87.,39.)+bio.rg*.53);
    float lumen=noise(tissue*vec2(34.,27.)+micro.gb*.31);
    float traveling=pow(sat(.5+.5*cos(7.*a+1.67*b-flow)),12.);
    if(k<.5){
     // Irregular compressed fascia, suture edge, sparse staining and glistening follicular depressions.
     float groove=pow(sat(.5+.5*cos(b*23.+3.*sin(3.*a+b)+sin(5.*a-b))),6.);
     float fleck=bio.b*.85+micro.b*.54+fine.b*.29;
     float offset=.5+.5*sin(6.*a+4.*b+fiber*3.);
     albedo=mix(vec3(.14,.088,.064),vec3(.62,.508,.39),.56+.22*offset+.13*groove+.24*fiber);
     albedo=mix(albedo,vec3(.39,.073,.032),sat(bio.r*.85+micro.r*.32+seam*.32+fleck*.52+stat.y*.19));
     albedo=mix(albedo,vec3(.114,.042,.031),sat((fleck-.28)*1.6));
     albedo=mix(albedo,vec3(.86,.735,.60),sat(twitch*.48));
     // A real ink trace leaves a permanent auburn line of pigment in the material coordinates.
     vec2 glyph=vec2(.5+atan(sin(a-.38),cos(a-.38))*.25,.5+(b-1.44)*.29);
     float learned=texture2D(lesson,glyph).r;
     albedo=mix(albedo,vec3(.138,.024,.015),learned*.91);
     float exchange=pow(sat(cos(a*9.+b*2.-flow*.78)),7.);
     albedo=mix(albedo,vec3(.238,.068,.041),sat(unzip*(.15+bio.r*.39+fleck*.166)));
     albedo+=opal*edge*.45*edge+vec3(.23,.073,.015)*traveling*(.19+heat);
     cavity=.72+.21*cos(b-.81)+.08*sin(a*9.+b)+.095*fiber;
     float thread=pow(sat(.5+.5*sin(b*122.+14.*lumen+2.1*micro.g+.76*dendrite)),4.);
     float foldShadow=.49+.51*smoothstep(.0,.29,abs(sin(b*3.0+.55*sin(a*5.))));
     float colorBreak=sat(.39*lumen+.32*groove+.2*micro.b+.29*dendrite);
     albedo*=.728+.323*colorBreak+.11*thread;
     albedo=mix(albedo,vec3(.25,.048,.023)*(.56+.48*fiber),unzip*sat(.08+.19*dendrite+.32*bio.r+.27*thread));
     cavity*=.67+.296*foldShadow+.096*colorBreak;
     alpha=clamp(.71+.20*edge+.09*groove+fleck*.24-.21*stat.y,.34,.96);
    }else if(k<1.5){
     float rib=pow(.5+.5*cos(st.x*157.+st.y*3.+Tg.z+1.8*sin(st.x*19.)),8.);
     float film=sin(st.x*42.+3.*st.y+Tg.z*.9)*.5+.5;
     float edgeRib=smoothstep(.952,1.,st.y);
     albedo=mix(vec3(.31,.37,.36),vec3(.865,.724,.533),.18+.51*film+.24*edgeRib+.26*bio.g);
     float prism=pow(.5+.5*cos(st.x*93.+sin(23.*st.y)+Tg.z),5.);
     albedo+=opal*(.041+.64*edge*edge+.23*traveling+.29*prism*edge);
     albedo*=.72+.36*film+.11*prism;
     albedo+=vec3(.12,.14,.114)*edgeRib;
     albedo=mix(albedo,vec3(.235,.023,.012),sat(.83*bio.r+.38*micro.r+.26*bio.b));
     alpha=clamp(.56-.30*f+.22*edge+.15*rib+.24*edgeRib+.17*bio.r-.14*stat.y,.17,.89);
    }else if(k<2.5){
     albedo=mix(vec3(.57,.434,.27),vec3(.94,.87,.65),Tg.z)+vec3(.15*fiber);
     cavity=.68+.28*st.y;
    }else if(k<3.5){
     albedo=mix(vec3(.053,.012,.016),vec3(.38,.089,.028),Tg.z);
     albedo+=vec3(.37,.087,.009)*pow(sat(cos(st.x*47.-flow*2.)),8.);
     albedo*=1.-.49*pow(sat(cos(st.x*152.-flow*4.)),11.);
    }else if(k<4.5){
     albedo=mix(vec3(.24,.119,.053),vec3(.57,.589,.442),st.x)+opal*.174;
     albedo+=vec3(.56,.29,.08)*signet*pow(sat(cos(st.x*22.-flow)),8.);
    }else{
     albedo=vec3(.77,.48,.225)+opal*.22;
     alpha=.42+.32*edge;
    }
    float ao=1.-.26*pow(sat(-cos(b)),2.);
    float trough=sat(.5+.5*sin(a*11.+b*4.+.6*bio.g));
    if(k<1.5)cavity*=ao*(.83+.17*trough);
    float thin=sat(1.-alpha+.39*edge);
    vec3 cThrough=mix(vec3(.345,.149,.047),vec3(.61,.446,.259),thin);
    // Scattered red light travels farther under the nacre than green.
    float packedFold=1.-extinction.y;
    fill*=1.-vec3(.35,.57,.63)*packedFold;
    fill+=vec3(.119,.042,.018)*(1.-filterLight)*(.41+.59*back);
    fill+=vec3(.265,.072,.006)*extinction.z*(.53+.47*stat.x);
    gl*=.4+.6*extinction.x;
    vec3 color=albedo*fill*cavity+cThrough*back*power*(1.-.61*alpha);
    color+=vec3(.36,.19,.095)*thin*thin*power*sat(dot(l,-v))*.54;
    color+=gl*(.166+.29*edge+.11*fiber+.19*micro.b+.058*dendrite)+ref*(.03+.25*pow(edge,3.));
    color+=vec3(1.,.34,.038)*seamPulse*seam*.56;
    if(k>3.5&&k<4.5)color*=.71+.17*lumen;
    if(k<1.5){
     // Patchy hemorrhage gives way to an irregular, contracted pale stitch.
     // Arc and winding remain attached through roll, pressure and yaw.
     for(int i=0;i<6;i++){
      if(float(i)>=markCount)break;
      vec4 q=scar[i];vec2 path=vec2(a,b)-q.xy;
      path=atan(sin(path),cos(path))*vec2(7.7,2.18);
      float cut=path.y+.068*sin(path.x*8.+.24)+.041*sin(path.x*19.+2.)+.13*(micro.g-.24);
      float dist=length(path*(vec2(1.,1.42)+.22*dendrite))+.18*fine.b+.081*micro.b;
      float bleed=1.-smoothstep(.12,.94,dist);
      float fib=peak(cut*(18.+5.*lumen))*peak(path.x*2.18);
      float seam2=peak((abs(cut)-.125)*21.)*peak(path.x*1.91)*pow(.5+.5*cos(48.*path.x),5.);
      color=mix(color,vec3(.094,.012,.041)*(.41+.91*micro.g+.57*stat.x),sat(2.01*q.z*bleed));
      color+=q.z*vec3(.14,.016,.0)*fib;
      color=mix(color,vec3(.74,.58,.36)*(.61+.58*light+fine.r),sat(1.51*q.w*(fib+seam2*.74)));
      alpha+=.092*bleed*q.z;
     }
     // Fixed bands of chromatophores, irregular from specimen to specimen.
     float freckles=sin(23.*a+6.*b+5.*mottle+2.3*micro.g);
     float bed=smoothstep(.68,.91,freckles)*smoothstep(.37,.73,fine.g+.19*micro.b);
     color*=vec3(1.+.118*mottle,.99,1.065-.154*mottle);
     color*=1.-bed*vec3(.14,.24,.31);
     color+=vec3(.14,.047,.014)*peak((a-3.6+communication*.81)*12.)*communication;
     color+=vec3(.03,.21,.134)*pow(.5+.5*sin(14.*a+flow*2.1),12.)*alternate;
     if(spectral>1.5){
      float strand=sat(1.42*bio.r+.91*micro.r+.39*twitch+.75*fine.b);
      color+=vec3(.024,.93,.68)*strand+vec3(.31,.031,.58)*fiber;
      alpha*=.78;
     }
    }else if(spectral>1.5&&k>2.5){color+=vec3(.041,.53,.31)*(.61+.37*cos(a*32.-flow));}
    if(peel.w<1.&&k<1.5)color+=vec3(.73,.39,.17)*peak((peel.w-dot(P,peel.xyz))*246.);
    if(flatMode>.5){color=vec3(.17+.33*light+.08*n.y);alpha=1.;}
    if(opacityBody<.999&&hash(floor(gl_FragCoord.xy))>opacityBody)discard;
    gl_FragColor=vec4(color,alpha);
   }`})
  let obj=mesh(parent,geo,mat);obj.frustumCulled=false;obj.renderOrder=order;return obj
 }
}
export function foldRadius(a,b){
 return 1.+.028*cos(11*a+4*b)+.013*sin(23*b+3*sin(3*a+b)+sin(5*a-b))+.011*cos(17*a-5*b)+.005*sin(51*a+5*b)
}
export function flesh(parent,uniforms){
 const core=new Fabric(),mantle=new Fabric(),lace=new Fabric(),hard=new Fabric(),fringe=new Fabric(),rnd=seed(7341),vessels=[]
 core.patch(288,144,(u,v)=>{let a=u*TAU,b=v*TAU;return [a,b,foldRadius(a,b)]},()=>[0,0,0])
 for(let j=0;j<5;j++){
  // Overlapping scallop sails: their embedded root is nearly fixed while the distal edge trails the motion.
  const phi=j*TAU/5-.28
  let len=[.53,1.16,.84,1.34,.87][j]
  function sail(x,y){
   let w=Math.max(0,sin(PI*x))**.63
   let a=phi+1.55*x+.58*y+.041*sin(10*x)*y
   let b=(j===0?-.92:j===4?-.85:.16)+.57*sin(1.85*j)+.41*sin(PI*x-1.)+.36*y+.116*cos(27*x+j+sin(6*x))*y+.046*sin(78*x+2*y)*y
   let r=.84+y*(.41+w*len+.08*sin(9*x+j)+.018*cos(x*91))
   return [a,b,r]
  }
  mantle.patch(136,36,sail,(x,y)=>[1,y*y,j])
  hard.cord(f=>sail(f,1),f=>.0026+.0018*sin(f*PI),96,6,2,.46,1)
  for(let k=1;k<26;k++){
   let w=(k+rnd()*.38)/26,L=.54+rnd()*.46
   let path=f=>sail(w+.024*sin(PI*f),f*L)
   hard.cord(path,f=>(.0011+.0022*(k%5===0))*(1.-.76*f),15,5,k%5?2:3,rnd(),f=>f*f*L*L)
  }
 }
 for(let j=0;j<9;j++){
  let b=j*TAU/9
  const path=f=>[f*TAU,b+.19*sin(f*TAU*3+j)+.064*cos(f*TAU*9),.66+.13*sin(f*TAU*5+j)]
  hard.cord(path,.008+j%3*.002,185,8,2,rnd())
 }
 // Tiny internal arches and translucent periosteum.
 for(let k=0;k<67;k++){
  let a=k*TAU/67,d=.11*sin(5*a)
  hard.cord(f=>[a+.077*sin(PI*f)+d*f,.18+f*4.95+.1*sin(a*8),.733+.063*cos(f*5+a*4)],f=>.002+.004*sin(PI*f)**2,28,6,2,rnd())
 }
 for(let j=0;j<7;j++){
  let seedAngle=TAU*j/7+.2
  let path=f=>[f*TAU,seedAngle+.27*sin(4*f*TAU+j)+.09*sin(f*TAU*9+j),.968+.059*sin(7*f*TAU+j)+.02*cos(f*TAU*17)]
  vessels.push(path)
  hard.cord(path,.0052,188,7,3,rnd());lace.cord(path,.0087,188,8,5,.7)
  for(let k=0;k<24;k++){
   let a=(k+rnd())/24,side=rnd()<.5?-1:1
   let delta=.36+rnd()*.44,dir=(rnd()-.45)*.10
   let branch=f=>{let p=path(a+dir*f);return [p[0]+.028*sin(f*7.+k)*f,p[1]+f*delta*side,1.006+.023*cos(7*f+k)]}
   hard.cord(branch,f=>.0024*(1.-.83*f),17,5,3,rnd())
   if(k%2===0)hard.cord(f=>{let p=branch(.46+.54*f);p[0]+=.1*f;p[1]+=.14*sin(f*2.);return p},f=>.0014*(1.-.76*f),9,4,3,rnd())
  }
 }
 // The comb; no billboard strands. The optical cilia have independent tapered tips.
 for(let k=0;k<390;k++){
  let a=1.03+3.94*(k+.24*rnd())/390,b=PI+.168*(rnd()-.5)-.24*sin(4*a),l=.21+rnd()*.32+.37*(.5+.5*sin(4*a+.81))
  if(k%19===0)l*=1.36
  let path=t=>[a+.256*t*t+.052*t*sin(6*a+t*5),b+.20*sin(t*3+a*4)*t+.24*t,(.915+l*t)]
  fringe.cord(path,t=>(.00017+.00135*(1.-t))*(k%8===0?1.6:1),14,4,4,rnd(),f=>f*f)
 }
 hard.finish(parent,uniforms,false,2);fringe.finish(parent,uniforms,false,3)
 core.finish(parent,uniforms,true,4);mantle.finish(parent,uniforms,true,5);lace.finish(parent,uniforms,true,6)
 return vessels
}
