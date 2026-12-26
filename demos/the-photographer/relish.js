// Small things on the counter side of the table.
import * as T from 'three';
import {random} from './grain.js';
import {sample} from './lunchroom.js';
import {sugar,milk,napkins} from './settings17.js';
import {lathe} from './backbar.js';

const pi=Math.PI,cream=0xfff4d7;
const bead=new T.SphereGeometry(1,9,6);
function crystal(){
 const glass=new T.MeshPhongMaterial({vertexColors:true,shininess:82,specular:0xe6f4fc,
  transparent:true,opacity:.24,depthWrite:false});
 glass.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 r=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
   float fres=pow(1.-max(.0,dot(normalize(vViewPosition),normal)),2.);
   float beam=smoothstep(.33,.91,-r.x)*smoothstep(-.15,.09,r.y)*
    (.45+.55*smoothstep(.009,.071,abs(fract(3.1*r.z)-.5)));
   float flare=pow(max(dot(r,normalize(vec3(-.58,.61,.193))),.0),157.);
   float milk=pow(max(dot(r,normalize(vec3(.18,.81,.16))),.0),39.);
   outgoingLight*=.48+.35*fres;
   outgoingLight+=vec3(.73,.86,.96)*beam+vec3(1.,.94,.78)*(1.86*flare+.96*milk);
   diffuseColor.a=clamp(.106+.44*fres+.31*beam+.64*flare+.4*milk,.105,.947);
   #include <opaque_fragment>`)
 };
 return glass
}
function shaker(b,k){
 const jar=[
  [.03,.002],[.034,.002],[.037,.004],[.038,.008],[.037,.012],[.036,.015],
  [.036,.018],[.036,.073],[.0355,.085],[.034,.089],[.032,.092],
  [.029,.094],[.028,.096],[.028,.103],[.025,.104]
 ];
 const g=new T.LatheGeometry(jar.map(a=>new T.Vector2(...a)),72);
 const {position:p,uv}=g.attributes;
 for(let j=0;j<p.count;j++){
  const y=p.getY(j),t=uv.getX(j);
  const s=1+(y>=.014&&y<=.088?.031*Math.cos(2*pi*t*18):0);
  p.setX(j,p.getX(j)*s);p.setZ(j,p.getZ(j)*s)
 }
 g.computeVertexNormals();b.add(g,0,0,0,1,1,1,0xcde2d8,crystal());
 // Heavy glass heel, then three inches of granulated sugar.
 lathe(b,0,0,0,[[.033,.002],[.037,.006],[.036,.009],[.031,.011],[0,.011]],0xb6c3b8,k.chrome);
 const filling=new T.LatheGeometry([[.031,.009],[.032,.012],[.032,.062],[.03,.065],
  [.024,.067],[.011,.064],[.004,.063],[0,.063]].map(a=>new T.Vector2(...a)),45);
 const tint=[],r=random(9981),a=filling.attributes.position;
 for(let j=0;j<a.count;j++){
  const w=a.getX(j),z=a.getZ(j),y=a.getY(j);
  tint.push(y>.061?.892+.031*r():.829+.068*r()+.149*Math.sin(18*Math.atan2(z,w)));
  if(y>.061)a.setY(j,y+w*.254+r()*.001*Math.min(1,Math.hypot(w,z)*90))
 }
 filling.setAttribute('dye',new T.Float32BufferAttribute(tint,1));
 filling.computeVertexNormals();
 b.add(filling,0,0,0,1,1,1,cream,k.ivory,null,sample.china);
 for(let j=0;j<81;j++){
  const w=Math.sqrt(r())*.031,t=r()*pi*2,x=Math.sin(t)*w,s=.00049*r()+.00032;
  b.add(bead,x,.06583+.254*x-.0012*Math.cos(w*193),Math.cos(t)*w,s,s,s,cream,k.ivory,null,sample.china)
 }
 lathe(b,0,0,0,[[.029,.096],[.033,.096],[.034,.097],[.034,.099],[.033,.1],
   [.033,.106],[.034,.107],[.034,.109],[.032,.11],[.032,.113],[.026,.119],
   [.014,.124],[.009,.124],[.009,.126],[.006,.127],[0,.127]],0xf0eee2,k.nickel,36);
 b.rod([0,.122,0],[.012,.145,.001],.00592,cream,k.nickel,12);
 b.rod([.011,.145,.001],[.01241,.1459,.001],.0048,0x291a11,null,12);
 b.box(.007,.15,.001,.015,.0013,.014,0xfbf0de,k.nickel,[0,0,-.484]);
 b.rod([.003,.151,-.008],[.003,.151,.01],.0013,cream,k.nickel);
 b.box(.003,.145,.001,.0016,.0091,.0051,cream,k.nickel)
}

function creamer(b,k){
 const curve=[
  [.019,.0003],[.025,.003],[.026,.007],[.032,.018],[.033,.028],
  [.032,.043],[.029,.05],[.025,.059],[.025,.068],[.026,.073],[.027,.076],
  [.025,.077],[.022,.076],[.021,.073],[.021,.063],[.028,.039],[.026,.014],[0,.013]
 ];
 const g=new T.LatheGeometry(curve.map(a=>new T.Vector2(...a)),44);
 const p=g.attributes.position;
 for(let j=0;j<p.count;j++){
  const x=p.getX(j),y=p.getY(j),z=p.getZ(j);
  const tip=Math.max(0,-x/.026)**6*Math.max(0,(y-.055)/.023);
  p.setXYZ(j,x-.0124*tip,y+.0059*tip,z)
 }
 g.computeVertexNormals();b.add(g,0,0,0,1,1,1,cream,k.ivory,null,sample.china);
 const curveHandle=new T.CatmullRomCurve3([[.023,.059],[.042,.058],[.047,.049],[.043,.033],[.031,.024]]
  .map(([x,y])=>new T.Vector3(x,y,0)));
 b.add(new T.TubeGeometry(curveHandle,12,.0037,8,false),0,0,0,1,1,1,cream,k.glass);
 for(let i=0;i<2;i++){
  const h=.035+i*.004;
  lathe(b,0,0,0,[[.033,h],[.0329,h+.0016]],0x26484a,k.glass)
 }
 lathe(b,0,0,0,[[.027,.046],[.026,.044],[.024,.043],[0,.043]],0xe7c896,k.ivory,27,sample.china)
}
function caddy(b,k){
 const profile=new T.Shape();
 profile.moveTo(-.082,.006);profile.lineTo(-.082,.123);
 profile.quadraticCurveTo(-.082,.151,-.061,.151);
 profile.lineTo(.06,.151);profile.quadraticCurveTo(.082,.15,.082,.129);
 profile.lineTo(.082,.006);profile.closePath();
 const housing=new T.ExtrudeGeometry(profile,{depth:.089,bevelSize:.0047,
  bevelThickness:.005,bevelSegments:4,curveSegments:9});
 b.add(housing,0,0,-.0445,1,1,1,0xf7ede7,k.nickel);
 // Cream porcelain feet and narrow engraved bands.
 b.box(0,.004,0,.178,.008,.107,0x291714,k.glass);
 b.box(0,.01,0,.178,.004,.107,0xc49a69,k.nickel);
 for(const sign of [-1,1]){
  for(let j=0;j<4;j++){
   b.box(.08*sign,.044+j*.012,0,.014,.004,.103,0xe8d6b8,k.chrome)
  }
 }
 b.box(0,.11,.05,.133,.038,.002,0x24180f);
 b.box(0,.11,.0513,.13,.032,.001,0x5d4934);
 for(let j=0;j<3;j++){
  const g=new T.PlaneGeometry(.117,.033,30,11),a=g.attributes.position,tone=[];
  for(let i=0;i<a.count;i++){
   const u=g.attributes.uv.getX(i),v=1-g.attributes.uv.getY(i);
   const fold=Math.sin(41*u-3*v),lift=.8+.18*fold;
   a.setXYZ(i,a.getX(i)-.002*j,.122-.003*j-.0231*v*v+.0012*fold,
    .0517+j*.0019+v*.021*lift+.003*Math.sin(v*pi));
   tone.push(.82+.13*fold+.3*v)
  }
  g.computeVertexNormals();g.setAttribute('dye',new T.Float32BufferAttribute(tone,1));
  b.add(g,0,0,0,1,1,1,0xfff6e4,k.ivory,null,sample.china)
 }
 b.box(0,.054,.051,.121,.067,.002,0x9b7045,k.chrome);
 b.plane(0,.054,.0525,.117,.064,0xf1e2c9,k.ink,null,sample.cloth)
}
export function relish(b,x,y,k){
 const origin=b.basis;
 for(const [[u,z],t,f] of [[sugar,.56,shaker],[milk,.74,creamer],[napkins,-.117,caddy]]){
  b.basis=origin.clone().multiply(new T.Matrix4().makeRotationY(t).setPosition(x+u,y,z));
  f(b,k)
 }
 b.basis=origin
}
