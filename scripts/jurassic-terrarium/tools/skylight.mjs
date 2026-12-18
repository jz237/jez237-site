// Reuse the shadow map and atmosphere volume. The same samples follow
// ridgelines, low mist, wet ground and light breaking through the canopy.
// Keep the main sky and its sun, moon, shadow and weather controls intact.
export function skylight(apply) {
  const patch = (from, to, label) => apply(from, to.trim(), label);
  patch(
    'f.post.tiltX.enabled=f.post.tiltY.enabled=T>=2&&t.tier>0',
    'f.post.tiltX.enabled=f.post.tiltY.enabled=f.post.caseTilt=T>=2&&t.tier>0',
    'case focus preference',
  );
  patch(
    'uFocusXZ:{value:new Q},uFwdXZ:{value:new Q(0,-1)}',
    `uFocusXZ:{value:new Q},uFwdXZ:{value:new Q(0,-1)},uDriftMist:{value:new C},uValleyDepth:{value:null},uDepthReady:{value:0}`,
    'wind in the sky volume',
  );
  patch(
    'uniform float uDensity;      // extinction per unit at valley level',
    `
    uniform float uDensity;
    uniform highp sampler2D uValleyDepth;
    uniform float uDepthReady;
    uniform mat4 projectionMatrix;
    uniform vec3 uDriftMist; // integrated valley wind xz, moisture layer`,
    'ground fog controls',
  );
  patch(
    'n.uDensity.value=this.strength*(.0085+e.humidity*.004+e.storminess*.017+f*.008+e.fogAmount*.016+e.golden*.004);',
    `
    const jtPush=this.ctx.wind?.sample?.(.2,-.4,this.jtAir||(this.jtAir={x:0,z:0}),.24);
    const mist=n.uDriftMist.value;
    if(t>0&&jtPush&&Number.isFinite(jtPush.x+jtPush.z)){
      mist.x+=jtPush.x*t*.26;mist.y+=jtPush.z*t*.26;
    }
    const morning=Math.max(0,1-Math.abs(e.timeOfDay-.304)*7);
    mist.z=it(.21+.62*e.groundWetness+.29*e.humidity+.68*morning+.34*e.fogAmount,0,1.48);
    // Distant air is behind the animal on a close shot. Reduce the amount
    // marched over the foreground when the camera focuses within the canopy.
    const range=s.position.distanceTo(c), near=it((range-.55)/3.65,0,1);
    n.uDensity.value=this.strength*(.083+.917*near*near*(3-2*near))*(.014+e.humidity*.008+.016*e.storminess+.004*f+.018*e.fogAmount+.015*e.golden+.011*morning);`,
    'daybreak and receding rain',
  );
  patch(
    'const u=at(.42,.55,e.night)*(1-h*.35)*(1-e.golden*.2);',
    `const u=at(.33,.49,e.night)*(1-h*.18)*(1-e.golden*.31);`,
    'sky ambience',
  );
  patch(
    'const d=at(.03,.05,e.golden)*(1-h*.5)*(1+e.night*.4);',
    `const d=at(.084,.166,e.golden)*(1-h*.57)*(1+e.night*.28);`,
    'sunlit humidity',
  );
  patch(
    'vec3 rd = normalize(vWorld - ro);\n  vec3 inv = 1.0 / rd;\n  vec3 ta = (uBoxMin - ro) * inv, tb = (uBoxMax - ro) * inv;',
    `
    vec3 rd = normalize(vWorld - ro);
    vec3 inv=1./mix(rd,vec3(.000001),vec3(lessThan(abs(rd),vec3(.000001))));
    vec3 ta=(uBoxMin-ro)*inv,tb=(uBoxMax-ro)*inv;`,
    'axial views',
  );
  patch(
    'if (tf <= tn + 1e-3) discard;',
    `
    if(uDepthReady>.5){
      float z=texelFetch(uValleyDepth,ivec2(gl_FragCoord.xy),0).x;
      float cosView=max(.0001,-(viewMatrix*vec4(rd,0.)).z);
      float depth=projectionMatrix[3][2]/(2.*z-1.+projectionMatrix[2][2]);
      tf=min(tf,depth/cosView);
    }
    if(tf<=tn+.001)discard;`,
    'stop light at visible surfaces',
  );
  patch(
    'float spec = min(D * F / (4.0 * nv), 40.0);',
    `
    float slope=D*F/(4.*nv);
    float spec=slope/(1.+slope*1.86);`,
    'reflected sun on water',
  );
  patch(
    'float phase = mix(hg(cosL, 0.2), hg(cosL, 0.75), 0.12);',
    `
    float phase=min(1.76,mix(hg(cosL,.18),hg(cosL,.58),.085));
    vec2 drift=uDriftMist.xy+vec2(.029,.012)*uTime;
    float moist=uDriftMist.z;
    float hazeK=1.-.65*uStorm;
    float grazing=1.-smoothstep(.19,.86,uLightDir.y);`,
    'anisotropic scattering',
  );
  patch(
    'float dens = uDensity * (0.45 + 0.9 * exp(-max(ps.y, 0.0) * 0.6)) * mix(0.06, 1.5, smoothstep(-3.0, 6.0, depth));',
    `
    float above=max(0.,mix(hPrev,max(0.,hn),jit));
    float veil=smoothstep(.015,.26,above)*(1.-smoothstep(.32,1.62,above));
    vec2 q=ps.xz-drift;
    float field=wgNoise(q*vec2(.86,1.11)+ps.y*.47);
    #if ATMO_STEPS > 5
      field=.72*field+.28*wgNoise(q*2.3-ps.y+drift*.24);
    #endif
    float bank=smoothstep(.33,.79,field)*veil*moist;
    float space=mix(.065,1.28,smoothstep(-2.25,4.6,depth));
    float distToCamera=t+seg*jit;
    float falloff=smoothstep(.28,2.39,distToCamera);
    float dens=uDensity*(.39+.84*exp(-.54*max(ps.y,0.))+bank*3.78)*space*falloff;`,
    'wind carries mist over the ground',
  );
  patch(
    'float vis = mix(1.0, skyShadow(ps, 0.0015), uShafts);',
    `
    // Each volume sample receives the same direct sun as the land beneath.
    // The sky's projected cloud shadows break up the shafts as clouds move.
    float sun=skyShadow(ps,.0006);
    #if ATMO_STEPS > 5
      sun*=cloudShadowAt(ps);
    #endif
    float vis=mix(.57,sun,uShafts);
    float blades=1.+(.42+.87*grazing)*hazeK*(.58+.74*field);
    vis*=blades;`,
    'volumetric light shafts',
  );
  patch(
    'vec3 src = uAmbient + keyS * vis + flashC * (0.7 + 3.5 / (1.0 + dot(fp, fp) * 0.3));',
    `
    vec3 src=uAmbient*(.9+.37*bank)+keyS*vis+flashC*(.26+1.61/(1.+dot(fp,fp)*.34));`,
    'keep silhouettes through a strike',
  );
  patch('float a = d * vAlpha;', `float a=d*vAlpha*(.22+.22*(1.-vAge))*(.7+.47*n);`, 'thin chimney smoke');
  patch(
    'float d = smoothstep(1.0, 0.15, r + (n - 0.5) * (0.8 + vAge * 0.6));',
    `float d=1.-smoothstep(.06,1.,r+(n-.51)*(1.01+vAge*.8));`,
    'fraying chimney smoke',
  );
  patch('vAlpha = aPuff.y;', `vAlpha=aPuff.y*smoothstep(.19,1.55,-mv.z)*mix(.56,.83,step(.5,type));`, 'puffs near the camera');
  patch(
    'gl_PointSize = max(px, kind < 1.5 ? 2.5 : 1.5);',
    `
    gl_PointSize=clamp(px*.67,kind<1.5?2.5:1.5,18.);
    intensity*=smoothstep(.13,1.21,-mv.z);`,
    'small drifting points of light',
  );
  patch(
    'float k = mix(halo * 1.2 + core * 0.2, core * 7.0 + halo * 1.1, vCore);',
    `
    float k=mix(halo*.72+core*.14,core*3.74+halo*.715,vCore);`,
    'firefly glints',
  );
}
