import {reel} from './director.js?v=70'
import {T,tau,sin,cos,pi,rng,shader,instances,smooth,group,obj} from './atelier.js?v=70'
// A loose binary band of independent engines beyond the nested mechanism.
// The transmission is in the foreground: these are unconnected, differently
// inclined orreries, each running on its own clock.
export function shoal(scene,u,epoch){
 const R=rng(901),cloud=group(scene),fixtures=[]
 let annulus=new T.RingGeometry(.852,1.,66)
 const close={value:1}
 const clock=`
 uniform float clearSky;
 varying vec2 uvR;varying float lamp;varying float seed;uniform float epoch;
 void main(){
  seed=instanceMatrix[3].z;
  vec3 p=position;p.xy*=rot(epoch*(.094+.081*cos(seed))+.5*seed);
  uvR=position.xy;
  vec4 q=instanceMatrix*vec4(p,1.);
  vec3 world=(modelMatrix*q).xyz;
  lamp=clearSky*.52*exp(-length(cameraPosition-world)*.011);
  lamp*=ramp(33.+fract(seed)*3.,39.+fract(seed)*3.,epoch);
  lamp*=ramp(47.+4.*sin(seed),41.+2.*sin(seed),epoch);
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 }`
 for(let i=0;i<390;i++){
  let a=R()*tau,depth=R()**1.76,d=13+R()*32
  let x=d*cos(a),y=d*sin(a)*.68+3.8*cos(a*3.17)
  let z=10.-depth*71.
  fixtures.push([x, y, z, .58+3.4*R()**2, .91*sin(a*3)+.59*R(),1.78*R()-.79,a])
 }
 const hard=shader({...u,epoch,clearSky:close},clock,`
 varying vec2 uvR;varying float lamp,seed;uniform float epoch;
 void main(){
  float r=length(uvR),a=atan(uvR.y,uvR.x);
  float flare=pow(sat(.5+.5*sin(a*2.+seed*1.1+epoch*.6)),6.);
  vec3 metal=mix(vec3(.094,.18,.22),vec3(.87,.41,.13),.57+.43*sin(seed*1.2));
  float thin=.22+.78*pow(.5+.5*cos(r*147.),2.);
  float arm=smoothstep(.78,.87,r);
  float on=pow(.5+.5*cos(64.*a),4.);
  gl_FragColor=vec4(metal*(.24+.77*on+1.7*flare)*thin*arm*lamp,1.);
 `,{side:T.DoubleSide,transparent:true,blending:T.AdditiveBlending,depthWrite:false})
 const glass=shader({...u,epoch,clearSky:close},clock,`
 varying vec2 uvR;varying float lamp,seed;uniform float epoch;
 void main(){
  float r=length(uvR),a=atan(uvR.y,uvR.x+.000001);
  vec2 p=uvR*rot(.24*epoch);
  float j=floor(atan(p.y,p.x+.000001)*.95493+.5);
  p*=rot(-j*PI/3.);
  float d=length(p-vec2(.59,0.));
  float radial=exp(-abs(d-.21)*76.)+exp(-abs(d-.17)*100.)+exp(-abs(r-.31)*98.);
  float sun=.019/(.0077+r*r)+.013/(.008+d*d);
  vec3 tint=mix(vec3(.08,.47,.77),vec3(.92,.386,.094),sat(.72+.64*sin(seed)));
  vec3 c=tint*(sun+radial*(.5+.45*cos(a*28.+epoch))+.29*exp(-103.*abs(r-.72)));
  gl_FragColor=vec4(c*lamp,1.);
 `,{side:T.DoubleSide,transparent:true,blending:T.AdditiveBlending,depthWrite:false})
 for(let j=0;j<3;j++){
  let frame=instances(cloud,j===2?new T.CircleGeometry(.86,48):annulus,j===2?glass:hard,fixtures.length,(o,i)=>{
   let [x,y,z,k,a,b,d]=fixtures[i]
   o.position.set(x,y,z);o.rotation.set(a+(j===1?.96:0),b,d);o.scale.setScalar(k*(j===1?1.21:1))
  })
  frame.frustumCulled=false;frame.renderOrder=1
 }
 return t=>{
  close.value=reel.secret?1-smooth(t,35.4,38.1):1
  cloud.visible=t>33&&t<51&&close.value>.0001
  cloud.rotation.set(-.08+.16*sin(.18*t),.33*cos(.19*t),.21+.076*(t-36))
  cloud.position.set(1.1*sin(t*.31),-2+.49*(t-37),-2.66*(t-36))
 }
}
