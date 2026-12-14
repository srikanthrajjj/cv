// Site-wide: the back-to-top button and the quiet visitor count in the footer.
(function () {
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Back to top. The ring fills as you read; a click glides the page home.
  var btn = document.querySelector('.totop');
  if (btn) {
    var fill = btn.querySelector('.totop__fill');
    var C = 2 * Math.PI * 21, ticking = false, flying = false;
    fill.style.strokeDasharray = C;
    function update() {
      ticking = false;
      var max = document.documentElement.scrollHeight - innerHeight;
      var p = max > 0 ? Math.min(1, scrollY / max) : 0;
      fill.style.strokeDashoffset = (C * (1 - p)).toFixed(1);
      var show = scrollY > Math.min(700, innerHeight * 0.9);
      if (show && btn.hidden) { btn.hidden = false; requestAnimationFrame(function () { btn.classList.add('is-in'); }); }
      if (!show && !btn.hidden && !flying) { btn.classList.remove('is-in'); setTimeout(function () { if (scrollY <= Math.min(700, innerHeight * 0.9)) btn.hidden = true; }, 250); }
    }
    addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    addEventListener('resize', update);
    update();
    btn.addEventListener('click', function () {
      var from = scrollY;
      if (still || from < 2) { scrollTo(0, 0); return; }
      flying = true;
      btn.classList.remove('is-launch'); void btn.offsetWidth; btn.classList.add('is-launch');
      var dur = Math.max(550, Math.min(1200, from * 0.18)), t0 = performance.now();
      function ease(k) { return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
      (function step(now) {
        var k = Math.min(1, (now - t0) / dur);
        scrollTo(0, from * (1 - ease(k)));
        if (k < 1) requestAnimationFrame(step);
        else { flying = false; var h = document.querySelector('.site-head a, h1'); if (h && h.focus) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } update(); }
      })(t0);
    });
  }

  // ---------- Visitor count. Each browser counts once. Owner visits, tests and previews don't count.
  var out = document.querySelector('.visits');
  if (!out) return;
  var NS = 'srikanthgowda-portfolio', KEY = 'visitors', API = 'https://abacus.jasoncameron.dev/';
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
                set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
                del: function (k) { try { localStorage.removeItem(k); } catch (e) {} } };
  var q = new URLSearchParams(location.search);
  if (q.get('me') === '1') store.set('sg-owner', '1');
  if (q.get('me') === '0') store.del('sg-owner');
  var owner = store.get('sg-owner') === '1';
  var real = location.hostname === 'srikanthgowda.vercel.app' && !navigator.webdriver;
  var counted = store.get('sg-counted') === '1';
  var hit = real && !owner && !counted;
  fetch(API + (hit ? 'hit/' : 'get/') + NS + '/' + KEY, { mode: 'cors' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      if (hit && d) store.set('sg-counted', '1');
      var n = d && typeof d.value === 'number' ? d.value : 0;
      if (n < 1) return;
      out.textContent = n.toLocaleString('en') + (n === 1 ? ' visitor' : ' visitors');
      out.hidden = false;
    })
    .catch(function () {});
})();
