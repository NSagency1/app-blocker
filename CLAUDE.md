# App Blocker – notes for Claude

The owner develops this **from their iPhone only** (Claude Code on the web/mobile). They speak Hebrew; reply in Hebrew.

- Static site, no build step, no dependencies. Plain HTML/CSS/JS, Hebrew RTL UI.
- Deployed by GitHub Pages "Deploy from a branch" (main, root) on every push to `main`:
  https://nsagency1.github.io/app-blocker/
- A web page cannot block iOS apps itself. Blocking is done by iOS Shortcuts:
  personal automation "App is opened" → shortcut `שער` (gate) → opens `block.html?app=<id>`.
  "Open anyway" opens `shortcuts://run-shortcut?name=<unlock>&input=text&text=<id>|<scheme>|<minutes>`;
  the unlock shortcut writes an "allowed until" date (ISO 8601) to `Shortcuts/blocker-<id>.txt` and opens the app's URL scheme,
  and the gate shortcut stops early while that date is in the future (prevents a loop).
  Keep this text format stable, or update the in-app instructions in `index.html` too.
- State lives in Safari `localStorage` (`ab.apps`, `ab.settings`, `ab.events`). The manifest uses
  `display: "browser"` on purpose, so the home-screen icon opens Safari and shares storage with
  the block page, which Shortcuts always opens in Safari.
- Bump `CACHE` in `sw.js` when changing cached files.
- Security: pages carry a strict CSP (`script-src 'self'; style-src 'self'`), so never add inline
  `<script>` blocks or `style="..."` attributes; put code in `*.js` and styles in `style.css`.
  Use `textContent`, not `innerHTML`, for any user/URL data. `block.html` only offers "open anyway"
  for apps already in the user's list (`findApp` returns null otherwise); IDs go through `cleanId`
  and schemes through `isValidScheme` because both end up in the Shortcuts input.
