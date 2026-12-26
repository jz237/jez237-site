// The actual coarse weave and folded seam are on the master. Project
// the stitches separately to keep subpixel piping quiet down the block.
export function duckWeave(s){
 s.fragmentShader=`
 float twine(float d,float r,float w){
  return clamp(min(2.*r,r+.5*w-abs(d))/w,0.,1.);
 }
 `+s.fragmentShader.replace('#include <map_fragment>','').replace('#include <color_fragment>',`
  vec2 uv=vMapUv;
  float across=fract(uv.x);
  float roll=min(uv.y,1.)*5.83+max(0.,uv.y-1.);
  vec2 size=max(fwidth(uv),vec2(.00018));
  float run=max(.00025,fwidth(roll));
  float grain=texture2D(map,vec2(uv.x,roll+.057*uv.x)).r-.525;
  float lap=twine(across-.979,.015,size.x);
  float seam=twine(across-.955,.0038,size.x);
  float finish=twine(uv.y-1.951,.031,size.y);
  float braid=twine(uv.y-1.887,.0056,size.y);
  float dye=.937+.81*grain-.128*lap;
  vec3 cotton=vColor.rgb;
  float sun=.018+.019*sin(uv.x*1.62+.68*uv.y)+.036*smoothstep(.89,1.25,uv.y);
  cotton=mix(cotton,vec3(.89,.769,.534),sun);
  float knot=.67+.326*sin(roll*224.)*(1.-smoothstep(.006,.03,run));
  float join=twine(uv.y-1.923,.0045,size.y);
  float gold=.357*lap+.901*knot*seam+.626*finish+.918*braid;
  cotton=mix(cotton,vec3(.64,.389,.169),clamp(gold,0.,1.));
  cotton*=1.-join*.281;
  float edge=twine(uv.y-1.964,.0048,size.y)*(.64+.3*sin(uv.x*176.)*(1.-smoothstep(.008,.04,size.x)));
  cotton=mix(cotton,vec3(.97,.75,.452),edge);
  // Brass washers on the stitched turn, with a punched dark center.
  vec2 q=vec2(mod(uv.x,3.)-1.54,(uv.y-1.185)*1.28);
  float r=length(q),aa=max(size.x,.92*size.y);
  float rim=twine(r-.026,.0085,aa);
  float hole=1.-smoothstep(.015-aa*.5,.016+aa*.5,r);
  float glint=clamp(.75+q.x*8.+q.y*14.,.32,1.44);
  cotton=mix(cotton,vec3(.039,.019,.014),hole*min(1.,.036/aa));
  cotton=mix(cotton,vec3(.726,.352,.091),rim*min(1.,glint));
  diffuseColor.rgb*=cotton*dye;
 `)
}
