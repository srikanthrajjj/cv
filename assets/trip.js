// The parakeet beside the window on the home page, with a few thin branches along the way and a small tree by the letter box.
// The bird waits on its branch, comes to the sill when the window is open, and stays there while you scroll. When you reach the letter box
// it comes down to it from the top of the screen (letter.js), and when you are back up here it has flown back too: there is only ever one.
// Only on wide screens, where the page has empty wall on both sides. Pictures are in assets/trip/: branches 340 x 300, the tree 340 x 620.
document.addEventListener('DOMContentLoaded', function () {
  var post = window.BLR_POST, sill = window.BLR_SILL, win = document.querySelector('.blr__win'), board = document.querySelector('.board');
  var letter = document.querySelector('.post__letter'), stage = document.querySelector('.post__stage'), foot = document.querySelector('.foot'), page = document.documentElement;
  if (!post || !win || !board || (navigator.connection && navigator.connection.saveData)) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, wide = matchMedia('(min-width: 1360px)');
  var BRANCHES = ['pink-trumpet-r', 'golden-trumpet-l', 'jacaranda-r', 'gulmohar-l'];
  // Where the bird stands in a branch's picture, from the wall and from the top.
  var STAND = 150, TOP = 163;

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }

  // ---------- The branches, about one to a screen, right and left in turn. The first is beside the window: that is the bird's own.
  var wood = document.createElement('div'), air = document.createElement('div'), bird = document.createElement('div'), tree = null, branches = [], view = { w: 0, h: 0 }, edge = 330;
  wood.className = 'trip-trees'; air.className = 'trip'; bird.className = 'trip__bird'; bird.hidden = true;
  wood.setAttribute('aria-hidden', 'true'); air.setAttribute('aria-hidden', 'true');
  air.appendChild(bird); document.body.append(wood, air);
  var near = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); near.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  function grow(name, kind, h) {
    var t = { el: document.createElement('div'), pic: new Image(340, h), bend: 0, speed: 0 };
    t.el.className = 'trip-tree' + kind;
    t.pic.loading = 'lazy'; t.pic.alt = ''; t.pic.src = '/assets/trip/' + name + '.webp';
    t.el.appendChild(t.pic); wood.appendChild(t.el); near.observe(t.el);
    return t;
  }
  function plan() {
    if (!wide.matches) return;
    view.w = page.clientWidth; view.h = innerHeight;
    var gutter = board.getBoundingClientRect().left, s = clamp(gutter / 300, 0.55, 1.1), first = win.getBoundingClientRect().bottom + scrollY - 6;
    var last = stage.getBoundingClientRect().top + scrollY - 260, n = Math.max(1, Math.round((last - first) / 900)), i, t, k;
    for (i = branches.length; i < n; i++) { t = grow(BRANCHES[i % 4], i % 2 ? '' : ' trip-tree--right', 300); t.right = i % 2 === 0; branches.push(t); }
    while (branches.length > n) branches.pop().el.remove();
    branches.forEach(function (t, i) {
      t.s = s; t.x = t.right ? view.w - STAND * s : STAND * s; t.y = first + (last - first) * i / n;
      t.el.style.width = 340 * s + 'px'; t.el.style.height = 300 * s + 'px'; t.el.style.top = t.y - TOP * s + 'px';
    });
    // The tree stands on the line above the last row of the page, left of the letter.
    if (!tree) tree = grow('tree', ' trip-tree--whole', 620);
    if (letter.offsetWidth) edge = letter.getBoundingClientRect().left;
    k = clamp(Math.min((edge + 24) / 340, view.h * 0.62 / 620), 0.5, 0.95);
    tree.el.style.width = 340 * k + 'px'; tree.el.style.height = 620 * k + 'px'; tree.el.style.top = foot.getBoundingClientRect().top + scrollY - 620 * k + 'px';
    me.size = post.size();
    bird.style.width = bird.style.height = me.size + 'px';
    if (me.mode === 'sit') { me.x = branches[0].x; me.y = branches[0].y; }
    dim();
  }
  // The branches fade before they pass behind the name, or the cord with its words.
  function dim() { branches.forEach(function (t) { var v = clamp((t.y - scrollY - (t.right ? 200 : 110)) / 80, 0, 1); if (v !== t.seen) { t.seen = v; t.pic.style.opacity = v; } }); }
  // A branch gives under the bird, springs back, and sometimes drops a leaf or a petal.
  function shake(t, push, drop) {
    t.speed += push;
    if (!drop || Math.random() > 0.7) return;
    var p = document.createElement('i'), x = t.x - (20 + Math.random() * 70) * t.s, y = t.y + 4, fall = 130 + Math.random() * 190, turn = Math.random() * 360, w = 14 + Math.random() * 26, frames = [];
    p.className = 'trip__petal'; p.style.background = Math.random() < 0.5 ? '#eb96bb' : '#7fae3f'; air.appendChild(p);
    for (var k = 0; k <= 8; k++) frames.push({ transform: 'translate(' + (x + Math.sin(k * 0.95 + turn) * w) + 'px,' + (y + fall * k / 8) + 'px) rotate(' + (turn + k * 50) + 'deg) rotateX(' + k * 70 + 'deg)', opacity: k > 6 ? (8 - k) / 2 : 1 });
    p.animate(frames, { duration: 2100 + Math.random() * 1300, fill: 'both' }).onfinish = function () { p.remove(); };
  }
  function sway(dt) {
    var t = branches[0];
    if (!t || (!t.speed && !t.bend)) return false;
    t.speed += (-95 * t.bend - 5.2 * t.speed) * dt; t.bend += t.speed * dt;
    if (Math.abs(t.bend) < 0.01 && Math.abs(t.speed) < 0.05) t.bend = t.speed = 0;
    t.pic.style.transform = t.bend ? 'rotate(' + (-t.bend).toFixed(3) + 'deg)' : '';
    return true;
  }

  // ---------- The bird. The rows of its picture are the ones in letter.js, and it is drawn facing left. x and y are its feet, on the page.
  // Where it is: 'sit' on its branch, 'fly' on the way to the branch or the sill, 'sill' (window.js draws it), or 'post' (letter.js draws it).
  var LOOK = 0, COCK = 24, BLINK = 27, FLUFF = 29, FLY = 32, STEEP = 40;
  var me = { mode: 'off', x: 0, y: 0, vx: 0, vy: 0, size: 176, big: 1, face: 1, turn: 1, tilt: 0, beat: 0, high: 0, on: null, t: 0, head: 1, want: 1, idle: 'look', since: 0, until: 1, blink: 2, dip: 0, dv: 0, wait: 0 };
  function pose(cell, x, y, tilt, squash) {
    var a = cell >= STEEP ? [0.381, 0.673] : cell >= FLY ? [0.335, 0.81] : [0.375, 0.619], s = bird.style;
    s.setProperty('--at', cell % 8 / 7 * 100 + '% ' + Math.floor(cell / 8) * 20 + '%');
    // Its shadow on the wall is further away the higher it flies.
    s.setProperty('--sx', (me.turn < 0 ? -1 : 1) * (2 + 24 * me.high) + 'px'); s.setProperty('--sy', 3 + 34 * me.high + 'px'); s.setProperty('--sb', 2 + 8 * me.high + 'px');
    s.transform = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px) rotate(' + tilt.toFixed(2) + 'deg) scale(' + ((Math.abs(me.turn) < 0.08 ? 0.08 : me.turn) * me.big).toFixed(3) + ',' + ((squash || 1) * me.big).toFixed(4) + ') translate(' + (-a[0] * me.size).toFixed(2) + 'px,' + (-a[1] * me.size).toFixed(2) + 'px)';
  }
  function wings(dt, row, speed) { me.beat = (me.beat + dt * speed) % 8; return row + Math.floor(me.beat); }
  function mode(name) { me.mode = name; me.t = 0; me.wait = 0; bird.hidden = name !== 'sit' && name !== 'fly'; }
  function nod(v) { me.dv += v; }
  function mind(name, seconds) { if (me.idle !== name) { me.idle = name; me.since = 0; } me.until = seconds; }

  // The window is open and there is nobody on the sill: that is where it wants to be.
  function asked() {
    if (!sill || page.classList.contains('blr-zoom') || !sill.wants()) return null;
    var p = sill.seat();
    return p.y > 0 && p.y < view.h ? { sill: true, x: p.x, y: p.y + scrollY, size: p.size } : null;
  }
  function sit(t, dt) {
    var cell, u, tilt = 0.5 * Math.sin(t * 0.9) + 0.3 * Math.sin(t * 2.3), own = branches[0], to = asked();
    me.wait = to ? me.wait + dt : 0;
    if (me.wait > 0.35) { shake(own, 11, true); me.vx = -260; me.vy = -330; fly(to); return; }
    me.since += dt; me.until -= dt; me.blink -= dt; me.high = Math.max(0, me.high - dt * 5);
    me.dv += (-250 * me.dip - 16 * me.dv) * dt; me.dip += me.dv * dt;
    if (me.until < 0) {
      u = Math.random();
      if (me.idle === 'look' && u < 0.22) mind('cock', 0.8 + Math.random());
      else if (me.idle === 'look' && u < 0.32) { mind('fluff', 0.62); shake(own, 3); }
      else { mind('look', 0.9 + Math.random() * 2.6); me.want = Math.random() < 0.4 ? 3 + Math.random() * 3 : Math.random() * 2; if (Math.random() < 0.3) nod(1.3); }
    }
    if (me.idle === 'cock') cell = COCK + clamp(Math.floor(Math.min(me.since, me.until + 0.1) / 0.05), 0, 2);
    else if (me.idle === 'fluff') { u = Math.floor(me.since / 0.062); cell = FLUFF + [0, 1, 2, 1, 2, 1, 2, 1, 0, 0][clamp(u, 0, 9)]; tilt += (u % 2 ? 1.6 : -1.6) * (u > 0 && u < 8 ? 1 : 0); }
    else { me.head += clamp(me.want - me.head, -dt * 26, dt * 26); cell = LOOK + clamp(Math.round(me.head), 0, 7); }
    if (me.blink < 0) { if (cell < 2) cell = BLINK; if (me.blink < -0.11) me.blink = 1.8 + Math.random() * 3.4; }
    pose(cell, me.x, me.y + Math.sin(own.bend * Math.PI / 180) * STAND * own.s, tilt - me.dip * 62, 1 + 0.008 * Math.sin(t * 5.2) - me.dip * 0.34);
  }

  // One curve from where it is. It keeps its speed at first, and comes down onto its place from above and from the right, as it looks left there.
  function fly(on) {
    var x = me.x, y = me.y, T = clamp(Math.hypot(on.x - x, on.y - y) / 560, 0.8, 1.6);
    me.on = on; me.long = T; me.grow = [me.big, on.sill ? on.size / me.size : 1];
    me.path = [{ x: x, y: y }, { x: x + clamp(me.vx * T / 3, -260, 260), y: y + clamp(me.vy * T / 3, -240, 240) }, { x: on.x + 92, y: on.y - 88 }, { x: on.x, y: on.y }];
    mode('fly'); run();
  }
  function flying(dt) {
    var u = clamp(me.t / me.long, 0, 1), e = 1 - Math.pow(1 - u, 1.75), m = 1 - e, p = me.path, ox = me.x, oy = me.y, down;
    me.x = m * m * m * p[0].x + 3 * m * m * e * p[1].x + 3 * m * e * e * p[2].x + e * e * e * p[3].x;
    me.y = m * m * m * p[0].y + 3 * m * m * e * p[1].y + 3 * m * e * e * p[2].y + e * e * e * p[3].y;
    if (dt) { me.vx = (me.x - ox) / dt; me.vy = (me.y - oy) / dt; }
    if (u > 0.6 || me.vx < -50) me.face = 1; else if (me.vx > 50) me.face = -1;
    me.big = lerp(me.grow[0], me.grow[1], smooth(u));
    me.high = lerp(me.high, u < 0.35 ? 1 : 1 - smooth((u - 0.35) / 0.65), 1 - Math.exp(-dt * 12));
    down = Math.atan2(me.vy, Math.abs(me.vx) + 260) * 180 / Math.PI;
    me.tilt = lerp(me.tilt, u < 0.66 ? -me.face * clamp(down * 0.62, -24, 30) : 0, 1 - Math.exp(-dt * (u < 0.66 ? 7 : 14)));
    pose(u < 0.66 ? wings(dt, FLY, me.t < 0.35 ? 92 : 66) : wings(dt, STEEP, 78), me.x, me.y, me.tilt);
    if (u < 1) return;
    if (me.on.sill) { if (sill.take()) mode('sill'); else fly(branches[0]); return; }
    rest(); nod(2.6); shake(branches[0], 16, true);
  }
  function rest() {
    me.x = branches[0].x; me.y = branches[0].y; me.vx = me.vy = me.tilt = 0; me.big = me.face = me.turn = 1; me.want = me.head = 1; mode('sit'); mind('look', 1.2);
  }
  // Into the picture from the right, or from below when you come back up from the letter box.
  function arrive(below) {
    var on = asked() || branches[0];
    me.x = below ? Math.min(view.w - 70, on.x + 300) : view.w + 90; me.y = below ? scrollY + view.h + 130 : Math.max(scrollY + 60, on.y - 330);
    me.vx = -300; me.vy = below ? -620 : 60; me.high = me.face = me.turn = me.big = 1; me.tilt = 0;
    fly(on);
  }

  // ---------- Every frame, but only while the bird is here and in sight
  var last = 0, running = false;
  function tick(ms) {
    var t = ms / 1000, dt = Math.min(0.05, t - last), here = me.mode === 'sit' || me.mode === 'fly';
    last = t;
    if (!sway(dt) && (!here || (me.mode === 'sit' && me.y < scrollY - 60))) { running = false; return; }
    requestAnimationFrame(tick);
    me.t += dt; me.turn += clamp(me.face - me.turn, -dt * 13, dt * 13);
    if (me.mode === 'sit') sit(t, dt); else if (me.mode === 'fly') flying(dt);
  }
  function run() { if (!running) { running = true; last = performance.now() / 1000; requestAnimationFrame(tick); } }

  var later = 0;
  addEventListener('scroll', function () {
    if (!wide.matches) return;
    dim();
    if (me.mode === 'sit') run(); else if (me.mode === 'post' && !later) home();
  }, { passive: true });
  // You are back at the window, so the bird comes back from the letter box. If it is still busy with a letter there, it follows when that is done.
  function home() {
    later = 0;
    if (me.mode !== 'post' || branches[0].y > scrollY + view.h * 0.96 || branches[0].y < scrollY + 200) return;
    if (post.leave()) arrive(true); else later = setTimeout(home, 500);
  }
  addEventListener('pointermove', function (e) {
    if (me.mode !== 'sit' || me.idle === 'fluff' || e.pointerType === 'touch') return;
    var to = clamp(2.6 + (e.clientX - me.x) / 110, 0, 7);
    if (Math.abs(to - me.want) > 1.3) me.want = to;
  }, { passive: true });

  function start() {
    plan();
    if (reduce || me.mode !== 'off') return;
    if (post.busy()) { mode('post'); home(); return; }
    var pic = new Image();
    pic.src = '/assets/letter/bird.webp';
    me.mode = 'wait';
    (pic.decode ? pic.decode() : Promise.resolve()).then(function () {
      if (me.mode !== 'wait') return;
      if (sill && sill.busy()) mode('sill'); // The window was opened while the picture was loading.
      else if (arriving) arrive(); // After the opening flight it comes in. Otherwise it is already sitting there.
      else { rest(); run(); }
    }, function () { me.mode = 'off'; });
  }
  window.BLR_TRIP = {
    // For the letter box: the bird has left the window and is on its way there.
    leave: function () { if (me.mode === 'off') return; if (me.mode === 'sill' && sill) sill.give(); mode('post'); },
    // For the window. Whether this bird comes to the sill, that the window is closing before it got there, and that it has fled over the trees.
    visit: function () { return (me.mode === 'sit' || me.mode === 'fly') && (page.classList.contains('blr-zoom') || !!asked()); },
    shoo: function () { if (me.mode === 'fly' && me.on.sill) fly(branches[0]); },
    back: function () { setTimeout(function () { if (me.mode === 'sill' && !sill.busy()) arrive(); }, 900); }
  };

  var arriving = page.classList.contains('blr-intro');
  function begin() { if (wide.matches) start(); else mode('off'); }
  if (!arriving) begin();
  else new MutationObserver(function (m, watch) { if (page.classList.contains('blr-intro')) return; watch.disconnect(); begin(); }).observe(page, { attributes: true, attributeFilter: ['class'] });
  wide.addEventListener('change', function () { arriving = false; begin(); });
  new ResizeObserver(function () { if (!page.classList.contains('blr-zoom')) plan(); }).observe(document.getElementById('main') || document.body);
  addEventListener('resize', plan);
});
