// Headline word swap. Each word leaves letter by letter (up and soft blur),
// then the next word rises in letter by letter. One word at a time, no overlap ghosting.
// Reduced motion: stays on the first word.
(function () {
  var words = document.querySelectorAll('.swap__w');
  if (words.length < 2) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Split every word into letters. Index drives the stagger.
  words.forEach(function (w) {
    var t = w.textContent;
    w.textContent = '';
    for (var i = 0; i < t.length; i++) {
      var l = document.createElement('span');
      l.className = 'l';
      l.textContent = t[i];
      l.style.setProperty('--i', i);
      w.appendChild(l);
    }
    w.style.setProperty('--n', t.length);
  });
  document.querySelector('.swap').classList.add('is-split');

  var i = 0;
  setInterval(function () {
    if (document.hidden) return;
    var cur = words[i];
    i = (i + 1) % words.length;
    var nxt = words[i];
    cur.classList.remove('is-on');
    cur.classList.add('is-out');
    nxt.classList.add('is-on');
    document.dispatchEvent(new CustomEvent('hero:swap'));
    setTimeout(function () {
      // Park the old word below the line again, without animating it back.
      cur.classList.add('no-t');
      cur.classList.remove('is-out');
      void cur.offsetWidth;
      cur.classList.remove('no-t');
    }, 1100);
  }, 3200);
})();
