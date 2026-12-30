// THE PAGE (first chime): three hollow notes on the low sheet want the shadow of the ship. STAND-IN: the plain chime, so that the level can be flown. Package B6 owns this file.
// What a site has to have: kind, busy, goal(), text(), hit(amount), update(dt), and here bot(), because the autopilot only shoots at the plain kinds by itself (bot.js). bot() -> { goal, target?, look?, first?, only?, hold?, gentle?, peace? }
import { createChime } from './chime.js';
export const plain = kind => (G, D, c, i) => {
  const S = createChime(G, D, c, i), plan = { goal: c.pos, target: null, hold: false }; S.kind = kind;
  S.bot = () => { plan.target = c.state === 'asleep' ? G.props.chimeTargets?.[i] || null : null; return plan; }; return S;
};
export const createPage = plain('page');
