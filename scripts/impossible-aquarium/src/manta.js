// A visitor from the deep side of the sphere. +Z is the direction of
// travel. Rings are cross sections through the pectoral fins and body.
import * as T from 'three';
import {v,key,gate,smooth,mix,unit,put,TAU,PI,clamp,meshData} from './base.js';
import {common,lens,marine} from './light.js';

const half=1.43;
const outline=[
 // Span, leading and trailing edges, thickness, section camber.
 [0,.489,-.714,.160,.021],[.069,.499,-.656,.153,.017],[.138,.504,-.549,.135,.014],
 [.193,.498,-.468,.111,.011],[.221,.475,-.406,.101,.009],
 [.26,.383,-.348,.086,.012],[.297,.323,-.322,.077,.011],
 [.371,.258,-.296,.062,.008],[.53,.163,-.276,.048,.004],
 [.728,.047,-.273,.035,.003],[.92,-.079,-.298,.027,-.001],
 [1.12,-.23,-.369,.018,-.005],[1.29,-.365,-.433,.011,-.008],
 [1.39,-.435,-.465,.008,-.011],[half,-.468,-.471,.001,-.014]
];
function anatomy(small){
 const points=[],shape=[],faces=[],rest=[];
 function patch(n,m,fn,closed=true){
   const off=points.length/3,width=closed?m:m+1;
   for(let i=0;i<=n;i++)for(let j=0;j<width;j++){
     let [x,y,z,a,b,c,part]=fn(i/n,j/m,i,j);
     points.push(x,y,z);rest.push(x,y,z);
     shape.push(a,b,c,part);
     if(i>0&&j<m){
       let p=off+(i-1)*width+j,q=p+width,cut=j===width-1?1-width:1;
       faces.push(p,q,p+cut,q,q+cut,p+cut);
     }
   }
 }
 const columns=small?90:138,rows=small?40:64;
 patch(columns,rows,(u,r)=>{
   let h=u*2-1,x=h*(.672+.758*Math.abs(h)),s=Math.abs(x);
   const [leading,trailing,height,arc]=key(s,outline,.96);
   let a=TAU*r,portion=.5-.5*Math.cos(a);
   const t=Math.sin(a),crest=1-portion,central=1-smooth(.093,.236,s);
   let z=mix(leading,trailing,portion);
   let y=height*t*(.536+1.242*crest);
   y+=arc*(1-.76*Math.cos(2*a));
   const ridge=Math.exp(-s*s*340)*smooth(.136,-.412,z);
   y+=ridge*.036*smooth(-.56,.2,t);
   if(t<0){
     y*=1.-.34*central;
     // Five pairs of curved ventral gill slits.
     let gill=0;
     for(let k=0;k<5;k++){
       let q=s-.142+.014*k,w=(z-.262+.073*k-.46*q+q*q*3.1)*181.;
       gill+=Math.exp(-w*w)*Math.exp(-Math.pow(q*12.8,4));
     }
     y+=.006*gill;
   }
   const gape=1.-smooth(.142,.19,s);
   z-=.046*gate(t,-.214,-.019,.012,.216)*gape*smooth(.88,.976,crest);
   return [x,y,z,t,portion,s/half,0];
 });
 const count=points.length/3;
 // The cephalic lobes are curled ribbons, with pale interiors and a
 // narrow dark seam along the outer lips. Their tips flex independently.
 for(const side of [-1,1]){
   patch(22,19,(s,u)=>{
     const angle=(-.08+1.84*u)*PI-.86*s, radius=.059*(1.-.61*s*s);
     let x=.193-.037*s+.023*Math.sin(3.8*s);
     let y=.016-.097*s*s+.015*Math.sin(3.76*s);
     let z=.368+.397*s-.064*Math.pow(s,4);
     x+=Math.cos(angle)*radius;
     y+=Math.sin(angle)*radius*(1.56-.59*s);
     z-=.021*s*Math.cos(angle);
     return [side*x,y,z,s,u,side,1];
   },false);
   // Eye, rim above the spiracle and iris.
   for(let k=0;k<2;k++){
     patch(14,21,(u,r)=>{
       const a=PI*(u-.5),b=TAU*r,y=Math.sin(a),z=Math.cos(a)*Math.sin(b),x=Math.cos(a)*Math.cos(b);
       const rx=k?.021:.052,ry=k?.019:.049,rz=k?.023:.065;
       return [side*((k?.254:.214)+rx*x),.018+ry*y,(k?.443:.428)+rz*z,x,y,z,k?3:2];
     });
   }
   // Small pelvic fins immediately in front of the tail root.
   patch(9,14,(s,u)=>{
     const x=.035+.131*s,z=-.489-.144*s+.154*Math.cos(u*TAU)*(1.-s*s);
     return [side*x,.001+.017*Math.sin(u*TAU)*(1.-s*s),z,s,u,side,4];
   });
 }
 patch(17,20,(s,u)=>{
   const z=-.533-.197*s+.128*Math.cos(u*TAU)*(1.-s);
   return [.019*(1.-s)*Math.sin(u*TAU),.037+.163*s,z,s,u,0,4];
 });
 patch(46,10,(s,u)=>{
   let r=.0027+.015*Math.pow(1.-s,6)+.004*(1.-s);
   return [r*Math.cos(u*TAU),.028+r*Math.sin(u*TAU),-.64-s*1.52,s,u,0,5];
 });
 const g=meshData(points,faces,null,null,{cut:[shape,4],rest:[rest,3]});
 g.attributes.position.setUsage(T.DynamicDrawUsage);g.attributes.normal.setUsage(T.DynamicDrawUsage);
 const ref=g.attributes.rest.array,verts=g.attributes.position.array;
 const body=g.attributes.cut.array;
 function deform(t,bank,yawRate,pitchRate){
   const beat=t*1.715+.58*Math.sin(.614*t)+.172*Math.sin(.817*t-1.92);
   const heft=.93+.178*Math.sin(.63*t-.4);
   // Integrate the wave from root to tip by arc length. The trailing
   // edge follows the leading edge, even when the wing bends back on itself.
   for(const side of [-1,1]){
     let j=columns*.5,dx=0,dy=0,last=0;
     for(let k=0;k<=columns*.5;k++,j+=side){
       const start=j*rows,x=Math.abs(ref[start*3]),span=x/half;
       const sweep=smooth(.15,1,span);
       let phase=beat-1.82*span+side*bank*.226;
       const theta=heft*(1.31*Math.sin(phase)+.112+.081*Math.cos(phase*2.061))*
                   smooth(.128,.638,span)+.113*span*Math.sin(t*.72+2.15+side);
       const co=Math.cos(theta),sn=Math.sin(theta);
       dx+=(x-last)*co;dy+=(x-last)*sn;last=x;
       let lag=-.2*(1.-smooth(.518,1,span))*Math.cos(phase-.41)*smooth(.1,.57,span);
       for(let i=start;i<start+rows;i++){
         let k3=i*3,thick=ref[k3+1]+lag*(body[i*4+1]-.35);
         verts[k3]=side*(dx-sn*thick);
         verts[k3+1]=dy+co*thick+.022*sweep*Math.sin(beat-2.1*span);
         verts[k3+2]=ref[k3+2]-.02*sweep*sn;
       }
     }
   }
   for(let i=count;i<verts.length/3;i++){
     const j=i*3,k=i*4,s=body[k],part=body[k+3];
     if(part===5){
       const curl=s*s;
       verts[j]=ref[j]+curl*(1.3*yawRate+.173*Math.sin(t*1.49-3.48*s));
       verts[j+1]=ref[j+1]+s*(-.11+.059*Math.cos(beat-3.37*s))-curl*pitchRate*.52;
       verts[j+2]=ref[j+2]+.078*curl*(.35+Math.abs(yawRate));
     }else if(part===1){
       const side=body[k+2];
       verts[j]=ref[j]+side*s*s*(.019*Math.sin(t*2.1+.5*side));
       verts[j+1]=ref[j+1]+.023*s*s*Math.sin(t*1.48+side*.251);
     }
   }
   g.attributes.position.needsUpdate=true;g.computeVertexNormals();
 }
 return {g,deform};
}

const vertex=common+lens+`
 attribute vec4 cut;
 attribute vec3 rest;
 varying vec3 P,N,base;
 varying vec4 section;
 void main(){
   section=cut;base=rest;
   P=(modelMatrix*vec4(position,1.)).xyz;
   N=mat3(modelMatrix)*normal;
   gl_Position=projectWet(P);
 }
`;
const fragment='#define SWIMMER\n'+common+marine+`
 varying vec3 P,N,base;
 varying vec4 section;
 uniform float passing;
 float freckle(vec2 q,float rate){
   vec2 p=q*rate;
   vec2 i=floor(p),j=fract(p);
   float r=hash(i+1.2);
   return step(.65,r)*(1.-smoothstep(.036,.07+.126*hash(i-3.6),
      length(j-.18-.64*vec2(hash(i),hash(i+4.5)))));
 }
 void main(){
   vec3 eye=cameraPosition-P;float dist=length(eye);
   float hold=passing*smoothstep(.037,.21,dist);
   if(hold<.999&&hold<hash(gl_FragCoord.xy))discard;
   eye/=max(dist,.0001);
   vec3 n=normalize(N);
   if(dot(n,eye)<.0)n=-n;
   vec3 h=normalize(eye+sun);
   float rim=1.-max(0.,dot(n,eye));
   float s=abs(base.x),z=base.z,f=section.x,c=section.y;
   vec2 uv=base.xz+base.yy*vec2(.43,1.36);
   vec3 blot=noise3(uv*2.66);
   float sand=noise3(uv*19.22).b;
   float grit=(sand-.5)+.34*(blot.b-.5);
   vec3 deep=vec3(.008,.016,.022)*(.79+.57*blot.r);
   vec3 white=vec3(.64,.68,.62);
   float black=1.,spark=.034,extra=0.;
   if(section.w<.5){
     float below=1.-smoothstep(-.31,-.067,f-.204*(blot.x-.4));
     float shoulder=s-.127+z*.37+(blot.x-.5)*.11;
     float V=smoothstep(.001,.127,shoulder)*smoothstep(.114,.28,z+.37*s);
     V*=1.-smoothstep(.392,.58,z+.36*s+.061*(blot.y-.5));
     V*=1.-smoothstep(.422,.9,s);
     float tip=smoothstep(.71,.97,c)*(.37+.21*blot.y);
     float belly=1.-smoothstep(.617,.961,c+(blot.y-.53)*.18);
     belly*=1.-smoothstep(.73,1.,section.z);
     float track=s-.147+z*.124;
     float dust=peak(track*8.)*smoothstep(.41,.94,c);
     float spots=freckle(base.xz+grit*.0018,21.)+.64*freckle(base.xz+.005*grit,43.);
     float chin=peak(s*9.)*peak((z-.111)*5.24);
     black=mix(1.-min(1.,V*.66+tip),1.-belly*(1.-.87*sat(spots*(.67*dust+chin+.15))),below);
     // Face and countershading. The white gill lips interrupt the
     // dark markings behind the mouth.
     if(f<.0&&s<.312&&z>-.24){
       for(int k=0;k<5;k++){
         float x=float(k),q=s-.142+.014*x;
         float u=z-.262+.073*x-.46*q+q*q*3.1;
         float slit=1.-smoothstep(.062,.088,abs(q));
         float mark=(1.-smoothstep(.003,.009+.003*blot.x,abs(u)))*slit;
         black=mix(black,1.,mark);
         white*=1.-.21*peak((u-.013)*73.)*slit;
         white+=.113*slit*peak((u+.011)*184.);
       }
     }
     float lip=(1.-smoothstep(.154,.196,s))*(1.-smoothstep(.056,.14,abs(f)))*(1.-smoothstep(.01,.04,c));
     black=max(lip,black);
     deep*=1.-.95*lip;
     spark*=1.-lip;
   }else if(section.w<1.5){
     black=.08+.86*smoothstep(.06,.235,c)*(1.-smoothstep(.86,.97,c));
     black*=.4+.6*smoothstep(-.047,.014,base.y);
   }else if(section.w<2.5){
     black=smoothstep(-.031,.0,base.y);
   }else if(section.w<3.5){
     float d=length(section.yz*vec2(1.41,1.));
     float ring=smoothstep(.34,.46,d)*(1.-smoothstep(.74,.91,d));
     black=1.;
     deep=vec3(.001,.002,.003)+ring*vec3(.039,.063,.054)*(.8+.38*blot.r);
     spark=.79;extra=.031*sq(rim);
   }
   vec3 albedo=mix(white,deep,sat(black))*(.967+.194*grit+.16*(blot.g-.5));
   vec3 lit=illumination(P,n,.96,.055);
   float gloss=pow(max(0.,dot(n,h)),section.w>2.5&&section.w<3.5?206.:46.);
   vec3 color=albedo*lit+spark*vec3(.71,.943,1.1)*(gloss*1.09+sq(rim)*.36)*(.76+.21*grit)*(.2+.8*day);
   color+=vec3(.64,.84,1.)*(.014*rim+.005+extra)*(.082+.91*day);
   gl_FragColor=oceanColor(color,P);
 }
`;

// Each row holds time, position in metres and roll in radians. The
// shallow dive passes directly upstream of a patch of unshaded sand.
const track=[
 [-4,-.61,4.24,1.41,-.04],[0,-2.04,3.69,.42,-.21],
 [2.73,-2.502,3.44,-1.554,-.53],[4.47,-2.706,2.461,-2.617,-.59],
 [6.36,-2.411,1.709,-3.331,-.404],[8.23,-1.536,1.43,-3.63,-.137],
 [11.,.214,1.83,-3.544,-.019],[13.5,1.708,2.197,-3.009,-.46],
 [15.2,2.34,2.41,-2.018,-.55],[17.,2.431,2.276,-.77,-.46],
 [19.52,1.631,1.767,.427,-.229],[22.25,.187,1.52,1.314,-.232],
 [24.71,-1.311,1.87,1.707,-.166],[27.1,-2.502,2.58,1.401,-.3],
 [29.7,-2.926,3.331,.293,-.62],[33,-1.94,3.94,-.904,-.487]
];
const position=(t,p=v())=>p.fromArray(key(t,track,.948));
function orientation(t){
 const here=key(t,track,.948);
 const ahead=position(t+.14).sub(position(t-.14)).normalize();
 return {here,dir:ahead,bank:-here[3],yaw:Math.atan2(ahead.x,ahead.z),pitch:-Math.asin(ahead.y)};
}
export function manta(w){
 const {g,deform}=anatomy(w.mobile);
 const passing=unit(0);
 const material=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide,uniforms:{...w.U,passing}});
 const fish=put(w.fauna,g,material,'Visitor above the channel');
 fish.visible=false;fish.frustumCulled=false;
 const center=fish.position;
 let age=-83,visits=0;
 const forward=v(),up=v(),local=v(),inv=new T.Quaternion();
 function pose(t){
   age=t;
   const amount=gate(t,0,4.3,26.82,30.84);
   fish.visible=amount>.0001;
   if(!fish.visible){w.U.visitor.value.w=0;return}
   passing.value=amount;
   const {here,dir,bank,yaw,pitch}=orientation(t);
   const lag=orientation(t-1.21);
   forward.copy(dir);
   fish.position.fromArray(here);
   fish.rotation.set(pitch,yaw,bank,'YXZ');
   inv.copy(fish.quaternion).invert();
   up.set(0,1,0).applyQuaternion(fish.quaternion);
   const angle=Math.atan2(Math.sin(yaw-lag.yaw),Math.cos(yaw-lag.yaw));
   deform(t,bank,angle,pitch-lag.pitch);
   w.U.visitor.value.set(...fish.position.toArray(),amount);
 }
 function update(dt,instant,free){
   if(instant||!free){
     if(fish.visible||instant)pose(-83);
     else age=-83;
     return;
   }
   age+=dt;
   if(age>31){age=-392-79*(.5+.5*Math.sin(++visits*8.392))}
   if(age>=0||fish.visible)pose(age);
 }
 // Separate the shoal around the approaching disc and let the gap close
 // behind it. Use the actual banking plane so fish can pass on either side.
 function yieldToRay(p,lead=0){
   if(!fish.visible||Math.abs(p.y-center.y)>2.3)return;
   local.subVectors(p,center).applyQuaternion(inv);
   let rad=local.x*local.x*.433+(local.z-.126-lead)**2*1.088;
   if(rad>1.4)return;
   const hole=(1.-smooth(.469,1.4,rad))*passing.value;
   const h=.447+.374*Math.abs(local.x);
   const move=Math.max(0,h-Math.abs(local.y))*(local.y<0?-1:1);
   p.addScaledVector(up,move*hole);
 }
 function view(t,aspect,stationary=false){
   const at=stationary?3.3:t;
   const a=key(at,[
     [7.21,-.251,-2.494,-4.722,-.264,-3.901,-3.131,43],
     [8.46,-.273,-2.413,-4.608,-.176,-3.635,-2.738,44],
     [9.89,-.357,-2.108,-4.277,.044,-2.65,-2.214,48],
     [11.04,-.414,-1.797,-3.917,.711,-1.268,-1.823,52],
     [12.45,-.469,-1.399,-3.499,1.659,.69,-2.192,56],
     [13.81,-.428,-1.113,-3.103,2.026,2.164,-2.49,57],
     [16.42,.083,-.775,-2.169,2.346,2.354,-.988,56],
     [19.36,.503,-.416,-1.174,1.484,1.789,.641,58],
     [21.8,.636,-.315,-.497,.424,1.511,1.362,66],
     [23.92,.561,-.251,-.187,.233,1.265,1.63,65],
     [26.91,.466,-.308,.006,.392,.837,1.79,59],
     [30.22,.411,-.329,.073,.399,.526,1.85,54]
   ],.97);
   const pos=v().fromArray(a),aim=v().fromArray(a,3);
   const fov=Math.min(95,a[6]*clamp(1.16/aspect,1,1.76));
   return {pos,aim,fov,focus:pos.distanceTo(aim),iris:.082};
 }
 return {fish,center,pose,update,view,yieldToRay,get age(){return age}};
}
