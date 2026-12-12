# Iron Hound · IH / 037

An interactive, procedural interpretation of Jez’s salt-flat creature image. No model download, prerendered film, or source photo is used in the running scene. Serve the site root over HTTP; the import map shares the local Three.js r180 distribution and MIT license in ../anatomy-studio/vendor/.

- Drag to orbit; right drag or two fingers to pan. Pinch or scroll to zoom. Double-click or double-tap a moving part to track the hit in its local coordinates. Full view or Escape releases it.
- Space pauses/resumes the mechanism; camera inspection remains live. H toggles the overlay; F requests fullscreen where supported. The speaker switches on local Web Audio synthesis.
- forge.js batches pieces by geometry and material and adds wear in local space. hound.js constructs the rig, computes planted contacts and solves the legs; the hocks fold to keep the upper links within reach. Cyclic gait distance drives the translation of the yard in basin.js.
- lens.js keeps the optical camera at a stand-off while the zoom continues. The three-dimensional detail is finite. Some internal mechanisms intersect at extreme poses; this is an animated sculpture, not a mechanical CAD simulation. Desktop adds planar reflections and, with floating-point render targets, a depth-based occlusion pass. Coarse pointers and small screens omit those two passes, not creature geometry.
- The gallery image is a frame from the live renderer. To rebuild the shelf after changing its entry, run node scripts/build-demos.mjs from the repository root.
