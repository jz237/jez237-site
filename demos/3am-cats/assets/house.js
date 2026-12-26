import * as T from './three.module.min.js';
import {swatch,loadPrints} from './surfaces.js';
import {bedding} from './weight.js';
import {loadSkins} from './skins.js';
import {glass} from './glazing.js';
import {boards,upholster,lint,subfloor,boardVS,wearGLSL} from './matter.js';
import {shadeFields,shadowsGLSL} from './shadows.js';
import {polishGLSL,reflectionFields,loadRooms} from './polish.js';

async function unpack(name){
  const response=await fetch(new URL(name,import.meta.url));
  if(!response.ok) throw Error('Missing house asset: '+name);
  const stream=response.body.pipeThrough(new DecompressionStream('gzip'));
  return new Response(stream).arrayBuffer();
}
export async function makeHouse(scene,{probe=false}={}){
  const [bin,data]=await Promise.all([unpack('house.bin'),unpack('light.bin'),loadPrints(),loadSkins(),probe?null:loadRooms()]);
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
  const draft={value:new T.Vector2()};
  const roots={},materials=new Map(),time={value:0},bed=bedding(),illumination=shadeFields();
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
    const upholstered=type==='linen'&&zone==='parlour';
    if(upholstered){upholster(geo,lux);bed.bind(geo,true)}
    if(type==='quilt'&&zone==='bed')bed.bind(geo,false);
    const slot=upholstered?'seat':type==='window'&&zone!=='parlour'?'town':type;
    if(!materials.has(slot)){
      const map=swatch(upholstered?type:slot);
      const options={
        roomReflection:!probe&&['oak','board','brass','iron','tile','slate','ceramic'].includes(type),
        timber:type==='oak'||type==='board',
        upholstered,
        polished:['oak','board','brass','iron','tile','check','slate','ceramic'].includes(type),
        metal:['brass','iron'].includes(type),
        pane:type==='window',
        hem:type==='drape',
        quilted:type==='quilt'||type==='linen',
        frame:type==='view',
        folio:type==='page',
        reflector:['iron','slate','tile','brass'].includes(type),
        fire:type==='coal',
        silky:['drape','quilt','linen','rug'].includes(type)
      };
      const defs=Object.fromEntries(Object.keys(options).filter(k=>options[k]).map(k=>[k,1]));
      const mat=new T.ShaderMaterial({
        uniforms:{...illumination,...reflectionFields,map:{value:map},lux:{value:lux},clock:time,scale:{value:new T.Vector2(.5/width,.5/height)},
          footprints:bed.pads,footCount:bed.count,draft,afterimage:bed.after,traceCount:bed.traces,force:bed.force,loads:bed.loads},
        vertexShader:vs,fragmentShader:fs,defines:defs,
        side:['drape','quilt','leaf','page','linen','gauze','shade','lamp','paperfold','coal','star'].includes(type)?T.DoubleSide:T.FrontSide
      });
      materials.set(slot,mat);
    }
    if(type==='oak'&&zone!=='scullery'){
      if(!materials.has('floor')){
        const base=materials.get(slot);
        materials.set('floor',new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,
          defines:{...base.defines,floorOak:1},uniforms:base.uniforms}));
      }
      const floor=new T.Mesh(boards(geo),materials.get('floor'));
      floor.name=zone+' · planks';root.add(floor);
    }
    const mesh=new T.Mesh(geo,materials.get(slot));
    mesh.name=zone+' · '+type;root.add(mesh);
  }
  if(offset!==bin.byteLength)throw Error('Invalid geometry');
  subfloor(scene);
  if(!probe)lint(scene,swatch('rug'));
  const panes=probe?[]:glass(scene);
  return {roots,props,time,pieces:meta.pieces,materials,bed,illumination,panes,draft};
}
const vs=`
attribute vec3 tint;
attribute vec2 chart;
#ifdef upholstered
  attribute vec3 ambient;
#endif
uniform sampler2D lux;
uniform float clock;
uniform vec2 scale;
#ifdef quilted
  uniform vec4 footprints[12],afterimage[16];
  uniform int footCount,traceCount;
#endif
#ifdef floorOak
  attribute vec4 joints;
  varying vec4 vJoint;
  uniform vec3 force[3];
  uniform int loads;
#endif
#ifdef hem
  uniform vec2 draft;
#endif
varying vec3 vN,vP,vC,vL;
varying vec2 vUv,vLight;
varying float kind;
void main(){
  vP=position; vN=normal; vC=tint; vUv=uv;
  #ifdef floorOak
    ${boardVS}
  #endif
  #ifdef quilted
    bool cushion=(position.z>0.&&position.y>.55&&position.y<1.13)||
      (position.z< -3.93&&position.y>.39&&position.y<.538&&position.x>2.27);
    if(cushion){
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
    for(int i=0;i<16;i++){
      if(i>=traceCount)break;
      vec2 d=position.xz-afterimage[i].xy;
      float r=dot(d,d);
      if(r>.023)continue;
      float dent=afterimage[i].z*exp(-245.*r);
      vP.y-=dent;
      vN.xz-=d*490.*dent;
      vC*=1.-11.6*dent;
    }
    }
  #endif
  #ifdef hem
    bool east=position.z>0.;
    float y=position.y,x=east?position.z:position.x;
    float hemline=1.-smoothstep(.042,2.91,y);
    float wind=east?draft.y:draft.x;
    float billow=wind*(.086+.025*sin(6.1*x+4.*y-3.1*clock));
    float wave=.019*sin(clock*1.522+y*2.)+.009*sin(clock*3.+x*5.);
    vec3 axis=east?vec3(-1.,.16,.26):vec3(.26,.16,1.);
    vP+=axis*hemline*(billow+wave);
    vN.y+=hemline*(billow+wave)*1.95;
    vC*=1.+.081*wind*hemline;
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
  #ifdef upholstered
    vL=ambient;
  #else
    vL=texture2D(lux,vLight).rgb;
  #endif
  gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
}
`;
const fs=`
${shadowsGLSL}
#ifdef quilted
  uniform vec4 footprints[12],afterimage[16];
  uniform int footCount,traceCount;
  // The print in the nap is smaller than the hollow in the stuffing.
  float pawprint(vec2 pos,vec4 pad){
    vec2 d=pos-pad.xy;
    if(dot(d,d)>.002)return 0.;
    float c=cos(pad.w),s=sin(pad.w);
    vec2 q=vec2(abs(c*d.x-s*d.y),s*d.x+c*d.y);
    float outer=length((q-vec2(.019,.011))*vec2(164.,121.));
    float inner=length((q-vec2(.0065,.018))*vec2(167.,116.));
    float heel=length((q-vec2(.003,-.011-.0027*cos(349.*q.x)))*vec2(58.,81.));
    float r=min(heel,min(outer,inner));
    float rim=1.-smoothstep(.56,1.37,r);
    float edge=1.-smoothstep(.031,.478,abs(1.24-r));
    float sheen=clamp(.74+q.y*12.+.126*sin(q.x*432.+q.y*40.),.38,1.1);
    return min(1.,pad.z*66.)*(.215*rim*sheen-.093*edge);
  }
#endif
#ifdef floorOak
  varying vec4 vJoint;
  ${wearGLSL}
#endif
#ifdef roomReflection
  ${polishGLSL}
#endif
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
  #if !defined(pane) && !defined(fire)
    if(kind<1.5)color=lamplight(color,pigment,vP,n);
  #endif
  #ifdef fire
    color*=.65+.36*embers+.08*sin(clock*4.+vP.y*27.)+.045*sin(clock*6.1+vP.x*30.);
  #endif
  #ifdef reflector
    vec3 pool=vP-vec3(3.101,.476,-2.55);
    float bounce=max(0.,1.-dot(pool,pool)*1.463);
    color+=vec3(.242,.087,.024)*bounce*bounce*(.335+.47*embers+.16*sin(2.61*clock+vP.z*12.)+.088*cos(4.05*clock-vP.y*14.));
  #endif
  #ifdef polished
    vec3 r=reflect(-v,n);
    vec3 warm=vec3(1.,.66,.29);
    float hot=gloss(r,vec3(1.81,1.16,-3.92),34.)+gloss(r,vec3(-3.14,1.22,1.55),38.)
         +gloss(r,vec3(-6.15,2.09,-2.18),30.)+gloss(r,vec3(3.06,.42,-2.55),11.);
    float cool=gloss(r,vec3(.38,1.83,-5.38),8.)+gloss(r,vec3(3.7,1.84,3.1),9.)+gloss(r,vec3(-8.,1.94,-2.99),9.);
    vec3 spec=warm*hot+vec3(.47,.71,1.)*cool;
    float edge=pow(clamp(1.-dot(n,v),0.,1.),3.);
    #ifdef roomReflection
      vec3 grain=vec3(.463,-.82,.204)*(texel.r-texel.g)+vec3(-.237,.23,.327)*(texel.r-.49);
      vec3 bent=normalize(r+grain*.121+.009*sin(vP.zyx*34.+vP.yxz*11.));
      #ifdef metal
        vec3 trace=environmentAt(vP,bent,1.17+texel.g*.71,false);
        color=mix(color,trace*mix(vec3(1.),pigment,.573),.236+.296*edge);
      #else
        vec3 trace=environmentAt(vP,bent,2.57+.39*texel.g,false);
        float finish=mix(.062,.214,edge);
        #ifdef timber
          finish*=.48+.66*texel.r;
        #endif
        color=mix(color,trace*mix(vec3(1.),pigment,.28),finish);
      #endif
    #endif
    #ifdef metal
      color+=light*(spec*1.18+.14*edge)*mix(vec3(1.),pigment,.52);
    #else
      color+=light*spec*(.26+.25*edge)*texel.r;
    #endif
  #endif
  #ifdef floorOak
    color=oakWear(color,vP,vJoint,n,v);
  #endif
  #ifdef quilted
    if(depth<2.84&&(footCount+traceCount)>0){
      float print=0.;
      for(int i=0;i<12;i++){
        if(i>=footCount)break;
        print+=pawprint(vP.xz,footprints[i]);
      }
      for(int i=0;i<16;i++){
        if(i>=traceCount)break;
        print+=pawprint(vP.xz,afterimage[i]);
      }
      color*=1.-print*(1.-smoothstep(1.77,2.84,depth));
    }
  #endif
  #ifdef silky
    color+=light*.06*pow(1.-abs(dot(n,v)),2.);
  #endif
  // Warm shoulder, cool shadows, a breath of dust over long sight lines.
  color=max(vec3(0.),color*sqrt(exposure));
  vec3 bright=max(color-.68,0.);
  color=min(color,vec3(.68))+bright/(1.+bright*2.15);
  color=mix(color,vec3(.085,.135,.215),smoothstep(1.,14.,depth)*.30);
  gl_FragColor=vec4(color,1.);
}`;
