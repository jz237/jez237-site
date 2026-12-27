import * as T from 'three'

// Resolve individual corneal lenses in the frame of the eye. Ribs and the
// point reflected by each lens rotate with the head. Let the pattern merge
// back into its average at the normal window-box distance.
export function compound(w){
  const m=new T.MeshStandardMaterial({color:'#15151a',roughness:.25,metalness:.216})
  w.lookout.glazed.push(m)
  m.customProgramCacheKey=()=> 'bee lenses'
  m.onBeforeCompile=s=>{
    s.uniforms.coastProbe=w.lookout.reflection
    s.uniforms.survey=w.lookout.channel[3]
    s.vertexShader='varying vec2 ommatidia;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      ommatidia=uv;`)
    s.fragmentShader='uniform samplerCube coastProbe; uniform float survey; varying vec2 ommatidia;\n'+s.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 p=ommatidia*vec2(144.,89.);
        p.y+=.21*sin(p.x*.246)+.096*cos(p.y*.281);
        p.x+=.76*sin(p.y*.094)+.22*sin(p.y*.32);
        vec2 stepSize=vec2(1.,1.7320508);
        vec2 a=mod(p,stepSize)-.5*stepSize;
        vec2 b=mod(p-.5*stepSize,stepSize)-.5*stepSize;
        vec2 facet=dot(a,a)<dot(b,b)?a:b;
        vec2 seed=p-facet;
        vec3 q=fract(seed.xyx*vec3(.1031,.11369,.13787));
        q+=dot(q,q.yzx+19.19);
        q=fract((q.xxy+q.yzz)*q.zyx);
        float pitch=max(length(dFdx(p)),length(dFdy(p)));
        float coverage=1.-smoothstep(.21,.87,pitch);
        float wall=max(abs(facet.x),dot(abs(facet),vec2(.5,.8660254)));
        float cap=1.-smoothstep(.427-pitch*.21,.514+pitch*.21,wall);
        float corona=smoothstep(.297,.471,wall)*cap;
        float cell=clamp(1.-dot(facet,facet)*4.,0.,1.);
        vec3 tint=mix(vec3(.004,.013,.016),vec3(.034,.016,.007),q.y);
        diffuseColor.rgb+=mix(vec3(.0073,.009,.0094),tint*(.46+.71*cell+.31*q.x)*cap,coverage);
        diffuseColor.rgb*=1.-coverage*.783*(1.-cap);`)
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec3 cdx=-dFdx(vViewPosition),cdy=-dFdy(vViewPosition);
        vec2 ux=dFdx(ommatidia),uy=dFdy(ommatidia);
        float signUV=sign(ux.x*uy.y-ux.y*uy.x);
        vec3 east=normalize(cdx*uy.y-cdy*ux.y)*signUV;
        vec3 north=normalize(cdy*ux.x-cdx*uy.x)*signUV;
        vec2 slope=(facet*(.224+.179*pow(wall*2.,4.))+.036*(q.xz-.5))*coverage;
        vec3 whole=normal;
        normal=normalize(normal+east*slope.x+north*slope.y);
        roughnessFactor=mix(.224,.193+.068*q.z-.066*cell,coverage);`)
      .replace('#include <emissivemap_fragment>',`
        #include <emissivemap_fragment>
        vec3 look=normalize(vViewPosition);
        vec3 insectRay=inverseTransformDirection(reflect(-look,normal),viewMatrix);
        vec3 vista=textureLod(coastProbe,insectRay,1.07+q.z*1.41).rgb;
        float angle=1.-clamp(dot(look,whole),0.,1.);
        vec3 cuticle=.5+.5*cos(vec3(1.8,3.9,5.1)+angle*23.+q.x*.633);
        vec3 sheen=vec3(.084,.437,.569)+cuticle*vec3(.559,.372,.495);
        totalEmissiveRadiance+=sheen*(.009+.018*corona*coverage+pow(angle,3.)*.035);
        totalEmissiveRadiance+=vista*survey*(.062+.244*pow(angle,4.))*mix(.964,cap,coverage);
        float glint=dot(normal,normalize(look+vec3(-.41,.74,.61)));
        totalEmissiveRadiance+=vec3(1.,.866,.611)*(.134*pow(max(0.,glint),72.)+
          (1.+1.66*q.z)*pow(max(0.,glint),1427.))*cap;`)
  }
  return m
}
