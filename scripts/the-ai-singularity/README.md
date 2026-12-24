# The AI Singularity
A wordless, real-time 3D film: the only words are road signs. Live at https://jez237.com/demos/the-ai-singularity/

    npm install
    npm run build     # writes film.js and the page into demos/the-ai-singularity; art and sound already live there in assets/

`src/film.js` is the clock: `evaluate(T)` sets the whole world from one number. `eras.js` chapters 0-3, `town.js` 4 and 11, `garage.js` 5, `film.js` and `sky.js` 6-7, `reveal.js` and `sights.js` 8, `roads.js` 9, `space.js` 10, `drive.js` the free drive. `warp.json` holds the pace. `sound.js` holds the mix. `bench.js`, `ward.js`, `street.js` and `cabin.js` load sets modelled in Blender with baked light; `people/` is the posing engine and `crowd.js` directs it; `cloudsea.js` is the cloud under the cliff. `tools/bake` made all of these. Facts: `SOURCES.md`.
