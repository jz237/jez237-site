import * as THREE from 'three';
import { L } from './layout.js';
import { SUN_DEFAULT } from './atmosphere.js';
import { WEATHER, REFRACT } from './weatherU.js';

// The light field: every lantern, path lamp, seed lantern, glowing bloom and
// firefly swarm in the house lights the garden around it, in every lit
// material (instanced bee-scale leaves included), without three's per-light
// cost or shader recompiles when lights come and go.
//
// Forward rendering pays for each real light in every fragment of every lit
// material, and a light-count change recompiles every shader, so dozens of
// lanterns can't be real lights. Instead (a clustered-forward light list in
// world space, built on the CPU each frame):
//   · up to 512 light sources live in a small float texture
//     (world position, radius, colour × intensity, soft-core size);
//   · the house floor is cut into 24-unit columns; each column lists the (up
//     to 8, or 4 on `low`) lights whose sphere reaches it, strongest first
//     when crowded, in a second tiny texture;
//   · a patch at the end of the direct-lighting chunk looks up the fragment's
//     column, adds a soft windowed falloff with a little wrap (no hot spots
//     under a lantern, light that wraps round thin leaves) for the diffuse
//     part of each light, and one specular evaluation (three's own BRDF:
//     GGX, clearcoat, sheen) from the irradiance-weighted mean direction, so
//     brass and enamel catch warm highlights at the cost of one light.
// Fragment cost is bounded by the per-column cap, not by how many lanterns are
// lit, and lights never pop: a light fades by its intensity, and the column
// lists are rebuilt every frame from the same sources.
//
// The same patch carries the key light's "cookie" (the moon's by night): the directional key is
// shadowed analytically by the vault's iron (arched ribs every bay, the
// purlins, the side-wall mullions and rails, the stone plinth and the
// columns), traced from each fragment toward the light, so rib shadows lie
// across the whole house at any distance (the real shadow map adds the near
// contact shadows). The same trace reads which pane of the glazing the light came through:
// about one in five is stained, so ruby, amber, teal and violet pools lie among the iron's
// shadows, and by day slow cloud shadows drift over the beds. And it blends the two nearest environment maps of the
// time-of-day ramp, so the hour slides without stepping.
//
// Film safety: the patch is compiled in only while an interactive mode is
// active (the program cache key changes with LF.on, and every patched
// material is re-keyed on a mode switch), so the film keeps its exact shaders.

const H = L.house;
export const LF_CELL = 24;
const GX0 = H.x0 - 48, GZ0 = H.z1 - 48;
const NX = Math.ceil((H.x1 - H.x0 + 96) / LF_CELL);
const NZ = Math.ceil((H.z0 - H.z1 + 96) / LF_CELL);
export const LF_MAX = 512;
const f = (x) => x.toFixed(5);

export const LF = {
  on: false,
  materials: new Set(),
  u: {
    cgLFGrid: { value: null },
    cgLFData: { value: null },
    cgLFGridP: { value: new THREE.Vector4(GX0, GZ0, 1 / LF_CELL, NX) },
    cgLFK: { value: 1 }, // overall gain (0 switches the field off)
    cgGoboK: { value: new THREE.Vector4(0, 0, 0, 0) }, // iron's strength, stained glass, clouds, the clock
    cgToL: { value: SUN_DEFAULT.clone().negate() }, // the way to the key light (the sun by day, the moon by night): it moves
    cgEnvB: { value: null },
    cgEnvMix: { value: 0 },
  },
};

// ---- GLSL ---------------------------------------------------------------------------
const HEAD = /* glsl */ `
  uniform highp sampler2D cgLFGrid;
  uniform highp sampler2D cgLFData;
  uniform vec4 cgLFGridP;
  uniform float cgLFK;
  uniform vec4 cgGoboK;
  uniform vec3 cgToL;
  #define CG_NZ ${NZ}
  #define CG_WRAP 0.3
  // one light of the field: soft window to zero at its radius, a soft core
  // (no hot spot under a lantern), a little wrap round thin leaves
  void cgLFLight( float fi, vec3 P, vec3 N, inout vec3 diff, inout vec3 spC, inout vec3 spD ) {
    if ( fi < 0.0 ) return;
    int i = int( fi );
    vec4 lp = texelFetch( cgLFData, ivec2( i, 0 ), 0 );
    vec3 Lv = lp.xyz - P;
    float d2 = dot( Lv, Lv );
    float r2 = lp.w * lp.w;
    if ( d2 >= r2 ) return;
    vec4 lc = texelFetch( cgLFData, ivec2( i, 1 ), 0 );
    vec3 Ld = Lv * inversesqrt( max( d2, 1e-4 ) );
    float w = 1.0 - d2 / r2;
    float att = w * w / ( 1.0 + d2 * lc.w );
    float ndl = dot( N, Ld );
    vec3 E = lc.rgb * att;
    diff += E * max( ( ndl + CG_WRAP ) / ( 1.0 + CG_WRAP ), 0.0 );
    // (the specular sum: lamps in front of the surface, faded in past its horizon)
    float nl = smoothstep( 0.0, 0.2, ndl );
    spC += E * nl;
    spD += Ld * ( dot( E, vec3( 0.3, 0.59, 0.11 ) ) * nl );
  }
  // the vault's iron between a point and the light (1 = clear)
  float cgArch( float x ) { float k = ( clamp( x, ${f(H.x0)}, ${f(H.x1)} ) - ${f((H.x0 + H.x1) / 2)} ) / ${f((H.x1 - H.x0) / 2)}; return ${f(H.wall)} + ${f(H.ridge - H.wall)} * sqrt( max( 0.0, 1.0 - k * k ) ); }
  float cgBar( float d, float hw, float soft ) { return 1.0 - smoothstep( hw - soft, hw + soft, d ); }
  float cgH21( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
  float cgN21( vec2 p ) { vec2 i = floor( p ), u = fract( p ); u = u * u * ( 3.0 - 2.0 * u ); return mix( mix( cgH21( i ), cgH21( i + vec2( 1.0, 0.0 ) ), u.x ), mix( cgH21( i + vec2( 0.0, 1.0 ) ), cgH21( i + vec2( 1.0 ) ), u.x ), u.y ); }
  // a pane of the glazing: most are clear; about one in five is stained (ruby, amber, teal, violet)
  vec3 cgPane( vec2 id ) {
    float h = cgH21( id );
    if ( h > 0.23 ) return vec3( 1.0 );
    float c = cgH21( id + 17.3 );
    return c < 0.25 ? vec3( 1.0, 0.14, 0.17 ) : c < 0.5 ? vec3( 1.0, 0.58, 0.08 ) : c < 0.75 ? vec3( 0.06, 0.78, 0.7 ) : vec3( 0.56, 0.22, 0.95 );
  }
  // the key light's filter at a point: the vault's iron (shadow), the stained panes (colour),
  // and the clouds' soft shadows drifting over the house (by day)
  vec3 cgGobo( vec3 P ) {
    if ( cgGoboK.x <= 0.0 || P.x < ${f(H.x0)} || P.x > ${f(H.x1)} || P.z > ${f(H.z0)} || P.z < ${f(H.z1)} ) return vec3( 1.0 );
    vec3 D = cgToL;
    // (a key below the horizon lights nothing in here)
    if ( D.y < 0.04 ) return vec3( 1.0 );
    float yr = cgArch( P.x );
    if ( P.y >= yr ) return vec3( 1.0 );
    float s = ( yr - P.y ) / D.y;
    for ( int i = 0; i < 3; i ++ ) s = ( cgArch( P.x + D.x * s ) - P.y ) / D.y;
    vec3 R = P + D * s;
    float soft = 0.4 + s * 0.003;
    float sh = 0.0;
    vec3 pane = vec3( 1.0 );
    if ( R.x < ${f(H.x0 + 0.5)} || R.x > ${f(H.x1 - 0.5)} ) {
      // through a side wall (the west one while the sun is in the west, the east one in the morning):
      // mullions, rails, the stone plinth
      bool east = R.x > ${f((H.x0 + H.x1) / 2)};
      float sw = east ? ( ${f(H.x1)} - P.x ) / D.x : ( P.x - ${f(H.x0)} ) / -D.x;
      vec3 W = P + D * sw;
      if ( W.y < 68.0 ) return vec3( 1.0 - cgGoboK.x );
      float dz = abs( mod( W.z - ${f(H.z0)} + 16.0, 32.0 ) - 16.0 );
      sh = cgBar( dz, 0.75, soft );
      float dy = min( min( abs( W.y - 160.0 ), abs( W.y - 250.0 ) ), abs( W.y - 68.0 ) );
      sh = max( sh, cgBar( dy, 1.2, soft ) );
      pane = cgPane( vec2( floor( ( W.z - ${f(H.z0)} ) / 32.0 ) + ( east ? 160.0 : 60.0 ), W.y < 160.0 ? 0.0 : W.y < 250.0 ? 1.0 : 2.0 ) );
    } else {
      // through the vault: an arched rib every bay, purlins along the arch
      float dz = abs( mod( R.z - ${f(H.z0)} + 47.5, 95.0 ) - 47.5 );
      sh = cgBar( dz, 4.4, soft );
      float px = ( R.x - ${f(H.x0)} ) / ${f((H.x1 - H.x0) / 22)};
      float dx = abs( fract( px + 0.5 ) - 0.5 ) * ${f((H.x1 - H.x0) / 22)};
      sh = max( sh, cgBar( dx, 1.6, soft ) * 0.9 );
      pane = cgPane( vec2( floor( px ), floor( ( R.z - ${f(H.z0)} ) / 95.0 ) ) );
    }
    // the iron columns down the beds
    float cw = abs( D.x ) / max( length( D.xz ), 1e-3 );
    if ( abs( D.x ) > 1e-3 ) for ( int c = 0; c < 2; c ++ ) {
      float cx = c == 0 ? -118.0 : 168.0;
      float sc = ( cx - P.x ) / D.x;
      if ( sc > 0.0 && P.y + D.y * sc < 295.0 ) {
        float zc = P.z + D.z * sc;
        float dz = abs( mod( zc - 150.0 + 75.0, 150.0 ) - 75.0 );
        if ( zc < 175.0 && zc > -775.0 ) sh = max( sh, cgBar( dz * cw, 3.7, soft ) );
      }
    }
    float lit = 1.0 - sh * cgGoboK.x;
    // coloured glass: the light that gets through a stained pane takes its colour (a little brighter,
    // as glass is bright against the dark house), softened at the pane's edge by the iron's shadow
    vec3 glass = mix( vec3( 1.0 ), pane * 2.0, cgGoboK.y * ( 1.0 - sh ) );
    // clouds: seen from the ground along the light, a slow noise a long way up
    float cl = 1.0;
    if ( cgGoboK.z > 0.0 ) {
      vec2 C = ( P + D * ( ( 900.0 - P.y ) / D.y ) ).xz * 0.0007 + vec2( 0.9, 0.35 ) * cgGoboK.w * 0.0045;
      float n = cgN21( C ) * 0.65 + cgN21( C * 2.3 + 7.1 ) * 0.35;
      cl = 1.0 - cgGoboK.z * 0.8 * smoothstep( 0.42, 0.7, n );
    }
    return glass * ( lit * cl );
  }
`;

// world position of the fragment, once (the grid, the cookie)
const BEGIN_WP = /* glsl */ `
IncidentLight directLight;
vec3 cgWP = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
`;

const FIELD = /* glsl */ `
#if defined( RE_Direct )
if ( cgLFK > 0.0 ) {
  ivec2 cgC = ivec2( floor( ( cgWP.xz - cgLFGridP.xy ) * cgLFGridP.z ) );
  if ( cgC.x >= 0 && cgC.y >= 0 && cgC.x < int( cgLFGridP.w ) && cgC.y < CG_NZ ) {
    vec3 cgN = ( vec4( geometryNormal, 0.0 ) * viewMatrix ).xyz;
    vec3 cgDiff = vec3( 0.0 ), cgSpC = vec3( 0.0 ), cgSpD = vec3( 0.0 );
    vec4 cgI = texelFetch( cgLFGrid, ivec2( cgC.x * 2, cgC.y ), 0 );
    cgLFLight( cgI.x, cgWP, cgN, cgDiff, cgSpC, cgSpD );
    cgLFLight( cgI.y, cgWP, cgN, cgDiff, cgSpC, cgSpD );
    cgLFLight( cgI.z, cgWP, cgN, cgDiff, cgSpC, cgSpD );
    cgLFLight( cgI.w, cgWP, cgN, cgDiff, cgSpC, cgSpD );
    #if CG_LF_PER > 4
    if ( cgI.w >= 0.0 ) {
      cgI = texelFetch( cgLFGrid, ivec2( cgC.x * 2 + 1, cgC.y ), 0 );
      cgLFLight( cgI.x, cgWP, cgN, cgDiff, cgSpC, cgSpD );
      cgLFLight( cgI.y, cgWP, cgN, cgDiff, cgSpC, cgSpD );
      cgLFLight( cgI.z, cgWP, cgN, cgDiff, cgSpC, cgSpD );
      cgLFLight( cgI.w, cgWP, cgN, cgDiff, cgSpC, cgSpD );
    }
    #endif
    #if defined( STANDARD )
      #define CG_DIFF diffuseContribution
    #else
      #define CG_DIFF diffuseColor
    #endif
    // a soft knee: right beside a lamp the light rolls off instead of burning out
    float cgM = max( cgDiff.r, max( cgDiff.g, cgDiff.b ) );
    if ( cgM > 1.6 ) { float cgK = ( 1.6 + ( cgM - 1.6 ) * 0.3 ) / cgM; cgDiff *= cgK; cgSpC *= cgK; }
    reflectedLight.directDiffuse += cgDiff * cgLFK * BRDF_Lambert( material.CG_DIFF );
    float cgSL = length( cgSpD );
    // (highlights from far lamps are sub-pixel: the specular pass is for the near garden)
    if ( cgSL > 1e-6 && dot( geometryPosition, geometryPosition ) < 30000.0 ) {
      // the specular part, from the irradiance-weighted mean direction of the
      // lamps (diffuse is per lamp, above). Lamps are broad soft sources, so
      // roughness is floored: no pin-point highlights (which would also
      // overflow half floats on mirror-glossy clearcoats)
      vec3 cgLd = ( viewMatrix * vec4( cgSpD / cgSL, 0.0 ) ).xyz;
      #if defined( STANDARD )
        // a lean GGX lobe plus the clearcoat's: F·D/(4·N·V) per unit of irradiance
        // arriving square-on (each lamp's N·L cancels against the BRDF's 1/N·L)
        vec3 cgH = normalize( cgLd + geometryViewDir );
        float cgVH = saturate( dot( geometryViewDir, cgH ) );
        float cgV4 = 0.25 / max( dot( geometryNormal, geometryViewDir ), 0.12 );
        float cgFw = pow( 1.0 - cgVH, 5.0 );
        float cgNH = saturate( dot( geometryNormal, cgH ) );
        float cgA = max( material.roughness, 0.32 ); cgA *= cgA; cgA *= cgA;
        float cgDn = cgNH * cgNH * ( cgA - 1.0 ) + 1.0;
        vec3 cgSp = cgSpC * ( material.specularColor + ( 1.0 - material.specularColor ) * cgFw ) * ( cgA / ( PI * cgDn * cgDn ) * cgV4 );
        #ifdef USE_CLEARCOAT
          float cgNHc = saturate( dot( geometryClearcoatNormal, cgH ) );
          float cgAc = max( material.clearcoatRoughness, 0.3 ); cgAc *= cgAc; cgAc *= cgAc;
          float cgDc = cgNHc * cgNHc * ( cgAc - 1.0 ) + 1.0;
          cgSp += cgSpC * ( ( 0.04 + 0.96 * cgFw ) * cgAc / ( PI * cgDc * cgDc ) * cgV4 * material.clearcoat );
        #endif
        reflectedLight.directSpecular += min( cgSp * cgLFK, vec3( 6.0 ) );
      #else
        // other lighting models: their own BRDF, diffuse already added
        IncidentLight cgL;
        cgL.direction = cgLd;
        cgL.color = cgSpC * cgLFK;
        cgL.visible = true;
        vec3 cgDC = material.CG_DIFF;
        material.CG_DIFF = vec3( 0.0 );
        RE_Direct( cgL, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
        material.CG_DIFF = cgDC;
      #endif
    }
    #undef CG_DIFF
  }
}
#endif
`;

// blend the two nearest maps of the time-of-day environment ramp
const ENV_HEAD = /* glsl */ `
  uniform sampler2D cgEnvB;
  uniform float cgEnvMix;
`;
const ENV_SAMPLE = /* glsl */ `
  vec4 cgEnv( vec3 dir, float rough ) {
    vec4 a = textureCubeUV( envMap, dir, rough );
    if ( cgEnvMix > 0.002 ) a = mix( a, textureCubeUV( cgEnvB, dir, rough ), cgEnvMix );
    return a;
  }
`;

// The glazing itself: the same panes that tint the light (cgPane, above) are stained where they
// are seen, so the sun's shafts through the vault, drawn from the sky behind the glass, are coloured too.
const STAIN_FN = /* glsl */ `
  // which pane a point of the glass belongs to (the lattice cgGobo reads), and its tint (1 = clear)
  vec3 cgGlassTint( vec3 W ) {
    vec2 id;
    if ( abs( W.x - ${f(H.x0)} ) < 2.0 ) id = vec2( floor( ( W.z - ${f(H.z0)} ) / 32.0 ) + 60.0, W.y < 160.0 ? 0.0 : W.y < 250.0 ? 1.0 : 2.0 );
    else if ( abs( W.x - ${f(H.x1)} ) < 2.0 ) id = vec2( floor( ( W.z - ${f(H.z0)} ) / 32.0 ) + 160.0, W.y < 160.0 ? 0.0 : W.y < 250.0 ? 1.0 : 2.0 );
    else if ( W.x > ${f(H.x0)} && W.x < ${f(H.x1)} && W.z < ${f(H.z0)} && W.z > ${f(H.z1 + 0.5)} && abs( W.y - cgArch( W.x ) ) < 4.0 ) id = vec2( floor( ( W.x - ${f(H.x0)} ) / ${f((H.x1 - H.x0) / 22)} ), floor( ( W.z - ${f(H.z0)} ) / 95.0 ) );
    else return vec3( 1.0 );
    return cgPane( id );
  }
`;
// Rain on the glass: beads and running drops (with trails) on the panes, in the glass's own plane
// (u along the house, v downhill: down the walls, outward from the ridge on the vault). They bend the
// pane's normal, turn it glossy and a little opaque, so the lamps and the lightning glint in each one.
const RAIN_FN = /* glsl */ `
  uniform float uRainG, uWTG, uPrevOn, uFrostG, uFogG;
  uniform sampler2D tPrev;
  uniform vec2 uScreen;
  // each returns (mask, slope): the slope is the drop's dome, outward from its centre, 0 at the middle and 1 at the rim
  vec3 cgBeads( vec2 uv, float rain ) {
    vec2 p = uv / 6.0;
    vec2 id = floor( p );
    vec2 f = fract( p ) - 0.5;
    float h = cgH21( id + 3.7 );
    vec2 off = ( vec2( cgH21( id ), cgH21( id + 9.1 ) ) - 0.5 ) * 0.5;
    float r = 0.07 + 0.2 * cgH21( id + 5.5 );
    vec2 q = ( f - off ) / r;
    float d = length( q );
    float m = step( h, 0.62 * rain ) * ( 1.0 - smoothstep( 0.86, 1.0, d ) );
    return vec3( m, q * m );
  }
  vec3 cgRun( vec2 uv, float t, float rain ) {
    vec2 p = vec2( uv.x / 9.0, uv.y / 14.0 );
    vec2 id = floor( p );
    float h = cgH21( id + 11.3 );
    float speed = 0.04 + 0.05 * cgH21( id + 2.2 );
    float ph = fract( t * speed + cgH21( id + 4.4 ) );
    float cu = ( cgH21( id + 8.8 ) - 0.5 ) * 0.45 + sin( ph * 14.0 + h * 40.0 ) * 0.025;
    vec2 f = fract( p );
    vec2 dp = vec2( ( f.x - 0.5 - cu ) * 9.0, ( f.y - ph ) * 14.0 );
    float on = step( h, 0.42 * rain );
    vec2 q = dp * vec2( 1.0, 0.8 ) / 1.25;
    float d = length( q );
    float drop = on * ( 1.0 - smoothstep( 0.86, 1.0, d ) );
    float trail = on * ( 1.0 - smoothstep( 0.0, 0.55, abs( dp.x ) ) ) * step( dp.y, 0.0 ) * smoothstep( -9.0, 0.0, dp.y ) * 0.5;
    return drop >= trail ? vec3( drop, q * drop ) : vec3( trail, 0.0, 0.0 );
  }
  vec3 cgDrops( vec2 uv ) {
    vec3 a = cgRun( uv, uWTG, uRainG );
    // (in fog the panes bead with dew: many small drops, no runs)
    #ifndef CG_RAIN_LITE
    vec3 b = cgBeads( uv, uRainG );
    if ( b.x > a.x ) a = b;
    #endif
    if ( uFogG > 0.002 ) { vec3 b = cgBeads( uv * 2.6 + 17.0, 0.7 * uFogG ); if ( b.x > a.x ) a = b; }
    return a;
  }
`;
const RAIN_NORMAL = /* glsl */ `
  float cgDm = 0.0;
  vec2 cgRO = vec2( 0.0 );
  float cgEdge = 0.0;
  if ( uRainG > 0.002 || uFogG > 0.002 ) {
    vec3 cgGW = ( ( vec4( -vViewPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
    vec3 cgNW = normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
    vec2 cgUV; vec3 cgTv;
    if ( abs( cgNW.y ) < 0.6 ) { cgUV = vec2( cgGW.z, -cgGW.y ); cgTv = vec3( 0.0, -1.0, 0.0 ); }
    else { float sx = cgGW.x < ${f((H.x0 + H.x1) / 2)} ? -1.0 : 1.0; cgUV = vec2( cgGW.z, abs( cgGW.x - ${f((H.x0 + H.x1) / 2)} ) ); cgTv = normalize( vec3( sx, -0.5, 0.0 ) ); }
    vec3 dr = cgDrops( cgUV );
    vec3 tu = ( viewMatrix * vec4( 0.0, 0.0, 1.0, 0.0 ) ).xyz;
    vec3 tv = ( viewMatrix * vec4( cgTv, 0.0 ) ).xyz;
    vec3 cgP = ( tu * dr.y + tv * dr.z ) * 0.95; // the dome's tilt at this point, in view space (x right, y up)
    normal = normalize( normal + cgP );
    cgDm = dr.x;
    cgRO = cgP.xy;
    cgEdge = smoothstep( 0.5, 1.0, length( dr.yz ) );
  }
`;
// Frost, in a hard winter's snow: it grows in from the edges of each pane and its corners, in veined crystals, whitening and
// clouding the glass (so the garden beyond goes soft and pale there), and creeping farther up with the cover.
const FROST_APPLY = /* glsl */ `
  if ( uFrostG > 0.01 ) {
    vec3 cgFN = normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
    vec2 fuv = abs( cgFN.y ) < 0.6 ? vec2( cgWP.z, -cgWP.y ) : vec2( cgWP.z, abs( cgWP.x - ${f((H.x0 + H.x1) / 2)} ) );
    vec2 fp = vec2( fuv.x / 32.0, fuv.y / 90.0 );
    vec2 fe = min( fract( fp ), 1.0 - fract( fp ) ) * vec2( 32.0, 90.0 );
    float edge = min( fe.x, fe.y );
    float cgFn = cgN21( fuv * 0.35 ) * 0.5 + cgN21( fuv * 1.3 + 7.0 ) * 0.5;
    float ridge = 1.0 - abs( 2.0 * cgFn - 1.0 );
    float reach = mix( 0.8, 2.6, uFrostG ) + ridge * 3.2 * uFrostG;
    float frost = ( 1.0 - smoothstep( 0.4 * reach, reach, edge + cgFn * 3.2 ) ) * ( 0.55 + 0.45 * ridge );
    frost = clamp( frost * ( 0.35 + 0.8 * uFrostG ), 0.0, 1.0 );
    outgoingLight = mix( outgoingLight, vec3( 0.55, 0.63, 0.72 ) + outgoingLight * 0.6, frost * 0.8 );
    diffuseColor.a = mix( diffuseColor.a, 0.85, frost );
  }
`;
const STAIN_APPLY = /* glsl */ `
  {
    vec3 cgT = cgGlassTint( cgWP );
    float cgSt = ( 1.0 - min( min( cgT.r, cgT.g ), cgT.b ) ) * cgGoboK.y;
    outgoingLight *= mix( vec3( 1.0 ), cgT * 2.0, cgSt );
    diffuseColor.a = mix( diffuseColor.a, 0.5, cgSt );
    // raindrops: a lens. Each shows the last frame bent by the drop's slope (an inverted, wide view of
    // what lies behind the pane: the more the surface tilts, the farther the sample is taken from), with
    // the pane's own glints on top and a darker meniscus at the edge
    if ( cgDm > 0.0 ) {
      vec3 cgSpec = totalSpecular;
      if ( uPrevOn > 0.5 ) {
        vec2 cgS = gl_FragCoord.xy / uScreen;
        float cgDist = max( length( vViewPosition ), 25.0 );
        vec3 cgR = texture2D( tPrev, clamp( cgS - cgRO * ( 2.6 / cgDist ), 0.003, 0.997 ) ).rgb;
        outgoingLight = mix( outgoingLight - cgSpec, cgR * 1.15, cgDm * 0.9 ) + cgSpec;
        diffuseColor.a = mix( diffuseColor.a, 0.96, cgDm );
      } else {
        diffuseColor.a = mix( diffuseColor.a, 0.8, cgDm );
      }
      outgoingLight *= 1.0 - 0.5 * cgEdge * cgDm; // (a darker meniscus: the drops read as beads of water)
    }
  }
`;
function stain(sh, per) {
  let fs = sh.fragmentShader;
  if (!fs.includes('cgWP') || !fs.includes('#include <opaque_fragment>')) return;
  Object.assign(sh.uniforms, { uRainG: WEATHER.uRain, uWTG: WEATHER.uWT, tPrev: REFRACT.tPrev, uPrevOn: REFRACT.uPrevOn, uScreen: REFRACT.uScreen, uFrostG: WEATHER.uCover, uFogG: WEATHER.uFog });
  if (per <= 4) sh.defines = { ...(sh.defines || {}), CG_RAIN_LITE: '' };
  sh.fragmentShader = fs
    .replace('void main() {', STAIN_FN + RAIN_FN + '\nvoid main() {')
    .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + RAIN_NORMAL)
    .replace('#include <lights_physical_fragment>', 'roughnessFactor = mix( roughnessFactor, 0.04, cgDm );\n#include <lights_physical_fragment>')
    .replace('#include <opaque_fragment>', STAIN_APPLY + FROST_APPLY + '\n#include <opaque_fragment>');
}

function inject(sh, per) {
  Object.assign(sh.uniforms, LF.u);
  sh.defines = { ...(sh.defines || {}), CG_LF_PER: per };
  let fs = sh.fragmentShader;
  if (!fs.includes('#include <lights_fragment_begin>')) return; // unlit
  const begin = THREE.ShaderChunk.lights_fragment_begin
    .replace('IncidentLight directLight;', BEGIN_WP)
    .replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight );\n\t\tdirectLight.color *= cgGobo( cgWP );');
  fs = fs
    .replace('#include <common>', '#include <common>\n' + HEAD)
    .replace('#include <lights_fragment_begin>', begin)
    .replace('#include <lights_fragment_end>', FIELD + '\n#include <lights_fragment_end>');
  if (fs.includes('#include <envmap_physical_pars_fragment>')) {
    const env = THREE.ShaderChunk.envmap_physical_pars_fragment;
    const k = env.indexOf('vec3 getIBLIrradiance');
    const patched = env.slice(0, k) + ENV_SAMPLE + env.slice(k).replaceAll('textureCubeUV( envMap, ', 'cgEnv( ');
    fs = fs.replace('#include <envmap_physical_pars_fragment>', ENV_HEAD + patched);
  }
  sh.fragmentShader = fs;
}

const own = (m, k) => (Object.prototype.hasOwnProperty.call(m, k) ? m[k] : null);
const LIT = (m) => m && (m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial || m.isMeshToonMaterial);

// Patch a lit material in place: unchanged while LF.on is false (same source,
// same program key), the light field and the cookie while it is true.
export function lightFieldMaterial(m, per = 8) {
  if (!LIT(m) || LF.materials.has(m) || m.userData.noLightField) return m;
  const prev = own(m, 'onBeforeCompile');
  const key = own(m, 'customProgramCacheKey');
  const prevSrc = (prev || m.onBeforeCompile).toString();
  const wrapped = function (sh, r) {
    if (prev) prev.call(this, sh, r);
    if (LF.on) { inject(sh, per); if (m.userData.stained) stain(sh, per); }
  };
  if (prev?.sway) wrapped.sway = prev.sway; // (wind.js recognises its own patch)
  m.onBeforeCompile = wrapped;
  m.customProgramCacheKey = function () {
    return (key ? key.call(this) : prevSrc) + (LF.on ? '|lf' + per : '');
  };
  LF.materials.add(m);
  return m;
}

// every lit material under these roots (and loose materials)
export function lightFieldAll(roots, extra = [], per = 8) {
  const seen = new Set();
  const add = (m) => { if (m && !seen.has(m)) { seen.add(m); lightFieldMaterial(m, per); } };
  for (const r of roots) r?.traverse?.((o) => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(add); });
  extra.forEach(add);
}

// switch the field in or out: every patched material re-keys its program
// (both variants stay cached, so switching is cheap after the first time)
export function setLightField(on) {
  if (LF.on === on) return;
  LF.on = on;
  for (const m of LF.materials) m.needsUpdate = true;
}

// ---- the CPU side: sources, packing, the column lists --------------------------------------------
// A source: { pos: Vector3 (live), radius, core, color: Color (linear, × intensity), k (0..1 fade) }
export class LightField {
  constructor(quality) {
    this.per = quality.tier === 'low' ? 4 : 8;
    this.data = new Float32Array(LF_MAX * 2 * 4);
    this.dataTex = new THREE.DataTexture(this.data, LF_MAX, 2, THREE.RGBAFormat, THREE.FloatType);
    this.grid = new Float32Array(NX * 2 * NZ * 4).fill(-1);
    this.gridTex = new THREE.DataTexture(this.grid, NX * 2, NZ, THREE.RGBAFormat, THREE.FloatType);
    for (const t of [this.dataTex, this.gridTex]) {
      t.magFilter = t.minFilter = THREE.NearestFilter;
      t.generateMipmaps = false;
      t.needsUpdate = true;
    }
    LF.u.cgLFData.value = this.dataTex;
    LF.u.cgLFGrid.value = this.gridTex;
    this.sources = [];
    this._w = new Float32Array(NX * NZ * this.per);
    this._n = new Uint8Array(NX * NZ);
    this.count = 0;
  }

  add(src) { this.sources.push(src); return src; }
  remove(src) { const i = this.sources.indexOf(src); if (i >= 0) this.sources.splice(i, 1); }

  // pack the live sources (strongest near the camera first when over the cap)
  update(camPos) {
    const list = [];
    for (const s of this.sources) {
      const k = s.k ?? 1;
      const lum = (s.color.r * 0.3 + s.color.g * 0.59 + s.color.b * 0.11) * k;
      if (lum < 0.004 || s.radius <= 0) continue;
      s._lum = lum;
      list.push(s);
    }
    if (list.length > LF_MAX) {
      for (const s of list) {
        const d = Math.max(s.radius * 0.5, s.pos.distanceTo(camPos) - s.radius);
        s._imp = (s._lum * s.radius * s.radius) / (d * d);
      }
      list.sort((a, b) => b._imp - a._imp);
      list.length = LF_MAX;
    }
    const D = this.data, per = this.per, W = this._w, N = this._n, G = this.grid;
    N.fill(0);
    G.fill(-1);
    list.forEach((s, i) => {
      const k = s.k ?? 1;
      const o = i * 4, o2 = (LF_MAX + i) * 4;
      D[o] = s.pos.x; D[o + 1] = s.pos.y; D[o + 2] = s.pos.z; D[o + 3] = s.radius;
      D[o2] = s.color.r * k; D[o2 + 1] = s.color.g * k; D[o2 + 2] = s.color.b * k; D[o2 + 3] = 1 / (s.core * s.core);
      // the columns its sphere reaches (strongest first when a column is full)
      const r = s.radius, x = s.pos.x - GX0, z = s.pos.z - GZ0;
      const i0 = Math.max(0, Math.floor((x - r) / LF_CELL)), i1 = Math.min(NX - 1, Math.floor((x + r) / LF_CELL));
      const j0 = Math.max(0, Math.floor((z - r) / LF_CELL)), j1 = Math.min(NZ - 1, Math.floor((z + r) / LF_CELL));
      for (let j = j0; j <= j1; j++) {
        const dz = Math.max(0, Math.abs(z - (j + 0.5) * LF_CELL) - LF_CELL / 2);
        for (let ii = i0; ii <= i1; ii++) {
          const dx = Math.max(0, Math.abs(x - (ii + 0.5) * LF_CELL) - LF_CELL / 2);
          const dd = dx * dx + dz * dz;
          if (dd >= r * r) continue;
          const q = 1 - dd / (r * r);
          const w = s._lum * q * q;
          const c = j * NX + ii, n = N[c];
          const go = (j * NX * 2 + ii * 2) * 4;
          if (n < per) { G[go + n] = i; W[c * per + n] = w; N[c] = n + 1; continue; }
          // full: replace the weakest if this one is stronger
          let mi = 0;
          for (let t = 1; t < per; t++) if (W[c * per + t] < W[c * per + mi]) mi = t;
          if (w > W[c * per + mi]) { G[go + mi] = i; W[c * per + mi] = w; }
        }
      }
    });
    // (unused slots stay -1; a full first half is followed by the second)
    this.count = list.length;
    this.dataTex.needsUpdate = true;
    this.gridTex.needsUpdate = true;
  }
}
