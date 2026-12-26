import * as T from 'three';
import {paint,mat} from './batch.js';
import {random} from './grain.js';
import {dish} from './porcelain.js';

let rouge;
export function lipstick(b,x,y,z){
 if(!rouge)rouge=mat(paint(256,112,(g,w,h)=>{
  const r=random(4171);
  g.lineCap='round';
  for(let j=0;j<780;j++){
   const t=r()*2-1,p=Math.sqrt(Math.max(.001,1-t*t));
   const ridge=Math.sin(66*t)*1.7+Math.sin(17*t)*2.2;
   const hollow=1-.4*Math.exp(-t*t*12);
   const l=54+hollow*p*(29+ridge)*(.55+.53*r());
   const m=54-hollow*p*(41-ridge)*(.4+.82*r());
   g.lineWidth=1+r()*3.42;
   g.strokeStyle=r()<.64?'#8c14205f':'#b8271b51';
   g.beginPath();
   g.moveTo(128+119*t,m);
   g.bezierCurveTo(128+t*123,56,131+119*t,61,130+t*115,l);
   g.stroke()
  }
  g.globalCompositeOperation='destination-out';
  for(let i=0;i<2860;i++)g.fillRect(r()*w,r()*h,r()**2*2.4,r()**3*4.8)
  for(let i=0;i<27;i++){
   const x=r()*245;
   g.strokeStyle='#110c05d1';g.lineWidth=.476+r()*1.342;
   g.beginPath();g.moveTo(x,r()*51);
   g.quadraticCurveTo(x-6.8+r()*13,45,x+5,65+r()*27);g.stroke()
  }
 }),{alphaTest:.39,side:T.DoubleSide});
 const curve=[[.05616,.086],[.05636,.089],[.05564,.091],[.05519,.0924],[.051,.09329],
   [.04962,.09122],[.04896,.0899],[.04859,.08715]];
 const g=new T.LatheGeometry(curve.map(a=>new T.Vector2(...a)),43,-.14,.73);
 b.add(g,x,y,z,1,1,1,0xedc7b3,rouge)
}
const nickel=dish(3.88,.121),plated=nickel.onBeforeCompile;
nickel.onBeforeCompile=s=>{
 plated(s);
 s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
  float ciel=smoothstep(.69,.93,r.y);
  vec3 shade=mix(vec3(.365,.256,.191),vec3(.744,.774,.791),ciel);
  float scratch=sin(4114.*q.z-1241.*q.x+145.*q.y);
  outgoingLight=base*(.073+.6*ciel)+detail*2.28+shade*(.114+.487*lip)
      +.261*max(vec3(0.),outgoingLight-.73*base);
  outgoingLight*=.971+.029*scratch+.124*(h-.56);
  #include <opaque_fragment>`)
};
const prongs=new T.CatmullRomCurve3([[-.074,.0128],[-.068,.0115],[-.046,.0126],[-.029,.01224]]
 .map(([x,y])=>new T.Vector3(x,y,0)));
const tine=new T.TubeGeometry(prongs,15,.001,8,false);
{
 const v=tine.attributes.position;
 for(let j=0;j<v.count;j++){
  const t=Math.floor(j/9)/15;
  const a=prongs.getPointAt(t);
  const taper=.057+.88*Math.sin(Math.min(1,t*2.57)*1.571)+.274*t;
  v.setZ(j,v.getZ(j)*taper*1.223);
  v.setY(j,a.y+(v.getY(j)-a.y)*(.209+.45*taper))
 }
 tine.computeVertexNormals();
 // Three stations are enough to read as silver under the far window.
 const ix=[];
 for(let row=0;row<3;row++)for(let j=0;j<8;j+=2){
  const a=row*45+j,b=a+45;
  ix.push(a,b,a+2,b,b+2,a+2)
 }
 tine.userData.pencil=ix
}
const stem=new T.Shape();
stem.moveTo(-.038,-.0098);stem.lineTo(-.025,-.0098);
stem.bezierCurveTo(-.021,-.008,-.018,-.0037,-.009,-.0037);
stem.bezierCurveTo(.041,-.0021,.071,-.0055,.102,-.0089);
stem.bezierCurveTo(.118,-.0094,.118,.0094,.102,.0089);
stem.bezierCurveTo(.067,.005,.051,.0023,-.009,.0037);
stem.bezierCurveTo(-.018,.0037,-.021,.008,-.025,.0098);
stem.lineTo(-.038,.0098);stem.closePath();
const handle=new T.ExtrudeGeometry(stem,{depth:.00113,bevelSegments:2,curveSegments:9,bevelThickness:.00041,bevelSize:.00056});
handle.rotateX(-Math.PI/2);
const bend=x=>.014+.0033*Math.cos((x-.048)*31);
const p=handle.attributes.position;
for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+bend(p.getX(i)));
handle.computeVertexNormals();
export function fork(b,x,y,z,a){
 const pose=b.basis;
 b.basis=pose.clone().multiply(new T.Matrix4().makeRotationY(a).setPosition(x,y,z));
 const c=0xd4cfc6;
 b.add(handle,0,0,0,1,1,1,c,nickel);
 for(const dz of [-.0084,-.0028,.0028,.0084])b.add(tine,0,0,dz,1,1,1.17,c,nickel);
 for(const dx of [.079,.083,.087,.091,.095,.099,.103]){
  b.rod([dx,bend(dx)+.0016,-.004],[dx+.0026,bend(dx+.0026)+.0016,.004],.00031,0x847866,nickel,5)
 }
 b.basis=pose
}

// Set the other fork between the left saucer and the plate. A pressed
// seam and a thin blue selvedge catch the light under the handle.
export function second(b,x,y,z){
 const cloth=mat(paint(200,616,(g,w,h)=>{
  const r=random(19);
  g.fillStyle='#e7dfc6';g.fillRect(0,0,w,h);
  for(let j=0;j<14000;j++){
   g.fillStyle=r()<.4?'#6d41251a':'#fff7cb4d';g.fillRect(r()*w,r()*h,3,1)
  }
  g.fillStyle='#31505c';
  for(let t of [11,18,w-11,w-18])g.fillRect(t,0,2,h);
  g.fillStyle='#9d916e';
  for(let i=0;i<w;i+=6)for(let p of [8,598])g.fillRect(i,p,3,1);
  const shadow=g.createLinearGradient(40,0,143,0);
  shadow.addColorStop(0,'#63493000');shadow.addColorStop(.56,'#33180591');
  shadow.addColorStop(1,'#63493000');
  g.fillStyle=shadow;g.fillRect(40,61,103,480)
 }));
 const a=1.687;
 b.box(x,y+.002,z,.06,.004,.202,0xbda889,null,[0,a,0]);
 b.plane(x,y+.0042,z,.06,.202,0xffffff,cloth,[-Math.PI/2,0,a]);
 fork(b,x+.017*Math.sin(a),y-.00657,z+.017*Math.cos(a),Math.PI/2+a)
}
