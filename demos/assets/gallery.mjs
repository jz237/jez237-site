// Shared by the static gallery builder and the optional in-browser search.
export const topics = {
  aquariums: 'Aquariums', engineering: 'Engineering', films: 'Films',
  nature: 'Life & nature', places: 'Places', simulations: 'Simulations'
};
export const controls = {touch: 'Touch', keyboard: 'Keyboard', gamepad: 'Gamepad'};
const escape = value => String(value).replace(/[&<>"']/g, c =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));

// Keep the input hints in sync with the controls already listed on the cards.
export function facets(demo) {
  const subjects = new Set(demo.topics);
  const inputs = new Set(demo.controls);
  const hints = [...demo.facts, demo.note].join(' ');
  if (/interactive film/i.test(demo.category)) subjects.add('films');
  if (/\b(touch|tap|pinch)\b/i.test(hints)) inputs.add('touch');
  if (/\b(keyboard|WASD|press|keys)\b/i.test(hints)) inputs.add('keyboard');
  if (/\bgamepad\b/i.test(hints)) inputs.add('gamepad');
  return {subjects, inputs};
}

export function renderCard(demo, featured = false) {
  const d = Object.fromEntries(Object.entries(demo)
    .filter(([,v]) => typeof v === 'string').map(([k,v]) => [k,escape(v)]));
  const {inputs} = facets(demo);
  const label = d.category.split(' · ').pop();
  const requirements = [
    ...Object.keys(controls).filter(key => inputs.has(key)).map(key => controls[key]),
    d.category.startsWith('WebGPU') && 'WebGPU required',
    /best on (a |an )?(recent |fast )?(computer|desktop)|desktop first/i.test(d.note) && 'Best on desktop'
  ].filter(Boolean);
  return `<article class="demo-card${featured ? ' featured' : ''}" data-id="${d.id}">
  <a class="preview" href="${d.url}" tabindex="-1"><img src="${d.image}" width="${demo.imageWidth ?? 1100}" height="${demo.imageHeight ?? 579}" alt="${d.imageAlt}" ${featured ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></a>
  <div class="details">
    <div class="card-meta"><span>${label}</span><span aria-hidden="true">№ ${d.id}</span></div>
    <h2>${d.title}</h2>
    <p class="description">${d.summary || d.description}</p>
    ${d.notice ? `<p class="notice">${d.notice}</p>` : ''}
    ${requirements.length ? `<p class="requirements">${requirements.join(' · ')}</p>` : ''}
    <div class="actions">
      <a class="primary" href="${d.url}" aria-label="Launch ${d.title}">Launch <span aria-hidden="true">→</span></a>
      ${d.alternateUrl ? `<a class="alternate" href="${d.alternateUrl.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '')}">${d.alternateLabel}</a>` : ''}
    </div>
    <details><summary>Details &amp; controls<span class="sr-only"> for ${d.title}</span></summary>
      ${d.summary ? `<p>${d.description}</p>` : ''}
      <ul>${demo.features.map(v => `<li>${escape(v)}</li>`).join('')}</ul>
      <p>${d.note}</p><p>${demo.facts.map(escape).join(' · ')}</p>
      <a href="${d.source}">View source on GitHub ↗</a>
    </details>
  </div>
</article>`.replace(/^[ \t]+\n/gm, '');
}

const normalize = text => text.normalize('NFKD').toLowerCase().replace(/\p{Mark}/gu, '')
  .replace(/[^\p{Letter}\p{Number}]+/gu, ' ').trim();

export function createSearch(demos) {
  const index = demos.map(demo => {
    const {subjects, inputs} = facets(demo);
    const text = normalize([demo.id, demo.url, demo.title, demo.category, demo.summary,
      demo.description, ...demo.features, ...demo.facts, ...subjects, ...inputs].join(' '));
    return {demo, subjects, inputs, text, title: normalize(demo.title)};
  });
  return (query, topic, control) => {
    const phrase = normalize(query);
    const words = phrase.split(' ');
    const matches = index.filter(({subjects, inputs, text}) => (!topic || subjects.has(topic)) &&
      (!control || inputs.has(control)) && words.every(word => word.length === 1 && words.length > 1
        ? ` ${text} `.includes(` ${word} `) : text.includes(word)));
    // Prefer titles, preserving catalog order for ties and topic-only browsing.
    if (phrase) matches.sort((a,b) => Number(b.title.includes(phrase)) - Number(a.title.includes(phrase)));
    return matches.map(item => item.demo);
  };
}

async function enableSearch() {
  const form = document.getElementById('filters');
  const response = await fetch(document.getElementById('catalog').href);
  if (!response.ok) throw new Error(`Could not load catalog (${response.status})`);
  const search = createSearch(await response.json());
  const {q, topic, control} = form.elements;
  const grid = document.getElementById('cards');
  const status = document.getElementById('results');
  const clear = document.getElementById('clear');
  const empty = document.getElementById('empty');
  const pagination = document.querySelectorAll('.pagination');
  const page = Array.from(grid.children);
  const defaultStatus = status.textContent;
  const cards = new Map(page.map(card => [card.dataset.id, card]));

  function cardFor(demo) {
    if (!cards.has(demo.id)) {
      const template = document.createElement('template');
      template.innerHTML = renderCard(demo);
      cards.set(demo.id, template.content.firstElementChild);
    }
    return cards.get(demo.id);
  }

  function update() {
    const query = q.value.trim();
    const filtered = !!(query || topic.value || control.value);
    const matches = filtered ? search(query, topic.value, control.value) : null;
    grid.classList.toggle('filtered', filtered);
    const next = matches ? matches.map(cardFor) : page;
    if (grid.children.length !== next.length || next.some((card, i) => grid.children[i] !== card)) {
      grid.replaceChildren(...next);
    }
    for (const nav of pagination) nav.hidden = filtered;
    empty.hidden = !matches || matches.length > 0;
    clear.hidden = !filtered;
    status.textContent = matches
      ? `${matches.length} ${matches.length === 1 ? 'match' : 'matches'} across all pages`
      : defaultStatus;
  }

  function change() {
    update();
    const url = new URL(location.href);
    for (const field of [q, topic, control]) {
      const value = field.value.trim();
      if (value) url.searchParams.set(field.name, value);
      else url.searchParams.delete(field.name);
    }
    // Typing should not add dozens of entries to the browser's Back stack.
    if (url.href !== location.href) history.replaceState(history.state, '', url);
  }

  function restore() {
    const params = new URLSearchParams(location.search);
    q.value = (params.get('q') || '').slice(0, q.maxLength);
    for (const select of [topic, control]) {
      select.value = params.get(select.name) || '';
      if (select.selectedIndex < 0) select.selectedIndex = 0;
    }
    update();
  }

  form.addEventListener('submit', event => { event.preventDefault(); change(); });
  form.addEventListener('input', change);
  clear.addEventListener('click', () => { form.reset(); change(); q.focus(); });
  window.addEventListener('popstate', restore);
  restore();
  form.hidden = false;
}

// A network failure leaves the original working, paginated links in place.
if (typeof document !== 'undefined') enableSearch().catch(error => {
  console.warn('Showing the static gallery.', error);
  document.getElementById('search-error').hidden = false;
});

// A deliberate hover or keyboard focus on this particular demo lets the
// next page reuse its script and limestone data. Use the published hashes
// so an old gallery never pins a new visitor to a previous build.
if (typeof document !== 'undefined' && location.protocol === 'https:') {
  let pending, started = false;
  const preview = event => {
    const a = event.target.closest?.('a[href="impossible-aquarium/"]');
    const connection = navigator.connection;
    if (!a || started || event.pointerType === 'touch' || connection?.saveData ||
        ['slow-2g', '2g', '3g'].includes(connection?.effectiveType)) return;
    clearTimeout(pending);
    pending = setTimeout(async () => {
      if (document.hidden || started) return;
      started = true;
      try {
        const page = await fetch(a.href, {priority:'low'});
        if (!page.ok) return;
        const source = await page.text();
        const files = new Set(source.match(/\.\/load\/(?:stone-[a-f0-9]{16}\.bin|reef-[a-f0-9]{16}\.js)/g));
        for (const file of [...files].slice(0,2)) {
          const link = document.createElement('link');
          link.rel = 'prefetch';
          link.href = new URL(file, a.href).href;
          link.fetchPriority = 'low';
          document.head.append(link);
        }
      } catch { /* Navigation still works without prefetch. */ }
    }, 450);
  };
  for (const name of ['pointerover','focusin']) document.addEventListener(name, preview);
  for (const name of ['pointerout','focusout']) document.addEventListener(name, () => clearTimeout(pending));
}
