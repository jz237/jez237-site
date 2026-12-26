import * as T from './three.module.min.js';
import {PI,step,sin,cos} from './shapes.js';

// A single shallow rill reaches the cat. Use the same moving shoreline
// for both contact and shading; a paw over dry boards cannot get wet.
const spacing=5.6/31;
export function channels(bits){
  const streams={value:[5,6,7].map(i=>new T.Vector4(i*spacing))};
  const tip={value:new T.Vector4()},ripple={value:new T.Vector3(0,0,-9)};
  function advance(t){
    const [low,mid,high]=streams.value;
    low.set(5*spacing,.251*step(.4,1.34,t),1.081*step(.39,1.182,t),.0128*step(.398,.628,t));
    mid.set(6*spacing,.699*step(.071,1.66,t),.729*step(.049,1.38,t),.017*step(.04,.471,t));
    high.set(7*spacing,.307*step(.693,1.565,t),.482*step(.63,1.71,t),.008*step(.66,1.28,t));
    const f=step(.934,1.361,t);
    tip.value.set(.901+.031*f,low.x,.001+.167*f,.001+.06*f);
  }
  function wet(x,z){
    x-=bits.position.x;
    const a=tip.value;
    if(a.z>.004&&Math.hypot((x-a.x)/(a.z+.012),(z-a.y)/(a.w+.012))<1)return true;
    return streams.value.some(p=>p.w>0&&x> -p.y&&x<p.z&&Math.abs(z-p.x)<p.w+.013);
  }
  advance(0);
  return {advance,wet,streams,tip,ripple};
}
export const flowGLSL=`
  uniform vec4 streams[3],tip;
  float channel(vec2 p){
    float sd=1.;
    for(int k=0;k<3;k++){
      vec4 s=streams[k];
      float u=p.x-clamp(p.x,-s.y,s.z);
      float depth=s.w*(.74+.151*sin(p.x*58.4+s.x*93.)+.106*cos(p.x*112.41));
      sd=min(sd,length(vec2(.66*u,p.y-s.x))-depth);
    }
    vec2 q=(p-tip.xy)/tip.zw;
    float oval=(length(q)-.92+.071*sin(14.*q.x+q.y*4.)+.029*cos(22.*q.y))*tip.w;
    return tip.z>.004?min(sd,oval):sd;
  }`;
const tracksVS=`
  attribute float damp;
  varying vec2 q;
  varying vec3 place;
  varying float amount;
  void main(){
    q=uv*2.-1.;amount=damp;
    place=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(place,1.);
  }`;
const tracksFS=`
  varying vec2 q;
  varying vec3 place;
  varying float amount;
  float pad(vec2 p,vec2 shape){return length(p/shape)-1.;}
  void main(){
    // A three-lobed metacarpal pad and four staggered digital pads.
    float r=pad(q-vec2(0.,-.29),vec2(.44,.31));
    r=min(r,pad(vec2(abs(q.x)-.257,q.y+.46),vec2(.256,.205)));
    r=min(r,pad(vec2(abs(q.x)-.543,q.y-.136-.042*q.x),vec2(.184,.224)));
    r=min(r,pad(vec2(abs(q.x)-.213,q.y-.488-.131*q.x),vec2(.175,.23)));
    float fibre=(.41*sin(place.z*471.63+sin(place.x*114.))+.59*cos(place.x*190.+place.z*263.));
    fibre/=1.+171.*length(fwidth(place.xz));
    r+=fibre*.061;
    float w=max(.047,fwidth(r)*.515);
    float a=1.-smoothstep(-w,w,r);
    if(a<.007)discard;
    float wet=clamp(.588+.201*q.x+.139*q.y+.183*fibre+.326*r,0.,1.);
    vec3 dark=vec3(.023,.033,.052),sky=vec3(.353,.539,.672);
    vec3 sheen=mix(dark,sky,wet*amount);
    sheen+=vec3(.58,.223,.09)*smoothstep(.54,.97,wet)*amount;
    gl_FragColor=vec4(sheen,a*amount*.91);
  }`;
// Stamp only on new ground contacts. Each pad independently loses water
// with time and with each step. Keep the stamps fixed in world space.
export function footprints(bits,water){
  const limit=16,stamp=new T.Object3D();
  const g=new T.PlaneGeometry(.069,.076),damp=new T.InstancedBufferAttribute(new Float32Array(limit),1);
  g.setAttribute('damp',damp);
  const prints=new T.InstancedMesh(g,new T.ShaderMaterial({vertexShader:tracksVS,fragmentShader:tracksFS,transparent:true,depthWrite:false}),limit);
  prints.name='Damp paw prints';prints.renderOrder=3;prints.frustumCulled=false;prints.count=0;
  bits.add(prints);
  const state=bits.userData.paws={wet:0,placed:0,visible:0};
  const paws=Array.from({length:4},()=>({})),marks=[];
  function clear(){
    for(let p of paws){p.water=0;p.down=false;p.x=p.z=Infinity}
    water.ripple.value.z=-9;
    marks.length=0;prints.count=state.wet=state.placed=state.visible=0;
  }
  clear();
  function stepOn(t,cat){
    if(!bits.visible||!cat.root.visible)return;
    for(let i=0;i<4;i++){
      const p=paws[i],{target,grip}=cat.legs[i].userData;
      const {x,y,z}=target,down=grip>.72&&y<.022;
      if(down&&water.wet(x,z)){
        if(!p.water||!p.down)water.ripple.value.set(x,z,t);
        if(!p.water)state.wet++;
        p.water=1;p.last=t;p.x=x;p.z=z;
      }else if(down&&!p.down&&p.water>0&&Math.hypot(x-p.x,z-p.z)>.059){
        const strength=p.water*(1-step(.29,1.741,t-p.last));
        if(strength>.084){
          marks.push({x,z,angle:cat.root.rotation.y,t,strength});
          if(marks.length>limit)marks.shift();
          state.placed++;
        }
        p.x=x;p.z=z;p.water*=.676;
      }
      p.down=down;
    }
    let j=0;
    for(let mark of marks){
      const f=1-step(.176,.942,t-mark.t);
      if(f*mark.strength<.017)continue;
      stamp.position.set(mark.x-bits.position.x,.00021,mark.z-bits.position.z);
      stamp.rotation.set(-PI/2,mark.angle+PI,0,'YXZ');stamp.updateMatrix();
      prints.setMatrixAt(j,stamp.matrix);damp.setX(j++,mark.strength*f);
    }
    state.visible=prints.count=j;
    if(j){damp.needsUpdate=true;prints.instanceMatrix.needsUpdate=true}
  }
  return {clear,stepOn};
}

// Drops thrown clear of the sheet. The beads flatten on impact, then
// wick into the grain; there is no texture animation outside the spill.
export function spray(bits){
  const seed=i=>(.5+.5*sin(195.451*i+24.335*cos(i*51.63)));
  const beads=Array.from({length:76},(_,i)=>{
    const a=i*2.3999632,s=(.22+.55*seed(i))*(.61+.44*seed(i+613));
    const h=.014+.201*seed(i+331),duration=Math.sqrt(8*h/9.81);
    return {x:cos(a)*s,z:sin(a)*s*.601,r:.0015+.0042*seed(i+523),h,duration,delay:seed(i+97)*.088};
  });
  const drops=new T.InstancedMesh(new T.SphereGeometry(1,9,6),new T.ShaderMaterial({
    vertexShader:`varying vec3 N,at;void main(){
      N=normal;
      at=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(at,1.);
    }`,
    fragmentShader:`varying vec3 N,at;void main(){
      vec3 n=normalize(N),e=normalize(cameraPosition-at);
      float rim=pow(1.-clamp(dot(n,e),0.,1.),1.7);
      vec3 ray=reflect(-e,n);
      float blue=pow(max(0.,dot(ray,normalize(vec3(3.7,1.83,3.11)-at))),7.);
      float fire=pow(max(0.,dot(ray,normalize(vec3(2.65,.45,-2.41)-at))),6.);
      vec3 col=vec3(.227,.396,.521)+vec3(.811,.894,1.)*(rim+blue)+vec3(1.,.487,.169)*fire;
      gl_FragColor=vec4(col,min(1.,.233+.653*rim+.472*(blue+fire)));
    }`,transparent:true,depthWrite:false}),beads.length);
  drops.frustumCulled=false;drops.name='Beads';drops.renderOrder=6;
  bits.add(drops);
  const target=new T.Object3D();
  return (t,quiet)=>{
    drops.visible=!quiet&&t<1.895;
    if(!drops.visible)return;
    let j=0;
    for(const b of beads){
      const u=Math.min(1,(t-b.delay)/b.duration);
      if(u<=0)continue;
      const r=b.r*(1-step(b.duration+.25,b.duration+1.39,t-b.delay));
      if(r<.0001)continue;
      const s=u===1?1.94:1;
      target.position.set(u*b.x,r/(s*s)+b.h*4*u*(1-u),u*b.z);
      target.scale.set(r*s,r/(s*s),r*s);target.updateMatrix();drops.setMatrixAt(j++,target.matrix);
    }
    drops.count=j;drops.instanceMatrix.needsUpdate=true;
  };
}
