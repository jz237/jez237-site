# Model S Studio

An independent interactive study of the Tesla Model S Plaid, published in the Jez237 Website Demos collection.

- [Live studio](https://jez237.com/demos/model-s-studio/)
- [GitHub Pages mirror](https://jz237.github.io/jez237-site/demos/model-s-studio/)
- [Demo collection](https://jez237.com/demos/)

## Explore the car

The exterior viewer opens in **Inspect**. Drag to orbit, pinch or scroll to zoom and right-drag to pan. Select a surface, numbered pin or component in the grouped search results. Try everyday terms such as *seat*, *hood*, *door* and *windshield*. **Isolate piece**, **Show in place** and **X-ray** help locate parts inside the car. The slider and **Explode model** separate 308 visual pieces. **Play sequence** separates, holds and reassembles them.

- **E** toggles separation. **R** resets the current mode. Escape clears the selection.
- [Parts board](https://jez237.com/demos/model-s-studio/?view=parts) gives every piece its own cell and scale. Drag to pan, scroll or pinch to zoom, and select a tile to inspect a piece. **Fit every part** restores the complete board.
- [Battery anatomy](https://jez237.com/demos/model-s-studio/?view=battery) isolates the eleven teaching-model layers.
- Studio, Showroom, Sunset and Night lighting combine with six paint finishes. The phone control panel collapses to leave room for the car.

## Operate and explore the interior

[Operate](https://jez237.com/demos/model-s-studio/?view=operate) controls four doors, the hood, rear hatch, mirrors, individual windows, yoke, front wheels, front seats, lighting, charge port and connector. The moving left front door mirrors the separable right-hand geometry because the artist's left shell includes its surround. The inspection model keeps all 297 source groups intact.

[The cockpit](https://jez237.com/demos/model-s-studio/cockpit) has eight viewpoints, a procedural mountain road, day and night lighting, and three cached mirror views. Try the 3D touchscreen or open its larger keyboard-accessible version. Phone controls reflow vertically. Navigation, climate, charging and vehicle settings are independent simulations with fictional map data and readings. There is no connection to a real car or Tesla firmware.

The exterior and interior share the simulated vehicle via `model-s-studio.vehicle.v1` in local storage. Other tabs receive storage events. An absolute start time advances the sample battery even when a tab is hidden. **Reset vehicle** restores the factory demo settings. If storage is unavailable the controls still work within the page. Tour frames use temporary state.

## Engineering systems

Open [Systems](https://jez237.com/demos/model-s-studio/?system=drive) and switch between `drive`, `regen`, `charge`, `cooling`, `suspension` and `airflow` using the buttons or the `?system=` query parameter. Motion can be paused, stepped by a quarter second or played from 0.25× to 2×. Reduced motion starts paused. Select one wheel or all four in Suspension.

The drive units, energy paths, coolant loop, suspension travel and air streams are educational schematics. The [operating guide](https://jez237.com/demos/model-s-studio/manual#systems) describes their limits and links to primary references.

## Infographic

The [Model S infographic](https://jez237.com/demos/model-s-studio/infographic) combines exploded anatomy, schematic battery layers, the driver’s seat and the simulated display. Its page provides a full-size view, PNG download, print layout and accessible text description, and is linked from the studio, cockpit and manual. The public asset is `assets/model-s-infographic-v1.png` (1024 × 1536). It was generated with the built-in image tool from studio captures; the prompt is preserved in `../../scripts/model-s-studio/infographic-prompt.txt`. This is an illustrated overview, not manufacturer CAD.

## Run locally

From the repository root, run `node scripts/model-s-studio/serve.mjs`, then open `http://127.0.0.1:8768/demos/model-s-studio/`. This local preview handles extensionless routes and MP3 seeking. WebGL 2 is required. No build step or service keys are required. Three.js 0.180.0, its loader, orbit controls and Meshopt decoder are vendored with the Three.js license. Fonts are self-hosted.

## Model and attribution

This work is based on [Tesla Model S Plaid 2021](https://sketchfab.com/3d-models/tesla-model-s-plaid-2021-481866a0b23143b18e8e4e7f642cee53) by [3D Hawk](https://sketchfab.com/lachie.mullard), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See `ASSET-LICENSE.txt`. The original downloadable glTF and attribution are also preserved in [this public asset mirror](https://github.com/MananGandhi1810/FooBar-Electric-Vehicle-CyberCypher-Hackathon/tree/master/assets/car_3d_models/tesla_model_s_plaid_2021).

Modifications: normalized transforms and dimensions, reconstructed connected surfaces across material chunks, grouped small islands with nearby surfaces, optimized and compressed geometry, adjusted materials, and added paint customization and interactive explosion. The GLB is approximately 3.5 MB, with geometry simplification disabled to retain source detail. The 297 pieces are visual geometry groups, not verified Tesla service parts. Component names are descriptive interpretations of the artist geometry. Eleven separately labeled schematic battery pieces supplement the 297 artist surfaces. Their internal arrangement is illustrative, not verified Tesla geometry. The separate systems study adds illustrative motors and paths without altering this count. Source model title supplies the year; this is not manufacturer CAD.

The interaction concept was inspired by [ashemag/model-x-studio](https://github.com/ashemag/model-x-studio). This implementation is independently authored and does not reuse its code or Model X asset. Tesla names identify the depicted vehicle; this is an independent, unaffiliated study.

## Rebuild the asset

See `../../scripts/model-s-studio/README.md` for the reproducible geometry preparation and browser validation tools. The original source asset is not duplicated in this repository.

## Guided tour and interior details

[The guided tour](https://jez237.com/demos/model-s-studio/tour) has 16 ten-second stops. The parent loads one 3D scene at a time, synchronizes camera and mechanism positions with playback, and pauses on scene input or tab changes. Each stop can be shared with `?stop=`, for example `tour?stop=battery`. The last stop opens a live touchscreen. Reduced-motion visitors get still shots with captions.

The optional English narration was produced with OpenAI Sound, edited and normalized to the same chapter timings as the captions, and encoded as a 160-second mono MP3. It loads only on request. If unavailable, the player continues with captions. The four close-ups also have direct links through `cockpit?view=seats`, `door`, `pedals` and `console`.

## Interior finish pass

The cockpit refines 103 source surfaces with physically based upholstery, carpet, fabric, brushed metal and trim materials. Small procedural textures need no external image downloads. Seat normals are smoothed across compatible shared positions while preserving creases; 584 surface-following thread dashes and 15 pedal grip strips add close-up detail. These are illustrative finish details on the artist model. A cached 1024px cabin shadow map supplies depth, and the screen adds subtle light at night. These cabin details do not increase the count of selectable pieces.

The cockpit yoke is independently rebuilt with a smooth swept grip, beveled center pad and spokes, metallic edging, and ribbed scroll wheels. Its silhouette and control placement reference [Tesla’s Model S steering-yoke illustration](https://www.tesla.com/ownersmanual/models/en_us/GUID-DEB259CC-ABAC-4BFC-8D10-B7B1BBCFCB1F.html). The replacement is confined to the cockpit; it remains a visual approximation rather than manufacturer CAD.
