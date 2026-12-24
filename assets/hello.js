// The way to "A day with me", the 3D film behind "About me". Three things, all after the page itself is there and at rest:
// 0. The one in the menu, in his small sun, is alive: he comes up, looks round, nods at "About me", and goes back down. On the home page every few seconds,
//    on the other pages once, and only at the top of a page, while nobody scrolls.
// 1. A small Srikanth, filmed from the same 3D figure, comes out beside "About me", waves, shows a sign, and goes back in.
//    Once per visit, and never again for somebody who has seen the film. Rest the pointer on the link and he comes back, with a few seconds of the film.
//    Until its pictures are here, his face in the menu is plain CSS. The pictures are in assets/hello (art/about/hello.mjs and clip.mjs make them).
// 2. All of the film's files are fetched as soon as the page itself is there, behind everything else and without a word, so that the film is there at the click.
//    Not for somebody who saves data or has a slow line. The browser keeps them until the film changes (build.py gives every version its own address).
//    Chrome and Edge can go further: they open the whole page unseen, on a strong computer straight away, on others when the pointer comes to the link.
(function () {
  var link = document.querySelector('.nav__about'), me = document.currentScript;
  if (!link || !me) return;
  var page = document.documentElement, head = document.querySelector('.site-head'), cord = document.querySelector('.cord');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches, mouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var line = navigator.connection || {}, thrifty = !!line.saveData || /2g|3g/.test(line.effectiveType || '');
  function note(where, key, value) { try { if (value) window[where].setItem(key, value); else return window[where].getItem(key); } catch (e) { return null; } }
  var seen = !!note('localStorage', 'day-seen'); // set by assets/about/about.js
  var moved = 0;
  addEventListener('scroll', function () { moved = performance.now(); }, { passive: true });

  // ---------- The small one
  var N = 77, ACROSS = 11, W = 192, H = 144, FPS = 24, HELLO = 34; // HELLO: the picture that stands for him when nothing should move
  var box = null, card, film, video = null, g, sheet = null, came = null, out = '', began = 0, shown = -1, timer = 0, leaving = 0;
  function pictures() {
    if (!came) came = unpack('/assets/hello/wave.avif').then(function (pic) { sheet = pic; }, function () {});
    return came;
  }
  // Unpacked once, beside the page. An ordinary image would be unpacked again for the first drawing, while everything waits (as in cats.js).
  function unpack(url) {
    function plain() { var i = new Image(); i.src = url; return i.decode().then(function () { return i; }); }
    return window.createImageBitmap && window.fetch ? fetch(url, { priority: 'low' }).then(function (r) { return r.blob(); }).then(function (b) { return createImageBitmap(b); }).catch(plain) : plain();
  }
  function make() {
    if (box) return;
    box = document.createElement('span'); box.className = 'hello'; box.setAttribute('aria-hidden', 'true');
    box.innerHTML = '<span class="hello__me"><canvas width="' + W + '" height="' + H + '"></canvas></span><span class="hello__card"><span class="hello__say"><svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="8"/><path d="M6.4 4.9v6.2L11.4 8z"/></svg><span>Watch my day in&nbsp;3D</span></span><span class="hello__film"><span></span></span></span>';
    card = box.querySelector('.hello__card'); film = box.querySelector('.hello__film span'); g = box.querySelector('canvas').getContext('2d', { willReadFrequently: true });
    link.appendChild(box);
  }
  function draw(i) {
    if (i === shown || !sheet) return;
    shown = i; g.clearRect(0, 0, W, H); g.drawImage(sheet, (i % ACROSS) * W, Math.floor(i / ACROSS) * H, W, H, 0, 0, W, H);
    if (page.classList.contains('is-night')) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(24, 16, 34, 0.14)'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
  }
  function wave(now) {
    if (!out) return;
    var i = Math.floor((now - began) / 1000 * FPS);
    draw(Math.max(0, Math.min(N - 1, i)));
    if (i < N) requestAnimationFrame(wave);
  }
  // Beside the link, or above it when the menu is the pane of glass at the bottom. There it has to stay on the screen.
  function place() {
    box.style.setProperty('--aside', '0px');
    var stuck = head.classList.contains('is-stuck'), a = link.getBoundingClientRect(), wide = out === 'film' ? 232 : card.offsetWidth;
    if (stuck) { var mid = (a.left + a.right) / 2, room = page.clientWidth; box.style.setProperty('--aside', Math.max(12 + wide / 2 - mid, Math.min(0, room - 12 - wide / 2 - mid)).toFixed(1) + 'px'); }
    else box.style.setProperty('--aside', Math.max(0, 8 + 9 + wide - a.left).toFixed(1) + 'px');
    // The light cord is drawn up while he stands where it hangs.
    var c = cord && !stuck && cord.getBoundingClientRect();
    page.classList.toggle('hello-cord', !!c && c.right > a.left - 14 - Math.max(wide, 100) && c.left < a.left);
  }
  function open(how) {
    clearTimeout(leaving); clearTimeout(timer);
    make();
    if (out === how) return;
    var fresh = !out; out = how; rest();
    if (how === 'film') preview();
    void box.offsetWidth; // so that the first time moves too
    link.classList.add('is-out'); link.classList.toggle('is-film', how === 'film');
    place();
    if (fresh) {
      shown = -1; g.clearRect(0, 0, W, H);
      pictures().then(function () { if (!out) return; if (still) { draw(HELLO); return; } began = performance.now() + 240; draw(0); requestAnimationFrame(wave); });
    }
  }
  function shut() {
    clearTimeout(leaving); clearTimeout(timer);
    if (!out) return;
    out = ''; link.classList.remove('is-out', 'is-film'); page.classList.remove('hello-cord');
    if (video) video.pause();
  }
  function preview() {
    if (!video) {
      video = document.createElement('video'); video.muted = video.loop = video.playsInline = true; video.setAttribute('muted', ''); video.preload = still || thrifty ? 'none' : 'auto'; video.poster = '/assets/hello/day.webp'; video.width = 480; video.height = 270; video.tabIndex = -1;
      video.src = '/assets/hello/day.mp4'; film.appendChild(video);
    }
    if (still || thrifty) return;
    video.currentTime = 0; var p = video.play(); if (p) p.catch(function () {});
  }
  // The pointer or the keyboard comes to the link. A finger goes straight to the film instead.
  link.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'mouse') return; clearTimeout(leaving); clearTimeout(timer); timer = setTimeout(function () { open('film'); }, out ? 0 : 110); });
  link.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'mouse') return; clearTimeout(timer); leaving = setTimeout(shut, 200); });
  link.addEventListener('focus', function () { if (link.matches(':focus-visible')) open('film'); });
  link.addEventListener('blur', shut);
  addEventListener('keydown', function (e) { if (e.key === 'Escape') shut(); });
  addEventListener('pagehide', shut);
  addEventListener('resize', shut);
  // The menu goes to another place, or away: he doesn't come along.
  if (head) new MutationObserver(function () { shut(); }).observe(head, { attributes: true, attributeFilter: ['class'] });

  // On the narrowest phones the name is where he would stand. There he waits for the glass at the bottom.
  function fits() { var name = document.querySelector('.place .brand'); return head.classList.contains('is-stuck') || !name || link.getBoundingClientRect().left - (innerWidth <= 480 ? 102 : 110) > name.getBoundingClientRect().right; }
  function resting() { return !document.hidden && !page.matches('.blr-intro, .blr-zoom, .blr-return, .is-over') && performance.now() - moved > 600; }
  function peek() {
    if (seen || still || thrifty || note('sessionStorage', 'hello')) return;
    var calm = 0, look = setInterval(function () {
      if (out || note('sessionStorage', 'hello') || note('localStorage', 'day-seen')) { clearInterval(look); note('sessionStorage', 'hello', '1'); return; } // they found it themselves
      calm = resting() && scrollY < innerHeight * 1.2 && fits() ? calm + 1 : 0;
      if (calm < 6) return;
      clearInterval(look); note('sessionStorage', 'hello', '1');
      pictures().then(function () { if (!sheet || out || !resting()) return; open('sign'); timer = setTimeout(shut, 4000); });
    }, 250);
  }

  // ---------- The one in the menu
  var face = link.querySelector('.nav__face'), home = !!document.querySelector('.blr'), LIVE = 78, ON = 72, WIDE = 13, FW = 100, FH = 160;
  var strip = null, fg = null, at = -1, up = 0, next = 0, blink = 0, turns = 0;
  function show(i) {
    if (i === at) return;
    at = i; fg.clearRect(0, 0, FW, FH); fg.drawImage(strip, (i % WIDE) * FW, Math.floor(i / WIDE) * FH, FW, FH, 0, 0, FW, FH);
  }
  function rest() { if (!strip) return; up = blink = 0; link.classList.remove('is-up', 'is-lively'); next = performance.now() + 5200; }
  function play(now) {
    if (up) { var i = Math.floor((now - up) / 1000 * FPS); if (i >= ON) { up = 0; link.classList.remove('is-up'); show(0); next = now + 5200; blink = 0; return; } show(Math.max(0, i)); }
    else if (blink) { var k = Math.floor((now - blink) / 1000 * FPS); if (k >= LIVE - ON) { blink = 0; show(0); return; } show(ON + Math.max(0, k)); }
    else return;
    requestAnimationFrame(play);
  }
  function live() {
    if (!face || still || thrifty) return;
    unpack('/assets/hello/live.avif').then(function (pic) {
      var c = document.createElement('canvas'), first = performance.now(); c.width = FW; c.height = FH; face.appendChild(c); fg = c.getContext('2d', { willReadFrequently: true }); strip = pic; next = first + 400;
      var waved = note('sessionStorage', 'hello') || note('localStorage', 'day-seen');
      setInterval(function () {
        var now = performance.now();
        if (up || blink || out || !resting() || head.classList.contains('is-stuck') || scrollY > innerHeight * 0.6) return;
        // Somebody who is new here gets the wave first. Where there is no room for it, he doesn't wait for ever.
        if (!waved) { waved = note('sessionStorage', 'hello') || now - first > 9000; if (!waved) return; next = Math.max(next, now + 1500); }
        if (now > next && (home || !turns)) { turns++; show(0); link.classList.add('is-lively', 'is-up'); up = now; requestAnimationFrame(play); }
        else if (now > next - 2700 && now < next - 2300 && turns) { link.classList.add('is-lively'); blink = now; next = Math.min(next, now + 2600); requestAnimationFrame(play); }
      }, 200);
    }, function () {});
  }

  // ---------- The film's files, and the film itself
  function rule(how) {
    var s = document.createElement('script'); s.type = 'speculationrules';
    s.textContent = JSON.stringify({ prerender: [{ urls: ['/about'], eagerness: how }] });
    document.head.appendChild(s);
  }
  var canOpen = window.HTMLScriptElement && HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules') && mouse && !thrifty && !still;
  var strong = canOpen && navigator.deviceMemory >= 8 && navigator.hardwareConcurrency >= 8 && innerWidth >= 1000;
  // Three at a time, or one: whatever the page itself wants goes first. then comes when the last one is here.
  function fetchAll(list, lanes, then) {
    var busy = 0;
    (function next() {
      if (!busy && !list.length) { if (then) then(); return; }
      while (busy < lanes && list.length) { busy++; fetch(list.shift(), { priority: 'low' }).then(function (r) { return r.blob(); }).catch(function () {}).then(function () { busy--; next(); }); }
    })();
  }
  function fetchFilm() {
    if (thrifty || !window.fetch) return;
    var at = me.dataset.at, tall = window.matchMedia('(max-aspect-ratio: 1/1)').matches, night = page.classList.contains('is-night');
    var files = (me.dataset.film || '').split(' ').filter(function (f) { return f && !(/^start/.test(f) && /tall/.test(f) !== tall) && !(/paint-/.test(f) && /night/.test(f) !== night); }).map(function (f) { return f[0] === '/' ? f : at + f; });
    if (mouse) files.push('/assets/hello/day.webp', '/assets/hello/day.mp4');
    if (document.querySelector('.blr') && window.matchMedia('(min-width: 1360px)').matches) files.push('/assets/trip/cat-ginger.avif', '/assets/trip/cat-white.avif'); // and the cats at the bottom of this page (cats.js)
    // The film can start without its music, so that comes last: it is as large as all the rest together.
    fetchAll(files, 3, function () { ahead(); fetchAll([at + 'sound/morning-garden.m4a', '/assets/window/city.mp3'], 1); });
  }
  // Building the first scene takes the graphics card a moment. So only where that isn't felt, on the home page, while nothing moves.
  function ahead() {
    if (!strong || seen || !document.querySelector('.blr')) return;
    var calm = 0, look = setInterval(function () { calm = resting() && !out ? calm + 1 : 0; if (calm >= 6) { clearInterval(look); rule('immediate'); } }, 250);
  }
  function begin() {
    if (page.classList.contains('blr-intro')) { setTimeout(begin, 300); return; } // first the window
    if (canOpen) rule('moderate');
    live();
    peek(); if (!seen && !still && !thrifty && !note('sessionStorage', 'hello')) pictures();
  }
  // The page's own pictures come first, also the ones it only starts on when it is loaded.
  function later() {
    (window.requestIdleCallback || setTimeout)(fetchFilm, { timeout: 800 });
    setTimeout(function () { (window.requestIdleCallback || function (f) { f(); })(begin, { timeout: 2000 }); }, 1000);
  }
  if (document.readyState === 'complete') later(); else addEventListener('load', later);
})();
