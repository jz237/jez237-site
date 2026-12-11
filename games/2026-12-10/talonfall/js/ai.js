// Talonfall 2026 — Two Separate AI Profiles:
// 1. createDemoAI(): Smart AI with intent panel, sight-leading, dodging, cache-hunting, boss weak-point focus.
// 2. createHumanBot(): Human-like autopilot (~0.35s reaction delay, slight jitter) strictly for ramp_check.mjs!
import { PLAYFIELD } from './config.js?v=2';
import { mulberry32 } from './rng.js?v=2';

function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

export function createDemoAI() {
  let intent = 'Patrolling valley corridor';
  let slowMoRequest = 0;

  let formTimer = 0, lastMorphOut = false;
  function compute(state, playerIndex = 0) {
    const p = state.players[playerIndex];
    if (!p || !p.alive) return { mx: 0, mz: 0, fire: false, bomb: false, special: false, intent: 'Standby' };

    // 1. Evaluate bullet danger field & avoid edge hugging (predictive ray check)
    let dodgeX = 0;
    let dodgeZ = 0;
    let imminentThreats = 0;
    for (const s of state.enemyShots) {
      for (const look of [0.12, 0.28, 0.45]) {
        const fx = s.x + s.vx * look;
        const fz = s.z + s.vz * look;
        const dx = p.x - fx;
        const dz = p.z - fz;
        const d = Math.hypot(dx, dz);
        if (d < 6.4) {
          if (look === 0.28) imminentThreats++;
          const w = Math.pow((6.4 - d) / 6.4, 2.0) * (look === 0.12 ? 5.2 : 2.8);
          const perpX = Math.abs(dx) < 0.7 ? (p.x > 0 ? -1 : 1) : (dx / (d || 1));
          dodgeX += perpX * w;
          dodgeZ += (dz / (d || 1)) * w * 0.55;
        }
      }
    }
    for (const e of state.airEnemies) {
      if (e._dead) continue;
      const dx = p.x - e.x, dz = p.z - e.z;
      const d = Math.hypot(dx, dz);
      if (d < 5.5) {
        imminentThreats++;
        dodgeX += (dx / (d || 1)) * 4.5;
        dodgeZ += (dz / (d || 1)) * 3.5;
      }
    }
    for (const m of state.enemyMines) {
      const dx = p.x - m.x, dz = p.z - m.z;
      const d = Math.hypot(dx, dz);
      if (d < 6.5) {
        dodgeX += (dx / (d || 1)) * 2.5;
        dodgeZ += (dz / (d || 1)) * 2.0;
      }
    }

    // Center-bias gently discourages hugging screen edges
    const centerPull = -p.x * 0.04;

    // 2. Smart Special usage: save for thick crowds or boss bullet waves
    let useSpecial = false;
    if (p.specials > 0 && p.specialCd <= 0) {
      const crowd = state.airEnemies.length + state.groundEnemies.length;
      if (imminentThreats >= 5 || (state.boss && imminentThreats >= 3 && p.shield === 0) || crowd >= 12) {
        useSpecial = true;
        intent = 'Deploying Tempest Pulse — clearing threat surge';
        slowMoRequest = 0.65;
      }
    }

    // 3. Pick tactical objective: pickup > hidden cache > boss weak point > moving ground target > air target
    let goalX = 0;
    let goalZ = 12.5;
    let wantFire = false;
    let wantBomb = false;

    const pickup = state.pickups.find((pk) => pk.z > -12 && pk.z < 20);
    const cache = state.groundEnemies.find((g) => !g._dead && g.type === 'cache' && g.z > -20 && g.z < 10);
    const boss = state.boss && !state.boss.defeated && state.status === 'boss' ? state.boss : null;

    if (imminentThreats >= 2) {
      intent = 'Weaving through incoming fire';
      goalX = clamp(p.x + dodgeX * 3.2, -13.5, 13.5);
      goalZ = clamp(p.z + dodgeZ * 2.5, 2.0, 19.5);
      wantFire = true;
    } else if (pickup) {
      intent = `Intercepting ${pickup.kind.toUpperCase()} pickup`;
      goalX = pickup.x;
      goalZ = clamp(pickup.z + 1.2, -4, 20);
      wantFire = state.airEnemies.length > 0;
    } else if (cache) {
      intent = 'Sweeping sight over hidden cache';
      goalX = cache.x;
      goalZ = clamp(cache.z + PLAYFIELD.SIGHT_LEAD, -5, 21);
      wantBomb = Math.hypot(p.sightX - cache.x, p.sightZ - cache.z) < 2.2;
      wantFire = state.airEnemies.length > 0;
    } else if (boss) {
      // Prioritize shield emitters first, then turrets, then exposed core
      const shieldPart = boss.parts.find((pt) => pt.alive && pt.shieldsCore);
      const outerPart = boss.parts.find((pt) => pt.alive && !pt.isCore);
      const corePart = boss.parts.find((pt) => pt.alive && pt.isCore);
      const targetPart = shieldPart || outerPart || corePart;
      if (targetPart) {
        intent = `Targeting ${boss.name}: ${targetPart.label}`;
        goalX = clamp(targetPart.x, -14.5, 14.5);
        goalZ = targetPart.kind === 'air'
          ? clamp(targetPart.z + 15.5, 2, 19.5)
          : clamp(targetPart.z + PLAYFIELD.SIGHT_LEAD, -4, 20.5);
        wantFire = targetPart.kind !== 'ground' && Math.abs(p.x - targetPart.x) < 4.5;
        wantBomb = targetPart.kind !== 'air' && Math.hypot(p.sightX - targetPart.x, p.sightZ - targetPart.z) < 2.8;
        if (targetPart.isCore && targetPart.hp < 12) slowMoRequest = 0.35;
      }
    } else {
      // Lead bomb sight onto ground target (prioritize shieldgen, radar, fueldepot, moving crawler/train)
      const gTarget = state.groundEnemies
        .filter((g) => !g._dead && !g.hidden && g.z > -20 && g.z < 9.5)
        .sort((a, b) => {
          const pa = (a.type === 'shieldgen' ? 0 : a.type === 'radar' ? 1 : a.type === 'fueldepot' ? 2 : 3);
          const pb = (b.type === 'shieldgen' ? 0 : b.type === 'radar' ? 1 : b.type === 'fueldepot' ? 2 : 3);
          return pa !== pb ? pa - pb : b.z - a.z;
        })[0];

      const aTarget = state.airEnemies
        .filter((e) => !e._dead && e.z > -22 && e.z < p.z - 2)
        .sort((a, b) => b.z - a.z)[0];

      if (gTarget && (!aTarget || aTarget.z < -8 || gTarget.type === 'shieldgen' || gTarget.type === 'radar')) {
        // Lead moving ground targets by BOMB_FLIGHT seconds!
        const leadX = clamp(gTarget.x + (gTarget.vx || 0) * PLAYFIELD.BOMB_FLIGHT, -15, 15);
        const leadZ = gTarget.z + (state.currentRamp ? 0 : 4.2);
        intent = `Leading bomb sight onto ${gTarget.type.toUpperCase()}`;
        goalX = leadX;
        goalZ = clamp(gTarget.z + PLAYFIELD.SIGHT_LEAD + 0.6, -6, 20.8);
        wantBomb = Math.hypot(p.sightX - leadX, p.sightZ - gTarget.z) < 2.6;
        wantFire = !!aTarget;
      } else if (aTarget) {
        const avoidMirror = aTarget.type === 'mirror' && aTarget.baffleOn;
        intent = avoidMirror ? 'Holding fire on active Prism baffle' : `Engaging ${aTarget.type.toUpperCase()} formation`;
        goalX = avoidMirror ? clamp(aTarget.x + (aTarget.x > 0 ? -5 : 5), -14, 14) : clamp(aTarget.x, -14.5, 14.5);
        goalZ = clamp(Math.max(8.5, aTarget.z + 13.5), 4, 19.5);
        wantFire = !avoidMirror && Math.abs(p.x - aTarget.x) < 4.0;
        wantBomb = p.sightLocked;
      } else {
        intent = 'Sweeping valley corridor';
        goalX = Math.sin(state.time * 0.7) * 7.5;
        goalZ = 12.5;
        wantFire = false;
      }
    }

    // Change form: drop to the deck when the sky is clear and ground targets are ahead; climb when air machines arrive
    formTimer += 1 / 60;
    let wantMorph = false, holdScroll = false;
    {
      let airNear = 0, groundAhead = 0, best = null, bestD = 1e9;
      for (const e of state.airEnemies) if (!e._dead && e.z > -26 && e.z < p.z + 6) airNear++;
      for (const g of state.groundEnemies) {
        if (g._dead || (g.hidden && !g.detected) || g.z > p.z - 1.5 || g.z < -24) continue;
        groundAhead++;
        const d = Math.abs(g.x - p.x) + (p.z - g.z) * 0.35;
        if (d < bestD) { bestD = d; best = g; }
      }
      const bossFight = state.status === 'boss' || state.status === 'boss_intro';
      if (!p.form && formTimer > 4 && airNear === 0 && groundAhead >= 2 && imminentThreats === 0 && !bossFight && state.regionTime > 40) wantMorph = true;
      if (p.form && formTimer > 2.2 && (airNear >= 2 || groundAhead === 0 || bossFight)) wantMorph = true;
      if (p.form && best) {          // line the guns up on the nearest ground target and keep firing
        goalX = best.x; goalZ = Math.min(p.z + 2, Math.max(8, best.z + 12));
        wantFire = true; wantBomb = false;
        intent = `Crawler form: guns on ${best.type.toUpperCase()}`;
        // hold the scroll to finish a target that is lined up and about to slide past
        holdScroll = Math.abs(best.x - p.x) < 1.6 && best.z > p.z - 13 && best.z < p.z - 3 && (state.brake || 0) > 1.5 && imminentThreats === 0;
        if (holdScroll) intent = `Holding the scroll: finishing ${best.type.toUpperCase()}`;
      } else if (p.form) intent = 'Crawler form: sweeping the deck';
    }
    const morph = wantMorph && !lastMorphOut && p.morphCd <= 0;
    lastMorphOut = morph;
    if (morph) { formTimer = 0; intent = p.form ? 'Lifting off: flight form' : 'Dropping to the deck: crawler form'; }

    // Blend steering with dodge vector
    const rawMx = clamp((goalX - p.x) * 0.34 + dodgeX + centerPull, -1, 1);
    let rawMz = clamp((goalZ - p.z) * 0.34 + dodgeZ, -1, 1);
    if (p.form) rawMz = holdScroll ? 0.4 : Math.min(rawMz, 0.2);   // on the deck, pulling back holds the scroll: only do it on purpose

    // Opportunistic bomb whenever sight sweeps over any target
    if (p.sightLocked && p.bombCd <= 0 && !p.form) wantBomb = true;

    const outSlowMo = slowMoRequest;
    slowMoRequest = 0;
    return {
      mx: rawMx,
      mz: rawMz,
      fire: wantFire,
      bomb: wantBomb,
      special: useSpecial,
      morph,
      intent,
      slowMo: outSlowMo,
    };
  }

  return { compute };
}

// Separate Human-Like Autopilot strictly for scripts/talonfall/ramp_check.mjs
// ~0.35s reaction delay (21 frames), slightly noisy aim, occasional late reactions.
export function createHumanBot(seed = 1337) {
  const rng = mulberry32(seed);
  const DELAY_TICKS = 21; // 0.35 seconds at 60Hz
  const queue = [];
  let driftX = 0;
  let driftTimer = 0;

  function compute(state, playerIndex = 0) {
    const p = state.players[playerIndex];
    if (!p || !p.alive) return { mx: 0, mz: 0, fire: false, bomb: false, special: false };

    driftTimer -= 1 / 60;
    if (driftTimer <= 0) {
      driftX = (rng() - 0.5) * 2.4;
      driftTimer = 0.55 + rng() * 0.65;
    }

    // Perceptual snapshot (realistic screen vision ~12u, but delayed by 0.35s reaction lag + jitter)
    let threatX = 0, threatZ = 0, nearCount = 0;
    for (const s of state.enemyShots) {
      const fx = s.x + s.vx * 0.35;
      const fz = s.z + s.vz * 0.35;
      const dx = p.x - fx, dz = p.z - fz;
      const d = Math.hypot(dx, dz);
      if (d < 9.5) {
        nearCount++;
        const perpX = Math.abs(dx) < 0.8 ? (p.x > 0 ? -1 : 1) : (dx / (d || 1));
        const w = Math.pow((9.5 - d) / 9.5, 1.5);
        threatX += perpX * w * 3.0;
        threatZ += (dz / (d || 1)) * w * 1.4;
      }
    }
    for (const e of state.airEnemies) {
      if (e._dead) continue;
      const dx = p.x - e.x, dz = p.z - e.z;
      const d = Math.hypot(dx, dz);
      if (d < 6.0) {
        nearCount++;
        threatX += (dx / (d || 1)) * 2.8;
        threatZ += (dz / (d || 1)) * 1.8;
      }
    }

    let gx = p.x, gz = 14.5;
    let fire = false, bomb = false, special = false;

    const pk = state.pickups.find((k) => k.z > -8 && k.z < 19 && Math.abs(k.x - p.x) < 9);
    if (nearCount > 0 && rng() > 0.16) { // realistic human: sometimes late
      gx = clamp(p.x + threatX * 2.5 + driftX * 0.3, -14.2, 14.2);
      gz = clamp(p.z + threatZ * 1.6, 4.0, 20.0);
      fire = true;
      if (nearCount >= 4 && p.specials > 0 && rng() < 0.45) special = true;
    } else if (pk) {
      gx = pk.x;
      gz = clamp(pk.z + 1.0, 2, 19.5);
      fire = state.airEnemies.length > 0;
    } else if (state.boss && !state.boss.defeated && state.status === 'boss') {
      const pt = state.boss.parts.find((x) => x.alive && !(x.isCore && state.boss.coreShielded));
      if (pt) {
        gx = clamp(pt.x + driftX * 0.8, -14, 14);
        gz = pt.kind === 'ground' ? clamp(pt.z + PLAYFIELD.SIGHT_LEAD, 0, 20) : 14.5;
        fire = pt.kind !== 'ground';
        bomb = pt.kind !== 'air' && Math.hypot(p.sightX - pt.x, p.sightZ - pt.z) < 3.4;
      }
    } else {
      const a = state.airEnemies.find((e) => !e._dead && e.z > -19 && e.z < p.z - 2);
      const g = state.groundEnemies.find((x) => !x._dead && !x.hidden && x.z > -19 && x.z < 8.5);
      if (a) {
        gx = a.x + driftX * 0.8;
        gz = 14.5;
        fire = Math.abs(p.x - a.x) < 5.2;
      } else if (g) {
        gx = g.x + driftX * 0.5;
        gz = clamp(g.z + PLAYFIELD.SIGHT_LEAD, 0, 20);
        bomb = Math.hypot(p.sightX - g.x, p.sightZ - g.z) < 3.2;
      } else {
        gx = Math.sin(state.time * 0.5) * 6;
        gz = 14.5;
      }
    }
    if (p.sightLocked && rng() < 0.78) bomb = true;

    const planned = {
      mx: clamp((gx - p.x) * 0.30, -1, 1),
      mz: clamp((gz - p.z) * 0.30, -1, 1),
      fire,
      bomb,
      special,
    };

    queue.push(planned);
    if (queue.length <= DELAY_TICKS) {
      return { mx: 0, mz: 0, fire: false, bomb: false, special: false };
    }
    return queue.shift();
  }

  return { compute };
}
