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
 const neck=1.-.149*sin(theta)+.216*smooth(.819,.99,h);
 const r=.0257*neck*size*cos(theta)*(1.-.025*cos(2*a)+.013*sin(8*a));
 return v(r*cos(a),.0333*sin(theta),r*sin(a)*.915);
}
function trail(s,t){
 return v(s*(.0218+.0132*sin(5.26*t)+.0351*t),-.0088-.129*t+.007*sin(4.721*t),.00317*s+.0111*sin(5.46*t+s)*t);
}
function anatomy(){
 const {sheet,stem,build}=patches(),r=rng(964961);
 sheet(96,54,(u,h)=>[hull(u*TAU,h),[u,h,0,0]],true);
 for(let i=0;i<8;i++){
   const a=TAU*(i+.5)/8,seed=r(.12,.89);
   const start=.121+.019*cos(2*a),end=.734+.073*sin(2*a);
   stem(5,39,t=>[hull(a,mix(.037,.826,t),.942),.000214*(.76+.16*cos(t*8))],
      (t,u)=>[[u,t,1,i]]);
   // Each paired row of plates has a slightly different length.
   const count=44+Math.floor(4*sin(2*a));
   for(let j=0;j<count;j++){
      const t=(j+.5)/count,h=mix(start,end,t);
      const span=(.075+.031*pow(sin(t*PI),.64))*(1.05+.118*cos(11*t));
      sheet(6,2,(u,k)=>{
         const bend=sin(PI*u);
         const q=hull(a+(2*u-1)*span,h+.0065*(k-.5)+.00442*bend+.00062*sin(4.64*i+j+.74*u),1.003+.029*k);
         return [q,[u,t,2,i],[cos(a),0,sin(a),seed+k*.012]];
      });
   }
 }
 // Mouth, pharynx, stomach and short canals to the two sheaths.
 stem(17,30,t=>{
    const w=.00033+.00178*smooth(.48,.68,t)+.00114*smooth(.873,.982,t)+.00323*smooth(.288,.423,t)*smooth(.617,.463,t);
    return [v(.00068*sin(11*t),-.032+.0644*t,.00082*cos(t*7)),w];
 },(t,u)=>[[u,t,3,0]]);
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
    stem(12,18,t=>[v(s*(.003+.0163*t),.0022-.011*t+.0043*sin(PI*t),.00094*sin(t*6.+s)),
       .00096+.0018*sin(PI*t)],(t,u)=>[[u,t,4,s]]);
    const base=v(s*.0122,-.00321,0),start=trail(s,0);
    stem(6,11,t=>[base.clone().lerp(start,t),.00049-.00024*t],(t,u)=>[[u,0,5,s]]);
    stem(5,73,t=>[trail(s,t),.000218*(1.-.79*t)],(t,u)=>[[u,t,5,s]]);
    for(let j=0;j<61;j++){
       const root=(j+1)/63,anchor=trail(s,root),k=r(.012,.029)*(.976-.553*root);
       const angle=r(-1.67,1.67);
       const side=v(s*cos(angle),-.94,sin(angle)).multiplyScalar(k);
       stem(3,8,t=>{
          const p=anchor.clone().addScaledVector(side,t);
          p.y+=k*.25*sin(t*PI);p.x+=.00131*t*sin(j+5*t);
          return [p,.000116*(1.-.89*t)];
       },(t,u)=>[[u,root,6,s],[0,0,0,t]]);
    }
 }
 return build();
}
const V=common+lens+/*glsl*/`
attribute vec4 mark,pivot;
uniform float lag;
varying vec4 A;
varying vec3 P,N;
varying float wave;
void main(){
 A=mark;
 vec3 p=position,n=normal;
 float t=time+lag;
 wave=0.;
 if(mark.z>4.5){
   float f=mark.y;
   float now=t*.946-5.98*f;
   float hand=mark.w;
   // The distal ends experience the current seconds after the roots.
   p.x+=f*(.036*sin(now*.661+hand*.61)+.013*sin(1.35*now-3.6*f));
   p.z+=f*(.027*cos(now*.752+hand*1.538)+.013*sin(.94*now+6.95*f));
   p.y+=f*f*(.014*sin(now*.513+hand+1.3)+.007);
   p.x+=pivot.w*.00236*sin(1.831*now+f*17.+hand);
 }else if(mark.z>1.5&&mark.z<2.5){
   float phase=31.416*mark.y-.867*mark.w-.5*sin(t+mark.y*2.7);
   wave=phase-t*11.284+.631*sin(t*2.174+mark.w);
   p+=pivot.xyz*.00031*sin(wave);
   p.y+=.000244*cos(wave)*sin(mark.x*3.14159);
   n.y+=.238*cos(wave);
 }
 float k=1.+.0191*sin(2.17*t+63.*p.y)+.0087*sin(3.184*t-97.*p.y);
 p.xz*=k;
 P=(modelMatrix*vec4(p,1.)).xyz;
 N=mat3(modelMatrix)*n;
 gl_Position=projectWet(P);
}`;
const F=common+/*glsl*/`
varying vec4 A;
varying vec3 P,N;
varying float wave;
void main(){
 vec3 V=normalize(cameraPosition-P);
 vec3 n=normalize(N);
 float side=dot(n,V);
 n*=sign(side);
 float edge=1.-abs(side);
 vec3 c;float opacity;
 float dist=distance(P,cameraPosition);
 vec3 grit=noise3((P.xz+vec2(.35,-.61)*P.y)*21.3+vec2(A.x*.23,A.y*.171));
 vec3 seed=noise3(A.xy*vec2(1.813,1.64));
 if(A.z<.5){
   float rim=pow(edge,3.515),faint=pow(edge,1.378);
   vec3 H=normalize(sun+V);
   float ca=pow(sat(dot(n,H)),31.)+.214*pow(sat(dot(n,normalize(V+vec3(.934,.44,-.24)))),84.);
   float stripe=peak((fract(A.x*8.)-.5)*8.4);
   float arc=peak((A.y-.813)*68.)+peak((A.y-.127)*86.);
   float freckles=smoothstep(.702,.891,grit.z)*(.07+.074*edge);
   c=vec3(.097,.237,.477)*(.44+.184*seed.x)+rim*vec3(.36,.608,.849)+vec3(.72,.92,1.18)*ca;
   opacity=.029+.124*faint+.235*rim+.041*stripe+.058*arc+freckles+.287*ca;
   if(side>0.)opacity*=.719;
 }else if(A.z<1.5){
   float pearl=.5+.5*sin(35.*A.y-4.*time+A.w);
   c=vec3(.207,.416,.563)*(.59+.35*pearl);
   opacity=.435;
 }else if(A.z<2.5){
   // Variation in the angle of adjacent cilia diffracts the incident
   // light. Only a fraction of each row catches the beam at once.
   float beat=sin(wave);
   float b=pow(sat(.49+.51*beat),2.374);
   float tilt=sin(1.731*A.w+2.7*A.y+.971*time);
   float hue=.43*beat+.493*tilt+1.17*abs(side)+.116*A.x+.116*grit.y;
   vec3 diffraction=.516+.483*cos(6.283*(hue+vec3(.021,.324,.674)));
   vec3 glint=pow(diffraction,vec3(2.22));
   float spot=smoothstep(-.487,.573,cos((A.w*2.341)+time*1.311-A.y*7.16));
   float level=.059+b*(.429+.963*spot);
   float stroke=pow(sat(sin(A.x*3.14159265)),.446);
   c=(glint*vec3(1.161,1.097,1.281)+vec3(.107,.144,.191))*level;
   opacity=(.118+.782*stroke)*(.253+.626*b)*(.753+.461*grit.z)*(.893+.107*sin(A.x*136.));
 }else if(A.z<4.5){
   float veil=.5+.5*sin(47.*A.y+time*3.4);
   c=mix(vec3(.537,.146,.113),vec3(.941,.631,.348),.26+.73*edge);
   c*=.29+.168*veil+.077*grit.y;
   opacity=.052+.133*edge+.079*veil+.082*grit.z;
 }else{
   c=mix(vec3(.623,.403,.231),vec3(.41,.638,.76),.146+.65*A.y);
   opacity=(A.z>5.5?.239:.326)*(1.-.43*A.y);
 }
 float visibility=1.-smoothstep(.544,2.78,dist);
 gl_FragColor=vec4(c*mix(.82,1.,day),sat(opacity*visibility));
}`;
export function gooseberries(w){
 const geo=anatomy(),group=new T.Group(),list=[];
 group.name='Drifting comb jellies';w.mist.add(group);
 for(let i=0;i<3;i++){
   const lag=1.87*i;
   const material=new T.ShaderMaterial(blendAlpha({uniforms:{...w.U,lag:unit(lag)},side:T.DoubleSide,vertexShader:V,fragmentShader:F}));
   const shell=put(group,geo,material,'Sea gooseberry');shell.renderOrder=5;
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
     j.rotation.set(.173*cos(.418*t),.136*t+.814*i,-.43+.325*sin(.246*t+.72*i),'ZXY');
   }
 }
 function detail(cam,mirror){
   group.visible=!mirror&&(w.U.day.value<.39||Math.abs(w.U.film.value-459.26)<.0001)&&cam.position.distanceToSquared(list[0].position)<10.5;
 }
 function view(e,s){
   const aim=track(e,0,v()).add(v(.008-.011*s,-.048+.043*s,.002));
   const eye=aim.clone().add(v(-.126+.236*s,.027-.046*s,.327-.19*s));
   return [eye,aim,mix(37,31,s),.019,1.01];
 }
 return {group,list,view,update,detail};
}
