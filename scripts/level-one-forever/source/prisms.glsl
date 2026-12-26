uniform float t;
uniform sampler2D fjord,residue,abrasion;
varying vec3 pt,fromEye;

vec3 harbour(vec3 d){
  vec2 s=vec2(.5+atan(d.x,d.z)*.245,.338+.61*d.y);
  vec3 sky=texture2D(fjord,s).rgb;
  return mix(vec3(.008,.017,.019),sky,smoothstep(-.35,-.01,d.y));
}
float rim(float u,float width,float blur){
  return 1.-smoothstep(width,width+max(.0003,blur),abs(u));
}
// Resolve the burner through the entrance wedge and the cylindrical back
// face. Both rays are in the lamp frame, including when the tower rises.
void main(){
  vec3 eye=normalize(fromEye-pt);
  vec2 n=normalize(pt.xz);
  vec3 side=vec3(n.y,0.,-n.x),radial=vec3(n.x,0.,n.y);
  float angle=atan(pt.x,pt.z),h=abs(pt.y);
  float u=(h-.038)/.043;
  float belt=floor(max(0.,u));
  float f=u<0.?(h/.038*.5+.5):fract(u);
  float aa=min(.42,fwidth(u)*.65);
  float edge=u<0.?1.-f:min(f,1.-f);
  float lead=rim(edge,.014,.016+aa);
  float polish=rim(edge-.041,.009,.018+aa);
  float theta=atan(.0595+.043*belt,.473);
  float sinBeta=sin(theta);
  float slope=sinBeta/(sqrt(1.518*1.518-sinBeta*sinBeta)-1.);
  if(u<0.)slope=h*(3.7+133.*h);
  else slope+=(f-.55)*.175;
  float waviness=.0021*sin(angle*35.+belt)+.0014*cos(213.*angle+97.*pt.y);
  slope+=.07*polish-.39*lead+waviness;
  vec3 face=normalize(radial+vec3(0.,slope*sign(pt.y),0.)+waviness*side);
  vec3 refr=refract(-eye,face,.65876);
  vec3 ray=refract(refr,radial,1.518);
  float advance=max(.081,-dot(ray,radial));
  vec3 hit=pt+.045*refr;
  hit+=ray*dot(hit,radial)/advance;
  vec2 q=vec2(dot(hit,side),hit.y);
  float beam=pow(abs(cos(angle-t*.91)),8.);
  float pane=angle*.159155*14.+.5;
  float through=clamp(dot(eye,face),0.,1.);
  float fr=.042+.958*pow(1.-through,4.4);
  float grazing=1.-smoothstep(.0,.34,dot(radial,eye));
  vec3 mirror=reflect(-eye,face);
  vec3 refl=harbour(mirror)*vec3(.81,.97,1.09);
  // The metal frame and the windows across the water reflect twice.
  float bar=abs(fract(pane+.69*dot(side,mirror))-.5);
  float bounce=abs(fract(pane+1.183*dot(side,mirror)+.146)-.5);
  refl=mix(refl,vec3(.037,.028,.016),rim(bar,.073,.013)*.73);
  refl+=vec3(.92,.57,.214)*(rim(bar-.079,.004,.009)*.86+rim(bounce-.048,.004,.007)*.41);
  vec3 sky=vec3(.48,.78,.91)*rim(mirror.y-.076,.019,.074)*(.18+.82*harbour(mirror).b);
  refl+=sky*2.09+harbour(reflect(-eye,radial))*.16;
  // Rear metalwork, the glass chimney and the wicking channels can all
  // appear more than once as the eye crosses the steps on the lens.
  float flame=.91+.049*sin(t*4.3)+.027*cos(t*8.16);
  vec2 hot=q-vec2(.012*sin(t*3.71+q.y*16.),.03);
  float hotSpot=length(hot*vec2(10.6,5.4));
  float flux=flame*(.82+beam*.97);
  float seam=rim(abs(q.x)-.21,.014,.013);
  float entry=1.-smoothstep(.05,.239,abs(q.y));
  float line=abs(q.x)+.018*abs(q.y);
  vec3 gold=vec3(1.,.415,.068);
  vec3 inner=harbour(ray)*vec3(.28,.47,.55);
  inner+=vec3(.018,.045,.041);
  float support=abs(fract(atan(ray.x,ray.z)*1.91+angle*3.82)-.5);
  inner*=1.-.81*rim(support,.039,.022);
  inner+=vec3(.31,.138,.049)*rim(support-.059,.005,.014);
  float hood=1.-smoothstep(.14,.41,abs(q.y));
  float wick=(1.-smoothstep(.029,.049,line))*hood;
  float body=exp(-hotSpot*2.96)*2.08+wick*.63;
  inner+=gold*(.078+flux*.51)*exp(-5.91*length(q));
  inner*=1.-.94*seam;
  inner+=flux*mix(gold,vec3(1.,.776,.392),clamp(body*.72,0.,1.))*body;
  inner+=gold*flux*exp(-abs(line-.151)*62.)*(.17+.73*hood);
  inner+=vec3(1.,.871,.627)*exp(-abs(line-.154)*326.)*hood;
  inner+=vec3(1.,.469,.158)*flux*rim(abs(q.y)-.186,.001,.006)*exp(-line*3.81);
  float burner=rim(abs(hot.x)-.039,.001,.003)*rim(hot.y,.059,.021);
  inner+=vec3(2.91,1.61,.496)*burner;
  float spacing=abs(fract(hot.y*79.)-.5);
  inner+=vec3(1.59,1.19,.611)*wick*rim(spacing,.044,.133)*rim(hot.y,.062,.017);
  float brass=rim(abs(q.x)-.083,.006,.003)*entry;
  inner=mix(inner,vec3(.043,.019,.003)+gold*rim(abs(q.x)-.081,.0005,.003),brass*.74);
  float cylinder=rim(abs(q.x)-.109,.026,.018)*(.68+.32*cos(.27+73.*q.y))*entry;
  inner+=vec3(.159,.4,.42)*cylinder*(.47+.35*cos(f*5.9));
  float scatter=.64+.36*cos(f*4.+belt*1.03)+.22*rim(edge,.004,.23);
  inner+=gold*rim(abs(q.x)-.094,.002,.003)*entry*scatter;
  inner*=.72+.33*scatter;
  vec3 transmitted=inner*exp(-vec3(.68,.18,.11)*(.144+.67*lead+.91*grazing+.27*slope));
  vec3 glass=mix(transmitted,refl,clamp(fr+.18+lead*.72+grazing*.68,0.,1.));
  glass*=1.-.71*lead;
  float streak=exp(-1.57*abs(q.y)-9.16*abs(line-.084));
  glass+=vec3(.46,.79,.87)*rim(edge-.083,.007,.016+aa)*(.123+.14*refl);
  glass+=gold*streak*rim(f-.75,.02,.09+aa)*.47;
  float flash=exp(-abs(dot(mirror,side)+.231)*15.);
  vec3 split=vec3(rim(f-.101,.008,.019+aa),rim(f-.084,.007,.018+aa),rim(f-.068,.01,.016+aa));
  glass+=split*(.117+flash)*(1.-.73*grazing);
  glass+=vec3(.6,.86,1.)*polish*(.119+.24*refl+.47*flash);
  glass+=gold*beam*(.039+.41*wick);
  vec2 etch=vec2(angle*.437,pt.y*1.83)+vec2(.362,.516);
  float marks=texture2D(abrasion,etch*1.42).r;
  float specks=texture2D(residue,etch*2.3).r;
  float haze=clamp(.36*marks+.31*specks*(.21+.79*rim(edge,.017,.21)),0.,.16);
  glass=mix(glass,refl+.37+gold*.294,haze);
  gl_FragColor=vec4(glass,1.);
}
