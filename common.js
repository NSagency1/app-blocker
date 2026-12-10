// משותף לדשבורד ולמסך החסימה: הגדרות, רשימת אפליקציות וסטטיסטיקה.
// הכל נשמר ב-localStorage של Safari בטלפון.

const DEFAULT_APPS = [
  { id: 'instagram', name: 'Instagram', scheme: 'instagram://', emoji: '📸' },
  { id: 'tiktok', name: 'TikTok', scheme: 'snssdk1233://', emoji: '🎵' },
  { id: 'youtube', name: 'YouTube', scheme: 'youtube://', emoji: '▶️' },
  { id: 'facebook', name: 'Facebook', scheme: 'fb://', emoji: '📘' },
  { id: 'x', name: 'X / Twitter', scheme: 'twitter://', emoji: '✖️' },
  { id: 'whatsapp', name: 'WhatsApp', scheme: 'whatsapp://', emoji: '💬' },
  { id: 'snapchat', name: 'Snapchat', scheme: 'snapchat://', emoji: '👻' },
  { id: 'reddit', name: 'Reddit', scheme: 'reddit://', emoji: '👽' },
];

const DEFAULT_SETTINGS = { waitSeconds: 10, unlockMinutes: 5, shortcutName: 'פתיחה' };

const KEYS = { apps: 'ab.apps', settings: 'ab.settings', events: 'ab.events' };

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

const getApps = () => load(KEYS.apps, DEFAULT_APPS);
const saveApps = (apps) => save(KEYS.apps, apps);
const getSettings = () => ({ ...DEFAULT_SETTINGS, ...load(KEYS.settings, {}) });
const saveSettings = (s) => save(KEYS.settings, s);

// מזהה: רק אותיות קטנות באנגלית, ספרות, - ו-_ (מונע הזרקה לנתיב הקובץ בקיצור הדרך)
function cleanId(id) {
  return String(id || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 40);
}

// סכמה חוקית בלבד, למשל instagram:// (בלי javascript:, בלי | שמשמש כמפריד)
function isValidScheme(scheme) {
  return /^[a-z][a-z0-9+.-]{0,30}:\/\/[^\s|]*$/i.test(scheme) && !/^(javascript|data|file):/i.test(scheme);
}

// מחזיר את האפליקציה מהרשימה, או null אם היא לא ברשימה (למשל קישור ממישהו אחר)
function findApp(id) {
  id = cleanId(id);
  return getApps().find((a) => a.id === id) || null;
}

// אירועים: {t: timestamp, app: id, type: 'attempt' | 'resisted' | 'opened'}
function logEvent(app, type) {
  const events = load(KEYS.events, []);
  events.push({ t: Date.now(), app, type });
  // שומרים 90 יום אחורה
  const cutoff = Date.now() - 90 * 864e5;
  save(KEYS.events, events.filter((e) => e.t >= cutoff));
}

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function stats({ since = startOfToday(), app = null } = {}) {
  const out = { attempt: 0, resisted: 0, opened: 0 };
  for (const e of load(KEYS.events, [])) {
    if (e.t < since) continue;
    if (app && e.app !== app) continue;
    if (e.type in out) out[e.type]++;
  }
  return out;
}

function blockUrl(appId) {
  return new URL('block.html?app=' + encodeURIComponent(appId), location.href).href;
}

// הקישור שמפעיל את קיצור הדרך "פתיחה" עם: מזהה|סכמה|דקות
function unlockUrl(app, settings = getSettings()) {
  if (!isValidScheme(app.scheme)) return null;
  const minutes = Math.max(1, Math.min(240, Math.round(Number(settings.unlockMinutes) || 5)));
  const text = [cleanId(app.id), app.scheme, minutes].join('|');
  return (
    'shortcuts://run-shortcut?name=' +
    encodeURIComponent(settings.shortcutName) +
    '&input=text&text=' +
    encodeURIComponent(text)
  );
}

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
