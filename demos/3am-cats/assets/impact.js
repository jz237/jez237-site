// Impact, in metres and seconds. Drop vertical rays through the water
// inside the last pose of the glass. These columns, not an unrelated
// billboard, spread out into a low film on the boards. The swept front
// and droplets are an analytic approximation, not a fluid solver.
import * as T from './three.module.min.js';
import {vec,mesh,step,clamp,mix,sin,cos,PI} from './shapes.js';
import {polishGLSL,reflectionFields} from './polish.js';
const strips=192,rings=22,crest=12,pitch=rings*2+1,TAU=PI*2,G=9.81;
function columns(frame,rays){
  const {root,level,normal,floor}=frame;
  const inv=root.quaternion.clone().invert();
  const vertical=vec(0,1,0).applyQuaternion(inv);
  const anchor=vec(0,-.0277,0).applyQuaternion(root.quaternion);
  const origin=root.position.y-floor,point=vec();
  const slope=.066225166,c=vertical.x**2+vertical.z**2-(vertical.y*slope)**2;
  const plane=normal.y*level,cosine=normal.dot(vertical);
  let lo,hi;
  function span(x,z){
    point.set(x,-origin,z).applyQuaternion(inv);point.y+=.076;
    const r=.03632+slope*point.y;
    const k=vertical.x*point.x+vertical.z*point.z-vertical.y*slope*r;
    const test=k*k-c*(point.x**2+point.z**2-r*r);
    if(test<0)return false;
    const b=Math.sqrt(test);
    lo=Math.max((-k-b)/c,(.011-point.y)/vertical.y);
    hi=Math.min((-k+b)/c,(plane-normal.dot(point))/cosine);
    return hi>=lo;
  }
  for(const q of rays){
    let r=0,max=.182;
    const scan=d=>span(anchor.x+q.x*d,anchor.z+q.z*d);
    for(let j=0;j<19;j++){
      const m=.5*(r+max);
      if(scan(m))r=m;else max=m;
    }
    q.startX=anchor.x;q.startZ=anchor.z;q.length=r;
    for(let j=0;j<=rings;j++){
      const u=1-(1-j/rings)**1.47;
      scan(r*u);
      q.core.push({u,lo,hi});
    }
  }
}

// Momentum is biased toward the side that fell first. An uneven rim
// throws ligaments; the first free bead leaves on the rim's tangent.
function spoke(i){
  const a=TAU*i/strips,x=cos(a),z=sin(a);
  const lobe=.5+.5*sin(14*a+2.1*cos(3*a)+.35*sin(22*a));
  const fold=.5+.5*sin(9*a+3.87*sin(5*a)+.86*sin(17*a));
  const push=.6-.35*x-.227*z;
  const high=.45+.23*push+.47*fold**2+.70*lobe**4;
  const edge=.893+.054*cos(3*a+1.1)+.032*sin(6*a-.8)+.023*cos(11*a);
  return {x,z,a,high,edge,fold,lobe,push,delay:.003+.011*(1.-push)+.004*fold,core:[]};
}
function crown(q,t,h,at){
  const {a,x,z,lobe,fold,high,delay,push,edge}=q;
  const dt=Math.max(0,t-delay);
  const ht=Math.max(0,dt*(high-G*.5*dt));
  const lip=1.04-.28*h+.55*h*h;
  const run=(.19+.29*push+.24*lobe)*dt;
  const toe=.63+.055*fold+.023*sin(19*a+.3);
  const s=toe+.10*h-.067*sin(PI*h),r=ht*lip;
  const w=edge*(.094+.452*(1-Math.exp(-3.1*t)));
  const d=edge*(.051+.189*(1-Math.exp(-3.62*t)));
  const streak=h*h*run;
  const u=step(0,.044,t);
  at.set(x*(w*s+streak)-.014*u+.011*u*sin(6*a)*h,
    h*r*(.96+.05*cos(h*7.1+17*a))+.00066,
    z*(d*s+streak*.63)-.010*u+.009*u*cos(a*4)*h);
  return ht;
}
function cloth(){
  const count=strips*(pitch+crest+1);
  const p=new T.Float32BufferAttribute(count*3,3).setUsage(T.DynamicDrawUsage);
  const skin=new T.Float32BufferAttribute(count,1).setUsage(T.DynamicDrawUsage);
  const g=new T.BufferGeometry(),indices=[];
  function ring(first,width){
    for(let i=0;i<strips;i++)for(let j=0;j<width-1;j++){
      const a=first+i*width+j,b=first+((i+1)%strips)*width+j;
      indices.push(a,b,a+1,b,b+1,a+1);
    }
  }
  ring(0,pitch);ring(strips*pitch,crest+1);
  g.setAttribute('position',p);g.setAttribute('body',skin);g.setIndex(indices);
  return {p,skin,g};
}

const optics=`
  uniform float embers,exposure;
  ${polishGLSL}
  varying vec3 N,at;
  vec3 reflected(vec3 v,float rough){
    float f=max(0.,dot(v,normalize(vec3(3.07,.555,-2.55)-at)));
    float lamp=max(0.,dot(v,normalize(vec3(-3.14,1.22,1.55)-at)));
    float sky=max(0.,dot(v,normalize(vec3(3.79,1.9,3.05)-at)));
    return environmentAt(at,v,rough,true)
      +vec3(.69,.84,1.)*(.26*pow(sky,11.)+1.28*pow(sky,53.))
      +vec3(1.,.59,.252)*(.66*pow(f,24.)*embers+1.42*pow(f,124.)+1.28*pow(lamp,81.))
      +vec3(.088,.106,.14)*smoothstep(.04,.86,v.y);
  }`;
const pourVS=`
  varying vec3 N,at;
  varying float amount;
  attribute float body;
  void main(){
    at=(modelMatrix*vec4(position,1.)).xyz;
    N=normal;amount=body;
    gl_Position=projectionMatrix*viewMatrix*vec4(at,1.);
  }`;
const pourFS=`
  ${optics}
  varying float amount;
  uniform sampler2D room;
  uniform vec2 corner,span;
  uniform float radius;
  void main(){
    if(amount<.002||dot(N,N)<.0001)discard;
    vec3 v=normalize(cameraPosition-at),n=normalize(N);
    if(dot(n,v)<0.)n=-n;
    float c=clamp(dot(n,v),0.,1.);
    vec3 transmitted=refract(-v,n,.75019);
    vec2 bend=(mat3(viewMatrix)*(transmitted+v)).xy*radius*(.028+.139*amount);
    vec2 p=(gl_FragCoord.xy-corner+bend)/span;
    float crop=1.-smoothstep(.43,.50,max(abs(p.x-.5),abs(p.y-.5)));
    vec3 through=texture2D(room,clamp(p,.002,.998)).rgb;
    through=mix(environmentAt(at,transmitted,.75,true),through,crop);
    through*=vec3(.848,.963,.994)+.05*c;
    vec3 sky=reflected(reflect(-v,n),.43);
    float fr=.023+.947*pow(1.-c,4.37);
    vec3 color=sqrt(mix(through*through,sky*sky,fr));
    gl_FragColor=vec4(color,smoothstep(.003,.28,amount)*(.841+.159*fr));
  }`;

// Retain the cross-section of the tilted liquid until each column
// strikes the wood. Columns widen together; integrate annular sectors
// and use the remaining bulk volume to set their depth.
export function impact(bits,frame,fields,capture){
  const rays=Array.from({length:strips},(_,i)=>spoke(i));
  const {p,skin,g}=cloth();
  const veil=mesh(bits,g,new T.ShaderMaterial({
    uniforms:fields,vertexShader:pourVS,fragmentShader:pourFS,
    depthWrite:false,transparent:true,side:T.DoubleSide,forceSinglePass:true
  }));
  veil.name='Breaking wave';veil.frustumCulled=false;veil.renderOrder=3;
  veil.visible=false;
  capture(veil,fields,.322,.043);
  const spray=flight(bits,rays);
  const v=vec();
  let key='';
  const state=bits.userData.splash={};
  return (t,w,d,quiet)=>{
    veil.visible=!quiet&&t<.407;
    spray(t,quiet);
    if(!veil.visible)return;
    const code=[frame.normal.x,frame.normal.z,frame.level,frame.root.position.y].join('/');
    if(key!==code){
      for(const q of rays)q.core.length=0;
      columns(frame,rays);key=code;
    }
    const s=step(.0021,.057,t),flat=step(.004,.068,t);
    const drop=t*(3.575+.5*G*t),mass=442.287e-6*(1.-.094*step(.004,.058,t));
    const spread=1.-step(.061,.192,t);
    const rush=Math.min(.026,t)*(1.-step(.024,.191,t));
    let volume=0;
    for(const q of rays){
      const r=q.edge/Math.hypot(q.x/w,q.z/d);
      q.R=mix(q.length,r,s);
      q.X=q.startX*(1.-s)-rush*1.262;
      q.Z=q.startZ*(1.-s)-rush*.928;
      let last=0,previous=0;
      for(let j=0;j<=rings;j++){
        const a=q.core[j],u=a.u;
        a.y=Math.max(0.,a.lo-drop);
        const bed=.01*(1.-u**6)*(1.+.31*sin(q.a*6.+u*19.-52.*t)*u+.67*u*u);
        a.h=mix(a.hi-a.lo,bed,flat);
        if(j>0)volume+=(u*u-last*last)*q.R*q.R*(a.h+previous);
        previous=a.h;last=u;
      }
    }
    volume*=.5*PI/strips;
    const scale=mix(1,mass/volume,step(.0,.0076,t));
    Object.assign(state,{t,volume:volume*scale,scale});

    for(let i=0;i<strips;i++){
      const q=rays[i],x=q.R*q.x,z=q.R*q.z;
      for(let j=0;j<=rings;j++){
        const a=q.core[j],u=a.u,k=i*pitch+j,l=k+2*(rings-j);
        const X=q.X+x*u,Z=q.Z+z*u,h=a.h*scale;
        p.setXYZ(k,X,a.y,Z);p.setXYZ(l,X,a.y+h,Z);
        skin.setX(k,spread*(1.-step(.0,.009,t))*.94);
        skin.setX(l,spread*clamp(.168+17.1*h+.266*u**4));
      }
      for(let j=0;j<=crest;j++){
        const u=j/crest,k=strips*pitch+i*(crest+1)+j;
        const ht=crown(q,t,u,v);
        const neck=.22+.53*q.fold+.49*q.lobe+.135*sin(q.a*23+11*u);
        const tear=step(.028,.145,t)*u*(1.-step(.41,.72,neck));
        p.setXYZ(k,v.x,v.y,v.z);
        skin.setX(k,step(.0,.009,ht)*(.32+.16*u+.06*cos(u*8.))*Math.max(0.,1.-tear*2.8));
      }
    }
    p.needsUpdate=skin.needsUpdate=true;
    g.computeVertexNormals();
  };
}
const dropsVS=`
  varying vec3 N,at;
  void main(){
    mat3 a=mat3(instanceMatrix);
    vec3 len=vec3(dot(a[0],a[0]),dot(a[1],a[1]),dot(a[2],a[2]));
    N=normalize(a*(normal/max(len,vec3(1.e-13))));
    at=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(at,1.);
  }`;
const dropsFS=`
  ${optics}
  void main(){
    vec3 n=normalize(N),e=normalize(cameraPosition-at);
    float c=clamp(dot(n,e),0.,1.);
    vec3 rim=reflected(reflect(-e,n),.47);
    vec3 inside=refract(-e,n,.75018);
    vec3 opposite=n-2.*inside*dot(inside,n);
    vec3 body=reflected(refract(inside,-opposite,1.333),.91);
    float f=.044+.956*pow(1.-c,4.);
    vec3 col=sqrt(mix(body*body,rim*rim,f))+.024*vec3(.7,.89,1.);
    gl_FragColor=vec4(col,clamp(.53+.39*f+.37*length(col),0.,1.));
  }`;

// Elongated drops, emitted at the crest and flattened on first contact.
function flight(bits,rays){
  let seed=12975;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const beads=[],up=vec(0,1,0),track=vec(),temp=vec();
  for(const q of rays){
    const n=q.lobe>.858?3:q.fold>.66?1:rand()<.126?1:0;
    for(let i=0;i<n;i++){
      const delay=q.delay+.014+rand()*.056,from=vec();
      crown(q,delay,1,from);
      crown(q,delay+.0001,1,temp);
      const speed=temp.clone().sub(from).multiplyScalar(10000);
      const extra=.181+.584*rand();
      speed.x+=q.x*extra;speed.z+=q.z*extra;
      speed.y+=.071+.417*rand();
      const duration=(speed.y+Math.sqrt(speed.y**2+2*G*from.y))/G;
      const r=.00057+.00233*rand()**2;
      beads.push({delay,duration,speed,from,r});
    }
  }
  const drops=new T.InstancedMesh(new T.SphereGeometry(1,10,7),new T.ShaderMaterial({
    uniforms:reflectionFields,vertexShader:dropsVS,fragmentShader:dropsFS,transparent:true,depthWrite:false
  }),beads.length);
  drops.frustumCulled=false;drops.name='Beads';drops.renderOrder=6;
  bits.add(drops);
  const target=new T.Object3D();
  return (t,quiet)=>{
    drops.visible=!quiet&&t<1.81;
    if(!drops.visible)return;
    let j=0;
    for(const b of beads){
      const dt=t-b.delay;
      if(dt<=0)continue;
      const u=Math.min(dt,b.duration),v=dt-u;
      const r=b.r*(1.-step(.123,1.242,v))*step(0,.006,dt);
      if(r<.00009)continue;
      target.position.copy(b.from).addScaledVector(b.speed,u);
      target.position.y-=.5*G*u*u;
      const hit=step(-.004,.008,dt-b.duration);
      const s=mix(.75+.217*step(.021,.113,u),2.16,hit);
      track.copy(b.speed);track.y-=G*u;
      if(hit>.3&&track.y<0)track.negate();
      target.quaternion.setFromUnitVectors(up,track.normalize().lerp(up,hit).normalize());
      target.scale.set(s*r,r/(s*s),s*r);
      target.position.y=Math.max(target.position.y,target.scale.y);
      target.updateMatrix();drops.setMatrixAt(j++,target.matrix);
    }
    drops.count=j;drops.visible=j>0;drops.instanceMatrix.needsUpdate=true;
  };
}
