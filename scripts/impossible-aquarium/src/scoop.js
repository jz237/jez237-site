// A diamond goby scoops, closes, sorts, expels through the opercula,
// then searches for the next patch of sand. Vary both the pause and
// the length of the stroke without continually resetting a phase.
import {gate} from './base.js';
const period=2.963;
export function mouthful(i){
 return period*i+.391*Math.sin(1.17*i+.6)+.263*Math.sin(2.08*i-1.81)+.212*Math.sin(i*.621);
}
export function preceding(e){
 let i=Math.floor(e/period);
 if(mouthful(i)>e)i--;
 else if(mouthful(i+1)<=e)i++;
 return i;
}
export function scoopAt(e){
 let i=preceding(e),t=e-mouthful(i);
 const elapsed=t,next=e-mouthful(i+1);
 if(t>-next){t=next;i++}
 const pace=.935+.121*Math.cos(i*1.59)+.047*Math.sin(.317*i);
 const h=t*pace;
 const dig=gate(h,-.734,-.117,.044,.602);
 const open=gate(h,-.443,-.067,.014,.274);
 const fill=gate(h,-.138,.127,.224,.819);
 const blow=gate(t,.124,.238,.678,.932)*(.786+.214*Math.cos(16.71*t+.181*i));
 const rear=gate(elapsed,.147,.55,.77,1.217);
 return {dig,open,fill,blow,rear};
}
// A shallow saddle between ripples. Keep the clear strip, scattered
// grains and the lip's path on the same patch of sand.
export const bedSite={x:-.083,z:1.613};
export const bedTrace=x=>bedSite.z-.218*(x-bedSite.x);
export function aimAt(e){
 return .243+.235*Math.cos(e*.376)+.092*Math.sin(1.088*e+.119);
}
export function rollAt(e){
 return .026*Math.sin(1.32*e+21.08)+.014*Math.cos(e*.46);
}
export function sit(f,e){
 const {open,fill,blow,rear}=scoopAt(e);
 f.uniforms.scoop.value.set(open,fill,blow,rear);
}
