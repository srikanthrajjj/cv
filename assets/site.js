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
  function get(key) {
    return fetch(API + 'get/' + NS + '/' + key, { mode: 'cors' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { return d && typeof d.value === 'number' && d.value > 0 ? d.value : 0; })
      .catch(function () { return 0; });
  }
  var total = 0;
  fetch(API + (hit ? 'hit/' : 'get/') + NS + '/' + KEY, { mode: 'cors' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      if (hit && d) {
        store.set('sg-counted', '1');
        // Count the country too. Only the country code is used, from our own server.
        fetch('/api/geo').then(function (r) { return r.ok ? r.json() : null; }).then(function (g) {
          if (g && g.country) fetch(API + 'hit/' + NS + '/' + KEY + '-' + g.country, { mode: 'cors' }).catch(function () {});
        }).catch(function () {});
      }
      var n = d && typeof d.value === 'number' ? d.value : 0;
      if (n < 1) return;
      total = n;
      out.textContent = n.toLocaleString('en') + (n === 1 ? ' visitor' : ' visitors');
      out.hidden = false;
      out.tabIndex = 0;
      out.setAttribute('role', 'button');
      out.setAttribute('aria-expanded', 'false');
      out.setAttribute('aria-label', out.textContent + '. Show where they come from');
    })
    .catch(function () {});

  // Where visitors come from, shown on hover, focus or tap. Countries only, never cities.
  var COUNTRIES = ['IN', 'LK', 'SE', 'US', 'GB', 'DE', 'NL', 'DK', 'NO', 'FI', 'IE', 'FR', 'CA', 'AU', 'SG', 'AE', 'CH', 'ES', 'BE', 'PL', 'IT', 'JP', 'PK', 'BD', 'NP'];
  var names = window.Intl && Intl.DisplayNames ? new Intl.DisplayNames(['en'], { type: 'region' }) : null;
  var pop = null, loading = null;
  function build(rows) {
    pop = document.createElement('div');
    pop.className = 'visits__pop';
    pop.id = 'visits-pop';
    pop.setAttribute('role', 'tooltip');
    var known = rows.reduce(function (a, r) { return a + r[1]; }, 0);
    var other = Math.max(0, total - known);
    var list = rows.filter(function (r) { return r[1] > 0; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 6);
    var html = '<p class="visits__h">Where visitors come from</p>';
    if (!list.length) html += '<p class="visits__empty">Not enough visits yet</p>';
    html += '<ul>' + list.map(function (r) {
      var nm = names ? names.of(r[0]) : r[0];
      return '<li><span>' + nm + '</span><b>' + r[1] + '</b></li>';
    }).join('') + (other && list.length ? '<li class="is-other"><span>Elsewhere</span><b>' + other + '</b></li>' : '') + '</ul>';
    pop.innerHTML = html;
    out.parentElement.appendChild(pop);
    out.setAttribute('aria-describedby', 'visits-pop');
  }
  function show() {
    if (out.hidden) return;
    if (!loading) {
      loading = Promise.all(COUNTRIES.map(function (c) { return get(KEY + '-' + c).then(function (v) { return [c, v]; }); })).then(build);
    }
    loading.then(function () { pop.classList.add('is-on'); out.setAttribute('aria-expanded', 'true'); });
  }
  function hide() { if (pop) pop.classList.remove('is-on'); out.setAttribute('aria-expanded', 'false'); }
  out.addEventListener('mouseenter', show);
  out.addEventListener('mouseleave', hide);
  out.addEventListener('focus', show);
  out.addEventListener('blur', hide);
  out.addEventListener('click', function () { if (pop && pop.classList.contains('is-on')) hide(); else show(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(); });
})();

// Footer: live Bangalore clock, pointer glow, reveal on scroll, back to top.
(function () {
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var foot = document.querySelector('.foot');
  if (!foot) return;

  // Local time in Bangalore. Seconds tick so the footer feels alive.
  var clock = foot.querySelector('[data-foot-clock]');
  if (clock) {
    var fmt = null;
    try {
      fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
    } catch (e) { fmt = null; }
    var tick = function () { clock.textContent = fmt ? fmt.format(new Date()) : new Date().toTimeString().slice(0, 8); };
    tick();
    setInterval(tick, 1000);
  }

  // Soft blue glow follows the pointer across the dark footer.
  if (!still) {
    foot.addEventListener('pointermove', function (e) {
      var r = foot.getBoundingClientRect();
      foot.style.setProperty('--mx', (e.clientX - r.left).toFixed(0) + 'px');
      foot.style.setProperty('--my', (e.clientY - r.top).toFixed(0) + 'px');
    }, { passive: true });
  }

  // Content rises in when the footer enters the viewport. No JS means no hiding.
  if (!still && 'IntersectionObserver' in window) {
    foot.classList.add('is-armed');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { foot.classList.add('is-in'); io.disconnect(); }
      });
    }, { threshold: 0.1 });
    io.observe(foot);
  }

  // Hide the floating ring while the footer is on screen; the footer has its own button.
  var ring = document.querySelector('.totop');
  if (ring && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { ring.classList.toggle('is-hidden', en.isIntersecting); });
    }, { threshold: 0.2 }).observe(foot);
  }

  // Footer back-to-top button, same landing as the floating ring.
  var top = foot.querySelector('[data-foot-top]');
  if (top) top.addEventListener('click', function () {
    scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' });
    var h = document.querySelector('.site-head a, h1');
    if (h && h.focus) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  });
})();
