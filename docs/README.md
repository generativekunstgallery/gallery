# Generative Kunst Gallery

Eine kleine Web-App im Stil von Apples Image Playground: Du wählst **3 von 10 Stil-Modi** und **1 von 5 Farben** — es gibt **keine Texteingabe**. Der Algorithmus entscheidet selbst, welches Motiv entsteht. Danach bewertest du das Bild mit **Gut / Mittel / Schlecht**, und die App merkt sich deine Präferenzen (lokal im Browser via `localStorage`).

## Funktionen
- 10 Stil-Modi (Realistisch, Detailreich, Detailarm, Animiert, Abstrakt, Minimalistisch, Surreal, Retro, Futuristisch, Niedlich) — genau 3 wählbar
- 5 Farben — genau 1 wählbar
- Seed-basierter Zufall: jedes Bild ist über `?seed=…` in der URL reproduzier- und teilbar
- 10 prozedurale Motive (Bergpanorama, Wellen, Stadt, Fraktalbaum, Kreise, Flow Field, Sonnenuntergang, Sternenhimmel, Blüte, Formen-Mix), gewichtet nach Stil + gelernten Bewertungen
- „Animiert" rendert als Live-Animation (Canvas + rAF)
- Bewertungs-Lernen: Kombinationen aus Stil+Farbe+Motiv werden gewichtet (Gut boostet, Schlecht senkt)
- Galerie der letzten 12 Werke (Thumbnails, klickbar, lokal gespeichert)
- Teilen als Link, Download als PNG (1080×1350 Poster)
- Komplett on-device: kein Server, keine API-Keys

## Tech
Reines HTML/CSS/JS, Canvas 2D, Google Fonts (Sora/Inter). Keine Build-Tools.

## Lokal starten
Einfach `index.html` im Browser öffnen — oder über GitHub Pages (Settings → Pages → Branch wählen).

## Struktur
- `index.html` — UI (Steuerung, Bühne, Galerie)
- `css/styles.css` — cleanes, klassisches Design
- `js/main.js` — Seed-RNG (mulberry32), Motiv-Renderer, Lern-Logik, Galerie
- `assets/favicon.svg`
