// The other two cameras on the sill. All distances in metres.
import * as T from 'three';
import {skin} from './press.js';
import {knob,turn,stud,lens,optics} from './optical.js';

const pi=Math.PI,grey=0xc3b8a8,gilt=0xa8895d,ink=0x251f1b,face=[pi/2,0,0];
function turret(b,k,x,y,z,r,h,yaw=0,tilt=0){
 const basis=b.basis;
 b.basis=basis.clone().multiply(new T.Matrix4().makeRotationFromEuler(
  new T.Euler(-pi/2,yaw,tilt,'ZYX')).setPosition(x,y,z));
 knob(b,k,0,0,0,r,h,14);
 b.basis=basis
}
export function reflex(b,k,shift){
 const wall=b.basis;b.basis=shift;
 skin(b,k,0,.069,0,.094,.137,.088,0x54504e);
 b.box(0,.061,.044,.084,.121,.007,grey,k.nickel);
 skin(b,k,0,.061,.048,.079,.116,.003);
 b.box(0,.131,.042,.095,.021,.014,ink,k.paint);
 b.plane(0,.131,.0492,.087,.012,0xf4ebd8,k.labels,null,optics.twin);
 for(const s of [-1,1]){
  for(const h of [.009,.112])stud(b,k,.035*s,h,.05,.0022,s*.36);
  b.box(.041*s,.139,0,.008,.005,.088,gilt,k.nickel);
  b.box(.039*s,.158,-.002,.002,.039,.07,ink,k.paint,[0,0,-.085*s]);
  b.box(0,.161,.036*s,.081,.044,.002,ink,k.paint);
  b.box(0,.182,.037*s,.079,.002,.003,grey,k.nickel);
  b.rod([s*.034,.141,-.033],[s*.038,.178,.031],.00125,gilt,k.nickel,5);
  turret(b,k,s*.047,.073,.007,.016,.015,0,-s*pi/2)
 }
 lens(b,k,0,.032,.049,.0238,.922);
 turn(b,0,.087,.049,[[.019,0],[.022,.001],[.023,.015],[.021,.02],[.016,.02]],ink,k.paint,38);
 turn(b,0,.087,.049,[[.022,.016],[.022,.018],[.021,.019],[.016,.019]],grey,k.nickel,38);
 turn(b,0,.087,.049,[[.017,.017],[.011,.019],[0,.021]],0x0c202a,k.glass,38);
 b.rod([-.067,.038,.01],[-.068,.081,.008],.0028,gilt,k.nickel,7);
 b.add(new T.SphereGeometry(1,10,7),-.069,.038,.01,.006,.006,.006,ink,k.paint);
 b.basis=wall
}

export function rangefinder(b,k,shift){
 const wall=b.basis;b.basis=shift;
 skin(b,k,0,.038,0,.105,.069,.041,0x644138);
 for(const s of [-1,1]){
  turn(b,.052*s,.006,0,[[.02,0],[.02,.053]],0x58362b,k.black,18,null,optics.hide);
  for(const [y,h]of [[0,.007],[.057,.012]]){
   turn(b,.052*s,y,0,[[0,0],[.02,0],[.021,.001],[.021,h-.001],[.02,h],[0,h]],
    grey,k.nickel,22,null);
   b.box(0,y+h*.5,0,.106,h,.042,grey,k.nickel)
  }
  turret(b,k,.054*s,.069,0,s===1?.014:.011,.009);
  b.box(.036*s,.063,.021,.012,.008,.002,blackMetal,k.paint);
  b.box(.036*s,.063,.0222,.009,.006,.0007,0x19242a,k.glass);
  stud(b,k,s*.04,.008,.021,.0028,.38)
 }
 b.box(.003,.069,.003,.049,.014,.035,grey,k.nickel);
 b.box(0,.068,.021,.015,.011,.0024,blackMetal,k.paint);
 b.box(0,.068,.0226,.012,.008,.001,0x0e212b,k.glass);
 turret(b,k,-.022,.07,.002,.007,.008);
 turn(b,0,.033,.02,[[.028,0],[.022,.019],[.021,.024],[.018,.025]],grey,k.nickel,35);
 lens(b,k,0,.033,.044,.019,.674);
 b.basis=wall
}
const blackMetal=0x241f1c;

const tin=new T.CylinderGeometry(.0126,.0126,.042,24,1,true,pi*.5);
export function cartridge(b,k,x,y,z,a){
 b.add(tin,x,y+.022,z,1,1,1,0xf6eee3,k.labels,[0,a,0],optics.stock);
 for(const dy of [0,.043]){
  turn(b,x,y+dy,z,[[0,0],[.0133,0],[.0133,.0012],[.0129,.002],[0,.002]],ink,k.paint,21,null)
 }
 turn(b,x,y+.045,z,[[.006,0],[.006,.005],[.004,.005],[.004,.001]],ink,k.paint,16,null);
 b.box(x+.0124*Math.cos(a),y+.022,z-.0124*Math.sin(a),.006,.042,.004,blackMetal,k.paint,[0,a,0])
}
