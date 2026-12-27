// The contact surface is solved first in weight.js. Build the rest of
// each limb *backwards* from that target. The visible leg and its shadow
// use the same palette, including during a landing on a sloping quilt.
import * as T from './three.module.min.js';
import {vec,step,clamp,sin,cos,mix} from './shapes.js';

export function limbs(legs,paws,shin){
  const bends=legs.map(()=>new T.Matrix4()),upper=legs.map(()=>new T.Matrix4());
  const rest=legs.map((_,i)=>{
    const s=i<2?-1:1;
    return i%2?[vec(s*.06,.029,.14),vec(s*.053,.131,.105),vec(s*.044,.212,.105)]:
      [vec(s*.06,.026,-.14),vec(s*.06,.079,-.175),vec(s*.054,.146,-.108),vec(s*.047,.216,-.146)];
  });
  const axis=vec(),toward=vec(),delta=vec(),origin=vec(),Q=new T.Quaternion();
  const ankle=vec(),hock=vec(),joint=vec(),socket=vec(),travel=vec(),align=new T.Matrix4();
  // Rotate to the new segment and extend only along its axis. A linear
  // interpolation of the old rigid leg and planted paw would fold the hock.
  function bone(matrix,root,tip,from,to){
    axis.subVectors(tip,root);
    toward.subVectors(to,from);
    const length=toward.length()/axis.length();
    axis.normalize();toward.normalize();
    Q.setFromUnitVectors(axis,toward);
    matrix.makeRotationFromQuaternion(Q);
    const m=matrix.elements;
    const by=clamp(length,.58,1.63)-1;
    for(let i=0;i<3;i++){
      const d=axis.getComponent(i)*by;
      m[4*i]+=toward.x*d;m[4*i+1]+=toward.y*d;m[4*i+2]+=toward.z*d;
    }
    origin.copy(root).applyMatrix4(matrix).negate().add(from);
    matrix.setPosition(origin);
  }
  function solve(i,breath,walking){
    const leg=legs[i],{flight,stepAngle,swingArc}=leg.userData;
    const s=i<2?-1:1,front=(i%2)===1;
    const [A,B,C,D]=rest[i],paw=paws[i];
    const striding=walking>.13&&Math.abs(leg.rotation.x-stepAngle)<.0001;
    if(striding&&flight>.00001){
      // A released wrist rolls down and then opens before the toes touch.
      // Pivot near the centre of the pad rather than the shoulder.
      const pitch=flight*(front?.893:.655)*leg.userData.pitch;
      const z=leg.position.z+.018*cos(stepAngle)-.1689*sin(stepAngle);
      const y=.0169+(front?.043:.038)*flight+(leg.userData.climb||0);
      origin.set(leg.position.x,y,z);
      align.makeRotationX(pitch).setPosition(origin);
      align.multiply(paw.makeTranslation(-A.x,-.018,front?-.157:.121));
      const f=step(.0,.14,flight);
      for(let k=0;k<16;k++)paw.elements[k]=mix(leg.userData.sole.elements[k],align.elements[k],f);
    }
    const flex=leg.userData.fold;
    if(flex){
      origin.copy(A).applyMatrix4(paw);
      align.makeRotationX(flex).setPosition(origin);
      align.multiply(paw.makeTranslation(-A.x,-A.y,-A.z));
      paw.copy(align);
    }
    ankle.copy(A).applyMatrix4(paw);
    travel.subVectors(ankle,A);
    const rise=clamp(travel.y,-.06,.11);
    if(front){
      const f=clamp(travel.z,-.128,.143);
      socket.copy(C);
      socket.z+=.351*f;socket.y+=.0043*breath+.084*rise+.0037*flight-.0028*step(.085,.132,Math.abs(f));
      socket.x+=s*.004*flight;
      joint.lerpVectors(ankle,socket,.533);
      // Elbow comes back as the wrist folds. A reaching paw takes
      // its scapula with it rather than stretching a rubber tube.
      delta.subVectors(socket,ankle);
      const reach=Math.hypot(delta.y,delta.z);
      const back=.0194+.016*step(.201,.148,reach)+.023*flight;
      joint.y+=delta.z/Math.max(.085,reach)*back;
      joint.z-=delta.y/Math.max(.085,reach)*back;
      joint.z+=.009*step(-.029,-.104,f);
      joint.x+=s*(.0023+.005*flight);
      bone(shin[i],A,B,ankle,joint);
      bone(bends[i],B,C,joint,socket);
      upper[i].copy(bends[i]);
    }else{
      const f=clamp(travel.z,-.124,.123);
      // Digitigrade hind foot. The heel hangs behind the toes and
      // the stifle rotates forward, unlike an inverted human shin.
      const angle=.538+3.419*f+.114*flight;
      hock.set(ankle.x+(B.x-A.x)*.5-.25*travel.x,
        ankle.y+.0653*cos(angle)-.069*rise,ankle.z-.0653*sin(angle));
      socket.copy(D);
      socket.z+=.163*f;socket.y+=.0033*breath+.094*rise;
      socket.x+=s*.003*flight;
      joint.lerpVectors(hock,socket,.493);
      delta.subVectors(socket,hock);
      const r=Math.max(.05,Math.hypot(delta.y,delta.z));
      const radius=Math.sqrt(Math.max(.000225,.0841*.0841-.247*r*r));
      const bend=clamp(radius,.018,.064);
      joint.y-=delta.z*bend/r;
      joint.z+=delta.y*bend/r;
      joint.x+=s*(.001+.007*flight);
      bone(shin[i],A,B,ankle,hock);
      bone(bends[i],B,C,hock,joint);
      bone(upper[i],C,D,joint,socket);
    }
  }
  return {bends,upper,solve};
}
