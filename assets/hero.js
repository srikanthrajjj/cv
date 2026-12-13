// Swaps the last word of the home page headline with a short, soft fade and lift.
// Stays on the first word for reduced motion.
(function () {
  var words = document.querySelectorAll('.swap__w');
  if (words.length < 2) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var i = 0;
  setInterval(function () {
    if (document.hidden) return;
    var cur = words[i];
    i = (i + 1) % words.length;
    var nxt = words[i];
    cur.classList.remove('is-on');
    cur.classList.add('is-out');
    nxt.classList.add('is-on');
    setTimeout(function () {
      // Reset the old word below the line without animating it back.
      cur.classList.add('no-t');
      cur.classList.remove('is-out');
      void cur.offsetWidth;
      cur.classList.remove('no-t');
    }, 900);
  }, 2800);
})();
