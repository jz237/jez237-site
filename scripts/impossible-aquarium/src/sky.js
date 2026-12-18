// The clock belongs to the visitor. No location, timezone database or network.
// The gallery has a single skylight. Slide the projected beam across the stair,
// sphere and opposite wall while keeping the source within that opening.
import {v,smooth,gate,mix,clamp} from './base.js';

export const timeText=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(Math.floor(m%60)).padStart(2,'0');
export function parseHour(text){
 if(!/^([01]?\d|2[0-3]):[0-5]\d$/.test(text))return null;
 let [h,m]=text.split(':').map(Number);return h*60+m;
}
export function lightAt(minutes){
 const h=minutes/60;
 const dawn=gate(h,5.03,6.2,7.02,9.42);
 const sunset=gate(h,15.23,17.69,18.38,19.67);
 const day=gate(h,5.13,7.6,17.03,19.79);
 const moon=1.-gate(h,4.58,5.92,19.11,20.41);
 const transit=Math.sin((h-12)*Math.PI/12);
 const arc=Math.cos((h-12)*Math.PI/6);
 const high=gate(h,6.63,10.68,11.06,14.27);
 return {day,amber:Math.max(.79*dawn,sunset),moon,
    sun:v(-.503-.222*transit+.123*high,1,-.282+.146*arc-.054*transit+.074*high).normalize()};
}

export function observatory(app){
 const {w}=app,U=w.U,studio=U.sun.value.clone();
 let mode='film',minutes=1080,local=0,fromDrift=false;
 function use(choice,time,auto=false){
   mode=choice;fromDrift=auto;
   if(choice==='set'&&Number.isFinite(time))minutes=clamp(time,0,1439);
   if(choice!=='manual')app.manual=null;
 }
 function sample(filmLight,dt,instant,dusk=0,blueHour=0){
   let date=new Date();
   local=date.getHours()*60+date.getMinutes()+(date.getSeconds()+date.getMilliseconds()*.001)/60;
   const timed=mode==='set'||mode==='local';
   const light=timed?lightAt(mode==='local'?local:minutes):null;
   const day=app.manual??light?.day??filmLight;
   const k=instant?1:1-Math.exp(-3.6*dt);
   U.amber.value=mix(U.amber.value,light?.amber??.42*dusk-.34*blueHour,k);
   U.moon.value=mix(U.moon.value,light?.moon??(mode==='manual'?.69*(1-smooth(.004,.17,day)):.31*dusk+.416*blueHour),k);
   U.sun.value.lerp(light?.sun||studio,k).normalize();
   return mix(U.day.value,day,k);
 }
 function apply(){
   // The same depth cue that hides the sleeping reef in the film stays
   // readable under a little moonlight when left running overnight.
   const k=U.moon.value;
   U.stars.value=Math.max(U.stars.value,.44*k);
   U.exposure.value*=1+.08*U.amber.value+.24*k;
 }
 return {sample,apply,use,
    drift(){use('local',null,true)},
    film(){if(fromDrift)use('film')},
    get mode(){return mode}, get minutes(){return mode==='set'?minutes:local},
    get local(){return local}
 };
}
