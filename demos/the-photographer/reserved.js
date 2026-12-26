// The bill of sale is pinned to the *back* of the number. It's possible
// to read it only from the counter, after the photograph has been turned.
import * as T from 'three';
import {sample} from './lunchroom.js';

const sphere=new T.SphereGeometry(1,12,8),PI=Math.PI;
function ticket(){
 const card=new T.PlaneGeometry(.119,.119,23,27);
 const {uv,position:p}=card.attributes,shade=[];
 for(let j=0;j<p.count;j++){
  const x=uv.getX(j),y=uv.getY(j);
  const fold=Math.exp(-Math.abs(y-.36-.033*x)*57);
  const corner=(x*x*(1-y))**6,lower=((1-y)*(1-x))**5;
  const bend=.00064+.00054*Math.cos(15*x+3*y)+.00187*fold;
  p.setZ(j,bend+.0084*corner+.003*lower);
  p.setY(j,p.getY(j)+.0024*corner+.001*lower);
  shade.push(.97-.11*fold-.084*lower-.12*corner+.041*Math.sin(15*x+3*y))
 }
 card.setAttribute('dye',new T.Float32BufferAttribute(shade,1));
 card.computeVertexNormals();return card
}

export function reserve(b,x,y,z,k){
 const origin=b.basis,brass=0xcc9750,night=0x562a17,gold=0xf4d894;
 b.basis=origin.clone().multiply(new T.Matrix4().makeRotationY(-.107).setPosition(x,y,z));
 const profile=[
  [.053,0],[.055,.0011],[.055,.0034],[.053,.0043],[.05,.0043],
  [.049,.0059],[.048,.007],[.031,.0072],[.018,.0091],[.014,.0122],
  [.012,.019],[.013,.021],[.0129,.023],[.007,.0244],[.0061,.028],
  [.0061,.071],[.008,.073],[.0084,.075],[.008,.077],[.01,.08],
  [.011,.091],[0,.091]
 ];
 const foot=new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),40);
 b.add(foot,0,0,0,1,1,.632,brass,k.brass);
 b.box(0,.147,0,.128,.129,.009,brass,k.brass);
 b.box(0,.147,.0043,.124,.125,.002,night,k.brass);
 b.plane(0,.147,.00541,.118,.119,0xfcecca,k.ink,null,sample.sign);
 for(const s of [-1,1]){
  const u=.062*s;
  b.rod([u,.084,.0045],[u,.21,.0045],.0022,gold,k.brass);
  b.rod([-.063,.147+u,.0045],[.063,.147+u,.0045],.002,gold,k.brass);
  for(const t of [-1,1])b.add(sphere,u,.147+.062*t,.0044,.0026,.0026,.0026,gold,k.brass)
 }
 b.add(ticket(),0,.147,-.0052,1,1,1,0xf6e6cc,k.ink,[0,PI,-.019],sample.slip);
 // A little folded steel spring that goes right over the top edge.
 b.box(0,.2128,-.001,.019,.0021,.0145,0xdaad63,k.brass);
 b.rod([-.012,.212,-.008],[.012,.212,-.008],.002,brass,k.brass);
 b.box(0,.209,.0056,.019,.007,.0013,brass,k.brass);
 b.box(0,.2056,-.0077,.012,.0131,.0015,brass,k.brass,[-.046,0,0]);
 b.add(sphere,0,.2,-.008,.006,.0025,.0015,0xb4783d,k.brass);
 b.basis=origin
}
