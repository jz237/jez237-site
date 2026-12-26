import * as T from 'three';
import {random,smooth} from './grain.js';
const {cos,sin,PI}=Math;
// Relative to the two sides of the cut, not to the viewer. The heavier
// fruit sits a little lower than the skin. The walls share the same lip.
const fruit=[
 [.038,.406,.058,.165],[.132,.601,.074,.135],[.205,.354,.09,.152],
 [.341,.496,.077,.207],[.443,.487,.086,.219],[.565,.478,.062,.154],
 [.639,.361,.076,.189],[.721,.617,.048,.138],[.818,.512,.086,.233],
 [.904,.596,.053,.159]
];
function cherry(t,h){
 let p=0;
 for(const [x,y,r,a] of fruit){
  if(Math.abs(x-t)>r)continue;
  const e=(x-t)/r,f=(h-y)/a;
  const bulge=Math.max(0,1-e*e-f*f);
  p+=bulge*bulge*(.0039+.00064*cos(91*t)+.00031*sin(24*h+30*t))
 }
 return p
}
function folds(v){
 const j=.5-.5*v;
 return cos(10.28*PI*(j-.029)+.224*sin(17*j)-.067*sin(35*j))
}
function shape(u,v,h){
 const lip=.0057+.0567*u;
 const upper=.044+.0053*u+.00067*cos(54*u+v*3)+.00122*cos(18*u+v*.8)+.00047*sin(94*u+v*4.);
 const arch=folds(v);
 const thick=upper+u**11*(.00279*arch+.0026*sin(v*19)+.0031);
 const glaze=smooth(.08,.26,h)*(1-smooth(.59,.815,h));
 const pinch=sin(PI*h)*u**7;
 const t=v>=0?u:1-u;
 const flesh=glaze*(cherry(t,h)-.00047+.00038*sin(u*111-h*36));
 const crisp=sin(14*h+u*153)*.00029+.00037*cos(16*h-u*97);
 const z=v*(lip+flesh+.00183*pinch+crisp);
 const ridge=.784+.119*arch-.033*sin(v*28);
 const flap=Math.exp(-((h-ridge)**2)/.0133)*(.0066+.00134*sin(v*23.9));
 const x=-.09+u*.145+.0127*(1-v*v)*u**6+
   (.012*h-.004+.004*smooth(.5,.728,h)+flap-.0011*sin(16*h+v*9))*u**9;
 const y=.00961+thick*h+.0005*cos(v*14+u*61);
 return [x,y,z]
}
function rising(u,v){
 const pt=shape(u,v,1),crown=(1-v*v)*sin(PI*u);
 const crack=.0011*sin(38*v-18*u)*sin(14*u+.45);
 const rise=.0031+.00184*cos(62*u+v)+.0013*sin(23*u+v*16);
 pt[1]+=crown*(rise+crack+(u-.62)*.002);
 return pt
}
export function bake(b,x,y,z,m,cut){
 const patina=0xfff0d2;
 function patch(columns,rows,location,col,surface,key){
  const g=new T.PlaneGeometry(1,1,columns,rows),{position:p,uv}=g.attributes;
  for(let i=0;i<p.count;i++){
   const u=uv.getX(i),a=uv.getY(i),[point,l=u,t=a]=location(u,a);
   p.setXYZ(i,...point);uv.setXY(i,l,t)
  }
  g.computeVertexNormals();b.add(g,x,y,z,1,1,1,col,surface,null,cut(key))
 }
 for(const v of [1,-1]){
  patch(64,19,(t,h)=>[shape(v===1?t:1-t,v,h)],patina,m.jam,'filling')
 }
 patch(64,56,(u,h)=>{
  const v=1-2*h;
  return [rising(u,v),u,.51-.433*v*(.136+u*.851)]
 },patina,m.lid,'lid');
 patch(56,19,(s,h)=>[shape(1,1-2*s,h)],patina,m.lid,'heel');
 patch(56,19,(s,h)=>[shape(0,s*2-1,h),s*.027,h],0xf4cba7,m.jam,'filling');
 const r=random(2626),lump=new T.IcosahedronGeometry(1,0);
 const chip=new T.SphereGeometry(1,8,5);
 // Flakes belong to the ridge. Keep their shadows with them, rather than
 // placing a chain of round beads along the back of the slice.
 for(let j=0;j<42;j++){
  const v=r()*1.94-.97;
  const pt=shape(1-.009*r(),v,.873+r()*.126),w=.00087+.00216*r();
  const [u,h,d,e]=cut('roll'),tone=.113+.087*r();
  b.add(lump,x+pt[0]-.00036,y+pt[1]-.00057,z+pt[2],w*.87,w*.384,w*1.119,
   j%4?0xffe9bc:0xedc896,m.lid,[v,.33,.6*r()],[u+d*(.12+.69*r()),h+.68*e,.012*d,tone*e])
 }
 for(let j=0;j<66;j++){
  const a=r()*2*PI,d=.083+r()*.053,w=.00054+.00204*r()**2;
  const h=d>.118?.0003:.00936+Math.max(0,d-.086)*.215;
  b.add(lump,x+sin(a)*d,y+h+w*.19,z+cos(a)*d,w,w*.64,w*.77,
   r()>.5?0xdba465:0xb56c24,null,[r(),a,r()])
 }
 const jam=m.syrup;
 for(const [u,v,l,h,w]of [[-.074,.011,.012,.0037,.007],[-.08,.018,.005,.0016,.004],
    [-.083,.025,.002,.001,.002],[.016,.048,.008,.003,.006],[.029,.053,.003,.002,.004]]){
  b.add(chip,x+u,y+.00936,z+v,l,h,w,0x6e0710,jam,[0,r()*2,0])
 }
}
