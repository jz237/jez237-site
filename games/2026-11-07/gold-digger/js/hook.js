// The grappling hook: fired up and ahead (straight up with UP held, level with DOWN held), it bites on the first rock it
// meets and hauls the digger there. JUMP lets go with a hop. On its way it knocks bats down and brings loose gold back.
import { solidT } from './physics.js?v=27';
export const HOOK = { speed: 36, range: 9.5, pull: 13, cd: 0.45 };
const S = Math.SQRT1_2;

// before the digger's own step; returns true while the rope is hauling (the step then gets no steering)
export function stepHook(W, P, I, edge, dt, api) {
  P.hookCD = Math.max(0, (P.hookCD || 0) - dt); let h = P.hook; const hx = P.x, hy = P.y + 1.15;
  if (!h && edge('hook') && P.hookCD <= 0 && P.pickT <= 0) {
    const up = I.my > 0.5 && Math.abs(I.mx) < 0.4, flat = I.my < -0.5; h = P.hook = { st: 'fly', x: hx, y: hy, dx: up ? 0 : flat ? P.face : P.face * S, dy: up ? 1 : flat ? 0 : S, len: 0, t: 0, still: 0, hp: P.hp, got: 0 };
    api.ev(W, 'hookfire', { x: hx, y: hy });
  }
  if (!h) return false; h.t += dt;
  if (h.st === 'fly') {
    for (let k = 0; k < 3 && h.st === 'fly'; k++) {
      const s = HOOK.speed * dt / 3; h.x += h.dx * s; h.y += h.dy * s; h.len += s;
      for (const b of W.bats) if (b.st !== 'dead' && (b.x - h.x) ** 2 + (b.y - h.y) ** 2 < 0.36) api.killBat(W, b, P);
      for (const l of W.loot) if (!l.got && l.k !== 'chest' && !l.hk && (l.x - h.x) ** 2 + (l.y + 0.2 - h.y) ** 2 < 0.55) { l.hk = 1; h.got++; }
      if (solidT(W.M, Math.floor(h.x), Math.floor(h.y))) { h.st = 'pull'; h.t = 0; h.x -= h.dx * 0.1; h.y -= h.dy * 0.1; h.d0 = Math.hypot(h.x - hx, h.y - hy); if (h.d0 < 1.3) h.st = 'back'; api.ev(W, 'hookbite', { x: h.x, y: h.y }); if (h.st === 'pull') W.tally.hook++; }
      else if (h.len > HOOK.range) h.st = 'back';
    }
  }
  // gold on the hook comes home with it, or meets the digger half way
  if (h.got) for (const l of W.loot) if (l.hk && !l.got) { const d = Math.hypot(P.x - l.x, P.y + 0.7 - l.y) || 1, s = Math.min(d, (h.st === 'back' ? 60 : 17) * dt); l.fly = false; l.x += (P.x - l.x) / d * s; l.y += (P.y + 0.7 - l.y) / d * s; }
  if (h.st === 'back') { const d = Math.hypot(hx - h.x, hy - h.y), s = 46 * dt; if (d <= s + 0.3) { for (const l of W.loot) if (l.hk && !l.got) { l.hk = 0; l.fly = true; l.vx = 0; l.vy = 0; l.t = 0.4; l.rest = false; } P.hook = null; P.hookCD = HOOK.cd; } else { h.x += (hx - h.x) / d * s; h.y += (hy - h.y) / d * s; } return false; }
  if (h.st !== 'pull') return false;
  const dx = h.x - hx, dy = h.y - 0.75 - hy, d = Math.hypot(dx, dy) || 1, let_go = edge('jump') && h.t > 0.05, moved = Math.hypot(P.x - (h.px ?? -99), P.y - (h.py ?? -99)); h.still = moved < 0.015 ? h.still + dt : 0; h.px = P.x; h.py = P.y;
  if (d < 0.45 || let_go || h.still > 0.07 || h.t > 1.5 || P.hp < h.hp || P.dead) {
    h.st = 'back'; P.peakY = P.y; P.soft = 1; if (P.hp >= h.hp) { P.vx = Math.max(-5, Math.min(5, P.vx)); P.vy = let_go ? 9.6 : dy > -0.6 && h.dy > 0 ? 7.6 : Math.min(P.vy, 3); P.buffer = 0; P.coyote = 0; } if (let_go) api.ev(W, 'jump', { x: P.x, y: P.y }); return false;
  }
  const v = HOOK.pull * Math.min(1, 0.45 + h.t * 5); P.state = 'walk'; P.ground = false; P.coyote = 0; P.buffer = 0; P.vx = dx / d * v; P.vy = dy / d * v; P.peakY = P.y; if (Math.abs(dx) > 0.3) P.face = Math.sign(dx); return true;
}
