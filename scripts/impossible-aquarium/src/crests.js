import {v,up} from './base.js';
// Unit direction, first event, interval, duration, size and throw. These
// are attached to the water, independent of the observer or their view.
export const shoulder={direction:[.94,.273,.167],start:15.34,cycle:20.27,duration:5.381};
export const sites=[
 [-.841,.287,.464,-1.737,22.82,5.391,.109,.654],
 [...shoulder.direction,shoulder.start,shoulder.cycle,shoulder.duration,.104,.622],
 [-.402,.82,.451,17.68,24.48,4.87,.067,.441],
 [-.848,-.47,.333,20.026,19.711,4.96,.093,.528],
 [.589,.757,.285,22.497,18.361,5.404,.082,.473],
 [.911,-.323,.179,25.49,21.62,5.497,.083,.595],
 [-.711,.566,.395,28.132,23.813,5.74,.099,.572],
 [-.434,.124,.896,39.22,17.44,5.09,.082,.457],
 [.203,.73,-.67,4.27,17.73,5.391,.091,.474],
 [.704,-.230,-.63,8.,20.71,4.62,.088,.465],
 [-.863,-.213,-.49,1.446,17.5,4.862,.101,.594],
 [.061,-.673,-.727,9.118,16.31,4.42,.073,.481],
 [.768,.453,-.461,12.63,18.76,5.173,.083,.531],
 [-.563,.308,-.769,4.16,16.7,4.616,.082,.492],
 // A smaller crest reaches the flank a little below the main one.
 [.951,.213,.194,25.24,shoulder.cycle,3.65,.054,.363]
].map(([x,y,z,start,cycle,length,r,h],i)=>{
 const n=v(x,y,z).normalize(),a=v().crossVectors(up,n).normalize(),b=v().crossVectors(n,a);
 return {n,a,b,start,cycle,length,r,h,i};
});

// The same spot cannot shed a second tip while a swell is forming
// or collapsing. A stroke on that swell still adds a pressure wave.
// Use the event time so seeking across a recorded cue gives the same result.
export function breaking(n,t){
 for(const site of sites){
   if(site.n.dot(n)<=.9971)continue;
   const offset=t-site.start;
   const elapsed=offset-site.cycle*Math.floor(offset/site.cycle);
   if(elapsed<site.length*.834||elapsed>site.cycle-1.671)return true;
 }
 return false;
}
