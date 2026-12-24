// The Wardio talk. Press the round portrait and Srikanth explains the project in his own voice, while the pictures move to what he names.
// The words and cues are in _source/talk_wardio.json, the times come from art/talk.py, and build.py puts both in the page (talk_view).
// The voice is the clock: everything here is worked out from where the sound is, so pausing, jumping and a slow connection can't pull it apart.
(function () {
  var go = document.querySelector('.talk-go'), tpl = document.getElementById('talk');
  if (!go || !tpl) return;
  // A stand-in voice or photo is only for this computer. On the live site the button stays away.
  if (tpl.dataset.standin === 'true' && !/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) return;
  go.hidden = false;

  var page = document.documentElement, calm = window.matchMedia('(prefers-reduced-motion: reduce)'), narrow = window.matchMedia('(max-width: 900px)'), phone = window.matchMedia('(max-width: 640px)'), low = window.matchMedia('(max-height: 480px) and (orientation: landscape)');
  var length = parseFloat(tpl.dataset.length), levels = tpl.dataset.levels, voice = null, tune = null, view = null, timer = 0;
  var cues = tpl.dataset.cues.split(';').map(function (c) { var p = c.split(','); return { at: +p[0], show: p[1], point: p[2], lit: p[3] }; });

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  // A picture needs about a second to arrive, so the column sets off before the word: early when he takes a breath there, a bit later when it is in the middle of a sentence.
  // How long he is quiet before the word can be read from the loudness of the recording. What lights up and what he points at waits for the word itself.
  var LIGHT = 0.3;
  cues.forEach(function (c, i) {
    function quiet(k) { return k >= 0 && parseInt(levels[k], 36) < 3; }
    var k = Math.floor(c.at * 20), n = 0, still = 0;
    while (n++ < 4 && !quiet(k)) k--;
    while (quiet(k--)) still++;
    c.go = c.at - clamp(still / 20 + 0.1, 0.7, 1);
    // The thing before it gets its moment first.
    if (i) c.go = Math.max(c.go, Math.min(cues[i - 1].at + 0.4, c.at - 0.35));
  });

  // Nothing is fetched before somebody comes near. Then the voice goes first, and right after it the view is built and laid out unseen, so it can come in smoothly.
  function near() {
    if (!voice) {
      voice = new Audio();
      voice.preload = 'auto';
      voice.src = tpl.dataset.voice;
      if (tpl.dataset.tune && !(navigator.connection || {}).saveData) { tune = new Audio(); tune.preload = 'none'; tune.loop = true; tune.src = tpl.dataset.tune; }
    }
    setTimeout(function () { if (!view) { view = build(); view.warm(); } }, 60);
  }
  ['pointerenter', 'touchstart', 'focus'].forEach(function (e) { go.addEventListener(e, near, { passive: true }); });
  go.addEventListener('click', function () {
    near();
    if (!view) { view = build(); view.warm(); }
    view.open();
  });

  function build() {
    var box = tpl.content.firstElementChild.cloneNode(true);
    document.body.appendChild(box);
    function $(s) { return box.querySelector(s); }
    function all(s) { return [].slice.call(box.querySelectorAll(s)); }
    var stage = $('.tk__stage'), col = $('.tk__col'), over = $('.tk__over'), hand = $('.tk__hand'), face = $('.tk__face'), photo = $('.tk__face img'), side = $('.tk__side'), ring = $('.tk__face canvas'), pen = ring.getContext('2d');
    var head = $('.tk__head'), tones = all('.tk__head span'), caps = all('.tk__cap'), play = $('.tk__play'), clock = $('.tk__time b'), parts = all('.tk__parts button');
    var say = all('.tk__script li').map(function (l) { return { at: +l.dataset.at, part: +l.dataset.part, head: l.dataset.head ? l.dataset.head.split('|') : null, text: l.textContent }; });
    say.forEach(function (s, i) { if (!s.head) s.head = say[i - 1].head; });
    var pics = {}, order = all('.tk-pic').map(function (e) { return pics[e.dataset.pic] = { el: e, inner: e.firstElementChild, film: e.querySelector('video'), spots: {}, late: 0 }; });
    var isOpen = false, led = true, frame = 0, last = 0;

    // ---------- Where everything is. Read from the layout, not from the screen, so nothing that is moving gets in the way.
    var view = 0, wide = 0, floor = 0, room = {};
    function place(e) { var x = 0, y = 0; while (e && e !== col) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return [x, y]; }
    function measure() {
      view = stage.clientHeight; wide = stage.clientWidth;
      order.forEach(function (p) {
        p.top = p.el.offsetTop; p.high = p.el.offsetHeight;
        p.el.querySelectorAll('.tk-spot').forEach(function (s) { p.spots[s.dataset.spot] = place(s); });
      });
      // The captions stand at the bottom. A picture sits in the middle of the screen, or on a small one in the middle of what is left above them.
      floor = low.matches ? 70 : phone.matches ? view < 610 ? 88 : 96 : 104;
      room = low.matches ? { top: 8, bottom: floor } : narrow.matches ? { top: 10, bottom: floor } : { top: 16, bottom: 16 };
      // Enough wall under the last picture for it to stand where the others stand.
      col.style.paddingBottom = Math.round(Math.max(floor, (view + room.bottom - room.top) / 2 - order[order.length - 1].high / 2)) + 'px';
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      ring.width = Math.round(ring.clientWidth * dpr); ring.height = Math.round(ring.clientHeight * dpr);
      fitPanel();
      now.cue = -2; // work out the state again
    }
    // The panel keeps room for the longest headline, so the facts below it never jump. If it is all too tall for the screen, the facts stay away: they are on the page as well.
    function fitPanel() {
      box.classList.remove('is-tight');
      head.style.minHeight = '';
      if (narrow.matches || low.matches) return;
      var seen = {}, all = say.map(function (s) { return s.head.join('|'); }).filter(function (h) { return !seen[h] && (seen[h] = true); }).map(function (h) {
        var e = head.cloneNode(true), two = e.children;
        two[0].textContent = h.split('|')[0]; two[1].textContent = h.split('|')[1];
        e.style.cssText = 'position:absolute;visibility:hidden;min-height:0;margin:0;width:' + head.clientWidth + 'px';
        side.appendChild(e);
        return e;
      });
      var tall = Math.max.apply(null, all.map(function (e) { return e.offsetHeight; }));
      all.forEach(function (e) { e.remove(); });
      head.style.minHeight = tall + 'px';
      if (side.scrollHeight > side.clientHeight + 1) box.classList.add('is-tight');
    }

    // ---------- What the screen shows at a moment of the talk: all cues up to then, one on top of the other
    // pic: where the column goes, piece and mark: to which part of it. from, spot and lit: the picture he is talking about, where he points in it, and what is lit.
    var now = { cue: -2, say: -1, part: -1, second: -1 }, want = { pic: null, from: null, spot: null, lit: null };
    function follow(t) {
      var a = -1, b = -1;
      while (a + 1 < cues.length && (calm.matches ? cues[a + 1].at - LIGHT : cues[a + 1].go) <= t) a++;
      while (b + 1 < cues.length && cues[b + 1].at - LIGHT <= t) b++;
      if (a * 1000 + b === now.cue) return;
      now.cue = a * 1000 + b;
      var lit = [];
      want = { pic: order[0], piece: null, mark: null, from: order[0], spot: null, lit: null };
      for (var i = 0; i <= a; i++) {
        var c = cues[i], point = c.point === 'none' ? null : c.point;
        if (c.show) { want.pic = pics[c.show]; want.piece = want.mark = null; }
        if (c.point) want.mark = point;
        if (c.lit) want.piece = c.lit;
        if (i > b) continue;
        if (c.show) { want.from = want.pic; want.spot = want.lit = null; }
        if (c.point) want.spot = point;
        if (c.lit) { want.lit = c.lit; lit.push([want.pic, c.lit]); }
      }
      all('[data-lit]').forEach(function (e) {
        var names = e.dataset.lit.split(' '), p = pics[e.closest('.tk-pic').dataset.pic];
        names.forEach(function (n) { e.classList.toggle('is-lit--' + n, lit.some(function (l) { return l[0] === p && l[1] === n; })); });
        e.classList.toggle('is-lit', lit.some(function (l) { return l[0] === p && names.indexOf(l[1]) >= 0; }));
        e.classList.toggle('is-now', p === want.from && names.indexOf(want.lit) >= 0);
      });
      order.forEach(function (p) { p.el.classList.toggle('is-on', p === want.pic); });
      aimAt();
    }
    // Where the column has to stand for that. A picture that fits goes to the middle. In a taller one, the piece he talks about does.
    var target = 0;
    function aimAt() {
      var p = want.pic, free = view - room.top - room.bottom, y = p.top + p.high / 2;
      if (p.high > free + 8) {
        var e = want.piece && p.el.querySelector('[data-lit~="' + want.piece + '"]');
        y = e ? place(e)[1] + e.offsetHeight / 2 : want.mark ? p.spots[want.mark][1] : p.top + free / 2;
        y = clamp(y, p.top + free / 2, p.top + p.high - free / 2);
      }
      target = Math.round(clamp(y - room.top - free / 2, 0, stage.scrollHeight - view));
    }

    // ---------- The column. Two springs, one behind the other: it sets off softly, gathers speed and settles, like something with weight.
    var y = 0, speed = 0, aim = 0, put = 0;
    function set(v) {
      // Whole pixels are scrolled, and the rest is moved, or a slow glide would tick from pixel to pixel.
      put = Math.floor(v);
      stage.scrollTop = put;
      col.style.transform = v === put ? '' : 'translateY(' + (put - v).toFixed(2) + 'px)';
    }
    function glide(dt) {
      if (calm.matches) { if (y !== target) { y = aim = target; speed = 0; set(y); } return; }
      if (Math.abs(target - y) < 0.4 && Math.abs(speed) < 4) { if (y !== target) { y = aim = target; speed = 0; set(y); } return; }
      for (var n = Math.ceil(dt * 240), h = dt / n; n > 0; n--) {
        aim += (target - aim) * (1 - Math.exp(-8 * h));
        speed += (42 * (aim - y) - 13 * speed) * h;
        y += speed * h;
      }
      set(y);
    }
    // The visitor takes the wheel: he keeps talking, and the column is theirs until they ask for it back.
    function letGo() {
      if (!led) return;
      led = false;
      speed = 0; col.style.transform = '';
      dress();
    }
    function takeBack() {
      led = true;
      y = aim = stage.scrollTop; speed = 0; put = y;
      dress();
    }
    // A long way is not flown past eighteen pictures. The column fades, and is there.
    function leap() {
      if (calm.matches || Math.abs(target - y) < view * 1.6) return;
      col.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: 'ease' }).onfinish = function () {
        y = aim = target - Math.sign(target - y) * 60; speed = 0; set(y);
        col.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease' });
      };
    }
    // Pictures hang back a little behind their ground while they move, so they have depth.
    function depth() {
      var top = stage.scrollTop, mid = view / 2;
      order.forEach(function (p) {
        var off = p.top + p.high / 2 - top - mid, near = Math.abs(off) < view / 2 + p.high / 2 + 40;
        var late = calm.matches || !near || p.high > view * 0.95 ? 0 : clamp(off * 0.035, -26, 26);
        if (Math.abs(late - p.late) > 0.05 || (!late && p.late)) { p.late = late; p.inner.style.setProperty('--late', late.toFixed(2)); }
      });
    }

    // ---------- His pointer. While the column moves on it stays where it is, like a hand on a mouse, and it sets off when the new picture is nearly there.
    // It goes to where the thing will be when everything has settled, and never sits on the captions.
    var px = 0, py = 0, vx = 0, vy = 0, tx = 0, ty = 0, shown = false;
    function point(t, dt) {
      var at = led && !calm.matches && !phone.matches && !low.matches && want.spot && !box.classList.contains('is-end') ? want.from.spots[want.spot] : null;
      if (!at) { if (shown) { shown = false; hand.classList.remove('is-on'); } return; }
      if (want.from === want.pic && Math.abs(target - y) < view * 0.14) { tx = clamp(at[0], 14, wide - 118); ty = clamp(at[1] - target, 14, view - floor - 62); }
      else if (!shown) return;
      if (!shown) {
        // The first time it comes from his side of the screen.
        if (!px) { px = wide - 90; py = view * 0.72; }
        shown = true; vx = vy = 0; hand.classList.add('is-on');
      }
      for (var n = Math.ceil(dt * 240), h = dt / n; n > 0; n--) {
        vx += (34 * (tx - px) - 11.6 * vx) * h; vy += (46 * (ty - py) - 13.4 * vy) * h; // a little quicker up and down than across, which bends the path
        px += vx * h; py += vy * h;
      }
      var dx = 2.6 * Math.sin(t * 0.0011) + 1.2 * Math.sin(t * 0.0023 + 2), dy = 2.2 * Math.sin(t * 0.0014 + 1);
      hand.style.transform = 'translate(' + (px + dx).toFixed(2) + 'px,' + (py + dy).toFixed(2) + 'px)';
    }

    // ---------- The words: the caption, the headline, the time
    // A pill around two short lines would stay as wide as one long line, so it is measured to the words.
    function fitCaption(pill) {
      pill.style.width = '';
      var r = document.createRange();
      r.selectNodeContents(pill);
      var lines = r.getClientRects(), long = 0;
      for (var i = 0; i < lines.length; i++) long = Math.max(long, lines[i].width);
      if (lines.length > 1) { var s = getComputedStyle(pill); pill.style.width = Math.ceil(long + parseFloat(s.paddingLeft) + parseFloat(s.paddingRight) + 1) + 'px'; }
    }
    function caption(i, note) { // the caption with that number, or a short message
      if ((note || i) === now.say) return;
      now.say = note || i;
      var on = caps[0].classList.contains('is-on') ? 1 : 0;
      if (note) caps[on].setAttribute('role', 'alert'); else caps[on].removeAttribute('role');
      caps[on].firstElementChild.textContent = note || (i < 0 ? '' : say[i].text);
      fitCaption(caps[on].firstElementChild);
      caps[on].classList.toggle('is-on', !!note || i >= 0); caps[on].setAttribute('aria-hidden', 'false');
      caps[1 - on].classList.remove('is-on'); caps[1 - on].setAttribute('aria-hidden', 'true');
    }
    var headTimer = 0;
    function headline(words, soon) {
      if (head.dataset.now === words.join('|')) return;
      head.dataset.now = words.join('|');
      clearTimeout(headTimer);
      function write() { tones[0].textContent = words[0]; tones[1].textContent = words[1]; head.classList.remove('is-off'); }
      if (soon || calm.matches) return write();
      head.classList.add('is-off');
      headTimer = setTimeout(write, 210);
    }
    function speak(t, soon) {
      var i = -1;
      while (i + 1 < say.length && say[i + 1].at - 0.12 <= t) i++; // a caption stays up until the next one, also in a pause
      caption(i, voice.error ? 'The sound did not load. Press play to try again.' : i < 0 && stuck > 2.5 ? 'The sound is still loading.' : '');
      var s = say[Math.max(0, i)];
      headline(s.head, soon);
      if (s.part !== now.part) {
        now.part = s.part;
        parts.forEach(function (b, k) { if (k === s.part) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      }
      var second = Math.floor(Math.min(time(), length));
      if (second !== now.second) { now.second = second; clock.textContent = Math.floor(second / 60) + ':' + ('0' + second % 60).slice(-2); }
    }

    // ---------- The ring and the bars around his photo. The loudness was measured from the recording, twenty times a second.
    var BARS = 72, heard = [], alive = 0, breath = 0, ink = '';
    for (var i = 0, was = 0; i < levels.length; i++) { was = Math.max(parseInt(levels[i], 36) / 35, was * 0.62); heard.push(was); } // up at once, down slowly
    function loud(t) { var p = t * 20 - 0.5, a = Math.floor(p), b = heard[a + 1] || 0; a = heard[a] || 0; return a + (b - a) * (p - Math.floor(p)); }
    function draw(t, dt) {
      var moving = running() && stuck < 0.2 && !calm.matches, slow = running() && stuck > 0.4 && !calm.matches;
      breath += ((slow ? 0.5 - 0.5 * Math.cos((stuck - 0.4) * 2.6) : 0) - breath) * (1 - Math.exp(-dt * 8)); // the ring breathes while the sound is on its way
      alive += ((moving ? 1 : 0) - alive) * (1 - Math.exp(-dt * (moving ? 7 : 5)));
      var w = ring.width, s = w / ring.clientWidth, small = narrow.matches || low.matches, mid = w / 2, r = photo.clientWidth / 2 * s;
      var line = r + (small ? 5 : 10.5) * s, from = line + (small ? 3.5 : 8) * s, most = mid - from - 1.5 * s;
      ink = ink || getComputedStyle(box).getPropertyValue('--ink').trim();
      pen.clearRect(0, 0, w, w);
      pen.strokeStyle = ink; pen.lineCap = 'round';
      pen.lineWidth = (small ? 2 : 2.5) * s;
      pen.globalAlpha = 0.16 + 0.34 * breath; pen.beginPath(); pen.arc(mid, mid, line, 0, 7); pen.stroke();
      if (t > 0) { pen.globalAlpha = 0.95; pen.beginPath(); pen.arc(mid, mid, line, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(t / length, 0, 1)); pen.stroke(); }
      // His voice starts at the top and runs down both sides, getting softer on the way.
      var count = small ? 44 : BARS;
      pen.lineWidth = (small ? 1.6 : 2.4) * s;
      for (var i = 0; i < count; i++) {
        var side = Math.min(i, count - i) / (count / 2), v = loud(t - side * 0.42) * (1 - 0.62 * side) * (0.7 + 0.3 * Math.sin(i * 2.4) * Math.sin(t * 5 + i));
        var tall = Math.max(0.01, most * clamp(v, 0, 1) * alive), a = i / count * Math.PI * 2 - Math.PI / 2, c = Math.cos(a), z = Math.sin(a);
        pen.globalAlpha = (small ? 0.24 : 0.2) + 0.6 * clamp(v, 0, 1) * alive;
        pen.beginPath(); pen.moveTo(mid + c * from, mid + z * from); pen.lineTo(mid + c * (from + tall), mid + z * (from + tall)); pen.stroke();
      }
      pen.globalAlpha = 1;
    }

    // ---------- The music, very quiet, the same in every talk
    // It starts with the same press as his voice, or a browser would not let it play. The file itself is quiet already, because an iPhone doesn't let a page change the volume.
    // It comes in softly, steps back a little while he speaks, and fades when he pauses, ends or is closed.
    var level = 0, hush = 0;
    function sing(over) {
      if (!tune) return;
      clearTimeout(hush);
      tune.volume = level * level;
      if (over && tune.currentTime) tune.currentTime = 0;
      var p = tune.play();
      if (p) p.catch(function () {});
    }
    function music(t, dt) {
      if (!tune || tune.paused) return;
      var on = isOpen && running(), says = false;
      for (var k = Math.max(0, Math.floor((t - 0.9) * 20)), z = k + 24; k < z; k++) if (parseInt(levels[k], 36) > 3) says = true;
      var goal = !on ? 0 : says ? 0.78 : 1, pace = on ? 0.8 : box.classList.contains('is-end') ? 0.2 : 1.6;
      level += clamp(goal - level, -pace * dt, pace * dt);
      tune.volume = level * level;
      if (!on && level < 0.01) hushed();
    }
    function hushed() { clearTimeout(hush); if (tune) { level = 0; tune.pause(); } }
    // A tab nobody looks at has no frames to fade in, so there it stops a moment later.
    function rest(after) {
      clearTimeout(hush);
      hush = setTimeout(function () { if (!isOpen || !running()) hushed(); }, after);
    }

    // ---------- A picture that moves by itself, like the map that turns. It moves while it can be seen and he is speaking.
    function films() {
      order.forEach(function (p) {
        if (!p.film) return;
        var top = stage.scrollTop, on = isOpen && !calm.matches && running() && p.top + p.high > top + view * 0.3 && p.top < top + view * 0.7;
        if (on && p.film.paused && !p.film.ended) { p.film.playbackRate = 1.4; var q = p.film.play(); if (q) q.catch(function () {}); }
        else if (!on && !p.film.paused) p.film.pause();
        if (!on && p.film.ended) p.film.currentTime = 0;
      });
    }

    // ---------- Playing
    // Going to another moment. Some servers can't send a file from the middle on. Then the whole voice is fetched once, and it goes on from there.
    var goal = null, whole = false, stuck = 0, before = -1;
    function time() { return goal === null ? voice.currentTime : goal; }
    function running() { return !voice.paused && !voice.ended && !voice.error; }
    // After a jump the voice starts in the breath before the first word. What is on the screen belongs to that word already.
    var least = 0;
    function moment() { var t = time(); if (t >= least) least = 0; return Math.max(t, least); }
    function seek(t) {
      var s = voice.seekable, only = voice.readyState > 0 && (!s.length || s.end(s.length - 1) < length - 1);
      if (!only || whole) { voice.currentTime = t; return; }
      whole = true; goal = t;
      fetch(tpl.dataset.voice).then(function (r) { return r.blob(); }).then(function (b) {
        var on = !voice.paused && !voice.ended;
        voice.addEventListener('loadedmetadata', function () { voice.currentTime = goal; goal = null; }, { once: true });
        voice.src = URL.createObjectURL(b);
        if (on) voice.play().catch(function () {});
      }).catch(function () { whole = false; goal = null; });
    }
    function dress() {
      var on = running(), end = box.classList.contains('is-end');
      box.classList.toggle('is-playing', on);
      box.classList.toggle('is-led', led && !end);
      box.classList.toggle('is-away', !led && on);
      play.setAttribute('aria-label', on ? 'Pause' : end ? 'Play again' : 'Play');
    }
    function start() {
      var again = box.classList.contains('is-end');
      box.classList.remove('is-end');
      if (voice.error) { var t = time(); voice.load(); if (t) voice.currentTime = t; } // it didn't load, so it is asked for once more
      if (again) { least = 0; seek(0); }
      if (!led) takeBack();
      if (again) { now.cue = -2; follow(0); leap(); }
      var p = voice.play();
      sing(again);
      if (p) p.catch(function () { dress(); });
      dress();
    }
    function opening(part) { return say.filter(function (s) { return s.part === part; })[0]; }
    function jump(part) {
      if (!isOpen || voice.error) return;
      var ended = box.classList.contains('is-end');
      if (ended) { box.classList.remove('is-end'); voice.play().catch(function () {}); sing(); }
      least = opening(part).at;
      seek(Math.max(0, least - 0.5));
      if (!led) takeBack();
      now.cue = -2; follow(least); speak(least); leap();
      dress();
    }
    function finish() {
      box.classList.add('is-end');
      dress();
    }
    function tick(t) {
      frame = requestAnimationFrame(tick);
      var dt = clamp((t - last) / 1000, 0.001, 0.1), at = time(), seen = moment();
      stuck = running() && at === before ? stuck + (t - last) / 1000 : 0;
      last = t; before = at;
      if (box.classList.contains('is-playing') !== running()) dress();
      // The other pictures are fetched once he is speaking, so they don't get in the way of his voice.
      if (later && at > 0.3 && voice.readyState > 3) { later = false; all('img[loading]').forEach(function (i) { i.loading = 'eager'; }); if (!calm.matches) all('video').forEach(function (v) { v.preload = 'auto'; }); }
      follow(seen);
      speak(seen);
      if (led && !finger) glide(dt);
      depth();
      point(t, dt);
      draw(at, dt);
      music(at, dt);
      films();
    }
    ['play', 'playing', 'pause'].forEach(function (e) { voice.addEventListener(e, function () { if (isOpen) dress(); }); });
    voice.addEventListener('ended', function () { if (isOpen) finish(); });
    voice.addEventListener('pause', function () { rest(voice.ended ? 6500 : 1500); });
    // While it closes, nothing in it works any more. Or a late press would start his voice with nothing left on the screen to stop it.
    play.addEventListener('click', function () { if (!isOpen) return; if (running()) voice.pause(); else start(); });
    parts.forEach(function (b, i) { b.addEventListener('click', function () { jump(i); }); });
    $('.tk__follow').addEventListener('click', function () { if (!isOpen) return; takeBack(); aimAt(); leap(); play.focus({ preventScroll: true }); });

    // ---------- The visitor's own scrolling
    var finger = null;
    box.addEventListener('wheel', function (e) {
      if (e.ctrlKey) return;
      if (Math.abs(e.deltaY) > 1) letGo();
      if (!stage.contains(e.target)) { e.preventDefault(); stage.scrollTop += e.deltaY * (e.deltaMode ? 30 : 1); }
    }, { passive: false });
    stage.addEventListener('touchstart', function (e) { finger = e.touches[0].clientY; }, { passive: true });
    stage.addEventListener('touchmove', function (e) { if (finger !== null && Math.abs(e.touches[0].clientY - finger) > 6) letGo(); }, { passive: true });
    ['touchend', 'touchcancel'].forEach(function (n) { stage.addEventListener(n, function (e) { if (!e.touches.length) { finger = null; if (led) y = aim = stage.scrollTop; } }, { passive: true }); });
    // Anything else that scrolls it, like the middle mouse button.
    stage.addEventListener('scroll', function () { if (isOpen && led && Math.abs(stage.scrollTop - put) > 3) letGo(); }, { passive: true });
    box.addEventListener('keydown', function (e) {
      if (!isOpen) { e.preventDefault(); return; }
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === ' ' && !e.target.closest('button, a')) { e.preventDefault(); play.click(); return; }
      var step = { ArrowDown: 140, ArrowUp: -140, PageDown: view * 0.8, PageUp: -view * 0.8, Home: -1e6, End: 1e6 }[e.key];
      if (!step) return;
      e.preventDefault();
      letGo();
      stage.scrollBy({ top: step, behavior: calm.matches ? 'auto' : 'smooth' });
    });

    // ---------- Coming in and going out. The portrait leaves the page, travels to the panel, and goes home again.
    var later = true, trip = null, ready = null;
    // Laid out behind the scenes, with the first two pictures ready to be drawn. The button's press then has nothing heavy left to do.
    function warm() {
      box.classList.add('is-warm');
      box.inert = true;
      measure();
      ready = Promise.all([photo].concat([].slice.call(box.querySelectorAll('.tk-pic:nth-child(-n+2) img'))).map(function (i) {
        i.loading = 'eager';
        return i.decode().catch(function () {});
      }));
    }
    function between() {
      var a = go.querySelector('img').getBoundingClientRect(), b = photo.getBoundingClientRect();
      return 'translate(' + (a.left - b.left).toFixed(1) + 'px,' + (a.top - b.top).toFixed(1) + 'px) scale(' + (a.width / b.width).toFixed(4) + ')';
    }
    function open() {
      if (isOpen) return;
      isOpen = true;
      clearTimeout(timer);
      ink = '';
      box.classList.remove('is-out', 'is-end', 'is-here', 'is-warm');
      // Coming back: he picks up at the start of the part he was in, or at the beginning if he had finished.
      var t = voice.currentTime;
      least = voice.ended || !t || now.part < 1 ? 0 : opening(now.part).at;
      if (voice.error) voice.load();
      if (t) seek(least ? least - 0.5 : 0);
      stuck = 0; before = -1;
      box.inert = false;
      box.showModal();
      play.focus({ preventScroll: true });
      led = true; measure();
      now.say = -2; now.part = now.second = -1; px = 0;
      follow(least); speak(least, true);
      y = aim = target; speed = 0; set(y); depth();
      var p = voice.play();
      if (p) p.catch(function () { dress(); });
      sing();
      dress();
      last = performance.now();
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(tick);
      face.style.transformOrigin = '0 0';
      var from = between();
      if (!calm.matches) face.style.transform = from; // on top of the button, until the first pictures can be drawn
      go.querySelector('.talk-go__face').style.visibility = 'hidden';
      var gone = false;
      function leave() {
        if (gone || !isOpen) return;
        gone = true;
        requestAnimationFrame(function () { requestAnimationFrame(function () {
          if (!isOpen) return;
          face.style.transform = '';
          if (!calm.matches) trip = face.animate([{ transform: from }, { transform: 'none' }], { duration: 900, easing: 'cubic-bezier(.45,.02,.12,1)' });
          box.classList.add('is-in');
          // Only once the view covers everything is the page behind it put away, so nobody sees it jump.
          timer = setTimeout(function () { page.classList.add('talk-on'); box.classList.add('is-here'); }, calm.matches ? 60 : 1500);
        }); });
      }
      ready.then(leave);
      setTimeout(leave, 260); // on a slow line the pictures come in later
    }
    function close() {
      if (!isOpen) return;
      isOpen = false;
      clearTimeout(timer);
      voice.pause();
      page.classList.remove('talk-on');
      // It may still be on its way in. Then it turns around where it is.
      var here = getComputedStyle(face).transform, started = box.classList.contains('is-in');
      if (trip) trip.cancel();
      face.style.transform = '';
      box.classList.remove('is-in', 'is-here', 'is-playing', 'is-away');
      box.classList.add('is-out');
      hand.classList.remove('is-on'); shown = false;
      function done() {
        voice.pause();
        hushed();
        films();
        cancelAnimationFrame(frame);
        go.querySelector('.talk-go__face').style.visibility = '';
        box.classList.remove('is-out');
        if (box.open) box.close();
        go.focus({ preventScroll: true });
      }
      if (calm.matches || !started) return done();
      face.animate([{ transform: here }, { transform: between() }], { duration: 700, easing: 'cubic-bezier(.45,.02,.12,1)', fill: 'forwards' }).onfinish = function () { done(); this.cancel(); };
    }
    // While it opens the page behind could still be scrolled past the panel by a finger.
    box.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
    box.addEventListener('close', function () { if (isOpen) { isOpen = false; voice.pause(); hushed(); films(); cancelAnimationFrame(frame); page.classList.remove('talk-on'); box.classList.remove('is-in', 'is-here', 'is-playing', 'is-away'); go.querySelector('.talk-go__face').style.visibility = ''; go.focus({ preventScroll: true }); } });
    $('.tk__close').addEventListener('click', close);
    $('.tk__read').addEventListener('click', close);
    window.addEventListener('resize', function () {
      if (!isOpen) return;
      measure(); follow(moment()); caps.forEach(function (c) { fitCaption(c.firstElementChild); });
      if (led) { y = aim = target; speed = 0; set(y); }
    });
    if (window.BLR_ROOM) window.BLR_ROOM.onChange(function () { ink = ''; });
    return { open: open, warm: warm };
  }
})();
