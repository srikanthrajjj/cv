// Feature tabs: pick a feature, see its screen. Arrow keys move between tabs.
// With feat--auto it goes through them by itself while it is on the screen. It waits while somebody points at it, and stops for good when a step is picked.
(function () {
  document.querySelectorAll('.feat').forEach(function (f) {
    var tabs = [].slice.call(f.querySelectorAll('[role="tab"]'));
    var box = f.querySelector('.feat__tabs'), auto = f.classList.contains('feat--auto') && !matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window;
    function show(i, focus, self) {
      tabs.forEach(function (t, k) {
        var on = k === i, p = document.getElementById(t.getAttribute('aria-controls'));
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        p.hidden = !on;
        p.classList.toggle('is-on', on);
      });
      if (focus) tabs[i].focus();
      // By itself it must never move the page, only the row of steps on a phone.
      if (self) box.scrollTo({ left: tabs[i].offsetLeft - 20, behavior: 'smooth' });
      else tabs[i].scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { f.classList.remove('is-going'); show(i); });
      t.addEventListener('keydown', function (e) {
        var k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (k) { e.preventDefault(); f.classList.remove('is-going'); show((i + k + tabs.length) % tabs.length, true); }
      });
    });
    if (!auto) return;
    f.classList.add('is-going');
    new IntersectionObserver(function (es) {
      var on = es[es.length - 1].isIntersecting;
      f.classList.toggle('is-held', !on);
      if (on) f.classList.add('is-seen');
    }, { threshold: 0.45 }).observe(f);
    f.classList.add('is-held');
    f.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') f.classList.add('is-held'); });
    f.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') f.classList.remove('is-held'); });
    f.addEventListener('focusin', function (e) { if (e.target.matches(':focus-visible')) f.classList.add('is-held'); });
    f.addEventListener('focusout', function () { f.classList.remove('is-held'); });
    // The line of the step is full.
    f.addEventListener('animationend', function (e) {
      if (e.animationName !== 'feat-time') return;
      show((tabs.indexOf(e.target) + 1) % tabs.length, false, true);
    });
  });
})();
