import {T,V,group,obj,shader,sin,cos,tau,smooth} from './atelier.js?v=70'
import {memory} from './witnesses.js?v=70'
// Shape in the negative space behind the last order. A narrow reflection is
// attached to the convex outside, while the aperture moves independently.
export function presence(scene,u){
 const age={value:0},hue={value:new T.Color()}
 const m=shader({...u,age,hue},`
 varying vec2 p;
 void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`
 varying vec2 p;uniform float age;uniform vec3 hue;
 void main(){
 vec2 w=p/23.;
 float v=ramp(35.,46.,age),blink=ramp(40.,48.,age);
 vec2 q=w-vec2(.48-.58*blink+.126*ramp(48.31,48.76,age),.74-.16*blink);
 float r=length(q),a=atan(q.y,q.x+.0000001);
 vec2 axis=q/max(.0001,r);
 float cloud=fb(vec3(w*2.35,age*.012));
 vec3 neb=mix(vec3(.19,.061,.019),vec3(.043,.108,.21),cloud)*pow(cloud,2.6);
 float lid=.056+.636*blink-.321*w.x*w.x;
 float shutter=abs(w.y-.63+.064*q.x)-lid;
 float behind=ramp(.048,-.058,shutter);
 float radius=.834+.027*sin(age*.43);
 float pupil=.29+.079*ramp(46.,48.,age)-.12*ramp(48.12,48.85,age);
 float fiber=fb(vec3(axis*54.+r*vec2(.9,.4),r*12.-.09*age));
 float web=fb(vec3(axis*23.,r*6.+age*.039));
 float ring=r-.018*fiber;
 float ridge=.5+.5*cos(62.*r-fiber*7.);
 float lace=.5+.5*sin(a*193.+9.*fiber+3.*sin(14.*r));
 float edge=exp(-abs(ring-pupil)*42.);
 float aperture=ramp(pupil-.017,pupil+.014,ring)*ramp(.93,.64,r);
 float iron=pow(sat(.5+.5*cos(a*51.+r*4.+sin(9.*r)+age*.75)),17.);
 float rim=exp(-abs(r-radius)*72.)+.48*exp(-abs(r-.72)*104.)+.49*exp(-abs(r-.86)*75.);
 float blade=fract(a*2.864789+r*.54-age*.024);
 float bevel=exp(-76.*abs(blade-.5));
 float gold=pow(sat(cos(a-.43*age+5.4)),6.);
 vec3 shell=mix(vec3(.096,.34,.41),hue,.31);
 vec3 iridescence=mix(hue,shell,ramp(pupil,.72,r+.24*web));
 vec3 tissue=iridescence*(.047+web*web*.67)*(.21+.68*lace+.39*ridge+.27*iron)*(1.+.33*sin(a*7.+age*.7));
 vec3 filigree=vec3(.97,.47,.16)*(.26*rim+.072*iron+.136*bevel)*(.24+gold);
 vec3 disc=aperture*(tissue+filigree)+edge*hue*(.032+.21*fiber)+filigree*.25*ramp(.66,.78,r);
 vec3 c=mix(neb*.26,disc,ramp(.99,.88,r));
 float glint=length((w-vec2(-.274+.054*sin(.61*age),.84))*vec2(1.,1.7));
 c+=vec3(.91,.81,.62)*exp(-18.*glint)*ramp(44.,48.,age);
 c+=vec3(.13,.28,.29)*exp(-abs(length(q+vec2(.067,.142))-.788)*104.)*ramp(.16,.61,q.y);
 c=c*behind+neb*(1.-behind)*.41;
 // A last foreground occultation, cast by something far outside the frame.
 float shade=ramp(-.4,.38,w.x+1.96-4.2*ramp(49.65,52.8,age)-.26*cos(w.y*3.2));
 c*=.13+.87*shade;
 c+=vec3(.41,.27,.144)*exp(-56.*abs(shutter))*(.12+gold)*.11;
 float open=ramp(35.,43.,age);
 gl_FragColor=vec4(c,open);
 `,{transparent:true,depthWrite:false})
 let o=obj(scene,new T.PlaneGeometry(158,108),m,0,1.8,-36)
 o.renderOrder=-7
 return e=>{
  age.value=e;o.visible=e>35&&e<52.18;hue.value.copy(memory.tone)
  o.rotation.z=.17-.17*smooth(e,39,48)
 }
}
