import './build-filtration.mjs';
import { readFileSync, writeFileSync, readdirSync, unlinkSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { controls, topics, facets, renderCard } from '../demos/assets/gallery.mjs';
const root = new URL('../demos/', import.meta.url);
const catalog = readFileSync(new URL('catalog.json', root), 'utf8');
const version = createHash('sha256').update(catalog.replaceAll('\r\n','\n')).digest('hex').slice(0, 12);
const demos = JSON.parse(catalog);
const pageSize = 10;
const name = 'Interactive 3D Lab';
const ids = new Set();
if (!Array.isArray(demos) || !demos.length) throw new Error('Add at least one demo to the catalog.');
const cards = demos.map((demo, i) => {
  for (const key of ['id','title','category','description','url','image','imageAlt','source','note']) {
    if (typeof demo[key] !== 'string' || !demo[key].trim()) throw new Error(`Demo ${i}: missing ${key}`);
  }
  if (ids.has(demo.id)) throw new Error(`Duplicate demo ID: ${demo.id}`);
  ids.add(demo.id);
  if ((!/^[a-z0-9][a-z0-9/-]*\/$/i.test(demo.url) && !/^\.\.\/games\/[a-z0-9-]+\/$/i.test(demo.url)) || !/^assets\/[\w.-]+$/.test(demo.image) || !demo.source.startsWith('https://github.com/jz237/')) throw new Error(`Invalid paths for ${demo.title}`);
  for (const key of ['features','facts']) if (!Array.isArray(demo[key]) || demo[key].some(v => typeof v !== 'string')) throw new Error(`Invalid ${key}`);
  for (const [key, options] of Object.entries({topics, controls})) {
    const values = demo[key] ?? [];
    if (!Array.isArray(values) || values.some(value => !Object.hasOwn(options, value))) {
      throw new Error(`Invalid ${key} for ${demo.title}`);
    }
  }
  if (!facets(demo).subjects.size) throw new Error(`Add a topic for ${demo.title}`);
  readFileSync(new URL(`${demo.url}index.html`, root));
  readFileSync(new URL(demo.image, root));
  if (demo.alternateUrl !== undefined) {
    // Only exact same-player entry points may use queries. Always
    // validate the underlying local file, never a query-supplied path.
    const chapter = typeof demo.alternateUrl === 'string' && demo.alternateUrl.startsWith(demo.url) &&
      /^\?chapter=[1-9][0-9]?$/.test(demo.alternateUrl.slice(demo.url.length));
    const discoveries = demo.url === 'the-fourth-dimension/' && demo.alternateUrl === demo.url + '?discover=all';
    const giant = demo.url === 'event-horizon/' && demo.alternateUrl === demo.url + '?mode=tide';
    const playerView = chapter || discoveries || giant;
    if ((!playerView && !/^[a-z0-9][a-z0-9/-]*(?:\/|\.html)$/i.test(demo.alternateUrl)) || typeof demo.alternateLabel !== 'string' || !demo.alternateLabel.trim()) throw new Error(`Invalid alternate view for ${demo.title}`);
    const localPath = playerView ? demo.url : demo.alternateUrl;
    readFileSync(new URL(localPath.endsWith('/') ? `${localPath}index.html` : localPath, root));
  }
  const imageWidth = demo.imageWidth ?? 1100;
  const imageHeight = demo.imageHeight ?? 579;
  if (!Number.isSafeInteger(imageWidth) || imageWidth <= 0 || !Number.isSafeInteger(imageHeight) || imageHeight <= 0) throw new Error(`Invalid image dimensions for ${demo.title}`);
  return renderCard(demo, i % pageSize === 0);
});
const page = new URL('index.html', root);
const html = readFileSync(page, 'utf8');
for (const block of ['CATALOG', 'FILTERS']) {
  if (!html.includes(`<!-- ${block} START -->`) || !html.includes(`<!-- ${block} END -->`)) throw new Error(`Missing ${block} markers`);
}
const options = choices => Object.entries(choices).map(([value, label]) =>
  `<option value="${value}">${label.replaceAll('&','&amp;')}</option>`).join('');
const filters = `<form id="filters" role="search" aria-label="Search the entire lab" hidden>
  <label class="search-box">
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
    <input type="search" name="q" aria-label="Search all demos" placeholder="Search all ${demos.length} demos" maxlength="100" autocomplete="off" aria-controls="cards">
  </label>
  <select name="topic" aria-label="Topic" aria-controls="cards"><option value="">All topics</option>${options(topics)}</select>
  <select name="control" aria-label="Controls" aria-controls="cards"><option value="">All controls</option>${options(controls)}</select>
</form>`;
const pageCount = Math.ceil(cards.length / pageSize);
const pageFile = number => number === 1 ? 'index.html' : `page-${number}.html`;
// Link to the extensionless URLs Cloudflare Pages serves; `page-2.html` would cost a 308 redirect.
const pageUrl = number => number === 1 ? './' : `page-${number}`;
const pageHref = number => `${pageUrl(number)}#experiments`;
const generatedMarker = '<!-- GENERATED DEMO PAGE: scripts/build-demos.mjs -->';
for (let number = 1; number <= pageCount; number++) {
  const start = (number - 1) * pageSize;
  const end = Math.min(start + pageSize, cards.length);
  const url = `https://jez237.com/demos/${number === 1 ? '' : pageUrl(number)}`;
  const title = `${name}${number > 1 ? ` — Page ${number}` : ''} — Jez237`;
  const metadata = {
    '@context': 'https://schema.org',
    '@graph': [
      {'@type': 'CollectionPage', '@id': url + '#page', url, name: title,
        description: html.match(/<meta name="description" content="([^"]+)">/)[1],
        isPartOf: {'@id': 'https://jez237.com/#website'}, author: {'@id': 'https://jez237.com/#person'}, inLanguage: 'en'},
      {'@type': 'BreadcrumbList', itemListElement: [
        {'@type': 'ListItem', position: 1, name: 'Jez237', item: 'https://jez237.com/'},
        {'@type': 'ListItem', position: 2, name, item: 'https://jez237.com/demos/'}
      ]}
    ]
  };
  const navigation = position => `<nav class="pagination" aria-label="Demo pages (${position})">
  ${number > 1 ? `<a href="${pageHref(number - 1)}" rel="prev" aria-label="Previous page">←</a>` : ''}
  ${Array.from({length: pageCount}, (_, index) => index + 1).map(n => n === number ? `<span aria-current="page" aria-label="Page ${n}">${n}</span>` : `<a href="${pageHref(n)}" aria-label="Page ${n}">${n}</a>`).join('')}
  ${number < pageCount ? `<a href="${pageHref(number + 1)}" rel="next" aria-label="Next page">→</a>` : ''}</nav>`.replace(/^[ \t]+\n/gm, '');
  let output = html
    .replace(/(<link id="catalog"[^>]*href=)"[^"]+"/, `$1"catalog.json?v=${version}"`)
    .replace(/<!-- CATALOG START -->[\s\S]*?<!-- CATALOG END -->/, () => `<!-- CATALOG START -->\n${cards.slice(start, end).join('\n')}\n<!-- CATALOG END -->`)
    .replace(/<!-- FILTERS START -->[\s\S]*?<!-- FILTERS END -->/, `<!-- FILTERS START -->\n${filters}\n<!-- FILTERS END -->`)
    .replace(/(<p id="results"[^>]*>)[^<]*/, `$1Demos ${start + 1}–${end} of ${cards.length}`)
    .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
    .replace(/<script type="application\/ld\+json">.*?<\/script>/, `<script type="application/ld+json">${JSON.stringify(metadata)}</script>`)
    .replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`);
  for (const position of ['TOP', 'BOTTOM']) {
    // String.raw keeps the character class intact in the dynamic expression.
    const marker = new RegExp(String.raw`<!-- PAGINATION ${position} START -->[\s\S]*?<!-- PAGINATION ${position} END -->`);
    if (!marker.test(output)) throw new Error(`Missing ${position} pagination markers`);
    output = output.replace(marker, `<!-- PAGINATION ${position} START -->\n${navigation(position.toLowerCase())}\n<!-- PAGINATION ${position} END -->`);
  }
  writeFileSync(new URL(pageFile(number), root), number === 1 ? output : `${generatedMarker}\n${output}`);
}
// Retire only this generator's extra pages if the collection becomes smaller.
for (const name of readdirSync(root)) {
  const match = /^page-(\d+)\.html$/.exec(name);
  if (match && Number(match[1]) > pageCount && readFileSync(new URL(name, root), 'utf8').startsWith(generatedMarker)) unlinkSync(new URL(name, root));
}
console.log(`Built ${demos.length} demo cards across ${pageCount} pages (up to ${pageSize} each); local assets and links validated.`);
