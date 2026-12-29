/* NoamX – פאנל המורה. בלי שרת ובלי חשבון.
 * התלמיד שולח קישור (‎#r=…‎) שכל הנתונים שלו בתוך הכתובת, אחרי הסימן #. החלק הזה לא נשלח לאף שרת.
 * הפאנל קורא את הקישור, מוחק אותו מהכתובת, ושומר את התלמיד רק ב-localStorage של הדפדפן הזה.
 * סיכום כיתה (‎#k=…‎) הוא מספרים של כיתה שלמה, בלי ילדים, לתחרות בין מורים.
 * מבנה הקישור של התלמיד: src/lib/teacherLink.ts באפליקציה. כל שדה נבדק כאן כקלט זר. */
(() => {
"use strict";
const KEY = "noamx-teacher-panel";
const SITE = "https://noam-x.com/";
const PANEL = SITE + "teacher/";
const $ = (i) => document.getElementById(i), app = $("app");
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
const bdi = (t) => `<bdi>${esc(t)}</bdi>`;
const pct = (c, k) => (k ? Math.round((c / k) * 100) : null);
const ps = (v) => (v == null ? "–" : v + "%");
const cnt = (n, one, many) => (n === 1 ? one : n + " " + many);
const LET = ["", "א'", "ב'", "ג'", "ד'", "ה'", "ו'", "ז'", "ח'", "ט'", "י'", 'י"א', 'י"ב'];
const GRP = { 5: "הקבצה א'", 4: "הקבצה ב'", 3: "הקבצה ג'" }, UNITS = { 5: "5 יח\"ל", 4: "4 יח\"ל", 3: "3 יח\"ל" };
const lvlName = (g, l) => (g >= 10 ? UNITS[l] : g >= 7 ? GRP[l] : "");
const gradeName = (g, l) => `כיתה ${LET[g]}${lvlName(g, l) ? " · " + lvlName(g, l) : ""}`;
const RANKS = [[0, "צעדים ראשונים"], [200, "סקרנות מספרים"], [600, "כוח פתרון"], [1200, "ציד X"], [2200, "שיא משוואות"], [3600, "מאסטר"], [5500, "אגדת X"]];
const DAYS = 28;

/* ---------- תאריכים ---------- */
const todayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const dk = /^\d{4}-\d{2}-\d{2}$/;
const between = (a, b) => { const [y1, m1, d1] = a.split("-").map(Number), [y2, m2, d2] = b.split("-").map(Number); return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 864e5); };
const T0 = () => todayKey();
const ago = (d) => (d < 0 ? "עוד לא" : d === 0 ? "היום" : d === 1 ? "אתמול" : d === 2 ? "לפני יומיים" : `לפני ${d} ימים`);
const dateHe = (k) => { const [y, m, d] = k.split("-"); return `${+d}.${+m}`; };

/* ---------- מצב, נשמר רק בדפדפן הזה ---------- */
let S = { classes: [], kids: {}, others: [], cur: null, created: T0() };
const V = { range: 7, sort: "help", q: "", order: "need", all: false, pending: null, bad: null };
function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || "null");
    if (d && Array.isArray(d.classes)) S = { classes: d.classes, kids: d.kids || {}, others: Array.isArray(d.others) ? d.others : [], cur: d.cur || null, created: d.created || T0() };
  } catch { /* פגום או חסום: מתחילים ריק */ }
}
let saveFailed = false;
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); saveFailed = false; } catch { saveFailed = true; }
}

/* ---------- מפת הנושאים ---------- */
let CAT = { w: {}, t: {}, c: {} };
const worldsOf = (c) => (CAT.c[`${c.g}-${c.lvl}`] || []);
const noCat = () => !Object.keys(CAT.t).length;
const tName = (id) => (CAT.t[id] ? CAT.t[id][0] : id);
const wName = (id) => (CAT.w[id] ? CAT.w[id][0] : id);

/* ---------- קריאת קישור ---------- */
function check(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193); return (h >>> 0).toString(36).padStart(7, "0"); }
function fromB64(s) { const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/")); return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))); }
function toB64(s) { let bin = ""; for (const b of new TextEncoder().encode(s)) bin += String.fromCharCode(b); return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
function unpack(raw) {
  raw = decodeURIComponent(raw).replace(/[^A-Za-z0-9_.-]/g, "");
  const dot = raw.lastIndexOf(".");
  if (dot < 1) return null;
  const body = raw.slice(0, dot);
  if (body.length > 20000 || check(body) !== raw.slice(dot + 1)) return null;
  try { return JSON.parse(fromB64(body)); } catch { return null; }
}
const int = (v, lo, hi) => (Number.isInteger(v) && v >= lo && v <= hi ? v : null);
const color = (v, d) => (typeof v === "string" && /^#[0-9a-fA-F]{3,8}$/.test(v) ? v : d);
const cleanText = (v, n) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, "").trim().slice(0, n) : "");
/** קישור של תלמיד אחרי בדיקה. כל דבר לא צפוי נזרק */
function readReport(p) {
  if (!p || p.v !== 1 || typeof p.c !== "string" || !/^[0-9]{4,6}$/.test(p.c) || typeof p.i !== "string" || !/^[a-z0-9]{6,12}$/.test(p.i) || !dk.test(p.d || "")) return null;
  const n = cleanText(p.n, 20) || "בלי כינוי", g = int(p.g, 1, 12), l = [3, 4, 5].includes(p.l) ? p.l : null;
  if (!g || !l || between(p.d, T0()) < -2) return null;
  const a = Array.isArray(p.a) ? p.a : [];
  const log = {};
  if (Array.isArray(p.L)) for (const x of p.L.slice(0, DAYS)) {
    if (!Array.isArray(x)) continue;
    const d = int(x[0], 0, DAYS - 1), k = int(x[1], 1, 5000), c = int(x[2], 0, 5000);
    if (d === null || k === null || c === null) continue;
    const t = new Date(p.d + "T12:00:00"); t.setDate(t.getDate() - d);
    log[todayKey(t)] = [k, Math.min(c, k)];
  }
  const tp = {};
  if (Array.isArray(p.T)) for (const x of p.T.slice(0, 120)) {
    if (!Array.isArray(x) || typeof x[0] !== "string" || !(CAT.t[x[0]] || (noCat() && /^[A-Za-z0-9_-]{1,40}$/.test(x[0])))) continue;
    const k = int(x[1], 1, 1e6), c = int(x[2], 0, 1e6), ag = int(x[3], 0, 999);
    if (k === null || c === null) continue;
    tp[x[0]] = [k, Math.min(c, k), ag ?? 999];
  }
  const ex = {};
  if (Array.isArray(p.E)) for (const x of p.E.slice(0, 40)) if (Array.isArray(x) && typeof x[0] === "string" && (CAT.w[x[0]] || (noCat() && /^[A-Za-z0-9_-]{1,40}$/.test(x[0]))) && int(x[1], 0, 100) !== null) ex[x[0]] = x[1];
  return { i: p.i, code: p.c, n, a: [color(a[0], "#F2C9A0"), int(a[1], 0, 4) ?? 0, color(a[2], "#2B1B12"), color(a[3], "#00E5FF")], g, l, d: p.d, xp: int(p.x, 0, 1e8) ?? 0, st: int(p.s, 0, 10000) ?? 0, log, tp, ex, got: T0() };
}
function readSummary(p) {
  if (!p || p.v !== 1 || typeof p.k !== "string" || !/^[a-z0-9]{6,14}$/.test(p.k) || !dk.test(p.d || "")) return null;
  const g = int(p.g, 1, 12), m = int(p.m, 1, 500);
  if (!g || !m) return null;
  return { k: p.k, n: cleanText(p.n, 30) || "כיתה", g, l: [3, 4, 5].includes(p.l) ? p.l : 4, t: cleanText(p.t, 30), d: p.d, m, a: Math.min(int(p.a, 0, 500) ?? 0, m), C: int(p.C, 0, 1e6) ?? 0, P: int(p.P, 0, 1e6) ?? 0, got: T0() };
}

/* ---------- חישובים על תלמיד ---------- */
const kidsOf = (c) => (S.kids[c.id] || []);
const cur = () => S.classes.find((c) => c.id === S.cur) || S.classes[0] || null;
const offOf = (key) => between(key, T0()); // כמה ימים עברו
function sum(s, R, from = 0) {
  let k = 0, c = 0, a = 0;
  for (const [key, [kk, cc]] of Object.entries(s.log)) { const d = offOf(key); if (d >= from && d < from + R) { k += kk; c += cc; a++; } }
  return { k, c, a, p: pct(c, k) };
}
/** ימים מאז התרגול האחרון שהגיע בקישור. ‎-1‎: עוד בלי תרגול */
function lastDay(s) {
  const ds = Object.keys(s.log).map(offOf);
  if (ds.length) return Math.min(...ds);
  const t = Object.values(s.tp).map((x) => x[2]).filter((x) => x < 999);
  if (t.length) return Math.min(...t) + offOf(s.d);
  return Object.keys(s.tp).length || s.xp > 120 ? 99 : -1;
}
function flag(s) {
  const l = lastDay(s), w = sum(s, 7);
  if (l < 0) return ["new", "הצטרף, ועוד בלי תרגול"];
  if (l >= 7) return ["quiet", l >= 99 ? "בלי תרגול בחודש האחרון" : `בלי תרגול כבר ${l} ימים`];
  if (w.k >= 8 && w.p < 60) return ["low", `${w.p}% הצלחה ב-7 הימים האחרונים`];
  return ["ok", "תרגול אחרון: " + ago(l)];
}
const lev = (z) => (!z || z[0] < 4 ? 3 : z[1] / z[0] < 0.6 ? 0 : z[1] / z[0] < 0.85 ? 1 : 2);
const LV = ["מתקשים", "בדרך", "שולטים", "עוד לא תרגלו מספיק"];
const weak = (s) => Object.entries(s.tp).filter(([, z]) => z[0] >= 4).sort((a, b) => a[1][1] / a[1][0] - b[1][1] / b[1][0])[0];
const rankOf = (x) => RANKS.filter((r) => x >= r[0]).pop()[1];

/* ---------- דמויות: אותו ציור כמו בהדמיה, בצבעים ובשיער שהתלמיד בחר באפליקציה ---------- */
const P = { people: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M17 4a4 4 0 0 1 0 8M22 21c0-3-1-5-4-6"/>', topics: '<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>', link: '<path d="M12 7v10M7 12h10"/><circle cx="12" cy="12" r="10"/>', ok: '<path d="M4 12l5 5L20 6"/>', no: '<path d="M5 5l14 14M19 5L5 19"/>',
  hand: '<path d="M7 12V6a1.5 1.5 0 0 1 3 0v5V4a1.5 1.5 0 0 1 3 0v7V5a1.5 1.5 0 0 1 3 0v7V8a1.5 1.5 0 0 1 3 0v6c0 4-3 7-7 7-3 0-5-1-6.5-4L3.5 14a1.5 1.5 0 0 1 2.5-1.5L7 14"/>', moon: '<path d="M20 14A8.5 8.5 0 1 1 10 4a7 7 0 0 0 10 10z"/>', spark: '<path d="M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z"/>',
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>', heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/><path d="M8 12h2l1-2 2 4 1-2h2"/>', share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>', trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>', book: '<path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-6a3 3 0 0 0-3 3"/>' };
const ic = (n) => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;
const HAIR = [(c) => `<path d="M24 42Q23 13 50 13Q77 13 76 42Q70 27 58 28Q50 22 42 29Q30 27 24 42Z" fill="${c}"/>`,
  (c) => `<g fill="${c}">${[28, 36, 44, 52, 60, 68, 73].map((x, i) => `<circle cx="${x}" cy="${i % 2 ? 25 : 21}" r="8.5"/>`).join("")}<circle cx="25" cy="34" r="7"/><circle cx="75" cy="34" r="7"/></g>`,
  (c) => `<path d="M25 42Q29 17 50 17Q71 17 75 42Q63 28 50 30Q37 28 25 42Z" fill="${c}"/>`,
  (c) => `<path d="M26 36Q28 15 50 15Q72 15 74 36Q60 26 50 26Q40 26 26 36Z" fill="${c}"/><path d="M34 19l4-9 5 7 5-10 5 10 6-7 3 9z" fill="${c}"/>`,
  (c) => `<g fill="${c}"><circle cx="50" cy="9" r="9"/><path d="M25 42Q24 15 50 15Q76 15 75 42Q62 28 50 28Q38 28 25 42Z"/></g>`];
const EY = "#1b1b2b", ln = (d, c, w) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
function body(s, m, crown) {
  const [sk, hs, hc, sh] = s.a, q = m === "quiet", lo = m === "low";
  const arm = lo ? `<g class="arm">${ln("M74 106Q90 92 88 60", sh, 15)}${ln("M88 58L87 40", sk, 11)}<circle cx="87" cy="33" r="8" fill="${sk}"/>${ln("M82 29L80 21", sk, 4)}${ln("M87 27V17", sk, 4)}${ln("M92 29L95 21", sk, 4)}</g>` : "";
  const eyes = q ? ln("M36 47q5 4 10 0", EY, 2.4) + ln("M54 47q5 4 10 0", EY, 2.4) : `<g fill="${EY}"><ellipse cx="41" cy="46" rx="3.3" ry="4"/><ellipse cx="59" cy="46" rx="3.3" ry="4"/></g><g fill="#fff"><circle cx="42.3" cy="44.5" r="1.2"/><circle cx="60.3" cy="44.5" r="1.2"/></g>`;
  const brow = lo ? ln("M35 39l9-3", hc, 2.2) + ln("M65 39l-9-3", hc, 2.2) : q ? "" : ln("M36 38q5-3 9-1", hc, 2.2) + ln("M64 38q-5-3-9-1", hc, 2.2);
  const mouth = q ? `<ellipse cx="50" cy="59" rx="3" ry="2.5" fill="#7a1f2b"/>` : lo ? ln("M44 60q6-3 12 0", "#7a1f2b", 2.4) : m === "good" ? `<path d="M40 56Q50 70 60 56Z" fill="#7a1f2b"/><path d="M42.5 57h15l-1 2h-13z" fill="#fff"/>` : ln("M42 58Q50 65 58 58", "#7a1f2b", 2.4);
  return `${hs === 2 ? `<path d="M22 44Q22 13 50 13Q78 13 78 44L81 84Q70 78 68 52H32Q30 78 19 84Z" fill="${hc}"/>` : ""}${arm}<path d="M16 122Q15 78 50 75Q85 78 84 122Z" fill="${sh}"/><path d="M60 76Q86 80 84 122H70Q74 92 60 76Z" fill="#000" opacity=".16"/><path d="M40 76Q50 88 60 76L57 74H43Z" fill="#0A0F1C" opacity=".28"/>${ln("M44 98l12 14M56 98l-12 14", "#0A0F1C", 4)}
 <rect x="43" y="62" width="14" height="17" rx="6" fill="${sk}"/><path d="M43 68q7 5 14 0v3q-7 5-14 0z" fill="#000" opacity=".15"/><circle cx="26" cy="46" r="5" fill="${sk}"/><circle cx="74" cy="46" r="5" fill="${sk}"/><circle cx="50" cy="44" r="24.5" fill="${sk}"/><path d="M62 23a24.5 24.5 0 0 1-8 45q14-10 14-24t-6-21z" fill="#000" opacity=".08"/>
 ${eyes}${brow}${mouth}<g fill="#ff6b6b" opacity=".32"><ellipse cx="34" cy="55" rx="4.5" ry="3"/><ellipse cx="66" cy="55" rx="4.5" ry="3"/></g>${HAIR[hs](hc)}${crown && !lo && !q ? '<path d="M34 19L31 3l10 7L50 0l9 10 10-7-3 16z" fill="#FFD700"/><path d="M34 19h32v-4H34.5z" fill="#E0A800"/>' : ""}${q ? '<g class="z" fill="#DCE6FF" font-family="Heebo,sans-serif" font-weight="900"><text x="76" y="30" font-size="16">z</text><text x="86" y="17" font-size="21">Z</text></g>' : ""}`;
}
const mood = (f, p) => (f === "low" || f === "quiet" ? f : p >= 70 ? "good" : "ok");
const person = (s, m, c) => `<svg viewBox="0 0 100 120" aria-hidden="true"${m === "quiet" ? ' class="asleep"' : ""}>${body(s, m, c)}</svg>`;
const face = (s, m = "ok") => `<span class="av"><svg viewBox="10 4 80 80" aria-hidden="true">${body(s, m === "low" ? "ok" : m)}</svg></span>`;
const href = (c, s) => `#student-${c.id}-${s.i}`;
const rangeName = () => (V.range === 7 ? "7 הימים האחרונים" : "4 השבועות האחרונים");
const seg = (key, opts) => `<div class="seg" role="group">${opts.map(([v, t]) => `<button type="button" data-set="${key}" data-v="${v}" aria-pressed="${String(V[key]) === String(v)}">${t}</button>`).join("")}</div>`;
const RSEG = () => seg("range", [[7, "7 ימים"], [28, "4 שבועות"]]);
const FI = { low: "hand", quiet: "moon", ok: "spark", new: "spark" };

/* ---------- גרף הלוח ---------- */
function graph(L, R) {
  const v = Array.from({ length: R }, (_, k) => L.reduce((a, s) => { const key = Object.keys(s.log).find((x) => offOf(x) === R - 1 - k); return a + (key ? s.log[key][0] : 0); }, 0)), mx = Math.max(1, ...v), W = 600, H = 140;
  const p = v.map((y, i) => [(i / (R - 1)) * W, H - 8 - (y / mx) * (H - 26)]);
  let d = `M${p[0].map((x) => x.toFixed(1))}`;
  for (let i = 1; i < p.length; i++) { const m = (p[i - 1][0] + p[i][0]) / 2; d += `C${m.toFixed(1)},${p[i - 1][1].toFixed(1)} ${m.toFixed(1)},${p[i][1].toFixed(1)} ${p[i].map((x) => x.toFixed(1))}`; }
  return `<div class="graph"><p class="gt">תרגילים בכל יום, שיא: ${mx}</p><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="תרגילים של הכיתה בכל יום ב-${rangeName()}, השיא ${mx}"><defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#00E5FF" stop-opacity=".45"/><stop offset="1" stop-color="#00E5FF" stop-opacity="0"/></linearGradient></defs><path d="${d}L${W},${H}L0,${H}Z" fill="url(#ga)"/><path d="${d}" fill="none" stroke="#00E5FF" stroke-opacity=".25" stroke-width="10" vector-effect="non-scaling-stroke"/><path d="${d}" fill="none" stroke="#7FF3FF" stroke-width="3" vector-effect="non-scaling-stroke"/></svg><div class="gx"><span dir="rtl">לפני ${R === 7 ? "6 ימים" : "4 שבועות"}</span><span>היום</span></div></div>`;
}

/* ---------- תמונת הכיתה ---------- */
function photo() {
  const el = $("class"), c = cur(); if (!el || !c) return;
  const A = kidsOf(c), W = el.clientWidth || 328, n = W < 520 ? 6 : W < 860 ? 8 : 12, w = Math.min(W / (n + 0.5), 104);
  const top = A.reduce((a, x) => (x.xp > (a ? a.xp : 0) ? x : a), null), rows = [];
  for (let k = 0; k < A.length; k += n) rows.push(A.slice(k, k + n));
  el.style.setProperty("--w", w.toFixed(2) + "px");
  el.innerHTML = rows.map((r, k) => `<div class="line${k % 2 ? " odd" : ""}" style="justify-content:${r.length < n ? "center" : "flex-start"}">${r.map((s) => { const f = flag(s), m = sum(s, V.range), g = f[0] === "ok" ? "good" : f[0]; return `<a class="${g}" href="${href(c, s)}" data-cap="${esc(s.n)}: ${f[1]}" aria-label="${esc(s.n)}: ${f[1]}">${person(s, mood(f[0], m.p), top === s)}</a>`; }).join("")}</div>`).join("");
}

function vEmpty() {
  return `<div class="stage"><div class="wrap empty"><div class="top"><div><h1 tabindex="-1">פאנל המורה</h1><p class="sub">רואים מי מתרגל, מי מתקשה ובאיזה נושא כדאי להשקיע, בלי חשבון ובלי שרת</p></div></div>
  <div class="board"><h2>איך זה עובד</h2><ol class="steps"><li><span>פותחים כאן כיתה ומקבלים קוד והודעה מוכנה לקבוצת הוואטסאפ של הכיתה.</span></li><li><span>התלמידים מתרגלים באפליקציה, ובפרופיל לוחצים "שליחה למורה". נפתח וואטסאפ עם קישור.</span></li><li><span>לוחצים על הקישור שהגיע, והתלמיד מופיע כאן עם הכינוי והדמות שבחר.</span></li></ol>
  <div class="btns"><a class="btn main" href="#new">פתיחת כיתה</a><a class="btn" href="guide.html">${ic("book")}המדריך למורה</a></div></div>
  <p class="note" style="margin-top:18px"><b>פרטיות:</b> הנתונים מגיעים רק כשתלמיד לוחץ "שליחה למורה", ונשמרים רק בדפדפן הזה. NoamX לא מקבלת אותם. כדאי לפתוח את כל הקישורים באותו טלפון ובאותו דפדפן.</p></div></div>`;
}

function vClass() {
  const c = cur(); if (!c) return vEmpty();
  const L = kidsOf(c), R = V.range;
  const top = `<div class="top"><div><h1 tabindex="-1">כיתה ${bdi(c.name)}</h1><p class="sub">${c.school ? bdi(c.school) + " · " : ""}${L.length ? cnt(L.length, "תלמיד אחד", "תלמידים") : "עוד בלי תלמידים"} · ${gradeName(c.g, c.lvl)} · קוד ${c.code}</p></div>${L.length ? RSEG() : ""}</div>`;
  if (!L.length) return `<div class="stage"><div class="wrap">${top}<div class="board" style="display:block"><h2>הכיתה מחכה לתלמידים</h2><p class="sub" style="margin:8px 0 18px">שולחים לקבוצת הכיתה את הקוד ${c.code}. כל תלמיד שלוחץ "שליחה למורה" ושולח לכם את הקישור, יופיע כאן מול הלוח.</p><a class="btn main" href="#invite">להודעה המוכנה לתלמידים</a></div><div style="height:30px"></div></div></div>`;
  const all = L.map((s) => ({ s, m: sum(s, R), f: flag(s) })), act = all.filter((x) => x.m.k);
  const low = all.filter((x) => x.f[0] === "low").sort((a, b) => sum(a.s, 7).p - sum(b.s, 7).p), qt = all.filter((x) => x.f[0] === "quiet").sort((a, b) => lastDay(b.s) - lastDay(a.s)), good = all.filter((x) => x.f[0] === "ok").length, fresh = all.length - low.length - qt.length - good;
  const need = []; for (let a = [...low], b = [...qt]; a.length || b.length;) { if (a.length) need.push(a.shift()); if (a.length) need.push(a.shift()); if (b.length) need.push(b.shift()); }
  const K = act.reduce((x, y) => x + y.m.k, 0), OK = act.reduce((x, y) => x + y.m.c, 0);
  const hard = topicRows(c).filter((t) => t.k >= 12 && t.n >= 2).sort((a, b) => a.p - b.p).slice(0, 5);
  const stale = L.filter((s) => offOf(s.d) >= 7).length;
  const kb = (k, n, t) => `<button type="button" class="${k}" data-pick="${k}" aria-pressed="false"><b>${n}</b>${ic({ low: "hand", quiet: "moon", good: "spark" }[k])}<span>${t}</span></button>`;
  return `<div class="stage"><div class="wrap">${top}
 <div class="board"><dl class="figs"><div class="hi"><dt>תשובות נכונות</dt><dd>${ps(pct(OK, K))}</dd></div><div><dt>תרגילים</dt><dd>${K}</dd></div><div><dt>תרגלו מתוך ${L.length}</dt><dd>${act.length}</dd></div></dl>${act.length ? graph(L, R) : `<p class="sub" style="padding:14px 0">אין תרגול ב-${rangeName()} בקישורים שהגיעו.</p>`}</div>
 <div class="class" id="class"></div></div><div class="floor"></div>
 <div class="wrap" style="padding-top:0"><div class="keys" role="group" aria-label="סימון בתמונת הכיתה">${kb("low", low.length, "יד מורמת: הצלחה נמוכה")}${kb("quiet", qt.length, "ישנים: שבוע בלי תרגול")}${kb("good", good, "בקצב טוב")}</div><p class="cap" id="cap">${fresh ? cnt(fresh, "תלמיד אחד הצטרף ועוד לא התחיל לתרגל", "תלמידים הצטרפו ועוד לא התחילו לתרגל") : "לחיצה על תלמיד פותחת את ההתקדמות שלו"}</p>
 ${stale ? `<p class="note warn">${cnt(stale, "תלמיד אחד לא שלח", "תלמידים לא שלחו")} קישור חדש כבר שבוע או יותר, ולכן המצב שלהם כאן ישן. אפשר לבקש בקבוצה: "מי שעוד לא שלח, לוחץ בפרופיל על שליחה למורה".</p>` : ""}</div></div>
 <div class="wrap">${need.length ? `<section><div class="lead"><h2>עם מי כדאי להתחיל</h2><p>מתחת ל-60% הצלחה בשבוע האחרון, או שבוע בלי תרגול</p></div><div class="cards" id="need">${need.map((x, k) => { const m = sum(x.s, 7), q = x.f[0] === "quiet", t = weak(x.s); return `<a class="pc ${x.f[0]}" href="${href(c, x.s)}"${k > 3 && !V.all ? " hidden" : ""}><span class="pic">${person(x.s, x.f[0])}</span><span class="tx"><b class="nm">${bdi(x.s.n)}</b><span class="big">${q ? `${lastDay(x.s) >= 99 ? "28+" : lastDay(x.s)} <small>ימים בלי תרגול</small>` : `${m.p}% <small>הצלחה</small>`}</span>${t ? `<p>הכי קשה: <em>${esc(tName(t[0]))}</em></p>` : ""}</span></a>`; }).join("")}</div>${need.length > 4 && !V.all ? `<button type="button" class="more" id="more">עוד ${need.length - 4 === 1 ? "תלמיד אחד" : need.length - 4 + " תלמידים"}</button>` : ""}</section>` : ""}
 ${act.length ? `<section class="two"><div class="panel"><div class="lead"><h2>מי מתאמץ ומי מצליח</h2><p>כל דמות היא תלמיד, ב-${rangeName()}</p></div><p class="small">גובה: אחוז הצלחה</p><div class="map" id="map"></div><p class="small" style="text-align:left">רוחב: מספר תרגילים</p><p class="cap" id="mcap" style="padding:6px 0 0"></p>${act.length < L.length ? `<p class="small">${cnt(L.length - act.length, "תלמיד אחד לא תרגל", "תלמידים לא תרגלו")} בתקופה הזאת, ולכן אינם במפה.</p>` : ""}</div>
 ${hard.length ? `<div class="panel"><div class="lead"><h2>הנושאים הקשים לכיתה</h2><p>אחוז הצלחה מתחילת התרגול</p></div><ul>${hard.map((t) => `<li><a class="ht" href="#topic-${c.id}-${t.id}"><span class="n">${t.p}%</span><h3>${esc(t.name)}</h3><span class="bar2"><i class="${t.p < 60 ? "lo" : ""}" style="width:${t.p}%"></i></span></a></li>`).join("")}</ul><a class="btn wide" href="#health" style="margin-top:10px">לבריאות בחומר</a></div>` : ""}</section>` : ""}
 <section><div class="panel"><h2>כל התלמידים</h2><div class="tools"><label>חיפוש לפי כינוי<input id="q" type="search" autocomplete="off" value="${esc(V.q)}"></label><label>סדר<select id="sort">${[["help", "מי שצריך עזרה קודם"], ["xp", "ניקוד"], ["k", "מספר תרגילים"], ["p", "אחוז הצלחה"], ["n", "כינוי"], ["d", "שלח לאחרונה"]].map(([v, t]) => `<option value="${v}"${V.sort === v ? " selected" : ""}>${t}</option>`).join("")}</select></label></div>
 <div class="cols"><span>כינוי</span><span class="spark">14 ימים אחרונים</span><span class="num">תרגילים</span><span class="num">הצלחה</span><span class="num">שלח</span></div><ul id="list"></ul><p class="small" style="margin-top:8px">תרגילים והצלחה: ${rangeName()}. "שלח": מתי הגיע הקישור האחרון של התלמיד.</p></div></section></div>`;
}
const dayVal = (s, d) => { const key = Object.keys(s.log).find((x) => offOf(x) === d); return key ? s.log[key] : [0, 0]; };
const spark = (s) => { const v = Array.from({ length: 14 }, (_, k) => dayVal(s, 13 - k)), mx = Math.max(8, ...v.map((l) => l[0])); return `<svg viewBox="0 0 168 30" aria-hidden="true">${v.map((l, k) => { const h = l[0] ? Math.max(4, (l[0] / mx) * 28) : 2; return `<rect x="${k * 12 + 1}" y="${(30 - h).toFixed(1)}" width="9" height="${h.toFixed(1)}" rx="2" fill="${l[0] ? (l[1] / l[0] < 0.6 ? "#FF5E5B" : "#00E5FF") : "#33436A"}"/>`; }).join("")}</svg>`; };
function list() {
  const c = cur(), el = $("list"); if (!el || !c) return;
  const O = { low: 0, quiet: 1, new: 2, ok: 3 };
  const a = kidsOf(c).map((s) => ({ s, m: sum(s, V.range), f: flag(s) })).filter((x) => x.s.n.toLowerCase().includes(V.q.trim().toLowerCase()));
  const by = { help: (x, y) => O[x.f[0]] - O[y.f[0]] || (x.m.p ?? 101) - (y.m.p ?? 101), xp: (x, y) => y.s.xp - x.s.xp, k: (x, y) => y.m.k - x.m.k, p: (x, y) => (y.m.p ?? -1) - (x.m.p ?? -1), n: (x, y) => x.s.n.localeCompare(y.s.n, "he"), d: (x, y) => offOf(x.s.d) - offOf(y.s.d) };
  a.sort(by[V.sort] || by.help);
  el.innerHTML = a.map((x) => `<li><a class="row" href="${href(c, x.s)}">${face(x.s, mood(x.f[0], x.m.p))}<span class="g"><b class="nm">${bdi(x.s.n)}</b>${x.f[0] === "ok" ? "" : `<span class="tag ${x.f[0]}">${ic(FI[x.f[0]])}<span class="sr">${{ low: "הצלחה נמוכה", quiet: "בלי תרגול", new: "הצטרפות חדשה" }[x.f[0]]}</span></span>`}</span><span class="spark">${spark(x.s)}</span><span class="num">${x.m.k}</span><span class="num">${x.m.p == null ? "–" : x.m.p + "%"}</span><span class="num" style="font-weight:500;font-size:14px">${ago(offOf(x.s.d))}</span></a></li>`).join("") || `<li class="sub" style="padding:14px 0">אין כינוי כזה בכיתה.</li>`;
}
function drawMap() {
  const m = $("map"), c = cur(); if (!m || !c) return;
  const W = m.clientWidth || 300, H = m.clientHeight || 330, sz = innerWidth >= 820 ? 46 : 38;
  const a = kidsOf(c).map((s) => ({ s, m: sum(s, V.range), f: flag(s)[0] })).filter((x) => x.m.k);
  if (!a.length) { m.innerHTML = ""; return; }
  const step = [10, 20, 25, 50, 100, 200, 500].find((s) => s * 5 >= Math.max(...a.map((x) => x.m.k))) || 1000, X = step * 5;
  const lo = Math.min(40, Math.floor(Math.min(...a.map((x) => x.m.p)) / 20) * 20), y = (p) => ((100 - p) / (100 - lo)) * H;
  const h = sz / 2 + 1, gap = sz * 0.88;
  a.forEach((x) => { x.x = Math.max(h, Math.min(W - h, (x.m.k / X) * W)); x.y = Math.max(h, Math.min(H - h, y(x.m.p))); });
  for (let t = 0; t < 120; t++) { for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) { const p = a[i], q = a[j]; let dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy); if (d < gap) { if (d < 0.01) { dx = 1; dy = 0.3; d = 1; } const k = (gap - d) / 2 / d; p.x -= dx * k; p.y -= dy * k; q.x += dx * k; q.y += dy * k; } }
    a.forEach((x) => { x.x = Math.max(h, Math.min(W - h, x.x)); x.y = Math.max(h, Math.min(H - h, x.y)); }); }
  let g = ""; for (let p = 100; p >= lo; p -= 20) g += `<span class="t y" style="bottom:${((p - lo) / (100 - lo)) * 100}%">${p}%</span>`;
  for (let k = 0; k <= 5; k++) g += `<span class="t x" style="left:${k * 20}%">${k * step}</span>`;
  m.style.backgroundSize = `100% ${2000 / (100 - lo)}%,20% 100%`;
  m.innerHTML = `<div class="low" style="height:${((60 - lo) / (100 - lo)) * 100}%"><span>מתחת ל-60%: כאן כדאי לעזור</span></div>` + g + a.map((x) => `<a class="${x.m.p < 60 ? "low-p" : ""}" href="${href(c, x.s)}" style="left:${((x.x / W) * 100).toFixed(2)}%;top:${((x.y / H) * 100).toFixed(2)}%" data-mcap="${esc(x.s.n)}: ${cnt(x.m.k, "תרגיל אחד", "תרגילים")}, ${x.m.p}% הצלחה" aria-label="${esc(x.s.n)}: ${x.m.k} תרגילים, ${x.m.p}% הצלחה">${face(x.s, mood(x.f, x.m.p))}</a>`).join("");
}

/* ---------- נושאים ובריאות בחומר ---------- */
function topicRows(c) {
  const L = kidsOf(c);
  return worldsOf(c).flatMap(([w, ts], wi) => ts.map((id) => {
    const r = { id, name: tName(id), w, wi, k: 0, c: 0, g: [[], [], [], []] };
    L.forEach((s) => { const z = s.tp[id]; if (z) { r.k += z[0]; r.c += z[1]; } r.g[lev(z)].push(s); });
    r.n = r.g[0].length + r.g[1].length + r.g[2].length; // כמה תלמידים נספרו בנושא (4 תרגילים ומעלה)
    r.p = pct(r.c, r.k); return r;
  }));
}
const key = `<div class="key">${LV.map((t, i) => `<span><i class="b${i}"></i>${t}</span>`).join("")}</div>`;
const crowd = (t, max) => (t.g[0].length ? `<span class="crowd" aria-hidden="true">${t.g[0].slice(0, max).map((s) => `<span>${person(s, "low")}</span>`).join("")}</span>` : "");
const strug = (n) => cnt(n, "תלמיד אחד מתקשה", "תלמידים מתקשים");
const tRow = (c, t) => `<li><a class="topic" href="#topic-${c.id}-${t.id}"><span class="tt"><b>${esc(t.name)}</b><span>${t.p == null ? "עוד לא תורגל" : t.p + "%"}</span></span><span class="stack" role="img" aria-label="${LV.map((n, i) => n + ": " + t.g[i].length).join(", ")}">${t.g.map((g, i) => (g.length ? `<span class="b${i}" style="flex:${g.length} 1 0">${g.length}</span>` : "")).join("")}</span></a></li>`;
/** הכיתה כולה: כמה צמדים של תלמיד ונושא הם מתקשים, בדרך ושולטים */
function healthOf(c) {
  const T = topicRows(c), h = [0, 0, 0];
  T.forEach((t) => { for (let i = 0; i < 3; i++) h[i] += t.g[i].length; });
  const n = h[0] + h[1] + h[2];
  return { T, h, n, score: n ? Math.round(((h[2] + h[1] * 0.5) / n) * 100) : null };
}
/** איפה להשקיע: נושאים שבהם רבע או יותר מהתלמידים שתרגלו מתקשים */
function investOf(T) {
  return T.filter((t) => t.n >= 2 && t.g[0].length / t.n >= 0.25).sort((a, b) => b.g[0].length - a.g[0].length || a.p - b.p);
}
function vHealth() {
  const c = cur(); if (!c) return vEmpty();
  const L = kidsOf(c), { T, h, n, score } = healthOf(c);
  const top = `<div class="top"><div><h1 tabindex="-1">בריאות בחומר</h1><p class="sub">כיתה ${bdi(c.name)}, מתחילת התרגול ועד הקישור האחרון של כל תלמיד</p></div></div>`;
  if (!L.length || !n) return `<div class="stage"><div class="wrap">${top}<p class="sub" style="padding-bottom:30px">כאן תופיע תמונת המצב של הכיתה בכל נושא, אחרי שתלמידים ישלחו קישור עם תרגול. תלמיד נספר בנושא אחרי 4 תרגילים בו.</p></div></div>`;
  const inv = investOf(T), strong = T.filter((t) => t.n >= 3 && t.g[2].length / t.n >= 0.7).sort((a, b) => b.g[2].length - a.g[2].length), thin = T.filter((t) => t.n < 2);
  const word = score >= 75 ? "הכיתה במצב טוב" : score >= 55 ? "הכיתה בדרך" : "הכיתה צריכה חיזוק";
  const bar = `<div class="health" role="img" aria-label="מתקשים ${h[0]}, בדרך ${h[1]}, שולטים ${h[2]}">${h.map((x, i) => (x ? `<span class="b${i}" style="flex:${x} 1 0">${Math.round((x / n) * 100)}%</span>` : "")).join("")}</div>`;
  const what = (t) => { const s = t.g[0].length, all = s / t.n >= 0.5; return all ? `<span class="what all">${ic("people")}כדאי שיעור חזרה לכל הכיתה</span>` : `<span class="what few">${ic("hand")}כדאי קבוצה קטנה: ${cnt(s, "תלמיד אחד", "תלמידים")}</span>`; };
  const s = [...T].sort((a, b) => (V.order === "world" ? a.wi - b.wi : (a.n < 2) - (b.n < 2) || (b.g[0].length / (b.n || 1)) - (a.g[0].length / (a.n || 1)) || (a.p ?? 101) - (b.p ?? 101))), q = Math.ceil(s.length / 2);
  return `<div class="stage"><div class="wrap">${top}
  <div class="board" style="display:block"><dl class="figs"><div class="hi"><dt>מדד בריאות בחומר</dt><dd>${score}</dd></div><div><dt>שולטים</dt><dd>${h[2]}</dd></div><div><dt>בדרך</dt><dd>${h[1]}</dd></div><div><dt>מתקשים</dt><dd>${h[0]}</dd></div></dl>
  <h2 style="margin-top:16px">${word}</h2>${bar}${key}<p class="small">כל מספר הוא תלמיד בנושא: ${cnt(n, "צמד אחד", "צמדים")} של תלמיד ונושא שתורגל 4 פעמים ומעלה. המדד: שולטים נספרים מלא, בדרך נספרים חצי, מ-0 עד 100.</p></div><div style="height:26px"></div></div></div>
  <div class="wrap"><section><div class="lead"><h2>איפה כדאי להשקיע יותר</h2><p>נושאים שבהם רבע או יותר מהתלמידים שתרגלו מתחת ל-60% הצלחה</p></div>
  ${inv.length ? `<div class="panel"><ul class="inv-list">${inv.map((t, k) => `<li><a href="#topic-${c.id}-${t.id}" style="display:block"><span style="display:flex;gap:12px;align-items:baseline"><b style="font-size:28px;font-weight:900">${k + 1}</b><span style="flex:1"><h3>${esc(t.name)}</h3><span class="small">${esc(wName(t.w))} · ${strug(t.g[0].length)} מתוך ${t.n} · ${t.p}% הצלחה בכיתה</span></span></span></a>${what(t)}<div class="faces">${t.g[0].slice(0, 12).map((s) => `<a href="${href(c, s)}" title="${esc(s.n)}" aria-label="${esc(s.n)}">${face(s, "ok")}</a>`).join("")}</div></li>`).join("")}</ul></div>` : `<p class="note">אין כרגע נושא שבו רבע מהכיתה מתקשה. ${thin.length ? "אבל יש נושאים שעוד לא תורגלו מספיק, ראו למטה." : ""}</p>`}
  ${strong.length ? `<div class="panel"><h2>הכיתה שולטת, אפשר להתקדם</h2><p class="small">70% או יותר מהתלמידים שתרגלו שולטים</p><div class="chips">${strong.map((t) => `<a href="#topic-${c.id}-${t.id}">${esc(t.name)}</a>`).join("")}</div></div>` : ""}
  ${thin.length ? `<div class="panel"><h2>עוד לא תורגלו מספיק</h2><p class="small">פחות משני תלמידים תרגלו 4 פעמים ומעלה. אפשר לתת אותם כשיעורי בית באפליקציה.</p><div class="chips">${thin.slice(0, 30).map((t) => `<a href="#topic-${c.id}-${t.id}">${esc(t.name)}</a>`).join("")}</div></div>` : ""}</section>
  <section><div class="top" style="align-items:center"><div class="lead" style="margin:0"><h2>כמה תלמידים שולטים בכל נושא</h2></div>${seg("order", [["need", "הקשים קודם"], ["world", "לפי עולם"]])}</div>${key}<p class="small" style="margin-bottom:16px">מתקשים: מתחת ל-60%. בדרך: 60% עד 84%. שולטים: 85% ומעלה. האחוז ליד כל נושא הוא ההצלחה של כל הכיתה.</p><div class="panel even"><ul>${s.slice(0, q).map((t) => tRow(c, t)).join("")}</ul><ul>${s.slice(q).map((t) => tRow(c, t)).join("")}</ul></div></section></div>`;
}
function vTopic(c, id) {
  const t = topicRows(c).find((x) => x.id === id); if (!t) return null;
  return `<div class="stage one"><div class="wrap"><a class="back" href="#health">→ לבריאות בחומר</a><div style="margin:4px 0 12px"><h1 tabindex="-1" style="font-size:clamp(28px,5vw,46px)">${esc(t.name)}</h1><p class="sub">כיתה ${bdi(c.name)} · ${esc(wName(t.w))}</p></div>
 <dl class="figs" style="padding-bottom:22px"><div class="hi"><dt>הצלחה</dt><dd>${ps(t.p)}</dd></div><div><dt>מתקשים</dt><dd>${t.g[0].length}</dd></div><div><dt>שולטים</dt><dd>${t.g[2].length}</dd></div><div><dt>תרגילים</dt><dd>${t.k}</dd></div></dl></div></div>
 <div class="wrap"><section>${t.g.map((g, k) => (g.length ? `<div class="panel"><h2 style="display:flex;align-items:center;gap:10px"><i class="b${k}" style="width:18px;height:18px;border-radius:6px"></i>${LV[k]} (${g.length})</h2><div class="kids">${[...g].sort((x, y) => ((x.tp[id] || [1, 0])[1] / (x.tp[id] || [1, 0])[0]) - ((y.tp[id] || [1, 0])[1] / (y.tp[id] || [1, 0])[0])).map((s) => { const z = s.tp[id]; return `<a class="kid" href="${href(c, s)}">${face(s, k === 2 ? "good" : "ok")}<span><b class="nm">${bdi(s.n)}</b><small>${z ? `${z[1]} מתוך ${z[0]}` : "טרם תורגל"}</small></span></a>`; }).join("")}</div></div>` : "")).join("")}</section></div>`;
}

/* ---------- תלמיד ---------- */
const dayOf = (d) => { const t = new Date(); t.setHours(12, 0, 0, 0); t.setDate(t.getDate() - d); return t; };
const WD = ["א'", "ב'", "ג'", "ד'", "ה'", "ו'", "ש'"];
const dayCap = (s, d) => { const t = dayOf(d), l = dayVal(s, d); return `${d === 0 ? "היום" : "יום " + WD[t.getDay()] + ", " + t.getDate() + "." + (t.getMonth() + 1)}: ${l[0] ? `${cnt(l[0], "תרגיל אחד", "תרגילים")}, ${l[1]} נכונים` : "בלי תרגול"}`; };
function vStudent(c, id) {
  const s = kidsOf(c).find((x) => x.i === id); if (!s) return null;
  const m = sum(s, V.range), f = flag(s), mx = Math.max(8, ...Array.from({ length: 14 }, (_, d) => dayVal(s, d)[0])), W = worldsOf(c);
  const ri = RANKS.findLastIndex((r) => s.xp >= r[0]), nx = RANKS[ri + 1], rp = nx ? ((s.xp - RANKS[ri][0]) / (nx[0] - RANKS[ri][0])) * 100 : 100, sent = offOf(s.d), ld = lastDay(s);
  return `<div class="stage one"><div class="wrap"><a class="back" href="#students">→ לכל הכיתה</a><div class="who">${person(s, mood(f[0], m.p))}<div class="g"><h1 tabindex="-1">${bdi(s.n)}</h1><p class="sub">כיתה ${bdi(c.name)} · הקישור האחרון: ${ago(sent)}${sent ? ` (${dateHe(s.d)})` : ""}</p><p class="state ${f[0]}">${ic(FI[f[0]])}<span>${f[1]}</span></p></div></div></div><div class="floor" style="margin-top:0"></div></div>
 <div class="wrap"><section style="padding-top:20px">${s.g !== c.g ? `<p class="note warn" style="margin-bottom:14px">באפליקציה התלמיד בחר ${gradeName(s.g, s.l)}, והכיתה כאן היא ${gradeName(c.g, c.lvl)}. לכן חלק מהנושאים שלו לא מופיעים כאן. אפשר לבקש ממנו לבחור את הכיתה הנכונה בפרופיל.</p>` : ""}${sent >= 7 ? `<p class="note warn" style="margin-bottom:14px">המצב נכון ליום ${dateHe(s.d)}. כדי לראות מצב עדכני, אפשר לבקש מהתלמיד לשלוח שוב.</p>` : ""}<div class="two"><div><div class="panel"><div class="top" style="align-items:center;margin-bottom:14px"><h2 style="flex:1">${s.xp} נקודות</h2>${RSEG()}</div>
 <dl class="figs"><div class="hi"><dt>הצלחה</dt><dd>${m.p == null ? "–" : m.p + "%"}</dd></div><div><dt>תרגילים</dt><dd>${m.k}</dd></div><div><dt>ימי תרגול</dt><dd>${m.a}</dd></div><div><dt>רצף ביום השליחה</dt><dd>${s.st}</dd></div></dl>
 <div class="rank"><div><b>דרגה: ${RANKS[ri][1]}</b><span class="small">${nx ? `עוד ${nx[0] - s.xp} נקודות ל"${nx[1]}"` : "הדרגה הגבוהה ביותר"}</span></div><span class="bar2"><i style="width:${rp.toFixed(0)}%"></i></span></div></div>
 <div class="panel"><h2>14 הימים האחרונים</h2><div class="key" style="margin:8px 0 0"><span><i class="b2"></i>נכונות</span><span><i class="b0"></i>שגויות</span></div>
 <div class="days">${Array.from({ length: 14 }, (_, k) => 13 - k).map((d) => { const l = dayVal(s, d); return `<button type="button" data-day="${d}" aria-label="${dayCap(s, d)}" aria-pressed="false">${l[0] - l[1] ? `<i class="b0" style="height:${(((l[0] - l[1]) / mx) * 74).toFixed(1)}%"></i>` : ""}${l[1] ? `<i class="b2" style="height:${((l[1] / mx) * 74).toFixed(1)}%"></i>` : ""}<em dir="rtl">${WD[dayOf(d).getDay()]}</em></button>`; }).join("")}</div><p class="cap" id="dcap" aria-live="polite" style="padding:8px 0 0">${dayCap(s, Math.max(0, Math.min(13, ld)))}</p>${sent ? `<p class="small">ימים אחרי ${dateHe(s.d)} עוד לא הגיעו בקישור.</p>` : ""}</div>
 <div class="panel"><h2>המסלול והמבחנים המסכמים</h2><p class="small" style="margin-bottom:12px">ציון השיא בכל עולם. מ-60 ומעלה נפתח העולם הבא.</p><ul class="path">${W.map(([w], k) => { const e = s.ex[w]; return `<li class="${e != null ? (e >= 85 ? "gold" : e >= 60 ? "pass" : "try") : ""}"><span class="st"><b>${k + 1}</b></span><span style="flex:1"><h3>${esc(wName(w))}</h3><span class="small">${e != null ? (e >= 85 ? "שליטה מלאה" : e >= 60 ? "עבר" : "עוד לא עבר") : "עוד בלי מבחן"}</span></span><span class="sc">${e ?? ""}</span></li>`; }).join("")}</ul></div></div>
 <div class="panel"><h2>הצלחה לפי נושא</h2><p class="small">מתחילת התרגול</p>${W.map(([w, ts]) => `<h3 style="margin-top:18px;color:var(--brand)">${esc(wName(w))}</h3>${ts.map((tid) => { const z = s.tp[tid], p = z ? pct(z[1], z[0]) : null; return `<div style="padding:7px 0"><div style="display:flex;gap:10px;margin-bottom:4px"><span style="flex:1;line-height:1.35">${esc(tName(tid))}</span><span class="small" style="white-space:nowrap">${z ? `${z[1]} מתוך ${z[0]}` : "עוד לא תורגל"}</span></div><span class="bar2"><i class="${p != null && p < 60 ? "lo" : ""}" style="width:${p || 0}%"></i></span></div>`; }).join("")}`).join("")}</div></div>
 <div class="btns"><button type="button" class="btn bad" data-remove="${c.id}|${s.i}">${ic("trash")}מחיקה מהטלפון הזה</button></div></section></div>`;
}

/* ---------- תחרות כיתות ---------- */
function raceRow(c) {
  const L = kidsOf(c), m = L.length;
  let C = 0, P = 0, a = 0;
  L.forEach((s) => { const w = sum(s, 7), pw = sum(s, 7, 7); C += w.c; P += pw.c; if (w.k) a++; });
  return { own: true, id: c.id, n: c.name, t: c.school || "", g: c.g, l: c.lvl, m, a, C, P, d: T0() };
}
const avg = (r) => (r.m ? Math.round(r.C / r.m) : 0);
const prevAvg = (r) => (r.m ? Math.round(r.P / r.m) : 0);
function raceRows() {
  const own = S.classes.map(raceRow).filter((r) => r.m);
  const others = S.others.map((o) => ({ own: false, id: o.k, n: o.n, t: o.t, g: o.g, l: o.l, m: o.m, a: o.a, C: o.C, P: o.P, d: o.d, old: offOf(o.d) }));
  return [...own, ...others].sort((x, y) => avg(y) - avg(x) || y.a / y.m - x.a / x.m);
}
function raceText(rows) {
  const md = ["🥇", "🥈", "🥉"];
  return [`🏆 תחרות הכיתות של NoamX, ${rangeWeek()}`, `ממוצע תשובות נכונות לתלמיד ב-7 ימים:`, ...rows.slice(0, 10).map((r, k) => `${md[k] || k + 1 + "."} ${r.n}${r.t ? ` (${r.t})` : ""}: ${avg(r)}${r.m ? `, ${Math.round((r.a / r.m) * 100)}% מהכיתה תרגלו` : ""}`), `ממשיכים לתרגל ב-NoamX: ${SITE}`].join("\n");
}
const rangeWeek = () => { const a = dayOf(6), b = dayOf(0); return `${a.getDate()}.${a.getMonth() + 1}–${b.getDate()}.${b.getMonth() + 1}`; };
function summaryLink(c, tag) {
  const r = raceRow(c);
  if (!c.k) { c.k = rid(10); save(); }
  const body = toB64(JSON.stringify({ v: 1, k: c.k, n: c.name, g: c.g, l: c.lvl, t: cleanText(tag, 30), d: T0(), m: r.m, a: r.a, C: r.C, P: r.P }));
  return `${PANEL}#k=${body}.${check(body)}`;
}
function vRace() {
  const rows = raceRows(), mine = S.classes.filter((c) => kidsOf(c).length);
  const top = `<div class="top"><div><h1 tabindex="-1">תחרות כיתות</h1><p class="sub">${rangeWeek()} · ממוצע תשובות נכונות לתלמיד, כדי שגם כיתה קטנה תוכל לנצח</p></div></div>`;
  const pod = rows.slice(0, 3), order = [1, 0, 2].filter((i) => pod[i]);
  const podium = pod.length >= 2 ? `<div class="podium" aria-hidden="true">${order.map((i) => `<div class="p${i + 1}"><b class="nm">${bdi(pod[i].n)}</b><small>${pod[i].t ? esc(pod[i].t) : pod[i].own ? gradeName(pod[i].g, pod[i].l) : "מורה אחר"}</small><div class="blk">${i + 1}<span class="sc">${avg(pod[i])}</span></div></div>`).join("")}</div>` : "";
  const ch = (r) => { const d = avg(r) - prevAvg(r); return r.P || r.C ? (d > 0 ? `<span class="up">▲ ${d} מהשבוע שעבר</span>` : d < 0 ? `<span class="down">▼ ${-d} מהשבוע שעבר</span>` : "כמו בשבוע שעבר") : ""; };
  const tbl = rows.length ? `<ol class="race">${rows.map((r, k) => `<li><span class="pos">${k + 1}</span><span class="g"><b class="nm">${bdi(r.n)}</b><span class="small">${r.own ? `${r.t ? esc(r.t) + " · " : ""}${gradeName(r.g, r.l)}` : `${esc(r.t || "מורה אחר")} · ${gradeName(r.g, r.l)} · נכון ל-${dateHe(r.d)}${r.old >= 7 ? " (ישן)" : ""}`} · ${cnt(r.m, "תלמיד אחד", "תלמידים")}, ${Math.round((r.a / r.m) * 100)}% תרגלו השבוע</span><span class="small">${ch(r)}</span></span><span class="sc">${avg(r)}<small>לתלמיד</small></span>${r.own ? "" : `<button type="button" class="x" data-drop="${esc(r.id)}" aria-label="הסרת ${esc(r.n)} מהתחרות">הסרה</button>`}</li>`).join("")}</ol>` : `<p class="sub">עוד אין כיתות עם תלמידים.</p>`;
  return `<div class="stage"><div class="wrap">${top}${podium}<div style="height:10px"></div></div></div>
  <div class="wrap"><section style="padding-top:20px"><div class="panel"><h2>הטבלה</h2>${tbl}
  ${rows.length < 2 ? `<p class="note" style="margin-top:12px">כדי שתהיה תחרות צריך לפחות שתי כיתות: פותחים עוד כיתה שלכם, או מבקשים ממורה אחר לשלוח "סיכום כיתה" ולוחצים על הקישור שלו.</p>` : ""}
  <div class="btns"><button type="button" class="btn main" id="shareRace">${ic("share")}שיתוף הטבלה בקבוצת הכיתה</button><button type="button" class="btn" id="copyRace">העתקת הטבלה</button></div><p class="small" style="margin-top:8px">בהודעה יש רק שמות כיתות ומספרים. אין בה כינויים של תלמידים.</p></div>
  ${mine.length ? `<div class="panel"><h2>תחרות עם מורה אחר</h2><p class="small" style="margin:4px 0 12px">שולחים לו "סיכום כיתה": שם הכיתה, מספר התלמידים, כמה תרגלו וכמה תשובות נכונות השבוע. בלי כינויים ובלי נתונים של ילדים. כשהוא לוחץ על הקישור, הכיתה שלכם נכנסת לטבלה שלו, וכשהוא שולח לכם, שלו נכנסת לשלכם.</p>
   <label class="f">איזו כיתה<select id="sumCls">${mine.map((c) => `<option value="${c.id}"${c.id === S.cur ? " selected" : ""}>כיתה ${esc(c.name)}</option>`).join("")}</select></label>
   <label class="f">שם בית הספר (לא חובה. אם מילאתם אותו בפתיחת הכיתה, הוא כבר כאן)<input id="sumTag" maxlength="30" autocomplete="off" placeholder="למשל: אורט חיפה" value="${esc((S.classes.find((c) => c.id === S.cur) || mine[0]).school || "")}"></label>
   <div class="btns"><button type="button" class="btn main" id="shareSum">${ic("share")}שליחת סיכום כיתה בוואטסאפ</button><button type="button" class="btn" id="copySum">העתקת הקישור</button></div></div>` : ""}
  <div class="panel"><h2>איך מחושב</h2><ul class="see" style="margin-top:8px"><li>${ic("ok")}לכל כיתה: סכום התשובות הנכונות ב-7 הימים האחרונים, חלקי מספר התלמידים בכיתה. סופרים תרגילים שנפתרו נכון, לא זמן מסך.</li><li>${ic("ok")}בלי דירוג של תלמידים, ובלי כינויים בהודעות.</li><li>${ic("no")}בלי שרת: המספרים מגיעים מהקישורים שהתלמידים שלחו. תלמיד שלא שלח השבוע לא נספר לטובת הכיתה, ולכן כדאי לבקש מכולם לשלוח לפני הכרזה.</li></ul></div></section></div>`;
}

/* ---------- הצטרפות, כיתה חדשה, ניהול ---------- */
const inviteLink = (c) => `${SITE}#kita=${c.code}`;
const msg = (c) => `שלום לכולם, מתרגלים מתמטיקה יחד ב-NoamX 🚀\n1. נכנסים לקישור: ${inviteLink(c)}\n2. בפרופיל לוחצים "הצטרפות לכיתה" (הקוד ${c.code} כבר ממולא).\n3. מתרגלים, ופעם בשבוע לוחצים בפרופיל "שליחה למורה בוואטסאפ" ושולחים לי.\nבוחרים כינוי, בלי שם מלא.`;
function vInvite() {
  const c = cur(); if (!c) return vEmpty();
  return `<div class="stage"><div class="wrap inv"><div class="top"><div><h1 tabindex="-1">הצטרפות לכיתה ${bdi(c.name)}</h1>${c.school ? `<p class="sub">${bdi(c.school)}</p>` : ""}<p class="sub">שולחים לקבוצת הכיתה הודעה אחת, והתלמידים מצטרפים מהטלפון שלהם</p></div><a class="btn" href="#new">כיתה חדשה</a></div>
 <div class="even"><div><div class="code" role="img" aria-label="קוד הכיתה ${c.code}">${[...c.code].map((d) => `<b>${d}</b>`).join("")}</div>
 <h3>הודעה מוכנה לקבוצת הכיתה</h3><p class="msg">${esc(msg(c))}</p><div class="btns"><a class="btn main" href="https://wa.me/?text=${encodeURIComponent(msg(c))}" target="_blank" rel="noopener noreferrer">${ic("share")}שליחה בוואטסאפ</a><button type="button" class="btn" id="copyMsg">העתקת ההודעה</button></div></div>
 <div class="panel"><h2>מה המורה מקבל</h2><ul class="see" style="margin-top:8px"><li>${ic("ok")}כינוי ודמות מצוירת שהתלמיד בחר</li><li>${ic("ok")}תרגילים ותשובות נכונות ב-4 השבועות האחרונים</li><li>${ic("ok")}הצלחה בכל נושא וציוני המבחנים המסכמים</li><li class="no">${ic("no")}בלי שם מלא, טלפון, מייל או תמונה</li><li class="no">${ic("no")}NoamX לא מקבלת את הנתונים ולא שומרת אותם</li></ul><p class="small" style="margin-top:8px">מה שמגיע נשמר רק בדפדפן הזה. מי עומד מאחורי כל כינוי, אתם יודעים, לא אנחנו.</p><a class="btn wide" href="guide.html" style="margin-top:12px">${ic("book")}המדריך המלא למורה</a></div></div></div></div>
 <div class="wrap"><section><div class="panel"><h2>ניהול הכיתה</h2><label class="f">שם הכיתה<input id="ren" maxlength="14" autocomplete="off" value="${esc(c.name)}"></label><label class="f">שם בית הספר (לא חובה)<input id="rensch" maxlength="30" autocomplete="off" value="${esc(c.school || "")}"></label><div class="btns"><button type="button" class="btn" id="renBtn">שמירה</button><button type="button" class="btn bad" id="delCls">${ic("trash")}מחיקת הכיתה מהטלפון הזה</button></div>
 <p class="small" style="margin-top:14px">מחיקה מוחקת את הכיתה ואת התלמידים שלה רק מהדפדפן הזה. התלמידים לא מקבלים הודעה, וההתקדמות שלהם באפליקציה נשארת.</p>
 <button type="button" class="btn bad wide danger" id="wipe">${ic("trash")}מחיקת כל הנתונים של הפאנל מהדפדפן הזה</button></div></section></div>`;
}
const GRADE_OPTS = (g) => LET.slice(1).map((t, i) => `<option value="${i + 1}"${g === i + 1 ? " selected" : ""}>כיתה ${t}</option>`).join("");
function vNew() {
  const p = V.pending, g = p ? p.g : 8, l = p ? p.l : 4;
  return `<div class="stage"><div class="wrap inv">${S.classes.length ? `<a class="back" href="#invite">→ חזרה</a>` : ""}<div class="top"><h1 tabindex="-1">כיתה חדשה</h1></div>${p ? `<p class="note" style="margin-bottom:14px">הגיע קישור מ-${bdi(p.n)} עם קוד ${p.code}, ואין בדפדפן הזה כיתה עם הקוד הזה. פותחים אותה כאן, ו-${bdi(p.n)} ייכנס אליה מיד.</p>` : ""}<form class="panel" id="newc" style="max-width:480px" novalidate>
 <label class="f">שם הכיתה<input id="nname" maxlength="14" autocomplete="off" placeholder="למשל: ט'1"></label>
 <label class="f">שם בית הספר (לא חובה)<input id="nschool" maxlength="30" autocomplete="off" placeholder="למשל: אורט חיפה" value="${esc((S.classes[S.classes.length - 1] || {}).school || "")}"></label>
 <label class="f">שכבה<select id="ngrade">${GRADE_OPTS(g)}</select></label>
 <label class="f" id="nlvlw">רמה<select id="nlvl"></select></label>
 <p class="err" id="nerr" role="alert"></p><button class="btn main wide">${p ? `פתיחת הכיתה עם הקוד ${p.code}` : "יצירת הכיתה וקוד"}</button></form>${p && S.classes.length ? `<div class="panel" style="max-width:480px"><h2>או לשייך לכיתה קיימת</h2><p class="small" style="margin:4px 0 10px">אם התלמיד הקליד קוד ישן או שגוי.</p><label class="f">כיתה<select id="attachCls">${S.classes.map((c) => `<option value="${c.id}">כיתה ${esc(c.name)} (קוד ${c.code})</option>`).join("")}</select></label><button type="button" class="btn wide" id="attach">הוספה לכיתה הזאת</button></div>` : ""}</div></div>`;
}
function lvlOpts() {
  const g = +($("ngrade")?.value || 8), sel = $("nlvl"), w = $("nlvlw"); if (!sel) return;
  const o = g >= 10 ? [[5, "5 יח\"ל"], [4, "4 יח\"ל"], [3, "3 יח\"ל"]] : g >= 7 ? [[5, "הקבצה א'"], [4, "הקבצה ב'"], [3, "הקבצה ג'"]] : [[4, "רגילה"]];
  const keep = V.pending ? V.pending.l : 4;
  sel.innerHTML = o.map(([v, t]) => `<option value="${v}"${v === keep ? " selected" : ""}>${t}</option>`).join("");
  w.hidden = g < 7;
}
function vBad() {
  return `<div class="stage"><div class="wrap empty"><h1 tabindex="-1">הקישור לא נקרא</h1><p class="sub" style="margin:10px 0 18px">${V.bad === "cut" ? "נראה שהקישור נחתך או השתנה בדרך. אפשר לבקש מהתלמיד ללחוץ שוב \"שליחה למורה\", ולשלוח בלי לערוך את ההודעה." : "הקישור הזה לא נראה כמו קישור של NoamX."}</p><a class="btn main" href="#students">לפאנל</a></div></div>`;
}

/* ---------- ניווט ---------- */
const TABS = [["students", "הכיתה", "people"], ["health", "בריאות", "heart"], ["race", "תחרות", "trophy"], ["invite", "הצטרפות", "link"]];
function render(focus) {
  const h = location.hash.slice(1), m = h.match(/^(student|topic)-([a-z0-9]+)-(.+)$/);
  let html = null, tab = "students";
  if (V.bad) { html = vBad(); V.bad = null; }
  else if (!S.classes.length && h !== "new") html = vEmpty();
  else if (m) { const c = S.classes.find((x) => x.id === m[2]); if (c) { S.cur = c.id; html = m[1] === "student" ? vStudent(c, m[3]) : vTopic(c, m[3]); if (html && m[1] === "topic") tab = "health"; } }
  else if (h === "health") { html = vHealth(); tab = h; } else if (h === "race") { html = vRace(); tab = h; } else if (h === "invite") { html = vInvite(); tab = h; } else if (h === "new") { html = vNew(); tab = "invite"; }
  app.innerHTML = (html || vClass()) + `<footer class="wrap">הנתונים בפאנל נשמרים רק בדפדפן הזה, ו-NoamX לא מקבלת אותם. ${saveFailed ? "<b>הדפדפן לא מאפשר לשמור כאן נתונים, ולכן הם יימחקו כשהדף ייסגר.</b> " : ""}<a href="guide.html">המדריך למורה</a> · <a href="../privacy.html">פרטיות</a> · <a href="../">לאפליקציה</a></footer>`;
  const has = S.classes.length > 0;
  $("nav").innerHTML = has ? TABS.map(([v, t, i]) => `<a href="#${v}"${v === tab ? ' aria-current="page"' : ""}>${ic(i)}${t}</a>`).join("") : "";
  const sel = $("cls"); sel.hidden = S.classes.length < 2;
  sel.innerHTML = S.classes.map((c) => `<option value="${c.id}"${c.id === (cur() || {}).id ? " selected" : ""}>כיתה ${esc(c.name)}</option>`).join("");
  list(); photo(); drawMap(); lvlOpts();
  if (focus) { scrollTo(0, 0); app.querySelector("h1")?.focus({ preventScroll: true }); }
}
const go = (h) => { if (location.hash === "#" + h) render(true); else location.hash = h; };
let tt;
function toast(t, undo) { const e = $("toast"); e.innerHTML = `<span></span>${undo ? '<button type="button">ביטול</button>' : ""}`; e.firstChild.textContent = t; if (undo) e.lastChild.onclick = () => { undo(); e.hidden = true; }; e.hidden = false; clearTimeout(tt); tt = setTimeout(() => (e.hidden = true), undo ? 9000 : 5000); }
const rid = (n) => { const a = new Uint8Array(n); crypto.getRandomValues(a); return Array.from(a, (b) => (b % 36).toString(36)).join(""); };
function newCode() { for (let t = 0; t < 200; t++) { const c = String(1000 + Math.floor(Math.random() * 9000)); if (!S.classes.some((x) => x.code === c)) return c; } return String(100000 + Math.floor(Math.random() * 900000)); }
async function copy(t) { try { await navigator.clipboard.writeText(t); toast("הועתק"); } catch { prompt("להעתקה:", t); } }
/** אישור בלחיצה שנייה על אותו כפתור, בתוך 6 שניות (בלי חלון קופץ, שחסום בחלק מהמקומות) */
function sure(b, t) {
  if (b.dataset.armed) return true;
  b.dataset.armed = "1"; const was = b.innerHTML; b.textContent = t; b.setAttribute("aria-live", "polite");
  setTimeout(() => { if (b.isConnected) { delete b.dataset.armed; b.innerHTML = was; } }, 6000);
  return false;
}
const wa = (t) => window.open(`https://wa.me/?text=${encodeURIComponent(t)}`, "_blank", "noopener");

/** ספירה אנונימית, כמו באפליקציה (src/lib/count.ts): דף קטן במסגרת נסתרת, בלי שום פרט */
const counted = new Set();
function ping(kind) {
  if (counted.has(kind) || window.self !== window.top) return; counted.add(kind);
  try { const f = document.createElement("iframe"); f.referrerPolicy = "same-origin"; f.src = `../count/${kind}.html`; f.title = ""; f.tabIndex = -1; f.setAttribute("aria-hidden", "true"); f.style.cssText = "position:fixed;bottom:0;left:0;width:1px;height:1px;border:0;opacity:0;pointer-events:none"; document.body.appendChild(f); } catch { /* */ }
}

/** תלמיד חדש או מעודכן בכיתה. קישור ישן יותר ממה שכבר יש לא דורס */
function addKid(c, r) {
  const arr = (S.kids[c.id] ||= []), i = arr.findIndex((x) => x.i === r.i);
  if (i >= 0) { if (between(arr[i].d, r.d) < 0) return "old"; arr[i] = r; return "upd"; }
  arr.push(r); return "new";
}
function takeHash() {
  const h = location.hash;
  const mr = /^#r=(.+)$/.exec(h), mk = /^#k=(.+)$/.exec(h);
  if (!mr && !mk) return false;
  history.replaceState(null, "", location.pathname + location.search); // הנתונים יוצאים מהכתובת מיד
  const p = unpack((mr || mk)[1]);
  if (mr) {
    const r = p && readReport(p);
    if (!r) { V.bad = p ? "bad" : "cut"; return true; }
    ping("report");
    const c = S.classes.find((x) => x.code === r.code);
    if (!c) { V.pending = r; location.hash = "new"; return true; }
    const res = addKid(c, r); S.cur = c.id; save();
    toast(res === "new" ? `${r.n} נוסף לכיתה ${c.name}` : res === "upd" ? `המצב של ${r.n} עודכן` : `כבר יש מצב חדש יותר של ${r.n}, ולכן הקישור הזה לא שינה כלום`);
    location.hash = `student-${c.id}-${r.i}`; return true;
  }
  const o = p && readSummary(p);
  if (!o) { V.bad = p ? "bad" : "cut"; return true; }
  if (S.classes.some((c) => c.k === o.k)) { toast("זה סיכום של כיתה שלכם, והיא כבר בטבלה"); location.hash = "race"; return true; }
  const i = S.others.findIndex((x) => x.k === o.k);
  if (i >= 0) { if (between(S.others[i].d, o.d) >= 0) S.others[i] = o; } else S.others.push(o);
  save(); toast(`כיתה ${o.n} נוספה לתחרות`); location.hash = "race"; return true;
}

addEventListener("hashchange", () => { if (!takeHash()) render(true); else render(true); });
$("cls").onchange = (e) => { S.cur = e.target.value; V.q = ""; save(); const h = location.hash.slice(1); if (/^(student|topic)-/.test(h)) go(h.startsWith("topic") ? "health" : "students"); else render(); };
app.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  const c = cur();
  if (b.dataset.set) { const k = b.dataset.set, v = b.dataset.v; V[k] = k === "range" ? +v : v; const y = scrollY; render(); scrollTo(0, y); app.querySelector(`[data-set="${k}"][data-v="${v}"]`)?.focus({ preventScroll: true }); }
  else if (b.dataset.day) day(b, true);
  else if (b.id === "more") { V.all = true; app.querySelectorAll("#need [hidden]").forEach((x) => (x.hidden = false)); b.remove(); }
  else if (b.dataset.pick) { const k = b.dataset.pick, el = $("class"), on = el.dataset.pick !== k; if (on) el.dataset.pick = k; else delete el.dataset.pick; app.querySelectorAll("button[data-pick]").forEach((x) => x.setAttribute("aria-pressed", on && x === b)); }
  else if (b.dataset.remove) { const [cid, id] = b.dataset.remove.split("|"), arr = S.kids[cid] || [], i = arr.findIndex((x) => x.i === id); if (i < 0) return; const [s] = arr.splice(i, 1); save(); go("students"); toast(`${s.n} נמחק מהטלפון הזה`, () => { arr.splice(i, 0, s); save(); render(); }); }
  else if (b.dataset.drop) { const i = S.others.findIndex((x) => x.k === b.dataset.drop); if (i < 0) return; const [o] = S.others.splice(i, 1); save(); render(); toast(`כיתה ${o.n} הוסרה מהתחרות`, () => { S.others.splice(i, 0, o); save(); render(); }); }
  else if (b.id === "copyMsg" && c) copy(msg(c));
  else if (b.id === "shareRace") wa(raceText(raceRows()));
  else if (b.id === "copyRace") copy(raceText(raceRows()));
  else if (b.id === "shareSum" || b.id === "copySum") { const k = S.classes.find((x) => x.id === $("sumCls").value); if (!k) return; const link = summaryLink(k, $("sumTag").value), t = `🏆 סיכום כיתה ${k.name} לתחרות הכיתות של NoamX. לחיצה מוסיפה את הכיתה לטבלה שלך:\n${link}`; if (b.id === "shareSum") wa(t); else copy(t); }
  else if (b.id === "renBtn" && c) { const n = cleanText($("ren").value, 14); if (!n) return toast("צריך לתת שם לכיתה"); c.name = n; c.school = cleanText(($("rensch") || {}).value, 30); save(); render(); toast("נשמר"); }
  else if (b.id === "delCls" && c) { if (!sure(b, `לחיצה נוספת מוחקת את כיתה ${c.name} ואת ${cnt(kidsOf(c).length, "התלמיד שלה", "התלמידים שלה")}. אי אפשר לבטל.`)) return; S.classes = S.classes.filter((x) => x !== c); delete S.kids[c.id]; S.cur = S.classes[0]?.id || null; save(); go("students"); toast(`כיתה ${c.name} נמחקה`); }
  else if (b.id === "wipe") { if (!sure(b, "לחיצה נוספת מוחקת את כל הכיתות, התלמידים והתחרות. אי אפשר לבטל.")) return; S = { classes: [], kids: {}, others: [], cur: null, created: T0() }; try { localStorage.removeItem(KEY); } catch { /* */ } go("students"); toast("כל הנתונים נמחקו מהדפדפן הזה"); }
  else if (b.id === "attach") { const k = S.classes.find((x) => x.id === $("attachCls").value), r = V.pending; if (!k || !r) return; r.code = k.code; addKid(k, r); V.pending = null; S.cur = k.id; save(); go(`student-${k.id}-${r.i}`); toast(`${r.n} נוסף לכיתה ${k.name}`); }
});
function day(b, pin) { const c = cur(), id = location.hash.slice(1).replace(/^student-[a-z0-9]+-/, ""), s = c && kidsOf(c).find((x) => x.i === id); if (!s) return; $("dcap").textContent = dayCap(s, +b.dataset.day); if (pin) app.querySelectorAll("[data-day]").forEach((x) => x.setAttribute("aria-pressed", x === b)); }
for (const ev of ["mouseover", "focusin"]) app.addEventListener(ev, (e) => { const a = e.target.closest("[data-cap]"); if (a) $("cap").textContent = a.dataset.cap; const p = e.target.closest("[data-mcap]"); if (p) $("mcap").textContent = p.dataset.mcap; const d = e.target.closest("[data-day]"); if (d) day(d); });
app.addEventListener("input", (e) => { if (e.target.id === "q") { V.q = e.target.value; list(); } });
app.addEventListener("change", (e) => { if (e.target.id === "sort") { V.sort = e.target.value; list(); } else if (e.target.id === "ngrade") lvlOpts(); });
app.addEventListener("submit", (e) => {
  e.preventDefault();
  if (e.target.id !== "newc") return;
  const n = cleanText($("nname").value, 14), err = (t) => { $("nerr").textContent = t; };
  if (!n) return err("צריך לתת שם לכיתה.");
  if (S.classes.some((c) => c.name === n)) return err("כבר יש כיתה בשם הזה.");
  const p = V.pending, code = p && !S.classes.some((c) => c.code === p.code) ? p.code : newCode();
  const c = { id: rid(8), name: n, school: cleanText(($("nschool") || {}).value, 30), g: +$("ngrade").value, lvl: +($("nlvl").value || 4), code, made: T0() };
  S.classes.push(c); S.cur = c.id;
  if (p) { p.code = code; addKid(c, p); V.pending = null; save(); go(`student-${c.id}-${p.i}`); toast(`כיתה ${n} נפתחה, ו-${p.n} בתוכה`); }
  else { save(); go("invite"); toast(`כיתה ${n} נפתחה. עכשיו שולחים את ההודעה לתלמידים`); }
});
let rw = innerWidth; addEventListener("resize", () => { if (innerWidth !== rw) { rw = innerWidth; photo(); drawMap(); } });

/* ---------- התחלה ---------- */
load();
fetch("catalog.json?v=1").then((r) => r.json()).then((d) => { if (d && d.v === 1) CAT = d; }).catch(() => { /* בלי המפה הנושאים יוצגו לפי המזהה */ }).finally(() => {
  ping("teacher");
  if (!takeHash()) render(false); else render(true);
});
})();
