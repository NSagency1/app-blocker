// משותף לדשבורד ולמסך החסימה. הכל נשמר ב-localStorage של Safari בטלפון.
//
// איך החסימה עובדת:
// - כפתור בדשבורד מפעיל את קיצור הדרך "מצב" עם הטקסט on / off.
// - "מצב" שומר את הטקסט לקובץ Shortcuts/blocker-mode.txt.
// - אוטומציה ("אפליקציה נפתחת") קוראת את הקובץ, ואם כתוב בו on – פותחת את block.html.

const SHORTCUT_NAME = 'מצב';

const APP_NAMES = {
  instagram: ['Instagram', '📸'],
  tiktok: ['TikTok', '🎵'],
  youtube: ['YouTube', '▶️'],
  facebook: ['Facebook', '📘'],
  x: ['X', '✖️'],
  whatsapp: ['WhatsApp', '💬'],
  snapchat: ['Snapchat', '👻'],
  reddit: ['Reddit', '👽'],
};

const KEYS = { mode: 'ab.mode', events: 'ab.events' };

function load(key, fallback) {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    return v ?? fallback;
  } catch {
    return fallback;
  }
}
function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// רק אותיות קטנות באנגלית, ספרות, - ו-_
function cleanId(id) {
  return String(id || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 40);
}

// המצב כפי שנקבע בפעם האחרונה מהדשבורד: {on: bool, t: timestamp}
const getMode = () => load(KEYS.mode, { on: false, t: 0 });
const saveMode = (on) => save(KEYS.mode, { on, t: Date.now() });

// הקישור שמפעיל את קיצור הדרך "מצב" עם on או off
function modeUrl(on) {
  return (
    'shortcuts://run-shortcut?name=' +
    encodeURIComponent(SHORTCUT_NAME) +
    '&input=text&text=' +
    (on ? 'on' : 'off')
  );
}

// אירועים: {t: timestamp, app: id, type: 'attempt'}
function logEvent(app, type) {
  const events = load(KEYS.events, []);
  events.push({ t: Date.now(), app, type });
  const cutoff = Date.now() - 90 * 864e5; // שומרים 90 יום
  save(KEYS.events, events.filter((e) => e.t >= cutoff));
}

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function countAttempts(since = startOfToday()) {
  return load(KEYS.events, []).filter((e) => e.type === 'attempt' && e.t >= since).length;
}

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
