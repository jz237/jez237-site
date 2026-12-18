// Hash exact pose, velocity and rotation samples across story and ambient time.
import {createHash} from 'node:crypto';
const output=createHash('sha256'),buffer=new Float64Array(10*L.all.length);
const frames=+(process.env.SAMPLES||150),dt=1/40;
for(const t0 of [183.61,121,320,506,190,331.6,152,15.8]){
 w.roam=+(t0===121||t0===190||t0===152);
 const start=performance.now();
 for(let step=0;step<frames;step++){
   const t=t0+dt*step,story=w.roam?t0:t;
   w.U.time.value=t;w.U.film.value=story;
   w.U.day.value=daylight(story);w.U.moon.value=+(t>400);
   w.garden.sway.cycle(t,!step);L.update(story,t,dt,!step,!w.roam);
   let j=0;
   for(const f of L.all){
     f.p.toArray(buffer,j);f.vel.toArray(buffer,j+3);f.q.toArray(buffer,j+6);j+=10;
   }
   if(!buffer.every(Number.isFinite))throw Error('Nonfinite at '+t);
   output.update(buffer);
 }
 console.log(t0,((performance.now()-start)/frames).toFixed(3));
}
console.log(L.all.length,output.digest('hex'));
