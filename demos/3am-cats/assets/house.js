import * as T from './three.module.min.js';
import {weatherfront} from './squall.js';
import {sleeper} from './sleeper.js';
import {keepsakes} from './homestead.js';
import {swatch,loadPrints} from './surfaces.js';
import {loadBounce,linkRug,radiation,exchangeGLSL} from './exchange.js';
import {charGLSL} from './cinders.js';
import {measuredGLSL,observations} from './survey.js';
import {reliefGLSL} from './finish.js';
import {waxFields,waxGLSL} from './resin.js';
import {detailsGLSL} from './tailor.js';
import {joinery,workshopGLSL} from './workshop.js';
import {nap} from './coat.js';
import {boughs,shaftGLSL,winterWindows,suspended} from './winterlight.js';
import {passage,weave,textileVS,unpick,selvage} from './passing.js';
import {bedding} from './weight.js';
import {loadSkins} from './skins.js';
import {glass} from './glazing.js';
import {outside} from './outside.js';
import {rugs,boards,upholster,lint,subfloor,boardVS,wearGLSL} from './matter.js';
import {shadeFields,shadowsGLSL} from './shadows.js';
import {polishGLSL,reflectionFields,loadRooms} from './polish.js';

async function unpack(name){
  const response=await fetch(new URL(name,import.meta.url));
  if(!response.ok) throw Error('Missing house asset: '+name);
  const stream=response.body.pipeThrough(new DecompressionStream('gzip'));
  return new Response(stream).arrayBuffer();
}
export async function makeHouse(scene,{probe=false}={}){
  const [bin,data]=await Promise.all([unpack('house.bin?v=ab3fc6b4495c'),unpack('light.bin?v=9aaecc603958'),loadPrints(),loadSkins(),loadBounce(),probe?null:loadRooms()]);
  linkRug();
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
  const draft={value:new T.Vector2()},pass=passage(rugs),finish=waxFields(scene);
  const roots={},materials=new Map(),time={value:0},bed=bedding(),illumination=shadeFields();
  winterWindows(scene,time);outside(scene,time);
  if(!probe)suspended(scene,time,pass);
  if(meta.format!==2)throw Error('Mismatched room model');
  function take(type,n,stride=0){
    const v=new type(bin,offset,n);offset+=v.byteLength;
    if(stride)for(let i=stride;i<n;i++)v[i]+=v[i-stride];
    return v;
  }
  for(let [zone,type,n,m]of sections){
    let root=roots[zone];
    if(!root){root=roots[zone]=new T.Group();root.name=zone;scene.add(root)}
    let geo=new T.BufferGeometry();
    const attr=(name,array,k,norm=false)=>geo.setAttribute(name,new T.BufferAttribute(array,k,norm));
    attr('position',Float32Array.from(take(Int16Array,n*3,3),x=>x*.0005),3);
    attr('normal',take(Int8Array,n*3),3,true);
    attr('tint',take(Uint8Array,n*3),3,true);
    attr('uv',Float32Array.from(take(Int16Array,n*2,2),x=>x/1024),2);
    attr('chart',take(Uint16Array,n*2,2),2);
    geo.setIndex(new T.BufferAttribute(take(Uint32Array,m,1),1));
    const milled=['oak','board','iron','brass','tile','check','ceramic','slate'].includes(type);
    if(milled)joinery(geo);
    if(type==='rug')geo=weave(geo);
    if(type==='plain'&&zone!=='scullery')unpick(geo);
    if(type==='plain'&&zone==='scullery')pass.bind(geo);
    const upholstered=type==='linen'&&zone==='parlour';
    if(upholstered){upholster(geo,lux);bed.bind(geo,true)}
    if(type==='quilt'&&zone==='bed')bed.bind(geo,false);
    const slot=upholstered?'seat':type==='window'&&zone!=='parlour'?'town':type;
    if(!materials.has(slot)){
      const map=swatch(upholstered?type:slot);
      const options={
        roomReflection:!probe&&milled,
        milled,
        tileGlaze:type==='tile'||type==='check',
        encaustic:type==='check',
        gilded:type==='brass',
        porcelain:type==='ceramic',
        shadedGlass:type==='shade',
        luminous:type==='lamp',
        patchwork:type==='quilt',
        orchard:type==='pome',
        botany:type==='leaf'||type==='blossom',
        rose:type==='blossom',
        binding:['hide','vellum','bookplate'].includes(type),
        leather:type==='hide',
        plateStamp:type==='bookplate',
        endpaper:type==='vellum',
        timber:type==='oak'||type==='board',
        coated:type==='board',
        lime:type==='plaster'||type==='paper',
        upholstered,
        metal:['brass','iron'].includes(type),
        textile:type==='rug',
        pane:type==='window',
        hem:type==='drape',
        quilted:type==='quilt'||type==='linen',
        frame:type==='view',
        folio:type==='page',
        signatures:type==='paperedge',
        reflector:['iron','slate','tile','brass'].includes(type),
        fire:type==='coal',
        chipped:type==='slate',
        silky:['drape','quilt','linen','rug'].includes(type)
      };
      const defs=Object.fromEntries(Object.keys(options).filter(k=>options[k]).map(k=>[k,1]));
      const mat=new T.ShaderMaterial({
        uniforms:{...observations,...illumination,...finish,bareTree:boughs,...pass.fields,...radiation,patina:{value:nap},...reflectionFields,map:{value:map},lux:{value:lux},clock:time,scale:{value:new T.Vector2(.5/width,.5/height)},
          hollows:bed.hollows,rests:bed.rests,occupied:bed.occupied,footprints:bed.pads,footCount:bed.count,draft,afterimage:bed.after,traceCount:bed.traces,force:bed.force,loads:bed.loads},
        vertexShader:vs,fragmentShader:fs,defines:defs,
        side:['drape','quilt','leaf','blossom','page','linen','gauze','shade','lamp','paperfold','coal','star'].includes(type)?T.DoubleSide:T.FrontSide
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
    // Keep the original backstop for pointer picking, behind the glass.
    if(type==='window')mesh.visible=false;
    mesh.name=zone+' · '+type;root.add(mesh);
  }
  if(offset!==bin.byteLength)throw Error('Invalid geometry');
  subfloor(scene);
  if(!probe){lint(scene,swatch('rug'),pass.fields);selvage(scene,rugs,pass.fields)}
  const panes=probe?[]:glass(scene);
  const storm=weatherfront(scene,panes,nap);
  const homes=probe?null:keepsakes(scene,props,illumination);
  const doze=homes?sleeper(scene,roots,homes.material):null;
  doze?.update(0,0,true);
  return {roots,homes,doze,storm,pass,props,time,finish,pieces:meta.pieces,materials,bed,illumination,panes,draft};
}
const vs=`
attribute vec3 tint;
attribute vec2 chart;
#ifdef milled
  attribute vec4 edgeSize;
  varying vec4 faceEdge;
#endif
#ifdef upholstered
  attribute vec3 ambient;
#endif
uniform sampler2D lux;
uniform float clock;
uniform vec2 scale;
#ifdef quilted
  uniform vec4 footprints[12],afterimage[16];
  uniform int footCount,traceCount,occupied;
  uniform vec4 hollows[6],rests[6];
  // Same local bed plane as weight.js. Bend the cloth right up to the
  // flanks, including the normals in the transition back into the quilt.
  void underRibs(vec4 h,vec4 k,inout vec3 pos,inout vec3 norm,inout vec3 tintValue){
    if(k.w<=0.)return;
    vec2 d=pos.xz-h.xy;
    if(max(abs(d.x),abs(d.y))>.27)return;
    vec2 a=vec2(cos(h.w),-sin(h.w)),b=vec2(-a.y,a.x);
    float u=dot(d,a),v=dot(d,b),rear=v<0.?8.3:29.,r=u*u*126.+v*v*rear;
    if(r>=1.36)return;
    float t=clamp((r-.24)/1.12,0.,1.);
    float w=k.w*(1.-t*t*(3.-2.*t));
    float dy=k.x+u*k.y+v*k.z+.004*r-pos.y;
    vec2 dr=252.*u*a+2.*rear*v*b;
    vec2 gradient=k.y*a+k.z*b+.004*dr;
    norm=mix(norm,vec3(-gradient.x,1.,-gradient.y),w);
    norm.xz+=k.w*6.*t*(1.-t)/1.12*dy*dr;
    pos.y+=w*dy;
    tintValue*=1.-.36*w;
  }
  void cushionFold(vec4 h,vec2 pt,inout vec3 pos,inout vec3 norm,inout vec3 tintValue){
    vec2 d=pt-h.xy;
    float s=sin(h.w),c=cos(h.w);
    vec2 a=vec2(c,-s)*6.43,b=vec2(s,c)*3.74;
    float u=dot(a,d),v=dot(b,d),r=u*u+v*v;
    if(r>5.45)return;
    float angle=5.22*v+2.68*u+.76*sin(5.1*u);
    float pocket=exp(-1.27*r);
    float arch=exp(-1.74*(r-1.55)*(r-1.55));
    float edge=arch*(.226+.135*sin(angle));
    pos.y+=h.z*(edge-pocket);
    vec2 slope=2.*(a*u+b*v)*(1.27*pocket-3.48*(r-1.55)*edge);
    slope+=.135*arch*cos(angle)*(5.22*b+a*(2.68+3.876*cos(5.1*u)));
    norm.xz-=slope*h.z;
    tintValue*=1.+h.z*(4.74*edge-6.81*pocket);
  }
#endif
#ifdef floorOak
  attribute vec4 joints;
  varying vec4 vJoint;
  uniform vec3 force[3];
  uniform int loads;
#endif
#ifdef textile
  ${textileVS}
#endif
#ifdef hem
  uniform vec4 push[4],passers[3];
  uniform vec2 draft;
#endif
varying vec3 vN,vP,vC,vL;
varying vec2 vUv,vLight;
varying float kind;
void main(){
  vP=position; vN=normal; vC=tint; vUv=uv;
  #ifdef milled
    faceEdge=edgeSize;
  #endif
  #ifdef textile
    vP=ripple(position);
  #endif
  #ifdef floorOak
    ${boardVS}
  #endif
  #ifdef quilted
    bool cushion=(position.z>0.&&position.y>.55&&position.y<1.13)||
      (position.z< -3.93&&position.y>.39&&position.y<.538&&position.x>2.27);
    if(cushion){
    for(int i=0;i<6;i++){
      if(i>=occupied)break;
      cushionFold(hollows[i],position.xz,vP,vN,vC);
    }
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
    for(int i=0;i<6;i++){
      if(i>=occupied)break;
      underRibs(hollows[i],rests[i],vP,vN,vC);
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
    vec4 contact=push[(east?2:0)+(x>(east?3.11:.38)?1:0)];
    float bend=contact.y*exp(-11.*(x-contact.x)*(x-contact.x)-3.22*y*y);
    vec3 drift=east?vec3(-contact.z,.21,.35*contact.w):vec3(.35*contact.w,.21,contact.z);
    vP+=bend*drift;
    // Drape around an oriented torso, returning over both flanks.
    // Resolve in world space after the free wind and spring displacement.
    for(int i=0;i<3;i++){
      vec4 cat=passers[i];
      if(cat.w<.001||position.y>.652)continue;
      vec2 along=vec2(sin(cat.z),cos(cat.z));
      float reach=clamp(dot(vP.xz-cat.xy,along),-.142,.189);
      vec2 axisPoint=cat.xy+reach*along;
      vec2 delta=vP.xz-axisPoint;
      float h=(y-.207-.055*smoothstep(.08,.185,reach))*3.63;
      float radius=.122*sqrt(max(.0,1.-h*h))+.041;
      float gap=length(delta);
      float wrap=cat.w*(1.-smoothstep(.902,1.36,abs(h)));
      float band=1.-smoothstep(.047,radius+.174,gap);
      vec2 away=normalize(delta+.0007*(east?vec2(-1.,0.):vec2(0.,1.)));
      float shift=max(0.,radius-gap)*wrap;
      vP.xz+=away*shift;
      vP.y+=wrap*band*(.016+.094*shift)*smoothstep(.02,.14,y);
      vN.xz=mix(vN.xz,away*sign(dot(vN.xz,away)),.51*wrap*band);
      vC*=1.-.283*wrap*band;
    }
    vN.y+=1.9*bend;
    vC*=1.-.38*bend;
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
${shaftGLSL}
${exchangeGLSL}
${reliefGLSL}
${measuredGLSL}
#if defined(chipped) || defined(fire)
  ${charGLSL}
#endif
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
${waxGLSL}
${workshopGLSL}
${detailsGLSL}
void main(){
  vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;
  vec3 v=cameraPosition-vP;
  float depth=length(v);
  v/=max(.0001,depth);
  vec4 texel=texture2D(map,vUv);
  if(texel.a<.44)discard;
  #ifdef timber
    // The house used a crossed pair of perpendicular brush strokes.
    // Retain the stain and fine tooling, not a second full grain field.
    texel.rgb=mix(texel.rgb,vec3(.864,.785,.686),.756*surveyMix);
  #endif
  vec3 pigment=texel.rgb*vC;
  #ifdef patchwork
    float seams=stitch(pigment,vUv,vP);pigment*=seams;
  #endif
  #ifdef binding
    cover(pigment,vUv,vP,n,v);
  #endif
  #ifdef signatures
    // Folded signatures have a slight wave and a few untrimmed edges.
    float t=vUv.y+.009*grit(vec2(vUv.x*3.4,vUv.y*6.83));
    float dx=length(fwidth(vP.y))+.00001;
    float grain=grit(vec2(6.*vUv.x,t*181.));
    float leaf=.46*grit(vec2(3.72*vUv.x,t*53.))+.54*grain;
    float deckle=1.-smoothstep(.00021,.00192,dx);
    float band=sin(t*103.2+grain*1.814);
    float edge=1.-smoothstep(.24,.87,abs(n.y));
    pigment*=1.+edge*(.213*(leaf-.49)+.093*deckle*band-.127*deckle*step(.83,grain));
    pigment+=edge*vec3(.051,.027,.004)*(1.-deckle*.64);
  #endif
  #ifdef milled
    vec3 geometric=n;
    float roughness=cutSurface(pigment,n,vP,vUv,depth);
  #endif
  #if defined(silky) || defined(timber) || defined(lime)
    fineSurface(pigment,n,vP,v,depth);
  #endif
  float uneven=measured(pigment,n,vP,v,depth);
  #ifdef milled
    roughness=clamp(roughness+uneven,.031,.988);
  #endif
  vec3 light=mix(vL,texture2D(lux,vLight).rgb,step(.5,kind))*1.98;
  vec3 color=pigment*light;
  #ifdef milled
    // Keep cast shadows from the bake; let the curved edges turn
    // towards both the nearest warm fixture and the colder window.
    bool kit=vP.x< -3.8;
    vec3 L=kit?vec3(-6.15,2.09,-2.18):vP.z>0.?vec3(-3.14,1.22,1.55):vec3(1.81,1.156,-3.92);
    vec3 W=kit?vec3(-8.1,1.96,-2.99):vP.z>0.?vec3(3.77,1.82,3.11):vec3(.38,1.8,-5.6);
    vec3 diff=n-geometric;
    color*=clamp(vec3(1.)+vec3(.641,.421,.266)*dot(diff,normalize(L-vP))
      +vec3(.214,.311,.531)*dot(diff,normalize(W-vP))+.206*diff.y,.448,1.69);
  #endif
  if(kind>1.5)color=pigment*1.09;
  #ifdef pane
    color=pigment*1.35+vec3(.037,.07,.116);
  #endif
  #if !defined(pane) && !defined(fire)
    if(kind<1.5){
      vec4 fill=indirectAt(vP,n,embers);
      color=lamplight(color,pigment,vP,n);
      color+=headlights(vP,n)*(.054+.516*pigment)*vec3(.81,.722,.53);
      color*=.764+.236*fill.a;
      color+=(.029+pigment)*sqrt(max(vec3(.0),fill.rgb))*.25*(.29+.71*fill.a);
    }
  #endif
  #ifdef fire
    color*=.65+.36*embers+.08*sin(clock*4.+vP.y*27.)+.045*sin(clock*6.1+vP.x*30.);
  #endif
  #ifdef reflector
    vec3 pool=vP-vec3(3.101,.476,-2.55);
    float bounce=max(0.,1.-dot(pool,pool)*1.463);
    color+=vec3(.242,.087,.024)*bounce*bounce*(.335+.47*embers+.16*sin(2.61*clock+vP.z*12.)+.088*cos(4.05*clock-vP.y*14.));
  #endif
  #ifdef milled
    color=lacquer(vP,n,v,pigment,color,light,roughness,embers);
  #endif
  #ifdef chipped
    if(vP.x>2.995&&vP.x<3.267&&vP.y>.137&&vP.y<.472&&abs(vP.z+2.55)<.421){
      color=charcoal(vP,clock,embers);
    }
    if(vP.x>3.295&&vP.x<3.4&&abs(vP.z+2.55)<.499&&vP.y>.103&&vP.y<.915){
      // The back wall of the firebox is reclaimed brick. Soot follows
      // the draft up from the logs; the clay grain never moves with it.
      vec2 h=vec2(vP.z+2.55,vP.y);
      float row=floor((h.y-.099)/.096);
      vec2 brick=vec2(h.x/.238+.5-.5*mod(row,2.),(h.y-.099)/.096);
      vec2 side=abs(fract(brick)-.5)*vec2(1.05,1.094);
      float dust=grit(h*vec2(74.,122.)),pit=grit(h*vec2(317.,362.));
      float fired=seed2(floor(brick));
      float carbon=field2(h*vec2(7.11,4.81))*.65+grit(h*28.)*.35;
      float smoked=smoothstep(.263,.814,h.y+.198*(carbon-.55)-.27*abs(h.x));
      float joint=smoothstep(.406,.51,max(side.x,side.y)+.04*(pit-.5));
      color*=mix(.844,1.11,fired)*(.694+.353*dust+.235*pit);
      color*=1.-.44*smoked-.19*joint-.117*carbon;
      color+=vec3(.067,.037,.022)*(1.-smoked)*smoothstep(.817,.965,pit);
    }
  #endif
  #ifdef fire
    color=mix(charcoal(vP,clock,embers),color,.29+.14*sin(clock*3.+vP.z*46.));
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
  #ifdef orchard
    // Skin striations follow the stem-to-calyx coordinates; stippled
    // lenticels and bloom live in the fruit, not the camera's pixels.
    vec2 uv=vUv;
    float wash=texture2D(patina,vec2(uv.x*.97,uv.y*.078)+vP.xz*.3).r-.5;
    float flush=texture2D(patina,uv*vec2(.269,.091)+vP.yz).r-.5;
    float freckle=texture2D(patina,vec2(uv.x*1.87,uv.y*.84)).r;
    float mark=(1.-smoothstep(.023,.21,freckle))*smoothstep(.08,.21,uv.y);
    float streak=sin(uv.x*182.2+uv.y*5.854+flush*8.1)*.48+wash;
    float up=1.-smoothstep(.056,.892,uv.y);
    vec3 mottled=vec3(.107,.321,.102)*(wash+.58*flush-.16*streak);
    color*=1.+mottled;
    color+=vec3(.177,.082,.013)*light*(.673*up+.377*flush);
    color+=light*vec3(.361,.287,.184)*mark;
    vec3 g=normalize(n+.036*vec3(wash,freckle-.5,flush));
    vec3 R=reflect(-v,g);
    vec3 L=normalize(vec3(-6.15,2.07,-2.18)-vP);
    vec3 W=normalize(vec3(-8.08,1.67,-3.)-vP);
    float shine=pow(max(0.,dot(R,L)),35.);
    color+=vec3(.309,.243,.173)*shine*(.7+.46*freckle);
    color+=vec3(.098,.161,.263)*pow(max(0.,dot(R,W)),18.);
    color+=vec3(.067,.049,.027)*pow(max(0.,1.-abs(dot(n,v))),2.3);
  #endif
  #ifdef botany
    color=verdure(pigment,n,v,vP,vUv,color);
  #endif
  #ifdef shadedGlass
    color=leadedLight(pigment,n,v,vUv,vP);
  #endif
  #ifdef luminous
    color=opal(pigment,n,v,vP);
  #endif
  #ifdef upholstered
    float nap=pow(max(0.,1.-abs(dot(n,v))),2.46);
    color+=light*vec3(.177,.072,.043)*nap;
  #endif
  // Warm shoulder, cool shadows, a breath of dust over long sight lines.
  color=max(vec3(0.),color*sqrt(exposure));
  vec3 bright=max(color-.68,0.);
  color=min(color,vec3(.68))+bright/(1.+bright*2.15);
  color=mix(color,vec3(.085,.135,.215),smoothstep(1.,14.,depth)*.30);
  color=winterAir(color,vP,clock,depth);
  gl_FragColor=vec4(color,1.);
}`;
