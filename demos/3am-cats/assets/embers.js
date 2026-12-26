import * as T from './three.module.min.js';
import {glowLevel} from './optics.js';
import {charcoal,ribbons,convection} from './cinders.js';
import {mesh,PI} from './shapes.js';

// Two separated banks of flame, held below the firebrick lintel.
const vs=`
  varying vec2 vUv;
  void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
`;
const fs=`
  varying vec2 vUv;
  uniform float clock,bank,embers;
  float hash(vec2 p){
    vec3 v=fract(p.xyx*vec3(.11369,.17991,.13787));
    v+=dot(v,v.yzx+19.19);
    return fract((v.x+v.y)*v.z);
  }
  float noise2(vec2 p){
    vec2 u=floor(p),w=fract(p);w=w*w*(3.-2.*w);
    return mix(mix(hash(u),hash(u+vec2(1.,0.)),w.x),mix(hash(u+vec2(0.,1.)),hash(u+1.),w.x),w.y);
  }
  void main(){
    vec2 p=vUv;
    float t=clock+bank*12.;
    vec2 axis=vec2(p.x*8.,p.y*3.8-t*1.77);
    float broad=noise2(axis);
    float fine=noise2(axis*2.11+vec2(broad*.33,-t*.83));
    float w=p.x+p.y*(broad-.5)*.22+.036*sin(t*2.-p.y*10.);
    float wick=.46+.34*sin(w*44.+bank)+.1*cos(w*57.);
    float ridges=broad*.785+fine*.35+.092*wick;
    float h=1.-p.y-.72*pow(abs(p.x*2.-1.),2.3);
    float power=clamp(h*ridges-.256-p.y*.169+wick*.096,0.,1.);
    float core=smoothstep(0.,.066,power);
    vec3 color=mix(vec3(.53,.05,.002),vec3(1.,.36,.03),smoothstep(.0,.18,power));
    color=mix(color,vec3(1.,.858,.385),smoothstep(.2,.69,power));
    float edge=smoothstep(.0,.147,p.y)*(1.-smoothstep(.749,1.,p.y));
    float foot=.54*exp(-5.*abs(p.y-.184))*sin(p.x*3.14159);
    color=core*color*mix(.78,.35,bank)+foot*vec3(.924,.196,.038);
    gl_FragColor=vec4(color*(.091+.186*embers),edge);
  }
`;
export function hearth(scene,clock){
  charcoal(scene,clock);ribbons(scene,clock);convection(scene,clock);
  for(let i=0;i<2;i++){
    const bank=mesh(scene,new T.PlaneGeometry(.798-i*.069,.609-i*.249),
      new T.ShaderMaterial({
        uniforms:{clock,bank:{value:i},embers:glowLevel},vertexShader:vs,fragmentShader:fs,depthWrite:false,
        transparent:true,blending:T.AdditiveBlending,side:T.DoubleSide,forceSinglePass:true
      }),3.16-i*.131,.566-i*.156,-2.55);
    bank.rotation.y=-PI*.5;bank.name='Flame';
  }
  const n=43,spots=new Float32Array(n*3),sparks=new Float32Array(n*3);
  const ash=new T.BufferGeometry();
  ash.setAttribute('position',new T.BufferAttribute(spots,3));
  ash.setAttribute('color',new T.BufferAttribute(sparks,3));
  ash.boundingSphere=new T.Sphere(new T.Vector3(3.09,.57,-2.55),.57);
  const sparkle=new T.Points(ash,new T.PointsMaterial({size:.0039,vertexColors:true,
    transparent:true,opacity:.76,depthWrite:false,blending:T.AdditiveBlending}));
  sparkle.name='Sparks';sparkle.renderOrder=.37;scene.add(sparkle);
  return t=>{
    for(let i=0;i<n;i++){
      const k=(i*.677+t*(.214+.062*(i%5)))%1;
      const bright=Math.max(0,1-k*1.41)*(.66+.44*Math.cos(13.2*t+i));
      sparks.set([bright*1.36,bright*(.88-.72*k),bright*.36],i*3);
      spots[3*i]=k>.66?3.47:3.071+.044*Math.cos(16*i+9*k);
      spots[3*i+1]=.337+k*(.412+i%5*.078);
      spots[3*i+2]=-2.55+.291*Math.cos(11*i)+.067*Math.sin(7*k+i);
    }
    ash.attributes.position.needsUpdate=true;ash.attributes.color.needsUpdate=true;
  };
}
