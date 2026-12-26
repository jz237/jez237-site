import * as THREE from 'three';
import { describe, inSystem } from './catalog.js?v=2';
import { createInspector } from './inspector.js?v=2';
import { makeFraming } from './framing.js';
import { OrbitControls } from './vendor/OrbitControls.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';
import { PartsBoard } from './parts-board.js?v=2';
import { finishMaterial } from './materials.js?v=4';
import {createEngineering} from './engineering.js';
import {createSystemPanel,studies} from './system-controls.js';
import {createRig} from './vehicle-rig.js';
import {createVehicle} from './vehicle-state.js';
import {attachVehicleControls} from './vehicle-controls.js';
import { createLighting } from './lighting.js';
import { createBatteryParts } from './battery.js';
import { MeshoptDecoder } from './vendor/meshopt_decoder.module.js';

const $ = id => document.getElementById(id);
if(new URLSearchParams(location.search).has('tour'))document.documentElement.classList.add('tour-embed');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const state = { mode:'inspect',ready:false, amount:0, target:0, sequence:false, sequenceTime:0, selected:null, isolated:false, system:'all', cabin:false, labels:false, paint:'#aeb7c2', view:'hero', board:false, pins:true, ghost:false, placing:null };
const embedded=document.documentElement.classList.contains('tour-embed');
const vehicle=createVehicle({independent:embedded});
let engineering,systemsPanel,engineeringView='drive';
let inspector, lighting, dirty=true,rig,vehicleControls,rigPose='',lastFocus='';
const highlight=new THREE.Color('#41dcb0');
// A Fresnel silhouette keeps the body legible without compounding the original
// materials' alpha tests, glass and reflective coatings over an internal part.
const ghostSurface=new THREE.ShaderMaterial({
 uniforms:{density:{value:1}},
 transparent:true,depthWrite:false,side:THREE.FrontSide,
 vertexShader:`varying vec3 n; varying vec3 eye;
 void main(){vec4 p=modelViewMatrix*vec4(position,1.); n=normalMatrix*normal; eye=-p.xyz; gl_Position=projectionMatrix*p;}`,
 fragmentShader:`uniform float density; varying vec3 n; varying vec3 eye;
 void main(){
  float rim=pow(1.-abs(dot(normalize(n),normalize(eye))),3.);
  gl_FragColor=vec4(.44,.71,.85,density*(.024+rim*.19));
 }`
});
const parts = [], raycaster = new THREE.Raycaster(), pointer = new THREE.Vector2();
let renderer, controls, camera, scene, model, last=performance.now(), pointerStart=null, viewTween=null, lastAppliedAmount=-1,explodeTween=null;
let board, carCamera, carControls, boardControls, studioObjects=[], studioFog,boardKey='';
const baseTarget = new THREE.Vector3(0,.7,0);
let frameCar, followSeparation = false,shot='',shotTime=null;
const descriptions = {
 Body:'A painted exterior surface. The Model S silhouette is built from sculpted panels around a low, elongated passenger cabin.',
 Glass:'Glazing from the windshield, panoramic roof or side windows. Separating the glass reveals the shape and layout of the cabin.',
 Wheels:'A wheel, tire or braking surface. The four corner assemblies connect the vehicle to the road; these are visual meshes, not service part numbers.',
 Cabin:'A cabin surface or control. The model includes seating, dashboard, displays, steering controls, door furniture and interior trim.',
 Lighting:'An exterior light or reflector surface. The headlamps, indicators and rear lighting are separated into their visual layers.',
 Trim:'A trim, seal, surround or detail surface. These smaller elements complete the exterior and interior of the model.',
 Battery:'An added schematic battery layer. The underfloor enclosure, cooling plate and illustrative cell banks explain the layout without claiming manufacturer CAD accuracy.'
};

function category(material) {
 if(/Schematic_Battery/.test(material))return 'Battery';
 if(/Pearl_White/.test(material)) return 'Body';
 if(/Windows/.test(material)) return 'Glass';
 if(/Rims|tires|ceramic_brake|gris__/.test(material)) return 'Wheels';
 if(/gls_turn|RedMain|Reflectors|lights|fara_|shader_brake/.test(material)) return 'Lighting';
 if(/Interior|Stitch|carpet|button|pedal|speaker|scrn|speedomet|koja|alc__|carbon/.test(material)) return 'Cabin';
 return 'Trim';
}
function fail(error) {
 console.error(error);$('loading').hidden=true;$('error').hidden=false;$('scene-status').textContent='STUDIO UNAVAILABLE';
 $('error-message').textContent='The 3D model could not load. Check your connection and that WebGL 2 / hardware acceleration is enabled, then try again.';
}

try { init(); await loadModel(); } catch(error) { fail(error); }

function init() {
 const host=$('viewport');scene=new THREE.Scene();scene.fog=new THREE.FogExp2('#090e14',.035);
 renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setClearColor('#090e14',0);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;
 host.appendChild(renderer.domElement);
 camera=new THREE.PerspectiveCamera(36,1,.05,150);camera.position.set(6,3.2,6.8);
 controls=new OrbitControls(camera,renderer.domElement);controls.target.copy(baseTarget);controls.enableDamping=true;controls.dampingFactor=.065;
 controls.minDistance=2.5;controls.maxDistance=32;controls.maxPolarAngle=Math.PI*.49;controls.autoRotateSpeed=.65;controls.enablePan=true;
 controls.addEventListener('start',()=>{viewTween=null;followSeparation=false;document.querySelectorAll('[data-view]').forEach(b=>b.classList.remove('active'));});
 lighting=createLighting(scene,renderer,camera);
 carCamera=camera;carControls=controls;studioFog=scene.fog;studioObjects=[lighting.deck];
 const resize=()=>{dirty=true;const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h);carCamera.aspect=w/h;carCamera.updateProjectionMatrix();if(state.ready){if(shot)tourProgress(shotTime);else if(state.board)reflowBoard(true);else if(state.isolated)focusSelected();else setView(state.view,true);}};new ResizeObserver(resize).observe(host);resize();
 renderer.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();fail(new Error('WebGL context lost'));});
 renderer.domElement.addEventListener('pointerdown',e=>{
  $('tooltip').hidden=true;
  pointerStart=e.isPrimary&&e.button===0?{x:e.clientX,y:e.clientY}:null;
 });
 renderer.domElement.addEventListener('pointercancel',()=>pointerStart=null);
 renderer.domElement.addEventListener('pointerup',e=>{if(!state.placing&&pointerStart&&Math.hypot(e.clientX-pointerStart.x,e.clientY-pointerStart.y)<6){const hit=pick(e);if(hit){if(state.mode==='operate')vehicleControls.activate(hit.userData.action);else selectPart(hit.userData.part);}}pointerStart=null;});
 renderer.domElement.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||e.buttons||!state.ready||state.placing){$('tooltip').hidden=true;return;}const hit=pick(e);renderer.domElement.style.cursor=hit?'pointer':'grab';$('tooltip').hidden=!hit;if(hit){const r=host.getBoundingClientRect();$('tooltip').textContent=hit.userData.label||hit.userData.part?.label||'';$('tooltip').style.left=`${Math.min(e.clientX-r.left+15,r.width-220)}px`;$('tooltip').style.top=`${e.clientY-r.top+18}px`;}});
 renderer.domElement.addEventListener('pointerleave',()=>{$('tooltip').hidden=true;pointerStart=null;});
 for(const type of ['click','input','change','keydown','pointerup'])document.addEventListener(type,()=>{dirty=true},true);
 bindControls();renderer.setAnimationLoop(tick);
}

async function loadModel() {
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 const gltf=await loader.loadAsync('./model-s.glb?v=2',progress=>{if(progress.total)$('load-progress').textContent=`Loading geometry · ${Math.round(progress.loaded/progress.total*100)}%`;});
 model=new THREE.Group();model.name='Model S visual components';scene.add(model);gltf.scene.updateMatrixWorld(true);
 const meshes=[];gltf.scene.traverse(o=>{if(o.isMesh)meshes.push(o);});
 for(const mesh of createBatteryParts()){scene.add(mesh);meshes.push(mesh);}

 for(const mesh of meshes){
  model.attach(mesh);mesh.geometry.computeBoundingBox();const box=new THREE.Box3().setFromObject(mesh),center=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3());
  const original=mesh.material,material=original.name,group=category(material),name=mesh.userData.battery?.name??mesh.name;
  mesh.material=original.clone();
  const index=parts.length;
  const part={id:index,mesh,group,name,label:`${name} · ${String(index+1).padStart(3,'0')}`,base:mesh.position.clone(),center,size,material,schematic:!!mesh.userData.battery,description:mesh.userData.battery?.description};
  describe(part);
  const mat=finishMaterial(mesh,part,state.paint);
  if(/RedMain|shader_brake/.test(material)){mat.emissive.set('#a00a18');mat.emissiveIntensity=.9;}
  if(/gls_turn/.test(material)){mat.emissive.set('#d9f4ff');mat.emissiveIntensity=.8;}
  lighting.prepare(mat);part.finish=mat;part.emissive=mat.emissive.clone();part.emissiveIntensity=mat.emissiveIntensity;
  mesh.castShadow=group!=='Glass';mesh.receiveShadow=true;mesh.userData.part=part;
  // Spatial separation first; additional spreading only at the end of the slider.
  const side=center.x>=0?1:-1;
  let offset=new THREE.Vector3(center.x*1.05,center.y*.95,center.z*.65);
  if(group==='Body')offset.add(new THREE.Vector3(Math.abs(center.x)>.4?side*.55:0,.35,0));
  if(group==='Glass')offset.add(new THREE.Vector3(side*.1,1.2,0));
  if(part.group==='Wheels')offset.set(side*1.35,.12,center.z*.25);
  if(group==='Cabin')offset.add(new THREE.Vector3(0,.45,0));
  if(group==='Battery')offset.fromArray(mesh.userData.battery.offset);
  part.offset=offset;
  const angle=index*2.3999632297,vertical=((index%17)/16-.5);
  part.spread=new THREE.Vector3(Math.cos(angle)*.65,vertical*.85,Math.sin(angle)*.65);
  if(group==='Battery')part.spread.set(0,0,0);
  parts.push(part);
 }
 frameCar=makeFraming(parts,camera);
 $('part-count').textContent=parts.length;state.ready=true;document.body.dataset.ready='true';$('loading').hidden=true;
 board=new PartsBoard(parts);scene.add(board.group);
 for(const id of ['explode','explode-button','animate','reset','all-parts','battery-view'])$(id).disabled=false;
 inspector=createInspector(parts,state,selectPart,showSystem);
 setupModes();
  updateList();updateUI();setView('hero',true);
 // Tour controls and diagnostics for geometry and interaction validation.
 window.modelSStudio={setMode,showSystem,operate:(name,value)=>{setMode('operate');vehicle.set({[name]:value});focusMechanism(name)},getState:()=>({camera:camera.position.toArray(),mode:state.mode,engineering:engineering?.read(),vehicle:vehicle.get(),motion:rig?.read(),view:state.view,lighting:lighting.mode,ready:state.ready,pieces:parts.length,visible:parts.filter(p=>p.mesh.visible).length,amount:state.amount,target:state.target,selected:state.selected?.label??null,ghost:state.ghost,placing:!!state.placing,pins:state.pins,isolated:state.isolated,system:state.system,cabin:state.cabin,board:state.board,paint:state.paint,triangles:renderer.info.render.triangles,drawCalls:renderer.info.render.calls}),getParts:()=>parts.map(p=>({id:p.id,name:p.name,group:p.group,position:p.mesh.position.toArray(),base:p.base.toArray(),schematic:p.schematic})),getBoardRectangles:()=>board.rectangles(),showTourView,tourProgress};
 const initialView=new URLSearchParams(location.search).get('view');const study=new URLSearchParams(location.search).get('system');
 if(initialView==='systems'||Object.hasOwn(studies,study))showSystem(study||'drive',true);
 if(initialView==='operate')setMode('operate');if(initialView==='parts')toggleBoard(true);if(initialView==='battery')$('battery-view').click();
}

// The player owns time. A paused chapter is a usable still, including on
// deep links. Playback scrubs the actual geometry and camera together.
function showTourView(name){
 if(!embedded)return false;
 const system=Object.hasOwn(studies,name);
 if(!system&&!['exterior','exploded','battery','access'].includes(name))return false;
 shot=name;
 if(system){
  showSystem(name,true);
  if(name==='suspension')engineering.bump('0');
 }else if(name==='access'){
  setMode('operate');vehicle.set({hood:true,hatch:true});
 }else{
  setMode('inspect');reset();
  if(name==='battery'){state.system=$('system').value='Battery';updateVisibility()}
 }
 // Discard any residual inertia from a visitor's orbit on the last shot.
 controls.enableDamping=false;controls.update();controls.enableDamping=true;
 viewTween=null;followSeparation=false;
 tourProgress(null);
 return true;
}
function tourProgress(seconds){
 if(!shot)return;
 shotTime=seconds;
 const still=seconds==null||reducedMotion;
 const t=still?.5:THREE.MathUtils.smoothstep(seconds,0,10);
 const ease=(a,b)=>still?1:THREE.MathUtils.smoothstep(seconds,a,b);
 const spherical=new THREE.Spherical();
 let pose;
 if(state.mode==='systems'){
  engineering.seek(still?.12:seconds+.04);
  pose=studyView('hero');
  spherical.setFromVector3(pose.to.sub(pose.target));
  spherical.theta+=(t-.5)*(shot==='airflow'?.09:shot==='regen'?-.3:.3);
  spherical.phi+=(.5-t)*.07;
 }else if(shot==='access'){
  rig.sync({...vehicle.get(),hood:ease(.3,2.7),hatch:ease(4.2,6.8)});
  rig.update(0,0,true);lighting.invalidate();
  pose=operatingView('hero');
  pose.target.set(0,1.03,0);
  spherical.setFromVector3(pose.to.sub(pose.target));
  spherical.theta=.88+1.39*t;
  spherical.phi=1.21;
  spherical.radius=Math.max(6.6,10.9/camera.aspect);
 }else{
  const battery=shot==='battery';
  const amount=battery?ease(1.1,6.2):shot==='exploded'?ease(.2,6):0;
  state.target=state.amount=amount;
  if(battery){
   pose={target:new THREE.Vector3(amount*4.3,.26+amount*1.16,-.03-amount*.5)};
   spherical.set(Math.max(5.2+amount*1.7,6.4/camera.aspect),.83+t*.37,.69+t*.49);
  }else{
   pose=frameCar('hero',amount);
   spherical.setFromVector3(pose.to.sub(pose.target));
   spherical.theta+=(t-.5)*(shot==='exterior'?.48:.29);
   spherical.phi+=(.5-t)*.09;
   spherical.radius*=1.04-.07*t;
  }
 }
 controls.target.copy(pose.target);
 camera.position.setFromSpherical(spherical).add(controls.target);
 dirty=true;
}

function pick(e){const rect=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);raycaster.setFromCamera(pointer,camera);
 if(embedded||state.mode==='systems')return null;
 if(state.mode==='operate'){
  const m=raycaster.intersectObjects(rig.pickables,false)[0]?.object;
  return m?.userData.action?m:null;
 }
 const meshes=state.board?board.visible.flatMap(e=>[e.mesh,e.plane]):parts.filter(p=>p.mesh.visible).map(p=>p.mesh);return raycaster.intersectObjects(meshes,false)[0]?.object;}
function reflowBoard(force=false){if(!board)return;const key=parts.filter(p=>p.mesh.visible).map(p=>p.id).join(',');if(force||key!==boardKey){boardKey=key;board.layout($('viewport').clientWidth,$('viewport').clientHeight,p=>p.mesh.visible);boardControls?.target.set(0,0,0);if(state.board)window.scrollTo(0,0);}$('board-count').textContent=`${board.visible.length} / ${parts.length} PIECES`;}
function toggleBoard(on){
 if(!state.ready)return;stopSequence();cancelPlacement();viewTween=null;state.board=on;state.ghost=false;$('tooltip').hidden=true;document.body.classList.toggle('board-mode',on);$('all-parts').setAttribute('aria-pressed',on);$('board-header').hidden=!on;model.visible=!on;board.group.visible=on;studioObjects.forEach(o=>o.visible=!on);scene.fog=on?null:studioFog;controls.enabled=false;
 if(on){
  camera=board.camera;if(!boardControls){boardControls=new OrbitControls(camera,renderer.domElement);boardControls.enableRotate=false;boardControls.screenSpacePanning=true;boardControls.mouseButtons.LEFT=THREE.MOUSE.PAN;boardControls.minZoom=.65;boardControls.maxZoom=20;boardControls.enableDamping=false;}controls=boardControls;controls.enabled=true;
  controls.autoRotate=false;board.select(state.selected);reflowBoard(true);window.scrollTo(0,0);
 }else{camera=carCamera;controls=carControls;controls.enabled=true;setView(state.view,true);}
 inspector.refresh();updateUI();
}
function setupModes(){
 document.body.dataset.mode='inspect';
 for(const b of document.querySelectorAll('button[data-mode]')){
  b.disabled=false;b.onclick=()=>{inspector.setExpanded(true);setMode(b.dataset.mode)};
 }
 vehicleControls=attachVehicleControls($('panel-operate'),vehicle,focusMechanism);
 vehicle.subscribe(s=>{
  if((lighting.mode==='night')!==s.night)lighting.apply(s.night?'night':'studio');
  rig?.sync(s);dirty=true;
 });
}
function setMode(next){
 if(!['inspect','operate','systems'].includes(next))return false;
 if(state.mode===next)return true;
 if(state.board)toggleBoard(false);
 stopSequence();cancelPlacement();viewTween=null;followSeparation=false;
 controls.autoRotate=false;controls.minDistance=2.5;
 state.amount=state.target=0;lastAppliedAmount=-1;
 state.mode=next;state.view='hero';state.cabin=state.isolated=state.ghost=false;
 state.system=$('system').value='all';$('search').value='';
 for(const id of ['cabin','rotate'])$(id).setAttribute('aria-pressed','false');
 selectPart(null);updateList();updateUI();rigPose=lastFocus='';
 document.body.dataset.mode=next;
 for(const b of document.querySelectorAll('button[data-mode]')){
  b.setAttribute('aria-pressed',b.dataset.mode===next);
  $(b.getAttribute('aria-controls')).hidden=b.dataset.mode!==next;
 }
 $('panel-scroll').scrollTop=0;$('tooltip').hidden=true;
 model.visible=next==='inspect';
 if(next!=='inspect'&&!rig){rig=createRig({parts,reduce:reducedMotion});scene.add(rig.root)}
 if(next==='operate'){
  rig.sync(vehicle.get());vehicleControls.group('access',false);
 }
 if(rig)rig.root.visible=next==='operate';
 $('diagram').hidden=next!=='systems';
 if(next==='systems'&&!engineering){
  engineering=createEngineering(parts,rig,ghostSurface,reducedMotion);
  scene.add(engineering.root);
  systemsPanel=createSystemPanel(engineering,(name,immediate)=>{
   engineeringView=name;delete $('diagram').dataset.ready;lighting.invalidate();setView('hero',immediate);
  });
  systemsPanel.show('drive');
 }
 if(engineering)engineering.root.visible=next==='systems';
 lighting.invalidate();
 setView('hero');dirty=true;
 return true;
}
function showSystem(name,immediate=false){
 if(!Object.hasOwn(studies,name))return false;
 setMode('systems');
 return systemsPanel.show(name,immediate);
}
function studyView(name){
 const preset={charge:'plug',suspension:'suspension',airflow:'airflow'}[engineeringView]||'drive';
 const {to,target}=frameCar(name==='hero'?preset:name,0);
 const distance=engineeringView==='airflow'?1.47:engineeringView==='charge'?1.16:1;
 to.sub(target).multiplyScalar(distance).add(target);
 return {to,target};
}
function focusMechanism(key){
 if(state.mode!=='operate')return;
 if(key===lastFocus&&/Seat|Glass|steering/.test(key))return;
 lastFocus=key;
 rigPose={
  passengerDoor:'passenger',passengerSeat:'passenger',passengerGlass:'passenger',
  rightRear:'rightRear',rightGlass:'rightRear',leftRear:'leftRear',leftGlass:'leftRear',
  hatch:'leftRear',brake:'leftRear',port:'charge',connected:'charge',charging:'charge',charge:'charge',limit:'charge'
 }[key]||'hero';
 setView('hero');
}
function operatingView(name){
 const custom=name==='hero'&&rigPose;
 if(custom==='charge'){
  const target=new THREE.Vector3(1.17,.82,-1.81);
  const to=new THREE.Vector3(2.9,1.2,-2.15).multiplyScalar(Math.max(1.03,1.18/camera.aspect)).add(target);
  return {to,target};
 }
 const {to,target}=frameCar(custom||name,0);
 const scale=name==='top'?1.07:name==='side'?1.1:name==='front'?1.86:1.27;
 target.y+=.18;
 to.sub(target).multiplyScalar(scale).add(target);to.y+=.45;
 return {to,target};
}
function setView(name,immediate=false){
 dirty=true;
 if(state.board){toggleBoard(false);}
 state.view=name;
 const {to:destination,target}=state.mode==='operate'?operatingView(name):state.mode==='systems'?studyView(name):frameCar(name,state.amount);
 followSeparation=Math.abs(state.amount-state.target)>.00001;
 if(immediate||reducedMotion){camera.position.copy(destination);controls.target.copy(target);viewTween=null;}else viewTween={start:performance.now(),from:camera.position.clone(),to:destination,fromTarget:controls.target.clone(),toTarget:target,orbit:true};
 document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===name));
}
function setAmount(value,{fit=true,manual=true,animate=false}={}){
 if(state.mode!=='inspect')setMode('inspect');
 if(!state.ready)return;if(state.board)toggleBoard(false);if(manual){stopSequence();cancelPlacement();if(state.isolated)selectPart(null);}
 state.target=THREE.MathUtils.clamp(value,0,1);
 // A deliberate button press plays a visible separation, including a gentler reduced-motion version.
 const duration=reducedMotion?1600:3200;
 explodeTween=animate?{start:performance.now(),from:state.amount,to:state.target,duration}:null;
 if(reducedMotion&&!animate)state.amount=state.target;
 updateUI();if(fit){followSeparation=true;viewTween=null;}
}
function updateUI(){
 dirty=true;
 const shown=explodeTween?state.amount:state.target;
 const percent=Math.round(shown*100);
 $('explode').value=percent;
 $('explode').style.setProperty('--complete',percent+'%');
 $('amount').textContent=percent+'%';
 $('assembly-state').textContent=explodeTween?(state.target>state.amount?'Separating…':'Reassembling…'):state.target<.01?'Assembled':state.target<1?'Layers':'Fully exploded';
 $('explode-button').textContent=state.target>.5?'Reassemble':'Explode model';
 $('scene-status').textContent=state.mode==='systems'?'SCHEMATIC / SYSTEMS':state.mode==='operate'?'VEHICLE CONTROLS':state.board?'ALL-PARTS BOARD':state.ghost&&!state.isolated?'X-RAY / IN CONTEXT':state.isolated?'ISOLATED COMPONENT':state.cabin?'CABIN STUDY':state.system!=='all'?`${state.system.toUpperCase()} STUDY`:state.target>.01?'EXPLODED STUDY':'LIVE 3D / MODEL S PLAID';
}
function updateList(){inspector?.refresh(true)}
function updateVisibility(){
 lighting.invalidate();
 for(const p of parts){const selected=p===state.selected,mat=p.finish;
  p.mesh.visible=inSystem(p,state)&&(!state.isolated||selected);
  const fade=state.ghost&&!selected&&!state.isolated&&!!state.selected&&!state.board;
  p.mesh.material=fade?ghostSurface:mat;
  p.mesh.castShadow=!fade&&p.group!=='Glass';p.mesh.renderOrder=selected?2:0;
  mat.emissive.copy(selected?highlight:p.emissive);mat.emissiveIntensity=selected?(state.ghost?.86:.42):p.emissiveIntensity;
 }
 $('isolate').disabled=!state.selected;$('clear').disabled=!state.selected;$('isolate').textContent=state.isolated?'Show surrounding pieces':'Isolate piece';$('isolate').setAttribute('aria-pressed',state.isolated);
 inspector?.refresh();updateUI();
 if(state.board){board.select(state.selected);reflowBoard();}
}
function selectPart(part){
 cancelPlacement();
 const wasIsolated=state.isolated||controls.minDistance<1;
 state.selected=part??null;
 if(!part)state.isolated=false;
 state.ghost=!!part&&!state.board&&state.system==='all'&&state.amount<.18&&
   (part.schematic||part.group==='Cabin'&&!state.cabin||part.name.includes('brake'));
 if(part){stopSequence();controls.autoRotate=false;$('rotate').setAttribute('aria-pressed','false');}
 $('tooltip').hidden=true;
 $('part-category').textContent=part?`${part.group.toUpperCase()} / PIECE ${String(part.id+1).padStart(3,'0')}`:'NO PIECE SELECTED';
 $('part-title').textContent=part?part.name:'Curiosity starts with a click.';
 $('part-description').textContent=part?(part.description??descriptions[part.group]):'Select directly on the car or choose from the list. Each piece can be viewed on its own.';
 $('part-meta').textContent=part?`${part.schematic?'Added schematic':'Artist mesh'} · model bounds ${part.size.toArray().map(v=>Math.round(v*1000)).join(' × ')} mm · ${Math.round((part.mesh.geometry.index?.count??part.mesh.geometry.attributes.position.count)/3).toLocaleString()} triangles`:'';
 updateVisibility();inspector?.reveal();
 if(state.isolated)focusSelected();else if(wasIsolated&&!state.board){controls.minDistance=2.5;setView(state.view);}
}
function focusSelected(){
 if(state.board)return;
 if(!state.selected)return;stopSequence();followSeparation=false;model.updateMatrixWorld(true);
 const box=new THREE.Box3().setFromObject(state.selected.mesh),center=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3());
 const radius=Math.max(.12,size.length()/2),distance=radius/Math.sin(THREE.MathUtils.degToRad(camera.fov/2))*Math.max(1,1/camera.aspect)*1.15;
 const direction=camera.position.clone().sub(controls.target).normalize();controls.minDistance=.15;
 moveCamera(center.clone().addScaledVector(direction,distance),center);
}
function moveCamera(to,target,duration=900){
 viewTween=null;followSeparation=false;
 if(reducedMotion){camera.position.copy(to);controls.target.copy(target);return}
 viewTween={start:performance.now(),from:camera.position.clone(),to,fromTarget:controls.target.clone(),toTarget:target,duration};
}
function cancelPlacement(){
 if(!state.placing)return;
 state.placing=null;lastAppliedAmount=-1;inspector.refresh();
}
function locatePart(){
 const part=state.selected;if(!part||state.placing)return;
 if(state.board)toggleBoard(false);
 stopSequence();state.system='all';state.cabin=false;state.isolated=false;state.ghost=true;
 $('system').value='all';$('cabin').setAttribute('aria-pressed','false');
 const amount=state.amount;
 const travel=part.mesh.position.clone().sub(part.base);
 if(travel.length()<.25){
  travel.copy(part.offset).normalize().multiplyScalar(Math.min(1.3,.45+part.size.length()*.36));
 }
 state.placing={start:performance.now(),amount,travel};
 state.target=0;
 controls.minDistance=.15;
 const look=part.center.clone().multiplyScalar(.77).addScaledVector(baseTarget,.23);
 const dir=new THREE.Vector3(part.center.x<-.1?-4:4,2.65,part.center.z<-.6?-4.5:4.5).normalize();
 const distance=Math.max(3.5,Math.min(7,part.size.length()*2.1))*Math.max(1,1/camera.aspect);
 moveCamera(look.clone().addScaledVector(dir,distance),look,1200);
 updateList();updateVisibility();
}
function placeFrame(now){
 const track=state.placing;if(!track)return;
 const u=reducedMotion?1:THREE.MathUtils.clamp((now-track.start)/1900,0,1);
 state.amount=track.amount*(1-THREE.MathUtils.smoothstep(u,0,.46));
 for(const p of parts){
  if(p===state.selected){
   const rise=track.amount<.15?THREE.MathUtils.smoothstep(u,0,.30):1;
   p.mesh.position.copy(p.base).addScaledVector(track.travel,rise*(1-THREE.MathUtils.smoothstep(u,.36,1)));
  }else p.mesh.position.copy(p.base).addScaledVector(p.offset,state.amount).addScaledVector(p.spread,THREE.MathUtils.smoothstep(state.amount,.55,1));
 }
 lastAppliedAmount=state.amount;
 if(u===1){state.placing=null;inspector.refresh()}
 updateUI();
}
function sequenceButton(playing){
 const button=$('animate'),label=playing?'Pause sequence':'Play sequence';
 button.textContent=(playing?'Ⅱ ':'▷ ')+label;
 button.title=label;button.setAttribute('aria-label',label);button.setAttribute('aria-pressed',playing);
}
function stopSequence(){explodeTween=null;state.sequence=false;sequenceButton(false);}
function reset(){
 if(state.mode==='systems'){
  engineering.setRunning(!reducedMotion);engineering.setSpeed(1);engineering.bump('all');
  systemsPanel.show('drive');return;
 }
 if(state.mode==='operate'){vehicle.reset();rigPose=lastFocus='';vehicleControls.group('access',false);setView('hero');return}
 if(state.board)toggleBoard(false);stopSequence();controls.minDistance=2.5;state.target=0;state.system='all';state.cabin=false;state.isolated=false;state.labels=false;state.pins=true;$('pins').setAttribute('aria-pressed','true');state.view='hero';controls.autoRotate=false;$('system').value='all';$('search').value='';for(const id of ['cabin','rotate','label-toggle'])$(id).setAttribute('aria-pressed','false');selectPart(null);updateList();updateUI();setView('hero');}
function bindControls(){
 for(const el of document.querySelectorAll('[data-light]'))el.onclick=()=>{if(state.board)toggleBoard(false);lighting.apply(el.dataset.light);vehicle.set({night:el.dataset.light==='night'})};
 $('explode').addEventListener('input',e=>setAmount(Number(e.target.value)/100));
 $('explode-button').onclick=()=>setAmount(state.target>.5?0:1,{animate:true});
 $('animate').onclick=()=>{setMode('inspect');if(state.board)toggleBoard(false);if(state.sequence){stopSequence();return;}explodeTween=null;state.sequence=true;state.sequenceTime=0;state.isolated=false;selectPart(null);sequenceButton(true);};
 $('all-parts').onclick=()=>{if(!state.board){state.system='all';state.cabin=false;state.isolated=false;$('system').value='all';$('cabin').setAttribute('aria-pressed','false');selectPart(null);updateList();}toggleBoard(!state.board);};
 $('fit-parts').onclick=()=>{board.fit();controls.target.set(0,0,0);window.scrollTo(0,0);};
 $('return-car').onclick=()=>toggleBoard(false);
 $('battery-view').onclick=()=>{if(state.board)toggleBoard(false);state.system='Battery';state.cabin=false;state.isolated=false;$('system').value='Battery';$('cabin').setAttribute('aria-pressed','false');setAmount(1);selectPart(parts.find(p=>p.name==='Battery · sealed upper cover'));updateList();setTimeout(()=>{if(state.system==='Battery'&&!state.board){model.updateMatrixWorld(true);const b=new THREE.Box3();parts.filter(p=>p.group==='Battery').forEach(p=>b.expandByObject(p.mesh));const center=b.getCenter(new THREE.Vector3()),radius=b.getSize(new THREE.Vector3()).length()/2,distance=radius/Math.sin(THREE.MathUtils.degToRad(camera.fov/2))*Math.max(1,1/camera.aspect)*1.1;viewTween={start:performance.now(),from:camera.position.clone(),to:center.clone().addScaledVector(new THREE.Vector3(3.5,3.3,4.5).normalize(),distance),fromTarget:controls.target.clone(),toTarget:center};}},900);};
 $('reset').onclick=reset;
 document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{rigPose=lastFocus='';setView(b.dataset.view)});
 document.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>{state.paint=b.dataset.color;parts.filter(p=>p.group==='Body').forEach(p=>p.finish.color.set(state.paint));if(state.board)board.select(state.selected);$('paint-name').textContent=b.getAttribute('aria-label');document.querySelectorAll('[data-color]').forEach(s=>{s.classList.toggle('active',s===b);s.setAttribute('aria-pressed',s===b);});});
 $('system').onchange=e=>{state.system=e.target.value;state.cabin=false;$('cabin').setAttribute('aria-pressed','false');selectPart(null);updateList();};
 $('pins').onclick=()=>{state.pins=!state.pins;$('pins').setAttribute('aria-pressed',state.pins)};
 $('locate').onclick=locatePart;
 $('ghost').onclick=()=>{state.ghost=!state.ghost;updateVisibility()};
 $('isolate').onclick=()=>{cancelPlacement();state.isolated=!state.isolated;updateVisibility();if(state.board)return;if(state.isolated)focusSelected();else{controls.minDistance=2.5;setView(state.view);}};$('clear').onclick=()=>selectPart(null);
 $('cabin').onclick=()=>{state.cabin=!state.cabin;state.system='all';$('system').value='all';$('cabin').setAttribute('aria-pressed',state.cabin);selectPart(null);updateList();};
 $('rotate').onclick=()=>{if(state.board)toggleBoard(false);controls.autoRotate=!controls.autoRotate;$('rotate').setAttribute('aria-pressed',controls.autoRotate);};
 $('label-toggle').onclick=()=>{state.labels=!state.labels;if(state.labels){state.pins=true;$('pins').setAttribute('aria-pressed','true')}$('label-toggle').setAttribute('aria-pressed',state.labels);};
 $('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{ $('fullscreen').textContent='Fullscreen unavailable'; }};
 document.addEventListener('fullscreenchange',()=>{$('fullscreen').textContent=document.fullscreenElement?'⛶ Exit fullscreen':'⛶ Fullscreen';});
 document.addEventListener('keydown',e=>{if(embedded)return;if(e.key==='Escape'&&state.selected){selectPart(null);return}if(/INPUT|SELECT|TEXTAREA|BUTTON/.test(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey||!state.ready)return;if(e.key.toLowerCase()==='e')setAmount(state.target>.5?0:1,{animate:true});if(e.key.toLowerCase()==='r')reset();});
}
// Interpolate the shortest azimuth around the car. A straight camera chord
// can pass through the roof when switching from a front to a rear angle.
const orbitA=new THREE.Spherical(),orbitB=new THREE.Spherical(),path=new THREE.Vector3();
function advanceCamera(now){
 const v=viewTween,t=THREE.MathUtils.clamp((now-v.start)/(v.duration||900),0,1);
 const s=t*t*(3-2*t);
 controls.target.lerpVectors(v.fromTarget,v.toTarget,s);
 if(v.orbit){
  orbitA.setFromVector3(path.subVectors(v.from,v.fromTarget));
  orbitB.setFromVector3(path.subVectors(v.to,v.toTarget));
  const delta=orbitB.theta-orbitA.theta;
  camera.position.setFromSphericalCoords(THREE.MathUtils.lerp(orbitA.radius,orbitB.radius,s),
   THREE.MathUtils.lerp(orbitA.phi,orbitB.phi,s),
   orbitA.theta+Math.atan2(Math.sin(delta),Math.cos(delta))*s).add(controls.target);
 }else camera.position.lerpVectors(v.from,v.to,s);
 if(t===1)viewTween=null;
}
function tick(now){
 const changing=lastAppliedAmount!==state.target||!!state.placing||state.sequence||!!explodeTween;
 const transitioning=!!viewTween;
 const dt=Math.min((now-last)/1000,.05);last=now;
 if(state.sequence){state.sequenceTime+=dt;const t=state.sequenceTime;const v=t<1?0:t<6?(t-1)/5:t<9?1:t<14?1-(t-9)/5:0;state.target=v;updateUI();if(t>=15)stopSequence();
  followSeparation=true;
 }
 if(state.placing)placeFrame(now);
 else if(explodeTween){const t=Math.min(1,(now-explodeTween.start)/explodeTween.duration),ease=t*t*(3-2*t);state.amount=THREE.MathUtils.lerp(explodeTween.from,explodeTween.to,ease);if(t===1){state.amount=explodeTween.to;explodeTween=null;}updateUI();}
 else{state.amount=THREE.MathUtils.damp(state.amount,state.target,reducedMotion?1000:5,dt);if(Math.abs(state.amount-state.target)<.0001)state.amount=state.target;}
 if(state.ready&&lastAppliedAmount!==state.amount){for(const p of parts){
  const t=state.amount;const spread=THREE.MathUtils.smoothstep(t,.55,1);
  p.mesh.position.copy(p.base).addScaledVector(p.offset,t).addScaledVector(p.spread,spread);
 }lastAppliedAmount=state.amount;}
 if(followSeparation && state.ready && !state.board && !state.isolated && !viewTween){
  const pose=frameCar(state.view,state.amount);
  controls.target.copy(pose.target);camera.position.copy(pose.to);
  if(state.amount===state.target&&!state.sequence)followSeparation=false;
 }
 if(viewTween)advanceCamera(now);
 vehicle.tick(now);
 const mechanical=state.mode==='systems'?engineering.update(dt):state.mode==='operate'&&rig.update(dt,now);
 const moved=controls.update(dt);
 const redrawLabels=dirty||moved||transitioning;
 if(!state.ready)return;
 if(!dirty&&!moved&&!mechanical&&!changing&&!transitioning&&!controls.autoRotate)return;
 dirty=false;
 camera.updateMatrixWorld();
 lighting.update({state,time:now,moving:moved||changing||transitioning||mechanical,changed:changing,mechanical});
 renderer.render(scene,camera);
 if(state.mode==='systems'&&(redrawLabels||!$('diagram').dataset.ready)){
  systemsPanel.label(camera);$('diagram').dataset.ready='true';
 }
 inspector.updateMarkers(camera,document.documentElement.classList.contains('tour-embed'));
}
