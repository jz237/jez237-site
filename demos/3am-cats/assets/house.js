import * as T from './three.module.min.js';
import {swatch,loadPrints} from './surfaces.js';
import {bedding} from './weight.js';

async function unpack(name){
  const response=await fetch(new URL(name,import.meta.url));
  if(!response.ok) throw Error('Missing house asset: '+name);
  const stream=response.body.pipeThrough(new DecompressionStream('gzip'));
  return new Response(stream).arrayBuffer();
}
export async function makeHouse(scene){
  const [bin,data]=await Promise.all([unpack('house.bin'),unpack('light.bin'),loadPrints()]);
  const len=new DataView(bin).getUint32(0,true);
  const meta=JSON.parse(new TextDecoder().decode(new Uint8Array(bin,4,len)));
  const {width,height,props,sections}=meta, bytes=new Uint8Array(data);
  if(width*height*3!==bytes.length)throw Error('Mismatched light map');
  for(let i=3;i<bytes.length;i++)bytes[i]+=bytes[i-3];
  const rgba=new Uint8Array(width*height*4);
  for(let i=0,j=0;i<bytes.length;i+=3,j+=4){
    rgba[j]=bytes[i];rgba[j+1]=bytes[i+1];rgba[j+2]=bytes[i+2];rgba[j+3]=255;
  }
  const lux=new T.DataTexture(rgba,width,height,T.RGBAFormat,T.UnsignedByteType);
  lux.magFilter=lux.minFilter=T.LinearFilter;lux.needsUpdate=true;
  let offset=4+Math.ceil(len/4)*4;
  const roots={},materials=new Map(),time={value:0},bed=bedding();
  function take(type,n){
    const v=new type(bin,offset,n);offset+=v.byteLength;return v;
  }
  for(let [zone,type,n,m]of sections){
    let root=roots[zone];
    if(!root){root=roots[zone]=new T.Group();root.name=zone;scene.add(root)}
    const geo=new T.BufferGeometry();
    const attr=(name,array,k,norm=false)=>geo.setAttribute(name,new T.BufferAttribute(array,k,norm));
    attr('position',Float32Array.from(take(Int16Array,n*3),x=>x*.0005),3);
    attr('normal',take(Int8Array,n*3),3,true);
    attr('tint',take(Uint8Array,n*3),3,true);
    attr('uv',Float32Array.from(take(Int16Array,n*2),x=>x/1024),2);
    attr('chart',take(Uint16Array,n*2),2);
    geo.setIndex(new T.BufferAttribute(take(Uint32Array,m),1));
    const slot=type==='window'&&zone!=='parlour'?'town':type;
    if(!materials.has(slot)){
      const map=swatch(slot);
      const options={
        polished:['oak','board','brass','iron','tile','check','slate','ceramic'].includes(type),
        metal:['brass','iron'].includes(type),
        pane:type==='window',
        hem:type==='drape',
        quilted:type==='quilt',
        frame:type==='view',
        folio:type==='page',
        reflector:['iron','slate','tile','brass'].includes(type),
        fire:type==='coal',
        silky:['drape','quilt','linen','rug'].includes(type)
      };
      const defs=Object.fromEntries(Object.keys(options).filter(k=>options[k]).map(k=>[k,1]));
      const mat=new T.ShaderMaterial({
        uniforms:{map:{value:map},lux:{value:lux},clock:time,scale:{value:new T.Vector2(.5/width,.5/height)},
          footprints:bed.pads,footCount:bed.count},
        vertexShader:vs,fragmentShader:fs,defines:defs,
        side:['drape','quilt','leaf','page','linen','gauze','shade','lamp','paperfold','coal','star'].includes(type)?T.DoubleSide:T.FrontSide
      });
      materials.set(slot,mat);
    }
    const mesh=new T.Mesh(geo,materials.get(slot));
    mesh.name=zone+' · '+type;root.add(mesh);
  }
  if(offset!==bin.byteLength)throw Error('Invalid geometry');
  return {roots,props,time,pieces:meta.pieces,materials,bed};
}
const vs=`
attribute vec3 tint;
attribute vec2 chart;
uniform sampler2D lux;
uniform float clock;
uniform vec2 scale;
#ifdef quilted
  uniform vec3 footprints[12];
  uniform int footCount;
#endif
varying vec3 vN,vP,vC,vL;
varying vec2 vUv,vLight;
varying float kind;
void main(){
  vP=position; vN=normal; vC=tint; vUv=uv;
  #ifdef quilted
    for(int i=0;i<12;i++){
      if(i>=footCount)break;
      vec2 d=position.xz-footprints[i].xy;
      float r=dot(d,d);
      if(r>.059)continue;
      float bite=footprints[i].z*exp(-142.*r);
      vP.y-=bite;
      vN.xz-=d*284.*bite;
      vC*=1.-6.4*bite-.133*exp(-49.*r);
    }
  #endif
  #ifdef hem
    float motion=(1.-smoothstep(.05,2.46,position.y))*.038;
    vP+=vec3(.61,.156,1.)*motion*(sin(clock*1.522+position.y*2.)+.31*sin(clock*3.+position.x*5.));
  #endif
  #ifdef folio
    float hand=step(0.,dot(position.xz-vec2(-.611,-3.287),vec2(.823,-.569)));
    vUv.x=(vUv.x+hand)*.5;
  #endif
  #ifdef frame
    vec2 cell=position.z>4.?vec2(1.,0.):position.x< -3.?vec2(0.,0.):position.x>2.?vec2(0.,1.):vec2(1.,1.);
    vUv=(vUv+cell)*.5;
  #endif
  vLight=mod(chart,16384.)*scale;
  kind=chart.y>=16384.?2.:step(16384.,chart.x);
  vL=texture2D(lux,vLight).rgb;
  gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
}
`;
const fs=`
varying vec3 vN,vP,vC,vL;
varying vec2 vUv,vLight;
varying float kind;
uniform sampler2D lux,map;
uniform float clock;
float gloss(vec3 refl,vec3 p,float e){
  vec3 v=p-vP;
  return pow(max(0.,dot(refl,normalize(v))),e)/(1.+dot(v,v)*.56);
}
void main(){
  vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;
  vec3 v=cameraPosition-vP;
  float depth=length(v);
  v/=max(.0001,depth);
  vec4 texel=texture2D(map,vUv);
  if(texel.a<.44)discard;
  vec3 pigment=texel.rgb*vC;
  vec3 light=mix(vL,texture2D(lux,vLight).rgb,step(.5,kind))*1.98;
  vec3 color=pigment*light;
  if(kind>1.5)color=pigment*1.09;
  #ifdef pane
    color=pigment*1.35+vec3(.037,.07,.116);
  #endif
  #ifdef fire
    color*=.96+.08*sin(clock*4.+vP.y*27.)+.045*sin(clock*6.1+vP.x*30.);
  #endif
  #ifdef reflector
    vec3 pool=vP-vec3(3.101,.476,-2.55);
    float bounce=max(0.,1.-dot(pool,pool)*1.463);
    color+=vec3(.242,.087,.024)*bounce*bounce*(.775+.16*sin(2.61*clock+vP.z*12.)+.088*cos(4.05*clock-vP.y*14.));
  #endif
  #ifdef polished
    vec3 r=reflect(-v,n);
    vec3 warm=vec3(1.,.66,.29);
    float hot=gloss(r,vec3(1.81,1.16,-3.92),34.)+gloss(r,vec3(-3.14,1.22,1.55),38.)
         +gloss(r,vec3(-6.15,2.09,-2.18),30.)+gloss(r,vec3(3.06,.42,-2.55),11.);
    float cool=gloss(r,vec3(.38,1.83,-5.38),8.)+gloss(r,vec3(3.7,1.84,3.1),9.)+gloss(r,vec3(-8.,1.94,-2.99),9.);
    vec3 spec=warm*hot+vec3(.47,.71,1.)*cool;
    float edge=pow(clamp(1.-dot(n,v),0.,1.),3.);
    #ifdef metal
      color+=light*(spec*1.18+.14*edge)*mix(vec3(1.),pigment,.52);
    #else
      color+=light*spec*(.26+.25*edge)*texel.r;
    #endif
  #endif
  #ifdef silky
    color+=light*.06*pow(1.-abs(dot(n,v)),2.);
  #endif
  // Warm shoulder, cool shadows, a breath of dust over long sight lines.
  color=max(vec3(0.),color);
  vec3 bright=max(color-.68,0.);
  color=min(color,vec3(.68))+bright/(1.+bright*2.15);
  color=mix(color,vec3(.085,.135,.215),smoothstep(1.,14.,depth)*.30);
  gl_FragColor=vec4(color,1.);
}`;
