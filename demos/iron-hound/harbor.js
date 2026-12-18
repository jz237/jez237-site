import * as T from 'three';
import {V,pi,sin,cos,group,box,cyl,rod,part,glow,ball,black,iron,dark,brass,pewter,hex,bake,sides,bitmap,rand} from './forge.js?v=4';
const {smoothstep:s,clamp}=T.MathUtils;
function shipping(scene){
 const vessels=[];
 for(const side of sides){
  const ship=group(scene);
  box(ship,0x68231a,0,.04,0,19,1.6,3.8);
  box(ship,black,0,.76,0,19.4,.77,3.9);
  box(ship,pewter,-6,2.05,0,3,2.3,3);
  box(ship,iron,-6,3.35,0,3.3,.47,3.52);
  cyl(ship,black,-7.96,2.5,0,.52,3.2);
  rod(ship,dark,[-6,3,0],[-6,5.2,0],.063);
  for(let j=0;j<6;j++)for(let k=0;k<2;k++){
   const x=-3+j*2.22,z=k?-.87:.87;
   for(let l=0;l<(j%3===1?1:2);l++)box(ship,[0x983322,0x344662,0x385352][(j+k+l)%3],x,1.68+l*1.03,z,2.18,.98,1.68);
  }
  for(const s of sides){
   for(let i=0;i<25;i++){
    const x=-8.71+.726*i;
    box(ship,iron,x,1.37,s*1.85,.045,.41,.054);
    if(i%3===0)box(ship,black,x,.77,s*1.97,.32,.19,.09);
   }
   for(let i=0;i<5;i++){
    box(ship,black,-7.2+i*.59,3.33,s*1.77,.42,.21,.066);
    box(ship,iron,-6.1,1.62+i*.33,s*1.58,3.32,.032,.24);
   }
   for(const h of [1.48,1.58])box(ship,pewter,0,h,s*1.85,18,.037,.035);
   rod(ship,black,[-6,5.2,0],[-9.05,1.38,s*1.69],.029);
   rod(ship,iron,[6,1.11,0],[7.3,4.72,s*.71],.082);
   rod(ship,dark,[7.3,4.72,s*.71],[8.97,1.52,s*1.69],.026);
  }
  for(let x of [-6.91,-6.27,-5.63,-4.99,9]){
   glow(ship,x,x===9?1.22:3.32,1.81,1.36,x===9?0xf84a26:0xffd183,.95);
  }
  ship.rotation.y=side>0?pi:0;
  const batch=bake(scene,ship,false);
  vessels.push({side,ship,batch});
 }
 // Stripe, gallery, lens room and tapered concrete foot on the far reef.
 const tower=group(scene,17,0,-37);
 for(let i=0;i<6;i++)cyl(tower,i%2?0x962919:pewter,0,i*1.39,0,1.53-i*.129,1.42);
 for(let j=0;j<14;j++)cyl(tower,black,1.25*cos(j*.449),8.17,1.25*sin(j*.449),.035,.8);
 for(const y of [7.8,8.57,9.6])cyl(tower,dark,0,y,0,1.36,y===8.57?.058:.18);
 cyl(tower,brass,0,8.75,0,.64,1.58);cyl(tower,dark,0,9.86,0,.89,.45);
 for(let j=0;j<19;j++)part(tower,ball,iron,rand()*7-3.5,-.2,rand()*5-2.5,1+rand(),rand()*1.6,1.6);
 const batch=bake(scene,tower,false);
 const beacon=glow(tower,0,8.98,1,4,0xffeeab,2);
 // A hollow cone with soft edges; the matching spotlight is on the deck.
 const cone=new T.Mesh(new T.CylinderGeometry(4,.3,63,48,1,true).translate(0,31.5,0),new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
  uniforms:{opacity:{value:1}},vertexShader:`varying float f;varying vec3 v,n;
  void main(){f=uv.y;v=(modelViewMatrix*vec4(position,1.)).xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying float f;varying vec3 v,n;uniform float opacity;
   void main(){gl_FragColor=vec4(1.,.9,.74,opacity*.136*pow(1.-f,2.)*smoothstep(.008,.64,abs(dot(normalize(n),normalize(v)))));}`
 }));
 cone.position.set(17,9,-37);scene.add(cone);
 const beam=new T.SpotLight(0xffe3a7,0,68,.094,.81,1.5);beam.position.copy(cone.position);scene.add(beam,beam.target);
 const materials=new Map();
 for(const b of [batch,...vessels.map(v=>v.batch)])for(const [mesh] of b.draws){
  if(!materials.has(mesh.material))materials.set(mesh.material,new T.MeshStandardMaterial({fog:false,color:0xaabacd,roughness:.85,emissive:0x101923}));
  mesh.material=materials.get(mesh.material);mesh.castShadow=false;
 }
 const axis=V(0,1,0),dir=V();
 return a=>{
  const t=a.t;
  for(const {side,ship,batch} of vessels){
   const x=(t*.57+76+side*17)%160-80;
   ship.position.set(-side*x,-.23+.085*sin(t),side*(29+side*4));ship.rotation.z=sin(t*.61)*.018;
   batch.sync();
  }
  const angle=t*.406-1.63;
  dir.set(sin(angle),-.19,cos(angle)).normalize();
  cone.quaternion.setFromUnitVectors(axis,dir);cone.material.uniforms.opacity.value=1-a.day*.88;
  beam.target.position.copy(dir).multiplyScalar(48).add(beam.position);
  beam.intensity=2450*(1-a.day*.91);
  beacon.material.opacity=.62+1.95*Math.max(0,dir.z)**24;
 };
}
// Layers of wind-driven sea fog behind the action. Evaluate the noise once.
function seaMist(scene){
 const map=bitmap(256,(c,n)=>{
  for(let i=0;i<98;i++){
   const x=rand()*n,y=rand()*108+74,r=11+rand()*48;
   const f=c.createRadialGradient(x,y,0,x,y,r);
   f.addColorStop(0,'#ffffff52');f.addColorStop(1,'#ffffff00');
   c.fillStyle=f;c.fillRect(0,0,n,n);
  }
  c.globalCompositeOperation='destination-in';
  const fade=c.createLinearGradient(0,0,n,0);
  for(const [k,a] of [[0,0],[.27,1],[.73,1],[1,0]])fade.addColorStop(k,'rgba(255,255,255,'+a+')');
  c.fillStyle=fade;c.fillRect(0,0,n,n);
 });
 const banks=[];
 for(const z of [-24,21])for(let i=0;i<5;i++){
  const bank=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,fog:false}));
  bank.position.z=z+rand()*4;bank.scale.set(41+rand()*17,5+rand()*6,1);
  scene.add(bank);banks.push({bank,i});
 }
 return a=>{
  for(const {bank,i} of banks){
   const f=(i*.2+a.t*.0051+(bank.position.z>0?.07:0))%1;
   bank.position.x=f*142-71;bank.position.y=.82+.53*sin(a.t*.26+i);
   bank.material.opacity=(.11+.37*a.rain)*sin(f*pi);
   bank.material.color.copy(scene.fog.color).multiplyScalar(1.69);
  }
 };
}
export function weather(scene,sky,rain){
 let clock=0,setting='Cycle',storm='Weather',bolt=-10,due=14;
 const ships=shipping(scene),mistBanks=seaMist(scene),{sun,hemi,key,edge}=sky.userData;
 const u=sky.material.uniforms;
 const cold=new T.Color(0xaad3ff),gold=new T.Color(0xff9440),white=new T.Color(0xfff3d5);
 const fogNight=new T.Color(0x495768),mist=new T.Color(0xaac5d4),haze=new T.Color(0xf7a47f);
 const boltPoints=[];
 let x=-9,y=26;
 for(let j=0;j<37;j++){
  const p=V(x,y,-33);boltPoints.push(p);x+=rand()*2-1;y-=.74;boltPoints.push(V(x,y,-33));
  if(j%6===4)boltPoints.push(p,V(x+rand()*6-3,y-2,-33));
 }
 const arc=new T.LineSegments(new T.BufferGeometry().setFromPoints(boltPoints),new T.LineBasicMaterial({color:0xe8f9ff,fog:false,transparent:true}));
 scene.add(arc);
 return {setTime(h){setting=h;},setStorm(h){storm=h;due=0;},update(dt,a,walk){
  clock=(clock+dt/192)%1;
  const phase=a.hunt?.04+.23*walk.progress:setting==='Cycle'?clock:{Night:0,Dawn:.237,Noon:.5,Dusk:.765}[setting];
  const altitude=-cos(2*pi*phase),day=s(altitude,-.17,.39),dusk=1-s(Math.abs(altitude),.06,.48);
  const squall=storm==='Storm'?1:storm==='Clear'?0:.25+.75*s(.5+.5*cos(a.t*.076),.1,.86);
  if(a.t>due&&squall>.67){bolt=a.t;due=bolt+15+rand()*21;arc.position.x=rand()*35-17;}
  const flash=Math.exp(-Math.max(0,a.t-bolt)*5)*squall;
  arc.visible=flash>.06;arc.material.opacity=flash;
  Object.assign(a,{day,dusk,bolt,rain:squall,flash});
  u.day.value=day;u.dusk.value=dusk;u.flash.value=flash;
  u.sunDir.value.set(sin(phase*2*pi)*.74,Math.max(.013,altitude),-.81).normalize();
  rain.material.opacity=.018+.13*squall;rain.visible=squall>.01;
  scene.fog.color.copy(fogNight).lerp(mist,day).lerp(haze,dusk*.56);
  a.visibility=51-16*squall-7*sin(a.t*.18);
  scene.environmentIntensity=.51+day*.42;
  sun.position.set(a.px+2.2+sin(2*pi*phase)*4,3.8+day*4,-6.88);
  sun.target.position.x=a.px;
  sun.intensity=6.31+day*2+flash*6;
  sun.color.copy(cold).lerp(white,day).lerp(gold,dusk);
  key.intensity=1.44+day*.67;edge.intensity=2.16+dusk*2.5;
  hemi.intensity=.35+day*1.1+flash*1.4;
  ships(a);mistBanks(a);
 }};
}
