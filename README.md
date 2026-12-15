# The Urban Sponge — Website

Modern multi-page website for **The Urban Sponge** — "Turning cities into sponges."
Fictional full-service climate adaptation company (school project concept) for
municipalities, companies and property developers.

Live: https://urbansponges.github.io/-urban-sponge-website/ (GitHub Pages, branch `vibe/urban-sponge-website-f8c0b7`)

## Pages

- `index.html` — Home: hero, problem, solution
- `sponge-city.html` — principle tabs, interactive city photo with + hotspots, animated water cycle, video
- `solutions.html` — five service categories, USPs
- `projects.html` — filterable gallery, before/after slider with KPI chips, example project + KPI table
- `customers.html` — target groups: businesses & municipalities
- `experiences.html` — rotating testimonials
- `about.html` — mission/values, 5-phase process timeline, team, FAQ
- `contact.html` — contact form + **booking widget** (day/time/consultant/topic, localStorage demo)
- `climate-check.html` — 10-question quiz (on-device scoring) + rainwater calculator
- `expose.html` — one-pager with print/PDF button (handout)

## Features

- Liquid-glass design system (flat colors, crisp edges, blur+translucency), dark/light toggle
- Seamless page transitions (View Transitions API, progressive enhancement), splash screen
- Sponge Assistant chat (rule-based, 100% on-device, EN/DE), quiz, calculator, booking — no API keys, no external calls
- SEO: sitemap.xml, robots.txt, canonical URLs, JSON-LD; print stylesheet; Apple touch icon + manifest
- All example figures marked as fictional/illustrative

## Tech

Pure static HTML/CSS/JS — no build step, no dependencies except Google Fonts (Sora/Inter).
Shared: `css/styles.css`, `js/main.js`, `assets/`.
