import * as T from 'three';
import {Batch,mat,basic,paint} from './batch.js';
import {smooth} from './grain.js';
import {ribbons} from './steam.js';

// Sewn into the same facing as the blinds. Keep both the tape at the top
// and the tie-back at the waist fixed. The air comes in under the sash.
export function breeze(drape){
 const air={value:0},living={value:new Float32Array(5)};
 drape.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{air,living});
  s.vertexShader='uniform float air,living[5];\n'+s.vertexShader
  .replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vec2 fold=uv*vec2(4.,3.);
   if(fold.y>1.&&fold.y<2.&&fold.x<2.){
    float v=fold.y-1.,u=fract(fold.x);
    float hem=.9*(1.-smoothstep(.02,.39,v))+.13*sin(clamp((v-.39)*5.2,0.,3.14159));
    float puff=air*1.62+position.z*.813+position.y;
    float breath=sin(puff*1.476)*.34+.6*sin(puff)+.27*cos(2.85*puff+u*2.);
    float loose=hem*smoothstep(.014,.78,u)*living[int(clamp(floor(-position.z/16.),0.,4.))];
    transformed.x+=sign(position.x)*loose*(.072+.043*breath);
    transformed.z+=loose*(.043*breath+.014*cos(2.31*puff-12.*u));
   }
  `)
 };
 return (t,h,reduce)=>{
  air.value=t;
  if(reduce)living.value.fill(0);
  else living.value.set(h)
 }
}

// Brass guard, enamel standard and the four pressed vanes are different
// parts. Only the blades rotate.
const green=0x21514a,brass=0xcda96b,rim=0x846240;
function fan(scene,{x,y,b,motion}){
 const stand=new Batch(),rotor=new Batch(mat(null,{side:T.DoubleSide}));
 const leg=new T.SphereGeometry(1,16,8);
 const neck=new T.CylinderGeometry(.015,.043,.235,16);
 const ring=new T.TorusGeometry(1,.014,4,32);
 const V=Math.PI/2;
 const root=new T.Group();
 root.applyMatrix4(b.basis);
 scene.add(root);
 const frame=new T.Group();
 frame.position.set(x+.145,y+1.01,-.556);
 frame.rotation.y=-.349;
 root.add(frame);
 b.box(x+.015,y+.60,-.691,.96,.065,.63,0x543728);
 b.box(x+.014,y+.624,-.38,.962,.014,.013,0xb08653);
 // Two wrought cantilevers on the rear wall, square-edge white oak.
 for(const s of [-1,1]){
  const u=x+.015+s*.323;
  b.box(u,y+.356,-1.114,.045,.567,.049,0x392c24);
  b.box(u,y+.551,-.799,.047,.035,.748,0x624737);
  b.rod([u,y+.129,-1.091],[u,y+.542,-.455],.017,0x432d21);
  b.rod([u,y+.499,-1.13],[u,y+.088,-1.13],.009,0xe7c38c)
 }
 b.box(x+.016,y+.599,-1.091,.96,.065,.215,0x553a21);
 for(let j=0;j<4;j++){
  const u=x-.244+j*.012;
  b.box(u,y+.658+.047*j,-.675,.283,.048,.303,j===2?0x78483a:0x4a3931);
  b.box(u,y+.651+.047*j,-.524,.269,.028,.012,j===3?0xf6e5be:0xbc9666)
 }
 for(let i=0;i<19;i++){
  const cord=k=>[x+.151+.027*k,y+.649-.42*Math.sin(Math.max(0,(k-12)/7)*1.67),-.628-.03*Math.sin(k/3)];
  b.rod(cord(i),cord(i+1),.006,0x211812,null,5)
 }
 stand.add(leg,0,-.346,0,.146,.051,.133,green);
 stand.add(leg,0,-.369,0,.153,.021,.14,0x372b1b);
 stand.add(neck,0,-.226,-.028,1,.984,1,green);
 stand.rod([0,-.188,-.029],[0,0,-.091],.023,0x142a26,null,12);
 stand.add(leg,0,0,-.088,.085,.087,.121,green);
 stand.add(leg,0,0,-.066,.086,.088,.036,brass);
 stand.rod([0,0,-.078],[0,0,.057],.029,rim);
 for(const [r,z,c] of [[.224,0,green],[.218,.048,brass],[.128,.079,rim],[.045,.09,brass],[.22,-.056,rim]])
  stand.add(ring,0,0,z,r,r,.243,c);
 stand.add(leg,0,0,.086,.046,.046,.012,green);
 stand.add(leg,0,0,.093,.03,.03,.01,brass);
 for(let j=0;j<12;j++){
  const a=j*V/3;
  const P=(r,z)=>[Math.cos(a)*r,Math.sin(a)*r,z];
  stand.rod(P(.034,.091),P(.216,.048),.0022,brass,null,5);
  stand.rod(P(.216,.048),P(.22,-.056),.0023,rim,null,5);
  if(j%3===0)stand.rod(P(.22,-.056),P(.074,-.106),.008,green)
 }
 const paddle=new T.Shape();
 paddle.moveTo(-.011,.022);
 paddle.bezierCurveTo(-.028,.067,-.141,.138,-.066,.182);
 paddle.bezierCurveTo(.066,.254,.093,.112,.011,.02);paddle.closePath();
 const vane=new T.ShapeGeometry(paddle,8);
 for(let i=0;i<4;i++)rotor.add(vane,0,0,.003,1,1,1,i%2?0xdab577:0xb58b4b,null,[0,-.284,i*V,'ZXY']);
 stand.flush(frame,false);
 const wheel=rotor.flush(frame,false);
 root.traverse(o=>{o.userData.dry=true});
 wheel.name='Four brass blades';
 root.name='A breeze to dry the prints';
 let last;
 motion.push((t,h,reduce,camera)=>{
  root.visible=Math.abs(camera.position.z+5.9)<28;
  const dt=t-(last??t);last=t;
  if(!reduce&&dt>0&&dt<1)wheel.rotation.z=(wheel.rotation.z+h[0]*dt*4.43)%(Math.PI*2)
 })
}
function kitchen(scene,{b,motion},mouth){
 const {cloud,uniforms}=ribbons([[0,0,0]]);
 const base=new T.Matrix4().makeTranslation(...mouth);
 // The spout belongs to the image at the back of the room.
 cloud.applyMatrix4(b.basis.clone().multiply(base).scale(new T.Vector3(3.36,3.686,.52)));
 cloud.geometry.boundingSphere=new T.Sphere(new T.Vector3(0,.1,0),.152);
 cloud.name='On the boil';cloud.userData.dry=true;scene.add(cloud);
 motion.push((t,h,reduce,camera)=>{
  const distance=camera.position.distanceTo(cloud.position);
  let warmth=h[0]*(1-smooth(14.4,18.8,distance));
  cloud.visible=!reduce&&warmth>.002;
  uniforms.time.value=t*.916;
  uniforms.heat.value=warmth*1.575
 })
}

// The last thing to pack. Only a small paper positive survives here, not
// another full-resolution photograph. No storage, no canvas leaves the page.
function peg({x,y,w,h,b,stock}){
 const map=paint(416,380,()=>{});
 map.colorSpace=T.SRGBColorSpace;
 const g=map.image.getContext('2d');
 const sheet=basic(map);
 function clip(im,own){
  const k=Math.min(395/im.width,312/im.height);
  const A=im.width*k,B=im.height*k;
  g.fillStyle='#fff7e1';g.fillRect(0,0,416,380);
  if(own&&A<270){
   g.save();
   g.font='27px Hand,serif';g.textAlign='center';g.fillStyle='#80664c';
   g.translate(53,165);g.rotate(-Math.PI*.51);g.fillText('18 June ’46',0,0);g.restore()
  }
  g.fillStyle='#d0bfa4';g.fillRect((416-A)/2,12,A,B);
  g.drawImage(im,(416-A)/2,13,A,B);
  g.save();g.translate(205,360);g.rotate(-.046);
  g.font='32px Hand,serif';g.fillStyle='#493a2b';g.textAlign='center';
  g.fillText(own?'Keep this one.':'Market St.',0,0);
  g.restore();map.needsUpdate=true
 }
 clip(stock.picture,false);stock.picture=null;
 let lowest=Infinity;
 stock.pin=(src,n)=>{
  if(n>=lowest)return;
  const im=new Image();
  im.onload=()=>{
   if(n>=lowest)return;
   lowest=n;clip(im,true)
  };
  im.src=src
 };
 const u=x-.006,v=y+h*.762,d=-.229;
 const edge=[[x-w*.58,v+.087,d],[u,v,d],[x+w*.58,v+.1,d-.01]];
 for(let i=0;i<2;i++)b.rod(edge[i],edge[i+1],.005,0x9e815a,null,5);
 const tilt=[.091,0,.061];
 b.box(u+.01,v-.156,d+.023,.439,.386,.004,0xbea886,null,tilt);
 b.plane(u+.01,v-.156,d+.028,.44,.387,0xfff6de,sheet,tilt);
 b.box(u,v+.021,d+.018,.023,.114,.043,0xa4744f,null,[.09,0,-.064]);
 b.box(u-.004,v+.026,d+.047,.019,.112,.013,0xe1bb82,null,[.172,0,-.064]);
 b.box(u-.004,v+.013,d+.046,.024,.016,.021,0x4f3b27)
}

export function occupy(scene,box,{spout}){
 const {name,i}=box;
 if(name==='camera'&&i===3)fan(scene,box);
 if(spout)kitchen(scene,box,spout);
 if(name==='hotel'&&i===38)peg(box)
}
