import * as T from 'three';
import { V, Y, H, PI, at, frame, clamp, drip, poolY, smooth } from './math.js';
import { through, windowBounds } from './gates.js';
import { vertex, stone, water, waterVertex, portalVertex, portalFrag, skyVertex, skyFrag } from './shaders.js';
import { silver } from './silver.js';
import { Speculum, limits } from './speculum.js';
import { Post } from './post.js';
import { depthPass } from './slices.js';
const noop = new T.Vector4(0, 0, 0, 1);
const vec4 = (x, y, z, w) => new T.Vector4(x, y, z, w);
const uncropped = { cx: 0, cy: 0, sx: 1, sy: 1 };
const cut = (plane) => vec4(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
const worldIndex = { C: 0, N: 1, O: 2, F: 3, R1: 4, R2: 4, R3: 4, E: 5, G: 6 };
export class Room {
  constructor(id, assets) {
    this.id = id;
    this.dormant = id === 'E' || id === 'G';
    this.scene = new T.Scene();
    this.scene.name = id;
    this.gates = [];
    this.solids = [];
    this.small = [];
    this.partial = [];
    const sun = {
      C: [-1.085, 1, -0.43],
      N: [-0.889, 1, 0.353],
      O: [-0.36, 1, 0.22],
      F: [-0.73, 1, -0.46],
      E: [-0.341, 1, 0.314],
      G: [0.552, 1, -0.273],
    };
    this.sun = V(...(sun[id] || [0.22, 1, 0.1])).normalize();
    this.u = {};
    const [lo, hi] = limits(id);
    const values = {
      uDoor: 0,
      uHinge: 0,
      uLantern: V(0.863, 6.822, -8.838),
      uPixels: 1,
      uDensity: 1,
      uShore: V(poolY, poolY, 0),
      uMoistTime: 0,
      uGnomon: assets.dummyDepth,
      uGnomonVP: new T.Matrix4(),
      uBaked: 0,
      uField: null,
      uMapMin: V(),
      uMapSize: V(1, 1, 1),
      uCell: V(),
      uTime: 0,
      uWorld: worldIndex[id],
      uCut: noop.clone(),
      uCut2: noop.clone(),
      uSun: this.sun,
      uQuality: 2,
      uBall: V(10000, 0, 0),
      uBallInv: new T.Matrix3(),
      uReach: 100,
      uStrata: assets.strata,
      uGrit: assets.grit,
      uCirrus: assets.cirrus,
      uExposure: id === 'F' ? 0.98 : id === 'E' ? 0.835 : id === 'G' ? 0.811 : 1,
      uDust: id === 'N' ? 0.0043 : 0.0027,
      uMirror: assets.dummy,
      uMirrorVP: new T.Matrix4(),
      uMirrorUV: vec4(1, 1, 0, 0),
      uMirrorFill: new T.Vector2(1, 1),
      uHasMirror: 0,
      uEnv: null,
      uLive: null,
      uProbe: vec4(0, 0, 0, 0),
      uBoxLo: lo,
      uBoxHi: hi,
      uHasEnv: 0,
      uLens: null,
      uSunDepth: assets.dummyDepth,
      uShadowVP: new T.Matrix4(),
      uTexel: 1 / 2048,
      uHasShadow: 0,
      uDrop: [vec4(0, 0, -1, 0), vec4(0, 0, -1, 0), vec4(0, 0, -1, 0), vec4(0, 0, -1, 0)],
      uTrace: -1,
      uSource: V(),
      uLod: 1,
      uLamp: 0,
      uRake: V(),
      uTarget: V(),
      uRakingDepth: assets.dummyDepth,
      uRakingVP: new T.Matrix4(),
    };
    for (const [k, value] of Object.entries(values)) this.u[k] = { value };
    this.mat = new T.ShaderMaterial({
      uniforms: this.u,
      vertexShader: vertex,
      fragmentShader: stone,
      side: T.DoubleSide,
    });
    const sky = (this.sky = new T.Mesh(
      new T.BoxGeometry(1, 1, 1),
      new T.ShaderMaterial({
        uniforms: this.u,
        vertexShader: skyVertex,
        fragmentShader: skyFrag,
        side: T.BackSide,
        depthWrite: false,
        depthFunc: T.LessEqualDepth,
      })
    ));
    sky.name = 'Atrium light';
    sky.frustumCulled = false;
    sky.renderOrder = 20000;
    sky.userData.cast = false;
    this.scene.add(sky);
    this.flat = id === 'C' ? poolY : 0;
  }
  apertures() {
    for (const g of this.gates) {
      const geo = new T.PlaneGeometry(2, 2);
      const mat = new T.ShaderMaterial({
        vertexShader: portalVertex,
        fragmentShader: portalFrag,
        uniforms: {
          uPrepared: { value: 0 },
          uStorage: { value: vec4(1, 1, 0, 0) },
          uClipA: { value: noop.clone() },
          uClipB: { value: noop.clone() },
          uEye: { value: V() },
          uRay: { value: new T.Matrix3() },
          uSize: { value: vec4(g.width / 2, g.height, 1, 0) },
          uView: { value: null },
          uBox: { value: vec4(0, 0, 1, 1) },
        },
        side: T.DoubleSide,
        depthWrite: true,
        depthTest: true,
      });
      const plate = (g.plate = new T.Mesh(geo, mat));
      plate.position.copy(g.center);
      plate.quaternion.copy(g.q);
      plate.userData.cast = false;
      plate.frustumCulled = false;
      plate.name = g.id;
      plate.visible = false;
      plate.renderOrder = -500;
      this.scene.add(plate);
    }
  }
  pool() {
    const geo = new T.PlaneGeometry(6.76, 10.18, 156, 234);
    geo.rotateX(-H);
    const mesh = (this.lake = new T.Mesh(
      geo,
      new T.ShaderMaterial({
        vertexShader: waterVertex,
        fragmentShader: water,
        uniforms: {
          ...this.u,
          uMirror: { value: this.u.uMirror.value },
          uHasMirror: { value: 0 },
          uMirrorVP: { value: new T.Matrix4() },
          uMirrorUV: { value: vec4(1, 1, 0, 0) },
          uMirrorFill: { value: new T.Vector2(1, 1) },
        },
        side: T.DoubleSide,
      })
    ));
    mesh.position.y = poolY;
    mesh.userData.cast = false;
    mesh.name = 'The pool';
    this.scene.add(mesh);
    return mesh;
  }
}
export class Gallery {
  constructor(canvas, assets) {
    const gl = (this.gl = new T.WebGLRenderer({
      canvas,
      alpha: false,
      antialias: false,
      powerPreference: 'high-performance',
      stencil: false,
      preserveDrawingBuffer: false,
    }));
    gl.setPixelRatio(1);
    gl.info.autoReset = false;
    gl.setClearColor(0x9f9381, 1);
    this.post = new Post();
    this.bridge = new Post();
    this.bridgeColor = new T.WebGLRenderTarget(1, 1, { depthBuffer: false });
    this.cam = new T.PerspectiveCamera(54, 1, 0.014, 260);
    this.assets = assets;
    this.assets.dummyDepth = new T.DepthTexture(1, 1, T.UnsignedIntType);
    this.assets.dummyDepth.compareFunction = T.LessEqualCompare;
    this.depthFallback = new T.WebGLRenderTarget(1, 1, { depthTexture: this.assets.dummyDepth });
    gl.setRenderTarget(this.depthFallback);
    gl.clear();
    gl.setRenderTarget(null);
    this.assets.dummy = new T.DataTexture(new Uint8Array([32, 27, 22, 255]), 1, 1);
    this.assets.dummy.needsUpdate = true;
    this.targets = [];
    this.mirrors = [];
    this.rooms = {};
    for (const id in worldIndex) this.rooms[id] = new Room(id, this.assets);
    this.shadowMat = new T.MeshBasicMaterial({ side: T.DoubleSide, colorWrite: false });
    this.options = { level: 2, grade: true, beams: true, bloom: true, dof: false, focus: 4, lamp: false };
    this.size = { w: 1, h: 1 };
    this.pass = 0;
    this.speculum = new Speculum(this);
    this.paving = [-1, 1].map((sign) => ({
      corners: [V(-4, 0, 5.67 * sign), V(4, 0, 5.67 * sign), V(4, 0, 15.45 * sign), V(-4, 0, 15.45 * sign)],
    }));
    this.paving.push({ corners: [V(6.34, 0, 1.32), V(12.09, 0, 1.32), V(12.09, 0, 2.84), V(6.34, 0, 2.84)] });
  }
  async prepareOptics() {
    await this.gl.compileAsync(this.rooms.E.scene, this.cam);
  }
  resize(w, h) {
    const dropped = this.options.level < this.lastLevel;
    const smaller = w < 0.851 * (this.allocatedW || 0) || h < 0.851 * (this.allocatedH || 0);
    if (dropped || smaller) {
      // Portals share a high-water pool while the film is running. A
      // resolution or orientation change *must* give that storage back.
      this.rooms.E.prism?.free();
      this.speculum.free();
      for (const t of [...this.targets, ...this.mirrors]) t?.dispose();
      this.targets.length = this.mirrors.length = 0;
      this.bridge.resize(1, 1);
      this.bridgeColor.setSize(1, 1);
      for (const t of this.post.temporal.targets) t.setSize(1, 1);
      this.post.temporal.forget();
      this.allocatedW = this.allocatedH = 0;
    }
    this.allocatedW = Math.max(this.allocatedW || 0, w);
    this.allocatedH = Math.max(this.allocatedH || 0, h);
    this.lastLevel = this.options.level;
    if (w !== this.size.w || h !== this.size.h) this.gl.setSize(w, h, false);
    this.size = { w, h };
    this.post.resize(w, h);
  }
  shade(r, update = false) {
    const params = {
      C: [3072, 40, 38, V(0, 5, 0)],
      N: [3072, 68, 99, V(0, 7, -2)],
      O: [2048, 32, 32, V(0, 4, 0)],
      F: [1536, 83, 83, V(0, 4, 0)],
      E: [2560, 41, 43, V(0, 4.74, 0)],
      G: [2048, 33, 36, V(0, 3.45, 0)],
    }[r.id];
    if (!params || r.dormant) return;
    const [s, w, h, center] = params;
    const dim = Math.min(s, this.gl.capabilities.maxTextureSize, this.smallScreen ? 2048 : 4096);
    if (!r.shadow) {
      const depthTexture = new T.DepthTexture(dim, dim, T.UnsignedIntType);
      depthTexture.compareFunction = T.LessEqualCompare;
      depthTexture.minFilter = T.LinearFilter;
      depthTexture.magFilter = T.LinearFilter;
      r.shadow = new T.WebGLRenderTarget(dim, dim, { depthTexture, format: T.RedFormat });
      r.sunCam = new T.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, 0.1, 194);
      r.sunCam.position.copy(center).addScaledVector(r.sun, 89);
      r.sunCam.lookAt(center);
      r.sunCam.updateMatrixWorld();
      r.u.uShadowVP.value.multiplyMatrices(r.sunCam.projectionMatrix, r.sunCam.matrixWorldInverse);
      r.u.uTexel.value = 1 / dim;
      r.u.uSunDepth.value = depthTexture;
    }
    const hidden = [];
    r.scene.traverse((obj) => {
      if (obj.visible && (obj.userData.cast === false || obj.userData.range)) {
        hidden.push(obj);
        obj.visible = false;
      }
    });
    this.gl.setRenderTarget(r.shadow);
    depthPass(this.gl, r, r.sunCam, this.shadowMat);
    r.u.uHasShadow.value = 1;
    for (const o of hidden) o.visible = true;
    this.gl.setRenderTarget(null);
  }
  surroundings(r) {
    if (r.env || r.dormant) return;
    const at = { C: [0, 2.45, -1], N: [0, 3, -6], O: [0, 4.91, 0], F: [1, 3, 1] }[r.id] || [0, 1.74, 0];
    const cube = new T.WebGLCubeRenderTarget(r.id.startsWith('R') ? 64 : 128, {
      generateMipmaps: true,
      minFilter: T.LinearMipmapLinearFilter,
    });
    const c = new T.CubeCamera(0.09, 202, cube);
    c.position.set(...at);
    for (const g of r.gates) g.plate.visible = false;
    r.u.uCut.value.copy(noop);
    r.u.uCut2.value.copy(noop);
    r.u.uHasMirror.value = 0;
    r.u.uMirror.value = this.assets.dummy;
    const movable = (r.activeGlass || []).filter((m) => m.visible);
    for (const m of movable) m.visible = false;
    c.update(this.gl, r.scene);
    for (const m of movable) m.visible = true;
    r.env = cube;
    r.u.uEnv.value = cube.texture;
    r.u.uHasEnv.value = 1;
    if (r.id === 'C') {
      // Sample the court just above the meniscus; this is the scene seen
      // through the tiny refracting sphere, not the room probe at eye height.
      const lens = new T.WebGLCubeRenderTarget(this.smallScreen ? 192 : 384, {
        generateMipmaps: true,
        minFilter: T.LinearMipmapLinearFilter,
      });
      const eye = new T.CubeCamera(0.036, 190, lens);
      eye.position.copy(drip);
      eye.position.y += 0.121;
      eye.update(this.gl, r.scene);
      r.lens = lens;
      r.u.uLens.value = lens.texture;
    }
  }
  init() {
    for (const r of Object.values(this.rooms)) r.apertures();
    this.rooms.C.pool();
  }
  // Bucket crops by size to avoid reallocating textures on each frame.
  target(w, h, mirror = false) {
    const buckets = mirror ? this.mirrors : this.targets;
    const slot = mirror ? this.stat.mirrors++ : this.stat.views++;
    const unit = (n) => Math.max(64, Math.ceil(n / 128) * 128);
    let W = unit(w),
      H = unit(h);
    let t = buckets[slot];
    if (!t) {
      t = buckets[slot] = new T.WebGLRenderTarget(
        W,
        H,
        mirror ? { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter } : {}
      );
    } else if (t.width < W || t.height < H) {
      t.setSize(Math.max(t.width, W), Math.max(t.height, H));
    }
    {
      t.usedW = Math.max(32, Math.ceil(w));
      t.usedH = Math.max(32, Math.ceil(h));
      t.viewport.set(0, 0, t.usedW, t.usedH);
      t.scissor.copy(t.viewport);
      t.scissorTest = true;
    }
    return t;
  }
  // Attachment arithmetic rather than a made-up VRAM reading. Excludes
  // tiling, driver allocations, geometry, materials and the swap chain.
  allocations() {
    const list = [
      this.depthFallback,
      this.post.hd,
      this.post.low,
      ...this.post.temporal.targets,
      ...this.post.readings,
      this.bridge.hd,
      this.bridge.low,
      this.bridgeColor,
      this.conservation,
      ...this.mirrors,
      ...this.targets,
    ];
    for (const r of Object.values(this.rooms)) list.push(r.shadow, r.env, r.lens);
    list.push(this.instrumentShadow, this.speculum.target);
    return list.filter(Boolean);
  }
  contextLost() {
    // The GL names are already invalid. Let the original renderer release
    // its dispose listeners *before* Three installs the new context.
    // Otherwise a later resize deletes handles belonging to the old one.
    this.rooms.E.prism?.free();
    this.speculum.free();
    for (const target of this.allocations()) target.dispose();
    this.post.temporal.forget();
    this.post.meterReset = true;
    this.bridge.temporal.forget();
    this.targets.length = this.mirrors.length = 0;
    for (const r of Object.values(this.rooms)) {
      r.env = r.lens = null;
      r.u.uHasEnv.value = 0;
      r.u.uEnv.value = r.u.uLens.value = r.u.uLive.value = null;
      // The pools own independent reflected eyes. Their previous
      // textures must not be sampled during the room-probe rebuild.
      for (const u of [r.u, r.lake?.material.uniforms, r.upper?.material.uniforms]) {
        if (!u) continue;
        u.uHasMirror.value = 0;
        u.uMirror.value = this.assets.dummy;
      }
    }
  }
  contextReady() {
    this.gl.setClearColor(0x9f9381, 1);
    this.gl.setRenderTarget(this.depthFallback);
    this.gl.clear();
    this.gl.setRenderTarget(null);
    for (const r of Object.values(this.rooms)) this.shade(r);
    for (const r of Object.values(this.rooms)) this.surroundings(r);
  }
  framebufferMiB() {
    const list = this.allocations();
    const glass = this.rooms.E.prism?.buffer?.image;
    let bytes = glass ? glass.width * glass.height * 4 : 0;
    for (const t of list) {
      if (!t) continue;
      const area = t.width * t.height,
        channels = t.texture.format === T.RedFormat ? 1 : 4;
      bytes +=
        area *
        (t.isWebGLCubeRenderTarget ? 6 : 1) *
        (channels * (t.texture.generateMipmaps ? 4 / 3 : 1) + (t.depthBuffer ? 4 : 0));
    }
    return +(bytes / 1048576).toFixed(1);
  }
  // Once the near plane is straddling, an entire frustum may be in
  // the next room. Test all four rays, rather than assuming the centre
  // ray is representative. This also avoids rasterising an invisible room.
  filled(cam, g) {
    const rel = new T.Matrix4().multiplyMatrices(g.inv, cam.matrixWorld);
    const o = V().setFromMatrixPosition(rel),
      e = cam.projectionMatrix.elements;
    for (const x of [-1, 1])
      for (const y of [-1, 1]) {
        const v = V((x + e[8]) / e[0], (y + e[9]) / e[5], -1).transformDirection(rel);
        if (v.z > -0.00001) return false;
        const d = Math.max(0, -o.z / v.z),
          a = o.x + v.x * d,
          b = o.y + v.y * d;
        if (Math.abs(a) > g.width * 0.5 - 0.049 || b < 0.062 || b > g.height - 0.047) return false;
      }
    return true;
  }
  frame(r, cam, out, level = 0, incoming = null, reflect = false, plane = noop, extra = noop, sheet = 0) {
    const opts = this.options,
      quality = opts.level;
    this.stat.depth = Math.max(this.stat.depth, level);
    if ((!r.shadow || r.redrawSun) && !r.id.startsWith('R')) {
      this.shade(r);
      r.redrawSun = false;
    }
    if ((r.id === 'E' || r.id === 'G') && !r.env) this.surroundings(r);
    const u = r.u;
    const vp = new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    const active = [],
      w = out.usedW || out.width,
      h = out.usedH || out.height;
    this.stat.pixels += w * h;
    const maxDepth = reflect ? 1 : quality >= 1 ? 4 : 2;
    const budget = quality === 3 ? 15 : quality > 0 ? 10 : 6;
    if (level < maxDepth && this.stat.views < budget) {
      for (const g of r.gates) {
        if (!g.enabled || g === incoming || g.side(cam.position) < -1e-8 || !g.open) continue;
        if (g.maxDistance && (reflect || level > 0 || g.center.distanceTo(cam.position) > g.maxDistance))
          continue;
        if (incoming && g.corners.every((p) => incoming.side(p) < -0.001)) continue;
        const b =
          g.side(cam.position) < 0.00012 && g.contains(cam.position, -0.0001)
            ? uncropped
            : windowBounds(g, vp, w, h);
        if (!b || b.sx * b.sy * w * h < 20) continue;
        active.push({ g, b, area: b.sx * b.sy * w * h });
      }
      active.sort((a, b) => b.area - a.area);
    }
    for (const a of active) {
      if (this.stat.views >= budget) break;
      const { g, b } = a;
      // A live full-frame exit gets the destination's depth, directional
      // shadows and reflected eye as the visitor approaches. Only light and
      // depth effects are applied here; print curve and AA are applied once.
      const dist = g.side(cam.position);
      const bridge =
        level === 0 &&
        !reflect &&
        !incoming &&
        !g.optical &&
        a === active[0] &&
        quality > 0 &&
        dist < 1.87 &&
        b.sx * b.sy > 0.17;
      if (bridge) {
        const weight = (1 - smooth(0.33, 1.87, dist)) * smooth(0.17, 0.69, b.sx * b.sy);
        const c = through(cam, g, uncropped);
        this.bridge.resize(w, h);
        this.bridgeColor.setSize(w, h);
        this.frame(g.out.room, c, this.bridge.hd, 0, g.out, false, cut(g.out.plane), noop, sheet ^ g.flip);
        this.bridge.run(this.gl, g.out.room, c, this.options, this.bridgeColor, weight);
        a.texture = this.bridgeColor.texture;
        a.b = uncropped;
        a.lit = weight;
        this.stat.bridge = true;
        this.stat.views++;
        this.stat.depth = Math.max(this.stat.depth, 1);
        continue;
      }
      const scale = level ? 0.72 : quality === 0 ? 0.71 : quality === 1 ? 0.9 : 1;
      const c = through(cam, g, b);
      const target = this.target(
        Math.min(w, this.size.w) * b.sx * scale,
        Math.min(h, this.size.h) * b.sy * scale
      );
      this.frame(g.out.room, c, target, level + 1, g.out, reflect, cut(g.out.plane), noop, sheet ^ g.flip);
      a.texture = target.texture;
      a.storage = vec4(
        target.usedW / target.width,
        target.usedH / target.height,
        0.5 / target.width,
        0.5 / target.height
      );
    }
    let mirror = null,
      pavement = null,
      ceiling = null;
    // A second reflected eye, not a texture scrolling on the water.
    const mirrorPass =
      !reflect &&
      cam.position.y > r.flat + 0.01 &&
      ((level === 0 && (r.id === 'C' || (quality >= 2 && ['O', 'E', 'G', 'N'].includes(r.id)))) ||
        (r.id === 'C' &&
          level === 1 &&
          w * h > (quality === 3 ? 58000 : 178000) &&
          quality >= 1 &&
          this.stat.mirrors < 2));
    // A fully enclosing aperture above a horizontal floor blocks every
    // ray to that floor. Test all four corners, with a margin for the
    // bevel and the slightly perturbed normal. The exit's own reflected
    // eye is independent. Retain the source reflection at any grazing edge.
    const noFloor =
      mirrorPass &&
      cam.position.y > 0.036 &&
      active.some(({ g, texture }) => !!texture && g.up.y > 0.999999 && g.base.y >= 0 && this.filled(cam, g));
    if (mirrorPass && !noFloor) {
      const lake = r.lake?.material.uniforms;
      const fscale =
        level === 0
          ? r.id === 'C' || r.id === 'O'
            ? [0.34, 0.46, 0.65, 0.9][quality]
            : quality === 3
              ? 0.54
              : 0.392
          : 0.48;
      mirror = silver(this, r, cam, r.flat, level, sheet, w, h, fscale, lake || u, !!lake && quality >= 2);
      // Court stone and water are separate planes. At low tide the
      // reflected eye for the pool is 23 cm too low for the marble.
      if (
        lake &&
        quality >= 2 &&
        !level &&
        cam.position.y > 0.028 &&
        cam.position.y < 6.21 &&
        this.paving.some((p) => windowBounds(p, vp, w, h)) &&
        this.options.paving !== false
      ) {
        pavement = silver(this, r, cam, 0, 0, sheet, w, h, quality === 3 ? 0.486 : 0.382, u, false, 1, 0.013);
        this.stat.pavement = !!pavement;
      }
    }
    // The suspended reservoir needs its own reflected eye; reusing the
    // basin's photograph would move a reflected column the wrong way.
    if (r.inverted && !reflect && !level && cam.position.y < r.upper.position.y - 0.01) {
      const scale = [0.316, 0.404, 0.574, 0.823][quality];
      ceiling = silver(
        this,
        r,
        cam,
        r.upper.position.y,
        level,
        sheet,
        w,
        h,
        scale,
        r.upper.material.uniforms,
        true,
        -1
      );
    }
    for (const g of r.gates) g.plate.visible = false;
    for (const { g, b, texture, lit = 0, storage } of active) {
      if (!texture) continue;
      g.plate.visible = true;
      const uniforms = g.plate.material.uniforms;
      if (storage) uniforms.uStorage.value.copy(storage);
      else uniforms.uStorage.value.set(1, 1, 0, 0);
      uniforms.uPrepared.value = lit;
      uniforms.uView.value = texture;
      uniforms.uBox.value.set(b.cx, b.cy, b.sx, b.sy);
      const m = new T.Matrix4().multiplyMatrices(g.inv, cam.matrixWorld),
        e = cam.projectionMatrix.elements;
      const ray = new T.Matrix3().set(1 / e[0], 0, e[8] / e[0], 0, 1 / e[5], e[9] / e[5], 0, 0, -1);
      uniforms.uEye.value.setFromMatrixPosition(m);
      uniforms.uRay.value.setFromMatrix4(m).multiply(ray);
      const mt = g.m.clone().transpose();
      uniforms.uClipA.value.copy(plane).applyMatrix4(mt);
      uniforms.uClipB.value.copy(extra).applyMatrix4(mt);
      uniforms.uSize.value.z = 0.5 - 0.5 * e[10];
      uniforms.uSize.value.w = 0.5 * e[14];
    }
    if (r.lake) {
      r.lake.visible = !reflect || !!this.capture;
      const lake = r.lake.material.uniforms;
      lake.uMirror.value = mirror ? mirror.texture : this.assets.dummy;
      lake.uHasMirror.value = mirror ? 1 : 0;
      // One reflection in economy mode. At high quality use the dedicated
      // floor eye where visible, or the local live field outside the crop.
      if (quality >= 2) mirror = pavement;
      else {
        u.uMirrorVP.value.copy(lake.uMirrorVP.value);
        u.uMirrorUV.value.copy(lake.uMirrorUV.value);
        u.uMirrorFill.value.copy(lake.uMirrorFill.value);
      }
    }
    if (r.upper) {
      r.upper.visible = r.inverted && !reflect;
      const v = r.upper.material.uniforms;
      v.uMirror.value = ceiling ? ceiling.texture : this.assets.dummy;
      v.uHasMirror.value = ceiling ? 1 : 0;
    }
    u.uCut.value.copy(plane);
    u.uCut2.value.copy(extra);
    u.uMirror.value = mirror ? mirror.texture : this.assets.dummy;
    u.uHasMirror.value = mirror ? 1 : 0;
    u.uQuality.value = quality;
    const detail =
      clamp(Math.sqrt((h * Math.abs(cam.projectionMatrix.elements[5])) / 2160), 0.4, 1.67) *
      [0.62, 0.87, 1, 1.07][quality];
    u.uLod.value = 13.4 * detail;
    for (const m of r.small) {
      const bs = m.geometry.boundingSphere;
      const d = bs.center.distanceTo(cam.position) - bs.radius;
      m.visible = d < m.userData.range * detail;
    }
    if (r.motes) {
      u.uPixels.value = Math.abs(cam.projectionMatrix.elements[5]) * h * 0.5;
      u.uDensity.value = this.options.gentle ? 0.48 : 0.94;
      r.motes.visible = !!opts.beams && !reflect && quality > 0 && level < 2;
    }
    for (const m of r.partial) m.onEye?.(cam, reflect, level);
    // Layer zero is shared stone and water; 1/2 are the two sides of a
    // worldline crossing the self-paired oculus (including clipped caps).
    cam.layers.mask = 1 | (2 << sheet);
    this.gl.setRenderTarget(out, out.face || 0);
    const glass = r.prism;
    if (glass && level === 0 && !reflect && r.instruments) glass.prepare(w, h, cam, quality);
    this.gl.render(r.scene, cam);
    if (glass) glass.stop();
    this.stat.passes++;
  }
  // An actual low, directional conservation lamp. Its short shadow
  // frustum picks out the mark, wire and crystalline edges at millimetre scale.
  lamp(r, cam) {
    for (const p of Object.values(this.rooms)) p.u.uLamp.value = 0;
    if (!this.options.lamp) return;
    const u = r.u,
      eye = cam.position,
      forward = cam.getWorldDirection(V());
    const focus = eye.clone().addScaledVector(forward, 1.39);
    let score = 0.856,
      sample = false;
    for (const x of r.studies || []) {
      const p = V(...x.p).add(V(0, x.id === 'winch' ? 1.2 : 1.104, 0.04));
      const d = V().subVectors(p, eye),
        dist = d.length(),
        k = d.normalize().dot(forward);
      const value = dist < 0.82 ? 1.5 - dist * 0.1 : k - 0.002 * dist;
      if (value > score) {
        score = value;
        focus.copy(p);
        sample = x.id === 'fossil';
      }
    }
    const l = V().copy(forward).setY(0);
    if (l.lengthSq() < 1e-6) l.set(-1, 0, 0.2);
    l.normalize()
      .applyAxisAngle(Y, sample ? 2.149 : -0.681)
      .setY(sample ? 0.37 : 0.291)
      .normalize();
    const s = this.smallScreen ? 768 : 1536;
    if (!this.conservation) {
      const d = new T.DepthTexture(s, s, T.UnsignedIntType);
      d.compareFunction = T.LessEqualCompare;
      d.minFilter = d.magFilter = T.LinearFilter;
      this.conservation = new T.WebGLRenderTarget(s, s, { depthTexture: d, format: T.RedFormat });
      this.lowSun = new T.OrthographicCamera(-1.21, 1.21, 1.21, -1.21, 0.018, 4.13);
    }
    const c = this.lowSun;
    c.position.copy(focus).addScaledVector(l, 2.05);
    c.lookAt(focus);
    c.updateMatrixWorld();
    u.uRakingVP.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
    u.uRake.value.copy(l);
    u.uTarget.value.copy(focus);
    u.uRakingDepth.value = this.conservation.depthTexture;
    const hide = [];
    r.scene.traverseVisible((m) => {
      if (!m.isMesh) return;
      if ((m.userData.cast === false && !m.userData.range) || m === r.sky || m.name === 'The pool') {
        hide.push(m);
        m.visible = false;
      }
    });
    for (const m of r.small) m.visible = true;
    this.gl.setRenderTarget(this.conservation);
    depthPass(this.gl, r, c, this.shadowMat);
    this.gl.setRenderTarget(null);
    for (const m of hide) m.visible = true;
    u.uLamp.value = 1;
  }
  draw(pose, filter = 'centre') {
    const cam = this.cam,
      r = this.rooms[pose.room];
    const { w, h } = this.size;
    cam.position.copy(pose.p);
    cam.quaternion.copy(pose.q);
    cam.aspect = w / h;
    const base = ((pose.fov || 54) * Math.PI) / 360;
    cam.fov =
      (360 / Math.PI) * Math.atan(Math.tan(base) * clamp(Math.pow(1.68 / cam.aspect, 0.59), 0.95, 1.84));
    cam.near = pose.near || 0.012;
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    this.post.temporal.jitter(cam, w, h, filter);
    const gl = this.gl;
    gl.info.reset();
    this.pass++;
    this.stat = { views: 0, depth: 0, passes: 0, mirrors: 0, pixels: 0, filter };
    this.lamp(r, cam);
    const fold = this.rooms.F;
    if (
      (r.id === 'F' || r.id === 'O' || r.id === 'N') &&
      fold.shadowKey !== fold.fourthKey &&
      // Preserve the two-frame cadence in motion, but a seek, manual
      // fold or return from another room must not inherit a stale sun.
      (this.pass % 2 === 0 ||
        r.id !== 'F' ||
        filter === 'still' ||
        !fold.shadowAngles ||
        fold.fourthAngles.some((v, i) => Math.abs(v - fold.shadowAngles[i]) > 0.006))
    ) {
      this.shade(fold, true);
      fold.shadowKey = fold.fourthKey;
      fold.shadowAngles = fold.fourthAngles;
    }
    this.speculum.update(r, cam, pose.sheet || 0);
    this.options.focus = pose.focus || 4;
    const gate = r.gates.find(
      (g) =>
        g.open &&
        g.enabled &&
        g.side(cam.position) >= -1e-8 &&
        !g.optical &&
        g.side(cam.position) < 0.192 &&
        g.contains(cam.position, 0.046) &&
        cam.position.distanceToSquared(r.u.uBall.value) > 0.21 &&
        this.filled(cam, g)
    );
    if (gate) {
      const exit = through(cam, gate, uncropped),
        room = gate.out.room;
      this.frame(
        room,
        exit,
        this.post.hd,
        0,
        gate.out,
        false,
        cut(gate.out.plane),
        noop,
        pose.sheet ^ gate.flip
      );
      this.post.run(gl, room, exit, this.options);
      this.stat.promoted = gate.id;
      this.stat.views++;
      this.stat.depth = Math.max(this.stat.depth, 1);
    } else {
      this.frame(r, cam, this.post.hd, 0, null, false, noop, noop, pose.sheet || 0);
      this.post.run(gl, r, cam, this.options);
    }
    const info = gl.info;
    Object.assign(this.stat, {
      mp: Math.round(this.stat.pixels * 0.0001) * 0.01,
      calls: info.render.calls,
      triangles: info.render.triangles,
      tex: info.memory.textures,
      geo: info.memory.geometries,
      programs: info.programs.length,
    });
    return this.stat;
  }
}
