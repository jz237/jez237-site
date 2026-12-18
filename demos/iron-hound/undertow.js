// Undertow. The old ten-segment dorsal ridge is now the back of a
// deep-water salvage machine. -Z is the snout, the keel trails out to sea.
import * as T from 'three';
const M=T.MathUtils;
import {V,group,cyl,rod,hoop,part,panel,box,glow,bake,plate,ball,cone,tube,hex,
 X,Z,black,steel,chrome,iron,pewter,brass,copper,sides,tau,sin,cos,pi} from './forge.js?v=4';
import {beats as b,ramp as s,pulse as p} from './guard.js?v=6';
const shell=0x306369,deep=0x192d36,rim=0x769a92,kelp=0x447978,ice=0x53faff;
const light=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false});
const edge=plate([[-.5,.02],[-.39,-.23],[.15,-.45],[.49,-.4],[.39,.1],[.08,.49],[-.26,.44]]);
const barb=plate([[-.5,-.33],[-.31,-.49],[.3,-.26],[.53,.51],[.18,.16],[.03,.05],[-.35,.09]],.025);
const Y=V(0,1,0),dir=V(),cross=[0,pi/2,0];
function hub(g,x,y,z,r,k,lit=true){
 const at=group(g,x,y,z);
 for(const [m,w,d] of [[black,1,.04],[pewter,.93,.12],[shell,.88,.19],[black,.68,.26],[brass,.41,.32],[deep,.32,.39]]){
  cyl(at,m,k*r*d,0,0,w*r,r*.17,X);
 }
 hoop(at,chrome,k*r*.27,0,0,r*.83,cross);
 for(let i=0;i<12;i++){
  const a=i*tau/12;
  cyl(at,i%3?iron:brass,k*r*.32,.77*r*cos(a),.77*r*sin(a),.069*r,r*.09,X,hex);
 }
 if(lit)cyl(at,ice,k*r*.49,0,0,r*.19,r*.06,X,tube,light);
 return at;
}
function skull(root){
 const head=group(root),jaw=group(head,0,-.14,.04),rotors=[],eyes=[];
 part(head,ball,deep,0,.08,.05,.84,.71,.82);
 part(head,ball,shell,0,.36,.13,.79,.48,.85);
 panel(head,black,0,.045,-.81,1.03,.29,1.31);
 panel(jaw,deep,0,-.33,-.77,.86,.21,1.39);
 // The snout has overlapping bands, a recessed intake and disruptively
 // long, interleaved chrome teeth. Lower teeth travel with the hinge.
 for(let i=0;i<7;i++){
  const f=i/6,z=-.29-f*1.14;
  panel(head,i===6?rim:i%2?shell:kelp,0,.33-.155*f,z,1.29-.36*f,.47-.22*f,.216,[.14,0,0]);
  panel(jaw,i===5?brass:shell,0,-.41+.04*f,z,1.08-.19*f,.21,.211);
  for(let k of sides){
   cyl(head,iron,k*(.47-.16*f),.586-.27*f,z,.042,.038,null,hex);
   box(head,ice,k*(.65-.18*f),.234-.11*f,z,.016,.032,.116,null,light);
   cyl(jaw,pewter,k*(.55-.1*f),-.406,z,.041,.039,X,hex);
  }
 }
 for(let k of sides){
  for(let i=0;i<12;i++){
   const f=i/11,z=-.35-1.16*f,x=k*(.542-.142*f);
   const len=i===9?.61:i%3===0?.35:.22;
   rod(head,i%3?pewter:chrome,[x,.04,z],[x+.052*k,-len,z+.062],.069,cone);
   rod(jaw,chrome,[x-.068*k,-.32,z-.04],[x-.09*k,-.09+.053*cos(i*3),z+.016],.054,cone);
  }
  const cheek=group(head,k*.747,.175,.015);
  hub(cheek,0,-.24,.21,.486,k);
  const rotor=group(cheek,k*.194,-.24,.21);rotors.push(rotor);
  for(let i=0;i<14;i++){
   const a=i*tau/14;
   box(rotor,i%3?rim:ice,0,.24*cos(a),.24*sin(a),.045,.114,.039,[a+.31,0,0],i%3?undefined:light);
  }
  // Hooded compound optics and a gill fan.
  for(let j=0;j<3;j++){
   const x=k*(.845-j*.047),y=.347+.086*j,z=-.391+.204*j,r=.151-.032*j;
   cyl(head,black,x,y,z,r,.226,X);
   hoop(head,brass,x+k*.118,y,z,r,cross);
   cyl(head,j?ice:0xeaffff,x+k*.121,y,z,r*.71,.03,X,tube,light);
   eyes.push(glow(head,x+k*.151,y,z,r*8,0x00eaff,j?.73:1.52));
  }
  part(head,edge,rim,k*.764,.651,-.071,.96,.26,.405,[0,-pi/2,.32]);
  for(let j=0;j<5;j++){
   const g=group(head,k*(.51+.071*j),.57-.19*j,.51);
   g.rotation.set(.04,.24*k,.06*k);
   part(g,edge,j%2?kelp:shell,0,0,0,1.21,.36,.11,[0,-pi/2,.17]);
   rod(g,chrome,[0,.04,-.34],[.02*k,.14,.35],.024);
   cyl(g,brass,.08*k,.04,-.31,.049,.045,X,hex);
  }
  rod(head,shell,[k*.45,.53,.19],[k*.77,1.21,1.15],.194,cone);
  for(let j=0;j<6;j++)cyl(head,j%2?iron:rim,k*(.452+j*.038),.56+j*.081,.22+j*.116,.205-.021*j,.048,[.94,0,-k*.28]);
  rod(jaw,brass,[k*.48,-.42,-.94],[k*.79,-.19,.12],.063);
  rod(jaw,pewter,[k*.47,-.423,-1.21],[k*.62,-.69,-1.69],.104,cone);
 }
 for(let j=0;j<5;j++){
  const g=group(head,0,.64,.69-j*.24);
  part(g,barb,steel,0,.19,0,.59,.71-j*.084,.135,[0,-pi/2,0]);
  cyl(g,brass,0,.015,0,.075,.24,X);
 }
 for(let i=-3;i<=3;i++)box(head,i%2?black:ice,i*.094,.163,-1.549,.052,.114,.027,null,i%2?undefined:light);
 return {head,jaw,eyes,rotors};
}
function spine(root,i){
 const g=group(root);
 part(g,ball,deep,0,0,0,.86,.77,.59);
 for(let j=-1;j<=1;j++){
  const z=j*.155;
  cyl(g,j===0?black:shell,0,0,z,.764,.141,Z);
  hoop(g,j===1?brass:steel,0,0,z,.756,null,.67);
 }
 for(let k of sides){
  for(let j=0;j<3;j++){
   const a=.28+j*.52,x=k*.783*sin(a),y=.739*cos(a);
   const scute=group(g,x,y,0);scute.rotation.z=-k*a;
   panel(scute,j===0?rim:j===1?shell:kelp,0,0,.064,.414,.16,.597,[.26,0,0]);
   box(scute,ice,0,.089,.031,.29,.021,.053,null,light);
   for(let l of sides)cyl(scute,brass,l*.138,.11,-.084,.029,.056,null,hex);
  }
  cyl(g,iron,k*.84,-.09,0,.167,.142,X);
  cyl(g,brass,k*.93,-.09,0,.098,.053,X,hex);
  rod(g,steel,[k*.64,.27,0],[k*1.33,.44,.59],.134,cone);
 }
 const fin=group(g,0,.732,.01);
 part(fin,barb,i%2?kelp:shell,0,.25,0,.663,.96,.131,[0,-pi/2,0]);
 rod(fin,rim,[0,.038,-.18],[0,.706,.332],.067,cone);
 cyl(fin,brass,0,.04,0,.101,.267,X);
 return {g,fin};
}
// When the near wrist separates, expose the pulled ends of its loom.
// Each lead is a string of rigid ferrules hanging from the moving stump.
function loom(root){
 const ends=[V(),V()],fray=group(root);
 const leads=Array.from({length:5},(_,j)=>Array.from({length:7},(_,i)=>{
  const link=group(fray);
  cyl(link,i===6?copper:i===5?pewter:j%2?black:0x843520,0,.5,0,i===5?.028:.02,1.16,null,tube);
  if(i===6)cyl(link,ice,0,.98,0,.017,.13,null,tube,light);
  return link;
 }));
 return (u,wrist)=>{
  const f=s(u,b.rip,b.rip+.32);
  if(!f){fray.position.y=-15;return;}
  fray.position.y=0;
  leads.forEach((links,j)=>{
   const [a,q]=ends;a.copy(wrist);
   links.forEach((link,i)=>{
    const l=(i+1)/7;
    q.copy(wrist);q.x+=f*l*((j-2)*.136+.12*cos(11*u-2*l+j));
    q.y-=f*l*l*(.51+j*.11);q.z-=f*l*(.27+.21*sin(13*u-l*3+j*.51));
    span(link,a,q);a.copy(q);
   });
  });
 };
}
// Short-lived rivulets under the snout and gill covers, not a global
// rain overlay: they move with the creature until they leave the armor.
function runoff(root){
 const g=new T.BufferGeometry(),v=new Float32Array(6*157);
 g.setAttribute('position',new T.BufferAttribute(v,3).setUsage(T.DynamicDrawUsage));
 const m=new T.LineBasicMaterial({color:0xb8f5ff,transparent:true,depthWrite:false});
 const streams=new T.LineSegments(g,m);streams.frustumCulled=false;root.add(streams);
 const pt=V();
 return (u,head)=>{
  streams.visible=u>3.34&&u<6.7;
  if(!streams.visible)return;
  m.opacity=.58*p(u,3.34,3.89,4.18,6.7);
  for(let i=0;i<157;i++){
   const age=(u*1.49+i*.618)%1,k=i%2?1:-1;
   pt.set(k*(.45+.41*(i%31)/31),-.16,-1.4+2*(i%31)/31).applyMatrix4(head.matrixWorld);
   pt.y-=age*age*3.1;pt.x+=.085*age*sin(i*19);
   pt.toArray(v,i*6);pt.y-=age*(.11+.26*(i%7)/7);pt.z+=age*.025;pt.toArray(v,i*6+3);
  }
  g.attributes.position.needsUpdate=true;
 };
}
function limb(root,k){
 const upper=group(root),lower=group(root),elbow=group(root),palm=group(root),fingers=[];
 for(const link of [upper,lower]){
  cyl(link,black,0,.5,0,.197,.99);
  for(let j=0;j<8;j++)cyl(link,j===5?brass:j%2?shell:deep,0,.19+j*.053,0,.262,.044);
  for(const l of sides){
   cyl(link,chrome,l*.204,.652,0,.058,.57);
   cyl(link,brass,l*.204,.47,0,.082,.44);
   panel(link,shell,0,.31,l*.226,.37,.45,.106);
   box(link,ice,0,.32,l*.286,.053,.25,.02,null,light);
  }
  for(let j=0;j<3;j++)cyl(link,j===1?pewter:black,0,.81+.053*j,0,.223,.05);
 }
 hub(elbow,k*.21,0,0,.384,k);
 cyl(elbow,deep,0,0,0,.33,.57,X);
 rod(elbow,kelp,[0,.16,0],[k*.37,.86,.35],.151,cone);
 hub(palm,k*.142,0,0,.271,k);
 cyl(palm,shell,0,0,0,.237,.42,X);
 for(let i=-1;i<=1;i++){
  const digit=group(palm,i*.186,-.01,-.091);fingers.push(digit);
  cyl(digit,brass,0,0,0,.116,.157,X);
  cyl(digit,steel,0,0,0,.067,.194,X,hex);
  rod(digit,kelp,[0,0,0],[0,.103,-.333],.144,hex);
  cyl(digit,iron,0,.103,-.333,.108,.151,X);
  rod(digit,chrome,[0,.103,-.333],[0,-.163,-.558],.101,cone);
 }
 rod(palm,brass,[0,-.15,0],[0,-.29,-.19],.114);
 rod(palm,chrome,[0,-.29,-.19],[0,-.172,-.41],.089,cone);
 return {k,upper,lower,elbow,palm,fingers,from:V(),to:V()};
}
function span(g,a,b){
 g.position.copy(a);dir.subVectors(b,a);
 g.scale.y=dir.length();g.quaternion.setFromUnitVectors(Y,dir.normalize());
}
export function undertow(scene){
 const root=group(scene),{head,jaw,eyes,rotors}=skull(root);
 const chain=Array.from({length:15},(_,i)=>spine(root,i)),arms=sides.map(k=>limb(root,k));
 const whip=loom(root),water=runoff(root);
 const body=bake(scene,root);
 // Retain the actual last severed hand, including its finger pose, after
 // the swimmer dives. One reusable instance set, not another full animal.
 const broken=group(scene),worldMatrix=new T.Matrix4();
 const salvage=[];
 for(const [m,items] of body.draws){
  const pieces=items.filter(([g])=>g===arms[0].palm||g.parent===arms[0].palm);
  if(!pieces.length)continue;
  const mesh=new T.InstancedMesh(m.geometry,m.material===light?new T.MeshBasicMaterial({color:0x0a4046}):m.material,pieces.length);
  mesh.frustumCulled=false;mesh.castShadow=m.castShadow;mesh.visible=false;
  pieces.forEach((e,i)=>mesh.setColorAt(i,e[2]));
  broken.add(mesh);salvage.push({mesh,pieces});
 }
 let lastDrop=-1,anchor=0;
 function leaveClaw(a){
  lastDrop=a.serial;anchor=-a.dist;broken.position.x=0;
  for(const {mesh,pieces} of salvage){
   mesh.visible=true;
   pieces.forEach(([g,m],i)=>mesh.setMatrixAt(i,worldMatrix.multiplyMatrices(g.matrixWorld,m)));
   mesh.instanceMatrix.needsUpdate=true;
  }
 }
 const arc=new T.CubicBezierCurve3(V(),V(),V(),V()),tangent=V(),key=V(),hook=V(),strike=V();
 const front=V(0,0,1);
 const wash=new T.PointLight(0x27ebff,0,4.8);scene.add(wash);
 let visible=true;
 function update(a,h,fx){
  const f=a.fight,u=f?.u,on=!!f&&u<20.7;
  if(visible!==on){
   visible=on;root.visible=on;for(const [m] of body.draws)m.visible=on;
  }
  wash.intensity=0;
  if(lastDrop>=0)broken.position.x=T.MathUtils.euclideanModulo(anchor+a.dist+30,60)-30;
  if(!on)return;
  const surface=p(u,.21,2,18.36,20.65),up=p(u,2.94,4.22,17.51,18.89);
  const surge=p(u,5.95,6.75,7.41,8.57)+f.chase+.65*f.smash;
  const stun=p(u,8.38,8.83,8.93,9.43)+.74*f.upper+.92*f.parry;
  const clock=a.age;
  const tug=p(u,11.72,12.82,13.46,14.25),flinch=f.hasRip?p(u,13.53,14.04,14.4,15.34):0;
  const board=p(u,14.95,16.61,17.15,17.86),dive=s(u,17.18,18.49);
  const take=p(u,10.77,b.catch,b.rip,b.rip+.33);
  const neck=up*(1-dive);
  h.head.hook.getWorldPosition(hook);
  const x=-f.side*2.23*f.flank+f.offset*(1-up)-2.5*f.side*(1-s(u,.13,3.8))+.11*sin(3*clock)+.13*sin(8*clock)*tug+.58*flinch+.94*dive+f.skid*f.side*2.71-.49*f.side*f.twist-.54*f.side*f.sweep;
  const y=1.48*f.vault-.64*f.stalk-2.87+1.23*surface+3.96*up+.135*sin(clock*3.4)-.23*surge+.52*stun-.41*tug+.56*flinch-.64*board-1.41*dive+.38*f.hammer-.49*f.smash+.55*f.upper+.75*f.cast-.62*f.haul;
  const swim=.74*f.stalk-.59*f.vault+7.81-2.36*s(u,1.31,4.51)-1.69*surge+.85*stun-.32*tug+.72*flinch-2.12*board+3.21*dive-.89*f.sweep+.59*f.jab-.41*f.parry-.71*f.haul;
  // Keep the upper snout on the far side of the moving bite line.
  const distance=Math.max(swim,hook.z+1.53-.07*board);
  const contact=Math.max(f.twist,f.haul,f.parry,f.upper,f.jab);
  const z=M.lerp(distance,hook.z+1.48,contact);
  head.position.set(M.lerp(x,hook.x,.84*contact),M.lerp(y,hook.y+.22,.67*contact),z);
  head.rotation.set(.03+.38*f.vault+.28*f.upper-.25*f.smash+.085*sin(clock*4.3)+.21*stun-.31*dive+.23*flinch,.51*f.side*f.flank+.104*sin(clock*2.51)*neck-.15*flinch+.45*f.side*f.sweep+.46*f.side*f.cast,.125*sin(clock*3)+1.28*f.skid*f.side+.51*stun-.32*tug-.48*dive,'YXZ');
  jaw.rotation.x=-.059-.29*f.hammer-.4*f.sweep-.32*f.chase-.46*p(u,3.64,4.6,5.6,6.1)-.53*p(u,6.08,6.4,6.55,6.72)-.46*stun-.27*tug-.53*flinch-.49*p(u,15.15,15.94,16.39,16.76)-.07*(1+sin(8*clock));
  const power=(1-.89*s(u,17.18,17.66))*(1-.79*flinch*(.5+.5*sin(clock*52)));
  light.color.setScalar(power);
  eyes.forEach((eye,i)=>eye.material.opacity=(i%3?.65:1.48)*power*up);
  rotors.forEach((r,i)=>r.rotation.x=(i?1:-1)*clock*4.9);
  wash.position.set(x-.66,y+.16,z-1.36);wash.intensity=power*up*(5+2*sin(clock*4));
  // Feed the tail through the swell, banking the dorsal vanes as it turns.
  const crest=p(u,.43,1.68,2.88,3.91)+.71*f.stalk;
  arc.v0.copy(head.position);arc.v1.set(head.position.x,head.position.y+.68*neck+1.15*crest,z+2.43);
  arc.v2.set(x+1.38*sin(2*clock),-2.73+1.52*surface,z+2.66+1.94*(1-neck));
  arc.v3.set(x+2.73*sin(2*clock-2.6),-2.09+.82*surface,z+6.87-1.35*neck);
  for(let i=0;i<chain.length;i++){
   const {g,fin}=chain[i],f=(i+1)/16;
   arc.getPoint(f,g.position);
   g.position.x+=f*.43*sin(6*clock-10*f);
   g.quaternion.setFromUnitVectors(front,arc.getTangent(f,tangent));
   g.scale.setScalar(1.18-.67*f);fin.rotation.x=.31*sin(5*clock-6*f);
  }
  a.ripple.set(x,z+1.51,1.8*surface);
  h.shoulder.getWorldPosition(strike);strike.x-=.16;
  for(const {k,upper,lower,elbow,palm,fingers,from,to} of arms){
   const near=k<0,hit=k===f.lead?f.first:f.second;
   const reach=p(u,hit-1.35,hit-.4,17.21,18.3),plant=p(u,hit-.42,hit,17.21,18.01);
   const attack=near?p(u,9.43,b.rake,10.34,10.97):0;
   const smash=k===-f.side?f.smash:0,raise=k===-f.side?f.hammer:0;
   const swipe=k===f.side?f.sweep:0;
   from.set(head.position.x+k*.64,head.position.y-.36,z+.65);
   elbow.position.set(x+k*(1.53+.46*reach-.51*attack-.57*take),y-.87+reach*(.39+.24*sin(clock*3))+.58*attack+.53*swipe+.89*raise,z+.64-1.38*reach+.95*board-1.35*attack-.84*smash-1.33*swipe);
   span(upper,from,elbow.position);
   to.set(x+k*1.39,y-1.77,z+.55);
   to.lerp(key.set(k*1.51,1.94+1.15*f.vault+.25*sin(4*clock),3.79),reach);
   to.lerp(key.set(k*(1.44+f.drift),.206,3.27),plant);
   to.lerp(key.set(k*.91,3.57,2.54),raise);
   to.lerp(key.set(k*.24,.16,1.82),smash);
   to.lerp(key.set(k*(1.91-3.55*f.swing),2.92+.27*sin(pi*f.swing),2.16),swipe);
   to.lerp(key.set(-1.7,2.34,3.24),near?p(u,9.43,9.8,9.84,10.21):0);
   to.lerp(strike,attack);
   // Carry the deflected forearm across the muzzle instead of retracting
   // it through the deck contact between the swipe and the bite.
   if(near)to.lerp(key.set(-1.26,2.1,2.86),p(u,10.39,10.94,11.15,11.56));
   if(near){
    const torn=f.hasRip?s(u,b.rip,14.02):0;
    to.lerp(hook,take);
    to.lerp(key.set(x-1.5,y-.36+.23*sin(16*clock),z-.97),torn);
   }
   span(lower,elbow.position,to);
   palm.position.copy(to);
   palm.rotation.set(-.27*(1-plant)+attack*.46+take*.41,-k*(.16+.26*attack)+.71*take,attack*.8+take*.66);
   fingers.forEach((digit,i)=>digit.rotation.x=.49*(1-plant)+.25*attack+.33*take+.091*(i-1));
   if(near&&f.missing){
     const fall=Math.max(0,u-14.2),land=s(u,14.2,b.drop);
     palm.position.copy(hook).lerp(key.set(-1.85,.275,1.14),land);
     palm.position.y+=sin(pi*land)*.81+.23*Math.abs(sin(13*fall))*p(u,b.drop,b.drop+.14,15.08,15.46);
     palm.rotation.set(.41+3.06*land,.71+.69*land,.66+2.45*land);
     if(lastDrop===a.serial)palm.position.y=-7;
   }
  }
  whip(f.missing?u:0,arms[0].to);body.sync();water(u,head);
  if(f.missing&&u>=15.42&&lastDrop!==a.serial)leaveClaw(a);
  fx.contacts(a,hook,strike,arms);
 }
 return update;
}
