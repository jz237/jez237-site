// A cydippid comb jelly in the water above the channel. Its eight
// meridional canals, bilateral sheaths and central pharynx are visible
// through the outer surface. Colour travels with the comb strokes.
import * as T from 'three';
import {v,TAU,PI,rng,unit,put,blendAlpha,mix,smooth} from './base.js';
import {common,lens} from './light.js';
import {patches} from './patches.js';
const {sin,cos,pow,abs}=Math;
function hull(a,h,size=1){
 const theta=(h-.5)*PI;
 const neck=1.-.073*sin(theta)+.042*smooth(.819,.99,h);
 const r=.0296*neck*size*cos(theta)*(1.-.046*cos(2*a)-.012*cos(8*a)+.004*sin(5*a+6*h));
 return v(r*cos(a),.0328*sin(theta)-.0013*smooth(.882,1.,h),r*sin(a)*.959);
}
function trail(s,t){
 return v(s*(.0249+.0132*sin(5.26*t)+.0321*t),-.0088-.166*t+.007*sin(4.721*t),.00317*s+.0111*sin(5.46*t+s)*t);
}
function anatomy(){
 const {sheet,stem,build}=patches(),r=rng(964961);
 sheet(96,54,(u,h)=>[hull(u*TAU,h),[u,h,0,0]],true);
 for(let i=0;i<8;i++){
   const a=TAU*(i+.5)/8,seed=r(.12,.89);
   const start=.152+.059*cos(2*a),end=.895+.032*sin(2*a);
   stem(5,39,t=>[hull(a,mix(.05,.922,t),.968),.000256*(.76+.16*cos(t*8))],
      (t,u)=>[[u,t,1,i]]);
   // Each paired row of plates has a slightly different length.
   // Fine paired borders of each meridional canal below the plates.
   for(const side of [-1,1])stem(4,43,t=>{
     const h=mix(start-.024,end+.018,t);
     return [hull(a+side*.069,h,.986),.000117*(.91+.09*sin(18*t))];
   },(t,u)=>[[u,t,1,i+.29]]);
   const count=79+Math.floor(7*sin(2*a));
   for(let j=0;j<count;j++){
      const t=(j+.5)/count,h=mix(start,end,t);
      const span=(.044+.043*pow(sin(t*PI),.64))*(1.05+.118*cos(11*t));
      sheet(5,2,(u,k)=>{
         const bend=sin(PI*u);
         const q=hull(a+.019*sin(7*h+i*.81)+(2*u-1)*span,h+.0049*(k-.5)+.00316*bend+.00043*sin(4.64*i+j+.74*u),1.001+.017*k);
         return [q,[u,t,2,i],[cos(a),0,sin(a),seed+k*.012]];
      });
   }
 }
 // Mouth, pharynx, stomach and short canals to the two sheaths.
 // The pharynx flattens into a folded ribbon. Its two walls close
 // together towards the aboral end, under the small balance organ.
 for(const side of [-1,1]){
   sheet(17,37,(u,t)=>{
     const f=2*u-1,k=sin(PI*t);
     const width=.0028+.0049*k-.0016*t;
     const fold=(.00033+.0016*k)*sin(PI*u)*(.93+.22*cos(u*19.+t*5.));
     return [v(f*width+.0007*sin(9*t),-.0324+.0374*t,side*fold+.00048*cos(11*t)),[u,t,3,side]];
   });
   stem(6,29,t=>[v(side*(.0028+.0049*sin(PI*t)-.0016*t)+.0007*sin(9*t),-.0324+.0374*t,.00048*cos(11*t)),.000167],(t,u)=>[[u,t,3,side]]);
 }
 stem(11,24,t=>[v(.00047*sin(t*5),.0041+.0263*t,.0004*cos(t*9)),.0004+.00056*(1.-t)],(t,u)=>[[u,t,1,1]]);
 stem(16,11,t=>[v(0,.0282+t*.003,0),.00147*sin(PI*t)],(t,u)=>[[u,t,3,0]]);
 for(let i=0;i<8;i++){
   const a=TAU*(i+.5)/8;
   stem(4,13,t=>[v(0,.0292,0).lerp(hull(a,.848,.943),t).add(v(0,.00194*sin(t*PI),0)),.000081],(t,u)=>[[u,t,1,i]]);
 }
 for(const s of [-1,1]){
    for(let j=0;j<4;j++){
       const a=PI*((j-1.5)/4+(s<0?1:0));
       const end=hull(a,.497,.931);
       const start=v(.00293*s,-.0033,0);
       stem(5,15,u=>{
         const q=start.clone().lerp(end,u);
         q.y+=.00131*sin(u*8+a)+.0037*sin(u*PI);
         q.z-=.0015*sin(u*5.937+j)*sin(u*PI);
         return [q,.000383*(1.-.56*u)];
       },(t,u)=>[[u,t,1,j]]);
    }
    stem(12,18,t=>[v(s*(.004+.0187*t),.0022-.011*t+.0054*sin(PI*t),.00094*sin(t*6.+s)),
       .00051+.00162*sin(PI*t)],(t,u)=>[[u,t,4,s]]);
    const base=v(s*.0122,-.00321,0),start=trail(s,0);
    stem(6,11,t=>[base.clone().lerp(start,t),.00049-.00024*t],(t,u)=>[[u,0,5,s]]);
    // Two tiny swimmers caught at different points on each fishing line.
    for(const f of [.31,.633]){
      const prey=trail(s,f);
      stem(7,8,t=>[prey.clone().add(v(.00192*(t-.5),.00072*t,0)),.00053*sin(PI*t)],(t,u)=>[[u,f,7,s],[0,0,0,0]]);
    }
    stem(5,93,t=>[trail(s,t),.000196*(1.-.71*t)],(t,u)=>[[u,t,5,s]]);
    for(let j=0;j<61;j++){
       const root=(j+1)/63,anchor=trail(s,root),k=r(.012,.029)*(.976-.553*root);
       const angle=r(-1.67,1.67);
       const side=v(s*cos(angle),-.94,sin(angle)).multiplyScalar(k);
       stem(4,10,t=>{
          const p=anchor.clone().addScaledVector(side,t);
          p.y+=k*.25*sin(t*PI);p.x+=.00171*t*sin(j+8*t);p.z+=.00276*t*sin(4.14*t+j);
          return [p,.000095*(1.-.65*t)+.000067*smooth(.86,.998,t)];
       },(t,u)=>[[u,root,6,s],[0,0,0,t]]);
    }
 }
 return build();
}
const V=common+lens+/*glsl*/`
attribute vec4 mark,pivot;
uniform float lag;
uniform vec2 eyeSize;
varying vec4 A;
varying vec3 P,N;
varying float wave;
vec3 strand(float h,float f){
 return vec3(h*(.0249+.0132*sin(5.26*f)+.0321*f),-.0088-.166*f+.007*sin(4.721*f),.00317*h+.0111*sin(5.46*f+h)*f);
}
void main(){
 A=mark;
 vec3 p=position,n=normal;
 float t=time+lag;
 wave=0.;
 if(mark.z>4.5){
   // A strand can project to less than a pixel. Keep its silhouette
   // covered and reduce opacity in proportion to the added width.
   float pixel=length(cameraPosition-modelMatrix[3].xyz)*2./max(1.,eyeSize.y*projectionMatrix[1][1]);
   float radius=mark.z>6.5?.00053:mark.z>5.5?.000095*(1.-.65*pivot.w):.000196*(1.-.71*mark.y);
   float widen=clamp(.66*pixel-radius,0.,.00056);
   p-=n*widen;
   wave=radius/(radius+widen);
   float f=mark.y;
   float hand=mark.w,catchPhase=0.;
   // Transport a capture along the same curved, contracting filament.
   if(mark.z>6.5){
     catchPhase=mod(.321*t+hand*1.2-1.54*f+.43,6.283185);
     float dest=f*(1.-smoothstep(1.25,2.09,catchPhase));
     p+=strand(hand,dest)-strand(hand,f);
     p+=smoothstep(2.09,2.36,catchPhase)*(vec3(0.,-.031,0.)-strand(hand,0.));
     f=dest;
   }
   float now=t*.711-5.81*f;
   // The distal ends experience the current seconds after the roots.
   p.x+=f*(.036*sin(now*.661+hand*.61)+.013*sin(1.35*now-3.6*f));
   p.z+=f*(.027*cos(now*.752+hand*1.538)+.013*sin(.94*now+6.95*f));
   p.y+=f*f*(.014*sin(now*.513+hand+1.3)+.007);
   float retract=smoothstep(.72,.995,sin(.321*t+hand*1.2-1.54*f));
   p.y+=.046*f*retract;
   p.x-=hand*.017*f*retract;
   if(mark.z>6.5){

     float glide=1.-smoothstep(.03,1.19,catchPhase);
     p+=glide*vec3(.031*hand+.002*sin(13.*t),-.011+.003*cos(9.*t),.008*sin(t*3.71));
     wave*=smoothstep(.0,.31,catchPhase)*(1.-smoothstep(2.31,2.44,catchPhase));
   }
   p.x+=pivot.w*.00327*sin(1.831*now+f*17.+hand);
   p.z+=pivot.w*pivot.w*.00431*cos(now*.83+hand+3.*f);
 }else if(mark.z>1.5&&mark.z<2.5){
   float phase=42.41*mark.y-.517*mark.w-.54*sin(t+mark.y*2.7);
   wave=phase-t*14.29+.594*sin(t*1.117+mark.w);
   p+=pivot.xyz*.00022*sin(wave);
   p.y+=.000244*cos(wave)*sin(mark.x*3.14159);
   n.y+=.238*cos(wave);
 }
 // Small asymmetric lobes and shear move the whole mesoglea with
 // the canal walls. No radial contraction of a jellyfish bell.
 p.x+=.00136*sin(63.*p.y+.73*t)+.00078*sin(81.*p.z+.48*t);
 p.z+=.00086*sin(91.*p.y+.74*t);
 float k=1.+.0061*sin(1.31*t+63.*p.y)+.0057*sin(1.684*t-97.*p.y);
 p.xz*=k;
 P=(modelMatrix*vec4(p,1.)).xyz;
 N=mat3(modelMatrix)*n;
 gl_Position=projectWet(P);
}`;
const F=common+/*glsl*/`
uniform sampler2D backgroundReef;
uniform float refractGain;
uniform mat4 invP;
varying vec4 A;
varying vec3 P,N;
varying float wave;
void main(){
 vec3 V=normalize(cameraPosition-P);
 vec3 n=normalize(N);
 float side=dot(n,V);
 n*=sign(side);
 float edge=sat(1.-abs(side));
 vec3 c;float opacity;
 float dist=distance(P,cameraPosition);
 vec3 grit=noise3((P.xz+vec2(.35,-.61)*P.y)*21.3+vec2(A.x*.23,A.y*.171));
 vec3 seed=noise3(A.xy*vec2(1.813,1.64));
 if(A.z<.5){
   float rim=pow(edge,3.63);
   float scallop=cos(50.26548*A.x);
   float beam=coneLight(P);
   float key=.29+.71*day+.55*beam;
   vec3 halfLight=normalize(sun+V);
   float winding=.002*sin(A.y*18.+time*.58);
   float stripe=peak((fract((A.x+winding)*8.)-.5)*9.);
   float satin=.72+.22*scallop+.16*grit.x;
   float narrow=pow(sat(dot(n,halfLight)),97.);
   float arch=peak((dot(n,normalize(V+vec3(.61,.51,-.27)))-.77)*32.);
   float scatter=smoothstep(.689,.924,grit.z)*(.039+.177*edge);
   c=vec3(.081,.174,.216)*(.61+.36*seed.y)+rim*vec3(.198,.443,.52)*satin;
   c+=key*vec3(.62,.85,.99)*(narrow+.21*arch*rim+.041*stripe);
   vec2 samplePoint=vec2(A.x*242.,A.y*134.);
   samplePoint+=.21*sin(samplePoint.yx*1.64)+.34*seed.xy;
   vec2 local=fract(samplePoint)-.5;
   float speck=peak(5.8*length(local))*smoothstep(.77,.97,hash(floor(samplePoint)));
   c+=key*vec3(.39,.48,.46)*speck;
   opacity=.034+.061*edge+.187*rim*satin+.019*stripe+scatter+.132*narrow*key+.34*speck;
   // The refractive index of living jelly is close to that of water.
   // A short chord bends the scene by just a few pixels at this scale.
   if(refractGain>0.&&gl_FrontFacing){
     vec2 size=vec2(textureSize(backgroundReef,0));
     vec2 uv=gl_FragCoord.xy/size;
     vec2 slope=(viewMatrix*vec4(n,0.)).xy;
     float chord=.058*abs(side);
     vec2 projection=vec2(size.y/size.x,1.)/max(.001,invP[1][1]);
     vec2 offset=-slope*.012*projection*chord/max(.025,dist)*(.91+.28*stripe+.07*scallop);
     vec4 field=texture2D(backgroundReef,clamp(uv+offset,1./size,1.-1./size));
     float back=smoothstep(.0,.003,field.a-dist);
     float mixIn=(1.-opacity)*back*refractGain*(.63+.17*edge);
     vec3 through=field.rgb*exp(-chord*vec3(1.7,.86,.59));
     c=(c*opacity+through*mixIn)/max(.001,opacity+mixIn);
     opacity+=mixIn;
   }
 }else if(A.z<1.5){
   float pearl=.5+.5*sin(51.*A.y-1.74*time+A.w);
   float bolus=fract(.137*time+.049*A.w);
   pearl+=.48*exp(-sq((A.y-bolus)*19.))*sin(3.14159*bolus);
   c=vec3(.286,.47,.522)*(.49+.21*pearl+.12*grit.g);
   opacity=.086+.103*edge+.06*pearl;
 }else if(A.z<2.5){
   // Adjacent plates move in sequence. Their facing angle selects
   // a band of the incident spectrum, fading to pearl off axis.
   float beat=.5+.5*sin(wave);
   float tilt=dot(n,sun)*.39+.73*abs(side);
   float hue=.83*tilt+.238*sin(wave-.38)+.127*A.x+.29*A.y+.039*grit.y;
   vec3 spectrum=.507+.493*cos(6.283185*(hue+vec3(.12,.418,.74)));
   float spot=smoothstep(.11,.93,.5+.5*cos(A.w*1.27-A.y*6.7+1.34*tilt));
   float light=.27+.71*day+.654*coneLight(P);
   float level=pow(beat,2.01)*(.36+1.34*spot);
   float ghost=pow(max(0.,cos(wave-.74+tilt)),6.);
   spectrum=mix(spectrum,spectrum.gbr,.22*ghost);
   level+=.091*ghost;
   float fibres=.87+.09*sin(97.*A.x+sin(11.*A.x))+.04*cos(142.*A.x-2.*wave);
   float stroke=pow(sat(sin(A.x*3.14159265)),.56);
   c=vec3(.133,.206,.254)*(.49+.41*beat)+light*level*(1.66*spectrum*spectrum+vec3(.214,.247,.281));
   opacity=stroke*(.139+.63*beat)*fibres*(.81+.23*grit.z);
 }else if(A.z<4.5){
   float fold=.5+.5*cos(26.*A.x+4.*A.y+sin(6.*A.y+time*.76)+.54*sin(time*1.43-17.*A.y));
   c=mix(vec3(.189,.093,.066),vec3(.729,.602,.476),.17+.47*edge+.13*grit.y);
   opacity=(A.z<3.5?.038:.076)+.089*edge+.044*fold+.028*grit.z;
 }else{
   if(A.z>6.5){
     c=vec3(.941,.577,.241)*(.61+.67*edge+.149*grit.r);
     opacity=wave*.88;
   }else{
   c=mix(vec3(.39,.342,.258),vec3(.474,.626,.679),.23+.58*A.y);
   opacity=(A.z>5.5?.294:.52)*(1.-.33*A.y)*sqrt(wave);
   }
 }
 float visibility=1.-smoothstep(.544,2.78,dist);
 gl_FragColor=vec4(c*mix(.97,1.,day),sat(opacity*visibility));
}`;
export function gooseberries(w){
 const geo=anatomy(),group=new T.Group(),list=[];
 group.name='Drifting comb jellies';w.mist.add(group);
 for(let i=0;i<3;i++){
   const lag=1.87*i;
   const material=new T.ShaderMaterial(blendAlpha({uniforms:{...w.U,lag:unit(lag),backgroundReef:unit(null),refractGain:unit(0)},side:T.DoubleSide,vertexShader:V,fragmentShader:F}));
   const shell=put(group,geo,material,'Sea gooseberry');shell.renderOrder=5;
   if(i===0)shell.onBeforeRender=(renderer,scene,cam,geometry,pass)=>{
     if(material!==pass)return;
     const gain=1.-smooth(.24,.44,cam.position.distanceTo(shell.position));
     const behind=gain>0?w.through(cam):null;
     material.uniforms.backgroundReef.value=behind;
     material.uniforms.refractGain.value=behind?gain:0;
   };
   shell.scale.setScalar([1,.816,1.19][i]);list.push(shell);
 }
 function track(e,i,p){
   const t=e-1349.25+17.991*i;
   return p.set(-.52+.17*sin(.137*t)+.024*sin(.38*t)+[0,-.212,.281][i],
     .77+.27*sin(.089*t)+.014*cos(.618*t)+[0,-.188,.08][i],
     3.67+.171*cos(.125*t)-i*.179);
 }
 function update(e){
   for(let [i,j] of list.entries()){
     const t=e-1349.25+17.991*i;
     track(e,i,j.position);
     j.rotation.set(.173*cos(.418*t),(.088*t+.814*i+.15*sin(.35*t)),-.43+.325*sin(.246*t+.72*i),'ZXY');
   }
 }
 function detail(cam,mirror){
   group.visible=!mirror&&(w.U.day.value<.39||Math.abs(w.U.film.value-459.26)<.0001)&&cam.position.distanceToSquared(list[0].position)<10.5;
 }
 function view(e,s){
   const aim=track(e,0,v()).add(v(.008-.011*s,-.052+.049*s,.002));
   const eye=aim.clone().add(v(-.126+.236*s,.027-.046*s,.344-.19*s));
   return [eye,aim,mix(37,31,s),.019,1.01];
 }
 return {group,list,view,update,detail};
}
