const id = cleanId(new URLSearchParams(location.search).get('app'));
const known = APP_NAMES[id];
const $ = (x) => document.getElementById(x);

if (known) $('title').textContent = `${known[0]} חסום`;

logEvent(id || 'app', 'attempt');
const n = countAttempts();
$('todayLine').textContent = n === 1 ? 'זה הניסיון הראשון היום.' : `ניסית להיכנס ${n} פעמים היום.`;

function tick() {
  const left = getUntil() - Date.now();
  $('leftLine').textContent = left > 0 ? `ייפתח בעוד ${formatLeft(left)}` : '';
}
tick();
setInterval(tick, 1000);
