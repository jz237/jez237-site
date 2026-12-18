import { strata, relief, grain } from './strata.js';

const weather = `
uniform sampler2D uTerrainTex;
uniform sampler2D uGroundTex;
uniform vec2 uFieldMin, uFieldSize;
varying vec3 vJtRock;
varying vec2 vJtChip;
uniform sampler2D uJtTurf;
`;

export function stoneSurface(mat, ctx, { cave = false, trail = false } = {}) {
  // All dynamic fields already exist in the base scene. Share the uniforms
  // rather than uploading a second copy when the weather changes.
  const shade = !/[?&]ao=0/.test(location.search);
  mat.customProgramCacheKey = () =>
    'jurassic-ground-' + (trail ? 'trail' : cave ? 'den' : 'basalt') + (shade ? '-ao' : '');
  mat.onBeforeCompile = (sh) => {
    for (const key of ['uTerrainTex', 'uGroundTex', 'uFieldMin', 'uFieldSize']) sh.uniforms[key] = ctx.uniforms[key];
    if (trail) sh.uniforms.uJtTurf = ctx.uniforms.uJtTurf;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vJtRock;\nvarying vec2 vJtChip;')
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
      vec4 jtW=vec4(transformed,1.);
      vJtChip=vec2(0.);
      #ifdef USE_INSTANCING
        jtW=instanceMatrix*jtW;
        float chipSize=length(instanceMatrix[0].xyz);
        vJtChip=vec2(1.-smoothstep(.022,.051,chipSize),fract(dot(instanceMatrix[3].xz,vec2(36.47,21.37))));
      #endif
      vJtRock=(modelMatrix*jtW).xyz;`,
      );
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + weather + (trail ? grain : strata) + relief)
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
      vec3 jN=normalize(normal*mat3(viewMatrix));
      vec2 field=clamp((vJtRock.xz-uFieldMin)/uFieldSize,0.,1.);
      vec4 jtSoil = texture2D(uTerrainTex,field);
      vec4 jtCond = texture2D(uGroundTex,field);
      float jtHeight = vJtRock.y-jtSoil.x;
      float jtSnow=smoothstep(.03,.32,jtCond.x)*smoothstep(.24,.85,jN.y+.08);
      float jtHumid=clamp(max(jtSoil.y,jtSoil.z),0.,1.);
      float jtWet=clamp(jtCond.y*.96+jtHumid*(1.-smoothstep(.05,.24,jtHeight))*.71,0.,1.);
      float jtFine=1.-smoothstep(.003,.017,length(fwidth(vJtRock)));
      ${
        trail
          ? `
      vec4 ground=texture2D(uJtTurf,mat2(.81,-.586,.586,.81)*vJtRock.xz*1.66);
      float sand=ground.r-.506;
      float sand2=texture2D(uJtTurf,vJtRock.xz*.89+.32).r-.506;
      float mottled=jtGrit(vJtRock*23.);
      float loam=jtGrit(vJtRock*64.+vec3(.8,-.4,.2)*mottled);
      float chips=smoothstep(.112,.346,sand2+.41*sand)*jtFine;
      float sunken=smoothstep(.13,.26,-sand2-sand*.17)*jtFine;
      float chaff=ground.a*(1.-smoothstep(.55,.98,vColor.a)*.64);
      float jtHeightMap=(sand*.00042+sand2*.00069+chips*.00063+chaff*.00065-.00038*sunken)*jtFine;
      jtHeightMap+=(mottled-.5)*.0024+(loam-.5)*.00095;
      diffuseColor.rgb*=1.+jtFine*(sand*.5+sand2*.66)+.31*(mottled-.5)+.33*(loam-.5);
      diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.15,.11,.083),vec3(.38,.31,.24),loam),chips*.79);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.154,.084,.033)*(.7+ground.b),chaff);
      diffuseColor.rgb*=1.-.24*sunken;
      diffuseColor.a*=smoothstep(.14,.68,mottled+.29*loam+.47*sand2+.27*vColor.a-.11)*(1.-jtSnow);
      roughnessFactor=mix(.92,.51,jtWet);`
          : `
      JtStone jS=jtBasalt(vJtRock,jN,jtFine,jtHumid);
      float jtHeightMap=jS.relief;
      ${
        cave
          ? `
      float tone=clamp(dot(diffuseColor.rgb,vec3(.23,.65,.12))*1.72+.55,.65,1.23);
      diffuseColor.rgb=jS.pigment*tone*vec3(1.08,.99,.91)+diffuseColor.rgb*.108;
      `
          : `
      diffuseColor.rgb=jS.pigment*clamp(vColor.rgb*.54+.82,vec3(.81),vec3(1.24));
      // Small rounded pebbles pick up the colour of nearby silt.
      if (vJtChip.x>.001) {
        vec3 pebble=mix(vec3(.116,.082,.061),vec3(.325,.282,.223),vJtChip.y);
        pebble=mix(pebble,vec3(.157,.155,.138),smoothstep(.72,.98,fract(vJtChip.y*3.4)));
        diffuseColor.rgb=mix(diffuseColor.rgb,pebble*(.67+.76*vColor.rgb),vJtChip.x*.89);
        jtHeightMap*=1.-.89*vJtChip.x;
        float dust=jtGrit(vJtRock*387.);
        diffuseColor.rgb*=1.+vJtChip.x*jtFine*(.56*dust-.28);
      }
      `
      }
      roughnessFactor=mix(.84,.32,jtWet)*(1.-jS.moss)+jS.moss*(.98-.24*jtWet);`
      }
      diffuseColor.rgb*=1.-jtWet*.26;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.58,.63,.67),jtSnow);
      roughnessFactor=mix(roughnessFactor,.74,jtSnow);
      normal=normalize(mat3(viewMatrix)*jtRaised(vJtRock,jN,jtHeightMap*(1.-jtSnow*.86)));`,
      );
    if (shade && !trail)
      sh.fragmentShader = sh.fragmentShader.replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
      float jtAo=mix(.51,1.,smoothstep(-.006,.064,jtHeight))*(1.-.36*max(0.,-jN.y));
      reflectedLight.indirectDiffuse*=jtAo;
      reflectedLight.directDiffuse*=mix(1.,jtAo,.43);`,
      );
  };
  return mat;
}
