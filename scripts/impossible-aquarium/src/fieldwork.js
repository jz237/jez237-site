import {v,up,clamp,smooth} from './base.js';
import {frame} from './film.js';
export const studies={
 glass:'Glass shrimp',polyps:'Sheltering polyps',fan:'Gorgonian canopy',
 siphon:'Clam siphon',spines:'Urchin test',tubes:'Tube sponges',
 bristles:'Fireworm bristles',trails:'Shell trails',pearls:'Mushroom garden',web:'A feeding net',
 court:'Lyretail display',pass:'Channel anthias',blue:'Blue chromis',scatter:'The gathering',cardinals:'Cardinalfish',
 juvenile:'Juvenile silverside',scalpel:'The tang’s scalpel',snout:'The butterfly’s beak',sieve:'Through the gill covers',sail:'Yellow dorsal sail',
 grove:'In the staghorn',crown:'Above the bubble tips',sentinel:'On anemone patrol',nursery:'Eels at sand level',pincers:'Harlequin claws'
};
const groups={court:1,pass:2,blue:3,scatter:4,cardinals:5};
const portrait={
 juvenile:['young',.09,.07,1.46,0,.01,56],scalpel:['black',-.45,.12,.65,-.276,0,326.81],
 snout:['copper',.72,.08,-.64,.296,.012,106.6],sieve:['goby',.39,.03,-.61,.216,-.03,154.41],
 sail:['lemon',-.18,.48,-.81,-.08,.166,179.5]
};
// A short lens arm folds towards its target near the limestone. Use
// intermediate samples as well, so a projecting ledge cannot hide a fish.
function clear(w,pos,aim,test){
 const step=aim.distanceTo(pos);
 for(let j=1;j<=5;j++){
   test.lerpVectors(aim,pos,j*.2);
   const room=w.reef.distance(test.x,test.y,test.z);
   if(room<.014||w.gap(test)>-.032){
     pos.lerpVectors(aim,pos,Math.max(.16,(j-1)*.2));
     break;
   }
 }
 if(w.reef.distance(pos.x,pos.y,pos.z)<.01){
   const h=Math.max(.06,step*.67);
   for(const [x,y,z] of [[0,1,0],[1,.32,0],[0,.42,1],[-1,.24,0],[0,.23,-1]]){
     pos.set(x,y,z).setLength(h).add(aim);
     if(w.reef.distance(pos.x,pos.y,pos.z)>.013&&w.gap(pos)<-.02)break;
   }
 }
}
export function study(app,key,cycle){
 const {w}=app,patch=w.pools.micro.patches[key],group=w.life.groups[groups[key]],spec=portrait[key];
 const route=key==='grove'?w.branchRoute:null;
 let start,follow,orient;
 const test=v(),sign=cycle%2?-1:1;
 function view(aspect,e,dt,reduced){
   const t=reduced?.5:smooth(0,35,e-(start??e)),u=(2*t-1)*sign,b=1-u*u;
   let eye,aim,fov=46,iris=.128;
   if(patch){
     const {o,x,y,n}=patch;
     aim=o.clone().addScaledVector(n,key==='web'?.017:.007).addScaledVector(x,key==='web'?.008:u*.004);
     eye=aim.clone().addScaledVector(n,.055-.009*b).addScaledVector(x,.023*u).addScaledVector(y,.027-.009*b);
     if(key==='web')eye.addScaledVector(y,.023)
     else if(key==='trails')eye.addScaledVector(y,.019);
     iris=.097;
   }else if(key==='siphon'||key==='spines'){
     [eye,aim,fov,iris]=w.benthos.view(key,.48+.396*u);
   }else if(key==='tubes'||['web','bristles','trails','pearls'].includes(key)){
     const {o,n,x,y}=w.pools.targets.tubes;
     aim=o.clone().addScaledVector(n,.054);
     eye=aim.clone().addScaledVector(n,.159).addScaledVector(x,.086*u).addScaledVector(y,.087);
   }else if(group){
     const fish=group.swimmers;
     const leader=fish[cycle%fish.length];
     aim=v();for(const f of fish)aim.add(f.p);
     aim.multiplyScalar(1/fish.length).lerp(leader.p,key==='court'?.48:.23);
     if(!follow||dt<=0)follow=aim.clone();
     follow.lerp(aim,1-Math.exp(-dt*2.37));
     aim=follow.clone();
     const arm=key==='pass'?v(-.42,.41,.91):key==='blue'?v(-.66,.24,.32):key==='scatter'?v(.53,.23,.62):key==='cardinals'?v(.32,.22,.43):v(.72,.35,1.26);
     eye=arm.applyAxisAngle(up,u*.32).multiplyScalar(1-.105*b).add(aim);
     fov=54;iris=.084;
   }else if(spec){
     const [id,x,y,z,a,h]=spec,f=w.life[id];
     if(!orient||dt<=0){orient=f.q.clone();follow=f.p.clone()}
     orient.slerp(f.q,1-Math.exp(-dt*4.81));
     follow.lerp(f.p,1-Math.exp(-dt*9.3));
     eye=v(x+.083*u,y+.047*b,z).multiplyScalar(f.size).applyQuaternion(orient).add(follow);
     aim=v(a,h,0).multiplyScalar(f.size).applyQuaternion(orient).add(follow);
     iris=.174;
   }else if(key==='grove'&&route){
     aim=route.c.clone().addScaledVector(route.axis,.025);
     eye=route.c.clone().addScaledVector(route.side,.091*u).addScaledVector(up,.17-.06*b);
   }else if(key==='crown'||key==='grove'){
     eye=w.hosts.frame(v(),.163*u,.271,.493-.059*b);aim=w.hosts.frame(v(),.038,.055,.152);
   }else if(key==='sentinel'){
     aim=w.hosts.pair[1].p.clone().lerp(w.hosts.frame(v(),0,0,.23),.31);
     if(!follow||dt<=0)follow=aim.clone();
     aim=follow.lerp(aim,1-Math.exp(-dt*3.82)).clone();
     eye=w.hosts.frame(v(),-.168+.106*u,.059,.651);
   }else if(key==='nursery'){
     aim=w.pools.school.clone().add(v(.025,.115,0));eye=aim.clone().add(v(.31*u,-.014,.36));
   }else{
     aim=w.pools.shrimp.position.clone().add(v(.007,.012,.003));
     eye=aim.clone().add(v(.043,.016+.012*b,.044+.018*u));
   }
   if(group||spec||key==='sentinel'||key==='grove')clear(w,eye,aim,test);
   const focus=eye.distanceTo(aim)*(1+(reduced?0:.021*u));
   const p=frame(eye,aim,clamp(fov*Math.max(1,Math.pow(1.04/aspect,.72)),32,95),iris,focus);
   if(focus<.24)p.near=.00024;
   return p;
 }
 return {begin(e){start=e;orient=follow=null},cue(){return spec?spec[6]:key==='sentinel'||key==='crown'?187.968:key==='pincers'?207:183.61},view};
}
