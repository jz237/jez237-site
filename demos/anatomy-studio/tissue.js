/**
 * Living surfaces: the close-up detail of bone, muscle, organs, brain and skin.
 *
 * Three things work together here.
 *   1. Surface maps. Five tiling maps (2048 px on a desktop) hold the slope, roughness and tone of each kind of tissue. They are
 *      drawn by the visitor's own graphics card when the studio starts, so they cost nothing to download.
 *   2. Mapping. The models have no texture coordinates. Bone, organs, brain and skin take their map from three sides at once and
 *      blend by the direction of the surface (triplanar), so nothing stretches on a side wall. Muscle, nerve and the heart's wall
 *      take it along the piece's own axes, and muscles then get a proper fibre field (fibreField): the fibres run from one end of
 *      the muscle to the other, follow its bend and gather where it narrows.
 *   3. Baked data (scripts/anatomy-studio/bake.mjs): each piece's own occlusion, and where fat lies on the heart.
 * Everything is worked out from the piece at rest, so the pattern stays put on a breathing or exploded body.
 */
import * as THREE from './vendor/three.module.min.js';
import { axes, fibreField } from './fibres.js?v=b398ed7e95';

export const KINDS = ['bone', 'muscle', 'organ', 'brain', 'skin'];
// Nothing on screen is allowed to be brighter than a strong highlight, or not a number at all: one such pixel became a blocky patch of
// light once the glow had blurred it. This runs at the end of every built-in material.
THREE.ShaderChunk.opaque_fragment = '\toutgoingLight = mix( vec3( 0.0 ), min( max( outgoingLight, vec3( 0.0 ) ), vec3( 6.0 ) ), vec3( equal( outgoingLight, outgoingLight ) ) );\n' + THREE.ShaderChunk.opaque_fragment;

const maps = Object.fromEntries(KINDS.map(k => [k, { value: null }]));

const NOISE = /* glsl */`
  float hash( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
  vec2 hash2( vec2 p ) { return vec2( hash( p ), hash( p + 71.7 ) ); }
  // every pattern repeats after \`n\` cells, so the map tiles
  float noise( vec2 uv, vec2 n ) { vec2 p = uv * n, i = floor( p ), f = p - i; f = f * f * f * ( f * ( f * 6.0 - 15.0 ) + 10.0 );
    return mix( mix( hash( mod( i, n ) ), hash( mod( i + vec2( 1, 0 ), n ) ), f.x ), mix( hash( mod( i + vec2( 0, 1 ), n ) ), hash( mod( i + 1.0, n ) ), f.x ), f.y ); }
  float fbm( vec2 uv, vec2 n ) { float v = 0.0, a = 0.5; for ( int i = 0; i < 5; i ++ ) { v += a * noise( uv + float( i ) * 0.137, n ); n *= 2.0; a *= 0.5; } return v / 0.96875; }
  // distance to the nearest and second nearest of one point per cell, and that point's own number
  vec3 cells( vec2 uv, vec2 n ) { vec2 p = uv * n, i = floor( p ), f = p - i; vec3 r = vec3( 9.0, 9.0, 0.0 );
    for ( int y = -1; y < 2; y ++ ) for ( int x = -1; x < 2; x ++ ) { vec2 g = vec2( x, y ), c = mod( i + g, n ); float d = length( g + 0.15 + 0.7 * hash2( c ) - f ); if ( d < r.x ) r = vec3( d, r.x, hash( c + 3.3 ) ); else if ( d < r.y ) r.y = d; }
    return r; }`;
// Each returns height, roughness (0.5 = as the material says) and tone (0.5 = as the material says).
const SURFACE = {
  bone: { slope: 90, code: /* glsl */`
    float grain = fbm( uv, vec2( 7.0 ) ), fine = fbm( uv, vec2( 70.0 ) ), streak = noise( uv + vec2( 0.0, grain * 0.03 ), vec2( 150.0, 22.0 ) );
    vec3 pore = cells( uv, vec2( 46.0 ) ), pit = cells( uv + 0.31, vec2( 110.0 ) );
    float hole = ( 1.0 - smoothstep( 0.05, 0.17 + 0.16 * pore.z, pore.x ) ) * step( 0.5, pore.z ) * smoothstep( 0.42, 0.62, grain ), speck = ( 1.0 - smoothstep( 0.06, 0.24, pit.x ) ) * step( 0.45, pit.z );
    return vec3( grain * 0.45 + fine * 0.26 + streak * 0.13 - hole * 0.42 - speck * 0.10, 0.34 + fine * 0.32 + hole * 0.3, 0.30 + grain * 0.34 + fine * 0.12 - hole * 0.34 - speck * 0.08 );` },
  muscle: { slope: 80, code: /* glsl */`
    float drift = noise( uv, vec2( 3.0, 2.0 ) ) * 0.045 + noise( uv, vec2( 9.0, 3.0 ) ) * 0.010, x = uv.x + drift;
    float column = x * 26.0, id = floor( column ), wide = 0.5 + 0.5 * sin( id * 2.39 );
    float bundle = sqrt( max( 0.0, 1.0 - pow( abs( fract( column ) * 2.0 - 1.0 ), 2.6 ) ) );
    float strand = noise( vec2( x, uv.y ), vec2( 130.0, 5.0 ) ), hair = noise( vec2( x, uv.y ), vec2( 340.0, 14.0 ) ), blotch = fbm( uv, vec2( 5.0, 3.0 ) );
    float seam = 1.0 - smoothstep( 0.0, 0.42, bundle ), sheet = smoothstep( 0.60, 0.78, blotch );
    return vec3( bundle * ( 0.30 + 0.12 * hash( vec2( mod( id, 26.0 ), 1.0 ) ) ) + strand * 0.24 + hair * 0.12, 0.40 + seam * 0.18 + hair * 0.16 - sheet * 0.12, 0.28 + strand * 0.24 + hair * 0.12 + blotch * 0.16 - seam * 0.16 );` },
  organ: { slope: 60, code: /* glsl */`
    float soft = fbm( uv, vec2( 6.0 ) ), fine = fbm( uv, vec2( 60.0 ) ); vec3 lobule = cells( uv + soft * 0.02, vec2( 34.0 ) );
    vec2 bend = uv + vec2( noise( uv, vec2( 9.0 ) ), noise( uv + 0.5, vec2( 9.0 ) ) ) * 0.05;
    float vein = pow( 1.0 - abs( noise( bend, vec2( 11.0 ) ) * 2.0 - 1.0 ), 22.0 ) + 0.6 * pow( 1.0 - abs( noise( bend + 0.37, vec2( 26.0 ) ) * 2.0 - 1.0 ), 18.0 );
    float edge = 1.0 - smoothstep( 0.0, 0.16, lobule.y - lobule.x );
    return vec3( soft * 0.5 + fine * 0.10 - edge * 0.05 + min( vein, 1.0 ) * 0.07, 0.36 + fine * 0.3 + edge * 0.05, 0.28 + soft * 0.40 + fine * 0.10 - edge * 0.05 - min( vein, 1.0 ) * 0.13 );` },
  brain: { slope: 70, code: /* glsl */`
    float soft = fbm( uv, vec2( 8.0 ) ), fine = fbm( uv, vec2( 90.0 ) ); vec2 bend = uv + vec2( noise( uv, vec2( 7.0 ) ), noise( uv + 0.5, vec2( 7.0 ) ) ) * 0.08;
    float vessel = pow( 1.0 - abs( noise( bend, vec2( 7.0 ) ) * 2.0 - 1.0 ), 26.0 ) + 0.7 * pow( 1.0 - abs( noise( bend + 0.21, vec2( 19.0 ) ) * 2.0 - 1.0 ), 20.0 );
    return vec3( soft * 0.40 + fine * 0.22 + min( vessel, 1.0 ) * 0.10, 0.38 + fine * 0.26, 0.34 + soft * 0.28 + fine * 0.12 - min( vessel, 1.0 ) * 0.26 );` },
  skin: { slope: 90, code: /* glsl */`
    vec2 warp = uv + vec2( noise( uv, vec2( 12.0 ) ), noise( uv + 0.5, vec2( 12.0 ) ) ) * 0.012; vec3 net = cells( warp, vec2( 72.0 ) ), pore = cells( uv + 0.19, vec2( 38.0 ) );
    float line = 1.0 - smoothstep( 0.0, 0.20, net.y - net.x ), soft = fbm( uv, vec2( 6.0 ) ), fine = fbm( uv, vec2( 120.0 ) );
    float hole = ( 1.0 - smoothstep( 0.04, 0.20, pore.x ) ) * step( 0.25, pore.z );
    return vec3( soft * 0.22 + fine * 0.16 - line * 0.18 - hole * 0.26, 0.40 + line * 0.14 + hole * 0.14 + soft * 0.10 - fine * 0.06, 0.38 + soft * 0.22 + fine * 0.06 - line * 0.05 - hole * 0.07 );` }
};
/** Draw the five maps. `size` is the side of the largest ones in pixels. */
export function drawTissueMaps(renderer, size) {
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), camera = new THREE.Camera(), target = renderer.getRenderTarget(), vertexShader = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }';
  const pass = (material, to) => { quad.material = material; renderer.setRenderTarget(to); renderer.render(quad, camera); material.dispose(); };
  for (const kind of KINDS) {
    const s = kind === 'brain' ? size / 2 : size, wrap = { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, depthBuffer: false };
    const height = new THREE.WebGLRenderTarget(s, s, { ...wrap, type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    const out = new THREE.WebGLRenderTarget(s, s, { ...wrap, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: Math.min(8, renderer.capabilities.getMaxAnisotropy()) });
    const plain = { depthTest: false, depthWrite: false, toneMapped: false, vertexShader };
    pass(new THREE.ShaderMaterial({ ...plain, fragmentShader: `varying vec2 vUv; ${NOISE} vec3 surface( vec2 uv ) { ${SURFACE[kind].code} } void main() { gl_FragColor = vec4( surface( vUv ), 1.0 ); }` }), height);
    pass(new THREE.ShaderMaterial({ ...plain, uniforms: { tHeight: { value: height.texture }, uStep: { value: 1 / s }, uSlope: { value: SURFACE[kind].slope } }, fragmentShader: /* glsl */`
      varying vec2 vUv; uniform sampler2D tHeight; uniform float uStep; uniform float uSlope;
      void main() { vec3 c = texture2D( tHeight, vUv ).xyz; vec2 d = vec2( texture2D( tHeight, vUv + vec2( uStep, 0.0 ) ).x - texture2D( tHeight, vUv - vec2( uStep, 0.0 ) ).x, texture2D( tHeight, vUv + vec2( 0.0, uStep ) ).x - texture2D( tHeight, vUv - vec2( 0.0, uStep ) ).x ) / ( 2.0 * uStep * uSlope );
        gl_FragColor = vec4( clamp( - d, -1.0, 1.0 ) * 0.5 + 0.5, clamp( c.yz, 0.0, 1.0 ) ); }` }), out);
    height.dispose(); maps[kind].value = out.texture;
  }
  renderer.setRenderTarget(target); quad.geometry.dispose();
}

let worker = null, asked = 0; const waiting = new Map();
/** fibreField in a worker (fibre-worker.js). Calls `done(ok)` once the attribute is on the geometry; falls back to this thread where module workers are missing. */
export function combFibres(geometry, mesh, tendons, done) {
  const here = () => done(fibreField(geometry, mesh, tendons)); if (!geometry.index) return done(false);
  if (worker === null) try {
    worker = new Worker(new URL('./fibre-worker.js?v=5b71bf8517', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }) => { const job = waiting.get(data.id); waiting.delete(data.id); if (data.fibre) job.geometry.setAttribute('fibre', new THREE.BufferAttribute(data.fibre, 4)); job.done(!!data.fibre); };
    worker.onerror = () => { worker = false; const jobs = [...waiting.values()]; waiting.clear(); jobs.forEach((job, i) => setTimeout(job.here, i * 12)); };
  } catch { worker = false; }
  if (!worker) return here();
  const p = geometry.attributes.position, position = new Float32Array(p.count * 3), index = geometry.index.array.slice(), { long, thin } = axes(mesh), id = ++asked;
  for (let i = 0, k = 0; i < p.count; i++) { position[k++] = p.getX(i); position[k++] = p.getY(i); position[k++] = p.getZ(i); }
  waiting.set(id, { geometry, done, here }); worker.postMessage({ id, position, index, scale: mesh.scale?.x || 1, long: long.toArray(), thin: thin.toArray(), tendons }, [position.buffer, index.buffer]);
}

// ---------------------------------------------------------------- the material patch
/**
 * Add tissue detail to a material. `spec`:
 *   kind    one of KINDS, or null for the baked occlusion only
 *   cell    metres covered by one repeat of the map;  detail, tone, gloss   strength of the relief, the colour and the shine variation
 *   along   take the map along the piece's axes;  slant   how far the fibres wind round it
 *   tendon  colour at a muscle's ends;  fat, root   colours of the heart's fat and of a vessel's root;  oil   skin only
 */
export function applyTissue(mat, mesh, spec, alsoCompile) {
  const { kind = null, cell = .06, detail = .4, tone = .5, gloss = .5, along = false, slant = 0, tendon = null, fat = null, root = null, oil = false } = spec, d = mesh.userData;
  const rest = d.rest || (d.rest = { value: new THREE.Vector4(mesh.position.x, mesh.position.y, mesh.position.z, mesh.scale.x) }), fibreOn = d.fibreOn || (d.fibreOn = { value: mesh.geometry.attributes.fibre ? 1 : 0 }), baked = { value: mesh.geometry.attributes._bake ? 1 : 0 }, a = along ? axes(mesh) : null;
  alsoCompile(mat, `tissue-${kind ? 1 : 0}${along ? 1 : 0}${tendon ? 1 : 0}${fat ? 1 : 0}${root ? 1 : 0}${oil ? 1 : 0}`, shader => {
    Object.assign(shader.uniforms, { uRest: rest, uBaked: baked });
    if (kind) Object.assign(shader.uniforms, { tTissue: maps[kind], uTissue: { value: new THREE.Vector4(1 / cell, detail, tone, gloss) } });
    if (a) Object.assign(shader.uniforms, { uFibreOn: fibreOn, uMiddle: { value: a.middle }, uAxes: { value: new THREE.Matrix3().set(a.mid.x, a.thin.x, a.long.x, a.mid.y, a.thin.y, a.long.y, a.mid.z, a.thin.z, a.long.z) }, uSlant: { value: slant } });
    if (tendon || fat || root) shader.uniforms.uBlend = { value: new THREE.Color(tendon || fat || root) };
    shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>
attribute vec4 _bake; uniform vec4 uRest; uniform float uBaked; varying vec3 vRestP; varying vec3 vRestN; varying vec2 vBake;
${a ? 'attribute vec4 fibre; uniform float uFibreOn; uniform vec3 uMiddle; uniform mat3 uAxes; varying vec4 vFibre;' : ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>
	vRestP = position * uRest.w; vRestN = normal; vBake = mix( vec2( 1.0, 0.0 ), _bake.xy, uBaked );
	${a ? 'vFibre = uFibreOn > 0.5 ? fibre : vec4( ( vRestP - uMiddle ) * uAxes, 0.0 );' : ''}
	vRestP += uRest.xyz;`);
    let f = shader.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vRestP; varying vec3 vRestN; varying vec2 vBake;
${kind ? 'uniform sampler2D tTissue; uniform vec4 uTissue; uniform mat3 normalMatrix; vec4 tissue; vec3 tissueBend; float tissueSoft = 0.0;' : ''}
${a ? 'uniform mat3 uAxes; uniform float uSlant; varying vec4 vFibre;' : ''} ${tendon || fat || root ? 'uniform vec3 uBlend;' : ''}
float tissueHash( vec3 p ) { p = fract( p * 0.1031 ); p += dot( p, p.zyx + 31.32 ); return fract( ( p.x + p.y ) * p.z ); }
float tissueNoise( vec3 p ) { vec3 i = floor( p ), f = p - i; f = f * f * ( 3.0 - 2.0 * f );
	return mix( mix( mix( tissueHash( i ), tissueHash( i + vec3( 1, 0, 0 ) ), f.x ), mix( tissueHash( i + vec3( 0, 1, 0 ) ), tissueHash( i + vec3( 1, 1, 0 ) ), f.x ), f.y ), mix( mix( tissueHash( i + vec3( 0, 0, 1 ) ), tissueHash( i + vec3( 1, 0, 1 ) ), f.x ), mix( tissueHash( i + vec3( 0, 1, 1 ) ), tissueHash( i + 1.0 ), f.x ), f.y ), f.z ); }`);
    if (kind) {
      const sample = a ? `
	vec3 tissueSide = abs( tissueN * uAxes ); tissueSide.xy = pow( tissueSide.yx + 0.001, vec2( 3.0 ) ); tissueSide.xy /= tissueSide.x + tissueSide.y;   // x: seen from the thin side, y: from the broad side
	float tissueRun = vFibre.z * uTissue.x * 0.45;
	vec4 tissueA = texture2D( tTissue, vec2( vFibre.x * uTissue.x + tissueRun * uSlant, tissueRun ) ), tissueB = texture2D( tTissue, vec2( vFibre.y * uTissue.x + 0.37 + tissueRun * uSlant, tissueRun ) );
	tissue = tissueA * tissueSide.x + tissueB * tissueSide.y;
	tissueBend = uAxes * vec3( ( tissueA.x * 2.0 - 1.0 ) * tissueSide.x, ( tissueB.x * 2.0 - 1.0 ) * tissueSide.y, ( tissue.y * 2.0 - 1.0 ) * 0.45 );` : `
	vec3 tissueSide = pow( abs( tissueN ), vec3( 4.0 ) ); tissueSide /= tissueSide.x + tissueSide.y + tissueSide.z; vec3 tissueP = vRestP * uTissue.x;
	vec4 tissueX = texture2D( tTissue, tissueP.zy ), tissueY = texture2D( tTissue, tissueP.xz + 0.31 ), tissueZ = texture2D( tTissue, tissueP.xy + 0.67 );
	tissue = tissueX * tissueSide.x + tissueY * tissueSide.y + tissueZ * tissueSide.z;
	vec2 tissueU = ( tissueX.xy * 2.0 - 1.0 ) * tissueSide.x, tissueV = ( tissueY.xy * 2.0 - 1.0 ) * tissueSide.y, tissueW = ( tissueZ.xy * 2.0 - 1.0 ) * tissueSide.z;
	tissueBend = vec3( tissueV.x + tissueW.x, tissueU.y + tissueW.y, tissueU.x + tissueV.y );`;
      f = f.replace('#include <map_fragment>', `#include <map_fragment>
	vec3 tissueN = normalize( vRestN );${sample}
	float tissueBroad = tissueNoise( vRestP * 38.0 ) * 0.65 + tissueNoise( vRestP * 110.0 ) * 0.35;
	diffuseColor.rgb *= max( 0.0, 1.0 + ( ( tissue.w - 0.46 ) * 1.7 + ( tissueBroad - 0.5 ) * 0.55 ) * uTissue.z );
	${tendon ? `tissueSoft = smoothstep( 0.18, 0.82, vFibre.w + ( tissue.w - 0.45 ) * 0.55 * step( 0.02, vFibre.w ) );
	diffuseColor.rgb = mix( diffuseColor.rgb, uBlend * ( 0.80 + 0.45 * tissue.w ), tissueSoft );` : ''}
	${fat ? `tissueSoft = smoothstep( 0.46, 1.02, vBake.y + ( tissueNoise( vRestP * 260.0 ) - 0.5 ) * 0.36 + ( tissueBroad - 0.5 ) * 0.7 );
	diffuseColor.rgb = mix( diffuseColor.rgb, uBlend * ( 0.72 + 0.42 * tissueNoise( vRestP * 420.0 ) + 0.18 * tissueBroad ), tissueSoft * 0.86 );` : ''}
	${root ? `tissueSoft = smoothstep( 0.25, 1.0, vBake.y + ( tissueBroad - 0.5 ) * 0.4 ); diffuseColor.rgb = mix( diffuseColor.rgb, uBlend * ( 0.8 + 0.3 * tissueBroad ), tissueSoft * 0.8 );` : ''}`)
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
	roughnessFactor = clamp( roughnessFactor * ( 1.0 + ( tissue.z - 0.5 ) * 1.6 * uTissue.w ), 0.04, 1.0 );
	${oil ? `{ vec3 q = vec3( abs( vRestP.x ), vRestP.yz ); float shine = exp( - dot( q - vec3( 0.0, 1.556, 0.09 ), q - vec3( 0.0, 1.556, 0.09 ) ) * 3200.0 ) + 0.7 * exp( - dot( q - vec3( 0.0, 1.625, 0.06 ), q - vec3( 0.0, 1.625, 0.06 ) ) * 1100.0 ) + 1.2 * exp( - dot( ( q - vec3( 0.0, 1.528, 0.078 ) ) * vec3( 0.7, 1.6, 1.0 ), ( q - vec3( 0.0, 1.528, 0.078 ) ) * vec3( 0.7, 1.6, 1.0 ) ) * 6000.0 );
	roughnessFactor *= ( 0.90 + 0.28 * tissueBroad ) * ( 1.0 - 0.30 * min( shine, 1.0 ) ); }   // the nose, forehead and lips are oilier than the rest` : ''}`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
	{ vec3 bend = normalMatrix * tissueBend / length( normalMatrix[ 0 ] ); bend -= normal * dot( bend, normal ); normal = normalize( normal + bend * uTissue.y * faceDirection * ( 1.0 - 0.55 * tissueSoft ) ); }`)
        .replace('#include <clearcoat_normal_fragment_begin>', `#include <clearcoat_normal_fragment_begin>
	#ifdef USE_CLEARCOAT
		clearcoatNormal = normalize( mix( clearcoatNormal, normal, 0.45 ) );   // the wet film follows the relief, softened
	#endif`);
    }
    shader.fragmentShader = f.replace('#include <aomap_fragment>', `#include <aomap_fragment>
	{ float own = mix( 1.0, vBake.x, 0.85 ); reflectedLight.indirectDiffuse *= own; reflectedLight.indirectSpecular *= own * own; reflectedLight.directDiffuse *= mix( 1.0, own, 0.35 ); reflectedLight.directSpecular *= own;
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect *= own * own;
	#endif
	}`);
  });
}
