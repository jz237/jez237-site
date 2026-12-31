// Open ground: which hollows have a sky, and the shape of their land. No three.js in this file: the rock worker reads it too.
import string from './string.js';
export const LANDS = { string };
export const landOf = spec => spec?.land ? (LANDS[spec.land] || null) : null;
