const $ = (id) => document.getElementById(id);

function toast(msg) {
  $('toast').textContent = msg;
  $('toast').classList.add('show');
  setTimeout(() => $('toast').classList.remove('show'), 1400);
}
async function copy(text) {
  try { await navigator.clipboard.writeText(text); toast('הועתק ✓'); }
  catch { prompt('העתק:', text); }
}

function renderStats() {
  const t = stats();
  $('sAttempt').textContent = t.attempt;
  $('sResisted').textContent = t.resisted;
  $('sOpened').textContent = t.opened;
  const w = stats({ since: Date.now() - 7 * 864e5 });
  $('weekLine').textContent = `ב-7 הימים האחרונים: ${w.attempt} ניסיונות, ויתרת ${w.resisted} פעמים.`;
}

function renderApps() {
  const apps = getApps();
  $('apps').innerHTML = '';
  apps.forEach((a, i) => {
    const s = stats({ app: a.id });
    const el = document.createElement('div');
    el.className = 'card row';
    el.innerHTML = `
      <div class="emoji"></div>
      <div class="grow"><b class="n"></b><div class="muted small">מזהה: <code class="i"></code> · היום: ${s.attempt}</div></div>
      <button class="small ghost c">העתק</button>
      <button class="small ghost d" aria-label="מחק">🗑</button>`;
    el.querySelector('.emoji').textContent = a.emoji || '📱';
    el.querySelector('.n').textContent = a.name;
    el.querySelector('.i').textContent = a.id;
    el.querySelector('.c').onclick = () => copy(a.id);
    el.querySelector('.d').onclick = () => {
      if (!confirm(`להסיר את ${a.name} מהרשימה?`)) return;
      apps.splice(i, 1);
      saveApps(apps);
      renderApps();
    };
    $('apps').appendChild(el);
  });
}

function renderSettings() {
  const s = getSettings();
  $('waitSeconds').value = s.waitSeconds;
  $('unlockMinutes').value = s.unlockMinutes;
  $('shortcutName').value = s.shortcutName;
  document.querySelectorAll('.scName').forEach((e) => (e.textContent = s.shortcutName));
  $('gateUrl').textContent = blockUrl('').replace(/=$/, '=');
}

$('saveSettings').onclick = () => {
  saveSettings({
    waitSeconds: Math.max(0, Math.min(120, Number($('waitSeconds').value) || 0)),
    unlockMinutes: Math.max(1, Math.min(240, Number($('unlockMinutes').value) || 5)),
    shortcutName: $('shortcutName').value.trim() || 'פתיחה',
  });
  renderSettings();
  toast('נשמר ✓');
};

$('addApp').onclick = () => {
  const name = $('newName').value.trim();
  const id = cleanId($('newId').value.trim());
  let scheme = $('newScheme').value.trim();
  if (!name || !id) return toast('צריך שם ומזהה');
  if (name.length > 40) return toast('שם ארוך מדי');
  if (scheme && !scheme.includes(':')) scheme += '://';
  if (!isValidScheme(scheme)) return toast('סכמה לא תקינה, למשל nflx://');
  const apps = getApps();
  if (apps.some((a) => a.id === id)) return toast('המזהה כבר קיים');
  apps.push({ id, name, scheme, emoji: [...$('newEmoji').value.trim()].slice(0, 4).join('') || '📱' });
  saveApps(apps);
  ['newName', 'newId', 'newScheme', 'newEmoji'].forEach((k) => ($(k).value = ''));
  renderApps();
  toast('נוסף ✓');
};

document.querySelectorAll('[data-copy-el]').forEach((b) => {
  b.onclick = () => copy($(b.dataset.copyEl).textContent);
});

$('resetStats').onclick = (e) => {
  e.preventDefault();
  if (confirm('לאפס את כל הסטטיסטיקה?')) {
    localStorage.removeItem(KEYS.events);
    renderStats();
    renderApps();
  }
};

renderStats();
renderApps();
renderSettings();
addEventListener('pageshow', () => { renderStats(); renderApps(); });
