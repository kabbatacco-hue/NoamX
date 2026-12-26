/* NoamX – אתר המותג. כל הקוד רץ בדפדפן בלבד: אין שרת, אין עוגיות ואין מעקב. */
document.documentElement.classList.add("js");
{
const APP = new URL("../", location.href).href; // כתובת האפליקציה, גם בכתובת הישנה וגם בדומיין
const $ = (id) => document.getElementById(id);

/* באנר גרסת הרצה: אפשר לסגור, והוא חוזר בביקור הבא */
try { if (sessionStorage.getItem("noamx-beta-closed") === "1") $("beta").hidden = true; } catch {}
$("beta-x").addEventListener("click", () => {
  $("beta").hidden = true;
  try { sessionStorage.setItem("noamx-beta-closed", "1"); } catch {}
});

/* ===== צלילים (נוצרים בדפדפן, בלי קבצים) ===== */
const RM0 = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("a11y-nomotion");
let actx = null, muted = false, gest = false;
try { muted = localStorage.getItem("noamx-site-muted") === "1"; } catch {}
addEventListener("pointerdown", () => { gest = true; }, { capture: true, once: true });
addEventListener("keydown", () => { gest = true; }, { capture: true, once: true });
function ac() {
  if (muted || !gest) return null;
  try {
    if (!actx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; actx = new A(); }
    if (actx.state === "suspended") actx.resume();
    return actx;
  } catch { return null; }
}
function tone(f, st, d, type = "sine", v = 0.1, f2 = 0) {
  const c = ac(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + st;
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + d + 0.05);
}
function noise(d, f1, f2, v = 0.07) {
  const c = ac(); if (!c) return;
  const n = Math.floor(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), a = b.getChannelData(0);
  for (let i = 0; i < n; i++) a[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime;
  src.buffer = b; fl.type = "bandpass"; fl.Q.value = 1.2;
  fl.frequency.setValueAtTime(f1, t); fl.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + d * 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  src.connect(fl).connect(g).connect(c.destination); src.start(t); src.stop(t + d + 0.05);
}
const SFX = {
  click: () => tone(520, 0, 0.07, "sine", 0.06, 760),
  pop: (p = 1) => tone(380 * p, 0, 0.13, "sine", 0.08, 880 * p),
  success: () => { tone(660, 0, 0.12, "triangle", 0.09); tone(990, 0.09, 0.2, "triangle", 0.09); },
  error: () => { tone(260, 0, 0.16, "sine", 0.07, 200); tone(200, 0.12, 0.2, "sine", 0.05, 170); },
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.1, 0.22, "triangle", 0.08)),
  whoosh: () => noise(0.45, 300, 2400, 0.06),
  tick: () => tone(1200, 0, 0.04, "square", 0.018),
  sparkle: () => [1319, 1568, 1760, 2093].forEach((f, i) => tone(f, i * 0.05, 0.16, "sine", 0.045)),
  boing: () => tone(170, 0, 0.4, "triangle", 0.09, 560),
  zap: () => tone(1500, 0, 0.2, "sawtooth", 0.03, 180),
};
function sfx(n, ...a) { if (muted) return; try { SFX[n](...a); } catch {} }

/* קונפטי וניצוצות */
function confetti(x, y, n = 36) {
  if (RM0) return;
  const C = ["#00E5FF", "#FFD700", "#00E676", "#FF5E5B", "#ffffff"];
  for (let i = 0; i < n; i++) {
    const d = document.createElement("i");
    d.className = "cf"; d.style.background = C[i % C.length];
    document.body.appendChild(d);
    const ang = Math.random() * Math.PI * 2, sp = 80 + Math.random() * 160;
    const dx = Math.cos(ang) * sp, dy = Math.sin(ang) * sp - 120;
    d.animate([
      { transform: `translate(${x}px,${y}px) rotate(0deg)`, opacity: 1 },
      { transform: `translate(${x + dx}px,${y + dy}px) rotate(${360 * Math.random()}deg)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${x + dx * 1.3}px,${y + dy + 320}px) rotate(${720 * Math.random()}deg)`, opacity: 0 },
    ], { duration: 1400 + Math.random() * 600, easing: "cubic-bezier(.2,.7,.4,1)" }).onfinish = () => d.remove();
  }
}
function sparks(x, y, list) {
  if (RM0) return;
  list.forEach((t, i) => {
    const d = document.createElement("span");
    d.className = "spark"; d.textContent = t;
    document.body.appendChild(d);
    const ang = (i / list.length) * Math.PI * 2, r = 50 + Math.random() * 40;
    d.animate([
      { transform: `translate(${x}px,${y}px) scale(.5)`, opacity: 1 },
      { transform: `translate(${x + Math.cos(ang) * r}px,${y + Math.sin(ang) * r}px) scale(1.2)`, opacity: 0 },
    ], { duration: 800, easing: "ease-out" }).onfinish = () => d.remove();
  });
}

/* כפתור השתקה */
function muteUI() {
  const b = $("mute");
  b.setAttribute("aria-pressed", muted);
  b.setAttribute("aria-label", muted ? "הפעלת צלילים" : "השתקת צלילים");
  b.innerHTML = `<i data-lucide="${muted ? "volume-x" : "volume-2"}"></i>`;
  if (window.nxIcons) nxIcons();
}
$("mute").addEventListener("click", () => {
  muted = !muted;
  try { localStorage.setItem("noamx-site-muted", muted ? "1" : "0"); } catch {}
  muteUI();
  if (!muted) { gest = true; sfx("sparkle"); }
});

/* צליל לכל לחיצה */
document.addEventListener("click", (e) => {
  const t = e.target.closest(".btn,.dl,.tab,.clip,.cbtn,.nav a,summary,.logo,.chip");
  if (!t || t.id === "mute") return;
  if (t.matches(".chip")) sfx("pop", 1 + (+t.dataset.g - 6) * 0.12);
  else if (t.matches("summary")) sfx("pop", t.parentElement.open ? 0.8 : 1.25);
  else if (t.matches(".clip")) sfx("whoosh");
  else sfx("click");
}, true);
document.addEventListener("pointerdown", (e) => {
  if (e.target.closest(".card.fx,.world.fx,.step.fx")) sfx("pop", 1.6);
}, { passive: true });

/* ה-X הגדול: לוחצים ומקבלים ניצוצות */
$("bigx").addEventListener("click", (e) => {
  sfx("zap");
  sparks(e.clientX, e.clientY, ["x", "π", "√", "∑", "Δ", "∞", "θ", "x²"]);
});


/* ===== תכונות ===== */
const FEAT = [
  ["lightbulb", "", "הסבר לכל טעות", "למה התשובה שבחרת לא נכונה, הפתרון שלב אחרי שלב, והקראה של ההסבר בעברית."],
  ["bot", "m", "עוזר אישי", "לא הבנת? העוזר מסביר כל תרגיל בשלושה סגנונות: פשוט, שלב אחרי שלב, ואיפה כולם טועים."],
  ["target", "g", "מסלול אישי למבחן", "מגדירים תאריך מבחן ומקבלים משימה יומית, ספירה לאחור ומד מוכנות."],
  ["swords", "c", "משחקים", "זירת דו-קרב של 60 שניות מול בוט, ״מצאו את הטעות״ ופאזל הוכחות בגאומטריה."],
  ["send", "m", "אתגר חבר", "עניתם על שאלה? שולחים אותה לחבר או לחברה בוואטסאפ, והם פותרים אותה בלי להירשם."],
  ["chart-spline", "", "מעבדה לכל כיתה", "בכיתות א' עד ו' קופצים על ישר המספרים, חותכים פיצה לשברים ומחשבים הנחות. מכיתה ז' גוררים ורואים איך הישר או הפרבולה זזים."],
  ["timer", "g", "בחני פתע ומבחנים מסכמים", "בוחן פתע קופץ כל כמה תרגילים, ומבחן מסכם פותח את העולם הבא."],
  ["graduation-cap", "c", "מבחני בגרות לדוגמה", "שאלונים מלאים ל-3, 4 ו-5 יחידות, באותו זמן וניקוד כמו בבגרות, עם פתרון מלא ומחוון."],
  ["volume-2", "m", "הקראה לכיתות הצעירות", "בכיתות א' ו-ב' השאלה מוקראת בקול, והטקסט גדול וברור."],
  ["file-text", "m", "דף נוסחאות להדפסה", "כל הנוסחאות של השכבה בדף אחד מסודר, מוכן להדפסה."],
  ["trophy", "g", "דרגות, דמות וחנות", "אוספים נקודות, עולים בדרגה וקונים לדמות פריטים וערכות צבע."],
  ["share-2", "m", "סיכום שבועי להורים", "כרטיס התקדמות קצר, מוכן להעתקה ולשליחה בווטסאפ."],
  ["sigma", "", "סטטיסטיקה והסתברות לסטודנטים", "מודול לקורסי המבוא באוניברסיטאות ובמכללות: 30 נושאים, 150 שאלות תרגול, 60 דוגמאות פתורות ודף נוסחאות לכל פרק. בלי הרשמה.", "../#academic", "לפתיחת המודול"],
];
$("feat").innerHTML = FEAT.map(([ic, c, t, d, href, cta]) =>
  `<div class="card fx${href ? " feat-new" : ""}"><div class="ic ${c}"><i data-lucide="${ic}"></i></div><h3>${t}</h3><p>${d}</p>${href ? `<a class="more" href="${href}">${cta} <span aria-hidden="true">←</span></a>` : ""}</div>`).join("");

/* ===== כיתות ===== */
const GRADES = [
  { id: 1, label: "א'", stage: "בית ספר יסודי", levels: [], levelNote: "ביסודי אין בחירת רמה. כולם מתרגלים את אותו מסלול.",
    worlds: [["🔢", "עולם המספרים עד 100", "ספירה, השוואת מספרים, ישר המספרים, עשרות ויחידות"], ["➕", "עולם החיבור והחיסור", "חיבור וחיסור עד 10, עד 20 ועד 100, השלמה לעשר ועשרות שלמות"], ["🧩", "עולם הבעיות והתבניות", "בעיות מילוליות קצרות, זוגי ואי-זוגי, קפיצות של 2, 5 ו-10"], ["🔺", "עולם הצורות, המדידה והכסף", "עיגול, משולש, ריבוע ומלבן, השוואת אורכים ומשקלים, ומטבעות"]] },
  { id: 2, label: "ב'", stage: "בית ספר יסודי", levels: [], levelNote: "ביסודי אין בחירת רמה. כולם מתרגלים את אותו מסלול.",
    worlds: [["🔢", "עולם המספרים עד 1000", "מאות, עשרות ויחידות, השוואת מספרים, ישר המספרים, קפיצות וזוגי ואי-זוגי"], ["➕", "עולם החיבור והחיסור", "חיבור וחיסור עד 100 עם המרה ופריטה, עד 1000 במאות ועשרות, כסף ובעיות מילוליות"], ["✖️", "עולם הכפל והחילוק", "קבוצות שוות, לוח הכפל, חילוק לחלוקה שווה, חצי ורבע"], ["📏", "עולם המדידה, הזמן והצורות", "שעון וזמן, סנטימטר ומטר, מצולעים וזווית ישרה, דיאגרמת עמודות"]] },
  { id: 3, label: "ג'", stage: "בית ספר יסודי", levels: [], levelNote: "ביסודי אין בחירת רמה. כולם מתרגלים את אותו מסלול.",
    worlds: [["🔢", "עולם המספרים עד 10,000", "ערך המקום, השוואה ועיגול, חיבור וחיסור במאונך ובעיות מילוליות"], ["✖️", "עולם הכפל והחילוק", "לוח הכפל, כפל בעשרות, כפל דו-ספרתי, חילוק עם שארית וסדר פעולות"], ["🍕", "עולם השברים", "שבר יחידה, חלק מכמות והשוואת שברים"], ["📏", "עולם המדידות והנתונים", "היקף מצולעים, זמן ושעון, יחידות אורך ומשקל ודיאגרמות עמודות"]] },
  { id: 4, label: "ד'", stage: "בית ספר יסודי", levels: [], levelNote: "ביסודי אין בחירת רמה. כולם מתרגלים את אותו מסלול.",
    worlds: [["🔢", "עולם המספרים הגדולים", "מספרים עד מיליונים: ערך המקום, השוואה ועיגול, סדר פעולות ובעיות מילוליות"], ["✖️", "עולם הכפל, החילוק והמחלקים", "כפל במאונך, חילוק ארוך, סימני התחלקות, מחלקים וכפולות"], ["🍕", "עולם השברים והעשרוניים", "שברים שווים וצמצום, מספרים מעורבים, חיבור וחיסור שברים, חלק מכמות ושברים עשרוניים"], ["📐", "עולם הגאומטריה", "שטח והיקף של מלבן וריבוע, זוויות, משולשים, ישרים מקבילים ומאונכים"]] },
  { id: 5, label: "ה'", stage: "בית ספר יסודי", levels: [], levelNote: "ביסודי אין בחירת רמה. כולם מתרגלים את אותו מסלול.",
    worlds: [["🍕", "עולם השברים", "מכנה משותף, מספרים מעורבים, כפל שברים וחלק מכמות"], ["🔟", "עולם המספרים העשרוניים", "ערך המקום עד אלפיות, השוואה, חיבור, חיסור, כפל והמרה לשבר"], ["🔢", "עולם המספרים והחלוקה", "ראשוניים ופריקים, מחלק משותף וכפולה משותפת, סדר פעולות ובעיות מילוליות"], ["📐", "עולם הגאומטריה והנתונים", "שטח והיקף, זוויות במשולש ובמרובע, נפח בקוביות, ממוצע ודיאגרמות"]] },
  { id: 6, label: "ו'", stage: "בית ספר יסודי", levels: [], levelNote: "ביסודי אין בחירת רמה. כולם מתרגלים את אותו מסלול.",
    worlds: [["🔢","עולם המספרים והנתונים","סדר פעולות חשבון, בעיות מילוליות, ממוצע ודיאגרמות"],["🍕","עולם השברים","שברים פשוטים ומספרים מעורבים, מספרים עשרוניים וחלק מכמות"],["💯","עולם האחוזים","אחוז מכמות, מציאת השלם, הנחות והמרה בין שבר, עשרוני ואחוז"],["📐","עולם הגאומטריה והמדידות","שטח והיקף מצולעים, נפח תיבה, מעגל ועיגול והמרת יחידות"]] },
  { id: 7, label: "ז'", stage: "חטיבת ביניים", levels: ["הקבצה א'","הקבצה ב'","הקבצה ג'"],
    worlds: [["🌡️","עולם המספרים המכוונים","חיבור, חיסור, כפל וחילוק של מספרים מכוונים, חזקות ושורש"],["🧮","עולם האלגברה","ביטויים אלגבריים, כינוס איברים, חוק הפילוג ומשוואות"],["📐","עולם הגאומטריה","זוויות, סכום זוויות במשולש ובמרובע, פיתגורס, שטח ונפח"],["🎲","עולם הנתונים וההסתברות","שכיחות, שכיחות יחסית והסתברות"]] },
  { id: 8, label: "ח'", stage: "חטיבת ביניים", levels: ["הקבצה א'","הקבצה ב'","הקבצה ג'"],
    worlds: [["📈","עולם הפונקציה הקווית","שיפוע, משוואת ישר ונקודות חיתוך עם הצירים"],["⚖️","עולם המשוואות","אי-שוויונות, מערכות משוואות, משוואות עם מכנים ואחוזים"],["📐","עולם הגאומטריה","זוויות בין מקבילים, שווה שוקיים, חפיפה, פיתגורס ודמיון"],["🎲","עולם היחס, הנתונים וההסתברות","יחס וקנה מידה, סטטיסטיקה והסתברות"]] },
  { id: 9, label: "ט'", stage: "חטיבת ביניים", levels: ["הקבצה א'","הקבצה ב'","הקבצה ג'"],
    worlds: [["🧮","עולם הטכניקה האלגברית","כפל מקוצר, פירוק לגורמים, משוואה ריבועית וחוקי חזקות"],["📈","עולם הפונקציה הריבועית","קודקוד, חיתוך עם הצירים, הזזות ואי-שוויון ריבועי"],["📐","עולם המרובעים והמשולשים","מקבילית, מעוין, מלבן, טרפז, משולש ישר-זווית ודמיון"],["🎲","עולם ההסתברות","ניסויים דו-שלביים: קוביות, מטבעות ושליפה מקופסה"]] },
  { id: 10, label: "י'", stage: "תיכון, הכנה לבגרות", levels: ["3 יח\"ל","4 יח\"ל","5 יח\"ל"],
    worlds: [["📈","עולם הפונקציות","קו ישר, שיפוע, פרבולה ומשוואות ריבועיות"],["📐","עולם הגאומטריה","דמיון משולשים, קטע אמצעים ומרובעים"],["🔺","עולם הטריגונומטריה","סינוס, קוסינוס וטנגנס במשולש ישר זווית"],["🔢","עולם הסדרות והסטטיסטיקה","סדרה חשבונית, סכום סדרה וקריאת נתונים"]] },
  { id: 11, label: "י\"א", stage: "תיכון, הכנה לבגרות", levels: ["3 יח\"ל","4 יח\"ל","5 יח\"ל"],
    worlds: [["🔢", "עולם הסדרות והבעיות המילוליות", "סדרה חשבונית והנדסית, גדילה ודעיכה ובעיות מילוליות"], ["🎲", "עולם ההסתברות והסטטיסטיקה", "הסתברות קלאסית, עץ, הסתברות מותנית, ברנולי והתפלגות נורמלית"], ["📐", "עולם הטריגונומטריה והגאומטריה", "טריגונומטריה בצורות, משפט הסינוסים והקוסינוסים וגאומטריה אנליטית"], ["📈", "עולם החשבון הדיפרנציאלי", "נגזרת, משיק, נקודות קיצון, תחומי עלייה וירידה ובעיות קיצון"]] },
  { id: 12, label: "י\"ב", stage: "תיכון, הכנה לבגרות", levels: ["3 יח\"ל","4 יח\"ל","5 יח\"ל"],
    worlds: [["📏", "עולם החשבון האינטגרלי", "פונקציה קדומה, אינטגרל מסוים ושטחים כלואים"], ["🚀", "עולם הפונקציות המעריכיות והלוגריתמיות", "גדילה ודעיכה, משוואות מעריכיות, לוגריתמים, נגזרות ואינטגרלים"], ["⭕", "עולם הגאומטריה האנליטית", "משוואת המעגל, משיק, חיתוך ישר ומעגל ומרחק נקודה מישר"], ["🧊", "עולם המרחב, הווקטורים והמרוכבים", "טריגונומטריה במרחב, וקטורים ומספרים מרוכבים"]] }
];
let grade = 10;
function drawGrades() {
  $("chips").innerHTML = GRADES.map((g) =>
    `<button class="chip" data-g="${g.id}" aria-pressed="${g.id === grade}">כיתה ${g.label}</button>`).join("");
  const g = GRADES.find((x) => x.id === grade);
  const lv = g.levels.length
    ? `<div class="levels">${g.levels.map((l) => `<span class="lv"><b>${l}</b></span>`).join("")}</div>`
    : `<div class="levels"><span class="lv">${g.levelNote}</span></div>`;
  $("gpanel").innerHTML = `<div class="ghead"><h3>כיתה ${g.label}</h3><span class="pill">${g.stage}</span></div>${lv}
    <div class="worlds">${g.worlds.map(([e, n, d]) => `<div class="world fx"><span class="em" aria-hidden="true">${e}</span><div><h4>${n}</h4><p>${d}</p></div></div>`).join("")}</div>`;
}
$("chips").addEventListener("click", (e) => {
  const b = e.target.closest(".chip");
  if (!b) return;
  grade = +b.dataset.g;
  drawGrades();
  $("chips").querySelector(`[data-g="${grade}"]`).focus();
});
drawGrades();

/* ===== התקנה ===== */
const INSTALL = {
  android: [
    "פותחים את הקישור של NoamX בדפדפן <kbd>Chrome</kbd>.",
    "לוחצים על תפריט שלוש הנקודות <kbd>⋮</kbd> למעלה.",
    "בוחרים <kbd>התקנת אפליקציה</kbd> או <kbd>הוספה למסך הבית</kbd>.",
    "האייקון של NoamX מופיע במסך הבית. פותחים אותו פעם אחת, ומאז הוא עובד גם בלי אינטרנט.",
  ],
  ios: [
    "פותחים את הקישור של NoamX בדפדפן <kbd>Safari</kbd>.",
    "לוחצים על כפתור השיתוף, הריבוע עם החץ למעלה.",
    "גוללים ובוחרים <kbd>הוספה למסך הבית</kbd>, ואז <kbd>הוספה</kbd>.",
    "האייקון של NoamX מופיע במסך הבית. פותחים אותו פעם אחת, ומאז הוא עובד גם בלי אינטרנט.",
  ],
};
function drawInstall(os) {
  $("t-android").setAttribute("aria-selected", os === "android");
  $("t-ios").setAttribute("aria-selected", os === "ios");
  $("p-install").setAttribute("aria-labelledby", os === "ios" ? "t-ios" : "t-android");
  $("p-install-list").innerHTML = INSTALL[os].map((s, i) => `<li><span class="n">${i + 1}</span><p>${s}</p></li>`).join("");
}
$("t-android").addEventListener("click", () => drawInstall("android"));
$("t-ios").addEventListener("click", () => drawInstall("ios"));
drawInstall(/iphone|ipad|ipod/i.test(navigator.userAgent) ? "ios" : "android");

/* ===== כפתורי הורדה =====
   NoamX היא אפליקציית רשת: אין קובץ להוריד. בדפדפן שתומך (Chrome באנדרואיד ובמחשב) הכפתור פותח
   את חלון ההתקנה של הדפדפן עצמו. בשאר המקרים (אייפון, דפדפן בלי חלון התקנה) מוצגים הצעדים הידניים. */
const UA = navigator.userAgent;
const IS_IOS = /iphone|ipad|ipod/i.test(UA) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const IS_MOBILE = IS_IOS || /android|mobile/i.test(UA);
let bip = null;
let appInstalled = false;
try { appInstalled = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true; } catch { /* ignore */ }
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); bip = e; });
let installCounted = false;
// ספירה אנונימית של התקנות: טעינת דף הספירה של האפליקציה במסגרת נסתרת (כמו src/lib/count.ts)
function countInstall() {
  if (installCounted || window.self !== window.top) return;
  installCounted = true;
  try {
    const f = document.createElement("iframe");
    f.referrerPolicy = "same-origin";
    f.src = "../count/install.html";
    f.title = "";
    f.tabIndex = -1;
    f.setAttribute("aria-hidden", "true");
    f.style.cssText = "position:fixed;bottom:0;left:0;width:1px;height:1px;border:0;opacity:0;pointer-events:none";
    document.body.appendChild(f);
  } catch { /* ignore */ }
}
addEventListener("appinstalled", () => { countInstall(); appInstalled = true; bip = null; dlSay(null, "NoamX הותקנה! האייקון מחכה לכם במסך הבית."); });
// עובד הרקע של האפליקציה, כדי שאחרי התקנה מכאן היא תיפתח גם בלי אינטרנט
try {
  if ("serviceWorker" in navigator && window.self === window.top)
    navigator.serviceWorker.register(new URL("../sw.js", location.href).href).catch(() => {});
} catch { /* ignore */ }
document.querySelectorAll(`[data-dl="${IS_IOS ? "ios" : IS_MOBILE ? "android" : "none"}"]`).forEach((b) => b.classList.add("me"));

// כניסה קופצת של הכפתורים כשהם נכנסים למסך
try {
  const dlIo = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("dl-in"); dlIo.unobserve(en.target); } }), { threshold: 0.3 });
  document.querySelectorAll(".dlw").forEach((w) => dlIo.observe(w));
} catch { document.querySelectorAll(".dlw").forEach((w) => w.classList.add("dl-in")); }

function dlSay(btn, text) {
  const boxes = btn ? [btn.closest(".dlw").querySelector(".dlmsg")] : document.querySelectorAll(".dlmsg");
  boxes.forEach((m) => { m.textContent = text; clearTimeout(m._t); m._t = setTimeout(() => { m.textContent = ""; }, 9000); });
}
function dlSteps(os, text) {
  drawInstall(os);
  const note = $("dl-manual");
  note._d = note._d || note.textContent;
  note.textContent = text;
  note.classList.add("on");
  clearTimeout(note._t);
  note._t = setTimeout(() => { note.textContent = note._d; note.classList.remove("on"); }, 15000);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  note.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}
document.addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-dl]");
  if (!btn) return;
  const os = btn.dataset.dl;
  btn.classList.remove("tap"); void btn.offsetWidth; btn.classList.add("tap");
  setTimeout(() => btn.classList.remove("tap"), 450);
  if (appInstalled) { dlSay(btn, "NoamX כבר פתוחה כאפליקציה במכשיר הזה."); return; }
  if (os === "android" && bip) {
    const ev = bip;
    bip = null;
    try {
      await ev.prompt();
      const r = await ev.userChoice;
      dlSay(btn, r.outcome === "accepted" ? "מתקינים את NoamX… בעוד רגע היא תופיע במסך הבית." : "ההתקנה בוטלה. אפשר להתקין גם ידנית, לפי הצעדים למטה.");
    } catch { dlSteps("android", "אפשר להתקין ידנית בשלושה צעדים:"); }
    return;
  }
  if (os === "ios") {
    dlSteps("ios", IS_IOS ? "באייפון מתקינים דרך Safari, בשלושה צעדים:" : "באייפון מתקינים דרך Safari. אלה הצעדים:");
    return;
  }
  if (!IS_MOBILE) { dlSteps("android", "פתחו את האתר בטלפון, או העתיקו את הקישור ושלחו אותו לעצמכם. אלה הצעדים באנדרואיד:"); return; }
  if (IS_IOS) { dlSteps("android", "זה אייפון, אז הצעדים לאייפון נמצאים בלשונית השנייה. אלה הצעדים באנדרואיד:"); return; }
  dlSteps("android", "הדפדפן הזה לא פתח חלון התקנה. אם NoamX כבר מותקנת, היא במסך הבית. אחרת, אלה הצעדים:");
});

$("copy").addEventListener("click", async () => {
  const label = $("copy").querySelector("span");
  try { await navigator.clipboard.writeText(APP); label.textContent = "הקישור הועתק"; sfx("sparkle"); }
  catch { label.textContent = APP; }
  setTimeout(() => { label.textContent = "העתקת הקישור"; }, 2500);
});

/* ===== שאלות לדוגמה ===== */
const QS = [
  { grade: "כיתה ז'", topic: "משוואות", q: "פתרו את המשוואה", eq: "2x + 6 = 14", opts: ["x = 4", "x = 10", "x = 3", "x = 8"], ok: 0, tip: "מה שעושים לאגף אחד, עושים גם לאגף השני.",
    why: "מחסרים 6 משני האגפים ומקבלים <span class='ltr'>2x = 8</span>. מחלקים ב-2 ומקבלים <span class='ltr'>x = 4</span>." },
  { grade: "כיתה ט'", topic: "כפל מקוצר", q: "פתחו את הסוגריים", eq: "(x + 3)² = ?", opts: ["x² + 9", "x² + 6x + 9", "x² + 3x + 9", "x² + 6x + 6"], ok: 1, tip: "ריבוע של סכום הוא לא סכום של ריבועים. יש כאן איבר אמצעי.",
    why: "לפי <span class='ltr'>(a + b)² = a² + 2ab + b²</span>, האיבר האמצעי הוא <span class='ltr'>2 · 3 · x = 6x</span>, ולכן <span class='ltr'>x² + 6x + 9</span>." },
  { grade: "כיתה י'", topic: "שיפוע ישר", q: "מה השיפוע של הישר שעובר בנקודות", eq: "(1, 2)  ,  (3, 8)", opts: ["2", "6", "3", "1/3"], ok: 2, tip: "שיפוע אומר בכמה y משתנה על כל צעד אחד ב-x.",
    why: "השיפוע הוא השינוי ב-y חלקי השינוי ב-x: <span class='ltr'>m = (8 − 2) / (3 − 1) = 6 / 2 = 3</span>." },
];
let qi = 0, xp = 120, done = false, streak = 0;
function drawQ() {
  const q = QS[qi];
  done = false;
  $("d-grade").textContent = q.grade;
  $("d-topic").textContent = q.topic;
  $("d-q").textContent = q.q;
  $("d-eq").textContent = q.eq;
  $("d-prog").style.width = `${((qi + 1) / QS.length) * 100}%`;
  $("d-opts").innerHTML = q.opts.map((o, i) => `<button class="opt" data-i="${i}"><span class="ltr">${o}</span></button>`).join("");
  $("d-tiptext").textContent = q.tip;
  $("d-tip").hidden = false;
  $("d-fb").className = "fb";
  $("d-fb").innerHTML = "";
  $("d-next").hidden = true;
}
$("d-opts").addEventListener("click", (e) => {
  const b = e.target.closest(".opt");
  if (!b || done) return;
  done = true;
  const q = QS[qi], i = +b.dataset.i, right = i === q.ok;
  const all = [...$("d-opts").children];
  all.forEach((x) => (x.disabled = true));
  all[q.ok].classList.add("ok");
  if (!right) b.classList.add("no");
  $("d-tip").hidden = true;
  if (right) {
    xp += 10; streak++;
    $("d-xp").textContent = xp; burst(b); sfx("success");
    const pill = $("d-xpp"); pill.classList.remove("bump"); void pill.offsetWidth; pill.classList.add("bump");
    const r = b.getBoundingClientRect(); confetti(r.left + r.width / 2, r.top + r.height / 2);
  } else {
    streak = 0; sfx("error");
    const sc = b.closest(".screen"); sc.classList.remove("shake"); void sc.offsetWidth; sc.classList.add("shake");
  }
  $("d-sn").textContent = streak;
  $("d-streak").classList.toggle("on", streak >= 2);
  $("d-fb").className = `fb on ${right ? "ok" : "no"}`;
  $("d-fb").innerHTML = right
    ? `<b>${streak >= 2 ? `רצף של ${streak}! ‎+10 נקודות 🔥` : "מעולה! ‎+10 נקודות"}</b>${q.why}`
    : `<b>כמעט. ככה פותרים:</b>${q.why}`;
  $("d-next").hidden = false;
  $("d-next").textContent = qi === QS.length - 1 ? "להתחלה" : "לשאלה הבאה";
});
$("d-next").addEventListener("click", () => { qi = (qi + 1) % QS.length; drawQ(); });
drawQ();


const RM = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("a11y-nomotion");

/* ===== רשת נוסחאות זוהרת ברקע ===== */
{
  const cv = $("net"), cx = cv.getContext("2d"), hero = cv.parentElement;
  const SYM = ["x", "y", "π", "√", "∑", "∫", "∞", "Δ", "θ", "%", "+", "=", "÷", "x²", "f(x)"];
  let W = 0, H = 0, P = [], on = false, vis = true, raf = 0, ptr = null;
  function size() {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    W = hero.clientWidth; H = hero.clientHeight;
    cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
    const n = Math.round(Math.min(60, Math.max(22, (W * H) / 15000)));
    P = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
      s: Math.random() < 0.5 ? SYM[(Math.random() * SYM.length) | 0] : null,
      r: Math.random() * 1.5 + 1,
    }));
  }
  function draw() {
    cx.clearRect(0, 0, W, H);
    const L = W < 600 ? 95 : 130, L2 = L * L;
    for (const p of P) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < -20) p.x = W + 20; if (p.x > W + 20) p.x = -20;
      if (p.y < -20) p.y = H + 20; if (p.y > H + 20) p.y = -20;
    }
    cx.lineWidth = 1;
    for (let i = 0; i < P.length; i++) {
      const a = P[i];
      for (let j = i + 1; j < P.length; j++) {
        const b = P[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
        if (d2 < L2) {
          cx.strokeStyle = `rgba(0,229,255,${(1 - Math.sqrt(d2) / L) * 0.32})`;
          cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.stroke();
        }
      }
      if (ptr) {
        const dx = a.x - ptr.x, dy = a.y - ptr.y, d2 = dx * dx + dy * dy;
        if (d2 < 160 * 160) {
          cx.strokeStyle = `rgba(255,215,0,${(1 - Math.sqrt(d2) / 160) * 0.55})`;
          cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(ptr.x, ptr.y); cx.stroke();
        }
      }
    }
    cx.textAlign = "center"; cx.textBaseline = "middle";
    cx.font = '700 15px Heebo, sans-serif';
    for (const p of P) {
      if (p.s) { cx.fillStyle = "rgba(0,229,255,0.5)"; cx.fillText(p.s, p.x, p.y); }
      else { cx.fillStyle = "rgba(0,229,255,0.7)"; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.283); cx.fill(); }
    }
  }
  function loop() { draw(); raf = on && vis ? requestAnimationFrame(loop) : 0; }
  function start() { if (!RM && on && vis && !raf) raf = requestAnimationFrame(loop); }
  size(); draw();
  new ResizeObserver(() => { size(); draw(); }).observe(hero);
  new IntersectionObserver((es) => { on = es[0].isIntersecting; start(); }).observe(hero);
  document.addEventListener("visibilitychange", () => { vis = !document.hidden; start(); });
  hero.addEventListener("pointermove", (e) => { const r = hero.getBoundingClientRect(); ptr = { x: e.clientX - r.left, y: e.clientY - r.top }; });
  hero.addEventListener("pointerleave", () => { ptr = null; });
}

/* ===== טקסט שמתפענח ===== */
const HEB = "אבגדהוזחטיכלמנסעפצקרשת";
function scramble(el) {
  if (RM || el.dataset.done) return;
  el.dataset.done = 1;
  const t = el.textContent;
  let f = 0;
  const tick = () => {
    let out = "";
    for (let i = 0; i < t.length; i++) out += t[i] === " " || f > i * 1.6 + 5 ? t[i] : HEB[(Math.random() * HEB.length) | 0];
    el.textContent = out;
    if (f++ < t.length * 1.6 + 6) setTimeout(tick, 40); else el.textContent = t;
  };
  tick();
}
document.querySelectorAll("[data-scr]").forEach((el, i) => setTimeout(() => scramble(el), 150 + i * 350));

/* ===== הופעה בגלילה ===== */
const rvEls = document.querySelectorAll("section:not(.hero) .h2, section:not(.hero) .sub, #feat .card, .step, .chips, .install, .faq details, .final .cta");
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  e.target.classList.add("in");
  if (e.target.classList.contains("h2") && !e.target.children.length) scramble(e.target);
  io.unobserve(e.target);
}), { rootMargin: "0px 0px -8% 0px" });
rvEls.forEach((el) => {
  el.classList.add("rv");
  const sib = [...el.parentElement.children].indexOf(el);
  el.style.transitionDelay = `${(sib % 4) * 70}ms`;
  io.observe(el);
});

/* ===== מסגרת זוהרת שעוקבת אחרי האצבע ===== */
document.addEventListener("pointermove", (e) => {
  const c = e.target.closest && e.target.closest(".fx");
  if (!c) return;
  const r = c.getBoundingClientRect();
  c.style.setProperty("--mx", `${e.clientX - r.left}px`);
  c.style.setProperty("--my", `${e.clientY - r.top}px`);
}, { passive: true });

/* ===== סרגל נוסחאות רץ ===== */
const FORM = ["y = mx + b", "a² + b² = c²", "(a + b)² = a² + 2ab + b²", "sin²α + cos²α = 1", "aₙ = a₁ + (n − 1)d", "x = (−b ± √(b² − 4ac)) / 2a", "S = πr²", "m = (y₂ − y₁) / (x₂ − x₁)", "tan α = sin α / cos α", "V = a · b · c"];
const line = FORM.map((f) => `${f}<i>◆</i>`).join("");
$("tk").innerHTML = `<span>${line}</span><span>${line}</span>`;

/* ===== פיצוץ קטן בתשובה נכונה ===== */
function burst(btn) {
  if (RM) return;
  const scr = btn.closest(".screen"), r = scr.getBoundingClientRect(), b = btn.getBoundingClientRect();
  const x0 = b.left - r.left + b.width / 2, y0 = b.top - r.top + b.height / 2;
  ["+10", "✓", "x", "π", "√", "∑", "+10", "✓", "=", "Δ"].forEach((t, i) => {
    const s = document.createElement("span");
    s.className = "burst"; s.textContent = t;
    const ang = (i / 10) * 6.283, dist = 60 + Math.random() * 40;
    s.style.left = `${x0}px`; s.style.top = `${y0}px`;
    s.style.setProperty("--dx", `${Math.cos(ang) * dist}px`);
    s.style.setProperty("--dy", `${Math.sin(ang) * dist}px`);
    scr.appendChild(s);
    setTimeout(() => s.remove(), 950);
  });
}

/* ===== סרטונים: העוזר עף ומסביר ===== */
{
  const L = (t) => `<span class="ltr">${t}</span>`;
  const top = (pill) => `<div class="m-top"><span class="logo"><b>Noam</b><i class="x">X</i></span><span class="m-pill">${pill}</span></div>`;
  const SCR = {
    stage: () => `${top("ברוכים הבאים")}<p class="m-h">איפה לומדים?</p>
      <div class="m-card" data-k="se"><span class="em">🎒</span><span>בית ספר יסודי<small>כיתות א' עד ו'</small></span></div>
      <div class="m-card" data-k="sm"><span class="em">📚</span><span>חטיבת ביניים<small>כיתות ז', ח', ט'</small></span></div>
      <div class="m-card" data-k="sh"><span class="em">🎓</span><span>תיכון<small>כיתות י' עד י"ב, הכנה לבגרות</small></span></div>`,
    grade: () => `${top("חטיבת ביניים")}<p class="m-h">באיזו כיתה?</p>
      <div class="m-row"><span class="m-chip" data-k="g7">ז'</span><span class="m-chip" data-k="g8">ח'</span><span class="m-chip" data-k="g9">ט'</span></div>
      <p class="m-h" style="margin-top:.4em">איזו הקבצה?</p>
      <div class="m-row"><span class="m-chip" data-k="la">א'</span><span class="m-chip" data-k="lb">ב'</span><span class="m-chip" data-k="lc">ג'</span></div>
      <div class="m-btn" data-k="go" style="margin-top:auto">המשך</div>`,
    diag: () => `${top("אבחון 1/3")}<div class="m-bar"><i style="width:33%"></i></div>
      <p class="m-s">שאלה ראשונה, כדי לדעת מאיפה להתחיל</p>
      <div class="m-eq">3x = 21</div>
      <div class="m-opts"><span class="m-opt">x = 18</span><span class="m-opt" data-k="d1">x = 7</span><span class="m-opt">x = 24</span><span class="m-opt">x = 3</span></div>`,
    q: () => `${top("כיתה ז'")}<div class="m-bar"><i style="width:40%"></i></div>
      <p class="m-s">משוואות</p><p class="m-h">פתרו את המשוואה</p>
      <div class="m-eq">2x + 6 = 14</div>
      <div class="m-opts"><span class="m-opt" data-k="o0">x = 4</span><span class="m-opt" data-k="o1">x = 10</span><span class="m-opt" data-k="o2">x = 3</span><span class="m-opt" data-k="o3">x = 8</span></div>`,
    wrong: () => `${top("הסבר")}<p class="m-h">למה זה לא נכון?</p>
      <div class="m-card no2" style="font-size:.95em">בחרת ${L("x = 10")}, אבל ${L("2 · 10 + 6 = 26")}</div>
      <div class="m-step" data-k="s1"><b>1.</b> מחסרים 6 משני האגפים: ${L("2x = 8")}</div>
      <div class="m-step" data-k="s2"><b>2.</b> מחלקים ב-2: ${L("x = 4")}</div>
      <div class="m-step" data-k="s3"><b>3.</b> בודקים: ${L("2 · 4 + 6 = 14")} ✓</div>
      <div class="m-btn gh" data-k="spk" style="margin-top:auto">🔊 הקראת ההסבר</div>`,
    coach: () => `${top("העוזר שלך")}<p class="m-h">איך תרצה שאסביר?</p>
      <div class="m-card" data-k="c1">💡 תסביר לי פשוט</div>
      <div class="m-card" data-k="c2">🪜 תן לי שלב אחרי שלב</div>
      <div class="m-card" data-k="c3">⚠️ איפה כולם טועים פה?</div>`,
    games: () => `${top("משחקים")}<p class="m-h">אזור המשחקים 🎮</p><p class="m-s">לומדים בלי לשים לב</p>
      <div class="m-card" data-k="g1"><span class="em">⚔️</span><span>זירת דו-קרב · 60 שניות<small>תחרות מהירה מול בוט חכם</small></span></div>
      <div class="m-card" data-k="g2"><span class="em">🔍</span><span>מצאו את הטעות<small>פתרון עם טעות אחת נסתרת</small></span></div>`,
    duel: () => `${top("זירת דו-קרב")}<div class="m-bar t"><i data-k="tb" style="width:100%"></i></div>
      <div class="m-score"><span><b data-k="me">3</b>אני</span>:<span><b>2</b>בוט Δ</span></div>
      <div class="m-eq">7 · 8 = ?</div>
      <div class="m-opts"><span class="m-opt">54</span><span class="m-opt" data-k="d56">56</span><span class="m-opt">48</span><span class="m-opt">64</span></div>`,
    goal: () => `${top("הבית")}
      <div class="m-card" data-k="cd" style="display:block;border-color:rgb(255 215 0/.45)"><small style="color:var(--gold);font-weight:800">🎯 המסלול שלי ל-100</small><span style="font-size:1.25em;font-weight:900">נשארו <span style="color:var(--gold)">12</span> ימים למבחן</span>
        <small style="margin-top:.5em">מוכנות למבחן</small><div class="m-bar g"><i data-k="rd" style="width:35%"></i></div></div>
      <div class="m-card" data-k="task" style="display:block"><span>⚡ המשימה של היום</span><small>8 תרגילים במשוואות, ובוחן פתע בסוף</small><div class="m-bar" style="margin-top:.4em"><i data-k="tp" style="width:12%"></i></div></div>`,
  };
  /* b: [left%, top%, מצב רוח]; act: [זמן, פעולה, מפתח, ערך] */
  const CLIPS = [
    { t: "היכרות", d: "בוחרים כיתה ורמה ומתחילים", steps: [
      { scr: "stage", b: [-30, 40, "happy"], d: 600 },
      { b: [6, 28, "happy"], d: 3200, say: "היי! כאן NoamX. בואו נכיר את האפליקציה." },
      { b: [4, 18, "idle"], hl: "sm", d: 3800, say: "קודם בוחרים איפה לומדים: יסודי, חטיבה או תיכון.", act: [[2600, "tap", "sm", "sel"]] },
      { scr: "grade", b: [5, 40, "idle"], hl: "g8", d: 4400, say: "אחר כך בוחרים כיתה והקבצה. בתיכון בוחרים 3, 4 או 5 יחידות.", act: [[1500, "tap", "g8", "sel"], [3000, "tap", "la", "sel"]] },
      { scr: "diag", b: [6, 50, "think"], hl: "d1", d: 3800, say: "שלוש שאלות קצרות, ואדע מאיפה להתחיל.", act: [[2600, "tap", "d1", "ok2"]] },
      { b: [8, 30, "party"], d: 2600, say: "וזהו, יוצאים לדרך!" },
    ]},
    { t: "טעות? אין בעיה", d: "הסבר לכל טעות, שלב אחרי שלב", steps: [
      { scr: "q", b: [-30, 50, "idle"], d: 500 },
      { b: [5, 48, "idle"], hl: "o1", d: 3400, say: `פותרים תרגיל. נניח שבחרתם ${L("x = 10")}.`, speak: "פותרים תרגיל. נניח שבחרתם איקס שווה עשר.", act: [[2200, "tap", "o1", "no2"], [2700, "add", "o0", "ok2"]] },
      { scr: "wrong", b: [4, 30, "think"], d: 5200, say: "אין בעיה. אראה לכם למה זה לא נכון, שלב אחרי שלב.", act: [[1200, "add", "s1", "on"], [2600, "add", "s2", "on"], [4000, "add", "s3", "on"]] },
      { b: [5, 56, "happy"], hl: "spk", d: 3400, say: "ואפשר גם לשמוע את ההסבר בקול, בעברית.", act: [[2200, "tap", "spk", "sel"]] },
      { scr: "coach", b: [6, 52, "happy"], hl: "c1", d: 3800, say: "וכשמשהו לא ברור, פותחים אותי ומבקשים הסבר בדרך אחרת." },
    ]},
    { t: "משחקים", d: "דו-קרב מול בוט ו״מצאו את הטעות״", steps: [
      { scr: "games", b: [-30, 30, "happy"], d: 500 },
      { b: [5, 36, "happy"], hl: "g1", d: 3200, say: "רוצים אתגר? יש אזור משחקים.", act: [[2200, "tap", "g1", "sel"]] },
      { scr: "duel", b: [4, 46, "think"], hl: "d56", d: 4600, say: "בזירת הדו-קרב יש 60 שניות מול בוט. מי פותר יותר?", act: [[300, "bar", "tb", 15], [3000, "tap", "d56", "ok2"], [3200, "text", "me", "4"]] },
      { scr: "games", b: [6, 52, "happy"], hl: "g2", d: 4000, say: "ובמשחק ״מצאו את הטעות״ מחפשים טעות נסתרת בפתרון ומקבלים בונוס." },
    ]},
    { t: "מסלול למבחן", d: "ספירה לאחור ומשימה יומית", steps: [
      { scr: "goal", b: [-30, 20, "idle"], d: 500 },
      { b: [5, 20, "idle"], hl: "cd", d: 3400, say: "יש מבחן בקרוב? מגדירים את התאריך." },
      { b: [4, 34, "happy"], hl: "rd", d: 3600, say: "ככל שמתרגלים, מד המוכנות עולה.", act: [[600, "bar", "rd", 72]] },
      { b: [5, 52, "happy"], hl: "task", d: 3800, say: "וכל יום מחכה משימה קצרה, שבנויה בדיוק בשבילכם.", act: [[800, "bar", "tp", 62]] },
      { b: [8, 34, "party"], d: 2800, say: "מוכנים? פותחים את NoamX ומתחילים!" },
    ]},
  ];
  CLIPS.forEach((c) => (c.len = c.steps.reduce((a, s) => a + s.d, 0)));

  const st = $("stage"), scr = $("pmscr"), bud = $("bud"), ptr = $("ptr"), cap = $("cap"), rip = $("rip");
  let ci = 0, si = -1, el = 0, done = 0, playing = false, last = 0, raf = 0, acts = 0, sound = false, talking = false, started = false;
  const k = (key) => scr.querySelector(`[data-k="${key}"]`);
  const icon = (b, n) => { b.innerHTML = `<i data-lucide="${n}"></i>`; if (window.nxIcons) nxIcons(); };

  $("clips").innerHTML = CLIPS.map((c, i) => `<button class="clip" role="tab" data-c="${i}" aria-selected="${i === 0}"><span class="cn"><i data-lucide="play"></i></span><span>${c.t}<small>${c.d} · ${Math.round(c.len / 1000)} שניות</small></span></button>`).join("");

  let hv = null;
  function speak(text) {
    if (!sound || !("speechSynthesis" in window)) return;
    const v = hv || speechSynthesis.getVoices().find((x) => /^(he|iw)([-_]|$)/i.test(x.lang));
    if (!v) { $("vnote").textContent = "אין במכשיר הזה קול בעברית, ולכן ההסבר מוצג בכתוביות."; return; }
    hv = v;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.voice = v; u.lang = v.lang || "he-IL"; u.rate = 1.05;
      u.onend = u.onerror = () => { talking = false; };
      talking = true;
      speechSynthesis.speak(u);
    } catch { talking = false; }
  }
  function enter(i) {
    const s = CLIPS[ci].steps[i];
    si = i; el = 0; acts = 0;
    if (s.scr) scr.innerHTML = `<div class="sc">${SCR[s.scr]()}</div>`;
    if (s.b) {
      const moved = bud.style.left !== `${s.b[0]}%` || bud.style.top !== `${s.b[1]}%`;
      bud.style.left = `${s.b[0]}%`; bud.style.top = `${s.b[1]}%`; bud.dataset.m = s.b[2];
      if (moved && playing) sfx("whoosh");
      if (s.b[2] === "party" && playing) sfx("win");
    }
    scr.querySelectorAll(".hl").forEach((x) => x.classList.remove("hl"));
    if (s.hl && k(s.hl)) k(s.hl).classList.add("hl");
    bud.classList.toggle("pt", !!s.hl);
    if (s.say) { cap.innerHTML = s.say; speak(s.speak || s.say.replace(/<[^>]+>/g, "")); }
    else if (i === 0) cap.innerHTML = "";
  }
  function doAct([, type, key, val]) {
    const e = k(key);
    if (!e) return;
    if (type === "tap") {
      const r = st.getBoundingClientRect(), b = e.getBoundingClientRect();
      rip.style.left = `${b.left - r.left + b.width / 2}px`; rip.style.top = `${b.top - r.top + b.height / 2}px`;
      rip.classList.remove("go"); void rip.offsetWidth; rip.classList.add("go");
      if (val) e.classList.add(val);
      sfx(val === "ok2" ? "success" : val === "no2" ? "error" : "tick");
    } else if (type === "add") e.classList.add(val);
    else if (type === "bar") e.style.width = `${val}%`;
    else if (type === "text") e.textContent = val;
  }
  function aim() {
    const s = CLIPS[ci].steps[si];
    const t = s && s.hl && k(s.hl);
    if (!t) return;
    const pr = ptr.getBoundingClientRect(), tr = t.getBoundingClientRect();
    const dx = tr.left + Math.min(tr.width * 0.15, 20) - pr.left, dy = tr.top + tr.height / 2 - pr.top;
    ptr.style.setProperty("--len", `${Math.max(0, Math.hypot(dx, dy) - 4)}px`);
    ptr.style.setProperty("--ang", `${Math.atan2(dy, dx)}rad`);
  }
  function tick(now) {
    const dt = Math.min(100, now - last); last = now;
    const s = CLIPS[ci].steps[si];
    el += dt;
    while (s.act && acts < s.act.length && el >= s.act[acts][0]) doAct(s.act[acts++]);
    aim();
    const total = done + Math.min(el, s.d);
    $("v-prog").style.width = `${(total / CLIPS[ci].len) * 100}%`;
    if (el >= s.d && !talking) {
      done += s.d;
      if (si + 1 < CLIPS[ci].steps.length) enter(si + 1);
      else return finish();
    }
    raf = requestAnimationFrame(tick);
  }
  function play() {
    if (playing) return;
    if (si < 0) { done = 0; enter(0); }
    started = true; playing = true; last = performance.now();
    st.classList.remove("paused"); $("bigplay").hidden = true; $("endcard").hidden = true;
    icon($("v-play"), "pause"); $("v-play").setAttribute("aria-label", "השהיה");
    raf = requestAnimationFrame(tick);
  }
  function pause() {
    playing = false; cancelAnimationFrame(raf);
    st.classList.add("paused");
    if (talking) { try { speechSynthesis.cancel(); } catch {} talking = false; }
    icon($("v-play"), "play"); $("v-play").setAttribute("aria-label", "הפעלה");
  }
  function load(i, auto) {
    pause(); ci = i; si = -1; done = 0;
    $("v-prog").style.width = "0";
    $("clips").querySelectorAll(".clip").forEach((b) => b.setAttribute("aria-selected", +b.dataset.c === i));
    enter(0); el = 0;
    if (auto) play();
  }
  function finish() {
    playing = false; bud.classList.remove("pt");
    if (ci + 1 < CLIPS.length) { setTimeout(() => load(ci + 1, true), 900); return; }
    $("endcard").hidden = false;
    icon($("v-play"), "play"); $("v-play").setAttribute("aria-label", "הפעלה"); si = -1;
  }
  $("clips").addEventListener("click", (e) => {
    const b = e.target.closest(".clip");
    if (!b) return;
    load(+b.dataset.c, true);
    const r = st.getBoundingClientRect();
    if (r.top < 0 || r.bottom > innerHeight) st.scrollIntoView({ behavior: RM ? "auto" : "smooth", block: "center" });
  });
  $("bigplay").addEventListener("click", play);
  bud.addEventListener("click", () => {
    const m = bud.dataset.m;
    bud.dataset.m = "party"; bud.classList.remove("spin"); void bud.offsetWidth; bud.classList.add("spin");
    sfx("boing");
    const r = bud.getBoundingClientRect(); sparks(r.left + r.width / 2, r.top + r.height / 3, ["✨", "+1", "★", "x"]);
    setTimeout(() => { if (bud.dataset.m === "party") bud.dataset.m = m; }, 1200);
  });
  $("v-play").addEventListener("click", () => (playing ? pause() : play()));
  $("v-replay").addEventListener("click", () => load(ci, true));
  $("v-again").addEventListener("click", () => load(0, true));
  $("v-snd").addEventListener("click", () => {
    sound = !sound;
    $("v-snd").setAttribute("aria-pressed", sound);
    icon($("v-snd"), sound ? "volume-2" : "volume-x");
    if (sound && "speechSynthesis" in window) { speechSynthesis.getVoices(); const s = si >= 0 && CLIPS[ci].steps[si]; if (playing && s && s.say) speak(s.speak || s.say.replace(/<[^>]+>/g, "")); }
    if (!sound && talking) { try { speechSynthesis.cancel(); } catch {} talking = false; }
    if (sound && !("speechSynthesis" in window)) $("vnote").textContent = "הדפדפן הזה לא תומך בהקראה, ולכן ההסבר מוצג בכתוביות.";
  });
  if ("speechSynthesis" in window) { try { speechSynthesis.getVoices(); speechSynthesis.addEventListener?.("voiceschanged", () => speechSynthesis.getVoices()); } catch {} }
  load(0, false);
  cap.innerHTML = "לחצו על הפעלה, והעוזר של NoamX יראה לכם את האפליקציה.";
  let resume = false;
  new IntersectionObserver((es) => {
    const vis = es[0].isIntersecting;
    if (vis && ((!started && !RM) || resume)) { resume = false; if (si < 0 && started) load(ci, true); else play(); }
    else if (!vis && playing) { pause(); resume = true; }
  }, { threshold: 0.45 }).observe(st);
}

muteUI();
if (window.nxIcons) nxIcons();
}
