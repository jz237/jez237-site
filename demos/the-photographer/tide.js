import * as T from 'three';
import {spill,shoreline,west,silverline} from './spill.js';
export function rim(){
 const head=shoreline.concat(silverline);
 const bits=new Uint8Array(head.length*4);
 for(const [i,[,r,p,n]] of head.entries()){
  const a=Math.round((r-.63)/.74*65535);
  bits.set([a>>8,a&255,Math.round(p*126+127),Math.round(n*255)],i*4)
 }
 const t=new T.DataTexture(bits,shoreline.length,2,T.RGBAFormat);
 t.wrapS=T.RepeatWrapping;t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;
 return t
}
const fy=660/Math.tan(60.25*Math.PI/360);
const lit=n=>n.toFixed(8);
function axis([u,v,radius,angle,squash,d,rz]){
 const rx=radius*Math.sqrt(d*d-rz*rz)/fy;
 const k=[(u-1056)/fy,(v-730)/fy,Math.cos(angle),Math.sin(angle),1/rx,1/(rx*squash),1/rz];
 return `vec2 xy=vec2(w.x,-dot(w.yz,up))-forward*vec2(${lit(k[0])},${lit(k[1])});
 vec2 basis=vec2(${lit(k[2])},${lit(k[3])});
 return vec3(dot(basis,xy),dot(vec2(-basis.y,basis.x),xy),forward)*vec3(${k.slice(4).map(lit).join(',')});`
}
export const dampAir=`
uniform sampler2D tea;
vec3 drops(vec3 w,bool cool){
 // Inverse of the gate in cracks.js. The axes shear so the silhouette
 // of a sphere in this space exactly fits the stain on the flat plate.
 vec2 up=vec2(${lit(Math.cos(.042))},${lit(-Math.sin(.042))});
 float forward=dot(w.yz,vec2(up.y,-up.x));
 if(cool){${axis(west)}}
 ${axis(spill)}
}
vec4 boundary(vec2 p,bool cool){
 float u=atan(p.y,p.x+.000001)*.159154943+.0009765625;
 return texture2D(tea,vec2(u,cool?.75:.25));
}
float waterRadius(vec4 tape){return .63+.74*dot(tape.rg,vec2(256.,1.))/257.;}
float cloudAt(vec3 p,float t){
 vec2 f=p.xz*vec2(.634,.795)+p.y*vec2(-.883,1.719);
 f+=vec2(t*.061,-t*.033)+.81*noise(f*.68-vec2(0.,t*.044));
 return clouds(f);
}
// Optical thickness in each half of the bank. A low, cool core lies
// over the paving. Warmer streaks catch the raking light above it.
float vapour(vec3 p,float swirl,float draft){
 float crest=1.34+.78*(draft-.5)+1.49*(swirl-.5);
 float apron=1.-smoothstep(crest-.68,crest+1.08,p.y);
 float tail=1.-smoothstep(1.74,3.88,p.y+.55*(draft-.5));
 float veil=smoothstep(.347,.752,swirl);
 float shelf=1.-smoothstep(.014,.31,abs(p.y-crest+.54));
 return .034+.049*tail+(.037+.182*veil)*apron+.102*shelf*veil;
}
vec3 spillAt(vec3 color,vec3 eye,vec3 ray,float dist,float wet,bool cool){
 if(wet<.0001)return color;
 float lane=cool?${lit(west[5]/west[6])}:${lit(spill[5]/spill[6])};
 vec3 a=drops(eye-vec3(0.,1.615,4.),cool)-vec3(0.,0.,lane);
 vec3 b=drops(ray,cool);
 float t0=clamp(-dot(a,b)/dot(b,b),0.,dist);
 vec3 q=a+b*t0;
 if(dot(q,q)>1.918)return color;
 vec4 chart=boundary(q.xy,cool);
 float outer=waterRadius(chart)*(.939+.061*wet);
 // Entry and exit through the local lobe. Stop at the depth buffer,
 // so the clock face, window mullions and passersby split the fog.
 vec3 axes=vec3(1./outer,1./outer,1.);
 vec3 g=a*axes,h=b*axes;
 float k=1./dot(h,h);
 float mid=-dot(g,h)*k;
 vec3 sampleAt=g+h*mid;
 float off=dot(sampleAt,sampleAt);
 float reach=sqrt(max(0.,1.084-off)*k);
 float start=max(0.,mid-reach),stop=min(dist,mid+reach);
 float path=max(0.,stop-start);
 if(path<=0.)return color;
 float age=time*stillness;
 vec3 enter=eye+ray*start,extent=ray*path;
 float eddy=cloudAt(enter+extent*.227,age);
 float billow=cloudAt(enter+extent*.745,age);
 float smoke=.536*eddy+.464*billow;
 float lace=smoothstep(.38,.72,eddy);
 float front=vapour(enter+extent*.227,eddy,billow);
 float back=vapour(enter+extent*.745,billow,eddy);
 float penumbra=1.-smoothstep(.639,1.097,off+.2*(.41-smoke));
 float body=(.36+.64*penumbra)*(.52*front+.48*back);
 float density=1.-exp(-body*path*wet*(cool?.91:1.084)*smoothstep(.17,1.78,dist));
 vec3 veil=(cool?vec3(.762,.756,.738):vec3(.805,.713,.565))+vec3(.204,.22,.211)*(smoke-.437);
 color=mix(color,veil,density);
 // Trace one rusty tide line and the pale crease just inside it.
 float s=sqrt(max(0.,off));
 float ring=smoothstep(.0,1.34,path)*smoothstep(.0,2.47,start);
 s+=.024*(smoke-.498)*smoothstep(.045,1.2,length(eye-vec3(0.,1.615,4.)));
 float bend=chart.b-.5;
 float tide=1.-smoothstep(.004,.026,abs(s-1.));
 float faint=1.-smoothstep(.004,.014,abs(s-.833-bend*.051));
 float gleam=1.-smoothstep(.005,.019,abs(s-.969-bend*.012));
 float print=ring*wet*(.32+.902*chart.a)*(.24+.76*smoothstep(1.2,10.,start));
 print*=mix(.56,1.11,lace)*(cool?.62:1.);
 color=mix(color,vec3(.467,.214,.046),print*(.384*tide+.13*faint));
 color+=vec3(.11,.093,.068)*print*gleam;
 // The wet footprint is in the paving, not on the glass of the lens.
 vec3 last=a+b*dist;
 if(eye.y+ray.y*dist<.221){
  float r=waterRadius(boundary(last.xy,cool))*(.939+.061*wet);
  vec2 stone=eye.xz+ray.xz*dist;
  float fleck=clouds(stone*9.71);
  float pool=clouds(stone*2.08);
  float level=length(vec3(last.xy/r,last.z))+.043*(fleck-.5)+.167*(pool-.5);
  float water=1.-smoothstep(.0017,.019,abs(level-.956));
  float bloom=1.-smoothstep(.006,.093,abs(level-.951));
  float inset=1.-smoothstep(.002,.014,abs(level-.886+.083*(pool-.5)));
  float line=1.-smoothstep(.001,.014,abs(level-.933));
  float strength=wet*(.26+1.12*fleck)*smoothstep(0.,.377,path);
  float trace=(water*.414+bloom*.213+inset*.163)*(.72+.32*pool);
  color=mix(color,vec3(.321,.192,.091),strength*trace);
  color+=vec3(.114,.081,.069)*line*strength;
 }
 return color;
}
`;
