import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { RNG, noise1, fbm1 } from '../core/rng.js';
import { clamp, lerp, sseg } from '../core/ease.js';
import { L } from '../world/layout.js';
import { archPoint } from '../world/greenhouse.js';
import { LF } from '../world/lightfield.js';
import { WIND, GUST_GLSL } from '../world/wind.js';
import { WEATHER } from '../world/weatherU.js';

// Dressing that free flight exposes and the film never needed:
//  · the near end of the glasshouse: stone plinth, glazed gable with iron
//    tracery and a fanlight over double doors onto the garden;
//  · a stone plinth under the far window, finer glazing bars on the walls;
//  · the world outside the glass: lawns and gravel walks, box hedges and
//    topiary, a brick garden wall, belts of trees and rolling hills, all
//    with their own aerial perspective so they read through the haze.
// Visible only in the interactive modes.

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const H = L.house;
const TAU = Math.PI * 2;
const XC = (H.x0 + H.x1) / 2;

// Shared by every material outside the glass (explore/outside.js too): how much sun there is, how dark the night
export const OUT = { uSunK: { value: 1 }, uNight: { value: 0 }, uMist: { value: 0 }, uMan: { value: new THREE.Vector3() }, uDetail: { value: 1 } }; // (uDetail: 0 leaves the hedges' close-range leaf grain out, for A/B timing)
// Point lights for the land after dark: the nearest street lamps and the bee's own lights (xyz, radius; colour already scaled by intensity)
export const NPL = 12;
export const PL = { uPL: { value: Array.from({ length: NPL }, () => new THREE.Vector4()) }, uPC: { value: Array.from({ length: NPL }, () => new THREE.Vector3()) }, uNPL: { value: 0 } };

// the walled garden: flat ground inside the brick wall, rolling land outside it
export const GARDEN = { x0: -1650, x1: 1750, z0: 1800, z1: -2700 };
const smooth01 = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
// the height of the ground (the heightfield below and everything planted on it use this)
export function groundY(x, z) {
  const d = Math.hypot(x - XC, z - (H.z0 + H.z1) / 2);
  // how far outside the garden's wall this point is (0 inside)
  const dx = Math.max(GARDEN.x0 - x, 0, x - GARDEN.x1), dz = Math.max(GARDEN.z1 - z, 0, z - GARDEN.z0);
  const out = Math.hypot(dx, dz);
  const roll = fbm1(x * 0.0011 + z * 0.0008, 3, 4) * 1.7 - 0.1; // gentle swells, a couple of thousand units across
  const ridge = fbm1(x * 0.0029 - z * 0.0021 + 9, 7, 3) * 0.5;
  const amp = smooth01(0, 500, out) * (40 + Math.min(out, 3500) * 0.07);
  // (a level forecourt for the manor beyond the north gate)
  const mx = x - MANOR.x, mz = z - MANOR.z;
  const flat = 1 - smooth01(MANOR.r * 0.7, MANOR.r * 1.5, Math.hypot(mx, mz * 0.8));
  const avenue = 1 - smooth01(60, 240, Math.abs(x - AXIS_X)) * (z > GARDEN.z0 && z < MANOR.z ? 1 : 0); // the avenue's verge stays level
  const k = 1 - Math.max(flat, avenue * 0.9);
  return -3 - Math.max(0, d - 2500) * 0.02 + (roll + ridge) * amp * k + flat * MANOR.rise;
}
// the reflecting pool on the west lawn (explore/pond.js): an oval with lobes, its centre and half-extents (x, z)
export const POND = { x: -650, z: -330, rx: 160, rz: 400 };
export const inPond = (x, z, m = 1) => ((x - POND.x) / (POND.rx * m)) ** 2 + ((z - POND.z) / (POND.rz * m)) ** 2 < 1;
// where the manor stands (north, on the path's axis, beyond the gate)
export const AXIS_X = (L.pathX[0] + L.pathX[1]) / 2;
export const MANOR = { x: AXIS_X, z: 2700, r: 620, rise: 20 };

export class Scenery {
  constructor(mat, quality, world, bounds = null, upgrade = null) {
    this.bounds = bounds;
    this.upgrade = upgrade;
    this.grassU = { value: 1 }; // (the lawn's close-range grass: 1 on, 0 off; set by the explorer's performance level)
    this.group = new THREE.Group();
    this.group.name = 'scenery';
    this.rng = new RNG('scenery');
    this.low = quality.tier === 'low';
    // shared aerial perspective for everything outside the glass
    this.haze = { uHaze: { value: new THREE.Color('#c9a67a') }, uHazeDensity: { value: 0.00028 } };
    // (the land, its trees and walls: the outdoor parts, kept apart from the glasshouse's own dressing so the
    // pond's mirror pass can draw just them)
    this.extGroup = new THREE.Group();
    this.extGroup.name = 'scenery-outdoors';
    this.group.add(this.extGroup);
    this._interior(mat, world);
    this._exterior(mat);
    this._endPlanting(mat, world);
  }

  // the floor strips at both ends of the house, in front of the end walls,
  // get urns of ferns and mounded foliage (they were never in the film's shots)
  _endPlanting(mat, world) {
    const g = this.group;
    const r = new RNG('ends');
    const fo = world.foliage;
    const doorX0 = L.pathX[0] - 8, doorX1 = L.pathX[1] + 8;
    const domes = [], urns = [];
    const rows = [
      { z: H.z0 - 14, gaps: [[doorX0 - 16, doorX1 + 16]] },
      { z: H.z1 + 24, gaps: [[L.pathX[0] - 10, L.pathX[1] + 10]] },
    ];
    for (const row of rows) {
      for (let x = H.x0 + 26; x < H.x1 - 26; x += r.range(26, 38)) {
        if (row.gaps.some(([a, b]) => x > a && x < b)) continue;
        const z = row.z + r.range(-4, 4);
        if (r.chance(0.3)) urns.push([x, z, r.range(0.9, 1.2)]);
        else domes.push([x, z, r.range(2.2, 3.6)]);
      }
    }
    const col = new THREE.Color();
    const GREENS = ['#7d8c40', '#5b7d4c', '#3f6a50', '#8e9c4a', '#6b7a36', '#46705a'];
    const leafMat = this.upgrade?.swaps.find((s) => s.obj === fo.domeMesh && s.prop === 'material')?.explore || fo.domeMat;
    const domeGeo = this.upgrade?.domeGeo || fo.domeGeo;
    const dm = new THREE.InstancedMesh(domeGeo, leafMat, domes.length);
    domes.forEach(([x, z, s], i) => {
      dm.setMatrixAt(i, new THREE.Matrix4().compose(V(x, -1.5, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), r.range(0, TAU)), V(s * r.range(0.9, 1.2), s * r.range(0.8, 1.2), s * r.range(0.9, 1.2))));
      dm.setColorAt(i, col.set(GREENS[i % GREENS.length]).offsetHSL(r.range(-0.015, 0.015), r.range(-0.08, 0.08), r.range(-0.06, 0.06)));
      this.bounds?.ell(V(x, -1.5 + 6 * s * 0.42, z), 3 * s * 0.95, 6 * s * 0.5, 'bush');
    });
    // the interactive modes plant these masses leaf by leaf (nearfield.js)
    this.endMasses = domes.map(([x, z, s]) => ({ x, z, y0: -1.5, r: 3 * s * 0.95 / 0.92, h: 6 * s }));
    this.endDomes = dm;
    dm.castShadow = true; dm.receiveShadow = true; dm.computeBoundingSphere();
    dm.customDepthMaterial = fo.domeMesh.customDepthMaterial;
    g.add(dm);
    // stone urns with a fountain of fern fronds
    const urnGeo = new THREE.LatheGeometry([[0, 0], [5, 0], [5.5, 1], [4, 3], [4.2, 4], [7.5, 9], [8.6, 14], [9.2, 15], [8.2, 15.5]].map(([a, b]) => new THREE.Vector2(a, b)), 20);
    const um = new THREE.InstancedMesh(urnGeo, world.greenhouse.stone, urns.length);
    const frondGeo = world.flora.fernMesh.geometry;
    const fm = new THREE.InstancedMesh(frondGeo, this.upgrade?.fernMat || world.flora.fernMesh.material, urns.length * 9);
    let fi = 0;
    urns.forEach(([x, z, s], i) => {
      um.setMatrixAt(i, new THREE.Matrix4().compose(V(x, -2.5, z), new THREE.Quaternion(), V(s, s, s)));
      for (let k = 0; k < 9; k++) {
        const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(r.range(-0.3, 0.1), (k / 9) * TAU + r.range(-0.2, 0.2), 0, 'YXZ'));
        fm.setMatrixAt(fi++, new THREE.Matrix4().compose(V(x, 12 * s, z), q, V(1, 1, 1).multiplyScalar(r.range(1.1, 1.5) * s)));
      }
      this.bounds?.cyl(x, z, 9.4 * s, -2, 15.5 * s, 'urn');
      this.bounds?.ell(V(x, 20 * s, z), 16 * s, 8 * s, 'fern');
    });
    fm.count = fi;
    fm.customDepthMaterial = world.flora.fernMesh.customDepthMaterial;
    for (const m of [um, fm]) { m.castShadow = true; m.receiveShadow = true; m.computeBoundingSphere(); g.add(m); }
  }

  // Lambert with a gentler, sky-coloured haze in place of the interior fog.
  // kind 'foliage': world-space leaf clumps (albedo and normal) on canopies; with `canopy`
  //   the crown also sways in the garden's breeze, frays at its edges and glows when the sun is behind it;
  // kind 'lawn': mown stripes (their sheen turns with the way you look) and broad patches;
  // kind 'hill': a patchwork of fields.
  // Everything outside also takes the clouds' drifting shadows (the same field the interior's
  // cookie uses) and goes darker and damper in rain.
  ext(params, kind = '', { canopy = false, sway = false } = {}) {
    const m = new THREE.MeshLambertMaterial(params);
    m.userData.noLightField = true; // outside the glass: the lamps don't reach it
    const u = this.haze;
    if (kind === 'lawn' && !/[?&]grass=0/.test(location.search)) m.defines = { CG_GRASS: '' }; // (?grass=0 leaves the grass detail out of the program: for A/B tests)
    if (canopy) m.defines = { CG_CANOPY: '' };
    else if (sway) m.defines = { CG_SWAY: '' };
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, {
        uDetail: OUT.uDetail, uGrass: (this.grassU ||= { value: 1 }), uWet: WEATHER.uWet, uPL: PL.uPL, uPC: PL.uPC, uNPL: PL.uNPL, uHaze: u.uHaze, uHazeDensity: u.uHazeDensity, uWind: WIND.u.uWind, uWindT: WIND.u.uWindT,
        uCloud: LF.u.cgGoboK, uToL: LF.u.cgToL, uSunK: OUT.uSunK, uNight: OUT.uNight, uMist: OUT.uMist, uRainX: WEATHER.uRain, uMan: OUT.uMan, uCover: WEATHER.uCover,
      });
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', `#include <common>
          varying vec3 vWPos; varying vec3 vOrg; varying float vInstS;
          #if defined( CG_CANOPY ) || defined( CG_SWAY )
          uniform vec4 uWind; uniform float uWindT;
          ${GUST_GLSL}
          #endif`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          #if defined( CG_CANOPY ) || defined( CG_SWAY )
          {
            #ifdef USE_INSTANCING
              vec3 cgI0 = instanceMatrix[0].xyz, cgI1 = instanceMatrix[1].xyz, cgI2 = instanceMatrix[2].xyz;
              vec2 cgIp = instanceMatrix[3].xz;
              mat3 cgR = mat3(normalize(cgI0), normalize(cgI1), normalize(cgI2));
              vec3 cgWl = transpose(cgR) * vec3(uWind.x, 0.0, uWind.y);
            #else
              vec2 cgIp = vec2(0.0);
              vec3 cgWl = vec3(uWind.x, 0.0, uWind.y);
            #endif
            float cgHh = clamp(transformed.y / 0.85, 0.0, 1.0); cgHh *= cgHh;
            float cgG = cgGust(cgIp * 0.5, uWindT);
            float cgPh = cgIp.x * 0.011 + cgIp.y * 0.017;
            #ifdef CG_SWAY
              // (reeds and grasses: the whole blade leans and nods, many times more than a tree's crown does of its own height)
              transformed += cgWl * ((0.05 + 0.16 * cgG) * cgHh);
              transformed.xz += vec2(sin(uWindT * 1.6 + cgPh * 3.0), cos(uWindT * 1.3 + cgPh * 4.0)) * 0.04 * cgHh;
            #else
            // the crown leans with the gust and sways on its own, its leaves flutter
            transformed += cgWl * ((0.008 + 0.024 * cgG) * cgHh);
            transformed.xz += vec2(sin(uWindT * 0.8 + cgPh), cos(uWindT * 0.65 + cgPh * 1.3)) * 0.005 * cgHh;
            transformed += objectNormal * (0.0045 + 0.004 * cgG) * sin(uWindT * 4.2 + dot(transformed, vec3(41.0, 29.0, 37.0))) * cgHh;
            #endif
          }
          #endif`)
        .replace('#include <project_vertex>', `#include <project_vertex>
          #ifdef USE_INSTANCING
            vWPos = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
          #else
            vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
          #endif
          #ifdef USE_INSTANCING
            vOrg = ( modelMatrix * instanceMatrix * vec4( 0.0, 0.0, 0.0, 1.0 ) ).xyz;
            vInstS = length( instanceMatrix[ 0 ].xyz );
          #else
            vOrg = ( modelMatrix * vec4( 0.0, 0.0, 0.0, 1.0 ) ).xyz;
            vInstS = 1.0;
          #endif`);
      let frag = sh.fragmentShader
        .replace('#include <common>', `#include <common>
          uniform vec3 uHaze; uniform float uHazeDensity;
          uniform vec4 uCloud, uWind; uniform vec3 uToL, uMan; uniform float uSunK, uNight, uMist, uRainX, uWindT, uCover, uWet;
          uniform float uDetail; uniform vec4 uPL[ ${NPL} ]; uniform vec3 uPC[ ${NPL} ]; uniform int uNPL;
          varying vec3 vWPos; varying vec3 vOrg; varying float vInstS;
          ${GUST_GLSL}
          float h3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
          float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
            return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
                       mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
          float cgH21( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
          float cgHb( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
          float cgVn( vec2 p ) { vec2 i = floor( p ), u = fract( p ); u = u * u * ( 3.0 - 2.0 * u ); return mix( mix( cgHb( i ), cgHb( i + vec2( 1.0, 0.0 ) ), u.x ), mix( cgHb( i + vec2( 0.0, 1.0 ) ), cgHb( i + vec2( 1.0, 1.0 ) ), u.x ), u.y ); }
          float cgN21( vec2 p ) { vec2 i = floor( p ), u = fract( p ); u = u * u * ( 3.0 - 2.0 * u ); return mix( mix( cgH21( i ), cgH21( i + vec2( 1.0, 0.0 ) ), u.x ), mix( cgH21( i + vec2( 0.0, 1.0 ) ), cgH21( i + vec2( 1.0 ) ), u.x ), u.y ); }
          // the clouds' shadow at a point (0 clear … 1 shaded): the field the interior's cookie reads (world/lightfield.js)
          float cgCloudX( vec3 P ) {
            if ( uCloud.z <= 0.0 || uToL.y < 0.04 ) return 0.0;
            vec2 C = ( P + uToL * ( ( 900.0 - P.y ) / uToL.y ) ).xz * 0.0007 + vec2( 0.9, 0.35 ) * uCloud.w * 0.0045;
            float n = cgN21( C ) * 0.65 + cgN21( C * 2.3 + 7.1 ) * 0.35;
            return uCloud.z * smoothstep( 0.42, 0.7, n );
          }`)
        // (how far the surface faces up, before the crowns' bump scrambles it: what the snow lies by)
        .replace('#include <normal_fragment_maps>', 'vec3 cgNw = inverseTransformDirection( normal, viewMatrix );\nfloat cgUp0 = cgNw.y;\n#include <normal_fragment_maps>')
        .replace('#include <fog_fragment>', `#ifdef USE_FOG
          // snow lying on the land: every surface goes white by how far it faces up (the lawn and the hills, the roofs, the tops of the
          // crowns, the coping), broken up by a mottle; it keeps the light the surface had (the ratio of what it was lit to its albedo)
          if ( uCover > 0.003 ) {
            float cgSn = n3( vWPos * 0.045 ) * 0.6 + n3( vWPos * 0.19 + 4.0 ) * 0.4;
            float cgSs = uCover * smoothstep( 0.26, 0.7, cgUp0 + ( cgSn - 0.5 ) * 0.5 - 0.12 * ( 1.0 - uCover ) );
            vec3 cgLit = min( gl_FragColor.rgb / max( diffuseColor.rgb, vec3( 0.05 ) ), vec3( 5.0 ) );
            gl_FragColor.rgb = mix( gl_FragColor.rgb, vec3( 1.18, 1.26, 1.38 ) * ( 0.93 + 0.07 * cgSn ) * cgLit, cgSs );
          }
          // the clouds' shadows drift over the land (the sun's share of the light), the rain darkens it
          gl_FragColor.rgb *= 1.0 - 0.55 * cgCloudX( vWPos ) * uSunK;
          gl_FragColor.rgb *= 1.0 - 0.3 * uRainX;
          float cgPudM = 0.0;
          ${kind === 'lawn' || kind === 'gravel' ? `if ( uWet > 0.02 ) {
            // after rain: the ground darkens, and in its low places puddles stand that hold the sky (with a ring wherever a drop is falling in)
            float wet = uWet * ( 1.0 - uCover );
            vec2 pp = vWPos.xz;
            float pd = smoothstep( 0.3, 0.7, cgVn( pp * 0.009 ) * 0.55 + cgVn( pp * 0.027 + 7.0 ) * 0.3 + cgVn( pp * 0.085 + 3.0 ) * 0.15 );
            float th = mix( 0.97, 0.52, wet );
            float pud = smoothstep( th, th + 0.09, pd );
            float damp = smoothstep( th - 0.2, th, pd );
            gl_FragColor.rgb *= 1.0 - 0.2 * wet - 0.2 * damp * wet;
            if ( pud > 0.002 ) {
              vec3 Vv = normalize( cameraPosition - vWPos );
              vec2 rc = floor( pp / 7.0 );
              float ph = cgHb( rc + 11.0 ), rate = 0.3 + 0.3 * ph;
              float idx = floor( uWindT * rate + ph * 7.0 );
              float age = fract( uWindT * rate + ph * 7.0 );
              vec2 ctr = ( rc + 0.5 + ( vec2( cgHb( rc + 3.7 ), cgHb( rc + 8.1 ) ) - 0.5 ) * 0.28 ) * 7.0;
              vec2 dd = pp - ctr;
              float rr = length( dd );
              float ring = exp( -pow( ( rr - age * 2.6 ) * 2.2, 2.0 ) ) * ( 1.0 - age ) * ( 1.0 - age ) * smoothstep( 0.05, 0.3, uRainX ) * step( 0.72, cgHb( rc + idx * 1.7 ) );
              vec3 Nn = normalize( vec3( ring * dd.x / max( rr, 0.05 ) * 0.9, 1.0, ring * dd.y / max( rr, 0.05 ) * 0.9 ) );
              vec3 Rv = reflect( -Vv, Nn );
              float fres = 0.05 + 0.95 * pow( 1.0 - max( Vv.y, 0.0 ), 5.0 );
              vec3 sky = mix( mix( vec3( 0.2, 0.26, 0.34 ), vec3( 0.46, 0.6, 0.84 ), uSunK ), uHaze, 0.22 ) * ( 1.0 - 0.85 * uNight ) * ( 0.8 + 0.5 * max( Rv.y, 0.0 ) ) + vec3( 1.2, 1.05, 0.8 ) * pow( max( dot( Rv, uToL ), 0.0 ), 90.0 ) * uSunK * 2.5;
              vec3 pc = mix( gl_FragColor.rgb * 0.42, sky * ( 0.8 + 0.3 * cgVn( pp * 0.35 + uWindT * 0.1 ) ), clamp( 0.14 + fres * 0.85 + 0.3 * ring, 0.0, 0.78 ) );
              gl_FragColor.rgb = mix( gl_FragColor.rgb, pc, pud * min( 1.0, wet * 1.6 ) );
              cgPudM = pud * min( 1.0, wet * 1.6 );
            }
          }` : ''}
          // after dark the nearest street lamps and the bee's own lights light the land (the glass's light field does not reach out here): warm pools under the lamps,
          // the bee's lamp ahead of it, its red and green wingtips; on wet ground each is a glint in the puddles and the sheen
          if ( uNPL > 0 && vFogDepth < 3200.0 ) {
            vec3 cgVw = normalize( cameraPosition - vWPos );
            vec3 cgLit = vec3( 0.0 );
            for ( int i = 0; i < ${NPL}; i ++ ) {
              if ( i >= uNPL ) break;
              vec3 Ld = uPL[ i ].xyz - vWPos;
              float d2 = dot( Ld, Ld ), R = uPL[ i ].w;
              if ( d2 < R * R ) {
                float d = sqrt( d2 );
                vec3 Lh = Ld / max( d, 0.001 );
                float fall = 1.0 - smoothstep( 0.0, R, d );
                fall *= fall;
                float nl = max( dot( cgNw, Lh ), 0.0 ) * 0.8 + 0.2;
                vec3 C = uPC[ i ];
                cgLit += C * fall * nl;
                // a wet surface throws the light back toward the eye
                float glint = pow( max( dot( reflect( -cgVw, vec3( 0.0, 1.0, 0.0 ) ), Lh ), 0.0 ), 70.0 );
                gl_FragColor.rgb += C * glint * fall * ( 0.35 * uWet + 1.4 * cgPudM ) * ( 1.0 - uCover );
              }
            }
            gl_FragColor.rgb += diffuseColor.rgb * cgLit;
          }
          ${kind === 'lawn' ? `{
            // the breeze crossing the grass: broad bands of light and shade that travel with the gusts
            float gs = cgGust( vWPos.xz * 0.35, uWindT );
            float ripple = sin( dot( vWPos.xz, uWind.xy ) * 0.045 - uWindT * 1.7 + sin( dot( vWPos.xz, vec2( -uWind.y, uWind.x ) ) * 0.02 ) * 2.0 );
            float nearL = 1.0 - smoothstep( 600.0, 2600.0, length( vWPos.xz - vec2( 25.0, -300.0 ) ) );
            gl_FragColor.rgb *= 1.0 + ( 0.075 * ( gs - 0.4 ) + 0.02 * ripple * gs ) * ( 0.4 + 0.6 * nearL ) * ( 0.35 + 0.65 * uSunK );
          }` : ''}
          #ifdef CG_CANOPY
          {
            // crowns lit from behind glow where the sun comes through the leaves
            vec3 cgVd = normalize( vWPos - cameraPosition );
            float cgBack = pow( max( dot( cgVd, uToL ), 0.0 ), 2.5 ) * uSunK * ( 1.0 - uRainX );
            gl_FragColor.rgb += diffuseColor.rgb * cgBack * vec3( 1.25, 0.95, 0.45 ) * 0.9;
          }
          #endif
          float hz = 1.0 - exp(-uHazeDensity * uHazeDensity * vFogDepth * vFogDepth);
          gl_FragColor.rgb = mix(gl_FragColor.rgb, uHaze, hz);
          if ( uMist > 0.01 ) {
            // mist lying low over the land: banks that drift with the breeze, thickest in the distance, strongest at dawn
            float cgLow = 1.0 - smoothstep( 10.0, 230.0, vWPos.y );
            float cgMn = cgN21( vWPos.xz * 0.0011 + vec2( uWindT * 0.006, uWindT * 0.003 ) ) * 0.6 + cgN21( vWPos.xz * 0.0034 - uWindT * 0.004 + 3.0 ) * 0.4;
            float cgMist = uMist * cgLow * ( 1.0 - exp( -vFogDepth * 0.0013 ) ) * ( 0.3 + 0.7 * smoothstep( 0.25, 0.8, cgMn ) );
            gl_FragColor.rgb = mix( gl_FragColor.rgb, uHaze * 1.1 + 0.025, clamp( cgMist, 0.0, 0.8 ) );
          }
        #endif`);
      if (canopy) {
        frag = frag.replace('#include <alphatest_fragment>', `#include <alphatest_fragment>
          if ( length( vViewPosition ) < 4200.0 ) {
            // ragged crowns: leaf clusters fray the silhouette and let the sky through (less with distance)
            float cgDist = length( vViewPosition );
            float cgRg = 1.0 - smoothstep( 1600.0, 4200.0, cgDist );
            float cgNdv = abs( dot( normalize( vNormal ), normalize( vViewPosition ) ) );
            float cgRag = n3( vWPos * 0.13 ) * 0.55 + n3( vWPos * 0.4 + 5.0 ) * 0.45;
            if ( cgRag < ( ( 1.0 - cgNdv ) * 0.85 - 0.06 ) * cgRg ) discard;
          }`);
      }
      if (kind === 'foliage') {
        frag = frag
          .replace('#include <color_fragment>', `#include <color_fragment>
            float cl = n3(vWPos * 0.012) * 0.6 + n3(vWPos * 0.037 + 3.1) * 0.4;
            diffuseColor.rgb *= mix(0.55, 1.3, smoothstep(0.2, 0.8, cl));
            #ifndef CG_CANOPY
            {
              // clipped hedge and yew, close to: a mat of leaves in tones a unit or two across, dark between and light at the tips (fading out with distance, and as a pixel outgrows a leaf)
              float cgHd = length( vViewPosition );
              float cgPx = length( fwidth( vWPos ) );
              float cgHk = ( 1.0 - smoothstep( 40.0, 260.0, cgHd ) ) * ( 1.0 - smoothstep( 0.12, 0.45, cgPx ) ) * ( 1.0 - uCover ) * uDetail;
              if ( cgHk > 0.003 ) {
                vec3 hp = vec3( vWPos.x * 0.8 + vWPos.z * 0.6, vWPos.y, vWPos.z * 0.8 - vWPos.x * 0.6 ); // (turned, so that the cells do not line up with the hedge's faces)
                float lf = n3( hp * 0.9 ) * 0.4 + n3( hp * 2.7 + 5.0 ) * 0.35 + n3( hp * 7.3 + 9.0 ) * 0.25;
                float lg = n3( hp * 0.31 + 2.0 );
                float lt = smoothstep( 0.32, 0.68, lf ), ck = smoothstep( 10.0, 60.0, cgHd ); // (the leaves' contrast eases off when the camera is right on them: the cells are huge on screen then)
                diffuseColor.rgb *= mix( 1.0, mix( mix( 0.78, 1.25, lt ), mix( 0.55, 1.5, lt ), ck ) * mix( 0.9, 1.1, lg ), cgHk );
              }
            }
            #endif
            #ifdef CG_CANOPY
            if ( length( vViewPosition ) < 2600.0 ) {
              // leaf clusters: tones of a few units to a few tens of units, lighter at the cluster's top
              float cgLc = n3(vWPos * 0.11 + 7.7) * 0.55 + n3(vWPos * 0.31 + 1.9) * 0.45;
              diffuseColor.rgb *= mix(0.62, 1.28, smoothstep(0.25, 0.8, cgLc));
            }
            #endif`)
          .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
            #ifdef CG_CANOPY
            if ( length( vViewPosition ) < 2600.0 ) {
              // the crown's surface is leaves: a bump at the scale of a cluster and of a leaf, lit from the sky
              vec3 q1 = vWPos * 0.1, q2 = vWPos * 0.34;
              vec3 b1 = vec3(n3(q1) - 0.5, n3(q1 + 11.3) - 0.5, n3(q1 + 23.7) - 0.5);
              vec3 b2 = vec3(n3(q2) - 0.5, n3(q2 + 5.1) - 0.5, n3(q2 + 17.9) - 0.5);
              normal = normalize(normal + (viewMatrix * vec4(b1 * 1.5 + b2 * 1.0, 0.0)).xyz);
            }
            #else
            vec3 q = vWPos * 0.03;
            vec3 bump = vec3(n3(q) - 0.5, n3(q + 11.3) - 0.5, n3(q + 23.7) - 0.5);
            normal = normalize(normal + (viewMatrix * vec4(bump, 0.0)).xyz * 1.6);
            #endif`);
      } else if (kind === 'lawn') {
        // grass as a bee sees it from a few units up: blades as short tapering strokes in jittered cells (two layers, so that no cell edge shows),
        // the light tips and the dark between them; and the odd daisy. Both fade out with distance and as a pixel grows past a blade, which leaves
        // the lawn's own colour (and its mean brightness) as it was.
        frag = frag.replace("// the clouds' shadow at a point (0 clear", `#ifdef CG_GRASS
          uniform float uGrass;
          // grain: noise drawn out along a direction picked per cell, so that it reads as blades lying one way (tufts), many to a cell
          float cgGrain( vec2 p, float cs, float seed ) {
            vec2 c = floor( p / cs );
            float a = cgHb( c + seed ) * 6.2832;
            vec2 q = p - ( c + 0.5 ) * cs, dir = vec2( cos( a ), sin( a ) );
            float n = cgVn( vec2( dot( q, dir ) * 0.55, dot( q, vec2( -dir.y, dir.x ) ) * 3.1 ) + c * 17.3 );
            vec2 e = abs( q / cs ) * 2.0; // (0 at the cell's centre, 1 at its edge: the grain dies away toward the edge, so that no seam shows)
            float w = ( 1.0 - e.x * e.x ) * ( 1.0 - e.y * e.y );
            return 0.5 + ( n - 0.5 ) * w;
          }
          float cgBlade( vec2 p, float cs, float seed, out float tip ) {
            vec2 c = floor( p / cs ), f = p / cs - c - 0.5;
            float h1 = cgHb( c + seed ), h2 = cgHb( c + seed + 7.3 ), h3 = cgHb( c + seed + 13.1 );
            float a = h1 * 3.14159;
            vec2 dir = vec2( cos( a ), sin( a ) );
            vec2 d = f - ( vec2( h2, h3 ) - 0.5 ) * 0.45;
            float along = dot( d, dir ), across = dot( d, vec2( -dir.y, dir.x ) );
            float t = clamp( along / 0.42, -1.0, 1.0 );
            float w = 0.09 * ( 1.0 - 0.75 * abs( t ) );
            tip = 0.5 + 0.5 * t * ( h2 > 0.5 ? 1.0 : -1.0 );
            return ( 1.0 - smoothstep( w * 0.55, w * 1.45 + 0.002, abs( across ) ) ) * ( 1.0 - smoothstep( 0.82, 1.0, abs( t ) ) );
          }
          #endif
          // the clouds' shadow at a point (0 clear`);
        frag = frag.replace('#include <color_fragment>', `#include <color_fragment>
            float near = 1.0 - smoothstep(900.0, 2200.0, length(vWPos.xz - vec2(25.0, -300.0)));
            // mown stripes: alternate stripes lean opposite ways, so they light and darken as you look along them or across
            float lane = vWPos.x / 140.0;
            float lean = step(0.5, fract(lane * 0.5)) * 2.0 - 1.0;
            vec3 vdl = normalize(vWPos - cameraPosition);
            float stripeTone = 1.0 + 0.085 * lean * clamp(vdl.z * 2.2, -1.0, 1.0) + 0.03 * lean;
            float patchN = n3(vWPos * 0.0021) * 0.6 + n3(vWPos * 0.009) * 0.4;
            diffuseColor.rgb *= mix(1.0, stripeTone, near) * mix(0.82, 1.15, patchN);
            // beyond the wall: fields (a patchwork of greens and golds), hedgerows between
            {
              float cgOut = length( vec2( max( max( ${GARDEN.x0.toFixed(1)} - vWPos.x, 0.0 ), vWPos.x - ${GARDEN.x1.toFixed(1)} ), max( max( ${GARDEN.z1.toFixed(1)} - vWPos.z, 0.0 ), vWPos.z - ${GARDEN.z0.toFixed(1)} ) ) );
              float fo = smoothstep( 60.0, 500.0, cgOut );
              vec2 fc = floor( vWPos.xz / 560.0 );
              float fh = cgH21( fc ), fh2 = cgH21( fc + 4.7 );
              vec2 ff = fract( vWPos.xz / 560.0 );
              float hedge = 1.0 - smoothstep( 0.0, 0.02, min( min( ff.x, 1.0 - ff.x ), min( ff.y, 1.0 - ff.y ) ) );
              vec3 tint = mix( vec3( 0.84, 0.98, 0.76 ), vec3( 1.3, 1.12, 0.72 ), smoothstep( 0.4, 0.9, fh ) );
              tint = mix( tint, vec3( 0.7, 0.88, 0.68 ), smoothstep( 0.78, 1.0, fh2 ) * 0.8 );
              diffuseColor.rgb *= mix( vec3( 1.0 ), tint * mix( 1.0, 0.55, hedge * 0.8 ), fo );
              #ifdef CG_GRASS
              // the blades, near the camera
              vec2 gp = vWPos.xz;
              float gdist = length( vWPos - cameraPosition );
              float gpx = length( fwidth( gp ) );
              float dK = ( 1.0 - smoothstep( 40.0, 190.0, gdist ) ) * ( 1.0 - smoothstep( 0.1, 0.36, gpx ) ) * ( 1.0 - fo ) * ( 1.0 - uCover ) * uGrass;
              if ( dK > 0.003 ) {
                float tipv;
                float cov = cgBlade( gp, 2.2, 1.0, tipv );
                float gr = 0.5 * cgGrain( gp, 6.6, 2.0 ) + 0.5 * cgGrain( gp * 1.37 + 9.0, 4.4, 6.0 );
                float tone = mix( 0.52, 1.45, smoothstep( 0.38, 0.62, gr ) ) * ( 1.0 + 0.45 * cov * ( tipv - 0.35 ) );
                float yel = smoothstep( 0.5, 0.8, gr ) * 0.5 + cgHb( floor( gp / 2.5 ) + 3.0 ) * 0.4 * cov;
                diffuseColor.rgb *= mix( vec3( 1.0 ), tone * vec3( 1.0 + 0.12 * yel, 1.0 + 0.04 * yel, 1.0 - 0.32 * yel ), dK );
              }
              // a daisy here and there: white petals round a yellow eye
              float dzK = ( 1.0 - smoothstep( 100.0, 420.0, gdist ) ) * ( 1.0 - smoothstep( 0.18, 0.6, gpx ) ) * ( 1.0 - fo ) * ( 1.0 - uCover ) * uGrass;
              if ( dzK > 0.003 ) {
                vec2 dc = floor( gp / 24.0 );
                if ( cgHb( dc + 19.0 ) > 0.55 ) {
                  vec2 dd = gp - ( dc + 0.2 + 0.6 * vec2( cgHb( dc + 3.1 ), cgHb( dc + 8.7 ) ) ) * 24.0;
                  float rr = length( dd ), ang = atan( dd.y, dd.x );
                  float R = 3.4 * ( 0.74 + 0.26 * abs( cos( ang * 5.0 + dc.x ) ) );
                  float petal = 1.0 - smoothstep( 0.8, 1.0, rr / R );
                  float eye = 1.0 - smoothstep( 0.55, 0.75, rr / 1.0 );
                  vec3 dcol = mix( vec3( 1.5, 1.45, 1.3 ), vec3( 1.9, 1.35, 0.3 ), eye );
                  diffuseColor.rgb = mix( diffuseColor.rgb, dcol * 0.55, max( petal, eye ) * dzK );
                }
              }
              #endif
            }`);
      } else if (kind === 'bark') {
        // bark: furrows running up the trunk (noise drawn out along the height: a ridge is a tone that holds for ten times its width up), dark in the grooves, a finer scale of
        // plates across them, and a damp green at the foot; fading out with distance and as a pixel outgrows a furrow
        frag = frag.replace('#include <color_fragment>', `#include <color_fragment>
            {
              float cgBd = length( vViewPosition );
              float cgBpx = length( fwidth( vWPos ) );
              float cgBk = ( 1.0 - smoothstep( 120.0, 900.0, cgBd ) ) * ( 1.0 - smoothstep( 0.25, 1.1, cgBpx ) ) * ( 1.0 - uCover ) * uDetail;
              if ( cgBk > 0.003 ) {
                float fu = n3( vec3( vWPos.x * 0.34, vWPos.y * 0.022, vWPos.z * 0.34 ) ) * 0.55 + n3( vec3( vWPos.x * 0.9 + 3.0, vWPos.y * 0.07, vWPos.z * 0.9 ) ) * 0.3 + n3( vec3( vWPos.x * 2.1, vWPos.y * 0.5, vWPos.z * 2.1 + 7.0 ) ) * 0.15;
                float tone = mix( 0.42, 1.45, smoothstep( 0.3, 0.72, fu ) );
                float moss = ( 1.0 - smoothstep( 8.0, 70.0, vWPos.y ) ) * smoothstep( 0.35, 0.7, n3( vWPos * 0.05 ) );
                diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * vec3( 0.55, 0.95, 0.4 ), 0.7 * moss * cgBk );
                diffuseColor.rgb *= mix( 1.0, tone, cgBk );
              }
            }`);
      } else if (kind === 'pad') {
        // a lily pad: veins running out from the notch, a lighter rim, a waxy mottle (an instanced mesh: `vOrg` is the pad's own centre, `vInstS` its radius)
        frag = frag.replace('#include <color_fragment>', `#include <color_fragment>
            {
              vec2 cgPd = ( vWPos.xz - vOrg.xz ) / max( vInstS, 0.001 );
              float cgPr = length( cgPd ), cgPa = atan( cgPd.y, cgPd.x );
              float cgVn2 = ( 1.0 - smoothstep( 0.0, 0.07, abs( sin( cgPa * 9.0 + sin( cgPr * 5.0 ) * 0.5 ) ) ) ) * smoothstep( 0.12, 0.55, cgPr );
              float cgRim = smoothstep( 0.8, 0.98, cgPr );
              float cgMt = n3( vec3( cgPd * 4.0, 3.0 ) );
              diffuseColor.rgb *= mix( 1.0, 0.72, cgVn2 * 0.8 ) * mix( 0.88, 1.18, cgRim ) * ( 0.88 + 0.24 * cgMt ) * mix( 1.12, 0.92, smoothstep( 0.0, 0.5, cgPr ) );
            }`);
      } else if (kind === 'column') {
        // a fluted shaft: twelve flutes round the column (it is a mesh of its own, so its centre is the object's origin), grime at the foot, weathering streaks down it
        frag = frag.replace('#include <color_fragment>', `#include <color_fragment>
            {
              vec2 cgLc = vWPos.xz - vOrg.xz;
              float cgA = atan( cgLc.y, cgLc.x );
              float cgFl = pow( abs( sin( cgA * 6.0 ) ), 0.4 );
              float cgSt = n3( vec3( cgA * 3.0, vWPos.y * 0.012, 1.7 ) ) * 0.65 + n3( vec3( cgA * 8.0, vWPos.y * 0.03, 6.1 ) ) * 0.35;
              float cgFoot = 1.0 - smoothstep( 4.0, 46.0, vWPos.y );
              diffuseColor.rgb *= mix( 0.5, 1.08, smoothstep( 0.0, 0.5, cgFl ) ) * mix( 0.84, 1.08, cgSt ) * mix( 1.0, 0.72, cgFoot );
            }`);
      } else if (kind === 'copper') {
        // the copper dome: its seams (twenty-four meridians and a ring every few degrees), verdigris that has run down in streaks and left the old brown copper showing between
        frag = frag.replace('#include <color_fragment>', `#include <color_fragment>
            {
              vec3 cgD = vWPos - vOrg;
              float cgR = max( length( cgD ), 1.0 );
              float cgA = atan( cgD.z, cgD.x ), cgLat = asin( clamp( cgD.y / cgR, -1.0, 1.0 ) );
              float cgSm = smoothstep( 0.0, 0.05, abs( sin( cgA * 12.0 ) ) ) * smoothstep( 0.0, 0.08, abs( sin( cgLat * 18.0 ) ) );
              float cgSk = n3( vec3( cgA * 7.0, cgLat * 6.0, 2.3 ) ) * 0.6 + n3( vec3( cgA * 19.0, cgLat * 22.0, 8.1 ) ) * 0.4;
              vec3 cgOld = vec3( 0.55, 0.36, 0.24 ), cgVerd = vec3( 0.36, 0.62, 0.52 );
              diffuseColor.rgb = mix( cgOld, cgVerd, smoothstep( 0.25, 0.6, cgSk ) ) * mix( 0.6, 1.0, cgSm ) * ( 0.85 + 0.3 * smoothstep( 0.2, 0.9, cgLat ) );
            }`);
      } else if (kind === 'stone') {
        // weathered stone: broad staining and a fine grit
        frag = frag.replace('#include <color_fragment>', `#include <color_fragment>
            {
              float cgWs = n3( vWPos * 0.035 ) * 0.6 + n3( vWPos * 0.13 + 3.0 ) * 0.4;
              float cgGr = n3( vWPos * 0.9 );
              diffuseColor.rgb *= mix( 0.78, 1.1, smoothstep( 0.25, 0.75, cgWs ) ) * mix( 0.92, 1.06, cgGr );
            }`);
      } else if (kind === 'gravel') {
        // raked gravel: grit at two sizes (near the eye only: far off it would shimmer), and broad patches where it lies damper or has been worn pale
        frag = frag.replace('#include <color_fragment>', `#include <color_fragment>
            {
              float cgGd = 1.0 - smoothstep( 220.0, 800.0, length( vWPos - cameraPosition ) );
              float cgG1 = n3( vWPos * 2.6 ), cgG2 = n3( vWPos * 0.7 + 5.0 ), cgG3 = n3( vWPos * 0.05 + 9.0 );
              diffuseColor.rgb *= mix( 1.0, mix( 0.78, 1.15, cgG1 ) * mix( 0.9, 1.07, cgG2 ), cgGd ) * mix( 0.85, 1.06, smoothstep( 0.25, 0.75, cgG3 ) );
            }`);
      } else if (kind === 'manor') {
        // which windows are lit: more as the night comes on, a candle's flicker in a few
        frag = frag.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          {
            vec2 cgCell = vec2( floor( ( vWPos.x - uMan.x + 400.0 ) / 80.0 ) + floor( ( vWPos.z - uMan.y + 160.0 ) / 80.0 ) * 7.0, floor( ( vWPos.y - uMan.z ) / 70.0 ) );
            float cgRnd = cgH21( cgCell + 3.3 );
            float cgLit = step( cgRnd, 0.16 + 0.76 * uNight );
            totalEmissiveRadiance *= cgLit * ( 0.86 + 0.14 * sin( uWindT * ( 0.8 + cgRnd * 3.0 ) + cgRnd * 30.0 ) );
          }`);
      } else if (kind === 'hill') {
        frag = frag.replace('#include <color_fragment>', `#include <color_fragment>
            // fields: a patchwork of greens and golds, hedgerows between them
            vec2 fc = floor(vWPos.xz / 640.0);
            float fh = cgH21(fc), fh2 = cgH21(fc + 4.7);
            vec2 ff = fract(vWPos.xz / 640.0);
            float hedge = 1.0 - smoothstep(0.0, 0.025, min(min(ff.x, 1.0 - ff.x), min(ff.y, 1.0 - ff.y)));
            vec3 tint = mix(vec3(0.82, 0.98, 0.74), vec3(1.32, 1.14, 0.7), smoothstep(0.35, 0.9, fh));
            tint = mix(tint, vec3(0.72, 0.9, 0.7), smoothstep(0.8, 1.0, fh2) * 0.8);
            diffuseColor.rgb *= tint * mix(1.0, 0.55, hedge * 0.8);`);
      }
      sh.fragmentShader = frag;
    };
    m.customProgramCacheKey = () => 'cg-ext-v3-' + kind + (canopy ? '-canopy' : sway ? '-sway' : '');
    return m;
  }

  // ---------------------------------------------------------------------------
  _interior(mat, world) {
    const g = this.group;
    const iron = mat.iron;
    const stone = world.greenhouse.stone;
    const zN = H.z0;
    // plinths across both ends (the near one with a doorway onto the path)
    const doorX0 = L.pathX[0] - 8, doorX1 = L.pathX[1] + 8;
    const plinth = (x0, x1, z) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 71.5, 14), stone);
      m.position.set((x0 + x1) / 2, 33.75, z);
      m.receiveShadow = true;
      g.add(m);
    };
    plinth(H.x0 + 9, doorX0, zN);
    plinth(doorX1, H.x1 - 9, zN);
    plinth(H.x0 + 9, doorX0, H.z1 + 6);
    plinth(doorX1, H.x1 - 9, H.z1 + 6);
    // the near gable: glass above the plinth up to the vault
    const shape = new THREE.Shape();
    shape.moveTo(H.x0, 68);
    shape.lineTo(H.x0, H.wall);
    for (let i = 1; i <= 48; i++) { const x = H.x0 + (i / 48) * (H.x1 - H.x0); shape.lineTo(x, archPoint(x, H)); }
    shape.lineTo(H.x1, 68);
    shape.lineTo(doorX1, 68);
    shape.lineTo(doorX1, 0);
    shape.lineTo(doorX0, 0);
    shape.lineTo(doorX0, 68);
    shape.lineTo(H.x0, 68);
    const gable = new THREE.Mesh(new THREE.ShapeGeometry(shape, 4), mat.paneGlass);
    gable.position.z = zN;
    gable.renderOrder = 2;
    g.add(gable);
    // tracery on the gable: mullions, transoms, a fanlight and the door frames
    const bars = [];
    const tube = (a, b, r = 1.5) => bars.push(new THREE.TubeGeometry(new THREE.LineCurve3(a, b), 1, r, 6, false));
    for (let x = H.x0 + 32; x < H.x1 - 4; x += 32) {
      if (x > doorX0 - 2 && x < doorX1 + 2) continue;
      tube(V(x, 68, zN + 1), V(x, archPoint(x, H), zN + 1), 1.3);
    }
    for (const y of [160, H.wall]) tube(V(H.x0, y, zN + 1), V(H.x1, y, zN + 1), 1.4);
    // fan over the doors
    const fanC = V((doorX0 + doorX1) / 2, 150, zN + 1.5);
    const fanR = (doorX1 - doorX0) / 2 + 6;
    for (let r = 1; r <= 3; r++) {
      const pts = [];
      for (let k = 0; k <= 30; k++) { const a = (k / 30) * Math.PI; pts.push(V(fanC.x + Math.cos(a) * fanR * (r / 3), fanC.y + Math.sin(a) * fanR * (r / 3), fanC.z)); }
      bars.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, r === 3 ? 2 : 1.3, 6, false));
    }
    for (let s = 0; s <= 10; s++) { const a = (s / 10) * Math.PI; tube(fanC.clone().add(V(Math.cos(a) * fanR * 0.33, Math.sin(a) * fanR * 0.33, 0)), fanC.clone().add(V(Math.cos(a) * fanR, Math.sin(a) * fanR, 0)), 1.1); }
    // door frame and a pair of half-open glazed doors
    tube(V(doorX0, 0, zN + 1.5), V(doorX0, 150, zN + 1.5), 2.4);
    tube(V(doorX1, 0, zN + 1.5), V(doorX1, 150, zN + 1.5), 2.4);
    tube(V(doorX0, 150, zN + 1.5), V(doorX1, 150, zN + 1.5), 2.4);
    const doorW = (doorX1 - doorX0) / 2;
    const doorGlass = [];
    for (const side of [-1, 1]) {
      const hinge = V(side < 0 ? doorX0 : doorX1, 0, zN + 2);
      const open = 1.15; // swung outward into the garden
      const dir = V(-side * Math.cos(open), 0, Math.sin(open));
      const corner = (u, y) => hinge.clone().addScaledVector(dir, u * doorW).setY(y);
      tube(corner(0, 2), corner(0, 146), 1.6);
      tube(corner(1, 2), corner(1, 146), 1.6);
      for (const y of [2, 56, 146]) tube(corner(0, y), corner(1, y), 1.4);
      tube(corner(0.5, 56), corner(0.5, 146), 0.9);
      const gp = new THREE.PlaneGeometry(doorW, 144);
      const gm = new THREE.Mesh(gp, mat.paneGlass);
      gm.position.copy(corner(0.5, 74));
      gm.rotation.y = Math.atan2(dir.x, dir.z) - Math.PI / 2;
      gm.renderOrder = 2;
      doorGlass.push(gm);
    }
    for (const m of doorGlass) g.add(m);
    // the far gable: a matching pair of doors, closed, under a fanlight
    {
      const zF = H.z1 + 2;
      tube(V(doorX0, 0, zF), V(doorX0, 150, zF), 2.4);
      tube(V(doorX1, 0, zF), V(doorX1, 150, zF), 2.4);
      tube(V(doorX0, 150, zF), V(doorX1, 150, zF), 2.4);
      const xm = (doorX0 + doorX1) / 2;
      tube(V(xm, 0, zF), V(xm, 150, zF), 1.8);
      for (const [a, b] of [[doorX0, xm], [xm, doorX1]]) {
        for (const y of [3, 56, 146]) tube(V(a, y, zF + 0.6), V(b, y, zF + 0.6), 1.3);
        tube(V((a + b) / 2, 56, zF + 0.6), V((a + b) / 2, 146, zF + 0.6), 0.9);
      }
      const fc = V(xm, 150, zF + 0.6);
      const fr = (doorX1 - doorX0) / 2 + 6;
      for (let r = 1; r <= 2; r++) {
        const pts = [];
        for (let k = 0; k <= 30; k++) { const a = (k / 30) * Math.PI; pts.push(V(fc.x + Math.cos(a) * fr * (r / 2), fc.y + Math.sin(a) * fr * (r / 2), fc.z)); }
        bars.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, r === 2 ? 2 : 1.2, 6, false));
      }
      for (let s = 1; s < 8; s++) { const a = (s / 8) * Math.PI; tube(fc.clone().add(V(Math.cos(a) * fr * 0.5, Math.sin(a) * fr * 0.5, 0)), fc.clone().add(V(Math.cos(a) * fr, Math.sin(a) * fr, 0)), 1); }
      // a brass door pull on each leaf
      for (const x of [xm - 5, xm + 5]) {
        const knob = new THREE.Mesh(new THREE.SphereGeometry(1.4, 12, 8), mat.gold);
        knob.position.set(x, 90, zF + 2.5);
        g.add(knob);
      }
    }
    const tr = new THREE.Mesh(mergeGeometries(bars.map((x) => x.toNonIndexed())), iron);
    tr.castShadow = true;
    tr.receiveShadow = true;
    g.add(tr);
    // finer glazing bars on the side walls (between the existing mullions)
    const len = H.z0 - H.z1;
    const vb = new THREE.BoxGeometry(0.8, H.wall - 68, 0.8);
    const hb = new THREE.BoxGeometry(0.9, 0.9, len);
    const nM = Math.floor(len / 32);
    const fine = new THREE.InstancedMesh(vb, iron, nM * 2);
    const rails = new THREE.InstancedMesh(hb, iron, 12);
    const m4 = new THREE.Matrix4();
    let fi = 0, ri = 0;
    for (const x of [H.x0 + 0.6, H.x1 - 0.6]) {
      for (let i = 0; i < nM; i++) { m4.makeTranslation(x, (H.wall + 68) / 2, H.z0 - 16 - i * 32); fine.setMatrixAt(fi++, m4); }
      for (const y of [114, 205]) { m4.makeTranslation(x, y, (H.z0 + H.z1) / 2); rails.setMatrixAt(ri++, m4); }
    }
    fine.count = fi; rails.count = ri;
    g.add(fine, rails);
    // the columns carried on up to the purlins of the vault (in the film they
    // stopped under the eaves line, out of shot): a slimmer upper shaft, a
    // gilded collar at the join, a flared capital and four scroll brackets
    {
      const parts = [], gold = [];
      for (const x of [-118, 168]) {
        const top = archPoint(x, H) - 2;
        for (let i = 0; i < 8; i++) {
          const z = 150 - i * 150;
          if (z < H.z1 + 5) continue;
          const shaft = new THREE.CylinderGeometry(2.3, 2.9, top - (H.wall + 44), 10);
          shaft.translate(x, (top + H.wall + 44) / 2, z);
          parts.push(shaft.toNonIndexed());
          const flare = new THREE.CylinderGeometry(6.5, 2.3, 10, 12);
          flare.translate(x, top - 5, z);
          parts.push(flare.toNonIndexed());
          const collar = new THREE.TorusGeometry(3.1, 0.9, 6, 16);
          collar.rotateX(Math.PI / 2);
          collar.translate(x, H.wall + 50, z);
          gold.push(collar.toNonIndexed());
          for (let k = 0; k < 4; k++) {
            const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
            const pts = [];
            for (let j = 0; j <= 14; j++) {
              const u = j / 14;
              const r = 2.5 + Math.sin(u * Math.PI * 0.5) * 16;
              const y = top - 40 + u * 36 + Math.sin(u * Math.PI * 3) * 1.5;
              pts.push(V(x + Math.cos(a) * r, y, z + Math.sin(a) * r));
            }
            parts.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.8, 5, false).toNonIndexed());
          }
        }
      }
      const cm = new THREE.Mesh(mergeGeometries(parts), mat.iron);
      cm.castShadow = true;
      cm.receiveShadow = true;
      const gm = new THREE.Mesh(mergeGeometries(gold), mat.gold);
      g.add(cm, gm);
    }
    // gravel threshold under the doors, joining path and garden
    const sill = new THREE.Mesh(new THREE.BoxGeometry(doorX1 - doorX0, 1.5, 24), new THREE.MeshStandardMaterial({ color: '#8f8574', map: stone.map, roughness: 0.85 }));
    sill.position.set((doorX0 + doorX1) / 2, -1.6, zN + 4);
    sill.receiveShadow = true;
    g.add(sill);
  }

  // ---------------------------------------------------------------------------
  _exterior(mat) {
    const g = this.extGroup;
    const r = this.rng;
    const c = new THREE.Color();
    // the ground: a heightfield (fine near the house, coarse far out): the walled garden is flat, mown in
    // stripes; outside the wall the land rolls, in fields, up to the hills
    const coords = [];
    {
      const lim = 9000, fine = 4800, step = 120, coarse = 600;
      for (let v = -lim; v < -fine; v += coarse) coords.push(v);
      for (let v = -fine; v <= fine; v += step) coords.push(v);
      for (let v = fine + coarse; v <= lim; v += coarse) coords.push(v);
    }
    const NC = coords.length;
    const gpos = new Float32Array(NC * NC * 3), gcol = new Float32Array(NC * NC * 3);
    for (let j = 0; j < NC; j++) {
      for (let i = 0; i < NC; i++) {
        const x = XC + coords[i], z = -300 + coords[j];
        const k = (j * NC + i) * 3;
        gpos[k] = x; gpos[k + 1] = groundY(x, z); gpos[k + 2] = z;
        const n = fbm1(x * 0.004 + 13, 2) * 0.5 + fbm1(z * 0.0035 + 3, 5) * 0.5;
        c.setHSL(0.21 + n * 0.035, 0.42 + n * 0.08, 0.32 + n * 0.05);
        gcol[k] = c.r; gcol[k + 1] = c.g; gcol[k + 2] = c.b;
      }
    }
    const gidx = [];
    for (let j = 0; j < NC - 1; j++) for (let i = 0; i < NC - 1; i++) { const a = j * NC + i, b = a + 1, d = a + NC, e = d + 1; gidx.push(a, d, b, b, d, e); }
    const ground = new THREE.BufferGeometry();
    ground.setAttribute('position', new THREE.BufferAttribute(gpos, 3));
    ground.setAttribute('color', new THREE.BufferAttribute(gcol, 3));
    ground.setIndex(gidx);
    ground.computeVertexNormals();
    const lawn = new THREE.Mesh(ground, this.ext({ vertexColors: true, map: this._lawnTexture() }, 'lawn'));
    lawn.frustumCulled = false;
    g.add(lawn);
    // gravel walks from both ends, a cross walk and an apron round the house
    const gravel = this.ext({ color: '#c9b894' }, 'gravel');
    const walk = (x0, x1, z0, z1) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 1, Math.abs(z1 - z0)), gravel);
      m.position.set((x0 + x1) / 2, -2.6, (z0 + z1) / 2);
      g.add(m);
    };
    // an apron round the house (a ring: the floor inside is the house's own)
    walk(H.x0 - 40, H.x0 - 6, H.z0 + 40, H.z1 - 40);
    walk(H.x1 + 6, H.x1 + 40, H.z0 + 40, H.z1 - 40);
    walk(H.x0 - 40, H.x1 + 40, H.z0 + 40, H.z0 + 6);
    walk(H.x0 - 40, H.x1 + 40, H.z1 - 6, H.z1 - 40);
    walk(L.pathX[0] - 6, L.pathX[1] + 6, H.z0 + 40, 1780);
    walk(L.pathX[0] - 6, L.pathX[1] + 6, H.z1 - 40, -2260);
    walk(-1200, 1300, 700, 760);
    // box hedges lining the walks, yew cones at the corners
    const hedgeGeo = this._roundedBox(1, 1, 1, 0.25);
    const hedges = [];
    const hedge = (x, z, w, d, h) => hedges.push([V(x, h / 2 - 3, z), V(w, h, d)]);
    for (const side of [-1, 1]) {
      const x = side < 0 ? L.pathX[0] - 22 : L.pathX[1] + 22;
      for (let z = H.z0 + 90; z < 1400; z += 120) if (Math.abs(z + 50 - 730) > 70) hedge(x, z + 50, 14, 100, 40);
      for (let z = H.z1 - 90; z > -2200; z -= 120) hedge(x, z - 50, 14, 100, 40);
    }
    for (let x = -1180; x < 1280; x += 140) if (x + 120 < L.pathX[0] - 30 || x > L.pathX[1] + 30) { hedge(x + 60, 680, 110, 14, 36); hedge(x + 60, 780, 110, 14, 36); }
    const hm = new THREE.InstancedMesh(hedgeGeo, this.ext({ color: '#ffffff' }, 'foliage'), hedges.length);
    hedges.forEach(([p, s], i) => { hm.setMatrixAt(i, new THREE.Matrix4().compose(p, new THREE.Quaternion(), s)); hm.setColorAt(i, c.setHSL(0.26 + r.range(-0.02, 0.02), 0.45, r.range(0.2, 0.26))); });
    g.add(hm);
    const cone = (() => { const cg = new THREE.ConeGeometry(1, 1, 14, 6); cg.translate(0, 0.5, 0); const p = cg.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); const k = 1 + noise1(p.getX(i) * 9 + p.getZ(i) * 7 + y * 5, 1) * 0.08; p.setXYZ(i, p.getX(i) * k, y, p.getZ(i) * k); } cg.computeVertexNormals(); return cg; })();
    const topi = [];
    for (const z of [H.z0 + 60, H.z0 + 540, H.z1 - 60]) for (const x of [L.pathX[0] - 34, L.pathX[1] + 34]) topi.push(V(x, -3, z));
    for (const x of [H.x0 - 70, H.x1 + 70]) for (const z of [H.z0 + 10, H.z1 - 10]) topi.push(V(x, -3, z));
    const tm = new THREE.InstancedMesh(cone, this.ext({ color: '#3a5c2c' }, 'foliage'), topi.length);
    topi.forEach((p, i) => { const s = r.range(0.9, 1.2); tm.setMatrixAt(i, new THREE.Matrix4().compose(p, new THREE.Quaternion(), V(24 * s, 120 * s, 24 * s))); });
    g.add(tm);
    // a brick garden wall well out, with piers and stone copings
    const brick = this.ext({ map: this._brickTexture(), color: '#ffffff' });
    const coping = this.ext({ color: '#b9ae98' }, 'stone'); // (the weathering of the stone kind: coping and pier caps)
    const wallLen = (x0, z0, x1, z1) => {
      const len = Math.hypot(x1 - x0, z1 - z0);
      const ang = -Math.atan2(z1 - z0, x1 - x0);
      const geo = new THREE.BoxGeometry(len, 210, 24);
      const uv = geo.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * len / 200, uv.getY(i) * 210 / 200);
      const m = new THREE.Mesh(geo, brick);
      m.position.set((x0 + x1) / 2, 102, (z0 + z1) / 2);
      m.rotation.y = ang;
      g.add(m);
      const cp = new THREE.Mesh(new THREE.BoxGeometry(len, 10, 34), coping);
      cp.position.set((x0 + x1) / 2, 210, (z0 + z1) / 2);
      cp.rotation.y = ang;
      g.add(cp);
      const n = Math.floor(len / 260);
      const pm = new THREE.InstancedMesh(new THREE.BoxGeometry(40, 240, 40), brick, n + 1);
      const pc = new THREE.InstancedMesh(new THREE.BoxGeometry(52, 14, 52), coping, n + 1);
      for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), z = lerp(z0, z1, i / n); pm.setMatrixAt(i, new THREE.Matrix4().makeTranslation(x, 117, z)); pc.setMatrixAt(i, new THREE.Matrix4().makeTranslation(x, 243, z)); }
      g.add(pm, pc);
    };
    const WX0 = -1650, WX1 = 1750, WZ0 = 1800, WZ1 = -2700;
    wallLen(WX0, WZ0, L.pathX[0] - 40, WZ0); wallLen(L.pathX[1] + 40, WZ0, WX1, WZ0);
    wallLen(WX0, WZ1, WX1, WZ1);
    wallLen(WX0, WZ0, WX0, WZ1); wallLen(WX1, WZ0, WX1, WZ1);
    this._trees(r);
    // hills on the horizon, two ranges
    for (const [R0, R1, hMin, hMax, hue, light, seed] of [[3600, 4600, 140, 560, 0.2, 0.3, 1], [5200, 6800, 320, 1150, 0.28, 0.34, 7]]) {
      const seg = 180;
      const pos = [], col = [], idx = [];
      for (let i = 0; i <= seg; i++) {
        const a = (i / seg) * TAU;
        const h = hMin + (hMax - hMin) * (0.5 + 0.5 * (fbm1(a * 3.1 + seed, seed, 4) * 1.4));
        for (let k = 0; k < 4; k++) {
          const rr = lerp(R0, R1, k / 3);
          const y = k === 0 ? -20 : k === 3 ? h * 0.35 : h * (k === 1 ? 0.75 : 1);
          pos.push(XC + Math.sin(a) * rr, y, -300 + Math.cos(a) * rr);
          c.setHSL(hue + fbm1(a * 7, seed + 2) * 0.04, 0.35, light * (k === 0 ? 0.8 : 1));
          col.push(c.r, c.g, c.b);
        }
      }
      for (let i = 0; i < seg; i++) for (let k = 0; k < 3; k++) { const a = i * 4 + k, b = a + 4; idx.push(a, a + 1, b, b, a + 1, b + 1); }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      geo.setIndex(idx);
      geo.computeVertexNormals();
      const hill = new THREE.Mesh(geo, this.ext({ vertexColors: true, side: THREE.DoubleSide }, 'hill'));
      hill.frustumCulled = false;
      g.add(hill);
    }
  }

  _lawnTexture() {
    const s = 256;
    const cv = document.createElement('canvas');
    cv.width = cv.height = s;
    const x = cv.getContext('2d');
    x.fillStyle = '#c8c8c8';
    x.fillRect(0, 0, s, s);
    const r = new RNG('lawn');
    for (let i = 0; i < 3200; i++) {
      const v = r.range(140, 255) | 0;
      x.fillStyle = `rgba(${v},${v},${v},0.4)`;
      x.fillRect(r.range(0, s), r.range(0, s), 1, r.range(2, 6));
    }
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(260, 260);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }

  _brickTexture() {
    const W = 256, Hh = 256;
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = Hh;
    const x = cv.getContext('2d');
    x.fillStyle = '#b9ad98';
    x.fillRect(0, 0, W, Hh);
    const r = new RNG('brick');
    const bh = Hh / 12, bw = W / 4;
    for (let row = 0; row < 12; row++) {
      for (let col = -1; col < 5; col++) {
        const ox = (row % 2) * bw * 0.5;
        const hue = r.range(8, 20), sat = r.range(35, 55), lig = r.range(30, 44);
        x.fillStyle = `hsl(${hue}, ${sat}%, ${lig}%)`;
        x.fillRect(col * bw + ox + 1.5, row * bh + 1.5, bw - 3, bh - 3);
      }
    }
    for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(0,0,0,${r.range(0.02, 0.08)})`; x.fillRect(r.range(0, W), r.range(0, Hh), r.range(1, 4), r.range(1, 3)); }
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }

  _roundedBox(w, h, d, rad) {
    const geo = new THREE.BoxGeometry(w, h, d, 4, 4, 4);
    const p = geo.attributes.position;
    const v = V();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const n = 1 + noise1(v.x * 9 + v.z * 7, 3) * 0.06 + noise1(v.y * 8 + v.x * 3, 4) * 0.05;
      const k = (a, b) => Math.sign(a) * Math.min(Math.abs(a), b);
      v.set(k(v.x, w / 2 - rad * 0.3) * n, k(v.y, h / 2) * n, k(v.z, d / 2 - rad * 0.3) * n);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    return geo;
  }

  _trees(r) {
    const g = this.extGroup;
    const c = new THREE.Color();
    this.treeInfo = []; // (x, z, ground y, scale, kind, crown centre height and radius as fractions of scale: outside.js casts their shadows)
    const ni = (geo) => (geo.index ? geo.toNonIndexed() : geo);
    // weld a crown's lumps so its normals run smoothly over it (flat facets read as crumpled paper)
    const smooth = (geo) => { geo.deleteAttribute('normal'); geo.deleteAttribute('uv'); const w = mergeVertices(geo, 1e-3); w.computeVertexNormals(); return w; };
    // deciduous crown: a score of lumpy clumps, in a few tones
    const blob = (detail, seed) => {
      const rr = new RNG('tree' + seed);
      const parts = [];
      const lumps = [[0, 0.58, 0, 0.3]];
      for (let i = 0; i < 17; i++) {
        const a = rr.range(0, TAU), el = rr.range(-0.55, 1.0), d = rr.range(0.16, 0.3);
        lumps.push([Math.cos(a) * Math.cos(el) * d, 0.55 + Math.sin(el) * d * 0.9, Math.sin(a) * Math.cos(el) * d, rr.range(0.1, 0.2)]);
      }
      for (const [x, y, z, s] of lumps) {
        const sp = new THREE.IcosahedronGeometry(s, detail);
        const p = sp.attributes.position;
        for (let i = 0; i < p.count; i++) { const k = 1 + noise1(p.getX(i) * 31 + p.getY(i) * 17 + x * 50 + seed, 2) * 0.16; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); }
        sp.translate(x, y, z);
        const ng = ni(sp);
        // a tone per lump
        const tone = rr.range(0.82, 1.12);
        ng.setAttribute('color', new THREE.BufferAttribute(new Float32Array(ng.attributes.position.count * 3).fill(tone), 3));
        parts.push(ng);
      }
      // (the AO is multiplied into each lump's tone)
      const m = mergeGeometries(parts);
      const p0 = m.attributes.position, col0 = m.attributes.color;
      for (let i = 0; i < p0.count; i++) { const k = (0.42 + 0.58 * clamp((p0.getY(i) - 0.3) / 0.6)) * col0.getX(i); col0.setXYZ(i, k, k, k); }
      return smooth(m);
    };
    // a poplar: a tall, narrow flame
    const poplar = (() => { const s = new THREE.IcosahedronGeometry(0.12, 2); s.scale(1, 3.4, 1); s.translate(0, 0.62, 0); const p = s.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + noise1(p.getY(i) * 40 + p.getX(i) * 20, 5) * 0.12; p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k); } const ao = new Float32Array(p.count * 3).fill(1); for (let i = 0; i < p.count; i++) { const k = 0.6 + 0.4 * clamp((p.getY(i) - 0.25) / 0.7); ao.set([k, k, k], i * 3); } s.setAttribute('color', new THREE.BufferAttribute(ao, 3)); return smooth(ni(s)); })();
    // a cedar of Lebanon: flat tiers of dark foliage, each spread wider than the last
    const cedar = (() => {
      const rr = new RNG('cedar');
      const parts = [];
      for (let i = 0; i < 6; i++) {
        const k = i / 5;
        const rad = 0.36 - k * 0.2 + rr.range(-0.02, 0.03);
        const sp = new THREE.IcosahedronGeometry(1, 1);
        const p = sp.attributes.position;
        for (let j = 0; j < p.count; j++) { const n = 1 + noise1(p.getX(j) * 6 + p.getZ(j) * 5 + i * 9, 4) * 0.18; p.setXYZ(j, p.getX(j) * rad * n, p.getY(j) * 0.055, p.getZ(j) * rad * n); }
        sp.translate(rr.range(-0.03, 0.03), 0.2 + k * 0.5, rr.range(-0.03, 0.03));
        parts.push(ni(sp));
      }
      const top = new THREE.ConeGeometry(0.1, 0.22, 8); top.translate(0, 0.83, 0); parts.push(ni(top));
      const m = mergeGeometries(parts);
      const p = m.attributes.position;
      const ao = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) { const k = 0.5 + 0.5 * clamp((p.getY(i) - 0.15) / 0.7); ao.set([k, k, k], i * 3); }
      m.setAttribute('color', new THREE.BufferAttribute(ao, 3));
      return smooth(m);
    })();
    // a trunk with a flare at the root and a few boughs (the crown hides the rest)
    const trunk = (() => {
      const parts = [];
      const t = new THREE.CylinderGeometry(0.016, 0.036, 0.56, 8); t.translate(0, 0.28, 0); parts.push(ni(t));
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * TAU + 0.5, b = new THREE.CylinderGeometry(0.004, 0.011, 0.24, 5);
        b.translate(0, 0.12, 0); b.rotateZ(0.9); b.rotateY(a); b.translate(0, 0.38 + (i % 2) * 0.05, 0);
        parts.push(ni(b));
      }
      return mergeGeometries(parts);
    })();
    const kinds = [
      { geo: blob(this.low ? 0 : 1, 1), list: [], hue: 0.22, crown: [0.55, 0.42] },
      { geo: blob(this.low ? 0 : 1, 2), list: [], hue: 0.25, crown: [0.55, 0.42] },
      { geo: poplar, list: [], hue: 0.2, crown: [0.62, 0.14] },
      { geo: cedar, list: [], hue: 0.4, crown: [0.45, 0.36] },
      // (the woods beyond the wall: the same crowns at a quarter of the polygons, seen far off behind their fray)
      { geo: blob(0, 3), list: [], hue: 0.22, crown: [0.55, 0.42] },
      { geo: blob(0, 4), list: [], hue: 0.25, crown: [0.55, 0.42] },
    ];
    const trunks = [];
    const place = (x, z, s, kind) => {
      const y = groundY(x, z) - 6;
      kinds[kind].list.push([V(x, y, z), s]);
      if (kind !== 2) trunks.push([V(x, y, z), kind === 3 ? s * 0.5 : s]);
      this.treeInfo.push({ x, z, y, s, kind, cy: kinds[kind].crown[0], cr: kinds[kind].crown[1] });
    };
    const inGarden = (x, z, m = 0) => x > GARDEN.x0 - m && x < GARDEN.x1 + m && z > GARDEN.z1 - m && z < GARDEN.z0 + m;
    const inManor = (x, z) => Math.abs(x - MANOR.x) < MANOR.r * 1.25 && Math.abs(z - MANOR.z) < MANOR.r * 0.95;
    const onAxis = (x, z) => Math.abs(x - AXIS_X) < 300 && z > GARDEN.z0 - 50 && z < MANOR.z + 100;
    const clearOfPond = (x, z) => !inPond(x, z, 1.45);
    // two windows in the specimen belts, so the sky beyond the glass has somewhere to open: east (where the afternoon sun's
    // opposite lies: the rainbow, the evening's colour) a wide one, west (past the pool) a narrow one
    const inVista = (x, z) => (x > 700 && Math.abs(z + 300) < 800) || (x < -700 && Math.abs(z + 300) < 450);
    const pickKind = () => (r.chance(0.12) ? 3 : r.chance(0.78) ? (r.chance(0.5) ? 0 : 1) : 2);
    // specimen trees on the lawns either side of the house
    for (let i = 0; i < (this.low ? 20 : 34); i++) {
      const side = i % 2 ? 1 : -1;
      const x = side < 0 ? r.range(-1150, H.x0 - 520) : r.range(H.x1 + 520, 1250);
      const z = r.range(-2200, 1400);
      if (!clearOfPond(x, z)) continue;
      // (a tree in a window is drawn for and dropped, so that every other tree keeps exactly its place)
      const sz = r.range(650, 1100), kd = pickKind();
      if (inVista(x, z)) continue;
      place(x, z, sz, kd);
    }
    // poplars along the walks beyond the ends, an avenue of limes beyond the far end
    for (let z = H.z0 + 380; z < 1400; z += 200) for (const x of [L.pathX[0] - 90, L.pathX[1] + 90]) place(x + r.range(-10, 10), z, r.range(1100, 1300), 2);
    for (let z = H.z1 - 900; z > -2200; z -= 220) for (const x of [L.pathX[0] - 130, L.pathX[1] + 130]) place(x + r.range(-15, 15), z, r.range(700, 1000), 0);
    // beyond the north gate: the manor's avenue of limes, and parkland round its forecourt
    for (let z = GARDEN.z0 + 220; z < MANOR.z - 380; z += 190) for (const sd of [-1, 1]) place(AXIS_X + sd * 175 + r.range(-12, 12), z, r.range(900, 1100), r.chance(0.2) ? 3 : 0);
    for (let i = 0; i < (this.low ? 7 : 14); i++) {
      const sd = i % 2 ? 1 : -1;
      place(MANOR.x + sd * r.range(520, 1500), MANOR.z + r.range(-520, 520), r.range(800, 1300), pickKind());
    }
    // woods beyond the wall (not in the garden, the avenue or the manor's forecourt)
    for (let i = 0, n = 0; n < (this.low ? 110 : 300) && i < 2000; i++) {
      const a = r.range(0, TAU), rr = r.range(2100, 3600);
      const x = XC + Math.sin(a) * rr * 1.1, z = -300 + Math.cos(a) * rr * 1.35;
      if (inGarden(x, z, 180) || inManor(x, z) || onAxis(x, z)) continue;
      place(x, z, r.range(1100, 2300), r.chance(0.17) ? 3 : r.chance(0.5) ? 4 : 5);
      n++;
    }
    for (const k of kinds) {
      const im = new THREE.InstancedMesh(k.geo, this.ext({ color: '#ffffff', vertexColors: true }, 'foliage', { canopy: true }), k.list.length);
      k.list.forEach(([p, s], i) => {
        im.setMatrixAt(i, new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), r.range(0, TAU)), V(s * r.range(0.85, 1.15), s * r.range(0.9, 1.1), s * r.range(0.85, 1.15))));
        // green, or in patches of the park turned to autumn: gold, orange, russet
        const zone = fbm1(p.x * 0.0017 + 3.3, p.z * 0.0017 - 1.1, 3);
        const aut = k.hue !== 0.4 && r.float() < 0.1 + 0.8 * smooth01(-0.14, 0.1, zone);
        if (aut) {
          const hue = [0.14, 0.115, 0.085, 0.05][Math.floor(r.range(0, 4))] + r.range(-0.01, 0.01);
          im.setColorAt(i, c.setHSL(hue, r.range(0.55, 0.75), r.range(0.3, 0.4)));
        } else im.setColorAt(i, c.setHSL(k.hue + r.range(-0.03, 0.03), r.range(0.38, 0.5), r.range(0.2, 0.28)));
      });
      im.computeBoundingSphere();
      g.add(im);
    }
    const tm = new THREE.InstancedMesh(trunk, this.ext({ color: '#ffffff' }, 'bark'), trunks.length);
    trunks.forEach(([p, s], i) => {
      tm.setMatrixAt(i, new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), r.range(0, TAU)), V(s, s, s)));
      tm.setColorAt(i, c.setHSL(r.range(0.07, 0.1), r.range(0.15, 0.3), r.range(0.14, 0.24)));
    });
    tm.computeBoundingSphere();
    g.add(tm);
  }

  // the land's point lights for this frame: the street lamps nearest the camera (lit by `dusk` 0..1) and the bee's own lights (beeLights' light-field sources)
  setPointLights(camPos, lampPos, dusk, bee, extra) {
    const P = PL.uPL.value, C = PL.uPC.value;
    let n = 0;
    const lampK = Math.pow(dusk, 1.5) * 0.7;
    if (lampPos && lampK > 0.02) {
      this._near ||= [];
      const near = this._near; near.length = 0;
      for (let i = 0; i < lampPos.length; i++) { const p = lampPos[i], d = (p.x - camPos.x) ** 2 + (p.z - camPos.z) ** 2; if (d < 900 * 900) near.push([d, i]); }
      near.sort((a, b) => a[0] - b[0]);
      for (let k = 0; k < Math.min(this.lampCap ?? 7, near.length); k++) { const p = lampPos[near[k][1]]; P[n].set(p.x, p.y + 68, p.z, 135); C[n].set(1.0, 0.68, 0.34).multiplyScalar(lampK); n++; }
    }
    if (extra && lampK > 0.02) for (const p of extra) { if (n >= NPL - 4) break; if ((p.x - camPos.x) ** 2 + (p.z - camPos.z) ** 2 < 1300 * 1300) { P[n].set(p.x, p.y, p.z, 240); C[n].set(1.0, 0.68, 0.34).multiplyScalar(lampK * 1.2); n++; } }
    if (bee) {
      const add = (src, radius, k) => { if (!src || n >= NPL) return; const c = src.color; if (c.r + c.g + c.b < 0.02) return; P[n].set(src.pos.x, src.pos.y, src.pos.z, radius); C[n].set(c.r * k, c.g * k, c.b * k); n++; };
      add(bee.lampSrc, 110, 0.6); add(bee.beaconSrc, 80, 0.4);
      for (const w of bee.wingLights) add(w.src, 45, 0.55);
    }
    PL.uNPL.value = n;
  }

  update(t, ctx) {
    // haze tracks the sky's horizon colour; denser at night
    const d = ctx.dawn;
    const night = new THREE.Color(0.018, 0.06, 0.07), day = new THREE.Color(0.92, 0.6, 0.3);
    this.haze.uHaze.value.copy(night).lerp(day, d).multiplyScalar(lerp(1.0, 0.85, d));
    this.haze.uHazeDensity.value = lerp(0.00042, 0.00026, sseg(d, 0, 1));
    // snow: the air goes pale and thicker (a white horizon, the woods softened)
    const snow = WEATHER.uSnow.value;
    if (snow > 0.003) {
      this._sh ||= new THREE.Color();
      this._sh.setRGB(0.8, 0.86, 0.95).multiplyScalar(lerp(0.12, 1.15, sseg(d, 0.15, 0.7)));
      this.haze.uHaze.value.lerp(this._sh, snow * 0.85);
      this.haze.uHazeDensity.value *= 1 + 0.55 * snow;
    }
    // fog: a thick, pale, still air a few hundred units deep (the haze's reach: 1/density), warmer in the evening, near black at night
    const fog = WEATHER.uFog.value;
    if (fog > 0.003) {
      this._fc ||= new THREE.Color();
      this._fc.setRGB(0.78, 0.8, 0.8).lerp(this._fw ||= new THREE.Color(0.86, 0.74, 0.55), sseg(d, 0.7, 1.0) * 0.6).multiplyScalar(lerp(0.15, 1.0, sseg(d, 0.12, 0.62)));
      if (d < 0.3) this._fc.lerp(this._fn ||= new THREE.Color(0.09, 0.15, 0.2), 0.5 * (1 - sseg(d, 0.1, 0.3)));
      this.haze.uHaze.value.lerp(this._fc, fog * 0.95);
      this.haze.uHazeDensity.value = lerp(this.haze.uHazeDensity.value, 0.0019, fog);
    }
    OUT.uNight.value = 1 - sseg(d, 0, 0.55);
    // mist: thickest at dawn, some at dusk and after rain
    OUT.uMist.value = clamp(0.1 + 0.9 * Math.exp(-(((d - 0.5) / 0.09) ** 2)) + 0.55 * Math.exp(-(((d - 0.27) / 0.08) ** 2)) + 0.45 * WEATHER.uRain.value + 0.4 * WEATHER.uBow.value + 0.35 * snow + 0.8 * fog, 0, 1); // (and the damp land steams once the rain has cleared)
    OUT.uSunK.value = ctx.sunStrength * (1 - 0.9 * WEATHER.uRain.value) * (1 - 0.8 * snow) * (1 - 0.45 * fog);
  }
}
