// Close passages for the long cut. Every lens looks into the live scene.
import {Ray} from 'three';
import {v,up,PI,TAU,clamp,mix,gate,smooth,key} from './base.js';
import {frame,channel} from './film.js';
import {shotAt,storyTime} from './programme.js';
import {stations,closeUp} from './closeups.js';
import {sitePose} from './returns.js';
import {toWorld} from './lair.js';

const translated={shoulder:'copperband',sieve:'goby',siphon:'clam',spines:'urchin',
 rhinophores:'mantle',bulbs:'anemone'};
const midwater=new Set(['dayChannel','wash','sand','burrow','canopy','school','rear','turnIn','lamps',
 'lanterns','moonRise','moonFloor','waterSky','cardinals','cloud','nightBack','steps','blackwater']);
// Parts of the established channel path, cut from opposite banks.
// The first two numbers give the distance along the camera rail.
const rails={
 dayChannel:[183,213],wash:[216,232],burrow:[251,275],canopy:[287,314],
 rear:[317,343],moonRise:[358,395],steps:[435,456]
};
const events={mantle:7.2,lace:6.7,shelves:4.5,spirals:7.9};
const stillFrame=(x,a,f,iris,aspect,fit=1.24)=>{
 const pos=v(...x),aim=v(...a);
 return fitted(pos,aim,f,iris,aspect,fit);
};
function fitted(pos,aim,f,iris,aspect,fit=1.22){
 const scale=clamp(fit/aspect,1,2.34);
 const angle=clamp(Math.atan(Math.tan(f*PI/360)*scale)*360/PI,11,108);
 return frame(pos,aim,angle,iris,pos.distanceTo(aim));
}
function push(p,k,pan=0,vertical=0){
 const dir=p.aim.clone().sub(p.pos),l=dir.length();
 const side=v().crossVectors(dir,up).normalize();
 const rise=v().crossVectors(side,dir).normalize();
 p.pos.addScaledVector(dir,k).addScaledVector(side,l*pan).addScaledVector(rise,l*vertical);
 p.focus=(p.focus||l)*p.pos.distanceTo(p.aim)/l;
 return p;
}
function sight(p,mark,amount){
 p.aim.lerp(mark,amount);
 p.focus=p.pos.distanceTo(p.aim);return p;
}
// A close lens rides beside an animal. Changes in the shape of the
// animal are independent of the lens. Focus follows the actual flank.
function portrait(w,f,id,s,aspect){
 const l=f.size;
 if(id==='rostrum'){
   // A pass from the right shoulder into profile. The camera moves
   // through the water at a different speed than the black tang.
   const off=v(.672-1.056*s,.207-.267*s,1.713-.421*s).multiplyScalar(l);
   const eye=f.p.clone().add(off);
   const aim=f.p.clone().add(v(.176-.244*s,.024-.053*s,0).multiplyScalar(l));
   return fitted(eye,aim,42.11-3.03*s,.207,aspect,1.234);
 }
 if(id==='shoulder'){
   // Hold the horizon. The copperband changes heading under the lens.
   const rise=gate(s,.02,.353,.448,.936);
   const eye=v(.557+.688*s,.249+.599*rise,-.439+.654*s).multiplyScalar(l).add(f.p);
   const aim=f.p.clone().addScaledVector(f.heading,l*(.189-.223*s));
   return fitted(eye,aim,mix(48,42,s),.224-.106*s,aspect,1.254);
 }
 const eye=v(mix(.218,.384,s),.192,mix(.702,.417,s));
 const aim=v(mix(.235,.291,s),-.022,.034-.018*s);
 for(const p of [eye,aim])p.multiplyScalar(l).applyQuaternion(f.q).add(f.p);
 // The eye sees past the mouth and the sifted grains. A ridge of
 // moving sand can be higher than the stone under the fish.
 eye.y=Math.max(eye.y,w.reef.sandTop(eye.x,eye.z)+.046);
 return fitted(eye,aim,42.71,.219-.105*s,aspect,1.287);
}
const shelter={
 cleft:[[.724,.183,1.496],[.48,.136,1.08],[-.039,-.207,.114],49,42],
 eye:[[.425,.15,.864],[.292,.12,.73],[-.024,-.161,.17],32,27],
 mantleChange:[[-.207,.274,.917],[.17,.192,.972],[-.018,-.122,.146],37,34],
 suckers:[[.41,.015,.973],[.37,-.006,.87],[-.042,-.385,.207],33,27],
 outside:[[-.471,-.28,1.01],[-.172,-.071,1.296],[-.035,-.275,.16],42,48],
 pupil:[[.241,.041,.583],[.109,.139,.688],[.041,-.048,.235],18.91,24.1],
 vanish:[[.036,.116,.824],[-.714,.224,1.319],[-.084,-.174,.063],34,56]
};
function lair(id,s,aspect,age){
 const [from,to,mark,wide,tight]=shelter[id];
 const aim=toWorld(...mark);
 if(id==='pupil'){
   const slip=smooth(6.4,17.26,age);
   aim.lerp(toWorld(-.028,-.052,-.049),slip);
 }else if(id==='vanish')aim.lerp(toWorld(-.889,-.191,.43),s);
 return fitted(toWorld(...from).lerp(toWorld(...to),s),aim,mix(wide,tight,s),.173,aspect);
}
const skyway={
 moonFloor:[[7.263,-6.029,4.61],[3.787,-5.674,3.297],[1.428,-5.45,.28],64,53],
 waterSky:[[2.283,.317,4.427],[.092,2.716,4.172],[.286,5.274,2.214],69,78],
 turnIn:[[-.14,.68,-4.37],[.48,.89,-3.98],[.65,-.814,-1.419],63,50],
 stream:[[.178,.871,1.11],[.025,.816,1.136],[-1.411,.671,-.486],35,28],
 lift:[[.367,1.298,1.445],[.306,1.839,1.319],[-1.371,1.668,-.163],45,56],
 cloud:[[-.4,2.117,1.54],[.59,2.73,.972],[-.982,3.729,-.255],56,67],
 shoal:[[-.12,3.04,-1.45],[-.54,3.879,-.345],[-.18,2.851,1.958],63,72],
 nightBack:[[-.42,2.319,1.927],[-.642,1.048,3.66],[-1.31,-.805,-.264],63,56]
};
function surface(id,s,aspect){
 const [from,to,mark,wide,tight]=skyway[id];
 const pos=v(...from).lerp(v(...to),s);
 return fitted(pos,v(...mark),mix(wide,tight,s),.045,aspect,1.031);
}
// A few centimetres on the living wall, revisited at different scales.
function reefLens(id,s,aspect){
 switch(id){
   case 'colours':return push(stillFrame([-.414571,-3.377648,1.530038],[-.601803,-3.339205,1.64537],44,.237,aspect),-.436+.391*s,.059-.178*s);
   case 'tentacles':return push(stillFrame([1.834205,-1.105331,-.675033],[1.891251,-1.142286,-.497046],42,.326,aspect),-.061-.436*s,-.142+.123*s,-.136*s);
   case 'brood':return push(stillFrame([-.438057,.474643,.663225],[-.866175,.239179,.350699],46,.207,aspect),-.648+.526*s,-.17+.167*s,.074*s);
   case 'spawn':return push(stillFrame([-.525421,.40665,-.249227],[-.741002,.357374,.006391],43,.229,aspect),-.429+.42*s,-.17+.149*s,.047*s);
   case 'apron':return push(stillFrame([.141,-1.913,.416],[-.463,-2.729,.088],52,.071,aspect),.17*s,.141*s,.031*s);
   case 'garden':return push(stillFrame([.55,-.383,-.082],[-.334,-1.243,-.344],62,.073,aspect),.213*s,.132*s);
   case 'terrace':return push(stillFrame([-.469032,-1.524561,-.704907],[-.456398,-1.591625,-.624018],43,.415,aspect),-.08-.746*s,.1-.28*s);
   case 'sand':return stillFrame([-.118+.262*s,-3.323+.147*s,2.471-.214*s],[.422-.323*s,-3.485,1.791-.463*s],48-3*s,.183,aspect,1.071);
   case 'lanterns':return push(stillFrame([.14,-2.61,3.36],[.12,-2.37,1.92],37,.168,aspect),.11*s,.093*s);
 }
}


// The two catches and the crest are tied to a particular phase of
// the current. Enter those shots at their filmed time after an excursion.
// The clock keeps running if the visitor pauses to look around.
const match=new Set(['school','vault','blackwater','anthias','cardinals','crown','clam','siphon','spines','urchin','anemone','offering','pair','bulbs','drop','carrier','lamps','lanterns','pink']);
export function passage(app){
 const w=app.w,U=w.U;
 let part=null,study,slot=null,previous=-1,since=-100,reacted=false,lastMode='',offset=0;
 function cue(t,e,mode,instant){
   const active=!app.study&&app.note==null&&!app.intro&&(mode==='play'||mode==='pause'&&!app.custom);
   const p=active?shotAt(t):null;
   const id=p?.id||'',age=p?t-p.at:0;
   const change=p!==part;
   const hold=app.reduced&&id==='manta'&&age>=12.37&&previous<1034.37;
   const cut=active&&(change||hold)&&!instant&&mode==='play'&&lastMode==='play'&&t>previous&&t-previous<.5;
   if(cut){
     // The viewer has already seen the outgoing frame. Include the
     // first interval of the transition in the new one, even at 60 Hz.
     w.captureView(app.pose);
     since=t-Math.min(1/60,t-previous);
   }
   if(change||instant){
     if(!cut)since=-100;
     offset=match.has(id)?t-e-(id==='vault'?10.97:0):0;
     slot=translated[id]||id;
     study=Object.hasOwn(stations,slot)?closeUp({w,e:e+offset-age},slot,true,true):null;
     reacted=false;
   }
   part=p;previous=t;lastMode=mode;
   if(!active)since=-100;
   const dissolve=1.-smooth(since,since+(app.reduced?.934:.51),t);
   if(!p)return {change,story:storyTime(t),clock:e,dissolve};
   const span=p.until-p.at;
   const clock=e+offset;
   const story=id==='shoulder'?84.85+age:id==='lanterns'||id==='lamps'?174.94:id==='vault'?459:
     study?.cue(clock)??(t>=1240?459:156);
   const night=t>=1240;
   const opening=gate(t,1240,1264,1644,1660);
   const sun=night?(.089+.077*gate(t,1301,1305,1337,1341)+.07*gate(t,1455,1459,1480,1484))*opening:1.;
   const moon=night?gate(t,1240,1248.62,1644,1660):0;
   const rest=midwater.has(id)?1:0;
   return {id,slot,age,span,clock,story,change,dissolve,sun,moon,rest};
 }
 function before(r,t,instant){
   const {id,age,clock}=r;
   w.fanTime=id==='crown'?age:null;
   if(!id)return;
   if(id==='cardinals')U.exposure.value*=1.56;
   if(id==='manta')w.encounters.ray.pose(age);
   if(id==='drop')U.rippleClock.value+=age;
   if(t>=1498&&t<1654)w.encounters.spawn.set(t-1498);
   // A pulse through one branch of the reef. No synthetic pointer
   // event and no entry in the visitor's own remembered strokes.
   const when=events[id];
   if(when!=null&&!reacted&&age>=when){
      reacted=true;
      if(age-when<.32&&!instant){
        if(id==='spirals'){
           w.garden.spirals.touch(w.garden.spirals.colonies[1].bases[1].centre,clock,.46);
        }else if(id==='mantle'){
           const a=w.doris.anchors[0];
           const point=a.pos.clone().addScaledVector(a.up,.0054);
           const origin=w.camera.position;
           w.doris.touch(new Ray(origin,point.clone().sub(origin).normalize()),point,clock,.354);
        }else{
           w.garden.sway.touch(app.pose.aim,clock,.481);
        }
      }
   }
 }
 function camera(r,t,aspect,dt){
   const {id,clock,age,span}=r;
   const reduced=app.reduced;
   const s=reduced?.503:smooth(0,span,age);
   if(rails[id]){
      const [start,finish]=rails[id];
      return channel(w,mix(start,finish,s),aspect);
   }
   if(shelter[id])return lair(id,s,aspect,reduced?9.4:age);
   if(skyway[id])return surface(id,s,aspect);
   if(id==='school'){
     // Take the outside of the curve. Follow the first ranks around
     // the reef, let them past and drift even with the last arrivals.
     const k=reduced?.5:age/span;
     const u=3.668+2.831*k;
     const c=Math.cos(u),d=Math.sin(u);
     const r=4.584-.655*Math.sin(PI*k);
     const pos=v(d*r,1.878+.852*s-.28*Math.sin(TAU*k),c*r);
     const aim=v(d*2.82,2.501+.487*Math.sin((k-.261)*TAU),c*2.82);
     return fitted(pos,aim,46+12*s,.071,aspect,1.15);
   }
   if(id==='blackwater'){
     const [pos,aim,f,iris,fit]=w.jellies.view(clock,s);
     return fitted(pos,aim,f,iris,aspect,fit);
   }
   if(id==='clam'||id==='siphon'||id==='urchin'||id==='spines'){
     const [pos,aim,f,iris,fit]=w.benthos.view(id,s);
     return fitted(pos,aim,f,iris,aspect,fit);
   }
   if(id==='rostrum')return portrait(w,w.life.black,id,s,aspect);
   if(id==='shoulder'||id==='sieve')return portrait(w,id==='shoulder'?w.life.copper:w.life.goby,id,s,aspect);
   if(id==='anthias'||id==='cardinals'){
     // Cross the current at right angles to the group. Individual
     // fish lead the cut in and out of the focal plane.
     if(id==='anthias')return stillFrame([-2.83+.93*s,1.019+.311*s,2.87-.322*s],[-2.456+.387*s,1.095,1.68],43-4*s,.149,aspect,1.17);
     const shoal=w.life.groups.find(g=>g.kind===6).swimmers;
     const aim=v();
     for(const swimmer of shoal)aim.addScaledVector(swimmer.p,1/shoal.length);
     aim.lerp(v(-1.24,-2.318,1.257),reduced?1:.575);
     const eye=v(-.308-.251*s,-2.428+.16*s,1.678-.557*s);
     return fitted(eye,aim,39-2*s,.187,aspect,1.108);
   }
   if(id==='carrier'){
     const aim=w.visitors.carrier.track(clock+.34);
     const pos=aim.clone().add(v(.233+.084*s,.319-.112*s,.293-.419*s));
     pos.y=Math.max(pos.y,w.reef.sandTop(pos.x,pos.z)+.076);
     return fitted(pos,aim,36.6-.39*s,.192,aspect,1.138);
   }
   if(id==='lamps'){
     // Retreat through the cleft as the organs under their eyes light
     // up. Hold the camera still for the shoal's second pass.
     if(reduced)return stillFrame([.072,-2.67,3.147],[.342,-2.368,.872],50,.063,aspect);
     const a=key(age,[
       [0,.04,-2.447,.714,.178,-2.914,2.222,52],
       [3,-.074,-2.46,.453,.281,-2.789,1.88,44],
       [6,.044,-2.477,-.038,.416,-2.542,1.13,40],
       [9,.12,-2.392,-.732,.48,-2.25,.286,39],
       [12,.213,-2.254,-1.437,.53,-2.027,-.29,40],
       [15,.334,-2.194,-1.697,.473,-1.941,-.39,44],
       [18,.418,-2.18,-1.581,.359,-2.069,.04,42]
     ],.893);
     return fitted(v(...a.slice(0,3)),v(...a.slice(3,6)),a[6],.102,aspect);
   }
   if(id==='crown'||id==='vault'){
     const p=sitePose(w,id,aspect);
     if(id==='crown'){
       const tip=w.visitors.shy.tip;
       if(reduced)return p;
       const k=smooth(0,12.3,age),q=smooth(13.7,29.69,age);
       const eye=tip.clone().add(v(-.303+.201*k+.219*q,.169+.014*k+.081*q,-.355+.221*k-.184*q));
       const emerge=gate(age,11.89,12.39,14.896,21.34);
       const aim=tip.clone().add(v(-.012+.017*s,.042-.036*emerge,-.044+.036*emerge));
       return fitted(eye,aim,38+4*k-5*q,.284,aspect,1.061);
     }
     // Move under the lower valve, close in before the tentacles
     // retract and follow the bright lip back out of the shell.
     const reach=reduced?.56:smooth(0,11.26,age),ease=reduced?0:smooth(13.28,24,age);
     return push(p,.331*reach-.123*ease,.27-.324*reach-.228*ease,.071-.195*reach+.256*ease);
   }
   if(id==='manta')return w.encounters.ray.view(reduced?(age<12.37?3.39:18.9):age,aspect);
   if(id==='pink'){
     const aim=w.encounters.spawn.drift(t-1498,clock);
     const dir=v(.874,-.115,.677).lerp(v(.673,-.462,1.011),s);
     const pos=aim.clone().addScaledVector(dir,.305+.518*s);
     return fitted(pos,aim,mix(27,41,s),.247-.132*s,aspect,1.141);
   }
   if(study){
     const p=study.view(aspect,clock,dt,reduced);
     switch(id){
       case 'graze':case 'probe':return push(p,.205*s,-.083*s,.035*s);
       case 'wall':{
         const n=s;
         p.pos.lerp(v(.633,-.269,-.149),n);
         p.aim.lerp(v(-.421,-1.05,-.267),n);
         p.fov*=1.-.158*n;p.iris=.051+.043*n;
         p.focus=p.pos.distanceTo(p.aim);return p;
       }
       case 'fan':{
         p.pos.lerp(v(1.192,-.251,-.062),s);p.aim.lerp(v(1.069,-.352,-.182),s);
         p.focus=p.pos.distanceTo(p.aim);p.fov*=1.-.116*s;return p;
       }
       case 'shelves':return push(p,.071*s,-.031*s);
       case 'lace':return push(p,.079*s,.091*s,.023*s);
       case 'torch':return push(p,.315*s,.071*s);
       case 'spirals':return push(p,.173*s,-.146*s,.062*s);
       case 'anemone':{
         const F=w.hosts.frame;
         return fitted(F(v(),.49-.269*s,.156-.084*s,.788-.087*s),
           F(v(),.095-.046*s,.091-.076*s,.203+.048*s),52-8*s,.121,aspect,1.042);
       }
       case 'bulbs':{
         const F=w.hosts.frame;
         const eye=F(v(),-.493+.149*s,.03-.183*s,.423+.017*s);
         const aim=F(v(),-.049-.026*s,.066-.122*s,.196);
         return fitted(eye,aim,37-.41*s,.244,aspect,1.04);
       }
       case 'rhinophores':{
          p.fov*=.68-.21*s;
          // Follow the foot, independently of the last level of detail.
          const nose=w.doris.ledge.point(v(),w.doris.step+24.15,12.2);
          return sight(p,nose,.47+.34*s);
       }
       case 'silver':case 'yellow':case 'goby':return push(p,.171*s,-.09*s,.22*s);
       case 'drop':return push(p,-.33+.27*s,.137-.08*s);
     }
     return p;
   }
   return reefLens(id,s,aspect);
 }
 return {cue,before,camera};
}
