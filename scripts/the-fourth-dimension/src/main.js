import { trace } from './acoustics.js';
import { contact } from './contact.js';
import { Museum } from './museum.js';
const museum = new Museum();
const api = {
  get ready() {
    return !!museum.ready;
  },
  state: () => museum.state(),
  seek: (t) => museum.seek(t, false),
  play: (t) => museum.play(t),
  pause: () => museum.pause(),
  setUI: (on) => museum.ui.setHidden(!on),
  explore: () => museum.explore(),
  resume: () => museum.resume(),
};
window.__fourth = api;
if (location.hash === '#proof') {
  window.__museum = museum;
  museum.survey = { trace, contact };
}
museum.prepare().catch((err) => {
  const note = document.getElementById('error');
  note.hidden = false;
  note.textContent =
    'The gallery could not open. Please use a current browser with WebGL 2 and hardware acceleration enabled.';
  console.error(err);
});
