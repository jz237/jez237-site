// Raymarched volumes: rolling fire that turns to soot, and the cold bursts the Choir's machines die in.
import * as THREE from '../../vendor/three.module.min.js';
import { VOLUME } from './glsl.js'; import { LAMP_GLSL, LAMP_UNIFORMS } from './particles.js'; import { Pool } from './fx-pool.js';
export function fireballPool(gfx, noise) {
  const mat = gfx.fxMaterial({
    name: 'fx-fireball', side: THREE.BackSide, depthTest: false, attributes: 'in vec4 a0,a1,a2;', uniforms: { tN: noise, uSteps: 24, uFrame: gfx.U.uFrame, uLampPos: gfx.U.uLampPos, uLampDir: gfx.U.uLampDir, uLampCol: gfx.U.uLampCol },
    uniformsGLSL: `uniform highp sampler3D tN; uniform float uSteps,uFrame; ${LAMP_UNIFORMS}`, vertexHead: VOLUME + LAMP_GLSL,
    varyings: 'vec4 vB;vec4 vC2;vec4 vT;vec3 vG;vec3 vSd;',
    // a0 centre, radius | a1 colour, heat | a2 birth, fire time, seed, soot
    vertex: /* glsl */`float age=uTime-a2.x,k=age/a2.y,S=a0.w;float R=S*(mix(.22,.34,a1.w)+.70*(1.-exp(-k*mix(7.5,4.6,a1.w))))*(1.+.10*k*a1.w);vec3 ce=a0.xyz+vec3(0.,S*.16*k*k*a1.w,0.);vB=vec4(ce,R);vC2=a1;vT=vec4(k,age,a2.z,a2.w);vSd=fract(vec3(a2.z*7.31,a2.z*3.77,a2.z*5.13));vG=(giAt(ce+vec3(0.,S,0.))+giAt(ce+(uEye-ce)*.5)+giAt(ce))*.33+lampAt(ce)*.05;vG*=.75/(1.+dot(vG,vec3(.4)));pos=ce+position*R*2.9;`,
    clip: 'if(a0.w<=0.||vT.x<0.||vT.x>3.4)gl_Position=vec4(2.,2.,2.,1.);',
    head: /* glsl */`
#define lk(q) textureLod(tN,q,0.) /* it has no smaller copies, and so nobody works out fire and ice both: see flat() in glsl.js */
vec3 ramp(float t,vec3 c){t=max(t,0.);return pow(c,vec3(max(2.7-1.7*t,.82)))*t*t*t;}
// billowing density in the ball's own space; h returns the local fuel (how much is still burning)
float fire(vec3 q,out float h){float k=vT.x,r=length(q);vec3 f=q*(1.-.10*min(k,2.));vec3 a=lk(f*.20+vSd+vec3(0.,-k*.045,0.)).rgb;vec4 b=lk(f*.47+vSd.yzx+(a.rbr-.5)*.30+vec3(0.,-k*.13,k*.05));float n3=lk(f*1.35-vSd.zxy+(b.rba-.5)*.22+vec3(0.,-k*.24,0.)).g;
 float lob=a.g*.44+b.g*.38+n3*.18;float late=smoothstep(.7,3.3,k);float d=1.04-r+(lob-.52)*mix(1.9,2.6,late)-late*.95;h=(lob-.47)*2.9+(.75-r)*.75;return sat(d*mix(6.,2.6,sat(k*.6)));}
// a flower of splinters: long needles over the cells of a sphere, thinning as they fly apart
float ice(vec3 q,out float h){float k=vT.x,r=length(q);vec3 n=q/(r+1e-4);vec3 w=vSd*3.+n*.29;float a=lk(w).g,b=lk(w*2.3+.37).g;float th=mix(.34,.60,sat(k*1.15));float sp=smoothstep(th,.74,a*.72+b*.36);float len=.16+.12*exp(-k*6.)+1.25*sp;float in_=k*.62;
 float f=smoothstep(0.,.10,len-r)*smoothstep(in_-.05,in_+.30,r)*(.25+.75*smoothstep(0.,.30,sp));float cr=pow(1.-abs(lk(q*.42+vSd).r*2.-1.),12.);h=f*(.32+2.6*cr)*(1.2-.6*r)+exp(-r*r*(7.+22.*k))*2.6*exp(-k*4.5);return f*.7;}`,
    fragment: /* glsl */`
float k=vT.x,B=vB.w*1.55;vec3 rd=-V,oc=uEye-vB.xyz;float b=dot(oc,rd),h=b*b-dot(oc,oc)+B*B;if(h<=0.)discard;h=sqrt(h);float t0=max(-b-h,.15),t1=min(-b+h,sceneDist(suv));if(t1<=t0)discard;
float heat=vC2.w,m=max(vC2.r,max(vC2.g,vC2.b))+1e-4;vec3 hue=clamp(vC2.rgb/m,.012,1.);float N=clamp(ceil(uSteps*(t1-t0)/(1.7*B)),6.,uSteps),dt=(t1-t0)/N,j=fract(ign(gl_FragCoord.xy)+uFrame*.61803),T=1.;vec3 S=vec3(0.);float iR=1./vB.w;
float hot=1.22*exp(-k*.95),pw=(7.5+26.*exp(-k*9.))*m;vec3 soot=vec3(.165,.148,.135)*(.6+.4*vT.w);
if(heat>.35){for(float i=0.;i<N;i++){float t=t0+(i+j)*dt;vec3 q=(uEye+rd*t-vB.xyz)*iR;if(dot(q,q)>2.4)continue;float fu;float d=fire(q,fu)*smoothstep(.4,5.,t);if(d<.004)continue;float r=length(q);
 float tm=hot*(.50+.80*fu)+.30*exp(-k*6.);float burn=smoothstep(.20,.60,tm);float ab=d*dt*iR*mix(5.5,8.5,burn)*mix(1.,vT.w,smoothstep(1.,2.,k));float a=1.-exp(-ab);
 // soot is lit from inside by what still burns, and from outside by the cave
 float occ=sat((1.-r*.72+(lk(q*.24+vSd.yzx+.13).g-.5)*2.)*2.2-.5);vec3 inner=ramp(sat(hot*1.05),hue)*pw*.16*exp(-r*1.6)*(1.2-occ);vec3 e=ramp(tm*1.05,hue)*pw*burn+soot*(vG*(1.1+.9*q.y)*(.5+.5*(1.-occ)+.35)+inner);
 S+=T*a*e;T*=1.-a;if(T<.02)break;}
 float gone=smoothstep(3.3,2.1,k)*mix(.35,1.,sat(vT.w+smoothstep(1.4,.6,k)));S*=gone;T=mix(1.,T,gone);}
if(heat<.65){float w=smoothstep(.65,.35,heat);vec3 A=vec3(0.);float al=0.;for(float i=0.;i<N;i++){float t=t0+(i+j)*dt;vec3 q=(uEye+rd*t-vB.xyz)*iR;if(dot(q,q)>2.2)continue;float g;float d=ice(q,g);A+=mix(pow(hue,vec3(2.3)),vec3(1.),sat(g*.40-.34-length(q)*.3))*g*dt*iR*smoothstep(.3,4.,t);al+=d*dt*iR;}

 A*=(5.+15.*exp(-k*9.))*m*exp(-k*1.5)*smoothstep(1.7,.9,k);S=mix(S,A,w);T=mix(T,1.-sat(al*.9)*exp(-k*2.5),w);}
c=vec4(S,1.-T);`
  });
  const p = new Pool(gfx, new THREE.BoxGeometry(1.1, 1.1, 1.1).deleteAttribute('uv').deleteAttribute('normal'), mat, 24, 3, 4); return p;
}
