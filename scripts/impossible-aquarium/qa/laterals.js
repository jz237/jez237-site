import {spawning} from './src/spawn.js';
let sum=0,dots=0,n=0;
for(let m of w.plants.list){
 const ud=m.userData;if(!ud.mouths)continue;
 let buds=ud.buds?.count||0,k=ud.mouths.length/6;
 if(n<12)console.log(n,pt(m.geometry.boundingSphere.center),k,buds);
 sum+=k;dots+=buds;n++;
}
for(let mobile of [false,true]){
 w.mobile=mobile;
 w.mist=new T.Group();
 const s=spawning(w);
 console.log({sum,dots,n,mobile,bundles:s.count,colonies:s.colonies.length,first:s.colonies.filter(x=>x.start===16)});
}
