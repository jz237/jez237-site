// Talonfall 2026 — Fixed-Step Deterministic Simulation Engine (60 Hz, Zero DOM / Zero Three.js)
import {
  PLAYFIELD, FIXED_DT, REGIONS, AIR_TYPES, GROUND_TYPES, BOSS_DEFS,
  DIFFICULTY_MULT, getRampRow,
} from './config.js?v=2';
import { mulberry32, sampleBlendedTerrain, getRegionById } from './rng.js?v=2';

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
    const offset = coop ? (index === 0 ? -4.5 : 4.5) : 0;
    return {
      id: index,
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
      form: 0,         // 0 = flight, 1 = crawler (on the deck)
      morph: 0,        // 0..1 animation toward the crawler form
      morphCd: 0,
      prevMorph: false,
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
    };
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
    maxWorldZ: 0,        // furthest point reached (a crawler may back up a little way from it)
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
    state.events.push({ ...data, kind: data.type, type, tick: state.tick });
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
    const mult = isChainEligible ? Math.min(5, 1 + Math.floor(state.chain / 5) * 0.5) : 1;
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
  }

  function bumpChain(x, z, pts) {
    state.chain++;
    if (state.chain > state.maxChain) state.maxChain = state.chain;
    state.chainTimer = 3.6;
    addScore(pts, true);
    emit('score_pop', { x, z, pts, chain: state.chain });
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
      })),
    };
    emit('checkpoint', { region: state.region, act: state.act, cp: state.checkpoint, snapshot: state.checkpointSnapshot });
  }

  function spawnPickup(x, z, kind) {
    const valid = kind || (nextRand() < 0.35 ? 'weapon' : nextRand() < 0.62 ? 'bomb' : nextRand() < 0.80 ? 'shield' : 'special');
    state.pickups.push({
      id: state.nextEntityId++,
      kind: valid, // 'weapon' | 'bomb' | 'shield' | 'special' | 'life' | 'relic'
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
    if (state.featureMachine && AIR_TYPES[state.featureMachine] && nextRand() < 0.72) {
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

  function spawnGroundCluster(ramp) {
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
    const tInfo = getTerrainAt(0, spawnZ);
    let x = (nextRand() * 2 - 1) * 13.5;
    if (spec.naval) {
      x = clamp(tInfo.riverCenter + (nextRand() - 0.5) * Math.max(2, reg.riverWidth * 0.45), -14, 14);
    } else if (type === 'train') {
      x = (nextRand() < 0.5 ? -13.5 : 13.5);
    }

    const hp = Math.max(1, Math.round(spec.hp * (state.act >= 4 ? 1.25 : 1)));
    const makeUnit = (ux, uz, utype, extra = {}) => {
      const s = GROUND_TYPES[utype];
      state.groundEnemies.push({
        id: state.nextEntityId++,
        type: utype,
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
      for (let c = 0; c < 3; c++) {
        makeUnit(x - dir * c * 3.8, spawnZ, 'train', { vx: dir * 4.0, hp: 1.5, passiveCar: c > 0 });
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
      defeated: false,
      deathTimer: 0,
    };
    for (const pl of state.players) pl.hitsTakenBoss = 0;
    state.status = 'boss_intro';
    state.bossIntroTimer = 2.6;
    emit('boss_intro', { act: def.act, id: def.id, name: def.name, subtitle: def.subtitle });
  }

  function fireEnemyShot(x, z, vx, vz, kind = 'orb') {
    state.enemyShots.push({
      id: state.nextEntityId++,
      x, z, vx, vz,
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
    if (!p.alive || p.invuln > 0) return;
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
      p.form = 0; p.morph = 0; p.morphCd = 0.4;
      p.x = state.coop ? (p.id === 0 ? -4.5 : 4.5) : 0;
      p.z = 16.5;
      p.vx = 0; p.vz = 0;
      // Clear immediate bullets around respawn (mark dead so iteration never shifts indices)
      for (const s of state.enemyShots) {
        if (dist2(s.x, s.z, p.x, p.z) <= 100) s._dead = true;
      }
    }
  }

  function destroyGroundUnit(g, byChain = false) {
    if (g._dead) return;
    g._dead = true;
    state.stats.groundKills++;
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
      emit('ground_kill', { x: g.x, z: g.z, y: terr.height, type: g.type, chain: byChain });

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
            destroyGroundUnit(other, true);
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
          damageBossPart(part, 3.2 + (b.level - 1) * 1.1, b.tx, b.tz);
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

  function damageBossPart(part, dmg, hx, hz) {
    if (!part.alive) return;
    part.hp -= dmg;
    part.hitFlash = 0.12;
    emit('boss_part_hit', { x: hx, z: hz, partId: part.id });
    if (part.hp <= 0) {
      part.alive = false;
      bumpChain(part.x, part.z, part.isCore ? state.boss.score : 1500);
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
        e._dead = true;
        kills++;
        state.stats.airKills++;
        bumpChain(e.x, e.z, e.score);
        emit('air_kill', { x: e.x, z: e.z, type: e.type });
      }
    }
    for (const g of state.groundEnemies) {
      if (g._dead || g.hidden || g.z < PLAYFIELD.Z_TOP || g.z > PLAYFIELD.Z_BOTTOM) continue;
      g.hp -= 4;
      if (g.hp <= 0) { kills++; destroyGroundUnit(g, false); }
    }
    if (state.boss && !state.boss.defeated && state.status === 'boss') {
      for (const part of state.boss.parts) {
        if (!part.alive || (part.isCore && state.boss.coreShielded)) continue;
        damageBossPart(part, 8, part.x, part.z);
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
          fireEnemyShot(part.x, part.z, v.vx, v.vz, 'orb');
        } else if (part.fire === 'fan3' || part.fire === 'fan5') {
          const n = part.fire === 'fan5' ? 5 : 3;
          const v0 = aimedVelocity(part.x, part.z, shotSpd * 0.92, ramp.aimBias);
          const baseA = Math.atan2(v0.vx, v0.vz);
          for (let i = 0; i < n; i++) {
            const a = baseA + (i - (n - 1) / 2) * 0.22;
            fireEnemyShot(part.x, part.z, Math.sin(a) * shotSpd * 0.92, Math.cos(a) * shotSpd * 0.92, 'dart');
          }
        } else if (part.fire === 'missile') {
          fireEnemyShot(part.x, part.z, (nextRand() - 0.5) * 4, shotSpd * 0.65, 'missile');
          emit('missile_launch', { x: part.x, z: part.z });
        } else if (part.fire === 'radial' || part.fire === 'spiral' || part.fire === 'sweep' || part.fire === 'finale') {
          const spokes = part.fire === 'finale' ? 10 : part.fire === 'sweep' ? 7 : 8;
          const base = b.age * 1.4;
          for (let i = 0; i < spokes; i++) {
            const a = base + (i / spokes) * Math.PI * 2;
            fireEnemyShot(part.x, part.z, Math.sin(a) * shotSpd * 0.82, Math.cos(a) * shotSpd * 0.82, 'orb');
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
        morph: !!inp.morph,
      };
    });
    if (state.tick % 450 === 1 || !state.replaySnapshot) {
      state.replaySnapshot = {
        tick: state.tick,
        region: state.region,
        worldZ: state.worldZ,
        score: state.score,
        players: state.players.map((p) => ({ x: p.x, z: p.z, gunLevel: p.gunLevel, bombLevel: p.bombLevel })),
      };
      state.replayInputRing = [];
    }
    state.replayInputRing.push(normInputs);
    if (state.replayInputRing.length > 900) state.replayInputRing.shift();

    const ramp = currentRamp();
    // A crawler drives the scroll: pull back to hold it, keep holding to back up. The hold meter limits how long,
    // so the scroll cannot be parked to farm points. Flight form, boss fights and co-op with anyone airborne roll on.
    let wantK = 1;
    if (state.status === 'playing') {
      let alive = 0, onDeck = 0, pull = -1;
      state.players.forEach((p, i) => { if (p.alive) { alive++; if (p.morph > 0.5) onDeck++; pull = Math.max(pull, normInputs[i].mz); } });
      if (alive > 0 && onDeck === alive && pull >= 0.25 && state.brake > 0) {
        state.brakeHoldT += dt;
        wantK = state.brakeHoldT > 0.6 && state.worldZ > state.maxWorldZ - 30 ? -0.6 : 0;
      } else state.brakeHoldT = 0;
    } else state.brakeHoldT = 0;
    state.scrollK += (wantK - state.scrollK) * Math.min(1, dt * (wantK < state.scrollK ? 7 : 4));
    if (Math.abs(wantK - state.scrollK) < 0.005) state.scrollK = wantK;
    if (state.scrollK < 0.97) state.brake = Math.max(0, state.brake - dt * (1 - state.scrollK));
    else state.brake = Math.min(state.brakeMax, state.brake + dt * 0.5);
    const scrollDz = ramp.scrollSpeed * dt * (state.status === 'boss' || state.status === 'boss_intro' ? 0.35 : 1.0) * state.scrollK;
    state.worldZ += scrollDz;
    // only new ground counts toward finishing the region
    const progressK = state.worldZ >= state.maxWorldZ - 0.01 ? Math.max(0, state.scrollK) : 0;
    if (state.worldZ > state.maxWorldZ || state.maxWorldZ - state.worldZ > 60) state.maxWorldZ = state.worldZ;

    // Chain timer decay
    if (state.chain > 0) {
      state.chainTimer -= dt;
      if (state.chainTimer <= 0) state.chain = 0;
    }

    // Combat heat for dynamic music layering
    const threatScore = (state.airEnemies.length * 0.09) + (state.groundEnemies.length * 0.06) + (state.enemyShots.length * 0.03) + (state.boss ? 0.85 : 0);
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
          const lx = lm.side * (7.5 + nextRand() * 4.5);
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
      state.waveTimerAir -= dt;
      state.waveTimerGround -= dt * Math.max(0, state.scrollK);   // ground units arrive with the scroll

      // On-screen target density guarantee: never leave screen empty for long!
      const visibleAir = state.airEnemies.filter((e) => e.z > PLAYFIELD.Z_TOP && e.z < PLAYFIELD.Z_BOTTOM - 2).length;
      const visibleGround = state.groundEnemies.filter((g) => !g.hidden && g.z > PLAYFIELD.Z_TOP && g.z < PLAYFIELD.Z_BOTTOM - 2).length;
      if (visibleAir + visibleGround === 0 && ratio < 0.96) {
        state.waveTimerAir = Math.min(state.waveTimerAir, 0.25);
        if (state.region > 1 || state.regionTime >= 14) {
          state.waveTimerGround = Math.min(state.waveTimerGround, 0.35);
        }
      }

      if (state.waveTimerAir <= 0 && state.airEnemies.length < ramp.maxAir && ratio < 0.96) {
        spawnAirWave(ramp);
        const rankMod = 1 - state.adaptiveRank * 0.35;
        state.waveTimerAir = Math.max(0.45, ramp.airInterval * rankMod * (0.88 + nextRand() * 0.24));
      }
      if (state.waveTimerGround <= 0 && state.groundEnemies.length < ramp.maxGround && ratio < 0.96) {
        // Act 1 keeps air and ground slightly alternating unless combined === true
        if (ramp.combined || visibleAir <= 2 || state.regionTime < 30) {
          spawnGroundCluster(ramp);
          state.waveTimerGround = Math.max(0.55, ramp.groundInterval * (0.88 + nextRand() * 0.24));
        } else {
          state.waveTimerGround = 0.45;
        }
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

      // Change form: flight <-> crawler. The crawler rides the deck: its guns hit ground targets directly,
      // air machines pass overhead without touching it, and it cannot bomb or shoot upward.
      if (p.morphCd > 0) p.morphCd = Math.max(0, p.morphCd - dt);
      if (inp.morph && !p.prevMorph && p.morphCd <= 0) {
        p.form = p.form ? 0 : 1;
        p.morphCd = 0.55;
        emit('morph', { playerId: p.id, x: p.x, z: p.z, form: p.form });
      }
      p.prevMorph = !!inp.morph;
      p.morph = clamp(p.morph + (p.form ? 1 : -1) * dt / 0.3, 0, 1);
      const grounded = p.morph > 0.5;
      const morphing = p.morph > 0.02 && p.morph < 0.98;

      // Quick & precise steering with subtle weight and banking
      const maxSpd = 21.5 - 5.0 * p.morph;
      const targetVx = inp.mx * maxSpd;
      const targetVz = inp.mz * maxSpd;
      const accel = 18.0;
      p.vx += (targetVx - p.vx) * Math.min(1, accel * dt);
      p.vz += (targetVz - p.vz) * Math.min(1, accel * dt);
      p.x = clamp(p.x + p.vx * dt, -PLAYFIELD.PLAYER_X_MAX, PLAYFIELD.PLAYER_X_MAX);
      p.z = clamp(p.z + p.vz * dt, PLAYFIELD.PLAYER_Z_MIN, PLAYFIELD.PLAYER_Z_MAX);
      p.bank += (-p.vx * 0.032 - p.bank) * Math.min(1, 12 * dt);
      p.pitch += (-p.vz * 0.012 - p.pitch) * Math.min(1, 10 * dt);

      if (grounded) {
        for (const g of state.groundEnemies) {
          if (g._dead) continue;
          const dx = p.x - g.x, dz = p.z - g.z, d2 = dx * dx + dz * dz;
          if (g.hidden) { if (d2 <= (g.r + 2.2) * (g.r + 2.2)) g.detected = true; if (!g.detected) continue; }
          const rr = g.r * 0.7 + 0.9;
          if (d2 < rr * rr && d2 > 1e-6) {          // ground units block the crawler: slide around them
            const d = Math.sqrt(d2), k = (rr - d) / d;
            p.x = clamp(p.x + dx * k, -PLAYFIELD.PLAYER_X_MAX, PLAYFIELD.PLAYER_X_MAX);
            p.z = clamp(p.z + dz * k, PLAYFIELD.PLAYER_Z_MIN, PLAYFIELD.PLAYER_Z_MAX);
          }
        }
      }

      // Fixed-lead ground bomb sight (flight form only)
      p.sightX = p.x;
      p.sightZ = p.z - PLAYFIELD.SIGHT_LEAD;
      let overTarget = false;
      let overHidden = false;
      for (const g of state.groundEnemies) {
        if (g._dead || grounded) continue;
        if (dist2(p.sightX, p.sightZ, g.x, g.z) <= (g.r + 1.45) * (g.r + 1.45)) {
          overTarget = true;
          if (g.hidden) {
            overHidden = true;
            g.detected = true;
          }
        }
      }
      if (state.boss && !state.boss.defeated && !grounded) {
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

      // Forward gun: anti-air in flight, deck-level in crawler form
      if (inp.fire && p.gunCd <= 0 && !morphing) {
        p.gunCd = p.gunLevel >= 4 ? 0.105 : p.gunLevel >= 3 ? 0.12 : 0.135;
        const spd = 56;
        const dmg = p.gunLevel >= 4 ? 1.35 : 1.0;
        const spawnShot = (ox, vx = 0) => {
          state.playerBullets.push({
            id: state.nextEntityId++,
            owner: p.id,
            x: p.x + ox, z: p.z - 1.4,
            vx, vz: -spd,
            dmg,
            level: p.gunLevel,
            ground: grounded,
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

      // Ground Ordnance Bombs (flight form only)
      if (inp.bomb && p.bombCd <= 0 && !grounded && !morphing) {
        p.bombCd = p.bombLevel >= 3 ? 0.25 : 0.32;
        p.bombsFiredRegion++;
        state.playerBombs.push({
          id: state.nextEntityId++,
          owner: p.id,
          sx: p.x, sz: p.z - 0.8,
          tx: p.sightX, tz: p.sightZ,
          x: p.x, y: PLAYFIELD.CRAFT_Y, z: p.z - 0.8,
          t: 0,
          dur: PLAYFIELD.BOMB_FLIGHT,
          level: p.bombLevel,
        });
        emit('bomb_drop', { playerId: p.id, x: p.x, z: p.z });
      }

      // Screen-clearing Tempest Pulse Special
      if (inp.special) fireSpecial(p);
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
      if (b.ground) {
        // crawler fire travels along the deck: ground units and the ground-level parts of a boss
        for (const g of state.groundEnemies) {
          if (g._dead || (g.hidden && !g.detected)) continue;
          if (dist2(b.x, b.z, g.x, g.z) <= (g.r * 0.8 + 0.6) * (g.r * 0.8 + 0.6)) {
            consumed = true;
            if (g.type !== 'shieldgen' && g.type !== 'cache'
              && state.groundEnemies.some((py) => !py._dead && py.type === 'shieldgen' && dist2(py.x, py.z, g.x, g.z) <= 8.5 * 8.5)) {
              emit('shield_deflect', { x: g.x, z: g.z });
              break;
            }
            g.hp -= 0.24 * b.dmg;
            g.hitFlash = 0.1;
            emit('ground_hit', { x: b.x, z: b.z });
            if (g.hp <= 0) destroyGroundUnit(g, false);
            break;
          }
        }
        if (!consumed && state.boss && !state.boss.defeated && state.status === 'boss') {
          for (const part of state.boss.parts) {
            if (!part.alive || part.kind === 'air') continue;
            if (part.isCore && state.boss.coreShielded) continue;
            if (dist2(b.x, b.z, part.x, part.z) <= (part.r + 0.65) * (part.r + 0.65)) {
              damageBossPart(part, b.dmg * 0.85, b.x, b.z);
              consumed = true;
              break;
            }
          }
        }
        if (consumed) state.playerBullets.splice(i, 1);
        continue;
      }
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
              fireEnemyShot(e.x, e.z + 1.0, v.vx, v.vz, 'reflected');
              emit('reflect', { x: e.x, z: e.z });
            }
            break;
          }
          e.hp -= b.dmg;
          e.hitFlash = 0.11;
          if (e.hp <= 0) {
            e._dead = true;
            state.stats.airKills++;
            if (e.type === 'mirror' && !e.triggeredRicochet) state.stats.mirrorCleanKills++;
            bumpChain(e.x, e.z, e.score);
            state.adaptiveRank = Math.min(0.25, state.adaptiveRank + 0.006);
            emit('air_kill', { x: e.x, z: e.z, type: e.type });

            if (e.type === 'splitter') {
              for (let k = -1; k <= 1; k++) {
                state.airEnemies.push({
                  id: state.nextEntityId++,
                  type: 'escort',
                  x: e.x + k * 1.4, z: e.z, baseX: e.x + k * 1.4,
                  vx: k * 5.2, vz: 10.5,
                  hp: 1.0, maxHp: 1.0, r: 0.9, age: 0, phase: nextRand() * 6,
                  fireCd: 1.5, warnTimer: 0, diving: false, diveVx: 0,
                  shutterOpen: true, shutterTimer: 2, baffleOn: false, baffleTimer: 2,
                  triggeredRicochet: false, dodgeCd: 0, hitFlash: 0, score: 150,
                });
              }
            }
            if (e.type === 'gunship' || e.type === 'minelayer' || nextRand() < (state.act <= 2 ? 0.14 : 0.08)) {
              spawnPickup(e.x, e.z);
            }
          }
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
            damageBossPart(part, b.dmg, b.x, b.z);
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
      b.y = PLAYFIELD.CRAFT_Y * (1 - u * u) + terr.height * (u * u);
      if (u >= 1) {
        triggerBombBlast(b);
        state.playerBombs.splice(i, 1);
      }
    }

    // Update Air Enemies
    for (let i = state.airEnemies.length - 1; i >= 0; i--) {
      const e = state.airEnemies[i];
      if (e._dead) { state.airEnemies.splice(i, 1); continue; }
      e.age += dt;
      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);

      if (e.type === 'weaver') {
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
      if (e.z > PLAYFIELD.Z_TOP + 2 && e.z < 10) {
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
              fireEnemyShot(e.x, e.z + 1, Math.sin(a0 + s * 0.28) * ramp.shotSpeed * 0.9, Math.cos(a0 + s * 0.28) * ramp.shotSpeed * 0.9, 'orb');
            }
            e.fireCd = 2.0;
          } else {
            const v = aimedVelocity(e.x, e.z, ramp.shotSpeed, ramp.aimBias);
            fireEnemyShot(e.x, e.z + 0.8, v.vx, v.vz, e.type === 'interceptor' ? 'dart' : 'orb');
            e.fireCd = AIR_TYPES[e.type].fireCd;
          }
        }
      }

      // Air-to-player collision
      for (const p of state.players) {
        if (!p.alive || p.morph > 0.5) continue;      // air machines pass over a crawler
        if (dist2(e.x, e.z, p.x, p.z) <= (e.r + PLAYFIELD.PLAYER_HIT_R) * (e.r + PLAYFIELD.PLAYER_HIT_R)) {
          e._dead = true;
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
          fireEnemyShot(m.x, m.z, Math.sin(a) * spd, Math.cos(a) * spd, 'orb');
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
      g.z += scrollDz + g.vzOffset * dt;
      if (g.vx) {
        g.x += g.vx * dt;
        if (Math.abs(g.x) > 15.2) g.vx = -g.vx;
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
                state.airEnemies.push({
                  id: state.nextEntityId++, type: 'escort',
                  x: sx, z: PLAYFIELD.Z_TOP - 2, baseX: sx, vx: sx < 0 ? 3.5 : -3.5, vz: 12.5,
                  hp: 1.3, maxHp: 1.3, r: 0.95, age: 0, phase: 0, fireCd: 1.6, warnTimer: 0,
                  diving: false, diveVx: 0, shutterOpen: true, shutterTimer: 2, baffleOn: false, baffleTimer: 2,
                  triggeredRicochet: false, dodgeCd: 0, hitFlash: 0, score: 200,
                });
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
        if (!p.alive) continue;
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
          else if (pk.kind === 'life') p.lives = Math.min(7, p.lives + 1);
          else addScore(1500, false);
          addScore(250, false);
          emit('pickup', { playerId: p.id, kind: pk.kind, x: pk.x, z: pk.z });
          break;
        }
      }
      if (taken || pk.z > PLAYFIELD.Z_BOTTOM + 4) state.pickups.splice(i, 1);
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
    state.players.forEach((p, idx) => {
      const ps = snap.players[idx] || snap.players[0];
      p.alive = true;
      p.x = state.coop ? (idx === 0 ? -4.5 : 4.5) : 0;
      p.z = 14.5;
      p.vx = 0; p.vz = 0; p.bank = 0;
      p.form = 0; p.morph = 0; p.morphCd = 0;
      p.lives = ps.lives;
      p.shield = ps.shield;
      p.gunLevel = ps.gunLevel;
      p.bombLevel = ps.bombLevel;
      p.specials = ps.specials;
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
    };
  }

  function restoreFromSave(save) {
    if (!save || !save.snapshot) return false;
    state.checkpointSnapshot = save.snapshot;
    state.restarts = save.restarts || 0;
    state.ranked = !!save.ranked;
    restartFromCheckpoint();
    // Restoring a saved run is NOT a death restart — keep exact saved restart count
    state.restarts = save.restarts || 0;
    return true;
  }

  // Initialize first region
  shuffleFormations();
  scheduleRegionLandmarks(getRegionById(state.region));
  captureCheckpoint();
  if (bossOnly >= 1 && bossOnly <= 5) {
    spawnBoss(bossOnly);
  }

  return {
    state,
    step,
    restartFromCheckpoint,
    exportSaveData,
    restoreFromSave,
    getTerrainAt,
    currentRamp,
  };
}
