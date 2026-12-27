// Non-musical, contact-driven foley. Short rolling impulses from the
// metacarpal pad and toes excite a different surface at every touchdown.
// The listener faces -Z; rotate room coordinates with the player's head.
import {clamp,step,cos,sin} from './shapes.js';
import {pileHeight} from './matter.js';
export function substance(x,z,ledge){
  if(ledge){
    if(ledge==='Patchwork bed')return 'quilt';
    if(ledge==='Reading chair')return 'seat';
    if(ledge==='Kitchen counter')return 'tile';
    if(ledge==='Steamer trunk')return 'leather';
    return 'boards';
  }
  if(x< -3.8)return 'tile';
  return pileHeight(x,z)?'rug':'boards';
}
// Pressure, friction colour, damping time, nail contact, resonance.
const finish={
  boards:[.726,.193,.037,.119,208],
  tile:[.674,.477,.023,.183,523],
  rug:[.399,.073,.049,.0,134],
  seat:[.532,.089,.039,.011,117],
  leather:[.612,.144,.042,.043,184],
  quilt:[.413,.121,.062,0,98]
};
function impulses(ctx){
  const rate=ctx.sampleRate;
  let state=8829743;
  const noise=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/2147483648-1);
  const buffer=(duration,fn)=>{
    const b=ctx.createBuffer(1,Math.ceil(rate*duration),rate);
    const data=b.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=fn(i/rate);
    return b;
  };
  const bank={};
  for(const [id,[amp,tone,decay,tap,hz]] of Object.entries(finish)){
    bank[id]=[];
    for(let j=0;j<4;j++){
      const freq=hz*(1+.097*noise()),time=decay*(1+.172*noise()),nail=.0045+.003*noise();
      const low=(.88+.25*noise())*Math.min(1,tone*41000/rate),start=.0016+.0024*(1.-tone);
      let skin=0,cloth=0,air=0;
      bank[id].push(buffer(.157,t=>{
        const v=noise();skin+=low*(v-skin);cloth+=.036*(v-cloth);air+=.263*(v-air);
        const a=t/start,d=t/time;
        const pads=(1.-Math.exp(-a))*Math.exp(-d*1.388);
        const core=sin(6.283*(freq*t+.393*(1.-Math.exp(-119.*t))))*Math.exp(-1.536*d);
        const rub=(1.-Math.exp(-t*67))*Math.exp(-1.2*d);
        const toes=Math.max(t-nail,0),tick=(1-Math.exp(-toes*2113))*Math.exp(-241*toes);
        const brush=cloth*1.84+skin*.247;
        return amp*(pads*(.26*core+.822*skin)+rub*brush+tap*tick*(v-air))*(1.-step(.112,.156,t));
      }));
    }
  }
  let air=0,soft=0;
  bank.air=buffer(2.783,()=>{
    air+=.178*(noise()-air);soft+=.027*(air-soft);
    return .862*(air-soft);
  });
  return bank;
}
export function soundField(ctx,bus,barriers){
  const buffers=impulses(ctx),voices=new Set(),tracks=new Map();
  const evidence={events:0,breaths:0,types:{},last:null,active:0,landings:0};
  const layer=ctx.createGain();layer.gain.value=1;layer.connect(bus);
  const ids=['luca','cosmo','taco'],mass=[.911,1.09,.963];
  let breeze=null,nextTick=0;
  let serial=0,former='',flight=false,idle=0;
  const now=()=>ctx.currentTime;
  function spatial(v,p,fresh=false){
    const dx=v.x-p.x,dz=v.z-p.z,dy=v.y-p.eye-p.floor,d=Math.hypot(dx,dy,dz);
    const wall=barriers(v.x,v.z,p.x,p.z),t=now();
    const right=dx*cos(p.yaw)+dz*sin(p.yaw),forward=dx*sin(p.yaw)-dz*cos(p.yaw);
    const up=dy*cos(p.pitch)-forward*sin(p.pitch),ahead=forward*cos(p.pitch)+dy*sin(p.pitch);
    const amp=v.level/(1+4.52*wall+v.falloff*d*d);
    const hz=clamp(v.cut/(1.+12.71*wall*wall+.068*d),396,17500);
    const set=(slot,value)=>{
      if(fresh)slot.value=value;
      else slot.setTargetAtTime(value,t,.027);
    };
    set(v.pan.positionX,right);set(v.pan.positionY,up);set(v.pan.positionZ,-ahead);
    set(v.gain.gain,amp);set(v.filter.frequency,hz);
    v.range=d;v.got=amp;v.side=right;
  }
  function emit(buffer,tag,p,x,y,z,level,rate,cut,delay,loop=false,falloff=1.18){
    const src=ctx.createBufferSource(),gain=ctx.createGain(),pan=ctx.createPanner(),filter=ctx.createBiquadFilter();
    src.buffer=buffer;src.loop=loop;src.playbackRate.value=rate;
    // Distance and wall losses are evaluated together. Don't attenuate
    // twice inside the headphone spatializer.
    pan.panningModel=loop?'HRTF':'equalpower';pan.rolloffFactor=0;
    filter.type='lowpass';filter.Q.value=-.71;
    src.connect(gain);gain.connect(pan);pan.connect(filter);filter.connect(layer);
    const v={x,y,z,level,falloff,cut,src,gain,filter,pan,tag};
    spatial(v,p,true);
    voices.add(v);
    src.onended=()=>{
      voices.delete(v);src.disconnect();pan.disconnect();gain.disconnect();filter.disconnect();
    };
    src.start(now()+delay,loop?((serial++*.317)%2.73):0);
    return v;
  }
  function hit(p,id,x,y,z,ledge,i,speed,jump=false,delay=0){
    const kind=substance(x,z,ledge),n=ids.indexOf(id);
    const volume=mass[n]*(i%2?.887:1.07)*(jump?.227:.057+.071*speed);
    const variant=(++serial+i*7+n*13)%4;
    const rate=1.12-.109*mass[n]+(i%2?.059:-.026)+.065*sin(serial*37.428);
    const v=emit(buffers[kind][variant],kind,p,x,y,z,volume,rate,15700,delay);
    evidence.events++;
    evidence.types[kind]=(evidence.types[kind]||0)+1;
    evidence.last={id,kind,i,x,y,z,time:now()+delay,volume:v.got,side:v.side,jump};
  }
  function breath(p,id,n,lead,c,t,speed,track){
    const phase=t+1.899*n;
    const x=lead?p.x+.103*sin(p.yaw):c.root.position.x+.211*sin(c.root.rotation.y);
    const z=lead?p.z-.103*cos(p.yaw):c.root.position.z+.211*cos(c.root.rotation.y);
    const y=lead?p.eye+p.floor-.036:c.root.position.y+.258-.11*(c.root.userData.nest||0);
    const d=lead?0:Math.hypot(x-p.x,z-p.z);
    const gate=lead?.34:c.root.visible?1-step(.717,2.03,d):0;
    if(!track.hiss&&gate>.001){
      track.hiss=emit(buffers.air,'breath',p,x,y,z,0,.776+.084*n,1490,.007,true,2.21);
      evidence.breaths++;
    }
    const v=track.hiss;if(!v)return;
    const rib=cos(phase*2.221+.245*cos(phase*1.05));
    const inbreath=Math.max(0,rib),out=Math.max(0,-rib);
    v.x=x;v.y=y;v.z=z;
    v.level=(.028+.021*speed)*gate*(.046+.761*inbreath**2+.52*out**1.35);
    v.cut=952+1393*inbreath+381*speed;
    v.src.playbackRate.setTargetAtTime(.7+.037*n+.109*inbreath+.123*speed,now(),.062);
  }
  function tick(p,who,dt,time,jumping,animals,reading){
    const changed=former!==who;
    former=who;
    const t=now();
    if(reading!==idle){idle=reading;layer.gain.setTargetAtTime(reading?.163:1,t,.047)}
    for(let n=0;n<ids.length;n++){
      const id=ids[n],c=animals[id],lead=who===id;
      let a=tracks.get(id);
      if(!a){a={x:0,z:0,valid:false,pace:0,step:0,head:0,last:[0,0,0,0]};tracks.set(id,a)}
      const base=lead?p:c.root.position;
      const x=base.x,z=base.z,dist=Math.hypot(x-a.x,z-a.z);
      const speed=clamp(dist/(Math.max(.0001,dt)*1.59));
      const valid=lead||c.root.visible;
      const moving=valid&&a.valid&&!changed&&dist<.219&&dt>.00001;
      if(lead){
        if(!changed&&flight&&!jumping){
          evidence.landings++;
          for(let j=0;j<4;j++){
            const side=j<2?-.063:.063,fore=j%2?.162:-.116;
            hit(p,id,x+side*cos(p.yaw)+fore*sin(p.yaw),p.floor,z+side*sin(p.yaw)-fore*cos(p.yaw),p.ledge,j,0,true,j%2?(j>1?.019:0):(j>1?.092:.078));
          }
        }else if(moving&&!jumping&&!p.ledge&&dist>.00024){
          const trot=step(.688,.997,speed),arc=.397*(.581+.419*speed)*[.977,1.034,1][n];
          const last=a.pace;a.pace+=dist/arc;
          for(let i=0;i<4;i++){
            const offset=(i>=2?.5:0)+(i%2?.227+.255*trot:0);
            if(Math.floor(a.pace-offset)===Math.floor(last-offset))continue;
            const side=(i<2?-1:1)*.053,fore=(i%2?.154:-.114);
            const delay=(i%2?.001:.005)+.0013*sin(serial*27);
            hit(p,id,x+side*cos(p.yaw)+fore*sin(p.yaw),.013,z+side*sin(p.yaw)-fore*cos(p.yaw),null,i,speed,false,Math.max(0,delay));
          }
        }
      }else{
        for(let i=0;i<4;i++){
          const leg=c.legs[i].userData;
          if(moving&&a.last[i]>.0&&leg.swingArc===0&&speed>.04&&Math.hypot(p.x-x,p.z-z)<4.93){
            const pad=leg.target;
            hit(p,id,pad.x,pad.y+.009,pad.z,null,i,speed);
          }
          a.last[i]=leg.swingArc;
        }
      }
      breath(p,id,n,lead,c,time,jumping?0:speed,a);
      a.x=x;a.z=z;a.valid=valid;
    }
    // Subdued air through the sash; occasional radiator contraction
    // well away from the four beats, heard through the same walls.
    if(!breeze){
      breeze=emit(buffers.air,'window',p,.38,1.8,-5.49,0,.502,731,0,true,.23);
      nextTick=t+8.36;
    }
    breeze.level=.021+.013*sin(.576*time+1.57)+.004*sin(1.218*time);
    if(!reading&&t>nextTick){
      emit(buffers.tile[2],'radiator',p,.427,.346,-5.133,.123,.612,4126,0,false,.176);
      emit(buffers.boards[1],'radiator',p,.439,.363,-5.134,.048,.437,2536,.049,false,.176);
      nextTick=t+19.43+4.97*sin(.261*time);
    }
    flight=jumping;
    for(const v of voices)spatial(v,p);
    evidence.active=voices.size;
  }
  function reset(){
    for(let v of voices){
      try{v.gain.gain.setTargetAtTime(0,now(),.008);v.src.stop(now()+.052)}catch{}
    }
    breeze=null;voices.clear();tracks.clear();former='';flight=false;
    evidence.active=0;
  }
  return {tick,reset,evidence};
}
