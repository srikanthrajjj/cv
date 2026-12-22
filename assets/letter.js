// The end of every page: write a letter, put it in the red letter box, and the parakeet flies off with it.
// Drag the letter to the box with a mouse, or press Post it. Either way the visitor's own email app opens with the letter in it.
// Without this file the letter is a plain form that opens the same email. Pictures are in assets/letter/, the bird is the one from the window.
(function () {
  var stage = document.querySelector('.post__stage');
  if (!stage || !stage.animate) return;
  function el(name) { return stage.querySelector('.post__' + name); }
  var form = el('letter'), sheet = el('sheet'), text = el('text'), box = el('box'), flap = el('flap'), layer = el('layer'), bird = el('bird'), catchEl = el('catch'), sent = el('sent'), starts = stage.querySelectorAll('[data-start]');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TO = form.getAttribute('action').slice(7), SUBJECT = form.elements.subject.value, FOLD = 440;

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function sound(name) {
    var ctx = window.BLR_ROOM && window.BLR_ROOM.speaker();
    if (ctx && window.BLR_SOUND[name]) window.BLR_SOUND[name](ctx);
  }

  // ---------- Where things are, in pixels from the top left of the stage. The box was drawn 360 wide.
  var at = {};
  function measure() {
    var k = box.offsetWidth / 360, x = box.offsetLeft, y = box.offsetTop;
    at = { k: k, left: x + 29 * k, right: x + 291 * k, mouth: { x: x + 160 * k, y: y + 178 * k }, lip: y + 158 * k, perch: { x: x + 156 * k, y: y + 29 * k }, bird: 176 * k };
    bird.style.width = bird.style.height = at.bird + 'px';
  }

  // ---------- The parakeet. The sheet is 4 by 4: pictures 0 to 7 turn its head, 8 to 15 are one wing beat. It always faces left.
  var me = { state: 'away', t: 0, head: 0, want: 0, look: 0, nod: 0, from: null }, back = 0;
  // x, y is where its feet are. In the air its body is drawn lower in the picture, so the picture is lifted.
  function pose(cell, x, y, size, alpha, squash) {
    var flying = cell > 7;
    bird.style.backgroundPosition = cell % 4 * 33.3333 + '% ' + Math.floor(cell / 4) * 33.3333 + '%';
    bird.style.opacity = alpha;
    bird.style.transform = 'translate(' + (x - at.bird * 0.375).toFixed(2) + 'px,' + (y - at.bird * (flying ? 0.788 : 0.619)).toFixed(2) + 'px) scale(' + size.toFixed(4) + ',' + (size * (squash || 1)).toFixed(4) + ')';
  }
  function wings(t) { return 8 + Math.floor(t * 92) % 8; }
  function turn(state) { me.state = state; me.t = 0; bird.hidden = state === 'away' || state === 'hidden'; }
  function behind(on) { bird.classList.toggle('is-behind', on); }
  function fly(t, dt) {
    var p = at.perch, u, e, x, y;
    me.t += dt;
    if (me.state === 'in') {
      // Out of the distance, growing until it lands on the roof.
      u = clamp(me.t / 1.5, 0, 1); e = 1 - Math.pow(1 - u, 2.2);
      x = Math.min(p.x + 330, stage.offsetWidth + stage.getBoundingClientRect().left - 60);
      pose(wings(me.t), lerp(x, p.x, e) - Math.sin(e * Math.PI) * 60, lerp(p.y - 230, p.y, e) + Math.sin(e * Math.PI) * 30, lerp(0.1, 1, Math.pow(e, 1.7)), clamp(u * 8, 0, 1));
      if (u === 1) { turn('sit'); nudge(1.2); }
    } else if (me.state === 'sit') {
      me.head += clamp(me.want - me.head, -dt * 16, dt * 16);
      me.nod = Math.max(0, me.nod - dt * 7);
      // Now and then it looks somewhere else by itself.
      if (t > me.look) { me.want = Math.random() < 0.4 ? 4 + Math.random() * 3 : Math.random() * 2; me.look = t + 1.2 + Math.random() * 2.6; }
      pose(clamp(Math.round(me.head), 0, 7), p.x, p.y, 1, 1, 1 - 0.05 * Math.sin(me.nod * Math.PI) - 0.09 * Math.max(0, 1 - me.t * 6));
    } else if (me.state === 'hop') {
      u = clamp(me.t / 0.4, 0, 1);
      pose(wings(me.t), p.x, p.y - Math.sin(u * Math.PI) * 34, 1, 1);
      if (u === 1) { turn('peer'); }
    } else if (me.state === 'peer') {
      // Back on the roof, it looks down at the mouth of the box.
      pose(0, p.x, p.y, 1, 1, 1 - 0.12 * smooth(me.t / 0.12));
      if (me.t > 0.26) { turn('dive'); sound('wings'); }
    } else if (me.state === 'dive') {
      // Up a little, then down behind the box.
      u = clamp(me.t / 0.42, 0, 1); behind(u > 0.4);
      pose(wings(me.t), p.x + 8 * u, p.y + (u < 0.4 ? -46 * Math.sin(u / 0.4 * Math.PI / 2) : lerp(-46, 200, Math.pow((u - 0.4) / 0.6, 1.5))) * at.k, 1, 1);
      if (u === 1) turn('hidden');
    } else if (me.state === 'hidden') {
      if (me.t > 0.36) { catchEl.hidden = false; turn('carry'); }
    } else if (me.state === 'carry') {
      // Out from behind the box with the letter, and away over the top left of the page, coming nearer as it goes.
      u = clamp(me.t / 1.9, 0, 1); e = lerp(u, u * u, 0.45);
      var ax = p.x, ay = p.y + 215 * at.k, bx = at.left - 210, by = ay + 40, cx = -stage.getBoundingClientRect().left - at.bird * 1.6, cy = p.y - 300, m = 1 - e;
      x = m * m * ax + 2 * m * e * bx + e * e * cx; y = m * m * ay + 2 * m * e * by + e * e * cy;
      if (x + at.bird * 0.6 < at.left) behind(false);
      pose(wings(me.t), x, y + Math.sin(me.t * 21) * 3, lerp(1, 1.25, e), 1);
      catchEl.style.transform = 'translateY(' + (-Math.sin((Math.floor(me.t * 92) % 8) / 8 * 6.2832) * 0.037 * at.bird).toFixed(1) + 'px) rotate(' + (8 + 9 * Math.sin(me.t * 13)).toFixed(1) + 'deg)';
      if (u === 1) { catchEl.hidden = true; turn('away'); back = t + 5; }
    }
  }
  // It reads along: it looks at the letter while someone writes, and otherwise at the mouse.
  function lookAt(want, forSeconds) { me.want = want; me.look = performance.now() / 1000 + forSeconds; }
  document.addEventListener('pointermove', function (e) {
    if (me.state !== 'sit' || e.pointerType === 'touch' || document.activeElement === text) return;
    var r = stage.getBoundingClientRect(), dx = e.clientX - r.left - at.perch.x;
    lookAt(clamp(2.6 + dx / 70, 0, 7), 2.5);
  }, { passive: true });

  // ---------- The clock for all of it. Runs only while there is something to see.
  var seen = false, last = 0, running = false;
  function tick(ms) {
    var t = ms / 1000, dt = Math.min(0.05, t - last);
    last = t;
    if (!seen && !hand && me.state !== 'carry') { running = false; return; }
    requestAnimationFrame(tick);
    if (back && t > back && seen && me.state === 'away') { back = 0; turn('in'); }
    if (me.state !== 'away') fly(t, dt);
    if (hand) carry(dt);
  }
  function run() { if (!running && !reduce) { running = true; last = performance.now() / 1000; requestAnimationFrame(tick); } }

  // ---------- The flap and the box itself
  function openFlap(v) { flap.style.backgroundPosition = '0 ' + Math.round(clamp(v, 0, 1) * 4) * 25 + '%'; }
  function nudge(size) {
    if (reduce) return;
    var f = [0, -1, 0.8, -0.5, 0.25, 0].map(function (v) { return { transform: 'rotate(' + v * size * 0.55 + 'deg) translateY(' + Math.abs(v) * size + 'px)' }; });
    box.animate(f, { duration: 420, easing: 'ease-out' });
  }

  // ---------- The letter in the hand. An Indian inland letter is one sheet that folds in three and becomes its own envelope.
  // So the sheet is copied into three panels: the bottom one folds up, then the top one folds down and shows the address on its back.
  var hand = null;
  function copyOfSheet() {
    var c = sheet.cloneNode(true), words = document.createElement('div'), t = c.querySelector('.post__text');
    words.className = 'post__text post__text--copy'; words.textContent = text.value;
    t.parentNode.replaceChild(words, t);
    c.removeAttribute('id');
    c.querySelectorAll('[id],[for]').forEach(function (n) { n.removeAttribute('id'); n.removeAttribute('for'); });
    c.querySelectorAll('button').forEach(function (n) { n.tabIndex = -1; });
    return c;
  }
  function pickUp(x, y) {
    measure();
    var w = sheet.offsetWidth, h = sheet.offsetHeight / 3, left = form.offsetLeft, top = form.offsetTop + h;
    var root = document.createElement('div'), copy = copyOfSheet();
    root.className = 'post__fold'; root.setAttribute('aria-hidden', 'true');
    root.style.cssText = 'width:' + w + 'px;height:' + h + 'px;--w:' + w + 'px;--h:' + h + 'px';
    root.innerHTML = ['mid', 'low', 'top'].map(function (n, i) {
      return '<div class="post__panel post__panel--' + n + '"><div class="post__face"></div>' + (i ? '<div class="post__back"></div>' : '') + '</div>';
    }).join('');
    root.querySelectorAll('.post__face').forEach(function (f, i) { var c = copy.cloneNode(true); c.style.top = -h * [1, 2, 0][i] + 'px'; f.appendChild(c); });
    root.querySelector('.post__panel--top .post__back').innerHTML = el('address').innerHTML;
    layer.appendChild(root);
    form.classList.add('is-lifted');
    var cx = left + w / 2, cy = top + h / 2;
    hand = { root: root, low: root.children[1], top: root.children[2], w: w, h: h, home: { x: cx, y: cy }, x: cx, y: cy, tx: cx, ty: cy, grab: { x: (x === undefined ? cx : x) - cx, y: (y === undefined ? cy : y) - cy }, fold: 0, want: 1, size: 1, tilt: -1.6, lean: 0, vx: 0, mode: 'hold' };
    draw(); sound('paper'); run();
  }
  function draw() {
    var h = hand, a = 179.9 * smooth(h.fold / 0.58), b = 178.4 * smooth((h.fold - 0.4) / 0.6);
    h.low.style.transform = 'translateZ(0.4px) rotateX(' + a.toFixed(2) + 'deg)';
    h.top.style.transform = 'translateZ(1.6px) rotateX(' + (-b).toFixed(2) + 'deg)';
    h.root.style.setProperty('--dim', (0.22 * Math.sin(h.fold * Math.PI)).toFixed(3));
    h.root.style.transform = 'translate(' + (h.x - h.w / 2).toFixed(2) + 'px,' + (h.y - h.h / 2).toFixed(2) + 'px) perspective(1100px) rotateZ(' + h.tilt.toFixed(2) + 'deg) scale(' + h.size.toFixed(4) + ') rotateX(' + h.lean.toFixed(2) + 'deg)';
  }
  // How big the folded letter is in the hand, and in the mouth of the box.
  function small() { return 206 * at.k / hand.w; }
  function tiny() { return 150 * at.k / hand.w; }
  function near() { return 1 - clamp((Math.hypot(hand.x - at.mouth.x, hand.y - at.mouth.y) - 40) / 150, 0, 1); }
  function carry(dt) {
    var h = hand, k = 1 - Math.exp(-dt * 20), ox = h.x;
    h.fold = clamp(h.fold + (h.want ? 1 : -1.25) * dt * 1000 / FOLD, 0, 1);
    if (h.mode === 'hold' || h.mode === 'home') {
      h.x = lerp(h.x, h.tx, k); h.y = lerp(h.y, h.ty, k);
      h.vx = lerp(h.vx, (h.x - ox) / Math.max(dt, 0.001), 0.2);
      h.size = lerp(h.size, h.want ? lerp(1, small(), smooth(h.fold)) : 1, k * 0.7);
      h.tilt = lerp(h.tilt, h.mode === 'home' ? -1.6 : clamp(h.vx * 0.012, -14, 14), k * 0.6);
      openFlap(h.mode === 'hold' ? near() : 0);
      if (h.mode === 'home' && h.fold === 0 && Math.hypot(h.x - h.tx, h.y - h.ty) < 0.6) { putDown(); return; }
    } else {
      // Posting: over to the mouth in an arc, then up and in under the hood.
      h.t += dt;
      var u = smooth(h.t / 0.52), v = clamp((h.t - 0.5) / 0.34, 0, 1), below = at.lip + h.h * tiny() * 0.36;
      h.x = lerp(h.from.x, at.mouth.x, u); h.y = lerp(h.from.y, below, u) - Math.sin(u * Math.PI) * h.arc;
      h.size = lerp(h.from.size, tiny(), u); h.tilt = lerp(h.from.tilt, 0, u); h.lean = 52 * smooth((h.t - 0.3) / 0.25);
      openFlap(u * 1.2);
      if (v > 0) { layer.classList.add('is-in'); layer.style.setProperty('--lip', at.lip + 'px'); h.y -= h.h * tiny() * 1.05 * v * v; }
      if (v === 1) { posted(); return; }
    }
    draw();
  }
  function putDown() {
    if (hand) hand.root.remove();
    hand = null;
    layer.classList.remove('is-in');
    form.classList.remove('is-lifted');
    openFlap(0);
  }

  // ---------- Posting
  var done = false;
  function post() {
    if (done) return;
    done = true;
    text.blur();
    if (reduce) { form.classList.add('is-gone'); thank(); mail(); return; }
    // On a phone the box may be above the screen.
    var up = box.getBoundingClientRect().top < 40;
    if (up) scrollBy({ top: box.getBoundingClientRect().top - 90, behavior: 'smooth' });
    if (!hand) pickUp();
    hand.want = 1; hand.mode = 'hold';
    setTimeout(function () {
      if (!hand) return;
      hand.from = { x: hand.x, y: hand.y, size: hand.size, tilt: hand.tilt }; hand.arc = Math.min(120, Math.abs(hand.x - at.mouth.x) * 0.3); hand.t = 0; hand.mode = 'post';
    }, Math.max((1 - hand.fold) * FOLD + 40, up ? 420 : 0));
    // Browsers only open another app shortly after a click, so this doesn't wait for a tab that has gone quiet.
    setTimeout(mail, 3700);
  }
  function posted() {
    putDown();
    form.classList.add('is-gone');
    sound('drop'); nudge(3.2);
    if (me.state === 'sit' || me.state === 'in') turn('hop');
    setTimeout(function () { nudge(1.6); }, 1150);
    setTimeout(thank, 1500);
  }
  function mail() {
    var a = document.createElement('a');
    a.href = 'mailto:' + TO + '?subject=' + encodeURIComponent(SUBJECT) + '&body=' + encodeURIComponent('Dear Srikanth,\n\n' + text.value.trim() + '\n');
    document.body.appendChild(a); a.click(); a.remove();
  }
  function thank() {
    var now = new Date(), clock = window.BLR_ROOM ? window.BLR_ROOM.clock() : '';
    el('mark-day').textContent = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric' }).format(now).toUpperCase();
    el('mark-time').textContent = clock.toUpperCase();
    el('plate').innerHTML = '<small>Last collected</small><b>' + clock + ' IST</b>';
    form.hidden = true; sent.hidden = false;
    if (!reduce) {
      el('mark').animate([{ transform: 'rotate(-4deg) scale(1.9)', opacity: 0 }, { transform: 'rotate(-9deg) scale(0.96)', opacity: 1, offset: 0.7 }, { transform: 'rotate(-9deg) scale(1)', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(0.5, 0, 0.9, 0.5)' });
      setTimeout(function () { sound('stamp'); }, 175);
    }
    el('thanks').focus({ preventScroll: true });
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); post(); });
  el('again').addEventListener('click', function () {
    done = false; text.value = ''; grow();
    sent.hidden = true; form.hidden = false; form.classList.remove('is-gone');
    if (!reduce) form.animate([{ transform: 'translateY(40px) rotate(2deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(0.2, 0.9, 0.3, 1)' });
    text.focus();
  });

  // ---------- Dragging, with a mouse or a pen. A finger scrolls the page instead, and uses the button.
  var press = null;
  sheet.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'touch' || e.button || done || reduce || hand || e.target.closest('textarea, button')) return;
    e.preventDefault(); // or the label would put the cursor in the letter
    var r = stage.getBoundingClientRect();
    press = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false, ox: r.left, oy: r.top };
    sheet.setPointerCapture(e.pointerId);
  });
  sheet.addEventListener('pointermove', function (e) {
    if (!press || e.pointerId !== press.id) return;
    if (!press.moved && Math.hypot(e.clientX - press.x, e.clientY - press.y) < 5) return;
    var r = stage.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (!press.moved) { press.moved = true; pickUp(press.x - r.left, press.y - r.top); stage.classList.add('is-dragging'); }
    if (!hand) return;
    // As it folds and shrinks, the letter gathers under the hand.
    hand.tx = x - hand.grab.x * 0.3 * (1 - hand.fold); hand.ty = y - hand.grab.y * 0.3 * (1 - hand.fold);
  });
  function release(e) {
    if (!press || e.pointerId !== press.id) return;
    var p = press;
    press = null;
    stage.classList.remove('is-dragging');
    if (!p.moved) { if (e.type === 'pointerup') text.focus(); return; }
    if (!hand) return;
    var over = hand.tx > at.left - 30 && hand.tx < at.right + 30 && hand.ty > at.perch.y - 60 && hand.ty < at.mouth.y + 230 * at.k;
    if (e.type === 'pointerup' && over) post();
    else { hand.mode = 'home'; hand.want = 0; hand.tx = hand.home.x; hand.ty = hand.home.y; }
  }
  sheet.addEventListener('pointerup', release);
  sheet.addEventListener('pointercancel', release);

  // ---------- Writing. The three starters type a first line. They go once someone has written their own.
  var typing = 0, starter = '';
  function grow() { form.classList.toggle('is-own', !!text.value && text.value !== starter); }
  text.addEventListener('input', function () {
    clearInterval(typing); starter = ''; grow();
    if (me.state === 'sit') { lookAt(text.value.length % 9 > 6 ? 1.4 : 0, 2.5); me.nod = 1; }
  });
  text.addEventListener('focus', function () { lookAt(0, 4); });
  starts.forEach(function (b) {
    b.addEventListener('click', function () {
      var line = b.getAttribute('data-start'), n = 0;
      clearInterval(typing);
      starter = line;
      if (reduce) { text.value = line; return; }
      text.value = '';
      typing = setInterval(function () {
        n += 1; text.value = starter = line.slice(0, n);
        if (n % 5 === 1) { lookAt(0, 2); me.nod = 1; }
        if (n >= line.length) clearInterval(typing);
      }, 18);
    });
  });
  // A copy button for anyone without an email app.
  document.querySelectorAll('[data-copy]').forEach(function (b) {
    var label = b.textContent;
    b.addEventListener('click', function () {
      function say(words) { b.textContent = words; setTimeout(function () { b.textContent = label; }, 2200); }
      if (!navigator.clipboard) return say(TO);
      navigator.clipboard.writeText(TO).then(function () { say('Copied'); }, function () { say(TO); });
    });
  });

  // ---------- The bird comes when the box is on screen
  measure();
  addEventListener('resize', measure);
  if (window.ResizeObserver) new ResizeObserver(measure).observe(stage);
  if (reduce) { turn('sit'); pose(0, at.perch.x, at.perch.y, 1, 1); return; }
  new IntersectionObserver(function (es) {
    seen = es[es.length - 1].isIntersecting;
    if (seen) { measure(); run(); }
  }).observe(stage);
  new IntersectionObserver(function (es, watch) {
    if (!es[es.length - 1].isIntersecting) return;
    watch.disconnect();
    turn('in'); run();
  }, { threshold: 0.45 }).observe(box);
})();
