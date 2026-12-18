# Interactive 3D Lab

The gallery at `/demos/` works as static HTML. Every page has launch links, alternate views, controls, notes, source credits and links to the other pages. The first item on each page has a larger preview on wide screens.

## Add a demo

1. Put its public build in a subfolder of `demos/` and its preview image in `demos/assets/`.
2. Add an entry to `catalog.json`, following the existing fields. Use a unique ID and a GitHub source URL. Order the entries as they should appear in the gallery.
3. Use `topics` to list one or more of `aquariums`, `engineering`, `films`, `nature`, `places` and `simulations`. The category "Interactive film" already adds the films topic.
4. Use `controls` to list supported inputs from `touch`, `keyboard` and `gamepad`. The gallery also picks up input hints such as “Mouse & touch” from the existing facts and notes. Check the actual controls before adding a label. Touch support describes the controls and makes no promise about performance on a phone.
5. An optional `summary` introduces a longer description. The full text remains under Details & controls. Put any warning that must appear before launch in `notice`.
6. From the repository root, run `node scripts/build-demos.mjs`. It checks local demo pages, alternate views, previews and filters. Commit the catalog, generated `index.html` and `page-*.html`, and new demo assets together.

## Search and layout

`index.html` is the page template. Leave its generation markers in place. The builder and browser share one card renderer in `assets/gallery.mjs`. Search runs locally over the full catalog, including when opened from a later page. For example, `?q=reef&topic=aquariums&control=touch` finds touch-enabled reef demos. Clearing filters restores the original page. The shared menu comes from `../assets/side-menu.js`.

## Filtration collection

Keep aquarium/pond filter demos inside the single Aquarium Filtration collection. Add their metadata to `aquarium-filtration/catalog.json`, not this directory's main catalog. `build-demos.mjs` builds that sub-gallery first. See `aquarium-filtration/README.md` for the user instruction and workflow. Existing filter URLs are preserved.
