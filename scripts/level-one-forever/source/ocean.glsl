uniform sampler2D sky;
uniform sampler2D reflection;
uniform sampler2D coast;
uniform mat4 mirrorPV;
uniform float reflectAmount,survey,micro;
uniform sampler2D surf;
uniform float lift;
uniform float night;
uniform float clock;
uniform float age;
uniform float arm;
uniform vec2 travel;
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
// Irregular cells form the holes in broken foam. A second drifting field
// stretches them along the current as each breaker runs back down the shore.
float network(vec2 uv){
  vec2 id=floor(uv),p=fract(uv);
  float low=4.,next=4.;
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
    vec2 k=vec2(float(i),float(j));
    vec2 jitter=vec2(hash(id+k),hash(id+k+4.13));
    vec2 d=k+.174+.628*jitter-p;
    float r2=dot(d,d);
    next=min(next,max(low,r2));
    low=min(low,r2);
  }
  return sqrt(next)-sqrt(low);
}
void main(){
  vec2 xy=worldP.xz-travel,uv=projected.xy/projected.w*.5+.5;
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
  vec2 glide=vec2(.071,-.132)*clock;
  float current=noise(xy*vec2(.33,.467)+glide);
  q+=.188*vec2(current,noise(xy.yx*.491-glide));
  float a=ripples(q);
  vec2 grad=vec2(ripples(q+vec2(.052,0)),ripples(q+vec2(0,.052)))-a;
  float proximity=1.-smoothstep(16.,67.,dist);
  vec2 lace=xy*vec2(13.2,23.36)+vec2(.89*clock,a*3.12-1.71*clock);
  float caps=noise(lace);
  vec2 capNormal=vec2(noise(lace+vec2(.58,.0)),noise(lace+vec2(.0,.61)))-caps;
  grad+=capNormal*(.046+.037*current)*proximity;
  vec3 n=normalize(vec3(-grad.x*1.56,1.,-grad.y*.598));
  float fres=pow(1.-clamp(dot(n,V),.001,1.),3.4);
  float sunD=abs((uv.x-sun.x)*W+grad.x*.68);
  vec2 s=vec2(uv.x+n.x*.22,.88-uv.y+.23*n.z);
  vec2 texCoord=vec2(.5,.345)+(s-.5)*vec2(min(.94,W*.45),min(.89,1.85/W))+offset;
  // A panorama has six projections. Carry the sun across the joins in
  // the same world direction as the reflected mountain light.
  if(survey>.5){
    vec3 beam=reflect(-V,n);
    float spin=atan(beam.x,beam.z)*.318309886;
    texCoord=vec2(.57+spin,.143+max(.0,beam.y)*.974);
    sunD=length(beam.xz-vec2(.37,-.861))*.63;
  }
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
  float tideBed=noise(xy*.24+current*.73);
  float jade=clamp(wave*1.061+.079+.39*a+bank*.635+tideBed*.27,0.,1.);
  vec3 base=mix(vec3(.0017,.027,.056),vec3(.017,.209,.195),jade);
  float reflectionWeight=.092+fres*.79+object*(.27-.18*fres);
  vec3 col=mix(base,reflectionColor,reflectionWeight);
  col*=1.-.49*pow(bank,3.);
  float ray=pow(max(.0,1.-sunD*4.),3.);
  float sparks=smoothstep(.53,.943,caps+.232*n.z+.29*a)*smoothstep(.026,.16,n.z+.31*grad.x);
  col+=vec3(1.,.867,.657)*sparks*(ray*1.94+.141)*(1.-object*.68);
  col+=vec3(.011,.077,.057)*tideBed*max(.0,.97-fres)*(1.-object*.81);
  float glitter=exp(-sunD*22.)*smoothstep(-.01,.168,n.z+.17*a);
  float glimmer=exp(-sunD*7.);
  col+=vec3(1.,.7,.34)*(glimmer*.188+glitter*3.8)*(1.-object*.92);
  float crest=smoothstep(.47,.727,wave+abs(grad.x)*.42+a*.31);
  float scum=.0;
  float speck=noise(xy*vec2(7.,15.)+vec2(clock*.93,a*2.48));
  if(bank>.291){
    vec2 pull=vec2(.132*clock+.124*sin(1.6*clock+current*6.),.246*sin(.93*clock+xy.x*.6));
    vec2 b=q+pull+vec2(.041*a+.031*caps,.091*a+.067*wave);
    float kelp=noise(xy*vec2(2.07,3.928)+pull+2.*a);
    float sheet=noise(b*vec2(.918,1.347)+current*.693);
    float flood=bank+.14*wave+.083*a+.148*(sheet-.49)+.125*(kelp-.5);
    float tide=sin(29.*bank+clock*3.3+a*3.53+kelp*2.34+3.61*sheet);
    float line=1.-smoothstep(.001,.174,abs(tide-.812));
    float pools=network(b*vec2(6.46,9.24)+vec2(1.09*kelp,.98*speck)+.59*sheet);
    float bubbles=1.-smoothstep(.048,.186,pools);
    float foam=clamp(.216+.211*bubbles+.417*kelp+.482*speck-.452*sheet,.03,1.);
    float edge=smoothstep(.805,1.053,flood);
    float laceBack=clamp(1.-abs(flood-.777)*3.11,0.,1.);
    float breaker=smoothstep(.528,.948,flood+.09*tide-.21+speck*.16);
    float froth=.201*bubbles+.16*line+.337*smoothstep(.51,.98,speck);
    scum=foam*edge*.931+breaker*.277+froth*laceBack*smoothstep(.31,.62,sheet+.192*kelp);
    if(micro>.0&&dist<48.){
      // The wash curls with the moving shoreline rather than sliding as a
      // square across it. Resolve an outer lace and an advancing inner rim.
      float drift=.073*clock+.026*current;
      vec2 coastRun=vec2(.061*(xy.x+xy.y*.44)+drift,1.37*(flood-.754)+.5);
      vec2 inland=vec2(.17*(xy.x*.88-xy.y*.73)+.19-drift,2.97*(flood-.913)+.497);
      float large=texture2D(surf,coastRun).r;
      float tiny=texture2D(surf,inland).r;
      float shells=smoothstep(.728,.992,flood);
      float film=large*(.95-shells*.65)+tiny*(.676*shells+.276);
      float zone=1.-smoothstep(.269,.466,abs(flood-.81));
      float bubble=micro*min(.977,film*zone)*(1.-smoothstep(24.,48.,dist));
      scum=mix(scum,1.11,bubble);
      col+=vec3(.059,.081,.071)*bubble*(.63+glimmer);
    }
    col*=1.-.12*edge;
    col+=vec3(.021,.149,.133)*edge*(1.-bubbles);
  }
  vec3 white=mix(vec3(.217,.453,.481),vec3(.922,.957,.897),clamp(.31+caps*.41+speck*.27+wave*.537,.04,1.));
  col=mix(col,white,clamp(scum+crest*.77,0.,.924));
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
