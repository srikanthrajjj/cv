// Screen galleries: arrow buttons scroll the row; buttons dim at either end.
(function () {
  if (window.__gal) return;
  window.__gal = true;
  document.querySelectorAll('.gal').forEach(function (g) {
    var row = g.querySelector('.gal__row');
    var btns = g.querySelectorAll('.gal__btn');
    if (!row) return;
    function update() {
      var max = row.scrollWidth - row.clientWidth - 2;
      btns[0].disabled = row.scrollLeft <= 2;
      btns[1].disabled = row.scrollLeft >= max;
      g.classList.toggle('gal--fits', max <= 0);
    }
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        var dir = +b.getAttribute('data-dir');
        row.scrollBy({ left: dir * row.clientWidth * 0.8, behavior: 'smooth' });
      });
    });
    row.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  });
})();
