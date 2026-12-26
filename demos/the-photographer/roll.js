import {
  $,
  clamp,
  durations,
  entry,
  exposed,
  lines,
  observe,
  output,
  random,
  slide,
  smooth,
  surface
} from "./chunk.roll.js";

// dolly.js
var target = [entry[0] / 2112 - 0.5, entry[1] / 1510 - 0.5];
function dolly(pic, title, contact, desk) {
  let view, anim = [];
  function measure() {
    let style = getComputedStyle(pic), w = pic.clientWidth, h = pic.clientHeight, x = innerWidth * 0.5 - parseFloat(style.left), y = innerHeight * 0.5 - parseFloat(style.top);
    view = { w, h, x, y, fit: Math.max(innerWidth / (w * 0.93), innerHeight / (h * 0.86)), vw: innerWidth, vh: innerHeight };
  }
  function values(t, reduce) {
    let k = reduce ? 0 : smooth(0.35, 6, t), m = smooth(5.3, 7.7, t), size = (1 + k * (view.fit - 1)) * (1 + m * 4), gain2 = reduce ? 0 : smooth(5.31, 6.82, t), tx = target[0] * gain2, ty = target[1] * gain2, sx = view.x * k - size * view.w * tx, sy = view.y * k - size * view.h * ty;
    return { tr: "translate(calc(-50% + " + sx + "px),calc(-50% + " + sy + "px)) rotate(" + -5 * (1 - k) + "deg) scale(" + size + ")", size, tx, ty, opacity: 1 - smooth(0.04, 1.25, t), strip: 1 - k };
  }
  function hold() {
    if (anim.length) {
      for (let a of anim) a.cancel();
      anim = [], apply(values(push.now, !1));
    }
  }
  function apply({ tr, opacity, strip }) {
    pic.style.transform = tr, title.style.opacity = opacity, contact.style.opacity = strip;
  }
  function slide2(t) {
    let frames = Array.from({ length: 100 }, (_, i) => values(i * 5.3 / 99, !1)), options = { duration: 5300, fill: "both", easing: "linear" }, run = (element, steps) => {
      let a = element.animate(steps, options);
      a.currentTime = t * 1e3, anim.push(a);
    };
    run(pic, frames.map((v) => ({ transform: v.tr }))), run(title, frames.map((v) => ({ opacity: v.opacity }))), run(contact, frames.map((v) => ({ opacity: v.strip })));
  }
  function push(t, reduce) {
    push.now = t, (!view || view.vw !== innerWidth || view.vh !== innerHeight) && (hold(), measure());
    let frame = values(t, reduce);
    if (!reduce && t < 5.12 && pic.animate) {
      if (anim.length || slide2(t), Math.abs(anim[0].currentTime - t * 1e3) > 120)
        for (let a of anim) a.currentTime = t * 1e3;
    } else
      hold(), apply(frame);
    title.style.pointerEvents = t ? "none" : "", desk.style.opacity = 1 - smooth(reduce ? 1 : 5.77, reduce ? 2 : 6.08, t);
    let ratio = frame.size * Math.exp(1.97 * Math.max(0, t - 6.08) ** 2);
    push.center[0] = 0.5 + frame.tx, push.center[1] = 0.5 - frame.ty, push.field[0] = view.vw / (view.w * ratio), push.field[1] = view.vh / (view.h * ratio);
  }
  return push.now = 0, push.hold = hold, push.field = [1, 1], push.center = [0.5, 0.5], push;
}

// paper.js
async function makePrint() {
  let el = $("#print"), im = new Image();
  im.decoding = "async", im.src = "plates/torn.webp", await Promise.all([im.decode(), document.fonts.load("46px Hand").catch(() => {
  })]), el.width = im.naturalWidth, el.height = im.naturalHeight, el.getContext("2d").drawImage(im, 0, 0);
  let pic = $("#mount"), desk = $("#desk"), title = $("#title-card"), contact = $("#contact"), push = dolly(pic, title, contact, desk);
  return push.canvas = el, push;
}

// brass.js
var tau = 2 * Math.PI;
function disc(g, r) {
  g.beginPath(), g.arc(0, 0, r, 0, tau), g.closePath();
}
function collar(pixels) {
  let g = surface(pixels), rnd = random(413);
  g.translate(pixels / 2, pixels / 2), g.scale(pixels / 200, pixels / 200);
  let brass = g.createLinearGradient(-89, -59, 85, 67);
  [
    "#26160b",
    "#ad7036",
    "#ffe7a9",
    "#74502b",
    "#302215",
    "#af7332",
    "#fff0b5",
    "#936335",
    "#271809",
    "#4d2f16",
    "#d69c5c",
    "#f7da90",
    "#857247",
    "#503316",
    "#edba6e",
    "#52351b",
    "#160e09"
  ].forEach((c, i) => brass.addColorStop(i / 16, c));
  function coat(r, c) {
    disc(g, r), g.fillStyle = c, g.fill();
  }
  function line(r, w, c) {
    disc(g, r), g.lineWidth = w, g.strokeStyle = c, g.stroke();
  }
  coat(99, "#231710"), coat(98, brass);
  let n = 160;
  g.save();
  for (let i = 0; i < n; i++)
    g.rotate(tau / n), g.fillStyle = "#130d0abb", g.fillRect(-0.88, -97.9, 0.97, 3 + rnd() * 0.65), g.fillStyle = "#fff3ca85", g.fillRect(0.13, -97.8, 0.46, 2.9);
  g.restore(), line(94.3, 1.2, "#180e0a"), line(93.4, 0.6, "#fff5ce"), line(92.3, 0.75, "#13130c");
  let face = g.createLinearGradient(-41, -85, 28, 94);
  ["#4f4940", "#151311", "#383631", "#090605", "#201c14"].forEach((c, i) => face.addColorStop(i / 4, c)), coat(92, face), line(91, 0.35, "#d4b48c94"), g.save(), g.fillStyle = "#f9e7bc", g.textAlign = "center", g.font = "bold 5.5px Georgia,serif";
  function stamp(s) {
    g.save(), g.rotate(-0.035 * (s.length - 1));
    for (let ch of s)
      g.fillText(ch, 0, -85.3), g.rotate(0.07);
    g.restore();
  }
  stamp("M A R K E T   O P T I C A L"), g.rotate(Math.PI), stamp("•   N º  1 7   •");
  for (let side of [-1, 1]) for (let i = -11; i <= 11; i++)
    g.save(), g.rotate(side * Math.PI / 2 + i * 0.047), g.fillRect(-0.3, -89, 0.6, i % 5 ? 1.8 : 3.9), g.restore();
  g.restore(), line(83.7, 1.66, brass), line(82.3, 1.62, "#100e09"), g.globalCompositeOperation = "destination-out", coat(81.6, "black"), g.globalCompositeOperation = "source-over";
  let edge = g.createRadialGradient(-4, -5, 51, 0, 0, 82);
  edge.addColorStop(0, "#b0f8d400"), edge.addColorStop(0.61, "#72bbad06"), edge.addColorStop(0.89, "#12271843"), edge.addColorStop(0.97, "#13231f8a"), edge.addColorStop(1, "#070904d9"), coat(82, edge), g.save(), disc(g, 81.5), g.clip(), g.rotate(-0.4), g.fillStyle = "#fff8d111", g.beginPath(), g.ellipse(0, -67, 64, 15, 0, 0, tau), g.fill();
  for (let i = 0; i < 3; i++)
    g.fillStyle = "#fff9ec23", g.fillRect(-15 + 10 * i, -79, 8, 13);
  g.lineCap = "round";
  for (let [r, a, b, w, c] of [[78, 3.5, 4.56, 1.1, "#fff4cb69"], [80, 4.3, 4.51, 1.1, "white"], [79, 0.51, 1.2, 1.4, "#aef9f342"]])
    g.beginPath(), g.arc(0, 0, r, a, b), g.lineWidth = w, g.strokeStyle = c, g.stroke();
  return g.restore(), g.canvas;
}

// handglass.js
function handglass(picture) {
  let print = $("#print"), switcher = $("#look"), stage2 = $("#stage"), x = 0.517, y = 0.435, power = 1, drag = null, pin = !1, frame = 0, retired = !1, rim, g, dot = document.createElement("i");
  dot.id = "aim", dot.hidden = !0;
  let lens = document.createElement("canvas");
  lens.id = "cell", lens.setAttribute("aria-hidden", "true"), lens.hidden = !0, stage2.append(dot, lens), switcher.hidden = !1;
  let listeners = [];
  function on(el, name, fn, opts) {
    el.addEventListener(name, fn, opts), listeners.push(() => el.removeEventListener(name, fn, opts));
  }
  function paper() {
    let b = picture.getBoundingClientRect(), style = getComputedStyle(picture), m = new DOMMatrixReadOnly(style.transform), w = parseFloat(style.width), h = parseFloat(style.height);
    return { u: b.left + b.width * 0.5, v: b.top + b.height * 0.5, w, h, c: m.a, s: m.b };
  }
  function under(px, py) {
    let { u, v, w, h, c, s } = paper();
    return [clamp(0.5 + ((px - u) * c + (py - v) * s) / w), clamp(0.5 + ((py - v) * c - (px - u) * s) / h)];
  }
  function move(e) {
    [x, y] = under(e.clientX, e.clientY), request();
  }
  function request() {
    !retired && !frame && (pin || drag) && (frame = requestAnimationFrame(draw));
  }
  function draw() {
    if (frame = 0, !(pin || drag) || retired) return;
    let { u, v, w, h, c, s } = paper(), tx = (x - 0.5) * w, ty = (y - 0.5) * h, a = u + c * tx - s * ty, b = v + s * tx + c * ty, W = stage2.clientWidth, H = stage2.clientHeight, top = $("#tools").getBoundingClientRect(), safe = getComputedStyle(lens), side = Math.max(6, parseFloat(safe.getPropertyValue("--glassLeft")) || 0, parseFloat(safe.getPropertyValue("--glassRight")) || 0), start2 = $("#start").getBoundingClientRect(), portrait = H >= W, title = $("#title-card").getBoundingClientRect(), left = portrait ? side : Math.max(side, start2.right + 4, Math.min(title.right + 4, W * 0.421)), right = W - side, high = Math.max(top.top - 12, 5), low = portrait ? Math.min(H - 8, start2.top - 6, Math.max(title.top - 6, top.bottom + 149)) : H - Math.max(7, parseFloat(safe.getPropertyValue("--glassFoot")) || 0), r = Math.floor(Math.min(
      (right - left) / 2,
      (low - top.bottom - 6) / 2,
      portrait ? clamp(W * 0.264, 80, 160) : clamp(H * 0.204, 74, 185)
    ));
    if (r < 37) {
      lens.hidden = dot.hidden = !0;
      return;
    }
    let pos = (px2, py) => {
      let l = clamp(px2, left + r, right - r);
      return [l, clamp(py, Math.max(high, l + r > top.left - 3 ? top.bottom + 4 : high) + r, low - r)];
    }, [cx, cy] = pos(a, b);
    if (drag?.finger) {
      let each = ([dx, dy]) => pos(a + dx * (r + 38), b + dy * (r + 38)), space = ([px2, py]) => Math.hypot(px2 - drag.px, py - drag.py);
      if (!drag.offset || space(each(drag.offset)) < r + 8) {
        let sides = portrait ? [[0, -1], [0, 1], [-1, 0], [1, 0]] : [[-1, 0], [1, 0], [0, -1], [0, 1]];
        drag.offset = sides.find((o) => space(each(o)) > r + 24) || sides.sort((l, r2) => space(each(r2)) - space(each(l)))[0];
      }
      [cx, cy] = each(drag.offset);
    }
    let px = Math.ceil(r * clamp(devicePixelRatio, 1.2, 2)) * 2;
    (!rim || rim.width !== px) && (rim = collar(px), lens.width = lens.height = px, g = lens.getContext("2d")), Object.assign(lens.style, {
      width: r * 2 + "px",
      height: r * 2 + "px",
      transform: "translate(" + (cx - r) + "px," + (cy - r) + "px)"
    });
    let separation = Math.hypot(a - cx, b - cy);
    dot.hidden = separation <= r + 5, dot.hidden || (dot.style.transform = "translate(" + a + "px," + b + "px)");
    let R = px / 2, srcX = x * print.width, srcY = y * print.height, scale = power * Math.max(2.49 * w / print.width, r / 132) * R / r;
    g.clearRect(0, 0, px, px), g.save(), g.translate(R, R), g.rotate(Math.atan2(s, c)), g.imageSmoothingQuality = "high";
    for (let [radius, mag] of [[0.829, 0.979], [0.797, 0.988], [0.779, 0.995], [0.753, 1]]) {
      let h2 = R * radius, span = h2 / (scale * mag);
      g.save(), g.beginPath(), g.arc(0, 0, h2, 0, Math.PI * 2), g.clip(), g.fillStyle = "#281a10", g.fillRect(-h2, -h2, h2 * 2, h2 * 2), g.drawImage(print, srcX - span, srcY - span, span * 2, span * 2, -h2, -h2, h2 * 2, h2 * 2), g.restore();
    }
    g.restore(), g.drawImage(rim, 0, 0), lens.hidden = !1;
  }
  function show(stay) {
    pin = stay, switcher.setAttribute("aria-pressed", String(pin)), pin || drag ? request() : dot.hidden = lens.hidden = !0;
  }
  function end() {
    let finger = drag?.id;
    drag = null, finger != null && picture.hasPointerCapture(finger) && picture.releasePointerCapture(finger), show(!1);
  }
  function size(n) {
    power = clamp(power * n, 0.64, 2.4), request();
  }
  on(switcher, "click", () => {
    pin || drag ? end() : show(!0);
  }), on(picture, "contextmenu", (e) => e.preventDefault()), on(picture, "pointerdown", (e) => {
    if (e.button !== 0 || drag) return;
    e.preventDefault(), picture.setPointerCapture(e.pointerId);
    let [nx, ny] = under(e.clientX, e.clientY);
    drag = {
      id: e.pointerId,
      px: e.clientX,
      py: e.clientY,
      finger: e.pointerType === "touch",
      ox: e.clientX,
      oy: e.clientY,
      now: performance.now(),
      stow: pin && Math.hypot(nx - x, ny - y) < 0.054
    }, move(e);
  }), on(picture, "pointermove", (e) => {
    drag?.id === e.pointerId && (drag.px = e.clientX, drag.py = e.clientY, Math.hypot(drag.ox - drag.px, drag.oy - drag.py) > 7 && (drag.moved = !0), move(e));
  }), on(picture, "pointerup", (e) => {
    if (drag?.id !== e.pointerId) return;
    let keep = !drag.moved && performance.now() - drag.now < 380 ? !drag.stow : pin;
    move(e), drag = null, show(keep);
  });
  for (let k of ["pointercancel", "lostpointercapture"])
    on(picture, k, (e) => {
      drag?.id === e.pointerId && end();
    });
  on(picture, "wheel", (e) => {
    !pin && !drag || e.ctrlKey || (e.preventDefault(), move(e), size(Math.exp(-clamp(e.deltaY, -120, 120) * 23e-4)));
  }, { passive: !1 }), on(window, "keydown", (e) => {
    if (!(pin || drag) || e.altKey || e.metaKey || e.ctrlKey) return;
    let step = e.shiftKey ? 5 : 20;
    if (e.key === "Escape") end();
    else if (e.key === "+" || e.key === "=") size(1.18);
    else if (e.key === "-") size(1 / 1.18);
    else if (e.key === "Home" || e.key === "0")
      power = 1, x = 0.517, y = 0.435;
    else if (e.key === "ArrowLeft") x = clamp(x - step / print.width);
    else if (e.key === "ArrowRight") x = clamp(x + step / print.width);
    else if (e.key === "ArrowDown") y = clamp(y + step / print.height);
    else if (e.key === "ArrowUp") y = clamp(y - step / print.height);
    else return;
    e.preventDefault(), request();
  }), on(window, "resize", request), on(window, "blur", end), on(window, "pointerdown", (e) => {
    !switcher.contains(e.target) && !picture.contains(e.target) && end();
  }, !0);
  let watcher = new MutationObserver(() => {
    if (!["title", "loading"].includes(stage2.dataset.phase)) {
      retired = !0, watcher.disconnect(), cancelAnimationFrame(frame), end();
      for (let cleanup of listeners) cleanup();
      dot.remove(), lens.remove(), switcher.hidden = !0, rim = g = null;
    }
  });
  watcher.observe(stage2, { attributes: !0, attributeFilter: ["data-phase"] });
}

// preroll.js
function preRoll(stage2, push, sound2, reduce, status2, interrupted, firstLight) {
  let skip = $("#skip"), zero = [0, 0, 0, 0, 0], lead = { elapsed: 0, started: !1, skipped: !1, held: !1, down: /* @__PURE__ */ new Set() }, up = (e) => lead.down.delete(e.code);
  function blur() {
    lead.down.clear(), lead.guide = !1;
  }
  let start2 = performance.now(), req, last = 0, help = $("#help"), shade = $("#shade"), resume = $("#resume"), layer = [$("#tools"), skip];
  function toggle() {
    if (!(!lead.started || lead.skipped || interrupted()))
      if (lead.stopped = !lead.stopped, lead.stopped) {
        push.hold(), sound2.pause(!0), $("#heading").textContent = "The Photographer", $("#contents").textContent = "The photograph is paused. Resume to step inside, or use Skip intro to go straight to the street.";
        for (let n of layer) n.inert = !0;
        shade.hidden = !1, resume.textContent = "Resume", resume.focus({ preventScroll: !0 });
      } else
        clear(), last = performance.now(), lead.held || sound2.pause(!1);
  }
  function clear() {
    shade.hidden = !0, $("#contents").replaceChildren();
    for (let n of layer) n.inert = !1;
  }
  function omit() {
    !lead.started || interrupted() || (push.hold(), lead.skipped = !0, skip.hidden = !0, stage2.dataset.phase = "loading", sound2.hush(), status2.textContent = "Focusing the street…", status2.hidden = !1);
  }
  function key(e) {
    if (!(!lead.started || e.repeat || e.ctrlKey || e.altKey || e.metaKey)) {
      if (lead.skipped) {
        if (interrupted()) return;
        ["KeyG", "KeyE", "Space", "Enter"].includes(e.code) && (document.activeElement?.tagName !== "BUTTON" || e.code.startsWith("Key")) ? (e.preventDefault(), lead.guide = !lead.guide) : ["KeyW", "KeyA", "KeyS", "KeyD", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "ShiftLeft", "ShiftRight"].includes(e.code) ? (e.preventDefault(), lead.down.add(e.code), e.code.startsWith("Shift") || (lead.guide = !1)) : e.code === "Escape" && blur();
        return;
      }
      if (e.code === "Escape") {
        e.preventDefault(), toggle();
        return;
      }
      lead.stopped || ["Space", "Enter"].includes(e.code) && document.activeElement?.tagName !== "BUTTON" && (e.preventDefault(), omit());
    }
  }
  function play(t) {
    if (req = requestAnimationFrame(play), reduce || lead.skipped || lead.held || lead.stopped || interrupted()) return;
    if (!lead.started) {
      if (!exposed() || t - start2 < 108) return;
      lead.started = !0, last = t, stage2.dataset.phase = "intro", firstLight?.(), $("#title-card").inert = !0, skip.hidden = !1, skip.addEventListener("click", omit), help.hidden = !1, help.addEventListener("click", toggle), resume.addEventListener("click", toggle), addEventListener("keydown", key), addEventListener("keyup", up), addEventListener("blur", blur), sound2.say("intro");
    }
    let dt = Math.min(Math.max(0, (t - last) / 1e3), 0.083);
    last = t, sound2.tick(dt, 0, null, null, zero, 0), lead.elapsed = Math.max(lead.elapsed + dt, sound2.active?.t || 0), push(lead.elapsed, !1), lead.elapsed >= 4.82 && (push.hold(), lead.held = !0, sound2.pause(!0), status2.textContent = "Focusing the street…", status2.hidden = !1);
  }
  return req = requestAnimationFrame(play), window.__photo = { ready: !1, state: () => ({
    phase: stage2.dataset.phase,
    clock: lead.elapsed,
    t: lead.elapsed,
    frames: 0,
    paused: !!lead.stopped || interrupted() || lead.held,
    audio: sound2.state()
  }) }, () => (cancelAnimationFrame(req), skip.removeEventListener("click", omit), removeEventListener("keydown", key), removeEventListener("keyup", up), removeEventListener("blur", blur), help.removeEventListener("click", toggle), resume.removeEventListener("click", toggle), lead.stopped && clear(), lead.held && !lead.stopped && !interrupted() && sound2.pause(!1), (lead.skipped || lead.held) && (status2.hidden = !0), lead);
}

// opening.js
function guard(canvas, sound2, status2) {
  let finishPreview, hold, exposure;
  function firstLight() {
    exposure = new Promise((done) => {
      let frame = requestAnimationFrame(() => {
        clearTimeout(timer), done();
      }), timer = setTimeout(() => {
        cancelAnimationFrame(frame), done();
      }, 112);
    });
  }
  let interrupted = document.hidden, lost = !1, waiting = null, resolve;
  function hidden() {
    document.hidden && (interrupted = !0, hold?.(), sound2.pause(!0));
  }
  function loss(e) {
    e.preventDefault(), lost = !0, interrupted = !0, hold?.(), sound2.pause(!0), status2.hidden = !1, status2.textContent = "Waiting for the graphics display to recover…", waiting || (waiting = new Promise((r) => {
      resolve = r;
    }));
  }
  function returned() {
    lost = !1, setTimeout(() => {
      lost || (status2.hidden = !0, resolve?.(), waiting = resolve = null);
    }, 0);
  }
  return document.addEventListener("visibilitychange", hidden), canvas.addEventListener("webglcontextlost", loss), canvas.addEventListener("webglcontextrestored", returned), hidden(), {
    show(stage2, push, reduce) {
      hold = push.hold, finishPreview = preRoll(stage2, push, sound2, reduce, status2, () => interrupted || lost || document.hidden, firstLight);
    },
    async ready() {
      for (exposure && await exposure; waiting; ) await waiting;
    },
    finish() {
      return document.removeEventListener("visibilitychange", hidden), canvas.removeEventListener("webglcontextlost", loss), canvas.removeEventListener("webglcontextrestored", returned), { pause: interrupted || document.hidden, ...finishPreview?.() };
    }
  };
}

// sound.js
var beds = ["air", "square", "steps", "motors", "tram"], time = (ctx) => ctx.currentTime;
function gain(ctx, dest, value = 1) {
  let node = ctx.createGain();
  return node.gain.value = value, node.connect(dest), node;
}
function meter(ctx, dest) {
  let node = ctx.createAnalyser();
  node.fftSize = 1024, node.connect(dest);
  let buffer = new Float32Array(node.fftSize);
  return { node, rms: () => {
    node.getFloatTimeDomainData(buffer);
    let sum = 0;
    for (let x of buffer) sum += x * x;
    return Math.sqrt(sum / buffer.length);
  } };
}
function spaceForRose(ctx, take) {
  let cut = Math.round(2.72 * take.sampleRate), hold = Math.round(4.96 * take.sampleRate), length = take.length + hold, out = ctx.createBuffer(take.numberOfChannels, length, take.sampleRate);
  for (let i = 0; i < take.numberOfChannels; i++) {
    let from = take.getChannelData(i), to = out.getChannelData(i);
    to.set(from.subarray(0, cut)), to.set(from.subarray(cut), cut + hold);
  }
  return out;
}
var Sound = class {
  constructor(caption) {
    this.caption = caption, this.muted = !1, this.cc = !0, this.active = null, this.paused = !1, this.loads = {}, this.buffers = {}, this.loops = {}, this.failures = [], this.heard = [], this.rings = 0, this.load("nar-intro");
  }
  load(name) {
    var _a;
    return (_a = this.loads)[name] ?? (_a[name] = fetch("audio/" + name + ".mp3").then((res) => {
      if (!res.ok) throw Error(name + " HTTP " + res.status);
      return res.arrayBuffer();
    }).catch((e) => (this.failures.push(e.message), null)));
  }
  async decode(name) {
    var _a;
    if (!this.ctx || this.buffers[name]) return this.buffers[name];
    let data = await this.load(name);
    if (data)
      try {
        let take = await this.ctx.decodeAudioData(data.slice(0));
        return (_a = this.buffers)[name] ?? (_a[name] = name === "nar-final" ? spaceForRose(this.ctx, take) : take);
      } catch (e) {
        this.failures.push(name + ": " + e.message);
      }
  }
  unlock() {
    if (this.ctx) {
      this.ctx.resume().catch(() => {
      });
      return;
    }
    try {
      let c = this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      c.resume().catch((e) => this.failures.push(String(e)));
      let comp = c.createDynamicsCompressor();
      comp.threshold.value = -9, comp.ratio.value = 4, comp.connect(c.destination), this.out = gain(c, comp, this.muted ? 0 : 0.94), this.mix = meter(c, this.out), this.voice = meter(c, this.out), this.fx = gain(c, this.mix.node, 0.77);
      let pane = this.windowTone = c.createBiquadFilter();
      pane.type = "highshelf", pane.frequency.value = 1380, pane.gain.value = 0, pane.connect(this.mix.node), this.amb = gain(c, pane, 0.6), this.rustle = c.createBuffer(1, Math.round(c.sampleRate * 2), c.sampleRate);
      let data = this.rustle.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      this.bed("air");
    } catch (e) {
      this.failures.push(e.message), this.ctx = null;
    }
  }
  street() {
    if (!(!this.ctx || this.fetched)) {
      this.fetched = !0;
      for (let key of ["c1", "c2", "c3", "c4", "c5", "final"]) this.decode("nar-" + key);
      for (let key of beds.slice(1)) this.bed(key);
      this.decode("shutter"), this.decode("contacts");
    }
  }
  async bed(key) {
    let ctx = this.ctx, buffer = await this.decode(key);
    if (!buffer || !ctx) return;
    let node = ctx.createBufferSource();
    node.buffer = buffer, node.loop = !0;
    let level = gain(ctx, this.amb, 0), channel = ["square", "steps", "tram"].includes(key) ? output(ctx, level) : { node: level };
    node.connect(channel.node), node.start(), this.loops[key] = { node, level, pan: channel.position };
  }
  hush() {
    if (this.active?.source)
      try {
        this.active.source.stop();
      } catch {
      }
    this.caption.textContent = "", this.active = null;
  }
  async say(key) {
    this.hush();
    let c = this.ctx, rec = this.active = { key, t: 0, source: null, start: c ? time(c) : 0, duration: durations[key], played: !1 };
    if (!c) return;
    let buf = await this.decode("nar-" + key);
    if (!buf || this.active !== rec) return;
    let offset = Math.max(rec.t, time(c) - rec.start, 0);
    if (offset >= buf.duration - 0.025) return;
    let source = c.createBufferSource();
    source.buffer = buf, source.connect(this.voice.node), rec.duration = buf.duration, rec.start = time(c) - offset, rec.source = source, rec.played = !0, source.start(0, offset), this.heard.push(key);
  }
  toggleMute() {
    if (this.muted = !this.muted, this.ctx) {
      let level = this.out.gain, now = time(this.ctx), target2 = this.muted ? 0 : 0.94;
      level.cancelScheduledValues(now), this.paused ? level.setValueAtTime(target2, now) : (this.ctx.resume().catch(() => {
      }), level.setTargetAtTime(target2, now, 0.013), level.setValueAtTime(target2, now + 0.105));
    }
    return this.muted;
  }
  pause(on) {
    this.paused = on;
    let c = this.ctx;
    c && (on ? c.suspend() : c.resume()).catch(() => {
    });
  }
  play(key, amount = 1) {
    let c = this.ctx, buf = this.buffers[key];
    if (!buf || !c) return;
    let src = c.createBufferSource();
    src.buffer = buf, src.connect(gain(c, this.fx, amount)), src.start();
  }
  noise(freq, q, vol, dur, delay = 0) {
    let c = this.ctx;
    if (!c) return;
    let src = c.createBufferSource();
    src.buffer = this.rustle, src.loop = dur > 1;
    let filter = c.createBiquadFilter();
    filter.type = "bandpass", filter.Q.value = q, filter.frequency.value = freq;
    let g = gain(c, this.fx, 0), t = time(c) + delay;
    g.gain.setValueAtTime(0, t), g.gain.linearRampToValueAtTime(vol, t + Math.min(0.08, 0.16 * dur)), g.gain.exponentialRampToValueAtTime(1e-4, t + dur), src.connect(filter), filter.connect(g), src.start(t, Math.random() * 0.65), src.stop(t + dur + 0.02);
  }
  rustleCard() {
    this.field?.paper() || (this.noise(1750, 0.8, 0.14, 0.33), this.noise(3400, 0.4, 0.088, 0.26, 0.12), this.noise(600, 0.6, 0.13, 0.21, 0.32));
  }
  foot(pos, r, pace) {
    this.field && pos && this.field.foot(pos, r, pace) || (this.noise(154 + Math.random() * 45, 0.8, 0.2, 0.14), this.noise(1270, 0.3, 0.043, 0.17, 0.05));
  }
  flash() {
    this.play("shutter", 0.58), this.noise(185, 0.7, 0.38, 0.09, 0.02), this.noise(3600, 1.4, 0.105, 0.05, 0.08), this.noise(780, 0.82, 0.24, 0.12, 0.14);
  }
  bell(vol = 0.13, pan = 0) {
    let ctx = this.ctx;
    if (!ctx) return;
    this.rings++, this.noise(2350, 1, 0.12, 0.055);
    let dest = output(ctx, this.fx, pan).node;
    for (let [f, a, life] of [[767, 1, 2.2], [1585, 0.43, 1.3], [2111, 0.33, 0.7], [3290, 0.1, 0.6], [780, 0.45, 1.5]]) {
      let t = time(ctx), o = ctx.createOscillator(), g = gain(ctx, dest, 0);
      o.frequency.value = f, g.gain.setValueAtTime(0, t), g.gain.linearRampToValueAtTime(vol * a, t + 6e-3), g.gain.exponentialRampToValueAtTime(1e-4, t + life), o.connect(g), o.start(), o.stop(t + life + 0.02);
    }
  }
  tick(dt, r, eye, tram, h, yaw, state) {
    let c = this.ctx, rec = this.active;
    if (rec) {
      c?.state === "running" ? rec.t = Math.max(rec.t, time(c) - rec.start) : rec.t += dt;
      let text = "";
      for (let [at, line] of lines[rec.key]) at <= rec.t && (text = line);
      (!this.cc || rec.t >= rec.duration) && (text = ""), this.caption.textContent !== text && (this.caption.textContent = text), rec.t > rec.duration + 0.1 && (this.active = null);
    }
    if (!c || !this.amb) return;
    let open2 = smooth(4.6, 10.8, state?.clock || 0), wants = {
      air: state?.phase === "intro" ? 0.067 + 0.105 * open2 : 0.172 + 0.319 * smooth(0, 0.95, h[0]) + 0.041 * r,
      square: 0.35 * smooth(0, 0.95, h[1]),
      steps: 0.255 * smooth(0.06, 0.95, h[2]),
      motors: 0.247 * smooth(0.12, 0.96, h[3]),
      tram: 0.13 * smooth(0.04, 0.96, h[4])
    };
    state && this.field && this.field.update(state, eye, yaw, wants), slide(this.windowTone.gain, state?.atTable ? -13 : 0, c, 0.108);
    let under = rec?.key?.startsWith("c") || rec?.key === "final";
    slide(this.amb.gain, under ? 0.29 : 0.77, c, under ? 0.14 : 0.45);
    for (let [key, b] of Object.entries(this.loops))
      slide(b.level.gain, wants[key], c, key === "tram" ? 0.185 : 0.47);
  }
  state() {
    return { context: this.ctx?.state, muted: this.muted, cc: this.cc, loaded: Object.keys(this.buffers), heard: [...this.heard], active: this.active?.key || "", t: this.active?.t || 0, voice: this.voice?.rms() || 0, ambience: this.mix?.rms() || 0, master: this.out?.gain.value, glass: this.windowTone?.gain.value, rings: this.rings, spatial: this.field?.status(), errors: this.failures.slice(), layers: Object.fromEntries(Object.entries(this.loops).map(([k, v]) => [k, v.level.gain.value])) };
  }
};

// app.js
var stage = $("#stage"), start = $("#start"), sound = new Sound($("#caption")), volume = $("#mute"), cc = $("#cc"), status = $("#status"), symbol = (on) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z"/><path d="' + (on ? "M16 8q3 4 0 8M19 5q6 7 0 14" : "M16 9l6 6m0-6-6 6") + '"/></svg>';
volume.innerHTML = symbol(!0);
volume.onclick = () => {
  sound.toggleMute(), volume.innerHTML = symbol(!sound.muted), volume.setAttribute("aria-pressed", String(!sound.muted));
};
cc.onclick = () => {
  sound.cc = !sound.cc, cc.setAttribute("aria-pressed", String(sound.cc)), sound.cc || ($("#caption").textContent = "");
};
function failure(error) {
  console.error(error), status.hidden = !1, status.textContent = "The street could not load. Check your connection and WebGL 2 support, then reload.", start.textContent = "Reload", start.disabled = !1, start.onclick = () => location.reload();
}
async function open() {
  let [push] = await Promise.all([makePrint(), document.fonts.load("18px Block")]);
  stage.classList.add("developed"), start.textContent = "Step inside", start.disabled = !1, handglass($("#mount")), sound.load("air");
  for (let part of ["module", "core"]) {
    let link = document.createElement("link");
    link.rel = "modulepreload", link.href = "vendor/three." + part + ".min.js", document.head.append(link);
  }
  let gallery = import("./game.roll.js");
  gallery.catch(() => {
  });
  let scene;
  observe((ready, total) => {
    stage.dataset.phase !== "loading" || !total || (start.textContent = ready === total ? "Focusing…" : "Developing · " + Math.floor(ready * 100 / total) + "%");
  });
  let load = (opening) => scene ?? (scene = gallery.then((m) => m.setup({ sound, stage, push, opening })).catch((e) => (opening.finish(), sound.hush(), failure(e), null)));
  window.__photo = { ready: !1, state: () => ({ phase: stage.dataset.phase }) }, start.onclick = async () => {
    if (stage.dataset.phase !== "title") return;
    sound.unlock(), sound.rustleCard(), start.disabled = !0, start.textContent = "Opening…", stage.dataset.phase = "loading";
    let game = await load(guard($("#gl"), sound, status));
    game && (start.blur(), $("#title-card").inert = !0, game.begin());
  };
}
open().catch(failure);
