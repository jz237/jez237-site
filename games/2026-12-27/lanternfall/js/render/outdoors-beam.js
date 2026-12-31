// The bar of gold air: the light that falls through the heart of the bridge, seen as a thing, from the bridge to where it ends. One box, drawn from behind and added; how much light a look goes through is summed along it by the heart's own curve, so it is sharp at its edge and soft in its depth.
import * as THREE from '../../vendor/three.module.min.js';
import { AIR } from './outdoors-sky.js';
export function createBeam(gfx, U) {
  const own = { uBeam: { value: new THREE.Vector4(0, 0, 0, 160) }, tHigh: U.tHigh, uLow: U.uLow, uDusk: U.uDusk, uDuskR: U.uDuskR }; for (const k of ['uSunD', 'uSunC', 'uTop', 'uBelt', 'uRim', 'uRimS', 'uBack', 'uShade', 'uAirK']) own[k] = U[k];
  const m = gfx.fxMaterial({ name: 'bar of light', side: THREE.FrontSide /* the box is laid along the light and so turned inside out: these are its far sides */, depthTest: false, uniforms: own, uniformsGLSL: 'uniform vec4 uBeam,uDusk; uniform float uLow,uDuskR; uniform sampler2D tHigh;' + AIR,
    world: 'w=vec4(vec3(0.,40.,66.)+vec3(position.x*13.4,position.y*13.,0.)-uSunD*(position.z*uBeam.w-6.),1.);',
    fragment: /* glsl */`
 vec3 rd=-V,S=uSunD;float iz=1./S.z,end=min(sceneDist(suv),2000.);
 // the look, laid flat on the plane of the bridge along the light: a straight line there too
 float s0=(66.-uEye.z)*iz,s1=-rd.z*iz;vec2 q0=vec2(uEye.x+S.x*s0,uEye.y+S.y*s0-40.)/vec2(10.6,10.2),q1=vec2(rd.x+S.x*s1,rd.y+S.y*s1)/vec2(10.6,10.2);
 vec3 o=vec3(q0,(s0-uBeam.w*.5)/(uBeam.w*.5+5.)),d=vec3(q1,s1/(uBeam.w*.5+5.));d+=step(abs(d),vec3(1e-6))*1e-6;vec3 b0=(vec3(-1.24,-1.12,-1.)-o)/d,b1=(vec3(1.24,1.24,1.)-o)/d,lo=min(b0,b1),hi=max(b0,b1);float ta=max(max(lo.x,lo.y),max(lo.z,0.)),tb=min(min(hi.x,hi.y),min(hi.z,end));
 // asked before the ways part: a card reckons how fine to look from the pixels next to it, and they must have asked too
 float mid=(ta+tb)*.5;vec2 u2=vec2(q0.x+q1.x*mid,q0.y+q1.y*mid)*.16;float dust=texture(tHigh,vec2(u2.x+u2.y*.4,(s0+s1*mid)*.0042-uTime*.0021)).b*.65+texture(tHigh,vec2(u2.y*1.9-u2.x,(s0+s1*mid)*.011-uTime*.004)).a*.35;
 if(tb>ta){float n=uLow>.5?7.:14.,dt=(tb-ta)/n,j=ign(gl_FragCoord.xy+fract(uTime*7.13)*vec2(61.,37.)),sum=0.,sp=0.;for(float i=0.;i<14.;i++){if(i>=n)break;float t=ta+(i+j)*dt;vec2 p=q0+q1*t;float k=p.x*p.x+p.y*p.y-1.,e=k*k*k-p.x*p.x*p.y*p.y*p.y,s=s0+s1*t;if(e>.10)continue;vec3 w=uEye+rd*t;
   float h=dot(w.xz,uDusk.xy);h=h>uDuskR?99.:w.y-(uDusk.z+h*uDusk.w);sum+=smoothstep(.10,-.34,e)*(.22+.78*smoothstep(3.,60.,t))/* close by it is only air */*smoothstep(-3.,8.,s)*smoothstep(uBeam.w+4.,uBeam.w-8.,s)*smoothstep(-1.,2.,h);}
  float sd=max(dot(rd,S),0.),back=max(-dot(rd,S),0.),g=.74*(1.-exp(-sum*dt*.044));
  // motes that drift through it and flash
  if(uLow<.5&&mid<220.){for(float i=0.;i<3.;i++){float t=ta+(tb-ta)*(i+.5)/3.;if(t>150.)break;vec3 p=(uEye+rd*t+vec3(uTime*.5,uTime*-.16,uTime*.3)*(1.+i*.3))*(i<1.?1.3:.8)+i*7.3,c=floor(p),r=h33(c);float l=length(fract(p)-.5-(r-.5)*.6),px=t*.0016*1.3;sp+=step(.82,r.z)*smoothstep(.030+px,.0,l)*(.3+.7*pow(.5+.5*sin(uTime*(1.+2.*r.x)+r.y*40.),6.))*smoothstep(150.,20.,t);}}
  c.rgb=uSunC*vec3(1.,.86,.60)*(g*(.55+.75*dust)*(.40+.16*pow(back,6.)+.70*pow(sd,5.))+sp*g*1.1)*uBeam.x;}`
  });
  const g = new THREE.BoxGeometry(2, 2, 1); g.translate(0, 0, .5); const mesh = new THREE.Mesh(g, m); mesh.name = 'bar of light'; mesh.frustumCulled = false; mesh.renderOrder = -5; mesh.matrixAutoUpdate = false;
  return { mesh, beam: own.uBeam.value, dispose() { mesh.removeFromParent(); g.dispose(); m.dispose(); } };
}
