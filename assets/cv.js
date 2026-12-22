// Download my CV: the page slides out of its pocket, folds into a paper plane and flies off.
// The link is a plain download, so the file starts at once and the plane is only there for joy.
(function () {
  var links = document.querySelectorAll('.cv');
  if (!links.length) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  // One outline with nine points goes from a page, to folded corners, to a dart seen from above.
  function shape(p) { return 'polygon(' + p.map(function (v) { return v[0] + '% ' + v[1] + '%'; }).join(',') + ')'; }
  var PAGE = shape([[50, 0], [100, 0], [100, 0], [100, 100], [50, 100], [50, 100], [50, 100], [0, 100], [0, 0]]);
  var HOUSE = shape([[50, 0], [75, 18], [100, 36], [100, 100], [50, 100], [50, 100], [50, 100], [0, 100], [0, 36]]);
  var DART = shape([[50, 0], [66, 42], [82, 84], [90, 100], [56, 88], [50, 100], [44, 88], [10, 100], [18, 84]]);

  function bezier(p, k) {
    var m = 1 - k;
    return [0, 1].map(function (i) { return m * m * m * p[0][i] + 3 * m * m * k * p[1][i] + 3 * m * k * k * p[2][i] + k * k * k * p[3][i]; });
  }
  function fly(link) {
    var sheet = link.querySelector('.cv__sheet'), r = sheet.getBoundingClientRect(), w = sheet.offsetWidth, h = sheet.offsetHeight;
    var plane = document.createElement('div');
    plane.className = 'cv-plane';
    plane.setAttribute('aria-hidden', 'true');
    plane.innerHTML = '<div class="cv-plane__skin"></div><div class="cv-plane__fold"></div>';
    plane.style.cssText = 'width:' + w + 'px;height:' + h + 'px;left:' + (r.left + r.width / 2 - w / 2) + 'px;top:' + (r.top + r.height / 2 - h / 2) + 'px';
    document.body.appendChild(plane);
    link.classList.add('is-sent');

    var skin = plane.firstChild, fold = plane.lastChild, up = -h * 0.55;
    // 1. Out of the pocket and into folds.
    plane.animate([{ transform: 'rotate(-3deg)' }, { transform: 'translateY(' + up + 'px) rotate(0deg)' }], { duration: 320, easing: 'cubic-bezier(0.3, 0.9, 0.4, 1)', fill: 'forwards' });
    [skin, fold].forEach(function (e) {
      e.animate([{ clipPath: PAGE }, { clipPath: HOUSE, offset: 0.5, easing: 'ease-in-out' }, { clipPath: DART }], { duration: 620, delay: 260, easing: 'ease-in-out', fill: 'both' });
    });
    fold.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: 300, fill: 'both' });

    // 2. A dip, then a long climb out of the top right corner, always nose first.
    var x1 = innerWidth - r.left + 160, y1 = -r.top - 260, x0 = 0, y0 = up;
    var path = [[x0, y0], [-120, y0 + 190], [Math.min(420, x1 * 0.55), y0 + 170], [x1, y1]], steps = [];
    for (var i = 0; i <= 28; i++) {
      var k = i / 28, a = bezier(path, k), b = bezier(path, Math.min(1, k + 0.01)), c = bezier(path, Math.max(0, k - 0.01));
      var turn = Math.atan2(b[1] - c[1], b[0] - c[0]) * 57.2958 + 90, s = 1 - 0.55 * Math.min(1, k * 2.2);
      if (turn > 180) turn -= 360;
      turn *= Math.min(1, k * 5); // It noses round from pointing straight up.
      steps.push({ transform: 'translate(' + a[0].toFixed(1) + 'px,' + a[1].toFixed(1) + 'px) rotate(' + turn.toFixed(1) + 'deg) scale(' + s.toFixed(3) + ')' });
    }
    plane.animate(steps, { duration: 1500, delay: 900, easing: 'cubic-bezier(0.45, 0.05, 0.75, 0.6)', fill: 'forwards' }).onfinish = function () { plane.remove(); };
  }

  Array.prototype.forEach.call(links, function (link) {
    var name = link.querySelector('.cv__name'), said = link.parentNode.querySelector('.cv__said'), label = name.textContent, timer = 0;
    link.addEventListener('click', function () {
      if (timer) return; // Still in the air. The file downloads again all the same.
      name.textContent = 'On its way';
      said.textContent = 'Your download is on its way.';
      if (!reduce.matches && link.animate) fly(link);
      timer = setTimeout(function () {
        timer = 0;
        name.textContent = label;
        said.textContent = '';
        link.classList.remove('is-sent'); // A fresh copy slides up.
      }, 3200);
    });
  });
})();
