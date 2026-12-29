// The plainest trouble there is: a few hits and the chime sings, and it sings by itself once somebody has been near it for long enough. What stands in for a trouble that is not built yet.
export function plainSite(kind, { near, still = false, need = 120, ends = 60 }) {
  return (G, D, c, i) => { let got = 0, t = 0; return {
    kind, get busy() { return got > 0; }, goal: () => c.pos, text: () => near,
    hit(n) { if (c.state !== 'asleep') return; got += n; G.props.setChime?.(i, { charge: Math.min(1, got / need), state: 'asleep' }); if (got >= need) D.sing(i, { still }); },
    update(dt) { if (c.state !== 'asleep' || G.player.pos.distanceTo(c.pos) > c.r + 6) return; if ((t += dt) > ends) D.sing(i, { still }); },
    bot: () => ({ goal: c.pos, target: G.props.chimeTargets[i], first: true })
  }; };
}
