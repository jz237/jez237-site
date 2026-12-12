import * as T from 'three';
import {v,up,col,put,clamp,PI,TAU,rng,unit,smooth,gate,key,blendAlpha} from './base.js';
import {MeshBatch,colonyShader} from './tissue.js';
import {common,marine,lens} from './light.js';

const location=v(1.34,-1.881,1.34);
function polyp(detail){
 const R=rng(203),pink=col(0xf48a93),amber=col(0xffb975),gold=col(0xf5c74e),honey=col(0x93554e),white=col(0xfff3b6);
 const B=new MeshBatch();
 // Coordinates measured in crown radii. A hollow, pleated oral disc is
 // built from the edge in. Carry the folds down into the mouth.
 const rings=[
   [-1.03,.61],[-.89,.56],[-.71,.49],[-.48,.41],[-.28,.409],[-.14,.47],
   [-.052,.64],[.002,.713],[.065,.57],[.077,.436],[.103,.35],[.196,.234],[.181,.181],[.079,.138],[.025,.095],[.021,.0]
 ];
 const N=detail?96:24,norm=v();
 for(let j=0;j<rings.length;j++){
   let d=B.count;
   let [y,r]=rings[j];
   let [ay,ar]=rings[Math.max(j-1,0)],[by,br]=rings[Math.min(j+1,rings.length-1)];
   for(let i=0;i<N;i++){
     let a=i*TAU/N;
     let x=Math.cos(a),z=Math.sin(a);
     let radius=r*(1+.047*Math.cos(a*24)+.031*Math.cos(a*6));
     let fold=j<6?.001:.022*Math.cos(24*a)*(1-smooth(10,13,j));
     let mouth=smooth(9,13,j);
     const p=v(radius*x*(1+mouth*.24),y+fold,radius*z*(1.-.63*mouth));
     norm.set((by-ay)*x,ar-br,(by-ay)*z).normalize();
     B.vertex(p,norm,white,0,j/(rings.length-1),0,.413);
   }
   if(j)B.join(d-N,N);
 }
 const count=detail?24:14;
 for(let i=0;i<count;i++){
   const a=i*TAU/count;
   let stalk=R(.83,1.68),away=R(.613,1.062),curl=R(-.38,.38);
   let path=[],radius=[];
   let size=R(.077,.124),s=R();
   const steps=detail?16:5;
   for(let j=0;j<=steps;j++){
     let h=detail?(j<13?.924*j/13:.924+.076*(j-13)/3):j/steps,ang=a+curl*h*h+.056*Math.sin(s*6.+h*3.14);
     let r=.527+away*(1.52*h-.42*h*h)+.095*Math.sin(4.4*h+a+.76*s);
     let y=.005+stalk*h+.13*Math.sin(h*2.39+1.24*s);
     let q=v(Math.cos(ang)*r,y,Math.sin(ang)*r);
     path.push(q);radius.push(size*(1.17-.37*h+.44*Math.exp(-(((h-.90)/.149)**2)))*(j===steps?.03:detail&&j===15?.68:detail&&j===14?.92:1));
   }
   B.tube(path,radius,honey,white,1,0,detail?7:4,s);
 }
 // The bright fragments on a few tentacle heads are captured food.
 for(let j=0;j<(detail?13:2);j++){
   const a=TAU*R(),r=R(.4,.87);
   B.oval(v(Math.cos(a)*r,.075,Math.sin(a)*r),v(.045,.039,.064),white,2,R(),6,5);
 }
 return B.make();
}
const crownVertex=common+lens+`
 attribute vec4 life,cup;
 varying vec3 P,N,local;
 varying vec4 detail;
 varying float closeUp,darkness;
 void main(){
   vec3 root=instanceMatrix[3].xyz;
   float seed=cup.x,turn=time*.81+seed*29.;
   vec3 localRoot=root-vec3(1.34,-1.881,1.34);
   float shadowTime=film-255.-46.*(localRoot.x+.064)-localRoot.z*23.;
   float shadow=smoothstep(-.81,.06,shadowTime)*(1.-smoothstep(1.4,3.4,shadowTime));
   float zone=1.-smoothstep(.026,.079,abs(localRoot.z+.21*localRoot.x-.019));
   float tuck=smoothstep(.11,.83,shadowTime-.36*seed)*(1.-smoothstep(3.18+seed,11.7,shadowTime))*zone;
   float provoked=activeTouch.w*(1.-smoothstep(.069,.38,distance(root,activeTouch.xyz)));
   tuck=max(tuck,min(1.,provoked));
   float reflex=smoothstep(.926,1.,sin(time*.117+seed*98.1));
   tuck=max(tuck,reflex*.18);
   float open=1.-tuck;
   float stretch=(.974+.098*sin(turn*.57)+.226*(1.-day))*mix(.086,1.,open);
   vec3 p=position;
   if(life.x==0.)p.y*=p.y<-.001?cup.y*stretch:1.;
   float stem=clamp(1.+min(0.,position.y),.0,1.);
   float k=life.x==1.?life.y:0.;
   p.xz*=.89+.17*sin(seed*52.+life.w*31.);
   p.y+=k*(.093*sin(seed*65.1+life.w*9.)+.17*cos(seed*19.+life.w*5.));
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
     p.xz+=elastic*(flow.xz*.62+vec2(.263*sin(1.24*turn+life.w*6.28),.126*cos(time*2.04+position.x*2.6)));
   }
   P=(instanceMatrix*vec4(p,1.)).xyz;
   N=normalize(mat3(instanceMatrix)*normal);
   local=position;
   detail=vec4(life.x,life.y,seed,life.w);
   closeUp=open;darkness=shadow;
   gl_Position=projectWet(P);
 }`;
const crownMat=common+marine+`
 varying vec3 P,N,local;
 varying vec4 detail;
 varying float closeUp,darkness;
 void main(){
   vec3 n=normalize(N),V=normalize(cameraPosition-P);
   n=faceforward(n,-V,n);
   float rim=pow(sat(1.-dot(n,V)),1.62);
   float seed=detail.z,h=detail.y,angle=atan(local.z,local.x);
   float grain=texture2D(stone,local.xz*.171+local.y*.221+seed).b;
   float freckles=texture2D(stone,local.xy*.043+local.z*.055+seed).a;
   float veining=texture2D(stone,vec2(angle*.032,local.y*.038)+seed).g;
   vec3 root=vec3(.029,.024,.049);
   vec3 stalk=mix(vec3(.62,.042,.063),vec3(.16,.052,.231),smoothstep(.48,.85,seed));
   vec3 sunburst=mix(vec3(1.36,.241,.014),vec3(1.42,.52,.12),seed);
   vec3 mint=mix(vec3(.026,.586,.46),vec3(.34,1.241,.672),seed);
   vec3 c;float thin=.24;
   float dist=length(local.xz);
   float fold=pow(.5+.5*cos(24.*angle+.42*sin(4.*dist)),3.);
   float bar=.5+.5*cos(48.*angle+.93*dist);
   float mouth=0.;
   float occlusion=1.;
   if(detail.x<.5){
     c=mix(root,stalk*1.56,smoothstep(-1.,.01,local.y));
     c*=.58+.17*fold+.24*grain+.165*veining;
     float top=smoothstep(.387,.569,h);
     vec3 disc=mix(vec3(.19,.022,.116),sunburst,.24+.51*fold+.19*bar);
     disc=mix(mint,disc,smoothstep(.2,.36,dist));
     mouth=smoothstep(.71,.877,h);
     c=mix(c,disc,top)*(1.-.986*mouth);
     c+=.11*rim*sunburst;
     occlusion=.33+.65*smoothstep(.006,.632,h);
     thin=.39;
   }else if(detail.x<1.5){
     float calf=smoothstep(.61,.947,h+.167*(detail.w-.51));
     c=mix(stalk,vec3(1.17,.173,.055),.19+.62*h);
     vec3 head=mix(sunburst,mint,smoothstep(.27,.94,detail.w+.16*seed));
     c=mix(c,head,calf);
     c*=.65+.43*grain+.14*freckles;
     c*=.41+.47*veining+.27*bar;
     c+=vec3(.21,.13,.03)*smoothstep(.76,.88,grain)*h;
     c+=head*rim*(.085+.13*calf);
     occlusion=.47+.53*h;
     thin=.92;
   }else{
     c=mix(vec3(.79,.63,.132),vec3(1.27,1.12,.734),detail.w);
   }
   float scatter=.33+.67*pow(sat(dot(-V,sun)),2.);
   float gloss=pow(sat(dot(n,normalize(sun+V))),29.);
   float shadow=1.-.87*darkness;
   vec3 light=illumination(P,n,occlusion,thin)*shadow;
   light+=day*vec3(.27,.209,.17)*scatter*(thin+rim)*(.26+.74*closeUp)*shadow;
   float chroma=.836+.164*cos(local.z*8.7+seed*17.4);
   vec3 radiance=c*light*vec3(.81,.896,.74)*(.76+.24*chroma);
   radiance*=mix(.42,1.,smoothstep(.0,.83,h));
   radiance+=day*(.003+shadow*gloss*.17)*vec3(1.,.94,.89);
   radiance+=c*vec3(.096,.39,.31)*(1.-day)*(.17+.83*h);
   gl_FragColor=oceanColor(radiance,P);
 }`;

export function forest(w){
 const R=rng(879),B=new MeshBatch();
 const colony=new T.Group();w.land.add(colony);
 const mat=new T.ShaderMaterial({uniforms:w.U,vertexShader:crownVertex,fragmentShader:crownMat,side:T.DoubleSide});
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
 return {update,points,grain,prim,simple};
}
