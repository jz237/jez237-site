// All pigmentation shares the same unbent longitude/latitude as the mesh.
// A tail stroke moves the scars, wet highlights and constellations together.
const poreField=`
  uniform sampler2D blubber;
  uniform float nightInk;
  uniform sampler2D hidePores;
  uniform float inspection;
  vec2 speckle(vec2 v){
    vec3 p=fract(v.xyx*vec3(.1031,.103,.0973));
    p+=dot(p,p.yzx+33.33);
    return fract((p.xx+p.yz)*p.zy);
  }
  float plankton(vec2 p,float bias){
    vec2 id=floor(p),du=speckle(id);
    vec2 q=fract(p)-(.217+.55*du);
    float r=.025+.141*pow(du.x,3.);
    float feather=max(.009,.54*length(fwidth(p)));
    float d=length(q);
    float cov=1.-smoothstep(r-feather,r+feather,d);
    float pool=exp(-d*7.)*.12;
    return (cov*min(1.,r/feather)+pool)*smoothstep(bias,bias+.14,du.y);
  }
`
const pigment=`
  #include <color_fragment>
  vec2 st=vBumpMapUv;
  float x=st.x*(34.1/2.6)-17.8;
  float alt=st.y/1.9;
  float lat=6.2831853*min(alt,1.-alt);
  vec2 p=vec2(x,lat*3.86);
  float shade=smoothstep(-14.,-3.,x);
  vec3 base=sqrt(texture2D(bumpMap,st*1.12).rgb);
  vec2 waterUV=p*vec2(.172,.198)+vec2(.292,.726)+.062*base.gb;
  vec3 dapple=sqrt(texture2D(blubber,waterUV).rgb);
  vec3 fine=sqrt(texture2D(blubber,waterUV*3.326+.028*base.rg).rgb);
  float bruise=sqrt(texture2D(bumpMap,waterUV*3.7).b);
  float blue=clamp((base.b-.014)*1.76+(fine.b-.17)*.72,.0,1.);
  float chalk=smoothstep(.286,.643,dapple.b);
  float scratch=smoothstep(.303,.73,fine.b);
  float dap=clamp(.41+(dapple.b-.22)*1.13+(bruise-.085)*.51,.14,.98);
  vec3 slate=mix(vec3(.006,.015,.026),vec3(.071,.165,.204),.45*blue+.58*dap);
  slate+=vec3(.155,.229,.252)*smoothstep(.269,.58,base.b+.4*bruise);
  slate*=mix(.57,1.19,dap);
  slate+=vec3(.283,.337,.28)*(chalk*.69+scratch*.41);
  float jaw=1.645+.103*sin((x-7.)*.52+.45)-.10*smoothstep(10.,14.,x);
  float line=1.865+.123*sin(x*.621)+.069*sin(x*1.737)+base.g*.53+fine.b*.34+dapple.r*.46;
  float nearLine=abs(lat-line);
  float pale=smoothstep(line-.02,line+.063,lat)*shade;
  float broken=exp(-nearLine*11.)*smoothstep(.184,.36,dapple.b+.41*bruise);
  float fold=(lat-.056*cos(.66*x)+.011*sin(2.*x+lat*5.))*54.;
  float seam=pow(.5+.5*cos(fold),6.)*smoothstep(1.79,2.25,lat)*smoothstep(-2.,5.,x);
  vec3 ivory=mix(vec3(.154,.217,.229),vec3(.743,.784,.706),.39+.32*blue+.42*dap);
  ivory*=1.-.54*seam;
  float mouth=lat-jaw;
  vec3 body=mix(slate,ivory,pale);
  body+=vec3(.154,.181,.132)*broken;
  body+=vec3(.137,.178,.156)*smoothstep(.312,.672,base.b+.47*dapple.b)*smoothstep(.04,.32,lat)*.77;
  float channel=exp(-abs(mouth)*60.)*smoothstep(6.,7.08,x);
  float lip=exp(-abs(mouth-.041)*84.)*smoothstep(6.5,7.31,x);
  body=mix(body,vec3(.001,.003,.007),channel*.94);
  body+=vec3(.074,.065,.068)*lip;
  vec2 spotBasis=vec2(p.x,p.y+.09*sin(x*.73));
  float track=1.28+.265*sin(x*.48)+.17*cos(1.21*x)+.24*(dapple.b-.23);
  float trail=exp(-pow(abs((lat-track)*6.42),1.79))*smoothstep(-15.,-9.,x)*(1.-smoothstep(6.,11.,x));
  trail*=smoothstep(.97,1.72,length((p-vec2(6.81,5.504))*vec2(.92,1.)));
  vec2 spotCoord=spotBasis*vec2(2.36,3.41)+.196*base.rr;
  float aqua=trail*(plankton(spotCoord,.43)+.54*plankton(spotCoord*2.2+.43,.61));
  float gold=plankton(spotCoord*.71+.31,.8)*trail;
  vec3 glow=(vec3(.127,1.31,1.24)*aqua+vec3(2.2,.913,.151)*gold)*(1.28+nightInk*.9);
  vec2 texel=p*vec2(1.053,1.01)+.018*base.gb;
  float scaleMask=inspection*(1.-smoothstep(.0051,.035,length(fwidth(p))));
  float poreDiff=.0;
  if(inspection>.001){
    float surface=texture2D(hidePores,texel).r;
    float flatValue=textureLod(hidePores,texel,4.15).r;
    float tight=texture2D(hidePores,texel*3.637+.357).r;
    poreDiff=clamp((surface-flatValue)*2.23+(tight-.185)*.27,-.5,.48)*scaleMask;
    body*=1.+poreDiff*.748;
    body+=vec3(.018,.025,.023)*max(poreDiff,.0);
  }
  diffuseColor.rgb=mix(vec3(.04,.078,.097),body,smoothstep(.14,.89,16.3-x))*vColor.rgb;
`
export function applyPigment(shader,world,night){
  shader.uniforms.blubber={value:world.tex.blubber}
  shader.uniforms.nightInk=night
  shader.uniforms.hidePores={value:world.tex.outer}
  shader.uniforms.inspection=world.tex.close
  shader.fragmentShader=poreField+shader.fragmentShader
   .replace('#include <color_fragment>',pigment)
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
     roughnessFactor=clamp(.289+.371*(dapple.b-.17)+.116*bruise+.083*seam+poreDiff*.16,.186,.512);`)
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
     totalEmissiveRadiance+=glow;`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
     vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);
     vec3 sx=cross(py,normal),sy=cross(normal,px);
     float determinantP=dot(px,sx);
     float relief=.36*dapple.b+.089*fine.b-.047*seam+.094*poreDiff;
     vec3 gradient=sx*dFdx(relief)+sy*dFdy(relief);
     normal=normalize(normal-.028*sign(determinantP)*gradient*smoothstep(0.,1.6,16.3-x)/max(1.e-11,abs(determinantP)));`)
}
export function finMaterial(mat,world,clock,fluke=false){
  const q=mat.clone()
  q.bumpMap=world.tex.blubber
  q.bumpScale=.036
  q.roughness=.321
  q.customProgramCacheKey=()=>fluke?'tail':'flipper'
  q.onBeforeCompile=shader=>{
    shader.uniforms.whaleT=clock
    shader.vertexShader='uniform float whaleT;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float u=uv.x;
      float side=sign(position.z);
      transformed.y+=u*u*(${fluke?'sin(whaleT-2.65-u*.81)*.66-.27*u*cos(whaleT-.1)':'(.45+.24*u)*sin(whaleT*.87-u*2.5+side*.19)'});
      transformed.z+=u*u*side*(${fluke?'.14':'.32'})*sin(whaleT*.671-u*1.31);
    `)
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 p=vBumpMapUv;
      float grain=sqrt(texture2D(bumpMap,p*vec2(2.7,1.2)).b);
      float n=sqrt(texture2D(bumpMap,p*vec2(7.,4.)+.167).b);
      diffuseColor.rgb*=.48+grain*1.59+n*.73;
      diffuseColor.rgb+=vec3(.27,.372,.365)*smoothstep(.37,.81,grain+n*.38);
    `)
  }
  return q
}
