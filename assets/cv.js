// Download my CV: one pull and the page is out of its pocket, drops straight down as fast as a real one would, and goes into a brass letter
// slot at the bottom of the screen, as if it was posted into your computer. The file is saved when the page is in. Without this script, or
// with reduced motion, the link is a plain download and the file starts at once.
(function () {
  var links = document.querySelectorAll('.cv');
  if (!links.length) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  if (!reduce.matches) new Image().src = '/assets/cv/page-fast.webp'; // So it is there when the page falls.
  function sound(name) {
    var ctx = window.BLR_ROOM && window.BLR_ROOM.speaker && window.BLR_ROOM.speaker();
    if (ctx && window.BLR_SOUND) window.BLR_SOUND[name](ctx);
  }
  function part(name, inside) {
    var e = document.createElement('div');
    e.className = name; e.setAttribute('aria-hidden', 'true');
    if (inside) e.innerHTML = inside;
    document.body.appendChild(e);
    return e;
  }

  // How fast things fall, in pixels. The page is 28 cm high in real life, so this is the real thing, at the size it is drawn.
  function gravity(h) { return 9.81 * h / 0.28; }

  // Gives back how many milliseconds it takes until the page has gone into the slot.
  function post(link) {
    var sheet = link.querySelector('.cv__sheet'), front = link.querySelector('.cv__pocket'), at = link.getBoundingClientRect(), m = new DOMMatrix(getComputedStyle(sheet).transform), w = sheet.offsetWidth, h = sheet.offsetHeight, BIG = 1.06;
    // x is the middle of the page, foot is its lower edge. It starts exactly where the page in the pocket is.
    var x = at.left + sheet.offsetLeft + w / 2 + m.e, foot = at.top + sheet.offsetTop + h + m.f, lean = Math.atan2(m.b, m.a) * 57.3, pocket = at.bottom - 80;
    var root = document.documentElement, slot = part('cv-slot', '<i></i><b>Downloads</b>'), slit = innerHeight - 43;
    x = clamp(x, slot.offsetWidth / 2 + 6, root.clientWidth - slot.offsetWidth / 2 - 6);
    slot.style.left = x - slot.offsetWidth / 2 + 'px';
    var page = part('cv-page', '<div class="cv-page__cut"><div class="cv-page__skin"></div><div class="cv-page__blur"></div></div>'), cut = page.firstChild, skin = cut.firstChild, blur = cut.lastChild;
    page.style.width = w + 'px'; page.style.height = h + 'px';
    link.classList.add('is-sent'); root.classList.add('cv-posting');

    // One quick pull and it is out of the pocket. From then on there is only gravity: up, over, and straight down into the slot. All in seconds.
    var g = gravity(h), rise = Math.max(24, foot - pocket + 8), v0 = Math.sqrt(2 * g * rise), top = v0 / g, enter = top + Math.sqrt(2 * Math.max(40, slit - foot + rise) / g), v = g * (enter - top);
    var IN = Math.max(0.07, h * BIG / v), all = enter + IN, N = Math.ceil(all * 120), move = [], clip = [], sharp = [], fast = [];
    for (var i = 0; i <= N; i++) {
      var t = i / N * all, y, below = 0, haste, size = 1 + (BIG - 1) * clamp(t / top, 0, 1);
      if (t < enter) { y = foot - v0 * t + g * t * t / 2; if (t < top) below = clamp((y - pocket) / size, 0, h); haste = Math.abs(g * t - v0); }
      else { y = slit + h * BIG * (t - enter) / IN; below = clamp((y - slit) / size, 0, h); haste = v; }
      haste = clamp((haste - 800) / 1300, 0, 0.92);
      move.push({ transform: 'translate(' + (x - w / 2).toFixed(1) + 'px,' + (y - h).toFixed(1) + 'px) rotate(' + (lean * clamp(1 - t / (enter * 0.8), 0, 1)).toFixed(2) + 'deg) scale(' + size.toFixed(3) + ')' });
      clip.push({ clipPath: 'inset(0 -40px ' + (below ? below + 22 : 0).toFixed(1) + 'px)' });
      sharp.push({ opacity: 1 - haste * haste }); fast.push({ opacity: haste });
    }
    var time = { duration: all * 1000, fill: 'both' };
    page.animate(move, time); cut.animate(clip, time); skin.animate(sharp, time); blur.animate(fast, time);
    front.animate([{ transform: 'none' }, { transform: 'translateY(-4px) rotate(-0.8deg)', offset: 0.22 }, { transform: 'translateY(1px) rotate(0.3deg)', offset: 0.55 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
    sound('paper');
    // It falls through the branch: the leaves it touches are pushed aside, one or two come off, and the bird jumps.
    if (window.BLR_TRIP) window.BLR_TRIP.draught(x, w * BIG / 2, function (y) { return y > foot - rise && y < slit ? (top + Math.sqrt(2 * (y - foot + rise) / g)) * 1000 : -1; });

    // The slot is up before the page is there. It takes the knock when the page goes in, and sinks away again.
    var off = 'translateY(110%)';
    slot.animate([{ transform: off }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(0.2, 1.1, 0.4, 1)', fill: 'both' });
    setTimeout(function () {
      sound('drop');
      slot.animate([{ transform: 'none' }, { transform: 'translateY(7px)', offset: 0.18 }, { transform: 'translateY(-2px)', offset: 0.45 }, { transform: 'translateY(1px)', offset: 0.7 }, { transform: 'none' }], { duration: 340, easing: 'ease-out' });
    }, enter * 1000);
    setTimeout(function () {
      page.remove();
      slot.animate([{ transform: 'none' }, { transform: off }], { duration: 320, delay: 900, easing: 'cubic-bezier(0.6, 0, 0.9, 0.5)', fill: 'forwards' }).onfinish = function () { slot.remove(); root.classList.remove('cv-posting'); };
    }, all * 1000);
    return all * 1000;
  }

  Array.prototype.forEach.call(links, function (link) {
    var name = link.querySelector('.cv__name'), said = link.parentNode.querySelector('.cv__said'), label = name.textContent, busy = false;
    // Starting the sound takes a moment, so that happens on the press, before anything moves.
    link.addEventListener('pointerdown', function () { if (!reduce.matches && window.BLR_ROOM && window.BLR_ROOM.speaker) window.BLR_ROOM.speaker(); });
    // The click that saves the file is this one, made when the page is in the slot.
    function save() {
      var a = document.createElement('a');
      a.href = link.href; a.download = link.getAttribute('download');
      document.body.appendChild(a); a.click(); a.remove();
    }
    link.addEventListener('click', function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      if (busy) { e.preventDefault(); return; } // Still on its way.
      busy = true;
      name.textContent = 'On its way';
      said.textContent = 'Your CV is on its way.';
      var falls = !reduce.matches && link.animate, ms = falls ? post(link) : 300;
      if (falls) e.preventDefault();
      setTimeout(function () { if (falls) save(); name.textContent = 'Saving now'; said.textContent = 'Your CV is being saved.'; }, ms);
      setTimeout(function () { link.classList.remove('is-sent'); }, ms + 700); // A fresh copy slides up.
      setTimeout(function () { busy = false; name.textContent = label; said.textContent = ''; }, ms + 2600);
    });
  });
})();
