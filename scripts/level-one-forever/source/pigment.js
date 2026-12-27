// All pigmentation shares the same unbent longitude/latitude as the mesh.
// A tail stroke moves the scars, wet highlights and constellations together.
const poreField=`
  uniform sampler2D blubber,pleat;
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
  // Broad mottling and pore-scale colour come from separate patches.
  // Skew scar coordinates along growth rather than mirroring them at a
  // horizontal or vertical line. Keep latitude continuous at the spine.
  vec2 scarST=mat2(.901,.321,-.22,.954)*waterUV;
  vec3 dapple=sqrt(texture2D(blubber,scarST).rgb);
  vec2 grainST=vec2(.392*p.x-.098*p.y,.103*p.x+.583*p.y)+.116*base.gb;
  vec3 fine=sqrt(texture2D(pleat,grainST).rgb);
  float fleck=sqrt(texture2D(blubber,scarST*3.726+.028*base.rg+.13).g);
  float bloom=smoothstep(.211,.44,fine.g);
  float silt=smoothstep(.204,.573,base.g+.36*dapple.b);

  float bruise=sqrt(texture2D(bumpMap,waterUV*3.7).b);
  float blue=clamp((base.b-.014)*1.76+(fine.b-.17)*.72,.0,1.);
  float chalk=smoothstep(.287,.658,dapple.b)*(.22+.78*bloom);
  float scratch=smoothstep(.277,.734,fleck)*(.29+.71*silt);
  float dap=clamp(.41+(dapple.b-.22)*1.13+(bruise-.085)*.51,.14,.98);
  vec3 slate=mix(vec3(.006,.015,.026),vec3(.071,.165,.204),.45*blue+.58*dap);
  slate+=vec3(.155,.229,.252)*smoothstep(.269,.58,base.b+.4*bruise);
  slate*=mix(.57,1.19,dap);
  slate*=clamp(.57+fine.g*1.48,.541,1.352);
  slate+=vec3(.283,.337,.28)*(chalk*.682+scratch*.535);
  slate=mix(slate,slate*vec3(1.23,.897,.79),silt*.697);
  float jaw=1.645+.103*sin((x-7.)*.52+.45)-.10*smoothstep(10.,14.,x);
  float line=1.865+.123*sin(x*.621)+.069*sin(x*1.737)+base.g*.53+fine.b*.24+dapple.r*.46+.019*fine.r;
  float nearLine=abs(lat-line);
  float pale=smoothstep(line-.02,line+.063,lat)*shade;
  float broken=exp(-nearLine*11.)*smoothstep(.184,.36,dapple.b+.41*bruise);
  float fold=(lat-.056*cos(.66*x)+.011*sin(2.*x+lat*5.))*54.;
  float seam=pow(.5+.5*cos(fold),6.)*smoothstep(1.79,2.25,lat)*smoothstep(-2.,5.,x);
  vec3 ivory=mix(vec3(.154,.217,.229),vec3(.743,.784,.706),.39+.32*blue+.42*dap);
  float tendon=sin(1.96*fold+.77+5.3*fine.g);
  float flushVein=smoothstep(.72,.996,tendon)*pale*smoothstep(.183,.357,fine.g);
  ivory=mix(ivory,ivory*vec3(1.18,.797,.657),.47*silt+.084*flushVein);
  ivory*=clamp(.732+fine.g*1.04,.666,1.152)*(1.-.54*seam-.079*flushVein);
  float mouth=lat-jaw;
  vec3 body=mix(slate,ivory,pale);
  body+=vec3(.154,.181,.132)*broken;
  body+=vec3(.137,.178,.156)*smoothstep(.312,.672,base.b+.47*dapple.b)*smoothstep(.04,.32,lat)*.77;
  float channel=exp(-abs(mouth)*60.)*smoothstep(6.,7.08,x);
  float lip=exp(-abs(mouth-.041)*84.)*smoothstep(6.5,7.31,x);
  body=mix(body,vec3(.001,.003,.007),channel*.94);
  float scute=exp(-abs(mouth+.039)*44.)*smoothstep(6.5,7.31,x);
  body+=vec3(.076,.045,.043)*lip*(.251+fine.g*2.872);
  body+=vec3(.052,.063,.065)*scute*clamp(fleck*3.,.271,.89);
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
  float wrinkles=.0;
  if(inspection>.001){
    float surface=texture2D(hidePores,texel).r;
    float flatValue=textureLod(hidePores,texel,4.15).r;
    float tight=texture2D(hidePores,texel*3.637+.357).r;
    poreDiff=clamp((surface-flatValue)*2.16+(tight-.185)*.453,-.5,.48)*scaleMask;
    vec2 furrow=p*vec2(.37,1.67)+.022*base.rg;
    float incised=sqrt(texture2D(pleat,furrow).g);
    float slow=sqrt(textureLod(pleat,furrow,3.51).g);
    float rake=smoothstep(.116,.51,incised-slow+.82*max(fine.b-.315,.0));
    wrinkles=clamp((incised-slow)*1.347,-.34,.36)*scaleMask;
    body*=1.+wrinkles*.797;
    body+=vec3(.257,.225,.177)*rake*(.153+.847*bloom)*scaleMask;
    body*=1.+poreDiff*.748;
    body+=vec3(.018,.025,.023)*max(poreDiff,.0);
  }
  diffuseColor.rgb=mix(vec3(.04,.078,.097),body,smoothstep(.14,.89,16.3-x))*vColor.rgb;
`
export function applyPigment(shader,world,night){
  shader.uniforms.blubber={value:world.tex.blubber}
  shader.uniforms.pleat={value:world.tex.pleat}
  shader.uniforms.nightInk=night
  shader.uniforms.hidePores={value:world.tex.outer}
  shader.uniforms.inspection=world.tex.close
  shader.fragmentShader=poreField+shader.fragmentShader
   .replace('#include <color_fragment>',pigment)
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
     roughnessFactor=clamp(.243+.32*(dapple.b-.171)+.211*(fine.g-.19)+.076*bruise+.092*seam+poreDiff*.132+.053*silt-.058*lip,.159,.476);`)
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
     totalEmissiveRadiance+=glow;`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
     vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);
     vec3 sx=cross(py,normal),sy=cross(normal,px);
     float determinantP=dot(px,sx);
     float relief=.284*dapple.b+.139*fine.b-.047*seam+.056*poreDiff+.052*wrinkles;
     vec3 gradient=sx*dFdx(relief)+sy*dFdy(relief);
     normal=normalize(normal-.028*sign(determinantP)*gradient*smoothstep(0.,1.6,16.3-x)/max(max(1.e-12,abs(determinantP)),.047*length(gradient)));`)
}
export function finMaterial(mat,world,clock,fluke=false){
  const q=mat.clone()
  q.bumpMap=world.tex.pleat
  q.bumpScale=.016
  q.roughness=.271
  q.customProgramCacheKey=()=>fluke?'tail':'flipper'
  q.onBeforeCompile=shader=>{
    shader.uniforms.whaleT=clock
    shader.uniforms.scars={value:world.tex.blubber}
    shader.uniforms.nearFin=world.tex.close
    // Both the shadow and the lit surface bend along the span. Recover
    // du/dp from the swept planform, then apply the inverse transpose of
    // I + displacement'(u) x grad(u) to carry the highlight around a stroke.
    shader.vertexShader='uniform float whaleT;\n'+shader.vertexShader
      .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float u=uv.x,side=sign(uv.y);
        transformed.y+=u*u*(${fluke?'sin(whaleT-2.65-u*.81)*.66-.27*u*cos(whaleT-.1)':'(.45+.24*u)*sin(whaleT*.87-u*2.5+side*.19)'});
        transformed.z+=u*u*side*(${fluke?'.14':'.32'})*sin(whaleT*.671-u*1.31);
      `)
      .replace('#include <beginnormal_vertex>',`
        #include <beginnormal_vertex>
        float span=uv.x,hand=sign(uv.y);
        ${fluke?`
          float bend=whaleT-2.65-span*.81;
          float dy=1.32*span*sin(bend)-span*span*(.5346*cos(bend)+.81*cos(whaleT-.1));
          vec3 du=vec3(.0,.0,hand/7.9);`:`
          float bend=whaleT*.87-2.5*span+hand*.19;
          float dy=span*(.9+.72*span)*sin(bend)-span*span*(1.125+.6*span)*cos(bend);
          vec3 du=vec3(-.24,.0,hand)/(8.632+3.20442*cos(3.14159265*span));`}
        float flex=whaleT*.671-span*1.31;
        float dz=span*hand*(${fluke?'.14':'.32'})*(2.*sin(flex)-1.31*span*cos(flex));
        vec3 dd=vec3(.0,dy,dz);
        objectNormal-=du*(dot(objectNormal,dd)/(1.+dot(du,dd)));
      `)
    shader.fragmentShader='uniform sampler2D scars;uniform float nearFin;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 p=vec2(vBumpMapUv.x,abs(vBumpMapUv.y)-.125);
        float angle=6.2831853*p.y;
        vec2 edge=vec2(p.x*2.078+.17*cos(angle),.712+.418*cos(angle));
        float f=sqrt(texture2D(scars,edge).b);
        float g=sqrt(texture2D(bumpMap,edge*vec2(2.43,1.159)).b);
        float n=sqrt(texture2D(bumpMap,edge*vec2(6.7,4.017)+.167).b);
        float flash=pow(max(0.,-cos(angle)),4.);
        float pale=smoothstep(.326,.73,f+g*.15);
        float pepper=smoothstep(.12,.298,g*.56+f*.41);
        float crest=smoothstep(.687,.997,p.x)*.4+.11*flash;
        float folds=cos(51.*p.x+2.8*sin(18.*p.x)+.72*cos(angle)+g*1.35);
        diffuseColor.rgb*=clamp(.238+f*.851+g*1.31+n*.653,.419,1.43);
        diffuseColor.rgb*=.94+.069*folds-.067*crest;
        diffuseColor.rgb+=vec3(.27,.371,.342)*pale*(.312+.567*pepper);
        diffuseColor.rgb+=vec3(.079,.083,.071)*(pepper+.12)*flash;
        float relief=(g-.24)*.0047+nearFin*(n-.17)*.00276+pale*.0031;
      `)
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor=clamp(.194+.192*(f+g-.14)+.037*folds+.053*pepper,.162,.426);
      `)
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec3 px=-dFdx(vViewPosition),py=-dFdy(vViewPosition);
        vec3 sx=cross(py,normal),sy=cross(normal,px);
        float D=dot(px,sx);
        vec3 grad=(sx*dFdx(relief)+sy*dFdy(relief))*sign(D);
        normal=normalize(normal-grad/max(1.e-12,max(abs(D),2.94*length(grad))));
      `)
  }
  return q
}
