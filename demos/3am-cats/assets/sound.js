import {clamp,sin,cos} from './shapes.js';
const names='amb clock door glass mew mouse purr scent thump1 thump2 thump3 whisker'.split(' ');
export const knocks=[2.05,4.51,6.91,7.67];
// The same pair, a gap, then a second pair in every witness's account.
export const footfalls=Object.freeze([.30,.515,1.045,1.26]);
const hits=['thump1','thump2','thump3','glass'];
// Decoded leading quiet, measured on the original effects; retain a short pre-attack.
const onset=[0,.31,.4,.51];
export function soundscape(){
  let context,master,meter,gate,bank={},sources=new Set(),loops=[],history=[],quiet=false,asleep=false;
  let heard=false,needsStart=true,decode=null,status='off',failures=[];
  // A 10 ms energy trace of the actual sample feeds both directional drawings.
  // Read the source clock, not the master level: muting never hides a clue.
  const envelopes={};
  function measure(id,buffer){
    const channel=buffer.getChannelData(0),n=Math.max(1,Math.floor(buffer.sampleRate/100));
    const curve=new Float32Array(Math.ceil(channel.length/n));
    let low=0;
    for(let i=0;i<curve.length;i++){
      let e=0,hi=0;
      for(let j=i*n;j<Math.min(channel.length,(i+1)*n);j++){
        const v=channel[j];low+=.22*(v-low);
        e+=v*v;hi+=(v-low)**2;
      }
      curve[i]=Math.sqrt((e+hi*3)/n);
    }
    let peak=curve.slice().sort()[Math.floor(.98*curve.length)]||.018;
    for(let j=0;j<curve.length;j++)curve[j]=Math.min(1,curve[j]/peak);
    envelopes[id]={curve,hz:buffer.sampleRate/n};
  }
  function energy(id,lag=0){
    const spec=envelopes[id];if(!spec||!context)return .15+.14*sin(lag*8);
    let level=0;
    for(let s of sources){
      if(s.id!==id||!s.room)continue;
      let d=context.currentTime-s.at-lag;
      if(d<0)continue;
      let o=d+s.offset;
      if(s.src.loop)o%=bank[id].duration;
      const bin=Math.floor(o*spec.hz);
      let env=Math.max(spec.curve[bin]||0,.825*(spec.curve[bin-3]||0),.63*(spec.curve[bin-7]||0));
      level=Math.max(level,env);
    }
    return level;
  }
  const cached=names.map(async id=>{
    try{
      const r=await fetch(new URL('./'+id+'.mp3',import.meta.url));
      if(!r.ok)throw Error('missing '+id);
      return [id,await r.arrayBuffer()];
    }catch{failures.push(id);return [id,null]}
  });
  const log=(id,when,vol)=>{
    history.push({id,at:when,vol});if(history.length>50)history.shift();
  };
  function wake(){
    if(!window.AudioContext&&!window.webkitAudioContext){status='unavailable';return}
    if(!context){
      context=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});
      const remember=()=>{if(context.state==='running')heard=true};
      context.addEventListener('statechange',remember);remember();
      master=context.createGain();gate=context.createGain();meter=context.createAnalyser();meter.fftSize=512;
      gate.connect(master);master.connect(meter);meter.connect(context.destination);
      master.gain.value=quiet?0:.8;
      status='loading';
      decode=Promise.all(cached.map(async promise=>{
        let [id,b]=await promise;if(!b)return;
        try{
          bank[id]=await context.decodeAudioData(b);
          if(['clock','mouse','whisker','scent','amb'].includes(id))measure(id,bank[id]);
        }catch{failures.push(id)}
      })).then(()=>{
        status=failures.length?'partial':'ready';
        if(!asleep)roomTone();
      });
    }
    if(!document.hidden&&context.state!=='running')context.resume().catch(()=>{});
    return decode;
  }
  function play(id,vol=.45,pan=0,delay=0,offset=0,loop=false,room=true){
    if(!bank[id]||!context)return;
    let src=context.createBufferSource(),gain=context.createGain(),st=context.createStereoPanner();
    src.buffer=bank[id];src.loop=loop;
    st.pan.value=clamp(pan,-1,1);gain.gain.value=vol;
    src.connect(gain);gain.connect(st);st.connect(room?gate:master);
    const v={src,id,gain,st,room};
    sources.add(v);src.onended=()=>{sources.delete(v);src.disconnect();gain.disconnect();st.disconnect()};
    let t=context.currentTime+delay;
    v.at=t;v.offset=offset;
    src.start(t,offset);
    log(id,t,vol);return v;
  }
  function roomTone(){
    if(!needsStart)return;needsStart=false;
    loops=[
      play('amb',.86,0,0,0,true),
      play('clock',.017,0,0,0,true),
      play('mouse',0,0,0,0,true),
      play('whisker',0,0,0,0,true)
    ];
    play('purr',.42);play('door',.157,-.32,.73,.22);
  }
  function fade(v,volume,pan=0){
    if(!v)return;
    const t=context.currentTime;
    v.gain.gain.setTargetAtTime(volume,t,.124);v.st.pan.setTargetAtTime(clamp(pan,-1,1),t,.083);
  }
  function silenceSteps(){
    for(const voice of sources)if(voice.step){
      voice.step=false;
      const t=context.currentTime;
      voice.gain.gain.cancelScheduledValues(t);
      voice.gain.gain.setTargetAtTime(0,t,.006);
      voice.src.stop(t+.032);
    }
  }
  function signature(cat){
    silenceSteps();
    const t=context?.state==='running'?context.currentTime:null;
    if(cat==='taco'){play('scent',.365,0,0,.43);return t}
    if(t===null)return null;
    // Four measured transients of the original wood scurry or air effect.
    const air=cat==='cosmo',offsets=air?[.61,.83,1.01,.61]:[1.65,1.82,2.02,2.2];
    for(let [i,beat] of footfalls.entries()){
      let vol=(air?3.6:1.15)*[1,.77,1.05,.81][i];
      const v=play(air?'whisker':'mouse',0,(i-1.5)*.185,t-context.currentTime+beat-.048,offsets[i]-.048);
      if(!v)continue;
      v.step=true;
      const start=v.at,g=v.gain.gain;
      g.setValueAtTime(0,start);
      g.linearRampToValueAtTime(vol,start+(air?.041:.019));
      g.setValueAtTime(vol,start+.074);
      g.exponentialRampToValueAtTime(.0001,start+.165);
      v.src.stop(start+.172);
    }
    return t;
  }
  function listen(p,cat,focus,reading=false){
    if(!loops.length||asleep)return;
    const at=(v,x,z,k,damp)=>{
      let dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
      let vol=k/(1+d*d*damp);
      let wall=(p.z>.1)!==(z>.1)||(p.x< -3.85)!==(x< -3.85);
      fade(v,vol*(wall?.14:1),(dx*cos(p.yaw)+dz*sin(p.yaw))/(.35+d));
    };
    at(loops[1],-1.89,-5.15,.088,.083);
    at(loops[2],-1.243,-5.478,reading?.035:cat==='luca'?(focus?.99:.694):.155,.263);
    at(loops[3],2.234,.193,reading?.1:cat==='cosmo'?(focus?1.93:1.37):.19,.718);
  }
  function story(){
    asleep=true;
    if(!context)return;
    const now=context.currentTime;
    gate.gain.setTargetAtTime(0,now,.22);
    play('mouse',.75,.125,.345,0,false,false);
  }
  function human(){
    if(!context)return;
    for(let i=0;i<4;i++){
      const offset=Math.max(0,onset[i]-.07),delay=knocks[i]-onset[i]+offset;
      play(hits[i],[.56,.71,.608,.517][i],[-.21,.51,.024,-.16][i],delay,offset,false,false);
    }
  }
  function home(){
    asleep=false;
    if(!context)return;
    for(let v of sources)if(!v.room){try{v.src.stop()}catch{}}
    gate.gain.setTargetAtTime(1,context.currentTime,.32);
    if(status!=='loading')roomTone();
  }
  function hush(value){
    quiet=value;
    if(master)master.gain.setTargetAtTime(quiet?0:.8,context.currentTime,.024);
    return quiet;
  }
  function visibility(hide){
    if(!context)return;
    if(hide)context.suspend().catch(()=>{});else context.resume().catch(()=>{});
  }
  const sample=new Float32Array(512);
  function report(){
    if(meter)meter.getFloatTimeDomainData(sample);
    let sum=0;for(let a of sample)sum+=a*a;
    return {status,missing:[...failures],clock:context?.currentTime||0,decoded:Object.keys(bank).length,
      voices:sources.size,muted:quiet,output:Math.sqrt(sum/sample.length),state:context?.state,history:history.slice(-16)};
  }
  return {wake,play,listen,signature,silenceSteps,energy,story,human,home,hush,visibility,report,get muted(){return quiet;},get interrupted(){return heard&&(context.state==='suspended'||context.state==='interrupted')},
    get now(){return context?.state==='running'?context.currentTime:null}};
}
