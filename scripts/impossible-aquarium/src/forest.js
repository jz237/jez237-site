import * as T from 'three';
import {v,up,col,put,clamp,PI,TAU,rng,unit,smooth,gate,key,blendAlpha} from './base.js';
import {MeshBatch,colonyShader} from './tissue.js';
import {common,marine,lens} from './light.js';
import {roost} from './roost.js';

const location=v(1.34,-1.881,1.34);
// The disc and the 24 tentacles have separate local coordinates. Each
// tentacle is swept around its own curved axis, including the rounded
// distal cap. Its tiny translucent tip follows the centre of that ring.
function fingers(B,detail,R){
 const count=detail?24:14;
 const pts=detail?[0,.092,.201,.344,.48,.589,.674,.744,.805,.862,.9,.925,.947,.964,.979,.991,.998,1]:
                      [0,.22,.49,.69,.882,.959,1];
 const K=detail?10:5,r=v(),along=v(),dir=v(),a=v(),b=v(),point=v(),nor=v(),hue=new T.Color();
 for(let i=0;i<count;i++){
   const angle=i*TAU/count+R(-.024,.024),extension=R(.68,1.23)+(i%2)*.129;
   const spread=R(.561,.942),twist=R(-.192,.198);
   const swell=R(.18,.48),size=R(.071,.099),seed=R(),sag=R(-.027,.236);
   const tipBend=R(-.276,.136);
   const curve=h=>{
     const az=angle+twist*h*h+.056*Math.sin(seed*6.+h*3.14);
     const x=.571+spread*(1.39*h-.19*h*h)+tipBend*h*h+.062*Math.sin(5.3*h+2.39*angle+seed);
     const y=.014+extension*h+sag*Math.sin(h*3.21+seed);
     return v(Math.cos(az)*x,y,Math.sin(az)*x);
   };
   const stations=pts.map(curve);
   const diameters=pts.map(h=>{
     const taper=h<=.924?1.:Math.sqrt(Math.max(.0001,1.-((h-.924)/.076)**2));
     return size*(1.227-.561*h+swell*Math.exp(-(((h-.912)/.138)**2))+.046*Math.sin(18.3*h+12*seed))*taper;
   });
   for(let j=0;j<pts.length;j++){
     const h=pts[j],off=B.count,D=diameters[j];
     const x=Math.max(0,j-1),y=Math.min(pts.length-1,j+1);
     dir.subVectors(stations[y],stations[x]);
     const slope=(diameters[y]-diameters[x])/Math.max(.00001,dir.length());
     along.copy(dir).normalize();
     a.set(-Math.sin(angle),0,Math.cos(angle)).cross(along).normalize();
     b.crossVectors(along,a);
     for(let k=0;k<K;k++){
       let az=k*TAU/K;
       const X=Math.cos(az),Z=Math.sin(az);
       r.copy(a).multiplyScalar(X).addScaledVector(b,Z);
       hue.setRGB(X,Z,angle);
       point.copy(stations[j]).addScaledVector(r,D*(1.+.048*Math.cos(3.*az+seed*13.+h*3.1)));
       nor.copy(r).addScaledVector(along,-slope).normalize();
       B.vertex(point,nor,hue,1,h,detail?i:-1,seed);
     }
     if(j)B.join(off-K,K);
   }
 }
}

function polyp(detail){
 const R=rng(203),white=col(0xfff3b6);
 const B=new MeshBatch();
 // Coordinates measured in crown radii. A hollow, pleated oral disc is
 // built from the edge in. Carry the folds down into the mouth.
 const rings=[
   [-1.03,.739],[-.89,.614],[-.71,.573],[-.48,.512],[-.28,.536],[-.14,.561],
   [-.052,.674],[.002,.733],[.054,.627],[.071,.479],[.109,.348],[.146,.246],[.131,.141],[.088,.122],[.017,.099],[-.051,.0]
 ];
 const N=detail?96:24,norm=v();
 for(let j=0;j<rings.length;j++){
   let d=B.count;
   let [y,r]=rings[j];
   let [ay,ar]=rings[Math.max(j-1,0)],[by,br]=rings[Math.min(j+1,rings.length-1)];
   for(let i=0;i<N;i++){
     let a=i*TAU/N;
     let x=Math.cos(a),z=Math.sin(a);
     let radius=r*(1+.044*Math.cos(a*24)+.023*Math.cos(a*6)+.019*Math.sin(2*a+.4*j));
     let fold=j<6?.003:.0171*Math.cos(24*a)*(1-smooth(10,13,j));
     let mouth=smooth(9,13,j);
     const p=v(radius*x*(1+mouth*.37),y+fold,radius*z*(1.-.63*mouth));
     norm.set((by-ay)*x,ar-br,(by-ay)*z).normalize();
     B.vertex(p,norm,white,0,j/(rings.length-1),0,.413);
   }
   if(j)B.join(d-N,N);
 }
 fingers(B,detail,R);
 // The bright fragments on a few tentacle heads are captured food.
 for(let j=0;j<(detail?13:2);j++){
   const a=TAU*R(),r=R(.4,.87);
   B.oval(v(Math.cos(a)*r,.075,Math.sin(a)*r),v(.045,.039,.064),white,2,R(),6,5);
 }
 return B.make();
}
const crownVertex=common+lens+`
 attribute vec4 life,cup;
 uniform vec3 cushion[24];
 uniform float touched;
 attribute vec3 aCol;
 varying vec3 P,N,local;
 varying vec4 detail;
 varying vec3 filament;
 varying float closeUp,darkness;
 void main(){
   vec3 root=instanceMatrix[3].xyz;
   bool host=cup.x<.0;
   float seed=abs(cup.x),turn=time*.81+seed*29.;
   vec3 localRoot=root-vec3(1.34,-1.881,1.34);
   float shadowTime=film-255.-46.*(localRoot.x+.064)-localRoot.z*23.;
   float shadow=smoothstep(-.81,.06,shadowTime)*(1.-smoothstep(1.4,3.4,shadowTime));
   float zone=1.-smoothstep(.026,.079,abs(localRoot.z+.21*localRoot.x-.019));
   float tuck=smoothstep(.11,.83,shadowTime-.36*seed)*(1.-smoothstep(3.18+seed,11.7,shadowTime))*zone;
   float provoked=activeTouch.w*(1.-smoothstep(.069,.38,distance(root,activeTouch.xyz)));
   tuck=max(tuck,host?touched:min(1.,provoked));
   float reflex=smoothstep(.926,1.,sin(time*.117+seed*98.1));
   tuck=max(tuck,reflex*.18);
   float open=1.-tuck;
   float caress=smoothstep(.064,.088,localRoot.x)*smoothstep(.031,.054,localRoot.z);
   open*=1.-.09*caress;
   float stretch=(.974+.098*sin(turn*.57)+.226*(1.-day))*mix(.086,1.,open);
   vec3 p=position;
   if(life.x==0.&&life.y<.391)p.y*=cup.y*stretch;
   filament=aCol;
   float stem=clamp(1.+min(0.,position.y),.0,1.);
   float k=life.x==1.?life.y:0.;
   p.xz*=.957+.103*sin(seed*52.+life.w*31.);
   p.y+=k*(.132*sin(seed*65.1+life.w*9.)+.117*cos(seed*19.+life.w*5.));
   float relative=k*k*sin(turn*.84-.137*aCol.z+life.w*9.57);
   p.xz+=k*.104*vec2(cos(life.w*61.+turn*.73),sin(seed*39.+life.w*19.));
   vec3 flow=current(root+position*.008,time,surge);
   float elastic=k*(.37+.63*k);
   p.xz*=mix(1.,.56+.44*open,stem);
   p.y+=cup.y*stretch;
   p.xz+=.41*cup.zw*stem;
   p.xz+=stem*stem*vec2(.32*sin(seed*21.+time*.46),.39*cos(seed*21.+time*.374));
   p.xz+=flow.xz*(.35+.35*cos(turn))*(stem*stem)*open;
   p.y-=.068*length(flow)*stem*open;
   if(life.x==1.){
     vec3 curl=-normalize(position+.00001)*pow(k,1.6)*tuck*.21;
     p+=curl;
     p.y-=position.y*(.63*tuck-.19*(1.-day));
     p.xz+=elastic*(flow.xz*.62+vec2(.131*sin(1.24*turn+life.w*6.28),.082*cos(time*2.04+position.x*2.6)));
   }
   // The tenant's toes and the tips that support them share a position.
   // Blend the load back down each stalk, keeping the end cap rounded.
   if(host&&life.x==1.&&life.z>=0.)p=mix(p,position+cushion[int(life.z+.5)],k*k*k);
   P=(instanceMatrix*vec4(p,1.)).xyz;
   vec3 newN=normal;
   if(life.x==1.){
     vec2 xz=vec2(-normal.z,normal.x);
     newN.xz+=.211*xz*relative;
     newN.y-=.12*k*dot(flow.xz,newN.xz);
   }else if(life.x==0.&&life.y<.39)newN.y/=max(.3,cup.y*stretch);
   N=normalize(mat3(instanceMatrix)*newN);
   local=position;
   detail=vec4(life.x,life.y,seed,life.w);
   closeUp=open;darkness=shadow;
   gl_Position=projectWet(P);
 }`;
const crownMat=common+marine+`
 varying vec3 P,N,local;
 varying vec4 detail;
 varying vec3 filament;
 varying float closeUp,darkness;
 void main(){
   vec3 n=normalize(N),V=normalize(cameraPosition-P);
   n=faceforward(n,-V,n);
   float rim=pow(sat(1.-dot(n,V)),1.62);
   float seed=detail.z,h=detail.y,angle=atan(local.z,local.x);
   // Track the cell layer around the soft tissue. UVs remain fixed
   // through changes of length and through retraction into the cup.
   vec2 field=vec2(local.x-.634*local.z,local.y+.231*local.x-.331*local.z);
   vec4 cells=texture2D(stone,.613*field+seed);
   vec4 small=texture2D(stone,field*.192+.619*seed);
   vec4 mucus=texture2D(stone,field*1.33+detail.w+seed);
   float dist=length(local.xz);
   float view=sat(dot(V,n));
   vec3 root=vec3(.026,.013,.018);
   vec3 stalk=mix(vec3(.393,.051,.037),vec3(.154,.037,.119),smoothstep(.37,.76,seed+.16*small.b));
   vec3 sunburst=mix(vec3(1.08,.177,.053),vec3(.986,.471,.124),seed);
   vec3 mint=mix(vec3(.041,.362,.276),vec3(.393,.807,.424),seed);
   vec3 c,core=vec3(0.);
   float thin=.24;
   float vein=.5+.5*cos(24.*angle+.407*sin(3.5*dist)+1.27*(cells.r-.5));
   float fold=vein*vein*vein;
   float bar=.5+.5*cos(48.*angle+.93*dist+small.r);
   float mouth=0.;
   float occlusion=1.,surface=.06;
   float chalk=smoothstep(.625,.828,.42*small.g+.58*cells.b+.137*mucus.g);
   if(detail.x<.5){
     c=mix(root,stalk*1.13,smoothstep(-1.,-.19,local.y));
     c*=.463+.31*fold+.36*cells.b+.244*small.g;
     float top=smoothstep(.378,.513,h);
     float flare=1.-smoothstep(.237,.454,dist-.054*fold);
     vec3 disc=mix(vec3(.177,.014,.042),sunburst,.12+.551*fold+.13*bar);
     disc=mix(disc,mint*1.39,flare);
     disc+=vec3(.439,.193,.064)*vein*vein*chalk;
     mouth=smoothstep(.781,.921,h);
     c=mix(c,disc,top)*(1.-.988*mouth);
     c*=.67+.479*cells.g+.247*small.r;
     c+=.052*rim*sunburst;
     occlusion=.24+.76*smoothstep(.027,.491,h);
     thin=.412;
     core=stalk*.3;
   }else if(detail.x<1.5){
     float tip=smoothstep(.676,.917,h+.084*(detail.w-.57)+.136*(small.r-.52)+.041*(cells.g-.5));
     float green=smoothstep(.59,.88,.421*detail.w+.59*seed+.097*sin(2.*filament.z+seed*12.7)+.174*small.r);
     vec3 head=mix(sunburst*1.11,mint,green);
     float line=.5+.5*cos(11.*atan(filament.y,filament.x)+small.r*1.13+.4*h);
     float ref=.5+.5*sin(54.2*h+3.731*small.g);
     vec3 stem=mix(stalk,vec3(.767,.116,.035),.273+.311*h);
     vec3 inner=mix(stem,head,tip);
     inner*=.716+.279*small.r+.276*cells.g+.126*(line-.5)+.09*(ref-.5);
     // A thinner wall glows at grazing incidence. The coloured
     // endoderm and cream bands remain visible on the face.
     float shell=pow(1.-view,1.04);
     float fleck=smoothstep(.712,.848,cells.b+.249*mucus.g);
     float pollen=smoothstep(.729,.906,mucus.a*.56+.65*cells.r);
     c=mix(inner,head*(.86+shell*.53),(.52*shell+.123*line)*(.44+.56*tip));
     c+=vec3(.364,.219,.084)*chalk*mix(.207,.799,h);
     c+=vec3(.634,.635,.476)*fleck*(.077+.76*tip)*(.397+.603*line);
     c+=vec3(.261,.121,.062)*pollen*.421;
     c*=.79+.234*cells.b+.172*small.g;
     c=mix(c,vec3(1.029,.841,.563),.068*shell+.131*tip*fleck);
     core=mix(inner*.304,head*.739,tip)*(.817+.421*shell);
     occlusion=.25+.71*smoothstep(.0,.96,h);
     thin=.596+.36*shell;
     surface=.093+.18*tip;
   }else{
     c=mix(vec3(.749,.512,.177),vec3(.967,.98,.699),detail.w)*(.664+.731*cells.b);
   }
   n=normalize(n+.133*(cells.rgb-.5)+.081*(mucus.bgr-.5));
   float scatter=.34+.66*pow(sat(dot(-V,sun)),3.);
   float gloss=pow(sat(dot(n,normalize(sun+V))),57.);
   float shadow=1.-.819*darkness;
   vec3 light=illumination(P,n,occlusion,thin)*shadow;
   light+=day*vec3(.218,.181,.138)*scatter*(thin+rim)*(.41+.59*closeUp)*shadow;
   float bleed=smoothstep(.14,.912,h);
   vec3 radiance=c*light*vec3(.71,.798,.686)*(.859+.143*small.r);
   radiance+=core*day*shadow*(.086+.112*rim+.1*scatter)*bleed;
   radiance*=mix(.381,1.,smoothstep(.0,.81,h));
   radiance+=day*shadow*vec3(1.,.94,.89)*surface*(.7*gloss+.078*rim)*(.17+.89*occlusion);
   radiance+=c*vec3(.09,.362,.293)*(1.-day)*(.21+.79*h);
   gl_FragColor=oceanColor(radiance,P);
 }`;

export function forest(w){
 const R=rng(879),B=new MeshBatch();
 const colony=new T.Group();w.land.add(colony);
 const mat=new T.ShaderMaterial({uniforms:{...w.U},vertexShader:crownVertex,fragmentShader:crownMat,side:T.DoubleSide});
 const count=68,prim=new T.InstancedMesh(polyp(true),mat,count),simple=new T.InstancedMesh(polyp(false),mat,count);
 colony.add(prim,simple);prim.frustumCulled=simple.frustumCulled=false;
 prim.name='Flowerpot colony';simple.name='Distant corallites';
 let meta=new T.InstancedBufferAttribute(new Float32Array(4*count),4);
 prim.geometry.setAttribute('cup',meta);simple.geometry.setAttribute('cup',meta);
 let mat4=new T.Matrix4(),q=new T.Quaternion(),next=new T.Quaternion();
 const lime=col(0xbe6250),cream=col(0xe6b490),septa=col(0x733c63),pink=col(0xaf6361);
 B.oval(location.clone().add(v(0,.002,0)),v(.099,.031,.086),col(0x532640),4,.36,43,22);
 let points=[];
 for(let i=0;i<count;i++){
   let a=i*2.398+R(-.069,.069),r=Math.sqrt(i/count);
   let dx=Math.cos(a)*r,dz=Math.sin(a)*r;
   const x=dx*.092,y=.038-.026*r*r,z=dz*.083;
   const axis=v(.35*dx,1,.38*dz).normalize();
   const p=location.clone().add(v(x,y,z));
   let root=p.clone().addScaledVector(axis,.0017),start=p.clone().addScaledVector(axis,-.025);
   let radius=R(.00736,.00904),length=R(3.39,5.18);
   if(x>.009&&x<.042&&z>.012&&z<.05)length=5.26;
   points.push({p:root,axis,x,y,z,radius,length});
   B.tube([start,p,root,root.clone().addScaledVector(axis,.003)], [radius*1.61,radius*1.126,radius*1.09,radius*.97],septa,lime,6,0,15,R());
   q.setFromUnitVectors(up,axis);
   for(let i=0;i<15;i++){
     let az=i*TAU/15;
     let dir=v(Math.cos(az),0,Math.sin(az)).applyQuaternion(q).multiplyScalar(radius*.97);
     const s=root.clone().add(dir).addScaledVector(axis,R(.0027,.0048));
     B.tube([p.clone().addScaledVector(dir,1.03).addScaledVector(axis,-.007),p.clone().add(dir),s,s.clone().addScaledVector(dir,-.23)],
       [.0029,.00221,.0014,.00074],septa,cream,6,0,5,R());
   }
   q.multiply(next.setFromAxisAngle(up,R(0,TAU)));
   mat4.compose(root,q,v(radius,radius,radius));
   prim.setMatrixAt(i,mat4);simple.setMatrixAt(i,mat4);
   meta.setXYZW(i,R(),length,dx,dz);
 }
 const home=roost(prim,3,location);
 const skeleton=put(colony,B.make(),colonyShader(w.U),'Fluted coral skeleton');
 // The white speck that leads the camera into the colony.
 const m=new MeshBatch();
 m.oval(v(),v(.00131,.00179,.00094),cream,7,0,10,9);
 const grain=put(w.mist,m.make(),colonyShader(w.U),'Settling aragonite');
 const path=[
 [217,2.206,-1.48,2.733],[223,1.789,-1.581,2.06],[225,1.624,-1.592,1.923],[229,1.483,-1.68,1.739],
 [232,1.438,-1.703,1.611],[236,1.387,-1.735,1.49],[241,1.353,-1.77,1.39],
 [245,1.34,-1.787,1.361],[250,1.326,-1.795,1.353],[255,1.328,-1.811,1.346],[265,1.331,-1.837,1.343]];
 function update(t,e){
   let d=w.camera.position.distanceToSquared(location);
   let near=d<1.39||t>230&&t<294&&w.roam<.25;
   prim.visible=near;simple.visible=!near;skeleton.visible=near||d<17;
   grain.visible=t>=217&&t<266;
   if(grain.visible){
     grain.position.set(...key(t,path));
     grain.position.x+=.0015*Math.sin(e*1.79);
     grain.position.y+=.0017*Math.cos(e*1.23);
     grain.rotation.set(e*1.51,e*.7,.51);
   }
 }
 return {update,points,grain,prim,simple,home};
}
