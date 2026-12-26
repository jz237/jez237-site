import basic from './basic.mjs';
import workbench from './workbench.mjs';
import clockwork from './clockwork.mjs';
import porcelain from './porcelain.mjs';
import papersky from './papersky.mjs';
import sweetshop from './sweetshop.mjs';
import starglass from './starglass.mjs';
import railway from './railway.mjs';
import classic from './classic.mjs';
import './dream.mjs'; // light, scenery and trimmings for generated courses (course.dream); hand-made courses are untouched
import './living/index.mjs'; // one living thing and a finish of its own for every world, dreams included
export const THEMES = { basic, workbench, clockwork, porcelain, papersky, sweetshop, starglass, railway, classic };
export const getTheme = (id) => THEMES[id] || basic;
