// Project microstructure across the flank and over both edges without
// a seam where the pattern turns towards the head or the belly.
export const nacre=/*glsl*/`
varying vec3 bodyX,bodyY,skinN;
vec3 detail(vec3 p,float freq){
 vec3 a=abs(skinN);
 a=a*a;a=a*a;
 a/=max(.0001,a.x+a.y+a.z);
 vec2 phase=vec2(variant*.723,kind*.228);
 return a.x*texture2D(stone,p.zy*freq+phase).rgb+
        a.y*texture2D(stone,p.xz*freq-phase).rgb+
        a.z*texture2D(stone,p.xy*freq+phase.yx).rgb-.5;
}
`;
