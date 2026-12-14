// Phone peek: rest the pointer on a phone screen and it grows to full height over a blurred page.
// Move the pointer off the big phone and it shrinks back. On touch screens, tap to open and tap to close.
(function () {
  var phones = [].slice.call(document.querySelectorAll('main .dev'));
  if (!phones.length) return;
  var hover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DUR = still ? 0 : 420;
  var layer = null, box = null, src = null, timer = 0, closing = false, armed = new WeakMap();

  function target(r) {
    var vh = window.innerHeight, vw = window.innerWidth;
    var h = Math.min(vh * 0.88, 900);
    var w = h * (r.width / r.height);
    if (w > vw * 0.92) { w = vw * 0.92; h = w * (r.height / r.width); }
    var cx = r.left + r.width / 2;
    var left = Math.min(Math.max(cx - w / 2, 16), vw - w - 16);
    return { left: left, top: (vh - h) / 2, width: w, height: h };
  }
  function flip(from, to) {
    var sx = from.width / to.width;
    return 'translate(' + (from.left - to.left) + 'px,' + (from.top - to.top) + 'px) scale(' + sx + ')';
  }
  function open(dev) {
    if (layer) return;
    src = dev;
    var r = dev.getBoundingClientRect();
    var t = target(r);
    layer = document.createElement('div');
    layer.className = 'peek';
    layer.setAttribute('aria-hidden', 'true');
    box = document.createElement('div');
    box.className = 'peek__dev';
    box.style.cssText = 'left:' + t.left + 'px;top:' + t.top + 'px;width:' + t.width + 'px;';
    var clone = dev.cloneNode(true);
    clone.querySelectorAll('img').forEach(function (i) { i.loading = 'eager'; });
    box.appendChild(clone);
    layer.appendChild(box);
    document.body.appendChild(layer);
    box.style.transform = flip(r, t);
    dev.style.visibility = 'hidden';
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        layer.classList.add('is-on');
        box.style.transform = 'none';
      });
    });
    if (hover) box.addEventListener('pointerleave', close);
    layer.addEventListener('click', close);
    window.addEventListener('scroll', close, { passive: true });
    window.addEventListener('keydown', onKey);
  }
  function close(e) {
    if (!layer || closing) return;
    closing = true;
    var r = src.getBoundingClientRect();
    // Only stay disarmed if the pointer ends up over the small phone again, so it doesn't reopen at once.
    var x = e && e.clientX, y = e && e.clientY;
    var over = typeof x === 'number' && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    var t = box.getBoundingClientRect();
    layer.classList.remove('is-on');
    box.style.transform = flip(r, { left: parseFloat(box.style.left), top: parseFloat(box.style.top), width: t.width, height: t.height });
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

  phones.forEach(function (dev) {
    armed.set(dev, true);
    if (hover) {
      dev.addEventListener('pointerenter', function () {
        if (armed.get(dev) === false) return;
        clearTimeout(timer);
        timer = setTimeout(function () { open(dev); }, 260);
      });
      dev.addEventListener('pointerleave', function () {
        clearTimeout(timer);
        if (!layer) armed.set(dev, true);
      });
    } else {
      dev.addEventListener('click', function () { open(dev); });
    }
  });
})();
