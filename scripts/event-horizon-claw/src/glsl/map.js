// Reading the traced ray map: smooth interpolation where the light is smooth, a fresh trace where it is not.
export const mapGLSL = /* glsl */ `
struct Ray { vec3 d; uint tag; vec4 h[3]; vec2 e[3]; };   // h: entry x,y,delay ; e: exit offset
`;
export const camGLSL = /* glsl */ `
uniform mat3 uCam; uniform vec2 uRes, uTan, uJit;   // uCam: view (right, up, back) -> (inward, up, spinward)
vec3 localDir(vec2 px){ vec2 q=(px*2.-uRes)/uRes*uTan; return normalize(uCam*vec3(q,-1.)); }
float gInf(vec3 n){ return -1./(uU.x-n.x*uE1.x-n.y*uE2.x-n.z*uE3.x); }
float spinL(vec3 n){ vec3 p=uU.yzw-n.x*uE1.yzw-n.y*uE2.yzw-n.z*uE3.yzw; return uX.x*p.y-uX.y*p.x; }
`;
