import * as T from 'three';
import {v,up,forward,col,put,unit,TAU,PI,smooth,gate,clamp,mix,rng} from './base.js';
import {MeshBatch,colonyShader} from './tissue.js';
import {common,marine,lens} from './light.js';

// A small local heightfield, sampled from the side of the arch, gives each
// arm its own route around the shape of the rock.
function contour(w){
 const N=62,ys=-3.682,zs=2.367,u=.0126,A=new Float32Array(N*N);
 for(let i=0;i<N;i++)for(let j=0;j<N;j++){
   let y=ys+i*u,z=zs+j*u,x=-.881;
   for(let k=0;k<59;k++){
     let d=w.reef.distance(x,y,z);if(d<.003||x< -1.783)break;
     x-=clamp(d*.8,.005,.113);
   }A[i*N+j]=x;
 }
 return (y,z)=>{
   let p=clamp((y-ys)/u,.001,N-1.001),q=clamp((z-zs)/u,.001,N-1.001);
   let a=p|0,b=q|0,k=a*N+b;
   return mix(mix(A[k],A[k+1],q-b),mix(A[k+N],A[k+N+1],q-b),p-a);
 };
}

function armature(w){
 const shell=new MeshBatch(),soft=new MeshBatch(),R=rng(46);
 const white=col(0xffd7ad),black=col(0x401824),orange=col(0xce5428),tan=col(0xbc9553),rind=col(0x6a352b);
 const eq=new T.Quaternion().setFromUnitVectors(up,forward);
 shell.oval(v(),v(.016,.047,.046),rind,4,.72,36,18);
 // Radial plates meet at the central disc.
 for(let k=0;k<5;k++){
   let a=TAU*k/5;
   for(let i=0;i<6;i++){
     let d=i*.0068;
     const h=Math.sin(a)*d,g=Math.cos(a)*d;
     shell.oval(v(.015-i*.0004,h,g),v(.0021,.005,.005),i%2?orange:tan,6,.43,9,6);
   }
 }
 for(let k=0;k<195;k++){
   const a=TAU*R(),rad=Math.sqrt(R())*.047;
   let p=v(.0151*Math.sqrt(Math.max(0,1-(rad/.047)**2)),Math.sin(a)*rad,Math.cos(a)*rad);
   shell.oval(p,v(.0017,.0019,.0018),R()>.58?white:black,6,.81,6,4);
 }
 const ring=new MeshBatch();
 ring.tube([v(0,-.63,0),v(0,-.39,0),v(0,.07,0),v(0,.35,0),v(0,.57,0)],
  [.761,.93,1,.93,.71],rind,white,0,0,11,.31);
 for(let s of [-1,1])for(let j=0;j<4;j++){
   let a=.087+.56*j,tip=v(Math.cos(a),.41,Math.sin(a)*s);
   ring.tube([v(.34,0,.28*s),tip,tip.clone().multiplyScalar(1.64).add(v(0,.13,0))],[.21,.144,.017],
     black,white,1,0,5,.43);
 }
 const opts={uniforms:w.U,side:T.DoubleSide,vertexShader:common+lens+`
  attribute vec4 life;
  varying vec3 P,N,hue;
  varying vec4 meta;
  void main(){
    hue=instanceColor;meta=life;
    P=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
    N=normalize(mat3(modelMatrix*instanceMatrix)*normal);
    gl_Position=projectWet(P);
  }`,fragmentShader:common+marine+`
  varying vec3 P,N,hue;
  varying vec4 meta;
  void main(){
    vec3 n=normalize(N),V=normalize(cameraPosition-P);
    n=faceforward(n,-V,n);
    float r=pow(1.-abs(dot(n,V)),2.);
    vec3 c=hue;
    float grit=texture2D(stone,P.yz*9.).b;
    c*=.54+.47*grit+.41*smoothstep(.16,.47,meta.y);
    c=mix(c,vec3(.93,.63,.36),smoothstep(.7,1.,meta.y)*meta.x);
    vec3 light=illumination(P,n,.91,.31)+vec3(.096,.234,.39)*(.31+.69*max(.0,n.x));
    gl_FragColor=oceanColor(c*light+vec3(.021,.046,.061)*r,P);
  }`};
 const cluster=new T.Group();w.fauna.add(cluster);
 const disc=put(cluster,shell.make(),colonyShader(w.U),'Ophiuroid');
 const N=31,legs=new T.InstancedMesh(ring.make(),new T.ShaderMaterial(opts),5*N);
 cluster.add(legs);legs.frustumCulled=false;
 for(let i=0;i<5;i++)for(let j=0;j<N;j++){
   const paint=(j+2*i)%6<3?(j%2?black:rind):(j%3?white:orange);
   legs.setColorAt(i*N+j,paint.clone().multiplyScalar(R(.74,1.39)));
 }
 const place=contour(w),M=new T.Matrix4(),rot=new T.Quaternion(),s=v(),p=v(),prev=v(),tip=v(),mid=v(),axis=v();
 function update(t,e){
   const day=w.U.day.value;
   let rise=gate(t,406,421,438,461);
   if(t<380||t>547)rise=1.-smooth(.03,.31,day);
   const phase=smooth(-.4,.97,rise),y=-3.426+.091*rise,z=2.65+.137*rise+.01*Math.sin(e*.73);
   const base=place(y,z);
   disc.position.set(base+.018-.074*(1-rise),y,z);
   cluster.visible=day<.41&&w.camera.position.distanceToSquared(disc.position)<26;
   if(!cluster.visible)return;
   for(let i=0;i<5;i++){
     let a=TAU*i/5+.296+.136*Math.sin(i+e*.57),span=0;
     p.copy(disc.position);
     const reach=gate(t,403+i*1.68,413+i*2.13,440+i,463);
     let emerge=t>=380&&t<545?reach:rise;
     for(let j=0;j<N;j++){
       let u=(j+.5)/N;
       const r=.0126*(1.-.876*Math.pow(u,1.37));
       prev.copy(p);
       let wave=.19*Math.sin(.92*e+5*u+i)+.27*Math.cos(8*u+i*1.39-e*.37);
       let bend=.78*Math.sin(i+u*6.5+.61*e);
       let theta=a+wave+u*bend+(1.-emerge)*u*3.14;
       let ds=(.0132-.006*u)*(.7+.3*emerge);
       p.z+=ds*Math.cos(theta);p.y+=ds*Math.sin(theta);
       let wall=place(p.y,p.z);
       let h=wall+r*(.93+.36*Math.sin(j*.54+e*1.26))-.084*(1.-emerge);
       p.x=clamp(h,prev.x-ds*.92,prev.x+ds*.92);
       p.x+=u*u*.0017*Math.cos(theta+e*1.31);
       axis.subVectors(p,prev);
       s.set(r,Math.max(.0031,axis.length()*1.22),r);
       rot.setFromUnitVectors(up,axis.normalize());
       mid.lerpVectors(prev,p,.5);
       legs.setMatrixAt(i*N+j,M.compose(mid,rot,s));
     }
   }
   legs.instanceMatrix.needsUpdate=true;
 }
 return {disc,update};
}

// A patch of night-feeding cup corals. They open independently of the
// fluorescent tissue in the adjacent anemone and respond to manual daylight.
function cups(w){
 const R=rng(628),B=new MeshBatch(),fixed=new MeshBatch();
 const opening=v(-1.383,-3.23,2.917);
 const red=col(0xd83212),ivory=col(0xfcd786),yellow=col(0xffb924);
 let a=v(),dir=v(),radius=v(),roll=new T.Quaternion();
 const sockets=[];
 for(let j=0;j<24;j++){
    const l=Math.sqrt(j/24),t=2.4*j;
    let o=v(-.621,-3.237+.061*l*Math.sin(t),2.914+.108*l*Math.cos(t));
    let hit=w.reef.site(o,v(-1,0,0));if(!hit||hit.p.x<-1.714)continue;
    let n=hit.n.clone();if(n.x<0)n.negate();
    n.lerp(forward,.61).normalize();
    const p=hit.p,h=R(.017,.044),r=R(.008,.016);
    const mouth=p.clone().addScaledVector(n,h);
    sockets.push(mouth);
    fixed.tube([p.clone().addScaledVector(n,-.011),p,mouth.clone().addScaledVector(n,-.009),mouth],
      [r,r*1.24,r*.91,r],red,yellow,6,0,14,R());
    fixed.oval(mouth,v(r*.93,.003,r*.93),red,6,.32,14,6,roll.setFromUnitVectors(up,n));
    for(let i=0;i<17;i++){
      let ang=i*TAU/17,seed=R();
      let offset=v(0,Math.sin(ang),Math.cos(ang)).applyQuaternion(roll.setFromUnitVectors(forward,n));
      let path=[],width=[];
      for(let j=0;j<=8;j++){
        const u=j/8;
        path.push(mouth.clone().addScaledVector(offset,r*(.71+.87*u)).addScaledVector(n,.002+r*(1.6+.83*seed)*u));
        width.push(r*(.16-.096*u+.096*smooth(.67,.91,u))*(j===8?.26:1));
      }
      B.tube(path,width,yellow,ivory,3,r*.48,7,seed);
      for(let k=B.count-63;k<B.count;k++){
        B.form[4*k+2]=sockets.length-1;B.form[4*k+3]=seed;
      }
    }
 }
 const group=new T.Group();w.land.add(group);
 put(group,fixed.make(),colonyShader(w.U),'Night cups');
 const mat=colonyShader(w.U);
 mat.uniforms={...w.U,sites:unit(sockets)};
 mat.vertexShader=mat.vertexShader.replace('attribute vec3 aCol;',`uniform vec3 sites[24];
 attribute vec3 aCol;`).replace('if(life.z>.00001){',`{
  float awake=smoothstep(.0,1.,(1.-day)*1.28-.26*life.w);
  if(film>380.&&film<452.)awake*=smoothstep(418.+life.w*2.6,433.+life.w*2.4,film);
  q=mix(sites[int(life.z)],q,.106+.894*awake);
 }
 if(life.z>=0.){`).replaceAll('life.z*','(.009*life.y*life.y)*');
 while(sockets.length<24)sockets.push(opening);
 put(group,B.make(),mat,'Feeding tentacles');
 return {sockets,update(){group.visible=w.camera.position.distanceToSquared(opening)<14}};
}
export function nocturne(w){
 const star=armature(w),polyps=cups(w);
 function update(t,e){
   star.update(t,e);polyps.update(t,e);
 }
 return {star,polyps,update};
}
