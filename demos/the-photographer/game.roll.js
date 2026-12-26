import {
  $,
  anchor,
  breach,
  clamp,
  clues,
  contact,
  crown,
  discardMacro,
  downStreet,
  durations,
  ending,
  faults,
  imageFor,
  inFocus,
  leadTime,
  line,
  listener,
  negative,
  output,
  prepare,
  random,
  refine,
  remember,
  scar,
  settled,
  slide,
  smooth,
  stats,
  stockBindings,
  surface,
  terminus,
  upstairs,
  visible
} from "./chunk.roll.js";

// world.js
import * as T90 from "three";

// frame-mask.js
import { Box3, Frustum, Matrix4, StaticDrawUsage, Vector3 } from "three";
function cutToFrame(scene) {
  let stock2 = [], off = [], vp2 = new Matrix4(), clip2 = new Frustum(), bound = new Box3(), ray = new Vector3();
  function limits(cam) {
    let p2 = cam.projectionMatrix.elements;
    if (!cam.isPerspectiveCamera || p2[2] || p2[6] || !Number.isFinite(cam.far)) return !1;
    bound.makeEmpty().expandByPoint(ray.setFromMatrixPosition(cam.matrixWorld)), vp2.invert();
    for (let i = 0; i < 4; i++)
      ray.set(i & 1 ? 1 : -1, i & 2 ? 1 : -1, 1).applyMatrix4(vp2), bound.expandByPoint(ray);
    return bound.expandByScalar(0.12), !0;
  }
  scene.traverse((o) => {
    if (!o.isMesh || !o.frustumCulled || o.isInstancedMesh || o.isSkinnedMesh || o.isBatchedMesh) return;
    let g = o.geometry, p2 = g.attributes.position;
    if (!p2 || p2.count < 1120 || g.morphAttributes.position || o.material.isShaderMaterial) return;
    let sweep3 = o.userData.sweep;
    if (!sweep3 && p2.usage !== StaticDrawUsage) return;
    !sweep3 && !g.boundingBox && g.computeBoundingBox();
    let local = sweep3 || g.boundingBox;
    !local || local.isEmpty() || stock2.push({
      o,
      local,
      m: new Matrix4().makeScale(0, 0, 0),
      bounds: new Box3(),
      g,
      version: sweep3 ? -1 : p2.version,
      mask: 0
    });
  }), scene.onBeforeRender = (renderer, _, cam) => {
    if (renderer.shadowMap.needsUpdate || renderer.shadowMap.autoUpdate) return;
    clip2.setFromProjectionMatrix(vp2.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let limited = limits(cam);
    for (let row2 of stock2) {
      let { o, m, bounds, g } = row2;
      !o.visible || !o.layers.test(cam.layers) || o.geometry !== g || row2.version !== -1 && g.attributes.position.version !== row2.version || (m.equals(o.matrixWorld) || (m.copy(o.matrixWorld), bounds.copy(row2.local).applyMatrix4(m).expandByScalar(0.048)), !((!limited || bound.intersectsBox(bounds)) && clip2.intersectsBox(bounds)) && (row2.mask = o.layers.mask, o.layers.mask = 0, off.push(row2)));
    }
  }, scene.onAfterRender = () => {
    for (let { o, mask } of off) o.layers.mask = mask;
    off.length = 0;
  };
}

// recovery.js
var extra = /* @__PURE__ */ new WeakMap();
function sampledBy(material, uniform) {
  extra.set(material, uniform);
}
function unbind(...roots) {
  let seen = /* @__PURE__ */ new Set();
  function visit(o) {
    if (!o || typeof o != "object" || seen.has(o)) return;
    if (seen.add(o), Array.isArray(o)) {
      for (let v of o) visit(v);
      return;
    }
    let old = o._listeners?.dispose;
    if (old) for (let callback of old.slice()) o.removeEventListener("dispose", callback);
    if (o.isObject3D) {
      visit(o.material), visit(o.geometry), visit(o.customDepthMaterial), visit(o.shadow?.map), visit(o.shadow?.mapPass);
      for (let n of o.children) visit(n);
    } else if (o.isMaterial) {
      visit(extra.get(o)?.value);
      for (let key in o) o[key]?.isTexture && visit(o[key]);
      for (let k in o.uniforms) visit(o.uniforms[k].value);
    } else o.isTexture ? visit(o.renderTarget) : o.isRenderTarget && (visit(o.textures), visit(o.depthTexture));
  }
  for (let resource of roots) visit(resource);
}

// projector.js
async function pauseForPaint(guard) {
  document.hidden || await new Promise((done) => {
    let frame4 = requestAnimationFrame(() => {
      clearTimeout(timer), setTimeout(done, 0);
    }), timer = setTimeout(() => {
      cancelAnimationFrame(frame4), done();
    }, 86);
  }), await guard.ready();
}
async function spool(renderer, photos, guard) {
  let start = performance.now(), pixels = 0;
  for (let image2 of photos) {
    if (document.hidden) break;
    let cost = image2.image.width * image2.image.height;
    if (pixels && (pixels + cost > 333e4 || performance.now() - start > 5.1)) {
      if (await pauseForPaint(guard), document.hidden) break;
      pixels = 0, start = performance.now();
    }
    renderer.initTexture(image2), pixels += cost;
  }
}
async function preflight(renderer, scene, camera, film, fibers, guard) {
  if (document.hidden) return;
  let photos = new Set(film.stock);
  if (fibers) for (let plate2 of fibers.stock) photos.add(plate2);
  scene.traverse((object2) => {
    if (!object2.material) return;
    let pages = Array.isArray(object2.material) ? object2.material : [object2.material];
    for (let m of pages) m.map?.image && !m.map.isRenderTargetTexture && photos.add(m.map);
  });
  let free = 1090 - performance.now();
  if (free > 0 && !document.hidden && await new Promise((r2) => setTimeout(r2, Math.min(free, 575))), await guard.ready(), await spool(renderer, photos, guard), await pauseForPaint(guard), document.hidden) return;
  film.begin();
  let jobs = [renderer.compileAsync(scene, camera)];
  fibers && (film.valley(), jobs.push(fibers.warm(renderer))), renderer.setRenderTarget(null), jobs.push(film.warm()), await Promise.all(jobs), await guard.ready();
}

// packing.js
import { BufferAttribute, StaticDrawUsage as StaticDrawUsage2 } from "three";
function pack(geometry, key) {
  let a2 = geometry.attributes[key], signed = key === "normal";
  if (!a2 || a2.isInstancedBufferAttribute || a2.usage !== StaticDrawUsage2 || a2.normalized || a2.version || !(a2.array instanceof Float32Array)) return;
  let source = a2.array, n = source.length, packed = signed ? new Int16Array(n) : new Uint16Array(n), lo = signed ? -1 : 0, k = signed ? 32767 : 65535;
  for (let i = 0; i < n; i++) {
    let x = source[i];
    if (!(x >= lo && x <= 1)) return;
    packed[i] = Math.round(x * k);
  }
  geometry.setAttribute(key, new BufferAttribute(packed, a2.itemSize, !0));
}
async function binder(scene, guard) {
  let meshes = /* @__PURE__ */ new Set();
  scene.traverse(({ geometry: g }) => {
    g?.attributes.position?.count >= 96 && meshes.add(g);
  });
  let start = performance.now();
  for (let g of meshes)
    for (let key of ["color", "uv", "normal"])
      pack(g, key), !(performance.now() - start < 3.85) && (await pauseForPaint(guard), start = performance.now());
}

// counterproof.js
var stations = {
  optics: [-11.41, -5.92, 5.32, 0.285],
  watch: [-11.2, -35.36, 5.64, 0.296],
  diner: [11.78, -8.74, 7.92, 0.414],
  car: [0, 0, 3.6, 0.36]
}, marks = [];
function proof(sheet, station2) {
  let [x, z, r2, k] = stations[station2], master = sheet.image, g = surface(Math.ceil(master.width * k), Math.ceil(master.height * k));
  g.imageSmoothingQuality = "high", g.drawImage(master, 0, 0, g.canvas.width, g.canvas.height);
  let low = sheet.image = g.canvas;
  return marks.push({ x, z, r: r2, vehicle: station2 === "car", sheet, master, low, high: !1 }), sheet;
}
function fitLabels(camera, wheelDist) {
  let { x, z } = camera.position, gain = Math.min(6.8, Math.max(0.84, 0.619 / Math.tan(camera.fov * Math.PI / 360))), first = null, old = null;
  for (let mark of marks) {
    let range = mark.vehicle ? wheelDist : Math.hypot(x - mark.x, z - mark.z);
    mark.high ? range > mark.r * gain + 1.18 && (old = mark) : range < mark.r * gain && (first = mark);
  }
  let next = first || old;
  if (!next) return;
  let t = next.sheet;
  t.dispose(), next.high = !next.high, t.image = next.high ? next.master : next.low, t.needsUpdate = !0;
}

// batch.js
import * as T from "three";

// focal.js
function runs(g, full, sketch) {
  if (sketch.length >= full.length * 0.87) {
    g.setIndex(full);
    return;
  }
  g.setIndex(full.concat(sketch));
  let cut3 = full.length;
  g.setDrawRange(0, cut3), g.userData.outline = { cut: cut3, left: sketch.length };
}
function aperture(object2, limit, region) {
  let g = object2.geometry, span = g.userData.outline;
  if (!span) return;
  let { cut: cut3, left } = span, sphere3 = region || g.boundingSphere, center2 = sphere3.center, last = !1;
  object2.onBeforeShadow = () => g.setDrawRange(0, cut3), object2.onBeforeRender = (renderer, scene, cam) => {
    let reduced = cam.layers.isEnabled(6) || cam.layers.isEnabled(4) || cam.layers.isEnabled(7);
    if (cam.userData.negative && center2.distanceToSquared(cam.position) > (sphere3.radius + 4) ** 2 && (reduced = !0), !reduced && limit > 0) {
      let d2 = limit * (last ? 1 : 1.14) / Math.tan(cam.fov * Math.PI / 360) + sphere3.radius;
      reduced = last = cam.position.distanceToSquared(center2) > d2 * d2;
    }
    reduced ? g.setDrawRange(cut3, left) : g.setDrawRange(0, cut3);
  };
}
function grid(ix, start, n, m, u, v, flip = !1) {
  let station2 = (x, y) => start + Math.round(x * n / u) + Math.round(y * m / v) * (n + 1);
  for (let j = 0; j < v; j++) for (let i = 0; i < u; i++) {
    let a2 = station2(i, j), b2 = station2(i + 1, j), c = station2(i, j + 1), d2 = station2(i + 1, j + 1);
    flip ? ix.push(a2, b2, c, b2, d2, c) : ix.push(a2, c, b2, b2, c, d2);
  }
}
function pattern(geo) {
  let p2 = geo.parameters, out2 = [], quarter2 = (n) => Math.max(1, Math.ceil(n * 0.375));
  if (geo.isBufferGeometry && geo.type === "LatheGeometry") {
    let n = p2.points.length - 1;
    grid(out2, 0, n, p2.segments, n, Math.max(7, quarter2(p2.segments)));
  } else if (geo.type === "TorusGeometry")
    grid(out2, 0, p2.tubularSegments, p2.radialSegments, Math.max(7, quarter2(p2.tubularSegments)), Math.min(4, p2.radialSegments), !0);
  else if (geo.type === "PlaneGeometry")
    grid(out2, 0, p2.widthSegments, p2.heightSegments, quarter2(p2.widthSegments), quarter2(p2.heightSegments));
  else if (geo.type === "SphereGeometry")
    grid(out2, 0, p2.widthSegments, p2.heightSegments, Math.min(7, p2.widthSegments), Math.min(4, p2.heightSegments));
  else return null;
  return out2;
}
function lines(geo, out2, first, sx, sy, sz) {
  if (geo.type === "SphereGeometry" && Math.max(sx, sy, sz) < 0.014 || geo.type === "CylinderGeometry" && geo.parameters.openEnded && Math.max(sx, sz) < 47e-4) return;
  geo.userData.pencil === void 0 && (geo.userData.pencil = pattern(geo));
  let samples = geo.userData.pencil || geo.index?.array;
  if (samples)
    for (let i of samples) out2.push(first + i);
  else for (let i = 0; i < geo.attributes.position.count; i++) out2.push(first + i);
}

// batch.js
function paint(w2, h4, draw) {
  let k = (matchMedia("(pointer:coarse)").matches || innerWidth <= 740) && w2 >= 1200 ? 0.625 : 1, g = surface(Math.round(w2 * k), Math.round(h4 * k));
  g.scale(k, k), draw(g, w2, h4);
  let tex = new T.CanvasTexture(g.canvas);
  return tex.colorSpace = T.SRGBColorSpace, tex.anisotropy = 4, tex;
}
function label(station2, w2, h4, draw) {
  let tex = paint(w2, h4, draw);
  return matchMedia("(pointer:coarse)").matches || innerWidth <= 740 ? proof(tex, station2) : tex;
}
function mat(map, opts = {}) {
  return new T.MeshLambertMaterial({ map, vertexColors: !0, ...opts });
}
function basic(map, opts = {}) {
  return new T.MeshBasicMaterial({ map, vertexColors: !0, ...opts });
}
var unit = new T.BoxGeometry(), panel = new T.PlaneGeometry(1, 1), rods = /* @__PURE__ */ new Map(), q = new T.Quaternion(), matrix = new T.Matrix4(), normal = new T.Matrix3(), out = new T.Vector3(), up = new T.Vector3(0, 1, 0), rgb = new T.Color(), scl = new T.Vector3(), pos = new T.Vector3(), vec = (x, y, z) => new T.Vector3(x, y, z), Batch = class {
  constructor(flat4 = mat(null), reach3 = 0) {
    this.reach = reach3, this.flat = flat4, this.parts = /* @__PURE__ */ new Map();
  }
  add(geo, x, y, z, sx, sy, sz, color, material, orientation, rect7) {
    let m = material || this.flat;
    this.parts.has(m) || this.parts.set(m, { p: [], n: [], c: [], u: [], ix: [], outline: [] });
    let { p: p2, n, c, u, ix } = this.parts.get(m), offset = p2.length / 3;
    orientation?.isQuaternion ? q.copy(orientation) : orientation ? q.setFromEuler(new T.Euler(...orientation)) : q.identity(), matrix.compose(pos.set(x, y, z), q, scl.set(sx, sy, sz)), this.basis && matrix.premultiply(this.basis), normal.getNormalMatrix(matrix);
    let { position: P, normal: N, uv: UV, dye } = geo.attributes;
    rgb.set(color ?? 16777215);
    for (let i = 0; i < P.count; i++) {
      out.fromBufferAttribute(P, i).applyMatrix4(matrix), p2.push(out.x, out.y, out.z), out.fromBufferAttribute(N, i).applyMatrix3(normal).normalize(), n.push(out.x, out.y, out.z);
      let shade2 = dye ? dye.getX(i) : 1;
      c.push(rgb.r * shade2, rgb.g * shade2, rgb.b * shade2);
      let a2 = UV.getX(i), b2 = UV.getY(i);
      rect7 ? u.push(rect7[0] + a2 * rect7[2], rect7[1] + b2 * rect7[3]) : u.push(a2, b2);
    }
    if (this.reach && lines(geo, this.parts.get(m).outline, offset, sx, sy, sz), geo.index)
      for (let i of geo.index.array) ix.push(offset + i);
    else for (let i = 0; i < P.count; i++) ix.push(offset + i);
  }
  box(x, y, z, w2, h4, d2, c, m, rot2) {
    this.add(unit, x, y, z, w2, h4, d2, c, m, rot2);
  }
  plane(x, y, z, w2, h4, c, m, rot2, rect7) {
    this.add(panel, x, y, z, w2, h4, 1, c, m, rot2, rect7);
  }
  rod(a2, b2, r2, c, m, segments = 8) {
    let d2 = vec(...b2).sub(vec(...a2)), l = d2.length();
    l < 1e-5 || (rods.has(segments) || rods.set(segments, new T.CylinderGeometry(1, 1, 1, segments, 1, !0)), this.add(rods.get(segments), (a2[0] + b2[0]) * 0.5, (a2[1] + b2[1]) * 0.5, (a2[2] + b2[2]) * 0.5, r2, l, r2, c, m, q.setFromUnitVectors(up, d2.normalize())));
  }
  flush(root, shadows = !0) {
    let group = new T.Group();
    root.add(group);
    for (let [material, { p: p2, n, c, u, ix, outline }] of this.parts) {
      let g = new T.BufferGeometry();
      for (let [name, data, k] of [["position", p2, 3], ["normal", n, 3], ["color", c, 3], ["uv", u, 2]])
        g.setAttribute(name, new T.Float32BufferAttribute(data, k));
      this.reach ? runs(g, ix, outline) : g.setIndex(ix), g.computeBoundingSphere();
      let mesh = new T.Mesh(g, material);
      mesh.castShadow = shadows && !material.transparent, mesh.receiveShadow = !0, this.reach && aperture(mesh, this.reach), group.add(mesh);
    }
    return this.parts.clear(), group;
  }
};
async function texture(url, repeat = !1, anisotropy = 6) {
  let tex = new T.Texture(await imageFor(url));
  return tex.needsUpdate = !0, tex.colorSpace = T.SRGBColorSpace, tex.anisotropy = anisotropy, remember(url, tex), repeat && (tex.wrapS = tex.wrapT = T.RepeatWrapping), tex;
}
function particle() {
  let m = paint(64, 64, (g) => {
    let falloff = g.createRadialGradient(32, 32, 0, 32, 32, 31);
    for (let [x, c] of [[0, "#fff"], [0.2, "#fffde6db"], [0.58, "#fffae985"], [1, "#fffae900"]]) falloff.addColorStop(x, c);
    g.fillStyle = falloff, g.fillRect(0, 0, 64, 64);
  });
  return m.anisotropy = 1, m;
}

// traffic.js
import * as THREE4 from "three";

// delivery.js
var streetZ = -12.265, counter = 8.951, pavement = [-7.964, -7.406, -6.874, -6.287];
for (let i = 1; i < 22; i++) pavement.push(-6.287 + 12.407 * i / 22);
pavement.push(6.12, 6.791, 7.394, 8.084, 8.232);
var steps = pavement.length - 1, printAt = (i) => i < 0 ? pavement[0] - 0.11 : pavement[Math.min(steps, i)], centre = (i) => (printAt(i) + printAt(i - 1)) * 0.5, speed = 2.462;
function delivery() {
  let c = { z: streetZ, counter };
  function reset() {
    Object.assign(c, { x: centre(0), foot: 0, pace: 0, pause: 0, stir: 0, wait: 0, at: 0, started: !1 });
  }
  reset();
  function room2(v) {
    if (!c.started || c.foot === steps) return 1 / 0;
    let p2 = v.position, u = v.userData, dx = p2.x - c.x;
    if (dx < -0.79 - u.width * 0.5 || dx > 3.19 + u.width * 0.5) return 1 / 0;
    let ahead = u.direction * (streetZ - p2.z) - u.length * 0.5;
    return ahead < 1.04 ? 1 / 0 : Math.max(0, ahead - 1.29);
  }
  function advance(dt, vehicles, walker, wet2, reduce, phase, look2) {
    if (wet2 < 0.06) return;
    let x = c.x, live = smooth(0.11, 0.96, wet2);
    if (c.stir += dt * live * (reduce ? 0.54 : 1), !c.started) {
      if (phase !== "walk" || wet2 < 0.8 || !walker) return;
      let dx = x - walker.x, dz = streetZ - walker.z, d2 = Math.hypot(dx, dz);
      if (d2 > 23 || look2 && look2.x * dx + look2.z * dz < 0.39 * d2 && d2 > 3.1 || (c.wait += dt, c.wait < 0.42)) return;
      c.started = !0;
    }
    let rate = reduce ? 0.755 : 1;
    if (c.foot >= steps) {
      c.at += dt * rate;
      return;
    }
    let gap = 1 / 0;
    walker && Math.abs(walker.z - c.z) < 0.714 && walker.x > x && (gap = walker.x - x - 0.909);
    for (let v of vehicles) {
      let p2 = v.position, u2 = v.userData;
      Math.abs(p2.z - c.z) >= u2.length * 0.5 + 0.97 || p2.x < x || (gap = Math.min(gap, p2.x - x - u2.width * 0.5 - 0.79));
    }
    let next = Math.min(steps, Math.ceil(c.foot + 1e-4)), settle2 = gap < 0.55 && centre(next) < x + gap ? next : steps, max3 = Math.min(
      speed * rate,
      Math.sqrt(15 * Math.max(0, gap)),
      Math.sqrt(12 * (settle2 - c.foot))
    );
    c.pace = clamp(c.pace + clamp(max3 - c.pace, -9 * dt, 6 * dt), 0, speed);
    let blocked2 = gap < 0.028;
    c.pause = clamp(c.pause + dt * (blocked2 ? 4.2 : -5.35));
    let stride = dt * c.pace * (1 - smooth(0.03, 0.161, c.pause));
    c.foot = Math.min(steps, settle2, c.foot + Math.min(stride, Math.max(0, gap) * 1.35)), c.foot === steps && (c.pace = 0);
    let k = Math.floor(c.foot), u = c.foot - k;
    c.x = centre(k) + (centre(k + 1) - centre(k)) * u, c.foot === steps && (c.x = centre(steps));
  }
  function occupied(x, z, margin) {
    if (Math.abs(z - streetZ) > margin + 0.31) return !1;
    for (let dx of [x - counter, x - c.x])
      if (dx * dx + (z - streetZ) ** 2 < (0.314 + margin) ** 2) return !0;
    return !1;
  }
  return Object.assign(c, { advance, reset, occupied, room: room2 });
}

// traffic-coachwork.js
import * as THREE2 from "three";

// wheel-wear.js
var sidewall = `
#ifdef USE_MAP
 vec2 rim=bodyPoint.yz;
 if(vFinish>3.5)rim-=vec2(.366,sign(rim.y)*1.447);
 float rubber=length(rim);
 float angle=atan(-sign(bodyPoint.x)*rim.y,rim.x);
 float crossway=abs(bodyPoint.x)-.798;
 vec3 pos=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
 float mm=max(.00016,max(fwidth(rim.x),fwidth(rim.y)));
 float nearRoll=1.-smoothstep(.001,.0055,mm);
 float seen=1.-smoothstep(.003,.022,mm);
 float width=min(.01,mm*.68+.00042);
 float band=smoothstep(.231-width,.231+width,rubber)*(1.-smoothstep(.306-width,.306+width,rubber));
 float outer=smoothstep(.006,.069,crossway);
 float milk=band*step(.5,mod(floor(vFinish+.5),2.))*outer;
 float narrow=1.-smoothstep(.001,.004,abs(rubber-.283));
 vec3 light=outgoingLight/max(diffuseColor.rgb,vec3(.002));
 float welt=min(abs(rubber-.2245),abs(rubber-.313));
 float roll=(1.-smoothstep(.0,.0019,welt))-.68*(1.-smoothstep(.0,.0018,abs(welt-.002)));
 vec3 shoe=mix(outgoingLight,light*vec3(.633,.554,.434),milk);
 shoe+=light*.017*outer*seen*(roll+.32*narrow);
 float roundness=1.-smoothstep(.041,.079,abs(crossway));
 // Zig-zag ribs travel around the rubber; soften to the average at a distance.
 float repeatBlock=angle*8.9126768;
 float saw=abs(fract(repeatBlock)-.5);
 float seam=abs(fract((crossway+saw*.018)*42.)-.5)*.02381;
 float pattern=1.-smoothstep(.00044,.0022+min(.0021,mm),seam);
 float ridge=1.-smoothstep(.00034,.001,abs(seam-.00228));
 float scar=(1.-smoothstep(.028,.093,abs(fract(repeatBlock+crossway*3.41)-.5)));
 float edge=smoothstep(.032,.061,abs(crossway))*(1.-smoothstep(.072,.082,abs(crossway)));
 float marks=smoothstep(.327,.344,rubber)*(scar*edge+pattern*roundness);
 shoe*=1.-nearRoll*min(.73,marks*.65);
 shoe+=vec3(.016,.016,.016)*roundness*nearRoll*ridge;
 if(outer*seen>.001&&rubber>.31&&rubber<.349){
  float badge=floor(angle*.63661977+.5);
  float x=(angle-badge*1.5707963)/.67+.5;
  float y=clamp(.5-(rubber-.329)*25.,.08,.92);
  vec2 uv=vec2(1495.+264.*clamp(x,.04,.96),1024.-680.-83.*(mod(badge,4.)+y));
  float ink=texture2D(map,uv/vec2(2048.,1024.)).r;
  float form=clamp((ink-.058)*6.,-.48,2.7);
  shoe+=form*seen*vec3(.026,.024,.019);
 }
 if(seen>.001){
  vec3 grain=texture2D(coachSkin,(rim+vec2(crossway*.4,-crossway))*2.51).rgb-vec3(.5);
  float dust=smoothstep(-.02,.287,grain.b);
  vec3 bloom=vec3(.012,.011,.009)*(1.-milk);
  shoe+=light*seen*(bloom+grain.r*.047*(1.-milk)+dust*vec3(.019,.012,.008));
  shoe*=1.+seen*(grain.r*.46-.13*dust*milk);
 }
 float height=pos.y;
 float crown=1.-smoothstep(.46,.785,height);
 float contact=smoothstep(-.015,.153,height);
 float well=(.463+.537*crown)*(.24+.76*contact);
 outgoingLight=shoe*well;
#endif
`;

// traffic-lettering.js
import * as THREE from "three";
function paintSheet(fleet2) {
  let canvas = document.createElement("canvas"), k = matchMedia("(pointer:coarse)").matches || innerWidth <= 740 ? 0.625 : 1;
  canvas.width = 2048 * k, canvas.height = 1024 * k;
  let ctx = canvas.getContext("2d"), art = {};
  ctx.scale(k, k);
  let ivory = "#f8e7bd", ink7 = "#231f1a", gold4 = "#e1b460", rust2 = "#7c241b";
  function tile5(name, x, y, w2, h4, paint4) {
    art[name] = [x / 2048, 1 - (y + h4) / 1024, (x + w2) / 2048, 1 - y / 1024], ctx.save(), ctx.translate(x, y), ctx.beginPath(), ctx.rect(0, 0, w2, h4), ctx.clip(), paint4(w2, h4), ctx.restore();
  }
  function rect7(color, x, y, w2, h4) {
    ctx.fillStyle = color, ctx.fillRect(x, y, w2, h4);
  }
  function type(s, x, y, w2, h4, color = ivory, style = "900 100px Arial, sans-serif", track = 5) {
    ctx.save(), ctx.font = style, ctx.fillStyle = color, ctx.textBaseline = "alphabetic";
    let glyphs = Array.from(s), widths = glyphs.map((a2) => ctx.measureText(a2).width), total = widths.reduce((a2, b2) => a2 + b2, 0) + track * (glyphs.length - 1);
    ctx.translate(x - w2 / 2, y + h4 / 2), ctx.scale(w2 / total, h4 / (ctx.measureText("H").actualBoundingBoxAscent || 72)), glyphs.forEach((letter, i) => {
      ctx.fillText(letter, 0, 0), ctx.translate(widths[i] + track, 0);
    }), ctx.restore();
  }
  let serif = "bold 100px Georgia, serif";
  rect7("#fff", 0, 0, 64, 64), tile5("route", 76, 6, 992, 166, () => {
    rect7("#161914", 0, 0, 992, 166), rect7("#393c30", 8, 6, 976, 154), rect7("#171b18", 12, 10, 968, 146), rect7(ivory, 20, 14, 178, 138), type("17", 107, 82, 144, 114, ink7, void 0, -6), type("MARKET", 590, 83, 690, 110, ivory, void 0, 10);
    for (let y = 5; y < 165; y += 5) rect7("#261e1916", 0, y, 992, 2);
  }), tile5("taxi", 1086, 8, 244, 116, (w2, h4) => {
    rect7("#ffe6ab", 0, 0, w2, h4), type("TAXI", w2 / 2, h4 / 2, 212, 79, ink7);
  }), tile5("checks", 1352, 8, 672, 96, () => {
    for (let i = 0; i < 14; i++) rect7(ink7, i * 48, 48 * (i % 2), 48, 48);
  }), tile5("side", 8, 186, 1424, 104, () => {
    for (let k2 of [5, 0]) type(
      "PHILADELPHIA  TRANSPORTATION  CO.",
      712 + k2,
      52 + k2,
      1390,
      67,
      k2 ? "#591c13" : ivory,
      serif,
      8
    );
  });
  function circle(x, y, r2, color) {
    ctx.fillStyle = color, ctx.beginPath(), ctx.arc(x, y, r2, 0, Math.PI * 2), ctx.fill();
  }
  tile5("seal", 1450, 184, 190, 190, () => {
    circle(95, 95, 93, gold4), circle(95, 95, 87, rust2), circle(95, 95, 72, gold4), circle(95, 95, 67, "#293238");
    for (let y of [50, 57, 133, 140]) rect7(ivory, 64, y, 62, 3);
    type("PTC", 95, 95, 126, 52, ivory, serif);
  }), tile5("no", 1662, 184, 342, 128, () => {
    type("No. 17", 173, 70, 304, 95, "#4e1713", serif), type("No. 17", 169, 65, 304, 95, ivory, serif);
  }), fleet2.forEach((spec, i) => tile5(spec[5], 8 + 360 * (i % 4), 308 + 158 * Math.floor(i / 4), 346, 142, (w2, h4) => {
    rect7("#121b2a", 0, 0, w2, h4), rect7("#e2af40", 4, 4, w2 - 8, h4 - 8), rect7("#132743", 8, 8, w2 - 16, h4 - 16), type(spec[5], 173, 54, 294, 73, "#f0b84e", void 0, 3), type("PENNA  •  46", 173, 115, 191, 23, "#e8b03e", void 0, 10);
    for (let x of [42, 304])
      circle(x, 114, 9, "#09151c"), circle(x, 113, 5, "#aaa181");
  })), tile5("stops", 1654, 322, 369, 60, (w2, h4) => {
    rect7("#eeb551", 0, 0, w2, h4), rect7("#39261e", 3, 3, w2 - 6, h4 - 6), rect7("#eeb551", 6, 6, w2 - 12, h4 - 12), type("FREQUENT STOPS", 184, 30, 322, 32, ink7, void 0, 4);
    for (let x of [14, 355]) circle(x, 30, 3, "#5d4334");
  }), tile5("cab", 1490, 394, 532, 254, (w2, h4) => {
    rect7(ink7, 48, 20, 436, 4), rect7(ink7, 88, 29, 356, 2), type("PHILA.", w2 / 2, 58, 210, 31, ink7, serif, 13), type("CITY CAB", w2 / 2, 128, 517, 80, ink7), type("METERED  •  205", w2 / 2, 201, 356, 29, ink7, void 0, 10), rect7(ink7, 92, 230, 348, 5);
  }), tile5("delivery", 10, 648, 1130, 358, (w2, h4) => {
    for (let s of [-1, 1]) {
      ctx.save(), ctx.translate(w2 / 2 + 405 * s, 288), ctx.scale(s, 1);
      for (let j = 0; j < 3; j++) rect7(gold4, -108 + j * 33, j * 11, 224 - j * 11, 6);
      ctx.restore();
    }
    for (let s of [-1, 1]) {
      ctx.save(), ctx.translate(w2 / 2 + s * 350, 60), ctx.scale(s, 1), ctx.rotate(-0.14), rect7(gold4, -38, 0, 160, 3);
      for (let i = 0; i < 6; i++) for (let d2 of [-1, 1])
        ctx.fillStyle = ivory, ctx.beginPath(), ctx.ellipse(22 * i, d2 * 11, 20, 7, 0.55 * d2, 0, Math.PI * 2), ctx.fill();
      ctx.restore();
    }
    type("ESTABLISHED 1892", w2 / 2, 49, 514, 34, gold4, serif, 13);
    let script = "italic bold 100px Georgia, serif";
    for (let k2 of [11, 6, 0])
      type(
        "HARTLEY’S",
        w2 / 2 + k2,
        169 + k2,
        1095,
        135,
        k2 === 11 ? "#0d302f" : k2 ? "#b37437" : ivory,
        script,
        1
      );
    type("FINE  BAKERS", w2 / 2, 297, 550, 47, ivory, void 0, 12);
  });
  for (let [key, y, word] of [["pay", 684, "PAY  AS  YOU  ENTER"], ["exit", 778, "EXIT  ONLY"]])
    tile5(key, 1784, y, 250, 80, (w2, h4) => {
      rect7(rust2, 0, 0, w2, h4), type(word, w2 * 0.5, h4 * 0.5, w2 - 15, 37, ivory);
    });
  tile5("crest", 1784, 875, 250, 128, () => {
    rect7("#142739", 0, 0, 250, 128), type("SIX", 125, 64, 171, 72, ivory, serif, 16);
    for (let y of [9, 114]) rect7(gold4, 10, y, 230, 5);
  }), tile5("cord", 1495, 680, 264, 334, () => {
    rect7("#444", 0, 0, 264, 334);
    for (let [i, label2] of ["KEYSTONE", "SAFETY  SIX", "6.00 – 16", "4 PLY  •  CORD"].entries()) {
      let y = 42 + i * 83, w2 = i === 2 ? 163 : i === 3 ? 218 : 221;
      for (let [dy, col] of [[3, "#161616"], [-2, "#eee"], [0, "#707070"]])
        type(label2, 132, y + dy, w2, i === 3 ? 32 : 38, col, i < 2 ? void 0 : serif, 6);
    }
  }), tile5("lamp", 1168, 673, 302, 302, () => {
    let lens2 = ctx.createRadialGradient(128, 100, 7, 151, 151, 148);
    lens2.addColorStop(0, "#fffdee"), lens2.addColorStop(0.45, "#ecdab3"), lens2.addColorStop(0.7, "#baad91"), lens2.addColorStop(0.89, "#ffe9bc"), lens2.addColorStop(1, "#5c584c"), circle(151, 151, 149, lens2), ctx.clip();
    for (let i = 0; i < 302; i += 11)
      rect7("#fffbe78f", i, 0, 3, 302), rect7("#362a1951", i + 4, 0, 2, 302), rect7("#3c31261c", 0, i, 302, 1);
    circle(151, 151, 42, "#fff8db71"), circle(151, 151, 21, "#fffde4ad");
  }), tile5("meter", 1084, 132, 244, 45, (w2, h4) => {
    rect7(ink7, 0, 0, w2, h4), rect7("#9a291d", 3, 3, 85, h4 - 6), type("FARE", 45, 22, 71, 18);
    for (let i = 0; i < 3; i++)
      rect7("#382f29", 94 + i * 43, 3, 38, 39), type("025"[i], 113 + i * 43, 22, 28, 29, ivory, serif);
    type("¢", 229, 22, 18, 20, gold4, serif);
  }), tile5("tuning", 1349, 112, 290, 64, (w2, h4) => {
    rect7("#271f16", 0, 0, w2, h4), rect7("#cda969", 5, 5, w2 - 10, h4 - 10), rect7("#735532", 12, 10, w2 - 24, 44), rect7("#e0c283", 14, 12, w2 - 28, 40);
    for (let n = 0; n <= 35; n++) rect7(ink7, 20 + n * 7, 34, 2, n % 5 ? 7 : 13);
    type("55  60  70  80  100  120  140  160", 145, 23, 242, 13, ink7, void 0, 9), rect7(rust2, 103, 9, 4, 47);
  }), tile5("dash", 1650, 112, 374, 64, (w2, h4) => {
    rect7("#181612", 0, 0, w2, h4);
    for (let n = 0; n <= 50; n++) rect7(gold4, 13 + n * 6.91, 25, 1.6, n % 5 ? 6 : 11);
    for (let n = 0; n <= 10; n++) type(
      String(n * 10),
      14 + n * 34.45,
      13,
      n === 0 ? 9 : n === 10 ? 26 : 19,
      13,
      ivory,
      serif,
      1
    );
    rect7("#ece4bf", 129, 39, 115, 21), type("032761", 185, 49, 99, 16, ink7, serif, 19), type("MILES", 80, 49, 61, 9, gold4), type("PER HOUR", 296, 49, 70, 9, gold4);
  });
  let sheet = new THREE.CanvasTexture(canvas);
  return sheet.colorSpace = THREE.SRGBColorSpace, sheet.anisotropy = 4, sheet.name = "Enamel, type and pressed glass", { sheet, art };
}

// traffic-coachwork.js
var STEEL = 12106161, BRASS = 14068070, IRON = 2368034, SIDES = [-1, 1], white = [16 / 2048, 1 - 16 / 1024], cache = /* @__PURE__ */ new Map(), tau = Math.PI * 2, diff = (a2, b2) => [a2[0] - b2[0], a2[1] - b2[1], a2[2] - b2[2]], cross = (a2, b2) => [a2[1] * b2[2] - a2[2] * b2[1], a2[2] * b2[0] - a2[0] * b2[2], a2[0] * b2[1] - a2[1] * b2[0]];
function unit2(p2) {
  let len = Math.hypot(...p2) || 1;
  return p2.map((d2) => d2 / len);
}
var Batch2 = class {
  constructor() {
    this.p = [], this.c = [], this.uv = [], this.finish = [], this.index = [], this.far = [], this.small = [];
  }
  add([x, y, z, shade2 = 1], color, gloss, uv = white) {
    let col = cache.get(color);
    return col || cache.set(color, col = new THREE2.Color(color)), this.p.push(x, y, z), this.c.push(col.r * shade2, col.g * shade2, col.b * shade2), this.uv.push(...uv), this.finish.push(gloss), this.finish.length - 1;
  }
  face(points2, c, g = 0, tex) {
    let start = this.finish.length, m = points2.length, edges = cross(diff(points2[Math.round(m / 3)], points2[0]), diff(points2[Math.round(2 * m / 3)], points2[0])), broad = this.panes || tex || Math.abs(edges[0]) + Math.abs(edges[1]) + Math.abs(edges[2]) > 195e-5;
    for (let i = 0; i < points2.length; i++)
      this.add(points2[i], c, g, tex?.[i]), i > 1 && (this.index.push(start, start + i - 1, start + i), this.far.push(start, start + i - 1, start + i), broad && this.small.push(start, start + i - 1, start + i));
  }
  surface(rows3, c, g = 0, wrap3 = !0, sampling = 0, contour) {
    let n = rows3[0].length, offset = this.finish.length;
    for (let k = 0; k < rows3.length; k++) for (let i = 0; i < n; i++) {
      let a2 = this.add(rows3[k][i], c, g);
      if (!k || !wrap3 && i === n - 1) continue;
      let b2 = i + 1 < n ? a2 + 1 : a2 - n + 1;
      this.index.push(a2 - n, b2 - n, b2, a2 - n, b2, a2), sampling || (this.far.push(a2 - n, b2 - n, b2, a2 - n, b2, a2), contour || this.small.push(a2 - n, b2 - n, b2, a2 - n, b2, a2));
    }
    if (contour) {
      let ladder = (out2, across2, along) => {
        let segments = across2.length - (wrap3 ? 0 : 1);
        for (let k = 1; k < along.length; k++) for (let i = 0; i < segments; i++) {
          let p2 = offset + n * along[k - 1], delta = (along[k] - along[k - 1]) * n, a2 = p2 + across2[i], b2 = p2 + across2[(i + 1) % across2.length];
          out2.push(a2, b2, b2 + delta, a2, b2 + delta, a2 + delta);
        }
      };
      ladder(this.small, contour[0], contour[1]), sampling === 3 && ladder(this.far, contour[2], contour[3]);
    }
    if (sampling === 1) {
      let diameter2 = 0;
      for (let row2 of rows3) {
        let lo = row2[0], hi = row2[n >> 1], x = lo[0] - hi[0], y = lo[1] - hi[1], z = lo[2] - hi[2];
        diameter2 = Math.max(diameter2, x * x + y * y + z * z);
      }
      if (diameter2 > 258e-5) {
        let sides = Math.min(n, diameter2 > 0.28 ? 11 : diameter2 > 0.041 ? 7 : 4), step = n >= 12 && rows3.length >= 4 ? 2 : 1;
        for (let k = 0; k < rows3.length - 1; k += step) {
          let next = Math.min(k + step, rows3.length - 1);
          for (let i = 0; i < sides; i++) {
            let a2 = offset + k * n + Math.round(i * n / sides), b2 = offset + k * n + Math.round((i + 1) * n / sides) % n, d2 = (next - k) * n;
            this.small.push(a2, b2, b2 + d2, a2, b2 + d2, a2 + d2);
          }
        }
      }
    }
    if (sampling === 1) {
      let sides = Math.min(n, Math.max(4, Math.ceil(n * 0.45)));
      for (let k = 1; k < rows3.length; k++) for (let i = 0; i < sides; i++) {
        let at = offset + k * n, a2 = at + Math.round(i * n / sides), b2 = at + Math.round((i + 1) * n / sides) % n;
        this.far.push(a2 - n, b2 - n, b2, a2 - n, b2, a2);
      }
    }
  }
  box(x, y, z, w2, h4, d2, c, g = 0) {
    let a2 = x - w2 / 2, b2 = x + w2 / 2, l = y - h4 / 2, u = y + h4 / 2, r2 = z - d2 / 2, f = z + d2 / 2, p2 = [
      [a2, l, r2, 0.76],
      [a2, l, f, 0.76],
      [b2, l, f, 0.76],
      [b2, l, r2, 0.76],
      [a2, u, r2],
      [a2, u, f],
      [b2, u, f],
      [b2, u, r2]
    ];
    this.face(p2.slice(0, 4).reverse(), c, g), this.face(p2.slice(4), c, g);
    for (let i = 0; i < 4; i++) {
      let j = (i + 1) % 4;
      this.face([p2[i], p2[j], p2[j + 4], p2[i + 4]], c, g);
    }
  }
  // Rotational section in local X (wheel), Y (dome) or Z (lamp).
  turn(axis2, x, y, z, profile, c, g = 0, n = 16, ratio = 1) {
    let rows3 = profile.map(([v, r2, a2 = 1]) => {
      let row2 = [];
      for (let i = 0; i < n; i++) {
        let b2 = r2 * Math.cos(tau * i / n), d2 = r2 * Math.sin(tau * i / n) * ratio;
        row2.push(axis2 === "x" ? [x + v, y + b2, z + d2, a2] : axis2 === "y" ? [x + b2, y + v, z + d2, a2] : [x + b2, y + d2, z + v, a2]);
      }
      return row2;
    });
    this.surface(rows3, c, g, !0, 1);
  }
  egg(x, y, z, rx, ry, rz, c, g = 0, n = 10, m = 6) {
    let profile = [];
    for (let j = 0; j <= m; j++) {
      let t = Math.PI * (j / m - 0.5);
      profile.push([ry * Math.sin(t), Math.max(1e-4, rx * Math.cos(t)), 0.76 + 0.24 * j / m]);
    }
    this.turn("y", x, y, z, profile, c, g, n, rz / rx);
  }
  rod(a2, b2, r2, c, g = 0, n = 6, r22 = r2, cap = !1) {
    let t = unit2(diff(b2, a2)), u = unit2(cross(t, Math.abs(t[1]) > 0.92 ? [0, 0, 1] : [0, 1, 0])), v = cross(t, u), ends = [ring(a2, u, v, r2, n), ring(b2, u, v, r22, n)];
    this.surface(ends, c, g, !0, Math.max(r2, r22) < 7e-3 ? 2 : 1), cap && (this.face(ends[0].reverse(), c, g), this.face(ends[1], c, g));
  }
  line(points2, r2, c, g = 0, n = 5, closed = !1) {
    let rows3 = [], l = points2.length, prev;
    for (let j = 0; j < l; j++) {
      let t = unit2(diff(points2[j + 1] ?? points2[closed ? 0 : l - 1], points2[j - 1] ?? points2[closed ? l - 1 : 0])), v = cross(t, prev ?? [0, 1, 0]);
      Math.hypot(...v) < 1e-3 && (v = cross(t, [0, 0, 1])), v = unit2(v), prev = cross(v, t), rows3.push(ring(points2[j], prev, v, r2, n));
    }
    closed && rows3.push(rows3[0]), this.surface(rows3, c, g, !0, r2 < 8e-3 ? 2 : 1);
  }
  // Flat decal: vector from left edge to right edge as viewed from outside.
  print(uv, x, y, z, dx, h4, dz = 0, g = 0.04, tilt = 0) {
    let [u, v, U, V2] = uv;
    this.face(
      [
        [x - dx / 2, y - h4 / 2, z - dz / 2 - tilt / 2],
        [x + dx / 2, y - h4 / 2, z + dz / 2 - tilt / 2],
        [x + dx / 2, y + h4 / 2, z + dz / 2 + tilt / 2],
        [x - dx / 2, y + h4 / 2, z - dz / 2 + tilt / 2]
      ],
      16777215,
      g,
      [[u, v], [U, v], [U, V2], [u, V2]]
    );
  }
  mesh(material, name, shadow = !0) {
    let geo = new THREE2.BufferGeometry();
    for (let [key, values, n] of [
      ["position", this.p, 3],
      ["color", this.c, 3],
      ["uv", this.uv, 2],
      ["finish", this.finish, 1]
    ])
      geo.setAttribute(key, new THREE2.Float32BufferAttribute(values, n));
    geo.setIndex(this.index), geo.computeVertexNormals(), geo.computeBoundingSphere();
    let mesh = new THREE2.Mesh(geo, material);
    if (mesh.name = name, this.far.length < this.index.length * 0.933 || this.small.length < this.index.length * 0.89) {
      let count = this.index.length, far = this.far.length, tiny = this.small.length;
      geo.setIndex(this.index.concat(this.far, this.small)), geo.setDrawRange(0, count), mesh.userData.section = (near, age, coarse2) => coarse2 ? geo.setDrawRange(count + far, tiny) : geo.setDrawRange(near ? 0 : count, near ? count : far);
    }
    return mesh.castShadow = mesh.receiveShadow = shadow, mesh;
  }
};
function ring(p2, u, v, r2, n) {
  let row2 = [];
  for (let i = 0; i < n; i++) {
    let a2 = r2 * Math.cos(tau * i / n), b2 = r2 * Math.sin(tau * i / n);
    row2.push([p2[0] + a2 * u[0] + b2 * v[0], p2[1] + a2 * u[1] + b2 * v[1], p2[2] + a2 * u[2] + b2 * v[2]]);
  }
  return row2;
}
var lightFinish = `
if (vFinish < -1.5) {
  // Headlights: -2 (south end), -3 (north). Red markers: -4, -5.
  bool tail = vFinish < -3.5;
  float endSign = mod(floor(.5-vFinish),2.) < .5 ? 1. : -1.;
  float power = max(0.,(tail ? -endSign : endSign)*trafficSignal);
  vec3 tint = tail ? vec3(1.) : vec3(1.,.86,.66);
  outgoingLight += diffuseColor.rgb*tint*(.22+1.28*power);
} else if (vFinish < 0.) {
  outgoingLight += diffuseColor.rgb * -vFinish;
} else if (vFinish>1.5&&vFinish<7.5) {
  ${sidewall}
} else if (vFinish > .001) {
  vec3 eyeDir = normalize(vViewPosition);
  float edge = clamp(1. - abs(dot(eyeDir, normal)),0.,1.);
  vec3 r = inverseTransformDirection(reflect(-eyeDir, normal), viewMatrix);
  vec3 p = cameraPosition - (vec4(vViewPosition,0.)*viewMatrix).xyz;
  float reach=(11.35-sign(r.x)*p.x)/max(abs(r.x),.024);
  vec2 wall=p.zy+r.zy*reach;
  float east=step(.0,r.x);
  float u=mix((16.-wall.x)/112.,(wall.x+96.)/112.,east);
  float h=wall.y/24.;
  float clear=1.-smoothstep(.084,.561,r.y);
  float contrast=smoothstep(.012,.031,abs(r.x));
  float line=smoothstep(0.,.071,min(u,1.-u))*contrast;
  float sky=max(smoothstep(.865,.998,h),1.-line);
  vec3 beam=mix(vec3(.844,.779,.634),vec3(.236,.464,.706),1.-clear);
  vec3 city=texture2D(streetLight,vec2(clamp(u,.002,.998),.5*(east+clamp(h,.004,.994))),.32).rgb;
  vec3 env=mix(city*vec3(1.234,1.227,1.263),beam,sky);
  vec3 below=vec3(.074,.078,.075);
  #ifdef USE_MAP
   if(r.y<-.018&&h<.014&&length(vViewPosition)<19.){
    float fall=max(.015,p.y)/max(.014,-r.y);
    vec2 hit=p.xz+r.xz*fall;
    vec3 wet=texture2D(stones,hit*vec2(1.,-1.)/1.94,1.62).rgb;
    float ambient=.47+.46*smoothstep(.04,.817,fall);
    float shine=pow(max(0.,1.+r.y),3.);
    float curb=smoothstep(6.348,6.59,abs(hit.x));
    vec3 roadTone=mix(wet*vec3(.93,.98,1.04),vec3(.182,.152,.121),curb*.617);
    vec3 glints=ambient*(roadTone+vec3(.12,.108,.079)*shine);
    below=mix(below,glints,1.-smoothstep(6.,17.,length(vViewPosition)));
   }
  #endif
  env=mix(below,env,smoothstep(-.047,.014,h));
  float farGlow=smoothstep(21.,92.,reach);
  env=mix(env,vec3(.54,.52,.425),farGlow*.144);
  float f = vFinish>9.5?.266:min(1.,vFinish);
  float spec = pow(max(0.,dot(r,normalize(vec3(-38.,43.,-28.)))),150.);
  float gloss = min(1., f*(.38+1.55*edge*edge));
  float metal = smoothstep(.46,.85,f);
  vec3 shine = env*mix(vec3(1.),diffuseColor.rgb*1.58,metal);
  outgoingLight = mix(outgoingLight,shine,mix(gloss,.91,metal));
  outgoingLight += vec3(1.,.9,.68)*spec*3.5*f;
  // The bottom few inches of old lacquer carry a light film of street dust.
  float chalk = (1.-metal)*(1.-smoothstep(.235,.68,p.y));
  outgoingLight = mix(outgoingLight,vec3(.085,.067,.043),.103*chalk);
  // Stipple, never screen noise. Fade to the mean when the oxide
  // specks get smaller than a pixel.
  vec2 mill=vec2(bodyPoint.z+bodyPoint.x*.79,bodyPoint.y-.23*bodyPoint.x);
  float nearby=1.-smoothstep(.002,.009,length(fwidth(mill)));
  vec3 hash=fract(vec3(floor(mill*341.),5.46)*vec3(.3133,.1811,.584));
  hash+=dot(hash,hash.yzx+15.764);
  float grit=fract((hash.x+hash.z)*hash.y);
  #ifdef USE_MAP
   float streaks=.54+.21*sin(mill.x*21.+.26*sin(mill.y*34.))+.22*sin(mill.x*66.);
   float dust=chalk*streaks+nearby*(grit-.5)*.16;
   outgoingLight*=1.-.122*dust;
   outgoingLight+=vec3(.235,.167,.095)*chalk*(.144*streaks+.136*nearby*grit);
   outgoingLight+=env*.19*f*edge;
   if(vFinish<1.5&&nearby>.001){
    // Polishing marks break the reflected light into short glints.
    // At the running board the same film is clouded with road spray.
    vec3 wax=texture2D(coachSkin,mill/.436).rgb-vec3(.5);
    float swirl=nearby*clamp(wax.g+.12*wax.r,-.36,.45);
    float silt=clamp(.12+.76*wax.b,.0,.51)*chalk*nearby;
    float glaze=mix(.066,.193,metal);
    outgoingLight*=1.+swirl*.39-.28*silt;
    outgoingLight+=vec3(.279,.213,.139)*silt*.416;
    outgoingLight+=(env+vec3(.102,.099,.083))*glaze*swirl;
    outgoingLight+=max(0.,swirl-.103)*vec3(.052,.042,.033)*(1.+2.*edge);
   }
   if(vFinish>9.5){
    float flare=pow(max(0.,dot(r,normalize(vec3(-.44,.1,.81)))),11.);
    vec3 bulb=vFinish>10.5?vec3(1.,.521,.171):vec3(1.,.91,.722);
    if(vFinish>11.5){
     vec2 ruby=vec2(abs(bodyPoint.x)-.695,(bodyPoint.y-.536)/1.36);
     float ridges=sin(length(ruby)*2210.);
     float facet=cos(ruby.x*857.)*sin(ruby.y*754.);
     float relief=1.-smoothstep(.0007,.0033,length(fwidth(ruby)));
     float hot=pow(clamp(dot(r,normalize(vec3(.26,.45,-.853))),.0,1.),14.);
     float prism=(.083*ridges+.071*facet)*relief;
     outgoingLight*=vec3(.69,.44,.485);
     outgoingLight+=vec3(.245,.009,.002)*(.53+prism*2.+hot);
     outgoingLight+=vec3(.831,.36,.213)*hot*(.55+prism*2.3);
    }
    outgoingLight+=bulb*(.071+.146*flare+.19*spec)*diffuseColor.rgb;
   }
  #else
   vec2 wiper=vec2(.362-abs(bodyPoint.x),(bodyPoint.y-1.032)*1.264);
   float sweep=length(wiper);
   float wiped=(1.-smoothstep(.304,.314,sweep))*smoothstep(.005,.021,wiper.y);
   float groove=.5+.5*cos(967.*sweep);
   float clearBand=wiped*smoothstep(.39,.49,bodyPoint.z)*(1.-smoothstep(1.14,1.21,bodyPoint.z));
   float dust=(.014+.008*nearby*(grit-.31))*(1.-clearBand);
   float bend=pow(edge,2.72);
   float faint=nearby*clearBand*groove*.007;
   vec3 blue=mix(env,vec3(.518,.547,.535),.095);
   outgoingLight=mix(outgoingLight*.178,blue,.815)+vec3(.025,.027,.025)*spec;
   diffuseColor.a=.103+.623*bend+dust+faint+.029*nearby;
  #endif
}
#include <opaque_fragment>
`;
function coat(map, fade, signal, plates) {
  let material = new THREE2.MeshLambertMaterial({
    vertexColors: !0,
    side: THREE2.DoubleSide,
    map,
    transparent: !map,
    opacity: map ? 1 : 0.32,
    alphaTest: map ? 0.44 : 0,
    depthWrite: !!map
  });
  return material.forceSinglePass = !0, material.onBeforeCompile = (shader) => {
    let { street: street2 } = plates, road = map && plates.road, skin2 = map && plates.skin;
    shader.uniforms.trafficFade = fade, shader.uniforms.streetLight = { value: street2 }, shader.uniforms.stones = { value: road || street2 }, shader.uniforms.coachSkin = { value: skin2 || road || street2 }, shader.uniforms.trafficSignal = signal, shader.vertexShader = `attribute float finish; varying float vFinish; varying vec3 bodyPoint;
` + shader.vertexShader.replace(
      "#include <begin_vertex>",
      `vFinish = finish; bodyPoint=position;
#include <begin_vertex>`
    ), shader.fragmentShader = `uniform float trafficFade, trafficSignal; varying float vFinish; varying vec3 bodyPoint; uniform sampler2D streetLight,stones,coachSkin;
` + shader.fragmentShader.replace("#include <clipping_planes_fragment>", `
        #include <clipping_planes_fragment>
        if (trafficFade < .999) {
          float screenDot = fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
          if (screenDot > trafficFade) discard;
        }
      `).replace("#include <opaque_fragment>", lightFinish);
  }, material;
}
function softContact() {
  let bytes = new Uint8Array(16384).fill(255);
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
    let a2 = Math.abs((x + 0.5) * 2 / 64 - 1), b2 = Math.abs((y + 0.5) * 2 / 64 - 1), r2 = Math.pow(a2 ** 3 + b2 ** 3, 1 / 3);
    bytes[4 * (x + y * 64) + 3] = Math.round(255 * (1 - THREE2.MathUtils.smoothstep(r2, 0.37, 1)));
  }
  let map = new THREE2.DataTexture(bytes, 64, 64);
  return map.magFilter = map.minFilter = THREE2.LinearFilter, map.needsUpdate = !0, map;
}
function underbody(texture2, quads, fade) {
  let p2 = [], uv = [], c = [], indices = [];
  for (let [x, z, w2, d2, opacity, skew = 0] of quads) {
    let offset = p2.length / 3;
    for (let [a2, b2] of [[-1, -1], [-1, 1], [1, 1], [1, -1]])
      p2.push(x + w2 * a2 * 0.5 + skew * b2, 0.012, z + d2 * b2 * 0.5), c.push(1, 1, 1, opacity), uv.push((a2 + 1) * 0.5, (b2 + 1) * 0.5);
    indices.push(offset, offset + 1, offset + 2, offset, offset + 2, offset + 3);
  }
  let geo = new THREE2.BufferGeometry();
  geo.setAttribute("position", new THREE2.Float32BufferAttribute(p2, 3)), geo.setAttribute("uv", new THREE2.Float32BufferAttribute(uv, 2)), geo.setAttribute("color", new THREE2.Float32BufferAttribute(c, 4)), geo.setIndex(indices);
  let mat3 = new THREE2.MeshBasicMaterial({
    map: texture2,
    color: 1643022,
    vertexColors: !0,
    transparent: !0,
    depthWrite: !1,
    polygonOffset: !0,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1
  }), mesh = new THREE2.Mesh(geo, mat3);
  return mesh.name = "Pavement occlusion", mesh.onBeforeRender = () => {
    mat3.opacity = fade.value;
  }, mesh.renderOrder = -1, mesh;
}
function makeShop(fleet2) {
  let plates = {};
  function fit(street2, road, skin2) {
    Object.assign(plates, { street: street2, road, skin: skin2 });
  }
  let { sheet, art } = paintSheet(fleet2), shade2 = softContact(), vehicles = [];
  function start(name, width, length, moving, radius) {
    let group = new THREE2.Group(), fade = { value: 1 }, signal = { value: 0 }, axles = [];
    group.name = name, group.userData = { width, length, moving, radius, fade, signal, axles }, vehicles.push(group);
    let metal3 = coat(sheet, fade, signal, plates), body2 = new Batch2(), glass2 = new Batch2();
    glass2.panes = !0;
    let shadows = [];
    function mount(batch, name2, x, y, z) {
      let m = batch.mesh(metal3, name2);
      return m.position.set(x, y, z), group.add(m), m;
    }
    function axle(rolling, z) {
      axles.push(mount(rolling, "Road wheels", 0, radius, z));
    }
    function finish() {
      return group.add(
        body2.mesh(metal3, "Coachwork"),
        glass2.mesh(coat(null, fade, signal, plates), "Safety glass", !1),
        underbody(shade2, shadows, fade)
      ), group;
    }
    return { body: body2, glass: glass2, art, shadows, finish, axle, mount };
  }
  return { start, vehicles, fit };
}

// sealbeam.js
function turn(b2, x, y, z, rows3, c, g, n = 48, h4 = 1) {
  let point = (r2, t) => [Math.cos(t) * r2, Math.sin(t) * r2 * h4], rings = rows3.map(([d2, r2, a2 = 1]) => Array.from({ length: n }, (_, i) => {
    let [u, v] = point(r2, i * 2 * Math.PI / n);
    return [x + u, y + v, z + d2, a2];
  })), take = (n2, step) => Array.from({ length: Math.ceil(n2 / step) }, (_, i) => i * step), cross2 = (s) => [.../* @__PURE__ */ new Set([...take(rows3.length, s), rows3.length - 1])];
  b2.surface(rings, c, g, !0, 3, [take(n, n / 8), cross2(2), take(n, n / 16), cross2(1)]);
}
function flute(b2, stamp, x, y, z, r2, ratio, hue, arch2, style, n) {
  let profile = [
    [0, 1, 0.624],
    [0.118, 0.985, 0.814],
    [0.31, 0.922, 1],
    [0.61, 0.742, 1],
    [0.867, 0.47, 1],
    [1, 0.175, 1],
    [1.023, 1e-4, 1]
  ], origin = b2.uv.length;
  turn(b2, x, y, z, profile.map(([d2, w2, k]) => [d2 * arch2, r2 * w2, k]), hue, style, n, ratio);
  let [u, v, U, V2] = stamp;
  for (let [i, [, a2]] of profile.entries())
    for (let j = 0; j < n; j++) {
      let k = origin + 2 * (i * n + j), t = j * 2 * Math.PI / n;
      b2.uv[k] = u + (U - u) * (0.5 + 0.478 * a2 * Math.cos(t)), b2.uv[k + 1] = v + (V2 - v) * (0.5 + 0.478 * a2 * Math.sin(t));
    }
}
function lamp(b2, art, trim3, s) {
  let x = 0.693 * s, y = 0.782, z = 2.287;
  turn(b2, x, y, z, [
    [-0.518, 0.017, 0.71],
    [-0.405, 0.091],
    [-0.292, 0.135],
    [-0.214, 0.155],
    [-0.151, 0.162],
    [-0.104, 0.162],
    [-0.07, 0.16],
    [-0.051, 0.157],
    [-0.039, 0.152],
    [-0.031, 0.147]
  ], trim3, 0.167), turn(b2, x, y, z, [
    [-0.045, 0.153, 0.62],
    [-0.041, 0.158],
    [-0.032, 0.159],
    [-0.017, 0.157],
    [-4e-3, 0.154],
    [8e-3, 0.149],
    [0.016, 0.141],
    [0.019, 0.132],
    [0.019, 0.125],
    [0.016, 0.122, 0.81],
    [9e-3, 0.119]
  ], STEEL, 0.91), turn(b2, x, y, z, [[9e-3, 0.123, 0.43], [0.014, 0.121], [0.015, 0.117]], 2696995, 0.153), flute(b2, art.lamp, x, y, z + 0.014, 0.119, 1, 16711421, 0.0316, 10, 48);
  let a2 = 0.758 * s;
  turn(b2, a2, 0.594, 2.294, [
    [-0.116, 0.011],
    [-0.073, 0.052],
    [-0.027, 0.067],
    [0.013, 0.064],
    [0.025, 0.06],
    [0.027, 0.052]
  ], STEEL, 0.826, 32, 0.426), flute(b2, art.lamp, a2, 0.594, 2.318, 0.053, 0.443, 16755525, 0.019, 11, 32);
}
function yellow(b2, art, x) {
  turn(b2, x, 0.502, 2.454, [
    [-0.064, 0.011],
    [-0.045, 0.058],
    [-0.014, 0.084],
    [2e-3, 0.086],
    [0.014, 0.085],
    [0.028, 0.08],
    [0.036, 0.073],
    [0.037, 0.063]
  ], STEEL, 0.86, 32), flute(b2, art.lamp, x, 0.502, 2.488, 0.064, 1, 16754746, 0.021, 11, 32);
}
function stopLamp(b2, art, x, y, z) {
  turn(b2, x, y, z, [
    [0.224, 0.018, 0.42],
    [0.157, 0.051, 0.63],
    [0.105, 0.067, 0.88],
    [0.062, 0.073],
    [0.047, 0.072],
    [0.024, 0.069],
    [0.012, 0.066],
    [4e-3, 0.066],
    [1e-3, 0.062],
    [-4e-3, 0.058],
    [-7e-3, 0.056],
    [-7e-3, 0.051]
  ], STEEL, 0.876, 32, 1.34), turn(b2, x, y, z, [[-4e-3, 0.054, 0.38], [-0.01, 0.051], [-0.01, 0.046]], 2630178, 0.0601, 32, 1.35), flute(b2, art.lamp, x, y, z - 7e-3, 0.049, 1.36, 16724511, -0.032, 12, 32), turn(b2, x, y, z, [
    [-9e-3, 0.049, 0.58],
    [-0.013, 0.048],
    [-0.015, 0.046],
    [-0.015, 0.045],
    [-0.013, 0.044, 0.63]
  ], 12131351, 0.268, 32, 1.36);
  for (let sign of [-1, 1]) {
    let a2 = y + sign * 0.078;
    b2.rod([x, a2, z + 8e-3], [x, a2, z - 7e-3], 47e-4, STEEL, 0.71, 7, 41e-4, !0), b2.rod([x - 3e-3, a2 - 4e-4, z - 71e-4], [x + 3e-3, a2 + 4e-4, z - 71e-4], 71e-5, 2366999, 0.035, 4);
  }
}

// coach-curves.js
var slope = (a2, b2) => a2 * b2 <= 0 ? 0 : 2 * a2 * b2 / (a2 + b2);
function temper(points2, samples, wrap3 = !1) {
  let out2 = [], count = points2.length;
  for (let i = 0; i < count; i++) {
    let a2 = points2[!i && wrap3 ? count - 1 : Math.max(0, i - 1)], b2 = points2[i], c = points2[wrap3 ? (i + 1) % count : i + 1], d2 = points2[wrap3 ? (i + 2) % count : Math.min(count - 1, i + 2)];
    if (out2.push(b2), !c) break;
    for (let j = 1; j < samples; j++) {
      let t = j / samples, Q2 = t * t * (3 - 2 * t);
      out2.push(b2.map((v, k) => {
        let h4 = c[k] - v, left = i === 0 && !wrap3 ? h4 : slope(v - a2[k], h4), right = i === count - 2 && !wrap3 ? h4 : slope(h4, d2[k] - c[k]);
        return v + Q2 * h4 + t * (1 - t) * ((1 - t) * left - t * right);
      }));
    }
  }
  return out2;
}
function struck(b2, rows3, c, g, wrap3, coarse2, along = 2, across2 = 2) {
  let m = rows3[0].length, n = rows3.length, span = rows3.map((r2) => temper(r2.map(([x, y, z, l = 1]) => [x, y, z, l]), across2, wrap3)), rails2 = span[0].map((item, i) => temper(span.map((r2) => r2[i]), along)), loft2 = rails2[0].map((item, j) => rails2.map((r2) => r2[j])), low = coarse2.map((path, i) => path.map((j) => j * (i === 0 ? across2 : along))), step = (n2, f) => Array.from({ length: n2 }, (_, i) => i * f);
  return b2.surface(loft2, c, g, wrap3, 3, [...low, step(m, across2), step(n, along)]), loft2;
}
function tubing(points2) {
  return temper(points2, 2);
}

// balloon.js
var steps2 = (n, s) => Array.from({ length: n / s }, (_, i) => s * i), outer = steps2(72, 6), inner = steps2(72, 3);
function spindle(b2, s, y, z) {
  return (profile, tone, f, edge4, mid, n = 72) => {
    let rows3 = profile.map(([d2, r2, dye = 1]) => {
      let a2 = s * (0.798 + d2);
      return Array.from({ length: n }, (_, i) => {
        let phase = Math.PI * 2 * i / n;
        return [a2, y + r2 * Math.cos(phase), z + r2 * Math.sin(phase), dye];
      });
    });
    b2.surface(rows3, tone, f, !0, 3, [n === 72 ? outer : steps2(n, n / 12), edge4, n === 72 ? inner : steps2(n, n / 18), mid]);
  };
}
function tyres(b2, s, y, z, enamel3, ivory, steel2) {
  let turn7 = spindle(b2, s, y, z), grade2 = (y ? 4 : 2) + (ivory ? 1 : 0);
  turn7(
    [
      [-0.073, 0.197, 0.33],
      [-0.092, 0.244, 0.4],
      [-0.094, 0.274, 0.46],
      [-0.086, 0.318, 0.53],
      [-0.069, 0.347, 0.69],
      [-0.052, 0.361, 0.724],
      [-0.031, 0.365, 0.812],
      [0, 0.366, 0.962],
      [0.031, 0.365],
      [0.051, 0.361],
      [0.064, 0.355],
      [0.078, 0.343],
      [0.086, 0.329],
      [0.092, 0.313],
      [0.0965, 0.291],
      [0.097, 0.266],
      [0.096, 0.247],
      [0.093, 0.23, 0.82],
      [0.091, 0.224, 0.61],
      [0.086, 0.219, 0.42],
      [0.078, 0.211, 0.38],
      [0.068, 0.194, 0.23]
    ],
    2499362,
    grade2,
    [0, 3, 6, 8, 12, 15, 21],
    [0, 2, 5, 7, 9, 11, 13, 15, 17, 19, 21]
  ), turn7([
    [0.083, 0.218, 0.46],
    [0.094, 0.219, 0.7],
    [0.101, 0.216],
    [0.102, 0.211],
    [0.098, 0.207],
    [0.097, 0.202],
    [0.094, 0.194, 0.72],
    [0.085, 0.189, 0.45]
  ], steel2, 0.844, [0, 3, 7], [0, 2, 4, 6, 7]), turn7([
    [0.089, 0.199, 0.41],
    [0.093, 0.19, 0.76],
    [0.095, 0.185],
    [0.099, 0.179],
    [0.099, 0.167, 0.78],
    [0.097, 0.151, 0.67],
    [0.099, 0.144, 0.57],
    [0.106, 0.133]
  ], enamel3, 0.246, [0, 3, 7], [0, 2, 4, 6, 7], 36), turn7(
    [
      [0.1, 0.148, 0.63],
      [0.109, 0.149],
      [0.113, 0.147],
      [0.114, 0.143, 0.679],
      [0.12, 0.139],
      [0.128, 0.131],
      [0.138, 0.115],
      [0.147, 0.094],
      [0.152, 0.069],
      [0.155, 0.051],
      [0.156, 0.039],
      [0.157, 1e-3]
    ],
    steel2,
    0.918,
    [0, 2, 5, 8, 11],
    [0, 2, 4, 6, 8, 11]
  );
  let at = (x, r2) => [x * s, y + r2 * 0.836, z + r2 * 0.549];
  b2.rod(at(0.884, 0.185), at(0.912, 0.191), 56e-4, 1513239, 0.012, 7), b2.rod(at(0.91, 0.19), at(0.919, 0.191), 4e-3, 12425299, 0.58, 8), b2.rod(at(0.919, 0.191), at(0.926, 0.191), 5e-3, 3287844, 0.093, 8, 4e-3, !0);
}

// meter.js
import * as T2 from "three";
var { cos, sin, PI } = Math, gold = 11766864, chine = 14930860, gunmetal = 2631202;
function shell(b2, x, y, w2, h4, back4, front4, r2, tint2, polish2) {
  let ring2 = (z, radius, gain) => {
    let path = [];
    for (let j = 0; j < 4; j++) {
      let a2 = w2 * 0.5 - r2, h1 = h4 * 0.5 - r2;
      for (let k = 0; k < 5; k++) {
        let t = PI * (j + k * 0.25) / 2;
        path.push([
          x + (j === 0 || j === 3 ? a2 : -a2) + cos(t) * radius,
          y + (j < 2 ? h1 : -h1) + sin(t) * radius,
          z,
          gain
        ]);
      }
    }
    return path;
  }, rows3 = [
    ring2(back4, r2 * 0.582, 0.422),
    ring2(back4 - r2 * 0.4, r2, 0.64),
    ring2(front4 + r2 * 0.451, r2, 0.88),
    ring2(front4 + 12e-4, r2 * 0.84, 1),
    ring2(front4, r2 * 0.65, 0.85)
  ];
  b2.surface(rows3, tint2, polish2, !0, 0, [[0, 4, 5, 9, 10, 14, 15, 19], [0, 2, 4]]), b2.face(rows3.at(-1), tint2, polish2), b2.face(rows3[0].slice().reverse(), tint2, polish2);
}
function fastener(b2, x, y, z, r2, s = 1) {
  b2.turn("z", x, y, z, [[2e-3, r2], [0, r2], [-1e-3, r2 * 0.76]], chine, 0.69, 11), b2.rod([x - r2 * 0.51, y - r2 * 0.3 * s, z - 1e-3], [x + r2 * 0.51, y + r2 * 0.3 * s, z - 1e-3], r2 * 0.11, gunmetal, 0.08, 4);
}
function receiver(b2) {
  shell(b2, 0, 1.099, 0.317, 0.063, 0.584, 0.469, 9e-3, 5190690, 0.132), b2.box(0, 1.099, 0.462, 0.223, 0.045, 5e-3, gold, 0.74), b2.box(0, 1.062, 0.454, 0.188, 0.022, 0.021, 2630433, 0.196);
  for (let i = -2; i <= 2; i++) {
    let z = 0.437 + (i === -1 ? 6e-3 : 0);
    shell(b2, i * 0.035, 1.065, 0.031, 0.013, 0.464, z, 24e-4, 14205850, 0.368), b2.box(i * 0.035, 1.066, z - 41e-5, 0.019, 78e-5, 46e-5, 6964001, 0.36);
  }
  for (let x of [-0.132, 0.132]) {
    b2.turn("z", x, 1.099, 0.453, [[0.018, 0.019], [0.012, 0.02], [0.01, 0.018]], gold, 0.721, 18), b2.turn("z", x, 1.099, 0.453, [
      [0.011, 0.012],
      [8e-3, 0.017],
      [5e-3, 0.018],
      [-6e-3, 0.018],
      [-9e-3, 0.016],
      [-0.01, 0.013],
      [-0.011, 1e-4]
    ], 14205850, 0.426, 18);
    for (let j = 0; j < 22; j++) {
      let a2 = 2 * PI * j / 22, u = x + 0.0179 * cos(a2), y = 1.099 + 0.0179 * sin(a2);
      b2.rod([u, y, 0.446], [u, y, 0.457], 63e-5, 12429176, 0.21, 4);
    }
    fastener(b2, x, 1.099, 0.441, 31e-4);
  }
}
function farebox(b2) {
  b2.box(-0.104, 1.154, 0.541, 0.112, 0.092, 0.044, 5063217), shell(b2, -0.108, 1.205, 0.239, 0.081, 0.566, 0.455, 0.013, 1515806, 0.178), shell(b2, -0.108, 1.204, 0.243, 0.081, 0.548, 0.539, 0.011, 4276787, 0.543), shell(b2, -0.108, 1.206, 0.228, 0.064, 0.461, 0.451, 6e-3, gold, 0.76), shell(b2, -0.108, 1.206, 0.214, 0.051, 0.453, 0.4487, 28e-4, 3615776, 0.353);
  for (let s of [-1, 1]) {
    let x = -0.108 + s * 0.1061;
    for (let d2 of [-1, 1]) fastener(b2, x, 1.206 + d2 * 0.024, 0.4498, 261e-5, s * d2);
    b2.box(-0.108, 1.206 + s * 0.024, 0.4473, 0.205, 165e-5, 28e-4, 13212762, 0.735);
  }
  for (let x of [-0.081, -0.116, -0.152, -0.187])
    b2.rod([x, 1.186, 0.4467], [x, 1.227, 0.4467], 112e-5, gold, 0.581);
  b2.box(-0.11, 1.169, 0.486, 0.207, 6e-3, 0.084, 7692366, 0.791), b2.turn("x", -0.228, 1.205, 0.494, [
    [7e-3, 0.02],
    [1e-3, 0.02],
    [-2e-3, 0.021],
    [-3e-3, 0.017],
    [-0.012, 0.014],
    [-0.016, 0.015]
  ], gold, 0.612, 20), b2.turn("x", -0.242, 1.205, 0.494, [
    [1e-3, 0.014],
    [-0.011, 0.016],
    [-0.017, 0.014],
    [-0.018, 1e-3]
  ], 3553331, 0.676, 18);
  let scarlet = 9246738;
  b2.rod([-0.246, 1.207, 0.494], [-0.246, 1.129, 0.484], 0.012, scarlet, 0.233, 13, 8e-3, !0);
  for (let u of [-0.246, -0.28])
    b2.turn(
      "x",
      u,
      1.129,
      0.484,
      [[6e-3, 6e-3], [4e-3, 0.011], [-6e-3, 0.01], [-7e-3, 1e-4]],
      gold,
      0.527,
      16
    );
  b2.turn("x", -0.249, 1.129, 0.484, [
    [0, 9e-3],
    [-9e-3, 0.012],
    [-0.016, 0.011],
    [-0.024, 0.012],
    [-0.029, 9e-3]
  ], scarlet, 0.294, 16);
  for (let i = -4; i <= 4; i++) b2.box(-0.108 + 0.021 * i, 1.206, 0.567, 0.01, 0.044, 4e-3, 2763047, 0.14);
}
function instruments() {
  return label("car", 896, 448, (g) => {
    g.textAlign = "center", g.fillStyle = "#181713", g.fillRect(0, 0, 896, 448);
    let fill = (ink7, txt, x, y, w2, size, bold = !0) => {
      g.fillStyle = ink7, g.font = (bold ? "bold " : "") + size + "px Georgia, serif", g.fillText(txt, x, y, w2);
    }, shade2 = (x, y, w2, h4, stops2) => {
      let stripe2 = g.createLinearGradient(0, y, 0, y + h4);
      for (let [stop2, c] of stops2) stripe2.addColorStop(stop2, c);
      g.fillStyle = stripe2, g.fillRect(x, y, w2, h4);
    };
    shade2(8, 10, 298, 165, [[0, "#55180c"], [0.68, "#97391e"], [1, "#752514"]]), g.strokeStyle = "#b87b41", g.lineWidth = 4, g.strokeRect(16, 18, 282, 149), fill("#ffe9b6", "FARE", 157, 116, 216, 74);
    for (let [j, n] of [..."025"].entries()) {
      let x = 321 + 157 * j;
      shade2(x, 9, 147, 167, [[0, "#110f0c"], [0.333, "#292524"], [0.683, "#342b28"], [1, "#160f0a"]]), fill("#ffedce", n, x + 73, 137, 117, 141, !1), shade2(x, 9, 147, 167, [[0, "#0c0403da"], [0.27, "#0c040300"], [0.68, "#ffe1ad12"], [1, "#000105c1"]]);
    }
    fill("#edd09c", "¢", 840, 122, 88, 92, !1), fill("#d1ab76", "CITY CAB     •     METER   205", 448, 212, 587, 27), shade2(3, 236, 890, 204, [[0, "#614529"], [0.05, "#987044"], [0.25, "#d9b574"], [0.71, "#ffdf9c"], [1, "#bc9252"]]), g.strokeStyle = "#704f2e", g.lineWidth = 5, g.strokeRect(17, 249, 862, 174);
    for (let j = 0; j <= 35; j++)
      j % 5 === 0 && fill("#372313", ["55", "60", "70", "80", "100", "120", "140", "160"][j / 5], 72 + j * 21.4, 322, 98, 48), g.fillStyle = "#49301f", g.fillRect(71 + 21.4 * j, 338, j % 5 === 0 ? 6 : 4, j % 5 === 0 ? 34 : 17);
    fill("#704827", "B R O A D C A S T     •     K C    ×    1 0", 448, 405, 635, 23), g.fillStyle = "#a70e07", g.fillRect(362, 246, 7, 184);
    let r2 = random(244);
    for (let i = 0; i < 38610; i++)
      g.fillStyle = i % 2 ? "#ffedd824" : "#623c221f", g.fillRect(r2() * 896, r2() * 448, 0.285 + r2() * 2, 0.71 + r2());
  });
}
function luminous(b2, fade) {
  let mat3 = fade(basic(instruments()));
  b2.plane(-0.108, 1.206, 0.44745, 0.204, 0.043, 1182986, null, [0, PI, 0]);
  let range = (x, y, w2, h4) => [x / 896, 1 - (y + h4) / 448, w2 / 896, h4 / 448], plate2 = (a2, w2, region) => b2.plane(a2, 1.206, 0.4466, w2, 0.041, 15589318, mat3, [0, PI, 0], region);
  plate2(-0.046, 0.066, range(7, 8, 302, 170)), plate2(-0.197, 0.018, range(794, 8, 96, 170));
  for (let i = 0; i < 3; i++) {
    let roll2 = new T2.PlaneGeometry(0.034, 0.041, 1, 12), p2 = roll2.attributes.position;
    for (let j = 0; j < p2.count; j++) {
      let h4 = p2.getY(j);
      p2.setZ(j, 32e-4 * (1 - (h4 / 0.0205) ** 2));
    }
    b2.add(roll2, -0.0988 - 0.0353 * i, 1.206, 0.447, 1, 1, 1, 16773078, mat3, [0, PI, 0], range(321 + 157 * i, 8, 147, 169));
  }
  let face2 = (x, y, z, w2, h4, t) => b2.plane(x, y, z, w2, h4, 16179391, mat3, [0, PI, 0], t);
  face2(-0.108, 1.178, 0.4493, 0.132, 8e-3, range(118, 182, 660, 39)), face2(0, 1.099, 0.4584, 0.208, 0.038, range(2, 236, 892, 207));
}

// traffic-autos.js
var tire = 0.366, wheelbase = 1.447, rubber = 2104859, lacquer = 0.155, mirror = (points2, s) => points2.map(([x, y, z, a2]) => [s * x, y, z, a2]), around = (half5) => [...half5, ...mirror(half5.slice(1, -1).reverse(), -1)];
function buildCar(shop2, type, paint4, roof3, plate2, moving) {
  let van = type === "van", coupe = type === "coupe", taxi = type === "cab", trim3 = taxi ? 2105891 : paint4, car = shop2.start(type + " • " + plate2, 2.02, 5.04, moving, tire);
  Object.assign(car, { van, coupe, taxi, paint: paint4, roof: roof3, plate: plate2, trim: trim3, moving }), chassis(car);
  for (let s of SIDES) {
    for (let end of SIDES) fender(car, s, end);
    runningBoard(car, s);
    let z = s * wheelbase, pair = moving ? new Batch2() : car.body;
    for (let side3 of SIDES)
      wheel(pair, side3, moving ? 0 : tire, moving ? 0 : z, trim3, !van && !taxi, car.art.crest), car.shadows.push([side3 * 0.79, z, 0.44, 0.73, 0.87]);
    moving && car.axle(pair, z);
  }
  greenhouse(car), furniture(car), front(car), stern(car);
  for (let s of SIDES) bumper(car, s);
  return type === "sedan" && !moving && touringKit(car), car.shadows.push([0, 0, 2.46, 5.63, 0.53], [0, 0, 1.88, 4.87, 0.58]), car.finish();
}
function touringKit({ body: b2, paint: paint4, at, art }) {
  b2.rod([-0.681, 0.933, 0.832], [-0.697, 1.019, 0.81], 0.021, STEEL, 0.8, 8, 0.013, !0), b2.rod([-0.697, 1.015, 0.81], [-0.736, 1.861, 0.561], 5e-3, STEEL, 0.78, 5, 28e-4), b2.egg(-0.736, 1.861, 0.561, 8e-3, 0.011, 8e-3, 2893083, 0.157, 7, 4);
  for (let s of SIDES) {
    let rail = [-1.23, -0.91, -0.53, 0.22, 0.528, 0.744, 0.925, 1.135, 1.486];
    if (b2.line(rail.map((z) => {
      let [, w2, h4] = at(z);
      return [w2 * 0.981 * s, h4 - 0.094, z];
    }), 35e-4, 13937011, 0.315, 4), paint4 === 3292233 || paint4 === 1646115 && s < 0) continue;
    let x = s * 0.576;
    b2.rod([x, 0.374, 2.437], [x, 0.501, 2.437], 0.014, STEEL, 0.69, 6), yellow(b2, art, x);
  }
}
function chassis(car) {
  let { body: b2, paint: paint4, van, coupe } = car;
  b2.box(0, 0.278, 0, 1.23, 0.19, 4.34, 2170394);
  let back4 = van ? 1.04 : coupe ? 0.966 : 1.018, plans = [
    [van ? -2.22 : -2.34, 0.38, van ? 0.929 : 0.672, 0.397],
    [van ? -2.196 : -2.284, 0.566, van ? 1.01 : 0.783, 0.307],
    [-2.138, 0.646, van ? 1.045 : 0.89, 0.27],
    [-1.93, 0.692, van ? 1.048 : 0.964, 0.263],
    [-1.67, 0.725, back4, 0.251],
    [-1.42, 0.733, van ? 1.047 : back4 + 0.02, 0.243],
    [-1.23, 0.75, 1.048, 0.241],
    [-0.91, 0.78, 1.049, 0.24],
    [-0.53, 0.792, 1.05, 0.24],
    [0.22, 0.794, 1.054, 0.24],
    [0.528, 0.782, 1.053, 0.24],
    [0.744, 0.738, 1.048, 0.24],
    [0.925, 0.648, 1.04, 0.252],
    [1.135, 0.588, 1.021, 0.27],
    [1.486, 0.52, 0.992, 0.279],
    [1.816, 0.46, 0.962, 0.294],
    [2.014, 0.42, 0.925, 0.318],
    [2.194, 0.354, 0.893, 0.342],
    [2.265, 0.285, 0.823, 0.367],
    [2.301, 0.22, 0.751, 0.405]
  ], rows3 = plans.map(([z, w2, h4, l]) => around([
    [0, l, z, 0.38],
    [w2 * 0.772, l, z, 0.37],
    [w2 * 0.918, l + 0.038, z, 0.53],
    [w2 * 0.976, Math.min(0.505, h4 - 0.188), z, 0.77],
    [w2, Math.min(0.735, h4 - 0.143), z, 0.94],
    [w2 * 0.992, h4 - 0.118, z],
    [w2 * 0.949, h4 - 0.046, z],
    [w2 * 0.816, h4 - 0.012, z],
    [w2 * 0.58, h4, z],
    [0, h4 + 0.012, z]
  ]));
  for (let [j, [z, w2]] of plans.entries())
    z < (van ? -1.93 : coupe ? -0.91 : -1.42) || z > 0.528 || (rows3[j][8] = [0.806 * w2, 0.493, z, 0.29], rows3[j][9] = [0, 0.487, z, 0.21], rows3[j][10] = [-0.806 * w2, 0.493, z, 0.29]);
  b2.surface(rows3, paint4, lacquer, !0, 0, [
    [0, 2, 4, 6, 8, 9, 10, 12, 14, 16],
    [0, 1, 2, 4, 5, 6, 8, 10, 11, 13, 16, 18, 19]
  ]), b2.face(rows3[0], paint4, lacquer), b2.face(rows3.at(-1), paint4, lacquer), car.at = (z) => {
    let hi = plans.findIndex((p3) => p3[0] >= z);
    if (hi < 1) return plans[hi === 0 ? 0 : plans.length - 1];
    let p2 = plans[hi - 1], q2 = plans[hi], f = (z - p2[0]) / (q2[0] - p2[0]);
    return p2.map((v, i) => v + (q2[i] - v) * f);
  };
}
function fender({ body: b2, trim: trim3, coupe }, s, end) {
  let front4 = end === 1, center2 = end * wheelbase, stations3 = front4 ? [
    [-1.17, 0.284, 0.352, 0.842],
    [-0.948, 0.272, 0.51, 0.891],
    [-0.658, 0.261, 0.714, 0.934],
    [-0.488, 0.262, 0.814, 0.956]
  ] : [
    [-1.01, 0.296, 0.35, 0.823],
    [-0.82, 0.263, 0.536, 0.904],
    [-0.63, 0.247, 0.683, 0.943],
    [-0.48, 0.247, 0.793, 0.962]
  ], arch2 = [];
  for (let i = 0; i <= 14; i++) {
    let t = i * Math.PI / 14, d2 = -0.412 * Math.cos(t), bottom = tire + 0.411 * Math.sin(t), width = 0.985 - 0.018 * (d2 / 0.412) ** 2;
    stations3.push([d2, bottom, front4 ? 0.951 - 0.44 * d2 * d2 + 0.052 * d2 : 0.891 - 0.41 * d2 * d2 - 0.018 * d2, width]), arch2.push([s * (width - 0.031), bottom + 0.012, center2 + d2 * end]);
  }
  front4 ? stations3.push(
    [0.48, 0.264, 0.848, 0.957],
    [0.648, 0.292, 0.82, 0.914],
    [0.765, 0.322, 0.746, 0.838],
    [0.846, 0.361, 0.596, 0.704],
    [0.875, 0.402, 0.493, 0.56]
  ) : stations3.push(
    [0.479, 0.259, 0.768, 0.951],
    [0.66, 0.27, 0.69, 0.899],
    [0.791, 0.295, 0.591, 0.807],
    [0.862, 0.349, 0.498, 0.734],
    [0.892, 0.39, 0.457, 0.607]
  );
  let rows3 = stations3.map(([d2, l, h4, w2]) => {
    let z = center2 + d2 * end, x = Math.max(0.223, w2 - 0.5);
    return [
      [0, 0.76, 0.63],
      [0.28, 0.935, 0.93],
      [0.53, 1, 1],
      [0.706, 0.974, 1],
      [0.853, 0.895, 1],
      [0.952, 0.733, 1],
      [1, 0.45, 0.98],
      [0.983, 0.19, 0.86],
      [0.937, 0.012, 0.62],
      [0.768, 0, 0.35],
      [0, 0, 0.25]
    ].map(([a2, b3, v]) => [s * (x + (w2 - x) * a2), l + (h4 - l) * b3, z, v]);
  }), lift = struck(b2, rows3, trim3, lacquer, !0, [
    [0, 2, 4, 6, 8, 9, 10],
    [0, 1, 2, 3, 4, 6, 8, 10, 12, 14, 16, 18, 19, 20, 21, 23]
  ]);
  if (b2.face(lift[0], trim3, lacquer), b2.face(lift.at(-1), trim3, lacquer), b2.line(tubing(arch2), 82e-4, STEEL, 0.774, 6), coupe && !front4) {
    let skirt2 = arch2.map(([x, y, z], i) => {
      let crown2 = Math.sin(i * Math.PI / 14), wide = s * (0.938 + 0.047 * crown2);
      return [
        [x, y, z, 0.72],
        [x + 0.012 * s, y - 0.025 * crown2, z, 0.94],
        [wide, 0.376 + 0.076 * crown2, z],
        [wide - 9e-3 * s, 0.368, z, 0.83],
        [wide - 0.019 * s, 0.355, z, 0.56]
      ];
    });
    struck(b2, skirt2, trim3, lacquer, !1, [[0, 1, 2, 4], [0, 2, 4, 6, 8, 10, 12, 14]]), b2.line(tubing(skirt2.map((row2) => row2[3])), 9e-3, STEEL, 0.81, 6), b2.line(skirt2.slice(3, -3).map((row2) => row2[2]), 6e-3, STEEL, 0.8, 4);
  }
}
function runningBoard(car, s) {
  let { body: b2, paint: paint4, trim: trim3, at, art } = car;
  b2.box(0.81 * s, 0.256, 0, 0.282, 0.075, 2.24, trim3, lacquer), b2.box(0.82 * s, 0.3, 0, 0.252, 0.024, 2.003, rubber);
  for (let x of [0.857, 0.891, 0.919, 0.945]) b2.box(x * s, 0.313, 0, 8e-3, 8e-3, 1.74, 5525320, 0.32);
  b2.box(0.953 * s, 0.257, 0, 9e-3, 0.028, 2.153, STEEL, 0.83);
  let post = car.coupe ? -0.74 : car.van ? -0.483 : -0.394;
  car.post = post;
  let twoDoor = car.coupe || car.van;
  for (let z of twoDoor ? [post, 0.527] : [-1.245, post, 0.527]) {
    let [, w2, h4] = at(z);
    b2.line([
      [s * w2 * 0.936, 0.355, z],
      [s * w2 * 0.981, 0.507, z],
      [s * (w2 + 3e-3), 0.734, z],
      [s * w2 * 0.994, h4 - 0.116, z],
      [s * w2 * 0.951, h4 - 0.046, z]
    ], 5e-3, 2367259, 0, 4);
  }
  for (let z of twoDoor ? [post + 0.15] : [post + 0.145, post - 0.131]) {
    let x = at(z)[1];
    b2.rod([s * (x - 0.012), 0.881, z], [s * (x + 0.042), 0.881, z], 0.021, STEEL, 0.78, 8);
    let d2 = z > post ? -1 : 1;
    b2.line([
      [s * (x + 0.042), 0.881, z],
      [s * (x + 0.047), 0.885, z + d2 * 0.028],
      [s * (x + 0.032), 0.885, z + d2 * 0.125]
    ], 0.012, STEEL, 0.82, 6), b2.rod([x * s, 0.815, z], [s * (x + 0.013), 0.815, z], 0.012, IRON, 0.38, 6, 0.012, !0);
  }
  let belt = [-1.64, -1.42, -1.23, -0.91, -0.53, 0.22, 0.528, 0.744, 0.925, 1.135, 1.486, 1.816, 2.014];
  b2.line(belt.map((z) => {
    let [, w2, h4] = at(z);
    return [s * 0.992 * w2, h4 - 0.114, z];
  }), 0.013, STEEL, 0.76, 5), car.taxi && (b2.print(art.checks, s * 0.795, 0.787, 0.037, 0, 0.084, -s * 0.85), b2.print(art.cab, s * 0.799, 0.584, 0.049, 0, 0.258, -s * 0.566));
}
function wheel(b2, s, y, z, paint4, whitewall, crest2) {
  tyres(b2, s, y, z, paint4, whitewall, STEEL);
  for (let i = 0; i < 6; i++) {
    let a2 = Math.cos(i * Math.PI / 3), d2 = Math.sin(i * Math.PI / 3);
    b2.rod([0.889 * s, y + 0.17 * a2, z + 0.17 * d2], [0.903 * s, y + 0.17 * a2, z + 0.17 * d2], 0.012, IRON, 0.15, 5, 0.011, !0);
  }
  b2.turn("x", 0.95 * s, y, z, [
    [-2e-3 * s, 0.047],
    [7e-3 * s, 0.048],
    [0.012 * s, 0.044],
    [0.014 * s, 0.039],
    [0.015 * s, 0.034]
  ], BRASS, 0.71, 32), b2.turn("x", 0.95 * s, y, z, [[0.012 * s, 0.038], [0.016 * s, 0.034], [0.016 * s, 1e-4]], 1189434, 0.195, 32), b2.print(crest2, 0.9667 * s, y, z, 0, 0.027, -0.0545 * s, 0.177);
  for (let d2 of SIDES) for (let j = -1; j <= 1; j++) {
    let u = y + 0.011 * j, end = j ? 0.077 : 0.112, wing = [];
    for (let n = 0; n <= 4; n++) {
      let a2 = 0.038 + (end - 0.038) * n * 0.25;
      wing.push([s * (0.9603 - 0.0216 * (a2 / 0.112) ** 2), u, z + d2 * a2]);
    }
    b2.line(wing, j ? 217e-5 : 394e-5, j ? STEEL : BRASS, 0.72, 5);
  }
}
function panes([y, w2, r2, f], van = !1) {
  let k = Math.min(1, (f - r2) * 0.458);
  return [
    [0, y, f],
    [0.66 * w2, y, f - 0.062 * k],
    [0.898 * w2, y, f - 0.117 * k],
    [0.965 * w2, y, f - 0.194 * k],
    [w2, y, f - 0.317 * k],
    [w2, y, (r2 + f) / 2],
    [w2, y, r2 + (van ? 0.214 : 0.38) * k],
    [0.978 * w2, y, r2 + (van ? 0.115 : 0.237) * k],
    [0.907 * w2, y, r2 + 0.105 * k],
    [0.712 * w2, y, r2 + 0.054 * k],
    [0.404 * w2, y, r2 + 0.015 * k],
    [0, y, r2]
  ];
}
function greenhouse(car) {
  let { body: b2, glass: glass2, paint: paint4, roof: roof3, van, coupe, post, art } = car, rear = van ? -2.219 : coupe ? -1.281 : -1.642, front4 = 0.858, base2 = [1.011, 0.726, rear, front4], top4 = [van ? 1.764 : coupe ? 1.444 : 1.514, van ? 0.69 : 0.628, van ? -2.177 : coupe ? -0.871 : -1.173, van ? 0.419 : 0.45], sill2 = panes(base2, van), eave = panes(top4, van), edge4 = panes([0.922, 0.75, rear - (van ? 0.018 : 0.092), front4 + 0.104], van);
  b2.surface([around(edge4), around(sill2)], paint4, lacquer), glass2.surface([around(sill2), around(eave)], 3892337, 0.43), b2.line(around(sill2), 0.022, IRON, 0.08, 5, !0), b2.line(around(sill2).map(([x, y2, z]) => [x * 1.017, y2 - 0.012, z * 1.009]), 0.013, STEEL, 0.79, 5, !0), b2.line(around(eave), 0.022, rubber, 0.03, 5, !0), b2.line(around(eave).map(([x, y2, z]) => [x * 1.033, y2 + 6e-3, z * 1.011]), 0.014, STEEL, 0.76, 5, !0);
  let [y, w2, r2, f] = top4, caps = [
    top4,
    [y + 0.026, w2 + 0.011, r2 - 0.025, f + 0.017],
    [y + 0.073, w2 - 7e-3, r2 + 0.01, f - 0.025],
    [y + 0.118, w2 - 0.083, r2 + 0.082, f - 0.106],
    [y + 0.141, w2 - 0.192, r2 + 0.182, f - 0.189],
    [y + 0.154, w2 - 0.312, r2 + 0.258, f - 0.254]
  ].map((q2) => around(panes(q2, van))), crown2 = struck(b2, caps, roof3, lacquer, !0, [
    [0, 2, 3, 4, 6, 8, 9, 11, 13, 14, 16, 18, 19, 20],
    [0, 1, 2, 3, 5]
  ]);
  b2.face(crown2.at(-1), roof3, lacquer), b2.rod(sill2[0], eave[0], 0.021, STEEL, 0.72), b2.rod(sill2[11], eave[11], 0.016, paint4, lacquer);
  for (let s of SIDES) {
    let lower = mirror(sill2, s), upper = mirror(eave, s);
    for (let [i, j] of [[2, 4], [6, 9]]) {
      let bevel = (row2) => row2.slice(i, j + 1).map(([x, y2, z]) => [x * 1.009, y2, z * 1.004]);
      b2.surface([bevel(lower), bevel(upper)], paint4, lacquer, !1);
      for (let k of [i, j]) b2.rod(lower[k], upper[k], 0.024, STEEL, 0.68, 7);
    }
    if (!coupe) {
      let a2 = [s * base2[1], base2[0], post], q2 = [s * w2, y, post - 0.017];
      b2.rod(a2, q2, 0.044, paint4, lacquer, 8), b2.rod([a2[0] + 0.041 * s, a2[1], a2[2]], [q2[0] + 0.041 * s, y, q2[2]], 8e-3, STEEL, 0.78, 5);
    }
    b2.rod([s * base2[1], base2[0], 0.242], [s * w2, y, -0.039], 0.012, STEEL, 0.8, 6), b2.rod([s * (base2[1] - 0.011), 1.085, 0.244], [s * (base2[1] - 0.011), 1.085, 0.171], 9e-3, STEEL, 0.82);
    let onScreen = (x, h4) => {
      let t = (h4 - base2[0]) / (top4[0] - base2[0]), ridge = front4 + (f - front4) * t, facet = sill2[1][2] + (eave[1][2] - sill2[1][2]) * t, edge5 = sill2[1][0] + (eave[1][0] - sill2[1][0]) * t;
      return [s * x, h4, ridge + (facet - ridge) * x / edge5 + 0.014];
    };
    b2.rod(onScreen(0.362, 1.032), onScreen(0.252, 1.109), 7e-3, STEEL, 0.8, 5), b2.rod(onScreen(0.073, 1.104), onScreen(0.46, 1.111), 9e-3, rubber, 0, 5), van && panel2(car, s, lower, upper);
  }
  if (b2.rod([0, y + 9e-3, f - 0.118], [0, y - 0.081, f - 0.157], 9e-3, STEEL, 0.69), b2.box(0, y - 0.082, f - 0.158, 0.186, 0.058, 0.025, 3024932), b2.box(0, y - 0.082, f - 0.172, 0.172, 0.047, 4e-3, STEEL, 0.884), b2.box(-0.31, y - 0.012, f - 0.224, 0.345, 0.025, 0.131, 11573617, 0.067), b2.rod([0.744, 1.022, 0.46], [0.905, 1.176, 0.343], 0.013, STEEL, 0.81), b2.egg(0.906, 1.184, 0.341, 0.074, 0.054, 0.026, STEEL, 0.95, 12, 5), b2.turn("z", 0.906, 1.184, 0.341, [[-0.025, 0.064], [-0.026, 1e-3]], 11391701, 0.92, 12, 0.713), car.taxi) {
    b2.box(0, y + 0.17, -0.278, 0.405, 0.044, 0.201, IRON), b2.box(0, y + 0.255, -0.278, 0.367, 0.154, 0.153, 15977612, -0.24);
    for (let s of SIDES) b2.print(art.taxi, 0, y + 0.255, -0.278 + s * 0.078, s * 0.346, 0.145, 0, -0.45);
  }
}
function panel2({ body: b2, paint: paint4, art, post }, s, lower, upper) {
  let outside = (row2) => row2.slice(6).map(([x, y, z]) => [x * 1.012, y, z * 1.008]);
  b2.surface([outside(lower), outside(upper)], paint4, lacquer, !1);
  let back4 = -1.973, mid = (back4 + post) / 2;
  b2.box(s * 0.702, 1.379, mid, 0.097, 0.77, post - back4, paint4, lacquer), b2.print(art.delivery, s * 0.754, 1.383, mid, 0, 0.502, -s * 1.39);
  for (let y of [1.043, 1.704]) b2.box(s * 0.753, y, mid, 0.011, 0.013, post - back4, BRASS, 0.64);
  b2.box(s * 0.337, 1.095, -2.24, 0.647, 1.352, 0.048, paint4, lacquer), b2.box(s * 0.337, 1.431, -2.267, 0.446, 0.289, 0.011, IRON, 0.12), b2.box(s * 0.337, 1.431, -2.275, 0.404, 0.244, 0.01, 3425346, 0.43), b2.box(s * 0.016, 1.083, -2.266, 0.011, 1.317, 8e-3, 1384731, 0.061);
  for (let y of [0.639, 1.611]) {
    b2.box(s * 0.588, y, -2.275, 0.189, 0.037, 0.023, STEEL, 0.641), b2.rod([s * 0.669, y - 0.037, -2.286], [s * 0.669, y + 0.037, -2.286], 0.016, STEEL, 0.72, 8, 0.016, !0);
    for (let x of [0.514, 0.607]) b2.egg(s * x, y, -2.287, 6e-3, 6e-3, 3e-3, 12094276, 0.57, 6, 3);
  }
  b2.box(s * 0.077, 0.988, -2.278, 0.101, 0.023, 0.026, STEEL, 0.71), s > 0 ? (b2.print(art.delivery, s * 0.335, 0.88, -2.269, -0.513, 0.172, 0, 0.116), b2.line([
    [0.087, 0.989, -2.289],
    [0.063, 0.989, -2.318],
    [-0.063, 0.989, -2.318],
    [-0.084, 0.989, -2.287]
  ], 9e-3, STEEL, 0.72, 8)) : (b2.box(-0.334, 0.873, -2.274, 0.481, 0.088, 0.016, 3156260, 0.48), b2.print(art.stops, -0.334, 0.873, -2.283, -0.472, 0.079, 0, 0.096), b2.turn("z", -0.075, 0.96, -2.287, [[0.023, 0.022], [-4e-3, 0.021], [-9e-3, 0.016], [-0.01, 1e-3]], BRASS, 0.66), b2.box(-0.075, 0.959, -2.297, 3e-3, 0.014, 2e-3, 3155745)), b2.box(s * 0.632, 1.376, -2.139, 0.076, 0.768, 0.199, paint4, lacquer);
}
function furniture({ body: b2, taxi, van, coupe, art, moving }) {
  let leather2 = taxi ? 5189666 : van ? 4214853 : 6702647;
  for (let z of van || coupe ? [-0.292] : [-0.292, -1.023]) {
    b2.box(0, 0.939, z, 1.203, 0.447, 0.136, leather2, 0.039), b2.box(0, 0.647, z + 0.163, 1.188, 0.152, 0.474, leather2, 0.036), b2.rod([-0.551, 0.693, z + 0.389], [0.551, 0.693, z + 0.389], 0.045, leather2, 0.038, 9, 0.045, !0), b2.rod([-0.564, 0.716, z + 0.418], [0.564, 0.716, z + 0.418], 48e-4, 10842700, 0.064, 5);
    for (let i = -6; i <= 6; i++) b2.box(i * 0.087, 0.723, z + 0.218, 39e-4, 33e-4, 0.328, 2497561);
    b2.rod([-0.61, 1.152, z], [0.61, 1.152, z], 0.059, leather2, 0.04, 8, 0.059, !0), b2.rod([-0.592, 1.177, z + 0.052], [0.592, 1.177, z + 0.052], 5e-3, 11306072, 0.12, 4);
    for (let i = -6; i <= 6; i++) b2.box(i * 0.088, 0.932, z + 0.068, 4e-3, 0.395, 9e-3, 3548703);
  }
  if (b2.box(0, 1.026, 0.574, 1.244, 0.124, 0.219, 3812129, 0.08), b2.box(0, 1.096, 0.535, 0.307, 0.062, 0.123, 6766889, 0.153), b2.box(0, 1.099, 0.469, 0.216, 0.043, 0.018, BRASS, 0.57), b2.print(art.tuning, 0, 1.099, 0.459, -0.208, 0.038, 0, -0.127), !moving) for (let i = -2; i <= 2; i++) b2.box(i * 0.035, 1.064, 0.45, 0.027, 0.012, 0.028, 11573361, 0.134);
  if (b2.box(0.32, 1.089, 0.517, 0.337, 0.077, 0.115, 6111276, 0.143), b2.box(0.32, 1.09, 0.458, 0.314, 0.065, 0.011, STEEL, 0.813), b2.print(art.dash, 0.32, 1.09, 0.451, -0.302, 0.055, 0, -0.09), moving || b2.box(0.458, 1.106, 0.449, 33e-4, 0.032, 3e-3, 11083026), b2.box(-0.303, 1.015, 0.461, 0.359, 0.108, 0.014, 7030576, 0.152), b2.box(-0.302, 1.052, 0.448, 0.357, 7e-3, 0.018, STEEL, 0.721), b2.rod([-0.302, 1.015, 0.461], [-0.302, 1.015, 0.438], 0.014, STEEL, 0.72, 9, 0.017, !0), taxi && (farebox(b2), b2.print(art.meter, -0.108, 1.206, 0.448, -0.201, 0.041, 0, -0.237)), moving) receiver(b2);
  else for (let x of [-0.132, 0.132]) b2.rod([x, 1.098, 0.477], [x, 1.098, 0.451], 0.018, 14994847, 0.148, 7, 0.016, !0);
  b2.rod([0.32, 0.964, 0.48], [0.32, 1.115, 0.262], 0.018, IRON);
  let ring2 = (t, k = 1, lift = 0) => [0.32 + 0.149 * k * Math.cos(t), 1.115 + 0.11 * k * Math.sin(t) + 0.63 * lift, 0.262 + 0.089 * k * Math.sin(t) - 0.776 * lift], hoop = (k, z, n) => Array.from({ length: n }, (_, i) => ring2(i * 2 * Math.PI / n, k, z)), button = (lift) => ring2(0, 0, lift);
  b2.line(hoop(1, 0, 40), 0.0121, taxi ? 11701083 : 11106117, 0.202, 8, !0), b2.line(hoop(0.921, 0, 36), 22e-4, BRASS, 0.61, 6, !0), b2.line(hoop(0.662, 6e-3, 27), 36e-4, STEEL, 0.756, 7, !0);
  for (let t of [0.033, Math.PI - 0.033, Math.PI * 1.5]) {
    for (let s of SIDES) b2.rod(ring2(t + s * 0.034), button(1e-3), 39e-4, STEEL, 0.821, 6);
    b2.rod(ring2(t, 0.712), button(2e-3), 76e-4, 3547925, 0.36, 7);
    let p2 = ring2(t, 0.941);
    b2.rod(p2, ring2(t, 0.892), 0.0117, BRASS, 0.62, 7);
  }
  for (let [d2, h4, r2, c] of [[-0.034, 0.013, 0.035, 3814189], [0.013, 0.017, 0.033, STEEL], [0.017, 0.022, 0.028, 6308400], [0.022, 0.023, 0.015, BRASS]])
    b2.rod(button(d2), button(h4), r2, c, 0.51, 16, r2, !0);
  let floor2 = van ? -1.938 : coupe ? -0.956 : -1.485;
  b2.box(0, 0.527, (floor2 + 0.528) * 0.5, 1.283, 0.046, 0.528 - floor2, 2629658), b2.box(0, 0.805, 0.514, 1.274, 0.528, 0.082, 3746851), b2.box(0, 0.8, floor2 + 0.053, 1.13, 0.472, 0.136, 3548447);
  for (let s of SIDES) {
    let span = 0.528 - floor2, cz = (floor2 + 0.528) * 0.5;
    b2.box(0.637 * s, 0.779, cz, 0.061, 0.47, span, leather2), b2.box(0.615 * s, 0.978, cz, 0.024, 0.066, span, 3876896), b2.box(0.614 * s, 0.999, cz, 0.028, 0.011, span, 10253129, 0.21);
    let doors = coupe || van ? [0.031] : [0.068, -0.708];
    for (let q2 of doors)
      b2.box(0.609 * s, 0.814, q2, 0.02, 0.228, 0.738, 4337188), b2.box(0.592 * s, 0.865, q2 - 0.073, 0.043, 0.036, 0.364, leather2), b2.rod([s * 0.598, 0.935, q2 + 0.148], [s * 0.574, 0.935, q2 + 0.148], 0.017, BRASS, 0.592, 8, 0.017, !0), b2.rod([s * 0.577, 0.935, q2 + 0.148], [s * 0.577, 0.892, q2 + 0.202], 7e-3, STEEL, 0.627, 6), b2.rod([s * 0.578, 0.892, q2 + 0.202], [s * 0.548, 0.892, q2 + 0.202], 9e-3, 6962720, 0.117, 6, 0.013, !0);
  }
}
function front(car) {
  let { body: b2, paint: paint4, van, trim: trim3, coupe, art } = car, radiator = [
    [0.362, 0.346, 2.356],
    [0.417, 0.452, 2.379],
    [0.617, 0.481, 2.364],
    [0.762, 0.413, 2.35],
    [0.835, 0.304, 2.313]
  ], point = ([y, w2, z], a2, offset = 0) => [a2 * w2, y, z - 0.12 * Math.abs(a2) ** 1.32 + offset], row2 = (station2, offset = 0) => [-1, -0.54, 0, 0.54, 1].map((a2) => point(station2, a2, offset));
  b2.surface(radiator.map((q2) => row2(q2)), 1841945, 0.018, !1);
  for (let q2 of [radiator[0], radiator.at(-1)]) b2.line(row2(q2, 8e-3), 0.018, STEEL, 0.83, 6);
  for (let s of SIDES)
    b2.line(radiator.map((q2) => point(q2, s, 8e-3)), 0.017, STEEL, 0.83, 6), b2.surface(radiator.map((q2, i) => {
      let [x, y, z] = point(q2, s, -9e-3), dip = i === 4 ? 0.063 : 0;
      return [
        [x, y, z, 0.55],
        [x + 0.08 * s, y - dip * 0.42, z - 0.041, 0.72],
        [x + 0.151 * s, y - dip, z - 0.122, 0.88],
        [x + 0.173 * s, y - dip, z - 0.258, 0.8]
      ];
    }), trim3, lacquer, !1);
  if (coupe || van)
    for (let i = -8; i <= 8; i++) b2.line(radiator.map((q2) => point(q2, i / 9, 7e-3)), 8e-3, STEEL, 0.85, 4);
  else
    for (let i = 1; i < 11; i++) {
      let y = 0.363 + i * 0.043, k = radiator.findIndex((q3) => q3[0] >= y), a2 = radiator[k - 1], d2 = radiator[k], q2 = a2.map((v, j) => v + (d2[j] - v) * (y - a2[0]) / (d2[0] - a2[0]));
      b2.line(row2(q2, 0.012), 9e-3, STEEL, 0.88, 5);
    }
  b2.line(radiator.map((q2) => point(q2, 0, 0.019)), 0.021, STEEL, 0.83, 7), b2.box(0, 0.698, 2.393, 0.139, 0.077, 0.027, STEEL, 0.82), b2.print(art.crest, 0, 0.698, 2.409, 0.124, 0.061);
  let spine = [0.855, 1.135, 1.486, 1.816, 2.014, 2.194, 2.265];
  b2.line(spine.map((z) => [0, car.at(z)[2] + 0.02, z]), 0.012, STEEL, 0.8, 6), b2.rod([0, 0.951, 2.045], [0, 1.019, 2.111], 0.027, STEEL, 0.87, 7, 0.014);
  for (let s of SIDES) {
    b2.face([[0, 0.984, 2.069], [0.073 * s, 1.032, 1.922], [0.042 * s, 1.051, 2.047], [0, 1.029, 2.14]], STEEL, 0.9), lamp(b2, art, trim3, s);
    for (let i = 0; i < 5; i++) {
      let slot = [];
      for (let d2 of [0, 0.098]) {
        let t = 0.913 + i * 0.062 + d2 * 0.33, [, w2, h4] = car.at(t);
        slot.push([s * w2 * (d2 ? 0.948 : 1), h4 - 0.146 + d2, t]);
      }
      b2.rod(slot[0], slot[1], 8e-3, 3222051, 0.04, 4);
    }
  }
}
function stern({ body: b2, van, at, paint: paint4, art }) {
  for (let s of SIDES) {
    let x = 0.695 * s;
    if (stopLamp(b2, art, x, 0.536, -2.306), !van) {
      let lid = [-1.68, -1.93, -2.138, -2.284, -2.34].map((z2) => {
        let [, w2, h4] = at(z2);
        return [s * w2 * 0.568, h4 + 3e-3, z2];
      });
      b2.line(lid, 7e-3, 3221281, 0.03, 4), b2.rod([s * 0.014, 0.778, -2.313], [s * 0.254, 0.777, -2.293], 0.013, STEEL, 0.83, 6, 5e-3);
    }
  }
  van || (b2.egg(0, 0.779, -2.309, 0.079, 0.045, 0.034, STEEL, 0.82, 10, 4), b2.egg(0, 0.779, -2.337, 0.044, 0.027, 0.013, paint4, 0.15, 9, 4)), b2.rod([0.459, 0.167, -1.948], [0.459, 0.148, -2.402], 0.037, 7434342, 0.54, 8);
}
function bumper({ body: b2, art, plate: plate2 }, s) {
  struck(b2, [
    [-0.949, 2.12],
    [-0.929, 2.264],
    [-0.842, 2.381],
    [-0.654, 2.434],
    [-0.355, 2.449],
    [0, 2.457],
    [0.355, 2.449],
    [0.654, 2.434],
    [0.842, 2.381],
    [0.929, 2.264],
    [0.949, 2.12]
  ].map(([x, z]) => [
    [0.273, -0.033],
    [0.266, 6e-3],
    [0.291, 0.034],
    [0.361, 0.034],
    [0.391, 0.013],
    [0.397, -0.029]
  ].map(([y, d2]) => [x, y, s * (z + d2)])), STEEL, 0.87, !0, [
    [0, 1, 2, 3, 5],
    [0, 1, 3, 5, 7, 9, 10]
  ], 3, 2);
  for (let q2 of SIDES)
    b2.box(0.383 * q2, 0.313, s * 2.311, 0.058, 0.073, 0.299, IRON), b2.rod(
      [0.417 * q2, 0.221, s * 2.444],
      [0.417 * q2, 0.484, s * 2.444],
      0.051,
      STEEL,
      0.87,
      8,
      0.038,
      !0
    ), b2.box(0.417 * q2, 0.338, s * 2.488, 0.029, 0.18, 0.026, 2697507, 0.04);
  b2.box(0, 0.354, s * 2.496, 0.331, 0.156, 0.021, STEEL, 0.72), b2.print(art[plate2], 0, 0.354, s * 2.508, 0.313 * s, 0.135);
}

// traffic-trolley.js
import * as THREE3 from "three";

// tram-shapes.js
import * as T3 from "three";
var wood = [6e-3, 0.506, 0.488, 0.488], hide = [0.506, 0.506, 0.488, 0.488], wool = [6e-3, 6e-3, 0.488, 0.488], steps3 = [0.506, 6e-3, 0.488, 0.488], PI2 = Math.PI, h = PI2 / 2, box = new T3.BoxGeometry();
function grid2(cols2, rows3, point) {
  let p2 = [], uv = [], strength = [], faces = [];
  for (let i = 0; i <= rows3; i++) for (let j = 0; j <= cols2; j++) {
    let [x, y, z, c = 1, a2 = j / cols2, b2 = i / rows3] = point(j / cols2, i / rows3, j, i);
    if (p2.push(x, y, z), strength.push(c), uv.push(a2, b2), i && j) {
      let end = i * (cols2 + 1) + j, start = end - cols2 - 2;
      faces.push(start, start + 1, end, start, end, end - 1);
    }
  }
  let geo = new T3.BufferGeometry();
  for (let [key, v, n] of [["position", p2, 3], ["dye", strength, 1], ["uv", uv, 2]])
    geo.setAttribute(key, new T3.Float32BufferAttribute(v, n));
  return geo.setIndex(faces), geo.computeVertexNormals(), geo;
}
function cushion(width, height2, depth, r2 = 0.043, back4 = !1) {
  let w2 = width * 0.5, l = height2 * 0.5, section2 = back4 ? [
    [1, -0.58, 0.421],
    [1, -0.38, 0.617],
    [0.998, 0.294, 0.74],
    [0.987, 0.42, 1.09],
    [0.969, 0.55, 1.26],
    [0.957, 0.55, 0.81],
    [0.94, 0.5, 0.95],
    [0.78, 0.48, 1],
    [2e-3, 0.462, 0.825]
  ] : [
    [0.973, -0.493, 0.21],
    [1, -0.367, 0.514],
    [0.998, 0.182, 0.637],
    [0.989, 0.341, 0.811],
    [0.981, 0.389, 1.43],
    [0.977, 0.402, 0.48],
    [0.971, 0.401, 0.62],
    [0.946, 0.484, 1.08],
    [0.804, 0.501, 1.059],
    [0.517, 0.456, 0.976],
    [4e-3, 0.437, 0.834]
  ];
  return grid2(20, section2.length - 1, (a2, t, j, i) => {
    let [s, z, c] = section2[i], phase = Math.floor(j % 20 / 5), angle = phase * h + j % 5 * h / 4, x = ((phase === 0 || phase === 3 ? w2 - r2 : r2 - w2) + r2 * Math.cos(angle)) * s, y = ((phase < 2 ? l - r2 : r2 - l) + r2 * Math.sin(angle)) * s, polish2 = 0.878 + 0.17 * Math.cos(x * 23 + y * 8 + z * 4);
    return [x, y, depth * z, c * (back4 ? 1 : polish2), 0.5 + x / width, 0.5 + y / height2];
  });
}
function drape(profile, n = 14, flutes = 0) {
  return grid2(n, profile.length - 1, (a2, t, j, i) => {
    let [y, w2, d2, x = 0, z = 0, c = 1, crease = flutes] = profile[i], arc = a2 * 2 * PI2, k = 1 + 0.032 * Math.sin(arc * 8 + y * 2.214) * crease;
    return [x + w2 * Math.sin(arc) * k, y, z + d2 * Math.cos(arc) * k, c * (1 + (k - 1) * 2.15)];
  });
}
var alloy = [2, 0, 0, 0], hanger = (s, i) => (i - 3.5) * 1.102 + (i === 5 && s === 1 ? 0.426 : 0);

// traffic-trolley.js
var red = 11610657, ox = 7675417, buff = 16048053, gold2 = 14659169, gasket = 2696477, glass = 4350833, carmine = 9838101, lacquer2 = 0.121, rad = 0.324, station = 4.32, door = 4.88, bay = 0.96, corners = [
  [0, 0],
  [0.36, 6e-3],
  [0.663, 0.034],
  [0.835, 0.078],
  [0.956, 0.128],
  [1.058, 0.201],
  [1.133, 0.293],
  [1.182, 0.416],
  [1.205, 0.55],
  [1.21, 0.697]
];
function quarter(s, d2, y, w2, z, ao = 1) {
  return corners.map(([x, t]) => [s * x * w2 / 1.21, y, d2 * (z - t), ao]);
}
function arch(d2, ...profile) {
  return [...quarter(-1, d2, ...profile).slice(1).reverse(), ...quarter(1, d2, ...profile)];
}
function perimeter(...profile) {
  return [...arch(1, ...profile), ...arch(-1, ...profile).reverse()];
}
function buildTrolley(shop2) {
  let c = shop2.start("No. 17 • Market", 2.76, 12.72, !0, rad);
  c.sitters = [];
  let b2 = c.body;
  b2.box(0, 0.707, 0, 2.188, 0.208, 10.88, 2826522), b2.box(0, 0.822, 0, 2.32, 0.034, 10.81, 7754294), b2.box(0, 0.482, 0, 1.736, 0.309, 4.155, 3747882);
  for (let d2 of SIDES)
    trucks(c, d2), nose(c, d2), windscreen(c, d2), destination(c, d2), controls(c, d2), flank(c, d2);
  interior(c), roof(c), c.shadows.push([0, 0, 3.145, 13.92, 0.49], [0, 0, 2.57, 12.94, 0.52]);
  let group = c.finish();
  return group.userData.sitters = c.sitters, group.userData.poles = SIDES.map((d2) => pickup(c, d2)), group.userData.direction = -1, group.userData.dwell = 0, setPickups(group), group;
}
function nose({ body: b2, art }, d2) {
  let shell3 = [
    [0.266, 1.037, 5.983, 0.34],
    [0.313, 1.125, 6.05, 0.51],
    [0.417, 1.177, 6.092, 0.73],
    [0.751, 1.211, 6.133, 0.89],
    [1.246, 1.212, 6.137],
    [1.532, 1.206, 6.129]
  ];
  b2.surface(shell3.map((row2) => arch(d2, ...row2)), red, lacquer2, !1), b2.face(arch(d2, 0.831, 1.15, 6.082), 6440755), b2.surface([arch(d2, 0.26, 1.055, 5.992, 0.55), arch(d2, 0.32, 1.143, 6.064)], ox, 0.061, !1);
  let wings = arch(d2, 0, 1.218, 6.15).map(([x, , z]) => [x, 1.389 - 0.563 * Math.max(0, 1 - Math.abs(x) / 1.218) ** 0.97, z]);
  b2.surface([wings, arch(d2, 1.535, 1.212, 6.143)], buff, lacquer2, !1), b2.line(wings.map(([x, y, z]) => [x, y - 0.041, z]), 0.011, gold2, 0.34, 6), b2.line(wings.map(([x, y, z]) => [x, y - 0.063, z]), 45e-4, buff, 0.26, 4), b2.surface([
    [0.433, 1.193, 6.122],
    [0.451, 1.211, 6.194],
    [0.485, 1.216, 6.222],
    [0.574, 1.212, 6.217],
    [0.607, 1.197, 6.197],
    [0.625, 1.182, 6.116]
  ].map((a2) => arch(d2, ...a2)), 4537654, 0.38, !1), b2.line(arch(d2, 0.523, 1.222, 6.226), 0.021, STEEL, 0.8, 6), b2.line(arch(d2, 0.478, 1.221, 6.225), 6e-3, BRASS, 0.63, 5);
  for (let i = -8; i <= 8; i++) {
    let x = i * 0.083;
    b2.rod([x, 0.172, 6.269 * d2], [x, 0.449, (6.097 - x * x * 0.105) * d2], 0.014, IRON, 0.15, 5);
  }
  b2.rod([-0.706, 0.171, d2 * 6.269], [0.706, 0.171, d2 * 6.269], 0.029, 5853769, 0.45, 8, 0.029, !0), b2.box(0, 0.347, d2 * 6.163, 0.205, 0.107, 0.265, IRON, 0.14), b2.turn("z", 0, 0.365, d2 * 6.294, [[0, 0.066], [0.019 * d2, 0.053], [0.021 * d2, 4e-3]], 6576198, 0.54, 12), ((x, y, z, r2) => {
    let ring2 = (path, color, g, n) => b2.turn("z", x, y, d2 * z, path.map(([a2, t]) => [a2 * d2 * r2, t * r2]), color, g, n);
    ring2([[-0.42, 0.98], [0.04, 1.12], [0.41, 1.03], [0.618, 0.9]], ox, lacquer2, 22), ring2([[0.37, 1.067], [0.575, 1.08], [0.754, 0.984], [0.82, 0.829], [0.733, 0.781]], STEEL, 0.92, 24), b2.print(art.lamp, x, y, d2 * (z + 0.803 * r2), d2 * r2 * 1.707, r2 * 1.707, 0, d2 > 0 ? -2 : -3);
  })(0, 1.012, 6.148, 0.196);
  for (let s of SIDES) {
    let x = 0.633 * s, seal = s * d2 < 0, w2 = seal ? 0.249 : 0.405;
    b2.print(
      seal ? art.seal : art.no,
      x,
      0.899,
      d2 * 6.122,
      w2 * d2,
      seal ? 0.254 : 0.154,
      -s * w2 * 0.113,
      0.074
    );
    let side3 = 0.934 * s;
    b2.turn("z", side3, 1.267, d2 * 6.041, [
      [-0.085 * d2, 0.072],
      [0.02 * d2, 0.083],
      [0.044 * d2, 0.076],
      [0.055 * d2, 0.061]
    ], STEEL, 0.79, 14), b2.egg(side3, 1.267, d2 * 6.097, 0.061, 0.061, 0.036, 15244875, -0.32, 12, 6);
    for (let j = 0; j < 4; j++) {
      let y = 0.668 + j * 0.046;
      b2.rod([s * 0.111, y, d2 * 6.148], [s * (0.373 - 0.033 * j), y, d2 * 6.142], 9e-3, STEEL, 0.75, 6);
    }
    b2.rod([s * 0.95, 0.696, d2 * 6.049], [s * 1.077, 0.712, d2 * 5.957], 0.017, STEEL, 0.84);
  }
}
function windscreen({ body: b2, glass: g }, d2) {
  let lower = [1.581, 1.206, 6.139], upper = [2.539, 1.185, 6.07];
  b2.surface([arch(d2, 1.498, 1.218, 6.151), arch(d2, ...lower)], buff, lacquer2, !1), b2.line(arch(d2, 1.514, 1.22, 6.153), 0.021, STEEL, 0.83, 6), g.surface([arch(d2, ...lower), arch(d2, ...upper)], glass, 0.431, !1), b2.surface([arch(d2, ...upper), arch(d2, 2.614, 1.202, 6.069)], buff, lacquer2, !1);
  for (let a2 of [lower, upper])
    b2.line(arch(d2, ...a2), 0.029, gasket, 0.035, 6), b2.line(arch(d2, a2[0], a2[1] + 0.014, a2[2] + 0.019), 0.014, STEEL, 0.79, 5);
  b2.rod([0, lower[0], d2 * lower[2]], [0, upper[0], d2 * upper[2]], 0.037, buff, lacquer2, 8), b2.rod([0, lower[0], d2 * 6.176], [0, upper[0], d2 * 6.108], 9e-3, STEEL, 0.81, 5);
  for (let s of SIDES) {
    let lo = quarter(s, d2, ...lower), hi = quarter(s, d2, ...upper);
    for (let i of [3, 7, 9]) {
      b2.rod(lo[i], hi[i], i === 3 ? 0.057 : 0.044, buff, lacquer2, 8);
      let edge4 = ([x, y, z]) => [x + 0.028 * s, y, z + 0.032 * d2];
      b2.rod(edge4(lo[i]), edge4(hi[i]), 0.013, STEEL, 0.79, 6);
    }
    b2.surface([lo.slice(7), hi.slice(7)].map((row2) => row2.map(([x, y, z]) => [x + s * 0.017, y, z])), buff, lacquer2, !1), b2.egg(s * 0.304, 2.519, d2 * 6.104, 0.045, 0.032, 0.025, IRON, 0.32, 10, 4), b2.rod([s * 0.304, 2.519, d2 * 6.121], [s * 0.11, 2.004, d2 * 6.177], 0.012, IRON, 0.34, 6), b2.rod([s * 0.3, 2.479, d2 * 6.131], [s * 0.139, 2.05, d2 * 6.179], 4e-3, STEEL, 0.78, 5), b2.rod([s * 0.11, 2.004, d2 * 6.177], [s * 0.103, 2.004, d2 * 6.136], 0.015, STEEL, 0.78, 6), b2.rod([s * 0.091, 2.339, d2 * 6.1], [s * 0.118, 1.682, d2 * 6.154], 0.012, gasket, 0.045, 5), b2.rod([s * 0.094, 2.246, d2 * 6.124], [s * 0.114, 1.771, d2 * 6.161], 6e-3, STEEL, 0.51, 6), s === d2 && (b2.line([
      [s * 1.143, 2.343, d2 * 5.751],
      [s * 1.309, 2.324, d2 * 5.959],
      [s * 1.31, 2.267, d2 * 5.987]
    ], 0.015, 7492155, 0.38, 6), b2.egg(s * 1.31, 2.168, d2 * 5.992, 0.061, 0.122, 0.03, STEEL, 0.82, 12, 6), b2.turn("z", s * 1.31, 2.168, d2 * 5.992, [
      [0, 0.058],
      [-0.024 * d2, 0.05],
      [-0.032 * d2, 1e-3]
    ], 10136743, 0.93, 12, 1.97));
  }
}
function destination({ body: b2, art }, d2) {
  let canopy2 = (x, sag) => [
    [x, 2.515, d2 * (5.862 - sag)],
    [x, 2.535, d2 * (6.208 - sag)],
    [x, 2.558, d2 * (6.246 - sag)],
    [x, 2.898, d2 * (6.226 - sag)],
    [x, 2.961, d2 * (6.18 - sag)],
    [x, 3.008, d2 * (6.043 - sag)],
    [x, 3.043, d2 * (5.776 - sag)]
  ], rows3 = [
    [-1.035, 0.386],
    [-0.962, 0.139],
    [-0.899, 0.036],
    [-0.849, 0],
    [0.849, 0],
    [0.899, 0.036],
    [0.962, 0.139],
    [1.035, 0.386]
  ].map((q2) => canopy2(...q2));
  b2.surface(rows3, buff, lacquer2, !1), b2.face(rows3[0], buff, lacquer2), b2.face(rows3.at(-1), buff, lacquer2), b2.box(0, 2.735, d2 * 6.226, 1.736, 0.337, 0.051, 7695967, 0.65), b2.box(0, 2.735, d2 * 6.252, 1.699, 0.309, 0.018, IRON, 0.08), b2.print(art.route, 0, 2.737, d2 * 6.263, 1.669 * d2, 0.281, 0, -0.322);
  for (let n of [1, 4]) b2.line(rows3.map((p2) => p2[n]), 0.013, STEEL, 0.86, 6);
  b2.line(rows3.map((p2) => p2[3]), 0.027, red, lacquer2, 6);
}
function flank(c, s) {
  let { body: b2, art } = c, half5 = [
    [0, 0.361],
    [1.943, 0.361],
    [2.044, 0.397],
    [2.114, 0.546],
    [2.168, 0.684],
    [2.251, 0.748],
    [2.366, 0.769],
    [4.014, 0.769],
    [4.156, 0.744],
    [4.258, 0.676],
    [4.32, 0.513]
  ], rows3 = [...half5.slice(1).reverse().map(([z, y]) => [-z, y]), ...half5].map(([z, l]) => [
    [1.14 * s, l + 9e-3, z, 0.37],
    [1.191 * s, l + 6e-3, z, 0.65],
    [1.213 * s, l + 0.043, z, 0.73],
    [1.217 * s, 0.864, z, 0.88],
    [1.218 * s, 1.33, z],
    [1.217 * s, 1.419, z]
  ]);
  b2.surface(rows3, red, lacquer2, !1), b2.line(rows3.map((row2) => row2[1]), 0.019, ox, 0.174, 5), b2.box(1.219 * s, 1.465, 0, 0.018, 0.149, station * 2, buff, lacquer2), b2.box(1.222 * s, 1.354, 0, 0.015, 0.018, station * 2, gold2, 0.48), b2.box(1.219 * s, 1.514, 0, 0.043, 0.038, station * 2, STEEL, 0.81), b2.box(1.206 * s, 0.598, 0, 0.029, 0.051, 3.98, ox, 0.14), b2.box(1.224 * s, 0.623, 0, 0.021, 0.032, 3.928, STEEL, 0.69), b2.print(art.side, 1.221 * s, 1.126, 0, 0, 0.293, -s * 4.12, 0.06);
  for (let d2 of SIDES) {
    b2.print(art.seal, 1.222 * s, 1.109, 2.498 * d2, 0, 0.33, -s * 0.33, 0.09), b2.print(art.no, 1.222 * s, 1.102, 3.612 * d2, 0, 0.207, -s * 0.54, 0.071);
    for (let k = 0; k < 8; k++)
      b2.box(s * 1.218, 0.827, (0.741 + 0.119 * k) * d2, 0.026, 0.167, 0.046, 6561819, 0.21), b2.box(s * 1.233, 0.851, (0.735 + 0.119 * k) * d2, 0.015, 0.132, 0.015, red, lacquer2);
    stepwell(c, s, d2);
  }
  for (let i = -4; i <= 4; i++) {
    let z = i * bay, opening = i === -2 * s ? 0.185 : i === s || i === 4 * s ? 0.087 : 0;
    if (sash(c, s, z, 1.54, 2.333, bay, 0.082, opening), sash(c, s, z, 2.333, 2.59, bay, 0.047), b2.box(s * 1.169, 1.931, z, 0.012, 0.024, bay, 8217426, 0.37), b2.box(s * 1.209, 1.924, z, 0.028, 0.018, bay, STEEL, 0.69), b2.box(s * 1.203, 1.901, z, 0.026, 0.034, 0.061, BRASS, 0.52), i < 4) {
      let join2 = z + bay * 0.5;
      b2.box(s * 1.206, 2.056, join2, 0.049, 1.066, 0.027, buff, lacquer2), b2.box(s * 1.219, 0.923, join2, 4e-3, 0.185, 6e-3, carmine);
      for (let y of [0.873, 1.303]) b2.rod(
        [1.218 * s, y, join2],
        [1.228 * s, y, join2],
        9e-3,
        9905946,
        0.34,
        5,
        8e-3,
        !0
      );
    }
  }
}
function sash({ body: b2, glass: g }, s, z, lo, hi, w2, r2, opening = 0) {
  let loop2 = (x, pad2, radius) => {
    let a2 = w2 * 0.5 - pad2, b3 = (hi - lo) * 0.5 - pad2, row2 = [];
    for (let i = 0; i < 4; i++) {
      let u = i === 0 || i === 3 ? 1 : -1, v = i < 2 ? 1 : -1;
      for (let j = 0; j <= 3; j++) {
        let t = (i + j / 3) * Math.PI / 2;
        row2.push([
          x * s,
          (hi + lo) * 0.5 + v * (b3 - radius) + Math.sin(t) * radius,
          z + u * (a2 - radius) + Math.cos(t) * radius
        ]);
      }
    }
    return row2;
  }, p2 = loop2(1.209, 0.033, r2), q2 = loop2(1.196, 0.046, r2 * 0.88), k = loop2(1.177, 0.065, r2 * 0.76), corners2 = [[0, 3, 4, 7, 8, 11, 12, 15], [0, 1]];
  if (b2.surface([loop2(1.209, 0, 2e-4), p2], buff, lacquer2, !0, 0, corners2), b2.surface([p2, q2], STEEL, 0.77, !0, 0, corners2), b2.surface([q2, k], gasket, 0.035, !0, 0, corners2), opening) {
    let top4 = hi - 0.065 - opening, pane = [k[0], ...k.slice(7)];
    g.face(pane.map(([x, y, z2]) => [x, Math.min(y, top4), z2]), glass, 0.39), b2.box(1.181 * s, top4, z, 0.037, 0.024, w2 - 0.12, STEEL, 0.82), b2.box(1.186 * s, top4 - 0.023, z, 0.027, 0.018, w2 - 0.127, gasket, 0.08);
  } else g.face(k, glass, 0.39);
}
function stepwell({ body: b2, glass: g, art }, s, d2) {
  let z = d2 * door;
  for (let k = 0; k < 3; k++) {
    let x = 1.217 - k * 0.088, y = 0.247 + k * 0.186;
    b2.box(s * (x - 0.114), y, z, 0.256, 0.06, 1.067, IRON, 0.08), b2.box(s * x, y + 0.012, z, 0.033, 0.037, 1.054, k === 0 ? STEEL : BRASS, 0.74), b2.box(s * (x - 0.097), y + 0.105, z, 0.047, 0.161, 1.048, 3484195);
  }
  for (let q2 of SIDES) {
    let jamb = z + q2 * 0.545;
    b2.box(s * 1.179, 1.497, jamb, 0.081, 2.197, 0.047, gasket), b2.box(s * 1.219, 1.539, jamb, 0.039, 2.147, 0.035, buff, lacquer2), b2.line([
      [1.216 * s, 0.856, jamb],
      [1.263 * s, 0.898, jamb],
      [1.263 * s, 1.728, jamb],
      [1.216 * s, 1.771, jamb]
    ], 0.016, BRASS, 0.69, 6);
  }
  for (let k = 0; k < 4; k++) {
    let m = z + (k - 1.5) * 0.256, x = k % 2 === 0 ? 1.153 : 1.154;
    b2.box(x * s, 0.949, m, 0.046, 0.658, 0.246, 9317664, 0.076), b2.box(1.182 * s, 1.023, m, 0.021, 0.416, 0.181, ox, 0.097), b2.box(1.182 * s, 0.716, m, 0.017, 0.166, 0.249, 7824466, 0.53), b2.box(1.158 * s, 2.411, m, 0.052, 0.271, 0.252, 13875857, 0.09);
    for (let q2 of SIDES)
      b2.box(1.159 * s, 1.769, m + q2 * 0.111, 0.057, 1.159, 0.035, 13544824, 0.17), b2.box(1.164 * s, 1.784, m + q2 * 0.09, 0.02, 1.013, 0.015, gasket);
    g.face([
      [1.159 * s, 1.27, m - 0.085],
      [1.159 * s, 1.27, m + 0.085],
      [1.159 * s, 2.291, m + 0.085],
      [1.159 * s, 2.291, m - 0.085]
    ], glass, 0.38);
  }
  b2.box(s * 1.166, 1.568, z, 0.061, 1.942, 0.021, gasket), b2.box(s * 1.176, 2.557, z, 0.108, 0.071, 1.097, 11154465, lacquer2), b2.print(s * d2 < 0 ? art.pay : art.exit, s * 1.201, 2.411, z, 0, 0.137, -s * 0.506, -0.14);
}
function trucks({ body: b2, axle, shadows }, d2) {
  let center2 = d2 * 3.225;
  b2.box(0, 0.506, center2, 1.51, 0.265, 1.955, 2367518);
  for (let q2 of SIDES) {
    let z = center2 + q2 * 0.683, wheelset = new Batch2();
    wheelset.rod([-0.806, 0, 0], [0.806, 0, 0], 0.074, IRON, 0.14, 10);
    for (let s of SIDES) {
      railWheel(wheelset, s), shadows.push([s * 0.77, z, 0.44, 0.619, 0.86]);
      let x = s * 0.948;
      b2.box(x, 0.329, z, 0.205, 0.228, 0.237, 3617067, 0.085), b2.turn("x", x, 0.329, z, [[0.084 * s, 0.115], [0.123 * s, 0.096], [0.128 * s, 8e-3]], 5654840, 0.19, 10), b2.box(x, 0.547, z, 0.112, 0.127, 0.396, 4470828, 0.071), b2.rod([s * 1.01, 0.345, z], [s * 1.01, 0.569, z + q2 * 0.24], 0.036, 6444356, 0.11, 6), b2.box(s * 0.954, 0.189, z - q2 * 0.313, 0.089, 0.177, 0.064, IRON, 0.26);
    }
    axle(wheelset, z);
  }
  for (let s of SIDES) {
    let x = s * 0.969;
    b2.box(x, 0.561, center2, 0.164, 0.152, 1.717, 3156259, 0.104), b2.box(x, 0.258, center2, 0.187, 0.073, 1.094, 2828068, 0.074);
    for (let q2 of SIDES) {
      for (let j = 0; j < 5; j++) b2.turn(
        "y",
        x,
        0.31 + j * 0.039,
        center2 + q2 * 0.233,
        [[-0.017, 0.083], [0, 0.096], [0.018, 0.086]],
        5720632,
        0.21,
        8
      );
      b2.rod([x, 0.241, center2], [x, 0.498, center2 + q2 * 0.416], 0.039, 6114621, 0.159, 6);
    }
  }
}
function railWheel(b2, s) {
  let turn7 = (profile, color, g, n) => b2.turn("x", 0.76 * s, 0, 0, profile.map(([x, r2]) => [x * s, r2]), color, g, n);
  turn7([
    [-0.074, 0.264],
    [-0.066, rad],
    [-0.044, rad],
    [0.063, rad],
    [0.074, 0.298],
    [0.073, 0.251]
  ], 7498589, 0.443, 22), turn7([[0.072, 0.294], [0.078, 0.276], [0.069, 0.253], [0.029, 0.233], [-0.045, 0.243]], 3945775, 0.134, 22), turn7([[0, 0.099], [0.069, 0.117], [0.107, 0.071], [0.109, 8e-3]], 5261115, 0.153, 12);
  for (let j = 0; j < 9; j++) {
    let t = j * Math.PI * 2 / 9, y = Math.sin(t), z = Math.cos(t);
    b2.rod([s * 0.804, y * 0.09, z * 0.09], [s * 0.798, y * 0.249, z * 0.249], 0.036, 4866357, 0.127, 5, 0.024);
  }
}
function interior(c) {
  let { body: b2 } = c;
  b2.box(0, 2.829, 0, 2.101, 0.046, 10.709, 12034947), b2.box(0, 0.844, 0, 0.785, 0.026, 10.179, 5850932);
  let seating = [[4, null, 7, null, 1, null, null, 8], [null, 3, null, null, 2, null, 6, null]];
  for (let s of SIDES) {
    let x = s * 0.776;
    for (let i = 0; i < 8; i++) {
      let d2 = Math.sign(i - 3.5), z = (i - 3.5) * 0.947 + 0.199 * d2, seat2 = 5651497, leather2 = 3493958;
      b2.box(x, 0.961, z, 0.122, 0.248, 0.133, 4732716), b2.box(x, 1.079, z, 0.695, 0.106, 0.417, leather2, 0.041), b2.box(x, 1.376, z - d2 * 0.194, 0.702, 0.516, 0.071, seat2, 0.083), b2.box(x, 1.396, z - d2 * 0.137, 0.676, 0.418, 0.063, leather2, 0.056), b2.rod(
        [x - 0.365, 1.647, z - d2 * 0.191],
        [x + 0.365, 1.647, z - d2 * 0.191],
        0.042,
        8214585,
        0.127,
        8,
        0.042,
        !0
      ), b2.line([
        [s * 0.459, 1.61, z - d2 * 0.191],
        [s * 0.459, 1.725, z - d2 * 0.191],
        [s * 0.635, 1.725, z - d2 * 0.191],
        [s * 0.635, 1.61, z - d2 * 0.191]
      ], 0.017, BRASS, 0.62);
      let index = seating[s < 0 ? 0 : 1][i];
      if (index !== null) {
        let cx = x + 0.044 * s;
        c.sitters.push([cx, 1.146, z, d2, index]), index === 7 && violin(b2, cx + 0.305, z - 0.142);
      }
      let t = hanger(s, i);
      (i === 0 || i === 3 || i === 7) && b2.rod([s * 0.392, 0.875, t], [s * 0.392, 2.82, t], 0.021, BRASS, 0.643), b2.rod([s * 0.438, 2.668, t], [s * 0.438, 2.432, t], 0.015, 6111533, 0.043, 4), b2.line([
        [s * 0.438, 2.426, t],
        [s * 0.438, 2.266, t - 0.079],
        [s * 0.438, 2.266, t + 0.079]
      ], 0.016, 12036231, 0.184, 6, !0);
    }
    b2.rod([s * 0.439, 2.676, -4.419], [s * 0.439, 2.676, 4.419], 0.026, BRASS, 0.696, 7), b2.rod([s * 1.11, 1.489, -4.322], [s * 1.11, 1.489, 4.322], 0.037, 7882280, 0.172, 8);
    for (let j = -2; j <= 2; j++) {
      let z = 1.75 * j;
      b2.box(s * 0.769, 2.776, z, 0.121, 0.06, 0.413, 7295540, 0.213);
    }
  }
}
function violin(b2, x, z) {
  let rows3 = [
    [0, 0.02],
    [0.013, 0.112],
    [0.05, 0.128],
    [0.196, 0.126],
    [0.243, 0.104],
    [0.375, 0.095],
    [0.466, 0.073],
    [0.753, 0.067],
    [0.782, 0.058],
    [0.795, 0.042],
    [0.799, 1e-3]
  ];
  b2.turn("y", x, 1.142, z, rows3.map(([y, r2]) => [y, 0.94 * r2]), 2498332, 0.036, 12, 0.623);
}
function controls({ body: b2, glass: g, sitters }, d2) {
  let x = 0.421 * d2, z = 5.143 * d2;
  b2.rod([x, 0.833, z], [x, 1.178, z], 0.057, IRON, 0.12, 7), b2.box(x, 1.181, z, 0.444, 0.102, 0.392, 6243631), b2.box(x, 1.521, z - d2 * 0.188, 0.432, 0.671, 0.063, 5649957), sitters.push([x, 1.238, z, d2, d2 > 0 ? 0 : 5]), b2.box(x, 1.216, 5.683 * d2, 0.552, 0.727, 0.405, 3687224, 0.081), b2.box(x, 1.58, 5.683 * d2, 0.581, 0.057, 0.431, 7820602, 0.164);
  for (let q2 of SIDES) {
    let u = x + 0.137 * q2;
    b2.turn("y", u, 1.612, 5.644 * d2, [[0, 0.097], [0.063, 0.093], [0.069, 0.012]], BRASS, 0.184, 18);
  }
  b2.box(-0.311 * d2, 1.242, 4.354 * d2, 0.247, 0.754, 0.211, 4933172, 0.239), b2.box(-0.311 * d2, 1.629, 4.354 * d2, 0.293, 0.076, 0.237, BRASS, 0.548), b2.turn("y", -0.311 * d2, 1.665, 4.354 * d2, [[0, 0.096], [0.103, 0.097], [0.133, 0.023]], 7820082, 0.153, 15);
  for (let s of SIDES) {
    let x2 = s * 0.757;
    b2.box(x2, 1.218, d2 * 4.194, 0.701, 0.747, 0.062, 7162163, 0.097), g.face([
      [x2 - 0.32, 1.572, d2 * 4.194],
      [x2 + 0.32, 1.572, d2 * 4.194],
      [x2 + 0.32, 2.246, d2 * 4.194],
      [x2 - 0.32, 2.246, d2 * 4.194]
    ], 7046531, 0.24), b2.line([
      [s * 0.407, 0.855, d2 * 4.194],
      [s * 0.407, 2.251, d2 * 4.194],
      [s * 1.115, 2.251, d2 * 4.194]
    ], 0.022, BRASS, 0.624, 7);
  }
}
function roof({ body: b2 }) {
  let ringRows = [
    [2.554, 1.184, 6.062, 0.78],
    [2.616, 1.229, 6.089, 0.92],
    [2.673, 1.236, 6.087],
    [2.754, 1.213, 6.05],
    [2.881, 1.164, 6.011],
    [2.993, 1.05, 5.93],
    [3.087, 0.871, 5.82],
    [3.155, 0.627, 5.69],
    [3.193, 0.316, 5.539]
  ], top4 = ringRows.map((p2) => perimeter(...p2));
  b2.surface(top4.slice(0, 4), buff, 0.122), b2.surface(top4.slice(3), 11972502, 0.092), b2.face(top4.at(-1), 11972502, 0.093), b2.line(perimeter(2.652, 1.237, 6.089), 0.021, red, 0.165, 6, !0), b2.line(perimeter(2.739, 1.219, 6.058), 0.013, STEEL, 0.648, 5, !0);
  for (let j = -4; j <= 4; j++) for (let s of SIDES) {
    let seam4 = ringRows.slice(3).map(([y, x]) => [s * x, y + 2e-3, j * 1.097]);
    b2.line(seam4, 7e-3, 11313804, 0.157, 4);
  }
  b2.box(0, 3.171, 0, 0.728, 0.083, 7.985, 6445384, 0.073), b2.box(0, 3.224, 0, 0.627, 0.104, 7.827, 8880496, 0.097), b2.box(0, 3.284, 0, 0.677, 0.041, 7.84, 11380109, 0.127);
  for (let d2 of SIDES) {
    for (let s of SIDES) {
      b2.box(s * 0.317, 3.237, d2 * 2.019, 0.018, 0.05, 3.393, 4867646);
      for (let j = 0; j < 17; j++)
        b2.box(s * 0.328, 3.239, d2 * (0.425 + 0.196 * j), 0.037, 0.073, 0.037, 10062964, 0.136);
    }
    let x = 0.624 * d2, z = d2 * 5.257, y = 3.168;
    b2.box(x, y - 0.029, z, 0.363, 0.098, 0.313, 7037010, 0.139), b2.turn("y", x, y, z, [
      [0.011, 0.133],
      [0.029, 0.168],
      [0.048, 0.153],
      [0.069, 0.121],
      [0.105, 0.099],
      [0.177, 0.091],
      [0.226, 0.068],
      [0.238, 0.012]
    ], BRASS, 0.781, 20), b2.rod([x, y + 0.228, z], [x, y + 0.293, z], 0.021, IRON, 0.244, 7, 0.012, !0), b2.rod([x - 0.186 * d2, y, z], [x - 0.167 * d2, y + 0.155, z], 0.013, STEEL, 0.638), b2.egg(x - 0.149 * d2, y + 0.136, z, 0.031, 0.03, 0.031, 6641995, 0.32, 8, 4);
    for (let s of SIDES)
      b2.turn(
        "z",
        0.986 * s,
        2.702,
        5.965 * d2,
        [[-0.107 * d2, 0.061], [0.011 * d2, 0.073], [0.028 * d2, 0.053]],
        STEEL,
        0.744,
        10
      ), b2.egg(0.986 * s, 2.702, 5.997 * d2, 0.051, 0.051, 0.028, 11872284, d2 > 0 ? -4 : -5, 9, 4);
    b2.box(0, 3.176, d2 * 5.608, 0.168, 0.098, 0.23, 7103054, 0.23), b2.turn("x", 0, 3.249, d2 * 5.606, [
      [-0.076, 0.021],
      [-0.067, 0.078],
      [-0.043, 0.069],
      [0.043, 0.069],
      [0.067, 0.077],
      [0.076, 0.021]
    ], 5589048, 0.231, 14), b2.box(0, 3.364, -d2 * 0.927, 0.423, 0.116, 0.514, 6050887, 0.164), b2.turn("x", 0, 3.416, -d2 * 0.927, [
      [-0.19, 0.069],
      [-0.173, 0.096],
      [0.173, 0.096],
      [0.19, 0.069]
    ], 8285528, 0.247, 12);
  }
}
var poleHeight = 3.416, poleLength = 5.076, sheave = 0.063, up2 = Math.asin((5.45 - poleHeight - sheave) / poleLength), vertical = new THREE3.Vector3(0, 1, 0), vector = new THREE3.Vector3();
function pickup(c, d2) {
  let b2 = new Batch2(), cable = new Batch2(), p2 = (u) => [d2 * 0.094 * (1 - u), 0, d2 * poleLength * u];
  b2.rod(p2(0), p2(1), 0.034, 4275764, 0.272, 9, 0.016), b2.rod(p2(3e-3), p2(0.265), 0.046, 6772291, 0.286, 9, 0.034);
  for (let f of [0.077, 0.208, 0.224, 0.242, 0.369, 0.911])
    b2.rod(p2(f), p2(f + 0.011), 0.052, f === 0.077 || f === 0.369 ? BRASS : IRON, 0.436, 9, 0.049, !0);
  for (let s of SIDES)
    b2.rod(p2(0.952), [s * 0.041, 0, d2 * poleLength], 0.014, 7759179, 0.463, 6), b2.rod([d2 * 0.099 + s * 0.043, 0, 0.157 * d2], p2(0.331), 0.012, STEEL, 0.52, 6);
  b2.turn("x", 0, 0, d2 * poleLength, [
    [-0.039, 0.04],
    [-0.028, sheave],
    [0.028, sheave],
    [0.039, 0.04]
  ], BRASS, 0.672, 16);
  for (let i = 0; i < 6; i++) {
    let t = i * Math.PI / 3;
    b2.rod(
      p2(1),
      [0, sheave * Math.cos(t), d2 * poleLength + sheave * Math.sin(t)],
      6e-3,
      STEEL,
      0.52,
      4
    );
  }
  return cable.rod([0, 0, 0], [0, 1, 0], 7e-3, 4406318, 0.073, 5), {
    d: d2,
    beam: c.mount(b2, "Trolley pole", 0, poleHeight, -d2 * 0.927),
    line: c.mount(cable, "Retriever rope", 0, 3.249, d2 * 5.606)
  };
}
function setPickups(group, restored = 0) {
  let { poles, direction, dwell } = group.userData, sinceStop = (direction === 1 ? 7 : 5) - dwell, switchover = 2 * THREE3.MathUtils.smoothstep(sinceStop, 2.05, 3.41) - 1;
  group.userData.signal.value = direction * switchover * THREE3.MathUtils.smoothstep(restored, 0.68, 0.86);
  for (let pole of poles) {
    let { d: d2, beam, line: line4 } = pole, phase = d2 === -direction ? THREE3.MathUtils.smoothstep(sinceStop, 0.49, 1.998) : 1 - THREE3.MathUtils.smoothstep(sinceStop, 2.155, 3.85);
    pole.phase !== phase && (pole.phase = phase, beam.rotation.x = -d2 * up2 * phase, vector.set(0, 0, d2 * poleLength).applyQuaternion(beam.quaternion).add(beam.position).sub(line4.position), line4.scale.y = vector.length(), line4.quaternion.setFromUnitVectors(vertical, vector.normalize()));
  }
}

// traffic.js
var fleet = [
  //    x      z   coachwork    enamel     roof      plate    speed
  [-5.18, -7.85, "sedan", 7676970, 6890281, "S7-310", 0],
  [5.18, -17, "coupe", 2054488, 2378059, "8W-621", 0],
  [5.18, -28.68, "sedan", 1646115, 1316891, "K9-563", 0],
  [-5.18, -47.15, "van", 2248262, 14929316, "47-3M6", 0],
  [5.18, -60.89, "coupe", 5721919, 13417367, "Q1-876", 0],
  [-5.18, -78.96, "sedan", 3292233, 2436665, "1D-703", 0],
  [-2.85, -31.2, "cab", 15311915, 1776410, "T5-219", 5.1],
  [2.85, 13, "sedan", 3819075, 2634030, "36-156", 6.4]
];
function* coachworks() {
  let shop2 = makeShop(fleet);
  yield;
  let tram = buildTrolley(shop2), cars = [];
  for (let [x, z, type, paint4, roof3, plate2, speed2] of fleet) {
    yield;
    let car = buildCar(shop2, type, paint4, roof3, plate2, speed2 > 0);
    car.position.set(x, 0, z), x > 0 && (car.rotation.y = Math.PI), cars.push(car);
  }
  return { shop: shop2, tram, cars };
}
async function pressCars(breathe) {
  let line4 = coachworks(), cost = 0, slice2 = 0;
  for (; ; ) {
    let from = performance.now(), piece = line4.next(), delta = performance.now() - from;
    if (cost += delta, slice2 += delta, piece.done) return { ...piece.value, cost };
    slice2 > 7 && (await breathe(), slice2 = 0);
  }
}
function wholeFleet() {
  let line4 = coachworks(), part;
  do
    part = line4.next();
  while (!part.done);
  return part.value;
}
function makeTraffic(scene, passengers, drivers, across2, road, skin2, bodies = wholeFleet()) {
  let { shop: shop2, tram, cars } = bodies;
  shop2.fit(across2, road, skin2);
  let aboard = passengers?.(tram), platform = -22.7;
  tram.position.z = platform, scene.add(tram, ...cars);
  let seats = drivers?.(cars), active = [tram, ...cars.filter((c) => c.userData.moving)];
  for (let v of active) v.traverse((o) => {
    o.castShadow = !1;
  });
  let levels = shop2.vehicles.map((v) => {
    let sections = [];
    return v.traverse((m) => {
      m.userData.section && sections.push(m.userData.section);
    }), { v, sections };
  });
  function lens2(camera, age = 0, reflection = !1, footprint = 1) {
    let span = footprint / Math.tan(0.5 * camera.fov * Math.PI / 180);
    for (let { v, sections } of levels) {
      if (!v.visible) continue;
      let range = Math.max(0, camera.position.distanceTo(v.position) - 0.46 * v.userData.length), full = !reflection && range < (v === tram ? 10.52 : 4.81) * span, coarse2 = reflection || range > (v === tram ? 24.18 : 13.64) * span;
      for (let section2 of sections) section2(full, age, coarse2);
    }
  }
  let cruise = [4.35, ...fleet.filter((spec) => spec[6]).map((spec) => spec[6])], courier = delivery(), lastTime, ramp2 = THREE4.MathUtils.smoothstep;
  function reset() {
    courier.reset(), tram.position.z = platform, tram.userData.power = tram.userData.valve = 0, cars.forEach((c, i) => c.position.z = fleet[i][1]);
    for (let vehicle of active) {
      let u = vehicle.userData;
      u.direction = vehicle.position.x < 0 ? 1 : -1, u.velocity = u.dwell = u.blocked = 0;
      for (let wheel3 of u.axles) wheel3.rotation.x = 0;
    }
  }
  reset();
  function advance(vehicle, max3, dt, eye, open, terminus2) {
    let p2 = vehicle.position, u = vehicle.userData, rail = vehicle === tram, d2 = u.direction;
    if (u.dwell > 0) {
      u.dwell = Math.max(0, u.dwell - dt);
      return;
    }
    let station2 = terminus2 ?? (d2 < 0 ? -72 : 10), toStop = rail || terminus2 !== void 0 ? Math.max(0, d2 * (station2 - p2.z)) : 1 / 0, room2 = Math.min(toStop, courier.room(vehicle));
    if (eye && Math.abs(eye.x - p2.x) < u.width * 0.5 + 0.42) {
      let ahead = d2 * (eye.z - p2.z);
      ahead > 0 && (room2 = Math.min(room2, Math.max(0, ahead - u.length * 0.5 - 6)));
    }
    if (!rail && open) {
      let outer2 = p2.x + Math.sign(p2.x) * (u.width * 0.5 + 0.09), nose3 = p2.z + d2 * (u.length * 0.5 + 0.33);
      for (let ahead = 0; ahead < Math.min(11, room2); ahead += 0.19)
        if (open(outer2, nose3 + d2 * ahead) || open(p2.x, nose3 + d2 * ahead)) {
          room2 = Math.min(room2, Math.max(0, ahead - 0.21));
          break;
        }
    }
    let accel = rail ? 0.93 : 1.55, brake = rail ? 1.33 : 2.3, limit = Math.min(max3, Math.sqrt(2 * brake * room2)), speed2 = u.velocity;
    if (u.velocity = Math.max(0, Math.min(
      speed2 + accel * dt,
      Math.max(speed2 - 2.5 * brake * dt, limit),
      room2 * 2 / dt
    )), rail) {
      let moving = u.velocity > 0.018, slowing = u.velocity + 25e-5 < speed2, coast = room2 <= u.velocity * u.velocity / (2 * brake) + 1.56, notch = moving && !coast && !slowing ? u.velocity > 1.28 && u.velocity < max3 - 0.08 ? 2 : 1 : 0, pressure = slowing || !moving && speed2 > 1e-3 ? 1 : moving ? -1 : 0, fraction = 1 - Math.exp(-6.96 * dt);
      u.power += (notch * Math.PI / 4 - u.power) * fraction, u.valve += (pressure * Math.PI / 4 - u.valve) * fraction;
    }
    let step = Math.min(room2, (speed2 + u.velocity) * 0.5 * dt);
    p2.z += d2 * step;
    for (let wheel3 of u.axles) wheel3.rotation.x += (rail ? d2 : 1) * step / u.radius;
    if (terminus2 !== void 0 && (toStop <= step + 1e-4 || room2 < 1e-5))
      return u.velocity = 0, rail && (u.dwell = 7), !0;
    if (rail) {
      let atPlatform = toStop <= step + 1e-6;
      u.blocked = room2 < 1e-5 ? u.blocked + dt : 0, (atPlatform || u.blocked >= 8) && (atPlatform && (p2.z = station2), u.velocity = u.blocked = 0, u.dwell = d2 < 0 ? 7 : 5, u.direction = -d2, u.power = u.valve = 0);
    }
    !rail && (p2.z > 27 || p2.z < -99) && (p2.z -= d2 * 126);
  }
  let saved, featured;
  function reel(on, keep = !1) {
    on && !saved ? (saved = { walk: { ...courier }, lanes: active.map((v) => ({
      z: v.position.z,
      state: { ...v.userData },
      axles: v.userData.axles.map((a2) => a2.rotation.x)
    })) }, reset()) : !on && saved && (keep || Object.assign(courier, saved.walk), active.forEach((v, i) => {
      let s = saved.lanes[i];
      v.position.z = s.z, Object.assign(v.userData, s.state), v.userData.axles.forEach((a2, j) => a2.rotation.x = s.axles[j]);
    }), saved = null);
  }
  function update(t, heals, eye, open, reduce = !1, walker = eye, phase = "walk", look2) {
    lastTime !== void 0 && t < lastTime && reset();
    let remaining = Math.min(0.5, t - (lastTime ?? t));
    for (lastTime = t; remaining > 0; ) {
      let dt = Math.min(remaining, 0.03333333333333333);
      featured || courier.advance(dt, active, saved ? null : walker, heals[0], reduce, phase, look2);
      for (let i = 0; i < active.length; i++) {
        if (active[i] === featured) continue;
        let wet2 = heals[i === 0 ? 4 : 3];
        !saved && wet2 >= 0.21 ? advance(active[i], cruise[i] * ramp2(wet2, 0.21, 0.86), dt, walker, open) : active[i].userData.velocity = 0;
      }
      remaining -= dt;
    }
    setPickups(tram, heals[4]), aboard?.(t, heals, eye, reduce), seats?.(t, heals, eye, reduce);
    for (let v of shop2.vehicles) {
      let u = v.userData, p2 = v.position, clearance = eye ? Math.max(
        Math.abs(eye.x - p2.x) - u.width * 0.5,
        Math.abs(eye.z - p2.z) - u.length * 0.5
      ) : 1, edge4 = v !== tram && u.moving ? ramp2(Math.min(p2.z + (p2.x < 0 ? 81.49 : 83.5), 24 - p2.z), 0, 6.24) : 1;
      u.onFilm = edge4 > 0, u.fade.value = v === featured ? 1 : edge4 * ramp2(clearance, -0.31, 0.08), v.visible = u.fade.value > 0;
    }
  }
  function board3(rail, open) {
    reel(!0);
    let car = featured = active[rail ? 0 : 1], u = car.userData, home = car.position.z, moving = !1, done = !1, held = 0;
    return {
      get shift() {
        return car.position.z - home;
      },
      get moving() {
        return moving;
      },
      get done() {
        return done;
      },
      toggle() {
        done && (reset(), held = 0, done = !1), moving = !moving, moving ? u.velocity = held : (held = u.velocity, u.velocity = 0);
      },
      tick(dt) {
        if (!moving) return;
        let left = Math.min(0.1, dt);
        for (; left > 0; ) {
          let step = Math.min(0.016666666666666666, left);
          if (left -= step, advance(car, rail ? 4.35 : 3.19, step, null, open, rail ? -72 : -15.29)) {
            done = !0, moving = !1;
            break;
          }
        }
      },
      leave() {
        featured = null, reel(!1);
      }
    };
  }
  return { update, tram, cars, lens: lens2, courier, reel, board: board3 };
}

// post.js
import * as T9 from "three";

// garment.js
import * as T5 from "three";

// fingertips.js
import * as T4 from "three";
function unfold(shape3, panels, at) {
  let p2 = shape3.attributes.position, loose = new Float32Array(p2.count * 3), start = 0, which = -1;
  for (let [, name, n, , rows3] of panels) {
    let count = (n + 1) * rows3.length;
    if (name === "lhand") {
      which++;
      for (let j = start; j < start + count; j++) {
        let x = p2.getX(j) - at.x, z = p2.getZ(j) - at.z, k = j * 3;
        if (which >= 5) {
          let t = smooth(0.012, 0.084, x);
          loose[k] = -0.024 * t, loose[k + 1] = -0.022 * t, loose[k + 2] = (0.019 + z * 0.049) * t;
        } else if (which) {
          let t = smooth(0.064, 0.137, x), hook = smooth(0.102, 0.14, x);
          loose[k] = -2e-3 * hook, loose[k + 1] = [0, 96e-4, 55e-4, 76e-4, 0.011][which] * hook, loose[k + 2] = [0, 9e-3, 2e-3, -4e-3, -0.013][which] * t;
        }
      }
    }
    start += count;
  }
  shape3.morphTargetsRelative = !0, shape3.morphAttributes.position = [new T4.BufferAttribute(loose, 3)];
}
function clothShade(mat3, pattern3) {
  let prior = mat3.onBeforeCompile, [u, v, w2, h4] = pattern3.panels.find((p2) => p2[1][0] === "back")[0], box2 = { value: new T4.Vector4(u, 2048 - v - h4, w2, h4).divideScalar(2048) }, hold2 = { value: 0 }, pt = new T4.Vector3(), rot2 = new T4.Quaternion().setFromEuler(new T4.Euler(0, -0.581, 2.095, "ZYX")), print = (x, y, z) => (pt.set(x, y, z).applyQuaternion(rot2), new T4.Vector2(pt.z - 0.069 + 37e-4, pt.y + 1.216 - 41e-4)), palm = { value: print(0.054, 0, 0) }, tips = { value: [
    print(0.132, 4e-3, 0.037),
    print(0.138, 2e-3, 0.011),
    print(0.133, 4e-3, -0.013),
    print(0.122, 8e-3, -0.041),
    print(0.078, 1e-3, 0.037)
  ] };
  return mat3.onBeforeCompile = (s) => {
    prior(s), Object.assign(s.uniforms, { held: hold2, shirt: box2, palm, tips }), s.vertexShader = `varying vec3 cotton;
` + s.vertexShader.replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
 cotton=position;`
    ), s.fragmentShader = `uniform float held;
   varying vec3 cotton;
   uniform vec4 shirt;
   uniform vec2 palm,tips[5];
   float shadeFrom(vec2 p,vec2 a,vec2 b,float r){
    vec2 d=b-a;float u=clamp(dot(p-a,d)/dot(d,d),0.,1.);
    float dist=length(p-a-d*u);
    return 1.-smoothstep(.26*r,1.46*r,dist);
   }
  ` + s.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
   if(held>.002 && cotton.x>.021 && cotton.y>1.11 && cotton.y<1.39){
    vec2 useUv=(vMapUv-shirt.xy)/shirt.zw;
    if(min(useUv.x,useUv.y)>0.&&max(useUv.x,useUv.y)<1.){
     vec2 p=cotton.zy;
     float reach=shadeFrom(p,vec2(-.072,1.191),palm,.046);
     for(int j=0;j<5;j++){
      vec2 from=palm+(tips[j]-palm)*.208;
      reach=max(reach,shadeFrom(p,from,tips[j],.017));
     }
     float rim=shadeFrom(p,vec2(-.071,1.188),vec2(.002,1.297),.066);
     diffuseColor.rgb*=1.-held*(reach*.277+rim*.107);
    }
   }`);
  }, hold2;
}
function paperShade(mat3) {
  let lift = { value: 0 };
  return mat3.onBeforeCompile = (s) => {
    s.uniforms.leaveThumb = lift, s.vertexShader = `varying vec3 sheet;
` + s.vertexShader.replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
 sheet=position;`
    ), s.fragmentShader = `uniform float leaveThumb;varying vec3 sheet;
` + s.fragmentShader.replace(
      "#include <color_fragment>",
      `#include <color_fragment>
    vec2 grip=abs(sheet.xy)-vec2(.222,.084);
    float thumb=1.-smoothstep(.57,1.63,length(grip/vec2(.024,.013)));
    float palm=1.-smoothstep(.21,1.34,length((grip-vec2(.017,.021))/vec2(.052,.061)));
    float press=sheet.x>0.&&sheet.y<0.?1.-leaveThumb:1.;
    diffuseColor.rgb*=1.-press*(.294*thumb+.221*palm);
   `
    );
  }, lift;
}

// garment.js
function tailor(panels, order2, porter, reading2) {
  let p2 = [], uv = [], ink7 = [], indices = [], weights = [], fine = [], wide = [];
  for (let [[u, v, w2, h4], joint, n, horizontal, rings] of panels) {
    let [above, below, top4, base2] = typeof joint == "string" ? [joint, joint] : joint, a2 = order2[above], b2 = order2[below], offset = p2.length / 3;
    for (let [y, x, z, r2, l, nose3, arc] of rings) {
      let gain = a2 === b2 ? 1 : smooth(base2, top4, horizontal === 1 ? x : y);
      for (let j = 0; j <= n; j++) {
        let theta = (j / n - 0.5) * Math.PI * 2, s = Math.sin(theta), c = Math.cos(theta), ridge = nose3 > 0 ? nose3 * (1 - Math.exp(-25 * s * s)) * Math.max(0, c) : 0, pleat4 = horizontal === 3 ? smooth(1086, 374, y) : 0, radial2 = pleat4 ? 1 + pleat4 * (0.031 * Math.cos(16 * theta) + 0.013 * Math.cos(32 * theta)) : 1, hem3 = pleat4 ? smooth(387, 348, y) * (2.1 * Math.cos(theta * 5) + 3.7 * Math.sin(8 * theta)) : 0, step = r2 * radial2 * (horizontal === 2 ? Math.sign(c) * Math.abs(c) ** 0.32 : c) - ridge, px = horizontal === 1 ? x : x + step, py = horizontal === 1 ? y + step : y - Math.min(nose3, 0) * c, lateral = horizontal === 2 ? Math.sign(s) * Math.abs(s) ** 0.32 : s;
        p2.push(px * 1e-3, (py + hem3) * 1e-3, (z + l * radial2 * lateral) * 1e-3), uv.push((u + 0.5 + (w2 - 1) * j / n) / 2048, 1 - (v + 0.5 + (h4 - 1) * arc * 1e-4) / 2048);
        let palm = horizontal === 1 && above.endsWith("hand") && reading2, value = (0.94 - 0.044 * s + 0.025 * c) * (0.74 + 0.26 * smooth(27, 280, y)) * (palm ? 0.965 + 0.035 * c : horizontal === 1 ? 0.88 + 0.12 * c : 1);
        ink7.push(value, value * 0.991, value * 0.963), indices.push(a2, b2, 0, 0), weights.push(gain, 1 - gain, 0, 0);
      }
    }
    for (let step of [1, n % 4 ? 2 : 4]) {
      let bag = step === 1 ? fine : wide;
      for (let k = 0; k + 1 < rings.length; k++) for (let j = 0; j < n; j += step) {
        let a3 = offset + k * (n + 1) + j, b3 = a3 + n + 1;
        bag.push(a3, a3 + step, b3, b3, a3 + step, b3 + step);
      }
    }
  }
  let shape3 = new T5.BufferGeometry();
  for (let [key, values, n] of [["position", p2, 3], ["color", ink7, 3], ["uv", uv, 2], ["skinWeight", weights, 4]])
    shape3.setAttribute(key, new T5.Float32BufferAttribute(values, n));
  if (shape3.setAttribute("skinIndex", new T5.Uint16BufferAttribute(indices, 4)), shape3.setIndex(fine.concat(wide)), porter) {
    let pinch = new Float32Array(p2);
    for (let i = 0, k = 0; i < p2.length; i += 3, k += 4) {
      if (indices[k] !== order2.rhand || weights[k] !== 1 || p2[i] <= 0.398 || p2[i + 2] > 0.123) continue;
      let angle = (p2[i] - 0.398) / 0.083, r2 = 0.083 - (p2[i + 1] - 1.068);
      pinch[i] = 0.398 + r2 * Math.sin(angle), pinch[i + 1] = 1.151 - r2 * Math.cos(angle);
    }
    shape3.morphAttributes.position = [new T5.BufferAttribute(pinch, 3)];
  }
  shape3.computeBoundingSphere();
  function resolution(near) {
    shape3.setDrawRange(near ? 0 : fine.length, near ? fine.length : wide.length);
  }
  return resolution(!0), { shape: shape3, resolution };
}
function garment(spec, map) {
  let { joints, panels } = spec, bones = [], pivot = {}, order2 = {};
  for (let [name, parent, x, y, z] of joints) {
    let q2 = new T5.Bone();
    if (q2.name = name, q2.position.set(x * 1e-3, y * 1e-3, z * 1e-3), parent) {
      let at = pivot[parent];
      q2.position.sub(at.userData.origin), at.add(q2);
    }
    q2.userData.origin = new T5.Vector3(x * 1e-3, y * 1e-3, z * 1e-3), q2.userData.rest = q2.position.clone(), order2[name] = bones.length, bones.push(q2), pivot[name] = q2;
  }
  let { shape: shape3, resolution } = tailor(panels, order2, !!spec.parcel, spec.reader);
  spec.reader && !spec.leather && unfold(shape3, panels, pivot.lhand.userData.origin);
  let cloth2 = new T5.MeshBasicMaterial({ map, vertexColors: !0 }), lid = { value: 0 };
  if (spec.eyes) {
    let [look2, shut] = spec.eyes.map(([x, y, w2, h4]) => new T5.Vector4(
      x / 2048,
      1 - (y + h4) / 2048,
      w2 / 2048,
      h4 / 2048
    ));
    cloth2.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { eyelid: lid, lookAtUv: { value: look2 }, closeAtUv: { value: shut } }), s.fragmentShader = `uniform float eyelid; uniform vec4 lookAtUv, closeAtUv;
` + s.fragmentShader.replace("#include <map_fragment>", `#include <map_fragment>
     if(eyelid>.001){
      vec2 at=(vMapUv-lookAtUv.xy)/lookAtUv.zw;
      if(min(at.x,at.y)>0.&&max(at.x,at.y)<1.){
       vec3 closed=texture2D(map,closeAtUv.xy+at*closeAtUv.zw).rgb;
       diffuseColor.rgb=mix(diffuseColor.rgb,diffuse*closed,eyelid);
      }
     }
    `);
    };
  }
  let mesh = new T5.SkinnedMesh(shape3, cloth2);
  return mesh.add(bones[0]), mesh.bind(new T5.Skeleton(bones)), mesh.boundingSphere = new T5.Sphere(new T5.Vector3(0, 0.915, 0), 1.352), { mesh, pivot, resolution, lid };
}

// carrier.js
import * as T6 from "three";
var { PI: PI3, sin: sin2, cos: cos2, abs, pow } = Math, leather = 9658689, ink = 4269081, brass = 13015631, wear = 14859382, rect = ([x, y, w2, h4], W = 2048) => [(x + 0.5) / W, 1 - (y + h4 - 0.5) / W, (w2 - 1) / W, (h4 - 1) / W];
function bent(batch, mat3, tile5, width, height2, point, col = 16777215) {
  let skin2 = new T6.BufferGeometry(), p2 = [], u = [], c = [], ix = [];
  for (let j = 0; j <= height2; j++) for (let i = 0; i <= width; i++) {
    let a2 = i / width, b2 = j / height2, [x, y, z, tint2] = point(a2, b2, i, j);
    if (p2.push(x, y, z), u.push(a2, 1 - b2), c.push(tint2), !i || !j) continue;
    let d2 = j * (width + 1) + i, e = d2 - width - 1;
    ix.push(e - 1, d2 - 1, e, d2 - 1, d2, e);
  }
  for (let [key, bag, n] of [["position", p2, 3], ["uv", u, 2], ["dye", c, 1]])
    skin2.setAttribute(key, new T6.Float32BufferAttribute(bag, n));
  skin2.setIndex(ix), skin2.computeVertexNormals(), batch.add(skin2, 0, 0, 0, 1, 1, 1, col, mat3, null, tile5);
}
function join(g, list, r2, col) {
  for (let i = 1; i < list.length; i++) g.rod(list[i - 1], list[i], r2, col, null, 6);
}
function strap(base2, close, m, tile5, body2) {
  let curve2 = new T6.CatmullRomCurve3([
    [0.044, 1.024, 0.239],
    [0.079, 1.082, 0.198],
    [0.106, 1.148, 0.132],
    [0.116, 1.218, 0.074],
    [0.117, 1.302, -0.012],
    [0.086, 1.37, -0.059],
    [0.054, 1.435, -0.101],
    [0.033, 1.471, -0.121],
    [5e-3, 1.493, -0.132],
    [-0.061, 1.503, -0.136],
    [-0.114, 1.482, -0.128],
    [-0.144, 1.418, -0.1],
    [-0.159, 1.326, -0.046],
    [-0.169, 1.228, 0.022],
    [-0.199, 1.168, 0.082],
    [-0.245, 1.083, 0.177],
    [-0.272, 1.026, 0.236]
  ].map((q2) => vec(...q2))), front4 = vec(0, 0, 1), dir = vec(0, 0, 0), across2 = dir.clone(), pt = dir.clone(), station2 = (u, v, off = 0) => {
    curve2.getPointAt(v, pt), curve2.getTangentAt(v, dir), across2.copy(front4).addScaledVector(dir, -front4.dot(dir)).normalize(), pt.addScaledVector(across2, (u - 0.5) * 0.042);
    let y = pt.y * 1e3, z = pt.z * 1e3;
    if (y > 1076 && y < 1487) for (let i = 1; i < body2.length; i++) {
      let a2 = body2[i - 1], b2 = body2[i];
      if (y > a2[0] || y < b2[0]) continue;
      let r2 = (y - a2[0]) / (b2[0] - a2[0]), fit = (k) => a2[k] + (b2[k] - a2[k]) * r2, x = fit(1) * 1e-3, depth = 5e-3 + 1e-3 * fit(3) * Math.sqrt(Math.max(0, 1 - (z / fit(4)) ** 2));
      pt.x = pt.x > x ? Math.max(x + depth, pt.x) : Math.min(x - depth, pt.x);
      break;
    }
    return pt.addScaledVector(dir.cross(across2), off), pt.toArray();
  };
  bent(base2, m, tile5, 4, 48, (a2, b2) => [...station2(a2, b2), 0.31 + 0.69 * sin2(a2 * PI3) ** 0.4], 14597527);
  let along = (u, k) => Array.from({ length: 37 }, (_, i) => station2(u, i / 36, k));
  for (let u of [0.027, 0.973]) {
    join(close, along(u, 0), 153e-5, ink);
    for (let i = 0; i < 81; i++) {
      let v = i / 81, r2 = u < 0.5 ? 0.135 : 0.865;
      close.rod(station2(r2, v, 1e-3), station2(r2, v + 76e-4, 1e-3), 58e-5, 14070649, null, 4);
    }
  }
  for (let [x, z] of [[0.044, 0.239], [-0.272, 0.236]])
    close.add(new T6.TorusGeometry(0.021, 35e-4, 7, 20), x, 1.017, z, 1, 1, 1, brass, null, [0, PI3 / 2, 0]), base2.box(x, 0.985, z, 9e-3, 0.075, 0.031, leather), close.box(x, 0.989, z, 0.011, 0.068, 0.021, ink);
}
function brasswork(close) {
  let disc2 = new T6.CylinderGeometry(1, 1, 1, 20), shadow = new T6.Color(3678230);
  function stud2(x2, y2, z, r2 = 48e-4) {
    close.add(disc2, x2, y2, z, r2, 3e-3, r2, ink, null, [PI3 / 2, 0, 0]), close.add(disc2, x2, y2, z + 17e-4, r2 * 0.918, 27e-4, r2 * 0.918, brass, null, [PI3 / 2, 0, 0]), close.add(disc2, x2 - 2e-4, y2 + 1e-3, z + 313e-5, r2 * 0.557, 32e-5, r2 * 0.437, wear, null, [PI3 / 2, 0, 0]);
  }
  for (let x2 of [-0.162, 0.158]) for (let y2 of [0.114, -0.023]) stud2(x2, y2, y2 > 0.1 ? 0.0716 : 0.0739);
  let x = 0.075, y = -0.068;
  close.box(x, -0.052, 0.077, 0.041, 0.154, 0.014, ink), close.box(x, -0.054, 0.083, 0.038, 0.155, 8e-3, 8999212);
  for (let i of [-1, 1])
    close.box(x + i * 0.016, -0.052, 0.0877, 18e-4, 0.14, 16e-4, 11366470), close.rod([x - 0.024, y + i * 0.016, 0.092], [x + 0.024, y + i * 0.016, 0.092], 36e-4, brass), close.rod([x + i * 0.024, y - 0.017, 0.092], [x + i * 0.024, y + 0.017, 0.092], 39e-4, brass), stud2(x + i * 9e-3, 6e-3, 0.0876, 46e-4);
  close.rod([x, y - 0.018, 0.095], [x, y + 5e-3, 0.089], 22e-4, wear);
  for (let i = 0; i < 3; i++) close.add(disc2, x, y + i * 0.016 - 0.035, 0.0875, 26e-4, 1e-3, 26e-4, shadow, null, [PI3 / 2, 0, 0]);
}
function pouch(base2, close, m, tile5, paper3) {
  let shape3 = new T6.BoxGeometry(0.336, 0.273, 0.132, 10, 10, 6), p2 = shape3.attributes.position, pt = vec(), at = vec(), size = vec(0.145, 0.115, 0.041), mi = size.clone().negate();
  for (let i = 0; i < p2.count; i++)
    pt.fromBufferAttribute(p2, i), at.copy(pt).clamp(mi, size), pt.sub(at).normalize().multiplyScalar(0.022).add(at), pt.x += 3e-3 * sin2(34 * pt.y), pt.z += 34e-4 * cos2(27 * pt.y + 12 * pt.x), p2.setXYZ(i, ...pt.toArray());
  p2.needsUpdate = !0, shape3.computeVertexNormals(), base2.add(shape3, 0, 0, 0, 1, 1, 1, 13474937, m, null, tile5);
  let fold3 = [
    [0.052, -0.067, 0.42],
    [0.113, -0.068, 0.55],
    [0.131, -0.059, 0.85],
    [0.141, -0.038, 1.16],
    [0.144, 0.011, 1.04],
    [0.147, 0.038, 1.17],
    [0.138, 0.064, 1.26],
    [0.127, 0.072, 0.87],
    [0.053, 0.076, 0.96],
    [2e-3, 0.077, 1],
    [-0.029, 0.078, 1.1],
    [-0.047, 0.079, 1.22],
    [-0.051, 0.079, 0.6],
    [-0.053, 0.068, 0.39]
  ];
  function flap(a2, j, delta = 0) {
    let [y2, z, t] = fold3[j], h4 = 2 * a2 - 1, w2 = h4 * 0.172, edge4 = pow(abs(h4), 5), value = 45e-4 * sin2(w2 * 47) + 31e-4 * cos2(w2 * 85);
    return [
      w2,
      y2 + 0.018 * h4 * h4 * (j > 9 ? 1 : j > 7 ? 0.45 : 0) - 7e-3 * edge4 + value * 0.143,
      z + value * (j > 8 ? 0.389 : 0.115) + delta - 6e-3 * edge4,
      t * (1 - 0.09 * edge4)
    ];
  }
  bent(base2, m, tile5, 23, fold3.length - 1, (a2, b2, i, j) => flap(a2, j), 16774365);
  let seam4 = (a2, j, d2) => flap(a2, j, d2).slice(0, 3);
  for (let a2 of [6e-3, 0.994])
    join(close, fold3.map((q2, j) => seam4(a2, j, 0)), 191e-5, ink), join(close, fold3.map((q2, j) => seam4(a2, j, 64e-5)), 112e-5, leather);
  let rim7 = Array.from({ length: 26 }, (_, i) => seam4(i / 25, 12, 5e-4));
  join(close, rim7, 254e-5, ink);
  for (let k = 0; k < 47; k++) {
    let a2 = k / 47, b2 = a2 + 0.0131;
    close.rod(seam4(a2, 11, 11e-4), seam4(b2, 11, 11e-4), 56e-5, 13869686, null, 4);
  }
  for (let s of [-1, 1])
    join(close, [[-0.044, 0.109], [-0.047, -0.097], [-0.027, -0.125], [0.026, -0.128], [0.046, -0.095], [0.051, 0.101]].map(([z, y2]) => [s * 0.169, y2, z]), 238e-5, leather), join(close, [[-0.113, -0.024], [-0.067, -9e-3], [-0.029, -0.012], [0.02, 3e-3], [0.092, -0.012]].map(([y2, z]) => [s * 0.17, y2, z]), 21e-4, ink);
  let x = -0.063, y = 0.033;
  base2.box(x, y, 0.082, 0.158, 0.136, 6e-3, ink), close.box(x, y, 0.085, 0.157, 0.135, 2e-3, leather), close.plane(x, y, 0.0864, 0.143, 0.118, 15257525, paper3, null, rect([904, 1008, 624, 514], 1536));
  for (let s of [-1, 1])
    for (let k = 0; k < 18; k++)
      close.box(x + s * 0.075, y - 0.059 + 691e-5 * k, 0.08621, 7e-4, 43e-4, 6e-4, 15449218), close.box(x - 0.068 + 8e-3 * k, y + s * 0.063, 0.08621, 54e-4, 8e-4, 6e-4, 15449218);
  brasswork(close);
}
function satchel(back4, map, spec, news3) {
  let { leather: tile5 } = spec, m = basic(map, { side: T6.DoubleSide }), slip = basic(news3), flat4 = basic(null), base2 = new Batch(flat4), close = new Batch(flat4), frame4 = new T6.Group();
  back4.add(frame4), frame4.position.copy(back4.userData.origin).negate(), strap(base2, close, m, rect(tile5), spec.panels.find((p2) => p2[1][0] === "back")[4]);
  let body2 = new T6.Matrix4().makeTranslation(-0.114, 0.866, 0.236);
  base2.basis = close.basis = body2, pouch(base2, close, m, rect(tile5), slip), base2.flush(frame4, !1);
  let fittings = close.flush(frame4, !1);
  return (range) => {
    fittings.visible = range < 7.6;
  };
}

// grounding.js
import * as T7 from "three";

// footwork.js
var { sin: sin3, cos: cos3, acos, sqrt, hypot, atan2, PI: PI4, min, max } = Math;
function hinge(head, tail, dx, dy, fold3) {
  let a2 = tail.userData.rest, b2 = tail.children[0].userData.rest, L = hypot(a2.x, a2.y), l = hypot(b2.x, b2.y), bend3 = fold3 * acos(clamp((dx * dx + dy * dy - L * L - l * l) / (2 * L * l), -1, 1)), angle = atan2(dx, -dy) - atan2(l * sin3(bend3), L + l * cos3(bend3)), spring = atan2(a2.x, -a2.y), elbow2 = atan2(b2.x, -b2.y);
  return head.rotation.z = angle - spring, tail.rotation.z = bend3 + spring - elbow2, angle + bend3 - elbow2;
}
function level(x) {
  return Math.abs(x) > 6.5 ? 0.15 : 2e-3;
}
function shoe(n, key) {
  let k = Math.min(steps - 1, Math.floor(n)), u = n - k, flight = key === (k % 2 ? "l" : "r"), i = flight ? k + 1 : k, start = printAt(flight ? i - 2 : i), end = printAt(i), a2 = level(start), b2 = level(end), knee = sin3(PI4 * u) ** 2, land = i > 0 && i < steps ? 0.079 : 0, leave = i + 2 > steps || i < 0 ? 0 : 0.189, pitch3 = flight ? (i > 1 ? -0.189 : 0) + (0.189 * (i > 1 ? 1 : 0) + land) * smooth(0.23, 0.91, u) - 0.217 * knee : land * (1 - smooth(0, 0.19, u)) - leave * smooth(0.49, 1, u), y = flight ? a2 + (b2 - a2) * (a2 < b2 ? smooth(6e-3, i === 27 ? 0.285 : 0.51, u) : smooth(i === 3 ? 0.702 : 0.51, 0.98, u)) + 0.097 * knee : a2, step = flight ? smooth(0, 1, u) : 0, x = start + (end - start) * step, sole = pitch3 > 0 ? -0.068 : 0.196, ankle = 0.086, pivot = sole + 2e-3;
  return {
    x: x - 2e-3 + pivot * (1 - cos3(pitch3)) - ankle * sin3(pitch3),
    y: y + ankle * cos3(pitch3) - pivot * sin3(pitch3),
    pitch: pitch3,
    road: pitch3 < 0 ? x + 0.14 : x,
    base: level(x),
    lift: y - level(x),
    flight
  };
}
function legs(p2, c) {
  let n = c.foot, l = shoe(n, "l"), r2 = shoe(n, "r"), waiting = smooth(0.095, 0.969, c.pause);
  if (waiting > 0) for (let f of [r2, l]) {
    let curb = Math.max(level(f.x + 0.19), level(f.x - 0.06));
    f.y += (curb + 0.086 - f.y) * waiting, f.pitch *= 1 - waiting, f.lift *= 1 - waiting;
  }
  let live = smooth(0, 0.83, n) * smooth(steps, steps - 0.89, n) * (1 - waiting), weight = sin3(PI4 * n) * 0.017 * live;
  function limit(f) {
    return f.y + 6e-3 + sqrt(max(0, 0.812 ** 2 - (f.x - c.x) ** 2));
  }
  let high = min(limit(l), limit(r2)), dip = 6e-3 + 4e-3 * cos3(n * PI4 * 2) * live, belt = high - dip;
  p2.hip.position.set(0, belt, weight);
  for (let key of ["r", "l"]) {
    let f = key === "r" ? r2 : l, thigh = p2[key + "thigh"], shin = p2[key + "shin"], heel = p2[key + "heel"], q2 = hinge(thigh, shin, f.x - c.x, f.y - belt + 6e-3, -1);
    heel.rotation.z = f.pitch - q2;
  }
  return { l, r: r2, belt, live };
}
function stand(p2, sway) {
  p2.hip.position.set(0, 1.004, sway);
  for (let key of ["r", "l"]) {
    let thigh = p2[key + "thigh"], shin = p2[key + "shin"], heel = p2[key + "heel"], q2 = hinge(thigh, shin, key === "r" ? 0.052 : -0.052, -0.765, -1);
    heel.rotation.z = -q2;
  }
}
function reach(p2, key, X, Y, bend3, tilt, slack, spread) {
  let arm2 = p2[key + "arm"], fore = p2[key + "fore"], hand2 = p2[key + "hand"], shoulder = arm2.userData.rest, back4 = p2.back.position, u = X - back4.x, v = Y - p2.hip.position.y - back4.y, dx = u * cos3(bend3) + v * sin3(bend3) - shoulder.x, dy = v * cos3(bend3) - u * sin3(bend3) - shoulder.y, sign = key === "r" ? 1 : -1, rot2 = hinge(arm2, fore, dx, dy, 1);
  arm2.rotation.x = -sign * slack, hand2.rotation.z = tilt - rot2 - bend3, hand2.position.z = hand2.userData.rest.z + sign * spread;
}

// grounding.js
function contacts(root, figures, curb = !1) {
  let dot = new T7.MeshBasicMaterial({
    map: particle(),
    transparent: !0,
    opacity: 0.8,
    depthWrite: !1,
    color: 2299668
  }), pools = new T7.InstancedMesh(new T7.PlaneGeometry(1, 1), dot, 6);
  pools.frustumCulled = !1, pools.renderOrder = 3, root.add(pools);
  let cast = figures.map(({ mesh }) => {
    let floor2 = { value: 0.15 }, material = new T7.MeshBasicMaterial({
      color: 2299925,
      transparent: !0,
      opacity: 0.215,
      depthWrite: !0,
      depthFunc: T7.LessDepth
    });
    material.onBeforeCompile = (s) => {
      s.uniforms.floorAt = floor2, s.vertexShader = `uniform float floorAt;
` + s.vertexShader.replace("#include <project_vertex>", `
    vec4 pt=modelMatrix*vec4(transformed,1.);
    pt.xz+=vec2(.731,.538)*(pt.y-floorAt);
    pt.y=.006+.149*step(6.50,abs(pt.x));
    vec4 mvPosition=viewMatrix*pt;
    gl_Position=projectionMatrix*mvPosition;
   `);
    };
    let shape3 = new T7.SkinnedMesh(mesh.geometry, material);
    return shape3.morphTargetInfluences = mesh.morphTargetInfluences, shape3.bind(mesh.skeleton, mesh.bindMatrix), shape3.renderOrder = 1, shape3.boundingSphere = new T7.Sphere(new T7.Vector3(0.71, 0.08, 0.41), 1.85), mesh.add(shape3), { shape: shape3, floor: floor2 };
  }), anchor2 = new T7.Object3D();
  anchor2.rotation.x = -Math.PI / 2;
  function patch(i, x, z, w2, h4, gain) {
    anchor2.position.set(x, (curb ? 0 : level(x)) + 9e-3, z), anchor2.scale.set(w2 * gain, h4 * gain, 1), anchor2.updateMatrix(), pools.setMatrixAt(i, anchor2.matrix);
  }
  return (c, gait, fadeA, fadeB, nearA, nearB) => {
    cast[0].floor.value = curb ? 0.15 : 2e-3 + 0.148 * smooth(6.29, 6.77, Math.abs(c.x)), cast[0].shape.visible = fadeA > 0.78 && nearA, cast[1].shape.visible = fadeB > 0.78 && nearB;
    for (let [i, f] of [gait.l, gait.r].entries()) {
      let sign = i ? 1 : -1, touch = 1 - 0.68 * smooth(0.018, 0.13, f.lift);
      patch(i, f.x + 0.058, c.z + 0.098 * sign, 0.53, 0.221, touch * fadeA), curb ? patch(i + 2, c.counter - 0.027 - 8e-3 * sign, c.z - 0.067 * sign, 0.445, 0.183, fadeB) : patch(i + 2, c.counter - 0.064 + 0.052 * sign, c.z - 0.081 * sign, 0.47, 0.207, fadeB);
    }
    patch(4, c.x, c.z, 0.89, 0.53, fadeA), patch(5, c.counter, c.z, 0.81, 0.54, fadeB), pools.instanceMatrix.needsUpdate = !0;
  };
}

// reading.js
import * as T8 from "three";
var { sin: sin4, cos: cos4, sqrt: sqrt2, PI: PI5 } = Math, V = T8.Vector3, Q = T8.Quaternion, down = new V(0, -1, 0), forward = new V(1, 0, 0), up3 = new V(0, 1, 0), across = new V(0, 0, 1), elbow = new V(), to = new V(), forearm = new V(), wrist = new V(), pos2 = new V(), inverse = new Q(), sleeve = new Q(), turn2 = new Q(), tip = new Q(), give = new Q(), rise = (t, a2, b2, c, d2) => smooth(a2, b2, t) - smooth(c, d2, t), edge = 0.216, half = 0.552;
function reach2(b2, which, target, orientation) {
  let arm2 = b2[which + "arm"], fore = b2[which + "fore"], hand2 = b2[which + "hand"];
  inverse.copy(b2.back.quaternion).invert(), to.copy(target).sub(b2.back.userData.origin).applyQuaternion(inverse).sub(arm2.userData.rest);
  let l = -fore.userData.rest.y, r2 = -hand2.userData.rest.y, d2 = to.length(), u = Math.min(l, (l * l - r2 * r2 + d2 * d2) / (2 * d2));
  forearm.copy(to).multiplyScalar(1 / d2), elbow.set(-0.29, -1, which === "r" ? 0.287 : -0.287), elbow.addScaledVector(forearm, -elbow.dot(forearm)).normalize(), elbow.multiplyScalar(sqrt2(Math.max(0, l * l - u * u))).addScaledVector(forearm, u), forearm.copy(to).sub(elbow).normalize(), arm2.quaternion.setFromUnitVectors(down, elbow.normalize()), sleeve.setFromUnitVectors(down, forearm), fore.quaternion.copy(arm2.quaternion).invert().multiply(sleeve), hand2.quaternion.copy(sleeve).invert().multiply(inverse).multiply(orientation);
}
function readTogether(pair, page, time) {
  let t = time % 15.79, listen = rise(t, 3.47, 4.61, 7.16, 9.19), him = rise(t, 2.86, 3.82, 7.17, 8.24), her = rise(t, 4.18, 5.09, 8.47, 9.33), grief = rise(t, 3.96, 5.17, 9.63, 11.32), breathe = sin4(time * 1.81), ripple = sin4(time * 2.175), tilt = 0.56 - 0.124 * listen + 0.024 * ripple, high = 1.217 - 0.062 * listen + 5e-3 * breathe;
  page.position.set(-9e-3 * listen, high, 0), page.rotation.x = tilt - PI5 / 2, page.morphTargetInfluences && (page.morphTargetInfluences[0] = 0.64 * listen + 0.219 * breathe - 0.08 * ripple, page.morphTargetInfluences[1] = smooth(0.245, 0.922, grief)), pair[1].mesh.morphTargetInfluences && (pair[1].mesh.morphTargetInfluences[0] = smooth(0.283, 0.957, grief));
  for (let i = 0; i < 2; i++) {
    let b2 = pair[i].pivot, a2 = i ? -1 : 1, meeting = i ? her : him, bow = -(i ? 0.117 : 0.121) + 0.089 * meeting + 7e-3 * sin4(time * 1.417 + i * 3), gaze = sin4(time * 1.289 + i);
    b2.back.rotation.z = bow, b2.head.rotation.set(
      0.033 * gaze - 0.052 * meeting,
      0.06 * sin4(time * 0.984) + 0.072 * a2 * (1 - meeting),
      (i ? -0.527 : -0.669) + (i ? 0.602 : 0.539) * meeting + 0.019 * gaze - bow
    );
    let blink = (time + (i ? 3.13 : 1.07)) % (i ? 4.537 : 5.208);
    pair[i].lid.value = rise(blink, 0, 0.078, 0.117, 0.227);
    let q2 = i ? 0.865 : 1;
    for (let which of ["r", "l"]) {
      let z = which === "r" ? 0.106 : -0.106;
      if (turn2.setFromAxisAngle(forward, tilt * a2), wrist.set(-0.109 * q2, -9e-3 * q2, z).applyQuaternion(turn2), wrist.x += half - edge + page.position.x * a2, wrist.y += high, i === 1 && which === "l" && grief > 0) {
        let slide3 = smooth(0, 0.207, grief), gather = smooth(0.192, 0.983, grief), swing = 4 * gather * (1 - gather);
        wrist.x -= 0.066 * slide3;
        let rest2 = b2.back.userData.origin;
        pos2.set(0.14992, 1.216 + 12e-4 * breathe, -0.069), pos2.sub(rest2).applyQuaternion(b2.back.quaternion).add(rest2), wrist.lerp(pos2, gather), wrist.x += 0.014 * swing, wrist.z -= 0.085 * swing, give.setFromAxisAngle(across, 2.095 + 9e-3 * breathe), tip.setFromAxisAngle(up3, -0.581), give.multiply(tip).premultiply(b2.back.quaternion), turn2.slerp(give, gather);
      }
      reach2(b2, which, wrist, turn2);
    }
  }
}

// post.js
function ledger(map) {
  let p2 = [], uv = [], colors = [], indices = [], fold3 = [], release = [];
  for (let side3 = 0; side3 < 4; side3++) {
    let n = side3 < 2 ? 44 : 18, m = side3 < 2 ? 20 : 10, start = p2.length / 3;
    for (let j = 0; j <= m; j++) {
      let v = j / m;
      for (let i = 0; i <= n; i++) {
        let u = i / n, x = (u - 0.5) * 0.432, y = (0.5 - v) * 0.346, k = 0.156 - Math.abs(x), crease = 31e-4 * Math.exp(-Math.abs(x) * 214), waviness = Math.sin(19 * x + 4 * v) * Math.sin(26 * y + 3 * u + 0.67), outside = smooth(0.126, 0.175, Math.abs(y)), arch2 = smooth(0, 0.149, k), sag = 1 - 0.35 * v, z = -(0.031 * arch2 * sag - crease + 3e-3 * waviness * smooth(0, 0.061, k)) + (4e-3 * waviness + 0.011 * u * v) * outside - 13e-4 * side3, px = x + side3 * 52e-5 + y * 67e-4 * side3, py = y - 42e-5 * side3;
        p2.push(px, py, z), fold3.push(0, 0, arch2 * (0.012 - 0.021 * v) + 56e-4 * outside * waviness);
        let fell = smooth(0.033, 0.247, x) * smooth(0.23, 1, v);
        release.push(-4e-3 * fell, 8e-3 * fell, -0.061 * fell);
        let back4 = side3 % 2, s = back4 ? 0.03 + (1 - u) * 2.94 % 1 * 0.291 : u, t = back4 ? 0.556 + 0.37 * v : v;
        uv.push((9 + 1223 * s) / 1536, 1 - (9 + 980 * t) / 1536);
        let tone = (1 - 0.096 * side3) * (1 - 0.143 * smooth(0.023, 0, Math.abs(x)) - 0.059 * outside - 0.12 * smooth(0.146, 0.046, k) * smooth(-0.059, 0.062, k) + 0.047 * waviness * arch2);
        if (colors.push(tone, tone * 0.996, tone * 0.954), i === 0 || j === 0) continue;
        let d2 = start + j * (n + 1) + i, b2 = d2 - n - 1;
        back4 ? indices.push(b2 - 1, b2, d2 - 1, d2 - 1, b2, d2) : indices.push(b2 - 1, d2 - 1, b2, d2 - 1, d2, b2);
      }
    }
  }
  let shape3 = new T9.BufferGeometry();
  for (let [name, a2, s] of [["position", p2, 3], ["uv", uv, 2], ["color", colors, 3]])
    shape3.setAttribute(name, new T9.Float32BufferAttribute(a2, s));
  return shape3.setIndex(indices), shape3.morphTargetsRelative = !0, shape3.morphAttributes.position = [fold3, release].map((b2) => new T9.Float32BufferAttribute(b2, 3)), new T9.Mesh(shape3, new T9.MeshBasicMaterial({ map, vertexColors: !0 }));
}
async function readers() {
  let [patterns, map] = await Promise.all([
    fetch("edition.json").then((r2) => r2.json()),
    texture("scene/edition.webp", !1, 5)
  ]);
  return async (scene, news3, breathe) => {
    let pair = [];
    for (let spec of patterns)
      pair.push(garment(spec, map)), await breathe();
    let root = new T9.Group(), page = ledger(news3), blouse = clothShade(pair[1].mesh.material, patterns[1]), press2 = paperShade(page.material);
    root.add(pair[0].mesh, pair[1].mesh, page), root.position.set(9.425, 0.15, -58.115), root.rotation.y = -0.825, scene.add(root), pair[0].mesh.position.x = -0.552, pair[1].mesh.position.x = 0.552, pair[1].mesh.rotation.y = Math.PI;
    let bag = satchel(pair[0].pivot.back, map, patterns[0], news3), ground = contacts(root, pair, !0), marks3 = { x: -0.552, counter: 0.552, z: 0 }, feet = { l: { lift: 0, x: -0.524 }, r: { lift: 0, x: -0.552 } }, p2 = new T9.Vector3(), age = 0, last = 0;
    function update(t, heals, camera, reduce, take) {
      let delta = Math.max(t - last, 0);
      last = t, reduce || (age += delta * smooth(0.025, 0.93, heals[3]));
      let eye = camera.position;
      p2.copy(eye).sub(root.position).applyAxisAngle(T9.Object3D.DEFAULT_UP, 0.825);
      let range = Math.hypot(p2.x, p2.z);
      if (root.visible = range < 70, !root.visible) return;
      readTogether(pair, page, take ?? age), press2.value = page.morphTargetInfluences[1], blouse.value = smooth(0.87, 0.998, pair[1].mesh.morphTargetInfluences[0]), bag(range * Math.min(1, camera.fov / 63));
      let focus = 8.62 * Math.min(2.48, 63 / camera.fov), fades = [];
      for (let player of pair) {
        let d2 = Math.hypot(p2.x - player.mesh.position.x, p2.z), clear = take != null || d2 > 0.237;
        player.mesh.visible = clear, player.resolution(d2 < focus), fades.push(clear ? 1 : 0);
      }
      ground(marks3, feet, ...fades, range < 23, range < 23);
    }
    return { root, pair, page, update };
  };
}

// exchange.js
import * as T11 from "three";

// parcel.js
import * as T10 from "three";
function prints(tags, map) {
  let root = new T10.Group(), board3 = new Batch(basic(null)), paper3 = basic(map), H = 0.074, W = 0.354, D = 0.227, X = 0.5 * D, Z = W * 0.5, cover = 11499588, cord = 15257240, binding = 1456456, gold4 = 15846025, occlusion = 6701606, P = Math.PI / 2;
  function crop(k) {
    let [x2, y, w2, h4] = tags[k];
    return [(x2 + 0.5) / 2048, 1 - (y + h4 - 0.5) / 2048, (w2 - 1) / 2048, (h4 - 1) / 2048];
  }
  board3.box(0, 0.012, 0, D - 4e-3, 0.024, W - 4e-3, 8804395), board3.box(0, 0.025, 0, D, 6e-3, W, occlusion), board3.box(0, (H + 0.027) / 2, 0, D, H - 0.027, W, cover), board3.plane(0, H + 35e-5, 0, W, D, 16777215, paper3, [-P, P, 0, "YXZ"], crop("top"));
  for (let s of [-1, 1])
    board3.plane(s * (X + 21e-5), 0.037, 0, W, H - 8e-4, 16777215, paper3, [0, P * s, 0], crop("side")), board3.plane(0, 0.037, s * (Z + 3e-4), D, H - 5e-4, 16777215, paper3, [0, s === 1 ? 0 : Math.PI, 0], crop("end")), board3.box(s * (X - 9e-4), 0.027, 0, 3e-3, 36e-4, W, occlusion), board3.box(s * X, 0.01, 0, 2e-3, 3e-3, W, binding), board3.box(0, 0.029, s * Z, D, 3e-3, 2e-3, binding), board3.box(0, 6e-3, s * Z, D, 17e-4, 1e-3, gold4), board3.box(s * (X - 16e-4), 0.0736, 0, 15e-4, 14e-4, W, 13802584), board3.box(0, 0.0735, s * (Z - 12e-4), D, 16e-4, 1e-3, binding);
  let x = 0.05 * D, z = -0.137 * W;
  for (let y of [-14e-4, H + 2e-3])
    board3.rod([-X - 1e-3, y, z], [X + 1e-3, y, z], 198e-5, cord), board3.rod([x, y, -Z - 2e-3], [x, y, Z + 2e-3], 194e-5, cord);
  for (let s of [-1, 1])
    board3.rod([s * (X + 1e-3), -1e-3, z], [s * (X + 1e-3), H + 2e-3, z], 193e-5, cord), board3.rod([x, -1e-3, s * (Z + 1e-3)], [x, H + 2e-3, s * (Z + 1e-3)], 193e-5, cord);
  board3.flush(root, !1);
  let stitch2 = new Batch(basic(null));
  function tie(points2, n, thickness = 186e-5) {
    let path = new T10.CatmullRomCurve3(points2.map(([i, j, k]) => new T10.Vector3(x + i * 1e-3, H + j * 1e-3, z + k * 1e-3)));
    stitch2.add(new T10.TubeGeometry(path, n, thickness, 6, !1), 0, 0, 0, 1, 1, 1, 15058323);
    for (let i = 0; i < n; i += 2) {
      let a2 = path.getPoint(i / n), b2 = path.getPoint((i + 0.21) / n);
      stitch2.rod(a2.toArray(), b2.toArray(), thickness + 11e-5, 10174516, null, 6);
    }
  }
  tie([[0, 4, 0], [-1, 8, 12], [-5, 11, 24], [-1, 10, 39], [4, 7, 31], [2, 7, 14], [1, 7, 1]], 32), tie([[-2, 4, 2], [5, 8, -8], [7, 9, -21], [3, 8, -32], [0, 6, -29], [-2, 7, -21], [-3, 6, 0]], 34), tie([[2, 8, 0], [-18, 5, 4], [-44, 2, 9], [-61, 3, 6]], 12), tie([[0, 6, -2], [23, 3, -6], [47, 3, -9], [68, 3, -4]], 17), tie([[-6, 3, 1], [-6, 8, 0], [0, 12, -1], [5, 10, -2], [6, 3, -4]], 13, 35e-4);
  for (let [u, v] of [[0, 1], [1, 0]]) {
    let ext = u ? X : Z;
    for (let d2 = -ext + 2e-3; d2 < ext - 3e-3; d2 += 74e-4) {
      let a2 = u ? d2 : x, b2 = v ? d2 : z;
      stitch2.rod([a2, H + 2e-3, b2], [a2 + u * 18e-4, H + 2e-3, b2 + v * 18e-4], 2035e-6, 10764857, null, 6);
    }
  }
  let knot = stitch2.flush(root, !1);
  return { root, knot };
}

// exchange.js
var { sin: sin5, cos: cos5, PI: PI6, hypot: hypot2 } = Math, mix = (a2, b2, k) => a2 + (b2 - a2) * k, pulse = (t, a2, b2, c, d2) => smooth(a2, b2, t) - smooth(c, d2, t);
function pose(pair, parcel2, c) {
  let [a2, b2] = pair.map((actor) => actor.pivot), n = c.foot, t = c.at, s = c.stir, gait = legs(a2, c), march = gait.live;
  for (let [i, player] of pair.entries()) {
    let tick = (s + (i ? 1.165 : 2.551)) % (i ? 9.667 : 11.938), u = tick - (tick > 5.3 ? i ? 6.104 : 6.796 : 1.647);
    player.lid.value = pulse(u, 0, 0.064, 0.103, 0.192);
  }
  stand(b2, 6e-3 * sin5(s * 1.234));
  let turn7 = sin5(n * PI6) * march, quiet = sin5(s * 2.41), raise = smooth(steps - 4.77, steps - 0.05, n), give2 = smooth(0.03, 1.09, t), claim = smooth(0.89, 1.67, t), release = smooth(1.03, 1.75, t), rest2 = smooth(1.55, 2.76, t), pull = smooth(1.54, 2.64, t), nod = pulse(t, 2.44, 2.99, 3.26, 3.79), lean = pulse(t, 0.09, 0.98, 1.39, 2.58), returnNod = pulse(t, 2.96, 3.47, 3.51, 4.21), glance = pulse(n, 0, 1.82, 3.46, 5.51), traffic = pulse(n, 7.22, 9.08, 10.62, 13.31), watch = smooth(steps - 2, steps, n) - smooth(1.6, 2.31, t), bow = -0.028 - 0.029 * march - 0.092 * lean + 6e-3 * quiet, tip2 = -0.013 - 0.053 * raise + 0.069 * pull + 0.01 * sin5(s * 1.89);
  a2.back.rotation.set(-turn7 * 0.022, 0, bow), a2.head.rotation.set(
    0.019 * quiet,
    0.504 * glance - 0.44 * traffic + 0.041 * turn7 + 0.065 * sin5(s * 1.43),
    -0.077 - 0.283 * watch - 0.151 * nod - 0.028 * cos5(2 * n * PI6) * march + 0.014 * quiet - bow
  ), b2.back.rotation.z = tip2, b2.head.rotation.set(
    -0.015 * sin5(s * 1.391),
    0.087 * sin5(s * 1.132) + 0.153 * (1 - raise),
    0.015 - 0.362 * watch - 0.157 * returnNod + 0.035 * quiet - tip2
  );
  let center2 = c.x + 0.39 + 0.042 * give2 + 0.078 * pull, high = mix(gait.belt + 0.19 + 0.012 * quiet, 1.289, give2) + 0.069 * claim + 4e-3 * sin5(s * 2.13) * pull;
  parcel2.position.set(center2, high, c.z + mix(a2.hip.position.z * 0.42, -b2.hip.position.z, pull)), parcel2.rotation.set(0.016 * turn7, 0, 0.012 * quiet * (1 - give2) + 0.051 * pull);
  let ready = smooth(steps - 6.3, steps - 1.53, n), meet = smooth(steps - 1.8, steps, n);
  for (let key of ["r", "l"]) {
    let r2 = key === "r" ? 1 : -1, x = center2 - c.x - 0.08, y = high - 0.028, after = x - 0.164 * release - 0.191 * rest2, down2 = y - 0.118 * release - 0.282 * rest2, brim = r2 > 0 ? pulse(t, 2.191, 2.994, 3.292, 4.22) : 0, fold3 = r2 > 0 ? pulse(t, 2.065, 2.785, 3.487, 4.192) : 0, curve2 = 4 * brim * (1 - brim);
    r2 > 0 && (pair[0].mesh.morphTargetInfluences[0] = fold3), reach(
      a2,
      key,
      mix(after + 0.021 * r2 * rest2, 0.224, brim) + 0.048 * curve2,
      mix(down2, 1.659, brim),
      bow,
      mix(-1.294 * rest2, 1.427, fold3),
      rest2 * (r2 > 0 ? 0.345 : 0.225) * (1 - brim),
      -0.022 * raise * (1 - rest2) - 0.011 * brim
    );
    let wait = 0.044 + r2 * 9e-3 + 0.015 * quiet, bx = mix(wait, 0.214, ready), by = mix(1.002 + r2 * 9e-3 + 7e-3 * quiet, 1.206, ready), left = Math.min(0.322, c.counter - center2 - 0.072), lift = smooth(0.42, 0.957, t);
    reach(
      b2,
      key,
      mix(bx, left, meet),
      mix(by, high - 0.022 + 31e-4 * pull - 0.085 * (1 - lift), meet),
      tip2,
      -1.531 * (1 - ready) - 0.051 * pull,
      0.176 * (1 - ready),
      0.028 * ready - 0.021 * pull
    );
  }
  return gait;
}
async function portraits() {
  let [patterns, map] = await Promise.all([
    fetch("frocks.json").then((r2) => r2.json()),
    texture("scene/relay.webp", !1, 5)
  ]);
  return async (scene, breathe) => {
    let pair = [];
    for (let spec of patterns)
      pair.push(garment(spec, map)), await breathe();
    let root = new T11.Group(), parcel2 = prints(patterns[0].parcel, map);
    root.add(pair[0].mesh, pair[1].mesh, parcel2.root), scene.add(root), pair[1].mesh.rotation.y = Math.PI;
    let contact3 = contacts(root, pair);
    function update(c, camera, look2) {
      let { x, z, counter: counter3 } = c;
      pair[0].mesh.position.set(x, 0, z), pair[1].mesh.position.set(counter3, 0, z);
      let eye = camera.position, dz = z - eye.z, a2 = hypot2(eye.x - x, dz), b2 = hypot2(eye.x - counter3, dz), near = Math.min(a2, b2);
      root.visible = near < 67;
      let target = (d2) => look2.x * (d2 - eye.x) + look2.z * dz, range = Math.min(target(x) > -0.2 * a2 ? a2 : 1 / 0, target(counter3) > -0.2 * b2 ? b2 : 1 / 0);
      if (visible(map, range), !root.visible) return;
      let gait = pose(pair, parcel2.root, c), reach3 = 8.1 * Math.min(2.1, 63 / camera.fov), sun = 0.671 + 0.395 * smooth(-4.49, 1.62, x);
      pair[0].mesh.material.color.setScalar(sun), pair[1].mesh.material.color.setScalar(1.035), pair[0].resolution(a2 < reach3), pair[1].resolution(b2 < reach3), parcel2.knot.visible = near < reach3 * 0.68, contact3(c, gait, 1, 1, a2 < 24, b2 < 24);
    }
    return { root, update, pair, parcel: parcel2 };
  };
}

// traffic-riders.js
import * as T25 from "three";

// carnations.js
import * as T12 from "three";
var crepe = new T12.MeshLambertMaterial({ side: T12.DoubleSide, vertexColors: !0 });
crepe.onBeforeCompile = (s) => {
  s.vertexShader = `varying vec2 crease;
` + s.vertexShader.replace(
    "#include <begin_vertex>",
    `#include <begin_vertex>
 crease=uv;`
  ), s.fragmentShader = `varying vec2 crease;
` + s.fragmentShader.replace("#include <map_fragment>", `
  #ifdef USE_MAP
   vec2 petal=vec2(.018+1.846*clamp(crease.x,0.,.52),.514+.466*clamp(crease.y,0.,1.));
   vec3 fibre=texture2D(map,petal).rgb;
   diffuseColor.rgb*=clamp(fibre*1.64,.43,1.49);
  #endif
 `).replace("#include <opaque_fragment>", `
  vec3 leafN=normalize((vec4(normal,0.)*viewMatrix).xyz);
  float edge=smoothstep(.82,.99,crease.y);
  float ao=pow(clamp(crease.y,.021,1.),1.55);
  float lit=dot(leafN,normalize(vec3(.71,.52,-.26)))*.5+.5;
  float rib=.5+.5*cos(crease.x*112.+crease.y*4.);
  vec3 tint=diffuseColor.rgb;
  outgoingLight*=.12+.57*ao;
  outgoingLight+=tint*(.94*lit*lit+.19*rib)*ao;
  outgoingLight+=sqrt(tint)*(.27*edge*lit+.018*ao);
  outgoingLight*=vec3(1.,.72,.67)+vec3(0.,.28,.33)*ao;
  #include <opaque_fragment>`);
};
var foliage = 3430449;
function fringe(whorls, seed) {
  let rand = random(54 + seed), p2 = [], ix = [], uv = [], outline = [];
  for (let i = 0; i < whorls; i++) {
    let t = (i + 0.25) / whorls, lobes = 4 + i * 2, N = lobes * (whorls === 4 ? 8 : 6), skip = p2.length / 3;
    if (i === 0 || i === whorls - 1) {
      let sides = i === 0 ? 6 : lobes * 2;
      for (let j = 0; j < sides; j++) {
        let a2 = skip + 3 * Math.round(j * N / sides), b2 = skip + 3 * Math.round((j + 1) * N / sides);
        outline.push(a2, b2, b2 + 2, a2, b2 + 2, a2 + 2);
      }
    }
    let theta = seed * 0.11 + i * 0.85;
    for (let j = 0; j <= N; j++) {
      let u = j % N / N, turn7 = u * Math.PI * 2 + theta, fold3 = 0.5 + 0.5 * Math.sin((turn7 - theta) * lobes), kink = Math.sin(31 * turn7) * 0.027, tooth = rand() * 0.136;
      for (let k of [0, 1, 2]) {
        let v = k * 0.5, curl2 = 0.045 * Math.sin(19 * turn7) + 0.029 * Math.sin(37 * turn7) + tooth, d2 = (0.122 + 0.96 * t) * (0.42 + 0.775 * v) + (0.12 * fold3 + kink + curl2 * 0.68) * v, y = v * (0.88 - 0.5 * t * t + 0.239 * fold3 + curl2) + (1 - v) * (-0.48 + 0.1 * t);
        uv.push(u, v * (0.87 + 0.12 * fold3) + 0.056 * t);
        let a2 = turn7 + 0.24 * v + v * 0.12 * fold3;
        p2.push(d2 * Math.sin(a2), y, d2 * Math.cos(a2));
        let a0 = skip + 3 * j + k;
        j > 0 && k > 0 && ix.push(a0 - 4, a0 - 1, a0, a0 - 4, a0, a0 - 3);
      }
    }
  }
  let g = new T12.BufferGeometry();
  return g.setAttribute("position", new T12.Float32BufferAttribute(p2, 3)), g.setAttribute("uv", new T12.Float32BufferAttribute(uv, 2)), g.userData.pencil = outline, g.setIndex(ix), g.computeVertexNormals(), g;
}
var crowns = [fringe(4, 1), fringe(3, 2), fringe(3, 3), dianthus(473), dianthus(636)], calyx = new T12.ConeGeometry(0.48, 0.81, 7, 1, !0), leaf = new T12.SphereGeometry(1, 5, 3);
function petals(map = null) {
  let paper3 = crepe.clone();
  return paper3.map = map, paper3.onBeforeCompile = crepe.onBeforeCompile, paper3;
}
function stem(b2, from, to2, r2, color, turn7 = 0, type = 0, paper3 = crepe) {
  let [x, y, z] = to2;
  b2.rod(from, to2, 21e-4, foliage, null, 5);
  for (let j = 0; j < 3; j++) {
    let k = 0.79 - 0.122 * j, x02 = from[0] * (1 - k) + x * k, y0 = from[1] * (1 - k) + y * k, z02 = from[2] * (1 - k) + z * k, a2 = turn7 * 2.8 + j * 2.46, s = Math.sin(a2), c = Math.cos(a2);
    b2.add(leaf, x02 + c * 0.018, y0 + 0.026, z02 - s * 0.018, 54e-4, 0.034, 2e-3, j % 2 ? 4747590 : 5798216, null, [0, a2, -0.62, "YXZ"]);
  }
  b2.add(calyx, x, y - r2 * 0.45, z, r2, r2, r2, 4744502, null, [Math.PI, turn7, 0]);
  let rot2 = [0.39 * Math.sin(12 * turn7) + 0.28, turn7, -0.51 * Math.sin(turn7 * 3.7), "YXZ"];
  b2.add(crowns[type], x, y, z, r2, r2, r2, color, paper3, rot2), b2.add(leaf, x, y + 0.68 * r2, z, 0.237 * r2, 0.36 * r2, 0.237 * r2, color, paper3, rot2);
}
function dianthus(seed) {
  let r2 = random(seed), p2 = [], uv = [], dye = [], ix = [], soft = [], { sin: sin24, cos: cos20, PI: PI21 } = Math, offset = 0;
  for (let [amount, root, span, height2, arc] of [
    [6, 0.47, 1, 0.54, 1.39],
    [6, 0.28, 0.81, 0.763, 1.57],
    [5, 0.18, 0.54, 0.916, 1.5],
    [4, 0.071, 0.313, 1.03, 2.05],
    [2, 0, 0.142, 1.12, 3.38]
  ]) {
    offset += 1.453;
    for (let k = 0; k < amount; k++) {
      let at = k * PI21 * 2 / amount + offset + 0.232 * r2(), begin = p2.length / 3, shade2 = 0.79 + 0.3 * r2(), lean = 0.5 - r2(), h4 = height2 - 0.05 + 0.122 * r2(), wing = span * (0.917 + 0.12 * r2()), curl2 = 0.813 + 0.39 * r2(), n = 12;
      for (let j = 0; j <= 3; j++) {
        let t = [0, 0.49, 0.854, 1][j];
        for (let l = 0; l <= n; l++) {
          let u = 2 * l / n - 1, a2 = at + arc * u * (0.18 + 0.38 * t) + t * 0.31, notch = (l % 2 === 0 ? 4e-3 : 0.057) + r2() * 0.047, vein = 0.039 * sin24(9 * u + at + 0.42 * t) + 0.028 * cos20(u * 16 - at), flare = 0.974 - 0.267 * u * u + 0.27 * lean * u, bend3 = t * t * curl2, d2 = root * (1 - t) + wing * t * (0.18 + 0.966 * bend3) * flare + t * (vein * 1.6 + 0.081 * sin24(3 * u + at)) + 0.012, y = -0.342 + (h4 + 0.342) * Math.sin(1.52 * t) + t * (vein * 1.54 - 0.126 * u * u + 0.12 * lean * u + 0.056 * sin24(4 * u + 0.5 * at)) - (j === 3 ? notch : 0);
          if (p2.push(sin24(a2) * d2, y, cos20(a2) * d2), uv.push((u + 1) * 0.26, t * (0.96 + 0.041 * sin24(at)) + (j === 3 ? 0.041 : 0)), dye.push(shade2 * (j === 3 ? 1.159 : j === 2 ? 1.07 : 0.827) * (1 + 0.091 * sin24(l * 2.13 + at))), j && l) {
            let a3 = p2.length / 3 - 1;
            ix.push(a3 - n - 2, a3 - n - 1, a3, a3 - n - 2, a3, a3 - 1);
          }
        }
      }
      for (let j = 0; j < n; j += 3) {
        let a2 = begin + j, b2 = a2 + 3 * (n + 1);
        soft.push(a2, a2 + 3, b2, b2, a2 + 3, b2 + 3);
      }
    }
  }
  let g = new T12.BufferGeometry();
  for (let [name, data, size] of [["position", p2, 3], ["uv", uv, 2], ["dye", dye, 1]])
    g.setAttribute(name, new T12.Float32BufferAttribute(data, size));
  return g.userData.pencil = soft, g.setIndex(ix), g.computeVertexNormals(), g;
}

// saloon.js
import * as T21 from "three";

// tram-trim.js
import * as T20 from "three";

// tram-canopy.js
import * as T17 from "three";

// tram-console.js
import * as T16 from "three";

// joy.js
import "three";
var { abs: abs2, cos: cos6, sin: sin6, PI: PI7 } = Math, blue = 2908307;
function lost(b2, paper3) {
  function place(g, c, m, uv = wool) {
    b2.add(g, -0.039, 1.6466, -5.784, 1e-3, 1e-3, 1e-3, c, m, null, uv);
  }
  function hull(u, v, s, puff = 0) {
    let t = abs2(u), a2 = t * t, w2 = u * (78 + 55 * v), lift = v * (41 + 22 * a2) + 1.37 * sin6(4 * u) * v, d2 = (13 + 26 * v) * (1 - t) + 6 * (1 - v) * Math.sin(t * PI7);
    return [w2, lift, s * (d2 + puff + 0.7 * v * sin6(8 * u)), 0.66 + 0.31 * v + 0.09 * u - 0.121 * Math.pow(t, 7)];
  }
  for (let [W, D, H, c] of [[0.127, 0.041, 7e-4, 6901817], [0.107, 0.029, 11e-4, 4666147], [0.085, 0.021, 14e-4, 3154202]]) {
    let g = grid2(26, 1, (u, v) => {
      let a2 = u * PI7 * 2;
      return [v * W * cos6(a2), H, v * D * sin6(a2) * (1 - 0.48 * abs2(cos6(a2))), 0.761];
    });
    b2.add(g, -0.039, 1.6466 - 5e-4, -5.784, 1, 1, 1, c, null, null, wood);
  }
  for (let s of [-1, 1]) {
    for (let j of [-1, 1]) {
      let wing = grid2(14, 6, (u, v) => {
        let X = j * u * (1 - v), Y = v * (106 - 7 * (s === 1 ? 1 : 0)) + 4 + 7 * u * (1 - v);
        return [X * 66 + 2 * v, Y, s * (1.6 + 11.5 * (1 - u)) * (1 - v) - 3 * v, 0.516 + 0.55 * v + 0.163 * u];
      }), ink8 = j * s === 1;
      place(
        wing,
        ink8 ? 16512231 : 14471351,
        ink8 ? paper3 : null,
        ink8 ? [0.087, 0.125, 0.289, 0.343] : wool
      );
    }
    place(grid2(24, 9, (u, v) => hull(2 * u - 1, v, s)), s < 0 ? 14998983 : 16773579), place(grid2(24, 1, (u, v) => hull(2 * u - 1, 0.971 + 0.029 * v, s, 0.55)), 15062966), place(grid2(24, 2, (u, v) => hull(2 * u - 1, 0.778 + 0.084 * v, s, 0.58)), blue), place(grid2(24, 1, (u, v) => hull(2 * u - 1, 0.683 + 0.021 * v, s, 0.48)), 2246003), place(grid2(24, 6, (u, v) => hull(2 * u - 1, v, s, -1.2)), 10586481, paper3, [0.063, 0.335, 0.294, 0.048]);
    let corner2 = grid2(12, 4, (u, v) => {
      let q2 = -u - v * (1 - u);
      return hull(q2, v, s, 1.12);
    });
    place(corner2, 16774367, paper3, [0.083, 0.211, 0.254, 0.141]);
  }
  function ink7(pts) {
    let last;
    for (let [u, v] of pts) {
      let [a2, d2, c] = hull(u, v + 0.061, 1, 1.01), p2 = [-0.039 + a2 / 1e3, 1.6466 + d2 / 1e3, -5.784 + c / 1e3];
      last && b2.rod(last, p2, 127e-5, 2178913, null, 7), last = p2;
    }
  }
  ink7([[0.285, 0.526], [0.34, 0.514], [0.411, 0.502]]), ink7([[0.341, 0.513], [0.362, 0.288], [0.365, 0.226], [0.341, 0.171], [0.31, 0.146], [0.239, 0.166], [0.206, 0.213], [0.194, 0.265]]), ink7([
    [0.545, 0.489],
    [0.481, 0.473],
    [0.456, 0.412],
    [0.473, 0.25],
    [0.52, 0.177],
    [0.584, 0.164],
    [0.626, 0.207],
    [0.621, 0.326],
    [0.589, 0.442],
    [0.545, 0.489]
  ]), ink7([[0.641, 0.484], [0.738, 0.332], [0.768, 0.476]]), ink7([[0.738, 0.332], [0.799, 0.164]]);
}

// tram-keepsakes.js
import * as T15 from "three";

// folded-news.js
import * as T14 from "three";
var { cos: cos7, sin: sin7, abs: abs3, exp } = Math, center = 1.268, palmY = 115;
function news(X, V2) {
  let a2 = X / 364, edge4 = abs3(a2) * 2, upper = smooth(0.52, 1, V2), corner2 = Math.pow(edge4, 5) * (7 * sin7(V2 * 8.6 + X * 0.01) + 14 * upper), nip = exp(-Math.pow((V2 - 0.42) * 6, 2)) * Math.pow(edge4, 4), crease = 4.3 * (1 - exp(-abs3(X) * 0.12)), z = 397 + 89 * a2 + 18 * V2 + 44 * cos7(a2 * PI2) + corner2 + 7 * sin7(V2 * PI2) - crease - 3 * nip;
  return [286 * V2 + 48 * a2 * a2 - 11 * a2 - 5 * cos7(a2 * PI2) * upper + 1.4 * sin7(8 * V2 + X * 0.04) * nip, z];
}
function morning(b2, plate2, x, z, sleeve4, notices) {
  x -= 0.025;
  for (let i = 0; i < 3; i++) {
    let leaf5 = grid2(i !== 1 ? 36 : 24, i !== 1 ? 22 : 14, (u, v) => {
      let X = (u - 0.5) * (364 + i * 2.4), [y, d2] = news(X, v), n = abs3(X), thumb = Math.hypot((n - 156) / 31, (y - 139) / 17), root = Math.hypot((n - 185) / 23, (y - 120) / 38), penumbra2 = 1 - 0.34 * (1 - smooth(0.51, 1.58, thumb)) - 0.29 * (1 - smooth(0.37, 1.34, root)), weight = 1 - 0.174 * exp(-n * 0.22) + 0.055 * sin7(X * 0.039) * (v + 0.5), tint2 = (0.733 + 0.257 * v - 0.092 * X / 182) * weight * penumbra2;
      return i === 2 ? [X, y + 4, d2 - 4.85, tint2 * 1.074, 1 - u, v] : [X, y + 2 * i, d2 - 2.42 * i, tint2, v, 1 - u];
    });
    b2.add(
      leaf5,
      x,
      center,
      z,
      1e-3,
      1e-3,
      1e-3,
      i === 2 ? 16774110 : i ? 14005907 : 15655887,
      i === 2 ? notices : i ? null : plate2,
      null,
      i === 2 ? [2e-3, 2e-3, 0.996, 0.996] : i ? wool : [1441 / 1920, 481 / 1080, 478 / 1920, 596 / 1080]
    );
  }
  for (let s of [-1, 1]) {
    let q2 = x + 0.182 * s, r2 = z + 1e-3 * news(s * 182, 0.35)[1];
    sleeve4(b2, x + 0.025, z, s, r2 + 0.016, q2), grasp(b2, x, z, s);
  }
}
function grasp(b2, x, z, s) {
  let X = (t) => s * (182 - t), base2 = news(X(0), 0.35)[1], up6 = s < 0 ? -4 : 6, dir = -s;
  function at(u, y, d2) {
    let Y = palmY + y + up6, V2 = (Y - 12 + s * 5.5) / 286, sheet = news(X(Math.max(0, u)), V2)[1], pressed = smooth(-14, 14, u);
    return new T14.Vector3(X(u), Y, d2 + base2 + pressed * (sheet - base2));
  }
  let flesh = 10048821;
  function bend3(profile, n, color, axis2 = [0, 1, 0]) {
    let hub2 = profile.map((a2) => at(...a2)), ref = new T14.Vector3(...axis2), rows3 = profile.map((r2, i) => {
      let tangent = hub2[Math.min(i + 1, hub2.length - 1)].clone().sub(hub2[Math.max(0, i - 1)]).normalize(), side3 = new T14.Vector3().crossVectors(ref, tangent).normalize(), rise3 = new T14.Vector3().crossVectors(tangent, side3).normalize();
      return [hub2[i], rise3, side3, ...r2.slice(3)];
    }), g = grid2(n, rows3.length - 1, (u, v, j, k) => {
      let [p3, a2, h4, r2, w2, q2 = 1] = rows3[k], f = u * PI2 * 2, A = a2.clone().multiplyScalar(cos7(f) * r2).addScaledVector(h4, sin7(f) * w2), weight = q2 * (0.814 + 0.089 * cos7(f) + 0.104 * sin7(PI2 * v)), m = p3.clone().add(A);
      return [m.x, m.y, m.z, weight, 0.1 + 0.36 * u, 4e-3 + 0.856 * v];
    });
    if (b2.add(g, x, center, z, 1e-3, 1e-3, 1e-3, color, null, null, wool), color !== flesh) return;
    let thumb = n === 13, P = g.attributes.position, pt = (i, j) => new T14.Vector3().fromBufferAttribute(P, i * (n + 1) + j), nail = grid2(10, 9, (u, v) => {
      let w2 = u * 2 - 1, a2 = (thumb ? 7.28 : 9.37) + (thumb ? 3.17 : 3.29) * v + 0.414 * w2 * w2 * (1 - 2 * v), theta = (thumb ? 0.75 : 0.25) + w2 * (0.075 + 0.023 * sin7(PI2 * v)), m = Math.floor(a2), j = Math.floor(theta * n), up7 = a2 - m, right = n * theta - j, Q2 = pt(m, j).multiplyScalar(1 - Math.max(right, up7));
      Q2.addScaledVector(pt(m + 1, j + 1), Math.min(right, up7)), Q2.addScaledVector(right > up7 ? pt(m, j + 1) : pt(m + 1, j), abs3(right - up7));
      let mid = hub2[m].clone().lerp(hub2[m + 1], up7), pad2 = Q2.clone().sub(mid).normalize();
      Q2.addScaledVector(pad2, 0.18 + 0.305 * (1 - w2 * w2) * sin7(PI2 * v));
      let cuticle = 0.78 + 0.243 * sin7(PI2 * v) + 0.35 * smooth(0.915, 0.962, v);
      return [Q2.x, Q2.y, Q2.z, cuticle * (1 - 0.19 * w2 * w2), u * 0.18, v * 0.18];
    });
    b2.add(nail, x, center, z, 1e-3, 1e-3, 1e-3, 12749165, null, null, wool);
  }
  bend3([
    [-9, -up6, -50, 29, 27, 0.49],
    [-9, -up6, -40, 34, 30, 0.68],
    [-12, 0, -28, 39, 30, 0.94],
    [-14, 1, -20, 40, 27, 1.13],
    [-17, 1, -13, 39, 24, 1.07],
    [-20, 2, -6, 36, 20, 0.97],
    [-22, 2, 0, 33, 16, 0.88],
    [-23, 3, 6, 28, 11, 0.81],
    [-22, 3, 9, 18, 7, 0.63],
    [-20, 4, 12, 1, 1, 0.46]
  ], 16, 8933687);
  let kick = dir > 0 ? 0 : -5, p2 = (u, v, d2, r2, t, a2) => [u, v, dir * d2 + kick, r2, t, a2];
  bend3([
    [-21, 19, -22, 12, 15, 0.6],
    p2(-24, 20, -6, 17, 18, 0.82),
    p2(-19, 23, 5, 17, 17, 1.06),
    p2(-10, 24, 11, 15, 15, 1.19),
    p2(-2, 24, 14, 14, 13, 1.05),
    p2(10, 25, 14, 13, 12.6, 1.1),
    p2(17, 26, 13, 11, 11, 0.84),
    p2(19, 26.5, 13, 11.9, 11.6, 1.12),
    p2(25, 27, 12.2, 12.6, 11.8, 1.19),
    p2(32, 27.7, 11.5, 11.8, 11.6, 1.08),
    p2(38, 28, 10, 10.8, 9.6, 1.02),
    p2(42, 28, 10, 8.6, 8.7, 0.9),
    p2(45, 28, 10, 5, 6, 0.82),
    p2(46, 28, 10, 0.25, 0.25, 0.61)
  ], 13, flesh);
  for (let j = 0; j < 4; j++) {
    let Y = [22.7, 3.1, -15.6, -31][j], k = [1.05, 1, 0.934, 0.81][j], L = [43.6, 44, 39, 30][j], E = -dir, side3 = E > 0 ? 0 : -5, a2 = [0.123, 0.079, 0.026, -0.11][j], row2 = (u, v, d2, r2, t, q2) => [u, Y + v + Math.max(0, u) * a2, E * d2 * k + side3, r2 * k, t * k, q2];
    bend3([
      [-24, Y * 0.87, -9, 9, 12, 0.62],
      row2(-25, 0, 3, 10.15, 12, 0.92),
      row2(-20, 0.06, 9, 10.5, 10.6, 1.08),
      row2(-13, 0.25, 12, 9.8, 10, 1.14),
      row2(-5, 0.26, 13, 9.27, 9.6, 1.01),
      row2(2, 0.6, 12, 9.38, 10.3, 1.26),
      row2(0.26 * L, 0.27, 11.7, 9.1, 9.82, 1.047),
      row2(0.39 * L, 0.26, 11, 8.54, 9.26, 0.826),
      row2(0.43 * L, 0.23, 10.1, 9.14, 9.66, 1.13),
      row2(0.56 * L, 6e-3, 10.1, 8.86, 9.26, 1.04),
      row2(0.63 * L, 0.04, 10.1, 8.1, 8.6, 0.85),
      row2(0.76 * L, 0, 9.54, 8.5, 8.44, 1.15),
      row2(0.89 * L, 0, 8.81, 8.17, 8.3, 1),
      row2(0.96 * L, -0.08, 8.43, 6.25, 5.82, 0.89),
      row2(L, 0, 8.1, 0.1, 0.1, 0.7)
    ], 10, flesh);
  }
}

// tram-keepsakes.js
var pin = new T15.SphereGeometry(1, 9, 5), bronze = 16107637, ox2 = 8268064, rect2 = (x, y, w2, h4) => [x / 1920, 1 - (y + h4) / 1080, w2 / 1920, h4 / 1080];
function thread(b2, a2, c, width, tone, pieces = 6) {
  let pa = new T15.Vector3(...a2), pb = new T15.Vector3(...c), arc = new T15.LineCurve3(pa, pb), geo = new T15.TubeGeometry(arc, 1, width, pieces, !1);
  b2.add(geo, 0, 0, 0, 1, 1, 1, tone, null, null, wool);
}
function casework(b2, plate2, x, z) {
  let shape3 = [
    [0, 0.089, 0.058, 0.41],
    [9e-3, 0.118, 0.073, 0.538],
    [0.021, 0.131, 0.08, 0.833],
    [0.082, 0.134, 0.083],
    [0.179, 0.133, 0.084],
    [0.211, 0.126, 0.082],
    [0.253, 0.106, 0.074],
    [0.293, 0.099, 0.072],
    [0.341, 0.098, 0.072],
    [0.371, 0.098, 0.071],
    [0.421, 0.085, 0.064],
    [0.481, 0.071, 0.059],
    [0.558, 0.07, 0.058],
    [0.732, 0.069, 0.057],
    [0.761, 0.067, 0.054],
    [0.783, 0.059, 0.049],
    [0.796, 0.041, 0.043],
    [0.8, 0.024, 0.03],
    [0.802, 1e-3, 3e-3]
  ];
  function root(n) {
    return Math.sign(n) * Math.pow(Math.abs(n), 0.602);
  }
  function coat3(a2, i, k = 1) {
    let [y, w2, r2, c = 1] = shape3[i], weld = 1 + 0.017 * Math.cos(a2 * 7 + 6 * y);
    return [w2 * root(Math.sin(a2)) * k, y, r2 * root(Math.cos(a2)) * k * weld, c];
  }
  let g = grid2(24, shape3.length - 1, (t, v, j, i) => coat3(2 * PI2 * t, i));
  b2.add(g, x, 1.14, z, 1, 1, 1, 3944489, null, null, hide);
  for (let s of [-1, 1]) {
    let welt = grid2(6, shape3.length - 1, (t, v, j, i) => {
      let off = s * 0.084, belt = (t - 0.5) * 0.145, [xx, y, zz] = coat3(s * h + off + belt, i, 1.006 + 0.039 * Math.sin(t * PI2));
      return [xx, y, zz, 1 - 0.28 * Math.cos(t * 2 * PI2)];
    });
    b2.add(welt, x, 1.14, z, 1, 1, 1, 9529158, null, null, wood);
    for (let [y, w2] of [[0.211, 0.131], [0.503, 0.074], [0.656, 0.072]]) {
      b2.add(box, x + s * w2, 1.14 + y, z, 9e-3, 0.033, 0.079, 11304260, null, null, wood), b2.add(box, x + s * (w2 + 6e-3), 1.14 + y - 2e-3, z, 6e-3, 0.017, 0.046, bronze, null, null, wool);
      for (let t of [-1, 1]) b2.add(pin, x + s * (w2 + 4e-3), 1.14 + y, z + t * 0.029, 3e-3, 3e-3, 3e-3, 6836278, null, null, wool);
    }
  }
  for (let [y, w2] of [[1.408, 0.102], [1.568, 0.086]])
    b2.add(box, x + w2, y, z, 0.025, 0.037, 0.043, 11633749, null, null, wood), thread(b2, [x + w2, y, z], [x + 0.151, y, z], 9e-3, 10382904), b2.add(pin, x + 0.151, y, z, 0.012, 0.012, 0.012, 9860165, null, null, wood);
  let bow = new T15.CatmullRomCurve3([[0.15, 1.404], [0.164, 1.438], [0.165, 1.536], [0.149, 1.57]].map(
    ([v, u]) => new T15.Vector3(x + v, u, z)
  ));
  b2.add(new T15.TubeGeometry(bow, 9, 0.013, 8), 0, 0, 0, 1, 1, 1, 5713433, null, null, hide), b2.plane(x, 1.291, z - 0.087, 0.187, 0.093, 14204829, plate2, [0, PI2, -0.043], rect2(1448, 609, 464, 230));
  let string = (a2, c) => thread(b2, [x + a2[0], a2[1], z + a2[2]], [x + c[0], c[1], z + c[2]], 163e-5, ox2);
  string([0.071, 1.796, -0.016], [0.046, 1.779, -0.058]), string([0.046, 1.779, -0.058], [0.013, 1.752, -0.068]), string([0.013, 1.752, -0.068], [-0.043, 1.718, -0.077]), string([-0.043, 1.718, -0.077], [-0.057, 1.778, -0.061]), string([-0.057, 1.778, -0.061], [9e-3, 1.791, -0.068]), string([9e-3, 1.791, -0.068], [0.064, 1.798, -0.044]);
  let q2 = new T15.Quaternion().setFromEuler(new T15.Euler(0.075, PI2, -0.129));
  b2.add(box, x, 1.697, z - 0.072, 0.129, 0.065, 22e-4, 14717518, null, q2, wood), b2.plane(x, 1.697, z - 0.074, 0.125, 0.061, 16772565, plate2, q2, rect2(1449, 852, 462, 216)), b2.add(pin, x - 0.044, 1.718, z - 0.078, 34e-4, 34e-4, 22e-4, bronze, null, null, wood), b2.add(pin, x - 0.044, 1.718, z - 0.08, 19e-4, 19e-4, 14e-4, ox2, null, null, wool);
}
function onBoard(b2, plate2, sitters, notices) {
  for (let [x, , z, , i] of sitters)
    i === 7 && casework(b2, plate2, x + 0.305, z - 0.142), i === 2 && morning(b2, plate2, x, z, readerSleeve, notices);
}
function readerSleeve(b2, x, z, s, r2, q2) {
  let arm2 = [
    [x + 0.184 * s, 1.612, z + 0.089, 0.047, 0.052, 0.567, 0.12],
    [x + 0.206 * s, 1.558, z + 0.09, 0.065, 0.079, 0.867, 0.302],
    [x + 0.226 * s, 1.466, z + 0.117, 0.073, 0.081, 1.09, 0.46],
    [x + 0.233 * s, 1.398, z + 0.147, 0.075, 0.077, 0.969, 0.81],
    [x + 0.241 * s, 1.353, z + 0.17, 0.081, 0.079, 0.807, 1.16],
    [x + 0.242 * s, 1.354, z + 0.19, 0.079, 0.076, 1, 1.37],
    [x + 0.241 * s, 1.356, z + 0.216, 0.073, 0.069, 0.66, 1.46],
    [x + 0.226 * s, 1.359, z + 0.237, 0.076, 0.079, 1.092, 1.62],
    [x + 0.219 * s, 1.364, z + 0.274, 0.069, 0.066, 1.18, 1.68],
    [q2 + 0.021 * s, 1.377, r2 - 0.104, 0.058, 0.062, 0.88, 1.637],
    [q2 + 0.017 * s, 1.382, r2 - 0.079, 0.053, 0.059, 1.001, 1.634],
    [q2 + 0.017 * s, 1.383, r2 - 0.074, 0.043, 0.046, 0.45, 1.647]
  ], sleeve4 = grid2(14, arm2.length - 1, (u, v, j, i) => {
    let [a2, y, c, w2, d2, t, k] = arm2[i], ph = 2 * PI2 * u, h4 = Math.cos(ph), o = Math.sin(ph), f = Math.cos(8 * ph + v * 4);
    return [a2 + o * w2, y + Math.sin(k) * d2 * h4, c + Math.cos(k) * d2 * h4, t * (1 + 0.087 * f)];
  });
  b2.add(sleeve4, 0, 0, 0, 1, 1, 1, 11367753, null, null, wool);
  let cuff = grid2(22, 6, (u, v, j, i) => {
    let a2 = u * PI2 * 2, [t, f, h4] = [
      [-86, 43, 0.6],
      [-78, 46, 0.87],
      [-72, 45, 0.77],
      [-67, 44, 1],
      [-59, 44, 1.12],
      [-58, 42, 0.89],
      [-59, 34, 0.47]
    ][i];
    return [
      q2 + 0.013 * s + f * 98e-5 * Math.cos(a2),
      1.382 + f * 108e-5 * Math.sin(a2),
      r2 + t * 1e-3 + 3e-3 * Math.sin(a2 + 0.67),
      h4
    ];
  });
  b2.add(cuff, 0, 0, 0, 1, 1, 1, 16247498, null, null, wool), b2.add(new T15.SphereGeometry(1, 17, 10), q2 + 8e-3 * s, 1.382, r2 - 0.05, 0.039, 0.043, 0.043, 8406834, null, null, wool);
}

// tram-console.js
var iron = 4540726, brass2 = 14724191, cream = 16573622, rim = new T16.TorusGeometry(1, 0.064, 6, 28), disc = new T16.CircleGeometry(1, 36), drum = new T16.CylinderGeometry(1, 1, 1, 24), pin2 = new T16.SphereGeometry(1, 7, 4), rect3 = (x, y, w2, h4) => [x / 1920, 1 - (y + h4) / 1080, w2 / 1920, h4 / 1080];
function stage(b2, d2, plate2) {
  let dial3 = (i) => rect3(i * 360 + 1, 1, 358, 358), u = 0.421 * d2, a2 = d2 === -1 ? 0 : PI2;
  for (let s of [-1, 1]) {
    let x = u + s * 0.137, z = 5.644 * d2;
    b2.add(disc, x, 1.6813, z, 0.088, 0.088, 1, 16777206, plate2, [-h, 0, a2], dial3(s === d2 ? 1 : 0)), b2.add(rim, x, 1.68, z, 0.089, 0.089, 0.089, brass2, null, [-h, 0, 0], alloy), b2.add(drum, x, 1.687, z, 0.019, 0.017, 0.019, iron, null, null, wool), b2.add(drum, x, 1.698, z, 0.014, 8e-3, 0.014, brass2, null, null, wood), b2.add(box, x, 1.7025, z, 2e-3, 16e-4, 0.017, 4600609, null, [0, d2 * 0.897, 0], wool);
  }
  b2.add(box, u, 1.592, 5.683 * d2, 0.599, 0.039, 0.447, 11503462, null, null, wood), b2.add(box, 0, 1.291, d2 * 5.885, 1.787, 0.449, 0.123, 6574650, null, null, wood), b2.add(box, 0, 1.473, d2 * 5.792, 1.655, 0.071, 0.159, 14130277, null, null, wood), b2.add(box, 0, 1.412, d2 * 5.774, 1.65, 0.061, 0.125, 8806726, null, null, wood), b2.add(box, 0.038 * d2, 1.556, 5.787 * d2, 0.381, 0.18, 0.109, 4733989, null, null, wool);
  for (let s of [-1, 1]) {
    let x = 0.038 * d2 + s * 0.089, y = 1.557, z = 5.728 * d2;
    b2.add(rim, x, y, z, 0.076, 0.076, 0.076, 15382372, null, [0, a2, 0], alloy), b2.add(disc, x, y, z, 0.075, 0.075, 1, 15195074, plate2, [0, a2, 0], dial3(s === d2 ? 2 : 3));
    let angle = d2 === s ? -0.697 : -1.758, x1 = x + d2 * 0.059 * Math.sin(angle), y1 = y + 0.059 * Math.cos(angle);
    b2.add(box, (x + x1) / 2, (y + y1) / 2, z - 3e-3 * d2, 37e-4, 0.061, 2e-3, 2366227, null, [0, 0, -d2 * angle], wool), b2.add(pin2, x, y, z - 4e-3 * d2, 7e-3, 6e-3, 5e-3, 5322027, null, null, wood);
    for (let t of [-1, 1]) b2.add(pin2, x + s * 0.077, y + 0.076 * t, z + 1e-3 * d2, 4e-3, 4e-3, 4e-3, brass2, null, null, wood);
  }
  b2.plane(-0.472 * d2, 1.336, 5.815 * d2, 0.371, 0.075, cream, plate2, [0, a2, 0], rect3(0, 917, 742, 150));
}
function letterpress(map, fade) {
  let plate2 = basic(map, { side: T16.DoubleSide });
  return plate2.onBeforeCompile = (s) => {
    s.uniforms.fade = fade, s.fragmentShader = `uniform float fade;
` + s.fragmentShader.replace("#include <clipping_planes_fragment>", `
   if(fade<.999&&fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))>fade)discard;`);
  }, plate2;
}
function apparatus(b2, map, fade, sitters, notices) {
  let plate2 = letterpress(map, fade), personal = letterpress(notices, fade);
  onBoard(b2, plate2, sitters, personal), lost(b2, personal);
  for (let d2 of [-1, 1])
    stage(b2, d2, plate2), fare(b2, d2, plate2);
}
function fare(b2, d2, plate2) {
  let x = -0.311 * d2, z = 4.354 * d2, a2 = d2 < 0 ? PI2 : 0;
  intake(b2, x, z), b2.add(box, x, 1.317, z, 0.273, 0.622, 0.241, 3488564, null, null, wool), b2.add(box, x, 1.636, z, 0.307, 0.072, 0.252, 11894078, null, null, alloy), b2.add(box, x, 1.462, z + d2 * 0.126, 0.232, 0.073, 0.02, 13212497, null, null, wood), b2.plane(x, 1.462, z + d2 * 0.1364, 0.206, 0.043, 15915697, plate2, [0, a2, 0], rect3(764, 924, 667, 138)), b2.plane(x, 1.549, z + d2 * 0.129, 0.227, 0.061, 16508869, plate2, [0, a2, 0], rect3(588, 768, 457, 131)), b2.plane(x, 1.201, z + d2 * 0.123, 0.064, 0.107, 16769207, plate2, [0, a2, 0], rect3(1200, 360, 236, 392));
  for (let s of [-1, 1]) {
    for (let t of [-1, 1]) b2.add(pin2, x + t * 0.122, 1.461 + s * 0.041, z + d2 * 0.122, 4e-3, 4e-3, 3e-3, brass2, null, null, wood);
    b2.add(box, x + s * 0.126, 1.297, z + d2 * 0.12, 8e-3, 0.546, 0.018, brass2, null, null, wood);
  }
  b2.add(box, x, 1.818, z, 0.21, 0.046, 0.137, 12158790, null, null, alloy), b2.add(box, x, 1.841, z, 0.165, 3e-3, 0.046, 13018467, null, null, alloy), b2.add(box, x, 1.844, z, 0.103, 4e-3, 9e-3, 1382161, null, null, wool);
  let q2 = -0.738 * d2;
  b2.add(box, q2, 1.89, d2 * 4.217, 0.531, 0.363, 0.028, 8868404, null, null, wood), b2.add(box, q2, 1.89, d2 * 4.231, 0.506, 0.341, 8e-3, 12947010, null, null, wood), b2.plane(q2, 1.89, d2 * 4.236, 0.479, 0.311, 16773607, plate2, [0, a2, 0], rect3(0, 360, 610, 396));
  for (let s of [-1, 1]) {
    for (let t of [-1, 1]) b2.add(pin2, q2 + t * 0.239, 1.89 + s * 0.161, 4.235 * d2, 4e-3, 4e-3, 4e-3, brass2, null, null, wood);
    b2.add(box, q2 + 0.194 * s, 1.627, 4.219 * d2, 0.015, 0.192, 0.03, brass2, null, null, wood);
  }
  b2.add(box, q2, 1.549, 4.316 * d2, 0.57, 0.034, 0.199, 12285e3, null, null, wood), b2.add(box, q2, 1.578, 4.318 * d2, 0.197, 0.026, 0.127, 16768417, null, null, wool);
  let ticket2 = grid2(6, 4, (u, v) => [(u - 0.5) * 0.195, 2e-3 * Math.sin(u * 4) + 0.01 * u ** 8 * v ** 4, (0.5 - v) * 0.124]);
  b2.add(ticket2, q2, 1.593, d2 * 4.318, 1, 1, d2, 16773612, plate2, [0, d2 * 0.011, 0], rect3(616, 360, 576, 365).map((n, i) => i === 2 ? n * d2 : i === 0 && d2 < 0 ? n + 576 / 1920 : n));
}
function intake(b2, x, z) {
  let bell = drape([
    [0, 0.098, 0.098],
    [5e-3, 0.109, 0.109],
    [0.014, 0.111, 0.111],
    [0.019, 0.104, 0.104],
    [0.025, 0.103, 0.103],
    [0.083, 0.102, 0.102],
    [0.11, 0.092, 0.092],
    [0.127, 0.081, 0.081],
    [0.132, 0.076, 0.076]
  ], 32);
  b2.add(bell, x, 1.664, z, 1, 1, 1, 12354881, null, null, alloy);
  for (let j = 0; j < 21; j++) {
    let a2 = j * PI2 * 2 / 21;
    b2.add(drum, x + 0.102 * Math.sin(a2), 1.72, z + 0.102 * Math.cos(a2), 4e-3, 0.057, 4e-3, 9332268, null, null, alloy);
  }
  for (let t of [-1, 1]) {
    b2.add(box, x, 1.846, z + t * 8e-3, 0.094, 3e-3, 4e-3, 16764794, null, null, alloy);
    for (let u of [-1, 1]) b2.add(pin2, x + t * 0.092, 1.84, z + 0.051 * u, 5e-3, 4e-3, 5e-3, 12886116, null, null, alloy);
  }
}

// tram-canopy.js
var brass3 = 15382903, frame = 9131055, laurel = 2900535, barrel = new T17.CylinderGeometry(1, 1, 1, 12), knob = new T17.SphereGeometry(1, 7, 4), covers = [[8, 15, 4, 0, 10, 6, 2, 9], [11, 5, 1, 14, 13, 3, 7, 12]];
function rack(b2, s, ink7) {
  let e = s > 0 ? 1 : 0, right = new T17.Vector3(0, 0, s), up6 = new T17.Vector3(-0.753 * s, 0.658, 0).normalize(), normal3 = new T17.Vector3().crossVectors(right, up6), tilt = new T17.Quaternion().setFromRotationMatrix(new T17.Matrix4().makeBasis(right, up6, normal3));
  for (let j = 0; j < 8; j++) {
    let n = covers[e][j], z = (j - 3.5) * 1.038, x = s * 1.016, y = 2.656, print = [n % 2 * 0.5 + 3e-3, 1 - (1 + Math.floor(n / 2)) * 0.125 + 2e-3, 0.494, 0.121];
    b2.add(box, x + s * 0.013, y + 0.014, z, 1.041, 0.301, 0.028, frame, null, tilt, wood), b2.plane(x, y, z, 1.014, 0.2535, 16511455, ink7, tilt, print);
    for (let t of [-1, 1])
      b2.add(box, x - 0.012 * s, y - 0.012, z + 0.512 * t, 0.012, 0.26, 0.014, 13346678, null, tilt, wool), b2.add(knob, x - 0.012 * s, y - 0.012, z + 0.512 * t, 75e-4, 8e-3, 8e-3, brass3, null, null, wood);
  }
  for (let t of [-1, 1]) {
    let x = s * (1.016 - t * 0.105), y = 2.656 + t * 0.092;
    b2.add(box, x, y, 0, 8.331, 0.034, 0.039, 8868908, null, tilt, wood), b2.add(box, x - 0.015 * s, y - 0.016, 0, 8.338, 0.014, 9e-3, 15249784, null, tilt, wool);
  }
}
var opal = drape([
  [0, 0.012, 0.012, 0, 0, 1.333],
  [7e-3, 0.028, 0.028, 0, 0, 1.849],
  [0.028, 0.083, 0.083, 0, 0, 3.51],
  [0.049, 0.098, 0.098, 0, 0, 3.41],
  [0.053, 0.099, 0.099, 0, 0, 1.93],
  [0.057, 0.108, 0.108, 0, 0, 2.87],
  [0.063, 0.107, 0.107, 0, 0, 1.811],
  [0.074, 0.116, 0.116, 0, 0, 2.29],
  [0.081, 0.118, 0.118, 0, 0, 1.77],
  [0.099, 0.086, 0.086, 0, 0, 1.44]
], 24, 1.031);
function lamp2(b2, z) {
  let hardware2 = [
    [2.774, 0.173, 0.034, 6896416],
    [2.752, 0.147, 0.017, brass3],
    [2.744, 0.132, 0.012, 8804149],
    [2.732, 0.122, 0.021, 11234359],
    [2.644, 0.029, 9e-3, 15249256],
    [2.636, 0.018, 8e-3, 10843464]
  ];
  for (let [y, r2, w2, c] of hardware2) b2.add(barrel, 0, y, z, r2, w2, r2, c, null, null, wood);
  b2.add(opal, 0, 2.648, z, 1, 1, 1, 16772546, null, null, wool), b2.add(knob, 0, 2.632, z, 0.016, 0.012, 0.016, brass3, null, null, wood);
}
function canopy(b2, cards2, fade) {
  let ink7 = letterpress(cards2, fade), cream5 = 16112809;
  for (let s of [-1, 1]) {
    rack(b2, s, ink7);
    for (let i = 0; i < 5; i++) {
      let x = s * (0.069 + 0.134 * i);
      b2.add(box, x, 2.796, 0, 0.133, 0.013, 10.81, 16048063, null, null, wool), b2.add(box, x + s * 0.066, 2.789, 0, 9e-3, 0.018, 10.804, cream5, null, null, wool);
    }
    b2.add(box, s * 0.778, 2.79, 0, 0.222, 0.023, 10.878, laurel, null, null, hide);
    for (let x of [0.678, 0.868]) b2.add(box, s * x, 2.768, 0, 0.034, 0.033, 10.886, 13080146, null, null, wood);
    for (let j = -2; j <= 2; j++) {
      let z = 1.75 * j;
      b2.add(box, s * 0.768, 2.739, z, 0.141, 0.068, 0.447, 6571055, null, null, wood), b2.add(box, s * 0.768, 2.702, z, 0.13, 9e-3, 0.396, 3483688, null, null, wool);
      for (let k = -5; k <= 5; k++) b2.add(box, s * 0.768, 2.695, z + 0.032 * k, 0.119, 9e-3, 0.014, 11566665, null, [0.38, 0, 0], wood);
    }
    for (let i = 0; i < 8; i++) {
      let z = hanger(s, i), x = s * 0.439;
      b2.add(barrel, x, 2.676, z, 0.033, 0.043, 0.033, brass3, null, [h, 0, 0], wood), b2.add(box, x, 2.552, z, 0.028, 0.211, 0.05, 11892297, null, null, hide), b2.add(box, x, 2.433, z, 0.033, 0.042, 0.056, 13931333, null, null, wood);
      for (let y of [2.62, 2.47]) b2.add(knob, x - s * 0.013, y, z, 5e-3, 7e-3, 7e-3, brass3, null, null, wool);
      b2.add(barrel, x, 2.265, z, 0.021, 0.13, 0.021, 15652504, null, [h, 0, 0], wool), (i % 2 === 0 || i === 7) && (b2.add(barrel, x, 2.73, z, 0.015, 0.118, 0.015, 6966057, null, null, wood), b2.add(barrel, x, 2.776, z, 0.046, 0.021, 0.046, brass3, null, null, wood));
    }
  }
  for (let i = -3; i <= 3; i++) lamp2(b2, i * 1.559);
  for (let i = -5; i <= 5; i++)
    b2.add(box, 0, 2.78, 0.99 * i, 0.94, 0.024, 0.021, 14795654, null, null, wool);
}

// levers.js
import * as T18 from "three";
var pin3 = new T18.SphereGeometry(1, 16, 10), hub = new T18.CylinderGeometry(1, 1, 1, 12), half2 = Math.PI / 2;
function lever(b2, d2, s) {
  let x = (0.421 + s * 0.137) * d2, z = 5.644 * d2, nickel4 = 14865845;
  b2.add(hub, x, 1.693, z - 0.045 * d2, 0.011, 0.084, 0.011, 11119524, null, [half2, 0, 0], alloy), b2.add(pin3, x, 1.686, z - 0.083 * d2, 0.032, 0.02, 0.031, 1447961, null, null, alloy), b2.add(pin3, x, 1.691, z - 0.034 * d2, 0.014, 0.014, 6e-3, 12291665, null, null, alloy);
  let angle = s < 0 ? Math.PI / 4 : 0, line4 = (r2, t, w2, y, c, m = alloy) => {
    let X = x - d2 * r2 * Math.sin(angle), Z = z + d2 * r2 * Math.cos(angle);
    b2.add(box, X, y, Z, w2, 24e-4, t, c, null, [0, -angle, 0], m);
  };
  line4(0.043, 0.069, 8e-3, 1.688, nickel4), line4(0.048, 0.059, 43e-4, 1.6898, 10958881, wool), line4(0.078, 8e-3, 0.012, 1.69, 14905411, wool);
}
function journal(b2) {
  let ranges = [], count = () => b2.parts.get(b2.flat).p.length / 3;
  return {
    add(d2, s, f) {
      let a2 = count();
      f();
      let stop2 = count();
      lever(b2, d2, s), ranges.push([a2, stop2, count(), s]);
    },
    bind(trim3) {
      let { geometry: g } = trim3.children.find((m) => m.material === b2.flat), marks3 = new Int8Array(g.attributes.position.count);
      for (let [a2, v, z, s] of ranges)
        marks3.fill(s, a2, v), marks3.fill(2 * s, v, z);
      g.setAttribute("lever", new T18.Int8BufferAttribute(marks3, 1));
    }
  };
}
var operation = `
 if(abs(lever)>.5&&position.z*controller.z>0.){
  float dir=controller.z;
  float angle=lever<0.?controller.y:controller.x;
  vec2 pivot=dir*vec2(.421+.137*sign(lever),5.644);
  vec2 radius=vec2(0.,-.083*dir);
  float c=cos(angle),s=sin(angle);
  mat2 turn=mat2(c,s,-s,c);
  float weight=smoothstep(5.209,5.492,abs(position.z));
  if(abs(lever)<1.5){
   // The hand follows the ball. Forearm travel dies off at the
   // elbow and the cuff follows the smaller turn of the wrist.
   float wrist=angle*.39*weight;
   float a=sin(wrist),e=cos(wrist);
   mat2 grip=mat2(e,a,-a,e);
   vec2 end=pivot+turn*radius+grip*(position.xz-pivot-radius);
   transformed.xz=mix(position.xz,end,weight);
   localN.xz=grip*normal.xz;
  }else{
   transformed.xz=pivot+turn*(position.xz-pivot);
   localN.xz=turn*normal.xz;
  }
 }
`;

// motormen.js
var navy = 1581106, pipe = 14200167, linen = 15587510, { cos: cos8, sin: sin8 } = Math, arm = [
  // X, height, fore-aft, across, depth, curl, indirect light.
  [191, 1861, 5137, 16, 18, -0.18, 0.82],
  [201, 1834, 5137, 48, 59, -0.17, 0.965],
  [209, 1792, 5137, 69, 86, -0.17, 0.99],
  [221, 1728, 5141, 77, 91, -0.18, 1],
  [236, 1641, 5172, 75, 91, -0.44, 0.96],
  [244, 1593, 5201, 69, 79, -0.62, 0.98],
  [244, 1563, 5223, 78, 83, -0.91, 0.91],
  [247, 1558, 5236, 73, 77, -1.02, 0.71],
  [245, 1552, 5253, 81, 77, -1.24, 1.02],
  [241, 1555, 5274, 79, 81, -1.46, 0.84],
  [237, 1566, 5299, 81, 78, -1.82, 0.77],
  [224, 1585, 5326, 79, 74, -2.13, 1],
  [208, 1600, 5352, 68, 66, -2.19, 0.983],
  [196, 1616, 5382, 61, 63, -2.18, 0.976],
  [185, 1637, 5413, 58, 55, -2.14, 0.98],
  [174, 1659, 5445, 54, 53, -2.06, 0.987],
  [170, 1664, 5454, 52, 51, -2.03, 0.97],
  [169, 1665, 5456, 50, 50, -2.02, 0.58],
  [168, 1667, 5458, 44, 46, -2.012, 0.47]
];
function tube(b2, d2, s, rows3, tone, n = 14) {
  let g = grid2(n, rows3.length - 1, (t, v, j, k) => {
    let [x, y, z, w2, r2, a2, c] = rows3[k], phi = t * 2 * PI2, f = cos8(phi), q2 = sin8(phi), fold3 = 1 + 0.015 * (cos8(phi * 7 - v * 5) + 0.42 * sin8(phi * 13 + v * 21));
    return [
      d2 * (421 + s * (x + w2 * q2 * fold3)),
      y - r2 * f * sin8(a2) * fold3,
      d2 * (z + r2 * f * cos8(a2) * fold3),
      c * (0.93 + f * 0.055 + q2 * 0.049)
    ];
  });
  b2.add(g, 0, 0, 0, 1e-3, 1e-3, 1e-3, tone, null, null, wool);
}
function tailor2(b2, d2, s) {
  tube(b2, d2, s, arm, navy, 18);
  for (let f of [0, 0.023]) {
    let x = 189 - f * 362, y = 1631 + f * 617, z = 5402 + f * 795, r2 = 63.3 - f * 143, edge4 = (t, q2, c) => [x - t * 0.35, y + t * 0.61, z + t * 0.81, r2 + q2, r2 - 2 + q2, -2.14, c];
    tube(b2, d2, s, [edge4(0, -1, 0.35), edge4(1, 1, 0.85), edge4(6, 1, 1.2), edge4(7, -1, 0.46)], pipe, 18);
  }
  tube(b2, d2, s, [
    [171, 1664, 5452, 46, 47, -2, 0.52],
    [166, 1671, 5467, 44, 43, -1.99, 0.64],
    [164, 1674, 5471, 44, 44, -1.97, 0.82],
    [162, 1675, 5472, 37, 37, -1.97, 0.62]
  ], 16050391);
  let rows3 = [
    [166, 1671, 5466, 34, 34, -1.99, 0.42],
    [163, 1676, 5475, 36, 34, -1.97, 0.78],
    [162, 1678, 5478, 33, 31, -1.93, 0.62],
    [161, 1679, 5481, 35, 32, -1.92, 0.866],
    [158, 1684, 5494, 33, 29, -1.91, 0.77],
    [150, 1695, 5515, 35, 26, -1.78, 0.93],
    [144, 1706, 5533, 41, 24, -1.72, 1.1],
    [137, 1715, 5550, 42, 18, -1.6, 1.16],
    [136, 1714, 5564, 41, 15, -1.53, 1.07],
    [135, 1712, 5573, 35, 12, -1.51, 1],
    [135, 1709, 5581, 20, 5, -1.47, 0.826]
  ];
  tube(b2, d2, s, rows3, linen, 20), points(b2, d2, s, rows3);
}
function glove(b2, d2, s) {
  for (let j = 0; j < 4; j++) {
    let gap = j - 1.5, x = 136 + 19.34 * gap, k = Math.abs(gap), tip2 = +j * 1.13, radius = 10.76 - 0.81 * k;
    tube(b2, d2, s, [
      [x, 1715, 5553, radius * 1.05, 15, -1.631, 0.7],
      [x, 1718, 5569, radius, 13, -1.49, 1.12],
      [x, 1717, 5581 - 3 * k, radius, 11.6, -1.23, 1.15],
      [x + 1, 1710, 5593 - 4 * k, radius, 11, -0.8, 1.01],
      [x + 1, 1702, 5599 - 4 * k, radius, 10.19, -0.55, 0.982],
      [x, 1688, 5601 - 4 * k, radius * 0.89, 9.7, -0.23, 0.84],
      [x, 1678 + tip2, 5601 - 4 * k, radius * 0.92, 10.1, -0.09, 0.946],
      [x, 1672 + tip2, 5599 - 4 * k, radius * 0.87, 9, 0.4, 0.763],
      [x, 1666 + tip2, 5592 - 3 * k, radius * 0.83, 8, 0.68, 0.617],
      [x, 1664 + tip2, 5584 - 3 * k, 6.18, 6, 1.32, 0.52],
      [x, 1665 + tip2, 5579 - 3 * k, 0.2, 0.2, 1.42, 0.37]
    ], linen, 9);
  }
  tube(b2, d2, s, [
    [125, 1694, 5514, 12, 19, -1.55, 0.48],
    [115, 1695, 5524, 16, 18, -1.48, 0.84],
    [108, 1693, 5536, 16, 15, -1.38, 0.917],
    [102, 1687, 5548, 14, 14, -1.29, 0.919],
    [100, 1682, 5564, 12, 13, -1.12, 0.883],
    [101, 1681, 5571, 11, 11, -1.09, 0.721],
    [103, 1679, 5579, 2, 2, -0.96, 0.6]
  ], linen, 10);
}
function motormen(b2, levers) {
  for (let d2 of [-1, 1])
    for (let s of [-1, 1])
      levers.add(d2, s, () => {
        tailor2(b2, d2, s), glove(b2, d2, s);
      });
}
function points(b2, d2, s, rows3) {
  for (let j = -1; j < 2; j++) {
    let stitch2 = grid2(6, 15, (u, v, k, i) => {
      let l = 3.49 + 4.52 * v, f = Math.floor(l), a2 = l - f, [x, y, z, w2, r2, t] = rows3[f].map((val, h4) => val * (1 - a2) + a2 * rows3[f + 1][h4]), q2 = j * (0.165 + 0.364 * v) + (u - 0.5) * 0.123, rise3 = Math.sqrt(1 - q2 * q2) * (1 + 0.015 * cos8(Math.asin(q2) * 7 - l * 5 / 10)), edge4 = sin8(PI2 * u) * sin8(PI2 * u), off = rise3 * (r2 + 0.58 + edge4 * (1.18 + 0.254 * cos8(81 * v)));
      return [d2 * (421 + s * (x + w2 * q2)), y - off * sin8(t), d2 * (z + off * cos8(t)), 0.536 + 0.514 * edge4];
    });
    b2.add(stitch2, 0, 0, 0, 1e-3, 1e-3, 1e-3, 15193010, null, null, wool);
  }
}

// tram-tailor.js
import * as T19 from "three";
var suits = [2107707, 8663108, 7493696, 5468309, 11563082, 1516081, 6838603, 1778999, 10320220], skirt = [!1, !0, !1, !0, !0, !1, !1, !0, !1], fold = [0, -0.025, 0.047, 0.068, -0.027, 0, -0.061, 0.098, 0.048], shape = new T19.SphereGeometry(1, 14, 9), pump = drape([
  [0, 0.037, 0.107, 0, 0.035, 0.33],
  [0.011, 0.045, 0.119, 0, 0.039, 0.68],
  [0.023, 0.044, 0.12, 0, 0.039],
  [0.043, 0.041, 0.113, 0, 0.036],
  [0.062, 0.035, 0.081, 0, 0.017],
  [0.083, 0.034, 0.055, 0, -5e-3],
  [0.079, 0.022, 0.039, 0, -4e-3, 0.28]
]), shoe2 = drape([
  [0, 0.051, 0.146, 0, 0.044, 0.23],
  [0.013, 0.053, 0.154, 0, 0.048, 0.51],
  [0.021, 0.05, 0.151, 0, 0.049, 1.12],
  [0.039, 0.05, 0.141, 0, 0.051],
  [0.058, 0.046, 0.13, 0, 0.045],
  [0.082, 0.044, 0.088, 0, 0.012],
  [0.112, 0.044, 0.062, 0, -0.017, 0.71],
  [0.109, 0.037, 0.048, 0, -0.017, 0.4]
], 16), pants = drape([
  [0, 0.065, 0.074, 0, 0, 0.31],
  [6e-3, 0.072, 0.076, 0, 0, 0.984],
  [0.022, 0.071, 0.076, 0, 0, 0.86],
  [0.025, 0.065, 0.07, 0, 0, 0.69],
  [0.033, 0.073, 0.076, 0, 0, 0.97],
  [0.077, 0.068, 0.074, 0, 0.016, 0.74],
  [0.15, 0.069, 0.078, 0, 0.023, 0.92],
  [0.212, 0.076, 0.08, 0, 0.039, 0.82],
  [0.264, 0.087, 0.094, 0, 0.051],
  [0.307, 0.089, 0.091, 0, 0.042, 1.22],
  [0.345, 0.075, 0.088, 0, 0.041, 0.82],
  [0.377, 0.043, 0.046, 0, 0.036],
  [0.389, 5e-3, 8e-3, 0, 0.034]
], 14, 0.713), stocking = drape([
  [0, 0.024, 0.03],
  [0.066, 0.027, 0.035, 0, 0.012],
  [0.149, 0.041, 0.045, 0, 0.021],
  [0.181, 0.044, 0.047, 0, 0.022],
  [0.193, 0.043, 0.047, 0, 0.027, 0.68]
]), pleat = drape([
  [0, 0.208, 0.136, 0, 0.325, 0.263],
  [5e-3, 0.211, 0.137, 0, 0.325, 0.734],
  [0.016, 0.211, 0.136, 0, 0.326, 0.912],
  [0.061, 0.201, 0.129, 0, 0.331],
  [0.098, 0.203, 0.147, 0, 0.32, 1.08],
  [0.152, 0.204, 0.207, 0, 0.266],
  [0.208, 0.207, 0.239, 0, 0.215],
  [0.259, 0.203, 0.211, 0, 0.227, 1.11],
  [0.282, 0.19, 0.211, 0, 0.19, 0.87],
  [0.291, 0.126, 0.174, 0, 0.179, 0.781],
  [0.288, 0.014, 0.018, 0, 0.193, 0.56]
], 22, 1.147);
function hem(b2, sitters) {
  for (let [x, y, z, d2, i] of sitters) {
    let lady = skirt[i], pilot = i === 0 || i === 5, tone = suits[i], sway = fold[i], u = pilot ? 0.931 : 0.848, dir = d2 < 0 ? PI2 : 0;
    lady && b2.add(pleat, x, 1.027, z, 1, 1, 1, tone, null, [0, dir + d2 * sway * 1.986, 0], wool);
    for (let s of [-1, 1]) {
      let a2 = x + s * (lady ? 0.067 : 0.097), k = a2 + s * (lady ? 0.01 : 0.017) + (lady ? 0.63 : 1) * sway, l = z + d2 * (pilot ? 0.232 : lady ? 0.299 : 0.339), toe = dir + d2 * (0.141 * s + sway * 1.621), leather2 = lady ? i === 3 ? 3224388 : 4267809 : i === 2 ? 4335902 : 2629660;
      b2.add(lady ? pump : shoe2, k, u, l, 1, 1, 1, leather2, null, [0, toe, 0], hide), lady ? b2.add(stocking, k, 0.904, l, 1, 1, 1, i === 4 ? 10051652 : 12815975, null, [0, toe, 0], wool) : (b2.add(
        shape,
        (a2 + k) * 0.5,
        y + 0.047,
        z + d2 * (pilot ? 0.124 : 0.182),
        0.097,
        0.109,
        pilot ? 0.211 : 0.269,
        tone,
        null,
        [-0.059 * d2, d2 * sway * 2.031, 0],
        wool
      ), b2.add(pants, k, u + 0.052, l, 1, 1, 1, tone, null, [0, toe, 0], wool)), pilot && (b2.add(shape, k, 0.899, l, 0.082, 0.033, 0.137, 3287062, null, null, wood), b2.add(shape, k, 0.859, l, 0.039, 0.058, 0.053, 3747620, null, null, wood));
    }
  }
}

// tram-trim.js
function varnish(map, fade, gears) {
  let m = basic(map, { side: T20.DoubleSide });
  return m.onBeforeCompile = (s) => {
    s.uniforms.fade = fade;
    let decl = `varying vec3 localN,station,fromHere;
`;
    s.uniforms.controller = gears, s.vertexShader = `attribute float lever;uniform vec3 controller;
` + decl + s.vertexShader.replace("#include <begin_vertex>", `
   #include <begin_vertex>
   localN=normal;
   ${operation}
   station=transformed;
   fromHere=cameraPosition-(modelMatrix*vec4(transformed,1.)).xyz;`), s.fragmentShader = "uniform float fade;" + decl + s.fragmentShader.replace("#include <opaque_fragment>", `
   if(fade<.999&&fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))>fade)discard;
   vec3 n=normalize(localN);
   vec3 eye=normalize(fromHere);
   if(dot(n,eye)<0.)n=-n;
   float glancing=pow(clamp(1.-dot(eye,n),0.,1.),3.);
   float top=clamp(.53+.47*n.y,0.,1.);
   vec3 p=station;
   float up=smoothstep(.81,1.99,p.y);
   float aisle=1.-smoothstep(.319,.87,abs(p.x));
   vec3 r=reflect(-eye,n);
   float gloss=mix(.25,.83,step(.5,vMapUv.y));
   float across=pow(max(0.,abs(r.x)),6.)+pow(abs(r.z),15.)*smoothstep(3.38,5.,abs(p.z));
   float sky=pow(max(0.,.57+.42*r.y),3.);
   float light=.19+.77*top+.51*up+.25*aisle+.175*n.z;
   float foot=1.-smoothstep(.9,1.24,p.y);
   outgoingLight*=light*mix(vec3(1.,.92,.81),vec3(.97,.974,.967),up);
   outgoingLight+=vec3(.55,.441,.335)*(.116*across+.085*sky+.101*glancing)*gloss*(.71+.29*up);
   outgoingLight*=1.-.35*foot*(1.-aisle);
   // Follow the same (-38,52,-28) sun vector back through the sash
   // and across to the opposite roof. From inside the moving car the
   // window stays put, but the Palace shadow slides across the seats.
   vec2 ray=vec2(52.,-28.)/38.;
   float dx=max(0.,1.171+p.x);
   vec2 pane=p.yz+ray*dx;
   float acrossRail=abs(fract(pane.y/.96+.5)-.5);
   float rail=1.-smoothstep(.367,.435,acrossRail);
   rail*=1.-smoothstep(4.171,4.32,abs(pane.y));
   float slot=smoothstep(1.575,1.637,pane.x)*(1.-smoothstep(2.225,2.33,pane.x));
   slot+=.69*smoothstep(2.353,2.417,pane.x)*(1.-smoothstep(2.497,2.581,pane.x));
   vec2 roof=p.yz+ray*(11.182+p.x);
   float along=-roof.y-(cameraPosition.z-fromHere.z-p.z);
   float palace=smoothstep(15.1,16.9,along)*(1.-smoothstep(31.1,32.9,along));
   float tall=mix(22.54,mix(12.9,17.12,palace),smoothstep(-.72,.72,along));
   float high=smoothstep(tall-.39,tall+.38,roof.x);
   float sun=rail*slot*high*max(0.,dot(n,normalize(vec3(-1.,ray))));
   float ribs=1.-smoothstep(.039,.191,abs(mod(abs(p.z)-.2,.947)-.409));
   float contact=1.-smoothstep(.89,1.061,p.y);
   float base=1.-.34*ribs*smoothstep(.18,.61,abs(p.x))*contact;
   outgoingLight*=base*vec3(.931,.956,.962)*(1.-.148*palace);
   outgoingLight+=sun*diffuseColor.rgb*vec3(.772,.562,.399);
   outgoingLight+=sun*gloss*vec3(.041,.032,.019);
   if(vMapUv.x>1.5){
    // Nickel, brass and dark japanned fittings. The lamp shades and
    // vertical divisions of the opposite sash move over the turned edge.
    vec3 shell=vColor.rgb;
    vec2 sideDir=r.yz/max(.025,abs(r.x));
    vec2 sash=p.yz+sideDir*(1.174-sign(r.x)*p.x);
    float windows=smoothstep(1.43,1.61,sash.x)*(1.-smoothstep(2.236,2.347,sash.x));
    float bars=abs(fract(sash.y*1.043+.5)-.5);
    float glimpse=smoothstep(.014,.31,abs(r.x))*windows*(1.-smoothstep(.402,.462,bars));
    float amber=pow(max(0.,dot(r,normalize(vec3(-.266,.751,-.377)))),12.);
    float rim=pow(max(0.,dot(r,normalize(vec3(.727,.527,.33)))),19.);
    float gleam=.137+.237*across+.45*top+.69*glimpse+.97*amber+.67*rim;
    outgoingLight=shell*(gleam+.13*sun)+vec3(1.,.86,.71)*(.184*glancing+.093*glimpse+.182*amber);
   }
   #include <opaque_fragment>`);
  }, m;
}
function finishTram(tram, map, dispatch, cards2, notices) {
  let gears = { value: new T20.Vector3(0, 0, -1) }, b2 = new Batch(varnish(map, tram.userData.fade, gears)), levers = journal(b2);
  for (let i = 0; i < 8; i++)
    b2.plane(0, 0.861, 1.27 * (i - 3.5), 0.782, 1.27, 11244664, null, [-h, 0, i % 2 ? Math.PI : 0], steps3);
  for (let d2 of [-1, 1])
    b2.plane(0.763 * d2, 0.842, 0, 0.733, 8.32, 10848360, null, [-h, 0, 0], wood);
  benches(b2), hem(b2, tram.userData.sitters), motormen(b2, levers), apparatus(b2, dispatch, tram.userData.fade, tram.userData.sitters, notices), canopy(b2, cards2, tram.userData.fade);
  let trim3 = b2.flush(tram, !1);
  levers.bind(trim3), tram.userData.controls = gears, trim3.name = "Joinery and upholstery", trim3.userData.section = (near) => {
    trim3.visible = near;
  };
}
function benches(b2) {
  let pad2 = cushion(0.721, 0.441, 0.139, 0.052), squab = cushion(0.697, 0.459, 0.101, 0.063), panel3 = cushion(0.73, 0.547, 0.103, 0.054, !0), arm2 = new T20.CylinderGeometry(1, 1, 1, 16, 1), brass13 = 12883542, uv = arm2.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i), uv.getX(i) * 0.391);
  for (let s of [-1, 1]) {
    let x = s * 0.776;
    for (let i = 0; i < 8; i++) {
      let d2 = Math.sign(i - 3.5), z = (i - 3.5) * 0.947 + 0.199 * d2, ink7 = [8493451, 8427918, 8033669, 8495251][(i * 3 + (s + 1)) % 4], face2 = d2 === 1 ? 0 : PI2, pattern3 = [0.512 + 0.037 * (i % 2), 0.512 + 0.031 * (i % 3), 0.44, i % 2 ? 0.341 : 0.403], timber = [9e-3 + 0.066 * ((i + 3) % 3), 0.513 + 0.056 * (i % 4), 0.341, 0.283];
      b2.add(pad2, x, 1.079, z, 1, 1, 1, ink7, null, [-h, 0, face2], pattern3), b2.add(panel3, x, 1.374, z - 0.194 * d2, 1, 1, 1, 11899767, null, [0, PI2 - face2, 0], timber), b2.add(squab, x, 1.396, z - 0.131 * d2, 1, 1, 1, ink7, null, [0, face2, 0], pattern3), b2.add(arm2, x, 1.646, z - 0.191 * d2, 0.046, 0.747, 0.046, 12223832, null, [0, 0, h], wood), b2.add(arm2, x - 0.345 * s, 1.646, z - 0.191 * d2, 0.048, 0.012, 0.048, brass13, null, [0, 0, h], wool), b2.add(box, x, 1.018, z, 0.704, 0.054, 0.413, 9726016, null, null, wood), b2.add(box, x, 0.862, z, 0.248, 0.03, 0.261, 7692364, null, null, wood), b2.add(box, x, 0.851, z, 0.266, 0.012, 0.279, 3418146, null, null, wood);
    }
    b2.add(box, 1.143 * s, 1.177, 0, 0.044, 0.672, 8.377, 9922113, null, null, wood), b2.add(box, 1.128 * s, 1.418, 0, 0.066, 0.034, 8.377, 13735780, null, null, wood);
  }
}

// saloon.js
async function commuters() {
  let [map, forms, finish, dispatch, cards2, notices] = await Promise.all([
    texture("scene/saloon.webp", !1, 5),
    fetch("forms.json").then((r2) => {
      if (!r2.ok) throw Error("Missing carriage profiles");
      return r2.json();
    }),
    texture("scene/tramwork.webp", !1, 5),
    texture("scene/dispatch.webp", !1, 5),
    texture("scene/carcards.webp", !1, 5),
    texture("scene/smallads.webp", !1, 6)
  ]);
  return (tram) => {
    finishTram(tram, finish, dispatch, cards2, notices);
    let tick = occupants(tram, map, forms, tram.userData.sitters);
    return (t, heals, eye, reduce) => {
      visible(cards2, Math.hypot(eye.x, Math.max(0, Math.abs(tram.position.z - eye.z) - 4.15)));
      let station2 = eye.z - tram.position.z;
      visible(notices, Math.min(
        Math.hypot(eye.x - 0.797, station2 - 1.025),
        Math.hypot(eye.x + 0.039, station2 + 5.784)
      ));
      let target = Math.min(Math.abs(Math.abs(station2) - 4.92), Math.abs(station2 - 1.01), Math.abs(station2 + 1.782));
      visible(dispatch, Math.hypot(eye.x, target)), visible(finish, Math.hypot(eye.x, Math.max(0, Math.abs(tram.position.z - eye.z) - 5.7)));
      let drive = tram.userData;
      drive.controls.value.set(drive.power || 0, drive.valve || 0, drive.direction), tick(t, heals, eye, reduce);
    };
  };
}
function occupants(tram, map, forms, sitters, motor = !1) {
  let positions = [], tex = [], light3 = [], projection = [], joints = [], seat2 = [], close = [], far = [];
  for (let [x, y, z, d2, i] of sitters) {
    let [height2, rows3] = forms[i], base2 = positions.length / 3, pilot = !motor && (i === 0 || i === 5), reader = !motor && i === 2, yaw = motor ? [0.027, -0.049, -0.361][i] : [0, 0.18, -0.054, -0.305, 0.07, 0, -0.145, -0.313, 0.123][i], sx = Math.sin(yaw), cz = Math.cos(yaw), phase = i * 21.83147;
    for (let [k, [l, r2, b2, f]] of rows3.entries()) {
      let a2 = k / (rows3.length - 1), py = (1 - a2) * height2 * 1e-3;
      for (let j = 0; j <= 32; j++) {
        let u = j / 32, theta = (u - 0.5) * 2 * Math.PI, sin24 = Math.sin(theta), cos20 = Math.cos(theta), stand3 = pilot ? T21.MathUtils.smoothstep(a2, 0.424, 0.761) : 0, reach3 = reader ? T21.MathUtils.smoothstep(a2, 0.524, 0.686) : 0, front4 = f - Math.max(stand3, reach3) * Math.max(0, f - 187), xx = (l + r2 + sin24 * (r2 - l)) * 5e-4 * (1 - 0.232 * stand3 - 0.216 * reach3), zz = (b2 + front4 + cos20 * (front4 - b2)) * 5e-4;
        if (positions.push(x + d2 * (xx * cz + zz * sx), y + py, z + d2 * (zz * cz - xx * sx)), motor) tex.push((168 + 162.5 * sin24) / 1344, 1 - (i * 576 + 7.5 + 560 * a2) / 1728);
        else {
          let baseU = i % 3 * 672 + 112, seam4 = reader && a2 > 0.642 ? 0.625 + 0.017 * Math.cos((a2 - 0.642) * 21.1) : a2;
          tex.push((baseU + 107.5 * sin24) / 2016, 1 - (Math.floor(i / 3) * 576 + 7.5 + 560 * seam4) / 1728);
        }
        projection.push(sin24, cos20, sx * d2, cz * d2), seat2.push(x + d2 * sx * 0.104, z + d2 * cz * 0.104, (r2 - l) * (1 - 0.232 * stand3 - 0.216 * reach3), Math.max(1, front4 - b2));
        let out2 = sin24 * d2 * Math.sign(x), strength = pilot ? (0.275 + 0.396 * Math.min(1, py * 2)) * (1 - 0.78 * stand3) : motor ? (0.244 + 0.62 * Math.min(1, py * 2.28)) * (0.84 + 0.139 * cos20 + 0.132 * out2) * (1 - 0.18 * Math.max(0, 1 - a2 * 7)) : (0.21 + 0.46 * Math.min(1, py * 1.61)) * (0.762 + 0.197 * cos20 + 0.14 * out2);
        light3.push(strength, strength * 0.969, strength * 0.884), joints.push(motor ? Math.min(1, Math.max(0, py - 0.245) * 1.726) : Math.min(1, py * 1.23), phase, pilot ? 2 * d2 : d2);
      }
    }
    for (let lag of [1, 4]) {
      let ids = lag === 1 ? close : far;
      for (let k = 0; k < rows3.length - 1; k += lag) for (let j = 0; j < 32; j += lag) {
        let a2 = base2 + k * 33 + j, b2 = a2 + lag * 33;
        ids.push(a2, b2, a2 + lag, a2 + lag, b2, b2 + lag);
      }
    }
  }
  let geo = new T21.BufferGeometry();
  for (let [name, arr, size] of [["position", positions, 3], ["uv", tex, 2], ["color", light3, 3], ["sway", joints, 3], ["exposures", projection, 4], ["seat", seat2, 4]])
    geo.setAttribute(name, new T21.Float32BufferAttribute(arr, size));
  geo.setIndex(close.concat(far)), geo.computeBoundingSphere();
  let material = new T21.MeshBasicMaterial({ map, vertexColors: !0 }), mesh = new T21.Mesh(geo, material);
  return mesh.name = motor ? "In the car" : "No. 17 • in the saloon", mesh.userData.section = (near) => geo.setDrawRange(near ? 0 : close.length, near ? close.length : far.length), mesh.userData.section(!0), tram.add(mesh), motion(tram, map, material, motor);
}
function motion(tram, map, material, motor) {
  let clock = { value: 0 }, motion3 = { value: 0 }, car = tram.userData;
  return material.onBeforeCompile = (s) => {
    s.uniforms.roll = { value: motor ? new T21.Vector3(162.5 / 1344, 336 / 1344, 1.347) : new T21.Vector3(107.5 / 2016, 224 / 2016, 1.932) }, s.uniforms.trip = clock, s.uniforms.motion = motion3, s.uniforms.fade = car.fade, s.vertexShader = `uniform vec3 roll;uniform float motion,trip;attribute vec3 sway;attribute vec4 exposures,seat;varying vec3 negativeUV; varying float uniformHem;
` + s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
    vec3 sight=normalize(-(modelViewMatrix*vec4(seat.x,roll.z,seat.y,1.)).xyz);
    vec3 across=mat3(modelViewMatrix)*vec3(exposures.w,0.,-exposures.z);
    vec3 towards=mat3(modelViewMatrix)*vec3(exposures.z,0.,exposures.w);
    float look=dot(towards,sight);
    float heightInFrame=fract((1.-uv.y)*3.);
    float pilot=step(1.5,abs(sway.z));
    uniformHem=pilot*step(1.8,roll.z)*smoothstep(.595,.701,heightInFrame);
    vec2 face=normalize(vec2(dot(across,sight),look)+vec2(.0001));
    // Take a horizontal section through the sitter. The support of its
    // ellipse in the screen tangent gives the span of both exposures.
    vec2 axis=exposures.xy;
    float base=uv.x-axis.x*roll.x;
    vec2 tang=normalize(vec2(face.y,-face.x)*seat.zw);
    float u=dot(tang,axis);
    float a=sign(face.y)*u,b=-sign(face.x)*u;
    float forward=abs(face.y);
    float choose=smoothstep(.516,.636,forward);
    // Pull both views toward the common three-quarter exposure:
    // brow, nearer eye, ear. Don't move the chin separately from the face.
    float headshot=1.-smoothstep(.302,.426,heightInFrame);
    float narrow=1.-b*b;
    float side=sign(face.x*face.y);
    float aim=step(0.,face.y)*(.24+.76*headshot);
    float pivot=1.-smoothstep(.006,.095,abs(forward-.576));
    float matchView=aim*(.51+.49*pivot);
    a+=side*narrow*(.543+.104*b)*matchView*(1.-smoothstep(.605,.997,forward));
    b+=narrow*(.476-.047*b)*matchView*smoothstep(.034,.586,forward);
    a=clamp(a,-.985,.985);b=clamp(b,-.985,.985);
    negativeUV=vec3(base+roll.y+roll.x*b,base+(face.y<0.?2.*roll.y:0.)+roll.x*a,choose);
    float head=sway.x*sway.x*motion;
    transformed.z+=head*sign(sway.z)*(.011*sin(trip*2.26+sway.y)+.013*sin(trip*.98));
    transformed.x+=head*(.017*cos(trip*1.47+sway.y)+.005*sin(trip*7.));
    transformed.y+=head*(.004*cos(trip*2.92+sway.y));`), s.fragmentShader = `uniform float fade;varying vec3 negativeUV; varying float uniformHem;
` + s.fragmentShader.replace("#include <map_fragment>", `
    // Through the sash, the profile is paramount; through the windscreen,
    // use the other camera. Blend across a short range of incidence.
    vec4 sideShot=texture2D(map,vec2(negativeUV.x,vMapUv.y));
    vec4 straight=texture2D(map,vec2(negativeUV.y,vMapUv.y));
    vec4 exposure=mix(sideShot,straight,negativeUV.z);
    // The cuffs now reach the two levers, not the lapel.
    exposure.rgb=mix(exposure.rgb,vec3(.013,.023,.042),uniformHem);
    diffuseColor*=exposure;`).replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>
    if(fade<.999&&fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))>fade)discard;`);
  }, (time, heals, eye, reduce) => {
    motor || visible(map, Math.hypot(eye.x, Math.max(0, Math.abs(tram.position.z - eye.z) - 6))), clock.value = time, motion3.value = reduce ? 0 : motor ? 0.166 * heals[2] + 0.326 * Math.min(1, car.velocity * 0.34) : 0.31 * heals[2] + 0.69 * Math.min(1, car.velocity * 0.38);
  };
}

// grip.js
import * as T22 from "three";
var { PI: PI8, sin: sin9, cos: cos9 } = Math;
function hold(b2, side3, person, at, end, cloth2) {
  let { p: ring2, dye: tone, uv: map, path } = end, pos3 = [], uv = [], ink7 = [], ix = [], outline = [], n = 16;
  function sew(k, j, m) {
    if (j && k) {
      let d2 = pos3.length / 3 - 1, c = d2 - 1, a2 = c - m - 1, h4 = a2 + 1;
      ix.push(a2, h4, d2, a2, d2, c);
    }
  }
  function grain2(p2, normal3, t, k, weight) {
    pos3.push(p2.x, p2.y, p2.z);
    let roll2 = 0.892 + 0.078 * cos9(t + 0.63 * sin9(k * 5.2));
    uv.push(roll2, 1 - (8 + 560 * (0.826 + 0.062 * sin9(k * 4.1 + cos9(t) * 0.8))) / 1728);
    let edge4 = 0.612 + normal3.y * 0.222 + 0.098 * side3 * normal3.x;
    ink7.push(weight * (person ? 1 : edge4));
  }
  let wrist2 = path.getPoint(1), radius = (pos4) => vec(...pos4).sub(wrist2).normalize(), start = ring2.length / 3 - n - 1;
  for (let l = 0; l <= n; l++) {
    let a2 = start + l;
    pos3.push(...ring2.slice(3 * a2, 3 * a2 + 3)), uv.push(...map.slice(2 * a2, 2 * a2 + 2)), ink7.push(person ? 0.78 : tone[a2]);
  }
  let palm = [
    // u, v, depth; transverse & vertical radii; ambient
    [17, -60, 43, 25, 24, 0.986],
    [15, -55, 41, 26, 23, 0.992],
    [12, -48, 39, 29, 20, 1.032],
    [9, -41, 35, 30.8, 19, 1.039],
    [7, -33, 32, 32, 17.5, 1.052],
    [6, -25, 31, 32, 17, 0.991],
    [5, -18, 29, 30.9, 16, 1],
    [4, -11, 28, 30, 15, 1.021],
    [4, -4, 27, 29, 14.3, 1.043],
    [4, 4, 26, 28, 13.7, 1.03],
    [4, 11, 26, 26.2, 13.1, 1.021],
    [4, 18, 25, 25, 12.7, 1.067],
    [5, 24, 25, 22.2, 11, 1.052],
    [5, 29, 25, 16.1, 8, 0.981],
    [5, 32, 25, 8.4, 5, 0.98],
    [5, 33, 25, 0.4, 0.4, 0.86]
  ];
  for (let [i, [x, y, z, rx, rz, a2]] of palm.entries()) {
    let base2 = at(x * 1e-3, y * 1e-3, z * 1e-3);
    for (let l = 0; l <= n; l++) {
      let t = l * 2 * PI8 / n, crest2 = Math.max(cos9(t), 0) ** 3, ridge = (0.52 + 0.42 * sin9((y + 2) * 0.42)) * Math.sin(t * 5 + 0.34) * crest2, p2 = at((x - side3 * rx * sin9(t)) * 1e-3, y * 1e-3, (z + rz * cos9(t) + ridge) * 1e-3), normal3 = p2.clone().sub(base2).normalize();
      if (i < 3) {
        let a3 = start + l, source = vec(...ring2.slice(3 * a3, 3 * a3 + 3)), delta = source.clone().sub(wrist2).add(base2);
        p2.lerp(delta, 0.85 - 0.33 * i), normal3.lerp(radius(source.toArray()), 0.85 - 0.33 * i);
      }
      grain2(p2, normal3, t, i / 16, a2), sew(i + 1, l, n);
    }
  }
  grid(outline, 0, n, palm.length, 7, 7, !0);
  let nail = new T22.SphereGeometry(1, 10, 5), lacquer3 = person ? 12944739 : 15249040;
  function digit(rows3, r2, finger) {
    let hull = rows3.map(([x, y, z]) => at(1e-3 * x, 1e-3 * y, 1e-3 * z)), path2 = new T22.CatmullRomCurve3(hull), m = 10, start2 = pos3.length / 3, count = 2 * (rows3.length - 1), axis2 = at(0, 1, 0).sub(at(0, 0, 0)).normalize();
    finger === 4 && axis2.copy(at(-0.38, 0.72, -0.11).sub(at(0, 0, 0))).normalize();
    for (let j = 0; j <= count; j++) {
      let k = j / count, [, , , u, v = 1] = rows3[j >> 1], mid = !!(j % 2), w2 = (mid ? (u + rows3[j + 1 >> 1][3]) * 0.5 : u) * r2 * 1e-3, h4 = mid ? (v + (rows3[j + 1 >> 1][4] || 1)) * 0.5 : v, a2 = path2.getPoint(k), t = path2.getTangent(k), f = t.clone().cross(axis2).normalize(), l = f.clone().cross(t).normalize();
      for (let b3 = 0; b3 <= m; b3++) {
        let phi = b3 * 2 * PI8 / m, normal3 = f.clone().multiplyScalar(cos9(phi)).addScaledVector(l, sin9(phi)), p2 = a2.clone().addScaledVector(normal3, w2);
        grain2(p2, normal3, phi, k + 0.173 * finger, h4 * (1 - 0.117 * sin9(phi) ** 6)), sew(j, b3, m);
      }
      if (j === count - 3) {
        let out2 = f.clone().multiplyScalar(finger === 4 ? side3 : -side3), q2 = new T22.Quaternion().setFromRotationMatrix(
          new T22.Matrix4().makeBasis(t.clone().cross(out2), t, out2)
        );
        b2.add(
          nail,
          ...a2.clone().addScaledVector(out2, w2 * 0.83).toArray(),
          43e-4,
          537e-5,
          147e-5,
          lacquer3,
          null,
          q2
        );
      }
    }
    grid(outline, start2, m, count, 4, 6, !0);
  }
  for (let j = 0; j < 4; j++) {
    let y = 22 - j * 14.6, w2 = 8.29 - Math.max(0, j - 1) * 0.57, y2 = y - 1.5 + 0.85 * j;
    digit([
      [8, y, 27, 1.17, 0.981],
      [14, y, 24, 1.09, 1.057],
      [18, y, 20, 1.04, 1.02],
      [21, y, 15, 0.978, 1],
      [22.4, y2, 11, 1.03, 1.081],
      [22.9, y2, 8, 0.966, 0.94],
      [23.2, y2, 5, 0.93, 1],
      [22.5, y2, 1, 0.904, 0.98],
      [21.3, y2, -4, 0.96, 0.978],
      [19, y2, -8, 0.922, 0.96],
      [16, y2, -12, 0.858, 0.836],
      [11, y, -15, 0.86, 0.86],
      [5, y, -17, 0.827, 0.915],
      [0.7 * j, y, -16, 0.7, 0.842],
      [-3 + j, y, -15, 0.416, 0.788],
      [-4.1 + j, y, -14.6, 0.025, 0.725]
    ], w2, j);
  }
  digit([
    [-9, -30, 32, 1.18],
    [-14, -25, 26, 1.09],
    [-18, -18, 19, 0.979],
    [-20, -12, 14, 0.924],
    [-21, -6, 10, 1.026],
    [-21, 0.1, 7, 0.942],
    [-20, 6, 5, 0.88],
    [-18, 10, 4, 0.63],
    [-17, 12, 4, 0.08]
  ], 10.4, 4);
  let g = new T22.BufferGeometry();
  g.setAttribute("position", new T22.Float32BufferAttribute(pos3, 3)), g.setAttribute("uv", new T22.Float32BufferAttribute(uv, 2)), g.setAttribute("dye", new T22.Float32BufferAttribute(ink7, 1)), g.setIndex(ix), g.userData.pencil = outline, g.computeVertexNormals(), b2.add(g, 0, 0, 0, 1, 1, 1, person ? 10050881 : 16379882, person ? null : cloth2);
}

// winder.js
import * as T23 from "three";
var { sin: sin10, cos: cos10, PI: PI9 } = Math;
function enamel() {
  return label("car", 448, 448, (g) => {
    let r2 = random(925);
    g.translate(224, 224);
    let rim7 = g.createRadialGradient(-31, -73, 34, 0, 0, 224);
    for (let [d2, c] of [[0, "#fffbe9"], [0.74, "#f4e3c5"], [0.94, "#e0c999"], [1, "#ad8555"]])
      rim7.addColorStop(d2, c);
    g.fillStyle = rim7, g.fillRect(-224, -224, 448, 448);
    for (let i = 0; i < 32e3; i++)
      g.fillStyle = i % 2 ? "#7f421112" : "#fff5ed33", g.fillRect(448 * r2() - 224, 448 * r2() - 224, 1, 1.6);
    let ring2 = (q2, c, w2) => {
      g.beginPath(), g.arc(0, 0, q2, 0, 2 * PI9), g.strokeStyle = c, g.lineWidth = w2, g.stroke();
    }, ticks = (a2, n, long, short) => {
      for (let i = 0; i < 60; i++) {
        g.fillStyle = "#382616";
        let d2 = i % 5 === 0 ? long : short, w2 = i % 5 === 0 ? n : n * 0.438;
        g.fillRect(-w2 * 0.5, -a2, w2, d2), g.rotate(PI9 / 30);
      }
    };
    ring2(215, "#634323", 3), ring2(198, "#634323", 1.5), ticks(213, 6.1, 19, 12), g.textAlign = "center", g.fillStyle = "#342519", g.font = "bold 54px Georgia,serif";
    for (let j = 1; j <= 12; j++) if (j !== 6) {
      let a2 = PI9 * j / 6, dist2 = j === 12 ? 153 : 157;
      g.fillText(j + "", sin10(a2) * dist2, 17 - cos10(a2) * dist2);
    }
    g.font = "bold 17px Georgia,serif", g.fillText("M A R K E T", 0, -69), g.font = "13px Georgia,serif", g.fillText("17 JEWELS", 0, -49), g.fillText("SWISS", 0, 185), g.translate(0, 107), ring2(60, "#9c7445", 3), ring2(56, "#fffaee", 3);
    for (let j = 1; j < 55; j += 2) ring2(j, "#96775277", 1);
    ticks(53, 2.4, 7.8, 3.9), g.font = "bold 15px Georgia,serif", g.fillText("60", 0, -25), g.fillText("30", 0, 35);
  });
}
function winder(b2, { path, rs }, fade) {
  let centre2 = path.getPoint(0.931), forward2 = path.getTangent(0.931).normalize(), speed2 = path.getPoint(0.931 + 1e-3).distanceTo(path.getPoint(0.931 - 1e-3)) / 2e-3, z = vec(0.733, 0.58, -0.414).projectOnPlane(forward2).normalize(), x = forward2.negate(), y = z.clone().cross(x).normalize(), q2 = new T23.Quaternion().setFromRotationMatrix(new T23.Matrix4().makeBasis(x, y, z)), radius = (k) => {
    let j = 16 * k, i = j | 0;
    return rs[i] + (j - i) * (rs[i + 1] - rs[i]);
  }, origin = centre2.clone().addScaledVector(z, radius(0.931) + 236e-5), local = (u, v, h4) => vec(u * 1e-3, v * 1e-3, h4 * 1e-3).applyQuaternion(q2).add(origin), band4 = (u, a2, h4 = 0) => {
    let k = 0.931 - u * 1e-3 / speed2, n = z.clone().multiplyScalar(cos10(a2)).addScaledVector(y, sin10(a2));
    return n.projectOnPlane(path.getTangent(k)).normalize(), path.getPoint(k).addScaledVector(n, radius(k) + h4 * 1e-3);
  }, seam4 = [
    [-9, -2.3],
    [-9, 1.8],
    [-8.6, 2.91],
    [-7.1, 3.1],
    [-5.9, 3.22],
    [0, 3.35],
    [6, 3.22],
    [7.1, 3.1],
    [8.6, 2.91],
    [9, 1.8],
    [9, -2.3]
  ], p2 = [], uv = [], ink7 = [], ix = [];
  for (let j = 0; j <= 50; j++) {
    let a2 = j * 2 * PI9 / 50;
    for (let [i, [u, lift]] of seam4.entries()) {
      let pt = band4(u, a2, lift), r2 = p2.length / 3, v = r2 - seam4.length;
      p2.push(...pt.toArray()), uv.push(0, 0), ink7.push((lift < 2 ? 0.46 : i === 2 || i === 8 ? 1.41 : 0.951) + 0.13 * sin10(5 * j) + 0.031 * cos10(3 * i)), i && j && ix.push(v - 1, v, r2, v - 1, r2, r2 - 1);
    }
  }
  let g = new T23.BufferGeometry();
  g.setAttribute("position", new T23.Float32BufferAttribute(p2, 3)), g.setAttribute("uv", new T23.Float32BufferAttribute(uv, 2)), g.setAttribute("dye", new T23.Float32BufferAttribute(ink7, 1)), g.setIndex(ix), g.computeVertexNormals(), b2.add(g, 0, 0, 0, 1, 1, 1, 5646101);
  let rod = (a2, b22, w2, c, n = 6) => b2.rod(a2.toArray(), b22.toArray(), w2 * 1e-3, c, null, n), gold4 = 16305532, antique = 12353598;
  for (let s of [-1, 1]) {
    for (let i = 0; i < 38; i++) {
      let a2 = 0.728 + i * 0.127;
      rod(band4(s * 7.26, a2, 3.19), band4(s * 7.26, a2 + 0.087, 3.22), 0.229, 15053694, 4);
    }
    let v = 18.3 * s;
    for (let side3 of [-1, 1]) {
      let x2 = side3 * 9.63;
      rod(local(x2 * 0.68, s * 13.81, 1.32), local(x2, v, -1.6), 1.39, antique, 7), rod(local(x2 * 0.72, s * 14.19, 2.23), local(x2, v, -1.56), 0.81, gold4), rod(local(x2, v, -1.56), band4(x2, s * 0.744, 1.72), 1.16, gold4);
    }
    rod(band4(-10.2, s * 0.744, 1.72), band4(10.2, s * 0.744, 1.72), 0.91, antique);
  }
  let turn7 = q2.clone().multiply(new T23.Quaternion().setFromAxisAngle(vec(1, 0, 0), PI9 * 0.5));
  function bezel(signal, rows3) {
    let geo = new T23.LatheGeometry(rows3.map(([r2, u]) => new T23.Vector2(r2, u)), 52);
    b2.add(geo, ...origin.toArray(), 1e-3, 1e-3, 1e-3, signal, null, turn7);
  }
  bezel(antique, [[0.1, -0.84], [13.8, -0.719], [15.44, -0.19], [16.27, 0.41], [16.63, 0.59], [16.92, 1.7], [16.48, 2.22]]), bezel(gold4, [[16.54, 2.16], [16.81, 2.45], [16.46, 3.39], [15.29, 4.12], [14.54, 4.414], [13.99, 4.171], [13.92, 3.38]]), bezel(8475175, [[16.74, 1.69], [16.97, 1.734], [16.58, 2.191]]), bezel(16773044, [[13.8, 3.96], [13.36, 3.53], [13.28, 2.52], [0.01, 2.52]]);
  for (let i = 0; i < 5; i++) rod(local(16.5 + i * 0.54, 0, 1.71), local(17.02 + i * 0.54, 0, 1.71), i % 2 ? 2.19 : 2.42, i % 2 ? antique : gold4, 12);
  let parts = new T23.Group();
  parts.name = "The driver’s watch", parts.quaternion.copy(q2), parts.position.copy(origin);
  let dial3 = fade(basic(enamel()));
  b2.add(new T23.CircleGeometry(0.013462, 48), ...local(0, 0, 2.809).toArray(), 1, 1, 1, 16777215, dial3, q2);
  let nib = fade(new T23.MeshBasicMaterial({ color: 1516601, side: T23.DoubleSide })), oxide = fade(new T23.MeshBasicMaterial({ color: 9641749, side: T23.DoubleSide })), hand2 = (length, width, tail, y2, height2, paint4) => {
    let g2 = new T23.Shape();
    g2.moveTo(0, -tail), g2.lineTo(-width * 0.58, -tail * 0.48), g2.lineTo(-width * 0.39, length * 0.453), g2.lineTo(-width * 0.98, length * 0.596), g2.lineTo(0, length), g2.lineTo(width * 0.98, length * 0.596), g2.lineTo(width * 0.39, length * 0.453), g2.lineTo(width * 0.58, -tail * 0.48), g2.closePath();
    let m = new T23.Mesh(new T23.ShapeGeometry(g2), paint4);
    return m.scale.setScalar(1e-3), m.position.set(0, y2 * 1e-3, height2 * 1e-3), parts.add(m), m;
  }, sub = hand2(3.21, 0.182, 1.431, -6.43, 2.98, oxide), hour = hand2(8.697, 0.724, 1.96, 0, 3.14, nib), minute = hand2(12.605, 0.497, 2.082, 0, 3.32, nib);
  for (let [v, d2] of [[0, 0.54], [-6.43, 0.23]]) rod(local(0, v, 3.01), local(0, v, 3.64), d2, gold4, 10);
  return { parts, tick: (t2) => {
    let sec = 32663 + Math.floor(t2 * 5) / 5;
    hour.rotation.z = -2 * PI9 * sec / 43200, minute.rotation.z = -2 * PI9 * sec / 3600, sub.rotation.z = -2 * PI9 * sec / 60;
  } };
}

// posy.js
import * as T24 from "three";
var { sin: sin11, cos: cos11, PI: PI10 } = Math, silk = 11808565;
function pleat2(a2, v) {
  return 1 + 0.047 * cos11(13 * a2 + v * 0.91) + 0.023 * sin11(9 * a2);
}
var wrap = (a2, v, h4 = 0) => {
  let r2 = (0.026 + 0.06 * v) * pleat2(a2, v) + h4;
  return vec(-0.278 + 0.021 * v + sin11(a2) * r2, 0.9835 + 0.175 * v, -0.636 + 0.017 * v + cos11(a2) * r2);
};
function sweep(b2, points2, radii, c, n = 6, steps4 = 10) {
  let curve2 = new T24.CatmullRomCurve3(points2), g = new T24.TubeGeometry(curve2, steps4, 1e-3, n), { position, normal: normal3 } = g.attributes;
  for (let j = 0; j <= steps4; j++) {
    let x = j / steps4 * (radii.length - 1), k = Math.min(x | 0, radii.length - 2), rad3 = 1e-3 * (radii[k] + (x - k) * (radii[k + 1] - radii[k]) - 1);
    for (let i = 0; i <= n; i++) {
      let m = j * (n + 1) + i, v = vec().fromBufferAttribute(position, m).addScaledVector(vec().fromBufferAttribute(normal3, m), rad3);
      position.setXYZ(m, ...v.toArray());
    }
  }
  let trace2 = [];
  grid(trace2, 0, n, steps4, 4, Math.ceil(steps4 / 2), !0), g.userData.pencil = trace2, g.computeVertexNormals(), b2.add(g, 0, 0, 0, 1, 1, 1, c);
}
function visitingCard() {
  return paint(520, 293, (g) => {
    g.fillStyle = "#f5e3be", g.fillRect(0, 0, 520, 293);
    let r2 = random(1496);
    for (let j = 0; j < 24093; j++)
      g.fillStyle = r2() < 0.5 ? "#63302613" : "#fff9ec57", g.fillRect(r2() * 520, r2() * 293, 0.3 + r2() * 2, 0.18 + r2() * 1.61);
    g.strokeStyle = "#965440", g.lineWidth = 4, g.strokeRect(10, 10, 500, 273), g.lineWidth = 1.4, g.strokeRect(17, 17, 486, 259), g.textAlign = "center", g.fillStyle = "#723123", g.font = "32px Block, sans-serif", g.fillText("M A R K E T   •   F L O R I S T", 260, 60, 405), g.save(), g.translate(254, 145), g.rotate(-0.041), g.font = "italic 89px Georgia,serif", g.fillStyle = "#293239", g.fillText("For Rose", 0, 11, 421), g.restore(), g.font = "italic 40px Georgia,serif", g.fillText("City Hall  ·  Nine o’clock", 260, 220, 445), g.fillStyle = "#713d26", g.beginPath(), g.arc(260, 262, 13, 0, PI10 * 2), g.fill();
  });
}
function trim(b2, face2) {
  let ribbon = new T24.CylinderGeometry(1, 1, 1, 39, 4, !0), p2 = ribbon.attributes.position;
  for (let i = 0; i < p2.count; i++) {
    let a2 = i % 40 * PI10 * 2 / 39, j = i / 40 | 0, h4 = 0.479 + 8e-3 * sin11(4 * a2) + (2 - j) * 0.014;
    p2.setXYZ(i, ...wrap(a2, h4, 9e-4 + 39e-5 * sin11(j * PI10 / 4)).toArray());
  }
  ribbon.computeVertexNormals(), b2.add(ribbon, 0, 0, 0, 1, 1, 1, silk);
  let q2 = new T24.Quaternion().setFromEuler(new T24.Euler(0.132, -1.403, -0.137, "YXZ")), tag = vec(-0.346, 1.111, -0.612), local = (x, y, z) => vec(x, y, z).applyQuaternion(q2).add(tag), card = new T24.PlaneGeometry(0.083, 0.0468, 5, 4), v = card.attributes.position;
  for (let i = 0; i < v.count; i++) {
    let x = v.getX(i);
    v.setZ(i, 1.37 * x * x), Math.abs(x) > 0.04 && Math.abs(v.getY(i)) > 0.02 && v.setX(i, x * 0.975);
  }
  card.computeVertexNormals(), b2.add(card, ...tag.toArray(), 1, 1, 1, 16774118, face2(basic(visitingCard(), { side: T24.DoubleSide })), q2);
  let hole = local(0, -0.0184, 31e-5), knot = wrap(-1.217, 0.481, 6e-3);
  b2.add(new T24.TorusGeometry(216e-5, 535e-6, 5, 13), ...hole.toArray(), 1, 1, 1, 12024627, null, q2);
  for (let s of [-1, 1]) {
    let pt = (z, y, x) => knot.clone().add(vec(x, y, z * s));
    sweep(b2, [hole, pt(3e-3, 0.012, -0.016), pt(2e-3, 5e-3, -9e-3), knot], [0.7, 0.51, 0.65], 10365219, 5, 6), sweep(b2, [
      knot,
      pt(0.012, 6e-3, -8e-3),
      pt(0.021, 4e-3, -6e-3),
      pt(0.019, -1e-3, -4e-3),
      pt(0.012, -1e-3, -6e-3),
      knot
    ], [1.2, 1.7, 1.25, 1.57], silk), sweep(
      b2,
      [knot, pt(9e-3, -4e-3, -2e-3), pt(0.011, -0.02, -4e-3), pt(0.021, -0.035, 3e-3)],
      [1.9, 1.7, 1.51, 1.83],
      12596273
    );
  }
}
function gloves(b2, coat3) {
  for (let s of [-1, 1]) {
    let y = s < 0 ? 1.012 : 1.037, elbow2 = [-0.29 + s * 0.17, 0.962, -0.715 + s * 0.038], cuff = vec(-0.277 + s * 0.101, y - 0.014, -0.659);
    coat3(s, cuff, elbow2);
    let heel = vec(-0.273 + s * 0.079, y - 9e-3, -0.641), palm = vec(-0.273 + s * (s < 0 ? 0.061 : 0.064), y, -0.611), deck = vec(-0.271 + s * 0.046, y + 6e-3, -0.593);
    sweep(b2, [cuff, heel, palm, deck], [27, 25, 22, 15], 16049869, 12, 11);
    let ct = heel.clone().lerp(palm, 0.41);
    b2.add(new T24.SphereGeometry(1, 12, 7), ...ct.toArray(), 0.023, 0.031, 0.031, 16049869);
    for (let i = 0; i < 4; i++) {
      let level3 = y + 0.026 - i * 0.0138, v = (level3 - 0.9835) / 0.175, from = palm.clone().add(vec(2e-3 * s, level3 - y, 0)), rc = 7e-3 + (3 - i) * 2e-4, p2 = (a2, y2) => wrap(s * a2, v + y2 / 0.175, rc);
      sweep(
        b2,
        [from, p2(1.19, 1e-3), p2(0.88, 0), p2(0.58, -2e-3), p2(0.287, -5e-3), p2(0.145, -6e-3)],
        [8, 7.65, 7.29, 6.67, 6, 0.43],
        i === 3 ? 14993582 : 16049869,
        8,
        11
      );
    }
    let ridge = palm.clone().add(vec(4e-3 * s, 0.02, -0.013)), thumb = wrap(s * 1.01, (y + 0.042 - 0.9835) / 0.175, 0.01);
    if (sweep(
      b2,
      [ct, ridge, wrap(s * 1.47, (y + 0.036 - 0.9835) / 0.175, 0.012), thumb],
      [13, 12, 10, 8, 0.3],
      16049869,
      9,
      12
    ), s < 0) {
      for (let i of [-1, 0, 1]) {
        let a2 = heel.clone().add(vec(-0.016, 0.011 * i, 0.016)), e = ridge.clone().add(vec(-0.014, 0.011 * i - 0.021, 0.019)), v = a2.clone().lerp(e, 0.46);
        v.x -= 3e-3, sweep(b2, [a2, v, e], [0.13, 0.584, 0.18], 13282962, 4, 5);
      }
      let button = heel.clone().add(vec(-0.021, 0.019, 5e-3));
      b2.add(new T24.SphereGeometry(1, 10, 6), ...button.toArray(), 4e-3, 5e-3, 5e-3, 16774127);
    }
  }
}

// traffic-riders.js
var { sin: sin12, cos: cos12, PI: PI11 } = Math;
function sleeve2(b2, side3, person, wrist2, cloth2, elbow2) {
  let turn7 = (a2, h4, z) => vec(0.32 + a2 * side3, h4, z), guard = person === 2, control = guard ? [
    vec(-0.29 + side3 * 0.102, 1.106, -0.804),
    vec(-0.291 + side3 * 0.136, 1.139, -0.781 + side3 * 0.028),
    vec(-0.28 + side3 * 0.158, 1.098, -0.756 + side3 * 0.028),
    vec(-0.282 + side3 * 0.175, 1.039, -0.74 + side3 * 0.027),
    vec(...elbow2),
    vec(-0.278 + side3 * 0.137, 0.976, -0.674),
    wrist2
  ] : [
    turn7(0.12, 1.147, -0.041),
    turn7(0.158, 1.18, -0.03),
    turn7(0.181, 1.155, -5e-3),
    turn7(0.196, 1.073, 0.032),
    turn7(0.195, 1.038, 0.059),
    turn7(0.188, 1.036, 0.092),
    turn7(0.174, 1.08, 0.161),
    wrist2
  ], path = new T25.CatmullRomCurve3(control), p2 = [], uv = [], dye = [], index = [], rs = guard ? [0.032, 0.048, 0.053, 0.057, 0.061, 0.059, 0.05, 0.046, 0.045, 0.042, 0.047, 0.052, 0.047, 0.046, 0.047, 0.049, 0.044] : person ? [0.027, 0.058, 0.061, 0.054, 0.053, 0.043, 0.041, 0.04, 0.042, 0.038, 0.036, 0.032, 0.032, 0.029, 0.026, 0.032, 0.023] : [0.031, 0.062, 0.068, 0.059, 0.057, 0.047, 0.044, 0.043, 0.045, 0.042, 0.041, 0.039, 0.036, 0.032, 0.029, 0.026, 0.025], along = 32, n = 16;
  for (let j = 0; j <= along; j++) {
    let k = j / along, a2 = path.getPoint(k), t = path.getTangent(k), normal3 = t.clone().cross(vec(1, 0, 0)).normalize(), run3 = t.clone().cross(normal3).normalize(), dot = Math.floor(j * 0.5), r2 = (j % 2 ? (rs[dot] + rs[dot + 1]) * 0.5 : rs[dot]) * (1 + 0.013 * Math.sin(j * 5.3));
    for (let l = 0; l <= n; l++) {
      let phi = l * 2 * PI11 / n, wobble = 1 + (guard || k < 0.75 ? 0.043 : 8e-3) * sin12(phi * 4 + j * 1.24), v = a2.clone().addScaledVector(normal3, r2 * cos12(phi) * wobble).addScaledVector(run3, r2 * sin12(phi));
      p2.push(v.x, v.y, v.z);
      let h4 = guard ? k : person ? k * 0.899 : k < 0.71 ? k * 0.857 : 0.61 + (k - 0.71) * 0.951, wrap3 = guard ? 0.875 + 0.119 * cos12(phi) : 0.892 + 0.078 * cos12(phi);
      uv.push(wrap3, 1 - (person * 576 + 8 + 560 * h4) / 1728);
      let sky = (normal3.y * cos12(phi) + run3.y * sin12(phi)) * 0.28, outside = (normal3.x * cos12(phi) + run3.x * sin12(phi)) * side3;
      if (dye.push(0.599 + sky + 0.103 * outside + 0.029 * sin12(j * 2.4 + phi * 2.1)), j && l) {
        let u = j * (n + 1) + l, v2 = u - n - 1;
        index.push(v2 - 1, v2, u, v2 - 1, u, u - 1);
      }
    }
  }
  let g = new T25.BufferGeometry();
  return g.setAttribute("position", new T25.Float32BufferAttribute(p2, 3)), g.setAttribute("uv", new T25.Float32BufferAttribute(uv, 2)), g.setAttribute("dye", new T25.Float32BufferAttribute(dye, 1)), g.setIndex(index), g.computeVertexNormals(), b2.add(g, 0, 0, 0, 1, 1, 1, 16379882, cloth2), { p: p2, uv, dye, path, rs };
}
function driver(b2, person, cloth2, fade) {
  let watch;
  for (let side3 of [-1, 1]) {
    let a2 = side3 === 1 ? 0.463 : 0.32, origin = vec(0.32 + side3 * 0.149 * cos12(a2), 1.115 + 0.11 * sin12(a2), 0.262 + 0.089 * sin12(a2)), ray = vec(side3 * cos12(a2), 0.776 * sin12(a2), 0.63 * sin12(a2)), tan = vec(-side3 * sin12(a2), 0.776 * cos12(a2), 0.63 * cos12(a2)), norm = vec(0, 0.63, -0.776), at = (u, v, d2) => origin.clone().addScaledVector(ray, u).addScaledVector(tan, v).addScaledVector(norm, d2), wrist2 = at(0.018, -0.065, 0.044), end = sleeve2(b2, side3, person, wrist2, cloth2);
    hold(b2, side3, person, at, end, cloth2), !person && side3 === 1 && (watch = winder(b2, end, (m) => fading(m, fade)));
  }
  return watch;
}
function parcel(b2, fade, print) {
  let paper3 = fading(petals(print), fade), base2 = vec(-0.278, 1.071, -0.636), wrap3 = new T25.CylinderGeometry(0.086, 0.026, 0.175, 39, 6, !0), p2 = wrap3.attributes.position, ink7 = [];
  for (let j = 0; j < p2.count; j++) {
    let rim7 = 1 - Math.floor(j / 40) / 6, phi = j % 40 * 2 * PI11 / 39, fold3 = pleat2(phi, rim7) - 1;
    p2.setXYZ(
      j,
      p2.getX(j) * (1 + fold3) + 0.021 * rim7,
      p2.getY(j) + (0.019 * sin12(3 * phi) + 0.011 * cos12(2 * phi) - 0.018 * cos12(phi)) * rim7 ** 4,
      p2.getZ(j) * (1 + fold3) + 0.017 * rim7
    ), ink7.push(0.873 + 2.4 * fold3 - 0.128 * rim7);
  }
  wrap3.setAttribute("dye", new T25.Float32BufferAttribute(ink7, 1)), wrap3.computeVertexNormals();
  let stock2 = fading(new T25.MeshPhongMaterial({ map: print, side: T25.DoubleSide, vertexColors: !0, shininess: 6, specular: 1182473 }), fade);
  b2.add(wrap3, ...base2.toArray(), 1, 1, 1, 16770244, stock2, null, [0.01, 0.012, 0.98, 0.474]);
  for (let j = 0; j < 11; j++) {
    let a2 = j * 2.399, r2 = 0.0215 * Math.sqrt(j), x = base2.x + 0.019 + r2 * cos12(a2), y = base2.y + 0.139 - r2 * 0.535 + 8e-3 * cos12(a2), z = base2.z + 0.022 + r2 * sin12(a2), c = [16772322, 16740457, 16774120, 14236496, 16754591][j % 5];
    stem(b2, [base2.x, 1.017, base2.z], [x, y, z], 0.026 + j % 3 * 278e-5, c, a2, 3 + j % 2, paper3);
  }
  trim(b2, (m) => fading(m, fade));
}
function fading(m, fade) {
  let apply = m.onBeforeCompile, key = m.customProgramCacheKey();
  return m.customProgramCacheKey = () => key + " car glass", m.onBeforeCompile = (s) => {
    apply.call(m, s), m.isMeshPhongMaterial && (s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", `
   vec3 nw=inverseTransformDirection(normal,viewMatrix);
   vec3 eye=normalize(vViewPosition);
   float knuckle=pow(clamp(dot(nw,normalize(vec3(.23,.7,.69))),.0,1.),3.);
   float glow=pow(clamp(1.-abs(dot(normal,eye)),.0,1.),2.);
   float sky=.52+.48*nw.y;
   vec3 c=diffuseColor.rgb;
   outgoingLight=outgoingLight*.312+c*(.253+.51*sky*sky+.344*knuckle)+
     (glow*.091+.056*knuckle)*vec3(.98,.823,.625);
   #include <opaque_fragment>`)), s.uniforms.fade = fade, s.fragmentShader = `uniform float fade;
` + s.fragmentShader.replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>
   if(fade<.999&&fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))>fade)discard;`);
  }, m;
}
async function motorists() {
  let [map, forms, print] = await Promise.all([
    texture("scene/riders.webp", !1, 5),
    fetch("seats.json").then((r2) => {
      if (!r2.ok) throw Error("Missing car profiles");
      return r2.json();
    }),
    texture("scene/posy.webp", !1, 4)
  ]);
  return (cars) => {
    let journeys = [];
    for (let [n, v] of cars.filter((v2) => v2.userData.moving).entries()) {
      let positions = [[0.32, 0.732, -0.068, 1, n]];
      n || positions.push([-0.291, 0.743, -0.809, 1, 2]);
      let tick = occupants(v, map, forms, positions, !0), fade = v.userData.fade, lit2 = fading(new T25.MeshPhongMaterial({ side: T25.DoubleSide, vertexColors: !0, shininess: 6, specular: 1642764 }), fade), cloth2 = fading(basic(map, { side: T25.DoubleSide }), fade), b2 = new Batch(lit2), watch = driver(b2, n, cloth2, fade);
      laps(b2, n), n || (laps(b2, 2), parcel(b2, fade, print), cradle(b2, cloth2), luminous(b2, (m) => fading(m, fade)));
      let small = b2.flush(v, !1);
      watch && small.add(watch.parts);
      let needle = new T25.Mesh(
        new T25.BoxGeometry(34e-4, 0.034, 2e-3),
        fading(new T25.MeshBasicMaterial({ color: 15421229 }), fade)
      );
      needle.position.set(0.458, 1.106, 0.448), small.add(needle), small.userData.section = (near, age) => {
        if (small.visible = near, !near) return;
        let mph = Math.abs(v.userData.velocity || 0) * 2.23694;
        needle.position.x = 0.458 - 276e-5 * mph, watch?.tick(age);
      }, journeys.push({ v, tick });
    }
    return (t, heals, eye, reduce) => {
      let d2 = 1 / 0;
      for (let { v, tick } of journeys)
        d2 = Math.min(d2, Math.hypot(eye.x - v.position.x, eye.z - v.position.z)), tick(t, heals, eye, reduce);
      visible(map, d2);
      let cab = journeys[0].v.position;
      visible(print, Math.hypot(eye.x - cab.x, eye.z - cab.z + 0.8));
    };
  };
}
function laps(b2, n) {
  let guest = n === 2, x = guest ? -0.28 : 0.32, z = guest ? -0.808 : -0.069, fabric = [2171697, 5451037, 10060970][n], knee = new T25.SphereGeometry(1, 12, 7);
  for (let side3 of [-1, 1]) {
    let a2 = x + 0.083 * side3, k = a2 + 0.013 * side3, f = guest ? 0.319 : 0.382;
    b2.add(knee, a2, 0.805, z + 0.144, 0.095, 0.093, 0.224, fabric, null, [-0.11, 0, 0]), b2.rod([a2, 0.824, z + 0.118], [k, 0.844, z + f], 0.0804, fabric, null, 11), b2.add(knee, k, 0.841, z + f, 0.085, 0.081, 0.074, fabric), b2.rod([k, 0.827, z + f], [k + 0.014 * side3, 0.553, z + f + 0.068], 0.063, fabric, null, 9);
  }
  n && b2.add(knee, x, 0.776, z + 0.229, 0.181, 0.129, 0.221, fabric);
}
function cradle(b2, cloth2) {
  gloves(b2, (s, cuff, elbow2) => sleeve2(b2, s, 2, cuff, cloth2, elbow2));
}

// furniture-press.js
import * as THREE5 from "three";
function printShop() {
  let sheet = document.createElement("canvas"), atlas2 = {}, W = 2048, H = 1024, k = matchMedia("(pointer:coarse)").matches || innerWidth <= 740 ? 0.625 : 1;
  sheet.width = W * k, sheet.height = H * k;
  let g = sheet.getContext("2d");
  g.scale(k, k);
  let cream5 = "#f5e8bf", blue2 = "#142e39", red4 = "#972c23", ink7 = "#241f19", roman = "bold", script = "italic bold", block = "900", serif = 'Georgia,"Times New Roman",serif', sans = "Arial,Helvetica,sans-serif", seed = 46237;
  function r2() {
    return seed = Math.imul(seed, 1664525) + 1013904223 >>> 0, seed / 4294967296;
  }
  function rect7(c, x, y, w2, h4) {
    g.fillStyle = c, g.fillRect(x, y, w2, h4);
  }
  function border(c, x, y, w2, h4, l = 3) {
    g.lineWidth = l, g.strokeStyle = c, g.strokeRect(x, y, w2, h4);
  }
  function oval(c, x, y, rx, ry = rx, theta = 0) {
    g.beginPath(), g.ellipse(x, y, rx, ry, theta, 0, 2 * Math.PI), g.fillStyle = c, g.fill();
  }
  function path(c, ...points2) {
    g.beginPath();
    for (let i = 0; i < points2.length; i += 2) g.lineTo(points2[i], points2[i + 1]);
    g.closePath(), g.fillStyle = c, g.fill();
  }
  function type(text2, x, y, w2, h4, c = ink7, style = roman) {
    g.save(), g.translate(x, y), g.font = style + " " + h4 + "px " + (style === block ? sans : serif), g.textAlign = "center", g.textBaseline = "middle", g.scale(w2 / (g.measureText(text2).width || 1), 1), g.fillStyle = c, g.fillText(text2, 0, 0), g.restore();
  }
  function plate2(id, x, y, w2, h4, base2, draw) {
    rect7(base2, x, y, w2, h4), g.save(), g.translate(x + 5, y + 5), g.scale((w2 - 10) / w2, (h4 - 10) / h4), g.beginPath(), g.rect(0, 0, w2, h4), g.clip(), draw(w2, h4), g.restore(), atlas2[id] = [(x + 5.5) / W, (H - y - h4 + 5.5) / H, (w2 - 11) / W, (h4 - 11) / H];
  }
  function fleck(w2, h4, n, c = "#43231535", length = 3) {
    g.fillStyle = c;
    for (let i = 0; i < n; ++i) g.fillRect(r2() * w2, r2() * h4, r2() * length, r2() * 1.7 + 0.3);
  }
  plate2("dial", 0, 0, 512, 512, cream5, (w2, h4) => {
    let enamel3 = g.createRadialGradient(238, 283, 65, 256, 257, 255);
    enamel3.addColorStop(0, "#fff8e0"), enamel3.addColorStop(0.7, "#f1e5c4"), enamel3.addColorStop(0.93, "#e4d2ac"), enamel3.addColorStop(1, "#8b7657"), rect7(enamel3, 0, 0, w2, h4);
    for (let radius of [237, 217, 149, 145])
      g.strokeStyle = radius > 200 ? ink7 : "#936e3c", g.lineWidth = radius === 237 ? 3 : 1.5, g.beginPath(), g.arc(256, 256, radius, 0, 2 * Math.PI), g.stroke();
    let digits = "XII I II III IIII V VI VII VIII IX X XI".split(" ");
    g.save(), g.translate(256, 256);
    for (let i = 0; i < 60; ++i) {
      if (i % 5) rect7(ink7, -1.7, -236, 3.4, 18);
      else {
        oval(ink7, 0, -227, 7), oval("#b7894b", 0, -227, 3);
        let s = digits[i / 5];
        type(s, 0, -178, s === "I" ? 18 : 23 + s.length * 12, 69, ink7);
      }
      g.rotate(Math.PI / 30);
    }
    g.restore(), type("C I V I C", 256, 167, 115, 16, "#835830", block), type("Standard Time", 256, 192, 162, 25, ink7, script), type("E I G H T   D A Y", 256, 335, 108, 13, "#694a2f", block), type("•  Nᴏ.  6  •", 256, 352, 65, 12, "#765e43"), type("U. S. A.", 256, 498, 55, 11, "#58462e"), fleck(w2, h4, 1700, "#4c331624", 2), path("#ffffff2c", -30, 258, 242, -6, 389, -6, -30, 346), path("#ffffff14", -30, 368, 409, -6, 438, -6, -30, 382), path("#61482c17", 199, 500, 236, 413, 247, 403, 224, 445, 215, 498);
  });
  let papers2 = ["The Morning Ledger", "CITY HERALD"];
  for (let ed = 0; ed < 2; ed++) {
    let accent = ed ? red4 : blue2;
    plate2("banner" + ed, 512 + 352 * ed, 512, 352, 144, accent, () => {
      border(cream5, 6, 6, 340, 132, 3), type("M O R N I N G   •   3 ¢", 176, 33, 198, 26, cream5, block), type(papers2[ed], 176, 89, 310, 66, cream5, ed ? block : roman), fleck(352, 144, 230, "#edc2905c");
    }), plate2("news" + ed, 512 + 352 * ed, 0, 352, 512, "#ede4cb", (w2, h4) => {
      type(papers2[ed], 176, 39, 308, 58, ink7, ed ? block : roman), rect7(ink7, 17, 68, 318, 2), type("MORNING  EDITION    •    TUESDAY,  JUNE  18,  1946    •    THREE  CENTS", 176, 78, 306, 10), rect7(ink7, 17, 87, 318, 1), type(ed ? "WRECKERS DUE" : "LAST CAR AT NINE", 176, 116, 320, 47), type(ed ? "Last block on Market to come down Wednesday" : "No. 17 to City Hall Makes Its Final Run Today", 176, 148, 310, 16, ink7, script), rect7("#afa997", 17, 161, 209, 118);
      for (let i = 0; i < 14; i++) {
        let top4 = 169 + r2() * 40, x = 17 + i * 15;
        rect7("#7a7565", x, top4, 14, 263 - top4);
        for (let j = 0; j < 4; j++) rect7("#575243", x + 3, top4 + j * 11 + 3, 4, 6);
      }
      if (rect7("#565247", 17, 239, 209, 40), ed)
        for (let x of [28, 91, 155]) {
          rect7("#d3cbb3", x, 213, 59, 59), rect7("#5c554b", x + 39, 193, 9, 28), path(ink7, x - 5, 221, x + 30, 190, x + 63, 221);
          for (let dx of [7, 38])
            rect7("#373731", x + dx, 228, 13, 11), rect7("#373731", x + dx, 249, 13, 17);
        }
      else {
        path("#33302a", 16, 165, 17, 163, 211, 189, 211, 191), path("#2c2722", 39, 163, 43, 163, 155, 197, 151, 197), path("#2c2722", 57, 205, 164, 189, 216, 199, 216, 263, 159, 269, 57, 249), path("#a19c8b", 60, 228, 161, 222, 212, 224, 212, 252, 163, 256, 60, 242);
        for (let i = 0; i < 8; i++) rect7("#c8bfa4", 61 + 12 * i, 211 - i, 8, 13 + i);
        rect7("#c8bfa4", 167, 206, 19, 15), rect7("#c8bfa4", 190, 206, 18, 15), oval(cream5, 185, 239, 6), type("17  MARKET", 185, 201, 34, 7, cream5, block);
      }
      for (let y = 162; y < 279; y += 3) rect7("#fff4dd58", 17, y, 209, 1);
      for (let x = 19; x < 226; x += 3) rect7("#392f2530", x, 161, 1, 118);
      type(ed ? "The Market Street row as it stands today." : "No. 17 on a trial run, early yesterday.", 122, 288, 201, 10, ink7, script);
      let column2 = (x, y, title, length) => {
        type(title, x + 48, y, 95, 17), rect7(ink7, x + 29, y + 12, 38, 1);
        for (let i = 0; i < length; i++) {
          let j = i % 8 ? 0 : 9, stop2 = i % 8 === 7 ? 42 + r2() * 43 : 97;
          for (; j < stop2; ) {
            let l = Math.min(4 + r2() * 17, stop2 - j);
            rect7(i % 9 ? "#463e32a0" : ink7, x + j, y + 19 + i * 6, l, 1.5 + r2() * 1.6), j += l + 2.3;
          }
        }
      };
      column2(236, 171, ed ? "Markets Rise" : "Council Votes", 18), column2(17, 315, "City Briefs", 27), column2(127, 315, ed ? "Early Returns" : "Route Changes", 27), column2(236, 315, "Ball Club Wins", 27);
      for (let x of [120, 230]) rect7("#584c40", x, 303, 1, 188);
      rect7("#49392217", 169, 1, 4, 511), rect7("#ffffff4a", 174, 1, 2, 511), rect7("#48351820", 4, 256, 344, 4), fleck(w2, h4, 660);
    });
  }
  plate2("stop", 1216, 0, 448, 264, cream5, (w2, h4) => {
    border(blue2, 7, 7, 434, 250, 7), rect7(red4, 18, 18, 412, 57), type("C A R    S T O P", 224, 48, 301, 49, cream5, block), rect7(blue2, 18, 82, 137, 163), type("17", 86, 171, 113, 166, cream5, block), type("MARKET", 292, 137, 252, 95, blue2, block), rect7(red4, 171, 180, 239, 5), type("C I T Y   H A L L", 293, 217, 225, 35, blue2, block);
    for (let x of [38, 410])
      oval("#71311f", x, 47, 8), oval("#d6b78a", x - 1, 45, 5), rect7("#4c4332", x - 5, 44, 8, 2), path("#63281852", x - 4, 52, x + 4, 52, x + 3, 82);
    fleck(w2, h4, 460, "#40130046"), fleck(w2, h4, 240, "#ffe7b865", 5);
  }), plate2("schedule", 1216, 264, 224, 248, "#ebdbb8", () => {
    border(blue2, 5, 5, 214, 238, 3), type("MARKET • 17", 112, 27, 180, 32, blue2, block), type("CITY  HALL    /    A. M.", 112, 53, 178, 15, red4, block), rect7(blue2, 16, 66, 192, 2), type("WEEKDAYS", 60, 81, 80, 13, blue2, block), type("SUNDAYS", 163, 81, 80, 13, blue2, block), rect7(blue2, 111, 70, 1, 102);
    for (let i = 0; i < 4; i++)
      type(["6:00    6:30", "7:00    7:30", "8:00    8:30", "8:45    9:00"][i], 60, 101 + i * 19, 80, 15), type(["6:00    7:00", "8:00    9:00", "—", "—"][i], 163, 101 + i * 19, 80, 15);
    rect7(blue2, 16, 177, 192, 2), type("FINAL CAR AT 9", 112, 201, 177, 25, red4, block), type("SERVICE ENDS JUNE 18", 112, 227, 184, 15, blue2, block);
  }), plate2("fire", 1440, 264, 224, 248, "#9f2819", (w2, h4) => {
    border("#5d2019", 5, 5, 214, 238, 6), border("#cf7149", 9, 9, 206, 230, 3), type("FIRE", 114, 45, 173, 72, "#441911", block), type("FIRE", 112, 42, 173, 72, "#ffe0a6", block), rect7("#5a2c1b", 21, 79, 182, 114), rect7("#f7dead", 24, 82, 176, 106), type("OPEN DOOR", 112, 101, 151, 30, ink7, block), type("PULL HOOK", 112, 132, 151, 28, red4, block), type("D O W N   O N C E", 112, 161, 151, 17, ink7, block), type("WAIT FOR APPARATUS", 112, 180, 143, 10, ink7, block), type("2 8 3", 112, 214, 105, 38, cream5, block), fleck(w2, h4, 290, "#4e22163f");
  }), plate2("fireNo", 1024, 656, 192, 112, "#f1dfaa", () => {
    border(ink7, 5, 5, 182, 102), type("BOX", 96, 26, 68, 25, ink7, block), type("283", 96, 71, 120, 70, red4, block);
  }), plate2("standard", 1664, 416, 384, 96, "#183233", (w2, h4) => {
    border("#c9a265", 5, 5, 374, 86, 4), type("STANDARD  TIME", 192, 52, 342, 48, "#ffe2a2"), fleck(w2, h4, 300, "#b1966246");
  });
  for (let i = 0; i < 2; ++i) {
    let main = i ? "#8b251c" : "#0d4170", name = i ? "Ruby Glen" : "Sun Mesa";
    plate2("label" + i, 1664, i * 208, 384, 208, main, (w2, h4) => {
      border("#eed48b", 6, 6, 372, 196, 4), rect7("#f3c669", 14, 14, 356, 135), oval(cream5, 251, 72, 54), path("#90aaa4", 14, 101, 120, 40, 168, 83, 222, 51, 273, 96, 348, 34, 370, 70, 370, 149, 14, 149), path("#fff5cc", 302, 72, 348, 34, 370, 70, 351, 59, 337, 65, 335, 58), path("#617634", 14, 109, 145, 123, 299, 87, 370, 123, 370, 149, 14, 149), type(name, 205, 54, 273, 80, cream5, script), type(name, 202, 50, 273, 80, main, script);
      for (let [x, y] of [[47, 127], [105, 132], [71, 104]])
        oval("#124931", x - 26, y - 21, 29, 9, 0.5), oval("#274522", x + 18, y - 25, 23, 10, -0.8), oval("#603518", x, y, 31, 30), oval(i ? "#ba1c16" : "#ee6914", x - 2, y - 3, 29, 29), oval(i ? "#e03620" : "#fa9a0e", x - 5, y - 8, 24, 22), oval("#ffefbbbd", x - 14, y - 17, 9, 4, -0.76);
      type(i ? "APPLES" : "ORANGES", 245, 124, 197, 49, cream5, block), type(i ? "PENNSYLVANIA  •  U. S. No. 1" : "CALIFORNIA  •  FANCY GRADE", 209, 178, 287, 23, cream5, block), fleck(w2, h4, 670, "#fff4ce53");
    }), plate2("price" + i, 512, 768 + i * 128, 352, 128, "#ecd9ac", () => {
      border(red4, 6, 6, 340, 116), type(i ? "APPLES" : "ORANGES", 94, 43, 140, 36, blue2, block), type(i ? "PER LB." : "PER DOZ.", 94, 89, 124, 27, blue2, script), type(i ? "12¢" : "35¢", 249, 76, 159, 117, red4, script);
    });
  }
  plate2("cash", 864, 768, 352, 128, cream5, () => {
    border(red4, 6, 6, 340, 116), type("3¢", 73, 73, 96, 109, red4, block), type("PAY HERE", 225, 48, 191, 48, ink7, block), type("PLEASE  •  EXACT  CHANGE", 225, 91, 179, 17, ink7, block);
  }), plate2("stamp", 864, 896, 352, 128, "#dfba86", () => {
    type("P A C K E D   B Y", 176, 23, 191, 24), type("CENTRAL  CO-OP.", 176, 67, 306, 56), type("U. S.   •   Nᴏ. 1   •   LOT 116", 176, 106, 263, 23), fleck(352, 128, 930, "#cfab7c72", 11);
  }), plate2("bin", 512, 656, 256, 112, blue2, () => {
    border(cream5, 5, 5, 246, 102, 4), type("WASTE", 128, 42, 190, 58, cream5, block), type("KEEP  OUR  CITY  CLEAN", 128, 84, 204, 19, cream5, block);
  }), plate2("asset", 768, 656, 256, 112, "#bd965a", () => {
    border(ink7, 7, 7, 242, 98), type("CITY  LIGHT  DEPT.", 128, 27, 180, 20), type("HIGH VOLTAGE", 128, 61, 176, 38, ink7, block), type("SERIES   B    •    1932", 128, 89, 183, 15);
    for (let x of [19, 237]) oval("#544028", x, 57, 6);
  }), plate2("hatch", 1216, 512, 320, 512, "#213032", (w2, h4) => {
    border("#060c10", 11, 11, 298, 490, 19), border("#536261", 17, 17, 286, 478, 9);
    for (let i = 0; i < 6; i++)
      rect7("#101719", 60, 274 + 28 * i, 200, 18), rect7("#66716d", 64, 271 + 28 * i, 192, 5);
    for (let x of [42, 278]) for (let y of [42, 470])
      oval("#1a1413", x, y, 20), oval("#847362", x - 1, y - 4, 14), rect7("#33261b", x - 12, y - 6, 25, 5), path("#ab552558", x - 6, y + 8, x + 7, y + 10, x - 3, y + r2() * 123 + 26);
    type("LIGHTING", 160, 163, 196, 43, "#0e1618", block), type("LIGHTING", 160, 160, 196, 43, "#606461", block), fleck(w2, h4, 1800, "#b4a28746", 4);
  });
  function iron8(w2, h4) {
    for (let i = 0; i < 110; i++) {
      let x = r2() * w2, y = r2() * h4;
      rect7("#38312927", x, y, 1 + r2() * 7, 3 + r2() * 42), path("#69371b3b", x, y, x + 9 * r2(), y - 5, x + 4, y + 32 * r2());
    }
    for (let i = 0; i < 115; i++) {
      let x = r2() * w2, y = r2() * h4;
      rect7("#35150cbb", x, y, r2() * 11, 3), rect7("#eab980a6", x, y + 3, 7 * r2(), 1 + r2());
    }
    fleck(w2, h4, 1500, "#4f382735"), fleck(w2, h4, 840, "#fffffca2", 4);
  }
  return plate2("iron", 0, 512, 512, 256, "#edecea", iron8), plate2("tin", 1536, 512, 512, 256, "#dadbda", (w2, h4) => {
    for (let i = 0; i < 32; i++)
      rect7("#928d82", 16 * i, 0, 4, h4), rect7("#f7fafa", 16 * i + 5, 0, 3, h4);
    iron8(w2, h4);
  }), plate2("worn", 1536, 768, 512, 256, "#e9e6dc", (w2, h4) => {
    iron8(w2, h4);
    for (let j = 0; j < 155; j++) {
      let x = r2() * w2, y = r2() ** 3 * h4;
      oval("#5d332796", x, y, r2() * 9, r2() * 5), rect7("#ffedbdac", x - 3, y - 3, 7, 2);
    }
  }), plate2("wood", 0, 768, 512, 128, "#f7e8ce", (w2, h4) => {
    for (let i = 0; i < 240; i++) {
      let x = r2() * w2 - 150, y = r2() * h4;
      path(i % 4 ? "#56311331" : "#fff7df89", x, y, x + 240 * r2(), y + 3 * r2(), x + 21, y + 2 * r2());
    }
    oval("#7c481960", 413, 59, 45, 9, 0.06), oval("#64341398", 418, 60, 28, 6, 0.06), fleck(w2, h4, 360, "#5436212c", 8);
  }), plate2("edge", 0, 896, 384, 128, "#e4d9c4", (w2, h4) => {
    for (let i = 0; i < 62; i++) rect7("#483c2d77", 0, r2() * h4, w2, 1.25 * r2());
    fleck(w2, h4, 430, "#261d1344", 17);
  }), plate2("plain", 384, 896, 128, 128, "#fff", () => {
  }), atlas2.map = new THREE5.CanvasTexture(sheet), atlas2.map.colorSpace = THREE5.SRGBColorSpace, atlas2.map.anisotropy = 4, atlas2;
}

// furniture.js
import * as THREE9 from "three";

// overhead.js
import * as T26 from "three";
var vertex = `
 attribute vec3 startPoint, endPoint, wireTint;
 attribute vec2 edge;
 attribute float radius;
 uniform vec4 screen;
 varying vec2 field;
 varying vec3 tint;
 #include <fog_pars_vertex>
 void main(){
  vec4 a=projectionMatrix*modelViewMatrix*vec4(startPoint,1.);
  vec4 b=projectionMatrix*modelViewMatrix*vec4(endPoint,1.);
  tint=wireTint;
  if(a.w<.05&&b.w<.05){gl_Position=vec4(0.,0.,2.,1.);return;}
  if(a.w<.05)a=mix(a,b,(.05-a.w)/(b.w-a.w));
  if(b.w<.05)b=mix(b,a,(.05-b.w)/(a.w-b.w));
  vec4 p=mix(a,b,edge.x);
  vec2 dir=(b.xy/b.w-a.xy/a.w)*screen.zw;
  dir/=max(.0001,length(dir));
  vec2 normal=vec2(-dir.y,dir.x);
  float r=abs(.5*projectionMatrix[1][1])*screen.w*radius/p.w;
  float offset=edge.y*(r+1.);
  // A tiny overlap conceals the bevel between adjoining curved spans.
  p.xy+=(normal*offset+dir*(edge.x-.5)*.28)*2.*p.w/screen.zw;
  field=vec2(offset,r)*p.w;
  #ifdef USE_FOG
   vFogDepth=p.w;
  #endif
  gl_Position=p;
 }`, fragment = `
 varying vec2 field;
 varying vec3 tint;
 #include <fog_pars_fragment>
 void main(){
  vec2 d=field*gl_FragCoord.w;
  float r=d.y;
  float alpha=clamp(min(2.*r,r+.5-abs(d.x)),0.,1.);
  // Lift the dark line on backlit skies after linear-light blending.
  alpha*=1.+.47*(1.-alpha);
  float axis=d.x/max(r,.7);
  float wear=1.-smoothstep(.025,.31,abs(axis+.37));
  vec3 metal=tint*(.92-.26*clamp(axis,-1.,1.));
  metal+=vec3(.122,.098,.061)*wear*smoothstep(.48,1.92,r);
  gl_FragColor=vec4(metal,alpha);
  #include <colorspace_fragment>
  #include <fog_fragment>
 }`;
function stringLine() {
  let start = [], end = [], side3 = [], tints = [], sizes = [], points2 = [], indices = [];
  function lay(hex, a2, b2, r2) {
    let base2 = sizes.length, color = new T26.Color(hex);
    for (let i = 0; i < 4; i++) {
      let next = i >= 2;
      start.push(...a2), end.push(...b2), points2.push(...next ? b2 : a2), tints.push(color.r, color.g, color.b), sizes.push(r2), side3.push(+next, i % 2 ? 1 : -1);
    }
    indices.push(base2, base2 + 2, base2 + 1, base2 + 1, base2 + 2, base2 + 3);
  }
  function hang(street2, { fog = !0, order: order2 = -3, label: label2 } = {}) {
    let g = new T26.BufferGeometry();
    for (let [name, data, n] of [
      ["position", points2, 3],
      ["startPoint", start, 3],
      ["endPoint", end, 3],
      ["wireTint", tints, 3],
      ["edge", side3, 2],
      ["radius", sizes, 1]
    ])
      g.setAttribute(name, new T26.Float32BufferAttribute(data, n));
    g.setIndex(indices), g.computeBoundingSphere();
    let screen = new T26.Vector4(), material = new T26.ShaderMaterial({
      uniforms: { ...T26.UniformsUtils.clone(T26.UniformsLib.fog), screen: { value: screen } },
      fog,
      transparent: !0,
      side: T26.DoubleSide,
      depthWrite: !1,
      vertexShader: vertex,
      fragmentShader: fragment
    });
    material.forceSinglePass = !0;
    let net = new T26.Mesh(g, material);
    net.name = label2 || "Trolley • contact, messenger and droppers", net.renderOrder = order2, net.onBeforeRender = (renderer) => renderer.getCurrentViewport(screen), street2.add(net);
  }
  return { lay, hang };
}

// furniture-casting.js
import * as THREE6 from "three";

// sidelight.js
import { Frustum as Frustum2, Matrix4 as Matrix47 } from "three";
function onFilm(mesh, items, accept = () => !0) {
  let clip2 = new Frustum2(), vp2 = new Matrix47(), g = mesh.geometry;
  g.boundingBox || g.computeBoundingBox();
  let row2 = items.map((item) => ({
    item,
    which: -1,
    box: g.boundingBox.clone().applyMatrix4(item.matrix).expandByScalar(0.013)
  })), view, n = 0, full = 0, prepare3 = mesh.onBeforeRender;
  return mesh.onBeforeRender = function(renderer, scene, cam) {
    prepare3.call(this, renderer, scene, cam), mesh.count = cam === view ? n : full;
  }, mesh.onAfterRender = () => {
    mesh.count = full;
  }, (camera) => {
    view = camera, view && clip2.setFromProjectionMatrix(vp2.multiplyMatrices(view.projectionMatrix, view.matrixWorldInverse));
    let dirty = !1;
    for (let value of row2) {
      let next = accept(value.item) ? !view || clip2.intersectsBox(value.box) ? 1 : 2 : 0;
      next !== value.which && (dirty = !0, value.which = next);
    }
    if (dirty) {
      full = 0;
      for (let pass = 1; pass <= 2; pass++) {
        for (let { which, item } of row2)
          which === pass && (mesh.setMatrixAt(full, item.matrix), item.color && mesh.setColorAt(full, item.color), full++);
        pass === 1 && (n = full);
      }
      mesh.count = full, mesh.visible = full > 0, full && (mesh.instanceMatrix.needsUpdate = !0, mesh.instanceColor && (mesh.instanceColor.needsUpdate = !0), mesh.computeBoundingSphere());
    }
  };
}

// furniture-casting.js
var tau2 = Math.PI * 2, paint2 = /* @__PURE__ */ new Map(), white2 = [0, 0, 1, 1], a = new THREE6.Vector3(), b = a.clone(), d = a.clone(), Forge = class {
  constructor(atlas2 = {}) {
    this.atlas = atlas2, this.frame = new THREE6.Matrix4(), this.reset();
  }
  reset() {
    this.p = [], this.n = [], this.rgb = [], this.uv = [], this.i = [], this.outline = [];
  }
  finish() {
    let g = new THREE6.BufferGeometry();
    for (let [key, array, size] of [
      ["position", this.p, 3],
      ["normal", this.n, 3],
      ["color", this.rgb, 3],
      ["uv", this.uv, 2]
    ]) g.setAttribute(key, new THREE6.Float32BufferAttribute(array, size));
    return runs(g, this.i, this.outline), g.computeBoundingSphere(), this.reset(), g;
  }
  at(x, y, z, yaw, fn, pitch3 = 0, roll2 = 0) {
    let up6 = this.frame;
    this.frame = new THREE6.Matrix4().makeRotationFromEuler(new THREE6.Euler(pitch3, yaw, roll2, "YXZ")).setPosition(x, y, z).premultiply(up6), fn(), this.frame = up6;
  }
  pin(x, y, z, nx, ny, nz, c, shade2, tile5, u, v) {
    let col = paint2.get(c);
    col || (col = new THREE6.Color(c), paint2.set(c, col));
    let m = this.frame.elements, j = this.p.length / 3;
    this.p.push(
      m[0] * x + m[4] * y + m[8] * z + m[12],
      m[1] * x + m[5] * y + m[9] * z + m[13],
      m[2] * x + m[6] * y + m[10] * z + m[14]
    ), this.n.push(
      m[0] * nx + m[4] * ny + m[8] * nz,
      m[1] * nx + m[5] * ny + m[9] * nz,
      m[2] * nx + m[6] * ny + m[10] * nz
    ), this.rgb.push(col.r * shade2, col.g * shade2, col.b * shade2);
    let uv = this.atlas[tile5 || "plain"] || white2;
    return this.uv.push(uv[0] + u * uv[2], uv[1] + v * uv[3]), j;
  }
  quad(c, A, B, C, D, tile5, foot2 = 1) {
    d.fromArray(A), a.fromArray(B).sub(d).cross(b.fromArray(C).sub(d)).normalize();
    let { x, y, z } = a, j = this.pin(...A, x, y, z, c, foot2, tile5, 0, 0);
    this.pin(...B, x, y, z, c, foot2, tile5, 1, 0), this.pin(...C, x, y, z, c, 1, tile5, 1, 1), this.pin(...D, x, y, z, c, 1, tile5, 0, 1), this.i.push(j, j + 1, j + 2, j, j + 2, j + 3), Math.max(Math.abs(B[0] - A[0]), Math.abs(B[1] - A[1]), Math.abs(B[2] - A[2])) * Math.max(Math.abs(D[0] - A[0]), Math.abs(D[1] - A[1]), Math.abs(D[2] - A[2])) > 118e-5 && this.outline.push(j, j + 1, j + 2, j, j + 2, j + 3);
  }
  face(tile5, x, y, z, w2, h4, c = 16777215, foot2 = 1) {
    let l = x - w2 / 2, r2 = x + w2 / 2, u = y + h4 / 2, v = y - h4 / 2;
    this.quad(c, [l, v, z], [r2, v, z], [r2, u, z], [l, u, z], tile5, foot2);
  }
  box(c, x, y, z, w2, h4, length, tile5, foot2 = 0.8) {
    let l = x - w2 / 2, r2 = x + w2 / 2, u = y + h4 / 2, v = y - h4 / 2, f = z + length / 2, k = z - length / 2;
    this.face(tile5, x, y, f, w2, h4, c, foot2), this.quad(c, [r2, v, k], [l, v, k], [l, u, k], [r2, u, k], tile5, foot2), this.quad(c, [r2, v, f], [r2, v, k], [r2, u, k], [r2, u, f], tile5, foot2), this.quad(c, [l, v, k], [l, v, f], [l, u, f], [l, u, k], tile5, foot2), this.quad(c, [l, u, f], [r2, u, f], [r2, u, k], [l, u, k], tile5), this.quad(c, [l, v, k], [r2, v, k], [r2, v, f], [l, v, f], tile5);
  }
  disk(c, x, y, z, rx, ry, n = 16, tile5) {
    let j = this.pin(x, y, z, 0, 0, 1, c, 1, tile5, 0.5, 0.5);
    for (let i = 0; i < n; ++i) {
      let u = Math.cos(i * tau2 / n), v = Math.sin(i * tau2 / n);
      if (this.pin(x + u * rx, y + v * ry, z, 0, 0, 1, c, 1, tile5, 0.5 + 0.5 * u, 0.5 + 0.5 * v), this.i.push(j, j + i + 1, j + (i + 1) % n + 1), rx + ry > 0.049) {
        let h4 = Math.min(12, n);
        i < h4 && this.outline.push(j, j + 1 + Math.round(i * n / h4), j + 1 + Math.round((i + 1) * n / h4) % n);
      }
    }
  }
  // Moulding sections [height, radius, ambient multiplier, optional patina].
  // Break normals at sharp lips; flute normals follow the radial derivative.
  turn(c, rows3, n = 16, tile5 = "iron", flutes = 0, caps = !0) {
    let top4 = rows3.length - 1, span = rows3[top4][0] - rows3[0][0] || 1, slope2 = rows3.slice(1).map(([y, r2], i) => Math.atan2(r2 - rows3[i][1], y - rows3[i][0])), profile = [];
    for (let i = 0; i <= n; ++i) {
      let theta = tau2 * (i / n - 0.5), f = 1 - (flutes ? 0.065 * (1 - Math.cos(flutes * theta)) : 0), g = -0.065 * flutes * Math.sin(flutes * theta) / f, x = Math.sin(theta), z = Math.cos(theta);
      profile.push([x * f, z * f, x - z * g, z + x * g, 0.46 + 0.54 * f ** 6]);
    }
    let row2 = (j, angle, cap = 0) => {
      let [y, r2, shade2 = 1, tint2 = c] = rows3[j], cos20 = cap ? 0 : Math.cos(angle), ny = cap || -Math.sin(angle), start = this.p.length / 3;
      for (let i = 0; i <= n; ++i) {
        let [x, z, tx, tz, f] = profile[i], nx = tx * cos20, nz = tz * cos20, k = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz);
        this.pin(
          x * r2,
          y,
          z * r2,
          nx * k,
          ny * k,
          nz * k,
          tint2,
          shade2 * f,
          tile5,
          cap ? 0.5 + 0.5 * x : i / n,
          cap ? 0.5 + 0.5 * z : (y - rows3[0][0]) / span
        );
      }
      return start;
    }, diameter = 2 * rows3.reduce((max3, v) => Math.max(max3, v[1]), 0), count = Math.min(n, diameter > 0.37 ? 11 : diameter > 0.161 ? 8 : diameter > 0.056 ? 6 : 4), keep = diameter > 0.036 || diameter > 0.01 && Math.abs(span) > 0.25, around2 = (i) => Math.round(i * n / count), lo = row2(0, slope2[0]), from = lo, cursor = 0;
    for (let j = 1; j <= top4; ++j) {
      let s = slope2[j - 1], t = slope2[j] ?? s, crease = Math.abs(s - t) > 0.97, hi = row2(j, crease ? s : (s + t) / 2);
      for (let i = 0; i < n; ++i) {
        let p2 = lo + i, q2 = hi + i;
        this.i.push(p2, p2 + 1, q2, p2 + 1, q2 + 1, q2);
      }
      if (keep && (j === top4 || Math.abs(rows3[j][0] - rows3[cursor][0]) > 0.057 || Math.abs(rows3[j][1] - rows3[cursor][1]) > 0.043)) {
        for (let r2 = 0; r2 < count; r2++) {
          let a2 = around2(r2), b2 = around2(r2 + 1);
          this.outline.push(from + a2, from + b2, hi + a2, from + b2, hi + b2, hi + a2);
        }
        cursor = j;
      }
      lo = crease ? row2(j, t) : hi, cursor === j && (from = lo);
    }
    if (caps) for (let sign of [-1, 1]) {
      let j = row2(sign > 0 ? top4 : 0, 0, sign);
      if (keep) for (let u = 1; u < count - 1; u++) {
        let a2 = j + around2(u), b2 = j + around2(u + 1);
        this.outline.push(j, sign > 0 ? a2 : b2, sign > 0 ? b2 : a2);
      }
      for (let i = 1; i < n - 1; ++i)
        sign > 0 ? this.i.push(j, j + i, j + i + 1) : this.i.push(j, j + i + 1, j + i);
    }
  }
  rod(c, A, B, radius, n = 6, r2 = radius, closed = !1) {
    let x = B[0] - A[0], y = B[1] - A[1], z = B[2] - A[2], h4 = Math.sqrt(x * x + y * y + z * z);
    this.at(...A, Math.atan2(x, z), () => {
      this.turn(c, [[0, radius], [h4, r2]], n, "plain", 0, closed);
    }, Math.atan2(Math.sqrt(x * x + z * z), y));
  }
  orb(c, x, y, z, rx, ry, rz, n = 8, rings = 5) {
    let lo = this.pin(x, y - ry, z, 0, -1, 0, c, 0.43, null, 0.5, 0);
    for (let i = 1; i < rings; i++) {
      let t = Math.PI * (i / rings - 0.5), r2 = Math.cos(t), h4 = Math.sin(t);
      for (let j = 0; j < n; j++) {
        let X = r2 * Math.sin(j * tau2 / n), Z = r2 * Math.cos(j * tau2 / n), len = 1 / Math.sqrt((X / rx) ** 2 + (h4 / ry) ** 2 + (Z / rz) ** 2), p2 = this.pin(
          x + rx * X,
          y + ry * h4,
          z + rz * Z,
          X * len / rx,
          h4 * len / ry,
          Z * len / rz,
          c,
          0.9 + 0.34 * h4,
          null,
          j / n,
          i / rings
        ), q2 = j === n - 1 ? p2 + 1 - n : p2 + 1;
        i === 1 ? this.i.push(lo, q2, p2) : this.i.push(p2 - n, q2 - n, p2, q2 - n, q2, p2);
      }
    }
    let hi = this.pin(x, y + ry, z, 0, 1, 0, c, 1.2, null, 0.5, 1);
    for (let i = 0; i < n; ++i) this.i.push(hi, hi - n + i, hi - n + (i + 1) % n);
    if (Math.max(rx, ry, rz) < 0.014 || rings < 2) return;
    let sides = Math.min(n, 6), steps4 = rings > 4 ? 3 : rings - 1, ring2 = (k, j) => lo + 1 + Math.round(k * (rings - 2) / Math.max(steps4 - 1, 1)) * n + Math.round(j * n / sides) % n;
    for (let j = 0; j < sides; j++) {
      this.outline.push(lo, ring2(0, j + 1), ring2(0, j), hi, ring2(steps4 - 1, j), ring2(steps4 - 1, j + 1));
      for (let i = 1; i < steps4; i++) {
        let a2 = ring2(i - 1, j), b2 = ring2(i - 1, j + 1), c2 = ring2(i, j), d2 = ring2(i, j + 1);
        this.outline.push(a2, b2, c2, b2, d2, c2);
      }
    }
  }
};
function softMap() {
  let canvas = document.createElement("canvas");
  canvas.width = canvas.height = 96;
  let g = canvas.getContext("2d"), r2 = g.createRadialGradient(48, 48, 0, 48, 48, 48);
  return r2.addColorStop(0, "#ffffffff"), r2.addColorStop(0.25, "#ffffffa0"), r2.addColorStop(0.55, "#ffffff32"), r2.addColorStop(1, "#ffffff00"), g.fillStyle = r2, g.fillRect(0, 0, 96, 96), new THREE6.CanvasTexture(canvas);
}
function lighting(street2, glass2) {
  let pads = new Forge(), globes = [];
  function shade2(x, z, r2, depth = r2, ink7 = 2103830) {
    let v = Math.min(2.18 * r2, Math.abs(x) - 6.505, 11.24 - Math.abs(x)), h4 = 2.2 * depth, y = 0.154;
    pads.quad(ink7, [x - v, y, z + h4], [x + v, y, z + h4], [x + v, y, z - h4], [x - v, y, z - h4]);
  }
  function light3(x, z) {
    globes.push(new THREE6.Vector3(x, 6.66, z)), globes.length === 1 && glass2.turn(16772557, [
      [0, 0.115, 0.71, 14194781],
      [0.072, 0.124, 0.93, 16106888],
      [0.138, 0.171, 1],
      [0.278, 0.223, 1.05, 16775387],
      [0.36, 0.241, 1.09, 16776425],
      [0.436, 0.248, 1.1, 16776425],
      [0.557, 0.236, 1.03, 16775140],
      [0.617, 0.216, 0.995, 16773587],
      [0.655, 0.193, 0.96, 16772561],
      [0.729, 0.115, 0.86, 16767915],
      [0.765, 0.07, 0.54, 16369030]
    ], 36, "plain", 0, !1);
  }
  function lightUp() {
    let map = softMap(), occlusion = new THREE6.Mesh(pads.finish(), new THREE6.MeshBasicMaterial({
      map,
      vertexColors: !0,
      transparent: !0,
      opacity: 0.81,
      depthWrite: !1,
      polygonOffset: !0,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    }));
    occlusion.name = "Curb contacts";
    let lamp3 = new THREE6.InstancedMesh(
      glass2.finish(),
      new THREE6.MeshBasicMaterial({ vertexColors: !0 }),
      globes.length
    );
    lamp3.name = "Opal glass", aperture(lamp3, 0);
    let expose = onFilm(lamp3, globes.map(({ x, z }) => ({
      matrix: new THREE6.Matrix4().makeTranslation(x, 6.24, z)
    }))), veil = new THREE6.InstancedMesh(
      new THREE6.PlaneGeometry(1.76, 1.76),
      new THREE6.MeshBasicMaterial({
        map,
        color: 16759146,
        fog: !1,
        transparent: !0,
        blending: THREE6.AdditiveBlending,
        depthWrite: !1
      }),
      globes.length
    );
    veil.frustumCulled = !1, veil.name = "Diffraction at lamp chimneys", street2.add(occlusion, lamp3, veil);
    let pivot = new THREE6.Object3D(), tint2 = new THREE6.Color();
    return (eye, revived, camera) => {
      expose(camera);
      let j = 0;
      for (let center2 of globes) {
        let distance2 = center2.distanceTo(eye);
        distance2 > 72 || (pivot.position.copy(center2), pivot.lookAt(eye), pivot.translateZ(0.27), pivot.updateMatrix(), veil.setMatrixAt(j, pivot.matrix), veil.setColorAt(j++, tint2.setScalar(Math.min(1, (72 - distance2) / 47))));
      }
      veil.material.opacity = 0.18 + 0.09 * revived, veil.count = j, veil.instanceMatrix.needsUpdate = !0, j && (veil.instanceColor.needsUpdate = !0);
    };
  }
  return { shade: shade2, light: light3, lightUp };
}

// furniture-line.js
import * as THREE7 from "three";
var pi = Math.PI, tau3 = 2 * pi, iron2 = 3490110, black = 2107685, edge2 = 5529690, brass4 = 11829311, bronze2 = 9528125, copper = 7685166;
function radial(g, n, r2, y, build2, phase = 0) {
  for (let j = 0; j < n; j++) {
    let theta = phase + tau3 * j / n;
    g.at(r2 * Math.sin(theta), y, r2 * Math.cos(theta), theta, build2);
  }
}
function stanchion(g) {
  g.turn(4278598, [
    [0, 0.222, 0.34],
    [0.034, 0.226, 0.58],
    [0.066, 0.222, 0.81, copper],
    [0.077, 0.211, 1.13, edge2],
    [0.08, 0.185, 0.74],
    [0.122, 0.171, 1.04],
    [0.144, 0.175, 0.86],
    [0.16, 0.191, 1.02],
    [0.188, 0.19, 0.91],
    [0.205, 0.163, 0.6]
  ], 20, "worn"), radial(g, 6, 0.193, 0.08, () => {
    g.turn(6902084, [[0, 0.018], [0.023, 0.017], [0.027, 0.013, 1.32]], 6);
  }), g.turn(4278598, [
    [0.19, 0.162, 0.49],
    [0.245, 0.169],
    [0.736, 0.157],
    [0.807, 0.149, 0.68]
  ], 40, "worn", 10, !1), g.box(black, 0, 0.48, 0.146, 0.153, 0.246, 0.047, "iron"), g.face("hatch", 0, 0.48, 0.1703, 0.149, 0.241), g.turn(iron2, [
    [0.773, 0.149, 0.57],
    [0.794, 0.173, 1.14],
    [0.829, 0.168],
    [0.846, 0.151, 0.7],
    [0.881, 0.158, 1.15],
    [0.906, 0.146],
    [0.936, 0.134, 0.94, edge2],
    [1.035, 0.094, 0.73],
    [1.106, 0.091],
    [1.128, 0.11, 1.12],
    [1.149, 0.109],
    [1.158, 0.095, 0.65],
    [1.196, 0.101, 1.18, edge2],
    [1.216, 0.082, 0.84]
  ], 20, "iron", 0, !1), g.turn(4278598, [
    [1.193, 0.087, 0.51],
    [1.28, 0.087, 1],
    [3.63, 0.072],
    [5.57, 0.057, 1.07],
    [5.66, 0.061, 0.63]
  ], 32, "iron", 8, !1);
  for (let [y, r2] of [[1.39, 0.089], [3.68, 0.076], [5.76, 0.078]])
    g.turn(iron2, [
      [y - 0.054, r2, 0.71],
      [y - 0.045, r2 + 6e-3, 1.33],
      [y + 0.05, r2 + 6e-3],
      [y + 0.058, r2, 0.93, edge2]
    ], 14, "worn"), radial(g, 6, r2 + 4e-3, y, () => {
      g.orb(6841946, 0, 0, 0, 0.012, 0.012, 0.01, 6, 3);
    }, 0.52);
  g.box(bronze2, 0, 1.53, 0.076, 0.126, 0.058, 0.026, "worn"), g.face("asset", 0, 1.53, 0.09, 0.12, 0.053), g.turn(iron2, [
    [5.625, 0.066],
    [5.658, 0.092, 1.15],
    [5.685, 0.087, 1.21, edge2],
    [5.693, 0.072, 0.67],
    [5.852, 0.074],
    [5.875, 0.097, 1.15],
    [5.894, 0.09, 0.64],
    [5.931, 0.109],
    [5.983, 0.155, 0.9],
    [5.994, 0.171, 1.25, edge2],
    [6.027, 0.17],
    [6.036, 0.144, 0.6],
    [6.064, 0.149, 1.04],
    [6.078, 0.162, 1.07, bronze2],
    [6.126, 0.16],
    [6.142, 0.144, 1.26]
  ], 18, "iron"), radial(g, 4, 0, 6.09, () => {
    let p2 = [
      [0.043, 0.139],
      [0.14, 0.181],
      [0.275, 0.234],
      [0.36, 0.249],
      [0.438, 0.257],
      [0.56, 0.245],
      [0.62, 0.225],
      [0.66, 0.202],
      [0.734, 0.124]
    ];
    for (let k = 1; k < p2.length; k++) {
      g.rod(iron2, [0, ...p2[k - 1]], [0, ...p2[k]], 9e-3, 7);
      let [h4, r2] = p2[k];
      g.orb(k === 3 ? bronze2 : iron2, 0, h4, r2, 97e-4, 0.011, 0.011, 6, 4);
    }
  }, pi / 4), g.turn(iron2, [
    [6.815, 0.132, 0.73],
    [6.836, 0.132, 1.11],
    [6.859, 0.088],
    [6.884, 0.053],
    [6.91, 0.041, 0.62],
    [6.928, 0.049, 1.1, bronze2],
    [6.96, 0.051],
    [7.029, 9e-3, 1.31]
  ], 16, "iron");
}
var wire = 4340787;
function strain(g) {
  g.turn(6637104, [
    [-0.169, 0.029],
    [-0.144, 0.044, 1.08],
    [-0.115, 0.026, 0.6],
    [-0.092, 0.058, 1.1],
    [-0.069, 0.059],
    [-0.055, 0.032, 0.69],
    [-0.012, 0.036],
    [0, 0.06, 1.13],
    [0.024, 0.059],
    [0.045, 0.029, 0.69],
    [0.094, 0.037, 1],
    [0.108, 0.059],
    [0.13, 0.055, 1.18],
    [0.146, 0.03],
    [0.166, 0.03]
  ], 10, "plain"), g.rod(black, [0, -0.246, 0], [0, 0.225, 0], 0.025, 7);
}
function trolleyWire(g, z, index, lay, from = z + 16) {
  let cross2 = (x) => [x, 5.69 + 0.294 * (x / 6.91) ** 2, z];
  for (let s of [-1, 1]) {
    let a2 = cross2(0);
    for (let i = 1; i <= 9; i++) {
      let b2 = cross2(i * s * 6.91 / 9);
      lay(wire, a2, b2, 0.012), a2 = b2;
    }
    g.at(...cross2(s * 5.85), s * pi / 2, () => strain(g), pi / 2 - 0.072), lay(black, [6.91 * s, 5.85, z], cross2(s * 6.27), 0.015), g.rod(iron2, cross2(s * 6.56), cross2(s * 6.9), 0.026, 8), lay(black, [0, 5.61, z], cross2(0.42 * s), 0.012);
  }
  if (g.at(0, 5.45, z, 0, () => {
    g.turn(3559496, [
      [0.058, 0.028],
      [0.092, 0.03, 0.74],
      [0.105, 0.066, 1.1],
      [0.128, 0.062],
      [0.145, 0.035, 0.62],
      [0.166, 0.052],
      [0.193, 0.049],
      [0.201, 0.026],
      [0.258, 0.026, 1.1, bronze2]
    ], 12, "plain"), g.box(bronze2, 0, 0.046, 0, 0.06, 0.06, 0.25, "iron");
    for (let s of [-1, 1]) g.rod(copper, [0, 0.099, 0], [0, 0.036, 0.19 * s], 0.014);
  }), ((z02, z1) => {
    lay(5454895, [0, 5.45, z02], [0, 5.45, z1], 0.016);
    let a2 = [0, 5.69, z02];
    for (let j = 1; j <= 12; j++) {
      let u = j / 12, t = z02 + (z1 - z02) * u, b2 = [0, 5.69 - 0.55 * u * (1 - u), t];
      lay(wire, a2, b2, 95e-4), j % 3 === 0 && j < 12 && lay(wire, b2, [0, 5.46, t], 7e-3), a2 = b2;
    }
  })(from, z), index === 5) {
    let broken = (pts, w2, color) => {
      for (let i = 1; i < pts.length; i++) lay(color, pts[i - 1], pts[i], w2);
    };
    broken([
      [0, 5.69, z],
      [0, 5.52, -79.2],
      [0.08, 5.01, -80.1],
      [0.18, 4.13, -80.5],
      [0.24, 3.73, -80.42],
      [0.28, 3.65, -80.24]
    ], 0.011, wire), broken([
      [0, 5.45, z],
      [0.01, 5.37, -78.47],
      [0.05, 5.09, -79.58],
      [0.09, 4.66, -80.58],
      [0.18, 4.34, -81.21],
      [0.41, 3.85, -82.26],
      [0.47, 3.46, -82.93],
      [0.41, 3.13, -83.5],
      [0.54, 3.03, -83.88]
    ], 0.016, 5454895);
    for (let k = 0; k < 6; k++) {
      let a2 = 3.1 + 0.173 * Math.sin(k * 3.52);
      broken([
        [0.54, 3.03, -83.88],
        [0.65 + 0.065 * Math.sin(k), a2, -84],
        [0.59 + k * 0.031, a2 - 0.161, -84.046 - 0.036 * k]
      ], 4e-3, copper);
    }
  }
}
function regulator(g, faces, east) {
  let body2 = east ? 2377280 : 5254953, trim3 = east ? 12685127 : 11367744;
  g.turn(body2, [
    [0, 0.31, 0.4],
    [0.048, 0.31, 0.61],
    [0.077, 0.298, 1.1],
    [0.088, 0.279, 0.79],
    [0.131, 0.269],
    [0.146, 0.275, 1.06, trim3],
    [0.168, 0.275, 1.22, trim3],
    [0.202, 0.249],
    [0.239, 0.23, 0.81],
    [0.275, 0.238, 0.88],
    [0.32, 0.217, 0.89]
  ], 24, "worn"), g.turn(body2, [
    [0.28, 0.217, 0.52],
    [0.36, 0.228],
    [0.956, 0.202, 0.95],
    [1.02, 0.199, 0.49]
  ], 48, "iron", 12, !1), g.turn(body2, [
    [0.981, 0.195, 0.84],
    [1.017, 0.23],
    [1.055, 0.224, 1.09],
    [1.067, 0.197, 0.7],
    [1.082, 0.21, 1, trim3],
    [1.11, 0.21, 1.15, trim3],
    [1.184, 0.154],
    [1.23, 0.121, 0.83],
    [1.255, 0.146, 1.1],
    [1.293, 0.136, 0.74]
  ], 24, "iron"), g.turn(body2, [
    [1.27, 0.126, 0.61],
    [1.365, 0.126],
    [2.117, 0.101, 1.1],
    [2.172, 0.106, 0.68]
  ], 40, "iron", 10, !1);
  for (let yaw of [0, pi])
    g.at(0, 0, 0, yaw, () => {
      g.box(body2, 0, 0.642, 0.191, 0.175, 0.338, 0.055, "iron"), g.face("hatch", 0, 0.642, 0.22, 0.164, 0.326, 13613969), g.face(null, 0, 0.703, 0.221, 0.121, 0.046, bronze2), g.disk(trim3, 0, 0.684, 0.223, 0.03, 0.03, 16), g.disk(ink2, 0, 0.688, 0.224, 7e-3, 0.012, 10);
    });
  g.turn(body2, [
    [2.129, 0.113],
    [2.162, 0.14, 1.1, trim3],
    [2.194, 0.139, 0.78, trim3],
    [2.208, 0.125],
    [2.256, 0.159],
    [2.313, 0.165, 0.8],
    [2.48, 0.14],
    [2.505, 0.185, 1.2, trim3],
    [2.54, 0.181, 0.76],
    [2.615, 0.137]
  ], 24, "iron");
  for (let s of [-1, 1]) {
    let scroll = [
      [0.095, 2.08],
      [0.253, 2.212],
      [0.368, 2.36],
      [0.44, 2.533],
      [0.451, 2.623],
      [0.42, 2.671],
      [0.37, 2.667],
      [0.36, 2.624]
    ];
    for (let i = 1; i < scroll.length; i++) {
      let [x, y] = scroll[i - 1], [u, v] = scroll[i];
      g.rod(body2, [x * s, y, 0], [u * s, v, 0], 0.033, 9), g.orb(i === 7 ? trim3 : body2, u * s, v, 0, 0.033, 0.034, 0.035, 8, 4);
    }
    g.at(0, 2.357, 0.172 * s, s === 1 ? 0 : pi, () => {
      g.box(trim3, 0, 0, 0, 0.68, 0.185, 0.047, "iron"), g.face("standard", 0, 0, 0.0245, 0.655, 0.161);
      for (let u of [-1, 1])
        g.disk(trim3, 0.34 * u, 0, 0.02, 0.058, 0.074, 15), g.disk(body2, 0.34 * u, 0, 0.026, 0.021, 0.023, 10);
    });
  }
  let center2 = 3.105;
  g.at(0, center2, 0, 0, () => {
    g.turn(body2, [
      [-0.153, 0.583],
      [-0.127, 0.61],
      [-0.097, 0.612, 1.14],
      [-0.09, 0.59, 0.61],
      [0, 0.595],
      [0.09, 0.59, 0.61],
      [0.097, 0.612, 1.18],
      [0.127, 0.61],
      [0.153, 0.583]
    ], 56, "iron", 0, !1);
  }, pi / 2);
  for (let yaw of [0, pi]) g.at(0, center2, 0, yaw, () => {
    g.at(0, 0, 0, 0, () => {
      g.turn(body2, [
        [0.115, 0.605],
        [0.133, 0.62, 1.33, trim3],
        [0.145, 0.618, 1.03, trim3],
        [0.151, 0.6, 0.87],
        [0.176, 0.59, 1.08],
        [0.182, 0.555, 0.98],
        [0.178, 0.549, 0.67],
        [0.191, 0.541, 0.96, trim3],
        [0.196, 0.529, 1.34, trim3],
        [0.193, 0.513, 0.95, trim3],
        [0.16, 0.505, 0.61, bronze2],
        [0.144, 0.505, 0.42]
      ], 56, "iron", 0, !1);
    }, pi / 2);
    for (let i = 0; i < 12; i++) {
      let t = i * pi / 6, x = 0.571 * Math.cos(t), y = 0.571 * Math.sin(t);
      g.orb(trim3, x, y, 0.182, 0.012, 0.012, 9e-3, 7, 3);
    }
    g.disk(16777215, 0, 0, 0.148, 0.509, 0.509, 64, "dial"), g.rod(brass4, [0, 0, 0.146], [0, 0, 0.185], 0.026, 14, 0.022, !0), g.orb(ink2, 0, 0, 0.185, 0.014, 0.014, 8e-3, 10, 4), faces.push(g.frame.clone());
  });
  g.turn(body2, [
    [3.686, 0.101],
    [3.727, 0.118, 0.77],
    [3.747, 0.117, 1.17, trim3],
    [3.762, 0.078],
    [3.797, 0.04, 0.65],
    [3.812, 0.06, 1.13, trim3]
  ], 18, "iron"), g.orb(trim3, 0, 3.87, 0, 0.076, 0.078, 0.076, 18, 9), g.turn(bronze2, [[3.934, 0.044], [3.969, 0.032, 1.19], [4.025, 5e-3]], 14);
}
var ink2 = 2301723;
function blade(g, hand2) {
  let length = [0.315, 0.447, 0.466][hand2], z = 0.156 + 9e-3 * hand2, c = hand2 === 2 ? 9972507 : ink2, w2 = [0.027, 0.018, 7e-3][hand2];
  if (g.face(null, 6e-3, (length - 0.064) / 2 - 6e-3, 0.15, w2 + 4e-3, length + 0.055, 12101249), g.face(null, 0, (length - 0.064) / 2, z, w2, length + 0.062, c), hand2 === 2)
    g.disk(c, 0, -0.07, z + 1e-3, 0.024, 0.024, 14), g.disk(brass4, 0, -0.07, z + 2e-3, 0.011, 0.011, 12);
  else {
    g.disk(c, 0, -0.063, z + 1e-3, w2, w2 * 1.31, 14);
    let y = length - 2 * w2;
    g.disk(c, 0, y - w2, z + 1e-3, w2 * 1.54, w2 * 1.28, 16), g.disk(brass4, 0, y - w2, z + 2e-3, w2 * 0.72, w2 * 0.61, 12), g.quad(
      c,
      [-w2, y, z + 1e-3],
      [w2, y, z + 1e-3],
      [1e-3, length, z + 1e-3],
      [-1e-3, length, z + 1e-3]
    ), g.disk(c, 0, 0, z + 1e-3, w2 * 1.78, w2 * 1.78, 18);
  }
}
function escapement(street2, g, paint4, faces) {
  let hands = ["Hour", "Minute", "Sweep"].map((name, i) => {
    blade(g, i);
    let mesh = new THREE7.InstancedMesh(g.finish(), paint4, faces.length);
    return mesh.name = name + " hands", mesh.frustumCulled = !1, street2.add(mesh), mesh;
  }), m = new THREE7.Matrix4(), period = [43200, 3600, 60], last = -1;
  return (age) => {
    if (age === last) return;
    last = age;
    let seconds = 9 * 3600 + 240 + 23 + age;
    for (let i = 0; i < 3; i++) {
      let angle = -tau3 * seconds / period[i];
      for (let j = 0; j < faces.length; j++)
        m.makeRotationZ(angle).premultiply(faces[j]), hands[i].setMatrixAt(j, m);
      hands[i].instanceMatrix.needsUpdate = !0;
    }
  };
}
function distant(g) {
  g.turn(iron2, [
    [0, 0.222, 0.4],
    [0.076, 0.223],
    [0.124, 0.174, 0.72],
    [0.187, 0.187, 1.1],
    [0.218, 0.164, 0.69],
    [0.776, 0.152, 0.83],
    [0.823, 0.171],
    [0.94, 0.132],
    [1.064, 0.09, 0.79],
    [1.128, 0.11, 1.08],
    [1.206, 0.088],
    [1.25, 0.081, 0.84],
    [3.68, 0.069, 0.88],
    [5.624, 0.054, 0.9],
    [5.665, 0.089],
    [5.829, 0.076],
    [5.988, 0.17],
    [6.026, 0.17, 1.1],
    [6.043, 0.149, 0.7],
    [6.119, 0.156, 1, bronze2],
    [6.142, 0.14, 1.18]
  ], 12, "iron"), radial(g, 4, 0, 6.09, () => {
    g.rod(iron2, [0, 0.04, 0.145], [0, 0.283, 0.23], 8e-3, 4), g.rod(iron2, [0, 0.283, 0.23], [0, 0.435, 0.255], 8e-3, 4), g.rod(iron2, [0, 0.435, 0.255], [0, 0.584, 0.239], 8e-3, 4), g.rod(iron2, [0, 0.584, 0.239], [0, 0.736, 0.126], 8e-3, 4);
  }, pi / 4), g.turn(iron2, [
    [6.815, 0.132, 0.68],
    [6.844, 0.123, 1.12],
    [6.915, 0.047],
    [6.96, 0.051, 1, bronze2],
    [7.029, 9e-3]
  ], 10);
}
function standards(street2, g, paint4, poles) {
  function group(name, build2) {
    build2(g);
    let mesh = new THREE7.InstancedMesh(g.finish(), paint4, 2 * poles.length);
    return mesh.name = name, aperture(mesh, 0), mesh.castShadow = mesh.receiveShadow = !0, street2.add(mesh), mesh;
  }
  let near = group("Fluted standards", stanchion), far = group("Distant standards", distant), all = [];
  for (let [i, z] of poles.entries()) for (let s of [-1, 1]) {
    let x = s * 6.91, tint2 = [16775146, 15398399, 16050399][(i + 1 + s) % 3];
    all.push({
      x,
      z,
      color: new THREE7.Color(tint2),
      matrix: new THREE7.Matrix4().makeRotationY(-s * 1.25).setPosition(x, 0.15, z)
    });
  }
  let front4 = onFilm(near, all, (item) => item.close), back4 = onFilm(far, all, (item) => !item.close);
  return (eye, field = 61, camera) => {
    let reach3 = Math.min(27.6, 13.9 / Math.tan(field * pi / 360));
    for (let item of all) {
      let dx = eye.x - item.x, dz = eye.z - item.z;
      item.close = dx * dx + dz * dz < reach3 * reach3 * (item.close ? 1.23 : 1);
    }
    front4(camera), back4(camera);
  };
}

// furniture-market.js
import * as THREE8 from "three";
var pi2 = Math.PI, tau4 = 2 * pi2, red2 = 11876902, iron3 = 3883581, soot = 2301724, brass5 = 11370821, tin = 8750976, cream2 = 15981481;
function sidewalk(g, place, cast, shade2) {
  function plug(x, z) {
    place(x, z, 0.21, x > 0 ? -1.17 : 1.31, () => hydrant(g, z < -59 || z === -11.55));
  }
  function basket(x, z) {
    place(x, z, 0.291, x > 0 ? -0.9 : 0.65, () => waste(g, z));
  }
  plug(-6.96, 10.41), basket(7.05, 16.4), basket(-7.1, 0.82), cast("Curb • behind the exposure"), plug(-6.94, -11.55), place(-7.17, -19.27, 0.387, 0.78, () => news2(g, 0)), basket(7.06, -17.72), place(-7.03, -22.36, 0.247, 0.83, () => fireBox(g)), cast("Curb • morning edition"), plug(6.99, -32.48), basket(-7.07, -31.17), produce(g, place, shade2, 10.51, -39.71, 0), cast("Curb • the fruit seller"), plug(-6.93, -47.38), place(7.17, -52.33, 0.387, -0.56, () => news2(g, 1)), basket(-7, -62.96);
  for (let k = 0; k < 2; k++) {
    let x = -10.49 - 0.069 * k, z = -57.13 + 0.62 * k;
    place(x, z, 0.309, 0), shade2(x, z, 0.284, 0.249);
  }
  cast("Curb • demolition notice"), plug(6.96, -70.41), place(-7.14, -75.36, 0.156, 0.38, () => stop(g)), basket(7.04, -83.39), plug(-7.05, -83.059), cast("Curb • City Hall stop");
}
function hydrant(g, ochre) {
  let cap = ochre ? 12815674 : 12073509;
  g.turn(red2, [
    [0, 0.165, 0.33],
    [0.041, 0.165, 0.81],
    [0.052, 0.155, 1.07],
    [0.065, 0.125, 0.73],
    [0.133, 0.124, 0.89],
    [0.154, 0.155, 1.09],
    [0.18, 0.156, 0.9],
    [0.19, 0.148, 0.61],
    [0.201, 0.158, 1.14],
    [0.227, 0.154],
    [0.236, 0.125, 0.74],
    [0.284, 0.119],
    [0.493, 0.119, 0.98],
    [0.514, 0.135, 0.85],
    [0.537, 0.142, 1.17],
    [0.554, 0.141, 0.62],
    [0.573, 0.16, 1.05],
    [0.597, 0.158, 0.92]
  ], 18, "worn"), g.turn(cap, [
    [0.592, 0.156, 0.61],
    [0.608, 0.157, 1.11],
    [0.623, 0.144],
    [0.66, 0.138],
    [0.696, 0.116, 1.09],
    [0.732, 0.069],
    [0.736, 0.049, 0.79],
    [0.749, 0.049],
    [0.755, 0.039, 1.13]
  ], 18, "worn"), g.turn(7361600, [[0.747, 0.029], [0.793, 0.029], [0.799, 0.024, 1.28]], 5);
  for (let i = 0; i < 8; i++) {
    let t = (i + 0.5) * tau4 / 8;
    g.at(0.138 * Math.sin(t), 0, 0.138 * Math.cos(t), t, () => {
      for (let h4 of [0.229, 0.622])
        g.turn(i % 3 ? 7947575 : iron3, [[h4 - 9e-3, 0.014], [h4 + 0.015, 0.013]], 6);
    });
  }
  for (let side3 of [0, -1, 1]) {
    let r2 = side3 ? 0.064 : 0.081;
    g.at(0, side3 ? 0.419 : 0.364, 0, side3 * 1.52, () => {
      g.turn(red2, [
        [0.073, r2 * 1.19, 0.56],
        [0.131, r2 * 1.17],
        [0.147, r2],
        [0.167, r2, 0.68],
        [0.17, r2 * 1.13, 1.21],
        [0.19, r2 * 1.1],
        [0.193, r2, 0.57, soot],
        [0.202, r2 * 1.06, 0.75, cap],
        [0.218, r2, 1.17, cap],
        [0.228, r2 * 0.53, 1.18, cap]
      ], 12, "worn"), g.turn(8802362, [[0.223, 0.025], [0.255, 0.023]], 5);
    }, pi2 / 2);
  }
  for (let s of [-1, 1]) {
    let last;
    for (let i = 0; i <= 8; i++) {
      let u = i / 8, p2 = [s * (0.044 + 0.143 * u), 0.332 + 0.103 * u - 0.655 * u * (1 - u), 0.205 - 0.15 * u * u];
      i && g.rod(4864304, last, p2, 5e-3, 4), i % 2 && g.orb(brass5, ...p2, 8e-3, 0.01, 8e-3, 5, 3), last = p2;
    }
  }
}
function waste(g, z) {
  let color = z < -38 ? 7307642 : 7700861;
  g.turn(color, [
    [0, 0.217, 0.32],
    [0.041, 0.222, 0.8],
    [0.058, 0.213, 0.96],
    [0.101, 0.23, 0.61],
    [0.675, 0.279],
    [0.728, 0.284, 0.76]
  ], 32, "tin", 0, !1);
  for (let [y, r2] of [[0.063, 0.228], [0.322, 0.26], [0.694, 0.287]])
    g.turn(iron3, [
      [y - 0.019, r2 - 0.012, 0.54],
      [y - 0.013, r2],
      [y + 0.014, r2, 1.14],
      [y + 0.016, r2 - 0.011, 0.84]
    ], 24, "iron", 0, !1);
  g.turn(tin, [
    [0.71, 0.28, 0.57],
    [0.73, 0.299, 1.13],
    [0.749, 0.297, 1.2],
    [0.757, 0.275],
    [0.739, 0.262, 0.64],
    [0.517, 0.236, 0.19, soot]
  ], 26, "iron", 0, !1), g.turn(soot, [[0.499, 0.241], [0.522, 0.242, 0.53]], 16), g.box(iron3, 0, 0.5, 0.258, 0.267, 0.127, 0.032, "iron"), g.face("bin", 0, 0.5, 0.275, 0.26, 0.119);
  for (let s of [-1, 1])
    g.at(0.26 * s, 0.573, 0, s * pi2 / 2, () => {
      for (let u of [-1, 1]) g.rod(iron3, [0.069 * u, 0, -0.022], [0.069 * u, 0.015, 0.061], 0.013);
      g.rod(iron3, [-0.07, 0.015, 0.061], [0.07, 0.015, 0.061], 0.012);
    });
  let lift = 0.628 + 0.053 * Math.sin(z);
  for (let i = 0; i < 6; i++) {
    let t = z + i * pi2 / 3;
    g.orb(
      i % 3 ? 11245951 : 6903362,
      0.129 * Math.sin(t),
      lift - 0.026 + 0.03 * Math.cos(t * 3),
      0.142 * Math.cos(t),
      0.095,
      0.086,
      0.082,
      5,
      4
    );
  }
  g.at(0.011, lift + 0.041, -0.016, z, () => {
    g.quad(
      14798513,
      [-0.112, -0.112, 0.056],
      [0.112, -0.112, 0.056],
      [0.112, 0.031, -0.032],
      [-0.112, 0.031, -0.032],
      "news1"
    ), g.quad(
      16773069,
      [-0.112, 0.031, -0.032],
      [0.112, 0.031, -0.032],
      [0.082, -0.01, -0.139],
      [-0.106, 0.034, -0.15],
      "edge"
    );
  }, 0.18, 0.29);
}
function fireBox(g) {
  g.turn(red2, [
    [0, 0.18, 0.28],
    [0.052, 0.181, 0.94],
    [0.083, 0.142],
    [0.118, 0.132, 1.14],
    [0.157, 0.109, 0.72],
    [0.22, 0.098],
    [0.256, 0.107, 0.98],
    [0.277, 0.094],
    [0.817, 0.069],
    [0.857, 0.091, 0.9],
    [0.88, 0.091, 1.1],
    [0.901, 0.078, 0.77],
    [0.967, 0.14],
    [0.995, 0.161, 1.18],
    [1.044, 0.158]
  ], 18, "worn"), g.box(red2, 0, 1.269, 0, 0.416, 0.478, 0.292, "worn");
  for (let h4 of [1.047, 1.485])
    g.box(9646623, 0, h4, 0, 0.452, 0.041, 0.339, "worn");
  for (let s of [-1, 1])
    g.at(0.123 * s, 1.565, 0, 0, () => {
      g.box(10826786, 0, 0, 0, 0.319, 0.046, 0.366, "worn");
    }, 0, -s * 0.56), g.at(0, 0, 0, s === 1 ? 0 : pi2, () => {
      g.quad(
        red2,
        [-0.216, 1.49, 0.159],
        [0.216, 1.49, 0.159],
        [0.015, 1.636, 0.159],
        [-0.015, 1.636, 0.159],
        "iron"
      ), g.disk(brass5, 0, 1.544, 0.16, 0.041, 0.041), g.disk(soot, 0, 1.544, 0.162, 0.027, 0.027, 5);
    }), g.at(s * 0.208, 1.308, 0, s * pi2 / 2, () => {
      g.box(soot, 0, 0, 0, 0.227, 0.144, 0.024, "iron"), g.face("fireNo", 0, 0, 0.013, 0.211, 0.126);
    });
  g.turn(red2, [[1.614, 0.053], [1.663, 0.049], [1.692, 0.031, 0.72]], 12, "worn"), g.orb(12470571, 0, 1.713, 0, 0.059, 0.064, 0.059, 12, 7), g.box(soot, 0, 1.265, 0.147, 0.379, 0.388, 0.029, "iron"), g.box(red2, -8e-3, 1.263, 0.165, 0.35, 0.374, 0.035, "worn"), g.face("fire", -0.017, 1.265, 0.184, 0.302, 0.351);
  for (let y of [1.162, 1.365])
    g.rod(6762018, [-0.175, y - 0.036, 0.178], [-0.175, y + 0.036, 0.178], 0.019, 8, 0.019, !0), g.rod(brass5, [0.157, y, 0.164], [0.157, y, 0.239], 0.014);
  g.rod(brass5, [0.157, 1.149, 0.235], [0.157, 1.378, 0.235], 0.019, 10, 0.019, !0);
}
function stop(g) {
  g.turn(2244169, [
    [0, 0.149, 0.29],
    [0.031, 0.151],
    [0.049, 0.132],
    [0.067, 0.119, 0.72],
    [0.137, 0.102],
    [0.188, 0.07, 0.84],
    [0.389, 0.061],
    [0.413, 0.077, 1.08],
    [0.445, 0.076],
    [0.466, 0.051],
    [2.817, 0.043],
    [2.85, 0.065],
    [2.879, 0.062, 1.24, brass5],
    [2.9, 0.038]
  ], 18, "iron"), g.orb(2244169, 0, 2.946, 0, 0.063, 0.074, 0.063, 12, 6);
  for (let h4 of [1.325, 1.686, 2.242, 2.604])
    g.turn(brass5, [[h4 - 0.018, 0.064], [h4 + 0.015, 0.064], [h4 + 0.022, 0.057, 1.18]], 12);
  for (let yaw of [0, pi2]) g.at(0, 0, 0, yaw, () => {
    g.box(2244169, 0, 2.42, 0.071, 0.952, 0.568, 0.038, "iron"), g.face("stop", 0, 2.42, 0.092, 0.933, 0.548), g.box(2244169, 0, 1.507, 0.074, 0.351, 0.39, 0.043, "worn"), g.face("schedule", 0, 1.507, 0.098, 0.321, 0.359);
    for (let x of [-0.387, 0.387])
      g.rod(tin, [x, 2.596, 0.091], [x, 2.596, 0.102], 0.016, 6, 0.014, !0);
    for (let y of [1.34, 1.675]) g.disk(brass5, 0, y, 0.099, 6e-3, 6e-3, 8);
  });
}
function news2(g, ed) {
  let color = ed ? 9252900 : 2507595;
  for (let s of [-1, 1]) {
    for (let z of [-0.168, 0.169])
      g.box(color, s * 0.263, 0.399, z, 0.047, 0.798, 0.046, "worn", 0.31), g.box(iron3, s * 0.263, 0.025, z, 0.058, 0.046, 0.059, "iron");
    g.box(color, s * 0.266, 1.103, -0.122, 0.041, 1.135, 0.053, "worn"), g.rod(brass5, [s * 0.266, 1.209, -0.104], [s * 0.266, 1.563, 0.155], 0.012), g.box(color, s * 0.281, 0.632, 0, 0.025, 0.192, 0.39, "worn");
  }
  g.box(4535849, 0, 0.733, -0.165, 0.529, 0.42, 0.024, "wood"), g.box(color, 0, 0.518, 0, 0.593, 0.051, 0.428, "iron"), g.box(color, 0, 0.782, 0, 0.605, 0.041, 0.442, "iron");
  let pages = ed ? 0.121 : 0.157;
  g.box(14866107, 0, 0.543 + pages / 2, 8e-3, 0.453, pages, 0.364, "edge"), g.at(0, 0.544 + pages, 8e-3, 0, () => {
    g.face("news" + ed, 0, 0, 0, 0.45, 0.361);
  }, -pi2 / 2), g.at(0, 1.115, 0.015, 0, () => {
    g.box(color, 0, 0, 0, 0.529, 0.65, 0.058, "wood"), g.box(6572086, 0, 1e-3, 0.031, 0.457, 0.615, 0.01, "iron"), g.face("news" + ed, 0, 0, 0.038, 0.426, 0.604);
    for (let y of [-0.266, 0.237]) g.rod(tin, [-0.246, y, 0.044], [0.246, y, 0.044], 4e-3, 5);
  }, -0.258), g.at(0, 1.683, 0, 0, () => {
    g.box(color, 0, 0, 0, 0.663, 0.046, 0.495, "worn");
  }, 0.117);
  for (let s of [-1, 1]) g.at(0, 1.578, 0.205 * s, s === 1 ? 0 : pi2, () => {
    g.box(color, 0, 0, 0, 0.625, 0.244, 0.032, "iron"), g.face("banner" + ed, 0, 0, 0.017, 0.598, 0.226);
  });
  g.at(0, 1.118, -0.174, pi2, () => {
    g.box(color, 0, 0, 0, 0.506, 0.751, 0.036, "worn"), g.face("news" + ed, 0, 0, 0.02, 0.415, 0.603);
  }), g.box(color, 0, 0.354, 0.12, 0.429, 0.276, 0.158, "worn"), g.box(soot, 0, 0.435, 0.2, 0.179, 0.022, 9e-3), g.face("cash", 0, 0.337, 0.201, 0.346, 0.125);
  for (let x of [-0.19, 0.19])
    g.disk(brass5, x, 0.347, 0.203, 0.014, 0.014, 8), g.face(null, x, 0.347, 0.204, 0.018, 4e-3, soot);
}
function crate(g, kind, wear2) {
  let pine = [13607280, 13210461, 14134904, 12095593][wear2 % 4];
  g.box(8869683, 0, 0.017, 0, 0.482, 0.032, 0.616, "wood", 0.56);
  for (let s of [-1, 1]) {
    for (let v of [-1, 1]) g.box(pine, 0.211 * s, 0.161, 0.263 * v, 0.037, 0.263, 0.041, "wood", 0.53);
    g.at(0, 0, 0.293 * s, s === 1 ? 0 : pi2, () => {
      g.box(pine, 0, 0.15, 0, 0.47, 0.3, 0.031, "wood", 0.62), g.face("label" + kind, 0, 0.151, 0.017, 0.383, 0.214);
      for (let x of [-0.215, 0.215]) for (let y of [0.046, 0.256])
        g.disk(5783598, x, y, 0.017, 6e-3, 6e-3, 6);
    }), g.at(0.241 * s, 0, 0, s * pi2 / 2, () => {
      for (let i = 0; i < 3; i++) {
        let h4 = 0.047 + 0.104 * i;
        g.box(pine, 0, h4, 0, 0.617, 0.087, 0.022, "wood", 0.72);
        for (let x of [-0.267, 0.266]) g.disk(iron3, x, h4, 0.012, 5e-3, 6e-3, 5);
      }
      g.face("stamp", 0.032, 0.15, 0.012, 0.216, 0.074, pine);
    });
  }
}
function harvest(g, kind, seed, card) {
  let redSet = [13451820, 12266780, 14242609, 11088926, 14312750], goldSet = [15238950, 14248224, 15112242, 13461280, 15701800];
  g.box(6832939, 0, 0.209, 0, 0.437, 0.055, 0.541, "worn");
  function fruit2(x, y, z, k) {
    let a2 = seed * 41 + k * 17.1, r2 = 0.052 + 4e-3 * Math.sin(a2), h4 = r2 * (kind ? 0.97 : 1.015);
    g.orb((kind ? redSet : goldSet)[k % 5], x, y, z, r2, h4, r2 * 0.986, 9, 5), (k + seed) % 3 === 0 && (g.rod(6504742, [x, y + h4 - 5e-3, z], [x + 7e-3, y + h4 + 0.011, z], 28e-4, 4), k % 2 && g.at(x, y + h4 + 4e-3, z, a2, () => {
      g.quad(5333543, [0, 0, 0], [0.025, 4e-3, 0.01], [0.05, 7e-3, -2e-3], [0.028, 0.011, -0.011]);
    }));
  }
  for (let i = 0; i < 20; i++)
    fruit2(
      (i % 4 - 1.5) * 0.106 + 5e-3 * Math.cos(i),
      0.284 + 0.011 * Math.sin(i + seed),
      (Math.floor(i / 4) - 2) * 0.104 + 4e-3 * Math.cos(17 * i),
      i
    );
  for (let i of [1, 2, 3, 4, 6, 7])
    fruit2((i % 3 - 1) * 0.105, 0.353 + 5e-3 * Math.cos(seed + i), (Math.floor(i / 3) - 1.5) * 0.102, 20 + i);
  card && g.at(0.024, 0.491, -0.174, 0.07, () => {
    g.box(11895110, 0, -0.098, -9e-3, 0.018, 0.253, 0.013, "wood"), g.box(cream2, 0, 0, 0, 0.321, 0.125, 9e-3, "wood"), g.face("price" + kind, 0, 0, 55e-4, 0.315, 0.12), g.disk(6703928, 0, 0.05, 6e-3, 5e-3, 5e-3, 6);
  }, -0.174, kind ? 0.084 : -0.077);
}
function produce(g, place, shade2, x, z, kind) {
  let sign = Math.sign(x);
  for (let k = 0; k < 2; k++) {
    let count = k ? 2 : 3, seed = kind * 3 + k, edge4 = x + k * 0.069 * sign;
    place(edge4, z + 0.62 * k, 0.309, sign * (-pi2 / 2 + 0.116 - 0.17 * k), () => {
      for (let j = 0; j < count; j++)
        g.at(0.01 * Math.cos(7 * j), 0.3 * j, 0.016 * Math.sin(4 * j), 0.043 * Math.sin(j + seed), () => {
          crate(g, (kind + k) % 2, j + seed), j === count - 1 && harvest(g, (kind + k) % 2, seed, !k);
        });
    }), shade2(edge4, z + 0.62 * k, 0.284, 0.249);
  }
  let loose = sign * 10.021;
  shade2(loose, z + 0.195, 0.055), g.orb(kind ? 13189932 : 15566373, loose, 0.198, z + 0.195, 0.052, 0.049, 0.052, 11, 7), g.rod(5783594, [loose, 0.23, z + 0.195], [loose + 0.025, 0.249, z + 0.222], 3e-3, 4);
}
function pigeon(g) {
  for (let s of [-1, 1]) {
    let x = 0.021 * s;
    g.rod(10244935, [x, 7e-3, 0.01], [x, 0.083, -8e-3], 42e-4, 6, 6e-3);
    for (let d2 of [-1, 0, 1])
      g.rod(12148816, [x, 7e-3, 0.01], [x + d2 * 0.014, 3e-3, 0.042 - 9e-3 * Math.abs(d2)], 31e-4, 5, 1e-3);
    g.rod(12148816, [x, 7e-3, 0.01], [x + 6e-3 * s, 3e-3, -9e-3], 3e-3, 5, 1e-3);
  }
  g.at(0, 0.117, 0, 0, () => {
    for (let j = -2; j <= 2; j++)
      g.at(j * 9e-3, 0.011, -0.121, -j * 0.055, () => {
        g.orb(j % 2 ? 4607064 : 5331821, 0, 0, 0, 0.012, 5e-3, 0.065, 7, 4), g.orb(2962236, 0, 0, -0.047, 0.0122, 48e-4, 0.011, 7, 4);
      });
    g.orb(7569030, 0, 0, 0, 0.059, 0.069, 0.115, 13, 8), g.orb(6580852, 0, 3e-3, 0.054, 0.052, 0.066, 0.06, 10, 7);
    for (let side3 of [-1, 1])
      g.at(0.048 * side3, 8e-3, -0.027, 0.145 * side3, () => {
        g.orb(4410458, 0, 4e-3, -0.038, 0.012, 0.038, 0.101, 10, 6), g.orb(9805994, 0, 0, 1e-3, 0.018, 0.051, 0.099, 12, 7);
        for (let j = 0; j < 2; j++)
          g.at(side3 * (0.016 - 3e-3 * j), 0, -0.027 - 0.028 * j, 0, () => {
            g.orb(2962236, 0, 0, 0, 4e-3, 0.041 - 5e-3 * j, 9e-3, 7, 5);
          }, -0.28);
      });
  }, -0.29);
}
function collar(g) {
  g.at(0, 0, 0, 0, () => {
    g.turn(4217697, [
      [-0.019, 0.037, 0.69, 5394019],
      [0.013, 0.049, 0.9, 6181478],
      [0.038, 0.044, 1.1, 4744299],
      [0.046, 0.038, 1.15, 4419942],
      [0.053, 0.036, 1.06, 5924463],
      [0.071, 0.032, 0.94, 4409688]
    ], 11, "plain", 0, !1);
  }, 0.42), g.orb(4475992, 0, 0.086, 0.044, 0.034, 0.034, 0.041, 12, 8), g.rod(3551278, [0, 0.079, 0.073], [0, 0.072, 0.118], 0.011, 7, 25e-4, !0), g.orb(12961462, 0, 0.087, 0.079, 9e-3, 7e-3, 0.012, 8, 4);
  for (let s of [-1, 1])
    g.at(s * 0.0315, 0.09, 0.058, s * pi2 / 2, () => {
      g.disk(15045450, 0, 0, 5e-4, 5e-3, 5e-3, 12), g.disk(soot, 0, 0, 1e-3, 3e-3, 3e-3, 10), g.disk(16772551, -7e-4, 12e-4, 13e-4, 9e-4, 9e-4, 6);
    });
}
function flock(street2, g, paint4, shade2) {
  let birds = [
    [-7.23, -20.26, 2.43],
    [-6.956, -20.77, -0.78],
    [7.26, -48.65, -2.37],
    [6.94, -49.07, 0.46]
  ];
  function copies(name, build2) {
    build2(g);
    let mesh = new THREE8.InstancedMesh(g.finish(), paint4, birds.length);
    return mesh.name = name, aperture(mesh, 5.47, { center: new THREE8.Vector3(0, 0.38, -34.5), radius: 15.99 }), street2.add(mesh), mesh;
  }
  let bodies = copies("Rock doves", pigeon), heads = copies("Rock doves • heads", collar), m = new THREE8.Matrix4(), e = new THREE8.Euler(), bases = [];
  for (let [i, [x, z, yaw]] of birds.entries()) {
    let base2 = new THREE8.Matrix4().makeRotationY(yaw).setPosition(x, 0.15, z);
    bodies.setMatrixAt(i, base2), bases.push(base2.clone().multiply(new THREE8.Matrix4().makeTranslation(0, 0.14, 0.051)));
    let tone = new THREE8.Color([16777215, 12567242, 15262422, 14080221][i]);
    bodies.setColorAt(i, tone), heads.setColorAt(i, tone), shade2(x, z, 0.087, 0.105);
    for (let j = 0; j < 6; j++)
      g.orb(
        13148524,
        x + 0.16 * Math.sin(yaw) + 0.062 * Math.cos(j * 7),
        0.157,
        z + 0.16 * Math.cos(yaw) + 0.059 * Math.sin(j * 5),
        6e-3,
        5e-3,
        8e-3,
        5,
        3
      );
  }
  let crumbs = new THREE8.Mesh(g.finish(), paint4);
  return crumbs.name = "Crumbs on the curb", street2.add(crumbs), (age, eye) => {
    for (let i = 0; i < birds.length; i++) {
      let [x, z, yaw] = birds[i], dx = eye.x - x, dz = eye.z - z, attention = Math.min(1, age, Math.max(0, (3.7 - Math.sqrt(dx * dx + dz * dz)) * 0.51)), time = age * (2.65 + 0.142 * i) + 1.39 * i + 0.65, dip = Math.max(0, Math.cos(time)) ** 7 * (1 - attention), turn7 = Math.sin(time * 0.64) * 0.33 * (1 - dip) + attention * 0.83 * Math.sin(Math.atan2(dx, dz) - yaw);
      e.set(0.09 + 1.759 * dip + 0.047 * Math.sin(time * 1.4), turn7, 0.066 * Math.cos(time * 0.4), "YXZ"), heads.setMatrixAt(i, m.makeRotationFromEuler(e).premultiply(bases[i]));
    }
    heads.instanceMatrix.needsUpdate = !0;
  };
}

// florist.js
import * as T28 from "three";

// porcelain.js
import * as T27 from "three";
var kitchen = `
 vec3 n=normalize((vec4(normal,0.)*viewMatrix).xyz);
 vec3 v=normalize((vec4(vViewPosition,0.)*viewMatrix).xyz);
 vec3 q=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
 bool outside=q.x<0.;
 float height=outside?clamp((q.y-.12)*.79,.05,1.):clamp((q.y-1.246)*15.,0.,1.);
 float h=fract(sin(dot(floor(q*1430.),vec3(134.21,614.23,15.72)))*155.31);
 vec3 key=normalize(vec3(outside?.92:-.57,.73,-.48));
 vec3 amber=normalize(vec3(.29,.8,.52));
 float shine=max(0.,dot(n,key));
 float fill=max(0.,dot(n,amber));
 vec3 base=diffuseColor.rgb;
 outgoingLight*=.45+.16*height;
 outgoingLight+=base*(.055+.65*shine*shine+.18*fill*vec3(1.,.68,.32))*(.35+.65*height);
 vec3 r=reflect(-v,n);
 float lip=1.-max(dot(v,n),0.);
 vec2 win=r.zy/max(.12,outside?r.x:-r.x);
 win+=outside?vec2(0.):vec2(q.z+9.15,q.y-1.43)*1.18;
 float field=(1.-smoothstep(1.51,1.61,abs(win.x)))*smoothstep(-.11,-.05,win.y)
            *(1.-smoothstep(1.35,1.47,win.y))*smoothstep(.15,.6,outside?r.x:-r.x);
 float divider=smoothstep(.012,.032,abs(fract(win.x*.91)-.5));
 float sky=field*divider*smoothstep(.0,.79,win.y);
 float street=field*divider-sky;
 vec3 detail=(vec3(.53,.67,.79)*sky+vec3(.24,.19,.146)*street);
 float sunspot=max(0.,dot(r,key));
 float bulb=max(0.,dot(r,amber));
 detail+=vec3(1.,.833,.49)*(.79*pow(bulb,61.)+1.8*pow(bulb,245.));
 detail+=vec3(1.,.975,.948)*(.28*pow(sunspot,24.)+1.8*pow(sunspot,136.));
 detail+=vec3(.31,.062,.028)*smoothstep(.1,.85,r.x)*(1.-smoothstep(.08,.14,abs(r.y+.09)));
 outgoingLight+=detail*gloss*(.33+.53*pow(lip,3.));
 outgoingLight*=1.+(h-.5)*grain;
 if(outside)outgoingLight*=.74+.22*height+.04*sin(852.*q.y);
`;
function dish(gloss, grain2, map = null) {
  let ceramic = new T27.MeshPhongMaterial({ map, vertexColors: !0, shininess: 52, specular: 10060908 });
  return ceramic.onBeforeCompile = (s) => {
    s.uniforms.gloss = { value: gloss }, s.uniforms.grain = { value: grain2 }, s.fragmentShader = `uniform float gloss,grain;
` + s.fragmentShader.replace("#include <opaque_fragment>", kitchen + `
#include <opaque_fragment>`);
  }, ceramic;
}
function saucer(map, centre2) {
  let m = dish(1.027, 0.032, map), base2 = m.onBeforeCompile;
  return m.onBeforeCompile = (s) => {
    base2(s), s.uniforms.plate = { value: centre2 }, s.fragmentShader = `uniform vec3 plate;
` + s.fragmentShader.replace("#include <opaque_fragment>", `
    vec2 pt=vec2(q.z-plate.z,plate.x-q.x);
    vec2 d=pt-vec2(.0028,-.0046);
    float x=clamp((d.x+.09)/.157,0.,1.);
    float w=.0054+.056*x;
    float tail=d.x-.054-.012*max(0.,1.-d.y*d.y/.0039);
    float gap=max(abs(d.y)-w,max(tail,-.09-d.x));
    float ao=1.-smoothstep(-.002,.0034,gap);
    float crumb=1.-smoothstep(-.005,.013,gap);
    outgoingLight*=1.-.417*ao-.349*crumb;
    vec2 fork=pt-vec2(.006,.068);
    float line=abs(fork.y-.154*fork.x);
    float dist=line-.0045-.003*smoothstep(.012,.088,abs(fork.x));
    float dim=1.-smoothstep(.0,.0068,dist);
    outgoingLight*=1.-dim*.379*smoothstep(-.078,-.071,fork.x);
    #include <opaque_fragment>`);
  }, m;
}

// florist.js
var green = 2376760, wood2 = 8603176, wire2 = 4932411, brass6 = 13741159, enamel2 = dish(1.08, 0.18), cone = new T28.CylinderGeometry(1, 1, 1, 22);
function metal(b2, x, y, z, profile, c) {
  let g = new T28.LatheGeometry(profile.map((v) => new T28.Vector2(...v)), 24);
  b2.add(g, x, y, z, 1, 1, 1, c, enamel2);
}
function cart(b2) {
  for (let s of [-1, 1]) {
    let z = s * 0.255, x = -0.21, ring2 = new T28.TorusGeometry(0.255, 0.017, 6, 36);
    b2.add(ring2, x, 0.272, z, 1, 1, 1, wire2), b2.add(ring2, x, 0.272, z, 0.92, 0.92, 0.8, 8868401), b2.add(cone, x, 0.272, z, 0.052, 0.073, 0.052, 7618855, null, [Math.PI / 2, 0, 0]), b2.add(cone, x, 0.272, z + 0.04 * s, 0.028, 0.017, 0.028, brass6, enamel2, [Math.PI / 2, 0, 0]);
    for (let j = 0; j < 16; j++) {
      let a2 = j * Math.PI / 8;
      b2.rod([x, 0.272, z], [x + Math.cos(a2) * 0.24, 0.272 + Math.sin(a2) * 0.24, z], 9e-3, j % 2 ? wood2 : green, null, 6);
    }
    b2.box(0.47, 0.26, s * 0.165, 0.056, 0.52, 0.054, green), b2.box(0.48, 0.029, s * 0.165, 0.059, 0.058, 0.061, wire2), b2.box(0, 0.482, s * 0.194, 1.16, 0.12, 0.067, wood2);
  }
  b2.rod([-0.21, 0.272, -0.27], [-0.21, 0.272, 0.27], 0.029, wire2);
  for (let j = 0; j < 8; j++) b2.box((j - 3.5) * 0.141, 0.546, 0, 0.139, 0.034, 0.55, j % 2 ? 9000757 : 7750699);
  for (let s of [-1, 1]) {
    b2.box(0, 0.592, s * 0.274, 1.13, 0.112, 0.039, green), b2.box(0.557 * s, 0.592, 0, 0.035, 0.112, 0.539, green);
    for (let y of [0.548, 0.635]) b2.box(0, y, 0.297, 1.124, 5e-3, 6e-3, brass6);
    for (let j = 0; j < 3; j++) b2.box(0.441 * s + j * 0.044 * s, 0.595, 0.297, 0.022, 0.059, 6e-3, 9725495);
  }
}
function bucket(b2, x, y, z, h4, tint2) {
  metal(b2, x, y, z, [[0.081, 0], [0.083, 0.021], [0.127, h4], [0.127 - 5e-3, h4], [0.079, 0.021]], tint2), b2.add(cone, x, y + h4 - 0.043, z, 0.118, 6e-3, 0.118, 1387043);
  for (let a2 of [0.022, 0.061, 0.91, 0.965]) {
    let t = a2 * h4, d2 = 0.082 + 0.046 * a2;
    metal(b2, x, y + t, z, [[d2 - 3e-3, 0], [d2 + 3e-3, 2e-3], [d2 + 3e-3, 5e-3], [d2 - 2e-3, 7e-3]], 11250073);
  }
  let arcs = new T28.TorusGeometry(0.132, 36e-4, 5, 16, Math.PI);
  b2.add(arcs, x, y + h4 * 0.88, z, 1, 1, 1, wire2, enamel2, [1.97, 0, 0]), b2.box(x, y + 0.127, z + 0.108, 0.093, 0.041, 6e-3, green, null, [-0.13, 0, 0]);
}
function price() {
  return mat(paint(512, 242, (g, w2, h4) => {
    g.fillStyle = "#f3dba4", g.fillRect(0, 0, w2, h4), g.textAlign = "center", g.strokeStyle = "#9f3925", g.lineWidth = 5, g.strokeRect(9, 9, w2 - 18, h4 - 18), g.fillStyle = "#2d4132", g.font = "83px Block", g.fillText("CARNATIONS", 256, 90, 449), g.fillStyle = "#9f3021", g.font = "italic bold 91px Caslon", g.fillText("3 for 15¢", 256, 194, 410);
    let r2 = random(67);
    for (let i = 0; i < 5021; i++) g.fillStyle = r2() < 0.5 ? "#84583233" : "#ffffdf3f", g.fillRect(r2() * w2, r2() * h4, 3, 2);
  }));
}
function flowers(b2, x, y, z, k, r2) {
  let palette = [
    [15562377, 14440807, 15755658, 16099750],
    [16774620, 16773078, 16178383, 16250580],
    [11673400, 14895173, 15299658, 9839918]
  ][k], h4 = [0.281, 0.348, 0.303][k];
  bucket(b2, x, y, z, h4, k === 1 ? 10330526 : 7896953);
  for (let j = 0; j < 23; j++) {
    let a2 = j * 2.39996 + 2.17 * k, d2 = Math.sqrt((j + 0.3) / 23), u = Math.sin(a2) * d2, v = Math.cos(a2) * d2, rad3 = 0.036 + r2() * 0.018, head = [x + u * 0.184, y + h4 + 0.212 - 0.124 * d2 * d2 + r2() * 0.061, z + v * 0.175], base2 = [x + u * 0.035, y + h4 - 0.077, z + v * 0.055];
    stem(b2, base2, head, rad3, palette[j % 4], a2 * 0.376, j < 4 ? 0 : 1 + j % 2);
  }
}
function florist(street2) {
  let b2 = new Batch(dish(0.055, 0.21), 6.95), r2 = random(5514);
  b2.basis = new T28.Matrix4().makeRotationY(Math.PI / 2 + 0.017).setPosition(-10.52, 0.15, -56.82), cart(b2);
  for (let k = 0; k < 3; k++) flowers(b2, (k - 1) * 0.343, 0.565, k === 1 ? -0.094 : 0.065, k, r2);
  b2.box(-0.106, 0.576, 0.317, 0.472, 0.211, 0.019, wood2), b2.plane(-0.106, 0.576, 0.329, 0.459, 0.201, 16777215, price());
  for (let x of [-0.313, 0.103]) b2.add(cone, x, 0.648, 0.333, 9e-3, 6e-3, 9e-3, brass6, enamel2, [Math.PI / 2, 0, 0]);
  let g = b2.flush(street2, !1);
  return g.name = "Bell • a morning cart of carnations", (eye, field) => {
    g.visible = Math.abs(eye.z + 56.82) < Math.max(37, 29 / Math.tan(field * Math.PI / 360));
  };
}

// furniture.js
function makeFurniture(scene, atlas2 = printShop()) {
  let street2 = new THREE9.Group();
  street2.name = "Market St. • municipal works";
  let paint4 = new THREE9.MeshPhongMaterial({
    map: atlas2.map,
    vertexColors: !0,
    shininess: 24,
    specular: 1644822
  }), body2 = new Forge(atlas2), glass2 = new Forge(atlas2), { shade: shade2, light: light3, lightUp } = lighting(street2, glass2), obstacles = [], faces = [];
  function place(x, z, r2, yaw, build2) {
    obstacles.push({ x, z, r: r2 }), shade2(x, z, r2), build2 && body2.at(x, 0.15, z, yaw, build2);
  }
  function cast(name, shadows = !0) {
    let mesh = new THREE9.Mesh(body2.finish(), paint4);
    mesh.name = name, mesh.castShadow = shadows, mesh.receiveShadow = shadows, aperture(mesh, 7.6), street2.add(mesh);
  }
  let poles = [3, -13, -29, -45, -61, -77], { lay, hang } = stringLine(), aprons = [[19, 35, 51], [-109, -125, -141]], detail = standards(street2, body2, paint4, poles.concat(...aprons));
  for (let [i, z] of poles.entries()) {
    for (let s of [-1, 1])
      place(s * 6.91, z, 0.228), light3(s * 6.91, z);
    trolleyWire(body2, z, i, lay), (i % 2 || i === poles.length - 1) && cast("Cross wires • span " + i, !1);
  }
  for (let [i, span] of aprons.entries()) {
    for (let j = 0; j < span.length; j++) {
      let z = span[j];
      for (let s of [-1, 1]) light3(s * 6.91, z);
      trolleyWire(body2, z, -1, lay, i ? span[j - 1] ?? -96 : z + 16);
    }
    cast("End spans " + i, !1);
    let start2 = span.at(-1) + (i ? 0 : 16);
    for (let n = 0; n < 9; n++) {
      let a2 = start2 + (i ? -1 : 1) * n * 3;
      lay(5389361, [0, 5.45, a2], [0, 5.45, a2 + (i ? -3 : 3)], 0.016 * (1 - n / 8.42));
    }
  }
  hang(street2);
  let regulators = [[7.17, -9.75, -0.39], [-7.11, -35.62, 0.32]];
  for (let [x, z, yaw] of regulators)
    place(x, z, 0.315, yaw, () => regulator(body2, faces, x > 0)), cast("Street regulator • " + (x > 0 ? "east" : "west"));
  sidewalk(body2, place, cast, shade2);
  let carnations = florist(street2), tick = escapement(street2, body2, paint4, faces), peck = flock(street2, body2, paint4, shade2), glow = lightUp();
  scene.add(street2);
  let age = 0, previous = 0, start = new THREE9.Vector3(0, 1.6, 4);
  function update(t, restored = 1, eye = start, field = 61, camera) {
    t < previous && (age = 0), age += Math.max(0, t - previous) * restored, previous = t, detail(eye, field, camera), carnations(eye, field), tick(age), peck(age, eye), glow(eye, restored, camera);
  }
  return update(0, 0), { update, obstacles, regulators, get elapsed() {
    return age;
  } };
}

// emulsion.js
import * as T30 from "three";

// exposure.js
var exposureUniforms = `
uniform sampler2D macroMap,printMap;
uniform vec2 paperCoverage,paperCenter;
uniform float clock;
`, paperExposure = `
 if(macro>0.){
  vec2 coord=(uv-.5)*paperCoverage;
  vec2 image=paperCenter+coord;
  float magnify=smoothstep(5.76,7.44,clock);
  float dust=texture2D(paper,coord*16.8+.56).r;
  float fibre=texture2D(paper,coord*4.27+.21).r;
  float grain=noise(image*vec2(7048.,5034.));
  vec2 chroma=vec2(fibre-.754,dust-.754);
  vec3 negative=texture2D(printMap,image+chroma*vec2(.002,.003)*magnify).rgb;
  float ag=dot(negative,vec3(.29,.54,.17));
  // Silver clusters extend farther into shadow than highlight.
  float specks=smoothstep(.16,.44,grain*.5+fibre*.32+dust*.18-.21*(1.-ag));
  float enamel=mix(ag,.11+.75*specks,.59*magnify);
  negative+=vec3(.98,.92,.79)*(enamel-ag+(dust-.75)*magnify*.24);
  vec2 r=uv-.5;
  float dissolve=smoothstep(6.42,7.64,clock+.24*specks-.64*dot(r,r)+.19*(fibre-.7));
  col=mix(negative,col,dissolve);
 }
`, throughValley = `
 float weight=0.;
 vec3 c;
 if(macro<1.)c=soften(uv);
 if(macro>0.){
  vec3 landscape=texture2D(macroMap,uv).rgb;
  float center=length((uv-.5)*vec2(1.2,.91));
  float bleach=smoothstep(.33,.72,luma(landscape));
  float edgeMask=clouds(uv*7.)*.27+bleach*.19-.72*center;
  float emerging=smoothstep(8.94,10.47,clock+edgeMask);
  weight=1.-emerging;
  if(macro==1.){c=landscape;weight=1.;}
  else c=mix(landscape,c,emerging);
 }
`;

// tide.js
import * as T29 from "three";

// spill.js
var spill = [1878, 805, 386, 0.37, 0.81, 13.47, 3.46], west = [111, 485, 299, 0.19, 0.87, 12.42, 2.62], rnd = random(2038), tau5 = Math.PI * 2, shoreline = Array.from({ length: 512 }, (_, j) => {
  let t = tau5 * j / 512, mark = 1 + 0.123 * Math.sin(3 * t + 2.31) + 0.082 * Math.cos(6 * t - 0.8) + 0.044 * Math.sin(9 * t + 3.77), fleck = 0.018 * Math.cos(17 * t + 1.9) + 0.011 * Math.cos(33 * t + 0.87) + 7e-3 * Math.sin(59 * t);
  return [t, mark + fleck + 0.013 * (rnd() - 0.5), Math.sin(7 * t + 2.31), rnd()];
}), silverline = Array.from({ length: 512 }, (_, j) => {
  let t = tau5 * j / 512, mark = 1 + 0.127 * Math.cos(3 * t - 0.63) + 0.071 * Math.sin(5 * t + 0.42) + 0.053 * Math.cos(11 * t), fleck = 0.023 * Math.sin(19 * t + 2.61) + 0.017 * Math.cos(27 * t + 0.6) + 9e-3 * Math.sin(67 * t);
  return [t, mark + fleck + 0.015 * (rnd() - 0.5), Math.sin(7 * t + 1.47), rnd()];
});

// tide.js
function rim2() {
  let head = shoreline.concat(silverline), bits = new Uint8Array(head.length * 4);
  for (let [i, [, r2, p2, n]] of head.entries()) {
    let a2 = Math.round((r2 - 0.63) / 0.74 * 65535);
    bits.set([a2 >> 8, a2 & 255, Math.round(p2 * 126 + 127), Math.round(n * 255)], i * 4);
  }
  let t = new T29.DataTexture(bits, shoreline.length, 2, T29.RGBAFormat);
  return t.wrapS = T29.RepeatWrapping, t.magFilter = t.minFilter = T29.LinearFilter, t.needsUpdate = !0, t;
}
var fy = 660 / Math.tan(60.25 * Math.PI / 360), lit = (n) => n.toFixed(8);
function axis([u, v, radius, angle, squash, d2, rz]) {
  let rx = radius * Math.sqrt(d2 * d2 - rz * rz) / fy, k = [(u - 1056) / fy, (v - 730) / fy, Math.cos(angle), Math.sin(angle), 1 / rx, 1 / (rx * squash), 1 / rz];
  return `vec2 xy=vec2(w.x,-dot(w.yz,up))-forward*vec2(${lit(k[0])},${lit(k[1])});
 vec2 basis=vec2(${lit(k[2])},${lit(k[3])});
 return vec3(dot(basis,xy),dot(vec2(-basis.y,basis.x),xy),forward)*vec3(${k.slice(4).map(lit).join(",")});`;
}
var dampAir = `
uniform sampler2D tea;
vec3 drops(vec3 w,bool cool){
 // Inverse of the gate in cracks.js. The axes shear so the silhouette
 // of a sphere in this space exactly fits the stain on the flat plate.
 vec2 up=vec2(${lit(Math.cos(0.042))},${lit(-Math.sin(0.042))});
 float forward=dot(w.yz,vec2(up.y,-up.x));
 if(cool){${axis(west)}}
 ${axis(spill)}
}
vec4 boundary(vec2 p,bool cool){
 float u=atan(p.y,p.x+.000001)*.159154943+.0009765625;
 return texture2D(tea,vec2(u,cool?.75:.25));
}
float waterRadius(vec4 tape){return .63+.74*dot(tape.rg,vec2(256.,1.))/257.;}
float cloudAt(vec3 p,float t){
 vec2 f=p.xz*vec2(.634,.795)+p.y*vec2(-.883,1.719);
 f+=vec2(t*.061,-t*.033)+.81*noise(f*.68-vec2(0.,t*.044));
 return clouds(f);
}
// Optical thickness in each half of the bank. A low, cool core lies
// over the paving. Warmer streaks catch the raking light above it.
float vapour(vec3 p,float swirl,float draft){
 float crest=1.34+.78*(draft-.5)+1.49*(swirl-.5);
 float apron=1.-smoothstep(crest-.68,crest+1.08,p.y);
 float tail=1.-smoothstep(1.74,3.88,p.y+.55*(draft-.5));
 float veil=smoothstep(.347,.752,swirl);
 float shelf=1.-smoothstep(.014,.31,abs(p.y-crest+.54));
 return .034+.049*tail+(.037+.182*veil)*apron+.102*shelf*veil;
}
vec3 spillAt(vec3 color,vec3 eye,vec3 ray,float dist,float wet,bool cool){
 if(wet<.0001)return color;
 float lane=cool?${lit(west[5] / west[6])}:${lit(spill[5] / spill[6])};
 vec3 a=drops(eye-vec3(0.,1.615,4.),cool)-vec3(0.,0.,lane);
 vec3 b=drops(ray,cool);
 float t0=clamp(-dot(a,b)/dot(b,b),0.,dist);
 vec3 q=a+b*t0;
 if(dot(q,q)>1.918)return color;
 vec4 chart=boundary(q.xy,cool);
 float outer=waterRadius(chart)*(.939+.061*wet);
 // Entry and exit through the local lobe. Stop at the depth buffer,
 // so the clock face, window mullions and passersby split the fog.
 vec3 axes=vec3(1./outer,1./outer,1.);
 vec3 g=a*axes,h=b*axes;
 float k=1./dot(h,h);
 float mid=-dot(g,h)*k;
 vec3 sampleAt=g+h*mid;
 float off=dot(sampleAt,sampleAt);
 float reach=sqrt(max(0.,1.084-off)*k);
 float start=max(0.,mid-reach),stop=min(dist,mid+reach);
 float path=max(0.,stop-start);
 if(path<=0.)return color;
 float age=time*stillness;
 vec3 enter=eye+ray*start,extent=ray*path;
 float eddy=cloudAt(enter+extent*.227,age);
 float billow=cloudAt(enter+extent*.745,age);
 float smoke=.536*eddy+.464*billow;
 float lace=smoothstep(.38,.72,eddy);
 float front=vapour(enter+extent*.227,eddy,billow);
 float back=vapour(enter+extent*.745,billow,eddy);
 float penumbra=1.-smoothstep(.639,1.097,off+.2*(.41-smoke));
 float body=(.36+.64*penumbra)*(.52*front+.48*back);
 float density=1.-exp(-body*path*wet*(cool?.91:1.084)*smoothstep(.17,1.78,dist));
 vec3 veil=(cool?vec3(.762,.756,.738):vec3(.805,.713,.565))+vec3(.204,.22,.211)*(smoke-.437);
 color=mix(color,veil,density);
 // Trace one rusty tide line and the pale crease just inside it.
 float s=sqrt(max(0.,off));
 float ring=smoothstep(.0,1.34,path)*smoothstep(.0,2.47,start);
 s+=.024*(smoke-.498)*smoothstep(.045,1.2,length(eye-vec3(0.,1.615,4.)));
 float bend=chart.b-.5;
 float tide=1.-smoothstep(.004,.026,abs(s-1.));
 float faint=1.-smoothstep(.004,.014,abs(s-.833-bend*.051));
 float gleam=1.-smoothstep(.005,.019,abs(s-.969-bend*.012));
 float print=ring*wet*(.32+.902*chart.a)*(.24+.76*smoothstep(1.2,10.,start));
 print*=mix(.56,1.11,lace)*(cool?.62:1.);
 color=mix(color,vec3(.467,.214,.046),print*(.384*tide+.13*faint));
 color+=vec3(.11,.093,.068)*print*gleam;
 // The wet footprint is in the paving, not on the glass of the lens.
 vec3 last=a+b*dist;
 if(eye.y+ray.y*dist<.221){
  float r=waterRadius(boundary(last.xy,cool))*(.939+.061*wet);
  vec2 stone=eye.xz+ray.xz*dist;
  float fleck=clouds(stone*9.71);
  float pool=clouds(stone*2.08);
  float level=length(vec3(last.xy/r,last.z))+.043*(fleck-.5)+.167*(pool-.5);
  float water=1.-smoothstep(.0017,.019,abs(level-.956));
  float bloom=1.-smoothstep(.006,.093,abs(level-.951));
  float inset=1.-smoothstep(.002,.014,abs(level-.886+.083*(pool-.5)));
  float line=1.-smoothstep(.001,.014,abs(level-.933));
  float strength=wet*(.26+1.12*fleck)*smoothstep(0.,.377,path);
  float trace=(water*.414+bloom*.213+inset*.163)*(.72+.32*pool);
  color=mix(color,vec3(.321,.192,.091),strength*trace);
  color+=vec3(.114,.081,.069)*line*strength;
 }
 return color;
}
`;

// aperture.js
var closeFocus = `
uniform vec4 iris;
float subject(vec3 world){
 int i=int(iris.w);
 float r=i==0?.058:i==1?.088:i==2?.0207:i==3?.137:.0259;
 return distance(origin[i],world.xz)/r;
}
vec3 focus(vec3 src,vec2 uv,vec3 p,float z,float grit){
 float d=subject(p);
 float offset=abs((iris.x-z)/max(.06,z));
 float stripe=smoothstep(.022,.19,offset);
 float outside=smoothstep(.90,1.77,d);
 float confusion=iris.y*clamp(.55*outside+stripe*(.22+.87*outside),0.,1.);
 if(confusion<.04)return src;
 vec2 disk=pixel*clamp(inset.y*.008,4.,10.)*confusion;
 vec2 walk=vec2(cos(grit*6.28),sin(grit*6.28));
 vec3 sum=vec3(0.);
 for(int j=0;j<12;j++){
  walk=mat2(-.73737,.67549,-.67549,-.73737)*walk;
  vec2 q=uv+disk*walk*sqrt((float(j)+.47)/12.);
  sum+=texture2D(colorMap,q).rgb;
 }
 return mix(src,sum/12.,smoothstep(.066,.57,confusion)*.935);
}
`, develop = `
 if(iris.y>0.){
  float radius=subject(p);
  float halo=smoothstep(0.,.79,iris.z)*(1.-smoothstep(.83,2.61,radius));
  float tint=smoothstep(-.24,.16,iris.z*2.51-.45*radius-.15+.075*noise(uv*23.));
  vec3 proof=mix(col,grade,.978*tint);
  vec3 paperTone=mix(vec3(.816,.786,.74),vec3(1.106,1.06,1.02),1.-uv.x);
  float key=.066*halo+.055*(1.-uv.y);
  proof=proof*paperTone+key*proof;
  col=mix(col,proof,iris.y);
 }
`;

// development.js
var bath = `
 float fade=1.-restored;
 float deposit=0.,ring=0.,windowLight=0.;
 if(macro<.999){
  vec2 st=p.xz;
  float bloom=clouds(st*.44+vec2(14.,3.))*2.55;
  for(int i=0;i<5;i++){
   float strength=heal[i];
   if(strength>0.){
    float d=length((st-origin[i])*vec2(.85,1.))+bloom+.41*max(0.,p.y-2.);
    float spread=(i==0?14.:16.5)*strength-d;
    float wet=smoothstep(-3.,2.3,spread)*smoothstep(0.,.18,strength);
    float flash=smoothstep(-2.45,-.4,spread)*(1.-smoothstep(-.4,1.3,spread));
    ring+=flash*(1.-smoothstep(.73,1.,strength));
    if(i==0)windowLight=wet;
    deposit=max(deposit,(i==0?.061:i==1?.136:i==2?.308:i==3?.62:.45)*wet);
   }
  }
 }
`, dyes = `
 float glass=heal[0],silk=heal[1],people=heal[2],paintwork=heal[3],morning=heal[4];
 float life=1.-macro,finish=smoothstep(.80,1.,restored);
 float x=abs(p.x),y=p.y;
 float foot=smoothstep(.08,.32,y)*(1.-smoothstep(2.05,2.8,y));
 float walk=foot*smoothstep(6.15,6.7,x)*(1.-smoothstep(10.61,11.21,x));
 float road=smoothstep(.0,.47,y)*(1.-smoothstep(2.5,3.9,y))*(1.-smoothstep(5.65,6.72,x));
 float centre=1.-smoothstep(1.25,1.8,x);
 float wall=smoothstep(10.32,11.64,x)*(1.-smoothstep(19.,26.,y));
 float high=smoothstep(10.,35.,y)+.35*smoothstep(87.,163.,range);
 // Lift the silver, deepen the glass, but keep faces and brick monochrome.
 float shine=glass*life*(.48+.52*windowLight);
 float silverGrain=grey+.083*(grey-.48);
 vec3 chrome=vec3(silverGrain)*vec3(1.009,.999,.981);
 chrome+=vec3(.052,.048,.036)*smoothstep(.48,.97,grey);
 silver=mix(silver,chrome,shine*.79);
 float special=windowLight*smoothstep(10.5,11.4,x);
 silver+=vec3(.04,.043,.044)*special*(.3+grey);
 // Blue dye appears first behind the cleaner's glass. At this distance
 // the cotton collar, white hat and the sidewalk stay nearly silver.
 float windowBox=smoothstep(10.34,11.06,p.x)*(1.-smoothstep(1.93,3.48,abs(p.z+21.29)));
 float blue=smoothstep(.025,.147,grade.b-max(grade.r,grade.g));
 float thread=blue*windowBox*silk;
 float base=.021+.022*glass+.043*silk+.116*people+.196*paintwork+.133*morning;
 float alive=base+deposit*.76;
 // The first colored print is carried across the still-silver block.
 // These are marks in the exposure, not masks stuck to the screen.
 if(glass>0.){
  float dz=abs(p.z-packageAt.y);
  float man=abs(p.x-packageAt.x-.122);
  float woman=abs(p.x-packageAt.z+.092);
  float shape=length(max(vec2(min(man,woman)-.311,dz-.143),vec2(0.)));
  float cotton=(1.-smoothstep(.165,.297,shape))*smoothstep(-.004,.114,y)*(1.-smoothstep(2.,2.3,y));
  float dest=smoothstep(.46,1.64,packageAt.w);
  float red=1.-smoothstep(1.5,4.5,abs(p.z+9.49));
  float shop=1.-smoothstep(2.2,4.7,abs(p.z+6.27));
  float glasswork=smoothstep(10.51,11.25,x)*(1.-smoothstep(2.92,4.74,y));
  float door=glasswork*(p.x<0.?shop*windowLight*.82:red*dest*.91);
  alive=max(alive,max(cotton,door)*smoothstep(.19,.863,glass));
 }
 alive=max(alive,thread*1.078);
 alive=max(alive,walk*people*(.87+.08*paintwork));
 alive=max(alive,road*mix(paintwork,morning,centre)*.942);
 alive=max(alive,wall*paintwork*(.62+.155*people));
 alive=max(alive,min(1.,high)*morning*(.56+.27*paintwork));
 alive=life*mix(clamp(alive,0.,1.),1.,finish);
 vec3 col=mix(silver,grade,alive);
 col+=vec3(.016,.061,.089)*thread*life*(1.-finish);
`;

// emulsion.js
var vertexShader = `
varying vec2 uv0;
void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}
`, fragmentShader = `
${exposureUniforms}
uniform sampler2D colorMap,depthMap,paper;
uniform vec2 pixel,inset;
uniform mat4 viewToWorld,clipToView;
uniform float time,restored,macro,stillness,heal[5];
uniform vec4 packageAt;
uniform vec2 origin[5];
varying vec2 uv0;
float hash(vec2 p){
 vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);
 return fract((a.x+a.y)*a.z);
}
float noise(vec2 p){
 vec2 q=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(q),hash(q+vec2(1,0)),f.x),mix(hash(q+vec2(0,1)),hash(q+1.),f.x),f.y);
}
float clouds(vec2 p){return noise(p)*.56+noise(p*2.4+5.)*.28+noise(p*5.3)*.16;}
${dampAir}
${closeFocus}
float luma(vec3 c){return dot(c,vec3(.258,.645,.097));}
vec3 soften(vec2 uv){
 vec3 c=texture2D(colorMap,uv).rgb;
 vec3 n=texture2D(colorMap,uv+vec2(0.,pixel.y)).rgb;
 vec3 s=texture2D(colorMap,uv-vec2(0.,pixel.y)).rgb;
 vec3 e=texture2D(colorMap,uv+vec2(pixel.x,0.)).rgb;
 vec3 w=texture2D(colorMap,uv-vec2(pixel.x,0.)).rgb;
 float dx=abs(luma(e-w)),dy=abs(luma(n-s));
 vec3 near=dy>dx?(e+w)*.5:(n+s)*.5;
 return mix(c,near,.33*smoothstep(.035,.32,min(dx,dy)));
}
float stain(vec3 eye,vec3 ray,float dist,float z,float seed){
 float s=(z-eye.z)/(ray.z+(ray.z<0.?-.00001:.00001));
 if(s<0.||s>dist+3.)return 0.;
 vec3 p=eye+ray*s;
 vec2 a=(p.xy-vec2(3.*sin(seed),2.))*vec2(.115,.25);
 float w=clouds(a*1.32+vec2(time*.038,seed));
 float v=length(a)+w*.58+noise(a*15.+seed)*.065;
 float edge=smoothstep(.85,.99,v)*(1.-smoothstep(1.,1.12,v));
 float veil=1.-smoothstep(.71,1.17,v);
 return ((.12+.47*w)*veil+.135*edge)*smoothstep(0.,5.,s)*smoothstep(-3.,2.,dist-s);
}
void main(){
 vec2 uv=uv0;
 float depth=texture2D(depthMap,uv).r;
 vec4 v=clipToView*vec4(uv*2.-1.,depth*2.-1.,1.);
 vec3 p=(viewToWorld*vec4(v.xyz/v.w,1.)).xyz;
 vec3 eye=viewToWorld[3].xyz;
 vec3 dir=p-eye;float range=max(.001,length(dir));dir/=range;
 vec2 q=uv/pixel;
 float pulp=texture2D(paper,q/1342.).r;
 float grit=hash(floor(q)+floor(time*12.)*stillness);
 ${bath}
 ${throughValley}
 if(iris.y>0.)c=focus(c,uv,p,-v.z/v.w,grit);
 // Output in photographic density space; keep town shadows open and grade the sunlit faces.
 c=max(c,vec3(0.));c=c*(1.17+.1*c)/(1.+.27*c);
 vec3 rgb=mix(c*12.92,1.055*pow(max(c,vec3(.0031308)),vec3(.41666667))-.055,step(.0031308,c));
 float grey=luma(rgb);
 vec3 grade=mix(vec3(grey),rgb,1.09);
 grade+=vec3(.015,.006,-.016)*smoothstep(.42,.92,grey)+vec3(-.013,.001,.014)*(1.-smoothstep(.12,.5,grey));
 float mono=.085+grey*.855;
 vec3 silver=vec3(mono*1.034,mono*.972,mono*.858)+vec3(.015,.003,-.003);
 silver+=vec3(.28,.196,.13)*(pulp-.76);
 ${dyes}
 ${develop}
 if(macro<.999&&restored<.999){
  float mist=stain(eye,dir,range,-37.2,19.)*(1.-heal[1])+
    stain(eye,dir,range,-55.7,4.)*(1.-heal[2])+
    stain(eye,dir,range,-73.4,2.)*(1.-heal[3]);
  col=mix(col,vec3(.87,.765,.605),min(.60,mist)*(1.-macro));
  float wet=(1.-heal[0])*(1.-macro);
  if(min(eye.x,p.x)< -4.84)col=spillAt(col,eye,dir,range,wet,true);
  if(max(eye.x,p.x)>2.67)col=spillAt(col,eye,dir,range,wet,false);
 }
 vec2 vgn=(uv-.5)*vec2(1.26,1.);
 float corner=dot(vgn,vgn);
 col*=1.-corner*(.23+fade*.2);
 col+=ring*vec3(.22,.158,.084)+vec3((grit-.5)*(.022+fade*.052));
 // No fixed screen corners. The lowest stratum and the missing east
 // wall receive no image. Keep them black through the silver bath.
 if(macro<.999&&(p.y< -4.7||(p.z< -85.18&&p.y<7.3)||(p.y>4.1&&abs(p.x-10.82)<.024))){
  float missing=(1.-smoothstep(.00045,.006,luma(c)))*(1.-weight);
  col=mix(col,vec3(.015,.012,.009)+.007*(grit-.5),missing);
 }
 ${paperExposure}
 gl_FragColor=vec4(col,1.);
}
`;
function makeFilm(renderer, paper3, small, print, reduce) {
  let target = new T30.WebGLRenderTarget(2, 2, {
    depthTexture: new T30.DepthTexture(2, 2, T30.UnsignedIntType),
    colorSpace: T30.SRGBColorSpace,
    depthBuffer: !0,
    stencilBuffer: !1,
    generateMipmaps: !1
  });
  target.samples = small ? 0 : 2;
  let macroTarget = reduce ? null : new T30.WebGLRenderTarget(2, 2, { colorSpace: T30.SRGBColorSpace }), scan = reduce ? null : new T30.CanvasTexture(print.canvas);
  scan && (scan.minFilter = T30.LinearFilter, scan.generateMipmaps = !1);
  let uniforms = {}, u = {
    colorMap: target.texture,
    depthMap: target.depthTexture,
    paper: paper3,
    tea: rim2(),
    macroMap: macroTarget?.texture || paper3,
    printMap: scan || paper3,
    clock: 0,
    paperCoverage: new T30.Vector2(1, 1),
    paperCenter: new T30.Vector2(0.5, 0.5),
    pixel: new T30.Vector2(),
    inset: new T30.Vector2(),
    clipToView: new T30.Matrix4(),
    viewToWorld: new T30.Matrix4(),
    time: 0,
    restored: 0,
    macro: 1,
    stillness: 1,
    iris: new T30.Vector4(0, 0, 0, 0),
    packageAt: new T30.Vector4(),
    origin: clues.map((k) => new T30.Vector2(k.x, k.z)),
    heal: new Float32Array(5)
  };
  for (let [key, value] of Object.entries(u)) uniforms[key] = { value };
  let screen = new T30.Scene(), cam = new T30.OrthographicCamera(-1, 1, 1, -1, 0, 2), quad = new T30.Mesh(new T30.PlaneGeometry(2, 2), new T30.ShaderMaterial({ uniforms, vertexShader, fragmentShader, depthWrite: !1, depthTest: !1 }));
  quad.frustumCulled = !1, screen.add(quad), cam.position.z = 1;
  let retired = !1;
  return {
    surfaces: [screen, target, macroTarget],
    resize(w2, h4) {
      (target.width !== w2 || target.height !== h4) && (target.setSize(w2, h4), target.depthTexture = new T30.DepthTexture(w2, h4, T30.UnsignedIntType)), u.pixel.set(1 / w2, 1 / h4), u.inset.set(w2, h4), retired || macroTarget?.setSize(w2, h4);
    },
    valley() {
      renderer.setRenderTarget(macroTarget);
    },
    retire() {
      retired || (retired = !0, scan?.dispose(), macroTarget?.dispose(), uniforms.macroMap.value = uniforms.printMap.value = paper3);
    },
    stock: [paper3, u.tea, scan].filter(Boolean),
    warm() {
      return renderer.compileAsync(screen, cam);
    },
    begin() {
      renderer.setRenderTarget(target);
    },
    async expose() {
      let { width: w2, height: h4 } = target, frame4 = new T30.WebGLRenderTarget(w2, h4, { depthBuffer: !1 }), rgba = new Uint8Array(w2 * h4 * 4), before = renderer.getRenderTarget();
      try {
        let reading2;
        try {
          renderer.setRenderTarget(frame4), renderer.render(screen, cam), reading2 = renderer.readRenderTargetPixelsAsync(frame4, 0, 0, w2, h4, rgba);
        } finally {
          renderer.setRenderTarget(before);
        }
        return await reading2, renderer.getContext().isContextLost() ? {} : { w: w2, h: h4, rgba };
      } finally {
        frame4.dispose();
      }
    },
    show(camera, t, r2, fibers, discovery, reduce2, clock, subject, delivery2) {
      u.packageAt.set(delivery2.x, delivery2.z, delivery2.counter, delivery2.at), subject ? u.iris.set(subject.gap + (subject.i === 2 ? 0.011 : 0), subject.amount, subject.ink, subject.i) : u.iris.y = 0, uniforms.colorMap.value = fibers >= 1 ? paper3 : target.texture, uniforms.depthMap.value = fibers >= 1 ? paper3 : target.depthTexture, uniforms.clock.value = clock, u.paperCoverage.fromArray(print.field), u.paperCenter.fromArray(print.center), u.clipToView.copy(camera.projectionMatrixInverse), u.viewToWorld.copy(camera.matrixWorld), u.heal.set(discovery), uniforms.time.value = t, uniforms.restored.value = r2, uniforms.macro.value = fibers, uniforms.stillness.value = reduce2 ? 0 : 1, renderer.setRenderTarget(null), renderer.render(screen, cam);
    }
  };
}

// crumbs.js
import * as T34 from "three";

// rifts.js
import * as T32 from "three";

// rail-end.js
import * as T31 from "three";
var railSpan = 9, bolt = new T31.CylinderGeometry(1, 1, 1, 6), plate = new T31.BoxGeometry();
function rails(stem3, side3) {
  let x = 0.76 * side3, z = terminus(x);
  function bed(offset, width, height2, end, paint4) {
    let len = 69.5 - end;
    stem3.add(
      plate,
      x + side3 * offset,
      height2 - 7e-3,
      (69.5 + end) * 0.5,
      len,
      0.014,
      width,
      paint4,
      null,
      [0, Math.PI / 2, 0],
      [0.71, 0.031, len * 1.07, 0.108]
    );
  }
  bed(0, 0.21, 9e-3, z + 0.39, 6641491), bed(0.019, 0.055, 0.011, z + 0.51, 4667707);
}
function fastenings(root, stem3) {
  let nuts = new Batch(stem3.flat), rows3 = [];
  for (let t = -87; t <= 27; t += 3) {
    let splice = t % railSpan === 0, start = nuts.parts.get(nuts.flat)?.ix.length || 0;
    for (let side3 of [-1, 1]) {
      let x = 0.76 * side3;
      if (!(t < terminus(x) + 0.65))
        for (let s of [-1, 1]) {
          let u = x + s * side3 * (s === 1 ? 0.098 : 0.089);
          stem3.add(plate, u, 95e-4, t, 0.063, 0.019, splice ? 0.162 : 0.101, 11973799, null, null, [0.74 + 0.21 * s, 0.024, 0.084, 0.145]);
          for (let q2 of splice ? [-0.044, 0.044] : [0]) {
            let roll2 = (t * 0.626 + side3 + q2 * 13) * s;
            nuts.add(bolt, u, 0.021, t + q2, 0.019, 5e-3, 0.019, 8749437, null, [0, roll2, 0], [0.3, 0.031, 0.08, 0.112]), nuts.add(bolt, u, 0.028, t + q2, 0.014, 0.011, 0.014, 13416089, null, [0, roll2 - 0.104, 0], [0.1 + 0.032 * s, 0.235, 0.04, 0.123]);
          }
        }
    }
    let end = nuts.parts.get(nuts.flat)?.ix.length || 0;
    end > start && rows3.push({ t, start, end });
  }
  let group = nuts.flush(root, !1);
  group.name = "Market Street • rail bolts";
  let mesh = group.children[0];
  mesh.onBeforeRender = (renderer, scene, cam) => {
    let z = cam.position.z, r2 = cam.layers.isEnabled(6) ? 0 : Math.min(35, 8.68 / Math.tan(cam.fov * Math.PI / 360)), lo = 1 / 0, hi = 0;
    for (let { t, start, end } of rows3) Math.abs(t - z) < r2 && (lo = Math.min(lo, start), hi = end);
    mesh.geometry.setDrawRange(hi ? lo : 0, hi ? hi - lo : 0);
  };
}
function billets(map) {
  let b2 = new Batch(new T31.MeshPhongMaterial({
    map,
    vertexColors: !0,
    specular: 5591890,
    shininess: 26
  }));
  return b2.skim = [], scuff(b2.flat), b2;
}
function ironwork(batch, root, label2) {
  let group = batch.flush(root, !1);
  group.name = "City Hall • " + label2;
  let mesh = group.children[0], g = mesh.geometry;
  runs(g, Array.from(g.index.array), batch.skim), aperture(mesh, 9.7);
}
var section = [
  [-68, 29],
  [-66, 35, 1],
  [-62, 38, 1],
  [-54, 39, 1],
  [-24, 38, 1],
  [-9, 36, 1],
  [-5, 33, 1],
  [-3, 29, 1],
  [-3, -3],
  [1, -8],
  [39, -8],
  [44, -5],
  [52, 25],
  [56, 29, 1],
  [67, 30, 1],
  [76, 27],
  [79, 20],
  [78, -17],
  [72, -21],
  [-2, -29],
  [-8, -33],
  [-9, -86],
  [-5, -91],
  [44, -101],
  [48, -105],
  [48, -114],
  [-96, -114],
  [-96, -105],
  [-92, -101],
  [-38, -91],
  [-33, -86],
  [-33, -32],
  [-38, -25],
  [-62, -16],
  [-68, -9]
], up4 = vec(0, 1, 0), stops = [0, 0.85, 1.5, 1.81, 1.95, 2.04, 2.13, 2.22, 2.3], cuts = T31.ShapeUtils.triangulateShape(section.map(([x, y]) => new T31.Vector2(x, y)), []);
function sweep2(b2, curve2, side3, far = !1, straight = 0) {
  let len = curve2.getLength(), sign = far ? -1 : 1, hand2 = side3 * sign, p2 = [], uv = [], shade2 = [], idx = [], N = section.length, offset = (side3 < 0 ? 0.18 : 1.396) + (far ? 0.119 : 0), rings = [], steps4 = far ? 25 : 27, stations3 = far ? [0] : stops.slice(), first = stations3.at(-1);
  for (let i = 1; i <= steps4; i++) stations3.push(first + (len - 0.024 - first) * i / steps4);
  stations3.push(len - 6e-3, len), straight && stations3.splice(0, stations3.length, -straight, 0);
  let count = stations3.length;
  for (let j = 0; j < count; j++) {
    let s = stations3[j], d2 = len - s, axis2 = straight ? vec(0, 0, -sign) : curve2.getTangentAt(s / len), center2 = straight ? curve2.getPointAt(0).addScaledVector(axis2, s) : curve2.getPointAt(s / len), across2 = vec().crossVectors(axis2, up4).normalize().multiplyScalar(sign), sky = vec().crossVectors(across2, axis2).multiplyScalar(sign), twist = 0.104 * side3 * Math.max(0, 1 - d2 / 0.61) ** 2;
    across2.applyAxisAngle(axis2, twist), sky.applyAxisAngle(axis2, twist);
    let row2 = section.map(([x, y], k) => {
      let advance = (0.0105 * Math.sin(x * 1.124 + y * 3.777 + offset) + 6e-3 * Math.cos(y * 2.26 + x * 0.129) + 0.074 * side3 * x * 1e-3 + 0.17 * y * 1e-3) * Math.max(0, 1 - d2 / 0.064);
      return center2.clone().addScaledVector(across2, x * 1e-3 * side3).addScaledVector(sky, y * 1e-3).addScaledVector(axis2, advance);
    });
    rings.push(row2);
  }
  let tri = (a2, c, d2) => {
    hand2 > 0 ? idx.push(a2, c, d2) : idx.push(a2, d2, c);
  }, put = (v, x, y, c) => {
    p2.push(v.x, v.y, v.z), uv.push(x, y), shade2.push(c);
  };
  for (let i = 0; i < N; i++) {
    let [x, y, bright] = section[i], h4 = (i + 1) % N, [tx, ty] = section[h4], polished = !!bright, wear2 = Math.hypot(x - tx, y - ty), val = polished ? [0.62, 1.18, 1.44, 1.04, 0.892, 0.85, 0.74, 0.65, 0.539, 0.63, 0.78, 0.89, 0.877][i - 1] || 0.789 : [0.21, 0.18, 0.15, 0.19, 0.47][i - 8] || (i === 18 || i === 31 ? 0.51 : 0.81), vv = polished ? 0.256 + 0.101 * ((x + 68) / 148) : 0.019 + 0.051 * (0.5 + 0.5 * Math.sin(i * 7.82));
    for (let j = 0; j < count; j++) {
      let t = offset + stations3[j] * (polished ? 0.79 : 1.53), l = val * (straight ? 1 : j === count - 1 ? 1.57 : j === count - 2 ? 1.07 : 1), base2 = shade2.length;
      put(rings[j][i], t, vv, l), put(rings[j][h4], t, vv + Math.min(0.119, wear2 * (polished ? 168e-5 : 124e-5)), l), j + 1 < count && (tri(base2, base2 + 1, base2 + 2), tri(base2 + 2, base2 + 1, base2 + 3));
    }
  }
  let tip2 = rings.at(-1);
  if (!straight) for (let [a2, c, d2] of cuts) {
    let k = shade2.length, lum = 0.77 + 0.26 * Math.sin(a2 * 17);
    for (let i of [a2, c, d2]) {
      let [x, y] = section[i];
      put(tip2[i], (x + 106) * 2e-3 + offset, 0.131 + y * 1e-3, lum);
    }
    tri(k, k + 2, k + 1);
  }
  if (b2.skim) {
    let first2 = (b2.parts.get(b2.flat)?.p.length || 0) / 3;
    for (let i = 0; i < N && !(straight && i >= 17); i++) {
      let base2 = first2 + i * count * 2, strand = (a2, c, d2) => {
        hand2 > 0 ? b2.skim.push(a2, c, d2) : b2.skim.push(a2, d2, c);
      };
      for (let j = 0; j < count - 1; j += 5) {
        let a2 = base2 + 2 * j, c = base2 + 2 * Math.min(count - 1, j + 5);
        strand(a2, a2 + 1, c), strand(c, a2 + 1, c + 1);
      }
    }
    if (!straight) for (let j of idx.slice(-3 * cuts.length)) b2.skim.push(j + first2);
  }
  let g = new T31.BufferGeometry();
  for (let [attr, arr, n] of [["position", p2, 3], ["uv", uv, 2], ["dye", shade2, 1]])
    g.setAttribute(attr, new T31.Float32BufferAttribute(arr, n));
  g.setIndex(idx), g.computeVertexNormals(), b2.add(g, 0, 0, 0, 1, 1, 1, 16774119);
}
function curl(b2, stem3, side3) {
  let x = 0.76 * side3, z = terminus(x), rise3 = side3 < 0 ? [
    [0.47, 0.012],
    [0.26, 0.044],
    [0.1, 0.118],
    [-0.07, 0.16],
    [-0.25, 0.222],
    [-0.38, 0.298],
    [-0.57, 0.431],
    [-0.78, 0.493]
  ] : [[0.47, 0.01], [0.23, 0.047], [0.06, 0.107], [-0.1, 0.102], [-0.27, 0.052], [-0.47, -0.105], [-0.68, -0.345], [-0.83, -0.44]], run3 = [[2.71, 0], [1.5, 0], [0.71, 0], ...rise3].map(([s, h4]) => {
    let shift = Math.max(0, 0.056 - s);
    return vec(x - side3 * shift * shift * 0.087, h4, z + s);
  }), curve2 = new T31.CatmullRomCurve3(run3);
  sweep2(b2, curve2, side3), sweep2(stem3, curve2, side3, !1, 69.5 - (z + 2.71));
}
function returnRail(b2, side3, points2) {
  let curve2 = new T31.CatmullRomCurve3(points2.map(({ x, y, z }) => vec(x, y, z)));
  sweep2(b2, curve2, side3, !0), sweep2(b2, curve2, side3, !0, 56.68);
}
function scuff(m) {
  m.onBeforeCompile = (s) => {
    let carry = `varying vec3 girder;
`;
    s.vertexShader = carry + s.vertexShader.replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
 girder=position;`
    ), s.fragmentShader = carry + s.fragmentShader.replace("#include <map_fragment>", `
   #include <map_fragment>
   float sx=abs(girder.x)-.76;
   float stepZ=fwidth(girder.z)+.00002;
   float seam=mod(girder.z+4.5,9.)-4.5;
   float joint=(1.-smoothstep(.007,.071,stepZ))*step(-82.92,girder.z)*step(girder.z,27.2);
   float load=1.-smoothstep(.0019,.0056,abs(seam));
   float rim=1.-smoothstep(.0008,.0024,abs(seam-.0065));
   float cut=joint*step(-.0681,sx)*step(sx,.0791);
   diffuseColor.rgb*=1.+cut*(rim*.48-load*.965);
   float tie=abs(mod(girder.z+1.5,3.)-1.5);
   float head=length(vec2(sx-(sx<0.?-.089:.098),tie-(abs(seam)<.14?.044:0.)));
   float oxide=1.-smoothstep(.014,.031,head);
   float stain=joint*(1.-smoothstep(.011,.09,abs(seam)));
   float groove=(1.-smoothstep(-.006,.018,girder.y));
   diffuseColor.rgb*=1.-vec3(.17,.24,.33)*stain-vec3(.4,.46,.55)*oxide*(1.-smoothstep(.019,.026,girder.y));
   diffuseColor.rgb*=1.-.37*groove;
  `).replace(
      "#include <specularmap_fragment>",
      `#include <specularmap_fragment>
 specularStrength*=mix(.085,1.,smoothstep(.016,.032,girder.y))*(1.-cut*load);`
    );
  };
}

// far-bank.js
var { sin: sin13, cos: cos13, max: max2, min: min2, abs: abs4, exp: exp2 } = Math, level2 = (x) => abs4(x) > 6.5 ? 0.15 : 1e-3;
function opposing(x) {
  let wing = smooth(2.9, 11, abs4(x)), crease = sin13(x * 1.061 + 0.284) + 0.374 * sin13(x * 2.375) + 0.214 * cos13(x * 5.33), rag = 0.052 * sin13(18.241 * x) + 0.049 * cos13(29.62 * x) + 0.033 * sin13(46.03 * x), z = -93.114 + wing * 3.619 + crease * 0.63 + rag, hump = 0.5 + 0.5 * sin13(x * 0.942 + 1.36), torn = 0.54 + 0.292 * sin13(2.822 * x) + 0.113 * cos13(7.142 * x) + 0.186 * rag, lift = 0.057 * hump + torn * (0.104 + 0.143 * wing) + 0.462 * exp2(-((x + 7.619) ** 2) * 0.7) + 0.213 * exp2(-((x - 5.06) ** 2) * 0.55);
  return { x, z, lift, rag, fluff: 0.723 + 0.13 * crease + 0.29 * hump + rag };
}
function top(a2, y, d2) {
  let { x, z, lift, rag } = a2, turn7 = 1 - smooth(0, 1.841 + 0.177 * sin13(x * 2.7), d2), roll2 = 0.028 * exp2(-(((d2 - 0.081) / 0.139) ** 2)) + 0.039 * cos13(d2 * 5.82 + x * 0.45) * turn7, rise3 = (lift + roll2 + rag * 0.126) * turn7;
  return { x, y: y + rise3, z: z - d2, k: 5, u: x / 1.94, v: (d2 - z) / 1.94 };
}
function farStreet(road, walk, curb, root, map) {
  for (let [a2, b2, y, sheet] of [[-11.55, -6.5, 0.15, walk], [-6.5, 6.5, 1e-3, road], [6.5, 11.55, 0.15, walk]]) {
    let n = Math.ceil((b2 - a2) * 22), row2 = Array.from({ length: n + 1 }, (_, j) => opposing(a2 + j * (b2 - a2) / n)), last, edges = [sheet.p.length / 3];
    for (let d2 of [0, 0.07, 0.16, 0.32, 0.53, 0.82, 1.07, 1.32, 1.87, 2.32, 59]) {
      let now = row2.map((q2) => top(q2, y, d2));
      last && ([0.32, 1.32, 2.32, 59].includes(d2) && edges.push(sheet.p.length / 3 + 1), sheet.strip(last, now)), last = now;
    }
    sheet.shell(edges, n + 1);
  }
  let ends = billets(map);
  for (let s of [-1, 1]) {
    let end = opposing(s * 6.5), rail = opposing(s * 0.76), marks3 = [0, 0.07, 0.16, 0.32, 0.53, 0.82, 1.07, 1.32, 1.87, 2.32, 59], broad = marks3.map((d2) => ({ ...top(end, 0.15, d2), c: "#b1a594" })), low = marks3.map((d2) => ({ ...top(end, 0, d2), c: "#483834" }));
    curb.strip(broad, low);
    let run3 = marks3.slice(0, -1).reverse().map((d2) => top(rail, 1e-3, d2)), pt = run3.at(-1), h4 = s < 0 ? 0.174 : 0.112, t = s < 0 ? 0.481 : 0.343;
    run3.push(
      { ...pt, y: pt.y + h4 * 0.32, z: pt.z + t * 0.46 },
      { ...pt, x: pt.x - 0.049 * s, y: pt.y + h4, z: pt.z + t }
    ), returnRail(ends, s, run3);
  }
  ironwork(ends, root, "opposing rails");
}
var band = (a2, b2, n) => Array.from({ length: n + 1 }, (_, j) => a2 + (b2 - a2) * j / n), unit3 = (v) => min2(1, max2(0, v)), tint = (color, u, v, pt) => ({ ...pt, c: color, u, v: 0.323 + 0.648 * unit3(v), k: 5 }), paper = (color, u, v, pt) => tint(color, u, 1 - abs4(1 - v), pt), silver = (color, u, v, pt) => ({ ...pt, c: color, u, v: 0.023 + 0.245 * unit3(v), k: 5 });
function cutFace(drop, flaps) {
  let stem3 = [];
  for (let [a2, b2, y] of [[-11.55, -6.5, 0.15], [-6.5, 6.5, 1e-3], [6.5, 11.55, 0.15]])
    for (let x of band(a2, b2, Math.ceil((b2 - a2) * 22)))
      stem3.push({ ...opposing(x), high: top(opposing(x), y, 0).y });
  let run3 = 0;
  for (let i = 0; i < stem3.length; i++) {
    let a2 = stem3[i], b2 = stem3[i - 1];
    b2 && (run3 += Math.hypot(a2.x - b2.x, 0.43 * (a2.z - b2.z), 0.61 * (a2.high - b2.high))), a2.run = run3;
    let part = stem3.slice(Math.max(i - 8, 0), i + 9);
    a2.mean = part.reduce((n, q2) => n + q2.high, 0) / part.length;
  }
  let strata = [
    // depth, extension, unfiltered dye, keep in the far LOD
    [-2e-3, -0.014, "#6c695e", 0],
    [4e-3, 1e-3, "#a79f8c", 1],
    [0.011, 9e-3, "#fffbed", 1],
    [0.027, 0.018, "#fffdf3", 0],
    [0.044, 0.019, "#f6e3c1", 1],
    [0.059, 2e-3, "#9a8471", 0],
    [0.073, 0.029, "#ccb499", 0],
    [0.093, 0.07, "#fff5d7", 1],
    [0.142, 0.087, "#f3e3c8", 0],
    [0.213, 0.059, "#cab195", 1],
    [0.252, 0.01, "#93836b", 0],
    [0.28, -0.026, "#786250", 0],
    [0.339, -0.134, "#533f33", 1],
    [0.411, -0.216, "#2b211c", 0],
    [0.543, -0.3, "#17100d", 1],
    [0.739, -0.454, "#080505", 0],
    [1.193, -0.65, "#040303", 1],
    [6.35, -1.19, "#020101", 1]
  ], prev, broad = [drop.p.length / 3];
  for (let [d2, reach3, col, keep] of strata) {
    let line4 = stem3.map(({ x, z, high, fluff, rag, mean, run: run4 }) => {
      let wind = sin13(6.462 * x - 1.211) + 0.46 * cos13(21.721 * x + d2 * 4), tear = 0.785 + 0.275 * sin13(x * 1.862) + 0.19 * wind + 0.84 * rag, opened = smooth(0.012, 0.182, d2), barb = smooth(0.039, 0.136, d2) * smooth(0.371, 0.201, d2), warp2 = smooth(0.012, 0.061, d2), hole = smooth(0.063, 0.2, d2) * (1 - smooth(0.24, 0.38, d2)), tongue = barb * max2(0, wind + rag), twist = sin13(16.06 * x + 1.7 + d2 * 15.23) + 0.72 * sin13(28.152 * x - 1 + d2 * 19.56), depth = d2 > 6 ? high + 5.117 : d2 * (0.25 * fluff + 0.75 * tear) + opened * ((high - mean) * 0.37 + 0.031 * twist) - 0.027 * tongue, light3 = (0.807 + 0.109 * cos13(x * 7.23 - 0.52) + 0.076 * sin13(run4 * 8 + d2 * 7)) * (1 - 0.42 * hole * smooth(0.45, 1.34, twist)), a2 = { x, y: high - depth, z: z + reach3 * tear + warp2 * (0.341 * rag + 0.022 * twist) + 0.079 * tongue, light: light3 }, u = run4 * 0.706 + 0.023 * cos13(10.73 * x + d2 * 7), v = 0.874 - depth * 1.54 + 0.051 * sin13(run4 * 3 + 0.43) + 0.06 * rag;
      return tint(col, u, v, a2);
    });
    prev && (keep && broad.push(drop.p.length / 3 + 1), drop.strip(prev, line4)), prev = line4;
  }
  drop.shell(broad, stem3.length);
  for (let [index, side3] of [[0, -1], [stem3.length - 1, 1]]) {
    let x = stem3[index].x, wall = band(0, 6, 9).map((d2) => tint("#130c08", x, d2, { x: x - 0.045 * side3, y: 0.143 - d2, z: terminus(x) + 0.4 }));
    drop.shell([drop.p.length / 3, drop.p.length / 3 + 1], wall.length), drop.strip(wall, wall.map((p2) => ({ ...p2, z: stem3[index].z - 1 })));
  }
  splitGrain(flaps, stem3, 3407), unfurl(flaps), flakes(flaps);
  for (let s of [-1, 1]) abutment(flaps, s);
}
function splitGrain(sheet, stem3, seed) {
  let r2 = random(seed);
  for (let j = 1; j < stem3.length - 1; j++) {
    let { x, z, high, fluff, rag } = stem3[j], nest = 0.59 + 0.27 * sin13(8.131 * x + 2) + 0.292 * sin13(3.455 * x - 1) + 0.154 * cos13(11.157 * x);
    if (nest < r2() * 0.61) continue;
    let long = 0.096 + 0.467 * r2() ** 3 * nest, cast = (r2() - 0.5) * 0.67, drop = 0.03 + long * (0.24 + 0.96 * r2()) * fluff, n = 1 + Math.floor((1.61 + 2.4 * r2()) * nest), d2 = 0.023 + r2() ** 2 * 0.096;
    for (let k = 0; k < n; k++) {
      let reach3 = long * (0.65 + 0.6 * r2()), shift = cast * reach3 + 0.031 * (r2() - 0.5), start = (r2() - 0.5) * 0.031, uv = r2(), h4 = drop * (0.65 + 0.5 * r2()), thread3 = k === 0 || r2() < 0.25, w2 = 17e-4 + r2() ** 2 * (thread3 ? 0.024 : 7e-3), lead = [], trail = [];
      for (let t of [0, 0.171, 0.453, 0.796, 1]) {
        let p2 = {
          x: x + shift * t + start + 0.012 * sin13(t * 6 + x) * t,
          y: high - d2 * fluff + start + 0.043 * sin13(t * 3.7) * nest - h4 * t * t - 0.014 * sin13(7 * x + t * 6),
          z: z - 0.054 + reach3 * t * (2.19 - t * 1.17) + 0.056 * sin13(t * 2.71) + 0.24 * rag
        }, color = t < 0.4 ? "#f3e6d2" : t < 0.6 ? "#ffeac7" : t < 0.9 ? "#d8c5ae" : "#9e907e", f = paper(color, uv + 0.15 * t, 0.61 - 0.39 * t, p2), width = w2 * (1.007 - t ** 1.44);
        lead.push(f), trail.push({ ...f, u: f.u + width, x: p2.x + width, y: p2.y - width * 0.55, z: p2.z + 0.22 * width });
      }
      sheet.strip(lead, trail);
    }
  }
}
function unfurl(sheet) {
  let r2 = random(52467);
  for (let [a2, b2, len, arc, skew] of [
    [-11.54, -9.13, 0.79, 0.21, 0.19],
    [-9.24, -8.47, 0.42, 0.15, -0.086],
    [-8.2, -6.71, 0.91, 0.38, 0.07],
    [-6.46, -4.55, 0.75, 0.12, 0.032],
    [-4.41, -2.22, 1.35, 0.33, -0.27],
    [-2.24, -1.23, 0.549, 0.206, 0.11],
    [-0.47, 0.51, 0.607, 0.189, -0.07],
    [1.017, 2.357, 0.75, 0.21, 0.18],
    [2.45, 4.9, 0.877, 0.09, -0.119],
    [4.72, 5.643, 0.35, 0.25, 0.036],
    [5.74, 6.489, 0.41, 0.171, 0.012],
    [6.571, 7.149, 0.721, 0.21, 0.074],
    [7.07, 9.516, 1.265, 0.339, -0.258],
    [9.75, 11.53, 0.9, 0.24, -0.219]
  ]) {
    let u0 = r2(), face2 = (x, t, col) => {
      let delta = (x - a2) / (b2 - a2), lobe = sin13(Math.PI * delta), profile = 0.174 + 0.64 * lobe + 0.136 * sin13(x * 5.008) + 0.091 * sin13(x * 16) + 0.039 * sin13(48.21 * x), reach3 = len * max2(0.076, profile) * (0.64 + 0.27 * cos13(x * 2.25 + 0.4)), fold3 = sin13(t * 2.332), roll2 = t * t * t * t, h4 = 0.017 + arc * fold3 * profile * 0.58 - 0.119 * roll2 + (0.024 * sin13(x * 18.8) + 9e-3 * sin13(x * 47)) * fold3, z = terminus(x) + 0.025 - reach3 * (t - 0.097 * roll2), y = level2(x) + h4 - 0.04 * roll2 * (1 + sin13(x * 11)), offset = z - terminus(x), u = u0 + (x - a2) * 0.748 + 0.056 * offset, zeta = 0.864 - t * 0.369 + 0.464 * (offset + 0.68 * (terminus(x) - terminus((a2 + b2) / 2))) + 0.046 * sin13(x * 4.5), light3 = 0.921 + 0.065 * sin13(x * 5.16 + t * 4.2) + 0.053 * sin13(18.62 * x + t * 2.5);
      return paper(col, u, zeta, { x: x + skew * t * (0.21 + 0.45 * lobe), y, z, light: light3 });
    }, xs = band(a2, b2, Math.ceil((b2 - a2) * 33)), prev;
    for (let [t, col] of [
      [0, "#806648"],
      [0.095, "#b59a7b"],
      [0.19, "#efdec4"],
      [0.36, "#fffdf7"],
      [0.509, "#f9edd7"],
      [0.71, "#f6e8d6"],
      [0.85, "#fff9e8"],
      [0.961, "#e2cdb3"],
      [1, "#c3a78f"],
      [1.09, "#785d4e"],
      [1.15, "#4b3d37"],
      [1.221, "#271e1a"]
    ]) {
      let row2 = xs.map((x) => face2(x, t, col));
      prev && sheet.strip(prev, row2), prev = row2;
    }
    for (let x of xs) {
      if (r2() < 0.33) continue;
      let t = 0.35 + 0.493 * r2(), p2 = face2(x, t, "#fffddd"), dx = (r2() - 0.5) * 0.133, dz = 0.04 + r2() ** 2 * 0.17, width = 2e-3 + r2() ** 2 * 0.011, lift = 0.019 + r2() * 0.069, base2 = [0, 0.33, 0.69, 1].map((k) => ({
        ...p2,
        x: p2.x + dx * k,
        y: p2.y - 9e-3 + lift * sin13(k * 2.81) + dz * 0.17 * k,
        z: p2.z - dz * k,
        u: p2.u + 0.09 * k
      }));
      sheet.strip(base2, base2.map((e, j) => ({ ...e, x: e.x + width * (1.04 - j / 3), u: e.u + width })));
    }
  }
}
function abutment(sheet, s) {
  let start = terminus(s * 11.26) + 0.63, finish = opposing(s * 11.32).z - 1.11, path = band(start, finish, s < 0 ? 182 : 125).map((z) => {
    let wave = 0.077 * sin13(z * 4.339) + 0.041 * sin13(13.4 * z) + 0.028 * cos13(z * 17.46), tooth = 0.023 * sin13(z * 52) + 0.019 * sin13(z * 44.4), rise3 = smooth(0, 1.46, start - z) * smooth(0, 1.72, z - finish), large = 0.21 * exp2(-((z + 87) ** 2) * 1.47), lip = (s > 0 ? 10.63 : 10.93) + wave + tooth + 0.068 * sin13(z * 2) + 0.142 * (1 - rise3) - large;
    return { z, lip, h: 0.153 + 0.034 * wave + 0.57 * tooth, f: 0.92 + wave * 0.72 + 0.15 * tooth };
  }), prev = path.map((q2) => paper("#60422b", q2.z * 0.691, 0.17, { x: s * 11.69, y: 0.132, z: q2.z }));
  for (let [d2, w2, c] of [
    [0.016, 0.41, "#a99778"],
    [8e-3, 0.174, "#d2bc99"],
    [-0.013, 0.029, "#b89563"],
    [-0.045, -0.011, "#e9d19e"],
    [-0.012, -0.061, "#fff2d4"],
    [0.023, -0.09, "#a77959"],
    [0.068, -0.028, "#dbbc91"],
    [0.1, 0.039, "#8d5c39"],
    [0.18, -0.026, "#d6b484"],
    [0.29, 0.043, "#704428"],
    [0.43, 0.088, "#573826"],
    [0.69, 0.113, "#8a684e"],
    [0.82, 0.067, "#513c2e"],
    [1.16, 0.09, "#3d291e"],
    [1.62, 0.172, "#201810"],
    [1.91, 0.228, "#160e0c"],
    [2.34, 0.264, "#090807"],
    [6.09, 0.31, "#020201"]
  ]) {
    let row2 = path.map(({ z, h: h4, f, lip }) => {
      let y = h4 - d2 * f * (0.335 + 0.061 * sin13(4.98 * z)), x = s * (lip + w2 + 0.035 * sin13(z * 5.2 + d2 * 11) * smooth(0, 0.16, d2)), u = z * 0.691 + 0.047 * sin13(7.13 * z) + 0.021 * y;
      if (w2 >= -0.061 && d2 < 0.02) return paper(c, u, 0.872 - 0.851 * (w2 + lip - (s > 0 ? 10.63 : 10.93)), { x, y, z });
      let light3 = 1 - smooth(0.244, 1.33, d2) * 0.893;
      return tint(c, u, 0.663 + y * 0.872, { x, y, z, light: light3 });
    });
    sheet.strip(prev, row2), prev = row2;
  }
}
function flakes(sheet) {
  let r2 = random(963);
  for (let [center2, width, radius, angle, far = 0] of [
    [-7.31, 0.243, 0.097, 2.76],
    [-4.25, 0.293, 0.058, 2.5],
    [-2.769, 0.477, 0.102, 3.47],
    [-1.188, 0.202, 0.077, 2.33],
    [-0.242, 0.187, 0.045, 1.69],
    [2.39, 0.549, 0.071, 3.84],
    [3.67, 0.193, 0.038, 1.902],
    [6.351, 0.271, 0.078, 2.257],
    [9.58, 0.561, 0.068, 2.72],
    [-6.852, 0.573, 0.101, 2.861, 1],
    [-3.07, 0.72, 0.106, 3.27, 1],
    [-9e-3, 0.352, 0.092, 2.42, 1],
    [1.875, 0.288, 0.089, 3.1, 1],
    [4.315, 0.381, 0.106, 3.27, 1],
    [8.64, 0.462, 0.127, 1.824, 1]
  ]) {
    let cells = band(-1, 1, Math.ceil(width * 44) + 8), start = r2() * 0.59, drift = (r2() - 0.5) * radius, side3 = far ? 1 : -1, path = cells.map((g) => {
      let x = center2 + g * width * 0.5, wave = 0.89 + 0.051 * sin13(9.7 * x) + 0.032 * cos13(14 * x) + 0.031 * r2(), a2 = far ? top(opposing(x), level2(x), 0) : { x, y: level2(x) + 0.064, z: terminus(x) }, size = wave * max2(2e-3, 1 - g * g) ** 0.487;
      return { a: a2, g, k: angle * size };
    }), prev;
    for (let j = 0; j < path.length; j++) {
      let ring2 = path.slice(max2(0, j - 5), j + 6), avg = (key) => ring2.reduce((n, p2) => n + p2.a[key], 0) / ring2.length;
      path[j].bend = avg("z") - path[j].a.z, path[j].bank = avg("y") - path[j].a.y;
    }
    let ridge = [];
    for (let j = 0; j <= 10; j++) {
      let t = j / 10, row2 = path.map(({ a: a2, g, k, bend: bend3, bank }) => {
        let theta = k * t, x = a2.x + drift * theta * 0.39, ease = smooth(0, 1.82, theta) * 0.864, y = a2.y + (1 - cos13(theta)) * radius - 9e-3 + 0.016 * t + bank * ease, z = a2.z + side3 * (sin13(theta) * radius - 0.018) + bend3 * ease, light3 = 0.812 + 0.57 * sin13(theta) + 0.17 * sin13(28.3 * x + t);
        return silver("#c6c0b4", start + g * width * 0.356, 0.912 - 0.884 * t, { x, y, z, light: light3 });
      });
      ridge.push(row2), prev && sheet.strip(prev, row2), prev = row2;
    }
    for (let j = 10; j >= 0; j--) {
      let row2 = ridge[j].map(({ x, y, z }, i) => {
        let { k, g } = path[i], theta = k * j / 10, light3 = 0.77 + 0.181 * cos13(theta + 0.88) + 0.13 * sin13(21 * x);
        return paper(
          j === 10 ? "#fcefd6" : "#ebdac2",
          start + 0.461 * g,
          0.27 + 0.059 * j,
          { x, y: y - 51e-4 * cos13(theta), z: z + 51e-4 * side3 * sin13(theta), light: light3 }
        );
      });
      sheet.strip(prev, row2);
      for (let i of [0, row2.length - 1]) j > 0 && sheet.strip([row2[i], prev[i]], [ridge[j][i], ridge[j === 10 ? 10 : j + 1][i]]);
      prev = row2;
    }
  }
}

// tow.js
var ink3 = ["#fff0cd", "#f3e2bf", "#dcb688", "#c39e77", "#a27b5d", "#7f5641", "#603a2c", "#382416"], sin14 = Math.sin;
function tow(rag, points2, side3, tear) {
  let rnd2 = random(1219 + 41 * side3 + tear * 52 + Math.floor(Math.abs(points2.at(-1).x) * 100));
  function shade2(level3) {
    let step = Math.max(0, Math.min(7, Math.floor(1.14 - level3 * 7.76 + rnd2() * 0.91)));
    return ink3[step];
  }
  function fiber(j, l, whole, turn7, weight, base2, loose) {
    let a2 = points2[j], b2 = points2[Math.min(points2.length - 1, Math.max(0, l))], length = a2.w * (0.27 + rnd2() * 0.6) + 0.02, dip = whole ? 0.17 + 0.61 * rnd2() : length * (0.27 + rnd2() * 0.89), bend3 = (rnd2() - 0.5) * (whole ? 0.48 : 0.172), N = whole ? 10 : 6, top4 = [], edge4 = [];
    for (let n = 0; n <= N; n++) {
      let u = n / N, theta = Math.PI * u, k = sin14(theta), x = a2.x + u * (b2.x - a2.x) + bend3 * k, z = a2.z + (b2.z - a2.z) * u, w2 = a2.w * (1 - u) + b2.w * u, pull = (whole ? w2 * 2 : length) * u, noise = sin14(u * 8 + turn7) * (0.012 + 0.045 * loose) + rnd2() * 0.014, harmonic = sin14(u * 12 + turn7) * 0.044 * loose, h4 = base2 + (noise + harmonic) * k - dip * (whole ? k : u * u) + (whole ? 0 : 0.12 * k * loose), thick = (tear === 5 ? 0.53 : 1) * weight * (whole ? 0.86 : 1 - u * 0.963) * (0.64 + rnd2() * 0.62), node = {
        x,
        y: a2.y - 0.023,
        z,
        k: a2.k,
        dy: h4 + 0.023,
        dz: side3 * (w2 - pull - 7e-3 + noise * k * loose),
        u: x * 0.77,
        v: 0.79 - u * 0.26,
        c: shade2(h4)
      };
      top4.push(node), edge4.push({
        ...node,
        x: x + thick,
        dy: h4 + 0.023 + thick * sin14(turn7 + theta * 3),
        dz: node.dz + thick * 0.42,
        v: node.v + 0.012,
        c: shade2(h4 - 0.085)
      });
    }
    rag.strip(top4, edge4);
  }
  for (let j = 2; j < points2.length - 4; j++) {
    let p2 = points2[j];
    if (p2.w < 0.14) continue;
    let seed = rnd2(), angle = rnd2() * 6.28;
    if (tear !== 5 && side3 > 0 && seed < 0.039 && p2.w > 0.23) {
      let inc = Math.round((rnd2() - 0.5) * 9), g = -0.29 + rnd2() * 0.381, count = rnd2() < 0.8 ? 2 : 4;
      for (let t = 0; t < count; t++)
        fiber(j + t, j + inc + t, !0, angle + 0.13 * t, 4e-3 + rnd2() * 0.013, g + 0.031 * t, 0.051);
    }
    if (seed > 0.52) continue;
    let bottom = 0.126 - rnd2() ** 2 * 0.59, u = Math.round((rnd2() - 0.5) * 11);
    fiber(j, j + u, !1, angle, 4e-3 + rnd2() ** 3 * 0.034, bottom, 0.24 + rnd2() * 0.7), rnd2() < 0.29 && fiber(j, j - u, !1, angle - 1.2, 3e-3 + rnd2() * 0.012, bottom + 0.017, 0.2);
  }
}

// rifts.js
var sin15 = Math.sin, pigments = /* @__PURE__ */ new Map(), thread2 = (x, h4, i) => 0.515 + 0.464 * Math.max(0.018, Math.min(
  0.988,
  0.765 + h4 * 1.077 + 0.038 * sin15(x * 3.064 + i) + 0.013 * sin15(14.67 * x + h4 * 6.82)
)), warp = (x) => x * 0.814 + 0.016 * sin15(x * 7.49);
function crest(x, i, side3) {
  if (i === 5) {
    let roll3 = 0.496 + 0.148 * sin15(x * 1.78 + 0.3) + 0.092 * sin15(x * 3.972) + 0.081 * sin15(x * 9.731), tuft2 = 41e-4 * sin15(13.51 * x + 0.2) + 23e-4 * sin15(41 * x) + 24e-4 * sin15(25 * x), depth2 = 0.882 + 0.152 * sin15(2.21 * x + 0.05) + 0.219 * sin15(x * 4.639);
    return { roll: roll3, tuft: tuft2, depth: depth2 };
  }
  let a2 = x * 2.6 + i * 19 + side3 * 6.1, roll2 = 0.85 + 0.25 * sin15(a2 * 1.3) + 0.149 * sin15(a2 * 3.15) + 0.122 * sin15(a2 * 7.2), tuft = 0.014 * sin15(a2 * 7.91) + 8e-3 * sin15(a2 * 16.4), depth = 1 + 0.176 * sin15(a2 * 0.86) + 0.124 * sin15(a2 * 2.75);
  return { roll: roll2, tuft, depth };
}
var Ribbons = class {
  constructor(scene, m) {
    this.coarse = [], this.scene = scene, this.material = m, this.p = [], this.col = [], this.uv = [], this.index = [], this.warp = Array.from({ length: 5 }, () => []), this.prev = new Float32Array(5).fill(-1);
  }
  addEdge(p2) {
    let { x, y, z, dy = 0, dz = 0, k, u = x / 3.7, v = -z / 3.7, c = "#ffffff" } = p2, j = this.p.length;
    k === 5 ? this.p.push(x, y + dy, z + dz) : this.p.push(x, y, z), this.uv.push(u, v);
    let shade2 = pigments.get(c) || new T32.Color(c);
    pigments.has(c) || pigments.set(c, shade2);
    let light3 = p2.light ?? 1;
    this.col.push(shade2.r * light3, shade2.g * light3, shade2.b * light3), k !== 5 && (dy || dz) && this.warp[k].push(j, y, z, dy, dz);
  }
  strip(a2, b2) {
    let start = this.p.length / 3;
    for (let j = 0; j < a2.length; j++) {
      this.addEdge(a2[j]), this.addEdge(b2[j]);
      let i = start + j * 2;
      j > 0 && this.index.push(i - 2, i, i - 1, i - 1, i, i + 1);
    }
  }
  shell(rows3, n) {
    for (let j = 1; j < rows3.length; j++) {
      let a2 = rows3[j - 1], b2 = rows3[j];
      for (let k = 0; k < n - 1; k++) {
        let r2 = a2 + k * 2, t = b2 + k * 2;
        this.coarse.push(r2, r2 + 2, t, t, r2 + 2, t + 2);
      }
    }
  }
  focus(near) {
    if (!this.reduced) return;
    let wanted = near ? this.full : this.reduced;
    this.geo.index !== wanted && this.geo.setIndex(wanted);
  }
  finish(shadow = !0) {
    let g = this.geo = new T32.BufferGeometry();
    g.setAttribute("position", new T32.Float32BufferAttribute(this.p, 3).setUsage(T32.DynamicDrawUsage)), g.setAttribute("uv", new T32.Float32BufferAttribute(this.uv, 2)), g.setAttribute("color", new T32.Float32BufferAttribute(this.col, 3)), this.coarse.length && (g.setIndex(this.coarse), this.reduced = g.index, this.coarse = null), g.setIndex(this.index), this.full = g.index, this.material.isMeshBasicMaterial || g.computeVertexNormals(), g.computeBoundingSphere(), g.boundingSphere.radius += 3, this.warp = this.warp.map((arr) => Float32Array.from(arr)), this.material.side = T32.DoubleSide;
    let mesh = this.mesh = new T32.Mesh(g, this.material);
    mesh.receiveShadow = shadow, this.scene.add(mesh), this.p = this.uv = this.col = this.index = null;
  }
  update(heals) {
    let p2 = this.geo.attributes.position;
    for (let k = 0; k < 5; k++) {
      if (heals[k] === this.prev[k]) continue;
      this.prev[k] = heals[k];
      let f = 1 - heals[k], arr = this.warp[k];
      if (arr.length) {
        for (let i = 0; i < arr.length; i += 5) {
          let j = arr[i];
          p2.array[j + 1] = arr[i + 1] + arr[i + 3] * f, p2.array[j + 2] = arr[i + 2] + arr[i + 4] * f;
        }
        p2.needsUpdate = !0;
      }
    }
  }
};
function strip(scene, sheet, banks, a2, b2, level3, scale, returnX = 0) {
  let dx = b2 - a2, steps4 = Math.ceil(dx * 22), xs = Array.from({ length: steps4 + 1 }, (_, j) => a2 + dx * j / steps4);
  returnX < 0 && xs.unshift(returnX, (returnX + a2) / 2), returnX > 0 && xs.push(b2 + 0.045, b2 + 0.09, b2 + 0.135, b2 + 0.18, returnX);
  let n = xs.length - 1, edge4 = (x, z, dz = 0, k = 0) => ({ x, y: level3, z, dz, k, u: x / scale, v: -z / scale }), back4 = xs.map((x) => edge4(x, 70));
  for (let i of downStreet) {
    let wave = xs.map((x) => scar(i, x)), bank = (side3) => wave.map(({ z, w: w2, k }, j) => {
      let x = xs[j], f = smooth(6e-3, 0.276, w2);
      return edge4(x, z + side3 * 0.429 * f * crest(x, i, side3).depth, w2 * side3, k);
    }), near = bank(1), far = bank(-1);
    sheet.strip(back4, near);
    let first = wave.findIndex((q2) => q2.w > 1e-4);
    if (first < 0) {
      back4 = far;
      continue;
    }
    let end = n;
    for (; end > first && wave[end].w <= 1e-4; ) end--;
    let from = Math.max(0, first - 1), cut3 = wave.slice(from, end + 2), pulp = banks[i];
    for (let side3 of i === 5 ? [1] : [-1, 1]) {
      let top4 = (side3 > 0 ? near : far).slice(from, end + 2);
      for (let [dist2, lift] of [[0.253, 9e-3], [0.107, 0.047], [0.042, 0.104], [0.016, 0.144]]) {
        let row2 = cut3.map(({ z, w: w2, k }, j) => {
          let x = xs[from + j], f = smooth(6e-3, 0.276, w2), { roll: roll2, tuft, depth } = crest(x, i, side3), a3 = edge4(x, z + side3 * (dist2 - 0.016) * f * depth, (w2 + 0.016 * f * depth) * side3, k);
          return a3.dy = f * lift * (roll2 + tuft * 6), a3;
        });
        side3 > 0 ? sheet.strip(top4, row2) : sheet.strip(row2, top4), top4 = row2;
      }
      let nodes = cut3.map(({ z, w: w2, k }, j) => {
        let x = xs[from + j], f = smooth(6e-3, 0.276, w2), { roll: roll2, tuft, depth } = crest(x, i, side3), base2 = level3 - 0.019;
        return (h4, d2, col, v) => ({
          x,
          y: base2,
          z,
          k,
          dy: (0.019 + (h4 > 0 ? h4 * roll2 : h4) + tuft * Math.exp(-Math.abs(h4) * 5)) * f,
          dz: (w2 + d2 * f * depth + tuft * f * 0.66) * side3,
          u: warp(x),
          v: thread2(x, h4, i),
          c: col
        });
      }), rows3 = [pulp.p.length / 3], layer = 0, stock2 = i === 5 ? [
        "#e3e2dd",
        "#fffefa",
        "#faf1e7",
        "#b3a390",
        "#e9e4d4",
        "#cdbfae",
        "#938575",
        "#e2d1b8",
        "#d5c1a8",
        "#897061",
        "#736051",
        "#917f71",
        "#6d554c",
        "#47392f",
        "#342820",
        "#241e18",
        "#18120f",
        "#100c09",
        "#030302"
      ] : null, prev = top4.map((p2) => ({ ...p2, u: warp(p2.x), v: thread2(p2.x, 0.144, i), c: stock2 ? "#a7a7a1" : "#cab48c" }));
      for (let [h4, d2, c, v] of [
        [0.148, 0.013, "#f7ead1", 0.87],
        [0.164, -8e-3, "#fffced", 0.828],
        [0.143, -0.034, "#fff1cf", 0.795],
        [0.12, -0.025, "#9c6a43", 0.749],
        [0.099, -0.033, "#efe1c8", 0.7],
        [0.028, 0.015, "#c39568", 0.62],
        [-0.039, 0.024, "#876347", 0.57],
        [-0.084, -0.018, "#cea47e", 0.51],
        [-0.114, -0.011, "#f0cb9d", 0.486],
        [-0.164, 0.017, "#956337", 0.43],
        [-0.213, 0.051, "#77452b", 0.36],
        [-0.268, 0.031, "#bc9166", 0.3],
        [-0.308, 0.02, "#815535", 0.28],
        [-0.373, 0.061, "#684937", 0.216],
        [-0.46, 0.116, "#583b26", 0.13],
        [-0.56, 0.098, "#4c3126", 0.078],
        [-0.73, 0.121, "#422a1c", -0.025],
        [-1.38, 0.17, "#1d120b", -0.23],
        [-5.9, 0.27, "#020201", -1.1]
      ]) {
        [0, 2, 7, 10, 14, 18].includes(layer) && rows3.push(pulp.p.length / 3 + 1), layer++;
        let next = nodes.map((make) => make(h4, d2, stock2 ? stock2[layer - 1] : c, v));
        pulp.strip(prev, next), prev = next;
      }
      pulp.shell(rows3, cut3.length), whiskers(pulp, nodes, cut3, side3, i), tow(pulp, cut3.map(({ w: w2, z, k }, j) => ({ x: xs[from + j], z, k, w: w2, y: level3 })), side3, i);
      for (let j of [0, nodes.length - 1]) {
        if (Math.abs(xs[from + j]) < 9) continue;
        let edge5 = nodes[j], center2 = { x: xs[from + j], z: cut3[j].z, k: cut3[j].k }, wall = [], lip = [];
        for (let [h4, c] of [[0, "#665344"], [-0.11, "#48311f"], [-0.52, "#271910"], [-1.3, "#080605"], [-6, "#040302"]]) {
          let a3 = edge5(h4, -0.033, c, h4);
          wall.push({ ...a3, y: level3 + h4 - 0.025, dy: 0, dz: (cut3[j].w + 0.52) * side3 }), lip.push({ ...center2, y: level3 + h4 - 0.025, c, u: a3.u + 1, v: h4 });
        }
        pulp.strip(wall, lip);
      }
    }
    back4 = far;
  }
}
function makeRifts(scene, roadMat, walkMat, cotton, stockEdge) {
  let ground = new Ribbons(scene, roadMat), walk = new Ribbons(scene, walkMat), layers = new T32.MeshBasicMaterial({ map: cotton, vertexColors: !0 }), rag = new T32.MeshBasicMaterial({ map: stockEdge, vertexColors: !0, fog: !1 }), pulp = Array.from({ length: faults.length }, (_, i) => new Ribbons(scene, i === 5 ? rag : layers)), curb = new Ribbons(scene, mat(null)), voidFloor = new T32.Mesh(
    new T32.PlaneGeometry(62, 159),
    new T32.MeshBasicMaterial({ color: 197121, fog: !1 })
  );
  voidFloor.rotation.x = -Math.PI / 2, voidFloor.position.set(0, -4.85, -40), scene.add(voidFloor);
  for (let side3 of [-1, 1]) {
    let wall = new T32.Mesh(new T32.PlaneGeometry(138, 6), new T32.MeshBasicMaterial({ color: 920071, fog: !1, side: T32.DoubleSide }));
    wall.position.set(side3 * 11.53, -2.87, -38), wall.rotation.y = Math.PI * 0.5, scene.add(wall);
  }
  strip(scene, ground, pulp, -6.5, 6.5, 1e-3, 1.94), strip(scene, walk, pulp, -11.54, -6.5, 0.15, 3.15, -11.64), strip(scene, walk, pulp, 6.5, 11.54, 0.15, 3.15, 11.765);
  for (let x of [-6.5, 6.5]) {
    let wall = function(a2, b2) {
      curb.strip(
        [{ ...a2, y: 0.15, c: "#bcb2a0" }, { ...b2, y: 0.15, c: "#bcb2a0" }],
        [{ ...a2, y: 0, c: "#433e34" }, { ...b2, y: 0, c: "#433e34" }]
      );
    }, back4 = { x, z: 70 };
    for (let i of downStreet) {
      let { z, w: w2, k } = scar(i, x);
      wall(back4, { x, z, k, dz: w2 }), back4 = { x, z, k, dz: -w2 };
    }
  }
  let cliff = new Ribbons(scene, rag), fringe3 = new Ribbons(scene, rag), roadTail = new Ribbons(scene, roadMat), walkTail = new Ribbons(scene, walkMat);
  farStreet(roadTail, walkTail, curb, scene, stockEdge), roadTail.finish(), walkTail.finish(), cutFace(cliff, fringe3);
  for (let part of [cliff, fringe3, pulp[5]])
    for (let i = 1; i < part.uv.length; i += 2)
      part.uv[i] = (640 + 896 * Math.max(0.01, Math.min(0.99, part.uv[i]))) / 1536;
  cliff.finish(!1), fringe3.finish(!1), cliff.mesh.name = "City Hall • torn plies", fringe3.mesh.name = "City Hall • lifted fibres";
  let ribbons2 = [ground, walk, curb, ...pulp], clip2 = new T32.Frustum(), vp2 = new T32.Matrix4(), end = [pulp[5], roadTail, walkTail, cliff, fringe3], heals = new Float32Array(5).fill(1);
  for (let piece of ribbons2) {
    piece.finish();
    let p2 = piece.geo.attributes.position, swept = new T32.Box3().setFromBufferAttribute(p2);
    piece.update([0, 0, 0, 0, 0]), piece.mesh.userData.sweep = swept.union(new T32.Box3().setFromBufferAttribute(p2));
  }
  ground.mesh.name = "Setts under the tracks", walk.mesh.name = "Sidewalk flags";
  for (let [i, bank] of pulp.entries()) bank.mesh.name = "Paper • " + (i === 5 ? "terminal edge" : "tear " + i);
  for (let part of end) part.geo.computeBoundingBox();
  return { lens(camera) {
    let radius = 14.9 / Math.tan(camera.fov * Math.PI / 360), close = 90 + camera.position.z < radius * 1.54;
    cliff.focus(close), roadTail.focus(close), walkTail.focus(close), clip2.setFromProjectionMatrix(vp2.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    for (let part of end)
      part.mesh.visible = (part !== fringe3 || close) && clip2.intersectsBox(part.geo.boundingBox);
    let scan = 1 / 0;
    for (let i = 0; i < faults.length; i++) {
      let dist2 = Math.abs(camera.position.z - faults[i][0]);
      pulp[i].focus(dist2 < radius + 2.8), i !== 5 && pulp[i].mesh.visible && (scan = Math.min(scan, dist2));
    }
    visible(cotton, scan), visible(stockEdge, end.some((e) => e.mesh.visible) ? Math.abs(camera.position.z + 85) : 1 / 0);
  }, update(h4) {
    let changed = !1;
    for (let j = 0; j < 5; j++) heals[j] !== h4[j] && (changed = !0);
    if (changed) {
      heals.set(h4);
      for (let piece of ribbons2) piece.update(h4);
      for (let i = 0; i < faults.length; i++) pulp[i].mesh.visible = i === 5 || h4[faults[i][2]] < 1;
    }
  }, open: (x, z) => breach(x, z, heals) };
}
function whiskers(pulp, nodes, wave, side3, i) {
  let r2 = random(901 + i * 21 + side3 * 39);
  for (let j = 1; j < nodes.length - 1; j++) {
    if (wave[j].w < 0.12 || r2() < 0.26) continue;
    let len = 0.021 + 0.18 * r2() ** 2, fuzz = 0.15 + r2() * 0.04, width = 2e-3 + r2() * 9e-3, tip2 = nodes[j](fuzz + len * (r2() - 0.5), -0.019 - len, "#efd6b7", 0.74), a2 = nodes[j](fuzz - 0.022, 0.015, "#fffde2", 0.76), b2 = nodes[j](fuzz, -0.027, "#fff9da", 0.74);
    tip2.x += (r2() - 0.5) * len, tip2.u += len;
    let t = { ...tip2, x: tip2.x + 27e-5 };
    pulp.strip([a2, b2, tip2], [{ ...a2, x: a2.x + width }, { ...b2, x: b2.x + width * 0.8 }, t]);
  }
}

// evidence.js
import * as T33 from "three";
var sitting = [
  { turn: 0.63, w: 0.107, h: 0.107, bed: 4e-3, top: 0.026, slant: 1.027, roll: 0.128, view: 0.142 },
  { turn: -0.69, w: 0.158, h: 0.0954, bed: 0.016, top: 0.023, slant: 1.27, roll: -0.215, view: 0.157 },
  { turn: 0.83, w: 0.039, h: 0.039, bed: 0.015, top: 0.0184, slant: 0.515, roll: 0.013, view: 0.0626 },
  { turn: -0.71, w: 0.211, h: 0.1274, bed: 0.017, top: 0.026, slant: 1.182, roll: -0.296, view: 0.207, u: -1e-3, v: 2e-3 },
  { turn: 0.67, w: 0.046, h: 0.046, bed: 3e-3, top: 9e-3, slant: 0.868, roll: 0.218, view: 0.073 }
], mounts = {
  cap: [8, 8, 560, 560],
  ticket: [8, 584, 848, 512],
  band: [584, 8, 560, 336],
  envelope: [872, 584, 848, 512],
  wax: [872 + 375 * 848 / 872, 584 + 169 * 512 / 514, 112 * 848 / 872, 101 * 512 / 514],
  inside: [584, 365, 560, 94],
  outside: [584, 469, 560, 94],
  fare: [1160, 8, 560, 560],
  graver: [8, 1112, 624, 128],
  punch: [648, 1112, 624, 128],
  seed: [1288, 1112, 256, 128],
  bud: [1560, 1112, 160, 128]
};
function rect4(key) {
  let [x, y, w2, h4] = mounts[key];
  return [x / 1728, 1 - (y + h4) / 1248, w2 / 1728, h4 / 1248];
}
function project(g, key, s) {
  let [a2, b2, c, d2] = rect4(key), { uv, position: p2 } = g.attributes;
  for (let j = 0; j < p2.count; j++) {
    let x = p2.getX(j), y = p2.getY(j);
    uv.setXY(j, a2 + c * (0.5 + x * s), b2 + d2 * (0.5 + y * s));
  }
}
function leaf2(b2, paper3, key, w2, h4, x = 0, z = 0, lift = 0, a2 = 0) {
  let stub = key === "ticket", letter = key === "envelope", rng = random(stub ? 417 : 1946), nx = 28, ny = stub ? 84 : 12, geo = new T33.PlaneGeometry(w2, h4, nx, ny), { uv, position: p2 } = geo.attributes, depth = letter ? 158e-5 : stub ? 21e-5 : 65e-5;
  for (let j = 0; j < p2.count; j++) {
    let u = uv.getX(j), v = uv.getY(j), d2 = Math.abs(u - 0.497), fold3 = letter ? 121e-5 * (v > 0.593 ? 1 : 0) : stub ? 92e-5 : 6e-4 + 2e-3 * Math.exp(-d2 * 18), curl2 = (u ** 8 + 0.53 * (1 - u) ** 6) * (0.25 + 0.75 * v) * (7e-3 - 2e-3 * letter), ruffle = 32e-5 * rng();
    if (stub && (u === 0 || u === 1)) {
      let tooth = 4e-4 * (1 + rng()) + 116e-5 * ((Math.floor(j / (nx + 1)) & 1) === 1);
      p2.setX(j, p2.getX(j) + (u ? -tooth : tooth)), ruffle += rng() * 6e-4;
    }
    p2.setZ(j, depth + fold3 + curl2 + 73e-5 * Math.cos(v * 5.7 - 1.9) + ruffle);
  }
  geo.computeVertexNormals();
  let rot2 = [-Math.PI / 2, 0, a2];
  b2.add(geo, x, lift, z, 1, 1, 1, 16777215, paper3, rot2, rect4(key));
  let edge4 = [], indices = [], ring2 = [];
  for (let i = 0; i <= nx; i++) ring2.push(i);
  for (let i = 1; i <= ny; i++) ring2.push(i * (nx + 1) + nx);
  for (let i = nx - 1; i >= 0; i--) ring2.push(ny * (nx + 1) + i);
  for (let i = ny - 1; i > 0; i--) ring2.push(i * (nx + 1));
  for (let j of ring2) {
    let n = edge4.length / 3, m = (n + 2) % (ring2.length * 2);
    edge4.push(p2.getX(j), p2.getY(j), p2.getZ(j), p2.getX(j), p2.getY(j), p2.getZ(j) - depth), indices.push(n, m, n + 1, n + 1, m, m + 1);
  }
  let strip3 = new T33.BufferGeometry();
  strip3.setAttribute("position", new T33.Float32BufferAttribute(edge4, 3)), strip3.setAttribute("uv", new T33.BufferAttribute(new Float32Array(edge4.length / 3 * 2), 2)), strip3.setIndex(indices), strip3.computeVertexNormals(), b2.add(strip3, x, lift, z, 1, 1, 1, letter ? 9860689 : 8871737, null, rot2);
}
function stitch(batch) {
  let rng = random(774);
  for (let j = 0; j < 76; j++) {
    let a2 = j * Math.PI / 38;
    if (j % 19 === 13) continue;
    let shade2 = [6830620, 9790013, 6111274, 10053428][Math.floor(rng() * 4)], eye = (t, w2, h4) => [w2 * Math.sin(t), h4, w2 * Math.cos(t)], end = a2 + 0.058 + 0.012 * rng(), from = eye(a2, 0.05332, 0.01617), to2 = eye(end, 0.05332, 0.01616), mid = eye((a2 + end) * 0.5, 0.05377, 0.01657 + 3e-4 * rng());
    batch.rod(from, mid, 247e-6, shade2, null, 5), batch.rod(mid, to2, 211e-6, shade2, null, 5);
  }
}
function boss(root, map, wax = !1) {
  let radius = wax ? 0.01316 : 0.0535, height2 = wax ? 59e-4 : 0.021, layers = wax ? [
    [0.91, 0, 0.36],
    [0.97, 0.14, 0.56],
    [0.99, 0.51, 0.78],
    [0.93, 0.94, 1],
    [0.86, 1, 1],
    [0.74, 0.86, 1],
    [0.68, 0.52, 1],
    [0.55, 0.39, 1],
    [0.27, 0.437, 1],
    [0, 0.442, 1]
  ] : [
    [0.955, 0.02, 0.32],
    [0.987, 0.126, 0.44],
    [1, 0.27, 0.49],
    [0.997, 0.79, 0.61],
    [0.975, 0.91, 0.91],
    [0.922, 0.96, 1],
    [0.873, 0.87, 0.88],
    [0.852, 0.786, 0.7],
    [0.839, 0.83, 0.85],
    [0.801, 0.94, 1],
    [0.74, 0.985, 1],
    [0.6, 1, 1],
    [0.28, 1, 1],
    [0, 1, 1]
  ], geo = new T33.LatheGeometry(layers.map(([r2, h4]) => new T33.Vector2(radius * r2, height2 * h4)), 88), { position: p2, uv } = geo.attributes, color = [], [a2, b2, c, d2] = rect4(wax ? "wax" : "cap");
  for (let j = 0; j < p2.count; j++) {
    let [r2, h4, tone] = layers[j % layers.length], x = p2.getX(j), z = p2.getZ(j), t = Math.atan2(z, x), wobble = 1 + r2 * (wax ? 0.023 * Math.cos(5 * t) + 0.019 * Math.cos(3 * t) : 2e-3 * Math.cos(7 * t));
    p2.setXYZ(j, x * wobble, p2.getY(j) * (wax ? 1 + 0.056 * Math.sin(t * 3) * r2 : 1), z * wobble * (wax ? 0.9 : 1));
    let k = (wax ? 0.49 : 0.48) / radius;
    if (!wax && r2 > 0.971 && h4 < 0.81) {
      let u = Math.atan2(z, x) / Math.PI, v = 0.205 + h4 * 0.56 + Math.sin(t * 12) * 0.011;
      uv.setXY(j, a2 + c * (0.382 + 0.225 * u), b2 + d2 * v);
    } else uv.setXY(j, a2 + c * (0.5 + x * k), b2 + d2 * (0.5 - z * k));
    color.push(tone, tone, tone);
  }
  geo.setAttribute("color", new T33.Float32BufferAttribute(color, 3)), geo.computeVertexNormals();
  let m = new T33.MeshPhongMaterial({
    map,
    vertexColors: !0,
    bumpMap: map,
    bumpScale: wax ? 23e-5 : 35e-5,
    shininess: wax ? 45 : 12,
    specular: wax ? 5445901 : 2103060
  }), part = new T33.Mesh(geo, m);
  wax && part.position.set(-127e-5, 323e-5, -921e-5), part.receiveShadow = !0, root.add(part);
}
function tucked(b2, press2, w2, h4) {
  let g = new T33.PlaneGeometry(w2, h4, 40, 14), p2 = g.attributes.position, uv = g.attributes.uv, r2 = random(418), trim3 = [], seam4 = [199, 202, 205, 207, 208, 209, 209, 210, 210, 208, 205, 201];
  for (let j = 0; j < p2.count; j++) {
    let a2 = uv.getX(j), t = 1 - uv.getY(j), ix = a2 * 10, k = Math.floor(ix), lip = seam4[k] + (ix - k) * (seam4[k + 1] - seam4[k]), left = 40 - 0.046 * (lip - 297), low = 419 - 0.062 * (772 * a2), ty = lip + t * (low - lip) + 0.84 * Math.sin(a2 * 28) * t ** 7 - (1 - a2) ** 21 * 13 * t ** 9, tx = left + 772 * a2 - 0.046 * (ty - lip) + 0.42 * Math.sin(t * 23), u = tx / 872, v = 1 - ty / 514, base2 = 158e-5 + 73e-5 * Math.cos(v * 5.7 - 1.9) + 5e-3 * (u ** 8 + 0.53 * (1 - u) ** 6) * (0.25 + 0.75 * v), ridge = 75e-5 * Math.exp(-Math.abs(a2 - 0.493) * 51), curl2 = (138e-5 * a2 ** 11 + 268e-5 * (1 - a2) ** 18) * t ** 5, y = base2 + 69e-5 + 56e-6 * r2() + t * ridge + curl2 + 132e-5 * (1 - t) ** 12;
    p2.setXYZ(j, (u - 0.5) * w2, (v - 0.5) * h4, y), uv.setXY(j, (8 + tx) / 1536, 1 - (1008 + ty) / 1536), j >= 574 && trim3.push([p2.getX(j), y - 8e-5, -p2.getY(j)]);
  }
  g.computeVertexNormals(), b2.add(g, 0, 0, 0, 1, 1, 1, 16777215, press2, [-Math.PI / 2, 0, 0]);
  for (let i = 1; i < trim3.length; i++) b2.rod(trim3[i - 1], trim3[i], 119e-6, 9269068, null, 4);
}

// crumbs.js
var turn3 = sitting.map((s) => s.turn);
function streetLife(root, map) {
  let r2 = random(1774), floor2 = 0.15, unhealed = [0, 0, 0, 0, 0], clear = (x, z, d2) => Math.abs(x) > 6.5 + d2 && !breach(x, z, unhealed, d2), g = new Batch(), paper3 = mat(map, { side: T34.DoubleSide, alphaTest: 0.42 }), shadow = mat(paint(128, 128, (g2) => {
    g2.filter = "blur(5px)", g2.fillStyle = "#110800d1", g2.fillRect(13, 13, 102, 102);
  }), { transparent: !0, depthWrite: !1, polygonOffset: !0, polygonOffsetFactor: -1 }), shadowPad = (x, z, w2, h4, a2, t = 16777215) => {
    g.plane(x, floor2 + 18e-4, z, w2 * 1.24, h4 * 1.24, t, shadow, [-Math.PI / 2, 0, a2]);
  }, frame4 = (i, u, v) => {
    let a2 = turn3[i], c = Math.cos(a2), s = Math.sin(a2);
    return [clues[i].x + c * u + s * v, clues[i].z - s * u + c * v];
  };
  function clipping(j, x, z, w2, h4, a2, lift, sage = 15130574) {
    if (!clear(x, z, w2 * 0.55)) return;
    let clip2 = new T34.PlaneGeometry(1, 1, 14, 6), p2 = clip2.attributes.position;
    for (let k = 0; k < p2.count; k++) {
      let u = p2.getX(k) + 0.5, v = p2.getY(k) + 0.5, fold3 = 4e-3 * (1 - Math.abs(u - 0.5) * 2) + 24e-4 * Math.cos(v * 5.7 - 1.9), curl2 = lift * (u ** 4 + 0.28 * (1 - u) ** 6) * (0.69 + 0.3 * v);
      p2.setZ(k, 3e-3 + fold3 + curl2 + 16e-4 * r2()), (u === 0 || u === 1) && p2.setX(k, p2.getX(k) - 0.015 * r2());
    }
    clip2.computeVertexNormals(), g.add(
      clip2,
      x,
      floor2 + 1e-3,
      z,
      w2,
      h4,
      1,
      sage,
      paper3,
      [-Math.PI / 2, 0, a2],
      [(j % 3 + 9e-3) / 3, (1 - Math.floor(j / 3) + 0.011) / 2, 0.982 / 3, 0.978 / 2]
    ), shadowPad(x + lift * 0.32, z + 3e-3, w2, h4, a2);
  }
  clipping(3, ...frame4(1, 0.241, -0.152), 0.129, 0.076, -1.17, 9e-3), clipping(5, ...frame4(2, 0.216, -0.117), 0.125, 0.086, 1.43, 8e-3), clipping(1, ...frame4(4, -0.172, -0.082), 0.13, 0.067, 0.19, 0.012), clipping(4, -7.73, -22.16, 0.123, 0.069, 1.72, 3e-3), clipping(4, -9.85, -26.84, 0.11, 0.061, -1.07, 5e-3), clipping(2, 7.04, -53.6, 0.383, 0.251, 0.74, 0.036), clipping(0, -9.34, -7.57, 0.15, 0.064, -0.75, 0.021), clipping(3, 10.19, -20.82, 0.131, 0.078, 2.1, 0.014), clipping(1, -7.4, -76.3, 0.131, 0.076, 1.66, 0.021);
  let grit = [3417626, 10125408, 10718305, 5587239, 8482903, 12299927], pebble = new T34.OctahedronGeometry(1), stones = [];
  for (let sign of [-1, 1]) for (let n = 0; n < 66; n++) {
    let a2 = 6.555 + r2() ** 2 * 0.723, b2 = 6 - r2() * 87;
    for (let j = 0; j < 13; j++) {
      let x = (a2 + r2() ** 3 * 0.37) * sign, z = b2 + (r2() - 0.5) * 0.97;
      if (!clear(x, z, 0.09) || clues.some((c) => Math.hypot(x - c.x, z - c.z) < 0.23)) continue;
      let k = 4e-3 + 0.025 * r2() ** 4;
      stones.push([x, z, k, grit[Math.floor(r2() * grit.length)], r2() * 6]);
    }
  }
  let petal = new T34.PlaneGeometry(1, 1, 8, 7).rotateX(-Math.PI / 2), points2 = petal.attributes.position;
  for (let j = 0; j < points2.count; j++) {
    let x = points2.getX(j), v = points2.getZ(j);
    points2.setY(j, 0.023 + 0.033 * Math.sin(x * 11) + 0.4 * x * x + 0.061 * v + 0.24 * v * v);
  }
  petal.computeVertexNormals();
  let silk2 = mat(paint(128, 128, (g2) => {
    g2.moveTo(64, 124), g2.bezierCurveTo(58, 104, 6, 95, 7, 47), g2.bezierCurveTo(9, 3, 39, 2, 61, 14), g2.bezierCurveTo(89, -6, 134, 9, 114, 59), g2.quadraticCurveTo(104, 88, 64, 124), g2.closePath();
    let shade2 = g2.createRadialGradient(64, 117, 0, 64, 104, 101);
    shade2.addColorStop(0, "#6a482f"), shade2.addColorStop(0.58, "#eecfc5"), shade2.addColorStop(1, "#fff7eb"), g2.fillStyle = shade2, g2.fill(), g2.clip();
    for (let j = -10; j <= 10; j++)
      g2.beginPath(), g2.moveTo(64 + j * 0.46, 121), g2.quadraticCurveTo(64 + j * 5.75, 54, 64 + j * 6, 2), g2.strokeStyle = j % 2 ? "#8036345a" : "#fff2debb", g2.lineWidth = 1.6, g2.stroke();
  }), { alphaTest: 0.48, side: T34.DoubleSide }), colors = [12014928, 15110778, 16311991, 14928278, 9119812, 16247761];
  function blossom(x, z) {
    let yaw = 6.28 * r2(), size = 0.019 + r2() * 0.04;
    clear(x, z, 0.081) && !clues.some((c) => Math.hypot(x - c.x, z - c.z) < 0.131) && (g.add(petal, x, 0.153, z, size, size, size, colors[Math.floor(r2() * colors.length)], silk2, [0, yaw, 0]), shadowPad(x + 3e-3, z + 3e-3, size * 0.61, size * 0.84, yaw));
  }
  for (let j = 0; j < 9; j++) {
    let a2 = r2() * 6.28, d2 = 0.12 + r2() ** 2 * 0.196;
    blossom(...frame4(2, Math.cos(a2) * d2, Math.sin(a2) * d2));
  }
  for (let j = 0; j < 66; j++) blossom(-6.66 - r2() ** 1.3 * 3.82, -41 + (r2() - 0.59) * 5.86);
  stones.sort((a2, b2) => a2[1] - b2[1]);
  for (let [x, z, k, color, yaw] of stones) g.add(pebble, x, floor2 + k * 0.17, z, k * 0.68, k * 0.37, k, color, null, [0, yaw, 0]);
  let marks3 = g.flush(root, !1);
  marks3.name = "Yesterday’s news • petals and clippings";
  let gravel = marks3.children.find((o) => o.material === g.flat), tint2 = marks3.children.find((o) => o.material === silk2), bed = tint2.geometry.boundingSphere, stations3 = Float32Array.from(stones, (p2) => p2[1]), stride = pebble.attributes.position.count;
  function lower(z) {
    let a2 = 0, b2 = stations3.length;
    for (; a2 < b2; ) {
      let j = a2 + b2 >> 1;
      stations3[j] < z ? a2 = j + 1 : b2 = j;
    }
    return a2;
  }
  return (camera) => {
    let d2 = 12.1 / Math.tan(camera.fov * Math.PI / 360), z = camera.position.z, a2 = lower(z - d2);
    gravel.geometry.setDrawRange(a2 * stride, (lower(z + d2) - a2) * stride), tint2.visible = bed.center.distanceToSquared(camera.position) < (1.5 * d2 + bed.radius) ** 2;
  };
}

// deckle.js
import * as T35 from "three";
var sin16 = Math.sin;
function fringe2(points2, seed, paper3, vert2 = 1) {
  let root = new T35.Group(), r2 = random(seed), { length: n } = points2, geo = { p: [], uv: [], c: [], ix: [] }, colors = /* @__PURE__ */ new Map(), front4 = vert2 > 0 ? [-1, 0] : [0, 1], move = ([x, y, z], d2, t) => [x + t * front4[0], y + d2 * vert2, z + t * front4[1]], strip3 = (a2, b2) => {
    let start = geo.p.length / 3;
    for (let i = 0; i < a2.length; i++) {
      for (let [node, color, u, v, m] of [a2[i], b2[i]]) {
        let c = colors.get(color) || new T35.Color(color);
        colors.set(color, c), geo.p.push(...node), geo.uv.push(u, v), geo.c.push(c.r * m, c.g * m, c.b * m);
      }
      let j = start + i * 2;
      i > 0 && geo.ix.push(j - 2, j - 1, j, j, j - 1, j + 1);
    }
  }, s = 0, stations3 = points2.map((p2, i) => {
    i && (s += Math.min(0.12, Math.hypot(...p2.map((v, k2) => v - points2[i - 1][k2]))));
    let u = s, k = r2() - 0.5, h4 = 0.024 * sin16(13 * u) + 0.043 * sin16(4.18 * u + 0.15 * sin16(u * 18)) + 0.042 * k + 0.011 * sin16(41 * u), body2 = 0.76 + 0.31 * sin16(4 * u) + 0.188 * sin16(17 * u) + r2() * 0.3, wave = move(p2, h4, 0);
    return {
      u,
      body: body2,
      wave,
      row: (lift, roll2, key, v) => [
        move(wave, body2 * lift, roll2 * body2),
        key,
        u * 0.82,
        v,
        0.91 + 0.14 * r2() + 0.091 * k
      ]
    };
  }), rim7 = stations3.map(({ wave }) => wave), prev, plies = [
    [-0.121, 0.015, 6572333, 0.61],
    [-0.084, 0.062, 11702375, 0.68],
    [-0.061, 0.097, 15850420, 0.73],
    [-0.039, 0.09, 9659193, 0.77],
    [-0.012, 0.105, 16774614, 0.82],
    [0.022, 0.119, 16776428, 0.84],
    [0.048, 0.098, 12755841, 0.88],
    [0.073, 0.061, 8410417, 0.9],
    [0.119, 0.022, 2102535, 0.93]
  ];
  for (let layer of plies) {
    let row2 = stations3.map(({ row: row3 }) => row3(...layer));
    prev && strip3(prev, row2), prev = row2;
  }
  for (let { wave, u, row: row2 } of stations3) {
    if (r2() < 0.27) continue;
    let slide3 = (t) => vert2 > 0 ? [0, 0, t] : [t, 0, 0], k = 0.051 + 0.251 * r2() ** 3, tip2 = r2() - 0.49, arc = 0.035 + r2() * 0.111, wide = 7e-3 + r2() ** 3 * 0.029, base2 = row2(5e-3, 0.11, 16775901, 0.82), hair = [], edge4 = [];
    for (let v of [0, 0.39, 0.73, 1]) {
      let a2 = move(base2[0], v * k, arc * v * (1 - v) * 3), b2 = slide3(v * k * tip2), p2 = a2.map((x, j) => x + b2[j]), d2 = slide3((1 - v) * wide + 2e-4), c = v < 0.63 ? 16776162 : 15259313;
      hair.push([p2, c, u, 0.8 + v * 0.14, 1]), edge4.push([p2.map((x, j) => x + d2[j]), c, u + 0.03, 0.8 + v * 0.14, 0.8]);
    }
    strip3(hair, edge4);
  }
  function surface3(p2, ix2, uv, c, mat3) {
    let g = new T35.BufferGeometry();
    g.setAttribute("position", new T35.Float32BufferAttribute(p2, 3)), uv && g.setAttribute("uv", new T35.Float32BufferAttribute(uv, 2)), c && g.setAttribute("color", new T35.Float32BufferAttribute(c, 3)), g.setIndex(ix2), mat3.side = T35.DoubleSide;
    let mesh = new T35.Mesh(g, mat3);
    uv && (mesh.userData.dry = !0), root.add(mesh);
  }
  surface3(geo.p, geo.ix, geo.uv, geo.c, new T35.MeshBasicMaterial({ map: paper3, vertexColors: !0, fog: !1 }));
  let face2 = [], ix = [];
  for (let i = 0; i < n; i++) {
    let p2 = rim7[i], j = 2 * i;
    face2.push(p2[0], p2[1], p2[2], p2[0], vert2 * 94, p2[2]), i > 0 && ix.push(j - 2, j - 1, j, j, j - 1, j + 1);
  }
  return surface3(face2, ix, null, null, new T35.MeshBasicMaterial({ color: 131328, fog: !1 })), root;
}
function trace(points2, vertical3, scale = 0.041) {
  let nodes = [], last = points2[0];
  for (let pt of points2.slice(1)) {
    let zoom = last[1] > 14 && pt[1] > 14 ? 5.6 : 1, count = Math.max(2, Math.ceil(Math.abs(pt[vertical3] - last[vertical3]) / (scale * zoom)));
    for (let i = 0; i < count; i++) nodes.push(pt.map((v, k) => last[k] + (v - last[k]) * i / count));
    last = pt;
  }
  return nodes.concat([last]);
}
function corner(root, paper3) {
  let f = 660 / Math.tan(60.25 * Math.PI / 360), s = Math.sin(0.042), c = Math.cos(0.042), path = crown.map(([u, v]) => {
    let t = 10.82 / (u - 1056);
    return [10.82, 1.615 + t * (c * (730 - v) - s * f), 4 - t * (c * f + s * (730 - v))];
  }), points2 = [
    [10.82, 91, -61],
    [10.82, 29, -34.87],
    [10.82, 24, -29.7],
    [10.82, 22.3, -26.4],
    [10.82, 19.7, -24.86],
    [10.82, 18.4, -22.7],
    [10.82, 16.37, -21.2],
    ...path,
    [10.82, 5.07, -6.82],
    [10.82, 5.25, -6.03],
    [10.82, 5.12, -5.71],
    [10.82, 5.21, -4.93],
    [10.82, 5.35, -4.48],
    [10.82, 6.28, -3.85],
    [10.82, 6.51, -2.12],
    [10.82, 7.21, -0.179],
    [10.82, 8.67, 0.723],
    [10.82, 8.48, 1.366],
    [10.82, 9.23, 2.08],
    [10.82, 11.32, 3.4],
    [10.82, 11.64, 4.8],
    [10.82, 15.39, 8.2],
    [10.82, 19.1, 10.31],
    [10.82, 29.46, 19.58],
    [10.82, 93, 36.2]
  ], edge4 = fringe2(trace(points2, 2, 0.052), 8841, paper3);
  return edge4.name = "East elevation • missing corner", root.add(edge4), (amount) => {
    edge4.visible = amount < 0.99, edge4.position.y = 16 * smooth(0, 1, amount) + 67 * amount ** 5;
  };
}

// paving.js
import * as T36 from "three";
var scored = `
 vec2 slab=vMapUv;
 vec2 cell=floor(slab),uv=fract(slab);
 vec2 dx=dFdx(slab)/3.,dy=dFdy(slab)/3.;
 vec3 h=fract(vec3(cell.xyx)*vec3(.1271,.2274,.1913));
 h+=dot(h,h.yxz+19.19);h=fract((h.xxy+h.yxx)*h.zyx);
 vec2 flip=step(vec2(.5),h.xy)*2.-1.;
 uv=(uv-.5)*flip+.5;dx*=flip;dy*=flip;
 if(h.y>.25&&h.y<.75){uv=uv.yx;dx=dx.yx;dy=dy.yx;}
 float panel=floor(h.z*9.);
 vec2 area=(uv+vec2(mod(panel,3.),floor(panel/3.)))/3.;
 vec4 surface=textureGrad(map,area,dx,dy);
 float d=abs(vMapUv.x)*1.52;
 float margin=min(d,4.85-d);
 float smudge=ripple(slab*2.22)*.7+ripple(slab*7.7)*.24+.06*ripple(slab*39.);
 float wash=smoothstep(.57,.75,smudge)*(1.-smoothstep(.08,.98,margin));
 float patina=(.922+.114*h.x+.17*(smudge-.5))*(.694+.306*smoothstep(-.19,.31,margin));
 surface.rgb*=patina*(1.-.38*wash);
 diffuseColor*=surface;
`;
function grate() {
  return paint(512, 512, (g, w2, h4) => {
    g.fillStyle = "#282521", g.fillRect(0, 0, w2, h4), g.translate(256, 256);
    function rim7(rad3, w3, c) {
      g.beginPath(), g.arc(0, 0, rad3, 0, Math.PI * 2), g.strokeStyle = c, g.lineWidth = w3, g.stroke();
    }
    for (let i = 0; i < 31; i++)
      rim7(i * 8, 4, "#51483e"), rim7(i * 8 - 1 > 0 ? i * 8 - 1 : 1, 2, "#171613");
    for (let i = 0; i < 40; i++)
      g.rotate(Math.PI / 20), line(g, "#675644", 0, 121, 0, 230, 7), line(g, "#100f0e", 3, 121, 3, 230, 4);
    rim7(250, 9, "#6c5b4a"), rim7(237, 7, "#1b1915"), rim7(143, 6, "#877467"), g.fillStyle = "#464039", g.beginPath(), g.arc(0, 0, 129, 0, Math.PI * 2), g.fill(), g.textAlign = "center", g.fillStyle = "#15130f", g.font = "46px Block", g.fillText("CITY WORKS", 0, 0), g.fillText("1913", 0, 57), g.fillStyle = "#9a8e7c", g.fillText("CITY WORKS", -2, -2), g.fillText("1913", -2, 55);
  });
}
function iron4(root, map) {
  let detail = new Batch(), ends = billets(map), stem3 = new Batch(ends.flat);
  for (let side3 of [-1, 1]) {
    rails(stem3, side3), curl(ends, stem3, side3);
    for (let i = 0; i < 6; i++) {
      let z = side3 < 0 && i === 5 ? -72.04 : 5 - 16 * i;
      detail.box(side3 * 6.26, 0.012, z, 0.36, 0.025, 0.82, 2170394);
      for (let j = -6; j <= 6; j++) detail.box(side3 * 6.26, 0.026, z + j * 0.058, 0.33, 0.016, 0.025, 6773834);
      detail.box(side3 * 6.28, 0.029, z, 0.037, 0.01, 0.75, 5657420);
    }
  }
  let cover = new T36.MeshPhongMaterial({ map: grate(), shininess: 31, specular: 4274483 });
  for (let [x, z] of [[2.42, -4], [-3.24, -13], [3.63, -40], [-2.4, -61], [1.8, -78]]) {
    let disc2 = new T36.Mesh(new T36.CircleGeometry(0.48, 40), cover);
    disc2.rotation.x = -Math.PI / 2, disc2.position.set(x, 0.011, z), disc2.receiveShadow = !0, root.add(disc2);
  }
  detail.flush(root, !1), fastenings(root, stem3), stem3.flush(root, !1).name = "Market Street • chairs and joints", ironwork(ends, root, "broken rails");
}
var helpers = `
varying vec3 vRoad;
uniform sampler2D reflection;
varying vec4 vReflect;
uniform float wetPower;
float ripple(vec2 p){vec2 g=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 vec4 s=vec4(0.,1.,37.,38.)+g.x+37.*g.y;
 vec4 v=fract(sin(s*.8214)*25283.351);
 return mix(mix(v.x,v.y,f.x),mix(v.z,v.w,f.x),f.y);}
`, bent2 = `
 vec3 face=normalize(cross(dFdx(-vViewPosition),dFdy(-vViewPosition)));
 normal=normalize(mix(normal,face,smoothstep(.0005,.035,curl)));
`, sheen = `
 float stone=texture2D(map,vMapUv).r;
 float side=abs(vRoad.x);
 float curb=1.-smoothstep(5.61,6.58,side);
 float axle=smoothstep(1.1,1.48,side)*(1.-smoothstep(3.7,4.82,side));
 vec2 pt=vRoad.xz;
 float w=ripple(pt*.62)*.55+ripple(pt*2.28)*.29+ripple(pt*6.47)*.16;
 float puddle=smoothstep(.5,.63,w+.11*(1.-curb)-.11*axle+.055*(.67-stone));
 float fres=pow(1.-max(.0,dot(normal,normalize(vViewPosition))),3.);
 vec2 u=.5+.5*vReflect.xy/max(vReflect.w,.01);
 float distortion=(stone-.24)*(.042-puddle*.033);
 u+=vec2(ripple(pt*5.)-.5,1.)*distortion;
 vec3 env=texture2D(reflection,u,1.).rgb;
 float safe=step(.002,min(min(u.x,1.-u.x),min(u.y,1.-u.y)));
 float reflectance=(.05+.12*fres+(.21+fres*.44)*puddle)*wetPower*safe*(1.-smoothstep(.002,.03,curl));
 outgoingLight=mix(outgoingLight*(.79+.22*curb)*(1.-puddle*.28),env,reflectance);
`;
function hasStreet(cam) {
  let { x, y } = cam.position, m = cam.matrixWorld.elements, h4 = Math.tan(cam.fov * Math.PI / 360), s = Math.sign(x);
  if (-m[9] - h4 * (Math.abs(m[5]) + cam.aspect * Math.abs(m[1])) > 1e-3) return !1;
  let edge4 = Math.abs(x) - 6.55;
  if (edge4 <= 0 || y <= 0.05) return !0;
  let plane = (j) => s * y * m[j] - edge4 * m[j + 1];
  return -plane(8) - h4 * (Math.abs(plane(4)) + cam.aspect * Math.abs(plane(0))) < 0.021;
}
function makePaving(scene, setts, small, cement, cotton, stockEdge) {
  let root = new T36.Group();
  scene.add(root);
  let target = new T36.WebGLRenderTarget(576, 352, { colorSpace: T36.SRGBColorSpace, generateMipmaps: !0, minFilter: T36.LinearMipMapLinearFilter }), virtual = new T36.PerspectiveCamera(), vp2 = new T36.Matrix4(), power = { value: 1 }, road = new T36.MeshPhongMaterial({
    map: setts,
    vertexColors: !0,
    bumpMap: setts,
    bumpScale: 0.019,
    color: 14537932,
    specular: 4605508,
    shininess: 24
  });
  road.onBeforeCompile = (s) => {
    s.uniforms.roadVP = { value: vp2 }, s.uniforms.reflection = { value: target.texture }, s.uniforms.wetPower = power, s.vertexShader = `varying vec3 vRoad; varying vec4 vReflect; uniform mat4 roadVP;
` + s.vertexShader.replace("#include <worldpos_vertex>", `#include <worldpos_vertex>
 vRoad=position;vReflect=roadVP*vec4(position,1.);vMapUv=position.xz*vec2(1.,-1.)/1.94;vBumpMapUv=vMapUv;`), s.fragmentShader = helpers + s.fragmentShader.replace("#include <normal_fragment_begin>", `#include <normal_fragment_begin>
 float curl=vRoad.y-.001;` + bent2).replace("#include <opaque_fragment>", sheen + `
#include <opaque_fragment>`);
  };
  let walk = new T36.MeshPhongMaterial({ map: cement, vertexColors: !0, specular: 1907478, shininess: 9 });
  walk.onBeforeCompile = (s) => {
    s.vertexShader = `varying float curl;
` + s.vertexShader.replace("#include <uv_vertex>", `#include <uv_vertex>
 curl=position.y-.15;vMapUv=vec2(position.x-sign(position.x)*6.53,-position.z+.31)/1.52;`), s.fragmentShader = `varying float curl;
` + helpers.slice(helpers.indexOf("float ripple")) + s.fragmentShader.replace("#include <normal_fragment_begin>", "#include <normal_fragment_begin>" + bent2).replace("#include <map_fragment>", scored).replace("#include <specularmap_fragment>", `#include <specularmap_fragment>
 specularStrength+=wash*1.8;`);
  }, iron4(root, stockEdge);
  let slips = makeRifts(root, road, walk, cotton, stockEdge), previous = new T36.Vector3(0, 999, 0), last = -100, lastYaw = 50;
  return {
    target,
    root,
    slips,
    reflect(renderer, cam, t, quality) {
      if (!hasStreet(cam)) {
        last = -100;
        return;
      }
      let moved = previous.distanceToSquared(cam.position) > 7e-3 || Math.abs(lastYaw - cam.rotation.y) > 0.016;
      t >= last && t - last < (moved ? small ? 0.08 : 0.04 : quality < 0.76 ? 0.26 : 0.13) || (previous.copy(cam.position), last = t, lastYaw = cam.rotation.y, virtual.copy(cam), renderer.shadowMap.needsUpdate || virtual.layers.set(6), virtual.position.y = -cam.position.y, virtual.rotation.set(-cam.rotation.x, cam.rotation.y, -cam.rotation.z, "YXZ"), virtual.updateMatrixWorld(), vp2.multiplyMatrices(virtual.projectionMatrix, virtual.matrixWorldInverse), root.visible = !1, renderer.setRenderTarget(target), renderer.render(scene, virtual), root.visible = !0);
    },
    resize(w2, h4) {
      let k = Math.min((small ? 416 : 704) / Math.max(w2, h4), 1);
      target.setSize(Math.round(k * w2), Math.round(k * h4)), last = -100;
    }
  };
}

// fibers.js
import * as T38 from "three";

// filaments.js
import * as T37 from "three";
function filaments(scene, height2, small) {
  let r2 = random(17246), sin24 = Math.sin, cos20 = Math.cos, pos3 = [], rgb2 = [], ix = [];
  function tuft(x, z, angle, len, wide, lift, phase, tint2, count) {
    let a2 = cos20(angle), b2 = sin24(angle), bend3 = (r2() - 0.5) * len * 0.4, swirl = (r2() - 0.5) * 8, m = Math.max(7, Math.round(len * 9 + 6)), y0 = height2(x, z), y1 = height2(x + a2 * len, z + b2 * len);
    if (!(Math.abs(y1 - y0) > 0.56 + len * 0.29))
      for (let k = 0; k < count; k++) {
        let bright = 0.7 + r2() * 0.33, dx = (r2() - 0.5) * wide * 5, rad3 = k === 0 ? wide : wide * (0.067 + r2() * 0.21), curl2 = r2() * 0.5 - 0.25;
        for (let i = 0; i <= m; i++) {
          let t = i / m, arch2 = sin24(Math.PI * t), u = phase + swirl * t, w2 = (0.88 + sin24(phase + t * 9) * 0.12) * rad3 * (6e-3 + arch2 ** 0.41), shift = dx + arch2 * (bend3 + sin24(phase + t * 9) * 0.038 + curl2 * 0.024), X = x + a2 * t * len - b2 * shift, Z = z + b2 * t * len + a2 * shift, Y = (1 - t) * y0 + t * y1 + arch2 * lift - 0.042 + arch2 * sin24(t * 12 + phase) * 0.032 + arch2 * dx * 1.7;
          for (let j = -1; j <= 1; j++) {
            let v = w2 * j * cos20(u);
            pos3.push(X - b2 * v, Y + w2 * (j * sin24(u) + (j === 0 ? 0.26 : 0)), Z + a2 * v);
            let g = tint2 * bright * (j === 0 ? 1 : 0.81);
            rgb2.push(g, g * 0.918, g * 0.746);
          }
          if (i) {
            let h4 = pos3.length / 3 - 3;
            ix.push(h4 - 3, h4, h4 - 2, h4 - 2, h4, h4 + 1, h4 - 2, h4 + 1, h4 - 1, h4 - 1, h4 + 1, h4 + 2);
          }
        }
      }
  }
  for (let i = 0; i < (small ? 662 : 1390); i++) {
    let broad = i % 11 === 0, x = (r2() - 0.5) * (i % 4 ? 5.36 : 12), z = r2() * 27 - 14, lane = 1 - smooth(0.4, 1.65, Math.abs(x)), len = 0.135 + r2() ** 2 * (broad ? 1.64 : 0.915), angle = r2() * Math.PI * 2, w2 = (broad ? 0.017 : 6e-3) + r2() ** 2 * (broad ? 0.036 : 0.016), high = 0.029 + len * (0.02 + r2() ** 3 * 0.37) * (1 - lane * 0.43);
    tuft(x, z, angle, len, w2, high, r2() * 6.28, 0.73 + 0.37 * r2(), broad ? 4 : 1);
  }
  let geometry = new T37.BufferGeometry();
  geometry.setAttribute("position", new T37.Float32BufferAttribute(pos3, 3)), geometry.setAttribute("color", new T37.Float32BufferAttribute(rgb2, 3)), geometry.setIndex(ix), geometry.computeVertexNormals();
  let threads = new T37.Mesh(geometry, new T37.MeshPhongMaterial({
    vertexColors: !0,
    side: T37.DoubleSide,
    emissive: 3286038,
    specular: 7758925,
    shininess: 15
  }));
  threads.name = "Cotton and baryta", scene.add(threads);
}
function gossamer(scene, height2, mask, small) {
  let p2 = [], ix = [], uv = [], tone = [], r2 = random(87346), { sin: sin24, cos: cos20, PI: PI21 } = Math;
  function strip3(n, point, upper, lower, fade, pale, force = 1) {
    let length = 0.57 + r2() * 0.42, first = r2() * (1 - length), reverse2 = r2() < 0.5;
    for (let j = 0; j <= n; j++) {
      let t = j / n, u = first + (reverse2 ? 1 - t : t) * length, a2 = p2.length / 3, v = point(t), pulse2 = fade * smooth(0, 0.098, t) * smooth(0, 0.098, 1 - t);
      for (let k = 0; k <= 2; k++) {
        let h4 = k / 2;
        p2.push(v.x + h4 * v.dx, v.y + h4 * v.dy, v.z + h4 * v.dz), uv.push(u, 1 - (lower * (1 - h4) + upper * h4) / 704);
        let q2 = pale * (0.87 + 0.13 * sin24(t * 12 + 1.2)) * (1 + h4 * force);
        tone.push(q2, q2 * 0.904, q2 * 0.704, pulse2 * (k === 1 ? 1 : 0.853));
      }
      j && ix.push(a2 - 3, a2, a2 + 1, a2 - 3, a2 + 1, a2 - 2, a2 - 2, a2 + 1, a2 + 2, a2 - 2, a2 + 2, a2 - 1);
    }
  }
  for (let side3 of [-1, 1])
    for (let j = 0; j < 12; j++) {
      let start = 8.05 - j * 1.92 + 0.23 * r2(), length = 1.82 + 1.03 * r2(), lean = (r2() - 0.68) * 0.482, lift = 0.78 + r2() * 0.911, hue = j % 3 === 0 ? 0.336 : 0.086;
      strip3(small ? 16 : 24, (t) => {
        let z = start - length * t, x = 0, best = -20, y = 0;
        for (let a2 = 1.295; a2 < 2.16; a2 += 0.055) {
          let xx = side3 * a2, py = height2(xx, z), score = py - 0.24 * (a2 - 1.26);
          score > best && (x = xx, best = score, y = py);
        }
        return { x, y: y - 0.069, z, dx: side3 * (lean - 0.551), dy: lift + 0.043 * sin24(t * 9.3), dz: t * 0.37 - 0.23 };
      }, 9, 418, 0.78, hue, 0.26);
    }
  for (let j = 0; j < (small ? 79 : 140); j++) {
    let side3 = j % 2 ? 1 : -1, z02 = r2() * 23 - 13.41, x02 = side3 * (0.766 + r2() * 0.991), w2 = r2() ** 2, thick = 0.069 + w2 * 0.291, h4 = 0.15 + w2 * 0.692, x1 = side3 * (1.3 + r2() * 0.62), z1 = z02 - 0.19 - r2() * 1.79, y0 = height2(x02, z02), y1 = height2(x1, z1), turn7 = r2() * 4.36, bend3 = 0.15 + r2() * 0.52, tint2 = j % 3 ? 0.129 : 0.843;
    strip3(small ? 12 : 18, (t) => {
      let s = sin24(PI21 * t), q2 = t * 3.84 + turn7, wide = thick * (0.49 + s * 0.51), xx = x02 + (x1 - x02) * t - side3 * s * (bend3 + 0.092 * sin24(q2 + t * 3)), zz = z02 + (z1 - z02) * t + s * cos20(q2) * 0.18, yy = y0 + (y1 - y0) * t + s * (h4 + sin24(6 * t + turn7) * 0.12) - 0.057, dx = side3 * wide * cos20(q2), dy = wide * sin24(q2), dz = wide * 0.37 * sin24(q2 + 0.84);
      return { x: xx - dx * 0.5, y: yy - dy * 0.5, z: zz - dz * 0.5, dx, dy, dz };
    }, 435, 693, 0.59 + r2() * 0.32, tint2, 0.32);
  }
  let g = new T37.BufferGeometry();
  for (let [name, data, n] of [["position", p2, 3], ["uv", uv, 2], ["color", tone, 4]])
    g.setAttribute(name, new T37.Float32BufferAttribute(data, n));
  g.setIndex(ix);
  let mat3 = new T37.MeshBasicMaterial({
    vertexColors: !0,
    side: T37.DoubleSide,
    transparent: !0,
    depthWrite: !1,
    alphaMap: mask,
    alphaTest: 0.014,
    forceSinglePass: !0
  }), threads = new T37.Mesh(g, mat3);
  threads.name = "Splitting ends", threads.renderOrder = 2, scene.add(threads);
}

// fibers.js
var grainScale = 0.68, gauge = 0.725 * grainScale, grade = 0.038 * grainScale, seam = (z) => (Math.sin(z * 0.64) * 0.15 + Math.sin(z * 0.21) * 0.212) * smooth(2.3, 8, z);
function grid3(small) {
  let half5 = [0, 0.081, 0.168, 0.242];
  for (let off of [-0.18, -0.109, -0.072, -0.047, -0.029, -0.022, -0.012, 0, 0.011, 0.024, 0.033, 0.054, 0.083, 0.14, 0.21, 0.32]) half5.push(gauge + off);
  function fill(n, end) {
    let start = half5.at(-1);
    for (let j = 1; j <= n; j++) half5.push(start + (end - start) * j / n);
  }
  return fill(small ? 20 : 33, 3.09), fill(small ? 31 : 53, 14.5), half5.slice(1).reverse().map((x) => -x).concat(half5);
}
function makeFibers(sheet, small, fringe3) {
  let scene = new T38.Scene(), cam = new T38.PerspectiveCamera(60, 1, 0.025, 100), r2 = random(4629), fog = 14928286;
  scene.background = new T38.Color(fog), scene.fog = new T38.FogExp2(fog, 0.076);
  let key = new T38.DirectionalLight(16770501, 3.1);
  key.position.set(-5, 2.04, -3), scene.add(key, new T38.HemisphereLight(16772052, 5912865, 1.5));
  let c = surface(256, 256, { willReadFrequently: !0 });
  c.drawImage(sheet.image, 0, 0, 256, 256);
  let data = c.getImageData(0, 0, 256, 256).data;
  function height2(x, z) {
    let u = Math.floor((x + 14.5) * 1536 / 29) & 255, v = Math.floor((z + 27) * 2304 / 44) & 255, sample4 = data[(u + v * 256) * 4] / 255, ridge = smooth(0.67, 1.7 + Math.sin(z * 1.82 + x) * 0.38, Math.abs(x - seam(z))), distance2 = Math.abs(Math.abs(x - seam(z)) - gauge), swell = (sample4 - 0.59) * 0.695 + 0.044 * Math.sin(x * 14 + z * 5) + 0.021 * Math.cos(z * 21) + ridge * (1.72 + 0.43 * Math.sin(x + z) + 0.12 * Math.cos(z * 3.42 + x)) * (1 - smooth(8, 20, -z)), flash2 = Math.sin(z * 8.1 + x * 23) * 0.42 + sample4 * 0.7, height3 = grade - (0.037 + 0.014 * flash2) * smooth(0.012, 0.04, distance2) + 0.054 * smooth(0.048, 0.155, distance2), mix2 = smooth(0.023, 0.283, distance2);
    return height3 + (swell - height3) * mix2;
  }
  let cols2 = grid3(small), rows3 = small ? 184 : 326, g = new T38.PlaneGeometry(29, 44, cols2.length - 1, rows3);
  g.rotateX(-Math.PI / 2), g.translate(0, 0, -5);
  let attr = g.attributes.position, col = [];
  for (let i = 0; i < attr.count; i++) {
    let z = attr.getZ(i), dx = cols2[i % cols2.length], x = dx + seam(z) * (1 - smooth(1.1, 3, Math.abs(dx))), y = height2(x, z), d2 = Math.abs(Math.abs(dx) - gauge);
    attr.setXY(i, x, y), g.attributes.uv.setX(i, (x + 14.5) / 29);
    let print = 1 - smooth(0.052, 0.163, d2), rim7 = 1 - smooth(6e-3, 0.026, d2), fleck = Math.sin(z * 6.72 + dx * 22.1) * 0.096 + Math.cos(z * 24.7 - dx * 42) * 0.083, k = (0.69 + 0.176 * y) * (1 - print * (0.852 + fleck * 0.65) + rim7 * (1.07 + fleck));
    col.push(k, k * (0.934 + 0.04 * rim7), k * (0.829 + 0.15 * rim7));
  }
  g.setAttribute("color", new T38.Float32BufferAttribute(col, 3)), g.computeVertexNormals();
  let tex = sheet;
  tex.repeat.set(6, 9), tex.needsUpdate = !0;
  let stock2 = new T38.MeshPhongMaterial({ map: tex, bumpMap: tex, bumpScale: 0.046, vertexColors: !0, shininess: 13, emissive: 2301464, specular: 3747624 });
  stock2.onBeforeCompile = (s) => {
    let carry = `varying vec3 crossGrain;
`;
    s.vertexShader = carry + s.vertexShader.replace("#include <uv_vertex>", `
   #include <uv_vertex>
   float rim=smoothstep(.13,.66,position.y)*smoothstep(.104,.76,1.-abs(normal.y));
   float lane=sign(position.x);
   vec2 side=vec2(-position.z+lane*.39*position.x,
    position.y+lane*position.x*.161+.056*sin(position.z*3.3+position.y));
   crossGrain=vec3(side*vec2(.322,.39),rim);
   vBumpMapUv.x+=lane*.124*max(0.,position.y-.062);
  `), s.fragmentShader = carry + s.fragmentShader.replace("#include <map_fragment>", `
   vec3 face=texture2D(map,vMapUv).rgb;
   vec3 slope=texture2D(map,crossGrain.xy).rgb;
   float wash=smoothstep(.13,.97,crossGrain.z);
   diffuseColor.rgb*=mix(face,slope*.891+.033,wash*.951);
  `);
  }, scene.add(new T38.Mesh(g, stock2));
  let foot2 = paperSurface(attr, cols2.length, rows3);
  filaments(scene, foot2, small), fringe3.colorSpace = T38.NoColorSpace, gossamer(scene, foot2, fringe3, small);
  let n = small ? 490 : 945, silver5 = new T38.InstancedMesh(new T38.IcosahedronGeometry(1, 0), new T38.MeshPhongMaterial({
    color: 4472637,
    flatShading: !0,
    shininess: 19,
    specular: 14341320
  }), n), set = new T38.Object3D();
  for (let j = 0; j < n; j++) {
    let x = r2() * 7 - 3.5, z = r2() * 24 - 12, a2 = 8e-3 + r2() ** 2 * 0.052;
    set.position.set(x, foot2(x, z) - a2 * 0.16, z), set.rotation.set(0.3 - r2() * 0.6, r2() * 6, r2()), set.scale.set(a2 * 1.15, a2 * 0.59, a2), set.updateMatrix(), silver5.setMatrixAt(j, set.matrix);
  }
  scene.add(silver5);
  let specks = new T38.BufferGeometry(), pts = [];
  for (let i = 0; i < 1e3; i++) pts.push((r2() - 0.5) * 15, r2() * 4, r2() * 30 - 18);
  specks.setAttribute("position", new T38.Float32BufferAttribute(pts, 3));
  let dustMap = particle(), dust = new T38.Points(specks, new T38.PointsMaterial({ map: dustMap, color: 16774102, size: 0.039, transparent: !0, opacity: 0.58, depthWrite: !1 }));
  return scene.add(dust), { scene, cam, stock: [tex, dustMap, fringe3], warm: (renderer) => renderer.compileAsync(scene, cam), render(renderer, t, aspect, field) {
    let dive = smooth(5.35, 8.45, t), fly = smooth(6.5, 11.5, t), z = 9 - 20 * fly, lock = smooth(7.71, 8.73, t), y = (8.5 - 7.82 * dive) * (1 - lock) + grainScale * (1.49 + 0.125 * smooth(9.3, 11.36, t)) * lock;
    cam.aspect = aspect, cam.fov = 54 + 9 * dive + (field - 63) * smooth(6.64, 8.73, t), cam.updateProjectionMatrix();
    let ahead = 0.1 + 3.8 * dive, dy = (0.24 + smooth(8, 10.2, t) * 1.02 - y) * (1 - lock) - Math.tan(0.042) * ahead * lock;
    cam.position.set(seam(z) * 0.76 * (1 - lock), y, z), cam.lookAt(seam(z - 2) * dive * (1 - lock), y + dy, z - ahead), dust.position.x = Math.sin(t * 0.83) * 0.28, dust.position.y = (t - 6) * 0.063, renderer.render(scene, cam);
  }, dispose() {
    scene.traverse((m) => {
      m.geometry?.dispose(), m.material?.dispose();
    }), tex.dispose(), dustMap.dispose(), fringe3.dispose(), fringe3.image?.close?.(), fringe3.image = null;
  } };
}
function paperSurface(attr, width, rows3) {
  let p2 = attr.array, step = width * 3;
  return (x, z) => {
    let at = Math.min(rows3 - 1e-4, Math.max(0, (z + 27) * rows3 / 44)), j = Math.floor(at), t = at - j, s = 1 - t, base2 = j * step, left = 0, right = width - 1;
    for (; right - left > 1; ) {
      let mid = left + right >> 1, k = base2 + mid * 3;
      x < s * p2[k] + t * p2[k + step] ? right = mid : left = mid;
    }
    let a2 = base2 + left * 3, b2 = a2 + step, c = b2 + 3, d2 = a2 + 3;
    return x < s * p2[d2] + t * p2[b2] ? s * p2[a2 + 1] + t * p2[b2 + 1] + (x - s * p2[a2] - t * p2[b2]) * (p2[d2 + 1] - p2[a2 + 1]) / (p2[d2] - p2[a2]) : s * p2[d2 + 1] + t * p2[c + 1] + (x - s * p2[d2] - t * p2[c]) * (p2[c + 1] - p2[b2 + 1]) / (p2[c] - p2[b2]);
  };
}

// glimpse.js
import * as T39 from "three";
function dazzle() {
  return paint(256, 256, (g) => {
    g.translate(128, 128);
    function spill2(x, y, a2, t) {
      g.save(), g.rotate(t), g.scale(x, y);
      let tint2 = g.createRadialGradient(0, 0, 0, 0, 0, 1);
      for (let [u, c] of [[0, 1], [0.042, 0.824], [0.12, 0.477], [0.28, 0.254], [0.52, 0.121], [1, 0]])
        tint2.addColorStop(u, "rgba(255," + Math.floor(253 - u * 48) + "," + Math.floor(232 - u * 111) + "," + a2 * c + ")");
      g.fillStyle = tint2, g.fillRect(-1, -1, 2, 2), g.restore();
    }
    spill2(125, 125, 0.594, 0), spill2(32, 32, 1, 0);
    for (let i = 0; i < 3; i++) spill2(i ? 81 : 125, 4.55, i ? 0.571 : 0.908, i * Math.PI / 3 - 0.12);
    spill2(10, 10, 0.938, 0);
  });
}
function inPassing(scene, reduce) {
  if (reduce) return () => {
  };
  let map = dazzle(), root = new T39.Group(), pos3 = new T39.Vector3();
  root.name = "One glance of light", scene.add(root);
  function on(x, y, z, d2, t, peak) {
    let m = new T39.MeshBasicMaterial({
      map,
      transparent: !0,
      fog: !1,
      opacity: 0,
      depthWrite: !1,
      blending: T39.AdditiveBlending
    }), mark = new T39.Mesh(new T39.PlaneGeometry(d2, d2), m);
    return root.add(mark), mark.renderOrder = 6, mark.position.set(x, y, z), mark.visible = !1, { mark, t, peak, at: -1 };
  }
  let mirror2 = on(-4.244, 1.208, -7.479, 1.576, 1.571, 1.17), bowl = on(-11.554, 1.77, -6.027, 1.636, 0.979, 1.25), edge4 = on(-6.604, 0.1766, -6.814, 0.297, 0.693, 1.143), now = 0;
  function strike(o, here, cam, lag) {
    let { mark, t, peak } = o;
    if (mark.visible = !1, !here || o.at >= 0 && now > o.at + t || (pos3.copy(mark.position).project(cam), Math.abs(pos3.x) > 0.966 || Math.abs(pos3.y) > 0.883 || pos3.z > 1 || pos3.z < 0)) return;
    o.at < 0 && (o.at = now + lag);
    let u = (now - o.at) / t;
    if (u <= 0) return;
    let a2 = smooth(0, 0.465, u) * (1 - smooth(0.479, 1, u));
    mark.material.opacity = peak * a2 * (0.806 + 0.194 * Math.cos(6.94 * (u - 0.46))), mark.scale.setScalar(0.462 + 0.538 * a2), mark.quaternion.copy(cam.quaternion), mark.rotateZ(0.126 * (u - 0.4)), mark.visible = a2 > 2e-3;
  }
  return (cam, s) => {
    if (root.visible = !1, !cam || s.phase !== "walk" || s.found?.size !== 0 || s.seenEnd || s.zoom > 3) return;
    let eye = cam.position;
    eye.z < -5.37 || eye.z > 7 || eye.x > 3.12 || eye.x < -9.41 || (root.visible = !0, now = s.time, strike(mirror2, s.clock >= 1.128 && eye.z > 0.58 && eye.x > -1.48, cam, 0), strike(bowl, eye.z > -3.41 && (s.clock > 0.847 || eye.x < -0.47), cam, 0.067), !(edge4.at < 0 && eye.distanceToSquared(edge4.mark.position) > 27.67) && strike(edge4, eye.distanceToSquared(edge4.mark.position) > 5.28, cam, 0.014));
  };
}

// keepsakes.js
import * as T42 from "three";

// metal.js
import * as T40 from "three";
function metal2(tint2, map = null, shine = 0.65) {
  let m = new T40.MeshPhongMaterial({ map, color: tint2, shininess: 63, specular: 16503928 });
  return m.customProgramCacheKey = () => "chased" + shine, m.onBeforeCompile = (s) => {
    let env = `
   vec3 R=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
   float u=atan(R.x,R.z);
   float street=smoothstep(-.35,.5,R.y);
   float strip=abs(sin(3.*u+R.y*.13));
   float gleam=(1.-smoothstep(.07,.18,strip))*(.4+.65*street);
   float shade=1.-smoothstep(.15,.78,R.y);
   float panes=smoothstep(.26,.47,abs(sin(u*16.)))*
     (1.-smoothstep(.08,.13,abs(R.y-.087)));
   float soft=pow(max(dot(R,normalize(vec3(.31,.73,-.33))),0.),7.);
   vec3 gold=vec3(1.,.616,.151);
   vec3 env=gold*(.136+street*.68+shade*(.62*gleam+panes*.26-.162*strip));
   env+=vec3(1.,.94,.76)*(soft*.72+.136*gleam);
   float etch=clamp(diffuseColor.r*1.37,.063,1.);
   outgoingLight=mix(outgoingLight,env*etch,${shine})+.24*reflectedLight.directSpecular;
  `;
    s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", env + `
#include <opaque_fragment>`);
  }, m;
}
function weddingBand(root, map) {
  let section2 = [
    [0.915, 0.028, 0.98, 0.917],
    [0.963, 0.04, 0.95, 0.93],
    [0.989, 0.14, 0.84, 0.96],
    [1, 0.36, 0.66, 0.99],
    [1, 0.595, 0.413, 0.72],
    [0.987, 0.82, 0.182, 0.44],
    [0.966, 0.946, 0.066, 0.29],
    [0.934, 1, 0.013, 0.162],
    [0.91, 0.98, 0.044, 0.057],
    [0.883, 0.855, 0.132, 0.021],
    [0.88, 0.164, 0.926, 0.075],
    [0.892, 0.06, 0.976, 0.36],
    [0.915, 0.028, 0.98, 0.917]
  ], alloy2 = new T40.MeshPhongMaterial({ map, shininess: 55, specular: 7492402 });
  alloy2.customProgramCacheKey = () => "rolled", alloy2.onBeforeCompile = (s) => {
    let coat3 = `
   vec3 r=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
   float t=atan(r.x,r.z);
   float strip=exp(-38.*abs(cos(2.*t+.35*r.y)));
   float light=pow(max(0.,dot(r,normalize(vec3(.61,.65,.27)))),12.);
   vec3 tint=vec3(1.,.718,.28);
   outgoingLight=mix(outgoingLight,diffuseColor.rgb*1.02,.883)
    +tint*(.175*strip+.32*light)*(.24+diffuseColor.r);
  `;
    s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", coat3 + `
#include <opaque_fragment>`);
  };
  let curve2 = section2.map(([r2, y]) => new T40.Vector2(r2 * 0.0195, y * 53e-4));
  for (let back4 of [!1, !0]) {
    let geo = new T40.LatheGeometry(curve2, 94, back4 ? Math.PI / 2 : -Math.PI / 2, Math.PI), { uv } = geo.attributes, [a2, b2, c, d2] = rect4(back4 ? "inside" : "outside");
    for (let i = 0; i < uv.count; i++) {
      let v = section2[i % section2.length][back4 ? 2 : 3], u = uv.getX(i);
      uv.setXY(i, a2 + c * (back4 ? 1 - u : u), b2 + d2 * (1 - v));
    }
    let part = new T40.Mesh(geo, alloy2);
    part.position.y = 13e-5, part.receiveShadow = !0, root.add(part);
  }
}
function trolleyFare(root, map) {
  let outer2 = new T40.Shape(), s = 0.02296 / 252;
  outer2.absarc(0, 0, 0.02296, 0, Math.PI * 2, !1);
  let hole = new T40.Path(), cx = 14 * s, cy = -46 * s, r2 = 52.7 * s;
  hole.moveTo(-24 * s, -185 * s), hole.lineTo(-10 * s, -92 * s), hole.absarc(cx, cy, r2, -2.044, -1.098, !0), hole.lineTo(54 * s, -185 * s), hole.closePath(), outer2.holes.push(hole);
  let geom = new T40.ExtrudeGeometry(outer2, {
    depth: 395e-5,
    bevelSize: 25e-5,
    bevelThickness: 29e-5,
    bevelSegments: 2,
    curveSegments: 44
  });
  project(geom, "fare", 1 / (512 * s));
  let face2 = new T40.MeshPhongMaterial({
    map,
    bumpMap: map,
    bumpScale: 56e-5,
    color: 16775405,
    shininess: 23,
    specular: 8020801
  }), piece = new T40.Mesh(geom, [face2, metal2(8609847, null, 0.29)]);
  piece.rotation.x = -Math.PI / 2, piece.position.y = 43e-5, piece.receiveShadow = !0, root.add(piece);
  let edge4 = new T40.Mesh(new T40.TorusGeometry(0.02184, 41e-5, 7, 88), metal2(14990967, null, 0.46));
  edge4.rotation.x = -Math.PI / 2, edge4.position.y = 454e-5, root.add(edge4);
}

// benches.js
import * as T41 from "three";
function silhouette(kind) {
  let map = paint(192, 192, (g) => {
    function cast(dx, dy, blur, opacity) {
      let x = 96 + dx, y = 96 + dy;
      if (g.filter = "blur(" + blur + "px)", g.globalAlpha = opacity, g.fillStyle = "#110904", kind === "card") {
        g.fillRect(x - 64, y - 64, 128, 128);
        return;
      }
      g.beginPath(), g.arc(x, y, 65, 0, Math.PI * 2), g.fill();
    }
    let flat4 = kind === "card";
    cast(flat4 ? 6 : 17, flat4 ? 8 : 22, flat4 ? 7.5 : 9.5, 0.44), cast(flat4 ? 4 : 9, flat4 ? 4 : 13, 4.5, 0.49), cast(-2, -2, 3.7, 0.86), kind === "hoop" && (g.globalAlpha = 0.86, g.globalCompositeOperation = "destination-out", g.filter = "blur(4px)", g.beginPath(), g.arc(108, 107, 51, 0, Math.PI * 2), g.fill());
  });
  return new T41.MeshBasicMaterial({ map, transparent: !0, depthWrite: !1 });
}
var shades = () => ({ hoop: silhouette("hoop"), coin: silhouette("coin"), card: silhouette("card") }), up5 = [-Math.PI / 2, 0, 0];
function strip2(b2, bed, scraps, shade2) {
  let body2 = mat(scraps, { alphaTest: 0.44, side: T41.DoubleSide }), g = new T41.PlaneGeometry(0.116, 0.052, 31, 7), { uv, position: p2 } = g.attributes, a2 = -0.57, x = -0.069, z = -0.059;
  for (let n = 0; n < p2.count; n++) {
    let u = uv.getX(n), v = uv.getY(n);
    p2.setZ(n, 28e-5 + 63e-4 * (1 - u) ** 2 + 317e-5 * Math.sin(u * 7.5) * Math.min(1, (1 - u) * 2) + 3e-3 * (v - 0.5) ** 2 - 76e-5 * u);
  }
  g.computeVertexNormals(), b2.add(g, x, bed, z, 1, 1, 1, 16772818, body2, [-Math.PI / 2, 0, a2], [3e-3, 0.5055, 0.3273, 0.489]), b2.plane(x, bed + 12e-5, z, 0.168, 0.071, 16777215, shade2.card, [-Math.PI / 2, 0, a2]);
}
var planes = /* @__PURE__ */ new WeakMap();
function surface2(map) {
  return planes.has(map) || planes.set(map, new T41.MeshPhongMaterial({
    map,
    bumpMap: map,
    bumpScale: 62e-5,
    vertexColors: !0,
    specular: 3155739,
    shininess: 17
  })), planes.get(map);
}
function tile(i) {
  let wide = i % 2 === 1;
  return [((wide ? (i - 1) * 456 : i * 304) + 6) / 1824, (wide ? 6 : 614) / 1216, (wide ? 900 : 596) / 1824, 596 / 1216];
}
function frame2(b2, x, z, w2, h4, base2, rise3, rail, c, pale) {
  for (let s of [-1, 1]) {
    let a2 = s * (w2 - rail) * 0.5, d2 = s * (h4 - rail) * 0.5;
    b2.box(x + a2, base2 + rise3 * 0.5, z, rail, rise3, h4, c), b2.box(x, base2 + rise3 * 0.5, z + d2, w2 - 2 * rail, rise3, rail, c), b2.box(x + a2 * 0.994, base2 + rise3, z, rail * 0.38, rise3 * 0.087, h4, pale), b2.box(x, base2 + rise3, z + d2, w2 - 2 * rail, rail * 0.063, rail * 0.27, pale);
  }
}
function screw(b2, x, y, z, r2) {
  let head = new T41.CylinderGeometry(r2, r2 * 1.1, r2 * 0.4, 12);
  b2.add(head, x, y, z, 1, 1, 1, 9989686), b2.box(x, y + r2 * 0.22, z, 1.67 * r2, 0.04 * r2, r2 * 0.24, 3154708, null, [0, x * 261, 0]);
}
function kerb(b2, i, map, bed, r2) {
  let a2 = -sitting[i].turn;
  b2.basis = new T41.Matrix4().makeRotationY(a2);
  let width = i ? 0.349 : 0.269, h4 = i ? 0.372 : 0.488;
  if (b2.box(0, bed * 0.37, 0, width, bed * 1.17, h4, 4603963), b2.plane(0, bed, 0, width, h4, 16777215, map, up5, tile(i)), i) {
    b2.box(0, bed + 1e-3, -0.069, 0.333, 2e-3, 0.019, 3486254), b2.box(0, bed + 26e-4, -0.068, 0.323, 4e-3, 0.0125, 7562834), b2.rod([-0.155, bed + 6e-3, -0.065], [0.155, bed + 6e-3, -0.065], 142e-5, 11904394);
    for (let x of [-0.148, -0.068, 0.077, 0.151]) screw(b2, x, bed + 49e-4, -0.068, 36e-4);
  }
  let chip = new T41.IcosahedronGeometry(1, 0);
  for (let n = 0; n < 127; n++) {
    let x = (0.5 - r2()) * width, z = (0.5 - r2()) * h4;
    if (Math.hypot(x, z) < sitting[i].w * 0.533) continue;
    let k = 23e-5 + r2() ** 4 * 127e-5;
    b2.add(chip, x, bed + k * 0.28, z, k, k * 0.64, k * 1.5, r2() > 0.5 ? 5523252 : 10850924, null, [0, x * 75, 0]);
  }
  b2.basis = null;
}
function fallen(b2, i, bed, shades2, paper3) {
  let wing = [
    [15, 62, 92],
    [19, 58, 101],
    [28, 57, 110],
    [39, 57, 119],
    [66, 47, 115],
    [85, 42, 111],
    [126, 37, 110],
    [161, 40, 105],
    [198, 42, 99],
    [226, 46, 90],
    [241, 52, 82],
    [245, 59, 72]
  ], petal = [
    [10, 77, 87],
    [15, 63, 91],
    [28, 48, 101],
    [53, 37, 104],
    [83, 30, 105],
    [99, 33, 102],
    [114, 40, 96],
    [132, 50, 92],
    [141, 59, 86],
    [147, 64, 74]
  ], x = i ? -0.0315 : 0.066, z = i ? 0.0165 : 2e-3, a2 = i ? -1.088 : 0.204, w2 = i ? 0.025 : 0.016, h4 = i ? 71e-4 : 83e-4, slices = i ? wing : petal;
  b2.basis = new T41.Matrix4().makeRotationY(a2).setPosition(x, bed, z);
  let geo = new T41.PlaneGeometry(1, 1, slices.length - 1, 9), { uv, position: p2 } = geo.attributes, size = i ? 256 : 160;
  for (let j = 0; j < p2.count; j++) {
    let [l, top4, bottom] = slices[j % slices.length], f = 1 - uv.getY(j), r2 = (top4 + (bottom - top4) * f) / 128, m = l / size, y = 1 - Math.abs(f - 0.5) * 2, height2 = i ? 41e-5 + 18e-4 * y * Math.exp(-((m - 0.142) ** 2) * 214) + 73e-5 * m * m + 26e-5 * f : 16e-5 + 23e-4 * (0.36 + 0.23 * Math.sin(m * 9) + 0.58 * Math.cos(m * 4)) * y + 64e-5 * f;
    p2.setXYZ(j, (m - 0.5) * w2, height2 + (f - 0.5) ** 2 * 12e-4, (r2 - 0.53) * h4 * 1.66), uv.setXY(j, m, 1 - r2);
  }
  geo.computeVertexNormals(), b2.add(geo, 0, 0, 0, 1, 1, 1, 16777215, paper3, null, rect4(i ? "seed" : "bud")), b2.plane(13e-4, 7e-5, 6e-4, w2 * 1.48, h4 * 1.33, 16777215, shades2.coin, up5), b2.basis = null;
}
function plinth(b2, i, map, shade2, w2, h4, x = 0, z = 0) {
  let { bed } = sitting[i], base2 = bed - 2e-5;
  b2.plane(x + 13e-4, 2e-5, z + 82e-5, w2 * 1.45, h4 * 1.48, 16777215, shade2.card, up5), b2.box(x, base2 * 0.48, z, w2, base2, h4, i === 1 ? 6701861 : i === 3 ? 2569e3 : 5060135), b2.plane(x, bed, z, w2, h4, 16777215, map, up5, tile(i));
}
function slats(b2, map, shade2) {
  let a2 = -sitting[1].roll;
  b2.basis = new T41.Matrix4().makeRotationY(a2), plinth(b2, 1, map, shade2, 0.372, 0.278);
  for (let side3 of [-1, 1]) for (let y of [-0.107, -3e-3, 0.091]) {
    let x = 0.166 * side3;
    b2.plane(x, 0.0161, y, 0.015, 0.012, 16777215, shade2.coin, up5), screw(b2, x, 0.01638, y, 31e-4);
  }
  b2.basis = null;
}
function gouges(b2, shade2, bed, paper3) {
  let metal3 = new T41.MeshPhongMaterial({ map: paper3.map, vertexColors: !0, specular: 11639926, shininess: 27 });
  function steel2(key, x, z, a2, radius, profile) {
    let base2 = radius + 9e-5, shape3 = profile.map(([n, r2]) => new T41.Vector2(radius * r2, n * 0.068 / 624)), g = new T41.LatheGeometry(shape3, 19).rotateZ(-Math.PI / 2), { position: p2, uv } = g.attributes;
    for (let j = 0; j < p2.count; j++) {
      let [n, r2, mid, half5] = profile[j % profile.length], edge4 = (p2.getZ(j) * 0.499 - p2.getY(j) * 0.866) / Math.max(5e-5, radius * r2);
      uv.setXY(j, n / 624, 1 - (mid + edge4 * half5) / 128);
    }
    b2.basis = new T41.Matrix4().makeRotationY(a2).setPosition(x, bed, z), b2.add(g, 0, base2, 0, 1, 1, 1, 16777215, metal3, null, rect4(key)), b2.plane(0.068 * 0.5, 9e-5, 17e-4, 0.068 * 1.39, radius * 3.78, 16777215, shade2.coin, up5), b2.basis = null;
  }
  steel2(
    "graver",
    -4e-3,
    -0.027,
    -0.135,
    362e-5,
    [
      [5, 0, 65, 0],
      [24, 0.234, 65, 9],
      [50, 0.45, 64, 15],
      [102, 0.614, 64, 24],
      [114, 0.62, 63, 24],
      [125, 0.98, 67, 37],
      [163, 1, 63, 39],
      [182, 0.855, 62, 31],
      [202, 0.713, 62, 27],
      [382, 0.713, 64, 27],
      [427, 0.77, 62, 28],
      [438, 0.708, 64, 25],
      [621, 0.69, 66, 23],
      [621, 0, 66, 0]
    ]
  ), steel2(
    "punch",
    9e-3,
    -0.039,
    -0.185,
    455e-5,
    [
      [21, 0, 56, 0],
      [31, 0.22, 56, 8],
      [68, 0.373, 60, 17],
      [159, 0.454, 60, 19],
      [176, 0.46, 67, 29],
      [196, 0.966, 77, 45],
      [211, 0.99, 68, 49],
      [231, 0.96, 61, 46],
      [304, 0.924, 64, 47],
      [433, 0.861, 60, 41],
      [470, 0.98, 66, 50],
      [620, 0.97, 65, 49],
      [620, 0, 65, 0]
    ]
  );
}
function jewel(b2, map, paper3, shade2, tools) {
  let bed = sitting[2].bed, w2 = 0.169, h4 = 0.128;
  plinth(b2, 2, map, shade2, w2, h4, 8e-3, -4e-3), frame2(b2, 8e-3, -4e-3, w2, h4, bed, 6e-3, 52e-4, 6113588, 13017438), frame2(b2, 8e-3, -4e-3, w2 - 0.011, h4 - 0.011, bed, 138e-5, 11e-4, 4468248, 15059345), gouges(b2, shade2, bed, tools);
  let a2 = 0.205;
  b2.plane(-0.159, 8e-5, 0.014, 0.199, 0.123, 16777215, shade2.card, [-Math.PI / 2, 0, a2]), leaf2(b2, paper3, "band", 0.137, 0.0822, -0.159, 0.014, 13e-4, a2), b2.box(0.014, 0.0131, 0.061, 0.021, 0.012, 45e-4, 9730123);
  for (let x of [7e-3, 0.021]) screw(b2, x, 0.0192, 0.06, 135e-5);
}
function postOffice(b2, map, shade2) {
  let bed = sitting[3].bed;
  plinth(b2, 3, map, shade2, 0.328, 0.289, 0, -0.028), frame2(b2, 0, -0.011, 0.328, 0.289, bed, 0.01, 0.011, 3423023, 7496264), frame2(b2, 0, -0.011, 0.312, 0.274, bed, 3e-3, 3e-3, 1646619, 4738615);
  for (let x of [-0.158, 0.158]) for (let z of [-0.155, 0.095]) screw(b2, x, bed + 0.0105, z, 286e-5);
}
function setting(i, benches2, paper3, scraps, shade2, tools) {
  let r2 = random(1023 + i), { bed } = sitting[i], map = surface2(benches2), root = new T41.Group(), b2 = new Batch();
  return i === 1 ? slats(b2, map, shade2) : i === 2 ? jewel(b2, map, paper3, shade2, tools) : i === 3 ? postOffice(b2, map, shade2) : (kerb(b2, i, map, bed, r2), fallen(b2, i, bed, shade2, tools), i || strip2(b2, bed, scraps, shade2)), b2.flush(root, !1), root;
}

// keepsakes.js
function object(i, map, paper3, press2) {
  let b2 = new Batch(), root = new T42.Group(), { w: w2, h: h4, bed } = sitting[i];
  return i === 0 && (boss(root, map), stitch(b2)), i === 1 && leaf2(b2, paper3, "ticket", w2, h4), i === 2 && weddingBand(root, map), i === 3 && (leaf2(b2, paper3, "envelope", w2, h4), tucked(b2, press2, w2, h4), boss(root, map, !0)), i === 4 && trolleyFare(root, map), b2.flush(root, !1), root.position.y = bed, root;
}
function contact2(i, shade2) {
  let { w: w2, h: h4, bed } = sitting[i], shape3 = i === 2 ? shade2.hoop : i % 2 ? shade2.card : shade2.coin, face2 = new T42.Mesh(new T42.PlaneGeometry(w2 * 1.49, h4 * 1.49), shape3);
  return face2.position.set(w2 * (i % 2 ? 0.022 : 0.061), bed + 136e-6, h4 * (i % 2 ? 0.041 : 0.081)), face2.rotation.x = -Math.PI / 2, face2;
}
function makeKeepsakes(scene, evidence, benches2, scraps, news3) {
  let press2 = mat(news3, { side: T42.DoubleSide }), paper3 = mat(evidence, { side: T42.DoubleSide }), strip3 = new T42.Texture(evidence.image), select = contact(evidence, benches2, strip3);
  select && (strip3.colorSpace = evidence.colorSpace, strip3.anisotropy = evidence.anisotropy, strip3.needsUpdate = !0);
  let tools = select ? mat(strip3, { side: T42.DoubleSide }) : paper3, shade2 = shades(), radial2 = paint(128, 128, (g) => {
    let v = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    v.addColorStop(0, "#fffadfc9"), v.addColorStop(0.12, "#f5d17c72"), v.addColorStop(0.42, "#ffe4a33b"), v.addColorStop(1, "#ffce7700"), g.fillStyle = v, g.fillRect(0, 0, 128, 128);
  }), flare = particle(), pieces = clues.map(({ x, z, i }) => {
    let item = object(i, evidence, paper3, press2), holder = new T42.Group(), mark = contact2(i, shade2), mount = setting(i, benches2, paper3, scraps, shade2, tools);
    holder.add(mount, item, mark), scene.add(holder), holder.position.set(x, 0.1515, z), holder.rotation.y = sitting[i].turn;
    let halo = new T42.Mesh(new T42.PlaneGeometry(1.13, 1.13), new T42.MeshBasicMaterial({
      map: radial2,
      transparent: !0,
      depthWrite: !1,
      blending: T42.AdditiveBlending
    }));
    halo.rotation.x = -Math.PI / 2, halo.position.y = -85e-5, (i === 0 || i === 4) && (halo.scale.x = 0.68, halo.rotation.set(-Math.PI / 2, 0, -holder.rotation.y), halo.position.set(-0.185, halo.position.y, 0).applyAxisAngle(new T42.Vector3(0, 1, 0), -holder.rotation.y)), holder.add(halo);
    let embers = new T42.BufferGeometry(), p2 = [];
    for (let j = 0; j < 33; j++) p2.push(Math.cos(j * 37.8) * 0.21, (j / 32) ** 1.4 * 0.57 + 0.04, Math.sin(j * 8.67) * 0.19);
    embers.setAttribute("position", new T42.Float32BufferAttribute(p2, 3));
    let gold4 = new T42.Points(embers, new T42.PointsMaterial({
      map: flare,
      color: 16768661,
      size: 0.053,
      transparent: !0,
      blending: T42.AdditiveBlending,
      depthWrite: !1
    }));
    return holder.add(gold4), { holder, halo, gold: gold4, item, mount, mark };
  });
  return { pieces, update(t, h4, reduce, eye) {
    let tm = reduce ? 0 : t;
    pieces.forEach(({ holder, halo, gold: gold4, item, mount, mark }, i) => {
      let d2 = eye.distanceTo(holder.position), present = h4[i] < 0.15;
      if (holder.visible = d2 < 26, !holder.visible) return;
      mount.visible = d2 < 10, mount.visible && select?.(i), item.visible = mark.visible = present && d2 < 9.5;
      let lights = smooth(0.94, 2.02, d2) * (1 - smooth(21, 26, d2));
      if (halo.visible = gold4.visible = present && lights > 1e-3, !present) return;
      let pulse2 = Math.sin(tm * 2.6 + i * 3);
      halo.material.opacity = lights * (0.46 + 0.16 * pulse2) * (1 - h4[i]), gold4.position.y = 0.064 * pulse2, gold4.rotation.y = tm * 0.67 + i, gold4.material.opacity = lights * (0.81 + 0.19 * pulse2);
      let lift = smooth(0, 0.15, h4[i]);
      item.position.y = sitting[i].bed + lift * 0.38, item.rotation.x = lift * 1.4, item.scale.setScalar(1 - lift), mark.scale.setScalar(1 - lift);
    });
  } };
}

// people.js
import * as T44 from "three";

// heel.js
import * as T43 from "three";

// soles.js
var soles = [
  [401, 240, 15, 663, 146, 36],
  [418, 140, 9, 606, 122, 45],
  [220, 323, 4, 826, 293, 4],
  [347, 163, 51, 807, 127, 3],
  [288, 472, 4, 710, 214, 8],
  [193, 166, 11, 853, 207, 4],
  [136, 262, 5, 831, 118, 4],
  [309, 362, 9, 700, 152, 4],
  [174, 185, 4, 817, 195, 13],
  [214, 376, 4, 932, 47, 29],
  [139, 234, 4, 614, 253, 4, 880, 16, 9],
  [143, 281, 4, 890, 150, 7],
  [430, 234, 43, 699, 156, 4],
  [410, 124, 54, 695, 148, 9],
  [513, 395, 4],
  [223, 93, 2, 816, 208, 7],
  [27, 36, 4, 340, 155, 11, 709, 272, 18],
  [233, 216, 5, 540, 185, 4],
  [668, 644, 4],
  [416, 374, 4],
  [336, 373, 4],
  [284, 231, 3, 752, 399, 29],
  [227, 244, 21, 670, 129, 3],
  [275, 289, 2, 755, 475, 24],
  [254, 415, 4, 651, 173, 15],
  [179, 283, 22, 802, 202, 4],
  [589, 274, 4],
  [217, 195, 4, 838, 238, 31],
  [475, 455, 3],
  [383, 307, 4, 724, 128, 35],
  [448, 144, 3],
  [202, 400, 3, 712, 346, 3],
  [156, 176, 4, 745, 238, 5],
  [648, 430, 4],
  [195, 256, 21, 828, 313, 4],
  [200, 276, 6, 782, 189, 4],
  [444, 385, 4],
  [633, 554, 3],
  [427, 712, 3],
  [136, 252, 17, 825, 226, 4],
  [153, 143, 5, 726, 201, 4],
  [163, 302, 4, 797, 248, 4],
  [175, 205, 4, 702, 277, 10],
  [195, 176, 4, 846, 161, 4],
  [507, 505, 4],
  [459, 659, 4],
  [521, 407, 4],
  [186, 359, 4, 614, 219, 9],
  [487, 468, 5],
  [218, 231, 6, 793, 333, 4],
  [498, 380, 5],
  [288, 167, 6, 566, 215, 4],
  [203, 151, 4, 829, 249, 9],
  [508, 730, 4],
  [215, 235, 5, 812, 354, 11],
  [237, 460, 18, 696, 283, 4],
  [388, 425, 4],
  [534, 661, 4],
  [334, 150, 4, 827, 162, 12],
  [179, 338, 8, 760, 216, 4],
  [421, 620, 4],
  [600, 462, 4],
  [583, 661, 4],
  [184, 188, 4, 779, 181, 5],
  [759, 290, 4],
  [514, 379, 4],
  [620, 582, 3],
  [519, 176, 4],
  [202, 87, 4, 837, 137, 6],
  [158, 255, 11, 854, 267, 5],
  [162, 310, 3, 838, 304, 5],
  [311, 339, 4, 798, 300, 10],
  [349, 212, 4, 685, 212, 6],
  [535, 555, 4],
  [365, 342, 16, 784, 148, 4],
  [515, 582, 4],
  [227, 198, 19, 836, 328, 4],
  [294, 437, 12, 783, 413, 4],
  [464, 129, 8, 712, 163, 4],
  [482, 642, 4],
  [483, 407, 4],
  [337, 525, 4],
  [536, 748, 4],
  [511, 511, 4],
  [516, 588, 5],
  [502, 433, 3],
  [376, 383, 5, 805, 355, 5],
  [213, 108, 9, 821, 167, 4],
  [143, 271, 4, 830, 133, 9],
  [283, 400, 4, 756, 194, 7],
  [231, 268, 6, 822, 307, 4],
  [165, 132, 4, 844, 206, 11],
  [190, 153, 3, 843, 214, 4],
  [549, 694, 4],
  [191, 150, 7, 829, 147, 4],
  [170, 126, 7, 732, 300, 4],
  [288, 269, 5, 803, 188, 8],
  [325, 224, 4, 864, 258, 6],
  [222, 383, 5, 791, 392, 3],
  [232, 195, 5, 839, 300, 5],
  [441, 864, 4],
  [160, 259, 8, 846, 263, 5],
  [189, 279, 10, 862, 257, 4],
  [211, 189, 11, 844, 281, 5],
  [686, 469, 4],
  [435, 470, 5],
  [655, 487, 4],
  [252, 340, 5, 660, 381, 11]
];

// heel.js
function record(id) {
  let row2 = soles[id], marks3 = [], base2 = 1;
  for (let k = 0; k < row2.length; k += 3) {
    let u = row2[k] * 1e-3, h4 = row2[k + 2] * 1e-3;
    base2 = Math.min(h4, base2), marks3.push({ u, w: row2[k + 1] * 1e-3, h: h4, side: u > 0.5 ? 1 : -1 });
  }
  let gapFor = (side3) => {
    if (marks3.length === 1) return 0;
    let a2 = marks3.filter((m) => m.side === side3);
    return a2.length ? Math.min(...a2.map((m) => m.h)) - base2 : 0;
  }, drop = (gap) => gap * (0.88 - 0.62 * smooth(0.011, 0.037, gap)), l = gapFor(-1), r2 = gapFor(1);
  return {
    base: base2 + 91e-5,
    left: drop(l),
    right: drop(r2),
    marks: marks3,
    l,
    r: r2,
    beginL: drop(l),
    beginR: drop(r2),
    settled: 0
  };
}
function penumbra() {
  let m = new T43.MeshBasicMaterial({
    transparent: !0,
    depthWrite: !1,
    color: 1445383,
    polygonOffset: !0,
    polygonOffsetFactor: -1
  });
  return m.onBeforeCompile = (s) => {
    s.vertexShader = `attribute float load;varying vec3 pad;
` + s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
 pad=vec3(2.*position.xz,load);`), s.fragmentShader = `varying vec3 pad;
` + s.fragmentShader.replace("#include <opaque_fragment>", `
    vec2 q=pad.xy*pad.xy;
    float taper=1.-smoothstep(.02,1.,q.x+q.y);
    float roll=1.-smoothstep(.02,.417,q.x+.89*q.y);
    diffuseColor.a*=pad.z*mix(taper,roll,.46);
    #include <opaque_fragment>
   `);
  }, m;
}
function contacts2(group, count) {
  let plane = new T43.PlaneGeometry(1, 1).rotateX(-Math.PI * 0.5), mesh = new T43.InstancedMesh(plane, penumbra(), count * 5), density = new T43.InstancedBufferAttribute(new Float32Array(count * 5), 1);
  plane.setAttribute("load", density), mesh.frustumCulled = !1, mesh.instanceMatrix.setUsage(T43.DynamicDrawUsage), density.setUsage(T43.DynamicDrawUsage), mesh.name = "Soles • local occlusion", group.add(mesh);
  let M = new T43.Matrix4(), n = 0;
  function mark(x, z, c, s, w2, d2, k) {
    k < 0.01 || (M.set(c * w2, 0, s * d2, x, 0, 1, 0, 0.15127, -s * w2, 0, c * d2, z, 0, 0, 0, 1), density.setX(n, k), mesh.setMatrixAt(n++, M));
  }
  return { print(a2, x, z, c, s, pose2, stride, step, flip, fade, H) {
    let { base: base2, left, right, marks: marks3 } = a2.sole, wave = -a2.face * Math.sin(pose2), turn7 = Math.cos(pose2), drive = stride * (Math.asin(0.974 * turn7) / 1.342264253 - 1), W = a2.W;
    mark(x, z, c, s, W + 0.32, 0.47, 0.229 * fade), mark(x + 0.18, z + 0.139, 0.6, 0.8, 0.584, 0.996, 0.161 * fade);
    for (let m of marks3) {
      let drop = m.side === 1 ? right : left, lift = Math.max(0, H * (m.h - base2 - drop + 0.025 * step * Math.max(0, m.side * wave))), firm = 1 - smooth(2e-3, 0.105, lift), width = Math.max(m.w * W, 0.012), dx = (m.u - 0.5 + m.side * drive) * W * flip, depth = -drop * 2.53, ax = x + c * dx + s * depth, az = z - s * dx + c * depth, core = width < 0.042 ? 0.023 : 0.074, span = width * 1.47 + 2.75 * lift + core;
      mark(ax + 9e-3, az + 7e-3, c, s, span, core * 1.79 + lift * 2.08, (0.186 + 0.654 * firm) * fade);
    }
  }, finish() {
    mesh.count = n, n = 0, mesh.instanceMatrix.needsUpdate = density.needsUpdate = !0;
  } };
}

// cast.js
var placements = [
  [0, -7.58, -1.57, 1.045],
  [1, 8.27, 1.91, 0.99],
  [2, 9.59, -8.27, 1, 0.37],
  [3, -9.1, -10.87, 0.99],
  [4, -10.21, -4.56, 0.96],
  [5, 9.88, -16.866, 1, 0.142],
  [6, -9.02, -2.82, 0.96],
  [7, -7.76, -10.41],
  [8, -8.74, -26.63, 1, 0.582],
  [9, 8.5, -27.62],
  [10, -9.97, 9.22],
  [11, 7.46, -5.9, 1.06],
  [12, 9.28, -18.6],
  [13, 9.204, -4.376, 0.975],
  [14, -7.8, -64.74],
  [15, 9.87, -27.45, 1, 0.415],
  [16, -7.98, -35.42],
  [17, 7.7, -18.57, 1.07],
  [18, -9.64, -21.25, 0.94],
  [19, -8.81, -21.87, 0.97],
  [20, -9.4, -38.22],
  [21, 9.52, -42.07],
  [22, -10.28, -37.81],
  [23, 8.11, -79.96],
  [24, 7.6, -30.1],
  [25, -9.66, -31.02, 1.07, 0.68],
  [26, 9.8, -22.36],
  [27, -8.72, -43.94],
  [28, -9.468, -13.311],
  [29, -8.468, -13.235],
  [30, 8.03, -42.8],
  [31, 10.27, -5.64, 1.02],
  [32, 7.55, -8.87, 1.036],
  [33, 7.87, -7.49, 0.989],
  [34, -9.95, -42.06, 1, 0.19],
  [35, -7.78, -21.94, 1.04, 0.225],
  [36, 8.78, -6.28, 0.99],
  [37, -10.055, -11.454, 1.02],
  [38, 7.604, -19.736, 1.02],
  [39, 9.73, 8.16, 0.98, 0.37],
  [40, -8.97, -40, 1.04, 0.14],
  [41, 7.457, -16.156, 1, 0.169],
  [42, -7.98, -73.87, 1.027],
  [43, 7.859, -4.086, 1.04, 0.114],
  // Camera-shop customers, cleaners, fruit market and postal staff.
  [44, -8.27, -8.48, 0.968],
  [45, -8.91, -9.17, 1.052],
  [46, -10.13, -7.55, 0.98],
  [47, 8.04, -26.28, 1.02],
  [48, 8.74, 5.42, 0.967],
  [49, -8.18, 3.87, 1.02],
  [50, 9.54, 4.05],
  [51, -7.66, -18.09, 1.04],
  [52, 7.63, -46.86, 1.04, 0.378],
  [53, 8.51, -48.9],
  [54, 9.61, -46.38, 0.955],
  [55, 10.22, -48.81],
  [56, -8.68, -55.68, 0.97],
  [57, -9.16, -56.58, 1.05],
  [58, -7.72, -43.45, 1, 0.336],
  [59, -8.01, -59.52, 1.02, 0.33],
  [60, 8.18, -40.52],
  [61, 8.91, -39.56],
  [62, 8.78, -52.15],
  [63, -7.8, -54.41, 1, 0.212],
  [64, 8.72, -60.31, 1.03],
  [65, 7.84, -61.95, 0.981],
  [66, 8.98, -58.56, 1.055],
  [67, 9.87, -57.67, 0.98],
  [68, -9.84, -66.76, 1.038, 0.354],
  [69, 8.8, -65.2, 0.977, 0.22],
  [70, 10.34, -12.36, 0.955, 0.22],
  [71, -9.29, -61.28, 1.01, 0.36],
  [72, 9.49, -72.37, 0.934],
  [73, 8.1, -72.92, 0.96],
  [74, -9.3, -73.44, 1.04],
  [75, -8.83, -70.1, 0.978],
  [76, 9.62, -76.99, 1, 0.461],
  [77, -9.49, -80.09],
  [78, 8.79, -25.72, 0.97],
  [79, -9.92, -71.73],
  [80, -7.94, -80.05, 0.972],
  [81, -9.87, -78.04, 0.99],
  [82, 10.12, -14.66, 1.03],
  [83, -9.73, -24.82, 0.983],
  // Glimpses beyond the exposure: hotel servants, surveyors and travelers.
  [84, -9.74, 17.19],
  [85, -8.68, 16.87, 0.95],
  [86, -7.82, 23.4],
  [87, 8.03, 25, 1, 0.61],
  [88, 8.97, 32.25, 1, 0.389],
  [89, 8.17, -94.58],
  [90, 9.09, -95.04, 1.047],
  [91, -7.98, -100.04, 0.97, 0.471],
  [92, -8.17, 29.18, 1.044, 0.391],
  [93, -9.71, 28.8],
  [94, 8.02, 40.01, 1, 0.54],
  [95, 9.1, 36.56],
  [96, -8.62, -108, 1, 0.631],
  [97, -9.6, -97.62],
  [98, 7.85, 54.12],
  [99, 9.18, 52.2],
  [100, -8.98, 46.62],
  [101, -7.91, 45.8, 0.947],
  [102, 7.98, -103.08],
  [103, 8.56, -115, 1, 0.39],
  [104, 8.02, -120],
  [105, 8.78, -121],
  [106, -7.91, -123.3],
  [107, -9.28, -128]
], facing = /* @__PURE__ */ new Map();
for (let id of [8, 25, 28, 32, 39, 40, 41, 42, 44, 52, 54, 56, 58, 59, 60, 63, 76, 84, 91, 95, 96, 105]) facing.set(id, 1);
for (let id of [2, 5, 15, 29, 33, 34, 35, 43, 45, 53, 55, 57, 61, 64, 65, 66, 67, 68, 69, 70, 71, 74, 75, 79, 85, 87, 88, 89, 90, 92, 94, 103, 104]) facing.set(id, -1);
var meetings = [
  [44, 45],
  [56, 57],
  [32, 33],
  [54, 55],
  [66, 67],
  [84, 85],
  [28, 29],
  [60, 61],
  [89, 90],
  [104, 105],
  [74, 79]
];

// cuts.js
var cuts2 = [
  [0, 0.354244, 0.455229, 0.014337, 0.216704, 0.971326],
  [11, 0.36856, 0.76399, 0.014085, 0.226277, 0.888498],
  [12, 0.509653, 0.760141, 0.013483, 0.232804, 0.873034],
  [2, 0.470741, 0.260124, 0.013043, 0.248456, 0.83587],
  [1, 0.30092, 0.011639, 0.015228, 0.222114, 0.965736],
  [14, 0.606784, 0.238714, 0.013086, 0.330369, 0.868048],
  [0, 0.525624, 0.689992, 0.014337, 0.300978, 0.9092],
  [2, 0.42875, 8236e-6, 0.013043, 0.235415, 0.869565],
  [4, 0.548881, 0.434219, 0.013746, 0.302009, 0.972509],
  [16, 0.340796, 0.800279, 0.014068, 0.191341, 0.942556],
  [0, 0.414508, 9029e-6, 0.014337, 0.240783, 0.922342],
  [12, 0.474435, 0.308054, 0.013483, 0.234568, 0.944944],
  [15, 0.331177, 0.258659, 0.013636, 0.188651, 0.878409],
  [13, 0.374194, 0.806286, 0.014545, 0.186017, 0.939394],
  [8, 0.36618, 0.556342, 0.014184, 0.177581, 0.971631],
  [16, 0.55122, 0.467877, 0.014068, 0.315642, 0.961313],
  [5, 0.411043, 7181e-6, 0.013348, 0.200479, 0.906563],
  [15, 0.384346, 0.464996, 0.013636, 0.242447, 0.972727],
  [3, 0.25187, 0.520318, 0.013408, 0.178445, 0.896089],
  [3, 0.377009, 0.719965, 0.013408, 0.269435, 0.903911],
  [5, 0.422897, 0.481747, 0.013348, 0.216637, 0.952169],
  [17, 0.384971, 0.735835, 0.013498, 0.254977, 0.973003],
  [5, 0.468571, 0.222023, 0.013348, 0.245362, 0.973304],
  [10, 0.328704, 0.757972, 0.013514, 0.232216, 0.972973],
  [17, 0.369779, 9188e-6, 0.013498, 0.230475, 0.915636],
  [4, 0.473819, 0.751782, 0.013746, 0.240441, 0.896907],
  [15, 0.451815, 0.725129, 0.013636, 0.266028, 0.907955],
  [6, 0.341133, 0.229915, 0.014354, 0.180927, 0.971292],
  [3, 0.292767, 0.010601, 0.013408, 0.225265, 0.973184],
  [3, 0.329327, 0.257067, 0.013408, 0.242049, 0.929609],
  [18, 0.451163, 8493e-6, 0.013575, 0.274593, 0.972851],
  [12, 0.56351, 7055e-6, 0.013483, 0.28689, 0.973034],
  [13, 0.555975, 7697e-6, 0.014545, 0.283515, 0.963636],
  [13, 0.400749, 0.306607, 0.014545, 0.205901, 0.970909],
  [6, 0.417437, 7838e-6, 0.014354, 0.206401, 0.905502],
  [4, 0.464586, 7777e-6, 0.013746, 0.25081, 0.954181],
  [12, 0.384248, 0.556731, 0.013483, 0.1893, 0.941573],
  [2, 0.410714, 0.525051, 0.013043, 0.252574, 0.973913],
  [14, 0.350504, 8208e-6, 0.013086, 0.21409, 0.973828],
  [11, 0.502415, 9732e-6, 0.014085, 0.337388, 0.971831],
  [5, 0.619868, 0.712747, 0.013348, 0.280072, 0.839822],
  [15, 0.417219, 8843e-6, 0.013636, 0.23213, 0.857955],
  [9, 0.568475, 0.242297, 0.014493, 0.308123, 0.934783],
  [13, 0.554054, 0.527903, 0.014545, 0.262989, 0.89697],
  [1, 0.280323, 0.516004, 0.015228, 0.201746, 0.941624],
  [1, 0.33377, 0.741028, 0.015228, 0.247333, 0.969543],
  [1, 0.328378, 0.257032, 0.015228, 0.235694, 0.939086],
  [16, 0.409091, 0.231145, 0.014068, 0.219972, 0.902696],
  [11, 0.357466, 0.366586, 0.014085, 0.192214, 0.778169],
  [0, 0.331858, 0.267871, 0.014337, 0.1693, 0.810036],
  [11, 0.311077, 0.578264, 0.014085, 0.166261, 0.773474],
  [2, 0.403927, 0.794097, 0.013043, 0.197666, 0.775],
  [18, 0.560408, 0.506723, 0.013575, 0.27247, 0.777149],
  [19, 0.338419, 0.010753, 0.014151, 0.218638, 0.850236],
  [18, 0.404834, 0.300071, 0.013575, 0.189667, 0.748869],
  [18, 0.377049, 0.796178, 0.013575, 0.195329, 0.828054],
  [7, 0.446271, 9295e-6, 0.013761, 0.273431, 0.90711],
  [7, 0.347877, 0.301317, 0.013761, 0.228505, 0.972477],
  [6, 0.548892, 0.426519, 0.014354, 0.274984, 0.917464],
  [8, 0.52125, 708e-5, 0.014184, 0.246018, 0.945626],
  [17, 0.373585, 0.490046, 0.013498, 0.227412, 0.894263],
  [17, 0.365183, 0.25804, 0.013498, 0.213629, 0.859393],
  [19, 0.30504, 0.250896, 0.014151, 0.206093, 0.889151],
  [6, 0.528231, 0.717178, 0.014354, 0.274984, 0.953349],
  [19, 0.355583, 0.478495, 0.014151, 0.262545, 0.971698],
  [19, 0.326452, 0.762545, 0.014151, 0.226703, 0.913915],
  [14, 0.329944, 0.585499, 0.013086, 0.199726, 0.965104],
  [8, 0.610747, 0.267257, 0.014184, 0.274926, 0.901891],
  [8, 0.622189, 0.748083, 0.014184, 0.244838, 0.788416],
  [20, 0.490107, 8975e-6, 0.013746, 0.240838, 0.752577],
  [9, 0.46189, 0.567227, 0.014493, 0.212185, 0.792271],
  [9, 0.459941, 8403e-6, 0.014493, 0.217087, 0.81401],
  [20, 0.362745, 0.267764, 0.013746, 0.193717, 0.817869],
  [20, 0.329301, 0.479432, 0.013746, 0.183246, 0.852234],
  [7, 0.379437, 0.548412, 0.013761, 0.240124, 0.936927],
  [7, 0.333333, 0.807126, 0.013761, 0.183579, 0.815367],
  [20, 0.48881, 0.680628, 0.013746, 0.310396, 0.972509],
  [10, 0.365793, 0.498774, 0.013514, 0.239575, 0.902027],
  [16, 0.35585, 838e-5, 0.014068, 0.206006, 0.971864],
  [9, 0.347015, 0.796218, 0.014493, 0.195378, 0.971014],
  [10, 0.369146, 0.260016, 0.013514, 0.219133, 0.817568],
  [10, 0.36671, 9812e-6, 0.013514, 0.230581, 0.865991],
  [14, 0.3382, 0.801642, 0.013086, 0.19015, 0.896401],
  [4, 0.289235, 0.274141, 0.013746, 0.144524, 0.883162],
  [21, 0.392966, 9501e-6, 0.017143, 0.203484, 0.934286],
  [21, 0.399023, 0.231987, 0.017143, 0.193983, 0.877143],
  [21, 0.436834, 0.444972, 0.017143, 0.227237, 0.938571],
  [21, 0.559172, 0.691211, 0.017143, 0.299287, 0.965714],
  [22, 0.491525, 0.521024, 0.015019, 0.229738, 0.95995],
  [24, 0.433213, 7963e-6, 0.014035, 0.238885, 0.97193],
  [24, 0.451372, 0.262774, 0.014035, 0.240212, 0.938012],
  [24, 0.523936, 0.518912, 0.014035, 0.261447, 0.879532],
  [22, 0.590968, 7313e-6, 0.015019, 0.279098, 0.969962],
  [22, 0.435401, 0.301036, 0.015019, 0.205363, 0.968711],
  [23, 0.551524, 0.010152, 0.01683, 0.321489, 0.966339],
  [22, 0.504054, 0.765387, 0.015019, 0.2273, 0.926158],
  [25, 0.618974, 0.252107, 0.016194, 0.279494, 0.867746],
  [24, 0.558712, 0.796284, 0.014035, 0.195753, 0.617544],
  [23, 0.390034, 0.7978, 0.01683, 0.192047, 0.816269],
  [26, 0.483696, 0.010435, 0.017366, 0.232174, 0.798842],
  [23, 0.313697, 0.597293, 0.01683, 0.180203, 0.952314],
  [23, 0.441128, 0.351946, 0.01683, 0.225042, 0.845722],
  [25, 0.450488, 8427e-6, 0.016194, 0.226826, 0.967611],
  [25, 0.503175, 0.548455, 0.016194, 0.222612, 0.850202],
  [25, 0.423977, 0.787921, 0.016194, 0.203652, 0.923077],
  [26, 0.344, 0.263478, 0.017366, 0.186957, 0.904486],
  [26, 0.455772, 0.471304, 0.017366, 0.264348, 0.965268],
  [26, 0.412943, 0.756522, 0.017366, 0.233043, 0.939219]
];

// people.js
function silhouette2(shade2 = !1) {
  let p2 = [], uv = [], legs2 = [], idx = [];
  function patch(a2, b2, lo, hi, nx, ny, leg, mirror2 = 0) {
    let first = p2.length / 3;
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      let u = a2 + (b2 - a2) * i / nx, v = lo + (hi - lo) * j / ny;
      p2.push(u - 0.5, v, mirror2), uv.push(u, v), legs2.push(leg);
      let n = first + (nx + 1) * j + i;
      i && j && idx.push(n - nx - 2, n - nx - 1, n, n - nx - 2, n, n - 1);
    }
  }
  shade2 && (patch(0, 0.5, 0, 0.42, 1, 6, -1, 1), patch(0.5, 1, 0, 0.42, 1, 6, 1, 1)), patch(0, 1, 0.38, 1, 1, 8, 0), patch(0, 0.5, 0, 0.38, 1, 9, -1), patch(0.5, 1, 0, 0.38, 1, 9, 1);
  let g = new T44.BufferGeometry();
  return g.setAttribute("position", new T44.Float32BufferAttribute(p2, 3)), g.setAttribute("uv", new T44.Float32BufferAttribute(uv, 2)), g.setAttribute("part", new T44.Float32BufferAttribute(legs2, 1)), g.setIndex(idx), g;
}
function actorMaterial(map, shade2 = !1) {
  let mat3 = new T44.MeshBasicMaterial({
    map,
    alphaTest: 0.39,
    side: T44.DoubleSide,
    transparent: shade2,
    depthWrite: !shade2,
    forceSinglePass: !0
  });
  return mat3.customProgramCacheKey = () => shade2 ? "shade" : "actor", mat3.onBeforeCompile = (s) => {
    s.vertexShader = `attribute vec4 role; attribute vec4 gait; attribute vec4 windowUV; attribute vec4 sole; attribute float part; varying vec3 pavement; varying float light; varying float dissolve;
` + s.vertexShader.replace("#include <uv_vertex>", `#include <uv_vertex>
  vMapUv=windowUV.xy+uv*windowUV.zw;
  light=role.z;dissolve=role.w;`).replace("#include <begin_vertex>", `#include <begin_vertex>
    float ft=1.-smoothstep(.026,.377,position.y);
    float top=smoothstep(.47,.9,position.y);
    float swing=asin(.974*cos(gait.x))/1.342264253;
    transformed.x+=part*ft*gait.y*(swing-1.);
    transformed.y+=ft*max(0.,part*sin(gait.x)*gait.z)*.025;
    transformed.x+=top*(.016*sin(gait.x)+role.x)+gait.w*sin(3.*position.y)*.01;
    transformed.y+=top*.004*sin(gait.x*1.56);
    transformed.x*=role.y;
    float sink=part>0.?sole.y:sole.x;
    transformed.y-=ft*sink;
    transformed.z=-ft*sink*2.53;
    pavement=vec3(position.y,position.z,0.);
    ${shade2 ? `
     if(position.z>.5){
      float toe=max(0.,transformed.y-sole.z);
      transformed.z+=toe*sole.w*.81;
      transformed.y=sole.z;
     }
     pavement.z=(instanceMatrix*vec4(transformed,1.)).x;
    ` : ""}
  `), s.fragmentShader = `varying vec3 pavement;varying float light;varying float dissolve;
` + s.fragmentShader.replace("#include <alphatest_fragment>", `
   #include <alphatest_fragment>
   if(dissolve<1.&&dissolve<fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838)))))discard;
   diffuseColor.rgb*=light;
   ${shade2 ? `
    float room=smoothstep(6.495,6.569,abs(pavement.z))*(1.-smoothstep(11.451,11.56,abs(pavement.z)));
    if(pavement.y>.5){
     float pool=.65+.3*cos(7.31*pavement.z+sin(pavement.y*128.)*.27);
     diffuseColor.a*=room*.246*pool*(1.-smoothstep(.0,.398,pavement.x));
     diffuseColor.rgb=.019+diffuseColor.rgb*vec3(.76,.84,.92);
    }else{
     diffuseColor.rgb*=vec3(.0034,.002,.001);
     diffuseColor.a*=room*mix(.165,.48,step(.77,light))*(1.-smoothstep(.44,1.,pavement.x)*.36);
    }
   ` : `
    float low=1.-smoothstep(.007,.13,pavement.x);
    diffuseColor.rgb*=1.-low*vec3(.28,.235,.171);
    diffuseColor.rgb+=low*vec3(.005,.005,.006);
   `}
  `);
  }, mat3;
}
async function makeCrowd(scene) {
  let r2 = random(1394), group = new T44.Group(), sheets = [], actors = [];
  group.name = "Market Street • passersby", scene.add(group);
  let contact3 = contacts2(group, placements.length), pairs = /* @__PURE__ */ new Map();
  for (let [a2, b2] of meetings)
    pairs.set(a2, placements[b2]), pairs.set(b2, placements[a2]);
  let pages = 1 + Math.max(...cuts2.map((r3) => r3[0])), layers = await Promise.all(Array.from({ length: pages }, (_, i) => texture("people/walk" + (i + 1) + ".webp", !1, 2)));
  for (let i = 0; i < layers.length; i++) {
    let set = placements.filter((p2) => cuts2[p2[0]][0] === i), count = set.length, bounds = new T44.Box3(), trim3 = new T44.InstancedBufferAttribute(new Float32Array(count * 4), 4), role = new T44.InstancedBufferAttribute(new Float32Array(count * 4), 4), gait = new T44.InstancedBufferAttribute(new Float32Array(count * 4), 4), support = new T44.InstancedBufferAttribute(new Float32Array(count * 4), 4), geo = silhouette2(), cast = silhouette2(!0);
    for (let g of [geo, cast])
      g.setAttribute("windowUV", trim3), g.setAttribute("role", role), g.setAttribute("gait", gait), g.setAttribute("sole", support);
    let mesh = new T44.InstancedMesh(geo, actorMaterial(layers[i]), count);
    mesh.instanceMatrix.setUsage(T44.DynamicDrawUsage);
    let nodes = [], silhouettes = new T44.InstancedMesh(cast, actorMaterial(layers[i], !0), count);
    silhouettes.instanceMatrix.setUsage(T44.DynamicDrawUsage), silhouettes.renderOrder = -1, group.add(silhouettes);
    for (let [id, x, z, scale = 1, v = 0, flip = 1] of set) {
      let [, shape3, u, w2, du, dv] = cuts2[id], phase = r2() * 6.28, H = (1.61 + 0.18 * r2()) * scale;
      trim3.setXYZW(nodes.length, u, w2, du, dv);
      let sole = record(id);
      support.setXYZW(nodes.length, sole.left, sole.right, sole.base, H);
      let it = {
        id,
        x,
        z,
        v,
        flip,
        phase,
        H,
        sole,
        W: H * shape3,
        stride: 0.74 + r2() * 0.21,
        face: facing.get(id) || 1,
        partner: pairs.get(id),
        steps: phase,
        oldZ: void 0
      }, reach3 = v * 6.25;
      bounds.expandByPoint(new T44.Vector3(x - 1.6, -0.5, z - reach3 - 1.8)), bounds.expandByPoint(new T44.Vector3(x + 2.52, 2.62, z + reach3 + 2.32)), actors.push(it), nodes.push(it);
    }
    mesh.boundingSphere = bounds.getBoundingSphere(new T44.Sphere()), silhouettes.boundingSphere = mesh.boundingSphere.clone(), group.add(mesh), sheets.push({ mesh, role, gait, nodes, silhouettes, support });
  }
  let obj = new T44.Object3D(), projection = new T44.Matrix4(), age = 0, stir = 0, last = 0;
  function update(t, h4, eye, reduce = !1, open, look2) {
    let delta = Math.max(0, t - last);
    last = t;
    let lively = smooth(0.045, 0.93, h4[2]);
    age += delta * lively * (reduce ? 0.52 : 1), stir += delta * smooth(0.04, 0.99, Math.max(h4[1], h4[2]));
    for (let { mesh, role, gait, nodes, silhouettes, support } of sheets) {
      let priority = 1 / 0;
      for (let j = 0; j < nodes.length; j++) {
        let a2 = nodes[j], x = a2.x, z = a2.z, stepping = 0, swivel = 0, walk = a2.v !== 0;
        if (walk) {
          let rate = Math.min(0.65, a2.stride / (6.25 * a2.v)), f = age * rate + a2.phase;
          x += 0.09 * Math.sin(f * 3.1), z += 6.25 * Math.sin(f) * a2.v, stepping = lively * Math.abs(Math.cos(f)), swivel = Math.cos(f);
        }
        if (a2.id === 66 || a2.id === 67 || open && open(x, z)) {
          role.setXYZW(j, 0, 1, 0, 0), obj.scale.setScalar(0), obj.updateMatrix(), mesh.setMatrixAt(j, obj.matrix), silhouettes.setMatrixAt(j, obj.matrix);
          continue;
        }
        let dx = eye.x - x, dz = eye.z - z, dist2 = Math.hypot(dx, dz), near = smooth(0.145, 0.524, dist2);
        dist2 > 0.214 && look2.x * dx + look2.z * dz < 0.08 * dist2 && (priority = Math.min(dist2, priority));
        let illum = (x < 0 ? 0.72 : 1.06) * (0.91 + 0.08 * Math.sin(a2.phase));
        a2.oldZ !== void 0 && (a2.steps += Math.abs(a2.oldZ - z) * Math.PI / 0.488), a2.oldZ = z;
        let pose2 = walk ? a2.steps : stir * 1.38 + a2.phase, tilt = walk ? Math.cos(pose2 * 2) * 0.016 * stepping : Math.sin(pose2) * 4e-3, fade = near * smooth(0, 3, Math.min(z + 144, 65 - z)), lean = 0, aim = a2.flip;
        if (a2.partner) {
          let [, px, pz] = a2.partner, span = ((px - x) * dz - (pz - z) * dx) / Math.max(0.35, dist2);
          Math.abs(span) > 0.125 && (aim = a2.face * Math.sign(span)), lean = a2.face * lively * 0.042 * Math.max(0, Math.sin(stir * 1.26 + a2.id % 2 * 3.14));
        } else walk && Math.abs(swivel) > 0.04 && Math.abs(dx) > 0.24 && (aim = a2.face * Math.sign(-dx * swivel));
        a2.flip = aim;
        let bend3 = walk ? 1 - lively * 0.184 * (1 - smooth(0.01, 0.14, Math.abs(swivel))) : 1;
        role.setXYZW(j, lean, a2.flip * bend3, illum, fade);
        let feet = a2.sole;
        if (!walk && (feet.l || feet.r)) {
          let timing = 0.07 + 0.29 * (0.5 + 0.5 * Math.cos(a2.phase)), k = smooth(timing, timing + 0.59, lively);
          feet.settled !== k && (feet.settled = k, feet.left = feet.beginL + (0.967 * feet.l - feet.beginL) * k, feet.right = feet.beginR + (0.967 * feet.r - feet.beginR) * k, support.setXY(j, feet.left, feet.right), support.needsUpdate = !0);
        }
        let stride = Math.min(0.285, 0.214066652 / a2.W) * lively * smooth(0.075, 0.5, Math.abs(swivel));
        gait.setXYZW(j, pose2, stride, -a2.face * stepping, Math.sin(pose2 * 0.94) * lively);
        let az = Math.atan2(dx, dz), c = Math.cos(az), s = Math.sin(az), height2 = a2.H + tilt, low = a2.sole.base * height2;
        obj.rotation.set(0, az, 0), obj.position.set(x, 0.1502 - low, z), obj.scale.set(a2.W, height2, 1), obj.updateMatrix(), mesh.setMatrixAt(j, obj.matrix), projection.set(
          c * a2.W,
          0.718 * height2,
          s,
          x - 0.718 * low,
          0,
          0,
          0,
          0.15175,
          -s * a2.W,
          0.538 * height2,
          c,
          z - 0.538 * low,
          0,
          0,
          0,
          1
        ), silhouettes.setMatrixAt(j, projection), contact3.print(a2, x, z, c, s, pose2, stride, stepping, a2.flip * bend3, fade, height2);
      }
      visible(mesh.material.map, priority), mesh.instanceMatrix.needsUpdate = silhouettes.instanceMatrix.needsUpdate = !0, role.needsUpdate = gait.needsUpdate = !0;
    }
    contact3.finish();
  }
  return { count: actors.length, update, group };
}

// distance.js
import * as T52 from "three";

// east-span.js
import * as T46 from "three";

// bridge-line.js
import * as T45 from "three";
function coach(g, n) {
  let rand = random(2617 + n), fill = (ink7, ...box2) => {
    g.fillStyle = ink7, g.fillRect(...box2);
  };
  g.save(), g.translate(n * 560, 0), fill("#2b2c2b", 16, 96, 523, 12);
  for (let i of [128, 423]) {
    fill("#251f1a", i - 49, 103, 98, 12);
    for (let j of [-33, 33])
      g.fillStyle = "#322924", g.beginPath(), g.arc(i + j, 111, 11, 0, Math.PI * 2), g.fill(), fill("#756754", i + j - 4, 108, 8, 7);
  }
  for (let x = 81; x < 532; x += 75) fill("#594d3f", x, 6, 39, 10);
  fill("#232320", 17, 11, 525, 92), fill("#675544", 26, 9, 509, 11), fill("#b39c72", 23, 10, 516, 4), fill("#6c4030", 19, 68, 521, 32), fill("#ba8653", 19, 68, 521, 4), fill("#d4a967", 18, 23, 521, 4);
  for (let i = 0; i < 2; i++) {
    let start = 82 + 221 * i;
    for (let j = 0; j < 6; j++) {
      let x = start + 27 * j;
      fill("#6e665b", x - 2, 30, 26, 36), fill(rand() < 0.23 ? "#848074" : "#e9cd8e", x, 32, 22, 31);
      let h4 = 10 + rand() * 14;
      rand() > 0.32 && (fill("#403834", x + 4, 63 - h4, 11, h4), fill("#403834", x + 1, 72 - h4, 17, h4 - 10));
    }
  }
  for (let x of [35, 256, 477]) {
    fill("#714431", x - 2, 22, 50, 77);
    for (let j = 0; j <= 24; j += 24)
      fill("#a17b51", x + j, 25, 22, 71), fill("#5a4a35", x + j + 2, 29, 18, 64), fill("#d7ae74", x + j + 4, 31, 14, 30);
  }
  fill("#33251c", n ? 2 : 529, 87, 27, 6), fill(n ? "#fff4bc" : "#bd321c", n ? 533 : 9, 36, 17, 12), fill("#ae8852", 33, 95, 489, 2), g.restore();
}
function avenue(g) {
  g.save(), g.translate(4, 128), g.fillStyle = "#938674", g.fillRect(8, 10, 173, 89), g.fillStyle = "#d6bd86", g.fillRect(6, 12, 171, 82), g.fillStyle = "#97492d", g.fillRect(8, 56, 168, 16), g.fillStyle = "#733d2d", g.fillRect(182, 24, 58, 69), g.fillRect(240, 54, 43, 42), g.fillStyle = "#dcc495", g.fillRect(205, 29, 28, 26), g.fillStyle = "#362e26", g.fillRect(12, 96, 270, 9), g.translate(312, 0), g.fillStyle = "#272d2d", g.fillRect(5, 52, 303, 55), g.fillRect(71, 15, 151, 40), g.beginPath(), g.moveTo(29, 68), g.lineTo(74, 15), g.lineTo(216, 15), g.lineTo(270, 62), g.fill(), g.fillStyle = "#aa915f", g.fillRect(6, 66, 293, 6), g.fillStyle = "#f3daaa", g.fillRect(6, 69, 23, 16);
  for (let x of [76, 151]) g.fillRect(x, 25, 49, 25);
  g.restore();
  for (let x of [61, 219, 388, 556])
    g.fillStyle = "#1d201d", g.beginPath(), g.arc(x, 229, 24, 0, 2 * Math.PI), g.fill(), g.fillStyle = "#8d7860", g.fillRect(x - 7, 222, 14, 14);
}
function bridgeLine(scene, project2, height2) {
  let map = paint(1120, 256, (g) => {
    coach(g, 0), coach(g, 1), avenue(g);
  }), corners2 = [], indices = [];
  for (let [a2, b2, c, d2] of [[0, 0, 560, 128], [560, 0, 1120, 128], [0, 128, 304, 256], [316, 128, 630, 256]]) {
    let x = corners2.length / 2;
    corners2.push(a2 / 1120, 1 - d2 / 256, c / 1120, 1 - d2 / 256, c / 1120, 1 - b2 / 256, a2 / 1120, 1 - b2 / 256), indices.push(x, x + 1, x + 2, x, x + 2, x + 3);
  }
  let geo = new T45.BufferGeometry(), pos3 = new T45.Float32BufferAttribute(new Float32Array(48), 3), dye = new T45.Float32BufferAttribute(new Float32Array(64), 4);
  geo.setAttribute("uv", new T45.Float32BufferAttribute(corners2, 2)), geo.setAttribute("position", pos3), geo.setAttribute("color", dye), geo.setIndex(indices), geo.boundingSphere = new T45.Sphere(new T45.Vector3(7, 23, 124), 43);
  let metal3 = new T45.MeshBasicMaterial({ map, transparent: !0, depthWrite: !1, vertexColors: !0, fog: !1 });
  metal3.customProgramCacheKey = () => "morningRun", metal3.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", `
   outgoingLight=mix(outgoingLight,vec3(.82,.74,.626),.163);
   #include <opaque_fragment>`);
  };
  let pair = new T45.Mesh(geo, metal3);
  pair.name = "The Bridge Line", pair.renderOrder = -9, scene.add(pair);
  function put(i, x, w2, h4) {
    let alpha = ramp2(x, 441, 493) * (1 - ramp2(x, 1077, 1124));
    for (let k = 0; k < 4; k++) {
      let u = x + (k === 1 || k === 2 ? 0.5 : -0.5) * w2;
      pos3.setXYZ(i * 4 + k, ...project2(u, height2(u) + 0.71 - (k > 1 ? h4 : 0), -0.216)), dye.setXYZW(i * 4 + k, 1, 1, 1, alpha);
    }
  }
  let ramp2 = T45.MathUtils.smoothstep, tracks = 0, road = 0, step = (dt, heals) => {
    dt === 0 || !heals[3] && !heals[4] || (tracks += dt * heals[4], road += dt * heals[3], refresh());
  };
  function refresh() {
    let x = (366 + tracks * 24.6) % 1106 + 352;
    put(0, x, 33.41, 7.758), put(1, x + 33.36, 33.41, 7.758), put(2, (596 + road * 18.3) % 886 + 386, 11.1, 4.4), put(3, 1175 - (226 + road * 19.4) % 813, 8.55, 3.412), pos3.needsUpdate = dye.needsUpdate = !0;
  }
  return refresh(), step;
}

// east-span.js
var ramp = T46.MathUtils.smoothstep;
function iron5(x, y, gap = 0) {
  let reach3 = ramp(x, 407, 599) * (1 - ramp(x, 1005, 1130)), z = 127 - (3.85 + 3e-3 * (x - 831) + gap) * reach3 * (1 - ramp(y, 451, 491)), k = (z - 4) / 123;
  return [
    (-18.7 - (x - 1024) * 223 / 2048) * k,
    1.615 + (14 - 1.615 + (512 - y) * 223 / 2048) * k,
    z
  ];
}
function height(x) {
  return 430 + 41e-6 * (x - 694.5) ** 2 + 25e-5 * (x - 715);
}
function trestle(scene, map) {
  let g = new T46.PlaneGeometry(1, 1, 44, 19), { position, uv } = g.attributes;
  for (let i = 0; i < uv.count; i++) {
    let x = 400 + 744 * uv.getX(i), y = 508 - 208 * uv.getY(i);
    position.setXYZ(i, ...iron5(x, y));
  }
  g.computeBoundingSphere();
  let mat3 = new T46.MeshBasicMaterial({ map, fog: !1, transparent: !0, depthWrite: !1 });
  mat3.customProgramCacheKey = () => "riverIron", mat3.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", `
   outgoingLight=mix(outgoingLight,vec3(.82,.74,.626),.179);
   #include <opaque_fragment>`);
  };
  let mesh = new T46.Mesh(g, mat3);
  mesh.name = "Delaware • east span", mesh.renderOrder = -8, scene.add(mesh);
}
function suspend(scene, front4) {
  let { lay, hang } = stringLine(), main = front4 ? 7695970 : 8879211, thin = front4 ? 9207403 : 10588537, side3 = front4 ? 0.37 : -0.45;
  for (let [x02, y0, x1, y1, bend3] of front4 ? [[813.9, 351.6, 457, 432, 2.43], [850.8, 319.1, 1128, 437, 1.197]] : [[817.5, 322, 422, 432, 1.825], [848.6, 343.2, 1118, 435, 1.51]]) {
    let last = iron5(x02, y0, side3), steps4 = Math.round(Math.abs(x1 - x02) / 8.5);
    for (let n = 1; n <= steps4; n++) {
      let u = n / steps4, x = T46.MathUtils.lerp(x02, x1, u), y = T46.MathUtils.lerp(y0, y1, 1 - (1 - u) ** bend3), end = iron5(x, y, side3);
      lay(main, last, end, front4 ? 0.083 : 0.074), n < steps4 && height(x) - y > 1.8 && (lay(thin, end, iron5(x, height(x) + 1, side3), front4 ? 0.022 : 0.017), lay(main, iron5(x - 0.377, y - 0.14, side3), iron5(x + 0.377, y + 1.46, side3), 0.129)), last = end;
    }
  }
  hang(scene, { order: front4 ? -6 : -9, fog: !1, label: front4 ? "East bank • near cables" : "East bank • far cables" });
}
function suspension(scene, map) {
  return trestle(scene, map), suspend(scene, !1), suspend(scene, !0), bridgeLine(scene, iron5, height);
}

// civic-time.js
import * as T47 from "three";
function stone() {
  let g = new T47.PlaneGeometry(1, 1, 40, 64), { position: p2, uv } = g.attributes;
  for (let i = 0; i < p2.count; i++) {
    let u = uv.getX(i), v = uv.getY(i), x = 957 + 230 * u, y = -9 + 486 * (1 - v), radius = Math.min(1, Math.abs(1024 * u - 484) / 354), arch2 = 1 - T47.MathUtils.smoothstep(v, 0.43, 0.87), dz = 6.4 * (arch2 * (1 - radius) + (1 - arch2) * 0.53 * Math.sqrt(1 - radius * radius)) * T47.MathUtils.smoothstep(v, 0.01, 0.19), k = 1 - dz / 172;
    p2.setXYZ(i, (6.65 + 228 * (x / 2048 - 0.5)) * k, 1.615 + (22.3 + 114 * (0.5 - y / 1024) - 1.615) * k, -168 + dz);
  }
  return g.computeBoundingBox(), g.computeBoundingSphere(), g;
}
var pointers = `
 uniform vec4 clockHands;
 float iron(vec2 q,vec2 dir,float h,float scale,float aa){
  vec2 a=vec2(dot(q,dir),dot(q,vec2(-dir.y,dir.x)));
  float shaft=abs(a.y)-.022*scale;
  // Spear tips, tapered stems and the counterbalancing poise.
  float spear=abs(a.y)-.052*scale+abs(a.x-h+.124)*.389;
  float blade=max(min(spear,shaft),max(-a.x-.17,a.x-h+.042));
  float tail=length(a-vec2(-.174,0.))-.041*scale;
  return 1.-smoothstep(-aa,aa,min(blade,tail));
 }
`;
function townClock(scene, map) {
  let hands = { value: new T47.Vector4() }, mat3 = new T47.MeshBasicMaterial({ map, transparent: !0, depthWrite: !1, fog: !1 });
  mat3.customProgramCacheKey = () => "townClock", mat3.onBeforeCompile = (s) => {
    s.uniforms.clockHands = hands, s.fragmentShader = pointers + s.fragmentShader.replace("#include <opaque_fragment>", `
   vec2 pos=vec2(vMapUv.x,1.-vMapUv.y)*vec2(1024.,2048.);
   bool leftFace=pos.x<492.;
   vec2 q=pos-(leftFace?vec2(318.39,1453.74):vec2(666.94,1443.23));
   q.x/=leftFace?66.97:73.75;
   q.y=(q.y-q.x*(leftFace?-36.04:33.06))/(leftFace?98.62:100.38);
   float aa=clamp(.51*max(length(dFdx(q)),length(dFdy(q))),.003,.19);
   float radius=length(q);
   if(radius<1.04&&(pos.x<375.||pos.x>599.)){
    float h=iron(q,clockHands.xy,.595,1.52,aa);
    float m=iron(q,clockHands.zw,.817,1.,aa);
    float stem=max(max(h,m),1.-smoothstep(.086-aa,.086+aa,radius));
    outgoingLight=mix(outgoingLight,vec3(.009,.016,.019),stem*min(1.,.061/aa));
    outgoingLight=mix(outgoingLight,vec3(.48,.285,.107),
     (1.-smoothstep(.045-aa,.045+aa,radius))*min(1.,.033/aa));
   }
   diffuseColor.a*=.99*smoothstep(.014,.025,vMapUv.y);
   outgoingLight=mix(outgoingLight,vec3(.82,.74,.626),.136);
   #include <opaque_fragment>`);
  };
  let tower = new T47.Mesh(stone(), mat3);
  return tower.name = "The town clock", tower.renderOrder = -9, scene.add(tower), (age) => {
    let day = (32663 + age) * Math.PI * 2, h4 = day / 43200, m = day / 3600;
    hands.value.set(Math.sin(h4), -Math.cos(h4), Math.sin(m), -Math.cos(m));
  };
}

// outboard.js
import * as T51 from "three";

// junction.js
import * as T48 from "three";
function leaf3(width, height2, hx, hy, dir) {
  let rows3 = [-12, -1, -0.1, 0, 0.03, 0.08, 0.16, 0.23, 0.312, 0.42, 0.53, 0.64, 0.76, 0.89, 1, 1.1, 1.23, 1.32, 1.43, 1.54, 1.64, 2, 2.78, 4.2, 6, 12, 20], depth = [], count = 80, g = new T48.PlaneGeometry(width, height2, count, rows3.length - 1), { position: p2, uv } = g.attributes;
  for (let i = 0; i < p2.count; i++) {
    let y = rows3[rows3.length - 1 - Math.floor(i / (count + 1))], v = T48.MathUtils.clamp(1 - hy + (y - 1.64) / height2, 0, 1), x = Math.abs((uv.getX(i) - hx) * width);
    p2.setY(i, (v - 0.5) * height2), uv.setY(i, v);
    let lane = dir < 0 ? 0.571 : 0.11, floor2 = 1 - Math.exp(-Math.max(0, y - 0.012) / lane), wings = 1 - T48.MathUtils.smoothstep(x, 3.48, 11.12), paved = 1 - T48.MathUtils.smoothstep(x, 0.997, 1.906);
    depth.push(wings * (1 - (1 - floor2) * paved) * (dir < 0 ? 0.416 : 0.069));
  }
  return g.setAttribute("depthShare", new T48.Float32BufferAttribute(depth, 1)), g.computeBoundingSphere(), g;
}
function slide2(s, sign) {
  s.vertexShader = `attribute float depthShare;
` + s.vertexShader.replace("#include <begin_vertex>", `
   #include <begin_vertex>
   float travel=1.435*tanh(cameraPosition.x/1.435);
   transformed.x+=${sign.toFixed(1)}*travel*depthShare;`);
}

// frontage.js
import { Box3 as Box34, Frustum as Frustum4, Matrix4 as Matrix418 } from "three";
var clip = new Frustum4(), vp = new Matrix418(), street = ({ x, y, z }) => Math.abs(x) < 11 && Math.abs(y) < 3.2 && z > -89 && z < 16;
function side(co, axis2) {
  return axis2 ? axis2 > 0 ? axis2 * (16 - co) : axis2 * (-89 - co) : 0;
}
function prepare2(mesh, marks3) {
  let g = mesh.geometry, p2 = g.attributes.position.array, n = g.attributes.normal.array, ix = g.index.array, full = ix.length, order2 = Array.from(ix), cursor = 0;
  for (let mark of marks3) {
    for (mark.first = order2.length; cursor < mark.limit; cursor += 3) {
      let a2 = 3 * ix[cursor], b2 = 3 * ix[cursor + 1], c = 3 * ix[cursor + 2], x = n[a2], y = n[a2 + 1], z = n[a2 + 2];
      x === n[b2] && y === n[b2 + 1] && z === n[b2 + 2] && x === n[c] && y === n[c + 1] && z === n[c + 2] && 11 * Math.abs(x) - x * p2[a2] + 3.2 * Math.abs(y) - y * p2[a2 + 1] + side(p2[a2 + 2], z) < -2e-3 || order2.push(a2 / 3, b2 / 3, c / 3);
    }
    mark.last = order2.length;
  }
  cursor === full && (g.setIndex(order2), g.setDrawRange(0, full), mesh.onBeforeShadow = () => g.setDrawRange(0, full), mesh.onBeforeRender = (renderer, scene, eye) => {
    clip.setFromProjectionMatrix(vp.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse));
    let lo = 0, hi = marks3.length - 1;
    for (; lo <= hi && !clip.intersectsBox(marks3[lo].box); ) lo++;
    if (lo > hi) return g.setDrawRange(0, 0);
    for (; hi > lo && !clip.intersectsBox(marks3[hi].box); ) hi--;
    if (!street(eye.position)) {
      let start = lo === 0 ? 0 : marks3[lo - 1].limit;
      return g.setDrawRange(start, marks3[hi].limit - start);
    }
    g.setDrawRange(marks3[lo].first, marks3[hi].last - marks3[lo].first);
  });
}
function elevation(batch) {
  let marks3 = [], previous = 0, flat4 = batch.flat;
  return {
    section() {
      let part = batch.parts.get(flat4);
      if (!part || previous === part.p.length) return;
      let { p: p2, ix } = part, box2 = new Box34();
      for (; previous < p2.length; previous += 3) {
        let x = p2[previous], y = p2[previous + 1], z = p2[previous + 2];
        box2.min.x = Math.min(box2.min.x, x), box2.max.x = Math.max(box2.max.x, x), box2.min.y = Math.min(box2.min.y, y), box2.max.y = Math.max(box2.max.y, y), box2.min.z = Math.min(box2.min.z, z), box2.max.z = Math.max(box2.max.z, z);
      }
      box2.expandByScalar(0.013), marks3.push({ box: box2, limit: ix.length });
    },
    index(group) {
      let mesh = group.children.find((o) => o.material === flat4);
      mesh && marks3.length && prepare2(mesh, marks3);
    }
  };
}

// display.js
import * as T50 from "three";

// silk.js
import * as T49 from "three";
function silkSurface(low, cell) {
  let surface3 = basic(low, { side: T49.DoubleSide });
  return surface3.customProgramCacheKey = () => "silk", surface3.onBeforeCompile = (s) => {
    s.uniforms.cell = { value: cell }, s.vertexShader = `varying vec2 satin;
` + s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
    vec3 toward=normalize(cameraPosition-position);
    vec3 n=normalize(normal);
    vec3 ray=normalize(vec3(-1.,1.04,.62));
    satin=vec2(dot(n,ray),dot(reflect(-toward,n),ray));
   `), s.fragmentShader = `uniform vec4 cell;varying vec2 satin;
` + s.fragmentShader.replace("#include <map_fragment>", `
    vec3 dye=texture2D(map,cell.xy+cell.zw*vMapUv).rgb;
    float glint=pow(max(.0,satin.y),11.);
    diffuseColor.rgb*=dye*(.866+.239*satin.x+.326*glint);
   `);
  }, surface3;
}
var { cos: cos14, sin: sin17, PI: PI12 } = Math, turn4 = 2 * PI12;
function bolts(w2 = 1600, h4 = 1280) {
  let p2 = [], uv = [], index = [], ink7 = [], outline = [];
  function rows3(n, profile, stitch2) {
    let base2 = p2.length / 3;
    grid(outline, base2, n, profile.length - 1, Math.ceil(n * 0.31), Math.ceil((profile.length - 1) * 0.5));
    for (let [i, row2] of profile.entries())
      for (let j = 0; j <= n; j++) {
        let t = (j / n - 0.5) * turn4, [x, y, z, u, v, shade2 = 1] = stitch2(row2, t, i);
        if (p2.push(x, y, z), ink7.push(shade2), uv.push(u / w2, 1 - v / h4), j && i) {
          let end = base2 + i * (n + 1) + j, a2 = end - n - 2;
          index.push(a2, end - 1, a2 + 1, a2 + 1, end - 1, end);
        }
      }
  }
  function use(b2, x, y, z, dye, rotate = null) {
    let geo = new T49.BufferGeometry();
    geo.setAttribute("position", new T49.Float32BufferAttribute(p2, 3)), geo.setAttribute("uv", new T49.Float32BufferAttribute(uv, 2)), geo.setAttribute("dye", new T49.Float32BufferAttribute(ink7, 1)), geo.userData.pencil = outline, geo.setIndex(index), geo.computeVertexNormals(), b2.add(geo, x, y, z, 1, 1, 1, 16777215, dye, rotate);
  }
  return { rows: rows3, use };
}
var seam2 = [
  [132, 789, 794, 2],
  [138, 758, 826, 37],
  [156, 752, 826, 39],
  [174, 748, 827, 42],
  [190, 731, 830, 43],
  [201, 713, 843, 48],
  [213, 682, 853, 62],
  [230, 649, 907, 79, 6],
  [247, 638, 922, 91, 10],
  [261, 640, 923, 102, 12],
  [276, 641, 924, 108, 14],
  [290, 644, 924, 111, 15],
  [312, 645, 923, 116, 16],
  [321, 646, 922, 115, 16],
  [334, 648, 921, 114, 15],
  [358, 654, 919, 110, 14],
  [373, 655, 916, 105, 11],
  [399, 661, 910, 99, 6],
  [421, 671, 902, 91],
  [451, 679, 889, 82],
  [467, 685, 883, 78],
  [477, 691, 878, 77],
  [487, 695, 873, 78],
  [491, 694, 871, 84],
  [510, 694, 872, 86],
  [514, 693, 873, 80],
  [529, 679, 883, 90],
  [543, 671, 892, 96],
  [571, 657, 906, 107],
  [591, 650, 910, 114],
  [630, 637, 931, 121],
  [679, 623, 942, 132],
  [727, 615, 948, 141],
  [800, 604, 960, 153],
  [865, 587, 972, 159],
  [941, 574, 985, 178],
  [1026, 555, 998, 190],
  [1124, 534, 1016, 202],
  [1180, 522, 1024, 222],
  [1211, 519, 1023, 225],
  [1221, 518, 1022, 226],
  [1227, 518, 1022, 226],
  [1227, 522, 1018, 222],
  [1211, 526, 1014, 219]
], mm = 151e-5, hem2 = 1242;
function cloth(rows3) {
  rows3(80, seam2, ([v, l, r2, d2, lean = 0], t, i) => {
    let c = cos14(t), s = sin17(t), flared = smooth(512, 720, v), fall = smooth(998, 1227, v), tuck = sin17(14 * t + 0.542 + v * 123e-5) + 0.49 * cos14(23 * t + 0.285 + v * 24e-4), gather = sin17(22 * t - 0.671 + v * 31e-4), ripple = (5 + 9 * flared) * tuck + 2.9 * gather, shift = ((1 - smooth(420, 484, v)) * smooth(213, 320, v) * 0.034 + 0.041 * flared) * (tuck + 0.436 * gather), u = (r2 + l) / 2 + (r2 - l) * s * 0.487, y = v - fall * (28 * s * s + 10 * s + 6 * cos14(8 * t + 0.466) + 2.3 * abs5(c)), x = (u - 781 - 10 * (1 - smooth(142, 152, v))) * (1 + shift), z = lean + c * d2 * (1 + shift) + 0.54 * ripple * smooth(488, 563, v), edge4 = i > seam2.length - 3 ? 0.27 : i === seam2.length - 4 ? 0.81 : 1, shadow = 0.938 + 0.159 * Math.max(-0.46, Math.min(1, shift * 17.1));
    return [x * mm, (hem2 - y) * mm, z * mm, u, Math.min(y, 1185 + 39 * c * c), edge4 * shadow];
  });
}
var abs5 = Math.abs;
function sleeves(rows3) {
  for (let side3 of [-1, 1]) {
    let profile = side3 < 0 ? [[235, 646, 3], [251, 638, 17], [280, 634, 31], [315, 628, 38], [345, 623, 43], [367, 619, 45], [382, 616, 46], [388, 615, 46], [393, 615, 47], [393, 615, 44], [390, 615, 43], [367, 619, 38], [340, 623, 23], [329, 624, 2]] : [[247, 918, 2], [266, 923, 14], [285, 925, 27], [316, 930, 38], [352, 938, 42], [376, 941, 47], [388, 944, 48], [400, 945, 47], [409, 946, 47], [409, 946, 44], [406, 946, 43], [377, 941, 40], [349, 938, 25], [333, 935, 2]];
    rows3(32, profile, ([v, u, r2], t, i) => {
      let c = cos14(t), s = sin17(t), fall = smooth(244, 350, v), radius = r2 * (1 + 0.071 * sin17(6 * t + v * 0.013)), y = v - side3 * r2 * s * 0.247 * fall - 4 * c, vx = u + s * r2 * 0.941, edge4 = r2 > 38 ? Math.min(y, side3 < 0 ? 382 - 13 * s * side3 : 394 - 10 * s * side3) : y;
      return [
        (u - 781 + radius * s) * mm,
        (hem2 - y) * mm,
        (radius * c * 1.37 - 4) * mm,
        vx,
        edge4,
        [1, 1, 1, 1, 1, 0.99, 0.87, 0.77, 1.08, 0.57, 0.13, 0.034, 0.01, 4e-3][i]
      ];
    });
  }
}
function stand2(b2, x, base2, z, y, { gold: gold4, grain: grain2 }) {
  let ring2 = (h5, t, r2, c) => b2.add(new T49.CylinderGeometry(r2, r2, t, 32), x, h5, z, 1, 1, 1, c, c === 10250810 ? gold4 : grain2);
  ring2(base2 + 0.022, 0.047, 0.278, 3416344), ring2(base2 + 0.051, 0.019, 0.267, 10250810), ring2(base2 + 0.065, 0.013, 0.26, 5584681), ring2(base2 + 0.075, 0.012, 0.245, 3416344), ring2(base2 + 0.087, 0.013, 0.177, 5584681), ring2(base2 + 0.103, 0.031, 0.092, 10250810), ring2(base2 + 0.132, 0.048, 0.059, 3416344), ring2(base2 + 0.317, 0.381, 0.017, 5584681);
  for (let j = 0; j < 3; j++) ring2(base2 + 0.146 + j * 0.025, 0.012, 0.033, 10250810);
  let h4 = y + mm * (hem2 - 135), nut = 6766891;
  ring2(h4 - 0.012, 0.061, 0.057, 15193784), ring2(h4 + 0.015, 0.022, 0.062, 3416344), ring2(h4 + 0.028, 6e-3, 0.06, 10250810), ring2(h4 + 0.039, 0.016, 0.057, 5584681), ring2(h4 + 0.056, 0.017, 0.037, 3416344), ring2(h4 + 0.069, 0.018, 0.029, nut), b2.add(new T49.SphereGeometry(1, 18, 12), x, h4 + 0.093, z, 0.024, 0.035, 0.024, nut, grain2), b2.add(new T49.SphereGeometry(1, 9, 7), x, h4 + 0.119, z + 2e-3, 0.012, 0.012, 0.013, 10250810, gold4);
}
function fasteners(b2, x, y, z) {
  let sp = new T49.SphereGeometry(1, 12, 9);
  for (let [u, v, depth] of [[810, 328, 131], [810, 413, 101], [805, 483, 81]]) {
    let cx = x + (u - 781) * mm, cy = y + (hem2 - v) * mm, cz = z + depth * mm;
    b2.add(sp, cx, cy, cz, 0.0119, 0.0119, 51e-4, 3240626), b2.add(sp, cx, cy, cz + 3e-3, 86e-4, 86e-4, 29e-4, 5938653);
    for (let s of [-1, 1]) b2.add(sp, cx + s * 2e-3, cy, cz + 57e-4, 13e-4, 11e-4, 9e-4, 1654119);
  }
}
function dress(b2, x, lo, dye, hardware2) {
  let { grain: grain2, gold: gold4, shadow } = hardware2, t = bolts(), z = -0.294, y = lo + 0.264;
  cloth(t.rows), sleeves(t.rows), t.use(b2, x, y, z, dye), b2.box(x, lo + 0.033, -0.539, 3.84, 0.088, 1.163, 4403234, grain2), b2.box(x, lo + 0.072, -0.539, 3.845, 0.02, 1.169, 9134901, gold4), b2.box(x, lo + 0.092, -0.525, 3.833, 0.02, 1.146, 6766119, grain2), b2.box(x, lo + 0.246, -1.071, 3.84, 0.294, 0.04, 5453346, grain2), b2.box(x, lo + 0.387, -1.056, 3.848, 0.025, 0.076, 4466459, grain2), b2.box(x, lo + 0.374, -1.037, 3.844, 6e-3, 0.026, 11965786, gold4);
  for (let j = 0; j < 6; j++) {
    let a2 = x + (j - 2.5) * 0.636;
    b2.box(a2, lo + 0.234, -1.049, 0.588, 0.218, 0.013, 3022100, grain2), b2.box(a2, lo + 0.234, -1.046, 0.563, 0.197, 0.014, 5387040, grain2);
  }
  shadow(b2, x, lo + 0.102, z - 0.012, 0.808, 0.688), stand2(b2, x, lo + 0.102, z, y, hardware2), fasteners(b2, x, y, z);
}

// display.js
var atlas, displayAtlas = () => atlas ?? (atlas = texture("scene/displays.webp", !1, 4)), rect5 = (i) => [i % 4 * 0.25 + 4 / 1536, 0.75 - Math.floor(i / 4) * 0.25 + 4 / 1248, 376 / 1536, 304 / 1248];
function layered(low, crop) {
  let image2 = basic(low);
  return image2.onBeforeCompile = (s) => {
    s.uniforms.cell = { value: crop }, s.vertexShader = `varying vec2 angle;
` + s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
    vec3 toward=normalize(cameraPosition-position);
    angle=vec2(-normal.x*toward.z,toward.y);
   `), s.fragmentShader = `uniform vec4 cell;varying vec2 angle;
` + s.fragmentShader.replace("#include <map_fragment>", `
    // Recessed shelves are deeper at the back than the merchandise on the sill.
    float shoulder=smoothstep(.015,.24,min(vMapUv.x,1.-vMapUv.x));
    float depth=.28+.72*smoothstep(.065,.91,vMapUv.y);
    vec2 p=clamp(vMapUv-angle*vec2(.042,.014)*shoulder*depth,.001,.999);
    vec3 display=texture2D(map,cell.xy+p*cell.zw).rgb;
    float edge=min(min(p.x,p.y),min(1.-p.x,1.-p.y));
    diffuseColor.rgb*=display*(.62+.38*smoothstep(.0,.072,edge));
   `);
  }, image2;
}
async function shelves(stock2, compact) {
  let [low, soda] = await Promise.all([displayAtlas(), texture("scene/counter.webp")]), rows3 = [], max3 = compact ? 3 : 5, far = compact ? 15 : 19, aim = new T50.Vector3(), pending = !1, last = -1 / 0;
  function place(index, at) {
    let tc = new T50.Vector4(...rect5(index)), m = index === 11 ? basic(soda) : index === 1 ? silkSurface(low, tc) : layered(low, tc);
    return rows3.push({ index, at, m, tc, hi: null, failed: !1, range: 1 / 0, seen: -1 / 0 }), m;
  }
  function drop(row2) {
    row2.m.map = row2.index === 11 ? soda : low, row2.tc.fromArray(rect5(row2.index)), row2.hi.dispose(), row2.hi.image?.close?.(), row2.hi = null;
  }
  async function bring(row2) {
    pending = !0;
    try {
      let file = stock2[row2.index][0], tex = await texture("scene/" + file + ".webp", !1, 8);
      row2.hi = row2.m.map = tex, row2.tc.set(0, 0, 1, 1);
    } catch {
      row2.failed = !0;
    } finally {
      pending = !1;
    }
  }
  function update(camera, t) {
    if (t >= last && t - last < 0.25) return;
    last = t;
    let eye = camera.position;
    camera.getWorldDirection(aim);
    let best = null, count = 0, worst = null;
    for (let row2 of rows3) {
      let dx = row2.at.x - eye.x, dz = row2.at.z - eye.z, range = Math.hypot(dx, dz), facing2 = (dx * aim.x + dz * aim.z) / Math.max(0.4, range);
      row2.range = range * (1.4 - 0.6 * facing2) * (row2.index >= 14 ? 1.19 : 1), range < far && (facing2 > -0.13 || range < 6) && (row2.seen = t), row2.hi ? (count++, (!worst || row2.range > worst.range) && (worst = row2)) : !row2.failed && row2.seen === t && (!best || row2.range < best.range) && (best = row2);
    }
    if (best && !pending) {
      if (count >= max3) {
        if (worst.range < best.range + 3) return;
        drop(worst);
      }
      bring(best);
    }
  }
  return { place, update, info: () => ({
    loaded: rows3.filter((o) => o.hi).map((o) => stock2[o.index][0]),
    missed: rows3.filter((o) => o.failed).map((o) => stock2[o.index][0])
  }) };
}

// outboard.js
var loft = [[0, 146, 87], [146, 253, 87], [253, 394, 85], [394, 573, 82], [573, 705, 83], [705, 861, 89], [861, 1e3, 91]], office = [[0, 176, 144], [176, 386, 153], [386, 586, 201], [586, 794, 154], [794, 1e3, 153]];
function row(b2, skin2, stock2, x, near, dir, bricks, r2) {
  let span = bricks ? loft : office, cut3 = bricks ? 888 : 819, floor2 = bricks ? 4.28 : 4.75, grid4 = bricks ? 22.43 : 19.12, palette = bricks ? [4730409, 6372400, 3484709] : [8611152, 7886401, 9532513], sign = [2438194, 5845541, 1453619, 4797234, 4868417], side3 = Math.sign(x), yaw = -side3 * Math.PI / 2;
  b2.basis = new T51.Matrix4().makeRotationY(yaw).setPosition(x, 0.15, near + dir * 51.2 * 0.5);
  for (let [i, [first, last, top4]] of span.entries()) {
    let w2 = (last - first) * 51.2 / 1e3, u = (first + last - 1e3) * 51.2 / 2e3, height2 = floor2 + (cut3 - top4) * grid4 / 1e3 + r2() * 0.58, inset = 0.045 + 0.21 * r2(), wall = palette[i % 3], cornice = bricks ? 6506034 : 11707794;
    b2.box(u, height2 * 0.5, inset - 3.03, w2 + 5e-3, height2, 6.03, wall), b2.plane(u, (height2 + floor2) * 0.5, inset, w2, height2 - floor2, 16775663, skin2, null, [first / 1e3, (1e3 - cut3) / 1e3, (last - first) / 1e3, (cut3 - top4) / 1e3]), b2.box(u, height2 - 0.151, inset + 0.044, w2, 0.141, 0.24, cornice), b2.box(u, height2, inset + 0.05, w2 + 0.07, 0.084, 0.48, 4405044), b2.box(u + (0.15 + r2() * 0.32) * w2, height2 + 0.46, -0.48, 0.59, 0.93, 0.88, wall), b2.box(u - 0.11 * w2, height2 + 0.79, -2.24, 0.89, 1.61, 0.67, cornice), b2.box(u - 0.11 * w2, height2 + 1.62, -2.24, 1.03, 0.116, 0.75, wall);
    let trim3 = sign[(i + (dir > 0 ? 3 : 0)) % sign.length];
    b2.plane(u, floor2 - 1.02, inset, w2, 2.04, 16774631, skin2, null, [first / 1e3, 1e-3, (last - first) / 1e3, (1e3 - cut3) / 1e3]), b2.box(u, floor2, inset + 0.057, w2, 0.102, 0.31, trim3);
    let y = floor2 - 1.97;
    b2.box(u, y * 0.5, inset + 0.034, w2, y, 0.087, 2367256);
    let count = Math.max(3, Math.round(w2 / 1.45));
    for (let j = 0; j < count; j++) {
      let dx = w2 / count, a2 = u - w2 * 0.5 + dx * (0.5 + j);
      b2.box(a2, y * 0.5, inset + 0.085, dx - 0.065, y - 0.18, 0.016, j % 2 ? 2106659 : 2434082), b2.box(a2 - dx * 0.49, y * 0.5, inset + 0.082, 0.065, y, 0.13, trim3), b2.box(a2, 0.153, inset + 0.109, dx, 0.283, 0.123, trim3);
      let pic = rect5((3 * i + Math.floor(j / 2) + 5 + (dir === 1 ? 3 : 0)) % 14), half5 = pic[2] / 2;
      b2.plane(
        a2,
        y * 0.537,
        inset + 0.099,
        dx - 0.116,
        y - 0.459,
        j % 4 ? 11181965 : 6906196,
        stock2,
        null,
        [pic[0] + half5 * (j % 2), pic[1] + 9e-3, half5, 0.211]
      ), b2.box(a2, y - 0.37, inset + 0.113, dx, 0.042, 0.065, trim3);
    }
    for (let s of [-1, 1])
      b2.box(u + s * (w2 * 0.5 - 0.09), floor2 * 0.5, inset + 0.11, 0.192, floor2, 0.31, cornice), b2.box(u + s * (w2 * 0.5 - 0.09), 0.18, inset + 0.18, 0.29, 0.36, 0.44, wall);
  }
  b2.basis = null;
}
async function extensions(scene) {
  let [a2, b2, stock2] = await Promise.all([
    texture("scene/garment.webp"),
    texture("scene/civic.webp"),
    displayAtlas(),
    junction(scene, "eastView", 60, 0.5043, 0.645),
    junction(scene, "westView", -139, 0.482, 0.71)
  ]), skins = [mat(a2), mat(b2)], r2 = random(256), works = new Batch(), lit2 = basic(null), interiors = basic(stock2), strip3 = elevation(works);
  for (let dir of [-1, 1]) {
    let near = dir < 0 ? -96 : 16;
    for (let s of [-1, 1]) {
      let brick2 = dir * s === 1;
      row(works, skins[brick2 ? 0 : 1], interiors, s * 11.48, near, dir, brick2, r2), strip3.section();
    }
  }
  strip3.section();
  let outer2 = works.flush(scene, !1);
  strip3.index(outer2), outer2.name = "Market Street • the next two blocks";
}
async function junction(scene, name, z, vanX, vanY) {
  let map = await texture("scene/" + name + ".webp", !1, 4), sign = z > 0 ? -1 : 1, height2 = 27.8 * 1216 / 1792, mat3 = new T51.MeshBasicMaterial({ map, transparent: !0, depthWrite: !1 });
  mat3.customProgramCacheKey = () => name, mat3.onBeforeCompile = (s) => {
    slide2(s, sign), s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", `
   vec2 a=vMapUv;
   float fall=abs(a.x-.5);
   float fadeOut=1.-smoothstep(.34+fall*.6,.49+fall*.95,a.y);
   float edge=smoothstep(.0,.078,min(a.x,1.-a.x));
   // The two prints meet the tracks on an 8 m lap, not a hard seam.
   // Keep the lap inside the modelled street even at the opposite end.
   float dx=abs((a.x-${vanX})*27.8);
   float dy=1.64+(a.y+${vanY}-1.)*${height2}-.149*smoothstep(6.425,6.57,dx);
   float approach=abs(cameraPosition.z-(${z.toFixed(1)}));
   float lap=clamp(1.56*8.6/(approach+8.6),.04,.257);
   float grain=.037*(sin(17.78*dx)+.62*sin(dx*34.7));
   float toe=smoothstep(.01,1.,dy/lap+grain);
   diffuseColor.a*=fadeOut*edge*.98*toe;
   outgoingLight=mix(outgoingLight,vec3(.65,.57,.47),.096);
   #include <opaque_fragment>`);
  };
  let width = 27.8, view = new T51.Mesh(leaf3(width, height2, vanX, vanY, sign), mat3);
  view.rotation.y = z > 0 ? Math.PI : 0, view.position.set(sign * (0.5 - vanX) * width, 1.64 + (vanY - 0.5) * height2, z), view.renderOrder = -7, scene.add(view);
}

// distance.js
async function distance(scene) {
  let [sky, city, river, tower, rivets] = await Promise.all([
    texture("scene/sky.webp", !0),
    texture("scene/skyline.webp"),
    texture("scene/river.webp"),
    texture("scene/belfry.webp", !1, 4),
    texture("scene/rivets.webp", !1, 4),
    extensions(scene)
  ]), crossing = suspension(scene, rivets), tick = townClock(scene, tower), vault = new T52.Mesh(new T52.SphereGeometry(202, 64, 32), new T52.ShaderMaterial({
    side: T52.BackSide,
    depthWrite: !1,
    uniforms: { sky: { value: sky }, clock: { value: 0 } },
    vertexShader: `varying vec3 aim;
   void main(){aim=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform sampler2D sky;uniform float clock;varying vec3 aim;
   void main(){
    vec3 d=normalize(aim);vec2 uv=vec2(atan(d.x,-d.z)/6.2831853*3.+.52+clock*.00047,clamp(d.y*.95+.07,.01,.985));
    // Derivatives straddle a three-turn longitude jump at due east.
    // Use the shortest periodic step, not the blurriest mip on that seam.
    vec2 dx=dFdx(uv),dy=dFdy(uv);
    dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
    vec3 c=textureGrad(sky,uv,dx,dy).rgb;
    // Avoid radial streaking around the pole where longitude is undefined.
    vec2 cap=vec2(.52+clock*.00047,.851)+vec2(.24,.183)*d.xz;
    c=mix(c,texture2D(sky,cap).rgb,smoothstep(.664,.975,d.y));
    float glow=pow(max(0.,dot(d,normalize(vec3(-.41,.53,-1.)))),12.);
    c=mix(vec3(.88,.81,.67),c,smoothstep(-.02,.42,d.y));
    c+=vec3(.53,.36,.155)*glow;
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`
  }));
  vault.renderOrder = -50, vault.frustumCulled = !1, scene.add(vault);
  for (let [map, z, w2, y, x] of [[city, -168, 228, 22.3, 6.65], [river, 127, 223, 14, -18.7]]) {
    let backdrop = new T52.MeshBasicMaterial({ map, fog: !1, transparent: !0, depthWrite: !1 });
    backdrop.customProgramCacheKey = () => z > 0 ? "delaware" : "civic", backdrop.onBeforeCompile = (s) => {
      s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", `
    float edge=${z > 0 ? "1.-smoothstep(.71,.94,vMapUv.y)" : "1."};
    diffuseColor.a*=edge*.97*smoothstep(.015,.139,vMapUv.x)*(1.-smoothstep(.816,.994,vMapUv.x));
    outgoingLight=mix(outgoingLight,vec3(.82,.74,.626),${z > 0 ? ".23" : ".136"});
    #include <opaque_fragment>`);
    };
    let panel3 = new T52.Mesh(new T52.PlaneGeometry(w2, w2 * 0.5), backdrop);
    panel3.renderOrder = -10, panel3.position.set(x, y, z), panel3.rotation.y = z > 0 ? Math.PI : 0, z < 0 && (panel3.scale.y = 576 / 1024, panel3.position.y -= w2 * 0.25 * 448 / 1024), scene.add(panel3);
  }
  let r2 = random(6474), motes = new T52.BufferGeometry(), pts = [], tones = [];
  for (let n = 0; n < 1510; n++)
    pts.push((r2() - 0.5) * 22, r2() * 8, r2() * 108 - 90), tones.push(...new T52.Color(r2() > 0.52 ? 16772522 : 16442310).toArray());
  motes.setAttribute("position", new T52.Float32BufferAttribute(pts, 3)), motes.setAttribute("color", new T52.Float32BufferAttribute(tones, 3));
  let dust = new T52.Points(motes, new T52.PointsMaterial({ map: particle(), vertexColors: !0, size: 0.033, opacity: 0.57, transparent: !0, depthWrite: !1 }));
  scene.add(dust);
  let plume = paint(128, 128, (g) => {
    let grad = g.createRadialGradient(62, 66, 0, 64, 64, 64);
    grad.addColorStop(0, "#fff6eaba"), grad.addColorStop(0.35, "#fffaee8a"), grad.addColorStop(1, "#ffffff00"), g.fillStyle = grad, g.fillRect(0, 0, 128, 128);
  }), mist = new T52.InstancedMesh(new T52.PlaneGeometry(), new T52.MeshBasicMaterial({ map: plume, transparent: !0, opacity: 0.21, depthWrite: !1, side: T52.DoubleSide }), 42);
  mist.frustumCulled = !1, scene.add(mist);
  let wings = new T52.BufferGeometry();
  wings.setAttribute("position", new T52.Float32BufferAttribute([0, 0, 0, 0.38, 0, 0.1, 0.12, 0, -0.16], 3));
  let flock2 = new T52.InstancedMesh(wings, new T52.MeshBasicMaterial({ color: 3944486, side: T52.DoubleSide }), 30);
  flock2.frustumCulled = !1, scene.add(flock2);
  let dummy = new T52.Object3D(), age = 0, last = 0;
  return { update(t, r3, eye, reduce, elapsed, heals) {
    tick(elapsed), crossing(Math.max(0, t - last) * (reduce ? 0.35 : 1), heals), age += Math.max(0, t - last) * smooth(0.05, 0.5, r3) * (reduce ? 0.3 : 1), last = t, vault.position.copy(eye), vault.material.uniforms.clock.value = age, dust.position.set(Math.sin(t * 0.123) * 1.6, Math.sin(t * 0.17) * 0.4, Math.cos(t * 0.12) * 2.8), dust.material.opacity = 0.62 - 0.48 * r3;
    for (let j = 0; j < 42; j++) {
      let u = j % 14, k = Math.floor(j / 14), f = (u / 14 + age * 0.074) % 1;
      dummy.position.set([-12.9, 13.4, -14.3][k] + f * 5 + 0.49 * Math.sin(j), [15, 17, 19][k] + f * 10, [-8, -40, -74][k] + Math.sin(j * 34.1) * 2), dummy.scale.setScalar(2.5 + 5 * f), dummy.rotation.set(0, Math.atan2(eye.x - dummy.position.x, eye.z - dummy.position.z), 0), dummy.updateMatrix(), mist.setMatrixAt(j, dummy.matrix);
    }
    mist.instanceMatrix.needsUpdate = !0;
    for (let i = 0; i < 15; i++) {
      let a2 = age * 0.18 + i * 0.28;
      dummy.position.set(15 * Math.sin(a2) + Math.sin(3 * i) * 3.5, 18.5 + Math.sin(i * 331) * 2 + Math.sin(a2) * 3.1, -44 + Math.cos(a2) * 19 + i * 0.31);
      for (let s = 0; s < 2; s++)
        dummy.rotation.set(0, a2 + Math.PI * (s + 0.5), Math.sin(age * 9.15 + i) * 0.68 + 0.24, "YXZ"), dummy.scale.setScalar(0.89 + Math.sin(i * 33) * 0.22), dummy.updateMatrix(), flock2.setMatrixAt(i * 2 + s, dummy.matrix);
    }
    flock2.instanceMatrix.needsUpdate = !0;
  } };
}

// architecture.js
import * as T89 from "three";

// abrasions.js
import * as T53 from "three";
var vert = `
uniform sampler2D lift;
uniform vec2 tile;
varying vec3 face;
uniform float recovered;
varying vec2 tape;
varying vec3 toEye;
void main(){
 tape=(uv+tile)/vec2(2.,3.);
 vec3 flaw=texture2D(lift,tape).rgb;
 vec3 p=position;
 // A few millimeters of relief at the lifted edges. No movement
 // apart from the wave of developer as it wets the bare fibres.
 float wet=1.-smoothstep(.0,.19,abs(flaw.b-recovered));
 p.z+=.003*flaw.r+.008*flaw.r*flaw.g+.026*wet*flaw.r;
 vec4 mv=modelViewMatrix*vec4(p,1.);
 face=normalMatrix[2];
 toEye=-mv.xyz;
 gl_Position=projectionMatrix*mv;
}
`, frag = `
uniform sampler2D lift;
uniform float recovered,visibility;
uniform vec3 body,amber;
varying vec3 face;
varying vec2 tape;
varying vec3 toEye;
void main(){
 vec3 mark=texture2D(lift,tape).rgb;
 float advance=mark.b-recovered;
 float paper=smoothstep(-.063,.059,advance);
 float solar=1.-smoothstep(.022,.097,abs(advance-.007));
 float gel=mark.r*paper;
 float edge=1.-abs(dot(normalize(toEye),normalize(face)));
 float grain=mark.g;
 float shade=clamp(.093+1.14*grain,.066,1.23);
 vec3 silver=mix(vec3(.123,.092,.063),body,smoothstep(.17,.681,grain));
 vec3 color=silver*shade;
 color+=vec3(.091,.076,.056)*edge*edge;
 color=mix(color,color*.45+amber,solar*.88);
 float opacity=visibility*min(1.,gel*(.862+.123*smoothstep(.5,.982,grain))+.65*solar*mark.r);
 if(opacity<.006)discard;
 gl_FragColor=vec4(color,opacity);
 #include <colorspace_fragment>
}
`, titles = ["The scraped negative", "A split down the silk", "The ring mark", "A lifted corner", "Track scars"], light = [16771780, 11394559, 16765296, 16759416, 16769697];
function flaking(scene, lift) {
  let scars = [];
  lift.colorSpace = T53.NoColorSpace;
  function lay(base2, i, x, y, z, w2, h4) {
    if (i === 2 || (i === 9 && (i = 2), !(i >= 0 && i < 5))) return;
    let geometry = new T53.PlaneGeometry(w2 - 0.062, h4 - 0.067, 34, 23), uniforms = {
      lift: { value: lift },
      tile: { value: new T53.Vector2(i % 2, 2 - (i >> 1)) },
      recovered: { value: -0.13 },
      visibility: { value: 1 },
      body: { value: new T53.Color(15391678) },
      amber: { value: new T53.Color(light[i]) }
    }, mat3 = new T53.ShaderMaterial({
      uniforms,
      vertexShader: vert,
      fragmentShader: frag,
      transparent: !0,
      depthWrite: !1
    }), sheet = new T53.Mesh(geometry, mat3);
    sheet.name = titles[i], sheet.renderOrder = 4, sheet.position.set(x, y, z + 55e-4).applyMatrix4(base2), sheet.quaternion.setFromRotationMatrix(base2), scene.add(sheet), scars[i] = { sheet, uniforms };
  }
  function mend(camera, heals) {
    let near = 1 / 0;
    for (let i = 0; i < 5; i++) {
      let { sheet, uniforms: u } = scars[i], range = camera.position.distanceTo(sheet.position), progress = (heals[i] - 0.204) / 0.335;
      sheet.visible = progress < 1 && range < 44, sheet.visible && (u.visibility.value = 0.984 * Math.min(1, (44 - range) / 11) * (1 - smooth(0.872, 1, progress)), u.recovered.value = Math.max(-0.13, progress), near = Math.min(near, range));
    }
    visible(lift, near);
  }
  return { lay, mend };
}

// courses.js
var cutStone = /* @__PURE__ */ new Set(["bank", "jeweler", "cinema", "cleaners", "post"]);
function courses(name, photo, paper3, line4) {
  let wall = mat(photo), brick2 = !cutStone.has(name);
  return wall.onBeforeCompile = (s) => {
    s.uniforms.honing = { value: paper3 }, s.uniforms.limeH = { value: line4 + 0.15 }, s.uniforms.joint = { value: brick2 ? name === "diner" ? 0.59 : 0.98 : 0 }, s.vertexShader = `varying vec3 wallAt;
` + s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
wallAt=position;`), s.fragmentShader = `varying vec3 wallAt;uniform sampler2D honing;uniform float limeH,joint;
` + s.fragmentShader.replace("#include <color_fragment>", `
    #include <color_fragment>
    vec2 cell=wallAt.zy*vec2(.9346,1.0936);
    float reach=1.-smoothstep(.007,.023,max(fwidth(cell.x),fwidth(cell.y)));
    float face=smoothstep(limeH+.08,limeH+.27,wallAt.y);
    vec3 score=texture2D(honing,cell).rgb-vec3(.497,.502,.502);
    float pores=score.g+score.b*.45;
    float valueAt=dot(diffuseColor.rgb,vec3(.28,.59,.13));
    float amount=face*reach*smoothstep(.022,.09,valueAt);
    float grit=mix(pores*1.51,.83*score.r+.46*pores,joint);
    diffuseColor.rgb*=1.+grit*amount;
    diffuseColor.rgb+=amount*joint*max(.0,score.r-.097)*.083;
   `);
  }, wall;
}

// tenants.js
var tenants = {
  camera: { 2: [0, 0.156, 0.55], 3: [0, 0.667, 0.52], 8: [8, 0.54, 0.5] },
  diner: { 1: [1, 0.503, 0.645] },
  hotel: { 21: [4, 0.53, 0.6], 32: [15, 0.5, 0.5], 38: [2, 0.31, 0.667], 42: [4, 0.125, 0.62] },
  books: { 2: [5, 0.52, 0.55], 6: [8, 0.68, 0.54], 9: [5, 0.226, 0.5] },
  cleaners: { 3: [9, 0.51, 0.47], 6: [3, 0.493, 0.55] },
  cinema: { 4: [6, 0.338, 0.56], 6: [6, 0.82, 0.61] },
  jeweler: { 4: [7, 0.503, 0.5] },
  market: { 4: [1, 0.81, 0.55], 7: [8, 0.515, 0.53] },
  flowers: { 6: [9, 0.43, 0.52], 9: [2, 0.85, 0.54] },
  post: { 1: [15, 0.52, 0.47], 3: [10, 0.234, 0.585], 4: [10, 0.781, 0.571] },
  depot: { 3: [11, 0.75, 0.48], 5: [11, 0.346, 0.56] },
  drugstore: { 6: [12, 0.21, 0.47], 8: [12, 0.528, 0.57], 10: [12, 0.835, 0.5] },
  bakery: { 3: [13, 0.776, 0.53], 4: [13, 0.292, 0.574] },
  bank: { 5: [14, 0.826, 0.637], 10: [14, 0.37, 0.608] }
}, plateAt = (name, index) => tenants[name][index][0];
function tile2(id, s = 4, t = 4, m = 0.018) {
  return [(id % s + m) / s, 1 - (1 + Math.floor(id / s) - m) / t, (1 - 2 * m) / s, (1 - 2 * m) / t];
}
var half3 = Math.PI / 2;
function walls(b2, x, y, z, w2, h4, d2, c, top4) {
  for (let s of [-1, 1]) b2.plane(x + s * w2 * 0.5, y, z, d2, h4, c, null, [0, -s * half3, 0]);
  b2.plane(x, y + h4 * 0.5, z, w2, d2, top4, null, [half3, 0, 0]), b2.plane(x, y - h4 * 0.5, z, w2, d2, c, null, [-half3, 0, 0]);
}
function frame3(id, width, height2, u, v) {
  let [x, y, w2, h4] = tile2(id), tall = width / (height2 * 1.25), du = Math.min(1, tall), dv = Math.min(1, 1 / tall), clip2 = (a2, f) => Math.max(0, Math.min(1 - f, a2 - f * 0.5)), left = clip2(u, du), low = clip2(1 - v, dv);
  return [x + left * w2, y + low * h4, w2 * du, h4 * dv];
}
var paint3 = [10385753, 8474955, 4806730, 7170130, 7892333, 4674392], lace = [16773067, 15195078, 12568779, 15062451, 13287599, 16775930];
function sample(a2, r2) {
  return a2[Math.floor(r2() * a2.length)];
}
function room({ name, i, x, y, w: w2, h: h4, b: b2, roll: r2, stock: stock2 }) {
  let tenant = tenants[name][i], lit2 = !!tenant, kind = lit2 ? 3 : r2() < 0.32 ? 0 : r2() < 0.52 ? 1 : 2, municipal = name === "post" || name === "bank" || name === "depot", cloth2 = sample(lace, r2), depth = lit2 ? Math.max(0.526, Math.min(1.218, 5.86 / (y + h4 * 0.5 - 1.615))) : 0.468 + r2() * 0.159, reveal = lit2 ? 0.176 : 0.131, coat3 = sample(paint3, r2), H = y + h4 / 2;
  walls(b2, x, H, 0.019 - reveal * 0.5, w2 + 1e-3, h4 + 1e-3, 0.063 + reveal, 9271655, 6772290);
  let head = lit2 ? name === "diner" ? 0.7 : 0.914 : 0.126, W = w2 + (lit2 ? municipal ? 0.256 : name === "hotel" ? 0.221 : 0.356 : 0) * 2, A = h4 + head + 0.072, C = H + (head - 0.072) * 0.5, sill2 = -reveal, spout;
  if (walls(b2, x, C, (sill2 - depth) * 0.5, W, A, depth + sill2 + 0.028, coat3, lit2 ? 9402725 : 5063484), lit2) {
    let [id, u, v] = tenant, daylight = id === 2 ? 11974849 : id === 6 ? 15719889 : 16773600, lift = Math.min(0.545, depth * (y - 1.63) / 12.45 + Math.max(0, v - 0.45) * 0.446), apron = lift + 0.072, tall = A - apron, film = frame3(id, W, tall, u, v);
    if (b2.plane(x, y + lift + tall / 2, -depth, W + 4e-3, tall + 8e-3, daylight, stock2.homes, null, film), name === "diner") {
      let [a2, d2, du, dv] = tile2(id), left = (a2 + du * 0.363 - film[0]) / film[2], bottom = (d2 + dv * 0.165 - film[1]) / film[3];
      spout = [x + (left - 0.5) * (W + 4e-3), y + lift + bottom * (tall + 8e-3) - 4e-3, -depth + 0.015];
    }
    b2.plane(x, y + lift - apron / 2, -depth + 2e-3, W + 4e-3, apron + 3e-3, 5126953), b2.plane(x, y + lift - 0.031, -depth + 3e-3, W, 0.066, 9921866), municipal || b2.box(x, y + h4 - 0.05, -0.211, w2 + 0.066, 0.032, 0.028, 6308125), b2.plane(x, C + A * 0.5 - 0.063, -depth + 0.011, W, 0.125, coat3);
  } else
    b2.plane(x, C, -depth, W + 6e-3, A + 4e-3, sample([3487284, 3616808, 5848629, 2301985], r2));
  let slide3 = lit2 ? municipal ? 0.018 : 0.19 + r2() * 0.284 : r2() < 0.21 ? 0.09 + 0.187 * r2() : 0;
  return { lit: lit2, kind, cloth: cloth2, slide: slide3, municipal, spout, id: tenant?.[0] };
}
function painted({ b: b2, name, i, x, y, w: w2, h: h4, stock: stock2 }, plan2) {
  name === "hotel" && i === 40 && b2.plane(x, y + h4 * 0.745, -0.05, w2 * 0.944, h4 * 0.365, 16375229, stock2.drape, null, tile2(11, 4, 3)), name === "jeweler" && i === 4 && b2.plane(x, y + h4 * 0.722, -0.052, w2 * 0.92, h4 * 0.328, 16775648, stock2.drape, null, tile2(10, 4, 3));
}

// joinery.js
import * as T54 from "three";
var pleat3 = new T54.PlaneGeometry(1, 1, 6, 11), tile3 = (n) => tile2(n, 4, 3), sashPaint = {
  diner: 9518642,
  camera: 16773334,
  books: 13549735,
  cleaners: 14931643,
  hotel: 5917762,
  cinema: 7366487,
  jeweler: 14930610,
  market: 5721408,
  flowers: 15720127,
  post: 5261365,
  depot: 8615520,
  drugstore: 3288872,
  bakery: 4601386,
  bank: 5129016
};
function shade(box2, plan2) {
  let { name, i, x, y, w: w2, h: h4, b: b2, stock: stock2, roll: r2 } = box2, { cloth: cloth2, kind, lit: lit2, id, municipal } = plan2, layer = (u, v, s, t, z, pattern3, color, rev = !1) => {
    let uv = tile3(pattern3);
    rev && (uv[0] += uv[2], uv[2] *= -1);
    let a2 = x + w2 * (u - 0.5), e = y + h4 * v;
    pattern3 === 4 || pattern3 === 5 ? b2.add(pleat3, a2, e, z, w2 * s, h4 * t, 1, color, stock2.drape, null, uv) : b2.plane(a2, e, z, w2 * s, h4 * t, color, stock2.drape, null, uv);
  };
  function blind(length, slats2) {
    let tip2 = 1 - length;
    if (layer(0.5, 1 - 0.5 * length, 0.985, length, -0.253, slats2 ? 2 : 3, cloth2), b2.box(x, y + tip2 * h4, -0.252, w2 * 0.984, 0.033, 0.027, slats2 ? 9598801 : 11966577), tip2 > 0.26) {
      let a2 = x + (slats2 ? w2 * 0.33 : 0);
      b2.plane(a2, y + tip2 * h4 - 0.116, -0.232, 9e-3, 0.205, 12490074), b2.box(a2, y + tip2 * h4 - 0.218, -0.23, 0.027, 0.054, 0.029, 7356970);
    }
  }
  if (!lit2)
    municipal || kind === 1 ? blind(0.43 + r2() * 0.57, !0) : kind === 0 ? (layer(0.5, 0.5, 1, 1, -0.32, 0, cloth2), r2() > 0.34 && layer(0.5, 0.92, 1, 0.16, -0.245, 6, 14204828)) : (layer(0.5, 0.5, 1, 1, -0.391, 1, cloth2), r2() > 0.38 && blind(0.23 + r2() * 0.415, !1));
  else if (municipal || [6, 7, 12, 15].includes(id))
    id !== 7 && blind(0.133 + r2() * 0.09, !0);
  else if (id !== 2 && id !== 0) {
    let pattern3 = [3, 9, 13].includes(id) ? 5 : 4, span = name === "hotel" ? 0.18 : 0.205 + r2() * 0.11;
    for (let side3 of [0, 1]) {
      let c = span * (0.88 + r2() * 0.25);
      layer(side3 ? 1 - c * 0.5 : c * 0.5, 0.496, c, 1, -0.265 - side3 * 0.011, pattern3, cloth2, !!side3);
    }
    [1, 9, 13].includes(id) && layer(0.5, 0.934, 0.975, 0.147, -0.225, 6, 16770237);
  } else id === 0 && i === 3 && blind(0.11, !1);
  if (!lit2 && !municipal && r2() < 0.09) {
    let t = Math.min(0.67, 0.49 * w2);
    b2.plane(x + w2 * 0.164, y + 0.061 + t / 2, -0.139, t, t, 16182749, stock2.drape, null, tile3(7));
  }
}
var vertical2 = [0, 0, Math.PI / 2];
function sash2(box2, plan2) {
  let { b: b2, name, cfg, x, w: w2, y, h: h4, stock: stock2, glass: glass2 } = box2, c = sashPaint[name], stone2 = cfg.lintel || 11640450, area = name === "cinema" || name === "jeweler", post = name === "post", slab = cfg.lintel || 12560264, depth = Math.min(0.19, y - (cfg.hall || 4.35) - 0.024), sill2 = area ? 0.074 : Math.max(0.076, depth), W = w2 + Math.min(w2 * 0.36, 0.388), tone = name === "camera" ? 16179918 : name === "hotel" ? 12429459 : name === "post" ? 16641487 : 14402982, face2 = y + 0.037 - sill2 * 0.5;
  if (b2.box(x, face2, 0.067, W, sill2, 0.249, stone2), b2.plane(x, face2, 0.193, W + 3e-3, sill2, tone, stock2.wood, null, tile3(9)), b2.box(x, y + 0.049, 0.094, W + 0.029, 0.029, 0.232, slab), b2.plane(x, face2 - sill2 * 0.36, 0.195, W, 0.011, 9729879), !area && !post) {
    let cap = name === "camera" || name === "bakery" || name === "books" ? 0.274 : name === "diner" || name === "hotel" || name === "flowers" ? 0.132 : 0.174;
    b2.box(x, y + h4 + cap * 0.5 - 0.022, 0.062, W, cap, 0.185, stone2), b2.plane(x, y + h4 + cap * 0.5 - 0.022, 0.156, W, cap, tone, stock2.wood, null, tile3(9)), b2.plane(x, y + h4 - 8e-3, 0.158, W, 0.022, 7757893);
  }
  let relief2 = 0.064, strip3 = (u, v, d2, s, t, turn7 = !1, paint4 = c) => {
    b2.plane(u, v, d2, turn7 ? t : s, turn7 ? s : t, paint4, stock2.wood, turn7 ? vertical2 : null, tile3(8));
  };
  for (let s of [-1, 1]) {
    let u = x + s * w2 * 0.5;
    b2.box(u, y + h4 / 2, -0.034, 0.066, h4 + 0.046, 0.213, c), strip3(u, y + h4 / 2, 0.074, 0.068, h4 + 0.05, !0), strip3(u - s * 0.048, y + h4 / 2, -6e-3, 0.046, h4, !0);
  }
  strip3(x, y + h4 - 0.014, relief2, w2, 0.078);
  let seam4 = h4 * (post ? 0.53 : name === "cinema" ? 0.565 : 0.506), base2 = h4 * plan2.slide;
  b2.box(x, y + seam4, -0.034, w2, 0.059, 0.056, c), strip3(x, y + seam4, -3e-3, w2, 0.059);
  let profile = post ? Math.round(w2 / 1.44) : 1, count = profile > 1 ? profile * 2 : w2 > 0.92 && name !== "hotel" ? w2 > 1.75 ? 3 : 2 : 1, grid4 = post || ["bakery", "drugstore", "bank"].includes(name), pane = (v, t, z, upper) => {
    b2.plane(x, y + v + t / 2, z, w2 - 0.048, t, 15855075, glass2);
    for (let j = 1; j < count; j++) {
      let u = x + (j / count - 0.5) * w2;
      j % 2 === 0 && profile > 1 || b2.plane(u, y + v + t / 2, z + 0.012, post ? 0.026 : 0.022, t, c);
    }
    (grid4 || upper && name === "camera") && b2.plane(x, y + v + t / 2, z + 0.014, w2, 0.021, c);
  };
  if (profile > 1) for (let j = 1; j < profile; j++) {
    let u = x + (j / profile - 0.5) * w2;
    b2.box(u, y + h4 / 2, -0.013, 0.088, h4, 0.1, c), strip3(u, y + h4 / 2, 0.04, 0.09, h4, !0);
  }
  pane(seam4, h4 - seam4, -0.022, !0), pane(base2, seam4, -0.096, !1), strip3(x, y + base2 + 0.025, -0.062, w2, 0.066), strip3(x, y + base2 + seam4, -0.069, w2, 0.051), shade(box2, plan2);
}

// draught.js
import * as T56 from "three";

// steam.js
import * as T55 from "three";

// settings17.js
var meals = [
  [-0.268, -0.132, -1, !1, 0.54],
  [0.318, -0.186, 1, !0, 1.154]
], slice = [0.023, -0.143], vase = [-0.014, -0.383], sugar = [-0.208, -0.533], milk = [-0.348, -0.464], napkins = [0.272, -0.548];

// steam.js
function steam(scene, booth) {
  let { cloud, uniforms } = ribbons(meals.map(([u, z, , lip]) => [-1.12 + u, 1.106 + (lip ? 0.069 : 0.078), z]));
  return cloud.applyMatrix4(booth), cloud.frustumCulled = !1, cloud.renderOrder = 1, cloud.name = "Coffee • backlit steam", scene.add(cloud), (distance2, t, heals, reduce) => {
    let k = (1 - smooth(4.1, 9.6, distance2)) * heals[2];
    cloud.visible = k > 3e-3 && !reduce, cloud.visible && (uniforms.time.value = t, uniforms.heat.value = k);
  };
}
function ribbons(sources) {
  let p2 = [], uv = [], phase = [], indices = [];
  for (let [x, y, z] of sources)
    for (let j = 0; j < 3; j++) {
      let root = p2.length / 3;
      for (let n = 0; n <= 18; n++) {
        let v = n / 18;
        for (let sign of [-1, 1])
          p2.push(x + (j - 1) * 0.016, y, z + 5e-3 * Math.sin(j * 3.55)), uv.push(sign, v), phase.push(15.08 + j * 2.28 + x * 21);
        let k = root + n * 2;
        n > 0 && indices.push(k - 2, k - 1, k, k, k - 1, k + 1);
      }
    }
  let geo = new T55.BufferGeometry();
  geo.setIndex(indices), geo.setAttribute("position", new T55.Float32BufferAttribute(p2, 3)), geo.setAttribute("uv", new T55.Float32BufferAttribute(uv, 2)), geo.setAttribute("breath", new T55.Float32BufferAttribute(phase, 1));
  let uniforms = { time: { value: 0 }, heat: { value: 0 } }, mat3 = new T55.ShaderMaterial({
    transparent: !0,
    depthWrite: !1,
    side: T55.DoubleSide,
    uniforms,
    vertexShader: `
   uniform float time;
   attribute float breath;
   varying vec3 steam;
   void main(){
    float v=uv.y;
    float f=v*7.1-time*1.97+breath;
    float lift=.16+.025*sin(breath);
    vec3 w=position;
    w.y+=v*lift;
    float wobble=.87*sin(f)+.56*cos(f*2.1+breath);
    float twist=.64*sin(f*1.14);
    float face=.011+.009*v+.004*sin(f*1.49);
    w.x+=uv.x*face*cos(twist)+.013*wobble*v+.022*v*v;
    w.z+=uv.x*face*sin(twist)+.021*v*sin(f*1.22);
    steam=vec3(uv,f);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(w,1.);
   }`,
    fragmentShader: `
   uniform float heat;
   varying vec3 steam;
   void main(){
    float v=steam.y,f=steam.z;
    float r=abs(steam.x+.1*cos(f*2.66));
    float w=exp(-r*r*7.)*.73+.27*exp(-r*r*3.);
    float a=smoothstep(.013,.24,v)*(1.-smoothstep(.31,.985,v));
    float d=.62+.28*sin(f)+.1*cos(f*3.+.89);
    gl_FragColor=vec4(.91,.85,.77,.235*heat*a*d*w);
    #include <colorspace_fragment>
   }`
  });
  return mat3.forceSinglePass = !0, { cloud: new T55.Mesh(geo, mat3), uniforms };
}

// draught.js
function breeze(drape4) {
  let air = { value: 0 }, living = { value: new Float32Array(5) };
  return drape4.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { air, living }), s.vertexShader = `uniform float air,living[5];
` + s.vertexShader.replace("#include <begin_vertex>", `
   #include <begin_vertex>
   vec2 fold=uv*vec2(4.,3.);
   if(fold.y>1.&&fold.y<2.&&fold.x<2.){
    float v=fold.y-1.,u=fract(fold.x);
    float hem=.9*(1.-smoothstep(.02,.39,v))+.13*sin(clamp((v-.39)*5.2,0.,3.14159));
    float puff=air*1.62+position.z*.813+position.y;
    float breath=sin(puff*1.476)*.34+.6*sin(puff)+.27*cos(2.85*puff+u*2.);
    float loose=hem*smoothstep(.014,.78,u)*living[int(clamp(floor(-position.z/16.),0.,4.))];
    transformed.x+=sign(position.x)*loose*(.072+.043*breath);
    transformed.z+=loose*(.043*breath+.014*cos(2.31*puff-12.*u));
   }
  `);
  }, (t, h4, reduce) => {
    air.value = t, reduce ? living.value.fill(0) : living.value.set(h4);
  };
}
var green2 = 2183498, brass7 = 13478251, rim3 = 8675904;
function fan(scene, { x, y, b: b2, motion: motion3 }) {
  let stand3 = new Batch(), rotor = new Batch(mat(null, { side: T56.DoubleSide })), leg = new T56.SphereGeometry(1, 16, 8), neck = new T56.CylinderGeometry(0.015, 0.043, 0.235, 16), ring2 = new T56.TorusGeometry(1, 0.014, 4, 32), V2 = Math.PI / 2, root = new T56.Group();
  root.applyMatrix4(b2.basis), scene.add(root);
  let frame4 = new T56.Group();
  frame4.position.set(x + 0.145, y + 1.01, -0.556), frame4.rotation.y = -0.349, root.add(frame4), b2.box(x + 0.015, y + 0.6, -0.691, 0.96, 0.065, 0.63, 5519144), b2.box(x + 0.014, y + 0.624, -0.38, 0.962, 0.014, 0.013, 11568723);
  for (let s of [-1, 1]) {
    let u = x + 0.015 + s * 0.323;
    b2.box(u, y + 0.356, -1.114, 0.045, 0.567, 0.049, 3746852), b2.box(u, y + 0.551, -0.799, 0.047, 0.035, 0.748, 6440759), b2.rod([u, y + 0.129, -1.091], [u, y + 0.542, -0.455], 0.017, 4402465), b2.rod([u, y + 0.499, -1.13], [u, y + 0.088, -1.13], 9e-3, 15188876);
  }
  b2.box(x + 0.016, y + 0.599, -1.091, 0.96, 0.065, 0.215, 5585441);
  for (let j = 0; j < 4; j++) {
    let u = x - 0.244 + j * 0.012;
    b2.box(u, y + 0.658 + 0.047 * j, -0.675, 0.283, 0.048, 0.303, j === 2 ? 7882810 : 4864305), b2.box(u, y + 0.651 + 0.047 * j, -0.524, 0.269, 0.028, 0.012, j === 3 ? 16180670 : 12359270);
  }
  for (let i = 0; i < 19; i++) {
    let cord = (k) => [x + 0.151 + 0.027 * k, y + 0.649 - 0.42 * Math.sin(Math.max(0, (k - 12) / 7) * 1.67), -0.628 - 0.03 * Math.sin(k / 3)];
    b2.rod(cord(i), cord(i + 1), 6e-3, 2168850, null, 5);
  }
  stand3.add(leg, 0, -0.346, 0, 0.146, 0.051, 0.133, green2), stand3.add(leg, 0, -0.369, 0, 0.153, 0.021, 0.14, 3615515), stand3.add(neck, 0, -0.226, -0.028, 1, 0.984, 1, green2), stand3.rod([0, -0.188, -0.029], [0, 0, -0.091], 0.023, 1321510, null, 12), stand3.add(leg, 0, 0, -0.088, 0.085, 0.087, 0.121, green2), stand3.add(leg, 0, 0, -0.066, 0.086, 0.088, 0.036, brass7), stand3.rod([0, 0, -0.078], [0, 0, 0.057], 0.029, rim3);
  for (let [r2, z, c] of [[0.224, 0, green2], [0.218, 0.048, brass7], [0.128, 0.079, rim3], [0.045, 0.09, brass7], [0.22, -0.056, rim3]])
    stand3.add(ring2, 0, 0, z, r2, r2, 0.243, c);
  stand3.add(leg, 0, 0, 0.086, 0.046, 0.046, 0.012, green2), stand3.add(leg, 0, 0, 0.093, 0.03, 0.03, 0.01, brass7);
  for (let j = 0; j < 12; j++) {
    let a2 = j * V2 / 3, P = (r2, z) => [Math.cos(a2) * r2, Math.sin(a2) * r2, z];
    stand3.rod(P(0.034, 0.091), P(0.216, 0.048), 22e-4, brass7, null, 5), stand3.rod(P(0.216, 0.048), P(0.22, -0.056), 23e-4, rim3, null, 5), j % 3 === 0 && stand3.rod(P(0.22, -0.056), P(0.074, -0.106), 8e-3, green2);
  }
  let paddle = new T56.Shape();
  paddle.moveTo(-0.011, 0.022), paddle.bezierCurveTo(-0.028, 0.067, -0.141, 0.138, -0.066, 0.182), paddle.bezierCurveTo(0.066, 0.254, 0.093, 0.112, 0.011, 0.02), paddle.closePath();
  let vane2 = new T56.ShapeGeometry(paddle, 8);
  for (let i = 0; i < 4; i++) rotor.add(vane2, 0, 0, 3e-3, 1, 1, 1, i % 2 ? 14333303 : 11897675, null, [0, -0.284, i * V2, "ZXY"]);
  stand3.flush(frame4, !1);
  let wheel3 = rotor.flush(frame4, !1);
  root.traverse((o) => {
    o.userData.dry = !0;
  }), wheel3.name = "Four brass blades", root.name = "A breeze to dry the prints";
  let last;
  motion3.push((t, h4, reduce, camera) => {
    root.visible = Math.abs(camera.position.z + 5.9) < 28;
    let dt = t - (last ?? t);
    last = t, !reduce && dt > 0 && dt < 1 && (wheel3.rotation.z = (wheel3.rotation.z + h4[0] * dt * 4.43) % (Math.PI * 2));
  });
}
function kitchen2(scene, { b: b2, motion: motion3 }, mouth) {
  let { cloud, uniforms } = ribbons([[0, 0, 0]]), base2 = new T56.Matrix4().makeTranslation(...mouth);
  cloud.applyMatrix4(b2.basis.clone().multiply(base2).scale(new T56.Vector3(3.36, 3.686, 0.52))), cloud.geometry.boundingSphere = new T56.Sphere(new T56.Vector3(0, 0.1, 0), 0.152), cloud.name = "On the boil", cloud.userData.dry = !0, scene.add(cloud), motion3.push((t, h4, reduce, camera) => {
    let distance2 = camera.position.distanceTo(cloud.position), warmth = h4[0] * (1 - smooth(14.4, 18.8, distance2));
    cloud.visible = !reduce && warmth > 2e-3, uniforms.time.value = t * 0.916, uniforms.heat.value = warmth * 1.575;
  });
}
function peg({ x, y, w: w2, h: h4, b: b2, stock: stock2 }) {
  let map = paint(416, 380, () => {
  });
  map.colorSpace = T56.SRGBColorSpace;
  let g = map.image.getContext("2d"), sheet = basic(map);
  function clip2(im, own) {
    let k = Math.min(395 / im.width, 312 / im.height), A = im.width * k, B = im.height * k;
    g.fillStyle = "#fff7e1", g.fillRect(0, 0, 416, 380), own && A < 270 && (g.save(), g.font = "27px Hand,serif", g.textAlign = "center", g.fillStyle = "#80664c", g.translate(53, 165), g.rotate(-Math.PI * 0.51), g.fillText("18 June ’46", 0, 0), g.restore()), g.fillStyle = "#d0bfa4", g.fillRect((416 - A) / 2, 12, A, B), g.drawImage(im, (416 - A) / 2, 13, A, B), g.save(), g.translate(205, 360), g.rotate(-0.046), g.font = "32px Hand,serif", g.fillStyle = "#493a2b", g.textAlign = "center", g.fillText(own ? "Keep this one." : "Market St.", 0, 0), g.restore(), map.needsUpdate = !0;
  }
  clip2(stock2.picture, !1), stock2.picture = null;
  let lowest = 1 / 0;
  stock2.pin = (src, n) => {
    if (n >= lowest) return;
    let im = new Image();
    im.onload = () => {
      n >= lowest || (lowest = n, clip2(im, !0));
    }, im.src = src;
  };
  let u = x - 6e-3, v = y + h4 * 0.762, d2 = -0.229, edge4 = [[x - w2 * 0.58, v + 0.087, d2], [u, v, d2], [x + w2 * 0.58, v + 0.1, d2 - 0.01]];
  for (let i = 0; i < 2; i++) b2.rod(edge4[i], edge4[i + 1], 5e-3, 10387802, null, 5);
  let tilt = [0.091, 0, 0.061];
  b2.box(u + 0.01, v - 0.156, d2 + 0.023, 0.439, 0.386, 4e-3, 12494982, null, tilt), b2.plane(u + 0.01, v - 0.156, d2 + 0.028, 0.44, 0.387, 16774878, sheet, tilt), b2.box(u, v + 0.021, d2 + 0.018, 0.023, 0.114, 0.043, 10777679, null, [0.09, 0, -0.064]), b2.box(u - 4e-3, v + 0.026, d2 + 0.047, 0.019, 0.112, 0.013, 14793602, null, [0.172, 0, -0.064]), b2.box(u - 4e-3, v + 0.013, d2 + 0.046, 0.024, 0.016, 0.021, 5192487);
}
function occupy(scene, box2, { spout }) {
  let { name, i } = box2;
  name === "camera" && i === 3 && fan(scene, box2), spout && kitchen2(scene, box2, spout), name === "hotel" && i === 38 && peg(box2);
}

// room-lens.js
import * as T57 from "three";
function roomLens(paper3) {
  let place = { value: new T57.Vector4(-2, -2, 1, 1) }, sheet = { value: paper3.map };
  sampledBy(paper3, sheet), paper3.onBeforeCompile = (s) => {
    s.uniforms.cropAt = place, s.uniforms.wirePrint = sheet, s.fragmentShader = `uniform vec4 cropAt;uniform sampler2D wirePrint;
` + s.fragmentShader.replace("#include <map_fragment>", `
    vec2 within=(vMapUv-cropAt.xy)/cropAt.zw;
    if(all(greaterThanEqual(within,vec2(-.001)))&&all(lessThanEqual(within,vec2(1.001)))){
     diffuseColor*=texture2D(wirePrint,within);
    }else{
     #include <map_fragment>
    }
   `);
  };
  let slot = -1, loading = !1, view = null;
  function remove() {
    if (slot === -1) return;
    let t = sheet.value;
    sheet.value = paper3.map, slot = -1, place.value.set(-2, -2, 1, 1), t.dispose(), t.image.close?.();
  }
  async function load(id) {
    loading = !0;
    try {
      let file = "rooms/" + String(id + 1).padStart(2, "0") + ".webp", image2 = await negative(file);
      if (view?.plate !== id) {
        image2.close?.();
        return;
      }
      let tex = new T57.Texture(image2);
      tex.colorSpace = T57.SRGBColorSpace, tex.anisotropy = 6, tex.needsUpdate = !0, sheet.value = tex, place.value.set(...tile2(id)), slot = id;
    } catch {
      view?.plate === id && (view.fallback = !0);
    } finally {
      loading = !1;
    }
  }
  return (pick) => {
    if (view = pick, !view) {
      remove();
      return;
    }
    if (view.plate === slot) {
      view.sharp = !0;
      return;
    }
    remove(), !loading && !view.fallback && load(view.plate);
  };
}

// upstairs.js
function openings({ crop: [l, t, r2], cut: cut3, upper = [] }, panel3) {
  let rows3 = [.../* @__PURE__ */ new Set([t, cut3, ...upper.flatMap((a2) => a2.slice(2))])].sort((a2, b2) => a2 - b2), sorted = upper.slice().sort((a2, b2) => a2[0] - b2[0]);
  for (let i = 1; i < rows3.length; i++) {
    let top4 = rows3[i - 1], bottom = rows3[i], here = l;
    for (let [from, to2, a2, d2] of sorted)
      a2 >= bottom || d2 <= top4 || (from > here && panel3(here, top4, from, bottom, 0.039, !0), here = to2);
    here < r2 && panel3(here, top4, r2, bottom, 0.039, !0);
  }
}
async function upstairs2(scene, picture) {
  let [homes, cloth2] = await Promise.all([
    texture("scene/lodgings.webp", !1, 6),
    texture("scene/shades.webp", !1, 5)
  ]), stock2 = { picture, homes: basic(homes), drape: basic(cloth2, { alphaTest: 0.435 }), wood: mat(cloth2) }, motion3 = [breeze(stock2.drape)], lens2 = roomLens(stock2.homes);
  function open(b2, name, i, a2, y, w2, h4, cfg, glass2) {
    let seed = [...name].reduce((s, c) => 31 * s + c.charCodeAt(0), 427), roll2 = random(seed + i * 3919 >>> 0), box2 = { b: b2, name, i, x: a2 + w2 * 0.5, y, w: w2, h: h4, cfg, roll: roll2, stock: stock2, glass: glass2, motion: motion3 }, plan2 = room(box2);
    sash2(box2, plan2), painted(box2, plan2), plan2.lit && occupy(scene, box2, plan2);
  }
  function project2(pick, t, heals, reduce, camera) {
    lens2(pick);
    for (let fn of motion3) fn(t, heals, reduce, camera, pick);
  }
  return { open, project: project2, pin: (src, n) => stock2.pin?.(src, n) };
}

// sunshade.js
import * as T59 from "three";

// stipple.js
import * as T58 from "three";
function collars(map) {
  let part = new T58.MeshPhongMaterial({ vertexColors: !0, map, specular: 4273440, shininess: 26 });
  return part.customProgramCacheKey = () => "weatheredBrass", part.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace("#include <map_fragment>", `
   vec2 pos=vMapUv-.5;
   float r=length(pos);
   float broad=texture2D(map,vMapUv*.34).r-.5;
   float grit=texture2D(map,vMapUv*.081).r-.5;
   float facing=1.-smoothstep(.002,.017,length(dFdx(normalize(vNormal)))+length(dFdy(normalize(vNormal))));
   float cut=mix(abs(pos.y),r,facing);
   float m=max(.001,fwidth(cut));
   float ring=smoothstep(.465-m,.465+m,cut);
   float h=(sin(cut*141.)*.14+sin(cut*56.)*.08)*(1.-smoothstep(.013,.06,m));
   diffuseColor.rgb*=max(.184,.925+ring*.64+h+broad*.91+grit*1.17);
   diffuseColor.rgb+=vec3(.049,.045,.036)*ring;
  `);
  }, part;
}

// webbing.js
function duckWeave(s) {
  s.fragmentShader = `
 float twine(float d,float r,float w){
  return clamp(min(2.*r,r+.5*w-abs(d))/w,0.,1.);
 }
 ` + s.fragmentShader.replace("#include <map_fragment>", "").replace("#include <color_fragment>", `
  vec2 uv=vMapUv;
  float across=fract(uv.x);
  float roll=min(uv.y,1.)*5.83+max(0.,uv.y-1.);
  vec2 size=max(fwidth(uv),vec2(.00018));
  float run=max(.00025,fwidth(roll));
  float grain=texture2D(map,vec2(uv.x,roll+.057*uv.x)).r-.525;
  float lap=twine(across-.979,.015,size.x);
  float seam=twine(across-.955,.0038,size.x);
  float finish=twine(uv.y-1.951,.031,size.y);
  float braid=twine(uv.y-1.887,.0056,size.y);
  float dye=.937+.81*grain-.128*lap;
  vec3 cotton=vColor.rgb;
  float sun=.018+.019*sin(uv.x*1.62+.68*uv.y)+.036*smoothstep(.89,1.25,uv.y);
  cotton=mix(cotton,vec3(.89,.769,.534),sun);
  float knot=.67+.326*sin(roll*224.)*(1.-smoothstep(.006,.03,run));
  float join=twine(uv.y-1.923,.0045,size.y);
  float gold=.357*lap+.901*knot*seam+.626*finish+.918*braid;
  cotton=mix(cotton,vec3(.64,.389,.169),clamp(gold,0.,1.));
  cotton*=1.-join*.281;
  float edge=twine(uv.y-1.964,.0048,size.y)*(.64+.3*sin(uv.x*176.)*(1.-smoothstep(.008,.04,size.x)));
  cotton=mix(cotton,vec3(.97,.75,.452),edge);
  // Brass washers on the stitched turn, with a punched dark center.
  vec2 q=vec2(mod(uv.x,3.)-1.54,(uv.y-1.185)*1.28);
  float r=length(q),aa=max(size.x,.92*size.y);
  float rim=twine(r-.026,.0085,aa);
  float hole=1.-smoothstep(.015-aa*.5,.016+aa*.5,r);
  float glint=clamp(.75+q.x*8.+q.y*14.,.32,1.44);
  cotton=mix(cotton,vec3(.039,.019,.014),hole*min(1.,.036/aa));
  cotton=mix(cotton,vec3(.726,.352,.091),rim*min(1.,glint));
  diffuseColor.rgb*=cotton*dye;
 `);
}

// sunshade.js
var columns = Array.from({ length: 17 }, (_, i) => (1 - Math.cos(Math.PI * i / 16)) * 0.5), run = [0, 0.215, 0.51, 0.753, 0.941, 1, 1.079, 1.192, 1.73, 2], coarse = [4, 4, 4, 4, 4, 2, 2, 2, 1, 1], sin18 = Math.sin, pi3 = Math.PI;
function pattern2() {
  let ix = [], p2 = new Float32Array(run.length * columns.length * 3), uv = new Float32Array(run.length * columns.length * 2), piece = new T59.BufferGeometry();
  piece.setAttribute("position", new T59.BufferAttribute(p2, 3)), piece.setAttribute("uv", new T59.BufferAttribute(uv, 2));
  let dye = new Float32Array(run.length * columns.length);
  piece.setAttribute("dye", new T59.BufferAttribute(dye, 1));
  let n = columns.length;
  for (let j = 0; j < run.length - 1; j++) {
    let step = coarse[j], next = coarse[j + 1];
    for (let k = 0; k < n - 1; k += step) {
      let a2 = j * n + k;
      step !== next ? ix.push(a2, a2 + n, a2 + n + next, a2, a2 + n + next, a2 + step, a2 + step, a2 + n + next, a2 + n + step) : ix.push(a2, a2 + n, a2 + step, a2 + step, a2 + n, a2 + n + step);
    }
  }
  return piece.setIndex(ix), (i, count, depth, w2, stitch2) => {
    let idx = 0;
    for (let v of run) for (let u of columns) {
      let across2 = (i + u) / count, hem3 = Math.sqrt(Math.max(0, 4 * u * (1 - u))), drape4 = sin18(across2 * pi3), wave = sin18((i + u) * 0.87 + stitch2), stretch = 0.012 * drape4 + 15e-4 * wave, y, z;
      if (v <= 1) {
        let slack = 0.029 + 0.017 * wave + 0.068 * drape4 + 0.012 * hem3;
        y = -0.928 * v - slack * sin18(v * pi3) - stretch * v, z = 0.035 + v * (depth - 0.028);
      } else {
        let q2 = v - 1, fall = 0.192 + 0.111 * hem3 + 4e-3 * sin18((i + u) * 2.843 + stitch2);
        y = -0.928 - stretch - (q2 <= 0.192 ? q2 * 0.409 : 0.07853 + (fall - 0.054) * (q2 - 0.192) / 0.808), z = depth + 7e-3 + 0.044 * sin18(Math.min(q2 / 0.192, 1) * pi3 / 2) + (wave * 0.016 + 8e-3 * hem3 + 4e-3 * sin18(7 * (i + u))) * q2 * q2;
      }
      p2[idx * 3] = w2 * u, p2[idx * 3 + 1] = y, p2[idx * 3 + 2] = z, uv[idx * 2] = i + u, uv[idx * 2 + 1] = v, dye[idx] = (0.964 + 0.033 * wave) * (1 - 0.084 * drape4 * hem3 - 0.092 * +(v === 1.192)), idx++;
    }
    return piece.computeVertexNormals(), piece;
  };
}
function draper(map) {
  map.colorSpace = T59.NoColorSpace;
  let cloth2 = mat(map, { side: T59.DoubleSide });
  cloth2.customProgramCacheKey = () => "twill", cloth2.onBeforeCompile = duckWeave;
  let shades2 = new Batch(cloth2), apron = elevation(shades2), cut3 = pattern2(), tone = new T59.Color();
  function fit(basis, x, y, width, tint2, depth, striped) {
    let count = Math.round(width / 0.32), w2 = width / count;
    shades2.basis = basis;
    for (let i = 0; i < count; i++) {
      let where = x - width / 2 + i * w2;
      tone.set(i % 2 && striped ? 15324847 : tint2).multiplyScalar(1.071 + 0.084 * sin18((i + 0.4) * 6.72 + width)), shades2.add(cut3(i, count, depth, w2, width), where, y, 0, 1, 1, 1, tone);
    }
    apron.section();
  }
  function mount(block) {
    let group = shades2.flush(block);
    group.name = "Cotton duck • nine sunshades", apron.index(group);
  }
  return { fit, mount, metal: collars(map) };
}

// signs.js
import "three";

// braces.js
import * as T60 from "three";
var forgings = /* @__PURE__ */ new Map();
function forging(n) {
  if (!forgings.has(n)) {
    let part = new T60.CylinderGeometry(1, 1, 1, n, 1, !1), p2 = part.attributes.position, dye = new Float32Array(p2.count);
    for (let i = 0; i < p2.count; i++) {
      let t = p2.getX(i) * 0.28 + p2.getZ(i) * 0.31;
      dye[i] = (i <= 2 * n + 1 ? 0.887 + t : 0.848) + 0.042 * Math.cos(31.8 * i);
    }
    part.setAttribute("dye", new T60.BufferAttribute(dye, 1)), forgings.set(n, part);
  }
  return forgings.get(n);
}
var iron6 = 3685174, rust = 5323564, brass8 = 11765323;
function stays(b2, x, y, width, d2, metal3) {
  let front4 = y - 0.981, axle = (x2, y2, z, h4, r2, tone, n = 12) => b2.add(forging(n), x2, y2, z, r2, h4, r2, tone, metal3, [0, 0, -Math.PI * 0.5]);
  axle(x, y + 0.012, 0.089, width + 0.13, 0.063, rust), axle(x, front4, d2 - 8e-3, width + 0.057, 0.03, iron6), b2.box(x, y + 0.073, 0.056, width + 0.24, 0.037, 0.19, 6639674);
  for (let side3 of [-1, 1]) {
    let a2 = x + side3 * (width * 0.5 - 0.062), z = d2 - 8e-3, cap = x + side3 * (width * 0.5 + 0.03);
    b2.box(a2, y - 0.75, 0.058, 0.092, 1.51, 0.12, iron6), b2.box(a2, y - 1.517, 0.128, 0.121, 0.218, 0.093, rust);
    for (let u of [y - 0.387, y - 1.515])
      b2.box(a2, u, 0.163, 0.089, 0.117, 0.134, 4670268), axle(a2, u, 0.21, 0.126, 0.035, rust, 8), axle(a2 + side3 * 0.065, u, 0.21, 0.024, 0.021, brass8, 6);
    let elbow2 = [a2, y - 1.253, 0.463 * d2 + 0.161], tip2 = [a2, front4 - 0.012, z];
    b2.rod([a2, y - 1.513, 0.206], elbow2, 0.021, iron6), b2.rod(elbow2, tip2, 0.024, rust), axle(a2, elbow2[1], elbow2[2], 0.057, 0.044, iron6), axle(a2 + side3 * 0.033, elbow2[1], elbow2[2], 0.017, 0.026, brass8, 6), b2.rod([a2, y - 0.387, 0.21], [a2, front4 - 9e-3, z], 0.013, iron6);
    for (let t of [0.048, 0.853])
      b2.rod([a2, y - 0.387 - 0.603 * t, 0.21 + (z - 0.21) * t], [a2, y - 0.387 - 0.603 * (t + 0.073), 0.21 + (z - 0.21) * (t + 0.073)], 0.0184, brass8);
    axle(a2, front4, z, 0.063, 0.037, iron6, 16), axle(cap, front4, z, 0.046, 0.038, brass8, 18), axle(cap + side3 * 0.019, front4, z, 0.014, 0.0323, 3549981, 14), axle(cap + side3 * 0.024, front4, z, 0.018, 0.023, rust, 6), axle(cap + side3 * 0.034, front4, z, 5e-3, 0.012, 12884325, 12), b2.box(cap + side3 * 0.0367, front4, z, 7e-4, 0.0176, 28e-4, 2233870, null, [0.879, 0, 0]), axle(cap, y + 0.012, 0.089, 0.085, 0.075, iron6);
  }
}

// signs.js
var cream3 = "#fff0c0", types = [
  ["CAMERAS", "#075051"],
  ["CLEANERS", "#932b25"],
  ["JEWELS", "#133635"],
  ["POST", "#1c405c"],
  ["TICKETS", "#8b2822"],
  ["PALACE", "#a83525"],
  ["HOTEL", "#272a31"],
  ["LUNCH", "#134258"],
  ["MARKET", "#86462e"],
  ["BAKERY", "#324237"],
  ["BOOKS", "#762922"],
  ["FLOWERS", "#30534c"],
  ["DRUGS", "#7d1915"],
  ["CAFE", "#18564f"]
];
function lettering() {
  let r2 = random(67), atlas2 = paint(2048, 2048, (g) => {
    types.forEach(([name, bg], i) => {
      let x = i % 8 * 256, y = Math.floor(i / 8) * 1024;
      g.save(), g.translate(x, y), g.fillStyle = bg, g.fillRect(0, 0, 256, 1024);
      let s = g.createLinearGradient(0, 0, 256, 970);
      s.addColorStop(0, "#fff7b347"), s.addColorStop(0.34, "#ffffed04"), s.addColorStop(0.9, "#2e1b0b5c"), s.addColorStop(1, "#100a0544"), g.fillStyle = s, g.fillRect(0, 0, 256, 1024);
      for (let a2 of [12, 22, 33])
        g.strokeStyle = a2 === 33 ? "#e3c1858c" : cream3, g.lineWidth = a2 === 12 ? 7 : 2, g.strokeRect(a2, a2, 256 - 2 * a2, 1024 - 2 * a2);
      let size = Math.min(192, 1040 / name.length);
      g.textAlign = "center", g.textBaseline = "middle", g.font = size + "px Block, sans-serif", [...name].forEach((ch, j) => {
        let cy = 58 + (j + 0.5) * 910 / name.length - size * 0.034;
        g.fillStyle = "#160e0a96", g.fillText(ch, 132, cy + 7, 174), g.fillStyle = cream3, g.fillText(ch, 127, cy, 174);
      });
      for (let j = 0; j < 3200; j++) {
        let d2 = r2() ** 7 * 5 + 0.8;
        g.fillStyle = r2() < 0.43 ? "#28190954" : "#fefdd638", g.fillRect(r2() * 256, r2() * 1024, d2, d2 * 0.8);
      }
      for (let u of [21, 235]) for (let v = 27; v < 1015; v += 51)
        g.fillStyle = "#19120f", g.beginPath(), g.arc(u, v, 5, 0, 7), g.fill(), g.fillStyle = "#ffdb9f", g.beginPath(), g.arc(u - 1, v - 2, 3.4, 0, 7), g.fill();
      g.restore();
    });
  });
  return mat(atlas2, { emissiveMap: atlas2, emissive: 3154712 });
}
function blade2(b2, m, i, x, y, s = 1) {
  let w2 = s * 1.1, h4 = s * 4.36, z = w2 * 0.65 + 0.34;
  b2.box(x, y, z, 0.275, h4 + 0.08, w2 + 0.09, 3286556), b2.box(x, y, z, 0.21, h4 + 0.2, w2 + 0.017, types[i][1]), b2.box(x, y, z + w2 / 2 + 0.052, 0.065, h4 + 0.03, 0.02, 15385722);
  for (let dy of [-1, 1])
    b2.box(x, y + h4 * 0.42 * dy, (z + 0.2) * 0.5, 0.072, 0.096, z + 0.28, 3220509), b2.box(x, y + h4 * 0.42 * dy, 0.16, 0.32, 0.32, 0.31, 4732459), b2.rod([x, y + h4 * 0.38 * dy, z], [x, y + dy * h4 * 0.7, 0.067], 0.027, 2497301), b2.plane(x + dy * 0.139, y, z, w2, h4, 16777215, m, [0, dy * Math.PI * 0.5, 0], [i % 8 / 8 + 1e-3, 1 - (Math.floor(i / 8) + 1) * 0.5 + 2e-3, 0.123, 0.496]);
}
function awning(b2, cloth2, x, y, width, tint2, depth = 1.8, striped = !0) {
  cloth2.fit(b2.basis, x, y, width, tint2, depth, striped), stays(b2, x, y, width, depth, cloth2.metal);
}
function escape(b2, x, y, w2, levels, step, direction = 1) {
  for (let i = 0; i < levels; i++) {
    let ground = y + step * i;
    for (let j = 0; j < 10; j++) b2.box(x, ground, 0.035 + j * 0.106, w2, 0.045, 0.055, 2630949);
    for (let z of [0.23, 0.97]) b2.box(x, ground - 0.062, z, w2, 0.11, 0.06, 2630949);
    for (let k = 0; k <= w2 / 0.18; k++) b2.box(x - w2 / 2 + k * 0.18, ground + 0.46, 1.05, 0.022, 0.98, 0.024, 2630949);
    for (let dy of [0.13, 0.82, 0.97]) b2.box(x, ground + dy, 1.045, w2, 0.038, 0.04, 2630949);
    for (let side3 of [-1, 1]) {
      let s = x + side3 * w2 * 0.5;
      b2.box(s, ground + 0.97, 0.55, 0.048, 0.041, 1.06, 2630949), b2.box(s, ground + 0.5, 1.04, 0.045, 1, 0.045, 2630949), b2.rod([s, ground - 0.91, 0.06], [s, ground - 0.06, 1.04], 0.033, 2630949);
    }
    if (i > 0) {
      let dx = direction * 2.94, left = x - 0.5 * dx;
      for (let u of [1.09, 1.603])
        b2.rod([left, ground - 0.038, u], [left + dx, ground - step - 0.038, u], 0.042, 4602161, null, 6);
      for (let n = 0; n < 15; n++) {
        let u = n / 15;
        b2.box(left + u * dx, ground - step * u, 1.34, 0.218, 0.05, 0.55, 2630949), n % 2 === 0 && b2.box(left + u * dx, ground - step * u + 0.4, 1.62, 0.03, 0.85, 0.035, 2630949);
      }
      for (let v of [-0.035, 0.84]) b2.rod([left, ground + v, 1.62], [left + dx, ground - step + v, 1.62], 0.035, 2630949);
    }
  }
}

// glass.js
import * as T63 from "three";

// mirrors.js
import * as T62 from "three";
function mirrors(small) {
  let eye = new T62.PerspectiveCamera(), look2 = new T62.Vector3(), lastPos = new T62.Vector3(), vp2 = new T62.Matrix4(), clear = new T62.Color(), live = new T62.WebGLRenderTarget(small ? 320 : 544, small ? 240 : 340, { colorSpace: T62.SRGBColorSpace }), side3 = { value: 0 }, last = -100, then = 0, prev = 0;
  function bind(s) {
    s.uniforms.lookingGlass = { value: live.texture }, s.uniforms.imageOf = { value: vp2 }, s.uniforms.face = side3;
  }
  function include(...roots) {
    for (let root of roots) root.traverse((o) => {
      (o.isLight || o.isMesh && !o.material?.transparent) && o.layers.enable(4), o.isLight && o.layers.enable(7);
    });
  }
  function render(renderer, scene, cam, t, quality) {
    cam.getWorldDirection(look2);
    let sign = Math.sign(look2.x), tilt = Math.abs(look2.x), { x, z } = cam.position, booth = x > 11.112 && x < 13.18 && z > -11.54 && z < -5.514, face2 = booth ? 2 : sign;
    if (small && quality < 0.8 || (booth ? look2.x > 0.673 || look2.y < -0.79 : tilt < 0.28 || Math.abs(x) < 2.4 || x * sign < 0 || cam.rotation.x < -0.55)) {
      side3.value = 0;
      return;
    }
    let moved = cam.position.distanceToSquared(lastPos) > 0.019 || Math.abs(cam.rotation.y - then) > 0.023;
    if (side3.value === face2 && prev === cam.fov && t - last < (moved ? small ? 0.09 : 0.059 : small ? 0.158 : 0.092)) return;
    then = cam.rotation.y, last = t, side3.value = face2, prev = cam.fov, lastPos.copy(cam.position), eye.copy(cam), eye.layers.set(booth ? 7 : 4), eye.position.x = (booth ? 22.224 : 22.23 * sign) - cam.position.x, eye.rotation.set(cam.rotation.x, -cam.rotation.y, -cam.rotation.z, "YXZ"), eye.fov = Math.min(105, cam.fov + 14), eye.updateProjectionMatrix(), eye.updateMatrixWorld(), vp2.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse);
    let back4 = scene.background, alpha = renderer.getClearAlpha();
    renderer.getClearColor(clear), scene.background = null, renderer.setRenderTarget(live), renderer.setClearColor(0, 0), renderer.render(scene, eye), renderer.setClearColor(clear, alpha), scene.background = back4;
  }
  return { target: live, reset() {
    last = -100, side3.value = 0;
  }, bind, render, include };
}
var glazing = `
 uniform sampler2D lookingGlass;
 uniform mat4 imageOf;
 uniform float face;
`, motion2 = `
 if(face<1.5&&face*windowAt.x>0.){
  vec4 ref=imageOf*vec4(windowAt,1.);
  vec2 xy=ref.xy/max(ref.w,.01)*.5+.5;
  xy.x+=ripple*.39;
  float edge=min(min(xy.x,xy.y),min(1.-xy.x,1.-xy.y));
  vec4 moving=texture2D(lookingGlass,xy);
  float seen=smoothstep(.01,.07,edge)*step(.01,ref.w)*smoothstep(.27,.53,dotN);
  // A car obscures part of the street image. Adding opacity here
  // would double-count its light and paint the sides onto the stock.
  glint=mix(glint,moving.rgb,seen*moving.a*.886);
 }
`;

// glass.js
async function plateGlass(small) {
  let bounce = mirrors(small), across2 = await texture("scene/across.webp", !1, 4), mat3 = new T63.MeshPhongMaterial({
    vertexColors: !0,
    color: 2508621,
    transparent: !0,
    opacity: 0.16,
    depthWrite: !1,
    shininess: 46,
    specular: 11245436
  });
  return mat3.onBeforeCompile = (s) => {
    s.uniforms.across = { value: across2 }, bounce.bind(s), s.vertexShader = `varying vec3 windowAt;
` + s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
 windowAt=position;`), s.fragmentShader = glazing + `varying vec3 windowAt;uniform sampler2D across;
` + s.fragmentShader.replace("#include <opaque_fragment>", `
    vec3 ray=normalize(windowAt-cameraPosition);
    float dotN=clamp(abs(ray.x),.0,1.);
    // Uncoated cylinder glass, with a much stronger return at grazing
    // incidence. Keep both the passerby and the wall in one reflection.
    float fr=pow(1.-dotN,3.64);
    float dist=(abs(windowAt.x)+11.42)/max(dotN,.10);
    // Long drawn cylinder glass: weak vertical ripples, short horizontal seams.
    vec2 glass=windowAt.zy;
    float ripple=sin(glass.x*9.48+.16*sin(glass.y*1.6))*.006
                 +.001*sin(71.*glass.x+glass.y*.16);
    vec2 other=glass+dist*(ray.zy+vec2(ripple,.002*cos(5.4*glass.y)));
    float east=step(.0,-windowAt.x);
    float u=mix((16.-other.x)/112.,(other.x+96.)/112.,east);
    float y=other.y/24.;
    vec2 pos=vec2(clamp(u,.002,.998),.5*east+.5*clamp(y,.003,.996));
    vec3 wall=texture2D(across,pos).rgb;
    float side=smoothstep(.0,.095,min(u,1.-u));
    vec3 sky=mix(vec3(.746,.679,.523),vec3(.32,.54,.77),smoothstep(-.04,.59,ray.y));
    vec3 base=mix(vec3(.05,.048,.034),wall,smoothstep(-.12,.035,y));
    vec3 glint=mix(base,sky,max(smoothstep(.82,1.03,y),(1.-side)*smoothstep(-.13,.22,y)));
    ${motion2}
    float near=1.-smoothstep(24.,65.,dist);
    float haze=pow(.5+.5*sin(2.2*glass.x+sin(.6*glass.y)),6.);
    float tread=.5+.5*sin(87.*glass.x+.13*cos(9.21*glass.y));
    outgoingLight=.083*outgoingLight+glint*vec3(.864,.979,1.038)+vec3(.017,.019,.022)*haze;
    diffuseColor.a=.048+.537*fr+near*.014+.009*haze+.003*tread;
    #include <opaque_fragment>`);
  }, { mat: mat3, bounce, across: across2 };
}
function insideWindow(bounce) {
  let uniforms = {};
  return bounce.bind({ uniforms }), new T63.ShaderMaterial({
    side: T63.BackSide,
    transparent: !0,
    depthWrite: !1,
    uniforms,
    vertexShader: `
  varying vec3 pane;
  void main(){
   pane=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
    fragmentShader: glazing + `
  varying vec3 pane;
  void main(){
   vec3 look=normalize(pane-cameraPosition);
   vec2 p=pane.zy;
   float r=1.-min(1.,abs(look.x));
   float seam=.5+.5*sin(p.x*17.+.18*cos(p.y*3.));
   float furrow=.5+.5*sin(p.x*112.47+.772*sin(.84*p.y));
   float glow=smoothstep(.728,.936,r)*(.52+.32*seam+.075*furrow);
   vec3 hue=vec3(.236,.264,.244);
   float a=.021+.039*glow;
   if(face>1.5){
    vec4 clip=imageOf*vec4(pane,1.);
    vec2 uv=.5+.5*clip.xy/max(.001,clip.w);
    uv.x+=.00274*seam;
    vec4 table=texture2D(lookingGlass,uv);
    float edge=min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y));
    float view=smoothstep(.006,.077,edge)*step(.01,clip.w)*table.a;
    hue=mix(hue,table.rgb*vec3(.951,1.014,1.09)+vec3(.01,.022,.024),view);
    a+=view*(.023+.225*pow(r,3.41));
   }
   gl_FragColor=vec4(hue,a);
   #include <colorspace_fragment>
  }`
  });
}

// cases.js
import * as T75 from "three";

// milliner.js
import * as T64 from "three";
var rot = [Math.PI * 0.328, 0.067, 0.223], { sin: sin19, cos: cos15, PI: PI13 } = Math;
function straw(b2, x, y, z, { parts }) {
  let photo = bolts(1536, 1536), profile = [
    // radius and height in mm. Each row follows a ring of woven straw
    // in the photograph, including a separate profile for the ribbon.
    [0, 113, 0, 367, 313, 1.04],
    [53, 113, 103, 367, 313, 1.01],
    [88, 111, 169, 367, 313, 1.05],
    [98, 109, 195, 367, 313, 1.01],
    [104, 104, 212, 367, 313, 0.99],
    [108, 96, 219, 367, 313, 0.91],
    [109, 88, 222, 367, 313, 0.79],
    [111, 44, 224, 368, 315, 0.72],
    [112, 34, 224, 368, 321, 0.79],
    [114, 33, 225, 370, 327, 0.903],
    [114, 31, 226, 372, 332, 0.947],
    [115, 24, 227, 374, 341, 0.83],
    [116, 12, 230, 377, 354, 0.64],
    [117, 8, 232, 379, 363, 0.592],
    [115, 6, 233, 379, 366, 0.494],
    [119, 3, 243, 379, 369, 0.672],
    [141, 2, 284, 381, 375, 0.93],
    [166, 1, 334, 383, 378, 1],
    [183, 0, 354, 383, 378, 0.963],
    [186, -1, 358, 383, 378, 0.81],
    [187, -3, 361, 383, 378, 0.551],
    [185, -4, 357, 383, 378, 0.548],
    [172, -5, 334, 383, 378, 0.49],
    [117, 0, 248, 379, 370, 0.367],
    [103, 0, 207, 367, 313, 0.122],
    [99, 74, 201, 367, 313, 0.03],
    [0, 88, 0, 367, 313, 0.02]
  ];
  photo.rows(82, profile, ([r2, h4, a2, u, v, shade2], t) => {
    let s = sin19(t), c = cos15(t), flip = Math.max(0, (r2 - 117) / 70) * (3.8 * sin19(t * 2 - 0.83) + 4 * cos15(t * 3 + 1.16) - 4 * s);
    return [r2 * s * 1e-3, (h4 + flip) * 1e-3, r2 * c * 989e-6, u + a2 * s, v + a2 * c * 0.977, shade2 * (0.963 + 0.115 * s)];
  }), photo.use(b2, x, y, z, parts, rot);
}
function hat(b2, x, y, z, h4) {
  let { grain: grain2, gold: gold4, shadow } = h4, stem3 = (u, r2, a2, mat3, c) => {
    b2.add(new T64.CylinderGeometry(r2, r2 * 1.023, a2, 24), x, y + u, z, 1, 1, 1, c, mat3);
  };
  shadow(b2, x, y, z, 0.413, 0.357), stem3(0.017, 0.107, 0.034, grain2, 5385503), stem3(0.038, 0.099, 8e-3, gold4, 11893050), stem3(0.053, 0.072, 0.022, grain2, 9128233), stem3(0.233, 0.015, 0.36, gold4, 12026435);
  for (let i = 0; i < 4; i++) stem3(0.07 + i * 0.027, 0.038 - 4e-3 * i, 0.016, grain2, 4991510);
  b2.add(new T64.SphereGeometry(1, 19, 11), x, y + 0.426, z, 0.067, 0.057, 0.067, 6632994, grain2), straw(b2, x, y + 0.44, z + 0.031, h4);
}
function gloves2(b2, x, y, z, h4) {
  let { parts, shadow, gold: gold4, grain: grain2 } = h4;
  shadow(b2, x, y, z, 0.676, 0.644), b2.box(x, y + 0.041, z, 0.441, 0.082, 0.434, 6634276, grain2), b2.box(x, y + 0.086, z, 0.455, 0.011, 0.446, 9986618, gold4), b2.box(x, y + 0.112, z, 0.434, 0.041, 0.402, 5454118, grain2), b2.box(x, y + 0.176, z - 0.069, 0.348, 0.112, 0.201, 4007703, grain2);
  let lean = 0.487;
  b2.box(x, y + 0.214, z, 0.423, 0.048, 0.421, 2832201, null, [lean, 0, 0]), b2.box(x, y + 0.239, z + 0.013, 0.402, 0.012, 0.404, 3425618, null, [lean, 0, 0]);
  for (let side3 of [-1, 1])
    b2.box(x + 0.203 * side3, y + 0.243, z + 0.015, 9e-3, 0.019, 0.415, 12686937, gold4, [lean, 0, 0]), b2.box(x, y + 0.243 + side3 * 0.095, z + 0.015 - side3 * 0.179, 0.416, 0.018, 9e-3, 12686937, gold4, [lean, 0, 0]);
  let geo = new T64.PlaneGeometry(0.257, 0.383, 22, 32), p2 = geo.attributes.position, ink7 = [];
  for (let i = 0; i < p2.count; i++) {
    let u = geo.attributes.uv.getX(i), v = geo.attributes.uv.getY(i), core = sin19(PI13 * v) ** 0.72, ripple = 5e-3 * cos15(10 * u + 3 * v) + 3e-3 * sin19(43 * u + 15 * v);
    p2.setZ(i, 4e-3 + core * (0.015 + ripple)), ink7.push(0.923 + 11 * ripple - 0.076 * (1 - v));
  }
  geo.setAttribute("dye", new T64.Float32BufferAttribute(ink7, 1)), geo.computeVertexNormals();
  for (let lift of [0, 3e-3, 6e-3]) {
    let a2 = 0.249 + lift, rect7 = [0.502, 0.503, 0.328, 0.493];
    b2.add(geo, x, y + a2, z + 0.022, 1, 1, 1, lift === 6e-3 ? 16774886 : 11766368, parts, [lean - PI13 / 2, 0, 0], rect7);
  }
}
function finery(b2, x, lo, h4) {
  hat(b2, x - 0.81, lo + 0.102, -0.34, h4), gloves2(b2, x + 0.862, lo + 0.102, -0.283, h4);
}

// watchmaker.js
import * as T68 from "three";

// timepiece.js
import * as T65 from "three";
var { PI: PI14, cos: cos16, sin: sin20 } = Math, tau6 = PI14 * 2;
function dial() {
  return basic(label("watch", 704, 704, (g) => {
    let r2 = random(17);
    g.translate(352, 352), g.textAlign = "center", g.textBaseline = "middle";
    function layer(rad3, col) {
      g.beginPath(), g.arc(0, 0, rad3, 0, tau6), g.fillStyle = col, g.fill();
    }
    function circle(rad3, col, line4 = 1) {
      g.beginPath(), g.arc(0, 0, rad3, 0, tau6), g.strokeStyle = col, g.lineWidth = line4, g.stroke();
    }
    function ticks(n, out2, big, small, color, width) {
      g.save();
      for (let j = 0; j < n; j++)
        line(g, color, 0, -out2, 0, -(out2 - (j % 5 ? small : big)), j % 5 ? width : width * 1.86), g.rotate(tau6 / n);
      g.restore();
    }
    let navy2 = "#211c1b", red4 = "#942814", cream5 = "#e9ddbd", light3 = g.createRadialGradient(-62, -108, 10, 0, 0, 349);
    for (let [t, c] of [[0, "#fffbe8"], [0.621, "#fff1d5"], [0.934, cream5], [1, "#907255"]]) light3.addColorStop(t, c);
    layer(352, light3);
    for (let i = 0; i < 6143; i++)
      g.fillStyle = i % 2 ? "#50351519" : "#ffffff64", g.fillRect((r2() - 0.5) * 678, (r2() - 0.5) * 678, r2() * 2.51, r2() * 2);
    circle(325, navy2, 2), circle(297, navy2, 1.6), ticks(60, 325, 28, 15, navy2, 3.3), ticks(300, 325, 8, 7, navy2, 1.3), circle(237, "#805d3c");
    for (let j = 0; j < 12; j++) {
      let a2 = tau6 * j / 12;
      if (g.font = "bold 31px Georgia,serif", g.fillStyle = red4, g.fillText(String(j === 0 ? 60 : j * 5), 266 * sin20(a2), -266 * cos16(a2) + 2), j === 6) continue;
      g.font = "bold 71px Georgia,serif", g.fillStyle = navy2;
      let offset = j === 5 || j === 7 ? 202 : 191;
      g.fillText(String(j || 12), offset * sin20(a2), -offset * cos16(a2) + 6);
    }
    g.fillStyle = navy2, g.font = "italic 39px Georgia,serif", g.fillText("Market", 0, -104), g.font = "17px Block,Arial,sans-serif", g.fillText("1 7    J E W E L S", 0, -74), g.translate(0, 152), layer(89, "#fff6da"), layer(86, "#b3a285"), layer(83, cream5), circle(78, navy2), ticks(60, 78, 11, 5, navy2, 1.5), g.fillStyle = navy2, g.font = "21px Georgia,serif";
    for (let i = 0; i < 6; i++) g.fillText(String(10 * (i || 6)), 53 * sin20(i * tau6 / 6), -53 * cos16(i * tau6 / 6) + 2);
    circle(38, "#b39c76"), circle(35, "#88745b");
    for (let i = 0; i < 13; i++) circle(32 - i * 2, "#a38a672d");
  }));
}
function hand(n, material) {
  let s = new T65.Shape(), size = [0.0156, 0.0281, 628e-5][n], w2 = [88e-5, 54e-5, 22e-5][n];
  s.moveTo(0, -size * 0.187), s.lineTo(-w2 * 0.76, -size * 0.073), s.lineTo(-w2 * 0.52, size * 0.514), s.bezierCurveTo(-w2 * 0.53, size * 0.63, -w2 * 2.24, size * 0.673, -w2 * 1.54, size * 0.741), s.lineTo(0, size), s.lineTo(w2 * 1.54, size * 0.741), s.bezierCurveTo(w2 * 2.24, size * 0.673, w2 * 0.53, size * 0.63, w2 * 0.52, size * 0.514), s.lineTo(w2 * 0.76, -size * 0.073), s.closePath();
  let hole = new T65.Path();
  hole.absellipse(0, size * 0.709, w2 * 0.81, w2 * 1.07, 0, tau6, !0), s.holes.push(hole);
  let geo = new T65.ExtrudeGeometry(s, { depth: w2 * 0.242, bevelSegments: 1, bevelThickness: w2 * 0.106, bevelSize: w2 * 0.085, steps: 1, curveSegments: 6 });
  return new T65.Mesh(geo, material);
}
function velvet() {
  let m = new T65.MeshPhongMaterial({ vertexColors: !0, shininess: 3, specular: 1577487 });
  return m.customProgramCacheKey = () => "silk-lining", m.onBeforeCompile = (s) => {
    s.vertexShader = `varying vec3 nap;
` + s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
 nap=position;`), s.fragmentShader = `varying vec3 nap;
` + s.fragmentShader.replace("#include <opaque_fragment>", `
   float worn=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),2.1);
   vec3 fleck=fract(nap.zyx*vec3(852.4,1021.5,1318.7));
   fleck+=dot(fleck,fleck.yzx+17.731);
   float pile=fract((fleck.x+fleck.y)*fleck.z)*2.-1.;
   float retain=1.-smoothstep(.00019,.0011,length(fwidth(nap)));
   outgoingLight=outgoingLight*(1.+pile*.33*retain)+diffuseColor.rgb*(.3+2.26*worn)+vec3(.031,.019,.012)*worn;
   #include <opaque_fragment>
  `);
  }, m;
}
function presentation(b2, x, y, z, h4) {
  let { gold: gold4, grain: grain2, shadow } = h4, co = 3482644, trim3 = 14066769, old = b2.basis, local = (xx, yy, zz, rx = 0) => old.clone().multiply(new T65.Matrix4().makeRotationX(rx).setPosition(x + xx, y + yy, z + zz));
  shadow(b2, x, y, z + 0.023, 0.263, 0.293), b2.basis = local(0, 0, 0);
  let cushion2 = velvet();
  b2.box(0, 0.0121, 2e-3, 0.139, 0.024, 0.172, co, grain2), b2.box(0, 0.0236, 2e-3, 0.137, 26e-4, 0.169, trim3, gold4), b2.box(0, 0.026, 2e-3, 0.132, 47e-4, 0.164, 4526626, cushion2), b2.box(0, 0.015, 0.089, 0.029, 0.017, 3e-3, 10515522, gold4), b2.box(0, 0.014, 0.091, 0.02, 9e-3, 2e-3, 4994072), b2.box(0, 0.014, 0.093, 0.018, 7e-3, 3e-3, trim3, gold4);
  for (let i = -2; i <= 2; i++) {
    let s = i * 0.022;
    b2.rod([s - 0.0107, 0.03, 0.033], [s + 0.0107, 0.03, 0.033], 56e-4, i % 2 ? trim3 : 8673064, gold4, 14);
  }
  let mount = local(0, 0.094, 0, -0.493);
  b2.basis = mount, b2.box(0, 6e-3, -91e-4, 0.139, 0.161, 0.018, co, grain2), b2.box(0, 6e-3, 2e-4, 0.138, 0.159, 27e-4, trim3, gold4), b2.box(0, 6e-3, 18e-4, 0.134, 0.156, 27e-4, 3215649, cushion2), b2.box(0, 6e-3, 44e-4, 0.121, 0.143, 56e-4, 7937325, cushion2);
  for (let s of [-1, 1])
    b2.rod([s * 0.063, -0.067, 4e-3], [s * 0.063, 0.079, 4e-3], 32e-4, 9053756, cushion2), b2.rod([-0.063, 6e-3 + s * 0.073, 4e-3], [0.063, 6e-3 + s * 0.073, 4e-3], 32e-4, 9053756, cushion2), b2.rod([s * 0.067, -0.071, 3e-3], [s * 0.067, 0.083, 3e-3], 6e-4, trim3, gold4), b2.rod([-0.067, 6e-3 + s * 0.077, 3e-3], [0.067, 6e-3 + s * 0.077, 3e-3], 6e-4, trim3, gold4);
  let rear = b2.basis;
  return b2.basis = b2.basis.clone().multiply(new T65.Matrix4().makeRotationX(-1.57)), b2.add(new T65.CylinderGeometry(1, 1, 1, 46), 0, -7e-3, 0, 0.0387, 92e-5, 0.0394, 4461344, cushion2), b2.basis = old, rear;
}
function casework2(b2, h4) {
  let { gold: gold4 } = h4, circle = new T65.CircleGeometry(1, 72), rim7 = (z, r2, t, c) => {
    b2.add(new T65.TorusGeometry(r2, t, 6, 63), 0, 0, z, 1, 1, 1, c, gold4);
  }, pure = 13801802, brass13 = 9592880, profile = [
    [1e-3, 6e-3],
    [0.031, 6e-3],
    [0.034, 7e-3],
    [0.0358, 9e-3],
    [0.036, 0.014],
    [0.0353, 0.017],
    [0.033, 0.019],
    [0.031, 0.0187],
    [0.0309, 0.0161],
    [0.03, 0.0159]
  ].map(([r2, z]) => new T65.Vector2(r2, z));
  b2.add(new T65.LatheGeometry(profile, 71), 0, 0, 0, 1, 1, 1, pure, gold4, [PI14 / 2, 0, 0]), rim7(0.018, 0.0333, 118e-5, pure), rim7(0.0189, 0.0316, 71e-5, brass13), rim7(0.014, 0.03592, 68e-5, brass13);
  for (let i = 0; i < 86; i++) {
    let a2 = tau6 * i / 86;
    b2.add(new T65.SphereGeometry(1, 5, 3), 0.0347 * sin20(a2), 0.0347 * cos16(a2), 0.01755, 72e-5, 72e-5, 81e-5, i % 2 ? pure : 12684089, gold4);
  }
  b2.add(circle, 0, 0, 0.01627, 0.03123, 0.03123, 1, 16776954, dial()), b2.add(new T65.TorusGeometry(0.0115, 154e-5, 8, 43), 0, 0.0501, 0.011, 1.07, 0.963, 1, pure, gold4);
  let spool2 = (y, l, r2, c) => b2.add(new T65.CylinderGeometry(r2, r2, l, 18), 0, y, 0.011, 1, 1, 1, c, gold4);
  spool2(0.037, 91e-4, 33e-4, pure), spool2(0.039, 3e-3, 44e-4, brass13);
  for (let j = 0; j < 5; j++) spool2(0.0411 + 12e-4 * j, 11e-4, [4e-3, 5e-3, 54e-4, 5e-3, 4e-3][j], j % 2 ? brass13 : pure);
  for (let side3 of [-1, 1]) b2.rod([side3 * 0.015, 0.045, 0.011], [side3 * 3e-3, 0.045, 0.011], 126e-5, pure, gold4);
  let pin5 = (y, z, r2, c) => b2.add(new T65.SphereGeometry(1, 13, 7), 0, y, z, r2, r2, r2 * 0.713, c, gold4);
  pin5(0, 0.0178, 188e-5, 3224874), pin5(0, 0.0189, 112e-5, pure), pin5(-0.01347, 0.01692, 71e-5, pure);
  let glass2 = new T65.MeshPhongMaterial({ transparent: !0, opacity: 0.089, depthWrite: !1, color: 8756130, specular: 16777215, shininess: 81, side: T65.FrontSide });
  b2.add(new T65.SphereGeometry(0.108, 36, 5, 0, tau6, 0, 0.293), 0, 0, -0.084, 1, 1, 1, 16777215, glass2, [PI14 / 2, 0, 0]);
}
function timepiece(b2, x, y, z, h4) {
  let original = b2.basis, mount = presentation(b2, x, y, z, h4);
  b2.basis = mount, casework2(b2, h4), b2.basis = original;
  let steel2 = new T65.MeshPhongMaterial({ color: 1254720, specular: 3953820, shininess: 61 }), hands = [0, 1, 2].map((n) => hand(n, steel2)), pivot = new T65.Group();
  pivot.matrixAutoUpdate = !1, pivot.matrix.copy(mount);
  for (let [n, m] of hands.entries())
    m.position.set(0, n === 2 ? -0.01347 : 0, [0.01683, 0.01765, 0.01679][n]), pivot.add(m);
  let periods = [43200, 3600, 60];
  function tick(age) {
    let seconds = 32663 + age;
    for (let j = 0; j < 3; j++) hands[j].rotation.z = -tau6 * (j === 2 ? Math.floor(seconds * 5) / 5 : seconds) / periods[j];
  }
  return { tick, pivot };
}

// calibre.js
import * as T66 from "three";
var { sin: sin21, cos: cos17, PI: PI15 } = Math, tau7 = 2 * PI15;
function diagram() {
  return basic(label("watch", 624, 724, (g, w2, h4) => {
    let r2 = random(618), ink7 = "#44392d", faded = "#776347", rust2 = "#862f1d", tone = g.createLinearGradient(0, 0, w2, h4 * 0.55);
    for (let [a2, c] of [[0, "#b99b71"], [0.074, "#e6cea2"], [0.61, "#f4e0b9"], [1, "#d6b887"]]) tone.addColorStop(a2, c);
    g.fillStyle = tone, g.fillRect(0, 0, w2, h4);
    for (let n of [13, 19])
      g.strokeStyle = ink7, g.lineWidth = n === 13 ? 2.5 : 1, g.strokeRect(n, n, w2 - 2 * n, h4 - 2 * n);
    for (let i = 33; i < w2 - 19; i += 16) line(g, "#a579523a", i, 20, i, h4 - 20);
    for (let i = 32; i < h4 - 19; i += 16) line(g, "#a579523a", 20, i, w2 - 20, i);
    function ring2(x, y, r3, color = ink7, width = 1.6) {
      g.beginPath(), g.lineWidth = width, g.strokeStyle = color, g.arc(x, y, r3, 0, tau7), g.stroke();
    }
    function wheel3(x, y, count, hubs, j = 6) {
      let r3 = count * 1.59;
      ring2(x, y, r3, ink7, 1), ring2(x, y, r3 - 8, ink7, 2), g.save(), g.translate(x, y);
      for (let i = 0; i < count; i++)
        line(g, ink7, 0, r3 - 2, 0, r3 + 4.3, 3.6), g.rotate(tau7 / count);
      for (let i = 0; i < j; i++) {
        for (let s of [-3, 3]) line(g, ink7, s, hubs - 1, s, r3 - 8);
        g.rotate(tau7 / j);
      }
      ring2(0, 0, hubs, ink7, 1.5), ring2(0, 0, hubs - 4, faded), line(g, rust2, -r3 - 9, 0, r3 + 9, 0, 0.8), line(g, rust2, 0, -r3 - 9, 0, r3 + 9, 0.8), ring2(0, 0, 3, ink7, 3), g.restore();
    }
    g.fillStyle = ink7, g.textAlign = "center", g.font = "38px Caslon,serif", g.fillText("MARKET   •   JEWELERS", 312, 68, 529), g.font = "21px Block,Arial,sans-serif", g.fillText("PLATE    IV.            CENTRE   &   TRAIN   WHEELS", 312, 99), line(g, ink7, 19, 114, w2 - 19, 114, 2.4), g.beginPath(), g.moveTo(185, 312), g.arc(296, 346, 183, -2.01, 0.57), g.strokeStyle = faded, g.stroke(), ring2(296, 346, 173, ink7, 3), ring2(296, 346, 168), ring2(296, 346, 159, faded, 1), wheel3(296, 346, 43, 19), wheel3(209, 287, 23, 12, 5), wheel3(375, 287, 19, 13, 5), wheel3(242, 444, 27, 14), wheel3(384, 407, 24, 13, 5), g.font = "22px Caslon,serif";
    for (let [x, y, u, v, j] of [[296, 346, 67, 433, 1], [209, 287, 72, 202, 2], [375, 287, 560, 206, 3], [242, 444, 87, 523, 4], [384, 407, 551, 488, 5]])
      line(g, faded, x, y, u, v, 1.3), ring2(u, v, 16), g.fillStyle = "#f0d5ac", g.beginPath(), g.arc(u, v, 14.5, 0, tau7), g.fill(), g.fillStyle = ink7, g.fillText(j, u, v + 7);
    line(g, ink7, 19, 572, w2 - 19, 572, 2), line(g, ink7, 19, 629, w2 - 19, 629, 2), line(g, ink7, 432, 572, 432, h4 - 19, 2), g.font = "20px Block,Arial,sans-serif", g.fillText("CLEANING   AND   ADJUSTMENT", 213, 608), g.fillStyle = rust2, g.fillText("18  JUN  1946", 518, 608), g.font = "50px Hand,cursive", g.fillStyle = "#343957", g.fillText("Check the balance", 202, 684, 321), g.fillText("17 j.", 520, 686);
    for (let j = 0; j < 16397; j++)
      g.fillStyle = j % 2 ? "#71431b20" : "#ffffeb55", g.fillRect(r2() * w2, r2() * h4, 2.7 * r2(), 1.6 * r2());
  }));
}
var gilt = 13339691, lite = 16106589, steel = 8884889, iron7 = 2437442, flat = [-PI15 / 2, 0, 0], table = new T66.CylinderGeometry(1, 1, 1, 36);
function rim4(b2, x, y, z, r2, d2, c, m) {
  b2.add(new T66.TorusGeometry(r2, d2, 5, 41), x, y, z, 1, 1, 1, c, m, flat);
}
function disk(b2, x, y, z, r2, t, c, m) {
  b2.add(table, x, y, z, r2, t, r2, c, m);
}
function screw2(b2, x, y, z, r2, { gold: gold4 }, a2) {
  disk(b2, x, y, z, r2, 12e-4, iron7, gold4), disk(b2, x, y + 77e-5, z, r2 * 0.947, 54e-5, steel, gold4), b2.box(x, y + 1066e-6, z, r2 * 1.87, 8e-5, 46e-5, 1187372, null, [0, a2, 0]);
}
function wheel2(b2, x, y, z, n, spokes, metal3, h4, phase = 0, step = 51e-5) {
  let r2 = n * step, k = n * 4, t = 68e-5, rad3 = r2 * 0.768, v = [], uv = [], index = [];
  for (let i = 0; i < k; i++) {
    let a2 = phase + i * tau7 / k, tip2 = i % 4 < 2, len = r2 + step * (tip2 ? 0.95 : -1.1);
    for (let [d2, rise3] of [[rad3, 0], [rad3, t], [len, t], [len, 0]])
      v.push(d2 * sin21(a2), rise3, d2 * cos17(a2)), uv.push(0, 0);
    for (let edge4 = 0; edge4 < 4; edge4++) {
      let a3 = i * 4 + edge4, c = i * 4 + (edge4 + 1) % 4, d2 = (a3 + 4) % (k * 4), f = (c + 4) % (k * 4);
      index.push(a3, c, d2, d2, c, f);
    }
  }
  let g = new T66.BufferGeometry();
  g.setAttribute("position", new T66.Float32BufferAttribute(v, 3)), g.setAttribute("uv", new T66.Float32BufferAttribute(uv, 2)), g.setIndex(index), g.computeVertexNormals(), b2.add(g, x, y, z, 1, 1, 1, metal3, h4.gold);
  for (let j = 0; j < spokes; j++) {
    let a2 = phase + j * tau7 / spokes, e = rad3 * 0.543;
    b2.box(x + e * sin21(a2), y + t * 0.47, z + e * cos17(a2), 112e-5, t, e * 2, metal3, h4.gold, [0, a2, 0]);
  }
  disk(b2, x, y + t * 0.5, z, Math.min(364e-5, r2 * 0.311), t * 1.41, metal3, h4.gold), disk(b2, x, y + t, z, 152e-5, 11e-4, iron7, h4.gold), disk(b2, x, y + t + 65e-5, z, 85e-5, 51e-5, 10690603);
}
function movement(b2, x, y, z, h4) {
  let { gold: gold4, shadow } = h4;
  shadow(b2, x, y, z, 0.118, 0.113), disk(b2, x, y + 39e-4, z, 0.043, 7e-3, 4935252, gold4), disk(b2, x, y + 72e-4, z, 0.042, 12e-4, 4208677), rim4(b2, x, y + 81e-4, z, 0.041, 153e-5, gilt, gold4), rim4(b2, x, y + 82e-4, z, 0.038, 11e-4, steel, gold4);
  let base2 = y + 9e-3;
  disk(b2, x - 0.0147, base2, z - 8e-3, 0.0156, 124e-5, 7430221, gold4), rim4(b2, x - 0.0147, base2 + 63e-5, z - 8e-3, 0.012, 107e-5, gilt, gold4), wheel2(b2, x - 0.0147, base2 + 11e-4, z - 8e-3, 31, 7, lite, h4), wheel2(b2, x + 96e-4, base2 + 11e-4, z - 0.0154, 19, 5, gilt, h4, 0.19), wheel2(b2, x + 0.0233, base2 + 11e-4, z - 39e-4, 16, 5, steel, h4, 0.38), wheel2(b2, x + 24e-4, base2 + 11e-4, z + 85e-4, 15, 4, steel, h4, 0.183), wheel2(b2, x + 0.0151, base2 + 2e-3, z + 0.0162, 23, 5, lite, h4, 0.182);
  let disc2 = x - 0.015, cz = z + 0.018;
  rim4(b2, disc2, base2 + 16e-4, cz, 0.0122, 111e-5, 14327367, gold4);
  let spine = [];
  for (let j = 0; j <= 78; j++) {
    let a2 = 8 * PI15 * j / 78, r2 = 12e-4 + 916e-5 * j / 78;
    spine.push(new T66.Vector3(r2 * sin21(a2), 0, r2 * cos17(a2)));
  }
  b2.add(new T66.TubeGeometry(new T66.CatmullRomCurve3(spine), 126, 278e-6, 4, !1), disc2, base2 + 2e-3, cz, 1, 1, 1, 2438985, gold4);
  for (let j = 0; j < 3; j++) {
    let a2 = 2 * PI15 * j / 3 + 0.14;
    b2.box(disc2 + 6e-3 * sin21(a2), base2 + 25e-4, cz + 6e-3 * cos17(a2), 91e-5, 77e-5, 0.012, gilt, gold4, [0, a2, 0]);
  }
  disk(b2, disc2, base2 + 2e-3, cz, 187e-5, 3e-3, 9250334, gold4);
  for (let [dx, dz, q2, qz] of [[-0.029, -0.021, -0.0147, -8e-3], [0.027, -0.023, 96e-4, -0.0154], [-0.033, 0.011, -0.015, 0.018]]) {
    let len = Math.hypot(dx - q2, dz - qz), a2 = Math.atan2(dx - q2, dz - qz);
    disk(b2, x + dx, base2 + 2e-3, z + dz, 455e-5, 4e-3, 13210180, gold4), b2.box(x + (dx + q2) / 2, base2 + 5e-3, z + (dz + qz) / 2, 69e-4, 22e-4, len, 13869655, gold4, [0, a2, 0]), disk(b2, x + dx, base2 + 5e-3, z + dz, 474e-5, 22e-4, 12688746, gold4), disk(b2, x + q2, base2 + 5e-3, z + qz, 364e-5, 22e-4, 12688746, gold4), screw2(b2, x + dx, base2 + 6e-3, z + dz, 272e-5, h4, a2), disk(b2, x + q2, base2 + 62e-4, z + qz, 21e-4, 82e-5, iron7, gold4), disk(b2, x + q2, base2 + 67e-4, z + qz, 169e-5, 57e-5, 12129328);
  }
}
function driver2(b2, x, y, z, { gold: gold4, shadow }) {
  shadow(b2, x, y, z, 0.027, 0.178);
  let rod = (s, e, r2, c) => b2.rod([x, y + 66e-4, z + s], [x, y + 66e-4, z + e], r2, c, gold4, 10);
  rod(-0.073, -0.067, 791e-5, steel), rod(-0.068, -0.011, 545e-5, 5452318);
  for (let s of [-0.068, -0.065, -0.025, -0.021, -0.017, -0.012]) rod(s, s + 244e-5, 666e-5, gilt);
  for (let j = 1; j < 14; j++) rod(-0.063 + j * 276e-5, -0.0621 + j * 276e-5, 581e-5, 9790526);
  rod(-0.011, 0.013, 34e-4, steel), rod(0.013, 0.057, 178e-5, iron7), b2.box(x, y + 66e-4, z + 0.061, 295e-5, 1e-3, 9e-3, 13879211, gold4);
}
function tweezers(b2, x, y, z, h4) {
  h4.shadow(b2, x, y, z, 0.037, 0.154);
  for (let side3 of [-1, 1]) {
    let points2 = [[0, 0.062, 21e-4], [124e-5, 0.035, 41e-4], [57e-4, -0.02, 37e-4], [557e-5, -0.031, 262e-5], [327e-5, -0.049, 54e-5], [302e-5, -0.061, 23e-5]];
    for (let j = 0; j < points2.length - 1; j++) {
      let [a2, w2, r2] = points2[j], [d2, v, t] = points2[j + 1], t0 = (a2 + d2) * 0.5;
      b2.add(
        new T66.CylinderGeometry(t, r2, Math.hypot(w2 - v, d2 - a2) + 22e-5, 8),
        x + t0 * side3,
        y + 4e-3,
        z + (v + w2) / 2,
        0.38,
        1,
        1,
        11906709,
        h4.gold,
        new T66.Quaternion().setFromUnitVectors(new T66.Vector3(0, 1, 0), new T66.Vector3((d2 - a2) * side3, 0, v - w2).normalize())
      );
    }
  }
}
function calibre(b2, x, y, z, h4) {
  let { grain: grain2, gold: gold4, shadow } = h4, old = b2.basis;
  shadow(b2, x, y, z, 0.515, 0.343), b2.basis = old.clone().multiply(new T66.Matrix4().makeRotationY(-0.048).setPosition(x, y, z)), b2.box(0, 61e-4, 0, 0.367, 0.012, 0.251, 6699812, grain2), b2.box(0, 83e-4, 0, 0.369, 17e-4, 0.253, 9527608, gold4), b2.box(0, 0.012, 0, 0.354, 3e-3, 0.236, 2702132);
  for (let s of [-1, 1]) for (let q2 of [-1, 1])
    screw2(b2, 0.171 * s, 0.0132, 0.111 * q2, 323e-5, h4, s * q2 * 0.647);
  let board3 = b2.basis, pose2 = (a2, u, v) => board3.clone().multiply(new T66.Matrix4().makeRotationY(a2).setPosition(u, 0, v));
  b2.basis = pose2(-0.117, -0.078, -3e-3), shadow(b2, 4e-3, 0.0135, 2e-3, 0.242, 0.262), b2.box(0, 0.0147, 0, 0.154, 232e-5, 0.179, 11837817), b2.plane(0, 0.01595, 0, 0.154, 0.179, 16182495, diagram(), flat), b2.basis = board3, movement(b2, 0.057, 0.01367, -0.023, h4), b2.basis = pose2(0.043, 0.147, -9e-3), tweezers(b2, 0, 0.014, 0, h4), b2.basis = pose2(-0.077, 0.117, -0.011), driver2(b2, 0, 0.014, 0, h4), b2.basis = board3;
  for (let [u, v, n] of [[0.016, 0.064, 31], [0.06, 0.058, 24], [0.094, 0.084, 17], [0.079, -0.086, 14]])
    shadow(b2, u, 0.01354, v, n * 182e-5, n * 182e-5), wheel2(b2, u, 0.0141, v, n, 5, n % 2 ? steel : lite, h4, n * 0.762, 624e-6);
  b2.basis = old;
}

// watch-glass.js
import * as T67 from "three";
function pad() {
  return label("watch", 864, 648, (g, w2, h4) => {
    let rnd2 = random(1946), shade2 = g.createRadialGradient(303, 160, 6, 432, 325, 531);
    shade2.addColorStop(0, "#355950"), shade2.addColorStop(0.495, "#24463e"), shade2.addColorStop(1, "#08191a"), g.fillStyle = shade2, g.fillRect(0, 0, w2, h4);
    for (let i = 0; i < 57048; i++)
      g.fillStyle = rnd2() > 0.57 ? "#edfcda1c" : "#00100729", g.fillRect(rnd2() * w2, rnd2() * h4, rnd2() * 2.6, 0.53 + rnd2() * 1.33);
    for (let [l, clr] of [[6, "#0c1110"], [12, "#7b8668"], [15, "#102321"], [21, "#728469"]])
      g.lineWidth = l === 6 ? 8 : 2, g.strokeStyle = clr, g.strokeRect(l, l, w2 - 2 * l, h4 - 2 * l);
    g.textAlign = "center", g.fillStyle = "#e6cf88", g.font = "24px Caslon", g.fillText("M A R K E T    •    J E W E L E R S", 432, 102), g.font = "32px Hand", g.fillText("W  &  R", 432, 244), g.font = "22px Caslon", g.fillText("18   ·   VI   ·   1946", 432, 413), g.font = "20px Caslon", g.fillText("H A N D    E N G R A V E D", 432, 559);
    for (let k of [-1, 1]) {
      g.save(), g.translate(432 + 49 * k + 5, 333), g.scale(k < 0 ? 0.98 : 0.88, 0.79);
      let q2 = g.createRadialGradient(0, 0, 0, 0, 0, 50);
      q2.addColorStop(0, "#00000046"), q2.addColorStop(0.7, "#000503cf"), q2.addColorStop(1, "#00000000"), g.fillStyle = q2, g.fillRect(-50, -50, 100, 100), g.restore();
    }
  });
}
var r = 0.0865, pitch = 0.222, normal2 = vec(0, Math.sin(pitch), Math.cos(pitch)), flat2 = [-pitch, 0, 0];
function inscription() {
  return paint(448, 128, (g, w2, h4) => {
    g.fillStyle = "#000", g.fillRect(0, 0, w2, h4), g.font = "111px Georgia,serif", g.textAlign = "center", g.fillStyle = "#666", g.fillText("W to R", w2 / 2 + 2, 108), g.fillStyle = "#fff", g.fillText("W to R", w2 / 2, 104);
  });
}
function image(photo, origin, axis2, magnified, engraving) {
  let m = basic(photo, { side: T67.DoubleSide });
  return m.customProgramCacheKey = () => magnified ? "loupe" : "pad", m.onBeforeCompile = (s) => {
    s.uniforms.insideMark = { value: engraving }, s.uniforms.pole = { value: origin }, s.uniforms.axis = { value: axis2 };
    let vars = `uniform vec3 pole,axis;varying vec3 mirror,spot;varying float rim;
`, pass = magnified ? `
   vec3 virtualPoint=pole+(position-pole)*3.65;
   vec3 atEye=virtualPoint-cameraPosition;
   float depth=dot(pole-position,axis);
   float a=dot(pole-cameraPosition,axis)/min(-.002,dot(atEye,axis));
   spot=cameraPosition+atEye*a-pole;
   transformed=cameraPosition+atEye*a*(1.+depth*.027);
  ` : "spot=vec3(0.);";
    s.vertexShader = vars + s.vertexShader.replace("#include <begin_vertex>", `
   #include <begin_vertex>
   ` + pass + `
   vec3 sight=normalize(cameraPosition-transformed);
   mirror=reflect(-sight,normal);
   rim=abs(dot(normal,sight));
  `);
    let limit = magnified ? `
   float size=length(spot);
   if(size>.08665||dot(cameraPosition-pole,axis)<.043)discard;
  ` : "", flare = magnified ? `
   float crescent=smoothstep(.072,.086,size);
   float streak=pow(max(.0,.995-2.45*abs(spot.y-.42*spot.z-.066)),22.);
   diffuseColor.rgb=diffuseColor.rgb*vec3(.984,.997,1.)+vec3(.021,.035,.047)*(.36+3.11*crescent+streak);
  ` : "";
    s.fragmentShader = vars + `uniform sampler2D insideMark;
` + s.fragmentShader.replace("#include <map_fragment>", limit).replace("#include <color_fragment>", `
    #include <color_fragment>
    if(vColor.b>.93){
     diffuseColor.rgb*=texture2D(map,vMapUv).rgb;
    }else{
     vec3 r=normalize(mirror);
     float stuff=dot(r,vec3(.331,.944,-.11));
     float inlay=sin(13.7*stuff+3.4*r.x)*.213;
     float dark=smoothstep(-.49,-.21,stuff)*(1.-smoothstep(-.18,-.059,stuff));
     float high=pow(max(0.,1.-abs(stuff-.394)),12.);
     float glow=pow(abs(r.x),28.)+pow(max(0.,r.y),16.);
     float reflected=.741+inlay+.693*stuff-.56*dark;
     vec3 metal=diffuseColor.rgb*max(.104,reflected)+vec3(1.,.753,.414)*(.766*high+2.16*glow);
     diffuseColor.rgb=mix(metal,vec3(1.,.792,.391),pow(max(0.,1.-rim),3.1)*.731);
     // The last two profile points return down the INSIDE of the band.
     // From there the rear half of the lathe runs right to left.
     vec2 mark=vec2(.5+(.5-vMapUv.x)*4.81,(1.-vMapUv.y)*13.);
     vec3 flashed=texture2D(insideMark,mark).rgb;
     if(vColor.g<.492&&mark.y<1.0){
      float incised=smoothstep(.09,.931,flashed.r);
      float bevel=4.*flashed.r*(1.-flashed.r);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.031,.014,.003),incised)+.136*bevel*vec3(1.,.72,.34);
     }
    }
   ` + flare);
  }, m;
}
function band2(b2, x, y, z, s, m) {
  let r2 = s < 0 ? 0.0115 : 99e-4, h4 = s < 0 ? 28e-4 : 21e-4, section2 = [
    [-175e-5, -0.71],
    [-161e-5, -0.96],
    [-131e-5, -1],
    [-43e-5, -1],
    [-21e-5, -0.864],
    [0, -0.721],
    [46e-5, 0],
    [0, 0.721],
    [-21e-5, 0.864],
    [-43e-5, 1],
    [-131e-5, 1],
    [-161e-5, 0.96],
    [-175e-5, 0.71],
    [-175e-5, -0.71]
  ].map(([dx, a2]) => new T67.Vector2(r2 + dx, a2 * h4)), phi = s < 0 ? 0.91 : 0.76;
  b2.add(new T67.LatheGeometry(section2, 49), x, y, z, 1, 1, 1, s < 0 ? 15380814 : 15843691, m, [phi, 0.057 * s, s * 0.287]);
}
function loupe(b2, x, deck, z, { gold: gold4, grain: grain2 }) {
  let y = deck + 0.411, padDepth = 0.115, c = vec(x, y, z), back4 = (d2) => c.clone().addScaledVector(normal2, -d2), foot2 = back4(padDepth + 0.018), velvet2 = back4(padDepth + 0.012), rings = back4(padDepth), origin = c.clone().applyMatrix4(b2.basis), axis2 = normal2.clone().transformDirection(b2.basis), print = pad(), engraving = inscription();
  for (let virtual of [!1, !0]) {
    let lacquer3 = image(print, origin, axis2, virtual, engraving), backing = new T67.PlaneGeometry(0.19, 0.1425, 8, 6);
    b2.add(backing, velvet2.x, velvet2.y, velvet2.z, 1, 1, 1, 16777215, lacquer3, flat2);
    for (let s of [-1, 1]) band2(b2, rings.x + s * 0.0136, rings.y, rings.z, s, lacquer3);
  }
  b2.box(foot2.x, foot2.y, foot2.z, 0.203, 0.151, 0.011, 9659191, gold4, flat2);
  let under = back4(padDepth + 0.032);
  b2.box(x, under.y, under.z, 0.211, 0.157, 0.019, 4729625, grain2, flat2);
  for (let [size, wire3, depth, clr] of [
    [r + 3e-3, 41e-4, 0, 13078860],
    [r + 9e-3, 21e-4, -2e-3, 5649172],
    [r + 5e-3, 21e-4, 35e-4, 15581558],
    [r + 5e-3, 21e-4, -5e-3, 9790249]
  ]) {
    let center2 = back4(-depth);
    b2.add(new T67.TorusGeometry(size, wire3, 8, 65), x, center2.y, center2.z, 1, 1, 1, clr, gold4, flat2);
  }
  for (let s of [-1, 1]) {
    let a2 = x + s * 0.102;
    b2.rod([x + s * 0.09, y, z], [a2 + s * 9e-3, y, z], 6e-3, 12289858, gold4, 12), b2.rod([a2, y, z - 8e-3], [a2, y, z + 9e-3], 0.012, 10776631, gold4, 13), b2.box(a2, y, z + 9e-3, 0.011, 15e-4, 11e-4, 4072468, null, [0, 0, 0.481 * s]), b2.rod([a2, y - 4e-3, z], [x + s * 0.117, deck + 0.023, z - 0.118], 5e-3, 11699529, gold4, 9), b2.rod([a2, y, z - 0.011], [x + s * 0.078, y - 0.077, z - 0.181], 5e-3, 10974017, gold4, 8), b2.rod([x + s * 0.117, deck + 0.044, z - 0.123], [x + s * 0.117, deck + 0.012, z - 0.114], 8e-3, 14198106, gold4, 9);
  }
  b2.box(x, deck + 0.017, z - 0.151, 0.295, 0.032, 0.163, 4534304, grain2), b2.box(x, deck + 0.032, z - 0.151, 0.289, 7e-3, 0.157, 13080653, gold4);
  for (let s of [-1, 1]) {
    let a2 = x + s * 0.078;
    b2.rod([a2, y - 0.077, z - 0.181], [a2, y - 0.081, z - 0.123], 5e-3, 10974017, gold4, 9), b2.rod([a2, y - 0.091, z - 0.139], [a2, y - 0.049, z - 0.155], 7e-3, 11831365, gold4, 12), b2.rod([a2, y - 0.084, z - 0.141], [a2, y - 0.083, z - 0.125], 0.011, 9921850, gold4, 14);
  }
}

// watchmaker.js
var { PI: PI16 } = Math;
function framed(b2, x, y, z, w2, view, h4) {
  let { gold: gold4, grain: grain2 } = h4, H = 0.8 * w2, low = y - H * 0.5 - 0.043;
  b2.box(x, y, z, w2 + 0.083, H + 0.083, 0.069, 5649699, grain2), b2.box(x, y, z + 0.036, w2 + 0.069, H + 0.069, 0.01, 13015650, gold4), b2.box(x, y, z + 0.041, w2 + 0.059, H + 0.059, 9e-3, 15590089), b2.plane(x, y, z + 0.046, w2, H, 15984601, view), b2.box(x, low + 9e-3, z, w2 + 0.12, 0.018, 0.119, 4204827, grain2), b2.box(x, low + 0.012, z + 0.06, w2 + 0.11, 3e-3, 2e-3, 14922346, gold4);
  for (let s of [-1, 1]) {
    let a2 = x + s * w2 * 0.338;
    b2.rod([a2, low + 7e-3, z - 0.159], [a2, y + 0.078, z - 0.031], 8e-3, 10975055, gold4), b2.box(a2, low + 45e-4, z - 0.155, 0.04, 9e-3, 0.047, 8276526, grain2), b2.rod([a2, low + 6e-3, z - 0.144], [a2, low + 0.01, z - 0.036], 4e-3, 8668452, gold4);
  }
}
function workshop(b2, x, lo, w2, h4, view, optics2) {
  let { grain: grain2, gold: gold4, parts, shadow } = optics2, deck = lo + 0.143;
  b2.box(x, lo + 0.064, -0.346, w2 - 0.12, 0.14, 1.016, 5649188, grain2), b2.box(x, deck - 0.018, -0.329, w2 - 0.12, 0.033, 1.01, 7291179, grain2), b2.box(x, deck - 0.04, 0.171, w2 - 0.099, 0.013, 0.024, 12750155, gold4), b2.box(x, deck - 0.018, 0.173, w2 - 0.11, 0.026, 0.026, 7027748, grain2), shadow(b2, x, deck + 2e-3, 0.012, 0.46, 0.292), loupe(b2, x, deck, 0.149, optics2);
  let a2 = x - 1.207, v = 0.638;
  framed(b2, a2, deck + v * 0.4 + 0.043, -0.481, v, view, optics2), shadow(b2, a2, deck + 1e-3, -0.467, v * 1.51, 0.42);
  let fine = new Batch(b2.flat);
  fine.basis = b2.basis.clone();
  let clock = timepiece(fine, x - 1.32, deck, -0.053, optics2);
  calibre(fine, x + 1.283, deck, -0.067, optics2);
  let center2 = new T68.Vector3(x, deck, 0).applyMatrix4(b2.basis);
  return b2.box(x - 0.419, deck + 6e-3, -0.122, 0.305, 0.011, 0.224, 3745302, grain2), b2.plane(x - 0.419, deck + 0.012, -0.122, 0.304, 0.221, 15919833, parts, [-PI16 * 0.5, 0, 0], [0.631, 0.269, 0.363, 0.224]), (root) => {
    let group = fine.flush(root, !1);
    return group.name = "Market • 17 jewels", group.add(clock.pivot), (eye, age, field) => {
      let range = (group.visible ? 9.9 : 8.85) / Math.tan(field * Math.PI / 360);
      group.visible = eye.distanceToSquared(center2) < range * range, group.visible && clock.tick(age);
    };
  };
}

// inlay.js
import * as T69 from "three";
function turned() {
  let m = new T69.MeshPhongMaterial({ vertexColors: !0, shininess: 44, specular: 8546893 });
  return m.customProgramCacheKey = () => "hardware", m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", `
   vec3 vEye=normalize(vViewPosition);
   vec3 ray=inverseTransformDirection(reflect(-vEye,normal),viewMatrix);
   float side=abs(ray.x);
   float up=ray.y;
   float shine=.72+.42*up;
   float h=up+.084*ray.z;
   shine-=.53*smoothstep(-.387,-.241,h)*(1.-smoothstep(-.154,-.097,h));
   shine+=.615*smoothstep(-.083,.067,h)*(1.-smoothstep(.24,.302,h));
   shine-=.479*smoothstep(.287,.35,h)*(1.-smoothstep(.417,.563,h));
   float light=pow(max(0.,.69*side+.711*up),42.);
   float line=pow(1.-abs(dot(normal,vEye)),3.);
   vec3 plated=diffuseColor.rgb*(.83*shine+.19+.573*line);
   vec3 spec=vec3(1.,.893,.691)*(2.2*light+.186*line+pow(side,28.)*.87);
   outgoingLight=outgoingLight*.326+plated*.817+spec;
   #include <opaque_fragment>
  `);
  }, m;
}
function stained() {
  let m = mat(null);
  return m.customProgramCacheKey = () => "walnut", m.onBeforeCompile = (s) => {
    s.vertexShader = `varying vec3 grainAt;
` + s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
 grainAt=position;`), s.fragmentShader = `varying vec3 grainAt;
` + s.fragmentShader.replace("#include <color_fragment>", `
    #include <color_fragment>
    vec3 p0=grainAt;
    float run=p0.z*3.8;
    float cut=p0.x-p0.y*.76;
    float f=cut*42.+.215*sin(run+cut*9.)+.263*sin(8.21*cut+.373*run);
    float soft=1.-smoothstep(.045,.673,fwidth(f));
    float age=sin(f+1.24*sin(f*.36+run*.17));
    float dark=pow(.5+.5*cos(f*4.68+.96*age),7.);
    float comb=.12*cos(f*11.2+.31*run)*soft;
    diffuseColor.rgb*=1.+.152*age+(comb-.22*dark)*soft;
   `);
  }, m;
}
function counter2() {
  let grain2 = stained(), gold4 = turned(), map = paint(128, 128, (g) => {
    let r2 = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (let [stop2, col] of [[0, "#19100dd9"], [0.61, "#170e0ab2"], [0.85, "#1d160c3f"], [1, "#180f0600"]]) r2.addColorStop(stop2, col);
    g.fillStyle = r2, g.fillRect(0, 0, 128, 128);
  }), shade2 = new T69.MeshBasicMaterial({
    map,
    transparent: !0,
    depthWrite: !1,
    vertexColors: !0,
    polygonOffset: !0,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1
  });
  return { grain: grain2, gold: gold4, shadow: (b2, x, y, z, w2, d2) => b2.plane(x, y + 62e-5, z, w2, d2, 16777215, shade2, [-Math.PI * 0.5, 0, 0]) };
}

// cameras.js
import * as T74 from "three";

// optical.js
import * as T70 from "three";
var cut = (x, y, w2, h4) => [x / 2048, 1 - (y + h4) / 2048, w2 / 2048, h4 / 2048], optics = {
  room: cut(8, 8, 1008, 784),
  hide: cut(1032, 8, 648, 648),
  grain: cut(1696, 8, 344, 648),
  walnut: cut(1032, 672, 1008, 144),
  dial: cut(8, 832, 608, 608),
  order: cut(632, 832, 612, 608),
  stock: cut(1260, 832, 780, 344),
  press: cut(1260, 1192, 780, 128),
  twin: cut(1260, 1336, 780, 104),
  scale: cut(8, 1456, 2032, 232),
  negative: cut(8, 1718, 1008, 308),
  positive: cut(1032, 1718, 1008, 308)
};
function hardware(across2, polish2, map = null) {
  let m = new T70.MeshPhongMaterial({ map, vertexColors: !0, shininess: 65, specular: 5326132 });
  return m.onBeforeCompile = (s) => {
    s.uniforms.shopStreet = { value: across2 }, s.uniforms.burnish = { value: polish2 }, s.fragmentShader = `uniform sampler2D shopStreet;uniform float burnish;
` + s.fragmentShader.replace("#include <opaque_fragment>", `
    vec3 n=normalize((vec4(normal,0.)*viewMatrix).xyz);
    vec3 v=normalize((vec4(vViewPosition,0.)*viewMatrix).xyz);
    vec3 p=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
    vec3 r=reflect(-v,n);
    float edge=1.-clamp(dot(n,v),0.,1.);
    vec3 lamp=normalize(vec3(.26,.82,.48));
    vec3 day=normalize(vec3(.71,.44,-.43));
    float spot=max(0.,dot(r,day));
    float bulb=max(0.,dot(r,lamp));
    float shade=smoothstep(.13,.44,r.x);
    vec2 hit=p.zy+(.003+11.28-p.x)/max(r.x,.01)*r.zy;
    vec2 lookup=vec2(clamp((hit.x+96.)/112.,.002,.998),.5+.5*clamp(hit.y/24.,.002,.998));
    vec3 scene=texture2D(shopStreet,lookup).rgb;
    float land=smoothstep(-1.,2.4,hit.y)*(1.-smoothstep(11.,15.,hit.y));
    vec3 sky=mix(vec3(.066,.039,.022),vec3(.63,.74,.86),smoothstep(-.09,.52,r.y));
    vec3 view=mix(vec3(.112,.071,.044)*(.32+.74*max(0.,r.y)),mix(sky,scene,land),shade);
    float seam=abs(fract(1.33*(p.z+.51*r.z))-.5);
    view*=.26+.74*smoothstep(.007,.029,seam);
    vec3 albedo=diffuseColor.rgb;
    float F=.20+.77*edge*edge;
    vec3 sheen=view*(.34+albedo)*(.57+.69*F)+
      vec3(1.,.69,.41)*(.22*pow(bulb,11.)+1.9*pow(bulb,256.))+
      vec3(1.,.932,.866)*(.27*pow(spot,48.)+3.11*pow(spot,438.));
    float warm=(.12+.49*max(dot(n,lamp),0.));
    outgoingLight=outgoingLight*(1.-min(.63,burnish*.41))+
     albedo*vec3(.89,.56,.36)*warm*(.48+.052*cos(dot(p,vec3(1.6e3,3.e3,7.e3))))+sheen*burnish;
    #include <opaque_fragment>`);
  }, m;
}
function materials(map, across2) {
  return {
    labels: basic(map, { side: T70.DoubleSide }),
    wood: mat(map),
    black: hardware(across2, 0.058, map),
    dull: hardware(across2, 0.41, map),
    nickel: hardware(across2, 1.14),
    paint: hardware(across2, 0.104),
    glass: hardware(across2, 0.693),
    velvet: mat(null, { side: T70.DoubleSide })
  };
}
var pi4 = Math.PI, brass9 = 13080919, silver2 = 13682615, ink4 = 1644568, front2 = [pi4 / 2, 0, 0];
function turn5(b2, x, y, z, P, color, m, n = 44, rot2 = front2, rect7) {
  let g = new T70.LatheGeometry(P.map((p2) => new T70.Vector2(...p2)), n);
  if (rect7) {
    let { uv, position: p2 } = g.attributes, r2 = Math.max(...P.map((k) => k[0]));
    for (let i = 0; i < p2.count; i++) uv.setXY(i, 0.5 + 0.498 * p2.getX(i) / r2, 0.5 - 0.498 * p2.getZ(i) / r2);
  }
  b2.add(g, x, y, z, 1, 1, 1, color, m, rot2, rect7);
}
var screw3 = new T70.SphereGeometry(1, 10, 5);
function stud(b2, k, x, y, z, r2, angle = 0.65, c = silver2) {
  b2.add(screw3, x, y, z, r2, r2, r2 * 0.447, c, k.nickel), b2.box(x, y, z + r2 * 0.398, r2 * 1.56, r2 * 0.18, r2 * 0.119, ink4, k.paint, [0, 0, angle]);
}
function knob2(b2, k, x, y, z, r2, h4, n = 22) {
  turn5(b2, x, y, z, [[r2 * 0.71, 0], [r2, 8e-4], [r2, h4 - 1e-3], [r2 * 0.91, h4], [0, h4]], silver2, k.nickel, 29);
  for (let i = 0; i < n; i++) {
    let t = i * pi4 * 2 / n;
    b2.box(x + r2 * Math.sin(t), y + r2 * Math.cos(t), z + h4 * 0.5, r2 * 0.106, r2 * 0.143, h4 * 0.84, i % 4 ? 11906203 : brass9, k.nickel, [0, 0, -t]);
  }
  stud(b2, k, x, y, z + h4, r2 * 0.358, 0.22);
}
var blades = new T70.Shape();
blades.moveTo(0.39, -0.08);
blades.lineTo(1, 0.033);
blades.lineTo(1, 0.55);
blades.quadraticCurveTo(0.58, 0.4, 0.35, 0.13);
blades.closePath();
var vane = new T70.ShapeGeometry(blades, 4);
function shutter(b2, k, x, y, z, r2) {
  for (let j = 0; j < 12; j++) {
    let t = j * pi4 / 6;
    b2.add(vane, x, y, z + j * 15e-6, r2, r2, r2, j % 2 ? 6841689 : 4670527, k.paint, [0, -0.02, t, "ZXY"]);
  }
}
function lens(b2, k, x, y, z, r2, selector = 0) {
  let origin = b2.basis;
  b2.basis = origin.clone().multiply(new T70.Matrix4().makeTranslation(x, y, z));
  let lathe2 = (P, c, m = k.paint, d2) => turn5(b2, 0, 0, 0, P.map(([a3, h4]) => [a3 * r2, h4 * r2]), c, m, 52, front2, d2);
  lathe2([[0.81, 0], [0.99, 0.02], [1, 0.08], [1, 0.287], [0.97, 0.32], [0.922, 0.32]], ink4);
  for (let t of [0.049, 0.095, 0.282])
    lathe2([[1, t - 0.011], [1.013, t], [1.01, t + 0.018], [0.99, t + 0.026]], silver2, k.nickel);
  lathe2([[0.995, 0.325], [0.59, 0.326]], 16777215, k.labels, optics.dial), lathe2([[0.986, 0.311], [1, 0.322], [0.995, 0.346], [0.965, 0.351], [0.965, 0.322]], silver2, k.nickel), lathe2([
    [0.594, 0.307],
    [0.618, 0.337],
    [0.618, 0.422],
    [0.59, 0.438],
    [0.59, 0.614],
    [0.545, 0.679],
    [0.516, 0.687],
    [0.492, 0.672],
    [0.489, 0.457],
    [0.469, 0.375],
    [0, 0.367]
  ], 1578516);
  for (let h4 of [0.399, 0.457, 0.634])
    lathe2([[0.579, h4 - 0.011], [0.62, h4], [0.619, h4 + 0.022], [0.575, h4 + 0.031]], h4 > 0.5 ? brass9 : silver2, k.nickel);
  lathe2([[0.359, 0.634], [0.431, 0.617], [0.481, 0.596], [0.49, 0.569], [0.491, 0.609], [0.45, 0.647], [0.34, 0.658]], 1253933, k.glass), shutter(b2, k, 0, 0, 0.479 * r2, 0.475 * r2), lathe2([[0.167, 0.606], [0.192, 0.61], [0.208, 0.605], [0.221, 0.6], [0.228, 0.534]], 1517110, k.glass), lathe2([[0.16, 0.534], [0.169, 0.541], [0.169, 0.588], [0.166, 0.595]], 4280935, k.glass), lathe2([[0.171, 0.542], [0, 0.551]], 922393, k.paint);
  let a2 = -0.384 + selector;
  for (let t of [a2 - 2.094, a2 + 2.094, a2])
    stud(b2, k, r2 * 0.788 * Math.sin(t), r2 * 0.788 * Math.cos(t), r2 * 0.339, r2 * 0.026, t * 0.39, brass9);
  for (let i = 0; i < 28; i++) {
    let t = i * pi4 / 14;
    b2.box(r2 * 1.01 * Math.sin(t), r2 * 1.01 * Math.cos(t), r2 * 0.195, 0.033 * r2, 0.061 * r2, 0.121 * r2, 7761248, k.nickel, [0, 0, -t]);
  }
  let pt = (angle, radius, amount) => [r2 * radius * Math.sin(angle), r2 * radius * Math.cos(angle), r2 * amount];
  b2.rod(pt(a2, 0.974, 0.381), pt(a2, 1.23, 0.24), r2 * 0.033, brass9, k.nickel), b2.rod(pt(a2, 1.23, 0.24), pt(a2 - 0.141, 1.257, 0.24), r2 * 0.056, brass9, k.nickel), b2.add(screw3, -0.114 * r2, 0.141 * r2, r2 * 0.641, 0.018 * r2, 0.019 * r2, 0.011 * r2, 16245937, k.glass), b2.basis = origin;
}

// press.js
import * as T71 from "three";
var pi5 = Math.PI, black2 = 2105377, nickel = 14536116, brass10 = 14001744, flat3 = [-pi5 / 2, 0, 0];
function bellows() {
  let corners2 = [[1, 1], [-1, 1], [-1, -1], [1, -1], [1, 1]], p2 = [], uv = [], dye = [], ix = [], sketch = [];
  for (let face2 = 0; face2 < 4; face2++) {
    let [a2, b2] = corners2[face2], [c, d2] = corners2[face2 + 1];
    for (let f = 0; f < 26; f++) {
      let offset = p2.length / 3;
      for (let j = f; j <= f + 1; j++) {
        let v = j / 26, pleat4 = j % 2 ? 425e-5 : -34e-4, w2 = 0.069 - 0.0186 * v + pleat4, h4 = 0.074 - 0.02 * v + pleat4;
        for (let i = 0; i <= 3; i++) {
          let t = [0, 0.091, 0.909, 1][i], s = i === 1 || i === 2 ? 0 : 18e-4, x = w2 * (a2 * (1 - t) + c * t), y = h4 * (b2 * (1 - t) + d2 * t), z = 0.048 + 0.107 * v + (j % 2 === 0 ? s : -s);
          p2.push(x, y + 0.118, z), uv.push(0.018 + 0.951 * t, 0.042 + v * 0.923), dye.push((j % 2 === 0 ? 0.45 : 1.22) * (face2 === 0 ? 1.23 : 1) * (s ? 1.077 : 1));
        }
      }
      for (let i = 0; i < 3; i++) {
        let k = offset + i;
        ix.push(k, k + 1, k + 4, k + 1, k + 5, k + 4);
      }
      if (f % 4 === 0) {
        let h4 = offset + (f === 24 ? 12 : 28);
        sketch.push(offset, offset + 3, h4, offset + 3, h4 + 3, h4);
      }
    }
  }
  let g = new T71.BufferGeometry();
  for (let [key, src, len] of [["position", p2, 3], ["uv", uv, 2], ["dye", dye, 1]])
    g.setAttribute(key, new T71.Float32BufferAttribute(src, len));
  return g.setIndex(ix), g.computeVertexNormals(), g.userData.pencil = sketch, g;
}
var bulb = new T71.MeshPhongMaterial({
  color: 14740981,
  specular: 16777213,
  shininess: 83,
  transparent: !0,
  depthWrite: !1,
  opacity: 0.176
});
function flash(b2, k, x, y, z) {
  let basis = b2.basis;
  b2.basis = basis.clone().multiply(new T71.Matrix4().makeRotationY(-0.11).setPosition(x, y, z));
  let bowl = [
    [0.014, 3e-3],
    [0.018, -2e-3],
    [0.031, 1e-3],
    [0.046, 8e-3],
    [0.064, 0.019],
    [0.074, 0.033],
    [0.076, 0.037],
    [0.075, 0.039],
    [0.074, 0.039],
    [0.073, 0.037]
  ];
  for (let i = 13; i >= 0; i--) {
    let u = i / 13;
    bowl.push([0.016 + 0.057 * u, 37e-4 + 0.031 * (0.28 * u + 0.72 * u * u) + (i % 2 ? 22e-5 : 0)]);
  }
  turn5(b2, 0, 0, 0, bowl, 14078400, k.nickel, 57), turn5(b2, 0, 0, 0, [[0.013, -8e-3], [0.017, -6e-3], [0.017, 6e-3], [0.014, 0.012], [0, 0.012]], black2, k.paint), turn5(b2, 0, 0, 0, [[8e-3, 8e-3], [9e-3, 9e-3], [9e-3, 0.019], [6e-3, 0.022], [0, 0.022]], brass10, k.nickel);
  for (let s of [-1, 1])
    stud(b2, k, s * 0.034, -0.023, 0.0138, 22e-4, s * 1.15), b2.rod([s * 3e-3, 4e-4, 0.019], [s * 4e-3, 15e-4, 0.038], 35e-5, brass10, k.nickel, 5);
  let wire3 = [];
  for (let i = 0; i <= 40; i++) {
    let t = i / 40;
    wire3.push(new T71.Vector3((t - 0.5) * 0.013, 4e-3 * Math.sin(t * pi5 * 8), 0.036 + 6e-3 * Math.cos(t * 7 * pi5)));
  }
  let curve2 = new T71.TubeGeometry(new T71.CatmullRomCurve3(wire3), 59, 49e-5, 4, !1);
  curve2.userData.pencil = [], b2.add(curve2, 0, 0, 0, 1, 1, 1, 14867659, k.nickel), turn5(b2, 0, 0, 0, [
    [7e-3, 0.019],
    [9e-3, 0.022],
    [0.01, 0.027],
    [0.013, 0.033],
    [0.014, 0.041],
    [0.013, 0.046],
    [0.01, 0.052],
    [7e-3, 0.054],
    [0, 0.055]
  ], 14870509, bulb, 31), b2.basis = basis;
}
function battery(b2, k) {
  turn5(
    b2,
    0.115,
    0.035,
    0.023,
    [
      [0, 0],
      [0.0165, 1e-3],
      [0.018, 3e-3],
      [0.018, 8e-3],
      [0.016, 0.01],
      [0.016, 0.183],
      [0.017, 0.185],
      [0.017, 0.19],
      [0.015, 0.194],
      [0.015, 0.233],
      [0.012, 0.245],
      [7e-3, 0.252],
      [0, 0.252]
    ],
    nickel,
    k.nickel,
    32,
    null
  );
  for (let t of [0.019, 0.157, 0.189, 0.214])
    turn5(
      b2,
      0.115,
      0.035 + t,
      0.023,
      [[0.016, 0], [0.0176, 1e-3], [0.018, 4e-3], [0.018, 0.012], [0.017, 0.014]],
      black2,
      k.paint,
      24,
      null
    );
  for (let h4 of [0.058, 0.196])
    b2.box(0.095, h4, 0.023, 0.047, 0.014, 0.016, brass10, k.nickel), stud(b2, k, 0.101, h4, 0.023 + 9e-3, 28e-4, -0.235);
  flash(b2, k, 0.115, 0.292, 0.023);
}
var plain = new T71.BoxGeometry(), fold2 = bellows();
function skin(b2, k, x, y, z, w2, h4, d2, tone = 4801347, rot2) {
  b2.add(plain, x, y, z, w2, h4, d2, tone, k.black, rot2, optics.hide);
}
function runners(b2, k) {
  b2.box(0, 9e-3, 0.091, 0.173, 0.017, 0.266, black2, k.paint), b2.box(0, 0.016, 0.116, 0.164, 0.011, 0.212, 2499101, k.paint);
  for (let s of [-1, 1]) {
    let x = s * 0.076;
    b2.box(x, 0.028, 0.129, 9e-3, 0.014, 0.2, nickel, k.nickel), b2.box(x, 0.036, 0.129, 0.011, 25e-4, 0.2, 8876122, k.nickel), b2.box(x - 3e-3 * s, 0.029, 0.131, 2e-3, 6e-3, 0.189, black2, k.paint), b2.box(x, 0.038, 0.157, 0.014, 6e-3, 0.037, brass10, k.nickel), b2.box(x, 0.041, 0.157, 0.017, 4e-3, 9e-3, black2, k.paint), b2.box(x, 0.033, 0.224, 0.014, 0.025, 9e-3, 9932933, k.nickel), b2.box(s * 0.061, 0.027, 0.131, 7e-3, 7e-3, 0.174, 6440235, k.nickel);
    for (let i = 0; i < 43; i++)
      b2.box(s * 0.061, 0.031, 0.062 + 352e-5 * i, 7e-3, 2e-3, 16e-4, nickel, k.nickel);
    b2.rod([x, 0.032, 0.19], [x + s * 8e-3, 0.099, 0.103], 27e-4, nickel, k.nickel, 6), b2.rod([x + s * 8e-3, 0.099, 0.103], [x, 0.157, 0.05], 32e-4, nickel, k.nickel, 6), stud(b2, k, x + s * 8e-3, 0.099, 0.102, 45e-4, -0.72, brass10), b2.box(x, 0.108, 0.156, 4e-3, 0.133, 0.016, nickel, k.nickel), b2.box(x, 0.116, 0.165, 45e-4, 0.074, 28e-4, 4404528, k.paint), knob2(b2, k, x, 0.178, 0.167, 8e-3, 7e-3, 15);
  }
  b2.plane(-0.052, 0.024, 0.139, 0.144, 0.017, 16776167, k.labels, [-pi5 / 2, 0, pi5 / 2, "XYZ"], optics.scale), b2.box(-0.052, 0.025, 0.158, 0.025, 1e-3, 18e-4, 9184530, k.paint), b2.box(0, 0.019, 0.224, 0.133, 0.031, 8e-3, 3551793, k.paint), b2.plane(0, 0.021, 0.2284, 0.104, 0.0171, 16775146, k.labels, null, optics.press);
  for (let s of [-1, 1]) stud(b2, k, 0.061 * s, 0.018, 0.2284, 37e-4, s * 1.51);
}
function front3(b2, k) {
  b2.box(0, 0.119, 0.158, 0.133, 0.126, 0.014, 1447189, k.paint), b2.box(0, 0.119, 0.167, 0.117, 0.114, 6e-3, 8288615, k.nickel), skin(b2, k, 0, 0.119, 0.171, 0.103, 0.109, 8e-3, 3552050);
  for (let a2 of [-1, 1]) {
    for (let y of [0.068, 0.17]) stud(b2, k, a2 * 0.057, y, 0.171, 29e-4, a2 * 0.31);
    b2.box(0.065 * a2, 0.119, 0.166, 6e-3, 0.084, 9e-3, nickel, k.nickel), b2.box(0, 0.119 + 0.058 * a2, 0.17, 0.046, 4e-3, 6e-3, brass10, k.nickel);
  }
  lens(b2, k, 0, 0.119, 0.175, 0.0465, 0.065), b2.rod([0.042, 0.122, 0.182], [0.062, 0.138, 0.166], 14e-4, brass10, k.nickel), b2.box(0.047, 0.14, 0.181, 8e-3, 7e-3, 4e-3, 8392457, k.paint);
}
function back(b2, k) {
  skin(b2, k, 0, 0.115, -0.048, 0.175, 0.204, 0.013, 2367775);
  for (let s of [-1, 1]) {
    b2.box(s * 0.073, 0.116, -0.058, 0.012, 0.163, 0.01, nickel, k.nickel), b2.box(0, 0.116 + s * 0.079, -0.058, 0.157, 8e-3, 0.011, 4603441, k.nickel), b2.box(s * 0.068, 0.116, -0.067, 4e-3, 0.154, 6e-3, black2, k.paint);
    for (let h4 of [0.047, 0.185])
      b2.add(pin4, s * 0.074, h4, -0.064, 3e-3, 3e-3, 1e-3, brass10, k.nickel);
  }
}
var pin4 = new T71.SphereGeometry(1, 8, 5);
function finder(b2, k) {
  b2.box(0, 0.229, 3e-3, 0.153, 0.019, 0.091, black2, k.paint), b2.box(0, 0.238, 2e-3, 0.139, 3e-3, 0.084, brass10, k.nickel), skin(b2, k, 0.011, 0.267, -0.039, 0.118, 0.061, 2e-3, 4276547);
  for (let s of [-1, 1])
    b2.box(0.011 + 0.059 * s, 0.264, 1e-3, 2e-3, 0.05, 0.079, 3026475, k.paint), b2.box(0.011 + 0.057 * s, 0.241, 1e-3, 4e-3, 3e-3, 0.078, brass10, k.nickel), b2.rod([s * 0.045, 0.237, 0.033], [s * 0.054, 0.288, -0.04], 154e-5, nickel, k.nickel, 5);
  skin(b2, k, 0.011, 0.261, 0.039, 0.118, 0.043, 4e-3, 4079678), b2.box(0.011, 0.282, 0.04, 0.123, 3e-3, 6e-3, nickel, k.nickel), b2.box(-0.065, 0.232, 0.021, 0.031, 0.032, 0.064, black2, k.paint), turn5(b2, -0.065, 0.232, 0.053, [[0.015, 0], [0.015, 3e-3], [0.012, 5e-3], [9e-3, 5e-3]], nickel, k.nickel, 23), turn5(b2, -0.065, 0.232, 0.055, [[0.011, 0], [8e-3, 4e-3], [0, 5e-3]], 1714483, k.glass, 21);
}
function handle(b2, k) {
  let pts = [[-0.084, 0.048], [-0.113, 0.061], [-0.126, 0.116], [-0.119, 0.165], [-0.086, 0.192]], sling = new T71.CatmullRomCurve3(pts.map(([x, y]) => new T71.Vector3(x, y, 0))), ribbon = new T71.TubeGeometry(sling, 25, 1, 8, !1), attr = ribbon.attributes.position, centre2 = new T71.Vector3();
  for (let i = 0; i < attr.count; i++) {
    sling.getPointAt(Math.floor(i / 9) / 25, centre2);
    let { x, y } = centre2;
    attr.setXYZ(i, x + 45e-4 * (attr.getX(i) - x), y + 45e-4 * (attr.getY(i) - y), 0.0173 * attr.getZ(i));
  }
  ribbon.computeVertexNormals(), ribbon.computeBoundingSphere(), b2.add(ribbon, 0, 0, 0, 1, 1, 1, 7487522, k.black, null, optics.hide);
  for (let h4 of [0.048, 0.192])
    b2.box(-0.093, h4, 0, 7e-3, 0.024, 0.049, 7230512, k.nickel), b2.rod([-0.099, h4 - 9e-3, -0.023], [-0.099, h4 - 9e-3, 0.023], 38e-4, brass10, k.nickel);
}
function press(b2, k, origin, ground) {
  let basis = b2.basis;
  b2.basis = origin, skin(b2, k, 0, 0.116, 0, 0.176, 0.215, 0.095, 5789785);
  for (let s of [-1, 1]) {
    skin(b2, k, s * 0.085, 0.115, 0.043, 0.011, 0.213, 0.019), b2.box(s * 0.078, 0.113, 0.055, 5e-3, 0.209, 3e-3, nickel, k.nickel), b2.box(s * 0.091, 0.112, -0.041, 3e-3, 0.204, 7e-3, nickel, k.nickel);
    for (let h4 of [0.024, 0.211]) stud(b2, k, 0.084 * s, h4, 0.053, 3e-3, 1.2 * s);
  }
  b2.add(fold2, 0, 0, 0, 1, 1, 1, 5525323, k.black, null, optics.hide), runners(b2, k), front3(b2, k), back(b2, k), battery(b2, k), finder(b2, k), handle(b2, k), b2.plane(0, 0.116, -0.0621, 0.119, 0.14875, 16777215, ground, [0, pi5, pi5, "YXZ"]);
  for (let s of [-1, 1]) {
    for (let t of [-1, 1])
      b2.box(t * 0.062, 0.116 + s * 0.071, -0.065, 5e-3, 0.013, 8e-3, brass10, k.nickel);
    skin(b2, k, s * 0.068, 0.116, -0.099, 3e-3, 0.147, 0.07, 4538171, [0, s * -0.045, 0]), skin(b2, k, 0, 0.116 + s * 0.076, -0.099, 0.136, 3e-3, 0.079, 4012341);
  }
  b2.basis = basis;
}

// rollfilm.js
import * as T72 from "three";
var pi6 = Math.PI, grey = 12826792, gilt2 = 11045213, ink5 = 2432795, face = [pi6 / 2, 0, 0];
function turret(b2, k, x, y, z, r2, h4, yaw = 0, tilt = 0) {
  let basis = b2.basis;
  b2.basis = basis.clone().multiply(new T72.Matrix4().makeRotationFromEuler(
    new T72.Euler(-pi6 / 2, yaw, tilt, "ZYX")
  ).setPosition(x, y, z)), knob2(b2, k, 0, 0, 0, r2, h4, 14), b2.basis = basis;
}
function reflex(b2, k, shift) {
  let wall = b2.basis;
  b2.basis = shift, skin(b2, k, 0, 0.069, 0, 0.094, 0.137, 0.088, 5525582), b2.box(0, 0.061, 0.044, 0.084, 0.121, 7e-3, grey, k.nickel), skin(b2, k, 0, 0.061, 0.048, 0.079, 0.116, 3e-3), b2.box(0, 0.131, 0.042, 0.095, 0.021, 0.014, ink5, k.paint), b2.plane(0, 0.131, 0.0492, 0.087, 0.012, 16051160, k.labels, null, optics.twin);
  for (let s of [-1, 1]) {
    for (let h4 of [9e-3, 0.112]) stud(b2, k, 0.035 * s, h4, 0.05, 22e-4, s * 0.36);
    b2.box(0.041 * s, 0.139, 0, 8e-3, 5e-3, 0.088, gilt2, k.nickel), b2.box(0.039 * s, 0.158, -2e-3, 2e-3, 0.039, 0.07, ink5, k.paint, [0, 0, -0.085 * s]), b2.box(0, 0.161, 0.036 * s, 0.081, 0.044, 2e-3, ink5, k.paint), b2.box(0, 0.182, 0.037 * s, 0.079, 2e-3, 3e-3, grey, k.nickel), b2.rod([s * 0.034, 0.141, -0.033], [s * 0.038, 0.178, 0.031], 125e-5, gilt2, k.nickel, 5), turret(b2, k, s * 0.047, 0.073, 7e-3, 0.016, 0.015, 0, -s * pi6 / 2);
  }
  lens(b2, k, 0, 0.032, 0.049, 0.0238, 0.922), turn5(b2, 0, 0.087, 0.049, [[0.019, 0], [0.022, 1e-3], [0.023, 0.015], [0.021, 0.02], [0.016, 0.02]], ink5, k.paint, 38), turn5(b2, 0, 0.087, 0.049, [[0.022, 0.016], [0.022, 0.018], [0.021, 0.019], [0.016, 0.019]], grey, k.nickel, 38), turn5(b2, 0, 0.087, 0.049, [[0.017, 0.017], [0.011, 0.019], [0, 0.021]], 794666, k.glass, 38), b2.rod([-0.067, 0.038, 0.01], [-0.068, 0.081, 8e-3], 28e-4, gilt2, k.nickel, 7), b2.add(new T72.SphereGeometry(1, 10, 7), -0.069, 0.038, 0.01, 6e-3, 6e-3, 6e-3, ink5, k.paint), b2.basis = wall;
}
function rangefinder(b2, k, shift) {
  let wall = b2.basis;
  b2.basis = shift, skin(b2, k, 0, 0.038, 0, 0.105, 0.069, 0.041, 6570296);
  for (let s of [-1, 1]) {
    turn5(b2, 0.052 * s, 6e-3, 0, [[0.02, 0], [0.02, 0.053]], 5781035, k.black, 18, null, optics.hide);
    for (let [y, h4] of [[0, 7e-3], [0.057, 0.012]])
      turn5(
        b2,
        0.052 * s,
        y,
        0,
        [[0, 0], [0.02, 0], [0.021, 1e-3], [0.021, h4 - 1e-3], [0.02, h4], [0, h4]],
        grey,
        k.nickel,
        22,
        null
      ), b2.box(0, y + h4 * 0.5, 0, 0.106, h4, 0.042, grey, k.nickel);
    turret(b2, k, 0.054 * s, 0.069, 0, s === 1 ? 0.014 : 0.011, 9e-3), b2.box(0.036 * s, 0.063, 0.021, 0.012, 8e-3, 2e-3, blackMetal, k.paint), b2.box(0.036 * s, 0.063, 0.0222, 9e-3, 6e-3, 7e-4, 1647658, k.glass), stud(b2, k, s * 0.04, 8e-3, 0.021, 28e-4, 0.38);
  }
  b2.box(3e-3, 0.069, 3e-3, 0.049, 0.014, 0.035, grey, k.nickel), b2.box(0, 0.068, 0.021, 0.015, 0.011, 24e-4, blackMetal, k.paint), b2.box(0, 0.068, 0.0226, 0.012, 8e-3, 1e-3, 925995, k.glass), turret(b2, k, -0.022, 0.07, 2e-3, 7e-3, 8e-3), turn5(b2, 0, 0.033, 0.02, [[0.028, 0], [0.022, 0.019], [0.021, 0.024], [0.018, 0.025]], grey, k.nickel, 35), lens(b2, k, 0, 0.033, 0.044, 0.019, 0.674), b2.basis = wall;
}
var blackMetal = 2367260, tin2 = new T72.CylinderGeometry(0.0126, 0.0126, 0.042, 24, 1, !0, pi6 * 0.5);
function cartridge(b2, k, x, y, z, a2) {
  b2.add(tin2, x, y + 0.022, z, 1, 1, 1, 16183011, k.labels, [0, a2, 0], optics.stock);
  for (let dy of [0, 0.043])
    turn5(b2, x, y + dy, z, [[0, 0], [0.0133, 0], [0.0133, 12e-4], [0.0129, 2e-3], [0, 2e-3]], ink5, k.paint, 21, null);
  turn5(b2, x, y + 0.045, z, [[6e-3, 0], [6e-3, 5e-3], [4e-3, 5e-3], [4e-3, 1e-3]], ink5, k.paint, 16, null), b2.box(x + 0.0124 * Math.cos(a2), y + 0.022, z - 0.0124 * Math.sin(a2), 6e-3, 0.042, 4e-3, blackMetal, k.paint, [0, a2, 0]);
}

// ground-glass.js
import * as T73 from "three";

// silverprint.js
var rest = () => globalThis.scheduler?.yield?.() || new Promise((r2) => setTimeout(r2, 0)), curve = Float32Array.from({ length: 2041 }, (_, i) => {
  let n = i / 2040;
  return 250 * (n - 0.085 * Math.sin(6.2831853 * n));
});
function jpeg(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error("No exposure"));
        return;
      }
      let reader = new FileReader();
      reader.onload = () => resolve(reader.result), reader.onerror = reader.onabort = () => reject(new Error("No print")), reader.readAsDataURL(blob);
    }, "image/jpeg", 0.938);
  });
}
async function positive(renderer, target, count) {
  let w2 = target.width, h4 = target.height, pixels = new Uint8Array(4 * w2 * h4);
  if (await renderer.readRenderTargetPixelsAsync(target, 0, 0, w2, h4, pixels), renderer.getContext().isContextLost()) return "";
  let margin = Math.round(w2 * 0.049), foot2 = margin * 3, W = w2 + margin * 2, H = h4 + margin + foot2, g = surface(W, H), plate2 = g.createImageData(W, H), data = plate2.data, edgeX = Float32Array.from({ length: w2 }, (_, i) => 1 - 0.414 * (i / w2 - 0.5) ** 2), seed = 7153 + count;
  function grain2() {
    return seed = Math.imul(1664525, seed) + 1013904223 >>> 0, seed / 4294967296 - 0.5;
  }
  let light3 = 0, last = performance.now();
  for (let row2 = 0; row2 < H; row2++) {
    let y2 = row2 - margin, v = 0.414 * (y2 / h4 - 0.5) ** 2, trim3 = y2 < 0 || y2 >= h4, i = (h4 - y2 - 1) * w2 * 4;
    for (let col = 0, j = row2 * W * 4; col < W; col++, j += 4) {
      let x = col - margin;
      if (trim3 || x < 0 || x >= w2) {
        let n = grain2() * 7;
        data[j] = 236 + n, data[j + 1] = 223 + n, data[j + 2] = 194 + n;
      } else {
        let warm = 0.258 * pixels[i] + 0.607 * pixels[i + 1] + 0.135 * pixels[i + 2], val = 7 + (edgeX[x] - v) * curve[warm * 8 + 0.5 | 0] + 8 * grain2();
        light3 += warm, i += 4, data[j] = val + 6, data[j + 1] = val + 1, data[j + 2] = val * 0.946;
      }
      data[j + 3] = 255;
    }
    row2 % 21 === 0 && performance.now() - last > 2.1 && (await rest(), last = performance.now());
  }
  if (light3 / (w2 * h4) < 0.65) return "";
  g.putImageData(plate2, 0, 0);
  let y = h4 + margin + foot2 * 0.642;
  return g.fillStyle = "#31291d", g.font = w2 * 0.057 + "px Hand", g.fillText("Market St.   June 18, 1946", margin, y, w2 * 0.716), g.textAlign = "right", g.fillStyle = "#7d3a23", g.font = w2 * 0.035 + "px Block", g.fillText("No. " + String(count).padStart(2, "0"), W - margin, y, w2 * 0.15), jpeg(g.canvas);
}
async function windowPrint(expose, count, caption) {
  let { w: w2, h: h4, rgba } = await expose();
  if (!rgba?.length) return "";
  let s = Math.min(w2, h4), border = Math.max(9, Math.round(0.044 * s)), foot2 = Math.round(s * 0.142), g = surface(w2 + border * 2, h4 + border + foot2);
  g.fillStyle = "#efe1c5", g.fillRect(0, 0, g.canvas.width, g.canvas.height);
  let tile5 = g.createImageData(w2, h4), last = performance.now();
  for (let j = 0; j < h4; j++) {
    let i = w2 * 4 * (h4 - 1 - j);
    tile5.data.set(rgba.subarray(i, i + 4 * w2), 4 * w2 * j), j % 72 === 0 && performance.now() - last > 2.1 && (await rest(), last = performance.now());
  }
  g.putImageData(tile5, border, border);
  let baseline = h4 + border + foot2 * 0.604;
  return g.fillStyle = "#3c2b19", g.font = s * 0.071 + "px Hand", g.fillText(caption, border, baseline, w2 * 0.554), g.textAlign = "right", g.fillStyle = "#75391e", g.font = s * 0.036 + "px Block", g.fillText("JUNE 18, 1946    /    " + String(count).padStart(2, "0"), border + w2, baseline, w2 * 0.392), jpeg(g.canvas);
}

// ground-glass.js
function frosted() {
  let m = new T73.MeshBasicMaterial({ color: 16777215 });
  return m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace("#include <map_fragment>", `
   #ifdef USE_MAP
    vec2 pt=vMapUv;
    vec3 sampleRGB=texture2D(map,pt).rgb;
    float light=dot(sampleRGB,vec3(.258,.607,.135));
    float shade=1.-.724*dot(pt-.5,pt-.5);
    float noise=fract(sin(dot(floor(pt*720.),vec2(12.713,76.17)))*33762.1)-.5;
    vec2 crossHair=abs(pt-vec2(.5));
    float grid=1.-smoothstep(.00073,.00168,min(crossHair.x,crossHair.y));
    float border=1.-smoothstep(.001,.002,abs(length((pt-.5)*vec2(.8,1.))-.146));
    vec3 tone=vec3(1.,.982,.91)*(.027+light*.98)*shade;
    diffuseColor.rgb=vec3(.014)+tone*(1.-.31*grid-.21*border)+noise*.029;
   #endif
  `);
  }, m;
}
function finder2(origin, small) {
  let material = frosted(), w2 = small ? 624 : 864, h4 = w2 * 1.25, camera = new T73.PerspectiveCamera(46, 0.8, 0.078, 246);
  camera.userData.negative = !0;
  let gate = (x, y, z) => new T73.Vector3(x, y, z).applyMatrix4(origin), pivot = origin.clone().multiply(new T73.Matrix4().makeTranslation(0, -0.012, 0.082)), undo = pivot.clone().invert(), r2 = new T73.Matrix4(), q2 = new T73.Quaternion(), move = new T73.Matrix4(), turn7 = new T73.Euler(0, 0, 0, "YXZ"), fixed = gate(0, 0.116, -0.068), base2 = gate(0, 0.119, 0.205), sight = gate(0, 0.151, 1.205), hood = fixed.clone(), axis2 = gate(0, 0.119, 1).sub(gate(0, 0.119, 0)).normalize(), direction = axis2.clone(), aim = new T73.Vector3(), hinge2, composing = 0, px = 0, py = 0, previous = 1;
  function swing(viewer, x = 0, y = 0, mag = 1) {
    x || y ? (r2.makeRotationFromEuler(turn7.set(y < 0 ? y * 0.229 : y * 0.162, -x * 0.596, 0)), move.multiplyMatrices(pivot, r2).multiply(undo)) : move.identity(), q2.setFromRotationMatrix(move), viewer || (last = -1e3), Math.abs(x - px) + Math.abs(y - py) + Math.abs(mag - previous) > 24e-4 && (composing = 3), px = x, py = y, previous = mag, viewer && (viewer.position.applyMatrix4(move), viewer.quaternion.premultiply(q2)), hinge2.matrix.copy(move), hinge2.matrixWorldNeedsUpdate = !0, direction.copy(axis2).applyQuaternion(q2), hood.copy(fixed).applyMatrix4(move), camera.position.copy(base2).applyMatrix4(move), camera.lookAt(aim.copy(sight).applyMatrix4(move)), camera.updateMatrixWorld(!0);
    let crop = Math.pow(mag, 0.572);
    camera.zoom !== crop && (camera.zoom = crop, camera.updateProjectionMatrix());
  }
  let last = -1e3, target = null;
  function render(renderer, scene, viewer, t, quality) {
    let fast = composing > 0;
    if (fast && composing--, target && t >= last && t - last < (fast ? small || quality < 0.82 ? 0.031 : 0.014 : small && quality < 0.8 ? 0.147 : small ? 0.106 : 0.071)) return;
    target || (target = new T73.WebGLRenderTarget(w2, h4, { colorSpace: T73.SRGBColorSpace }), material.map = target.texture, material.needsUpdate = !0);
    let before = renderer.getRenderTarget(), shadow = renderer.shadowMap.needsUpdate, cabinet2 = hinge2.parent, shown = cabinet2.visible;
    cabinet2.visible = !1, renderer.shadowMap.needsUpdate = !1;
    try {
      renderer.setRenderTarget(target), renderer.render(scene, camera), last = t;
    } finally {
      renderer.setRenderTarget(before), cabinet2.visible = shown, renderer.shadowMap.needsUpdate = shadow;
    }
  }
  async function expose(renderer, count) {
    return !target || last < 0 || renderer.getContext().isContextLost() ? "" : positive(renderer, target, count);
  }
  return { material, behind: (viewer) => viewer.position.distanceToSquared(hood) < 0.71 * 0.71 && viewer.getWorldDirection(aim).dot(direction) > 0.725 && aim.copy(viewer.position).sub(hood).dot(direction) < -0.04, fit(mesh) {
    hinge2 = mesh, swing();
  }, swing, render, expose, ready: () => last > 0, reset: () => {
    last = -1e3;
  } };
}

// cameras.js
var pi7 = Math.PI, gold3 = 13014606, grain = 10056806, top2 = [-pi7 / 2, 0, 0], silver3 = 11905956, planks = new T74.BoxGeometry();
function board(b2, k, x, y, z, w2, h4, d2, tone = grain) {
  b2.add(planks, x, y, z, w2, h4, d2, tone, k.wood, null, optics.walnut);
}
function labels() {
  let r2 = random(146);
  return basic(label("optics", 1008, 816, (g, w2, h4) => {
    for (let [i, [title, note]] of [
      ["MARKET   PRESS", "4 × 5   /   135 mm   /   synchronized flash"],
      ["TWIN   REFLEX", "Two lenses   /   One sees, one takes"],
      ["RANGEFINDER", "35 mm   /   36 exposures"]
    ].entries()) {
      g.save(), g.translate(0, i * 272), g.fillStyle = "#292821", g.fillRect(0, 0, w2, 272), g.strokeStyle = "#d8b575", g.lineWidth = 4, g.strokeRect(13, 12, w2 - 26, 248), g.lineWidth = 2, g.strokeRect(23, 22, w2 - 46, 228), g.fillStyle = "#f1cc82", g.textAlign = "center", g.font = "108px Block", g.fillText(title, w2 * 0.5, 136, w2 - 90), g.font = "62px Caslon", g.fillText(note, w2 * 0.5, 218, w2 - 110);
      for (let j = 0; j < 16539; j++)
        g.fillStyle = r2() < 0.3 ? "#230e0a66" : "#f7dc9e1f", g.fillRect(w2 * r2(), 272 * r2(), r2() * 1.95, 0.84);
      g.restore();
    }
  }));
}
function foot(b2, k, x, h4, z, w2, d2, n) {
  let a2 = z + d2 / 2;
  board(b2, k, x, (h4 + 0.01) * 0.5, z, w2 - 0.023, h4 - 0.032, d2 - 0.024, 9855822);
  for (let [y, u, col] of [[0.024, 0.023, gold3], [0.046, 0.018, 5518885], [h4 - 0.017, 0.024, 5714469]])
    b2.box(x, y, z, w2 - 3e-3, u, d2 - 3e-3, col, k.paint), b2.box(x, y + u * 0.4, z, w2, 3e-3, d2, 11043922, k.nickel);
  board(b2, k, x, h4 - 75e-4, z, w2, 0.015, d2, 15187349), b2.plane(x, h4 + 1e-4, z, w2 - 0.013, d2 - 0.013, 4280651, k.pile, top2);
  let width = Math.min(w2 * 0.82, 0.255), cy = h4 - 0.068;
  b2.plane(x, cy, a2 - 9e-3, width, width * 0.26984, 16772050, k.ticket, null, [2e-3, 1 - (n + 1) / 3 + 2e-3, 0.996, 0.329]);
  for (let s of [-1, 1]) stud(b2, k, x + (width * 0.5 + 9e-3) * s, cy, a2 - 0.011, 37e-4, s * 0.79, gold3);
}
function darkVelvet() {
  let r2 = random(166);
  return mat(paint(336, 336, (g, w2, h4) => {
    for (let [y, col] of [[0, "#aea598"], [1, "#817970"]])
      g.fillStyle = col, g.fillRect(0, 0, w2, h4 * y);
    let f = g.createRadialGradient(163, 148, 40, 168, 151, 158);
    for (let [p2, c] of [[0, "#141211"], [0.28, "#231f1e"], [0.62, "#514d47"], [1, "#ded8c9"]]) f.addColorStop(p2, c);
    g.fillStyle = f, g.fillRect(0, 0, w2, h4);
    for (let j = 0; j < 19016; j++)
      g.fillStyle = r2() < 0.5 ? "#eddbc933" : "#38211855", g.fillRect(r2() * w2, r2() * h4, r2() * 1.3, r2() * 2.7);
  }));
}
function order(b2, k) {
  let wall = b2.basis;
  b2.basis = wall.clone().multiply(new T74.Matrix4().makeRotationFromEuler(
    new T74.Euler(-0.17, -0.134, -0.047, "YXZ")
  ).setPosition(0.302, 0.112, 0.099)), board(b2, k, 0, 0, -0.011, 0.185, 0.192, 0.012, 9530197), b2.box(0, 0, -5e-3, 0.181, 0.189, 2e-3, 5450518), b2.box(0, 1e-3, -2e-3, 0.176, 0.181, 4e-3, 12755065);
  let slip = new T74.PlaneGeometry(0.169, 0.168, 12, 12), p2 = slip.attributes.position;
  for (let i = 0; i < p2.count; i++) {
    let u = p2.getX(i), v = p2.getY(i);
    p2.setZ(i, 16e-4 + 2e-3 * Math.sin(28 * u - 0.3) * Math.sin(46 * v) + 19e-4 * (u / 0.085) ** 4);
  }
  slip.computeVertexNormals(), b2.add(slip, 0, 1e-3, 0, 1, 1, 1, 16773590, k.labels, null, optics.order), b2.box(0, 0.094, -5e-3, 0.019, 6e-3, 0.025, gold3, k.nickel), b2.box(0, 0.089, 7e-3, 0.018, 0.014, 4e-3, gold3, k.nickel), stud(b2, k, 0, 0.09, 9e-3, 32e-4, 1.12);
  for (let x of [-0.059, 0.059])
    b2.box(x, -0.096, 0, 0.034, 9e-3, 0.041, 7095585), b2.box(x, -0.092, 0.016, 0.033, 8e-3, 8e-3, gold3, k.nickel);
  b2.basis = wall;
}
function shelf(b2, k, w2) {
  board(b2, k, 0, -0.018, -0.287, w2, 0.058, 0.939), b2.box(0, 8e-3, 0.16, w2, 0.022, 0.027, 5056795, k.paint), b2.box(0, 0.015, 0.166, w2, 5e-3, 0.024, gold3, k.nickel), board(b2, k, 0, -0.056, 0.062, w2, 0.061, 0.135);
  for (let i = 0; i < 4; i++) {
    let h4 = 0.037 + i * 0.035;
    board(b2, k, -0.771, h4, -0.238, 0.517, 0.033, 0.379, 7554094), b2.box(-0.771, h4, -0.045, 0.498, 0.026, 0.012, 5388331), b2.box(-0.771, h4, -0.038, 0.157, 0.016, 4e-3, gold3, k.nickel);
  }
  board(b2, k, -0.77, 0.161, -0.238, 0.53, 0.02, 0.387, 11832669);
  for (let j = 0; j < 6; j++) {
    let r2 = new T74.Matrix4().makeRotationY((j % 3 - 1) * 0.21), wall = b2.basis;
    b2.basis = wall.clone().multiply(r2.setPosition(j < 3 ? -0.841 : 0.808, (j < 3 ? 0.172 : 0.014) + j % 3 * 0.071, -0.287)), skin(b2, k, 0, 0.034, 0, 0.291, 0.061, 0.18, j % 2 ? 6636595 : 5321514), b2.box(0, 0.038, 0.09, 0.08, 0.025, 4e-3, gold3, k.nickel), b2.box(0, 0.038, 0.093, 0.072, 0.02, 2e-3, 9592888);
    for (let s of [-1, 1]) stud(b2, k, 0.034 * s, 0.038, 0.094, 19e-4, 0.785);
    b2.basis = wall;
  }
}
function settle(b2, k, x, z, w2, d2, floor2 = 0.01116, tint2 = 16777215) {
  k.shade || (k.shade = basic(paint(136, 136, (g) => {
    let r2 = g.createRadialGradient(68, 68, 11, 68, 68, 68);
    for (let [x2, c] of [[0, "#0c0905ed"], [0.31, "#130b04bb"], [0.653, "#1d100657"], [1, "#180e0800"]]) r2.addColorStop(x2, c);
    g.fillStyle = r2, g.fillRect(0, 0, 136, 136);
  }), { transparent: !0, depthWrite: !1 })), b2.plane(x - 3e-3, floor2, z - 3e-3, w2, d2, tint2, k.shade, top2);
}
function contactPrinter(b2, k) {
  let pivot = b2.basis;
  b2.basis = pivot.clone().multiply(new T74.Matrix4().makeTranslation(-0.333, 0.011, 0.104)), board(b2, k, 0, 4e-3, 0, 0.142, 8e-3, 0.085, 12817758), b2.box(0, 9e-3, 0, 0.139, 4e-3, 0.079, 11109451, k.nickel), b2.box(0, 0.0111, 0.01, 0.128, 16e-4, 0.046, 3354156), b2.plane(0, 0.012, 0.01, 0.124, 0.042, 16770497, k.light, top2);
  let film = new T74.PlaneGeometry(0.115, 0.035, 20, 6), s = film.attributes.position;
  for (let i = 0; i < s.count; i++) {
    let x = s.getX(i), y = s.getY(i);
    s.setZ(i, 38e-5 + (7e-4 + 47e-5 * Math.cos(x * 102)) * (1 - (x / 0.0575) ** 2) + 194e-6 * Math.sin(y * 96));
  }
  film.computeVertexNormals(), b2.add(film, 0, 0.012, 0.01, 1, 1, 1, 16774879, k.labels, top2, optics.negative);
  for (let sign of [-1, 1])
    b2.box(sign * 0.0576, 0.013, 0.01, 2e-3, 39e-4, 0.044, 9139536, k.nickel), b2.rod([sign * 0.059, 0.011, -0.035], [sign * 0.059, 0.058, -0.046], 17e-4, silver3, k.nickel, 8), b2.box(sign * 0.056, 0.021, -0.023, 0.012, 2e-3, 0.011, gold3, k.nickel), stud(b2, k, sign * 0.065, 0.016, -0.021, 21e-4, 1.11);
  b2.basis = b2.basis.clone().multiply(new T74.Matrix4().makeRotationX(-0.393).setPosition(0, 0.04, -0.033)), board(b2, k, 0, 0, -4e-3, 0.139, 0.048, 3e-3), b2.box(0, 0, -2e-3, 0.135, 0.044, 1e-3, 2497816);
  let copy = new T74.PlaneGeometry(0.13, 0.03972, 24, 4), q2 = copy.attributes.position;
  for (let i = 0; i < q2.count; i++) {
    let x = q2.getX(i), y = q2.getY(i);
    q2.setZ(i, 71e-5 * (Math.cos(x * 62) - 1) + 37e-4 * (x / 0.065) ** 8 * (0.82 + 0.42 * Math.sin(y * 45)));
  }
  copy.computeVertexNormals(), b2.add(copy, 0, 0, 0, 1, 1, 1, 16774630, k.labels, null, optics.positive);
  for (let x of [-0.048, 0.048]) b2.box(x, 0.021, 0, 6e-3, 5e-3, 2e-3, gold3, k.nickel);
  b2.basis = pivot;
}
function tin3(b2, k, x, z, t) {
  let tilt = t * 2.343;
  turn5(b2, x, 0.0113, z, [
    [0.026, 0],
    [0.029, 1e-3],
    [0.029, 0.014],
    [0.03, 0.015],
    [0.03, 0.019],
    [0.028, 0.02],
    [0.027, 0.02],
    [0.024, 0.019],
    [0.022, 0.019],
    [0, 0.019]
  ], silver3, k.nickel, 31, null);
  let g = new T74.CircleGeometry(1, 24);
  for (let j = 0; j < g.attributes.uv.count; j++) {
    let u = g.attributes.uv;
    u.setXY(j, u.getX(j) * 0.263 + 0.106, 0.508 + 0.477 * u.getY(j));
  }
  b2.add(g, x, 0.0312, z, 0.023, 0.023, 0.023, 13414307, k.labels, [-pi7 / 2, 0, tilt], optics.stock);
}
function light2(b2, k, x, y, z) {
  b2.rod([x, y, z], [x, y + 0.486, z], 5e-3, 3285536), turn5(
    b2,
    x,
    y,
    z,
    [
      [0.109, -0.109],
      [0.111, -0.104],
      [0.108, -0.096],
      [0.064, -0.064],
      [0.048, -0.023],
      [0.03, -0.019],
      [0.02, -0.015],
      [0.019, 0.025],
      [0.014, 0.028],
      [0, 0.028]
    ],
    10244384,
    k.nickel,
    35,
    null
  ), turn5(b2, x, y, z, [[0.108, -0.108], [0.106, -0.103], [0, -0.101]], 16768172, k.light, 36, [pi7, 0, 0]);
}
function cameraStand(scene, frame4, x, y, w2, map, across2, small) {
  let b2 = new Batch(void 0, 1.57), shelfAt = frame4.clone().multiply(new T74.Matrix4().makeTranslation(x, y, 0));
  b2.basis = shelfAt;
  let k = materials(map, across2);
  k.ticket = labels(), k.pile = darkVelvet(), k.light = basic(null, { side: T74.DoubleSide });
  let at = (u, h4, v, a2) => shelfAt.clone().multiply(new T74.Matrix4().makeRotationY(a2).setPosition(u, h4, v));
  shelf(b2, k, w2 - 0.085);
  let counter3 = shelfAt.clone().multiply(new T74.Matrix4().makeTranslation(0, 0.033, 0));
  b2.basis = counter3, board(b2, k, -0.122, -6e-3, 0.087, 1.16, 0.034, 0.188, 12097395), b2.box(-0.122, 1e-3, 0.182, 1.159, 2e-3, 3e-3, gold3, k.nickel);
  for (let s of [-1, 1]) b2.box(-0.122 + s * 0.576, 0.013, 0.087, 8e-3, 0.014, 0.188, gold3, k.nickel);
  order(b2, k), b2.basis = shelfAt;
  for (let s of [-1, 1]) light2(b2, k, s * 0.719, 1.921, -0.367);
  foot(b2, k, -0.022, 0.366, -0.148, 0.407, 0.484, 0), foot(b2, k, -0.423, 0.267, -0.127, 0.298, 0.346, 1), foot(b2, k, 0.397, 0.392, -0.204, 0.309, 0.354, 2);
  let jig = at(-0.022, 0.415, -0.208, 0.139);
  b2.basis = jig, turn5(b2, 0, -0.0488, 0.082, [
    [0.079, 0],
    [0.08, 4e-3],
    [0.075, 8e-3],
    [0.061, 9e-3],
    [0.06, 0.013],
    [0.036, 0.014],
    [0.024, 0.02],
    [0.021, 0.03],
    [0.017, 0.032],
    [0, 0.032]
  ], gold3, k.nickel, 32, null), turn5(b2, 0, -0.0488, 0.082, [[0.06, 0.01], [0.061, 0.01], [0.061, 0.012], [0.06, 0.012]], 3353641, k.paint, 32, null), b2.rod([0.014, -0.027, 0.082], [0.087, -0.025, 0.082], 36e-4, gold3, k.nickel, 9), b2.rod([0.059, -0.026, 0.082], [0.091, -0.025, 0.082], 6e-3, 4531486, k.wood, 12), b2.basis = shelfAt;
  let slide3 = finder2(jig, small), gear = new Batch(void 0, 1.57);
  gear.basis = jig, turn5(gear, 0, -0.012, 0.082, [
    [0, -0.015],
    [9e-3, -0.012],
    [0.015, 0],
    [0.017, 8e-3],
    [0.042, 9e-3],
    [0.043, 0.0125],
    [0, 0.0125]
  ], silver3, k.nickel, 30, null), press(gear, k, jig, slide3.material), reflex(b2, k, at(-0.423, 0.2672, -0.104, 0.256)), rangefinder(b2, k, at(0.397, 0.3922, -0.121, -0.294)), b2.basis = counter3, contactPrinter(b2, k), settle(b2, k, -0.333, 0.105, 0.225, 0.121), settle(b2, k, 0.306, 0.097, 0.249, 0.086);
  for (let [x2, z, t] of [
    [-0.43, 0.119, 0.202],
    [-0.463, 0.097, -0.041],
    [-0.428, 0.072, -0.41],
    [-0.246, 0.095, -0.067],
    [0.196, 0.068, -0.613]
  ])
    cartridge(b2, k, x2, 0.011, z, t), settle(b2, k, x2, z, 0.069, 0.061), turn5(b2, x2, 0.0614, z, [[47e-4, 0], [59e-4, 23e-5], [59e-4, 79e-5], [4e-3, 79e-5]], gold3, k.nickel, 15, null);
  tin3(b2, k, -0.513, 0.106, 0.26), settle(b2, k, -0.513, 0.106, 0.13, 0.124), tin3(b2, k, 0.126, 0.132, -0.03), settle(b2, k, 0.126, 0.132, 0.123, 0.107);
  let rack2 = b2.flush(scene, !1);
  rack2.name = "Market Cameras • press and roll film";
  let hinge2 = gear.flush(rack2, !1);
  return hinge2.name = "4 × 5 • ball joint", hinge2.matrixAutoUpdate = !1, slide3.fit(hinge2), rack2.traverse((o) => {
    o.isMesh && (o.userData.dry = !0);
  }), { slide: slide3, update(eye) {
    rack2.visible = Math.hypot(eye.x + 11.44, eye.z + 5.92) < 32;
  } };
}

// recess.js
var rooms = {
  0: [1.855, 3155736, 4662560, 4535848, 10519875],
  1: [1.747, 4469023, 6964012, 6837314, 12096093],
  2: [1.34, 3744540, 6762018, 6641222, 13804884],
  3: [1.32, 3680032, 7557426, 9865582, 12292165],
  4: [1.14, 3286040, 5714718, 6907474, 12032863],
  9: [1.664, 4662804, 5255709, 5062197, 12552777],
  10: [1.52, 4532250, 6963238, 8418137, 14003810],
  11: [1.83, 6756375, 9773855, 9273457, 13091510],
  13: [1.65, 4600873, 6309940, 10524038, 13476693]
}, roomDepth = (i) => rooms[i]?.[0] || 0;
function inside(b2, i, x, y, w2, h4, display, rect7) {
  let [d2, base2, wood3, wash, metal3] = rooms[i], a2 = w2 * 0.5 + 0.11, crown2 = y + h4 * 0.5 + 0.25, floor2 = 0.05, ledge = i === 11 ? 1.19 : 1.12, bh = i === 11 ? 3.25 : Math.max(crown2 + 0.09, 2 * a2 * 0.8), bw = Math.max(bh * 1.25, 2 * a2), cy = bh * 0.5 + (i === 11 ? -0.087 : 0);
  b2.plane(x, cy, -d2 + 0.024, bw, bh, 16447471, display, null, rect7), b2.box(x, crown2 + 0.02, -d2 * 0.5, 2 * a2, 0.072, d2 + 0.02, 3286562), b2.box(x, floor2 - 0.033, -d2 * 0.5, 2 * a2, 0.064, d2 + 0.02, 4140324);
  let bottom = y - h4 * 0.5;
  b2.box(x, bottom - 0.036, -0.017, w2 + 0.04, 0.071, 0.33, wood3), b2.box(x, y + h4 * 0.5 + 0.065, -0.017, w2 + 0.04, 0.14, 0.33, base2);
  for (let dir of [-1, 1]) {
    let fx = x + dir * a2, u = (t) => fx - dir * t, half5 = d2 * 0.5;
    b2.box(fx, crown2 * 0.5, -half5, 0.055, crown2, d2 + 0.03, wash), b2.box(u(0.036), ledge * 0.5, -half5, 0.024, ledge, d2 + 0.03, base2), b2.box(x + dir * (a2 - 0.048), y, -0.064, 0.155, h4 + 0.06, 0.14, wood3);
    for (let n = 0; n < 4; n++) {
      let z = -(n + 0.5) * d2 / 4;
      b2.box(u(0.05), ledge * 0.5, z, 0.025, ledge - 0.125, d2 / 4 - 0.054, wood3), b2.box(u(0.067), ledge * 0.5, z, 0.012, ledge - 0.162, d2 / 4 - 0.088, base2), b2.box(u(0.072), ledge * 0.5, z, 0.012, ledge - 0.185, d2 / 4 - 0.112, wood3), b2.box(u(0.036), ledge + 0.11 + (crown2 - ledge - 0.34) * 0.5, z, 0.04, crown2 - ledge - 0.34, 0.032, base2);
    }
    for (let [yo, color, t] of [
      [ledge - 0.011, metal3, 0.012],
      [ledge + 0.04, wood3, 0.081],
      [ledge + 0.084, base2, 0.021],
      [crown2 - 0.27, base2, 0.105],
      [crown2 - 0.213, metal3, 0.014],
      [crown2 - 0.153, wood3, 0.108],
      [crown2 - 0.046, base2, 0.099]
    ])
      b2.box(u(0.054), yo, -half5, 0.109, t, d2 + 0.02, color);
  }
}

// cases.js
var stock = [
  ["cameraBay", "FILM DEVELOPED", "Leave rolls before 8:00", "PRINTS   •   3¢"],
  ["roseBay", "READY ON TUESDAY", "Silks finished by hand", "No. 417"],
  ["watchBay", "RINGS • WATCHES", "Inscriptions while you wait", "GOLD 14 K"],
  ["newsBay", "U.S. MAIL", "Last collection — 9 AM", "AIR MAIL  8¢"],
  ["fareBay", "CITY HALL • No. 17", "Last morning car at nine", "ONE FARE"],
  ["shelfBay", "OLD & RARE BOOKS", "Maps of the old city", "FROM   10¢"],
  ["loafBay", "FRESH CORN BREAD", "First batch at seven", "10¢   •   LOAF"],
  ["posyBay", "WEDDING FLOWERS", "Held until nine", "R. BELL"],
  ["tonicBay", "THE APOTHECARY", "Orders delivered by bicycle", "OPEN NIGHTS"],
  ["repairBay", "FOR COLLECTION", "A pair of wedding bands", "W   +   R"],
  ["foyerBay", "MARKET HOTEL", "Rooms with bath", "$2   •   NIGHT"],
  ["lunchBay", "PIE AND COFFEE", "Home baked every morning", "15¢"],
  ["fruitBay", "JUNE SPECIAL", "Fresh from the orchard", "2 LBS.  25¢"],
  ["bankBay", "SAVINGS & LOAN", "Passbook accounts", "OPEN AT  9"]
];
function cards() {
  let r2 = random(85);
  return mat(paint(1536, 1792, (g, width, h4) => {
    for (let [i, [key, name, line22, rate]] of stock.entries())
      g.save(), g.translate(i % 2 * 768, Math.floor(i / 2) * 256), g.fillStyle = i === 1 ? "#eae5ce" : "#efe0bd", g.fillRect(0, 0, 768, 256), g.lineWidth = 3, g.strokeStyle = g.fillStyle = i % 2 ? "#1c343c" : "#422019", g.strokeRect(11, 9, 746, 238), g.lineWidth = 1, g.strokeRect(17, 15, 734, 226), g.textAlign = "center", g.font = "67px Block", g.fillText(name, 768 / 2, 85, 702), g.font = "51px Caslon", g.fillText(line22, 768 / 2, 155, 714), g.font = "bold 45px Georgia", g.fillStyle = "#972b22", g.fillText(rate, 768 / 2, 218, 696), line(g, "#6f4a2e", 46, 108, 722, 108, 1.9), g.restore();
    for (let j = 0; j < 52654; j++)
      g.fillStyle = r2() > 0.48 ? "#7e5f3b2f" : "#fff6c93b", g.fillRect(r2() * width, r2() * h4, r2() * 4, 1 + r2());
  }));
}
async function cases(compact) {
  let [displays2, extra2, kit2] = await Promise.all([
    shelves([...stock, ["bareRoom"], ["jewelryRoom"]], compact),
    texture("scene/benchRoom.webp", !1, 6),
    texture("scene/optical.webp", !1, 7)
  ]), fittings = counter2(), lab = basic(kit2), shop2;
  fittings.parts = basic(extra2, { side: T75.DoubleSide, alphaTest: 0.46 });
  let card = cards(), brass13 = 12819034, ebony = 3153943, bench, windows2 = [];
  function fit(b2, i, x, y, w2, h4, frame4, across2) {
    let lo = y - h4 * 0.5, deep = roomDepth(i), inner2 = deep ? w2 - 0.025 : Math.min(w2 - 0.025, 1.6 * h4), aw = inner2 * 0.5, crop = Math.max(0, 0.5 * (1 - inner2 / h4 / 1.25)), at = new T75.Vector3(x, y, 0.033).applyMatrix4(b2.basis), photo = i === 0 ? null : displays2.place(i === 16 ? 0 : i, at);
    if (i === 0)
      inside(b2, i, x, y, w2, h4, lab, optics.room), shop2 = [b2.basis.clone(), x, lo, w2, kit2, across2, compact];
    else if (i === 1) {
      inside(b2, i, x, y, w2, h4, displays2.place(14, at));
      let display = new Batch(b2.flat, 6.93);
      display.basis = b2.basis, windows2.push([display, "Silk & millinery"]), dress(display, x, lo, photo, fittings), finery(display, x, lo, fittings);
    } else if (i === 9) {
      inside(b2, i, x, y, w2, h4, displays2.place(15, at));
      let display = new Batch(b2.flat, 5.57);
      display.basis = b2.basis, windows2.push([display, "The ring counter"]), bench = workshop(display, x, lo, w2, h4, photo, fittings);
    } else deep ? inside(b2, i, x, y, w2, h4, photo) : (b2.box(x, y, 0.024, w2, h4, 0.012, ebony), b2.plane(x, y, 0.033, inner2, h4, 16449535, photo, null, [crop, 0, 1 - 2 * crop, 1]));
    for (let s of [-1, 1]) {
      let u = x + s * aw;
      if (w2 > inner2 + 0.05) {
        let gap = (w2 - inner2) * 0.5;
        for (let j = 0; j < 9; j++) {
          let c = [3220251, 4272423, 3811872, 5584425][j % 4];
          b2.box(u + s * gap * (j + 0.5) / 9, y, 0.055, gap / 9, h4, 0.044, c);
        }
        b2.box(u + s * gap * 0.78, y, 0.095, 0.029, h4, 0.024, brass13);
      }
      b2.box(u, y, 0.259 * 0.51, 0.06, h4 + 0.08, 0.259, frame4), b2.box(u, y, 0.259 + 8e-3, 0.028, h4 + 0.05, 0.019, brass13), b2.box(x, y + s * h4 * 0.5, 0.259 * 0.53, w2 + 0.05, 0.064, 0.259, frame4), b2.box(x, y + s * (h4 * 0.5 - 0.04), 0.259, w2, 0.017, 0.031, brass13), b2.box(x, y + s * (h4 * 0.5 - 0.021), 0.141, w2, 0.013, 0.21, ebony);
    }
    if (b2.box(x, lo - 0.04, 0.199, w2 + 0.11, 0.086, 0.411, frame4), b2.box(x, lo - 0.069, 0.399, w2 + 0.126, 0.017, 0.023, brass13), i === 16) return 0.259 - 0.031;
    let cx = x + aw * (i === 9 ? 0.314 : i % 2 ? 0.63 : -0.61), cy = lo + 0.176, cw = Math.min(0.568, inner2 * 0.269), ch = cw * 0.333;
    return b2.box(cx, lo + 0.046, 0.164, cw * 0.5, 0.048, 0.1, ebony), b2.box(cx, cy - 0.09, 0.164, 0.02, 0.149, 0.021, brass13), b2.box(cx, cy, 0.164, cw + 0.024, ch + 0.024, 0.025, brass13), b2.plane(cx, cy, 0.18, cw, ch, 16775919, card, null, [2e-3 + 0.5 * (i % 2), 1 - (1 + Math.floor(i / 2)) / 7 + 1e-3, 0.496, 1 / 7 - 2e-3]), 0.259 - 0.031;
  }
  return { fit, ...displays2, shop: (scene) => cameraStand(scene, ...shop2), mount: (root) => {
    for (let [display, name] of windows2) display.flush(root).name = name;
    return bench(root);
  } };
}

// breakfast.js
import * as T87 from "three";

// diner-clock.js
import * as T76 from "three";
var pi8 = Math.PI;
function dial2(g, w2, h4) {
  g.translate(w2 / 2, h4 / 2);
  let radial2 = g.createRadialGradient(-21, -31, 56, 0, 0, w2 * 0.515);
  for (let [u, c] of [[0, "#f6ecd5"], [0.77, "#e1d3b6"], [0.93, "#c1ae86"], [1, "#685437"]]) radial2.addColorStop(u, c);
  g.fillStyle = radial2, g.fillRect(-w2 / 2, -h4 / 2, w2, h4), g.strokeStyle = "#634632", g.lineWidth = 1.3;
  for (let r2 of [205, 215, 251])
    g.beginPath(), g.arc(0, 0, r2, 0, pi8 * 2), g.stroke();
  g.textAlign = "center", g.textBaseline = "middle", g.fillStyle = "#2c221c";
  for (let i = 0; i < 60; i++) {
    let a2 = pi8 * i / 30;
    g.save(), g.rotate(a2), g.fillRect(i % 5 ? -1 : -3, -240, i % 5 ? 2 : 6, i % 5 ? 14 : 23), g.restore(), i % 5 === 0 && (g.font = "79px Block", g.fillText(String(i / 5 || 12), Math.sin(a2) * 164, -Math.cos(a2) * 164, 80));
  }
  g.font = "27px Caslon", g.fillText("MARKET", 0, -68, 98), g.font = "17px Block", g.fillText("E L E C T R I C", 0, 78);
}
function dinerClock(b2, x, y, k) {
  let casework3 = [
    [0.119, 0],
    [0.12, 0.024],
    [0.116, 0.034],
    [0.111, 0.038],
    [0.109, 0.044],
    [0.103, 0.046],
    [0.098, 0.043],
    [0.096, 0.035],
    [0.096, 0.032],
    [0.09, 0.024],
    [0.08, 0.024]
  ];
  b2.add(
    new T76.LatheGeometry(casework3.map((p2) => new T76.Vector2(...p2)), 48),
    x,
    y,
    -1.806,
    1,
    1,
    1,
    13150345,
    k.nickel,
    [pi8 * 0.5, 0, 0]
  );
  let clock = basic(label("diner", 512, 512, dial2)), time = { value: new T76.Vector3() };
  return clock.onBeforeCompile = (s) => {
    s.uniforms.facing = time, s.fragmentShader = `
   uniform vec3 facing;
   float arm(vec2 p,float a,float len,float width,float tail,float w){
    vec2 q=vec2(cos(a),-sin(a));
    vec2 u=vec2(dot(p,q),dot(p,vec2(-q.y,q.x)));
    return 1.-smoothstep(.0,w,max(abs(u.x)-width*(1.-.24*u.y),max(u.y-len,-tail-u.y)));
   }
  ` + s.fragmentShader.replace("#include <opaque_fragment>", `
   vec2 p=(vMapUv-.5)*2.;
   float w=clamp(fwidth(p.x)+fwidth(p.y),.009,.039);
   float a=arm(p,facing.x,.56,.035,.138,w),b=arm(p,facing.y,.83,.023,.164,w);
   outgoingLight=mix(outgoingLight,vec3(.031,.022,.009),max(a,b));
   outgoingLight=mix(outgoingLight,vec3(.36,.037,.013),arm(p,facing.z,.93,.008,.183,w));
   outgoingLight=mix(vec3(.12,.058,.025),outgoingLight,smoothstep(.028,.046,length(p)));
   #include <opaque_fragment>`);
  }, b2.add(new T76.CircleGeometry(0.097, 52), x, y, -1.806 + 0.0324, 1, 1, 1, 15525854, clock), (age) => {
    let sec = 32663 + age;
    time.value.set(sec * 2 * pi8 / 43200, sec * 2 * pi8 / 3600, Math.floor(sec) * pi8 / 30);
  };
}

// backbar.js
import * as T80 from "three";

// crockery.js
import * as T77 from "three";
var china = 16446945, trim2 = 1921089;
function matte(g, w2, h4) {
  let r2 = random(447), fall = g.createLinearGradient(0, 0, w2 * 0.08, h4);
  for (let [i, c] of [[0, "#725043"], [0.16, "#ab8664"], [0.62, "#dcc69f"], [1, "#d8c6a8"]]) fall.addColorStop(i, c);
  g.fillStyle = fall, g.fillRect(0, 0, w2, h4);
  for (let i = 0; i < 26019; i++)
    g.fillStyle = r2() < 0.401 ? "#592c101b" : "#ffffff16", g.fillRect(w2 * r2(), h4 * r2(), r2() * 0.6 + 0.5, r2() * 1.4 + 0.6);
  let edge4 = (x, z, dx, dz, d2) => {
    g.save(), g.translate((x - 1.432) * w2 / 1.826, (1.778 + z) * h4 / 1.78), g.scale(dx * w2 / 1.826, dz * h4 / 1.78);
    let s = g.createRadialGradient(0, 0, 0.09, 0, 0, 1);
    s.addColorStop(0, "rgba(24,12,7," + d2 + ")"), s.addColorStop(0.42, "rgba(46,23,9," + d2 * 0.7 + ")"), s.addColorStop(1, "#1a120900"), g.fillStyle = s, g.fillRect(-1, -1, 2, 2), g.restore();
  };
  edge4(1.85, -0.799, 0.284, 0.261, 0.957), edge4(2.04, -1.246, 0.359, 0.629, 0.671), edge4(1.596, -0.856, 0.109, 0.168, 0.751);
  for (let [x, z] of [[1.689, -0.361], [1.93, -0.267], [2.051, -0.356]])
    edge4(x, z, 0.125, 0.129, 0.973), edge4(x + 0.048, z - 0.098, 0.092, 0.169, 0.501);
}
var pot = new T77.LatheGeometry([
  [0.055, 0],
  [0.056, 2e-3],
  [0.055, 8e-3],
  [0.054, 0.013],
  [0.046, 0.072],
  [0.045, 0.079],
  [0.04, 0.083],
  [0.039, 0.086],
  [0.038, 0.092],
  [0.034, 0.092],
  [0.032, 0.089],
  [0, 0.087]
].map((a2) => new T77.Vector2(...a2)), 26), band3 = new T77.LatheGeometry([[0.0549, 9e-3], [0.0546, 0.013], [0.0542, 0.0141]].map((a2) => new T77.Vector2(...a2)), 26), ear = new T77.TubeGeometry(new T77.CatmullRomCurve3([
  [0.045, 0.068],
  [0.071, 0.055],
  [0.086, 0.032],
  [0.081, 0.019],
  [0.049, 0.018]
].map(([x, y]) => new T77.Vector3(x, y, 0))), 12, 7e-3, 6, !1), dish2 = new T77.LatheGeometry([
  [0.043, 0],
  [0.068, 3e-3],
  [0.087, 0.011],
  [0.096, 0.015],
  [0.094, 0.018],
  [0.089, 0.018],
  [0.073, 0.013],
  [0.048, 6e-3],
  [0, 5e-3]
].map((a2) => new T77.Vector2(...a2)), 32), stripe = new T77.LatheGeometry([[0.088, 0.0182], [0.085, 0.0175]].map((a2) => new T77.Vector2(...a2)), 32);
function crockery(b2, k) {
  b2.plane(2.345, 0.1852, -0.888, 1.826, 1.78, 16777215, basic(label("diner", 512, 512, matte)), [-Math.PI * 0.5, 0, 0]);
  let y = 0.1855;
  for (let i = 0; i < 5; i++) {
    let x = 1.689 + 5e-3 * Math.sin(i * 3.86), z = -0.361 - 5e-3 * Math.cos(i * 2.71);
    b2.add(dish2, x, y, z, 1, 1, 1, china, k.glass), b2.add(stripe, x, y, z, 1, 1, 1, trim2, k.glass), y += 0.0117;
  }
  for (let [x, h4, z, a2] of [[1.69, y - 6e-3, -0.361, -1.24], [1.93, 0.1855, -0.267, -1.13], [2.051, 0.1855, -0.356, 0.26]])
    for (let m of [pot, ear, band3]) b2.add(m, x, h4, z, 1, 1, 1, m === band3 ? trim2 : china, k.glass, [0, a2, 0]);
}

// last-morning.js
function board2(g, w2, h4) {
  let r2 = random(46), sky = g.createLinearGradient(0, 0, w2 * 0.81, h4);
  sky.addColorStop(0, "#345451"), sky.addColorStop(0.45, "#253c35"), sky.addColorStop(1, "#192923"), g.fillStyle = sky, g.fillRect(0, 0, w2, h4), g.textAlign = "center", g.lineCap = "round", g.fillStyle = "#e3f4e809", g.font = "93px Hand", g.fillText("Ice cream", 264, 211), g.fillText("Lunch", 582, 301);
  for (let i = 0; i < 244; i++) {
    let x = r2() * w2, y = r2() * h4;
    g.strokeStyle = r2() < 0.5 ? "#deedde05" : "#1a151307", g.lineWidth = 2 + r2() * 22, g.beginPath(), g.moveTo(x, y), g.quadraticCurveTo(x + 76 * r2(), y - 47 * r2(), x + 55 + r2() * 112, y + 31 * r2()), g.stroke();
  }
  let white3 = "#f7f1dc", peach = "#f2b77d";
  function chalk(s, x, y, sz, max3, c, rot2 = 0, face2 = "Hand") {
    g.save(), g.translate(x, y), g.rotate(rot2), g.fillStyle = c, g.font = sz + "px " + face2, g.globalAlpha = 0.76, g.fillText(s, 0, 0, max3), g.globalAlpha = 0.56, g.fillText(s, 1, -1, max3), g.restore();
  }
  function stroke(x, y, x1, y1, c, thick = 2) {
    g.strokeStyle = c, g.lineWidth = thick, g.beginPath(), g.moveTo(x, y), g.quadraticCurveTo(x * 0.57 + x1 * 0.43, y + 1.23 * r2(), x1, y1), g.stroke();
  }
  chalk("TUESDAY   •   JUNE 18", 448, 74, 44, 428, peach, 0, "Block");
  for (let x of [64, 647]) for (let y of [51, 57]) stroke(x, y, x + 182, y + 0.47, peach);
  chalk("Coffee", 225, 182, 78, 254, white3, -0.029), chalk("Cherry pie", 276, 271, 77, 354, white3, 0.014);
  for (let j of [0, 1]) {
    let y = 175 + 88 * j;
    for (let x = j ? 480 : 373; x < 621; x += 21) stroke(x, y + r2() * 3, x + 5, y, white3, 3.5);
    chalk(j ? "10¢" : "5¢", 704, y + 10, 83, 145, white3, j ? 0.028 : -0.023);
  }
  stroke(91, 315, 821, 314, peach, 3.1), chalk("Our last morning.", 448, 383, 61, 603, peach, 0.018), chalk("Thank you, Market Street.", 448, 463, 67, 796, white3, -8e-3);
  let pixel = g.getImageData(0, 0, w2, h4);
  for (let i = 0; i < pixel.data.length; i += 4) {
    let v = (r2() - 0.5) * 15, k = 1 - r2() ** 9 * 0.453;
    for (let j = 0; j < 3; j++) pixel.data[i + j] = k * pixel.data[i + j] + v;
  }
  g.putImageData(pixel, 0, 0);
}
function slate(b2, k) {
  b2.box(-2.277, 0.67, -0.862, 0.058, 0.897, 1.674, 4597015), b2.box(-2.277 + 0.031, 0.67, -0.862, 0.011, 0.85, 1.541, 12747591, k.glass), b2.plane(-2.277 + 0.038, 0.67, -0.862, 1.506, 0.838, 16771803, basic(label("diner", 896, 496, board2)), [0, Math.PI / 2, 0]);
  for (let s of [-1, 1])
    b2.box(-2.277 + 0.049, 0.67 + 0.435 * s, -0.862, 0.044, 0.028, 1.627, 6170898), b2.box(-2.277 + 0.049, 0.67, -0.862 + 0.798 * s, 0.044, 0.845, 0.043, 6565398);
  b2.box(-2.277 + 0.057, 0.67 - 0.44, -0.862, 0.116, 0.016, 1.53, 7751210), b2.rod([-2.277 + 0.079, 0.67 - 0.423, -0.862 + 0.46], [-2.277 + 0.086, 0.67 - 0.423, -0.862 + 0.54], 8e-3, 16375213), b2.rod([-2.277 + 0.088, 0.67 - 0.424, -0.862 + 0.33], [-2.277 + 0.079, 0.67 - 0.424, -0.862 + 0.372], 8e-3, 16775404), b2.box(-2.277 + 0.077, 0.67 - 0.411, -0.862 - 0.428, 0.054, 0.042, 0.124, 2824209);
}

// nickel.js
import * as T78 from "three";
function nickel2(cupboard, street2) {
  let m = new T78.MeshPhongMaterial({ map: cupboard, vertexColors: !0, shininess: 93, specular: 6506805 });
  return m.onBeforeCompile = (s) => {
    s.uniforms.west = { value: street2 }, s.fragmentShader = `uniform sampler2D west;
` + s.fragmentShader.replace("#include <map_fragment>", "").replace("#include <opaque_fragment>", `
    vec3 q=(vec4(vViewPosition,0.)*viewMatrix).xyz;
    vec3 v=normalize(q);
    q=cameraPosition-q;
    vec3 n=normalize((vec4(normal,0.)*viewMatrix).xyz);
    vec3 r=reflect(-v,n);
    float az=atan(r.x,r.z+.00001)/6.28318;
    float brush=.5+.5*sin(2311.*q.y+cos(172.*q.x+q.z*23.));
    brush=mix(brush,.5,smoothstep(.001,.005,fwidth(q.y)));
    float pitch=r.y+.048*(q.y-1.725)+.002*(brush-.5);
    float angle=abs(fract(az+.084)*2.-1.);
    vec2 rack=vec2(angle,.412+pitch*1.41);
    vec3 faces=texture2D(map,clamp(rack,.005,.994)).rgb;
    float dark=smoothstep(.19,.26,r.x);
    vec3 metal=faces*vec3(.87,.908,.994)*(.65+.48*dark);
    float pane=(1.-smoothstep(.774,.873,abs(r.z)))*smoothstep(.09,.33,-r.x);
    float dist=(11.45+q.x)/max(.13,-r.x);
    vec2 seen=q.zy+dist*vec2(r.z,pitch);
    vec2 uvWest=vec2((16.-seen.x)/112.,seen.y/24.);
    vec3 stone=texture2D(west,vec2(clamp(uvWest.x,.01,.99),.5*clamp(uvWest.y,.004,.996))).rgb;
    vec3 sky=mix(vec3(.89,.838,.68),vec3(.31,.58,.88),smoothstep(.151,.88,pitch));
    vec3 outside=mix(stone+.092,sky,smoothstep(.33,.64,pitch));
    float mullion=smoothstep(.006,.041,abs(fract(2.694*r.z+.63)-.5));
    outside=mix(vec3(.038,.029,.022),outside,mullion);
    metal=mix(metal,outside*1.32,pane*smoothstep(-.33,-.21,pitch));
    float band=.014*sin(3.*az);
    metal=mix(metal,vec3(.249,.028,.016),smoothstep(-.156,-.014,-pitch-.178)*
      (1.-smoothstep(.193,.28,-pitch))*smoothstep(-.164,.16,-r.z));
    metal=mix(metal,vec3(.226,.187,.139),smoothstep(.326+band,.739+band,-pitch));
    metal+=vec3(.312,.388,.501)*(.049+.741*pow(1.-max(.0,dot(v,n)),3.14));
    float overhead=pow(max(.0,dot(r,normalize(vec3(.36,.56,.42)))),59.);
    float sun=pow(max(.0,dot(r,normalize(vec3(-.521,.369,-.332)))),116.);
    metal+=vec3(1.,.831,.526)*overhead*2.31+vec3(1.,.94,.79)*sun*2.1;
    metal*=.864+.17*brush;
    outgoingLight=.118*outgoingLight+diffuseColor.rgb*(.85*metal+.009);
    #include <opaque_fragment>`);
  }, m;
}

// lunchroom.js
import * as T79 from "three";
var PI17 = Math.PI, cut2 = (x, y, w2, h4) => [x / 1536, 1 - (y + h4) / 1536, w2 / 1536, h4 / 1536], sample2 = {
  leather: cut2(8, 8, 752, 752),
  china: cut2(776, 8, 752, 752),
  slip: cut2(8, 776, 752, 752),
  sign: cut2(776, 776, 416, 416),
  price: cut2(1208, 776, 320, 416),
  cloth: cut2(776, 1208, 427, 320),
  steel: cut2(1219, 1208, 309, 320)
};
function counterwares(map) {
  return {
    ink: basic(map),
    metal: dish(3.27, 0.077, map),
    vinyl: dish(0.727, 0.056, map),
    ivory: dish(0.975, 0.029, map),
    chrome: dish(3.46, 0.068),
    brass: dish(1.88, 0.08)
  };
}
function loop(w2, d2, r2, m = 6) {
  let path = [];
  for (let j = 0; j < 4; j++) {
    let x = (j === 0 || j === 3 ? 1 : -1) * (w2 / 2 - r2), z = (j <= 1 ? 1 : -1) * (d2 / 2 - r2);
    for (let i = 0; i <= m; i++) {
      let a2 = (i / m + j) * PI17 * 0.5;
      path.push([x, z, Math.cos(a2), Math.sin(a2)]);
    }
  }
  return path.push(path[0]), path;
}
function relief(g, dye) {
  return g.setAttribute("dye", new T79.Float32BufferAttribute(dye, 1)), g.computeVertexNormals(), g;
}
function moulding(w2, d2, r2, sections, m = 6, cover = 0) {
  let rim7 = loop(w2, d2, r2, m), n = rim7.length - 1, g = new T79.PlaneGeometry(1, 1, n, sections.length - 1), tone = [], { position: p2, uv } = g.attributes, j = 0;
  for (let [y, inset, s, l = 0, shrink = 1] of sections) {
    let turn7 = r2 - inset;
    for (let [cx, cz, a2, b2] of rim7) {
      let u = (cx + turn7 * a2) * shrink, v = (cz + turn7 * b2) * shrink, lift = 0, t = 1;
      if (cover) {
        let fold3 = Math.sin(131 * u + 89 * v) * Math.sin(u * 74 - v * 53);
        lift = l * fold3, t += l * 65 * fold3 + 0.12 * u + cover * 0.03 * Math.sin(v * 13);
        let sag = Math.min(1, (u * u / (w2 * w2) + v * v / (d2 * d2)) * 3);
        lift -= y * 0.139 * (1 - sag), t -= 0.101 * (1 - sag);
      }
      p2.setXYZ(j, u, y + lift, v), cover && uv.setXY(j, 0.5 + 0.95 * u / w2, 0.5 + 0.95 * v / d2), tone.push(t * s), j++;
    }
  }
  relief(g, tone);
  let normal3 = g.attributes.normal, blend = new T79.Vector3();
  for (let i = 0; i < p2.count; i += n + 1) {
    blend.fromBufferAttribute(normal3, i).add(new T79.Vector3().fromBufferAttribute(normal3, i + n)).normalize();
    for (let k of [i, i + n]) normal3.setXYZ(k, blend.x, blend.y, blend.z);
  }
  if (cover) for (let j2 = 0; j2 < p2.count; j2++) {
    let stripe2 = Math.floor(j2 / (n + 1));
    if (stripe2 < 17) continue;
    let h4 = T79.MathUtils.smoothstep(stripe2, 16, 20), v = new T79.Vector3(p2.getX(j2) * 0.189, 1, p2.getZ(j2) * 0.142);
    v.y -= 14e-4 * Math.sin(p2.getX(j2) * 37), blend.fromBufferAttribute(normal3, j2).lerp(v, h4).normalize(), normal3.setXYZ(j2, blend.x, blend.y, blend.z);
  }
  return g;
}
var body = [
  [-0.049, 0.043, 0.35, 0, 0],
  [-0.047, 0.03, 0.44],
  [-0.043, 0.016, 0.66],
  [-0.036, 9e-3, 0.69],
  [-0.031, 6e-3, 0.43],
  [-0.03, 3e-3, 1.13],
  [-0.028, 3e-3, 1.31],
  [-0.026, 6e-3, 0.39],
  [-0.014, 3e-3, 0.73],
  [0, 0, 0.84],
  [0.016, 3e-3, 0.88],
  [0.027, 8e-3, 0.64],
  [0.029, 8e-3, 0.37],
  [0.029, 5e-3, 1.14],
  [0.032, 5e-3, 0.94],
  [0.032, 0.01, 0.53],
  [0.038, 0.016, 0.82, 12e-4],
  [0.046, 0.026, 1.07, 14e-4],
  [0.051, 0.04, 1.12, 8e-4],
  [0.055, 0.051, 1, 61e-5, 0.89],
  [0.056, 0.053, 1.01, 0, 0.72],
  [0.063, 0.053, 1, 0, 0.45],
  [0.062, 0.053, 0.98, 0, 0.22],
  [0.06, 0.053, 0.94, 0, 0]
], ball = new T79.SphereGeometry(1, 10, 6), polish = 16052193, brass11 = 12751689;
function bend(b2, c, m, r2, arr, n = 20) {
  let path = new T79.CatmullRomCurve3(arr.map((p2) => new T79.Vector3(...p2)));
  b2.add(new T79.TubeGeometry(path, n, r2, 8, !1), 0, 0, 0, 1, 1, 1, c, m);
}
var seat = moulding(0.493, 0.73, 0.071, body, 7, -1), back2 = moulding(0.598, 0.761, 0.076, body, 8, 1);
function chair(b2, k, s) {
  let x = 0.958 * s, z = -0.271, deck = -0.355, hue = s > 0 ? 16511983 : 16048596;
  b2.add(seat, x, deck, z, 1, 1, 1, hue, k.vinyl, null, sample2.leather), b2.add(back2, s * 1.164, 0.042, z, 1, 1, 1, hue, k.vinyl, [0, 0, s * 1.489], sample2.leather), b2.box(x, deck - 0.054, z, 0.428, 0.026, 0.623, 5250579);
  for (let t of [-1, 1]) {
    let c = z + 0.265 * t, foot2 = z + 0.287 * t;
    bend(b2, polish, k.chrome, 0.016, [
      [s * 0.731, -0.761, foot2],
      [s * 0.753, -0.482, c],
      [s * 0.773, -0.441, c],
      [s * 0.828, -0.422, c],
      [s * 1.107, -0.422, c],
      [s * 1.132, -0.438, c],
      [s * 1.141, -0.485, c],
      [s * 1.182, -0.761, foot2]
    ]);
    for (let p2 of [0.731, 1.182])
      b2.rod([p2 * s, -0.749, foot2], [p2 * s, -0.77, foot2], 0.0178, 2693400), b2.add(ball, p2 * s, -0.769, foot2, 0.018, 6e-3, 0.018, 4466975);
    b2.rod([s * 0.743, -0.57, c + t * 8e-3], [s * 1.156, -0.57, c + t * 8e-3], 0.012, polish, k.chrome), bend(b2, 15590871, k.chrome, 0.014, [
      [s * 1.081, -0.432, c],
      [s * 1.17, -0.415, c],
      [s * 1.19, -0.36, c],
      [s * 1.208, -0.039, c],
      [s * 1.225, 0.133, c],
      [s * 1.225, 0.25, c]
    ]);
    for (let y of [-0.154, 0.226]) {
      let u = s * (1.231 + y * 0.083);
      b2.rod([s * 1.163, y, c], [u, y, c], 9e-3, brass11, k.brass), b2.add(ball, u, y, c, 4e-3, 0.012, 0.012, brass11, k.brass), b2.rod([u + 3e-3 * s, y - 7e-3, c - 4e-3], [u + 3e-3 * s, y + 7e-3, c + 4e-3], 1e-3, 3153943);
    }
    for (let y of [-0.596, -0.457]) {
      let u = s * (1.098 - y * 0.11);
      t === -1 && b2.rod([u, y, z - 0.27], [u, y, z + 0.27], 0.012, polish, k.chrome);
    }
  }
  let cap = s * 1.213;
  bend(b2, polish, k.chrome, 9e-3, [
    [s * 1.237, 0.195, z - 0.265],
    [s * 1.22, 0.286, z - 0.265],
    [cap, 0.319, z - 0.29],
    [s * 1.199, 0.331, z - 0.259],
    [s * 1.196, 0.332, z],
    [s * 1.199, 0.331, z + 0.259],
    [cap, 0.319, z + 0.29],
    [s * 1.22, 0.286, z + 0.265],
    [s * 1.237, 0.195, z + 0.265]
  ], 35);
}
var rim5 = moulding(1.52, 0.748, 0.05, [
  [-0.055, 0.018, 0.48],
  [-0.055, 4e-3, 0.67],
  [-0.053, 2e-3, 0.84],
  [-0.05, 0, 0.9],
  [-0.047, 4e-3, 0.48],
  [-0.042, 5e-3, 0.33],
  [-0.041, 3e-3, 1.316],
  [-0.037, 1e-3, 0.82],
  [-0.034, 3e-3, 0.42],
  [-0.033, 4e-3, 0.31],
  [-0.031, 4e-3, 0.3],
  [-0.029, 1e-3, 1.16],
  [-0.025, 1e-3, 0.89],
  [-0.021, 4e-3, 0.51],
  [-0.017, 4e-3, 0.46],
  [-0.014, 1e-3, 1.26],
  [-0.012, 1e-3, 0.84],
  [-0.01, 3e-3, 0.84],
  [-7e-3, 3e-3, 0.47],
  [-6e-3, 1e-3, 1.17],
  [-2e-3, 3e-3, 1.07],
  [0, 7e-3, 0.94],
  [-2e-4, 0.012, 0.73]
], 7);
function inlay() {
  let corners2 = loop(1.503, 0.731, 0.042, 7), pos3 = [0, 0, 0], uv = [0.5, 0.5], ix = [];
  for (let i = 0; i < corners2.length; i++) {
    let [a2, b2, dx, dz] = corners2[i], x = a2 + dx * 0.042, z = b2 + dz * 0.042;
    pos3.push(x, 0, z), uv.push(0.5 + x / 1.52, 0.5 - z / 0.748), i && ix.push(0, i + 1, i);
  }
  let g = new T79.BufferGeometry();
  return g.setAttribute("position", new T79.Float32BufferAttribute(pos3, 3)), g.setAttribute("uv", new T79.Float32BufferAttribute(uv, 2)), g.setIndex(ix), g.computeVertexNormals(), g;
}
var top3 = inlay();
function column(b2, k, x, z) {
  let base2 = [
    [0.183, -0.775],
    [0.183, -0.763],
    [0.172, -0.758],
    [0.153, -0.758],
    [0.149, -0.751],
    [0.096, -0.738],
    [0.073, -0.729],
    [0.068, -0.712],
    [0.067, -0.698],
    [0.054, -0.695],
    [0.046, -0.671],
    [0.046, -0.152],
    [0.053, -0.14],
    [0.062, -0.138],
    [0.062, -0.125],
    [0.152, -0.075],
    [0.152, -0.05]
  ], lathe2 = new T79.LatheGeometry(base2.map((a2) => new T79.Vector2(...a2)), 28);
  b2.add(lathe2, x, 0, z, 1, 1, 1, 15591387, k.chrome);
  for (let j = 0; j < 6; j++) {
    let a2 = j * PI17 / 3;
    b2.add(ball, x + 0.128 * Math.sin(a2), -0.746, z + 0.128 * Math.cos(a2), 8e-3, 7e-3, 8e-3, 3813419, k.chrome);
  }
}
function table2(b2, k, m, formica) {
  b2.box(0, -0.036, -0.267, 1.443, 0.033, 0.694, 4334875), b2.add(rim5, 0, 0, -0.267, 1, 1, 1, polish, k.metal, null, sample2.steel), b2.add(top3, 0, 0, -0.267, 1, 1, 1, 16777215, m.formica, null, formica), column(b2, k, -0.378, -0.267), column(b2, k, 0.378, -0.267);
}
function tile4(ctx, w2, h4) {
  let r2 = random(674);
  ctx.fillStyle = "#392922", ctx.fillRect(0, 0, w2, h4);
  for (let i = 0; i < 12; i++) for (let j = 0; j < 5; j++) {
    let u = 64 * i, v = 64 * j;
    ctx.fillStyle = (i + j) % 2 ? "#baad94" : "#452f25", ctx.fillRect(u + 1, v + 1, 63, 63), ctx.fillStyle = "#ffffff25", ctx.fillRect(u + 2, v + 2, 62, 1);
    for (let k = 0; k < 162; k++)
      ctx.fillStyle = r2() < 0.5 ? "#eeddc216" : "#32120719", ctx.fillRect(u + 2 + r2() * 57, v + 2 + r2() * 61, r2() * 5, 0.51 + r2());
  }
  let shadow = (x, z, w3, d2, a2) => {
    ctx.save(), ctx.translate((1.932 + x) * 192, (z + 1.54) * 192), ctx.scale(w3 * 192, d2 * 192);
    let f = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    f.addColorStop(0, "rgba(28,12,8," + a2 + ")"), f.addColorStop(1, "#160b0700"), ctx.fillStyle = f, ctx.fillRect(-1, -1, 2, 2), ctx.restore();
  };
  shadow(0.14, -0.65, 1.662, 1.014, 0.87);
  for (let s of [-1, 1]) {
    shadow(0.378 * s, -0.267, 0.32, 0.31, 0.95), shadow(0.979 * s, -0.31, 0.61, 0.582, 0.74);
    for (let z of [0.016, -0.558])
      for (let u of [0.731, 1.182]) shadow(u * s, z, 0.126, 0.142, 0.97);
  }
}
function floor(b2, k) {
  b2.box(0.068, -0.912, -0.7065, 4, 0.272, 1.667, 4203804), b2.plane(0.068, -0.775, -0.7065, 4, 1.667, 15391164, basic(label("diner", 768, 320, tile4)), [-PI17 / 2, 0, 0]);
  for (let [y, c] of [[-0.802, 10057812], [-0.88, 6899239], [-0.996, 3416344]])
    b2.box(0.068, y, 0.129, 4, 0.021, 6e-3, c), b2.box(0.068, y, -1.54, 4, 0.021, 6e-3, c);
  b2.box(0.596, -0.475, 0.117, 5.912, 0.774, 0.036, 7677210), b2.box(0.596, -0.107, 0.075, 5.915, 0.079, 0.096, 7742748), b2.box(0.596, -0.072, 0.095, 5.915, 0.018, 0.161, 13676155, k.chrome), b2.box(0.596, -0.09, 0.022, 5.915, 0.011, 0.028, 3941146);
  for (let j = -5; j < 10; j++) {
    let x = 0.391 * j;
    b2.box(x, -0.432, 0.086, 0.381, 0.608, 0.034, 6430226), b2.box(x, -0.432, 0.071, 0.337, 0.575, 0.011, 4200723), b2.box(x, -0.432, 0.067, 0.328, 0.56, 0.014, 6890775);
  }
}
function setting2(b2, k, m, formica) {
  let origin = b2.basis;
  b2.basis = origin.clone().multiply(new T79.Matrix4().makeTranslation(-1.12, 1.098, 0)), floor(b2, k), table2(b2, k, m, formica);
  for (let side3 of [-1, 1]) chair(b2, k, side3);
  b2.basis = origin;
}

// backbar.js
var sphere = new T80.SphereGeometry(1, 12, 7), pi9 = Math.PI, silver4 = 15395557, copper2 = 14259528, black3 = 1773836;
function lathe(b2, x, y, z, points2, c, m, n = 28, cut3) {
  let g = new T80.LatheGeometry(points2.map((p2) => new T80.Vector2(...p2)), n);
  b2.add(g, x, y, z, 1, 1, 1, c, m, null, cut3);
}
function urn(b2, k) {
  let m = k.nickel;
  lathe(b2, 0, 0, 0, [
    [0.161, 0],
    [0.168, 3e-3],
    [0.171, 9e-3],
    [0.171, 0.018],
    [0.166, 0.021],
    [0.144, 0.021],
    [0.132, 0.031],
    [0.121, 0.066],
    [0.126, 0.093],
    [0.145, 0.109],
    [0.15, 0.114],
    [0.152, 0.119],
    [0.155, 0.124],
    [0.155, 0.129],
    [0.151, 0.131],
    [0.149, 0.137],
    [0.149, 0.139],
    [0.152, 0.142],
    [0.149, 0.284],
    [0.147, 0.467],
    [0.148, 0.488],
    [0.153, 0.504],
    [0.154, 0.518],
    [0.154, 0.522],
    [0.151, 0.524],
    [0.151, 0.542],
    [0.143, 0.549],
    [0, 0.549]
  ], silver4, m, 48), lathe(b2, 0, 0.544, 0, [
    [0.14, 0],
    [0.156, 4e-3],
    [0.157, 8e-3],
    [0.156, 0.013],
    [0.147, 0.014],
    [0.144, 0.018],
    [0.117, 0.026],
    [0.113, 0.029],
    [0.11, 0.032],
    [0.11, 0.036],
    [0.086, 0.038],
    [0.061, 0.045],
    [0.031, 0.048],
    [0.024, 0.05],
    [0, 0.051]
  ], 16776696, m, 48), lathe(b2, 0, 0.592, 0, [[0.028, 0], [0.026, 7e-3], [0.013, 9e-3], [0.012, 0.024], [0.018, 0.03]], copper2, k.brass), b2.add(sphere, 0, 0.632, 0, 0.03, 0.019, 0.03, black3, k.chrome);
  for (let sign of [-1, 1]) {
    for (let it of [-1, 1])
      b2.rod([sign * 0.132, 0.457, 0.054 * it], [sign * 0.193, 0.474, 0.067 * it], 7e-3, silver4, m), b2.add(sphere, sign * 0.139, 0.457, 0.052 * it, 6e-3, 0.015, 0.016, copper2, k.brass);
    b2.rod([sign * 0.192, 0.474, -0.072], [sign * 0.192, 0.474, 0.072], 98e-4, black3, k.chrome, 12), b2.rod([sign * 0.188, 0.472, -0.054], [sign * 0.188, 0.472, 0.054], 0.0132, black3, k.chrome, 12);
    for (let t of [-1, 1]) b2.add(sphere, sign * 0.192, 0.474, 0.073 * t, 0.011, 0.01, 0.014, copper2, m);
  }
  for (let y of [0.164, 0.461])
    b2.rod([-0.09, y, 0.1], [-0.125, y, 0.142], 0.016, copper2, k.brass, 8), b2.add(sphere, -0.123, y, 0.141, 0.017, 0.014, 0.018, silver4, k.chrome);
  b2.rod([-0.122, 0.166, 0.142], [-0.122, 0.461, 0.142], 9e-3, 14142388, m), b2.rod([-0.124, 0.17, 0.145], [-0.124, 0.428, 0.145], 7e-3, 5250061, k.chrome), b2.rod([-0.128, 0.177, 0.152], [-0.128, 0.452, 0.152], 12e-4, 16772037, m);
  for (let j = 0; j < 25; j++) {
    let y = 0.184 + j * 0.0107;
    b2.rod([-0.124, y, 0.151], [-0.122 + (j % 4 ? 4e-3 : 9e-3), y, 0.151], 6e-4, 14073221);
  }
  for (let x of [-0.053, 0.052]) b2.rod([x, 0.162, 0.101], [x, 0.174, 0.148], 9e-3, copper2, k.brass);
  b2.rod([0, 0.162, 0.123], [0, 0.162, 0.232], 0.019, silver4, m, 16), b2.rod([0, 0.162, 0.167], [0, 0.162, 0.192], 0.024, copper2, m, 8), b2.rod([0, 0.162, 0.2], [0, 0.162, 0.209], 0.021, black3, k.chrome, 14), lathe(b2, 0, 0.134, 0.229, [
    [0.013, -0.03],
    [0.014, -0.026],
    [0.012, -0.019],
    [0.022, 6e-3],
    [0.022, 0.036],
    [0.019, 0.038],
    [0.019, 0.058],
    [0.023, 0.061],
    [0.022, 0.067],
    [0.012, 0.072],
    [9e-3, 0.09],
    [0, 0.092]
  ], silver4, m, 18), b2.rod([0, 0.217, 0.229], [0, 0.281, 0.276], 8e-3, copper2, k.brass), b2.rod([-0.05, 0.286, 0.277], [0.05, 0.286, 0.277], 0.012, black3, k.chrome, 12);
  for (let t of [-1, 1]) b2.add(sphere, t * 0.049, 0.286, 0.277, 0.011, 0.012, 0.012, black3, k.chrome);
  b2.box(0, 2e-3, 0.249, 0.208, 5e-3, 0.141, 5585965, m);
  for (let j = -8; j <= 8; j++) b2.box(j * 0.012, 6e-3, 0.25, 7e-3, 7e-3, 0.136, silver4, m);
  for (let t of [-1, 1]) b2.box(0, 6e-3, 0.249 + t * 0.068, 0.218, 9e-3, 6e-3, copper2, m);
  b2.box(0.061, 0.343, 0.144, 0.108, 0.156, 0.01, copper2, k.brass, [0, 0.386, 0]), b2.plane(0.064, 0.343, 0.15, 0.1, 0.145, 15919058, k.ink, [0, 0.386, 0], sample2.price);
}
function sill(b2, k) {
  for (let u of [-1.465, 1.474]) {
    b2.box(u, 0.817, 0.135, 0.048, 1.805, 0.078, 4339499);
    for (let j = -1; j < 2; j++)
      b2.box(u + j * 0.014, 0.819, 0.089, 0.012, 1.805, 0.01, j ? 8159354 : silver4, k.nickel);
    b2.box(u, 0.82, 0.179, 0.018, 1.8, 9e-3, silver4, k.chrome), b2.box(u, -0.039, 0.126, 0.066, 0.047, 0.097, copper2, k.chrome);
  }
  for (let t of [0, 1, 2])
    b2.box(0.593, -0.056, 0.053 + t * 0.045, 5.948, 0.016, 8e-3, t === 2 ? silver4 : 9861208, k.chrome), b2.box(0.593, 1.697, 0.052 + 0.044 * t, 5.948, 0.053, 0.035, t === 1 ? 11244403 : 4528658, k.chrome);
  b2.box(0.593, 1.381, 0.144, 5.948, 0.032, 0.061, 5584422), b2.box(0.593, 1.372, 0.111, 5.948, 0.013, 9e-3, copper2, k.chrome), b2.box(-2.374, 0.639, -0.881, 0.03, 0.984, 1.695, 9791815), b2.box(-2.341, 0.668, -0.867, 0.025, 0.884, 1.649, 4468771), b2.box(-2.326, 0.677, -0.848, 0.019, 0.806, 1.581, 7675928);
  for (let i = 0; i < 15; i++) {
    let z = -1.611 + 0.109 * i;
    b2.box(-2.312, 0.677, z, 0.016, 0.795, 0.106, i % 2 ? 7873822 : 8268059);
  }
  for (let v of [0.231, 1.119])
    b2.box(-2.308, v, -0.85, 0.042, 0.043, 1.689, 4728088), b2.box(-2.285, v, -0.85, 0.018, 0.015, 1.689, copper2, k.chrome);
}
function hatch(b2, k, back4) {
  b2.box(3.462, 0.624, -0.852, 0.108, 1.825, 1.813, 3285012), b2.plane(3.401, 0.82, -0.852, 1.813, 1.451, 15064022, basic(back4), [0, -pi9 / 2, 0]);
  for (let y of [0.449, 0.713, 1.009, 1.304])
    b2.box(3.367, y, -0.855, 0.065, 0.014, 1.348, 6828562), b2.box(3.328, y, -0.854, 0.013, 9e-3, 1.351, 14456929, k.chrome);
  for (let z of [-1.637, -0.073])
    b2.box(3.351, 0.828, z, 0.087, 1.31, 0.019, 8279873), b2.box(3.302, 0.828, z, 0.015, 1.304, 9e-3, copper2, k.chrome);
  b2.box(2.331, -0.04, -0.869, 1.624, 0.381, 1.768, 6497307), b2.box(2.327, -0.37, -0.869, 1.58, 0.789, 1.758, 7150867);
  let x = 1.507;
  for (let i = 0; i < 5; i++) {
    let y = 0.057 - 0.152 * i;
    for (let j = 0; j < 11; j++) {
      let z = -1.635 + 0.152 * j;
      b2.box(x, y, z, 0.029, 0.148, 0.148, 9185558, k.glass), b2.box(x - 0.012, y, z, 0.013, 0.144, 0.144, (i * 4 + j * 3) % 5 ? 9183510 : 8722195, k.glass);
    }
  }
  b2.box(2.261, 0.143, -0.892, 1.683, 0.063, 1.802, 9273458, k.nickel), b2.box(2.345, 0.179, -0.888, 1.826, 0.012, 1.78, 14074014, k.glass), b2.box(1.417, 0.158, -0.892, 0.017, 0.025, 1.804, copper2, k.nickel), b2.box(1.411, 0.165, -0.892, 9e-3, 9e-3, 1.797, 15591382, k.chrome), b2.box(3.303, 0.192, -0.88, 0.311, 0.116, 1.739, 9584677), b2.box(3.303, 0.248, -0.88, 0.317, 0.011, 1.744, 14862495);
}
function coffeeService(b2, x, y, k, back4, across2) {
  k.nickel = nickel2(back4, across2), k.glass = k.brass;
  let origin = b2.basis;
  b2.basis = origin.clone().multiply(new T80.Matrix4().makeTranslation(x, y, 0)), sill(b2, k), hatch(b2, k, back4), slate(b2, k), crockery(b2, k), b2.basis = b2.basis.clone().multiply(new T80.Matrix4().makeRotationY(-pi9 / 2 - 0.184).setPosition(1.85, 0.185, -0.799)), urn(b2, k), b2.basis = origin;
}

// reserved.js
import * as T81 from "three";
var sphere2 = new T81.SphereGeometry(1, 12, 8), PI18 = Math.PI;
function ticket() {
  let card = new T81.PlaneGeometry(0.119, 0.119, 23, 27), { uv, position: p2 } = card.attributes, shade2 = [];
  for (let j = 0; j < p2.count; j++) {
    let x = uv.getX(j), y = uv.getY(j), fold3 = Math.exp(-Math.abs(y - 0.36 - 0.033 * x) * 57), corner2 = (x * x * (1 - y)) ** 6, lower = ((1 - y) * (1 - x)) ** 5, bend3 = 64e-5 + 54e-5 * Math.cos(15 * x + 3 * y) + 187e-5 * fold3;
    p2.setZ(j, bend3 + 84e-4 * corner2 + 3e-3 * lower), p2.setY(j, p2.getY(j) + 24e-4 * corner2 + 1e-3 * lower), shade2.push(0.97 - 0.11 * fold3 - 0.084 * lower - 0.12 * corner2 + 0.041 * Math.sin(15 * x + 3 * y));
  }
  return card.setAttribute("dye", new T81.Float32BufferAttribute(shade2, 1)), card.computeVertexNormals(), card;
}
function reserve(b2, x, y, z, k) {
  let origin = b2.basis, brass13 = 13408080, night = 5646871, gold4 = 16046228;
  b2.basis = origin.clone().multiply(new T81.Matrix4().makeRotationY(-0.107).setPosition(x, y, z));
  let profile = [
    [0.053, 0],
    [0.055, 11e-4],
    [0.055, 34e-4],
    [0.053, 43e-4],
    [0.05, 43e-4],
    [0.049, 59e-4],
    [0.048, 7e-3],
    [0.031, 72e-4],
    [0.018, 91e-4],
    [0.014, 0.0122],
    [0.012, 0.019],
    [0.013, 0.021],
    [0.0129, 0.023],
    [7e-3, 0.0244],
    [61e-4, 0.028],
    [61e-4, 0.071],
    [8e-3, 0.073],
    [84e-4, 0.075],
    [8e-3, 0.077],
    [0.01, 0.08],
    [0.011, 0.091],
    [0, 0.091]
  ], foot2 = new T81.LatheGeometry(profile.map((a2) => new T81.Vector2(...a2)), 40);
  b2.add(foot2, 0, 0, 0, 1, 1, 0.632, brass13, k.brass), b2.box(0, 0.147, 0, 0.128, 0.129, 9e-3, brass13, k.brass), b2.box(0, 0.147, 43e-4, 0.124, 0.125, 2e-3, night, k.brass), b2.plane(0, 0.147, 541e-5, 0.118, 0.119, 16575690, k.ink, null, sample2.sign);
  for (let s of [-1, 1]) {
    let u = 0.062 * s;
    b2.rod([u, 0.084, 45e-4], [u, 0.21, 45e-4], 22e-4, gold4, k.brass), b2.rod([-0.063, 0.147 + u, 45e-4], [0.063, 0.147 + u, 45e-4], 2e-3, gold4, k.brass);
    for (let t of [-1, 1]) b2.add(sphere2, u, 0.147 + 0.062 * t, 44e-4, 26e-4, 26e-4, 26e-4, gold4, k.brass);
  }
  b2.add(ticket(), 0, 0.147, -52e-4, 1, 1, 1, 16180940, k.ink, [0, PI18, -0.019], sample2.slip), b2.box(0, 0.2128, -1e-3, 0.019, 21e-4, 0.0145, 14331235, k.brass), b2.rod([-0.012, 0.212, -8e-3], [0.012, 0.212, -8e-3], 2e-3, brass13, k.brass), b2.box(0, 0.209, 56e-4, 0.019, 7e-3, 13e-4, brass13, k.brass), b2.box(0, 0.2056, -77e-4, 0.012, 0.0131, 15e-4, brass13, k.brass, [-0.046, 0, 0]), b2.add(sphere2, 0, 0.2, -8e-3, 6e-3, 25e-4, 15e-4, 11827261, k.brass), b2.basis = origin;
}

// lunch.js
import * as T83 from "three";

// cherry.js
import * as T82 from "three";
var { cos: cos18, sin: sin22, PI: PI19 } = Math, fruit = [
  [0.038, 0.406, 0.058, 0.165],
  [0.132, 0.601, 0.074, 0.135],
  [0.205, 0.354, 0.09, 0.152],
  [0.341, 0.496, 0.077, 0.207],
  [0.443, 0.487, 0.086, 0.219],
  [0.565, 0.478, 0.062, 0.154],
  [0.639, 0.361, 0.076, 0.189],
  [0.721, 0.617, 0.048, 0.138],
  [0.818, 0.512, 0.086, 0.233],
  [0.904, 0.596, 0.053, 0.159]
];
function cherry(t, h4) {
  let p2 = 0;
  for (let [x, y, r2, a2] of fruit) {
    if (Math.abs(x - t) > r2) continue;
    let e = (x - t) / r2, f = (h4 - y) / a2, bulge = Math.max(0, 1 - e * e - f * f);
    p2 += bulge * bulge * (39e-4 + 64e-5 * cos18(91 * t) + 31e-5 * sin22(24 * h4 + 30 * t));
  }
  return p2;
}
function folds(v) {
  let j = 0.5 - 0.5 * v;
  return cos18(10.28 * PI19 * (j - 0.029) + 0.224 * sin22(17 * j) - 0.067 * sin22(35 * j));
}
function shape2(u, v, h4) {
  let lip = 57e-4 + 0.0567 * u, upper = 0.044 + 53e-4 * u + 67e-5 * cos18(54 * u + v * 3) + 122e-5 * cos18(18 * u + v * 0.8) + 47e-5 * sin22(94 * u + v * 4), arch2 = folds(v), thick = upper + u ** 11 * (279e-5 * arch2 + 26e-4 * sin22(v * 19) + 31e-4), glaze2 = smooth(0.08, 0.26, h4) * (1 - smooth(0.59, 0.815, h4)), pinch = sin22(PI19 * h4) * u ** 7, t = v >= 0 ? u : 1 - u, flesh = glaze2 * (cherry(t, h4) - 47e-5 + 38e-5 * sin22(u * 111 - h4 * 36)), crisp = sin22(14 * h4 + u * 153) * 29e-5 + 37e-5 * cos18(16 * h4 - u * 97), z = v * (lip + flesh + 183e-5 * pinch + crisp), ridge = 0.784 + 0.119 * arch2 - 0.033 * sin22(v * 28), flap = Math.exp(-((h4 - ridge) ** 2) / 0.0133) * (66e-4 + 134e-5 * sin22(v * 23.9)), x = -0.09 + u * 0.145 + 0.0127 * (1 - v * v) * u ** 6 + (0.012 * h4 - 4e-3 + 4e-3 * smooth(0.5, 0.728, h4) + flap - 11e-4 * sin22(16 * h4 + v * 9)) * u ** 9, y = 961e-5 + thick * h4 + 5e-4 * cos18(v * 14 + u * 61);
  return [x, y, z];
}
function rising(u, v) {
  let pt = shape2(u, v, 1), crown2 = (1 - v * v) * sin22(PI19 * u), crack = 11e-4 * sin22(38 * v - 18 * u) * sin22(14 * u + 0.45), rise3 = 31e-4 + 184e-5 * cos18(62 * u + v) + 13e-4 * sin22(23 * u + v * 16);
  return pt[1] += crown2 * (rise3 + crack + (u - 0.62) * 2e-3), pt;
}
function bake(b2, x, y, z, m, cut3) {
  function patch(columns2, rows3, location2, col, surface3, key) {
    let g = new T82.PlaneGeometry(1, 1, columns2, rows3), { position: p2, uv } = g.attributes;
    for (let i = 0; i < p2.count; i++) {
      let u = uv.getX(i), a2 = uv.getY(i), [point, l = u, t = a2] = location2(u, a2);
      p2.setXYZ(i, ...point), uv.setXY(i, l, t);
    }
    g.computeVertexNormals(), b2.add(g, x, y, z, 1, 1, 1, col, surface3, null, cut3(key));
  }
  for (let v of [1, -1])
    patch(64, 19, (t, h4) => [shape2(v === 1 ? t : 1 - t, v, h4)], 16773330, m.jam, "filling");
  patch(64, 56, (u, h4) => {
    let v = 1 - 2 * h4;
    return [rising(u, v), u, 0.51 - 0.433 * v * (0.136 + u * 0.851)];
  }, 16773330, m.lid, "lid"), patch(56, 19, (s, h4) => [shape2(1, 1 - 2 * s, h4)], 16773330, m.lid, "heel"), patch(56, 19, (s, h4) => [shape2(0, s * 2 - 1, h4), s * 0.027, h4], 16042919, m.jam, "filling");
  let r2 = random(2626), lump = new T82.IcosahedronGeometry(1, 0), chip = new T82.SphereGeometry(1, 8, 5);
  for (let j = 0; j < 42; j++) {
    let v = r2() * 1.94 - 0.97, pt = shape2(1 - 9e-3 * r2(), v, 0.873 + r2() * 0.126), w2 = 87e-5 + 216e-5 * r2(), [u, h4, d2, e] = cut3("roll"), tone = 0.113 + 0.087 * r2();
    b2.add(
      lump,
      x + pt[0] - 36e-5,
      y + pt[1] - 57e-5,
      z + pt[2],
      w2 * 0.87,
      w2 * 0.384,
      w2 * 1.119,
      j % 4 ? 16771516 : 15583382,
      m.lid,
      [v, 0.33, 0.6 * r2()],
      [u + d2 * (0.12 + 0.69 * r2()), h4 + 0.68 * e, 0.012 * d2, tone * e]
    );
  }
  for (let j = 0; j < 66; j++) {
    let a2 = r2() * 2 * PI19, d2 = 0.083 + r2() * 0.053, w2 = 54e-5 + 204e-5 * r2() ** 2, h4 = d2 > 0.118 ? 3e-4 : 936e-5 + Math.max(0, d2 - 0.086) * 0.215;
    b2.add(
      lump,
      x + sin22(a2) * d2,
      y + h4 + w2 * 0.19,
      z + cos18(a2) * d2,
      w2,
      w2 * 0.64,
      w2 * 0.77,
      r2() > 0.5 ? 14394469 : 11889700,
      null,
      [r2(), a2, r2()]
    );
  }
  let jam = m.syrup;
  for (let [u, v, l, h4, w2] of [
    [-0.074, 0.011, 0.012, 37e-4, 7e-3],
    [-0.08, 0.018, 5e-3, 16e-4, 4e-3],
    [-0.083, 0.025, 2e-3, 1e-3, 2e-3],
    [0.016, 0.048, 8e-3, 3e-3, 6e-3],
    [0.029, 0.053, 3e-3, 2e-3, 4e-3]
  ])
    b2.add(chip, x + u, y + 936e-5, z + v, l, h4, w2, 7210768, jam, [0, r2() * 2, 0]);
}

// countertop.js
function counterFinish(map) {
  let m = basic(map);
  return m.onBeforeCompile = (s) => {
    s.vertexShader = `varying vec3 topAt;
` + s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
topAt=position;`), s.fragmentShader = `
   varying vec3 topAt;
   float fleck(vec2 p){
    vec3 s=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
    s+=dot(s,s.yzx+19.19);
    return fract((s.x+s.y)*s.z);
   }
  ` + s.fragmentShader.replace("#include <opaque_fragment>", `
   vec3 v=normalize(topAt-cameraPosition);
   vec3 r=reflect(v,vec3(0.,1.,0.));
   vec2 uv=topAt.zx;
   float far=length(fwidth(uv));
   float mote=fleck(floor(uv*2307.))-.5;
   float tooth=fleck(floor(uv*872.))-.5;
   outgoingLight*=1.+mote*.085*(1.-smoothstep(.00029,.00084,far))
       +tooth*.039*(1.-smoothstep(.00084,.0019,far));
   float window=smoothstep(.139,.727,-r.x);
   float glaze=pow(1.-max(r.y,.0),3.);
   float stripe=.831+.169*cos(9.9*r.z-.386);
   float sky=window*stripe*glaze;
   float dish=pow(max(0.,dot(r,normalize(vec3(-.316,.87,-.12)))),182.);
   outgoingLight+=(outgoingLight+.076)*(.026*dish+vec3(.085,.187,.267)*sky);
   #include <opaque_fragment>`);
  }, m;
}

// lunch.js
var cuts3 = {
  table: [8, 8, 1484, 730],
  cup: [1508, 8, 532, 532],
  heel: [1508, 556, 532, 182],
  filling: [8, 754, 930, 309],
  lid: [8, 1079, 930, 401],
  roll: [954, 1340, 610, 140],
  rose: [954, 754, 610, 570],
  check: [1580, 754, 460, 726]
};
function sample3(key) {
  let [x, y, w2, h4] = cuts3[key];
  return [x / 2048, 1 - (y + h4) / 1488, w2 / 2048, h4 / 1488];
}
function bake2(b2, x, y, z, menu) {
  bake(b2, x, y, z, menu, sample3);
}
function coffee(b2, x, y, z, lunch2, lip) {
  let liquid = new T83.CircleGeometry(0.04755, 62);
  b2.add(liquid, x, y, z, 1, 1, 1, 16777215, lunch2.drink, [-Math.PI / 2, 0, lip ? 0.17 : -0.53], sample3("cup"));
}
function check(b2, x, y, z, lunch2) {
  let paper3 = new T83.PlaneGeometry(0.089, 0.146, 13, 22), p2 = paper3.attributes.position;
  for (let n = 0; n < p2.count; n++) {
    let u = paper3.attributes.uv.getX(n), v = paper3.attributes.uv.getY(n);
    p2.setZ(n, 1e-3 + 4e-3 * (1 - u) ** 7 + 8e-3 * v ** 9 + 3e-3 * Math.exp(-Math.abs(v - 0.523) * 29));
  }
  paper3.computeVertexNormals(), b2.add(paper3, x + 0.511, y, z - 0.124, 1, 1, 1, 16116433, lunch2.paper, [-Math.PI / 2, 0, 0.219], sample3("check"));
}
function wet(map, gloss) {
  let layer = new T83.MeshPhongMaterial({ map, vertexColors: !0, shininess: gloss > 0.1 ? 78 : 39, specular: gloss > 0.1 ? 3476488 : 10122305, side: T83.DoubleSide });
  return layer.customProgramCacheKey = () => "counter" + gloss, layer.onBeforeCompile = (s) => {
    let mix2 = `
   outgoingLight=mix(outgoingLight,diffuseColor.rgb,.643);
   vec3 r=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
   float glint=pow(max(0.,dot(r,normalize(vec3(-.74,.53,-.29)))),23.);
   vec3 n=diffuseColor.rgb;
   vec3 bounce=${gloss > 0.1 ? "sqrt(max(n,vec3(.0)))*vec3(.79,.66,.59)" : "vec3(1.,.793,.61)"};
   outgoingLight+=bounce*glint*${gloss};
   float moist=smoothstep(.001,.06,n.r)*smoothstep(.012,.045,n.r-2.5*n.g);
   float pane=1.-smoothstep(.28,.312,abs(r.z+.21*r.y));
   pane*=smoothstep(.045,.09,r.y)*(1.-smoothstep(.74,.81,r.y));
   pane*=smoothstep(.006,.034,abs(r.z-.022))*(1.-smoothstep(-.77,-.21,r.x));
   float gleam=pow(max(.0,dot(r,normalize(vec3(.16,.83,-.43)))),113.);
   float shine=pow(max(.0,dot(r,normalize(vec3(-.78,.522,-.09)))),149.);
   float fres=pow(max(.0,1.-abs(dot(normalize(vViewPosition),normal))),2.);
   float light=${gloss > 0.1 ? "(.012+.239*moist)*smoothstep(.009,.19,n.r)" : gloss > 0.04 ? "1." : "0.042"};
   outgoingLight+=light*(vec3(1.,.84,.72)*(.159*gleam+.356*shine)
    +mix(vec3(.71,.91,1.0),vec3(1.,.48,.32),moist)*(.011*fres+(.009+fres*.068)*pane));
  `;
    s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", mix2 + `
#include <opaque_fragment>`);
  }, layer;
}
function lunch(map) {
  return {
    jam: wet(map, 0.101),
    lid: wet(map, 0.027),
    drink: wet(map, 0.061),
    formica: counterFinish(map),
    syrup: dish(1.64, 0.077),
    paper: mat(map, { side: T83.DoubleSide })
  };
}
function contactPrint(b2, map) {
  let stand3 = new T83.Matrix4().makeRotationFromEuler(new T83.Euler(-0.154, 0, -0.059)), wall = b2.basis;
  b2.basis = wall.clone().multiply(stand3.setPosition(-1.376, 1.123, 0.134)), b2.box(0, 0, -0.012, 0.389, 0.427, 0.02, 5650728), b2.box(0, 0, 0, 0.373, 0.409, 8e-3, 14925176), b2.box(0, 0, 6e-3, 0.358, 0.393, 7e-3, 15983033), b2.plane(0, 0.021, 0.0108, 0.336, 0.315, 16577240, basic(map), null, sample3("rose"));
  for (let side3 of [-1, 1])
    b2.box(0.136 * side3, -0.206, 0, 0.049, 0.025, 0.074, 6702896), b2.box(0.136 * side3, -0.193, 0.036, 0.034, 0.019, 5e-3, 12945739);
  b2.basis = wall;
}

// relish.js
import * as T84 from "three";
var pi10 = Math.PI, cream4 = 16774359, bead = new T84.SphereGeometry(1, 9, 6);
function crystal() {
  let glass2 = new T84.MeshPhongMaterial({
    vertexColors: !0,
    shininess: 82,
    specular: 15135996,
    transparent: !0,
    opacity: 0.24,
    depthWrite: !1
  });
  return glass2.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", `
   vec3 r=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
   float fres=pow(1.-max(.0,dot(normalize(vViewPosition),normal)),2.);
   float beam=smoothstep(.33,.91,-r.x)*smoothstep(-.15,.09,r.y)*
    (.45+.55*smoothstep(.009,.071,abs(fract(3.1*r.z)-.5)));
   float flare=pow(max(dot(r,normalize(vec3(-.58,.61,.193))),.0),157.);
   float milk=pow(max(dot(r,normalize(vec3(.18,.81,.16))),.0),39.);
   outgoingLight*=.48+.35*fres;
   outgoingLight+=vec3(.73,.86,.96)*beam+vec3(1.,.94,.78)*(1.86*flare+.96*milk);
   diffuseColor.a=clamp(.106+.44*fres+.31*beam+.64*flare+.4*milk,.105,.947);
   #include <opaque_fragment>`);
  }, glass2;
}
function shaker(b2, k) {
  let jar = [
    [0.03, 2e-3],
    [0.034, 2e-3],
    [0.037, 4e-3],
    [0.038, 8e-3],
    [0.037, 0.012],
    [0.036, 0.015],
    [0.036, 0.018],
    [0.036, 0.073],
    [0.0355, 0.085],
    [0.034, 0.089],
    [0.032, 0.092],
    [0.029, 0.094],
    [0.028, 0.096],
    [0.028, 0.103],
    [0.025, 0.104]
  ], g = new T84.LatheGeometry(jar.map((a3) => new T84.Vector2(...a3)), 72), { position: p2, uv } = g.attributes;
  for (let j = 0; j < p2.count; j++) {
    let y = p2.getY(j), t = uv.getX(j), s = 1 + (y >= 0.014 && y <= 0.088 ? 0.031 * Math.cos(2 * pi10 * t * 18) : 0);
    p2.setX(j, p2.getX(j) * s), p2.setZ(j, p2.getZ(j) * s);
  }
  g.computeVertexNormals(), b2.add(g, 0, 0, 0, 1, 1, 1, 13492952, crystal()), lathe(b2, 0, 0, 0, [[0.033, 2e-3], [0.037, 6e-3], [0.036, 9e-3], [0.031, 0.011], [0, 0.011]], 11977656, k.chrome);
  let filling = new T84.LatheGeometry([
    [0.031, 9e-3],
    [0.032, 0.012],
    [0.032, 0.062],
    [0.03, 0.065],
    [0.024, 0.067],
    [0.011, 0.064],
    [4e-3, 0.063],
    [0, 0.063]
  ].map((a3) => new T84.Vector2(...a3)), 45), tint2 = [], r2 = random(9981), a2 = filling.attributes.position;
  for (let j = 0; j < a2.count; j++) {
    let w2 = a2.getX(j), z = a2.getZ(j), y = a2.getY(j);
    tint2.push(y > 0.061 ? 0.892 + 0.031 * r2() : 0.829 + 0.068 * r2() + 0.149 * Math.sin(18 * Math.atan2(z, w2))), y > 0.061 && a2.setY(j, y + w2 * 0.254 + r2() * 1e-3 * Math.min(1, Math.hypot(w2, z) * 90));
  }
  filling.setAttribute("dye", new T84.Float32BufferAttribute(tint2, 1)), filling.computeVertexNormals(), b2.add(filling, 0, 0, 0, 1, 1, 1, cream4, k.ivory, null, sample2.china);
  for (let j = 0; j < 81; j++) {
    let w2 = Math.sqrt(r2()) * 0.031, t = r2() * pi10 * 2, x = Math.sin(t) * w2, s = 49e-5 * r2() + 32e-5;
    b2.add(bead, x, 0.06583 + 0.254 * x - 12e-4 * Math.cos(w2 * 193), Math.cos(t) * w2, s, s, s, cream4, k.ivory, null, sample2.china);
  }
  lathe(b2, 0, 0, 0, [
    [0.029, 0.096],
    [0.033, 0.096],
    [0.034, 0.097],
    [0.034, 0.099],
    [0.033, 0.1],
    [0.033, 0.106],
    [0.034, 0.107],
    [0.034, 0.109],
    [0.032, 0.11],
    [0.032, 0.113],
    [0.026, 0.119],
    [0.014, 0.124],
    [9e-3, 0.124],
    [9e-3, 0.126],
    [6e-3, 0.127],
    [0, 0.127]
  ], 15789794, k.nickel, 36), b2.rod([0, 0.122, 0], [0.012, 0.145, 1e-3], 592e-5, cream4, k.nickel, 12), b2.rod([0.011, 0.145, 1e-3], [0.01241, 0.1459, 1e-3], 48e-4, 2693649, null, 12), b2.box(7e-3, 0.15, 1e-3, 0.015, 13e-4, 0.014, 16511198, k.nickel, [0, 0, -0.484]), b2.rod([3e-3, 0.151, -8e-3], [3e-3, 0.151, 0.01], 13e-4, cream4, k.nickel), b2.box(3e-3, 0.145, 1e-3, 16e-4, 91e-4, 51e-4, cream4, k.nickel);
}
function creamer(b2, k) {
  let curve2 = [
    [0.019, 3e-4],
    [0.025, 3e-3],
    [0.026, 7e-3],
    [0.032, 0.018],
    [0.033, 0.028],
    [0.032, 0.043],
    [0.029, 0.05],
    [0.025, 0.059],
    [0.025, 0.068],
    [0.026, 0.073],
    [0.027, 0.076],
    [0.025, 0.077],
    [0.022, 0.076],
    [0.021, 0.073],
    [0.021, 0.063],
    [0.028, 0.039],
    [0.026, 0.014],
    [0, 0.013]
  ], g = new T84.LatheGeometry(curve2.map((a2) => new T84.Vector2(...a2)), 44), p2 = g.attributes.position;
  for (let j = 0; j < p2.count; j++) {
    let x = p2.getX(j), y = p2.getY(j), z = p2.getZ(j), tip2 = Math.max(0, -x / 0.026) ** 6 * Math.max(0, (y - 0.055) / 0.023);
    p2.setXYZ(j, x - 0.0124 * tip2, y + 59e-4 * tip2, z);
  }
  g.computeVertexNormals(), b2.add(g, 0, 0, 0, 1, 1, 1, cream4, k.ivory, null, sample2.china);
  let curveHandle = new T84.CatmullRomCurve3([[0.023, 0.059], [0.042, 0.058], [0.047, 0.049], [0.043, 0.033], [0.031, 0.024]].map(([x, y]) => new T84.Vector3(x, y, 0)));
  b2.add(new T84.TubeGeometry(curveHandle, 12, 37e-4, 8, !1), 0, 0, 0, 1, 1, 1, cream4, k.glass);
  for (let i = 0; i < 2; i++) {
    let h4 = 0.035 + i * 4e-3;
    lathe(b2, 0, 0, 0, [[0.033, h4], [0.0329, h4 + 16e-4]], 2508874, k.glass);
  }
  lathe(b2, 0, 0, 0, [[0.027, 0.046], [0.026, 0.044], [0.024, 0.043], [0, 0.043]], 15190166, k.ivory, 27, sample2.china);
}
function caddy(b2, k) {
  let profile = new T84.Shape();
  profile.moveTo(-0.082, 6e-3), profile.lineTo(-0.082, 0.123), profile.quadraticCurveTo(-0.082, 0.151, -0.061, 0.151), profile.lineTo(0.06, 0.151), profile.quadraticCurveTo(0.082, 0.15, 0.082, 0.129), profile.lineTo(0.082, 6e-3), profile.closePath();
  let housing = new T84.ExtrudeGeometry(profile, {
    depth: 0.089,
    bevelSize: 47e-4,
    bevelThickness: 5e-3,
    bevelSegments: 4,
    curveSegments: 9
  });
  b2.add(housing, 0, 0, -0.0445, 1, 1, 1, 16248295, k.nickel), b2.box(0, 4e-3, 0, 0.178, 8e-3, 0.107, 2692884, k.glass), b2.box(0, 0.01, 0, 0.178, 4e-3, 0.107, 12884585, k.nickel);
  for (let sign of [-1, 1])
    for (let j = 0; j < 4; j++)
      b2.box(0.08 * sign, 0.044 + j * 0.012, 0, 0.014, 4e-3, 0.103, 15259320, k.chrome);
  b2.box(0, 0.11, 0.05, 0.133, 0.038, 2e-3, 2365455), b2.box(0, 0.11, 0.0513, 0.13, 0.032, 1e-3, 6113588);
  for (let j = 0; j < 3; j++) {
    let g = new T84.PlaneGeometry(0.117, 0.033, 30, 11), a2 = g.attributes.position, tone = [];
    for (let i = 0; i < a2.count; i++) {
      let u = g.attributes.uv.getX(i), v = 1 - g.attributes.uv.getY(i), fold3 = Math.sin(41 * u - 3 * v), lift = 0.8 + 0.18 * fold3;
      a2.setXYZ(
        i,
        a2.getX(i) - 2e-3 * j,
        0.122 - 3e-3 * j - 0.0231 * v * v + 12e-4 * fold3,
        0.0517 + j * 19e-4 + v * 0.021 * lift + 3e-3 * Math.sin(v * pi10)
      ), tone.push(0.82 + 0.13 * fold3 + 0.3 * v);
    }
    g.computeVertexNormals(), g.setAttribute("dye", new T84.Float32BufferAttribute(tone, 1)), b2.add(g, 0, 0, 0, 1, 1, 1, 16774884, k.ivory, null, sample2.china);
  }
  b2.box(0, 0.054, 0.051, 0.121, 0.067, 2e-3, 10186821, k.chrome), b2.plane(0, 0.054, 0.0525, 0.117, 0.064, 15852233, k.ink, null, sample2.cloth);
}
function relish(b2, x, y, k) {
  let origin = b2.basis;
  for (let [[u, z], t, f] of [[sugar, 0.56, shaker], [milk, 0.74, creamer], [napkins, -0.117, caddy]])
    b2.basis = origin.clone().multiply(new T84.Matrix4().makeRotationY(t).setPosition(x + u, y, z)), f(b2, k);
  b2.basis = origin;
}

// dianthus.js
import * as T85 from "three";
var { sin: sin23, cos: cos19, PI: PI20 } = Math, angles = [
  [7, 0.92, 0.57, 0.84, 0.33, 0.16],
  [6, 0.856, 0.74, 0.94, 0.245, 0.16],
  [5, 0.71, 0.85, 1.08, 0.184, 0.126],
  [5, 0.51, 0.915, 1.075, 0.112, 0.121],
  [4, 0.316, 0.965, 1.25, 0.058, 0.16],
  [2, 0.152, 1, 2.02, 0.021, 0.195]
], stations2 = [0, 0.187, 0.395, 0.68, 0.872, 0.957, 1];
function bloom(seed) {
  let r2 = random(seed), p2 = [], uv = [], dye = [], ix = [], soft = [], n = 18, turn7 = r2() * PI20;
  for (let [num, spread, rise3, arc, droop, ruffle] of angles) {
    turn7 += 0.86 + 1.1 * r2();
    for (let pet = 0; pet < num; pet++) {
      let a2 = turn7 + 2 * PI20 * (pet + 0.17 * r2()) / num, skirt2 = spread * (0.89 + 0.173 * r2()), h4 = rise3 * (0.92 + 0.168 * r2()), w2 = arc * (0.94 + 0.29 * r2()), wink = 0.12 * (r2() - 0.5), tint2 = 0.778 + 0.342 * r2(), first = p2.length / 3, teeth = Array.from({ length: n + 1 }, (_, i) => r2() * 0.031 + i % 2 * (0.019 + 0.026 * r2())), lift = 5 + 4 * r2(), phase = r2() * PI20 * 2;
      for (let i = 0; i <= n; i++) {
        let s = i / n * 2 - 1, ripple = sin23(lift * s + phase), pitch3 = sin23(phase + 15 * s);
        for (let j = 0; j < stations2.length; j++) {
          let v = stations2[j], crimp = 0.58 * ripple + 0.31 * pitch3 + 0.131 * cos19(25 * s + 0.7 * a2), u = a2 + w2 * s * (0.265 + 0.33 * v) + 0.28 * v + 0.05 * crimp * v * v, flare = Math.min(1, 1.07 - 0.46 * s * s) + wink * s, radius = 0.136 + v * (skirt2 * (0.47 + 0.56 * v) * flare + 0.047 * crimp) + v * v * (0.063 * pitch3 + 0.023 * cos19(8 * s + v * 4)) - 0.04 * v * v * v, rim7 = 0.026 * sin23(2.7 * s + v * 4 + a2) + 0.08 * crimp - 0.11 * s * s + 0.142 * s * wink, y = -0.362 + (0.362 + h4) * sin23(1.83 * v) + v * (rim7 + ruffle * crimp) - droop * v ** 6 * (0.76 + 0.37 * ripple) - (j === 6 ? teeth[i] : 0);
          p2.push(sin23(u) * radius, y, cos19(u) * radius);
          let e = v * (0.97 + 0.021 * ripple + 0.027 * cos19(3 * s + a2));
          if (uv.push(0.26 * (1 + s), Math.min(1, e + (j === 6 ? 0.046 : 0))), dye.push(tint2 * (0.737 + 0.32 * v) * (1 + 0.055 * sin23(29 * s + v) + 0.068 * crimp) * (j === 6 ? 1.087 : 1)), i && j) {
            let k = p2.length / 3 - 1;
            ix.push(k - 8, k - 1, k, k - 8, k, k - 7);
          }
        }
      }
      if (num >= 5 && spread > 0.65) for (let j = 0; j < n; j += 6) {
        let k = first + j * 7;
        soft.push(k, k + 42, k + 48, k, k + 48, k + 6);
      }
    }
  }
  let g = new T85.BufferGeometry();
  for (let [name, data, size] of [["position", p2, 3], ["uv", uv, 2], ["dye", dye, 1]])
    g.setAttribute(name, new T85.Float32BufferAttribute(data, size));
  return g.userData.pencil = soft, g.setIndex(ix), g.computeVertexNormals(), g;
}
function blade3() {
  let g = new T85.PlaneGeometry(1, 1, 4, 9), p2 = g.attributes.position, dye = [];
  for (let j = 0; j <= 9; j++) {
    let t = j / 9;
    for (let i = 0; i < 5; i++) {
      let u = (i - 2) / 2;
      p2.setXYZ(
        j * 5 + i,
        0.69 * t * t + 0.27 * t,
        0.93 * t - 0.39 * t ** 4 + 0.074 * t * u * u,
        u * (0.021 + 0.124 * sin23(PI20 * t) ** 0.8) * (1.15 - 0.61 * t) + 0.08 * sin23(4 * t)
      ), dye.push((0.69 + 0.42 * t) * (1 + 0.22 * u - 0.09 * Math.abs(u) + 0.113 * sin23(i * 2)));
    }
  }
  return g.setAttribute("dye", new T85.Float32BufferAttribute(dye, 1)), g.computeVertexNormals(), g;
}
var leaf4 = blade3(), paper2 = petals(), folio = new T85.MeshLambertMaterial({ side: T85.DoubleSide, vertexColors: !0 }), buds = [bloom(177), bloom(407)], base = new T85.LatheGeometry([[0.058, -0.88], [0.149, -0.766], [0.301, -0.583], [0.364, -0.21], [0.251, 0.024]].map((a2) => new T85.Vector2(...a2)), 13);
function spray(b2, x, y, z) {
  for (let [dx, dz, h4, r2, c, a2, j, tilt] of [
    [-0.031, 0.017, 0.237, 0.031, 16757938, 2.68, 0, -0.341],
    [0.023, 0.019, 0.252, 0.037, 16766409, -0.446, 1, -0.271],
    [0.024, -0.038, 0.204, 0.029, 15768216, 0.329, 0, -0.774]
  ]) {
    let tx = x + dx, ty = y + h4, tz = z + dz, q2 = new T85.Quaternion().setFromEuler(new T85.Euler(0.23, a2, tilt, "YXZ")), start = new T85.Vector3(0, -0.83 * r2, 0).applyQuaternion(q2).add(new T85.Vector3(tx, ty, tz)), u = new T85.Vector3(x + dx * 0.089, y + 0.141, z + dz * 0.055);
    b2.rod(u.toArray(), start.toArray(), 205e-5, 4741683, null, 6);
    for (let t = 0; t < 2; t++) {
      let m = u.clone().lerp(start, 0.19 + 0.34 * t);
      b2.add(leaf4, m.x, m.y, m.z, 0.043, 0.048, 0.036, t ? 5863502 : 4283704, folio, [0.316, a2 + 2.54 * t, 0.21 + t * 0.278, "YXZ"]);
    }
    b2.add(base, tx, ty, tz, r2, r2, r2, 6849345, null, q2);
    for (let i = 0; i < 5; i++) {
      let v = new T85.Quaternion().setFromEuler(new T85.Euler(0, i * 1.257, -0.716, "YXZ")).premultiply(q2);
      b2.add(leaf4, start.x, start.y, start.z, r2 * 0.79, r2 * 1.12, r2 * 1.34, 5403461, folio, v);
    }
    b2.add(buds[j], tx, ty, tz, r2, r2 * 0.91, r2, c, paper2, q2);
  }
}

// silver.js
import * as T86 from "three";
var rouge;
function lipstick(b2, x, y, z) {
  rouge || (rouge = mat(paint(256, 112, (g2, w2, h4) => {
    let r2 = random(4171);
    g2.lineCap = "round";
    for (let j = 0; j < 780; j++) {
      let t = r2() * 2 - 1, p2 = Math.sqrt(Math.max(1e-3, 1 - t * t)), ridge = Math.sin(66 * t) * 1.7 + Math.sin(17 * t) * 2.2, hollow = 1 - 0.4 * Math.exp(-t * t * 12), l = 54 + hollow * p2 * (29 + ridge) * (0.55 + 0.53 * r2()), m = 54 - hollow * p2 * (41 - ridge) * (0.4 + 0.82 * r2());
      g2.lineWidth = 1 + r2() * 3.42, g2.strokeStyle = r2() < 0.64 ? "#8c14205f" : "#b8271b51", g2.beginPath(), g2.moveTo(128 + 119 * t, m), g2.bezierCurveTo(128 + t * 123, 56, 131 + 119 * t, 61, 130 + t * 115, l), g2.stroke();
    }
    g2.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 2860; i++) g2.fillRect(r2() * w2, r2() * h4, r2() ** 2 * 2.4, r2() ** 3 * 4.8);
    for (let i = 0; i < 27; i++) {
      let x2 = r2() * 245;
      g2.strokeStyle = "#110c05d1", g2.lineWidth = 0.476 + r2() * 1.342, g2.beginPath(), g2.moveTo(x2, r2() * 51), g2.quadraticCurveTo(x2 - 6.8 + r2() * 13, 45, x2 + 5, 65 + r2() * 27), g2.stroke();
    }
  }), { alphaTest: 0.39, side: T86.DoubleSide }));
  let curve2 = [
    [0.05616, 0.086],
    [0.05636, 0.089],
    [0.05564, 0.091],
    [0.05519, 0.0924],
    [0.051, 0.09329],
    [0.04962, 0.09122],
    [0.04896, 0.0899],
    [0.04859, 0.08715]
  ], g = new T86.LatheGeometry(curve2.map((a2) => new T86.Vector2(...a2)), 43, -0.14, 0.73);
  b2.add(g, x, y, z, 1, 1, 1, 15583155, rouge);
}
var nickel3 = dish(3.88, 0.121), plated = nickel3.onBeforeCompile;
nickel3.onBeforeCompile = (s) => {
  plated(s), s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", `
  float ciel=smoothstep(.69,.93,r.y);
  vec3 shade=mix(vec3(.365,.256,.191),vec3(.744,.774,.791),ciel);
  float scratch=sin(4114.*q.z-1241.*q.x+145.*q.y);
  outgoingLight=base*(.073+.6*ciel)+detail*2.28+shade*(.114+.487*lip)
      +.261*max(vec3(0.),outgoingLight-.73*base);
  outgoingLight*=.971+.029*scratch+.124*(h-.56);
  #include <opaque_fragment>`);
};
var prongs = new T86.CatmullRomCurve3([[-0.074, 0.0128], [-0.068, 0.0115], [-0.046, 0.0126], [-0.029, 0.01224]].map(([x, y]) => new T86.Vector3(x, y, 0))), tine = new T86.TubeGeometry(prongs, 15, 1e-3, 8, !1);
{
  let v = tine.attributes.position;
  for (let j = 0; j < v.count; j++) {
    let t = Math.floor(j / 9) / 15, a2 = prongs.getPointAt(t), taper = 0.057 + 0.88 * Math.sin(Math.min(1, t * 2.57) * 1.571) + 0.274 * t;
    v.setZ(j, v.getZ(j) * taper * 1.223), v.setY(j, a2.y + (v.getY(j) - a2.y) * (0.209 + 0.45 * taper));
  }
  tine.computeVertexNormals();
  let ix = [];
  for (let row2 = 0; row2 < 3; row2++) for (let j = 0; j < 8; j += 2) {
    let a2 = row2 * 45 + j, b2 = a2 + 45;
    ix.push(a2, b2, a2 + 2, b2, b2 + 2, a2 + 2);
  }
  tine.userData.pencil = ix;
}
var stem2 = new T86.Shape();
stem2.moveTo(-0.038, -98e-4);
stem2.lineTo(-0.025, -98e-4);
stem2.bezierCurveTo(-0.021, -8e-3, -0.018, -37e-4, -9e-3, -37e-4);
stem2.bezierCurveTo(0.041, -21e-4, 0.071, -55e-4, 0.102, -89e-4);
stem2.bezierCurveTo(0.118, -94e-4, 0.118, 94e-4, 0.102, 89e-4);
stem2.bezierCurveTo(0.067, 5e-3, 0.051, 23e-4, -9e-3, 37e-4);
stem2.bezierCurveTo(-0.018, 37e-4, -0.021, 8e-3, -0.025, 98e-4);
stem2.lineTo(-0.038, 98e-4);
stem2.closePath();
var handle2 = new T86.ExtrudeGeometry(stem2, { depth: 113e-5, bevelSegments: 2, curveSegments: 9, bevelThickness: 41e-5, bevelSize: 56e-5 });
handle2.rotateX(-Math.PI / 2);
var bend2 = (x) => 0.014 + 33e-4 * Math.cos((x - 0.048) * 31), p = handle2.attributes.position;
for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + bend2(p.getX(i)));
handle2.computeVertexNormals();
function fork(b2, x, y, z, a2) {
  let pose2 = b2.basis;
  b2.basis = pose2.clone().multiply(new T86.Matrix4().makeRotationY(a2).setPosition(x, y, z));
  let c = 13946822;
  b2.add(handle2, 0, 0, 0, 1, 1, 1, c, nickel3);
  for (let dz of [-84e-4, -28e-4, 28e-4, 84e-4]) b2.add(tine, 0, 0, dz, 1, 1, 1.17, c, nickel3);
  for (let dx of [0.079, 0.083, 0.087, 0.091, 0.095, 0.099, 0.103])
    b2.rod([dx, bend2(dx) + 16e-4, -4e-3], [dx + 26e-4, bend2(dx + 26e-4) + 16e-4, 4e-3], 31e-5, 8681574, nickel3, 5);
  b2.basis = pose2;
}
function second(b2, x, y, z) {
  let cloth2 = mat(paint(200, 616, (g, w2, h4) => {
    let r2 = random(19);
    g.fillStyle = "#e7dfc6", g.fillRect(0, 0, w2, h4);
    for (let j = 0; j < 14e3; j++)
      g.fillStyle = r2() < 0.4 ? "#6d41251a" : "#fff7cb4d", g.fillRect(r2() * w2, r2() * h4, 3, 1);
    g.fillStyle = "#31505c";
    for (let t of [11, 18, w2 - 11, w2 - 18]) g.fillRect(t, 0, 2, h4);
    g.fillStyle = "#9d916e";
    for (let i = 0; i < w2; i += 6) for (let p2 of [8, 598]) g.fillRect(i, p2, 3, 1);
    let shadow = g.createLinearGradient(40, 0, 143, 0);
    shadow.addColorStop(0, "#63493000"), shadow.addColorStop(0.56, "#33180591"), shadow.addColorStop(1, "#63493000"), g.fillStyle = shadow, g.fillRect(40, 61, 103, 480);
  })), a2 = 1.687;
  b2.box(x, y + 2e-3, z, 0.06, 4e-3, 0.202, 12429449, null, [0, a2, 0]), b2.plane(x, y + 42e-4, z, 0.06, 0.202, 16777215, cloth2, [-Math.PI / 2, 0, a2]), fork(b2, x + 0.017 * Math.sin(a2), y - 657e-5, z + 0.017 * Math.cos(a2), Math.PI / 2 + a2);
}

// breakfast.js
var glaze = dish(0.81, 0.035), china2 = 16249303, green3 = 2248779;
function turned2(b2, x, y, z, profile, c, m = glaze, n = 54) {
  let g = new T87.LatheGeometry(profile.map((a2) => new T87.Vector2(...a2)), n);
  if (m.map) {
    let { uv, position: p2 } = g.attributes, r2 = Math.max(...profile.map((o) => o[0])), height2 = Math.max(...profile.map((o) => o[1]));
    for (let i = 0; i < p2.count; i++)
      height2 <= 0.024 ? uv.setXY(i, 0.5 + 0.49 * p2.getX(i) / r2, 0.5 - 0.49 * p2.getZ(i) / r2) : uv.setY(i, 0.02 + 0.946 * p2.getY(i) / height2);
  }
  b2.add(g, x, y, z, 1, 1, 1, c, m, null, m.map ? sample2.china : null);
}
function cup(b2, x, y, z, dir, lip, menu) {
  let disk2 = (r2, h4, c, t = 0, v = 0) => turned2(b2, x + t, y + h4, z + v, [[r2, 0], [0, 0]], c);
  turned2(b2, x, y, z, [
    [0.054, 2e-3],
    [0.066, 3e-3],
    [0.092, 0.011],
    [0.096, 0.016],
    [0.094, 0.019],
    [0.087, 0.018],
    [0.067, 0.012],
    [0.047, 7e-3],
    [0.026, 6e-3],
    [0, 6e-3]
  ], china2, menu.ivory), turned2(b2, x, y, z, [[0.084, 0.0176], [0.081, 0.0168]], green3), disk2(0.036, 8e-3, 11243640), y += 8e-3, turned2(b2, x, y, z, [
    [0.033, 0],
    [0.038, 4e-3],
    [0.039, 8e-3],
    [0.045, 0.011],
    [0.048, 0.017],
    [0.049, 0.027],
    [0.051, 0.047],
    [0.054, 0.083],
    [0.056, 0.089],
    [0.055, 0.092],
    [0.051, 0.093],
    [0.049, 0.09],
    [0.048, 0.082],
    [0.045, 0.041],
    [0.034, 0.024],
    [0.011, 0.015],
    [0, 0.015]
  ], china2, menu.ivory);
  for (let [top4, dh] of [[0.074, 38e-4], [0.0815, 1e-3]])
    turned2(b2, x, y, z, [[0.0516 + 0.08 * (top4 - 0.048), top4], [0.0518 + 0.08 * (top4 - 0.048), top4 + dh]], green3);
  let coffee2 = lip ? 0.069 : 0.078;
  coffee(b2, x, y + coffee2, z, menu, lip), turned2(b2, x, y + coffee2, z, [[0.047, 2e-3], [0.0464, 16e-4], [0.0454, 4e-4]], 8733212);
  for (let i = 0; i < 6; i++) {
    let a2 = dir * (0.15 + i * 0.192);
    disk2(1e-3 + i % 3 * 7e-4, coffee2 + 9e-4, 13211236, Math.sin(a2) * 0.042, Math.cos(a2) * 0.042);
  }
  let handle3 = new T87.CatmullRomCurve3([[0.048, 0.071], [0.08, 0.072], [0.083, 0.053], [0.071, 0.034], [0.043, 0.024]].map(([u, v]) => new T87.Vector3(dir * u, v, u * 0.21)));
  b2.add(new T87.TubeGeometry(handle3, 15, 72e-4, 8, !1), x, y, z, 1, 1, 1, china2, glaze), lip && lipstick(b2, x, y, z);
}
function crumbPie(b2, x, y, z, menu) {
  turned2(b2, x, y, z, [[0.073, 0], [0.116, 9e-3], [0.118, 0.012], [0.114, 0.015], [0.086, 9e-3], [0, 9e-3]], china2, menu.plate), turned2(b2, x, y, z, [[0.11, 0.0147], [0.108, 0.0142]], green3), bake2(b2, x, y, z, menu), fork(b2, x + 4e-3, y, z + 0.071, -0.152), second(b2, x - 0.164, y, z + 0.161);
}
var milkGlass = dish(1.81, 0.053), coat2 = milkGlass.onBeforeCompile;
milkGlass.onBeforeCompile = (s) => {
  coat2(s), s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", `
  float twist=atan(n.z,n.x)+.69*q.y;
  float waves=cos(twist*17.+.159*sin(63.*q.y));
  float heel=1.-smoothstep(1.25,1.281,q.y);
  float neck=smoothstep(1.33,1.385,q.y);
  outgoingLight*=.998-.265*heel-.156*neck+.033*waves;
  outgoingLight+=vec3(.073,.179,.148)*(.39+.61*height)*
    (pow(max(0.,-waves),14.)*.31+.94*pow(lip,2.1));
  #include <opaque_fragment>`);
};
function posy(b2, x, y, z) {
  turned2(b2, x, y, z, [
    [0.03, 0],
    [0.041, 4e-3],
    [0.047, 0.01],
    [0.052, 0.021],
    [0.054, 0.036],
    [0.051, 0.053],
    [0.045, 0.068],
    [0.032, 0.092],
    [0.022, 0.111],
    [0.017, 0.133],
    [0.017, 0.15],
    [0.021, 0.154],
    [0.021, 0.16],
    [0.016, 0.162],
    [0.013, 0.159],
    [0.013, 0.124]
  ], 5744800, milkGlass, 68), turned2(b2, x, y, z, [[0.013, 0.124], [0, 0.12]], 1390643);
  for (let [r2, h4] of [[0.045, 84e-4], [0.0467, 0.01], [0.0177, 0.1285], [0.0173, 0.1362]])
    turned2(b2, x, y, z, [[r2, h4], [r2 + 56e-5, h4 + 86e-5], [r2 + 11e-5, h4 + 135e-5]], 5607040, milkGlass);
  turned2(b2, x, y, z, [[0.041, 4e-3], [0.044, 6e-3], [0.043, 7e-3]], 13031620), turned2(b2, x, y, z, [[0.0204, 0.155], [0.0214, 0.158], [0.0208, 0.16], [0.018, 0.161]], 9943732), spray(b2, x, y, z);
}
function breakfast(scene, diner, map, chinaMap, back4, across2) {
  let b2 = new Batch(void 0, 2.83);
  b2.basis = diner;
  let x = -1.12, y = 1.098, menu = lunch(map), ware = counterwares(chinaMap);
  menu.ivory = ware.ivory, menu.plate = saucer(chinaMap, new T87.Vector3(x + slice[0], y, slice[1]).applyMatrix4(diner)), setting2(b2, ware, menu, sample3("table")), coffeeService(b2, x, y, ware, back4, across2), relish(b2, x, y, ware);
  let dial3 = dinerClock(b2, x + 0.868, y + 1.126, ware);
  reserve(b2, x - 0.487, y, -0.21, ware), posy(b2, x + vase[0], y, vase[1]);
  for (let [u, z, dir, lip, a2] of meals)
    b2.basis = diner.clone().multiply(new T87.Matrix4().makeRotationY(a2).setPosition(x + u, y, z)), cup(b2, 0, 0, 0, dir, lip, menu);
  b2.basis = diner, crumbPie(b2, x + slice[0], y, slice[1], menu), check(b2, x, y, 0, menu);
  let booth = b2.flush(scene, !1);
  booth.name = "Two coffees • the window table", booth.traverse((o) => {
    o.isMesh && (o.userData.dry = !0, o.material.transparent || o.layers.enable(7));
  });
  let breathe = steam(scene, diner), centre2 = new T87.Vector3(x, y, -0.157).applyMatrix4(diner);
  return (eye, t, heals, reduce, age) => {
    dial3(age);
    let d2 = eye.distanceTo(centre2);
    booth.visible = d2 < 36, breathe(d2, t, heals, reduce);
  };
}

// palace.js
import * as T88 from "three";

// palace-art.js
var w = 1280, h3 = 1024, rect6 = (x, y, a2, d2) => [x / w, 1 - (y + d2) / h3, a2 / w, d2 / h3], titles2 = ["SUNDAY IN JUNE", "ON MARKET STREET"], ink6 = "#2d2320", red3 = "#92291c";
function marqueeArt() {
  let lamps = Array.from({ length: 7 }, (_, i) => [(i - 3) * 1.78, 1.31, i % 2 ? 0.36 : 0.248]), map = paint(w, h3, (g) => {
    let r2 = random(61846);
    for (let i = 0; i < 3; i++)
      g.save(), g.translate(0, i * 208), milkGlass2(g, i === 2 ? 103 : 68), i === 2 ? (letters(g, r2, titles2[0], 88, 1030, 65, ink6, 17), letters(g, r2, titles2[1], 184, 1154, 65, ink6, 17)) : (letters(g, r2, i ? "ADDED FEATURE" : "NOW PLAYING", 56, i ? 574 : 476, 36, red3, 11), letters(g, r2, titles2[i], 176, i ? 1118 : 1014, 93, ink6, 15)), g.restore();
    roundels(g), ceiling(g, lamps);
    for (let i = 0; i < 12500; i++)
      g.fillStyle = r2() < 0.32 ? "#5e331621" : "#fffbd620", g.fillRect(w * r2(), h3 * r2(), 0.6 + r2() * 2.7, 0.6 + r2() ** 4 * 3);
  });
  return {
    lit: basic(map),
    lamps,
    glass: rect6(16, 632, 144, 144),
    seal: rect6(184, 632, 144, 144),
    bill: (i) => rect6(8, i * 208 + 8, 1264, 192),
    soffit: (x, z) => [(640 + 88 * x) / w, 1 - (790 + 88 * z) / h3]
  };
}
function letters(g, r2, title, y, width, cap, color, gap) {
  g.font = "128px Block, sans-serif", g.textAlign = "center";
  let widths = [...title].map((c) => g.measureText(c).width), sx = (width - gap * (title.length - 1)) / widths.reduce((a2, b2) => a2 + b2), sy = cap / (g.measureText("H").actualBoundingBoxAscent || 90), x = 640 - width * 0.5;
  widths.forEach((advance, j) => {
    let a2 = sx * advance;
    g.save(), g.translate(x + a2 * 0.5, y + r2() * 1.5 - 0.75), g.rotate((r2() - 0.5) * 0.014), g.scale(sx, sy), g.fillStyle = "#5f351955", g.fillText(title[j], 2, 3.4), g.strokeStyle = g.fillStyle = color, g.lineWidth = 1.7, g.strokeText(title[j], 0, 0), g.fillText(title[j], 0, 0), g.restore(), x += a2 + gap;
  });
}
function milkGlass2(g, split) {
  let light3 = g.createLinearGradient(0, 0, 0, 208);
  for (let [k, c] of [[0, "#aa6735"], [0.12, "#ebc48b"], [0.45, "#ffeab6"], [0.84, "#f6d89a"], [1, "#aa6630"]])
    light3.addColorStop(k, c);
  g.fillStyle = light3, g.fillRect(0, 0, w, 208);
  for (let x = 128; x < w; x += 256) {
    let pool = g.createRadialGradient(x, 102, 8, x, 102, 141);
    pool.addColorStop(0, "#fffbe6ac"), pool.addColorStop(1, "#fff3c500"), g.fillStyle = pool, g.fillRect(x - 142, 0, 284, 208), line(g, "#8d512330", x - 127, 0, x - 127, 208, 3), line(g, "#ffffe577", x - 124, 0, x - 124, 208, 2);
  }
  for (let y of [14, split, 193])
    line(g, "#56351c33", 0, y + 3, w, y + 3, 5), line(g, "#78492279", 0, y, w, y, 2), line(g, "#fffde7ee", 0, y - 2, w, y - 2, 2);
  if (split === 68) for (let s of [-1, 1]) {
    g.save(), g.translate(640 + 338 * s, 38), g.scale(s, 1);
    for (let j = -1; j <= 1; j++) line(g, red3, 19, j * 6, 139 - 37 * Math.abs(j), j * 6, 3);
    g.rotate(Math.PI / 4), g.fillStyle = red3, g.fillRect(-8, -8, 16, 16), g.restore();
  }
}
function roundels(g) {
  let glass2 = g.createRadialGradient(88, 704, 0, 88, 704, 72);
  for (let [k, c] of [
    [0, "#fffef4"],
    [0.45, "#fffacd"],
    [0.69, "#ffd079"],
    [0.73, "#ffecaf"],
    [0.76, "#9e5825"],
    [0.81, "#643615"],
    [0.88, "#efbd66"],
    [0.96, "#64371d"],
    [1, "#51261b"]
  ])
    glass2.addColorStop(k, c);
  g.fillStyle = glass2, g.fillRect(8, 624, 160, 160), g.save(), g.translate(256, 704), g.fillStyle = "#70211c", g.fillRect(-80, -80, 160, 160);
  for (let i = 0; i < 32; i++)
    line(g, "#dc9844", 0, 51, 0, 66, 3), g.rotate(Math.PI / 16);
  for (let r2 of [48, 68])
    g.strokeStyle = "#ffdb89", g.lineWidth = 3, g.beginPath(), g.arc(0, 0, r2, 0, Math.PI * 2), g.stroke();
  g.strokeStyle = "#ffe3a0", g.lineWidth = 10, g.beginPath(), g.moveTo(-17, 34), g.lineTo(-17, -30), g.arc(6, -12, 18, -Math.PI / 2, Math.PI / 2), g.lineTo(-17, 6), g.stroke();
  for (let x of [-4, 4]) line(g, "#ffce73", x, 15, x, 31 - x, 3);
  g.restore();
}
function ceiling(g, lamps) {
  g.save(), g.translate(640, 790), g.scale(88, 88), g.beginPath(), g.rect(-7.3, -0.06, 14.6, 2.72), g.clip();
  let shade2 = g.createLinearGradient(0, 0, 0, 2.55);
  shade2.addColorStop(0, "#573524"), shade2.addColorStop(0.48, "#be8c5f"), shade2.addColorStop(1, "#6a3626"), g.fillStyle = shade2, g.fillRect(-7.3, -0.06, 14.6, 2.72);
  for (let z of [0.29, 0.48, 2.14, 2.33]) line(g, "#4f241d", -7, z, 7, z, 0.031);
  for (let [x, z, d2] of lamps) {
    g.save(), g.translate(x, z);
    let pool = g.createRadialGradient(0, 0, d2 * 0.46, 0, 0, 0.96);
    pool.addColorStop(0, "#ffedb5f2"), pool.addColorStop(0.4, "#ffd58065"), pool.addColorStop(1, "#ffb76300"), g.fillStyle = pool, g.fillRect(-1, -1, 2, 2);
    for (let [r2, c] of [[0.767, "#703924"], [0.724, "#ffdf9199"]]) {
      if (g.beginPath(), g.strokeStyle = c, g.lineWidth = 0.022, Math.abs(x) < 5) {
        g.moveTo(-r2 + 0.21, -r2);
        for (let j = 0; j < 4; j++)
          g.lineTo(r2 - 0.21, -r2), g.lineTo(r2, -r2 + 0.21), g.rotate(Math.PI / 2);
        g.closePath();
      }
      g.moveTo(r2 * d2 * 1.42, 0), g.arc(0, 0, r2 * d2 * 1.42, 0, Math.PI * 2), g.stroke();
    }
    g.restore();
  }
  g.restore();
}

// palace.js
var wine = 9907749, ox3 = 5578780, gilt3 = 15251560, brass12 = 11761724, seam3 = 4204579, nose2 = 4.84, back3 = 7.05, run2 = 2.69, rise2 = back3 - nose2, side2 = Math.hypot(run2, rise2);
function rim6(k, y) {
  let a2 = back3 + k * side2 / run2, f = nose2 + k * run2 / (side2 + rise2), z = 2.72 + k;
  return [[-a2, y, 0.03], [-f, y, z], [f, y, z], [a2, y, 0.03]];
}
function palace(b2) {
  let metal3 = new T88.MeshPhongMaterial({ vertexColors: !0, shininess: 34, specular: 7753264 }), art = marqueeArt();
  shell2(b2, metal3, art);
  let lens2 = opal2();
  boards(b2, metal3, art, lens2), fixtures(b2, metal3, art, lens2);
}
function shell2(b2, metal3, art) {
  let face2 = new T88.PlaneGeometry();
  function quad(a2, d2, e, f, color, ceiling2 = !1) {
    [f, e, a2, d2].forEach(([x, y, z], i) => {
      face2.attributes.position.setXYZ(i, x, y, z), ceiling2 && face2.attributes.uv.setXY(i, ...art.soffit(x, z));
    }), face2.computeVertexNormals(), b2.add(face2, 0, 0, 0, 1, 1, 1, color, ceiling2 ? art.lit : metal3);
  }
  let floor2 = rim6(-0.19, 4.055), ring2 = floor2;
  for (let [k, y, c] of [
    [-0.14, 4.01, brass12],
    [0.04, 4.01, ox3],
    [0.078, 4.04, gilt3],
    [0.078, 4.078, brass12],
    [0.036, 4.09, seam3],
    [0.036, 4.208, wine],
    [0.074, 4.216, ox3],
    [0.074, 4.245, gilt3],
    [6e-3, 4.266, seam3],
    [6e-3, 4.93, seam3],
    [0.074, 4.953, brass12],
    [0.074, 4.978, gilt3],
    [0.036, 4.99, ox3],
    [0.036, 5.1, wine],
    [0.094, 5.12, brass12],
    [0.094, 5.148, gilt3],
    [0.074, 5.164, ox3],
    [0.074, 5.21, wine],
    [0.13, 5.23, brass12],
    [0.13, 5.25, gilt3],
    [0.09, 5.26, brass12],
    [-0.19, 5.26, seam3],
    [-0.19, 4.245, 3746856]
  ]) {
    let next = rim6(k, y);
    for (let i = 0; i < 3; i++) quad(ring2[i], ring2[i + 1], next[i + 1], next[i], c);
    ring2 = next;
  }
  quad(...ring2, 4734006), quad(...floor2.reverse(), 16777215, !0);
}
function opal2() {
  let p2 = [0, 0, 0.36], uv = [0.5, 0.5], ix = [];
  for (let [r2, z] of [[0.345, 0.238], [0.5, 0]]) for (let i = 0; i < 8; i++) {
    let t = i * Math.PI / 4, x = r2 * Math.cos(t), y = r2 * Math.sin(t);
    p2.push(x, y, z), uv.push(0.5 + x, 0.5 + y);
  }
  for (let i = 1; i <= 8; i++) {
    let j = i % 8 + 1;
    ix.push(0, i, j, i, i + 8, j + 8, i, j + 8, j);
  }
  let g = new T88.BufferGeometry();
  return g.setAttribute("position", new T88.Float32BufferAttribute(p2, 3)), g.setAttribute("uv", new T88.Float32BufferAttribute(uv, 2)), g.setIndex(ix), g.computeVertexNormals(), g;
}
function boards(b2, metal3, art, lens2) {
  let rail = rim6(0, 0);
  for (let i = 0; i < 3; i++) {
    let [x, , z] = rail[i], [x1, , z1] = rail[i + 1], len = Math.hypot(x1 - x, z1 - z), u = (x1 - x) / len, v = (z1 - z) / len, rot2 = [0, -Math.atan2(v, u), 0], at = (s, y, k) => [x + u * s - v * k, y, z + v * s + u * k], spans = i === 1 ? [[0.18, nose2 - 0.5, 0], [nose2 + 0.5, len - 0.18, 1]] : i === 0 ? [[0.43, len - 0.18, 2]] : [[0.18, len - 0.43, 2]];
    for (let [a2, d2, copy] of spans) {
      let w2 = d2 - a2, n = Math.round(w2 / 0.165);
      b2.plane(...at((a2 + d2) / 2, 4.598, 0.018), w2, 0.662, 16777215, art.lit, rot2, art.bill(copy));
      for (let [s, dir] of [[a2, -1], [d2, 1]]) {
        b2.box(...at(s, 4.598, 0.034), 0.031, 0.705, 0.056, gilt3, metal3, rot2);
        let q2 = s + dir * 0.045;
        b2.rod(at(q2, 4.23, 0.02), at(q2, 4.96, 0.02), 0.024, brass12, metal3);
      }
      for (let y of [4.149, 5.045]) for (let j = 0; j < n; j++) {
        let pos3 = at(a2 + w2 * (j + 0.5) / n, y, 0.034), tint2 = (j * 7 + copy * 3 + (y > 5 ? 6 : 0)) % 19;
        b2.add(lens2, ...pos3, 0.091, 0.091, 0.091, tint2 === 0 ? 15308624 : tint2 < 6 ? 16767389 : 16777215, art.lit, rot2, art.glass);
      }
    }
  }
}
function fixtures(b2, metal3, art, lens2) {
  let drum2 = new T88.CylinderGeometry(0.5, 0.5, 1, 20);
  for (let side3 of [-1, 1]) {
    let x = side3 * nose2;
    b2.add(drum2, x, 4.63, 2.72, 0.234, 1.15, 0.234, wine, metal3);
    for (let y of [4.08, 4.23, 4.97, 5.14])
      b2.add(drum2, x, y, 2.72, 0.278, 0.036, 0.278, gilt3, metal3);
    b2.rod([x + side3 * 0.047, 4.22, 2.825], [x + side3 * 0.047, 4.98, 2.825], 0.018, gilt3, metal3);
    for (let [u, h4, z] of [[0.407, 1.038, 2.745], [0.279, 1.223, 2.762]])
      b2.box(side3 * u, 4.642, z, 0.137, h4, 0.146, ox3, metal3), b2.box(side3 * u, 4.642, z + 0.073, 0.054, h4 - 0.06, 0.029, gilt3, metal3);
  }
  b2.box(0, 4.657, 2.775, 0.43, 1.4, 0.156, brass12, metal3), b2.box(0, 4.657, 2.812, 0.379, 1.346, 0.102, wine, metal3);
  for (let x of [-0.09, 0, 0.09]) b2.box(x, 4.657, 2.863, 0.025, 1.304 - Math.abs(x), 0.018, gilt3, metal3);
  b2.add(drum2, 0, 4.598, 2.866, 0.685, 0.046, 0.685, gilt3, metal3, [Math.PI / 2, 0, 0]), b2.add(new T88.CircleGeometry(0.5, 32), 0, 4.598, 2.895, 0.628, 0.628, 1, 16777215, art.lit, null, art.seal);
  for (let [z, w2] of [[0.39, 12.86], [2.23, 9.78]]) b2.box(0, 4.044, z, w2, 0.034, 0.061, brass12, metal3);
  for (let [x, z, d2] of art.lamps)
    b2.add(drum2, x, 4.036, z, d2 + 0.093, 0.05, d2 + 0.093, brass12, metal3), b2.add(drum2, x, 4.009, z, d2 + 0.041, 0.03, d2 + 0.041, gilt3, metal3), b2.add(lens2, x, 3.994, z, d2, d2, d2 * 0.5, 16773074, art.lit, [Math.PI / 2, 0, 0], art.glass);
}

// fronts.js
function rows(xs, ys) {
  return ys.flatMap((pair) => xs.map((x) => [...x, ...pair]));
}
var elevations = {
  camera: {
    crop: [4, 31, 996, 969],
    cut: 619,
    hall: 4.25,
    trim: 3293746,
    relief: [[6, 620, 490, 711, 0.215], [497, 629, 994, 702, 0.202], [10, 711, 54, 964, 0.16], [454, 707, 487, 966, 0.16], [495, 695, 535, 966, 0.15], [630, 706, 660, 962, 0.11], [11, 29, 993, 96, 0.155]],
    glazing: [[58, 184, 718, 897, 16], [295, 447, 719, 895, 0], [666, 955, 727, 887]],
    doors: [241, 582],
    pipes: [486],
    upper: [
      ...rows([[93, 179], [328, 411]], [[140, 279], [405, 577]]),
      ...rows([[563, 639], [690, 766], [859, 936]], [[150, 291], [415, 585]])
    ]
  },
  cleaners: {
    crop: [5, 13, 996, 939],
    cut: 518,
    hall: 4.86,
    trim: 2513748,
    relief: [[6, 522, 481, 613, 0.15], [500, 527, 989, 611, 0.16], [490, 604, 527, 937, 0.14], [939, 607, 986, 937, 0.13], [208, 601, 228, 937, 0.13], [331, 608, 354, 937, 0.16]],
    glazing: [[16, 205, 626, 866], [541, 801, 630, 862, 1], [821, 929, 680, 876]],
    doors: [286, 395, 897],
    pipes: [482],
    upper: [
      ...rows([[40, 135], [264, 372]], [[117, 254], [358, 509]]),
      ...rows([[643, 742], [847, 948]], [[115, 248], [353, 505]])
    ]
  },
  jeweler: {
    crop: [28, 8, 953, 965],
    cut: 566,
    hall: 4.61,
    trim: 3417634,
    pipe: 3617578,
    lintel: 13746082,
    relief: [[32, 573, 949, 627, 0.17], [41, 630, 80, 962, 0.16], [361, 636, 397, 957, 0.16], [595, 628, 624, 960, 0.16], [898, 626, 941, 965, 0.16], [42, 323, 938, 335, 0.17]],
    glazing: [[91, 352, 710, 882, 9], [627, 888, 710, 882, 2]],
    doors: [497],
    pipes: [39, 944],
    upper: rows([[170, 259], [438, 528], [729, 820]], [[150, 306], [387, 557]])
  },
  post: {
    crop: [12, 10, 985, 954],
    cut: 567,
    hall: 5.22,
    trim: 11836022,
    pipe: 7827553,
    relief: [[31, 291, 962, 314, 0.158], [303, 317, 368, 949, 0.216], [625, 316, 690, 948, 0.218], [369, 590, 624, 657, 0.23], [39, 36, 972, 64, 0.12]],
    glazing: [[117, 286, 730, 891, 3], [724, 879, 731, 893], [408, 566, 699, 850]],
    doors: [498],
    pipes: [23],
    upper: [
      ...rows([[111, 267], [353, 625], [730, 886]], [[88, 248]]),
      ...rows([[111, 291], [388, 610], [714, 883]], [[375, 542]])
    ]
  },
  depot: {
    crop: [10, 15, 980, 951],
    cut: 571,
    trim: 3556918,
    relief: [[17, 578, 976, 648, 0.18], [263, 648, 287, 949, 0.19], [431, 647, 453, 949, 0.16], [507, 645, 526, 952, 0.17], [731, 644, 754, 952, 0.12], [946, 642, 974, 948, 0.15]],
    glazing: [[59, 252, 730, 860], [287, 424, 739, 857], [540, 706, 738, 866, 4], [765, 935, 722, 859]],
    doors: [347, 559],
    pipes: [22],
    upper: rows([[157, 227], [304, 375], [600, 676], [825, 894]], [[139, 264], [363, 510]])
  },
  diner: {
    crop: [16, 9, 987, 950],
    cut: 329,
    hall: 5.39,
    trim: 7958885,
    relief: [[29, 334, 968, 454, 0.211], [32, 461, 79, 938, 0.12], [925, 451, 965, 939, 0.12]],
    glazing: [[103, 273, 629, 829], [289, 650, 625, 833, 11], [661, 716, 629, 828], [760, 893, 609, 837]],
    pipes: [25],
    doors: [819],
    upper: rows([[149, 281], [448, 578], [749, 887]], [[70, 278]])
  },
  market: {
    crop: [7, 16, 996, 953],
    cut: 589,
    hall: 4.3,
    trim: 3485217,
    relief: [[13, 596, 459, 684, 0.11], [361, 673, 383, 943, 0.15], [523, 604, 993, 673, 0.178]],
    glazing: [[47, 322, 731, 892, 12], [708, 790, 717, 861]],
    doors: [410, 586],
    pipes: [484],
    upper: rows([[70, 144], [230, 274], [356, 431], [564, 633], [780, 844]], [[154, 280], [400, 542]])
  },
  bank: {
    crop: [0, 8, 1e3, 965],
    cut: 626,
    hall: 4.64,
    trim: 11903889,
    relief: [[118, 86, 172, 953, 0.12], [328, 61, 395, 952, 0.2], [593, 61, 657, 952, 0.2], [810, 99, 888, 953, 0.14]],
    glazing: [[183, 319, 784, 917, 13], [681, 803, 786, 911]],
    doors: [496],
    pipes: [],
    upper: [
      ...rows([[37, 105], [217, 288], [707, 777], [892, 960]], [[118, 226], [315, 425], [513, 611]]),
      ...rows([[458, 540]], [[118, 226], [315, 425]])
    ]
  },
  cinema: {
    crop: [24, 9, 964, 953],
    cut: 635,
    hall: 5.15,
    trim: 8933426,
    lintel: 13083521,
    relief: [
      [29, 30, 960, 85, 0.225],
      [29, 634, 960, 677, 0.255],
      [30, 677, 960, 741, 0.167],
      [425, 737, 557, 944, 0.244],
      [29, 88, 135, 631, 0.131],
      [240, 89, 303, 625, 0.129],
      [446, 89, 538, 628, 0.146],
      [667, 91, 729, 628, 0.118],
      [858, 90, 961, 628, 0.122],
      [28, 769, 101, 888, 0.131],
      [887, 769, 960, 889, 0.131]
    ],
    glazing: [[157, 201, 795, 874], [258, 327, 796, 874], [598, 633, 795, 872], [798, 846, 795, 872]],
    doors: [197, 349, 643, 805],
    pipes: [35],
    upper: rows([[151, 231], [322, 433], [552, 652], [745, 829]], [[111, 225], [310, 423], [512, 628]])
  },
  flowers: {
    crop: [11, 11, 999, 940],
    cut: 623,
    hall: 4.18,
    trim: 12434344,
    pipe: 5849145,
    relief: [
      [21, 23, 987, 82, 0.144],
      [15, 627, 481, 665, 0.26],
      [493, 631, 991, 661, 0.212],
      [129, 674, 460, 715, 0.078],
      [100, 705, 137, 937, 0.099],
      [456, 659, 491, 940, 0.114],
      [576, 671, 592, 935, 0.115]
    ],
    glazing: [[145, 259, 722, 883, 7], [346, 450, 722, 883], [602, 760, 693, 886], [780, 872, 713, 874]],
    doors: [89, 303, 533, 805, 944],
    pipes: [482],
    upper: rows([[88, 149], [291, 411], [543, 610], [719, 790], [899, 964]], [[167, 321], [429, 587]])
  },
  books: {
    crop: [13, 8, 987, 949],
    cut: 611,
    hall: 4.7,
    trim: 5003586,
    pipe: 3487269,
    relief: [
      [19, 13, 979, 52, 0.135],
      [21, 613, 975, 679, 0.171],
      [20, 678, 45, 943, 0.148],
      [471, 676, 532, 942, 0.152],
      [617, 681, 642, 940, 0.131],
      [949, 664, 978, 948, 0.135]
    ],
    glazing: [[53, 221, 747, 893], [338, 466, 747, 893], [648, 862, 705, 896, 5]],
    doors: [282, 571, 910],
    pipes: [985],
    upper: [
      ...rows([[78, 136], [231, 297], [386, 453], [544, 610], [698, 768], [851, 912]], [[524, 604]]),
      ...rows([[76, 136], [854, 914]], [[92, 216], [302, 432]]),
      ...rows([[234, 295], [385, 451], [544, 609], [701, 768]], [[92, 216], [302, 432]])
    ]
  },
  bakery: {
    crop: [17, 7, 954, 950],
    cut: 580,
    hall: 4.44,
    trim: 1515564,
    pipe: 4208687,
    relief: [
      [49, 8, 948, 78, 0.182],
      [22, 580, 939, 661, 0.203],
      [24, 657, 54, 940, 0.15],
      [362, 661, 384, 948, 0.132],
      [501, 666, 522, 947, 0.165],
      [791, 660, 812, 944, 0.146]
    ],
    glazing: [[63, 355, 706, 849, 6], [648, 777, 671, 849]],
    doors: [441, 579, 870],
    pipes: [41, 941],
    upper: rows([[218, 295], [478, 562], [779, 863]], [[124, 263], [374, 533]])
  },
  hotel: {
    crop: [0, 5, 998, 985],
    cut: 688,
    hall: 5.1,
    trim: 3494472,
    pipe: 7563346,
    relief: [
      [4, 686, 987, 756, 0.212],
      [7, 761, 991, 774, 0.138],
      [143, 760, 160, 981, 0.141],
      [309, 768, 336, 981, 0.174],
      [437, 754, 459, 980, 0.136],
      [555, 753, 575, 982, 0.121],
      [682, 759, 703, 984, 0.135],
      [821, 752, 851, 983, 0.115],
      [9, 6, 991, 39, 0.209]
    ],
    glazing: [
      [27, 143, 817, 931],
      [164, 302, 809, 932, 10],
      [346, 433, 812, 932],
      [586, 680, 814, 932],
      [717, 810, 829, 932],
      [857, 975, 809, 934]
    ],
    doors: [508, 770],
    pipes: [321],
    upper: rows([[72, 121], [170, 210], [264, 304], [369, 424], [477, 536], [589, 642], [695, 732], [782, 820], [882, 926]], [[65, 140], [185, 291], [346, 418], [464, 539], [590, 675]])
  },
  drugstore: {
    crop: [26, 5, 970, 947],
    cut: 534,
    hall: 4.79,
    trim: 2631458,
    pipe: 3682857,
    relief: [
      [33, 12, 959, 46, 0.123],
      [36, 542, 956, 631, 0.191],
      [34, 623, 58, 944, 0.135],
      [437, 626, 458, 945, 0.124],
      [564, 631, 586, 942, 0.135],
      [837, 625, 851, 943, 0.135],
      [938, 627, 962, 942, 0.13]
    ],
    glazing: [[67, 433, 640, 862], [598, 828, 639, 851, 8], [470, 535, 728, 839], [868, 922, 730, 830]],
    doors: [503, 896],
    pipes: [965],
    upper: rows([[98, 169], [317, 378], [462, 523], [603, 663], [729, 789], [850, 910]], [[106, 211], [326, 501]])
  }
}, frontages = [
  [-1, 8, "hotel", 22.54, 6, -1.32, [[0.12, 3.91, 3.41, 2114873, 2.05, !1]], null, 0.29],
  [1, 8, "books", 15.74, 10, 0.06, null, [[-2.706, 7.918, 4.64, 2, 3.96, -1], [2.66, 7.918, 4.535, 2, 3.96, 1]], 0.07],
  [-1, -8, "camera", 12.16, 0, -0.41, [[4.11, 3.64, 7.13, 8992554, 1.98]], null, 0.22],
  [1, -8, "diner", 9.74, 7, -6.4, [[-1.41, 3.81, 10.33, 11287584, 2.12, !0]], null, 0.09],
  [-1, -24, "cinema", 17.12, 5, -0.12, null, null, 0.37],
  [1, -24, "cleaners", 12.17, 1, -0.42, [[-4, 3.94, 7.82, 12487742, 1.51]], null, 0.19],
  [-1, -40, "jeweler", 13.18, 2, 6.58, [[-4.94, 3.52, 4.77, 2377781, 1.22, !1], [4.94, 3.52, 4.77, 2377781, 1.22, !1]]],
  [1, -40, "market", 13.45, 8, -6.82, [[-4.8, 3.61, 5.45, 3563072, 1.83]], [[-5.197, 4.964, 4.47, 2, 4.162], [3.379, 4.964, 4.73, 2, 4.162]], 0.08],
  [-1, -56, "flowers", 12.85, 11, 0.17, [[-4.05, 3.31, 7.45, 10044737, 1.69]], null, 0.26],
  [1, -56, "post", 14.49, null, 0, null, null, 0.48],
  [-1, -72, "depot", 11.68, 4, 6.62, [[-3.73, 3.52, 7.54, 2708804, 1.73, !0]]],
  [1, -72, "drugstore", 12.67, 12, -0.68, null, [3.68, 5.19, 4.17, 2, 4.04], 0.24],
  [-1, -88, "bakery", 12.91, 9, -1.95, null, null, 0.3],
  [1, -88, "bank", 18.79, null, 0]
];

// architecture.js
function brick() {
  let m = paint(512, 512, (g, w2, h4) => {
    let r2 = random(291);
    g.fillStyle = "#987f6a", g.fillRect(0, 0, w2, h4);
    for (let j = 0; j < 16; j++) for (let i = -1; i < 7; i++) {
      let x = (i + j % 2 * 0.5) * w2 / 6, y = j * 32;
      g.fillStyle = ["#814934", "#91523e", "#773e2f", "#86503a", "#6d4436"][r2() * 5 | 0], g.fillRect(x + 1, y + 1, 83, 30), line(g, "#eab1844d", x + 3, y + 3, x + 82, y + 3, 2), line(g, "#140e0966", x + 3, y + 30, x + 82, y + 30, 2);
    }
    for (let i = 0; i < 55e3; i++)
      g.fillStyle = r2() > 0.5 ? "#c6ae9845" : "#190e0750", g.fillRect(r2() * w2, r2() * h4, r2() * 2, 1.5);
  });
  return m.wrapS = m.wrapT = T89.RepeatWrapping, mat(m, { side: T89.DoubleSide });
}
function shop(b2, photo, materials2, cfg, height2, name) {
  let { crop: [l, t, r2, d2], cut: cut3, trim: trim3 = 9136977, hall = 4.35 } = cfg, elevation2 = courses(name, photo, materials2.grit, hall), X = (p2) => (p2 - l) * 16 / (r2 - l) - 8, Y = (p2) => p2 >= cut3 ? (d2 - p2) / (d2 - cut3) * hall : hall + (height2 - hall) * (cut3 - p2) / (cut3 - t), rect7 = (a2, b3, c, e) => [(a2 - l) / (r2 - l), (d2 - e) / (d2 - t), (c - a2) / (r2 - l), (e - b3) / (d2 - t)], panel3 = (x1, y1, x2, y2, z, skin2 = !1) => {
    let w2 = X(x2) - X(x1), h4 = Y(y1) - Y(y2), x = (X(x1) + X(x2)) / 2, y = (Y(y1) + Y(y2)) / 2;
    !skin2 && z > 0.02 && b2.box(x, y, z / 2, w2, h4, z - 6e-3, trim3), b2.plane(x, y, z, w2, h4, 16777215, elevation2, null, rect7(x1, y1, x2, y2));
  };
  openings(cfg, panel3);
  let left = l;
  for (let [x1, x2, y1, y2, id] of cfg.glazing || [])
    roomDepth(id) && (panel3(left, cut3, x1, d2, 0.012), panel3(x1, cut3, x2, y1, 0.012), panel3(x1, y2, x2, d2, 0.012), left = x2);
  panel3(left, cut3, r2, d2, 0.012);
  for (let [x1, y1, x2, y2, z] of cfg.relief || []) panel3(x1, y1, x2, y2, z);
  for (let [x1, x2, y1, y2, caseId] of cfg.glazing || []) {
    let w2 = X(x2) - X(x1), h4 = Y(y1) - Y(y2), x = X(x1) + w2 / 2, y = Y(y2) + h4 / 2, z = caseId === void 0 ? 0.105 : materials2.case(b2, caseId, x, y, w2, h4, trim3);
    if (b2.plane(x, y, z, w2, h4, 16777215, materials2.glass), materials2.lay(b2.basis, caseId, x, y, z, w2, h4), caseId === 11 && b2.plane(x, y, z - 5e-4, w2, h4, 16777215, materials2.sash), caseId !== void 0) continue;
    b2.box(x, Y(y2) - 0.035, 0.12, w2 + 0.1, 0.07, 0.24, trim3);
    for (let a2 of [X(x1), X(x2)]) b2.box(a2, y, 0.058, 0.029, h4, 0.129, trim3);
    b2.box(x, Y(y2) + 0.021, 0.105, w2, 0.014, 0.025, 13082459);
  }
  for (let [i, [x1, x2, top4, sill2]] of (cfg.upper || []).entries()) {
    let a2 = X(x1), e = X(x2), y = Y(sill2);
    materials2.upper.open(b2, name, i, a2, y, e - a2, Y(top4) - y, cfg, materials2.glass);
  }
  for (let x of cfg.doors || [])
    b2.box(X(x), 0.064, 0.237, 1.64, 0.12, 0.49, 8681836), b2.box(X(x), 0.143, 0.157, 1.62, 0.04, 0.32, 12758162), b2.box(X(x) + 0.44, 1.14, 0.074, 0.071, 0.54, 0.032, 7556651), b2.rod([X(x) + 0.44, 0.99, 0.122], [X(x) + 0.44, 1.34, 0.122], 0.021, 14922595);
  for (let x of cfg.pipes || [l + 10]) {
    let u = X(x), c = cfg.pipe || 5719863;
    b2.rod([u, 0.28, 0.205], [u, height2 - 0.16, 0.205], 0.068, c, null, 10), b2.rod([u, 0.31, 0.2], [u, 0.13, 0.35], 0.068, c);
    for (let y = 0.6; y < height2; y += 1.65) b2.box(u, y, 0.175, 0.186, 0.048, 0.24, 4012081);
  }
  for (let [offset, w2, h4, z, c] of [[-0.07, 0.07, 0.145, 0.16, 7558209], [0.073, 0.11, 0.124, 0.23, 12954759], [0.21, 0.15, 0.16, 0.21, 5850415]])
    b2.box(0, height2 + offset, z, 16 + w2, h4, 0.48, c);
  for (let j = -7.85; j < 7.97; j += 0.48) b2.box(j, height2 - 0.21, 0.146, 0.112, 0.27, 0.28, 9993824);
  b2.box(0, hall - 0.02, 0.124, 16, 0.077, 0.27, trim3);
}
function roof2(b2, h4, index, r2) {
  let x02 = r2() * 9 - 4.5;
  for (let j = 0; j < 3; j++) {
    let x = r2() * 13 - 6, z = -0.73 - r2() * 3, rise3 = 0.76 + r2() * 1.9;
    b2.box(x, h4 + rise3 / 2, z, 0.58, rise3, 0.67, 7947056), b2.box(x, h4 + rise3, z, 0.702, 0.11, 0.77, 5652785), b2.box(x + 0.125, h4 + rise3 + 0.16, z, 0.216, 0.31, 0.21, 10045737);
  }
  if (index % 4 === 1) {
    let seg = new T89.CylinderGeometry(1, 1, 1, 32, 1, !0);
    for (let i = 0; i < 4; i++) {
      let u = x02 + (i % 2 ? 1 : -1), v = -2.7 + (i < 2 ? -1 : 1);
      b2.box(u, h4 + 1.44, v, 0.156, 2.88, 0.156, 4405553), b2.rod([u, h4, v], [2 * x02 - u, h4 + 2.73, v], 0.061, 2696484);
    }
    b2.box(x02, h4 + 2.72, -2.7, 3.64, 0.17, 3.64, 3747367), b2.add(seg, x02, h4 + 4.4, -2.7, 1.64, 3.26, 1.64, 7754045);
    for (let i = 0; i < 8; i++) b2.add(seg, x02, h4 + 2.95 + i * 0.418, -2.7, 1.675, 0.058, 1.675, 3353893);
    for (let i = 0; i < 31; i++) {
      let a2 = i * 2 * Math.PI / 31;
      b2.box(x02 + Math.cos(a2) * 1.64, h4 + 4.4, -2.7 + Math.sin(a2) * 1.64, 0.044, 3.21, 0.044, 4864302);
    }
    b2.add(new T89.ConeGeometry(1.9, 0.92, 32), x02, h4 + 6.5, -2.7, 1, 1, 1, 6250584);
    for (let i = -1; i <= 1; i += 2) b2.box(x02 + 0.27 * i, h4 + 3.05, -2.7 + 1.81, 0.044, 6.12, 0.044, 2565667);
    for (let y = 0.21; y < 6.13; y += 0.29) b2.box(x02, h4 + y, -2.7 + 1.81, 0.54, 0.031, 0.032, 4338730);
  } else if (index % 3 === 0) {
    b2.box(x02, h4 + 1.3, -2.2, 0.039, 2.6, 0.04, 3420978);
    for (let y = 1.8; y < 2.55; y += 0.22) b2.box(x02, h4 + y, -2.2, 0.48 + y * 0.37, 0.028, 0.03, 4802110);
  }
}
async function architecture(scene, compact, breathe, picture) {
  let b2 = new Batch(), strip3 = elevation(b2), r2 = random(646), textures = {}, names = Object.keys(elevations), cursor = 0, booth;
  async function fetchNext() {
    for (; cursor < names.length; ) {
      let name = names[cursor++], tex = await texture("walls/" + name + ".webp", !1, 8);
      if (compact && tex.image.width > 1050) {
        let c = document.createElement("canvas");
        c.width = 1024, c.height = Math.round(tex.image.height * 1024 / tex.image.width), c.getContext("2d").drawImage(tex.image, 0, 0, c.width, c.height), tex.image = c, tex.needsUpdate = !0;
      }
      textures[name] = tex;
    }
  }
  let [stock2, glass2, table3, china3, backbar, upper, grit, lifting, duck] = await Promise.all([cases(compact), plateGlass(compact), texture("scene/table.webp", !1, 6), texture("scene/dinnerware.webp", !1, 6), texture("scene/backbar.webp", !1, 5), upstairs2(scene, picture), texture("scene/masonry.webp", !0, 5), texture("scene/lifting.webp", !1, 6), texture("scene/duck.webp", !0, 8), fetchNext(), fetchNext(), fetchNext()]);
  await breathe();
  let cloth2 = draper(duck), print = new Batch(), across2 = mat(glass2.across, { side: T89.DoubleSide });
  grit.colorSpace = T89.NoColorSpace;
  let { lay, mend } = flaking(scene, lifting), materials2 = { upper, grit, lay, brick: brick(), type: lettering(), case: (...args) => stock2.fit(...args, glass2.across), glass: glass2.mat, sash: insideWindow(glass2.bounce) };
  await breathe();
  for (let [i, row2] of frontages.entries()) {
    let [side3, z, name, h4, sign, signX, shade2, fire, stepBack = 0] = row2, x = side3 * (11.25 + stepBack), yaw = -side3 * Math.PI / 2;
    anchor(textures[name], x, z), b2.basis = new T89.Matrix4().makeRotationY(yaw).setPosition(x, 0.15, z), print.basis = b2.basis;
    let u = (side3 > 0 ? z + 96 : 16 - z) / 112;
    if (print.plane(0, h4 * 0.5, 0.022, 16.01, h4, 16775149, across2, null, [u - 8 / 112, side3 > 0 ? 0.5 : 0, 16 / 112, h4 / 48]), print.box(0, h4 - 0.09, -0.077, 16.01, 0.187, 0.36, 5848363), print.box(0, h4 * 0.5, -0.517, 16, h4, 1, 5850934), sign !== null && blade2(print, materials2.type, sign, signX, sign === 5 ? 8.52 : 7.18, sign === 5 ? 1.36 : 1), shade2) for (let [a2, y, w2, c, l, striped = !0] of shade2) {
      let count = striped ? Math.round(w2 / 0.32) : 1, step = w2 / count, pitch3 = Math.atan2(0.95, l), len = Math.hypot(0.95, l);
      for (let j = 0; j < count; j++) {
        let u2 = a2 + (j + 0.5) * step - w2 * 0.5, dye = j % 2 ? 15324847 : c;
        print.plane(u2, y - 0.491, l * 0.5 + 0.013, step + 2e-3, len, dye, print.flat, [Math.PI / 2 + pitch3, 0, 0]), print.plane(u2, y - 1.092, l + 0.04, step + 2e-3, 0.284, dye);
      }
    }
    let depth = Math.max(1.92, ...(elevations[name].glazing || []).map((a2) => roomDepth(a2[4])));
    b2.box(0, h4 / 2, -4.056 - depth * 0.5, 16.01, h4, 8.11 - depth, 7492424);
    for (let side22 of [-1, 1]) b2.plane(side22 * 8.015, h4 / 2, -4, 8.14, h4, 11574927, materials2.brick, [0, side22 * Math.PI * 0.5, 0], [0, 0, 4.07, h4 * 0.5]);
    if (shop(b2, textures[name], materials2, elevations[name], h4, name), name === "diner" && (booth = breakfast(scene, b2.basis, table3, china3, backbar, glass2.across)), name === "camera" && contactPrint(b2, table3), sign === 5 && palace(b2), sign !== null && blade2(b2, materials2.type, sign, signX, sign === 5 ? 8.52 : 7.18, sign === 5 ? 1.36 : 1), shade2) for (let arr of shade2) awning(b2, cloth2, ...arr);
    if (fire) for (let flight of Array.isArray(fire[0]) ? fire : [fire]) escape(b2, ...flight);
    strip3.section(), roof2(b2, h4, i, r2), strip3.section(), i % 5 === 4 && await breathe();
  }
  let block = b2.flush(scene), duplicate = print.flush(scene, !1);
  strip3.index(block), cloth2.mount(block), duplicate.name = "In the wet stone • reflected row";
  function roadLayers() {
    scene.traverse((o) => {
      o.layers.isEnabled(0) && !o.userData.dry && o.layers.enable(6);
    }), block.traverse((o) => o.layers.disable(6)), duplicate.traverse((o) => o.layers.set(6));
  }
  return block.name = "Market Street • storefronts and roofs", { ...stock2, mend, pin: upper.pin, rooms: upper.project, cameras: stock2.shop(scene), roadLayers, bounce: glass2.bounce, across: glass2.across, booth, clock: stock2.mount(block) };
}

// world.js
async function build(canvas, small, reduce, print, opening) {
  let breathe = () => pauseForPaint(opening);
  await breathe();
  let renderer = new T90.WebGLRenderer({ canvas, antialias: !1, powerPreference: "high-performance", alpha: !1 });
  renderer.capabilities.getMaxAnisotropy(), renderer.outputColorSpace = T90.SRGBColorSpace, renderer.info.autoReset = !1, renderer.shadowMap.enabled = !0, renderer.shadowMap.type = T90.PCFShadowMap, renderer.shadowMap.autoUpdate = !1;
  let look2 = new T90.Vector3(), scene = new T90.Scene(), camera = new T90.PerspectiveCamera(63, 1, 0.047, 268);
  scene.background = new T90.Color(591620), scene.fog = new T90.FogExp2(14403752, 0.015);
  let hemi = new T90.HemisphereLight(12966900, 14924177, 1.76), sun = new T90.DirectionalLight(16769708, 2.28);
  sun.target.position.set(0, 0, -37), sun.position.set(-38, 52, -65), sun.castShadow = !0;
  let sm = sun.shadow, orth = sm.camera;
  Object.assign(orth, { left: -52, right: 52, bottom: -48, top: 48, near: 1, far: 149 }), sm.mapSize.setScalar(small ? 1536 : 2560), sm.bias = -23e-5, sm.normalBias = 0.052, sm.radius = 2.1, orth.updateProjectionMatrix(), scene.add(hemi, sun, sun.target);
  let bodies = await pressCars(breathe);
  leadTime(bodies.cost), await breathe();
  let [pulp, setts, horizon, people2, stock2, emulsion, cement, scraps, passengers, evidence, benches2, tailor3, cotton, drivers, news3, fitting, stockEdge, fringe3, skin2] = await Promise.all([
    texture("scene/pulp.webp", !0, 4),
    texture("scene/setts.webp", !0, 8),
    distance(scene),
    makeCrowd(scene),
    architecture(scene, small, breathe, print.canvas),
    reduce ? null : texture("scene/emulsion.webp", !0, 4),
    texture("scene/cement.webp", !1, 6),
    texture("scene/scraps.webp", !1, 4),
    commuters(),
    texture("scene/evidence.webp", !1, 6),
    texture("scene/benches.webp", !1, 6),
    portraits(),
    texture("scene/selvage.webp", !1, 6),
    motorists(),
    texture("scene/postbag.webp", !1, 6),
    readers(),
    texture("scene/deckle.webp", !1, 6),
    reduce ? null : texture("scene/fringe.webp", !1, 2),
    texture("scene/coachskin.webp", !0, 4)
  ]);
  await breathe();
  let film = makeFilm(renderer, pulp, small, print, reduce), fibers = reduce ? null : makeFibers(emulsion, small, fringe3);
  await pauseForPaint(opening), cotton.wrapS = stockEdge.wrapS = T90.MirroredRepeatWrapping;
  let street2 = makePaving(scene, setts, small, cement, cotton, stockEdge);
  await breathe();
  let east = corner(scene, pulp), gutter = streetLife(street2.root, scraps);
  await pauseForPaint(opening);
  let press2 = printShop();
  await breathe();
  let furniture2 = makeFurniture(scene, press2);
  await pauseForPaint(opening), skin2.colorSpace = T90.NoColorSpace;
  let traffic = makeTraffic(scene, passengers, drivers, stock2.across, setts, skin2, bodies), vehicles = [traffic.tram, ...traffic.cars];
  await pauseForPaint(opening);
  let exchange = await tailor3(scene, breathe), post = await fitting(scene, news3, breathe), keepsakes = makeKeepsakes(scene, evidence, benches2, scraps, news3), sunlight = inPassing(scene, reduce);
  stock2.bounce.include(hemi, sun, people2.group, exchange.root, post.root, ...vehicles), stock2.roadLayers();
  let perf = { frames: 0, draws: 0, triangles: 0, textures: 0, quality: 1, width: 0, height: 0, fps: 0, slow: 0 }, aspect = 1, fov = 63, quality = 1, last = 0, elapsed = 0, frames = 0, slow = 0, fast = 0, warm = 2, resize = () => {
    aspect = innerWidth / Math.max(1, innerHeight), fov = clamp(64 + (1.35 - aspect) * 25, 58, 87);
    let dpr = Math.min(small ? 1.65 : 1.5, devicePixelRatio, Math.sqrt((small ? 135e4 : 262e4) / (innerWidth * innerHeight))), w2 = Math.round(innerWidth * dpr * quality), h4 = Math.round(innerHeight * dpr * quality);
    renderer.setSize(w2, h4, !1), camera.aspect = aspect, camera.fov = fov, camera.updateProjectionMatrix(), film.resize(w2, h4), street2.resize(w2, h4), perf.width = w2, perf.height = h4, perf.quality = quality, warm = 1.5;
  }, pacing = (dt) => {
    if (dt > 0.23 || dt <= 0) {
      elapsed = frames = 0;
      return;
    }
    if (elapsed += dt, frames++, elapsed < 1.14) return;
    let hz = frames / elapsed;
    perf.fps = +hz.toFixed(1), warm <= 0 ? (slow = hz < 42 ? slow + 1 : 0, fast = hz > 56 ? fast + 1 : 0, (slow >= 2 && quality > 0.67 || fast >= 17 && quality < 1) && (quality = clamp(quality + (slow >= 2 ? -0.135 : 0.06), 0.64, 1), slow = fast = 0, resize())) : warm -= elapsed, elapsed = frames = 0;
  };
  resize(), camera.position.set(0, 1.67, 4), camera.rotation.order = "YXZ";
  let sky0 = new T90.Color(14667182), sky1 = new T90.Color(13818078);
  function frame4(s) {
    let { time: t, restored: r2, heals, phase } = s;
    upstairs(s.loft), stock2.rooms(s.loft, t, heals, reduce, camera), renderer.info.reset(), camera.getWorldDirection(look2);
    let macro = phase === "intro" && !reduce ? 1 - smooth(8.41, 11.21, s.clock) : 0;
    if (macro && (film.valley(), fibers.render(renderer, s.clock, aspect, fov)), macro < 1) {
      camera.fov !== fov - s.zoom && (camera.fov = fov - s.zoom, camera.updateProjectionMatrix()), camera.updateMatrixWorld(), scene.fog.color.lerpColors(sky0, sky1, r2), scene.fog.density = 0.0145 - 77e-4 * r2, east(heals[0]), street2.slips.update(heals), street2.slips.lens(camera), gutter(camera), stock2.mend(camera, heals), t > 0 && stock2.update(camera, t), people2.update(t, heals, camera.position, reduce, street2.slips.open, look2), traffic.update(
        t,
        heals,
        camera.position,
        street2.slips.open,
        reduce,
        s.feet,
        phase,
        look2
      );
      let wheelDist = 1 / 0, eye = camera.position;
      if (look2.y < 0.42 && eye.y < 5) for (let car of traffic.cars) {
        let { x, z } = car.position, dx = x - eye.x, dz = z - eye.z;
        if (car.userData.fade.value < 0.05 || dx * look2.x + dz * look2.z < -2.64) continue;
        let d2 = Math.hypot(Math.max(0, Math.abs(dx) - 0.96), Math.max(0, Math.abs(dz) - 2.38), Math.max(0, eye.y - 1.51));
        wheelDist = Math.min(wheelDist, d2);
      }
      visible(skin2, wheelDist), small && fitLabels(camera, wheelDist), exchange.update(traffic.courier, camera, look2), post.update(t, heals, camera, reduce, s.readAt), furniture2.update(t, r2, camera.position, camera.fov, camera), horizon.update(t, r2, camera.position, reduce, furniture2.elapsed, heals), stock2.clock(camera.position, furniture2.elapsed, camera.fov), stock2.booth(camera.position, t, heals, reduce, furniture2.elapsed), stock2.cameras.update(camera.position), keepsakes.update(t, heals, reduce, camera.position), traffic.lens(camera, furniture2.elapsed, !renderer.shadowMap.needsUpdate);
      let expose = renderer.shadowMap.needsUpdate;
      renderer.shadowMap.needsUpdate = !1, stock2.bounce.render(renderer, scene, camera, t, quality), renderer.shadowMap.needsUpdate = expose, street2.reflect(renderer, camera, t, quality);
      let slide3 = stock2.cameras.slide;
      camera.position.x < -11.55 && slide3.behind(camera) ? (traffic.lens(camera, furniture2.elapsed, !1, 0.396), slide3.render(renderer, scene, camera, t, quality), traffic.lens(camera, furniture2.elapsed, !1, 0.237)) : traffic.lens(camera, furniture2.elapsed), sunlight(camera, s), film.begin(), renderer.render(scene, camera), sunlight();
    }
    t > 0 && refine(camera, look2, t, renderer), film.show(camera, t, r2, macro, heals, reduce, s.clock, s.subject, traffic.courier), perf.draws = renderer.info.render.calls, perf.triangles = renderer.info.render.triangles, perf.textures = renderer.info.memory.textures, perf.frames++;
  }
  let zero = { time: 0, restored: 0, heals: [0, 0, 0, 0, 0], phase: "walk", clock: 0, zoom: 0 };
  street2.slips.update(zero.heals), await pauseForPaint(opening), small && await binder(scene, opening), await preflight(renderer, scene, camera, film, fibers, opening), await pauseForPaint(opening), reduce || frame4({ ...zero, phase: "intro", clock: 6 }), await pauseForPaint(opening), renderer.shadowMap.needsUpdate = !0, frame4(zero), cutToFrame(scene), canvas.addEventListener("webglcontextlost", () => {
    unbind(
      scene,
      film.surfaces,
      film.stock,
      street2.target,
      stock2.bounce.target,
      fibers?.scene,
      fibers?.stock,
      stockBindings()
    );
  });
  let refresh = () => {
    renderer.shadowMap.needsUpdate = !0, stock2.bounce.reset(), stock2.cameras.slide.reset(), resize();
  };
  return {
    perf,
    scene,
    camera,
    renderer,
    swing: stock2.cameras.slide.swing,
    inFocus,
    pin: stock2.pin,
    windowShot: film.expose,
    take: (n) => stock2.cameras.slide.expose(renderer, n),
    focused: stock2.cameras.slide.ready,
    traffic,
    exchange,
    post,
    vehicles,
    street: street2,
    people: people2,
    furniture: furniture2,
    keepsakes,
    frame: frame4,
    resize,
    pacing,
    refresh,
    baseFov: () => fov,
    project(t) {
      camera.getWorldDirection(look2), refine(camera, look2, t, renderer);
    },
    retireIntro() {
      discardMacro(), film.retire(), fibers?.dispose();
    },
    status() {
      let q2 = traffic.courier;
      return {
        ...perf,
        forming: Math.round(bodies.cost),
        delivery: [q2.x, q2.foot, q2.at].map((x) => +x.toFixed(3)),
        resident: stats(),
        displays: stock2.info(),
        people: people2.count,
        tramZ: +traffic.tram.position.z.toFixed(2),
        cars: traffic.cars.map((car) => +car.position.z.toFixed(2)),
        eye: camera.position.toArray().map((n) => +n.toFixed(3)),
        angles: [camera.rotation.y, camera.rotation.x, camera.fov].map((n) => +n.toFixed(3))
      };
    }
  };
}

// taps.js
function taps(stage2) {
  let held = /* @__PURE__ */ new Map(), take = (e) => {
    for (let t of e.changedTouches) {
      let b2 = t.target.closest?.("button");
      b2 && !b2.disabled && !b2.closest("[inert]") && held.set(t.identifier, {
        b: b2,
        x: t.clientX,
        y: t.clientY,
        time: performance.now(),
        drag: !1
      });
    }
  }, far = (p2, t) => Math.hypot(t.clientX - p2.x, t.clientY - p2.y) > 11, move = (e) => {
    if (held.size)
      for (let t of e.changedTouches) {
        let p2 = held.get(t.identifier);
        p2 && far(p2, t) && (p2.drag = !0);
      }
  }, release = (e) => {
    if (held.size)
      for (let t of e.changedTouches) {
        let p2 = held.get(t.identifier);
        p2 && (held.delete(t.identifier), !(e.type === "touchcancel" || !e.cancelable) && (e.preventDefault(), !(p2.drag || far(p2, t) || performance.now() - p2.time > 750) && (!p2.b.isConnected || p2.b.disabled || p2.b.closest("[inert]") || p2.b.contains(document.elementFromPoint(t.clientX, t.clientY)) && p2.b.click())));
      }
  };
  stage2.addEventListener("touchstart", take, { passive: !0 }), stage2.addEventListener("touchmove", move, { passive: !0 }), stage2.addEventListener("touchend", release, { passive: !1 }), stage2.addEventListener("touchcancel", release, { passive: !0 }), addEventListener("blur", () => held.clear());
}

// input.js
var navKeys = /* @__PURE__ */ new Set(["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowRight", "ArrowLeft", "ShiftLeft", "ShiftRight", "KeyQ", "KeyZ"]);
function input(actions) {
  taps($("#stage"));
  let pad2 = $("#stick"), nub = $("#nub"), gl = $("#gl"), scope = $("#scope"), keys = /* @__PURE__ */ new Set(), look2 = null, stick = null, lx = 0, ly = 0, ox4 = 0, oy = 0, start = 0, touch = matchMedia("(pointer:coarse)").matches || navigator.maxTouchPoints > 0, axis2 = { x: 0, y: 0, dx: 0, dy: 0, zoom: !1, sprint: !1, touch };
  $("#stage").classList.toggle("touch", touch);
  let magnify = !1;
  function zoomButton(on) {
    magnify !== on && (magnify = on, scope.setAttribute("aria-pressed", String(on)), scope.setAttribute("aria-label", on ? "Return to the wide view" : "Zoom in on the street"));
  }
  scope.onclick = () => {
    actions.active() && zoomButton(!magnify), scope.blur();
  };
  function resetKnob() {
    axis2.x = axis2.y = 0, stick = null, nub.style.transform = "";
  }
  function clear() {
    keys.clear(), look2 = null, resetKnob(), zoomButton(!1), axis2.dx = axis2.dy = 0, axis2.zoom = !1;
  }
  function detect(e) {
    e.pointerType === "touch" && !axis2.touch && (axis2.touch = !0, $("#stage").classList.add("touch"));
  }
  function steer(e) {
    let r2 = pad2.getBoundingClientRect(), limit = (r2.width - 44) / 2, x = (e.clientX - r2.left - r2.width / 2) / limit, y = (e.clientY - r2.top - r2.height / 2) / limit, len = Math.hypot(x, y);
    len > 1 && (x /= len, y /= len), nub.style.transform = "translate(" + x * limit + "px," + y * limit + "px)", axis2.x = len > 0.1 ? x : 0, axis2.y = len > 0.1 ? -y : 0;
  }
  pad2.addEventListener("pointerdown", (e) => {
    !actions.active() || stick != null || (detect(e), pad2.setPointerCapture(e.pointerId), stick = e.pointerId, steer(e));
  }), pad2.addEventListener("pointermove", (e) => {
    e.pointerId === stick && steer(e);
  }), gl.addEventListener("pointerdown", (e) => {
    !actions.active() || look2 != null || (detect(e), gl.setPointerCapture(e.pointerId), look2 = e.pointerId, ox4 = lx = e.clientX, oy = ly = e.clientY, start = performance.now(), e.button === 2 && (axis2.zoom = !0, start = -1e5));
  }), gl.addEventListener("contextmenu", (e) => e.preventDefault()), gl.addEventListener("pointermove", (e) => {
    if (e.pointerId !== look2 || !actions.active()) return;
    let f = e.pointerType === "touch" ? 3.34 / Math.max(425, Math.min(innerWidth, innerHeight)) : 2.9 / Math.min(1024, Math.max(600, innerHeight)), k2 = axis2.zoom || magnify ? 0.46 : 1;
    axis2.dx -= (e.clientX - lx) * f * k2, axis2.dy -= (e.clientY - ly) * f * k2, lx = e.clientX, ly = e.clientY;
  });
  for (let name of ["pointerup", "pointercancel", "lostpointercapture"]) addEventListener(name, (e) => {
    e.pointerId === stick && resetKnob(), e.pointerId === look2 && (look2 = null, axis2.zoom = !1, name === "pointerup" && performance.now() - start < 420 && Math.hypot(ox4 - e.clientX, oy - e.clientY) < 9 && actions.tap(e.clientX, e.clientY));
  });
  addEventListener("blur", clear), addEventListener("keydown", (e) => {
    if (!(e.ctrlKey || e.altKey || e.metaKey)) {
      if (e.repeat && (e.key === "Enter" || e.code === "Space") && document.activeElement?.tagName === "BUTTON") {
        e.preventDefault();
        return;
      }
      if (e.code === "Escape") {
        e.preventDefault(), e.repeat || actions.escape();
        return;
      }
      if (e.code === "KeyM") {
        e.repeat || actions.mute();
        return;
      }
      if (!actions.active()) {
        (e.code === "Space" || e.code === "Enter") && document.activeElement?.tagName !== "BUTTON" && (e.preventDefault(), e.repeat || actions.confirm());
        return;
      }
      if (navKeys.has(e.code)) {
        keys.add(e.code), e.preventDefault();
        return;
      }
      (e.code === "Space" || e.code === "Enter") && document.activeElement?.tagName === "BUTTON" || (["Space", "Enter", "KeyE"].includes(e.code) && (e.preventDefault(), e.repeat || actions.confirm()), e.code === "KeyF" && !e.repeat && actions.camera?.() && e.preventDefault(), e.code === "KeyG" && !e.repeat && actions.go(), e.code === "KeyJ" && !e.repeat && actions.journal(), e.code === "KeyH" && !e.repeat && actions.escape());
    }
  }), addEventListener("keyup", (e) => keys.delete(e.code));
  let k = (code) => Number(keys.has(code));
  return { axis: axis2, clear, inherit(held) {
    for (let key of held) navKeys.has(key) && keys.add(key);
  }, wide: () => zoomButton(!1), read(dt) {
    let x = axis2.x + k("KeyD") - k("KeyA"), y = axis2.y + k("KeyW") + k("ArrowUp") - k("KeyS") - k("ArrowDown"), len = Math.max(1, Math.hypot(x, y)), dx = axis2.dx + (k("ArrowLeft") - k("ArrowRight")) * dt * 1.68, dy = axis2.dy, zoom = magnify || axis2.zoom || k("KeyZ") || k("KeyQ");
    return axis2.dx = axis2.dy = 0, { x: x / len, y: y / len, dx, dy, zoom, sprint: k("ShiftLeft") || k("ShiftRight") };
  } };
}

// walk.js
import * as T91 from "three";

// route.js
var pitch2 = 0.46, x0 = -10.58, z0 = 13.8, cols = 47, rows2 = 221, xAt = (id) => x0 + id % cols * pitch2, zAt = (id) => z0 - Math.floor(id / cols) * pitch2;
function blocked(world, x, z, margin = 0.24) {
  if (z > 13.85 || Math.abs(x) > 10.58 || z < -82.23 && z < terminus(x) + 0.39 || world.street.slips.open(x, z) || world.traffic?.courier?.occupied(x, z, margin)) return !0;
  if (Math.abs(x) > 6.15) {
    for (let ob of world.furniture.obstacles)
      if (!(Math.abs(z - ob.z) > 1.25) && (x - ob.x) ** 2 + (z - ob.z) ** 2 < (ob.r + margin) ** 2)
        return !0;
  }
  for (let v of world.vehicles) {
    let u = v.userData;
    if (u.onFilm !== !1 && Math.abs(v.position.z - z) < u.length * 0.5 + margin && Math.abs(v.position.x - x) < u.width * 0.5 + margin)
      return !0;
  }
  return !1;
}
function plan(world, here, goal) {
  let cell = (x, z) => Math.round((x - x0) / pitch2) + Math.round((z0 - z) / pitch2) * cols, source = cell(here.x, here.z), to2 = cell(goal.x, goal.z), size = cols * rows2, closed = new Uint8Array(size), cost = new Float32Array(size).fill(1 / 0), prev = new Int32Array(size).fill(-1), room2 = new Int8Array(size), bad = (j) => (room2[j] || (room2[j] = blocked(world, xAt(j), zAt(j), 0.43) ? 1 : -1), room2[j] === 1), h4 = (j) => Math.hypot(xAt(j) - goal.x, zAt(j) - goal.z), queue = [{ id: source, f: 0 }];
  for (cost[source] = 0; queue.length; ) {
    let pick = 0;
    for (let n = 1; n < queue.length; n++) queue[n].f < queue[pick].f && (pick = n);
    let id = queue[pick].id;
    if (queue[pick] = queue[queue.length - 1], queue.pop(), closed[id]) continue;
    if (h4(id) < 1.52) {
      let pts = [];
      for (let j = id; j !== source && j !== -1; j = prev[j]) pts.push({ x: xAt(j), z: zAt(j) });
      return pts.reverse();
    }
    closed[id] = 1;
    let col = id % cols;
    for (let dy of [-1, 0, 1]) for (let dx of [-1, 0, 1]) {
      if (!(dx || dy) || col + dx < 0 || col + dx >= cols) continue;
      let next = id + dx + dy * cols;
      if (next < 0 || next >= size || closed[next] || bad(next) || dx && dy && bad(id + dx) && bad(id + dy * cols)) continue;
      let score = cost[id] + pitch2 * (dx && dy ? 1.414214 : 1);
      score >= cost[next] || (prev[next] = id, cost[next] = score, queue.push({ id: next, f: score + h4(next) }));
    }
  }
  return null;
}

// sight.js
var displays = [
  { x: -11.26, z: -5.95, y: 2.04 },
  { x: 11.2, z: -21.25, y: 2.3 },
  { x: -11, z: -35.36, y: 2.04 },
  { x: 11.49, z: -60.77, y: 1.94 },
  { x: -11.05, z: -74.15, y: 1.88 }
];
function masked(objects, eye, dest) {
  let dx = dest.x - eye.x, dz = dest.z - eye.z;
  for (let car of objects) {
    if (!car.visible) continue;
    let { width: w2, length: l } = car.userData, x = car.position.x - eye.x, z = car.position.z - eye.z, minx = x - w2 * 0.5 - 0.09, maxx = x + w2 * 0.5 + 0.09, minz = z - l * 0.5 - 0.1, maxz = z + l * 0.5 + 0.1, u = dx || 1e-6, v = dz || 1e-6, entry = Math.max(0, (u > 0 ? minx : maxx) / u, (v > 0 ? minz : maxz) / v), exit = Math.min(1, (u > 0 ? maxx : minx) / u, (v > 0 ? maxz : minz) / v);
    if (exit > entry && eye.y + (dest.y - eye.y) * exit < (l > 7 ? 3.64 : 1.738)) return !0;
  }
  return !1;
}

// walk.js
var edge3 = { x: -3.33, z: -81.59, name: "The edge of the print", key: "edge" }, dist = (p2, q2) => Math.hypot(q2.x - p2.x, q2.z - p2.z), turn6 = (a2) => Math.atan2(Math.sin(a2), Math.cos(a2)), look = (q2, p2) => Math.atan2(p2.x - q2.x, p2.z - q2.z), text = (el, s) => {
  el.textContent !== s && (el.textContent = s);
};
function makeWalker(world, state, controls2, sound, examine, reduce) {
  let { camera } = world, pos3 = new T91.Vector3(0, 1.63, 4), pointer = $("#target"), tag = $("#tag"), arrow = $("#direction"), tip2 = $("#guide"), action = $("#pickup"), beacon = $("#beacon"), focus = null, release = null, returnView = null, yaw = 0, pitch3 = -0.022, step = 0, bob = 0, lastStep = 0, aim = null, path = [], idle = 0, jammed = 0, detour = 0, nextPlan = 0, warning = "", uv = new T91.Vector3(), touch = () => controls2.axis.touch, remaining = () => clues.filter((o) => !state.found.has(o.i)), nearby = () => state.seenEnd ? null : (remaining().length ? remaining() : [edge3]).find((c) => dist(c, pos3) < 2.52), current = () => state.seenEnd ? null : nearby() || aim || remaining()[0] || edge3;
  function stop2() {
    focus && (focus.rising && (release = returnView = null), yaw = focus.yaw, pitch3 = focus.pitch, state.zoom = focus.zoom, focus = null, state.subject = null, $("#hud").classList.remove("close-focus"), camera.position.copy(pos3), camera.rotation.set(pitch3, yaw, 0, "YXZ"), camera.updateMatrixWorld()), aim = null, path = [], idle = 0, jammed = 0, detour = 0, warning = "";
  }
  function settle2(q2) {
    if (stop2(), bob = 0, pos3.y = 1.615 + 0.15 * smooth(6.29, 6.77, Math.abs(pos3.x)), q2 === edge3) {
      examine(q2);
      return;
    }
    if (reduce) {
      let bay2 = displays[q2.i];
      returnView = { still: { yaw, pitch: pitch3, zoom: state.zoom } }, release = null, yaw = look(bay2, pos3) - (innerWidth < innerHeight ? 0 : 0.23), pitch3 = Math.atan2(bay2.y - pos3.y, dist(bay2, pos3)) - (innerWidth < innerHeight ? 0.127 : 0), state.zoom = 0, camera.position.copy(pos3), camera.rotation.set(pitch3, yaw, 0, "YXZ"), camera.updateMatrixWorld(), examine(q2);
      return;
    }
    controls2.clear(), focus = { q: q2, t: 0, yaw, pitch: pitch3, zoom: state.zoom }, $("#hud").classList.add("close-focus"), pointer.hidden = action.hidden = arrow.hidden = !0, text(tip2, "");
  }
  function go(q2 = current()) {
    if (!(!q2 || state.phase !== "walk" || state.paused || focus)) {
      if (aim) {
        stop2();
        return;
      }
      if (dist(q2, pos3) < 2.52) {
        settle2(q2);
        return;
      }
      stop2(), release = null, state.subject = null, controls2.wide(), aim = q2, path = plan(world, pos3, q2), nextPlan = 0, path || (stop2(), warning = "That way is blocked. Try the other side.");
    }
  }
  function confirm() {
    if (focus) return;
    let near = nearby();
    near && !focus ? settle2(near) : go();
  }
  for (let el of [beacon, arrow, action]) el.onclick = () => {
    el.blur(), el === arrow && aim ? stop2() : confirm();
  };
  function tap(x, y) {
    if (aim) {
      stop2();
      return;
    }
    let near = nearby();
    if (near) {
      focus || settle2(near);
      return;
    }
    !pointer.hidden && Math.hypot(x - uv.x, y - uv.y) < 60 && confirm();
  }
  function hud() {
    let q2 = aim || current(), on = state.phase === "walk", near = !aim && nearby();
    if (focus) {
      pointer.hidden = action.hidden = arrow.hidden = !0, text(tip2, "");
      return;
    }
    if (!q2 || !on) {
      action.hidden = pointer.hidden = arrow.hidden = !0;
      let camera2 = touch() ? "Street restored  ·  Try the camera" : "Street restored  ·  F for the camera";
      text(tip2, on && idle < 5 ? camera2 : "");
      return;
    }
    let d2 = dist(q2, pos3), theta = turn6(look(q2, pos3) - yaw);
    uv.set(q2.x, q2 === edge3 ? 1.6 : 0.37 + Math.min(0.63, d2 * 0.038), q2.z);
    let hidden = masked(world.vehicles, pos3, uv);
    uv.project(camera);
    let px = uv.x = (uv.x * 0.5 + 0.5) * innerWidth, py = uv.y = (0.5 - uv.y * 0.5) * innerHeight, inFrame = !hidden && uv.z < 1 && uv.z > 0 && px > 42 && px < innerWidth - 42 && py > 112 && py < innerHeight - (touch() ? 131 : 91), name = q2 === edge3 ? "Turn the print over" : q2.name;
    pointer.hidden = !inFrame || !!near || !!aim;
    let prompt = near ? name : Math.ceil(d2) + " m";
    pointer.hidden || (pointer.style.transform = "translate3d(" + Math.round(px) + "px," + Math.round(py) + "px,0)", text(tag, d2 < 7 ? name : prompt), beacon.setAttribute("aria-label", "Walk to " + name)), arrow.hidden = !!near || inFrame && !aim, arrow.hidden || text(arrow, aim ? "Walking  ·  Stop" : (touch() ? "Walk " : "") + (Math.abs(theta) < 0.17 ? "Ahead" : theta > 0 ? "‹  Left" : "Right  ›") + "   ·   " + Math.ceil(d2) + " m"), action.hidden = !near, near && (controls2.wide(), text(action, q2 === edge3 ? name : "Examine " + name.toLowerCase()));
    let guide = "";
    !near && !aim && (warning && idle < 3 ? guide = warning : state.found.size === 5 ? guide = "Go to the torn edge of the print" : state.found.size === 0 && (idle < 7 || idle > 22) ? guide = touch() ? "Stick to walk · drag to look · tap the marker to approach" : "WASD to walk · drag to look · click the marker to approach" : state.found.size === 1 && state.found.has(0) && idle > 3.1 && idle < 10.6 ? guide = touch() ? "Album  ›  Street camera" : "F  ·  Take a photograph" : idle > 14 && (guide = touch() ? "Follow the marker · tap it to walk there" : "Follow the marker · G to walk there")), text(tip2, guide);
  }
  function detail(dt) {
    let f = focus, q2 = f.q;
    if (f.rising) {
      restore(dt), (!release || release.t >= 0.623) && (focus = null, $("#hud").classList.remove("close-focus"), examine(q2));
      return;
    }
    f.t += dt;
    let s = sitting[q2.i], target = 0.1515 + s.top, height2 = pos3.y - target, d2 = dist(pos3, q2), start = Math.hypot(height2, d2), attend = smooth(0, 0.602, f.t), track = smooth(0.361, 1.206, f.t), glint = smooth(1.06, 2.57, f.t) - 0.5, end = s.turn + s.roll + glint * (q2.i === 2 ? 0.147 : 0.049), bearing = d2 < 5e-4 ? end : look(q2, pos3), dir = bearing + turn6(end - bearing) * track, toward = Math.atan2(height2, d2), slant = toward + (s.slant + glint * 0.042 - toward) * track, span = Math.max(s.view, s.w * 1.44 / Math.max(0.23, camera.aspect)), range = Math.min(s.view * 3.53, Math.max(0.237, span * 2.17)), gap = start * Math.pow(range / start, track) * (1 - glint * 0.067 * track), a2 = gap * Math.cos(slant), u = (s.u || 0) * track, w2 = (s.v || 0) * track, x = q2.x + u * Math.cos(s.turn) + w2 * Math.sin(s.turn), z = q2.z - u * Math.sin(s.turn) + w2 * Math.cos(s.turn);
    state.subject = { i: q2.i, gap, amount: smooth(0.78, 1.22, f.t), ink: smooth(1.25, 2.41, f.t) }, camera.position.set(x + a2 * Math.sin(dir), target + gap * Math.sin(slant), z + a2 * Math.cos(dir)), yaw = dir + turn6(f.yaw - bearing) * (1 - attend), pitch3 = -slant + (f.pitch + toward) * (1 - attend);
    let lens2 = 114.59156 * Math.atan(span / (2 * range));
    if (state.zoom = f.zoom + (world.baseFov() - lens2 - f.zoom) * smooth(0.137, 1.202, f.t), camera.rotation.set(pitch3, yaw, 0, "YXZ"), camera.updateMatrixWorld(), f.t > 2.54) {
      let bay2 = displays[q2.i], portrait = innerWidth < innerHeight, offset = portrait ? 0 : 0.285;
      release = {
        t: 0,
        y: yaw,
        p: pitch3,
        z: state.zoom,
        from: camera.position.clone(),
        target: look(bay2, pos3) - offset,
        pitch: Math.atan2(bay2.y - pos3.y, dist(bay2, pos3)) + (portrait ? -0.14 : 0.023),
        zoom: portrait ? 8 : 4
      }, returnView = q2, f.rising = !0;
    }
  }
  function returnToStreet() {
    if (!returnView) return;
    let q2 = returnView;
    if (returnView = null, q2.still) {
      yaw = q2.still.yaw, pitch3 = q2.still.pitch, state.zoom = q2.still.zoom, camera.position.copy(pos3), camera.rotation.set(pitch3, yaw, 0, "YXZ"), camera.updateMatrixWorld();
      return;
    }
    release = {
      t: 0,
      y: yaw,
      p: pitch3,
      z: state.zoom,
      from: camera.position.clone(),
      back: !0,
      pitch: 0.018,
      zoom: 0,
      target: q2.i === 4 ? -Math.PI + 0.52 : Math.sign(q2.x) * 0.265
    };
  }
  function restore(dt) {
    if (!release) return;
    let k = smooth(0.02, release.back ? 1.48 : 1.31, release.t += dt);
    state.subject && (state.subject.amount = 1 - smooth(0, 0.51, k), state.subject.amount === 0 && (state.subject = null)), camera.position.lerpVectors(release.from, pos3, smooth(0, 0.81, k)), yaw = release.y + turn6(release.target - release.y) * k, pitch3 = release.p + (release.pitch - release.p) * k, state.zoom = release.z + (release.zoom - release.z) * k, camera.rotation.set(pitch3, yaw, 0, "YXZ"), camera.updateMatrixWorld(), k >= 1 && (release = null);
  }
  function frame4(dt) {
    let { x, y, dx, dy, zoom, sprint } = controls2.read(dt);
    if ((x || y || dx || dy) && (stop2(), release = null, state.subject = null), focus) {
      detail(dt);
      return;
    }
    if (release) {
      restore(dt), hud();
      return;
    }
    idle += dt, yaw += dx, pitch3 = clamp(pitch3 + dy, -1.22, 1.08), state.zoom += (zoom ? 28 - state.zoom : -state.zoom) * Math.min(dt * 12, 1);
    let speed2 = sprint ? 6.82 : 3.92, sx = (x * Math.cos(yaw) - y * Math.sin(yaw)) * speed2 * dt, sz = -(x * Math.sin(yaw) + y * Math.cos(yaw)) * speed2 * dt;
    if (aim) {
      if (dist(pos3, aim) < 2.05) {
        settle2(aim);
        return;
      }
      for (; path.length > 1 && dist(pos3, path[0]) < 0.39; ) path.shift();
      if ((!path.length || jammed > 0.21) && state.time >= nextPlan && (path = plan(world, pos3, aim) || [], nextPlan = state.time + 0.32, jammed = 0, detour++), !path.length || detour > 12) {
        stop2(), warning = "Mind the gap · choose a path across the tracks";
        return;
      }
      let skip = 0;
      for (let i = 1; i < Math.min(path.length, 6); i++) {
        let a2 = path[i], reach3 = dist(pos3, a2);
        if (reach3 > 2.27) break;
        let clear = !0, n = Math.ceil(reach3 / 0.104);
        for (let j = 1; j <= n; j++) {
          let u = j / n;
          if (blocked(world, pos3.x + (a2.x - pos3.x) * u, pos3.z + (a2.z - pos3.z) * u, 0.33)) {
            clear = !1;
            break;
          }
        }
        if (!clear) break;
        skip = i;
      }
      skip && path.splice(0, skip);
      let point = path[0], d2 = dist(point, pos3) || 0.01, k = Math.min(1, dt * (reduce ? 2.95 : 4.24) / d2);
      sx = (point.x - pos3.x) * k, sz = (point.z - pos3.z) * k;
      let lookAt = path[Math.min(6, path.length - 1)] || aim, distance2 = dist(pos3, aim), dolly = aim === edge3 && distance2 < 16 && !reduce, lip = { x: -0.19 - 0.94 * smooth(0.51, 1.15, camera.aspect), z: -85.25 }, desired = dolly ? look(lip, pos3) : distance2 > 4 ? look(lookAt, pos3) : look(aim, pos3);
      yaw += turn6(desired - yaw) * Math.min(dt * (dolly ? 2.4 : 4.1), 1);
      let tilt = dolly ? -Math.atan2(1.18, dist(pos3, lip)) : aim === edge3 ? -0.109 : -0.065 - 0.29 * (1 - smooth(2, 6, distance2));
      pitch3 += (tilt - pitch3) * Math.min(1, dt * 4);
    }
    let oldX = pos3.x, oldZ = pos3.z;
    (sx || sz) && !blocked(world, pos3.x + sx, pos3.z + sz) ? (pos3.x += sx, pos3.z += sz) : (sx || sz) && (blocked(world, pos3.x + sx, pos3.z) || (pos3.x += sx), blocked(world, pos3.x, pos3.z + sz) || (pos3.z += sz));
    let travel = Math.hypot(pos3.x - oldX, pos3.z - oldZ);
    aim && (jammed = travel < dt * 1.1 ? jammed + dt : Math.max(0, jammed - dt)), step += travel, state.distance = step;
    let pace = travel / Math.max(2e-3, dt);
    step > lastStep + 0.72 + pace * 0.239 && travel > 1e-3 && (lastStep = step, sound.foot(pos3, state.restored, pace)), bob += ((!reduce && travel > 2e-3 ? 1 : 0) - bob) * Math.min(dt * 7, 1);
    let kerb2 = smooth(6.29, 6.77, Math.abs(pos3.x)) * 0.15;
    pos3.y = 1.615 + kerb2 + Math.sin(step * 4.45) * 0.021 * bob, camera.position.copy(pos3), camera.rotation.set(pitch3, yaw, 31e-4 * Math.sin(step * 2.22) * bob, "YXZ"), camera.updateMatrixWorld(), hud();
  }
  return {
    pos: pos3,
    go,
    tap,
    stop: stop2,
    returnToStreet,
    confirm,
    current,
    nearby,
    frame: frame4,
    hud,
    restore,
    status: () => ({ focus: focus?.q.key, aim: aim?.key, nearest: nearby()?.key, target: current()?.key, marker: pointer.hidden ? null : [uv.x, uv.y], warning, distance: step }),
    set(x, z, y, p2 = -0.02) {
      stop2(), returnView = release = null, pos3.set(x, 1.63, z), yaw = y, pitch3 = p2, state.zoom = 0, camera.position.copy(pos3), camera.rotation.set(pitch3, yaw, 0, "YXZ"), camera.updateMatrixWorld();
    }
  };
}

// loupe.js
function plateView(host, src, alt, aligned) {
  let frame4 = document.createElement("div"), img = new Image();
  frame4.className = "loupe", frame4.tabIndex = 0, frame4.setAttribute("aria-label", "Photograph. Tap to zoom. Drag to move. Plus and minus to change scale. Arrow keys to pan."), img.draggable = !1, img.src = src, img.alt = alt, frame4.append(img);
  let hint = document.createElement("div");
  hint.className = "label";
  let pointers2 = /* @__PURE__ */ new Map(), scale = 1, x = 0, y = 0, tap = null;
  function bound() {
    let w2 = (img.clientWidth * scale - frame4.clientWidth) / 2, h4 = (img.clientHeight * scale - frame4.clientHeight) / 2;
    x = w2 > 0 ? clamp(x, -w2, w2) : 0, y = h4 > 0 ? clamp(y, -h4, h4) : 0, img.style.transform = "translate(" + x + "px," + y + "px) scale(" + scale + ")", frame4.classList.toggle("large", scale > 1);
    let label2 = scale > 1 ? "Drag to explore  ·  Tap to fit" : "Tap or pinch to magnify";
    hint.textContent !== label2 && (hint.textContent = label2), aligned?.(frame4, img, scale, hint);
  }
  let zoom = (level3, l, t) => {
    let next = clamp(level3, 1, 5), r2 = frame4.getBoundingClientRect(), cx = l - r2.left - r2.width / 2, cy = t - r2.top - r2.height / 2;
    x = cx + (x - cx) * next / scale, y = cy + (y - cy) * next / scale, scale = next, bound();
  };
  function pose2() {
    let [p2, b2] = [...pointers2.values()];
    return b2 ? [(p2.x + b2.x) / 2, (p2.y + b2.y) / 2, Math.hypot(p2.x - b2.x, p2.y - b2.y)] : [p2.x, p2.y, 0];
  }
  frame4.onpointerdown = (e) => {
    e.button === 0 && (frame4.setPointerCapture(e.pointerId), pointers2.set(e.pointerId, { x: e.clientX, y: e.clientY }), tap = pointers2.size === 1 ? [e.clientX, e.clientY] : null);
  }, frame4.onpointermove = (e) => {
    let p2 = pointers2.get(e.pointerId);
    if (!p2) return;
    let [a2, b2, c] = pose2();
    tap && Math.hypot(e.clientX - tap[0], e.clientY - tap[1]) > 7 && (tap = null), p2.x = e.clientX, p2.y = e.clientY;
    let [d2, f, g] = pose2();
    x += d2 - a2, y += f - b2, c > 1 && g > 1 ? zoom(scale * g / c, d2, f) : bound();
  }, frame4.onpointerup = (e) => {
    pointers2.has(e.pointerId) && tap && zoom(scale > 1.01 ? 1 : 2.65, ...tap), pointers2.delete(e.pointerId), tap = null;
  }, frame4.onpointercancel = frame4.onlostpointercapture = (e) => {
    pointers2.delete(e.pointerId), tap = null;
  }, frame4.addEventListener("wheel", (e) => {
    e.preventDefault(), zoom(scale * Math.exp(-e.deltaY * 19e-4), e.clientX, e.clientY);
  }, { passive: !1 }), frame4.onkeydown = (e) => {
    if (e.key === "ArrowLeft") x += 55;
    else if (e.key === "ArrowRight") x -= 55;
    else if (e.key === "ArrowUp") y += 55;
    else if (e.key === "ArrowDown") y -= 55;
    else if (["+", "="].includes(e.key)) scale = Math.min(5, scale * 1.5);
    else if (e.key === "-") scale = Math.max(1, scale / 1.5);
    else if (e.key === "Enter" || e.key === " ") scale = scale > 1 ? 1 : 2.65;
    else return;
    e.preventDefault(), bound();
  }, host.append(frame4, hint);
  let observer = new ResizeObserver(bound);
  return (!img.complete || !img.naturalWidth) && (frame4.dataset.status = "Developing…"), img.onload = () => {
    delete frame4.dataset.status, bound();
  }, img.onerror = () => {
    frame4.dataset.status = "This photograph couldn’t load. Come back to try again.";
  }, observer.observe(frame4), bound(), frame4.focus({ preventScroll: !0 }), () => observer.disconnect();
}

// register.js
function registerPrints(host) {
  let make = (tag, c) => {
    let el = document.createElement(tag);
    return el.className = c, el;
  }, old = make("div", "silver"), fresh = make("div", "colour"), repaired = new Image(), wire3 = make("div", "wire"), tabs = make("nav", "pair"), layer, img, scale = 1, label2, fraction = 0.5, pointer = null, last;
  tabs.setAttribute("aria-label", "Compare the two prints"), wire3.setAttribute("role", "slider"), wire3.setAttribute("aria-label", "Original on the left, restored on the right. Move the divider."), wire3.setAttribute("aria-valuemin", "0"), wire3.setAttribute("aria-valuemax", "100"), wire3.innerHTML = '<span aria-hidden="true">‹ ›</span>', repaired.draggable = !1, repaired.alt = "The same street in colour, with both corners and the date intact.", repaired.src = "plates/mended.webp", fresh.append(repaired);
  let keys = ["Original", "Compare", "Restored"].map((title, i) => {
    let b2 = make("button", "");
    return b2.textContent = title, b2.onclick = () => set([1, 0.5, 0][i]), tabs.append(b2), b2;
  });
  host.append(tabs);
  function bounds() {
    let w2 = Math.min(layer.clientWidth, img.clientWidth * scale), h4 = Math.min(layer.clientHeight, img.clientHeight * scale);
    return { w: w2, h: h4, side: (layer.clientWidth - w2) * 0.5, top: (layer.clientHeight - h4) * 0.5 };
  }
  function place() {
    let { w: w2, h: h4, side: side3, top: top4 } = bounds(), k = fraction === 1 ? 0 : fraction === 0 ? 2 : 1, left = side3 + w2 * fraction;
    layer.style.setProperty("--seam", left + "px");
    let show = k === 1 && !layer.dataset.status;
    wire3.hidden = !show, wire3.tabIndex = show ? 0 : -1, wire3.setAttribute("aria-valuenow", String(Math.round(fraction * 100))), wire3.setAttribute("aria-valuetext", Math.round(fraction * 100) + " percent original"), wire3.style.top = top4 + "px", wire3.style.height = h4 + "px", layer.dataset.print = ["found", "both", "mended"][k], last !== k && (keys.forEach((b2, i) => b2.setAttribute("aria-pressed", String(i === k))), last = k), layer.dataset.status || (label2.textContent = k === 1 ? scale > 1 ? "Drag to pan · Tap to fit" : "Slide the line · Tap to zoom" : scale > 1 ? "Drag to pan · Tap to fit" : "Tap or pinch to magnify");
  }
  function set(x) {
    fraction = clamp(x);
    let focused = document.activeElement === wire3;
    place(), focused && wire3.hidden && keys[last].focus({ preventScroll: !0 });
  }
  function split(e) {
    let { w: w2, side: side3 } = bounds();
    w2 && set(clamp((e.clientX - layer.getBoundingClientRect().left - side3) / w2, 0.012, 0.988));
  }
  wire3.onpointerdown = (e) => {
    e.stopPropagation(), !(e.button !== 0 || pointer !== null) && (e.preventDefault(), pointer = e.pointerId, wire3.setPointerCapture(pointer));
  }, wire3.onpointermove = (e) => {
    e.pointerId === pointer && (e.stopPropagation(), split(e));
  }, wire3.onpointerup = (e) => {
    e.pointerId === pointer && (e.stopPropagation(), pointer = null, (fraction < 0.03 || fraction > 0.97) && set(Math.round(fraction)));
  }, wire3.onpointercancel = wire3.onlostpointercapture = (e) => {
    e.pointerId === pointer && (pointer = null);
  }, wire3.onkeydown = (e) => {
    let jump = e.shiftKey ? 0.01 : 0.05, positions = {
      ArrowLeft: fraction - jump,
      ArrowRight: fraction + jump,
      ArrowUp: fraction + jump,
      ArrowDown: fraction - jump,
      Home: 0,
      End: 1,
      Enter: 0.5,
      " ": 0.5
    };
    Object.hasOwn(positions, e.key) && (e.stopPropagation(), e.preventDefault(), set(positions[e.key]));
  };
  function align(frame4, plate2, zoom, hint) {
    layer || (layer = frame4, img = plate2, label2 = hint, layer.classList.add("matched"), old.append(img), layer.append(old, fresh, wire3)), scale = zoom, repaired.style.transform = img.style.transform, place();
  }
  let release = plateView(
    host,
    "plates/torn.webp",
    "Market Street as found. A scratch cuts through the cab. Two corners are missing.",
    align
  );
  repaired.onload = place;
  function missing() {
    keys[1].disabled = keys[2].disabled = !0, set(1), label2.textContent = "Restored print unavailable";
  }
  return repaired.onerror = missing, repaired.complete && !repaired.naturalWidth && missing(), () => {
    repaired.onload = repaired.onerror = null, img.onload = img.onerror = null, release();
  };
}

// sleeves.js
var papers = [
  ["Café proof", "Frame 16. Two striped cups, flowers and cherry pie in the diner window. On the margin: “The table by the window.” The same underlined W."],
  ["Work slip", "Market Street Cleaners. No. 417. Due Tuesday June 18, 1946 at 8:45 a.m. Miss Rose Bell, blue silk, steam and press, twenty cents. Sew the spare button inside the hem."],
  ["Order envelope", "The Jeweler, order C 317-B. One wedding band, 14 karat yellow gold. Collect June 18 before nine. Engrave inside, W to R. As above, please. Signed with an underlined W. Paid."],
  ["Clipping", "The Morning Ledger. Last block on Market to come down Wednesday. The shops must clear their windows tonight. The last car leaves for City Hall at nine. The waitress said a young couple had spoken for a little table by the front window. They paid a dollar for it and the two chairs go with it."],
  ["Transfer", "Last car to City Hall, 9 a.m. Tuesday, June 18, 1946. Present token at door. Market Street, westbound transfer 17, punched for nine."]
];
function sleeve3(host, o, src) {
  let [title, desc] = papers[o.i], nav = document.createElement("nav");
  nav.className = "pair", nav.setAttribute("aria-label", "Two photographs of this clue");
  let extra2 = "plates/extra" + (o.i + 1) + ".webp", dispose, selected, tabs = [o.name, title].map((label2, i) => {
    let b2 = document.createElement("button");
    return b2.textContent = label2, b2.onclick = () => view(i), nav.append(b2), b2;
  });
  function view(i) {
    if (i !== selected) {
      selected = i, dispose?.(), host.replaceChildren(nav);
      for (let j = 0; j < tabs.length; j++) tabs[j].setAttribute("aria-pressed", String(j === i));
      dispose = plateView(host, i ? extra2 : src, i ? desc : o.name);
    }
  }
  view(0);
  let next = new Image();
  return next.fetchPriority = "low", next.src = extra2, () => dispose?.();
}

// initial.js
function initials(g, x, y, size, leather2 = !1) {
  g.save(), g.translate(x, y), g.rotate(-0.122), g.scale(size / 100, size / 100);
  let cut3 = (delta, width, color) => {
    g.save(), g.translate(delta * 0.45, delta), g.beginPath(), g.moveTo(-46, -28), g.quadraticCurveTo(-43, -47, -38, -31), g.bezierCurveTo(-35, -17, -33, 16, -23, 36), g.lineTo(-1, -16), g.quadraticCurveTo(3, 14, 9, 32), g.bezierCurveTo(16, 21, 20, -15, 44, -42), g.moveTo(-29, 43), g.lineTo(20, 38), g.lineWidth = width, g.lineCap = "round", g.lineJoin = "round", g.strokeStyle = color, g.stroke(), g.restore();
  };
  cut3(2.7, leather2 ? 5.3 : 8.7, leather2 ? "#ebc597bb" : "#fffae6f2"), cut3(-1.7, leather2 ? 7.7 : 8.2, leather2 ? "#120a05de" : "#745434ba"), cut3(0, leather2 ? 3.2 : 4.6, leather2 ? "#ac805b" : "#553724b5"), g.restore();
}

// own-print.js
function contactSheet(host, front4, back4) {
  let roll2 = [];
  function display(fresh = !1) {
    if (!roll2.length) return;
    let frame4 = roll2.length - 1, dispose;
    front4("Your photographs", "zoom");
    let row2 = document.createElement("div"), save = document.createElement("button");
    row2.className = "pair", save.id = "saveProof", save.textContent = "Save photograph";
    function mount(index) {
      frame4 = (index + roll2.length) % roll2.length;
      let { src, number, name } = roll2[frame4], id = String(number).padStart(2, "0"), title = (name || "Market Street, from the window of the camera shop") + " · No. " + id;
      row2.setAttribute("aria-label", title), save.onclick = () => {
        let download = document.createElement("a");
        download.download = "Market-St-1946-" + id + ".jpg", download.href = src, download.click();
      }, dispose?.(), host.replaceChildren(row2), dispose = plateView(host, src, title);
    }
    function page(label2, direction) {
      let b2 = document.createElement("button");
      return b2.textContent = direction < 0 ? "‹" : "›", b2.className = "leaf", b2.setAttribute("aria-label", label2 + " photograph"), b2.onclick = () => {
        mount(frame4 + direction), b2.focus({ preventScroll: !0 });
      }, b2;
    }
    roll2.length > 1 ? row2.append(page("Previous", -1), save, page("Next", 1)) : row2.append(save), mount(frame4), back4(() => dispose?.()), fresh && host.querySelector(".loupe img").classList.add("silvering");
  }
  function entry(close) {
    if (!roll2.length) return;
    let item = document.createElement("button"), print = new Image();
    item.id = "ownPrint", print.src = roll2.at(-1).src, print.alt = "", item.append(print, document.createTextNode(roll2.length < 2 ? "Your latest photograph" : "Your photographs · " + roll2.length)), item.onclick = () => {
      close() && display();
    }, host.append(item);
  }
  return { keep(src, number, name) {
    roll2.push({ src, number, name }), roll2.sort((a2, b2) => a2.number - b2.number), roll2.length > 17 && roll2.shift();
  }, display, entry };
}
function shutter2(state, world, sound, can, album2, reduce) {
  let trip = $("#trip"), shut = $("#shut"), note = $("#frameNote"), count = 0, until = 0, busy = !1, opening = 0, finished = !1, unlock = 0;
  function ready(on) {
    opening++, finished = busy = !1, until = 0, trip.hidden = !on, trip.disabled = !0, shut.hidden = !0, on && (unlock = state.time + 2.85, note.textContent = "Drag to frame");
  }
  async function expose() {
    if (!can() || trip.hidden || trip.disabled || busy) return;
    let page = opening, n = ++count, view = state.loft || state.field;
    busy = !0, trip.disabled = !0, finished = !1, until = state.time + 0.57, shut.hidden = reduce, sound.flash(), note.textContent = "Developing…";
    let shot;
    try {
      shot = view ? await windowPrint(world.windowShot, n, view.name) : await world.take(n);
    } catch {
    }
    if (shot && (album2.keep(shot, n, view?.name), world.pin(shot, n)), opening === page) {
      if (!shot) {
        count === n && count--, busy = !1, shut.hidden = !0, note.textContent = "Try again";
        return;
      }
      finished = !0;
    }
  }
  function update() {
    if (!(trip.hidden || !can())) {
      if (!busy) {
        let view = state.loft || state.field, ok = view ? view.drawn && (state.time > unlock || view.sharp && (!!state.field || world.inFocus())) : world.focused();
        trip.disabled === ok && (trip.disabled = !ok);
        return;
      }
      state.time < until || !finished || (busy = !1, trip.disabled = !1, shut.hidden = !0, note.textContent = "Drag to frame", trip.focus({ preventScroll: !0 }), album2.display(!0));
    }
  }
  return trip.onclick = expose, { ready, expose, update };
}

// album.js
function album(state, sound, controls2, change, stop2, returnToStreet, hold2, follow, visit, release) {
  let panel3 = $("#panel"), contents = $("#contents"), shade2 = $("#shade"), resume = $("#resume"), memory = $("#memory"), count = $("#count"), lastFocus = null, active = null, retire = null, unfold2 = null, originalInert = /* @__PURE__ */ new Map(), prints2 = contactSheet(contents, pause, (dispose) => {
    retire = dispose;
  }), layer = [$("#tools"), $("#hud"), $("#memory"), $("#back"), $("#skip"), $("#leave"), $("#study"), $("#returnBar")];
  $("#perfs").replaceChildren(...clues.map(() => document.createElement("i"))), $("#message h2").textContent = ending.title, $("#why").textContent = ending.detail, $("#message blockquote").textContent = ending.letter;
  let sign = $("#signed");
  sign.setAttribute("aria-label", ending.signed), sign.setAttribute("role", "img"), initials(sign.querySelector("canvas").getContext("2d"), 60, 60, 109), sign.querySelector("span").textContent = ending.signed.slice(1);
  function refresh() {
    count.textContent = state.found.size + " / 5", $("#album").setAttribute("aria-label", "Open album, " + state.found.size + " of 5 found"), [...$("#perfs").children].forEach((n, i) => n.classList.toggle("on", state.found.has(i)));
  }
  refresh();
  function closePanel() {
    if (!(!state.paused || state.contextLost)) {
      if (unfold2) {
        unfold2(), unfold2 = null;
        return;
      }
      state.paused = !1, shade2.hidden = !0, shade2.className = "", sound.pause(!1), controls2.clear(), retire?.(), retire = null;
      for (let [n, was] of originalInert) n.inert = was;
      return originalInert.clear(), lastFocus?.isConnected && lastFocus.focus({ preventScroll: !0 }), lastFocus = null, contents.removeAttribute("tabindex"), contents.replaceChildren(), !0;
    }
  }
  function pause(title, kind = "") {
    lastFocus = document.activeElement;
    for (let n of layer)
      originalInert.set(n, n.inert), n.inert = !0;
    hold2(), release(), state.paused = !0, controls2.clear(), sound.pause(!0), $("#heading").textContent = title, contents.replaceChildren(), shade2.hidden = !1, shade2.className = kind, panel3.scrollTop = 0, resume.textContent = kind === "zoom" ? "Back" : "Resume", resume.focus({ preventScroll: !0 });
  }
  function paragraph(text2) {
    let p2 = document.createElement("p");
    p2.textContent = text2, contents.append(p2);
  }
  function help() {
    if (state.paused) {
      closePanel();
      return;
    }
    if (pause("The Photographer"), state.phase === "study") {
      if (state.field) {
        paragraph(controls2.axis.touch ? "Drag to aim. Pinch or tap + and − to change the lens. Tap the name to recenter." : "Drag or use WASD to aim. Change the lens with the wheel or + and −. Press 0 to recenter."), state.seenEnd && paragraph("Follow the arrows to five places on the street. Choose From here to return to where you stood."), paragraph("Choose Take photo" + (controls2.axis.touch ? "" : " or press F") + " to keep this moment. The album holds your last 17 pictures until you start over. Save photograph gives you a copy.");
        return;
      }
      state.loft && (paragraph("Seventeen windows on the morning of June 18. Look through each one. Drag sideways to see behind a curtain or a window bar."), paragraph("Take photo" + (controls2.axis.touch ? "" : " or press F") + " to print what you see, in colour. The album keeps your last 17 pictures until you start over. Save any you want to take home.")), state.inStudio && (paragraph("Look through the back of the press camera on the third view. The street appears upside down. That’s how a lens sees."), paragraph("Drag the picture to frame your shot" + (controls2.axis.touch ? "" : ", or aim with WASD") + ". Use + for a closer crop. Choose the name to return to the diner."), paragraph("Choose Take photo" + (controls2.axis.touch ? "" : " or press F") + " to make a print. Your album keeps the last 17 exposures until you start over. Choose Save photograph for a copy.")), state.atTable && (paragraph("The first view is the seat where Walter took the portrait. Lift it into place. Hold the street beneath it to see the empty chair. Let go to bring her back."), controls2.axis.touch || paragraph("P lifts or lowers the picture. Hold C to look through it."), paragraph("Try both seats. Look behind the table number before you go.")), $("#depart").hidden || paragraph("Take a ride to see the street in motion. Pause it for a closer look. You’ll return to the same clue."), paragraph("Drag to shift your view. Choose the arrows to see another detail, or the name to center it again."), state.onRail && paragraph("On the fifth view, choose Read along to see the other side of the paper. The last two views take you along the car cards above the windows. Drag sideways to pass them, or press A and D."), paragraph(controls2.axis.touch ? "Pinch, double-tap or use + to enlarge. Drag to pan when enlarged. " + (state.atTable ? "Back to print returns you to the inscription." : state.loft ? "Back to album takes you to your photographs." : "Back to clue takes you to the same photograph.") : "Use the arrows to change views and WASD to shift your angle. Zoom with the wheel or + and −. Drag to pan when enlarged. Press 0 to center, Esc to return.");
      return;
    }
    state.phase === "back" ? paragraph("Open either portrait to see it up close. Sit at Table 17 to see the room from both chairs. Your album keeps this side of the print.") : state.phase === "reel" ? paragraph("The delivery is paused. Resume to keep watching, or choose Back to street while the film is playing.") : state.phase === "ending" ? paragraph("Resume to finish turning over the photograph.") : state.seenEnd ? paragraph("Market Street is restored. Open the album to compare both prints, photograph the upper windows, turn the print over or revisit the five keepsakes.") : paragraph("Look for five circles of light. Each object brings more of Market Street back to life."), state.phase === "walk" && state.found.has(0) && paragraph("Choose Street camera in the album" + (controls2.axis.touch ? "" : " or press F") + " to take your own photograph."), controls2.axis.touch ? (paragraph("Move with the stick. Drag elsewhere to look. Use the magnifying glass to see fine details."), paragraph("Tap a marker or a direction to walk there. Steer to stop. If you’re already close, tap Examine."), paragraph("Tap Album to see the photographs. Tap CC for captions.")) : (paragraph("WASD to walk, Shift to hurry. Drag to look or use the arrow keys. Hold Z or right-click to zoom."), paragraph("G to follow the marker. Steer to stop. E to examine a nearby object."), paragraph("J for the album. CC for captions. M to mute. Esc to pause or go back."));
  }
  function reel(inside2) {
    let button = document.createElement("button");
    return button.className = "delivery", button.id = inside2 ? "follow" : "another", button.innerHTML = '<i aria-hidden="true"></i><span>Follow the prints</span><small>Short film</small>', button.onclick = () => {
      state.contextLost || inside2 && state.paused || (inside2 || (closePanel(), stop2()), follow());
    }, button;
  }
  function note(o) {
    if (state.contextLost) return;
    let fresh = !state.paused;
    if (memory.classList.toggle("fresh", fresh), memory.classList.toggle("washing", fresh), state.drying = fresh, state.paused && closePanel(), !state.paused) {
      if (stop2(), controls2.clear(), change("inspect"), active = o, memory.hidden = !1, $("#number").textContent = "No. 0" + (o.i + 1) + "  /  " + o.where, $("#object").textContent = o.name, $("#note").textContent = o.note, $("#restoration").textContent = o.effect, $("#effect").classList.toggle("together", o.i === 0 || o.i === 3), $("#effect").classList.toggle("edition", o.i === 3), o.i >= 0 && o.i <= 4) {
        let b2 = document.createElement("button");
        b2.id = "inspectPane", b2.className = "delivery";
        let label2 = ["Use his camera", "See the blue dress", "Look through the lens", "The wedding guest", "Board No. 17"][o.i];
        if (b2.innerHTML = '<i aria-hidden="true"></i><span>' + label2 + "</span><small>" + (o.i < 3 ? "Window" : o.i === 3 ? "Taxi" : "Streetcar") + "</small>", b2.onclick = () => visit(o.i), o.i === 0) $("#effect").replaceChildren(b2, reel(!0));
        else if (o.i === 3) {
          let news3 = document.createElement("button");
          news3.id = "readNews", news3.className = "delivery", news3.innerHTML = '<i aria-hidden="true"></i><span>Read with them</span>', news3.onclick = () => visit(6), $("#effect").replaceChildren(b2, news3);
        } else $("#effect").replaceChildren(b2);
      }
      $("#evidence").src = "plates/" + o.key + ".jpg", $("#evidence").alt = o.name, $("#close").textContent = state.found.size === 5 && !state.seenEnd ? "Find the edge" : "Keep walking", memory.scrollTop = 0, sound.say(o.key), refresh();
    }
  }
  function dismiss() {
    memory.hidden = !0, active = null, controls2.clear(), change("walk"), returnToStreet(), document.activeElement?.tagName === "BUTTON" && document.activeElement.blur();
  }
  function journal2() {
    if (!(state.paused || state.phase !== "walk")) {
      if (state.subject && stop2(), pause("The photographs"), state.found.size || paragraph("Your album is empty. Walk to the circle of light near the camera shop and examine the object there."), state.seenEnd) {
        let btn = document.createElement("button"), img = new Image();
        btn.id = "reverse", img.src = "plates/mended.webp", img.alt = "", btn.append(img, document.createTextNode("Turn the print over")), btn.onclick = () => {
          if (state.contextLost) return;
          closePanel(), stop2(), sound.hush(), state.fromAlbum = !0, change("back");
          let back4 = $("#back");
          back4.hidden = !1, back4.scrollTop = 0, $("#explore span").textContent = "Back to the street", $("#explore").setAttribute("aria-label", "Back to the street"), $("#explore").focus({ preventScroll: !0 });
        };
        let windows2 = document.createElement("button");
        windows2.id = "windows", windows2.className = "delivery", windows2.innerHTML = '<i aria-hidden="true"></i><span>17 windows</span><small>Take photos</small>', windows2.onclick = () => {
          if (state.contextLost) return;
          let scroll = contents.scrollTop;
          closePanel(), stop2(), visit(7, { scroll });
        };
        let pair = document.createElement("button");
        pair.id = "twoPrints", pair.innerHTML = '<i aria-hidden="true"></i>Compare the prints', pair.onclick = () => {
          if (state.contextLost) return;
          let page = [...contents.childNodes], scroll = contents.scrollTop, title = $("#heading"), was = title.textContent;
          contents.replaceChildren(), title.textContent = "Market Street, then and now", shade2.className = "zoom", resume.textContent = "Album";
          let release2 = registerPrints(contents);
          unfold2 = () => {
            release2(), shade2.className = "", title.textContent = was, resume.textContent = "Resume", contents.replaceChildren(...page), contents.scrollTop = scroll, pair.focus({ preventScroll: !0 });
          };
        }, contents.append(btn, windows2, pair);
      }
      for (let i of state.found) {
        let o = clues[i], btn = document.createElement("button"), img = new Image();
        img.src = "plates/" + o.key + ".jpg", img.alt = "", btn.append(img, document.createTextNode(o.name)), btn.onclick = () => note(o), contents.append(btn);
      }
      if (state.found.has(0)) {
        let camera = document.createElement("button");
        camera.id = "streetPhoto", camera.className = "delivery", camera.innerHTML = '<i aria-hidden="true"></i><span>Street camera</span><small>Take a photo</small>', camera.onclick = () => {
          if (state.contextLost) return;
          let scroll = contents.scrollTop;
          closePanel(), stop2(), visit(8, { scroll });
        }, contents.append(reel(!1), camera);
      }
      prints2.entry(closePanel), state.found.size < 5 && paragraph("Look next: " + clues.find((c) => !state.found.has(c.i)).where.toLowerCase() + ".");
    }
  }
  $("#macro").onclick = () => {
    !active || state.paused || state.contextLost || (pause(active.name, "zoom"), retire = sleeve3(contents, active, $("#evidence").src));
  };
  for (let id of ["#then", "#portrait"]) {
    let photo = $(id);
    photo.onclick = () => {
      if (state.phase !== "back" || state.paused || state.contextLost) return;
      let image2 = photo.querySelector("img");
      pause(image2.alt, "zoom"), retire = plateView(contents, image2.src, image2.alt);
    };
  }
  return $("#listen").onclick = () => {
    active && !state.paused && !state.contextLost && sound.say(active.key);
  }, $("#album").onclick = journal2, $("#help").onclick = help, $("#close").onclick = dismiss, resume.onclick = closePanel, shade2.onclick = (e) => {
    e.target === shade2 && closePanel();
  }, addEventListener("keydown", (ev) => {
    if (!state.paused || ev.code !== "Tab") return;
    !shade2.classList.contains("zoom") && !contents.querySelector("button") && contents.scrollHeight > contents.clientHeight + 1 ? contents.tabIndex = 0 : contents.removeAttribute("tabindex");
    let buttons = [...shade2.querySelectorAll('button,[tabindex="0"]')], i = buttons.indexOf(document.activeElement);
    ev.preventDefault(), buttons[(buttons.length + i + (ev.shiftKey ? -1 : 1)) % buttons.length].focus();
  }), { help, journal: journal2, note, dismiss, closePanel, pause, prints: prints2 };
}

// raised.js
function register(state, can, centre2, sound) {
  let lift = $("#lift"), card = $("#inHand"), image2 = card.querySelector("img"), raised = !1, comparing = !1, last = "", aperture2 = null, rim7 = $("#returnBar"), tools = $("#tools"), tray = $("#study");
  function measure() {
    aperture2 = {
      w: innerWidth,
      h: innerHeight,
      top: Math.max(rim7.getBoundingClientRect().bottom, tools.getBoundingClientRect().bottom) + 8,
      low: tray.getBoundingClientRect().top - 33
    };
  }
  let changed = () => {
    aperture2 = null;
  };
  if (typeof ResizeObserver < "u") {
    let watch = new ResizeObserver(changed);
    for (let node of [rim7, tools, tray]) watch.observe(node);
  }
  addEventListener("resize", changed);
  function rest2() {
    raised = comparing = !1, last = "", changed(), card.classList.remove("through", "lifted"), card.hidden = !0, lift.setAttribute("aria-pressed", "false"), lift.textContent = "Lift portrait";
  }
  function ready(enabled) {
    rest2(), lift.hidden = !enabled;
  }
  function toggle() {
    if (lift.hidden || !can()) return;
    if (raised) {
      rest2(), sound.rustleCard();
      return;
    }
    let rose = $("#then img");
    !rose.complete || !rose.naturalWidth || (centre2(), image2.src = rose.src, raised = !0, card.hidden = !1, card.classList.add("lifted"), lift.setAttribute("aria-pressed", "true"), lift.textContent = "Put down", sound.rustleCard());
  }
  lift.onclick = toggle;
  function frame4(span, lens2, x, y, touch) {
    if (!raised) return;
    let w2 = innerWidth, h4 = innerHeight;
    (aperture2?.w !== w2 || aperture2.h !== h4) && measure();
    let { top: top4, low } = aperture2, nominal = h4 * 1.235 / span, size = Math.min(nominal, 0.741 * w2, Math.max(64, (low - top4) * 0.956)), cy = Math.max(top4 + 0.529 * size, Math.min(low - 0.508 * size, h4 * 0.5 + 0.015 * size)), high = size * lens2, px = -0.023 * high - x * w2 * lens2, py = (cy - 0.5 * h4) * lens2 + y * h4 * lens2, css = [high, px, py].map((n) => n.toFixed(2)).join(".");
    last !== css && (last = css, card.style.width = high * 1.25 + "px", card.style.height = high + "px", card.style.transform = "translate3d(" + px + "px," + py + "px,0) translate(-50%,-50%) rotate(-.62deg)", card.style.setProperty("--rim", Math.max(4, high * 0.0194) + "px")), card.classList.toggle("through", touch || comparing);
  }
  function compare(on) {
    comparing = on && raised && can(), comparing || card.classList.remove("through");
  }
  return addEventListener("keyup", (e) => {
    e.code === "KeyC" && compare(!1);
  }), addEventListener("blur", () => compare(!1)), document.addEventListener("visibilitychange", () => compare(!1)), { ready, frame: frame4, toggle, compare };
}

// field-camera.js
var survey = [
  ["From here"],
  ["City Hall", [1.485, 1.629, -81.06], [12.34, 46.82, -168], 34.35, 18.62],
  ["The bridge", [-5.31, 1.651, 11.58], [2.17, 23.75, 127], 15.7, 13.42],
  ["Rain on Market", [-5.904, 0.482, -11.31], [-0.42, 3.025, -41.77], 46.6, 31, 1.91],
  ["The watchmaker", [-7.83, 1.756, -31.77], [-11.296, 2.018, -34.176], 37, 25.4],
  ["The paper edge", [-0.94, 1.637, -82.61], [0.128, -0.405, -85.76], 57, 43]
], rad2 = Math.PI / 180, half4 = (degrees) => Math.tan(degrees * 0.5 * rad2), wrap2 = (x) => Math.atan2(Math.sin(x), Math.cos(x));
function fieldCamera(world, state, reduce) {
  let { camera } = world, plus = $("#studyZoom"), minus = $("#widen"), back4 = $("#studyPrev"), next = $("#studyNext"), bar = $("#study"), dial3 = $("#specimen"), dialNumber = document.createElement("small"), moved = !1, which = 0, anchor2, mag, power, heading, elevation2, yaw, pitch3, home, aspect, origin;
  dialNumber.id = "glassPower", dialNumber.setAttribute("aria-hidden", "true");
  function indicate() {
    let text2 = +mag.toFixed(1) + "×";
    dialNumber.textContent !== text2 && (dialNumber.textContent = text2), plus.disabled = mag >= 11.9999, minus.disabled = mag <= 1.0001;
  }
  function reset() {
    let [, eye, at, h4, w2, low] = survey[which], tan = half4(world.baseFov());
    if (aspect = camera.aspect, eye) {
      anchor2 = eye;
      let height2 = low == null ? at[1] : at[1] + (low - at[1]) * clamp((0.7 - aspect) / 0.22, 0, 1), dx = at[0] - eye[0], dy = height2 - eye[1], dz = at[2] - eye[2];
      yaw = Math.atan2(-dx, -dz), pitch3 = Math.atan2(dy, Math.hypot(dx, dz));
      let crown2 = which === 1 && aspect < 1 ? 0.263 / (1 - 2 * Math.min(0.218, 90 / innerHeight)) : 0;
      home = clamp(tan / Math.max(half4(h4), half4(w2) / aspect, crown2), 1, 12);
    } else
      anchor2 = origin.pos.toArray(), yaw = origin.yaw, pitch3 = origin.pitch, home = clamp(tan / half4(world.baseFov() - origin.zoom), 1, 12);
    return heading = yaw, elevation2 = pitch3, mag = power = home, moved = !1, indicate(), mag;
  }
  function select(t, n) {
    return which = n, origin = t, bar.classList.add("roving"), back4.hidden = next.hidden = !state.seenEnd, minus.hidden = !1, plus.textContent = "+", plus.setAttribute("aria-label", "Zoom in"), dial3.replaceChildren(document.createTextNode(survey[n][0]), dialNumber), dial3.setAttribute("aria-label", "Center " + survey[n][0]), state.field = { name: n ? survey[n][0] : "Market Street", drawn: !1, sharp: !1 }, reset();
  }
  function off() {
    bar.classList.remove("roving"), back4.hidden = next.hidden = !1, plus.disabled = !1, minus.hidden = !0, dial3.removeAttribute("aria-label"), dialNumber.remove(), state.field = null, origin = null;
  }
  function zoom(value, tx = 0, ty = 0) {
    let k = clamp(value, 1, 12), tangent = half4(world.baseFov()), was = tangent / mag, after = tangent / k, dx = 2 * tx * camera.aspect;
    return yaw -= (Math.atan(dx * was) - Math.atan(dx * after)) / Math.max(0.365, Math.cos(pitch3)), pitch3 = clamp(pitch3 + Math.atan(2 * ty * was) - Math.atan(2 * ty * after), -1.51, 1.48), moved = !0, mag = k, indicate(), k;
  }
  function shift(a2, b2) {
    let height2 = 2 * half4(world.baseFov()) / mag;
    moved = !0, yaw += a2 * camera.aspect * height2 / Math.max(0.351, Math.cos(pitch3)), pitch3 = clamp(pitch3 + b2 * height2, -1.51, 1.48);
  }
  function frame4(dt, ready) {
    var _a;
    aspect !== camera.aspect && (which && !moved ? reset() : aspect = camera.aspect);
    let k = reduce ? 1 : 1 - Math.exp(-23 * dt);
    return heading += k * wrap2(yaw - heading), elevation2 += k * (pitch3 - elevation2), power += k * (mag - power), camera.position.set(...anchor2), camera.rotation.set(elevation2, heading, 0, "YXZ"), state.zoom = world.baseFov() - 2 * Math.atan(half4(world.baseFov()) / power) / rad2, state.field.drawn = ready, (_a = state.field).sharp || (_a.sharp = ready && settled()), mag;
  }
  return { select, off, reset, frame: frame4, zoom, shift };
}

// one-roll.js
var roll = [
  ["The enlarger", "camera", 2, 1.945],
  ["Drying prints", "camera", 3, 0.27],
  ["Red kettle", "diner", 1, 0.52],
  ["Bookbinder", "books", 2, -0.32],
  ["Blue silk", "cleaners", 6, -0.71],
  ["Hat blocks", "flowers", 6, 0.43],
  ["Optician", "jeweler", 4, -0.47],
  ["The Palace", "cinema", 4, 0.65],
  ["Piano lesson", "market", 7, 0.39],
  ["The wireless", "hotel", 21, 0.55],
  ["First loaves", "bakery", 3, 0.35],
  ["Dispensary", "drugstore", 8, 1.036],
  ["Switchboard", "depot", 5, 0.28],
  ["Hand sorted", "post", 4, 0.49],
  ["The ledger", "bank", 10, 0.47],
  ["The survey", "post", 1, 0.62],
  ["Moving day", "hotel", 38, 0.44]
];
function imageAt(index) {
  let [name, wall, bay2] = roll[index];
  return { name, wall, plate: plateAt(wall, bay2), frame: index + 1, drawn: !1, sharp: !1 };
}
var windows = roll.map(([title, key, bay2, deviation]) => {
  let [s, z, , H, , , , , setback = 0] = frontages.find((a3) => a3[2] === key), { crop: [l, t, r2], cut: cut3, hall = 4.35, upper } = elevations[key], [a2, b2, head, sill2] = upper[bay2], x = s * (11.25 + setback), h4 = (sill2 - head) * (H - hall) / (cut3 - t), w2 = (b2 - a2) * 16 / (r2 - l), u = z + s * ((a2 + b2 - 2 * l) * 8 / (r2 - l) - 8), c = hall + (cut3 - sill2) * (H - hall) / (cut3 - t) + 0.15 + h4 * 0.49, eye = [s * 2.46, Math.max(2.7, c * 0.467), u + s * deviation];
  return [title, eye, [x, c, u], h4 * 1.526, w2 * 1.25, Math.min(2.67, eye[2] + 85.16, 15.7 - eye[2]), 1.175];
});

// vitrine.js
var sights = {
  7: windows,
  8: survey,
  0: [
    ["Market Cameras", [-7.959, 2.377571, -5.522355], [-11.653, 2.404571, -5.946355], 3.69, 3.41, 0.659, 0.381],
    ["Press camera", [-10.691, 1.656571, -5.646355], [-11.567, 1.583571, -5.910355], 0.524, 0.413, 0.248, 0.131],
    ["Ground glass", [-12.086, 1.583571, -5.840055], [-11.7395, 1.579571, -5.888555], 0.233, 0.177, 0, 0],
    ["The shutter", [-11.048, 1.613371, -6.003355], [-11.474, 1.582571, -5.925855], 0.138, 0.149, 0.151, 0.073],
    ["Bellows", [-11.12, 1.715371, -6.208355], [-11.567, 1.568371, -5.913355], 0.251, 0.267, 0.092, 0.128],
    ["Flashbulb", [-10.948, 1.823371, -6.182355], [-11.644, 1.755371, -6.013355], 0.206, 0.226, 0.179, 0.133],
    ["Twin reflex", [-10.844, 1.459571, -5.578355], [-11.539, 1.407571, -5.492355], 0.236, 0.189, 0.244, 0.128],
    ["Rangefinder", [-11.008, 1.615571, -6.156355], [-11.56, 1.479571, -6.314355], 0.149, 0.211, 0.227, 0.117],
    ["Frame 17", [-11.147, 1.275571, -5.585355], [-11.366, 1.116071, -5.586355], 0.126, 0.173, 0.086, 0.047],
    ["Order 264", [-10.912, 1.295571, -6.146355], [-11.368, 1.194571, -6.221355], 0.258, 0.221, 0.117, 0.074],
    ["For collection", [-10.659, 1.447571, -6.552355], [-11.333, 1.291571, -6.623355], 0.558, 0.466, 0.167, 0.09]
  ],
  1: [
    ["Blue silk", [9.095, 2.014, -21.25], [11.412, 2.187, -21.25], 2.426, 1.334, 0.97, 0.47],
    ["The buttons", [10.44, 2.632, -21.28], [11.478, 2.681, -21.24], 0.697, 0.637, 0.61, 0.284],
    ["A summer hat", [10.448, 1.936, -22.048], [11.56, 1.594, -22.06], 0.71, 0.48, 0.655, 0.411],
    ["Kid gloves", [10.53, 1.879, -20.314], [11.573, 1.394, -20.382], 0.682, 0.494, 0.57, 0.347],
    ["Ready Tuesday", [10.41, 1.504, -19.946], [11.169, 1.213, -19.955], 0.497, 0.698, 0.211, 0.233]
  ],
  2: [
    ["At the fitting", [-10.548, 1.776, -35.347], [-11.101, 1.66, -35.347], 0.267, 0.238, 0.167, 0.13],
    ["Pocket watch", [-10.789, 1.617, -34.034], [-11.289, 1.352, -34.027], 0.184, 0.164, 0.322, 0.189],
    ["At the bench", [-9.15, 1.765, -35.988], [-12.894, 1.998, -35.42], 2.216, 1.749, 0.784, 0.358],
    ["The tools", [-10.769, 2.031, -36.623], [-11.31, 1.274, -36.63], 0.343, 0.366, 0.362, 0.227]
  ],
  3: [
    ["City Cab", [-2.55, 1.589, -27.89], [-2.81, 1.182, -31.21], 1.549, 2.172, 0.42, 0.213],
    ["A guest", [-4.107, 1.475, -31.868], [-3.146, 1.238, -31.946], 0.713, 0.463, 0.195, 0.152],
    ["Carnations", [-4.05, 1.457, -31.817], [-3.129, 1.114, -31.831], 0.373, 0.29, 0.131, 0.106],
    ["The driver", [-4.32, 1.479, -31.617], [-2.611, 1.154, -31.03], 0.842, 1.034, 0.277, 0.119],
    ["By his watch", [-1.559, 1.457, -31.068], [-2.332, 1.133, -31.019], 0.132, 0.146, 0.057, 0.071],
    ["The meter", [-4.019, 1.521, -31.333], [-2.939, 1.157, -30.735], 0.368, 0.539, 0.111, 0.106]
  ],
  4: [
    ["No. 17", [0.031, 1.871, -33.69], [0, 1.688, -28.15], 4.298, 3.144, 2.94, 0.434],
    ["At the controls", [-0.217, 2.061, -28.593], [-0.426, 1.91, -27.93], 1.061, 0.762, 0.185, 0.133],
    ["Down the aisle", [-0.016, 2.085, -18.719], [0, 1.913, -25.332], 7.202, 4.867, 0.224, 0.236],
    ["A violin case", [-0.114, 1.958, -25.471], [-0.729, 1.724, -24.367], 1.019, 0.835, 0.154, 0.171],
    ["The morning paper", [0.346, 2.216, -20.984], [0.772, 1.692, -21.771], 1.243, 0.907, 0.091, 0.089],
    ["To City Hall", [0.264, 2.019, -28.004], [0.363, 1.615, -31.61], 3.887, 2.618, 0.152, 0.108],
    ["Power & brake", [0.024, 2.158, -28.061], [-0.347, 1.663, -28.331], 0.523, 0.623, 0.078, 0.099],
    ["Last fare", [0.33, 2.003, -27.797], [0.557, 1.716, -26.999], 0.87, 0.747, 0.222, 0.131],
    ["Slide the cards", [-0.587, 2.277, -22.7], [-1.016, 2.656, -22.7], 0.806, 1.162, 3.633, 0.044, -1],
    ["Across the aisle", [0.587, 2.277, -22.7], [1.016, 2.656, -22.7], 0.806, 1.162, 3.633, 0.044, 1]
  ],
  5: [
    ["Walter’s seat", [11.214, 1.711, -10.071], [11.379, 1.474, -8.32], 1.884, 1.756, 0.047, 0.089],
    ["Rose’s seat", [11.301, 1.752, -8.248], [11.639, 1.492, -9.732], 1.591, 1.554, 0.084, 0.098],
    ["Two forks", [11.269, 1.752, -9.015], [11.432, 1.267, -9.157], 0.485, 0.483, 0.111, 0.106],
    ["Cherry pie", [11.174, 1.394, -9.154], [11.46, 1.272, -9.111], 0.153, 0.218, 0.087, 0.056],
    ["Lipstick", [11.261, 1.464, -8.639], [11.507, 1.327, -8.797], 0.151, 0.177, 0.126, 0.082],
    ["Carnations", [11.445, 1.586, -9.359], [11.723, 1.461, -9.134], 0.265, 0.184, 0.118, 0.116],
    ["The check", [11.346, 1.573, -8.576], [11.464, 1.253, -8.609], 0.196, 0.141, 0.046, 0.041],
    ["Sugar & cream", [11.513, 1.547, -9.471], [11.83, 1.314, -9.391], 0.303, 0.282, 0.066, 0.043],
    ["Five cents", [11.71, 1.912, -8.256], [12.074, 1.741, -7.259], 0.887, 0.896, 0.262, 0.134],
    ["The last day", [11.978, 1.949, -9.41], [12.199, 1.919, -11.354], 1.179, 1.874, 0.318, 0.219],
    ["Market Street", [12.406, 1.775, -9.008], [11.234, 1.567, -9.214], 1.494, 1.487, 0.402, 0.139],
    ["Bill of sale", [11.944, 1.451, -9.671], [11.555, 1.393, -9.607], 0.182, 0.182, 0.093, 0.081]
  ],
  6: [
    ["One copy", [7.841608, 1.588, -56.623713], [9.425, 1.523, -58.115], 1.207, 1.649, 0.646, 0.259],
    ["June 18", [9.096545, 2.103, -57.808859], [9.425, 1.342, -58.115], 0.496, 0.555, 0.232, 0.155],
    ["The carrier", [9.225843, 1.678, -57.732262], [9.1054, 1.773, -58.460972], 0.506, 0.458, 0.234, 0.145],
    ["Her reply", [8.99596, 1.782, -58.038588], [9.7446, 1.573, -57.769028], 0.637, 0.463, 0.211, 0.126],
    ["Market Street", [8.19443, 1.161, -58.116345], [8.751142, 1.061, -58.378767], 0.495, 0.462, 0.267, 0.141],
    ["Carrier 17", [8.462488, 1.069, -58.201966], [8.690359, 1.059, -58.43425], 0.182, 0.191, 0.112, 0.073],
    ["Across the curb", [10.921808, 1.76, -59.278532], [9.425, 1.459, -58.115], 1.412, 1.756, 0.605, 0.273]
  ]
};
function reading(state, reduce) {
  state.readAt = 0;
  let run3 = {
    moving: !reduce,
    done: !1,
    shift: 0,
    get label() {
      return run3.done ? "Watch again" : run3.moving ? "Pause" : state.readAt ? "Continue" : "Watch";
    },
    toggle() {
      run3.done && (state.readAt = 0, run3.done = !1), run3.moving = !run3.moving;
    },
    tick(dt) {
      state.readAt = Math.min(13.93, state.readAt + dt), state.readAt === 13.93 && (run3.done = !0, run3.moving = !1);
    },
    leave() {
      state.readAt = null;
    }
  };
  return run3;
}
function cabinet(world, state, controls2, change, reduce, sound, prints2, journal2) {
  let { camera } = world, gl = $("#gl"), veil = $("#veil"), bar = $("#study"), close = $("#studyBack"), field = fieldCamera(world, state, reduce), title = $("#specimen"), scale = $("#studyZoom"), can = () => state.phase === "study" && !state.paused && !state.contextLost, prior = null, serial = 0, frameNo = 0, send = null, changed = 0, u = 0, v = 0, focus = 1, x = 0, y = 0, lens2 = 1, held = 0, points2 = /* @__PURE__ */ new Map(), depart = $("#depart"), ride = null, notice = $("#readAlong"), detail = [
    null,
    ["Small notices", [0.894, 1.554, -21.972], [0.796, 1.427, -21.59], 0.497, 0.559, 0.039, 0.044],
    ["Lost property", [0.081, 1.755, -28.124], [-0.039, 1.686, -28.484], 0.286, 0.374, 0.065, 0.056]
  ], insert = 0;
  notice.onclick = () => {
    if (!can() || serial !== 4 || frameNo !== 4 || send !== null) return;
    let next = [10, 11, 4][insert];
    reduce ? show(next) : (send = next, changed = state.clock);
  };
  let photo = register(state, () => can() && send === null, centre2, sound), trip = shutter2(state, world, sound, () => can() && send === null, prints2, reduce), aiming = () => state.inStudio && frameNo === 2;
  function nameRide() {
    depart.hidden = !ride, ride && (depart.textContent = serial === 6 ? ride.label : ride.done ? "Ride again" : ride.moving ? "Pause ride" : ride.shift !== 0 ? "Continue" : "Take a ride", depart.setAttribute("aria-pressed", String(ride.moving)));
  }
  depart.onclick = () => {
    if (can() && ride && send === null) {
      let first = !ride.moving && (ride.done || ride.shift === 0);
      ride.toggle(), nameRide(), state.onRail && first && (state.departure = !0);
    }
  };
  let px = 0, py = 0, sx = 0, sy = 0, lastTap = 0, start = null;
  function returnGlass() {
    let t = prior;
    if (!t) return;
    if (aiming() && world.swing(), photo.ready(!1), trip.ready(!1), state.inStudio = !1, ride && (ride.leave(), ride = null, state.onRail = state.departure = !1, nameRide()), camera.position.copy(t.pos), camera.quaternion.copy(t.angle), state.zoom = t.zoom, state.subject = t.subject, controls2.clear(), points2.clear(), prior = null, bar.hidden = close.hidden = notice.hidden = !0, insert = 0, veil.style.opacity = "0", veil.style.backgroundColor = t.bkg, t.page === "walk") {
      if (state.loft = null, serial === 8 && field.off(), change("walk"), state.clock = t.at, t.fromAlbum) {
        $("#album").focus({ preventScroll: !0 }), journal2();
        let back4 = $(serial === 8 ? "#streetPhoto" : "#windows");
        $("#contents").scrollTop = t.fromAlbum.scroll || 0, back4?.focus({ preventScroll: !0 }), back4?.scrollIntoView({ block: "nearest", behavior: "instant" });
      } else $("#carry").blur();
      return;
    }
    if (t.page === "back") {
      state.atTable = !1, change("back"), state.clock = t.at;
      let page = $("#back");
      page.hidden = !1, page.scrollTop = t.scroll, $("#booth").focus({ preventScroll: !0 });
      return;
    }
    change("inspect"), state.clock = t.at;
    let panel3 = $("#memory");
    panel3.classList.remove("fresh"), panel3.hidden = !1, panel3.scrollTop = t.scroll, $(serial === 6 ? "#readNews" : "#inspectPane")?.focus({ preventScroll: !0 });
  }
  function leave() {
    if (!(!can() || !prior) && send !== -1) {
      if (reduce) {
        veil.style.opacity = "0", returnGlass();
        return;
      }
      send = -1, changed = state.clock;
    }
  }
  function bound() {
    let ext = 0.505 * (1 - 1 / focus);
    px = clamp(px, -ext, ext), py = clamp(py, -ext, ext);
  }
  function magnification(q2, tx = 0, ty = 0) {
    if (serial === 8) {
      focus = field.zoom(q2, tx, ty);
      return;
    }
    let prev = focus;
    aiming() && (tx = ty = px = py = 0), focus = clamp(q2, 1, 2.52), px += tx * (1 / prev - 1 / focus), py += ty * (1 / prev - 1 / focus), bound(), scale.textContent = focus > 1.02 ? "−" : "+", scale.setAttribute("aria-label", focus > 1.02 ? "Return to normal size" : "Magnify");
  }
  function show(n) {
    if (aiming() && world.swing(), insert = serial === 4 && n >= 10 ? n - 9 : 0, insert && (n = 4), frameNo = n, notice.hidden = serial !== 4 || n !== 4, notice.hidden || (notice.textContent = ["Read along", "By the gauges", "Back to reader"][insert]), photo.ready(serial === 5 && n === 0), state.loft = serial === 7 ? imageAt(n) : null, trip.ready(serial === 0 && n === 2 || serial === 7 || serial === 8), serial === 8) {
      release(), focus = field.select(prior, n);
      return;
    }
    u = v = x = y = sx = sy = px = py = lastTap = 0, lens2 = 1, magnification(1), release();
    let a2 = sights[serial];
    u = x = firstCard(), title.textContent = n + 1 + " / " + a2.length + "   " + (detail[insert] || a2[n])[0];
  }
  function open(i, fromAlbum = !0) {
    let atTable = i === 5, upstairs3 = i === 7, portable = i === 8;
    state.paused || state.contextLost || !sights[i] || (portable ? state.phase !== "walk" || !state.found.has(0) : upstairs3 ? state.phase !== "walk" || !state.seenEnd : atTable ? state.phase !== "back" || !state.seenEnd : state.phase !== "inspect") || (state.atTable = atTable, state.inStudio = i === 0, close.textContent = portable && !fromAlbum ? "Back to street" : upstairs3 || portable ? "Back to album" : atTable ? "Back to print" : "Back to clue", prior = {
      pos: camera.position.clone(),
      angle: camera.quaternion.clone(),
      zoom: state.zoom,
      yaw: camera.rotation.y,
      pitch: camera.rotation.x,
      fromAlbum,
      subject: state.subject,
      bkg: veil.style.backgroundColor,
      at: state.clock,
      page: state.phase,
      scroll: $(atTable ? "#back" : "#memory").scrollTop
    }, serial = i, show(0), changed = 0, send = null, state.onRail = i === 4, i === 6 && (ride = reading(state, reduce)), (i === 3 || state.onRail) && (ride = world.traffic.board(state.onRail, world.street.slips.open)), nameRide(), controls2.clear(), change("study"), bar.hidden = close.hidden = !1, close.focus({ preventScroll: !0 }), veil.style.backgroundColor = "#1d150d", veil.style.opacity = reduce ? "0" : "1");
  }
  function flip(step) {
    if (!can() || send === -1 || serial === 8 && !state.seenEnd) return;
    let n = sights[serial].length, next = ((serial === 4 && send >= 10 ? 4 : send ?? frameNo) + n + step) % n;
    reduce ? show(next) : (send = next, changed = state.clock);
  }
  close.onclick = leave, $("#studyPrev").onclick = () => flip(-1), $("#studyNext").onclick = () => flip(1), $("#widen").onclick = () => {
    can() && serial === 8 && magnification(focus / 1.61);
  }, scale.onclick = () => {
    if (!can()) return;
    if (serial === 8) {
      magnification(focus * 1.61);
      return;
    }
    if (focus > 1.02) {
      magnification(1);
      return;
    }
    let mark = insert === 1 ? [0.792, 1.459, -21.584, clamp(1.193 + (camera.aspect - 0.46) * 0.638, 1.168, 1.47)] : insert === 2 ? [0.046, 1.67, -28.47, 1.86] : serial === 4 && {
      3: [-0.516, 1.696, -24.535, 2.38],
      4: [0.786, 1.471, -21.551, 2.41],
      7: [0.731, 1.898, -26.937, 1.977]
    }[frameNo];
    if (!mark) {
      magnification(1.894);
      return;
    }
    let [a2, b2, c, k] = mark, spot = camera.position.clone().set(a2, b2, c + (ride?.shift || 0)).project(camera);
    magnification(k), px = spot.x * 0.5, py = spot.y * 0.5, bound();
  };
  function rack2() {
    return sights[serial]?.[frameNo][7] || 0;
  }
  function firstCard() {
    return rack2() === -1 ? -1 / 7 : rack2() === 1 ? 3 / 7 : 0;
  }
  function centre2() {
    if (serial === 8) {
      focus = field.reset();
      return;
    }
    u = firstCard(), v = 0, magnification(1);
  }
  function release() {
    points2.clear(), start = null, lastTap = 0, photo.compare(!1);
  }
  function shift(a2, b2) {
    if (serial === 8) {
      field.shift(a2, b2);
      return;
    }
    if (aiming()) {
      let span = Math.min(innerHeight * 0.62, innerWidth * 0.71, 616);
      u = clamp(u + a2 * innerWidth * 2.42 / (span * focus ** 0.39), -1, 1), v = clamp(v + b2 * innerHeight * 1.54 / (span * focus ** 0.39), -1, 1);
      return;
    }
    if (focus > 1.02) {
      px -= a2 / focus, py += b2 / focus, bound();
      return;
    }
    let gain = 3.47 / Math.min(884, innerWidth, innerHeight);
    u = clamp(u + a2 * (rack2() ? Math.max(0.466, camera.aspect * 0.37) : innerWidth * gain), -1, 1), v = clamp(v + b2 * innerHeight * gain, -1, 1);
  }
  title.onclick = centre2;
  function separate() {
    let [a2, b2] = points2.values();
    return Math.hypot(a2.x - b2.x, a2.y - b2.y);
  }
  let cursor = (e) => ({ x: e.clientX, y: e.clientY });
  gl.addEventListener("pointerdown", (e) => {
    !can() || points2.size === 2 || e.button !== 0 || (gl.setPointerCapture(e.pointerId), points2.set(e.pointerId, cursor(e)), start = points2.size === 1 ? { ...cursor(e), at: performance.now() } : null, points2.size === 2 && (held = Math.max(4, separate()) / focus, lastTap = 0));
  }), gl.addEventListener("pointermove", (e) => {
    let p2 = points2.get(e.pointerId);
    if (!p2 || !can()) return;
    let next = cursor(e);
    if (points2.set(e.pointerId, next), points2.size === 2) {
      let [a2, b2] = points2.values();
      magnification(separate() / held, (a2.x + b2.x) / 2 / innerWidth - 0.5, 0.5 - (a2.y + b2.y) / 2 / innerHeight);
      return;
    }
    start && Math.hypot(next.x - start.x, next.y - start.y) > 10 && (start = null), shift((next.x - p2.x) / innerWidth, (next.y - p2.y) / innerHeight);
  }), gl.addEventListener("pointerup", (e) => {
    if (!can() || !start || !points2.has(e.pointerId)) return;
    let now = performance.now();
    now - start.at < 284 && (lastTap && now - lastTap.at < 350 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 33 ? (magnification(focus > 1.02 ? 1 : 2.12, e.clientX / innerWidth - 0.5, 0.5 - e.clientY / innerHeight), lastTap = 0) : lastTap = { ...cursor(e), at: now }), start = null;
  });
  for (let name of ["pointerup", "lostpointercapture", "pointercancel"]) gl.addEventListener(name, (e) => points2.delete(e.pointerId));
  addEventListener("blur", release), document.addEventListener("visibilitychange", release), addEventListener("wheel", (e) => {
    if (!can() || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    let aim = e.target === gl;
    magnification(focus * Math.exp(clamp(-e.deltaY * 18e-4, -0.32, 0.32)), aim ? e.clientX / innerWidth - 0.5 : 0, aim ? 0.5 - e.clientY / innerHeight : 0);
  }, { passive: !1 }), addEventListener("keydown", (e) => {
    if (!(!can() || e.ctrlKey || e.altKey || e.metaKey)) {
      if (serial === 8) {
        if (["KeyA", "KeyW", "KeyS", "KeyD"].includes(e.code)) {
          shift(e.code === "KeyA" ? 0.088 : e.code === "KeyD" ? -0.088 : 0, e.code === "KeyW" ? 0.088 : e.code === "KeyS" ? -0.088 : 0), e.preventDefault();
          return;
        }
        if (["=", "+", "-"].includes(e.key)) {
          magnification(focus * (e.key === "-" ? 0.7874 : 1.27)), e.preventDefault();
          return;
        }
      }
      if ((state.field || state.loft || aiming()) && e.code === "KeyF") {
        !e.repeat && !e.defaultPrevented && trip.expose(), e.preventDefault();
        return;
      }
      if (state.atTable && frameNo === 0) {
        if (e.code === "KeyP") {
          e.repeat || photo.toggle(), e.preventDefault();
          return;
        }
        if (e.code === "KeyC") {
          photo.compare(!0), e.preventDefault();
          return;
        }
      }
      switch (e.key) {
        case "ArrowRight":
          e.repeat || flip(1);
          break;
        case "ArrowLeft":
          e.repeat || flip(-1);
          break;
        case "0":
        case "Home":
          centre2();
          break;
        case "=":
        case "+":
          magnification(focus + 0.19);
          break;
        case "-":
          magnification(focus - 0.19);
          break;
        case "a":
        case "d": {
          let d2 = e.key === "a" ? 1 : -1;
          aiming() ? u = clamp(u - 0.138 * d2, -1, 1) : rack2() && focus <= 1.02 ? u = clamp(u + d2 * 2 / 7, -1, 1) : shift(d2 * (focus > 1.02 ? 0.066 : -0.033), 0);
          break;
        }
        case "w":
          aiming() ? v = clamp(v - 0.178, -1, 1) : shift(0, 0.044);
          break;
        case "s":
          aiming() ? v = clamp(v + 0.178, -1, 1) : shift(0, -0.044);
          break;
        default:
          return;
      }
      e.preventDefault();
    }
  });
  function frame4(dt) {
    let elapsed = state.clock - changed;
    if (send !== null && elapsed >= 0.138) {
      if (send === -1) {
        returnGlass();
        return;
      }
      show(send), send = null, changed = state.clock;
    }
    let alpha = send !== null ? smooth(0, 0.138, elapsed) : 1 - smooth(0, 0.22, state.clock - changed);
    if (veil.style.opacity = reduce ? "0" : String(alpha), serial === 8) {
      focus = field.frame(dt, send === null && state.clock - changed > 0.36), trip.update(), state.subject = null;
      return;
    }
    let [, pos3, aim, h4, w2, side3, lift] = detail[insert] || sights[serial][frameNo], speed2 = reduce ? 1 : 1 - Math.exp(-14 * dt);
    x += speed2 * (u - x), y += speed2 * (v - y), lens2 += speed2 * (focus - lens2);
    let [a2, b2, c] = aim;
    ride?.moving && (ride.tick(dt), ride.done && nameRide());
    let travel = ride?.shift || 0, dx0 = a2 - pos3[0], dz0 = c - pos3[2], run3 = x * side3 / Math.max(0.01, Math.hypot(dx0, dz0)), portrait = rack2() ? clamp((1.03 - camera.aspect) * 2.2, 0, 1) : 0, orbit = ride || state.atTable || state.inStudio, ex = orbit ? pos3[0] + dz0 * run3 - 0.078 * rack2() * portrait : pos3[0], dz = orbit ? -dx0 * run3 : (dx0 > 0 ? -1 : 1) * x * side3, ez = pos3[2] + dz;
    camera.position.set(ex, pos3[1] + y * lift - 0.246 * portrait, ez + travel);
    let fix = c + (rack2() ? dz : 0);
    camera.lookAt(a2, b2, fix + travel);
    let range = Math.hypot(ex - a2, camera.position.y - b2, ez - fix), room2 = state.loft && innerHeight < 515 && camera.aspect > 1.3 ? 1.165 : state.atTable && innerHeight < 515 && camera.aspect > 1.3 && { 2: 1.17, 3: 1.133, 6: 1.312, 9: 1.123, 11: 1.23 }[frameNo] || 1, span = Math.min(2.218 * range, Math.max(h4 * room2, w2 / camera.aspect));
    sx += speed2 * (px - sx), sy += speed2 * (py - sy);
    let dx = sx * span * camera.aspect, dy = sy * span;
    (dx || dy) && (camera.rotateY(-Math.atan(dx / range)), camera.rotateX(Math.atan(dy / Math.hypot(range, dx))));
    let through = aiming();
    through && world.swing(camera, x, y, lens2);
    let enlarger = through ? lens2 ** 0.428 : lens2;
    state.zoom = world.baseFov() - clamp(114.59156 * Math.atan(span / (2 * range * enlarger)), 4.7, 96), state.atTable && photo.frame(span, lens2, sx, sy, points2.size === 1 && !!start), state.loft && (state.loft.drawn = elapsed > 0.265 && send === null && state.clock - changed > 0.265), (state.inStudio || state.loft) && trip.update(), state.subject = null;
  }
  return { open, leave, frame: frame4, release };
}

// countershot.js
function coverage(camera, c, clock, reduce, box2) {
  let { foot: n, x, z, at } = c, portrait = camera.aspect < 0.99, steady = reduce ? 0 : 1, track = smooth(5.49, 23.26, n);
  function lens2(px, py, pz, tx, ty, tz, span, width) {
    let range = Math.hypot(tx - px, ty - py, tz - pz);
    return camera.position.set(px, py, pz), camera.lookAt(tx, ty, tz), clamp(114.59156 * Math.atan(Math.max(span, width / camera.aspect) / 2 / range), 12, 85);
  }
  if (clock < 0)
    return lens2(x + 1.68, 1.568, z + 0.554, x + 0.055, 1.549, z, 0.949, 0.728);
  if (clock < 4.344) {
    let q2 = reduce ? clock > 1.91 ? 1 : 0 : smooth(1.466, 2.486, clock), y = clock > 0.18 && box2 ? box2.position.y + 0.074 : 1.307, sway = clock > 0.18 && box2 ? box2.position.z - z : 0, slide3 = steady * smooth(0, 1.796, clock);
    return lens2(
      x + 0.834 + 0.038 * slide3 - 0.241 * q2,
      1.912 - 0.061 * q2,
      z + 0.066 - 0.156 * q2,
      x + 0.39 - 0.039 * q2,
      1.304 * (1 - q2) + q2 * y,
      z + q2 * (-0.104 + sway),
      0.345 - 0.201 * q2,
      0.456 - 0.298 * q2
    );
  }
  if (n < 5.12) {
    let tilt = smooth(1.84, 4.87, n);
    return lens2(-3.794, 1.488, z + 0.927, x + 0.183, 1.328 - 0.144 * tilt, z, 1.375, 0.926);
  }
  if (n < 23.46) {
    let arch2 = Math.sin(track * 3.141593), mx = steady * (1.03 - 2.29 * track), fx = reduce && !portrait ? 0 : x + 0.29 - 0.184 * track;
    return lens2(
      mx,
      0.892 + 0.371 * steady * arch2,
      z + 6.83 - 0.61 * steady * arch2,
      fx,
      0.887,
      z,
      3.091 - 0.309 * arch2 * steady,
      reduce && !portrait ? 11.98 : 1.562
    );
  }
  if (n < 28.24) {
    let j = smooth(23.5, 28.89, n);
    return lens2(4.013 + steady * 0.84 * j, 1.54, z + 1.863, 6.66 + j * 1.536, 1.078, z, 2.42, 2.75);
  }
  let k = steady * smooth(0, 4.17, at), v = steady * Math.sin(smooth(0.04, 3.61, at) * Math.PI);
  return lens2(
    8.73 - 0.25 * k,
    1.661 - 0.065 * k,
    z + 1.904 - 0.118 * k,
    8.551,
    1.462 + 0.064 * k - 0.032 * v,
    z,
    1.354 - 0.146 * k,
    1.52
  );
}
function countershot(world, state, controls2, change, finish, reduce, sound) {
  let { traffic, camera } = world, c = traffic.courier, veil = $("#veil"), back4 = $("#leave"), from = null, entered = !1, out2 = null, readAt = null;
  function start() {
    state.paused || state.contextLost || !state.found.has(0) || from || (controls2.clear(), sound?.active && sound.active.key !== "c1" && sound.hush(), from = {
      position: camera.position.clone(),
      angle: camera.quaternion.clone(),
      subject: state.subject,
      zoom: state.zoom
    }, entered = !1, out2 = null, readAt = null, change("reel"), veil.style.backgroundColor = "#201713", back4.hidden = !1, back4.focus({ preventScroll: !0 }));
  }
  function leave() {
    !from || out2 !== null || state.paused || state.contextLost || (out2 = state.clock);
  }
  function frame4(t) {
    if (out2 !== null) {
      let q2 = smooth(out2, out2 + 0.185, t);
      if (veil.style.opacity = q2, q2 < 1) return;
      let bypass = Math.hypot(state.feet.x - c.x, state.feet.z - c.z) > 0.94;
      traffic.reel(!1, c.at > 2.59 && bypass), camera.position.copy(from.position), camera.quaternion.copy(from.angle), state.zoom = from.zoom, state.subject = from.subject, from = null, back4.hidden = !0, finish(), veil.style.opacity = 0;
      return;
    }
    if (t < 0.23) {
      veil.style.opacity = smooth(0.01, 0.23, t);
      return;
    }
    if (entered || (state.subject = null, traffic.reel(!0), entered = !0), readAt === null) {
      let rec = sound?.active;
      (rec?.key !== "c1" || rec.t >= rec.duration || t > 7.6 || t < 0.35 && rec.duration - rec.t < 0.48) && (readAt = t);
    }
    let time = readAt === null ? -1 : t - readAt;
    time >= 4.384 && (c.started = !0), state.zoom = world.baseFov() - coverage(camera, c, time, reduce, world.exchange.parcel.root), veil.style.opacity = 1 - smooth(0.23, 0.49, t), c.foot === steps && c.at > 4.648 && leave();
  }
  return back4.onclick = leave, { start, frame: frame4, leave };
}

// bromide.js
function placePortrait(back4, reduce) {
  let photo = $("#portrait"), then = $("#then"), page = $("#backInner"), label2 = $("#message .label"), name = $("#answer"), why = $("#why"), letter = $("#message blockquote"), signed = $("#signed"), controls2 = $("#message .actions"), named = 4.96 + 7.523, end = durations.final, box2;
  function measure() {
    photo.style.transform = "none";
    let r2 = photo.getBoundingClientRect(), w2 = innerWidth, h4 = innerHeight, bottom = w2 < 540 ? 93 : Math.max(65, h4 * 0.128), top4 = w2 < 540 ? 72 : Math.max(29, h4 * 0.082), height2 = Math.max(h4 * 0.43, h4 - bottom - top4);
    return {
      w: w2,
      h: h4,
      x: w2 / 2 - r2.x - r2.width / 2,
      y: top4 + height2 / 2 - r2.y - r2.height / 2,
      s: Math.min(w2 * 0.82 / r2.width, height2 / r2.height)
    };
  }
  function show(el, start, stop2, t) {
    el.style.opacity = String(smooth(start, stop2, t));
  }
  function expose(t, flip) {
    back4.hidden = !1, (!box2 || box2.w !== innerWidth || box2.h !== innerHeight) && (box2 = measure());
    let k = smooth(named - 1.123, named + 0.184, t), u = reduce ? t < named ? 1 : 0 : 1 - k, dx = box2.x * u, dy = box2.y * u, rot2 = reduce ? -5.1 * (1 - u) : u * 6.5 - 5.1, tilt = reduce ? 0 : 180 * (1 - flip);
    photo.style.transform = "translate(" + dx + "px," + dy + "px) rotateY(" + tilt + "deg) rotate(" + rot2 + "deg) scale(" + (1 + (box2.s - 1) * u) + ")";
    let density = smooth(7.79, reduce ? 8.38 : 7.964, t);
    return reduce && (density *= 1 - smooth(named - 0.53, named, t) + smooth(named, named + 0.53, t)), photo.style.opacity = String(density), page.style.setProperty("--laid", String(reduce ? smooth(named, named + 0.57, t) : k)), show(then, named - 0.241, named + 0.49, t), show(label2, named + 0.184, named + 0.676, t), show(name, named + 0.199, named + 0.806, t), show(why, named + 1.78, named + 2.56, t), show(letter, end + 0.04, end + 0.66, t), show(signed, end + 0.88, end + 1.43, t), t < end + 2.31 ? (reduce || show(controls2, end + 2.14, end + 2.31, t), !1) : (controls2.style.opacity = "1", photo.style.removeProperty("transform"), box2 = null, page.style.removeProperty("--laid"), !0);
  }
  return expose;
}

// reverse.js
function reverse(world, sound, state, change, reduce) {
  let { camera } = world, veil = $("#veil"), turn7 = $("#turn"), paper3 = $("#restored"), rose = $("#moment"), back4 = $("#back"), expose = placePortrait(back4, reduce), controls2 = $("#message .actions"), corner2 = camera.position.clone(), angle = 0, pitch3 = 0, lens2 = 0, snapped = !1, ready = !1;
  function warm() {
    if (ready) return;
    ready = !0, paper3.src = "plates/mended.webp", paper3.decode?.().catch(() => {
    });
    let stock2 = new Image();
    stock2.src = "plates/verso.webp";
    for (let [id, src] of [["#moment", "rose"], ["#then", "rose"], ["#portrait", "walter"]]) {
      let img = $(id + " img");
      img.src = "plates/" + src + ".jpg", img.decode?.().catch(() => {
      });
    }
  }
  function start() {
    warm(), change("ending"), state.subject = null, corner2.copy(camera.position), angle = camera.rotation.y, pitch3 = camera.rotation.x, lens2 = state.zoom, snapped = !1, back4.scrollTop = 0, back4.inert = !0, controls2.inert = !0, controls2.style.opacity = "0", veil.style.backgroundColor = "#271b10", sound.say("final");
  }
  function edge4(t) {
    if (reduce) return;
    let k = smooth(-0.096, 1.381, t), narrow = 1 - smooth(0.5, 1.23, camera.aspect), d2 = -0.322 - 0.554 * narrow - angle;
    camera.position.set(
      corner2.x + (-2.64 - corner2.x) * k,
      corner2.y + (2.31 - corner2.y) * k,
      corner2.z + (-83.83 - corner2.z) * k
    ), camera.rotation.set(pitch3 + (-0.681 + 0.084 * narrow - pitch3) * k, angle + Math.atan2(Math.sin(d2), Math.cos(d2)) * k, 0, "YXZ"), state.zoom = lens2 * (1 - k) + k * 3.5;
  }
  function diner(t) {
    let k = reduce ? 0.53 : smooth(0.65, 4.89, t), p2 = camera.position;
    p2.set(9.928 + 0.318 * k, 1.797 - 0.127 * k, -9.563 + 0.442 * k);
    let x = 11.512, y = 1.38 - 0.018 * k, z = -9.197, d2 = Math.hypot(x - p2.x, y - p2.y, z - p2.z);
    camera.lookAt(x, y, z);
    let field = Math.max(0.845 - 0.149 * k, (1.315 - 0.161 * k) / Math.max(0.32, camera.aspect));
    state.zoom = world.baseFov() - 114.59156 * Math.atan(field / (2 * d2));
  }
  function face2(t) {
    turn7.hidden = !1, turn7.style.opacity = String(smooth(3.56, 4.18, t));
    let slide3 = smooth(5.36, 6.71, t), tip2 = smooth(7.05, 8.53, t), chair2 = rose.firstElementChild, present = chair2.complete && chair2.naturalWidth > 0;
    rose.style.opacity = String(present ? reduce ? 1 - smooth(5.49, 5.94, t) : 1 : 0), rose.style.transform = reduce ? "none" : "translateX(calc(" + -53 * slide3 + "vw - " + 75 * slide3 + "%)) rotate(" + (-1.4 - 8.1 * slide3) + "deg) scale(" + (1.034 - 0.09 * smooth(3.59, 5.74, t)) + ")";
    let printReady = paper3.complete && paper3.naturalWidth > 0;
    paper3.style.opacity = String(printReady ? (present ? reduce ? smooth(5.94, 6.41, t) : smooth(5.27, 5.91, t) : 1) * (reduce ? 1 - smooth(7.25, 7.79, t) : 1) : 0), paper3.style.transform = reduce ? "none" : "rotateY(" + -tip2 * 180 + "deg) rotate(-3.86deg) scale(" + (1.051 - 0.086 * slide3 + 0.022 * smooth(6.32, 7.55, t)) + ")";
  }
  function verso(t) {
    turn7.hidden = !0, expose(t, smooth(7.05, 8.53, t)) && (sound.active?.key === "final" && sound.hush(), state.seenEnd = !0, controls2.inert = back4.inert = !1, change("back"));
  }
  function frame4(t) {
    t < 1.31 ? edge4(t) : t < 4.29 && diner(t), veil.style.opacity = String(smooth(0.888, 1.289, t) * (1 - smooth(1.345, 1.895, t))), !snapped && t >= 3.69 && (snapped = !0, sound.flash()), t >= 3.56 && t < 7.79 && face2(t), t >= 7.79 && verso(t);
  }
  return { warm, start, frame: frame4 };
}

// marks.js
var marks2 = {
  heel0: [0.088, 0.453],
  wet0: [0.629, 0.453],
  heel1: [1.17, 0.453],
  wet1: [1.711, 0.453],
  heel2: [2.252, 0.453],
  wet2: [2.793, 0.453],
  heel3: [3.334, 0.453],
  wet3: [3.875, 0.453],
  heel4: [4.416, 0.453],
  wet4: [4.957, 0.453],
  heel5: [5.498, 0.453],
  wet5: [6.039, 0.453],
  turn: [6.58, 1.02322],
  film: [7.69122, 0.94791],
  flap: [8.72712, 1.23597],
  grain: [10.05109, 6.11113],
  china0: [16.25022, 0.82925],
  china1: [17.16747, 0.94131],
  china2: [18.19678, 0.77587],
  china3: [19.06066, 0.95197],
  china4: [20.10063, 1.74706],
  clock0: [21.93569, 0.53675],
  clock1: [22.56044, 0.53675],
  brake: [23.18519, 1.57184],
  joint0: [24.84503, 0.416],
  joint1: [25.34903, 0.416],
  joint2: [25.85303, 0.416],
  engine: [26.35703, 7.08]
};

// foley.js
function kit(sound) {
  let ctx = sound.ctx, plays = {}, footIndex = -1, count = 0, leaf5 = 0;
  function sample4(name, level3, pan = 0, rate = 1, bed = !0, repeat = !1, delay = 0) {
    let b2 = sound.buffers.contacts, mark = marks2[name];
    if (!b2 || !mark || !repeat && level3 < 6e-3) return;
    let [start, length] = mark, src = ctx.createBufferSource(), gain = ctx.createGain();
    src.buffer = b2, src.playbackRate.value = rate, gain.gain.value = level3;
    let bus = output(ctx, bed ? sound.amb : sound.fx, pan);
    return src.connect(gain), gain.connect(bus.node), repeat ? (src.loop = !0, src.loopStart = start, src.loopEnd = start + length, src.start(ctx.currentTime + delay, start)) : src.start(ctx.currentTime + delay, start, length), plays[name] = (plays[name] || 0) + 1, { src, vol: gain.gain, pan: bus.position, rate: src.playbackRate };
  }
  function foot2(pos3, r2, pace) {
    if (!sound.buffers.contacts) return !1;
    footIndex = (footIndex + 1 + Math.floor(Math.random() * 5)) % 6;
    let wet2 = smooth(6.28, 6.77, Math.abs(pos3.x)) < 0.48 && r2 > 0.06, life = smooth(0.03, 0.64, r2), pitch3 = 0.925 + Math.random() * 0.127 + 0.07 * smooth(3.9, 6.8, pace);
    return sample4((wet2 ? "wet" : "heel") + footIndex, (0.23 + 0.34 * life) * (wet2 ? 0.775 : 1) * (0.895 + 0.18 * Math.random()), ++count % 2 ? -0.089 : 0.089, pitch3, !1), r2 < 0.36 && sound.noise(1220, 0.17, 0.052 * (1 - life), 0.17, 0.028), !0;
  }
  function paper3() {
    return !!sample4(["film", "flap", "turn"][leaf5++ % 3], 0.43, leaf5 % 2 ? -0.12 : 0.12, 0.98 + 0.08 * Math.random(), !1);
  }
  return { sample: sample4, plays, foot: foot2, paper: paper3 };
}

// street-sound.js
var people = meetings.map(([l, r2]) => {
  let [, x, z] = placements[l], [, a2, b2] = placements[r2];
  return [(x + a2) * 0.5, (z + b2) * 0.5];
});
function streetSound(sound, world) {
  let c = sound.ctx, mix2 = kit(sound), ear2 = listener(), hear = ear2.hear, { tram, cars } = world.traffic, clocks = world.furniture, engines = cars.filter((car) => car.userData.moving).map((car) => ({ car })), { sample: sample4 } = mix2, oldZ = tram.position.z, lastDwell = 0, lastTick = -1, china3 = -1, cup2 = 0, sweep3 = !1, back4 = !1, scrape = 0, hit = 0;
  function motor(v, key) {
    for (let [i, e] of engines.entries()) {
      let p2 = e.car.position, u = e.car.userData;
      if (!e.voice && key > 0.02 && (e.voice = sample4("engine", 0, 0, i ? 1 : 0.87, !0, !0, 0.11 * i)), !e.voice) continue;
      let loc = hear(p2.x, p2.z + u.direction * 1.53, 6.3), running = smooth(0.06, 5.2, u.velocity), throttle = 0.31 + 0.16 * running + Math.min(0.16, Math.max(0, u.velocity - (e.old || 0)) * 0.72), gain = key * v * loc.weight * u.fade.value * throttle;
      e.old = u.velocity, slide(e.voice.vol, gain, c, 0.155), slide(e.voice.pan, loc.pan, c, 0.103);
      let shift = 0.68 + (i ? 0.1 : 0) + 0.49 * running;
      slide(e.voice.rate, shift, c, 0.33);
    }
  }
  function cross2(z, speed2, level3) {
    if (!(Math.abs(z - oldZ) > 2))
      for (let axle of tram.userData.axles) {
        let a2 = oldZ + axle.position.z, b2 = z + axle.position.z;
        if (Math.floor(a2 / railSpan) === Math.floor(b2 / railSpan)) continue;
        let event = hear(tram.position.x, Math.round(b2 / railSpan) * railSpan, 6.5);
        sample4("joint" + hit++ % 3, level3 * event.weight * (0.086 + 0.215 * speed2), event.pan, 0.945 + 0.11 * speed2);
      }
  }
  function line4(v, key, wants, onRail) {
    let p2 = tram.position, u = tram.userData, d2 = u.direction, bogie = hear(p2.x, p2.z + 2.33 * d2, 8.2), speed2 = smooth(0.02, 4.26, u.velocity), level3 = v * key, loop2 = sound.loops.tram;
    loop2 && (slide(loop2.pan, bogie.pan, c, 0.119), slide(loop2.node.playbackRate, 0.57 + 0.47 * speed2, c, 0.28)), wants.tram = key * (0.06 + (0.11 + 0.78 * speed2) * bogie.weight), level3 > 0.012 && (oldZ !== p2.z && Math.abs(oldZ - p2.z) < 4 && cross2(p2.z, speed2, level3), !lastDwell && u.dwell > 0 && sample4("brake", level3 * bogie.weight * 0.72, bogie.pan, 0.955), !onRail && lastDwell > 0 && u.dwell === 0 && bogie.range < 19 && sound.bell(0.067 * level3, bogie.pan), !onRail && key > 0.92 && bogie.range < 14 && !sound.passed && (sound.passed = !0, sound.bell(0.072 * level3, bogie.pan)), bogie.range > 28 && (sound.passed = !1)), oldZ = p2.z, lastDwell = u.dwell;
  }
  let wallPan = 0, shelfPan = 0, wallHits = 0, dishes = 0;
  function tables(time, h4, v, inBooth, seated) {
    let mark = Math.floor(clocks.elapsed);
    if (mark !== lastTick)
      if (lastTick = mark, seated) {
        let wall = hear(13.146, -8.252, 2.52);
        wallPan = wall.pan, sample4("clock" + mark % 2, 0.138 * wall.weight * v, wall.pan, 1.139, !1) && wallHits++;
      } else for (let [x, z] of clocks.regulators) {
        let q2 = hear(x, z, 2.4);
        q2.range < 8 && sample4("clock" + mark % 2, 0.334 * q2.weight * h4[0] * v, q2.pan, 0.974);
      }
    let room2 = seated ? hear(12.139, -7.27, 3.16) : hear(11.51, -9.197, 4.36);
    if (time >= china3 && h4[0] > 0.72 && room2.range < 10 || inBooth && !back4) {
      let part = inBooth ? 1 : cup2++ % 5, vol = room2.weight * h4[0] * (inBooth ? 0.38 : seated ? 0.225 : 0.295) * v, pan = room2.pan * 0.81;
      sample4("china" + part, vol, pan, 0.96 + part % 3 * 0.065, !seated) && seated && (shelfPan = pan, dishes++), china3 = time + 3.72 + 1.37 * (cup2 % 4);
    }
    back4 = inBooth;
  }
  let lastDistance = -5, turned3 = !1;
  function ridge(p2, state) {
    if (state.time < scrape || Math.abs((state.distance || 0) - lastDistance) < 1.97) return;
    let best = null;
    for (let [i, f] of faults.entries()) {
      if (Math.abs(f[0] - p2.z) > 7.6) continue;
      let x = f[1] ? f[1] * Math.max(3.46, p2.x * f[1]) : p2.x, s = scar(i, x), w2 = s.w * (i === 5 ? 1 : 1 - state.heals[s.k]);
      if (!(w2 > 0.11)) continue;
      let edge4 = hear(x, s.z + (p2.z >= s.z ? w2 : -w2), 2.2);
      (!best || edge4.range < best.range) && (best = edge4);
    }
    best && best.range < 3.44 && sample4("grain", 0.167 * best.weight, best.pan, 1.14) && (lastDistance = state.distance || 0, scrape = state.time + 6.5);
  }
  function murmur(wants) {
    let all = 0.21, pan = 0, strongest = 0;
    for (let [x, z] of people) {
      let person = hear(x, z, 4.93);
      all += person.weight, pan += person.weight * person.pan, strongest = Math.max(strongest, person.weight);
    }
    wants.square *= 0.58 + 0.67 * strongest, slide(sound.loops.square?.pan, 0.86 * pan / all, c, 0.17), slide(sound.loops.steps?.pan, -0.46 * pan / all, c, 0.19);
  }
  let stride = 0, passed = !1;
  function parcel2(level3) {
    let c2 = world.traffic.courier;
    c2.foot < stride && (stride = 0, passed = !1);
    let step = Math.floor(c2.foot);
    if (stride === step && (passed || c2.at < 1.096)) return;
    let at = hear(c2.x + 0.21, c2.z, 3.79);
    if (step > stride) {
      let wet2 = Math.abs(c2.x + 0.2) < 6.5;
      at.range < 13 && sample4(
        (wet2 ? "wet" : "heel") + step * 5 % 6,
        at.weight * level3 * (wet2 ? 0.151 : 0.192),
        at.pan,
        0.885 + 0.126 * Math.sin(step * 2.66) ** 2
      ), stride = step;
    }
    c2.at >= 1.096 && !passed && (at.range < 9 && sample4("flap", at.weight * 0.198 * level3, at.pan, 1.27), passed = !0);
  }
  function update(state, eye, yaw, wants) {
    let { time, heals: h4, phase, clock } = state;
    ear2.place(eye, yaw);
    let ending2 = phase === "ending", opacity = phase === "back" ? 0 : ending2 ? 1 - smooth(3.62, 5.4, clock) : 1;
    phase === "intro" && !sweep3 && clock > 3.7 && clock < 5.6 && (sweep3 = !!sample4("grain", 0.21, -0.22, 1.08, !1)), ending2 && !turned3 && clock > 7.113 && clock < 8.016 && (turned3 = !!sample4("turn", 0.39, 0.19, 0.944, !1)), phase === "walk" && ridge(eye, state);
    let seated = !!state.atTable, outside = opacity * (seated ? 0.53 : 1);
    if (h4[0] > 0.53 && parcel2(outside), h4[1] + h4[2] > 1e-3 && murmur(wants), tables(time, h4, opacity, ending2 && clock > 1.81 && clock < 3.54, seated), motor(outside, smooth(0.16, 0.91, h4[3])), state.departure) {
      state.departure = !1;
      let front4 = hear(-0.42, tram.position.z - 5.3, 8);
      sound.bell(0.073, 0.72 * front4.pan);
    }
    if (line4(outside, smooth(0.08, 0.94, h4[4]), wants, state.onRail), seated) for (let key of Object.keys(wants)) wants[key] *= key === "air" ? 0.61 : 0.53;
    if (opacity < 1) {
      for (let key of ["tram", "square", "steps", "motors"]) wants[key] *= opacity;
      wants.air *= 0.18 + 0.82 * opacity;
    }
  }
  function status() {
    return {
      plays: { ...mix2.plays },
      motors: engines.map((e) => ({
        gain: e.voice?.vol.value || 0,
        pan: e.voice?.pan?.value || 0,
        speed: e.car.userData.velocity
      })),
      tram: sound.loops.tram?.pan?.value || 0,
      street: sound.loops.square?.pan?.value || 0,
      clock: lastTick,
      wallPan,
      shelfPan,
      wallHits,
      dishes
    };
  }
  return { update, status, foot: mix2.foot, paper: mix2.paper };
}

// game.js
prepare(Object.keys(elevations));
async function setup({ sound, stage: stage2, push, opening }) {
  let reduce = matchMedia("(prefers-reduced-motion:reduce)").matches, small = matchMedia("(pointer:coarse)").matches || innerWidth <= 740, canvas = $("#gl"), tools = $("#tools"), desk = $("#desk"), back4 = $("#back"), flip = $("#turn"), veil = $("#veil");
  opening.show(stage2, push, reduce);
  let world = await build(canvas, small, reduce, push, opening), { camera, traffic } = world, state = {
    phase: "title",
    clock: 0,
    time: 0,
    zoom: 0,
    paused: !1,
    seenEnd: !1,
    found: /* @__PURE__ */ new Set(),
    heals: new Float32Array(5),
    restored: 0,
    contextLost: !1
  }, running = !1, lastFrame = 0, raf = 0, hiddenUI = !1;
  function change(phase) {
    state.phase = stage2.dataset.phase = phase, state.clock = 0, $("#hud").hidden = phase !== "walk" || hiddenUI, $("#help").hidden = phase === "title", $("#skip").hidden = phase !== "intro", desk.hidden = phase !== "intro" && phase !== "title", phase !== "inspect" && ($("#memory").hidden = !0, state.drying && (state.drying = !1, $("#memory").classList.remove("washing"))), ["ending", "back"].includes(phase) || (back4.hidden = !0, flip.hidden = !0);
  }
  let controls2 = input({
    active: () => state.phase === "walk" && !state.paused,
    tap: (x, y) => walker.tap(x, y),
    mute: () => $("#mute").click(),
    camera: carry,
    journal: () => book.journal(),
    go: () => walker.go(),
    escape() {
      running && (state.paused ? book.closePanel() : state.phase === "inspect" ? book.dismiss() : state.phase === "reel" ? film.leave() : state.phase === "study" ? station2.leave() : state.phase === "back" && state.fromAlbum ? $("#explore").click() : book.help());
    },
    confirm() {
      state.paused || (state.phase === "walk" ? walker.confirm() : state.phase === "inspect" ? book.dismiss() : state.phase === "reel" ? film.leave() : state.phase === "study" ? station2.leave() : state.phase === "intro" && arrive(!0));
    }
  }), walker = makeWalker(world, state, controls2, sound, examine, reduce);
  state.feet = walker.pos, sound.ctx && sound.fx && (sound.field = streetSound(sound, world));
  let book = album(state, sound, controls2, change, walker.stop, walker.returnToStreet, push.hold, () => film.start(), (i, source) => station2.open(i, source), () => station2.release()), station2 = cabinet(world, state, controls2, change, reduce, sound, book.prints, book.journal);
  function carry() {
    return state.phase !== "walk" || state.paused || !state.found.has(0) ? !1 : (walker.stop(), station2.open(8, !1), !0);
  }
  $("#carry").onclick = carry, $("#booth").onclick = () => station2.open(5);
  let film = countershot(world, state, controls2, change, () => book.dismiss(), reduce, sound), end = reverse(world, sound, state, change, reduce);
  function examine(q2) {
    if (state.phase !== "walk" || state.paused) return;
    if (controls2.clear(), walker.stop(), q2.key === "edge") {
      state.found.size === 5 && !state.seenEnd && end.start();
      return;
    }
    if (state.found.has(q2.i)) return;
    state.found.add(q2.i), sound.rustleCard(), book.note(q2), state.found.size >= 3 && end.warm(), q2.i === 4 && sound.bell(0.085);
    let next = clues.find((c) => !state.found.has(c.i));
    if (next) {
      let im = new Image();
      im.src = "plates/" + next.key + ".jpg";
    }
  }
  function arrive(skip) {
    state.phase === "intro" && (push.hold(), (skip || sound.active?.key === "intro") && sound.hush(), veil.style.opacity = "0", change("walk"), controls2.clear(), walker.set(0, 4, 0, -0.042), walker.hud(), world.retireIntro(), $("#skip").blur());
  }
  $("#skip").onclick = () => arrive(!0), $("#restart").onclick = () => location.reload(), $("#explore").onclick = () => {
    $("#carry").hidden = !1, state.seenEnd = !0, state.zoom = 0, veil.style.opacity = 0, change("walk"), state.fromAlbum || (traffic.courier.reset(), walker.set(8.24, -10.04, -1.853, 0.018)), state.fromAlbum = !1, controls2.clear(), walker.hud();
  };
  function intro(t) {
    t < 7.97 ? push(t, reduce) : desk.hidden = !0, !reduce && t > 0.31 && t < 5.1 && world.project(t), reduce || (camera.position.set(0, 1.49 + 0.125 * smooth(9.3, 11.36, t), 5.73 - 1.73 * smooth(9.11, 11.36, t)), camera.rotation.set(-0.042, 0, 0, "YXZ")), t >= 11.36 && arrive(!1);
  }
  function tick(now) {
    if (raf = requestAnimationFrame(tick), !running || state.paused || document.hidden || state.contextLost) {
      lastFrame = now;
      return;
    }
    let gap = lastFrame ? (now - lastFrame) / 1e3 : 1 / 60, dt = Math.min(0.083, gap);
    lastFrame = now, state.time += dt, state.clock += dt, state.phase === "intro" && sound.active?.key === "intro" && sound.active.played && (state.clock = Math.max(state.clock, sound.active.t)), state.phase === "ending" && sound.active?.key === "final" && sound.active.played && (state.clock = Math.max(state.clock, sound.active.t));
    let progress = 0;
    for (let i = 0; i < 5; i++)
      state.found.has(i) && (state.heals[i] = Math.min(1, state.heals[i] + dt * (reduce ? 1.24 : 0.326))), progress += state.heals[i];
    state.restored = progress / 5, state.drying && state.clock >= (reduce ? 0.687 : 1.622) && (state.drying = !1, $("#memory").classList.remove("washing")), state.phase === "intro" ? intro(state.clock) : state.phase === "walk" ? walker.frame(dt) : state.phase === "inspect" ? walker.restore(dt) : state.phase === "study" ? station2.frame(dt) : state.phase === "reel" ? film.frame(state.clock) : state.phase === "ending" && end.frame(state.clock), sound.tick(dt, state.restored, camera.position, traffic.tram, state.heals, camera.rotation.y, state), (state.phase === "walk" || state.phase === "inspect" || state.phase === "reel" || state.phase === "study") && world.pacing(gap), state.phase !== "back" && !(state.phase === "ending" && state.clock > 4.29) && !(state.phase === "intro" && !reduce && state.clock < 5.1) && world.frame(state);
  }
  function visibility() {
    running && (document.hidden && !state.paused && (controls2.clear(), book.help()), lastFrame = 0);
  }
  return document.addEventListener("visibilitychange", visibility), addEventListener("resize", () => {
    state.contextLost || (world.resize(), (!running || state.paused) && world.frame(state));
  }), canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault(), state.paused || book.help(), state.contextLost = !0, $("#status").hidden = !1, $("#status").textContent = "Waiting for the graphics display to recover…";
  }), canvas.addEventListener("webglcontextrestored", () => {
    state.contextLost = !1, world.refresh(), world.frame(state), $("#status").hidden = !0;
  }), window.__photo = Object.freeze({ ready: !0, state() {
    let { phase, time, clock, restored, heals, seenEnd, found, paused } = state;
    return {
      phase,
      t: time,
      clock,
      restored,
      heals: Array.from(heals),
      found: [...found],
      paused,
      reduce,
      touch: controls2.axis.touch,
      seenEnd,
      handheld: state.field?.name || null,
      windowFrame: state.loft ? { ...state.loft } : null,
      reading: state.readAt ?? null,
      ...world.status(),
      walk: walker.status(),
      audio: sound.state()
    };
  }, setUI(visible2) {
    hiddenUI = !visible2, tools.hidden = hiddenUI, $("#hud").hidden = state.phase !== "walk" || hiddenUI, $("#caption").hidden = hiddenUI;
  } }), { begin() {
    if (running) return;
    running = !0, change("intro");
    let lead = opening.finish();
    (lead.pause || lead.stopped) && !state.paused && book.help(), lead.started || sound.say("intro"), state.time = state.clock = lead.elapsed || 0, lead.skipped && (arrive(!0), !state.paused && !document.hidden && (lead.down && controls2.inherit(lead.down), lead.guide && walker.go())), sound.street(), lastFrame = 0, raf = requestAnimationFrame(tick);
  } };
}
export {
  setup
};
