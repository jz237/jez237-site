import {mat} from './batch.js';

// The photographic elevation still carries colour, dirt and relief. At
// hand-lens scale resolve the lime joints and pores of the dressed stone.
// One metre of masonry contains the same number of courses at any zoom.
const cutStone=new Set(['bank','jeweler','cinema','cleaners','post']);
export function courses(name,photo,paper,line){
 const wall=mat(photo);
 const brick=!cutStone.has(name);
 wall.onBeforeCompile=s=>{
  s.uniforms.honing={value:paper};
  s.uniforms.limeH={value:line+.15};
  s.uniforms.joint={value:brick?(name==='diner'?.59:.98):0};
  s.vertexShader='varying vec3 wallAt;\n'+s.vertexShader
    .replace('#include <begin_vertex>','#include <begin_vertex>\nwallAt=position;');
  s.fragmentShader='varying vec3 wallAt;uniform sampler2D honing;uniform float limeH,joint;\n'+s.fragmentShader
   .replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 cell=wallAt.zy*vec2(.9346,1.0936);
    float reach=1.-smoothstep(.007,.023,max(fwidth(cell.x),fwidth(cell.y)));
    float face=smoothstep(limeH+.08,limeH+.27,wallAt.y);
    vec3 score=texture2D(honing,cell).rgb-vec3(.497,.502,.502);
    float pores=score.g+score.b*.45;
    float valueAt=dot(diffuseColor.rgb,vec3(.28,.59,.13));
    float amount=face*reach*smoothstep(.022,.09,valueAt);
    float grit=mix(pores*1.51,.83*score.r+.46*pores,joint);
    diffuseColor.rgb*=1.+grit*amount;
    diffuseColor.rgb+=amount*joint*max(.0,score.r-.097)*.083;
   `)
 };
 return wall
}
