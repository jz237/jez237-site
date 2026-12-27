import {clamp,sin,cos} from './shapes.js';
import {soundField} from './pads.js';
const names='amb clock door glass mew mouse purr scent thump1 thump2 thump3 whisker'.split(' ');
export const knocks=[2.05,4.51,6.91,7.67];
// The same pair, a gap, then a second pair in every witness's account.
export const footfalls=Object.freeze([.30,.515,1.045,1.26]);
const hits=['thump1','thump2','thump3','glass'];
// Decoded leading quiet, measured on the original effects; retain a short pre-attack.
const onset=[0,.31,.4,.51];
export function soundscape(){
  let field,context,master,meter,gate,bank={},sources=new Set(),loops=[],history=[],quiet=false,asleep=false;
  let heard=false,needsStart=true,decode=null,status='off',failures=[];
  let nextShift=13.87,season=0;
  const timber=[[1.71,-1.32],[-6.71,-1.84],[-2.64,2.87],[2.05,-4.66]];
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
          if(['clock','mouse','whisker','scent','amb','door'].includes(id))measure(id,bank[id]);
        }catch{failures.push(id)}
      })).then(()=>{
        status=failures.length?'partial':'ready';
        if(context.createPanner)field=soundField(context,gate,barriers);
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
    src.connect(gain);gain.connect(st);
    const air=room&&(loop&&id!=='amb'||id==='door'||id==='purr')?context.createBiquadFilter():null;
    if(air){
      air.type='lowpass';air.frequency.value=16500;air.Q.value=-.7;
      st.connect(air);air.connect(gate);
    }else st.connect(room?gate:master);
    const v={src,id,gain,st,room,air};
    sources.add(v);src.onended=()=>{sources.delete(v);src.disconnect();gain.disconnect();st.disconnect();air?.disconnect()};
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
    play('purr',.42);
    const door=play('door',.157,-.32,.73,.22);
    if(door)door.loc=[-.91,-.07];
    nextShift=context.currentTime+9.83;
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
  // At each wall, test where the straight sound path meets the opening.
  // The bedroom and kitchen are connected only through the parlor.
  function barriers(x,z,a,b){
    let n=0;
    if((x< -3.8)!==(a< -3.8)){
      const cut=z+(b-z)*(-3.8-x)/(a-x);
      n+=Math.abs(cut+2.8)<.86?.17:1;
    }
    if((z>0)!==(b>0)){
      const cut=x-(a-x)*z/(b-z);
      n+=Math.abs(cut)<.897?.17:1;
    }
    return n;
  }
  function cloth(v,wall,distance){
    if(!v?.air)return;
    const hz=clamp(18000/(1+.085*distance+11.4*wall*wall),560,17600);
    if(v.hz===undefined||Math.abs(hz-v.hz)>35){
      v.air.frequency.setTargetAtTime(hz,context.currentTime,.072);v.hz=hz;
    }
  }
  // Use the decoded waveform's attacks, before the listener's volume
  // control. Companions hear from their own position, not through us.
  function attend(x,z){
    if(!context||asleep)return null;
    let target=null,best=.029;
    for(const v of sources){
      if(!v.loc||!v.room)continue;
      const age=context.currentTime-v.at;
      if(age<0)continue;
      const env=envelopes[v.id];if(!env)continue;
      let time=v.offset+age*v.src.playbackRate.value;
      if(v.src.loop)time%=bank[v.id].duration;
      const index=Math.floor(time*env.hz),now=env.curve[index]||0;
      const attack=now-.71*(env.curve[index-7]||0);
      if(attack<.136)continue;
      const [a,b]=v.loc,dist=Math.hypot(a-x,b-z);
      const k=attack*(v.id==='door'?2:v.id==='clock'?.65:1)/(1+.31*dist*dist+3.8*barriers(x,z,a,b));
      if(k>best){target={x:a,z:b,power:clamp(k*3.6,.21,1),id:v.id};best=k}
    }
    return target;
  }
  function listen(p,cat,focus,reading=false){
    if(!loops.length||asleep)return;
    const at=(v,x,z,k,damp)=>{
      if(!v)return;
      v.loc??=[x,z];
      let dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
      let vol=k/(1+d*d*damp);
      const wall=barriers(p.x,p.z,x,z);
      cloth(v,wall,d);
      fade(v,vol/(1+5.96*wall),(dx*cos(p.yaw)+dz*sin(p.yaw))/(.35+d));
    };
    // The old timbers settle irregularly. Shape a short, lower fragment
    // of our existing wood recording rather than adding another download.
    const t=context.currentTime;
    if(t>=nextShift&&!reading&&bank.door){
      let [x,z]=timber[season%4],d=Math.hypot(x-p.x,z-p.z);
      const wall=barriers(p.x,p.z,x,z),level=.214/(1+.088*d*d+wall*3.52);
      const creak=play('door',0,((x-p.x)*cos(p.yaw)+(z-p.z)*sin(p.yaw))/(.42+d),.03,.36);
      creak.loc=[x,z];creak.src.playbackRate.value=.642+.087*sin(2.41*season);
      cloth(creak,wall+.14,d);
      const g=creak.gain.gain;
      g.setValueAtTime(0,creak.at);g.linearRampToValueAtTime(level,creak.at+.121);
      g.exponentialRampToValueAtTime(.0001,creak.at+1.08);
      creak.src.stop(creak.at+1.12);
      nextShift=t+12.2+5.4*cos(++season*2.64);
    }
    at(loops[1],-1.89,-5.15,.088,.083);
    at(loops[2],-1.243,-5.478,reading?.035:cat==='luca'?(focus?.99:.694):.155,.263);
    at(loops[3],2.234,.193,reading?.1:cat==='cosmo'?(focus?1.93:1.37):.19,.718);
  }
  function purr(id,place,listener){
    if(!field||asleep)return;
    const v=play('purr',0,0,0,.563);
    if(!v)return;
    v.src.playbackRate.value=id==='cosmo'?.922:id==='luca'?1.054:.987;
    v.friend=id;
    follow(v,place,listener);
  }
  function follow(v,place,p){
    const x=place.x,z=place.z;
    const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
    const wall=barriers(p.x,p.z,x,z);
    const side=(dx*cos(p.yaw)+dz*sin(p.yaw))/(.103+d);
    v.loc=[x,z];cloth(v,wall,d);
    fade(v,.259/(1+1.614*d*d+3.93*wall),side);
  }
  function motion(p,cat,dt,time,jumping,cast,reading=false){
    if(!field||asleep||context.state!=='running')return;
    field.tick(p,cat,dt,time,jumping,cast,reading);
    for(const v of sources)if(v.friend)follow(v,v.friend===cat?p:cast[v.friend].root.position,p);
  }
  function story(){
    asleep=true;field?.reset();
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
      foley:field?.evidence,voices:sources.size,muted:quiet,output:Math.sqrt(sum/sample.length),state:context?.state,history:history.slice(-16)};
  }
  return {wake,play,purr,motion,listen,attend,signature,silenceSteps,energy,story,human,home,hush,visibility,report,get muted(){return quiet;},get interrupted(){return heard&&(context.state==='suspended'||context.state==='interrupted')},
    get now(){return context?.state==='running'?context.currentTime:null}};
}
