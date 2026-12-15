/* The Urban Sponge — interactions */
(function () {
  "use strict";

  /* Sticky header state */
  var header = document.querySelector(".site-header");
  function onScroll() {
    if (header) { header.classList.toggle("scrolled", window.scrollY > 40); }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Mobile navigation */
  var toggle = document.getElementById("navToggle");
  var links = document.getElementById("navLinks");
  function closeMenu() {
    if (!links || !toggle) { return; }
    links.classList.remove("open");
    toggle.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  }
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", String(open));
    });
    links.addEventListener("click", function (e) {
      if (e.target.tagName === "A" || e.target === links) { closeMenu(); }
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeMenu();
      if (chatPanel) { chatPanel.classList.remove("is-open"); }
    }
  });

  /* Back button inside the mobile menu closes it */
  var menuBack = document.getElementById("menuBack");
  if (menuBack) {
    menuBack.addEventListener("click", closeMenu);
  }

  /* Scroll-reveal animations */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("visible"); });
  }

  /* Animated counters in hero */
  function animateCount(el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    var suffix = el.getAttribute("data-suffix") || "";
    var duration = 1400;
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = document.querySelectorAll(".stat-num");
  if ("IntersectionObserver" in window) {
    var cio = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            cio.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach(function (el) { cio.observe(el); });
  } else {
    counters.forEach(animateCount);
  }

  /* Interactive sponge-city principles */
  var principleData = {
    retention: {
      title: "Retention",
      text: "Rainwater is temporarily retained on site instead of being drained away immediately — reducing peak loads on urban drainage systems during heavy rainfall."
    },
    infiltration: {
      title: "Infiltration",
      text: "Rainwater seeps into the ground through permeable surfaces and vegetated areas, replenishing groundwater and restoring the natural water cycle."
    },
    storage: {
      title: "Storage",
      text: "Collected rainwater is stored in tanks and cisterns for later use — a local water reserve for irrigation and other suitable non-potable applications."
    },
    evaporation: {
      title: "Evaporation",
      text: "Water returns to the atmosphere through evaporation and plant transpiration, cooling the urban microclimate and reducing heat island effects."
    },
    reuse: {
      title: "Reuse",
      text: "Stored rainwater is used where drinking water quality is not required — for irrigation, plant watering and other suitable purposes, cutting demand on drinking water supplies."
    }
  };
  var buttons = document.querySelectorAll(".principle");
  var titleEl = document.getElementById("principleTitle");
  var textEl = document.getElementById("principleText");
  buttons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      buttons.forEach(function (b) { b.classList.remove("is-active"); });
      btn.classList.add("is-active");
      var data = principleData[btn.getAttribute("data-principle")];
      if (data && titleEl && textEl) {
        titleEl.textContent = data.title;
        textEl.textContent = data.text;
      }
    });
  });

  /* Interactive city illustration (+ hotspots) */
  var cityData = {
    greenroof: {
      title: "Green Roof",
      text: "Extensive and intensive green roofs retain rainwater on the roof, cool the building through evaporation and create new green space in the city. We plan and install them on commercial, residential and public buildings."
    },
    cistern: {
      title: "Cistern & Rainwater Reuse",
      text: "Downpipes lead rainwater into an underground cistern. The stored water is reused for irrigation and other non-potable applications — and an overflow lets surplus water infiltrate locally instead of entering the sewer."
    },
    swale: {
      title: "Rain Garden / Swale",
      text: "Planted depressions collect runoff from streets and roofs, temporarily store it and let it slowly infiltrate. The topsoil filters pollutants while reducing local flood risk."
    },
    street: {
      title: "Permeable Pavement & Depaving",
      text: "Permeable pavers, gravel surfaces and unsealed areas replace asphalt and concrete, letting rainwater seep into the ground instead of running off into the sewer."
    },
    tree: {
      title: "Street Trees with Enlarged Tree Pits",
      text: "Trees with larger, unsealed root zones store rainwater, provide shade and evaporative cooling — reducing urban heat islands and improving air quality."
    },
    sewer: {
      title: "The Conventional Sewer",
      text: "Without sponge city measures, rainwater is drained away as fast as possible. During heavy rainfall the sewer system overflows — that's exactly what the sponge city principle prevents."
    },
    facade: {
      title: "Facade Greening",
      text: "Climbing plants on building walls catch rainwater, cool the facade through evaporation and improve air quality — a low-cost measure with a big microclimate effect."
    },
    barrel: {
      title: "Rain Barrel",
      text: "A simple barrel at the downspout collects rainwater for watering plants and green spaces — a small measure that visibly reduces drinking water demand."
    }
  };
  var hotspots = document.querySelectorAll(".hotspot");
  var cityTitle = document.getElementById("cityTitle");
  var cityText = document.getElementById("cityText");
  hotspots.forEach(function (hs) {
    hs.addEventListener("click", function () {
      hotspots.forEach(function (h) { h.classList.remove("is-active"); });
      hs.classList.add("is-active");
      var data = cityData[hs.getAttribute("data-spot")];
      if (data && cityTitle && cityText) {
        cityTitle.textContent = data.title;
        cityText.textContent = data.text;
      }
    });
  });

  /* Decorative rain: city photo overlay uses CSS drops; the hero rain is
     physics-based (rAF) so drops visibly splash on the skyline roofline */
  var rainContainers = document.querySelectorAll("#rain, .rain-layer");
  if (rainContainers.length && window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
    rainContainers.forEach(function (rain) {
      if (rain.id === "rain") { initHeroRain(rain); return; }
      for (var i = 0; i < 45; i++) {
        var drop = document.createElement("span");
        drop.className = "drop";
        drop.style.left = Math.random() * 100 + "%";
        drop.style.animationDuration = 0.8 + Math.random() * 1.4 + "s";
        drop.style.animationDelay = Math.random() * 2 + "s";
        drop.style.opacity = 0.25 + Math.random() * 0.5;
        rain.appendChild(drop);
      }
    });
  }

  /* Hero rain: drops fall with rAF and splash where they hit the roofline
     (roofline sampled from the skyline PNGs via canvas) */
  function initHeroRain(rain) {
    var frontImg = document.querySelector(".hero-skyline-front");
    var backImg = document.querySelector(".hero-skyline-back");
    if (!frontImg) { return; }
    var COLS = 400, SRC_W = 1600, SRC_H = 512;
    var metrics = null, drops = [], raf = null, last = 0;

    function sampleRoof(img) {
      try {
        var c = document.createElement("canvas");
        c.width = SRC_W; c.height = SRC_H;
        var ctx = c.getContext("2d");
        ctx.drawImage(img, 0, 0, SRC_W, SRC_H);
        var data = ctx.getImageData(0, 0, SRC_W, SRC_H).data;
        var roof = new Array(COLS).fill(-1);
        for (var s = 0; s < COLS; s++) {
          var x = Math.min(SRC_W - 1, Math.floor(s * SRC_W / COLS));
          for (var y = 0; y < SRC_H; y++) {
            if (data[(y * SRC_W + x) * 4 + 3] > 40) { roof[s] = y; break; }
          }
        }
        return roof;
      } catch (e) { return null; }
    }

    function computeMetrics() {
      var rr = rain.getBoundingClientRect();
      metrics = { W: rain.clientWidth, H: rain.clientHeight, layers: [] };
      [backImg, frontImg].forEach(function (img) {
        if (!img || !img.roof) { return; }
        var r = img.getBoundingClientRect();
        var boxW = r.width, boxH = r.height;
        var scale = Math.max(boxW / SRC_W, boxH / SRC_H);
        var cropTop = Math.max(0, SRC_H - boxH / scale);
        metrics.layers.push({ roof: img.roof, scale: scale, cropTop: cropTop, left: r.left - rr.left, top: r.top - rr.top, w: boxW, h: boxH });
      });
    }

    function hitY(sx) {
      if (!metrics) { return Infinity; }
      var best = Infinity;
      metrics.layers.forEach(function (L) {
        var pngX = (sx - L.left) / L.scale + (SRC_W - L.w / L.scale) / 2;
        if (pngX < 0 || pngX >= SRC_W) { return; }
        var row = L.roof[Math.min(COLS - 1, Math.floor(pngX * COLS / SRC_W))];
        if (row >= 0) { best = Math.min(best, L.top + (row - L.cropTop) * L.scale); }
      });
      return best;
    }

    function spawnSplash(xFrac, y) {
      var s = document.createElement("span");
      s.className = "splash";
      s.style.left = xFrac * 100 + "%";
      s.style.top = y + "px";
      s.style.setProperty("--s", 6 + Math.random() * 9 + "px");
      s.addEventListener("animationend", function () { if (s.parentNode) { s.parentNode.removeChild(s); } });
      rain.appendChild(s);
    }

    function frame(t) {
      if (!last) { last = t; }
      var dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      var W = metrics ? metrics.W : rain.clientWidth;
      var H = metrics ? metrics.H : rain.clientHeight;
      for (var i = 0; i < drops.length; i++) {
        var d = drops[i];
        d.y += d.speed * dt;
        var hy = hitY(d.x * W);
        if (d.y >= hy || d.y > H + 40) {
          if (hy < H) { spawnSplash(d.x, hy); }
          d.y = -20 - Math.random() * 120;
          d.x = Math.random();
          d.speed = 650 + Math.random() * 500;
        }
        d.el.style.transform = "translateY(" + d.y + "px)";
      }
      raf = requestAnimationFrame(frame);
    }

    function start() {
      if (raf) { return; }
      computeMetrics();
      for (var i = 0; i < 85; i++) {
        var el = document.createElement("span");
        el.className = "drop jdrop";
        var xf = Math.random();
        el.style.left = xf * 100 + "%";
        el.style.height = 18 + Math.random() * 18 + "px";
        el.style.opacity = 0.25 + Math.random() * 0.5;
        rain.appendChild(el);
        drops.push({ el: el, x: xf, y: -Math.random() * rain.clientHeight, speed: 650 + Math.random() * 500 });
      }
      window.addEventListener("resize", computeMetrics);
      raf = requestAnimationFrame(frame);
    }

    var pending = 2;
    function loaded(img) { img.roof = sampleRoof(img); if (--pending <= 0) { start(); } }
    [backImg, frontImg].forEach(function (img) {
      if (!img) { if (--pending <= 0) { start(); } return; }
      if (img.complete && img.naturalWidth) { loaded(img); }
      else {
        img.addEventListener("load", function () { loaded(img); }, { once: true });
        img.addEventListener("error", function () { if (--pending <= 0) { start(); } }, { once: true });
      }
    });
    setTimeout(function () { if (!raf) { pending = 0; start(); } }, 2500);
  }

  /* Before/after slider */
  var baSlider = document.getElementById("baSlider");
  var baRange = document.getElementById("baRange");
  if (baSlider && baRange) {
    baRange.addEventListener("input", function () {
      baSlider.style.setProperty("--pos", baRange.value + "%");
    });
  }

  /* Project gallery filter */
  var filterBtns = document.querySelectorAll(".filter-btn");
  var galleryCards = document.querySelectorAll(".gallery-card");
  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filterBtns.forEach(function (b) { b.classList.remove("is-active"); });
      btn.classList.add("is-active");
      var f = btn.getAttribute("data-filter");
      galleryCards.forEach(function (card) {
        var show = f === "all" || card.getAttribute("data-category") === f;
        card.classList.toggle("hidden", !show);
      });
    });
  });

  /* Play demo video when scrolled into view, pause when out of view */
  var video = document.querySelector(".video-frame video");
  if (video) {
    var playVideo = function () {
      video.defaultMuted = true;
      video.muted = true;
      var p = video.play();
      if (p && p.catch) { p.catch(function () {}); }
    };
    if ("IntersectionObserver" in window) {
      var vio = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) { playVideo(); } else { video.pause(); }
          });
        },
        { threshold: 0.35 }
      );
      vio.observe(video);
    } else {
      playVideo();
    }
  }

  /* Contact form (demo handling) — only exists on contact.html */
  var form = document.getElementById("contactForm");
  var success = document.getElementById("formSuccess");
  if (form && success) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      success.hidden = false;
      form.reset();
    });
  }

  /* Rule-based chat assistant (fully client-side, no external API) */
  var chatFab = document.getElementById("chatFab");
  var chatPanel = document.getElementById("chatPanel");
  var chatClose = document.getElementById("chatClose");
  var chatForm = document.getElementById("chatForm");
  var chatText = document.getElementById("chatText");
  var chatMessages = document.getElementById("chatMessages");
  var chatChips = document.getElementById("chatChips");

  var botRules = [
    { topic: "Climate Check", keys: ["climate check", "check", "erstgespräch", "erstberatung", "assessment", "termin", "appointment", "book", "buchen", "meeting", "besuch", "visit"],
      answer: "The Climate Check is our free initial assessment of your property: surface sealing analysis, rainwater potential, green infrastructure suggestions and a preliminary proposal. You can book a free 30-minute consultation call directly in the booking widget on the Contact page (contact.html#booking) — or take the interactive 10-question quiz via 'Free Climate Check' in the menu. Detailed planning is charged separately afterwards.",
      followup: "The Climate Check covers: 1) sealing analysis, 2) rainwater potential, 3) green infrastructure suggestions, 4) preliminary proposal. After the free check, detailed technical planning is a paid service." },
    { topic: "costs", keys: ["cost", "price", "expensive", "expensiv", "€", "euro", "kosten", "preis", "teuer", "budget", "per m²", "per square", "quadratmeter", "m2", "costs per", "what does", "was kostet"],
      answer: "Costs depend on property and measures. Illustrative reference: our fictional 10,000 m² Corporate Sponge Campus ≈ €700,000 direct costs (€780,000 contract price, + €18,000/yr maintenance). Rough orientation per m²: depaving/permeable surfaces ≈ €150/m², green roof ≈ €50/m², rain garden ≈ €160/m², cistern ≈ €1,000/m³ installed. All figures are illustrative planning assumptions, not quotations — the free Climate Check gives you a realistic estimate for your property.",
      followup: "Cost drivers: area, soil conditions, roof accessibility, storage volume, local labor rates. Savings come from lower drinking water use, reduced stormwater fees (where applicable) and avoided flood damage." },
    { topic: "services", keys: ["service", "solution", "offer", "green roof", "gründach", "rain garden", "beet", "bioswale", "bioswale", "harvest", "ernten", "permeable", "permeable", "depaving", "entsiegeln", "tree", "baum", "leistung", "angebot", "dach", "garten", "was macht ihr", "what do you do", "was bietet"],
      answer: "We are a full-service provider with five categories: 1) green roofs, 2) rain gardens & bioswales, 3) rainwater harvesting & cisterns, 4) permeable surfaces & depaving, 5) urban green infrastructure (trees, green corridors, facades). We handle everything from site assessment to construction, maintenance and monitoring — one provider, one responsibility.",
      followup: "Each category can be combined: e.g. a green roof + cistern + irrigation loop is a classic package for office buildings." },
    { topic: "municipalities", keys: ["municipality", "municipalities", "city", "cities", "kommune", "stadt", "staat", "public", "öffentlich", "behörde"],
      answer: "Municipalities are a core target group: flood prevention, stormwater management, sustainable urban planning for parks, schools, streets and public squares. We coordinate permits, funding applications and local stakeholders — see the 'Customers' page.",
      followup: "Typical municipal projects: schoolyards, public squares, street redesigns with swales and tree pits, and district-level rainwater concepts." },
    { topic: "businesses", keys: ["compan", "business", "firm", "developer", "real estate", "firma", "unternehmen", "immobilie", "campus", "b2b", "esg", "csrd", "csr", "nachhaltigkeitsbericht"],
      answer: "Our main focus is companies and property developers: climate-resilient campuses, lower water consumption, long-term property value and documented KPIs for ESG/CSRD reporting. See 'Customers' → For Businesses & Developers.",
      followup: "For ESG reporting we deliver measured KPIs: rainwater retained (m³/yr), reused (m³/yr), unsealed area (m²), greened area (m²), runoff reduction (%) — included in the project report." },
    { topic: "maintenance", keys: ["maintenance", "care", "wartung", "pflege", "upkeep", "how long do they last", "lebensdauer", "durability", "garantie", "warranty"],
      answer: "Green infrastructure needs long-term care — that's why we offer maintenance contracts (e.g. €18,000/yr for the reference campus): green roof care 2×/year, plant and tree care, cistern and pipe inspections, plus documented monitoring. Typical lifespan: green roofs 30+ years with care, cisterns 50+ years.",
      followup: "Maintenance includes: vegetation checks, drainage inspection, sediment removal from swales, pump/filter checks, and an annual impact report with KPIs." },
    { topic: "contact", keys: ["contact", "email", "phone", "reach", "kontakt", "mail", "telefon", "adresse", "call", "anrufen", "whatsapp", "where are you", "wo seid ihr", "location", "standort", "response", "antwortzeit", "how fast", "wie schnell", "human", "mensch", "echter mensch"],
      answer: "You can reach us via the contact form on the Contact page, at hello@theurbansponge.example or +49 30 000 000 00 (Mon–Fri 9–17), Torstraße 1, 10119 Berlin. Response within one business day. Prefer a call? Book a free 30-minute video consultation in the booking widget (Contact page, bottom).",
      followup: "For urgent flood damage: document photos + water levels, then call us — we prioritize active water ingress cases." },
    { topic: "video", keys: ["video", "watch", "film", "regenrinne", "downspout", "abspielen", "film", "ansehen"],
      answer: "On 'The Sponge City' page there's a video of a conventional downspout draining rainwater straight into the sewer — it plays automatically when you scroll to it. Above it you'll also find the animated water-cycle graphic with 4 numbered stations." },
    { topic: "greetings", keys: ["hello", "hi", "hey", "hallo", "guten", "moin", "servus", "yo", "good morning", "good afternoon", "hii", "hola"],
      answer: "Hello! I'm the Sponge Assistant. Ask me anything about The Urban Sponge — services, the free Climate Check, booking a call, costs, process, maintenance — in English or German. Quick ideas are in the chips below!" },
    { topic: "thanks", keys: ["thank", "danke", "thanks", "super", "toll", "great", "hilfreich", "helpful", "nice", "cool", "perfekt", "prima", "vielen dank"],
      answer: "You're welcome! If you want to take the next step: book a free consultation call on the Contact page or start the free Climate Check quiz." },
    { topic: "about", keys: ["who", "about", "company", "team", "wer", "firma", "über uns", "who are you", "wer bist du", "bist du eine ki", "bist du echt", "real company", "echtes unternehmen", "ai", "künstliche intelligenz", "bot", "chatbot", "school", "schulprojekt", "fiktiv", "fictional"],
      answer: "I'm the Sponge Assistant — a rule-based chat running 100% in your browser (no data leaves your device). The Urban Sponge itself is a fictional company concept for a school project: a full-service climate adaptation company, 'Turning cities into sponges.' Our About page shows mission, values, process and team.",
      followup: "I can't browse or learn — but I know the whole concept: sponge city principle, services, process, costs, risks, marketing. Ask away!" },
    { topic: "sponge city principle", keys: ["sponge city", "schwammstadt", "principle", "prinzip", "how does it work", "funktioniert", "was ist", "what is", "erklär", "explain"],
      answer: "A sponge city works like a sponge: it retains, infiltrates, stores, evaporates and reuses rainwater locally instead of draining it away. Five principles: 1) Retention, 2) Infiltration, 3) Storage, 4) Evaporation, 5) Reuse. Try the interactive tabs and the + hotspots on the city photo on 'The Sponge City' page!",
      followup: "Conventional cities pipe rainwater to the sewer within minutes; a sponge city keeps it on site — reducing floods, recharging groundwater and cooling the streets via evaporation." },
    { topic: "retention", keys: ["retention", "retain", "zurückhalten", "speichern", "how much water", "wie viel wasser", "liter", "m³"],
      answer: "Retention = holding rainwater on site temporarily. A green roof retains roughly 50–80% of annual rainfall (depending on substrate depth); swales and cisterns add storage. Use the rainwater calculator on the Climate Check page to estimate liters for your roof area!",
      followup: "1 mm of rain on 1 m² = 1 liter. A 500 m² roof at 600 mm annual rainfall = 300,000 L/year — a green roof can retain about half of that." },
    { topic: "infiltration", keys: ["infiltration", "versickerung", "seep", "boden", "soil", "versickern", "grundwasser"],
      answer: "Infiltration lets rainwater seep into the ground through permeable surfaces and planted swales, recharging groundwater. Best in sandy/gravelly soil; clay-heavy soil needs storage (cistern) + controlled overflow instead. We test soil during the site assessment.",
      followup: "Permeable pavers typically infiltrate 100–500 L/m² per hour depending on sub-base and clogging — maintenance (vacuum sweeping) keeps them effective." },
    { topic: "storage", keys: ["storage", "speicher", "cistern", "zisterne", "tank", "fass", "tonne", "rain barrel", "reg barrel"],
      answer: "Storage collects rainwater in cisterns/tanks for later reuse — mainly irrigation. Our example campus plans a 100 m³ underground cistern; a simple rain barrel at the downspout is the small starter version. Overflow can infiltrate locally.",
      followup: "Sizing rule of thumb: storage ≈ 5% of annual roof runoff for irrigation use; larger volumes for toilet flushing (where permitted)." },
    { topic: "evaporation & cooling", keys: ["evaporation", "verdunstung", "cool", "kühlung", "heat", "hitze", "heat island", "wärmeinsel", "temperature", "temperatur", "co2", "co₂"],
      answer: "Evaporation and plant transpiration return water to the air and cool the microclimate — green roofs, trees and rain gardens can lower surface temperatures by several degrees vs. asphalt and reduce heat islands. Trees additionally shade and filter air.",
      followup: "Measured effect: green roofs can be 20–30 °C cooler on the surface than bitumen roofs in summer — and cut cooling energy demand inside the building." },
    { topic: "reuse", keys: ["reuse", "wiederverwenden", "use", "nutzen", "bewässerung", "irrigation", "bewässern", "trinkwasser", "drinking water", "gießen", "toilet", "toilette", "spülen"],
      answer: "Reuse: collected rainwater is used where drinking-water quality isn't needed — irrigation, plant watering, cleaning, toilet flushing (where locally permitted). It never enters the drinking water system: separate pipes, backflow protection, regular inspections.",
      followup: "Savings potential: irrigation alone can cut a property's drinking water demand by 30–50% in summer." },
    { topic: "process", keys: ["process", "ablauf", "phase", "phasen", "projektablauf", "how do you work", "wie arbeitet ihr", "schritt", "steps", "next steps"],
      answer: "Five phases: 1) Site assessment, 2) Individual planning, 3) Project coordination (budget, schedule, permits, partners), 4) Implementation by our team + specialist partners, 5) Maintenance & monitoring with documented KPIs. See the timeline on the About page.",
      followup: "Timeline: typically a few months from assessment to completion, depending on scope and permits. Milestone-based billing keeps you in control." },
    { topic: "timeline", keys: ["timeline", "dauer", "how long", "wie lange", "zeit", "zeitsparen", "schnell", "fast", "quick"],
      answer: "A small measure (rain barrel, one swale) can be done in days; a full campus transformation typically takes a few months including permits. Your free Climate Check includes a realistic schedule for your property." },
    { topic: "funding", keys: ["funding", "subsid", "förderung", "fördermittel", "grant", "bank", "finanzierung", "loan", "kredit", "zuschuss", "kfw"],
      answer: "Financing options: 1) own capital, 2) bank loan (e.g. KfW programs for climate adaptation where eligible), 3) public funding/grants for municipalities and companies. We help identify eligible programs — but our model doesn't depend on subsidies.",
      followup: "Tip: municipalities often have stormwater fee reductions for unsealed/infiltrating areas — that alone can refinance part of the project." },
    { topic: "legal & safety", keys: ["legal", "recht", "permit", "genehmigung", "regulation", "rules", "vorgaben", "safe", "sicher", "gesundheit", "health", "hygiene", "trinkwasser", "keim", "bacteria", "mücken", "mosquito", "pests", "geruch", "smell"],
      answer: "Rainwater reuse is legal and safe when planned correctly: only non-potable uses, drinking water never mixed in, backflow protection, covered cisterns (no mosquitoes — and swales are designed to drain within 24–48 h so no standing water), regular inspection. We handle all compliance checks in planning.",
      followup: "Standing water is the mosquito risk — that's why swales must drain quickly and cisterns are sealed. We check this in maintenance." },
    { topic: "winter", keys: ["winter", "frost", "winterfest", "januar", "schnee", "snow", "eis"],
      answer: "Systems are designed frost-proof: cisterns and pipes sit below the frost line, green roofs use hardy sedum, swales drain. Maintenance contracts include seasonal checks — and sponge measures actually help in winter by reducing icy runoff from sealed surfaces." },
    { topic: "monitoring & KPIs", keys: ["monitoring", "monitor", "measure", "messen", "impact", "kpi", "report", "bericht", "dokumentation", "nachweis", "proof", "evidence", "beweis"],
      answer: "We monitor and document: rainwater retention & reuse (m³), greened/unsealed areas (m²), vegetation development, runoff reduction. Delivered as an annual project report — ready for ESG/CSRD and sustainability communication. See the KPI table on the Projects page.",
      followup: "Example reference campus: 2,000 m² unsealed, 1,500 m² green roof, 100 m³ storage — all measurable and reported." },
    { topic: "competitors & USP", keys: ["competitor", "wettbewerb", "alternative", "vs", "difference", "unterscheid", "unique", "usp", "warum ihr", "why you", "best", "beste"],
      answer: "Competitors are landscapers, civil engineers, green-roof specialists or consultants — each doing one piece. Our difference: complete project management from one provider, tailor-made concepts per property, and measurable, documented impact. No greenwashing — every claim is backed by KPIs.",
      followup: "Our 3 central arguments: 1) climate resilience, 2) economic value, 3) sustainable reputation — with evidence." },
    { topic: "greenwashing", keys: ["greenwashing", "green washing", "lügen", "vertrauen", "trust", "credible", "glaubwürdig", "nachhaltig wirklich"],
      answer: "We don't do greenwashing: every environmental claim is backed by measured KPIs and documented in project reports — no vague slogans, no unverified figures. That protects your reputation as much as ours." },
    { topic: "social media", keys: ["social", "instagram", "linkedin", "tiktok", "youtube", "follow", "folgen"],
      answer: "Follow us on Instagram, LinkedIn and TikTok (@theurbansponge) — project photos, before/after sliders, short explainers of the sponge city principle. Links are in the footer of every page!" },
    { topic: "projects & gallery", keys: ["gallery", "projekte", "examples", "beispiele", "referenz", "referenzen", "portfolio", "reference", "case", "case study", "before after", "vorher nachher"],
      answer: "See the 'Projects' page: filterable gallery (municipalities / businesses / developers), an interactive before-after slider with KPI chips, and the Corporate Sponge Campus example with measures, illustrative costs and expected benefits.",
      followup: "The slider shows the campus transformation: sealed parking → green roofs, swales, cistern, trees." },
    { topic: "interactive map", keys: ["explore", "interactive", "grafik", "illustration", "karte", "map", "plus", "hotspot", "klick", "click", "stadtbild", "city image"],
      answer: "On 'The Sponge City' page: click the + hotspots on the city photo (green roof, downpipe/cistern, rain garden, permeable street, trees, facade, rain barrel) to see what each measure does — plus the animated water-cycle graphic and the rain overlay!" },
    { topic: "quiz", keys: ["quiz", "fragebogen", "test", "check yourself", "selbsttest", "10 fragen", "questions"],
      answer: "Take the interactive 10-question Climate Check quiz ('Free Climate Check' in the menu): instant on-device score (0–100) and your top 3 recommended measures — green roofs, swales, harvesting, depaving or trees, based on your answers. No data is sent anywhere.",
      followup: "Below the quiz you'll also find the rainwater calculator: slide roof area, sealed area and rainfall to see liters per year." },
    { topic: "partners", keys: ["partner", "architekt", "architect", "ingenieur", "subcontractor", "zulieferer", "kooperation", "cooperation"],
      answer: "We cooperate with architects, engineering offices and qualified construction partners — and coordinate them all for you. One contact, one responsibility, milestone-based billing." },
    { topic: "start small", keys: ["pilot", "klein", "small", "start small", "anfangen", "beginnen", "cheap", "günstig", "affordable", "wenig budget", "low budget", "first step", "erster schritt"],
      answer: "A good start is a single measure: one rain garden, a roof section or a cistern — visible impact fast, then expand step by step. Even a rain barrel at the downspout visibly cuts drinking water use for your garden." },
    { topic: "insurance & risk", keys: ["insurance", "versicherung", "schaden", "damage", "flood", "überschwemmung", "hochwasser", "risiko", "risk", "haftung", "liability"],
      answer: "Sponge measures reduce flood and heat damage risk on your property — swales and cisterns absorb heavy-rain peaks that would otherwise overflow the sewer. We document the risk reduction for your insurer. (Fictional concept: no real policies.)" },
    { topic: "biodiversity", keys: ["biodiversity", "biodiversität", "tiere", "insekten", "bienen", "vögel", "natur", "animals", "pollinators"],
      answer: "Green roofs, rain gardens and urban trees create habitat for insects, bees and birds — native planting maximizes biodiversity. We include planting plans with regional species in every concept." },
    { topic: "property value", keys: ["property value", "wert", "immobilienwert", "value", "wertsteigerung", "rent", "miete", "attractive", "attraktiv", "mieter"],
      answer: "Climate-adapted properties are more attractive: cooler courtyards, lower ancillary costs, documented sustainability — tenants and buyers increasingly pay attention to that. Green spaces raise perceived property value." },
    { topic: "weather", keys: ["weather", "regen", "rain today", "wetter heute", "regnet", "forecast", "wettervorhersage"],
      answer: "I can't check live weather — but that's exactly the point of a sponge city: whatever falls, we retain, store and reuse it locally instead of flooding the streets." },
    { topic: "inspiration", keys: ["berlin", "regenwasseragentur", "vergleich", "inspiration", "inspiriert", "rwa"],
      answer: "Our site is inspired by the Berlin Rainwater Agency (regenwasseragentur.berlin/schwammstadt) for explaining the sponge city principle — same idea: keep rainwater in the city. The Urban Sponge is a fictional full-service company with its own brand and commercial focus." },
    { topic: "bye", keys: ["bye", "tschüss", "ciao", "bis dann", "pfiat", "see you", "byebye", "good night", "gute nacht"],
      answer: "Bye! Take the next step: book a free consultation call on the Contact page or start the free Climate Check. Turning cities into sponges — one property at a time." },
    { topic: "joke", keys: ["joke", "witz", "lustig", "funny", "lach", "smile", "smile"],
      answer: "Why did the sponge go to school? To become a little 'absorb-er'! Now seriously — any real question about sponge cities?" },
    { topic: "navigation", keys: ["where", "page", "menu", "navigate", "wo finde", "seite", "wo ist", "\u00fcbersicht", "overview", "sitemap"],
      answer: "Navigation: Home (start), The Sponge City (principle + interactive photo), Our Solutions, Projects (gallery + before/after), Customers, Experiences, About Us (process + team + FAQ), Contact (form + booking), Free Climate Check (quiz + calculator), One-Pager (PDF in the footer). Just use the menu at the top!",
      followup: "Tip: the footer on every page links everything, including the printable one-pager PDF." },
    { topic: "capabilities", keys: ["what can you do", "help", "hilfe", "kannst du", "funktionsumfang", "what do you know", "was wei\u00dft du", "was kannst du"],
      answer: "I can explain: the sponge city principle & its 5 principles, our 5 service categories, the project process (5 phases), costs & funding, maintenance & monitoring, legal/safety, target groups, competitors/USPs, ESG/KPIs, booking a call, the quiz & calculator. In English or German!",
      followup: "Best start: ask 'What is a sponge city?' or 'How much does a green roof cost?'" },
    { topic: "mood", keys: ["how are you", "wie geht", "alles gut", "wie gehts", "gut drauf"],
      answer: "Thanks, I'm doing great \u2014 fully charged and ready to absorb questions! How can I help you today?" }
  ];
  var fallback = "Good question! I can help with: what a sponge city is, our five services, the free Climate Check, costs & funding, the project process, maintenance & monitoring, legal & safety, target groups, competitors, and contact. Also try the FAQ section on the About page — or ask me in German!";

  function addMsg(text, who) {
    var div = document.createElement("div");
    div.className = "chat-msg " + who;
    div.textContent = text;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }
  var lastRule = null;
  var lastEntities = {};
  function normStr(t) {
    return t.toLowerCase().replace(/[?!. ,:;"'\u2019()\u2013\u2014-]/g, " ").replace(/\s+/g, " ").trim();
  }
  function stem(w) {
    if (w.length > 4 && /[^s]s$/.test(w)) { return w.slice(0, -1); }
    if (w.length > 5 && /(ches|shes|xes)$/.test(w)) { return w.slice(0, -2); }
    if (w.length > 6 && /en$/.test(w) && !/men$/.test(w)) { return w.slice(0, -2); }
    return w;
  }
  /* typo tolerance: edit distance <= 1 for longer words */
  function fuzzy1(a, b) {
    if (a === b) { return true; }
    if (Math.abs(a.length - b.length) > 1) { return false; }
    if (a.length === b.length) {
      var diff = 0;
      for (var i = 0; i < a.length; i++) { if (a[i] !== b[i]) { diff++; if (diff > 1) { return false; } } }
      return true;
    }
    var sh = a.length < b.length ? a : b, lo = a.length < b.length ? b : a;
    for (var j = 0; j < lo.length; j++) {
      if (lo.slice(0, j) + lo.slice(j + 1) === sh) { return true; }
    }
    return false;
  }
  function extractEntities(q) {
    var m = q.match(/(\d[\d.,]*)\s*(m2|m\u00b2|qm|quadratmeter)/);
    if (m) { lastEntities.area = parseFloat(m[1].replace(",", ".")); }
    var m2 = q.match(/(\d[\d.,]*)\s*(mm|niederschlag)/);
    if (m2) { lastEntities.rain = parseFloat(m2[1].replace(",", ".")); }
  }
  function isGerman(q) {
    return /[äöüß]/.test(q) || /(^| )(was|wie|wer|wann|warum|kostet|ist|sind|du|wir|ich|unsere|unser|mit|bei|für|auf|ein|eine|den|die|das|nicht|kein|kannst|könnt|habt|habe|bin|geht|findest|denkst|meinst|erklär|erkläre|gibt|es)/.test(q + " ");
  }
  function botAnswer(question) {
    var q = normStr(question);
    extractEntities(q);
    var words = q.split(" ");
    var wordsStem = words.map(stem);
    var qStem = wordsStem.join(" ");
    var scored = [];
    for (var i = 0; i < botRules.length; i++) {
      var rule = botRules[i], score = 0;
      for (var k = 0; k < rule.keys.length; k++) {
        var key = normStr(rule.keys[k]);
        var keyStem = key.split(" ").map(stem).join(" ");
        var hit = keyStem && qStem.indexOf(keyStem) !== -1;
        if (!hit && key.indexOf(" ") === -1 && key.length > 5) {
          for (var w = 0; w < wordsStem.length; w++) {
            if (fuzzy1(wordsStem[w], keyStem)) { hit = true; break; }
          }
        }
        if (hit) { score += rule.keys[k].length * (key.indexOf(" ") !== -1 ? 1.6 : 1); }
      }
      if (score > 0) { scored.push({ rule: rule, score: score }); }
    }
    scored.sort(function (a, b) { return b.score - a.score; });
    var best = scored.length ? scored[0] : null;
    /* continuation questions reuse the last topic */
    if (!best && lastRule && /(^| )(and|also|what about|why|how|more|else|other|warum|wie|noch|weitere|andere|außerdem|tell me more)/.test(q + " ")) {
      return lastRule.followup || ("More on " + lastRule.topic + ": " + lastRule.answer);
    }
    if (best) {
      lastRule = best.rule;
      var ans = best.rule.answer;
      /* multi-intent: append a one-liner about a second detected topic */
      if (scored[1] && scored[1].score > best.score * 0.7 && scored[1].rule.topic !== best.rule.topic) {
        ans += " Related (" + scored[1].rule.topic + "): " + scored[1].rule.answer.split(".")[0] + ".";
      }
      /* personalize with numbers the user mentioned */
      if (lastEntities.area && (best.rule.topic === "retention" || best.rule.topic === "costs" || best.rule.topic === "sponge city principle")) {
        var rain = lastEntities.rain || 600;
        ans += " For your " + Math.round(lastEntities.area).toLocaleString("en-US") + " m² at ~" + rain + " mm/yr that is about " + Math.round(lastEntities.area * rain).toLocaleString("en-US") + " L of rain per year — try the calculator on the Climate Check page!";
      }
      return ans;
    }
    lastRule = null;
    /* smarter fallback: suggest the closest matching topics */
    var overlap = [];
    for (var r = 0; r < botRules.length; r++) {
      var cnt = 0;
      for (var k2 = 0; k2 < botRules[r].keys.length; k2++) {
        var kw = normStr(botRules[r].keys[k2]).split(" ")[0];
        if (kw.length > 3 && wordsStem.indexOf(stem(kw)) !== -1) { cnt++; }
      }
      if (cnt > 0) { overlap.push({ topic: botRules[r].topic, cnt: cnt }); }
    }
    overlap.sort(function (a, b) { return b.cnt - a.cnt; });
    var sug = overlap.slice(0, 3).map(function (o) { return o.topic; });
    if (isGerman(q)) {
      return "Gute Frage! Ich kann dir helfen mit: Schwammstadt-Prinzip, unsere 5 Leistungen, kostenloser Climate Check, Kosten & Förderung, Projektablauf, Wartung & Monitoring, Recht & Sicherheit, Zielgruppen, Wettbewerber, Kontakt. " + (sug.length ? "Am ehesten passt: " + sug.join(", ") + "." : "Versuch es z. B. mit „Was kostet ein Gründach?“");
    }
    return fallback + (sug.length ? " Closest topics: " + sug.join(", ") + "." : "");
  }
  function sendChat(text) {
    if (!text.trim()) { return; }
    addMsg(text, "user");
    var thinking = document.createElement("div");
    thinking.className = "chat-msg bot thinking";
    thinking.innerHTML = '<span class="tdot"></span><span class="tdot"></span><span class="tdot"></span>';
    chatMessages.appendChild(thinking);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    var delay = 1000 + Math.random() * 2000; /* 1–3 s "thinking" */
    setTimeout(function () {
      thinking.classList.remove("thinking");
      thinking.textContent = botAnswer(text);
      chatMessages.scrollTop = chatMessages.scrollHeight;
    }, delay);
  }
  if (chatFab && chatPanel && chatClose && chatForm && chatText && chatMessages && chatChips) {
    chatFab.addEventListener("click", function () {
      var opening = !chatPanel.classList.contains("is-open");
      chatPanel.classList.toggle("is-open", opening);
      if (opening && chatMessages.children.length === 0) {
        addMsg("Hi! I'm the Sponge Assistant. Ask me anything about The Urban Sponge — services, free Climate Check, costs, projects…", "bot");
      }
      if (opening) { chatText.focus(); }
    });
    chatClose.addEventListener("click", function () { chatPanel.classList.remove("is-open"); });
    chatForm.addEventListener("submit", function (e) {
      e.preventDefault();
      sendChat(chatText.value);
      chatText.value = "";
    });
    chatChips.addEventListener("click", function (e) {
      if (e.target.tagName === "BUTTON") { sendChat(e.target.getAttribute("data-q")); }
    });
  }

  /* Back-to-top button */
  var toTop = document.getElementById("toTop");
  if (toTop) {
    window.addEventListener("scroll", function () {
      toTop.classList.toggle("show", window.scrollY > 600);
    }, { passive: true });
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* Free Climate Check quiz (on-device evaluation, no external API) */
  var quizCard = document.getElementById("quizCard");
  if (quizCard) {
    var MEASURES = {
      greenroof: "Green Roofs — retain rainwater on the roof and cool the building",
      swale: "Rain Gardens & Bioswales — collect and infiltrate runoff locally",
      harvest: "Rainwater Harvesting & Cisterns — store rainwater for irrigation and reuse",
      depave: "Permeable Surfaces & Depaving — let sealed areas infiltrate again",
      trees: "Urban Green Infrastructure — trees and greenery against heat islands"
    };
    var QUESTIONS = [
      { q: "What type of property is it?", opts: [
        { label: "Company campus / commercial site", tags: { harvest: 2, greenroof: 2, depave: 2, trees: 1 } },
        { label: "Municipal building / public space", tags: { swale: 2, depave: 2, trees: 2 } },
        { label: "Residential building / district", tags: { greenroof: 2, swale: 1, harvest: 2, trees: 2 } },
        { label: "Other / mixed use", tags: { swale: 1, depave: 1, trees: 1, harvest: 1 } } ] },
      { q: "Approximate total area of the property?", opts: [
        { label: "Under 1,000 m²", tags: { greenroof: 1, harvest: 2 } },
        { label: "1,000 – 5,000 m²", tags: { depave: 1, swale: 2, greenroof: 1 } },
        { label: "5,000 – 20,000 m²", tags: { depave: 2, swale: 2, harvest: 2, greenroof: 2, trees: 1 } },
        { label: "Over 20,000 m²", tags: { depave: 2, swale: 2, harvest: 2, greenroof: 2, trees: 2 } } ] },
      { q: "How much of the area is sealed (asphalt, concrete, paving)?", opts: [
        { label: "Almost everything", tags: { depave: 3, swale: 2 } },
        { label: "Mixed sealed and green", tags: { depave: 2, trees: 2 } },
        { label: "Mostly green already", tags: { trees: 1, greenroof: 1 } } ] },
      { q: "Is there a green roof already?", opts: [
        { label: "No", tags: { greenroof: 3 } },
        { label: "Planned", tags: { greenroof: 1 } },
        { label: "Yes, one or more", tags: { greenroof: 0, harvest: 1 } } ] },
      { q: "Where does rainwater go today?", opts: [
        { label: "Straight into the sewer", tags: { harvest: 3, swale: 3, greenroof: 2, depave: 2 } },
        { label: "Partially retained", tags: { harvest: 2, swale: 2 } },
        { label: "Already harvested and reused", tags: { harvest: 0, swale: 1 } } ] },
      { q: "Flooding or water damage during heavy rain?", opts: [
        { label: "Often", tags: { swale: 3, depave: 3, harvest: 2 } },
        { label: "Sometimes", tags: { swale: 2, depave: 2, harvest: 1 } },
        { label: "Rarely / never", tags: { trees: 1, greenroof: 1 } } ] },
      { q: "How strong is the summer heat problem on the property?", opts: [
        { label: "Very strong", tags: { trees: 3, greenroof: 2, swale: 1 } },
        { label: "Noticeable", tags: { trees: 2, greenroof: 1 } },
        { label: "Hardly any", tags: { trees: 1 } } ] },
      { q: "Do you know the soil / drainage conditions?", opts: [
        { label: "Unknown", tags: { harvest: 2, swale: 1 } },
        { label: "Permeable soil", tags: { swale: 3, depave: 2 } },
        { label: "Clay-heavy / poorly draining", tags: { harvest: 3, greenroof: 1 } } ] },
      { q: "Rough project budget?", opts: [
        { label: "Under €100,000", tags: { harvest: 1, depave: 1 } },
        { label: "€100,000 – €500,000", tags: { swale: 1, depave: 2, greenroof: 1 } },
        { label: "Over €500,000", tags: { greenroof: 2, depave: 2, harvest: 2, swale: 2, trees: 2 } },
        { label: "Not sure yet", tags: { harvest: 1, swale: 1 } } ] },
      { q: "Your main goal?", opts: [
        { label: "Flood protection", tags: { swale: 3, depave: 2, harvest: 1 } },
        { label: "Reduce heat", tags: { trees: 3, greenroof: 2 } },
        { label: "Save water & costs", tags: { harvest: 3, greenroof: 1 } },
        { label: "ESG / sustainability image", tags: { trees: 2, greenroof: 2, harvest: 1 } } ] }
    ];
    var quizIdx = 0;
    var quizTags = {};
    var quizHistory = [];
    var quizNum = document.getElementById("quizNum");
    var quizQuestion = document.getElementById("quizQuestion");
    var quizOptions = document.getElementById("quizOptions");
    var quizBar = document.getElementById("quizBar");
    var quizBackBtn = document.getElementById("quizBackBtn");
    var quizResult = document.getElementById("quizResult");

    function renderQuestion() {
      var item = QUESTIONS[quizIdx];
      quizNum.textContent = "Question " + (quizIdx + 1) + " of " + QUESTIONS.length;
      quizQuestion.textContent = item.q;
      quizBar.style.width = (quizIdx / QUESTIONS.length * 100) + "%";
      quizBackBtn.disabled = quizIdx === 0;
      quizOptions.innerHTML = "";
      item.opts.forEach(function (opt) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "quiz-opt";
        b.textContent = opt.label;
        b.addEventListener("click", function () { answer(opt); });
        quizOptions.appendChild(b);
      });
    }
    function answer(opt) {
      for (var t in opt.tags) {
        quizTags[t] = (quizTags[t] || 0) + opt.tags[t];
      }
      quizHistory.push(opt.tags);
      quizIdx++;
      if (quizIdx < QUESTIONS.length) { renderQuestion(); } else { showResult(); }
    }
    function showResult() {
      quizBar.style.width = "100%";
      quizCard.hidden = true;
      quizResult.hidden = false;
      var totalTags = 0;
      for (var t in quizTags) { totalTags += quizTags[t]; }
      document.getElementById("quizScore").textContent = Math.min(100, Math.round(totalTags * 100 / 64));
      var ranked = Object.keys(quizTags).sort(function (a, b) { return quizTags[b] - quizTags[a]; }).slice(0, 3);
      var list = document.getElementById("quizMeasures");
      list.innerHTML = "";
      ranked.forEach(function (t) {
        var li = document.createElement("li");
        li.textContent = MEASURES[t] || t;
        list.appendChild(li);
      });
      document.getElementById("quizSummary").textContent =
        "Based on your answers, your property has strong potential for sponge city measures. " +
        "The assessment above ranks the most suitable measures for your situation — " +
        "a detailed on-site Climate Check would verify soil, drainage and exact figures.";
      quizResult.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    quizBackBtn.addEventListener("click", function () {
      if (quizIdx > 0) {
        var last = quizHistory.pop();
        for (var t in last) {
          quizTags[t] -= last[t];
          if (quizTags[t] <= 0) { delete quizTags[t]; }
        }
        quizIdx--;
        renderQuestion();
      }
    });
    document.getElementById("quizRestart").addEventListener("click", function () {
      quizIdx = 0; quizTags = {}; quizHistory = [];
      quizResult.hidden = true;
      quizCard.hidden = false;
      renderQuestion();
    });
    renderQuestion();
  }

  /* Experiences: rotate 3 random testimonials on every page load */
  var testiGrid = document.getElementById("testiGrid");
  if (testiGrid) {
    var TESTIMONIALS = [
      { q: "The Climate Check alone was worth it — and the campus transformation exceeded every expectation. Our parking areas finally cool down in summer, and the impact report made our ESG filing easy.", i: "MK", n: "Martina K.", r: "Head of Facilities, logistics company (Berlin)" },
      { q: "One provider for everything — planning, construction, maintenance. No contractor chaos, no surprises. The rainwater cistern paid for itself faster than projected.", i: "JB", n: "Jonas B.", r: "Managing Director, property developer" },
      { q: "Our office roof is now a green retreat, and the measured runoff reduction is documented black on white. Our tenants love it — vacancy is down.", i: "AS", n: "Ayla S.", r: "Asset Manager, office portfolio" },
      { q: "Professional from the first call to the final report. The 5-phase process was transparent at every step — exactly what we needed for our board presentation.", i: "TW", n: "Thomas W.", r: "COO, manufacturing company" },
      { q: "They unsealed 2,000 m² of our parking lot and installed a 100 m³ cistern. Measurable, documented, on schedule. Our employees notice the cooler microclimate every summer.", i: "LK", n: "Lena K.", r: "Facility Manager, tech campus" },
      { q: "The maintenance contract is the best part — they still inspect our green roofs twice a year and send the report automatically. True long-term partnership.", i: "RH", n: "Robert H.", r: "Real estate investor" },
      { q: "We compared three providers. The Urban Sponge was the only one offering measurable KPIs and a fixed-price proposal. Decision was easy.", i: "SB", n: "Sandra B.", r: "Head of Sustainability, retail group" },
      { q: "Our new residential district got rain gardens and green corridors — the sales team uses the sponge city story in every viewing. It sells.", i: "DM", n: "David M.", r: "Project Lead, housing developer" }
    ];
    var pool = TESTIMONIALS.slice();
    for (var i = pool.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
    }
    pool.slice(0, 3).forEach(function (t) {
      var card = document.createElement("article");
      card.className = "testi-card reveal visible";
      card.innerHTML =
        '<div class="testi-stars">★★★★★</div>' +
        "<blockquote>“" + t.q + "”</blockquote>" +
        '<div class="testi-person"><div class="testi-avatar">' + t.i + "</div>" +
        "<div><strong>" + t.n + "</strong><span>" + t.r + "</span></div></div>";
      testiGrid.appendChild(card);
    });
  }

  /* Footer year */
  var yearEl = document.getElementById("year");
  if (yearEl) { yearEl.textContent = new Date().getFullYear(); }
})();

/* ============================================================
   FEATURES ROUND: splash, theme toggle, rainwater calculator,
   BA slider KPIs, print button, reduced-motion for water loop
   ============================================================ */
(function () {
  "use strict";

  /* Splash screen: fade out on load (with fallback timeout) */
  var splash = document.getElementById("splash");
  var splashDone = false;
  function hideSplash() {
    if (splashDone || !splash) { return; }
    splashDone = true;
    splash.classList.add("done");
    setTimeout(function () { if (splash && splash.parentNode) { splash.parentNode.removeChild(splash); } }, 700);
  }
  if (document.readyState === "complete") { hideSplash(); }
  else { window.addEventListener("load", hideSplash); }
  setTimeout(hideSplash, 1800);
  /* back/forward cache: make sure no overlay state survives */
  window.addEventListener("pageshow", function (e) {
    if (e.persisted) { hideSplash(); }
  });

  /* Light / dark theme toggle (persisted) */
  var themeBtn = document.getElementById("themeToggle");
  var rootEl = document.documentElement;
  function currentTheme() { return rootEl.dataset.theme === "light" ? "light" : "dark"; }
  function applyTheme(t) {
    if (t === "light") { rootEl.dataset.theme = "light"; }
    else { delete rootEl.dataset.theme; }
    try { localStorage.setItem("us-theme", t); } catch (e) {}
  }
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      applyTheme(currentTheme() === "light" ? "dark" : "light");
    });
  }

  /* Rainwater calculator (illustrative, on-device) */
  var calcRoof = document.getElementById("calcRoof");
  if (calcRoof) {
    var calcSeal = document.getElementById("calcSeal");
    var calcRain = document.getElementById("calcRain");
    var outRoof = document.getElementById("calcRoofOut");
    var outSeal = document.getElementById("calcSealOut");
    var outRain = document.getElementById("calcRainOut");
    var outFall = document.getElementById("calcFall");
    var outRetain = document.getElementById("calcRetain");
    var outSave = document.getElementById("calcSave");
    function fmt(n) { return Math.round(n).toLocaleString("en-US"); }
    function runCalc() {
      var roof = +calcRoof.value, seal = +calcSeal.value, rain = +calcRain.value;
      outRoof.textContent = fmt(roof) + " m\u00b2";
      outSeal.textContent = fmt(seal) + " m\u00b2";
      outRain.textContent = rain + " mm";
      var fall = roof * rain;                                  /* 1 mm on 1 m\u00b2 = 1 L */
      var retain = (roof * 0.85 + seal * 0.45) * rain;         /* illustrative retention potential */
      var save = retain * 0.7;                                 /* reused instead of drinking water */
      outFall.textContent = fmt(fall) + " L";
      outRetain.textContent = fmt(retain) + " L";
      outSave.textContent = fmt(save) + " L";
    }
    [calcRoof, calcSeal, calcRain].forEach(function (el) {
      el.addEventListener("input", runCalc);
    });
    runCalc();
  }

  /* Before/after slider KPI chips */
  var baRange2 = document.getElementById("baRange");
  var kpiBefore = document.getElementById("baKpiBefore");
  var kpiAfter = document.getElementById("baKpiAfter");
  if (baRange2 && kpiBefore && kpiAfter) {
    var updateKpi = function () {
      var v = +baRange2.value;
      /* before image occupies the left side (0..pos): show its chip when it dominates */
      kpiBefore.classList.toggle("show", v >= 50);
      kpiAfter.classList.toggle("show", v < 50);
    };
    baRange2.addEventListener("input", updateKpi);
    updateKpi();
  }

  /* One-pager print button */
  var printBtn = document.getElementById("printBtn");
  if (printBtn) { printBtn.addEventListener("click", function () { window.print(); }); }

  /* Respect reduced motion for the SMIL water loop */
  var loopSvg = document.querySelector(".water-loop svg");
  if (loopSvg && window.matchMedia("(prefers-reduced-motion: reduce)").matches && loopSvg.pauseAnimations) {
    loopSvg.pauseAnimations();
  }
})();

/* ============================================================
   BOOKING WIDGET v2 — full booking mask: day, time slot,
   consultant, topic, details. Demo: localStorage only.
   ============================================================ */
(function () {
  "use strict";
  var widget = document.getElementById("bookingWidget");
  if (!widget) { return; }
  var daysEl = document.getElementById("bookingDays");
  var slotsEl = document.getElementById("bookingSlots");
  var slotsTitle = document.getElementById("bookingSlotsTitle");
  var slotGrid = document.getElementById("bookingSlotGrid");
  var staffEl = document.getElementById("bookingStaff");
  var staffGrid = document.getElementById("bookingStaffGrid");
  var formEl = document.getElementById("bookingForm");
  var summaryEl = document.getElementById("bookingSummary");
  var doneEl = document.getElementById("bookingDone");
  var doneText = document.getElementById("bookingDoneText");
  var nameEl = document.getElementById("bookingName");
  var emailEl = document.getElementById("bookingEmail");
  var phoneEl = document.getElementById("bookingPhone");
  var topicEl = document.getElementById("bookingTopic");
  var msgEl = document.getElementById("bookingMsg");

  var STAFF = [
    { i: "LK", n: "Lea Krause", r: "Managing Director" },
    { i: "MT", n: "Markus Tran", r: "Planning & Engineering" },
    { i: "SB", n: "Sara Braun", r: "Construction & Implementation" },
    { i: "JD", n: "Jonas Dietrich", r: "Maintenance & Monitoring" }
  ];
  var SLOT_TIMES = [];
  for (var h = 9; h < 17; h++) {
    SLOT_TIMES.push((h < 10 ? "0" + h : h) + ":00");
    SLOT_TIMES.push((h < 10 ? "0" + h : h) + ":30");
  }
  var DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  function fmtDay(d) { return DOW[d.getDay()] + ", " + d.getDate() + " " + MON[d.getMonth()]; }
  function isoDay(d) { return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function isTaken(iso, time) {
    var h = 0, str = iso + time;
    for (var i = 0; i < str.length; i++) { h = (h * 31 + str.charCodeAt(i)) % 997; }
    return h % 4 === 0;
  }

  var days = [];
  var d = new Date();
  while (days.length < 10) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0 && d.getDay() !== 6) { days.push(new Date(d)); }
  }

  var selDay = null, selTime = null, selStaff = null;

  function updateSummary() {
    if (selDay && selTime) {
      summaryEl.textContent = fmtDay(selDay) + " at " + selTime + " (30 min)" + (selStaff ? " with " + selStaff.n : "");
    }
  }

  function renderDays() {
    daysEl.innerHTML = "";
    days.forEach(function (day) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "booking-day" + (selDay && isoDay(selDay) === isoDay(day) ? " is-active" : "");
      b.innerHTML = '<span class="dow">' + DOW[day.getDay()] + '</span><span class="dom">' + day.getDate() + '</span><span class="dow">' + MON[day.getMonth()] + '</span>';
      b.addEventListener("click", function () {
        selDay = day; selTime = null; selStaff = null;
        renderDays(); renderSlots(); renderStaff();
        slotsEl.hidden = false; staffEl.hidden = false; formEl.hidden = true;
      });
      daysEl.appendChild(b);
    });
  }

  function renderSlots() {
    slotGrid.innerHTML = "";
    if (!selDay) { return; }
    slotsTitle.textContent = "on " + fmtDay(selDay) + ":";
    var iso = isoDay(selDay);
    SLOT_TIMES.forEach(function (t) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "booking-slot" + (selTime === t ? " is-active" : "");
      b.textContent = t;
      if (isTaken(iso, t)) { b.disabled = true; b.title = "Already booked"; }
      b.addEventListener("click", function () {
        selTime = t; selStaff = null;
        renderSlots(); renderStaff();
        formEl.hidden = false;
        updateSummary();
      });
      slotGrid.appendChild(b);
    });
  }

  function renderStaff() {
    staffGrid.innerHTML = "";
    STAFF.forEach(function (p) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "booking-staff-card" + (selStaff && selStaff.n === p.n ? " is-active" : "");
      b.innerHTML = '<span class="testi-avatar">' + p.i + '</span><strong>' + p.n + '</strong><span>' + p.r + '</span>';
      b.addEventListener("click", function () {
        selStaff = p;
        renderStaff();
        updateSummary();
        formEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
      staffGrid.appendChild(b);
    });
  }

  document.getElementById("bookingBack").addEventListener("click", function () {
    formEl.hidden = true; selTime = null; selStaff = null;
    renderSlots(); renderStaff();
  });

  document.getElementById("bookingConfirm").addEventListener("click", function () {
    var name = nameEl.value.trim();
    var email = emailEl.value.trim();
    if (!name) { nameEl.focus(); return; }
    if (!email || email.indexOf("@") === -1) { emailEl.focus(); return; }
    if (!selDay || !selTime) { return; }
    var appt = {
      day: fmtDay(selDay), iso: isoDay(selDay), time: selTime,
      staff: selStaff ? selStaff.n : "Any available consultant",
      topic: topicEl.value, message: msgEl.value.trim(),
      name: name, email: email, phone: phoneEl.value.trim(),
      created: new Date().toISOString()
    };
    try {
      var all = JSON.parse(localStorage.getItem("us-bookings") || "[]");
      all.push(appt);
      localStorage.setItem("us-bookings", JSON.stringify(all));
    } catch (e) {}
    doneText.textContent = "Hello " + name + ", your consultation call is requested for " + appt.day + " at " + appt.time +
      " with " + appt.staff + " (topic: " + appt.topic.toLowerCase() + "). A calendar invite would normally be sent to " + email + ".";
    formEl.hidden = true; slotsEl.hidden = true; staffEl.hidden = true;
    doneEl.hidden = false;
    doneEl.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  document.getElementById("bookingAgain").addEventListener("click", function () {
    selDay = null; selTime = null; selStaff = null;
    nameEl.value = ""; emailEl.value = ""; phoneEl.value = ""; msgEl.value = "";
    doneEl.hidden = true;
    slotsEl.hidden = true; staffEl.hidden = true; formEl.hidden = true;
    renderDays();
    widget.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  renderDays();
})();

/* ============================================================
   SEAMLESS PAGE TRANSITIONS — View Transitions API with a hard
   fallback timer, so navigation can never hang
   ============================================================ */
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || reduced) { return; }
  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) { return; }
    var a = e.target.closest ? e.target.closest("a[href]") : null;
    if (!a || a.target === "_blank") { return; }
    var url;
    try { url = new URL(a.href, location.href); } catch (err) { return; }
    if (url.origin !== location.origin) { return; }
    if (url.pathname === location.pathname) { return; } /* same page or anchor */
    e.preventDefault();
    var done = false;
    function go() {
      if (done) { return; }
      done = true;
      window.location.href = a.href;
    }
    /* hard fallback: never let the transition hang the click */
    setTimeout(go, 1200);
    try {
      var vt = document.startViewTransition(function () { go(); });
      if (vt && vt.finished && vt.finished.catch) { vt.finished.catch(function () {}); }
      if (vt && vt.ready && vt.ready.catch) { vt.ready.catch(function () {}); }
    } catch (err) { go(); }
  });
})();
