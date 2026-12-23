uniform sampler2D uSpectra;
// D65 XYZ to linear display RGB. Signed values are kept until the spectra
// from all sources have been summed, then out-of-gamut values are mapped.
vec3 rgb(vec3 xyz){
  return mat3(3.2404542,-.9692660,.0556434,-1.5371385,1.8760108,-.2040259,-.4985314,.0415560,1.0572252)*xyz;
}
// Manual linear interpolation also works on phones that lack
// OES_texture_float_linear. All rows store uncompressed XYZ.
vec3 cie(float x,int row){
  #ifdef LINEAR_XYZ
  return textureLod(uSpectra,(vec2(x,float(row))+.5)/vec2(2048.,3.),0.).rgb;
  #else
  int i=int(floor(x));
  return mix(texelFetch(uSpectra,ivec2(i,row),0).rgb,
             texelFetch(uSpectra,ivec2(min(2047,i+1),row),0).rgb,fract(x));
  #endif
}
vec3 planck(float kelvin){
  float s=log(clamp(kelvin/400.,1.,12500.))/log(12500.);
  return cie(s*2047.,0);
}
vec3 balmer(float g){
  if(g<.0005 || g>=1.024)return vec3(0.);
  return cie(g*2000.-1.,2);
}
vec3 lineXYZ(float nm,float g){
  float l=nm/g;
  if(l<360. || l>830.)return vec3(0.);
  return cie(l-360.,1);
}
vec3 displayGamut(vec3 xyz) {
  vec3 c=rgb(xyz);
  float m=min(c.r,min(c.g,c.b));
  // Bring chromaticities outside the display triangle towards D65
  // while preserving luminance.
  if(m<0.)c=mix(vec3(xyz.y),c,.965*xyz.y/max(1.e-12,xyz.y-m));
  return max(c,0.);
}
