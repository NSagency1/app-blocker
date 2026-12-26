# App Blocker – notes for Claude

The owner develops this **from their iPhone only** (Claude Code on the web/mobile). They speak Hebrew; reply in Hebrew.

- Static site, no build step, no dependencies. Plain HTML/CSS/JS, Hebrew RTL UI.
- Deployed by GitHub Pages "Deploy from a branch" (main, root) on every push to `main`:
  https://nsagency1.github.io/app-blocker/
- A web page cannot block iOS apps itself. Blocking is a timed lock done with iOS Shortcuts:
  - The dashboard offers focus (15 / 25 / 50 min, Pomodoro 25-5-25) and long locks (1 / 2 / 3 hours).
    Starting one opens
    `shortcuts://run-shortcut?name=מצב&input=text&text=<ISO 8601 "blocked until", local offset>`.
  - Shortcut `מצב` (1 action: Save File, Shortcut Input → `Shortcuts/blocker-mode.txt`, overwrite).
  - One personal automation "App is opened" (all chosen apps, Run Immediately), as it works on the
    owner's iOS: Get File from Folder `blocker-mode.txt` → Get Dates from Input → Get Time Between
    Dates (Current Date → Dates, minutes) → If greater than 0 → URL `block.html` → Open URLs.
  - **Do not change this Shortcuts contract** (shortcut name, file name, date format, bare
    `block.html` URL) without telling the owner first: they built it by hand on the phone.
  - By the owner's request there is no unblock button and no countdown before blocking: the lock
    ends by itself when the time passes. Pomodoro only locks the focus rounds; the next round is
    started by a tap after the break. Keep setup steps minimal and the wording plain; the in-app
    guide in `index.html` must match any change here.
- The gatekeeper ("השומר", `keeper.js`): a chat on `block.html` with pre-written replies in four
  styles (gentle / blunt / playful / witty) and a user-chosen name. It always refuses; it never
  unlocks. No AI, no network calls.
- Things a web page cannot do, so they are not built: choosing the blocked apps (done in the
  automation), daily limits by real usage, passes that reopen an app for a few minutes.
- State lives in Safari `localStorage` (`ab.mode` = `{until}`, `ab.session`, `ab.keeper`, `ab.intro`, `ab.events`).
  The real lock is the file; `ab.mode` is for display only. The manifest uses
  `display: "browser"` on purpose, so the home-screen icon opens Safari and shares storage with
  the block page, which Shortcuts always opens in Safari.
- Bump `CACHE` in `sw.js` when changing cached files.
- Security: pages carry a strict CSP (`script-src 'self'; style-src 'self'`), so never add inline
  `<script>` blocks or `style="..."` attributes; put code in `*.js` and styles in `style.css`.
  Use `textContent`, not `innerHTML`, for any user/URL data; URL ids go through `cleanId`.
