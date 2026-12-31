// The caught cloud as a thing with weight: heaped up like whipped cream, flat beneath, and drawn out into a teat where the thread is tied, that swings ahead when it is pulled. The land's own haze draws a soft ball in the same place (render/outdoors.js); this lies over it and gives it lumps, a gold side, a violet side and a burning rim.
// A handful of balls, melted together, walked through by the look: long steps outside, short ones in the skin. One draw, and none on low.
import * as THREE from '../../../vendor/three.module.min.js';
const f = x => { const s = String(+x.toFixed(3)); return /[.e]/.test(s) ? s : s + '.'; };
// in shares of (rx, th, rz): where, and how large in metres
const LUMPS = [[0, .05, 0, 14], [-.42, -.10, .16, 11.5], [.44, -.08, -.10, 12], [.06, -.12, -.52, 10.5], [-.06, -.12, .54, 11], [-.72, -.42, -.22, 7.5], [.74, -.40, .24, 8], [.16, .62, .10, 11.5], [-.26, .50, -.22, 9.5], [.42, .42, .34, 8.5], [-.44, -.36, -.52, 7.5], [.46, -.36, -.56, 7]];
const HEAD = /* glsl */`
const vec4 LU[${LUMPS.length}]=vec4[${LUMPS.length}](${LUMPS.map(l => `vec4(${l.map(f).join(',')})`).join(',')});
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float heap(vec3 p){float d=99.;vec3 S=uSize.xyz*vec3(.93,1.,.93);for(int i=0;i<${LUMPS.length};i++){vec4 l=LU[i];d=sm(d,length((p-l.xyz*S)*vec3(1.,1.12,1.))-l.w*1.2,5.);}
 d=max(d,-(p.y+uSize.y*.98)*.9-1.2*sin(p.x*.17+1.)*cos(p.z*.15)); // flat beneath
 vec3 q=p-uTeat.xyz*clamp((-p.y-3.)/max(-uTeat.y-3.,1.),0.,1.);q.y=p.y;float h=clamp((-p.y-2.)/max(-uTeat.y-2.,1.),0.,1.);float c=max(length(q.xz)-mix(7.5,.35,sqrt(h)),max(uTeat.y-p.y,p.y+2.));return sm(d,c,5.);}
float skin(vec3 p,float d){vec3 q=p*.105+vec3(uTime*.012,0.,0.);float n=(1.-abs(vnoise(q)*2.-1.))*.52+(1.-abs(vnoise(q*2.6+4.1)*2.-1.))*.32;if(uSize.w>.5)n+=vnoise(q*6.3+9.)*.13;return d-(n-.40)*11.*(.38+.62*smoothstep(-15.,-9.,p.y));}`;
const FRAG = /* glsl */`
vec3 rd=-V,o=uEye-uMid,R=uSize.xyz*vec3(1.6,2.3,1.6);vec3 iv=1./(rd+step(abs(rd),vec3(1e-5))*1e-5),b0=(-R-o)*iv,b1=(R-o)*iv,lo=min(b0,b1),hi=max(b0,b1);float ta=max(max(lo.x,lo.y),max(lo.z,.5)),tb=min(min(hi.x,hi.y),min(hi.z,sceneDist(suv)));if(tb<=ta)discard;
float t=ta+ign(gl_FragCoord.xy+fract(uTime*7.13)*vec2(61.,37.))*1.2,T=1.;vec3 S=vec3(0.);float sd=max(dot(rd,uSunD),0.);
vec3 shade=uShade*.26+uBelt*.32+uRim*.62+uBack*.16,sun=uSunC*uAirK.w;
shade=mix(shade,vec3(dot(shade,vec3(.25,.60,.15)))*vec3(.94,.98,1.08)*3.2,.85*sat(1.-uAirK.w)); // by night it is a pale thing in a blue sky, and not the bluest thing in it
for(int i=0;i<40;i++){if(t>tb||T<.03)break;vec3 p=o+rd*t;float d=heap(p);if(d>6.5){t+=max(d-5.,1.6);continue;}
 float h0=d;d=skin(p,d);if(d>1.4){t+=max(d*.7,.9);continue;}
 float de=smoothstep(1.4,-3.2,d)*.55*smoothstep(2.,10.,t),st=1.5+t*.004,a=1.-exp(-de*st);
 float e1=heap(p+uSunD*5.5),e2=heap(p+uSunD*14.),in1=max(-e1+.8,0.)*.42+max(-e2,0.)*.22+max(-d,0.)*.10,lt=exp(-in1*.62);
 float form=(.24+.98*sat(.10+.90*(e1-h0)/5.5))*(.56+.56*smoothstep(-2.6,3.2,h0-d)); // how squarely a lump looks at the sun, and whether it is a hollow or a crest: without it he who has the sun behind him sees a white cloth
 float up=sat(p.y/uSize.y*.42+.55);vec3 c0=shade*(.20+.70*up*up)+sun*(.165*lt*form+.008)+sun*lt*T*(.16*pow(sd,4.)+1.15*pow(sd,36.));
 S+=T*a*c0;T*=1.-a;t+=st;}
float k0=1.-.45*smoothstep(3.,-5.,heap(o));S*=k0;float al=(1.-T)*k0;if(al<.004)discard; /* whoever is inside it still sees the land, through haze */ vec3 air=uRim*.9+uBelt*.12;float fg=1.-exp(-ta*.0011);c=vec4(mix(S,air*al,fg)*uTeat.w,al*uTeat.w);`;
let kit = null;
export function cloudBody(G) {
  const gfx = G.gfx, U = G.open.passes?.U; if (!U || gfx.quality === 'low') return { set() { }, hide() { }, dispose() { } };
  if (!kit) { const v4 = () => ({ value: new THREE.Vector4() }), u = { uSize: v4(), uTeat: v4(), uMid: { value: new THREE.Vector3() } }; for (const k of ['uSunD', 'uSunC', 'uShade', 'uBelt', 'uRim', 'uBack', 'uAirK']) u[k] = U[k];
    kit = { u, mesh: new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), gfx.fxMaterial({ name: 'cloud-body', side: THREE.BackSide, depthTest: false, uniforms: u, uniformsGLSL: 'uniform vec4 uSize,uTeat,uAirK; uniform vec3 uMid,uSunD,uSunC,uShade,uBelt,uRim,uBack;', head: HEAD, fragment: FRAG })) }; kit.mesh.name = 'the caught cloud'; kit.mesh.renderOrder = -3; }
  const { mesh, u } = kit; gfx.fScene.add(mesh); mesh.visible = false; let of = null;
  return {
    // o: { x, y, z, rx, rz, th }; tip: where the thread is tied, from its middle; k: how much of it is there
    set(o, tip, k) { of = o; o.body = k; mesh.visible = k > .01; u.uMid.value.set(o.x, o.y, o.z); u.uSize.value.set(o.rx, o.th, o.rz, gfx.quality === 'medium' ? 0 : 1); u.uTeat.value.set(tip.x, tip.y, tip.z, k); mesh.position.copy(u.uMid.value); mesh.scale.set(o.rx * 1.6, o.th * 2.3, o.rz * 1.6); },
    hide() { mesh.visible = false; if (of) of.body = 0; }, dispose() { mesh.removeFromParent(); if (of) of.body = 0; }
  };
}
