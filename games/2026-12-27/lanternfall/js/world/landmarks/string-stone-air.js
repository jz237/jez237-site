// What is loose in the stone country, one draw: dust that trickles from the canyon's rim through sun and shade, and the breath of the crater. Lit where the sun is (LIT in string-grove-air.js), so a fall of dust shows the light it goes through.
import { THREE, hash, TAU } from './string-kit.js'; import { LIT, lights } from './string-grove-air.js';
// falls: [[x, y at the rim, z, y of the floor, [[x, z] at each of its S + 1 heights]], ...]   crater: { x, z, y of its floor }
export function dusts(K, falls, S, crater, low) {
  const { G, gfx } = K, U = G.open?.passes?.U; if (!U) return null; const p = [], c = [], n = [], ix = [], B = low ? 9 : 16;
  // color.r 0 a fall, 1 a ball of the breath · g, b: where on it; normal: the height of the fall, its number, how it is
  falls.forEach(([, y, , y1, way], i) => { for (let j = 0; j <= S; j++) for (let k = 0; k < 2; k++) { p.push(way[j][0], y, way[j][1]); c.push(0, j / S, k); n.push(y - y1, hash(i, 31), hash(i, 32)); if (j && k) { const b = p.length / 3 - 1; ix.push(b - 3, b - 2, b - 1, b - 1, b - 2, b); } } });
  for (let i = 0; i < B; i++) { const b = p.length / 3, a = i / B * TAU * 2.4, r = 13 * Math.sqrt((i + .5) / B); for (let k = 0; k < 4; k++) { p.push(crater.x + Math.cos(a) * r, crater.y, crater.z + Math.sin(a) * r); c.push(1, k & 1, k >> 1); n.push(hash(i, 41), hash(i, 42), r / 13); } ix.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(p.length / 3 * 2).fill(0), 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeBoundingSphere(); g.boundingSphere.radius += 40;
  const u = { uBreath: { value: new THREE.Vector2(99, 0) } }; // seconds since it began, how strong
  const mat = K.mat('stone-air', () => gfx.fxMaterial({ name: 'string-stone-air', side: THREE.DoubleSide, defines: { HAS_COLOR: 1 }, varyings: 'vec4 vF; vec4 vL', uniforms: { ...u, ...lights(U) }, uniformsGLSL: 'uniform vec2 uBreath;', vertexHead: 'uniform vec3 uVolO; ' + LIT, head: 'uniform vec3 uSunD,uSunC;', vertex: 'vF=vec4(0.);vL=vec4(0.);',
    world: /* glsl */`
vec3 rt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);vec3 o=w.xyz;
if(color.r<.5){float t=color.g,h=nrm.x,run=sat(sin(uTime*(.13+.11*nrm.y)+nrm.y*60.)*1.4+.55);o.y-=t*h;o+=vec3(sin(t*4.+nrm.y*9.),0.,cos(t*3.+nrm.z*9.))*.25*t;vec3 side=normalize(cross(vec3(0.,1.,0.),uEye-o)+vec3(1e-4,0.,0.));float wd=mix(.55,2.3+1.4*nrm.z,pow(t,.7));
 vF=vec4(color.b*2.-1.,t*h,nrm.y,run);vL=vec4(lit(o+(uEye-o)*(.8/max(1.,distance(uEye,o)))),t,wd,0.);w.xyz=o+side*(color.b*2.-1.)*wd;}
else{float d=nrm.x*1.1,t=max(uBreath.x-d,0.),life=sat(t/(5.2+nrm.y*1.6)),rise=1.-exp(-t*.75);o.y+=2.+rise*(26.+20.*nrm.y)*uBreath.y;vec2 dir=o.xz-vec2(${crater.x.toFixed(1)},${crater.z.toFixed(1)});o.xz+=dir*rise*.55+vec2(.3746,-.9272)*t*1.7;float s=(4.+rise*9.)*(.8+.5*nrm.y);
 vF=vec4(color.g*2.-1.,color.b*2.-1.,nrm.y,2.);vL=vec4(lit(o+vec3(0.,s*.3,0.)),smoothstep(0.,.10,life)*pow(1.-life,1.6)*uBreath.y,t,1.);if(life>=1.||t<=0.)s=0.;w.xyz=o+(rt*vF.x+up*vF.y)*s;}`,
    fragment: /* glsl */`
vec3 sand=vec3(.66,.52,.40);float fw=.35+.9*pow(sat(dot(-V,uSunD)*.5+.5),3.);
if(vL.w<.5){float y=vF.y,t=vL.y;float a=vnoise(vec3(vF.x*vL.z*1.6+vF.z*40.,y*.42-uTime*4.4,vF.z*20.)),b=vnoise(vec3(vF.x*vL.z*5.+vF.z*17.,y*1.5-uTime*6.6,3.)),e=1.-abs(vF.x);float m=smoothstep(.36,.88,a*.60+b*.40+.10*vF.w)*pow(smoothstep(0.,1.,e+(a-.5)*.7),1.6)*vF.w;m*=smoothstep(0.,.02,t)*mix(1.,.45,t)*smoothstep(1.,.80,t);m*=.62*soft(1.0);if(m<.004)discard;c=vec4(sand*(uSunC*vL.x*(.11+.19*fw)+vec3(.16,.135,.19))*m,m*.55);}
else{float r=length(vF.xy);if(r>1.)discard;float q=vfbm(vec3(vF.xy*1.7+vF.z*30.,uTime*.12+vF.z*9.))*1.5-.25;float m=smoothstep(1.,.15,r)*sat(q+.25*(1.-r))*vL.y*soft(5.)*.80;if(m<.003)discard;c=vec4(sand*(uSunC*vL.x*(.075+.13*fw)+vec3(.040,.034,.062))*m,m*.8);}` }));
  const m = K.mesh(g, mat, { fx: true, keep: true, moves: true }); m.position.copy(K.at).negate(); m.name = 'loose dust'; m.renderOrder = 1; m.visible = false; return { breath: u.uBreath.value, look() { m.visible = U.uMapOn.value > .5; } };
}
