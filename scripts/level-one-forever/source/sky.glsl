varying vec2 vUv;
uniform float age;
uniform float clock;
uniform vec4 view;
uniform sampler2D sound;
uniform sampler2D peak;
uniform vec2 offset;
uniform vec3 sun;
uniform float night;
float spark(vec2 c){
  vec3 p=fract(vec3(c.xyx)*vec3(.1031,.103,.0973));
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
float cloud(float p){
  float i=floor(p),f=fract(p);
  return mix(spark(vec2(i,6.251)),spark(vec2(i+1.,6.251)),f*f*(3.-2.*f));
}
vec3 curtain(vec2 p,float seed){
  float x=p.x+seed,t=clock*.097+seed*8.;
  float s=x+.037*sin(x*13.+t)+.023*sin(x*25.-t*1.1);
  float rip=.067*sin(s*8.+t)+.047*sin(s*15.+t*.81)+.018*cos(s*32.+t);
  float line=.72+.21*seed+rip;
  float y=p.y-line;
  float u=s+.22*y+.013*sin(x*3.+t*.8);
  float g=.32+.23*cloud(31.*u)+.41*cloud(122.*u)+.27*cloud(u*348.);
  float fall=exp(-max(0.,y)*(7.+g*5.))*smoothstep(-.019,.008,y);
  float hem=exp(-abs(y)*107.);
  vec3 ink=mix(vec3(.036,.84,.61),vec3(.23,.14,.72),smoothstep(.014,.23,y));
  return (.43+.42*cloud(s*11.+t))*g*(ink*fall+vec3(.11,.71,.46)*hem*.26);
}
void main(){
  vec2 p=vUv;
  float asp=view.x;
  vec3 color;
  if(age<.5){
    float y=clamp(p.y,0.,1.);
    color=mix(vec3(.98,.76,.43),vec3(.108,.47,.61),smoothstep(.41,.94,y));
    color=mix(color,vec3(.07,.23,.5),smoothstep(.86,1.1,y));
    vec2 d=(p-sun.xy)*vec2(asp,1.);
    float l=length(d);
    color+=vec3(1.,.74,.33)*(.24*exp(-l*9.)+(1.-smoothstep(.052,.054,l))*.86);
  } else {
    vec2 u=vec2(.5,.345)+(p-vec2(.5))*vec2(min(.94,asp*.45),min(.89,1.85/asp));
    u+=offset;
    u.y+=sin(2.*u.x+clock*.08)*.00036;
    vec3 a=texture2D(sound,vec2(u.x,max(.027,u.y))).rgb;
    vec3 b=texture2D(peak,vec2(u.x-.05,u.y)).rgb;
    color=mix(a,b,smoothstep(1.,1.7,abs(view.z)));
    float r=length((p-sun.xy)*vec2(asp,1.));
    color*=vec3(1.09,1.057,1.044);
    color+=vec3(1.,.68,.32)*(.088*exp(-r*5.)+.135*exp(-r*23.)+1.94*exp(-r*r*5300.));
    color+=vec3(.014,.031,.048)*(.45+max(0.,.6-p.y));
    float veil = 1.-smoothstep(.185,.504,u.y);
    color=mix(color,vec3(.51,.63,.675),.53*veil*(1.-smoothstep(.045,.56,color.r)));
    color=mix(color,vec3(.71,.73,.64),.21*(1.-smoothstep(.33,.59,p.y)));
  }
  if(night>.0001&&age>.5){
    vec2 s=vec2((p.x-.5)*asp+view.z*.21,p.y);
    float haze=smoothstep(.063,.32,color.r+.26*color.g);
    vec3 ink=mix(vec3(.014,.068,.085),vec3(.003,.009,.047),smoothstep(.43,.97,p.y));
    ink+=vec3(.055,.079,.139)*color;
    float field=haze*smoothstep(.475,.72,p.y);
    for(int n=0;n<2;n++){
      vec2 cell=s*(float(n)*93.+81.);
      float a=spark(floor(cell));
      vec2 point=fract(cell)-vec2(fract(207.*a),fract(514.*a));
      float glint=exp(-dot(point,point)*376.)*step(.94,a)*(.67+.37*sin(clock*1.71+241.*a));
      ink+=vec3(.71,.89,1.)*glint*field;
    }
    ink+=field*(curtain(s,.09)*.61+curtain(s,-.22)*.5+curtain(s,.48)*.22);
    ink+=vec3(.47,.158,.063)*haze*exp(-7.3*length((p-sun.xy)*vec2(asp,1.)));
    color=mix(color,ink,night);
  }
  gl_FragColor=vec4(color,1.);
}
