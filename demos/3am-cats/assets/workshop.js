// Finish coordinates have metric units, separate from the decorative
// print UVs. One packed chart is always one face with four corners.
import * as T from './three.module.min.js';
export function joinery(geo){
  const {chart,position:p}=geo.attributes;
  const data=new Float32Array(p.count*4);
  const a=new T.Vector3(),b=new T.Vector3();
  for(let i=0;i<p.count;i++){
    if(chart.getX(i)<16384)continue;
    if(i+3>=p.count||chart.getX(i+3)<16384)throw Error('Incomplete face');
    a.fromBufferAttribute(p,i);
    const x=a.distanceTo(b.fromBufferAttribute(p,i+1))*.5;
    const y=a.distanceTo(b.fromBufferAttribute(p,i+2))*.5;
    for(let k=0;k<4;k++)data.set([k%2?x:-x,k<2?-y:y,x,y],4*(i+k));
    i+=3;
  }
  geo.setAttribute('edgeSize',new T.BufferAttribute(data,4));
}
export const workshopGLSL=`
#ifdef milled
varying vec4 faceEdge;
// Convert slopes measured along the print's differential frame to a
// world normal. Orthogonal projection also works on the sides of a bowl.
vec3 slopeOf(vec3 p,vec3 n,float h){
  vec3 u=dFdx(p),v=dFdy(p),x=cross(v,n),y=cross(n,u);
  float area=dot(u,x);
  return (x*dFdx(h)+y*dFdy(h))*sign(area)/max(1.e-11,abs(area));
}
vec3 bevel(vec3 p,vec3 n,float radius,out float wear){
  vec2 extent=faceEdge.zw;
  vec2 sd=extent-abs(faceEdge.xy);
  float r=min(radius,.61*min(extent.x,extent.y));
  vec2 px=max(vec2(.00018),fwidth(faceEdge.xy)*.562);
  vec2 q=1.-smoothstep(vec2(.0),vec2(r)+px,max(vec2(0.),sd));
  q*=r/(r+.622*px);
  vec3 tx=slopeOf(p,n,faceEdge.x),ty=slopeOf(p,n,faceEdge.y);
  vec2 offset=q*sign(faceEdge.xy);
  wear=max(q.x,q.y);
  return clamp(tx*offset.x+ty*offset.y,vec3(-1.),vec3(1.));
}
// Microtopography. Do not alias the pores or the mortar onto distant props.
float cutSurface(inout vec3 pigment,inout vec3 n,vec3 p,vec2 uv,float depth){
  float reach=1.-smoothstep(1.29,6.12,depth);
  float worn=0.;
  float h=0.;
  vec2 q=flatCoords(p,n);
  float variegated=grit(q*8.84+.21);
  float fleck=grit(q*96.2);
  float pore=grit(q*453.);
  float gritScale=.00213;
  float rough=.52;
  #ifdef timber
    gritScale=.0041;
    rough=.418+.12*(variegated-.5)+.16*(fleck-.5);
    #ifdef floorOak
      gritScale=.00204;
      rough=.349+.137*variegated+.035*(pore-.5);
    #endif
    #ifdef coated
      rough=.503+.176*(fleck-.5);
      gritScale=.00278;
    #endif
    // A board usually presents long grain, not repeated transverse bands.
    vec2 cut=abs(n.y)>.68?q:q.yx;
    vec2 st=cut*vec2(2.94,38.13);
    float early=grit(st*vec2(.373,1.128));
    float late=grit(st*vec2(4.08,7.2));
    float ring=sin(16.*st.y+11.8*early+.91*late);
    float flow=1.-smoothstep(.123,1.62,fwidth(st.y)*5.);
    float latewood=smoothstep(.33,.97,ring)*flow;
    pigment*=1.+.069*(early-.5)+.046*(late-.5)-.052*latewood;
    h=.000061*latewood+.000034*pore;
    rough+=.081*latewood;
  #endif
  #ifdef tileGlaze
    #ifdef encaustic
      vec2 piece=uv*14.;
      vec2 spacing=vec2(4.4,5.6)/14.;
    #else
      vec2 piece=uv*6.;
      vec2 spacing=vec2(.169);
    #endif
    vec2 phase=fract(piece)-.5;
    vec2 seam=(.5-abs(phase))*spacing;
    float aa=min(.006,max(.00017,.638*length(fwidth(piece)*spacing)));
    float offset=min(seam.x,seam.y)+.00052*(fleck-.5)+.00021*(pore-.5);
    float joint=1.-smoothstep(.00082,.00225+aa,offset);
    float roundEdge=1.-smoothstep(.0012,.0056+aa,offset);
    float cell=textureLod(patina,(floor(piece)+.5)/128.,0.).r;
    float change=cell-.5;
    float dent=smoothstep(.722,.8,.66*fleck+.34*variegated)*roundEdge;
    float filling=(.115+.134*fleck+.17*variegated)*.96;
    float colour=1.+.114*change+.093*(variegated-.5)+.089*(pore-.5)*reach;
    pigment*=colour*(1.-.149*roundEdge);
    pigment=mix(pigment,vec3(1.12,1.04,.942)*filling,min(1.,joint+dent)*.801);
    h+=-.00181*roundEdge-.00027*joint-.00065*dent+.000057*pore+
       .00039*grit(q*14.)+.00059*change*phase.x;
    rough=.24+.16*cell+.131*(fleck-.5)+.375*joint+.287*dent;
    gritScale=.0011;
  #endif
  #ifdef porcelain
    // White body visible through a translucent glaze; very fine crazing.
    float shell=grit(q*22.64);
    float craze=(1.-smoothstep(.0,.023,abs(grit(q*41.7+fleck*.164)-.431)))
      *smoothstep(.51,.733,variegated);
    h=.000047*pore+.000143*shell-.000021*craze;
    rough=.18+.081*variegated+.038*(fleck-.49);
    pigment*=1.+.061*(pore-.5)+.084*(shell-.5)-.124*craze*reach;
    gritScale=.00624;
  #endif
  #ifdef metal
    // Brush the stock around a turning; cylindrical marks must not
    // change projection at the 45-degree meridians.
    vec2 sweep=vec2(.832*p.x+.497*p.z,p.y+.003*(variegated-.5));
    float cut=grit(sweep*vec2(22.3,742.));
    float tarnish=smoothstep(.567,.819,.41*variegated+.33*fleck+.26*pore);
    rough=.279+.051*(cut-.5)+.129*variegated+.218*tarnish;
    #ifdef gilded
      pigment=mix(pigment,vec3(.157,.201,.149),tarnish*.586*reach);
      rough-=.072;
    #else
      pigment=mix(pigment,vec3(.272,.147,.081),tarnish*.258*reach);
    #endif
    pigment*=.92+.16*cut;
    h=.000011*cut+.000012*pore-.000036*tarnish;
    gritScale=.0019;
  #endif
  #ifdef chipped
    rough=.625+.185*(fleck-.5);
    h=.00079*fleck+.00013*pore+.0012*variegated;
    pigment*=.703+.39*variegated+.213*fleck;
    gritScale=.0038;
  #endif
  vec3 sampleNormal=bevel(p,n,gritScale,worn);
  vec3 micro=clamp(slopeOf(p,n,h),vec3(-.38),vec3(.38));
  n=normalize(n+sampleNormal*.963-micro*reach);
  #ifdef timber
    float rub=smoothstep(.27,.85,worn)*(.53+.47*pore);
    pigment=mix(pigment,vec3(.84,.59,.334),rub*.172);
    rough-=.107*rub;
  #endif
  #if defined(metal) || defined(porcelain)
    // Fold unresolved curvature into the specular lobe rather than
    // allowing one bright texel in the probe to glitter as we move.
    vec3 sx=dFdx(n),sy=dFdy(n);
    float variance=min(.068,.27*(dot(sx,sx)+dot(sy,sy)));
    rough=sqrt(sqrt(rough*rough*rough*rough+variance));
  #endif
  return clamp(rough,.092,.91);
}
// The direct bake stores irradiance, not specular radiance. Evaluate
// the latter on the moving half-vector. Finite emitters widen the lobe.
float ggx(vec3 n,vec3 eye,vec3 delta,float width,float rough){
  float d2=dot(delta,delta);
  vec3 l=delta*inversesqrt(max(.00001,d2));
  vec3 h=normalize(l+eye);
  float nl=clamp(dot(n,l),0.,1.),nv=clamp(dot(n,eye),.033,1.),nh=clamp(dot(h,n),.0,1.);
  float a2=min(1.,rough*rough*rough*rough+width*width/(.33+d2));
  float k=nh*nh*(a2-1.)+1.;
  float D=a2/(3.14159*k*k+.0000003);
  float visor=nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2);
  return D*nl*.5/(max(.0003,visor)*(d2+.43));
}
vec3 lacquer(vec3 p,vec3 n,vec3 eye,vec3 dye,vec3 colour,vec3 baked,float rough,float coal){
  float side=p.x< -3.8?2.:p.z>0.?1.:0.;
  vec3 lamp=side>1.5?vec3(-6.15,2.087,-2.18):side>.5?vec3(-3.14,1.22,1.55):vec3(1.81,1.155,-3.92);
  vec3 sky=side>1.5?vec3(-8.18,1.946,-2.99):side>.5?vec3(3.77,1.85,3.11):vec3(.38,1.797,-5.585);
  vec3 wick=side>1.5?vec3(-4.57,.844,-5.21):side>.5?vec3(2.54,1.818,.296):vec3(-3.486,1.94,-1.04);
  float grazing=pow(clamp(1.-dot(eye,n),0.,1.),4.);
  vec3 ray=reflect(-eye,n);
  float flicker=(side==0.?ggx(n,eye,vec3(3.041,.447,-2.55)-p,.376,rough)*coal:0.);
  float gold=ggx(n,eye,lamp-p,side>1.5?.151:.085,rough)+.427*ggx(n,eye,wick-p,.103,rough);
  float blue=ggx(n,eye,sky-p,.552,rough);
  vec3 lamps=vec3(1.,.614,.287)*gold+vec3(1.,.341,.094)*flicker*3.6+vec3(.356,.622,1.)*blue*4.37;
  vec3 fresnel=vec3(.046);
  #ifdef metal
    fresnel=mix(vec3(.32),dye*dye,.81);
    #ifdef gilded
      fresnel=mix(fresnel,vec3(.865,.526,.195),.416);
    #endif
  #endif
  #ifdef timber
    fresnel*=.814;
  #endif
  fresnel=mix(fresnel,vec3(1.-.79*rough),grazing);
  vec3 incident=max(vec3(.021),baked);
  vec3 open=smoothstep(vec3(.109),vec3(.61),incident);
  vec3 response=fresnel*lamps*(.16+.84*open);
  #ifdef metal
    response*=.622;
  #endif
  #ifdef roomReflection
    float lod=clamp(.113+rough*rough*11.22,.38,4.2);
    #ifdef metal
      lod=clamp(lod+.911,1.808,4.06);
    #endif
    vec3 trace=environmentAt(p,ray,lod,false);
    #if defined(floorOak) || defined(encaustic)
      trace=liveFloor(trace,p,n,rough,grazing);
    #endif
    #ifdef metal
      float visibility=.438+.222*(1.-rough)+.174*grazing;
      colour=mix(colour,trace*sqrt(fresnel)*1.14,visibility);
      colour+=.068*dye*(1.-rough)*grazing;
    #else
      float strength=.81;
      #ifdef timber
        strength=.47;
        #ifdef floorOak
          strength=.641;
        #endif
      #endif
      colour=sqrt(mix(colour*colour,trace*trace,clamp(strength*fresnel,0.,.83)));
    #endif
  #endif
  // Soft clipping is done after assembling all reflected energy.
  return sqrt(max(vec3(.0),colour*colour+response/(1.+.473*response)));
}
#endif
`;
