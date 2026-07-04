# Code Standards

## General

- Plain, modern JavaScript (ES6+), no TypeScript, no transpilation, no bundler.
- Keep each `js/*.js` file focused on the single responsibility named in `architecture.md`.
- Fix root causes; do not patch symptoms with timeouts or hacks given the time constraint — but if a genuine hack is the fastest correct path within the 1-hour budget, comment it clearly as `// HACK (time-boxed):` so it's easy to find later.

## JavaScript

- Use `const`/`let`, never `var`.
- Use named functions for anything reused more than once; keep inline arrow functions only for short one-off callbacks.
- No global mutable state beyond a single small `state` object in `app.js`.
- Guard all geolocation and fetch calls with try/catch or `.catch`, with a Portuguese-language fallback message.

## HTML/CSS

- Mobile-first: base styles target small screens; use `min-width` media queries to scale up.
- Large tap targets (minimum ~44px height) for all buttons given outdoor/one-handed use.
- No CSS framework — plain CSS with custom properties (`:root { --color-x: ... }`) for the risk colors and theme.
- No hardcoded pixel colors scattered through the file — define once as CSS variables.

## Data and Storage

- All mock data lives in `data/*.json`. Never hardcode shelter or risk data inline in JS — always load from the JSON files, so the "what's mocked" story stays clean and swappable later.
- Do not introduce localStorage/sessionStorage unless explicitly needed for the demo risk-selector persistence; if used, document it in `progress-tracker.md`.

## File Organization

- `index.html`, `css/styles.css`, `js/*.js`, `data/*.json` — flat, shallow structure. No `src/` nesting, no build output folder. This is intentional for a no-build static app.
- Name files after responsibility (`distance.js`, not `utils.js`).
