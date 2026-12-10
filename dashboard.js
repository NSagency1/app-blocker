const $ = (id) => document.getElementById(id);

function toast(msg) {
  $('toast').textContent = msg;
  $('toast').classList.add('show');
  setTimeout(() => $('toast').classList.remove('show'), 1400);
}

function render() {
  const until = getUntil();
  const on = until > Date.now();
  $('modeIcon').textContent = on ? '🔒' : '🔓';
  $('modeText').textContent = on ? 'חסום' : 'החסימה כבויה';
  $('pick').classList.toggle('hidden', on);
  $('running').classList.toggle('hidden', !on);
  document.body.classList.toggle('blocked', on);
  if (on) {
    $('left').textContent = formatLeft(until - Date.now());
    const hhmm = new Date(until).toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' });
    $('untilLine').textContent = `ייפתח לבד ב-${hhmm}`;
  }

  const n = countAttempts();
  $('todayLine').textContent = !n ? '' : n === 1 ? 'היום ניסית להיכנס פעם אחת בזמן חסימה.' : `היום ניסית להיכנס ${n} פעמים בזמן חסימה.`;
}

document.querySelectorAll('[data-hours]').forEach((btn) => {
  btn.onclick = () => {
    const hours = Number(btn.dataset.hours);
    const label = btn.textContent;
    if (!confirm(`לחסום ל${label === 'שעה' ? 'שעה' : '-' + label}? אי אפשר לבטל עד שהזמן נגמר.`)) return;
    const until = Date.now() + hours * 3600e3;
    saveUntil(until);
    render();
    // מפעיל את קיצור הדרך "מצב", ששומר את התאריך לקובץ שהאוטומציה קוראת
    location.href = modeUrl(until);
  };
});

$('blockUrl').textContent = new URL('block.html', location.href).href;
$('copyUrl').onclick = async () => {
  try {
    await navigator.clipboard.writeText($('blockUrl').textContent);
    toast('הועתק ✓');
  } catch {
    prompt('העתק:', $('blockUrl').textContent);
  }
};

render();
setInterval(render, 1000);
addEventListener('pageshow', render);
