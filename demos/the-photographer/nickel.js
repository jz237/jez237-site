// Convex fittings seen from *inside* the room. The band in the front is the
// west pavement; turn the corner of the urn and see the lamps over the cups.
import * as T from 'three';
export function nickel(cupboard,street){
 const m=new T.MeshPhongMaterial({map:cupboard,vertexColors:true,shininess:93,specular:0x634935});
 m.onBeforeCompile=s=>{
  s.uniforms.west={value:street};
  s.fragmentShader='uniform sampler2D west;\n'+s.fragmentShader
   .replace('#include <map_fragment>','')
   .replace('#include <opaque_fragment>',`
    vec3 q=(vec4(vViewPosition,0.)*viewMatrix).xyz;
    vec3 v=normalize(q);
    q=cameraPosition-q;
    vec3 n=normalize((vec4(normal,0.)*viewMatrix).xyz);
    vec3 r=reflect(-v,n);
    float az=atan(r.x,r.z+.00001)/6.28318;
    float brush=.5+.5*sin(2311.*q.y+cos(172.*q.x+q.z*23.));
    brush=mix(brush,.5,smoothstep(.001,.005,fwidth(q.y)));
    float pitch=r.y+.048*(q.y-1.725)+.002*(brush-.5);
    float angle=abs(fract(az+.084)*2.-1.);
    vec2 rack=vec2(angle,.412+pitch*1.41);
    vec3 faces=texture2D(map,clamp(rack,.005,.994)).rgb;
    float dark=smoothstep(.19,.26,r.x);
    vec3 metal=faces*vec3(.87,.908,.994)*(.65+.48*dark);
    float pane=(1.-smoothstep(.774,.873,abs(r.z)))*smoothstep(.09,.33,-r.x);
    float dist=(11.45+q.x)/max(.13,-r.x);
    vec2 seen=q.zy+dist*vec2(r.z,pitch);
    vec2 uvWest=vec2((16.-seen.x)/112.,seen.y/24.);
    vec3 stone=texture2D(west,vec2(clamp(uvWest.x,.01,.99),.5*clamp(uvWest.y,.004,.996))).rgb;
    vec3 sky=mix(vec3(.89,.838,.68),vec3(.31,.58,.88),smoothstep(.151,.88,pitch));
    vec3 outside=mix(stone+.092,sky,smoothstep(.33,.64,pitch));
    float mullion=smoothstep(.006,.041,abs(fract(2.694*r.z+.63)-.5));
    outside=mix(vec3(.038,.029,.022),outside,mullion);
    metal=mix(metal,outside*1.32,pane*smoothstep(-.33,-.21,pitch));
    float band=.014*sin(3.*az);
    metal=mix(metal,vec3(.249,.028,.016),smoothstep(-.156,-.014,-pitch-.178)*
      (1.-smoothstep(.193,.28,-pitch))*smoothstep(-.164,.16,-r.z));
    metal=mix(metal,vec3(.226,.187,.139),smoothstep(.326+band,.739+band,-pitch));
    metal+=vec3(.312,.388,.501)*(.049+.741*pow(1.-max(.0,dot(v,n)),3.14));
    float overhead=pow(max(.0,dot(r,normalize(vec3(.36,.56,.42)))),59.);
    float sun=pow(max(.0,dot(r,normalize(vec3(-.521,.369,-.332)))),116.);
    metal+=vec3(1.,.831,.526)*overhead*2.31+vec3(1.,.94,.79)*sun*2.1;
    metal*=.864+.17*brush;
    outgoingLight=.118*outgoingLight+diffuseColor.rgb*(.85*metal+.009);
    #include <opaque_fragment>`)
 };
 return m
}
