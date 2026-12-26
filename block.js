const id = cleanId(new URLSearchParams(location.search).get('app'));
const known = APP_NAMES[id];
const appName = known ? known[0] : '';
const $ = (x) => document.getElementById(x);
const show = (x, on) => $(x).classList.toggle('hidden', !on);
const keeper = getKeeper();

document.body.classList.add('s-' + keeper.style);
if (known) $('title').textContent = `${appName} חסום`;
$('talk').textContent = `דבר עם ${keeper.name}`;
$('chatTitle').textContent = `${keeper.name} · עצירה`;
$('msg').placeholder = `כתוב ל${keeper.name}`;

logEvent(id || 'app', 'attempt');
const n = countAttempts();
$('todayLine').textContent = n === 1 ? 'זה הניסיון הראשון היום.' : `ניסית להיכנס ${n} פעמים היום.`;

function leftText() {
  const left = getUntil() - Date.now();
  return left > 0 ? `ייפתח בעוד ${formatLeft(left)}` : '';
}
function tick() {
  $('leftLine').textContent = leftText();
  $('chatSub').textContent = leftText() || 'החסימה פעילה';
}
tick();
setInterval(tick, 1000);

$('notNow').onclick = () => {
  $('sub').textContent = 'מעולה. סגור את Safari וחזור למה שעשית.';
  show('talk', false);
  show('notNow', false);
};

// ---------- שיחה ----------
let asked = 0;
let busy = false;
let holdShown = false;

function bubble(text, who) {
  const b = document.createElement('div');
  b.className = 'msg ' + who;
  b.textContent = text;
  $('msgs').append(b);
  b.scrollIntoView({ block: 'end' });
  return b;
}

// כרטיס "לא עכשיו" עם דקה של נשימה
function holdCard() {
  const card = document.createElement('div');
  card.className = 'hold';
  const tag = document.createElement('span');
  tag.className = 'hold-tag';
  tag.textContent = 'ממתינים 🔒';
  const title = document.createElement('p');
  title.className = 'hold-title';
  title.textContent = 'לא עכשיו';
  const row = document.createElement('div');
  row.className = 'hold-row';
  const timer = document.createElement('span');
  timer.className = 'hold-timer';
  const done = document.createElement('button');
  done.textContent = 'סיימתי';
  row.append(timer, done);
  card.append(tag, title, row);
  $('msgs').append(card);
  card.scrollIntoView({ block: 'end' });

  const end = Date.now() + 60e3;
  const t = setInterval(() => {
    const left = end - Date.now();
    timer.textContent = left > 0 ? `נשימה · ${formatLeft(left)}` : 'עבר. רואה?';
    if (left <= 0) clearInterval(t);
  }, 250);
  done.onclick = () => {
    clearInterval(t);
    done.disabled = true;
    timer.textContent = 'כל הכבוד';
    bubble(KEEPER_STYLES[keeper.style].done, 'them');
    bubble('עכשיו סגור את Safari.', 'them');
  };
}

function ask(text) {
  text = text.trim();
  if (!text || busy) return;
  busy = true;
  bubble(text, 'me');
  $('msg').value = '';
  const dots = bubble('· · ·', 'them typing');
  setTimeout(() => {
    dots.remove();
    bubble(keeperReply(text, asked++, appName), 'them');
    if (!holdShown) {
      holdShown = true;
      holdCard();
    }
    busy = false;
  }, 900);
}

$('talk').onclick = () => {
  show('checkin', false);
  show('chat', true);
  if (!$('msgs').childElementCount) bubble('מה אתה צריך?', 'them');
};
$('back').onclick = () => {
  show('chat', false);
  show('checkin', true);
};
$('send').onclick = () => ask($('msg').value);
$('msg').onkeydown = (e) => {
  if (e.key === 'Enter') ask($('msg').value);
};
document.querySelectorAll('#quick button').forEach((b) => {
  b.onclick = () => ask(b.textContent);
});
