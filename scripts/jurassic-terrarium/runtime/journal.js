// A sighting never takes control of the camera on its own. Its target is live,
// so even a recent entry takes the observer to the animal's present position.
import { Vector3 } from 'three';
const key = 'jt-sightings';

export class Journal {
  constructor(guide, host, icon, stop) {
    const m = (this.mod = guide.mod);
    this.guide = guide;
    this.recent = [];
    this.seen = new WeakMap();
    this.last = new Map();
    this.quietUntil = 0;
    this.unmuted = true;
    try {
      this.unmuted = localStorage.getItem(key) !== 'off';
    } catch {}
    const el = (this.alert = document.createElement('aside'));
    el.className = 'jt-sighting wg-panel';
    el.hidden = true;
    el.setAttribute('aria-label', 'Wildlife sighting');
    el.innerHTML = `<button class="jt-jump">${icon('focus')}<span aria-live="polite"></span><b>Watch</b></button>
    <button aria-label="Dismiss sighting" data-a="dismiss">${icon('close')}</button>`;
    host.append(el);
    stop(el);
    this.text = el.querySelector('span');
    el.querySelector('.jt-jump').addEventListener('click', () => this.visit(this.current));
    el.querySelector('[data-a=dismiss]').addEventListener('click', () => this.hide());
    const area = guide.el.querySelector('#jt-guide');
    const n = m.nest;
    if (n?.site && m.family) {
      const site = n.site;
      this.subject = {
        root: { position: new Vector3(site.x, site.y, site.z) },
        length: 0.51,
        height: 0.113,
        heading: 0,
        displayName: 'Nest',
        identity: 'nest',
        isNest: true,
        sp: { id: 'nest', common: 'Triceratops', dot: '#e9cc96' },
        info: { name: 'Triceratops' },
        state: 'nest',
      };
      const b = document.createElement('button');
      b.className = 'jt-item jt-nest';
      b.dataset.a = 'nest';
      b.innerHTML = `${icon('nest')}<span><b>Triceratops nest</b><small></small></span>${icon('next')}`;
      this.line = b.querySelector('small');
      b.addEventListener('click', () => {
        this.hide();
        guide.select(this.subject);
      });
      area.append(b);
      this.hatched = n.hatched;
    }
    const fold = document.createElement('details');
    fold.className = 'jt-journal';
    fold.innerHTML = `<summary>Recent sightings</summary><div class="jt-log"></div>
    <label><input type="checkbox" id="jt-alerts"> Show wildlife alerts</label>`;
    area.append(fold);
    this.list = fold.querySelector('.jt-log');
    this.list.textContent = 'Sightings will appear here as you watch.';
    const control = fold.querySelector('input');
    control.checked = this.unmuted;
    control.addEventListener('change', () => {
      this.unmuted = control.checked;
      if (!control.checked) this.hide();
      try {
        localStorage.setItem(key, control.checked ? 'on' : 'off');
      } catch {}
    });
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        this.hide();
        guide.entry.focus();
      }
    });
  }

  hide() {
    this.current = null;
    this.alert.hidden = true;
  }
  visit(entry) {
    if (!entry) return;
    this.hide();
    const animal = entry.target;
    if (animal && (animal === this.subject || this.mod.dinos.includes(animal))) {
      this.guide.select(animal);
      this.guide.details.focus({ preventScroll: true });
    }
  }

  retire(departing) {
    // An old sighting must never send the visitor to another individual.
    if (departing.includes(this.current?.target)) this.hide();
    this.recent = this.recent.filter((event) => !departing.includes(event.target));
    this.renderList();
  }

  signal(kind, label, target, priority = 1) {
    const m = this.mod,
      t = m.clock || 0;
    if (!target || t - (this.last.get(kind) ?? -100) < (priority >= 3 ? 10 : 28)) return;
    this.last.set(kind, t);
    const entry = { kind, label, target, t, priority };
    this.recent = [entry, ...this.recent.filter((e) => e.kind !== kind)].slice(0, 4);
    this.renderList();
    if (
      !this.unmuted ||
      this.guide.follow === target ||
      m.interact?.photo ||
      m.feeding?.kind ||
      document.body.classList.contains('no-ui')
    )
      return;
    if (priority < 3 && (t < this.quietUntil || this.current?.priority >= priority)) return;
    if (this.alert.contains(document.activeElement)) return;
    this.alert.hidden = false;
    this.text.textContent = label;
    this.current = entry;
    this.expire = t + (priority >= 3 ? 11 : 7.5);
    this.quietUntil = t + (priority >= 2 ? 21 : 28);
  }

  renderList() {
    this.list.replaceChildren();
    for (const item of this.recent) {
      const button = document.createElement('button');
      button.textContent = item.label;
      button.title = 'Follow ' + item.target.displayName;
      button.addEventListener('click', () => this.visit(item));
      this.list.append(button);
    }
    if (!this.recent.length) this.list.textContent = 'Sightings will appear here as you watch.';
  }

  status() {
    const n = this.mod.nest,
      f = this.mod.family;
    if (!n?.site || !f) return '';
    const count = n.hatched;
    if (f.departing != null) return 'Older herd migrating';
    if (n.done) return 'Generation ' + (1 + f.generation) + ' · ' + count + (f.young[0]?.k > 0.6 ? ' juveniles' : ' young');
    if (n.hatching) return count ? count + ' of ' + n.eggs.length + ' hatched' : 'The first egg is moving';
    return n.eggs.length + ' eggs · ' + this.mod.mother.displayName + ' on watch';
  }

  update() {
    const m = this.mod,
      t = m.clock || 0,
      n = m.nest;
    if (this.current && t > this.expire && !this.alert.contains(document.activeElement) && !this.alert.matches(':hover')) this.hide();
    if (this.subject) {
      const label = this.status();
      if (this.line.textContent !== label) this.line.textContent = label;
      if (!n.done && n.hatching && !n.hatched) this.signal('nest', 'An egg is moving', this.subject, 3);
      if (n.hatched !== this.hatched) {
        this.hatched = n.hatched;
        const d = m.family.young[0];
        if (n.done && d) this.signal('young', d.displayName + ' and the others have hatched', d, 3);
        if (n.hatched === 1 && this.current?.kind === 'nest') this.text.textContent = 'The eggs are opening';
      }
    }
    for (const d of m.dinos) {
      if (!d.displayName) continue;
      const next = d.soc?.kind || (d.swimming ? 'swim' : d.state);
      if (this.seen.get(d) === next) continue;
      this.seen.set(d, next);
      const name = d.displayName;
      if (next === 'dive') this.signal('dive', name + ' is diving for fish', d, 2);
      else if (next === 'toPerch') this.signal('land', name + ' is coming in to land', d);
      else if (next === 'swim' && d.parent) this.signal('swim', name + ' is crossing the stream', d, 2);
      else if (next === 'play') this.signal('play', 'The young are sparring', d, 2);
      else if (next === 'nuzzle') this.signal('nuzzle', 'A calf greets ' + m.mother.displayName, d, 2);
      else if (next === 'spar') this.signal('spar', 'The Stegosaurus pair face off', d, 2);
      else if (next === 'standoff') this.signal('standoff', name + ' stands up to ' + (m.predator?.displayName || 'the hunter'), d, 3);
      else if (next === 'hunt') this.signal('hunt', name + ' is on the hunt', d, 2);
    }
  }
}
