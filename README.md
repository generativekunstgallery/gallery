# The Urban Sponge — Website

Modern multi-page website for **The Urban Sponge** — "Turning cities into sponges."

Full-service climate adaptation company: sponge city solutions for municipalities,
companies and property developers.

## Pages (main menu)

- `index.html` — Home (hero, problem)
- `sponge-city.html` — sponge city principle, interactive + hotspot illustration, demo video
- `solutions.html` — five service categories, 5-phase process, USPs
- `projects.html` — project gallery with filter, before/after slider, example project + financials
- `customers.html` — businesses - `customers.html` — businesses & municipalities developers (focus), municipalities secondary
- `experiences.html` — customer testimonials - `customers.html` — businesses & municipalities stats
- `about.html` — mission/vision/values, FAQ
- `climate-check.html` — Free Climate Check: interactive 10-question quiz with on-device assessment
- `contact.html` — contact form

Shared: `css/styles.css`, `js/main.js`, `assets/` (video, photos, favicon).
Chat assistant (rule-based) is embedded on every page.

## Run locally

Open `index.html` directly in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# → http://localhost:8000
```

No build step, no dependencies (only Google Fonts via CDN).
