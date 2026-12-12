// Talonfall 2026 graphics: one hand-tuned "look" per region.
// v2.1: the whole corridor is a machine world of our own design. Every region is plated metal deck with its
// own alloy, light colour, canal fluid, weather and structures; what is left of the natural biome shows as
// frost, overgrowth, molten seams or standing water. Presentation only: the sim never reads this.

const D = {
  // plating colours (sRGB hex): low/mid = ordinary panels, high = accent panels, cliff = walls, shore = canal walls
  shore: '#33404a', low: '#5b6b78', mid: '#7d8c98', high: '#c9d4dc', cliff: '#3e4a55',
  // machine plating: weight, panel size in world units, circuit glow 0..1, metalness
  tech: 1, panel: 3.2, circuit: 0.6, metal: 0.62,
  // natural leftovers, 0..1
  strata: 0, fields: 0, hex: 0, cracks: 0, snow: 0, urban: 0, wet: 0, sparkle: 0, moss: 0,
  snowLine: 0.6, crackColor: '#4dffb0', rough: 0.6,
  // canal fluid
  wShallow: '#3fb7b0', wDeep: '#10495c', wFoam: '#ffffff',
  foam: 0.5, lava: 0, floes: 0, cloudsea: 0, wRough: 0.07, wOpacity: 0.94, wScale: 1, wFlow: 0.5, glint: 1, wGlow: 0,
  // sky and light
  ambient: 1, fogDensity: 0.003,
  cloudLow: 0.2, cloudHigh: 0.2, cloudColor: '#ffffff', cloudShadow: 0.4,
  // weather 0..1
  rain: 0, snowfall: 0, ash: 0, embers: 0, dust: 0, mist: 0, lightning: 0, aurora: 0, eclipse: 0, beams: 0,
  // grading
  exposure: 1.0, contrast: 1.16, saturation: 1.1, tint: [1, 1, 1], bloom: 0.9, haze: 0, vignette: 0.34,
  props: [],
};

const P = (type, density, color, o = {}) => ({ type, density, color, color2: o.color2 || color, scale: o.scale || [0.8, 1.3], rel: o.rel || [0.5, 9], slope: o.slope ?? 0.3 });

export const LOOKS = [
  null,
  { // 1 Veridian Basin: clean blue steel with greenery, morning
    ...D, shore: '#2c3a44', low: '#566673', mid: '#788894', high: '#c2ced6', cliff: '#36434e',
    moss: 0.45, crackColor: '#4dffb0', circuit: 0.7,
    wShallow: '#2cb7a6', wDeep: '#093d50', wGlow: 0.13, wFlow: 0.7,
    cloudLow: 0.25, cloudHigh: 0.18, exposure: 1.0, saturation: 1.12,
    props: [P('tower', 0.5, '#8794a0', { color2: '#8dffd0', scale: [0.6, 1.2] }), P('tank', 0.5, '#aab6c0', { color2: '#4f6f7a' }), P('pipes', 0.8, '#9aa6b0', { color2: '#3a4a54' }), P('crates', 0.48, '#367e69', { color2: '#739099' }), P('broadleaf', 1.25, '#155331', { color2: '#65a73a', rel: [0.3, 2.4] }), P('beacon', 0.5, '#4a5660', { color2: '#6dffc0' })],
  },
  { // 2 Ochre Gorge: bronze refinery in the noon heat
    ...D, shore: '#3a2416', low: '#7a4a2c', mid: '#a4663a', high: '#d9a25c', cliff: '#4a2c1c',
    crackColor: '#ffb040', metal: 0.75, strata: 0.3, panel: 3.6, circuit: 0.35,
    wShallow: '#c98a3a', wDeep: '#5a3212', foam: 0.7, wRough: 0.2, wOpacity: 0.98, wFlow: 1.4, glint: 0.6, wGlow: 0.12,
    cloudLow: 0.05, cloudHigh: 0.08, dust: 0.5, haze: 0.6, exposure: 0.95, tint: [1.02, 0.99, 0.95], saturation: 1.05,
    props: [P('stack', 0.5, '#6a4630', { color2: '#ffa030', scale: [0.8, 1.3] }), P('tank', 0.7, '#b0703c', { color2: '#6a3c20' }), P('pipes', 1.0, '#c08a4a', { color2: '#4a2c1c' }), P('radiator', 0.6, '#8a5a34', { color2: '#ffb850' }), P('spire', 0.25, '#8f4a26', { color2: '#b86a38', scale: [0.7, 1.3], rel: [1.4, 9], slope: 0.9 }), P('crates', 0.5, '#9a5a2c', { color2: '#d9a25c' })],
  },
  { // 3 Brine Reach: white ceramic docks beside a wide coolant sea, golden afternoon
    ...D, shore: '#55666c', low: '#aaa69a', mid: '#cdc8ba', high: '#e8e3d6', cliff: '#66747a',
    crackColor: '#40e0ff', metal: 0.4, rough: 0.5, panel: 3.8, sparkle: 0.3,
    wShallow: '#2aa8a2', wDeep: '#0a3f58', foam: 0.8, wScale: 1.3, wFlow: 0.25, wGlow: 0.15,
    cloudLow: 0.2, cloudHigh: 0.25, cloudColor: '#ffe3c4', mist: 0.25, exposure: 0.8, tint: [1.03, 0.99, 0.95],
    props: [P('crates', 1.2, '#c8502c', { color2: '#2c7fa0' }), P('gantry', 0.4, '#d9a520', { color2: '#3a4248', scale: [0.9, 1.3] }), P('tank', 0.5, '#e6e1d4', { color2: '#3d6a78' }), P('shed', 0.5, '#d8d0c2', { color2: '#3d6a78' }), P('dish', 0.3, '#e8e4d8', { color2: '#7a8086' }), P('beacon', 0.5, '#5a6468', { color2: '#40e0ff' })],
  },
  { // 4 Monsoon Fen: black rain-slick deck under a storm, green running lights
    ...D, shore: '#101816', low: '#1e2a28', mid: '#2f403a', high: '#55695d', cliff: '#111917',
    crackColor: '#40ff90', wet: 1, moss: 0.6, circuit: 0.9, metal: 0.7,
    wShallow: '#3f7a6c', wDeep: '#0f2c2a', foam: 0.3, wRough: 0.1, wFlow: 0.9, wGlow: 0.12,
    cloudLow: 0.5, cloudHigh: 0.7, cloudColor: '#8da3a1', cloudShadow: 0.25, rain: 1, lightning: 0.8, mist: 0.4, fogDensity: 0.0042,
    exposure: 1.5, saturation: 1.0, tint: [0.94, 1.0, 1.02], bloom: 1.05, vignette: 0.42,
    props: [P('pipes', 1.1, '#34443e', { color2: '#161e1c' }), P('block', 0.8, '#2c3a36', { color2: '#7dffb0', scale: [0.8, 1.5] }), P('beacon', 0.9, '#28342f', { color2: '#40ff90' }), P('tower', 0.4, '#3a4a44', { color2: '#9dffc8', scale: [0.6, 1.1] }), P('mangrove', 0.7, '#254a2e', { color2: '#3d6b3c', rel: [0.3, 2.0] }), P('crates', 0.5, '#3a5248', { color2: '#6a7a70' })],
  },
  { // 5 Cinder Yards: soot and rust foundry at amber dusk, slag in the canal
    ...D, shore: '#1a1210', low: '#33261f', mid: '#523828', high: '#8a5238', cliff: '#1a1412',
    crackColor: '#ff7a20', cracks: 0.12, metal: 0.7, rough: 0.7, circuit: 0.35,
    wShallow: '#ff9a2a', wDeep: '#b8380a', lava: 1, foam: 0, wRough: 0.6, wOpacity: 1, wFlow: 0.5, glint: 0,
    cloudLow: 0.3, cloudHigh: 0.3, cloudColor: '#d69772', cloudShadow: 0.3, ash: 0.6, embers: 0.9, haze: 0.4, fogDensity: 0.004,
    exposure: 1.5, tint: [1.03, 0.98, 0.93], bloom: 1.1, vignette: 0.42,
    props: [P('stack', 0.7, '#3a2c26', { color2: '#ff7a2a', scale: [0.9, 1.4] }), P('tank', 0.6, '#5a3c2c', { color2: '#8a3d24' }), P('shed', 0.6, '#3d322e', { color2: '#7a4a34' }), P('slag', 0.9, '#221a18', { color2: '#3a2a24', rel: [0.4, 9] }), P('pipes', 0.9, '#6a4632', { color2: '#221816' }), P('reactor', 0.3, '#4a3830', { color2: '#ff8a30' })],
  },
  { // 6 Frostpass: frost-rimed cryo works in the alpine blue hour
    ...D, shore: '#2a3644', low: '#465668', mid: '#687c92', high: '#a4b8c8', cliff: '#2a3646',
    crackColor: '#80d8ff', snow: 0.75, snowLine: 0.5, sparkle: 0.8, metal: 0.7,
    wShallow: '#6fb0c8', wDeep: '#1d4a66', foam: 0.6, floes: 0.5, wFlow: 0.6, wGlow: 0.1,
    cloudLow: 0.3, cloudHigh: 0.35, cloudColor: '#e3effa', snowfall: 0.8, mist: 0.2, fogDensity: 0.0036,
    exposure: 0.95, saturation: 1.0, tint: [0.95, 0.99, 1.06],
    props: [P('radiator', 0.8, '#7a8ea2', { color2: '#9fe4ff' }), P('antenna', 0.5, '#93a4b4', { color2: '#80d8ff' }), P('tank', 0.5, '#b6c6d4', { color2: '#3a4a5c' }), P('block', 0.6, '#55687c', { color2: '#bfeaff' }), P('conifer', 0.9, '#24453a', { color2: '#e9f3fa', rel: [0.3, 2.6] }), P('iceshard', 0.4, '#bfe8f6', { color2: '#7ad8f0', scale: [0.6, 1.2] })],
  },
  { // 7 Azure Shoals: white reactor lagoon at tropical noon
    ...D, shore: '#4a8088', low: '#a8aeaa', mid: '#c6cac6', high: '#e2e4e0', cliff: '#5a8a90',
    crackColor: '#30ffe0', metal: 0.45, rough: 0.45, panel: 4.0, circuit: 0.8,
    wShallow: '#1fd4c8', wDeep: '#08508c', foam: 0.6, wRough: 0.05, wOpacity: 0.9, wScale: 1.2, wFlow: 0.3, glint: 0.8, wGlow: 0.45,
    cloudLow: 0.15, cloudHigh: 0.18, exposure: 0.6, saturation: 1.18,
    props: [P('reactor', 0.6, '#e0e4e0', { color2: '#30ffe0' }), P('dish', 0.35, '#ecefec', { color2: '#6a8a90' }), P('crates', 0.6, '#2a9aa8', { color2: '#f0f2ee' }), P('palm', 0.8, '#2f8a3c', { color2: '#66b84a', rel: [0.3, 2.2] }), P('tank', 0.4, '#f0f2ee', { color2: '#2a8fa0' }), P('beacon', 0.6, '#7a9a9c', { color2: '#30ffe0' })],
  },
  { // 8 Brimstone Shelf: obsidian forge over open lava
    ...D, shore: '#1a0e0c', low: '#1b171b', mid: '#2a2226', high: '#48322e', cliff: '#0e0c10',
    crackColor: '#ff4a10', cracks: 0.5, metal: 0.8, rough: 0.4, circuit: 0.5, sparkle: 0.2,
    wShallow: '#ff8a1a', wDeep: '#c22a04', lava: 1, foam: 0, wRough: 0.6, wOpacity: 1, wFlow: 0.35, glint: 0,
    cloudLow: 0.25, cloudHigh: 0.3, cloudColor: '#6a4038', cloudShadow: 0.2, ash: 0.9, embers: 1, haze: 0.9, fogDensity: 0.0042,
    ambient: 1.25, exposure: 1.7, tint: [1.05, 0.96, 0.9], bloom: 1.2, vignette: 0.45,
    props: [P('crystal', 0.8, '#1b1620', { color2: '#8a4ad0', scale: [0.7, 1.5], slope: 0.9 }), P('vent', 0.5, '#2a2022', { color2: '#ff5a14' }), P('stack', 0.4, '#241c1e', { color2: '#ff5a14' }), P('reactor', 0.4, '#2c2226', { color2: '#ff6a20' }), P('pipes', 0.7, '#3a2a2a', { color2: '#141012' }), P('slag', 0.7, '#161216', { color2: '#2a2024' })],
  },
  { // 9 Tidal Spire: drowned megacity, mossy towers in silver dawn mist
    ...D, shore: '#33444a', low: '#505e62', mid: '#6e7c80', high: '#a0a8a0', cliff: '#34444a',
    crackColor: '#ffe0a0', moss: 0.85, wet: 0.5, metal: 0.5, rough: 0.65, circuit: 0.35,
    wShallow: '#5aa8a8', wDeep: '#153f4c', foam: 0.4, wRough: 0.05, wScale: 0.8, wFlow: 0.15, glint: 1.2,
    cloudLow: 0.4, cloudHigh: 0.3, cloudColor: '#dcebe8', mist: 0.8, fogDensity: 0.0042,
    exposure: 1.05, saturation: 1.0, tint: [0.97, 1.01, 1.02],
    props: [P('tower', 1.6, '#869290', { color2: '#ffe9b0', scale: [0.8, 1.6] }), P('block', 1.0, '#6c7a78', { color2: '#ffd890', scale: [0.8, 1.5] }), P('ruin', 0.9, '#7b8684', { color2: '#4a6a5a' }), P('broadleaf', 0.9, '#3d6a4a', { color2: '#5a8a50', rel: [0.3, 9] }), P('antenna', 0.3, '#5a6866', { color2: '#ffd070' })],
  },
  { // 10 Mirage Basin: chrome mirror flats in blinding midday
    ...D, shore: '#5a5a56', low: '#8f918f', mid: '#b4b6b2', high: '#dcdad0', cliff: '#62625e',
    crackColor: '#fff0a0', metal: 0.95, rough: 0.3, panel: 4.6, circuit: 0.3, sparkle: 0.5,
    wShallow: '#9fd0d0', wDeep: '#4f8f96', foam: 0.2, wRough: 0.04, wFlow: 0.1, glint: 1.0,
    cloudLow: 0.05, cloudHigh: 0.1, dust: 0.6, haze: 1, exposure: 0.56, saturation: 0.95, tint: [1.02, 1.0, 0.96], bloom: 1.0,
    props: [P('dish', 0.6, '#e8e4d8', { color2: '#7a8086', scale: [0.8, 1.3] }), P('radiator', 1.0, '#c9cdd0', { color2: '#fff0a0' }), P('antenna', 0.5, '#a8acae', { color2: '#ffd040' }), P('crates', 0.4, '#b89a50', { color2: '#e6e2d4' }), P('beacon', 0.5, '#8a8c88', { color2: '#fff0a0' })],
  },
  { // 11 Canopy Gorge: bronze works swallowed by giant trees, dappled golden hour
    ...D, shore: '#24241c', low: '#38382a', mid: '#524c36', high: '#7a6a44', cliff: '#22221a',
    crackColor: '#ffc860', moss: 1, wet: 0.2, metal: 0.55, rough: 0.7, circuit: 0.45,
    wShallow: '#4fb5a0', wDeep: '#0f4a48', foam: 0.9, wFlow: 2.0, wRough: 0.12, glint: 1.2,
    cloudLow: 0.18, cloudHigh: 0.12, cloudColor: '#ffe8c2', mist: 0.25, exposure: 1.45, saturation: 1.12, tint: [1.04, 1.0, 0.93],
    props: [P('redwood', 2.2, '#27492a', { color2: '#7a3f28', scale: [0.8, 1.15], rel: [0.3, 9] }), P('fern', 1.4, '#4a8a3a', { rel: [0.3, 9] }), P('pipes', 0.6, '#6a5a3a', { color2: '#2a2418' }), P('block', 0.4, '#5a5038', { color2: '#ffc860' }), P('beacon', 0.5, '#4a4430', { color2: '#ffc860' })],
  },
  { // 12 Stratus Span: lilac gantries above a sea of cloud at sunset
    ...D, shore: '#3a3650', low: '#625c78', mid: '#847e98', high: '#b8acb8', cliff: '#38344e',
    crackColor: '#ff9a70', metal: 0.7, circuit: 0.7,
    wShallow: '#ffd9c4', wDeep: '#c88aa0', cloudsea: 1, foam: 0, wRough: 1, wOpacity: 1, wScale: 0.7, wFlow: 0.2, glint: 0,
    cloudLow: 0.7, cloudHigh: 0.45, cloudColor: '#ffd2bd', cloudShadow: 0.35, mist: 0.25, fogDensity: 0.0036,
    exposure: 1.2, saturation: 1.12, tint: [1.05, 0.97, 0.99], bloom: 1.05,
    props: [P('turbine', 0.5, '#e8e2e0', { color2: '#b0a8b4', scale: [0.9, 1.3] }), P('antenna', 0.6, '#8a8496', { color2: '#ff9a70' }), P('block', 0.6, '#6a647c', { color2: '#ffc0a0' }), P('radiator', 0.6, '#9a94a8', { color2: '#ffb090' }), P('pylon', 0.4, '#8a8496'), P('beacon', 0.6, '#5a5670', { color2: '#ff9a70' })],
  },
  { // 13 Iron Scar: scrap pit in a crimson storm
    ...D, shore: '#1a1012', low: '#332626', mid: '#523634', high: '#7a4a40', cliff: '#1c1214',
    crackColor: '#ff3a30', wet: 0.8, metal: 0.65, rough: 0.7, strata: 0.3, circuit: 0.8,
    wShallow: '#6a5052', wDeep: '#241a1c', foam: 0.3, wRough: 0.15, wOpacity: 0.97, wFlow: 0.3, glint: 0.8,
    cloudLow: 0.5, cloudHigh: 0.65, cloudColor: '#a86b75', cloudShadow: 0.25, rain: 0.8, lightning: 1, mist: 0.3, fogDensity: 0.0042,
    exposure: 1.7, saturation: 1.0, tint: [1.04, 0.96, 0.97], vignette: 0.45,
    props: [P('floodlight', 0.6, '#3d3a3c', { color2: '#fff0c0' }), P('crates', 1.0, '#6a3a30', { color2: '#3a3436' }), P('slag', 1.0, '#2a2022', { color2: '#4a3430', rel: [0.4, 9] }), P('shed', 0.5, '#4a3836', { color2: '#7a4a3a' }), P('gantry', 0.35, '#8a5a20', { color2: '#2a2426' }), P('pipes', 0.6, '#5a3c38', { color2: '#1c1416' })],
  },
  { // 14 Whiteout Bastion: ice station under an aurora
    ...D, shore: '#1c3040', low: '#36546c', mid: '#567a94', high: '#96bcd0', cliff: '#20364a',
    crackColor: '#30ffd0', snow: 0.8, snowLine: 0.45, sparkle: 1, metal: 0.7, rough: 0.4, circuit: 0.9,
    wShallow: '#2f8fa8', wDeep: '#0c2f44', floes: 1, foam: 0.4, wRough: 0.04, wFlow: 0.15, glint: 1.2, wGlow: 0.15,
    cloudLow: 0.2, cloudHigh: 0.2, cloudColor: '#9de0d1', cloudShadow: 0.2, snowfall: 0.6, aurora: 1, fogDensity: 0.0034,
    ambient: 1.15, exposure: 1.0, saturation: 0.9, tint: [1.08, 0.95, 1.02],
    props: [P('iceshard', 1.0, '#bfe8f6', { color2: '#5ad8e0', scale: [0.7, 1.6], slope: 0.9 }), P('reactor', 0.4, '#4a6a84', { color2: '#30ffd0' }), P('antenna', 0.5, '#6a8aa0', { color2: '#30ffd0' }), P('radiator', 0.6, '#5a7a94', { color2: '#8affe8' }), P('block', 0.4, '#3a5468', { color2: '#ffd890' })],
  },
  { // 15 Aurelia Core: golden citadel under a solar eclipse
    ...D, shore: '#241c10', low: '#4a3c24', mid: '#7a6230', high: '#c8a448', cliff: '#2a2212',
    crackColor: '#ffc040', metal: 0.92, rough: 0.35, panel: 3.6, circuit: 0.55, cracks: 0.08, sparkle: 0.3,
    wShallow: '#2f8f8a', wDeep: '#0f3438', foam: 0.3, wRough: 0.06, wFlow: 0.3, glint: 1.2, wGlow: 0.3,
    cloudLow: 0.2, cloudHigh: 0.25, cloudColor: '#e8c47a', cloudShadow: 0.3, eclipse: 1, embers: 0.4, dust: 0.3, haze: 0.3, fogDensity: 0.0034,
    ambient: 1.1, exposure: 1.05, saturation: 1.0, tint: [1.02, 0.99, 0.94], bloom: 1.1, vignette: 0.45,
    props: [P('obelisk', 0.9, '#b89a5a', { color2: '#ffd070', scale: [0.9, 1.6] }), P('tower', 0.7, '#8c7a5a', { color2: '#ffd890', scale: [0.7, 1.2] }), P('colonnade', 0.5, '#c9b88a', { color2: '#8c7a5a' }), P('reactor', 0.5, '#a88838', { color2: '#ffc040' }), P('beacon', 0.7, '#6a5a34', { color2: '#ffc040' })],
  },
];

export function lookOf(regionId) {
  const i = Math.max(1, Math.min(15, regionId | 0));
  return LOOKS[i];
}
