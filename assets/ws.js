// Wardio header: the whole corridor tilts a few degrees toward the pointer. Off for reduced motion and touch.
(function () {
  var el = document.querySelector('.ws');
  if (!el) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!window.matchMedia('(hover: hover)').matches) return;
  var raf = 0, x = 0, y = 0;
  el.addEventListener('pointermove', function (e) {
    var r = el.getBoundingClientRect();
    x = (e.clientX - r.left) / r.width - 0.5;
    y = (e.clientY - r.top) / r.height - 0.5;
    if (raf) return;
    raf = requestAnimationFrame(function () {
      raf = 0;
      el.style.setProperty('--ry', (x * 7).toFixed(2) + 'deg');
      el.style.setProperty('--rx', (-y * 4).toFixed(2) + 'deg');
    });
  });
  el.addEventListener('pointerleave', function () {
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--rx', '0deg');
  });
})();
