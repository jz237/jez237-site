// A thin layer over WebGL2: programs from chunks, textures, targets, packed files.
export let gl; export const ext = {};
export function init(canvas) { gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }); const no = (m) => { throw Object.assign(new Error(m), { plain: m }); }; if (!gl) no('This browser cannot draw the garden: it needs WebGL 2. The film shows the same garden.'); if (![gl.getExtension('EXT_color_buffer_float'), gl.getExtension('EXT_color_buffer_half_float')].some(Boolean)) no('This device’s graphics cannot draw the garden. The film shows the same place.'); if (!window.DecompressionStream) no('This browser is too old to open the garden. Update it, or watch the film.'); gl.getExtension('OES_texture_float_linear'); ext.aniso = gl.getExtension('EXT_texture_filter_anisotropic'); ext.par = gl.getExtension('KHR_parallel_shader_compile'); ext.time = gl.getExtension('EXT_disjoint_timer_query_webgl2'); return gl; }
const pend = [];
export class Prog {
  constructor(name, vs, fs, defs = '') {
    this.name = name; const p = this.p = gl.createProgram(), H = '#version 300 es\nprecision highp float; precision highp int; precision highp sampler2D; precision highp sampler3D; precision highp sampler2DArray; precision highp usampler2D;\n' + defs + '\n'; this.sh = [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].map(([t, s]) => { const o = gl.createShader(t); gl.shaderSource(o, H + s); gl.compileShader(o); gl.attachShader(p, o); return o; });
    ['aP', 'aN', 'aUV', 'aC', 'aI'].forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); pend.push(this); this.u = null;
  }
  get ready() { return !ext.par || gl.getProgramParameter(this.p, ext.par.COMPLETION_STATUS_KHR); }
  done() {
    const p = this.p; if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Object.assign(new Error(this.name + ': ' + (gl.getProgramInfoLog(p) || '') + this.sh.map((s) => gl.getShaderInfoLog(s)).join('\n')), { plain: 'This device’s graphics could not prepare the garden. The film shows the same place.' });
    this.u = {}; this.s = {}; let k = 0; gl.useProgram(p); for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const a = gl.getActiveUniform(p, i), n = a.name.replace('[0]', ''), l = gl.getUniformLocation(p, a.name); if (!l) continue; this.u[n] = l; if ([gl.SAMPLER_2D, gl.SAMPLER_3D, gl.SAMPLER_2D_ARRAY, gl.UNSIGNED_INT_SAMPLER_2D, gl.SAMPLER_2D_SHADOW].includes(a.type)) { this.s[n] = k; gl.uniform1i(l, k++); } }
    const b = gl.getUniformBlockIndex(p, 'Frame'); if (b !== gl.INVALID_INDEX) gl.uniformBlockBinding(p, b, 0);
  }
  use(tex) { if (!this.u) this.done(); gl.useProgram(this.p); for (const n in this.s) { const t = (tex && tex[n]) || Prog.tex[n]; if (t) { gl.activeTexture(gl.TEXTURE0 + this.s[n]); gl.bindTexture(t.kind, t.t); } } return this; }
  f(n, ...v) { const l = this.u[n]; if (l) gl['uniform' + v.length + 'f'](l, ...v); return this; }
  i(n, v) { const l = this.u[n]; if (l) gl.uniform1i(l, v); return this; }
  m(n, v) { const l = this.u[n]; if (l) gl.uniformMatrix4fv(l, false, v); return this; }
}
Prog.tex = {};
export async function compiled(tick) { for (let n = pend.length, k = 0; pend.length;) { if (pend[0].ready) { pend.shift().done(); tick?.(++k / n); } else await new Promise((r) => setTimeout(r, 8)); } }
export function tex(o) {
  const kind = o.kind || gl.TEXTURE_2D, t = gl.createTexture(), r = { t, kind, w: o.w, h: o.h, f: o.i }; gl.bindTexture(kind, t); const three = kind !== gl.TEXTURE_2D, L = o.mips ? Math.floor(Math.log2(Math.max(o.w, o.h))) + 1 : 1;
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); if (three) gl.texStorage3D(kind, L, o.i, o.w, o.h, o.d); else gl.texStorage2D(kind, L, o.i, o.w, o.h);
  if (o.data) { if (three) gl.texSubImage3D(kind, 0, 0, 0, 0, o.w, o.h, o.d, o.fmt, o.type, o.data); else if (ArrayBuffer.isView(o.data)) gl.texSubImage2D(kind, 0, 0, 0, o.w, o.h, o.fmt, o.type, o.data); else gl.texSubImage2D(kind, 0, 0, 0, o.fmt, o.type, o.data); }
  if (o.mips && o.data) gl.generateMipmap(kind); const F = o.near ? gl.NEAREST : gl.LINEAR, W = o.repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(kind, gl.TEXTURE_MAG_FILTER, F); gl.texParameteri(kind, gl.TEXTURE_MIN_FILTER, o.mips ? gl.LINEAR_MIPMAP_LINEAR : F); for (const a of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(kind, a, W);
  if (o.mips && ext.aniso) gl.texParameterf(kind, ext.aniso.TEXTURE_MAX_ANISOTROPY_EXT, o.aniso || 8); return r;
}
export const kill = (o) => { if (!o) return; if (o.fb) gl.deleteFramebuffer(o.fb); for (const t of o.c || [o]) gl.deleteTexture(t.t); };
export const rt = (w, h, fmts, depth) => { const c = fmts.map((f) => tex({ w, h, i: f, near: f === gl.RG16F && fmts.length > 1 })), fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); c.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t.t, 0)); gl.drawBuffers(c.length ? c.map((_, i) => gl.COLOR_ATTACHMENT0 + i) : [gl.NONE]); if (depth) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth.t, 0); return { fb, c, w, h, depth }; };
export const depthTex = (w, h, i) => tex({ w, h, i: i || gl.DEPTH_COMPONENT32F, near: true });
export function bind(r, w, h) { gl.bindFramebuffer(gl.FRAMEBUFFER, r ? r.fb : null); gl.viewport(0, 0, w ?? r.w, h ?? r.h); }
let empty; export function full(p) { empty ||= gl.createVertexArray(); gl.bindVertexArray(empty); gl.drawArrays(gl.TRIANGLES, 0, 3); }
// a file, asked for again if the connection drops on the way (what was counted of it is taken back)
async function bring(url, onBytes) {
  for (let k = 0; ; k++) { let n = 0; try { const r = await fetch(url); if (!r.ok) throw Object.assign(new Error(url + ' ' + r.status), { gone: r.status < 500 }); const rd = r.body.getReader(), ch = []; for (;;) { const { done, value } = await rd.read(); if (done) break; ch.push(value); n += value.length; onBytes?.(value.length); } return new Blob(ch, { type: r.headers.get('content-type') || '' }); } catch (e) { onBytes?.(-n); if (e.gone || k > 1) throw e; await new Promise((t) => setTimeout(t, 1000 + 2000 * k)); } }
}
export async function pack(url, onBytes) {
  let raw, blob = await bring(url, onBytes); const h = new Uint8Array(await blob.slice(0, 2).arrayBuffer()); if (h[0] === 31 && h[1] === 139) raw = await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); else raw = await blob.arrayBuffer();     // (a server may already have unzipped it)
  const n = new Uint32Array(raw, 0, 1)[0], J = JSON.parse(new TextDecoder().decode(new Uint8Array(raw, 4, n))), T = { float32: Float32Array, float16: Uint16Array, uint32: Uint32Array, uint16: Uint16Array, uint8: Uint8Array, int8: Int8Array }; J.arr = (a) => {
    if (!a.k) return new T[a.t](raw, 4 + n + a.o, a.n); const m = a.n / a.k, s = new Uint8Array(raw, 4 + n + a.o, a.n * a.b), o = new T[a.t](a.n), w = o.BYTES_PER_ELEMENT, u = new [0, Uint8Array, Uint16Array, 0, Uint32Array][w](o.buffer);      // (blender/pack.py writes these: running differences, byte by byte)
    for (let c = 0, q = 0; c < a.k; c++, q += m * a.b) { let v = 0; for (let i = 0, j = c; i < m; i++, j += a.k) { let d = s[q + i]; for (let b = 1; b < a.b; b++) d |= s[q + i + b * m] << 8 * b; v = v + d; if (w === 4 && a.b === 3) v &= 0xffffff; u[j] = v; v = u[j]; } }
    if (!a.lo) return o; const f = new Float32Array(a.n); for (let i = 0; i < a.n; i += a.k) for (let c = 0; c < a.k; c++) f[i + c] = a.lo[c] + u[i + c] * a.st[c]; return f; }; return J;
}
export function buf(data, kind = gl.ARRAY_BUFFER, use = gl.STATIC_DRAW) { const b = gl.createBuffer(); gl.bindVertexArray(null); gl.bindBuffer(kind, b); gl.bufferData(kind, data, use); return b; }
export class Mesh {
  constructor(J, e, ids) {
    this.n = e.ni; this.meta = e; const I = J.arr(e.i); this.t = I.BYTES_PER_ELEMENT === 4 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT; this.sz = I.BYTES_PER_ELEMENT; const B = [['p', 3, gl.FLOAT, 0], ['nr', 4, gl.BYTE, 1], ['uv', 2, gl.HALF_FLOAT, 0], ['c', 4, gl.UNSIGNED_BYTE, 1]].map(([k, n, t, q], i) => e[k] && [i, n, t, q, buf(J.arr(e[k]))]).filter(Boolean), ib = buf(I, gl.ELEMENT_ARRAY_BUFFER);
    this.va = gl.createVertexArray(); gl.bindVertexArray(this.va); for (const [i, n, t, q, b] of B) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, t, !!q, 0, 0); } gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); if (ids) { gl.bindBuffer(gl.ARRAY_BUFFER, ids); gl.enableVertexAttribArray(4); gl.vertexAttribDivisor(4, 1); this.ids = ids; } gl.bindVertexArray(null);
  }
  draw(count, first = 0, from = 0, n = this.n) { gl.bindVertexArray(this.va); if (this.ids) { gl.bindBuffer(gl.ARRAY_BUFFER, this.ids); gl.vertexAttribIPointer(4, 1, gl.UNSIGNED_INT, 0, first * 4); } if (count === undefined) gl.drawElements(gl.TRIANGLES, n, this.t, from * this.sz); else if (count) gl.drawElementsInstanced(gl.TRIANGLES, n, this.t, from * this.sz, count); }
}
// Pictures go to the graphics card a few at a time as they arrive; big ones at half size where memory is short (its own second level, which keeps the colour under the cut-outs).
let busy = 0; const line = []; const turn = async () => { if (busy >= 3) await new Promise((r) => line.push(r)); busy++; }, over = () => { busy--; line.shift()?.(); };
export async function image(url, onBytes, half, { big = 1024, ...o } = {}) {
  const b = await bring(url, onBytes); await turn();
  try {
    const m = await createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), F = { i: gl.RGBA8, fmt: gl.RGBA, type: gl.UNSIGNED_BYTE, mips: true, repeat: true, ...o }; let t = tex({ ...F, w: m.width, h: m.height, data: m }); m.close();
    if (half && F.mips && t.w > big) {
      const s = tex({ ...F, w: t.w >> 1, h: t.h >> 1 }), [a, c] = [gl.createFramebuffer(), gl.createFramebuffer()]; gl.bindFramebuffer(gl.READ_FRAMEBUFFER, a); gl.framebufferTexture2D(gl.READ_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.t, 1); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, c); gl.framebufferTexture2D(gl.DRAW_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, s.t, 0);
      gl.blitFramebuffer(0, 0, s.w, s.h, 0, 0, s.w, s.h, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(a); gl.deleteFramebuffer(c); gl.deleteTexture(t.t); gl.bindTexture(gl.TEXTURE_2D, s.t); gl.generateMipmap(gl.TEXTURE_2D); t = s;
    } return t;
  } finally { over(); }
}
