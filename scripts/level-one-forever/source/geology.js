import * as T from 'three'

// Project each layer in metres. The geometry is already baked in the island's
// own coordinates, so lifting a slab out of the sea carries every fissure with it.
const vertex=`
 varying vec3 localStone,faceAxis,stoneP;
 varying float lowMark;
`
const fragment=vertex+`
 uniform sampler2D strata,shells,growthField;
 uniform sampler2D mineral;
 uniform sampler2D patches;
 uniform sampler2D grains,flake;
 uniform float inspectStone;
 uniform float timeSea;
 uniform float distanceField;
 vec3 triplanar(sampler2D layer,vec3 p,vec3 N){
   vec3 w=N*N;w*=w;w*=w;
   w/=max(.0001,w.x+w.y+w.z);
   return texture2D(layer,p.zy+vec2(.297,.683)).rgb*w.x+
          texture2D(layer,p.xz+vec2(.623,.591)).rgb*w.y+
          texture2D(layer,p.xy+vec2(.183,.971)).rgb*w.z;
 }
 vec3 putRelief(vec3 N,vec3 view,float h,float amp){
   vec3 u=dFdx(view),v=dFdy(view);
   vec3 a=cross(v,N),b=cross(N,u);
   float signDet=dot(u,a);
   vec3 grad=sign(signDet)*(a*dFdx(h)+b*dFdy(h))/max(1.e-10,abs(signDet));
   return normalize(N-grad*min(amp,.51/max(.001,length(grad))));
 }
`
// Each pair of axes has its own direction. On every other repeat the
// mirrored image reverses one or both of the tangent vectors too.
const striation=`
 vec4 dressed(vec2 uv){
   vec4 m=texture2D(strata,uv);
   m.rg=(m.rg*2.-1.)*(1.-2.*step(vec2(.5),fract(uv*.5)));
   return m;
 }
 vec2 planes(vec3 p,vec3 basis,out vec3 slope){
   vec3 w=basis*basis;
   w*=w;w/=max(.001,w.x+w.y+w.z);
   vec4 a=dressed(p.zy+vec2(.297,.683))*w.x;
   vec4 b=dressed(p.xz+vec2(.623,.591))*w.y;
   vec4 c=dressed(p.xy+vec2(.183,.971))*w.z;
   slope=vec3(b.r+c.r,a.g+c.g,a.r+b.g);
   return a.ba+b.ba+c.ba;
 }
 vec3 reliefNormal(vec3 n,vec3 slope,float weight){
   vec3 s=mat3(viewMatrix)*slope;
   return normalize(n-weight*(s-dot(n,s)*n));
 }
`
const rock=`
    vec3 normalBasis=normalize(faceAxis);
    vec3 p=localStone;
    // Bend the strata at the scale of a headland. The grains below that
    // scale must never move an entire stratum or smear a vertical face.
    vec2 q=p.xy*.094+vec2(.053,.076)*p.z;
    vec3 coarse=sqrt(textureLod(mineral,q,4.42).rgb);
    vec3 s=p*vec3(.341,.278,.32)/distanceField+coarse.zxy*.181;
    s.y+=.113*s.x;
    vec3 inclination;
    vec2 sampleRock=planes(s,normalBasis,inclination);
    float bed=sampleRock.x;
    float pocket=sampleRock.y-.5;
    vec3 fleck=triplanar(mineral,p*(.573/distanceField)+s.zxy*.085,normalBasis);
    vec3 fine=texture2D(mineral,p.xy*1.281+p.z*vec2(.793,.485)).rgb;
    float seam=smoothstep(.061,.194,bed);
    float feature=clamp(.09+(coarse.g-.131)*1.92,.0,1.);
    float ridge=smoothstep(.045,.259,fleck.b);
    float high=smoothstep(.063,.691,normalBasis.y);
    float wet=1.-smoothstep(-3.39,-1.24,stoneP.y+.114*sin(timeSea*1.29+p.x*1.37));
    vec3 grey=vec3(bed*bed*2.38)+fleck*.487+fine*.13;
    float density=(.62+.64*feature+ridge*.33)*(.57+.43*seam);
    vec3 oxidized=vec3(.552,.285,.129)*(.109+coarse.b+ridge*.059);
    float oxide=smoothstep(.013,.094,fleck.r-fleck.b+coarse.r*.074+fine.r*.131);
    grey=mix(grey,oxidized,oxide*.69)*density;
    vec3 tinting=mix(vec3(.713,.928,1.053),vec3(1.22,1.14,1.083),feature);
    vec3 weathered=grey*tinting*(1.-.653*pocket);
    float growth=smoothstep(.344,.683,high*.35+coarse.g*.68+fleck.g*.61+bed*.29);
    vec3 moss=texture2D(patches,s.xy+.351*s.z+.043*coarse.rb).rgb;
    weathered=mix(weathered,moss*vec3(.86,.951,.594),growth*(1.-wet)*.91);
    diffuseColor.rgb*=weathered*(1.232+high*.39)*(1.-wet*.376);
    diffuseColor.rgb+=vec3(.004,.007,.01)*seam;
    float grainGain=1.78-.48*wet-.38*growth;
    float surfaceRoughness=clamp(.848+ridge*.091-.582*wet-.146*bed+.32*pocket,.214,.99);
    if(distanceField<1.1&&lowMark<1.06&&lowMark>-.39){
      // The tide has left little colonies in the fissures. Fragments
      // on the lee side run higher than those on the polished faces.
      float run=p.x+.691*p.z;
      float lee=sin(.737*p.x-.46*p.z+.39);
      float bow=.117*sin(2.77*run)+.052*sin(6.49*p.x+.74*p.z);
      float tide=lowMark-.323-bow-.135*lee;
      float cleft=.115*(coarse.b-.24)+.019*sin(10.7*p.x+3.18*p.z);
      // Turn the projection at corners to keep lentil-sized shells
      // round on the sides of a tilted column and on the seaward face.
      vec3 face=normalize(cross(dFdx(p),dFdy(p)));
      float side=smoothstep(.42,.71,abs(face.x));
      float score=texture2D(growthField,(p.xz*3.46+vec2(.72,2.19)*lowMark)/64.).r;
      float spot=texture2D(growthField,(p.xz*9.31+vec2(4.7,-4.1)*lowMark)/64.).r;
      float wall=1.-smoothstep(.33,.61,abs(face.y));
      vec2 lip=vec2(.728*p.x-.053*s.y,.467+.789*(tide-cleft));
      vec2 flank=vec2(.702*p.z-.069*s.y,.467+.81*(tide+cleft));
      vec2 rasp=vec2(1.242*p.x+.153*p.z,.471+1.39*(tide+.081+cleft+.06*cos(6.*run)));
      vec3 a=mix(texture2D(shells,lip).rgb,texture2D(shells,flank).rgb,side);
      vec3 b=texture2D(shells,rasp).rgb;
      float dry=smoothstep(.445,.629,score+.29*spot-.067+.074*lee);
      float band=wall*(1.-smoothstep(.162,.315,abs(tide)));
      float fracture=smoothstep(.485,.732,spot-.32*lee+.04*ridge)*(1.-side);
      float ha=smoothstep(.021,.156,a.g)*dry;
      float hb=smoothstep(.031,.16,b.g)*fracture*(1.-.432*dry);
      float coat=clamp(ha+hb,.0,1.)*band;
      vec3 calcite=(ha*a+hb*b)/max(.001,ha+hb);
      vec3 weed=vec3(.057,.071,.029)*(.328+fleck.g*3.);
      float wrack=smoothstep(.36,.62,feature*.33+bed*.81+.33*ridge);
      float edge=band*(.63+.37*dry);
      diffuseColor.rgb=mix(diffuseColor.rgb,weed,.73*edge*wrack);
      vec2 probe=mix(lip,flank,step(.5,side));
      float outer=texture2D(shells,probe+vec2(.0013,-.013)).g;
      diffuseColor.rgb*=1.-.54*smoothstep(.037,.173,outer)*band*dry;
      diffuseColor.rgb=mix(diffuseColor.rgb,calcite*vec3(.63,.612,.583),coat);
      surfaceRoughness=mix(surfaceRoughness,.51,coat);
      float across=texture2D(shells,probe+vec2(.0026,0.)).g-a.g;
      float above=texture2D(shells,probe+vec2(0.,.0036)).g-a.g;
      inclination=mix(inclination,vec3((1.-side)*across,above,side*across)*1.79,coat*dry);
      grainGain*=1.+coat*.43;
    }
`
const built=`
    vec3 normalBasis=normalize(faceAxis);
    vec3 p=localStone;
    vec3 inclination;
    vec2 sampleRock=planes(p*vec3(.294,.254,.294),normalBasis,inclination);
    float block=smoothstep(.129,.332,sampleRock.x);
    float pocket=sampleRock.y-.5;
    vec3 chips=triplanar(mineral,p*.61+.14,normalBasis);
    vec3 leach=texture2D(patches,vec2(p.x+p.z*.68,p.y*.24)*.47).rgb;
    float tarnish=smoothstep(.146,.36,leach.g+chips.b*.31);
    float footprint=1.-smoothstep(-3.4,-1.68,stoneP.y);
    float wet=max(footprint,.69*tarnish);
    vec3 joints=vec3(1.158,1.023,.847)*sampleRock.x*sampleRock.x;
    vec3 worn=mix(joints*1.46+chips*.337,leach*.71,tarnish*.34);
    diffuseColor.rgb*=worn*vec3(1.557,1.494,1.46)*(.6+.4*block)*(1.-.46*wet)*(1.-pocket*.67);
    float grainGain=.975;
    float surfaceRoughness=.897-.493*wet;
`
const paving=`
    vec3 Np=normalize(faceAxis);
    vec3 p=localStone;
    vec3 old=texture2D(mineral,p.xz*.45+p.y*.329).rgb;
    vec2 uvPath=p.xz*.376+vec2(.024,-.071)*p.y;
    uvPath=mat2(.946,-.286,.286,.946)*uvPath+.013*old.gb;
    vec3 top=texture2D(strata,uvPath).rgb;
    vec3 side=texture2D(strata,vec2(p.x+p.z*.714,p.y)*.413).rgb;
    vec3 grit=texture2D(strata,uvPath*2.74+.47).rgb;
    float sunken=1.-smoothstep(.017,.24,top.g);
    float gap=smoothstep(.091,.338,top.g);
    vec3 path=mix(side,top,smoothstep(.35,.76,Np.y));
    float edge=smoothstep(.77,1.948,abs(p.z));
    float ink=texture2D(patches,uvPath*2.076+.045*old.rg).g;
    float growth=smoothstep(.287,.71,ink*.89+.31*edge+.174*sunken);
    vec3 tile=path*vec3(.774,.776,.857)*(.655+old.g*.57+.23*grit.r);
    tile=mix(tile,vec3(.295,.42,.186)*(.68*ink+grit.r*.23),growth*.84);
    float channel=1.-smoothstep(.017,.59,Np.y);
    float soil=smoothstep(.437,.95,edge*(old.g+ink*.57+grit.r*.54));
    vec3 earthy=vec3(.19,.154,.08)*old.g+vec3(.037,.067,.019)*growth;
    tile=mix(tile,earthy,soil*.866);
    diffuseColor.rgb*=mix(tile,tile*.642+.024,channel)*(.812+gap*.117);
    float height=path.g*.56+old.g*.194+grit.g*.086-.148*sunken*(1.-channel)+growth*.047;
    float grainGain=.025;
    float damp=smoothstep(.66,.917,old.g+.21*top.g+.109*edge);
    float surfaceRoughness=clamp(.783-.593*damp+.123*sunken,.185,.939);
    if(inspectStone>.001){
      // The broad flagstone pattern and the quartz flecks use different
      // physical scales. Sample the middle of the slab, away from its edge.
      vec2 sheet=p.xz*vec2(1.51,1.66)+p.y*.49;
      sheet=abs(fract(mat2(.791,-.611,.611,.791)*sheet)-.5)*1.82+.041;
      vec3 chips=texture2D(grains,sheet).rgb;
      float crystal=clamp(chips.g-textureLod(grains,sheet,4.).g,-.291,.341);
      float pore=smoothstep(.118,.297,-crystal);
      float mica=smoothstep(.184,.331,crystal);
      float wet=smoothstep(.46,.73,grit.g*.231+old.g*.29+path.g*.308+top.g*.151+.09*growth);
      diffuseColor.rgb*=max(.42,1.+inspectStone*(1.33*crystal-.174*wet-.24*pore));
      diffuseColor.rgb+=vec3(.082,.089,.091)*mica*inspectStone;
      // The smallest grains live on a 23 cm piece of weathered granite.
      // Vary compression along the terrain. At a joint, water darkens the
      // surrounding pores and smooths the interface between crystals.
      vec2 specimen=mat2(.439,.898,-.898,.439)*p.xz*3.928+p.y*.273+old.rb*.228;
      vec2 stone=.089+.822*(1.-abs(fract(specimen*.5)*2.-1.));
      vec3 sand=texture2D(flake,stone).rgb;
      vec3 broad=textureLod(flake,stone,5.14).rgb;
      float fleck=clamp(dot(sand-broad,vec3(.347,.554,.104)),-.283,.583);
      float dark=smoothstep(.074,.176,-fleck);
      float light=smoothstep(.173,.453,fleck);
      float sharp=inspectStone*(1.-smoothstep(.004,.017,length(fwidth(p.xz))));
      float joint=(1.-smoothstep(.018,.184,path.g))*(.62+.66*ink);
      float puddle=smoothstep(.54,.95,wet*.79+.269*joint+.39*growth-.3*path.g);
      float lichen=smoothstep(.029,.106,sand.g-sand.b)*(1.-smoothstep(.002,.141,sand.r-sand.g));
      float leaf=lichen*max(soil,smoothstep(.05,.79,ink+.27*joint-.31));
      diffuseColor.rgb*=max(.33,1.+sharp*(1.02*fleck-.18*dark-.19*puddle-.19*joint));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.148,.181,.069)*(.32+2.21*sand.g),.628*sharp*leaf);
      diffuseColor.rgb+=vec3(.035,.033,.033)*light*sharp;
      height+=inspectStone*(.023*crystal-.0045*pore)+sharp*(.012*fleck+.009*leaf-.005*dark);
      surfaceRoughness+=sharp*(.133*dark-.216*light-.258*puddle);
      surfaceRoughness=clamp(surfaceRoughness-inspectStone*(.18*wet+.206*mica-.079*pore),.15,.93);
    }
`

// The deck has long fibres running from the back edge to the front. Cut
// through the same timber to expose compressed rings on its end grain.
const dock=`
    vec3 p=localStone;
    vec3 N=normalize(faceAxis);
    float end=smoothstep(.28,.89,abs(N.z));
    vec2 st=vec2(p.z,p.x+.73*p.y);
    vec3 oak=sqrt(texture2D(strata,st*vec2(.277,.451)).rgb);
    vec3 pulp=texture2D(mineral,st*vec2(.577,1.13)+.239).rgb;
    vec3 grain=sqrt(texture2D(strata,st*vec2(.735,2.128)+.791).rgb);
    float patina=texture2D(patches,p.xz*.393+p.y*.21).g;
    vec2 e=vec2(fract(p.x*2.21+.51)-.5,(p.y+.121)*2.);
    float ring=sin(length(e)*99.+grain.g*21.)*(1.-smoothstep(.1,.4,fwidth(e.x)*13.));
    float split=smoothstep(.11,.44,pulp.g);
    float blond=smoothstep(.174,.391,oak.r+.13*pulp.g);
    vec3 wood=oak*vec3(1.31,.986,.675)*(.098+.31*pulp.g+.39*grain.r);
    float bleach=smoothstep(.52,.82,pulp.g+.49*patina)*.52;
    wood=mix(wood,vec3(.51,.444,.332)*(.28+grain.g+oak.g),bleach);
    wood=mix(wood,vec3(.272,.126,.059)*(.451+.105*ring+grain.r+.17*blond),end);
    float gap=1.-split;
    float damp=1.-smoothstep(.63,1.22,1.43-abs(p.z)+.21*grain.g+.61*patina);
    float wet=max(damp,1.-smoothstep(-3.4,-1.24,stoneP.y));
    diffuseColor.rgb*=wood*(.72+split*.37)*(.59+.76*blond)*(1.-.356*wet);
    float height=.63*grain.g+.21*pulp.r+.19*oak.r+.011*ring*end-.052*gap;
    float grainGain=.00513;
    float surfaceRoughness=clamp(.687+.14*gap-.473*wet-.08*pulp.r,.193,.88);
    if(inspectStone>.0){
      vec2 fine=st*vec2(1.076,4.893)+.053*oak.r+.012*grain.g;
      vec3 heart=texture2D(strata,fine).rgb;
      float splitLine=clamp(heart.g-textureLod(strata,fine,4.).g,-.29,.39);
      float splinter=smoothstep(.04,.139,-splitLine);
      float resin=smoothstep(.21,.603,heart.r+splitLine)*smoothstep(.1,.48,pulp.g);
      float weight=inspectStone*(1.-smoothstep(.0021,.0127,length(fwidth(st))));
      diffuseColor.rgb*=1.+weight*(splitLine*1.74+.117*resin-.148*splinter);
      height+=weight*(splitLine*.164-.046*splinter);
      surfaceRoughness=clamp(surfaceRoughness+weight*(splinter*.18-resin*.15),.143,.91);
    }
`

// Let contact darkening follow the surface of the tilted stone and decking.
// Sole centres, lift and orientation come from the two animated feet.
const tread=`
 uniform vec4 leftSole,rightSole;
 uniform vec2 footAxis;
 float coveredBy(vec4 e){
   vec2 p=stoneP.xz-e.xy;
   vec2 q=vec2(dot(p,footAxis),dot(p,vec2(-footAxis.y,footAxis.x)));
   q.x+=.004;
   float width=.11+.006*sin(32.*q.x)-.013*smoothstep(.117,.171,abs(q.x));
   vec2 r=abs(q)/vec2(.174,width);
   float edge=pow(dot(r*r,r),.33333);
   float y=abs(stoneP.y-e.z);
   float outline=1.-smoothstep(.71,1.19,edge);
   float contact=exp2(-1.73*edge*edge);
   return e.w*(.615*outline+.658*contact)*(1.-smoothstep(.043,.12,y));
 }
`
const shadeGround=`
 if(inspectStone>.01&&abs(stoneP.x-leftSole.x)<.97&&abs(stoneP.z)<.93){
   float shadow=coveredBy(leftSole)+coveredBy(rightSole);
   outgoingLight*=1.-vec3(.95,.93,.81)*min(.905,shadow)*inspectStone;
 }
 #include <opaque_fragment>
`
function mineralSkin(w,pattern,coarse,grit,moss,scale=1){
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.8,metalness:.031})
  mat.customProgramCacheKey=()=>pattern===dock?'deck':pattern===built?'dressed':pattern===rock?'igneous':'pavers'
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{strata:{value:coarse},mineral:{value:grit},patches:{value:moss},
      timeSea:w.time,distanceField:{value:scale}})
    if(pattern===rock)Object.assign(shader.uniforms,{shells:{value:w.tex.shingle},growthField:{value:w.tex.swell}})
    if(pattern===paving){
      shader.uniforms.grains={value:w.tex.shale}
      shader.uniforms.flake={value:w.tex.granules}
      shader.uniforms.inspectStone=w.tex.close
    }
    if(pattern===paving||pattern===dock){
      Object.assign(shader.uniforms,w.soleshade,{inspectStone:w.tex.close})
      shader.fragmentShader=tread+shader.fragmentShader.replace('#include <opaque_fragment>',shadeGround)
    }
    shader.vertexShader=vertex+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      localStone=position;
      faceAxis=normal;lowMark=uv.y;
      stoneP=(modelMatrix*vec4(position,1.)).xyz;`)
    const carved=pattern===rock||pattern===built
    const normal=carved?'normal=reliefNormal(normal,inclination,grainGain);':'normal=putRelief(normal,-vViewPosition,height,grainGain);'
    shader.fragmentShader=fragment+(carved?striation:'')+shader.fragmentShader
      .replace('#include <color_fragment>','#include <color_fragment>\n'+pattern+'\nif(stoneP.y< -3.65)discard;')
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=surfaceRoughness;')
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+normal)
  }
  return mat
}
export function geology(w){
  const {tex,m}=w
  w.soleshade={leftSole:{value:new T.Vector4()},rightSole:{value:new T.Vector4()},footAxis:{value:new T.Vector2()}}
  m.basalt=mineralSkin(w,rock,tex.graniteRelief,tex.rock,tex.moss)
  m.ridge=mineralSkin(w,rock,tex.graniteRelief,tex.rock,tex.moss,2.19)
  m.ashlar=mineralSkin(w,built,tex.ashlarRelief,tex.granite,tex.moss)
  m.deck=mineralSkin(w,dock,tex.cedar,tex.clapboard,tex.moss)
  m.path=mineralSkin(w,paving,tex.slate,tex.paving,tex.moss)
}
