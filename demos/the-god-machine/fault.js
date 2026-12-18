// Lost time returns as a pressure front. The disturbance holds the local
// clock at full extension, then gives the second back over several beats.
import {smooth} from './atelier.js?v=70'
export const returns=[6.57,25.61,66.3,114.51,169.27,205.37,247.16,291.19,323.67,397.34,466.43,530.8]
export function pressure(t){
 for(let i=0;i<returns.length;i++){
  const lag=t-returns[i]
  if(lag>=-1.3&&lag<8){
   const delay=Math.max(0,Math.min(1.31,lag+.4))
   const pause=delay<.31?delay**2/(2*.31):delay<1?delay-.155:1-(1.31-delay)**2/.62
   return {lag,delay:pause*(1-smooth(lag,1.24,8)),sign:i%2?1:-1}
  }
 }
 return {lag:-100,delay:0,sign:1}
}
