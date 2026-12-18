// The original landscape batches every shrub, branch and canopy into
// two meshes. Share the field camera's sight lines with those materials.
// Leave the shadow pass intact, just as for the fern and cycad layers.
export function clearWoodland(ctx, flora) {
  const forest = ctx.modules.vegetation?.forest;
  if (!forest) return;
  for (const mesh of [forest.bark, forest.foliage]) {
    const mat = mesh.material,
      leaf = mesh === forest.foliage;
    const base = mat.onBeforeCompile.bind(mat),
      key = mat.customProgramCacheKey();
    mat.onBeforeCompile = (shader, renderer) => {
      base(shader, renderer);
      shader.uniforms.uViewClear = flora.viewClear;
      shader.uniforms.uHeadClear = flora.headClear;
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform vec4 uViewClear;
          uniform vec4 uHeadClear;
          varying float vJtKeep;`,
        )
        .replace(
          'vVegWorld = transformed;',
          `vVegWorld = transformed;
          vJtKeep = 1.;
          if(uViewClear.w>.001){
            vec3 root = aTree.xyz - cameraPosition;
            for(int i=0;i<2;i++){
              vec4 target = i==0?uViewClear:uHeadClear;
              if(target.w<=.001)continue;
              vec3 look = target.xyz - cameraPosition;
              float t = dot(root.xz,look.xz) / max(.001,dot(look.xz,look.xz));
              if(t>-.07 && t<1. && root.y<look.y*t+.15 && root.y+aTree.w>look.y*t-.24){
                float r = max(.19,target.w) * clamp(t+.28,.3,1.);
                float gap = length(root.xz-t*look.xz);
                float block = (1.-smoothstep(.55,1.12,gap/r))*(1.-smoothstep(.85,1.,t));
                vJtKeep *= 1.-block;
              }
            }
          }`,
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          varying float vJtKeep;
          uniform vec4 uViewClear;
          uniform vec4 uHeadClear;`,
        )
        .replace(
          '#include <alphatest_fragment>',
          `
          if(uViewClear.w>.001) {
            vec3 df=vVegWorld-cameraPosition;
            float len=min(length(uViewClear.xyz-cameraPosition),2.);
            float keep=vJtKeep*smoothstep(.11*len,.3*len,length(df));
            for(int i=0;i<2;i++){
              vec4 target=i==0?uViewClear:uHeadClear;
              if(target.w<=.001)continue;
              vec3 ray=target.xyz-cameraPosition;
              float t=dot(df,ray)/max(.001,dot(ray,ray));
              float gap=length(df-t*ray)/(target.w*clamp(t+.29,.32,1.));
              keep*=mix(smoothstep(.47,1.,gap),1.,smoothstep(.92,1.045,t));
            }
            ${leaf ? 'diffuseColor.a*=keep;' : 'if(keep<fract(52.982 * fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))) discard;'}
          }
          #include <alphatest_fragment>`,
        );
    };
    mat.customProgramCacheKey = () => key + '-jt-view';
    mat.needsUpdate = true;
  }
}
