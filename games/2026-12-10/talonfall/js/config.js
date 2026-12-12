// Talonfall 2026 — Master Configuration, RAMP Table, 15 Regions, Entities, Achievements
export const VERSION = '4.0.0';
export const SAVE_VERSION = 1;
export const SAVE_KEY = 'talonfall2026.save.v1';
export const ACH_KEY = 'talonfall2026.ach.v1';
export const OPT_KEY = 'talonfall2026.opt.v1';
export const INITIALS_KEY = 'talonfall2026.initials.v1';
export const LOCAL_SCORES_KEY = 'talonfall2026.localscores.v1';
export const SCORE_ENDPOINT = 'https://game-scores.jez237.workers.dev/scores/';
export const RELAY_HTTP = 'https://iron-ridge-online.jez237.workers.dev';
export const RELAY_WS = 'wss://iron-ridge-online.jez237.workers.dev/ws/';
export const ROOM_PREFIX = 'TF-';

export const CHAIN_WINDOW = 3.6;
export const chainMultiplier = count => Math.min(5, 1 + Math.floor(count / 5) * 0.5);
export const FIXED_DT = 1 / 60;
export const PLAYFIELD = {
  HALF_W: 18,
  Z_TOP: -27,
  Z_BOTTOM: 27,
  PLAYER_X_MAX: 15.8,
  PLAYER_Z_MIN: -8.5,
  PLAYER_Z_MAX: 21.8,
  CRAFT_Y: 6.5,
  SIGHT_LEAD: 11.5,
  SIGHT_LEAD_GROUND: 7.0,
  BOMB_FLIGHT: 0.42,
  BOMB_BLAST_R: 3.1,
  PLAYER_HIT_R: 0.50,
  REGION_DURATION: 185, // ~3.1 min/region => 15 regions + 5 bosses ≈ 52-58 min full campaign
  MID_CP_RATIO: 0.50,
};

export const SHOT_THEMES = {
  standard: {
    name: 'Crimson-Magenta (Default)',
    core: 0xfff5f9,
    mid: 0xff166b,
    halo: 0x0b0310,
    hexCore: '#fff5f9',
    hexMid: '#ff166b',
    hexHalo: '#0b0310',
  },
  colorblind: {
    name: 'High-Vis Electric Cyan',
    core: 0xffffff,
    mid: 0x00eeff,
    halo: 0x040812,
    hexCore: '#ffffff',
    hexMid: '#00eeff',
    hexHalo: '#040812',
  },
};

// Single multiplier table for EASY and HARD derived strictly from NORMAL RAMP
export const DIFFICULTY_MULT = {
  easy: {
    label: 'EASY',
    boardSuffix: '-easy',
    scroll: 0.90,
    spawnRate: 0.78,
    fireRate: 0.68,
    shotSpeed: 0.78,
    warning: 1.28,
    aim: 0.72,
    hp: 0.80,
    startLives: 5,
    startShield: 2,
    extraLifeStep: 28000,
  },
  normal: {
    label: 'NORMAL',
    boardSuffix: '',
    scroll: 1.0,
    spawnRate: 1.0,
    fireRate: 1.0,
    shotSpeed: 1.0,
    warning: 1.0,
    aim: 1.0,
    hp: 1.0,
    startLives: 3,
    startShield: 2,
    extraLifeStep: 42000,
  },
  hard: {
    label: 'HARD',
    boardSuffix: '-hard',
    scroll: 1.08,
    spawnRate: 1.18,
    fireRate: 1.28,
    shotSpeed: 1.18,
    warning: 0.82,
    aim: 1.18,
    hp: 1.22,
    startLives: 3,
    startShield: 0,
    extraLifeStep: 65000,
  },
};

export function getBoardId(mode, difficulty, dateStr = '') {
  const diff = DIFFICULTY_MULT[difficulty] || DIFFICULTY_MULT.normal;
  if (mode === 'daily') return `talonfall-2026-daily-${dateStr}`;
  if (mode === 'endless') return `talonfall-2026-endless${diff.boardSuffix}`;
  if (mode === 'coop') return `talonfall-2026-coop${diff.boardSuffix}`;
  return `talonfall-2026${diff.boardSuffix}`;
}
export const ACHIEVEMENTS_BOARD = 'talonfall-2026-achievements';

// Single RAMP table for NORMAL across all 15 regions × 2 checkpoints (cp: 0 = first half, 1 = second half)
// Monotonically rises without cliffs; Region 1 has gentle warm-up + 2.0s telegraph warnings;
// Warning shrinks smoothly to ~0.70s in Act 5; air+ground simultaneous pressure starts Act 2.
export const RAMP = [
  // ACT 1 — Warm-up to coastal assault (~95% human-bot clear target)
  { region: 1, act: 1, cp: 0, scrollSpeed: 8.2,  airInterval: 2.45, groundInterval: 3.10, maxAir: 3, maxGround: 4, fireRate: 0.03, shotSpeed: 5.4,  warningTime: 2.00, aimBias: 0.06, hpScale: 0.56, combined: false, bossHp: 0.18 },
  { region: 1, act: 1, cp: 1, scrollSpeed: 8.6,  airInterval: 2.25, groundInterval: 2.85, maxAir: 3, maxGround: 4, fireRate: 0.04, shotSpeed: 5.7,  warningTime: 1.90, aimBias: 0.10, hpScale: 0.60, combined: false, bossHp: 0.18 },
  { region: 2, act: 1, cp: 0, scrollSpeed: 9.0,  airInterval: 2.10, groundInterval: 2.60, maxAir: 4, maxGround: 4, fireRate: 0.06, shotSpeed: 6.1,  warningTime: 1.80, aimBias: 0.14, hpScale: 0.64, combined: false, bossHp: 0.18 },
  { region: 2, act: 1, cp: 1, scrollSpeed: 9.4,  airInterval: 1.96, groundInterval: 2.42, maxAir: 4, maxGround: 5, fireRate: 0.08, shotSpeed: 6.5,  warningTime: 1.72, aimBias: 0.18, hpScale: 0.68, combined: false, bossHp: 0.18 },
  { region: 3, act: 1, cp: 0, scrollSpeed: 9.8,  airInterval: 1.84, groundInterval: 2.26, maxAir: 4, maxGround: 5, fireRate: 0.10, shotSpeed: 6.9,  warningTime: 1.64, aimBias: 0.22, hpScale: 0.72, combined: false, bossHp: 0.18 },
  { region: 3, act: 1, cp: 1, scrollSpeed: 10.1, airInterval: 1.74, groundInterval: 2.12, maxAir: 5, maxGround: 5, fireRate: 0.12, shotSpeed: 7.3,  warningTime: 1.56, aimBias: 0.26, hpScale: 0.76, combined: false, bossHp: 0.18 },

  // ACT 2 — Industrial belt: combined air+ground pressure begins (~80% clear target)
  { region: 4, act: 2, cp: 0, scrollSpeed: 10.4, airInterval: 1.62, groundInterval: 1.98, maxAir: 5, maxGround: 5, fireRate: 0.18, shotSpeed: 8.2,  warningTime: 1.48, aimBias: 0.32, hpScale: 0.84, combined: true,  bossHp: 0.34 },
  { region: 4, act: 2, cp: 1, scrollSpeed: 10.7, airInterval: 1.54, groundInterval: 1.88, maxAir: 5, maxGround: 6, fireRate: 0.22, shotSpeed: 8.7,  warningTime: 1.41, aimBias: 0.36, hpScale: 0.88, combined: true,  bossHp: 0.34 },
  { region: 5, act: 2, cp: 0, scrollSpeed: 11.0, airInterval: 1.47, groundInterval: 1.80, maxAir: 5, maxGround: 6, fireRate: 0.26, shotSpeed: 9.2,  warningTime: 1.35, aimBias: 0.40, hpScale: 0.92, combined: true,  bossHp: 0.34 },
  { region: 5, act: 2, cp: 1, scrollSpeed: 11.3, airInterval: 1.41, groundInterval: 1.72, maxAir: 6, maxGround: 6, fireRate: 0.30, shotSpeed: 9.7,  warningTime: 1.29, aimBias: 0.44, hpScale: 0.96, combined: true,  bossHp: 0.34 },
  { region: 6, act: 2, cp: 0, scrollSpeed: 11.6, airInterval: 1.35, groundInterval: 1.65, maxAir: 6, maxGround: 6, fireRate: 0.34, shotSpeed: 10.2, warningTime: 1.23, aimBias: 0.48, hpScale: 1.00, combined: true,  bossHp: 0.34 },
  { region: 6, act: 2, cp: 1, scrollSpeed: 11.9, airInterval: 1.30, groundInterval: 1.59, maxAir: 6, maxGround: 6, fireRate: 0.38, shotSpeed: 10.7, warningTime: 1.18, aimBias: 0.52, hpScale: 1.04, combined: true,  bossHp: 0.34 },

  // ACT 3 — Maritime & volcanic archipelago (~60% clear target)
  { region: 7, act: 3, cp: 0, scrollSpeed: 12.2, airInterval: 1.18, groundInterval: 1.48, maxAir: 7, maxGround: 7, fireRate: 0.46, shotSpeed: 11.6, warningTime: 1.13, aimBias: 0.58, hpScale: 1.10, combined: true,  bossHp: 0.52 },
  { region: 7, act: 3, cp: 1, scrollSpeed: 12.5, airInterval: 1.14, groundInterval: 1.44, maxAir: 7, maxGround: 7, fireRate: 0.50, shotSpeed: 12.0, warningTime: 1.08, aimBias: 0.62, hpScale: 1.14, combined: true,  bossHp: 0.52 },
  { region: 8, act: 3, cp: 0, scrollSpeed: 12.8, airInterval: 1.10, groundInterval: 1.40, maxAir: 7, maxGround: 7, fireRate: 0.53, shotSpeed: 12.3, warningTime: 1.04, aimBias: 0.65, hpScale: 1.17, combined: true,  bossHp: 0.52 },
  { region: 8, act: 3, cp: 1, scrollSpeed: 13.1, airInterval: 1.07, groundInterval: 1.36, maxAir: 7, maxGround: 7, fireRate: 0.56, shotSpeed: 12.6, warningTime: 1.00, aimBias: 0.68, hpScale: 1.20, combined: true,  bossHp: 0.52 },
  { region: 9, act: 3, cp: 0, scrollSpeed: 13.4, airInterval: 1.04, groundInterval: 1.32, maxAir: 7, maxGround: 7, fireRate: 0.58, shotSpeed: 12.8, warningTime: 0.96, aimBias: 0.71, hpScale: 1.22, combined: true,  bossHp: 0.52 },
  { region: 9, act: 3, cp: 1, scrollSpeed: 13.7, airInterval: 1.02, groundInterval: 1.28, maxAir: 7, maxGround: 7, fireRate: 0.60, shotSpeed: 13.0, warningTime: 0.92, aimBias: 0.74, hpScale: 1.24, combined: true,  bossHp: 0.52 },

  // ACT 4 — Iron Interior: all machine types deployed (~40% clear target)
  { region: 10, act: 4, cp: 0, scrollSpeed: 14.0, airInterval: 1.00, groundInterval: 1.28, maxAir: 7, maxGround: 7, fireRate: 0.61, shotSpeed: 13.1, warningTime: 0.89, aimBias: 0.76, hpScale: 1.25, combined: true, bossHp: 0.46 },
  { region: 10, act: 4, cp: 1, scrollSpeed: 14.3, airInterval: 0.98, groundInterval: 1.25, maxAir: 7, maxGround: 7, fireRate: 0.62, shotSpeed: 13.2, warningTime: 0.86, aimBias: 0.78, hpScale: 1.26, combined: true, bossHp: 0.46 },
  { region: 11, act: 4, cp: 0, scrollSpeed: 14.6, airInterval: 0.96, groundInterval: 1.22, maxAir: 7, maxGround: 7, fireRate: 0.63, shotSpeed: 13.3, warningTime: 0.83, aimBias: 0.80, hpScale: 1.27, combined: true, bossHp: 0.46 },
  { region: 11, act: 4, cp: 1, scrollSpeed: 14.9, airInterval: 0.94, groundInterval: 1.19, maxAir: 7, maxGround: 8, fireRate: 0.64, shotSpeed: 13.4, warningTime: 0.80, aimBias: 0.82, hpScale: 1.28, combined: true, bossHp: 0.46 },
  { region: 12, act: 4, cp: 0, scrollSpeed: 15.2, airInterval: 0.92, groundInterval: 1.17, maxAir: 7, maxGround: 8, fireRate: 0.65, shotSpeed: 13.5, warningTime: 0.78, aimBias: 0.84, hpScale: 1.29, combined: true, bossHp: 0.46 },
  { region: 12, act: 4, cp: 1, scrollSpeed: 15.5, airInterval: 0.90, groundInterval: 1.15, maxAir: 8, maxGround: 8, fireRate: 0.66, shotSpeed: 13.6, warningTime: 0.76, aimBias: 0.86, hpScale: 1.30, combined: true, bossHp: 0.46 },

  // ACT 5 — Citadel Heartland: full strength (~25% clear target, 0.70s warnings)
  { region: 13, act: 5, cp: 0, scrollSpeed: 15.8, airInterval: 0.88, groundInterval: 1.10, maxAir: 8, maxGround: 8, fireRate: 0.68, shotSpeed: 13.8, warningTime: 0.74, aimBias: 0.88, hpScale: 1.32, combined: true, bossHp: 0.50 },
  { region: 13, act: 5, cp: 1, scrollSpeed: 16.1, airInterval: 0.86, groundInterval: 1.08, maxAir: 8, maxGround: 8, fireRate: 0.70, shotSpeed: 14.0, warningTime: 0.73, aimBias: 0.90, hpScale: 1.34, combined: true, bossHp: 0.50 },
  { region: 14, act: 5, cp: 0, scrollSpeed: 16.4, airInterval: 0.84, groundInterval: 1.06, maxAir: 8, maxGround: 8, fireRate: 0.72, shotSpeed: 14.2, warningTime: 0.72, aimBias: 0.92, hpScale: 1.36, combined: true, bossHp: 0.50 },
  { region: 14, act: 5, cp: 1, scrollSpeed: 16.7, airInterval: 0.82, groundInterval: 1.04, maxAir: 8, maxGround: 8, fireRate: 0.74, shotSpeed: 14.4, warningTime: 0.71, aimBias: 0.94, hpScale: 1.38, combined: true, bossHp: 0.50 },
  { region: 15, act: 5, cp: 0, scrollSpeed: 17.0, airInterval: 0.80, groundInterval: 1.02, maxAir: 8, maxGround: 8, fireRate: 0.76, shotSpeed: 14.6, warningTime: 0.70, aimBias: 0.96, hpScale: 1.40, combined: true, bossHp: 0.50 },
  { region: 15, act: 5, cp: 1, scrollSpeed: 17.3, airInterval: 0.78, groundInterval: 1.00, maxAir: 8, maxGround: 8, fireRate: 0.78, shotSpeed: 14.8, warningTime: 0.70, aimBias: 0.99, hpScale: 1.42, combined: true, bossHp: 0.50 },
];

// v3: drones, seeker missiles, overdrive and the prowler make the craft stronger, so enemy fire
// in the later acts is scaled up to keep the measured clear rates near their targets.
export const ARSENAL_PRESSURE = [1.0, 1.25, 1.36, 1.1, 1.2];

// Salvage upgrades offered between acts (cost in salvage cores)
export const UPGRADES = {
  quickMorph:    { name: 'Quick-Change Actuators', cost: 3, desc: 'Morph cooldown almost halved, and the phase-shift protection lasts longer.' },
  holdPlus:      { name: 'Deck Anchors',           cost: 3, desc: 'The scroll HOLD meter grows from 6 to 9 seconds.' },
  tractor:       { name: 'Salvage Tractor',        cost: 4, desc: 'The flyer can pick up salvage cores too.' },
  cannonPlus:    { name: 'Rifled Deck Cannon',     cost: 5, desc: 'Prowler cannon hits 35% harder.' },
  longOverdrive: { name: 'Overdrive Reservoir',    cost: 5, desc: 'Overdrive lasts 11 seconds instead of 8.' },
  plating:       { name: 'Ceramic Plating',        cost: 6, desc: 'One more shield cell (4 in total), filled now.' },
};

export function getRampRow(regionIndex, checkpoint = 0, difficulty = 'normal', loop = 1) {
  const idx = Math.max(0, Math.min(RAMP.length - 1, (regionIndex - 1) * 2 + (checkpoint ? 1 : 0)));
  const base = RAMP[idx];
  const m = DIFFICULTY_MULT[difficulty] || DIFFICULTY_MULT.normal;
  const loopBoost = loop > 1 ? 1 + (loop - 1) * 0.28 : 1;
  const press = ARSENAL_PRESSURE[base.act - 1] || 1;
  return {
    ...base,
    scrollSpeed: base.scrollSpeed * m.scroll * (loop > 1 ? 1.08 : 1),
    airInterval: base.airInterval / (m.spawnRate * loopBoost),
    groundInterval: base.groundInterval / (m.spawnRate * loopBoost),
    maxAir: Math.round(base.maxAir * m.spawnRate),
    maxGround: Math.round(base.maxGround * m.spawnRate),
    fireRate: base.fireRate * m.fireRate * loopBoost * press,
    shotSpeed: base.shotSpeed * m.shotSpeed * (loop > 1 ? 1.12 : 1),
    warningTime: Math.max(0.55, base.warningTime * m.warning / (loop > 1 ? 1.12 : 1)),
    aimBias: Math.min(0.99, base.aimBias * m.aim),
    hpScale: base.hpScale * m.hp * (loop > 1 ? 1.25 : 1),
    bossHp: base.bossHp * m.hp * (loop > 1 ? 1.35 : 1),
  };
}

// 15 Visually Distinct Regions — zero reused palettes, skies, or landmarks
export const REGIONS = [
  {
    id: 1, act: 1, name: 'Veridian Basin', subtitle: 'Hydro Terrace Works',
    seed: 1011, timeOfDay: 'Crisp Morning', weather: 'clear',
    skyZenith: '#3b7fc4', skyHorizon: '#cbe6f2', fog: '#b9dbe8',
    sunColor: '#fff3d6', sunIntensity: 2.35, sunPos: [28, 46, 22],
    hemiSky: '#b7dcf7', hemiGround: '#4a6b38', hemiIntensity: 0.95,
    terrainLow: '#4e7c3e', terrainMid: '#769e4f', terrainHigh: '#c7b88c',
    waterColor: '#258796', waterLevel: -0.35, waterReflect: 0.72,
    relief: 2.8, terraceSteps: 5, riverWidth: 5.2, cloudOpacity: 0.42, cloudTint: '#ffffff',
    landmarks: ['r1_stone_aqueduct', 'r1_timber_watermill', 'r1_terrace_shrine'],
    introAir: ['dart', 'weaver'],
    airPool: ['dart', 'weaver'],
    groundPool: ['fueldepot', 'turret'],
    caches: 2,
  },
  {
    id: 2, act: 1, name: 'Ochre Gorge', subtitle: 'Bronze Refinery Canyon',
    seed: 2029, timeOfDay: 'High Noon', weather: 'heat',
    skyZenith: '#2c68a8', skyHorizon: '#f2d39b', fog: '#e3bd84',
    sunColor: '#fff0c2', sunIntensity: 2.65, sunPos: [14, 58, 10],
    hemiSky: '#f7dfa8', hemiGround: '#9c4c27', hemiIntensity: 0.92,
    terrainLow: '#a6512c', terrainMid: '#cc6e39', terrainHigh: '#e6b173',
    waterColor: '#7a5233', waterLevel: -1.65, waterReflect: 0.15,
    relief: 4.8, terraceSteps: 4, riverWidth: 3.4, cloudOpacity: 0.18, cloudTint: '#fff3dc',
    landmarks: ['r2_cable_bridge', 'r2_solar_mirrors', 'r2_ore_hopper'],
    introAir: ['diver'],
    airPool: ['dart', 'weaver', 'diver'],
    groundPool: ['turret', 'crawler', 'fueldepot'],
    caches: 2,
  },
  {
    id: 3, act: 1, name: 'Brine Reach', subtitle: 'Ceramic Docks & Coolant Sea',
    seed: 3047, timeOfDay: 'Golden Afternoon', weather: 'mist',
    skyZenith: '#4b6c9e', skyHorizon: '#f7b97e', fog: '#e6b385',
    sunColor: '#ffc882', sunIntensity: 2.30, sunPos: [-36, 26, 18],
    hemiSky: '#ffd3a3', hemiGround: '#546b73', hemiIntensity: 0.90,
    terrainLow: '#d9b5b2', terrainMid: '#ede6d8', terrainHigh: '#93a39e',
    waterColor: '#1d697a', waterLevel: 0.15, waterReflect: 0.85,
    relief: 2.1, terraceSteps: 0, riverWidth: 9.5, cloudOpacity: 0.36, cloudTint: '#ffe3c4',
    landmarks: ['r3_harbor_crane', 'r3_drydock_basin', 'r3_breakwater_lighthouse'],
    introAir: ['splitter'],
    airPool: ['dart', 'weaver', 'diver', 'splitter'],
    groundPool: ['turret', 'sam', 'gunboat', 'fueldepot'],
    caches: 2,
    hasBoss: 1,
  },
  {
    id: 4, act: 2, name: 'Monsoon Fen', subtitle: 'Storm Drain Locks',
    seed: 4063, timeOfDay: 'Storm Overcast', weather: 'rain',
    skyZenith: '#394b54', skyHorizon: '#7e9694', fog: '#6c8280',
    sunColor: '#c4dbd9', sunIntensity: 1.55, sunPos: [18, 40, -14],
    hemiSky: '#9bb3b0', hemiGround: '#2f4536', hemiIntensity: 1.05,
    terrainLow: '#34543d', terrainMid: '#4c6e4b', terrainHigh: '#6c7c66',
    waterColor: '#2d5754', waterLevel: 0.05, waterReflect: 0.88,
    relief: 1.9, terraceSteps: 3, riverWidth: 8.0, cloudOpacity: 0.62, cloudTint: '#8da3a1',
    landmarks: ['r4_canal_lock', 'r4_pump_house', 'r4_barge_wharf'],
    introAir: ['shutter'],
    airPool: ['dart', 'weaver', 'diver', 'splitter', 'shutter'],
    groundPool: ['turret', 'radar', 'gunboat', 'sam', 'fueldepot'],
    caches: 2,
  },
  {
    id: 5, act: 2, name: 'Cinder Yards', subtitle: 'Smelter Rail Foundry',
    seed: 5081, timeOfDay: 'Amber Dusk', weather: 'ash',
    skyZenith: '#422c38', skyHorizon: '#d97b43', fog: '#9e5c3e',
    sunColor: '#ff964f', sunIntensity: 2.05, sunPos: [-32, 18, -16],
    hemiSky: '#d98957', hemiGround: '#3d2c28', hemiIntensity: 0.85,
    terrainLow: '#3b3332', terrainMid: '#5c463d', terrainHigh: '#87573f',
    waterColor: '#5c3322', waterLevel: -1.45, waterReflect: 0.35,
    relief: 2.6, terraceSteps: 0, riverWidth: 2.5, cloudOpacity: 0.45, cloudTint: '#d69772',
    landmarks: ['r5_blast_furnace', 'r5_rail_turntable', 'r5_tank_farm'],
    introAir: ['interceptor'],
    airPool: ['weaver', 'diver', 'splitter', 'shutter', 'interceptor'],
    groundPool: ['train', 'turret', 'crawler', 'fueldepot', 'radar'],
    caches: 2,
  },
  {
    id: 6, act: 2, name: 'Frostpass', subtitle: 'Frostbound Cryo Works',
    seed: 6099, timeOfDay: 'Alpine Blue Hour', weather: 'snow',
    skyZenith: '#284575', skyHorizon: '#b9d4ee', fog: '#a3c1de',
    sunColor: '#e0eeff', sunIntensity: 1.95, sunPos: [30, 32, 24],
    hemiSky: '#cfe2f7', hemiGround: '#4e5d6e', hemiIntensity: 1.05,
    terrainLow: '#5a6b73', terrainMid: '#c4d4e0', terrainHigh: '#eef5fa',
    waterColor: '#3a6c8a', waterLevel: -0.90, waterReflect: 0.76,
    relief: 5.4, terraceSteps: 0, riverWidth: 4.5, cloudOpacity: 0.48, cloudTint: '#e3effa',
    landmarks: ['r6_alpine_viaduct', 'r6_cablecar_pylon', 'r6_frozen_spillway'],
    introAir: ['gunship'],
    airPool: ['dart', 'diver', 'shutter', 'interceptor', 'gunship'],
    groundPool: ['train', 'turret', 'sam', 'crawler', 'radar'],
    caches: 2,
    hasBoss: 2,
  },
  {
    id: 7, act: 3, name: 'Azure Shoals', subtitle: 'Reactor Lagoon',
    seed: 7121, timeOfDay: 'Tropical Midday', weather: 'clear',
    skyZenith: '#1478bd', skyHorizon: '#a8eef5', fog: '#94e3eb',
    sunColor: '#fffbe6', sunIntensity: 2.70, sunPos: [8, 62, 12],
    hemiSky: '#b5f3fa', hemiGround: '#248f85', hemiIntensity: 1.0,
    terrainLow: '#f0dfad', terrainMid: '#48995a', terrainHigh: '#2f7344',
    waterColor: '#12a3b3', waterLevel: 0.45, waterReflect: 0.92,
    relief: 2.2, terraceSteps: 0, riverWidth: 14.0, cloudOpacity: 0.28, cloudTint: '#ffffff',
    landmarks: ['r7_seaplane_hangar', 'r7_coral_atoll', 'r7_fuel_jetty'],
    introAir: ['minelayer'],
    airPool: ['weaver', 'splitter', 'interceptor', 'gunship', 'minelayer'],
    groundPool: ['gunboat', 'turret', 'sam', 'radar', 'fueldepot'],
    caches: 2,
  },
  {
    id: 8, act: 3, name: 'Brimstone Shelf', subtitle: 'Obsidian Magma Forge',
    seed: 8147, timeOfDay: 'Volcanic Twilight', weather: 'ash',
    skyZenith: '#361f2c', skyHorizon: '#bf4c28', fog: '#7d3424',
    sunColor: '#ff7b3b', sunIntensity: 1.95, sunPos: [-24, 22, -26],
    hemiSky: '#d46c44', hemiGround: '#2e1d1c', hemiIntensity: 0.80,
    terrainLow: '#2b2629', terrainMid: '#453b3d', terrainHigh: '#694e46',
    waterColor: '#e65314', waterLevel: -0.75, waterReflect: 0.40, emissiveWater: true,
    relief: 4.3, terraceSteps: 0, riverWidth: 4.8, cloudOpacity: 0.44, cloudTint: '#ba7763',
    landmarks: ['r8_geothermal_dome', 'r8_obsidian_drill', 'r8_magma_arch'],
    introAir: ['mirror'],
    airPool: ['diver', 'shutter', 'gunship', 'minelayer', 'mirror'],
    groundPool: ['shieldgen', 'turret', 'crawler', 'sam', 'fueldepot'],
    caches: 2,
  },
  {
    id: 9, act: 3, name: 'Tidal Spire', subtitle: 'Drowned Megacity',
    seed: 9173, timeOfDay: 'Silver-Teal Dawn', weather: 'mist',
    skyZenith: '#3c5f6e', skyHorizon: '#c5ded9', fog: '#a9c7c2',
    sunColor: '#ffe7cc', sunIntensity: 1.85, sunPos: [36, 20, 14],
    hemiSky: '#cde3df', hemiGround: '#3d5259', hemiIntensity: 0.95,
    terrainLow: '#6e7c7d', terrainMid: '#969e98', terrainHigh: '#c7c4b5',
    waterColor: '#366f78', waterLevel: 0.30, waterReflect: 0.90,
    relief: 3.1, terraceSteps: 2, riverWidth: 11.5, cloudOpacity: 0.50, cloudTint: '#dcebe8',
    landmarks: ['r9_sunken_clocktower', 'r9_broken_freeway', 'r9_flooded_rotunda'],
    introAir: [],
    airPool: ['splitter', 'shutter', 'interceptor', 'minelayer', 'mirror'],
    groundPool: ['gunboat', 'shieldgen', 'turret', 'radar', 'sam'],
    caches: 2,
    hasBoss: 3,
  },
  {
    id: 10, act: 4, name: 'Mirage Basin', subtitle: 'Mirror Array Flats',
    seed: 10211, timeOfDay: 'Blinding Midday', weather: 'heat',
    skyZenith: '#487cb8', skyHorizon: '#f5efe1', fog: '#e8e0cf',
    sunColor: '#fffdf2', sunIntensity: 2.60, sunPos: [10, 64, 6],
    hemiSky: '#f7f2e6', hemiGround: '#b5a78f', hemiIntensity: 1.0,
    terrainLow: '#ded7c5', terrainMid: '#ebe5d5', terrainHigh: '#c7b899',
    waterColor: '#7cb5ba', waterLevel: -1.80, waterReflect: 0.60,
    relief: 1.4, terraceSteps: 0, riverWidth: 2.2, cloudOpacity: 0.14, cloudTint: '#ffffff',
    landmarks: ['r10_radio_array', 'r10_hatch_ring', 'r10_crawler_yard'],
    introAir: ['harrier'],
    airPool: ['interceptor', 'gunship', 'minelayer', 'mirror', 'harrier'],
    groundPool: ['silo', 'shieldgen', 'crawler', 'radar', 'turret'],
    caches: 2,
  },
  {
    id: 11, act: 4, name: 'Canopy Gorge', subtitle: 'Overgrown Arbor Works',
    seed: 11239, timeOfDay: 'Dappled Golden Hour', weather: 'clear',
    skyZenith: '#39617a', skyHorizon: '#e8b974', fog: '#cfa56d',
    sunColor: '#ffd48c', sunIntensity: 2.25, sunPos: [-34, 28, 20],
    hemiSky: '#edd09f', hemiGround: '#3d4f29', hemiIntensity: 0.88,
    terrainLow: '#36542b', terrainMid: '#57462e', terrainHigh: '#825236',
    waterColor: '#2a7573', waterLevel: -0.45, waterReflect: 0.78,
    relief: 4.5, terraceSteps: 0, riverWidth: 5.8, cloudOpacity: 0.30, cloudTint: '#ffe8c2',
    landmarks: ['r11_hydro_dam', 'r11_timber_flume', 'r11_cliff_bunker'],
    introAir: [],
    airPool: ['diver', 'shutter', 'gunship', 'mirror', 'harrier'],
    groundPool: ['bunker', 'silo', 'shieldgen', 'turret', 'fueldepot'],
    caches: 2,
  },
  {
    id: 12, act: 4, name: 'Stratus Span', subtitle: 'Cloud-Sea Gantries',
    seed: 12263, timeOfDay: 'Copper-Violet Sunset', weather: 'clouds',
    skyZenith: '#4c3e78', skyHorizon: '#f28c68', fog: '#d98878',
    sunColor: '#ff9c6e', sunIntensity: 2.20, sunPos: [38, 16, -12],
    hemiSky: '#f0a38b', hemiGround: '#544a6e', hemiIntensity: 0.95,
    terrainLow: '#7d738a', terrainMid: '#a89ba8', terrainHigh: '#d9c4bc',
    waterColor: '#d9a49c', waterLevel: -0.20, waterReflect: 0.50,
    relief: 3.4, terraceSteps: 0, riverWidth: 16.0, cloudOpacity: 0.78, cloudTint: '#ffd2bd',
    landmarks: ['r12_wind_turbines', 'r12_skybridge_span', 'r12_mooring_tower'],
    introAir: [],
    airPool: ['splitter', 'interceptor', 'gunship', 'minelayer', 'mirror', 'harrier'],
    groundPool: ['bunker', 'silo', 'shieldgen', 'radar', 'sam'],
    caches: 2,
    hasBoss: 4,
  },
  {
    id: 13, act: 5, name: 'Iron Scar', subtitle: 'Scrap Pit in a Storm',
    seed: 13291, timeOfDay: 'Crimson Storm Twilight', weather: 'rain',
    skyZenith: '#3b243d', skyHorizon: '#a64d59', fog: '#753c48',
    sunColor: '#f0868b', sunIntensity: 1.75, sunPos: [-28, 24, -18],
    hemiSky: '#bd6d78', hemiGround: '#332826', hemiIntensity: 0.85,
    terrainLow: '#3d3330', terrainMid: '#634d42', terrainHigh: '#8c6954',
    waterColor: '#4a383a', waterLevel: -1.35, waterReflect: 0.45,
    relief: 4.9, terraceSteps: 6, riverWidth: 3.0, cloudOpacity: 0.58, cloudTint: '#a86b75',
    landmarks: ['r13_bucket_excavator', 'r13_floodlight_tower', 'r13_trench_bastion'],
    introAir: [],
    airPool: ['shutter', 'interceptor', 'gunship', 'minelayer', 'mirror', 'harrier'],
    groundPool: ['bunker', 'silo', 'shieldgen', 'train', 'crawler', 'turret'],
    caches: 2,
  },
  {
    id: 14, act: 5, name: 'Whiteout Bastion', subtitle: 'Aurora Ice Station',
    seed: 14321, timeOfDay: 'Aurora Polar Twilight', weather: 'snow',
    skyZenith: '#18384a', skyHorizon: '#48b89b', fog: '#3a7a78',
    sunColor: '#9ef2d8', sunIntensity: 1.70, sunPos: [20, 26, -24],
    hemiSky: '#6cd9bc', hemiGround: '#2f4b5e', hemiIntensity: 0.95,
    terrainLow: '#4f738a', terrainMid: '#96bfd4', terrainHigh: '#d8eef7',
    waterColor: '#1b475c', waterLevel: -0.30, waterReflect: 0.86,
    relief: 4.1, terraceSteps: 0, riverWidth: 6.5, cloudOpacity: 0.46, cloudTint: '#9de0d1',
    landmarks: ['r14_icebreaker_dock', 'r14_heated_radome', 'r14_glacier_causeway'],
    introAir: [],
    airPool: ['diver', 'shutter', 'interceptor', 'gunship', 'minelayer', 'mirror', 'harrier'],
    groundPool: ['silo', 'bunker', 'shieldgen', 'gunboat', 'radar', 'sam'],
    caches: 2,
  },
  {
    id: 15, act: 5, name: 'Aurelia Core', subtitle: 'The Solar Spire Citadel',
    seed: 15359, timeOfDay: 'Bronze Solar Eclipse', weather: 'eclipse',
    skyZenith: '#2b241c', skyHorizon: '#d99e3f', fog: '#946d34',
    sunColor: '#ffd066', sunIntensity: 2.30, sunPos: [0, 34, -36],
    hemiSky: '#e8ba66', hemiGround: '#4a3d2d', hemiIntensity: 0.90,
    terrainLow: '#5e5344', terrainMid: '#9c8c72', terrainHigh: '#d6c59c',
    waterColor: '#7a5c28', waterLevel: -1.10, waterReflect: 0.78,
    relief: 3.6, terraceSteps: 4, riverWidth: 4.2, cloudOpacity: 0.34, cloudTint: '#e8c47a',
    landmarks: ['r15_solar_collector', 'r15_grand_causeway', 'r15_sovereign_spire'],
    introAir: [],
    airPool: ['shutter', 'interceptor', 'gunship', 'minelayer', 'mirror', 'harrier', 'escort'],
    groundPool: ['bunker', 'silo', 'shieldgen', 'radar', 'turret', 'fueldepot'],
    caches: 2,
    hasBoss: 5,
  },
];

// 11 Air Machine Archetypes
export const AIR_TYPES = {
  dart:        { name: 'Swift Dart',       hp: 1.0,  score: 120,  r: 1.05, speed: 12.5, fireCd: 2.6, desc: 'Delta scout flying in V-formations' },
  weaver:      { name: 'Ribbon Weaver',    hp: 1.5,  score: 180,  r: 1.15, speed: 10.2, fireCd: 2.3, desc: 'Twin-boom craft weaving across lanes' },
  diver:       { name: 'Stoop Diver',      hp: 1.8,  score: 240,  r: 1.15, speed: 11.0, fireCd: 2.4, desc: 'Telegraphs with wing flash then stoops' },
  splitter:    { name: 'Tri-Split Pod',    hp: 2.8,  score: 300,  r: 1.35, speed: 8.6,  fireCd: 2.8, desc: 'Splits into 3 agile shard-drones' },
  shutter:     { name: 'Aegis Shutter',    hp: 2.6,  score: 360,  r: 1.30, speed: 8.0,  fireCd: 2.5, desc: 'Armored petals deflect gunfire until open' },
  interceptor: { name: 'Needle Striker',   hp: 1.6,  score: 280,  r: 1.05, speed: 17.5, fireCd: 1.9, desc: 'High-speed curved flanking intercept' },
  gunship:     { name: 'Broadside Cruiser',hp: 5.5,  score: 650,  r: 2.05, speed: 6.2,  fireCd: 2.4, desc: 'Heavy twin-rotor gunship firing spreads' },
  minelayer:   { name: 'Cinder Minelayer', hp: 4.0,  score: 480,  r: 1.65, speed: 7.4,  fireCd: 2.6, desc: 'Drops proximity air-mines bursting 4 ways' },
  mirror:      { name: 'Prism Reflector',  hp: 2.6,  score: 420,  r: 1.30, speed: 9.2,  fireCd: 2.5, desc: 'Reflects frontal shots when baffle glows' },
  harrier:     { name: 'Skirmish Dodger',  hp: 2.0,  score: 450,  r: 1.15, speed: 12.2, fireCd: 2.4, desc: 'Sidesteps incoming gunfire in bursts' },
  warden:      { name: 'Warden Sentinel',  hp: 120,  score: 4000, r: 2.7,  speed: 5.5,  fireCd: 1.6, elite: true, desc: 'Mid-region elite: heavy plating, three fire patterns' },
  escort:      { name: 'Beacon Drone',     hp: 1.4,  score: 200,  r: 0.95, speed: 13.5, fireCd: 2.1, desc: 'Radar-summoned agile flanker' },
};

// 11 Ground Target Archetypes
export const GROUND_TYPES = {
  turret:    { name: 'Flak Emplacement', hp: 1.0, score: 200,  r: 1.75, fireCd: 2.8, mobile: false, desc: 'Rotating twin-barrel AA pillbox' },
  fueldepot: { name: 'Fuel Depot',       hp: 1.0, score: 250,  r: 2.00, fireCd: 99,  mobile: false, explosive: true, desc: 'Chain-reacts on bomb impact' },
  crawler:   { name: 'Treaded Crawler',  hp: 1.0, score: 300,  r: 1.80, fireCd: 2.9, mobile: true,  desc: 'Moving armor requiring sight lead' },
  sam:       { name: 'SAM Launcher',     hp: 1.0, score: 340,  r: 1.85, fireCd: 3.4, mobile: false, desc: 'Fires curving smoke-trailed missiles' },
  radar:     { name: 'Relay Radar',      hp: 1.0, score: 420,  r: 1.95, fireCd: 5.5, mobile: false, desc: 'Calls aerial reinforcements until bombed' },
  gunboat:   { name: 'Patrol Gunboat',   hp: 1.5, score: 380,  r: 2.20, fireCd: 2.7, mobile: true,  naval: true, desc: 'Armored watercraft with deck cannon' },
  train:     { name: 'Armored Train',    hp: 2.0, score: 520,  r: 2.35, fireCd: 2.5, mobile: true,  desc: 'Multi-car armored rail battery' },
  shieldgen: { name: 'Aegis Pylon',      hp: 1.0, score: 500,  r: 1.90, fireCd: 99,  mobile: false, shieldsRadius: 8.5, desc: 'Shields nearby ground units from bombs' },
  silo:      { name: 'Launch Silo',      hp: 2.0, score: 620,  r: 2.25, fireCd: 4.6, mobile: false, desc: 'Opens hatch for heavy radial salvo' },
  bunker:    { name: 'Command Bunker',   hp: 2.2, score: 780,  r: 2.60, fireCd: 3.6, mobile: false, desc: 'Reinforced multi-hit blockhouse' },
  cache:     { name: 'Hidden Cache',     hp: 1.0, score: 1000, r: 2.15, fireCd: 99,  mobile: false, hidden: true, desc: 'Invisible until swept by bomb sight' },
};

// 5 Multi-Part Act Bosses
export const BOSS_DEFS = [
  {
    act: 1, id: 'iron_leviathan', name: 'IRON LEVIATHAN', subtitle: 'Amphibious Sea-Wall Dreadnought',
    score: 12000, coreHp: 38,
    parts: [
      { id: 'turret_fl', label: 'Port Deck Turret',    ox: -6.2, oz:  2.2, hp: 14, r: 2.0, kind: 'ground', fire: 'aimed' },
      { id: 'turret_fr', label: 'Starboard Deck Turret',ox:  6.2, oz:  2.2, hp: 14, r: 2.0, kind: 'ground', fire: 'aimed' },
      { id: 'aa_bl',     label: 'Port AA Tower',       ox: -4.2, oz: -3.2, hp: 16, r: 1.9, kind: 'air',    fire: 'fan3' },
      { id: 'aa_br',     label: 'Starboard AA Tower',  ox:  4.2, oz: -3.2, hp: 16, r: 1.9, kind: 'air',    fire: 'fan3' },
      { id: 'core',      label: 'Bow Reactor Core',    ox:  0.0, oz:  0.0, hp: 38, r: 2.6, kind: 'both',   isCore: true, fire: 'radial' },
    ],
  },
  {
    act: 2, id: 'colossus_express', name: 'COLOSSUS EXPRESS', subtitle: 'Armored Viaduct Rail Fortress',
    score: 18000, coreHp: 52,
    parts: [
      { id: 'prow_gun',   label: 'Locomotive Prow Cannon', ox: -7.5, oz:  0.5, hp: 18, r: 2.1, kind: 'both',   fire: 'fan3' },
      { id: 'missile_car',label: 'Missile Tender',         ox: -2.8, oz: -1.8, hp: 18, r: 2.0, kind: 'ground', fire: 'missile' },
      { id: 'shield_car', label: 'Shield Flatcar',         ox:  3.0, oz: -1.8, hp: 14, r: 2.1, kind: 'both',   fire: 'aimed', shieldsCore: true },
      { id: 'flak_rear',  label: 'Flak Caboose',           ox:  7.6, oz:  0.5, hp: 16, r: 2.1, kind: 'air',    fire: 'fan3' },
      { id: 'core',       label: 'Furnace Core',           ox:  0.0, oz:  0.6, hp: 46, r: 2.6, kind: 'both',   isCore: true, fire: 'sweep' },
    ],
  },
  {
    act: 3, id: 'typhoon_bastion', name: 'TYPHOON BASTION', subtitle: 'Rotating Offshore Sea-Rig',
    score: 25000, coreHp: 68,
    parts: [
      { id: 'ring_0', label: 'Perimeter Turret N',  ox:  0.0, oz: -5.2, hp: 18, r: 1.9, kind: 'both',   orbit: 5.4, angle: 0, fire: 'aimed', shieldsCore: true },
      { id: 'ring_1', label: 'Perimeter Turret E',  ox:  5.2, oz:  0.0, hp: 18, r: 1.9, kind: 'air',    orbit: 5.4, angle: Math.PI * 0.5, fire: 'fan3' },
      { id: 'ring_2', label: 'Perimeter Turret S',  ox:  0.0, oz:  5.2, hp: 18, r: 1.9, kind: 'ground', orbit: 5.4, angle: Math.PI, fire: 'missile' },
      { id: 'ring_3', label: 'Perimeter Turret W',  ox: -5.2, oz:  0.0, hp: 18, r: 1.9, kind: 'air',    orbit: 5.4, angle: Math.PI * 1.5, fire: 'fan3' },
      { id: 'core',   label: 'Sub-Surface Silo Core',ox: 0.0, oz:  0.0, hp: 68, r: 2.8, kind: 'both',   isCore: true, fire: 'spiral' },
    ],
  },
  {
    act: 4, id: 'aegis_monolith', name: 'AEGIS MONOLITH', subtitle: 'Tri-Wing Cloud-Sea Carrier',
    score: 34000, coreHp: 84,
    parts: [
      { id: 'wing_l',    label: 'Port Shield Emitter',      ox: -8.0, oz:  1.4, hp: 16, r: 2.2, kind: 'air',  fire: 'fan3', shieldsCore: true },
      { id: 'wing_r',    label: 'Starboard Shield Emitter', ox:  8.0, oz:  1.4, hp: 16, r: 2.2, kind: 'air',  fire: 'fan3', shieldsCore: true },
      { id: 'catapult_l',label: 'Port Fighter Catapult',    ox: -4.2, oz: -2.6, hp: 18, r: 2.0, kind: 'both', fire: 'spawn' },
      { id: 'catapult_r',label: 'Starboard Catapult',       ox:  4.2, oz: -2.6, hp: 18, r: 2.0, kind: 'both', fire: 'spawn' },
      { id: 'core',      label: 'Gyroscope Command Core',   ox:  0.0, oz:  0.2, hp: 62, r: 2.8, kind: 'both', isCore: true, fire: 'sweep' },
    ],
  },
  {
    act: 5, id: 'solaris_sovereign', name: 'SOLARIS SOVEREIGN', subtitle: 'Eclipse Citadel Engine',
    score: 50000, coreHp: 115,
    parts: [
      { id: 'bastion_nw', label: 'NW Bastion Pylon',    ox: -7.5, oz: -3.2, hp: 18, r: 2.1, kind: 'both',   fire: 'missile', shieldsCore: true },
      { id: 'bastion_ne', label: 'NE Bastion Pylon',    ox:  7.5, oz: -3.2, hp: 18, r: 2.1, kind: 'both',   fire: 'missile', shieldsCore: true },
      { id: 'bastion_sw', label: 'SW Carapace Battery', ox: -6.2, oz:  3.0, hp: 20, r: 2.1, kind: 'air',    fire: 'fan3' },
      { id: 'bastion_se', label: 'SE Carapace Battery', ox:  6.2, oz:  3.0, hp: 20, r: 2.1, kind: 'air',    fire: 'fan3' },
      { id: 'ring_n',     label: 'Interceptor Bay',     ox:  0.0, oz: -4.8, hp: 22, r: 2.2, kind: 'both',   fire: 'spawn' },
      { id: 'core',       label: 'Solar Engine Core',   ox:  0.0, oz:  0.0, hp: 72, r: 3.1, kind: 'both',   isCore: true, fire: 'finale' },
    ],
  },
];

// 42 Original Achievements across Bronze (10), Silver (25), Gold (50), Platinum (100)
export const ACHIEVEMENT_DEFS = [
  // Campaign Progress (7)
  { id: 'first_sortie',    name: 'Wings Unfolded',       tier: 'bronze',   pts: 10,  cat: 'Campaign',  target: 1,   desc: 'Clear Region 1: Veridian Basin' },
  { id: 'act1_clear',      name: 'Frontier Breached',    tier: 'bronze',   pts: 10,  cat: 'Campaign',  target: 1,   desc: 'Complete Act 1' },
  { id: 'act2_clear',      name: 'Iron Corridor',        tier: 'silver',   pts: 25,  cat: 'Campaign',  target: 1,   desc: 'Complete Act 2' },
  { id: 'act3_clear',      name: 'Caldera Crossing',     tier: 'silver',   pts: 25,  cat: 'Campaign',  target: 1,   desc: 'Complete Act 3' },
  { id: 'act4_clear',      name: 'Above the Stratus',    tier: 'gold',     pts: 50,  cat: 'Campaign',  target: 1,   desc: 'Complete Act 4' },
  { id: 'campaign_clear',  name: 'Corridor Reopened',    tier: 'gold',     pts: 50,  cat: 'Campaign',  target: 1,   desc: 'Complete all 5 Acts and defeat Solaris Sovereign' },
  { id: 'hard_clear',      name: 'Ace of Aurelia',       tier: 'platinum', pts: 100, cat: 'Campaign',  target: 1,   desc: 'Clear the full Campaign on HARD difficulty' },

  // Bosses & No-Hit Bosses (10)
  { id: 'boss1_kill',      name: 'Hullbreaker',          tier: 'bronze',   pts: 10,  cat: 'Bosses',    target: 1,   desc: 'Destroy Iron Leviathan' },
  { id: 'boss2_kill',      name: 'Off the Rails',        tier: 'bronze',   pts: 10,  cat: 'Bosses',    target: 1,   desc: 'Destroy Colossus Express' },
  { id: 'boss3_kill',      name: 'Eye of the Squall',    tier: 'silver',   pts: 25,  cat: 'Bosses',    target: 1,   desc: 'Destroy Typhoon Bastion' },
  { id: 'boss4_kill',      name: 'Cloudbreaker',         tier: 'silver',   pts: 25,  cat: 'Bosses',    target: 1,   desc: 'Destroy Aegis Monolith' },
  { id: 'boss5_kill',      name: 'Eclipse Extinguished', tier: 'gold',     pts: 50,  cat: 'Bosses',    target: 1,   desc: 'Destroy Solaris Sovereign' },
  { id: 'boss1_nohit',     name: 'Dry Seawall',          tier: 'silver',   pts: 25,  cat: 'Bosses',    target: 1,   desc: 'Defeat Iron Leviathan without taking a hit' },
  { id: 'boss2_nohit',     name: 'Clean Track',          tier: 'silver',   pts: 25,  cat: 'Bosses',    target: 1,   desc: 'Defeat Colossus Express without taking a hit' },
  { id: 'boss3_nohit',     name: 'Calm Waters',          tier: 'gold',     pts: 50,  cat: 'Bosses',    target: 1,   desc: 'Defeat Typhoon Bastion without taking a hit' },
  { id: 'boss4_nohit',     name: 'Untouched Canopy',     tier: 'gold',     pts: 50,  cat: 'Bosses',    target: 1,   desc: 'Defeat Aegis Monolith without taking a hit' },
  { id: 'boss5_nohit',     name: 'Solar Ghost',          tier: 'platinum', pts: 100, cat: 'Bosses',    target: 1,   desc: 'Defeat Solaris Sovereign without taking a hit', hidden: true },

  // Skill: Chains, Bombing, No-Damage (9)
  { id: 'chain_10',        name: 'Cadence Lock',         tier: 'bronze',   pts: 10,  cat: 'Skill',     target: 10,  desc: 'Reach a x10 kill chain' },
  { id: 'chain_25',        name: 'Relentless Sortie',    tier: 'silver',   pts: 25,  cat: 'Skill',     target: 25,  desc: 'Reach a x25 kill chain' },
  { id: 'chain_50',        name: 'Sky Maestro',          tier: 'gold',     pts: 50,  cat: 'Skill',     target: 50,  desc: 'Reach a x50 kill chain' },
  { id: 'bomb_sharpshooter',name: 'Pinpoint Sight',      tier: 'silver',   pts: 25,  cat: 'Skill',     target: 1,   desc: 'Clear a region with 75%+ bomb accuracy (min 8 bombs)' },
  { id: 'nodmg_region',    name: 'Pristine Ceramic',     tier: 'silver',   pts: 25,  cat: 'Skill',     target: 1,   desc: 'Clear any region without taking damage' },
  { id: 'nodmg_act',       name: 'Flawless Sector',      tier: 'gold',     pts: 50,  cat: 'Skill',     target: 1,   desc: 'Clear all 3 regions of an Act without taking damage' },
  { id: 'no_restart_clear',name: 'Single Ticket',        tier: 'platinum', pts: 100, cat: 'Skill',     target: 1,   desc: 'Finish the Campaign with zero checkpoint restarts', hidden: true },
  { id: 'chain_reaction',  name: 'Domino Ordnance',      tier: 'bronze',   pts: 10,  cat: 'Skill',     target: 1,   desc: 'Destroy 3+ ground targets from one Fuel Depot blast' },
  { id: 'moving_lead',     name: 'Leading the Target',   tier: 'bronze',   pts: 10,  cat: 'Skill',     target: 15,  desc: 'Bomb 15 moving Crawlers, Trains, or Gunboats' },

  // Discovery: Hidden Caches & Secrets (5)
  { id: 'cache_first',     name: 'Cartographer Eye',     tier: 'bronze',   pts: 10,  cat: 'Discovery', target: 1,   desc: 'Uncover and bomb your first Hidden Cache' },
  { id: 'cache_10',        name: 'Deep Survey',          tier: 'silver',   pts: 25,  cat: 'Discovery', target: 10,  desc: 'Uncover 10 Hidden Caches across runs' },
  { id: 'cache_all_regions',name: 'Every Stone Turned',  tier: 'gold',     pts: 50,  cat: 'Discovery', target: 15,  desc: 'Find at least one Hidden Cache in all 15 regions' },
  { id: 'radar_silencer',  name: 'Signal Blackout',      tier: 'bronze',   pts: 10,  cat: 'Discovery', target: 10,  desc: 'Bomb 10 Relay Radar Towers before reinforcements arrive' },
  { id: 'shield_breaker',  name: 'Field Collapse',       tier: 'silver',   pts: 25,  cat: 'Discovery', target: 8,   desc: 'Destroy 8 Aegis Shield Pylons' },

  // Style & Arsenal (5)
  { id: 'max_arsenal',     name: 'Full Ordnance',        tier: 'bronze',   pts: 10,  cat: 'Style',     target: 1,   desc: 'Upgrade both Rail-Gun and Bombs to max level in one run' },
  { id: 'special_sweep',   name: 'Solar Sweep',          tier: 'bronze',   pts: 10,  cat: 'Style',     target: 1,   desc: 'Clear 8+ threats with a single Tempest Pulse special' },
  { id: 'mirror_master',   name: 'Angle of Incidence',   tier: 'silver',   pts: 25,  cat: 'Style',     target: 10,  desc: 'Destroy 10 Prism Reflectors without triggering a ricochet' },
  { id: 'loop2_entry',     name: 'Second Wind',          tier: 'gold',     pts: 50,  cat: 'Style',     target: 1,   desc: 'Clear a region in Loop 2', hidden: true },
  { id: 'score_250k',      name: 'Quarter Million',      tier: 'gold',     pts: 50,  cat: 'Style',     target: 250000, desc: 'Reach 250,000 points in a single ranked run' },

  // Endurance, Daily & Co-op (6)
  { id: 'patrol_5m',       name: 'Long Watch',           tier: 'bronze',   pts: 10,  cat: 'Endurance', target: 300, desc: 'Survive 5 minutes in Long Patrol' },
  { id: 'patrol_12m',      name: 'Iron Stamina',         tier: 'gold',     pts: 50,  cat: 'Endurance', target: 720, desc: 'Survive 12 minutes in Long Patrol' },
  { id: 'daily_first',     name: 'Daily Briefing',       tier: 'bronze',   pts: 10,  cat: 'Daily',     target: 1,   desc: 'Complete a Daily Run' },
  { id: 'daily_streak3',   name: 'Three-Day Pilot',      tier: 'silver',   pts: 25,  cat: 'Daily',     target: 3,   desc: 'Play Daily Runs on 3 consecutive days' },
  { id: 'coop_sortie',     name: 'Wingman Formation',    tier: 'bronze',   pts: 10,  cat: 'Co-op',     target: 1,   desc: 'Complete a region in 2-Player Co-op (local or online)' },
  { id: 'coop_boss',       name: 'Twin Talons',          tier: 'silver',   pts: 25,  cat: 'Co-op',     target: 1,   desc: 'Defeat an Act Boss in 2-Player Co-op' },

  // v3 Morph Arsenal (8)
  { id: 'morph_first',     name: 'Shape Shifter',        tier: 'bronze',   pts: 10,  cat: 'Arsenal',   target: 1,   desc: 'Drop to Prowler form and wreck a ground machine with the deck cannon' },
  { id: 'prowler_60',      name: 'Deck Runner',          tier: 'silver',   pts: 25,  cat: 'Arsenal',   target: 60,  desc: 'Destroy 60 ground machines with the Prowler cannon across runs' },
  { id: 'salvage_40',      name: 'Scrap Baron',          tier: 'silver',   pts: 25,  cat: 'Arsenal',   target: 40,  desc: 'Collect 40 Salvage Cores across runs' },
  { id: 'overdrive_first', name: 'Redline',              tier: 'bronze',   pts: 10,  cat: 'Arsenal',   target: 1,   desc: 'Fill the meter and trigger Overdrive' },
  { id: 'overdrive_10',    name: 'Past the Stops',       tier: 'silver',   pts: 25,  cat: 'Arsenal',   target: 10,  desc: 'Trigger Overdrive 10 times across runs' },
  { id: 'warden_first',    name: 'Sentinel Down',        tier: 'bronze',   pts: 10,  cat: 'Arsenal',   target: 1,   desc: 'Destroy a Warden Sentinel before it withdraws' },
  { id: 'warden_15',       name: 'Warden Hunter',        tier: 'gold',     pts: 50,  cat: 'Arsenal',   target: 15,  desc: 'Destroy 15 Warden Sentinels across runs' },
  { id: 'full_wing',       name: 'Full Wing',            tier: 'silver',   pts: 25,  cat: 'Arsenal',   target: 1,   desc: 'Fly with two Wing Drones and twin Seeker racks at the same time' },
];

export const MAX_ACHIEVEMENT_POINTS = ACHIEVEMENT_DEFS.reduce((s, a) => s + a.pts, 0);
