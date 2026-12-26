// A cook's side of the service hatch. The crockery is nested so you can
// see the foot rings of the next cup and the drop of the lower plate.
import * as T from 'three';
import {label,basic} from './batch.js';
import {random} from './grain.js';
const china=0xfaf5e1,trim=0x1d5041;
function matte(g,w,h){
 const r=random(447);
 const fall=g.createLinearGradient(0,0,w*.08,h);
 for(const [i,c]of [[0,'#725043'],[.16,'#ab8664'],[.62,'#dcc69f'],[1,'#d8c6a8']])fall.addColorStop(i,c);
 g.fillStyle=fall;g.fillRect(0,0,w,h);
 for(let i=0;i<26019;i++){
  g.fillStyle=r()<.401?'#592c101b':'#ffffff16';
  g.fillRect(w*r(),h*r(),r()*.6+.5,r()*1.4+.6)
 }
 const edge=(x,z,dx,dz,d)=>{
  g.save();
  g.translate((x-1.432)*w/1.826,(1.778+z)*h/1.78);g.scale(dx*w/1.826,dz*h/1.78);
  const s=g.createRadialGradient(0,0,.09,0,0,1);
  s.addColorStop(0,'rgba(24,12,7,'+d+')');s.addColorStop(.42,'rgba(46,23,9,'+(d*.7)+')');
  s.addColorStop(1,'#1a120900');
  g.fillStyle=s;g.fillRect(-1,-1,2,2);g.restore()
 };
 edge(1.85,-.799,.284,.261,.957);
 edge(2.04,-1.246,.359,.629,.671);
 edge(1.596,-.856,.109,.168,.751);
 for(const [x,z]of [[1.689,-.361],[1.93,-.267],[2.051,-.356]]){
  edge(x,z,.125,.129,.973);
  edge(x+.048,z-.098,.092,.169,.501)
 }
}
const pot=new T.LatheGeometry([
 [.055,0],[.056,.002],[.055,.008],[.054,.013],[.046,.072],[.045,.079],
 [.04,.083],[.039,.086],[.038,.092],[.034,.092],[.032,.089],[0,.087]
].map(a=>new T.Vector2(...a)),26);
const band=new T.LatheGeometry([[.0549,.009],[.0546,.013],[.0542,.0141]].map(a=>new T.Vector2(...a)),26);
const ear=new T.TubeGeometry(new T.CatmullRomCurve3([[.045,.068],[.071,.055],[.086,.032],
 [.081,.019],[.049,.018]].map(([x,y])=>new T.Vector3(x,y,0))),12,.007,6,false);
const dish=new T.LatheGeometry([[.043,0],[.068,.003],[.087,.011],[.096,.015],
 [.094,.018],[.089,.018],[.073,.013],[.048,.006],[0,.005]].map(a=>new T.Vector2(...a)),32);
const stripe=new T.LatheGeometry([[.088,.0182],[.085,.0175]].map(a=>new T.Vector2(...a)),32);
export function crockery(b,k){
 b.plane(2.345,.1852,-.888,1.826,1.78,0xffffff,basic(label('diner',512,512,matte)),[-Math.PI*.5,0,0]);
 let y=.1855;
 for(let i=0;i<5;i++){
  const x=1.689+.005*Math.sin(i*3.86),z=-.361-.005*Math.cos(i*2.71);
  b.add(dish,x,y,z,1,1,1,china,k.glass);
  b.add(stripe,x,y,z,1,1,1,trim,k.glass);y+=.0117
 }
 for(const [x,h,z,a] of [[1.69,y-.006,-.361,-1.24],[1.93,.1855,-.267,-1.13],[2.051,.1855,-.356,.26]]){
  for(const m of [pot,ear,band])b.add(m,x,h,z,1,1,1,m===band?trim:china,k.glass,[0,a,0])
 }
}
