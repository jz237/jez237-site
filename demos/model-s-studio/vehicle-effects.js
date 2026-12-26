import * as THREE from 'three';

const {Mesh,Vector3,Group,MathUtils}=THREE;
const metal=(color,roughness=.33)=>new THREE.MeshStandardMaterial({color,metalness:.42,roughness});
const lit=color=>new THREE.MeshBasicMaterial({color,toneMapped:false});
function part(parent,geo,material,x,y,z){
 const m=new Mesh(geo,material);m.position.set(x,y,z);parent.add(m);return m;
}
function strip(parent,points,width,material){
 const path=new THREE.CatmullRomCurve3(points.map(v=>new Vector3(...v)));
 const m=part(parent,new THREE.TubeGeometry(path,36,width,8,false),material,0,0,0);
 m.castShadow=false;return m;
}
function softGlow(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=96;
 const c=canvas.getContext('2d'),g=c.createRadialGradient(48,48,1,48,48,48);
 for(const [i,a] of [[0,1],[.07,.76],[.21,.3],[.50,.085],[1,0]])g.addColorStop(i,'rgba(255,255,255,'+a+')');
 c.fillStyle=g;c.fillRect(0,0,96,96);return new THREE.CanvasTexture(canvas);
}
function halo(parent,map,x,y,z,size){
 const m=new THREE.Sprite(new THREE.SpriteMaterial({map,transparent:true,opacity:.7,
  blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));
 m.position.set(x,y,z);m.scale.setScalar(size);m.renderOrder=4;parent.add(m);return m;
}

function connector(root,nodes){
 const steel=metal('#788797'),black=metal('#11171d',.62),porcelain=metal('#c9d6dc'),led=lit('#7effd0');
 const base=new Vector3(.887,.874,-2.042),axis=new Vector3(.92,0,-.39).normalize();
 const port=new Group();root.add(port);port.position.copy(base);port.rotation.y=Math.atan2(axis.x,axis.z);
 const cyl=(parent,r,h,z,mat)=>{
  const object=part(parent,new THREE.CylinderGeometry(r,r,h,40),mat,0,0,z);
  object.rotation.x=Math.PI/2;return object;
 };
 // Shallow recess, its status ring and the hinged matching cover.
 cyl(port,.048,.019,-.007,black);cyl(port,.041,.009,.004,led);cyl(port,.036,.012,.006,black);
 for(const [x,y] of [[-.015,.011],[.015,.011],[0,-.011]]){
  const pin=cyl(port,.008,.015,.009,steel);pin.position.x=x;pin.position.y=y;
 }
 const flap=part(root,new THREE.BoxGeometry(.013,.093,.127),metal('#361f2c'),.886,.874,-2.035);
 flap.rotation.y=.40;flap.userData={action:'port',label:'Charge port'};nodes.port.attach(flap);
 const stand=new Group();root.add(stand);
 const pole=part(stand,new THREE.BoxGeometry(.16,1.34,.25),black,2.03,.67,-1.31);
 pole.castShadow=true;
 part(stand,new THREE.BoxGeometry(.29,.055,.39),steel,2.03,.028,-1.31);
 part(stand,new THREE.BoxGeometry(.17,.41,.26),porcelain,2.03,1.15,-1.31);
 part(stand,new THREE.BoxGeometry(.18,.029,.268),led,2.03,1.31,-1.31);
 const handle=new Group();stand.add(handle);
 handle.quaternion.copy(port.quaternion);
 cyl(handle,.027,.10,.016,steel);cyl(handle,.046,.123,.104,black);
 cyl(handle,.048,.038,.132,steel);cyl(handle,.045,.01,.153,led);
 const grip=cyl(handle,.034,.20,.216,black);grip.rotation.x=Math.PI*.79;grip.position.y=-.065;
 const curve=new THREE.CatmullRomCurve3([0,1,2,3,4].map(()=>new Vector3()));
 const tube=new Mesh(new THREE.BufferGeometry(),black);
 stand.add(tube);
 const pulses=[];
 for(let i=0;i<8;i++)pulses.push(part(stand,new THREE.SphereGeometry(.018,9,7),led,0,0,0));
 let last=-1;
 return (s,a,time)=>{
  port.visible=a.port>.025;
  flap.visible=a.port>.001||s.port;
  stand.visible=a.connected>.001||s.connected;
  if(!stand.visible)return;
  if(a.connected!==last){
   last=a.connected;
   const gap=1-last,p=curve.points;
   handle.position.copy(base).addScaledVector(axis,.02+.65*gap);
   handle.position.y+=.12*Math.sin(gap*Math.PI);handle.position.z+=.36*gap*gap;
   p[0].copy(handle.position).addScaledVector(axis,.255);p[0].y-=.135;
   p[1].copy(p[0]).addScaledVector(axis,.068);p[1].y-=.22;
   p[2].set(1.59+gap*.29,.08,-2.04+.52*gap);
   p[3].set(1.948,.355,-1.631);
   p[4].set(2.03,1.035,-1.40);
   curve.updateArcLengths();
   tube.geometry.dispose();tube.geometry=new THREE.TubeGeometry(curve,60,.014,9,false);
  }
  led.color.set(s.charging?'#62ffd5':'#69c6ff');
  for(const [i,dot] of pulses.entries()){
   dot.visible=s.charging&&a.connected>.98;
   if(dot.visible)curve.getPointAt(1-(i/pulses.length+time*.00042)%1,dot.position);
  }
 };
}

export function installEffects({root,nodes,surfaces,cabin,reduce}){
 const map=softGlow(),units=[];
 // A shared material in the inspection scene must never keep an operating glow.
 const lamps=new Map();
 for(const id of [1,2,10,11,12,13,22,247,248,249,250,251,252,253,254,255,256,286]){
  const list=[];
  for(const m of surfaces.get(id)||[]){
   m.material=m.material.clone();
   if(m.material.emissive)list.push(m.material);
  }
  lamps.set(id,list);
 }
 function emit(id,color,power){
  for(const mat of lamps.get(id)){mat.emissive.set(color);mat.emissiveIntensity=power}
 }
 for(const side of [1,-1]){
  const points=rows=>rows.map(([x,y,z])=>[side*x,y,z]);
  const day=lit('#e2f7ff'),tail=lit('#ff283c'),outer=lit('#ff283c');
  const front=strip(root,points([[.487,.661,2.354],[.56,.696,2.286],[.685,.745,2.193],
    [.76,.759,2.113],[.817,.763,2.047],[.832,.707,2.073]]),.009,day);
  const red=strip(root,points([[.444,.926,-2.397],[.534,.935,-2.367],
   [.596,.94,-2.343],[.659,.939,-2.316]]),.011,tail);
  nodes.hatch.attach(red);
  const end=strip(root,points([[.68,.936,-2.307],[.735,.929,-2.265],
   [.785,.916,-2.222],[.82,.892,-2.16]]),.012,outer);
  const glow=halo(root,map,side*.657,.72,2.269,.58);
  const rearGlow=halo(root,map,side*.746,.9,-2.319,.48);
  const beam=new THREE.SpotLight('#cfebff',0,10,.55,.94,1.65);
  beam.position.set(side*.66,.7,2.31);beam.target.position.set(side*.78,0,4.55);
  if(!cabin)root.add(beam,beam.target);
  units.push({side,front,red,end,glow,rearGlow,beam});
 }
 const center=strip(root,[[-.405,1.359,-1.398],[0,1.368,-1.399],[.405,1.359,-1.398]],.008,lit('#ff2940'));
 nodes.hatch.attach(center);
 const charge=cabin?null:connector(root,nodes);
 let key='',headlights=false,blinking=false;
 function update(s,a,time){
  headlights=s.lights==='On'||(s.lights==='Auto'&&s.night);
  blinking=s.signal!=='Off'&&(reduce||time%860<460);
  const next=[headlights,blinking,s.signal,s.brake].join('/');
  const dirty=next!==key;key=next;
  if(dirty){
   for(const {side,front,red,end,glow,rearGlow,beam} of units){
    const left=side===1,signal=blinking&&(s.signal==='Hazard'||s.signal===(left?'Left':'Right'));
    const frontColor=signal?'#ff9a2d':'#dcf5ff',rearColor=signal?'#ff9b29':'#ff213c';
    front.visible=glow.visible=headlights||signal;front.material.color.set(frontColor);
    red.visible=s.brake||headlights;end.visible=rearGlow.visible=red.visible||signal;
    end.material.color.set(rearColor);red.material.color.set(s.brake?'#ff7377':'#ef242f');
    glow.material.color.set(frontColor);rearGlow.material.color.set(rearColor);
    rearGlow.material.opacity=signal||s.brake?.91:.33;
    beam.intensity=headlights?24:0;
    emit(left?1:2,frontColor,signal?4.2:headlights?2.4:.16);
    emit(left?249:250,frontColor,signal?1.35:headlights?.72:0);
    emit(left?252:251,'#e2f6ff',headlights?3:0);
    emit(left?253:254,'#ff8b1f',signal?3:0);
    emit(left?255:256,'#e0efff',headlights?1:0);
    emit(left?11:10,rearColor,signal||s.brake?4:headlights?1.7:.15);
    emit(left?12:13,'#ff1f32',s.brake?4.8:headlights?1.5:.15);
    emit(left?248:247,rearColor,s.brake?.96:headlights?.4:0);
   }
   center.visible=s.brake;emit(22,'#e8f6ff',headlights?1.5:0);emit(286,'#ff1c25',s.brake?4.2:0);
  }
  charge?.(s,a,reduce?0:time);
  return dirty||(!reduce&&s.charging);
 }
 return {update,read:()=>({headlights,blinking})};
}
