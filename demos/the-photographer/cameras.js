// Under the gold lettering of the first shop. Coordinates are relative
// to the sill. The lens looks across Market Street at the diner's booth.
import * as T from 'three';
import {Batch,label,paint,basic,mat} from './batch.js';
import {materials,optics as chip,turn,stud} from './optical.js';
import {press,skin} from './press.js';
import {reflex,rangefinder,cartridge} from './rollfilm.js';
import {finder} from './ground-glass.js';
import {random} from './grain.js';

const pi=Math.PI,gold=0xc6964e,grain=0x997466,top=[-pi/2,0,0],silver=0xb5aba4;
const planks=new T.BoxGeometry();
function board(b,k,x,y,z,w,h,d,tone=grain){
 b.add(planks,x,y,z,w,h,d,tone,k.wood,null,chip.walnut)
}
function labels(){
 const r=random(146);
 return basic(label('optics',1008,816,(g,w,h)=>{
  for(const [i,[title,note]]of [
    ['MARKET   PRESS','4 × 5   /   135 mm   /   synchronized flash'],
    ['TWIN   REFLEX','Two lenses   /   One sees, one takes'],
    ['RANGEFINDER','35 mm   /   36 exposures']
  ].entries()){
   g.save();g.translate(0,i*272);
   g.fillStyle='#292821';g.fillRect(0,0,w,272);
   g.strokeStyle='#d8b575';g.lineWidth=4;g.strokeRect(13,12,w-26,248);
   g.lineWidth=2;g.strokeRect(23,22,w-46,228);
   g.fillStyle='#f1cc82';g.textAlign='center';g.font='108px Block';
   g.fillText(title,w*.5,136,w-90);
   g.font='62px Caslon';g.fillText(note,w*.5,218,w-110);
   for(let j=0;j<16539;j++){
    g.fillStyle=r()<.3?'#230e0a66':'#f7dc9e1f';g.fillRect(w*r(),272*r(),r()*1.95,.84)
   }
   g.restore()
  }
 }))
}
// Graduated mahogany stands. The cameras have real contact shadows,
// not the black lower border of a cut-out photograph.
function foot(b,k,x,h,z,w,d,n){
 const a=z+d/2;
 board(b,k,x,(h+.01)*.5,z,w-.023,h-.032,d-.024,0x96634e);
 for(const [y,u,col] of [[.024,.023,gold],[.046,.018,0x543625],[h-.017,.024,0x573225]]){
  b.box(x,y,z,w-.003,u,d-.003,col,k.paint);
  b.box(x,y+u*.4,z,w,.003,d,0xa88452,k.nickel)
 }
 board(b,k,x,h-.0075,z,w,.015,d,0xe7bd95);
 b.plane(x,h+.0001,z,w-.013,d-.013,0x41514b,k.pile,top);
 const width=Math.min(w*.82,.255);
 const cy=h-.068;
 b.plane(x,cy,a-.009,width,width*.26984,0xffebd2,k.ticket,null,[.002,1-(n+1)/3+.002,.996,.329]);
 for(const s of [-1,1])stud(b,k,x+(width*.5+.009)*s,cy,a-.011,.0037,s*.79,gold)
}
function darkVelvet(){
 const r=random(166);
 return mat(paint(336,336,(g,w,h)=>{
  for(const [y,col]of [[0,'#aea598'],[1,'#817970']]){
   g.fillStyle=col;g.fillRect(0,0,w,h*y)
  }
  const f=g.createRadialGradient(163,148,40,168,151,158);
  for(const [p,c] of [[0,'#141211'],[.28,'#231f1e'],[.62,'#514d47'],[1,'#ded8c9']])f.addColorStop(p,c);
  g.fillStyle=f;g.fillRect(0,0,w,h);
  for(let j=0;j<19016;j++){
   g.fillStyle=r()<.5?'#eddbc933':'#38211855';
   g.fillRect(r()*w,r()*h,r()*1.3,r()*2.7)
  }
 }))
}
function order(b,k){
 const wall=b.basis;
 b.basis=wall.clone().multiply(new T.Matrix4().makeRotationFromEuler(
     new T.Euler(-.17,-.134,-.047,'YXZ')).setPosition(.302,.112,.099));
 board(b,k,0,0,-.011,.185,.192,.012,0x916b55);
 b.box(0,0,-.005,.181,.189,.002,0x532b16);
 b.box(0,.001,-.002,.176,.181,.004,0xc2a079);
 const slip=new T.PlaneGeometry(.169,.168,12,12),p=slip.attributes.position;
 for(let i=0;i<p.count;i++){
  const u=p.getX(i),v=p.getY(i);
  p.setZ(i,.0016+.002*Math.sin(28*u-.3)*Math.sin(46*v)+.0019*(u/.085)**4)
 }
 slip.computeVertexNormals();
 b.add(slip,0,.001,0,1,1,1,0xfff1d6,k.labels,null,chip.order);
 b.box(0,.094,-.005,.019,.006,.025,gold,k.nickel);
 b.box(0,.089,.007,.018,.014,.004,gold,k.nickel);
 stud(b,k,0,.09,.009,.0032,1.12);
 for(const x of [-.059,.059]){
  b.box(x,-.096,0,.034,.009,.041,0x6c4521);
  b.box(x,-.092,.016,.033,.008,.008,gold,k.nickel)
 }
 b.basis=wall
}
function shelf(b,k,w){
 board(b,k,0,-.018,-.287,w,.058,.939);
 b.box(0,.008,.16,w,.022,.027,0x4d291b,k.paint);
 b.box(0,.015,.166,w,.005,.024,gold,k.nickel);
 board(b,k,0,-.056,.062,w,.061,.135);
 for(let i=0;i<4;i++){
  const h=.037+i*.035;
  board(b,k,-.771,h,-.238,.517,.033,.379,0x73442e);
  b.box(-.771,h,-.045,.498,.026,.012,0x52382b);
  b.box(-.771,h,-.038,.157,.016,.004,gold,k.nickel)
 }
 board(b,k,-.77,.161,-.238,.53,.02,.387,0xb48d5d);
 for(let j=0;j<6;j++){
  const r=new T.Matrix4().makeRotationY((j%3-1)*.21);
  const wall=b.basis;
  b.basis=wall.clone().multiply(r.setPosition(j<3?-.841:.808,(j<3?.172:.014)+(j%3)*.071,-.287));
  skin(b,k,0,.034,0,.291,.061,.18,j%2?0x654433:0x51332a);
  b.box(0,.038,.09,.08,.025,.004,gold,k.nickel);
  b.box(0,.038,.093,.072,.02,.002,0x926038);
  for(const s of [-1,1])stud(b,k,.034*s,.038,.094,.0019,.785);
  b.basis=wall
 }
}
function settle(b,k,x,z,w,d,floor=.01116,tint=0xffffff){
 if(!k.shade)k.shade=basic(paint(136,136,g=>{
  const r=g.createRadialGradient(68,68,11,68,68,68);
  for(const [x,c]of [[0,'#0c0905ed'],[.31,'#130b04bb'],[.653,'#1d100657'],[1,'#180e0800']])r.addColorStop(x,c);
  g.fillStyle=r;g.fillRect(0,0,136,136)
 }),{transparent:true,depthWrite:false});
 b.plane(x-.003,floor,z-.003,w,d,tint,k.shade,top)
}

function contactPrinter(b,k){
 const pivot=b.basis;
 b.basis=pivot.clone().multiply(new T.Matrix4().makeTranslation(-.333,.011,.104));
 board(b,k,0,.004,0,.142,.008,.085,0xc3955e);
 b.box(0,.009,0,.139,.004,.079,0xa9844b,k.nickel);
 b.box(0,.0111,.01,.128,.0016,.046,0x332e2c);
 b.plane(0,.012,.01,.124,.042,0xffe5c1,k.light,top);
 // Corrugated lip of the negative carrier and two guides. Buckle
 // the film a hair between them where the older emulsion contracted.
 const film=new T.PlaneGeometry(.115,.035,20,6);
 const s=film.attributes.position;
 for(let i=0;i<s.count;i++){
  const x=s.getX(i),y=s.getY(i);
  s.setZ(i,.00038+(.0007+.00047*Math.cos(x*102))*(1-(x/.0575)**2)
    +.000194*Math.sin(y*96))
 }
 film.computeVertexNormals();
 b.add(film,0,.012,.01,1,1,1,0xfff6df,k.labels,top,chip.negative);
 for(const sign of [-1,1]){
  b.box(sign*.0576,.013,.01,.002,.0039,.044,0x8b7550,k.nickel);
  b.rod([sign*.059,.011,-.035],[sign*.059,.058,-.046],.0017,silver,k.nickel,8);
  b.box(sign*.056,.021,-.023,.012,.002,.011,gold,k.nickel);
  stud(b,k,sign*.065,.016,-.021,.0021,1.11)
 }
 b.basis=b.basis.clone().multiply(new T.Matrix4().makeRotationX(-.393)
   .setPosition(0,.04,-.033));
 board(b,k,0,0,-.004,.139,.048,.003);
 b.box(0,0,-.002,.135,.044,.001,0x261d18);
 const copy=new T.PlaneGeometry(.13,.03972,24,4),q=copy.attributes.position;
 for(let i=0;i<q.count;i++){
  const x=q.getX(i),y=q.getY(i);
  q.setZ(i,.00071*(Math.cos(x*62)-1)+.0037*(x/.065)**8*(.82+.42*Math.sin(y*45)))
 }
 copy.computeVertexNormals();
 b.add(copy,0,0,0,1,1,1,0xfff5e6,k.labels,null,chip.positive);
 for(let x of [-.048,.048])b.box(x,.021,0,.006,.005,.002,gold,k.nickel);
 b.basis=pivot
}

function tin(b,k,x,z,t){
 const tilt=t*2.343;
 turn(b,x,.0113,z,[[.026,0],[.029,.001],[.029,.014],[.03,.015],[.03,.019],
   [.028,.02],[.027,.02],[.024,.019],[.022,.019],[0,.019]],silver,k.nickel,31,null);
 const g=new T.CircleGeometry(1,24);
 for(let j=0;j<g.attributes.uv.count;j++){
  const u=g.attributes.uv;u.setXY(j,u.getX(j)*.263+.106,.508+.477*u.getY(j))
 }
 b.add(g,x,.0312,z,.023,.023,.023,0xccafa3,k.labels,[-pi/2,0,tilt],chip.stock)
}
function light(b,k,x,y,z){
 b.rod([x,y,z],[x,y+.486,z],.005,0x322220);
 turn(b,x,y,z,[[.109,-.109],[.111,-.104],[.108,-.096],[.064,-.064],
   [.048,-.023],[.03,-.019],[.02,-.015],[.019,.025],[.014,.028],[0,.028]],
   0x9c5120,k.nickel,35,null);
 turn(b,x,y,z,[[.108,-.108],[.106,-.103],[0,-.101]],0xffdcac,k.light,36,[pi,0,0])
}
export function cameraStand(scene,frame,x,y,w,map,across,small){
 const b=new Batch(undefined,1.57);
 const shelfAt=frame.clone().multiply(new T.Matrix4().makeTranslation(x,y,0));
 b.basis=shelfAt;
 const k=materials(map,across);
 k.ticket=labels();k.pile=darkVelvet();k.light=basic(null,{side:T.DoubleSide});
 const at=(u,h,v,a)=>shelfAt.clone().multiply(new T.Matrix4().makeRotationY(a).setPosition(u,h,v));
 shelf(b,k,w-.085);
 // A removable tray rests above the 32 mm return of the window sill.
 const counter=shelfAt.clone().multiply(new T.Matrix4().makeTranslation(0,.033,0));
 b.basis=counter;
 board(b,k,-.122,-.006,.087,1.16,.034,.188,0xb89773);
 b.box(-.122,.001,.182,1.159,.002,.003,gold,k.nickel);
 for(const s of [-1,1])b.box(-.122+s*.576,.013,.087,.008,.014,.188,gold,k.nickel);
 order(b,k);b.basis=shelfAt;
 for(const s of [-1,1])light(b,k,s*.719,1.921,-.367);
 foot(b,k,-.022,.366,-.148,.407,.484,0);
 foot(b,k,-.423,.267,-.127,.298,.346,1);
 foot(b,k,.397,.392,-.204,.309,.354,2);
 const jig=at(-.022,.415,-.208,.139);
 // Brass socket, ball joint and lock under the bed of the press camera.
 b.basis=jig;
 turn(b,0,-.0488,.082,[[.079,0],[.08,.004],[.075,.008],[.061,.009],
  [.06,.013],[.036,.014],[.024,.02],[.021,.03],[.017,.032],[0,.032]],gold,k.nickel,32,null);
 turn(b,0,-.0488,.082,[[.06,.01],[.061,.01],[.061,.012],[.06,.012]],0x332c29,k.paint,32,null);
 b.rod([.014,-.027,.082],[.087,-.025,.082],.0036,gold,k.nickel,9);
 b.rod([.059,-.026,.082],[.091,-.025,.082],.006,0x45251e,k.wood,12);
 b.basis=shelfAt;
 const slide=finder(jig,small);
 const gear=new Batch(undefined,1.57);
 gear.basis=jig;
 turn(gear,0,-.012,.082,[[0,-.015],[.009,-.012],[.015,0],
  [.017,.008],[.042,.009],[.043,.0125],[0,.0125]],silver,k.nickel,30,null);
 press(gear,k,jig,slide.material);
 reflex(b,k,at(-.423,.2672,-.104,.256));
 rangefinder(b,k,at(.397,.3922,-.121,-.294));
 b.basis=counter;
 contactPrinter(b,k);
 settle(b,k,-.333,.105,.225,.121);
 settle(b,k,.306,.097,.249,.086);
 for(const [x,z,t]of [[-.43,.119,.202],[-.463,.097,-.041],[-.428,.072,-.41],
     [-.246,.095,-.067],[.196,.068,-.613]]){
  cartridge(b,k,x,.011,z,t);
  settle(b,k,x,z,.069,.061);
  turn(b,x,.0614,z,[[.0047,0],[.0059,.00023],[.0059,.00079],[.004,.00079]],gold,k.nickel,15,null)
 }
 tin(b,k,-.513,.106,.26);settle(b,k,-.513,.106,.13,.124);
 tin(b,k,.126,.132,-.03);settle(b,k,.126,.132,.123,.107);
 const rack=b.flush(scene,false);
 rack.name='Market Cameras • press and roll film';
 const hinge=gear.flush(rack,false);
 hinge.name='4 × 5 • ball joint';hinge.matrixAutoUpdate=false;
 slide.fit(hinge);
 rack.traverse(o=>{if(o.isMesh)o.userData.dry=true});
 return {slide,update(eye){rack.visible=Math.hypot(eye.x+11.44,eye.z+5.92)<32}}
}
