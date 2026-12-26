import * as T from 'three';
import {mat,basic} from './batch.js';
import {bake as slice} from './cherry.js';
import {dish} from './porcelain.js';
import {counterFinish} from './countertop.js';
const cuts={
 table:[8,8,1484,730],cup:[1508,8,532,532],heel:[1508,556,532,182],
 filling:[8,754,930,309],lid:[8,1079,930,401],roll:[954,1340,610,140],
 rose:[954,754,610,570],check:[1580,754,460,726]
};
export function sample(key){
 const [x,y,w,h]=cuts[key];
 return [x/2048,1-(y+h)/1488,w/2048,h/1488]
}
export function bake(b,x,y,z,menu){
 slice(b,x,y,z,menu,sample)
}
export function coffee(b,x,y,z,lunch,lip){
 const liquid=new T.CircleGeometry(.04755,62);
 b.add(liquid,x,y,z,1,1,1,0xffffff,lunch.drink,[-Math.PI/2,0,lip?.17:-.53],sample('cup'))
}
export function check(b,x,y,z,lunch){
 const paper=new T.PlaneGeometry(.089,.146,13,22);
 const p=paper.attributes.position;
 for(let n=0;n<p.count;n++){
  const u=paper.attributes.uv.getX(n),v=paper.attributes.uv.getY(n);
  p.setZ(n,.001+.004*(1-u)**7+.008*v**9+.003*Math.exp(-Math.abs(v-.523)*29))
 }
 paper.computeVertexNormals();
 b.add(paper,x+.511,y,z-.124,1,1,1,0xf5ead1,lunch.paper,[-Math.PI/2,0,.219],sample('check'))
}
// Leave the photographic detail visible inside the glass; use just
// a little of the light reflected from the street to describe volume.
function wet(map,gloss){
 const layer=new T.MeshPhongMaterial({map,vertexColors:true,shininess:gloss>.1?78:39,specular:gloss>.1?0x350c08:0x9a7441,side:T.DoubleSide});
 layer.customProgramCacheKey=()=>'counter'+gloss;
 layer.onBeforeCompile=s=>{
  const mix=`
   outgoingLight=mix(outgoingLight,diffuseColor.rgb,.643);
   vec3 r=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
   float glint=pow(max(0.,dot(r,normalize(vec3(-.74,.53,-.29)))),23.);
   vec3 n=diffuseColor.rgb;
   vec3 bounce=${gloss>.1?'sqrt(max(n,vec3(.0)))*vec3(.79,.66,.59)':'vec3(1.,.793,.61)'};
   outgoingLight+=bounce*glint*${gloss};
   float moist=smoothstep(.001,.06,n.r)*smoothstep(.012,.045,n.r-2.5*n.g);
   float pane=1.-smoothstep(.28,.312,abs(r.z+.21*r.y));
   pane*=smoothstep(.045,.09,r.y)*(1.-smoothstep(.74,.81,r.y));
   pane*=smoothstep(.006,.034,abs(r.z-.022))*(1.-smoothstep(-.77,-.21,r.x));
   float gleam=pow(max(.0,dot(r,normalize(vec3(.16,.83,-.43)))),113.);
   float shine=pow(max(.0,dot(r,normalize(vec3(-.78,.522,-.09)))),149.);
   float fres=pow(max(.0,1.-abs(dot(normalize(vViewPosition),normal))),2.);
   float light=${gloss>.1?'(.012+.239*moist)*smoothstep(.009,.19,n.r)':gloss>.04?'1.':'0.042'};
   outgoingLight+=light*(vec3(1.,.84,.72)*(.159*gleam+.356*shine)
    +mix(vec3(.71,.91,1.0),vec3(1.,.48,.32),moist)*(.011*fres+(.009+fres*.068)*pane));
  `;
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',mix+'\n#include <opaque_fragment>')
 };
 return layer
}
export function lunch(map){
 return {jam:wet(map,.101),lid:wet(map,.027),drink:wet(map,.061),formica:counterFinish(map),
  syrup:dish(1.64,.077),
  paper:mat(map,{side:T.DoubleSide})}
}

// A proof waiting to be collected in the photographer’s shop. The
// glazing and its reflection are shared with the cameras behind it.
export function contactPrint(b,map){
 const stand=new T.Matrix4().makeRotationFromEuler(new T.Euler(-.154,0,-.059));
 const wall=b.basis;
 b.basis=wall.clone().multiply(stand.setPosition(-1.376,1.123,.134));
 b.box(0,0,-.012,.389,.427,.02,0x563928);
 b.box(0,0,0,.373,.409,.008,0xe3bd78);
 b.box(0,0,.006,.358,.393,.007,0xf3e1b9);
 b.plane(0,.021,.0108,.336,.315,0xfcf2d8,basic(map),null,sample('rose'));
 for(const side of [-1,1]){
  b.box(.136*side,-.206,.0,.049,.025,.074,0x664730);
  b.box(.136*side,-.193,.036,.034,.019,.005,0xc5894b)
 }
 b.basis=wall
}
