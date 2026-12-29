// Who has it when the ship holds still: that means four things by now (a trouble that asks for it, going into the small hollow, the moths, the pencil), and only one of them may answer.
// claim(who, rank = 3): who is any object or word, the highest rank has it, among equals the first one. 3 a trouble or a warden, 2 a small room of the likeness. True if it is theirs now. It holds until release(who), until that chime sings, or until the next hollow.
// Moths and the pencil claim nothing: they have it together whenever nobody else does.
// still(seconds, who): the ship has been slower than 3 m/s for so long, and it is meant for `who`; without `who`: and nobody has claimed it.
// calm: nobody awake within 60 m, no blow for 5 s, no warden, no fall with a clock.
export function createPeace(G) {
  const claims = []; let slow = 0, askT = 0, calm = true;
  const N = {
    get owner() { if (G.wardens.active && !(claims[0]?.rank >= 3)) return 'warden'; return claims[0]?.who ?? null; }, get slow() { return slow; }, get calm() { return calm; },
    claim(who, rank = 3) { if (!who) return false; const c = claims.find(q => q.who === who); if (!c) { claims.push({ who, rank }); claims.sort((a, b) => b.rank - a.rank); } else if (c.rank !== rank) { c.rank = rank; claims.sort((a, b) => b.rank - a.rank); } return N.owner === who; },
    release(who) { const i = claims.findIndex(q => q.who === who); if (i >= 0) claims.splice(i, 1); },
    still: (seconds, who = null) => slow >= seconds && N.owner === who,
    load() { N.reset(); },
    update(dt) {
      const P = G.player, D = G.director; slow = P.alive && P.speed < 3 ? slow + dt : 0; if ((askT -= dt) > 0) { if (P.sinceHit < 5) calm = false; return; } askT = .2;
      calm = P.alive && P.sinceHit >= 5 && D.phase !== 'warden' && !(D.phase === 'fall' && !D.calm); if (calm) for (const e of G.enemies.list || []) if (e.awake && !e.friend && e.pos.distanceToSquared(P.pos) < 3600) { calm = false; break; }
    },
    reset() { claims.length = 0; slow = askT = 0; calm = true; }
  };
  G.events.on('chime-singing', ({ i }) => { const s = G.director.chimes[i]?.site; if (s) N.release(s); }); return N;
}
