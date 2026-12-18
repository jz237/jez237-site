// Keep native lighting, terrain relief, weather, footsteps and water masks.
// Replace just the surface response for this demo.
import { strata } from '../runtime/strata.js';

export function groundMaterials(patch) {
  // Use the same centre lines for the cabin track, its worn edges and the
  // vegetation exclusion zone. The old path to the river is not a trail here.
  patch(
    'Va=[{pts:Lf(kE,[-1.75,2.3],[-.95,1.9],[.02,2.42],48),width:.2,taper:.6,strength:1},{pts:Lf([le.x+.45,le.z-.35],[-2.1,.35],[If[0]-.55,If[1]+.35],If,40),width:.13,taper:.8,strength:.7},{pts:Lf(tr,[tr[0]-wi.px*.2,tr[1]-wi.pz*.2],[tr[0]-wi.px*.35-.1,tr[1]-wi.pz*.35],[tr[0]-wi.px*.55-.2,tr[1]-wi.pz*.5],10),width:.11,taper:.3,strength:.5}]',
    'Va=window.__jtPathLines.map(l=>({pts:l.filter((p,i)=>!(i%2)||i===l.length-1).map(([x,z],i,a)=>({x,z,t:i/(a.length-1)})),width:.155,taper:.83,strength:.54}))',
    'one path network',
  );
  patch('t.pathAt(u,d)<.12)return!1;const p=e(u,d);', 't.pathAt(u,d)<.158)return!1;const p=e(u,d);', 'clear reeds from the crossing');
  for (const head of [
    'TSurf terrainSurface(vec3 p, vec3 nG, float lift) {',
    'TRock rockSurface(vec3 p, vec3 nG, vec3 loc, vec4 rk, vec4 rk2) {',
  ])
    patch(head, strata + '\n' + head, 'common strata for ' + head.slice(0, 5));
  patch(
    `    float rH, rAO;
    vec3 rock = tRock(p, nG, h, fine, rH, rAO, cav);
    col = mix(col, rock, rockM);
    rough = mix(rough, 0.84, rockM);
    H = mix(H, rH, rockM);
    ao = mix(1.0, rAO, rockM);`,
    `    JtStone escarpment=jtBasalt(p,nG,fine,T.y);
    cav=1.-smoothstep(-.005,.005,escarpment.relief);
    col=mix(col,escarpment.pigment,rockM);
    rough=mix(rough,.82+.14*escarpment.moss,rockM);
    H=mix(H,escarpment.relief,rockM);
    ao=mix(1.,1.-cav*.23,rockM);`,
    'weathered bedrock',
  );
  patch(
    'col = mix(col, mossCol, moss);',
    `JtStone riverRock=jtBasalt(p,nG,fine,rk2.z);
    col=mix(riverRock.pigment,col,.18)*(1.-.19*contact);
    moss=riverRock.moss;`,
    'match the basalt on the river banks',
  );
  patch(
    'float cr = abs(wgNoise3(loc * 2.6 + seed * 17.0) - 0.5);',
    'float cr = abs(wgNoise3(loc * 3.7 + seed * 17.0) - 0.5)+.022;',
    'fine weathering',
  );
  patch(
    'float H = (n1 * 0.012 + (n2 - 0.5) * 0.004 + (n3 - 0.5) * 0.0015 * fine - crack * 0.008) * (1.0 - snow * 0.7);',
    'float H = (riverRock.relief + (n1-.5)*.0025) * (1.0 - snow * 0.7);',
    'weathered river rock relief',
  );

  // A ragged transition into soil. Preserve fresh prints, the wet margin
  // and the seasonal colours the terrain already computes.
  patch(
    'float H = (tuft - 0.5) * 0.008 * fine;',
    `float jtLitter=wgNoise(p.xz*57.3+vec2(6.,-11.));
    float jtSand=wgNoise(p.xz*173.4+vec2(.2,1.7));
    float jtFines=wgNoise(p.xz*369.2);
    float jtGroundDetail=1.-smoothstep(.002,.012,fw);
    float jtCrumble=(jtSand-.5)*.66+(jtFines-.5)*.48;
    float jtPale=jtLitter*.24+nD*.27+nC*.23+nB*.26+jtCrumble*.18;
    float jtWorn=smoothstep(.61,.76,jtPale)*.72*(1.-rockM);
    bareM=max(bareM,jtWorn*(1.-riverBed)*(1.-underwater));
    col*=mix(vec3(.79,.93,.72),vec3(1.05,1.02,.85),tuft);
    float H=(tuft-.5)*.008*fine;`,
    'crumbly forest floor',
  );
  patch(
    'peb = tPebbles(p.xz, 26.0);',
    `peb = tPebbles(p.xz + vec2(nC,nD)*.008, 26.0);
    peb.x*=smoothstep(.45,.74,nB*.29+nC*.27+nD*.19+peb.z*.25)
           *(1.-smoothstep(.08,.34,slope));`,
    'gravel clusters, no pebbles on vertical drops',
  );
  patch(
    'float por = 1.0 - rockM * 0.45;',
    `float jtDust=(.28*(jtLitter-.5)+.56*jtCrumble*jtGroundDetail)*(1.-rockM);
  col*=1.+jtDust*(1.-.43*sub);
  col+=vec3(.043,.032,.019)*smoothstep(.76,.89,jtSand+.11*jtLitter)*jtGroundDetail*(1.-rockM);
  H+=((jtLitter-.5)*.00145+jtCrumble*.00146*jtGroundDetail)*(1.-rockM);
  float por = 1.0 - rockM * 0.45;`,
    'sunlit sand and leaf litter',
  );
}
