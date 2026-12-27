// Thin WebGPU helper: named bindings, cached bind groups, compute + fullscreen passes.
const DECL = {
  u: n => `var<uniform> ${n}: Uni;`,
  s: n => `var ${n}: sampler;`,
  t2: n => `var ${n}: texture_2d<f32>;`,
  t3: n => `var ${n}: texture_3d<f32>;`,
  td: n => `var ${n}: texture_depth_2d;`,
};
// a type marked '?': the shared code names it but this pass never reaches it, so it gets no resource
function declare(name, type, i) {
  const [k, ...rest] = type.replace('?', '').split(':'); const arg = rest.join(':');
  let d;
  if (DECL[k]) d = DECL[k](name);
  else if (k === 'w2') d = `var ${name}: texture_storage_2d<${arg}, write>;`;
  else if (k === 'w3') d = `var ${name}: texture_storage_3d<${arg}, write>;`;
  else if (k === 'rw') d = `var<storage, read_write> ${name}: ${arg};`;
  else if (k === 'ro') d = `var<storage, read> ${name}: ${arg};`;
  else throw Error('bad binding type ' + type);
  return `@group(0) @binding(${i}) ${d}`;
}
const ids = new WeakMap(); let nextId = 1;
const idOf = o => { let i = ids.get(o); if (!i) ids.set(o, i = nextId++); return i; };

export class Gpu {
  constructor(device, common) { this.device = device; this.common = common; this.pending = []; this.errors = []; }

  _module(label, binds, code) {
    const names = Object.keys(binds);
    const src = names.map((n, i) => declare(n, binds[n], i)).join('\n') + '\n' + this.common + '\n' + code;
    const module = this.device.createShaderModule({ label, code: src });
    this.pending.push(module.getCompilationInfo().then(info => {
      for (const m of info.messages) if (m.type === 'error') {
        const line = src.split('\n')[m.lineNum - 1];
        this.errors.push(`${label}:${m.lineNum} ${m.message}\n    ${line}`);
      }
    }));
    return { module, names: names.map((n, i) => [n, i]).filter(([n]) => binds[n][0] !== '?') };
  }
  _wrap(pipe, names, label) {
    const cache = new Map(); const dev = this.device;
    const layout = pipe.getBindGroupLayout(0);
    return res => {
      let key = '';
      for (const [n] of names) { const r = res[n]; if (!r) throw Error(`${label}: missing resource ${n}`); key += idOf(r) + ','; }
      let bg = cache.get(key);
      if (!bg) {
        bg = dev.createBindGroup({ label, layout, entries: names.map(([n, i]) => ({
          binding: i, resource: res[n] instanceof GPUBuffer ? { buffer: res[n] } : res[n] })) });
        if (cache.size > 64) cache.clear();
        cache.set(key, bg);
      }
      return bg;
    };
  }
  async compute(label, binds, code, constants) {
    const { module, names } = this._module(label, binds, code);
    const pipe = await this.device.createComputePipelineAsync({ label, layout: 'auto', compute: { module, entryPoint: 'main', constants } });
    const bind = this._wrap(pipe, names, label);
    return (pass, res, x, y = 1, z = 1) => { pass.setPipeline(pipe); pass.setBindGroup(0, bind(res)); pass.dispatchWorkgroups(x, y, z); };
  }
  async render(label, binds, code, o) {
    const { module, names } = this._module(label, binds, code);
    const pipe = await this.device.createRenderPipelineAsync({
      label, layout: 'auto',
      vertex: { module, entryPoint: 'vs', constants: o.vconst },
      fragment: { module, entryPoint: 'fs', targets: o.targets, constants: o.constants },
      primitive: { topology: o.topology || 'triangle-list', cullMode: o.cull || 'none' },
      depthStencil: o.depth,
    });
    const bind = this._wrap(pipe, names, label);
    return (pass, res, draw) => { pass.setPipeline(pipe); pass.setBindGroup(0, bind(res)); draw ? draw(pass) : pass.draw(3); };
  }
  tex(label, size, format, { dim = '2d', mips = 1, usage = 0 } = {}) {
    const T = GPUTextureUsage;
    const texture = this.device.createTexture({ label, size, format, dimension: dim, mipLevelCount: mips,
      usage: T.TEXTURE_BINDING | T.COPY_SRC | (usage || T.STORAGE_BINDING) });
    const v = texture.createView();
    v.tex = texture; v.size = size;
    v.mip = Array.from({ length: mips }, (_, i) => mips === 1 ? v : texture.createView({ baseMipLevel: i, mipLevelCount: 1 }));
    return v;
  }
  buf(label, size, usage) { return this.device.createBuffer({ label, size, usage }); }
  async check() {
    await Promise.all(this.pending); this.pending = [];
    if (this.errors.length) throw Error('Shader errors:\n' + this.errors.join('\n'));
  }
}

// ---- matrices (column-major) ----
export function perspective(fovy, aspect, near) {
  const f = 1 / Math.tan(fovy / 2);
  return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, 0, -1, 0, 0, near, 0]); // reversed, infinite far
}
export function lookAt(e, c, up = [0, 1, 0]) {
  const z = norm(sub(e, c)), x = norm(cross(up, z)), y = cross(z, x);
  return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]);
}
export function mul(a, b) {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; }
  return o;
}
export function invert(m) {
  const a = Array.from({ length: 4 }, (_, r) => [m[r], m[4 + r], m[8 + r], m[12 + r], +(r === 0), +(r === 1), +(r === 2), +(r === 3)]);
  for (let i = 0; i < 4; i++) {
    let p = i; for (let r = i + 1; r < 4; r++) if (Math.abs(a[r][i]) > Math.abs(a[p][i])) p = r;
    [a[i], a[p]] = [a[p], a[i]]; const d = a[i][i];
    for (let c = 0; c < 8; c++) a[i][c] /= d;
    for (let r = 0; r < 4; r++) if (r !== i) { const f = a[r][i]; for (let c = 0; c < 8; c++) a[r][c] -= f * a[i][c]; }
  }
  const o = new Float32Array(16);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) o[c * 4 + r] = a[r][4 + c];
  return o;
}
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const scale = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const norm = a => scale(a, 1 / (Math.hypot(...a) || 1));
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
