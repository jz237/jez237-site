import * as T from 'three';
import {visible} from './stockroom.js';
import {smooth} from './grain.js';

// A print damaged in five places. Each piece of lifted emulsion follows
// an actual window rebate, not the screen. The brass lips and anyone
// outside the shop remain in front of it. The reverse side is clean.
const vert=`
uniform sampler2D lift;
uniform vec2 tile;
varying vec3 face;
uniform float recovered;
varying vec2 tape;
varying vec3 toEye;
void main(){
 tape=(uv+tile)/vec2(2.,3.);
 vec3 flaw=texture2D(lift,tape).rgb;
 vec3 p=position;
 // A few millimeters of relief at the lifted edges. No movement
 // apart from the wave of developer as it wets the bare fibres.
 float wet=1.-smoothstep(.0,.19,abs(flaw.b-recovered));
 p.z+=.003*flaw.r+.008*flaw.r*flaw.g+.026*wet*flaw.r;
 vec4 mv=modelViewMatrix*vec4(p,1.);
 face=normalMatrix[2];
 toEye=-mv.xyz;
 gl_Position=projectionMatrix*mv;
}
`;
const frag=`
uniform sampler2D lift;
uniform float recovered,visibility;
uniform vec3 body,amber;
varying vec3 face;
varying vec2 tape;
varying vec3 toEye;
void main(){
 vec3 mark=texture2D(lift,tape).rgb;
 float advance=mark.b-recovered;
 float paper=smoothstep(-.063,.059,advance);
 float solar=1.-smoothstep(.022,.097,abs(advance-.007));
 float gel=mark.r*paper;
 float edge=1.-abs(dot(normalize(toEye),normalize(face)));
 float grain=mark.g;
 float shade=clamp(.093+1.14*grain,.066,1.23);
 vec3 silver=mix(vec3(.123,.092,.063),body,smoothstep(.17,.681,grain));
 vec3 color=silver*shade;
 color+=vec3(.091,.076,.056)*edge*edge;
 color=mix(color,color*.45+amber,solar*.88);
 float opacity=visibility*min(1.,gel*(.862+.123*smoothstep(.5,.982,grain))+.65*solar*mark.r);
 if(opacity<.006)discard;
 gl_FragColor=vec4(color,opacity);
 #include <colorspace_fragment>
}
`;

const titles=['The scraped negative','A split down the silk','The ring mark','A lifted corner','Track scars'];
const light=[0xffeac4,0xadddff,0xffd170,0xffba78,0xffe2a1];
export function flaking(scene,lift){
 const scars=[];
 lift.colorSpace=T.NoColorSpace;
 function lay(base,i,x,y,z,w,h){
  // The jeweler has two displays: the shop portrait on the right
  // (2), the working bench on the approach and on the left (9).
  if(i===2)return;
  if(i===9)i=2;
  if(!(i>=0&&i<5))return;
  const geometry=new T.PlaneGeometry(w-.062,h-.067,34,23);
  const uniforms={
   lift:{value:lift},tile:{value:new T.Vector2(i%2,2-(i>>1))},
   recovered:{value:-.13},visibility:{value:1},
   body:{value:new T.Color(0xeadbbe)},amber:{value:new T.Color(light[i])}
  };
  const mat=new T.ShaderMaterial({uniforms,vertexShader:vert,fragmentShader:frag,
   transparent:true,depthWrite:false});
  const sheet=new T.Mesh(geometry,mat);
  sheet.name=titles[i];sheet.renderOrder=4;
  sheet.position.set(x,y,z+.0055).applyMatrix4(base);
  sheet.quaternion.setFromRotationMatrix(base);
  scene.add(sheet);scars[i]={sheet,uniforms};
 }
 function mend(camera,heals){
  let near=Infinity;
  for(let i=0;i<5;i++){
   const {sheet,uniforms:u}=scars[i];
   const range=camera.position.distanceTo(sheet.position);
   const progress=(heals[i]-.204)/.335;
   sheet.visible=progress<1&&range<44;
   if(!sheet.visible)continue;
   u.visibility.value=.984*Math.min(1,(44-range)/11)*(1-smooth(.872,1,progress));
   u.recovered.value=Math.max(-.13,progress);
   near=Math.min(near,range)
  }
  visible(lift,near)
 }
 return {lay,mend}
}
