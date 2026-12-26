in vec3 worldP,obj,objN;
flat in int id;
uniform sampler2D uEnv,uOpaque;
uniform mat4 modelMatrix,viewMatrix;
uniform vec2 uScreen;
uniform float uFocal,uFlicker;
uniform bool uPlain;
layout(location=0) out vec4 color;
vec3 env(vec3 d,float lod){
  vec2 st=vec2(atan(d.x,-d.z)/TAU,asin(clamp(d.y,-1.,1.))/PI)+.5;
  return textureLod(uEnv,st,lod).rgb;
}
float ellipse(vec2 p,vec2 size){
  return (length(p/size)-1.)*min(size.x,size.y);
}
float glyph(vec2 p){
  float top=abs(ellipse(p-vec2(0.,.033),vec2(.035,.032)))-.0084;
  float bottom=abs(ellipse(p+vec2(0.,.031),vec2(.040,.037)))-.0099;
  return min(top,bottom);
}
float fingerprint(vec2 p) {
  p=rot(-.53)*p;
  p.x+=.02*sin(24.*p.y+sin(38.*p.y));
  float r=length(p*vec2(1.24,.79));
  float ridge=.5+.5*cos(750.*r+2.4*noise3(vec3(p*39.,2.3)));
  return (1.-smoothstep(.067,.104,r))*smoothstep(.12,.71,ridge)*smoothstep(.08,.8,noise3(vec3(p*97.,.2)));
}
void main(){
  mat3 M=mat3(modelMatrix);
  vec3 V=normalize(-worldP), N=normalize(objN);
  if(!gl_FrontFacing)N=-N;
  vec3 p=obj;
  float theta=atan(p.x,p.z);
  float grime=fBm(p*7.4);
  float worn=noise3(85.*p);
  float pits=noise3(340.*p);
  float lathe=noise3(vec3(p.y*990.,p.xz*6.));
  vec3 toLamp=vec3(0.,-.044,.0)-p;
  float dist=length(toLamp);
  vec3 L=normalize(M*toLamp);
  float power=smoothstep(.43,1.68,uFlicker);
  vec3 lit=mix(vec3(1.,.31,.054),vec3(1.,.51,.16),power)*uFlicker;
  if(id==4) {
    // Duller at the supports, almost white where the tungsten is hottest.
    float core=1.-smoothstep(.055,.182,abs(p.y+.014));
    float turn=.87+.13*cos(171.*p.y-4.3*power);
    color=vec4(mix(vec3(64.,12.,.94),vec3(132.,55.,12.),core*(.32+.68*power))*turn*uFlicker,0.);
    return;
  }
  if(id==7){
    // Hand-blown ripples on the two interfaces. Thin hollow glass shifts
    // the transmitted background much less than a solid glass sphere.
    vec3 bubbles=rnd(p*85.).xyz-.5;
    vec3 ripple=rnd(p*vec3(8.,18.,8.)+rnd(8.*p).xyz).xyz-.5;
    float soot=smoothstep(.15,.742,p.y)*(.22+grime*grime);
    float thumb=fingerprint((p.xy-vec2(.136,.471))*.89)*smoothstep(.36,.5,p.z);
    N=normalize(M*(N+.008*ripple+.0016*bubbles+.004*thumb*bubbles));
    float nv=clamp(dot(N,V),.0001,1.);
    float F=.042+.958*pow(1.-nv,5.);
    vec3 R=reflect(-V,N);
    vec3 reflected=env(R,.35+thumb*2.6+soot*1.7);
    vec3 outer=refract(-V,N,1./1.51);
    vec3 n2=normalize(N+.034*(outer+N*dot(-outer,N)));
    vec3 ghost=reflect(outer,n2);
    vec3 out2=refract(ghost,-N,1.51);
    if(dot(out2,out2)>.1)reflected+=env(out2,1.42)*.55;
    float thickness=.027+.006*grime+.012*smoothstep(.47,.82,abs(p.y));
    vec3 t=mat3(viewMatrix)*(outer+V);
    vec2 offset=t.xy*thickness*(1.16+2.1*pow(1.-nv,2.))*uFocal/length(worldP);
    vec3 through=texture(uOpaque,clamp((gl_FragCoord.xy+offset)/uScreen,.001,.999)).rgb;
    float smudge=soot+thumb*.39;
    through*=exp(-vec3(.2,.183,.15)*(1.05+smudge*4.)/max(.14,nv));
    float d=length(cross(normalize(worldP),M*toLamp));
    vec3 inner=lit*(.074*fall(7.8*d)+.0026*fall(d*1.2))*(.45+worn);
    vec3 lamp=lit*(.32*pow(max(0.,dot(R,L)),42.)+.18*exp2(-sq((p.y+.16)*28.))*sq(1.-nv));
    // A narrow internal ghost along the curved glass sees the same
    // incandescent coil. Stretch the highlight along the vertical axis.
    vec3 ray=normalize(M*vec3(0.,1.,0.));
    vec3 offsetRay=R-L;
    float lengthwise=dot(offsetRay,ray);
    float ghostCoil=exp2(-sq(length(offsetRay-lengthwise*ray)*24.)-sq(lengthwise*3.3));
    lamp+=lit*ghostCoil*(.75+.23*sin(lengthwise*149.));
    vec3 c=through*(1.-F)+reflected*F*(uPlain?1.:2.65-.58*smudge)+inner+lamp;
    c+=smudge*(.016*lit+.018*env(N,6.1));
    c+=smoothstep(.922,.972,pits)*.082*(reflected+lit);
    color=vec4(c,0.);
    return;
  }
  // Hammered, oxidised and turned material with polished edges.
  float rubbed=smoothstep(.23,.68,grime*.79+worn*.21);
  float tarnish=(1.-rubbed)*smoothstep(.18,.46,grime+(.5-worn)*.34);
  float rough=.14+.25*(1.-rubbed)+.079*worn+.048*lathe;
  float milling=.012*(lathe-.5);
  float cut=0.;
  float stamp=0.;
  vec3 alloy=mix(vec3(.37,.217,.072),vec3(.94,.646,.269),rubbed);
  alloy=mix(alloy,vec3(.108,.136,.118),tarnish*.62);
  if(id==1){alloy=mix(alloy,vec3(.98,.69,.31),.76);rough*=.74;}
  if(id==2 || id==8){
    alloy=vec3(.133,.108,.087)*(.55+.84*worn);
    rough+=.13;
    if(id==8){
      float printMark=fingerprint((p.xy-vec2(.071,.947))*.93);
      alloy*=.45+.55*printMark;
      rough+=.10-.32*printMark;
    }
  }
  if(id==3 || id==9){alloy=vec3(.56,.55,.52)*(.57+.4*worn);rough+=id==9?.14:.02;}
  if(id==5){
    vec2 q=p.xy-vec2(0.,-1.286);
    float dist=glyph(q);
    float aa=max(fwidth(dist),.00083);
    stamp=1.-smoothstep(-aa,aa,dist);
    float edge=1.-smoothstep(aa,.003+aa,abs(dist));
    alloy=mix(vec3(.11,.066,.026),vec3(.95,.56,.166),stamp);
    alloy+=vec3(.42,.29,.155)*edge;
    rough=.265;
  }
  if(id==6){
    cut=pow(.5+.5*cos(53.*atan(p.y+1.022,p.z-.219)),3.);
    alloy*=.44+.56*cut;
    milling+=.08*cut;
  }
  if(abs(p.x)>.729 && abs(p.y)>.672 && abs(p.y)<.98) {
    float striae=sin(716.*p.y+249.*p.x+4.*grime);
    cut=smoothstep(.73,.97,striae)*smoothstep(.3,.65,worn);
    alloy*=1.-.59*cut;
    milling+=.057*cut;
  }
  float grooves=(1.-smoothstep(.0,.042,abs(noise3(vec3(p.xz*17.,p.y*765.))-.44)))*worn;
  alloy*=.903+.092*lathe+.053*pits-.18*grooves;
  N=normalize(M*(N+vec3(milling*.6,milling,milling*.7)+(.015+.024*tarnish)*(rnd(p*107.).xyz-.5)));
  vec3 R=reflect(-V,N),H=normalize(L+V);
  float nv=clamp(dot(N,V),0.,1.),nl=max(.0,dot(N,L));
  vec3 F=mix(alloy,vec3(.98),pow(1.-nv,5.));
  vec3 spec=env(R,rough*7.4);
  vec3 ambient=env(N,6.3);
  vec3 broad=env(R,5.1);
  float bounce=1./(.27+dist*dist);
  float exponent=2./max(.005,sq(rough*rough));
  float highlight=pow(max(0.,dot(N,H)),exponent)*(.018*exponent+1.);
  float occlusion=.61+.29*smoothstep(.18,.95,abs(p.x))+.1*worn;
  vec3 c=F*(spec*(.56-rough*.43)+broad*.19)+alloy*ambient*.32;
  c+=lit*(alloy*(nl*.44+.024)+F*highlight*.43)*bounce;
  // Broad amber return from the lower reflector grazes the frame.
  float spill=bell((p.y+.78)*2.6)*smoothstep(.49,.85,abs(p.x));
  c+=lit*alloy*spill*(.096+.17*max(0.,N.y));
  c+=vec3(.022,.018,.017)*alloy;
  if(id==5)c+=vec3(.29,.18,.061)*stamp*(.7+.3*worn)*(.77+.27*uFlicker);
  color=vec4(c*occlusion,0.);
}
