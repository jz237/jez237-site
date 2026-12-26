import * as T from './three.module.min.js';
import {glowLevel,sensitivity} from './optics.js';

// Four local light probes from the furnished rooms. Each face has eight
// pixels of overscan, so a rough piece of metal can sample over its edge.
const atlas={value:null};
export const reflectionFields={interior:atlas,embers:glowLevel,exposure:sensitivity};
export async function loadRooms(){
  if(atlas.value)return;
  const r=await fetch(new URL('rooms.bin?v=e9b23675e0f3',import.meta.url));
  if(!r.ok)throw Error('Missing room reflections');
  const picture=await createImageBitmap(new Blob([await r.arrayBuffer()],{type:'image/webp'}),
    {imageOrientation:'none',colorSpaceConversion:'none'});
  if(picture.width!==1536||picture.height!==1024)throw Error('Invalid room reflections');
  const map=new T.Texture(picture);
  map.flipY=false;map.needsUpdate=true;atlas.value=map;
}
export const polishGLSL=`
uniform sampler2D interior;
vec3 retrieve(vec3 d,float row,float rough){
  vec3 a=abs(d);
  float face;
  vec2 uv;
  if(a.x>=max(a.y,a.z)){
    face=d.x>0.?0.:1.;uv=vec2(sign(d.x)*d.z,-d.y)/a.x;
  }else if(a.y>=a.z){
    face=d.y>0.?2.:3.;uv=vec2(-d.x,sign(d.y)*d.z)/a.y;
  }else{
    face=d.z>0.?4.:5.;uv=vec2(-sign(d.z)*d.x,-d.y)/a.z;
  }
  vec2 cell=vec2(face,row)+.5+.46875*uv;
  return textureLod(interior,cell/vec2(6.,4.),rough).rgb;
}
// Box projection gives the reflection parallax as you walk past a table.
vec3 environmentAt(vec3 p,vec3 dir,float rough,bool glass){
  float zone=glass?3.:p.x< -3.8?2.:p.z>0.?1.:0.;
  vec3 centre=zone>1.5?vec3(-6.,1.625,-2.8):vec3(0.,1.625,zone>.5?2.8:-2.8);
  if(glass)centre=vec3(0.,1.625,2.8);
  vec3 extent=vec3(zone==2.?2.2:3.8,1.625,2.8);
  vec3 ray=mix(dir,vec3(.0001),lessThan(abs(dir),vec3(.0001)));
  vec3 edge=(centre+sign(ray)*extent-p)/ray;
  vec3 hit=p+ray*max(.009,min(edge.x,min(edge.y,edge.z)));
  vec3 at=zone==0.?vec3(.1,1.18,-2.92):zone==1.?vec3(.11,1.235,2.92):
          zone==2.?vec3(-5.92,1.42,-2.84):vec3(-.844,.811,1.398);
  vec3 reflected=retrieve(hit-at,zone,rough);
  if(zone==0.&&ray.x>.01){
    vec2 dist=p.yz+(3.079-p.x)*ray.yz/ray.x-vec2(.5,-2.55);
    float fire=1.-smoothstep(.57,1.04,length(dist*vec2(2.85,2.18)));
    reflected+=vec3(.77,.299,.078)*fire*(embers-.92);
  }
  return reflected*sqrt(exposure);
}`;
export const printGLSL=`
// Oil left on smooth glass: a loop with ridges about half a mm apart.
float printAt(vec2 p,float turn){
  vec2 axis=vec2(cos(turn),sin(turn));
  vec2 q=vec2(dot(p,axis),dot(p,vec2(-axis.y,axis.x)))*vec2(116.,78.);
  float r=length(q);
  float fade=(1.-smoothstep(.67,1.13,r))*(1.-smoothstep(.00023,.00081,length(fwidth(p))));
  q.x+=.146*q.y+.166*cos(q.y*3.5);
  q.y-=.18*cos(q.x*2.48);
  q.y*=1.-.62*smoothstep(.0,.72,q.y);
  float ridge=sin(117.*length(q)+1.87*sin(q.x*16.+q.y*.6)+.25*sin(36.*q.y));
  float gap=.8+.21*cos(31.*q.x+13.*q.y)+.14*sin(38.*q.y);
  return fade*(.26+.74*smoothstep(-.51,.618,ridge))*gap;
}`;
