// A porter keeps two pairs of legs for walking. The shorter two pairs
// face backwards. Their padded tips cling to the underside of the shell.
import * as T from 'three';
import {v,up,col,TAU,PI,mix,smooth,gate,clamp,rng,unit,put} from './base.js';
import {MeshBatch} from './tissue.js';
import {common,marine,lens} from './light.js';
import {borrowed} from './borrowed.js';

const ochre=col(0xd77544),orange=col(0xe56724),amber=col(0xd8883a),shell=col(0xffca8b);
const chalk=col(0xffe5c1),warm=col(0xdf996a),plum=col(0x672b39),wine=col(0x873834);
const grey=col(0x986752),horn=col(0x8c4334),black=col(0x411f2b),slate=col(0x716062);

const V=common+lens+/*glsl*/`
attribute vec4 life;
attribute vec3 aCol;
varying vec3 P,N,pattern,hue,rest;
varying vec4 info;
void main(){
 hue=aCol;
 info=life;
 vec3 q=position;
 #ifdef USE_INSTANCING
   mat3 axes=mat3(instanceMatrix);
   vec3 frame=normal/vec3(dot(axes[0],axes[0]),dot(axes[1],axes[1]),dot(axes[2],axes[2]));
   vec3 local=normalize(axes*frame);
   pattern=position*vec3(.0043,.031,.0043)+life.w*.06;
   q=(instanceMatrix*vec4(q,1.)).xyz;
 #else
   vec3 local=normal;
   float role=life.x,h=life.y;
   if(role==8.||role==9.){
     float dip=role==8.?.00271:.00067;
     float pulse=role==8.?1.36:8.57;
     q+=h*h*dip*sin(vec3(.013,1.921,4.733)+pulse*time+life.w*10.+1.6*h);
   }
   pattern=position;
 #endif
 rest=q;
 N=normalize(mat3(modelMatrix)*local);
 P=(modelMatrix*vec4(q,1.)).xyz;
 gl_Position=projectWet(P);
}`;
const F=common+marine+/*glsl*/`
uniform sampler2D armour;
uniform samplerCube garden;
uniform vec3 crabCenter;
varying vec3 P,N,pattern,hue,rest;
varying vec4 info;
vec3 grains(vec3 q,vec3 s){
 q=q*17.43+.171+.139*info.w;
 vec3 fields=s*s;fields*=fields;
 fields/=max(.001,fields.x+fields.y+fields.z);
 return texture2D(armour,q.xy).rgb*fields.z+
        texture2D(armour,q.yz+.25).rgb*fields.x+
        texture2D(armour,q.xz+.374).rgb*fields.y;
}
void main(){
 float part=info.x,h=info.y;
 vec3 n=normalize(N),V=normalize(cameraPosition-P);
 if(dot(n,V)<0.)n=-n;
 vec3 q=pattern;
 float f=sat(dot(n,V)),rim=sq(1.-f);
 // The mottling is attached to the cuticle, even across the moving
 // joints. Narrow dark accordion folds meet the paler mineral tips.
 vec3 dotN=normalize(vec3(.618,.761,.195));
 vec3 local=normalize(cross(dFdx(q),dFdy(q))+vec3(.0,.00000000000001,.0));
 vec3 surface=grains(q,local);
 vec2 st=q.xy+vec2(.583,.826)*q.z+.013*info.w;
 vec4 salt=texture2D(stone,st*42.84);
 vec4 dust=texture2D(stone,st*111.67);
 vec3 c=surface*surface*vec3(1.14,.941,.758);
 float spots=smoothstep(.719,.851,.65*salt.r+.611*dust.b);
 c=mix(c,hue,.36+.219*salt.g);
 c*=.714+.322*salt.g+.273*dust.b;
 float wet=.137,thin=.107;
 float occlusion=.971;
 if(part==0.){
   float warmth=smoothstep(-.017,.016,rest.y);
   c*=vec3(.82,.723,.786)+.236*warmth;
   c*=.909+.174*salt.b;
   occlusion=.386+.574*warmth;
   c+=vec3(.163,.096,.043)*spots;
 }else if(part==1.){
   float collar=(1.-smoothstep(.018,.127,h))+smoothstep(.878,.994,h);
   float amber=.5+.5*cos(19.7*h+4.317*info.w+salt.g*1.33);
   c*=mix(vec3(1.,.82,.813),vec3(.746,.441,.397),smoothstep(.59,.791,amber));
   c=mix(c,vec3(.827,.621,.337)+.14*surface,smoothstep(.229,.799,collar)*.85);
   c=mix(c,vec3(.262,.128,.096),.923*smoothstep(.741,1.,collar));
   c+=vec3(.314,.24,.113)*spots;
   thin=.18;
 }else if(part==2.||part==8.){
   c=mix(c,hue,.69)*(.69+.417*h);
   thin=.67;
   wet=.061;
 }else if(part==3.){
   c*=vec3(.72,.613,.66);
   c+=vec3(.173,.124,.07)*spots;
 }else if(part==4.){
   c=mix(c,hue,.60);
   c*=.713+.31*surface.g;
   c+=vec3(.199,.136,.087)*spots;
 }else if(part==6.||part==7.){
   if(part==6.)c=mix(vec3(.71,.531,.323),vec3(.973,.787,.472),h);
   else{
     float molar=smoothstep(.44,.823,h+.081*salt.r);
     c=mix(c,vec3(.967,.753,.521)*(.786+salt.r*.338),molar);
     c=mix(c,vec3(.283,.106,.177),.714*smoothstep(.793,.983,h));
   }
   wet=.245;
 }else if(part==9.){
   c=mix(hue,c,.227);
   occlusion=.41+.39*h;
 }else if(part==10.){
   c=mix(hue,c,.211+.141*dust.r);
   c+=vec3(.129,.084,.096)*spots;
   wet=.257;
 }else if(part==11.){
   c=mix(hue,c,.44);
   wet=.227;
 }
 vec3 H=normalize(sun+V);
 n=normalize(n+.082*(dust.rgb-.5)+.161*(surface-.5)*vec3(-.529,.56,-.47));
 vec3 coat=mix(vec3(.184,.239,.362),vec3(.743,.846,.869),f);
 float gleam=pow(sat(dot(n,H)),42.);
 float fleck=pow(sat(dot(n,normalize(V+dotN))),107.);
 vec3 shine=coat*wet*(.42*rim+.67*gleam+.931*fleck);
 if(part==5.){
   // Corneal highlight over a tessellated chocolate eye. Keep fine
   // facets near the lens, then integrate them into the dark hemisphere.
   n=normalize(N);
   vec2 uv=vec2(atan(n.x,n.z)*12.61,asin(clamp(n.y,-1.,1.))*12.61);
   uv.x+=.5*mod(floor(uv.y),2.);
   float focus=1.-smoothstep(.28,1.33,length(fwidth(uv)));
   float omma=(.5-hash(floor(uv)))*focus;
   float ring=smoothstep(.31,.49,length(fract(uv)-.5))*focus;
   vec3 iris=mix(vec3(.012,.006,.009),vec3(.106,.045,.016),.34+.31*omma+.29*ring+.12*salt.b);
   c=iris*(.227+.941*rim);
   vec3 reflectRay=reflect(-V,n);
   vec3 env=textureCube(garden,normalize(P+reflectRay*2.9),1.15).rgb;
   float aperture=pow(sat(dot(reflectRay,normalize(vec3(-.61,.716,.271)))),41.);
   float point=pow(sat(dot(reflectRay,sun)),129.);
   vec3 light=mix(vec3(.073,.096,.097),vec3(.147,.237,.369),sat(reflectRay.y));
   shine=light*(.127+.719*rim)+env*.119+vec3(1.16,1.31,1.398)*(aperture*.83+1.911*point);
   shine+=vec3(.017,.042,.051)*pow(1.-f,4.);
 }
 vec3 offset=P-crabCenter;
 float roof=1.-smoothstep(.039,.092,length(offset.xz));
 roof*=1.-smoothstep(.0,.067,offset.y);
 float sand=smoothstep(-.041,.002,offset.y);
 float cover=(1.-.421*roof)*(.591+.409*sand);
 vec3 illuminationField=illumination(P,n,occlusion,thin);
 vec3 bounce=vec3(.274,.217,.176)*(.447+.513*sat(n.y)+.29*abs(n.z)+.243*sat(-n.y));
 vec3 result=c*(illuminationField+bounce*day)*cover;
 result+=shine*(day+.069)*cover;
 gl_FragColor=oceanColor(result,P);
}`;


// A broad, bumpy shield over a paler sternum. The branchial regions
// bulge sideways and the front margin turns down between the eyes.
function shellBody(B,R){
 const n=91,row=33,tmp=v(),normal=v();
 for(let j=0;j<=row;j++){
   const h=j*PI/row,o=B.count,f=Math.cos(h),u=Math.sin(h);
   for(let i=0;i<n;i++){
     const a=TAU*i/n,x=Math.cos(a),z=Math.sin(a);
     const notch=1.+u*(.014*Math.cos(21*a)+.016*Math.sin(9.*a)+.031*Math.cos(5.*a-.3));
     const broad=1.+.207*(1.-Math.abs(x))-.198*x;
     const lid=smooth(-.13,.47,f);
     const grooves=.17*Math.cos(5.*a+1.81*f)*Math.sin(8.5*h)*u;
     tmp.set(.0347*x*u*notch,(f>0?.0176:.0138)*f+.014*grooves*lid,
       .0328*u*z*broad*notch);
     tmp.y+=.0017*lid*Math.cos(a*9)*Math.sin(4*h);
     normal.set(x*u,f*1.84,z*u).normalize();
     B.vertex(tmp,normal,amber,0,lid,0,.12);
   }
   if(j)B.join(o-n,n);
 }
 B.oval(v(.012,-.009,0),v(.022,.008,.024),warm,3,.84,26,13);
 for(let k=0;k<5;k++){
   B.oval(v(.018-.007*k,-.0137,0),v(.0061,.0034,.014+.0011*k),k%2?shell:warm,9,.23,19,8);
 }
 for(let k=0;k<199;k++){
    const a=R(0,TAU),rho=R(.282,.999),x=Math.cos(a)*rho,z=Math.sin(a)*rho;
    const y=Math.sqrt(1.-rho*rho);
    const c=v(.03442*x,.01753*y,.0334*z*(1.+.203*(1.-Math.abs(Math.cos(a)))-.17*Math.cos(a)));
    const size=R(.00041,.00158)*(rho+.34);
    B.oval(c,v(size,size*.79,size),k%8===0?chalk:k%3?shell:wine,11,.181,7,5);
    if(k%2){
      const mid=c.clone().add(v(.00071*x,.0011*y,.0008*z));
      const tip=mid.clone().add(v(.00091*x,R(.001,.004)*y,.0012*z));
      B.tube([c,mid,tip],[.000169,.000099,.000021],warm,amber,2,0,4,.137);
    }
 }
 for(const s of [-1,1]){
    const eye=v(.0341,.0148,.0216*s);
    B.oval(v(.026,.009,.0171*s),v(.0086,.0062,.0082),wine,3,.41,18,12);
    B.tube([v(.023,.002,.012*s),v(.0273,.0062,.0162*s),v(.0312,.0112,.0195*s),eye],
      [.0061,.0064,.00432,.00459],plum,chalk,4,0,16,.41);
    B.oval(eye,v(.00474,.00489,.00458),black,5,.78,30,17);
    for(let j=0;j<16;j++){
      const a=TAU*j/16;
      B.oval(eye.clone().add(v(-.00166,.0037*Math.sin(a),.00378*Math.cos(a))),v(.00121,.00104,.00097),
        j%3?warm:plum,4,.42,7,5);
    }
    // A short two-branched antennule and a longer jointed feeler.
    B.tube([v(.027,.004,.008*s),v(.033,.009,.0061*s),v(.04,.011,.0081*s)],
      [.00271,.00168,.00112],wine,amber,3,0,9,s*.3);
    for(let u=0;u<2;u++){
      const from=v(.0391,.01041,.0074*s);
      B.tube([from,v(.043,.013,.009*s),v(.048-u*.001,.0175+u*.004,(.013-.006*u)*s)],
        [.00072,.00047,.00012],orange,chalk,8,0,7,s*.257+.3*u);
    }
    const whip=[v(.023,.003,s*.0212),v(.033,.009,.0263*s)];
    const widths=[.00175,.00136];
    for(let j=1;j<=21;j++){
       const f=j/21;
       whip.push(v(.033+.046*f,.009+f*.018+.014*f*f,s*(.0263+.002*Math.sin(4*f)+.021*f)));
       widths.push(.000091+.000581*(1.-f));
    }
    B.tube(whip,widths,orange,chalk,8,0,6,.187*s);
    // Closing plates and feathered mouthparts.
    B.oval(v(.0321,-.0039,.0062*s),v(.0067,.009,.0082),horn,4,.149,21,13);
    B.oval(v(.0367,-.0039,.0041*s),v(.0042,.0073,.0041),shell,3,.192,17,11);
    for(let k=0;k<7;k++){
      const base=v(.0321,-.009+.0014*k,.00511*s);
      const end=v(.0425+.0014*Math.sin(k),-.009+.00167*k,s*.0011);
      const center=base.clone().lerp(end,.6).add(v(.0,-.0014,.00136*s));
      B.tube([base,center,end],[.00109,.00078,.00017],k%3?ochre:plum,shell,9,0,6,.16*s);
      for(let j=0;j<6;j++){
        const bristle=center.clone().lerp(end,j/6);
        B.tube([bristle,bristle.clone().add(v(.0021,.0014,-.0003*s))],[.000124,.00003],orange,ivory,9,0,3,.16*s);
      }
    }
    for(let j=0;j<12;j++){
      const a=TAU*j/52+.32;
      const base=v(.0321*Math.cos(a),.0044,.034*Math.sin(a)*s);
      B.tube([base,base.clone().add(v(.0046,.0014,.0031*s)),base.clone().add(v(.0067,.003,.0054*s))],
        [.0024,.00169,.00007],j%2?warm:orange,chalk,4,0,7,R());
    }
 }
}
const ivory=col(0xf8e8bd);
function pincers(root,s,paint,R){
 const pivot=new T.Group(),B=new MeshBatch();
 pivot.position.set(.013,-.004,.019*s);
 pivot.scale.setScalar(s<0?1.02:.887);
 root.add(pivot);
 const elbow=v(.006,-.0021,.028*s),wrist=v(.029,-.004,.033*s);
 const palm=v(.046,-.002,.021*s);
 B.tube([v(),v(.001,-.003,.016*s),elbow],[.0061,.00729,.00617],ochre,shell,1,0,14,.53);
 B.oval(elbow,v(.0074,.0071,.00713),wine,3,.34,17,11);
 B.tube([elbow,v(.012,-.002,.031*s),v(.022,-.0034,.0331*s),wrist],[.00647,.00813,.00881,.00713],
   wine,orange,1,0,14,.34);
 B.oval(wrist,v(.0076,.00764,.00733),horn,4,.56,17,9);
 const rot=new T.Quaternion().setFromAxisAngle(up,.57*s);
 B.oval(palm,v(.0177,.01097,.00841),orange,4,.61,34,17,rot);
 // The fixed finger curves up from the lower edge of the palm.
 const toe=v(.0741,-.0021,.0031*s),thumb=v(.0564,.00287,.01357*s);
 B.tube([v(.05,-.0051,.018*s),v(.058,-.0064,.0136*s),v(.063,-.00756,.01*s),
   v(.069,-.00681,.0061*s),v(.0723,-.00514,.0043*s),toe],
   [.00691,.00587,.00457,.00328,.00184,.00049],orange,chalk,7,0,12,.02);
 for(let i=0;i<8;i++){
   const v0=v(.0584+.00174*i,-.00284-.0018*Math.sin(.48*i),s*(.0131-.00129*i));
   const f=1.-.047*i;
   B.oval(v0,v(.00136*f,.00192*f,.00129*f),ivory,6,.12,7,6);
 }
 for(let j=0;j<57;j++){
   const a=R(0,TAU),t=R(0,PI);
   const n=v(Math.sin(t)*Math.cos(a),Math.cos(t),Math.sin(t)*Math.sin(a));
   const p=n.clone().multiply(v(.01751,.01091,.00847)).applyQuaternion(rot).add(palm);
   const size=R(.00023,.00072);
   B.oval(p,v(size,size,size),j%4?shell:chalk,11,.41,6,4);
   if(j%3===0){
     const end=p.clone().addScaledVector(n.applyQuaternion(rot),R(.0013,.0033));
     B.tube([p,end],[.000129,.000011],warm,chalk,2,0,4,.43);
   }
 }
 const D=new MeshBatch();
 D.tube([v(),v(.0034,.00181,-s*.0028),v(.0091,.00197,-s*.0064),
  v(.0137,.00033,-s*.00879),v(.016,-.00169,-s*.00974),v(.0174,-.00425,-s*.01047)],
  [.00421,.00434,.00371,.00263,.00164,.00043],warm,ivory,7,0,14,.54);
 for(let i=0;i<7;i++){
   const start=v(.0031+i*.00159,-.00119-.00031*i,-s*(.00251+i*.0011));
   D.oval(start,v(.00112,.00138,.00104),chalk,6,.43,8,5);
 }
 put(pivot,B.make(),paint,'Chela');
 const finger=put(pivot,D.make(),paint,'Movable finger');
 finger.position.copy(thumb);
 return (e,stop)=>{
   const choose=.5+.5*Math.sin(e*.879+s*2.5);
   const reach=smooth(.433,.956,choose);
   const nip=.5+.5*Math.cos(5.13*e+s*2.1);
   pivot.rotation.y=s*(.139*(choose-.61)+.137*stop);
   pivot.rotation.z=.041-.118*reach+.213*stop*(s<0?1:.47)+.021*Math.sin(2.14*e+s);
   finger.rotation.z=.037+.23*nip*(.231+.769*reach)+.149*stop;
 };
}

// Three walking segments and a set of soft pads. Draw the homologous
// segments of the eight legs together. The shadow pass and the main
// camera share all the joint matrices.
function limbs(body,material){
 const R=rng(313);
 function part(path,radii,colour,role,k){
   const B=new MeshBatch();
   // Construct in nearly isotropic units before storing a unit-length
   // segment. Otherwise the cross sections of a curved joint would be
   // stretched along the bone every time the leg straightened.
   const aspect=k===2?4.43:10.;
   for(const p of path)p.y*=aspect;
   B.tube(path,radii,colour,chalk,role,0,13,k*.28);
   const n=k===2?54:34;
   for(let i=0;i<n;i++){
     const side=i%2?1:-1,t=R(.14,.895),a=t*(path.length-1),j=Math.floor(a);
     const radius=mix(radii[j],radii[j+1],a-j);
     const angle=R(-.611,.55),length=R(.24,1.13)*radius;
     const foot=path[j].clone().lerp(path[j+1],a-j);
     foot.x+=Math.cos(angle)*radius*.873*side;
     foot.z+=Math.sin(angle)*radius*.873;
     const mid=foot.clone().add(v(side*.678*length,.019*aspect,.17*length));
     const end=foot.clone().add(v(side*length,(.063+.021*Math.sin(17*t))*aspect,.357*length));
     B.tube([foot,mid,end],[.026,.015,.003],k%2?orange:warm,chalk,2,0,4,.51);
   }
   B.oval(path[0],v(.986*radii[0],.071*aspect,.964*radii[0]),k===1?slate:wine,10,.18,17,10);
   if(k===0||k===1){
     B.oval(path.at(-1),v(.93*radii.at(-1),.074*aspect,radii.at(-1)),grey,3,.294,17,10);
     const u=path.length-2;
     B.tube([path[u],path[u].clone().lerp(path[u+1],.28)],
          [radii[u]*1.055,radii[u]*.971],warm,shell,10,0,13,.56);
   }
   const mesh=new T.InstancedMesh(B.make().scale(1,1/aspect,1),material,8);
   mesh.name=['Merus','Carpus and propodus','Dactyl'][k];
   mesh.boundingSphere=new T.Sphere(v(),.223);
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
   body.add(mesh);
   return mesh;
 }
 const upper=part([v(),v(-.021,.193,0),v(.121,.38,0),v(.073,.671,0),v(-.027,.89,0),v(0,1,0)],
   [.934,1.061,1,.946,.827,.714],orange,1,0);
 const lower=part([v(),v(.08,.126,0),v(.114,.289,0),v(.174,.511,0),v(.13,.84,0),v(0,1,0)],
   [.947,1.024,.893,.784,.693,.731],warm,1,1);
 const toe=part([v(),v(.043,.157,0),v(.129,.39,0),v(.237,.64,0),v(.161,.855,0),v(0,1,0)],
   [.877,.828,.691,.517,.307,.088],horn,7,2);
 const pile=new MeshBatch();
 pile.oval(v(),v(.00407,.00191,.00334),amber,4,.431,20,9);
 for(let i=0;i<48;i++){
   const a=R(0,TAU),r=Math.sqrt(R())*.003;
   const p=v(Math.cos(a)*r,.00041,Math.sin(a)*r);
   pile.tube([p,p.clone().add(v(.00032,.00166,.000134)),p.clone().add(v(.00054,.00217,.00047))],
     [.00019,.00014,.000041],ochre,ivory,2,0,4,.301);
 }
 const pads=new T.InstancedMesh(pile.make(),material,4);
 pads.name='Shell grips';
 pads.boundingSphere=new T.Sphere(v(),.151);pads.instanceMatrix.setUsage(T.DynamicDrawUsage);
 body.add(pads);
 const tangent=v(),axis=v(),side=v(),S=v(),M=new T.Matrix4(),m0=v();
 const reference=v(.37,.87,.092).normalize(),elbow=v(),line=v(),normal=v();
 function bone(mesh,i,a,b,radius){
   axis.subVectors(b,a);
   const len=axis.length();
   axis.multiplyScalar(1/Math.max(len,.000001));
   tangent.crossVectors(axis,reference).normalize();
   side.crossVectors(tangent,axis).normalize();
   M.makeBasis(tangent,axis,side).scale(S.set(radius,len,radius)).setPosition(a);
   mesh.setMatrixAt(i,M);
 }
 function pose(i,start,end,tip,pole,a,b,size){
   const carrier=i>=4;
   const span=line.subVectors(end,start).length();
   line.multiplyScalar(1/Math.max(1e-9,span));
   // Law of cosines. The pole points out over the sand, keeping the
   // knee high as the foot passes underneath the shoulder.
   normal.copy(pole).addScaledVector(line,-line.dot(pole)).normalize();
   const d=clamp((a*a-b*b+span*span)/(2*Math.max(.0001,span)),.0,a);
   const arc=Math.sqrt(Math.max(.000006,a*a-d*d));
   elbow.copy(start).addScaledVector(line,d).addScaledVector(normal,arc);
   bone(upper,i,start,elbow,size);
   bone(lower,i,elbow,end,size*.806);
   bone(toe,i,end,tip,size*.639);
   if(carrier){
     m0.copy(tip).y-=.00183;
     M.identity().setPosition(m0);
     pads.setMatrixAt(i-4,M);
   }
 }
 function finish(){
   for(const m of [upper,lower,toe,pads])m.instanceMatrix.needsUpdate=true;
 }
 return {pose,finish,segments:[upper,lower,toe],pads};
}

// The pace is a function of reef time, including an integral over each
// pause. This makes footprints agree after a seek, at a different frame
// rate or when opening a photo link on another device.
function steps(w,body,gear,roof){
 const level=w.reef.sandSkin;
 const grade=v(),turn=new T.Euler(),yaw=new T.Quaternion(),inverse=new T.Quaternion();
 const stance=.724,rate=164/123;
 const tracks=Array.from({length:4},()=>({tip:v(),stance:false,lift:0}));
 const hands=Array.from({length:4},()=>({p:v(),u:0,t:0}));
 const look=v(),now=v(),first=v(),next=v(),from=v(),tip=v(),heel=v(),pole=v(),stepDir=v(),hinge=v();
 function route(clock,p){
   const phase=clock*.076+.9+.134*Math.sin(.41*clock);
   const z=-1.17+.725*Math.cos(phase),x=-.017+.172*Math.sin(phase);
   p.set(x,level(x,z),z);
   return .244+.473*Math.sin(phase);
 }
 function ground(clock,s,side,out){
   const a=route(clock,out);
   const lateral=s*(side>0?.074:.079);
   const dx=side>0?.053:-.056;
   const x=dx*Math.cos(a)+lateral*Math.sin(a),z=lateral*Math.cos(a)-dx*Math.sin(a);
   // Project a step of fixed reach onto the actual slope. On the bank
   // of the channel the horizontal part of a step is much shorter.
   let low=0,high=1;
   const span=x*x+z*z;
   for(let j=0;j<13;j++){
     const f=.5*(low+high);
     const dy=level(out.x+f*x,out.z+f*z)-out.y;
     if(f*f*span+dy*dy+(dy<0?-.066*dy:0)>span)high=f;else low=f;
   }
   out.x+=low*x;out.z+=low*z;
   out.y=level(out.x,out.z)-.000173;
 }
 function move(e,stop,clock){
   const yawAngle=route(clock,now),x=now.x,z=now.z;
   const l=level(x-.052,z),r=level(x+.052,z),b=level(x,z-.052),f=level(x,z+.052);
   const height=Math.max(now.y-.004,.25*(l+r+b+f));
   const beat=rate*TAU*clock;
   const walk=1.-stop;
   const dip=walk*.00156*Math.sin(2.*beat-.63);
   grade.set(l-r,.104,b-f).normalize();
   body.position.set(x,height+.0344/grade.y+dip,z);
   yaw.setFromEuler(turn.set(.022*Math.sin(beat)*walk,yawAngle+.029*Math.sin(beat+.41)*walk,
     .024*Math.cos(beat+.42)*walk+.018*stop,'YXZ'));
   body.quaternion.setFromUnitVectors(up,grade).multiply(yaw);
   inverse.copy(body.quaternion).invert();
   const shadow=w.U.porter.value;
   shadow[0].copy(body.position);
   shadow[1].set(-.036,.029,0).applyQuaternion(body.quaternion).add(body.position);
   const cap=roof.cap;
   cap.rotation.set(.053*Math.sin(beat+.41)*walk+.167*stop+.019*Math.sin(1.63*e),.029*Math.sin(.81*e),.012*Math.cos(beat)*walk-.129*stop,'YXZ');
   cap.position.set(-.00407+.00113*Math.cos(.71*e),.0038*stop+.00042*Math.sin(e*2.1),.000981*Math.sin(e*.517));
   for(let i=0;i<4;i++){
     const s=i<2?-1:1,side=i%2?-1:1;
     const track=tracks[i];
     const shift=(s===side?.5:0)-.159+.021*side;
     const tick=clock*rate+shift,phase=tick-Math.floor(tick);
     const anchor=(Math.floor(tick)+.5*stance-shift)/rate;
     ground(anchor,s,side,first);
     const step=smooth(stance,1,phase);
     track.tip.copy(first);
     const lift=.01043*Math.sin(PI*step);
     if(phase>stance){
       ground(anchor+1/rate,s,side,next);
       track.tip.lerp(next,step);
       track.tip.y=level(track.tip.x,track.tip.z)-.000173+lift;
     }
     track.stance=phase<=stance;
     track.lift=lift;
     tip.subVectors(track.tip,body.position).applyQuaternion(inverse);
     from.set(side>0?.008:-.016,-.005,s*.024);
     const distance=stepDir.subVectors(tip,from).length();
     stepDir.normalize();
     const a=.0594,b=.0531,final=.01982;
     // As the ground falls away, open the ankle first. Its locus
     // is a sphere around the planted toe. Keep the two longer
     // segments within reach by limiting the ankle to a cap.
     const limit=((a+b-.0011)**2-distance**2-final**2)/(2*distance);
     look.set(.0031*side,.0149,.0111*s).setLength(final);
     const projection=stepDir.dot(look);
     if(projection>limit){
       hinge.copy(look).addScaledVector(stepDir,-projection).setLength(Math.sqrt(Math.max(0,final*final-limit*limit)));
       look.copy(hinge).addScaledVector(stepDir,Math.max(limit,-final));
     }
     heel.copy(tip).add(look);
     pole.set(.18*side,1.07,.426*s);
     gear.pose(i,from,heel,tip,pole,a,b,.00551);
     shadow[2+2*i].copy(track.tip);
     shadow[3+2*i].copy(heel).applyQuaternion(body.quaternion).add(body.position);
     const hand=hands[i];
     hand.t=side>0?.272:.519;
     hand.u=s*(side>0?.638:.537);
     roof.hold(hand.t,hand.u,hand.p);
     from.set(side>0?-.008:-.022,.0037,.0218*s);
     heel.copy(hand.p).add(look.set(-.0031*side,-.00631,.00637*s));
     pole.set(-.186*side,.133,s);
     gear.pose(i+4,from,heel,hand.p,pole,.0348,.0298,.00409);
   }
   gear.finish();
 }
 function future(t,p){
   route(t,p);
   const {x,z}=p;
   const l=level(x-.052,z),r=level(x+.052,z),b=level(x,z-.052),f=level(x,z+.052);
   p.y=Math.max(p.y-.004,.25*(l+r+b+f))+.0344*Math.hypot(l-r,.104,b-f)/.104+.004;
   return p;
 }
 return {move,tracks,hands,future};
}
export function crab(w){
 const body=new T.Group(),R=rng(429),B=new MeshBatch();
 body.name='Porter crab';
 const uniforms={...w.U,armour:unit(w.U.coats?.value.carapace),crabCenter:unit(body.position)};
 const paint=new T.ShaderMaterial({vertexShader:V,fragmentShader:F,side:T.DoubleSide,uniforms});
 shellBody(B,R);
 put(body,B.make(),paint,'Carapace, eyes and mouthparts');
 const claws=[pincers(body,-1,paint,R),pincers(body,1,paint,R)];
 const roof=borrowed(w,body);
 const gear=limbs(body,paint);
 const gait=steps(w,body,gear,roof);
 let nextStep=0;
 w.fauna.add(body);
 function pace(e){
   const u=e%132;
   const integral=t=>t*t*t*(1.-.5*t);
   const held=u<61?0:u<64?3*integral((u-61)/3):u<70?u-62.5:u<73?9-3*integral((73-u)/3):9;
   return e-9*Math.floor(e/132)-held;
 }
 function update(t,e){
   const stop=gate(e%132,61,64,70,73);
   gait.move(e,stop,pace(e));
   nextStep=pace(e+3.17);
   for(const pinch of claws)pinch(e,stop);
   body.visible=body.position.distanceToSquared(w.camera.position)<25;
 }
 function vantage(){
   // A fixed offset is safe at the start of the walk, but can bury the
   // lens in the eastern ledge if a visitor arrives later in the circuit.
   const target=body.position,point=v(),test=v();
   for(const a of [[.357,.008,-.137],[.274,.16,-.207],[.328,.288,-.288],[.2,.335,.336],[.026,.417,.05]]){
     point.set(...a).add(target);
     let available=true;
     for(let i=0;i<8;i++){
       const {x,y,z}=test.lerpVectors(point,target,i/8);
       if(w.reef.distance(x,y,z)<.052||w.reef.sandGap(x,y,z)<.042){available=false;break}
     }
     if(available)break;
   }
   return point;
 }
 function lookout(){
   // Frame the next few steps too. On the sloping bank a sideways walk
   // crosses the frame quite quickly even though the lens stays still.
   const gaze=body.position.clone().add(v(.004,.007,.002));
   return gaze.lerp(gait.future(nextStep,v()),.719);
 }
 // Centre a moving lens on the route, independently of the small
 // vertical impulses from each footfall.
 function track(e){
   const p=v(),q=v();
   for(let j=-4;j<=4;j++)p.addScaledVector(gait.future(pace(e+j*.213),q),(5-Math.abs(j))/25);
   return p;
 }
 return {body,update,vantage,lookout,gear,gait,roof,track};
}
