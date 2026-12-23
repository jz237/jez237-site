# The Clockwork Garden: source of the first version

This version was taken off the site on 2026-12-23, when the film and the free
flight took over `demos/clockwork-garden/`. The published files this tree links
to (the build, scans, fonts and the long README) are in Git history: the last
commit that has them is `48a31d680a`. Do not run `bundle.mjs --publish`: it
would overwrite the new page. What follows describes it as it was.

The editable source of `demos/clockwork-garden/` (the page that is published).
What the piece is, how each part is made, its controls and its credits are in
`demos/clockwork-garden/README.md`.

This tree was recovered on 2026-12-18 from the source map published with the
build (`garden.SELV7B5D.js.map`, which embeds every module), because the
original project folder was not on this machine. It holds `src/` and the parts
of `vendor/three` (r185, MIT) that the build uses. The original project's review
and measurement tools (`shoot`, `sweep`, `perfgate`, `filmidentity`,
`overlapcheck` and the rest named in the demo's README) were not in the source
map and are not here; `tools/` has only what building needs, rewritten:

| Tool | What it does |
|---|---|
| `setup.mjs` | once after cloning: links `assets/` to the demo's and copies its stylesheet, so this folder can be served as the page |
| `cachebust.mjs` | stamps every module and the stylesheet with a content hash in `index.html` (the planting's bake is keyed on these) |
| `bake-receive.mjs` | saves the planting the page grows as `assets/nearfield-{high,low}.bin.gz` (the steps are at the top of the file) |
| `bundle.mjs` | writes `dist/` (one minified script and its source map); `--publish` copies it over `demos/clockwork-garden/` |

`src/explore/weather.js` was not in the source map (it has no code of its own);
it was written again as the re-export its one importer needs.

## Working on it

```
npm install            # esbuild
node tools/setup.mjs
python -m http.server 8793      # then open http://localhost:8793/
```

`?mode=fly|follow|film`, `?tod=0..1`, `?quality=low|med|high` and the other
parameters are listed at the top of `src/main.js`. `window.__cg.exploreView({ pos,
target, fov, tod, clock })` holds the camera on a fixed view for comparing stills.

## Publishing

```
node tools/cachebust.mjs
# if anything under src/world, geometry, core, creatures or materials changed
# (or the explore modules listed in src/explore/nearfield.js): bake both tiers,
# as the top of tools/bake-receive.mjs describes
node tools/bundle.mjs --publish
```

Then commit `demos/clockwork-garden/` with this folder and push. A stale bake
is not an error (the page grows the planting itself), but it takes about ten
seconds on a desktop and over a minute on a phone.
