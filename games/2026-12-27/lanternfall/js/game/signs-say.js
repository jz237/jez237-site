// The words of the sights. Frozen once, handed out for ever: asking makes nothing new.
const rec = (s, word = '', o = {}) => Object.freeze({ s, word, who: o.who || 'foe', turn: !!o.turn });
// s: 'fire' | 'shut' | 'none' | 'spare' | 'plain'. who: 'foe' (ember) | 'task' (gold). turn: another side of it is open
export const say = rec;
export const FIRE = rec('fire'), TASK = rec('fire', '', { who: 'task' }), SHUT = rec('shut', 'Wait'), ROUND = rec('shut', 'From behind', { turn: true }), NONE = rec('none'), SPARE = rec('spare'), PLAIN = rec('plain');
