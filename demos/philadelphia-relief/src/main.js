import { wireWindowCollapse } from './window-collapse.js?v=philly-2026092205';
import { createBathymetry } from './bathymetry.js?v=philly-2026092201';
import { wireSavedViews } from './saved-views.js?v=philly-2026092121';
import { frameDelay, createFrameScheduler } from './render-policy.js?v=philly-2026092121';
import { preferLightweight, districtAssets } from './startup-policy.js?v=philly-2026092121';
import { updateImageryCredit, wireFieldNotes, wireMapChrome, timelineSeek, captureName, mapShortcutAllowed }
  from './experience.js?v=philly-2026092121';
import { wireNavigation, awayFromPreset } from './navigation.js?v=philly-2026092121';
import { wireLooks } from './looks.js?v=philly-2026092121';
import { createDiorama, dioramaAmount, displayExaggeration } from './diorama.js?v=philly-2026092122';
import { createOrientation } from './orientation.js?v=philly-2026092122';
import { createPhotographic } from './photographic.js?v=philly-2026092201';
import { createMapLifecycle } from './map-lifecycle.js?v=philly-2026101001';
import { createWaterMask } from './water-mask.js?v=philly-2026101001';
import { wireRegionalViews } from './regional-views.js?v=philly-2026092204';
import { createCameraLayer } from './camera-layer.js?v=philly-2026092204';
import { createAircraftLayer } from './aircraft-layer.js?v=philly-2026092204';
import { createMapLayers } from './map-layers.js?v=philly-2026092121';
/**
 * Philadelphia Relief — application entry point.
 *
 * Terrain, imagery and overlays download together. Geometry construction waits
 * for the decoded DEM so every layer can be placed on the factual ground.
 * Anything that fails to arrive is reported and switched off rather than
 * allowed to blank the screen.
 */

import * as THREE from '../vendor/three.module.min.js?v=philly-2026092113';

import { createStore } from './state.js?v=philly-2026092121';
import { CAMERA, CONTROLS } from './schema.js?v=philly-2026092121';
import { effectiveLight } from './solar.js?v=philly-2026092121';
import { getEra, eraRules, landmarkInEra } from './eras.js?v=philly-2026092121';
import {
  createProjection, createElevationSampler, metersPerPixel, equivalentZoom,
  scaleBar, compassPoint, formatLatLon, easeInOutCubic, lerp, lerpAngle,
} from './geo.js?v=philly-2026092121';
import { PRESETS, HOME_PRESET, getPreset, presetPatch } from './presets.js?v=philly-2026092121';
import {
  TOURS, DEFAULT_TOUR, getTour, tourDuration, tourShotStart, tourFrame,
} from './tours.js?v=philly-2026092121';
import {
  resolveViewHash, buildShareUrl, cleanViewName,
} from './urlstate.js?v=philly-2026092121';
import {
  ASSETS, MODE, assess, webglFailure, syntheticGrid,
} from './degraded.js?v=philly-2026092121';
import {
  prepareHeightmap, prepareMacroGrid, createTerrain, warpForDistance, fogDensityFor,
} from './terrain.js?v=philly-2026092201';
import { createNeighborhood } from './neighborhood.js?v=philly-2026092121';
import { createImageryTiles } from './imagery-tiles.js?v=philly-2026092201';
import { createSky, sunDirection } from './sky.js?v=philly-2026092121';
import { createPostFX } from './postfx.js?v=philly-2026092121';
import { createCityLighting } from './city-lighting.js?v=philly-2026100901';
import { createCameraRig } from './camera.js?v=philly-2026092121';
import { createLabelLayer, buildLabelCandidates } from './labels.js?v=philly-2026092122';
import { createStructures } from './structures.js?v=philly-2026092121';
import { createCityStreets } from './city-streets.js?v=philly-2026100901';
import { streetStatus } from './street-policy.js?v=philly-2026101501';
import {
  TIER_PLAN, shouldActivateZone, distanceToBox, tierAssetPath,
} from './structures-data.js?v=philly-2026092121';
import { createAdaptiveQuality, resolveQuality } from './adaptive.js?v=philly-2026092121';
import {
  decodeFlood, floodSelection, floodLegend, FEMA_STYLE, SLR_STYLE,
} from './flood.js?v=philly-2026092121';
import { buildLandmarkModels } from './landmark-models.js?v=philly-2026092121';
import { detailedLandmarks } from './landmark-detail.js?v=philly-2026100901';
import {
  groupLines, collectRings, buildLineMesh, buildAreaMesh, setVec3,
} from './vectors.js?v=philly-2026092201';
import {
  buildControls, buildLayerToggles, buildPresets, buildQuickJumps,
  createSearch, buildSearchIndex, createDialogs, createCard, applyThemeChrome, toast,
  enumLabel, setValueNote, renderFloodLegend, renderEraBanner,
} from './ui.js?v=philly-2026092204';
import { getTheme } from './themes.js?v=philly-2026092121';

const LIGHT_BOUNDS = { altMin: CONTROLS.sunAltitude.min, altMax: CONTROLS.sunAltitude.max };

const $ = (id) => document.getElementById(id);
const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const ONBOARD_KEY = 'philly3d.seen.v1';

const dom = {
  canvas: $('canvas'), stage: $('stage'), labelHost: $('labelHost'),
  loading: $('loading'), loadingBar: $('loadingBar'), loadingMessage: $('loadingMessage'),
  degraded: $('degraded'), degradedTitle: $('degradedTitle'),
  degradedMessage: $('degradedMessage'), degradedClose: $('degradedClose'),
  studio: $('studio'), studioBody: $('studioBody'), studioToggle: $('studioToggle'),
  studioGroups: $('studioGroups'), layerToggles: $('layerToggles'),
  shots: $('shots'), shotsToggle: $('shotsToggle'),
  presetList: $('presetList'), quickJumps: $('quickJumps'),
  outPreset: $('outPreset'), outBlurb: $('outBlurb'), outCoords: $('outCoords'),
  outElev: $('outElev'), outBearing: $('outBearing'), outPitch: $('outPitch'),
  outZoom: $('outZoom'), outFps: $('outFps'),
  scaleLine: $('scaleLine'), scaleLabel: $('scaleLabel'),
  btnPlay: $('btnPlay'), playIcon: $('playIcon'), timelineTrack: $('timelineTrack'),
  timelineFill: $('timelineFill'), timelineShots: $('timelineShots'),
  timelineTime: $('timelineTime'),
  searchInput: $('searchInput'), searchResults: $('searchResults'),
  onboarding: $('onboarding'), obStart: $('obStart'), obTour: $('obTour'),
  compareBar: $('compareBar'), compareSlider: $('compareSlider'),
  compareDivider: $('compareDivider'), compareLeft: $('compareLeft'),
  compareRight: $('compareRight'), compareClose: $('compareClose'),
};

// ---------------------------------------------------------------------------
// Asset loading
// ---------------------------------------------------------------------------

function setProgress(fraction, message) {
  if (dom.loadingBar) dom.loadingBar.style.width = `${Math.round(fraction * 100)}%`;
  if (message && dom.loadingMessage) dom.loadingMessage.textContent = message;
}

async function fetchJson(path) {
  const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 60000);
  try {
    const response = await fetch(path, { cache: 'default', signal: controller.signal });
    if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
    return await response.json();
  } finally { clearTimeout(timer); }
}

function loadImage(path) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const timer = setTimeout(() => { img.src = ''; reject(new Error(`${path}: image timeout`)); }, 60000);
    img.decoding = 'async';
    img.onload = () => { clearTimeout(timer); resolve(img); };
    img.onerror = () => { clearTimeout(timer); reject(new Error(`${path}: failed to decode`)); };
    img.src = path;
  });
}

/** Pull the packed heightmap through a canvas to get at its bytes. */
function readImagePixels(img) {
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d', { willReadFrequently: true, colorSpace: 'srgb' });
  if (!ctx) throw new Error('2D canvas unavailable for heightmap decode');
  ctx.drawImage(img, 0, 0);
  return ctx.getImageData(0, 0, canvas.width, canvas.height);
}

async function loadEverything() {
  const results = {};
  const data = {};

  // Start independent resources together instead of serializing their network
  // round trips behind the DEM decode. Each promise handles its own failure.
  const settled = promise => promise.then(value => ({ value }), error => ({ error }));
  const metadata = settled(fetchJson('data/terrain.json'));
  const heightImage = settled(loadImage('data/heightmap.webp'));
  // The real elevation and vectors become usable while the full aerial finishes.
  data.imageryPending = settled(loadImage(ASSETS.find(a => a.id === 'imagery').path));
  results.imagery = true; // Pending is not a failure; report a later error separately.
  const overlays = ASSETS.filter(a => !a.required && !a.supplemental && a.id !== 'imagery');
  const overlayLoad = Promise.all(overlays.map(async asset => {
    try {
      let value = asset.kind === 'image' ? await loadImage(asset.path) : await fetchJson(asset.path);
      if (asset.id === 'structures') {
        const bridges = await optionalJson(`data/structures/${value.bridgesFile || 'bridges.json'}`);
        value = { manifest: value, tierBuffers: new Map(), bridges: bridges || { bridges: [] } };
      }
      return { asset, value };
    } catch (error) {
      console.warn(`[philly-relief] ${asset.id} unavailable:`, error.message);
      return { asset, value: null };
    }
  }));
  const landmarks = Promise.all([
    optionalJson('data/landmark-models.json?v=skyline3'),
    optionalJson('data/landmark-cards.json?v=skyline3')]);

  setProgress(0.05, 'Reading elevation model…');
  try {
    const loaded = await metadata;
    if (loaded.error) throw loaded.error;
    data.terrain = loaded.value;
    results.terrain = true;
  } catch (error) {
    console.warn('[philly-relief] terrain metadata unavailable:', error.message);
    results.terrain = false;
  }

  if (results.terrain) {
    setProgress(0.18, 'Downloading terrain…');
    try {
      const loaded = await heightImage;
      if (loaded.error) throw loaded.error;
      const img = loaded.value;
      setProgress(0.48, 'Decoding elevation…');
      const pixels = readImagePixels(img);
      if (pixels.width !== data.terrain.width || pixels.height !== data.terrain.height) {
        throw new Error(`heightmap is ${pixels.width}x${pixels.height}, `
          + `expected ${data.terrain.width}x${data.terrain.height}`);
      }
      const decoded = await prepareHeightmap(pixels, data.terrain);
      if (decoded.probeFailures.length) {
        // Integrity probes exist precisely so this can never pass silently.
        console.warn('[philly-relief] heightmap integrity probes failed:',
          decoded.probeFailures);
      }
      data.grid = decoded.grid;
      results.heightmap = true;
    } catch (error) {
      console.warn('[philly-relief] heightmap unavailable:', error.message);
      results.heightmap = false;
    }
  } else {
    results.heightmap = false;
  }

  setProgress(0.62, 'Loading map layers…');
  const loaded = await overlayLoad;
  for (const { asset, value } of loaded) {
    results[asset.id] = value !== null;
    data[asset.id] = value;
  }

  // Schematic landmark models and their information cards are enhancements:
  // without them the map still draws every footprint and label.
  [data.landmarkModels, data.landmarkCards] = await landmarks;

  setProgress(0.82, 'Building the scene…');
  return { results, data };
}

async function optionalJson(path) {
  try {
    return await fetchJson(path);
  } catch (error) {
    console.warn(`[philly-relief] ${path} unavailable:`, error.message);
    return null;
  }
}

async function fetchBinary(path) {
  const response = await fetch(path, { cache: 'default' });
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  return response.arrayBuffer();
}

/**
 * The structures layer is a manifest plus one binary stream per zone and
 * height tier. Only the tiers the quality mode asks for are fetched, so a
 * phone in performance mode never downloads the rowhouse fabric at all.
 * A tier that fails to arrive is skipped; the manifest failing means no layer.
 */
async function loadStructures(quality, existing = null, activeZones = null) {
  let manifest = existing?.manifest;
  if (!manifest) {
    try {
      manifest = await fetchJson('data/structures/buildings.json');
    } catch (error) {
      console.warn('[philly-relief] structures manifest unavailable:', error.message);
      return null;
    }
  }
  const want = new Set(TIER_PLAN[quality] || TIER_PLAN.balanced);
  const tierBuffers = existing?.tierBuffers || new Map();
  const jobs = [];
  for (const zone of manifest.zones || []) {
    // Suburban zones are lazy: fetched once the camera approaches them.
    if (zone.lazy && !(activeZones && activeZones.has(zone.id))) continue;
    for (const tier of zone.tiers || []) {
      if (!want.has(tier.tier) || tierBuffers.has(tier.file)) continue;
      jobs.push((async () => {
        try {
          tierBuffers.set(tier.file, await fetchBinary(tierAssetPath(tier.file, manifest.format)));
        } catch (error) {
          console.warn(`[philly-relief] structures tier ${tier.file} unavailable:`,
            error.message);
        }
      })());
    }
  }
  await Promise.all(jobs);

  let bridges = existing?.bridges ?? null;
  if (bridges === null) {
    try {
      bridges = await fetchJson(`data/structures/${manifest.bridgesFile || 'bridges.json'}`);
    } catch (error) {
      console.warn('[philly-relief] bridges unavailable:', error.message);
      bridges = { bridges: [] };
    }
  }
  return { manifest, tierBuffers, bridges };
}

// ---------------------------------------------------------------------------
// Boot
// ---------------------------------------------------------------------------

async function boot() {
  const { results, data } = await loadEverything();
  const status = assess(results);

  // Fall back to a synthetic surface only when the real one is unreachable.
  let meta = data.terrain;
  let grid = data.grid;
  if (status.mode === MODE.FALLBACK) {
    meta = fallbackMeta();
    grid = syntheticGrid(meta.width, meta.height);
  }

  const projection = createProjection(meta);
  const sampleElevation = createElevationSampler(grid, meta.width, meta.height, projection);

  function readLocationView(hash) {
    let saved;
    try { saved = localStorage.getItem('philly3d.lightweight'); } catch { /* private browsing */ }
    return resolveViewHash(hash, { disabledLayers: status.disableLayers, lightweight: Number(
      preferLightweight({ memory: navigator.deviceMemory, cores: navigator.hardwareConcurrency, saved })) });
  }
  const initial = readLocationView(window.location.hash) ?? readLocationView('');
  const store = createStore(initial.state);
  let sceneDisposed = false, firstFrameAt = 0;

  const renderer = createRenderer();
  if (!renderer) {
    showBanner(webglFailure('unsupported'));
    finishLoading();
    return;
  }

  // Quality: the setting is a manual level or "auto", which hands the
  // effective level to the adaptive controller; everything that costs
  // (terrain mesh, structure tiers, pixel ratio) follows the effective level.
  let effectiveQuality = store.value('lightweight') ? 'performance'
    : resolveQuality(store.value('quality'), null);
  let adaptive = !store.value('lightweight') && store.value('quality') === 'auto'
    ? createAdaptiveQuality({ start: effectiveQuality }) : null;

  const scene = new THREE.Scene();
  const cityLighting = createCityLighting(THREE, renderer);
  const streetLife = createCityStreets(THREE,{scene,projection,sampleElevation,
    lighting:cityLighting,onReady:()=>wake()});
  const sky = createSky(THREE);
  scene.add(sky.mesh);

  const macro = await prepareMacroGrid(grid, meta.width, meta.height, 256);
  let terrain = createTerrain(THREE, {
    meta, grid, macro, imagery: data.imagery, cityImagery: data.cityImagery,
    reefImagery: data.reefImagery, quality: effectiveQuality, lighting: cityLighting,
  });
  scene.add(terrain.mesh);
  const diorama = createDiorama(THREE, { terrain, projection, sampleElevation,
    woodland: data.woodland, onReady: () => wake() });
  scene.add(diorama.group);

  const imageryDetail = createImageryTiles(THREE, {
    terrain,
    region: projection.bounds,
    projection: meta.projection,
    sceneProjection: projection,
    elevation: meta.elevation,
    onTile: (cell, image) => diorama.addTile(cell, image),
    onTileRemoved: key => diorama.dropTile(key),
    maxAnisotropy: renderer.capabilities.getMaxAnisotropy(),
    reducedMotion: REDUCED_MOTION,
    onStatus(detail) {
      const credit = $('imageryCredit');
      if (!credit) return;
      if (($('archiveYear')?.value || 'off') === 'off') updateImageryCredit(credit,detail);
      setValueNote('imageryDetail', detail.state === 'active'
        ? `${detail.resolutionM.toFixed(2)} m sampling` : '');
    },
  });

  scene.add(imageryDetail.group);

  const overlayRoot = new THREE.Group();
  overlayRoot.name = 'overlays';
  scene.add(overlayRoot);
  const overlays = buildOverlays(data, { projection, sampleElevation }, overlayRoot);
  const waterEntry=overlays.areas.find(entry=>entry.kind==='water');
  let wakeWater=()=>{};
  const waterSurface=waterEntry?createWaterMask(THREE,{entries:collectRings(data.water),projection,
    source:waterEntry.material.uniforms,onReady:()=>wakeWater()}):null;
  if(waterSurface){
    Object.assign(terrain.uniforms,waterSurface.uniforms);
    for(const entry of overlays.lines)if(entry.material.defines.WATER_LINE){
      Object.assign(entry.material.uniforms,waterSurface.uniforms);
    }
  }

  // Flood hazard data is fetched the first time its layer is switched on:
  // FEMA zones and NOAA sea-level scenarios are each a packed binary plus a
  // manifest, decoded into draped area meshes that join the overlay set.
  const flood = { manifests: {}, entries: {}, pending: {}, announced: new Set() };
  const FLOOD_FILES = { fema: 'fema-nfhl', slr: 'noaa-slr' };
  const FLOOD_NOTES = {
    fema: 'FEMA flood zones: a simplified National Flood Hazard Layer, not for insurance or '
      + 'permitting decisions',
    slr: 'NOAA sea-level scenarios show the scale of potential flooding, not exact locations',
  };
  function ensureFlood(source) {
    if (flood.entries[source]) return Promise.resolve();
    if (flood.pending[source]) return flood.pending[source];
    flood.pending[source] = (async () => {
      try {
        const [manifest, buffer] = await Promise.all([
          fetchJson(`data/flood/${FLOOD_FILES[source]}.json`),
          fetchBinary(`data/flood/${FLOOD_FILES[source]}.bin`),
        ]);
        const decoded = decodeFlood(buffer);
        const entries = [];
        for (const [cls, polys] of decoded.classes) {
          const name = manifest.classes[cls];
          const style = source === 'fema' ? FEMA_STYLE[name] : SLR_STYLE;
          if (!style) continue;
          const entry = buildAreaMesh(THREE, polys.map((poly) => poly.ring),
            { projection, sampleElevation }, {
              kind: 'flood', color: style.color, opacity: style.opacity, renderOrder: 8,
              name: `flood-${source}-${name}`,
            });
          if (!entry) continue;
          entry.layer = 'flood';
          entry.kind = 'flood';
          entry.floodKey = `${source}:${name}`;
          entry.polygons = polys.length;
          entry.mesh.visible = false;
          overlayRoot.add(entry.mesh);
          overlays.areas.push(entry);
          overlays.all.push(entry);
          entries.push(entry);
        }
        flood.manifests[source] = manifest;
        flood.entries[source] = entries;
        recolorOverlays(overlays, getTheme(store.value('theme')));
      } catch (error) {
        console.warn(`[philly-relief] flood data ${source} unavailable:`, error.message);
        flood.manifests[source] = null;
        flood.entries[source] = [];
      } finally {
        delete flood.pending[source];
        adaptive?.disturb();
        applyState(store.get(), { terrain, sky, overlays, structures, postfx, ui, flood, force: true });
      }
    })();
    return flood.pending[source];
  }

  let structures = null;
  if (data.structures) {
    structures = createStructures(THREE, {
      manifest: data.structures.manifest,
      tierBuffers: data.structures.tierBuffers,
      bridgesDoc: data.structures.bridges,
      landmarkModels: packLandmarkModels(data, projection, sampleElevation),
      projection,
      sampleElevation,
      quality: effectiveQuality,
      lighting: cityLighting,
    });
    scene.add(structures.group);
    scene.add(structures.inspectionGroup);
    fillStructureFacts(data.structures.manifest, structures);
  }

  const postfx = createPostFX(THREE, renderer);

  const rig = createCameraRig(THREE, {
    store,
    // The stage holds the canvas and the label layer, so gestures that start
    // on a label (dense over the skyline) still drive the camera.
    dom: dom.stage,
    projection,
    sampleElevation,
    getExaggeration: distance => displayExaggeration(store.get(), distance),
    onInteract: () => motion.interrupt(),
  });

  const labels = createLabelLayer(THREE, {
    container: dom.labelHost,
    projection,
    sampleElevation,
    onSelect: (item) => {
      motion.flyTo({ lon: item.lon, lat: item.lat }, { label: item.name });
      if (item.kind === 'landmark') ui.openCard(item.name);
    },
  });
  const landmarksForEra = (era) => (data.landmarks ? {
    ...data.landmarks,
    landmarks: (data.landmarks.landmarks || []).filter((l) => landmarkInEra(l, era)),
  } : data.landmarks);
  let labelDataRevision = 0;
  let neighborhoodNames = [];
  let streetNames = [];
  const refreshLabels = () => { labelDataRevision++; labels.setCandidates([
    ...buildLabelCandidates(data.places, landmarksForEra(store.value('era'))),
    ...(store.value('era') === 'present' ? [...streetNames, ...neighborhoodNames] : []),
  ]); };
  refreshLabels();
  let streetNamesRequested = false;
  function ensureStreetNames() {
    if (streetNamesRequested) return;
    streetNamesRequested = true;
    fetchJson('data/street-labels.json').then(doc => {
      streetNames = doc.labels; refreshLabels();
    }).catch(() => {});
  }
  const neighborhood = createNeighborhood({
    onData(doc, names) {
      neighborhoodNames = names;
      structures?.setLocalDetail(doc);
      diorama.setLocalDetail(doc);
      refreshLabels();
    },
  });
  store.subscribe((state, changed) => {
    if (changed.has('era')) {
      refreshLabels();
    }
  });

  const motion = createMotion(store, projection);
  const streetMotion=$('streetMotion'),streetMessage=$('streetStatus');
  streetMotion.value=store.value('streetMotion');
  streetMotion.onchange=()=>store.set({streetMotion:streetMotion.value,
    ...(streetMotion.value==='on'&&store.value('animationSpeed')===0?{animationSpeed:1}:{})},
  {source:'traffic-motion'});
  store.subscribe((state, changed) => {
    if (changed.has('streetMotion')) streetMotion.value = state.streetMotion;
  });
  $('showTraffic').onclick=()=>{
    explore?.close();cityFeatures?.close();bathymetry?.disable();
    store.set({era:'present',compareMode:'off',lightweight:0,
      streetLife:1,streetMotion:'on',animationSpeed:1,exaggeration:1,fov:42,
      layers:{structures:true,terrain:true,imagery:true,flood:false,contours:false}},
    {source:'show-traffic'});
    motion.flyTo({lon:-75.164,lat:39.9502,camDist:350,camPitch:35,camBearing:0},
      {label:'Center City moving traffic'});
  };
  const ui = wireInterface({ store, motion, data, projection, rig, structures,
    readLocationView, initialName: initial.name, closeTemporaryViews });
  const disposeNotes=wireFieldNotes($('toggleNotes'));
  const disposeLooks = wireLooks($('lookChoices'), store, () => motion.stop());
  const orientation = createOrientation({ host: $('orientation'), projection,
    water: data.water, landmarks:data.landmarks,
    onVisit: id => ui.visitPreset(id), onNavigate: target => motion.flyTo(target) });
  const navigation=wireNavigation($('mapNavigation'),rig,motion);
  const disposeMapChrome = wireMapChrome();
  const lightweightToggle = $('lightweightMode');
  lightweightToggle.checked = !!store.value('lightweight');
  lightweightToggle.onchange = () => store.set({ lightweight: Number(lightweightToggle.checked) },
    { source: 'lighter-graphics' });
  store.subscribe((state, changed) => {
    if (!changed.has('lightweight')) return;
    lightweightToggle.checked = !!state.lightweight;
    if (state.lightweight) $('powerSaving').checked = true;
    if (state.lastChangeSource === 'hash') return;
    try { localStorage.setItem('philly3d.lightweight', state.lightweight ? 'on' : 'off'); }
    catch { /* private browsing */ }
  });
  const disposeRegionalViews = wireRegionalViews({ getPose: () => rig.pose(), motion });
  let bathymetry, cityFeatures, cityFeaturesPromise;
  const photographic = createPhotographic({ stage: dom.stage, store, sampleElevation,
    isOverlayActive: () => mapLayers.reliefOnly || bathymetry?.active || cityFeatures?.active,
    landmarks: data.landmarks, onSelect: place => {
      if (mapLayers.propertyMode) return;
      motion.flyTo({ lon: place.lon, lat: place.lat }, { label: place.n });
      ui.openCard(place.n);
    } });
  const cameraLayer = createCameraLayer(THREE, { stage: dom.stage, projection,
    sampleElevation, photographic, motion });
  const aircraftLayer = createAircraftLayer(THREE, { stage: dom.stage, scene, projection,
    sampleElevation, photographic, store, motion });
  let discovery, discoveryTask;
  async function discover(kind, item) {
    try {
      discoveryTask ??= import('./discovery.js?v=philly-2027010101');
      const module = await discoveryTask;
      if (sceneDisposed) return;
      discovery ??= module.createDiscovery({ getPose: () => rig.pose(), motion, mapLayers, cameraLayer,
        landmarks: data.landmarks?.landmarks || [], places: data.places?.features || [],
        openPlace: name => ui.openCard(name), closeTemporaryViews, toast });
      discovery.open(kind, item);
    } catch (error) {
      discoveryTask = null;
      console.warn('Explorer unavailable', error.message);
      toast('Could not open explorer. Try again.');
    }
  }
  const mapLayers = createMapLayers(THREE, { scene, stage: dom.stage, projection, sampleElevation,
    discover, closeDiscovery: () => discovery?.close(),
    photographic, landmarks: data.landmarks, motion, getPose: () => rig.pose(), camera: rig.camera,
    onLandmark: name => ui.openCard(name), invalidate: () => wake(),
    onArchive: () => { cityFeatures?.close(); bathymetry?.disable();
      store.set({ era: 'present', compareMode: 'off', layers: { imagery: true } },
        { source: 'archive-comparison' }); } });
  bathymetry = createBathymetry(THREE, { terrain, projection, store, motion,
    water: overlays.areas.filter(entry => entry.kind === 'water'),
    getPose: () => rig.pose(),
    clearArchive: () => { cityFeatures?.close(); mapLayers.clearArchive(); }, invalidate: () => wake() });

  const disposeWindows = wireWindowCollapse();
  for (const button of document.querySelectorAll('[data-discover]')) {
    button.onclick = () => discover(button.dataset.discover);
  }
  $('workToggle').onchange = () => discover('work');
  if ($('workToggle').checked) void discover('work');
  function sharedTour() {
    const text = new URLSearchParams(location.hash.slice(1)).get('itinerary');
    if (text) void discover('shared', text);
  }
  sharedTour();
  window.addEventListener('hashchange', sharedTour);

  // Optional regional decoration and district photographs never hold up the map.
  // Fetch at most one supplemental asset at a time, after the first useful frame.
  const supplementalDone = new Set(), supplementalRetry = new Map();
  let supplementalBusy = false, supplementalAt = 0;
  function supplement(pose, state) {
    if (!firstFrameAt || !data.imagerySettled || performance.now() - firstFrameAt < 1500
      || supplementalBusy
      || sceneDisposed || document.hidden || performance.now() < supplementalAt) return;
    supplementalAt = performance.now() + 1000;
    const ids = districtAssets(pose, state.layers.imagery && !photographic.active);
    if (state.diorama && !state.lightweight && !photographic.active) ids.push('woodland');
    const id = ids.find(key => !supplementalDone.has(key)
      && (supplementalRetry.get(key) || 0) < Date.now());
    if (!id) return;
    const asset = ASSETS.find(item => item.id === id);
    supplementalBusy = true;
    (asset.kind === 'image' ? loadImage(asset.path) : fetchJson(asset.path)).then(value => {
      if (sceneDisposed) return;
      data[id] = value; supplementalDone.add(id);
      if (id === 'woodland') {
        if (!store.value('lightweight')) diorama.setWoodland(value);
      } else terrain.setDistrictImage(id, value);
      adaptive?.disturb(); wake();
    }).catch(() => supplementalRetry.set(id, Date.now() + 60000))
      .finally(() => { supplementalBusy = false; });
  }

  // Comparison modes bring their required counterpart into view. The choices
  // remain ordinary state, so the resulting split survives a shared URL.
  store.subscribe((state, changed) => {
    if (mapLayers.archiveActive && (state.era !== 'present'
      || state.compareMode !== 'off' || !state.layers.imagery)) mapLayers.clearArchive();
    if (!changed.has('compareMode')) return;
    if (state.compareMode === 'history' && state.era === 'present') {
      store.set({ era: 'industrial' }, { source: 'comparison' });
    } else if (state.compareMode === 'flood' && !state.layers.flood) {
      store.set({ layers: { flood: true } }, { source: 'comparison' });
    } else if (state.compareMode === 'aerial' && !state.layers.imagery) {
      store.set({ layers: { imagery: true } }, { source: 'comparison' });
    }
  });

  let explore, explorePromise, toolRequest = 0;
  function closeTemporaryViews() {
    ++toolRequest;
    explore?.close();
    if (cityFeatures?.active) cityFeatures.close(false);
    if (bathymetry.active) bathymetry.disable();
    mapLayers.clearReliefOverlays();
    aircraftLayer.stopFollow();
    $('cityFeatureLoadStatus').textContent = '';
    $('exploreStatus').textContent = '';
  }

  async function openExplore(kind) {
    cityFeatures?.close();
    $('cityFeatureLoadStatus').textContent = '';
    const request = ++toolRequest, status = $('exploreStatus');
    status.textContent = 'Opening map tools…';
    try {
      explorePromise ??= import('./explore-modes.js?v=philly-2026092205');
      const module = await explorePromise;
      if (sceneDisposed || request !== toolRequest) return;
      explore ??= module.createExploreModes(THREE, {
        stage: dom.stage, scene, sky: sky.mesh, projection, sampleElevation, photographic, store, motion,
        rig, structures, landmarks: data.landmarks, models: data.landmarkModels,
        stopAircraft: () => aircraftLayer.stopFollow(true), invalidate: () => wake(),
        getExaggeration: () => displayExaggeration(store.get()),
      });
      explore.open(kind);
      status.textContent = 'Choose an exhibit. Return to map restores your view.';
    } catch {
      explorePromise = undefined;
      if (!sceneDisposed && request === toolRequest) {
        status.textContent = 'Map tools could not load. Please try again.';
      }
    }
  }
  $('openExhibit').onclick = () => openExplore('exhibit');
  $('openModel').onclick = () => openExplore('model');

  async function openCityFeature(kind) {
    const request = ++toolRequest, status = $('cityFeatureLoadStatus');
    $('exploreStatus').textContent = '';
    status.textContent = 'Loading discovery…';
    try {
      cityFeaturesPromise ??= import('./city-features.js?v=philly-2026092205');
      const module = await cityFeaturesPromise;
      if (sceneDisposed || request !== toolRequest) return;
      cityFeatures ??= module.createCityFeatures(THREE, { scene, sky: sky.mesh, projection,
        sampleElevation, store, motion, invalidate: () => wake(),
        stopOtherModes: () => { explore?.close(); aircraftLayer.stopFollow(true);
          bathymetry.disable(); mapLayers.clearArchive(); } });
      cityFeatures.open(kind); status.textContent = '';
    } catch {
      cityFeaturesPromise = undefined;
      if (sceneDisposed || request !== toolRequest) return;
      cityFeatures?.close(); status.textContent = 'Discovery could not load. Please try again.';
    }
  }
  $('openDrawbridges').onclick = () => openCityFeature('bridge');
  $('openUnderground').onclick = () => openCityFeature('underground');


  // A click first tries a schematic landmark, then solves the ray against the
  // height field and finds the actual packed OSM footprint underneath.
  const picker = new THREE.Raycaster();
  const pickPoint = new THREE.Vector2();
  let press = null;
  dom.stage.addEventListener('pointerdown', (event) => {
    press = event.button === 0 && event.target === renderer.domElement
      ? { x: event.clientX, y: event.clientY, at: performance.now() } : null;
  });
  dom.stage.addEventListener('pointerup', async (event) => {
    const start = press;
    press = null;
    if (mapLayers.propertyMode || mapLayers.archiveActive || photographic.active
      || !start || !structures || event.target !== renderer.domElement) return;
    const moved = Math.hypot(event.clientX - start.x, event.clientY - start.y);
    if (moved > 4 || performance.now() - start.at > 500) return;
    const rect = dom.stage.getBoundingClientRect();
    pickPoint.set(((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1);
    picker.setFromCamera(pickPoint, rig.camera);
    const model = structures.pickLandmark(picker);
    if (model) {
      structures.setSelectedBuilding(null);
      ui.openCard(model.landmark);
      return;
    }
    if (!structures.buildingTotal) {
      toast('Loading mapped building footprints…');
      await syncTiers(effectiveQuality);
      if (!structures.buildingTotal) return;
    }
    const point = new THREE.Vector3();
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    let groundY = 0;
    for (let i = 0; i < 4; i += 1) {
      plane.constant = -groundY;
      if (!picker.ray.intersectPlane(plane, point)) return;
      groundY = sampleElevation(projection.xToLon(point.x), projection.zToLat(point.z))
        * displayExaggeration(store.get());
    }
    const building = structures.pickBuildingAt(point.x, point.z);
    if (!building) return;
    structures.setSelectedBuilding(building);
    const lon = projection.xToLon(building.x);
    const lat = projection.zToLat(building.z);
    const sourceLabels = {
      measured: 'Measured height', levels: 'Estimated from storeys',
      curated: 'Curated reference height', merged: 'Merged source height',
      default: 'Estimated from building type',
    };
    ui.openBuilding(building.name || building.address || 'Selected building', {
      category: 'OpenStreetMap building footprint',
      facts: [
        ['Height', `${building.height.toFixed(1)} m · ${sourceLabels[building.source] || building.source}`],
        ['Construction', building.year
          ? `${building.year} · ${building.yearSource === 'osm' ? 'OpenStreetMap' : 'curated source'}`
          : 'Date not included in the source'],
        ['Name / address', building.address || building.name || 'Not included in the source'],
        ['Roof', building.roofShape && building.roofShape !== 'unknown'
          ? `${building.roofShape} · mapped shape; untagged dimensions estimated` : 'Shape not mapped'],
        ['Location', `${lat.toFixed(5)}, ${lon.toFixed(5)}`],
      ],
      text: 'This is the real mapped footprint. The outline and height provenance are shown '
        + 'with source heights where available. Untagged heights and roof dimensions are estimates.',
      sources: [['OpenStreetMap contributors', 'https://www.openstreetmap.org/copyright']],
      note: `Footprint · ${building.zone} · ${building.tier}`,
      lon, lat, building: true,
    });
  });

  applyState(store.get(), { terrain, sky, overlays, structures, postfx, ui, flood, force: true });
  store.subscribe((state, changed) => {
    if ([...changed].every(key => Object.hasOwn(CAMERA, key))) {
      ui.syncViewDescription(state);
    } else {
      applyState(state, { terrain, sky, overlays, structures, postfx, ui, flood });
    }
  });

  // Structure tiers follow the effective quality and the set of active zones.
  // Raising the quality later means the rowhouse tier was never fetched;
  // lowering it on a phone frees that memory again. Suburban zones join the
  // active set as the camera approaches them and are never dropped.
  const activeZones = new Set((data.structures?.manifest.zones || [])
    .filter((z) => !z.lazy).map((z) => z.id));
  let tierSync = Promise.resolve();
  function syncTiers(level) {
    if (!structures || !data.structures) return Promise.resolve();
    const wanted = new Set(TIER_PLAN[level] || TIER_PLAN.balanced);
    tierSync = tierSync.then(async () => {
      const fresh = await loadStructures(level, data.structures, activeZones);
      if (!fresh) return;
      for (const zone of fresh.manifest.zones || []) {
        if (!activeZones.has(zone.id)) continue;
        for (const tier of zone.tiers || []) {
          const have = structures.hasTier(zone.id, tier.tier);
          const buffer = fresh.tierBuffers.get(tier.file);
          if (wanted.has(tier.tier) && !have && buffer) structures.addTier(zone, tier, buffer);
          if (!wanted.has(tier.tier) && have) {
            structures.removeTier(zone.id, tier.tier);
            fresh.tierBuffers.delete(tier.file);
          }
        }
      }
      structures.setTheme(getTheme(store.value('theme')));
      adaptive?.disturb();
    }).catch((error) => console.warn('[philly-relief] tier sync failed:', error));
    return tierSync;
  }

  // A direct shared link can open with buildings already enabled; load those
  // immediately. Hidden building tiers wait until the layer is requested.
  if (store.isLayerOn('structures')) {
    syncTiers(effectiveQuality);
  }
  store.subscribe((state, changed) => {
    if (changed.has('layers.structures') && state.layers.structures) {
      syncTiers(effectiveQuality);
    }
  });

  // The 1776 view draws an approximate built-up extent traced from Faden's
  // 1777 plan; it is fetched the first time that era is chosen.
  const eraExtent = { entries: null, pending: null };
  function ensureEraExtent() {
    if (eraExtent.entries || eraExtent.pending) return eraExtent.pending || Promise.resolve();
    eraExtent.pending = (async () => {
      try {
        const doc = await fetchJson('data/eras/philadelphia-1776.geojson');
        const entry = buildAreaMesh(THREE, collectRings(doc), { projection, sampleElevation }, {
          kind: 'era', color: '#f2b45c', opacity: 0.34, renderOrder: 9, name: 'era-1776-extent',
        });
        eraExtent.entries = [];
        if (entry) {
          entry.layer = 'era';
          entry.kind = 'era';
          entry.mesh.visible = false;
          overlayRoot.add(entry.mesh);
          overlays.areas.push(entry);
          overlays.all.push(entry);
          eraExtent.entries.push(entry);
          recolorOverlays(overlays, getTheme(store.value('theme')));
        }
      } catch (error) {
        console.warn('[philly-relief] 1776 extent unavailable:', error.message);
        eraExtent.entries = [];
      } finally {
        eraExtent.pending = null;
        applyState(store.get(), { terrain, sky, overlays, structures, postfx, ui, flood, force: true });
      }
    })();
    return eraExtent.pending;
  }
  store.subscribe((state, changed) => {
    if (changed.has('era') && eraRules(state.era).extent1776) ensureEraExtent();
  });
  if (eraRules(store.value('era')).extent1776) ensureEraExtent();

  const qualityNote = () => setValueNote('quality',
    store.value('quality') === 'auto' ? enumLabel('quality', effectiveQuality) : '');
  function applyQuality(level, message) {
    if (level === effectiveQuality) return;
    effectiveQuality = level;
    rebuildTerrain(level);
    syncTiers(level);
    qualityNote();
    if (message) toast(message);
  }
  store.subscribe((state, changed) => {
    if (!changed.has('quality') && !changed.has('lightweight')) return;
    if (!state.lightweight && state.quality === 'auto') {
      // Start adapting from wherever we are: no jump on the way in.
      adaptive = createAdaptiveQuality({ start: effectiveQuality });
    } else {
      adaptive = null;
      applyQuality(state.lightweight ? 'performance' : state.quality);
    }
    if (changed.has('lightweight') && !state.lightweight && data.woodland) diorama.setWoodland(data.woodland);
    qualityNote();
  });
  qualityNote();

  store.subscribe((state, changed) => {
    if (!changed.has('layers.flood') && !changed.has('floodMode')) return;
    if (!state.layers.flood) return;
    const source = state.floodMode === 'slr' ? 'slr' : 'fema';
    ensureFlood(source);
    if (!flood.announced.has(source)) {
      flood.announced.add(source);
      toast(FLOOD_NOTES[source]);
    }
  });
  if (store.isLayerOn('flood')) ensureFlood(store.value('floodMode') === 'slr' ? 'slr' : 'fema');

  // ---- resize -------------------------------------------------------------
  let viewW = 1;
  let viewH = 1;

  function resize() {
    const rect = dom.stage.getBoundingClientRect();
    viewW = Math.max(1, Math.round(rect.width));
    viewH = Math.max(1, Math.round(rect.height));
    const quality = effectiveQuality;
    const cap = quality === 'performance' ? 1 : quality === 'cinematic' ? 2 : 1.5;
    adaptive?.disturb();
    const ratio = Math.min(window.devicePixelRatio || 1, cap);
    renderer.setPixelRatio(ratio);
    renderer.setSize(viewW, viewH, false);
    const drawW = Math.max(1, Math.round(viewW * ratio));
    postfx.setSize(viewW, viewH, ratio);
    rig.setAspect(viewW / viewH);
    for (const entry of overlays.lines) {
      entry.material.uniforms.uResolution.value.set(viewW, viewH);
    }
    structures?.setResolution(drawW, Math.max(1, Math.round(viewH * ratio)));
    terrain.uniforms.uViewportWidth.value = drawW;
    for (const entry of overlays.areas) {
      if (entry.material.uniforms.uViewportWidth) {
        entry.material.uniforms.uViewportWidth.value = drawW;
      }
    }
  }
  window.addEventListener('resize', resize);
  resize();

  // ---- frame loop ---------------------------------------------------------
  const sunDir = new THREE.Vector3();
  let lastRenderInfo = null;
  let lastLight = null;

  // Read-only diagnostics for the QA harness and curious readers. Nothing in
  // the app depends on it.
  window.philadelphiaRelief = Object.freeze({
    stats: () => ({
      photographic: photographic.stats(),
      neighborhood: neighborhood.stats(),
      bathymetry: bathymetry.stats(),
      cityFeatures: cityFeatures?.stats() || { mode: null, resources: 0 },
      rendering: { frames: renderedFrames, delay: scheduledDelay, saving: powerToggle.checked },
      startup: { firstFrameMs: firstFrameAt, supplements: [...supplementalDone], trees: diorama.stats() },
      lightweight: !!store.value('lightweight'),
      structures: structures ? structures.stats() : null,
      imagery: {
        available: terrain.hasImagery,
        visible: terrain.uniforms.uImageryOn.value > 0.5,
        detail: imageryDetail.stats(),
      },
      structuresVisible: structures ? structures.group.visible : false,
      structureTiers: structures ? structures.loadedTiers : [],
      buildingsLoaded: structures ? structures.buildingTotal : 0,
      bridges: structures ? structures.bridges : [],
      drawCalls: lastRenderInfo ? lastRenderInfo.calls : 0,
      triangles: lastRenderInfo ? lastRenderInfo.triangles : 0,
      quality: store.value('quality'),
      effectiveQuality,
      camera: rig.pose(),
      adaptive: adaptive
        ? { level: adaptive.level, fps: Math.round(adaptive.fps), steps: adaptive.steps }
        : null,
      zones: [...activeZones],
      flood: {
        loaded: Object.keys(flood.entries),
        visible: overlays.all.filter((e) => e.layer === 'flood' && e.mesh.visible).map((e) => e.floodKey),
        polygons: overlays.all.filter((e) => e.layer === 'flood' && e.mesh.visible)
          .reduce((a, e) => a + (e.polygons || 0), 0),
      },
      landmarkModels: structures ? structures.landmarkModelCount : 0,
      buildingSelection: structures?.selectedBuilding
        ? { id: structures.selectedBuilding.id, height: structures.selectedBuilding.height,
          source: structures.selectedBuilding.source, year: structures.selectedBuilding.year }
        : null,
      card: ui.cardName,
      viewName: ui.viewName,
      era: {
        id: store.value('era'),
        year: structures ? structures.eraYear : 9999,
        bridges: structures ? structures.visibleBridges : [],
        motorwaysVisible: overlays.all.some((e) => e.kind === 'road-1' && e.mesh.visible),
        railVisible: overlays.all.some((e) => e.layer === 'rail' && e.mesh.visible),
        extent1776Visible: overlays.all.some((e) => e.layer === 'era' && e.mesh.visible),
      },
      light: lastLight ? {
        clock: lastLight.clock, weather: lastLight.weather, night: lastLight.night,
        sunAzimuth: Math.round(lastLight.sunAzimuth * 10) / 10,
        sunAltitude: Math.round(lastLight.sunAltitude * 10) / 10,
        trueAltitude: Math.round(lastLight.trueAltitude * 10) / 10,
        keyLight: Math.round(lastLight.keyLight * 100) / 100,
        fogDensity: Math.round(lastLight.fogDensity * 100) / 100,
      } : null,
    }),
  });
  void data.imageryPending.then(({ value, error }) => {
    data.imagerySettled = true;
    if (sceneDisposed) return;
    if (error) {
      toast('Aerial image unavailable. Elevation and map layers remain available.');
      return;
    }
    data.imagery = value; terrain.setImagery(value);
    applyState(store.get(), { terrain, sky, overlays, structures, postfx, ui, flood, force: true });
    wake();
  });
  let last = performance.now();
  let labelClock = 0;
  let lastLabelKey = '';
  let labelLayoutAge = 0;
  let zoneClock = 0;
  let imageryClock = 0, neighborhoodClock = 0;
  const zoneFrustum = new THREE.Frustum();
  const zoneMatrix = new THREE.Matrix4();
  const zoneBox = new THREE.Box3();
  let fpsAccum = 0;
  let fpsFrames = 0;
  let running = true;
  let elapsed = 0;
  let scheduledDelay = 0, renderedFrames = 0, lastInteraction = performance.now();
  const powerToggle = $('powerSaving'), powerStatus = $('powerStatus');
  powerToggle.checked = !!store.value('lightweight')
    || window.matchMedia('(max-width: 1024px), (pointer: coarse)').matches;
  let powerText = '';
  const frameScheduler = createFrameScheduler({ render: tick, canRender: () => running && !document.hidden });
  function queueFrame(delay = 0) {
    frameScheduler.request(delay);
  }
  function wake() { lastInteraction = performance.now(); queueFrame(); }
  wakeWater=wake;
  const wakeEvents = ['pointerdown', 'wheel', 'keydown', 'input', 'change', 'click'];
  for (const type of wakeEvents) document.addEventListener(type, wake, { passive: true });
  const wakeState = store.subscribe(wake);
  window.addEventListener('resize', wake);

  function renderFrame(dt,streetDt=dt) {
    motion.update(dt);
    const aircraftAltitude = aircraftLayer.beforeFrame();
    const state = store.get();
    const flightView = aircraftLayer.flightView;
    const pose = rig.update(dt, { snap: false, targetAltitude: aircraftAltitude, flightView });
    if (pose.changed || rig.dragging || motion.playing) lastInteraction = performance.now();
    rig.setAspect(viewW / viewH);

    const camera = rig.camera;
    const now = rig.pose();
    now.targetAltitude = aircraftAltitude;
    now.flightView = flightView;
    supplement(now, state);
    orientation.update(now, viewW / viewH, dt); navigation.update(now);
    bathymetry.update();
    let photoCars;
    if(photographic.active){
      streetLife.update({camera,pose:now,state,exaggeration:1,sunDir,dt:streetDt,
        reducedMotion:REDUCED_MOTION,archive:mapLayers.archiveActive,quality:effectiveQuality,photo:true});
      photoCars=streetLife.photoCars;
    }
    if (photographic.update(now, state, viewW, viewH, photoCars)) {
      const text=streetStatus(state,now,streetLife.stats(),{photo:true,reducedMotion:REDUCED_MOTION});
      if(streetMessage.textContent!==text)streetMessage.textContent=text;
      explore?.update(camera, 1);
      mapLayers.update(camera, { pose: now, width: viewW, height: viewH, exaggeration: 1 });
      aircraftLayer.update(camera, { pose: now, width: viewW, height: viewH, exaggeration: 1 });
      cameraLayer.update(camera, { pose: now, width: viewW, height: viewH, exaggeration: 1 });
      // One active renderer: the relief rig, search, tours and share state keep
      // running, but hidden terrain geometry and aerial requests do not compete.
      imageryClock += dt;
      if (imageryClock > .5) {
        imageryClock = 0;
        neighborhood.consider(now, state, false);
        imageryDetail.consider(now, false, viewW, 1, effectiveQuality, state.imageryDetail, viewH);
      }
      ui.updateReadout({ pose: now, groundY: sampleElevation(now.lon, now.lat),
        viewH, dt, exaggeration: 1, photographic: true });
      return;
    }
    const miniature = dioramaAmount(now.dist, state.diorama && state.layers.terrain
      && state.era === 'present' && state.compareMode === 'off');
    // The illustrative river tint belongs to the regional miniature. At street
    // scale, keep the captured water unless the user enables its mapped tint.
    const modelWater = state.diorama && state.layers.terrain && state.layers.structures
      && state.era === 'present' && state.compareMode === 'off' ? miniature : 0;
    const exaggeration = displayExaggeration(state, now.dist);
    document.body.classList.toggle('diorama-view', miniature > .1);
    document.body.classList.toggle('neighborhood-view', now.dist < 6500);
    terrain.uniforms.uDiorama.value = miniature;
    const light = effectiveLight(state, LIGHT_BOUNDS);
    terrain.uniforms.uFogDensity.value = fogDensityFor(light.fogDensity)
      * (1 - miniature * .96);
    sky.uniforms.uDiorama.value = miniature;
    terrain.setDistrict(now.lon, now.lat);

    // Terrain detail follows the camera: the warp concentrates mesh density
    // around wherever the orbit target has landed.
    terrain.uniforms.uCenter.value.set(
      (now.lon - projection.bounds.west) / (projection.bounds.east - projection.bounds.west),
      (projection.bounds.north - now.lat) / (projection.bounds.north - projection.bounds.south));
    terrain.uniforms.uWarp.value = warpForDistance(now.dist);
    terrain.uniforms.uCameraPos.value.copy(camera.position);
    terrain.uniforms.uExag.value = exaggeration;

    imageryClock += dt; neighborhoodClock += dt;
    imageryDetail.tick(dt);
    if (neighborhoodClock >= .5) {
      neighborhoodClock = 0;
      if (now.dist < 4200) ensureStreetNames();
      neighborhood.consider(now, state);
    }
    if (imageryClock >= .2) {
      imageryClock = 0;
      imageryDetail.consider(
        now,
        state.layers.imagery && terrain.hasImagery
          && (state.era === 'present' || state.compareMode === 'aerial'
            || state.compareMode === 'history'),
        viewW,
        window.devicePixelRatio || 1,
        effectiveQuality,
        state.imageryDetail,
        viewH,
      );
    }

    // Suburban structure zones load once they are in view and near enough:
    // a coarse reach test first, then the zone's box against the frustum.
    zoneClock += dt;
    if (zoneClock >= 0.5 && structures && data.structures) {
      zoneClock = 0;
      let joined = false;
      let frustumReady = false;
      for (const zone of data.structures.manifest.zones || []) {
        if (activeZones.has(zone.id) || !shouldActivateZone(zone, now)) continue;
        if (!frustumReady) {
          zoneFrustum.setFromProjectionMatrix(zoneMatrix.multiplyMatrices(
            camera.projectionMatrix, camera.matrixWorldInverse));
          frustumReady = true;
        }
        const b = zone.bounds;
        zoneBox.min.set(projection.lonToX(b.west), -50, projection.latToZ(b.north));
        zoneBox.max.set(projection.lonToX(b.east), 6000, projection.latToZ(b.south));
        if (!zoneFrustum.intersectsBox(zoneBox)) continue;
        const eyeGap = distanceToBox(camera.position.x, camera.position.z, {
          minX: zoneBox.min.x, maxX: zoneBox.max.x, minZ: zoneBox.min.z, maxZ: zoneBox.max.z });
        if (eyeGap > 30000) continue;
        activeZones.add(zone.id);
        joined = true;
      }
      if (joined) syncTiers(effectiveQuality);
    }

    lastLight = light;
    sunDirection(light.sunAzimuth, light.sunAltitude, sunDir);
    terrain.uniforms.uSunDir.value.copy(sunDir);
    sky.uniforms.uSunDir.value.copy(sunDir);
    sky.uniforms.uSunAltitude.value = light.sunAltitude;
    sky.uniforms.uHaze.value = light.fogDensity;
    sky.uniforms.uNight.value = 1 - light.twilight;

    diorama.update(miniature, exaggeration, sunDir, state, now, light, camera);
    elapsed += dt * state.animationSpeed;
    // During roof inspection the vector overlays should hug the photography,
    // not float tens of metres above it. Restore the established separation
    // smoothly as the camera returns to district scale.
    const closeMix = Math.min(1, Math.max(0, (now.dist - CAMERA.camDist.min) / 2200));
    const closeEase = closeMix * closeMix * (3 - 2 * closeMix);
    const lift = 2 + 28 * closeEase + now.dist * 0.0016;
    for (const entry of overlays.lines) {
      const u = entry.material.uniforms;
      u.uExag.value = exaggeration;
      u.uStreetDetail.value = 0;
      u.uLift.value = lift;
      u.uNear.value = camera.near;
      if (entry.kind === 'shoreline') {
        entry.mesh.visible = !waterSurface?.uniforms.uWaterReady.value
          && (state.layers.water || modelWater > .01);
        u.uOpacity.value = state.layers.water ? .3 : modelWater * .36;
        u.uLift.value = Math.min(3,lift*.15) + .1;
      }
    }
    for (const entry of overlays.areas) {
      const u = entry.material.uniforms;
      u.uExag.value = exaggeration;
      u.uLift.value = entry.kind === 'water' ? Math.min(3, lift * 0.15)
        : entry.kind === 'flood' ? lift * 0.6 : lift * 0.15;
      u.uCameraPos.value.copy(camera.position);
      u.uFogDensity.value = terrain.uniforms.uFogDensity.value;
      if (u.uComparePosition) u.uComparePosition.value = state.comparePosition;
      if (entry.kind === 'water') {
        entry.mesh.visible = !waterSurface?.uniforms.uWaterReady.value
          && (state.layers.water || modelWater > .01);
        u.uOpacity.value = state.layers.water ? 1 : modelWater * .86;
        u.uSunDir.value.copy(sunDir);
        u.uTime.value = elapsed;
      }
    }
    waterSurface?.update(now);

    if (structures) {
      structures.setRoofImagery(imageryDetail.roofTiles(now),
        state.layers.imagery && state.era === 'present');
      structures.update({
        camera, state, exaggeration, dt, sunDir, light, miniature,
        fogDensity: terrain.uniforms.uFogDensity.value,
      });
    }

    cityLighting.update({group:mapLayers.archiveActive?null:structures?.group,
      focusX:projection.lonToX(now.lon),focusZ:projection.latToZ(now.lat),
      ground:sampleElevation(now.lon,now.lat),exaggeration,sunDir,distance:now.dist,
      state,quality:effectiveQuality,dt,time:REDUCED_MOTION?0:elapsed,miniature});
    streetLife.update({camera,pose:now,state,exaggeration,sunDir,dt:streetDt,reducedMotion:REDUCED_MOTION,
      archive:mapLayers.archiveActive,quality:effectiveQuality});
    const trafficText=streetStatus(state,now,streetLife.stats(),{photo:photographic.active,
      archive:mapLayers.archiveActive,reducedMotion:REDUCED_MOTION});
    if(streetMessage.textContent!==trafficText)streetMessage.textContent=trafficText;
    renderer.setRenderTarget(postfx.renderTarget);
    renderer.clear();
    overlayRoot.visible = !mapLayers.archiveActive;
    if (mapLayers.archiveActive) {
      diorama.group.visible = false;
      if (structures) { structures.group.visible = false; structures.inspectionGroup.visible = false; }
    }
    mapLayers.update(camera, { pose: now, width: viewW, height: viewH, exaggeration });
    aircraftLayer.update(camera, { pose: now, width: viewW, height: viewH, exaggeration });
    explore?.update(camera, exaggeration);
    cityFeatures?.update(camera, dt, viewW, viewH);
    renderer.render(scene, camera);
    // Snapshot before the post-FX passes reset the counters.
    lastRenderInfo = { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles };
    postfx.setPresentation(camera, state.diorama && state.layers.structures
      && state.era === 'present' && state.compareMode === 'off', miniature);
    postfx.renderClouds(camera, sky.uniforms, cityLighting.uniforms, effectiveQuality);
    postfx.composite(!!state.lightweight);

    labelClock += dt; labelLayoutAge += dt;
    if (labelClock > 1 / 24) {
      labelClock = 0;
      const labelKey = `${rig.revision}:${labelDataRevision}:${viewW}:${viewH}:${exaggeration}:`
        + `${state.labelDensity}:${state.labelSize}:${state.layers.places}:${mapLayers.archiveActive}:`
        + `${state.layers.landmarks}:${state.era}`;
      if (labelKey !== lastLabelKey || labelLayoutAge > .5) {
        labelLayoutAge = 0;
        lastLabelKey = labelKey;
        labels.update(camera, {
          width: viewW,
          height: viewH,
          exaggeration,
          density: state.labelDensity,
          size: state.labelSize,
          showPlaces: state.layers.places,
          showLandmarks: state.layers.landmarks && !mapLayers.archiveActive,
          showStreets: false,
          distance: now.dist, pose: now,
        });
      }
    }

    ui.updateReadout({ pose: now, groundY: pose.groundY, viewH, dt, exaggeration });
    cameraLayer.update(camera, { pose: now, width: viewW, height: viewH, exaggeration });
  }

  function tick(timestamp) {
    if (!running) return;
    const intentionallyPaced = scheduledDelay > 0;
    const rawDt = (timestamp - last) / 1000;
    const dt = Math.min(0.1, rawDt) || 0.016;
    last = timestamp;

    fpsAccum += rawDt;
    fpsFrames += 1;
    if (fpsAccum >= 0.5) {
      ui.setFps(fpsFrames / fpsAccum);
      fpsAccum = 0;
      fpsFrames = 0;
    }

    renderFrame(dt,Math.min(.5,Math.max(0,rawDt)));
    if (!firstFrameAt) firstFrameAt = performance.now();
    renderedFrames++;

    if (adaptive && !photographic.active && !intentionallyPaced) {
      const level = adaptive.sample(rawDt);
      if (level !== effectiveQuality) {
        const step = adaptive.steps.at(-1);
        const name = enumLabel('quality', level);
        applyQuality(level, step?.reason === 'headroom'
          ? `Quality raised to ${name}: there is headroom`
          : `Quality set to ${name} to keep the map smooth (${step?.fps ?? '?'} fps)`);
      }
    }
    const photo = photographic.stats();
    scheduledDelay = frameDelay({ saving: powerToggle.checked,
      moving: rig.dragging || motion.playing || cityFeatures?.animating, live: aircraftLayer.animating,
      streets: streetLife.animating,
      loading: photo.wanted && !photo.failed && (photo.loading || !photo.firstViewReady || !photo.settled)
        || imageryDetail.stats().pending > 0,
      now: performance.now(), lastInteraction });
    const text = scheduledDelay === 500 ? 'Saving power · idle refresh · full detail retained'
      : scheduledDelay ? (aircraftLayer.animating ? 'Live aircraft' : 'Animating streets')
          + ' · reduced idle work · full detail retained'
        : powerToggle.checked ? 'Full detail · power saving resumes when idle'
          : 'Continuous animation · full detail';
    if (text !== powerText) { powerText = text; powerStatus.textContent = text; }
    queueFrame(scheduledDelay);
  }

  function pauseLoop() {
    running = false;
    frameScheduler.cancel();
  }
  function resumeLoop() {
    if (!running && !sceneDisposed) {
      running = true;
      last = performance.now();
      adaptive?.disturb();
      wake();
    }
  }

  ui.setCapture(() => {
    adaptive?.disturb();
    renderFrame(0);
    return photographic.active ? photographic.capture() : dom.canvas;
  });
  function rebuildTerrain(quality) {
    scene.remove(terrain.mesh);
    terrain.dispose();
    terrain = createTerrain(THREE, {
      meta, grid, macro, imagery: data.imagery, cityImagery: data.cityImagery,
      reefImagery: data.reefImagery, quality, lighting: cityLighting, water:waterSurface });
    bathymetry?.setTerrain(terrain);
    cityFeatures?.refresh();
    imageryDetail.attachTerrain(terrain);
    diorama.attachTerrain(terrain);
    terrain.setTheme(store.value('theme'));
    scene.add(terrain.mesh);
    applyState(store.get(), { terrain, sky, overlays, structures, postfx, ui, flood, force: true });
    resize();
    adaptive?.disturb();
  }

  if (status.mode !== MODE.FULL) {
    showBanner(status);
    if (status.disableLayers.length) {
      ui.layerToggles.disable(status.disableLayers, 'This layer’s data could not be loaded.');
    }
  }

  queueFrame();
  finishLoading();

  createMapLifecycle({window,document,canvas:dom.canvas,pause:pauseLoop,resume:resumeLoop,
    contextLost(){showBanner(webglFailure('lost'));},
    contextRestored(){
      cityLighting.invalidate();
      if (status.mode !== MODE.FULL) showBanner(status);
      else if (dom.degraded) dom.degraded.hidden = true;
    },
    dispose() {
    sceneDisposed = true;
    running = false; frameScheduler.cancel(); wakeState();
    for (const type of wakeEvents) document.removeEventListener(type, wake);
    window.removeEventListener('resize', wake);
    explore?.dispose();
    aircraftLayer.dispose();
    cityFeatures?.dispose();
    bathymetry.dispose();
    streetLife.dispose(); cityLighting.dispose(); postfx.dispose();waterSurface?.dispose();
    window.removeEventListener('hashchange', sharedTour);
    discovery?.dispose();
    mapLayers.dispose();
    photographic.dispose();
    cameraLayer.dispose();
    disposeRegionalViews();
    imageryDetail.dispose(); neighborhood.dispose(); diorama.dispose();
    orientation.dispose(); navigation.dispose(); disposeLooks(); disposeNotes(); ui.dispose();
    disposeMapChrome(); disposeWindows();
    },
  });

  // The visible field notes and gesture hint introduce the map without a blocking dialog.
}

function fallbackMeta() {
  const west = -75.8;
  const east = -74.7;
  const south = 39.7;
  const north = 40.55;
  const lat0 = (south + north) / 2;
  const mLat = 111132.92 - 559.82 * Math.cos(2 * lat0 * Math.PI / 180);
  const mLon = 111412.84 * Math.cos(lat0 * Math.PI / 180);
  return {
    width: 512,
    height: 512,
    bounds: { west, east, south, north },
    elevation: { min: 0, max: 190, step: 1 },
    projection: {
      lat0, lon0: (west + east) / 2,
      metersPerDegLat: mLat, metersPerDegLon: mLon,
      widthM: (east - west) * mLon, heightM: (north - south) * mLat,
    },
    stats: { sampleSpacingM: 0 },
    probes: [],
    synthetic: true,
  };
}

function createRenderer() {
  try {
    const renderer = new THREE.WebGLRenderer({
      canvas: dom.canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
      failIfMajorPerformanceCaveat: false,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.autoClear = false;
    return renderer;
  } catch (error) {
    console.error('[philly-relief] WebGL unavailable:', error);
    return null;
  }
}

// ---------------------------------------------------------------------------
// Overlay construction
// ---------------------------------------------------------------------------

function buildOverlays(data, ctx, root) {
  const lines = [];
  const areas = [];

  const add = (entry, layer, kind) => {
    if (!entry) return;
    entry.layer = layer;
    entry.kind = kind || layer;
    root.add(entry.mesh);
    (entry.mesh.material.uniforms.uResolution ? lines : areas).push(entry);
  };

  // Water: polygons first (the river sheets), then the line network on top.
  if (data.water) {
    const rings = collectRings(data.water);
    add(buildAreaMesh(THREE, rings, ctx, {
      kind: 'water', color: '#12283f', renderOrder: 6, name: 'water-areas',
    }), 'water', 'water');
    add(buildLineMesh(THREE, rings.flatMap(p => [p.ring,...p.holes]), ctx, {
      width: 1.8, color: '#adc4a0', opacity: .35, renderOrder: 7, name: 'mapped-shorelines',
    }), 'water', 'shoreline');

    const byRank = groupLines(data.water, (p) => (p.rank <= 2 ? 'major' : 'minor'));
    for (const [rank, parts] of byRank) {
      add(buildLineMesh(THREE, parts, ctx, {
        width: rank === 'major' ? 3.4 : 1.5,
        color: '#2c4d66',
        opacity: rank === 'major' ? 1 : 0.8,
        renderOrder: 12,
        name: `water-${rank}`,
        waterMask: true,
      }), 'water', `water-${rank}`);
    }
  }

  if (data.parks) {
    add(buildAreaMesh(THREE, collectRings(data.parks), ctx, {
      kind: 'park', color: '#3f5a3a', opacity: 0.4, renderOrder: 4, name: 'parks',
    }), 'parks', 'park');
  }

  if (data.rail) {
    const byKind = groupLines(data.rail, (p) => p.k);
    for (const [kind, parts] of byKind) {
      add(buildLineMesh(THREE, parts, ctx, {
        width: kind === 1 ? 1.5 : 1.2,
        color: '#e8ddd0',
        opacity: 0.85,
        renderOrder: 13,
        name: `rail-${kind}`,
      }), 'rail', `rail-${kind}`);
    }
  }

  if (data.boundaries) {
    const byLevel = groupLines(data.boundaries, (p) => p.lvl);
    for (const [level, parts] of byLevel) {
      add(buildLineMesh(THREE, parts, ctx, {
        width: level === 6 ? 2.0 : 1.0,
        color: '#f2e2c8',
        opacity: level === 6 ? 1 : 0.5,
        renderOrder: 11,
        name: `boundary-${level}`,
      }), 'boundaries', `boundary-${level}`);
    }
  }

  return { lines, areas, all: [...lines, ...areas] };
}

// ---------------------------------------------------------------------------
// State -> scene
// ---------------------------------------------------------------------------

let lastTheme = null;

function applyState(state, ctx) {
  const { terrain, sky, overlays, structures, postfx, ui, flood, force } = ctx;
  const theme = getTheme(state.theme);

  if (force || state.theme !== lastTheme) {
    lastTheme = state.theme;
    terrain.setTheme(state.theme);
    sky.setTheme(state.theme);
    applyThemeChrome(state.theme);
    recolorOverlays(overlays, theme);
    structures?.setTheme(theme);
  }
  if (structures) structures.group.visible = !!state.layers.structures;

  const light = effectiveLight(state, LIGHT_BOUNDS);
  const u = terrain.uniforms;
  u.uKey.value = light.keyLight;
  u.uAmbient.value = light.ambient;
  u.uAerialLight.value.set(...light.aerialLight);
  u.uFogDensity.value = fogDensityFor(light.fogDensity);
  u.uContourStrength.value = state.layers.contours ? state.contourStrength : 0;
  u.uContourInterval.value = state.contourInterval;
  u.uHillshade.value = state.layers.hillshade ? 1 : 0;
  u.uReliefOn.value = state.layers.terrain ? 1 : 0;
  // Modern photography is deliberately suppressed in every historical view.
  // The historical comparison mode exposes it only on the labelled present side.
  u.uImageryOn.value = state.layers.imagery && terrain.hasImagery
    && state.era === 'present' ? 1 : 0;
  u.uCompareMode.value = state.compareMode === 'aerial' ? 1
    : state.compareMode === 'history' ? 2 : state.compareMode === 'flood' ? 3 : 0;
  u.uComparePosition.value = state.comparePosition;
  const imageryCredit = $('imageryCredit');
  if (imageryCredit) imageryCredit.hidden = !(u.uImageryOn.value
    || state.compareMode === 'aerial' || state.compareMode === 'history');

  postfx.setIntensity(light.glow * 0.85);
  postfx.setThreshold(state.theme === 'noir' ? 0.5 : 0.72);
  postfx.setVignette(0.28 + light.fogDensity * 0.35);

  const selection = flood ? floodSelection(state, flood.manifests) : null;
  const era = eraRules(state.era);
  structures?.setEra(era.year);
  for (const entry of overlays.all) {
    let on = !!state.layers[entry.layer];
    if (entry.layer === 'flood') on = !!selection && selection.keys.has(entry.floodKey);
    if (entry.layer === 'era') on = era.extent1776;
    if (entry.layer === 'rail' && !era.rail) on = false;
    entry.mesh.visible = on;
    const uu = entry.mesh.material.uniforms;
    if (entry.layer === 'flood' && uu.uCompareClip) {
      uu.uCompareClip.value = state.compareMode === 'flood' ? 1 : 0;
      uu.uComparePosition.value = state.comparePosition;
    }
    if (entry.layer === 'boundaries' && uu.uOpacity) {
      const level = Number(entry.kind.split('-')[1]);
      uu.uOpacity.value = state.boundaryOpacity * (level === 6 ? 1 : 0.55);
    } else if (entry.kind === 'water') {
      uu.uIntensity.value = light.waterIntensity;
    } else if (entry.layer === 'water' && uu.uOpacity) {
      uu.uOpacity.value = 0.35 + light.waterIntensity * 0.65;
    }
  }

  ui?.syncControls(state);
  if (selection) renderFloodLegend($('floodLegend'), floodLegend(selection, flood.manifests));
  renderEraBanner($('eraBanner'), getEra(state.era),
    () => ui?.store?.set({ era: 'present' }, { source: 'ui' }));
  // In clock mode the sun sliders are overridden; say so in their readouts.
  setValueNote('sunAzimuth', light.clock ? `${Math.round(light.sunAzimuth)}° by the clock` : '');
  setValueNote('sunAltitude', light.clock
    ? `${Math.round(light.trueAltitude)}° by the clock${light.night ? ' (night)' : ''}` : '');
}

function recolorOverlays(overlays, theme) {
  for (const entry of overlays.all) {
    const u = entry.mesh.material.uniforms;
    if (entry.kind === 'water') {
      setVec3(u.uColor.value, theme.water);
      setVec3(u.uShallow.value, theme.waterShallow);
      setVec3(u.uSpecColor.value, theme.waterSpec);
      setVec3(u.uFogTint.value, theme.fogTint);
      setVec3(u.uFogColor.value, theme.fog);
    } else if (entry.layer === 'water') {
      setVec3(u.uColor.value, theme.waterShallow);
    } else if (entry.layer === 'parks') {
      setVec3(u.uColor.value, theme.park);
      setVec3(u.uFogColor.value, theme.fog);
    } else if (entry.layer === 'rail') {
      setVec3(u.uColor.value, theme.rail);
    } else if (entry.layer === 'boundaries') {
      setVec3(u.uColor.value, theme.boundary);
    } else if (entry.layer === 'flood' || entry.layer === 'era') {
      setVec3(u.uFogColor.value, theme.fog);
    }
  }
}

// ---------------------------------------------------------------------------
// Camera motion: preset transitions, fly-to, and the flythrough
// ---------------------------------------------------------------------------

function createMotion(store, projection) {
  let active = null;      // { from, to, t, duration, kind }
  let tourTime = 0;
  let playing = false;
  let tour = getTour(DEFAULT_TOUR);
  let personal;
  let caption = null;
  const listeners = new Set();

  const flyDuration = REDUCED_MOTION ? 0.2 : 1.9;

  function notify() {
    for (const fn of listeners) fn({ playing, tourTime, tour, caption });
  }

  function snapshot() {
    const s = store.get();
    const out = {};
    for (const key of Object.keys(CAMERA)) out[key] = s[key];
    return out;
  }

  return {
    onChange(fn) { listeners.add(fn); },

    get playing() { return playing; },
    get tourTime() { return tourTime; },
    get tour() { return tour; },
    get duration() { return tourDuration(tour); },
    get caption() { return caption; },

    /** Switch tours; playback restarts from that tour's first shot. */
    setTour(id) {
      if (id?.id === 'personal') personal = id;
      const next = id === 'personal' ? personal : typeof id === 'string' ? getTour(id) : id;
      if (!next || next === tour) return;
      const wasPlaying = playing;
      this.stop();
      tour = next;
      tourTime = 0;
      caption = null;
      if (wasPlaying) this.play(); else notify();
    },

    /** Jump to the start of the previous / next shot in the current tour. */
    step(delta) {
      const frame = tourFrame(tour, tourTime);
      if (!frame) return;
      const n = tour.shots.length;
      const target = (frame.index + delta + n) % n;
      this.seek(tourShotStart(tour, target));
      if (!playing) this.play();
    },

    /** Restage the whole scene as a preset, easing the camera into place. */
    toPreset(id, { immediate = false } = {}) {
      const patch = presetPatch(id);
      if (!patch) return;
      this.stop();
      if (immediate || REDUCED_MOTION) {
        store.set(patch, { source: 'preset' });
        return;
      }
      // Look and layers switch at once; only the camera is eased, so the new
      // lighting is established while the move is still happening.
      const { layers, ...rest } = patch;
      const cameraKeys = {};
      const lookKeys = {};
      for (const [key, value] of Object.entries(rest)) {
        if (key in CAMERA) cameraKeys[key] = value;
        else lookKeys[key] = value;
      }
      store.set({ ...lookKeys, layers }, { source: 'preset' });
      active = { from: snapshot(), to: cameraKeys, t: 0, duration: flyDuration, kind: 'preset' };
    },

    /** Move the camera to a place without disturbing the current look. */
    flyTo(target, { label } = {}) {
      this.stop();
      const from = snapshot();
      const clamped = projection.clamp(target.lon, target.lat);
      const to = {
        camLon: clamped.lon,
        camLat: clamped.lat,
        camDist: target.camDist ?? Math.min(from.camDist, 16000),
        camBearing: target.camBearing ?? from.camBearing,
        camPitch: target.camPitch ?? from.camPitch,
      };
      if (REDUCED_MOTION) {
        store.set(to, { source: 'fly' });
      } else {
        active = { from, to, t: 0, duration: flyDuration, kind: 'fly' };
      }
      if (label) toast(`Flying to ${label}`);
    },

    play() {
      playing = true;
      active = null;
      notify();
    },

    pause() {
      playing = false;
      notify();
    },

    toggle() {
      if (playing) this.pause(); else this.play();
    },

    seek(seconds) {
      const total = tourDuration(tour) || 1;
      tourTime = ((seconds % total) + total) % total;
      const frame = tourFrame(tour, tourTime);
      if (frame?.patch) store.set(frame.patch, { source: 'tour' });
      caption = frame?.caption || null;
      notify();
    },

    stop() {
      if (playing || caption) {
        playing = false;
        caption = null;
        notify();
      }
      active = null;
    },

    /** A user grabbing the camera pauses playback rather than fighting it. */
    interrupt() {
      if (playing) {
        playing = false;
        caption = null;
        toast('Tour paused');
        notify();
      }
      active = null;
    },

    update(dt) {
      if (playing) {
        tourTime = (tourTime + dt * store.value('animationSpeed')) % (tourDuration(tour) || 1);
        const frame = tourFrame(tour, tourTime);
        if (frame?.patch) store.set(frame.patch, { source: 'tour' });
        caption = frame?.caption || null;
        notify();
        return;
      }
      if (!active) return;
      active.t = Math.min(1, active.t + dt / active.duration);
      const e = easeInOutCubic(active.t);
      const patch = {};
      for (const [key, target] of Object.entries(active.to)) {
        const from = active.from[key];
        if (key === 'camBearing') patch[key] = lerpAngle(from, target, e);
        else if (key === 'camDist') patch[key] = Math.exp(lerp(Math.log(from), Math.log(target), e));
        else patch[key] = lerp(from, target, e);
      }
      store.set(patch, { source: 'fly' });
      if (active.t >= 1) active = null;
    },
  };
}

// ---------------------------------------------------------------------------
// Interface wiring
// ---------------------------------------------------------------------------

function wireInterface(deps) {
  const { store, motion, data, projection, rig, structures,
    readLocationView, initialName, closeTemporaryViews } = deps;

  const controls = buildControls(store, dom.studioGroups);
  const layerToggles = buildLayerToggles(store, dom.layerToggles);
  const presets = buildPresets(dom.presetList, (id) => visitPreset(id));
  buildQuickJumps(dom.quickJumps, (jump) => motion.flyTo(jump, { label: jump.name }));
  buildQuickJumps($('structureJumps'), (jump) => motion.flyTo(jump, { label: jump.name }),
    'structures');

  const dialogs = createDialogs(['about', 'shortcuts', 'share']);
  let viewName = initialName;
  if (viewName) toast(`Shared view: ${viewName}`);
  // Choosing another scene restages the view, so the shared name comes off.
  store.subscribe((_state, changed) => {
    if (changed.has('preset')) viewName = '';
  });

  // Share dialog: name the view (optional) and copy a link that carries the
  // whole state as a delta from its preset.
  const shareName = $('shareName');
  const shareUrl = $('shareUrl');
  const refreshShareUrl = () => {
    if (!shareUrl) return;
    shareUrl.textContent = buildShareUrl(window.location.href, store.get(), shareName?.value || '');
  };
  shareName?.addEventListener('input', refreshShareUrl);
  $('shareCopy')?.addEventListener('click', async () => {
    const name = cleanViewName(shareName?.value || '');
    viewName = name;
    const url = buildShareUrl(window.location.href, store.get(), name);
    try {
      await navigator.clipboard.writeText(url);
      toast(name ? `Link to "${name}" copied` : 'Link to this view copied');
    } catch {
      // Clipboard is blocked outside a secure context or without permission;
      // putting the URL in the address bar still lets the reader copy it.
      history.replaceState(null, '', url);
      toast('Link is in the address bar');
    }
    dialogs.close();
    api.syncViewDescription(store.get());
  });
  function openShareDialog() {
    if (shareName) shareName.value = viewName || '';
    refreshShareUrl();
    dialogs.open('share');
  }
  let captureFn = null;

  const landmarkByName = (name) => (data.landmarks?.landmarks || []).find((l) => l.n === name);
  const card = createCard({
    cards: data.landmarkCards?.cards || null,
    onFly: (name, record) => {
      if (record?.building) {
        motion.flyTo({ lon: record.lon, lat: record.lat,
          camDist: Math.min(store.value('camDist'), 1000) }, { label: name });
        return;
      }
      const landmark = landmarkByName(name);
      if (!landmark) return;
      if (landmark.viewPreset) { visitPreset(landmark.viewPreset); return; }
      motion.flyTo({ lon: landmark.lon, lat: landmark.lat,
        camDist: Math.min(store.value('camDist'), 3200) }, { label: name });
    },
    onChange: (name, record) => {
      const model = name && !record?.building && structures
        ? structures.modelByLandmark(name) : null;
      structures?.setSelectedModel(model ? model.index : -1);
      if (!record?.building) structures?.setSelectedBuilding(null);
    },
  });
  const compareLabels = {
    aerial: ['Aerial', 'Relief'],
    history: ['Present aerial', 'Selected era'],
    flood: ['Normal', 'Flood hazard'],
  };
  dom.compareSlider?.addEventListener('input', () => {
    store.set({ comparePosition: Number(dom.compareSlider.value) / 100 },
      { source: 'comparison' });
  });
  dom.compareClose?.addEventListener('click', () => {
    store.set({ compareMode: 'off' }, { source: 'comparison' });
  });
  function syncComparison(state) {
    const labels = compareLabels[state.compareMode];
    dom.compareBar.hidden = !labels;
    document.body.classList.toggle('compare-active', Boolean(labels));
    if (!labels) return;
    dom.compareLeft.textContent = labels[0];
    dom.compareRight.textContent = labels[1];
    const pct = Math.round(state.comparePosition * 100);
    dom.compareSlider.value = String(pct);
    dom.compareBar.style.setProperty('--compare-position', `${pct}%`);
  }
  const modelCount = $('aboutModelCount');
  if (modelCount) modelCount.textContent = String(structures?.landmarkModelCount || 0);

  const searchEntries = buildSearchIndex(data.places, data.landmarks,
    { cards: data.landmarkCards?.cards || {} });
  createSearch({
    input: dom.searchInput,
    results: dom.searchResults,
    entries: searchEntries,
    onSelect: (entry) => {
      if (entry.kind === 'preset') {
        visitPreset(entry.presetId);
      } else if (entry.kind === 'tour') {
        motion.setTour(entry.tourId);
        motion.play();
      } else if (entry.kind === 'era') {
        store.set({ era: entry.eraId }, { source: 'search' });
      } else if (entry.kind === 'flood') {
        store.set({ layers: { flood: true }, floodMode: entry.floodMode }, { source: 'search' });
        toast(entry.floodMode === 'slr'
          ? 'Sea level rise is on the map' : 'FEMA flood zones are on the map');
      } else if (entry.viewPreset) {
        visitPreset(entry.viewPreset);
      } else {
        motion.flyTo(entry.jump || entry, { label: entry.name });
      }
      if (entry.kind === 'landmark') card.open(entry.name, { focus: false });
    },
  });

  // ---- panels -------------------------------------------------------------
  const NARROW = window.matchMedia('(max-width: 1024px)');
  const sheets = [];

  function setupPanel(panel, toggle) {
    const body = panel.querySelector('.panel-body');
    function set(collapsed) {
      panel.classList.toggle('collapsed', collapsed);
      toggle.setAttribute('aria-expanded', String(!collapsed));
      const opener = $(panel === dom.studio ? 'openCustomize' : 'openExplore');
      opener?.setAttribute('aria-expanded', String(!collapsed));
      toggle.querySelector('.panel-toggle-label').textContent = collapsed ? 'Show' : 'Hide';
      if (body) {
        body.setAttribute('aria-hidden', String(collapsed));
        body.inert = collapsed;
      }
      // One drawer at a time keeps the map visible on every screen.
      if (!collapsed) {
        for (const other of sheets) if (other.panel !== panel) other.set(true);
      }
      document.body.classList.toggle('sheet-open',
        NARROW.matches && sheets.some((sh) => !sh.panel.classList.contains('collapsed')));
    }
    toggle.addEventListener('click', () => set(!panel.classList.contains('collapsed')));
    const api = { panel, set, isCollapsed: () => panel.classList.contains('collapsed') };
    sheets.push(api);
    set(true);   // Open on the map; controls are available on demand.
    return api;
  }
  const studioPanel = setupPanel(dom.studio, dom.studioToggle);
  const shotsPanel = setupPanel(dom.shots, dom.shotsToggle);
  $('openExplore').addEventListener('click', () => shotsPanel.set(!shotsPanel.isCollapsed()));
  $('openCustomize').addEventListener('click', () => studioPanel.set(!studioPanel.isCollapsed()));
  document.querySelector('.skip-link').addEventListener('click', event => {
    event.preventDefault();
    studioPanel.set(false);
    dom.studioToggle.focus({ preventScroll: true });
  });
  let inspectionSnapshot = null;
  function visitPreset(id) {
    if (inspectionSnapshot) setInspection(false);
    if (id === HOME_PRESET) store.set({ diorama: 1, photoMode: 'auto', era: 'present', compareMode: 'off' },
      { source: 'home' });
    motion.toPreset(id);
  }
  function setInspection(enabled) {
    motion.stop();
    if (enabled && !inspectionSnapshot) {
      inspectionSnapshot = structuredClone(store.get());
      const pose = rig.pose();
      store.set({ camLon: pose.lon, camLat: pose.lat, camPitch: 12, camDist: 350,
        exaggeration: 1, era: 'present', compareMode: 'off', labelDensity: 0.65,
        layers: { imagery: true, terrain: true, structures: false,
          places: false, landmarks: false, contours: false, parks: false, water: false, flood: false },
      }, { source: 'inspection' });
      studioPanel.set(true); shotsPanel.set(true);
    } else if (!enabled && inspectionSnapshot) {
      const pose = rig.pose(), saved = inspectionSnapshot;
      inspectionSnapshot = null;
      store.set({ ...saved, camLon: pose.lon, camLat: pose.lat }, { source: 'inspection' });
    }
    syncInspectionButton();
  }
  function syncInspectionButton() {
    const enabled = !!inspectionSnapshot;
    document.body.classList.toggle('street-inspection', enabled);
    $('btnInspect').setAttribute('aria-pressed', String(enabled));
    $('btnInspect').textContent = enabled ? 'Exit inspection' : 'Street inspection';
  }
  $('btnInspect').addEventListener('click', () => setInspection(!inspectionSnapshot));
  store.subscribe((state, changed) => {
    if (inspectionSnapshot && (changed.has('preset') || state.era !== 'present')) {
      inspectionSnapshot = null;
      syncInspectionButton();
    }
  });
  $('storyArchitecture').addEventListener('click', () => visitPreset('architecture'));
  $('storyTour').addEventListener('click', () => {
    motion.setTour('rivers'); motion.play();
  });

  // ---- timeline -----------------------------------------------------------
  const tourSelect = $('tourSelect');
  for (const tour of TOURS) {
    const option = document.createElement('option');
    option.value = tour.id;
    option.textContent = tour.name;
    option.title = tour.blurb;
    tourSelect.appendChild(option);
  }
  tourSelect.value = motion.tour.id;
  tourSelect.addEventListener('change', () => motion.setTour(tourSelect.value));

  function buildMarkers(tour) {
    dom.timelineShots.innerHTML = '';
    const total = tourDuration(tour);
    tour.shots.forEach((shot, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'timeline-shot';
      b.title = shot.caption?.title || getPreset(shot.preset)?.name || shot.preset;
      b.setAttribute('aria-label', `Jump to ${b.title}`);
      b.style.left = `${(tourShotStart(tour, i) / total) * 100}%`;
      b.addEventListener('click', (event) => {
        event.stopPropagation();
        motion.seek(tourShotStart(tour, i));
        motion.play();
      });
      dom.timelineShots.appendChild(b);
    });
  }
  buildMarkers(motion.tour);
  dom.timelineTime.textContent = `0:00 / ${formatClock(motion.duration)}`;

  dom.btnPlay.addEventListener('click', () => motion.toggle());
  $('btnPrevShot').addEventListener('click', () => motion.step(-1));
  $('btnNextShot').addEventListener('click', () => motion.step(1));
  dom.timelineTrack.addEventListener('click', (event) => {
    const rect = dom.timelineTrack.getBoundingClientRect();
    motion.seek(((event.clientX - rect.left) / rect.width) * motion.duration);
  });

  dom.timelineTrack.addEventListener('keydown',event => {
    if (event.target!==dom.timelineTrack) return;
    const next=timelineSeek(event.key,motion.tourTime,motion.duration);
    if (next===null) return;
    event.preventDefault(); event.stopPropagation(); motion.pause(); motion.seek(next);
  });
  const captionEl = $('caption');
  const captionTitle = $('captionTitle');
  const captionText = $('captionText');
  const captionSource = $('captionSource');
  let lastCaption = null;
  let lastTour = motion.tour;

  motion.onChange(({ playing, tourTime, tour, caption }) => {
    if (tour !== lastTour) {
      lastTour = tour;
      buildMarkers(tour);
      if (tour.id === 'personal' && !tourSelect.querySelector('[value=personal]')) {
        tourSelect.add(new Option(tour.name, tour.id));
      }
      if (tourSelect.value !== tour.id) tourSelect.value = tour.id;
    }
    dom.btnPlay.setAttribute('aria-pressed', String(playing));
    dom.btnPlay.setAttribute('aria-label', playing ? `Pause ${tour.name}` : `Play ${tour.name}`);
    dom.playIcon.textContent = playing ? '❚❚' : '▶';
    const total = tourDuration(tour) || 1;
    dom.timelineFill.style.width = `${(tourTime / total) * 100}%`;
    dom.timelineTime.textContent = `${formatClock(tourTime)} / ${formatClock(total)}`;
    const frame = tourFrame(tour, tourTime);
    [...dom.timelineShots.children].forEach((node, i) => {
      node.setAttribute('aria-current', String(frame?.index === i));
    });

    // Captions only change when the shot does, so the live region is not
    // re-announced every frame.
    if (caption !== lastCaption) {
      lastCaption = caption;
      if (caption) {
        captionTitle.textContent = caption.title;
        captionText.textContent = caption.text;
        captionSource.textContent = caption.source ? `Source: ${caption.source}` : '';
        captionEl.hidden = false;
      } else {
        captionEl.hidden = true;
      }
    }
  });

  // ---- cinema mode ----------------------------------------------------------
  // Everything but the map and the captions goes away. The tour keeps its
  // controls in a small cluster that fades with the cursor.
  let cinema = false;
  let cursorTimer = 0;
  let sheetsBeforeCinema = [];
  const cinemaBar = $('cinemaBar');
  const setCinema = (on) => {
    cinema = !!on;
    document.body.classList.toggle('cinema', cinema);
    cinemaBar.hidden = !cinema;
    $('btnCinema').setAttribute('aria-pressed', String(cinema));
    $('mbCinema').setAttribute('aria-pressed', String(cinema));
    if (cinema) {
      // Desktop panels are simply hidden by CSS and come back untouched. On a
      // phone an open sheet also hides the caption (body.sheet-open), so the
      // sheets are put away for the show and restored on exit.
      sheetsBeforeCinema = NARROW.matches ? sheets.filter((sh) => !sh.isCollapsed()) : [];
      for (const sh of sheetsBeforeCinema) sh.set(true);
      card.close();
      $('cinemaPlay').focus();
      armCursorTimer();
    } else {
      document.body.classList.remove('hide-cursor');
      clearTimeout(cursorTimer);
      for (const sh of sheetsBeforeCinema) sh.set(false);
      sheetsBeforeCinema = [];
      syncMobileBar();
      $('btnCinema').focus();
    }
  };
  function armCursorTimer() {
    document.body.classList.remove('hide-cursor');
    clearTimeout(cursorTimer);
    cursorTimer = setTimeout(() => {
      if (cinema) document.body.classList.add('hide-cursor');
    }, 2600);
  }
  window.addEventListener('pointermove', () => { if (cinema) armCursorTimer(); }, { passive: true });
  $('btnCinema').addEventListener('click', () => setCinema(!cinema));
  $('cinemaExit').addEventListener('click', () => setCinema(false));
  $('cinemaPlay').addEventListener('click', () => motion.toggle());
  $('cinemaPrev').addEventListener('click', () => motion.step(-1));
  $('cinemaNext').addEventListener('click', () => motion.step(1));
  motion.onChange(({ playing }) => {
    $('cinemaPlay').textContent = playing ? '❚❚' : '▶';
    $('mbPlay').setAttribute('aria-pressed', String(playing));
    $('mbPlay').querySelector('span').textContent = playing ? '❚❚' : '▶';
  });

  // ---- phone toolbar --------------------------------------------------------
  const sheetButtons = [[$('mbShots'), sheets.find((sh) => sh.panel === dom.shots)],
    [$('mbStudio'), sheets.find((sh) => sh.panel === dom.studio)]];
  function syncMobileBar() {
    for (const [btn, sh] of sheetButtons) btn.setAttribute('aria-pressed', String(!sh.isCollapsed()));
  }
  for (const [btn, sh] of sheetButtons) {
    btn.addEventListener('click', () => { sh.set(!sh.isCollapsed()); syncMobileBar(); });
  }
  for (const sh of sheets) sh.panel.querySelector('.panel-toggle').addEventListener('click', syncMobileBar);
  $('mbHome').addEventListener('click', () => visitPreset(HOME_PRESET));
  $('mbPlay').addEventListener('click', () => motion.toggle());
  $('mbCinema').addEventListener('click', () => setCinema(true));

  // ---- top bar actions ----------------------------------------------------
  $('btnHome').addEventListener('click', () => visitPreset(HOME_PRESET));
  $('btnAbout').addEventListener('click', () => dialogs.open('about'));
  $('btnKeys').addEventListener('click', () => dialogs.open('shortcuts'));
  $('btnFull').addEventListener('click', toggleFullscreen);
  $('btnShot').addEventListener('click', () => saveScreenshot(captureFn, store));
  $('btnShare').addEventListener('click', () => api.openShare());
  // Phones have no header share button; the studio sheet carries one.
  $('btnShareStudio')?.addEventListener('click', () => api.openShare());
  $('btnReset').addEventListener('click', () => {
    motion.stop();
    store.reset({ source: 'ui' });
    toast('Everything back to defaults');
  });
  dom.degradedClose?.addEventListener('click', () => { dom.degraded.hidden = true; });

  dom.obStart?.addEventListener('click', () => {
    dom.onboarding.hidden = true;
    markSeen();
  });
  dom.obTour?.addEventListener('click', () => {
    dom.onboarding.hidden = true;
    markSeen();
    motion.play();
  });

  const spacing = data.terrain?.stats?.sampleSpacingM;
  const spacingNode = $('aboutSpacing');
  if (spacingNode && spacing) spacingNode.textContent = `${spacing} m`;

  // ---- keyboard -----------------------------------------------------------
  window.addEventListener('keydown', (event) => {
    if (document.querySelector('dialog[open]') || !mapShortcutAllowed(event)) return;
    if (dialogs.openId && event.key !== 'Escape') return;

    const key = event.key;
    const shift = event.shiftKey;

    if (key >= '1' && key <= String(Math.min(9, PRESETS.length))) {
      visitPreset(PRESETS[Number(key) - 1].id);
      event.preventDefault();
      return;
    }

    switch (key) {
      case ' ':
        motion.toggle();
        event.preventDefault();
        break;
      case 'h': case 'H':
        visitPreset(HOME_PRESET);
        break;
      case 'f': case 'F':
        toggleFullscreen();
        break;
      case 'i': case 'I':
        setInspection(!inspectionSnapshot);
        break;
      case 'v': case 'V':
        setCinema(!cinema);
        break;
      case 'p': case 'P':
        saveScreenshot(captureFn, store);
        break;
      case 'c': case 'C':
        studioPanel.set(!studioPanel.isCollapsed());
        break;
      case 'l': case 'L': {
        const on = store.isLayerOn('places') || store.isLayerOn('landmarks');
        store.set({ layers: { places: !on, landmarks: !on } }, { source: 'key' });
        break;
      }
      case '[':
        motion.step(-1);
        break;
      case ']':
        motion.step(1);
        break;
      case '/':
        dom.searchInput.focus();
        dom.searchInput.select();
        event.preventDefault();
        break;
      case '?':
        dialogs.open('shortcuts');
        event.preventDefault();
        break;
      case 'Escape':
        if (card.openName) card.close();
        else if (inspectionSnapshot) setInspection(false);
        else if (cinema) setCinema(false);
        else motion.stop();
        break;
      case '+': case '=':
        rig.nudge({ zoom: 1 / 1.25 });
        break;
      case '-': case '_':
        rig.nudge({ zoom: 1.25 });
        break;
      case 'ArrowUp':
        rig.nudge(shift ? { pitch: 3 } : { panY: -60 });
        event.preventDefault();
        break;
      case 'ArrowDown':
        rig.nudge(shift ? { pitch: -3 } : { panY: 60 });
        event.preventDefault();
        break;
      case 'ArrowLeft':
        rig.nudge(shift ? { bearing: -5 } : { panX: -60 });
        event.preventDefault();
        break;
      case 'ArrowRight':
        rig.nudge(shift ? { bearing: 5 } : { panX: 60 });
        event.preventDefault();
        break;
      default:
        break;
    }
  });

  // ---- URL sync -----------------------------------------------------------
  let hashTimer = 0;
  const stopUrlSync = store.subscribe(state => {
    clearTimeout(hashTimer);
    if (state.lastChangeSource === 'hash') return;
    const href = window.location.href;
    hashTimer = setTimeout(() => {
      if (window.location.href !== href) return;
      const url = buildShareUrl(href, store.get(), viewName);
      if (url !== href) history.replaceState(history.state, '', url);
    }, 350);
  });
  function restoreLocation() {
    clearTimeout(hashTimer);
    const view = readLocationView(window.location.hash);
    if (!view) return;
    restoreView(view.state, view.name, 'hash');
    clearTimeout(hashTimer);
  }
  function restoreView(state, name, source) {
    if (inspectionSnapshot) {
      inspectionSnapshot = null;
      syncInspectionButton();
    }
    closeTemporaryViews();
    motion.stop();
    store.set(state, { source });
    api.setViewName(name);
  }
  window.addEventListener('hashchange', restoreLocation);

  // ---- readout ------------------------------------------------------------
  let fps = 0;
  let readoutClock = 0;
  let photographicReadout = false;

  function writeReadout(node, value) {
    if (node.textContent !== value) node.textContent = value;
  }

  const api = {
    layerToggles,
    visitPreset,
    store,
    openCard(name, options) { return card.open(name, options); },
    openBuilding(name, record, options) { return card.openCustom(name, record, options); },
    closeCard() { card.close(); },
    get cardName() { return card.openName; },
    syncControls(state) {
      controls.sync(state);
      layerToggles.sync(state);
      presets.sync(state);
      syncComparison(state);
      this.syncViewDescription(state);
    },
    syncViewDescription(state) {
      const preset = getPreset(state.preset);
      // A shared link can carry a name; it heads the readout until a preset
      // restages the view.
      const away=awayFromPreset(preset,state,projection);
      writeReadout(dom.outPreset, viewName || (away ? 'Exploring the Delaware Valley' : preset.name));
      writeReadout(dom.outBlurb, photographicReadout
        ? 'Photographic buildings, trees and streets from captured aerial imagery. '
          + 'Zoom out to return to the relief diorama.' : viewName
        ? (preset ? `${preset.name}, shared by link.` : 'A named view shared by link.')
        : (away ? 'Follow the mapped streets and terrain. '
          + 'Use the locator to find your way back.' : preset.blurb));
    },
    get viewName() { return viewName; },
    setViewName(name) { viewName = cleanViewName(name); this.syncViewDescription(store.get()); },
    openShare() { openShareDialog(); },
    setFps(value) { fps = value; },
    setCapture(fn) { captureFn = fn; },

    updateReadout({ pose, groundY, viewH, dt, exaggeration, photographic = false }) {
      if (photographic !== photographicReadout) {
        photographicReadout = photographic;
        this.syncViewDescription(store.get());
      }
      readoutClock += dt;
      if (readoutClock < 0.1) return;
      readoutClock = 0;

      const state = store.get();
      const exag = exaggeration;
      const elevation = exag > 0 ? groundY / exag : 0;
      const modelNote = $('dioramaStatus');
      if (modelNote) {
        const archiveYear = $('archiveYear')?.value || 'off';
        const hidden = !state.diorama || state.era !== 'present' || state.compareMode !== 'off';
        if (modelNote.hidden !== hidden) modelNote.hidden = hidden;
        writeReadout(modelNote, archiveYear !== 'off' ? `${archiveYear} AERIAL SURVEY · TODAY’S TERRAIN`
          : pose.dist > 9000
          ? `MINIATURE LANDSCAPE · ${exag.toFixed(1)}× relief`
          : state.layers.structures ? 'NEIGHBORHOOD MODEL · MAPPED FOOTPRINTS' : 'AERIAL INSPECTION');
      }
      const mpp = metersPerPixel(pose.dist, pose.fov, viewH);

      writeReadout(dom.outCoords, formatLatLon(pose.lat, pose.lon));
      writeReadout(dom.outElev, `${Math.round(elevation)} m`);
      writeReadout(dom.outBearing, `${Math.round(pose.bearing)}° ${compassPoint(pose.bearing)}`);
      writeReadout(dom.outPitch, `${Math.round(pose.pitch)}°`);
      writeReadout(dom.outZoom, `z${equivalentZoom(mpp, pose.lat).toFixed(1)}`);
      writeReadout(dom.outFps, fps ? String(Math.round(fps)) : '—');

      const bar = scaleBar(mpp, 120);
      dom.scaleLine.style.width = `${Math.round(bar.pixels)}px`;
      writeReadout(dom.scaleLabel, bar.label);
    },
  };
  const disposeSaved = wireSavedViews($('savedViews'), store,
    (state, name) => restoreView(state, name, 'saved-view'), () => viewName || dom.outPreset.textContent);
  api.dispose = () => {
    disposeSaved();
    stopUrlSync();
    clearTimeout(hashTimer);
    window.removeEventListener('hashchange', restoreLocation);
  };
  return api;
}

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------

/** Schematic landmark models, packed for the structures shader (or null). */
function packLandmarkModels(data, projection, sampleElevation) {
  let doc = data.landmarkModels;
  if (!doc || !Array.isArray(doc.models)) return null;
  for(const id of ['city-hall','independence-hall','museum-of-art'])doc=detailedLandmarks(doc,id);
  const anchors = new Map((data.landmarks?.landmarks || []).map((l) => [l.n, { lon: l.lon, lat: l.lat }]));
  return buildLandmarkModels(doc, {
    anchors,
    toWorld: (lon, lat) => [projection.lonToX(lon), projection.latToZ(lat)],
    groundAt: (x, z) => sampleElevation(projection.xToLon(x), projection.zToLat(z)),
  });
}

/** The About panel quotes the manifest so its numbers cannot drift. */
function fillStructureFacts(manifest, structures) {
  const set = (id, text) => {
    const node = $(id);
    if (node) node.textContent = text;
  };
  const counts = manifest.sourceCounts || {};
  const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
  const pct = (k) => `${Math.round(((counts[k] || 0) / total) * 100)}%`;
  set('aboutBuildingCount', (manifest.totals?.buildings || 0).toLocaleString());
  set('aboutMeasuredPct', pct('measured'));
  set('aboutEstimatedPct',
    `${Math.round((((counts.levels || 0) + (counts.default || 0)) / total) * 100)}%`);
  set('aboutCuratedCount', String(counts.curated || 0));
  set('aboutBridgeCount', String((structures?.bridges || []).length));
  const dated = manifest.dated || {};
  set('aboutDatedCurated', String(dated.curated ?? 0));
  set('aboutDatedOsm', String(dated.osm ?? 0));
  set('aboutUndated', (dated.undated ?? 0).toLocaleString());
  set('aboutBridgeNames', (structures?.bridges || []).map((b) => b.name).join(', '));
}

function formatClock(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function toggleFullscreen() {
  const el = document.documentElement;
  if (!document.fullscreenElement) {
    el.requestFullscreen?.().catch(() => toast('Fullscreen was refused by the browser'));
  } else {
    document.exitFullscreen?.();
  }
}

function saveScreenshot(captureFn, store) {
  if (!captureFn) return;
  try {
    const canvas = captureFn();
    const captureState=store.get();
    if (!canvas.toBlob) {
      toast('This browser cannot export the canvas');
      return;
    }
    canvas.toBlob((blob) => {
      if (!blob) {
        toast('Could not capture the frame');
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = captureName(captureState,stamp());
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      toast('Saved a PNG of this view');
    }, 'image/png');
  } catch (error) {
    console.warn('[philly-relief] screenshot failed:', error);
    toast('Could not capture the frame');
  }
}

function stamp() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`
    + `-${pad(d.getHours())}${pad(d.getMinutes())}`;
}

function showBanner(status) {
  if (!dom.degraded) return;
  dom.degradedTitle.textContent = status.title;
  dom.degradedMessage.textContent = status.message;
  dom.degraded.hidden = false;
}

function finishLoading() {
  setProgress(1, 'Ready');
  document.body.classList.remove('map-loading');
  dom.loading?.classList.add('done');
  setTimeout(() => dom.loading?.remove(), 800);
}

function readSeen() {
  try {
    return localStorage.getItem(ONBOARD_KEY) === '1';
  } catch {
    return false;   // private mode; showing the intro again is harmless
  }
}

function markSeen() {
  try {
    localStorage.setItem(ONBOARD_KEY, '1');
  } catch {
    /* storage unavailable; nothing to do */
  }
}

boot().catch((error) => {
  console.error('[philly-relief] failed to start:', error);
  showBanner({
    title: 'The map could not start',
    message: `Something went wrong while loading: ${error.message}. `
      + 'Reloading the page usually clears it.',
  });
  finishLoading();
});
