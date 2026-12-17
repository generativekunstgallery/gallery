/* ============================================================
   Generative Kunst Gallery v4 — KI-Bild-Pool + Seed-Variationen
   Seed wählt Basisbild (stil- + bewertungsgewichtet) und legt
   Transformation fest (Farb-Shift, Spiegelung, Zoom) => praktisch
   unendliche Kombinationen, derselbe Seed = gleiches Bild.
   ============================================================ */
(function () {
  "use strict";

  var STYLES = [
    { id: "realistisch",  label: "Realistisch" },
    { id: "detailreich",  label: "Detailreich" },
    { id: "detailarm",    label: "Detailarm" },
    { id: "animiert",     label: "Animiert" },
    { id: "abstrakt",      label: "Abstrakt" },
    { id: "minimal",      label: "Minimalistisch" },
    { id: "surreal",      label: "Surreal" },
    { id: "retro",        label: "Retro" },
    { id: "futuristisch", label: "Futuristisch" },
    { id: "niedlich",     label: "Niedlich" }
  ];
  var COLORS = [
    { id: "gruen",     label: "Sponge-Grün",   hex: "#01ba8b", hue: 160 },
    { id: "blau",      label: "Ozean-Blau",    hex: "#00adef", hue: 197 },
    { id: "bernstein", label: "Bernstein",     hex: "#f5b301", hue: 43 },
    { id: "koralle",   label: "Koralle",       hex: "#ff6b5e", hue: 4 },
    { id: "lavendel",  label: "Lavendel",      hex: "#8b7cf6", hue: 250 },
    { id: "mint",      label: "Mint",          hex: "#7de3a9", hue: 145 },
    { id: "tuerkis",   label: "Türkis",        hex: "#2dd4bf", hue: 174 },
    { id: "pink",      label: "Pink",          hex: "#f472b6", hue: 330 },
    { id: "orange",    label: "Orange",        hex: "#fb923c", hue: 25 },
    { id: "rot",       label: "Rot",           hex: "#ef4444", hue: 0 },
    { id: "gelb",      label: "Sonnengelb",    hex: "#facc15", hue: 48 },
    { id: "limette",   label: "Limette",       hex: "#a3e635", hue: 84 },
    { id: "indigo",    label: "Indigo",        hex: "#6366f1", hue: 238 },
    { id: "graphit",   label: "Graphit",       hex: "#4b5563", hue: 220 },
    { id: "kreide",    label: "Kreide",        hex: "#e5e7eb", hue: 220 }
  ];
  var STYLE_COUNT = 3, COLOR_COUNT = 3;
  var POOL = window.GKG_POOL || [];

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- Lernen ---------- */
  var LEARN_KEY = "gkg-learn", GAL_KEY = "gkg-gallery";
  function loadJSON(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function saveJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function learnKey(styles, colorIds, file) { return styles.slice().sort().join("+") + "|" + colorIds.slice().sort().join("+") + "|" + file; }
  function itemWeight(item, styles, colorKey) {
    var w = 1;
    styles.forEach(function (s) { if (item.tags.indexOf(s) >= 0) w *= 2.2; });
    var rec = loadJSON(LEARN_KEY, {})[learnKey(styles, colorKey.split("+"), item.file)];
    if (rec) w *= Math.max(0.15, 1 + 1.5 * (rec.gut || 0) + 0.3 * (rec.mittel || 0) - 0.9 * (rec.schlecht || 0));
    return w;
  }
  function pickItem(rng, styles, colorKey) {
    // nur Bilder, die zu den gewählten Stilen passen; beste Trefferzahl gewinnt
    var scored = POOL.map(function (p) {
      var m = p.tags.filter(function (t) { return styles.indexOf(t) >= 0; }).length;
      return { p: p, m: m };
    });
    var maxM = Math.max.apply(null, scored.map(function (x) { return x.m; }));
    var cands = scored.filter(function (x) { return x.m === maxM && maxM > 0; }).map(function (x) { return x.p; });
    if (!cands.length) cands = POOL; // absoluter Fallback
    var total = 0;
    cands.forEach(function (p) { p._w = itemWeight(p, styles, colorKey); total += p._w; });
    var r = rng() * total;
    for (var i = 0; i < cands.length; i++) { r -= cands[i]._w; if (r <= 0) return cands[i]; }
    return cands[cands.length - 1];
  }

  /* ---------- Transformation aus Seed + Farben ---------- */
  function hexHue(hex) { var c = COLORS.find(function (x) { return x.hex === hex; }); return c ? c.hue : 200; }
  function buildVariant(seed, colorHexes, styles) {
    var rng = mulberry32(seed ^ 0x9e3779b9);
    var targetHue = colorHexes.reduce(function (a, h) { return a + hexHue(h); }, 0) / colorHexes.length;
    var realistic = styles.indexOf("realistisch") >= 0;
    var sepiaAmt = realistic ? 0.3 : 0.85; // Duotone: erst sepia, dann auf Zielfarbton drehen
    return {
      tintHue: Math.round(targetHue - 40 + (rng() * 14 - 7)),
      sepia: sepiaAmt,
      flip: rng() < 0.5,
      zoom: 1 + rng() * 0.14,
      posX: 20 + rng() * 60,
      posY: 20 + rng() * 60,
      sat: realistic ? 1.0 : 1.35
    };
  }
  function filterStr(v) {
    return "sepia(" + v.sepia + ") hue-rotate(" + v.tintHue + "deg) saturate(" + v.sat.toFixed(2) + ") brightness(1.02)";
  }

  /* ---------- Anzeige ---------- */
  var img = document.getElementById("artImg");
  var tint = document.getElementById("tintOverlay");
  var frame = document.getElementById("artFrame");
  var exportCanvas = document.getElementById("exportCanvas");
  var ectx = exportCanvas.getContext("2d");
  var EW = exportCanvas.width, EH = exportCanvas.height;

  var selStyles = [], selColors = [];
  var cur = null; // {seed, styles, colorIds, item, variant, rated}

  function colorHexes(ids) { return ids.map(function (id) { var c = COLORS.find(function (x) { return x.id === id; }); return c ? c.hex : COLORS[0].hex; }); }

  function applyVariant(v) {
    img.style.filter = filterStr(v);
    var animated = cur && cur.styles.indexOf("animiert") >= 0;
    img.style.transform = animated ? "" : ((v.flip ? "scaleX(-1) " : "") + "scale(" + v.zoom.toFixed(3) + ")");
    frame.style.transform = v.flip && animated ? "scaleX(-1)" : "";
    var hexes = colorHexes(cur.colorIds);
    tint.style.setProperty("--t1", hexes[0]);
    tint.style.setProperty("--t2", hexes[1] || hexes[0]);
    tint.style.setProperty("--t3", hexes[2] || hexes[0]);
    img.style.transform = (v.flip ? "scaleX(-1) " : "") + "scale(" + v.zoom.toFixed(3) + ")";
    img.style.objectPosition = v.posX + "% " + v.posY + "%";
    frame.classList.toggle("kenburns", cur && cur.styles.indexOf("animiert") >= 0);
  }

  function renderToExportCanvas(v) {
    // gleiches Bild inkl. Filter + Crop auf 1080x1350 rendern (für PNG-Download & Thumbs)
    ectx.filter = filterStr(v);
    ectx.clearRect(0, 0, EW, EH);
    var iw = img.naturalWidth, ih = img.naturalHeight;
    var scale = Math.max(EW / iw, EH / ih) * v.zoom;
    var dw = iw * scale, dh = ih * scale;
    var dx = (EW - dw) * (v.posX / 100), dy = (EH - dh) * (v.posY / 100);
    ectx.save();
    if (v.flip) { ectx.translate(EW / 2, 0); ectx.scale(-1, 1); ectx.translate(-EW / 2, 0); }
    ectx.drawImage(img, dx, dy, dw, dh);
    ectx.restore();
    ectx.filter = "none";
  }

  function generate(newSeed) {
    if (!(selStyles.length >= 1 && selColors.length >= 1)) return;
    var seed = newSeed != null ? newSeed : Math.floor(Math.random() * 2147483647);
    var rng = mulberry32(seed);
    var item = pickItem(rng, selStyles, selColors.join(","));
    var variant = buildVariant(seed, colorHexes(selColors), selStyles);
    cur = { seed: seed, styles: selStyles.slice(), colorIds: selColors.slice(), item: item, variant: variant, rated: null };
    document.getElementById("stageEmpty").hidden = true;
    frame.hidden = false;
    img.onload = function () {
      applyVariant(variant);
      renderToExportCanvas(variant);
      document.getElementById("stageBar").hidden = false;
      document.getElementById("ratingBar").hidden = false;
      document.getElementById("motifLabel").textContent = "Motiv: " + item.label;
      document.getElementById("seedLabel").textContent = "Seed: " + seed;
      document.getElementById("ratingThanks").hidden = true;
      document.querySelectorAll(".btn-rate").forEach(function (b) { b.classList.remove("is-rated"); });
      history.replaceState(null, "", "?seed=" + seed + "&s=" + cur.styles.join(",") + "&c=" + selColors.join(","));
      saveToGallery();
    };
    img.onerror = function () { // Fallback: erstes Pool-Bild
      if (img.src.indexOf(POOL[0].file) < 0) { cur.item = POOL[0]; img.src = POOL[0].file; }
    };
    img.src = item.file;
  }

  /* ---------- UI: Stile & Farben ---------- */
  var styleGrid = document.getElementById("styleGrid");
  var colorRow = document.getElementById("colorRow");
  var generateBtn = document.getElementById("generateBtn");

  STYLES.forEach(function (s) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "chip"; b.textContent = s.label; b.dataset.id = s.id;
    b.addEventListener("click", function () {
      var i = selStyles.indexOf(s.id);
      if (i >= 0) { selStyles.splice(i, 1); b.classList.remove("is-active"); }
      else { if (selStyles.length >= STYLE_COUNT) return; selStyles.push(s.id); b.classList.add("is-active"); }
      refreshChips(); refreshGenerate();
    });
    styleGrid.appendChild(b);
  });
  function refreshChips() {
    styleGrid.querySelectorAll(".chip").forEach(function (c) {
      c.classList.toggle("is-disabled", selStyles.indexOf(c.dataset.id) < 0 && selStyles.length >= STYLE_COUNT);
    });
    var sc = document.getElementById("styleCounter");
    if (sc) sc.textContent = selStyles.length + " / " + STYLE_COUNT;
  }
  COLORS.forEach(function (c) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "swatch"; b.title = c.label; b.dataset.id = c.id;
    b.innerHTML = '<span style="background:' + c.hex + '"></span>';
    b.setAttribute("aria-label", c.label);
    b.addEventListener("click", function () {
      var i = selColors.indexOf(c.id);
      if (i >= 0) { selColors.splice(i, 1); b.classList.remove("is-active"); b.style.removeProperty("--sw"); }
      else { if (selColors.length >= COLOR_COUNT) return; selColors.push(c.id); b.classList.add("is-active"); b.style.setProperty("--sw", c.hex); }
      refreshSwatches(); refreshGenerate();
    });
    colorRow.appendChild(b);
  });
  function refreshSwatches() {
    colorRow.querySelectorAll(".swatch").forEach(function (x) {
      x.classList.toggle("is-disabled", selColors.indexOf(x.dataset.id) < 0 && selColors.length >= COLOR_COUNT);
    });
    var cc = document.getElementById("colorCounter");
    if (cc) cc.textContent = selColors.length + " / " + COLOR_COUNT;
  }
  function refreshGenerate() { generateBtn.disabled = !(selStyles.length >= 1 && selColors.length >= 1); }
  generateBtn.addEventListener("click", function () { generate(); });

  /* ---------- Bewerten ---------- */
  function rate(kind) {
    if (!cur || cur.rated) return;
    cur.rated = kind;
    var learn = loadJSON(LEARN_KEY, {});
    var k = learnKey(cur.styles, cur.colorIds, cur.item.file);
    if (!learn[k]) learn[k] = { gut: 0, mittel: 0, schlecht: 0 };
    learn[k][kind]++;
    saveJSON(LEARN_KEY, learn);
    document.getElementById("ratingThanks").hidden = false;
    document.querySelectorAll(".btn-rate").forEach(function (b) { b.classList.remove("is-rated"); });
    document.getElementById({ gut: "rateGood", mittel: "rateMid", schlecht: "rateBad" }[kind]).classList.add("is-rated");
    saveToGallery();
  }
  document.getElementById("rateGood").addEventListener("click", function () { rate("gut"); });
  document.getElementById("rateMid").addEventListener("click", function () { rate("mittel"); });
  document.getElementById("rateBad").addEventListener("click", function () { rate("schlecht"); });

  /* ---------- Galerie ---------- */
  function saveToGallery() {
    if (!cur) return;
    var thumb = document.createElement("canvas");
    thumb.width = 240; thumb.height = 300;
    thumb.getContext("2d").drawImage(exportCanvas, 0, 0, 240, 300);
    var gal = loadJSON(GAL_KEY, []);
    gal.unshift({ seed: cur.seed, styles: cur.styles, colorIds: cur.colorIds, file: cur.item.file, label: cur.item.label, rating: cur.rated, thumb: thumb.toDataURL("image/png"), ts: Date.now() });
    saveJSON(GAL_KEY, gal.slice(0, 12));
    renderGallery();
  }
  function renderGallery() {
    var grid = document.getElementById("galleryGrid");
    grid.innerHTML = "";
    var gal = loadJSON(GAL_KEY, []);
    if (!gal.length) { grid.innerHTML = '<p class="gallery-empty">Noch keine Kunstwerke generiert.</p>'; return; }
    gal.forEach(function (g) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "gallery-item";
      b.innerHTML = '<img src="' + g.thumb + '" alt="' + g.label + '" />' +
        '<div class="gallery-meta"><span>' + g.label + '</span>' +
        '<span class="gallery-rating ' + (g.rating || "") + '">' + (g.rating ? ({ gut: "Gut", mittel: "Mittel", schlecht: "Schlecht" })[g.rating] : "–") + "</span></div>";
      b.addEventListener("click", function () {
        selStyles = g.styles.slice(); selColors = g.colorIds.slice();
        styleGrid.querySelectorAll(".chip").forEach(function (c) { c.classList.toggle("is-active", selStyles.indexOf(c.dataset.id) >= 0); });
        colorRow.querySelectorAll(".swatch").forEach(function (c) { c.classList.toggle("is-active", selColors.indexOf(c.dataset.id) >= 0); });
        refreshSwatches(); refreshChips(); refreshGenerate();
        generate(g.seed);
      });
      grid.appendChild(b);
    });
  }

  /* ---------- Teilen & Download ---------- */
  document.getElementById("shareBtn").addEventListener("click", function () {
    var url = location.origin + location.pathname + "?seed=" + (cur ? cur.seed : "") + (cur ? "&s=" + cur.styles.join(",") + "&c=" + cur.colorIds.join(",") : "");
    if (navigator.clipboard) navigator.clipboard.writeText(url);
    var btn = this; btn.textContent = "Kopiert ✓";
    setTimeout(function () { btn.textContent = "Link kopieren"; }, 1500);
  });
  document.getElementById("downloadBtn").addEventListener("click", function () {
    if (!cur) return;
    renderToExportCanvas(cur.variant);
    var a = document.createElement("a");
    a.download = "generative-kunst-" + cur.seed + ".png";
    a.href = exportCanvas.toDataURL("image/png");
    a.click();
  });

  /* ---------- Init aus URL ---------- */
  (function initFromUrl() {
    var p = new URLSearchParams(location.search);
    var seed = parseInt(p.get("seed"), 10);
    var s = (p.get("s") || "").split(",").filter(Boolean);
    var c = (p.get("c") || "").split(",").filter(Boolean);
    if (s.length && c.length && c.every(function (id) { return COLORS.some(function (x) { return x.id === id; }); })) {
      selStyles = s.slice(0, STYLE_COUNT).filter(function (id) { return STYLES.some(function (st) { return st.id === id; }); });
      selColors = c.slice(0, COLOR_COUNT);
      styleGrid.querySelectorAll(".chip").forEach(function (ch) { ch.classList.toggle("is-active", selStyles.indexOf(ch.dataset.id) >= 0); });
      colorRow.querySelectorAll(".swatch").forEach(function (sw) { sw.classList.toggle("is-active", selColors.indexOf(sw.dataset.id) >= 0); });
      refreshSwatches(); refreshChips(); refreshGenerate();
      if (!isNaN(seed)) generate(seed);
    }
    renderGallery();
  })();
})();
