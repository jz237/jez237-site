// The stage: renderer, camera rig, light, post chain, and the living sky, star, planets and medium.
import * as THREE from '../vendor/three-bellwether.min.js';
import { createMedium } from './medium.js';
import { createSky, PALETTE_NAMES, DUST } from './sky.js';
import { createStar, createPlanets, companionClass, STAR_CLASS_NAMES } from './star.js';
import { noise4, hash21, seeded } from './noise.js';
const { TSL } = THREE;
const { Fn, If, Loop, vec2, vec3, vec4, float, int, uniform, screenUV, screenCoordinate, mix, smoothstep, clamp, max, dot, length, pass, color, sRGBTransferOETF, interleavedGradientNoise } = TSL;

export const QUALITIES = ['low', 'medium', 'high', 'ultra'];
const Q = {
  ultra: { dpr: 2, pixels: 8.3e6, samples: 4, bloomScale: .5, rays: 40 },
  high: { dpr: 2, pixels: 5e6, samples: 4, bloomScale: .5, rays: 24 },
  medium: { dpr: 2, pixels: 2.4e6, samples: 4, bloomScale: .35, rays: 14 },
  low: { dpr: 1.5, pixels: 1.3e6, samples: 0, bloomScale: .25, rays: 0 },
};
const ease = (dt, k) => 1 - Math.exp(-dt * k), DEG = Math.PI / 180, clampN = THREE.MathUtils.clamp;

export async function createStage(canvas, { quality = 'auto', forceWebGL = false, reducedMotion = false } = {}) {
  let renderer;
  const make = gl => new THREE.WebGPURenderer({ canvas, forceWebGL: gl, antialias: false, alpha: false });
  try {
    renderer = make(forceWebGL || !navigator.gpu); await renderer.init();
  } catch (e) {
    try { renderer = make(true); await renderer.init(); } catch (e2) { const err = new Error('This browser could not start 3D graphics. Please update it, or switch on hardware acceleration in its settings.'); err.cause = e2; err.noGraphics = true; throw err; }
  }
  renderer.onDeviceLost = info => { stage.lost = true; console.warn('Graphics device lost: ' + (info.message || info.reason || 'unknown')); stage.onLost?.(info); };
  renderer.toneMapping = THREE.NoToneMapping; renderer.setClearColor(0x04060f, 1);
  const backend = renderer.backend.isWebGPUBackend ? 'webgpu' : 'webgl2';
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, 1, 1, 9000);
  const time = uniform(0), shared = { time, skySample: null };

  // ---- world ------------------------------------------------------------------------------------------------------
  const sky = createSky(renderer, shared, camera); shared.skySample = sky.skySample;
  const star = createStar(shared), twin = createStar(shared, { small: true }), planets = createPlanets(shared, star.uniforms, twin.uniforms), medium = createMedium(renderer, shared);
  twin.uniforms.presence.value = 0; scene.add(sky.group, star.group, twin.group, planets.group, medium.group);
  const key = new THREE.DirectionalLight('#fff0d6', 2.4); key.position.set(-70, 62, 34);
  const rim = new THREE.DirectionalLight('#7f9cff', 1.1); rim.position.set(40, 25, -70);
  const hemi = new THREE.HemisphereLight('#8ea2dc', '#3a2412', .5);
  scene.add(key, rim, hemi, key.target, rim.target);
  scene.environment = sky.environment(); scene.environmentIntensity = .85;

  // ---- camera rig -------------------------------------------------------------------------------------------------
  const rig = (() => {
    const now = { x: 0, y: 0, z: 0, yaw: 0, tilt: 50, dist: 220 }, goal = { ...now }, inset = { top: 0, right: 0, bottom: 0, left: 0 }, insetNow = { ...inset };
    let W = 1, H = 1, shake = 0, shakeT = 0, follow = null, frame = { x: 0, z: 0, r: 107 }, home = { r: 107, tilt: null }, pace = 5.5, push = 0, pushNow = 0, pushAt = null, kept = 0, user = { zoom: 1, yaw: 0, tilt: 0 }, dirty = true;
    // A push never moves the picture at once: lean is how far the aim has really gone toward pushAt, on a spring of its own,
    // and room is the share of the push that can be had before somebody would leave the page.
    const lean = { x: 0, z: 0, vx: 0, vz: 0 }; let room = 1, free = null;
    const limits = { tiltMin: 18, tiltMax: 86, zoomMin: .55, zoomMax: 3.6 };
    const base = () => W / H < .8 ? 66 : W / H < 1.2 ? 58 : 45;        // a phone held upright looks more steeply down, so the disc fills it
    // Distance and look-ahead that fit a ground circle of radius r exactly in the part of the screen the UI leaves free.
    function fit(r, tilt) {
      const ty = Math.tan(camera.fov * DEG / 2), tx = ty * W / H, fx = Math.max(.2, (W - inset.left - inset.right) / W), fy = Math.max(.2, (H - inset.top - inset.bottom) / H);
      const st = Math.sin(tilt * DEG), ct = Math.cos(tilt * DEG);
      let dist = r * 2.5, shift = 0;
      for (let k = 0; k < 24; k++) {
        let x1 = 0, y0 = 1e9, y1 = -1e9;
        for (let i = 0; i <= 24; i++) {
          const a = i / 24 * Math.PI, f = Math.cos(a) * r - shift, s = Math.sin(a) * r, depth = Math.max(1, dist + f * ct), y = f * st / depth / ty, x = s / depth / tx;
          x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        }
        const off = (y0 + y1) / 2, over = Math.max(x1 / fx, (y1 - y0) / 2 / fy) - 1;
        shift += off * ty * dist / st * .8; dist *= 1 + over * .75; if (Math.abs(off) + Math.abs(over) < 1e-6) break;
      }
      return { dist, shift };
    }
    const R = {
      now, goal, limits, manual: false, get insets() { return inset; }, get baseTilt() { return base(); },
      /** How briskly the camera eases to where it should be: 5.5 is quick, 1.5 is a slow drift. */
      get pace() { return pace; }, set pace(v) { pace = v; },
      /** The part of the page that nothing covers, in css pixels: {left, top, right, bottom}. */
      get free() { return free || { left: inset.left, top: inset.top, right: W - inset.right, bottom: H - inset.bottom }; }, setFree(b) { free = b; },
      /** Where the camera would stand to look at a ground circle: {x, z, dist, tilt, yaw}. x and z are what it looks at. */
      stand(x, z, r, tilt = base(), yaw = 0) { const f = fit(r, tilt); return { x: x - Math.sin(yaw) * f.shift, z: z - Math.cos(yaw) * f.shift, dist: f.dist, tilt, yaw }; },
      /** The other way about: the ground circle that somebody standing there is looking at. */
      circle(p) { const f = fit(100, p.tilt), r = p.dist / f.dist * 100, d = f.shift * r / 100; return { x: p.x + Math.sin(p.yaw) * d, z: p.z + Math.cos(p.yaw) * d, r, tilt: p.tilt, yaw: p.yaw }; },
      /** The middle of the picture on the page, and how many pixels one unit takes up at a distance of one. */
      get lens() { return { ox: W / 2 + (inset.left - inset.right) / 2, oy: H / 2 + (inset.top - inset.bottom) / 2, f: H / 2 / Math.tan(camera.fov * DEG / 2) }; },
      /** The framing that reset() returns to. */
      setHome(r, tilt = null) { home = { r, tilt }; },
      /** A short lean toward the picture that eases itself away: .05 is a nod, .15 is a lunge. at {x, z}: lean toward that. */
      punch(k, at = null) { if (reducedMotion) return; push = Math.min(.24, push + k); if (at) pushAt = { x: at.x, z: at.z }; },
      /** Everything that must stay on the page while the camera leans in: the ship, the star and every living Mute. null lets go. */
      keep(state) {
        kept = 0; if (!state?.ship) return; const put = (x, y, z) => { const q = keepers[kept] || (keepers[kept] = { x: 0, y: 0, z: 0 }); q.x = x; q.y = y; q.z = z; kept++; };
        put(state.ship.x, 9, state.ship.z); put(0, 4, 0); for (const m of state.mutes || []) if (m.hp > 0) put(m.x, m.boss ? 24 : m.r * 1.7 + 5, m.z);
        crown = -1; const m = state.mutes?.find(q => q.boss && q.hp > 0); if (m) { crown = kept; const tall = m.type === 'caesura' ? 27 : 24; put(m.x, tall, m.z); for (const p of m.parts || []) if (p.hp > 0) put(p.x, tall, p.z); }
      },
      /** Look at a ground circle. The user's own orbit and zoom are kept unless reset is true. */
      framing(x, z, r, { immediate = false, reset = false, tilt = null, yaw = null } = {}) { frame = { x, z, r, tilt, yaw }; if (reset) user = { zoom: 1, yaw: 0, tilt: 0 }; dirty = true; if (immediate) { solve(); R.snap(); } },
      reset() { follow = null; R.framing(0, 0, home.r, { reset: true, tilt: home.tilt }); },
      snap() { solve(); Object.assign(now, goal); Object.assign(insetNow, inset); lean.x = lean.z = lean.vx = lean.vz = 0; R.apply(); },
      orbit(dYaw, dTilt) { user.yaw += dYaw; user.tilt = clampN(user.tilt + dTilt, limits.tiltMin - base(), limits.tiltMax - base()); dirty = true; },
      zoom(f) { user.zoom = clampN(user.zoom * f, limits.zoomMin, limits.zoomMax); dirty = true; },
      pan(dx, dz) { const l = Math.hypot(frame.x + dx, frame.z + dz), k = l > 90 ? 90 / l : 1; frame.x = (frame.x + dx) * k; frame.z = (frame.z + dz) * k; dirty = true; },
      /** target: null, {x,z}, an Object3D, or a function returning {x,z}. */
      follow(t, weight = .35) { follow = t ? { t, weight } : null; dirty = true; },
      shake(k) { if (!reducedMotion) shake = Math.min(1.6, shake + k); },
      setInsets(o) { Object.assign(inset, o); dirty = true; },
      resize(w, h) { W = w; H = h; dirty = true; },
      apply() {
        const ct = Math.cos(now.tilt * DEG), st = Math.sin(now.tilt * DEG), sy = Math.sin(now.yaw), cy = Math.cos(now.yaw);
        const dist = now.dist * (1 - pushNow * room), X = now.x + lean.x * room, Z = now.z + lean.z * room;
        camera.position.set(X + sy * ct * dist, now.y + st * dist, Z + cy * ct * dist); camera.up.set(0, 1, 0); camera.lookAt(X, now.y, Z);
        if (shake > .001) { const s = shake * shake * now.dist * .011, t = shakeT * 27; camera.translateX(Math.sin(t * 1.1) * Math.cos(t * .7) * s); camera.translateY(Math.sin(t * .9 + 1) * Math.cos(t * 1.3) * s); camera.rotateZ(Math.sin(t * .8) * shake * shake * .012); }
        const cx = (insetNow.left - insetNow.right) / 2, cyy = (insetNow.top - insetNow.bottom) / 2;
        if (Math.abs(cx) + Math.abs(cyy) > .5) camera.setViewOffset(W, H, -cx, -cyy, W, H); else if (camera.view?.enabled) camera.clearViewOffset();
        camera.updateMatrixWorld();
      },
      update(dt) {
        shakeT += dt; shake *= Math.exp(-dt * 3.6); push *= Math.exp(-dt * 1.9); pushNow += (push - pushNow) * ease(dt, 9); if (push < .002) pushAt = null; swing(dt);
        if (R.manual) return;
        if (dirty || follow) solve();
        const k = ease(dt, pace), dy = Math.atan2(Math.sin(goal.yaw - now.yaw), Math.cos(goal.yaw - now.yaw));
        now.x += (goal.x - now.x) * k; now.y += (goal.y - now.y) * k; now.z += (goal.z - now.z) * k; now.yaw += dy * k; now.tilt += (goal.tilt - now.tilt) * k; now.dist += (goal.dist - now.dist) * k;
        for (const e in inset) insetNow[e] += (inset[e] - insetNow[e]) * k;
        R.apply();
      },
    };
    /** Two chords in a row may ask for two different places: the aim swings from one to the other, starting and stopping gently. */
    function swing(dt) {
      const k = pushAt ? Math.min(.45, pushNow * 2.2) : 0, tx = pushAt ? (pushAt.x - now.x) * k : 0, tz = pushAt ? (pushAt.z - now.z) * k : 0, w = 8;
      for (let i = 0; i < 2; i++) { const h = Math.min(dt, .05) / 2; lean.vx += (w * w * (tx - lean.x) - 2 * w * lean.vx) * h; lean.vz += (w * w * (tz - lean.z) - 2 * w * lean.vz) * h; lean.x += lean.vx * h; lean.z += lean.vz * h; }
      const want = pushNow > .002 || Math.abs(lean.x) + Math.abs(lean.z) > .05 ? headroom() : 1; room = want < room ? Math.max(want, room - dt * 8) : Math.min(want, room + dt * 2);
    }
    /** How much of the push there is room for: all of it, or as much as leaves everyone on the page who is on it without. */
    function headroom() {
      const box = R.free, ct = Math.cos(now.tilt * DEG), st = Math.sin(now.tilt * DEG), sy = Math.sin(now.yaw), cy = Math.cos(now.yaw), F = H / 2 / Math.tan(camera.fov * DEG / 2), ox = W / 2 + (insetNow.left - insetNow.right) / 2, oy = H / 2 + (insetNow.top - insetNow.bottom) / 2; let most = 1;
      const on = (p, k) => {
        const dx = p.x - now.x - lean.x * k, dz = p.z - now.z - lean.z * k, along = dx * sy + dz * cy, depth = now.dist * (1 - pushNow * k) - along * ct - p.y * st; if (depth < 1) return false;
        const x = ox + (dx * cy - dz * sy) / depth * F, y = oy - (p.y * ct - along * st) / depth * F, foot = oy + along * st / (depth + p.y * st) * F;
        return x > box.left + 24 && x < box.right - 24 && y > box.top + 22 && foot < box.bottom - 18;
      };
      for (let i = 0; i < kept; i++) { const p = keepers[i]; if (on(p, most) || !on(p, 0)) continue; let lo = 0, hi = most; for (let n = 0; n < 8; n++) { const k = (lo + hi) / 2; if (on(p, k)) lo = k; else hi = k; } most = lo; }
      return most;
    }
    const keepers = []; let crown = -1;                       // from this one on: the top of a boss, which has to stay under its own bar
    /** Would every kept point be on the free part of the page from the goal? Tags stand over the points, so leave them headroom. */
    function holds() {
      const ct = Math.cos(goal.tilt * DEG), st = Math.sin(goal.tilt * DEG), sy = Math.sin(goal.yaw), cy = Math.cos(goal.yaw), F = H / 2 / Math.tan(camera.fov * DEG / 2), ox = W / 2 + (inset.left - inset.right) / 2, oy = H / 2 + (inset.top - inset.bottom) / 2, head = H < 500 ? 40 : 74, side = W < 600 ? 20 : 48;
      for (let i = 0; i < kept; i++) {
        const p = keepers[i], dx = p.x - goal.x, dz = p.z - goal.z, along = dx * sy + dz * cy, depth = goal.dist - along * ct - p.y * st, x = ox + (dx * cy - dz * sy) / depth * F, y = oy - (p.y * ct - along * st) / depth * F;
        if (depth < 1 || y < (crown >= 0 && i >= crown ? Math.max(head, inset.top - 10) : head) || x < side + inset.left || x > W - side - inset.right || y > H - inset.bottom + 6) return false;
      }
      return true;
    }
    function solve() {
      let x = frame.x, z = frame.z; if (follow) { const t = typeof follow.t === 'function' ? follow.t() : follow.t.position || follow.t; if (t) { x += (t.x - x) * follow.weight; z += (t.z - z) * follow.weight; } }
      aimGoal(x, z, frame.r, frame.tilt ?? base());
      // A lean may never push anyone who is still alive off the page: ease back toward the whole arena just far enough.
      if (kept && follow && user.zoom < 1.02 && frame.r < home.r + 4 && !holds()) { let lo = 0, hi = 1; const t0 = frame.tilt ?? base(), t1 = home.tilt ?? base(), R1 = Math.max(home.r, frame.r) + 2; for (let i = 0; i < 6; i++) { const k = (lo + hi) / 2; aimGoal(x * (1 - k), z * (1 - k), frame.r + (R1 - frame.r) * k, t0 + (t1 - t0) * k); if (holds()) hi = k; else lo = k; } aimGoal(x * (1 - hi), z * (1 - hi), frame.r + (R1 - frame.r) * hi, t0 + (t1 - t0) * hi); }
      dirty = false;
    }
    function aimGoal(cx, cz, r, tilt0) {
      const tilt = clampN(tilt0 + user.tilt, limits.tiltMin, limits.tiltMax), yaw = (frame.yaw ?? 0) + user.yaw, f = fit(r, tilt), z = 1 / user.zoom;
      goal.x = cx - Math.sin(yaw) * f.shift * z; goal.z = cz - Math.cos(yaw) * f.shift * z; goal.y = 0; goal.yaw = yaw; goal.tilt = tilt; goal.dist = f.dist * z;
    }
    return R;
  })();

  // ---- post -------------------------------------------------------------------------------------------------------
  const P = {
    exposure: uniform(1), bloom: uniform(.5), chroma: uniform(0), desat: uniform(0), fade: uniform(0), fadeColor: uniform(new THREE.Color('#04060f')), vignette: uniform(1), grain: uniform(1),
    sun: uniform(new THREE.Vector4(.5, .5, .1, 0)), aspect: uniform(1), sunTint: uniform(new THREE.Color('#ffd98a')), paper: uniform(0),
    hush: uniform(new THREE.Vector4(.5, .5, .3, 0)),        // the held breath round a great chord: screen u, v, radius (of the height), how dark
    strike: uniform(0),                                                     // the blow itself: a small hard light in the middle of that dark, gone in a tenth of a second
  };
  let pipeline = null, scenePass = null, bloomPass = null, flat = null;
  function buildPost(q) {
    pipeline?.dispose(); bloomPass?.dispose(); scenePass?.dispose(); if (flat) { flat.renderTarget?.dispose(); flat.dispose?.(); flat = null; }
    scenePass = pass(scene, camera, { samples: q.samples }); const src = scenePass.getTextureNode();
    bloomPass = THREE.bloom(src, 1, .68, 1.1); bloomPass.smoothWidth.value = .9; bloomPass.setResolutionScale(q.bloomScale);
    bloomPass.bloomTintColors.forEach((v, i) => v.set(1, 1 - i * .035, 1 - i * .1));
    const out = Fn(() => {
      const u = screenUV.toVar(), c0 = u.sub(.5).toVar(), rr = dot(c0, c0).toVar();
      const off = c0.mul(rr.mul(1.6).add(.15)).mul(P.chroma).mul(.05).toVar();
      const c = vec3(src.sample(u.sub(off)).r, src.sample(u).g, src.sample(u.add(off)).b).toVar();
      // The glow is also the eye: where a wide place is bright, take the exposure down there and only there, so that crests and
      // Mutes keep their edges inside a great chord while a lone spark stays as bright as it was.
      const glow = bloomPass.rgb.toVar(), crowd = max(max(glow.r, glow.g), glow.b).toVar();
      c.divAssign(crowd.mul(.2).add(1)); c.addAssign(glow.mul(P.bloom).div(crowd.mul(P.bloom).mul(.85).add(1)));
      const spot = u.sub(P.hush.xy).mul(vec2(P.aspect, 1)).div(P.hush.z).toVar(), away = length(spot).toVar();
      c.mulAssign(smoothstep(.7, 2.6, away).mul(P.hush.w).oneMinus());
      // The blow: the eight-rayed star an engraver pricks into a chart, needle thin, for a tenth of a second.
      If(P.strike.greaterThan(.004), () => {
        const ray = (x, y, l) => smoothstep(.05, 0, x.abs().mul(y.abs().mul(1.7).add(.55))).mul(smoothstep(l, 0, y.abs()).pow(1.5)), half = Math.SQRT1_2;
        const dx = spot.x.add(spot.y).mul(half), dy = spot.x.sub(spot.y).mul(half);
        const star8 = ray(spot.x, spot.y, 1.3).add(ray(spot.y, spot.x, 1.9)).add(ray(dx, dy, .7).add(ray(dy, dx, .7)).mul(.6)).add(TSL.exp(away.mul(away).mul(-90)).mul(1.6)).add(TSL.exp(away.mul(-4.5)).mul(.35));
        c.addAssign(vec3(1, .9, .66).mul(star8).mul(P.strike).mul(2.6));
      });
      if (q.rays) {
        // God rays: march toward the star and gather only what burns inside its disc, so planets and the ship cut shafts.
        const toSun = P.sun.xy.sub(u).toVar(), stepV = toSun.div(q.rays).toVar(), at = u.add(stepV.mul(interleavedGradientNoise(screenCoordinate.xy))).toVar(), sum = vec3(0).toVar(), w = float(1).toVar();
        Loop({ start: int(0), end: int(q.rays), type: 'int', condition: '<' }, () => {
          const d = length(at.sub(P.sun.xy).mul(vec2(P.aspect, 1))).div(P.sun.z);
          sum.addAssign(src.sample(at).level(0).rgb.min(3).mul(smoothstep(1.9, .9, d)).mul(w)); at.addAssign(stepV);
        });
        const dist = length(toSun.mul(vec2(P.aspect, 1)));
        c.addAssign(sum.div(q.rays).mul(P.sunTint).mul(P.sun.w).mul(TSL.exp(dist.mul(-3.4))).mul(.4));
      }
      // Film: compress by the brightest channel so gold stays gold, then let only the very hottest go to white-gold.
      c.mulAssign(P.exposure); const m = max(max(c.r, c.g), max(c.b, 1e-4)).toVar();
      const t = clamp(m.mul(m.mul(2.51).add(.03)).div(m.mul(m.mul(2.43).add(.59)).add(.14)), 0, 1);
      c.mulAssign(t.div(m)); c.assign(mix(c, vec3(t, t.mul(.93), t.mul(.74)), smoothstep(1.8, 11, m).mul(.6)));
      const lum = dot(c, vec3(.25, .62, .13)).toVar();
      c.addAssign(vec3(.0035, .0055, .015).mul(smoothstep(.12, 0, lum)));                   // blacks are ink, never empty
      c.assign(mix(vec3(lum), c, P.desat.oneMinus().mul(1.1)));
      c.assign(mix(c, vec3(lum.mul(.96), lum.mul(.93), lum.mul(.86)).add(vec3(.02)), P.paper));
      c.mulAssign(rr.mul(1.15).mul(P.vignette).oneMinus().max(0));
      const g = noise4(vec3(screenCoordinate.xy.mul(.31), .5)).r.mul(.5).add(hash21(screenCoordinate.xy.add(time.mul(7).floor().mul(13))).sub(.5).mul(.7));
      c.mulAssign(g.mul(.055).mul(P.grain).add(1));
      c.assign(mix(c, P.fadeColor, P.fade));
      return vec4(sRGBTransferOETF(clamp(c, 0, 1)).add(interleavedGradientNoise(screenCoordinate.xy).sub(.5).div(255)), 1);
    })();
    if (!q.samples) flat = TSL.convertToTexture(out);
    pipeline = new THREE.RenderPipeline(renderer, flat ? THREE.fxaa(flat) : out); pipeline.outputColorTransform = false;
  }

  // ---- quality ----------------------------------------------------------------------------------------------------
  let level = null, auto = null, W = 0, H = 0, dpr = 1;
  function resize() {
    const w = Math.max(1, canvas.clientWidth || innerWidth), h = Math.max(1, canvas.clientHeight || innerHeight);
    dpr = Math.min(globalThis.devicePixelRatio || 1, Q[level].dpr);
    // Each level has a budget of pixels: sharp on a small dense phone, affordable on a 4K desk.
    dpr *= Math.min(1, Math.sqrt(Q[level].pixels / (w * h * dpr * dpr))); W = w; H = h;
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); rig.resize(w, h);
    medium.uniforms.pixel.value.set(w * dpr, h * dpr); P.aspect.value = w / h;
  }
  function apply(name) {
    if (!Q[name] || name === level) return;
    const q = Q[name], was = level; level = name;
    sky.setQuality(name); medium.setQuality(name); buildPost(q); resize();
    if (was) sky.set(sys.sky, true);
  }
  // Phones and tablets: a finger is the first way in and nothing hovers. An iPad may call itself a Mac.
  const coarse = matchMedia('(pointer: coarse)').matches, agent = navigator.userAgent || '';
  const mobile = (coarse && !matchMedia('(any-hover: hover)').matches) || (coarse && Math.min(innerWidth, innerHeight) < 820) || /iPad|iPhone|Android/i.test(agent) || (/Macintosh/.test(agent) && navigator.maxTouchPoints > 1);
  const vendor = String(renderer.backend.device?.adapterInfo?.vendor || '').toLowerCase();
  function guess() {
    if (backend === 'webgl2') return mobile && Math.min(innerWidth, innerHeight) < 820 ? 'low' : 'medium';
    if (mobile || /intel|swiftshader|google|microsoft/.test(vendor)) return 'medium';
    return /nvidia/.test(vendor) ? 'ultra' : 'high';                                       // the rest may be a small chip or a great one: measure() finds out
  }
  /** Milliseconds the hardware really needs for one picture, start to finish. null when that cannot be known. */
  async function measure() {
    const queue = renderer.backend.device?.queue; if (!queue?.onSubmittedWorkDone) return null; let best = 1e9;
    for (let i = 0; i < 7; i++) { const t = performance.now(); stage.render(1 / 60); await queue.onSubmittedWorkDone(); if (i > 2) best = Math.min(best, performance.now() - t); } return best;
  }
  // What automatic quality settled on is remembered for a week, so a slow machine is slow once and not on every visit.
  const MEMO = (new URLSearchParams(location.search).get('test') === '1' ? 'bellwether.test.' : 'bellwether.') + 'picture', WEEK = 6048e5;
  const recall = () => { try { const m = JSON.parse(localStorage.getItem(MEMO)); return m && Q[m.q] && m.on === backend && Date.now() - m.at < WEEK && Date.now() >= m.at ? m.q : null; } catch { return null; } };
  const remember = q => { try { if (q) localStorage.setItem(MEMO, JSON.stringify({ q, on: backend, at: Date.now() })); else localStorage.removeItem(MEMO); } catch { /* it will be found out again */ } };
  const lower = (a, b) => QUALITIES[Math.min(QUALITIES.indexOf(a), QUALITIES.indexOf(b))], watchFrom = () => { auto = { t: 0, slow: 0, row: 0, sum: 0, skip: 3, floor: 0, busy: null, n: 0, ring: [], trial: null }; };
  async function settle() {
    if (!auto || mobile) return; let ms = await measure(); if (ms === null || !auto) return;
    if (level === 'high' && !recall() && ms < 4) { apply('ultra'); await stage.warmup(); ms = await measure(); if (ms > 11) apply('high'); return; }
    for (let i = 0; i < 2 && ms > (level === 'ultra' ? 15 : 24) && level !== 'low' && auto; i++) { apply(QUALITIES[QUALITIES.indexOf(level) - 1]); await stage.warmup(); ms = await measure(); }
  }
  const median = a => { const b = a.slice().sort((x, y) => x - y); return b[b.length >> 1] || 0; };
  /**
   * Changing level rebuilds the dust, the sky and the post chain, a quarter of a second of work. So a step that is only a comfort
   * waits for a page to turn (settleQuality); a picture that has all but stopped is changed at once.
   */
  let wanting = null;
  function move(q) { wanting = null; apply(q); avg = 16; stage.onQuality?.(q); }
  function settleQuality() { if (!wanting || !auto) { wanting = null; return; } const w = wanting; auto.trial = { from: level, before: w.before }; auto.t = auto.slow = auto.row = 0; auto.ring.length = 0; auto.skip = 3; move(w.to); }
  /**
   * Watch how long pictures take, once a frame. A display or a browser that only lets a frame through every so often is not
   * a slow machine: step down only when the hardware is busy for most of the frame, and undo a step that did not help.
   */
  function judge(wall) {
    const A = auto; if (!A || document.hidden || wall <= 0) return; if (A.skip > 0 || wall > 4000) { A.skip--; A.row = 0; return; }
    A.t += wall; A.row = wall > 100 ? A.row + 1 : 0; A.ring.push(wall); if (A.ring.length > 90) A.ring.shift();
    if (A.trial) {
      const tr = A.trial; if (A.t < 2200 || A.ring.length < 8) return; const now = median(A.ring); A.trial = null; A.slow = 0;
      if (now > tr.before * .9 && tr.before < 100) { A.floor = now; A.t = 0; A.ring.length = 0; A.skip = 3; move(tr.from); } else remember(level); return;
    }
    const limit = Math.max(21, A.floor * 1.35); A.slow = avg > limit ? A.slow + wall : Math.max(0, A.slow - wall); if (level === 'low') return;
    if (A.row < 1) A.sum = 0; else A.sum += wall; const long = A.row >= 5 && A.sum > 1500; if (!long && !(A.slow > 2500 && A.t > 3000)) return; const before = median(A.ring.slice(-5)), crawl = long || before > 100;
    if (!crawl && A.busy !== null && Math.max(A.busy, st.cpu) < before * .55) { A.floor = before; A.slow = 0; return; }
    if (!crawl) { wanting = { to: QUALITIES[QUALITIES.indexOf(level) - 1], before }; A.slow = 0; return; }
    A.trial = { from: level, before }; A.t = A.slow = A.row = 0; A.ring.length = 0; A.skip = 3; move(crawl ? 'low' : QUALITIES[QUALITIES.indexOf(level) - 1]);
  }
  document.addEventListener('visibilitychange', () => { if (auto) { auto.skip = 3; auto.slow = auto.row = 0; } });

  // ---- systems ----------------------------------------------------------------------------------------------------
  const sys = { sky: { seed: 1, palette: 'indigo' }, spec: null, planetKey: '' };
  const shown = { arena: 1, star: 1, planets: 1 }, wanted = { arena: 1, star: 1, planets: 1, sky: 1, rings: 1, figures: 1, hatch: 1 };
  const deep = { on: 0, goal: 0, blow: 0, x: 0, z: 0, until: -1 }, gathers = Array.from({ length: 4 }, () => ({ x: 0, z: 0, k: 0 })), HOLD = 10, GATHER_T = 50; let tickNow = 0, twinK = -1;
  const voids = Array.from({ length: 24 }, () => ({ x: 0, z: 0, r: 1, k: 1 }));
  const hash = s => typeof s === 'number' ? s >>> 0 : [...String(s ?? '')].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0;
  function setPlanets(list, seed) { planets.set(list, seed); medium.setPlanets(list); sys.planetKey = list.map(p => `${p.id}:${p.x}:${p.z}:${p.r}`).join(); }
  const env = {
    timeUniform: time, waveUniforms: medium.uniforms, skySample: sky.skySample, medium, star, planets, sky, lights: { key, rim, hemi },
    palettes: PALETTE_NAMES, starClasses: STAR_CLASS_NAMES,
    /** spec: a sim state, a battle spec from content.js, or {seed, palette, starClass, star:{r,kindle,need,lit}, planets:[{id,x,z,r,gm,kind}]}. Resolves when the new sky is baked. */
    setSystem(spec = {}, { instant = false } = {}) {
      const look = spec.look || spec.meta?.look || {}, seed = hash(look.seed ?? spec.seed ?? spec.meta?.seed ?? 1), rnd = seeded(seed), st = spec.star || {};
      const cls = spec.starClass || look.starClass || st.cls || STAR_CLASS_NAMES[Math.floor(rnd() * STAR_CLASS_NAMES.length)];
      sys.sky = { seed, palette: spec.palette || look.palette }; sys.spec = spec;
      star.set({ r: st.r || 9, cls, seed, kindle: st.kindle || 0, need: st.need || 8, lit: !!st.lit, sealed: !!st.sealed, instant: true });
      medium.uniforms.density.value = .7 + (look.density ?? .6) * .55; gloom = Math.min(.75, look.silence ?? spec.gloom ?? 0); medium.setRules();
      rig.keep(null); medium.uniforms.starTint.value.copy(star.uniforms.hot.value); P.sunTint.value.copy(star.uniforms.hot.value).lerp(new THREE.Color('#fff'), .3);
      setPlanets(spec.planets || [], seed); medium.clear();
      medium.uniforms.dustSeed.value.set(rnd() * 8, rnd() * 8);
      sys.cls = cls; twin.set({ cls: companionClass(cls), seed: seed + 31, kindle: 0, need: 1, lit: false, instant: true }); twinK = -1; twinTo = 0; deep.on = deep.goal = deep.blow = 0;
      weather(spec, true);
      const baked = sky.set(sys.sky, instant), tone = DUST[baked.palette]; medium.uniforms.slateA.value.set(tone[0]); medium.uniforms.slateB.value.set(tone[1]);
      return baked;
    },
    setStar(o) { star.set(o); },
    /** The twin star: where it is and how awake (0 to 1). Call each frame; with no x it goes out. */
    setStar2(x, z, k = 0) {
      if (x == null || !Number.isFinite(x)) { twinTo = 0; return; }
      twinTo = 1; twin.place(x, z); twin.set({ kindle: k, need: 1 });
    },
    get twin() { return twin; },
    ignite() { medium.heave(7); star.set({ lit: true }); if (twinTo) twin.set({ lit: true }); medium.shock(0, 0, { power: 2.2, speed: 58, maxR: 112, trail: 1.5 }); stage.pulse({ bloom: 1.4, shake: .5, chroma: .5 }); },
    /** A ring for show. A loud one (power 1.5 or more) also strikes a brief light where it begins. */
    shock(x, z, o = {}) { if ((o.power ?? 1) >= 1.5 && o.team !== 'mute') { deep.blow = Math.max(deep.blow, Math.min(1, (o.power - 1) * .9)); deep.x = x; deep.z = z; } medium.shock(x, z, o); },
    setVoids: medium.setVoids, heightAt: medium.heightAt,
    setShip(x, z, presence = 1) { medium.uniforms.ship.value.set(x, z, 0, presence); },
    /** One call per frame keeps the stage in step with the sim: kindling, planets, the ship's clear pool, dark round the Mute. */
    sync(state) {
      if (state.planets && sys.planetKey !== state.planets.map(p => `${p.id}:${p.x}:${p.z}:${p.r}`).join()) setPlanets(state.planets, sys.sky.seed);
      if (state.star) star.set({ kindle: state.star.kindle, need: state.star.need, lit: state.star.lit, sealed: state.star.sealed });
      if (state.ot) medium.setRules({ window: state.ot.bourdon ? .7 : .45, throughPlanets: !!state.ot.world_bells });
      if (state.ship) env.setShip(state.ship.x, state.ship.z); rig.keep(state); medium.setResting(state.phase === 'plan'); weather(state, false); listen(state);
      let n = 0; for (const m of state.mutes || []) if (m.hp > 0 && n < voids.length) { const v = voids[n++]; v.x = m.x; v.z = m.z; v.r = m.r * 2.2 + 3; v.k = .8; }
      voidView.length = n; for (let i = 0; i < n; i++) voidView[i] = voids[i]; medium.setVoids(voidView);
    },
    /** Fade parts of the world: any of {arena, star, planets, sky, rings, figures, hatch, gloom} from 0 to 1. */
    show(o, instant = false) { if ('gloom' in o) gloom = o.gloom; Object.assign(wanted, o); if (instant) { Object.assign(shown, wanted); fade(1e3); } },
  };
  /** What the sky of this battle does to the picture: the tide in the dust, the echo on the rim, the second star. */
  function weather(s, instant) {
    const q = s.star2, e = s.sky === 'echo', h = s.ship; medium.setTide(s.tide?.w || 0, instant); medium.setEcho(e ? 1 : 0, h ? -h.x : 0, h ? -h.z : -1, instant);
    if (q) {
      twin.set({ r: q.r }); path2 = q.d || Math.hypot(q.x, q.z); way2 = Math.sign(q.w) || 1; if (instant) twinShown = 0;
      env.setStar2(q.x, q.z, s.star ? Math.min(1, s.star.kindle / Math.max(1, s.star.need || 1)) : 0); twin.set({ lit: !!s.star?.lit });
      if (q.lastK !== twinK) { if (twinK !== -1 && q.lastK >= 0 && tickNow - q.lastK < 20) twin.glint(.6); twinK = q.lastK; }
    } else if (!instant) twinTo = 0;
    // An answer on its way: it draws in at its source for the last moment before it rings.
    let n = 0; if (s.queue) for (const a of s.queue) if ((a.k === 'answer' || a.src === 'answer') && n < gathers.length) { const t = a.tick - tickNow; if (t > GATHER_T || t < -1) continue; const g = gathers[n++]; g.x = a.x; g.z = a.z; g.k = Math.min(1, 1 - t / GATHER_T); }
    medium.setGathers(gathers, n);
  }
  let twinTo = 0, twinShown = 0, path2 = 0, way2 = 1;
  /**
   * The breath before a great chord. Sound travels in the open, so a tenth of a second ahead it is already plain that three
   * rings are about to meet in one Mute: the page round it goes dark, and the flash has something to stand against.
   */
  function listen(s) {
    deep.goal = 0; if (s.phase !== 'play' || !s.waves) return;
    const win = medium.uniforms.window.value * 60;
    for (const m of s.mutes || []) {
      if (!(m.hp > 0)) continue; let past = 0, soon = 0, when = 99;
      for (const w of s.waves) {
        if (w.team === 'mute') continue; const d = Math.hypot(m.x - w.x, m.z - w.z); if (d > w.maxR) continue; const t = w.tick0 + d / w.speed * 60 - tickNow;
        if (t < -win || t > HOLD || shaded(s.planets, w, m, d)) continue; if (t <= 0) past++; else { soon++; if (t < when) when = t; }
      }
      if (soon && past + soon > 2) { const g = 1 - when / HOLD * .5; if (g > deep.goal) { deep.goal = g; deep.x = m.x; deep.z = m.z; } }
    }
  }
  const shaded = (list, w, m, d) => { for (const p of list || []) { const t = ((p.x - w.x) * (m.x - w.x) + (p.z - w.z) * (m.z - w.z)) / (d * d || 1); if (t > 0 && t < 1 && Math.hypot(w.x + (m.x - w.x) * t - p.x, w.z + (m.z - w.z) * t - p.z) < p.r) return true; } return false; };
  const voidView = []; let gloom = 0;
  function fade(dt) {
    const k = ease(dt, 4); for (const p in shown) { shown[p] += (wanted[p] - shown[p]) * k; if (Math.abs(shown[p] - wanted[p]) < .002) shown[p] = wanted[p]; }
    medium.uniforms.presence.value = shown.arena; star.uniforms.presence.value = shown.star; twinShown += (twinTo - twinShown) * k; if (Math.abs(twinTo - twinShown) < .004) twinShown = twinTo; twin.uniforms.presence.value = shown.star * twinShown; planets.presence.value = shown.planets;
    const s = sky.uniforms, go = (u, v) => { u.value += (v - u.value) * k; }; go(s.dim, wanted.sky); go(s.ringGain, wanted.rings * .8); go(s.figGain, wanted.figures); go(s.hatch, wanted.hatch); go(s.gloom, gloom); go(s.wake, Math.max(star.uniforms.kindle.value * .85, star.uniforms.lit.value) * shown.star);
  }

  // ---- stage ------------------------------------------------------------------------------------------------------
  const layers = new Set(), pulse = { chroma: 0, bloom: 0, desat: 0 }, ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), v3 = new THREE.Vector3(), v4 = new THREE.Vector4();
  const timer = new THREE.GPUTimer(renderer), st = { fps: 0, cpu: 0, gpu: null }; let timing = false, avg = 16, frames = 0;
  // Where the canvas lies on the page. Asking the browser costs a layout, so ask only when it may have moved.
  let rect = null; const box = () => rect || (rect = canvas.getBoundingClientRect()), moved = () => { rect = null; };
  addEventListener('resize', moved); addEventListener('scroll', moved, { capture: true, passive: true }); window.visualViewport?.addEventListener('resize', moved); const seen = globalThis.ResizeObserver ? new ResizeObserver(moved) : null; seen?.observe(canvas);
  const stage = {
    backend, scene, camera, renderer, rig, env, canvas, lost: false, mobile, onLost: null, onQuality: null, post: P, reducedMotion, profile: false,
    get quality() { return level; }, get time() { return time.value; }, get width() { return W; }, get height() { return H; }, get dpr() { return dpr; },
    settleQuality, setQuality(q) { if (q === 'auto') return stage.autoQuality(); auto = null; wanting = null; apply(q); return level; },
    /** Choose from the hardware, then step down if it cannot keep up. Asked for by hand, it forgets what it learned and looks again. */
    autoQuality() { remember(null); watchFrom(); apply(guess()); return level; },
    setReducedMotion(on) { reducedMotion = stage.reducedMotion = on; medium.uniforms.relief.value = on ? .55 : 1; medium.uniforms.calm.value = on ? .25 : 1; },
    setWaves(waves, tick) { tickNow = tick; medium.setWaves(waves, tick); },
    /** Client pixels -> point on the arena plane (or null when looking at the sky). */
    pick(px, py, y = 0) {
      const b = box(); v2.set((px - b.left) / b.width * 2 - 1, 1 - (py - b.top) / b.height * 2); ray.setFromCamera(v2, camera);
      const o = ray.ray.origin, d = ray.ray.direction, t = (y - o.y) / d.y; return t > 0 && Number.isFinite(t) ? { x: o.x + d.x * t, z: o.z + d.z * t } : null;
    },
    /** World -> client pixels. */
    project(x, y, z) { const b = box(); v4.set(x, y, z, 1).applyMatrix4(camera.matrixWorldInverse); const behind = v4.z > -camera.near; v4.applyMatrix4(camera.projectionMatrix); return { x: b.left + (v4.x / v4.w * .5 + .5) * b.width, y: b.top + (.5 - v4.y / v4.w * .5) * b.height, behind }; },
    add(layer) { layers.add(layer); if (layer.object3d) scene.add(layer.object3d); return layer; },
    remove(layer) { if (!layers.delete(layer)) return; if (layer.object3d) scene.remove(layer.object3d); layer.dispose?.(); },
    pulse({ chroma = 0, bloom = 0, shake = 0, desat = 0 } = {}) { if (!reducedMotion) pulse.chroma = Math.min(1.5, pulse.chroma + chroma); pulse.bloom = Math.min(2, pulse.bloom + bloom); pulse.desat = Math.min(1, pulse.desat + desat); if (shake) rig.shake(shake); },
    /** Compile every material in the scene now, so nothing hitches later. Call again after adding models. */
    async warmup(onProgress) {
      const hidden = []; scene.traverse(o => { if (!o.visible) { hidden.push(o); o.visible = true; } });
      try { await scenePass.compileAsync(renderer, onProgress); camera.updateMatrixWorld(); pipeline.render(); } finally { hidden.forEach(o => { o.visible = false; }); }
    },
    render(dt) {
      if (stage.lost) return;
      const t0 = performance.now(); dt = Math.min(Math.max(dt, 0), .1); time.value += dt; frames++;
      const measure = stage.profile && !timing; if (measure) timer.begin();
      fade(dt); rig.update(dt); for (const l of layers) l.update?.(dt, time.value); camera.updateMatrixWorld();
      sky.update(dt, W * dpr, H * dpr, dpr); star.update(dt); twin.update(dt); planets.update(dt);
      medium.uniforms.star.value.set(star.uniforms.r.value * shown.star, star.uniforms.lit.value, star.uniforms.kindle.value * Math.max(1, needOf()), needOf());
      const T = twin.uniforms, tk = T.kindle.value; medium.setTwin(T.at.value.x, T.at.value.z, T.r.value * T.presence.value, T.presence.value * Math.min(1.3, Math.max(T.lit.value, tk ** 1.4 * .55 + .06) + T.flash.value * .5), path2, way2); medium.uniforms.star2Tint.value.copy(T.body.value).lerp(T.deep.value, .5).multiplyScalar(1.35);
      medium.update(dt);
      // Down quickly, back slowly: the dark outlives the flash by about half a second.
      const kd = 1 - Math.exp(-dt * (deep.goal > deep.on ? 26 : 2.6)); deep.on += (deep.goal - deep.on) * kd; if (deep.on < .003) deep.on = 0;
      deep.blow *= Math.exp(-dt * 11); if (deep.blow < .01) deep.blow = 0; P.strike.value = deep.blow * (reducedMotion ? .2 : 1);
      if (deep.on > 0 || deep.blow > 0) { const q = stage.project(deep.x, 2, deep.z), b = box(), v = v3.set(deep.x, 2, deep.z).applyMatrix4(camera.matrixWorldInverse); P.hush.value.set((q.x - b.left) / b.width, (q.y - b.top) / b.height, 26 / Math.max(1, -v.z) * camera.projectionMatrix.elements[5] * .5, deep.on * (reducedMotion ? .25 : .6)); } else P.hush.value.w = 0;
      pulse.chroma *= Math.exp(-dt * 4.5); pulse.bloom *= Math.exp(-dt * 3); pulse.desat *= Math.exp(-dt * 1.6);
      P.chroma.value = pulse.chroma; P.bloom.value = .3 * (1 + pulse.bloom * .5); P.desat.value = pulse.desat;
      const s = stage.project(0, 0, 0), r = star.uniforms.r.value; v3.set(0, 0, 0).applyMatrix4(camera.matrixWorldInverse);
      const b = box(), rad = r / Math.max(1, -v3.z) * camera.projectionMatrix.elements[5] * .5;
      P.sun.value.set((s.x - b.left) / b.width, (s.y - b.top) / b.height, rad, s.behind ? 0 : star.uniforms.lit.value * shown.star);
      pipeline.render();
      if (measure) { timing = true; timer.end().then(r2 => { timing = false; if (r2) st.gpu = st.gpu === null ? r2.delta : st.gpu * .85 + r2.delta * .15; }); }
      st.cpu = st.cpu * .95 + (performance.now() - t0) * .05;
      // From the start of the frame until the graphics card is done with it: the honest measure of how hard this is.
      if (auto && ++auto.n % 12 === 0) { const A = auto, queue = renderer.backend.device?.queue; queue?.onSubmittedWorkDone?.().then(() => { const g = performance.now() - t0; A.busy = A.busy === null ? g : A.busy * .7 + g * .3; }, () => {}); }
      const wall = t0 - (stage._last || t0); stage._last = t0; if (wall > 0 && wall < 4000 && !(auto && auto.skip > 0)) avg = avg * .95 + Math.min(wall, 1000) * .05;
      judge(wall);
    },
    resize() { rect = null; resize(); },
    stats() { return { fps: Math.round(1000 / avg), cpuMs: +st.cpu.toFixed(2), gpuMs: st.gpu === null ? null : +st.gpu.toFixed(2), grains: medium.grains, waves: medium.waves, backend, quality: level, width: Math.round(W * dpr), height: Math.round(H * dpr), draws: renderer.info.render.drawCalls, triangles: renderer.info.render.triangles }; },
    dispose() { removeEventListener('resize', moved); removeEventListener('scroll', moved, { capture: true }); seen?.disconnect(); for (const l of [...layers]) stage.remove(l); medium.dispose(); sky.dispose(); star.dispose(); twin.dispose(); planets.dispose(); bloomPass.dispose(); scenePass.dispose(); pipeline.dispose(); renderer.dispose(); },
  };
  let needNow = 8; const setStar0 = star.set; star.set = o => { if (o.need) needNow = o.need; setStar0(o); }; const needOf = () => needNow;

  const byHand = quality !== 'auto' && Q[quality]; if (byHand) apply(quality); else { const m = recall(), g = guess(); watchFrom(); apply(m ? lower(m, g) : g); }
  stage.setReducedMotion(reducedMotion);
  // Compile with one planet of every kind and every part of the star showing, then settle on a first sky.
  env.setSystem({ seed: 1, palette: 'indigo', starClass: 'gold', star: { r: 9, need: 8, kindle: 0 }, star2: { x: 60, z: 0, r: 4, d: 60, w: .1, lastK: -1 }, planets: ['stone', 'gas', 'ice', 'mirror'].map((kind, i) => ({ id: 'w' + i, x: 40 + i * 5, z: 0, r: 4, gm: 1, kind })) }, { instant: true });
  rig.framing(0, 0, 107, { immediate: true });
  await stage.warmup(); stage.render(1 / 60); stage.render(1 / 60); if (!byHand) { await settle(); if (auto) watchFrom(); }
  setPlanets([], 1);
  return stage;
}
