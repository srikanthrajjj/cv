// Tells the site that a page was opened, for the numbers on /admin (api/visit.js). No names, no internet address, nothing that follows a person around:
// the browser itself remembers whether it was here before, and whether it was here today.
(function () {
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } } };
  var q = new URLSearchParams(location.search);
  // Srikanth's own visits don't count: /admin marks his browser, and so does ?me=1.
  if (location.hostname !== 'srikanthgowda.vercel.app' || navigator.webdriver || (store.get('sg-owner') === '1' && q.get('me') !== '0') || q.get('me') === '1') return;

  var page = location.pathname.replace(/\.html$/, '').replace(/^\/index$/, '/').replace(/(.)\/$/, '$1');
  function tell(what) { what.page = page; fetch('/api/visit', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(what) }).catch(function () {}); }
  function open() {
    var day = new Date(Date.now() + 198e5).toISOString().slice(0, 10), was = store.get('sg-day'), host = '';
    try { host = new URL(document.referrer).hostname.replace(/^www\./, '').toLowerCase(); } catch (e) {}
    var inside = host === location.hostname, kept = store.set('sg-day', day);
    var given = (q.get('from') || q.get('utm_source') || '').toLowerCase().replace(/[^a-z0-9.-]+/g, '-').slice(0, 40); // a link somebody was sent: /?from=acme
    var touch = matchMedia('(pointer: coarse)').matches, short = Math.min(screen.width, screen.height);
    tell({ first: kept ? was !== day : !inside, fresh: kept && !was && store.get('sg-counted') !== '1', via: given || (inside ? '' : host), on: !touch ? 'computer' : short < 600 ? 'phone' : 'tablet' });
  }
  // A page that the browser opens ahead, unseen, counts when somebody looks at it.
  if (document.prerendering) document.addEventListener('prerenderingchange', open, { once: true }); else open();
  document.addEventListener('click', function (e) { if (e.isTrusted && e.target.closest && e.target.closest('a[href*="Srikanth_Resume"]')) tell({ cv: true }); });
})();
