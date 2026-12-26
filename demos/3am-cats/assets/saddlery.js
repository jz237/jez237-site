import * as T from './three.module.min.js';
import {vec,clamp,mix,group,sin,cos,PI,model} from './shapes.js';
import {glowLevel,sensitivity} from './optics.js';

// The collar and coat share one shoulder deformation, including the arc
// of the throat when the head dips to drink. All dimensions in metres.
export const fitted=`
float joint(vec3 a){
  return smoothstep(.169,.316,a.y)*smoothstep(.064,.189,a.z);
}
float collarZone(vec3 a){
  float d=abs(dot(a.yz-vec2(.249,.156),vec2(.625,.781)));
  return (1.-smoothstep(.006,.013,d))*smoothstep(.137,.157,a.y)*smoothstep(.071,.109,a.z);
}
vec3 shoulders(vec3 p, vec3 a, mat4 neck, vec3 living, vec4 swing){
  bool front=a.z>0.;
  float blade=smoothstep(.12,.213,a.y)*smoothstep(.015,.061,abs(a.z))*
    (1.-smoothstep(.143,.219,abs(a.z)))*smoothstep(.009,.058,abs(a.x));
  float lift=swing[(a.x<0.?0:2)+(front?1:0)]*blade;
  p.y+=lift*(front?.016:.011);
  p.x+=sign(a.x)*abs(lift)*.006;
  p.z-=lift*.018;
  float chest=(1.-smoothstep(.0,.172,abs(p.z-.025)))*smoothstep(.09,.20,p.y);
  p.x*=1.+living.x*.034*chest;
  p.y+=living.x*.0036*chest;
  p.x+=living.y*.0063*chest;
  p.y+=.00165*living.z*blade;
  return mix(p,(neck*vec4(p,1.)).xyz,joint(a));
}`;

// Cross-sections measured from the rest mesh every ten degrees; an
// elliptical torus floats on the sides and disappears behind the nape.
const section=[100.6,98.3,92.1,85.5,79.1,74.1,68.9,66.6,66.2,67.6,69.5,72.8,75.1,77.6,77.7,75.4,74.4,74.9,75.2];
function band(a,h=0,lift=0){
  const t=clamp(Math.abs(a)*18/PI,0,17.9999),i=Math.floor(t);
  const r=.001*mix(section[i],section[i+1],t-i)+.0019-.347*h+lift;
  return [r*sin(a),.249-.781*r*cos(a)+.625*h,.156+.625*r*cos(a)+.781*h];
}

function ribbon(hip,tint,skin,id){
  const brass='#cc9852',patina='#957343';
  const accent=new T.Color(tint).multiplyScalar(.53),thread=new T.Color(tint).lerp(new T.Color('#fff0cf'),.36);
  const web=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:41,specular:0x282222});
  const base=skin.material.uniforms;
  web.onBeforeCompile=s=>{
    for(let key of ['neck','living','swing'])s.uniforms[key]=base[key];
    s.uniforms.warm=glowLevel;s.uniforms.level=sensitivity;
    s.vertexShader=fitted+'\nuniform mat4 neck;uniform vec4 swing;uniform vec3 living;varying vec3 threadAt,place;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      vec3 transformed=shoulders(position,position,neck,living,swing);
      threadAt=position;place=(modelMatrix*vec4(transformed,1.)).xyz;`);
    s.fragmentShader='varying vec3 threadAt,place;uniform float warm,level;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 q=threadAt.yz-vec2(.249,.156);
      float crosswise=dot(q,vec2(.625,.781));
      float arc=atan(threadAt.x,dot(q,vec2(-.781,.625)));
      vec2 warp=vec2(arc*412.,crosswise*8150.);
      float detail=1.-smoothstep(1.3,5.,length(fwidth(warp)));
      float weave=.6*sin(warp.y)*cos(warp.x)+.4*cos(warp.y+warp.x);
      outgoingLight*=1.+.31*weave*detail;
      vec3 d=place-vec3(3.1,.43,-2.55);
      outgoingLight+=diffuseColor.rgb*vec3(.72,.27,.14)*warm/(1.+dot(d,d));
      outgoingLight*=level;
      #include <opaque_fragment>`);
  };
  const width=.0067,side=id==='cosmo'?-1:1;
  const buckle=side*1.043;
  const strap=model(hip,({add,ball,cord})=>{
    const shape=new T.PlaneGeometry(1,1,180,6);
    const p=shape.attributes.position;
    for(let i=0;i<p.count;i++)p.setXYZ(i,...band(p.getX(i)*PI*2,p.getY(i)*width*2));
    shape.computeVertexNormals();add(shape,accent);
    for(const s of [-1,1]){
      cord(accent,Array.from({length:145},(_,i)=>band((i/72-1)*PI,s*width)),.00091,173,5);
      for(let i=-77;i<77;i++){
        const a=i*PI/77;
        cord(thread,[band(a,s*.00502,.0001),band(a+.014,s*.00502,.00056),band(a+.027,s*.00502,.00011)],.000285,3,3);
      }
    }
    for(let s of [-1,1]){
      cord(brass,[-1,-.5,0,.5,1].map(k=>band(buckle+k*.123,s*.0085,.002)),.00137,9,7);
      cord(patina,[-1,-.5,0,.5,1].map(k=>band(buckle+s*.123,k*.0085,.002)),.00135,8,7);
    }
    cord(brass,[-1,0,1].map(k=>band(buckle+k*.112,0,.00364)),.001,6,6);
    for(let j=0;j<3;j++){
      const a=buckle-side*(.208+j*.107);
      ball('#382b22',...band(a,0,.00014),.00154,.00152,.00155);
    }
    for(let s of [-1,1])ball(brass,...band(.034*s,-.003,.001),.00187,.0019,.002);
    cord(brass,[band(-.04,-.002,.0017),[-.003,.162,.221],[.003,.162,.221],band(.04,-.002,.0017)],.00094,11,6);
  },web);
  strap.name='Stitched webbing';
}
const metal=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:51,specular:0x938069});
function attach(hip,tint,id){
  const ring=group(hip,0,.162,.221),tag=group(ring,0,-.008,0);
  tag.name='Name tag';
  model(ring,({add})=>{
    add(new T.TorusGeometry(.00532,.000925,7,20),'#eac47f',0,-.0036,.0006,1,1,1,[0,.65,0]);
  },metal);
  model(tag,({add,ball,cord})=>{
    const brass='#d8a85a',edge='#ecc988';
    add(new T.CylinderGeometry(.012,.0126,.0028,34),brass,0,-.012,0,1,1,1,[PI/2,0,0]);
    add(new T.TorusGeometry(.01143,.00071,6,36),edge,0,-.012,.0014);
    ball(tint,0,-.012,.00134,.01047,.01047,.00076);
    ball('#604632',0,-.00317,.002,.0013,.0013,.000813);
    const letter={luca:[[-.003,.004],[-.003,0],[-.003,-.004],[0,-.004],[.0034,-.004]],
      cosmo:[[.003,.003],[-.0005,.004],[-.0037,.001],[-.0033,-.002],[0,-.004],[.003,-.003]],
      taco:[[-.004,.0037],[0,.0037],[.004,.0037]]}[id];
    const line=path=>cord('#4b3124',path.map(([x,y])=>[x,y-.012,.00216]),.00077,14,5);
    line(letter);if(id==='taco')line([[0,.0037],[0,0],[0,-.004]]);
  },metal);
  return {ring,tag};
}
// Integrate a damped pendulum using the support acceleration in body
// space. A character switch, skip or replay must not launch the tag.
export function necklace(hip,tint,id,root,reduced){
  const skin=hip.getObjectByName('Mantle');
  ribbon(hip,tint,skin,id);
  const {ring,tag}=attach(hip,tint,id);
  const prev=vec(),v=vec(),accel=vec(),pv=vec(),flow=new T.Vector4();
  let last=-1,X=0,Z=0,vx=0,vz=0,ripple=0,side=0,lastTurn=0;
  function motion(t,pace,cycle,impact){
    const dt=t-last,turn=root.rotation.y;
    const reset=last<0||dt<0||dt>.15||prev.distanceToSquared(root.position)>.048;
    if(reset||reduced){
      X=Z=vx=vz=ripple=side=0;pv.setScalar(0);
    }else if(dt>.0001){
      v.subVectors(root.position,prev).multiplyScalar(1/dt);
      accel.subVectors(v,pv).multiplyScalar(1/dt).clampLength(0,30);
      pv.copy(v);
      const spin=clamp(sin(turn-lastTurn)/dt,-5,5);
      const lateral=accel.x*cos(turn)-accel.z*sin(turn);
      const forward=accel.z*cos(turn)+accel.x*sin(turn);
      const fx=clamp(-.037*lateral+.21*cycle-.078*spin,-.79,.79);
      const fz=clamp(.041*forward-.22*pace+.16*Math.cos(20*t)*pace-.53*impact,-.68,.26);
      const n=Math.ceil(dt*144),h=dt/n;
      for(let i=0;i<n;i++){
        vx+=h*((fx-X)*155-vx*7.4);
        vz+=h*((fz-Z)*191-vz*8.2);
        X=clamp(X+h*vx,-.83,.83);Z=clamp(Z+h*vz,-.84,.39);
        ripple+=h*17*(clamp(-.032*accel.y-.7*impact,-1,1)-ripple);
        side+=h*13*(fx-side);
      }
    }
    prev.copy(root.position);last=t;lastTurn=turn;
    // Mount just below the neck blend where only the torso moves.
    ring.position.set(0,.162,.221);
    const bounce=reduced?0:pace*(.76+.24*cycle);
    ring.rotation.set(Z+clamp(-hip.rotation.x,-.68,.09),.16*X,X,'ZXY');
    tag.rotation.y=.21*sin(X*3)+.034*vx;
    tag.rotation.z=.047*vx;
    flow.set(t*16.47,bounce,side,ripple);
    return flow;
  }
  return motion;
}
