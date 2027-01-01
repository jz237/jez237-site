import { STREET_PLACES, streetViewLink, inPhiladelphia } from './regional-data.js?v=philly-2027010101';
import { hasCameraPreview } from './camera-data.js?v=philly-2027010101';
import { mountCameraMedia, mountCameraPlayer } from './camera-media.js?v=philly-2027010101';
import { captureStop, cleanTitle, customTour, distanceLabel, MAX_STOPS, nearest, readStops,
  streetQuery, tourLink } from './discovery-data.js?v=philly-2027010101';

const $ = id => document.getElementById(id);
const time = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric', minute: '2-digit', second: '2-digit', timeZone: 'America/New_York', timeZoneName: 'short',
});
const stamp = value => time.format(new Date(value ?? Date.now()));
function el(tag, text = '', cls = '') {
  const node = document.createElement(tag); node.className = cls; node.textContent = text;
  return node;
}
function action(title, fn, cls = '') {
  const b = el('button', title, cls); b.type = 'button'; b.onclick = fn; return b;
}
function link(title, url) {
  const a = el('a', title + ' ↗'); a.href = url;
  a.target = '_blank'; a.rel = 'noopener noreferrer'; return a;
}
function line(...nodes) {
  const group = el('div', '', 'discover-line'); group.append(...nodes); return group;
}
async function read(url, signal) {
  const res = await fetch(url, { signal, cache: url.startsWith('aircraft') ? 'no-store' : 'default' });
  if (!res.ok) throw Error('Unavailable');
  return res.json();
}
const workDescription = 'City permits show scheduled work. Actual restrictions can vary by hour.';
const permitSource = 'https://opendataphilly.org/datasets/street-lane-closures/';
const storage = 'philly-personal-tour-v1';

export function createDiscovery({ getPose, motion, mapLayers, cameraLayer, landmarks, places,
  openPlace, closeTemporaryViews, toast }) {
  const panel = $('discover'), body = $('discoverBody'), title = $('discoverTitle');
  const sites = landmarks.map(p => ({ ...p, name: p.n }));
  const towns = places.map(p => ({ name: p.properties.n, lon: p.geometry.coordinates[0],
    lat: p.geometry.coordinates[1] })).filter(p => p.name);
  let kind, controller, cleanup, workRequest, permits = [], photos, pins = false;
  let stops = [], saved = true, comparison = [];
  try { stops = readStops(localStorage.getItem(storage)) || []; } catch { saved = false; }
  function save() {
    try { localStorage.setItem(storage, JSON.stringify(stops)); saved = true; }
    catch { saved = false; }
    open('tour');
  }
  function stop() {
    controller?.abort(); cleanup?.(); cleanup = null;
  }
  function close() {
    stop(); kind = null; panel.hidden = true; panel.dispatchEvent(new Event('map-window-dismiss'));
    body.replaceChildren();
  }
  function fly(row, camDist = 1100) {
    closeTemporaryViews();
    motion.flyTo({ ...row, camDist, camPitch: 53 }, { label: row.name });
  }
  function location(p) {
    const [near] = nearest(p, towns, 1);
    return (near ? 'Near ' + near.row.name + ' · ' : '') + p.lat.toFixed(3) + ', ' + p.lon.toFixed(3);
  }
  function awaitData(host, promise, render, signal, message = 'Source unavailable. Try again shortly.') {
    host.textContent = 'Loading…';
    promise.then(data => {
      if (signal.aborted) return;
      host.replaceChildren(); render(data);
    }).catch(() => { if (!signal.aborted) host.textContent = message; });
  }
  async function snapshot(url, signal) {
    const request = new AbortController();
    const abort = () => request.abort();
    signal.addEventListener('abort', abort, { once: true });
    const timeout = setTimeout(abort, 16000);
    try { return await read(url, request.signal); }
    finally { clearTimeout(timeout); signal.removeEventListener('abort', abort); }
  }
  function results(host, origin, list, type) {
    const choices = nearest(origin, list);
    if (!choices.length) { host.append(el('p', 'No recent reports in the region.')); return; }
    for (const { row, distance } of choices) {
      const name = type === 'outage' ? row.customersLabel + ' affected · ' + location(row).split(' · ')[0]
        : row.name || row.callsign || row.registration || row.id;
      const jump = action(name, () => {
        fly({ ...row, name }, { aircraft: 9000, ship: 4500, outage: 5000 }[type] || 1100);
        if (type === 'landmark') { close(); openPlace(row.name); }
      }, 'discover-jump');
      const group = line(jump, el('span', distanceLabel(distance)));
      if (type === 'camera') {
        group.append(link('View', row.url));
        if (hasCameraPreview(row)) group.append(action('Compare', () => open('compare', row)));
      }
      if (row.observedAt) group.append(el('small', 'Observed ' + stamp(row.observedAt)));
      host.append(group);
    }
  }
  function cameras(origin, signal) {
    const group = el('div');
    body.append(el('h3', 'Closest public cameras'), group);
    awaitData(group, cameraLayer.catalog(), list => results(group, origin, list, 'camera'), signal);
  }
  function nearby(origin, signal) {
    body.append(line(action('Search this area', () => open('nearby'), 'primary'),
      action('Historic photos', () => open('photos'))), el('p', location(origin)),
    el('p', 'Snapshot at ' + stamp() + ' · distances from map center. Select a name to fly there.'));
    cameras(origin, signal);
    const group = el('div');
    body.append(el('h3', 'Landmarks'), group); results(group, origin, sites, 'landmark');
    const sources = [
      ['PECO outages', 'peco-outages', 'outages', 'outage'],
      ['Aircraft', 'aircraft?v=philly-2026092121', 'aircraft', 'aircraft'],
      ['Ships', 'ships', 'vessels', 'ship'],
    ];
    for (const [label, url, key, type] of sources) {
      const host = el('div'); body.append(el('h3', label), host);
      awaitData(host, snapshot(url, signal), doc => {
        if (!Array.isArray(doc[key]) || doc.state === 'unavailable' || doc.configured === false) {
          throw Error('Missing feed');
        }
        const age = type === 'aircraft' ? 120000 : 600000;
        if (type === 'outage') host.append(el('small', 'PECO report · ' + stamp(doc.updatedAt)));
        const list = doc[key].filter(row => type === 'outage' ||
          (Number.isFinite(row.observedAt) && Date.now() - row.observedAt < age));
        results(host, origin, list, type);
      }, signal, label + ' unavailable. Search this area to retry.');
    }
  }
  function archive(signal) {
    const host = el('div'); body.append(host);
    awaitData(host, photos ? Promise.resolve(photos) : snapshot('data/street-photos/index.json', signal),
      list => {
        photos = list;
        const toggle = action('', () => setPins(!pins));
        function setPins(on) {
          pins = on; toggle.textContent = on ? 'Hide photo pins' : 'Show photo pins';
          mapLayers.setDiscovery('photo', on ? photos : []);
        }
        setPins(true);
        host.append(line(toggle, action('See all on map', () => fly(STREET_PLACES[0], 23000))),
          el('p', 'Library of Congress · ' + list.length + ' views. Pins mark approximate subjects.'));
        for (const { row } of nearest(getPose(), list, list.length)) {
          const jump = action(row.name, () => open('photo', row), 'discover-jump');
          host.append(line(jump, el('span', row.date)));
        }
      }, signal);
  }
  function photo(row) {
    const src = 'data/street-photos/' + row.id + '.jpg';
    const picture = el('a'); picture.href = src; picture.target = '_blank'; picture.rel = 'noopener';
    const img = el('img'); img.src = src; img.alt = row.name + ', ' + row.date; picture.append(img);
    const view = streetViewLink(row);
    const search = new URLSearchParams({ type: 'address', address: row.name + ', Philadelphia, PA' });
    body.append(el('h3', row.name + ' · ' + row.date), picture,
      el('p', 'Library of Congress · approximate subject location. Select the photo to enlarge.'),
      line(action('All photos', () => open('photos')), action('Recenter', () => fly(row)),
        link('Street view', view.url)),
      line(link('Original record', 'https://www.loc.gov/item/' + row.id + '/'),
        link('PhillyHistory', 'https://www.phillyhistory.org/PhotoArchive/Search.aspx?' + search)),
      action('Hide photo pins', () => { pins = false; mapLayers.setDiscovery('photo', []); close(); }));
    fly(row);
  }
  function setPermits(list) {
    permits = list; mapLayers.setDiscovery('permit', permits);
    const select = $('workSelect');
    select.replaceChildren(new Option('Choose a street permit…', ''));
    for (const p of list) select.add(new Option(p.name + ' · ' + p.restriction, p.id));
    select.disabled = !list.length;
  }
  async function work(center) {
    const on = $('workToggle').checked, status = $('workStatus');
    $('workOptions').hidden = !on; workRequest?.abort(); workRequest = null; setPermits([]);
    if (kind === 'permit') close();
    if (!on) return;
    let p = getPose();
    if (center || (!inPhiladelphia(p) && p.dist > 45000)) {
      p = STREET_PLACES[0]; fly(p, 5000);
    }
    if (!inPhiladelphia(p)) {
      status.textContent = 'Outside city coverage. Choose Center City or move into Philadelphia.';
      return;
    }
    status.textContent = 'Looking up city permits…';
    const request = new AbortController(); workRequest = request;
    const timeout = setTimeout(() => request.abort(), 16000);
    try {
      const doc = await read(streetQuery(p), request.signal);
      if (workRequest !== request || request.signal.aborted) return;
      setPermits(nearest(p, doc.rows, doc.rows.length).map(r => r.row));
      status.textContent = permits.length + (doc.limited ? '+ permits (partial list)' : ' permits')
        + ' · ' + location(p) + ' · ' + doc.day + '. ' + workDescription;
    } catch {
      if (workRequest === request) status.textContent = 'Permits unavailable. Search this area to retry.';
    } finally { clearTimeout(timeout); }
  }
  function permit(row, signal) {
    body.append(el('h3', row.name), el('strong', row.restriction + ' · ' + row.work),
      el('p', row.purpose), el('p', row.start + ' – ' + row.end + ' · ' + row.permit),
      el('p', workDescription + ' Pins mark approximate street segments.'),
      line(link('City records', permitSource), link('Regional traffic', 'https://www.511pa.com/')));
    cameras(row, signal); fly(row, 1400);
  }
  $('workSelect').onchange = e => {
    const row = permits.find(p => p.id === e.target.value);
    if (row) open('permit', row);
  };
  function compare(first, signal) {
    const grid = el('div', '', 'discover-cameras'); body.append(grid);
    awaitData(grid, cameraLayer.catalog(), list => {
      const choices = nearest(getPose(), list.filter(hasCameraPreview), list.length).map(r => r.row);
      if (choices.length < 2) throw Error('No previews');
      const ids = new Set(choices.map(p => p.id));
      if (first) comparison[0] = first.id;
      const sessions = [];
      function show(i, video = false) {
        const s = sessions[i], row = choices.find(p => p.id === comparison[i]);
        if (video && sessions[1 - i]?.video) show(1 - i);
        s.stop?.(); s.video = video; s.select.value = row.id;
        s.box.hidden = !!row.stream && !video;
        const report = msg => { s.note.textContent = 'Checked ' + stamp() + ' · ' + msg; };
        s.foot.replaceChildren(action('Locate', () => fly(row)), link('Camera', row.url),
          action('Refresh', () => show(i)));
        if (row.stream || row.player) s.foot.append(action(video ? 'Stop' : 'Play', () => show(i, !video)));
        if (video && row.player) {
          report('Provider video · one minute');
          s.stop = mountCameraPlayer(s.box, row, { onExpired: () => show(i) });
        } else if (row.stream && !video) report('Choose Play to start a one-minute stream.');
        else s.stop = mountCameraMedia(s.box, row, { controls: true, onStatus: report });
        if (sessions.length === 2) {
          sessions.forEach((s, j) => {
            for (const op of s.select.options) op.disabled = op.value === comparison[1 - j];
          });
        }
      }
      cleanup = () => sessions.forEach(s => s.stop?.());
      for (const i of [0, 1]) {
        if (!ids.has(comparison[i]) || (i === 1 && comparison[0] === comparison[1])) {
          const rest = choices.filter(row => i === 0 || row.id !== comparison[0]);
          comparison[i] = (rest.find(row => row.snapshot) || rest[0]).id;
        }
        const section = el('section'), select = el('select'), box = el('div', '', 'camera-preview-image');
        const note = el('p'), foot = line();
        select.setAttribute('aria-label', 'Camera ' + (i + 1));
        for (const row of choices) select.add(new Option(row.name + ' · ' + row.provider, row.id));
        select.onchange = () => { comparison[i] = select.value; show(i); };
        section.append(select, box, foot, note); grid.append(section);
        sessions.push({ select, box, foot, note }); show(i);
      }
      body.append(el('p', 'Sorted by distance. Check times are local to Philadelphia. '
        + 'Image capture times vary. One video can play at a time.'));
    }, signal);
  }
  function builder(shared) {
    const rows = shared ? readStops(shared) : stops;
    if (!rows || (shared && rows.length < 2)) {
      body.append(el('p', 'This tour link is incomplete or outside the diorama.'),
        action('Make a tour', () => open('tour'))); return;
    }
    if (!shared) {
      body.append(el('p', 'Frame a view, then add it as a stop. '
        + (saved ? 'Draft saved in this browser.' : 'Draft kept in this tab.')));
      if (rows.length < MAX_STOPS) {
        const text = el('input'); text.placeholder = 'Stop caption'; text.maxLength = 72;
        text.setAttribute('aria-label', 'Caption for current view');
        const add = () => {
          stops.push(captureStop(getPose(), cleanTitle(text.value) || 'Stop ' + (rows.length + 1))); save();
        };
        text.onkeydown = e => { if (e.key === 'Enter') add(); };
        const shortcuts = line();
        for (const p of [STREET_PLACES[1], STREET_PLACES[0], STREET_PLACES[2]]) {
          shortcuts.append(action('+ ' + p.name, () => {
            stops.push(captureStop({ ...p, dist: 1000, bearing: 32, pitch: 57 }, p.name)); save();
          }));
        }
        body.append(line(text, action('Add this view', add, 'primary')), shortcuts);
      }
    }
    body.append(el('h3', rows.length + (shared ? ' stops' : ' / ' + MAX_STOPS + ' stops')));
    rows.forEach(([name, lon, lat, camDist, camBearing, camPitch], i) => {
      const group = line(action((i + 1) + '. ' + name, () => {
        closeTemporaryViews(); motion.flyTo({ lon, lat, camDist, camBearing, camPitch }, { label: name });
      }, 'discover-jump'));
      if (!shared) {
        function edit(label, icon, fn, disabled) {
          const b = action(icon, fn); b.setAttribute('aria-label', label + ' ' + name); b.title = label;
          b.disabled = disabled; group.append(b);
        }
        for (const n of [-1, 1]) edit(n < 0 ? 'Move up' : 'Move down', n < 0 ? '↑' : '↓', () => {
          [stops[i], stops[i + n]] = [stops[i + n], stops[i]]; save();
        }, !stops[i + n]);
        edit('Rename', '✎', () => {
          const field = el('input'); field.value = name; field.maxLength = 72;
          field.setAttribute('aria-label', 'Edit caption');
          const done = () => { stops[i][0] = cleanTitle(field.value) || name; save(); };
          field.onkeydown = e => { if (e.key === 'Enter') done(); };
          group.replaceChildren(field, action('Save', done)); field.focus();
        });
        edit('Remove', '×', () => { stops.splice(i, 1); save(); });
      }
      body.append(group);
    });
    if (rows.length < 2) { body.append(el('p', 'Add at least two stops to play or share.')); return; }
    const play = action('▶ Play tour', () => {
      closeTemporaryViews(); close();
      motion.setTour(customTour(rows)); motion.seek(0); motion.play();
    }, 'primary');
    const output = el('input'); output.readOnly = true; output.hidden = true;
    output.setAttribute('aria-label', 'Tour link');
    const share = action('Copy tour link', async () => {
      output.value = tourLink(window.location.href, rows);
      output.hidden = false; output.select();
      try { await navigator.clipboard.writeText(output.value); toast('Tour link copied'); }
      catch { toast('Copy the selected tour link'); }
    });
    body.append(line(play, share), output, el('p', 'Anyone with the link can read your captions.'));
  }
  function open(next, data) {
    if (next === 'work' || next === 'city') { void work(next === 'city'); return; }
    stop(); mapLayers.close(); kind = next; controller = new AbortController();
    const signal = controller.signal;
    $('mapControls').open = false;
    const locator = document.querySelector('#orientation details');
    if (locator) locator.open = false;
    panel.dispatchEvent(new Event('map-window-dismiss'));
    panel.hidden = false; panel.dataset.tool = next; body.replaceChildren(); body.scrollTop = 0;
    title.textContent = { nearby: 'What’s nearby?', photos: 'Historic photos', photo: 'Then & now',
      permit: 'Street work', cameras: 'Outage area', compare: 'Compare cameras', tour: 'Make a tour',
      shared: 'Shared tour' }[next];
    title.focus({ preventScroll: true });
    if (next === 'nearby') nearby(data || getPose(), signal);
    if (next === 'cameras') { body.append(el('p', data.name)); cameras(data, signal); }
    if (next === 'photos') archive(signal);
    if (next === 'photo') photo(data);
    if (next === 'permit') permit(data, signal);
    if (next === 'compare') compare(data, signal);
    if (next === 'tour' || next === 'shared') builder(data);
  }
  const pause = () => { if (kind === 'compare' || kind === 'nearby') stop(); };
  const resume = () => {
    if (panel.hidden || document.hidden || !panel.getClientRects().length) return;
    if (kind === 'compare' || kind === 'nearby') open(kind);
  };
  const hidden = () => document.hidden || document.body.matches('.cinema,.sheet-open');
  let background = hidden();
  function visibility() {
    if (background === hidden()) return;
    background = !background;
    if (background) pause(); else resume();
  }
  const modes = new MutationObserver(visibility);
  modes.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  const escape = e => { if (e.key === 'Escape' && !panel.hidden) close(); };
  $('discoverClose').onclick = close;
  panel.addEventListener('map-window-collapse', pause);
  panel.addEventListener('map-window-restore', resume);
  document.addEventListener('visibilitychange', visibility);
  document.addEventListener('keydown', escape);
  return { open, close, dispose() {
    close(); modes.disconnect(); workRequest?.abort(); workRequest = null; $('workSelect').onchange = null;
    panel.removeEventListener('map-window-collapse', pause);
    panel.removeEventListener('map-window-restore', resume);
    document.removeEventListener('visibilitychange', visibility);
    document.removeEventListener('keydown', escape);
  } };
}
