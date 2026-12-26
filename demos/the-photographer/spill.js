import {random} from './grain.js';
// Coordinates on the 2112 × 1510 mount, the tilt and compression of
// the ring, then the depth of its centre and its half-thickness.
export const spill=[1878,805,386,.37,.81,13.47,3.46];
export const west=[111,485,299,.19,.87,12.42,2.62];
const rnd=random(2038),tau=Math.PI*2;
export const shoreline=Array.from({length:512},(_,j)=>{
 const t=tau*j/512;
 const mark=1+.123*Math.sin(3*t+2.31)+.082*Math.cos(6*t-.8)+.044*Math.sin(9*t+3.77);
 const fleck=.018*Math.cos(17*t+1.9)+.011*Math.cos(33*t+.87)+.007*Math.sin(59*t);
 return [t,mark+fleck+.013*(rnd()-.5),Math.sin(7*t+2.31),rnd()]
});
export const silverline=Array.from({length:512},(_,j)=>{
 const t=tau*j/512;
 const mark=1+.127*Math.cos(3*t-.63)+.071*Math.sin(5*t+.42)+.053*Math.cos(11*t);
 const fleck=.023*Math.sin(19*t+2.61)+.017*Math.cos(27*t+.6)+.009*Math.sin(67*t);
 return [t,mark+fleck+.015*(rnd()-.5),Math.sin(7*t+1.47),rnd()]
});
