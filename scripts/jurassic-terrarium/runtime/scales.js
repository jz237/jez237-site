// Cell distances and slopes in the undeformed skin. A two-pixel screen
// difference turns the edges of close-up scales into little right angles.
// Instead use the directions to the two nearest centres for the gradient
// at the actual fragment, then project that gradient onto the skin.
export const cells = `
vec3 jtSeed(vec3 x) {
  vec3 p=fract(x*vec3(.1031,.11369,.13787));
  p+=dot(p,p.yzx+31.41);
  return fract((p.xxy+p.yxx)*p.zyx);
}

struct JtCell {float distanceToCentre; float edge; float tone; vec3 inward; vec3 across;};
JtCell jtCells(vec3 x) {
  vec3 p=floor(x), f=fract(x);
  vec3 a=vec3(0.), b=vec3(0.);
  float first=9., second=9., tone=0.;
  for(int k=-1;k<=1;k++) for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){
    vec3 key=vec3(float(i),float(j),float(k));
    vec3 seed=jtSeed(p+key);
    vec3 r=key+.13+seed*.74-f;
    float d=dot(r,r);
    if(d<first){
      second=first; b=a;
      first=d; a=r;
      tone=fract(dot(seed,vec3(2.821,3.174,1.823)));
    } else if (d<second){second=d; b=r;}
  }
  first=sqrt(max(1.e-8,first));
  second=sqrt(max(1.e-8,second));
  a/=first;
  return JtCell(first,second-first,tone,a,a-b/second);
}
`;

export function scaleRelief(membrane) {
  return `
  {
    // A slanted lattice and a gentle warp break up rows on the snout.
    vec3 surface = mat3(0.,.8,.6,-.8,.36,-.48,-.6,-.48,.64)*vLocal;
    vec3 uvw=surface*uScales.x+vec3(.57,.31,-.52)*(jtN-.5);
    vec3 du=dFdx(uvw), dv=dFdy(uvw);
    vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition);
    float px=max(length(du),length(dv));
    float see=(1.-smoothstep(.074,.212,px))*(1.-jtKeratin)*(1.-.66*jtLidBand);
    see*=1.-(uKind==4?.53:.19)*jtFace;
    if(uKind==2 || uKind==3) see*=1.-.93*jtDisplay;
    ${membrane ? 'see*=.64-.61*smoothstep(.43,.73,vLocal.y);' : ''}
    see*=1.-max(jtSnowM*.93,jtMud*.69);
    vec2 dH=vec2(0.);
    if(see>.009 && uScaleH>0.) {
      JtCell c=jtCells(uvw);
      float width=.195+.84*px;
      float t=clamp(c.edge/width,0.,1.);
      float dome=t*t*(3.-2.*t);
      float slope=6.*t*(1.-t)/width;
      float centre=(1.-.46*c.distanceToCentre)*(.85+.23*c.tone);
      vec3 grad=c.across*(slope*centre)+c.inward*(.46*dome);
      float h=dome*centre;
      float crev=1.-dome;
      float tone=c.tone-.5;
      if(uScales.z>0.){
        // Scattered raised buttons merge into the smaller background scales.
        float ratio=uScales.y/uScales.x;
        JtCell k=jtCells(uvw*ratio+vec3(3.17,-8.6,11.2));
        float on=step(1.-uScales.z,k.tone)*smoothstep(-.2,.5,jtUpF);
        float s=clamp((.51-k.distanceToCentre)/.49,0.,1.);
        float button=on*s*s*(3.-2.*s);
        float roundSlope=on*6.*s*(1.-s)/.49;
        grad=grad*(1.-.84*button)+k.inward*(1.62-.84*h)*ratio*roundSlope;
        h=mix(h,1.62+.16*h,button);
        crev=max(crev*(1.-button),on*(1.-smoothstep(.01,.085,abs(k.distanceToCentre-.47)))*.59);
        tone=mix(tone,.24,button);
      }
      if(uScales.w>0. && jtPass>.3) {
        float plate=smoothstep(.31,.72,jtPass);
        float g=jtNoise(vLocal*9.+vec3(0.,jtNoise(vLocal*4.)*2.,0.));
        float groove=(1.-smoothstep(0.,.08,abs(g-.5)))*smoothstep(.3,.6,vThin)*uScales.w;
        grad*=1.-.7*plate;
        h=h*(1.-.6*plate)-groove*.87;
        crev=max(crev*(1.-.6*plate),groove*.82);
      }
      ${membrane ? `
      float body=1.-smoothstep(.1,.35,vThin);
      grad*=body;
      h*=body;
      crev*=body;
      tone*=body;
      `:''}
      dH=vec2(dot(grad,du),dot(grad,dv))*uScaleH*see;
      diffuseColor.rgb*=1.+see*(.064*h-.115*crev+.135*tone);
      roughnessFactor=clamp(roughnessFactor+see*(crev*.095-h*.045),.03,1.);
    }
    // Fold shadows move with the neck even when the fine scales are
    // smaller than a pixel. Differentiate before the divergent branch.
    dH-=vec2(dFdx(jtValley),dFdy(jtValley))*jtCr*uScaleH*(uKind==4?5.6:2.9);
    if(see>.009 || jtCr>.001) {
      vec3 r1=cross(sy,normal), r2=cross(normal,sx);
      float det=dot(sx,r1)*faceDirection;
      vec3 relief=sign(det)*(dH.x*r1+dH.y*r2)/max(1.e-10,abs(det));
      normal=normalize(normal-relief*inversesqrt(1.+dot(relief,relief)*4.1));
    }
  }`;
}
