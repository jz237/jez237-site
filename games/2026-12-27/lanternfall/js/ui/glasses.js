// Ten glasses for the lamp, one for each second verse. settings.glass holds the id of the hollow whose glass is in, '' for clear.
// GLASSES: { id: { name, color: [r, g, b] } }. The settings page (menu.js withGlass) shows a row for those already won (progress.verses[id]), and sends the event 'glass' {id} when one is chosen. wear(G) puts it into the headlight: weapons.js calls it at every load and on that event.
// Each takes its colour from the hollow it comes from. None is pure: about a third of every other colour is left in it, so that red, green and blue things can still be told apart by its light.
export const GLASSES = {
  geode: { name: 'Rose', color: [1, .42, .74] }, nave: { name: 'Sea', color: [.36, .94, .82] }, kiln: { name: 'Soot red', color: [1, .42, .28] }, rime: { name: 'Frost', color: [.62, .86, 1] }, heart: { name: 'Wine', color: [1, .30, .42] },
  orrery: { name: 'Night blue', color: [.46, .60, 1] }, garden: { name: 'Moss', color: [.58, 1, .42] }, shatter: { name: 'Lemon', color: [1, .96, .38] }, stair: { name: 'Violet', color: [.70, .42, 1] }, firstbell: { name: 'Old gold', color: [1, .72, .32] }
};
export const glassOf = G => { const id = G.save.settings.glass; return id && G.save.progress.verses[id] ? GLASSES[id] || null : null; };
const CLEAR = [1, .86, .66]; // the headlight without a glass, as in gfx.js; a second verse may bring another (game/evenings.js). Every glass has the same brightness to the eye, a fifth more than none, or its colour would be lost in the light of the rooms
export const wear = G => { const g = glassOf(G)?.color, e = G.level?.spec.evening?.head, c = g || e || CLEAR, y = c => .3 * c[0] + .6 * c[1] + .1 * c[2], k = g ? 1.2 * y(CLEAR) / Math.max(.25, y(c)) : e ? y(CLEAR) / y(c) : 1; G.gfx.lamp.color.setRGB(c[0] * k, c[1] * k, c[2] * k); };
