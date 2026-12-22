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
    page.classList.remove('turn-in', 'turn-back');
  }
  // Leaving: pick up the card that was pressed.
  window.addEventListener('pageswap', function (e) {
    forget();
    if (e.viewTransition && e.activation && e.activation.entry) name(cardFor(e.activation.entry.url), 'card');
  });
  // Arriving: the project's heading and picture rise into place, or the card settles back on the board.
  window.addEventListener('pagereveal', function (e) {
    forget();
    if (!e.viewTransition) return;
    var top = document.querySelector('.case-top'), was = window.navigation && navigation.activation && navigation.activation.from;
    if (top) {
      page.classList.add('turn-in');
      name(top, 'case-top');
      name(document.querySelector('.case-fig'), 'case-fig');
    } else {
      page.classList.add('turn-back');
      if (was && was.url) name(cardFor(was.url), 'card');
    }
    e.viewTransition.finished.then(forget, forget);
  });
})();
