const params = new URLSearchParams(location.search);
const settings = getSettings();
const $ = (id) => document.getElementById(id);

// אפליקציה שלא ברשימה (קישור שמישהו אחר שלח, או מזהה שגוי):
// מציגים את המסך, אבל לא סופרים ולא מציעים לפתוח כלום.
const known = findApp(params.get('app'));
const app = known || { id: '', name: 'האפליקציה', scheme: '', emoji: '📱' };
const openUrl = known ? unlockUrl(known, settings) : null;
if (!openUrl) $('open').classList.add('hidden');

if (known) logEvent(app.id, 'attempt');

$('emoji').textContent = app.emoji || '📱';
$('title').textContent = `רגע לפני ${app.name}…`;
const today = stats({ app: app.id });
$('todayLine').textContent = !known
  ? 'האפליקציה הזו לא ברשימה שלך.'
  : today.attempt === 1 ? 'זו הפעם הראשונה היום.' : `זו הפעם ה-${today.attempt} היום שניסית לפתוח.`;

let left = Math.max(0, Number(settings.waitSeconds) || 0);
const tick = () => {
  $('counter').textContent = left;
  if (left <= 0) {
    $('counter').textContent = '✓';
    $('choices').classList.add('show');
    return;
  }
  left--;
  setTimeout(tick, 1000);
};
tick();

$('resist').onclick = () => {
  if (known) logEvent(app.id, 'resisted');
  const s = stats();
  $('choices').classList.remove('show');
  $('done').classList.add('show');
  $('resistedLine').textContent = `היום ויתרת ${s.resisted} פעמים.`;
};

$('open').onclick = () => {
  if (!openUrl) return;
  logEvent(app.id, 'opened');
  location.href = openUrl;
};
