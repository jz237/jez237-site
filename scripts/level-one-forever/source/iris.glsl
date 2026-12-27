// Ray intersection with a pigmented iris behind a curved, wet cornea.
uniform sampler2D fjord;
uniform sampler2D skinGrain;
uniform sampler2D stroma,irisRoots;
uniform sampler2D tissuePores;
uniform float irisTime;
uniform float skyNight;
uniform float aperture,exposure;
uniform mat4 modelMatrix;
uniform samplerCube coastProbe;
varying vec3 lensP;
varying vec3 lookFrom;
float sat(float x){return clamp(x,0.,1.);}
float noise(vec2 p){return sqrt(texture2D(skinGrain,p).b);}
float fiber(float a,float r){
  vec2 polar=vec2(a*1.65/6.2831853,r);
  float curl=.009*sin(a*13.-5.*r)+.004*sin(53.*a+7.*r);
  float h=noise(polar*vec2(1.,.046)+vec2(curl,.535));
  float strokes=sin(136.*a-15.*r+sin(19.*a)*2.7+h*5.);
  float hair=sin(233.*a+9.*r+sin(31.*a+5.*r)*2.);
  float ray=sin(63.*a+13.*r+sin(21.*a-r*9.)+h*4.);
  return .38+.17*strokes+.116*hair+.147*ray+h*.513;
}
// Small, irregular melanocyte islands embedded in the surface tissue.
// Work in the same coordinates as the fibre roots, so these stay anchored
// to the expanding iris through pupil dilation and changes in viewpoint.
vec3 pigmentIslands(vec3 c,vec2 p,float seed,float opacity){
  vec2 cell=floor(p),d=fract(p);
  float point=.9,id=.0;
  vec2 r=vec2(.0);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec2 v=vec2(float(x),float(y)),g=cell+v;
    vec3 q=fract(g.xyx*vec3(.11823,.1647,.09942));
    q+=dot(q,q.zxy+31.134);
    vec3 code=fract((q.xxy+q.zyz)*q.yzx);
    vec2 delta=d-(v+.1+.8*code.xy);
    float a=dot(delta,delta);
    if(a<point){r=delta;point=a;id=code.z;}
  }
  float rad=.008+.124*id*id+.095*seed;
  float pigment=1.-smoothstep(.249*rad,rad,point);
  float n=dot(r,vec2(-.65,.76));
  float gloss=1.-smoothstep(.0,rad*.58,point+n*sqrt(rad)+rad*.25);
  float granule=opacity*(.59+.39*id);
  vec3 hue=mix(vec3(.116,.034,.009),vec3(.937,.546,.087),smoothstep(.71,.89,id));
  c=mix(c,c*(hue+.25)+hue*.23,granule*pigment);
  return c+vec3(.294,.173,.052)*granule*gloss*seed;
}
// Small stromal fascicles split and reunite within the brighter cords.
// Resolve their thickness at the pixel footprint. At the edge of the
// aperture leave the deeper reflected image smooth.
vec3 filaments(vec3 c,vec2 at,vec2 bend,float span,float thread,float detail){
  vec2 grainUV=(at+.0012*bend)*24.31;
  float granule=textureLod(tissuePores,grainUV,.43).g;
  float relief=textureLod(tissuePores,grainUV*.61+.241,.2).r;
  float pool=smoothstep(.04,.237,thread)*smoothstep(.003,.064,span)*(1.-smoothstep(.731,.954,span));
  vec2 polar=at-.497+bend*.00349;
  float a=atan(polar.y,polar.x);
  float r=(length(polar)-.126)*3.1847;
  float corrugation=.391*sin(32.*a+9.31*r)+.119*cos(119.*a+22.*r+4.2*thread)
    +.27*sin(101.*a-13.74*r+.53*sin(r*61.));
  float track=126.*a*.15915494+.056*sin(57.*r+29.*a)+corrugation;
  float pair=.317*sin(6.2831853*track);
  float fork=cos(183.*r-61.*a+5.61*pair);
  float turns=813.;
  float winding=turns*.15915494*a+1.31*corrugation+.157*sin(r*47.+39.*a)+.075*fork+.067*thread;
  float id=mod(floor(winding+.5),turns);
  float seed=fract((id+.719)*.11369);
  seed=fract((seed+.34)*(seed+27.97)*37.52);
  float q=fract(winding+.5)-.5;
  float roots=smoothstep(.18,.77,thread+.45*relief);
  float stretch=sin(r*(31.+36.*seed)+seed*37.+3.61*thread);
  float bulb=smoothstep(.17,.84,stretch);
  float split=(.018+.208*bulb)*(.76+.23*sin(r*239.+seed*59.))*(2.*step(.42,seed)-1.);
  float nodule=sin(r*(317.+seed*101.)+seed*51.3+3.66*thread);
  float pulse=q+.15*stretch+.067*cos(136.*r+seed*47.+11.*pair)+.141*(granule-.33)+.021*nodule;
  float band=min(abs(pulse),abs(pulse-split)+.011);
  float offset=min(abs(pulse+.051),abs(pulse-split+.048)+.011);
  float width=(.016+.038*seed+.021*roots)*(.98+.37*stretch+.26*nodule);
  float aa=clamp(length(fwidth(at))*127./max(length(polar),.116),.013,.256);
  float cord=1.-smoothstep(.25*width,width+aa,band);
  float rim=1.-smoothstep(.002,.024+.64*aa,offset);
  float glen=smoothstep(.02,.17,band)*(1.-smoothstep(.09,.254,band));
  float layer=pool*detail*(1.-smoothstep(.115,.242,aa));
  float birth=.532+.371*sin(r*41.+seed*35.)+.163*cos(171.*r+seed*91.);
  float scatter=(.312+.27*roots+.316*bulb+.31*granule)*
    (.19+.76*smoothstep(.16,.67,birth)+.31*granule);
  float interstice=1.-smoothstep(.023,.241,abs(pair-.065*fork));
  float white=clamp(1.77*(thread-.31)+.81*seed+.2*granule,0.,1.);
  vec3 tone=mix(vec3(.122,.042,.008),vec3(.819,.492,.169),white);
  tone=mix(tone,vec3(.791,.814,.481),smoothstep(.29,.68,span)*.41);
  float sublayer=textureLod(tissuePores,grainUV*.413+.063,.25).b;
  // Dark channels cut across bundles. A smaller network of translucent
  // fibres crosses the gaps and joins the adjacent radial cords.
  vec2 vessel=at+bend*.00083;
  float lace=fract(a*2317.*.15915494+corrugation*2.91+.317*sin(81.*r+69.*a)+.31*thread+.21*fork);
  float twist=.27*sin(181.*r-23.*a+2.12*sublayer);
  float web=abs(fract(lace+twist)-.5);
  float filigree=1.-smoothstep(.01,.047+aa*1.84,web);
  float leaf=smoothstep(.32,.83,relief+.78*thread+.173*stretch+.164*fork);
  float elastic=filigree*(.17+.71*leaf+.569*sublayer);
  vec2 microST=vessel*8.963+vec2(.141,.617);
  float slope=textureLod(tissuePores,microST,.0).r-textureLod(tissuePores,microST,2.3).r;
  float bead=smoothstep(.053,.17,slope)*(.28+.72*leaf);
  c*=1.+layer*((granule-.193)*1.217-.103*interstice-.534*glen*scatter+.102*stretch+.684*slope);
  c*=1.-layer*.28*(1.-smoothstep(.027,.093,abs(web-.19)))*leaf;
  c+=layer*(vec3(.276,.183,.098)*elastic*(.27+.78*thread)+vec3(.288,.206,.091)*bead);
  vec3 iced=mix(tone*vec3(.533,.586,.464),tone*1.38+.173*c,roots);
  c=mix(c,iced,clamp(layer*.746*cord*scatter,0.,.83));
  c+=vec3(.382,.279,.121)*rim*layer*scatter*(.1+roots)*(.58+.712*granule);
  float speck=smoothstep(.211,.364,granule+.24*sublayer-.38*relief);
  c+=vec3(.19,.137,.064)*speck*layer*(.23+.95*cord);
  return c;
}
// Refracted layers of the stroma. Use complete turns for the thread index
// so that a turn past the far edge of the pupil cannot open a seam.
vec3 tethers(vec3 c,vec2 root,vec2 ray,float radius,float front){
  float span=radius;
  float outer=1.-.81*smoothstep(.58,.946,radius);
  float fan=.63+.37*smoothstep(.02,.48,front);
  // Folds between the ciliary band and the collarette interrupt the fibres.
  float cells=textureLod(tissuePores,root*2.77+.811,1.).g;
  float crevice=1.-smoothstep(.063,.292,front+.17*(cells-.25));
  vec3 under=textureLod(irisRoots,root+ray*.014,0.).rgb;
  float grain=textureLod(tissuePores,root*4.13+.17,0.).b;
  float fleck=textureLod(tissuePores,root*9.3+.27,0.).g;
  vec3 low=c*mix(vec3(.627,.553,.49),vec3(1.13,1.17,1.24),grain);
  low+=under*vec3(.133,.092,.047)*smoothstep(.17,.53,span);
  vec2 lathe=root-.497;
  float fold=exp(-abs(radius-.27)*13.);
  // Sample from the deeper brown layer to the pale cords above it.
  // Each has its own parallax along the bent ray inside the chamber.
  for(int k=0;k<3;k++){
    float j=float(k);
    vec2 f=lathe+(.0077-.0062*j)*ray;
    float angle=atan(f.y,f.x),d=(length(f)-.126)*3.1847;
    float curl=sin(angle*41.+d*13.+j*3.)*.57+sin(83.*angle-d*19.+j)*.26+
      .112*sin(d*63.+angle*37.+j*3.);
    float threads=237.+j*116.;
    float winding=angle*threads*.15915494+.71*j+curl*(.354+.55*fold)
      +.58*sin(d*6.3+j*5.+4.*sin(8.*angle));
    float index=mod(floor(winding+.5),threads);
    float id=fract(index*.1031+j*.731);
    id=fract((id+.099)*(id+37.53)*13.526);
    float twist=d*(57.+32.*id)+id*19.;
    float q=fract(winding+.5)-.5;
    float across=abs(q+.097*sin(twist));
    float taper=smoothstep(.023,.158,d)*(1.-smoothstep(.802,.957,d));
    float w=(.028+.139*id+.064*fold)*(.91+.24*cos(twist*.7)+.211*grain);
    float wire=1.-smoothstep(w*.41,w+.034,across);
    float hollow=1.-smoothstep(w*.72,w+.096,abs(q+.099*sin(twist)-.134));
    float cut=clamp(.17+front*1.38+.43*grain+.17*fleck,0.,1.);
    float bundle=.54+.48*smoothstep(.12,.57,cells+.64*fleck)+.12*cos(17.*d+id*11.);
    float fade=taper*(.782+.28*sin(29.*d+8.91*id))*(.13+.91*cut);
    fade*=outer*fan*bundle*(1.-.78*crevice);
    float glint=1.-smoothstep(.008,.038,abs(q+.097*sin(twist)+.36*w));
    vec3 colour=mix(vec3(.137,.049,.009),vec3(.931,.547,.199),id);
    colour=mix(colour,vec3(.573,.637,.448),smoothstep(.29,.82,d)*.64);
    colour*=.26+1.56*cut+.34*fold;
    low*=1.-.473*hollow*fade;
    low=mix(low,colour,wire*fade*(.556-.057*j));
    low+=vec3(.24,.18,.095)*glint*fade*(.29+.7*id);
  }
  // Light caught on small boundaries in the uppermost tissue. Leave
  // the troughs of the collarette in shade.
  vec2 edge=vec2(.00063,0.);
  vec2 grad=vec2(textureLod(irisRoots,root+edge,0.).r-textureLod(irisRoots,root-edge,0.).r,
    textureLod(irisRoots,root+edge.yx,0.).r-textureLod(irisRoots,root-edge.yx,0.).r);
  float relief=dot(grad,vec2(-.672,.741));
  float flecks=pow(clamp((fleck+grain*.621-.417)*2.17,0.,1.),5.);
  low*=clamp(.984+.76*relief+.49*(grain-.3),.63,1.39);
  // Small pigment clusters lie on the surface of the larger folds.
  vec2 centers=root*10.21+ray*.0057+vec2(.0041,.006)*grain;
  float sand=textureLod(tissuePores,centers,.31).b;
  float facet=textureLod(tissuePores,centers+vec2(.00116,-.00114),.31).b;
  float light=smoothstep(-.01,.37,sand-facet)*smoothstep(.06,.73,front);
  float fissure=smoothstep(.03,.29,facet-sand)*smoothstep(.07,.54,front);
  low*=1.-fissure*.67;
  low+=vec3(.197,.133,.064)*light*outer;
  low*=clamp(1.+.68*(sand-.23)+.27*(cells-.34),.69,1.34);
  low+=vec3(.298,.197,.092)*flecks*smoothstep(.054,.26,span)*fan*outer;
  low*=1.-.28*crevice;
  vec2 layer=(root+ray*.0027+vec2(.00079,.00117)*grain+vec2(.00041,-.00052)*sand)*1341.;
  layer+=vec2(.48,.45)*cells+vec2(.14,-.19)*fleck;
  float prevalence=smoothstep(.14,.91,sand+front*.67+.34*fissure)*(.51+.38*cells);
  low=pigmentIslands(low,layer,clamp(fleck+front*.58,.0,1.),prevalence*outer*fan);
  return filaments(low,root,ray,radius,front,fan*outer);
}
void main(){
  vec3 V=normalize(lookFrom-lensP);
  vec3 N=normalize(lensP/vec3(.4356,.275625,.166056));
  vec3 ray=refract(-V,N,.735);
  float bend=smoothstep(.01,.31,length(lensP.xy));
  float depth=max(.0,lensP.z-.269-.014*bend)/max(.29,-ray.z);
  vec2 pupil=vec2(.025,.004)+vec2(.019*sin(irisTime*.67),.012*cos(irisTime*.54));
  vec2 p=(lensP.xy+ray.xy*depth-pupil)/vec2(.235,.226);
  float r=length(p),theta=atan(p.y,p.x);
  float rolled=r+.012*sin(11.*theta+r*7.)+.012*sin(7.*theta-r*4.);
  float strand=fiber(theta,rolled);
  float sub=noise(.293*p+vec2(.446,.76));
  float gold=fiber(theta*.8+.02*sin(37.*rolled),rolled);
  float flecks=smoothstep(.366,.569,sub)*smoothstep(.15,.79,gold);
  float edge=1.-smoothstep(.835,1.076,r+.013*sin(47.*theta)+.046*strand);
  // The rim is not perfectly concentric. Redistribute the fibres as the
  // opening changes instead of sliding a black disk across the pigment.
  float rounded=pow(abs(p.x*.892),2.27)+pow(abs(p.y*1.126),2.27);
  float pup=pow(rounded,.44053)+.007*sin(11.*theta)+.006*cos(7.*theta)+.013*strand;
  float open=.416+.098*skyNight+.008*sin(irisTime*.91);
  float ratio=(pup-open)/max(.29,pup*(1.-.17*strand)/max(.001,r)-open);
  float pigment=clamp(ratio,-.076,1.);
  vec2 radial=p/max(.0001,r);
  vec2 tangent=vec2(-radial.y,radial.x);
  vec2 patchCoord=vec2(.499,.498)+radial*(.137+.34*pigment);
  vec3 primary=texture2D(stroma,patchCoord).rgb;
  // The inner lamella sits deeper. A fine secondary set of arcs moves
  // behind the surface tissue at oblique viewing angles.
  vec2 filament=patchCoord+ray.xy*.027+tangent*.008*sin(r*19.+theta*8.);
  vec3 baseFibres=texture2D(stroma,filament).rgb;
  float value=sqrt(max(0.,dot(primary,vec3(.68,.26,.06))));
  float lower=sqrt(max(.0,dot(baseFibres,vec3(.5,.33,.17))));
  float scallop=.021*(value-.32)+.004*sin(theta*96.)+.007*sin(theta*31.);
  float inner=smoothstep(open-.004,open+.017,pup+scallop);
  float tissue=noise(.64*p+sub*.05);
  float band=.13*sin(35.*theta)+.09*sin(theta*51.+tissue*8.);
  float ring=abs(pup-open-.135+.048*sin(13.*theta)+.024*sin(27.*theta-.83)+band*.21);
  float collar=exp(-ring*39.)*(.43+1.16*gold);
  vec3 iris=mix(vec3(.037,.011,.004),vec3(.934,.403,.071),sat(-.22+.635*strand+.21*gold+.17*collar+sub*.61+tissue*.52));
  iris=mix(iris,vec3(.073,.217,.178)*(.4+gold),smoothstep(.71,.97,rolled)*.63);
  iris*=.49+gold*.47+.132*cos(r*19.+4.*sin(theta*7.));
  iris+=vec3(.577,.341,.114)*(collar*.49+flecks*.82);
  iris*=.296+.787*smoothstep(-.76,.68,-p.y+p.x*.21);
  iris*=mix(vec3(1.),vec3(.34,.45,.54),smoothstep(.66,.985,r+strand*.102));
  iris*=.55+smoothstep(.16,.39,tissue+strand*.19)*.79;
  iris*=.55+.45*smoothstep(.4,.69,pup);
  float phase=dot(p,vec2(.17,-.55));
  float radialFold=(.94+.06*cos(76.*theta+8.*r+.7*sin(r*32.)));
  float slot=clamp((value-.16)*1.4+.21*strand,.0,1.);
  float glisten=max(0.,value*(1.-lower));
  float ridges=smoothstep(.34,.76,pigment)*smoothstep(.047,.22,abs(lower-value));
  vec3 pigmentColor=mix(vec3(.033,.008,.004),vec3(.92,.332,.043),slot);
  pigmentColor+=vec3(.68,.465,.123)*glisten*1.52;
  pigmentColor+=vec3(.293,.175,.082)*lower*lower;
  pigmentColor*=mix(.46,1.53,smoothstep(.026,.714,value));
  pigmentColor=mix(pigmentColor,pigmentColor*vec3(.46,.825,.973),ridges*.67+smoothstep(.8,1.03,r)*.28);
  pigmentColor+=vec3(.59,.41,.178)*primary.r*.42;
  pigmentColor*=radialFold*clamp(.632+phase,.21,1.113);
  pigmentColor*=smoothstep(.0,.19,pigment)*.4+.6;
  float frill=exp(-abs(pup-open-.061+.018*sin(17.*theta)+.014*strand-.042*value)*118.);
  float rimShade=exp(-abs(pup-open-.004+.011*strand)*88.);
  pigmentColor+=vec3(.336,.133,.031)*frill*(.67+lower);
  float umbral=smoothstep(.862,1.01,r+.035*sin(11.*theta)+.046*(value-.5));
  iris=mix(iris*(.31+1.44*value),pigmentColor,.54);
  iris*=1.-umbral*.88;
  iris*=1.-rimShade*.83;
  iris+=vec3(.227,.16,.089)*flecks*lower*.62;
  float sector=sin(theta*11.+.43*sin(r*12.))*.22+.38*cos(theta*5.+.12*sin(r*21.))+.18*sin(theta*42.+1.54*r+2.*lower);
  float fringe=1.-smoothstep(.777,1.06,r+.09*(value-.35)+.06*sector);
  float crypts=smoothstep(.36,.76,sector)*smoothstep(.11,.36,.57-value);
  iris*=vec3(1.032,.89,.81)*(1.14+sector*.52)*(.24+.76*fringe);
  iris*=1.-crypts*.677;
  iris+=vec3(.21,.07,.007)*smoothstep(.64,.77,value)*max(0.,sin(theta*9.));
  iris+=vec3(.11,.091,.052)*frill*max(.0,.42+sector);
  iris*=mix(vec3(.621,.451,.397),vec3(1.),smoothstep(open,open+.14,pup));

  if(exposure>.001){
    // The contracted iris is thicker near the pupil. Follow the actual
    // non-circular opening when mapping the root fibres and preserve both
    // sides of the collarette when it dilates at night.
    float surface=pow(rounded,.44053)+.006*sin(11.*theta)+.004*cos(7.*theta)+.008+.0021*strand;
    float radius=clamp((surface-open)/max(.244,surface/max(.0001,r)-open),0.,1.);
    float macro=1.-smoothstep(.28,.585,length(lookFrom-lensP));
    float tissueDepth=.014+.004*sin(31.*theta+radius*19.);
    vec2 stromaPos=.497+radial*(.126+.314*radius);
    vec2 shift=ray.xy*tissueDepth;
    vec3 upper=texture2D(irisRoots,stromaPos).rgb;
    vec2 refraction=ray.xy/max(.41,-ray.z);
    if(macro>.012){
      // Two small steps down the local fibre relief.
      float t=.0031*macro*(.54-sqrt(upper.r));
      float h=sqrt(textureLod(irisRoots,stromaPos+t*refraction,1.).r);
      stromaPos+=refraction*(.51*t+.0023*macro*(.52-h));
      upper=textureLod(irisRoots,stromaPos,.0).rgb;
    }
    vec3 innerLayer=texture2D(irisRoots,stromaPos+shift).rgb;
    float thread=sqrt(upper.r);
    float ciliary=sqrt(innerLayer.r);
    float relief=thread-sqrt(textureLod(irisRoots,stromaPos,3.).r);
    float fold=1.-smoothstep(.045,.164,abs(radius-.247));
    float rosette=fold*smoothstep(.256,.754,thread);
    float lacuna=1.-smoothstep(.121,.286,thread);
    vec3 crown=upper*vec3(1.052,.872,.671);
    crown+=innerLayer*vec3(.286,.206,.05)*(.38+.72*tissue);
    crown+=vec3(.14,.057,.015)*ciliary*max(0.,relief);
    crown+=vec3(.041,.123,.116)*smoothstep(.417,.962,radius)*upper.g;
    float lowSun=.349+.846*smoothstep(-.69,.79,-p.y+.216*p.x);
    crown*=lowSun*(1.+.139*sector+.34*relief+.291*rosette);
    crown=mix(crown,crown*vec3(.121,.257,.273),smoothstep(.761,.989,radius));
    crown*=.49+.51*smoothstep(.0,.052,radius);
    crown*=1.-lacuna*.39;
    float outline=exp(-abs(pup-open-.005+scallop)*134.);
    if(macro>.012){
      vec3 cords=tethers(crown,stromaPos,refraction,radius,thread);
      crown=mix(crown,cords,.892*macro);
      crown*=1.-.33*smoothstep(.35,.71,relief);
    }
    iris=mix(iris,crown*.94+iris*(.069+.141*thread),.889*exposure);
    iris+=vec3(.242,.177,.091)*outline*max(0.,thread-.24)*exposure;
    inner=mix(inner,smoothstep(open-.0025,open+.008,mix(surface,pup,.35)+.39*scallop),exposure);
  }
  vec3 dark=vec3(.0015,.004,.005);
  vec3 globe=mix(dark,vec3(.018,.032,.033),smoothstep(1.,1.72,r)*(.45+sub));
  float bulb=smoothstep(.95,1.54,r);
  float veins=sin(theta*86.+sin(r*22.+theta*12.)*2.7+sin(r*73.+tissue*.7)+24.*sub);
  float vein=smoothstep(.954,1.,veins)*smoothstep(.051,.312,tissue)*bulb;
  globe+=vec3(.031,.011,.009)*vein;
  globe+=vec3(.011,.017,.013)*bulb*noise(p*.36+.91);
  vec3 color=mix(globe,iris*inner+dark*.33,edge);
  color*=1.-.72*skyNight;
  // A wet surface reflects the sky across the entire aperture. One continuous
  // image and a perspective-dependent solar glint also cross the iris boundary.
  float filmRelief=texture2D(tissuePores,lensP.xy*2.3+.517).r;
  vec2 ripple=vec2(.0009*sin(lensP.y*179.+irisTime),.0016*sin(lensP.x*67.+irisTime*.83));
  vec3 fluid=normalize(N+vec3(ripple+vec2(.0021,.0017)*(filmRelief-.16),0.));
  vec3 dir=reflect(-V,fluid);
  vec2 st=vec2(.498+atan(dir.x,dir.z)*.217,.38+dir.y*.66);
  vec3 hill=texture2D(fjord,st).rgb;
  float sky=smoothstep(-.067,.385,dir.y);
  float wavelet=texture2D(tissuePores,lensP.xy*9.).r;
  float surfaceRipple=clamp(.84+.89*wavelet,0.,1.26);
  float fres=.026+.971*pow(1.-sat(dot(V,N)),5.);
  float film=noise(lensP.xy*.63+.23);
  vec3 clouds=hill*vec3(.87,1.03,1.22)+vec3(.063,.125,.186)*sky;
  clouds=mix(clouds,vec3(.063,.31,.462)*sky*hill.b,skyNight*.8);
  if(exposure>.001){
    vec3 sceneDir=normalize(mat3(modelMatrix)*dir);
    vec3 bay=textureLod(coastProbe,sceneDir,.66+1.05*wavelet).rgb;
    vec3 echo=textureLod(coastProbe,sceneDir+vec3(-.021,.026,-.012),2.61).rgb;
    clouds=mix(clouds,(bay+.196*echo)*vec3(.84,.99,1.08),exposure*.86);
  }
  vec3 sunDir=normalize(vec3(.324,.497,1.));
  float glint=max(0.,dot(sunDir,dir));
  vec3 key=vec3(1.,.82,.61)*(pow(glint,174.)*.606+pow(glint,4901.)*8.71+pow(glint,813.)*.63);
  float rim=exp(-abs(lensP.y+.17-.051*sin(lensP.x*6.))*141.);
  float fill=max(0.,dot(dir,normalize(vec3(-.55,.315,.94))));
  vec3 catchLight=vec3(.46,.77,1.)*(pow(fill,314.)*.41+pow(fill,1413.)*.4);
  float aboveHorizon=smoothstep(-.046,.17,lensP.y);
  color+=clouds*(.008+.634*fres+.091*sky)*(.82+.36*film)*(.27+.73*aboveHorizon);
  // Shallow curved strip of fluid held by the lower lid.
  float dist=pow(abs(lensP.x/.512),1.94)+pow(abs((lensP.y+.014-.064*lensP.x)/.206),1.71);
  float tear=exp(-abs(dist-.873+.026*wavelet)*77.)*smoothstep(.054,.179,-lensP.y);
  color+=vec3(.081,.156,.173)*tear*(.057+smoothstep(.177,.342,filmRelief))*(1.-.48*skyNight);
  color+=vec3(.052,.106,.161)*pow(fill,49.)*surfaceRipple;
  color+=mix(key,key*vec3(.23,.49,.74),skyNight)+catchLight;
  color+=vec3(.082,.182,.199)*rim*(.059+.219*sub);
  float bandReflection=exp(-abs(lensP.y-.19+.48*lensP.x*lensP.x+.003*sin(16.*lensP.x+8.*film))*346.);
  color+=vec3(.13,.24,.289)*bandReflection*smoothstep(.265,.77,film+sub)*(.72-.47*skyNight);
  if(exposure>.001){
    // The lower lid carries a convex meniscus. A tiny strip of its surface
    // faces the light even when the iris has rotated away from the sun.
    float u=clamp(lensP.x/.513,-1.,1.);
    float v=sqrt(max(0.,1.-u*u));
    float base=.044*u+.013*(2.*u*u-1.)+.009*sin(lensP.x*9.)-.013;
    float lid=base-v*(.137+.09*sqrt(v))*.901;
    float foot=lensP.y-lid-.0137-.0031*sin(22.*u+3.*filmRelief);
    float wet=clamp(.42+.38*sin(lensP.x*53.+3.47*film)+.228*cos(u*12.+2.5*wavelet),0.,1.);
    float pooled=exp(-abs(foot)*79.)*smoothstep(.059,.127,-lensP.y);
    float waterRim=exp(-abs(foot-.0035)*511.);
    float bank=exp(-abs(foot+.0071-.000743*wavelet)*341.);
    vec3 reflected=textureLod(coastProbe,normalize(mat3(modelMatrix)*
      reflect(-V,normalize(fluid+vec3(.0,.414+.096*wavelet,.037)))),1.07).rgb;
    color+=exposure*pooled*(reflected*.271+vec3(.013,.028,.041))*(.51+.77*wet);
    color+=vec3(.364,.632,.773)*exposure*waterRim*(.011+.78*pow(wet,3.1))*(1.-abs(u*u));
    float glimmer=exp(-abs(foot-.005)*946.)*smoothstep(.71,.962,wet);
    color+=.38*glimmer*vec3(.918,.813,.68);
    color*=1.-.327*bank*exposure*smoothstep(.096,.181,-lensP.y);
    float glistenBright=pow(max(.0,dot(dir,normalize(vec3(.318,.501,1.)))),2841.);
    color+=vec3(.848,.934,1.)*.173*pow(glint,8616.)*exposure;
    color+=vec3(.91,.673,.396)*glistenBright*.63*exposure;
  }
  color*=1.-.62*smoothstep(.05,.26,lensP.y);
  color*=1.-.69*smoothstep(.731,1.11,dist);
  color*=.31+.69*aperture;
  gl_FragColor=vec4(color,1.);
}
