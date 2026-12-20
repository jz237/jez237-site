import { resetFlight, maneuver } from './maneuvers.js?v=21';
// Talonfall 2026 — Fixed-Step Deterministic Simulation Engine (60 Hz, Zero DOM / Zero Three.js)
import {
  PLAYFIELD, FIXED_DT, REGIONS, AIR_TYPES, GROUND_TYPES, BOSS_DEFS,
  DIFFICULTY_MULT, getRampRow, UPGRADES,
  CHAIN_WINDOW, chainMultiplier,
} from './config.js?v=21';
import { mulberry32, sampleBlendedTerrain, getRegionById } from './rng.js?v=21';
import { surfaceAt, stageKindAt, regLenOf, SPAN, STAGE, G as GROUND_OUT } from './ground.js?v=21';

const FORMATIONS = [
  'v_flight', 'diagonal_echelon', 'pincer_flanks', 'staggered_line',
  'chevron_drop', 'cross_weave', 'escort_diamond', 'twin_column',
  'sweeping_arc', 'high_low_split',
];

function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
function dist2(ax, az, bx, bz) { const dx = ax - bx, dz = az - bz; return dx * dx + dz * dz; }

export function createSim(options = {}) {
  const mode = options.mode || 'campaign'; // 'campaign' | 'endless' | 'daily' | 'practice' | 'demo'
  const difficulty = mode === 'daily' ? 'normal' : (options.difficulty || 'normal');
  const startRegion = clamp(options.startRegion || 1, 1, 15);
  const startAct = Math.ceil(startRegion / 3);
  const seed = (options.seed >>> 0) || (0x5a7f19c3 ^ (startRegion * 2654435761)) >>> 0;
  const coop = !!options.coop;
  const featureMachine = options.featureMachine || null;
  const bossOnly = options.bossOnly || 0; // 1..5 to jump directly into an Act Boss
  const regionDuration = options.regionDuration || PLAYFIELD.REGION_DURATION;
  const dm = DIFFICULTY_MULT[difficulty] || DIFFICULTY_MULT.normal;

  let rngSeed = seed;
  let rng = mulberry32(rngSeed);
  const nextRand = () => {
    rngSeed = (rngSeed + 0x6d2b79f5) | 0;
    return rng();
  };

  function makePlayer(index) {
    const motion = {}; resetFlight(motion);
    const offset = coop ? (index === 0 ? -4.5 : 4.5) : 0;
    return {
      ...motion, id: index,
      alive: true,
      x: offset,
      z: 14.5,
      vx: 0,
      vz: 0,
      bank: 0,
      pitch: 0,
      lives: dm.startLives,
      shield: dm.startShield,
      maxShield: 3,
      gunLevel: 1,     // 1..4
      bombLevel: 1,    // 1..3
      specials: 2,
      maxSpecials: 4,
      gunCd: 0,
      bombCd: 0,
      specialCd: 0,
      invuln: 2.0,
      respawnTimer: 0,
      sightX: offset,
      sightZ: 14.5 - PLAYFIELD.SIGHT_LEAD,
      sightLocked: false,
      sightOverHidden: false,
      prevSightLocked: false,
      bombsFiredRegion: 0,
      bombsHitRegion: 0,
      hitsTakenRegion: 0,
      hitsTakenBoss: 0,
      hitsTakenAct: 0,
      // v3: morphing strike craft (flyer <-> ground prowler), wing drones, seeker missiles
      form: 'air',       // 'air' | 'ground'
      morphT: 0,         // 0 = flyer, 1 = prowler (eases over ~0.28s)
      morphCd: 0,
      morphShield: 0,    // brief phase-shift invulnerability while changing form
      prevMorph: false,
      turretAngle: 0,    // prowler cannon heading (0 = up the screen)
      drones: 0,         // 0..2
      droneCd: 0,
      missileLevel: 0,   // 0..2
      missileCd: 0,
    };
  }
  const grounded = (p) => p.morphT >= 0.5;
  // ---- v3.6: the sim knows the ground. A point of the playfield (screen coordinates) is solid deck, open fluid or
  // nothing but air, and lies in a stage or on open ground (ground.js; the renderer builds the same shape). ----
  const LEN_K = regionDuration / PLAYFIELD.REGION_DURATION;
  function surfAt(x, screenZ) {
    const wz = state.worldZ - screenZ;
    // late in the hand-over the ground ahead already belongs to the next region, whose stages have not begun
    if (state.transitionBlend > 0.5) return surfaceAt(getRegionById(state.nextRegionId), wz + 1, x, wz, LEN_K);
    return surfaceAt(getRegionById(state.region), state.regionStartZ, x, wz, LEN_K);
  }
  // true where a sky stage has begun to take the ground away (screen z)
  function skyAt(screenZ) {
    if (state.transitionBlend > 0.3) return false;
    stageKindAt(getRegionById(state.region), state.regionStartZ, state.worldZ - screenZ, LEN_K);
    return GROUND_OUT.zT === 4 && GROUND_OUT.zK > 0.06;
  }
  // the footing a machine is built for: boats on fluid, everything else on the deck
  // (the whole footprint has to be on it, not just the middle: a turret half over the canal is no better)
  const FOOT = [[0, 0], [1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2]];
  function footOn(x, z, want) {
    for (const [dx, dz] of FOOT) if (surfAt(x + dx, z + dz).surface !== want) return false;
    return true;
  }
  function findFooting(x, z, want) {
    const here = surfAt(x, z).surface;
    if (here === 'air') return { x, surf: 'air' };
    for (const dx of [0, 2.5, -2.5, 5, -5, 7.5, -7.5, 10, -10, 12.5, -12.5]) {
      const nx = clamp(x + dx, -14.5, 14.5);
      if (footOn(nx, z, want)) return { x: nx, surf: want };
    }
    // nothing of the kind in reach: it gets a hull to suit where it is
    const other = want === 'land' ? 'water' : 'land';
    return { x, surf: footOn(x, z, other) || here === other ? other : want };
  }

  const state = {
    tick: 0,
    time: 0,
    mode,
    difficulty,
    coop,
    seed,
    ranked: options.ranked !== undefined ? !!options.ranked : (mode === 'campaign' || mode === 'endless' || mode === 'daily' || mode === 'coop'),
    isTest: !!options.isTest,
    isDemo: mode === 'demo' || !!options.isDemo,
    loop: options.loop || 1,
    region: startRegion,
    act: startAct,
    checkpoint: 0,
    regionTime: 0,
    regionDuration,
    worldZ: 0,           // Continuous north-bound scroll distance
    maxWorldZ: 0,        // furthest point reached (a prowler may back up a little way from it)
    scrollK: 1,          // 1 = rolling forward, 0 = held, negative = backing up
    brake: 6,            // seconds of hold left; refills while rolling
    brakeMax: 6,
    brakeHoldT: 0,
    regionStartZ: 0,
    transitionBlend: 0,  // 0..1 smooth blend into next region near region end
    nextRegionId: startRegion < 15 ? startRegion + 1 : 1,
    restarts: 0,
    score: 0,
    baseScore: 0,        // Score excluding chain bonuses (used for extra craft threshold!)
    chainBonusTotal: 0,
    nextExtraLifeAt: dm.extraLifeStep,
    chain: 0,
    maxChain: 0,
    chainTimer: 0,
    combatHeat: 0,       // 0..1 drives layered dynamic music
    adaptiveRank: 0,     // -0.15..+0.25 gentle performance-responsive wave modifier
    status: 'playing',   // 'playing' | 'boss_intro' | 'boss' | 'region_clear' | 'act_clear' | 'victory' | 'gameover'
    statusTimer: 0,
    bossIntroTimer: 0,
    boss: null,
    bossOnly,
    featureMachine,
    nextEntityId: 1,
    players: coop ? [makePlayer(0), makePlayer(1)] : [makePlayer(0)],
    airEnemies: [],
    groundEnemies: [],
    playerBullets: [],
    playerBombs: [],
    enemyShots: [],
    enemyMines: [],
    pickups: [],
    craters: [],
    landmarks: [],
    specialWaves: [],
    groundShots: [],     // prowler cannon rounds (travel along the deck)
    playerMissiles: [],  // seeker missiles (air or ground plane)
    salvage: [],         // data cores left on the deck by wrecked ground machines (prowler-only pick-up)
    overdrive: 0,        // 0..1 meter filled by kills and salvage
    overdriveTimer: 0,   // > 0 while OVERDRIVE is running
    wardenSpawned: false,
    stage: null,         // v3.6: the kind of stage the craft is in ('tunnel' | 'cave' | 'hall' | 'sky'), null on open ground
    skyLock: false,      // true above the clouds: there is no deck, so the craft cannot be a prowler
    rocks: [],           // cave rockfalls: { x, z, t (seconds to impact), dur, r }
    rockTimer: 3,
    gates: [],           // form gates: 'beam' (fly-height barrier, pass as prowler) and 'deck' (live plating, pass as flyer)
    gateTimer: 30,
    upgrades: {},        // bought between acts with salvage cores
    salvageBank: 0,
    overdriveMax: 8,
    events: [],          // Per-tick event stream for render, audio, achievements
    regionMedals: [],
    stats: {
      airKills: 0,
      groundKills: 0,
      bossKills: 0,
      cachesFound: 0,
      cacheRegions: new Set(),
      radarsSilenced: 0,
      shieldsBroken: 0,
      movingGroundBombed: 0,
      mirrorCleanKills: 0,
      mirrorRicochets: 0,
      maxSpecialKills: 0,
      fuelChainKills: 0,
      regionsCleared: 0,
      noDmgRegions: 0,
      noDmgActs: 0,
      noHitBosses: [],
      patrolSeconds: 0,
      morphs: 0,
      cannonKills: 0,
      salvageCollected: 0,
      gatesCleared: 0,
      gatesHit: 0,
      overdrives: 0,
      wardenKills: 0,
      droneKills: 0,
      missileKills: 0,
    },
    densityTicks: 0,
    densityOccupiedTicks: 0,
    waveTimerAir: 1.1,
    waveTimerGround: 2.2,
    formationQueue: [],
    formationIdx: 0,
    landmarkQueue: [],
    cachesSpawnedRegion: 0,
    bossStandIn: !!options.region1BossStandIn,
    checkpointSnapshot: null,
    // Deterministic replay ring buffer (last 900 ticks = 15s)
    replayInputRing: [],
    replaySnapshot: null,
    lastDeathReplay: null,
    lastBossReplay: null,
  };

  function emit(type, data = {}) {
    // the event name must win: several events also carry the enemy's own type, kept here as `kind`
    // (an event with no type of its own keeps the `kind` it was given: gate and stage events say which kind they are)
    state.events.push({ ...data, kind: data.type !== undefined ? data.type : data.kind, type, tick: state.tick });
  }

  function shuffleFormations() {
    const arr = FORMATIONS.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(nextRand() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    state.formationQueue = arr;
    state.formationIdx = 0;
  }

  function scheduleRegionLandmarks(regionObj) {
    state.landmarkQueue = regionObj.landmarks.map((id, i) => ({
      id,
      triggerRatio: 0.16 + i * 0.30,
      spawned: false,
      side: i === 1 ? -1 : 1,
    }));
  }

  function currentRamp() {
    if (state.mode === 'endless') {
      // Smooth continuous escalation over 15 minutes
      const effRegion = clamp(1 + Math.floor(state.time / 55), 1, 15);
      const effCp = (state.time % 55) > 27.5 ? 1 : 0;
      const loopBonus = 1 + Math.floor(state.time / 825);
      return getRampRow(effRegion, effCp, state.difficulty, loopBonus);
    }
    return getRampRow(state.region, state.checkpoint, state.difficulty, state.loop);
  }

  function getTerrainAt(wx, screenZ) {
    const wz = state.worldZ - screenZ;
    const regA = getRegionById(state.region);
    const regB = getRegionById(state.nextRegionId);
    return sampleBlendedTerrain(regA, regB, state.transitionBlend, wx, wz);
  }

  function addScore(basePoints, isChainEligible = true) {
    const mult = (isChainEligible ? chainMultiplier(state.chain) : 1) * (state.overdriveTimer > 0 ? 2 : 1);
    const total = Math.round(basePoints * mult);
    const chainPart = Math.max(0, total - basePoints);
    state.score += total;
    state.baseScore += basePoints;
    state.chainBonusTotal += chainPart;

    // Extra craft ONLY from baseScore (never chain bonuses!), escalating thresholds
    if (state.baseScore >= state.nextExtraLifeAt) {
      state.extraLivesEarned = (state.extraLivesEarned || 0) + 1;
      state.nextExtraLifeAt += Math.round(dm.extraLifeStep * (1 + state.extraLivesEarned * 0.85));
      for (const p of state.players) {
        if (p.lives < 7) p.lives++;
      }
      emit('extra_life', { score: state.score });
    }
    return total;
  }

  function bumpChain(x, z, pts) {
    state.chain++;
    if (state.chain > state.maxChain) state.maxChain = state.chain;
    state.chainTimer = CHAIN_WINDOW;
    const awarded = addScore(pts, true);
    emit('score_pop', { x, z, pts: awarded, chain: state.chain });
  }

  const odTime = () => (state.upgrades.longOverdrive ? 11 : 8);
  function chargeOverdrive(amount) {
    if (state.overdriveTimer > 0) return;
    state.overdrive = Math.min(1, state.overdrive + amount);
    if (state.overdrive >= 1) {
      state.overdrive = 1;
      state.overdriveTimer = odTime(); state.overdriveMax = odTime();
      state.stats.overdrives++;
      emit('overdrive_start', {});
    }
  }

  function captureCheckpoint() {
    state.checkpointSnapshot = {
      region: state.region,
      act: state.act,
      checkpoint: state.checkpoint,
      regionTime: state.checkpoint === 0 ? 0 : state.regionDuration * PLAYFIELD.MID_CP_RATIO,
      worldZ: state.worldZ,
      regionStartZ: state.regionStartZ,
      score: state.score,
      baseScore: state.baseScore,
      chainBonusTotal: state.chainBonusTotal,
      nextExtraLifeAt: state.nextExtraLifeAt,
      loop: state.loop,
      players: state.players.map((p) => ({
        gunLevel: p.gunLevel,
        bombLevel: p.bombLevel,
        shield: Math.max(p.shield, state.act <= 2 ? 1 : 0), // generous early shield in Acts 1-2
        specials: Math.max(p.specials, 2),
        lives: Math.max(p.lives, dm.startLives),
        drones: p.drones,
        missileLevel: p.missileLevel,
      })),
    };
    emit('checkpoint', { region: state.region, act: state.act, cp: state.checkpoint, snapshot: state.checkpointSnapshot });
  }

  function spawnPickup(x, z, kind) {
    let valid = kind;
    if (!valid) {
      const r = nextRand();
      valid = r < 0.27 ? 'weapon' : r < 0.46 ? 'bomb' : r < 0.62 ? 'shield' : r < 0.75 ? 'special' : r < 0.89 ? 'drone' : 'missile';
    }
    state.pickups.push({
      id: state.nextEntityId++,
      kind: valid, // 'weapon' | 'bomb' | 'shield' | 'special' | 'drone' | 'missile' | 'life' | 'relic'
      x: clamp(x, -14.5, 14.5),
      z: clamp(z, -20, 14),
      vz: 4.4,
      age: 0,
    });
  }

  function spawnAirWave(ramp) {
    const reg = getRegionById(state.region);
    // Region 1 warm-up pacing: first 15s darts only, 15-30s sparse darts, then weavers
    let type;
    if (state.featureMachine && AIR_TYPES[state.featureMachine] && !AIR_TYPES[state.featureMachine].elite && nextRand() < 0.72) {
      type = state.featureMachine;
    } else if (state.region === 1 && state.regionTime < 22 && state.mode === 'campaign') {
      type = 'dart';
    } else if (state.regionTime < 18 && reg.introAir.length > 0 && nextRand() < 0.7) {
      type = reg.introAir[Math.floor(nextRand() * reg.introAir.length)];
    } else {
      const pool = reg.airPool;
      type = pool[Math.floor(nextRand() * pool.length)];
    }

    const spec = AIR_TYPES[type];
    if (state.formationIdx >= state.formationQueue.length) shuffleFormations();
    const form = state.formationQueue[state.formationIdx++];
    const countBase = (type === 'gunship' || type === 'minelayer') ? 1
      : (type === 'splitter' || type === 'shutter' || type === 'mirror') ? 2
      : (state.region === 1 && state.regionTime < 30 ? 2 : 3);
    const count = Math.min(countBase + (state.act >= 4 && countBase >= 2 ? 1 : 0), Math.max(1, ramp.maxAir - state.airEnemies.length));
    const anchorX = (nextRand() * 2 - 1) * 11.5;

    for (let i = 0; i < count; i++) {
      let x = anchorX;
      let z = PLAYFIELD.Z_TOP - 2.0 - i * 3.0;
      let vx = 0;
      if (form === 'v_flight') {
        const s = i === 0 ? 0 : (i % 2 === 1 ? -1 : 1) * Math.ceil(i / 2);
        x = clamp(anchorX + s * 3.4, -15, 15);
        z = PLAYFIELD.Z_TOP - 1.5 - Math.abs(s) * 2.6;
      } else if (form === 'diagonal_echelon') {
        const dir = anchorX > 0 ? -1 : 1;
        x = clamp(anchorX + dir * i * 3.2, -15, 15);
        z = PLAYFIELD.Z_TOP - 1.5 - i * 2.5;
      } else if (form === 'pincer_flanks') {
        x = i % 2 === 0 ? -14.5 : 14.5;
        vx = i % 2 === 0 ? 4.5 : -4.5;
        z = PLAYFIELD.Z_TOP - 2.0 - Math.floor(i / 2) * 3.5;
      } else if (form === 'staggered_line') {
        x = clamp(-12 + ((i + 0.5) / count) * 24 + (nextRand() - 0.5) * 2.5, -15, 15);
        z = PLAYFIELD.Z_TOP - 1.5 - (i % 2) * 2.4;
      } else if (form === 'sweeping_arc') {
        x = clamp(anchorX + (i - (count - 1) / 2) * 4.2, -15, 15);
        z = PLAYFIELD.Z_TOP - 1.8 - Math.abs(i - (count - 1) / 2) * 1.8;
      } else {
        x = clamp(anchorX + (i - (count - 1) / 2) * 3.6, -15, 15);
        z = PLAYFIELD.Z_TOP - 1.5 - i * 2.4;
      }

      const hp = Math.max(1, Math.round(spec.hp * ramp.hpScale * 10) / 10);
      state.airEnemies.push({
        id: state.nextEntityId++,
        type,
        x, z,
        baseX: x,
        vx,
        vz: spec.speed * (0.9 + nextRand() * 0.2),
        hp,
        maxHp: hp,
        r: spec.r,
        age: 0,
        phase: nextRand() * Math.PI * 2,
        fireCd: ramp.warningTime + 0.4 + nextRand() * 0.9,
        warnTimer: 0,
        diving: false,
        diveVx: 0,
        shutterOpen: true,
        shutterTimer: 1.4 + nextRand() * 0.8,
        baffleOn: false,
        baffleTimer: 1.6 + nextRand() * 0.7,
        triggeredRicochet: false,
        dodgeCd: 0,
        hitFlash: 0,
        score: spec.score,
      });
    }
    emit('air_wave', { type, form, count });
  }

  function spawnGroundCluster(ramp, scrollDz) {
    const reg = getRegionById(state.region);
    // Region 1 first 14s: gun-only intro (no ground threats yet!)
    if (state.region === 1 && state.regionTime < 14 && state.mode === 'campaign' && !state.featureMachine) {
      return;
    }

    let type;
    if (state.featureMachine && GROUND_TYPES[state.featureMachine] && nextRand() < 0.72) {
      type = state.featureMachine;
    } else if (state.region === 1 && state.regionTime < 30 && state.mode === 'campaign') {
      type = state.groundEnemies.length % 2 === 0 ? 'fueldepot' : 'turret';
    } else {
      const pool = reg.groundPool;
      type = pool[Math.floor(nextRand() * pool.length)];
    }

    const spec = GROUND_TYPES[type];
    const spawnZ = PLAYFIELD.Z_TOP - 3.5;
    // worldZ already advanced. New units will receive this tick's scroll in the
    // ground update below, so sample the surface at their first visible position.
    const tInfo = getTerrainAt(0, spawnZ + scrollDz);
    let x = (nextRand() * 2 - 1) * 13.5;
    if (spec.naval) {
      x = clamp(tInfo.riverCenter + (nextRand() - 0.5) * Math.max(2, reg.riverWidth * 0.45), -14, 14);
    } else if (type === 'train') {
      x = (nextRand() < 0.5 ? -13.5 : 13.5);
    }

    const hp = Math.max(1, Math.round(spec.hp * (state.act >= 4 ? 1.25 : 1)));
    const makeUnit = (ux, uz, utype, extra = {}) => {
      // v3.6: machines stand on what they are built for. A boat looks for fluid and a land machine for deck; with no
      // deck in reach it is fitted to a hull instead (surf 'water'), and where there is nothing below at all it is an
      // airship (surf 'air'). The renderer draws the hull; the rules of the machine are the same.
      let foot = extra.surf ? { x: ux, surf: extra.surf } : findFooting(clamp(ux, -15, 15), uz + scrollDz, GROUND_TYPES[utype].naval ? 'water' : 'land');
      if (utype === 'gunboat' && foot.surf === 'land') utype = 'turret';
      if (utype !== 'train') ux = foot.x;
      const s = GROUND_TYPES[utype];
      state.groundEnemies.push({
        id: state.nextEntityId++,
        type: utype,
        surf: foot.surf,
        x: clamp(ux, -15, 15),
        z: uz,
        vx: extra.vx || (utype === 'crawler' ? (ux > 0 ? -2.6 : 2.6) : utype === 'train' ? (ux > 0 ? -4.2 : 4.2) : 0),
        vzOffset: utype === 'gunboat' ? 1.8 : 0,
        hp: extra.hp || hp,
        maxHp: extra.hp || hp,
        r: s.r,
        age: 0,
        fireCd: ramp.warningTime + 0.5 + nextRand() * 0.9,
        warnTimer: 0,
        siloOpen: false,
        radarSummoned: false,
        shielded: false,
        hidden: !!s.hidden,
        detected: !s.hidden,
        passiveCar: !!extra.passiveCar,
        hitFlash: 0,
        score: s.score,
      });
    };

    if (type === 'train') {
      const dir = x > 0 ? -1 : 1;
      const trainSurf = surfAt(0, spawnZ + scrollDz).surface === 'air' ? 'air' : 'land';      // one footing for the whole train
      for (let c = 0; c < 3; c++) {
        makeUnit(x - dir * c * 3.8, spawnZ, 'train', { vx: dir * 4.0, hp: 1.5, passiveCar: c > 0, surf: trainSurf });
      }
    } else if (type === 'shieldgen') {
      makeUnit(x, spawnZ, 'shieldgen', { hp: 1 });
      makeUnit(x + (x > 0 ? -4.8 : 4.8), spawnZ - 1.2, 'turret', { hp: 1 });
    } else if (type === 'fueldepot') {
      makeUnit(x, spawnZ, 'fueldepot', { hp: 1 });
      if (state.regionTime >= 28 || state.region > 1) {
        makeUnit(x + (x > 0 ? -4.0 : 4.0), spawnZ - 0.6, 'turret', { hp: 1 });
      }
    } else {
      makeUnit(x, spawnZ, type);
    }

    // Hidden Cache placement (2 per region)
    if (state.cachesSpawnedRegion < reg.caches && state.regionTime > 26 + state.cachesSpawnedRegion * (state.regionDuration * 0.42)) {
      state.cachesSpawnedRegion++;
      const cx = (nextRand() < 0.5 ? -1 : 1) * (5.5 + nextRand() * 7.5);
      makeUnit(cx, PLAYFIELD.Z_TOP - 4.0, 'cache', { hp: 1 });
    }
  }

  function spawnBoss(actNum) {
    const def = BOSS_DEFS[clamp(actNum - 1, 0, BOSS_DEFS.length - 1)];
    const ramp = currentRamp();
    const parts = def.parts.map((p) => ({
      ...p,
      hp: Math.round(p.hp * ramp.bossHp),
      maxHp: Math.round(p.hp * ramp.bossHp),
      alive: true,
      x: p.ox,
      z: -14 + p.oz,
      fireCd: 1.5 + nextRand() * 1.2,
      warnTimer: 0,
      hitFlash: 0,
    }));
    state.boss = {
      act: def.act,
      id: def.id,
      name: def.name,
      subtitle: def.subtitle,
      score: def.score,
      x: 0,
      z: PLAYFIELD.Z_TOP - 10,
      targetZ: -12.5,
      phase: 1,
      angle: 0,
      age: 0,
      parts,
      coreShielded: parts.some((p) => p.shieldsCore && p.alive),
      corePlane: 'air',    // which form can hurt the core right now: 'air' flyer guns, 'ground' prowler cannon
      corePlaneT: 0,
      defeated: false,
      deathTimer: 0,
    };
    for (const pl of state.players) pl.hitsTakenBoss = 0;
    state.status = 'boss_intro';
    state.bossIntroTimer = 2.6;
    emit('boss_intro', { act: def.act, id: def.id, name: def.name, subtitle: def.subtitle });
  }

  // src: 'air' shots are fired level at flying height and pass over a grounded prowler;
  // 'ground' and 'boss' fire reaches both forms.
  function fireEnemyShot(x, z, vx, vz, kind = 'orb', src = 'ground') {
    state.enemyShots.push({
      id: state.nextEntityId++,
      x, z, vx, vz,
      src,
      kind, // 'orb' | 'dart' | 'missile' | 'reflected'
      r: kind === 'missile' ? 0.82 : 0.52,
      hp: kind === 'missile' ? 1 : 99,
      age: 0,
      homing: kind === 'missile' ? 1.8 : 0,
    });
  }

  function nearestAlivePlayer(x, z) {
    let best = null;
    let bestD = Infinity;
    for (const p of state.players) {
      if (!p.alive) continue;
      const d = dist2(x, z, p.x, p.z);
      if (d < bestD) { bestD = d; best = p; }
    }
    return best;
  }

  function aimedVelocity(ox, oz, speed, aimBias) {
    const tgt = nearestAlivePlayer(ox, oz);
    if (!tgt) return { vx: 0, vz: speed };
    const dx = tgt.x - ox;
    const dz = tgt.z - oz;
    const baseAngle = Math.atan2(dx, dz);
    const spread = (1 - aimBias) * 0.45 * (nextRand() * 2 - 1);
    const a = baseAngle + spread;
    return { vx: Math.sin(a) * speed, vz: Math.cos(a) * speed };
  }

  function damagePlayer(p, cause = 'shot') {
    if (!p.alive || p.invuln > 0 || p.morphShield > 0 || p.rolling > 0.1) return;
    // Region 1 first 30 seconds: impossible to die (warm-up grace shield!)
    if (state.region === 1 && state.regionTime < 30 && state.mode === 'campaign') {
      p.invuln = 1.2;
      emit('shield_hit', { x: p.x, z: p.z, grace: true });
      return;
    }

    p.hitsTakenRegion++;
    p.hitsTakenAct++;
    if (state.boss) p.hitsTakenBoss++;
    state.chain = 0;
    state.adaptiveRank = Math.max(-0.15, state.adaptiveRank - 0.08);

    if (p.shield > 0) {
      p.shield--;
      p.invuln = 1.8;
      emit('shield_hit', { x: p.x, z: p.z, shield: p.shield });
      return;
    }

    // Snapshot last death replay!
    if (state.replaySnapshot) {
      state.lastDeathReplay = {
        kind: 'death',
        region: state.region,
        snapshot: state.replaySnapshot,
        inputs: state.replayInputRing.slice(),
      };
    }

    p.lives--;
    p.gunLevel = Math.max(1, p.gunLevel - 1);
    p.bombLevel = Math.max(1, p.bombLevel - 1);
    p.drones = Math.max(0, p.drones - 1);
    p.missileLevel = Math.max(0, p.missileLevel - 1);
    resetFlight(p);
    p.form = 'air'; p.morphT = 0; p.morphCd = 0.6;
    if (state.overdriveTimer <= 0) state.overdrive *= 0.5;
    emit('player_hit', { playerId: p.id, x: p.x, z: p.z, lives: p.lives, cause });

    if (p.lives <= 0) {
      p.alive = false;
      p.respawnTimer = 0;
      const anyAlive = state.players.some((pl) => pl.alive || pl.lives > 0);
      if (!anyAlive) {
        state.status = 'gameover';
        emit('gameover', { score: state.score, region: state.region, act: state.act, restarts: state.restarts });
      }
    } else {
      p.invuln = 2.8;
      p.x = state.coop ? (p.id === 0 ? -4.5 : 4.5) : 0;
      p.z = 16.5;
      p.vx = 0; p.vz = 0;
      // Clear immediate bullets around respawn (mark dead so iteration never shifts indices)
      for (const s of state.enemyShots) {
        if (dist2(s.x, s.z, p.x, p.z) <= 100) s._dead = true;
      }
    }
  }

  const SALVAGE_SURE = { bunker: 1, silo: 1, radar: 1, shieldgen: 1, train: 1 };
  function destroyGroundUnit(g, byChain = false, source = 'bomb') {
    if (g._dead) return;
    g._dead = true;
    state.stats.groundKills++;
    if (source === 'cannon') state.stats.cannonKills++;
    else if (source === 'missile') state.stats.missileKills++;
    chargeOverdrive(0.016);
    if (g.type === 'crawler' || g.type === 'train' || g.type === 'gunboat') state.stats.movingGroundBombed++;
    if (g.type === 'radar' && !g.radarSummoned) state.stats.radarsSilenced++;
    if (g.type === 'shieldgen') state.stats.shieldsBroken++;

    bumpChain(g.x, g.z, g.score);
    state.adaptiveRank = Math.min(0.25, state.adaptiveRank + 0.008);

    const terr = getTerrainAt(g.x, g.z);
    if (g.type === 'cache') {
      state.stats.cachesFound++;
      state.stats.cacheRegions.add(state.region);
      const reward = state.stats.cachesFound % 3 === 0 ? 'life' : (nextRand() < 0.5 ? 'weapon' : 'relic');
      spawnPickup(g.x, g.z, reward);
      emit('cache_revealed', { x: g.x, z: g.z, y: terr.height, region: state.region });
    } else {
      state.craters.push({ x: g.x, z: g.z, y: terr.height, r: g.r * 1.15, burning: true, age: 0 });
      if (state.craters.length > 40) state.craters.shift();
      emit('ground_kill', { x: g.x, z: g.z, y: terr.height, type: g.type, chain: byChain, source, id: g.id, surf: g.surf });

      // Wrecks can leave a data core on the deck: only the grounded prowler can pick it up
      // (a machine hall is full of them; a cavern's are worth double)
      if (!g.passiveCar && state.salvage.length < 10 && (SALVAGE_SURE[g.type] || nextRand() < (state.stage === 'hall' ? 0.45 : 0.22))) {
        state.salvage.push({ id: state.nextEntityId++, x: g.x, z: g.z, age: 0, value: (600 + state.act * 200) * (state.stage === 'cave' ? 2 : 1), rich: state.stage === 'cave' });
      }

      // Generous early pickups in Acts 1-2, measured drops later
      const dropChance = state.act <= 2 ? 0.24 : 0.14;
      if (g.type === 'bunker' || g.type === 'radar' || g.type === 'shieldgen' || nextRand() < dropChance) {
        spawnPickup(g.x, g.z);
      }

      // Fuel depot chain reaction!
      if (g.type === 'fueldepot') {
        let chainCount = 0;
        for (const other of state.groundEnemies) {
          if (other._dead || other.id === g.id || other.hidden) continue;
          if (dist2(g.x, g.z, other.x, other.z) <= 7.8 * 7.8) {
            chainCount++;
            destroyGroundUnit(other, true, source);
          }
        }
        if (chainCount >= 2) {
          state.stats.fuelChainKills = Math.max(state.stats.fuelChainKills, chainCount + 1);
          emit('chain_reaction', { x: g.x, z: g.z, count: chainCount + 1 });
        }
      }
    }
  }

  function triggerBombBlast(b) {
    const blastR = PLAYFIELD.BOMB_BLAST_R * (1 + (b.level - 1) * 0.20);
    const terr = getTerrainAt(b.tx, b.tz);
    let hitSomething = false;

    // Update ground shield states first
    const pylons = state.groundEnemies.filter((g) => !g._dead && g.type === 'shieldgen');
    for (const g of state.groundEnemies) {
      if (g._dead) continue;
      if (g.type === 'shieldgen' || g.type === 'cache') { g.shielded = false; continue; }
      g.shielded = pylons.some((py) => dist2(py.x, py.z, g.x, g.z) <= 8.5 * 8.5);
    }

    for (const g of state.groundEnemies) {
      if (g._dead) continue;
      const d = Math.sqrt(dist2(b.tx, b.tz, g.x, g.z));
      if (d <= blastR + g.r * 0.65) {
        if (g.shielded) {
          emit('shield_deflect', { x: g.x, z: g.z });
          continue;
        }
        hitSomething = true;
        g.hp -= (1 + (b.level - 1) * 0.6);
        g.hitFlash = 0.16;
        if (g.hp <= 0) destroyGroundUnit(g, false);
      }
    }

    // Boss ground/both parts
    if (state.boss && !state.boss.defeated && state.status === 'boss') {
      for (const part of state.boss.parts) {
        if (!part.alive || part.kind === 'air') continue;
        if (part.isCore && state.boss.coreShielded) continue;
        const d = Math.sqrt(dist2(b.tx, b.tz, part.x, part.z));
        if (d <= blastR + part.r) {
          hitSomething = true;
          damageBossPart(part, 3.2 + (b.level - 1) * 1.1, b.tx, b.tz, 'bomb');
        }
      }
    }

    const pl = state.players[b.owner];
    if (pl && hitSomething) pl.bombsHitRegion++;
    if (!hitSomething) {
      state.craters.push({ x: b.tx, z: b.tz, y: terr.height, r: 1.4, burning: false, age: 0 });
      if (state.craters.length > 40) state.craters.shift();
    }
    emit('bomb_impact', { x: b.tx, z: b.tz, y: terr.height, r: blastR, hit: hitSomething, isWater: terr.isWater });
  }

  // The core opens to one form at a time: sky-side to the flyer's guns, keel vent to the prowler's cannon.
  const CORE_MULT = {
    air:    { gun: 1, missile: 1, special: 1, bomb: 0.2, cannon: 0.12 },
    ground: { gun: 0.12, missile: 0.5, special: 1, bomb: 0.35, cannon: 1 },
  };
  function damageBossPart(part, dmg, hx, hz, source = 'gun') {
    if (!part.alive) return;
    if (part.isCore && state.boss) {
      const m = CORE_MULT[state.boss.corePlane][source] ?? 1;
      if (m < 0.5 && state.tick % 6 === 0) emit('shield_deflect', { x: hx, z: hz });
      dmg *= m;
    }
    part.hp -= dmg;
    part.hitFlash = 0.12;
    emit('boss_part_hit', { x: hx, z: hz, partId: part.id });
    if (part.hp <= 0) {
      part.alive = false;
      bumpChain(part.x, part.z, part.isCore ? state.boss.score : 1500);
      chargeOverdrive(0.05);
      emit('boss_part_destroyed', { x: part.x, z: part.z, partId: part.id, isCore: !!part.isCore });

      // Update core shield & boss phase
      state.boss.coreShielded = state.boss.parts.some((p) => p.shieldsCore && p.alive);
      const nonCoreLeft = state.boss.parts.filter((p) => !p.isCore && p.alive).length;
      if (nonCoreLeft === 0) state.boss.phase = 3;
      else if (nonCoreLeft <= 2) state.boss.phase = 2;

      if (part.isCore) {
        state.boss.defeated = true;
        state.boss.deathTimer = 2.6;
        state.enemyShots.length = 0;
        state.enemyMines.length = 0;
        state.stats.bossKills++;
        state.salvage.push({ id: state.nextEntityId++, x: clamp(part.x, -13, 13), z: part.z + 3, age: 0, value: 5000 });
        const noHit = state.players.every((p) => p.hitsTakenBoss === 0);
        if (noHit && !state.stats.noHitBosses.includes(state.boss.act)) {
          state.stats.noHitBosses.push(state.boss.act);
        }
        if (state.replaySnapshot) {
          state.lastBossReplay = {
            kind: 'boss_kill',
            region: state.region,
            bossId: state.boss.id,
            snapshot: state.replaySnapshot,
            inputs: state.replayInputRing.slice(),
          };
        }
        emit('boss_defeated', { act: state.boss.act, id: state.boss.id, name: state.boss.name, noHit });
      }
    }
  }

  function makeAir(type, x, z, extra = {}) {
    return {
      id: state.nextEntityId++, type, x, z, baseX: x, vx: 0, vz: 10,
      hp: 1, maxHp: 1, r: AIR_TYPES[type].r, age: 0, phase: nextRand() * Math.PI * 2,
      fireCd: 1.5, warnTimer: 0, diving: false, diveVx: 0,
      shutterOpen: true, shutterTimer: 2, baffleOn: false, baffleTimer: 2,
      triggeredRicochet: false, dodgeCd: 0, hitFlash: 0, score: AIR_TYPES[type].score,
      ...extra,
    };
  }

  // Mid-region elite: one Warden per region, a heavy sentinel that parks at the top of the screen
  // ---- salvage upgrades, offered between acts ----
  const UPGRADE_IDS = ['quickMorph', 'holdPlus', 'tractor', 'cannonPlus', 'longOverdrive', 'plating'];
  function upgradeOffer() {
    const pool = UPGRADE_IDS.filter((id) => !state.upgrades[id]);
    if (!pool.length) return [];
    const start = (state.act * 2) % pool.length;
    const out = [];
    for (let i = 0; i < Math.min(3, pool.length); i++) out.push(pool[(start + i) % pool.length]);
    return out.map((id) => ({ id, ...UPGRADES[id], affordable: state.salvageBank >= UPGRADES[id].cost }));
  }
  function applyUpgrade(id) {
    state.upgrades[id] = true;
    if (id === 'holdPlus') { state.brakeMax = 9; state.brake = 9; }
    if (id === 'plating') for (const p of state.players) { p.maxShield = 4; p.shield = Math.min(4, p.shield + 1); }
  }
  function buyUpgrade(id) {
    const def = UPGRADES[id];
    if (!def || state.upgrades[id] || state.salvageBank < def.cost) return false;
    state.salvageBank -= def.cost;
    applyUpgrade(id);
    emit('upgrade', { id });
    return true;
  }

  // ---- form gates ----
  function spawnGateRun() {
    const kind = nextRand() < 0.5 ? 'beam' : 'deck';
    let n = 1;
    if (state.act >= 2 && nextRand() < 0.5) n++;
    if (state.act >= 4 && nextRand() < 0.45) n++;
    for (let i = 0; i < n; i++) {
      state.gates.push({ id: state.nextEntityId++, kind, z: PLAYFIELD.Z_TOP - 7 - i * 8, half: kind === 'deck' ? 2.0 : 0.7, hit: {}, age: 0 });
    }
    emit('gate_warn', { kind, count: n });
  }

  const WARDEN_NAMES = ['WARDEN SENTINEL', 'WARDEN HAMMER', 'WARDEN TEMPEST', 'WARDEN AEGIS', 'WARDEN SOVEREIGN'];
  function spawnWarden(ramp) {
    const spec = AIR_TYPES.warden;
    const hp = Math.round(spec.hp * ramp.hpScale * (state.coop ? 1.5 : 1));
    state.airEnemies.push(makeAir('warden', 0, PLAYFIELD.Z_TOP - 6, {
      vz: spec.speed, hp, maxHp: hp, fireCd: 2.4, pattern: 0, leaving: false, elite: true, variant: clamp(state.act, 1, 5),
    }));
    state.wardenSpawned = true;
    emit('warden_spawn', { region: state.region, hp, variant: clamp(state.act, 1, 5), name: WARDEN_NAMES[clamp(state.act, 1, 5) - 1] });
  }

  function killAirEnemy(e, source = 'gun', split = true) {
    if (e._dead) return;
    e._dead = true;
    state.stats.airKills++;
    if (source === 'drone') state.stats.droneKills++;
    else if (source === 'missile') state.stats.missileKills++;
    if (e.type === 'mirror' && !e.triggeredRicochet) state.stats.mirrorCleanKills++;
    bumpChain(e.x, e.z, e.score);
    chargeOverdrive(e.type === 'warden' ? 0.2 : 0.011);
    state.adaptiveRank = Math.min(0.25, state.adaptiveRank + 0.006);
    emit('air_kill', { x: e.x, z: e.z, type: e.type, source, id: e.id });

    if (e.type === 'warden') {
      state.stats.wardenKills++;
      spawnPickup(e.x - 2.2, e.z, nextRand() < 0.5 ? 'drone' : 'missile');
      spawnPickup(e.x + 2.2, e.z);
      emit('warden_kill', { x: e.x, z: e.z, region: state.region });
      return;
    }
    if (split && e.type === 'splitter') {
      for (let k = -1; k <= 1; k++) {
        state.airEnemies.push(makeAir('escort', e.x + k * 1.4, e.z, { vx: k * 5.2, vz: 10.5, hp: 1.0, maxHp: 1.0, r: 0.9, score: 150 }));
      }
    }
    if (e.type === 'gunship' || e.type === 'minelayer' || nextRand() < (state.act <= 2 ? 0.14 : 0.08)) {
      spawnPickup(e.x, e.z);
    }
  }

  // Shared target pickers for the prowler cannon, drones and seeker missiles
  function nearestAirTarget(x, z, range) {
    let best = null, bestD = range * range;
    for (const e of state.airEnemies) {
      if (e._dead || e.z < PLAYFIELD.Z_TOP - 1 || e.z > PLAYFIELD.Z_BOTTOM) continue;
      const d = dist2(x, z, e.x, e.z);
      if (d < bestD) { bestD = d; best = e; }
    }
    if (state.boss && !state.boss.defeated && state.status === 'boss') {
      for (const part of state.boss.parts) {
        if (!part.alive || part.kind === 'ground' || (part.isCore && state.boss.coreShielded)) continue;
        const d = dist2(x, z, part.x, part.z);
        if (d < bestD) { bestD = d; best = part; }
      }
    }
    return best;
  }
  function nearestGroundTarget(x, z, range) {
    let best = null, bestD = range * range;
    for (const g of state.groundEnemies) {
      if (g._dead || (g.hidden && !g.detected) || g.z < PLAYFIELD.Z_TOP - 1 || g.z > PLAYFIELD.Z_BOTTOM) continue;
      const d = dist2(x, z, g.x, g.z);
      if (d < bestD) { bestD = d; best = g; }
    }
    if (state.boss && !state.boss.defeated && state.status === 'boss') {
      for (const part of state.boss.parts) {
        if (!part.alive || part.kind === 'air' || (part.isCore && state.boss.coreShielded)) continue;
        const d = dist2(x, z, part.x, part.z);
        if (d < bestD) { bestD = d; best = part; }
      }
    }
    return best;
  }

  function fireSpecial(p) {
    if (p.specials <= 0 || p.specialCd > 0) return;
    p.specials--;
    p.specialCd = 1.6;
    p.invuln = Math.max(p.invuln, 1.5);
    const clearedShots = state.enemyShots.length + state.enemyMines.length;
    state.enemyShots.length = 0;
    state.enemyMines.length = 0;

    let kills = 0;
    for (const e of state.airEnemies) {
      if (e.z < PLAYFIELD.Z_TOP - 2 || e.z > PLAYFIELD.Z_BOTTOM) continue;
      e.hp -= 8;
      e.hitFlash = 0.2;
      if (e.hp <= 0) {
        kills++;
        killAirEnemy(e, 'special', false);
      }
    }
    for (const g of state.groundEnemies) {
      if (g._dead || g.hidden || g.z < PLAYFIELD.Z_TOP || g.z > PLAYFIELD.Z_BOTTOM) continue;
      g.hp -= 4;
      if (g.hp <= 0) { kills++; destroyGroundUnit(g, false, 'special'); }
    }
    if (state.boss && !state.boss.defeated && state.status === 'boss') {
      for (const part of state.boss.parts) {
        if (!part.alive || (part.isCore && state.boss.coreShielded)) continue;
        damageBossPart(part, 8, part.x, part.z, 'special');
      }
    }
    state.stats.maxSpecialKills = Math.max(state.stats.maxSpecialKills, kills + Math.floor(clearedShots / 2));
    state.specialWaves.push({ x: p.x, z: p.z, r: 1, maxR: 38, age: 0, ttl: 0.75 });
    emit('special', { x: p.x, z: p.z, kills, clearedShots });
  }

  function finishRegion() {
    const p0 = state.players[0];
    const acc = p0.bombsFiredRegion >= 8 ? p0.bombsHitRegion / p0.bombsFiredRegion : 0;
    const noDmg = state.players.every((p) => p.hitsTakenRegion === 0);
    const medal = {
      region: state.region,
      act: state.act,
      noDmg,
      bombAcc: acc,
      grade: noDmg && acc >= 0.75 ? 'GOLD' : (noDmg || acc >= 0.6) ? 'SILVER' : 'BRONZE',
    };
    state.regionMedals.push(medal);
    state.stats.regionsCleared++;
    if (noDmg) state.stats.noDmgRegions++;
    emit('region_clear', medal);

    // Reset per-region counters
    for (const p of state.players) {
      p.bombsFiredRegion = 0;
      p.bombsHitRegion = 0;
      p.hitsTakenRegion = 0;
    }

    if (state.mode === 'endless') {
      state.region = (state.region % 15) + 1;
      state.act = Math.ceil(state.region / 3);
      state.nextRegionId = (state.region % 15) + 1;
      state.regionTime = 0;
      state.transitionBlend = 0;
      state.cachesSpawnedRegion = 0;
      state.wardenSpawned = false;
      shuffleFormations();
      scheduleRegionLandmarks(getRegionById(state.region));
      return;
    }

    const reg = getRegionById(state.region);
    if (reg.hasBoss || (state.region === 1 && state.bossStandIn)) {
      spawnBoss(reg.hasBoss || 1);
      return;
    }

    advanceToNextRegion();
  }

  function advanceToNextRegion() {
    if (state.region >= 15) {
      state.status = 'victory';
      emit('victory', { score: state.score, loop: state.loop, restarts: state.restarts, difficulty: state.difficulty });
      return;
    }
    const prevAct = state.act;
    state.region++;
    state.act = Math.ceil(state.region / 3);
    state.nextRegionId = state.region < 15 ? state.region + 1 : 1;
    state.checkpoint = 0;
    state.regionTime = 0;
    state.regionStartZ = state.worldZ;
    state.transitionBlend = 0;
    state.cachesSpawnedRegion = 0;
    state.wardenSpawned = false;
    shuffleFormations();
    scheduleRegionLandmarks(getRegionById(state.region));

    if (state.act > prevAct) {
      const noDmgAct = state.players.every((p) => p.hitsTakenAct === 0);
      if (noDmgAct) state.stats.noDmgActs++;
      for (const p of state.players) {
        p.hitsTakenAct = 0;
        if (state.act <= 2) p.shield = Math.min(p.maxShield, p.shield + 1);
      }
      emit('act_clear', { act: prevAct, nextAct: state.act, noDmgAct });
    }
    captureCheckpoint();
  }

  function updateBoss(dt, ramp) {
    const b = state.boss;
    if (!b) return;
    b.age += dt;
    if (state.status === 'boss' && !b.defeated) {
      b.corePlaneT += dt;
      if (b.corePlaneT >= 9) {
        b.corePlaneT = 0;
        b.corePlane = b.corePlane === 'air' ? 'ground' : 'air';
        emit('boss_core_plane', { plane: b.corePlane, shielded: b.coreShielded });
      }
    }
    if (state.status === 'boss_intro') {
      state.bossIntroTimer -= dt;
      b.z += (b.targetZ - b.z) * Math.min(1, dt * 2.5);
      for (const part of b.parts) {
        part.x = b.x + part.ox;
        part.z = b.z + part.oz;
      }
      if (state.bossIntroTimer <= 0) {
        state.status = 'boss';
        emit('boss_active', { act: b.act, id: b.id, name: b.name });
      }
      return;
    }

    if (b.defeated) {
      b.deathTimer -= dt;
      if (state.tick % 9 === 0) {
        emit('boss_explosion_burst', {
          x: b.x + (nextRand() - 0.5) * 14,
          z: b.z + (nextRand() - 0.5) * 7,
        });
      }
      if (b.deathTimer <= 0) {
        const defeatedAct = b.act;
        state.boss = null;
        state.status = 'playing';
        if (state.bossOnly) {
          state.status = 'victory';
          emit('victory', { score: state.score, bossOnly: state.bossOnly });
        } else if (defeatedAct === 5 || (state.bossStandIn && state.region === 1)) {
          if (defeatedAct === 5) {
            state.status = 'victory';
            emit('victory', { score: state.score, loop: state.loop, restarts: state.restarts, difficulty: state.difficulty });
          } else {
            state.bossStandIn = false;
            advanceToNextRegion();
          }
        } else {
          advanceToNextRegion();
        }
      }
      return;
    }

    // Boss movement & part positions
    const swayAmp = b.act === 2 ? 4.8 : b.act === 4 ? 6.0 : 3.6;
    b.x = Math.sin(b.age * (0.45 + b.phase * 0.14)) * swayAmp;
    b.z = b.targetZ + Math.cos(b.age * 0.35) * 1.4;
    b.angle += dt * (b.act === 3 ? 0.55 + b.phase * 0.18 : 0.25);

    const shotSpd = ramp.shotSpeed * (0.86 + b.phase * 0.08);
    for (const part of b.parts) {
      if (!part.alive) continue;
      if (part.hitFlash > 0) part.hitFlash = Math.max(0, part.hitFlash - dt);
      if (part.orbit) {
        const a = part.angle + b.angle;
        part.x = b.x + Math.cos(a) * part.orbit;
        part.z = b.z + Math.sin(a) * part.orbit * 0.72;
      } else {
        part.x = b.x + part.ox;
        part.z = b.z + part.oz;
      }

      if (part.isCore && b.coreShielded) continue;

      part.fireCd -= dt * (1 + (b.phase - 1) * 0.22);
      if (part.fireCd <= 0) {
        part.fireCd = Math.max(1.35, (2.6 / Math.max(0.42, ramp.fireRate * 0.85)) * (part.isCore ? 0.95 : 1.35));
        if (part.fire === 'aimed') {
          const v = aimedVelocity(part.x, part.z, shotSpd, ramp.aimBias);
          fireEnemyShot(part.x, part.z, v.vx, v.vz, 'orb', 'boss');
        } else if (part.fire === 'fan3' || part.fire === 'fan5') {
          const n = part.fire === 'fan5' ? 5 : 3;
          const v0 = aimedVelocity(part.x, part.z, shotSpd * 0.92, ramp.aimBias);
          const baseA = Math.atan2(v0.vx, v0.vz);
          for (let i = 0; i < n; i++) {
            const a = baseA + (i - (n - 1) / 2) * 0.22;
            fireEnemyShot(part.x, part.z, Math.sin(a) * shotSpd * 0.92, Math.cos(a) * shotSpd * 0.92, 'dart', 'boss');
          }
        } else if (part.fire === 'missile') {
          fireEnemyShot(part.x, part.z, (nextRand() - 0.5) * 4, shotSpd * 0.65, 'missile', 'boss');
          emit('missile_launch', { x: part.x, z: part.z });
        } else if (part.fire === 'radial' || part.fire === 'spiral' || part.fire === 'sweep' || part.fire === 'finale') {
          const spokes = part.fire === 'finale' ? 10 : part.fire === 'sweep' ? 7 : 8;
          const base = b.age * 1.4;
          for (let i = 0; i < spokes; i++) {
            const a = base + (i / spokes) * Math.PI * 2;
            fireEnemyShot(part.x, part.z, Math.sin(a) * shotSpd * 0.82, Math.cos(a) * shotSpd * 0.82, 'orb', 'boss');
          }
        } else if (part.fire === 'spawn' && state.airEnemies.length < 5) {
          state.airEnemies.push({
            id: state.nextEntityId++,
            type: 'escort',
            x: part.x, z: part.z + 1.5, baseX: part.x,
            vx: (nextRand() - 0.5) * 5, vz: 10.5,
            hp: 1.2, maxHp: 1.2, r: 0.95, age: 0, phase: nextRand() * 6,
            fireCd: 1.5, warnTimer: 0, diving: false, diveVx: 0,
            shutterOpen: true, shutterTimer: 2, baffleOn: false, baffleTimer: 2,
            triggeredRicochet: false, dodgeCd: 0, hitFlash: 0, score: 200,
          });
        }
      }
    }
  }

  function step(inputs = [{}]) {
    state.events.length = 0;
    if (state.status === 'gameover' || state.status === 'victory') return state.events;

    const dt = FIXED_DT;
    state.tick++;
    state.time += dt;
    if (state.mode === 'endless') state.stats.patrolSeconds = state.time;

    // Record deterministic replay ring buffer
    const normInputs = state.players.map((_, i) => {
      const inp = inputs[i] || {};
      return {
        mx: Math.round(clamp(inp.mx || 0, -1, 1) * 1000) / 1000,
        mz: Math.round(clamp(inp.mz || 0, -1, 1) * 1000) / 1000,
        fire: !!inp.fire,
        bomb: !!inp.bomb,
        special: !!inp.special,
        hold: !!inp.hold, boost: !!inp.boost, roll: !!inp.roll,
        morph: !!inp.morph,
      };
    });
    if (state.tick % 450 === 1 || !state.replaySnapshot) {
      state.replaySnapshot = {
        tick: state.tick,
        region: state.region,
        worldZ: state.worldZ,
        score: state.score,
        players: state.players.map((p) => ({ x: p.x, z: p.z, gunLevel: p.gunLevel, bombLevel: p.bombLevel, form: p.form, drones: p.drones, missileLevel: p.missileLevel })),
      };
      state.replayInputRing = [];
    }
    state.replayInputRing.push(normInputs);
    if (state.replayInputRing.length > 900) state.replayInputRing.shift();

    const ramp = currentRamp();
    // A grounded prowler slows the advance: the deck crawls by while it hunts
    let groundFrac = 0, aliveN = 0;
    for (const p of state.players) { if (p.alive) { aliveN++; groundFrac += p.morphT; } }
    groundFrac = aliveN ? groundFrac / aliveN : 0;
    // A prowler drives the scroll (from v2.3): hold the HOLD button to stop it, keep holding to back up. The hold meter limits
    // how long, so the scroll cannot be parked to farm points. Flyers, boss fights and co-op with anyone airborne roll on.
    let wantK = 1;
    if (state.status === 'playing') {
      let onDeck = 0, holding = false;
      state.players.forEach((p, i) => { if (p.alive) { if (p.morphT > 0.5) onDeck++; if (normInputs[i] && normInputs[i].hold) holding = true; } });
      if (aliveN > 0 && onDeck === aliveN && holding && state.brake > 0) {
        state.brakeHoldT += dt;
        wantK = state.brakeHoldT > 0.6 && state.worldZ > state.maxWorldZ - 30 ? -0.6 : 0;
      } else state.brakeHoldT = 0;
    } else state.brakeHoldT = 0;
    // The team shares the scroll, but each craft has its own boost tank.
    if (state.status === 'playing' && !groundFrac && wantK === 1)
      wantK += 0.82 * Math.max(0, ...state.players.map(p => p.alive ? p.thrust : 0));
    state.scrollK += (wantK - state.scrollK) * Math.min(1, dt * (wantK < state.scrollK ? 7 : 4));
    if (Math.abs(wantK - state.scrollK) < 0.005) state.scrollK = wantK;
    if (state.scrollK < 0.97) state.brake = Math.max(0, state.brake - dt * (1 - state.scrollK));
    else state.brake = Math.min(state.brakeMax, state.brake + dt * 0.5);
    // v3.6: the stage the craft is in sets part of the rules (the row of the craft is 8 units down the screen)
    {
      let kind = null, sky = false;
      if (state.status === 'playing' && !state.bossOnly && state.transitionBlend <= 0.3) {
        kind = stageKindAt(getRegionById(state.region), state.regionStartZ, state.worldZ - 8, LEN_K);
        sky = GROUND_OUT.zT === 4 && GROUND_OUT.zK > 0.06;
      }
      if (kind !== state.stage) {
        state.stage = kind;
        if (kind === 'cave') state.rockTimer = 2.6;
        emit('stage', { kind });
      }
      state.skyLock = sky;
    }
    // a transit tunnel is taken at speed
    const scrollDz = ramp.scrollSpeed * dt * (state.status === 'boss' || state.status === 'boss_intro' ? 0.35 : 1.0) * (1 - 0.42 * groundFrac) * state.scrollK * (state.stage === 'tunnel' ? 1.3 : 1);
    state.worldZ += scrollDz;
    // only new ground counts toward finishing the region
    const progressK = state.worldZ >= state.maxWorldZ - 0.01 ? Math.max(0, state.scrollK) : 0;
    if (state.worldZ > state.maxWorldZ || state.maxWorldZ - state.worldZ > 60) state.maxWorldZ = state.worldZ;

    // Overdrive countdown
    if (state.overdriveTimer > 0) {
      state.overdriveTimer -= dt;
      state.overdrive = Math.max(0, state.overdriveTimer / odTime());
      if (state.overdriveTimer <= 0) { state.overdriveTimer = 0; state.overdrive = 0; emit('overdrive_end', {}); }
    }
    const od = state.overdriveTimer > 0;

    // Chain timer decay
    if (state.chain > 0) {
      state.chainTimer -= dt;
      if (state.chainTimer <= 0) state.chain = 0;
    }

    // Combat heat for dynamic music layering
    const threatScore = (state.airEnemies.length * 0.09) + (state.groundEnemies.length * 0.06) + (state.enemyShots.length * 0.03) + (state.boss ? 0.85 : 0) + (state.airEnemies.some((e) => e.type === 'warden') ? 0.5 : 0) + (od ? 0.3 : 0);
    const targetHeat = clamp(threatScore, 0, 1);
    state.combatHeat += (targetHeat - state.combatHeat) * Math.min(1, dt * 1.8);

    // Region progression & smooth boundary blending
    if (state.status === 'playing') {
      state.regionTime += dt * progressK;
      const ratio = state.regionTime / state.regionDuration;

      // Mid-region checkpoint
      if (state.checkpoint === 0 && ratio >= PLAYFIELD.MID_CP_RATIO && state.mode === 'campaign') {
        state.checkpoint = 1;
        captureCheckpoint();
      }

      // Smooth terrain blend across last 12% of region into next region
      state.transitionBlend = ratio > 0.88 ? clamp((ratio - 0.88) / 0.12, 0, 1) : 0;

      // Spawn region's 3 unique hand-designed landmarks
      for (const lm of state.landmarkQueue) {
        if (!lm.spawned && ratio >= lm.triggerRatio) {
          lm.spawned = true;
          const lx = findFooting(lm.side * (7.5 + nextRand() * 4.5), PLAYFIELD.Z_TOP - 8, 'land').x;
          const terr = getTerrainAt(lx, PLAYFIELD.Z_TOP - 8);
          state.landmarks.push({
            id: lm.id,
            region: state.region,
            x: lx,
            z: PLAYFIELD.Z_TOP - 8,
            y: Math.max(terr.height, terr.waterLevel),
          });
          emit('landmark_spawn', { id: lm.id, region: state.region });
        }
      }

      // Air & Ground Wave Spawning
      // v3.6 stage rules: the sky is a dogfight, a hall is packed with ground machines, tunnels and caverns are cramped
      const stg = state.stage;
      state.waveTimerAir -= dt * (stg === 'sky' ? 1.4 : stg === 'tunnel' ? 0.85 : stg === 'hall' ? 0.7 : stg === 'cave' ? 0.9 : 1);
      state.waveTimerGround -= dt * Math.max(0, state.scrollK) * (stg === 'hall' ? 1.55 : stg === 'sky' ? 0.8 : 1);   // ground units arrive with the scroll

      // On-screen target density guarantee: never leave screen empty for long!
      const visibleAir = state.airEnemies.filter((e) => e.z > PLAYFIELD.Z_TOP && e.z < PLAYFIELD.Z_BOTTOM - 2).length;
      const visibleGround = state.groundEnemies.filter((g) => !g.hidden && g.z > PLAYFIELD.Z_TOP && g.z < PLAYFIELD.Z_BOTTOM - 2).length;
      if (visibleAir + visibleGround === 0 && ratio < 0.96) {
        state.waveTimerAir = Math.min(state.waveTimerAir, 0.25);
        if (state.region > 1 || state.regionTime >= 14) {
          state.waveTimerGround = Math.min(state.waveTimerGround, 0.35);
        }
      }

      if (state.waveTimerAir <= 0 && state.airEnemies.length < ramp.maxAir + (stg === 'sky' ? 2 : 0) && ratio < 0.96) {
        spawnAirWave(ramp);
        const rankMod = 1 - state.adaptiveRank * 0.35;
        state.waveTimerAir = Math.max(0.45, ramp.airInterval * rankMod * (0.88 + nextRand() * 0.24));
      }
      if (state.waveTimerGround <= 0 && state.groundEnemies.length < ramp.maxGround + (stg === 'hall' ? 2 : 0) && ratio < 0.96) {
        // Act 1 keeps air and ground slightly alternating unless combined === true
        if (ramp.combined || visibleAir <= 2 || state.regionTime < 30) {
          spawnGroundCluster(ramp, scrollDz);
          state.waveTimerGround = Math.max(0.55, ramp.groundInterval * (0.88 + nextRand() * 0.24));
        } else {
          state.waveTimerGround = 0.45;
        }
      }

      // Cavern rockfalls: a ring on the floor, then the rock. It hits either form.
      if (stg === 'cave') {
        state.rockTimer -= dt;
        if (state.rockTimer <= 0) {
          const alive = state.players.filter((pl) => pl.alive);
          if (alive.length) {
            const tp = alive[Math.floor(nextRand() * alive.length)];
            // the ring is a spot on the cave floor, so it rides down the screen with the scroll: it is put far enough
            // ahead that the rock comes down around where the craft is flying now
            const drift = dt > 0 ? (scrollDz / dt) * 1.5 : 0;
            const rx = clamp(tp.x + (nextRand() - 0.5) * 9, -14.5, 14.5), rz = clamp(tp.z - 1.0 + (nextRand() - 0.5) * 8 - drift, PLAYFIELD.Z_TOP + 4, 20);
            state.rocks.push({ id: state.nextEntityId++, x: rx, z: rz, t: 1.5, dur: 1.5, r: 2.3 });
            emit('rock_warn', { x: rx, z: rz });
          }
          state.rockTimer = Math.max(1.6, 4.0 - state.act * 0.35) * (0.8 + nextRand() * 0.4);
        }
      }

      // Form gates: the level asks for a change of form
      if (!state.bossOnly && !(state.region === 1 && state.mode === 'campaign' && state.regionTime < 55)) {
        // a transit tunnel is a gauntlet of them; there are none above the clouds, where only one form can fly
        state.gateTimer -= dt * Math.max(0, state.scrollK) * (state.stage === 'tunnel' ? 3.2 : 1);
        if (state.gateTimer <= 0 && ratio < 0.9 && state.gates.length === 0 && !skyAt(PLAYFIELD.Z_TOP - 7) && !skyAt(PLAYFIELD.Z_TOP - 70) && !skyAt(PLAYFIELD.Z_TOP + 22)) {   // nor just after it: the craft needs deck to change on
          spawnGateRun();
          state.gateTimer = 30 + nextRand() * 14 - state.act * 1.5;
        }
      }
      if (state.featureMachine === 'warden' && state.regionTime > 3 && !state.airEnemies.some((e) => e.type === 'warden')) spawnWarden(ramp);
      // One Warden sentinel per region, just before the mid-region checkpoint
      if (!state.wardenSpawned && ratio >= 0.40 && ratio < 0.8 && !state.featureMachine && !state.bossOnly
        && !(state.region === 1 && state.mode === 'campaign' && state.regionTime < 40)) {
        spawnWarden(ramp);
      }

      if (ratio >= 1.0) {
        finishRegion();
      }
    }

    // Update Players
    for (let i = 0; i < state.players.length; i++) {
      const p = state.players[i];
      const inp = normInputs[i] || {};
      if (!p.alive) continue;
      if (p.invuln > 0) p.invuln = Math.max(0, p.invuln - dt);
      if (p.gunCd > 0) p.gunCd = Math.max(0, p.gunCd - dt);
      if (p.bombCd > 0) p.bombCd = Math.max(0, p.bombCd - dt);
      if (p.specialCd > 0) p.specialCd = Math.max(0, p.specialCd - dt);
      if (p.morphCd > 0) p.morphCd = Math.max(0, p.morphCd - dt);
      if (p.morphShield > 0) p.morphShield = Math.max(0, p.morphShield - dt);
      if (p.droneCd > 0) p.droneCd = Math.max(0, p.droneCd - dt);
      if (p.missileCd > 0) p.missileCd = Math.max(0, p.missileCd - dt);

      // Morph: flyer <-> ground prowler. A brief phase shift protects the craft while it changes.
      // Above the clouds there is no deck: a prowler takes off by itself and cannot go back down until there is one.
      if (state.skyLock && p.form === 'ground') {
        p.form = 'air'; p.morphCd = 0.5; p.morphShield = 0.7;
        emit('morph', { playerId: p.id, x: p.x, z: p.z, form: 'air', forced: true });
        emit('no_deck', { playerId: p.id });
      }
      if (inp.morph && !p.prevMorph && p.morphCd <= 0) {
        if (state.skyLock) { p.morphCd = 0.5; emit('morph_denied', { playerId: p.id }); }
        else {
          p.form = p.form === 'air' ? 'ground' : 'air';
          p.morphCd = state.upgrades.quickMorph ? 0.45 : 0.85;
          p.morphShield = state.upgrades.quickMorph ? 0.6 : 0.42;
          state.stats.morphs++;
          emit('morph', { playerId: p.id, x: p.x, z: p.z, form: p.form });
        }
      }
      p.prevMorph = inp.morph;
      const mTarget = p.form === 'ground' ? 1 : 0;
      p.morphT = clamp(p.morphT + Math.sign(mTarget - p.morphT) * dt / 0.28, 0, 1);
      const isGround = grounded(p);

      // Quick & precise steering with subtle weight and banking (the prowler is heavier)
      const maxSpd = 21.5 - 6.0 * p.morphT;
      const lastThrust = p.thrust, rolling = p.rolling;
      const roll = maneuver(p, inp, dt, !p.morphT && state.status !== 'boss_intro', state.status === 'playing');
      if (!rolling && p.rolling) emit('barrel_roll', { x: p.x });
      if (lastThrust < .4 && p.thrust >= .4) emit('boost_start', { x: p.x });
      const targetVx = inp.mx * maxSpd + roll;
      const targetVz = inp.mz * maxSpd;
      const accel = 18.0;
      p.vx += (targetVx - p.vx) * Math.min(1, accel * dt);
      p.vz += (targetVz - p.vz) * Math.min(1, accel * dt);
      p.x = clamp(p.x + p.vx * dt, -PLAYFIELD.PLAYER_X_MAX, PLAYFIELD.PLAYER_X_MAX);
      p.z = clamp(p.z + p.vz * dt, PLAYFIELD.PLAYER_Z_MIN, PLAYFIELD.PLAYER_Z_MAX);
      p.bank += (-p.vx * 0.032 * (1 - p.morphT * 0.8) - p.bank) * Math.min(1, 12 * dt);
      p.pitch += (-p.vz * 0.012 * (1 - p.morphT) - p.pitch) * Math.min(1, 10 * dt);

      // Fixed-lead ground bomb sight (shorter mortar lead for the prowler)
      const lead = PLAYFIELD.SIGHT_LEAD - (PLAYFIELD.SIGHT_LEAD - PLAYFIELD.SIGHT_LEAD_GROUND) * p.morphT;
      p.sightX = p.x;
      p.sightZ = p.z - lead;
      let overTarget = false;
      let overHidden = false;
      for (const g of state.groundEnemies) {
        if (g._dead) continue;
        if (dist2(p.sightX, p.sightZ, g.x, g.z) <= (g.r + 1.45) * (g.r + 1.45)) {
          overTarget = true;
          if (g.hidden) {
            overHidden = true;
            g.detected = true;
          }
        }
        // A prowler's ground scanner also picks up buried caches it drives close to
        if (isGround && g.hidden && !g.detected && dist2(p.x, p.z, g.x, g.z) <= 5.2 * 5.2) {
          g.detected = true;
          emit('sight_lock', { playerId: p.id, x: g.x, z: g.z, hidden: true });
        }
      }
      if (state.boss && !state.boss.defeated) {
        for (const part of state.boss.parts) {
          if (!part.alive || part.kind === 'air') continue;
          if (dist2(p.sightX, p.sightZ, part.x, part.z) <= (part.r + 1.6) * (part.r + 1.6)) {
            overTarget = true;
          }
        }
      }
      p.sightLocked = overTarget;
      p.sightOverHidden = overHidden;
      if (p.sightLocked && !p.prevSightLocked) {
        emit('sight_lock', { playerId: p.id, x: p.sightX, z: p.sightZ, hidden: overHidden });
      }
      p.prevSightLocked = p.sightLocked;

      const odRate = od ? 0.62 : 1;
      const odDmg = od ? 1.5 : 1;

      if (!isGround) {
        // Forward Anti-Air Gun
        if (inp.fire && p.gunCd <= 0) {
          p.gunCd = (p.gunLevel >= 4 ? 0.105 : p.gunLevel >= 3 ? 0.12 : 0.135) * odRate;
          const spd = 56;
          const dmg = (p.gunLevel >= 4 ? 1.35 : 1.0) * odDmg;
          const spawnShot = (ox, vx = 0) => {
            state.playerBullets.push({
              id: state.nextEntityId++,
              owner: p.id,
              x: p.x + ox, z: p.z - 1.4,
              vx, vz: -spd,
              dmg,
              level: p.gunLevel,
              od,
            });
          };
          if (p.gunLevel === 1) {
            spawnShot(-0.55); spawnShot(0.55);
          } else if (p.gunLevel === 2) {
            spawnShot(-0.75, -1.2); spawnShot(0); spawnShot(0.75, 1.2);
          } else if (p.gunLevel === 3) {
            spawnShot(-0.9, -4.5); spawnShot(-0.35); spawnShot(0.35); spawnShot(0.9, 4.5);
          } else {
            spawnShot(-1.05, -6.5); spawnShot(-0.45); spawnShot(0); spawnShot(0.45); spawnShot(1.05, 6.5);
          }
          emit('player_gun', { playerId: p.id, level: p.gunLevel });
        }
      } else {
        // Prowler turret: tracks the nearest ground machine and fires along the deck.
        // Its rounds travel under Aegis domes, so shielded units are not safe from it.
        const tgt = nearestGroundTarget(p.x, p.z - 2, 17);
        const want = tgt ? Math.atan2(tgt.x - p.x, -(tgt.z - p.z)) : 0;
        let dA = want - p.turretAngle;
        while (dA > Math.PI) dA -= Math.PI * 2;
        while (dA < -Math.PI) dA += Math.PI * 2;
        p.turretAngle += clamp(dA, -11 * dt, 11 * dt);
        if (inp.fire && p.gunCd <= 0) {
          p.gunCd = (p.gunLevel >= 3 ? 0.1 : 0.118) * odRate;
          const dmg = (0.36 + 0.07 * (p.gunLevel - 1)) * odDmg;
          const spd = 46;
          const shot = (da, side) => {
            const a = p.turretAngle + da;
            const sx = Math.sin(a), sz = -Math.cos(a);
            state.groundShots.push({
              id: state.nextEntityId++, owner: p.id,
              x: p.x + sx * 1.5 + -sz * side, z: p.z + sz * 1.5 + sx * side,
              vx: sx * spd, vz: sz * spd, dmg, age: 0, ttl: 0.4, od,
            });
          };
          if (p.gunLevel <= 2) shot(0, 0);
          else if (p.gunLevel === 3) { shot(0, -0.34); shot(0, 0.34); }
          else { shot(-0.13, -0.3); shot(0, 0); shot(0.13, 0.3); }
          emit('player_cannon', { playerId: p.id, level: p.gunLevel, a: p.turretAngle });
        }
      }

      // Wing drones: fly beside the flyer and fire with it; over a grounded prowler they stay up
      // at flying height and cover the sky with aimed fire.
      if (p.drones > 0 && inp.fire && p.droneCd <= 0) {
        p.droneCd = 0.21 * odRate;
        for (let k = 0; k < p.drones; k++) {
          const dx = p.x + (k === 0 ? -2.7 : 2.7), dz = p.z + 0.9;
          let vx = 0, vz = -56;
          const e = nearestAirTarget(dx, dz - 4, isGround ? 26 : 20);
          if (e) {
            const ax = e.x - dx, az = e.z - dz, len = Math.hypot(ax, az) || 1;
            if (isGround || (az < 0 && Math.abs(ax) < -az * 0.45)) { vx = (ax / len) * 56; vz = (az / len) * 56; }
          }
          state.playerBullets.push({ id: state.nextEntityId++, owner: p.id, x: dx, z: dz - 0.6, vx, vz, dmg: 0.5 * odDmg, level: 1, drone: true, od });
        }
        emit('drone_fire', { playerId: p.id });
      }

      // Seeker missiles: lock the nearest machine on the craft's own plane
      if (p.missileLevel > 0 && inp.fire && p.missileCd <= 0) {
        const tgt = isGround ? nearestGroundTarget(p.x, p.z, 24) : nearestAirTarget(p.x, p.z, 30);
        if (tgt) {
          p.missileCd = (p.missileLevel >= 2 ? 0.8 : 1.25) * odRate;
          const side = (state.tick & 1) ? 1 : -1;
          state.playerMissiles.push({
            id: state.nextEntityId++, owner: p.id, plane: isGround ? 'ground' : 'air',
            x: p.x + side * 1.1, z: p.z, vx: side * 9, vz: -6, age: 0, dmg: 1.8 * odDmg,
          });
          emit('player_missile', { playerId: p.id, x: p.x, z: p.z });
        } else p.missileCd = 0.15;
      }

      // Ground Ordnance: bombs from the flyer, lobbed mortar shells from the prowler
      if (inp.bomb && p.bombCd <= 0) {
        p.bombCd = (p.bombLevel >= 3 ? 0.25 : 0.32) * (od ? 0.75 : 1);
        p.bombsFiredRegion++;
        const y0 = PLAYFIELD.CRAFT_Y * (1 - p.morphT) + 1.2 * p.morphT;
        state.playerBombs.push({
          id: state.nextEntityId++,
          owner: p.id,
          sx: p.x, sz: p.z - 0.8,
          tx: p.sightX, tz: p.sightZ,
          x: p.x, y: y0, y0, lob: isGround, z: p.z - 0.8,
          t: 0,
          dur: PLAYFIELD.BOMB_FLIGHT,
          level: p.bombLevel,
        });
        emit('bomb_drop', { playerId: p.id, x: p.x, z: p.z });
      }

      // Screen-clearing Tempest Pulse Special
      if (inp.special) fireSpecial(p);

      // Prowler on the deck: salvage data cores, and ramming a ground machine hurts both
      if (isGround || state.upgrades.tractor || state.skyLock) {       // above the clouds the flyer scoops them out of the air
        for (const sv of state.salvage) {
          if (sv._dead) continue;
          if (dist2(sv.x, sv.z, p.x, p.z) <= 2.7 * 2.7) {
            sv._dead = true;
            state.stats.salvageCollected++;
            state.salvageBank++;
            addScore(sv.value, false);
            state.chainTimer = Math.max(state.chainTimer, CHAIN_WINDOW);
            chargeOverdrive(0.07);
            emit('salvage', { playerId: p.id, x: sv.x, z: sv.z, pts: sv.value * (od ? 2 : 1) });
            if (state.stats.salvageCollected % 6 === 0) spawnPickup(sv.x, sv.z - 2);
          }
        }
        if (isGround) for (const g of state.groundEnemies) {
          if (g._dead || g.hidden || g.type === 'cache') continue;
          const rr = g.r * 0.72 + 0.7;
          if (dist2(g.x, g.z, p.x, p.z) <= rr * rr && (g.ramCd || 0) <= 0) {
            g.ramCd = 0.6;
            g.hp -= 1.5; g.hitFlash = 0.16;
            emit('ram', { x: g.x, z: g.z });
            if (g.hp <= 0) destroyGroundUnit(g, false, 'ram');
            damagePlayer(p, 'ram');
          }
        }
      }
    }

    // Update Player Bullets
    for (let i = state.playerBullets.length - 1; i >= 0; i--) {
      const b = state.playerBullets[i];
      b.x += b.vx * dt;
      b.z += b.vz * dt;
      if (b.z < PLAYFIELD.Z_TOP - 3 || Math.abs(b.x) > PLAYFIELD.HALF_W + 4) {
        state.playerBullets.splice(i, 1);
        continue;
      }

      let consumed = false;
      // Shoot down curving SAM missiles!
      for (let j = state.enemyShots.length - 1; j >= 0; j--) {
        const s = state.enemyShots[j];
        if (s.kind !== 'missile') continue;
        if (dist2(b.x, b.z, s.x, s.z) <= (s.r + 0.7) * (s.r + 0.7)) {
          state.enemyShots.splice(j, 1);
          bumpChain(s.x, s.z, 80);
          emit('air_kill', { x: s.x, z: s.z, type: 'missile' });
          consumed = true;
          break;
        }
      }
      if (consumed) { state.playerBullets.splice(i, 1); continue; }

      // Hit Air Enemies
      for (const e of state.airEnemies) {
        if (e._dead) continue;
        if (dist2(b.x, b.z, e.x, e.z) <= (e.r + 0.65) * (e.r + 0.65)) {
          consumed = true;
          if (e.type === 'shutter' && !e.shutterOpen) {
            emit('shield_deflect', { x: e.x, z: e.z });
            break;
          }
          if (e.type === 'mirror' && e.baffleOn) {
            e.triggeredRicochet = true;
            state.stats.mirrorRicochets++;
            if ((e.reflectCd || 0) <= 0) {
              e.reflectCd = 0.85;
              const v = aimedVelocity(e.x, e.z, ramp.shotSpeed * 1.0, 0.85);
              fireEnemyShot(e.x, e.z + 1.0, v.vx, v.vz, 'reflected', 'air');
              emit('reflect', { x: e.x, z: e.z });
            }
            break;
          }
          e.hp -= b.dmg;
          e.hitFlash = 0.11;
          if (e.hp <= 0) killAirEnemy(e, b.drone ? 'drone' : 'gun');
          break;
        }
      }
      if (consumed) { state.playerBullets.splice(i, 1); continue; }

      // Hit Boss Air / Both Parts
      if (state.boss && !state.boss.defeated && state.status === 'boss') {
        for (const part of state.boss.parts) {
          if (!part.alive || part.kind === 'ground') continue;
          if (part.isCore && state.boss.coreShielded) continue;
          if (dist2(b.x, b.z, part.x, part.z) <= (part.r + 0.65) * (part.r + 0.65)) {
            damageBossPart(part, b.dmg, b.x, b.z, 'gun');
            consumed = true;
            break;
          }
        }
      }
      if (consumed) state.playerBullets.splice(i, 1);
    }

    // Update Player Bombs (parabolic arc down to terrain height)
    for (let i = state.playerBombs.length - 1; i >= 0; i--) {
      const b = state.playerBombs[i];
      b.t += dt;
      const u = clamp(b.t / b.dur, 0, 1);
      b.x = b.sx + (b.tx - b.sx) * u;
      b.z = b.sz + (b.tz - b.sz) * u;
      const terr = getTerrainAt(b.x, b.z);
      const y0 = b.y0 === undefined ? PLAYFIELD.CRAFT_Y : b.y0;
      b.y = b.lob ? y0 + (terr.height - y0) * u + Math.sin(u * Math.PI) * 4.2 : y0 * (1 - u * u) + terr.height * (u * u);
      if (u >= 1) {
        triggerBombBlast(b);
        state.playerBombs.splice(i, 1);
      }
    }

    // Update Prowler Cannon Rounds (deck plane: ground machines and boss ground parts)
    for (let i = state.groundShots.length - 1; i >= 0; i--) {
      const b = state.groundShots[i];
      b.age += dt;
      b.x += b.vx * dt;
      b.z += b.vz * dt + scrollDz;
      let hit = b.age >= b.ttl || Math.abs(b.x) > PLAYFIELD.HALF_W + 2 || b.z < PLAYFIELD.Z_TOP - 2;
      if (!hit) {
        for (const g of state.groundEnemies) {
          if (g._dead || (g.hidden && !g.detected)) continue;
          if (dist2(b.x, b.z, g.x, g.z) <= (g.r * 0.85 + 0.4) * (g.r * 0.85 + 0.4)) {
            hit = true;
            g.hp -= b.dmg * (state.upgrades.cannonPlus ? 1.35 : 1);
            g.hitFlash = 0.1;
            emit('cannon_hit', { x: b.x, z: b.z });
            if (g.hp <= 0) destroyGroundUnit(g, false, 'cannon');
            break;
          }
        }
      }
      if (!hit && state.boss && !state.boss.defeated && state.status === 'boss') {
        for (const part of state.boss.parts) {
          if (!part.alive || part.kind === 'air') continue;
          if (part.isCore && state.boss.coreShielded) continue;
          if (dist2(b.x, b.z, part.x, part.z) <= (part.r + 0.4) * (part.r + 0.4)) {
            hit = true;
            damageBossPart(part, b.dmg * 2.6 * (state.upgrades.cannonPlus ? 1.35 : 1), b.x, b.z, 'cannon');
            break;
          }
        }
      }
      if (hit) state.groundShots.splice(i, 1);
    }

    // Update Seeker Missiles
    for (let i = state.playerMissiles.length - 1; i >= 0; i--) {
      const m = state.playerMissiles[i];
      m.age += dt;
      const tgt = m.plane === 'ground' ? nearestGroundTarget(m.x, m.z, 40) : nearestAirTarget(m.x, m.z, 40);
      const spd = Math.min(38, 14 + m.age * 60);
      if (tgt) {
        const dx = tgt.x - m.x, dz = tgt.z - m.z, len = Math.hypot(dx, dz) || 1;
        const k = Math.min(1, (3 + m.age * 14) * dt);
        m.vx += ((dx / len) * spd - m.vx) * k;
        m.vz += ((dz / len) * spd - m.vz) * k;
        if (len <= (tgt.r || 1) + 0.7) {
          emit('missile_hit', { x: m.x, z: m.z, plane: m.plane });
          if (tgt.maxHp !== undefined && tgt.ox !== undefined) damageBossPart(tgt, m.dmg * 1.6, m.x, m.z, 'missile');
          else if (m.plane === 'ground') { tgt.hp -= m.dmg; tgt.hitFlash = 0.14; if (tgt.hp <= 0) destroyGroundUnit(tgt, false, 'missile'); }
          else { tgt.hp -= m.dmg; tgt.hitFlash = 0.14; if (tgt.hp <= 0) killAirEnemy(tgt, 'missile'); }
          state.playerMissiles.splice(i, 1);
          continue;
        }
      } else {
        m.vz += (-spd - m.vz) * Math.min(1, 4 * dt);
        m.vx *= Math.pow(0.1, dt);
      }
      m.x += m.vx * dt;
      m.z += m.vz * dt;
      if (m.age > 2.6 || m.z < PLAYFIELD.Z_TOP - 4 || m.z > PLAYFIELD.Z_BOTTOM + 4 || Math.abs(m.x) > PLAYFIELD.HALF_W + 4) state.playerMissiles.splice(i, 1);
    }

    // Update Air Enemies
    for (let i = state.airEnemies.length - 1; i >= 0; i--) {
      const e = state.airEnemies[i];
      if (e._dead) { state.airEnemies.splice(i, 1); continue; }
      e.age += dt;
      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);

      if (e.type === 'warden') {
        if (!e.leaving && (e.age > 34 || state.status !== 'playing' || state.regionTime / state.regionDuration > 0.93)) {
          e.leaving = true;
          emit('warden_escaped', { x: e.x, z: e.z });
        }
        if (e.leaving) {
          e.z -= 16 * dt;
          if (e.z < PLAYFIELD.Z_TOP - 9) { state.airEnemies.splice(i, 1); continue; }
        } else {
          if (e.z < -7) e.z += e.vz * dt;
          const sway = Math.sin(e.age * 0.55 + e.phase) * 9.5;
          e.vx = (sway - e.x) * 2;
          e.x += e.vx * dt;
          e.fireCd -= dt * (0.5 + ramp.fireRate * 0.55);
          if (e.fireCd <= 0 && e.z > -20) {
            const spd = ramp.shotSpeed * 0.72 + 2.2;
            const v = e.variant || 1;
            const pat = e.pattern++ % (v >= 2 ? 4 : 3);
            if (pat === 3) {
              // signature attack of the act's Warden
              if (v === 2) {            // Hammer: three fast heavy bolts
                for (let k = 0; k < 3; k++) { const a = aimedVelocity(e.x, e.z + 1.4, spd * (1.25 + k * 0.12), 0.9); fireEnemyShot(e.x + (k - 1) * 1.6, e.z + 1.4, a.vx, a.vz, 'orb', 'boss'); }
              } else if (v === 3) {     // Tempest: two-armed spiral
                for (let k = 0; k < 8; k++) for (const arm of [0, Math.PI]) {
                  const a = e.age * 1.3 + arm + k * 0.34;
                  fireEnemyShot(e.x, e.z, Math.sin(a) * spd * (0.6 + k * 0.05), Math.cos(a) * spd * (0.6 + k * 0.05), 'dart', 'boss');
                }
              } else {                  // Aegis / Sovereign: a wall of bolts with one gap to slip through
                const gap = Math.floor(nextRand() * 9);
                for (let k = 0; k < 11; k++) { if (k === gap || k === gap + 1) continue; fireEnemyShot(-15 + k * 3, e.z + 1, 0, spd * 0.8, 'orb', 'boss'); }
                if (v >= 5) { const a = aimedVelocity(e.x, e.z + 1, spd * 1.15, 0.95); fireEnemyShot(e.x, e.z + 1, a.vx, a.vz, 'orb', 'boss'); }
              }
            } else if (pat === 0) {
              const v0 = aimedVelocity(e.x, e.z, spd, 0.9);
              const a0 = Math.atan2(v0.vx, v0.vz);
              for (let k = -2; k <= 2; k++) fireEnemyShot(e.x, e.z + 1.6, Math.sin(a0 + k * 0.2) * spd, Math.cos(a0 + k * 0.2) * spd, 'dart', 'boss');
            } else if (pat === 1) {
              const n = state.act >= 3 ? 12 : 9;
              for (let k = 0; k < n; k++) {
                const a = e.age * 0.9 + (k / n) * Math.PI * 2;
                fireEnemyShot(e.x, e.z, Math.sin(a) * spd * 0.85, Math.cos(a) * spd * 0.85, 'orb', 'boss');
              }
            } else {
              for (const ox of [-2.6, 2.6]) {
                const v = aimedVelocity(e.x + ox, e.z + 0.8, spd * 1.08, 0.95);
                fireEnemyShot(e.x + ox, e.z + 0.8, v.vx, v.vz, 'orb', 'boss');
              }
              if (state.act >= 2 && state.airEnemies.length < ramp.maxAir + 2) {
                for (const sx of [-1, 1]) state.airEnemies.push(makeAir('escort', e.x + sx * 3, e.z + 1, { vx: sx * 4.5, vz: 11, hp: 1.2, maxHp: 1.2, r: 0.95, score: 200 }));
              }
            }
            e.fireCd = 1.55;
            emit('warden_fire', { x: e.x, z: e.z, pat });
          }
        }
      } else if (e.type === 'weaver') {
        e.x = clamp(e.baseX + Math.sin(e.age * 2.8 + e.phase) * 5.2, -16, 16);
        e.z += e.vz * dt;
      } else if (e.type === 'diver') {
        if (!e.diving && e.z > -16 && e.z < -8) {
          e.warnTimer = 0.65;
          e.diving = true;
          const tgt = nearestAlivePlayer(e.x, e.z);
          e.diveVx = tgt ? clamp((tgt.x - e.x) * 1.15, -10, 10) : 0;
        }
        if (e.diving && e.warnTimer > 0) {
          e.warnTimer -= dt;
          e.z += e.vz * 0.45 * dt;
        } else if (e.diving) {
          e.x = clamp(e.x + e.diveVx * dt, -16, 16);
          e.z += e.vz * 1.65 * dt;
        } else {
          e.z += e.vz * dt;
        }
      } else if (e.type === 'shutter') {
        e.shutterTimer -= dt;
        if (e.shutterTimer <= 0) {
          e.shutterOpen = !e.shutterOpen;
          e.shutterTimer = e.shutterOpen ? 1.45 : 1.75;
        }
        e.x = clamp(e.x + Math.sin(e.age * 1.6 + e.phase) * 3.5 * dt, -15, 15);
        e.z += e.vz * dt;
      } else if (e.type === 'mirror') {
        if (e.reflectCd > 0) e.reflectCd -= dt;
        e.baffleTimer -= dt;
        if (e.baffleTimer <= 0) {
          e.baffleOn = !e.baffleOn;
          e.baffleTimer = e.baffleOn ? 1.55 : 1.85;
        }
        e.z += e.vz * dt;
      } else if (e.type === 'harrier') {
        if (e.dodgeCd > 0) e.dodgeCd -= dt;
        if (e.dodgeCd <= 0) {
          for (const b of state.playerBullets) {
            if (b.z > e.z && b.z - e.z < 9 && Math.abs(b.x - e.x) < 1.6) {
              e.vx = (e.x >= b.x ? 1 : -1) * 13.5;
              e.dodgeCd = 0.7;
              break;
            }
          }
        }
        e.vx *= Math.pow(0.15, dt);
        e.x = clamp(e.x + e.vx * dt, -15.5, 15.5);
        e.z += e.vz * dt;
      } else if (e.type === 'gunship') {
        if (e.z < -10) e.z += e.vz * dt;
        else if (e.age > 9.5) e.z += e.vz * 1.3 * dt;
        e.x = clamp(e.baseX + Math.sin(e.age * 0.9 + e.phase) * 4.5, -13, 13);
      } else if (e.type === 'interceptor') {
        e.x = clamp(e.x + Math.sin(e.age * 2.1 + e.phase) * 8.0 * dt, -16, 16);
        e.z += e.vz * dt;
      } else {
        e.x = clamp(e.x + e.vx * dt, -16.5, 16.5);
        e.z += e.vz * dt;
      }

      // Enemy Air Firing with telegraph warning!
      if (e.type !== 'warden' && e.z > PLAYFIELD.Z_TOP + 2 && e.z < 10) {
        e.fireCd -= dt * ramp.fireRate;
        if (e.fireCd <= 0) {
          if (e.type === 'minelayer') {
            state.enemyMines.push({ id: state.nextEntityId++, x: e.x, z: e.z, age: 0, armTime: Math.max(0.8, ramp.warningTime * 0.75) });
            e.fireCd = 2.6;
          } else if (e.type === 'shutter' && !e.shutterOpen) {
            e.fireCd = 0.4;
          } else if (e.type === 'gunship') {
            const v0 = aimedVelocity(e.x, e.z, ramp.shotSpeed * 0.9, ramp.aimBias);
            const a0 = Math.atan2(v0.vx, v0.vz);
            for (let s = -1; s <= 1; s++) {
              fireEnemyShot(e.x, e.z + 1, Math.sin(a0 + s * 0.28) * ramp.shotSpeed * 0.9, Math.cos(a0 + s * 0.28) * ramp.shotSpeed * 0.9, 'orb', 'air');
            }
            e.fireCd = 2.0;
          } else {
            const v = aimedVelocity(e.x, e.z, ramp.shotSpeed, ramp.aimBias);
            fireEnemyShot(e.x, e.z + 0.8, v.vx, v.vz, e.type === 'interceptor' ? 'dart' : 'orb', 'air');
            e.fireCd = AIR_TYPES[e.type].fireCd;
          }
        }
      }

      // Air-to-player collision
      for (const p of state.players) {
        if (!p.alive || grounded(p)) continue;   // machines in the air pass over a grounded prowler
        if (dist2(e.x, e.z, p.x, p.z) <= (e.r + PLAYFIELD.PLAYER_HIT_R) * (e.r + PLAYFIELD.PLAYER_HIT_R)) {
          if (e.type !== 'warden') e._dead = true;
          damagePlayer(p, 'collision');
        }
      }

      if (e.z > PLAYFIELD.Z_BOTTOM + 4) state.airEnemies.splice(i, 1);
    }

    // Update Air Mines
    for (let i = state.enemyMines.length - 1; i >= 0; i--) {
      const m = state.enemyMines[i];
      m.age += dt;
      m.z += scrollDz * 0.45;
      if (m.age >= m.armTime) {
        const spd = ramp.shotSpeed * 0.78;
        for (let k = 0; k < 4; k++) {
          const a = k * (Math.PI * 0.5) + Math.PI * 0.25;
          fireEnemyShot(m.x, m.z, Math.sin(a) * spd, Math.cos(a) * spd, 'orb', 'air');
        }
        emit('mine_burst', { x: m.x, z: m.z });
        state.enemyMines.splice(i, 1);
      }
    }

    // Update Ground Enemies
    for (let i = state.groundEnemies.length - 1; i >= 0; i--) {
      const g = state.groundEnemies[i];
      if (g._dead) { state.groundEnemies.splice(i, 1); continue; }
      g.age += dt;
      if (g.hitFlash > 0) g.hitFlash = Math.max(0, g.hitFlash - dt);
      if (g.ramCd > 0) g.ramCd -= dt;
      g.z += scrollDz + g.vzOffset * dt;
      if (g.vx) {
        g.x += g.vx * dt;
        if (Math.abs(g.x) > 15.2) g.vx = -g.vx;
        // a crawler turns back at the water's edge instead of driving in
        else if (g.type === 'crawler' && g.surf === 'land' && (state.tick + g.id) % 6 === 0 && surfAt(g.x + Math.sign(g.vx) * 1.8, g.z).surface !== 'land') g.vx = -g.vx;
      }

      // Ground Firing (hidden caches & fuel depots & shield pylons & passive train cars never shoot)
      if (!g.hidden && !g.passiveCar && g.type !== 'fueldepot' && g.type !== 'shieldgen' && g.z > PLAYFIELD.Z_TOP + 3 && g.z < 14) {
        g.fireCd -= dt * ramp.fireRate;
        if (g.fireCd <= 0) {
          if (g.type === 'radar') {
            g.radarSummoned = true;
            g.fireCd = 6.2;
            if (state.airEnemies.length < ramp.maxAir + 2) {
              for (const sx of [-12, 12]) {
                state.airEnemies.push(makeAir('escort', sx, PLAYFIELD.Z_TOP - 2, { vx: sx < 0 ? 3.5 : -3.5, vz: 12.5, hp: 1.3, maxHp: 1.3, r: 0.95, phase: 0, fireCd: 1.6, score: 200 }));
              }
              emit('radar_alert', { x: g.x, z: g.z });
            }
          } else if (g.type === 'sam') {
            const v = aimedVelocity(g.x, g.z, ramp.shotSpeed * 0.72, 0.8);
            fireEnemyShot(g.x, g.z, v.vx, v.vz, 'missile');
            emit('missile_launch', { x: g.x, z: g.z });
            g.fireCd = GROUND_TYPES.sam.fireCd;
          } else if (g.type === 'silo') {
            g.siloOpen = true;
            const spokes = 4;
            for (let k = 0; k < spokes; k++) {
              const a = (k / spokes) * Math.PI * 2 + g.age;
              fireEnemyShot(g.x, g.z, Math.sin(a) * ramp.shotSpeed * 0.75, Math.cos(a) * ramp.shotSpeed * 0.75, 'orb');
            }
            g.fireCd = GROUND_TYPES.silo.fireCd;
          } else {
            const v = aimedVelocity(g.x, g.z, ramp.shotSpeed * 0.88, ramp.aimBias);
            fireEnemyShot(g.x, g.z, v.vx, v.vz, 'orb');
            g.fireCd = GROUND_TYPES[g.type].fireCd;
          }
        }
      }

      if (g.z > PLAYFIELD.Z_BOTTOM + 6) state.groundEnemies.splice(i, 1);
    }

    // Update Boss
    updateBoss(dt, ramp);

    // Update Enemy Shots
    for (let i = state.enemyShots.length - 1; i >= 0; i--) {
      const s = state.enemyShots[i];
      if (!s || s._dead) { state.enemyShots.splice(i, 1); continue; }
      s.age += dt;
      if (s.homing > 0 && s.age < 2.2) {
        const tgt = nearestAlivePlayer(s.x, s.z);
        if (tgt) {
          const dx = tgt.x - s.x, dz = tgt.z - s.z;
          const len = Math.hypot(dx, dz) || 1;
          const spd = Math.hypot(s.vx, s.vz) || 12;
          s.vx += ((dx / len) * spd - s.vx) * Math.min(1, s.homing * dt);
          s.vz += ((dz / len) * spd - s.vz) * Math.min(1, s.homing * dt);
        }
      }
      s.x += s.vx * dt;
      s.z += s.vz * dt;
      if (Math.abs(s.x) > PLAYFIELD.HALF_W + 6 || s.z < PLAYFIELD.Z_TOP - 6 || s.z > PLAYFIELD.Z_BOTTOM + 6) {
        s._dead = true;
        continue;
      }
      for (const p of state.players) {
        if (!p.alive || (s.src === 'air' && grounded(p))) continue;
        if (dist2(s.x, s.z, p.x, p.z) <= (s.r + PLAYFIELD.PLAYER_HIT_R) * (s.r + PLAYFIELD.PLAYER_HIT_R)) {
          s._dead = true;
          damagePlayer(p, s.kind);
          break;
        }
      }
    }
    state.enemyShots = state.enemyShots.filter((s) => s && !s._dead);

    // Update Pickups
    for (let i = state.pickups.length - 1; i >= 0; i--) {
      const pk = state.pickups[i];
      pk.age += dt;
      pk.z += pk.vz * dt;
      let taken = false;
      for (const p of state.players) {
        if (!p.alive) continue;
        if (dist2(pk.x, pk.z, p.x, p.z) <= 2.3 * 2.3) {
          taken = true;
          if (pk.kind === 'weapon') p.gunLevel = Math.min(4, p.gunLevel + 1);
          else if (pk.kind === 'bomb') p.bombLevel = Math.min(3, p.bombLevel + 1);
          else if (pk.kind === 'shield') p.shield = Math.min(p.maxShield, p.shield + 1);
          else if (pk.kind === 'special') p.specials = Math.min(p.maxSpecials, p.specials + 1);
          else if (pk.kind === 'drone') p.drones = Math.min(2, p.drones + 1);
          else if (pk.kind === 'missile') p.missileLevel = Math.min(2, p.missileLevel + 1);
          else if (pk.kind === 'life') p.lives = Math.min(7, p.lives + 1);
          else addScore(1500, false);
          addScore(250, false);
          emit('pickup', { playerId: p.id, kind: pk.kind, x: pk.x, z: pk.z });
          break;
        }
      }
      if (taken || pk.z > PLAYFIELD.Z_BOTTOM + 4) state.pickups.splice(i, 1);
    }

    // Salvage cores ride the deck
    for (let i = state.salvage.length - 1; i >= 0; i--) {
      const sv = state.salvage[i];
      sv.z += scrollDz;
      sv.age += dt;
      if (sv._dead || sv.z > PLAYFIELD.Z_BOTTOM + 5) state.salvage.splice(i, 1);
    }

    // Rockfalls: the ring rides the floor; when the time is up, whatever craft is under it is hit
    for (let i = state.rocks.length - 1; i >= 0; i--) {
      const rk = state.rocks[i];
      rk.z += scrollDz;
      rk.t -= dt;
      if (rk.t > 0) continue;
      emit('rock_impact', { x: rk.x, z: rk.z, r: rk.r });
      for (const p of state.players) {
        if (p.alive && dist2(p.x, p.z, rk.x, rk.z) <= (rk.r + 0.3) * (rk.r + 0.3)) damagePlayer(p, 'rock');
      }
      state.rocks.splice(i, 1);
    }

    // Form gates ride the deck. A beam gate catches flyers, live plating catches prowlers.
    for (let i = state.gates.length - 1; i >= 0; i--) {
      const g = state.gates[i];
      g.z += scrollDz;
      g.age += dt;
      if (state.skyLock && skyAt(g.z)) { state.gates.splice(i, 1); continue; }
      for (const p of state.players) {
        if (!p.alive || g.hit[p.id]) continue;
        const wrong = g.kind === 'beam' ? p.morphT < 0.5 : p.morphT >= 0.5;
        if (wrong && Math.abs(p.z - g.z) <= g.half + 0.9) {
          g.hit[p.id] = true;
          state.stats.gatesHit++;
          emit('gate_hit', { x: p.x, z: g.z, kind: g.kind, playerId: p.id });
          damagePlayer(p, 'gate');
        }
      }
      if (g.z > PLAYFIELD.Z_BOTTOM + 4) {
        if (!Object.keys(g.hit).length && state.status === 'playing') {
          state.stats.gatesCleared++;
          addScore(250, false);
          emit('gate_clear', { kind: g.kind });
        }
        state.gates.splice(i, 1);
      }
    }

    // Scroll craters, landmarks & special waves
    for (let i = state.craters.length - 1; i >= 0; i--) {
      const c = state.craters[i];
      c.z += scrollDz;
      c.age += dt;
      if (c.z > PLAYFIELD.Z_BOTTOM + 12) state.craters.splice(i, 1);
    }
    for (let i = state.landmarks.length - 1; i >= 0; i--) {
      const lm = state.landmarks[i];
      lm.z += scrollDz;
      if (lm.z > PLAYFIELD.Z_BOTTOM + 22) state.landmarks.splice(i, 1);
    }
    for (let i = state.specialWaves.length - 1; i >= 0; i--) {
      const w = state.specialWaves[i];
      w.age += dt;
      w.r = (w.age / w.ttl) * w.maxR;
      if (w.age >= w.ttl) state.specialWaves.splice(i, 1);
    }

    // Measure on-screen target density
    if (state.status === 'playing' || state.status === 'boss') {
      state.densityTicks++;
      const hasTarget =
        state.airEnemies.some((e) => e.z >= PLAYFIELD.Z_TOP && e.z <= PLAYFIELD.Z_BOTTOM) ||
        state.groundEnemies.some((g) => !g.hidden && g.z >= PLAYFIELD.Z_TOP && g.z <= PLAYFIELD.Z_BOTTOM) ||
        (state.boss && !state.boss.defeated);
      if (hasTarget) state.densityOccupiedTicks++;
    }

    return state.events;
  }

  function restartFromCheckpoint() {
    const snap = state.checkpointSnapshot;
    if (!snap) return;
    state.restarts++;
    state.region = snap.region;
    state.act = snap.act;
    state.checkpoint = snap.checkpoint;
    state.regionTime = snap.regionTime;
    state.worldZ = snap.worldZ; state.maxWorldZ = snap.worldZ; state.scrollK = 1; state.brake = state.brakeMax; state.brakeHoldT = 0;
    state.regionStartZ = snap.regionStartZ;
    state.score = snap.score;
    state.baseScore = snap.baseScore;
    state.chainBonusTotal = snap.chainBonusTotal;
    state.nextExtraLifeAt = snap.nextExtraLifeAt;
    state.loop = snap.loop;
    state.chain = 0;
    state.chainTimer = 0;
    state.status = 'playing';
    state.boss = null;
    state.airEnemies.length = 0;
    state.groundEnemies.length = 0;
    state.playerBullets.length = 0;
    state.playerBombs.length = 0;
    state.enemyShots.length = 0;
    state.enemyMines.length = 0;
    state.pickups.length = 0;
    state.groundShots.length = 0;
    state.playerMissiles.length = 0;
    state.salvage.length = 0;
    state.gates.length = 0; state.gateTimer = 18;
    state.rocks.length = 0; state.rockTimer = 3; state.stage = null; state.skyLock = false;
    state.wardenSpawned = !!snap.sideEntry;
    state.overdriveTimer = 0;
    state.overdrive = Math.min(state.overdrive, 0.5);
    state.players.forEach((p, idx) => {
      const ps = snap.players[idx] || snap.players[0];
      resetFlight(p);
      p.alive = true;
      p.x = state.coop ? (idx === 0 ? -4.5 : 4.5) : 0;
      p.z = 14.5;
      p.vx = 0; p.vz = 0; p.bank = 0;
      p.lives = ps.lives;
      p.shield = ps.shield;
      p.gunLevel = ps.gunLevel;
      p.bombLevel = ps.bombLevel;
      p.specials = ps.specials;
      p.drones = ps.drones || 0;
      p.missileLevel = ps.missileLevel || 0;
      p.form = 'air'; p.morphT = 0; p.morphCd = 0; p.morphShield = 0;
      p.invuln = 2.5;
    });
    emit('checkpoint_restart', { region: state.region, cp: state.checkpoint, restarts: state.restarts, score: state.score });
  }

  function exportSaveData() {
    const snap = state.checkpointSnapshot || {
      region: state.region, act: state.act, checkpoint: state.checkpoint,
      regionTime: state.regionTime, worldZ: state.worldZ, regionStartZ: state.regionStartZ,
      score: state.score, baseScore: state.baseScore, chainBonusTotal: state.chainBonusTotal,
      nextExtraLifeAt: state.nextExtraLifeAt, loop: state.loop,
      players: state.players.map((p) => ({
        gunLevel: p.gunLevel, bombLevel: p.bombLevel, shield: p.shield, specials: p.specials, lives: p.lives,
        drones: p.drones, missileLevel: p.missileLevel,
      })),
    };
    return {
      mode: state.mode,
      difficulty: state.difficulty,
      coop: state.coop,
      seed: state.seed,
      restarts: state.restarts,
      ranked: state.ranked,
      snapshot: snap,
      upgrades: Object.keys(state.upgrades),
      salvageBank: state.salvageBank,
    };
  }

  function restoreFromSave(save) {
    if (!save || !save.snapshot) return false;
    state.checkpointSnapshot = save.snapshot;
    state.restarts = save.restarts || 0;
    state.ranked = !!save.ranked;
    restartFromCheckpoint();
    for (const id of save.upgrades || []) if (UPGRADES[id]) applyUpgrade(id);
    state.salvageBank = save.salvageBank || 0;
    // Restoring a saved run is NOT a death restart — keep exact saved restart count
    state.restarts = save.restarts || 0;
    return true;
  }

  // Practice starts just before the first bank. Save that position as the
  // restart point without advancing a campaign or writing to the leaderboard.
  if ((mode === 'practice' && options.sideEntry) || (mode === 'demo' && Number.isInteger(options.tourStage))) {
    const i = mode === 'demo' ? options.tourStage : STAGE[startRegion].indexOf('sky');
    if (i >= 0 && i < SPAN.length) {
      GROUND_OUT.lenK = LEN_K;
      const fraction = SPAN[i][0] + 0.024;
      state.worldZ = state.maxWorldZ = state.regionStartZ + regLenOf(startRegion) * fraction + 8;
      state.regionTime = state.regionDuration * fraction;
      state.checkpoint = 1;
      state.wardenSpawned = true;
    }
  }

  // Initialize first region
  shuffleFormations();
  scheduleRegionLandmarks(getRegionById(state.region));
  if (state.regionTime > 0) {
    for (const lm of state.landmarkQueue) lm.spawned = lm.triggerRatio < state.regionTime / state.regionDuration;
  }
  captureCheckpoint();
  if (mode === 'practice' && options.sideEntry) {
    state.checkpointSnapshot.regionTime = state.regionTime;
    state.checkpointSnapshot.sideEntry = true;
  }
  if (bossOnly >= 1 && bossOnly <= 5) {
    spawnBoss(bossOnly);
  }

  return {
    state,
    step,
    restartFromCheckpoint,
    exportSaveData,
    upgradeOffer,
    buyUpgrade,
    restoreFromSave,
    getTerrainAt,
    currentRamp,
  };
}
