const $ = (id) => document.getElementById(id);
const show = (id, on) => $(id).classList.toggle('hidden', !on);

function toast(msg) {
  $('toast').textContent = msg;
  $('toast').classList.add('show');
  setTimeout(() => $('toast').classList.remove('show'), 1400);
}

// ---------- נעילה ----------
// session = { min, rounds, round, start, until, seen }
const BREAK_MIN = 5;
let pick = { min: 25, rounds: 1 };

const getSession = () => load(KEYS.session, null);

function startLock(min, rounds, round) {
  const start = Date.now();
  const until = start + min * 60e3;
  saveUntil(until);
  save(KEYS.session, { min, rounds, round, start, until, seen: false, apps: appsOn().length });
  logEvent('app', 'lock', min);
  render();
  // מפעיל את קיצור הדרך "מצב", ששומר את התאריך לקובץ שהאוטומציה קוראת
  location.href = modeUrl(until);
}

function endSession() {
  const s = getSession();
  if (s) save(KEYS.session, { ...s, seen: true });
  render();
}

const MAX_MIN = 720; // 12 שעות
const chips = document.querySelectorAll('.chip');

function setPick(min, rounds) {
  pick = { min, rounds };
  const ok = min >= 1 && min <= MAX_MIN;
  $('start').disabled = !ok;
  $('start').textContent = !ok ? 'בחר זמן' : rounds > 1 ? 'התחל · פומודורו' : `התחל · ${durLabel(min)}`;
}
// "40 דק׳" / "שעה" / "שעה ו-30 דק׳"
function durLabel(min) {
  if (min < 60 || min % 60 === 0) return minLabel(min);
  return `${minLabel(min - (min % 60))} ו-${min % 60} דק׳`;
}

chips.forEach((chip) => {
  chip.onclick = () => {
    chips.forEach((c) => c.classList.remove('on'));
    chip.classList.add('on');
    $('customMin').value = '';
    $('customMin').classList.remove('on');
    setPick(Number(chip.dataset.min), Number(chip.dataset.rounds) || 1);
  };
});
// זמן משלך: מספר שלם של דקות, 1 עד 720
$('customMin').oninput = () => {
  const min = Math.floor(Number($('customMin').value));
  chips.forEach((c) => c.classList.remove('on'));
  $('customMin').classList.add('on');
  setPick(Number.isFinite(min) ? min : 0, 1);
};
$('start').onclick = () => {
  if (!(pick.min >= 1 && pick.min <= MAX_MIN)) return toast('בחר זמן בין דקה ל-12 שעות');
  if (getApps().length && !appsOn().length) return toast('הדלק לפחות אפליקציה אחת');
  startLock(pick.min, pick.rounds, 1);
};
$('nextRound').onclick = () => {
  const s = getSession();
  startLock(s.min, s.rounds, s.round + 1);
};
$('endSession').onclick = endSession;
$('doneOk').onclick = endSession;

function render() {
  const now = Date.now();
  const until = getUntil();
  const s = getSession();
  const on = until > now;
  const waiting = !on && s && !s.seen && now - s.until < 12 * 3600e3;
  const onBreak = waiting && s.round < s.rounds;

  document.body.classList.toggle('blocked', on);
  $('statePill').textContent = on ? 'נעול' : 'פתוח';
  show('running', on);
  show('break', onBreak);
  show('done', waiting && !onBreak);
  show('home', !on && !waiting);
  show('more', !on);

  if (on) {
    const min = s ? s.min : 0;
    $('runLabel').textContent = !s ? 'נעול' : s.rounds > 1 ? `פומודורו · סבב ${s.round} מתוך ${s.rounds}` : `פוקוס · ${durLabel(min)}`;
    $('left').textContent = formatLeft(until - now);
    const hhmm = new Date(until).toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' });
    $('untilLine').textContent = `נפתח לבד ב-${hhmm}`;
    const k = s && s.apps;
    $('runNote').textContent = (k ? (k === 1 ? 'אפליקציה אחת נעולה' : `${k} אפליקציות נעולות`) : 'האפליקציות סגורות') + '. אין ביטול.';
    const total = s ? s.until - s.start : 0;
    $('bar').style.width = total ? `${Math.min(100, ((now - s.start) / total) * 100)}%` : '0%';
    const n = countAttempts();
    $('todayLine').textContent = !n ? '' : n === 1 ? 'ניסית להיכנס פעם אחת היום.' : `ניסית להיכנס ${n} פעמים היום.`;
  }
  if (onBreak) {
    const left = s.until + BREAK_MIN * 60e3 - now;
    $('breakLeft').textContent = formatLeft(left);
    $('breakLine').textContent = left > 0 ? `סבב ${s.round} הסתיים. קום, תשתה מים.` : 'ההפסקה נגמרה. מוכן לסבב הבא?';
    $('nextRound').textContent = `התחל סבב ${s.round + 1}`;
  }
  if (waiting && !onBreak) {
    const total = s.min * s.rounds;
    $('doneBig').textContent = total < 60 ? `${total} דקות.` : `${durLabel(total)}.`;
  }
}

// ---------- מה לנעול ----------
function renderApps() {
  const apps = getApps();
  const box = $('apps');
  const codes = $('codeList');
  box.textContent = '';
  codes.textContent = '';
  apps.forEach((a) => {
    const row = document.createElement('label');
    row.className = 'app-row';
    const name = document.createElement('span');
    name.className = 'app-name';
    name.textContent = a.name;
    const del = document.createElement('button');
    del.className = 'del';
    del.textContent = '✕';
    del.setAttribute('aria-label', 'הסר');
    del.onclick = (e) => {
      e.preventDefault();
      if (!confirm(`להסיר את ${a.name}?`)) return;
      save(KEYS.apps, load(KEYS.apps, []).map((x) => (x.code === a.code ? { ...x, gone: true, on: false, name: '' } : x)));
      renderApps();
    };
    const sw = document.createElement('input');
    sw.type = 'checkbox';
    sw.className = 'switch';
    sw.checked = !!a.on;
    sw.onchange = () => {
      save(KEYS.apps, load(KEYS.apps, []).map((x) => (x.code === a.code ? { ...x, on: sw.checked } : x)));
      renderApps();
    };
    row.append(sw, name, del);
    box.append(row);

    const li = document.createElement('li');
    const code = document.createElement('code');
    code.textContent = a.code;
    li.append(`${a.name}: `, code);
    codes.append(li);
  });
  if (!apps.length) {
    const li = document.createElement('li');
    li.textContent = 'עוד לא הוספת אפליקציות.';
    codes.append(li);
  }
  const n = appsOn().length;
  $('appsHint').textContent = !apps.length
    ? 'הוסף את האפליקציות שלך, ואז תוכל להדליק ולכבות כל אחת.'
    : `${n} מתוך ${apps.length} דלוקות. אפליקציה חדשה צריכה אוטומציה קטנה בטלפון (שלב 3 למטה).`;
}
function addApp() {
  const name = $('appName').value.trim().slice(0, 24);
  if (!name) return;
  const all = load(KEYS.apps, []);
  if (all.length >= 99) return toast('הגעת למקסימום');
  // קוד שהוסר לא חוזר לשימוש, כדי שאוטומציה ישנה לא תחסום אפליקציה אחרת
  const code = 'app' + String(all.length + 1).padStart(2, '0');
  all.push({ code, name, on: true });
  save(KEYS.apps, all);
  $('appName').value = '';
  renderApps();
  toast(`נוסף · הקוד: ${code}`);
}
$('addApp').onclick = addApp;
$('appName').onkeydown = (e) => {
  if (e.key === 'Enter') addApp();
};

// ---------- מספרים ----------
const DAYS = ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ש'];

function renderStats() {
  const events = load(KEYS.events, []);
  const today = startOfToday();
  const days = [];
  for (let i = 6; i >= 0; i--) days.push({ from: today - i * 864e5, n: 0 });
  let locked = 0;
  events.forEach((e) => {
    if (e.t < days[0].from) return;
    if (e.type === 'lock') locked += e.min || 0;
    if (e.type !== 'attempt') return;
    const d = days.filter((x) => e.t >= x.from).pop();
    if (d) d.n++;
  });
  $('lockedMin').textContent = locked;
  $('triesToday').textContent = days[6].n;

  const max = Math.max(1, ...days.map((d) => d.n));
  const bars = $('bars');
  bars.textContent = '';
  days.forEach((d, i) => {
    const col = document.createElement('div');
    col.className = 'bar-col' + (i === 6 ? ' today' : '');
    const bar = document.createElement('i');
    bar.style.height = `${Math.max(4, (d.n / max) * 100)}%`;
    const lab = document.createElement('span');
    lab.textContent = DAYS[new Date(d.from).getDay()];
    col.append(bar, lab);
    bars.append(col);
  });
}

// ---------- השומר ----------
function renderKeeper() {
  const k = getKeeper();
  document.querySelectorAll('#kStyles .style').forEach((b) => b.classList.toggle('on', b.dataset.style === k.style));
  $('kPreview').className = 'preview s-' + k.style;
  $('kSample').textContent = KEEPER_STYLES[k.style].lines[0];
}
$('kName').value = load(KEYS.keeper, {}).name || '';
$('kName').oninput = () => saveKeeper({ name: $('kName').value, style: getKeeper().style });
document.querySelectorAll('#kStyles .style').forEach((b) => {
  b.onclick = () => {
    saveKeeper({ name: $('kName').value, style: b.dataset.style });
    renderKeeper();
  };
});

// ---------- הגדרה ----------
$('blockUrl').textContent = new URL('block.html', location.href).href;
$('copyUrl').onclick = async () => {
  try {
    await navigator.clipboard.writeText($('blockUrl').textContent);
    toast('הועתק ✓');
  } catch {
    prompt('העתק:', $('blockUrl').textContent);
  }
};

// ---------- פתיח ----------
const INTRO = ['פתחת את הטלפון לשנייה.', 'השנייה הזאת נמשכה שעה.', 'מהיום יש מי ששומר לך על הזמן.'];
let introTimer;

function playIntro() {
  clearTimeout(introTimer);
  document.body.classList.add('intro-on');
  document.body.classList.remove('intro-final');
  show('intro', true);
  show('introEnd', false);
  show('introLine', true);
  let i = matchMedia('(prefers-reduced-motion: reduce)').matches ? INTRO.length : 0;
  const next = () => {
    if (i >= INTRO.length) {
      show('introLine', false);
      show('introEnd', true);
      document.body.classList.add('intro-final');
      return;
    }
    const line = $('introLine');
    line.classList.remove('in');
    void line.offsetWidth; // מתחיל את האנימציה מחדש
    line.textContent = INTRO[i++];
    line.classList.add('in');
    introTimer = setTimeout(next, 2600);
  };
  next();
}
function closeIntro() {
  clearTimeout(introTimer);
  save(KEYS.intro, true);
  show('intro', false);
  document.body.classList.remove('intro-on', 'intro-final');
}
$('introSkip').onclick = closeIntro;
$('introStart').onclick = closeIntro;
$('replayIntro').onclick = () => {
  scrollTo(0, 0);
  playIntro();
};

render();
renderApps();
renderStats();
renderKeeper();
setInterval(render, 1000);
addEventListener('pageshow', () => {
  render();
  renderStats();
});
if (!load(KEYS.intro, false) && !isBlocked()) playIntro();
