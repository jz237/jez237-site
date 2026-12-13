// Verify attachment at the real cap vertices in the full-detail mesh,
// including a closing flower, a touch and an arbitrary first frame.
// Measure the leg as a chain, separately from where its toe should be.
import {forest} from './src/forest.js';
import {station} from './src/shrimp.js';
import {gate} from './src/base.js';
w.mist=new T.Group();
w.forest=forest(w);w.station=station(w);
const {tenant,climb}=w.station,{home,prim}=w.forest;
const {position,cup,life}=prim.geometry.attributes;
const uniform=prim.material.uniforms;
const {legs}=climb,scale=tenant.root.scale.x;
const tips=Array.from({length:24},()=>({n:0,center:v(),surface:v()}));
const point=v(),end=v();
const mat=new T.Matrix4();prim.getMatrixAt(home.index,mat);
for(let i=0;i<position.count;i++){
 if(life.getX(i)!==1||life.getY(i)!==1)continue;
 const tip=tips[life.getZ(i)];
 tip.center.add(point.fromBufferAttribute(position,i));tip.n++;
}
for(const tip of tips){
 if(tip.n!==10)throw Error('Wrong cap');
 tip.center.multiplyScalar(1/tip.n);
}
if(cup.getX(home.index)>=0)throw Error('Missing host');
let error=0,contact=0,missing=0,standing=10,steady=6,over=0,released=0,stretch=0;
let peak=0,frames=0,collapsed=0,clash=0,jaw=0,skipped=0;
const pos=climb.mesh.geometry.attributes.position;
let body=0,inside=0,cost=0;
const n=24,heights=[],speed=[],chain=[],lengths=[],last=tenant.p.clone();
const prior=legs.map(()=>v());
let peakKnee=0,peakPose,short=0;
const moments=[],failures=[];
const runs=Number(process.env.DURATION)||600,hz=Number(process.env.HZ)||30;
const stats=a=>{a.sort((x,y)=>x-y);return [0,.001,.01,.5,.99,.999,1].map(f=>round(a[Math.floor(f*(a.length-1))]))};
function once(t,e,reset=false,touch=0){
 const U=w.U;
 U.surge.value=gate(t,304,313,356,382);U.time.value=e;U.film.value=t;U.day.value=daylight(t);
 U.activeTouch.value.copy(home.root).w=touch;
 const ms=performance.now();
 climb.update(home,t,e,1/hz,reset);
 cost+=performance.now()-ms;
 frames++;
 if(!reset)speed.push(1000*hz*tenant.p.distanceTo(last));
 last.copy(tenant.p);
 heights.push((tenant.p.y-home.root.y)*1000);
 let supports=0,walk=0;
 const tipsDelta=uniform.cushion.value;
 for(let i=0;i<n;i++){
   const h=tips[i];
   h.surface.addVectors(h.center,tipsDelta[i]).applyMatrix4(mat);
 }
 for(const [k,leg] of legs.entries()){
   const {points,lift,a,b,step,ranges,side,front}=leg;
   const [hip,elbow,knee,foot,toe]=points;
   const edge=ranges[3][0]+32;
   end.set(0,0,0);
   for(let j=0;j<8;j++)end.add(point.fromBufferAttribute(pos,edge+j));
   end.multiplyScalar(1/8);
   const test=end.distanceTo(toe);
   if(test>1e-6)skipped++;
   end.multiplyScalar(scale).applyQuaternion(tenant.q).add(tenant.p);
   if(lift<1.e-9){
     const tip=tips[step<.5?a:b];
     const gap=end.distanceTo(tip.surface);
     error=Math.max(gap,error);
     if(!(gap<=.000003))missing++;
     supports++;if(!front)walk++;contact++;
   }else released++;
   const thick=knee.x>.33?.039:.065;
   if(Math.abs(knee.z)<thick&&knee.y>-.056&&knee.y<.074&&knee.x<.363){
     body++;
     if(failures.length<8)failures.push([round(t),round(e),k,pt(knee),pt(toe)]);
   }
   if(!reset){
     const rate=hz*prior[k].distanceTo(knee);
     if(rate>peakKnee){peakKnee=rate;peakPose=[round(t),round(e),k,pt(knee),pt(toe)]}
     if(rate>5.9)short++;
     moments.push(rate);
   }
   prior[k].copy(knee);
   if(knee.z*side<.04)inside++;
   if(knee.y>.06)jaw++;
   const len=elbow.distanceTo(hip)+knee.distanceTo(elbow)+foot.distanceTo(knee)+toe.distanceTo(foot);
   if(!(len>.18&&len<.83)||!Number.isFinite(knee.length()))clash++;
   const err=Math.abs(knee.distanceTo(elbow)-knee.distanceTo(foot));
   if(err>.001)collapsed++;
   if(!front&&knee.distanceTo(foot)>.177||front&&knee.distanceTo(foot)>.168)stretch++;
   peak=Math.max(peak,knee.distanceTo(foot));
   lengths.push(len);chain.push(knee.z*side);
   if(knee.y>0)over++;
 }
 standing=Math.min(standing,supports);steady=Math.min(steady,walk);
}
for(let i=0;i<=runs*hz;i++)once((i/hz)%600,i/hz,i===0);
for(let j=0;j<100;j++){
 const e=74246*((.383187*j+.17418)%1);
 for(let k=0;k<=hz*3;k++)once(273.47,e+k/hz,k===0,k>.2*hz?1.4*Math.exp(-1.265*(k/hz-.2)):0);
}
const result={frames,hz,contact,missing,released,standing,steady,error,skipped,body,inside,jaw,over,collapsed,clash,peak,
 peakKnee,peakPose,short,failures,moments:stats(moments),stretch,length:stats(lengths),knee:stats(chain),heights:stats(heights),speed:stats(speed),ms:cost/frames};
console.log(JSON.stringify(result));
if(missing||skipped||clash||body||collapsed||!contact||steady<4||standing<4||peakKnee>6)process.exitCode=1;
