// Travel and Expense case: hero approval card, the question map, personas and the journey curve.
// Each figure plays once when it scrolls into view. Nothing moves with reduced motion.
(function () {
  if (window.__te) return;
  window.__te = true;
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('te-go');
  document.querySelectorAll('.jr__path').forEach(function (p) {
    try { p.style.setProperty('--len', Math.ceil(p.getTotalLength() * 1.6)); } catch (e) {}
  });
  document.querySelectorAll('.jr__scroll').forEach(function (sc) {
    sc.addEventListener('scroll', function () {
      var end = sc.scrollLeft + sc.clientWidth >= sc.scrollWidth - 8;
      sc.style.webkitMaskImage = sc.style.maskImage = end ? 'none' : '';
    }, { passive: true });
  });
  var els = document.querySelectorAll('.stage--te, .mm, .ps, .jr');
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.3 });
  els.forEach(function (e) { io.observe(e); });
})();
