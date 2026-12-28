// The Mirror Stair: how the rock is shaped, what covers it, what grows there. No three.js in this file: the rock worker reads it too.
// Black glass that split rather than broke: every piece of wall is one flat face, tilted its own way, and a violet seam runs where two of them part. Look straight at a face and there is a small warm light in it. It is yours.
export default {
  sculpt: ({ noise, hash3, clamp }) => (x, y, z, a) => {
    // the nearest of a loose grid of cells owns this place; its face is a plane with a tilt and a depth of its own, so neighbours meet in a clean step
    const S = 14, X = x / S, Y = y / S, Z = z / S, i = Math.floor(X), j = Math.floor(Y), k = Math.floor(Z); let b = 9, bx = 0, by = 0, bz = 0, h = 0;
    for (let c = -1; c < 2; c++) for (let e = -1; e < 2; e++) for (let d = -1; d < 2; d++) { const u = i + d, v = j + e, w = k + c, r = hash3(u, v, w), dx = X - u - r, dy = Y - v - hash3(v, w, u), dz = Z - w - hash3(w, u, v), q = dx * dx + dy * dy + dz * dz; if (q < b) { b = q; bx = dx; by = dy; bz = dz; h = r; } }
    const t = h * 6.2832, n = ((h * 37) % 1) * 2 - 1, m = Math.sqrt(1 - n * n); return a * (clamp((bx * Math.cos(t) * m + by * n + bz * Math.sin(t) * m) * 9, -5, 5) + (((h * 91) % 1) - .5) * 4.5 + .8 * noise(x * .03, y * .03, z * .03));
  },
  surface: /* glsl */`
 vec3 g0=p/8.5+vec3(vnoise(p*.05),vnoise(p*.05+9.),vnoise(p*.05+21.))*.35,ic=floor(g0-.5),cid=vec3(0.); float d1=9.,d2=9.; for(int i=0;i<8;i++){vec3 c0=ic+vec3(float(i&1),float((i>>1)&1),float(i>>2)),r0=h33(c0+3.),q0=g0-c0-.2-.6*r0; float d0=dot(q0,q0); if(d0<d1){d2=d1;d1=d0;cid=c0;}else d2=min(d2,d0);}
 float id=h13(cid+7.),e=(sqrt(d2)-sqrt(d1))*.5; vec3 tilt=h33(cid+19.)-.5,face=normalize(floor((n+tilt*.4)*1.6+.5)/1.6+tilt*.45+n*.18); float gl=(1.-cut)*(1.-cov*.9),nv=sat(dot(face,V)),fr=pow(1.-nv,4.);
 float line=smoothstep(.016+vDepth*.0003,.004,e),halo=smoothstep(.13,.0,e),run=pow(.5+.5*sin(p.y*.16+id*20.+(p.x+p.z)*.07-uTime*1.1),12.);
 s.normal=normalize(mix(s.normal,normalize(face*2.4+n*.4+N*.06+(vec3(vnoise(p*.9),vnoise(p*.9+5.),vnoise(p*.9+9.))-.5)*.05),gl*.94)); al=mix(al,mix(uRockA*.45,uRockB*1.1,id*id*id),gl*.9); s.rough=mix(s.rough,.035+.09*id*id,gl*.95);
 // two veils of dust deep inside slide past each other as you move, and the lamp you carry looks back out of any face you meet squarely
 vec3 rd=refract(-V,face,.66),z1=p+rd*2.2,z2=p+rd*6.; float v1=smoothstep(.55,.85,vnoise(z1*vec3(.35,.12,.35))),v2=smoothstep(.55,.9,vnoise(z2*vec3(.16,.30,.16)+30.)); vec3 gi=giAt(p+n*3.); s.emissive+=gl*(gi*(v1*.10+v2*.16)*mix(vec3(1.),uGlow2,.35)+gi*(.05+.55*fr));
 float me=pow(nv,420.)*3.+pow(nv,46.)*.16; s.emissive+=gl*vec3(1.,.72,.40)*me*(.35+.65*id)*exp(-vDepth*.030)*smoothstep(2.,7.,vDepth);
 s.emissive+=gl*uGlow2*(line*(.17+1.0*run)+halo*halo*halo*(.007+.035*run))*(.7+.6*uBeat); glit=.12;
`,
  // stand/lamp/r and the rest as in ../props-scatter.js
  eco: [
    { k: 'splitglass', v: 3, m: 'glass', n: 190, s: [1.5, 9], y: [-.6, 1], gap: 7, stand: 'normal', r: [.13, .7], hp: 12, lamp: 1, pow: 1.7, cold: 1, bright: .9 },
    { k: 'looking', v: 3, m: 'gold', n: 150, s: [1.5, 5], y: [-.3, 1], gap: 7, stand: 'up', gold: 1, lamp: .7, bright: .8, seat: .02 },
    { k: 'banister', v: 2, m: 'gold', n: 70, s: [1.9, 7], y: [-.6, .75], gap: 13, stand: 'normal', gold: 1, seat: .03 },
    { k: 'lustres', v: 3, m: 'ice', n: 220, s: [1.4, 8], y: [-1, -.45], gap: 5, stand: 'hang', r: [.12, .5], hp: 7, lamp: .8, pow: 1.6, dim: .7 },
    { k: 'lacefern', v: 3, m: 'sea', n: 330, s: [.9, 3.6], y: [-.2, 1], gap: 3, near: .4, stand: 'normal', pow: 1.5, dim: .7 }],
  motes: { style: 0, count: .9, share: .12, drift: [.03, -.10, .02], sway: 1.1, size: .014, rare: .034, lit: 1.1, color: [.86, .86, 1], self: [.50, .30, 1], self2: [1, .74, .40] }
};
