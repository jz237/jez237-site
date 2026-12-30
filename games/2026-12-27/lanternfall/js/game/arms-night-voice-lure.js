// Who fools the choir. G.enemies.lure holds one question at a time (enemies.js); here several may ask it: the voice of Elsewhere, and the dark of a Handful.
// on(f) while it lasts, in every frame (a new hollow forgets it), off(f) when it is over: then the choir is itself again.
const HERE = new WeakMap();
export function fools(G) {
  let F = HERE.get(G); if (F) return F; const asked = [], ask = e => { for (const f of asked) { const s = f(e); if (s) return s; } return null; };
  F = { on(f) { if (!asked.includes(f)) asked.push(f); if (G.enemies) G.enemies.lure = ask; }, off(f) { const i = asked.indexOf(f); if (i >= 0) asked.splice(i, 1); if (!asked.length && G.enemies?.lure === ask) G.enemies.lure = null; } }; HERE.set(G, F); return F;
}
