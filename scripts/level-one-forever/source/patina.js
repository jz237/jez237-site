import * as T from 'three'
import {marks,bronze,paint,knit} from './surface.js'

// Resolve wear at a fixed physical scale in an object's own frame of reference.
// The same scuff stays fixed through a running stride, head turn or gear rotation.
const vertex=`
  varying vec3 itemP;
  varying vec3 itemN;
  varying vec2 threadUv;
`
const functions=vertex+`
  uniform sampler2D detailTap;
  uniform sampler2D wearTap;
  uniform float meter;
  float falloff(float f){return 1.-smoothstep(.31,1.1,fwidth(f));}
  float salt(vec2 q){
    vec3 t=fract(q.xyx*vec3(.1031,.1069,.0937));
    t+=dot(t,t.yzx+33.33);
    return fract((t.x+t.y)*t.z);
  }
  vec3 patina(sampler2D map,vec3 p,vec3 n){
    vec3 k=n*n;k*=k;k*=k;
    k/=max(.0001,k.x+k.y+k.z);
    return texture2D(map,p.zy+.3123).rgb*k.x+
           texture2D(map,p.xz+.1952).rgb*k.y+
           texture2D(map,p.xy+.6801).rgb*k.z;
  }
  vec3 relief(vec3 eye,vec3 n,float height,float strength){
    vec3 dx=dFdx(eye),dy=dFdy(eye);
    vec3 px=cross(dy,n),py=cross(n,dx);
    float det=dot(dx,px);
    vec3 g=sign(det)*(px*dFdx(height)+py*dFdy(height));
    float k=length(g)/max(abs(det),1.e-14);
    g*=min(1.,.49/max(.00001,k*strength));
    return normalize(n-g*strength/max(abs(det),1.e-14));
  }
  // Short, discontinuous, fine scuffs on the metal.
  float scratch(vec2 p){
    vec2 cell=vec2(p.x*.101,p.y);
    cell.x+=salt(vec2(floor(cell.y),12.71));
    float k=salt(floor(cell));
    vec2 st=fract(cell)-.5;
    float line=abs(st.y+.39*(k-.5)+st.x*.29);
    float w=max(fwidth(p.y),.033);
    return max(0.,1.-line/w)*(.033/w)*smoothstep(.2,.49,k)*(1.-smoothstep(.03,.5,abs(st.x)));
  }
`
const alloy=`
    vec3 plate=patina(detailTap,localP,normalP);
    vec3 bare=patina(wearTap,localP*1.43,normalP);
    float bright=sqrt(plate.r);
    float copperLevel=sqrt(bare.r);
    float pores=texture2D(wearTap,(localP.xy+localP.z*.57)*5.1).r;
    float grit=clamp((pores-.14)*2.3,-.26,.28);
    float nick=max(scratch(itemP.xy*139.+itemP.z*63.),scratch((itemP.zy+itemP.x*.23)*91.));
    float brush=sin(itemP.y*2001.+bright*5.+.2*sin(itemP.x*101.))*falloff(itemP.y*322.)*(1.-.86*inspection);
    float oxide=smoothstep(.11,.39,bare.g-bare.r*.48)+smoothstep(.08,.27,bare.b);
    float corrosion=clamp(.87*oxide+.24*(1.-smoothstep(.26,.46,copperLevel)),0.,1.);
    float cut=clamp(nick*1.74+.91*(1.-smoothstep(.29,.412,copperLevel)),0.,1.);
    float stain=(copperLevel-.51)*1.72;
    float shine=clamp(.82+stain+grit*.6+brush*.08, .36,1.25);
    diffuseColor.rgb*=shine;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.028,.114,.098)*shine,corrosion*.84);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.68,.44,.19),cut*.6);
    wearRoughness+=grit*.49+.23*corrosion-.11*cut-stain*.29;
    height=bright*.43+grit*.12+brush*.032-nick*.23;
    gain=.00096;
`
const enamel=`
    vec3 paint=patina(detailTap,localP,normalP);
    vec3 oxide=patina(wearTap,localP*1.5,normalP);
    vec2 flatP=localP.xy+localP.z*vec2(.48,.15);
    float scratches=scratch(flatP*102.)+scratch(mat2(.35,.94,-.94,.35)*flatP*51.);
    float n=sqrt(max(oxide.r,.0001));
    float grain=texture2D(wearTap,flatP*4.).r;
    float blemish=1.-smoothstep(.282,.658,paint.r);
    float chip=1.-smoothstep(.215,.493,paint.r);
    float scuff=clamp(scratches*1.7+smoothstep(.57,.64,n)*.4,0.,1.);
    vec3 primer=vec3(.58,.305,.071)*(n+.17);
    vec3 finish=diffuseColor.rgb*(.74+.46*paint.r+(n-.51)*1.08+grain*.29);
    finish=mix(finish,vec3(.94,.632,.265),scuff*.55);
    finish*=1.-.212*smoothstep(.0,.37,-itemP.y);
    diffuseColor.rgb=mix(finish,primer,blemish);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.082,.033,.017)*n,chip);
    wearRoughness+=.145*blemish+(n-.54)*.55+grain*.217-.18*scuff;
    exposed=.44*max(chip,scuff);
    height=paint.r*.66+n*.17+grain*.11-.11*scratches;
    gain=.00192;
`
const leather=`
    vec3 skin=patina(detailTap,localP,normalP);
    float n=texture2D(wearTap,localP.xy*.36+localP.z*.16).r;
    float f=clamp((skin.r-.37)*4.1,-.54,.53);
    float polish=smoothstep(.42,.6,skin.r);
    float fold=.5+.5*cos(localP.y*113.+n*10.+1.5*sin(localP.z*22.+localP.x*19.));
    fold=pow(fold,7.)*falloff(localP.y*18.);
    diffuseColor.rgb*=clamp(.96+f+n*.38-fold*.22,.48,1.5);
    diffuseColor.rgb+=vec3(.078,.031,.009)*polish;
    height=f*.21-fold*.053+n*.16;
    gain=.00128;
    wearRoughness+=.21*f+.11*fold;
    if(inspection>.0){
      vec3 p=itemP;
      vec3 t=patina(panel,p*3.81,normalP);
      float ox=sqrt(max(.0001,t.r));
      float hide=clamp((ox-.187)*3.84,-.55,.54);
      vec3 grit=patina(deposit,p*4.33,normalP);
      float scratches=clamp(dot(grit,vec3(.51,.79,.89)),0.,.84);
      float stress=sin(197.*p.y+16.*p.x+sin(91.*p.z)+.69*hide)*.5+.5;
      float flex=pow(stress,9.)*falloff(p.y*68.);
      float tip=smoothstep(.13,.19,p.x)*(1.-smoothstep(-.118,-.069,p.y));
      float rim=pow(1.-abs(dot(normalize(vViewPosition),normalize(vNormal))),2.);
      float bent=1.-smoothstep(.078,.224,ox);
      diffuseColor.rgb*=1.+inspection*(hide-.21*flex+.17*tip-.21*bent);
      diffuseColor.rgb+=inspection*vec3(.159,.074,.027)*(.45*tip+.16*rim+.67*scratches);
      wearRoughness+=inspection*(.129*hide-.139*tip-.10*scratches+.119*bent);
      height+=inspection*(hide*.284-.144*scratches-.131*flex);
      // Place a worn patch across each toe and smaller scars on fingers.
      vec3 wearPoint=vec3(p.x*2.57,p.y*2.37,p.z*2.41);
      vec3 orient=pow(abs(normalP),vec3(7.));
      orient/=max(.001,dot(orient,vec3(1.)));
      vec2 first=.027+.942*insideSheet(wearPoint.zy+vec2(.537,.822));
      vec2 top=.027+.942*insideSheet(wearPoint.xz+vec2(.219,.41));
      vec2 side=.027+.942*insideSheet(wearPoint.xy+vec2(.577,.716));
      vec3 sampleHide=vec3(texture2D(fibreCard,first).r,texture2D(fibreCard,top).r,texture2D(fibreCard,side).r);
      vec3 flatHide=vec3(textureLod(fibreCard,first,5.).r,textureLod(fibreCard,top,5.).r,textureLod(fibreCard,side,5.).r);
      float abrasion=dot(sampleHide,orient),grain=dot(sampleHide-flatHide,orient);
      float rubbed=smoothstep(.194,.43,abrasion)*(.431+tip*.51);
      float scratch=clamp(grain*4.28,-.33,.63);
      float ridge=pow(.5+.5*sin(648.*p.y+stress*4.61+hide*3.),8.)*falloff(111.*p.y);
      float toeFlex=flex*ridge*smoothstep(.067,.149,p.x);
      // A second grain scale from a worn russet boot. Seat the leather
      // around the eyelet and the old needle holes along each side.
      vec3 grainHide=patina(russet,p*22.67,normalP);
      float pore=clamp(sqrt(grainHide.r)-.351,-.218,.234);
      float crazing=smoothstep(.021,.196,pore);
      vec2 flatBoot=vec2(abs(p.z),p.y*1.17-.35*p.x);
      float punch=length(flatBoot-vec2(.04685,-.14613));
      float under=smoothstep(.077,.103,p.x)*(1.-smoothstep(.113,.134,-p.y));
      float edge=under*(1.-smoothstep(.00841,.01112,punch));
      diffuseColor.rgb*=1.+inspection*(pore*1.46-.58*edge);
      diffuseColor.rgb+=vec3(.091,.034,.006)*inspection*crazing;
      height+=inspection*(.233*pore-.26*edge+.035*crazing);
      wearRoughness+=inspection*(.29*pore+.085*crazing);
      diffuseColor.rgb*=1.+inspection*(.827*scratch+tip*.096-.33*toeFlex);
      diffuseColor.rgb+=vec3(.192,.104,.038)*inspection*(rubbed+.109*rim*(1.13+grain)+max(0.,.39*scratch));
      height+=inspection*(scratch*.148-rubbed*.141-toeFlex*.146);
      wearRoughness+=inspection*(.31*scratch+.12*rubbed-.053*tip);
      gain=mix(gain,.000704,inspection);
    }
`
const fabric=`
    vec3 local3=localP;
    vec3 warp=patina(detailTap,local3,normalP);
    float n=sqrt(texture2D(wearTap,local3.xy*.29+local3.z*.12).r);
    float thread=clamp(sqrt(warp.r)*1.55-.87,-.61,.46);
    float crease=sin(local3.y*17.+.77*sin(local3.x*11.+local3.z*5.)+n*5.);
    float fold=smoothstep(.45,.99,crease);
    height=thread*.67+.21*fold;
    diffuseColor.rgb*=clamp(1.11+thread+.42*(n-.54)-.09*crease,.41,1.4);
    diffuseColor.rgb+=vec3(.019,.011,.007)*abs(thread);
    gain=.00076;
    wearRoughness+=.073*thread;
`
const ribbon=`
    vec2 cloth=threadUv*vec2(3.47,.71);
    float b=texture2D(detailTap,cloth).r;
    float v=threadUv.y,u=threadUv.x;
    float hem=(1.-smoothstep(.0,.064,min(v,1.-v)));
    float stripe=1.-smoothstep(.005,.013,abs(u-.934));
    stripe+=1.-smoothstep(.002,.005,abs(u-.905));
    float stitch=smoothstep(.0,.42,sin(415.*u))*(1.-smoothstep(.006,.021,abs(.091-min(v,1.-v))));
    float nap=clamp(.8+1.16*b,.64,1.52);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.812,.381,.056),.76*stripe+.62*hem+.42*stitch)*nap;
    height=.55*b+.18*stitch;
    gain=.00083;
    if(inspection>.0){
      float loop=knitted(vec2(5.92*u,1.063*v)+vec2(.084*sin(v*6.281+u*12.),u*.055));
      float rim=1.-abs(dot(normalize(vViewPosition),normalize(vNormal)));
      diffuseColor.rgb*=1.+inspection*(.758*loop-.077*hem);
      diffuseColor.rgb+=vec3(.201,.043,.019)*rim*rim*inspection*(.7+loop);
      gain=mix(gain,.00159,inspection);
      height+=inspection*(loop*.654+.091*hem);
    }
`
const lime=`
    vec3 chalk=patina(detailTap,localP,normalP);
    vec3 iron=patina(wearTap,localP*1.42,normalP);
    float grain=texture2D(detailTap,(localP.xy+localP.z*.373)*4.19).r;
    float pock=1.-smoothstep(.22,.59,chalk.b);
    float rust=clamp((chalk.r-chalk.b)*4.2,0.,1.);
    float run=texture2D(wearTap,(localP.xy+vec2(localP.z,0.))*vec2(3.,.68)).r;
    float shade=.41+.71*chalk.b+(grain-.78)*.49+run*.33;
    diffuseColor.rgb*=max(.29,shade);
    diffuseColor.rgb=mix(diffuseColor.rgb,iron*vec3(.856,.655,.585),clamp(pock+rust*.39,.0,1.));
    wearRoughness=.11*shade+.26*pock;
    height=chalk.r*.57+.19*grain+.12*iron.r+.06*run;
    gain=.0069;
`
const planks=`
    vec2 board=threadUv*vec2(1.07,1.43);
    vec3 wood=texture2D(detailTap,board+.24).rgb;
    vec3 old=texture2D(wearTap,board*2.16+.38).rgb;
    float grain=texture2D(detailTap,board*vec2(1.24,2.1)+.16).g;
    float stain=.82*wood.g+grain*.29+.19*old.g;
    float chip=1.-smoothstep(.061,.207,wood.b);
    vec3 sunBleached=mix(diffuseColor.rgb,vec3(.81,.636,.455),smoothstep(.72,.82,wood.r)*.19);
    vec3 bare=vec3(.094,.046,.029)+old*vec3(.64,.55,.41);
    diffuseColor.rgb=mix(sunBleached*clamp(.32+1.*stain,.61,1.48),bare,.52*chip);
    diffuseColor.rgb*=.838+.162*smoothstep(.05,.37,itemP.y);
    wearRoughness=.12*stain+.17*chip;
    height=wood.b*.71+.22*grain+.12*old.r;
    gain=.00219;
    if(inspection>.0){
      // Preserve fine grey splits along the grain and raised fibres under
      // sun-bleached paint. Carry the edge wear round the window rebates.
      vec3 p=itemP;
      vec2 fibre=threadUv*vec2(2.117,3.14)+.078;
      vec3 paint=texture2D(panel,fibre).rgb;
      float field=textureLod(panel,fibre,4.).g;
      float ridge=clamp(paint.g-field,-.44,.36);
      float mark=clamp((.579-paint.b)*1.26,0.,.68);
      float split=1.-smoothstep(.091,.231,paint.g);
      float exposed=smoothstep(.068,.31,-ridge);
      float wet=texture2D(deposit,p.xy*5.54+p.z*.89).r;
      diffuseColor.rgb*=max(.48,1.+(ridge*1.47-.131*mark-wet*.26)*inspection);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.19,.088,.035)*(.44+.99*old.g),min(.82,split*.69+exposed*.38)*inspection);
      height+=inspection*(ridge*.77-.179*exposed-.091*wet);
      wearRoughness+=inspection*(.17*mark+.21*split-.11*wet);
    }
`
const coir=`
    float tack=threadUv.x*61.-threadUv.y*3.;
    float stability=falloff(tack*.92);
    float lay=sin(tack*6.283)*.5+.5;
    float thread=smoothstep(.12,.76,lay);
    float b=texture2D(detailTap,threadUv*vec2(9.45,.587)).r;
    float hair=sin(24.*tack-66.*threadUv.y)*falloff(tack*4.5);
    diffuseColor.rgb*=.62+.95*b+stability*(.3*thread-.24*lay*lay+.22*hair-.44*(1.-thread));
    height=stability*(.52*lay+.056*hair)+.23*b;
    gain=.0035;
`
const finishes={alloy,enamel,leather,fabric,ribbon,lime,planks,coir}
export function patinated(mat,tex,type,scale=1){
  const layer=({alloy:tex.bronze,enamel:tex.enamel,leather:tex.hide,fabric:tex.twill,coir:tex.twill,ribbon:tex.twill,lime:tex.chalk,planks:tex.clapboard})[type]
  if(type==='planks')mat.userData.porches=Array.from({length:4},()=>new T.Vector3(2,-3,-4))
  const detail=({enamel:paint,alloy:bronze,fabric:knit})[type]
  const close=!!detail||type==='planks'||type==='leather'||type==='ribbon'
  mat.customProgramCacheKey=()=>type
  mat.onBeforeCompile=shader=>{
    if(close){
      if(type==='fabric')shader.uniforms.flock={value:tex.spindle}
      if(type==='leather')shader.uniforms.russet={value:tex.russet}
      shader.uniforms.engraving={value:tex.lathed}
      shader.uniforms.deposit={value:tex.scour}
      shader.uniforms.panel={value:type==='fabric'?tex.fleece:type==='planks'?tex.teak:type==='leather'?tex.saddle:type==='alloy'?tex.foxing:tex.chip}
      if(type==='fabric'||type==='leather'||type==='ribbon')shader.uniforms.fibreCard={value:type==='leather'?tex.welt:tex.knitloop}
      shader.uniforms.inspection=tex.close
    }
    shader.uniforms.detailTap={value:layer}
    shader.uniforms.wearTap={value:type==='planks'?tex.cedar:tex.bronze}
    shader.uniforms.meter={value:scale}
    shader.vertexShader=vertex+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec3 worldScale=vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));
      itemP=position*worldScale;
      itemN=normalize(normal/worldScale);threadUv=uv;
    `)
    shader.fragmentShader=functions+(close?marks:'')+shader.fragmentShader
      .replace('#include <color_fragment>',`
       #include <color_fragment>
       vec3 localP=itemP*meter;
       vec3 normalP=normalize(itemN);
       float gain=.0,height=.0,wearRoughness=.0,exposed=.0;
       ${finishes[type]}
       ${detail||''}
      `)
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor=clamp(roughnessFactor+wearRoughness,.17,.96);`)
      .replace('#include <metalnessmap_fragment>',`
        #include <metalnessmap_fragment>
        metalnessFactor=min(1.,metalnessFactor+exposed);`)
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        normal=relief(-vViewPosition,normal,height,gain);`)
    if(type==='fabric')shader.fragmentShader='uniform sampler2D flock;\n'+shader.fragmentShader
    if(type==='leather')shader.fragmentShader='uniform sampler2D russet;\n'+shader.fragmentShader
    if(type==='planks'){
      shader.uniforms.porches={value:mat.userData.porches}
      shader.fragmentShader='uniform vec3 porches[4];\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
        #include <emissivemap_fragment>
        for(int i=0;i<4;i++){
          vec3 lampVec=porches[i]-itemP;
          float d=length(lampVec);
          float warm=clamp(dot(normalP,lampVec/max(.001,d)),0.,1.);
          float strength=.029*warm*max(0.,1.-d/.38)/(d*d+.003);
          totalEmissiveRadiance+=strength*vec3(1.,.528,.193)*(.12+diffuseColor.rgb);
        }
      `)
    }
  }
  return mat
}
export function suitMaterials(maps,tex){
  const finish=(type,scale,rough,metal)=>patinated(new T.MeshStandardMaterial({vertexColors:true,roughness:rough,metalness:metal}),tex,type,scale)
  maps.hemp=finish('coir',1,.77,0)
  maps.copper=finish('alloy',3.3,.41,.81)
  maps.enamel=finish('enamel',2.6,.307,.165)
  maps.whitewash=finish('lime',.89,.64,.04)
  maps.siding=finish('planks',1.31,.52,.018)
  maps.oilskin=finish('leather',2.96,.54,.025)
  maps.gabardine=finish('fabric',3.38,.78,0)
  return maps
}
