import {beats} from './guard.js?v=6';
import {toe,iris,races,throat,manifolds,visor,mandible} from './mill.js?v=4';
import {instruments} from './diagnostics.js?v=4';
import {fittings} from './loom.js?v=4';
import * as T from 'three';
import {V,pi,tau,sin,cos,sides,X,Z,group,part,bitmap,box,panel,cyl,hoop,rod,hose,plate,bake,glow,hot,lamp,hex,tube,ball,bevel,cone,iron,pewter,steel,dark,black,brass,copper,chrome} from './forge.js?v=4';

const outward=[0,pi/2,0];
function screw(g,x,y,z,r=.024,s=1){
 cyl(g,dark,x,y,z,r*1.22,r*.4,Z,tube);
 cyl(g,steel,x,y,z+s*r*.38,r,r*.63,Z,hex);
 cyl(g,black,x,y,z+s*r*.71,r*.49,r*.05,Z,hex);
}
function bearing(g,x,y,z,r,s=1){
 const at=(c,k,a,b,geo)=>cyl(g,c,x,y,z+s*r*a,r*k,b*r,Z,geo);
 at(black,1,0,.5);at(iron,.96,.25,.14);at(pewter,.88,.34,.1);at(dark,.76,.4,.13);
 at(steel,.57,.45,.14);at(black,.43,.53,.07);at(pewter,.35,.6,.16,hex);at(iron,.23,.69,.03,hex);
 hoop(g,brass,x,y,z+s*r*.48,r*.64);
 races(g,x,y,z,r,s);
 const n=r>.18?10:5;
 for(let i=0;i<n;i++)screw(g,x+r*.82*cos(i*tau/n),y+r*.82*sin(i*tau/n),z+s*r*.39,r*.069,s);
}
const linkPlate=plate([[-.38,.48],[.35,.48],[.5,.38],[.29,.05],[.32,-.2],[.49,-.39],[.28,-.49],[-.29,-.49],[-.49,-.38],[-.26,.06],[-.5,.38]],.021);
const coil=new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:121},(_,i)=>V(cos(i*pi/6),i/10-6,sin(i*pi/6)))),288,.176,10,false);
function shock(parent,a,b,r){
 const p=V(...a),q=V(...b),dir=q.clone().sub(p),len=dir.length();
 const g=group(parent,...p.lerp(q,.5).toArray());g.quaternion.setFromUnitVectors(V(0,1),dir.normalize());
 cyl(g,chrome,0,0,0,r*.49,len);
 cyl(g,black,0,.13*len,0,r*.79,.63*len);
 for(let f of [-.22,.46]){
  cyl(g,steel,0,f*len,0,r*1.27,.054*len);
  cyl(g,brass,0,(f-.037)*len,0,r*1.14,.025*len);
 }
 part(g,coil,copper,0,.117*len,0,r,len*.05,r);
 return g;
}
const claw=plate([[-.55,-.19],[-.46,.1],[.15,.47],[.51,.32],[.49,-.38],[.09,-.46],[-.51,-.43]],.026);
function paw(g,rear,s){
 const toes=[];
 panel(g,dark,0,.12,0,.34,.16,.33);panel(g,pewter,-.03,.18,0,.28,.16,.29);
 cyl(g,iron,0,.235,0,.112,.38,Z);bearing(g,0,.235,s*.165,.104,s);
 for(let i=-1;i<=1;i++){
  const t=group(g,-.1,.13,i*.106);t.rotation.order='YXZ';t.rotation.y=i*.62;toes.push(t);
  const l=i===0?.37:.295;
  cyl(t,dark,0,0,0,.099,.156,Z);
  for(let d of sides)screw(t,0,0,d*.085,.046,d);
  part(t,claw,steel,-l*.46,-.009,0,l,.206,.138);
  panel(t,pewter,-l*.46,.046,0,l*.83,.046,.136,[0,0,.35]);
  panel(t,dark,-l*.65,-.105,0,l*.9,.044,.14);
  // Hooked, laminated talons. The rear set are shorter and blunter.
  const len=rear?.105:.186;
  rod(t,iron,[-l*.76,.016,0],[-l-.035,-.021,0],.073,hex,.062);
  toe(t,l,len);
  for(let j=0;j<4;j++){
   const x=-l*(.34+.151*j);
   panel(t,dark,x,.077+(x+l*.46)*.36,0,.012,.014,.099,[0,0,.35]);
  }
  for(let k=0;k<4;k++)box(t,iron,-l*(.48+.19*k),-.11,0,.031,.038,.159);
  for(let d of sides)screw(t,-l*.59,-.018,d*.07,.021,d);
 }
 part(g,claw,iron,.164,.073,0,.246,.138,.12,[0,pi,0]);return toes;
}
function leg(root,rear,s){
 const x=rear?1.025:-1.018,z=s*(rear?.524:.66);
 const swivel=group(root),plane=group(swivel);
 root=plane;
 const A=rear?.93:1.075,B=rear?.863:.82,C=rear?.84:.91;
 const segs=[A,B,C].map((l,i)=>{
  const g=group(root),w=[.265,.183,.166][i],dep=[.24,.177,.139][i];
  g.userData.zone=0;
  cyl(g,black,0,-l*.5,0,w*.31,l);
  for(const d of sides){
   part(g,linkPlate,d===s?pewter:iron,0,-l*.5,d*dep*.43,w,l,dep*.235);
   panel(g,iron,0,-l*.47,d*dep*.565,w*.24,l*.56,.017);
   for(let j=0;j<3;j++)screw(g,0,-l*(.27+j*.23),d*dep*.63,.017,d);
   rod(g,steel,[w*.45,0,d*.026],[w*.45,-l,d*.026],.022);
  }
  const side=(i===1?-1:1)*(rear?1:-1);
  shock(g,[side*w*.44,-l*.98,0],[side*w*.99,-l*.09,0],w*.33).userData.zone=2;
  rod(g,iron,[0,0,0],[side*w,-l*.09,0],w*.35,bevel,.075);
  bearing(g,side*w,-l*.09,s*.045,w*.23,s);
  hose(g,black,[[0,.03,0],[-side*w*.57,-l*.21,0],[-side*w*.46,-l*.73,.02],[0,-l,0]],.025);
  const r=i===0?.202:.12;
  cyl(g,iron,0,0,0,r,dep*1.67,Z);bearing(g,0,0,s*dep*.72,r,s);
  bearing(g,0,0,-s*dep*.79,r*.78,-s);
  if(i===0){
   // Outboard rocker, sprung to the lower hinge below.
   const t=group(g,-side*.087,-.226,s*.161);t.rotation.z=-side*.37;
   part(t,linkPlate,steel,0,0,0,.131,.553,.063);
   bearing(t,0,-.25,s*.032,.071,s);
   for(let j=-1;j<=1;j++)screw(t,0,j*.086,s*.036,.014,s);
   for(let j=0;j<3;j++)panel(g,j===0?brass:dark,.005,-l*(.63+.047*j),s*.141,.125,.018,.007,[0,0,.32]);
  }
  return g;
 });
 const ram=group(root),endCap=group(ram,0,-1);
 ram.userData.zone=2;
 cyl(ram,chrome,0,-.5,0,.025,1);
 cyl(ram,dark,0,-.29,0,.04,.52);
 part(ram,coil,brass,0,-.307,0,.047,.035,.047);
 for(let f of [.084,.533])cyl(ram,pewter,0,-f,0,.057,.048);
 bearing(endCap,0,0,.026*s,.061,s);
 cyl(segs[1],iron,0,-B,s*.159,.062,.15,Z);
 const foot=group(root),toes=paw(foot,rear,s);
 const off=(s>0?0:.5)+(rear?.58:0);
 const footX=x+(rear?.34:-.305);
 function update(hip,phase,move,drive,act){
  const p=(phase+off)%1,stance=.62-.176*T.MathUtils.smoothstep(drive,.55,1.34),u=Math.max(0,(p-stance)/(1-stance)),arc=sin(u*pi);
  const walk=p<stance?p-stance/2:stance/2+(1-stance)*u-u*u*(3-2*u);
  const dx=walk*2.02*move;
  // Swing each foot around the contact patch during an about-face.
  const q=(act.pivot+off)%1, swing=Math.max(0,(q-.56)/.44);
  const yaw=(swing*swing*(3-2*swing)-q+.28)*pi*.25*act.bank*act.step;
  const front=rear?0:1,fold=act.fold*front;
  const fx=footX-.61*front*act.stretch+(rear?-.35:.34)*act.doze*cos(yaw)+z*sin(yaw)+dx-.34*front*act.lunge+
    fold*(.31+.19*s*sin(act.t*5));
  const fz=z*cos(yaw)-footX*sin(yaw)+s*(.17*act.low+.31*fold+.09*front*act.lunge);
  const lift=arc*arc*(.317+.135*drive)*move+.263*act.step*sin(swing*pi)**2+
    fold*(2.66+.21*s*sin(act.t*4.23));
  // Solve in the plane through the shoulder and the new ankle.
  const tilt=Math.atan2(z-fz,hip.y-.235-lift);
  swivel.position.set(0,hip.y,z);swivel.rotation.x=tilt;plane.position.set(0,-hip.y,-z);
  const fy=hip.y-Math.hypot(hip.y-.235-lift,z-fz);
  foot.rotation.set(-tilt,yaw,.83*fold,'XYZ');
  foot.position.set(0,-.235,0).applyQuaternion(foot.quaternion);
  foot.position.x+=fx;foot.position.y+=fy;foot.position.z+=z;
  toes.forEach((t,i)=>{t.rotation.z=.59*arc*arc*move*(1-u)+fold*(.69+.28*sin(act.t*6+i));t.rotation.y=(i-1)*(.57+.21*act.low-.33*fold);});
  let bend=(rear?-.16:.46)-dx*.68+.4*arc*move+.57*fold;
  // Keep all three members rigid: fold the hock toward the shoulder
  // when the other two links approach their extension limit.
  const reach=Math.hypot(hip.x-fx,hip.y-fy),axis=Math.atan2(hip.x-fx,hip.y-fy);
  const limit=Math.acos(T.MathUtils.clamp((C*C+reach*reach-(A+B-.016)**2)/(2*C*reach),-1,1));
  bend=axis+T.MathUtils.clamp(bend-axis,-limit,limit);
  const kx=fx+C*sin(bend),ky=fy+C*cos(bend);
  const vx=kx-hip.x,vy=ky-hip.y,h=Math.hypot(vx,vy);
  const a=Math.atan2(vx,-vy)-Math.acos(T.MathUtils.clamp((A*A+h*h-B*B)/(2*A*h),-1,1));
  const ex=hip.x+A*sin(a),ey=hip.y-A*cos(a);
  const place=(bone,x,y,u,v,l)=>{
   bone.position.set(x,y,z);bone.rotation.z=Math.atan2(u-x,y-v);bone.scale.y=Math.hypot(u-x,v-y)/l;
  };
  place(segs[0],hip.x,hip.y,ex,ey,A);
  place(segs[1],ex,ey,kx,ky,B);place(segs[2],kx,ky,fx,fy,C);
  const lever=(rear?-1:1)*.1774;
  place(ram,hip.x+lever*cos(a)+.459*sin(a),hip.y+lever*sin(a)-.459*cos(a),kx,ky,1);
  ram.position.z+=s*.185;endCap.scale.y=1/ram.scale.y;
 }
 return {update,foot,upper:segs[0],lower:segs[2],anchor:V(x,rear?2.4:2.62,z),rear,s};
}
const cheek=plate([[-.55,-.13],[-.49,.03],[-.12,.19],[.26,.52],[.55,.4],[.39,-.05],[-.16,-.51],[-.4,-.47]],.018);
const brow=plate([[-.52,-.47],[-.43,-.13],[.27,.48],[.49,.31],[.21,-.06],[-.26,-.46]],.02);
const tooth=plate([[-.49,-.5],[-.231,-.114],[-.27,.48],[.312,.46],[.248,.09],[.094,-.12]],.008);
function horn(parent,s){
 const ear=group(parent,-.39,.23,s*.27);
 const spine=(u,b=0)=>[.28*u+.57*u*u+1.25*b*(1-u)**.78,u*1.07,s*(.145*u+.054*sin(u*pi))];
 for(let j=0;j<19;j++){
  const f=j/19,t=(j+1)/19,width=.033*(1-f)+.007;
  rod(ear,dark,spine(f),spine(t),.117*(1-f)+.011,bevel,width*1.45);
  for(let d of sides)rod(ear,d===1?pewter:steel,spine(f,d*.142),spine(t,d*.142),width*.83,tube,width*1.07);
  rod(ear,iron,spine(f,-.117),spine(t,.117),width*.415);
  if(j%4===0){let [x,y,z]=spine(f,.145);screw(ear,x,y,z+s*width,width*.67,s);}
 }
 cyl(ear,iron,0,0,0,.146,.19,Z);bearing(ear,0,0,s*.092,.106,s);return ear;
}
function face(body){
 const g=group(body,-1.887,2.66,0),ears=[],flares=[],jaws=[],eyes=[];g.userData.zone=0;
 // Skull wrapped around the turbine's axis
 part(g,ball,dark,-.321,-.025,0,.413,.366,.342);
 for(let i=0;i<9;i++){
  const u=i/8,x=-.913+.635*u,y=.16+.209*sin(u*1.47);
  panel(g,i%3===0?steel:iron,x,y,0,.092,.051,.086+u*.121,[0,0,.44*cos(u*1.47)]);
  for(let s of sides)cyl(g,dark,x,y+.027,s*(.024+.037*u),.012,.014,null,hex);
 }
 for(let j=0;j<5;j++){
  const t=j/6;
  cyl(g,j%2?iron:black,-.2-.72*t,-.04-t*.077,0,.36-.093*t,.133,X,hex);
 }
 for(let s of sides){
  ears.push(horn(g,s));visor(g,s);
  part(g,cheek,steel,-.379,.082,s*.284,.74,.411,.11,[s*.04,-s*.19,.16]);
  part(g,cheek,dark,-.6,-.005,s*.302,.55,.272,.079,[0,-s*.16,0]);
  // Deep-set slotted optical banks
  const eye=group(g,-.729,.067,s*.281);eye.rotation.order='YXZ';eye.rotation.y=-s*.52;eye.rotation.z=.54;
  panel(eye,black,0,0,0,.464,.154,.083);
  panel(eye,brass,0,0,s*.043,.339,.051,.015);
  const pupil=group(eye);iris(eye,pupil,s);
  for(let i=0;i<6;i++){
   const x=(i-2.5)*.046;
   part(eye,bevel,0xffffff,x,0,s*.058,.037,.034,.02,null,hot);
   if(i===1||i===4)cyl(pupil,0xffffff,x,0,s*.077,.02,.018,Z,tube,lamp);
  }
  flares.push(glow(pupil,0,0,s*.111,.425,0xff4b09,1.06));
  for(let i=0;i<4;i++){
   const x=-.86+i*.107;
   rod(g,iron,[x,.163+i*.05,s*.258],[x+.063,.191+i*.047,s*.273],.019,hex);
   rod(g,black,[x+.04,.204+i*.047,s*.213],[x+.09,.223+i*.047,s*.214],.021,hex);
  }
  part(g,brow,pewter,-.616,.202,s*.316,.85,.44,.104,[0,-s*.41,.003]);
  part(g,brow,steel,-.761,-.076,s*.297,.59,.32,.064,[0,-s*.34,0]);
  panel(g,steel,-.56,.263,s*.139,.789,.098,.214,[s*-.51,-s*.26,.36]);
  panel(g,iron,-.32,.335,s*.069,.669,.043,.099,[0,-s*.14,.266]);
  for(let i=0;i<5;i++){
   const t=i/4;
   screw(g,-.925+.637*t,.041+.256*t,s*(.23+.231*t),.022,s);
   panel(g,dark,-.42+.068*i,.35+i*.015,s*.14,.029,.039,.123,[-s*.44,-s*.17,.29]);
  }
  // Laminated brow strips, optical shutters, and recessed cheek vents.
  const lid=group(eye,0,.056,s*.063);
  eyes.push({pupil,lid,s});
  panel(lid,iron,0,0,0,.403,.044,.073);
  panel(eye,dark,-.02,-.044,s*.055,.371,.018,.071);
  for(let i=-2;i<=2;i++){
   const x=i*.075;
   screw(lid,x,0,s*.038,.012,s);
   panel(eye,iron,x,-.104,s*.039,.016,.064,.028,[0,0,-.32]);
  }
  for(let i=0;i<5;i++){
   const x=-.9+.107*i;
   const y=.152+i*.056;
   panel(g,steel,x,y,s*(.226+i*.041),.107,.036,.056,[0,-s*.36,.42]);
   screw(g,x,y,s*(.259+i*.041),.014,s);
  }
  // Swept cheek vanes and the irregular metal gumline.
  for(let n=0;n<4;n++){
   const x=-.67+n*.128;
   part(g,brow,n%2?iron:steel,x,-.125+.053*n,s*(.331+.017*n),.304,.139,.037,[0,-s*.16,-.05]);
   rod(g,chrome,[x,-.144+.046*n,s*.303],[x-.016,-.273+.039*n,s*.317],.032,cone);
  }
  bearing(g,-.16,-.04,s*.363,.146,s);
  shock(g,[-.886,-.195,s*.21],[-.216,-.163,s*.323],.055);
  const jaw=group(g,-.18,-.093,s*.29);jaws.push(jaw);mandible(jaw,s);
  part(jaw,cheek,iron,-.41,-.172,0,.874,.227,.106,[0,-s*.077,.27]);
  rod(jaw,pewter,[-.873,-.28,-s*.04],[0,-.036,0],.036);
  for(let j=0;j<5;j++)screw(jaw,-.76+j*.15,-.278+.041*j,s*.056,.023,s);
  rod(jaw,chrome,[-.84,-.22,-s*.057],[-.919,-.431,-s*.092],.061,cone);
  for(let n=0;n<6;n++){
   const x=-.79+n*.097;
   rod(jaw,pewter,[x,-.21+n*.031,-s*.012],[x-.021,-.087+n*.027,-s*.038],.033,cone);
  }
  // Opposed, recurved lower pincers close on a cargo lifting bar.
  part(jaw,brow,steel,-.925,-.289,0,.39,.168,.079,[0,-s*.09,-.614]);
  screw(jaw,-1.046,-.33,s*.012,.029,s);
  rod(jaw,iron,[-.77,-.265,0],[-1.059,-.342,-s*.038],.063,hex);
  rod(jaw,steel,[-1.047,-.342,-s*.038],[-1.22,-.339,-s*.119],.052);
  rod(jaw,chrome,[-1.22,-.339,-s*.119],[-1.312,-.21,-s*.172],.058,cone);
  hose(g,black,[[-.12,-.28,s*.11],[.08,-.41,s*.14],[.38,-.34,s*.21],[.59,-.23,s*.11]],.062);
 }
 // Paired concentric races, swept stator blades and contra-rotating cutter crowns
 g.scale.set(1.144,1.148,1.231);
 const hub=group(g,-1.028,-.134,0);hub.rotation.y=-pi/2;hub.userData.zone=2;
 hub.scale.set(1.139,1.164,1.05);
 const hook=group(g,-1.312,-.386,0);
 const fangBones=[];

 const rotors=[];
 for(let i=0;i<3;i++){
  const r=.281-i*.024;hoop(hub,[pewter,iron,brass][i],0,0,.063+.021*i,r,null,1.28);
 }
 for(let i=0;i<12;i++){
  const r=i*tau/12;
  screw(hub,.277*cos(r),.277*sin(r),.099,.017);
  panel(hub,iron,.288*cos(r),.288*sin(r),-.006,.036,.098,.176,[0,0,r]);
  const guard=group(hub);guard.rotation.z=r;
  panel(guard,steel,.284,0,.104,.051,.089,.041);
  screw(guard,.282,0,.129,.014);
  panel(guard,black,.308,0,-.022,.01,.04,.077);
 }
 const canine=plate([[-.37,.48],[.36,.48],[.27,.21],[.01,-.12],[-.62,-.53],[-.32,-.098],[-.25,.26]],.018);
 for(let i=0;i<21;i++){
  const fang=group(hub);fang.rotation.z=i*tau/21;
  const l=(i%3===0?.137:.096)+.014*sin(i*19);
  rod(fang,iron,[0,.245,.112],[.014,.22,.186],.023);
  const pivot=group(fang,.014,.22,.183);fangBones.push(pivot);
  part(pivot,canine,i%3===0?chrome:pewter,0,-l*.405,0,.057,l,.037,[0,.3,.32]);
  screw(pivot,0,0,.02,.012);
  rod(fang,iron,[0,.258,.14],[.025,.242,.171],.021);
 }
 for(let j=0;j<2;j++){
  const rotor=group(hub,0,0,.092-j*.116);rotors.push(rotor);
  for(let i=0;i<24;i++){
   const b=group(rotor);b.rotation.z=i*tau/24;
   part(b,tooth,j?iron:pewter,0,.198-j*.024,0,.04,.091,.028,[.63,j?.32:-.28,j?-.37:.29]);
  }
 }
 throat(hub,rotors);
 hoop(hub,iron,0,0,.167,.237);
 const core=new T.PointLight(0xff590b,0,.91);hub.add(core);core.position.z=.225;
 flares.push(glow(hub,0,0,.148,.38,0xff480a,.3));
 return {g,hub,hook,update(t,phase,move,look,cry,act){
  const {bite,grip,shake,hurl,low,rear,lunge}=act;
  const direction=act.scan+(1-act.breach)*look.x*.63*(1-lunge)+shake*.44+hurl*1.08*act.bank;
  for(const {pupil,lid,s} of eyes){
   pupil.position.x=-s*act.eyes*.061;
   lid.position.y=.056-.056*act.doze-.011*act.stress-.024*Math.max(0,cos(t*1.53))**73;
  }
  const tilt=.294+act.pitch-.077*act.stretch+.034*act.doze+.13*act.jam*sin(15*t)+.05*cos(phase*tau*2)*move+.05*sin(t*1.82)+(1-act.breach)*look.y*.28
    -cry*.57*(1-lunge)+rear*.8+low*.238-lunge*.194-shake*.112-grip*.156-hurl*.33;
  g.rotation.set((.073*sin(t*1.37)+look.x*.14+shake*.216)*(1-bite),
    (1-bite)*direction,T.MathUtils.lerp(tilt,.235,bite),'YZX');
  ears.forEach((e,i)=>{e.rotation.x=sides[i]*(.19+.066*sin(t*2+i)+cry*.28);
   e.rotation.z=-.49-.72*act.doze-.32*Math.max(0,cos(t*2.92+i))**26-.23*cry-.23*low;});
  jaws.forEach((j,i)=>{
   j.rotation.z=(.048+.03*sin(6*t)+cry*.27+.119*bite+.23*hurl)*(1-grip);
   j.rotation.y=sides[i]*(cry*.14+.084*bite+.18*hurl-.117*grip);
  });
  fangBones.forEach((p,i)=>p.rotation.x=-.28+.17*sin(t*3+i*.58)-cry*.72-.29*grip);
  core.intensity=.002+cry*.221+grip*.073;
  rotors[0].rotation.z=-act.shaft*1.82-phase*1.4-cry*2;rotors[1].rotation.z=act.shaft*2.3+cry*3;
  flares.forEach((f,i)=>f.material.opacity=act.power*((i===2?.023:1.11)+cry*(i===2?.194:.67)+.044*sin(7*t)));
 }};
}
function tail(body){
 const joints=[];let parent=body;
 for(let i=0;i<19;i++){
  const t=i/19,l=.197-.046*t,r=.211-.124*t;
  const g=i===0?group(body,1.31,2.43):group(parent,.197-.046*(i-1)/19);
  parent=g;joints.push(g);
  cyl(g,black,l*.51,0,0,r*.694,l*1.22,X);
  cyl(g,brass,l*.25,0,0,r*.79,l*.26,X);
  cyl(g,iron,l*.63,0,0,r,l*.56,X,hex);
  cyl(g,steel,l*.41,0,0,r*1.03,.018,X,hex);
  for(let j=0;j<6;j++){
   const edge=group(g);edge.rotation.x=(j+.5)*tau/6;
   panel(edge,j%3?steel:pewter,l*.65,0,r*.868,l*.65,r*.821,.032,[0,.117,0]);
   screw(edge,l*.56,0,r*.869+.021,.016);
   if(i<13){
    panel(edge,dark,l*.393,0,r*.87+.019,.019,r*.57,.009);
    panel(edge,j%2?brass:iron,l*.825,0,r*.87+.016,.012,r*.71,.009);
   }
  }
 }
 for(let i=0;i<10;i++){
  let tip=u=>[.1+.38*u,-.35*u*u,0];
  rod(parent,pewter,tip(i/10),tip((i+1)/10),.084-.007*i,hex,.059-.005*i);
 }
 return {joint:joints[11],update(t,phase,move,cry,act){
  joints.forEach((g,i)=>{
   const u=i/18, sway=sin(t*1.79-u*4.14),walk=sin(phase*tau-u*4);
   g.rotation.y=(i===0?.172:.052)*(sway+.51*walk*move)-.013;
   g.rotation.z=i===0?-.278+.069*sin(t*2)+cry*.16+1.16*act.rear-.08*act.low+act.step*.39:-.014-.124*u**4+.03*cos(t*2-u*6)+.016*move*walk;
   g.rotation.y=T.MathUtils.lerp(g.rotation.y,-.186,act.doze);
   g.rotation.z=T.MathUtils.lerp(g.rotation.z,i===0?-.64:.038,act.doze);
  });
 }};
}
function chassis(body){
 const gears=[],pumps=[],belts=[];
 const stamp=bitmap(512,(c,n)=>{
  c.fillStyle='#25252a';c.fillRect(0,0,n,n);c.strokeStyle=c.fillStyle='#f5cc8e';c.lineWidth=9;c.strokeRect(15,18,482,476);
  c.font='900 141px Arial';c.fillText('IH / 037',30,223,446);
  c.font='bold 50px monospace';c.fillText('SERVO   •   MK IV',30,316,443);
  for(let i=0;i<86;i++)c.fillRect(42+5*i,353,1+Math.round(3*cos(i*i)**2),81);
 });
 stamp.colorSpace=T.SRGBColorSpace;
 const badge=new T.MeshStandardMaterial({map:stamp,metalness:.39,roughness:.42});
 const vertebra=u=>[-1.72+u*3.14,2.834+.539*sin(u*pi)-u* .166,.315+.14*sin(pi*u)];
 const rail=u=>{const [x,y,z]=vertebra(u);return [x,y-.392,z+.022]};
 for(let j=0;j<10;j++){
  const [x,y,z]=vertebra(j/10);
  cyl(body,dark,x,y-.264,0,.106,.64,Z);
  for(let i=0;i<4;i++)cyl(body,iron,x,y-.264,(i-1.5)*.108,.16,.044,Z);
  rod(body,black,[x,y-.246,0],[x+.37,y-.246,0],.218);
 }
 for(let s of sides){
  const P=(fn,u)=>{let [x,y,z]=fn(u);return [x,y,z*s]};
  for(let i=0;i<=10;i++){
   const a=P(vertebra,i/10),b=P(rail,i/10);let [x,y,z]=a;
   if(i<10){
    for(let f of [vertebra,rail])rod(body,steel,P(f,i/10),P(f,(i+1)/10),.095,bevel,.081);
    const p=group(body,x+.154,y-.205,z);
    cyl(p,dark,0,0,0,.107,.324,X);
    for(let j=-2;j<=2;j++)cyl(p,j===0?brass:iron,j*.049,0,0,.126,.027,X);
    for(let j of sides)hoop(p,steel,j*.111,0,0,.119,outward);
   }
   if(i%2===0){
    rod(body,pewter,a,b,.087,bevel,.099);
    rod(body,iron,a,[x,y+.074,0],.079,bevel,.104);
    rod(body,iron,b,[x*.83,y-.65,s*.236],.083,bevel,.092);
    for(let [u,v,w] of [a,b])screw(body,u,v,w+s*.059,.041,s);
   }
  }
  const bay=group(body,-.025,2.155,s*.31);
  bay.userData.zone=3;
  cyl(bay,dark,0,0,0,.223,1.59,X);
  part(bay,ball,iron,.07,0,0,.391,.289,.289);
  for(let j=-5;j<=5;j++){
   const r=.289*Math.sqrt(1-(j*.152)**2);
   cyl(bay,j===0?brass:steel,.071+j*.056,0,0,r+.025,.027,X);
  }
  for(let a of sides){
   rod(bay,pewter,[-.28,.022*a,s*.273],[.41,.022*a,s*.273],.016);
   const x=.067+a*.343;
   cyl(bay,iron,x,0,0,.239,.061,X);
   panel(bay,brass,x,0,s*.245,.055,.129,.111);
   for(let u of sides)screw(bay,x,.039*u,s*.305,.013,s);
   for(let k=0;k<6;k++)cyl(bay,k%3===0?iron:dark,x+a*(.043+k*.024),0,0,.231,.014,X);
  }
  const tag=group(bay,-.49,.047,s*.222);
  panel(tag,brass,0,0,0,.237,.108,.033);
  const name=new T.Mesh(new T.PlaneGeometry(.177,.092),badge);name.position.z=s*.017;name.rotation.y=s<0?pi:0;tag.add(name);
  for(let k of sides)screw(tag,.105*k,0,s*.019,.012,s);
  // Independent cam followers behind the outer truss
  for(let j=0;j<5;j++){
   const p=group(body,(j-2)*.239,2.55,s*.255);p.rotation.z=(j-2)*-.18;
   p.userData.zone=3;
   cyl(p,iron,0,.167,0,.104,.31);
   cyl(p,brass,0,.049,0,.114,.04);
   const piston=group(p);
   cyl(piston,chrome,0,-.106,0,.054,.368);
   cyl(piston,black,0,-.251,0,.086,.071);
   pumps.push(piston);
  }
  for(let d of sides){
   const x=d>0?1.025:-1.018,y=d>0?2.4:2.62,r=d>0?.294:.36,z=s*(d>0?.358:.439);
   cyl(body,dark,x,y,0,r*.885,Math.abs(z*2),Z);
   const wheel=group(body,x,y,z);gears.push(wheel);wheel.userData.zone=2;
   for(let i=0;i<28;i++){
    const a=i*tau/28;
    box(wheel,iron,r*cos(a),r*sin(a),0,.076,.052,.128,[0,0,a]);
   }
   bearing(wheel,0,0,0,r,s);
   for(let j=0;j<4;j++)cyl(body,j%2?black:steel,x,y,z*(j*.197+.165),r,.052,Z);
   rod(body,steel,[x,y,z],[x*.74,2.08,s*.326],.132,bevel,.112);
   bearing(body,x*.715,2.06,s*.387,.151,s);
   shock(body,[x*.89,y,z*.6],[x*.368,2.547,s*.411],.089);
   rod(body,pewter,[x*.365,2.548,s*.441],[x*.192,2.964,s*.466],.071,bevel,.061);
   screw(body,x*.365,2.548,s*.479,.041,s);
  }
  // Roller chain driven over a pair of sprockets and a return idler
  const belt=new T.CatmullRomCurve3([[-.956,2.94],[-.667,2.723],[-.341,2.224],[.1,2.016],[.56,2.129],[.918,2.65],[1.248,2.535],[1.225,2.283],[.614,1.989],[-.11,1.842],[-.592,2.213],[-1.247,2.512],[-1.264,2.776]].map(([x,y])=>V(x,y,s*.587)),true);
 const links=[];
 for(let j=0;j<82;j++){
  const p=group(body);links.push(p);p.userData.zone=2;
  panel(p,j%2?dark:iron,0,0,0,.089,.052,.054);
  cyl(p,steel,.032,0,0,.017,.082,Z,tube);
 }
 belts.push({links,path:Array.from({length:1641},(_,i)=>belt.getPointAt(i/1640))});
 for(let j=0;j<3;j++)hose(body,j===1?brass:black,[[-1.59,2.692,s*(.21+.047*j)],[-1.25,2.31,s*(.203+.051*j)],[-.55,1.815+.061*j,s*.22],[.32,1.766+.052*j,s*.17],[1.139,2.439,s*.28]],.026);
 rod(body,iron,[-1.96,2.61,s*.182],[-1.15,2.59,s*.257],.231,bevel,.134);
 shock(body,[-1.894,2.72,s*.301],[-1.204,3.036,s*.345],.085);
 rod(body,steel,[-1.972,2.71,s*.303],[-1.33,3.065,s*.378],.094,bevel,.077);
 bearing(body,-1.703,2.651,s*.338,.178,s);
 }
 for(let j=0;j<7;j++)cyl(body,j%2?steel:dark,-1.874+.076*j,2.61,0,.247,.065,X);
 return (t,phase)=>{
  const a=t*.61+phase*3.78;
  gears.forEach((p,i)=>p.rotation.z=a*(i%2?1.22:1));
  pumps.forEach((p,i)=>p.position.y=.056*sin(a*4+i*2.47));
  for(const {links,path} of belts){
   for(let j=0;j<82;j++){
    const f=((j+a*4.2)%82)*20,k=Math.floor(f),p=path[k],q=path[k+1];
    links[j].position.lerpVectors(p,q,f-k);
    links[j].rotation.z=Math.atan2(q.y-p.y,q.x-p.x);
   }
  }
 };
}
export function build(scene){
 const root=group(scene),body=group(root);
 const blades=[];let damagedAt=-1;
 const drive=chassis(body),head=face(body),whip=tail(body);
 // Overlapping shoulder blades and a hunched, ridged spine.
 for(let s of sides){
  for(let i=0;i<5;i++){
   const blade=group(body,-1.32+i*.21,2.988+i*.071,s*.428);
   blade.userData.zone=0;blades.push({blade,s,i});
   blade.rotation.set(-s*.48,-s*.13,.164);
   part(blade,cheek,i%2?iron:steel,0,0,0,.51,.332,.069,[0,0,.061]);
   rod(blade,pewter,[-.22,-.058,s*.046],[.167,.16,s*.046],.015);
   for(let j=0;j<3;j++)screw(blade,-.116+j*.102,-.047+j*.047,s*.038,.017,s);
  }
  for(let i=0;i<8;i++){
   const u=i/7,y=3.012+.415*sin(.31+u*2.86)-u*.27;
   part(body,brow,iron,-.951+.256*i,y+.092,s*.113,.465,.263*(1.1-u*.65),.073,[s*.31,0,.193]);
  }
  for(let i=0;i<3;i++){
   hose(body,i===2?iron:black,[[-1.84,2.58,s*(.251+.043*i)],[-1.65,2.21+i*.049,s*.339],[-1.27,2.32,s*.39]],.023);
  }
 }
 const legs=sides.flatMap(s=>[leg(root,false,s),leg(root,true,s)]);
 const engine=group(body,.01,2.28,.43);
 const gauges=sides.map(s=>manifolds(body,s));
 const loom=fittings(body,legs);
 const batch=instruments(scene,bake(scene,root),root);
 const hip=V();
 function pose(act,look){
  const {t,phase,move,speed,cry,yaw,rear,bite,low,lunge,slam}=act;
  const stride=phase*tau;
  root.rotation.y=yaw;
  root.position.set(act.px||0,0,act.pz||0);
  if(act.fight?.name==='rip'&&act.fight.u>=beats.rake&&damagedAt<0){
   damagedAt=t;
   // Heat discoloration stays on the three struck plates in every pose.
   const buckled=blades.slice(0,3).map(o=>o.blade);
   for(const [mesh,items] of batch.draws)items.forEach(([g,m,col],i)=>{
    if(!buckled.includes(g))return;
    mesh.setColorAt(i,col.clone().lerp(new T.Color(0x9b3819),.68));
    mesh.instanceColor.needsUpdate=true;
   });
  }
  const bend=damagedAt<0?0:T.MathUtils.smoothstep(t-damagedAt,0,.15);
  for(const {blade,s,i} of blades){
   blade.rotation.x=-s*(.48+.12*sin(stride+i*.4)*move+.35*act.vent+.076*sin(t*3-i*.44)*act.power);
   blade.position.y=2.988+i*.071+.062*move*cos(stride+i*.24)+.12*act.vent+.045*s*act.roll;
   if(s===-1&&i<3){
    // Two bent vanes lift out of alignment; the front one chatters on its bolt.
    const fold=bend*(1-i*.35);
    blade.rotation.x+=fold*(.96+.12*sin(18*t));
    blade.rotation.z=.164-.78*fold;
    blade.position.z=-.428-.192*fold;
    blade.position.y+=fold*.136;
   }
  }
  body.rotation.x=.106*act.roll;

  const pitch=.037+.303*act.stretch+.13*act.doze+.031*sin(stride*2+.8)*move+.015*sin(1.86*t)-.098*cry*(1-lunge)+.146*low-1.074*rear+.106*slam;
  body.rotation.z=T.MathUtils.lerp(pitch,.24,bite);
  // Rotate about the pelvis rather than stretching the legs when it stands.
  const x=T.MathUtils.lerp(1.025+.048*move*sin(stride*2)+.132*low-.364*lunge+.184*rear,1,bite);
  const y=T.MathUtils.lerp(2.4-act.crouch+move*(.039+.044*speed)*cos(stride*2)+.177*rear,2.219,bite);
  const c=cos(body.rotation.z),d=sin(body.rotation.z);
  body.position.set(x-1.025*c+2.4*d,y-1.025*d-2.4*c,(.084*sin(stride)*move+.062*act.search)*(1-bite));
  body.updateMatrix();
  for(let l of legs)l.update(hip.copy(l.anchor).applyMatrix4(body.matrix),phase,move,speed,act);
  head.update(t,phase,move,look,cry,act);whip.update(t,phase,move,cry,act);drive(act.shaft,phase);loom.update(act);for(const gauge of gauges)gauge(act);
  batch.sync(act);
 }
 return {root,pose,legs,shoulder:blades[0].blade,ports:loom.ports,batch,draws:batch.draws,focus:[null,head.g,engine,legs[2].foot,whip.joint],head};
}
