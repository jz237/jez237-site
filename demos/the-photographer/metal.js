import * as T from 'three';
import {project,rect} from './evidence.js';

// Narrow shop-front reflections on a polished, slightly battered edge.
// Keep the horizon in world space while the viewer circles the keepsake.
function metal(tint,map=null,shine=.65){
 const m=new T.MeshPhongMaterial({map,color:tint,shininess:63,specular:0xfbd478});
 m.customProgramCacheKey=()=>('chased'+shine);
 m.onBeforeCompile=s=>{
  const env=`
   vec3 R=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
   float u=atan(R.x,R.z);
   float street=smoothstep(-.35,.5,R.y);
   float strip=abs(sin(3.*u+R.y*.13));
   float gleam=(1.-smoothstep(.07,.18,strip))*(.4+.65*street);
   float shade=1.-smoothstep(.15,.78,R.y);
   float panes=smoothstep(.26,.47,abs(sin(u*16.)))*
     (1.-smoothstep(.08,.13,abs(R.y-.087)));
   float soft=pow(max(dot(R,normalize(vec3(.31,.73,-.33))),0.),7.);
   vec3 gold=vec3(1.,.616,.151);
   vec3 env=gold*(.136+street*.68+shade*(.62*gleam+panes*.26-.162*strip));
   env+=vec3(1.,.94,.76)*(soft*.72+.136*gleam);
   float etch=clamp(diffuseColor.r*1.37,.063,1.);
   outgoingLight=mix(outgoingLight,env*etch,${shine})+.24*reflectedLight.directSpecular;
  `;
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',env+'\n#include <opaque_fragment>')
 };
 return m
}
// Unrolled arcs from the jeweler’s actual plate. Keep the inscription on
// one inner wall only. The brushwork stays put while two window lights
// move across it with the angle of the glass.
export function weddingBand(root,map){
 const section=[
  [.915,.028,.98,.917],[.963,.04,.95,.93],[.989,.14,.84,.96],[1,.36,.66,.99],
  [1,.595,.413,.72],[.987,.82,.182,.44],[.966,.946,.066,.29],[.934,1,.013,.162],
  [.91,.98,.044,.057],[.883,.855,.132,.021],[.88,.164,.926,.075],
  [.892,.06,.976,.36],[.915,.028,.98,.917]
 ];
 const alloy=new T.MeshPhongMaterial({map,shininess:55,specular:0x725332});
 alloy.customProgramCacheKey=()=>'rolled';
 alloy.onBeforeCompile=s=>{
  const coat=`
   vec3 r=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
   float t=atan(r.x,r.z);
   float strip=exp(-38.*abs(cos(2.*t+.35*r.y)));
   float light=pow(max(0.,dot(r,normalize(vec3(.61,.65,.27)))),12.);
   vec3 tint=vec3(1.,.718,.28);
   outgoingLight=mix(outgoingLight,diffuseColor.rgb*1.02,.883)
    +tint*(.175*strip+.32*light)*(.24+diffuseColor.r);
  `;
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',coat+'\n#include <opaque_fragment>')
 };
 const curve=section.map(([r,y])=>new T.Vector2(r*.0195,y*.0053));
 for(const back of [false,true]){
  const geo=new T.LatheGeometry(curve,94,back?Math.PI/2:-Math.PI/2,Math.PI);
  const {uv}=geo.attributes,[a,b,c,d]=rect(back?'inside':'outside');
  for(let i=0;i<uv.count;i++){
   const v=section[i%section.length][back?2:3],u=uv.getX(i);
   uv.setXY(i,a+c*(back?1-u:u),b+d*(1-v))
  }
  const part=new T.Mesh(geo,alloy);part.position.y=.00013;
  part.receiveShadow=true;root.add(part)
 }
}
// The fare's negative space is a real hole through the coin.
export function trolleyFare(root,map){
 const radius=.02296,outer=new T.Shape(),s=radius/252;
 outer.absarc(0,0,radius,0,Math.PI*2,false);
 const hole=new T.Path(),cx=14*s,cy=-46*s,r=52.7*s;
 hole.moveTo(-24*s,-185*s);hole.lineTo(-10*s,-92*s);
 hole.absarc(cx,cy,r,-2.044,-1.098,true);
 hole.lineTo(54*s,-185*s);hole.closePath();
 outer.holes.push(hole);
 const geom=new T.ExtrudeGeometry(outer,{depth:.00395,bevelSize:.00025,
   bevelThickness:.00029,bevelSegments:2,curveSegments:44});
 project(geom,'fare',1/(512*s));
 const face=new T.MeshPhongMaterial({map,bumpMap:map,bumpScale:.00056,
    color:0xfff8ed,shininess:23,specular:0x7a6341});
 const piece=new T.Mesh(geom,[face,metal(0x836037,null,.29)]);
 piece.rotation.x=-Math.PI/2;piece.position.y=.00043;
 piece.receiveShadow=true;root.add(piece);
 const edge=new T.Mesh(new T.TorusGeometry(.02184,.00041,7,88),metal(0xe4be77,null,.46));
 edge.rotation.x=-Math.PI/2;edge.position.y=.00454;root.add(edge)
}
