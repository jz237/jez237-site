// Tools shared by the landmarks of the Drowned Nave: a mesh builder with worn edges, and the matter things down here are made of.
// Vertex colours are not colours but facts about the place: r = how worn (an edge catches light), g = how open (0 in the bottom of a fold), b = a mark of the maker's own.
export const TAU = Math.PI * 2, { sin, cos, abs, sqrt, min, max, floor, hypot } = Math;
export const lerp = (a, b, t) => a + (b - a) * t, sat = v => v < 0 ? 0 : v > 1 ? 1 : v, smooth = (a, b, v) => { const t = sat((v - a) / (b - a)); return t * t * (3 - 2 * t); }, bump = (v, at, w) => { const q = (v - at) / w; return Math.exp(-q * q); };
// a curve through [t, value] pairs
export const curve = L => v => { let i = 1; while (i < L.length - 1 && v > L[i][0]) i++; const a = L[i - 1], b = L[i], t = sat((v - a[0]) / (b[0] - a[0])); return a[1] + (b[1] - a[1]) * t * t * (3 - 2 * t); };
// the same without a flat place at every pair: for bodies
export const flow = L => { const n = L.length, d = L.map((q, i) => { const a = L[max(0, i - 1)], b = L[min(n - 1, i + 1)]; return (b[1] - a[1]) / (b[0] - a[0]); }); return v => { let i = 1; while (i < n - 1 && v > L[i][0]) i++; const a = L[i - 1], b = L[i], h = b[0] - a[0], t = sat((v - a[0]) / h), u = t * t, w = u * t; return (2 * w - 3 * u + 1) * a[1] + (w - 2 * u + t) * h * d[i - 1] + (3 * u - 2 * w) * b[1] + (w - u) * h * d[i]; }; };
export function soup(THREE) {
  const P = [], N = [], U = [], C = [], I = [], A = new THREE.Vector3(), B = new THREE.Vector3(), D = new THREE.Vector3(), M3 = new THREE.Matrix3(), put = (p, n, u, v, c) => { P.push(p[0], p[1], p[2]); N.push(n[0], n[1], n[2]); U.push(u, v); C.push(c[0], c[1], c[2]); };
  const S = {
    // a sheet: f(u, v) gives [x, y, z] and, if it likes, its own u and v after them
    grid(nu, nv, f, col = [0, 1, 0]) {
      const o = P.length / 3, e = 2e-3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, p = f(u, v), at = (x, y) => { const a = f(x + e, y), b = f(x - e, y), c = f(x, y + e), d = f(x, y - e); A.set(a[0] - b[0], a[1] - b[1], a[2] - b[2]); B.set(c[0] - d[0], c[1] - d[1], c[2] - d[2]); D.crossVectors(A, B); const l = D.length(); if (l > 1e-12) return true; D.set(0, 1, 0); return false; }; if (!at(u, v) && !at(u, lerp(.02, .98, v))) at(lerp(.02, .98, u), lerp(.02, .98, v)); if (!(D.length() > 1e-14)) D.set(0, 1, 0); D.normalize(); put(p, [D.x, D.y, D.z], p[3] ?? u, p[4] ?? v, typeof col === 'function' ? col(u, v, p) : col); }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = o + j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; I.push(a, b, d, a, d, c); } return S;
    },
    // turned on a lathe: [radius, height, worn?] from bottom to top
    lathe(prof, sides, col = [0, 1, 0], wob, o = [0, 0, 0]) { const n = prof.length - 1; return S.grid(sides, n, (u, v) => { const q = min(max(v, 0), 1) * n, i = min(n - 1, floor(q)), t = v * n - i, a = prof[i], b = prof[i + 1], r = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, k = wob ? wob(u * TAU, y) : 1; return [o[0] + cos(u * TAU) * r * k, o[1] + y, o[2] + sin(u * TAU) * r * k, u, v]; }, typeof col === 'function' ? col : (u, v) => [prof[Math.round(v * n)][2] ?? col[0], col[1], col[2]]); },
    // round and tapering, along a line of points; r(t) or a number
    tube(pts, r, sides = 7, col = [0, 1, 0]) {
      const n = pts.length, o = P.length / 3, T = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(); let len = 0;
      for (let i = 0; i < n; i++) { const a = pts[max(0, i - 1)], b = pts[min(n - 1, i + 1)], p = pts[i]; T.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); if (!i) X.set(abs(T.y) < .9 ? 0 : 1, abs(T.y) < .9 ? 1 : 0, 0); X.addScaledVector(T, -X.dot(T)).normalize(); Y.crossVectors(T, X); if (i) len += hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1], p[2] - pts[i - 1][2]); const R = typeof r === 'function' ? r(i / (n - 1)) : r, c = typeof col === 'function' ? col(i / (n - 1)) : col; for (let k = 0; k <= sides; k++) { const q = k / sides * TAU, x = X.x * cos(q) + Y.x * sin(q), y = X.y * cos(q) + Y.y * sin(q), z = X.z * cos(q) + Y.z * sin(q); put([p[0] + x * R, p[1] + y * R, p[2] + z * R], [x, y, z], len, k / sides, c); } }
      for (let i = 0; i < n - 1; i++) for (let k = 0; k < sides; k++) { const a = o + i * (sides + 1) + k, b = a + 1, c = a + sides + 1, d = c + 1; I.push(a, b, d, a, d, c); } return S;
    },
    // a squared bar with bevelled, worn edges: w half width in the plane of the path, d half depth along `out`. round: joins its own end
    bar(pts, w, d, { out = [0, 0, 1], round = false, bevel = .28, g = 1, b = 0 } = {}) {
      const n = pts.length, O = new THREE.Vector3(...out), T = new THREE.Vector3(), X = new THREE.Vector3(), k = min(w, d) * bevel * (typeof w === 'number' ? 1 : 1), sec = [[w - k, d], [k - w, d], [-w, d - k], [-w, k - d], [k - w, -d], [w - k, -d], [w, k - d], [w, d - k]], fr = pts.map((p, i) => { const a = pts[round ? (i + n - 1) % n : max(0, i - 1)], c = pts[round ? (i + 1) % n : min(n - 1, i + 1)]; T.set(c[0] - a[0], c[1] - a[1], c[2] - a[2]).normalize(); X.crossVectors(T, O).normalize(); const y = new THREE.Vector3().crossVectors(X, T).normalize(); return [X.clone(), y]; });
      const m = round ? n : n - 1; for (let s = 0; s < 8; s++) { const p = sec[s], q = sec[(s + 1) % 8], nx = q[1] - p[1], ny = p[0] - q[0], l = hypot(nx, ny) || 1, edge = s & 1, o = P.length / 3; for (let i = 0; i <= m; i++) { const j = i % n, [x, y] = fr[j], c = pts[j], nn = [0, 1, 2].map(a => (x.getComponent(a) * -nx + y.getComponent(a) * -ny) / l); for (const e of [p, q]) put([0, 1, 2].map(a => c[a] + x.getComponent(a) * e[0] + y.getComponent(a) * e[1]), nn, i, e === p ? 0 : 1, [edge ? 1 : .15, g, b]); } for (let i = 0; i < m; i++) { const a = o + i * 2; I.push(a, a + 1, a + 3, a, a + 3, a + 2); } }
      return S;
    },
    // forged and hewn things: a squared or ridged section that swells and tapers along a path. path(t), w(t) half across, d(t) half along `out`, k: 2 round, 5 square, 1.3 a ridge
    loft(path, w, d, { out = [0, 0, 1], k = 5, nu = 20, nv = 24, b = 0, g = 1, wear = 1, lip = .012 } = {}) { // lip: the first and the last row stand this close to the ends, so that an end is square and not a cone
      const T = new THREE.Vector3(), X = new THREE.Vector3(), O = new THREE.Vector3(...out), Y = new THREE.Vector3(), e = 1e-3, pw = c => Math.sign(c) * abs(c) ** (2 / k), a0 = path(0), a1 = path(1), L = hypot(a1[0] - a0[0], a1[1] - a0[1], a1[2] - a0[2]);
      return S.grid(nu, nv, (u, v0) => { const r = sat(v0) * nv, v = nv < 4 ? r / nv : r < 1 ? r * lip : r > nv - 1 ? 1 - (nv - r) * lip : lip + (r - 1) / (nv - 2) * (1 - 2 * lip), p = path(v), q0 = path(max(0, v - e)), q1 = path(min(1, v + e)); T.set(q1[0] - q0[0], q1[1] - q0[1], q1[2] - q0[2]).normalize(); X.crossVectors(T, O).normalize(); Y.crossVectors(X, T); const a = u * TAU, x = pw(cos(a)) * w(v), y = pw(sin(a)) * d(v); return [p[0] + X.x * x + Y.x * y, p[1] + X.y * x + Y.y * y, p[2] + X.z * x + Y.z * y, u * 4, v * L]; }, (u, v) => { const c = abs(cos(u * TAU)), z = abs(sin(u * TAU)); return [wear * (k > 2 ? sat((c * z * 2 - .80) * 5) : sat((max(c, z) - .965) * 28)), g, b]; });
    },
    // anything three can make, or another soup, put in place
    geo(g, m, col) { const o = P.length / 3, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, c = g.attributes.color; M3.getNormalMatrix(m); for (let i = 0; i < p.count; i++) { A.fromBufferAttribute(p, i).applyMatrix4(m); B.fromBufferAttribute(n, i).applyMatrix3(M3).normalize(); put([A.x, A.y, A.z], [B.x, B.y, B.z], u ? u.getX(i) : 0, u ? u.getY(i) : 0, col || (c ? [c.getX(i), c.getY(i), c.getZ(i)] : [0, 1, 0])); } if (g.index) for (let i = 0; i < g.index.count; i++) I.push(o + g.index.getX(i)); else for (let i = 0; i < p.count; i++) I.push(o + i); if (!g.keep) g.dispose(); return S; },
    box(x, y, z, a, b, c, col, rot) { const m = new THREE.Matrix4(); if (rot) m.makeRotationFromEuler(new THREE.Euler(...rot)); m.setPosition(x, y, z); return S.geo(new THREE.BoxGeometry(a, b, c), m, col); },
    build() { // every face is wound the way its normals point, because the materials turn a normal over when they see the back of a face
      for (let i = 0; i < I.length; i += 3) { const [a, b, c] = [I[i] * 3, I[i + 1] * 3, I[i + 2] * 3]; A.set(P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]); B.set(P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]); A.cross(B); if (A.x * (N[a] + N[b] + N[c]) + A.y * (N[a + 1] + N[b + 1] + N[c + 1]) + A.z * (N[a + 2] + N[b + 2] + N[c + 2]) < 0) { const t = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t; } }
      const g = new THREE.BufferGeometry(), f = (k, v, n) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(v), n)); f('position', P, 3); f('normal', N, 3); f('uv', U, 2); f('color', C, 3); g.setIndex(I); return g;
    }
  }; return S;
}
// circle of points in the plane z = 0
export const ringPts = (R, n, x = 0, y = 0, a0 = 0, a1 = TAU, z = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + (a1 - a0) * i / (a1 - a0 >= TAU - 1e-6 ? n : n - 1); return [x + cos(a) * R, y + sin(a) * R, z]; });
const DEF = { HAS_COLOR: 1 };
// Carved limestone that has stood in water: streaked, silted on top, pale where it is worn
export const carved = (K, key, a, b, silt = [.3, .32, .28, .6], { rough = .72, vertex = '', attributes = '', extra = '', uniforms = {}, glsl = '', varyings = '', sss = 0 } = {}) => K.mat('carved' + key, () => K.gfx.gMaterial({ name: 'nave-carved', side: K.THREE.DoubleSide, defines: { ...DEF }, attributes, varyings, vertex, uniformsGLSL: 'uniform vec3 uA,uB; uniform vec4 uS; uniform vec3 uW;' + glsl, uniforms: { uA: new K.THREE.Color(...a), uB: new K.THREE.Color(...b), uS: new K.THREE.Vector4(...silt), uW: new K.THREE.Vector3(K.level.liquid?.y ?? -999, rough, sss), ...uniforms }, surface: /* glsl */`
vec3 P=vPos,n=s.normal;float worn=vCol.r,open=vCol.g,mark=vCol.b;float g=vfbm(P*.31),f=vnoise(P*2.1),c=vnoise(P*8.3);
vec3 a=mix(uA,uB,smoothstep(.28,.66,g+(f-.5)*.35))*(.74+.30*f+.16*c);a*=mix(.26,1.,open*open);a=mix(a,uB*1.45,worn*(.35+.4*c));
float st=vnoise(vec3(P.x*1.1,P.y*.10,P.z*1.1)+4.);a*=1.-.55*smoothstep(.55,.74,st)*smoothstep(.7,.1,abs(n.y));
a*=1.-.45*smoothstep(.05,.0,abs(vnoise(P*.62+9.)-.5))*(1.-worn);
float up=smoothstep(.42,.80,n.y+(f-.5)*.5);a=mix(a,uS.rgb*(.7+.5*c),up*uS.a);
float wet=smoothstep(3.2,-.2,P.y-uW.x-1.6*f);vec3 weed=vec3(.035,.055,.025)*(.6+f);a=mix(a,mix(a*.5,weed,.45+.3*c),wet*.85);
s.albedo=a;s.rough=mix(uW.y+.18*(c-.5),.28,wet*.6);s.sss=uW.z;s.normal=normalize(n+(vec3(f,vnoise(P*2.1+9.),vnoise(P*2.1+4.))-.5)*.30+(vec3(c,vnoise(P*8.3+9.),vnoise(P*8.3+4.))-.5)*.22);
${extra}` }));
// Bronze that has turned: gold where hands and water have rubbed it
export const bronze = (K, key, { gold = [.86, .58, .25], green = [.10, .30, .25], extra = '', uniforms = {}, glsl = '', vertex = '', attributes = '' } = {}) => K.mat('bronze' + key, () => K.gfx.gMaterial({ name: 'nave-bronze', side: K.THREE.DoubleSide, defines: { ...DEF }, vertex, attributes, uniformsGLSL: 'uniform vec3 uA,uB;' + glsl, uniforms: { uA: new K.THREE.Color(...gold), uB: new K.THREE.Color(...green), ...uniforms }, surface: /* glsl */`
vec3 P=vObj*1.3+vSeed*7.,n=s.normal;float worn=vCol.r,open=vCol.g,g=vfbm(P*.6),f=vnoise(P*3.7),dr=vnoise(vec3(P.x*1.9,P.y*.16,P.z*1.9)+3.);float old=smoothstep(.40,.62,g*.7+dr*.42+(f-.5)*.18-worn*.34+(1.-open)*.3);
s.albedo=mix(uA*(.55+.5*f),uB*(.45+.95*g+.25*f),old)*mix(.35,1.,open);s.metal=1.-.93*old;s.rough=mix(.26+.16*f,.85,old);s.normal=normalize(n+(vec3(f,vnoise(P*3.7+5.),vnoise(P*3.7+11.))-.5)*mix(.12,.40,old));
${extra}` }));
// where the ship is, for things that notice it
let SHIP; export const shipU = K => SHIP ||= { value: new K.THREE.Vector4(0, -999, 0, 0) };
export const seeShip = (K, u) => { const p = K.G.player?.pos; if (p) u.value.set(p.x, p.y, p.z, K.G.player.speed || 0); };
