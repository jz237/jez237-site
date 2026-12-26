// grain.js
var $ = (s2) => document.querySelector(s2), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
function smooth(a, b, x) {
  let t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}
function random(seed = 46) {
  return () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
}
function surface(w, h = w, options) {
  let c2 = document.createElement("canvas");
  return c2.width = w, c2.height = h, c2.getContext("2d", options);
}
function line(g, color, x, y, u, v, width = 1) {
  g.strokeStyle = color, g.lineWidth = width, g.beginPath(), g.moveTo(x, y), g.lineTo(u, v), g.stroke();
}

// decode.js
var capable, lab, disabled = !1, number = 0, jobs = /* @__PURE__ */ new Map();
function closeLab() {
  disabled = !0, lab?.terminate(), lab = null;
  for (let resolve of jobs.values()) resolve(null);
  jobs.clear();
}
if (globalThis.Worker && globalThis.createImageBitmap)
  try {
    lab = new Worker(new URL("./lab.js", import.meta.url), { name: "Market Street • darkroom" }), lab.onerror = closeLab, lab.onmessageerror = closeLab, lab.onmessage = ({ data: { id, sheet: sheet2 } }) => {
      let job = jobs.get(id);
      job ? (jobs.delete(id), job(sheet2)) : sheet2?.close();
    };
  } catch {
    closeLab();
  }
else disabled = !0;
async function develop(blob, options, cut) {
  if (!disabled)
    try {
      let id = number++, image = await new Promise((resolve) => {
        let until = setTimeout(closeLab, 12e3);
        jobs.set(id, (b) => {
          clearTimeout(until), resolve(b);
        }), lab.postMessage({ id, blob, options, cut });
      });
      if (image) return image;
    } catch {
      closeLab();
    }
  return createImageBitmap(blob, ...cut, options);
}
async function canFlip() {
  if (!globalThis.createImageBitmap) return !1;
  try {
    let c2 = document.createElement("canvas");
    c2.width = 2, c2.height = 2;
    let g = c2.getContext("2d", { willReadFrequently: !0 });
    g.fillStyle = "#f00", g.fillRect(0, 0, 2, 1), g.fillStyle = "#00f", g.fillRect(0, 1, 2, 1);
    let b = await createImageBitmap(c2, { imageOrientation: "flipY", premultiplyAlpha: "none" });
    return g.drawImage(b, 0, 0), b.close(), g.getImageData(0, 0, 1, 1).data[2] > 220;
  } catch {
    return !1;
  }
}
var sheets = /* @__PURE__ */ new Map();
async function source(src) {
  let res = await fetch(src);
  if (!res.ok) throw Error(src + " HTTP " + res.status);
  return res.blob();
}
function sheet(src) {
  if (!sheets.has(src)) {
    let blob = source(src);
    blob.catch(() => sheets.delete(src)), sheets.set(src, blob);
  }
  return sheets.get(src);
}
async function negative(src, limit, cut = []) {
  if (src !== "scene/emulsion.webp" && await (capable ?? (capable = canFlip()))) {
    let blob = await (cut.length ? sheet(src) : source(src));
    try {
      let options = { imageOrientation: "flipY", premultiplyAlpha: "none", colorSpaceConversion: "none" };
      return limit && (options.resizeWidth = limit, options.resizeQuality = "high"), await develop(blob, options, cut);
    } catch {
    }
  }
  let im = new Image();
  if (im.decoding = "async", im.src = src, await im.decode(), cut.length) {
    let region = document.createElement("canvas");
    return region.width = cut[2], region.height = cut[3], region.getContext("2d").drawImage(im, ...cut, 0, 0, region.width, region.height), region;
  }
  if (!limit || im.width <= limit) return im;
  let scaled = document.createElement("canvas");
  return scaled.width = limit, scaled.height = Math.round(im.height * limit / im.width), scaled.getContext("2d").drawImage(im, 0, 0, limit, scaled.height), scaled;
}

// contact-cuts.js
var pieces = [
  [0, 0, 576, 576],
  [0, 576, 864, 528],
  [576, 0, 576, 576],
  [864, 576, 864, 528],
  [1152, 0, 576, 576]
], settings = [
  [0, 0, 608, 608],
  [0, 608, 912, 608],
  [608, 0, 608, 608],
  [912, 608, 912, 608],
  [1216, 0, 608, 608]
], ornaments = [0, 1104, 1728, 144];
function register(tex, size, cut) {
  if (!cut) {
    tex.repeat.set(1, 1), tex.offset.set(0, 0);
    return;
  }
  let [x, y, w, h] = cut, [width, height] = size;
  tex.repeat.set(width / w, height / h), tex.offset.set(-x / w, (y + h - height) / h);
}

// stockroom.js
var near = ["coachskin", "lifting", "setts", "cement", "scraps", "across", "displays", "saloon", "carcards", "dispatch", "smallads", "tramwork", "riders", "posy", "evidence", "benches", "table", "dinnerware", "backbar", "relay", "selvage", "benchRoom", "optical", "postbag", "edition", "deckle", "lodgings", "shades", "masonry", "belfry", "rivets", "duck"], far = ["skyline", "river", "garment", "civic", "eastView", "westView", "sky"], paper = ["pulp", "emulsion"], portraits = Array.from({ length: 27 }, (_, i) => "walk" + (i + 1)), core = [...paper, ...near, ...far], prep = /* @__PURE__ */ new Map(), entries = [], progress = 0, report, expected = 0, concurrent = 0, spent = !1, arrival = 0, received = 0, small = matchMedia("(pointer:coarse)").matches || innerWidth <= 740, reduced = matchMedia("(prefers-reduced-motion:reduce)").matches, longShot = /* @__PURE__ */ new Set([...far, "across", "displays", "scraps", "saloon", "relay"]);
function projection(src) {
  if (!small) return src;
  let [group, file] = src.split("/"), name = file.slice(0, -5);
  return (group === "proofs" ? !name.startsWith("walk") || Number(name.slice(4)) <= 21 : longShot.has(name)) ? "far/" + file : src;
}
function observe(callback) {
  report = callback, report(progress, expected);
}
function warm(src) {
  if (!prep.has(src)) {
    let path = projection(src), p = negative(path).then((im) => {
      let resource = performance.getEntriesByName(new URL(path, document.baseURI).href).at(-1);
      return received += resource?.encodedBodySize || 0, progress++, report?.(progress, expected), im;
    });
    p.catch(() => {
    }), prep.set(src, p);
  }
  return prep.get(src);
}
function prepare(names) {
  let files = core.filter((k) => k !== "emulsion" || !reduced).map((k) => "scene/" + k + ".webp");
  reduced || files.push("scene/fringe.webp"), files.push("scene/counter.webp");
  for (let k of [...names, ...portraits]) files.push("proofs/" + k + ".webp");
  expected = files.length, arrival = performance.now();
  for (let file of files) warm(file);
  report?.(progress, expected);
}
var reserve;
function leadTime(ms) {
  reserve = Math.max(0, ms - 150) * 4.8;
}
function exposed() {
  if (!expected) return !1;
  if (progress >= expected) return !0;
  if (reserve === void 0) return !1;
  let bytes = small ? 466e4 : 597e4, ms = performance.now() - arrival;
  return ms > 95 && received > 36e4 && ms * (bytes - received) < ((small ? 2880 : 2420) - reserve) * received;
}
function imageFor(url) {
  let local = url.startsWith("walls/") || url.startsWith("people/") ? "proofs/" + url.split("/")[1] : url;
  return prep.has(local) ? prep.get(local) : negative(local, small && local.endsWith("Bay.webp") ? 960 : 0);
}
function remember(url, tex) {
  let key = url.split("/")[1].split(".")[0], section = url.split("/")[0], type = section === "scene" ? core.includes(key) ? "detail" : null : section;
  if (!type || !["walls", "people", "detail"].includes(type)) return;
  let slot = { tex, type, key, base: tex.image, path: type + "/" + key + ".webp", score: 0, range: 1 / 0 };
  entries.push(slot), tex.userData.record = entries.length - 1;
}
var currentWall = "";
function upstairs(aim) {
  let next = aim?.wall || "";
  currentWall !== next && (currentWall = next, last = -1);
}
function inFocus() {
  return currentWall && !entries.some((row) => row.key === currentWall && row.hi) ? !1 : entries.some((row) => row.key === "lodgings" && row.hi) && entries.some((row) => row.key === "shades" && row.hi) && entries.some((row) => row.key === "masonry" && row.hi);
}
function anchor(tex, x, z) {
  let page = entries[tex.userData.record];
  page && (page.x = x, page.z = z);
}
function visible(tex, range) {
  let page = entries[tex.userData.record];
  page && (page.range = range);
}
function discardMacro() {
  spent = !0, prep.delete("scene/fringe.webp");
  for (let row of entries) row.key === "emulsion" && (row.hi?.close?.(), row.hi = null, row.base = null, row.tex.image = null, prep.delete("scene/emulsion.webp"));
}
var stockBindings = () => entries.flatMap((row) => [row.tex, row.tools]), settled = () => concurrent === 0, stats = () => ({
  hi: entries.filter((e) => e.hi).map((e) => e.key),
  failed: entries.filter((e) => e.missed).map((e) => e.key),
  active: concurrent
});
function contact(evidence, benches, tools) {
  if (!small) return null;
  let a = entries[evidence.userData.record], b = entries[benches.userData.record];
  return a.size = [1728, 1248], b.size = [1824, 1216], a.tools = tools, (i) => {
    a.station !== i && (release(a), release(b), a.station = b.station = i, a.cut = pieces[i], b.cut = settings[i], a.score = b.score = 0, last = -1);
  };
}
function install(row, image) {
  row.tex.image !== image && (row.tex.dispose(), row.tex.image = image, row.tex.needsUpdate = !0);
}
function release(row) {
  row.hi && (row.size && register(row.tex, row.size, null), install(row, row.base), row.hi.close?.(), row.hi = null);
}
async function bring(row, outgoing, renderer) {
  row.loading = !0, concurrent++;
  try {
    let cut = row.cut;
    if (row.tools) {
      let strip = await negative(row.path, 0, ornaments), map = row.tools;
      map.dispose(), map.image = strip, register(map, row.size, ornaments), map.needsUpdate = !0, row.tools = null;
    }
    if (cut !== row.cut) return;
    let image = await negative(row.path, small && row.type === "walls" && row.key !== currentWall ? 1024 : 0, cut);
    if (spent && row.key === "emulsion" || row.score <= 0 || cut !== row.cut) {
      image.close?.();
      return;
    }
    outgoing && release(outgoing), cut && register(row.tex, row.size, cut), row.hi = image, install(row, image), !document.hidden && !renderer.getContext().isContextLost() && renderer.initTexture(row.tex);
  } catch {
    row.missed = !0;
  } finally {
    row.loading = !1, concurrent--;
  }
}
var limits = small ? { walls: 3, people: 2, detail: 4 } : { walls: 6, people: 5, detail: 13 };
function weighted(row, cam, look) {
  let { x, z } = cam.position, h = Math.min(2.2, 62 / cam.fov);
  if (row.type === "people") {
    let d = row.range;
    return d < 6.8 * h && (look.y > -0.46 || d < 2.56 * h && look.y > -0.95) ? 5.45 * h / Math.max(1.5, d) : 0;
  }
  if (row.type === "walls") {
    if (currentWall) return currentWall === row.key ? 22 : 0;
    let dx = row.x - x, dz = row.z - z;
    if (!Number.isFinite(dx)) return 0;
    let d = Math.hypot(dx, Math.max(0, Math.abs(dz) - 6.4)), face = (dx * look.x + dz * look.z) / Math.max(0.5, Math.hypot(dx, dz));
    return d > 30 * h || face < -0.38 && d > 6.68 ? 0 : (12 + 6 * face) * h / Math.max(4, d);
  }
  switch (row.key) {
    case "lodgings":
    case "shades":
    case "masonry":
      return currentWall ? row.key === "masonry" ? 9.9 : 10.61 : look.y > (row.hi ? 0.069 : 0.121) && Math.abs(look.x) > 0.21 && z > -93 && z < 24 ? (row.key === "lodgings" ? 3.12 : 2.79) * h : 0;
    case "emulsion":
      return spent || small ? 0 : 3.5;
    case "optical": {
      let d = Math.hypot(x + 11.41, z + 5.92);
      return d < 6.55 * h ? 10.48 * h / Math.max(1.19, d) : 0;
    }
    case "benchRoom": {
      let d = Math.min(Math.hypot(x - 11.28, z + 21.26), Math.hypot(x + 11.19, z + 35.36));
      return d < 9.1 * h ? 8.17 * h / Math.max(1.39, d) : 0;
    }
    case "deckle": {
      let end = z < -61 && look.z < 0.56 && row.range < 21 * h ? 1.37 + (z < -74 ? 2.11 : 0) : 0, close = Math.abs(x) < 2.46 && look.y < -0.34 ? 1.6 + 0.6 * h : 0;
      return Math.max(end, close);
    }
    case "selvage":
      return z < -61 && z > -73 ? 1.17 : row.range < 5.47 * h ? look.y < -0.24 || h > 1.25 ? 2.22 : 0.961 : 0;
    case "setts":
      return small ? 0.626 : 1.52;
    case "cement":
      return Math.abs(x) > 4.8 ? 1.22 : 0.48;
    case "edition": {
      let d = Math.hypot(x - 9.425, z + 58.115);
      return d < 12 * h ? 8.94 * h / Math.max(1.22, d) : 0;
    }
    case "postbag": {
      let d = Math.min(Math.hypot(x - 7.7, z + 56), Math.hypot(x - 9.35, z + 58.16));
      return d < 8.3 * h ? 11.4 * h / Math.max(1.2, d) : 0;
    }
    case "evidence":
    case "benches": {
      let i = Math.max(0, Math.min(4, Math.round((-z - 8) / 16))), d = Math.hypot((i % 2 ? 7.7 : i === 2 ? -7.7 : -6.68) - x, (i === 0 ? -6.85 : -8 - i * 16) - z);
      return small && row.station !== i ? 0 : d < 7.5 ? (row.key === "evidence" ? 12 : 10) / Math.max(1, d) : row.hi ? 0.375 : 0;
    }
    case "backbar": {
      let d = Math.hypot(x - 11.88, z + 8.07);
      return d < 3.28 * h && look.z > -0.26 ? 4.65 * h / Math.max(1.48, d) : 0;
    }
    case "dinnerware": {
      let d = Math.hypot(x - 11.54, z + 9.12);
      return d < 5.1 * h ? 7.1 * h / Math.max(1.21, d) : 0;
    }
    case "table": {
      let d = Math.min(Math.hypot(x - 11.47, z + 9.19), Math.hypot(x + 11.13, z + 5.97));
      return d < 8.8 * h ? 7.5 * h / Math.max(1.18, d) : 0;
    }
    case "scraps":
      return Math.abs(x) > 5 ? 1.26 : 0.45;
    case "duck":
      return currentWall || look.y < 0.041 || Math.abs(x) < 4.16 ? 0 : (Math.sign(x) * look.x > -0.22 && look.y > 0.115 && Math.abs(x) > 6.29 ? 3.383 : look.y > 0.125 ? 0.911 : 0.488) * h;
    case "belfry":
      return look.z < -0.25 && (h > 1.18 || z < -34 || !small || look.y > 0.125) ? (look.y > 0.07 ? 4.7 : 1.47) * h : 0;
    case "skyline":
      return look.z < 0 && (!small || h > 1.2 || z < -42) ? 0.83 : 0;
    case "rivets":
      return look.z > 0.35 && (!small || h > 1.18 || look.y > 0.08) ? (look.y > 0.041 ? 4.67 : 1.58) * h : 0;
    case "river":
      return look.z > 0.32 && (!small || h > 1.26) ? look.y > 0.031 && h > 1.28 ? 1.375 * h : 0.74 : 0;
    case "pulp":
      return small ? 0 : 0.37;
    case "across":
      return !small && Math.abs(look.x) > 0.49 ? 0.85 : 0;
    case "sky":
      return small ? 0 : 0.24;
    case "garment":
    case "civic":
      return small ? 0 : 0.31;
    case "eastView":
      return look.z > 0.65 && h > 1.84 && Math.abs(look.y) < 0.08 ? 2.5 * h : !small && look.z > 0.05 ? 0.39 : 0;
    case "westView":
      return look.z < -0.65 && h > 1.84 && Math.abs(look.y) < 0.08 ? 2.4 * h : !small && look.z < -0.05 ? 0.53 : 0;
    case "relay":
      return row.range < 8.38 * h ? 8 * h / Math.max(1.3, row.range) : 0;
    case "carcards":
      return row.range < 2.85 * h ? 6.13 * h / Math.max(1.23, row.range) : 0;
    case "smallads":
      return row.range < 0.817 ? 9.55 : 0;
    case "dispatch":
      return row.range < 2.07 * h ? 7.26 * h / Math.max(1.2, row.range) : 0;
    case "tramwork":
      return row.range < 4.58 * h ? 6.15 * h / Math.max(1.21, row.range) : 0;
    case "posy":
      return row.range < 4.1 * h ? 6.85 * h / Math.max(1.38, row.range) : 0;
    case "lifting":
      return row.range < 10.96 * h ? 10.03 * h / Math.max(1.53, row.range) : 0;
    case "coachskin":
      return row.range < 3.23 * h ? 4.81 * h / Math.max(1.14, row.range) : 0;
    case "riders":
      return row.range < 10.8 * h ? 9 * h / Math.max(1.45, row.range) : 0;
    case "saloon":
      return row.range < 11 * h ? 8 * h / Math.max(1.2, row.range) : 0;
    case "displays":
      return small ? 0 : 0.54;
    default:
      return 0;
  }
}
var last = -1;
function refine(camera, look, t, renderer) {
  if (t - last < 0.32 && t >= last) return;
  last = t;
  let spare = { ...limits }, weak = {};
  for (let row of entries) {
    if (row.score = weighted(row, camera, look), (row.hi || row.loading) && spare[row.type]--, !row.hi) continue;
    let prev = weak[row.type];
    (!prev || row.score < prev.score) && (weak[row.type] = row);
  }
  if (concurrent >= (small ? 1 : 2)) return;
  let request = null, old = null;
  for (let row of entries) {
    if (!row.score || row.hi || row.loading || row.missed || request && request.score >= row.score) continue;
    let swap = spare[row.type] <= 0, worst = weak[row.type];
    swap && (concurrent || !worst || worst.score * 1.39 + 0.12 >= row.score) || (request = row, old = swap ? worst : null);
  }
  request && bring(request, old, renderer);
}

// story.js
var lines = {
  intro: [
    [0, "1946. A photograph survives where nothing else does."],
    [5.1, "Everything you are about to walk through was kept by paper alone."],
    [9.85, "Step in."]
  ],
  c1: [[0, "A lens cap, gone grey in the gutter."], [2.8, "He never minded losing the things that could be replaced."]],
  c2: [[0, "A dry-cleaning ticket, faded to whispers."], [3.3, "Tuesday. She would have worn the blue dress."]],
  c3: [[0, "A wedding band, dropped by the jeweler’s door and never claimed."]],
  c4: [[0, "A letter, sealed and unsent."], [2.7, "Some news is better carried by hand."]],
  c5: [[0, "One trolley token."], [2, "The last morning car rang its bell, and pulled away without him."]],
  final: [
    [0, "You have reached the edge of what survived."],
    [2.71, ""],
    [8.003, "The man you never saw… was the one holding the camera."],
    [12.46, "Walter took that picture because the street was about to change,"],
    [16.52, "and he wanted tomorrow to be able to visit today."]
  ]
}, durations = { intro: 11.33, c1: 6.78, c2: 6.78, c3: 4.64, c4: 5.85, c5: 6.46, final: 14.91 + 4.96 }, clues = [
  ["Lens cap", "Outside the camera shop", "Someone scratched a W into the leather. The same W is pressed into the edge of the print.", "A portrait lights up in the window."],
  ["Cleaning ticket", "By the blue dress", "No. 417 • Miss Rose Bell. Blue silk. To be collected Tuesday, before nine.", "Voices drift across Market Street."],
  ["Wedding band", "Beside the jeweler’s", "One of a pair. Inside: “W to R.” The jeweler’s envelope is dated today.", "The morning crowd stirs."],
  ["Sealed letter", "Beside the post office", "To Rose Bell. No stamp. Tucked under the flap, a clipping: “Last block on Market to come down Wednesday.”", "The engines turn over."],
  ["Trolley token", "At the Market Street stop", "One fare. The last car for City Hall left at nine. Someone stayed behind for one more exposure.", "The bell rings. Nine o’clock again."]
].map(([name, where, note, effect], i) => ({ name, where, note, effect, i, key: "c" + (i + 1), x: i === 0 ? -6.64 : i === 4 ? -6.688 : i % 2 ? 7.7 : -7.7, z: i === 0 ? -6.85 : -8 - 16 * i })), ending = {
  title: "Walter, behind the lens.",
  detail: "He met Rose at Table 17. One slice of cherry pie, two forks. On their wedding morning, he let the trolley go by to photograph the street the wreckers would take tomorrow.",
  letter: "Rose — I was late because I wanted us to be able to walk home again.",
  signed: "Walter"
};

// loss.js
var crown = [
  [1595, 22],
  [1643, 57],
  [1713, 64],
  [1762, 125],
  [1794, 119],
  [1835, 171],
  [1871, 181],
  [1914, 241],
  [2007, 266],
  [2094, 310]
], lower = [
  [1.53, 1.824, 1.824],
  [1.621, 1.518, 1.949],
  [1.825, 1.371, 2.023],
  [2.046, 1.311, 2.262],
  [2.201, 1.079, 2.302],
  [2.45, 1.041, 2.578],
  [2.668, 0.908, 2.61],
  [2.902, 0.836, 2.799],
  [3.15, 0.82, 2.731],
  [3.775, 0.761, 2.983],
  [4.31, 0.725, 3.013],
  [5.59, 1.066, 2.643],
  [6.516, 1.589, 2.289],
  [7.518, 1.625, 2.273],
  [8.376, 1.55, 2.64],
  [9.785, 1.179, 2.871],
  [11.55, 0.932, 2.52]
];
function notch(x) {
  let s2 = -x;
  if (s2 <= lower[0][0]) return { z: 1.824 + 3.174 * smooth(-1.53, 0.241, x), w: 0, k: 0 };
  let i = 1;
  for (; i < lower.length - 1 && lower[i][0] < s2; ) i++;
  let [a, lo, hi] = lower[i - 1], [b, m, n] = lower[i], k = Math.min(1, (s2 - a) / (b - a)), p = s2 * 21.1, r = 0.02 * Math.sin(p) + 0.032 * Math.sin(0.486 * p) + 0.013 * Math.sin(p * 2.87), far2 = lo + k * (m - lo) + r, near2 = hi + k * (n - hi) + 0.048 * Math.sin(p * 0.82) + 0.031 * Math.sin(0.27 * p);
  return { z: (far2 + near2) * 0.5, w: Math.max(0, (near2 - far2) * 0.5), k: 0 };
}

// cracks.js
var faults = [
  [0.42, 1, 0, 1.24],
  [-17, -1, 0, 1.24],
  [-34.2, 1, 1, 1.05],
  [-51.6, -1, 2, 0.95],
  [-66.9, 1, 3, 0.86],
  [-86.25, 0, 5, 1.32],
  [1.82, -1, 0, 1]
], downStreet = [6, 0, 1, 2, 3, 4, 5], sin = Math.sin;
function terminus(x) {
  let knot = 0.195 * sin(3.91 * x + 0.8) + 0.111 * sin(7.24 * x) + 0.07 * sin(10.69 * x) + 0.034 * sin(22.7 * x) + 0.022 * sin(54.2 * x);
  return -84.12 - 2.07 * smooth(-1.16, 0.99, x) - 0.335 * sin(x * 1.23) + knot;
}
function scar(i, x) {
  if (i === 5) return { z: terminus(x) - 1.4, w: 1.4, k: 5 };
  if (i === 6) return notch(x);
  if (i === 0 && x < 0) return { z: 0.42 - 0.938 * smooth(0.01, 1.349, -x), w: 0, k: 0 };
  let [at, sign, k, width] = faults[i], s2 = sign ? x * sign : Math.abs(x), a = smooth(1.03, 4.25, s2), p = x * 2.63 + i * 40, tooth = 0.072 * sin(p * 1.2) + 0.033 * sin(p * 3.71) + 0.018 * sin(p * 8.3) + 0.016 * sin(p * 16.72), z = at + (sign ? ((s2 - 5.8) * (i % 2 ? 0.49 : -0.41) + 0.38 * sin(s2 * 0.92 + i)) * a : 0.53 * sin(x * 0.86) + 0.027 * x * x) + tooth, spread = sign ? a * (0.48 + 0.055 * s2 + tooth + 0.12 * sin(p * 0.48)) : 1.7 + 0.4 * sin(p * 0.3);
  return { z, w: width * Math.max(0, spread), k };
}
function breach(x, z, heals, margin = 0.12) {
  for (let i = 0; i < faults.length; i++) {
    if (Math.abs(z - faults[i][0]) > 7.6 || i === 5) continue;
    let f = scar(i, x), w = f.w * (1 - heals[f.k]);
    if (w > 0.06 && Math.abs(z - f.z) < w + margin) return !0;
  }
  return !1;
}
var fy = 660 / Math.tan(60.25 * Math.PI / 360), s = Math.sin(0.042), c = Math.cos(0.042);
function exposed2(x, y, z) {
  let dy = y - 1.615, dz = z - 4, r = -(s * dy + c * dz);
  return [1056 + fy * x / r, 730 - fy * (c * dy - s * dz) / r];
}
var split = 1.24, entry = exposed2(split, 0, scar(0, split).z);

// spatial.js
function listener() {
  let x = 0, z = 0, s2 = 0, c2 = 1;
  function place(eye, yaw) {
    x = eye.x, z = eye.z, s2 = Math.sin(yaw), c2 = Math.cos(yaw);
  }
  function hear(u, v, radius = 7) {
    let a = u - x, b = v - z, d = Math.hypot(a, b), right = (a * c2 - b * s2) / Math.max(1.8, d), front = clamp(-(a * s2 + b * c2) / Math.max(1.1, d), -1, 1);
    return { range: d, pan: 0.87 * right, weight: (0.915 + 0.085 * front) / (1 + (d / radius) ** 2), front };
  }
  return { place, hear };
}
var goals = /* @__PURE__ */ new WeakMap();
function slide(param, v, ctx, lag = 0.082, accuracy = 1e-3) {
  if (!param || !Number.isFinite(v)) return;
  let old = goals.get(param);
  old != null && (old === v || v !== 0 && Math.abs(old - v) < accuracy) || (goals.set(param, v), param.setTargetAtTime(v, ctx.currentTime, lag));
}
function output(ctx, dest, pan = 0) {
  if (!ctx.createStereoPanner) return { node: dest };
  let bus = ctx.createStereoPanner();
  return bus.pan.value = clamp(pan, -1, 1), bus.connect(dest), { node: bus, position: bus.pan };
}

export {
  $,
  clamp,
  smooth,
  random,
  surface,
  line,
  crown,
  faults,
  downStreet,
  terminus,
  scar,
  breach,
  entry,
  negative,
  observe,
  prepare,
  leadTime,
  exposed,
  imageFor,
  remember,
  upstairs,
  inFocus,
  anchor,
  visible,
  discardMacro,
  stockBindings,
  settled,
  stats,
  contact,
  refine,
  listener,
  slide,
  output,
  lines,
  durations,
  clues,
  ending
};
