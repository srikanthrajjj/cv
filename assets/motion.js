/* Motion examples for srikanthgowda.vercel.app
   Designed by Srikanth. Coded with AI (Claude), then tuned by hand. */
(function () {
  "use strict";
  var RM = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  var FONT = 'Geist, system-ui, -apple-system, "Segoe UI", sans-serif';

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function easeIO(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function approach(c, t, dt, tau) { return c + (t - c) * (1 - Math.exp(-dt / tau)); }
  function rng(seed) { return function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }
  function gauss(p, m, s) { var d = (p - m) / s; return Math.exp(-d * d); }

  /* Canvas that keeps its backing store matched to CSS size */
  function Surface(cv, onResize) {
    var self = this;
    this.cv = cv; this.ctx = cv.getContext("2d"); this.w = 1; this.h = 1;
    function fit() {
      var r = cv.getBoundingClientRect();
      var w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
      if (w === self.w && h === self.h && cv.width === Math.round(w * DPR)) return;
      self.w = w; self.h = h;
      cv.width = Math.round(w * DPR); cv.height = Math.round(h * DPR);
      self.ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      if (onResize && self.ready) onResize(w, h);
    }
    this.fit = fit;
    fit();
    this.ready = true;
    if (window.ResizeObserver) new ResizeObserver(fit).observe(cv);
  }

  function Loop(step) {
    var raf = 0, last = 0, on = false;
    function tick(now) {
      if (!on) return;
      var dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
      last = now;
      step(dt, now / 1000);
      raf = requestAnimationFrame(tick);
    }
    this.start = function () { if (on) return; on = true; last = 0; raf = requestAnimationFrame(tick); };
    this.stop = function () { on = false; cancelAnimationFrame(raf); };
  }

  function countTo(el, to, ms) {
    var from = parseFloat(el.textContent.replace(/,/g, "")) || 0;
    if (el._raf) cancelAnimationFrame(el._raf);
    if (RM || from === to) { el.textContent = Math.round(to).toLocaleString("en-US"); return; }
    var t0 = performance.now();
    (function f(now) {
      var k = clamp((now - t0) / ms, 0, 1), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(from + (to - from) * e).toLocaleString("en-US");
      if (k < 1) el._raf = requestAnimationFrame(f);
    })(t0);
  }

  var demos = {};

  /* 1. Wardio: a patient monitor that answers the student's decision */
  demos.monitor = function (fig) {
    var vm = fig.querySelector(".vm"), fb = fig.querySelector(".vm__fb"), alarm = fig.querySelector(".vm__alarm");
    var heart = fig.querySelector(".vm__heart"), btns = fig.querySelectorAll(".vm__choices button");
    var out = {}; fig.querySelectorAll("[data-k]").forEach(function (n) { out[n.getAttribute("data-k")] = n; });
    var START = { hr: 128, sp: 86, sys: 104, dia: 66 };
    var PLAN = {
      o2: { t: { hr: 92, sp: 97, sys: 118, dia: 76 }, tau: 2.2, tone: "ok", msg: "Right call. Oxygen first, then look for the cause." },
      fluids: { t: { hr: 121, sp: 87, sys: 112, dia: 70 }, tau: 2.4, tone: "warn", msg: "Not yet. Oxygen is the problem, so fix that first." },
      wait: { t: { hr: 146, sp: 79, sys: 92, dia: 56 }, tau: 3, tone: "bad", msg: "Getting worse. Low oxygen can't wait." }
    };
    var cur, tgt, tau, picked, phase, x, prev, shown, fbTimer;
    var surf = new Surface(fig.querySelector(".vm__cv"), function () { x = 0; prev = null; if (RM) still(); });
    var ctx = surf.ctx;

    function ecg(p) { return 0.12 * gauss(p, 0.16, 0.028) - 0.12 * gauss(p, 0.285, 0.009) + gauss(p, 0.3, 0.01) - 0.3 * gauss(p, 0.318, 0.011) + 0.32 * gauss(p, 0.56, 0.05); }
    function pleth(p) { p = ((p % 1) + 1) % 1; return (p < 0.42 ? gauss(p, 0.42, 0.11) : gauss(p, 0.42, 0.2)) + 0.25 * gauss(p, 0.7, 0.05); }

    function setNums(force) {
      ["hr", "sp", "sys", "dia"].forEach(function (k) {
        var v = Math.round(k === "sp" ? Math.min(cur[k], 100) : cur[k]);
        if (force || shown[k] !== v) { shown[k] = v; out[k].textContent = v; }
      });
      var a = cur.sp < 90 ? "SpO₂ low" : cur.hr > 135 ? "Heart rate high" : "";
      if (alarm.textContent !== a) { alarm.textContent = a; vm.classList.toggle("is-alarm", !!a); }
    }
    function reset() {
      cur = Object.assign({}, START); tgt = Object.assign({}, START); tau = 2; picked = null;
      phase = 0; x = 0; prev = null; shown = {};
      clearTimeout(fbTimer);
      fb.textContent = "Pick a treatment and watch the monitor."; vm.removeAttribute("data-tone");
      btns.forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
      ctx.clearRect(0, 0, surf.w, surf.h);
      setNums(true);
      if (RM) still();
    }
    function beat() {
      if (heart.animate) heart.animate([{ transform: "scale(1)", opacity: 0.6 }, { transform: "scale(1.45)", opacity: 1 }, { transform: "scale(1)", opacity: 0.6 }], { duration: 260, easing: "ease-out" });
    }
    function geom() {
      var H = surf.h;
      return { speed: surf.w / 4.2, eM: H * 0.3, eA: H * 0.24, pM: H * 0.86, pA: H * 0.26 };
    }
    function sample(p, g) {
      var perf = clamp((cur.sp - 74) / 24, 0.3, 1);
      return { e: g.eM - (ecg(p) + (Math.random() - 0.5) * 0.025) * g.eA, l: g.pM - pleth(p - 0.1) * g.pA * perf };
    }
    function stroke(pts, key, color) {
      ctx.beginPath();
      for (var i = 0; i < pts.length; i++) { if (i === 0) ctx.moveTo(pts[i].x, pts[i][key]); else ctx.lineTo(pts[i].x, pts[i][key]); }
      ctx.strokeStyle = color; ctx.shadowColor = color; ctx.stroke();
    }
    function style() { ctx.lineWidth = 1.8; ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.shadowBlur = 6; }
    function still() {
      var g = geom(), pts = [], ph = 0;
      ctx.clearRect(0, 0, surf.w, surf.h); style();
      for (var px = 0; px <= surf.w; px += 2) { ph += (2 / g.speed) * cur.hr / 60; var s = sample(ph % 1, g); pts.push({ x: px, e: s.e, l: s.l }); }
      stroke(pts, "e", "#3BE08F"); stroke(pts, "l", "#43C6F2"); ctx.shadowBlur = 0;
    }
    function step(dt, t) {
      var drift = picked ? 0 : Math.sin(t * 0.8) * 0.9;
      for (var k in cur) cur[k] = approach(cur[k], tgt[k] + (k === "sp" ? drift : 0), dt, tau);
      setNums();
      var g = geom(), adv = g.speed * dt, pts = prev ? [prev] : [];
      style();
      while (adv > 0) {
        var d = Math.min(2, adv); adv -= d;
        var old = phase; phase += (d / g.speed) * cur.hr / 60;
        if (Math.floor(phase - 0.3) > Math.floor(old - 0.3)) beat();
        x += d;
        var s = sample(phase % 1, g);
        if (x >= surf.w) {
          if (pts.length > 1) { stroke(pts, "e", "#3BE08F"); stroke(pts, "l", "#43C6F2"); }
          x = 0; pts = []; ctx.clearRect(0, 0, 18, surf.h);
        }
        pts.push({ x: x, e: s.e, l: s.l });
      }
      if (pts.length > 1) { stroke(pts, "e", "#3BE08F"); stroke(pts, "l", "#43C6F2"); }
      prev = pts[pts.length - 1];
      ctx.shadowBlur = 0;
      ctx.clearRect(x + 2, 0, 16, surf.h);
    }
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        var key = b.getAttribute("data-c"), c = PLAN[key];
        if (picked === key) return;
        picked = key; tgt = Object.assign({}, c.t); tau = c.tau;
        btns.forEach(function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
        vm.removeAttribute("data-tone"); fb.textContent = "Watching the patient…";
        clearTimeout(fbTimer);
        if (RM) { cur = Object.assign({}, c.t); setNums(true); still(); }
        fbTimer = setTimeout(function () { if (picked === key) { fb.textContent = c.msg; vm.setAttribute("data-tone", c.tone); } }, RM ? 0 : 1500);
      });
    });
    reset();
    var loop = new Loop(step);
    return { start: function () { surf.fit(); if (!RM) loop.start(); }, stop: loop.stop, replay: reset };
  };

  /* 2. Mitra: a sentence breaks apart and builds the app */
  demos.build = function (fig) {
    var stage = fig.querySelector(".mo__stage"), text = fig.querySelector(".bd__text");
    var send = fig.querySelector(".bd__send"), app = fig.querySelector(".bd__app"), status = fig.querySelector(".bd__status");
    var slots = {}; fig.querySelectorAll("[data-slot]").forEach(function (s) { slots[s.getAttribute("data-slot")] = s; });
    var fields = fig.querySelectorAll(".bd__field");
    var P = [
      { parts: ["Build an ", ["onboarding request", "what"], " with ", ["manager approval", "who"], " and a ", ["3 day SLA", "sla"], "."], fields: ["Full name", "Start date", "Laptop needed"] },
      { parts: ["Make a ", ["laptop request", "what"], " that needs ", ["IT approval", "who"], " within a ", ["2 day SLA", "sla"], "."], fields: ["Model", "Reason", "Cost centre"] },
      { parts: ["Create a ", ["travel request", "what"], " with ", ["budget approval", "who"], " and a ", ["5 day SLA", "sla"], "."], fields: ["Destination", "Dates", "Ticket"] }
    ];
    var run = 0, idx = 0, caret = document.createElement("span");
    caret.className = "bd__caret";
    function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
    function clearAll() {
      text.innerHTML = ""; text.classList.remove("is-marked", "is-out"); app.classList.remove("is-out", "flow-on");
      send.classList.remove("is-sent"); status.classList.remove("on");
      Object.keys(slots).forEach(function (k) { slots[k].classList.remove("is-filled", "is-pending", "tick"); slots[k].querySelector(".v").textContent = ""; });
      fields.forEach(function (f) { f.classList.remove("on"); f.querySelector("span").textContent = ""; });
      stage.querySelectorAll(".bd__fly").forEach(function (n) { n.remove(); });
    }
    function chars(parent, str) {
      for (var i = 0; i < str.length; i++) { var c = document.createElement("span"); c.className = "ch"; c.textContent = str[i]; parent.appendChild(c); }
    }
    function buildText(p) {
      p.parts.forEach(function (part) {
        if (typeof part === "string") chars(text, part);
        else { var m = document.createElement("mark"); m.setAttribute("data-to", part[1]); chars(m, part[0]); text.appendChild(m); }
      });
      text.insertBefore(caret, text.firstChild);
    }
    function landed(key, p, id) {
      var s = slots[key];
      s.classList.remove("is-pending"); s.classList.add("is-filled");
      if (s.animate && !RM) s.animate([{ transform: "scale(.9)" }, { transform: "scale(1.06)" }, { transform: "scale(1)" }], { duration: 420, easing: "cubic-bezier(.3,1.5,.6,1)" });
      if (key === "what") fields.forEach(function (f, i) {
        setTimeout(function () { if (run !== id) return; f.querySelector("span").textContent = p.fields[i]; f.classList.add("on"); }, RM ? 0 : 120 + i * 140);
      });
      if (key === "who") app.classList.add("flow-on");
      if (key === "sla") s.classList.add("tick");
    }
    function fly(m, p, id) {
      var key = m.getAttribute("data-to"), s = slots[key];
      s.querySelector(".v").textContent = key === "sla" ? m.textContent : cap(m.textContent);
      s.classList.add("is-pending");
      m.classList.add("is-gone");
      if (RM || !Element.prototype.animate) { landed(key, p, id); return; }
      var sr = stage.getBoundingClientRect(), a = m.getBoundingClientRect(), b = s.getBoundingClientRect();
      var chip = document.createElement("span");
      chip.className = "bd__fly bd__fly--" + key; chip.textContent = m.textContent;
      stage.appendChild(chip);
      var cw = chip.offsetWidth, ch = chip.offsetHeight;
      var x0 = a.left - sr.left + a.width / 2 - cw / 2, y0 = a.top - sr.top + a.height / 2 - ch / 2;
      var x2 = b.left - sr.left + b.width / 2 - cw / 2, y2 = b.top - sr.top + b.height / 2 - ch / 2;
      var x1 = (x0 + x2) / 2 + (x2 > x0 ? -30 : 30), y1 = Math.min(y0, y2) - 46;
      var kf = [], N = 28;
      for (var i = 0; i <= N; i++) {
        var u = easeIO(i / N), iu = 1 - u;
        var px = iu * iu * x0 + 2 * iu * u * x1 + u * u * x2, py = iu * iu * y0 + 2 * iu * u * y1 + u * u * y2;
        var lift = Math.sin(Math.PI * u);
        kf.push({ transform: "translate(" + px.toFixed(1) + "px," + py.toFixed(1) + "px) rotate(" + (-5 * lift).toFixed(2) + "deg) scale(" + (1 + 0.1 * lift).toFixed(3) + ")", boxShadow: "0 " + (2 + 14 * lift).toFixed(1) + "px " + (6 + 22 * lift).toFixed(1) + "px rgba(22,24,29," + (0.08 + 0.14 * lift).toFixed(3) + ")" });
      }
      var an = chip.animate(kf, { duration: 860, easing: "linear", fill: "forwards" });
      an.onfinish = function () { chip.remove(); if (run === id) landed(key, p, id); };
    }
    function play() {
      var id = ++run;
      function wait(ms) { return new Promise(function (res, rej) { setTimeout(function () { if (run === id) res(); else rej(0); }, RM ? 0 : ms); }); }
      (async function () {
        for (;;) {
          var p = P[idx % P.length];
          clearAll(); buildText(p);
          await wait(450);
          var cs = text.querySelectorAll(".ch");
          for (var i = 0; i < cs.length; i++) {
            cs[i].classList.add("on"); cs[i].parentNode.insertBefore(caret, cs[i].nextSibling);
            if (!RM) await wait(cs[i].textContent === " " ? 26 : 30 + Math.random() * 34);
          }
          await wait(380);
          send.classList.add("is-sent");
          await wait(260);
          text.classList.add("is-marked");
          await wait(700);
          var ms = text.querySelectorAll("mark");
          for (var j = 0; j < ms.length; j++) { fly(ms[j], p, id); await wait(240); }
          await wait(1300);
          status.classList.add("on");
          if (RM) return;
          await wait(2800);
          app.classList.add("is-out"); text.classList.add("is-out"); status.classList.remove("on");
          await wait(520);
          idx++;
        }
      })().catch(function () {});
    }
    clearAll(); buildText(P[0]);
    var on = false;
    return {
      start: function () { if (on) return; on = true; play(); },
      stop: function () { on = false; run++; },
      replay: function () { idx = 0; on = true; play(); }
    };
  };

  /* 3. Experts Roster: filters with weight */
  demos.roster = function (fig) {
    var chips = Array.prototype.slice.call(fig.querySelectorAll(".rs__chip"));
    var countB = fig.querySelector(".rs__count b"), countS = fig.querySelector(".rs__count span");
    var COLORS = ["#2F48F5", "#18865A", "#C77A06", "#7C5CCF"];
    var FIRST = ["Amina", "Lucas", "Priya", "Omar", "Sofia", "Kwame", "Mei", "Diego", "Fatima", "Jonas", "Aisha", "Tomas", "Leila", "Samuel", "Nadia", "Arjun", "Elena", "Yusuf", "Grace", "Hana", "Ibrahim", "Clara", "Kofi", "Ana"];
    var R = rng(11), people = [], i;
    for (i = 0; i < 72; i++) {
      var r1 = R(), f = r1 < 0.3 ? 0 : r1 < 0.55 ? 1 : r1 < 0.78 ? 2 : 3;
      people.push({ id: i, f: f, fr: R() < 0.36, em: R() < 0.4, tr: R() < 0.55, name: FIRST[i % FIRST.length] + " " + "ABDKLMNORST".charAt(Math.floor(R() * 11)) + ".",
        x: 0, y: 0, vx: 0, vy: 0, r: 0, a: 0, tx: 0, ty: 0, tr_: 6, ta: 1, match: true, card: false, delay: 0, seed: R() * 6.28 });
    }
    var keyed = null;
    people.forEach(function (p) { if (p.fr && p.f === 0 && p.em && p.tr) { if (keyed) p.tr = false; else keyed = p; } });
    if (!keyed) { keyed = people[4]; keyed.fr = keyed.em = keyed.tr = true; keyed.f = 0; }
    var active = {}, user = false, auto = 0, autoT = 0, started = false;
    var SEQ = [[[], 1700], [["fr"], 2300], [["fr", "f0"], 2300], [["fr", "f0", "em"], 2600], [["fr", "f0", "em", "tr"], 3400]];
    var surf = new Surface(fig.querySelector(".rs__cv"), function () { layout(true); if (RM) draw(0); });
    var ctx = surf.ctx;

    function matches(p) {
      return (!active.fr || p.fr) && (!active.f0 || p.f === 0) && (!active.em || p.em) && (!active.tr || p.tr);
    }
    function layout(snap) {
      var W = surf.w, H = surf.h;
      var M = [], N = [];
      people.forEach(function (p) { p.match = matches(p); (p.match ? M : N).push(p); });
      var byField = function (a, b) { return a.f - b.f || a.id - b.id; };
      M.sort(byField); N.sort(byField);
      var n = M.length, card = n <= 5;
      var floorRows = N.length ? Math.ceil(N.length / Math.max(1, Math.floor((W - 24) / 9))) : 0;
      var floorH = floorRows ? floorRows * 9 + 14 : 0;
      var areaH = H - floorH;
      if (card) {
        var cell = Math.min(108, (W - 16) / Math.max(n, 1));
        M.forEach(function (p, i) { p.tx = W / 2 + (i - (n - 1) / 2) * cell; p.ty = areaH / 2 - 10; p.tr_ = 18; p.card = true; });
      } else {
        var r = n > 30 ? 6 : 8.5, c = r * 2 + (n > 30 ? 8 : 12);
        var cols = Math.max(1, Math.min(n, Math.floor((W - 24) / c))), rows = Math.ceil(n / cols);
        var gx = (W - cols * c) / 2 + c / 2, gy = (areaH - rows * c) / 2 + c / 2;
        M.forEach(function (p, i) { p.tx = gx + (i % cols) * c; p.ty = gy + Math.floor(i / cols) * c; p.tr_ = r; p.card = false; });
      }
      var per = Math.max(1, Math.floor((W - 24) / 9)), used = Math.min(per, N.length), fx = (W - used * 9) / 2 + 4.5;
      N.forEach(function (p, i) { p.tx = fx + (i % per) * 9; p.ty = H - 8 - Math.floor(i / per) * 9; p.tr_ = 3; p.card = false; });
      people.forEach(function (p, i) {
        p.ta = p.match ? 1 : 0.3;
        p.delay = snap ? 0 : (p.match ? 0.12 : 0) + Math.random() * 0.22;
        if (snap) { p.x = p.tx; p.y = p.ty; p.vx = p.vy = 0; p.r = p.tr_; p.a = p.ta; }
      });
      countTo(countB, n, 600);
      countS.textContent = n === 1 ? "expert" : "experts";
      fig.querySelector(".rs").classList.toggle("is-few", card);
    }
    function apply(keys) {
      active = {}; keys.forEach(function (k) { active[k] = true; });
      chips.forEach(function (c) { c.setAttribute("aria-pressed", active[c.getAttribute("data-k")] ? "true" : "false"); });
      layout(RM);
      if (RM) draw(0);
    }
    function scatter() {
      var W = surf.w, H = surf.h, R2 = rng(3);
      people.forEach(function (p) { p.x = W / 2 + (R2() - 0.5) * W * 0.9; p.y = H / 2 + (R2() - 0.5) * H * 0.8; p.vx = (R2() - 0.5) * 300; p.vy = (R2() - 0.5) * 300; p.r = 0; p.a = 0; });
    }
    function physics(dt) {
      for (var i = 0; i < people.length; i++) {
        var p = people[i];
        p.r = approach(p.r, p.tr_, dt, 0.16); p.a = approach(p.a, p.ta, dt, 0.22);
        if (p.delay > 0) { p.delay -= dt; continue; }
        if (p.match) {
          p.vx += (110 * (p.tx - p.x) - 13 * p.vx) * dt;
          p.vy += (110 * (p.ty - p.y) - 13 * p.vy) * dt;
        } else {
          p.vx += (48 * (p.tx - p.x) - 9 * p.vx) * dt;
          p.vy += 2400 * dt;
        }
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (!p.match && p.y > p.ty) { p.y = p.ty; p.vy = Math.abs(p.vy) < 60 ? 0 : -p.vy * 0.36; }
      }
    }
    function draw(t) {
      var W = surf.w, H = surf.h;
      ctx.clearRect(0, 0, W, H);
      for (var pass = 0; pass < 2; pass++) {
        for (var i = 0; i < people.length; i++) {
          var p = people[i];
          if ((pass === 0) === p.match || p.a < 0.01 || p.r < 0.2) continue;
          var wob = p.match && !p.card && !RM ? Math.sin(t * 1.4 + p.seed) * 0.7 : 0;
          ctx.globalAlpha = p.a;
          ctx.fillStyle = COLORS[p.f];
          ctx.beginPath(); ctx.arc(p.x, p.y + wob, p.r, 0, 6.2832); ctx.fill();
          if (p.card && p.r > 11) {
            var k = clamp((p.r - 11) / 7, 0, 1);
            ctx.globalAlpha = p.a * k;
            ctx.fillStyle = "#fff"; ctx.beginPath();
            if (ctx.roundRect) ctx.roundRect(p.x - 46, p.y - p.r - 12, 92, p.r * 2 + 62, 14); else ctx.rect(p.x - 46, p.y - p.r - 12, 92, p.r * 2 + 62);
            ctx.shadowColor = "rgba(22,24,29,.12)"; ctx.shadowBlur = 18 * k; ctx.shadowOffsetY = 6 * k; ctx.fill();
            ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
            ctx.fillStyle = COLORS[p.f]; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
            ctx.fillStyle = "#fff"; ctx.font = "600 " + Math.round(p.r * 0.72) + "px " + FONT;
            ctx.textAlign = "center"; ctx.textBaseline = "middle";
            ctx.fillText(p.name.charAt(0) + p.name.charAt(p.name.length - 2), p.x, p.y + 0.5);
            ctx.fillStyle = "#16181D"; ctx.font = "500 13px " + FONT;
            ctx.fillText(p.name, p.x, p.y + p.r + 16);
            ctx.fillStyle = "#5D626C"; ctx.font = "12px " + FONT;
            ctx.fillText(["Health", "Child protection", "Education", "Climate"][p.f], p.x, p.y + p.r + 32);
          }
        }
      }
      ctx.globalAlpha = 1;
    }
    function step(dt, t) {
      if (!user) {
        autoT += dt * 1000;
        if (autoT > SEQ[auto][1]) { autoT = 0; auto = (auto + 1) % SEQ.length; apply(SEQ[auto][0]); }
      }
      physics(dt); draw(t);
    }
    chips.forEach(function (c) {
      c.addEventListener("click", function () {
        user = true;
        var k = c.getAttribute("data-k"), keys = Object.keys(active).filter(function (x) { return x !== k; });
        if (!active[k]) keys.push(k);
        apply(keys);
      });
    });
    layout(true);
    var loop = new Loop(step);
    return {
      start: function () {
        surf.fit();
        if (!started) { started = true; if (!RM) { layout(false); scatter(); } }
        if (RM) { draw(0); return; }
        loop.start();
      },
      stop: loop.stop,
      replay: function () { user = false; auto = 0; autoT = 0; apply([]); if (!RM) scatter(); }
    };
  };

  /* 4. HomeSense: lights that follow you, and let go slowly */
  demos.home = function (fig) {
    var stage = fig.querySelector(".mo__stage"), txt = fig.querySelector(".hm__txt"), status = fig.querySelector(".hm__status");
    var ROOMS = [
      { n: "Living room", x: 0, y: 0, w: 52, h: 40 }, { n: "Kitchen", x: 52, y: 0, w: 48, h: 28 },
      { n: "Hallway", x: 52, y: 28, w: 48, h: 12 }, { n: "Bedroom", x: 0, y: 40, w: 44, h: 26 },
      { n: "Bathroom", x: 44, y: 40, w: 20, h: 26 }, { n: "Study", x: 64, y: 40, w: 36, h: 26 }
    ];
    ROOMS.forEach(function (r) { r.L = 0; r.seen = -9; r.ping = -9; });
    var WALLS = [[0, 0, 100, 0], [100, 0, 100, 66], [100, 66, 0, 66], [0, 66, 0, 0], [52, 0, 52, 31], [52, 37, 52, 40],
      [52, 28, 69, 28], [77, 28, 100, 28], [0, 40, 18, 40], [26, 40, 54, 40], [60, 40, 83, 40], [91, 40, 100, 40], [44, 40, 44, 66], [64, 40, 64, 66]];
    var FURN = [["r", 5, 6, 22, 7, 2], ["r", 11, 18, 10, 6, 1.5], ["r", 54, 2, 44, 4, 1], ["r", 66, 13, 14, 6, 1.5], ["r", 4, 45, 15, 17, 2], ["r", 46, 53, 9, 11, 3], ["r", 68, 43, 15, 6, 1], ["c", 75.5, 54, 2.8]];
    var PATH = [[24, 20, 1.3], [40, 30], [52, 34], [62, 34], [73, 33], [73, 24], [78, 13, 1.3], [73, 24], [73, 33], [87, 34], [87, 44], [83, 54, 1.3], [87, 44], [87, 34], [57, 34], [57, 44], [54, 54, 1.2], [57, 44], [57, 34], [46, 33], [22, 35], [22, 45], [21, 54, 1.3], [22, 45], [22, 35], [24, 20]];
    var seg = 0, segT = 0, dwell = 0, pos = { x: 24, y: 20 }, tgt = { x: 24, y: 20 }, trail = [], lastUser = -99, curRoom = null, clock = 0;
    var surf = new Surface(fig.querySelector(".hm__cv"), function () { if (RM) draw(); });
    var ctx = surf.ctx, S = 1, OX = 0, OY = 0;

    function frame() {
      var W = surf.w, H = surf.h, pad = 18, bottom = 44;
      S = Math.min((W - pad * 2) / 100, (H - pad - bottom - 8) / 66);
      OX = (W - 100 * S) / 2; OY = pad + (H - pad - bottom - 66 * S) / 2;
    }
    function roomAt(x, y) {
      for (var i = 0; i < ROOMS.length; i++) { var r = ROOMS[i]; if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return r; }
      return null;
    }
    function setStatus(r) {
      status.classList.add("is-swap");
      setTimeout(function () { txt.textContent = r.n + " light on"; status.classList.remove("is-swap"); }, RM ? 0 : 180);
    }
    function walk(dt) {
      if (dwell > 0) { dwell -= dt; return; }
      var a = PATH[seg], b = PATH[(seg + 1) % PATH.length];
      var len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      segT += (16 * dt) / len;
      if (segT >= 1) { segT = 0; seg = (seg + 1) % PATH.length; if (PATH[seg][2]) dwell = PATH[seg][2]; a = PATH[seg]; b = a; }
      tgt.x = a[0] + (b[0] - a[0]) * segT; tgt.y = a[1] + (b[1] - a[1]) * segT;
    }
    function update(dt) {
      clock += dt;
      if (clock - lastUser > 3.2) walk(dt);
      pos.x = approach(pos.x, tgt.x, dt, clock - lastUser > 3.2 ? 0.09 : 0.14);
      pos.y = approach(pos.y, tgt.y, dt, clock - lastUser > 3.2 ? 0.09 : 0.14);
      trail.unshift({ x: pos.x, y: pos.y }); if (trail.length > 26) trail.pop();
      var r = roomAt(pos.x, pos.y);
      if (r) { r.seen = clock; if (r !== curRoom) { curRoom = r; r.ping = clock; setStatus(r); } }
      ROOMS.forEach(function (q) {
        var want = clock - q.seen < 1.4 ? 1 : 0;
        q.L = approach(q.L, want, dt, want > q.L ? 0.22 : 1.5);
      });
    }
    function P(x, y) { return [OX + x * S, OY + y * S]; }
    function draw() {
      var W = surf.w, H = surf.h;
      ctx.clearRect(0, 0, W, H);
      ROOMS.forEach(function (r) {
        if (r.L < 0.004) return;
        var a = P(r.x, r.y), cx = OX + (r.x + r.w / 2) * S, cy = OY + (r.y + r.h / 2) * S, rad = Math.max(r.w, r.h) * S * 0.85;
        ctx.save(); ctx.beginPath(); ctx.rect(a[0], a[1], r.w * S, r.h * S); ctx.clip();
        ctx.fillStyle = "rgba(255,214,160," + (0.05 * r.L).toFixed(3) + ")"; ctx.fillRect(a[0], a[1], r.w * S, r.h * S);
        var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
        g.addColorStop(0, "rgba(255,196,120," + (0.5 * r.L).toFixed(3) + ")");
        g.addColorStop(0.5, "rgba(255,170,90," + (0.16 * r.L).toFixed(3) + ")");
        g.addColorStop(1, "rgba(255,160,80,0)");
        ctx.fillStyle = g; ctx.fillRect(a[0], a[1], r.w * S, r.h * S);
        ctx.restore();
      });
      ctx.lineWidth = 1.2;
      FURN.forEach(function (f) {
        var r = roomAt(f[1] + 0.5, f[2] + 0.5), L = r ? r.L : 0;
        ctx.strokeStyle = "rgba(255,236,210," + (0.1 + 0.34 * L).toFixed(3) + ")";
        ctx.beginPath();
        if (f[0] === "r") { var a = P(f[1], f[2]); ctx.roundRect ? ctx.roundRect(a[0], a[1], f[3] * S, f[4] * S, f[5] * S) : ctx.rect(a[0], a[1], f[3] * S, f[4] * S); }
        else { var c = P(f[1], f[2]); ctx.arc(c[0], c[1], f[3] * S, 0, 6.2832); }
        ctx.stroke();
      });
      ctx.lineCap = "round";
      WALLS.forEach(function (w, i) {
        var a = P(w[0], w[1]), b = P(w[2], w[3]);
        ctx.strokeStyle = i < 4 ? "#5B6475" : "#454D5C"; ctx.lineWidth = i < 4 ? 3 : 2;
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      });
      ctx.textAlign = "left"; ctx.textBaseline = "top"; ctx.font = "500 11px " + FONT;
      ROOMS.forEach(function (r) {
        var a = P(r.x, r.y);
        if (r.h * S > 30) { ctx.fillStyle = "rgba(255,255,255," + (0.3 + 0.5 * r.L).toFixed(3) + ")"; ctx.fillText(r.n, a[0] + 7, a[1] + 6); }
        var s = P(r.x + r.w - 2.4, r.y + 2.4), age = clock - r.ping;
        ctx.fillStyle = r.L > 0.5 ? "#4ADE80" : "rgba(255,255,255,.25)";
        ctx.beginPath(); ctx.arc(s[0], s[1], 2, 0, 6.2832); ctx.fill();
        if (age < 1.1 && !RM) {
          ctx.strokeStyle = "rgba(74,222,128," + (0.7 * (1 - age / 1.1)).toFixed(3) + ")"; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(s[0], s[1], 2 + age * 16, 0, 6.2832); ctx.stroke();
        }
      });
      if (!RM) for (var i = trail.length - 1; i > 0; i -= 2) {
        var q = P(trail[i].x, trail[i].y);
        ctx.fillStyle = "rgba(255,255,255," + (0.18 * (1 - i / trail.length)).toFixed(3) + ")";
        ctx.beginPath(); ctx.arc(q[0], q[1], 3 * (1 - i / trail.length) + 0.5, 0, 6.2832); ctx.fill();
      }
      var p = P(pos.x, pos.y), br = RM ? 0 : Math.sin(clock * 3) * 1.6;
      ctx.strokeStyle = "rgba(255,255,255,.22)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(p[0], p[1], 10 + br, 0, 6.2832); ctx.stroke();
      ctx.shadowColor = "rgba(255,255,255,.8)"; ctx.shadowBlur = 10; ctx.fillStyle = "#fff";
      ctx.beginPath(); ctx.arc(p[0], p[1], 4.5, 0, 6.2832); ctx.fill(); ctx.shadowBlur = 0;
    }
    function toPlan(e) {
      var r = surf.cv.getBoundingClientRect();
      return { x: clamp((e.clientX - r.left - OX) / S, 1, 99), y: clamp((e.clientY - r.top - OY) / S, 1, 65) };
    }
    stage.addEventListener("pointermove", function (e) { if (e.pointerType !== "mouse") return; var q = toPlan(e); tgt.x = q.x; tgt.y = q.y; lastUser = clock; });
    stage.addEventListener("pointerdown", function (e) { var q = toPlan(e); tgt.x = q.x; tgt.y = q.y; lastUser = clock; if (RM) { pos.x = q.x; pos.y = q.y; update(0); ROOMS.forEach(function (r) { r.L = r === curRoom ? 1 : 0; }); draw(); } });
    function reset() {
      seg = 0; segT = 0; dwell = 0.8; pos = { x: 24, y: 20 }; tgt = { x: 24, y: 20 }; trail = []; lastUser = -99; curRoom = null; clock = 0;
      ROOMS.forEach(function (r) { r.L = 0; r.seen = -9; r.ping = -9; });
      frame(); update(0.016);
      if (RM) { ROOMS[0].L = 1; draw(); }
    }
    var loop = new Loop(function (dt) { frame(); update(dt); draw(); });
    reset();
    return { start: function () { surf.fit(); frame(); if (RM) draw(); else loop.start(); }, stop: loop.stop, replay: reset };
  };

  /* 5. UN travel: route draws, checks resolve along the way */
  demos.globe = function (fig) {
    var stage = fig.querySelector(".mo__stage");
    var elA = fig.querySelector(".gl__a"), elB = fig.querySelector(".gl__b"), dist = fig.querySelector(".gl__dist b");
    var rows = fig.querySelectorAll(".gl__checks li"), stat = fig.querySelector(".gl__status"), panel = fig.querySelector(".gl__panel");
    var raw = atob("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"), n = raw.length / 4, LAND = new Float32Array(n * 3);
    for (var i = 0; i < n; i++) {
      var la = (raw.charCodeAt(i * 4) | (raw.charCodeAt(i * 4 + 1) << 8)); if (la > 32767) la -= 65536;
      var lo = (raw.charCodeAt(i * 4 + 2) | (raw.charCodeAt(i * 4 + 3) << 8)); if (lo > 32767) lo -= 65536;
      la = la / 100 * Math.PI / 180; lo = lo / 100 * Math.PI / 180;
      LAND[i * 3] = Math.sin(la); LAND[i * 3 + 1] = Math.cos(la); LAND[i * 3 + 2] = lo;
    }
    var TRIPS = [
      { a: ["Geneva", 46.2, 6.14], b: ["Nairobi", -1.29, 36.82], c: [["ok", "Valid"], ["ok", "Valid for trip"], ["ok", "Matches grade"]], s: ["ok", "Ready for approval"] },
      { a: ["New York", 40.71, -74.0], b: ["Amman", 31.95, 35.93], c: [["ok", "Valid"], ["warn", "Expires mid-trip"], ["ok", "Matches grade"]], s: ["warn", "Renew the passport before you go"] },
      { a: ["Copenhagen", 55.68, 12.57], b: ["Bangkok", 13.75, 100.5], c: [["bad", "Expired"], ["ok", "Valid for trip"], ["ok", "Matches grade"]], s: ["bad", "Do the training, then submit"] }
    ];
    var D2R = Math.PI / 180;
    function vec(lat, lon) { lat *= D2R; lon *= D2R; return [Math.cos(lat) * Math.cos(lon), Math.cos(lat) * Math.sin(lon), Math.sin(lat)]; }
    function slerp(a, b, t) {
      var d = Math.acos(clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1)), s = Math.sin(d) || 1;
      var k1 = Math.sin((1 - t) * d) / s, k2 = Math.sin(t * d) / s;
      return [a[0] * k1 + b[0] * k2, a[1] * k1 + b[1] * k2, a[2] * k1 + b[2] * k2];
    }
    function km(t) { var a = vec(t.a[1], t.a[2]), b = vec(t.b[1], t.b[2]); return 6371 * Math.acos(clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1)); }
    var trip = 0, T = 0, lat0 = 20 * D2R, lon0 = 10 * D2R, tLat = lat0, tLon = lon0, resolved = 0, done = false, sky = [];
    var surf = new Surface(fig.querySelector(".gl__cv"), function () { if (RM) draw(); });
    var ctx = surf.ctx;

    function proj(v, R, cx, cy) {
      var m = Math.hypot(v[0], v[1], v[2]), sl = v[2] / m, cl = Math.sqrt(1 - sl * sl), lon = Math.atan2(v[1], v[0]);
      var dl = lon - lon0, cd = Math.cos(dl), s0 = Math.sin(lat0), c0 = Math.cos(lat0);
      var x = cl * Math.sin(dl) * m, y = (c0 * sl - s0 * cl * cd) * m, z = (s0 * sl + c0 * cl * cd) * m;
      return { x: cx + R * x, y: cy - R * y, z: z, vis: z > 0 || x * x + y * y > 1 };
    }
    function begin(k) {
      trip = (k + TRIPS.length) % TRIPS.length; T = 0; resolved = 0; done = false;
      var t = TRIPS[trip], mid = slerp(vec(t.a[1], t.a[2]), vec(t.b[1], t.b[2]), 0.5);
      tLat = clamp(Math.asin(mid[2]), -0.6, 0.6); tLon = Math.atan2(mid[1], mid[0]);
      panel.classList.add("is-swap");
      setTimeout(function () {
        elA.textContent = t.a[0]; elB.textContent = t.b[0]; dist.textContent = "0";
        rows.forEach(function (r) { r.className = ""; r.querySelector("em").textContent = "Checking"; });
        stat.className = "gl__status"; stat.textContent = "";
        panel.classList.remove("is-swap");
        if (RM) { T = 99; lat0 = tLat; lon0 = tLon; tick(0); draw(); }
      }, RM ? 0 : 220);
    }
    function resolve(i) {
      var c = TRIPS[trip].c[i], r = rows[i];
      r.className = "is-" + c[0]; r.querySelector("em").textContent = c[1];
    }
    function tick(dt) {
      T += dt;
      var dLon = Math.atan2(Math.sin(tLon - lon0), Math.cos(tLon - lon0));
      lon0 += dLon * (1 - Math.exp(-dt / 0.45)); lat0 = approach(lat0, tLat, dt, 0.45);
      if (T > 4.2 && !RM) lon0 += dt * 0.05;
      var p = arcP();
      var t = TRIPS[trip];
      dist.textContent = Math.round(km(t) * p).toLocaleString("en-US");
      while (resolved < 3 && p >= [0.3, 0.6, 0.88][resolved]) { resolve(resolved); resolved++; }
      if (!done && p >= 1 && T > 3.9) { done = true; stat.className = "gl__status on is-" + t.s[0]; stat.textContent = t.s[1]; }
      if (T > 7.6 && !RM) begin(trip + 1);
    }
    function arcP() { return clamp(easeIO((T - 1.2) / 2.4), 0, 1); }
    function draw() {
      var W = surf.w, H = surf.h, R = Math.min(W, H) / 2 - 12, cx = W / 2, cy = H / 2;
      ctx.clearRect(0, 0, W, H);
      var g = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
      g.addColorStop(0, "#FFFFFF"); g.addColorStop(1, "#E6E9F0");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.2832); ctx.fill();
      ctx.strokeStyle = "rgba(22,24,29,.10)"; ctx.lineWidth = 1; ctx.stroke();
      var s0 = Math.sin(lat0), c0 = Math.cos(lat0), buckets = [[], [], [], []];
      for (var i = 0; i < n; i++) {
        var sl = LAND[i * 3], cl = LAND[i * 3 + 1], dl = LAND[i * 3 + 2] - lon0, cd = Math.cos(dl);
        var z = s0 * sl + c0 * cl * cd;
        if (z < -0.05) continue;
        var x = cx + R * cl * Math.sin(dl), y = cy - R * (c0 * sl - s0 * cl * cd);
        buckets[z < 0.25 ? 0 : z < 0.5 ? 1 : z < 0.75 ? 2 : 3].push(x, y, z);
      }
      var alpha = [0.22, 0.42, 0.6, 0.78];
      for (var b = 0; b < 4; b++) {
        ctx.fillStyle = "rgba(46,52,66," + alpha[b] + ")"; ctx.beginPath();
        var L = buckets[b];
        for (var j = 0; j < L.length; j += 3) { var rr = 0.9 + L[j + 2] * 0.9; ctx.moveTo(L[j] + rr, L[j + 1]); ctx.arc(L[j], L[j + 1], rr, 0, 6.2832); }
        ctx.fill();
      }
      var t = TRIPS[trip], A = vec(t.a[1], t.a[2]), B = vec(t.b[1], t.b[2]);
      var ang = Math.acos(clamp(A[0] * B[0] + A[1] * B[1] + A[2] * B[2], -1, 1)), p = RM ? 1 : arcP(), N = 72, pts = [];
      for (var k = 0; k <= N; k++) {
        var u = (k / N) * p, v = slerp(A, B, u), h = 1 + 0.2 * Math.sin(Math.PI * u) * Math.min(1, ang / 1.1);
        pts.push(proj([v[0] * h, v[1] * h, v[2] * h], R, cx, cy));
      }
      if (T > 1 || RM) {
        var full = [];
        for (var q2 = 0; q2 <= 48; q2++) { var u2 = q2 / 48, v2 = slerp(A, B, u2), h2 = 1 + 0.2 * Math.sin(Math.PI * u2) * Math.min(1, ang / 1.1); full.push(proj([v2[0] * h2, v2[1] * h2, v2[2] * h2], R, cx, cy)); }
        ctx.setLineDash([3, 5]); ctx.strokeStyle = "rgba(47,72,245," + (0.35 * clamp(T - 1, 0, 1)).toFixed(3) + ")"; ctx.lineWidth = 1.5; ctx.beginPath();
        var pen2 = false;
        full.forEach(function (q) { if (!q.vis) { pen2 = false; return; } if (pen2) ctx.lineTo(q.x, q.y); else { ctx.moveTo(q.x, q.y); pen2 = true; } });
        ctx.stroke(); ctx.setLineDash([]);
      }
      if (p > 0.001) {
        ctx.lineCap = "round"; ctx.lineJoin = "round";
        [["rgba(47,72,245,.16)", 8], ["#2F48F5", 2.6]].forEach(function (st) {
          ctx.strokeStyle = st[0]; ctx.lineWidth = st[1]; ctx.beginPath();
          var pen = false;
          pts.forEach(function (q) { if (!q.vis) { pen = false; return; } if (pen) ctx.lineTo(q.x, q.y); else { ctx.moveTo(q.x, q.y); pen = true; } });
          ctx.stroke();
        });
        var hd = pts[pts.length - 1];
        if (hd.vis && p < 1) {
          ctx.fillStyle = "rgba(47,72,245,.18)"; ctx.beginPath(); ctx.arc(hd.x, hd.y, 9, 0, 6.2832); ctx.fill();
          ctx.fillStyle = "#2F48F5"; ctx.beginPath(); ctx.arc(hd.x, hd.y, 4, 0, 6.2832); ctx.fill();
        }
      }
      [[t.a, A, true], [t.b, B, p >= 1]].forEach(function (c) {
        var q = proj(c[1], R, cx, cy);
        if (q.z <= 0) return;
        ctx.fillStyle = "#fff"; ctx.strokeStyle = "#2F48F5"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(q.x, q.y, 4, 0, 6.2832); ctx.fill(); ctx.stroke();
        if (!c[2]) return;
        ctx.font = "600 12px " + FONT; ctx.textBaseline = "middle";
        var right = q.x < cx + R * 0.45;
        ctx.textAlign = right ? "left" : "right";
        var tx = q.x + (right ? 9 : -9), w = ctx.measureText(c[0][0]).width;
        ctx.fillStyle = "rgba(255,255,255,.85)";
        ctx.fillRect(right ? tx - 3 : tx - w - 3, q.y - 9, w + 6, 18);
        ctx.fillStyle = "#16181D"; ctx.fillText(c[0][0], tx, q.y);
      });
    }
    stage.addEventListener("click", function (e) { if (e.target.closest("button")) return; begin(trip + 1); });
    var loop = new Loop(function (dt) { tick(dt); draw(); });
    begin(0);
    lat0 = tLat; lon0 = tLon - 0.9;
    return {
      start: function () { surf.fit(); if (RM) { draw(); return; } loop.start(); },
      stop: loop.stop,
      replay: function () { begin(trip + 1); }
    };
  };

  /* Runner: only animate what is on screen */
  var live = [];
  document.querySelectorAll(".mo[data-demo]").forEach(function (fig) {
    var make = demos[fig.getAttribute("data-demo")];
    if (!make) return;
    var api = make(fig), item = { api: api, vis: false };
    live.push(item);
    var rp = fig.querySelector(".mo__replay");
    if (rp && api.replay) rp.addEventListener("click", function () { api.replay(); if (item.vis) api.start(); });
    if (!("IntersectionObserver" in window)) { item.vis = true; api.start(); return; }
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        item.vis = e.isIntersecting;
        if (item.vis && !document.hidden) api.start(); else api.stop();
      });
    }, { threshold: 0.2 }).observe(fig.querySelector(".mo__stage"));
  });
  document.addEventListener("visibilitychange", function () {
    live.forEach(function (it) { if (document.hidden) it.api.stop(); else if (it.vis) it.api.start(); });
  });
})();
