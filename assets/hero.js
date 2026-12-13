// Swaps the last word of the home page headline. Stays on the first word for reduced motion.
(function () {
  var words = document.querySelectorAll('.swap__w');
  if (words.length < 2) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var i = 0;
  setInterval(function () {
    if (document.hidden) return;
    var cur = words[i];
    i = (i + 1) % words.length;
    cur.classList.remove('is-on');
    cur.classList.add('is-out');
    words[i].classList.add('is-on');
    setTimeout(function () { cur.classList.remove('is-out'); }, 600);
  }, 2200);
})();
