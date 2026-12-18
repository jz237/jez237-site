import * as THREE from 'three';

// The pool's surface as a simulation (interactive modes, not the `low` tier).
//
// A 2-D wave equation on a GPU heightfield covering the whole pool: two half-float channels (the height now and a step ago), stepped with a damped
// Verlet scheme at a fixed 1/60 s (up to three steps a frame). What touches the water pushes a Gaussian dent into it (the bee's downwash, a duck's
// paddling, a koi rising, a dragonfly dipping); the dents spread as rings at about thirty units a second, run through one another, and come back
// off the coping, which is a wall: the shore is a Neumann boundary (a cell next to the stone sees its own height in place of the stone's), so a
// ring is reflected, not swallowed, and a little of it is lost at the edge (a shore is not a perfect wall). The bee flies faster than the
// ripples travel, so what it leaves behind is a Mach wedge: a V of crests that opens behind it, which is what a boat's wake is.
// Nothing is read back; the water's shader reads the heights and slopes, and the pads, leaves and flowers that float on it read the height in
// their vertex shaders and rise and tilt with it.
//
// The mask: a small static texture of the pool's outline (R: 255 inside, G: the distance to the shore up to 80 units, in 1/255ths), built once
// from the same outline the water mesh is cut from. The water's shader reads it too (the shore shelves into the deep: how deep the bed is,
// where the lace of foam goes).

export const SIM = { c: 30, dt: 1 / 60, damp: 0.9915, shore: 0.985, edge: 80 };

const STEP_VERT = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }';
const STEP_FRAG = /* glsl */ `
  uniform sampler2D tPrev, tMask;
  uniform vec2 uTexel;
  uniform float uK, uDamp, uShore, uReady;
  uniform vec4 uBox; // x0, z0, width, length (world)
  uniform vec4 uImp[ 32 ];
  uniform int uN;
  varying vec2 vUv;
  // the neighbour's height, or the cell's own where the neighbour is stone (a wall: no flow through it)
  float nb( vec2 uv, float own ) {
    vec2 m = texture2D( tMask, uv ).rg;
    return m.r > 0.5 ? texture2D( tPrev, uv ).r : own;
  }
  void main() {
    vec2 m = texture2D( tMask, vUv ).rg;
    vec2 c = texture2D( tPrev, vUv ).rg * uReady;
    float lap = nb( vUv - vec2( uTexel.x, 0.0 ), c.r ) + nb( vUv + vec2( uTexel.x, 0.0 ), c.r ) + nb( vUv - vec2( 0.0, uTexel.y ), c.r ) + nb( vUv + vec2( 0.0, uTexel.y ), c.r ) - 4.0 * c.r;
    float h = c.r + ( c.r - c.g ) * uDamp + uK * lap;
    vec2 p = uBox.xy + vUv * uBox.zw;
    float prev = c.r, dent = 0.0;
    for ( int i = 0; i < 32; i ++ ) {
      if ( i >= uN ) break;
      vec4 im = uImp[ i ];
      vec2 d = p - im.xy;
      dent += im.w * exp( -dot( d, d ) / ( 2.0 * im.z * im.z ) ); // (a dent pressed into the surface, from rest: the height and the step before it move together)
    }
    h += dent; prev += dent;
    float keep = step( 0.5, m.r ) * mix( uShore, 1.0, smoothstep( 0.0, 0.05, m.g ) ); // (zero outside, a little lost at the shore)
    gl_FragColor = vec4( h * keep, prev * keep, 0.0, 1.0 );
  }
`;

// The same sampling code for every shader that reads the field (the water's, the floaters' vertex shaders)
export const simGLSL = /* glsl */ `
  uniform sampler2D tSim, tMask;
  uniform vec4 uSimBox; // x0, z0, width, length
  uniform vec2 uSimTexel;
  uniform float uSimOn;
  vec2 cgsUv( vec2 p ) { return ( p - uSimBox.xy ) / uSimBox.zw; }
  float cgsH( vec2 p ) { return texture2D( tSim, cgsUv( p ) ).r * uSimOn; }
  // the slope (dh/dx, dh/dz) by central differences, a texel either side
  vec2 cgsSlope( vec2 p ) {
    vec2 uv = cgsUv( p ), e = uSimTexel, w = uSimBox.zw * e;
    return vec2( texture2D( tSim, uv + vec2( e.x, 0.0 ) ).r - texture2D( tSim, uv - vec2( e.x, 0.0 ) ).r, texture2D( tSim, uv + vec2( 0.0, e.y ) ).r - texture2D( tSim, uv - vec2( 0.0, e.y ) ).r ) / ( 2.0 * w ) * uSimOn;
  }
`;

export class PondSim {
  // box: { x0, z0, w, l } the world rectangle the field covers; shape: (x, z) => [inside 0/1, distance to the shore in units]; cell: units a texel
  constructor({ box, shape, cell = 1.2, withSim = true }) {
    this.box = box;
    this.W = Math.max(16, Math.round(box.w / cell));
    this.H = Math.max(16, Math.round(box.l / cell));
    this.withSim = withSim;
    this.acc = 0; this.hidden = 0; this.pending = []; this.index = 0; this.ready = 0;
    // the mask, from the outline
    const data = new Uint8Array(this.W * this.H * 4);
    for (let j = 0; j < this.H; j++) {
      for (let i = 0; i < this.W; i++) {
        const x = box.x0 + ((i + 0.5) / this.W) * box.w, z = box.z0 + ((j + 0.5) / this.H) * box.l;
        const [inside, dist] = shape(x, z);
        const k = (j * this.W + i) * 4;
        data[k] = inside ? 255 : 0;
        data[k + 1] = inside ? Math.min(255, Math.round((Math.min(dist, SIM.edge) / SIM.edge) * 255)) : 0;
        data[k + 3] = 255;
      }
    }
    this.mask = new THREE.DataTexture(data, this.W, this.H, THREE.RGBAFormat, THREE.UnsignedByteType);
    this.mask.minFilter = THREE.LinearFilter; this.mask.magFilter = THREE.LinearFilter;
    this.mask.wrapS = this.mask.wrapT = THREE.ClampToEdgeWrapping;
    this.mask.needsUpdate = true;
    // what the shaders that read it share
    this.u = {
      tSim: { value: null }, tMask: { value: this.mask }, uSimBox: { value: new THREE.Vector4(box.x0, box.z0, box.w, box.l) },
      uSimTexel: { value: new THREE.Vector2(1 / this.W, 1 / this.H) }, uSimOn: { value: 0 },
    };
    if (!withSim) { // (a 1 x 1 zero for the shaders that read it)
      this.u.tSim.value = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1, THREE.RGBAFormat, THREE.UnsignedByteType);
      this.u.tSim.value.needsUpdate = true;
      return;
    }
    const make = () => new THREE.WebGLRenderTarget(this.W, this.H, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
    this.targets = [make(), make()];
    this.u.tSim.value = this.targets[0].texture;
    const k = (SIM.c * SIM.dt) / cell;
    this.step = {
      tPrev: { value: this.targets[0].texture }, tMask: { value: this.mask }, uTexel: { value: new THREE.Vector2(1 / this.W, 1 / this.H) },
      uK: { value: k * k }, uDamp: { value: SIM.damp }, uShore: { value: SIM.shore }, uReady: { value: 0 }, uBox: { value: new THREE.Vector4(box.x0, box.z0, box.w, box.l) },
      uImp: { value: Array.from({ length: 32 }, () => new THREE.Vector4()) }, uN: { value: 0 },
    };
    const mat = new THREE.ShaderMaterial({ uniforms: this.step, vertexShader: STEP_VERT, fragmentShader: STEP_FRAG, depthTest: false, depthWrite: false, blending: THREE.NoBlending });
    this.scene = new THREE.Scene(); this.scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat)); this.cam = new THREE.Camera();
    this.mat = mat;
  }

  // a dent in the water: `amp` units deep (negative lifts it), `sigma` units across
  splat(x, z, sigma, amp) {
    if (!this.withSim || !Number.isFinite(x + z + amp)) return;
    if (this.pending.length < 64) this.pending.push([x, z, sigma, amp]);
  }

  // one frame: step the field (only while the pool is in the frame; coming back after a few seconds out of it, it starts from still water)
  update(renderer, dt, inView) {
    if (!this.withSim) return;
    if (!inView) {
      this.hidden += dt; this.pending.length = 0;
      if (this.hidden > 3 && this.ready) this._clear(renderer);
      this.u.uSimOn.value = this.ready ? 1 : 0;
      return;
    }
    this.hidden = 0;
    this.acc = Math.min(this.acc + dt, SIM.dt * 3);
    const prevRT = renderer.getRenderTarget(), au = renderer.autoClear;
    renderer.autoClear = false;
    let n = 0;
    while (this.acc >= SIM.dt - 1e-6 && n < 3) {
      this.acc -= SIM.dt; n++;
      const m = Math.min(32, this.pending.length), arr = this.step.uImp.value;
      for (let i = 0; i < m; i++) arr[i].set(...this.pending[i]);
      this.step.uN.value = m; this.pending = this.pending.slice(m);
      this.step.tPrev.value = this.targets[this.index].texture;
      this.index = 1 - this.index;
      renderer.setRenderTarget(this.targets[this.index]);
      renderer.render(this.scene, this.cam);
      this.step.uReady.value = 1; this.ready = 1;
    }
    renderer.setRenderTarget(prevRT); renderer.autoClear = au;
    this.u.tSim.value = this.targets[this.index].texture;
    this.u.uSimOn.value = this.ready ? 1 : 0;
  }

  _clear(renderer) {
    const prevRT = renderer.getRenderTarget();
    for (const t of this.targets) { renderer.setRenderTarget(t); renderer.clear(); }
    renderer.setRenderTarget(prevRT);
    this.step.uReady.value = 0; this.ready = 0; this.pending.length = 0;
  }
}
