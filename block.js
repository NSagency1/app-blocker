const id = cleanId(new URLSearchParams(location.search).get('app'));
const known = APP_NAMES[id];

if (known) document.getElementById('title').textContent = `${known[0]} חסום`;

logEvent(id || 'app', 'attempt');
const n = countAttempts();
document.getElementById('todayLine').textContent =
  n === 1 ? 'זה הניסיון הראשון היום.' : `ניסית להיכנס ${n} פעמים היום.`;
