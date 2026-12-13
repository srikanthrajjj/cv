// Scroll-driven 3D tilt for the home page screen.
// Ported to plain JavaScript from Aceternity UI's "Container Scroll Animation" (MIT), found on 21st.dev.
(function () {
  var sec = document.querySelector('.cscroll');
  if (!sec) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var card = sec.querySelector('.cscroll__card');
  var head = sec.querySelector('.cscroll__head');
  var ticking = false;
  sec.classList.add('is-live');

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function update() {
    ticking = false;
    var vh = window.innerHeight;
    var r = card.getBoundingClientRect();
    // 0 when the card's top enters at the bottom of the screen, 1 when it reaches 15% from the top.
    var p = clamp((vh - r.top) / (vh * 0.85));
    var mobile = window.innerWidth < 768;
    var rot = 20 * (1 - p);
    var scale = mobile ? 0.92 + 0.08 * p : 1.05 - 0.05 * p;
    card.style.transform = 'rotateX(' + rot.toFixed(2) + 'deg) scale(' + scale.toFixed(3) + ')';
    head.style.transform = 'translateY(' + ((mobile ? -20 : -50) * p).toFixed(1) + 'px)';
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
})();
