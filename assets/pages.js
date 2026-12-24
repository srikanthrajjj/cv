// Moving between the board and a project. The card you press lifts off the board and dissolves into the project's page,
// and on the way back it settles into its place again. The wall, the corners and the light cord never blink.
// The browser does the crossfade itself (view transitions between pages, see "Moving between pages" in site.css).
// Browsers that can't do that get a short fade on the new page instead. This runs in the head, before the first paint.
(function () {
  var page = document.documentElement;
  // Fetch a project's page when a hand comes near its card, so it is ready by the time of the click.
  if (window.HTMLScriptElement && HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules')) {
    var rules = document.createElement('script');
    rules.type = 'speculationrules';
    rules.textContent = JSON.stringify({ prefetch: [{ where: { and: [{ href_matches: '/*' }, { not: { href_matches: '/assets/*' } }, { not: { href_matches: '/api/*' } }] }, eagerness: 'moderate' }] });
    document.head.appendChild(rules);
  }
  // By now the head of the home page has read this (see room_gate in _source/build.py), so it can't surprise anybody later.
  addEventListener('pageshow', function () { try { sessionStorage.removeItem('blr-paint'); } catch (e) {} });
  // Between two pages of this site, hold the new one back until everything that moves is there. data-until is the first thing below that.
  var inside = false;
  try { inside = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (e) {}
  if (inside) {
    var wait = document.createElement('link');
    wait.rel = 'expect'; wait.href = document.currentScript.dataset.until;
    wait.setAttribute('blocking', 'render');
    document.head.appendChild(wait);
  }
  if (!('onpagereveal' in window) || !('onpageswap' in window)) { page.classList.add('no-turn'); return; }

  // The About page is outside: the whole site slides aside like a wall, and back again on the way home.
  var OUTSIDE = '/about';
  function outside(url) { return path(url) === OUTSIDE; }
  function path(url) { return new URL(url, location.href).pathname.replace(/(\.html|\/)$/, ''); }
  function cardFor(url) {
    var want = path(url), found = null;
    if (!/\/work\//.test(want)) return null;
    document.querySelectorAll('.pinned h3 a').forEach(function (a) { if (path(a.href) === want) found = a.closest('.pinned'); });
    if (!found) return null;
    var r = found.getBoundingClientRect();
    return r.bottom > 40 && r.top < innerHeight - 40 ? found : null;
  }
  var named = [];
  function name(e, what) { if (e) { e.style.viewTransitionName = what; named.push(e); } }
  function forget() {
    named.forEach(function (e) { e.style.viewTransitionName = ''; });
    named = [];
    page.classList.remove('turn-in', 'turn-back', 'turn-out', 'turn-home', 'turn-paint', 'is-wall');
  }
  // Leaving: pick up the card that was pressed.
  window.addEventListener('pageswap', function (e) {
    forget();
    if (!e.viewTransition || !e.activation || !e.activation.entry) return;
    var painted = false;
    try { painted = !!sessionStorage.getItem('blr-paint'); } catch (x) {}
    if (painted) { page.classList.add('turn-paint'); return; } // out of the painting at the end of the About film: both pages show the same picture
    if (outside(e.activation.entry.url) !== outside(location.href)) page.classList.add('is-wall');
    else name(cardFor(e.activation.entry.url), 'card');
  });
  // Arriving: the project's heading and picture rise into place, or the card settles back on the board.
  window.addEventListener('pagereveal', function (e) {
    forget();
    if (!e.viewTransition) return;
    var top = document.querySelector('.case-top'), was = window.navigation && navigation.activation && navigation.activation.from;
    if (page.classList.contains('blr-paint')) {
      var ahead = performance.getEntriesByType('navigation')[0];
      if (ahead && ahead.activationStart) { e.viewTransition.ready.catch(function () {}); e.viewTransition.skipTransition(); return; } // the painting is here already
      page.classList.add('turn-paint');
      e.viewTransition.finished.then(forget, forget);
      return;
    }
    if (was && was.url && outside(was.url) !== outside(location.href)) {
      page.classList.add('is-wall', outside(location.href) ? 'turn-out' : 'turn-home');
    } else if (top) {
      page.classList.add('turn-in');
      name(top, 'case-top');
      name(document.querySelector('.case-fig'), 'case-fig');
    } else {
      page.classList.add('turn-back');
      if (was && was.url) name(cardFor(was.url), 'card');
    }
    window.wallMoved = e.viewTransition.finished.then(forget, forget);
  });
})();
