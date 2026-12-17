/* ============================================================
   Generative Kunst Gallery
   Alles lokal: Seed-RNG, Canvas-Renderer, Bewertungs-Lernen
   ============================================================ */
(function () {
  "use strict";

  /* ---------- Konfiguration ---------- */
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
    { id: "gruen",     label: "Sponge-Grün",   hex: "#01ba8b" },
    { id: "blau",      label: "Ozean-Blau",    hex: "#00adef" },
    { id: "bernstein", label: "Bernstein",     hex: "#f5b301" },
    { id: "koralle",   label: "Koralle",       hex: "#ff6b5e" },
    { id: "lavendel",  label: "Lavendel",      hex: "#8b7cf6" },
    { id: "mint",      label: "Mint",          hex: "#7de3a9" },
    { id: "türkis",    label: "Türkis",        hex: "#2dd4bf" },
    { id: "pink",      label: "Pink",          hex: "#f472b6" },
    { id: "orange",    label: "Orange",        hex: "#fb923c" },
    { id: "rot",       label: "Rot",           hex: "#ef4444" },
    { id: "gelb",      label: "Sonnengelb",    hex: "#facc15" },
    { id: "limette",   label: "Limette",       hex: "#a3e635" },
    { id: "indigo",    label: "Indigo",        hex: "#6366f1" },
    { id: "schwarz",   label: "Graphit",       hex: "#374151" },
    { id: "weiss",     label: "Kreide",        hex: "#e5e7eb" }
  ];
  var STYLE_COUNT = 3, COLOR_COUNT = 3;

  /* ---------- Seeded RNG ---------- */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- Farb-Hilfen ---------- */
  function hexToRgb(h) {
    return { r: parseInt(h.slice(1, 3), 16), g: parseInt(h.slice(3, 5), 16), b: parseInt(h.slice(5, 7), 16) };
  }
  function shade(hex, amt) { // amt -100..100
    var c = hexToRgb(hex);
    function ch(v) { return Math.max(0, Math.min(255, Math.round(v + amt * 2.2))); }
    return "rgb(" + ch(c.r) + "," + ch(c.g) + "," + ch(c.b) + ")";
  }
  function mix(hex, hex2, t) {
    var a = hexToRgb(hex), b = hexToRgb(hex2);
    function ch(x, y) { return Math.round(x + (y - x) * t); }
    return "rgb(" + ch(a.r, b.r) + "," + ch(a.g, b.g) + "," + ch(a.b, b.b) + ")";
  }

  /* ---------- Motive ---------- */
  // Jedes Motiv: tags (zu welchen Stilen es passt) + draw(ctx,W,H,rng,pal,opt)
  var MOTIFS = [
    {
      id: "bergpanorama", label: "Bergpanorama",
      tags: ["realistisch", "minimal", "surreal"],
      draw: function (ctx, W, H, rng, pal, opt) {
        var sky = ctx.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, pal.light); sky.addColorStop(1, pal.bg);
        ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
        var sunX = W * (0.2 + rng() * 0.6), sunY = H * (0.15 + rng() * 0.25), sunR = W * (0.06 + rng() * 0.06);
        ctx.fillStyle = pal.base;
        ctx.beginPath(); ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2); ctx.fill();
        var layers = opt.count(3, 4);
        for (var i = 0; i < layers; i++) {
          ctx.fillStyle = mix(pal.dark, pal.bg, i / layers * 0.7);
          ctx.beginPath();
          ctx.moveTo(0, H);
          var y = H * (0.45 + i * 0.13);
          var x = 0;
          while (x < W) {
            x += W / (6 + rng() * 6);
            y = H * (0.4 + i * 0.12) + (rng() - 0.5) * H * 0.12;
            ctx.lineTo(x, y);
          }
          ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
        }
      }
    },
    {
      id: "wellen", label: "Wellen",
      tags: ["animiert", "abstrakt", "realistisch", "minimal"],
      draw: function (ctx, W, H, rng, pal, opt) {
        ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
        var n = opt.count(5, 9);
        for (var i = 0; i < n; i++) {
          var y0 = H * (0.25 + (i / n) * 0.7);
          ctx.fillStyle = mix(pal.cols[i % pal.cols.length], pal.dark, i / n * 0.5);
          ctx.beginPath();
          ctx.moveTo(0, H);
          for (var x = 0; x <= W; x += 12) {
            var yy = y0 + Math.sin(x / W * Math.PI * (2 + rng() * 0) + opt.t * 0.0016 + i) * H * 0.05;
            ctx.lineTo(x, yy);
          }
          ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
        }
      }
    },
    {
      id: "stadt", label: "Stadt-Silhouette",
      tags: ["futuristisch", "realistisch", "retro", "surreal"],
      draw: function (ctx, W, H, rng, pal, opt) {
        ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
        if (opt.futuristisch) { // Raster + Glow
          ctx.strokeStyle = "rgba(255,255,255,0.08)"; ctx.lineWidth = 1;
          for (var gx = 0; gx < W; gx += 40) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }
          for (var gy = 0; gy < H; gy += 40) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }
        }
        var n = opt.count(7, 12), x = 0;
        while (x < W) {
          var bw = W * (0.04 + rng() * 0.08), bh = H * (0.2 + rng() * 0.45);
          ctx.fillStyle = mix(pal.dark, "#000000", opt.futuristisch ? 0.2 : 0);
          ctx.fillRect(x, H - bh, bw, bh);
          if (opt.detailreich) { // Fenster
            ctx.fillStyle = pal.light;
            for (var wy = H - bh + 12; wy < H - 10; wy += 18) {
              for (var wx = x + 6; wx < x + bw - 6; wx += 14) {
                if (rng() > 0.45) ctx.fillRect(wx, wy, 7, 9);
              }
            }
          }
          x += bw + 2;
        }
        if (opt.surreal) { // schwebende Kugel
          ctx.fillStyle = pal.base;
          ctx.beginPath(); ctx.arc(W * 0.75, H * 0.2 + Math.sin(opt.t * 0.001) * 12, W * 0.07, 0, Math.PI * 2); ctx.fill();
        }
      }
    },
    {
      id: "baum", label: "Fraktalbaum",
      tags: ["abstrakt", "minimal", "surreal", "detailreich"],
      draw: function (ctx, W, H, rng, pal, opt) {
        ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
        function branch(x, y, angle, len, w, depth) {
          if (depth <= 0 || len < 4) return;
          var x2 = x + Math.cos(angle) * len, y2 = y + Math.sin(angle) * len;
          ctx.strokeStyle = mix(pal.dark, pal.base, depth / opt.count(6, 9));
          ctx.lineWidth = w;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke();
          var n = opt.detailarm ? 2 : (rng() < 0.3 ? 3 : 2);
          for (var i = 0; i < n; i++) {
            branch(x2, y2, angle + (rng() - 0.5) * 1.2, len * (0.68 + rng() * 0.1), w * 0.7, depth - 1);
          }
        }
        branch(W / 2, H, -Math.PI / 2, H * 0.22, W * 0.012, opt.count(6, 9));
        ctx.fillStyle = pal.base;
        ctx.beginPath(); ctx.arc(W / 2, H * 0.08 + Math.sin(opt.t * 0.0012) * 6, W * 0.05, 0, Math.PI * 2); ctx.fill();
      }
    },
    {
      id: "kreise", label: "Kreiskomposition",
      tags: ["abstrakt", "minimal", "retro", "niedlich"],
      draw: function (ctx, W, H, rng, pal, opt) {
        ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
        var cols = opt.minimal ? [pal.base] : pal.cols.concat([mix(pal.base, "#ffffff", 0.5)]);
        var n = opt.count(4, 9);
        for (var i = 0; i < n; i++) {
          ctx.fillStyle = cols[Math.floor(rng() * cols.length)];
          ctx.globalAlpha = 0.55 + rng() * 0.45;
          ctx.beginPath();
          ctx.arc(rng() * W, rng() * H, W * (0.05 + rng() * 0.22), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        if (opt.niedlich) { // niedliche Augen
          ctx.fillStyle = pal.dark;
          var ex = W * 0.5, ey = H * 0.5, er = W * 0.09;
          ctx.beginPath(); ctx.arc(ex - er, ey, er * 0.35, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(ex + er, ey, er * 0.35, 0, Math.PI * 2); ctx.fill();
        }
      }
    },
    {
      id: "flowfield", label: "Flow Field",
      tags: ["abstrakt", "animiert", "futuristisch", "detailreich"],
      draw: function (ctx, W, H, rng, pal, opt) {
        ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
        var lines = opt.count(60, 160);
        ctx.lineWidth = 2;
        for (var i = 0; i < lines; i++) {
          var x = rng() * W, y = rng() * H;
          ctx.strokeStyle = mix(pal.pick(rng), pal.dark, rng() * 0.5);
          ctx.globalAlpha = 0.5 + rng() * 0.5;
          ctx.beginPath(); ctx.moveTo(x, y);
          var steps = 20 + rng() * 40;
          for (var s = 0; s < steps; s++) {
            var a = Math.sin(x * 0.004 + opt.t * 0.0004) + Math.cos(y * 0.004) + Math.sin((x + y) * 0.002);
            x += Math.cos(a * 2) * 8; y += Math.sin(a * 2) * 8;
            ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
    },
    {
      id: "sonnenuntergang", label: "Sonnenuntergang",
      tags: ["realistisch", "retro", "minimal", "niedlich"],
      draw: function (ctx, W, H, rng, pal, opt) {
        var sky = ctx.createLinearGradient(0, 0, 0, H * 0.62);
        sky.addColorStop(0, pal.light); sky.addColorStop(1, pal.base);
        ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H * 0.62);
        var sunR = W * (0.12 + rng() * 0.08);
        ctx.fillStyle = mix(pal.base, "#ffffff", 0.25);
        ctx.beginPath(); ctx.arc(W * (0.3 + rng() * 0.4), H * 0.5, sunR, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = mix(pal.dark, pal.base, 0.4);
        ctx.fillRect(0, H * 0.62, W, H * 0.38);
        // Wasser-Linien
        ctx.strokeStyle = pal.light; ctx.lineWidth = 3; ctx.globalAlpha = 0.7;
        var n = opt.count(6, 14);
        for (var i = 0; i < n; i++) {
          var y = H * (0.66 + (i / n) * 0.3);
          ctx.beginPath();
          for (var x = 0; x <= W; x += 16) {
            ctx.lineTo(x, y + Math.sin(x * 0.02 + opt.t * 0.002 + i) * 6);
          }
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
    },
    {
      id: "sterne", label: "Sternenhimmel",
      tags: ["surreal", "futuristisch", "niedlich", "animiert"],
      draw: function (ctx, W, H, rng, pal, opt) {
        ctx.fillStyle = pal.dark; ctx.fillRect(0, 0, W, H);
        var n = opt.count(40, 160);
        for (var i = 0; i < n; i++) {
          var r = rng();
          ctx.fillStyle = r > 0.85 ? pal.base : (r > 0.6 ? pal.light : "#ffffff");
          var rr = 1 + rng() * (opt.detailreich ? 4 : 2);
          var tw = opt.animiert ? (0.5 + 0.5 * Math.sin(opt.t * 0.003 + i)) : 1;
          ctx.globalAlpha = tw;
          ctx.beginPath(); ctx.arc(rng() * W, rng() * H, rr, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.fillStyle = pal.base;
        ctx.beginPath();
        ctx.arc(W * 0.72, H * 0.22, W * 0.09, 0, Math.PI * 2);
        ctx.arc(W * 0.68, H * 0.19, W * 0.075, 0, Math.PI * 2, true);
        ctx.fill();
      }
    },
    {
      id: "blume", label: "Blüte",
      tags: ["niedlich", "abstrakt", "minimal", "surreal"],
      draw: function (ctx, W, H, rng, pal, opt) {
        ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
        var cx = W / 2, cy = H / 2;
        var petals = opt.count(5, 12);
        for (var i = 0; i < petals; i++) {
          var a = (i / petals) * Math.PI * 2 + opt.t * 0.0002;
          var len = W * (0.18 + rng() * 0.16);
          ctx.fillStyle = i % 2 ? pal.pick(rng) : mix(pal.pick(rng), pal.light, 0.5);
          ctx.beginPath();
          ctx.ellipse(cx + Math.cos(a) * len * 0.55, cy + Math.sin(a) * len * 0.55,
            len * 0.5, len * 0.28, a, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = pal.dark;
        ctx.beginPath(); ctx.arc(cx, cy, W * 0.07, 0, Math.PI * 2); ctx.fill();
      }
    },
    {
      id: "abstrakt", label: "Formen-Mix",
      tags: ["abstrakt", "retro", "futuristisch", "surreal"],
      draw: function (ctx, W, H, rng, pal, opt) {
        ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
        var shapes = opt.count(6, 14);
        var cols = pal.cols.concat([mix(pal.base, "#000000", 0.15)]);
        for (var i = 0; i < shapes; i++) {
          ctx.fillStyle = cols[Math.floor(rng() * cols.length)];
          ctx.globalAlpha = 0.6 + rng() * 0.4;
          var x = rng() * W, y = rng() * H, s = W * (0.05 + rng() * 0.18);
          var kind = Math.floor(rng() * 3);
          ctx.beginPath();
          if (kind === 0) ctx.rect(x - s / 2, y - s / 2, s, s);
          else if (kind === 1) { ctx.arc(x, y, s / 2, 0, Math.PI * 2); }
          else {
            ctx.moveTo(x, y - s / 2);
            ctx.lineTo(x + s / 2, y + s / 2);
            ctx.lineTo(x - s / 2, y + s / 2);
            ctx.closePath();
          }
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        if (opt.retro) { // Grain
          ctx.globalAlpha = 0.06; ctx.fillStyle = "#000";
          for (var g = 0; g < H; g += 4) ctx.fillRect(0, g, W, 1);
          ctx.globalAlpha = 1;
        }
      }
    }
  ];

  /* ---------- gelernte Präferenzen ---------- */
  var LEARN_KEY = "gkg-learn", GAL_KEY = "gkg-gallery";
  function loadJSON(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function saveJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function learnKey(styles, colorIds, motifId) { return styles.slice().sort().join("+") + "|" + colorIds.slice().sort().join("+") + "|" + motifId; }
  function motifWeight(motif, styles, colorKey) {
    var base = 1;
    styles.forEach(function (s) { if (motif.tags.indexOf(s) >= 0) base *= 1.8; });
    var learn = loadJSON(LEARN_KEY, {});
    var rec = learn[learnKey(styles, colorKey.split("+"), motif.id)];
    if (rec) {
      var score = 1 + 1.5 * (rec.gut || 0) + 0.3 * (rec.mittel || 0) - 0.9 * (rec.schlecht || 0);
      base *= Math.max(0.15, score);
    }
    return base;
  }
  function pickMotif(rng, styles, colorKey) {
    var total = 0, i, w;
    for (i = 0; i < MOTIFS.length; i++) { w = motifWeight(MOTIFS[i], styles, colorKey); MOTIFS[i]._w = w; total += w; }
    var r = rng() * total;
    for (i = 0; i < MOTIFS.length; i++) { r -= MOTIFS[i]._w; if (r <= 0) return MOTIFS[i]; }
    return MOTIFS[MOTIFS.length - 1];
  }

  /* ---------- Render ---------- */
  var canvas = document.getElementById("artCanvas");
  var ctx = canvas.getContext("2d");
  var W = canvas.width, H = canvas.height;
  var rafId = null, currentT = 0;

  function buildPalette(colorHexes, styles) {
    var futuristisch = styles.indexOf("futuristisch") >= 0;
    var cols = colorHexes.slice();
    var pal = {
      base: cols[0],
      dark: shade(cols[1] || cols[0], -30),
      light: shade(cols[2] || cols[0], 35),
      cols: cols.concat([shade(cols[0], 45), shade(cols[1] || cols[0], 45), shade(cols[2] || cols[0], -45)]),
      bg: futuristisch ? "#0b1512" : "#faf7f2"
    };
    pal.pick = function (rng) { return pal.cols[Math.floor(rng() * pal.cols.length)]; };
    return pal;
  }

  function render(seed, styles, colorHexes, motifId, t) {
    var rng = mulberry32(seed);
    var motif = null;
    for (var i = 0; i < MOTIFS.length; i++) if (MOTIFS[i].id === motifId) motif = MOTIFS[i];
    if (!motif) motif = pickMotif(rng, styles, COLORS.find(function (c) { return c.hex === colorHex; }).id);
    var pal = buildPalette(colorHexes, styles);
    var detailreich = styles.indexOf("detailreich") >= 0;
    var detailarm = styles.indexOf("detailarm") >= 0;
    var minimal = styles.indexOf("minimal") >= 0;
    var opt = {
      t: t || rng() * 10000,
      futuristisch: styles.indexOf("futuristisch") >= 0,
      surreal: styles.indexOf("surreal") >= 0,
      retro: styles.indexOf("retro") >= 0,
      niedlich: styles.indexOf("niedlich") >= 0,
      animiert: styles.indexOf("animiert") >= 0,
      detailreich: detailreich,
      detailarm: detailarm,
      count: function (min, max) {
        var m = 1;
        if (detailreich) m *= 2.2;
        if (detailarm) m *= 0.45;
        if (minimal) m *= 0.35;
        return Math.max(2, Math.round((min + rng() * (max - min)) * m));
      }
    };
    ctx.clearRect(0, 0, W, H);
    motif.draw(ctx, W, H, rng, pal, opt);
    if (opt.retro) {
      ctx.globalAlpha = 0.05; ctx.fillStyle = "#7a5c2e"; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
    }
    return motif;
  }

  function renderLoop(seed, styles, colorHexes, motifId) {
    if (rafId) cancelAnimationFrame(rafId);
    if (styles.indexOf("animiert") >= 0) {
      var start = performance.now();
      var tick = function (now) {
        render(seed, styles, colorHexes, motifId, now - start);
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    } else {
      render(seed, styles, colorHexes, motifId, 0);
    }
  }

  /* ---------- UI State ---------- */
  var selStyles = [], selColors = [];
  var cur = null; // {seed, styles, colorId, motifId, rated}

  var styleGrid = document.getElementById("styleGrid");
  var colorRow = document.getElementById("colorRow");
  var generateBtn = document.getElementById("generateBtn");

  STYLES.forEach(function (s) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "chip"; b.textContent = s.label; b.dataset.id = s.id;
    b.addEventListener("click", function () {
      var i = selStyles.indexOf(s.id);
      if (i >= 0) { selStyles.splice(i, 1); b.classList.remove("is-active"); }
      else {
        if (selStyles.length >= STYLE_COUNT) return;
        selStyles.push(s.id); b.classList.add("is-active");
      }
      refreshChips(); refreshGenerate();
    });
    styleGrid.appendChild(b);
  });
  function refreshChips() {
    var chips = styleGrid.querySelectorAll(".chip");
    chips.forEach(function (c) {
      var active = selStyles.indexOf(c.dataset.id) >= 0;
      c.classList.toggle("is-disabled", !active && selStyles.length >= STYLE_COUNT);
    });
  }

  COLORS.forEach(function (c) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "swatch"; b.title = c.label; b.dataset.id = c.id;
    b.innerHTML = '<span style="background:' + c.hex + '"></span>';
    b.setAttribute("aria-label", c.label);
    b.addEventListener("click", function () {
      var i = selColors.indexOf(c.id);
      if (i >= 0) { selColors.splice(i, 1); b.classList.remove("is-active"); }
      else {
        if (selColors.length >= COLOR_COUNT) return;
        selColors.push(c.id); b.classList.add("is-active");
      }
      refreshSwatches(); refreshGenerate();
    });
    colorRow.appendChild(b);
  });

    function refreshSwatches() {
    colorRow.querySelectorAll(".swatch").forEach(function (x) {
      x.classList.toggle("is-disabled", selColors.indexOf(x.dataset.id) < 0 && selColors.length >= COLOR_COUNT);
    });
  }
  function refreshGenerate() { generateBtn.disabled = !(selStyles.length === STYLE_COUNT && selColors.length === COLOR_COUNT); }

  /* ---------- Generieren ---------- */
  function colorHexes(ids) { return ids.map(function (id) { var c = COLORS.find(function (x) { return x.id === id; }); return c ? c.hex : COLORS[0].hex; }); }

  function generate(newSeed) {
    if (!(selStyles.length === STYLE_COUNT && selColors.length === COLOR_COUNT)) return;
    var seed = newSeed != null ? newSeed : Math.floor(Math.random() * 2147483647);
    var rng = mulberry32(seed);
    var motif = pickMotif(rng, selStyles, selColors.join(","));
    cur = { seed: seed, styles: selStyles.slice(), colorIds: selColors.slice(), motifId: motif.id, rated: null };
    renderLoop(seed, cur.styles, colorHexes(selColors), motif.id);
    document.getElementById("stageEmpty").hidden = true;
    canvas.hidden = false;
    document.getElementById("stageBar").hidden = false;
    document.getElementById("ratingBar").hidden = false;
    document.getElementById("motifLabel").textContent = "Motiv: " + motif.label;
    document.getElementById("seedLabel").textContent = "Seed: " + seed;
    document.getElementById("ratingThanks").hidden = true;
    document.querySelectorAll(".btn-rate").forEach(function (b) { b.classList.remove("is-rated"); });
    var url = "?seed=" + seed + "&s=" + cur.styles.join(",") + "&c=" + selColors.join(",");
    history.replaceState(null, "", url);
    saveToGallery();
  }

  generateBtn.addEventListener("click", function () { generate(); });

  /* ---------- Bewerten (lernen) ---------- */
  function rate(kind) {
    if (!cur || cur.rated) return;
    cur.rated = kind;
    var learn = loadJSON(LEARN_KEY, {});
    var k = learnKey(cur.styles, cur.colorIds, cur.motifId);
    if (!learn[k]) learn[k] = { gut: 0, mittel: 0, schlecht: 0 };
    learn[k][kind]++;
    saveJSON(LEARN_KEY, learn);
    document.getElementById("ratingThanks").hidden = false;
    document.querySelectorAll(".btn-rate").forEach(function (b) { b.classList.remove("is-rated"); });
    var map = { gut: "rateGood", mittel: "rateMid", schlecht: "rateBad" };
    document.getElementById(map[kind]).classList.add("is-rated");
    saveToGallery();
  }
  document.getElementById("rateGood").addEventListener("click", function () { rate("gut"); });
  document.getElementById("rateMid").addEventListener("click", function () { rate("mittel"); });
  document.getElementById("rateBad").addEventListener("click", function () { rate("schlecht"); });

  /* ---------- Galerie ---------- */
  function saveToGallery() {
    if (!cur) return;
    var gal = loadJSON(GAL_KEY, []);
    var thumb = document.createElement("canvas");
    thumb.width = 240; thumb.height = 300;
    thumb.getContext("2d").drawImage(canvas, 0, 0, 240, 300);
    gal.unshift({ seed: cur.seed, styles: cur.styles, colorIds: cur.colorIds, motifId: cur.motifId, rating: cur.rated, thumb: thumb.toDataURL("image/png"), ts: Date.now() });
    gal = gal.slice(0, 12);
    saveJSON(GAL_KEY, gal);
    renderGallery();
  }
  function renderGallery() {
    var grid = document.getElementById("galleryGrid");
    grid.innerHTML = "";
    var gal = loadJSON(GAL_KEY, []);
    if (!gal.length) {
      grid.innerHTML = '<p class="gallery-empty">Noch keine Kunstwerke generiert.</p>';
      return;
    }
    gal.forEach(function (g) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "gallery-item";
      var motif = MOTIFS.find(function (m) { return m.id === g.motifId; });
      b.innerHTML = '<img src="' + g.thumb + '" alt="Generiertes Kunstwerk" />' +
        '<div class="gallery-meta"><span>' + (motif ? motif.label : g.motifId) + '</span>' +
        '<span class="gallery-rating ' + (g.rating || "") + '">' + (g.rating ? ({ gut: "Gut", mittel: "Mittel", schlecht: "Schlecht" })[g.rating] : "–") + "</span></div>";
      b.addEventListener("click", function () {
        selStyles = g.styles.slice();
        selColors = g.colorIds.slice();
        styleGrid.querySelectorAll(".chip").forEach(function (c) { c.classList.toggle("is-active", selStyles.indexOf(c.dataset.id) >= 0); });
        colorRow.querySelectorAll(".swatch").forEach(function (c) { c.classList.toggle("is-active", selColors.indexOf(c.dataset.id) >= 0); });
        refreshChips(); refreshGenerate();
        generate(g.seed);
      });
      grid.appendChild(b);
    });
  }

  /* ---------- Teilen & Download ---------- */
  document.getElementById("shareBtn").addEventListener("click", function () {
    var url = location.origin + location.pathname + "?seed=" + (cur ? cur.seed : "") + (cur ? "&s=" + cur.styles.join(",") + "&c=" + cur.colorIds.join(",") : "");
    if (navigator.clipboard) { navigator.clipboard.writeText(url); }
    this.textContent = "Kopiert ✓";
    var btn = this;
    setTimeout(function () { btn.textContent = "Link kopieren"; }, 1500);
  });
  document.getElementById("downloadBtn").addEventListener("click", function () {
    if (!cur) return;
    var a = document.createElement("a");
    a.download = "generative-kunst-" + cur.seed + ".png";
    a.href = canvas.toDataURL("image/png");
    a.click();
  });

  /* ---------- Init: URL-Parameter (geteilte Seeds) ---------- */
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
