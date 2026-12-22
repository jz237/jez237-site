// A small WebGL2 layer for the light pipeline. Three.js shares the same context for the lantern.
export const HEAD = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler3D;precision highp samplerCube;precision highp usampler2D;precision highp usampler2DArray;precision highp sampler2DArray;
`;
const VS = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`;
export class GL {
  constructor(gl) {
    this.gl = gl; this.vao = gl.createVertexArray(); this.live = new Set();
    this.color = gl.getExtension('EXT_color_buffer_float'); this.lin32 = gl.getExtension('OES_texture_float_linear'); this.aniso = gl.getExtension('EXT_texture_filter_anisotropic'); this.par = gl.getExtension('KHR_parallel_shader_compile');
    this.maxAniso = this.aniso ? gl.getParameter(this.aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT) : 1;
  }
  program(fs, name = '', vs = VS) {
    const gl = this.gl, mk = (t, s) => { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); return q; };
    const v = mk(gl.VERTEX_SHADER, vs), f = mk(gl.FRAGMENT_SHADER, HEAD + fs), p = gl.createProgram(); gl.attachShader(p, v); gl.attachShader(p, f); gl.linkProgram(p);
    const o = { p, name, v, f, fs, ready: false, u: null }; this.live.add(o); return o;
  }
  async settle(list) { // let the driver compile in parallel without blocking the page
    if (this.par) for (;;) { if (list.every((o) => this.gl.getProgramParameter(o.p, this.par.COMPLETION_STATUS_KHR))) break; await new Promise((r) => setTimeout(r, 12)); }
    list.forEach((o) => this.check(o));
  }
  check(o) {
    if (o.ready) return; const gl = this.gl;
    if (!gl.getProgramParameter(o.p, gl.LINK_STATUS)) { if (gl.isContextLost()) return; const l = (gl.getShaderInfoLog(o.f) || '') + (gl.getShaderInfoLog(o.v) || '') + (gl.getProgramInfoLog(o.p) || ''); const n = [...l.matchAll(/0:(\d+)/g)].map((m) => +m[1]).slice(0, 4), L = (HEAD + o.fs).split('\n'); throw Error('Shader ' + o.name + ': ' + l.slice(0, 1200) + '\n' + n.map((q) => q + ': ' + (L[q - 1] || '').slice(0, 260)).join('\n')); }
    o.u = {}; const n = gl.getProgramParameter(o.p, gl.ACTIVE_UNIFORMS); let unit = 0;
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(o.p, i), name = a.name.replace(/\[0\]$/, ''), loc = gl.getUniformLocation(o.p, a.name); const smp = [gl.SAMPLER_2D, gl.SAMPLER_CUBE, gl.SAMPLER_3D, gl.UNSIGNED_INT_SAMPLER_2D, gl.UNSIGNED_INT_SAMPLER_2D_ARRAY, gl.SAMPLER_2D_ARRAY].includes(a.type); o.u[name] = { type: a.type, loc, size: a.size, unit: smp ? unit++ : -1 }; }
    if (o.u.uK) { gl.useProgram(o.p); gl.uniform1i(o.u.uK.loc, 1); } o.ready = true;
  }
  tex({ target, w, h, d = 1, ifmt, fmt, type, data = null, filter, mips = 1, wrap, aniso = 1 }) {
    const gl = this.gl; target ??= gl.TEXTURE_2D; const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(target, t);
    if (target === gl.TEXTURE_2D_ARRAY || target === gl.TEXTURE_3D) gl.texStorage3D(target, mips, ifmt, w, h, d); else gl.texStorage2D(target, mips, ifmt, w, h);
    if (data) { gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); if (target === gl.TEXTURE_2D_ARRAY || target === gl.TEXTURE_3D) gl.texSubImage3D(target, 0, 0, 0, 0, w, h, d, fmt, type, data); else gl.texSubImage2D(target, 0, 0, 0, w, h, fmt, type, data); }
    const F = filter ?? gl.LINEAR; gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, F); gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, mips > 1 ? gl.LINEAR_MIPMAP_LINEAR : F);
    const W = Array.isArray(wrap) ? wrap : [wrap ?? gl.CLAMP_TO_EDGE, wrap ?? gl.CLAMP_TO_EDGE]; gl.texParameteri(target, gl.TEXTURE_WRAP_S, W[0]); gl.texParameteri(target, gl.TEXTURE_WRAP_T, W[1]); if (target === gl.TEXTURE_3D) gl.texParameteri(target, gl.TEXTURE_WRAP_R, W[0]);
    if (aniso > 1 && this.aniso) gl.texParameterf(target, this.aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(aniso, this.maxAniso));
    return { t, target, w, h, d, ifmt, mips };
  }
  fbo(list) { // [{tex, face|layer, mip}]
    const gl = this.gl, f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    list.forEach((q, i) => { const x = q.tex || q, m = q.mip || 0; if (x.target === gl.TEXTURE_2D_ARRAY) gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, x.t, m, q.layer || 0); else gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, x.target === gl.TEXTURE_CUBE_MAP ? gl.TEXTURE_CUBE_MAP_POSITIVE_X + (q.face || 0) : gl.TEXTURE_2D, x.t, m); });
    gl.drawBuffers(list.map((_, i) => gl.COLOR_ATTACHMENT0 + i)); const st = gl.checkFramebufferStatus(gl.FRAMEBUFFER); if (st !== gl.FRAMEBUFFER_COMPLETE && !gl.isContextLost()) throw Error('Framebuffer incomplete ' + st);
    return { f, w: (list[0].tex || list[0]).w >> (list[0].mip || 0), h: (list[0].tex || list[0]).h >> (list[0].mip || 0) };
  }
  target(w, h, fmts, o = {}) { // colour buffers + fbo
    const gl = this.gl, T = { rgba16f: [gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT], rgba32ui: [gl.RGBA32UI, gl.RGBA_INTEGER, gl.UNSIGNED_INT], r11: [gl.R11F_G11F_B10F, gl.RGB, gl.HALF_FLOAT], rgba8: [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE], r32f: [gl.R32F, gl.RED, gl.FLOAT], rgba32f: [gl.RGBA32F, gl.RGBA, gl.FLOAT], rg16f: [gl.RG16F, gl.RG, gl.HALF_FLOAT] };
    const tx = fmts.map((q) => this.tex({ w, h, ifmt: T[q][0], filter: q.endsWith('ui') || q.endsWith('32f') ? gl.NEAREST : gl.LINEAR, ...o })); return { tx, ...this.fbo(tx) };
  }
  free(o) { if (!o) return; const gl = this.gl; if (o.tx) o.tx.forEach((t) => gl.deleteTexture(t.t)); if (o.f && !o.p) gl.deleteFramebuffer(o.f); if (o.t) gl.deleteTexture(o.t); if (o.p) { gl.deleteProgram(o.p); this.live.delete(o); } }
  begin() { const gl = this.gl; gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST); gl.disable(gl.STENCIL_TEST); gl.depthMask(false); gl.colorMask(true, true, true, true); gl.bindVertexArray(this.vao); for (let i = 0; i < 16; i++) gl.bindSampler(i, null); }
  set(o, U) {
    const gl = this.gl; this.check(o); gl.useProgram(o.p);
    for (const k in U) { const q = o.u[k]; if (!q) continue; const v = U[k];
      if (q.unit >= 0) { gl.activeTexture(gl.TEXTURE0 + q.unit); const x = v; gl.bindTexture(x.target, x.t); gl.uniform1i(q.loc, q.unit); continue; }
      switch (q.type) { case gl.FLOAT: q.size > 1 ? gl.uniform1fv(q.loc, v) : gl.uniform1f(q.loc, v); break; case gl.FLOAT_VEC2: gl.uniform2fv(q.loc, v); break; case gl.FLOAT_VEC3: gl.uniform3fv(q.loc, v); break; case gl.FLOAT_VEC4: gl.uniform4fv(q.loc, v); break; case gl.INT: case gl.BOOL: gl.uniform1i(q.loc, v); break; case gl.INT_VEC2: gl.uniform2iv(q.loc, v); break; case gl.UNSIGNED_INT: gl.uniform1ui(q.loc, v); break; case gl.FLOAT_MAT3: gl.uniformMatrix3fv(q.loc, false, v); break; case gl.FLOAT_MAT4: gl.uniformMatrix4fv(q.loc, false, v); break; default: throw Error('uniform type ' + k); } }
  }
  draw(o, U, fbo, vp) { const gl = this.gl; this.set(o, U); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo ? fbo.f : null); const [x, y, w, h] = vp || [0, 0, fbo ? fbo.w : gl.drawingBufferWidth, fbo ? fbo.h : gl.drawingBufferHeight]; gl.viewport(x, y, w, h); gl.drawArrays(gl.TRIANGLES, 0, 3); }
}
