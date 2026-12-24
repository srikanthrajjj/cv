// Guided tour of one screen: steps on one side, the screen on the other.
// The camera eases to each part and dims the rest. Plays on its own while in view, until someone picks a step.
(function () {
  document.querySelectorAll('.tour').forEach(function (fig) {
    var steps = [].slice.call(fig.querySelectorAll('.tour__step'));
    var stage = fig.querySelector('.tour__stage');
    var zoom = fig.querySelector('.tour__zoom');
    var spot = fig.querySelector('.tour__spot');
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var MS = 5200, cur = 0, timer = 0, auto = !still, seen = false;

    function frame(i) {
      var r = steps[i].querySelector('.tour__btn').dataset.r.split(',').map(Number);
      var W = stage.clientWidth, H = stage.clientHeight;
      var rx = r[0] / 100 * W, ry = r[1] / 100 * H, rw = r[2] / 100 * W, rh = r[3] / 100 * H;
      var max = W < 600 ? 2.6 : 1.7;
      var s = Math.max(1, Math.min(max, 0.9 * W / rw, 0.9 * H / rh));
      var tx = W / 2 - (rx + rw / 2) * s, ty = H / 2 - (ry + rh / 2) * s;
      tx = Math.min(0, Math.max(W - W * s, tx));
      ty = Math.min(0, Math.max(H - H * s, ty));
      zoom.style.setProperty('--s', s.toFixed(3));
      zoom.style.transform = 'translate(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px) scale(' + s.toFixed(3) + ')';
      spot.style.left = r[0] + '%'; spot.style.top = r[1] + '%';
      spot.style.width = r[2] + '%'; spot.style.height = r[3] + '%';
    }
    function show(i) {
      cur = (i + steps.length) % steps.length;
      steps.forEach(function (li, k) {
        var on = k === cur;
        li.classList.toggle('is-on', on);
        li.querySelector('.tour__btn').setAttribute('aria-expanded', on ? 'true' : 'false');
      });
      frame(cur);
    }
    function tick() {
      clearTimeout(timer);
      if (!auto || !seen) return;
      timer = setTimeout(function () { show(cur + 1); tick(); }, MS);
    }
    function stopAuto() { auto = false; fig.classList.remove('is-auto'); clearTimeout(timer); }

    fig.style.setProperty('--tour-ms', MS + 'ms');
    steps.forEach(function (li, k) {
      li.querySelector('.tour__btn').addEventListener('click', function () { stopAuto(); show(k); });
    });
    stage.addEventListener('pointerdown', stopAuto);
    window.addEventListener('resize', function () { frame(cur); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        seen = es[es.length - 1].isIntersecting;
        if (seen && auto) { fig.classList.add('is-auto'); show(cur); tick(); } else { clearTimeout(timer); }
      }, { threshold: 0.5 }).observe(stage);
    }
    show(0);
  });
})();
