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

  patch(
    'uniform sampler2D uTDetail;',
    'uniform sampler2D uTDetail;\nuniform sampler2D uJtTurf;',
    'ground-cover atlas',
  );
  patch(
    'float nD = wgNoise(p.xz * 31.0 - 2.9);',
    'float nD=wgNoise(mat2(.811,-.585,.585,.811)*p.xz*28.7+1.12*vec2(nA,nB));',
    'organic soil grain',
  );
  // A ragged transition into soil. Preserve fresh prints, the wet margin
  // and the seasonal colours the terrain already computes.
  patch(
    'float H = (tuft - 0.5) * 0.008 * fine;',
    `vec2 jtCoord=p.xz+.037*vec2(nA,nB);
    vec4 jtShort=texture2D(uJtTurf,jtCoord*1.64);
    vec4 jtLong=texture2D(uJtTurf,mat2(.57,.822,-.822,.57)*jtCoord*1.05+vec2(.3,.05));
    float jtGather=smoothstep(.28,.71,.53*nB+.47*nC);
    vec4 jtFibre=mix(jtShort,jtLong,jtGather);
    float jtLitter=wgNoise(mat2(.61,-.792,.792,.61)*jtCoord*41.+vec2(nD,nC)*.71);
    float jtSand=jtFibre.r;
    float jtGroundDetail=1.-smoothstep(.003,.016,fw);
    float jtCrumble=(jtSand-.507)*1.31+(jtLong.r-.507)*.39;
    float jtPale=jtLitter*.24+nD*.27+nC*.23+nB*.26+jtCrumble*.18;
    float jtWorn=smoothstep(.61,.76,jtPale)*.72*(1.-rockM);
    bareM=max(bareM,jtWorn*(1.-riverBed)*(1.-underwater));
    col*=mix(vec3(.79,.93,.72),vec3(1.05,1.02,.85),tuft);
    float H=(tuft-.5)*.005*fine;`,
    'crumbly forest floor',
  );
  // Worn angular gravel, with varied axes and flatter tops near the ford.
  patch(
    `float pr = 0.26 + 0.2 * fract(c.z * 7.7);
  float inside = 1.0 - smoothstep(pr * 0.8, pr, c.x);
  float dome = sqrt(max(0.0, 1.0 - (c.x * c.x) / (pr * pr)));`,
    `float pr=.126+.291*fract(c.z*7.7);
  vec2 axis=normalize(vec2(fract(c.z*27.3)-.5,.04+.96*fract(c.z*6.45)));
  vec2 chip=abs(vec2(dot(toF,axis),dot(toF,vec2(-axis.y,axis.x))*(.89+.82*fract(c.z*18.9))));
  float radial=mix(length(chip),max(chip.x,chip.y),.25+.36*fract(c.z*13.5));
  float t=radial/pr;
  float inside=1.-smoothstep(.68,1.,t);
  float dome=(1.-smoothstep(.23,1.05,t))*(.39+.44*fract(c.z*52.1));`,
    'shapes of worn gravel',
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
    `float jtShow=(1.-rockM)*(1.-sub);
  float jtMeadow=(1.-bareM)*(1.-bankM)*(1.-beachW);
  float jtBlade=(jtFibre.g-.415)*jtMeadow;
  float jtDry=clamp(jtFibre.a*1.19,0.,1.)*(.36+.64*smoothstep(.21,.72,nB*.61+nD*.39));
  float jtStripe=jtFibre.b-.494;
  float jtGrain=(.18*(jtLitter-.5)+.51*jtCrumble*jtGroundDetail)*(1.-rockM);
  col*=1.+jtGrain*(1.-.5*sub);
  col+=vec3(.074,.056,.039)*smoothstep(.714,.912,jtSand+.05*jtLitter)*jtGroundDetail*(1.-rockM);
  col*=max(.29,1.+jtShow*(1.71*jtBlade+.83*jtStripe));
  col+=vec3(.045,.069,.006)*max(jtBlade,0.)*jtShow;
  vec3 jtChaff=mix(vec3(.082,.043,.013),vec3(.39,.266,.083),clamp(.52+jtStripe*1.34,0.,1.));
  col=mix(col,jtChaff,jtDry*jtShow*(.84-.33*bareM));
  H+=((jtLitter-.5)*.0011+jtCrumble*.00086*jtGroundDetail)*(1.-rockM);
  H+=jtShow*(jtBlade*.00135+jtStripe*.00082+jtDry*.00085);
  float por = 1.0 - rockM * 0.45;`,
    'sunlit sand and leaf litter',
  );
}
