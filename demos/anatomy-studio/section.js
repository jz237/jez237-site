/**
 * Cross-section plane: slices the body (or the open study) along one of the three anatomical planes.
 *
 * The cut is a per-material clipping plane, so the floor and platform are left alone.
 *
 * Cut faces are filled ("capped") with the stencil buffer, one piece at a time:
 *   1. the piece's back faces add one to the stencil and its front faces take one away, colour and depth untouched,
 *      which leaves a non-zero count exactly where the plane passes through the inside of the piece;
 *   2. a quad lying on the plane is drawn in the piece's colour wherever the count is non-zero;
 *   3. the stencil is cleared for the next piece.
 * Then the same again with the piece shrunk by a millimetre or so (its points moved in along their normals), which leaves the
 * inside without its rim. So a cut has a skin and a core, as the real thing does: dense bone round spongy bone and marrow, the
 * sheath of a muscle round its bundles, the capsule of an organ round its tissue. The picture on the cut is drawn by a shader
 * in metres on the plane, so it has the right size at any zoom.
 * That needs six extra draws per piece, so it only runs while a section is active. The count is only meaningful
 * for a closed surface: a mesh with an open end (many vessels and nerves, sheets such as skin and fascia) has no
 * inside and would smear cap colour across the view. So each piece's mesh is tested once (closedSurface) and only
 * watertight, opaque pieces are capped. The test runs in short slices on a timer, independent of the frame rate.
 * Opaque pieces are also drawn double-sided while a section is active, so anything left uncapped shows its inner wall.
 */
import * as THREE from './vendor/three.module.min.js';
import { enliven, lifeUniforms } from './materials.js?v=100fb7db42';

// Frame: metres, y up, +z anterior, +x subject's left.
const NORMALS = { sagittal: [1, 0, 0], coronal: [0, 0, 1], transverse: [0, 1, 0] };
const INDEX = { sagittal: 0, coronal: 2, transverse: 1 };
const ABOVE_CAPS = 1e6;   // renderOrder for the real pieces: after every stencil pass and cap
const BUDGET_MS = 8;      // length of one slice of watertightness testing

/**
 * True when every edge of the mesh is shared by exactly two triangles that run along it in opposite directions,
 * i.e. the surface is closed and consistently oriented. Vertices are merged by position first, because a mesh
 * stores a point twice wherever its normals differ.
 */
export function closedSurface(geometry) {
  const pos = geometry.attributes.position, index = geometry.index;
  if (!pos || !index) return false;
  const n = pos.count, canon = new Uint32Array(n), seen = new Map();
  for (let i = 0; i < n; i++) {
    // positions are quantised to 16-bit integers, which pack exactly into one number; anything else falls back to text
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const key = Number.isInteger(x) && Number.isInteger(y) && Number.isInteger(z) && Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) < 32769 ? ((x + 32768) * 65537 + (y + 32768)) * 65537 + (z + 32768) : `${x},${y},${z}`;
    let c = seen.get(key);
    if (c === undefined) { c = seen.size; seen.set(key, c); }
    canon[i] = c;
  }
  const m = seen.size, edges = new Map();
  const edge = (a, b) => {
    if (a === b) return;   // a degenerate triangle left by merging
    const key = a < b ? a * m + b : b * m + a, d = a < b ? 1 : -1, v = (edges.get(key) || 0) + d;
    if (v) edges.set(key, v); else edges.delete(key);
  };
  const ix = index.array;
  for (let t = 0; t < ix.length; t += 3) {
    const a = canon[ix[t]], b = canon[ix[t + 1]], c = canon[ix[t + 2]];
    edge(a, b); edge(b, c); edge(c, a);
  }
  return edges.size === 0;
}

export function createSection({ materials, bounds, onChange, scene }) {
  const plane = new THREE.Plane(new THREE.Vector3(1, 0, 0), 0);
  const s = { axis: 'off', t: 0.5, flip: false, lo: -1, hi: 1, caps: true };
  const planes = [plane];
  const active = () => s.axis !== 'off';

  // ---- caps
  const capGroup = new THREE.Group();
  capGroup.name = 'Section caps';
  scene.add(capGroup);
  const capGeometry = new THREE.PlaneGeometry(8, 8);
  const capMatrix = new THREE.Matrix4(), capSphere = new THREE.Sphere(), capCentre = new THREE.Vector3(), capScale = new THREE.Vector3();
  const capped = new Map();   // part -> { helpers, caps, color, kind }
  const capMaterials = new Map();
  const CUT = /* glsl */`
    uniform vec3 uColor; uniform float uCore; varying vec3 vWorld; uniform vec3 uU; uniform vec3 uV;
    float hash( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
    float noise( vec2 p ) { vec2 i = floor( p ), f = p - i; f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( hash( i ), hash( i + vec2( 1, 0 ) ), f.x ), mix( hash( i + vec2( 0, 1 ) ), hash( i + 1.0 ), f.x ), f.y ); }
    vec3 cells( vec2 p ) { vec2 i = floor( p ), f = p - i; vec3 r = vec3( 9.0, 9.0, 0.0 ); for ( int y = -1; y < 2; y ++ ) for ( int x = -1; x < 2; x ++ ) { vec2 g = vec2( x, y ), c = i + g; float d = length( g + 0.1 + 0.8 * vec2( hash( c ), hash( c + 71.7 ) ) - f ); if ( d < r.x ) r = vec3( d, r.x, hash( c + 3.3 ) ); else if ( d < r.y ) r.y = d; } return r; }
    // fine patterns fade to their average before they get smaller than a pixel
    float seen( float size ) { return 1.0 - smoothstep( 0.25, 0.7, length( fwidth( vec2( dot( vWorld, uU ), dot( vWorld, uV ) ) ) ) / size ); }`;
  const CUTS = {
    bone: /* glsl */`
      vec3 dense = vec3( 0.80, 0.70, 0.53 ) * ( 0.92 + 0.10 * noise( p * 900.0 ) );
      if ( uCore < 0.5 ) c = dense; else { vec3 k = cells( p * 620.0 + noise( p * 300.0 ) ); float strut = 1.0 - smoothstep( 0.08, 0.30, k.y - k.x ), marrow = noise( p * 90.0 );
        c = mix( mix( vec3( 0.36, 0.10, 0.07 ), vec3( 0.55, 0.30, 0.13 ), marrow ), dense * 0.9, mix( 0.45, strut, seen( 0.0016 ) ) ); }`,
    muscle: /* glsl */`
      if ( uCore < 0.5 ) c = vec3( 0.66, 0.52, 0.42 ); else { vec2 q = p + 0.0012 * vec2( noise( p * 260.0 ), noise( p * 260.0 + 9.0 ) ); vec3 big = cells( q * 230.0 ), small = cells( q * 1100.0 );
        c = uColor * ( 0.70 + 0.34 * big.z ) * ( 0.94 + 0.12 * noise( p * 60.0 ) ); c *= mix( 1.0, 0.86 + 0.24 * small.z, seen( 0.0009 ) );
        c = mix( c, vec3( 0.60, 0.42, 0.33 ), ( 1.0 - smoothstep( 0.03, 0.13, big.y - big.x ) ) * 0.75 * seen( 0.0030 ) ); }`,
    grey: /* glsl */`
      c = uCore < 0.5 ? vec3( 0.52, 0.35, 0.32 ) : mix( vec3( 0.60, 0.42, 0.38 ), vec3( 0.54, 0.36, 0.33 ), noise( p * 500.0 ) ); c *= 0.95 + 0.1 * noise( p * 1500.0 );`,
    white: /* glsl */`
      c = uCore < 0.5 ? vec3( 0.66, 0.52, 0.45 ) : vec3( 0.80, 0.74, 0.65 ) * ( 0.93 + 0.10 * noise( vec2( p.x * 260.0, p.y * 1400.0 ) ) ); { vec3 k = cells( p * 210.0 ); if ( uCore > 0.5 ) c = mix( c, vec3( 0.50, 0.12, 0.11 ), ( 1.0 - smoothstep( 0.05, 0.11, k.x ) ) * step( 0.8, k.z ) ); }`,
    organ: /* glsl */`
      c = uColor * ( uCore < 0.5 ? 1.12 : 0.72 + 0.20 * noise( p * 140.0 ) + 0.12 * noise( p * 800.0 ) ); if ( uCore > 0.5 ) { vec3 k = cells( p * 620.0 ), v = cells( p * 110.0 ); c *= mix( 1.0, 0.90 + 0.12 * smoothstep( 0.0, 0.2, k.y - k.x ), seen( 0.0016 ) ); c = mix( c, vec3( 0.12, 0.02, 0.02 ), ( 1.0 - smoothstep( 0.06, 0.12, v.x ) ) * step( 0.66, v.z ) * 0.8 ); }`
  };
  const cutKind = part => part.file === 'skeletal' ? (/cartilage/i.test(part.name + part.path) ? 'organ' : 'bone') : part.file === 'muscular' ? 'muscle' : part.file === 'brain' ? (/white matter|callosum|commissure|fornix|capsule|tract|peduncle/i.test(part.name) ? 'white' : /ventricle|eye|lens|sclera|retina|iris|lacrimal|ear|cochlea/i.test(part.name) ? 'organ' : 'grey') : part.file === 'heart' && /ventricle|atrium|papillary/i.test(part.name) ? 'muscle' : 'organ';
  const uU = { value: new THREE.Vector3(1, 0, 0) }, uV = { value: new THREE.Vector3(0, 1, 0) };
  const INSETS = [.0005, .0009, .0016, .0028, .0042];
  /** How thick the rim is, as an index into INSETS: a sixth of a bone's smallest side, a thin sheath on everything else. */
  const rimOf = part => { const s = part.size, want = cutKind(part) === 'bone' && s ? Math.min(s.x, s.y, s.z) * .13 : cutKind(part) === 'grey' ? .0009 : cutKind(part) === 'organ' ? .0009 : .0005; return INSETS.reduce((best, v, i) => Math.abs(v - want) < Math.abs(INSETS[best] - want) ? i : best, 0); };
  const stencilMaterial = (side, op) => new THREE.MeshBasicMaterial({
    side, clippingPlanes: [plane], colorWrite: false, depthWrite: false, depthTest: false,
    stencilWrite: true, stencilFunc: THREE.AlwaysStencilFunc, stencilFail: op, stencilZFail: op, stencilZPass: op
  });
  const backMaterial = stencilMaterial(THREE.BackSide, THREE.IncrementWrapStencilOp);
  const frontMaterial = stencilMaterial(THREE.FrontSide, THREE.DecrementWrapStencilOp);
  enliven(backMaterial); enliven(frontMaterial);   // count the faces where the living piece actually is
  const insetMaterials = INSETS.map(inset => [[THREE.BackSide, THREE.IncrementWrapStencilOp], [THREE.FrontSide, THREE.DecrementWrapStencilOp]].map(([side, op]) => {
    const m = stencilMaterial(side, op);
    m.onBeforeCompile = shader => { shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n\ttransformed -= normalize( normal ) * ${inset.toFixed(5)} / length( modelMatrix[ 0 ].xyz );`); };
    m.customProgramCacheKey = () => `inset-${inset}`; enliven(m); return m;
  }));
  function capMaterial(hex, kind, core) {
    const key = `${hex}-${kind}-${core}`;
    let m = capMaterials.get(key);
    if (!m) {
      m = new THREE.ShaderMaterial({
        side: THREE.DoubleSide, uniforms: { uColor: { value: new THREE.Color(hex) }, uCore: { value: core ? 1 : 0 }, uU, uV },
        vertexShader: 'varying vec3 vWorld; void main() { vec4 w = modelMatrix * vec4( position, 1.0 ); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
        fragmentShader: `${CUT}\nvoid main() { vec2 p = vec2( dot( vWorld, uU ), dot( vWorld, uV ) ); vec3 c; ${CUTS[kind]}\n gl_FragColor = vec4( c * 0.86, 1.0 );\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`,
        // the shrunken piece can turn itself inside out where it is thinner than its rim; only a count of exactly one is really inside
        stencilWrite: true, stencilRef: core ? 1 : 0, stencilFunc: core ? THREE.EqualStencilFunc : THREE.NotEqualStencilFunc,
        stencilFail: THREE.ZeroStencilOp, stencilZFail: THREE.ZeroStencilOp, stencilZPass: THREE.ZeroStencilOp
      });
      capMaterials.set(key, m);
    }
    return m;
  }
  const clearStencil = renderer => renderer.clearStencil();
  const closed = new Map();   // part -> true | false, tested on the base-tier mesh
  const untested = [];
  const cutBounds = new THREE.Box3();
  const wantsCap = part => {
    if (part.file === 'regions' || part.mesh.material.transparent || closed.get(part) !== true) return false;
    // Shader deformation is not represented by CPU geometry bounds. Keep the
    // conservative stencil path while the living body is moving.
    if (lifeUniforms.gain.value > 0) return true;
    // A fully retained/removed piece cannot have a cut face. Avoid three stencil
    // draws and a full-screen cap quad for every such piece (thousands of draws
    // otherwise starve topology timers on software WebGL). Use the CURRENT LOD
    // and world transform so moving/exploded pieces and changed planes stay exact.
    const mesh = part.mesh;
    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
    mesh.updateWorldMatrix(true, false);
    return cutBounds.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld).intersectsPlane(plane);
  };

  function addCap(part, order) {
    const helper = (material, later = 0) => {
      const m = new THREE.Mesh(part.mesh.geometry, material);
      m.renderOrder = order + later; m.castShadow = false; m.receiveShadow = false; m.frustumCulled = false; m.raycast = () => {};
      part.mesh.add(m);   // rides along with the piece when the body is exploded
      return m;
    };
    const color = part.mesh.material.color.getHex(), kind = cutKind(part), rim = insetMaterials[rimOf(part)];
    const quad = (core, at) => { const cap = new THREE.Mesh(capGeometry, capMaterial(color, kind, core)); cap.renderOrder = at; cap.frustumCulled = false; cap.matrixAutoUpdate = false; cap.matrixWorldAutoUpdate = false; cap.onAfterRender = clearStencil; capGroup.add(cap); return cap; };
    const helpers = [helper(backMaterial), helper(frontMaterial), helper(rim[0], .6), helper(rim[1], .6)];
    capped.set(part, { helpers, caps: [quad(false, order + .5), quad(true, order + .7)], color, kind });
  }

  function removeCaps() {
    for (const [part, c] of capped) { part.mesh.remove(...c.helpers); capGroup.remove(...c.caps); part.mesh.renderOrder = 0; }
    capped.clear();
  }

  /** Once per drawn frame while a section is active: keep the caps in step with what is on screen. */
  /** Test queued meshes in slices, smallest first so most caps appear at once; each slice asks for a redraw. */
  let pumping = false, notified = 0, pumped = 0;
  function pump() {
    pumping = false;
    if (!active() || !s.caps || !untested.length) return;
    const started = performance.now(), budget = started - pumped > 150 ? 60 : BUDGET_MS;   // when frames are slow this runs rarely, so each turn does more
    while (untested.length && performance.now() - started < budget) { const p = untested.pop(); closed.set(p, closedSurface(p.loGeometry || p.mesh.geometry)); }
    pumped = performance.now();
    if (!untested.length || started - notified > 250) { notified = started; onChange(); }   // a redraw now and then, not after every slice
    if (untested.length) { pumping = true; setTimeout(pump, 4); }
  }

  function frame(parts, shown = true) {
    capGroup.visible = shown;
    if (!active() || !s.caps) { if (capped.size) removeCaps(); return; }
    if (closed.size + untested.length < parts.length) { const queued = new Set(untested); for (const p of parts) if (!closed.has(p) && !queued.has(p)) untested.push(p); untested.sort((a, b) => b.triangles - a.triangles); }
    if (untested.length && !pumping) { pumping = true; setTimeout(pump, 0); }
    // the quad: centred on the plane, facing along its normal
    const n = plane.normal, q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
    uU.value.set(1, 0, 0).applyQuaternion(q); uV.value.set(0, 1, 0).applyQuaternion(q);
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      let c = capped.get(part);
      if (!c && part.mesh.visible && wantsCap(part)) { addCap(part, i + 1); c = capped.get(part); part.mesh.renderOrder = ABOVE_CAPS; }
      if (!c) continue;
      const show = part.mesh.visible && wantsCap(part);
      for (const m of c.helpers) m.visible = show; for (const m of c.caps) m.visible = show;
      if (!show) continue;
      // a quad just large enough for the piece, with room for a breath: a full-screen one per piece costs far more to fill
      const mesh = part.mesh; if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere();
      capSphere.copy(mesh.geometry.boundingSphere).applyMatrix4(mesh.matrixWorld); capScale.setScalar((capSphere.radius + .04) / 4);
      capMatrix.compose(plane.projectPoint(capSphere.center, capCentre), q, capScale); for (const m of c.caps) m.matrixWorld.copy(capMatrix);
      if (c.helpers[0].geometry !== part.mesh.geometry) for (const m of c.helpers) m.geometry = part.mesh.geometry;   // the detail tier swapped in
      const color = part.mesh.material.color.getHex();
      if (color !== c.color) { c.color = color; c.caps.forEach((m, k) => { m.material = capMaterial(color, c.kind, k === 1); }); }   // the finish changed
    }
  }

  /** Give one material the current section state. Called for every material the studio creates. */
  function applyTo(mat) {
    const on = active();
    const side = (on && !mat.transparent) || mat.userData.strands ? THREE.DoubleSide : THREE.FrontSide;
    if ((mat.clippingPlanes?.length === 1) === on && mat.side === side) return;
    mat.clippingPlanes = on ? [plane] : null;
    mat.clipShadows = on;
    mat.side = side;
    mat.needsUpdate = true;
  }

  function place() {
    if (!active()) return;
    const sign = s.flip ? -1 : 1;
    const n = NORMALS[s.axis];
    const d = s.lo + (s.hi - s.lo) * s.t;
    plane.normal.set(n[0] * sign, n[1] * sign, n[2] * sign);
    plane.constant = -d * sign;   // keeps the half-space on the normal's side of the cut
  }

  /** Fit the slider's travel to whatever is on screen now (whole body, one system, or a study). */
  function refit() {
    if (!active()) return;
    const box = bounds();
    const i = INDEX[s.axis];
    if (box.isEmpty()) { s.lo = -1; s.hi = 1; }
    else { s.lo = box.min.getComponent(i); s.hi = box.max.getComponent(i); }
    place();
  }

  function setAxis(axis) {
    const was = active();
    s.axis = NORMALS[axis] ? axis : 'off';
    s.t = 0.5;
    refit();
    if (was !== active()) for (const m of materials()) applyTo(m);
    if (!active()) removeCaps();
    onChange();
  }

  return {
    get active() { return active(); },
    /** True while pieces are still being tested for watertightness (the studio draws less often meanwhile, so the test gets the time). */
    get sweeping() { return untested.length > 0; },
    get state() { return { axis: s.axis, position: s.t, flip: s.flip, caps: s.caps, capped: capped.size, closed: [...closed.values()].filter(Boolean).length, tested: closed.size }; },
    applyTo,
    frame,
    refit() { refit(); onChange(); },
    setAxis,
    setPosition(t) { s.t = Math.min(1, Math.max(0, t)); place(); onChange(); },
    setCaps(on) { s.caps = !!on; if (!s.caps) removeCaps(); onChange(); },
    flip() { s.flip = !s.flip; place(); onChange(); return s.flip; },
    /** True when a world-space point lies on the removed side, so picking ignores what the cut has hidden. */
    clips: point => active() && plane.distanceToPoint(point) < 0,
    /** The clipping planes other materials should use right now (an array to share, or null). */
    get planes() { return active() ? planes : null; },
    /** Hide the cap quads while a pass draws the scene with one material for everything (the stencil test would be lost). */
    showCaps(on) { capGroup.visible = on; }
  };
}
