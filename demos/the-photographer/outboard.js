import * as T from 'three';
import {leaf,slide} from './junction.js';
import {elevation} from './frontage.js';
import {texture,Batch,mat,basic} from './batch.js';
import {random} from './grain.js';
import {displayAtlas,rect} from './display.js';
// Two different runs of upper stories, divided at their party walls. A distant
// block still needs its own roofline, not just a billboard in front of the sky.
const loft=[[0,146,87],[146,253,87],[253,394,85],[394,573,82],[573,705,83],[705,861,89],[861,1000,91]];
const office=[[0,176,144],[176,386,153],[386,586,201],[586,794,154],[794,1000,153]];
function row(b,skin,stock,x,near,dir,bricks,r){
 const length=51.2,span=bricks?loft:office;
 const cut=bricks?888:819;
 const floor=bricks?4.28:4.75;
 const grid=bricks?22.43:19.12;
 const palette=bricks?[0x482e29,0x613c30,0x352c25]:[0x836550,0x785641,0x917461];
 const sign=[0x253432,0x593225,0x162e33,0x493332,0x4a4941];
 const side=Math.sign(x),yaw=-side*Math.PI/2;
 b.basis=new T.Matrix4().makeRotationY(yaw).setPosition(x,.15,near+dir*length*.5);
 for(const [i,[first,last,top]] of span.entries()){
  const w=(last-first)*length/1000,u=(first+last-1000)*length/2000;
  const height=floor+(cut-top)*grid/1000+r()*.58;
  const inset=.045+.21*r(),wall=palette[i%3],cornice=bricks?0x634632:0xb2a592;
  b.box(u,height*.5,inset-3.03,w+.005,height,6.03,wall);
  b.plane(u,(height+floor)*.5,inset,w,height-floor,0xfff9ef,skin,null,[first/1000,(1000-cut)/1000,(last-first)/1000,(cut-top)/1000]);
  b.box(u,height-.151,inset+.044,w,.141,.24,cornice);
  b.box(u,height,inset+.05,w+.07,.084,.48,0x433734);
  b.box(u+(.15+r()*.32)*w,height+.46,-.48,.59,.93,.88,wall);
  b.box(u-.11*w,height+.79,-2.24,.89,1.61,.67,cornice);
  b.box(u-.11*w,height+1.62,-2.24,1.03,.116,.75,wall);
  const trim=sign[(i+(dir>0?3:0))%sign.length];
  // Low glass behind deep cast-iron uprights. The texture supplies the lintel.
  b.plane(u,floor-1.02,inset,w,2.04,0xfff5e7,skin,null,[first/1000,.001,(last-first)/1000,(1000-cut)/1000]);
  b.box(u,floor,inset+.057,w,.102,.31,trim);
  const y=floor-1.97;
  b.box(u,y*.5,inset+.034,w,y,.087,0x241f18);
  const count=Math.max(3,Math.round(w/1.45));
  for(let j=0;j<count;j++){
   const dx=w/count,a=u-w*.5+dx*(.5+j);
   b.box(a,y*.5,inset+.085,dx-.065,y-.18,.016,j%2?0x202523:0x252422);
   b.box(a-dx*.49,y*.5,inset+.082,.065,y,.13,trim);
   b.box(a,.153,inset+.109,dx,.283,.123,trim);
   const pic=rect((3*i+Math.floor(j/2)+5+(dir===1?3:0))%14);
   const half=pic[2]/2;
   b.plane(a,y*.537,inset+.099,dx-.116,y-.459,j%4?0xaa9f8d:0x696154,stock,null,
    [pic[0]+half*(j%2),pic[1]+.009,half,.211]);
   b.box(a,y-.37,inset+.113,dx,.042,.065,trim);
  }
  for(const s of [-1,1]){
   b.box(u+s*(w*.5-.09),floor*.5,inset+.11,.192,floor,.31,cornice);
   b.box(u+s*(w*.5-.09),.18,inset+.18,.29,.36,.44,wall);
  }
 }
 b.basis=null
}
export async function extensions(scene){
 const [a,b,stock]=await Promise.all([texture('scene/garment.webp'),texture('scene/civic.webp'),displayAtlas(),
  junction(scene,'eastView',60,.5043,.645),junction(scene,'westView',-139,.482,.71)]);
 const skins=[mat(a),mat(b)],r=random(256),works=new Batch();
 const lit=basic(null),interiors=basic(stock),strip=elevation(works);
 for(const dir of [-1,1]){
  const near=dir<0?-96:16;
  for(const s of [-1,1]){
   const brick=dir*s===1;
   row(works,skins[brick?0:1],interiors,s*11.48,near,dir,brick,r);
   strip.section();
  }
 }
 strip.section();
 const outer=works.flush(scene,false);strip.index(outer);outer.name='Market Street • the next two blocks'
}

// Street-level contact print at each vanishing point. Keep the distant road
// visible below head height; remove the middle of its sky for the moving vault.
async function junction(scene,name,z,vanX,vanY){
 const map=await texture('scene/'+name+'.webp',false,4);
 const sign=z>0?-1:1;
 const height=27.8*1216/1792;
 const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false});
 mat.customProgramCacheKey=()=>name;
 mat.onBeforeCompile=s=>{
  slide(s,sign);
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 a=vMapUv;
   float fall=abs(a.x-.5);
   float fadeOut=1.-smoothstep(.34+fall*.6,.49+fall*.95,a.y);
   float edge=smoothstep(.0,.078,min(a.x,1.-a.x));
   // The two prints meet the tracks on an 8 m lap, not a hard seam.
   // Keep the lap inside the modelled street even at the opposite end.
   float dx=abs((a.x-${vanX})*27.8);
   float dy=1.64+(a.y+${vanY}-1.)*${height}-.149*smoothstep(6.425,6.57,dx);
   float approach=abs(cameraPosition.z-(${z.toFixed(1)}));
   float lap=clamp(1.56*8.6/(approach+8.6),.04,.257);
   float grain=.037*(sin(17.78*dx)+.62*sin(dx*34.7));
   float toe=smoothstep(.01,1.,dy/lap+grain);
   diffuseColor.a*=fadeOut*edge*.98*toe;
   outgoingLight=mix(outgoingLight,vec3(.65,.57,.47),.096);
   #include <opaque_fragment>`)
 };
 const width=27.8;
 const view=new T.Mesh(leaf(width,height,vanX,vanY,sign),mat);
 view.rotation.y=z>0?Math.PI:0;
 view.position.set(sign*(.5-vanX)*width,1.64+(vanY-.5)*height,z);
 view.renderOrder=-7;scene.add(view)
}
