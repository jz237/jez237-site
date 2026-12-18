// Two opposed feeding fans, each curling into a spiral at its inner
// end. A radiole has a grooved shaft and two ranks of ciliated pinnae.
// Their attachment points are shared with the growing edge of the shaft.
import * as T from 'three';
import {v,up,col,TAU,PI,unit,smooth,mix,rng,put,meshData} from './base.js';
import {common,marine,lens} from './light.js';
import {MeshBatch} from './tissue.js';

const V=common+lens+/*glsl*/`
uniform float spread;
uniform vec3 point;
#ifdef USE_INSTANCING
attribute vec4 ramus;
#else
attribute vec4 life;
#endif
varying vec3 P,N,rest;
varying vec4 info;
varying vec2 tip;
void main(){
 float vane=0.;
 vec3 p=position,n=normal;
 #ifdef USE_INSTANCING
   vec3 dir=normalize(instanceMatrix[1].xyz);
   vec3 outwards=normalize(instanceMatrix[2].xyz);
   vec3 shaft=normalize(instanceMatrix[0].xyz);
   vane=p.y;
   float curl=.21*sin(5.41*ramus.z+time*1.91+ramus.y);
   p.z+=curl*vane*vane;
   float sway=sin(ramus.y*6.14+ramus.x*27.81+1.232*time+vane*4.);
   p.x+=vane*vane*(.91+1.118*sway+1.57*ramus.z);
   p.z+=vane*.127*sin(3.21*vane+ramus.y*12.);
   p=(instanceMatrix*vec4(p,1.)).xyz;
   n=normalize(shaft*n.x+outwards*n.z+dir*n.y);
   info=ramus;
 #else
   info=life;
 #endif
 rest=p;
 if(info.x<-.1){
   p.y-=.044*(1.-spread);
   tip=vec2(.0,p.y);
   P=(modelMatrix*vec4(p,1.)).xyz;
   N=normalize(mat3(modelMatrix)*n);
   gl_Position=projectWet(P);
   return;
 }
 float h=info.x,phase=info.y;
 // The plume straightens as it slips inside the collar. The tips are
 // the last part to be withdrawn and the first to open again.
 float draw=.118*(1.-spread);
 float held=smoothstep(-.006,.065,p.y-draw);
 float freedom=smoothstep(.0,.94,spread)*(.115+.885*held);
 float straight=.104*h-.0083;
 float reach=mix(straight,p.y,freedom)-draw;
 float exposed=smoothstep(-.002,.031,reach);
 float width=.466+.534*exposed*(.21+.79*freedom);
 p.xz*=width;
 // All retracted tissue must fit through the same 4 cm opening, even
 // when an outer plume is much longer than the inner ones.
 float throat=.01525+.113*smoothstep(-.0001,.046,reach);
 p.xz*=min(1.,throat/max(.0001,length(p.xz)));
 p.y=reach;
 tip=vec2(vane,reach);
 float rhythm=sin(time*.72+phase*.49)+.52*cos(time*1.179+phase*1.73-2.41*h);
 float lift=h*h*freedom*exposed;
 mat3 basis=mat3(modelMatrix);
 vec3 plane=normalize(vec3(rest.x+.000001,.0,rest.z));
 p+=lift*(.0032*plane*rhythm+vec3(.00163,.00204,.0017)*sin(phase+time*1.96-2.67*h));
 P=(modelMatrix*vec4(p,1.)).xyz;
 vec3 jet=current(point+.35*(P-point),time-.45*h,surge);
 P+=lift*jet*.01163;
 N=normalize(basis*n+.077*lift*jet);
 gl_Position=projectWet(P);
}`;
const F=common+marine+/*glsl*/`
uniform float spread;
uniform vec3 point;
varying vec3 P,N,rest;
varying vec4 info;
varying vec2 tip;
void main(){
 if(tip.y<-.0182)discard;
 float h=info.x,phase=info.y,variety=info.z,lobe=info.w,r=tip.x;
 vec3 n=normalize(N),v=normalize(cameraPosition-P);
 if(dot(n,v)<0.)n=-n;
 float rim=sq(1.-sat(dot(n,v)));
 vec2 st=rest.xy+vec2(.57,-.74)*rest.z;
 vec3 grain=texture2D(stone,st*62.718+.014*phase).rgb;
 vec3 speck=texture2D(stone,st*218.13).rgb;
 if(h<.0){
   vec3 collar=mix(vec3(.261,.071,.063),vec3(.139,.016,.027),grain.b);
   float wrinkle=sin(rest.y*2167.+3.21*speck.g+7.4*grain.g);
   collar*=.517+.171*wrinkle+.41*grain.r+.253*speck.r;
   float ao=.114+.818*smoothstep(-.006,.012,tip.y);
   gl_FragColor=oceanColor(collar*illumination(P,n,ao,.217)*ao*.438,P);
   return;
 }
 float ink=0.;
 float shift=.176*sin(phase*1.13)+.071*cos(2.01*phase)+.157*variety+.042*lobe;
 // The chestnut bands continue from the shafts into the vanes.
 // Individual vanes taper to translucent straw-coloured fringes.
 float f=h*3.34+h*h*.502+shift+.087*r+.037*grain.g;
 float w=fract(f);
 float zone=min(w,1.-w);
 float shoulder=.212+.069*sin(2.21*h+1.17*phase)+.046*(variety-.5);
 float width=.031+.27*min(.142,fwidth(f));
 ink=(1.-smoothstep(shoulder-width,shoulder+width,zone))*(1.-.914*smoothstep(.927,.994,h));
 float stem=1.;
 #ifdef USE_INSTANCING
   stem=0.;
 #endif
 float water=smoothstep(.11,.96,r);
 float bend=.52+.48*sin(1.73*phase+1.53*variety+8.27*h);
 vec3 ivory=mix(vec3(.37,.19,.049),vec3(.742,.612,.424),.53+.183*bend+.18*grain.g);
 vec3 bistre=mix(vec3(.023,.006,.013),vec3(.196,.047,.019),.19+.47*bend+.21*grain.b);
 vec3 pigment=mix(ivory,bistre,ink);
 pigment=mix(pigment,vec3(.836,.453,.155),.236*peak((zone-shoulder-.036)*23.));
 pigment=mix(pigment,mix(vec3(.389,.112,.098),vec3(.097,.027,.016),ink),stem*.51);
 pigment=mix(pigment,vec3(.927,.761,.523),.136*water+.063*rim);
 pigment*=.71+.174*speck.r+.237*grain.g+.149*variety;
 float protection=.45+.37*smoothstep(.16,.84,h)+.157*water-.12*stem;
 float ao=protection*smoothstep(-.016,.019,tip.y);
 vec3 e=illumination(P,n,ao,.378+.218*water);
 float beam=sat(dot(n,normalize(vec3(-.67,.413,.52))));
 float gloss=pow(sat(dot(n,normalize(sun+v))),33.);
 vec3 lit=pigment*(e*(.561+.226*ao)+day*vec3(.163,.105,.081)*sat(ao+.47*beam));
 lit+=vec3(.969,.789,.619)*(.017*rim+.038*gloss)*ao*(.118+day);
 gl_FragColor=oceanColor(lit,P);
}`;


// From the outside of one semicircle into the small inner coil.
// Radioles along a lobe differ in height, length and resting curvature.
function plan(k,s,target){
 const u=k/.57;
 if(u<=1){
    const a=-1.615+2.823*u;
    const r=.088+.0043*Math.sin(11.34*k+.19*s)-.0041*k;
    target.set(s*(r*Math.cos(a)+.00261),.0564+.0091*Math.sin(5.91*k+1.23*s),r*Math.sin(a));
 }else{
    const t=(k-.57)/.43;
    const a=1.487+6.441*t;
    const r=.0114+.0465*Math.exp(-t*4.62);
    target.set(s*(.0281+r*Math.cos(a)),.0643+.0227*t+.0073*Math.sin(7.4*t+.41*s),.0093+.015*Math.cos(4.61*t)+r*Math.sin(a));
 }
 return target;
}
function pinnule(simple){
 const pos=[],norm=[],idx=[];
 const N=simple?3:5,L=simple?3:5;
 for(let j=0;j<=L;j++){
   const f=j/L,rad=(1.-.69*f*f)*(1.-.906*f**7);
   for(let i=0;i<N;i++){
     const az=i*TAU/N,x=Math.cos(az),z=Math.sin(az),t=f;
     pos.push(rad*x,t,.098*t+.193*t*t+rad*.031*z);
     norm.push(x,.028+.137*f,z*1.16);
     if(j){
       const a=(j-1)*N+i,b=(j-1)*N+(i+1)%N;
       idx.push(a,b,b+N,a,b+N,a+N);
     }
   }
 }
 return meshData(pos,idx,norm);
}
export function branchia(w,crown,point){
 const R=rng(78051),spread=unit(0);
 const B=new MeshBatch(),C=col(0xf9dbad),mat=new T.ShaderMaterial({
   vertexShader:V,fragmentShader:F,side:T.DoubleSide,uniforms:{...w.U,point:unit(point),spread}
 });
 const M=new T.Matrix4(),stems=[],info=[];
 const p=v(),next=v(),back=v(),radial=v(),side=v(),upward=v(),cross=v(),tangent=v(),axis=v(),normal=v(),wing=v();
 // Fleshy collar, folded feeding lips and the two visible bases. The
 // empty mouth of the tube is covered once the animal has emerged.
 const rose=col(0x824036);
 B.oval(v(0,-.0021,0),v(.0179,.0093,.0178),rose,-1,.43,57,27);
 for(const s of [-1,1]){
   const path=[],radius=[];
   for(let j=0;j<=12;j++){
     const t=j/12;
     path.push(v(s*(.0051+.0016*t),-.01+.018*t,-.002+.00071*Math.sin(13.23*t)));
     radius.push(.00791+.0026*Math.sin(2.743*t)-.00371*t*t);
   }
   B.tube(path,radius,rose,rose,-1,0,27,.48);
   for(let j=0;j<27;j++){
     const a=j*PI/26;
     const c=v(s*.0163*Math.sin(a),.0027,.0162*Math.cos(a));
     B.oval(c,v(.0014,.00541,.0014),rose,-1,.324,8,8);
   }
 }
 const L=w.mobile?84:133,rays=w.mobile?50:61;
 for(const s of [-1,1]){
   for(let i=0;i<rays;i++){
     const k=(i+.39+R(-.089,.089))/rays;
     const phase=k*7.19+.61*s;
     const variation=R();
     const hue=R();
     const endpoint=plan(k,s,v());
     endpoint.multiplyScalar(R(.959,1.045));
     endpoint.y+=.00361*Math.sin(.85*i+s)+R(-.0028,.0037);
     const start=v(s*(.0091+.0054*Math.cos(phase)),-.0101,.0132*Math.sin(k*4.-1.43));
     const rib=endpoint.clone().sub(start);
     const angle=R(-.051,.046);
     const weight=R(.837,1.24),coil=smooth(.59,.984,k);
     const along=plan(Math.min(1,k+.002),s,v()).sub(plan(Math.max(0,k-.002),s,v())).normalize();
     const wave=R(.79,1.17),sign=R(-1,1);
     radial.set(.68*endpoint.x,0.,.68*endpoint.z).normalize();
     function position(f,target){
       // Faster vertical growth near the stem, with a recurved tip.
       const reach=f*(.79+.21*f);
       target.copy(start).addScaledVector(rib,reach);
       target.y+=Math.sin(PI*f)*(.0151-.0073*coil)*weight+.0063*f*f*Math.sin(7.1*f+phase);
       const bend=f*f*angle+.041*sign*f*Math.sin(3.77*f+phase);
       target.addScaledVector(along,.067*bend+.0046*f*f*Math.cos(5.11*f+phase)+.0131*f*(1.-f));
       target.addScaledVector(radial,-.00431*f*f*f*wave*Math.cos(2.41*f+phase));
       target.x+=.00441*f*f*Math.sin(5.13*f+2.17*phase);
       return target;
     }
     const N=8;
     for(let j=0;j<=L;j++){
       const f=j/L,o=B.count;
       position(f,p);position(f+.0001,next);position(f-.0001,back);
       tangent.subVectors(next,back).normalize();
       side.copy(along).addScaledVector(tangent,-tangent.dot(along)).normalize();
       upward.crossVectors(tangent,side).normalize();
       if(upward.y<0)upward.negate();
       const thick=(.000852-.000524*f-.000309*f**13)*weight*(1.-.281*coil);
       for(let a=0;a<N;a++){
         const x=Math.cos(a*TAU/N),y=Math.sin(a*TAU/N);
         normal.copy(side).multiplyScalar(x).addScaledVector(upward,y).normalize();
         // Cross-section has a narrow central food groove.
         cross.copy(p).addScaledVector(side,x*thick).addScaledVector(upward,(a===2?.27:y)*thick);
         B.vertex(cross,normal,C,f,phase,variation,s);
       }
       if(j)B.join(o-N,N);
       if(j<6||j>L-1)continue;
       for(const sign of [-1,1]){
         const len=(.00193+.00497*Math.sin(2.41*f-.19)+.0011*f)*wave*R(.897,1.11)*(1.-.61*coil)
           *(.074+.926*smooth(.991,.785+.084*variation,f));
         const thick=(w.mobile?.000488:.000337)*(.948+.127*Math.sin(f*PI))*(1.-.21*coil)*R(.742,1.19);
         const rake=.417+.341*f+.172*Math.cos(7.3*f+phase)+.124*sign;
         wing.copy(side).multiplyScalar(sign).addScaledVector(tangent,rake);
         wing.addScaledVector(upward,.21+.246*Math.sin(6.3*f+phase+.3*sign)).normalize();
         cross.copy(tangent).addScaledVector(wing,-wing.dot(tangent)).setLength(thick);
         axis.copy(upward).multiplyScalar(len);
         normal.copy(wing).multiplyScalar(len);
         M.makeBasis(cross,normal,axis).setPosition(p);
         stems.push(...M.elements);info.push(f,phase,variation+.21*(hue-.5)+R(-.089,.089),s);
       }
     }
   }
 }
 const raysObject=put(crown,B.make(),mat,'Feather shafts and food grooves');
 const blade=pinnule(w.mobile);
 blade.setAttribute('ramus',new T.InstancedBufferAttribute(new Float32Array(info),4));
 const pinnae=new T.InstancedMesh(blade,mat,info.length/4);
 pinnae.instanceMatrix.array.set(stems);pinnae.instanceMatrix.needsUpdate=true;
 pinnae.boundingSphere=new T.Sphere(v(0,.021,0),.212);
 pinnae.name='Ciliated pinnules';
 crown.add(pinnae);
 return function open(aperture,range){
   spread.value=aperture;
   pinnae.visible=range<2.78;
   raysObject.visible=range<3.14;
 };
}
