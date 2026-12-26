import * as THREE from 'three';
import {flow} from './flow.js';

const {Mesh,Group,Vector3,MathUtils}=THREE;
const metal=(color,roughness=.32,metalness=.68)=>new THREE.MeshStandardMaterial({color,metalness,roughness});
const lit=color=>new THREE.MeshBasicMaterial({color,toneMapped:false});
const drive='#ffb763',regen='#70ffd3',supply='#6ee5ff',warm='#ff9361',spring='#bfa2ff';
const steel=metal('#93a9b9'),dark=metal('#243746',.51),rubber=metal('#253342',.72,.05);
const shaft=metal('#c4d6dc'),copper=metal('#ce6927',.28,.71);
const up=new Vector3(0,1,0);
function group(parent,x=0,y=0,z=0){
 const g=new Group();g.position.set(x,y,z);parent.add(g);return g;
}
function mesh(parent,geometry,material,x,y,z){
 const m=new Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);return m;
}
function box(parent,mat,x,y,z,w,h,d){
 return mesh(parent,new THREE.BoxGeometry(w,h,d),mat,x,y,z);
}
function cylinder(parent,mat,x,y,z,r,h,horizontal=false){
 const m=mesh(parent,new THREE.CylinderGeometry(r,r,h,32),mat,x,y,z);
 if(horizontal)m.rotation.z=Math.PI/2;
 return m;
}
function ringAt(parent,mat,x,y,z,r,tube){
 const m=mesh(parent,new THREE.TorusGeometry(r,tube,8,48),mat,x,y,z);
 m.rotation.y=Math.PI*.5;return m;
}

function driveUnit(parent,x,z,name){
 const motor=group(parent,x,.392,z),rotor=group(motor),casing=metal('#44748a');
 motor.name=name;
 cylinder(motor,casing,0,0,0,.157,.365,true);
 for(const side of [-1,1]){
  cylinder(motor,steel,.185*side,0,0,.165,.037,true);
  cylinder(motor,dark,.214*side,0,0,.114,.031,true);
  ringAt(rotor,copper,.233*side,0,0,.093,.014);
  for(let i=0;i<6;i++){
   const a=i*Math.PI/3;
   cylinder(rotor,shaft,.24*side,Math.cos(a)*.065,Math.sin(a)*.065,.012,.017,true);
  }
 }
 for(let i=0;i<9;i++)ringAt(motor,i===0||i===8?copper:steel,(i-4)*.036,0,0,.157,.007);
 box(motor,dark,0,.153,0,.29,.083,.22);
 box(motor,steel,0,.198,0,.303,.017,.23);
 box(motor,lit('#87f1e4'),0,.21,0,.14,.008,.021);
 return rotor;
}

function buildDrivetrain(frame){
 const groupNode=group(frame);
 const rotors=[driveUnit(groupNode,0,1.59,'Front motor'),driveUnit(groupNode,.298,-1.55,'Left rear motor'),
  driveUnit(groupNode,-.298,-1.55,'Right rear motor')];
 box(groupNode,dark,0,.35,-1.55,.19,.215,.25);
 for(const s of [1,-1]){
  for(const z of [1.59,-1.55]){
   const rear=z<0;
   cylinder(groupNode,shaft,s*(rear?.657:.505),.358,z,.029,rear?.32:.57,true);
   for(const end of [rear?.57:.29,.708]){
    for(let i=0;i<4;i++)cylinder(groupNode,dark,s*(end+i*.018),.36,z,.064-i*.004,.013,true);
   }
  }
 }
 const routes=[
  [[0,.35,.035],[0,.446,.44],[0,.446,1.12],[0,.534,1.43]],
  ...[-1,1].map(x=>[[0,.35,.035],[x*.227,.451,-.34],[x*.298,.452,-.86],[x*.298,.55,-1.398]])
 ];
 const lines=routes.map(points=>flow(groupNode,points,drive,{arrow:.062,speed:.68,radius:.023,spacing:.42}));
 for(const side of [-1,1]){
  for(const z of [1.59,-1.55]){
   lines.push(flow(groupNode,[[side*(z<0?.56:.247),.437,z],[side*.775,.437,z]],drive,
    {radius:.009,arrow:.04,spacing:.285,speed:.54}));
  }
 }
 const hub=lit(drive);cylinder(groupNode,hub,0,.356,.035,.095,.043);
 return {group:groupNode,rotors,lines,hub};
}

function charging(frame){
 const scope=group(frame);
 const receptacle=group(scope,.858,.869,-2.042);
 receptacle.rotation.y=.36;
 cylinder(receptacle,dark,0,0,0,.087,.084,true);
 cylinder(receptacle,steel,.076,0,0,.055,.106,true);
 cylinder(receptacle,lit(regen),.125,0,0,.057,.018,true);
 const cord=[[1.57,.024,-1.44],[1.315,.042,-1.811],[1.155,.228,-2.1],[1.101,.739,-2.147],[.992,.872,-2.092]];
 const curve=new THREE.CatmullRomCurve3(cord.map(v=>new Vector3(...v)));
 mesh(scope,new THREE.TubeGeometry(curve,48,.049,12),dark,0,0,0);
 const plug=flow(scope,cord,regen,{radius:.052,arrow:.069,alpha:.30});
 const cable=flow(scope,[[.847,.867,-2.04],[.704,.69,-1.905],[.515,.466,-1.588],
  [.403,.438,-1.215],[.288,.453,-.614],[0,.408,.16]],regen,{arrow:.067,radius:.028});
 // Raised bars show the direction of storage, without asserting a charge rate.
 const bars=Array.from({length:5},(_,i)=>box(scope,lit(regen),-.37,.349,-1.07+i*.52,.34,.021,.31));
 return {group:scope,update(t){
  plug.update(t);cable.update(t);
  for(const [i,b] of bars.entries())b.material.color.set((t*.9)%6>i?regen:'#355864');
 }};
}

function cooling(frame){
 const scope=group(frame);
 box(scope,dark,0,.411,2.034,1.17,.33,.086);
 for(let i=0;i<23;i++)box(scope,steel,(i-11)*.048,.415,2.036,.019,.295,.102);
 const feed=[[.512,.53,2.034],[.683,.577,1.798],[.52,.407,1.256]];
 for(let i=0;i<5;i++){
  const sign=i%2?-1:1,z=1.077-i*.481;
  feed.push([sign*.52,.399,z],[-sign*.54,.399,z]);
 }
 const back=[feed.at(-1),[-.627,.404,-1.179],[-.07,.434,-1.266],[.676,.43,-1.265],
  [.786,.41,-.86],[.795,.425,.913],[.672,.528,1.4],[.274,.534,1.665],
  [-.502,.53,1.718],[-.531,.53,2.034]];
 const lines=[flow(scope,feed,supply,{radius:.022,speed:.81,arrow:.043}),
              flow(scope,back,warm,{radius:.023,speed:.81,arrow:.045})];
 const pump=group(scope,.665,.582,1.767);
 cylinder(pump,steel,0,0,0,.134,.106);
 cylinder(pump,dark,0,.059,0,.104,.02);
 for(let i=0;i<3;i++)box(pump,lit(supply),0,.076,0,.173,.012,.019).rotation.y=i*Math.PI/3;
 return {group:scope,update(t){for(const l of lines)l.update(t);pump.rotation.y=-t*4}};
}

// A simplified two-part air strut. Move the wheel and knuckle as one group,
// then solve the visible link lengths from wheel and chassis attachment points.
function buildSuspension(parent,wheels,body){
 const scope=group(parent),accent=lit(spring);
 const bridge=group(body);
 for(const s of [-1,1]){
  box(bridge,dark,s*.292,.247,.065,.065,.094,3.45);
  box(bridge,dark,0,.26,s*1.528+.065,1.039,.092,.156);
  for(const z of [1.594,-1.463]){
   // Upper mounts follow the chassis. Pivot points below follow the wheels.
   box(bridge,dark,s*.428,.588,z,.06,.71,.093).rotation.z=-s*.34;
   box(bridge,steel,s*.53,.932,z,.26,.048,.11);
   cylinder(bridge,dark,s*.555,.96,z,.102,.028);
   cylinder(bridge,steel,s*.31,.274,z+.16,.055,.065);
  }
  box(bridge,steel,0,.225,s*.94,.625,.067,.068);
 }
 const road=metal('#1e2938',.67,.39),stripe=metal('#8798be',.51);
 const components=wheels.map(({wheel},index)=>{
  const side=index%2?-1:1,z=wheel.position.z;
  const bellows=group(scope),arm=cylinder(scope,steel,0,0,0,.021,1);
  const link=cylinder(scope,shaft,0,0,0,.022,1);
  cylinder(bellows,rubber,0,.51,0,.089,.91);
  for(let n=0;n<6;n++)cylinder(bellows,n===2?accent:dark,0,n*.142+.16,0,.104,.085);
  cylinder(bellows,steel,0,.043,0,.119,.08);cylinder(bellows,steel,0,.966,0,.117,.074);
  box(scope,road,side*.854,-.003,z,.45,.009,1.95);
  for(const edge of [-1,1])box(scope,stripe,side*.854+edge*.214,.002,z,.009,.004,1.92);
  const curb=mesh(scope,new THREE.SphereGeometry(1,32,16),metal('#907bc3',.71,.32),side*.85,0,z);
  curb.scale.set(.212,.124,.124);
  return {side,z,wheel,arm,bellows,link,curb};
 });
 const a=new Vector3(),b=new Vector3(),delta=new Vector3();
 function connect(node,start,end){
  delta.subVectors(end,start);
  node.position.lerpVectors(start,end,.5);
  node.scale.y=delta.length();
  node.quaternion.setFromUnitVectors(up,delta.normalize());
 }
 const heights=[0,0,0,0];
 function update(t,corner){
  let roll=0,pitch=0,heave=0;
  for(const [i,{side,z,wheel,curb}] of components.entries()){
   const all=corner==='all',phase=(t*.48+.40+(all?[0,.53,.79,.28][i]:0))%1;
   const active=all||Number(corner)===i;
   // A tire of radius .36 rides up a rounded obstacle of radius .124.
   // Their centers remain tangent while the tire is clear of the ground.
   const dz=(.44-phase)*2.59;
   const height=active?Math.max(0,Math.sqrt(Math.max(0,.484**2-dz**2))-.36):0;
   const bodyBump=active?Math.exp(-Math.pow((phase-.53)/.134,2)):0;
   heights[i]=height;
   wheel.position.y=.36+height;
   curb.position.z=z+dz;
   const rise=1-MathUtils.smoothstep(Math.abs(dz),.48,.82);
   curb.scale.y=.124*rise;
   curb.visible=active&&rise>.005;
   roll+=side*bodyBump*.031;pitch-=Math.sign(z)*bodyBump*.01;heave+=bodyBump*.035;
  }
  body.position.y=heave;body.rotation.set(pitch,0,roll);body.updateMatrix();
  for(const {side,z,wheel,arm,bellows,link} of components){
   a.set(side*.29,.255,z+.16).applyMatrix4(body.matrix);
   b.set(side*.718,wheel.position.y-.084,z);connect(arm,a,b);
   a.set(side*.554,.935,z).applyMatrix4(body.matrix);
   b.set(side*.67,wheel.position.y-.025,z);connect(link,a,b);
   bellows.position.copy(a);bellows.scale.y=link.scale.y*.72;
   bellows.quaternion.copy(link.quaternion);

  }
 }
 return {group:scope,bridge,update,heights};
}

function aerodynamics(root){
 const scope=group(root),lines=[];
 for(const [i,x] of [-.76,-.39,0,.39,.76].entries()){
  const edge=Math.abs(x);
  const points=[[x,.93,3.9],[x,.974,3.1],[x,1.05,2.27],[x,1.215,1.31],[x*.92,1.578,.36],
   [x*.89,1.62,-.487],[x*.94,1.505,-1.34],[x,1.329,-2.10],[x,1.238,-2.57],
   [x*1.09,.954+edge*.11,-3.36],[x*1.12,.923,-3.92]];
  lines.push(flow(scope,points,supply,{radius:.009,arrow:.039,offset:i*.087,speed:1.44,spacing:1.18}));
 }
 for(const [i,x] of [-.56,0,.56].entries()){
  lines.push(flow(scope,[[x,.245,3.89],[x,.108,2.84],[x,.077,2.25],[x,.061,.12],
   [x,.077,-1.96],[x,.209,-2.76],[x,.54,-3.88]],regen,{radius:.01,arrow:.033,offset:i*.08,speed:1.37,spacing:.91}));
 }
 for(const s of [-1,1]){
  lines.push(flow(scope,[[s*.84,.53,3.85],[s*.93,.54,2.59],[s*1.091,.636,1.72],
   [s*1.102,.693,0],[s*1.12,.684,-1.44],[s*.997,.76,-2.676],[s*.819,.75,-3.92]],
    supply,{radius:.008,alpha:.51,arrow:.032,speed:1.23,spacing:.93}));
 }
 return {group:scope,update(t){for(const l of lines)l.update(t)}};
}

export function createEngineering(parts,rig,ghost,reduce){
 const root=new Group(),body=group(root),shell=group(body),pack=group(body);
 root.name='Engineering schematics';
 const wheels=['frontLeft','frontRight','backLeft','backRight'].map(name=>{
  const source=rig.nodes[name],wheel=group(root),turn=group(wheel);
  wheel.position.copy(source.position);
  for(const original of source.children){
   const m=new Mesh(original.geometry,original.material),id=original.userData.number;
   m.position.copy(original.position);m.quaternion.copy(original.quaternion);m.scale.copy(original.scale);
   (id>=261&&id<=264?wheel:turn).add(m);m.castShadow=true;m.receiveShadow=true;
  }
  return {wheel,turn};
 });
 const panels=[];
 const silhouette=ghost.clone();
 silhouette.uniforms.density.value=1.85;
 const cellMat=metal('#304a54',.57,.41);
 for(const p of parts){
  if(p.group==='Wheels'||(p.schematic&&p.name.includes('upper cover')))continue;
  const id=p.id+1;
  // Hub hardware shares meshes with two other groups. Leave those two out of
  // the body as they are already on the individually rotating wheel assemblies.
  if(id===241||id===243)continue;
  const m=new Mesh(p.mesh.geometry,p.finish);
  m.position.copy(p.base);m.quaternion.copy(p.mesh.quaternion);m.scale.copy(p.mesh.scale);
  if(p.schematic){
   if(p.name.includes('cell bank'))m.material=cellMat;
   pack.add(m);continue;
  }
  shell.add(m);
  const skin=['Body','Glass'].includes(p.group)||[199,200,201,202,208,209,249,250].includes(id);
  panels.push({m,mat:p.finish,skin});
 }
 const propulsion=buildDrivetrain(body),plug=charging(body),thermal=cooling(body);
 const suspension=buildSuspension(root,wheels,body),air=aerodynamics(root);
 let time=.19,running=!reduce,speed=1,mode='drive',corner='all',dirty=true;
 function show(next){
  mode=next;dirty=true;time=next==='suspension'?.08:.19;
  const aero=next==='airflow',power=next==='drive'||next==='regen';
  pack.visible=!aero&&next!=='suspension';
  propulsion.group.visible=power;plug.group.visible=next==='charge';thermal.group.visible=next==='cooling';
  suspension.group.visible=suspension.bridge.visible=next==='suspension';air.group.visible=aero;
  body.rotation.set(0,0,0);body.position.y=0;
  suspension.heights.fill(0);
  for(const {wheel,turn} of wheels){wheel.position.y=.36;turn.rotation.x=0}
  const tint=next==='regen'?regen:drive;
  for(const l of propulsion.lines)l.tint(tint);
  propulsion.hub.color.set(tint);
  for(const {m,mat,skin} of panels){
   m.visible=aero||skin;m.material=aero?mat:silhouette;
   m.castShadow=aero&&!mat.transparent;m.receiveShadow=aero;
  }
 }
 show('drive');
 function update(dt){
  if(!dirty&&!running)return false;
  if(running)time+=dt*speed;
  dirty=false;
  const reversing=mode==='regen';
  if(propulsion.group.visible){
   for(const line of propulsion.lines)line.update(time,reversing);
   for(const rotor of propulsion.rotors)rotor.rotation.x=time*5.5;
  }
  if(thermal.group.visible)thermal.update(time);
  if(plug.group.visible)plug.update(time);
  if(suspension.group.visible)suspension.update(time,corner);
  if(air.group.visible)air.update(time);
  if(!thermal.group.visible&&!plug.group.visible){
   for(const {turn} of wheels)turn.rotation.x=time*(reversing?1.15:mode==='suspension'?3.45:2.5);
  }
  return true;
 }
 return {root,show,update,
  seek(seconds){running=false;time=seconds;dirty=true},
  step(){running=false;time+=.25;dirty=true},
  setRunning(v){running=v;dirty=true},
  setSpeed(v){speed=v},
  bump(name){corner=name;time=running?0:.08;dirty=true},
  read:()=>({mode,time,running,speed,corner,motors:propulsion.rotors.length,
   wheelTravel:[...suspension.heights],flow:mode==='regen'?'to pack':mode==='drive'?'to motors':mode})};
}
