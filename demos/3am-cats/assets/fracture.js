import * as T from './three.module.min.js';
import {vec,mesh,clamp,step,sin,cos,PI} from './shapes.js';
import {capture,lensFields} from './water.js';
import {polishGLSL} from './polish.js';

const UP=vec(0,1,0),Y=.076,G=9.81,R=.045,TAU=PI*2;
// Use the same axis, travel and final transform for the intact tumbler
// and every fragment. The .151 m wall carries a rounded, .04 m heel.
export const fallLine=vec(-.461,0,-.338);
const run=fallLine.length(),rollAxis=vec(fallLine.z,0,-fallLine.x).normalize();
const turn=1.329,flight=.298,reach=.1035;
const impact=new T.Quaternion().setFromAxisAngle(rollAxis,turn);
const landingY=Y*cos(turn)+.04*sin(turn);
function glide(a,b,v,w,u){
  return a+u*(v+u*(3*(b-a)-2*v-w+u*(2*(a-b)+v+w)));
}
// While the heel is sliding off the cork the 2 mm brass wire is its
// support. Measure the sloped bottom at the ring, not the cylinder axis.
function support(theta,s){
  const c=cos(theta),b=sin(theta);
  const heel=s-Y*b,arm=Math.min(.038,(.044-heel)/c);
  // The centre of the punt is recessed by 1.5 mm. For a shallow
  // tilt the surrounding foot can touch the wire first, off axis.
  const inside=Math.max(0,.035**2-arm*arm)/Math.max(.003,2*heel*c);
  const relief=Math.min(.0015/c,inside*b)*(1-step(.022,.031,Math.abs(arm)));
  return Y*c+arm*b+.003*step(.0012,.004,s)+.002*(1/c-1)-relief;
}
export function tumble(root,origin,at,t,end){
  const edge=end-flight,delay=edge-at;
  const time=t-at,u=clamp(time/delay),air=clamp(t-edge,0,flight);
  // The toes push, release, and leave the glass turning over the rim.
  // Match both linear and angular speed on either side of takeoff.
  const omega=turn/(flight+.5*delay),tilt=.5*delay*omega;
  const theta=tilt*u*u+omega*air,speed=(run-reach)/flight;
  const press=.057,tip=delay-.055;
  let s;
  if(time<press)s=glide(0,.0386,.991*press,.345*press,clamp(time/press));
  else if(time<tip)s=glide(.0386,.0635,.345*(tip-press),.142*(tip-press),(time-press)/(tip-press));
  else s=glide(.0635,reach,.142*.055,speed*.055,clamp((t-edge+.055)/.055))+speed*air;
  const y0=origin[1]+support(tilt,reach);
  const launch=(landingY-y0+.5*G*flight*flight)/flight;
  root.position.fromArray(origin).addScaledVector(fallLine,s/run);
  root.position.y=air===0?origin[1]+support(theta,s):y0+air*(launch-.5*G*air);
  root.quaternion.setFromAxisAngle(rollAxis,theta);
  return clamp(s/.067);
}

// Clip Voronoi cells in unrolled glass. Neighbours wrap around the
// cylinder, so there is no straight cleavage line at the texture seam.
function cell(path,u,v){
  const x=v[0]-u[0],y=v[1]-u[1],h=((v[0]+u[0])*x+(v[1]+u[1])*y)*.5;
  const d=p=>p[0]*x+p[1]*y-h;
  let result=[];
  for(let i=0;i<path.length;i++){
    const a=path[i],b=path[(i+1)%path.length],p=d(a),q=d(b);
    if(p<=0)result.push(a);
    if((p<0)!==(q<0)&&Math.abs(p-q)>1.e-12){
      const f=p/(p-q);
      result.push([a[0]+f*(b[0]-a[0]),a[1]+f*(b[1]-a[1])]);
    }
  }
  return result;
}
function fractures(rand){
  const C=TAU*R,sites=[],shapes=[];
  for(let j=0;j<5;j++)for(let i=0;i<9;i++){
    sites.push([C*(i+rand()*.94)/9,.011+.14*(j+rand()*.95)/5]);
  }
  for(let a of sites){
    let path=[[-C,.011],[2*C,.011],[2*C,.151],[-C,.151]];
    for(let b of sites)for(let k=-1;k<=1;k++){
      if(a!==b||k!==0)path=cell(path,a,[b[0]+C*k,b[1]]);
    }
    let rim=[];
    for(let i=0;i<path.length;i++){
      const p=path[i],q=path[(i+1)%path.length];
      const slices=Math.ceil(Math.hypot(p[0]-q[0],p[1]-q[1])/.008);
      for(let j=0;j<slices;j++){
        const f=j/slices;
        rim.push([p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f]);
      }
    }
    const project=([u,y],inner)=>{
      const r=.04+.01*y/.151-(inner?.00368:0);
      return vec(sin(u/R)*r,y-Y,cos(u/R)*r);
    };
    shapes.push({rim,project,mid:a,axis:vec(sin(a[0]/R),0,cos(a[0]/R))});
  }
  const base=Array.from({length:32},(_,i)=>[.041*cos(i*TAU/32),.041*sin(i*TAU/32)]);
  const seeds=Array.from({length:8},(_,i)=>[.027*cos(.23+i*PI/4),.025*sin(.23+i*PI/4)]);
  seeds.push([.003,-.003]);
  for(let a of seeds){
    let rim=base;
    for(let b of seeds)if(a!==b)rim=cell(rim,a,b);
    shapes.push({rim,mid:a,project:([x,z],inner)=>vec(x,(inner?.011:0)-Y,z),axis:vec(0,-1,0),heavy:true});
  }
  // The brittle lip throws much finer slivers than the thick heel.
  for(let j=0;j<73;j++){
    let x=.001+.0028*rand(),z=.003+.0082*rand();
    let angle=rand()*TAU,u=sin(angle)*.047,v=cos(angle)*.047;
    shapes.push({rim:[[-x,-z*.49],[x,-z*.62],[.28*x,z]],mid:[0,0],
      project:([a,b],inner)=>vec(a+u,.064+(inner?.001:0),b+v),
      axis:vec(0,1,0),small:true});
  }
  return shapes;
}
// Fixed ballistic arcs, including angular restitution and impulse loss on
// each impact. The same time gives the same pose on a slow phone or a PC.
function trajectory(amplitude,speed,height,restitution){
  let segments=[],start=0,x=0,v=amplitude;
  for(let j=0;j<5;j++){
    const h=j?0:height;
    const duration=(v+Math.sqrt(v*v+2*G*h))/G;
    segments.push({t:start,v,h,x,speed,duration});
    x+=speed*duration;start+=duration;
    speed*=.588;v=(G*duration-v)*restitution;
  }
  return {segments,end:start,range:x};
}
const vs=`
  attribute float edge;
  varying vec3 at,N;
  varying float lip;
  void main(){
    at=(modelMatrix*vec4(position,1.)).xyz;
    N=normal;lip=edge;gl_Position=projectionMatrix*viewMatrix*vec4(at,1.);
  }`;
const fs=`
  uniform float embers,exposure,radius;
  uniform sampler2D room;
  uniform vec2 corner,span;
  varying vec3 at,N;
  varying float lip;
  ${polishGLSL}
  void main(){
    vec3 n=normalize(N),v=normalize(cameraPosition-at);
    if(dot(n,v)<0.)n=-n;
    float cut=1.-step(-.1,lip);
    float edge=1.-smoothstep(.006,.047+min(.119,.54*fwidth(lip)),lip);
    vec3 ray=reflect(-v,n);
    float grazing=pow(max(0.,1.-dot(n,v)),4.4);
    vec3 sky=environmentAt(at,ray,.74,true);
    float window=max(.0,dot(ray,normalize(vec3(3.7,1.83,3.11)-at)));
    float stove=max(.0,dot(ray,normalize(vec3(3.08,.52,-2.55)-at)));
    float lamp=max(.0,dot(ray,normalize(vec3(-3.14,1.22,1.55)-at)));
    vec3 ice=vec3(.62,.812,1.)*(1.47*pow(window,64.)+.39*pow(window,9.));
    vec3 amber=vec3(1.,.59,.247)*(1.8*pow(lamp,138.)+embers*1.37*pow(stove,117.));
    vec3 base=sky+(ice+amber)*(1.34+.61*edge);
    base+=vec3(.102,.139,.16)*(smoothstep(-.18,.86,ray.y)+.36*edge);
    // Pale total internal return from the bevel, strongest where
    // the plane of the fresh cut turns away from the viewer.
    float bloom=.32+.42*abs(n.y)+.61*pow(1.-abs(n.z),2.);
    base+=vec3(.126,.207,.259)*cut*bloom+vec3(.017,.043,.055)*edge;
    // Sample the lit boards, the wet seam and the fire's reflection
    // through each moving facet. Outside the crop, fade to the probe.
    vec3 through=refract(-v,n,.659);
    vec2 shift=(mat3(viewMatrix)*(through+v)).xy*radius*(.005+.006*edge+.019*cut);
    vec2 p=(gl_FragCoord.xy-corner+shift)/span;
    float crop=1.-smoothstep(.472,.5,max(abs(p.x-.5),abs(p.y-.5)));
    vec3 bent=texture2D(room,clamp(p,.002,.998)).rgb*vec3(.927,.987,1.012);
    float fr=clamp(.117+.117*edge+.253*cut+.796*grazing,0.,1.);
    vec3 energy=sqrt(mix(bent*bent,base*base,fr));
    gl_FragColor=vec4(mix(base,energy,crop),mix(fr,.884,crop));
  }`;

// Build both curved faces and the cut edge of every cell. Transform one
// buffer, not 127 scene nodes, and retire the simulation once at rest.
export function breakGlass(bits){
  let seed=0x4a7631;
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const positions=[],normals=[],edges=[],shards=[];
  const a=vec(),b=vec(),n=vec(),point=vec();
  function tri(p,q,r,e=-1,centre=null){
    n.crossVectors(a.subVectors(q,p),b.subVectors(r,p));
    if(n.lengthSq()<1.e-19)return;
    n.normalize();
    positions.push(...p.toArray(),...q.toArray(),...r.toArray());
    // A wall fragment still has the taper and curvature of the
    // tumbler. Only a fresh cut or a flat piece of the base is planar.
    for(const v of [p,q,r]){
      if(!centre)normals.push(n.x,n.y,n.z);
      else{
        const x=v.x+centre.x,z=v.z+centre.z;
        point.set(x,-.066225166*Math.hypot(x,z),z).normalize();
        if(point.dot(n)<0)point.negate();
        normals.push(point.x,point.y,point.z);
      }
    }
    edges.push(e,e<0?-1:0,e<0?-1:0);
  }
  let end=0;
  for(const {mid,project,axis,rim,heavy,small} of fractures(rand)){
    const first=edges.length;
    const center=project(mid,false).lerp(project(mid,true),.5);
    const local=(p,inward)=>project(p,inward).sub(center);
    const p=local(mid,false),q=local(mid,true);
    let size=0;
    for(let i=0;i<rim.length;i++){
      const u=rim[i],v=rim[(i+1)%rim.length];
      const A=local(u,false),B=local(v,false),C=local(v,true),D=local(u,true);
      const curve=heavy||small?null:center;
      tri(p,A,B,1,curve);tri(q,C,D,1,curve);tri(A,D,C);tri(C,B,A);
      size=Math.max(size,A.length(),D.length());
    }
    const limit=edges.length,rot=new T.Quaternion().setFromAxisAngle(UP,rand()*TAU);
    if(rand()<.5)axis.negate();
    rot.multiply(new T.Quaternion().setFromUnitVectors(axis,UP));
    const offset=center.applyQuaternion(impact);
    offset.y+=landingY-bits.position.y;
    let floor=Infinity;
    for(let i=first;i<limit;i++)floor=Math.min(floor,point.fromArray(positions,i*3).applyQuaternion(impact).y);
    const az=rand()*TAU;
    const launch=small?1.04+rand()*1.19:heavy?.509+rand()*.366:.503+rand()*1.035;
    let arc=trajectory(launch,.38+rand()*(heavy?.58:small?1.96:1.49),
      Math.max(0,offset.y+floor),heavy?.244+rand()*.057:.318+.171*rand());
    let range=Math.min(1,(heavy?.262:small?.61:.531)/arc.range);
    let dir=vec(cos(az)*range,0,sin(az)*range);
    end=Math.max(end,arc.end);
    const spin=vec(rand()-.5,rand()-.5,rand()-.5).normalize();
    shards.push({first,limit,rot,arc,offset,dir,spin,heavy,turns:TAU*Math.floor(rand()*(heavy?1:small?4:2)),size,small});
  }
  const geometry=new T.BufferGeometry();
  const attr=(key,data,n)=>{
    let out=new T.Float32BufferAttribute(data,n);
    geometry.setAttribute(key,out);return out.setUsage(T.DynamicDrawUsage);
  };
  const pos=attr('position',positions,3),normal=attr('normal',normals,3);
  attr('edge',edges,1);
  const surface=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
    uniforms:lensFields(),vertexShader:vs,fragmentShader:fs});
  surface.forceSinglePass=true;
  const pane=mesh(bits,geometry,surface);
  capture(pane,surface.uniforms,.725,.082);
  pane.frustumCulled=false;pane.renderOrder=5;pane.name='Broken tumbler';
  const shadow=new T.InstancedMesh(new T.PlaneGeometry(2,2),
    new T.ShaderMaterial({transparent:true,depthWrite:false,
    vertexShader:`varying vec2 q;varying float nearBoard;
      void main(){q=uv*2.-1.;nearBoard=instanceMatrix[2].y;
      gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 q;varying float nearBoard;void main(){float d=dot(q,q);gl_FragColor=vec4(.011,.012,.019,.39*nearBoard*max(0.,1.-d));}`}),
    shards.filter(s=>!s.small).length);
  shadow.name='On the boards';shadow.frustumCulled=false;shadow.renderOrder=4;
  bits.add(shadow);
  const mark=new T.Object3D();mark.rotation.x=-PI/2;
  const rot=new T.Quaternion(),spin=new T.Quaternion(),origin=vec();
  const state=bits.userData.shards={count:shards.length,heel:shards.filter(s=>s.heavy).length,slivers:shards.filter(s=>s.small).length,end};
  let last=-1;
  return t=>{
    t=clamp(t,0,end);
    if(last===t)return;
    last=t;
    let moving=0,impacts=0,spread=0,minY=1,xMax=-Infinity,j=0;
    for(const s of shards){
      let {first,limit,arc,offset,dir}=s;
      let hit=0;
      while(hit<arc.segments.length&&t>=arc.segments[hit].t+arc.segments[hit].duration)hit++;
      const seg=arc.segments[Math.min(hit,arc.segments.length-1)];
      const dt=clamp(t-seg.t,0,seg.duration),travel=seg.x+dt*seg.speed;
      const lift=Math.max(0,seg.h+seg.v*dt-G*dt*dt*.5);
      if(t<arc.end)moving++;
      impacts+=hit;
      origin.copy(offset).addScaledVector(dir,travel);
      const twist=1-(1-clamp(t/arc.end))**2;
      rot.slerpQuaternions(impact,s.rot,twist).multiply(spin.setFromAxisAngle(s.spin,s.turns*twist));
      let low=Infinity;
      for(let i=first;i<limit;i++){
        point.fromArray(positions,3*i).applyQuaternion(rot);
        low=Math.min(low,point.y);
        const x=point.x+origin.x,z=point.z+origin.z;
        pos.setXYZ(i,x,point.y,z);xMax=Math.max(xMax,x);
        n.fromArray(normals,i*3).applyQuaternion(rot);
        normal.setXYZ(i,n.x,n.y,n.z);
      }
      for(let i=first;i<limit;i++)pos.setY(i,pos.getY(i)-low+lift);
      minY=Math.min(minY,lift);
      spread=Math.max(spread,Math.hypot(origin.x,origin.z));
      if(!s.small){
        mark.position.set(origin.x,.00023,origin.z);
        const width=s.size*(1.04+1.21*step(.0,.09,lift));
        mark.scale.set(width,.816*width,.997-.997*step(.0,.093,lift));
        mark.updateMatrix();shadow.setMatrixAt(j++,mark.matrix);
      }
    }
    Object.assign(state,{moving,impacts,spread,minY,xMax:xMax+bits.position.x});
    shadow.instanceMatrix.needsUpdate=true;pos.needsUpdate=normal.needsUpdate=true;
  };
}
