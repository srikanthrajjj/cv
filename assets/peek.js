// Peek: rest the pointer on a screen in a case study and it grows over a softly blurred page.
// Phones grow to full height; wide screenshots grow to nearly full width. Move off it and it shrinks back.
// A click on a screenshot opens the full-size viewer. On touch screens, phones open with a tap.
(function () {
  var items = [].slice.call(document.querySelectorAll('article .dev, article img.wshot, article .feat__img img'));
  if (!items.length) return;
  var hover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DUR = still ? 0 : 420;
  var layer = null, box = null, src = null, timer = 0, closing = false, armed = new WeakMap();

  function target(r) {
    var vh = window.innerHeight, vw = window.innerWidth, ratio = r.width / r.height;
    var h = Math.min(vh * 0.88, ratio < 1 ? 900 : 1100);
    var w = h * ratio;
    if (w > vw * 0.92) { w = vw * 0.92; h = w / ratio; }
    var cx = r.left + r.width / 2;
    var left = Math.min(Math.max(cx - w / 2, 16), vw - w - 16);
    return { left: left, top: (vh - h) / 2, width: w, height: h };
  }
  function flip(from, to) {
    return 'translate(' + (from.left - to.left) + 'px,' + (from.top - to.top) + 'px) scale(' + (from.width / to.width) + ')';
  }
  function inside(x, y) {
    if (!box) return false;
    var b = box.getBoundingClientRect();
    return x >= b.left && x <= b.right && y >= b.top && y <= b.bottom;
  }
  function open(el) {
    if (layer) return;
    var r = el.getBoundingClientRect();
    var t = target(r);
    if (t.width < r.width * 1.18) return; // already big enough, nothing to gain
    src = el;
    layer = document.createElement('div');
    layer.className = 'peek';
    layer.setAttribute('aria-hidden', 'true');
    box = document.createElement('div');
    box.className = 'peek__dev' + (el.tagName === 'IMG' ? ' peek__shot' : '');
    box.style.cssText = 'left:' + t.left + 'px;top:' + t.top + 'px;width:' + t.width + 'px;';
    var clone = el.cloneNode(true);
    if (clone.tagName === 'IMG') clone.loading = 'eager';
    clone.querySelectorAll && clone.querySelectorAll('img').forEach(function (i) { i.loading = 'eager'; });
    box.appendChild(clone);
    layer.appendChild(box);
    document.body.appendChild(layer);
    box.style.transform = flip(r, t);
    el.style.visibility = 'hidden';
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { layer.classList.add('is-on'); box.style.transform = 'none'; });
    });
    if (hover) {
      box.addEventListener('pointerleave', close);
      layer.addEventListener('pointermove', function (e) { if (!closing && !inside(e.clientX, e.clientY)) close(e); });
    }
    layer.addEventListener('click', function (e) {
      var link = src && src.closest('a[href]');
      var onShot = inside(e.clientX, e.clientY);
      close(e);
      if (link && onShot) setTimeout(function () { link.click(); }, DUR ? 60 : 0);
    });
    window.addEventListener('scroll', close, { passive: true });
    window.addEventListener('keydown', onKey);
  }
  function close(e) {
    if (!layer || closing) return;
    closing = true;
    var r = src.getBoundingClientRect();
    var b = box.getBoundingClientRect();
    var x = e && e.clientX, y = e && e.clientY;
    var over = typeof x === 'number' && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    layer.classList.remove('is-on');
    box.style.transform = flip(r, { left: parseFloat(box.style.left), top: parseFloat(box.style.top), width: b.width, height: b.height });
    window.removeEventListener('scroll', close);
    window.removeEventListener('keydown', onKey);
    var done = src;
    armed.set(done, !over);
    setTimeout(function () {
      if (layer) layer.remove();
      done.style.visibility = '';
      layer = box = src = null;
      closing = false;
    }, DUR);
  }
  function onKey(e) { if (e.key === 'Escape') close(); }

  items.forEach(function (el) {
    armed.set(el, true);
    var isPhone = el.classList.contains('dev');
    if (hover) {
      el.addEventListener('pointerenter', function () {
        if (armed.get(el) === false) return;
        clearTimeout(timer);
        timer = setTimeout(function () { open(el); }, isPhone ? 260 : 380);
      });
      el.addEventListener('pointerleave', function () {
        clearTimeout(timer);
        if (!layer) armed.set(el, true);
      });
    } else if (isPhone) {
      el.addEventListener('click', function () { open(el); });
    }
  });
})();
