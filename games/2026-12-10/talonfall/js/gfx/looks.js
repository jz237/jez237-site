// Talonfall 2026 graphics: one hand-tuned "look" per region (materials, water, sky, weather, grading, scenery).
// Everything here is presentation only: the sim never reads it.

const D = {
  // terrain layer colours (sRGB hex)
  shore: '#b9a27a', low: '#4e7c3e', mid: '#769e4f', high: '#c7b88c', cliff: '#7d7466',
  // pattern weights 0..1
  strata: 0, fields: 0, hex: 0, cracks: 0, snow: 0, urban: 0, wet: 0, sparkle: 0, moss: 0,
  snowLine: 0.6, crackColor: '#ff5a14', rough: 0.9,
  // water
  wShallow: '#3fb7b0', wDeep: '#10495c', wFoam: '#ffffff',
  foam: 0.6, lava: 0, floes: 0, cloudsea: 0, wRough: 0.07, wOpacity: 0.92, wScale: 1, wFlow: 0.5, glint: 1,
  // sky and light
  sunElev: null, ambient: 1, fogDensity: 0.0032, skyTop: null, skyHor: null,
  cloudLow: 0.3, cloudHigh: 0.25, cloudColor: '#ffffff', cloudShadow: 0.45,
  // weather 0..1
  rain: 0, snowfall: 0, ash: 0, embers: 0, dust: 0, mist: 0, lightning: 0, aurora: 0, eclipse: 0, beams: 0,
  // grading
  exposure: 1.0, contrast: 1.14, saturation: 1.08, tint: [1, 1, 1], bloom: 0.75, haze: 0, vignette: 0.3,
  // scenery
  props: [],
};

const P = (type, density, color, o = {}) => ({ type, density, color, color2: o.color2 || color, scale: o.scale || [0.8, 1.3], rel: o.rel || [0.12, 9], slope: o.slope ?? 0.45, river: o.river ?? 3.2 });

export const LOOKS = [
  null,
  { // 1 Veridian Basin: emerald rice terraces, morning
    ...D, shore: '#8d8a5a', low: '#3f7d34', mid: '#6fae45', high: '#5d8a44', cliff: '#6e6a52',
    fields: 0.95, moss: 0.5, wet: 0.2, wShallow: '#4fd0c0', wDeep: '#0e5560', foam: 0.5, wFlow: 0.7,
    cloudLow: 0.3, cloudHigh: 0.2, mist: 0.12, exposure: 0.78, saturation: 1.04, bloom: 0.7,
    props: [P('palm', 1.1, '#2f7a34', { color2: '#5aa83e', scale: [0.8, 1.25], rel: [0.15, 2.4] }), P('broadleaf', 1.3, '#2c6b30', { color2: '#4f9438', rel: [0.5, 9] }), P('hut', 0.22, '#c9b48a', { color2: '#8a4a32', rel: [0.2, 2.2], slope: 0.2 }), P('rock', 0.3, '#8b8670')],
  },
  { // 2 Ochre Gorge: red mesa canyon, noon
    ...D, shore: '#c79a62', low: '#a6512c', mid: '#cc6e39', high: '#e6b173', cliff: '#8f3f22',
    strata: 1, rough: 0.95, wShallow: '#b0895a', wDeep: '#5a3d24', foam: 0.9, wRough: 0.25, wOpacity: 0.97, wFlow: 1.6, glint: 0.5,
    cloudLow: 0.06, cloudHigh: 0.08, dust: 0.5, haze: 0.55, exposure: 0.64, contrast: 1.12, saturation: 0.96, tint: [1.0, 0.99, 0.97], bloom: 0.7,
    props: [P('spire', 0.5, '#b55a30', { color2: '#d98a4c', scale: [0.8, 1.8], rel: [0.4, 9], slope: 0.7 }), P('cactus', 0.9, '#5d8a45', { rel: [0.2, 4] }), P('rock', 1.0, '#b3643a', { color2: '#8f4526' }), P('scrub', 1.2, '#8f8a4a', { rel: [0.1, 5] })],
  },
  { // 3 Brine Reach: salt pans and sea wall, golden afternoon
    ...D, shore: '#e6d9c2', low: '#d99a9a', mid: '#efe6d6', high: '#7f9a94', cliff: '#6c7c78',
    hex: 0.9, fields: 0.9, sparkle: 0.5, rough: 0.7, wShallow: '#2aa39f', wDeep: '#0a3f58', foam: 0.9, wScale: 1.3, wFlow: 0.25, glint: 1.0,
    cloudLow: 0.22, cloudHigh: 0.28, cloudColor: '#ffe3c4', mist: 0.3, exposure: 0.62, contrast: 1.18, saturation: 1.15, tint: [1.03, 0.99, 0.95], bloom: 0.8,
    props: [P('saltmound', 0.8, '#f6f1e6', { color2: '#e7d4cc', rel: [0.1, 1.6], slope: 0.25 }), P('hut', 0.3, '#d8d0c2', { color2: '#3d6a78', rel: [0.2, 2], slope: 0.2 }), P('pylon', 0.25, '#6a6f72', { rel: [0.2, 3] }), P('rock', 0.35, '#9aa6a0')],
  },
  { // 4 Monsoon Fen: flooded delta in a storm
    ...D, shore: '#3e4a36', low: '#2f5238', mid: '#497048', high: '#6c7c66', cliff: '#4a5448',
    fields: 0.8, wet: 1, moss: 0.7, rough: 0.6, wShallow: '#4a7f76', wDeep: '#173a38', foam: 0.35, wRough: 0.12, wFlow: 0.9,
    cloudLow: 0.6, cloudHigh: 0.75, cloudColor: '#8da3a1', cloudShadow: 0.25, rain: 1, lightning: 0.8, mist: 0.5, fogDensity: 0.0048,
    exposure: 1.12, contrast: 1.1, saturation: 0.92, tint: [0.92, 1.0, 1.02], bloom: 0.8, vignette: 0.4,
    props: [P('mangrove', 1.6, '#254a2e', { color2: '#3d6b3c', rel: [0.05, 2.2] }), P('reeds', 1.8, '#5b7a44', { rel: [0.02, 0.8], river: 0.5 }), P('stilt', 0.3, '#6a5a44', { color2: '#3a4a40', rel: [0.05, 1.5], slope: 0.2 }), P('broadleaf', 0.6, '#2b5532', { rel: [0.6, 9] })],
  },
  { // 5 Cinder Yards: smelter rail corridor at amber dusk
    ...D, shore: '#2c2523', low: '#352d2c', mid: '#57423a', high: '#87573f', cliff: '#2a2423',
    urban: 0.75, cracks: 0.25, crackColor: '#ff6a1c', rough: 0.85, wShallow: '#7a3c22', wDeep: '#2a1410', foam: 0.2, wRough: 0.2, wOpacity: 0.98, glint: 0.7,
    cloudLow: 0.35, cloudHigh: 0.3, cloudColor: '#d69772', cloudShadow: 0.3, ash: 0.7, embers: 0.9, haze: 0.35, fogDensity: 0.0044,
    exposure: 1.45, contrast: 1.12, saturation: 1.05, tint: [1.02, 0.98, 0.94], bloom: 1.05, vignette: 0.42,
    props: [P('stack', 0.3, '#4a3c36', { color2: '#ff7a2a', scale: [0.9, 1.5], rel: [0.2, 4], slope: 0.25 }), P('tank', 0.5, '#6a4a3a', { color2: '#8a3d24', rel: [0.15, 3], slope: 0.2 }), P('shed', 0.6, '#4d4340', { color2: '#7a5038', rel: [0.15, 3], slope: 0.2 }), P('slag', 1.2, '#2b2524', { color2: '#3d3230' })],
  },
  { // 6 Frostpass: alpine blue hour
    ...D, shore: '#8ea0ab', low: '#55676f', mid: '#b9cbd8', high: '#eef5fa', cliff: '#4d5a66',
    snow: 1, snowLine: 0.28, sparkle: 0.9, strata: 0.3, rough: 0.8, wShallow: '#6fb0c8', wDeep: '#1d4a66', foam: 0.7, floes: 0.35, wFlow: 0.8,
    cloudLow: 0.35, cloudHigh: 0.4, cloudColor: '#e3effa', snowfall: 0.8, mist: 0.25, fogDensity: 0.005,
    exposure: 0.68, saturation: 0.98, tint: [0.93, 0.98, 1.08], bloom: 0.85,
    props: [P('conifer', 2.4, '#24453a', { color2: '#e9f3fa', scale: [0.8, 1.5], rel: [0.15, 4.5] }), P('rock', 0.8, '#5c6872', { color2: '#dfeaf2' }), P('cabin', 0.18, '#5a4636', { color2: '#eaf2f8', rel: [0.2, 3], slope: 0.2 })],
  },
  { // 7 Azure Shoals: coral atolls at tropical noon
    ...D, shore: '#e2d09a', low: '#d9c690', mid: '#48995a', high: '#2f7344', cliff: '#c9b88a',
    moss: 0.4, sparkle: 0.25, rough: 0.85, wShallow: '#1fc4bc', wDeep: '#08508c', foam: 0.7, wRough: 0.05, wOpacity: 0.86, wScale: 1.2, wFlow: 0.3, glint: 0.8,
    cloudLow: 0.18, cloudHigh: 0.2, exposure: 0.6, saturation: 1.22, bloom: 0.85,
    props: [P('palm', 1.8, '#2f8a3c', { color2: '#66b84a', rel: [0.15, 3] }), P('broadleaf', 0.9, '#2a7a3c', { rel: [0.8, 9] }), P('coral', 1.2, '#ff8a70', { color2: '#ffd070', rel: [-0.9, -0.15], river: 0 }), P('hut', 0.2, '#e6d6b0', { color2: '#2a7fb0', rel: [0.2, 2], slope: 0.2 })],
  },
  { // 8 Brimstone Shelf: obsidian and lava at volcanic twilight
    ...D, shore: '#3a2420', low: '#221d20', mid: '#3d3336', high: '#62483f', cliff: '#17131a',
    cracks: 1, crackColor: '#ff4a0c', strata: 0.35, rough: 0.55, sparkle: 0.3, wShallow: '#ff8a1a', wDeep: '#c22a04', lava: 1, foam: 0, wRough: 0.6, wOpacity: 1, wFlow: 0.35, glint: 0,
    cloudLow: 0.3, cloudHigh: 0.35, cloudColor: '#6a4038', cloudShadow: 0.2, ash: 1, embers: 1, haze: 0.9, fogDensity: 0.0044,
    ambient: 1.25, exposure: 1.35, contrast: 1.12, saturation: 1.1, tint: [1.08, 0.93, 0.86], bloom: 1.35, vignette: 0.45,
    props: [P('crystal', 1.1, '#1b1620', { color2: '#6a3aa0', scale: [0.7, 1.7], rel: [0.2, 9], slope: 0.7 }), P('spire', 0.5, '#241c20', { color2: '#3a2a2a', scale: [0.9, 1.8], rel: [0.4, 9], slope: 0.7 }), P('vent', 0.35, '#2a2022', { color2: '#ff5a14', rel: [0.15, 3], slope: 0.3 }), P('slag', 1.0, '#1c181c', { color2: '#2e2428' })],
  },
  { // 9 Tidal Spire: drowned megacity in silver-teal dawn mist
    ...D, shore: '#7f8c8a', low: '#687778', mid: '#919b96', high: '#c7c4b5', cliff: '#56636a',
    urban: 1, moss: 0.6, wet: 0.5, rough: 0.7, wShallow: '#5aa8a8', wDeep: '#153f4c', foam: 0.5, wRough: 0.05, wScale: 0.8, wFlow: 0.15, glint: 1.5,
    cloudLow: 0.45, cloudHigh: 0.3, cloudColor: '#dcebe8', mist: 0.9, fogDensity: 0.0044,
    exposure: 0.82, contrast: 1.18, saturation: 1.0, tint: [0.97, 1.01, 1.02], bloom: 0.9,
    props: [P('tower', 1.3, '#8f9a98', { color2: '#ffe9b0', scale: [0.8, 1.7], rel: [-0.6, 9], slope: 0.6, river: 1.5 }), P('ruin', 1.2, '#7b8684', { color2: '#4a6a5a', rel: [-0.3, 9], river: 1.0 }), P('broadleaf', 0.7, '#3d6a4a', { rel: [0.3, 9] })],
  },
  { // 10 Mirage Basin: blinding alkali flats
    ...D, shore: '#b9ab8c', low: '#cfc5ad', mid: '#e6dfcc', high: '#b5a583', cliff: '#9a8a6c',
    hex: 1, sparkle: 0.7, rough: 0.62, wShallow: '#9fd0d0', wDeep: '#4f8f96', foam: 0.3, wRough: 0.04, wFlow: 0.1, glint: 1.0,
    cloudLow: 0.05, cloudHigh: 0.1, dust: 0.7, haze: 1, exposure: 0.44, contrast: 1.08, saturation: 1.0, tint: [1.03, 1.01, 0.95], bloom: 1.0,
    props: [P('dish', 0.3, '#e8e4d8', { color2: '#7a8086', scale: [0.8, 1.3], rel: [0.1, 2], slope: 0.2 }), P('saltmound', 0.9, '#f4efe2', { color2: '#d9cfb8', rel: [0.05, 1.5], slope: 0.25 }), P('scrub', 0.5, '#a39a72'), P('rock', 0.4, '#bfb294')],
  },
  { // 11 Canopy Gorge: giant redwoods in dappled golden hour
    ...D, shore: '#6a5a3c', low: '#2f4f28', mid: '#55472e', high: '#825236', cliff: '#4a3a2a',
    moss: 1, strata: 0.3, wet: 0.2, wShallow: '#4fb5a0', wDeep: '#0f4a48', foam: 1, wFlow: 2.2, wRough: 0.12, glint: 1.2,
    cloudLow: 0.2, cloudHigh: 0.15, cloudColor: '#ffe8c2', beams: 1, mist: 0.3, exposure: 1.3, saturation: 1.14, tint: [1.06, 1.0, 0.9], bloom: 0.95,
    props: [P('redwood', 3.0, '#27492a', { color2: '#7a3f28', scale: [0.9, 1.7], rel: [0.2, 9], slope: 0.6 }), P('fern', 2.0, '#4a8a3a', { rel: [0.1, 9] }), P('rock', 0.6, '#5c5244', { color2: '#3d5a34' }), P('cabin', 0.12, '#6a4a30', { color2: '#3a2a20', rel: [0.2, 3], slope: 0.2 })],
  },
  { // 12 Stratus Span: cloud sea at copper-violet sunset
    ...D, shore: '#c9a9a8', low: '#7d738a', mid: '#a89ba8', high: '#d9c4bc', cliff: '#5c5470',
    strata: 0.5, snow: 0.25, snowLine: 0.75, rough: 0.8, wShallow: '#ffd9c4', wDeep: '#c88aa0', cloudsea: 1, foam: 0, wRough: 1, wOpacity: 1, wScale: 0.7, wFlow: 0.2, glint: 0,
    cloudLow: 0.85, cloudHigh: 0.5, cloudColor: '#ffd2bd', cloudShadow: 0.35, mist: 0.3, fogDensity: 0.004,
    exposure: 1.05, saturation: 1.15, tint: [1.07, 0.96, 0.98], bloom: 1.1,
    props: [P('turbine', 0.3, '#e8e2e0', { color2: '#b0a8b4', scale: [0.9, 1.4], rel: [0.3, 9], slope: 0.4 }), P('spire', 0.6, '#6a607a', { color2: '#a89ba8', scale: [0.9, 2.0], rel: [0.3, 9], slope: 0.7 }), P('pylon', 0.4, '#8a8496', { rel: [0.2, 9] })],
  },
  { // 13 Iron Scar: strip mine in a crimson storm
    ...D, shore: '#3a2e2c', low: '#3d3330', mid: '#634d42', high: '#8c6954', cliff: '#2e2624',
    strata: 1, wet: 0.8, urban: 0.25, rough: 0.7, wShallow: '#6a5052', wDeep: '#241a1c', foam: 0.3, wRough: 0.15, wOpacity: 0.97, wFlow: 0.3, glint: 0.8,
    cloudLow: 0.55, cloudHigh: 0.7, cloudColor: '#a86b75', cloudShadow: 0.25, rain: 0.8, lightning: 1, mist: 0.3, fogDensity: 0.0046,
    exposure: 1.55, contrast: 1.12, saturation: 1.0, tint: [1.06, 0.94, 0.96], bloom: 1.0, vignette: 0.45,
    props: [P('floodlight', 0.35, '#3d3a3c', { color2: '#fff0c0', rel: [0.2, 9], slope: 0.3 }), P('shed', 0.5, '#4a3e3a', { color2: '#7a4a3a', rel: [0.15, 9], slope: 0.2 }), P('slag', 1.4, '#3a2f2c', { color2: '#5a4238' }), P('pylon', 0.3, '#4a4648')],
  },
  { // 14 Whiteout Bastion: polar ice under an aurora
    ...D, shore: '#a9c4d0', low: '#3f6078', mid: '#8fb0c4', high: '#e9f2f8', cliff: '#2b4a60',
    snow: 0.95, snowLine: 0.26, sparkle: 1, cracks: 0.14, crackColor: '#2ad8c0', rough: 0.4, wShallow: '#2f8fa8', wDeep: '#0c2f44', floes: 1, foam: 0.5, wRough: 0.04, wFlow: 0.15, glint: 1.4,
    cloudLow: 0.25, cloudHigh: 0.2, cloudColor: '#9de0d1', cloudShadow: 0.2, snowfall: 0.6, aurora: 1, fogDensity: 0.0048,
    ambient: 1.15, exposure: 0.8, saturation: 0.82, tint: [1.1, 0.94, 1.02], bloom: 1.0,
    props: [P('iceshard', 1.4, '#bfe8f6', { color2: '#5ad8e0', scale: [0.8, 1.9], rel: [0.15, 9], slope: 0.7 }), P('rock', 0.5, '#4a6a80', { color2: '#e6f5fb' }), P('cabin', 0.15, '#3a4a58', { color2: '#ffd890', rel: [0.2, 3], slope: 0.2 }), P('pylon', 0.25, '#5a7a8a')],
  },
  { // 15 Aurelia Core: bronze citadel under a solar eclipse
    ...D, shore: '#4a3e2c', low: '#3a3228', mid: '#8c7c62', high: '#d6c59c', cliff: '#2d261c',
    urban: 0.7, strata: 0.4, hex: 0.3, sparkle: 0.3, cracks: 0.18, crackColor: '#ffb030', rough: 0.55, wShallow: '#2f8f8a', wDeep: '#0f3438', foam: 0.3, wRough: 0.06, wFlow: 0.3, glint: 1.2,
    cloudLow: 0.25, cloudHigh: 0.3, cloudColor: '#e8c47a', cloudShadow: 0.3, eclipse: 1, embers: 0.4, dust: 0.3, haze: 0.3, fogDensity: 0.004,
    ambient: 1.1, exposure: 0.92, contrast: 1.18, saturation: 0.9, tint: [1.03, 0.99, 0.92], bloom: 1.0, vignette: 0.45,
    props: [P('obelisk', 0.8, '#b89a5a', { color2: '#ffd070', scale: [0.9, 1.8], rel: [0.2, 9], slope: 0.4 }), P('tower', 0.8, '#8c7a5a', { color2: '#ffd890', scale: [0.7, 1.3], rel: [0.2, 9], slope: 0.4 }), P('colonnade', 0.5, '#c9b88a', { color2: '#8c7a5a', rel: [0.2, 9], slope: 0.25 }), P('rock', 0.4, '#6a5c48')],
  },
];

export function lookOf(regionId) {
  const i = Math.max(1, Math.min(15, regionId | 0));
  return LOOKS[i];
}
