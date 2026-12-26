import practice from './practice.mjs';
import beginner from './beginner.mjs';
import intermediate from './intermediate.mjs';
import aerial from './aerial.mjs';
import silly from './silly.mjs';
import ultimate from './ultimate.mjs';
import express from './express.mjs';
import cPractice from './classic/practice.mjs';
import cBeginner from './classic/beginner.mjs';
import cIntermediate from './classic/intermediate.mjs';
import cAerial from './classic/aerial.mjs';
import cSilly from './classic/silly.mjs';
import cUltimate from './classic/ultimate.mjs';
const worlds = { practice, beginner, intermediate, aerial, silly, ultimate, express }, classics = { 'classic-practice': cPractice, 'classic-beginner': cBeginner, 'classic-intermediate': cIntermediate, 'classic-aerial': cAerial, 'classic-silly': cSilly, 'classic-ultimate': cUltimate };
export const COURSES = { ...worlds, ...classics };
/** The seven worlds and the six classics, each in the order they stand on their shelf. */
export const ORDER = Object.keys(worlds), CLASSIC_ORDER = Object.keys(classics);
/** What each is called, known without building it: the title names a whole shelf at once. */
export const NAMES = { practice: 'First Light', beginner: 'Clockwork Orchard', intermediate: 'Porcelain Tide', aerial: 'Paper Sky', silly: 'The Upside-Down Sweetshop', ultimate: 'Starglass', express: 'Snowbound Junction', 'classic-practice': 'Practice', 'classic-beginner': 'Beginner', 'classic-intermediate': 'Intermediate', 'classic-aerial': 'Aerial', 'classic-silly': 'Silly', 'classic-ultimate': 'Ultimate' };
const cache = {}; export const getCourse = (id) => (cache[id] ||= COURSES[id]());
/** Lets generated courses join the cache. */
export const addCourse = (c) => (cache[c.id] = c);
