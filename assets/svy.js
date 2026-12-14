// Wardio survey card: counts the students in, one dot at a time.
// Big cards count together and finish together, then the outcome tag appears.
// Rows below fill like a quick tally. Hover makes the dots wave.
(function () {
  var figs = document.querySelectorAll('.sv2');
  if (!figs.length) return;
  var canHover = window.matchMedia && matchMedia('(hover: hover)').matches;
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // soft light that follows the pointer on the two big cards
  if (canHover) {
    document.querySelectorAll('.sv2__card').forEach(function (c) {
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect();
        c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        c.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  if (still || !('IntersectionObserver' in window) || !Element.prototype.animate) return;

  var SPRING = 'cubic-bezier(.2,.9,.25,1)';

  function tick(el, text, big) {
    el.textContent = text;
    el.animate(big ? [
      { transform: 'translateY(.2em)', opacity: 0.25, filter: 'blur(3px)' },
      { transform: 'translateY(0)', opacity: 1, filter: 'blur(0)' }
    ] : [
      { transform: 'translateY(.35em)', opacity: 0.3 },
      { transform: 'translateY(0)', opacity: 1 }
    ], { duration: big ? 240 : 180, easing: SPRING });
  }

  function pop(dot) {
    dot.classList.add('lit');
    dot.animate([
      { transform: 'scale(.55)' },
      { transform: 'scale(1.2)', offset: 0.55 },
      { transform: 'scale(1)' }
    ], { duration: 460, easing: SPRING });
  }

  function wave(dots, lift) {
    dots.forEach(function (d, i) {
      d.animate([
        { transform: 'translateY(0)' },
        { transform: 'translateY(' + (-lift) + 'px)', offset: 0.45 },
        { transform: 'translateY(0)' }
      ], { duration: 420, delay: i * 38, easing: 'ease-in-out' });
    });
  }

  // gaps grow a little each step, so the count eases out like a real tally
  function schedule(n, total) {
    var g = 1.2, base = total / (n + g * (n + 1) / 2), t = 0, out = [];
    for (var k = 1; k <= n; k++) { t += base * (1 + g * k / n); out.push(t); }
    return out;
  }

  function run(dotsEl, numEl, fmt, big, total, delay, done) {
    var on = [].slice.call(dotsEl.querySelectorAll('i.on'));
    var n = on.length;
    dotsEl.classList.add('is-in');
    schedule(n, total).forEach(function (t, k) {
      setTimeout(function () {
        pop(on[k]);
        tick(numEl, fmt(k + 1), big);
        if (k === n - 1 && done) done();
      }, delay + t);
    });
  }

  figs.forEach(function (fig) {
    fig.classList.add('sv2--go');
    var cards = fig.querySelector('.sv2__cards');
    var groups = [].slice.call(fig.querySelectorAll('.sv2__g'));

    fig.querySelectorAll('.sv2__card').forEach(function (c) {
      var b = c.querySelector('.sv2__big b');
      b.textContent = '0';
      c.addEventListener('pointerenter', function () {
        if (c.classList.contains('done')) wave([].slice.call(c.querySelectorAll('i.lit')), 5);
      });
    });
    fig.querySelectorAll('.sv2__g li').forEach(function (li) {
      var b = li.querySelector('.sv2__c');
      b.textContent = '0 of 9';
      li.addEventListener('pointerenter', function () {
        if (li.classList.contains('done')) wave([].slice.call(li.querySelectorAll('i.lit')), 3);
      });
    });

    var cardsEnd = 0;
    function playCards() {
      cardsEnd = performance.now() + 1500;
      fig.querySelectorAll('.sv2__card').forEach(function (c) {
        var b = c.querySelector('.sv2__big b');
        run(c.querySelector('.sv2__dots'), b, String, true, 1100, 380, function () {
          setTimeout(function () {
            c.classList.add('done');
            b.animate([
              { textShadow: '0 0 0 rgba(245,154,60,0)' },
              { textShadow: '0 0 32px rgba(245,154,60,.6)', offset: 0.3 },
              { textShadow: '0 0 0 rgba(245,154,60,0)' }
            ], { duration: 1000, easing: 'ease-out' });
            var tag = c.querySelector('.sv2__tag');
            if (tag) setTimeout(function () { tag.classList.add('show'); }, 220);
          }, 120);
        });
      });
    }

    function playGroup(g, gi) {
      var wait = Math.max(0, cardsEnd - performance.now());
      g.querySelectorAll('li').forEach(function (li, ri) {
        var b = li.querySelector('.sv2__c');
        var n = +b.getAttribute('data-n');
        run(li.querySelector('.sv2__dots'), b, function (k) { return k + ' of 9'; },
          false, 110 + n * 55, wait + 200 + gi * 170 + ri * 150, function () {
            setTimeout(function () { li.classList.add('done'); }, 460);
          });
      });
    }

    var io = new IntersectionObserver(function (es) {
      var batch = 0;
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        if (e.target === cards) playCards();
        else playGroup(e.target, batch++);
      });
    }, { threshold: 0.5 });
    io.observe(cards);
    groups.forEach(function (g) { io.observe(g); });
  });
})();
