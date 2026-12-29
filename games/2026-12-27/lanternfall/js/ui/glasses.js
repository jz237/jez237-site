// Ten glasses for the lamp, one for each second verse. STUB: none yet. settings.glass holds the id of the hollow whose glass is in, '' for clear.
// GLASSES: { id: { name, color: [r, g, b] } }. The settings page (menu.js withGlass) shows a row for those already won (progress.verses[id]), and sends the event 'glass' {id} when one is chosen. wear(G) puts it into the headlight: weapons.js calls it at every load and on that event.
export const GLASSES = {};
export const glassOf = G => { const id = G.save.settings.glass; return id && G.save.progress.verses[id] ? GLASSES[id] || null : null; };
const CLEAR = [1, .86, .66]; // the headlight without a glass, as in gfx.js. A glass has the same brightness to the eye, whatever its colour
export const wear = G => { const g = glassOf(G)?.color, c = g || CLEAR, y = c => .3 * c[0] + .6 * c[1] + .1 * c[2], k = g ? y(CLEAR) / Math.max(.25, y(c)) : 1; G.gfx.lamp.color.setRGB(c[0] * k, c[1] * k, c[2] * k); };
