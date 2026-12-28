// Light that really falls. A room can have one light of its own shape, worked out for every pixel you see: the stone, the plants, the machines and the ship's prey are all lit by it with
// their own colour and roughness. after: more GLSL, once c holds that light. light: GLSL that fills L (toward the light) and E (its strength and colour) for the place P with the normal N.
export const flood = (K, key, light, { uniforms = {}, uniformsGLSL = '', head = '', after = '' } = {}) => K.mat('flood-' + key, () => { const { THREE: T, gfx } = K; return gfx.fxMaterial({
  name: 'lm-flood-' + key, side: T.BackSide, depthTest: false, uniformsGLSL: 'uniform sampler2D tG0,tG1;uniform float uFogD;' + uniformsGLSL, uniforms: { tG0: gfx.U.tG0, tG1: gfx.U.tG1, ...uniforms }, head,
  fragment: /* glsl */`
float dist=sceneDist(suv);if(dist<2.2||dist>400.)discard;vec3 P=uEye-V*dist;vec4 ga=texture(tG0,suv),gb=texture(tG1,suv);vec3 al=ga.rgb*ga.rgb,N=octD(gb.xy),L=vec3(0.,1.,0.),E=vec3(0.);float M=ga.a,R=gb.z,ss=gb.w*.6;
{ ${light} }
float nl=dot(N,L),dl=sat((nl+ss)/((1.+ss)*(1.+ss)));vec3 H=normalize(V+L);float a2=max(R*R,.02);a2*=a2;float nh=sat(dot(N,H)),q=nh*nh*(a2-1.)+1.;vec3 F=mix(vec3(.04),al,M);
c=vec4(E*(al*(1.-M)*dl*.318+F*min(a2/(3.14*q*q+1e-5)*.25,6.)*sat(nl))*exp(-uFogD*dist),0.);${after}` }); });
export const floodMesh = (K, m, x, y, z, rx, ry = rx, rz = rx) => { const q = K.mesh(new K.THREE.SphereGeometry(1, 28, 16), m, { fx: true }); q.position.set(x, y, z); q.scale.set(rx, ry, rz); q.renderOrder = -5; return q; };
