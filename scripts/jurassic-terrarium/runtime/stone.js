import { strata, relief, grain } from './strata.js';

const weather = `
uniform sampler2D uTerrainTex;
uniform sampler2D uGroundTex;
uniform vec2 uFieldMin, uFieldSize;
varying vec3 vJtRock;
`;

export function stoneSurface(mat, ctx, { cave = false, trail = false } = {}) {
  // All dynamic fields already exist in the base scene. Share the uniforms
  // rather than uploading a second copy when the weather changes.
  const shade = !/[?&]ao=0/.test(location.search);
  mat.customProgramCacheKey = () => 'jurassic-ground-' + (trail ? 'trail' : cave ? 'den' : 'basalt') + (shade ? '-ao' : '');
  mat.onBeforeCompile = (sh) => {
    for (const key of ['uTerrainTex', 'uGroundTex', 'uFieldMin', 'uFieldSize']) sh.uniforms[key] = ctx.uniforms[key];
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vJtRock;').replace(
      '#include <worldpos_vertex>',
      `#include <worldpos_vertex>
      vec4 jtW=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        jtW=instanceMatrix*jtW;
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
      float sand=jtGrit(vJtRock*vec3(92.,3.,108.));
      float sand2=jtGrit(vJtRock*247.);
      float mottled=jtGrit(vJtRock*23.);
      float jtHeightMap=((sand-.5)*.0016+(sand2-.5)*.00094)*jtFine+(mottled-.5)*.003;
      diffuseColor.rgb*=.68+.58*sand+.34*(sand2-.5)*jtFine+.45*(mottled-.5);
      diffuseColor.a*=smoothstep(.14,.66,mottled+.37*sand+.27*vColor.a-.13)*(1.-jtSnow);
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
