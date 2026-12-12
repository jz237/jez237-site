// Talonfall 2026 — Two Separate AI Profiles:
// 1. createDemoAI(): Smart AI with intent panel, sight-leading, dodging, cache-hunting, boss weak-point focus.
// 2. createHumanBot(): Human-like autopilot (~0.35s reaction delay, slight jitter) strictly for ramp_check.mjs!
import { PLAYFIELD } from './config.js?v=11';
import { mulberry32 } from './rng.js?v=11';

function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

// The form the level demands right now, if any: a gate about to reach the craft, or the open side of a boss core.
export function requiredForm(state, p) {
  if (state.skyLock) return 'air';                 // above the clouds there is no deck to drive on
  let near = null;
  for (const g of state.gates || []) {
    const ahead = p.z - g.z;                       // gates come down the screen toward the craft
    if (ahead > -(g.half + 1.5) && ahead < 13 && (!near || ahead < p.z - near.z)) near = g;
  }
  if (near) return near.kind === 'beam' ? 'ground' : 'air';
  const b = state.boss;
  if (b && !b.defeated && state.status === 'boss' && !b.coreShielded) {
    const others = b.parts.some((pt) => pt.alive && !pt.isCore);
    if (!others) return b.corePlane === 'ground' ? 'ground' : 'air';
  }
  return null;
}

export function createDemoAI() {
  let intent = 'Patrolling the machine corridor';
  let slowMoRequest = 0;
  let formHold = 0;      // seconds left before the AI may change form again

  function compute(state, playerIndex = 0) {
    const p = state.players[playerIndex];
    if (!p || !p.alive) return { mx: 0, mz: 0, fire: false, bomb: false, special: false, morph: false, intent: 'Standby' };
    const onGround = p.morphT >= 0.5;
    formHold = Math.max(0, formHold - 1 / 60);

    // 1. Evaluate bullet danger field & avoid edge hugging (predictive ray check)
    let dodgeX = 0;
    let dodgeZ = 0;
    let imminentThreats = 0;
    for (const s of state.enemyShots) {
      if (onGround && s.src === 'air') continue;   // passes overhead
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
    // cavern rockfalls: get out from under the ring, harder as the time runs down
    for (const rk of state.rocks || []) {
      const dx = p.x - rk.x, dz = p.z - rk.z;
      const d = Math.hypot(dx, dz), safe = rk.r + 2.4;
      if (d < safe) {
        imminentThreats++;
        const w = ((safe - d) / safe) * (4 + 9 * (1 - rk.t / rk.dur));
        dodgeX += (d < 0.3 ? (p.x > 0 ? -1 : 1) : dx / d) * w;
        dodgeZ += (d < 0.3 ? 0 : dz / d) * w * 0.8;
      }
    }
    for (const e of state.airEnemies) {
      if (e._dead || onGround) continue;
      const dx = p.x - e.x, dz = p.z - e.z;
      const d = Math.hypot(dx, dz);
      const safe = e.type === 'warden' ? 8.5 : 5.5;
      if (d < safe) {
        imminentThreats++;
        dodgeX += (dx / (d || 1)) * 4.5;
        dodgeZ += (dz / (d || 1)) * 3.5;
      }
    }
    if (onGround) {
      for (const g of state.groundEnemies) {
        if (g._dead || g.hidden) continue;
        const dx = p.x - g.x, dz = p.z - g.z;
        const d = Math.hypot(dx, dz);
        if (d < g.r + 3.2) { dodgeX += (dx / (d || 1)) * 3.2; dodgeZ += (dz / (d || 1)) * 2.4 + 0.8; }
      }
    }
    for (const m of state.enemyMines) {
      if (onGround) break;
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

    // Form choice: drop to the deck to salvage cores, crack shielded machines and hunt ground clusters;
    // climb again when the sky fills up or the deck is empty.
    const airNear = state.airEnemies.filter((e) => !e._dead && e.type !== 'warden' && e.z > -24 && e.z < p.z + 4).length;
    const warden = state.airEnemies.find((e) => e.type === 'warden' && !e._dead);
    const groundVis = state.groundEnemies.filter((g) => !g._dead && !g.hidden && g.z > -22 && g.z < 12);
    const salvage = (state.salvage || []).filter((sv) => !sv._dead && sv.z > -14 && sv.z < 19).sort((a, b) => b.z - a.z)[0];
    const shieldedTarget = groundVis.some((g) => g.type === 'shieldgen');
    let wantMorph = false;
    if (formHold <= 0 && p.morphCd <= 0) {
      if (!onGround) {
        const calmSky = airNear <= 1 && !warden;
        if (!state.skyLock && imminentThreats < 2 && calmSky && (salvage || shieldedTarget || groundVis.length >= 3)) {
          wantMorph = true; formHold = 2.6;
          intent = salvage ? 'Morphing to PROWLER — salvaging data core' : 'Morphing to PROWLER — hunting ground cluster';
        }
      } else if (airNear >= 3 || warden || (!salvage && groundVis.length === 0) || (boss && !boss.parts.some((pt) => pt.alive && pt.kind !== 'air' && !(pt.isCore && boss.coreShielded)))) {
        wantMorph = true; formHold = 2.2;
        intent = 'Morphing to FLYER — sky contact';
      }
    }

    if (onGround && !wantMorph) {
      const gT = groundVis.slice().sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0];
      if (imminentThreats >= 2) {
        intent = 'Prowler evading ground fire';
        goalX = clamp(p.x + dodgeX * 3.0, -13.5, 13.5);
        goalZ = clamp(p.z + dodgeZ * 2.4, 4.0, 20.0);
      } else if (salvage) {
        intent = 'Prowler collecting salvage core';
        goalX = salvage.x; goalZ = clamp(salvage.z + 0.6, -6, 20.5);
      } else if (boss) {
        const part = boss.parts.find((pt) => pt.alive && pt.kind !== 'air' && !(pt.isCore && boss.coreShielded));
        if (part) { intent = `Prowler cannon on ${boss.name}: ${part.label}`; goalX = clamp(part.x, -14, 14); goalZ = clamp(part.z + 11, 2, 19); }
      } else if (gT) {
        intent = `Prowler cannon tracking ${gT.type.toUpperCase()}`;
        goalX = clamp(gT.x + (gT.x > p.x ? -2.5 : 2.5), -14, 14);
        goalZ = clamp(gT.z + 9.5, 3, 20);
      } else {
        goalX = p.x * 0.5; goalZ = 13;
      }
      wantFire = true;
      wantBomb = p.sightLocked;
    } else if (imminentThreats >= 2) {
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
        .sort((a, b) => (a.type === 'warden') - (b.type === 'warden') || b.z - a.z)[0];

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
        intent = 'Sweeping the machine corridor';
        goalX = Math.sin(state.time * 0.7) * 7.5;
        goalZ = 12.5;
        wantFire = false;
      }
    }

    // Blend steering with dodge vector
    const rawMx = clamp((goalX - p.x) * 0.34 + dodgeX + centerPull, -1, 1);
    const rawMz = clamp((goalZ - p.z) * 0.34 + dodgeZ, -1, 1);

    // Opportunistic bomb whenever sight sweeps over any target
    if (p.sightLocked && p.bombCd <= 0) wantBomb = true;

    const need = requiredForm(state, p);
    if (need === 'ground' && onGround && boss && state.status === 'boss') {
      const core = boss.parts.find((pt) => pt.isCore && pt.alive);
      if (core) { goalX = core.x; goalZ = core.z + 11; wantFire = true; }   // the deck cannon reaches 17
    }
    if (need) {
      wantMorph = need !== p.form && p.morphCd <= 0;
      if (wantMorph) { formHold = 1.2; intent = need === 'ground' ? 'Dropping to PROWLER — form gate / keel vent' : 'Lifting to FLYER — form gate / sky-side core'; }
    }
    const outSlowMo = slowMoRequest;
    slowMoRequest = 0;
    return {
      mx: rawMx,
      mz: rawMz,
      fire: wantFire,
      bomb: wantBomb,
      special: useSpecial,
      morph: wantMorph,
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
  let formHold = 0;

  function compute(state, playerIndex = 0) {
    const p = state.players[playerIndex];
    if (!p || !p.alive) return { mx: 0, mz: 0, fire: false, bomb: false, special: false, morph: false };
    const onGround = p.morphT >= 0.5;
    formHold = Math.max(0, formHold - 1 / 60);

    driftTimer -= 1 / 60;
    if (driftTimer <= 0) {
      driftX = (rng() - 0.5) * 2.4;
      driftTimer = 0.55 + rng() * 0.65;
    }

    // Perceptual snapshot (realistic screen vision ~12u, but delayed by 0.35s reaction lag + jitter)
    let threatX = 0, threatZ = 0, nearCount = 0;
    for (const s of state.enemyShots) {
      if (onGround && s.src === 'air') continue;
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
    // a rockfall ring is slow and obvious: a player sees it at once and steps out
    for (const rk of state.rocks || []) {
      const dx = p.x - rk.x, dz = p.z - rk.z;
      const d = Math.hypot(dx, dz), safe = rk.r + 2.2;
      if (d < safe && rk.t < rk.dur - 0.3) {
        nearCount++;
        const w = ((safe - d) / safe) * (3 + 6 * (1 - rk.t / rk.dur));
        threatX += (d < 0.3 ? (p.x > 0 ? -1 : 1) : dx / d) * w;
        threatZ += (d < 0.3 ? 0 : dz / d) * w * 0.7;
      }
    }
    for (const e of state.airEnemies) {
      if (e._dead || onGround) continue;
      const dx = p.x - e.x, dz = p.z - e.z;
      const d = Math.hypot(dx, dz);
      if (d < (e.type === 'warden' ? 8.5 : 6.0)) {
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

    // A typical player morphs now and then: down for salvage or a quiet deck, up when the sky fills
    let morph = false;
    const airN = state.airEnemies.filter((e) => !e._dead && e.z > -24).length;
    const sv = (state.salvage || []).find((k) => !k._dead && k.z > -10 && k.z < 18 && Math.abs(k.x - p.x) < 10);
    const gN = state.groundEnemies.filter((x) => !x._dead && !x.hidden && x.z > -20 && x.z < 10).length;
    if (formHold <= 0) {
      if (!onGround && !state.skyLock && airN === 0 && nearCount === 0 && (sv || gN >= 2) && rng() < 0.05) { morph = true; formHold = 3.5; }
      else if (onGround && (airN >= 2 || (!sv && gN === 0)) && rng() < 0.08) { morph = true; formHold = 2.5; }
    }
    // Most players read a gate or a core change in time; some react late
    const need = requiredForm(state, p);
    if (need === 'ground' && onGround && state.boss && state.status === 'boss') {
      const core = state.boss.parts.find((pt) => pt.isCore && pt.alive);
      if (core) { gx = core.x + driftX * 0.5; gz = core.z + 11.5; fire = true; }
    }
    if (need) {
      morph = false;
      if (need !== p.form && p.morphCd <= 0 && rng() < 0.12) { morph = true; formHold = 1.5; }
    }
    if (onGround && nearCount === 0) {
      fire = true;
      if (sv) { gx = sv.x; gz = clamp(sv.z + 0.5, 0, 20); }
      else {
        const g = state.groundEnemies.find((x) => !x._dead && !x.hidden && x.z > -19 && x.z < 9);
        if (g) { gx = g.x + (g.x > p.x ? -3 : 3) + driftX; gz = clamp(g.z + 10, 4, 20); }
      }
    }

    const planned = {
      mx: clamp((gx - p.x) * 0.30, -1, 1),
      mz: clamp((gz - p.z) * 0.30, -1, 1),
      fire,
      bomb,
      special,
      morph,
    };

    queue.push(planned);
    if (queue.length <= DELAY_TICKS) {
      return { mx: 0, mz: 0, fire: false, bomb: false, special: false, morph: false };
    }
    return queue.shift();
  }

  return { compute };
}
