// Screenshot viewer. Any link to an image opens it over the page instead of leaving it.
// Close with the button, Esc, or a click outside the image. Arrow keys move between screenshots.
(function () {
  var sel = 'a[href$=".webp"], a[href$=".png"], a[href$=".jpg"]';
  var links = [].slice.call(document.querySelectorAll(sel));
  if (!links.length) return;
  var dlg = document.createElement('dialog');
  dlg.className = 'lb';
  dlg.setAttribute('aria-label', 'Screenshot');
  dlg.innerHTML = '<figure class="lb__fig"><img class="lb__img" alt=""><figcaption class="lb__cap"></figcaption></figure>' +
    '<button type="button" class="lb__close" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
    '<button type="button" class="lb__nav lb__nav--prev" aria-label="Previous screenshot"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>' +
    '<button type="button" class="lb__nav lb__nav--next" aria-label="Next screenshot"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>' +
    '<p class="lb__count" aria-live="polite"></p>';
  document.body.appendChild(dlg);
  var img = dlg.querySelector('.lb__img'), cap = dlg.querySelector('.lb__cap'), count = dlg.querySelector('.lb__count');
  var prev = dlg.querySelector('.lb__nav--prev'), next = dlg.querySelector('.lb__nav--next');
  var cur = 0, opener = null;

  function captionFor(a) {
    var fig = a.closest('figure');
    var fc = fig && fig.querySelector('figcaption');
    if (!fc) return '';
    var t = fc.cloneNode(true);
    t.querySelectorAll('a').forEach(function (x) { if (/full size/i.test(x.textContent)) x.remove(); });
    return t.textContent.trim();
  }
  function show(i) {
    cur = (i + links.length) % links.length;
    var a = links[cur], inner = a.querySelector('img');
    img.src = a.getAttribute('href');
    img.alt = inner ? inner.alt : '';
    cap.textContent = captionFor(a);
    var many = links.length > 1;
    prev.hidden = next.hidden = !many;
    count.textContent = many ? (cur + 1) + ' of ' + links.length : '';
  }
  function open(i, a) {
    opener = a;
    show(i);
    dlg.showModal();
    document.documentElement.classList.add('lb-open');
  }
  links.forEach(function (a, i) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
      e.preventDefault();
      open(i, a);
    });
  });
  dlg.querySelector('.lb__close').addEventListener('click', function () { dlg.close(); });
  prev.addEventListener('click', function () { show(cur - 1); });
  next.addEventListener('click', function () { show(cur + 1); });
  dlg.addEventListener('click', function (e) {
    if (e.target === dlg || e.target.classList.contains('lb__fig')) dlg.close();
  });
  dlg.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(cur - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); show(cur + 1); }
  });
  dlg.addEventListener('close', function () {
    document.documentElement.classList.remove('lb-open');
    if (opener) opener.focus({ preventScroll: true });
  });
})();
