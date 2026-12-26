import practice from './practice.mjs';
import beginner from './beginner.mjs';
import intermediate from './intermediate.mjs';
import aerial from './aerial.mjs';
import silly from './silly.mjs';
import ultimate from './ultimate.mjs';
export const COURSES = { practice, beginner, intermediate, aerial, silly, ultimate };
export const ORDER = Object.keys(COURSES);
const cache = {}; export const getCourse = (id) => (cache[id] ||= COURSES[id]());
/** Lets generated courses join the cache. */
export const addCourse = (c) => (cache[c.id] = c);
