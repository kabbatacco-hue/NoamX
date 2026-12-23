// NoamX – תפריט נגישות לדפי המידע ולאתר המותג. ההגדרות משותפות לאפליקציה ונשמרות רק במכשיר
(function () {
  var KEY = "noamx-a11y";
  var STEPS = ["רגיל", "גדול", "גדול מאוד", "הכי גדול"];
  var root = document.documentElement;
  var me = document.currentScript;
  var STATEMENT = (me && me.getAttribute("data-statement")) || "./accessibility.html";

  function read() {
    try {
      var o = JSON.parse(localStorage.getItem(KEY) || "{}");
      var t = Number(o.text);
      return {
        text: t >= 0 && t <= 3 && Math.floor(t) === t ? t : 0,
        contrast: o.contrast === true,
        readable: o.readable === true,
        noMotion: o.noMotion === true,
        links: o.links === true,
        noTimer: o.noTimer === true,
      };
    } catch (e) {
      return { text: 0, contrast: false, readable: false, noMotion: false, links: false, noTimer: false };
    }
  }
  var s = read();

  function apply() {
    if (s.text > 0) root.setAttribute("data-a11y-text", String(s.text));
    else root.removeAttribute("data-a11y-text");
    root.classList.toggle("a11y-contrast", s.contrast);
    root.classList.toggle("a11y-readable", s.readable);
    root.classList.toggle("a11y-nomotion", s.noMotion);
    root.classList.toggle("a11y-links", s.links);
  }
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(s));
    } catch (e) {}
  }
  apply();

  function el(tag, attrs, text) {
    var n = document.createElement(tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (text) n.textContent = text;
    return n;
  }

  function build() {
    var btn = el("button", { type: "button", class: "nx-a11y-btn", "aria-label": "תפריט נגישות", "aria-haspopup": "dialog", "aria-expanded": "false", title: "נגישות" });
    btn.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="16" cy="4" r="1"/><path d="m18 19 1-7-6 1"/><path d="m5 8 3-3 5.5 3-2.36 3.5"/><path d="M4.24 14.5a5 5 0 0 0 6.88 6"/><path d="M13.76 17.5a5 5 0 0 0-6.88-6"/></svg>';

    var panel = el("div", { class: "nx-a11y-panel", role: "dialog", "aria-modal": "false", "aria-labelledby": "nx-a11y-title", hidden: "" });
    var head = el("div", { class: "nx-a11y-head" });
    head.appendChild(el("h2", { id: "nx-a11y-title" }, "נגישות"));
    var close = el("button", { type: "button", class: "nx-a11y-close", "aria-label": "סגירת תפריט הנגישות" }, "✕");
    head.appendChild(close);
    panel.appendChild(head);

    var size = el("div", { class: "nx-a11y-size" });
    var minus = el("button", { type: "button", "aria-label": "הקטנת טקסט" }, "−");
    var label = el("span", { "aria-live": "polite" });
    var plus = el("button", { type: "button", "aria-label": "הגדלת טקסט" }, "+");
    size.appendChild(el("span", { class: "nx-a11y-lbl" }, "גודל טקסט"));
    size.appendChild(minus);
    size.appendChild(label);
    size.appendChild(plus);
    panel.appendChild(size);

    var toggles = [
      ["contrast", "ניגודיות גבוהה"],
      ["readable", "גופן קריא ומרווח"],
      ["noMotion", "עצירת אנימציות"],
      ["links", "הדגשת קישורים וכפתורים"],
    ];
    var tBtns = {};
    toggles.forEach(function (t) {
      var b = el("button", { type: "button", role: "switch", class: "nx-a11y-toggle" }, t[1]);
      b.addEventListener("click", function () {
        s[t[0]] = !s[t[0]];
        save();
        apply();
        sync();
      });
      tBtns[t[0]] = b;
      panel.appendChild(b);
    });
    var reset = el("button", { type: "button", class: "nx-a11y-reset" }, "איפוס הגדרות הנגישות");
    panel.appendChild(reset);
    var note = el("p", { class: "nx-a11y-note" }, "ההגדרות נשמרות רק במכשיר הזה. ");
    var link = el("a", { href: STATEMENT }, "הצהרת נגישות");
    note.appendChild(link);
    panel.appendChild(note);

    function sync() {
      label.textContent = STEPS[s.text];
      minus.disabled = s.text === 0;
      plus.disabled = s.text === 3;
      for (var k in tBtns) tBtns[k].setAttribute("aria-checked", s[k] ? "true" : "false");
    }
    minus.addEventListener("click", function () {
      if (s.text > 0) s.text--;
      save();
      apply();
      sync();
    });
    plus.addEventListener("click", function () {
      if (s.text < 3) s.text++;
      save();
      apply();
      sync();
    });
    reset.addEventListener("click", function () {
      s = { text: 0, contrast: false, readable: false, noMotion: false, links: false, noTimer: false };
      save();
      apply();
      sync();
    });

    function setOpen(v) {
      if (v) panel.removeAttribute("hidden");
      else panel.setAttribute("hidden", "");
      btn.setAttribute("aria-expanded", v ? "true" : "false");
      if (v) close.focus();
      else btn.focus();
    }
    btn.addEventListener("click", function () {
      setOpen(panel.hasAttribute("hidden"));
    });
    close.addEventListener("click", function () {
      setOpen(false);
    });
    panel.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setOpen(false);
    });
    sync();
    document.body.appendChild(btn);
    document.body.appendChild(panel);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();
