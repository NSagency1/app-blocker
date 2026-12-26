// משותף לדשבורד ולמסך החסימה. הכל נשמר ב-localStorage של Safari בטלפון.
//
// איך החסימה עובדת:
// - בוחרים בדשבורד לכמה זמן לחסום. הכפתור מפעיל את קיצור הדרך "מצב" עם התאריך שעד אליו חוסמים.
// - "מצב" שומר את התאריך לקובץ Shortcuts/blocker-mode.txt.
// - אוטומציה ("אפליקציה נפתחת") קוראת את התאריך, ואם הוא עוד לא עבר – פותחת את block.html.
// - אין כפתור ביטול: החסימה נגמרת לבד כשהזמן עובר.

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

const KEYS = { mode: 'ab.mode', events: 'ab.events', session: 'ab.session', keeper: 'ab.keeper', intro: 'ab.intro' };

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

// עד מתי חסום (timestamp במילישניות). 0 = לא חסום.
const getUntil = () => Number(load(KEYS.mode, {}).until) || 0;
const saveUntil = (until) => save(KEYS.mode, { until });
const isBlocked = () => getUntil() > Date.now();

// תאריך בפורמט ISO 8601 עם אזור זמן, שקיצורים יודעים לקרוא: 2026-12-10T21:30:00+02:00
function isoLocal(ms) {
  const d = new Date(ms);
  const p = (n) => String(Math.abs(n)).padStart(2, '0');
  const off = -d.getTimezoneOffset();
  return (
    `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}` +
    `T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}` +
    `${off >= 0 ? '+' : '-'}${p(Math.floor(Math.abs(off) / 60))}:${p(Math.abs(off) % 60)}`
  );
}

// הקישור שמפעיל את קיצור הדרך "מצב" עם התאריך שעד אליו חוסמים
function modeUrl(until) {
  return (
    'shortcuts://run-shortcut?name=' +
    encodeURIComponent(SHORTCUT_NAME) +
    '&input=text&text=' +
    encodeURIComponent(isoLocal(until))
  );
}

// "2:05:09" או "5:09"
function formatLeft(ms) {
  const t = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
  const p = (n) => String(n).padStart(2, '0');
  return h ? `${h}:${p(m)}:${p(s)}` : `${m}:${p(s)}`;
}

// אירועים: {t: timestamp, app: id, type: 'attempt' | 'lock', min: דקות נעילה}
function logEvent(app, type, min) {
  const events = load(KEYS.events, []);
  const e = { t: Date.now(), app, type };
  if (min) e.min = min;
  events.push(e);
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

// "25 דק׳" / "שעה" / "שעתיים" / "3 שעות"
function minLabel(min) {
  if (min < 60) return `${min} דק׳`;
  const h = min / 60;
  return h === 1 ? 'שעה' : h === 2 ? 'שעתיים' : `${h} שעות`;
}

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
