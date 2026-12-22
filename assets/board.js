// The case study board: the Wardio card swings on its pin to catch the eye, and shows its Google Play reviews one at a time.
(function () {
  var card = document.querySelector('.pinned--wardio');
  if (!card || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // ---------- A few gentle swings, until someone points at the card, tabs to it or taps it.
  var watch = new IntersectionObserver(function (es) { card.classList.toggle('is-nudging', es[es.length - 1].isIntersecting); }, { threshold: 0.5 });
  function enough() {
    watch.disconnect();
    if (!card.classList.contains('is-nudging')) return;
    // Straighten up from the angle it has right now.
    card.style.transform = getComputedStyle(card).transform;
    card.style.transition = 'none';
    card.classList.remove('is-nudging');
    void card.offsetWidth;
    card.style.transition = card.style.transform = '';
  }
  ['pointerenter', 'focusin', 'animationend'].forEach(function (n) {
    card.addEventListener(n, function (e) { if (n !== 'animationend' || e.animationName === 'card-nudge') enough(); });
  });
  watch.observe(card);

  // ---------- The stars light up one by one with each review. It waits while someone is on the card, so nobody loses the line they are reading.
  var box = card.querySelector('.praise');
  if (!box) return;
  var lines = box.querySelectorAll('.praise__line'), now = 0, timer = 0, held = false, seen = false;
  function light() {
    box.classList.remove('is-lit');
    void box.offsetWidth;
    box.classList.add('is-lit');
  }
  function next() {
    lines[now].classList.remove('is-on');
    now = (now + 1) % lines.length;
    lines[now].classList.add('is-on');
    light();
  }
  function run() {
    clearInterval(timer);
    timer = seen && !held ? setInterval(next, 3800) : 0;
  }
  function hold(on) { return function () { held = on; run(); }; }
  card.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hold(true)(); });
  card.addEventListener('pointerleave', hold(false));
  card.addEventListener('focusin', hold(true));
  card.addEventListener('focusout', hold(false));
  new IntersectionObserver(function (es) {
    var was = seen;
    seen = es[es.length - 1].isIntersecting;
    if (seen && !was) light();
    run();
  }, { threshold: 0.6 }).observe(box);
})();
