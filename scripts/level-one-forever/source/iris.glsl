// Ray intersection with a pigmented iris behind a curved, wet cornea.
uniform sampler2D fjord;
uniform sampler2D skinGrain;
uniform float irisTime;
uniform float skyNight;
uniform float aperture;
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
void main(){
  vec3 V=normalize(lookFrom-lensP);
  vec3 N=normalize(lensP/vec3(.4356,.275625,.166056));
  vec3 ray=refract(-V,N,.735);
  float depth=max(.0,lensP.z-.271)/max(.29,-ray.z);
  vec2 pupil=vec2(.025,.004)+vec2(.019*sin(irisTime*.67),.012*cos(irisTime*.54));
  vec2 p=(lensP.xy+ray.xy*depth-pupil)/vec2(.235,.226);
  float r=length(p),theta=atan(p.y,p.x);
  float rolled=r+.012*sin(11.*theta+r*7.)+.012*sin(7.*theta-r*4.);
  float strand=fiber(theta,rolled);
  float sub=noise(.293*p+vec2(.446,.76));
  float gold=fiber(theta*.8+.02*sin(37.*rolled),rolled);
  float flecks=smoothstep(.366,.569,sub)*smoothstep(.15,.79,gold);
  float edge=1.-smoothstep(.835,1.076,r+.013*sin(47.*theta)+.046*strand);
  float pup=length(p*vec2(.884,1.093))+.013*sin(11.*theta)+.018*cos(7.*theta)+.028*strand;
  float open=.46+.085*skyNight;
  float inner=smoothstep(open,open+.052,pup);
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
  vec3 dark=vec3(.0015,.004,.005);
  vec3 globe=mix(dark,vec3(.013,.028,.029),smoothstep(1.,1.72,r)*(.45+sub));
  vec3 color=mix(globe,iris*inner,edge);
  color*=1.-.72*skyNight;
  // A wet surface reflects the sky across the entire aperture. One continuous
  // image and a perspective-dependent solar glint also cross the iris boundary.
  vec3 dir=reflect(-V,N);
  vec2 st=vec2(.498+atan(dir.x,dir.z)*.217,.38+dir.y*.66);
  vec3 hill=texture2D(fjord,st).rgb;
  float sky=smoothstep(-.035,.33,dir.y);
  float fres=.026+.971*pow(1.-sat(dot(V,N)),5.);
  float film=noise(lensP.xy*.63+.23);
  vec3 clouds=hill*vec3(.87,1.03,1.22)+vec3(.063,.125,.186)*sky;
  clouds=mix(clouds,vec3(.063,.31,.462)*sky*hill.b,skyNight*.8);
  vec3 sunDir=normalize(vec3(.257,.483,1.));
  float glint=max(0.,dot(sunDir,dir));
  vec3 key=vec3(1.,.82,.61)*(pow(glint,157.)*.75+pow(glint,3281.)*4.35);
  float rim=exp(-abs(lensP.y+.17-.051*sin(lensP.x*6.))*141.);
  float fill=max(0.,dot(dir,normalize(vec3(-.55,.315,.94))));
  vec3 catchLight=vec3(.46,.77,1.)*(pow(fill,314.)*.41+pow(fill,1413.)*.4);
  float aboveHorizon=smoothstep(-.046,.17,lensP.y);
  color+=clouds*(.012+.48*fres+.121*sky)*(.77+.48*film)*(.38+.62*aboveHorizon);
  color+=mix(key,key*vec3(.23,.49,.74),skyNight)+catchLight;
  color+=vec3(.11,.21,.24)*rim*(.12+.26*sub);
  float bandReflection=exp(-abs(lensP.y-.19+.48*lensP.x*lensP.x+.003*sin(16.*lensP.x+8.*film))*346.);
  color+=vec3(.13,.24,.289)*bandReflection*smoothstep(.265,.77,film+sub)*(.72-.47*skyNight);
  color*=1.-.54*smoothstep(.05,.26,lensP.y);
  color*=.31+.69*aperture;
  gl_FragColor=vec4(color,1.);
}
