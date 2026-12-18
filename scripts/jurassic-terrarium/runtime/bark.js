import { grain, relief } from './strata.js';

// Coordinates follow the trunk and branches as they bend in the wind.
// The same scale is used on the planted trees and forest-floor timber.
export const bark =
  grain +
  relief +
  `
vec3 jtBark(vec3 p, float fine, float ground, inout float height){
  float scale=jtGrit(p*vec3(1.4,.46,1.4));
  float drape=jtGrit(p*vec3(2.5,1.25,2.5)+.54*scale);
  float fibre=jtGrit(p*vec3(5.8,1.41,5.8)+scale+vec3(.42,0.,.62)*drape);
  float hair=jtGrit(p*vec3(16.,4.,16.)+drape);
  float chip=jtGrit(p*22.);
  float channel=1.-smoothstep(.23,.51,.55*fibre+.32*scale+.13*hair);
  float twist=jtGrit(p*vec3(2.2,3.5,2.2)+.7*fibre);
  float fleck=(.68*chip+.32*hair-.5)*fine;
  float moss=smoothstep(.49,.79,.51*twist+.34*scale+channel*.14+ground*.21+fleck*.39);
  float lichen=smoothstep(.72,.813,.53*drape+.45*twist+fleck*.42+.053);
  float value=1.1+.74*(fibre-.5)-.62*channel+fine*(.62*(hair-.5)+.58*fleck);
  vec3 tone=vec3(1.,.99,.92)*value;
  tone=mix(tone,vec3(1.32,1.69,1.61),lichen*.69);
  height=fine*(.0028*(fibre-.5)-.0026*channel+.0013*(hair-.5)+.0007*fleck+.0021*moss);
  return mix(tone,vec3(.48,1.36,.53)*(.95+.68*fleck+.52*(drape-.5)),moss*.89);
}
`;

// The depth material must treat the trunk as solid. Otherwise its shadow
// would have holes corresponding to unrelated leaf silhouettes in the atlas.
export function barkDepth(sh) {
  sh.vertexShader = sh.vertexShader
    .replace('#include <common>', '#include <common>\nvarying float vWood;')
    .replace('#include <project_vertex>', 'vWood=aTrunk;\n#include <project_vertex>');
  sh.fragmentShader = sh.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying float vWood;')
    .replace('#include <map_fragment>', 'if(vWood < .5){\n#include <map_fragment>\n}');
}

export function barkSurface(sh) {
  sh.fragmentShader = sh.fragmentShader
    .replace('#include <common>', '#include <common>\n' + bark)
    .replace(
      '// jtTrunk',
      `
    float angle=vMapUv.x*6.2831853;
    vec3 grainSpace=vec3(cos(angle),vMapUv.y*31.,sin(angle))+vRoot*2.11;
    float detail=1.-smoothstep(.9,3.8,length(cameraPosition-vFWorld));
    float ground=1.-smoothstep(.025,.26,vFWorld.y-vRoot.y);
    diffuseColor.rgb *= jtBark(grainSpace,detail,ground,barkRise);
  `,
    )
    .replace(
      '#include <normal_fragment_maps>',
      `
    #include <normal_fragment_maps>
    vec3 raised=jtRaised(vFWorld,normalize(normal*mat3(viewMatrix)),barkRise);
    if(vTrunk>.5) normal=normalize(mat3(viewMatrix)*raised);
  `,
    );
}

// Single draw per group for irregular timber, growth rings, moss and small
// bracket fungi. Each part identifies its layer in the combined geometry.
export function timberSurface(material, horizontal) {
  material.customProgramCacheKey = () => (horizontal ? 'jt-logs' : 'jt-stumps');
  material.onBeforeCompile = (sh) => {
    const vary = 'varying vec3 jtLocal;\nvarying vec3 jtWoodWorld;\nvarying float jtLayer;\n';
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float layer;\n' + vary)
      .replace(
        '#include <project_vertex>',
        `
        jtLocal = ${horizontal ? 'transformed.yxz' : 'transformed'};
        jtLayer=layer;
        jtWoodWorld=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
        #include <project_vertex>
      `,
      );
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + vary + bark)
      .replace(
        '#include <color_fragment>',
        `
        #include <color_fragment>
        float detail=1.-smoothstep(.8,3.5,length(cameraPosition-jtWoodWorld));
        vec3 q=jtLocal*vec3(18.5,20.,18.5);
        float high=0.;
        float coarse=jtGrit(q*3.1);
        float patina=jtGrit(q*13.4);
        float flake=(jtGrit(q*32.5)-.5)*detail;
        if(jtLayer<.5){
          float growth=${horizontal ? 'smoothstep(-.027,.067,jtLocal.x)' : '1.-smoothstep(.015,.084,jtLocal.y)'};
          diffuseColor.rgb*=jtBark(q,detail,growth*.78,high);
          diffuseColor.rgb*=1.46+coarse*.43+.53*flake;
          float green=smoothstep(.58,.78,coarse*.5+patina*.20+growth*.38+flake*.17);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.081,.136,.018)*(.66+patina*.46+flake),green*.8);
        }else if(jtLayer<1.5){
          vec2 core=jtLocal.xz+vec2(.002,.003);
          float r=length(core)+.002*(coarse-.5)+.001*(patina-.5);
          float ring=cos(r*1260.+.3*flake);
          float ray=abs(sin(atan(core.x,core.y)*3.+coarse*.65));
          float split=(1.-smoothstep(.013,.086,ray))*smoothstep(.018,.052,r);
          float shade=(1.4+ring*.26+flake*.45+patina*.34)*(1.-.75*split);
          diffuseColor.rgb*=shade*vec3(1.27,1.05,.89);
          high=detail*(.00024*ring-.0016*split+.00064*flake);
        }else if(jtLayer<2.5){
          diffuseColor.rgb=vec3(.107,.159,.027)*max(.21,.33+coarse*.65+patina*.69+flake*1.08);
          high=detail*(.0045*coarse+.0021*patina+.0017*flake);
        }else{
          float band=sin(${horizontal ? 'jtLocal.x' : 'jtLocal.y'}*930.+coarse*3.+patina);
          diffuseColor.rgb*=vec3(1.,1.08,1.21)*(1.32+band*.42+patina*.33+.52*flake);
          high=detail*(.00031*band+.00065*flake);
        }
      `,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `
        #include <normal_fragment_maps>
        normal=normalize(mat3(viewMatrix)*jtRaised(jtWoodWorld,normalize(normal*mat3(viewMatrix)),high));
      `,
      );
  };
  return material;
}
