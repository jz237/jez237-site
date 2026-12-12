import {v,key,gate,clamp,sat,PI,mix,smooth,cameraPose} from './base.js';
import {projectToWater} from './life.js';

export const chapters=[
 [0,'The weight of water'],[70,'The other side']
];
export const end=140;
export const cuts=[0,5,15,19.8,27,40,54,70,84,89.6,96.8,102,112,123,134];
export const clockText=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
export function daylight(t){return 1-smooth(354,412,t)+smooth(540,580,t)}
export function cues(w,t,e,day,film,instant){
 const {U,waves}=w;
 U.time.value=e;U.film.value=t;U.day.value=day;
 U.surge.value=gate(t,304,313,356,382);
 U.stars.value=gate(t,461,511,544,565);
 U.flash.value=.9*gate(t,345,348.89,349.61,353.3);
 U.glow.value=.31*gate(t,505,524,539,552);
 U.reveal.value=(1-smooth(5.62,13.91,t)+smooth(587,593,t))*film;
 U.accent.value=gate(t,2.4,4.31,4.58,5.91)*film;
 U.rippleClock.value=t-14.38;
 U.pearl.value=t-584.56;
 U.exposure.value=mix(1.14,.965,day);
 if(instant){waves.clear();w.lastTime=t-.0001}
 waves.update(e);
 for(const [at,pt,power] of [
    [4.07,[.13,-.952,.25],.063],[14.38,[-.21,.46,.79],.219],
    [98.65,[.54,.24,.84],.158],[549,[.11,.98,.04],.097]
 ]){
   if(w.lastTime<at&&t>=at||instant&&t>=at&&t-at<9.6)waves.strike(v(...pt).normalize(),power,e-(t-at));
 }
 w.lastTime=t;
}
export function frame(p,a,f=44,iris=0,focus=0,shift=0){
 return {pos:p,aim:a,fov:f,focus,iris,shift};
}
export function blend(p,q,s){
 if(s>=.999999)return q;
 if(s<=.000001)return p;
 return frame(p.pos.clone().lerp(q.pos,s),p.aim.clone().lerp(q.aim,s),mix(p.fov,q.fov,s),mix(p.iris,q.iris,s),mix(p.focus||p.pos.distanceTo(p.aim),q.focus||q.pos.distanceTo(q.aim),s),mix(p.shift||0,q.shift||0,s));
}
export function compose(s,aspect){
 const h=Math.tan(s.fov*PI/360);
 const portrait=clamp(1.24/aspect,1,1.95);
 s.fov=Math.min(103,Math.atan(h*portrait)*360/PI);
 s.shift=(s.shift||0)*smooth(.71,1.31,aspect);
 return s;
}
export function fly(t,rows,s=.83){
 let k=key(t,rows,s);return frame(v(...k.slice(0,3)),v(...k.slice(3,6)),k[6],k[7]||0,k[8]||0,k[9]||0);
}
export function cover(t,aspect,reduced){
 const vert=aspect<1.12;
 let a=.116+.091*Math.cos(t*.061),y=-3.03+.36*Math.sin(t*.091);
 if(reduced){a=.196;y=-3.15}
 const d=21.03;
 const pos=v(Math.sin(a)*d,y,d*Math.cos(a));
 if(vert){
   const fill=Math.min(.86*aspect,.485);
   const fov=Math.atan(.297/fill)*360/PI;
   let dy=-d*Math.tan(PI*fov/360)*.295;
   return frame(pos,v(0,dy,0),Math.min(99,fov),0,0,0);
 }
 return frame(pos,v(0,-.66,0),Math.max(43.42,2*Math.atan(.3/(.459*aspect))*180/PI),0,0,.356);
}
const hall=[
 [0,-.944,-6.066,3.346,-.53,-6.137,.965,32.3,.52,2.396,0],
 [2.8,-.287,-6.074,3.296,-.167,-6.142,.958,32,.28,2.34,0],
 [5.6,.492,-6.061,3.35,.171,-6.151,.98,32,.28,2.4,0],
 [7.6,1.02,-6.023,4.48,.395,-6.028,1.21,33,.217,3.3,0],
 [9.7,1.77,-5.756,8.67,.39,-4.84,1.1,39,.072,6,0],
 [12.8,2.67,-4.43,17.76,.14,-1.62,.29,43.81,.02,14,-.04],
 [16.6,2.98,-3.33,21.61,.0,-.39,0,44.5,0,17,-.11],
 [19.8,3.16,-2.98,21.94,.0,.19,0,44.7,0,17,-.173],
 [22.1,3.33,-2.78,21.86,.0,.86,0,44.9,0,17,-.18],
 [26,3.32,-2.73,21.26,.0,.12,0,45.1,0,17,-.092],
 [31,2.15,-2.39,19.86,-.19,-.56,0,45,0,17,.01],
 [39,-1.96,-1.91,14.82,-.76,-.63,.74,45,.037,11,.046],
 [47,-6.03,-1.56,9.74,-1.12,.318,1.53,49,.04,8,0],
 [53,-7.96,-.53,6.41,-1.08,.29,1.19,48,.08,6.9,0],
 [58,-6.26,-.09,7.31,.13,-.27,2.34,49,.14,6.4,0],
 [64,-3.05,-.74,8.89,.202,-.49,3.66,42,.17,5.38,0],
 [70,-.64,-.49,9.14,.21,-.29,4.83,37,.219,4.21,0],
 [76,.352,-.098,8.159,.41,-.29,5.2,32,.285,2.92,0],
 [83,.818,-.082,6.853,.856,-.134,5.395,29.6,.51,1.53,0],
 [87,.958,-.147,6.456,.981,-.127,5.32,28.35,.71,1.11,0],
 [90,1.01,-.149,6.302,1,-.153,5.23,28.2,.71,1.047,0],
 [94,1.14,-.143,6.172,.862,-.13,5.08,29.1,.623,1.12,0],
 [97,1.11,-.117,6.066,.731,-.261,5.038,28.5,.51,1.134,0],
 [100,.888,-.212,5.926,.556,-.51,4.72,31,.31,1.29,0],
 [104,.245,-.427,5.348,.265,-.712,4.22,36,.347,1.17,0],
 [109,-.878,-.926,4.387,-.171,-.989,3.714,38,.457,1.053,0],
 [114,-1.52,-1.17,3.44,-.52,-1.33,3.417,39,.49,1.01,0],
 [118,-1.67,-1.65,2.822,-.731,-1.41,3.46,41,.289,1.23,0],
 [122,-1.455,-1.885,2.51,-.981,-1.27,3.65,48,.19,1.46,0],
 [126,-.92,-2.11,2.192,-1.26,-.844,4.22,59,.08,2.7,0],
 [130,-.601,-2.16,2.044,-1.24,-.61,4.74,64,.039,3.142,0],
 [134,-.776,-2.15,2.16,-.319,-1.184,4.11,55,.081,2.64,0],
 [137,-1.039,-2.25,2.74,.117,-1.84,3.22,48,.132,1.32,0],
 [140,-.832,-2.16,3.548,.321,-2.025,2.814,46,.149,1.48,0]
];
export function director(w,t,aspect){
 const s=fly(t,hall,.97);
 if(t>61&&t<136){
    let lock=gate(t,61,72,117,127);
    const a=projectToWater(w.life.copper.p,s.pos);
    s.aim.lerp(a,lock*.87);
    s.focus=mix(s.focus,s.pos.distanceTo(a),lock);
 }
 return compose(s,aspect);
}
export function drifting(e,aspect){
 const a=e*.042+.1*Math.sin(.21*e),outer=.5+.5*Math.cos(e*.055);
 let d=8.41+11.*outer;
 return compose(frame(v(Math.sin(a)*d,-1.2-1.6*Math.cos(.087*e),Math.cos(a)*d),v(0,-.43+.54*Math.sin(.102*e),0),46),aspect);
}
