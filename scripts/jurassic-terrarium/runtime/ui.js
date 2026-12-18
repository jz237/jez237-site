import { soundPanel } from './audio-panel.js';
import audioCSS from './audio-panel.css';
import { Journal } from './journal.js';
import { profiles } from './profiles.js';
import { PanelFrame } from './panel-frame.js';
// The guide stays separate from poking and petting. Only an explicit choice starts tracking.
import { FieldCamera } from './field-camera.js';
import css from './field.css';

const NAMES = {
  trex: ['Rook'],
  triceratops: ['Hazel', 'Flint', 'Cedar', 'Pip', 'Fern', 'Bean'],
  stegosaurus: ['Ember', 'Ash'],
  brachiosaurus: ['Willow'],
  pteranodon: ['Kite', 'Skye'],
};
const ACTIONS = {
  idle: 'Looking around',
  walk: 'Walking',
  turn: 'Turning',
  run: 'Running',
  hunt: 'Hunting',
  flee: 'Fleeing',
  shelter: 'Sheltering',
  sleep: 'Sleeping',
  soak: 'Cooling off',
  drinking: 'Drinking',
  drink: 'Drinking',
  standoff: 'Standing guard',
  graze: 'Grazing',
  rub: 'Rubbing',
  scratch: 'Scratching',
  sniff: 'Testing the air',
  dustbath: 'Dust bathing',
  alert: 'On alert',
  roar: 'Roaring',
  yawn: 'Yawning',
  browse: 'Browsing',
  threat: 'Warning the herd',
  tailswing: 'Defending',
  rest: 'Resting',
  circle: 'Circling',
  dive: 'Diving for fish',
  rejoin: 'Climbing',
  glide: 'Gliding',
  fly: 'Flying',
  perch: 'Perched',
  stalk: 'Stalking',
  scavenge: 'Scavenging',
  guard: 'Guarding the herd',
};
export function activity(d) {
  if (d._emerging > 0) return 'Hatching';
  if (d.leaving) return 'Migrating';
  if (d.soc?.kind) return { spar: 'Sparring', nuzzle: 'Nuzzling', play: 'Playing' }[d.soc.kind] || 'Socializing';
  if (d.sp.flyer) {
    if (d.fishHold > 0) return 'Carrying a catch';
    if (d.state === 'toPerch') return 'Landing';
    if (d.state === 'takeoff') return 'Taking off';
    if (d.state === 'perch' && d.perch.act?.kind === 'preen') return 'Preening';
    if (d.state === 'perch' && d.perch.act?.target) return 'Watching ' + d.perch.act.target.displayName;
    if (d.state === 'fly' && d.flapW < 0.15) return 'Gliding';
  }
  if (d._eating) return d._scavenge ? 'Scavenging' : 'Feeding';
  if (d.state === 'hunt') return d.search?.lost ? 'Searching' : d._stalk ? 'Stalking' : 'Chasing';
  if (d.state === 'standoff' && d.rally) return 'Backing up the herd';
  if (d.rally && d.state === 'walk') return 'Closing ranks';
  if (d.mind?.intent && ['walk', 'idle', 'oneshot', 'turn'].includes(d.state)) return d.mind.intent;
  if (d.perf?.kind && ACTIONS[d.perf.kind]) return ACTIONS[d.perf.kind];
  if (d.swimming) return 'Swimming';
  if (d.state === 'idle' && d.guarding) return 'Watching the nest';
  if (d.parent && d.state === 'walk') return 'Keeping up';
  if (d.state === 'walk' && d.currentName === 'run') return 'Running';
  return ACTIONS[d.state] || ACTIONS[d.currentName] || (d.sp.flyer ? 'Soaring' : 'Looking around');
}
const paths = {
  nest: 'M2 14Q4 21 12 21T22 14Q12 17 2 14 M5 14C2 10 6 4 9 4S14 10 12 15 M13 8Q19 2 20 11L19 14',
  guide: 'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
  cameras: 'M4 6h4l1.5-2h5L16 6h4q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V8q0-2 2-2 M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  feed: 'M4 20 15 9 M6 18C0 6 15 6 20 3c0 12-5 18-14 15',
  portrait: 'M10 3a7 7 0 1 1 0 14 7 7 0 1 1 0-14M15 15l6 6M7 10h6m-3-3v6',
  wide: 'M10 3a7 7 0 1 1 0 14 7 7 0 1 1 0-14M15 15l6 6M7 10h6',
  focus: 'M9 3H3v6m0 6v6h6m6 0h6v-6m0-6V3h-6 M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  close: 'M6 6l12 12M18 6 6 18',
  next: 'm9 5 7 7-7 7',
  enter: 'M10 4H4v16h6m-2-8h13m-5-5 5 5-5 5',
};
const icon = (name) => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[name]}"/></svg>`;
const modes = {
  case: 'Glass case',
  valley: 'Inside',
  ground: 'Ground level',
  aerial: 'Aerial',
  track: 'Tracking',
  film: 'Documentary',
  saver: 'Screensaver',
};
const tabs = { guide: 'Field guide', feed: 'Feed', cameras: 'Cameras' };
const stop = (el) => {
  for (const ev of ['pointerdown', 'wheel', 'click']) el.addEventListener(ev, (e) => e.stopPropagation());
};

export class Guide {
  constructor(mod, species) {
    this.mod = mod;
    this.species = species;
    this.follow = null;
    this.camera = new FieldCamera(mod);
    const style = document.createElement('style');
    style.textContent = css + '\n' + audioCSS;
    document.head.append(style);
    const host = document.querySelector('.wg-hud') || document.body;
    soundPanel(mod,host);
    const el = (this.el = document.createElement('section'));
    el.className = 'wg-panel jt-guide';
    el.setAttribute('aria-label', 'Terrarium');
    el.innerHTML = `<nav aria-label="Terrarium controls">${Object.entries(tabs)
      .map(([k, v]) => `<button data-tab="${k}" aria-controls="jt-${k}" aria-expanded="false">${icon(k)}${v}</button>`)
      .join('')}</nav>
      <div class="jt-scroll">
        <div id="jt-guide" hidden><div class="jt-list"></div><div class="jt-hint">Choose an animal to follow</div></div>
        <div id="jt-feed" hidden></div>
        <div id="jt-cameras" hidden><div class="jt-views">${Object.entries(modes)
          .map(([k, v]) => `<button data-view="${k}">${v}</button>`)
          .join('')}</div>
          <div class="jt-quality">
            <label for="jt-preset">Graphics</label><select id="jt-preset">
              <option value="auto">Automatic</option><option value="low">Performance</option>
              <option value="medium">Balanced</option><option value="high">Ultra</option>
            </select>
            <button data-a="apply" hidden>Apply and reload</button>
          </div>
        </div>
        <div class="jt-tracking" hidden>
          <div class="jt-strip">
            <button data-a="details" aria-expanded="false" aria-controls="jt-details"><strong></strong><span></span></button>
            ${Object.entries({ next: 'Next individual', portrait: 'Close-up', focus: 'Reframe', close: 'Stop following' })
              .map(([k, v]) => `<button title="${v}" aria-label="${v}" data-a="${k}">${icon(k)}</button>`)
              .join('')}
          </div>
          <div id="jt-details" hidden></div>
        </div>
        <button data-a="cancel" hidden></button>
      </div>`;
    const entry = (this.entry = document.createElement('button'));
    entry.className = 'wg-panel jt-entry';
    host.append(el, entry);
    this.panelFrame = new PanelFrame(this);
    stop(el);
    stop(entry);
    const preset = el.querySelector('#jt-preset'),
      apply = el.querySelector('[data-a=apply]');
    const original = window.__jtBoot?.level || 'auto';
    preset.value = original;
    preset.addEventListener('change', () => {
      apply.hidden = preset.value === original;
    });
    apply.addEventListener('click', () => {
      const url = new URL(location.href);
      url.searchParams.delete('skins');
      try {
        localStorage.setItem('jt-quality', preset.value);
        url.searchParams.delete('quality');
      } catch {
        url.searchParams.set('quality', preset.value);
      }
      url.searchParams.set('view', this.follow ? 'valley' : this.camera.mode);
      if (url.href === location.href) location.reload();
      else location.replace(url.href);
    });
    this.list = el.querySelector('.jt-list');
    this.tracking = el.querySelector('.jt-tracking');
    this.card = el.querySelector('#jt-details');
    this.magnify = el.querySelector('[data-a=portrait]');
    this.details = el.querySelector('[data-a=details]');
    this.journal = new Journal(this, host, icon, stop);
    this.cancel = el.querySelector('[data-a=cancel]');
    entry.addEventListener('click', () => this.view(this.camera.mode === 'case' ? 'valley' : 'case'));
    el.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      const { tab, a, view } = b.dataset;
      if (tab) {
        if (tab !== 'feed' && mod.feeding?.kind) mod.feeding.choose(null);
        this.open(this.tab === tab ? '' : tab);
        if (tab === 'guide')
          try {
            localStorage.setItem('jt-guide-closed', this.tab ? '0' : '1');
          } catch {}
      }
      if (view) this.view(view);
      if (a === 'young') this.select(mod.family?.young[0] || mod.mother);
      if (a === 'close') this.release();
      if (a === 'cancel') mod.feeding?.choose(null);
      if (a === 'next') this.cycle(this.follow.sp.id);
      if (a === 'portrait') {
        this.camera.closeUp(!this.camera.portrait);
        this.sync();
      }
      if (a === 'focus') {
        this.camera.manual = false;
        this.camera.reframe(true);
      }
      if (a === 'details') this.expand(this.card.hidden);
    });
    this.render();
    let saved;
    try {
      saved = localStorage.getItem('jt-guide-closed');
    } catch {}
    this.open(!matchMedia('(max-width:940px), (max-height:620px)').matches && saved === '0' ? 'guide' : '');
    window.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || mod.interact?.photo || mod.feeding?.kind) return;
      if (this.expanded) {
        const key = this.expanded;
        this.chooseGroup('');
        this.el.querySelector('[data-more=' + key + ']')?.focus();
      } else if (this.tab) {
        const key = this.tab;
        this.open('');
        this.el.querySelector('[data-tab=' + key + ']')?.focus();
      } else if (!this.card.hidden) {
        this.expand(false);
        this.details.focus();
      } else if (this.journal.current) this.journal.hide();
      else if (this.follow) this.release();
    });
  }

  open(tab) {
    this.panelFrame.invalidate();
    if (tab !== 'guide' && this.expanded) this.chooseGroup('');
    this.tab = tab;
    for (const b of this.el.querySelectorAll('[data-tab]')) {
      const active = tab === b.dataset.tab;
      b.setAttribute('aria-expanded', active);
      this.el.querySelector('#jt-' + b.dataset.tab).hidden = !active;
    }
    this.tracking.hidden = !this.follow || !!tab;
    this.el.querySelector('.jt-scroll').scrollTop = 0;
    this.el.classList.toggle('jt-open', !!tab);
    this.sync();
  }

  sync() {
    const mode = this.camera.mode;
    const label = mode === 'case' ? 'Enter terrarium' : 'View case';
    if (this.entry.textContent !== label) this.entry.innerHTML = icon('enter') + label;
    for (const b of this.el.querySelectorAll('[data-view]')) b.setAttribute('aria-pressed', mode === b.dataset.view);
    this.el.classList.toggle('jt-following', !!this.follow);
    this.magnify.hidden = !this.follow?.headBone && !this.follow?.isNest;
    if (!this.magnify.hidden) {
      const close = this.camera.portrait;
      this.magnify.title = close ? (this.follow.isNest ? 'Whole nest' : 'Full body') : 'Close-up';
      this.magnify.setAttribute('aria-label', this.magnify.title);
      this.magnify.classList.toggle('on', close);
      this.magnify.innerHTML = icon(close ? 'wide' : 'portrait');
    }
    this.cancel.hidden = !this.mod.feeding?.kind || this.tab === 'feed';
  }

  view(mode) {
    if (this.mod.feeding?.kind) this.mod.feeding.choose(null);
    if (mode === 'track') {
      if (!this.follow) return this.open('guide');
      this.camera.manual = false;
      this.camera.reframe(true);
      return this.open('');
    }
    this.open('');
    if (mode === 'film' || mode === 'saver') return this.mod.interact.enterPhoto(mode === 'saver');
    if (this.follow) this.release(false);
    this.camera.set(mode);
    this.sync();
  }

  chooseGroup(id, focus = false) {
    this.expanded = id;
    for (const { sp, more, roster } of this.rows) {
      if (!more) continue;
      const open = sp.id === id;
      more.setAttribute('aria-expanded', open);
      roster.hidden = !open;
      if (open && focus) {
        // Keep the row and the first names in reach, including on a short
        // landscape phone. The outer page must never move with this list.
        const scroll = this.el.querySelector('.jt-scroll');
        const bounds = scroll.getBoundingClientRect(),
          row = more.parentNode.parentNode.getBoundingClientRect();
        if (row.bottom > bounds.bottom || row.top < bounds.top) scroll.scrollTop += row.top - bounds.top - 3;
      }
    }
    this.panelFrame.invalidate();
    if (focus) this.refresh();
  }

  render() {
    const all = this.mod.dinos;
    this.count = all.length;
    const active = this.list.contains(document.activeElement) ? document.activeElement.dataset : null;
    this.rows = [];
    this.list.replaceChildren();
    let restore;
    for (const sp of this.species) {
      const group = all.filter((d) => d.sp.id === sp.id);
      group.forEach((d, i) => {
        d.displayName ||= NAMES[sp.id]?.[i] || `${sp.common} ${i + 1}`;
        d.identity ||= sp.id + '-' + i;
      });
      const row = document.createElement('div');
      const multiple = group.length > 1;
      row.innerHTML = `<div class="jt-species">
        <button class="jt-item" data-species="${sp.id}">
          <svg class="jt-profile" viewBox="0 0 320 205" aria-hidden="true">
            <path d="${profiles[sp.id]}" fill-rule="evenodd"/>
          </svg>
          <span><b>${sp.common}</b><small></small></span>${multiple ? '' : icon('next')}
        </button>
        ${multiple ? `<button data-more="${sp.id}" title="Choose by name" aria-label="Choose a ${sp.common} by name" aria-controls="jt-roster-${sp.id}" aria-expanded="false">× ${group.length} ${icon('next')}</button>` : ''}
      </div>`;
      const b = row.querySelector('[data-species]'),
        more = row.querySelector('[data-more]');
      b.disabled = !group.length;
      b.addEventListener('click', () => this.cycle(sp.id));
      const members = [];
      const roster = document.createElement('div');
      if (multiple) {
        roster.className = 'jt-roster';
        roster.id = 'jt-roster-' + sp.id;
        roster.setAttribute('role', 'group');
        roster.setAttribute('aria-label', sp.common);
        more.addEventListener('click', () => this.chooseGroup(this.expanded === sp.id ? '' : sp.id, true));
        for (const d of group) {
          const member = document.createElement('button');
          member.dataset.individual = d.identity;
          member.innerHTML = '<b></b><small></small>';
          member.firstElementChild.textContent = d.displayName;
          member.addEventListener('click', () => this.select(d));
          if (active?.individual === d.identity) restore = member;
          roster.append(member);
          members.push({ member, d });
        }
        row.append(roster);
      }
      if (active?.species === sp.id) restore = b;
      if (active?.more === sp.id) restore = more;
      this.list.append(row);
      this.rows.push({ sp, group, b, sub: b.querySelector('small'), more, roster, members });
    }
    this.chooseGroup(this.expanded);
    this.refresh();
    if (active) (restore || this.el.querySelector('[data-tab=guide]')).focus({ preventScroll: true });
  }

  signal(...args) {
    this.journal.signal(...args);
  }

  refresh() {
    this.journal.update();
    for (const { group, b, sub, members, roster } of this.rows) {
      if (members.length && !roster.hidden && this.tab === 'guide') {
        for (const { member, d } of members) {
          const action = activity(d);
          const status = member.lastElementChild;
          if (status.textContent !== action) status.textContent = action;
          member.classList.toggle('on', d === this.follow);
        }
      }
      const active = group.includes(this.follow);
      const d = active ? this.follow : group[0];
      const label = d ? d.displayName + ' · ' + activity(d) : this.mod.ready && this.mod.loadDone ? 'Unavailable' : 'Arriving…';
      if (sub.textContent !== label) sub.textContent = label;
      b.classList.toggle('on', active);
    }
    const d = this.follow;
    if (d) {
      const label = d.isNest ? this.journal.status() : activity(d) + (d.parent ? (d.k > 0.6 ? ' · Juvenile' : ' · Young') : '');
      if (!this.card.hidden) this.updateCard(d);
      const line = this.details.querySelector('span');
      if (line.textContent !== label) line.textContent = label;
      this.el.querySelector('[data-a=next]').hidden = !this.mod.dinos.some((o) => o !== d && o.sp === d.sp);
    }
  }

  updateCard(d) {
    const family = this.mod.family;
    const detail = this.card.querySelector('.jt-live');
    let text = '';
    if (d.isNest) {
      text = family.phase + ' · ' + family.familyLine;
      const young = family.young[0],
        go = this.card.querySelector('[data-a=young]');
      const label = young ? 'Follow ' + young.displayName : 'Follow ' + this.mod.mother.displayName;
      if (go.textContent !== label) go.textContent = label;
    } else if (d.generation) {
      text = 'Generation ' + d.generation + (d.parentName ? ' · Raised by ' + d.parentName : '');
      if (d === this.mod.mother && family?.young.length)
        text += ' · Young include ' + family.young.map((y) => y.displayName).join(', ');
    }
    if (!d.isNest && d.mind) {
      const b = d.mind;
      const traits = [b.trait];
      if (b.leader === d && !d.guarding) traits.push('Herd leader');
      else if (d.guarding) traits.push('Nest guardian');
      else if (b.alert > 0.45 && !d.sp.predator) traits.push('On edge');
      if (text) traits.push(text);
      text = traits.join(' · ');
      const gauges = this.card.querySelector('.jt-needs');
      if (gauges) {
        gauges.hidden = false;
        const values = [b.energy, Math.min(1, d.full), b.water];
        gauges.querySelectorAll('meter').forEach((meter, i) => {
          const percent = Math.round(values[i] * 100);
          if (meter.value !== percent) meter.value = percent;
          meter.title = percent + '%';
        });
      }
    }
    if (detail.textContent !== text) detail.textContent = text;
    detail.hidden = !text;
  }

  cycle(id) {
    const group = this.mod.dinos.filter((d) => d.sp.id === id);
    if (group.length) this.select(group[(group.indexOf(this.follow) + 1) % group.length]);
  }

  select(d) {
    if (!d) return;
    const inGuide = this.el.contains(document.activeElement) && !this.tracking.contains(document.activeElement);
    if (this.mod.feeding?.kind) this.mod.feeding.choose(null);
    if (!d.displayName) this.render();
    if (this.journal.current?.target === d) this.journal.hide();
    this.follow = d;
    this.camera.follow(d);
    const sp = d.sp;
    this.details.querySelector('strong').textContent = d.isNest ? 'Triceratops nest' : d.displayName + ' · ' + sp.common;
    this.details.title = 'Show or hide species details';
    this.card.innerHTML = d.isNest
      ? `<div class="jt-latin">The family line</div><div class="jt-live"></div>
      <div>${this.mod.family.canSave ? 'This family grows while you watch. Its progress stays in this browser.' : 'This family grows while you watch.'}</div>
      <button data-a="young"></button>`
      : `<div class="jt-live"></div><div class="jt-needs" hidden>
        ${['Energy', 'Fullness', 'Hydration'].map((k) => `<label>${k}<meter min="0" max="100" low="27" optimum="85"></meter></label>`).join('')}
      </div><div class="jt-latin">${d.info.name}</div><div class="jt-era">${sp.era}</div>
      <dl><dt>Size</dt><dd>${sp.size}</dd><dt>Weight</dt><dd>${sp.mass}</dd><dt>Diet</dt><dd>${sp.diet}</dd></dl>
      <div>${sp.fact}</div>`;
    this.expand(false);
    this.open('');
    this.refresh();
    if (inGuide) this.details.focus({ preventScroll: true });
  }

  expand(show) {
    this.panelFrame.invalidate();
    this.card.hidden = !show;
    this.el.querySelector('.jt-scroll').scrollTop = 0;
    if (show && this.follow) this.updateCard(this.follow);
    this.details.setAttribute('aria-expanded', show);
  }

  release(restore = true) {
    const refocus = this.tracking.contains(document.activeElement);
    this.follow = null;
    this.expand(false);
    if (restore) this.camera.set(this.camera.returnMode || 'case');
    else {
      this.camera.animal = null;
      this.camera.mode = 'valley';
    }
    this.open('');
    this.refresh();
    if (refocus) this.el.querySelector('[data-tab=guide]').focus({ preventScroll: true });
  }

  update(dt) {
    this.camera.update(dt);
    if (this.count !== this.mod.dinos.length) this.render();
    this.wait = (this.wait || 0) - dt;
    if (this.wait <= 0) {
      this.wait = 0.4;
      this.refresh();
    }
  }
}
