import './style.css';
import './lib/journal.css';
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
import {Tools, type Feature, type Touch} from './lib/Tools';
import {Trust} from './lib/Trust';
import {Notice} from './lib/Notice';
import {Treats} from './lib/Treats';
import {Mirror} from './lib/Mirror';
import {HandVisit} from './lib/HandVisit';
import {castAt} from './lib/ShadowMap';
import {Phone} from './lib/Phone';
import {waterFeatures} from './lib/Water';
import {Stage} from './lib/Stage';
import {Watching} from './lib/Watching';
import {Journal} from './lib/Journal';
import {Photo} from './lib/Photo';
import {Clip} from './lib/Clip';
import {Ahead,Shaders} from './lib/Ahead';
import {Moments} from './lib/Moments';
import {Arrange} from './lib/Arrange';
import {Opening} from './lib/Opening';
import {Replay} from './lib/Replay';
import {Shed} from './lib/Shed';
import {Meanwhile} from './lib/Meanwhile';
import {Weather,skyUniforms} from './lib/Weather';
import {Night} from './lib/Night';
import {Storm} from './lib/Storm';

const params=new URLSearchParams(location.search);
const $=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T;
/** What the brain calls some of its moves, in a visitor's words. (Its own names stay: the seeded runs compare them.) */
const PLAIN:Record<string,string>={'Settling a foot':'Finding its footing','Finding a firmer foothold':'Finding its footing','Finishing a supported climb':'Climbing',Fixating:'Taking aim'};
if(params.get('ui')==='0') document.body.classList.add('no-ui');

export class DesertTerrarium {
  readonly scene=new THREE.Scene();
  readonly camera=new THREE.PerspectiveCamera(33,1,.004,30);
  readonly renderer:THREE.WebGLRenderer;
  readonly controls:OrbitControls;
  readonly habitat=new Habitat(this.modest?1024:undefined);
  readonly post:Post;
  readonly ready:Promise<void>;
  surface!:Surface; nav!:Nav; lizard!:LizardModel; rig!:LizardRig; brain!:LizardBrain; insects!:Insects; dish!:Dish; grains!:SandGrains; treads!:Treads;
  hours=Number(params.get('hours')??11.5);time=0;readonly view:View;private room?:THREE.WebGLRenderTarget;dayRunning=false;frames=0;
  readonly sound=new Sound(this.camera);
  readonly tools=new Tools();
  readonly weather=new Weather();
  night!:Night;
  /** `?trust=0..1` sets it for this visit only. */
  readonly trust=Object.assign(new Trust(),params.has('trust')&&{level:THREE.MathUtils.clamp(Number(params.get('trust'))||0,0,1)});
  /** What the dragon has just been seen to do (see Moments.ts). */
  readonly moments=new Moments();
  /** Everything a visitor can add to the case or do in it; each looks after itself (see Tools.ts). */
  readonly features:Feature[]=[];
  notice!:Notice;
  /** What will be wanted sooner or later, made while there is time for it. */
  readonly ahead=new Ahead();
  private shaders:Shaders;
  treats!:Treats;
  watching!:Watching;
  private opening!:Opening;
  replay!:Replay;
  shed!:Shed;
  private storm?:Storm;
  /** Room for one big thing at a time (a bath, two hands, a mirror), and a place in the queue. */
  readonly stage=new Stage(this);
  private photo!:Photo;
  journal!:Journal;
  /** How far above its place in the simulation the dragon is shown (see HandVisit). */
  readonly raised=new THREE.Vector3();
  /** What the simulation's time runs at: below 1 is slow motion. */
  pace=1;
  /** While this is set the dragon's time stands still, and only this goes on, once a step (see Arrange). */
  standstill:((dt:number)=>void)|null=null;
  /** Humidity (%) on top of the room's own, from water in the air. */
  damp=0;
  private lastTime=0;private nextReadout=0;private toastTimer=0;private wasNight=false;
  // Biological and motion timings use real seconds; only the optional lamp
  // schedule accelerates the day. Rendering interpolates completed contact poses.
  readonly simulationClock = new SimulationClock();
  private poseInterpolation?:PoseInterpolation;
  /** What is shown between two steps, or of a step long past (see Replay). */
  get poses(){return this.poseInterpolation!;}
  private orbit!:()=>void;
  private playbackStats=params.has('profile')?new PlaybackStats():undefined;
  private animation?:FrameDriver;
  readonly quality=new AdaptiveQuality();
  fill=new THREE.DirectionalLight(0xe3dccf,1.1);
  ambient=new THREE.HemisphereLight(0xcbdbe9,0x63503c,.95);
  private skylight=this.ambient.color.clone();
  rim=new THREE.DirectionalLight(0xc3d7e7,.7);
  private plantContacts: PlantContact[] = [];
  private plantJointA = new THREE.Vector3(); private plantJointB = new THREE.Vector3(); private plantJointC = new THREE.Vector3();
  constructor() {
    const r=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:params.has('capture')});
    r.setPixelRatio(Math.min(devicePixelRatio,params.has('lite')?1:1.75));r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.NoToneMapping;r.autoClear=false;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.setClearColor(0x343633);this.renderer=r;this.shaders=new Shaders(r);
    $('scene').append(r.domElement);r.domElement.id='scene-canvas';
    this.lightRoom();this.scene.environmentIntensity=.32;
    this.scene.add(this.habitat.group,this.habitat.panes,this.ambient,this.fill);this.fill.position.set(-1,1.6,3);
    this.rim.position.set(1,1,-2);this.scene.add(this.rim);
    this.controls=new OrbitControls(this.camera,r.domElement);this.controls.enableDamping=true;this.controls.dampingFactor=.08;this.controls.minDistance=.14;this.controls.maxDistance=4.5;this.controls.minPolarAngle=.65;this.controls.maxPolarAngle=1.66;this.controls.minAzimuthAngle=-1.3;this.controls.maxAzimuthAngle=1.3;this.controls.zoomSpeed=.75;this.controls.enablePan=true;
    this.view=new View(this.camera,this.controls.target);this.view.onCut=()=>this.poseInterpolation?.jump(this.camera);
    // While another picture is shown, the controls go on working for the visitor's own place only (see View.move).
    const orbit=this.controls.update.bind(this.controls);this.controls.update=dt=>!this.view.away&&orbit(dt);this.orbit=()=>{orbit();};
    this.post=new Post(r,this.scene,this.camera,params.has('lite')?0:4);this.post.settings.dof=false;this.post.settings.bloomStrength=.10;this.post.settings.exposure=1.05;
    if(params.has('lite')) this.post.settings.ao=false;
    this.resize();new ResizeObserver(()=>this.resize()).observe($('scene'));
    document.addEventListener('visibilitychange',()=>{this.lastTime=0;this.quality.resetWindow();});
    r.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();this.stopAnimation();this.ahead.stop();this.say('The display is paused while graphics recover…');});
    r.domElement.addEventListener('webglcontextrestored',()=>{void this.ready.then(async()=>{
      this.shaders.gently=false;this.lightRoom();await Promise.all([this.compile(this.scene),this.post.begin(),this.post.settings.dof&&this.post.prepare()]);this.lastTime=0;this.draw();
      if(!Number(params.get('frames'))){this.startAnimation();this.shaders.gently=true;this.ahead.begin(1000);}this.say('Display restored');
    }).catch(e=>{console.error(e);this.fail('The graphics processor could not restore the display. Reload to reopen the terrarium.');});});
    this.ready=this.load();
  }
  private async load() {
    // Everything is fetched together, and the graphics card compiles what is there while the rest arrives and the ground is measured.
    this.castShadows(qualityLevels[0].shadow);
    void this.compile(this.scene);const finish=this.post.begin();
    const [lizard]=await Promise.all([LizardModel.load('./lizard/').then(l=>{void this.compile(l.root);return l;}),this.habitat.ready]);
    void this.compile(this.scene);
    this.dish=new Dish({heightAt:groundHeight},FOOD_DISH.x,FOOD_DISH.z,this.habitat.stonePhoto);this.dish.asOne();this.scene.add(this.dish.group);
    this.surface=new Surface(this.habitat.ground,[...this.habitat.hard,{mesh:this.dish.bowl,kind:SurfaceKind.Rock}],.004);
    for(const root of this.habitat.roots)this.surface.sand.pin(root);
    for(const plant of this.habitat.plants)plant.constrainToHardscape((point,radius)=>this.surface.tailContacts.overlapsSolid(point,radius),point=>this.surface.tailContacts.roomAt(point));
    this.nav=new Nav(this.surface,this.habitat.obstacles);
    this.insects=new Insects(this.surface,this.nav);this.insects.onNew=c=>this.reveal(c.group);this.scene.add(this.insects.group);
    this.lizard=lizard;this.lizard.setMorph(params.get('morph')??'normal');this.scene.add(this.lizard.root);
    this.rig=new LizardRig(this.lizard,this.surface);this.lizard.partLips();this.brain=new LizardBrain(this.rig,this.nav,this.surface,this.insects);this.brain.dish=this.dish;
    this.grains=new SandGrains(this.surface,LOOSE_TOP);this.scene.add(this.grains.mesh);
    this.treads=new Treads(this.rig,this.surface,this.habitat.sand.settle(this.surface,this.trackBudget,this.habitat.stands));this.setSand();
    this.brain.plants=[...this.habitat.roots];this.brain.onDig=(at,dir,strength,count)=>{this.grains.spray(at,dir,strength,count);this.sound.dig(at,strength,count>9);};this.brain.habits.shuffle(Date.now());this.brain.habits.onSneeze=(at,_dir,force)=>this.sound.sneeze(at,force);this.brain.habits.onBlow=(at,dir,force)=>this.grains.spray(at,dir,.35+.55*force,Math.round(2.5*force),.12,.006);
    this.poseInterpolation=new PoseInterpolation([...this.lizard.bones,this.camera],this.lizard.channels(),()=>[...this.insects.moving(),...this.dish.group.children.filter(o=>o.name==='mouthful'),...this.features.flatMap(f=>[...f.moving?.()??[]])]);
    this.brain.onLap=at=>this.sound.lap(at);this.sound.listen(this);
    this.addFeatures();this.bind();this.applyClimate(0);this.view.begin(this.rig.inputs.x);
    const sim=Number(params.get('sim')??0);for(let t=0;t<sim;t+=1/30)this.simulate(1/30);
    const c=params.get('cam')?.split(',').map(Number),tg=params.get('target')?.split(',').map(Number);
    if(c?.length===3||tg?.length===3)this.view.touched();if(c?.length===3)this.camera.position.set(c[0],c[1],c[2]);if(tg?.length===3)this.controls.target.set(tg[0],tg[1],tg[2]);this.controls.update();
    if(params.get('follow')==='1')this.setFollow(true);
    this.opening.begin();
    await Promise.all([this.compile(this.scene),finish]);
    // (With its tongue, of which nothing shows yet: drawn for the first time in the middle of a yawn, it held the picture up for a fifth of a second.)
    this.lizard.tongue.visible=true;this.draw();document.body.classList.add('ready');Object.assign(window,{desertReady:true});
    const count=Number(params.get('frames')??0);
    if(count){for(let i=0;i<count;i++){this.simulate(1/30);this.drawPose(1);}return;}
    this.startAnimation();
    this.ahead.add(()=>this.rehearse(this.insects.sample()),()=>{$('toast').animate({opacity:[.01,.01]},200);},()=>this.lizard.withBeard(()=>this.compile(this.lizard.mesh)),()=>this.notice.prepare(),...this.watching.pieces,...this.treats.pieces);
    this.shaders.gently=true;this.ahead.begin(1500);
  }
  /** One line for each, so that every feature lives in a file of its own. */
  private addFeatures(){
    this.features.push(this.journal=new Journal(this));
    this.features.push(this.stage);
    this.features.push(this.notice=new Notice(this));
    this.features.push(this.treats=new Treats(this));
    this.features.push(new Mirror(this));
    this.features.push(new HandVisit(this));
    new Phone(this);
    this.features.push(...waterFeatures(this));
    this.features.push(this.shed=new Shed(this));
    this.features.push(this.watching=new Watching(this));this.photo=new Photo(this);
    this.features.push(new Arrange(this));
    this.features.push(this.opening=new Opening(this));
    this.features.push(this.replay=new Replay(this));
    this.features.push(new Clip(this,this.photo));
    this.features.push(new Meanwhile(this));
    this.features.push(this.night=new Night(this));
    this.features.push(this.storm=new Storm(this));
  }
  /** Compiles for the target the scene is drawn into: a shader for the screen itself would be another one, never used. `scene`: the one it is drawn in, whose lights are part of the shader. */
  compile(part:THREE.Object3D,scene:THREE.Scene=this.scene){return this.shaders.make(part,this.camera,scene,this.post.sceneRT);}
  /** Draws something once, too small to be seen: the graphics driver does its last share of a shader only then. */
  async rehearse(part:THREE.Object3D){
    await this.compile(part);const culled:THREE.Object3D[]=[],size=part.scale.clone();part.traverse(o=>{if(o.frustumCulled){culled.push(o);o.frustumCulled=false;}});part.scale.setScalar(1e-5);this.habitat.group.add(part);
    for(let n=this.frames,k=0;this.frames===n&&k<60;k++)await new Promise(r=>setTimeout(r,30));
    part.removeFromParent();part.scale.copy(size);for(const o of culled)o.frustumCulled=true;part.traverse(o=>{if(o instanceof THREE.SkinnedMesh)o.skeleton.dispose();});
  }
  /** Something new comes into sight as soon as it can be drawn without holding up the picture: mostly at once, as its shaders have been made ahead. */
  reveal(part:THREE.Object3D){part.visible=false;const show=()=>{part.visible=true;};void this.compile(part).then(show,show);}
  /** Texels of sand that can hold tracks: a phone's screen cannot show a finer print, nor need it store one. */
  private get trackBudget(){return this.modest?9e5:2.4e6;}
  get modest(){return params.has('lite')||Math.min(screen.width,screen.height)<600;}
  /** A slow or small display gets fewer grain samples, and a quarter of the sand's triangles: too small there to tell. */
  setSand(){const samples=params.has('lite')?0:qualityLevels[this.quality.level].samples;this.habitat.sand.fine=samples>0;this.habitat.sand.dense=samples>0&&!this.modest;}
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
    if(!params.has('lite')&&params.get('quality')!=='high'&&this.quality.record(dt,simulationEnd-cpuStart)){this.applyQuality();this.drawPose(this.simulationClock.alpha);/* (another size empties the picture) */}
  });this.animation.start();}
  /** (A phone's screen cannot show more than 1536 points of a lamp's shadow, nor has it memory to spare.) */
  private castShadows(size:number){for(const light of [this.habitat.warm,this.habitat.daylight])castAt(light,this.modest?Math.min(size,1536):size);}
  private applyQuality(){
    const q=qualityLevels[this.quality.level];
    this.renderer.setPixelRatio(Math.min(devicePixelRatio,q.ratio));
    this.post.setSamples(q.samples);this.post.settings.ao=q.ao;this.post.settings.bloom=q.bloom;this.setSand();
    this.castShadows(q.shadow);
    this.renderer.shadowMap.needsUpdate=true;this.resize();
  }
  simulate(dt:number,budget=Infinity) {
    // A slow contact solve must not trigger nine more solves before the next
    // picture. Carry the time debt and give rendering a turn after `budget` ms.
    const start=performance.now();
    this.simulationClock.advance(dt*this.pace, step => this.simulationStep(step),()=>performance.now()-start<budget);
  }
  private simulationStep(dt:number) {
    if(this.standstill){this.standstill(dt);this.look(dt);this.poseInterpolation?.capture(this.rig.gaitPresentation());return;}
    this.time+=dt;
    if(this.dayRunning)this.hours=(this.hours+dt*.1)%24;
    this.applyClimate(dt);this.insects.dragon=this.rig.snout;this.insects.update(dt);this.brain.cameraPos.copy(this.view.visitor);this.brain.trust=this.trust.level;for(const f of this.features)f.before?.(dt);this.brain.update(dt);this.updatePlants(dt);
    for(const f of this.features)f.after?.(dt);
    this.treads.step(dt);for(const c of this.insects.crickets)this.treads.insect(c);this.habitat.sand.tracks?.relax(dt);if(this.sound.on)this.sound.step(dt);
    // Hollows slump level in time, except where the animal is.
    this.surface.sand.relax(dt,{x:this.rig.inputs.x,z:this.rig.inputs.z,r:.18});this.grains.update(dt);
    this.look(dt);this.lizard.root.updateMatrixWorld(true);
    if(this.time>this.nextReadout){this.nextReadout=this.time+.5;this.updateUI();}
    this.poseInterpolation?.capture(this.rig.gaitPresentation());this.replay?.record();
  }
  /** The camera, and what of the light depends on where it is. */
  private look(dt:number){
    this.view.move(dt/this.pace,this.rig.spinePoints()[2].clone().lerp(this.rig.snout,.3).add(this.raised),this.orbit);this.camera.updateMatrixWorld();foliageUniforms.uKeyDirView.value.copy(this.habitat.warm.position).sub(this.habitat.warm.target.position).normalize().transformDirection(this.camera.matrixWorldInverse);
    foliageUniforms.uKeyColor.value.copy(this.habitat.warm.color);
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
    this.brain.night=night;this.brain.heat=daylight;this.brain.storm=this.weather.cloud;this.brain.raining=this.weather.rain>.2;
    skyUniforms.uNight.value=1-daylight;skyUniforms.uCloud.value=this.weather.cloud;skyUniforms.uRain.value=this.weather.rain;skyUniforms.uFlash.value=this.weather.flash;skyUniforms.uStrike.value.copy(this.weather.strike);skyUniforms.uSkyTime.value=this.time;
    this.night.light(daylight,this);
    this.brain.leavesWet=0;
    const I=this.rig.inputs,shade=this.surface.roofed(I.x,I.z);
    const lamp=(1-THREE.MathUtils.smoothstep(Math.hypot(I.x-BASK.x,I.z-BASK.z),.05,.29))*daylight*(shade?.04:1);
    this.brain.lampOnIt=lamp;this.brain.envTemp=THREE.MathUtils.clamp(.19+.2*daylight+.43*lamp-(shade?.04:0),0,1);
    this.lizard.skin.uWet.value=0;
    if(night&&!this.wasNight){this.brain.restInHide();}
    // Greens are put out fresh every morning.
    if(!night&&this.wasNight){this.dish.refill();this.brain.turnBack();}
    this.wasNight=night;void dt;
    this.storm?.climate(daylight);
  }
  drawPose(alpha:number) {
    this.grains.present(alpha);
    this.poseInterpolation!.render(alpha,()=>this.draw(),shown=>{
      if(shown)this.lizard.partForTongue();this.lizard.syncAttachments();this.lizard.root.updateMatrixWorld(true);this.camera.updateMatrixWorld();
    });
  }
  /** `aside`: a picture that one of the features draws for itself, just before the one for the screen. */
  private draw(aside=false){for(const f of this.features)f.draw?.();this.habitat.sand.update(this.surface);this.habitat.sand.tracks?.upload(this.renderer);const over=this.features.filter(f=>f.overlay);this.post.render(this.time,over.length?(behind,far)=>{for(const f of over)f.overlay!(behind,far);}:undefined);for(const f of this.features)f.drawn?.(aside);this.frames++;}
  private resize() {
    // A page opened in the background has no size yet; the observer calls again when it gets one.
    const w=innerWidth,h=innerHeight;if(!this.view.fit(w,h))return;
    this.renderer.setSize(w,h);this.post.setSize(w,h,this.renderer.getPixelRatio());
    this.controls.maxDistance=this.view.farthest;this.controls.update();
  }
  private updateUI(){const day=this.brain.heat,warm=22+19*day,cool=21+3*day,rh=34+(1-day)*3+this.damp;this.habitat.drawReadout(warm,cool,rh);$('warm').textContent=`${warm.toFixed(0)}°C`;$('cool').textContent=`${cool.toFixed(0)}°C`;$('rh').textContent=`${rh.toFixed(0)}%`;const {status}=this.brain;$('behavior').textContent=PLAIN[status]??status;this.showTrust();this.showHint();const h=Math.floor(this.hours),m=Math.floor((this.hours-h)*60);$('time').textContent=`${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`;($('hours') as HTMLInputElement).value=String(this.hours);}
  private showTrust(){
    const {level,stage}=this.trust,all=Math.round(level*100),word=$('trust'),bar=$('trust-bar');if(word.textContent===stage&&bar.dataset.at===String(all))return;
    word.textContent=stage;bar.dataset.at=String(all);bar.style.setProperty('--at',`${all}%`);$('trusting').setAttribute('aria-label',`Trust: ${stage}, ${all} of 100`);
  }
  /** What the pointer does just now, in a line: with the thing in hand, in another's eyes, or by itself. */
  private showHint(){
    const own=()=>`Drag to look around · ${this.closer} to zoom${this.brain.night?'':this.trust.strokes?' · tap the dragon to stroke it':this.night.hint||' · food wins its trust'}`;
    const text=this.tools.active?.hint??(this.watching.hint||own()),hint=$('hint');if(hint.textContent!==text)hint.textContent=text;
  }
  private get closer(){return matchMedia('(pointer:coarse)').matches?'pinch':'scroll';}
  setFollow(on:boolean){this.view.follow(on);this.tools.refresh();if(on)this.say(`Following the dragon · drag to look around · ${this.closer} for a closer view`);}
  /** The room's soft light is drawn by the graphics card, so it is drawn again after the card has lost it. */
  private lightRoom(){this.room?.dispose();const pmrem=new THREE.PMREMGenerator(this.renderer);this.room=pmrem.fromScene(new RoomEnvironment(),.02);this.scene.environment=this.room.texture;pmrem.dispose();}
  /** Where something is dropped in: at a point, or beside its head; while it lies in the hide, out on the sand where both can be seen. */
  besideHead(at?:THREE.Vector3|null,off=.09){const s=this.rig.snout;
    const target=at??(this.surface.roofed(s.x,s.z)?new THREE.Vector3(HIDE.x-.115,s.y,HIDE.z+.30):new THREE.Vector3(s.x+off,s.y,s.z+.065));return this.nav.nearestWalkable(target.x,target.z,this.nav.mainRegion);}
  feed(at?:THREE.Vector3|null){const c=this.insects.release(),p=this.besideHead(at);if(p){c.pos.x=p[0];c.pos.z=p[1];}this.treats.announce('cricket');return c;}
  private bind(){
    $('full').hidden=!document.documentElement.requestFullscreen;$('full').onclick=()=>{if(document.fullscreenElement)void document.exitFullscreen();else void document.documentElement.requestFullscreen().catch(()=>{});};
    // Hidden controls are out of the keyboard's way too: whoever was on one goes on to the button that brings them back.
    const hide=()=>{const at=document.activeElement,on=document.body.classList.toggle('no-ui');this.tools.close();$('show').hidden=!on;if(on?at?.closest('.hud'):at===$('show'))$(on?'show':'hide').focus();};$('hide').onclick=hide;$('show').onclick=hide;
    $('sound').onclick=()=>{if(!this.sound.toggle())this.say('This browser cannot play sound here.');$('sound').setAttribute('aria-pressed',String(this.sound.on));};
    const {tools}=this;$('trusting').onclick=()=>this.say(this.notice.standing());
    tools.changed=()=>{this.showHint();$('observe').setAttribute('aria-pressed',String(!tools.active));};
    $('observe').onclick=()=>tools.pick(null);
    tools.add({id:'cricket',group:'feed',label:'Cricket',key:'2',hint:'Tap inside to drop a cricket',
      act:()=>{if(this.treats.room('cricket'))this.feed();},tap:t=>{if(t.point&&this.treats.room('cricket'))this.feed(t.point);return true;}},
    ...this.treats.food,
    {id:'greens',group:'feed',label:'Fresh greens',key:'6',act:()=>{this.dish.refill();this.say(`Fresh greens in the stone dish. ${{coming:'The dragon has noticed and comes to eat.',busy:'The dragon comes to eat when it has finished.',cold:'The dragon warms up first, then comes to eat.',asleep:'The dragon is asleep and will find them when it wakes.'}[this.brain.serveGreens()]}`);}},
    {id:'follow',group:'view',label:'Follow dragon',key:'F',act:()=>this.setFollow(!!this.view.guest||this.view.mode!=='follow'),on:()=>!this.view.guest&&this.view.mode==='follow'},
    {id:'reset',group:'view',label:'Reset view',key:'R',act:()=>{this.setFollow(false);this.view.reset();}});
    const morph=()=>{const order=['normal','red','citrus','hypo'],n=order[(order.indexOf(this.lizard.morph)+1)%order.length];this.lizard.setMorph(n);$('morph').textContent=`Colour · ${n[0].toUpperCase()+n.slice(1)}`;};$('morph').onclick=morph;
    $('hours').oninput=()=>{this.hours=Number(($('hours') as HTMLInputElement).value);this.applyClimate(0);this.updateUI();};
    $('play').onclick=()=>{this.dayRunning=!this.dayRunning;$('play').textContent=this.dayRunning?'Ⅱ':'▶';$('play').setAttribute('aria-pressed',String(this.dayRunning));};
    // Escape takes one step back at a time, whichever comes first.
    addEventListener('keydown',e=>{if(e.key!=='Escape')return;e.stopImmediatePropagation();if(!e.repeat&&!this.photo.close()&&!tools.close(true)&&!this.journal.back()&&!this.replay.stop()&&!this.watching.stop())tools.pick(null);},{capture:true});
    // (The slider keeps the arrows; letters and digits mean the same everywhere.)
    addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();if(k.length===1&&k!==' ')tools.close();if(k==='m')morph();if(k==='h')hide();if(k==='s'&&!e.repeat)$('sound').click();if(k==='1')tools.pick(null);if(!e.repeat)tools.key(k);});
    let down={x:0,y:0},ray=new THREE.Raycaster();
    const cast=(e:PointerEvent)=>{const b=this.renderer.domElement.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1),this.camera);};
    const canvas=this.renderer.domElement;
    canvas.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY};},{capture:true});
    // Where a pointer is: the ray through it, and the ground, stone or wood it meets.
    const touch=(e:PointerEvent):Touch=>{cast(e);const app=this;return {event:e,ray,get point(){return ray.intersectObjects([app.habitat.ground,...app.habitat.hard.filter(h=>h.mesh.parent).map(h=>h.mesh)],false)[0]?.point??null;}};};
    // A tap leaves the view alone; a drag, a pinch or the wheel takes it over.
    const {held}=this;let several=false,busy=-1,last!:PointerEvent;
    // A tool that is worked by dragging (a spray) holds on to its pointer; the view stays where it is.
    const letGo=()=>{if(busy>=0){busy=-1;this.controls.enabled=this.watching.mode!=='eye';}};
    canvas.addEventListener('wheel',()=>this.view.touched(),{passive:true});
    // (Beside the open journal a press is for the journal and the view only.)
    canvas.addEventListener('pointerdown',e=>{held.add(e.pointerId);several=held.size>1;if(several){if(busy>=0){tools.active?.release?.(null);letGo();this.pinch(last);}this.view.touched();}
      else if(e.button===0&&!this.journal.page.open&&tools.active?.press?.(touch(e))){busy=e.pointerId;last=e;this.controls.enabled=false;}},{capture:true});
    for(const end of ['pointerup','pointercancel'] as const)addEventListener(end,e=>{held.delete(e.pointerId);if(e.pointerId===busy){tools.active?.release?.(end==='pointerup'?touch(e):null);letGo();}});
    canvas.addEventListener('pointermove',e=>{if(e.pointerId===busy)last=e;if(e.pointerId===busy||!held.size)tools.active?.move?.(touch(e));if(e.pointerId!==busy&&held.has(e.pointerId)&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>5)this.view.touched();});
    canvas.addEventListener('pointerup',e=>{if(e.button!==0||several||this.watching.woke||e.pointerId===busy||Math.hypot(e.clientX-down.x,e.clientY-down.y)>5)return;const t=touch(e);if(tools.active?.tap?.(t)||!tools.active&&this.shed.tap(t))return;this.notice.tap(t);});
    tools.build();
  }
  private held=new Set<number>();
  /** A second finger has come down, so the first, which a tool or the ball had, belongs to the view after all. `first`: where that one was last. */
  pinch(first:PointerEvent){this.held.add(first.pointerId);(this.controls as unknown as {_onPointerDown?(e:PointerEvent):void})._onPointerDown?.(first);}
  say(text:string){$('toast').textContent=text;$('toast').classList.add('on');clearTimeout(this.toastTimer);this.toastTimer=window.setTimeout(()=>$('toast').classList.remove('on'),5200);}
  fail(text:string){$('fatal').hidden=false;$('fatal').textContent=text;$('veil').remove();}
}

try {
  if(!document.createElement('canvas').getContext('webgl2'))throw new Error('This terrarium needs WebGL 2. Open it in a current browser.');
  const app=new DesertTerrarium();if(params.has('report'))void import('./lib/Report').then(m=>new m.Report(app));if(import.meta.env.DEV)Object.assign(window,{desert:app,THREE});
  app.ready.catch(e=>{console.error(e);app.fail('The terrarium could not finish loading. Reload to try again.');});
}catch(e){console.error(e);$('fatal').hidden=false;$('fatal').textContent=String(e);$('veil').remove();}
