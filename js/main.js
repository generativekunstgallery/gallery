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

  /* Decorative rain (hero + city photo overlay) */
  var rainContainers = document.querySelectorAll("#rain, .rain-layer");
  if (rainContainers.length && window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
    rainContainers.forEach(function (rain) {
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
    { keys: ["climate check", "check", "erstgespräch", "erstberatung", "assessment"],
      answer: "The Climate Check is our free initial assessment of your property: surface sealing analysis, rainwater potential, green infrastructure suggestions and a preliminary proposal. Scroll to the contact form and request it — detailed planning is charged separately afterwards." },
    { keys: ["cost", "price", "expensive", "€", "euro", "kosten", "preis", "teuer", "budget"],
      answer: "Costs depend on the property and measures. Our fictional 10,000 m² reference campus is estimated at €700,000 direct costs (€780,000 contract price) plus an €18,000/year maintenance contract. Financing options: own capital, bank loan, or public funding programs where eligible." },
    { keys: ["service", "solution", "offer", "green roof", "rain garden", "bioswale", "harvest", "permeable", "depaving", "tree", "leistung", "angebot", "dach", "garten"],
      answer: "We are a full-service provider with five categories: green roofs, rain gardens & bioswales, rainwater harvesting, permeable surfaces & depaving, and urban green infrastructure. We handle everything from site assessment to maintenance and monitoring." },
    { keys: ["municipality", "municipalities", "city", "cities", "kommune", "stadt", "staat", "public"],
      answer: "Municipalities are one of our target groups: flood prevention, stormwater management, sustainable urban planning for parks, schools, streets and public squares. See the 'For Municipalities' section." },
    { keys: ["compan", "business", "firm", "developer", "real estate", "firma", "unternehmen", "immobilie"],
      answer: "Our main focus is businesses and property developers: climate-resilient campuses, reduced water consumption, long-term property value and measurable impact data for your ESG and sustainability reports. See 'For Businesses & Developers'." },
    { keys: ["maintenance", "care", "monitoring", "wartung", "pflege"],
      answer: "We offer long-term maintenance contracts: green roof care, plant and tree care, rainwater system inspections and documented environmental monitoring — so your project keeps performing for decades." },
    { keys: ["contact", "email", "phone", "reach", "kontakt", "mail", "telefon", "adresse"],
      answer: "You can reach us via the contact form at the bottom of this page (request a free Climate Check) or at hello@theurbansponge.example. We are based in Berlin, Germany." },
    { keys: ["video", "watch", "film", "regenrinne", "downspout"],
      answer: "Scroll to the 'From downspout to sponge' section — the video shows a conventional downspout draining rainwater straight into the sewer, and explains how sponge city measures keep the water in the city instead." },
    { keys: ["hello", "hi", "hey", "hallo", "guten", "moin", "servus", "help", "hilfe"],
      answer: "Hello! I'm the Sponge Assistant. Ask me about our services, the free Climate Check, costs and funding, maintenance — or pick one of the quick questions below." },
    { keys: ["thank", "danke", "thanks", "super", "toll", "great"],
      answer: "You're welcome! If you want to take the next step, request your free Climate Check via the contact form below." },
    { keys: ["who", "about", "company", "team", "wer", "firma", "über uns"],
      answer: "The Urban Sponge is a full-service climate adaptation company: 'Turning cities into sponges.' We plan, implement and maintain sponge city solutions — from one provider, with measurable impact. See the 'About Us' section." },
    { keys: ["sponge city", "schwammstadt", "principle", "prinzip", "how does it work", "funktioniert"],
      answer: "A sponge city works like a sponge: it retains, infiltrates, stores, evaporates and reuses rainwater locally instead of draining it away. The five principles: 1) Retention, 2) Infiltration, 3) Storage, 4) Evaporation, 5) Reuse. See the interactive city illustration on 'The Sponge City' page!" },
    { keys: ["retention", "retain", "zurückhalten"],
      answer: "Retention means rainwater is held back temporarily on site — e.g. on green roofs or in swales — instead of running straight into the sewer. This reduces peak loads during heavy rainfall." },
    { keys: ["infiltration", "versickerung", "seep", "boden"],
      answer: "Infiltration lets rainwater seep into the ground through permeable surfaces and planted areas, replenishing groundwater. Best where soil is permeable; clay-heavy soil needs storage solutions instead." },
    { keys: ["storage", "speicher", "cistern", "zisterne", "tank"],
      answer: "Storage collects rainwater in cisterns/tanks for later use — mainly irrigation. Overflow can infiltrate locally. Our example campus plans a 100 m³ cistern." },
    { keys: ["evaporation", "verdunstung", "cool", "kühlung", "heat", "hitze"],
      answer: "Evaporation and plant transpiration return water to the air and cool the microclimate — that's how green roofs, trees and rain gardens fight urban heat islands." },
    { keys: ["reuse", "wiederverwenden", "use", "nutzen", "bewässerung", "irrigation", "trinkwasser", "drinking water"],
      answer: "Reuse: collected rainwater is used where drinking-water quality isn't needed — irrigation, plant watering, toilet flushing (where permitted). Cuts drinking water demand and costs." },
    { keys: ["process", "ablauf", "phase", "phasen", "ablauf", "how do you work", "projektablauf"],
      answer: "Five phases: 1) Site assessment, 2) Individual planning, 3) Project coordination (budget, schedule, permits), 4) Implementation with our team & partners, 5) Maintenance & monitoring with documented impact. Long-term partnership, not a one-off build." },
    { keys: ["timeline", "dauer", "how long", "wie lange", "zeit"],
      answer: "Typical projects run from first assessment to completion in a few months, depending on scope and permits. Your free Climate Check includes a realistic timeline for your property." },
    { keys: ["funding", "subsid", "förderung", "fördermittel", "grant", "bank", "finanzierung", "loan"],
      answer: "Financing options: 1) own capital, 2) bank loan, 3) public funding programs where you're eligible. We help identify programs — but our model doesn't depend on subsidies." },
    { keys: ["legal", "recht", "permit", "genehmigung", "regulation", "rules", "vorgaben"],
      answer: "Rainwater reuse is legal and safe when planned correctly: only non-potable uses, proper materials, overflow handling and local rules. We handle compliance checks during planning — see FAQ." },
    { keys: ["safe", "sicher", "trinkwasser", "gesundheit", "health", "hygiene"],
      answer: "Yes — rainwater is only used for non-potable purposes (irrigation etc.), never mixed into drinking water. Systems include backflow protection and regular inspection." },
    { keys: ["winter", "frost", "winterfest", "januar"],
      answer: "Systems are designed frost-proof: cisterns and pipes sit below the frost line, green roofs use hardy sedum. Maintenance contracts include seasonal checks." },
    { keys: ["monitoring", "monitor", "measure", "messen", "impact", "kpi", "report", "bericht"],
      answer: "We monitor rainwater retention & reuse (m³), greened/unsealed areas (m²), vegetation and runoff changes — documented in project reports you can use for ESG and sustainability communication. See the KPI table on the Projects page." },
    { keys: ["competitor", "wettbewerb", "alternative", "vs", "difference", "unterscheid", "unique", "usp"],
      answer: "Competitors are landscapers, civil engineers, green-roof specialists or consultants — each doing one piece. Our difference: complete project management from one provider, tailor-made concepts, and measurable, documented impact." },
    { keys: ["risk", "risiken", "greenwashing", "green washing", "lügen", "vertrauen"],
      answer: "We don't do greenwashing: every environmental claim is backed by measured KPIs and documented in project reports. No vague slogans, no unverified figures." },
    { keys: ["social", "instagram", "linkedin", "tiktok", "youtube"],
      answer: "Follow us on Instagram, LinkedIn and TikTok (@theurbansponge) — project photos, before/after comparisons and short explainers about the sponge city principle. Links are in the footer!" },
    { keys: ["gallery", "projekte", "examples", "beispiele", "referenz", "referenzen"],
      answer: "See the 'Projects' page: filterable gallery (municipalities / businesses / developers), a before-after slider and the Corporate Sponge Campus example with measures and illustrative costs." },
    { keys: ["explore", "interactive", "grafik", "illustration", "karte", "map", "plus"],
      answer: "On 'The Sponge City' page there's an interactive city illustration — click the + markers (green roof, cistern, swale, permeable street, trees, sewer, facade, rain barrel) to see what each measure does!" },
    { keys: ["video", "film", "watch", "regenrinne", "downspout", "abspielen"],
      answer: "The video on 'The Sponge City' page shows a downspout draining rainwater straight into the sewer — and explains how sponge measures keep the water in the city. It plays automatically when scrolled into view." },
    { keys: ["quiz", "fragebogen", "test", "check yourself", "selbsttest"],
      answer: "Take the interactive 10-question Climate Check quiz — it gives you an instant on-device score and the top 3 recommended measures for your property. Click 'Free Climate Check' in the menu!" },
    { keys: ["partner", "architekt", "architect", "ingenieur", "subcontractor", "zulieferer"],
      answer: "We cooperate with architects, engineering offices and qualified construction partners — and coordinate them all for you. One contact, one responsibility." },
    { keys: ["pilot", "klein", "small", "start small", "anfangen"],
      answer: "Yes — a good start is a single measure: one rain garden, a roof section or a cistern. Visible impact fast, then expand step by step." },
    { keys: ["esg", "csrd", "sustainability report", "nachhaltigkeitsbericht", "csr"],
      answer: "Our documented KPIs (retention m³, reuse m³/yr, unsealed m², greened m², runoff reduction) are exactly what ESG/CSRD reporting needs. We deliver the measured data with the project report." },
    { keys: ["insurance", "versicherung", "schaden", "damage"],
      answer: "Sponge measures reduce flood and heat damage risk on your property — insurers increasingly recognize this. We document the risk reduction for your file." },
    { keys: ["hello", "hi", "hey", "hallo", "guten", "moin", "servus", "yo"],
      answer: "Hello! I'm the Sponge Assistant. Ask me anything about sponge cities, our services, the free Climate Check, costs, process or contact — in English or German." },
    { keys: ["bye", "tschüss", "ciao", "bis dann", "pfiat"],
      answer: "Bye! If you want to take the next step, start the free Climate Check quiz or use the contact form. Turning cities into sponges — one property at a time." },
    { keys: ["joke", "witz", "lustig", "funny"],
      answer: "Why did the sponge go to school? To become a little 'absorb-er'! 😄 Now seriously — any real question about sponge cities?" },
    { keys: ["weather", "regen", "rain today", "wetter heute"],
      answer: "I can't check live weather — but that's exactly the point of a sponge city: whatever falls, we retain, store and reuse it locally instead of flooding the streets." },
    { keys: ["berlin", "regenwasseragentur", "vergleich"],
      answer: "Our site is inspired by the Berlin Rainwater Agency (regenwasseragentur.berlin) for explaining the sponge city principle — same idea: keep rainwater in the city. We're a (fictional) full-service company with our own brand and commercial focus." }
  ];
  var fallback = "Good question! I can help with: what a sponge city is, our five services, the free Climate Check, costs & funding, the project process, maintenance & monitoring, legal & safety, target groups, competitors, and contact. Also try the FAQ section on the About page — or ask me in German!";

  function addMsg(text, who) {
    var div = document.createElement("div");
    div.className = "chat-msg " + who;
    div.textContent = text;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }
  function botAnswer(question) {
    var q = question.toLowerCase();
    var best = null, bestScore = 0;
    for (var i = 0; i < botRules.length; i++) {
      var rule = botRules[i], score = 0;
      for (var k = 0; k < rule.keys.length; k++) {
        if (q.indexOf(rule.keys[k]) !== -1) { score += rule.keys[k].length; }
      }
      if (score > bestScore) { bestScore = score; best = rule; }
    }
    return best ? best.answer : fallback;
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
  });

  renderDays();
})();
