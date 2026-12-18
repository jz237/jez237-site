import { chutes } from '../runtime/channels.js';
import { createHash } from 'node:crypto';

// The shader includes shared by Weatherglass remain untouched. Verify each
// longer replaced passage against its source, just like an exact patch, so
// changes in the parent page cannot silently break ice, lighting or blending.
export function rapids(source, apply) {
  const patch = (from, to, description) => apply(from, to.trim(), description);
  function block(from, to, key, code) {
    const a = source.indexOf(from),
      b = source.indexOf(to, a + 1);
    const prior = source.slice(a, b);
    if (a < 0 || b < a || createHash('sha256').update(prior).digest('hex').slice(0, 12) !== key)
      throw Error('Water shader changed near ' + from);
    apply(prior, code.trim() + '\n  ', from);
  }
  // Pick the same sheet with a pointer that legs and snouts can touch.
  patch(
    'return o&&o.distanceTo(s)<n-.08?null:n}',
    'return o&&o.distanceTo(s)<n-.08||this.jtRay?.(t,null,n)!=null?null:n}',
    'nearer stream in front of the lake',
  );
  patch(
    'if(this.riverFreeze>.95)return null;const i=this.ctx.terrain.raycast(t,e);',
    'if(this.riverFreeze>.95)return null;if(this.jtRay)return this.jtRay(t,e);const i=this.ctx.terrain.raycast(t,e);',
    'cast against the flowing surface',
  );
  patch(
    'const o=it(i,.012,.3);return this.isLakeWater(t,e)?',
    'const o=it(i,.012,.3),jtWet=this.jtChannel?this.jtChannel(t,e)!=null:!this.isLakeWater(t,e)&&Vs(t,e,Ks)&&Ks.dist<Gi(Ks.t)*1.6;return !jtWet&&this.isLakeWater(t,e)?',
    'ring on the uppermost surface',
  );
  patch(
    'this.riverFreeze<.8&&Vs(t,e,Ks)&&Ks.dist<Gi(Ks.t)*1.6?',
    'this.riverFreeze<.8&&jtWet?',
    'stream ripple reach',
  );
  patch(
    'let l=null;return this.isLakeWater(t,e)?(l=this.level,',
    'let l=null;const jtY=this.jtChannel?this.jtChannel(t,e):(!this.isLakeWater(t,e)&&Vs(t,e,Ks)&&Ks.dist<Gi(Ks.t)*2?Ks.y:null);return jtY==null&&this.isLakeWater(t,e)?(l=this.level,',
    'stream over the shallow outlet',
  );
  patch(
    'Vs(t,e,Ks)&&Ks.dist<Gi(Ks.t)*2&&(l=Ks.y,this._impact',
    'jtY!=null&&(l=jtY,this._impact',
    'splash on the visible stream',
  );
  // Drop native pebbles that project through a thin sheet, preserving
  // other placements and all of the ford's stepping stones.
  const drops = chutes.map(({ lip, foot }) => [(lip.x + foot.x) * 0.5, (lip.z + foot.z) * 0.5]);
  patch(
    'n=VE(e),o=new Fn(i,HE(r),n.length)',
    `n=VE(e).filter(b=>b.kind==='stepping'||!${JSON.stringify(drops)}.some(([x,z])=>Math.hypot(x-b.x,z-b.z)<.314+.88*b.r)),o=new Fn(i,HE(r),n.length)`,
    'submerged gravel at the drops',
  );
  // Put the stepping stones on the shallow upper ford used by the
  // herd. The original position overhung the very next waterfall.
  patch('Math.abs(h.t-.42)<Math.abs(t.t-.42)', 'Math.abs(h.t-.373)<Math.abs(t.t-.373)', 'move stones upstream of the ledge');
  patch(
    'const E=t[S].s-t[S-1].s;o[S]=o[S-1]+E/(.2+Math.min(a[S],1.2)*2)',
    `
    const E=Math.hypot(t[S].s-t[S-1].s,t[S].y-t[S-1].y);
    o[S]=o[S-1]+E/(.21+Math.min(a[S],.74)*1.54);
    // Stabilize the cross-section as it passes over a switch in grade.
    // A wide ribbon self-intersects at high curvature on the inside bank.
    const p0=t[Math.max(0,S-13)],p1=t[Math.min(e-1,S+13)],dx=p1.x-p0.x,dz=p1.z-p0.z;
    const dl=Math.max(.001,Math.hypot(dx,dz));
    i[S]=dx/dl;s[S]=dz/dl;`,
    'flow time along inclined surfaces',
  );
  // Refine the silhouette and leave enough samples for the displaced surface.
  patch('f=h(l),u=h(c),d=9,p=[]', 'f=h(l),u=h(c),d=21,p=[]', 'river cross sections');
  patch('h=t.y-e.y,f=32,u=10,d=[]', 'h=t.y-e.y,f=56,u=32,d=[]', 'fall surface samples');
  patch('y=t.y+.004-h*w*w,_=.1+.05*w', 'y=t.y+.003-h*w*w,_=.137+.046*w+.025*w*w', 'fall throat and skirt');
  patch(
    'vYe = ye;\n  vWorld = p;',
    `
  float jtBank=1.-smoothstep(.59,1.,abs(aFlow.y));
  float jtLiquid=1.-wFreezeAt(p.y);
  vec2 jtUv=vec2(aFlow.y*3.34,aFlow.x*4.74-uFlowTime*4.74);
  float jtBreak=wgNoise(jtUv+wgNoise(jtUv*.64))-.48;
  p.xz+=jtLiquid*jtBank*smoothstep(.23,.81,aFlow.z)*aDir*(.028+.039*jtBreak);
  p.y+=jtBank*jtLiquid*jtBreak*(.0041+smoothstep(.19,.83,aFlow.z)*.026);
  vYe = ye;
  vWorld = p;`,
    'rolling ripples on the river',
  );
  // Looking down the back of a chute, the back-facing triangles disappear
  // but a few ripples can still face the lens. Fade the whole grazing edge
  // against its smooth flow normal. Looking into a pool keeps full coverage.
  patch(
    'if (coverage < 0.004) discard;',
    `
  vec3 jtToEye=cameraPosition-vWorld;
  vec3 jtSheet=normalize(vec3(vDir.x*slope,1.,vDir.y*slope));
  float jtFacing=dot(jtSheet,normalize(jtToEye));
  float jtBehind=1.-smoothstep(.13,.48,jtFacing);
  float jtClose=1.-smoothstep(.275,.52,length(jtToEye));
  coverage*=1.-jtBehind*jtClose*smoothstep(.24,.93,slope);
  if (coverage < 0.004) discard;`,
    'near edge of a cascade',
  );
  // Travel time is integrated along the spline. The previous long-time phase
  // depended on distance from the bank, stretching waves ever thinner as
  // the clock advanced. Two moving layers now have fixed, bounded warps.
  block(
    '// flow-advected pattern space',
    'float fp = max(fw.x, fw.y);',
    '4775a0ef24f0',
    `
  float bank=smoothstep(.43,.95,abs(v));
  float stepDrop=smoothstep(.19,.85,slope);
  float ft=tau-uFlowTime;
  float slot=wgNoise(vec2(across*7.3+.8,s*6.9));
  float toss=wgNoise(vec2(across*16.+s*8.,ft*5.2-2.));
  float pocket=wgNoise(vec2(across*19.3+vWorld.y*5.2,s*7.4-8.9*ft));
  float gravel=wgNoise(vec2(across*54.+s*19.+pocket,ft*27.+toss));
  float swash=wgNoise(vec2(s*4.8-uFlowTime*1.48,across*10.4+s));
  float warp=(toss-.5)*.024+(slot-.5)*.029+(swash-.5)*(.065+bank*.046);
  warp+=stepDrop*((pocket-.5)*.032+(gravel-.5)*.011);
  vec2 q1=vec2((across+warp)*14.7,ft*4.9+slot*1.34);
  vec2 q2=vec2((across+warp*.76)*44.1+2.2,ft*13.9+swash*1.7);
  vec2 g1=wNoiseGrad(q1),g2=wNoiseGrad(q2);
  float turb=(.047+stepDrop*.123+.027*toss)*(.77+.23*uFlow)*flowK;
  vec2 gp=(g1*.79+g2*.44)*turb;
  vec2 grad=nrm*gp.x+dir*(gp.y-min(slope,1.8)*.84);
  `,
  );
  block(
    '// foam: streaks riding the current',
    'float sunUp = max(uLightDir.y, 0.0);',
    '7b7f2851701d',
    `
  // Wake zones are measured from the actual feet of the four chutes
  // in arc length. Broken tongues dissipate as they reach deeper water.
  float downstream=min(min(s>=1.85?s-1.85:8.,s>=2.84?s-2.84:8.),s>=4.04?s-4.04:8.);
  downstream=min(downstream,max(s-uPoolS,0.)+8.*(1.-step(uPoolS-.035,s)));
  float roll=wgNoise(vec2((across+warp)*11.7+slot,(s-.39*uFlowTime)*9.6+swash*2.));
  float wake=exp(-downstream*3.9)*(1.-smoothstep(.10,.36,abs(across+warp*1.6)));
  float fine=1.-smoothstep(.002,.015,fp);
  float broken=wgNoise(vec2((across+warp)*88.,ft*39.+roll*3.5));
  vec2 drift=vec2(across*52.+slot*2.6+roll*.48,ft*15.7+swash*1.9);
  float boiling=wgNoise(drift+vec2(warp*20.,toss));
  float froth=.26*wgNoise(q2+slot*1.7)+.14*toss+.21*boiling+.12*roll+.12*broken+.15*pocket;
  float crest=stepDrop*(.15+.9*smoothstep(.315,.707,froth+.19*(slot-.5)+.24*(gravel-.5)));
  float grain=wgNoise(vec2((across+warp)*143.,ft*68.+gravel));
  crest+=stepDrop*mix(.04,.42,fine)*(grain-.5);
  float churn=wake*(.09+.91*smoothstep(.39,.71,froth+warp*1.3));
  float thread=smoothstep(.62,.81,.5*wgNoise(q1*1.8)+.32*boiling+.18*roll);
  float lap=.008+.005*sin(s*21.-uTime*2.+toss*4.);
  float edge=(1.-smoothstep(.002,.017,abs(depth-lap)))*smoothstep(.32,.67,froth);
  float foam=crest*.86+churn*.89+thread*(.14+.51*wake+.14*uFlow)+edge*.53;
  foam+=stepDrop*(broken-.45)*fine*.22+(flowK*.24*bank+.17*max(0.,uFlow-1.))*thread;
  foam=clamp(foam*(.94+.21*(uFlow-1.))*flowK,0.,.93);
  `,
  );
  patch('vec3 inscat = wAlbedo() * vec3(1.2, 2.1, 1.9)', 'vec3 inscat = wAlbedo() * vec3(1.09,1.87,1.55)', 'mineral river tint');
  patch(
    'refl * F + glint + wGlitter(p, N, V, dir, 0.4 + turb * 6.0, 1.0 - smoothstep(0.02, 0.06, fp)) * sunVis;',
    'refl * F + min(vec3(1.45),glint + wGlitter(p,N,V,dir,.31+turb*3.2,1.-smoothstep(.008,.028,fp))*sunVis)*.72;',
    'avoid long overexposed highlights',
  );
  patch(
    'emit = mix(emit, foamCol, foam);',
    `
  foamCol*=vec3(.83,.97,.98)*(.61+.37*boiling+.26*(broken-.5)*fine);
  emit=mix(emit,foamCol,foam);
  emit+=foamCol*.11*stepDrop*(grain-.5)*fine;`,
    'turbulent whitewater',
  );

  patch(
    'float u = uv.x;\n  p.xz += w * u * u * 0.025 * (1.0 - uFallFrozen);',
    `
  float u=uv.x;
  float liquid=1.-uFallFrozen;
  vec2 stream=vec2(uv.y*3.76,u*6.7-uFallClock*6.);
  float pulse=wgNoise(stream*.63+1.2)-.5;
  float flutter=wgNoise(stream*1.63+2.8*pulse)-.5;
  float span=smoothstep(.0,.38,u)*liquid;
  float root=wgNoise(vec2(uv.y*3.1+8.,.67))-.5;
  p+=normal*((pulse*.046+flutter*.029)*(.22+.78*u)+root*.043)*span;
  p.xz+=uAcross*(.024*pulse+.019*flutter)*span;
  p.xz+=w*u*u*.014*liquid;
  `,
    'falling surface depth and wind',
  );
  block(
    'float along = u * 1.7 -',
    '// frozen curtain:',
    '1321f2dd62d9',
    `
  // u already measures time of flight: the mesh drops as u squared.
  float flight=u-uFallClock*1.04;
  vec2 root=vec2(w*3.34+.61,u*2.7);
  float part=wgNoise(root+1.8);
  float swell=wgNoise(vec2(w*5.8+part,flight*4.25));
  float wobble=wgNoise(vec2(w*3.-1.5,flight*8.1+swell*2.8));
  float strand=w+(swell-.5)*(.047+.156*u)+(part-.5)*.124+(wobble-.5)*.074*u;
  float n1=wgNoise(vec2(strand*9.1,flight*6.5+part*.5));
  float n2=wgNoise(vec2(strand*28.2+2.2,flight*13.7+swell));
  float n3=wgNoise(vec2(strand*80.8+3.1,flight*43.+n2));
  float grain=wgNoise(vec2(strand*129.+swell*6.,flight*143.+n1*3.));
  float thin=1.-smoothstep(.005,.039,fwidth(w));
  float flowAmt=clamp(uFlow,.4,2.);
  float aer=smoothstep(.05,.77,u);
  float nose=1.-smoothstep(0.,.26,u);
  float body=part*.26+swell*.18+n1*.27+n2*.19+n3*.10;
  float edge=1.-smoothstep(.64+.1*nose,.98,abs(w)+(.52-n1)*(.26+u*.23)+(wobble-.47)*u*.19);
  float jets=smoothstep(.26,.58,body+.09*(flowAmt-1.)-.16*aer*abs(w)+.085*(grain-.5));
  float liquid=smoothstep(.21,.53,body+.09*(flowAmt-1.));
  float foam=smoothstep(.22,.84,.31*n1+.31*n2+.17*n3+.16*swell+.27*aer-.115*nose+.12*thin*(grain-.5));
  float alpha=edge*(.43+.54*foam)*mix(.61+.39*liquid,.19+.81*jets,aer);
  alpha*=1.-smoothstep(.963,1.024,u-.074*(swell-.45));
  vec3 V=normalize(cameraPosition-vWorld);
  vec3 N=normalize(vNrm+vec3(n2-.51,.96*(wobble-.53),n1-.53)*.62);
  if(dot(N,V)<0.)N=-N;
  float sunUp=max(uLightDir.y,0.);
  vec3 back=uLightColor*pow(max(dot(-V,uLightDir),0.),4.)*.087;
  vec3 lit=wFoamLight(sunUp)*(.63+.15*max(dot(N,uLightDir),0.)+.28*(n2-.48));
  vec3 waterCol=vec3(.073,.251,.257)*lit+wSky(reflect(-V,N))*mix(wFresnel(max(dot(N,V),0.)),1.,.075);
  vec3 foamCol=vec3(.85,.954,1.)*lit*(.88+.33*(swell-.45)+.3*(grain-.43)*thin);
  vec3 col=mix(waterCol,foamCol,foam)+back;
  col+=min(vec3(.79),wGlint(N,V,123.))*(1.-foam)*.39;
  `,
  );

  patch(
    'vWorld = position;\n  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);\n}\n' +
      String.fromCharCode(96) +
      ',pC=',
    `
  vec2 d=(uv-.5)*2.;
  float r=length(d);
  float clock=uFallClock;
  float roll=wgNoise(d*vec2(6.3,7.5)-clock*vec2(.6,3.41));
  float ring=sin(31.*r-clock*10.8+roll*2.);
  float cap=1.-smoothstep(.06,.86,r);
  vWorld=position;
  vWorld.y+=cap*(.008+.032*roll+.008*ring)*(1.-uFallFrozen);
  vWorld.y+=(uFlow-1.)*.011;
  gl_Position=projectionMatrix*viewMatrix*vec4(vWorld,1.);
}
` +
      String.fromCharCode(96) +
      ',pC=',
    'rolling plunge pools',
  );
  block(
    'vec2 d = (vUv - 0.5) * 2.0;',
    '// frozen: a snowy ice mound',
    '13e0e514c663',
    `
  vec2 d=(vUv-.5)*2.;
  float r=length(d);
  float fz=uFallFrozen;
  float clock=uFallClock;
  float detail=1.-smoothstep(.013,.117,fwidth(r));
  float surface=vWorld.y-groundHeightAt(vWorld.xz);
  vec2 f=d*vec2(1.,1.2);
  float tide=wgNoise(f*5.-vec2(.17,clock*1.7));
  float ring=sin(27.*r-clock*7.8+tide*6.2);
  vec2 q=f*8.+(tide-.5)*2.1+.64*ring;
  vec2 drive=vec2(0.,clock*3.1);
  float churn=wgNoise(q-drive);
  float roll=wgNoise(q*1.95-drive*1.27+churn*2.);
  float fine=wgNoise(q*5.75-drive*4.3+roll*3.5);
  float fringe=.36*tide+.33*churn+.31*roll+.16*detail*(fine-.5);
  float core=1.-smoothstep(.14,.83,r+(fringe-.5)*.69);
  float billow=smoothstep(.33,.78,fringe+ring*.067);
  float halo=(1.-smoothstep(.31,.93,r))*billow;
  float bubbles=1.-smoothstep(.02,.19,wCell(f*34.-drive*1.18+1.12*churn+.84*fine,clock*.71));
  float foam=core*(.59+.39*fringe)+.61*halo+.21*bubbles*detail*(1.-core)*billow;
  float alpha=min(.96,foam*(.63+uFlow*.16))*(1.-smoothstep(.62,1.,r+.24*(tide-.48)));
  alpha*=smoothstep(-.002,.044,surface);
  float sunUp=max(uLightDir.y,0.);
  vec3 col=wFoamLight(sunUp)*mix(vec3(.35,.65,.66),vec3(.94,.99,1.),.37*core+.57*roll);
  col*=.52+.38*churn+.18*fine*detail+.07*ring+.12*detail*bubbles;
  `,
  );
  block(
    '// shoreline: a thin lapping',
    '// whitecaps in strong gusts',
    'ca8d7fa86324',
    `
  // Shallow, overlapping wash, with foam breaking along the return wave.
  float lap=wgNoise(p*8.6+vec2(.26*uTime,-.17*uTime));
  float strand=wgNoise(p*34.+vec2(-.16*uTime,.14*uTime)+lap*2.65);
  float lapPos=.009+.006*sin(2.1*uTime+wgNoise(p*4.1)*5.+.35*strand);
  float lace=smoothstep(.29,.71,strand*.6+lap*.4);
  float foam=(1.-smoothstep(.001,.011,abs(depth-lapPos)))*lace;
  foam+=.27*(1.-smoothstep(.002,.019,abs(depth-2.7*lapPos)))*strand;
  foam+=(1.-smoothstep(-.003,.006,depth))*(.32+.4*lace);
  foam*=.44+.49*smoothstep(.1,1.4,rough);
  `,
  );
}
