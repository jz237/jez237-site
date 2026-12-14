// The original story has its own 600-second clock. This cut adds two
// passages at edits in that story. The animals still move in real seconds.
const selected=new URLSearchParams(globalThis.location?.search||'').get('cut');
export const feature=selected!=='short'&&selected!=='10';
export const end=feature?1800:600;
const acts=[
 [0,'The weight of water'],[70,'The other side'],[140,'The cleaning station'],
 [225,'A forest the size of a hand'],[300,'The turn'],[380,'The night shift'],
 [460,'The ocean remembers'],[540,'A second ocean']
];
const day=[
 [300,'The morning rounds'],[420,'The living wall'],[540,'A shared meal'],
 [630,'Between the bluebells'],[735,'Borrowed ground'],[845,'An eye in the rock'],
 [970,'A shadow overhead']
];
const night=[
 [1240,'Small lights'],[1360,'After closing'],[1480,'The release']
];
export const runningTime=t=>feature?t>=460?t+1200:t>=300?t+780:t:t;
export const storyTime=t=>!feature?t:t>=1660?t-1200:t>=1240?459:t>=1080?t-780:t>=300?156:t;
export const chapters=feature?[...acts.map(([t,title])=>[runningTime(t),title]),...day,...night].sort((a,b)=>a[0]-b[0]):acts;
const index=[
 // Entrance to the reef, then a close look at how each fish eats.
 [300,'dayChannel'],[320,'rostrum'],[332,'yellow'],[345,'graze'],
 [362,'shoulder'],[377,'probe'],[396,'cleaner'],[408,'wash'],
 // A single face of limestone, moving from colony to individual.
 [420,'wall'],[442,'torch'],[458,'shelves'],[475,'fan'],
 [490,'lace'],[510,'colours'],[524,'apron'],
 [540,'anemone'],[556.06,'offering'],[569,'pair'],[587,'bulbs'],
 [603,'blue'],[615,'plumes'],
 [630,'mantle'],[652,'rhinophores'],[669,'garden'],[684,'spirals'],
 [706,'tentacles'],[720,'terrace'],
 [735,'sand'],[751,'carrier'],[773,'goby'],[786,'sieve'],
 [801,'burrow'],[815,'crown'],
 [845,'cleft'],[862,'eye'],[882,'mantleChange'],[901,'suckers'],
 [917,'outside'],[940,'pupil'],[957,'vanish'],
 [970,'canopy'],[990,'silver'],[1007,'school'],[1022,'manta'],[1053,'rear'],[1068,'turnIn'],
 [1080,null],
 // Dusk falls during the turn. Follow the light down into the arch
 // and then out of the water before the corals release their bundles.
 [1240,'lamps'],[1258,'lanterns'],[1277,'vault'],[1301,'orange'],
 [1316,'moonWall'],[1338,'blackwater'],
 [1360,'moonRise'],[1385,'moonFloor'],[1405,'drop'],[1421,'steps'],
 [1438,'waterSky'],[1459,'midnight'],
 [1480,'brood'],[1498,'spawn'],[1522,'stream'],[1547,'pink'],
 [1572,'lift'],[1593,'cloud'],[1619,'shoal'],[1642,'nightBack'],
 [1660,null]
];
export const shots=index.map(([at,id],i)=>({at,id,until:index[i+1]?.[0]??end}));
export function shotAt(t){
 if(!feature||t<300||t>=1660||(t>=1080&&t<1240))return null;
 let a=0,b=shots.length;
 while(a+1<b){const k=(a+b)>>1;if(shots[k].at<=t)a=k;else b=k}
 return shots[a];
}
export function cutPoints(original){
 if(!feature)return original;
 return [...new Set(original.map(runningTime).concat(shots.map(o=>o.at)))].sort((a,b)=>a-b);
}
