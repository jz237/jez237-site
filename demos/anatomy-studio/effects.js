/**
 * Rendering extras that sit beside the per-piece materials:
 *   - a selection outline (an "inverted hull": the piece's back faces, pushed out along the normals);
 *   - a depth pre-pass for see-through skin, so only the nearest layer of skin is blended;
 *   - cavity shading for bone (grooves darker, ridges paler) from the mesh's own curvature;
 *   - a soft reflection of the body in the platform.
 *
 * Helper meshes are children of the piece they belong to and share its geometry, so they follow it when the body
 * is exploded. They carry userData.follow so the studio can hand them the detail-tier geometry when it swaps in.
 */
import * as THREE from './vendor/three.module.min.js';
import { Reflector } from './vendor/objects/Reflector.js';
import { enliven } from './materials.js?v=100fb7db42';

const noRaycast = () => {};

function helper(mesh, material, renderOrder = 0) {
  const child = new THREE.Mesh(mesh.geometry, material);
  child.userData.follow = true;
  child.renderOrder = renderOrder;
  child.castShadow = false;
  child.receiveShadow = false;
  child.raycast = noRaycast;
  mesh.add(child);
  return child;
}

// ---------------------------------------------------------------- selection outline
// Two helpers on the selected piece, drawn after everything opaque:
//   1. a mask: the piece again, both sides, no colour and no depth test, marking its whole silhouette in the stencil;
//   2. the hull: the piece's back faces pushed out along the normals, drawn only where the mask is not set.
// The mask matters for hollow pieces (a heart chamber, a vertebra's canal): without it the far wall of the hull
// shows through every opening and floods the inside with the outline colour.
const OUTLINE_ORDER = 2e6;   // after the capped pieces of a cross-section
const mirrorHidden = new Set();   // helpers the platform mirror must not draw (its render target has no stencil)
export function createOutline(color = '#5fe0bb') {
  const thickness = { value: 0.001 };
  const mask = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, depthTest: false, side: THREE.DoubleSide, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp, stencilZFail: THREE.ReplaceStencilOp });
  const material = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide, fog: false, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc, stencilFail: THREE.KeepStencilOp, stencilZFail: THREE.KeepStencilOp, stencilZPass: THREE.KeepStencilOp });
  material.onBeforeCompile = shader => {
    shader.uniforms.uOutline = thickness;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uOutline;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n\ttransformed += normalize( normal ) * uOutline;');
  };
  material.customProgramCacheKey = () => 'selection-outline';
  enliven(material); enliven(mask);   // the outline stays on a piece that breathes
  let helpers = [], host = null;
  return {
    material,
    /** Put the outline on a mesh (or take it off with null). */
    attach(mesh) {
      if (mesh === host) return;
      for (const h of helpers) { h.parent?.remove(h); mirrorHidden.delete(h); }
      helpers = []; host = mesh;
      if (!mesh) return;
      const hull = helper(mesh, material, OUTLINE_ORDER + 1);
      hull.onAfterRender = renderer => renderer.clearStencil();
      helpers = [helper(mesh, mask, OUTLINE_ORDER), hull];
      for (const h of helpers) mirrorHidden.add(h);
    },
    /** Keep the line about two pixels wide whatever the zoom, and clip it with the section plane. */
    update(camera, viewportHeight, planes) {
      if (!host) return;
      const world = host.getWorldPosition(new THREE.Vector3());
      const distance = camera.isOrthographicCamera ? 1 : world.distanceTo(camera.position);
      const perPixel = camera.isOrthographicCamera ? (camera.top - camera.bottom) / camera.zoom / viewportHeight : 2 * distance * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / viewportHeight;
      thickness.value = perPixel * 2.2 / (host.scale.x || 1);   // the hull is displaced in the mesh's own units
      for (const m of [material, mask]) if ((m.clippingPlanes || null) !== (planes || null)) { m.clippingPlanes = planes || null; m.needsUpdate = true; }
    }
  };
}

// ---------------------------------------------------------------- see-through skin
// Drawn after everything inside the body and just before the skin itself: it writes the skin's depth without colour,
// so the colour pass that follows only blends the layer nearest the camera. Without it an arm can show through the
// chest in the wrong order, because blended surfaces are sorted per piece, not per pixel.
const SKIN_DEPTH_ORDER = 10, SKIN_COLOUR_ORDER = 11;
export const skinDepthMaterial = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: true, transparent: true });
enliven(skinDepthMaterial);   // the depth it writes has to match the breathing skin drawn after it

export function syncSkinDepth(part) {
  const mat = part.mesh.material;
  const want = part.file === 'regions' && mat.transparent && !mat.depthWrite && mat.blending === THREE.NormalBlending && mat.opacity < 0.9;
  let child = part.mesh.userData.skinDepth;
  if (want && !child) child = part.mesh.userData.skinDepth = helper(part.mesh, skinDepthMaterial, SKIN_DEPTH_ORDER);
  if (child) child.visible = want;
  if (want) part.mesh.renderOrder = SKIN_COLOUR_ORDER; else if (part.mesh.renderOrder === SKIN_COLOUR_ORDER) part.mesh.renderOrder = 0;
}

// ---------------------------------------------------------------- bone cavity shading
/**
 * Vertex colours from curvature: along each edge, the normals of a convex surface spread apart and those of a
 * concave one lean together. Averaged per vertex and scaled to metres, that gives a signed curvature which
 * darkens and warms grooves, foramina and sutures and lifts ridges slightly. `scale` is the mesh's local-to-world
 * scale (positions are quantised).
 */
export function cavityTint(geometry, scale = 1) {
  const pos = geometry.attributes.position, nor = geometry.attributes.normal, index = geometry.index;
  if (!pos || !nor || !index) return false;
  const n = pos.count, sum = new Float32Array(n), count = new Uint16Array(n), ix = index.array;
  const px = new Float32Array(n), py = new Float32Array(n), pz = new Float32Array(n), nx = new Float32Array(n), ny = new Float32Array(n), nz = new Float32Array(n);
  for (let i = 0; i < n; i++) { px[i] = pos.getX(i); py[i] = pos.getY(i); pz[i] = pos.getZ(i); const x = nor.getX(i), y = nor.getY(i), z = nor.getZ(i), l = Math.hypot(x, y, z) || 1; nx[i] = x / l; ny[i] = y / l; nz[i] = z / l; }
  const edge = (a, b) => {
    const dx = px[b] - px[a], dy = py[b] - py[a], dz = pz[b] - pz[a], d2 = dx * dx + dy * dy + dz * dz;
    if (d2 === 0) return;
    const c = ((nx[b] - nx[a]) * dx + (ny[b] - ny[a]) * dy + (nz[b] - nz[a]) * dz) / d2;
    sum[a] += c; sum[b] += c; if (count[a] < 65535) count[a]++; if (count[b] < 65535) count[b]++;
  };
  for (let t = 0; t < ix.length; t += 3) { edge(ix[t], ix[t + 1]); edge(ix[t + 1], ix[t + 2]); edge(ix[t + 2], ix[t]); }
  const col = new Float32Array(n * 3), RADIUS = 0.0045;   // a curve tighter than about 4.5 mm gets the full effect
  for (let i = 0; i < n; i++) {
    const c = count[i] ? sum[i] / count[i] / scale : 0;   // 1 / metres; positive = convex
    const v = Math.max(-1, Math.min(1, c * RADIUS));
    const m = v < 0 ? 1 + v * 0.34 : 1 + v * 0.07;
    col[i * 3] = m; col[i * 3 + 1] = v < 0 ? m * (1 + v * 0.03) : m; col[i * 3 + 2] = v < 0 ? m * (1 + v * 0.10) : m;
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return true;
}

// ---------------------------------------------------------------- backdrop and floor
/** A soft pool of light behind the model, drawn at infinite depth. A shader, so it is tone-mapped like everything else and has no banding. */
export function createBackdrop() {
  const material = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, fog: false,
    vertexShader: 'varying vec2 vPos; void main() { vPos = position.xy; gl_Position = vec4( position.xy, 1.0, 1.0 ); }',
    fragmentShader: /* glsl */`
      varying vec2 vPos;
      void main() {
        float glow = 1.0 - smoothstep( 0.0, 1.25, length( ( vPos - vec2( 0.0, 0.12 ) ) * vec2( 0.80, 0.92 ) ) );
        vec3 c = mix( vec3( 0.0065, 0.0085, 0.0125 ), vec3( 0.050, 0.060, 0.074 ), glow * glow );
        c += ( fract( sin( dot( gl_FragCoord.xy, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ) - 0.5 ) * 0.0022;
        gl_FragColor = vec4( max( c, 0.0 ), 1.0 );
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  mesh.frustumCulled = false; mesh.raycast = noRaycast; mesh.renderOrder = -1e7; mirrorHidden.add(mesh);
  return mesh;
}
/** The studio floor: matte, catching the body's shadow, and fading out into the backdrop so there is no horizon line. */
export function createFloor(radius = 6) {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 256;
  const c = canvas.getContext('2d'), g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, '#fff'); g.addColorStop(.25, '#c8c8c8'); g.addColorStop(.6, '#404040'); g.addColorStop(1, '#000'); c.fillStyle = g; c.fillRect(0, 0, 256, 256);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(radius, 96), new THREE.MeshPhysicalMaterial({ color: '#0c1117', roughness: 1, specularIntensity: 0, envMapIntensity: .2, transparent: true, alphaMap: new THREE.CanvasTexture(canvas), depthWrite: false, fog: false }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -.14; floor.receiveShadow = true; floor.renderOrder = -5;
  return floor;
}

// ---------------------------------------------------------------- platform reflection
/**
 * A dim, blurred mirror image of the body on the platform. The scene is drawn a second time from below, so this
 * is the first effect the studio drops when frames get slow. `fresh` is cleared once per frame by the studio:
 * the extra passes (ambient occlusion, depth of field) draw the scene again and must not re-render the mirror.
 */
/** Lights and pieces large enough to be seen in the floor's reflection of the whole body are on this layer as well. */
export const MIRROR_LAYER = 3;
export function createFloorReflection(radius = 1.3) {
  const shader = {
    name: 'FloorReflection',
    uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uStrength: { value: 0.3 } },
    vertexShader: /* glsl */`
      uniform mat4 textureMatrix; varying vec4 vUv; varying vec2 vDisc;
      #include <common>
      #include <logdepthbuf_pars_vertex>
      void main() {
        vUv = textureMatrix * vec4( position, 1.0 ); vDisc = uv * 2.0 - 1.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 color; uniform sampler2D tDiffuse; uniform float uStrength; varying vec4 vUv; varying vec2 vDisc;
      #include <logdepthbuf_pars_fragment>
      void main() {
        #include <logdepthbuf_fragment>
        vec2 uv = vUv.xy / vUv.w; vec3 sum = vec3( 0.0 ); float r = 0.006;
        sum += texture2D( tDiffuse, uv ).rgb * 0.24;
        sum += texture2D( tDiffuse, uv + vec2( r, 0.0 ) ).rgb * 0.12; sum += texture2D( tDiffuse, uv - vec2( r, 0.0 ) ).rgb * 0.12;
        sum += texture2D( tDiffuse, uv + vec2( 0.0, r ) ).rgb * 0.12; sum += texture2D( tDiffuse, uv - vec2( 0.0, r ) ).rgb * 0.12;
        sum += texture2D( tDiffuse, uv + vec2( r, r ) * 1.4 ).rgb * 0.07; sum += texture2D( tDiffuse, uv - vec2( r, r ) * 1.4 ).rgb * 0.07;
        sum += texture2D( tDiffuse, uv + vec2( r, -r ) * 1.4 ).rgb * 0.07; sum += texture2D( tDiffuse, uv - vec2( r, -r ) * 1.4 ).rgb * 0.07;
        float edge = 1.0 - smoothstep( 0.55, 1.0, length( vDisc ) );   // fades out towards the rim of the platform
        gl_FragColor = vec4( sum * color * uStrength * edge, 1.0 );
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  };
  const mirror = new Reflector(new THREE.CircleGeometry(radius, 96), { textureWidth: 768, textureHeight: 768, color: 0xffffff, shader, multisample: 0, clipBias: 0.002 });
  mirror.rotation.x = -Math.PI / 2;
  mirror.position.y = 0.0016;
  mirror.material.transparent = true;
  mirror.material.blending = THREE.AdditiveBlending;   // light added to the dark platform, as a reflection is
  mirror.material.depthWrite = false;
  const draw = mirror.onBeforeRender, frustum = new THREE.Frustum(), view = new THREE.Matrix4(); mirror.onBeforeRender = () => {};
  // Called by the frame loop BEFORE the main picture, never from inside it: three.js keeps separate light state for a nested
  // render, and going back and forth made it look up the shader of some 480 materials again in every frame.
  mirror.userData.draw = (renderer, scene, camera, coarse) => {
    if (!mirror.visible) return;
    camera.updateMatrixWorld(); mirror.updateMatrixWorld();
    if (!frustum.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)).intersectsObject(mirror)) return;
    mirror.camera.layers.set(coarse ? MIRROR_LAYER : 0);   // from across the room, small pieces are lost in the blur of the reflection
    for (const h of mirrorHidden) h.visible = false;
    draw.call(mirror, renderer, scene, camera);
    for (const h of mirrorHidden) h.visible = true;
  };
  return mirror;
}

// ---------------------------------------------------------------- distance along a tube
/**
 * For a tube-shaped mesh (intestine, ureter), each vertex's distance along the tube from one end, in metres, as a
 * vertex attribute `gutPath`. Peristalsis uses it to send a wave down the tube itself, coil after coil, instead of
 * straight across the piece. Found by walking the surface: the vertex furthest (over the surface) from any starting
 * vertex is an end of the tube, and distances from that end measure position along it. `scale` is the mesh's
 * local-to-world scale. Returns false for a mesh too large to be worth it.
 */
export function tubePath(geometry, scale = 1) {
  const pos = geometry.attributes.position, index = geometry.index;
  if (!pos || !index || pos.count > 220000) return false;
  const n = pos.count, canon = new Uint32Array(n), seen = new Map();
  for (let i = 0; i < n; i++) {   // one node per position: a mesh stores a point twice wherever its normals differ
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), key = Number.isInteger(x) && Number.isInteger(y) && Number.isInteger(z) && Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) < 32769 ? ((x + 32768) * 65537 + (y + 32768)) * 65537 + (z + 32768) : `${x},${y},${z}`;
    let c = seen.get(key); if (c === undefined) { c = seen.size; seen.set(key, c); } canon[i] = c;
  }
  const m = seen.size, px = new Float32Array(m), py = new Float32Array(m), pz = new Float32Array(m);
  for (let i = 0; i < n; i++) { const c = canon[i]; px[c] = pos.getX(i); py[c] = pos.getY(i); pz[c] = pos.getZ(i); }
  // adjacency in compressed rows: count, then fill (every triangle edge both ways; duplicates do no harm)
  const ix = index.array, degree = new Uint32Array(m + 1);
  for (let t = 0; t < ix.length; t += 3) for (let e = 0; e < 3; e++) { degree[canon[ix[t + e]] + 1]++; degree[canon[ix[t + (e + 1) % 3]] + 1]++; }
  for (let i = 0; i < m; i++) degree[i + 1] += degree[i];
  const fill = degree.slice(0, m), next = new Uint32Array(degree[m]);
  for (let t = 0; t < ix.length; t += 3) for (let e = 0; e < 3; e++) { const a = canon[ix[t + e]], b = canon[ix[t + (e + 1) % 3]]; next[fill[a]++] = b; next[fill[b]++] = a; }
  const dist = new Float32Array(m), heap = new Uint32Array(m * 4 + 16), prio = new Float32Array(m * 4 + 16);
  /** Shortest surface distance from `seed` to everything it can reach; returns the furthest vertex found. */
  function walk(seed, into) {
    let size = 0, far = seed;
    const push = (v, d) => { let i = size++; while (i > 0) { const p = (i - 1) >> 1; if (prio[p] <= d) break; heap[i] = heap[p]; prio[i] = prio[p]; i = p; } heap[i] = v; prio[i] = d; };
    const pop = () => { const top = heap[0], lv = heap[--size], ld = prio[size]; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= size) break; if (c + 1 < size && prio[c + 1] < prio[c]) c++; if (prio[c] >= ld) break; heap[i] = heap[c]; prio[i] = prio[c]; i = c; } heap[i] = lv; prio[i] = ld; return top; };
    into[seed] = 0; push(seed, 0);
    while (size) {
      const d = prio[0], v = pop(); if (d > into[v]) continue;
      if (d > into[far]) far = v;
      for (let k = degree[v]; k < degree[v + 1]; k++) { const u = next[k], nd = d + Math.hypot(px[u] - px[v], py[u] - py[v], pz[u] - pz[v]); if (nd < into[u] && size < heap.length - 1) { into[u] = nd; push(u, nd); } }
    }
    return far;
  }
  const scratch = new Float32Array(m).fill(Infinity); dist.fill(Infinity);
  for (let seed = 0; seed < m; seed++) {   // a piece may be several separate surfaces: do each
    if (dist[seed] !== Infinity) continue;
    const end = walk(seed, scratch);
    walk(end, dist);
  }
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) { const d = dist[canon[i]]; out[i] = Number.isFinite(d) ? d * scale : 0; }
  geometry.setAttribute('gutPath', new THREE.BufferAttribute(out, 1));
  return true;
}
