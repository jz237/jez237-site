import {octopus} from './octopus.js';
import {manta} from './manta.js';
import {spawning} from './spawn.js';

export function encounters(w,local){
 const den=octopus(w,local);
 const ray=manta(w),spawn=spawning(w);
 return {den,ray,spawn,
   prepare(sky,dt,instant,free){ray.update(dt,instant,free);spawn.update(sky,dt,instant,free)},
   update(t,e,dt,instant,free){
     den.update(e,dt,instant,free);
   },
   touch(p,amount,drag){den.disturb(p,amount,drag)},
   snapshot(){return [...den.snapshot(),ray.age,spawn.age]},
   recall(list,sky){den.recall(list);ray.pose(list[8]>=0&&list[8]<31?list[8]:-83);spawn.recall(list[9]??-1,sky)}
 };
}
