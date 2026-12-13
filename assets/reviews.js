// Rotates the Google Play reviews on the home page.
// Auto-advances every 6 s, pauses on hover or focus, and stays still for reduced motion.
(function () {
  var root = document.querySelector('.rot');
  if (!root) return;
  var items = root.querySelectorAll('.rot__item');
  var dots = root.querySelectorAll('.rot__dots button');
  var i = 0, timer = null, paused = false;
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function show(n, fromUser) {
    i = (n + items.length) % items.length;
    for (var k = 0; k < items.length; k++) {
      var on = k === i;
      items[k].classList.toggle('is-on', on);
      if (on) items[k].removeAttribute('aria-hidden'); else items[k].setAttribute('aria-hidden', 'true');
      dots[k].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    root.setAttribute('aria-live', fromUser ? 'polite' : 'off');
  }
  function start() {
    if (still || timer) return;
    timer = setInterval(function () { if (!paused && !document.hidden) show(i + 1, false); }, 6000);
  }
  for (var d = 0; d < dots.length; d++) {
    (function (n) { dots[n].addEventListener('click', function () { show(n, true); }); })(d);
  }
  root.addEventListener('mouseenter', function () { paused = true; });
  root.addEventListener('mouseleave', function () { paused = false; });
  root.addEventListener('focusin', function () { paused = true; });
  root.addEventListener('focusout', function () { paused = false; });
  start();
})();
