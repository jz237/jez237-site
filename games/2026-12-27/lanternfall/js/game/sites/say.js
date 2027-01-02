// What the troubles tell the sights. Made once: whoever is asked, which is every few pictures, makes nothing new.
import { say } from '../signs-say.js';
export * from '../signs-say.js';
const task = word => say('fire', word, { who: 'task' }), none = word => say('none', word), shut = word => say('shut', word);
export { task, none, shut };
export const STAY = none('Stay alive'); // it is awake and everybody has heard it: nothing more to do for it than to be there at the end
// The sleeping chimes that only want to be shot, for the line at the top
export const plainLeft = D => { let left = 0, plain = 0; for (const q of D.chimes) if (q.state !== 'singing') { left++; const k = q.site?.kind; if (q.state === 'asleep' && (k === 'chime' || k === 'siege')) plain++; } return left < 2 ? 'Shoot the last sleeping chime' : plain < left ? 'Shoot the sleeping chime' : left > 2 ? 'Shoot the three sleeping chimes' : 'Shoot the sleeping chime, 2 left'; };
