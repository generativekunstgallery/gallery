/* ============================================================
   Generative Kunst Gallery v3
   Alles lokal: Seed-RNG, Canvas-Renderer, Lern-Logik.
   Jeder Stil verändert das Bild sichtbar (Post-FX + Parameter),
   robuste Fallbacks, mehr Abwechslung pro Seed.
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
    { id: "tuerkis",   label: "Türkis",        hex: "#2dd4bf" },
    { id: "pink",      label: "Pink",          hex: "#f472b6" },
    { id: "orange",    label: "Orange",        hex: "#fb923c" },
    { id: "rot",       label: "Rot",           hex: "#ef4444" },
    { id: "gelb",      label: "Sonnengelb",    hex: "#facc15" },
    { id: "limette",   label: "Limette",       hex: "#a3e635" },
    { id: "indigo",    label: "Indigo",        hex: "#6366f1" },
    { id: "graphit",   label: "Graphit",       hex: "#4b5563" },
    { id: "kreide",    label: "Kreide",        hex: "#e5e7eb" }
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
  function rgbStr(c, a) { return "rgba(" + c.r + "," + c.g + "," + c.b + "," + (a == null ? 1 : a) + ")"; }
  function shade(hex, amt) {
    var c = hexToRgb(hex);
    function ch(v) { return Math.max(0, Math.min(255, Math.round(v + amt * 2.2))); }
    return "rgb(" + ch(c.r) + "," + ch(c.g) + "," + ch(c.b) + ")";
  }
  function mix(h1, h2, t) {
    var a = hexToRgb(h1), b = hexToRgb(h2);
    function ch(x, y) { return Math.round(x + (y - x) * t); }
    return "rgb(" + ch(a.r, b.r) + "," + ch(a.g, b.g) + "," + ch(a.b, b.b) + ")";
  }

  /* ---------- Motive ---------- */
  var MOTIFS = [
    {
      id: "bergpanorama", label: "Bergpanorama",
      tags: ["realistisch", "minimal", "surreal", "retro"],
      draw: function (ctx, W, H, rng, pal, opt) {
        var sky = ctx.createLinearGradient(0, 0, 0, H * 0.7);
        sky.addColorStop(0, pal.light); sky.addColorStop(1, pal.bg);
        ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
        var sunX = W * (0.25 + rng() * 0.5), sunY = H * (0.14 + rng() * 0.2), sunR = W * (0.05 + rng() * 0.05);
        ctx.fillStyle = pal.cols[0];
        ctx.beginPath(); ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2); ctx.fill();
        var layers = opt.count(3, 5);
        for (var i = 0; i < layers; i++) {
          ctx.fillStyle = mix(pal.cols[i % pal.cols.length], pal.ink, 0.15 + (i / layers) * 0.55);
          ctx.beginPath(); ctx.moveTo(0, H);
          var baseY = H * (0.42 + i * 0.11);
          for (var x = 0; x <= W; x += 14) {
            ctx.lineTo(x, baseY + Math.sin(x * 0.008 + i * 2.1) * H * 0.05 + (rng() - 0.5) * H * 0.03);
          }
          ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
        }
        if (opt.detailreich) { // Tannen als Dreiecke
          ctx.fillStyle = pal.ink;
          for (var t2 = 0; t2 < opt.count(10, 30); t2++) {
            var tx = rng() * W, ty = H * (0.75 + rng() * 0.2), th = H * 0.03 * (0.5 + rng());
            ctx.beginPath(); ctx.moveTo(tx, ty - th); ctx.lineTo(tx - th * 0.3, ty); ctx.lineTo(tx + th * 0.3, ty); ctx.closePath(); ctx.fill();
          }
        }
      }
    },
    {
      id: "wellen", label: "Wellen",
      tags: ["animiert", "abstrakt", "realistisch", "minimal", "niedlich"],
      draw: function (ctx, W, H, rng, pal, opt) {
        ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
        var n = opt.count(4, 8);
        var ph = rng() * 10;
        for (var i = 0; i < n; i++) {
          var y0 = H * (0.3 + (i / n) * 0.65);
          ctx.fillStyle = rgbStr(hexToRgb(pal.cols[i % pal.cols.length]), 0.85 - i * 0.07);
          ctx.beginPath(); ctx.moveTo(0, H);
          var amp = H * (0.03 + rng() * 0.05), freq = 1.5 + rng() * 2.5;
          for (var x = 0; x <= W; x += 10) {
            ctx.lineTo(x, y0 + Math.sin(x / W * Math.PI * freq + ph + opt.t * 0.0012 + i) * amp);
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
        var glow = opt.futuristisch;
        var n = opt.count(6, 11), x = -10;
        while (x < W) {
          var bw = W * (0.05 + rng() * 0.07), bh = H * (0.25 + rng() * 0.45);
          ctx.fillStyle = mix(pal.ink, "#000000", glow ? 0.25 : 0.1);
          if (glow) { ctx.shadowColor = pal.cols[0]; ctx.shadowBlur = 18; }
          ctx.fillRect(x, H - bh, bw, bh);
          ctx.shadowBlur = 0;
          if (opt.detailreich || glow) {
            ctx.fillStyle = pal.cols[Math.floor(rng() * pal.cols.length)];
            for (var wy = H - bh + 10; wy < H - 8; wy += 16) {
              for (var wx = x + 5; wx < x + bw - 5; wx += 12) {
                if (rng() > (glow ? 0.25 : 0.55)) {
                  if (glow) { ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 8; }
                  ctx.fillRect(wx, wy, 6, 8);
                }
              }
            }
            ctx.shadowBlur = 0;
          }
          x += bw + 3;
        }
        if (opt.surreal) {
          ctx.fillStyle = pal.cols[0];
          ctx.beginPath(); ctx.arc(W * 0.78, H * 0.18 + Math.sin(opt.t * 0.001) * 14, W * 0.08, 0, Math.PI * 2); ctx.fill();
        }
      }
    },
    {
      id: "baum", label: "Fraktalbaum",
      tags: ["abstrakt", "minimal", "surreal", "detailreich", "niedlich"],
      draw: function (ctx, W, H, rng, pal, opt) {
        ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
        var depth = opt.count(6, 9);
        function branch(x, y, angle, len, w, d) {
          if (d <= 0 || len < 5) {
            if (opt.niedlich) { ctx.fillStyle = pal.cols[0]; ctx.beginPath(); ctx.arc(x, y, len * 0.5 + 2, 0, Math.PI * 2); ctx.fill(); }
            return;
          }
          var x2 = x + Math.cos(angle) * len, y2 = y + Math.sin(angle) * len;
          ctx.strokeStyle = mix(pal.ink, pal.cols[0], 0.5 - d / depth * 0.4);
          ctx.lineWidth = w;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke();
          var n = opt.detailarm ? 2 : (rng() < 0.25 ? 3 : 2);
          for (var i = 0; i < n; i++) branch(x2, y2, angle + (rng() - 0.5) * 1.1, len * (0.66 + rng() * 0.12), Math.max(1, w * 0.68), d - 1);
        }
        branch(W / 2, H * 1.02, -Math.PI / 2 + (rng() - 0.5) * 0.2, H * 0.2, W * 0.011, depth);
        if (!opt.niedlich) {
          ctx.fillStyle = pal.cols[0];
          ctx.beginPath(); ctx.arc(W / 2 + Math.sin(opt.t * 0.001) * 8, H * 0.1, W * 0.045, 0, Math.PI * 2); ctx.fill();
        }
      }
    },
    {
      id: "kreise", label: "Kreiskomposition",
      tags: ["abstrakt", "minimal", "retro", "niedlich"],
      draw: function (ctx, W, H, rng, pal, opt) {
        ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
        var n = opt.count(3, 8);
        for (var i = 0; i < n; i++) {
          ctx.fillStyle = rgbStr(hexToRgb(pal.cols[Math.floor(rng() * pal.cols.length)]), 0.5 + rng() * 0.4);
          ctx.beginPath();
          ctx.arc(W * (0.2 + rng() * 0.6), H * (0.2 + rng() * 0.6), W * (0.06 + rng() * 0.2), 0, Math.PI * 2);
          ctx.fill();
        }
        if (opt.niedlich) {
          var ex = W * 0.5, ey = H * 0.5, er = W * 0.1;
          ctx.fillStyle = pal.ink;
          ctx.beginPath(); ctx.arc(ex - er * 0.45, ey - er * 0.2, er * 0.12, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(ex + er * 0.45, ey - er * 0.2, er * 0.12, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = pal.ink; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(ex, ey + er * 0.1, er * 0.4, 0.2, Math.PI - 0.2); ctx.stroke();
        }
      }
    },
    {
      id: "flowfield", label: "Flow Field",
      tags: ["abstrakt", "animiert", "futuristisch", "detailreich"],
      draw: function (ctx, W, H, rng, pal, opt) {
        ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
        var lines = opt.count(50, 150);
        ctx.lineWidth = 1.6;
        for (var i = 0; i < lines; i++) {
          var x = rng() * W, y = rng() * H;
          ctx.strokeStyle = rgbStr(hexToRgb(pal.cols[Math.floor(rng() * pal.cols.length)]), 0.35 + rng() * 0.45);
          ctx.beginPath(); ctx.moveTo(x, y);
          var steps = 24 + rng() * 50;
          for (var s = 0; s < steps; s++) {
            var a = Math.sin(x * 0.005 + opt.t * 0.0003) + Math.cos(y * 0.005 - opt.t * 0.0002) + Math.sin((x + y) * 0.003);
            x += Math.cos(a * 2.2) * 9; y += Math.sin(a * 2.2) * 9;
            ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      }
    },
    {
      id: "sonnenuntergang", label: "Sonnenuntergang",
      tags: ["realistisch", "retro", "minimal", "niedlich"],
      draw: function (ctx, W, H, rng, pal, opt) {
        var horizon = H * 0.6;
        var sky = ctx.createLinearGradient(0, 0, 0, horizon);
        sky.addColorStop(0, pal.light); sky.addColorStop(1, pal.cols[0]);
        ctx.fillStyle = sky; ctx.fillRect(0, 0, W, horizon);
        var sunR = W * (0.13 + rng() * 0.07);
        ctx.fillStyle = mix(pal.cols[0], "#ffffff", 0.2);
        ctx.beginPath(); ctx.arc(W * (0.3 + rng() * 0.4), horizon - sunR * 0.3, sunR, 0, Math.PI * 2); ctx.fill();
        var sea = ctx.createLinearGradient(0, horizon, 0, H);
        sea.addColorStop(0, mix(pal.cols[1] || pal.cols[0], pal.ink, 0.3)); sea.addColorStop(1, pal.ink);
        ctx.fillStyle = sea; ctx.fillRect(0, horizon, W, H - horizon);
        ctx.strokeStyle = rgbStr(hexToRgb(pal.light), 0.6); ctx.lineWidth = 3;
        var n = opt.count(5, 12);
        for (var i = 0; i < n; i++) {
          var y = horizon + (i / n) * (H - horizon) * 0.9 + 8;
          ctx.beginPath();
          for (var x = 0; x <= W; x += 18) ctx.lineTo(x, y + Math.sin(x * 0.02 + opt.t * 0.002 + i * 1.7) * 5);
          ctx.stroke();
        }
      }
    },
    {
      id: "sterne", label: "Sternenhimmel",
      tags: ["surreal", "futuristisch", "niedlich", "animiert"],
      draw: function (ctx, W, H, rng, pal, opt) {
        ctx.fillStyle = pal.ink; ctx.fillRect(0, 0, W, H);
        var n = opt.count(40, 170);
        for (var i = 0; i < n; i++) {
          var r = rng();
          ctx.fillStyle = r > 0.88 ? pal.cols[0] : (r > 0.6 ? pal.light : "#ffffff");
          var tw = opt.animiert ? (0.4 + 0.6 * Math.abs(Math.sin(opt.t * 0.002 + i))) : 1;
          ctx.globalAlpha = tw * (0.5 + rng() * 0.5);
          ctx.beginPath(); ctx.arc(rng() * W, rng() * H, 1 + rng() * (opt.detailreich ? 3.5 : 1.8), 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
        var mx = W * 0.72, my = H * 0.2, mr = W * 0.085;
        ctx.fillStyle = pal.cols[0];
        ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
        ctx.globalCompositeOperation = "destination-out";
        ctx.beginPath(); ctx.arc(mx - mr * 0.4, my - mr * 0.25, mr * 0.85, 0, Math.PI * 2); ctx.fill();
        ctx.globalCompositeOperation = "source-over";
        if (opt.surreal) { // Ringplanet
          ctx.strokeStyle = pal.cols[1] || pal.cols[0]; ctx.lineWidth = W * 0.012;
          ctx.beginPath(); ctx.ellipse(W * 0.3, H * 0.7, W * 0.16, W * 0.05, -0.4 + Math.sin(opt.t * 0.0008) * 0.1, 0, Math.PI * 2); ctx.stroke();
        }
      }
    },
    {
      id: "blume", label: "Blüte",
      tags: ["niedlich", "abstrakt", "minimal", "surreal"],
      draw: function (ctx, W, H, rng, pal, opt) {
        ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
        var cx = W / 2, cy = H / 2;
        var petals = opt.count(6, 12);
        for (var i = 0; i < petals; i++) {
          var a = (i / petals) * Math.PI * 2 + opt.t * 0.0002;
          var len = W * (0.2 + rng() * 0.14);
          ctx.fillStyle = rgbStr(hexToRgb(pal.cols[i % pal.cols.length]), 0.85);
          ctx.beginPath();
          ctx.ellipse(cx + Math.cos(a) * len * 0.5, cy + Math.sin(a) * len * 0.5, len * 0.5, len * 0.26, a, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = pal.cols[0];
        ctx.beginPath(); ctx.arc(cx, cy, W * 0.07, 0, Math.PI * 2); ctx.fill();
        if (opt.niedlich) {
          ctx.fillStyle = pal.ink;
          ctx.beginPath(); ctx.arc(cx - W * 0.03, cy - W * 0.015, W * 0.012, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(cx + W * 0.03, cy - W * 0.015, W * 0.012, 0, Math.PI * 2); ctx.fill();
        }
      }
    },
    {
      id: "formen", label: "Formen-Mix",
      tags: ["abstrakt", "retro", "futuristisch", "surreal", "minimal"],
      draw: function (ctx, W, H, rng, pal, opt) {
        ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
        var shapes = opt.count(5, 13);
        for (var i = 0; i < shapes; i++) {
          ctx.fillStyle = rgbStr(hexToRgb(pal.cols[Math.floor(rng() * pal.cols.length)]), 0.55 + rng() * 0.4);
          var x = rng() * W, y = rng() * H, s = W * (0.06 + rng() * 0.17);
          var kind = Math.floor(rng() * 3);
          ctx.beginPath();
          if (kind === 0) ctx.rect(x - s / 2, y - s / 2, s, s);
          else if (kind === 1) ctx.arc(x, y, s / 2, 0, Math.PI * 2);
          else { ctx.moveTo(x, y - s / 2); ctx.lineTo(x + s / 2, y + s / 2); ctx.lineTo(x - s / 2, y + s / 2); ctx.closePath(); }
          ctx.fill();
        }
      }
    }
  ];

  /* ---------- Post-FX je Stil ---------- */
  function postFX(ctx, W, H, rng, pal, opt) {
    if (opt.retro) {
      ctx.fillStyle = "rgba(122, 90, 46, 0.10)"; ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 0.05; ctx.fillStyle = "#000";
      for (var g = 0; g < H; g += 4) ctx.fillRect(0, g, W, 1);
      ctx.globalAlpha = 1;
    }
    if (opt.futuristisch) {
      ctx.strokeStyle = "rgba(255,255,255,0.07)"; ctx.lineWidth = 1;
      for (var gx = 0; gx < W; gx += 44) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }
      for (var gy = 0; gy < H; gy += 44) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }
    }
    if (opt.surreal) { // schwebende Formen
      for (var i = 0; i < opt.count(3, 6); i++) {
        ctx.fillStyle = rgbStr(hexToRgb(pal.cols[Math.floor(rng() * pal.cols.length)]), 0.8);
        var fx = rng() * W, fy = H * 0.15 + rng() * H * 0.3;
        ctx.beginPath(); ctx.arc(fx, fy + Math.sin(opt.t * 0.001 + i) * 16, W * (0.02 + rng() * 0.035), 0, Math.PI * 2); ctx.fill();
      }
    }
    if (opt.realistisch || opt.retro) { // Vignette
      var v = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75);
      v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.22)");
      ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    }
  }

  /* ---------- gelernte Präferenzen ---------- */
  var LEARN_KEY = "gkg-learn", GAL_KEY = "gkg-gallery";
  function loadJSON(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function saveJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function learnKey(styles, colorIds, motifId) { return styles.slice().sort().join("+") + "|" + colorIds.slice().sort().join("+") + "|" + motifId; }
  function motifWeight(motif, styles, colorKey) {
    var base = 1;
    styles.forEach(function (s) { if (motif.tags.indexOf(s) >= 0) base *= 1.9; });
    var rec = loadJSON(LEARN_KEY, {})[learnKey(styles, colorKey.split("+"), motif.id)];
    if (rec) base *= Math.max(0.15, 1 + 1.5 * (rec.gut || 0) + 0.3 * (rec.mittel || 0) - 0.9 * (rec.schlecht || 0));
    return base;
  }
  function pickMotif(rng, styles, colorKey) {
    var total = 0;
    MOTIFS.forEach(function (m) { m._w = motifWeight(m, styles, colorKey); total += m._w; });
    var r = rng() * total;
    for (var i = 0; i < MOTIFS.length; i++) { r -= MOTIFS[i]._w; if (r <= 0) return MOTIFS[i]; }
    return MOTIFS[MOTIFS.length - 1];
  }

  /* ---------- Render ---------- */
  var canvas = document.getElementById("artCanvas");
  var ctx = canvas.getContext("2d");
  var W = canvas.width, H = canvas.height;
  var rafId = null;

  function buildPalette(colorHexes, styles) {
    var f = styles.indexOf("futuristisch") >= 0;
    var r = styles.indexOf("retro") >= 0;
    var cols = colorHexes.slice();
    var pal = {
      base: cols[0],
      dark: shade(cols[1] || cols[0], -35),
      light: shade(cols[2] || cols[0], 45),
      cols: cols.concat([shade(cols[0], 50), shade(cols[1] || cols[0], 50), shade(cols[2] || cols[0], -40)]),
      bg: f ? "#0b1512" : (r ? "#f3ead8" : "#faf8f4"),
      ink: f ? "#dfe9e4" : "#1c2b24"
    };
    pal.pick = function (rng) { return pal.cols[Math.floor(rng() * pal.cols.length)]; };
    return pal;
  }

  function render(seed, styles, colorHexes, motifId, t) {
    var rng = mulberry32(seed);
    var motif = MOTIFS.find(function (m) { return m.id === motifId; }) || pickMotif(rng, styles, "x");
    var pal = buildPalette(colorHexes, styles);
    var opt = {
      t: t || rng() * 10000,
      count: function (min, max) {
        var m = 1;
        if (styles.indexOf("detailreich") >= 0) m *= 3;
        if (styles.indexOf("detailarm") >= 0) m *= 0.35;
        if (styles.indexOf("minimal") >= 0) m *= 0.3;
        return Math.max(2, Math.round((min + rng() * (max - min)) * m));
      }
    };
    STYLES.forEach(function (s) { opt[s.id] = styles.indexOf(s.id) >= 0; });
    ctx.clearRect(0, 0, W, H);
    try {
      motif.draw(ctx, W, H, rng, pal, opt);
    } catch (e) {
      // Fallback: immer das robuste Formen-Mix
      try { MOTIFS.find(function (m) { return m.id === "formen"; }).draw(ctx, W, H, rng, pal, opt); } catch (e2) {}
    }
    try { postFX(ctx, W, H, rng, pal, opt); } catch (e) {}
    return motif;
  }

  function renderLoop(seed, styles, colorHexes, motifId) {
    if (rafId) cancelAnimationFrame(rafId);
    if (styles.indexOf("animiert") >= 0) {
      var start = performance.now();
      var tick = function (now) { render(seed, styles, colorHexes, motifId, now - start); rafId = requestAnimationFrame(tick); };
      rafId = requestAnimationFrame(tick);
    } else {
      render(seed, styles, colorHexes, motifId, 0);
    }
  }

  /* ---------- UI State ---------- */
  var selStyles = [], selColors = [];
  var cur = null;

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
  }
  COLORS.forEach(function (c) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "swatch"; b.title = c.label; b.dataset.id = c.id;
    b.innerHTML = '<span style="background:' + c.hex + '"></span>';
    b.setAttribute("aria-label", c.label);
    b.addEventListener("click", function () {
      var i = selColors.indexOf(c.id);
      if (i >= 0) { selColors.splice(i, 1); b.classList.remove("is-active"); }
      else { if (selColors.length >= COLOR_COUNT) return; selColors.push(c.id); b.classList.add("is-active"); }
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
    document.getElementById("stageEmpty").hidden = true;
    canvas.hidden = false;
    renderLoop(seed, cur.styles, colorHexes(selColors), motif.id);
    document.getElementById("stageBar").hidden = false;
    document.getElementById("ratingBar").hidden = false;
    document.getElementById("motifLabel").textContent = "Motiv: " + motif.label;
    document.getElementById("seedLabel").textContent = "Seed: " + seed;
    document.getElementById("ratingThanks").hidden = true;
    document.querySelectorAll(".btn-rate").forEach(function (b) { b.classList.remove("is-rated"); });
    history.replaceState(null, "", "?seed=" + seed + "&s=" + cur.styles.join(",") + "&c=" + selColors.join(","));
    saveToGallery();
  }
  generateBtn.addEventListener("click", function () { generate(); });

  /* ---------- Bewerten ---------- */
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
    document.getElementById({ gut: "rateGood", mittel: "rateMid", schlecht: "rateBad" }[kind]).classList.add("is-rated");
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
      var motif = MOTIFS.find(function (m) { return m.id === g.motifId; });
      b.innerHTML = '<img src="' + g.thumb + '" alt="Generiertes Kunstwerk" />' +
        '<div class="gallery-meta"><span>' + (motif ? motif.label : g.motifId) + '</span>' +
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
    var a = document.createElement("a");
    a.download = "generative-kunst-" + cur.seed + ".png";
    a.href = canvas.toDataURL("image/png");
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
