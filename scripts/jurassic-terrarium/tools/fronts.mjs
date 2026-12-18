// Refine only the shaders in this exhibit. Keep Weatherglass responsible for
// cloud grabbing, wind, temperature, accumulation and the water simulation.
// Every edit must still match exactly once in the current upstream page.
export function fronts(apply) {
  const patch = (from, to, note) => apply(from, to.trim(), note);
  // The parent box was 12 units wide. The enclosing case here is 18.
  patch('smoothstep(5.8, 5.96, abs(xz.x))', 'smoothstep(8.78,8.96,abs(xz.x))', 'rain at both ends of the valley');
  patch('smoothstep(5.6, 5.95, abs(vWorld.x))', 'smoothstep(8.58,8.95,abs(vWorld.x))', 'windblown curtain at the ends');
  patch('float along = mix(0.4, 0.06, snow);', 'float along = mix(.18,.024,snow);', 'contact at the foot of a shower');
  patch(
    'float fl = snow * (0.045 + 0.075 * sd.x);',
    `
    float fl = snow*(.068+.104*sd.x);
    // Small parcels of air carry neighboring drops together. Keep the
    // displacement zero at cloud base and conservative above the ground.
    vec2 bend = vec2(sin(dot(xz,vec2(1.3,.81))+uTime*1.24),
                     cos(dot(xz,vec2(-.72,1.56))+uTime*.85));
    xz += bend * min(d,2.7)*mix(.035,.064,snow);`,
    'flutter and crosswind',
  );
  patch(
    'vel.y = -v;',
    `
    vel.y = -v;
    vel.xz += bend*v*mix(.035,.064,snow);`,
    'rain direction',
  );
  patch(
    'toCam /= dist;',
    `
    toCam /= max(.0001,dist);
    if(dist<.23){ cull(); return; }`,
    'avoid near-lens rain',
  );
  patch(
    'float len = clamp(speed * 0.034, 0.05, 0.42) * (0.8 + 0.4 * sd.x);',
    `
    float len = min(clamp(speed*.0155,.022,.184)*(.68+.57*sd.x),dist*.041);`,
    'drop length',
  );
  patch(
    'float wid = mix(0.004, 0.0075, sd.y);',
    `
    float wid=min(mix(.00128,.00326,sd.y*sd.y),dist*.00147);`,
    'drop radius',
  );
  patch(
    'float rainA = 0.62 * sqrt(wid / widPx);',
    `
    float rainA = (.30+.25*sd.y)*sqrt(wid/widPx);`,
    'clear drops with distant coverage',
  );
  patch(
    'float size = mix(0.02, 0.05, sd.w * sd.w) * (0.85 + 0.3 * sd.x);',
    `
    float size=min(mix(.006,.019,sd.w*sd.w)*(.78+.37*sd.x),dist*.0054);`,
    'varied snow crystal size',
  );
  patch(
    'float snowA = 0.95 * min(1.0, size / sizePx * 1.3);',
    `
    float snowA = (.48+.34*sd.y)*min(1.,size/sizePx*1.35);`,
    'translucent snow',
  );
  patch(
    'vec3 rainC = (amb * 0.75 + uLightColor * (0.2 + back)) * (0.7 + 0.6 * sd.x) + flash;',
    `
    vec3 rainC=(amb*vec3(.66,.79,.94)+uLightColor*(.146+.48*back))*(.62+.65*sd.x)+flash*.78;`,
    'colored rain highlights',
  );
  patch(
    'vec3 snowC = amb * 0.62 + uLightColor * (0.2 + pow(fwd, 4.0) * 0.1 * sunUp) + flash * 0.7;',
    `
    vec3 snowC=amb*.76+uLightColor*(.128+pow(fwd,4.)*.072*sunUp)+flash*.44;`,
    'diffuse snow crystals',
  );
  patch(
    'vAlpha = mix(rainA, snowA, snow) * rankFade * boxFade * topFade * uMisc.y;',
    `
    float nearFade=smoothstep(.26,1.74,dist)*smoothstep(-along*.12,.036,y-floorY);
    vAlpha=clamp(mix(rainA,snowA,snow)*rankFade*boxFade*topFade*uMisc.y*nearFade,0.,.84);`,
    'nearby drops stay out of the lens',
  );
  patch(
    'vec3 col = vCol * (1.0 + mix(0.35 * rain, 0.25 * core, vSnow)) + uLightColor * (vGlint * core * 1.2);',
    `
    vec3 col=vCol*(1.+mix(.23*rain,.17*core,vSnow))+uLightColor*(vGlint*core*.24);
    col/=1.+max(col-.86,vec3(0.))*.55;`,
    'guard bright backlit snow',
  );
  patch(
    'mix(0.17, 0.06, snow);',
    `mix(.19,.046,snow)*smoothstep(.38,2.4,distance(vWorld,cameraPosition));`,
    'soft distant rain curtain',
  );
  patch('float across = exp(-u * u * 2.8);', `float across = exp(-u*u*1.9)*(1.-smoothstep(.77,1.,abs(u)));`, 'diffuse shower margins');
  // Cloud-filtered winter sun, in the common lighting calculation, so
  // skin, ground, the snowy cabin and the reflected sky agree.
  patch(
    'this.lightIntensity=4.6*u*d*at(1,.13,s)',
    `this.lightIntensity=4.6*u*d*at(1,.13,s)*(1-.28*it(this.snowCover*.72+this.snowfall*.51,0,1))`,
    'winter light',
  );
  patch('vec3(0.55, 0.58, 0.63) * (0.95 + 0.05 * nC)', `vec3(.50,.555,.64)*(.853+.088*nB+.13*nC)`, 'winter terrain');
  patch('vec3(0.55, 0.58, 0.63) * (0.95 + 0.05 * n2)', `vec3(.5,.545,.62)*(.83+.12*n1+.13*n2)`, 'winter crags');
  patch(
    'vec3(0.9, 0.93, 0.98) * wDiffuse(vec3(0.0, 1.0, 0.0), sunVis) + uLightColor * sparkle * 0.8 * sunVis',
    `
    vec3(.56,.665,.78)*(.82+wgNoise(p*3.8)*.21)*wDiffuse(vec3(0.,1.,0.),sunVis)+uLightColor*sparkle*.39*sunVis`,
    'snow over lake ice',
  );
  patch(
    'float size = mix(0.02, 0.038, aSeed.w * aSeed.w);',
    `float size = mix(.0055,.0135,aSeed.w*aSeed.w);`,
    'hail size beside a dinosaur',
  );
  patch(
    'return vec4(xz.x, y, xz.y, scale);',
    `return vec4(xz.x,y,xz.y,scale*smoothstep(.27,1.6,distance(vec3(xz.x,y,xz.y),cameraPosition)));`,
    'hail near lens',
  );
  patch('float v1 = (1.0 + 0.6 * aSeed.z) * soft, v2 = v1 * 0.38;', `float v1=(.74+.52*aSeed.z)*soft, v2=v1*.36;`, 'hail rebound');
  patch('abs(xz.x) > 5.92 || abs(xz.y) > 3.92', 'abs(xz.x)>8.92 || abs(xz.y)>3.92', 'hail extent');
  patch('float r = max(0.0035, vPx * 0.75);', 'float r = max(.0021,vPx*.68);', 'splash droplets');
  patch('float thick = max(0.003, vPx * 0.7);', 'float thick = max(.0019,vPx*.64);', 'splash rims');
  patch('a = clamp(a, 0.0, 1.0) * vA;', 'a=clamp(a,0.,.76)*vA*.79;', 'water glints');

  // Keep the live, draggable 3-D cloud volumes and their lighting samples.
  // Let erosion affect the shape itself. Use channels of the existing
  // tiling Perlin/Worley field to avoid another texture or ray march.
  patch('cov = smoothstep(edge, -edge * 1.6, sd);', 'cov=1.-smoothstep(-edge*1.6,edge,sd);', 'ordered cloud coverage');
  patch(
    'n1 = texture(uNoise, q * 0.34 + vec3(0.0, -uTime * 0.012, 0.0));',
    `
    vec3 flow=q*vec3(.49,.61,.44)+vec3(.003,-.010,.0016)*uTime;
    n1=texture(uNoise,flow);
    float billow=dot(n1,vec4(.49,.26,.13,.12));
    float eroded=sd+edge*((.51-billow)*2.51+.12*(n1.b-n1.g));
    cov=(1.-smoothstep(-1.34*edge,.63*edge,eroded))*(1.-smoothstep(.12*edge,.92*edge,sd));`,
    'irregular cloud margins',
  );
  patch('float erode = mix(0.62, 0.78, hf);', 'float erode=mix(.57,.81,hf);', 'cloud depth');
  patch('float soft = uLook2.z * mix(0.05, 0.3, uLook2.y);', 'float soft=uLook2.z*mix(.19,.37,uLook2.y);', 'ragged bases');
  patch(
    'float baseY = uShape.x + (n1.a - 0.5) * soft * 2.2 * uLook2.y;',
    `
    float baseY=uShape.x+(.49-n1.g)*soft*(1.38+1.15*uLook2.y)+.045*(n1.a-.45);`,
    'rain scud',
  );
  patch('d *= smoothstep(ceil_, ceil_ - 0.24, p.y);', 'd*=1.-smoothstep(ceil_-.24,ceil_,p.y);', 'tropopause');
  patch(
    'vec4 n2 = texture(uNoise, q * 0.72 + w + vec3(0.0, -uTime * 0.03, uTime * 0.006));',
    `
    vec4 n2=texture(uNoise,q*vec3(1.31,1.56,1.12)+w*.63+vec3(.006,-.021,.005)*uTime);`,
    'fine convection',
  );
  patch(
    'd = remap01(d, mod_ * mix(0.5, 0.42, billowy), 1.0);',
    `
    d=remap01(d,mod_*mix(.55,.45,billowy),1.)*(.51+.72*n2.r);`,
    'thin edges',
  );
  patch(
    'float sigma = 20.0 * uLook.z / max(0.6, pow(size, 0.35));',
    `
    float sigma=(9.2+3.7*storm)*uLook.z/max(.67,pow(size,.35));`,
    'translucent caps',
  );
  patch('float nightK = 1.0 + uNight * 1.6;', 'float nightK=1.+uNight*.93;', 'moonlit cloud tops');
  patch('vec3 sunCol = uLightColor * 0.27 * nightK;', `vec3 sunCol=uLightColor*.204*nightK;`, 'sunlit billows');
  patch(
    'vec3 bounce = uGroundColor * 0.8 + uLightColor * uGolden * vec3(0.32, 0.16, 0.14);',
    `
    vec3 bounce=mix(uGroundColor*.61,uSkyColor*vec3(.29,.37,.54),.72)+uLightColor*uGolden*vec3(.19,.094,.081);`,
    'cool undersides',
  );
  patch(
    'Lin *= 1.0 - low * (grey * 0.45 + storm * 0.58);',
    `
    Lin*=mix(vec3(.52,.659,.874),vec3(.98,.986,1.),smoothstep(.04,.74,hf+dens*.24));
    float flank=smoothstep(.1,.83,hf)*(.42+.58*exp(-od*.65));
    Lin*=1.-low*min(.84,grey*.31+storm*.45);
    Lin+=storm*(.034+.16*flank)*vec3(.46,.61,.89)*(.67+.42*cov);
    Lin+=sunCol*vec3(1.,.96,.91)*(.18+.28*backlit)*(1.-cov)*exp(-od*.9);`,
    'storm edges',
  );
  patch('Lin += glowCol * 2.6 * exp(-gd * 3.4);', `Lin+=glowCol*3.16*exp(-gd*2.56)*(.52+.7*cov);`, 'light inside thunderclouds');
  patch('Lin += hover * smoothstep(0.7, 0.3, cov)', `Lin += hover * (1.-smoothstep(.3,.7,cov))`, 'cloud hover');
  // Fade the near edge as the camera moves through a cloud. This leaves
  // the point-and-drag volume and its associated rain column in place.
  patch(
    'float dens = fullDensity(p, sd, cov) * fade;',
    `
    float dens=fullDensity(p,sd,cov)*fade*smoothstep(.23,1.41,t);`,
    'camera through a cloud',
  );

  // A visible leader and narrow return stroke with a single, restrained
  // exposure change. Subsequent forks stay local to the channel. Honor
  // the visitor's motion preference for flashes and camera shake.
  patch('s.world.triggerFlash(1),s.cameraRig.shake(.6)', `s.world.triggerFlash(.18),s.cameraRig.shake(.24)`, 'distant thunder');
  patch(
    'triggerFlash(t=1){this.flash=Math.max(this.flash,t)}',
    `triggerFlash(t=1){this.flash=Math.max(this.flash,matchMedia('(prefers-reduced-motion: reduce)').matches?0:Math.min(.52,t))}`,
    'one sky flash',
  );
  patch(
    'this.strength=Math.max(.2,Math.min(1.5,n))',
    `this.still=matchMedia('(prefers-reduced-motion: reduce)').matches,this.strength=Math.max(.2,Math.min(1.38,n))*(this.still ? .15 : 1)`,
    'low motion lightning',
  );
  patch(
    'this.amps[1]=.6+Math.random()*.3,this.amps[2]=.4+Math.random()*.3,this.amps[3]=.25+Math.random()*.2',
    `this.amps[1]=this.still?0:.19+Math.random()*.05,this.amps[2]=this.still?0:.06,this.amps[3]=0`,
    'fading return strokes',
  );
  patch(
    'i.triggerFlash(Math.min(1,d)),this.fired++',
    `this.fired===0&&i.triggerFlash(Math.min(.48,d*.82)),this.fired++`,
    'no repeated exposure jumps',
  );
  patch('this.flash-t*3.2*(.6+this.flash)', `this.flash-t*2.32*(.34+this.flash)`, 'smooth fade from the flash');
  patch('this.flash.intensity=e.flash*60', `this.flash.intensity=e.flash*49`, 'bounce near a strike');
  patch(
    'this.bloom.strength=.3+i.flash*.9*(1-.6*i.day)+i.night*.25',
    `this.bloom.strength=.238+i.flash*.41*(1-.52*i.day)+i.night*.127`,
    'lightning bloom',
  );
  patch('float core = max(uCore * ws, px * 1.25);', `float core=max(uCore*.49*ws,px*.73);`, 'bolt filament');
  patch('float glow = max(uWidth * ws, px * 6.0);', `float glow=max(uWidth*.60*ws,px*4.3);`, 'bolt falloff');
  patch('vec3(0.92, 0.94, 1.0) * core * 9.0 * vI', `vec3(.83,.925,1.)*core*6.25*vI`, 'narrow blue white filament');
  patch('vec3(0.5, 0.54, 1.0) * glow * 0.7 * vI', `vec3(.42,.52,1.)*glow*.46*vI`, 'blue channel');
  patch(
    'i.glow=2.6,i.glowPos.set',
    `i.glow=matchMedia('(prefers-reduced-motion: reduce)').matches ? .11 : 1.87,i.glowPos.set`,
    'contained cloud glow',
  );
}
