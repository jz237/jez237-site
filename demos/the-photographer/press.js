// A folding 4x5 with the same waist-level auxiliary finder, flash on
// the right upright and silver running rails as the finishing portrait.
import * as T from 'three';
import {optics as chip,knob,lens,stud,turn} from './optical.js';

const pi=Math.PI,black=0x202021,nickel=0xddcdb4,brass=0xd5a650;
const flat=[-pi/2,0,0];
function bellows(){
 const corners=[[1,1],[-1,1],[-1,-1],[1,-1],[1,1]];
 const p=[],uv=[],dye=[],ix=[],sketch=[];
 for(let face=0;face<4;face++){
  const [a,b]=corners[face],[c,d]=corners[face+1];
  for(let f=0;f<26;f++){
   const offset=p.length/3;
   for(let j=f;j<=f+1;j++){
    const v=j/26,pleat=(j%2?.00425:-.0034);
    const w=.069-.0186*v+pleat,h=.074-.02*v+pleat;
    for(let i=0;i<=3;i++){
     const t=[0,.091,.909,1][i],s=(i===1||i===2)?0:.0018;
     const x=w*(a*(1-t)+c*t),y=h*(b*(1-t)+d*t);
     const z=.048+.107*v+(j%2===0?s:-s);
     p.push(x,y+.118,z);
     uv.push(.018+.951*t,.042+v*.923);
     dye.push((j%2===0?.45:1.22)*(face===0?1.23:1)*(s?1.077:1))
    }
   }
   for(let i=0;i<3;i++){
    const k=offset+i;ix.push(k,k+1,k+4,k+1,k+5,k+4)
   }
   if(f%4===0){
    const h=offset+(f===24?12:28);
    sketch.push(offset,offset+3,h,offset+3,h+3,h)
   }
  }
 }
 const g=new T.BufferGeometry();
 for(const [key,src,len]of [['position',p,3],['uv',uv,2],['dye',dye,1]])
  g.setAttribute(key,new T.Float32BufferAttribute(src,len));
 g.setIndex(ix);g.computeVertexNormals();g.userData.pencil=sketch;
 return g
}

// Spun metal reflector with the two little mounting screws at four and eight.
// The fine teased filament is under a thin glass envelope, not a painted streak.
const bulb=new T.MeshPhongMaterial({color:0xe0edf5,specular:0xfffffd,shininess:83,
 transparent:true,depthWrite:false,opacity:.176});
function flash(b,k,x,y,z){
 const basis=b.basis;
 b.basis=basis.clone().multiply(new T.Matrix4().makeRotationY(-.11).setPosition(x,y,z));
 const bowl=[[.014,.003],[.018,-.002],[.031,.001],[.046,.008],[.064,.019],
  [.074,.033],[.076,.037],[.075,.039],[.074,.039],[.073,.037]];
 for(let i=13;i>=0;i--){
  const u=i/13;
  bowl.push([.016+.057*u,.0037+.031*(.28*u+.72*u*u)+(i%2?.00022:0)])
 }
 turn(b,0,0,0,bowl,0xd6d1c0,k.nickel,57);
 turn(b,0,0,0,[[.013,-.008],[.017,-.006],[.017,.006],[.014,.012],[0,.012]],black,k.paint);
 turn(b,0,0,0,[[.008,.008],[.009,.009],[.009,.019],[.006,.022],[0,.022]],brass,k.nickel);
 for(const s of [-1,1]){
  stud(b,k,s*.034,-.023,.0138,.0022,s*1.15);
  b.rod([s*.003,.0004,.019],[s*.004,.0015,.038],.00035,brass,k.nickel,5)
 }
 const wire=[];
 for(let i=0;i<=40;i++){
  const t=i/40;
  wire.push(new T.Vector3((t-.5)*.013,.004*Math.sin(t*pi*8),.036+.006*Math.cos(t*7*pi)))
 }
 const curve=new T.TubeGeometry(new T.CatmullRomCurve3(wire),59,.00049,4,false);
 curve.userData.pencil=[];
 b.add(curve,0,0,0,1,1,1,0xe2dccb,k.nickel);
 turn(b,0,0,0,[[.007,.019],[.009,.022],[.01,.027],[.013,.033],[.014,.041],
  [.013,.046],[.01,.052],[.007,.054],[0,.055]],0xe2e7ed,bulb,31);
 b.basis=basis
}
function battery(b,k){
 const x=.115,y=.035,z=.023;
 turn(b,x,y,z,[[0,0],[.0165,.001],[.018,.003],[.018,.008],[.016,.01],[.016,.183],
   [.017,.185],[.017,.19],[.015,.194],[.015,.233],[.012,.245],[.007,.252],[0,.252]],
   nickel,k.nickel,32,null);
 for(const t of [.019,.157,.189,.214]){
  turn(b,x,y+t,z,[[.016,0],[.0176,.001],[.018,.004],[.018,.012],[.017,.014]],
    black,k.paint,24,null)
 }
 for(const h of [.058,.196]){
  b.box(.095,h,z,.047,.014,.016,brass,k.nickel);
  stud(b,k,.101,h,z+.009,.0028,-.235)
 }
 flash(b,k,x,.292,.023)
}
const plain=new T.BoxGeometry(),fold=bellows();
export function skin(b,k,x,y,z,w,h,d,tone=0x494343,rot){
 b.add(plain,x,y,z,w,h,d,tone,k.black,rot,chip.hide)
}
function runners(b,k){
 b.box(0,.009,.091,.173,.017,.266,black,k.paint);
 b.box(0,.016,.116,.164,.011,.212,0x26221d,k.paint);
 for(const s of [-1,1]){
  const x=s*.076;
  b.box(x,.028,.129,.009,.014,.2,nickel,k.nickel);
  b.box(x,.036,.129,.011,.0025,.2,0x87705a,k.nickel);
  b.box(x-.003*s,.029,.131,.002,.006,.189,black,k.paint);
  b.box(x,.038,.157,.014,.006,.037,brass,k.nickel);
  b.box(x,.041,.157,.017,.004,.009,black,k.paint);
  b.box(x,.033,.224,.014,.025,.009,0x979085,k.nickel);
  b.box(s*.061,.027,.131,.007,.007,.174,0x62452b,k.nickel);
  for(let i=0;i<43;i++){
   b.box(s*.061,.031,.062+.00352*i,.007,.002,.0016,nickel,k.nickel)
  }
  b.rod([x,.032,.19],[x+s*.008,.099,.103],.0027,nickel,k.nickel,6);
  b.rod([x+s*.008,.099,.103],[x,.157,.05],.0032,nickel,k.nickel,6);
  stud(b,k,x+s*.008,.099,.102,.0045,-.72,brass);
  b.box(x,.108,.156,.004,.133,.016,nickel,k.nickel);
  b.box(x,.116,.165,.0045,.074,.0028,0x433530,k.paint);
  knob(b,k,x,.178,.167,.008,.007,15)
 }
 b.plane(-.052,.024,.139,.144,.017,0xfffbe7,k.labels,[-pi/2,0,pi/2,'XYZ'],chip.scale);
 b.box(-.052,.025,.158,.025,.001,.0018,0x8c2512,k.paint);
 b.box(0,.019,.224,.133,.031,.008,0x363231,k.paint);
 b.plane(0,.021,.2284,.104,.0171,0xfff7ea,k.labels,null,chip.press);
 for(const s of [-1,1])stud(b,k,.061*s,.018,.2284,.0037,s*1.51);
}
function front(b,k){
 b.box(0,.119,.158,.133,.126,.014,0x161515,k.paint);
 b.box(0,.119,.167,.117,.114,.006,0x7e7967,k.nickel);
 skin(b,k,0,.119,.171,.103,.109,.008,0x363332);
 for(const a of [-1,1]){
  for(const y of [.068,.17])stud(b,k,a*.057,y,.171,.0029,a*.31);
  b.box(.065*a,.119,.166,.006,.084,.009,nickel,k.nickel);
  b.box(0,.119+.058*a,.17,.046,.004,.006,brass,k.nickel);
 }
 lens(b,k,0,.119,.175,.0465,.065);
 b.rod([.042,.122,.182],[.062,.138,.166],.0014,brass,k.nickel);
 b.box(.047,.14,.181,.008,.007,.004,0x800f09,k.paint);
}
function back(b,k){
 skin(b,k,0,.115,-.048,.175,.204,.013,0x24211f);
 for(const s of [-1,1]){
  b.box(s*.073,.116,-.058,.012,.163,.01,nickel,k.nickel);
  b.box(0,.116+s*.079,-.058,.157,.008,.011,0x463e31,k.nickel);
  b.box(s*.068,.116,-.067,.004,.154,.006,black,k.paint);
  for(const h of [.047,.185]){
   b.add(pin,s*.074,h,-.064,.003,.003,.001,brass,k.nickel)
  }
 }
}
const pin=new T.SphereGeometry(1,8,5);
function finder(b,k){
 // Waist finder and folding hood. Each return is pressed thin steel.
 b.box(0,.229,.003,.153,.019,.091,black,k.paint);
 b.box(0,.238,.002,.139,.003,.084,brass,k.nickel);
 skin(b,k,.011,.267,-.039,.118,.061,.002,0x414143);
 for(const s of [-1,1]){
  b.box(.011+.059*s,.264,.001,.002,.05,.079,0x2e2e2b,k.paint);
  b.box(.011+.057*s,.241,.001,.004,.003,.078,brass,k.nickel);
  b.rod([s*.045,.237,.033],[s*.054,.288,-.04],.00154,nickel,k.nickel,5)
 }
 skin(b,k,.011,.261,.039,.118,.043,.004,0x3e403e);
 b.box(.011,.282,.04,.123,.003,.006,nickel,k.nickel);
 b.box(-.065,.232,.021,.031,.032,.064,black,k.paint);
 turn(b,-.065,.232,.053,[[.015,0],[.015,.003],[.012,.005],[.009,.005]],nickel,k.nickel,23);
 turn(b,-.065,.232,.055,[[.011,0],[.008,.004],[0,.005]],0x1a2933,k.glass,21)
}
function handle(b,k){
 const pts=[[-.084,.048],[-.113,.061],[-.126,.116],[-.119,.165],[-.086,.192]];
 const sling=new T.CatmullRomCurve3(pts.map(([x,y])=>new T.Vector3(x,y,0)));
 const ribbon=new T.TubeGeometry(sling,25,1,8,false);
 const attr=ribbon.attributes.position,centre=new T.Vector3();
 for(let i=0;i<attr.count;i++){
  sling.getPointAt(Math.floor(i/9)/25,centre);
  const {x,y}=centre;
  attr.setXYZ(i,x+.0045*(attr.getX(i)-x),y+.0045*(attr.getY(i)-y),.0173*attr.getZ(i))
 }
 ribbon.computeVertexNormals();ribbon.computeBoundingSphere();
 b.add(ribbon,0,0,0,1,1,1,0x724022,k.black,null,chip.hide);
 for(const h of [.048,.192]){
  b.box(-.093,h,0,.007,.024,.049,0x6e5430,k.nickel);
  b.rod([-.099,h-.009,-.023],[-.099,h-.009,.023],.0038,brass,k.nickel)
 }
}
export function press(b,k,origin,ground){
 const basis=b.basis;b.basis=origin;
 skin(b,k,0,.116,0,.176,.215,.095,0x585859);
 for(const s of [-1,1]){
  skin(b,k,s*.085,.115,.043,.011,.213,.019);
  b.box(s*.078,.113,.055,.005,.209,.003,nickel,k.nickel);
  b.box(s*.091,.112,-.041,.003,.204,.007,nickel,k.nickel);
  for(const h of [.024,.211])stud(b,k,.084*s,h,.053,.003,1.2*s)
 }
 b.add(fold,0,0,0,1,1,1,0x544f4b,k.black,null,chip.hide);
 runners(b,k);front(b,k);back(b,k);battery(b,k);finder(b,k);handle(b,k);
 // Ground glass appears upside down when seen from the back.
 b.plane(0,.116,-.0621,.119,.14875,0xffffff,ground,[0,pi,pi,'YXZ']);
 for(const s of [-1,1]){
  for(const t of [-1,1]){
   b.box(t*.062,.116+s*.071,-.065,.005,.013,.008,brass,k.nickel)
  }
  skin(b,k,s*.068,.116,-.099,.003,.147,.07,0x453f3b,[0,s*-.045,0]);
  skin(b,k,0,.116+s*.076,-.099,.136,.003,.079,0x3d3935)
 }
 b.basis=basis
}
