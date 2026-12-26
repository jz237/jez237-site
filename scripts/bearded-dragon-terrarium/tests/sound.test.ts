import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {Sound,type Heard} from '../lib/Sound';
import {TAKES,LOOPS,TAKE_LEVEL,PULSE,loudest,loop,take,type LoopKind,type TakeKind} from '../lib/SoundBank';
import {Cricket} from '../lib/Insects';
import {habitat} from './locomotion-fixture';
import {sand,ledge} from './places';

const DT=1/60,SR=48000,KINDS=Object.keys(TAKES) as TakeKind[];

/** Records what is made and when it is to sound; every number that reaches it must be usable. */
class Param {
  events:{value:number;at:number}[]=[];private now=0;
  constructor(private low:number){}
  get value(){return this.now;}
  set value(v:number){this.check(v);this.now=v;}
  private check(...all:number[]){for(const v of all)assert.ok(Number.isFinite(v),`not a number: ${all}`);assert.ok(all[0]>=this.low,`too low: ${all}`);}
  setValueAtTime(value:number,at:number){this.check(value,at);assert.ok(at>=0);this.events.push({value,at});}
  setTargetAtTime(value:number,at:number,time:number){this.check(value,at,time);assert.ok(time>0);this.events.push({value,at});this.now=value;}
  cancelScheduledValues(at:number){this.check(0,at);this.events=this.events.filter(e=>e.at<at);}
}
class FakeNode {
  gain=new Param(0);pan=new Param(-1);playbackRate=new Param(.01);threshold=new Param(-100);knee=new Param(0);ratio=new Param(1);attack=new Param(0);release=new Param(0);
  buffer:any=null;loop=false;loopStart=0;loopEnd=0;onended?:()=>void;start0=-1;stop0=Infinity;to:FakeNode[]=[];
  constructor(readonly kind:string){}
  connect(n:FakeNode){this.to.push(n);return n;}
  disconnect(){this.to=[];}
  start(at=0,offset=0){assert.ok(Number.isFinite(at)&&at>=0&&offset>=0&&this.buffer);this.start0=at;}
  stop(at=0){assert.ok(Number.isFinite(at));if(at)assert.ok(at>this.start0);this.stop0=at;}
}
class FakeContext {
  static made=0;static all:FakeContext[]=[];
  currentTime=0;sampleRate=SR;state='suspended';destination=new FakeNode('out');nodes:FakeNode[]=[];buffers=0;suspends=0;refuse=false;
  constructor(){FakeContext.made++;FakeContext.all.push(this);}
  private make(kind:string){const n=new FakeNode(kind);this.nodes.push(n);return n;}
  createGain(){return this.make('gain');}
  createStereoPanner(){return this.make('pan');}
  createDynamicsCompressor(){return this.make('limit');}
  createBufferSource(){return this.make('source');}
  createBuffer(channels:number,length:number,rate:number){this.buffers++;const data=Array.from({length:channels},()=>new Float32Array(length));return {duration:length/rate,length,getChannelData:(i:number)=>data[i]};}
  resume(){if(this.refuse)return Promise.reject(new Error('not allowed'));this.state='running';return Promise.resolve();}
  suspend(){this.suspends++;this.state='suspended';return Promise.resolve();}
  get sources(){return this.nodes.filter(n=>n.kind==='source');}
  sounding(at:number){return this.sources.filter(s=>!s.loop||s.stop0<Infinity).filter(s=>s.start0<=at&&s.stop0>at).length;}
}
class Page {
  hidden=false;private listeners:(()=>void)[]=[];
  addEventListener(kind:string,f:()=>void){assert.equal(kind,'visibilitychange');this.listeners.push(f);}
  show(on:boolean){this.hidden=!on;for(const f of this.listeners)f();}
}

const at=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
function set(){
  FakeContext.made=0;FakeContext.all=[];
  const page=new Page(),world={hard:0};Object.assign(globalThis,{document:page,AudioContext:FakeContext});
  const camera=new THREE.PerspectiveCamera(33,1.6);camera.position.set(0,.2,.8);camera.lookAt(0,0,0);camera.updateMatrixWorld(true);
  const heard:Heard={brain:{heat:1},rig:{motion:{speed:.15},tailPoint:()=>at()},insects:{},surface:{groundAt:()=>world.hard?-.05:0,kindAt:()=>world.hard},treads:{rubbed:0}};
  const sound=new Sound(camera);sound.listen(heard);
  const run=(seconds:number,each?:(i:number)=>void)=>{for(let i=0;i<Math.round(seconds*60);i++){each?.(i);if(sound.on)sound.step(DT);if(FakeContext.all[0]?.state==='running')FakeContext.all[0].currentTime+=DT;}};
  /** Every kind of event at once. */
  const everything=()=>{
    for(const hard of [0,1,2]){world.hard=hard;for(const front of [true,false])heard.rig.onFootDown!(at(.1),front);}
    heard.brain.onCrunch!(at(),.7);heard.brain.onMunch!(at(),.6);sound.dig(at(),1,true);sound.lap(at());
    heard.insects.onChirp!({pos:at(.3)},3,.05,1);heard.insects.onHop!({pos:at()},1);heard.insects.onLand!({pos:at()},1);
  };
  return {page,world,camera,heard,sound,run,everything,get ctx(){return FakeContext.all[0];}};
}

test('nothing to do with sound exists until it is switched on, and events do nothing while it is off',()=>{
  const s=set();
  s.run(2,()=>s.everything());assert.equal(FakeContext.made,0);
  assert.equal(s.sound.toggle(),true);assert.equal(FakeContext.made,1);assert.ok(s.sound.on);
  s.run(2,i=>{if(i%6===0)s.everything();});
  assert.ok(s.ctx.sources.length>50);
  s.sound.toggle();assert.ok(!s.sound.on);
  const made=s.ctx.nodes.length,buffers=s.ctx.buffers;s.run(2,()=>s.everything());
  assert.equal(s.ctx.nodes.length,made);assert.equal(s.ctx.buffers,buffers);
  s.sound.toggle();assert.equal(FakeContext.made,1,'the same one serves again');
});

test('switched off it fades out and then the audio thread stops; switched on again at once it carries on',async()=>{
  const s=set();s.sound.toggle();s.run(1);
  s.sound.toggle();assert.equal(s.ctx.state,'running','not cut off in the middle of a sound');
  assert.equal(s.ctx.nodes[0].gain.events.at(-1)!.value,0);
  s.sound.toggle();await new Promise(r=>setTimeout(r,260));assert.equal(s.ctx.state,'running');
  s.sound.toggle();await new Promise(r=>setTimeout(r,260));assert.equal(s.ctx.state,'suspended');
});

test('a hidden tab is silent, a shown one is heard again, and one that is off stays off',()=>{
  const s=set();s.sound.toggle();s.run(1.5);
  s.page.show(false);assert.equal(s.ctx.state,'suspended');
  const n=s.ctx.nodes.length;s.run(1,()=>s.everything());assert.equal(s.ctx.nodes.length,n,'nothing piles up meanwhile');
  s.page.show(true);assert.equal(s.ctx.state,'running');
  s.run(.2,()=>s.everything());assert.ok(s.ctx.nodes.length>n);
  s.sound.toggle();s.page.show(false);const stopped=s.ctx.state='suspended';s.page.show(true);assert.equal(s.ctx.state,stopped);
});

test('stopped by the system, the next press brings the sound back, fading in; if none comes, the press after switches off',()=>{
  const s=set();s.sound.toggle();s.run(.5);
  s.ctx.state='suspended';s.run(.2);assert.ok(s.sound.on);
  const master=s.ctx.nodes.find(n=>n.kind==='gain')!.gain;master.events=[];
  s.sound.toggle();assert.ok(s.sound.on);assert.equal(s.ctx.state,'running');assert.deepEqual(master.events.map(e=>e.value),[0,1]);
  s.run(.2);s.sound.toggle();assert.ok(!s.sound.on);
  s.ctx.refuse=true;s.ctx.state='suspended';s.sound.toggle();assert.ok(s.sound.on);s.run(.2);s.sound.toggle();assert.ok(!s.sound.on);
});

test('without audio, or refused, the terrarium goes on without an error',async()=>{
  const s=set();delete (globalThis as any).AudioContext;
  assert.equal(s.sound.toggle(),false);assert.ok(!s.sound.on);s.run(1,()=>s.everything());
  const t=set();t.sound.toggle();t.sound.toggle();t.ctx.state='suspended';t.ctx.refuse=true;
  assert.equal(t.sound.toggle(),true);const n=t.ctx.nodes.length;t.run(1,()=>t.everything());
  await new Promise(r=>setTimeout(r,5));assert.equal(t.ctx.nodes.length,n);
  // Older browsers cannot place a sound to the side.
  const u=set();u.sound.toggle();(u.ctx as any).createStereoPanner=undefined;u.run(1.5,i=>{if(i%9===0)u.everything();});assert.ok(u.ctx.sources.length>20);
});

test('voices are few however much happens at once, and small ones leave room for the dragon',()=>{
  const s=set();s.sound.toggle();s.run(1.5);
  let most=0;s.run(3,()=>{for(let k=0;k<5;k++)s.everything();most=Math.max(most,s.ctx.sounding(s.ctx.currentTime+.02));});
  assert.ok(most>=8&&most<=14,`${most} at once`);
  const t=set();t.sound.toggle();t.run(1.5);
  for(let k=0;k<40;k++)t.heard.insects.onLand!({pos:at()},1);
  const small=t.ctx.sources.filter(n=>n.start0>=0&&n.stop0<Infinity).length;assert.ok(small<=9,`${small}`);
  t.heard.brain.onCrunch!(at(),1);assert.equal(t.ctx.sources.filter(n=>n.start0>=0&&n.stop0<Infinity).length,small+1);
});

test('a cricket is crisp at the first bites and wet at the last, and is heard at every bite just as the jaws meet',()=>{
  const heard=(soft:number)=>{const s=set(),kinds:string[]=[];s.sound.toggle();s.run(2);const play=(s.sound as any).play.bind(s.sound);(s.sound as any).play=(kind:string,...rest:unknown[])=>{kinds.push(kind);play(kind,...rest);};s.heard.brain.onCrunch!(at(),1,soft);return kinds.join();};
  assert.equal(heard(0),'shell');assert.equal(heard(.4),'shell,pulp');assert.equal(heard(1),'pulp');
  const a=habitat(),b=a.brain as any,rig=a.rig as any,I=rig.inputs,c=new Cricket(new THREE.Vector3(I.x,0,I.z)) as any;c.caught=true;
  b.setMode('hunt','Caught it!');Object.assign(b,{prey:c,huntPhase:'grip',phaseT:0});rig.jawOpen=I.jaw=.6;
  const open:number[]=[.6],bites:{widest:number;at:number;soft:number}[]=[];
  b.onCrunch=(_:unknown,strength:number,soft=0)=>{assert.ok(strength>.4&&strength<=1);bites.push({widest:Math.max(...open.slice(-8)),at:-1,soft});};
  for(let i=0;i<10*60&&!c.eaten;i++){const last=bites.at(-1);b.update(DT);if(last&&last.at<0)last.at=rig.jawOpen;open.push(rig.jawOpen);}
  assert.ok(c.eaten);assert.equal(bites.length,21,'the catch and twenty bites');
  for(const {widest,at} of bites){assert.ok(widest>.33,`the jaws were open (${widest})`);assert.ok(at<.25,`and have just met (${at})`);}
  assert.equal(bites[0].soft,0);assert.equal(bites.at(-1)!.soft,1);for(let i=1;i<bites.length;i++)assert.ok(bites[i].soft>=bites[i-1].soft);
});

test('each sound costs three nodes, never the same take twice running, and is heard from where it is',()=>{
  const s=set();s.sound.toggle();s.run(2);
  const from=s.ctx.nodes.length;let last:any=null;const speeds=new Set<number>();
  for(let k=0;k<30;k++){s.heard.rig.onFootDown!(at(.2),true);const [source,gain,pan]=s.ctx.nodes.slice(-3);
    assert.deepEqual([source.kind,gain.kind,pan.kind],['source','gain','pan']);assert.notEqual(source.buffer,last);last=source.buffer;speeds.add(source.playbackRate.value);assert.ok(pan.pan.value>.1);s.run(.3);}
  assert.equal(s.ctx.nodes.length-from,90);assert.ok(speeds.size>25);
  const level=(p:THREE.Vector3)=>{let sum=0;for(let k=0;k<30;k++){s.heard.rig.onFootDown!(p,true);sum+=s.ctx.nodes.at(-2)!.gain.value/30;s.run(.3);}return sum;};
  assert.ok(level(at(0,.1,.6))>level(at(0,0,-.4))*1.5,'closer is louder');
  s.heard.rig.motion.speed=.4;const fast=level(at());s.heard.rig.motion.speed=.05;assert.ok(fast>level(at())*1.6,'and a run louder than a walk');
  s.heard.insects.onChirp!({pos:at(-.4)},3,.05,1);const [source,gain,pan]=s.ctx.nodes.slice(-3);
  assert.ok(source.loop&&Math.abs(source.loopEnd-.05)<.002&&Math.abs(source.stop0-source.start0-3*source.loopEnd)<1e-9,'three pulses');
  assert.equal(gain.gain.events.length,3);assert.ok(gain.gain.events[0].value<gain.gain.events[2].value&&pan.pan.value<-.1);
});

test('a chirp keeps its male\'s note, a stroke of digging is one sound, and several steps before a picture do not fall together',()=>{
  const s=set();s.sound.toggle();s.run(2);
  const a={pos:at()},b={pos:at()},note=(c:object)=>{s.heard.insects.onChirp!(c as any,2,.05,1);s.run(.5);return s.ctx.sources.at(-1)!.buffer;};
  const first=note(a);assert.notEqual(note(b),first);assert.equal(note(a),first);
  const before=s.ctx.sources.length;for(let k=0;k<5;k++){s.sound.dig(at(),1,false);s.run(DT);}assert.equal(s.ctx.sources.length,before+1);
  s.run(.4);s.sound.dig(at(),1,false);assert.equal(s.ctx.sources.length,before+2);
  s.run(1);const starts:number[]=[];for(let k=0;k<4;k++){s.sound.step(DT);s.heard.rig.onFootDown!(at(),true);starts.push(s.ctx.sources.at(-1)!.start0);}
  for(let k=1;k<4;k++)assert.ok(starts[k]-starts[k-1]>.012&&starts[k]-starts[0]<.12);
});

test('steady sounds come and go with the day, and are taken away when they cannot be heard',()=>{
  const s=set(),loops=()=>s.ctx.sources.filter(n=>n.loop&&n.stop0===Infinity).length;s.sound.toggle();s.run(4);
  assert.equal(loops(),2,'by day the lamp and the room');
  s.heard.brain.heat=0;s.run(6);assert.equal(loops(),3,'at night the crickets outside, and the room');
  s.heard.treads.rubbed=.4*DT;s.run(1);assert.equal(loops(),4,'the tail drawn over sand');
  s.heard.treads.rubbed=0;s.run(5);assert.equal(loops(),3);
});

test('every take starts and ends in silence, without a constant offset, at one common strength',()=>{
  for(const kind of KINDS)for(let n=0;n<TAKES[kind].takes;n++){
    const sides=take(kind,n,SR);
    for(const x of sides){
      let mean=0,peak=0;for(const v of x){assert.ok(Number.isFinite(v));mean+=v/x.length;peak=Math.max(peak,Math.abs(v));}
      assert.equal(x[0],0);assert.ok(Math.abs(x.at(-1)!)<1e-6&&Math.abs(mean)<1e-4,`${kind} ${n}`);assert.ok(peak<1.6,`${kind} ${n}: ${peak}`);
      assert.ok(Math.abs(loudest(x,SR)/TAKE_LEVEL-1)<.15);
    }
  }
  for(const kind of Object.keys(LOOPS) as LoopKind[]){
    const x=loop(kind);let step=0;for(let i=1;i<x.length;i++)step=Math.max(step,Math.abs(x[i]-x[i-1]));
    assert.ok(Math.abs(x[0]-x.at(-1)!)<=step,`${kind} goes round without a click`);
  }
});

test('a pulse is a nearly pure note about 4.75 kHz, some 18 ms long, and the shares of sand, stone and leaves lie where they should',()=>{
  /** Power about a frequency, by Goertzel. */
  const power=(x:Float32Array,f:number)=>{const w=2*Math.PI*f/SR,c=2*Math.cos(w);let a=0,b=0;for(const v of x){const y=v+c*a-b;b=a;a=y;}return a*a+b*b-c*a*b;};
  const centre=(kind:TakeKind,n:number)=>{const x=take(kind,n,SR)[0];let sum=0,all=0;for(let f=150;f<12000;f+=50){const p=power(x,f);sum+=p*f;all+=p;}return sum/all;};
  const mean=(kind:TakeKind)=>{let c=0;for(let n=0;n<TAKES[kind].takes;n++)c+=centre(kind,n)/TAKES[kind].takes;return c;};
  for(let n=0;n<TAKES.pulse.takes;n++){
    const x=take('pulse',n,SR)[0],c=centre('pulse',n);assert.ok(c>4400&&c<5100,`${c}`);
    let near=0,over=0;for(let f=c-400;f<c+400;f+=20)near=Math.max(near,power(x,f));for(let f=2*c-600;f<2*c+600;f+=20)over=Math.max(over,power(x,f));
    assert.ok(over<near*.004,'weak overtones');
    const e:number[]=[];for(let i=0;i+48<=x.length;i+=48)e.push(Math.hypot(...x.subarray(i,i+48)));const top=Math.max(...e);
    const loud=e.filter(v=>v>top*.3).length;assert.ok(loud>=12&&loud<=PULSE.seconds*1000+3,`${loud} ms`);assert.ok(e.findIndex(v=>v>top*.6)<=4,'quickly there');
  }
  const s=mean('sandFore'),stone=mean('stone'),wood=mean('wood'),leaves=mean('leaves'),shell=mean('shell'),pulp=mean('pulp');
  assert.ok(s>1800&&s<3600,`sand ${s}`);assert.ok(stone>2400&&stone<4500,`stone ${stone}`);assert.ok(wood<stone*.65,`wood ${wood}`);assert.ok(leaves<shell*.8,`leaves ${leaves}, shell ${shell}`);assert.ok(shell>1500&&shell<2500,`shell ${shell}`);assert.ok(pulp<shell*.65,`pulp ${pulp}, shell ${shell}`);
});

test('the dragon walks exactly the same way whether it is listened to or not, and its paws tell sand from stone',()=>{
  const walk=(listen:boolean)=>{
    const real=Math.random;let seed=77;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    try{
      const s=set(),a=habitat(),I=a.rig.inputs,[x,z]=ledge(.06,.085),[gx,gz]=sand(.0,.30),poses:number[]=[],kinds=new Map<string,number>();
      Object.assign(I,{x,z,heading:0});a.rig.reset();
      if(listen){
        const treads={rubbed:0};s.sound.listen({brain:a.brain,rig:a.rig,insects:{},surface:a.surface,treads} as Heard);s.sound.toggle();
        const play=(s.sound as any).play.bind(s.sound);(s.sound as any).play=(kind:string,...rest:unknown[])=>{kinds.set(kind,(kinds.get(kind)??0)+1);play(kind,...rest);};
      }
      (a.brain as any).goTo(gx,gz,'idle');
      for(let i=0;i<900;i++){
        a.brain.update(DT);if(listen){s.sound.step(DT);s.ctx.currentTime+=DT;}
        if(i%15===0)for(const b of a.lizard.bones)poses.push(...b.matrix.elements);
      }
      return {poses,kinds,x:I.x,z:I.z};
    }finally{Math.random=real;}
  };
  const quiet=walk(false),heard=walk(true);
  assert.ok(Math.hypot(quiet.x-ledge(.06,.085)[0],quiet.z-ledge(.06,.085)[1])>.15,'it did go somewhere');
  assert.deepEqual(heard.poses,quiet.poses);
  assert.ok((heard.kinds.get('stone')??0)>=4&&(heard.kinds.get('sandFore')??0)+(heard.kinds.get('sandHind')??0)>=4,JSON.stringify([...heard.kinds]));
});

test('in slow motion everything sounds lower, longer and fainter, except the camera, and is as before afterwards',()=>{
  const s=set();s.sound.toggle();s.run(2);
  const steps=(pace:number)=>{s.sound.pace=pace;let rate=0,level=0;for(let k=0;k<30;k++){s.heard.rig.onFootDown!(at(),true);const [source,gain]=s.ctx.nodes.slice(-3);rate+=source.playbackRate.value/30;level+=gain.gain.value/30;s.run(.3);}return {rate,level};};
  const usual=steps(1),slow=steps(.2),after=steps(1);
  assert.ok(slow.rate<usual.rate*.6&&slow.rate>usual.rate*.35&&slow.level<usual.level*.9);assert.ok(Math.abs(after.rate/usual.rate-1)<.05);
  s.sound.pace=.2;s.heard.insects.onChirp!({pos:at()},3,.05,1);const [chirp,loud]=s.ctx.nodes.slice(-3),e=loud.gain.events;
  assert.ok(Math.abs((e[1].at-e[0].at)*chirp.playbackRate.value-.05)<.003,'a slowed chirp still steps in its pauses');s.run(1);
  s.sound.shutter();assert.ok(s.ctx.nodes.at(-3)!.playbackRate.value>.8,'the shutter is the visitor\'s own');assert.equal(s.sound.pace,.2);
});
