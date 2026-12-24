// Live prototype in a browser frame. The page is drawn at desktop size, scaled to fit,
// and scrolls itself from top to bottom and back, so the whole page is seen.
// Hover pauses it so people can click around. Reduced motion: it stays at the top.
(function () {
  if (window.__pe) return;
  window.__pe = true;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.pe').forEach(function (pe) {
    var view = pe.querySelector('.pe__view'), fr = pe.querySelector('iframe'), bar = pe.querySelector('.pe__track span');
    var W = 1440, VH = 900, H = +pe.dataset.h || 3000;
    var s = 1, y = 0, paused = false, visible = false, last = 0, t = 0, loaded = false;
    // timeline in ms: hold top, glide down, hold bottom, glide up
    var HOLD_TOP = 1800, DOWN = Math.max(9000, (H - VH) / 0.15), HOLD_BOT = 2200, UP = 2600;
    var LOOP = HOLD_TOP + DOWN + HOLD_BOT + UP;
    function ease(k) { return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
    function fit() {
      s = view.clientWidth / W;
      view.style.height = Math.round(VH * s) + 'px';
      draw();
    }
    function draw() {
      fr.style.transform = 'translate3d(0,' + (-y * s).toFixed(2) + 'px,0) scale(' + s.toFixed(5) + ')';
      if (bar) bar.style.transform = 'scaleX(' + (y / (H - VH)).toFixed(4) + ')';
    }
    function at(time) {
      var travel = H - VH, k = time % LOOP;
      if (k < HOLD_TOP) return 0;
      k -= HOLD_TOP;
      if (k < DOWN) return travel * ease(k / DOWN);
      k -= DOWN;
      if (k < HOLD_BOT) return travel;
      k -= HOLD_BOT;
      return travel * (1 - ease(k / UP));
    }
    function frame(now) {
      var dt = last ? Math.min(64, now - last) : 0;
      last = now;
      if (!paused && visible && loaded) { t += dt; y = at(t); draw(); }
      if (visible) requestAnimationFrame(frame); else last = 0;
    }
    fr.addEventListener('load', function () { loaded = true; pe.classList.add('is-loaded'); });
    pe.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') paused = true; pe.classList.add('is-paused'); });
    pe.addEventListener('pointerleave', function () { paused = false; pe.classList.remove('is-paused'); });
    window.addEventListener('resize', fit);
    fit();
    if (still) return;
    new IntersectionObserver(function (es) {
      var was = visible;
      visible = es[es.length - 1].isIntersecting;
      if (visible && !was) requestAnimationFrame(frame);
    }, { threshold: 0.35 }).observe(view);
  });
})();
