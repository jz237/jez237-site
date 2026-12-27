// Local material response that needs more than a colour swatch. All
// repeat scales are in the pattern maker's UVs or directly in metres.
export const detailsGLSL=`
#ifdef patchwork
float stitch(inout vec3 fabric,vec2 uv,vec3 p){
  vec2 q=uv*8.;
  vec2 d=abs(fract(q)-.5);
  float a=.5-d.x,b=.5-d.y,slip=abs(d.x+d.y-.476)*.707;
  float seam=min(a,b);
  float fw=max(.00048,.715*length(fwidth(q)));
  float pull=exp(-seam*29.)+.43*exp(-slip*41.);
  float puckered=(grit(q*vec2(13.,3.5))-.5)*.163;
  float gather=.53+.31*sin(q.x*64.+q.y*92.)+.16*cos(q.y*193.);
  float trough=(1.-smoothstep(.001,.0081+fw,seam))*.0081/(.0081+fw*.41);
  float inset=(1.-smoothstep(.001,.0038+fw,abs(seam-.014)))*.0038/(.0038+fw*.41);
  float dash=smoothstep(.21,.744,sin(187.*(a<b?q.y:q.x)))*(1.-smoothstep(.003,.023,fw));
  float stitched=1.-.21*pull-.28*trough+.14*puckered;
  fabric*=stitched*(1.+.104*gather*pull);
  fabric=mix(fabric,vec3(.863,.723,.454),inset*(.12+.53*dash));
  fabric+=.056*exp(-abs(seam-.043)*46.)*(.45+gather);
  return 1.-.111*pull;
}
#endif
#ifdef binding
void cover(inout vec3 dye,vec2 uv,vec3 p,vec3 n,vec3 v){
  float grain=grit(p.xy*407.),scuff=grit(p.xy*47.);
  float face=pow(clamp(1.-abs(dot(n,v)),0.,1.),2.);
  dye*=.887+.16*grain+.088*scuff;
  #ifdef endpaper
    float page=grit(vec2(p.x*462.,p.y*23.7));
    dye*=.77+.441*page;
  #endif
  #ifdef leather
    float caul=abs(uv.x-.5);
    float turn=smoothstep(.32,.5,caul);
    float lip=1.-smoothstep(.0,.046,abs(caul-.338));
    float rosette=(1.-smoothstep(.021,.065,abs(length((uv-vec2(.5,.234))*vec2(1.,4.))-.159)));
    dye*=.92+.154*cos(uv.x*4.7)-.247*lip;
    dye+=vec3(.131,.081,.035)*rosette;
    dye=mix(dye,vec3(.594,.385,.211),turn*.437*scuff);
    dye+=vec3(.178,.112,.077)*(face+.62*turn)*(.6+grain);
  #endif
  #ifdef plateStamp
    vec2 w=abs(uv-.5);
    float outline=1.-smoothstep(.012,.044,abs(max(w.x,w.y)-.449));
    vec2 cells=uv*vec2(15.,11.);
    float type=textureLod(patina,(floor(cells)+.5)/128.,0.).r;
    float letters=smoothstep(.247,.64,type)*(1.-smoothstep(.21,.479,abs(fract(cells.y)-.5)));
    float centred=1.-smoothstep(.174,.22,w.y);
    letters*=centred*(1.-smoothstep(.22+centred*.07,.354,w.x));
    vec3 ink=dye.r>.64?vec3(.203,.11,.041):vec3(.932,.633,.294);
    dye=mix(dye,ink,.83*max(outline,letters));
  #endif
}
#endif
#ifdef shadedGlass
vec3 leadedLight(vec3 pigment,vec3 n,vec3 v,vec2 uv,vec3 p){
  float bulb=abs(dot(n,v));
  float mottled=grit(uv*vec2(114.,16.)+.031*sin(uv.y*33.));
  float drift=grit(uv*vec2(19.,6.));
  float pock=grit(uv*vec2(557.,128.));
  float scatter=.52*mottled+.31*drift+.17*pock;
  // The bulb is high in the shade. The rim and copper foil absorb
  // most of the light while opal and rippled glass scatter it.
  float lead=1.-smoothstep(.184,.494,dot(pigment,vec3(.33,.59,.08)));
  float variation=1.+.454*(scatter-.5)+.092*sin(uv.x*32.*3.14159+2.4*drift);
  float skirt=.556+.59*sin(3.04*uv.y+.088)+.237*uv.y;
  float through=mix(.60,1.06,smoothstep(.025,.83,bulb));
  vec3 dyed=pow(max(pigment,.01),vec3(.791,1.026,1.07))*vec3(1.52,1.22,.938)*skirt;
  vec3 warmth=vec3(1.,.482,.149)*(.091+.246*smoothstep(.59,.93,uv.y));
  vec3 lit=(dyed+warmth)*through*variation;
  return mix(lit,vec3(.173,.097,.048)*(.47+scatter+.62*(1.-bulb)),.889*lead);
}
#endif
#ifdef luminous
vec3 opal(vec3 pigment,vec3 n,vec3 v,vec3 p){
  float nd=abs(dot(v,n));
  float grain=grit(p.xy*146.);
  vec3 warm=pigment*vec3(1.99,1.49,1.263);
  float rim=.37+1.03*pow(nd,.474);
  return warm*rim*(.948+.085*grain)*(.857+.134*abs(n.y))+
         vec3(.432,.247,.094)*nd*nd;
}
#endif
#ifdef botany
vec3 verdure(vec3 dye,vec3 n,vec3 v,vec3 p,vec2 uv,vec3 base){
  float x=abs(2.*uv.x-1.),y=1.-uv.y;
  float nerve=1.-smoothstep(.007,.042+fwidth(x),x);
  float vein=abs(fract((y-.232*x-.037*x*x)*11.35)-.5);
  float branch=(1.-smoothstep(.008,.044+fwidth(vein),vein))*(1.-x*x);
  float tooth=grit(uv*vec2(61.12,116.48));
  float fine=grit(uv*vec2(21.,10.66));
  vec3 sun=p.x< -3.8?vec3(-8.16,1.96,-2.99):p.z>0.?vec3(3.8,1.872,3.11):vec3(.38,1.79,-5.6);
  vec3 d=sun-p;
  float flux=1./(1.+.319*dot(d,d));
  vec3 l=normalize(d);
  float envelope=mix(.4,1.,smoothstep(.03,.29,y));
  float behind=max(0.,-dot(n,l));
  float wax=pow(max(0.,dot(n,normalize(v+l))),27.);
  #ifdef rose
    float veins=sin(uv.x*53.+7.*uv.y+1.56*fine);
    vec3 fleshy=mix(vec3(.51,.077,.059),vec3(.948,.612,.537),smoothstep(.21,1.,y));
    vec3 petal=mix(fleshy,dye,.519)*(1.+.054*veins+.123*(tooth-.5));
    return (.61*base+petal*(.167+.52*flux*(.353+.57*behind)))*envelope+.148*petal*y;
  #else
    float age=pow(x,6.)*(.41+.57*fine);
    vec3 pulse=mix(base,dye*(.354+.413*flux),.361);
    pulse+=vec3(.087,.142,.043)*(.221+flux)*(.229+behind);
    pulse*=.849+.173*tooth+.151*fine;
    pulse+=vec3(.231,.246,.082)*(.49*nerve+.273*branch+.233*age)*(.48+.52*flux);
    pulse+=vec3(.142,.21,.236)*wax*(.176+.824*flux);
    return pulse*envelope;
  #endif
}
#endif
`;
