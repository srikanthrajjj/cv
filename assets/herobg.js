// Hero background: a quiet dot grid, like a design canvas.
// Dots near the pointer grow a little and lean away, like a lens.
// Each time the headline word changes, a soft ring travels out from it through the dots.
// Reduced motion: a still grid. Only animates while something is happening and the hero is on screen.
(function () {
  var cv = document.querySelector('.hero__bg');
  if (!cv || !cv.getContext) return;
  var hero = cv.parentElement, ctx = cv.getContext('2d');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var GAP = 24, R = 170;
  var W = 0, H = 0, dpr = 1, dots = [], raf = 0, visible = true;
  var px = -9999, py = -9999, lens = 0, lensTarget = 0, rings = [];

  function size() {
    var r = cv.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dots = [];
    var ox = (W % GAP) / 2, oy = (H % GAP) / 2;
    for (var y = oy; y <= H; y += GAP) {
      for (var x = ox; x <= W; x += GAP) {
        // fade toward the top, bottom and sides so the grid melts into the page
        var fy = Math.min(1, y / 140, (H - y) / 180);
        var fx = Math.min(1, x / (W * 0.12), (W - x) / (W * 0.12));
        var f = Math.max(0, Math.min(fx, fy));
        if (f > 0.02) dots.push(x, y, f);
      }
    }
    draw(performance.now());
  }

  function draw(now) {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#16181d';
    lens += (lensTarget - lens) * 0.12;
    rings = rings.filter(function (g) { return now - g.t < 2600; });
    for (var i = 0; i < dots.length; i += 3) {
      var x = dots[i], y = dots[i + 1], f = dots[i + 2];
      var a = 0.12, r = 0.9;
      if (lens > 0.01) {
        var dx = x - px, dy = y - py, d = Math.sqrt(dx * dx + dy * dy);
        if (d < R) {
          var t = 1 - d / R; t = t * t * (3 - 2 * t) * lens;
          a += 0.26 * t; r += 1.3 * t;
          if (d > 0.5) { x += dx / d * 7 * t; y += dy / d * 7 * t; }
        }
      }
      for (var k = 0; k < rings.length; k++) {
        var g = rings[k], age = (now - g.t) / 1000;
        var rr = age * 460, gx = dots[i] - g.x, gy = dots[i + 1] - g.y;
        var band = Math.abs(Math.sqrt(gx * gx + gy * gy) - rr);
        if (band < 70) {
          var b = 1 - band / 70; b = b * b * (1 - age / 2.6);
          a += 0.2 * b; r += 0.7 * b;
        }
      }
      ctx.globalAlpha = Math.min(0.6, a) * f;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 6.2832);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function loop(now) {
    raf = 0;
    draw(now);
    var busy = rings.length || Math.abs(lensTarget - lens) > 0.01 || lens > 0.01;
    if (busy && visible) raf = requestAnimationFrame(loop);
  }
  function kick() { if (!raf && visible && !still) raf = requestAnimationFrame(loop); }

  size();
  window.addEventListener('resize', size);
  if (still) return;

  if (window.matchMedia('(hover: hover)').matches) {
    hero.addEventListener('pointermove', function (e) {
      var r = cv.getBoundingClientRect();
      px = e.clientX - r.left; py = e.clientY - r.top;
      lensTarget = 1; kick();
    });
    hero.addEventListener('pointerleave', function () { lensTarget = 0; kick(); });
  }
  document.addEventListener('hero:swap', function () {
    var w = document.querySelector('.swap');
    if (!w) return;
    var a = w.getBoundingClientRect(), r = cv.getBoundingClientRect();
    rings.push({ x: a.left - r.left + 60, y: a.top - r.top + a.height / 2, t: performance.now() });
    kick();
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) kick(); }).observe(hero);
  }
})();
