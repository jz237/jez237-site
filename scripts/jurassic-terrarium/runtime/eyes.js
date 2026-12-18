// Eye movement, eyelid animation and the corneal material share one
// set of measurements for all levels of detail.
import { Color, MathUtils, Vector2 } from 'three';

// each species' eye: iris colours (inner, outer), pupil half-width and half-height by day (x, y) and fully
// open in the dark (z, w), in the eye's own units (the sine of the angle from its axis)
export const EYES = {
  trex: {
    in: [0.96, 0.54, 0.1],
    out: [0.49, 0.19, 0.035],
    shine: [1, 0.45, 0.12],
    lid: [0.113, 0.069, 0.036],
    opening: [0.565, 0.362],
    blink: 0.215,
    pupil: [0.246, 0.344, 0.38, 0.45],
  },
  triceratops: {
    in: [0.62, 0.52, 0.22],
    out: [0.24, 0.2, 0.08],
    shine: [0.55, 1, 0.35],
    lid: [0.15, 0.115, 0.074],
    opening: [0.55, 0.322],
    blink: 0.255,
    pupil: [0.292, 0.139, 0.395, 0.315],
  }, // a goat's bar
  stegosaurus: {
    in: [0.82, 0.5, 0.16],
    out: [0.32, 0.18, 0.06],
    shine: [0.9, 0.85, 0.3],
    lid: [0.16, 0.123, 0.074],
    opening: [0.624, 0.424],
    blink: 0.232,
    pupil: [0.213, 0.213, 0.36, 0.36],
  },
  brachiosaurus: {
    in: [0.48, 0.33, 0.14],
    out: [0.18, 0.105, 0.05],
    shine: [0.45, 0.9, 1],
    lid: [0.117, 0.092, 0.063],
    opening: [0.68, 0.425],
    blink: 0.285,
    pupil: [0.321, 0.254, 0.434, 0.408],
  },
  pteranodon: {
    in: [0.5, 0.18, 0.06],
    out: [0.12, 0.05, 0.03],
    shine: [1, 0.7, 0.3],
    lid: [0.18, 0.155, 0.137],
    opening: [0.748, 0.49],
    blink: 0.158,
    pupil: [0.214, 0.214, 0.36, 0.36],
  },
};

export function eyeShader(mat, U, shared, warm) {
  mat.roughness = 0.08;
  mat.emissiveIntensity = 0;
  if ('clearcoat' in mat) {
    mat.clearcoat = 1;
    mat.clearcoatRoughness = 0.03;
  }
  mat.envMapIntensity = 1.6;
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    prev?.call(mat, sh, r);
    Object.assign(sh.uniforms, U, warm);
    if (shared) for (const k of ['uLightDir', 'uLightColor', 'uSkyColor', 'uNight']) sh.uniforms[k] = shared[k];
    sh.vertexShader = sh.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
attribute vec4 aEyeC;
attribute vec3 aEyeL;
uniform vec2 uEyeRot;
varying vec3 vEyeRel;
varying vec3 vEyeLv;
varying vec3 vEyeUv;
varying vec3 vOrbit;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
  // A spherical cornea stays in its socket. Express the lids in skull
  // coordinates independently of the two axes that aim the iris.
  vec3 jtAxis = normalize(aEyeL);
  vec3 jtUp0 = normalize(vec3(0.,1.,0.)-jtAxis*jtAxis.y);
  vec3 jtForward = cross(jtAxis, jtUp0) * sign(aEyeC.w);
  vec3 jtRel = (position-aEyeC.xyz)/abs(aEyeC.w);
  vEyeRel = vec3(dot(jtRel,jtForward),dot(jtRel,jtUp0),dot(jtRel,jtAxis));
  // Both eyes yaw towards the same object, even on opposite sides of
  // the skull. Pitch around each eye's own horizontal tangent.
  float jy = cos(uEyeRot.x), js = sin(uEyeRot.x);
  mat3 jtYaw = mat3(jy,0.,-js, 0.,1.,0., js,0.,jy);
  float jp = cos(uEyeRot.y), jq = sin(uEyeRot.y);
  vec3 jtLk = jtYaw*(jtAxis*jp+jtUp0*jq);
  vec3 jtUk = jtYaw*(jtUp0*jp-jtAxis*jq);
  #ifdef USE_SKINNING
  jtAxis = (skinMatrix * vec4(jtAxis,0.)).xyz;
  jtLk = (skinMatrix * vec4(jtLk, 0.0)).xyz;
  jtUk = (skinMatrix * vec4(jtUk, 0.0)).xyz;
  #endif
  vOrbit = normalize(normalMatrix * jtAxis);
  vEyeLv = normalize(normalMatrix * jtLk);
  vEyeUv = normalize(normalMatrix * jtUk);`,
      );
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform float uBlink;
uniform float uFilm;
uniform vec2 uOpening;
uniform vec3 uLidColor;
uniform vec3 uShine;
uniform vec3 uWarmPos[4];
uniform vec4 uWarmCol[4];
uniform vec3 uIrisIn;
uniform vec3 uIrisOut;
uniform vec2 uPupil;
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform float uNight;
varying vec3 vEyeRel;
varying vec3 vEyeLv;
varying vec3 vEyeUv;
varying vec3 vOrbit;
float jeH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float jeN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(jeH(i), jeH(i + vec2(1, 0)), f.x), mix(jeH(i + vec2(0, 1)), jeH(i + vec2(1, 1)), f.x), f.y); }`,
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
  // The corners of the eye stay pinned. The upper lid folds over the
  // cornea and both edges meet along a shallow arc, also in sleep.
  vec2 jeSocket = vEyeRel.xy;
  float jeX = jeSocket.x, jeY = jeSocket.y;
  float jeAA = clamp(fwidth(jeY)*.59, .014, .25);
  float jeArch = max(0.,1.-jeX*jeX*1.13);
  float jeShape = sqrt(jeArch)*(.49+.51*jeArch);
  float jeSeam = -.161*jeArch-.053*jeX+.025;
  float jtUp = jeSeam + uOpening.x*jeShape*(1.-uBlink);
  float jtLo = jeSeam - uOpening.y*jeShape*(1.-uBlink);
  float jeGap = min(jtUp-jeY,jeY-jtLo);
  float jeShow = smoothstep(-jeAA,jeAA,jeGap)*smoothstep(0.,.13,1.-uBlink);
  float jtLid = 1.-jeShow;
  float jeLine = 1.-smoothstep(.008,.064+jeAA,abs(jeGap));
  float jtRim = jeLine*jeShow;
  float jeFold = -jeGap+.028*jeN(jeSocket*vec2(10.,7.));
  float jeFurrow = (1.-smoothstep(.0,.06+jeAA,abs(jeFold-.143))) * smoothstep(.03,.11,jeFold);
  float jeSkin = jeN(jeSocket*vec2(9.,19.)+.1)+.43*jeN(jeSocket*vec2(24.,49.));
  vec3 jeLidCol = uLidColor*(.72+.48*jeSkin);
  jeLidCol *= 1.-.32*jeFurrow-.63*jeLine;
  jeLidCol *= .74+.26*smoothstep(.0,.34,vEyeRel.z);
  jeLidCol *= 1.+.15*(1.-smoothstep(.02,.08+jeAA,abs(jeFold-.075)));
  // the eye itself, drawn here: the iris lies under a clear cornea (so it shifts against the surface as the
  // view moves), with fibres, crypts, a bright collar round the pupil and a dark ring at its edge; the
  // pupil is the species' shape and opens in the dark
  vec3 jeV = normalize(vViewPosition), jeL = normalize(vEyeLv), jeP = normalize(vNormal);
  vec3 jeU = normalize(vEyeUv - jeL * dot(vEyeUv, jeL)), jeR = cross(jeL, jeU);
  float jeAx = dot(jeP, jeL);
  vec3 jeQ = normalize(jeP - (jeV - jeL * dot(jeV, jeL)) * 0.22 * smoothstep(0.5, 0.95, jeAx));
  vec2 jeXY = vec2(dot(jeQ, jeR), dot(jeQ, jeU));
  float jeRho = length(jeXY) * step(0.0, dot(jeQ, jeL)) + (1.0 - step(0.0, dot(jeQ, jeL))) * 2.0;
  float jeTh = atan(jeXY.y, jeXY.x);
  float jeIrisR = 0.742;
  float jePixel = clamp(length(fwidth(jeXY))*.4,.012,.205);
  float jePup = length(jeXY / max(uPupil, vec2(0.01)));
  float jePAA = min(.64,max(.083,jePixel*4.));
  jePup = 1.0 - smoothstep(1.0-jePAA,1.0+jePAA,jePup);
  jePup *= step(0.,jeAx);
  float jeT = clamp(jeRho / jeIrisR, 0.0, 1.0);
  float jeFib = jeN(vec2(jeTh * 38.0, jeRho * 6.0)) * 0.6 + jeN(vec2(jeTh * 90.0, jeRho * 14.0)) * 0.4;
  float jeCrypt = smoothstep(0.62, 0.8, jeN(vec2(jeTh * 9.0, jeRho * 18.0 + 3.0)));
  vec3 jeCol = mix(uIrisIn, uIrisOut, smoothstep(0.15, 0.95, jeT));
  jeCol *= 0.62 + 0.62 * jeFib;
  jeCol *= 1.0 - 0.45 * jeCrypt * smoothstep(0.3, 0.6, jeT);
  float jeCollar = 1.-smoothstep(0.,.1,abs(jeT-(length(uPupil)*.9/jeIrisR+.16)));
  jeCol += uIrisIn * 0.35 * jeCollar;
  jeCol += vec3(0.05, 0.035, 0.0) * step(0.86, jeN(vec2(jeTh * 23.0, jeRho * 31.0))) * (1.0 - jeT); // flecks
  jeCol *= 1.0 - 0.75 * smoothstep(0.72, 1.0, jeT); // the dark limbal ring
  vec3 jeSclera = uIrisOut * 0.18 + vec3(0.02, 0.014, 0.01);
  jeCol = mix(jeSclera, jeCol, 1.0 - smoothstep(jeIrisR-jePixel, jeIrisR+jePixel, jeRho));
  jeCol = mix(jeCol, vec3(0.004, 0.004, 0.006), jePup);
  // The upper rim casts a soft shadow on the cornea. A translucent
  // inner lid sweeps out from the beak during contact with the water.
  float jeShadow = 1.-smoothstep(.015,.43,jtUp-jeY);
  jeCol *= 1. - .5*jeShadow - .24*jeLine;
  float jeWaterline = jeX - (1.2 - 2.4*uFilm) - .23*jeY*jeY;
  float jeFilm = smoothstep(-.12,.08,jeWaterline)*uFilm;
  jeCol = mix(jeCol,vec3(.19,.21,.19)+jeCol*.34,jeFilm*.75);
  diffuseColor.rgb = mix(jeCol,jeLidCol,jtLid);
  diffuseColor.rgb += vec3(.014,.007,.003)*jtRim;`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
  roughnessFactor = mix(roughnessFactor, .84, jtLid);`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
  // Light can only return through an open pupil and towards the
  // illuminator. The cornea reflects a separate, off-axis highlight.
  vec3 jeRf = reflect(-jeV, normal);
  vec3 jeSun = normalize((viewMatrix * vec4(uLightDir, 0.0)).xyz);
  float jeBack = smoothstep(.935,.999,dot(jeSun,jeV)) * .035;
  vec3 jeLamps = vec3(0.);
  if(uNight > .01) {
    for (int i=0; i<4; i++) {
      vec4 light = uWarmCol[i];
      if(light.w <= 0.) continue;
      vec3 dir = uWarmPos[i] + vViewPosition;
      float d2 = dot(dir,dir);
      float fade = max(0.,1.-d2/(light.w*light.w));
      dir *= inversesqrt(max(d2,.000001));
      light.rgb *= fade*fade;
      jeBack += light.r * smoothstep(.957,.999,dot(jeV,dir)) * .105;
      jeLamps += light.rgb * pow(clamp(dot(jeRf,dir),0.,1.),260.) * .62;
    }
  }
  totalEmissiveRadiance = uShine * jeBack * smoothstep(.36,.91,dot(jeL,jeV)) *
    jePup * jeShow * (1.-jeFilm) * (1.-.64*jeShadow) * uNight;`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
  // A closed lid is stretched across the opening. It should catch the
  // same broad light as the cheek, even when the pupil moves underneath.
  normal = normalize(mix(normal, normalize(vOrbit), jtLid*.54));`,
      )
      .replace(
        '#include <lights_physical_fragment>',
        `#include <lights_physical_fragment>
  #ifdef USE_CLEARCOAT
  material.clearcoat *= jeShow;
  #endif`,
      )
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
  {
    // catchlights: the sun, sharp, and the bright sky above as a soft window on the top of the cornea,
    // so an eye in shade still glints; and the wet line of tears along the lids
    vec3 jeUpV = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
    float open = jeShow*(1.-.58*jeFilm);
    float day = 1.0 - uNight;
    float jeSpec = pow(max(dot(jeRf,jeSun),0.),520.);
    reflectedLight.directSpecular += (uLightColor * jeSpec * 1.24 + jeLamps) * open;
    // Skylight just catches the coloured iris under the upper lid.
    reflectedLight.indirectDiffuse += jeCol * vec3(.061,.081,.106) * uNight * open;
    // A small, cool reflection from the clear sky between the
    // treetops. Its location follows the view and the moon.
    vec3 jeGapDir = normalize(jeV + jeUpV*.54 + jeSun*.31);
    float jeDot = clamp(dot(jeRf,jeGapDir),0.,1.);
    float jeNightGlint = (.082*pow(jeDot,38.)+.37*pow(jeDot,372.)) * uNight;
    reflectedLight.indirectSpecular += uLightColor * open * jeNightGlint;
    // A small daylight reflection in the clear part of the cornea.
    // Widen it for sub-pixel eyes and conserve its brightness so it
    // neither sparkles in motion nor becomes a painted white dot.
    float spread=clamp(fwidth(jeDot)*1.45,.008,.11);
    float catchlight=(1.-smoothstep(0.,spread,1.-jeDot))*.008/spread;
    reflectedLight.indirectSpecular+=mix(vec3(.62,.74,.81),uSkyColor,.45)*catchlight*day*open;
    float win = smoothstep(.84,.96,dot(jeRf,jeUpV)) * smoothstep(-.5,0.,dot(jeRf,jeV-jeUpV*dot(jeV,jeUpV)));
    reflectedLight.indirectSpecular += uSkyColor * win * .38 * open * (.22+.78*day);
    float tear = jtRim*(.016+.055*pow(max(dot(jeRf,jeUpV),0.),4.));
    reflectedLight.indirectSpecular += min(uSkyColor+uLightColor*.14,vec3(1.6))*tear*open*(.22+.78*day);
  }`,
      );
  };
  const key = mat.customProgramCacheKey?.bind(mat);
  mat.customProgramCacheKey = () => (key ? key() : '') + '-jteye3';
  mat.needsUpdate = true;
}

export function eyeUniforms(id) {
  // Sampled socket colours avoid reading back five full skin textures on
  // the loading path. Wing and frill colours need not tint the eyelids.
  const s = EYES[id];
  return {
    uOpening: { value: new Vector2(...s.opening) },
    uFilm: { value: 0 },
    uEyeRot: { value: new Vector2() },
    uBlink: { value: 0 },
    uLidColor: { value: new Color(...s.lid) },
    uShine: { value: new Color(...s.shine) },
    uIrisIn: { value: new Color(...s.in) },
    uIrisOut: { value: new Color(...s.out) },
    uPupil: { value: new Vector2(s.pupil[0], s.pupil[1]) },
  };
}

// lids and eyeballs: blinks (now and then a double), drowsy and shut lids, quick small saccades that lean
// towards whatever the animal is watching
export function faceEyes(o, dt, rand, shut = 0) {
  const E = o.eyeU;
  if (!E || dt <= 0) return;
  const sp = EYES[o.sp.id];
  // A quicker downstroke, a short seal and a slower lift. Weight and
  // age affect the timing, even for animals resting side by side.
  o._blinkT = (o._blinkT ?? 1 + rand() * 4) - dt;
  if (o._blinkT <= 0) {
    o._blinkPh = 0;
    const again = rand() < 0.15;
    o._blinkT = again ? 0.35 : 2.5 + rand() * 5;
    o._blinkDuration = sp.blink * (again ? 0.84 : 0.875 + o._blinkT * 0.025) * (o.parent ? 0.87 : 1);
  }
  const dive = o.dive;
  const dip = dive && !dive.held && dive.leg === 1 ? dive.u : 0;
  E.uFilm.value = MathUtils.smoothstep(dip, 0.125, 0.313) * (1 - MathUtils.smoothstep(dip, 0.55, 0.76));
  let b = o._emerging > 0 ? Math.max(shut, MathUtils.smoothstep(o._emerging, 1.56, 2.44)) : shut;
  if (o._blinkPh !== undefined) {
    o._blinkPh += dt;
    const duration = o._blinkDuration || sp.blink;
    // Even at 24 fps a frame can span the whole closed portion.
    const p = MathUtils.clamp(0.38, (o._blinkPh - dt) / duration, o._blinkPh / duration);
    if (p >= 1) o._blinkPh = undefined;
    else b = Math.max(b, MathUtils.smoothstep(p, 0, 0.33) * (1 - MathUtils.smoothstep(p, 0.41, 1)) * (1 - E.uFilm.value));
  }
  E.uBlink.value += (b - E.uBlink.value) * Math.min(1, dt * (b > E.uBlink.value ? 52 : 21));
  o._sacT = (o._sacT ?? 0) - dt;
  if (o._sacT <= 0) {
    o._sacT = 0.3 + rand() * 2.2;
    o._eyeGoal = [
      MathUtils.clamp((rand() - 0.5) * 0.24 + (o._look?.yaw || 0) * 0.18, -0.22, 0.22),
      MathUtils.clamp((rand() - 0.5) * 0.12 - (o._look?.pitch || 0) * 0.3, -0.1, 0.1),
    ];
  }
  const g = o._eyeGoal || [0, 0],
    e = E.uEyeRot.value,
    k = Math.min(1, dt * 30);
  // During a change of focus, let the pupil lead the head, then center as the neck catches up.
  const gaze = o.flex || o;
  e.x += (MathUtils.clamp(g[0] * 0.56 + (gaze.eyeX || 0), -0.23, 0.23) - e.x) * k;
  e.y += (MathUtils.clamp(g[1] * 0.56 + (gaze.eyeY || 0), -0.12, 0.12) - e.y) * k;
  // the pupil opens in the dark and closes down in bright sun (slowly, as a real one does); wider for a
  // moment when startled or hunting
  const env = o.mod.ctx.modules.life?.env || {};
  const dark = Math.min(1, (env.night || 0) + (env.dusk || 0) * 0.5 + (o._inCave || 0)),
    want = Math.min(1, dark + (o.state === 'flee' || o.state === 'hunt' ? 0.45 : 0));
  o._pupil = (o._pupil ?? want) + (want - (o._pupil ?? want)) * Math.min(1, dt * 0.8);
  E.uPupil.value.set(MathUtils.lerp(sp.pupil[0], sp.pupil[2], o._pupil), MathUtils.lerp(sp.pupil[1], sp.pupil[3], o._pupil));
}
