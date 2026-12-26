import * as THREE from 'three';
import {doors,windows} from './vehicle-state.js';
import {installEffects} from './vehicle-effects.js';

const {Group,Mesh,Vector3,MathUtils}=THREE;
const rad=MathUtils.degToRad;
const steeringAxis=new Vector3(0,.2715,-.9624).normalize();
const wheelNames=['frontLeft','frontRight','backLeft','backRight'];
const doorNames=['Driver’s door','Front passenger door','Left rear door','Right rear door'];
const names={hood:'Hood',hatch:'Rear hatch',mirrors:'Mirrors',port:'Charge port',
 steering:'Steering yoke',driverSeat:'Driver’s seat',passengerSeat:'Passenger seat'};
doors.forEach((k,i)=>{names[k]=doorNames[i];names[windows[i]]=doorNames[i]+' window'});

// Source mesh numbers refer to the artist's GLB. A moving node owns everything
// that travels together, down to the seams on the line of an armrest.
const pieces={
 driverDoor:[25,48,70,102,104,108,116,151,170,230,280,283,287],
 passengerDoor:[24,36,69,100,103,105,107,113,117,155,156,169,231,281,288],
 leftRear:[26,72,99,112,159,162,183,196,279,284,289],
 rightRear:[27,73,98,111,160,161,197,278,285,290],
 leftMirror:[109,221],rightMirror:[110,222],leftGlass:[135],rightGlass:[134],
 hood:[94,240],hatch:[12,13,39,97,101,106,127,154,198,206,223,232,266],
 driverSeat:[51,54,56,63,150],passengerSeat:[50,55,57,62,149,185],
 steering:[8,29,282],
 frontLeft:[120,123,239,258,261,297],frontRight:[122,125,237,259,263,296],
 backLeft:[119,124,238,242,257,262,295],backRight:[121,126,236,244,260,264,294]
};
const owners=new Map(Object.entries(pieces).flatMap(([name,ids])=>ids.map(id=>[id,name])));

// A few material groups span unrelated objects. Split index buffers once,
// sharing the original vertex data and leaving the inspector's geometry intact.
const splitIDs=new Set([15,16,18,20,33,37,40,41,102,105,130,131,141,142,143,144,145,146,151,155,173,
 184,188,194,195,204,205,207,218,219,224,225,234,235,241,243,247,248,265,272,273,276,277,286]);
function classify(id,{x,y,z},vertex){
 const a=Math.abs(x),left=x>0;
 const front=left?'driverDoor':'passengerDoor',rear=left?'leftRear':'rightRear';
 const seat=left?'driverSeat':'passengerSeat',mirror=left?'leftMirror':'rightMirror';
 switch(id){
  case 15:return z<.35?seat:null;
  case 16:return z<-1.96&&z>-2.12?'port':null;
  case 18:case 20:return z>0?front:rear;
  case 33:return z<0?'hatch':null;
  case 37:case 265:return x>.65?front:z<.33?(y<1?seat:null):'steering';
  case 40:case 41:return z>-1.19&&(a>.80||z>-1.108)?rear:null;
  // These contiguous vertex islands separate stationary seals and hinges
  // from the moving panes, trims, seat adjusters and liftgate LEDs in GLB v2.
  case 102:case 105:return z<-.21?null:front;
  case 130:case 131:return vertex>=346?front:left?'driverGlass':'passengerGlass';
  case 141:case 142:return y>.30?seat:null;
  case 143:case 144:return vertex>=(id===143?1780:1779)?rear:null;
  case 145:case 146:return null;
  case 151:case 155:return a<.671?seat:front;
  case 173:return vertex>=476&&(vertex<719||vertex>=892)?front:null;
  case 188:return vertex>=257&&(vertex<502||vertex>=674)?front:null;
  case 184:case 276:case 277:return a>.64?rear:null;
  case 194:case 195:return a>.87?mirror:front;
  case 204:case 205:return a>.885&&y>.962?mirror:front;
  case 207:return z<.5?'steering':null;
  case 218:case 219:return y>1.3?'hatch':a>.71&&z>-1.24?rear:null;
  case 224:case 225:return a<.672&&z<-2.255?'hatch':null;
  case 234:case 235:return vertex>=(id===234?230:224)?rear:null;
  case 241:case 243:return y<.6?(left?'frontLeft':'frontRight'):null;
  case 247:case 248:return a<.672?'hatch':null;
  case 272:case 273:return a<.645?seat:null;
  case 286:return vertex>=376?'hatch':null;
 }
}
function partition(mesh,id){
 if(!splitIDs.has(id))return [[owners.get(id),mesh.geometry]];
 const g=mesh.geometry,pos=g.attributes.position,idx=g.index,triangles=new Map();
 const vertex=new Vector3(),center=new Vector3();
 for(let i=0;i<(idx?.count??pos.count);i+=3){
  const a=idx?idx.getX(i):i,b=idx?idx.getX(i+1):i+1,c=idx?idx.getX(i+2):i+2;
  center.fromBufferAttribute(pos,a).add(vertex.fromBufferAttribute(pos,b))
    .add(vertex.fromBufferAttribute(pos,c)).multiplyScalar(1/3).applyMatrix4(mesh.matrixWorld);
  const name=classify(id,center,a);
  if(!triangles.has(name))triangles.set(name,[]);
  triangles.get(name).push(a,b,c);
 }
 return [...triangles].map(([name,index])=>{
  if(index.length===(idx?.count??pos.count))return [name,g];
  const geo=new THREE.BufferGeometry();
  for(const [attr,data] of Object.entries(g.attributes))geo.setAttribute(attr,data);
  geo.setIndex(index);
  return [name,geo];
 });
}

// Telescoping gas springs connect fixed hardpoints to the moving panels.
// Their lengths follow the panel rotation and are illustrative.
function installStruts(root,nodes){
 const cylinder=new THREE.CylinderGeometry(1,1,1,12),axis=new Vector3(0,1,0);
 const boot=new THREE.MeshStandardMaterial({color:'#14191e',roughness:.53});
 const steel=new THREE.MeshStandardMaterial({color:'#b7c1ce',roughness:.22,metalness:.9});
 const links=[];
 for(const side of [-1,1]){
  for(const name of ['hood','hatch']){
   const front=name==='hood',node=nodes[name];
   const start=front?new Vector3(side*.637,.853,1.433):new Vector3(side*.625,1.042,-1.613);
   const end=(front?new Vector3(side*.61,.89,1.77):new Vector3(side*.59,1.093,-1.964)).sub(node.position);
   const shell=new Mesh(cylinder,boot),piston=new Mesh(cylinder,steel);
   root.add(shell,piston);links.push({name,node,start,end,shell,piston});
  }
 }
 // Dark shrouds hide the unmodeled void behind the front storage bin.
 const cowl=new Group();root.add(cowl);
 function cover(x,y,z,w,h,d,angle){
  const cover=new Mesh(new THREE.BoxGeometry(w,h,d),boot);
  cover.position.set(x,y,z);cover.rotation.x=angle;cowl.add(cover);
 }
 cover(0,.813,1.49,1.36,.083,.471,.077);
 for(const side of [-1,1])cover(side*.624,.762,1.91,.138,.046,.56,.23);
 const point=new Vector3(),delta=new Vector3();
 return actual=>{
  cowl.visible=actual.hood>.07;
  for(const {name,node,start,end,shell,piston} of links){
   shell.visible=piston.visible=actual[name]>.07;
   if(!shell.visible)continue;
   point.copy(end).applyQuaternion(node.quaternion).add(node.position);
   delta.subVectors(point,start);
   const length=delta.length(),base=Math.min(.31,length-.025);delta.normalize();
   shell.position.copy(start).addScaledVector(delta,base/2);
   shell.scale.set(.0125,base,.0125);shell.quaternion.setFromUnitVectors(axis,delta);
   piston.position.copy(point).addScaledVector(delta,-(length-base)/2);
   piston.scale.set(.006,length-base,.006);piston.quaternion.copy(shell.quaternion);
  }
 };
}

export function createRig({parts,cabin,reduce=false}){
 const root=new Group(),nodes={},surfaces=new Map(),pickables=[],targets={},actual={};
 root.name='Working Model S';
 const joint=(name,x=0,y=0,z=0,owner=root)=>{
  const node=new Group();node.name=name;node.position.set(x,y,z);
  owner.add(node);nodes[name]=node;return node;
 };
 for(const [i,door] of doors.entries()){
  const s=i%2?-1:1;
  joint(door,s*(i<2?.895:.90),.632,i<2?.895:-.245);
  joint(windows[i],0,0,0,nodes[door]);
  if(i<2)joint(i?'rightMirror':'leftMirror',s*(-.034),.382,-.272,nodes[door]);
 }
 joint('hood',0,.948,1.119);joint('hatch',0,1.367,-1.328);
 joint('port',.874,.915,-2.033);joint('steering',.376,.922,.411);
 joint('driverSeat');joint('passengerSeat');
 for(const [i,name] of wheelNames.entries())joint(name,i%2?-.854:.854,.36,i<2?1.594:-1.463);
 const all=new Map();
 if(cabin){
  cabin.updateMatrixWorld(true);
  cabin.traverse(m=>{if(m.isMesh&&/^Surface_\d+$/.test(m.name))all.set(Number(m.name.slice(8)),m)});
 }else{
  for(const p of parts){
   if(p.schematic)continue;
   const m=new Mesh(p.mesh.geometry,p.finish);
   m.position.copy(p.base);m.quaternion.copy(p.mesh.quaternion);m.scale.copy(p.mesh.scale);
   m.castShadow=p.mesh.castShadow;m.receiveShadow=true;m.updateMatrixWorld();
   all.set(p.id+1,m);
  }
 }
 const mirrorX=new THREE.Matrix4().makeScale(-1,1,1);
 function addSurface(src,id,geometry,owner,reflect=false){
  const node=nodes[owner]||root,m=new Mesh(geometry,src.material);
  m.name='Surface_'+String(id).padStart(3,'0');
  const world=src.matrixWorld.clone();
  if(reflect){world.premultiply(mirrorX);world.elements[14]+=.0008}
  world.decompose(m.position,m.quaternion,m.scale);
  m.visible=src.visible;m.castShadow=src.castShadow;m.receiveShadow=src.receiveShadow;
  const action=owner?.endsWith('Mirror')?'mirrors':owner;
  m.userData={number:id,action:names[action]?action:null,label:names[action]};
  node.attach(m);
  if(!surfaces.has(id))surfaces.set(id,[]);
  surfaces.get(id).push(m);
  if(m.visible)pickables.push(m);
 }
 for(const [id,mesh] of all){
  if(cabin&&[3,6].includes(id))continue; // keep UV hit-testing on the actual displays
  if(id===95){
   // The left front door was welded into its fixed surround. Mirror the
   // separately authored opposite shell, skin and liner for this view only.
   for(const n of [96,100,113])addSurface(all.get(n),id,all.get(n).geometry,n===96?null:'driverDoor',true);
  }else{
   for(const [owner,g] of partition(mesh,id))addSurface(mesh,id,g,owner);
  }
  if(cabin)mesh.removeFromParent();
 }
 if(cabin){
  cabin.add(root);
  const yoke=cabin.getObjectByName('Refined Model S steering yoke');
  if(yoke)nodes.steering.attach(yoke);
  for(const side of ['driverSeat','passengerSeat']){
   const seams=cabin.getObjectByName(side+' seams');
   if(seams)nodes[side].attach(seams);
  }
 }
 // Close the inner hinge-side gaps in the artist's door cards when seen
 // from the driver's seat. The weather seals remain fixed on the pillars.
 const backing=new THREE.MeshStandardMaterial({color:'#15191d',roughness:.8,side:THREE.DoubleSide});
 for(const side of [1,-1]){
  const door=nodes[side>0?'driverDoor':'passengerDoor'];
  const xyz=[],indices=[],rows=[[.278,.867,-.163,.79],[.343,.857,-.19,.849],[.765,.836,-.19,.849],[.94,.803,-.185,.773]];
  for(const [i,[y,x,z,end]] of rows.entries()){
   xyz.push(side*x,y,z,side*x,y,end);
   if(i){const a=2*i;indices.push(a-2,a,a-1,a-1,a,a+1)}
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));g.setIndex(indices);g.computeVertexNormals();
  const liner=new Mesh(g,backing);door.attach(liner);
 }
 const struts=installStruts(root,nodes);
 const effects=installEffects({root,nodes,surfaces,cabin:!!cabin,reduce});
 const moving=[...doors,...windows,'hood','hatch','mirrors','steering','driverSeat','passengerSeat','port','connected'];
 let state,changed=true;
 function sync(s){
  state=s;changed=true;
  for(const k of moving){
   targets[k]=Number(s[k])/(windows.includes(k)?100:1);
   actual[k]??=0;
  }
 }
 function update(dt,time,immediate=false){
  if(!state)return false;
  let moved=changed;
  changed=false;
  for(const k of moving){
   let value=targets[k];
   // Retract the connector before closing the flap, and open it before insertion.
   if(k==='port'&&actual.connected>.025&&!immediate&&!reduce)value=1;
   if(k==='connected'&&actual.port<.93&&!immediate&&!reduce)value=0;
   if(value===actual[k])continue;
   const next=immediate||reduce?value:MathUtils.damp(actual[k],value,k==='steering'?11:5.7,dt);
   actual[k]=Math.abs(next-value)<.001?value:next;
   moved=true;
  }
  if(moved){
   for(const [i,door] of doors.entries()){
    const sign=i%2?-1:1,w=actual[windows[i]];
    nodes[door].rotation.y=-sign*rad(i<2?64:59)*actual[door];
    nodes[windows[i]].position.set(sign*.096*w,-(i<2?.426:.385)*w,.019*w);
    nodes[windows[i]].visible=w<.995;
   }
   nodes.hood.rotation.x=-rad(62)*actual.hood;
   nodes.hatch.rotation.x=rad(53)*actual.hatch;
   nodes.leftMirror.rotation.y=rad(70)*actual.mirrors;
   nodes.rightMirror.rotation.y=-nodes.leftMirror.rotation.y;
   nodes.driverSeat.position.z=.001*actual.driverSeat;
   nodes.passengerSeat.position.z=.001*actual.passengerSeat;
   nodes.steering.quaternion.setFromAxisAngle(steeringAxis,-rad(actual.steering));
   const turn=-rad(actual.steering*.225);
   nodes.frontLeft.rotation.y=turn*(1+turn*.22);
   nodes.frontRight.rotation.y=turn*(1-turn*.22);
   nodes.port.rotation.z=rad(100)*actual.port;
   struts(actual);
  }
  return effects.update(state,actual,time)||moved;
 }
 function suspension(heights){
  for(const [i,k] of wheelNames.entries())nodes[k].position.y=.36+(heights[i]||0);
 }
 return {root,nodes,surfaces,pickables,sync,update,suspension,actual,
  read:()=>({...actual,wheelAngles:[nodes.frontLeft.rotation.y,nodes.frontRight.rotation.y],...effects.read()})};
}
