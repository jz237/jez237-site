// Check volume from r^3 dΩ/3, the lowest height above the basalt,
// and apparent departure from a polished sphere over a day and the film.
import {reservoir} from './src/water.js';
import {beads} from './src/beads.js';
import {altitude} from './src/surface.js';
import {cues} from './src/film.js';
const {U}=w,update=beads(U,new T.Group()),waves=reservoir(U);
const film=!!process.env.FILM,touch=!!process.env.TOUCH,free=!!process.env.RAW;
w.waves=waves;w.refreshSurface=update;w.lastTime=-1;
const n=Number(process.env.N)||1507;
const bins=Number(process.env.BINS)||900;
const length=Number(process.env.DURATION)||600;
const e=Array.from({length:n},(_,j)=>{
 // Rotate the integration grid away from the pressure samples.
 const h=(2*j+1)/n-1,r=Math.sqrt(1.-h*h),a=j*2.3999632297286535+1.4729;
 return v(Math.cos(a)*r,h,Math.sin(a)*r);
});
let deepest=1,zenith=-1,lo=1e4,hi=-1e4,mean=0,best=1.,worst=0,floor=1,jump=0,err=0,blur=0;
const values=[];
for(let k=0;k<=bins;k++){
 const t=k*length/bins;
 if(film)cues(w,t,t,daylight(t),1,false);
 else{
   waves.update(t);U.time.value=t;
   if(touch&&k%4===0)waves.strike(e[(k*731+431)%n],.219);
   update();
 }
 if(free)U.compensation.value=0;
 let sum=0,sq=0;
 for(const p of e){
   const d=altitude(U,p);
   const r=6+d;sum+=r*r*r;
   floor=Math.min(floor,6.19+p.y*r);
   deepest=Math.min(deepest,d);zenith=Math.max(zenith,d);
   sq+=d*d;
 }
 const power=Math.sqrt(sq/n);
 best=Math.min(best,power);worst=Math.max(worst,power);
 const diff=100*(sum/(n*216)-1.);
 mean+=diff;lo=Math.min(lo,diff);hi=Math.max(hi,diff);
 if(k)jump=Math.max(jump,Math.abs(diff-values[k-1]));
 values.push(diff);
}
mean/=bins+1;
for(const q of values){err+=q*q;blur+=(q-mean)*(q-mean)}
const result={length,bins,n,film,touch,free,deepest,zenith,floor,best,worst,mean,lo,hi,jump,rms:Math.sqrt(err/values.length),jitter:Math.sqrt(blur/values.length)};
console.log(JSON.stringify(result));
if(!Number.isFinite(result.rms)||floor<=0||!free&&Math.max(-lo,hi)>.16)process.exitCode=1;
