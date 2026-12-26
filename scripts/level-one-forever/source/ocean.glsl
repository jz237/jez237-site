uniform sampler2D sky;
uniform sampler2D reflection;
uniform sampler2D coast;
uniform mat4 mirrorPV;
uniform float reflectAmount;
uniform float lift;
uniform float night;
uniform float clock;
uniform float age;
uniform float arm;
uniform vec4 view;
uniform vec3 sun;
uniform vec2 offset;
varying vec3 worldP;
varying vec4 projected;
varying float wave;
float hash(vec2 p){
  vec3 q=fract(vec3(p.xyx)*.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float ripples(vec2 p){
  vec2 s=vec2(clock*.22,clock*.76);
  float n=noise(p*vec2(.54,2.23)+s*.7);
  n+=.52*noise(p*vec2(.99,3.74)-s+.7*n);
  n+=.36*noise(p*vec2(2.4,6.81)+s*1.74);
  n+=.23*noise(p*vec2(7.2,18.52)-s*2.2);
  return n-.98;
}
void main(){
  vec2 xy=worldP.xz,uv=projected.xy/projected.w*.5+.5;
  vec3 V=normalize(cameraPosition-worldP);
  float dist=length(cameraPosition-worldP);
  float away=max(0.,dist-arm);
  float fog=1.-exp(-.00029*away*away);
  float W=view.x;
  if(age<.5){
    float band=floor((wave+.2)*17.)/6.;
    float stripe=exp(-abs((uv.x-sun.x)*W)*13.);
    vec3 c=mix(vec3(.012,.14,.22),vec3(.07,.5,.58),band)+vec3(1.,.83,.43)*stripe*(.13+smoothstep(.8,.94,band));
    gl_FragColor=vec4(mix(c,vec3(.58,.82,.8),fog),1.);
    return;
  }
  vec2 q=xy;
  float a=ripples(q);
  vec2 grad=vec2(ripples(q+vec2(.052,0)),ripples(q+vec2(0,.052)))-a;
  vec3 n=normalize(vec3(-grad.x*1.42,1.,-grad.y*.63));
  float fres=pow(1.-clamp(dot(n,V),.001,1.),3.4);
  float sunD=abs((uv.x-sun.x)*W+grad.x*.68);
  vec2 s=vec2(uv.x+n.x*.22,.88-uv.y+.23*n.z);
  vec2 texCoord=vec2(.5,.345)+(s-.5)*vec2(min(.94,W*.45),min(.89,1.85/W))+offset;
  vec3 skyLight=texture2D(sky,texCoord).rgb*1.1;
  // The camera projection is evaluated at still-water height. Advect the
  // reflected image with the gradient, not with the mesh's wave amplitude.
  vec4 rr=mirrorPV*vec4(worldP.x,-3.3,worldP.z,1.);
  vec2 mirrorUV=.5+.5*rr.xy/max(.001,rr.w);
  mirrorUV+=vec2(.14*n.x+grad.y*.021,.126*n.z+.052*a)*clamp(17./dist,.27,1.1);
  float valid=smoothstep(0.,.04,min(min(mirrorUV.x,mirrorUV.y),min(1.-mirrorUV.x,1.-mirrorUV.y)));
  vec4 sampleR=texture2D(reflection,mirrorUV);
  float object=reflectAmount*valid*sampleR.a;
  vec3 reflectionColor=mix(skyLight,min(vec3(3.),sampleR.rgb),object);
  vec2 coastCoord=xy+vec2(grad.y*.45+.095*sin(xy.y*3.+clock),.25*wave+.34*a+.14*sin(xy.x*1.15+clock*1.83));
  float bank=texture2D(coast,(coastCoord+vec2(36.,65.))/vec2(368.,80.)).r;
  float home=max(0.,1.-length(max(abs(coastCoord-vec2(2.5,0.))-vec2(7.2,2.12),0.))*.29);
  bank=max(bank,home*(1.-smoothstep(.0,.17,lift)));
  float jade=clamp(wave*1.26+.17+.38*a+bank*.63,0.,1.);
  vec3 base=mix(vec3(.0016,.032,.053),vec3(.018,.221,.197),jade);
  float reflectionWeight=.092+fres*.79+object*(.27-.18*fres);
  vec3 col=mix(base,reflectionColor,reflectionWeight);
  col*=1.-.35*pow(bank,3.);
  float glitter=exp(-sunD*22.)*smoothstep(-.01,.168,n.z+.17*a);
  float glimmer=exp(-sunD*7.);
  col+=vec3(1.,.7,.34)*(glimmer*.188+glitter*3.8)*(1.-object*.92);
  float crest=smoothstep(.38,.64,wave+abs(grad.x)*.36+a*.36);
  float speck=noise(xy*vec2(9.,13.)+vec2(clock*.93,a*2.48));
  float tide=sin(26.*bank+clock*3.6+a*4.3);
  float scum=smoothstep(.33,.89,bank)*smoothstep(.32,.88,bank*.43+speck*.36+a*.38+.2*tide+wave);
  scum+=smoothstep(.79,1.,bank)*smoothstep(.19,.92,speck+wave*.89+a*.41);
  col=mix(col,vec3(.67,.87,.84),clamp(scum*.94+crest,0.,.94));
  col=mix(col,vec3(.41,.52,.5)+vec3(.72,.56,.34)*glimmer,fog*.73);
  float alpha=1.-smoothstep(42.,72.,away);
  if(night>.0){
    vec3 blue=col*vec3(.091,.143,.262)+vec3(.001,.011,.019);
    float ribbon=.52+.46*sin(xy.x*.71+.54*sin(xy.x*1.71+clock*.29)+n.x*8.);
    blue+=vec3(.004,.16,.123)*ribbon*smoothstep(.08,.86,fres)*(1.-object);
    col=mix(col,blue,night);
  }
  gl_FragColor=vec4(col,alpha);
}
