// השומר: הדמות שעונה במסך החסימה. התשובות כתובות מראש, והוא תמיד מסרב.
// {app} = שם האפליקציה, {time} = השעה עכשיו.

const KEEPER_STYLES = {
  gentle: {
    label: 'עדין',
    lines: [
      'בוא נשמור את זה לאחר כך.',
      'אני מבין. זה יחכה לך, מבטיח.',
      'עשית בחירה טובה כשנעלת. בוא נכבד אותה.',
      'נשימה עמוקה. הרצון הזה יעבור עוד דקה.',
      '{app} לא בורח. אתה כן יכול להתקדם.',
    ],
    late: 'השעה {time}. הגוף שלך מבקש לישון, לא לגלול.',
    done: 'יפה מאוד. גאה בך.',
  },
  blunt: {
    label: 'קשוח',
    lines: ['לא.', 'עדיין לא.', 'נעלת? נעול.', 'התשובה לא השתנתה.', 'לך תעשה משהו אמיתי.'],
    late: 'השעה {time}. לישון.',
    done: 'טוב. עכשיו צא מפה.',
  },
  playful: {
    label: 'שובב',
    lines: [
      'ניסיון יפה, אלוף 😏',
      'אההה... לא 🙃',
      'חמוד שניסית. התשובה: לא.',
      '{app} מוסר ד״ש. הוא מסתדר.',
      'נו נו נו. חוזרים לעבודה!',
    ],
    late: 'השעה {time}! מי שגולל עכשיו קם עייף 😴',
    done: 'אלוף! 🎉',
  },
  witty: {
    label: 'שנון',
    lines: [
      'העולם יסתדר רגע בלי הלייק שלך.',
      'האלגוריתם יתגעגע. הוא יתגבר.',
      'עוד 10 דקות? ככה התחילו כל שלוש השעות שלך.',
      'אף אחד לא הצטער שגלל פחות.',
      'הפיד יחכה. הוא אינסופי, זה כל העניין.',
    ],
    late: 'השעה {time}. הסרטון הבא לא שווה את מחר בבוקר.',
    done: 'החלטה נבונה. נדיר בשעות האלה.',
  },
};

const KEEPER_URGENT = 'אם זה באמת דחוף, טלפון והודעות פתוחים. {app} זה לא חירום.';

function getKeeper() {
  const k = load(KEYS.keeper, {});
  const name = String(k.name || '').trim().slice(0, 20) || 'השומר';
  const style = KEEPER_STYLES[k.style] ? k.style : 'witty';
  return { name, style };
}
function saveKeeper(k) {
  save(KEYS.keeper, { name: String(k.name || '').slice(0, 20), style: k.style });
}

// תשובה של השומר להודעה. n = כמה פעמים כבר ביקשו בשיחה הזאת.
function keeperReply(text, n, appName) {
  const s = KEEPER_STYLES[getKeeper().style];
  const now = new Date();
  const h = now.getHours();
  let line;
  if (/חירום|דחוף/.test(text)) line = KEEPER_URGENT;
  else if ((h >= 23 || h < 5) && (n === 0 || /ישן|נרדם|לישון|עייף/.test(text))) line = s.late;
  else line = s.lines[n % s.lines.length];
  const time = now.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' });
  return line.replace('{app}', appName || 'האפליקציה').replace('{time}', time);
}
