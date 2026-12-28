uniform sampler2D sky;
uniform sampler2D reflection;
uniform sampler2D coast;
uniform mat4 mirrorPV;
uniform float reflectAmount,survey,micro;
uniform sampler2D surf;
uniform float lift,heave;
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
uniform sampler2D swell;
float noise(vec2 p){
  return texture2D(swell,p/64.).r;
}
vec3 field(vec2 p){
  vec3 n=texture2D(swell,p/64.).rgb;
  return vec3(n.r,3.*(n.gb-.5));
}
vec3 ripples(vec2 p){
  vec2 s=vec2(clock*.22,clock*.76);
  vec3 a=field(p*vec2(.54,2.23)+s*.7);
  vec3 b=field(p*vec2(.99,3.74)-s+.7*a.x);
  vec3 c=field(p*vec2(2.4,6.81)+s*1.74);
  vec3 d=field(p*vec2(7.2,18.52)-s*2.2);
  // Propagate the bend of the first swell into the steeper second one.
  // The last octave is integrated over its shorter wavelength.
  vec2 tilt=a.yz*vec2(.028,.115);
  vec2 grad=tilt+.52*(b.yz*vec2(.051,.188)+.7*tilt*(b.y+b.z));
  grad+=c.yz*vec2(.044,.116)+d.yz*vec2(.074,.143);
  return vec3(dot(vec4(a.x,b.x,c.x,d.x),vec4(1.,.52,.36,.23))-.98,grad);
}
float network(vec2 uv){
  return texture2D(swell,uv/64.).a;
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
  // The water is transparent beyond the last metre of the horizon
  // fade and writes no depth. Leave the sky behind it untouched.
  if(away>=72.){gl_FragColor=vec4(0.);return;}
  vec2 q=xy;
  vec2 glide=vec2(.071,-.132)*clock;
  float current=noise(xy*vec2(.33,.467)+glide);
  q+=.188*vec2(current,noise(xy.yx*.491-glide));
  vec3 rip=ripples(q);
  float a=rip.x;
  vec2 grad=rip.yz;
  float proximity=1.-smoothstep(16.,67.,dist);
  vec2 lace=xy*vec2(13.2,23.36)+vec2(.89*clock,a*3.12-1.71*clock);
  vec3 filaments=field(lace);
  float caps=filaments.x;
  vec2 capNormal=.527*filaments.yz;
  grad+=capNormal*(.046+.037*current)*proximity;
  // Pressure ring from the surfacing body. Short capillary ripples
  // break the forward crest while the wake stays behind the moving fin.
  float boil=.0;
  if(lift>.001&&lift<1.){
    vec2 off=worldP.xz-vec2(1.43,.0);
    vec2 axis=off*vec2(.363,1.);
    float front=length(axis)-3.74-lift*8.53;
    float force=smoothstep(.012,.13,lift)*(1.-smoothstep(.271,.98,lift));
    float d=front+.816*a+.49*sin(.94*off.x+.34*off.y)+.19*caps;
    float swellLine=exp(-.419*d*d);
    float inner=exp(-.48*abs(d+2.47+.647*current));
    vec2 slope=sin(4.5*d)*swellLine*normalize(axis+vec2(.00001,.0));
    grad+=force*(slope*vec2(.172,.27)+.198*(swellLine+inner)*capNormal);
    float hit=length(axis*.969)-4.612-.878*a;
    float apron=exp(-.51*hit*hit)*smoothstep(.096,.37,lift);
    boil=force*(.91*swellLine+.68*inner+.771*apron);
  }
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
    vec2 wring=b*vec2(21.3,29.9)+vec2(.516*speck,.924*kelp)+.76*pull;
    float crystals=network(wring);
    float pores=1.-smoothstep(.019,.117,crystals);
    float bubbles=1.-smoothstep(.016,.169,pools+.091*(speck-.5));
    float foam=clamp(.216+.211*bubbles+.417*kelp+.482*speck-.452*sheet,.03,1.);
    float edge=smoothstep(.805,1.053,flood);
    float laceBack=clamp(1.-abs(flood-.777)*3.11,0.,1.);
    float breaker=smoothstep(.528,.948,flood+.09*tide-.21+speck*.16);
    float froth=.201*bubbles+.16*line+.337*smoothstep(.51,.98,speck);
    scum=foam*edge*.931+breaker*.277+froth*laceBack*smoothstep(.31,.62,sheet+.192*kelp);
    float beads=pores*(.33+.67*speck)*edge;
    float slip=1.-smoothstep(.012,.237,abs(flood-.862+.087*kelp+.129*speck));
    scum*=.69+.27*speck+.15*pores;
    scum+=.361*beads+.171*slip*(.48*speck+.72*pores);
    if(dist<48.){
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
      float bubble=(.476+.524*micro)*min(.977,film*zone)*(1.-smoothstep(24.,48.,dist));
      scum=mix(scum,1.11,bubble);
      col+=vec3(.059,.081,.071)*bubble*(.63+glimmer);
    }
    col*=1.-.153*edge-.122*slip;
    col+=vec3(.341,.543,.56)*beads*max(.0,n.z*3.+.14);
    col+=vec3(.021,.149,.133)*edge*(1.-bubbles);
  }
  if(boil>.012){
    float fill=boil*(.46+.71*caps+.46*speck-.31*current);
    float spit=1.-smoothstep(.011,.247,network(worldP.xz*vec2(4.1,7.57)+.2*clock+grad*1.7));
    float streak=.74+.16*sin(.7*worldP.x+caps+wave)+.128*sin(.63*worldP.z);
    scum=max(scum,smoothstep(.226,1.32,fill)*streak*(.523+.38*spit+.234*speck));
    col+=vec3(.026,.141,.118)*fill;
  }
  vec3 white=mix(vec3(.217,.453,.481),vec3(.922,.957,.897),clamp(.31+caps*.41+speck*.27+wave*.537,.04,1.));
  col=mix(col,white,clamp(scum+crest*.77,0.,.924));
  if(lift>.001){
    // The regular shadow camera travels with the keeper. Project the
    // broader moving penumbra onto the inlet in the sun's direction.
    float gap=max(.0,heave-1.1);
    vec2 atSea=worldP.xz+vec2(.579,-.737)*gap-vec2(2.15,0.);
    atSea+=.192*grad;
    float hull=length(atSea*vec2(.0671,.191));
    vec2 flipper=atSea-vec2(-.26,0.);
    float wing=length(vec2((flipper.x+.493*abs(flipper.y))*.46,flipper.y*.089));
    float cover=min(hull,wing+.073);
    float shade=(1.-smoothstep(.64-.008*gap,1.16+.039*gap,cover))*smoothstep(.021,.164,lift);
    col*=vec3(1.)-shade*vec3(.593,.472,.347)*(1.-.514*object);
    glimmer*=1.-.9*shade;
  }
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
