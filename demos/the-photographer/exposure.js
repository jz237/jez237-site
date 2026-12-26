// Two optical dissolves. The first samples the *same* torn print as the desk.
// The second exposes the vanishing point first; the high ridges dissolve last.
export const exposureUniforms=`
uniform sampler2D macroMap,printMap;
uniform vec2 paperCoverage,paperCenter;
uniform float clock;
`;
export const paperExposure=`
 if(macro>0.){
  vec2 coord=(uv-.5)*paperCoverage;
  vec2 image=paperCenter+coord;
  float magnify=smoothstep(5.76,7.44,clock);
  float dust=texture2D(paper,coord*16.8+.56).r;
  float fibre=texture2D(paper,coord*4.27+.21).r;
  float grain=noise(image*vec2(7048.,5034.));
  vec2 chroma=vec2(fibre-.754,dust-.754);
  vec3 negative=texture2D(printMap,image+chroma*vec2(.002,.003)*magnify).rgb;
  float ag=dot(negative,vec3(.29,.54,.17));
  // Silver clusters extend farther into shadow than highlight.
  float specks=smoothstep(.16,.44,grain*.5+fibre*.32+dust*.18-.21*(1.-ag));
  float enamel=mix(ag,.11+.75*specks,.59*magnify);
  negative+=vec3(.98,.92,.79)*(enamel-ag+(dust-.75)*magnify*.24);
  vec2 r=uv-.5;
  float dissolve=smoothstep(6.42,7.64,clock+.24*specks-.64*dot(r,r)+.19*(fibre-.7));
  col=mix(negative,col,dissolve);
 }
`;
export const throughValley=`
 float weight=0.;
 vec3 c;
 if(macro<1.)c=soften(uv);
 if(macro>0.){
  vec3 landscape=texture2D(macroMap,uv).rgb;
  float center=length((uv-.5)*vec2(1.2,.91));
  float bleach=smoothstep(.33,.72,luma(landscape));
  float edgeMask=clouds(uv*7.)*.27+bleach*.19-.72*center;
  float emerging=smoothstep(8.94,10.47,clock+edgeMask);
  weight=1.-emerging;
  if(macro==1.){c=landscape;weight=1.;}
  else c=mix(landscape,c,emerging);
 }
`;
