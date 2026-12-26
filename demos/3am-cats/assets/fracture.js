import * as T from './three.module.min.js';
import {vec,mesh,clamp,step,sin,cos,PI} from './shapes.js';
import {capture,lensFields} from './water.js';
import {polishGLSL} from './polish.js';

const UP=vec(0,1,0),Y=.076,G=9.81,R=.045,TAU=PI*2;
const impact=new T.Quaternion().setFromEuler(new T.Euler(-1.728,1.67,3.037));
export function clearFloor(rotation){
  const axis=vec(0,1,0).applyEuler(rotation),side=Math.hypot(axis.x,axis.z);
  return Math.max(Y*axis.y+.041*side,.05*side-.075*axis.y);
}
const landingY=clearFloor(new T.Euler(-1.728,1.67,3.037));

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
    float edge=1.-smoothstep(.018,.088+fwidth(lip),lip);
    vec3 ray=reflect(-v,n);
    float grazing=pow(max(0.,1.-dot(n,v)),2.37);
    vec3 sky=environmentAt(at,ray,.74,true);
    float spark=pow(max(.0,dot(ray,normalize(vec3(3.7,1.83,3.11)-at))),11.);
    float lamp=pow(max(.0,dot(ray,normalize(vec3(-3.14,1.22,1.55)-at))),37.);
    vec3 base=mix(sky,vec3(.38,.58,.677),.157+.298*edge);
    vec3 glint=vec3(.39,.661,1.)*spark+vec3(1.,.731,.38)*lamp;
    base+=glint*(1.04+edge)+vec3(.112,.17,.203)*(grazing+edge*.71);
    // Sample the lit boards, the wet seam and the fire's reflection
    // through each moving facet. Outside the crop, fade to the probe.
    vec3 through=refract(-v,n,.659);
    vec2 shift=(mat3(viewMatrix)*(through+v)).xy*radius*(.009+.017*edge);
    vec2 p=(gl_FragCoord.xy-corner+shift)/span;
    float crop=1.-smoothstep(.472,.5,max(abs(p.x-.5),abs(p.y-.5)));
    vec3 bent=texture2D(room,clamp(p,.002,.998)).rgb*vec3(.918,1.016,1.082);
    float opacity=.306+.329*edge+.213*grazing;
    gl_FragColor=vec4(mix(base,bent,(1.-opacity)*crop),mix(opacity,.853,crop));
  }`;

// Build both curved faces and the cut edge of every cell. Transform one
// buffer, not 127 scene nodes, and retire the simulation once at rest.
export function breakGlass(bits){
  let seed=0x4a7631;
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const positions=[],normals=[],edges=[],shards=[];
  const a=vec(),b=vec(),n=vec(),point=vec();
  function tri(p,q,r,e=0){
    n.crossVectors(a.subVectors(q,p),b.subVectors(r,p));
    if(n.lengthSq()<1.e-19)return;
    n.normalize();
    positions.push(...p.toArray(),...q.toArray(),...r.toArray());
    for(let k=0;k<3;k++)normals.push(n.x,n.y,n.z);
    edges.push(e,0,0);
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
      tri(p,A,B,1);tri(q,C,D,1);tri(A,D,C);tri(C,B,A);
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
    vertexShader:`varying vec2 q;void main(){q=uv*2.-1.;
      gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 q;void main(){float d=dot(q,q);gl_FragColor=vec4(.011,.012,.019,.52*max(0.,1.-d));}`}),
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
        mark.scale.setScalar(s.size*(1-step(.002,.107,lift)));
        mark.updateMatrix();shadow.setMatrixAt(j++,mark.matrix);
      }
    }
    Object.assign(state,{moving,impacts,spread,minY,xMax:xMax+bits.position.x});
    shadow.instanceMatrix.needsUpdate=true;pos.needsUpdate=normal.needsUpdate=true;
  };
}
