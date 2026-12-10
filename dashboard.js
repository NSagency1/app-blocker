const $ = (id) => document.getElementById(id);

function toast(msg) {
  $('toast').textContent = msg;
  $('toast').classList.add('show');
  setTimeout(() => $('toast').classList.remove('show'), 1400);
}

function render() {
  const { on } = getMode();
  $('modeIcon').textContent = on ? '🔒' : '🔓';
  $('modeText').textContent = on ? 'החסימה פעילה' : 'החסימה כבויה';
  $('toggle').textContent = on ? '🔓 לבטל חסימה' : '🔒 לחסום עכשיו';
  $('toggle').classList.toggle('ghost', on);
  document.body.classList.toggle('blocked', on);

  const n = countAttempts();
  $('todayLine').textContent = !n ? '' : n === 1 ? 'היום ניסית להיכנס פעם אחת בזמן חסימה.' : `היום ניסית להיכנס ${n} פעמים בזמן חסימה.`;
}

$('toggle').onclick = () => {
  const on = !getMode().on;
  saveMode(on);
  render();
  // מפעיל את קיצור הדרך "מצב", ששומר on/off לקובץ שהאוטומציה קוראת
  location.href = modeUrl(on);
};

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
addEventListener('pageshow', render);
