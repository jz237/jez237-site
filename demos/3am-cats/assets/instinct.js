import * as T from './three.module.min.js';
import {vec,mesh,clamp,mix,step,sin,cos,damp,wrap} from './shapes.js';

const span=(t,a,b,c,d)=>step(a,b,t)*(1-step(c,d,t));
// One tongue, curled up over the nose or down onto a raised forepaw.
// Its tip changes curvature during a stroke; the root stays at the lips.
function papillae(head){
  const g=new T.PlaneGeometry(1,1,8,13),count=g.attributes.position.count;
  const p=new T.Float32BufferAttribute(count*6,3),tex=new T.Float32BufferAttribute(count*6,3);
  const ix=Array.from(g.index.array);
  g.setAttribute('position',p);g.setAttribute('color',tex);g.deleteAttribute('normal');
  const dye=new T.Color();
  for(let i=0,n=ix.length;i<n;i+=3)ix.push(ix[i+2]+count,ix[i+1]+count,ix[i]+count);
  const close=(a,b)=>ix.push(a,b,a+count,b,b+count,a+count);
  for(let i=0;i<13;i++){close(9*i,9*i+9);close(9*i+17,9*i+8)}
  for(let i=0;i<8;i++)close(117+i,118+i);
  g.setIndex(ix);
  for(let i=0;i<count;i++){
    const f=Math.floor(i/9)/13,u=i%9/4-1;
    dye.set('#b16670').multiplyScalar((.49+.54*f)*(.842+.131*u*u-.116*Math.exp(-36*u*u)));
    tex.setXYZ(i,dye.r,dye.g,dye.b);
    dye.multiplyScalar(.62);tex.setXYZ(i+count,dye.r,dye.g,dye.b);
  }
  const tissue=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x603f4b,shininess:53});
  const m=mesh(head,g,tissue,0,-.0393,.0762);
  m.name='Tongue';m.frustumCulled=false;m.visible=false;
  return (lick,groom)=>{
    const amount=Math.max(lick,groom);
    m.visible=amount>.032;
    if(!m.visible)return;
    for(let i=0;i<count;i++){
      let u=(i%9)/4-1,v=Math.floor(i/9)/13;
      let width=(.0052+.0023*sin(v*2.47))*Math.sqrt(1-Math.pow(v,7));
      const curl=lick>groom;
      const z=amount*(curl?.0176:.0167)*(1-Math.pow(1-v,2.68));
      const y=amount*(curl?.0235*v*v-.0031*sin(v*4.7):-.0198*v*v)+.00073*u*u;
      const x=width*u+v*v*(curl?-.003:.0018);
      const thickness=.00186*(1.-u*u*.7)*(1.-.71*v*v);
      const top=z-.00046*Math.exp(-u*u*26)*(1.-v*.67)+.00054*sin(4.7*v)*u;
      p.setXYZ(i,x,y,top);
      p.setXYZ(i+count,x,y-thickness*(1.-.88*v),top-thickness*v);
    }
    p.needsUpdate=true;g.computeVertexNormals();
  };
}
export function instinct(id,root,hip,head,legs,ears,blink,tail,reduced){
  const tongue=papillae(head),delay={luca:0,cosmo:7.162,taco:13.75}[id];
  const reach=vec();
  let time=2.1,aim=null,e0=0,e1=0,look=0,alert=0,calm=0;
  function reset(){
    tongue(0,0);
    for(let e of ears)e.rotation.y=0;
    hip.position.z=0;legs[3].rotation.z=0;
  }
  function crouch(f){
    hip.position.y-=f*.045;hip.position.z-=f*.029;hip.rotation.x-=.063*f;
    head.position.y-=f*.022;head.rotation.x+=.074*f;
    tail.rotation.x+=.27*f;
    for(const leg of legs)leg.position.z+=.021*f;
  }
  function idle(dt,t,noise,free=true){
    time+=dt;
    if(noise&&time>1.67){
      aim=noise;time=0;
    }
    if(reduced){tongue(0,0);return}
    let yaw=aim?wrap(Math.atan2(aim.x-root.position.x,aim.z-root.position.z)-root.rotation.y):0;
    let power=aim?aim.power:0;
    const nearEar=yaw>0?1:0;
    const emphasis=(side)=>power*span(time,side===nearEar?0:.076,side===nearEar?.095:.207,.58,1.13);
    const turn=clamp(yaw-head.rotation.y,-1.18,1.18);
    e0=damp(e0,emphasis(0)*turn,26,dt);
    e1=damp(e1,emphasis(1)*turn,23,dt);
    look=damp(look,span(time,.141,.387,.61,1.34)*power*clamp(yaw,-.77,.77),14,dt);
    alert=damp(alert,span(time,.085,.247,.41,.947)*power,18,dt);
    ears[0].rotation.y=e0-.048+.044*sin(t*1.21);
    ears[1].rotation.y=e1+.064-.045*sin(t*1.04);
    if(free){
      head.rotation.y+=look;
      head.position.y+=alert*.011;
      head.rotation.x-=alert*.093;
      tail.rotation.z+=alert*.088;
    }
    calm=damp(calm,free?1:0,7,dt);
    const u=(t+delay)%24.75;
    const rest=calm*(1-.84*alert);
    const stretch=span(u,6.08,6.963,8.142,9.31)*rest;
    const pause=span(u,12.1,12.32,12.595,13.05)*rest;
    const shy=span(u,3.812,3.943,4.08,4.245)*rest;
    const groom=span(u,15.22,15.881,18.69,19.227)*rest;
    const wave=(u-15.87)%1.025,stroke=span(wave,.066,.157,.316,.555)*groom;
    if(stretch>.001){
      hip.rotation.x+=.274*stretch;
      hip.position.y-=.014*stretch;hip.position.z-=.021*stretch;
      head.position.z+=.038*stretch;head.position.y-=.055*stretch;
      head.rotation.x+=.173*stretch;
      tail.rotation.x-=.212*stretch;
      for(let i of [1,3]){
        legs[i].position.z+=stretch*(i===1?.095:.071);
        legs[i].rotation.x-=.142*stretch;
      }
    }
    if(groom>.001){
      // Draw the wrist in before lifting; head follows the paw during
      // the wash, then the wrist passes along the outside of the cheek.
      const wipe=groom*span(wave,.44,.677,.784,.971);
      const paw=legs[3];
      head.position.y-=.017*groom+.008*stroke;
      head.rotation.y+=groom*(.281-head.rotation.y)-wipe*.176;
      head.rotation.x+=.147*groom+.086*stroke;
      head.rotation.z-=.158*wipe;
      blink.scale.y*=1-.77*wipe-.213*stroke;
      // Solve in the shared hip frame. The contact follows the moving
      // nose, even when the ears cue a small head turn half-way through.
      reach.set(.0037+.066*wipe,-.0665-.006*stroke+.071*wipe,.0925-.04*wipe);
      reach.multiply(head.scale).applyQuaternion(head.quaternion).add(head.position);
      const a=1.42158+Math.asin(clamp((reach.y-paw.position.y)/.15472,-.85,.85));
      const arrive=step(.0,.919,groom);
      paw.rotation.x=mix(paw.rotation.x,-a,arrive);
      paw.position.x=mix(paw.position.x,reach.x,arrive);
      paw.position.z=mix(paw.position.z,reach.z-.153*sin(a)-.023*cos(a),arrive);
    }
    tongue(shy,stroke);
    head.rotation.z-=.101*pause;head.position.z-=.012*pause;
    blink.scale.y*=1-.235*shy-.36*stretch;
    root.userData.mood={stretch,lick:shy,groom,stroke,pause,alert,look,ears:[e0,e1],listening:time<1.33?aim?.id:null};
  }
  return {idle,crouch,reset,tongue};
}
