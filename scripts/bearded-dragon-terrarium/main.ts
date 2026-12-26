import './style.css';
import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {Habitat, LAMP} from './lib/Habitat';
import {Surface, SurfaceKind} from './lib/Surface';
import {Nav} from './lib/Nav';
import {Dish} from './lib/Dish';
import {FOOD_DISH} from './lib/FoodTray';
import {Insects} from './lib/Insects';
import {LizardModel} from './lib/LizardModel';
import {LizardRig} from './lib/LizardRig';
import {LizardBrain} from './lib/LizardBrain';
import {Post} from './lib/Post';
import {foliageUniforms} from './lib/Foliage';
import {TANK} from './lib/Case';
import {HIDE} from './lib/Layout';
import {BASK, groundHeight} from './lib/Ground';
import {plantLightStrength} from './lib/DesertPlants';
import type {PlantContact} from './lib/PlantFlex';
import {SimulationClock} from './lib/SimulationClock';
import {PoseInterpolation} from './lib/PoseInterpolation';
import {PlaybackStats} from './lib/PlaybackStats';
import {FrameDriver} from './lib/FrameDriver';
import {SandGrains} from './lib/SandGrains';
import {LOOSE_TOP} from './lib/SandGround';
import {Treads} from './lib/Treads';
import {AdaptiveQuality,qualityLevels} from './lib/AdaptiveQuality';
import {View} from './lib/View';
import {Sound} from './lib/Sound';

const params=new URLSearchParams(location.search);
const $=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T;
if(params.get('ui')==='0') document.body.classList.add('no-ui');

export class DesertTerrarium {
  readonly scene=new THREE.Scene();
  readonly camera=new THREE.PerspectiveCamera(33,1,.004,30);
  readonly renderer:THREE.WebGLRenderer;
  readonly controls:OrbitControls;
  readonly habitat=new Habitat();
  readonly post:Post;
  readonly ready:Promise<void>;
  surface!:Surface; nav!:Nav; lizard!:LizardModel; rig!:LizardRig; brain!:LizardBrain; insects!:Insects; dish!:Dish; grains!:SandGrains; treads!:Treads;
  hours=Number(params.get('hours')??11.5);time=0;readonly view:View;private room?:THREE.WebGLRenderTarget;dayRunning=false;feeding=false;frames=0;
  readonly sound=new Sound(this.camera);
  private lastTime=0;private nextReadout=0;private toastTimer=0;private wasNight=false;private lap=0;
  // Biological and motion timings use real seconds; only the optional lamp
  // schedule accelerates the day. Rendering interpolates completed contact poses.
  private simulationClock = new SimulationClock();
  private poseInterpolation?:PoseInterpolation;
  private playbackStats=params.has('profile')?new PlaybackStats():undefined;
  private animation?:FrameDriver;
  readonly quality=new AdaptiveQuality();
  private fill=new THREE.DirectionalLight(0xe3dccf,1.1);
  private ambient=new THREE.HemisphereLight(0xcbdbe9,0x63503c,.95);
  private skylight=this.ambient.color.clone();
  private rim=new THREE.DirectionalLight(0xc3d7e7,.7);
  private plantContacts: PlantContact[] = [];
  private plantJointA = new THREE.Vector3(); private plantJointB = new THREE.Vector3(); private plantJointC = new THREE.Vector3();
  constructor() {
    const r=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:params.has('capture')});
    r.setPixelRatio(Math.min(devicePixelRatio,params.has('lite')?1:1.75));r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.NoToneMapping;r.autoClear=false;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.setClearColor(0x343633);this.renderer=r;
    $('scene').append(r.domElement);r.domElement.id='scene-canvas';
    this.lightRoom();this.scene.environmentIntensity=.32;
    this.scene.add(this.habitat.group,this.habitat.panes,this.ambient,this.fill);this.fill.position.set(-1,1.6,3);
    this.rim.position.set(1,1,-2);this.scene.add(this.rim);
    this.controls=new OrbitControls(this.camera,r.domElement);this.controls.enableDamping=true;this.controls.dampingFactor=.08;this.controls.minDistance=.14;this.controls.maxDistance=4.5;this.controls.minPolarAngle=.65;this.controls.maxPolarAngle=1.66;this.controls.minAzimuthAngle=-1.3;this.controls.maxAzimuthAngle=1.3;this.controls.zoomSpeed=.75;this.controls.enablePan=true;
    this.view=new View(this.camera,this.controls.target);
    this.post=new Post(r,this.scene,this.camera,params.has('lite')?0:4);this.post.settings.dof=false;this.post.settings.bloomStrength=.10;this.post.settings.exposure=1.05;
    if(params.has('lite')) this.post.settings.ao=false;
    this.resize();new ResizeObserver(()=>this.resize()).observe($('scene'));
    document.addEventListener('visibilitychange',()=>{this.lastTime=0;this.quality.resetWindow();});
    r.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();this.stopAnimation();this.say('The display is paused while graphics recover…');});
    r.domElement.addEventListener('webglcontextrestored',()=>{void this.ready.then(async()=>{
      this.lightRoom();await this.compile(this.scene);this.lastTime=0;this.draw();
      if(!Number(params.get('frames')))this.startAnimation();this.say('Display restored');
    }).catch(e=>{console.error(e);this.fail('The graphics processor could not restore the display. Reload to reopen the terrarium.');});});
    this.ready=this.load();
  }
  private async load() {
    // Everything is fetched together, and the graphics card compiles what is there while the rest arrives and the ground is measured.
    void this.compile(this.scene);
    const [lizard]=await Promise.all([LizardModel.load('./lizard/').then(l=>{void this.compile(l.root);return l;}),this.habitat.ready]);
    void this.compile(this.scene);
    this.dish=new Dish({heightAt:groundHeight},FOOD_DISH.x,FOOD_DISH.z,this.habitat.stonePhoto);this.scene.add(this.dish.group);
    this.surface=new Surface(this.habitat.ground,[...this.habitat.hard,{mesh:this.dish.bowl,kind:SurfaceKind.Rock}],.004);
    for(const root of this.habitat.roots)this.surface.sand.pin(root);
    for(const plant of this.habitat.plants)plant.constrainToHardscape((point,radius)=>this.surface.tailContacts.overlapsSolid(point,radius));
    this.nav=new Nav(this.surface,this.habitat.obstacles);
    this.insects=new Insects(this.surface,this.nav);this.scene.add(this.insects.group);
    this.lizard=lizard;this.lizard.setMorph(params.get('morph')??'normal');this.scene.add(this.lizard.root);
    this.rig=new LizardRig(this.lizard,this.surface);this.brain=new LizardBrain(this.rig,this.nav,this.surface,this.insects);this.brain.dish=this.dish;
    this.grains=new SandGrains(this.surface,LOOSE_TOP);this.scene.add(this.grains.mesh);
    this.treads=new Treads(this.rig,this.surface,this.habitat.sand.settle(this.surface,this.trackBudget,this.habitat.stands));this.setSand();
    this.brain.plants=[...this.habitat.roots];this.brain.onDig=(at,dir,strength,count)=>{this.grains.spray(at,dir,strength,count);this.sound.dig(at,strength,count>9);};
    this.poseInterpolation=new PoseInterpolation([...this.lizard.bones,this.camera],this.lizard.channels(),()=>[...this.insects.moving(),...this.dish.group.children.filter(o=>o.name==='mouthful')]);
    this.brain.onLap=at=>{this.lap=1;this.sound.lap(at);};this.sound.listen(this);
    this.bind();this.applyClimate(0);this.view.begin(this.rig.inputs.x);
    const sim=Number(params.get('sim')??0);for(let t=0;t<sim;t+=1/30)this.simulate(1/30);
    const c=params.get('cam')?.split(',').map(Number),tg=params.get('target')?.split(',').map(Number);
    if(c?.length===3||tg?.length===3)this.view.touched();if(c?.length===3)this.camera.position.set(c[0],c[1],c[2]);if(tg?.length===3)this.controls.target.set(tg[0],tg[1],tg[2]);this.controls.update();
    if(params.get('follow')==='1')this.setFollow(true);
    await this.compile(this.scene);
    this.draw();document.body.classList.add('ready');Object.assign(window,{desertReady:true});
    const count=Number(params.get('frames')??0);
    if(count){for(let i=0;i<count;i++){this.simulate(1/30);this.drawPose(1);}return;}
    this.startAnimation();
  }
  /** Compiles for the target the scene is drawn into: a shader for the screen itself would be another one, never used. */
  private compile(part:THREE.Object3D){
    this.renderer.setRenderTarget(this.post.sceneRT);const done=this.renderer.compileAsync(part,this.camera,this.scene);
    this.renderer.setRenderTarget(null);return done;
  }
  /** Texels of sand that can hold tracks: a phone's screen cannot show a finer print, nor need it store one. */
  private get trackBudget(){return this.modest?9e5:2.4e6;}
  private get modest(){return params.has('lite')||Math.min(screen.width,screen.height)<600;}
  /** A slow or small display gets fewer grain samples, and a quarter of the sand's triangles: too small there to tell. */
  private setSand(){const samples=params.has('lite')?0:qualityLevels[this.quality.level].samples;this.habitat.sand.fine=samples>0;this.habitat.sand.dense=samples>0&&!this.modest;}
  private stopAnimation(){this.animation?.stop();this.lastTime=0;}
  private startAnimation(){this.stopAnimation();this.animation=new FrameDriver(ms=>{
    if(document.hidden){this.lastTime=0;return;}
    const dt=this.lastTime?(ms-this.lastTime)/1000:1/60;
    this.lastTime=ms;const cpuStart=performance.now();// A slow display leaves more time between two pictures; use up to half of it
    // for the animal rather than let it fall behind.
    this.simulate(dt,THREE.MathUtils.clamp(dt*500,8,24));
    const simulationEnd=performance.now();
    this.drawPose(this.simulationClock.alpha);
    const renderEnd=performance.now();
    this.playbackStats?.record(ms,this.time,renderEnd-cpuStart,simulationEnd-cpuStart,renderEnd-simulationEnd,params.has('lite')?'Light':qualityLevels[this.quality.level].name);
    if(!params.has('lite')&&params.get('quality')!=='high'&&this.quality.record(dt,simulationEnd-cpuStart))this.applyQuality();
  });this.animation.start();}
  private applyQuality(){
    const q=qualityLevels[this.quality.level];
    this.renderer.setPixelRatio(Math.min(devicePixelRatio,q.ratio));
    this.post.setSamples(q.samples);this.post.settings.ao=q.ao;this.post.settings.bloom=q.bloom;this.setSand();
    for(const light of [this.habitat.warm,this.habitat.daylight]){
      if(light.shadow.mapSize.x===q.shadow)continue;
      light.shadow.map?.dispose();light.shadow.map=null;light.shadow.mapSize.setScalar(q.shadow);
    }
    this.renderer.shadowMap.needsUpdate=true;this.resize();
  }
  simulate(dt:number,budget=Infinity) {
    // A slow contact solve must not trigger nine more solves before the next
    // picture. Carry the time debt and give rendering a turn after `budget` ms.
    const start=performance.now();
    this.simulationClock.advance(dt, step => this.simulationStep(step),()=>performance.now()-start<budget);
  }
  private simulationStep(dt:number) {
    this.time+=dt;
    if(this.dayRunning)this.hours=(this.hours+dt*.1)%24;
    this.applyClimate(dt);this.insects.dragon=this.rig.snout;this.insects.update(dt);this.brain.cameraPos.copy(this.camera.position);this.brain.update(dt);this.updatePlants(dt);
    this.treads.step(dt);for(const c of this.insects.crickets)this.treads.insect(c);this.habitat.sand.tracks?.relax(dt);if(this.sound.on)this.sound.step(dt);
    // Hollows slump level in time, except where the animal is.
    this.surface.sand.relax(dt,{x:this.rig.inputs.x,z:this.rig.inputs.z,r:.18});this.grains.update(dt);
    this.lap=Math.max(0,this.lap-dt*.45);this.habitat.ripple(this.lap);
    this.view.step(dt,this.rig.spinePoints()[2].clone().lerp(this.rig.snout,.3));this.controls.update();this.view.confine();this.camera.updateMatrixWorld();foliageUniforms.uKeyDirView.value.copy(this.habitat.warm.position).sub(this.habitat.warm.target.position).normalize().transformDirection(this.camera.matrixWorldInverse);
    foliageUniforms.uKeyColor.value.copy(this.habitat.warm.color);this.lizard.root.updateMatrixWorld(true);
    if(this.time>this.nextReadout){this.nextReadout=this.time+.5;this.updateUI();}
    this.poseInterpolation?.capture(this.rig.gaitPresentation());
  }
  updatePlants(dt: number) {
    let index = 0;
    const capsule = (a: THREE.Vector3, b: THREE.Vector3, radius: number, verticalRadius = radius) => {
      const c = this.plantContacts[index] ??= {a: new THREE.Vector3(), b: new THREE.Vector3(), radius};
      c.a.copy(a); c.b.copy(b); c.radius = radius; c.verticalRadius = verticalRadius; index++;
    };
    const spine = this.rig.spinePoints();
    capsule(this.rig.snout, spine[0], .015, .011);
    for (let i = 0; i < spine.length - 1; i++) capsule(spine[i], spine[i + 1], [.019, .022, .030, .036, .031][i], [.011, .013, .016, .018, .018][i]);
    for (let i = 0; i < 10; i++) capsule(i === 0 ? spine[5] : this.rig.tailPoint(i - 1), this.rig.tailPoint(i), .016 * (1 - i / 11));
    for (const limb of this.lizard.data.limbs) {
      this.plantJointA.setFromMatrixPosition(this.lizard.bones[limb.bones.upper].matrix);
      this.plantJointB.setFromMatrixPosition(this.lizard.bones[limb.bones.lower].matrix);
      this.plantJointC.setFromMatrixPosition(this.lizard.bones[limb.bones.hand].matrix);
      capsule(this.plantJointA, this.plantJointB, .010);
      capsule(this.plantJointB, this.plantJointC, .007);
      capsule(this.plantJointC, this.plantJointC, .011, .003);
    }
    this.habitat.bendPlants(dt, this.plantContacts);
  }
  private applyClimate(dt:number) {
    const daylight=THREE.MathUtils.smoothstep(Math.sin((this.hours-6)/12*Math.PI),0,.18),night=daylight<.1;
    this.habitat.warm.intensity=LAMP.warm*daylight;this.habitat.daylight.intensity=LAMP.cool*daylight;
    plantLightStrength.value=daylight;
    for(const b of this.habitat.bulbs)b.emissiveIntensity=daylight*2.3;
    // With the lamps off the room is dark but for a little cool moonlight: enough to find the sleeper by.
    this.ambient.intensity=.60-.02*daylight;this.ambient.color.setHex(0x86a8dc).lerp(this.skylight,daylight);this.fill.intensity=.05+.57*daylight;this.rim.intensity=.55+.15*daylight;this.scene.environmentIntensity=.12+.20*daylight;
    this.brain.night=night;this.brain.heat=daylight;this.brain.storm=0;this.brain.raining=false;this.brain.leavesWet=0;
    const I=this.rig.inputs,shade=this.surface.roofed(I.x,I.z);
    const lamp=(1-THREE.MathUtils.smoothstep(Math.hypot(I.x-BASK.x,I.z-BASK.z),.05,.29))*daylight*(shade?.04:1);
    this.brain.lampOnIt=lamp;this.brain.envTemp=THREE.MathUtils.clamp(.19+.2*daylight+.43*lamp-(shade?.04:0),0,1);
    this.lizard.skin.uWet.value=0;
    if(night&&!this.wasNight){this.brain.restInHide();}
    // Greens are put out fresh every morning.
    if(!night&&this.wasNight)this.dish.refill();
    this.wasNight=night;void dt;
  }
  private drawPose(alpha:number) {
    this.grains.present(alpha);
    this.poseInterpolation!.render(alpha,()=>this.draw(),()=>{
      this.lizard.syncAttachments();this.lizard.root.updateMatrixWorld(true);this.camera.updateMatrixWorld();
    });
  }
  private draw(){this.habitat.sand.update(this.surface);this.habitat.sand.tracks?.upload(this.renderer);this.post.render(this.time);this.frames++;}
  private resize() {
    // A page opened in the background has no size yet; the observer calls again when it gets one.
    const w=innerWidth,h=innerHeight;if(!this.view.fit(w,h))return;
    this.renderer.setSize(w,h);this.post.setSize(w,h,this.renderer.getPixelRatio());
    this.controls.maxDistance=this.view.farthest;this.controls.update();
  }
  private updateUI(){const day=this.brain.heat,warm=22+19*day,cool=21+3*day,rh=34+(1-day)*3;this.habitat.drawReadout(warm,cool,rh);$('warm').textContent=`${warm.toFixed(0)}°C`;$('cool').textContent=`${cool.toFixed(0)}°C`;$('rh').textContent=`${rh.toFixed(0)}%`;$('behavior').textContent=this.brain.status;const h=Math.floor(this.hours),m=Math.floor((this.hours-h)*60);$('time').textContent=`${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`;($('hours') as HTMLInputElement).value=String(this.hours);}
  private get closer(){return matchMedia('(pointer:coarse)').matches?'pinch':'scroll';}
  setFollow(on:boolean){this.view.follow(on);$('follow').setAttribute('aria-pressed',String(on));if(on)this.say(`Following the dragon · drag to look around · ${this.closer} for a closer view`);}
  /** The room's soft light is drawn by the graphics card, so it is drawn again after the card has lost it. */
  private lightRoom(){this.room?.dispose();const pmrem=new THREE.PMREMGenerator(this.renderer);this.room=pmrem.fromScene(new RoomEnvironment(),.02);this.scene.environment=this.room.texture;pmrem.dispose();}
  feed(at?:THREE.Vector3|null){const c=this.insects.release();const s=this.rig.snout;
    // Beside its head; while it lies in the hide, out on the sand where both can be seen.
    const target=at??(this.surface.roofed(s.x,s.z)?new THREE.Vector3(HIDE.x-.115,s.y,HIDE.z+.30):new THREE.Vector3(s.x+.09,s.y,s.z+.065));const p=this.nav.nearestWalkable(target.x,target.z,this.nav.mainRegion);if(p){c.pos.x=p[0];c.pos.z=p[1];}this.say('A cricket drops in. Watch the dragon notice, stalk and strike.');return c;}
  private bind(){
    $('follow').onclick=()=>this.setFollow(this.view.mode!=='follow');
    $('reset').onclick=()=>{this.setFollow(false);this.view.reset();};
    $('full').onclick=()=>{if(document.fullscreenElement)void document.exitFullscreen();else void document.documentElement.requestFullscreen?.();};
    const hide=()=>{const on=document.body.classList.toggle('no-ui');$('show').hidden=!on;};$('hide').onclick=hide;$('show').onclick=hide;
    $('sound').onclick=()=>{if(!this.sound.toggle())this.say('This browser cannot play sound here.');$('sound').setAttribute('aria-pressed',String(this.sound.on));};
    const explore=`Drag to orbit · ${this.closer} to explore`;$('hint').textContent=explore;
    const tool=(feeding:boolean)=>{this.feeding=feeding;$('feed').setAttribute('aria-pressed',String(feeding));$('observe').setAttribute('aria-pressed',String(!feeding));$('hint').textContent=feeding?'Tap inside to drop a cricket':explore;};
    $('feed').onclick=()=>{tool(true);this.feed();};$('observe').onclick=()=>tool(false);
    $('greens').onclick=()=>{this.dish.refill();this.say(`Fresh greens in the stone dish. ${{coming:'The dragon has noticed and comes to eat.',busy:'The dragon comes to eat when it has finished.',cold:'The dragon warms up first, then comes to eat.',asleep:'The dragon is asleep and will find them when it wakes.'}[this.brain.serveGreens()]}`);};
    const morph=()=>{const order=['normal','red','citrus','hypo'],n=order[(order.indexOf(this.lizard.morph)+1)%order.length];this.lizard.setMorph(n);$('morph').textContent=`Colour · ${n[0].toUpperCase()+n.slice(1)}`;};$('morph').onclick=morph;
    $('hours').oninput=()=>{this.hours=Number(($('hours') as HTMLInputElement).value);this.applyClimate(0);this.updateUI();};
    $('play').onclick=()=>{this.dayRunning=!this.dayRunning;$('play').textContent=this.dayRunning?'Ⅱ':'▶';$('play').setAttribute('aria-pressed',String(this.dayRunning));};
    addEventListener('keydown',e=>{if(e.target instanceof HTMLInputElement)return;const k=e.key.toLowerCase();if(k==='f')$('follow').click();if(k==='m')morph();if(k==='h')hide();if(k==='r')$('reset').click();if(k==='s'&&!e.repeat&&!e.ctrlKey&&!e.metaKey)$('sound').click();if(k==='1')tool(false);if(k==='2'){$('feed').click();}});
    let down={x:0,y:0},ray=new THREE.Raycaster();
    const cast=(e:PointerEvent)=>{const b=this.renderer.domElement.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1),this.camera);};
    const canvas=this.renderer.domElement;
    canvas.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY};},{capture:true});
    // A tap leaves the view alone; a drag, a pinch or the wheel takes it over.
    const held=new Set<number>();let several=false;
    canvas.addEventListener('wheel',()=>this.view.touched(),{passive:true});
    canvas.addEventListener('pointerdown',e=>{held.add(e.pointerId);several=held.size>1;if(several)this.view.touched();});
    for(const end of ['pointerup','pointercancel'] as const)addEventListener(end,e=>held.delete(e.pointerId));
    canvas.addEventListener('pointermove',e=>{if(held.has(e.pointerId)&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>5)this.view.touched();cast(e);const hit=ray.intersectObject(this.habitat.ground,false)[0];this.brain.pointer=hit?.point??null;});
    canvas.addEventListener('pointerleave',()=>this.brain.pointer=null);
    canvas.addEventListener('pointerup',e=>{if(e.button!==0||several||Math.hypot(e.clientX-down.x,e.clientY-down.y)>5)return;cast(e);if(this.feeding){const hit=ray.intersectObjects([this.habitat.ground,...this.habitat.hard.filter(h=>h.mesh.parent).map(h=>h.mesh)],false)[0];if(hit)this.feed(hit.point);return;}if([this.rig.snout,...this.rig.spinePoints()].some(p=>ray.ray.distanceToPoint(p)<.025)){this.brain.pet();this.say('The dragon closes its eyes.');}});
  }
  say(text:string){$('toast').textContent=text;$('toast').classList.add('on');clearTimeout(this.toastTimer);this.toastTimer=window.setTimeout(()=>$('toast').classList.remove('on'),5200);}
  fail(text:string){$('fatal').hidden=false;$('fatal').textContent=text;$('veil').remove();}
}

try {
  if(!document.createElement('canvas').getContext('webgl2'))throw new Error('This terrarium needs WebGL 2. Open it in a current browser.');
  const app=new DesertTerrarium();if(import.meta.env.DEV)Object.assign(window,{desert:app,THREE});
  app.ready.catch(e=>{console.error(e);app.fail('The terrarium could not finish loading. Reload to try again.');});
}catch(e){console.error(e);$('fatal').hidden=false;$('fatal').textContent=String(e);$('veil').remove();}
