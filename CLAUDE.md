# App Blocker – notes for Claude

The owner develops this **from their iPhone only** (Claude Code on the web/mobile). They speak Hebrew; reply in Hebrew.

- Static site, no build step, no dependencies. Plain HTML/CSS/JS, Hebrew RTL UI.
- Deployed by GitHub Pages "Deploy from a branch" (main, root) on every push to `main`:
  https://nsagency1.github.io/app-blocker/
- A web page cannot block iOS apps itself. Blocking is a timed lock done with iOS Shortcuts:
  - The dashboard offers 1 / 2 / 3 hours. Tapping one opens
    `shortcuts://run-shortcut?name=מצב&input=text&text=<ISO 8601 "blocked until", local offset>`.
  - Shortcut `מצב` (1 action: Save File, Shortcut Input → `Shortcuts/blocker-mode.txt`, overwrite).
  - One personal automation "App is opened" (all chosen apps, Run Immediately):
    Get File `blocker-mode.txt` → Get Dates from Input → If Dates is after Current Date → Open URLs `block.html`.
  - By the owner's request there is no unblock button and no countdown before blocking: the lock
    ends by itself when the time passes. Keep setup steps minimal and the wording plain; the in-app
    guide in `index.html` must match any change here.
- State lives in Safari `localStorage` (`ab.mode` = `{until}` last set from the dashboard, `ab.events`).
  The real lock is the file; `ab.mode` is for display only. The manifest uses
  `display: "browser"` on purpose, so the home-screen icon opens Safari and shares storage with
  the block page, which Shortcuts always opens in Safari.
- Bump `CACHE` in `sw.js` when changing cached files.
- Security: pages carry a strict CSP (`script-src 'self'; style-src 'self'`), so never add inline
  `<script>` blocks or `style="..."` attributes; put code in `*.js` and styles in `style.css`.
  Use `textContent`, not `innerHTML`, for any user/URL data; URL ids go through `cleanId`.
