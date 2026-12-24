// The parakeet beside the window on the home page, with a thin branch on either side of the window and a small bush by the letter box.
// The bird waits on its branch, comes to the sill when the window is open, and goes back to its branch when it closes. Nobody gets to touch it: click it
// and it flies to the nearest branch, or from the letter box to the bush, and comes back when it dares. When you reach the letter box
// it flies down to it from its branch (letter.js), and when you scroll up again it flies back too: there is only ever one.
// The two branches keep their place on the screen while the page scrolls, and the bird with them. Everything else here is part of the page.
// The two branches are drawn from pieces, so that every leaf moves by itself: when the bird lands, and most of all when the CV falls through them (cv.js).
// Only on wide screens, where the page has empty wall on both sides. Pictures are in assets/trip/: branches 340 x 300 (leaves.json says where the pieces are;
// art/leaves.py makes them), the bush 280 x 220.
document.addEventListener('DOMContentLoaded', function () {
  var post = window.BLR_POST, sill = window.BLR_SILL, win = document.querySelector('.blr__win'), board = document.querySelector('.board');
  var letter = document.querySelector('.post__letter'), foot = document.querySelector('.foot'), page = document.documentElement;
  if (!post || !win || !board || (navigator.connection && navigator.connection.saveData)) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, wide = matchMedia('(min-width: 1360px)');
  var BRANCHES = ['r', 'l'], SEAT = { x: 163, y: 86.5 };
  // Where the bird stands in a branch's picture, from the wall and from the top. SEAT is its place on the long shoot of the bush, from the left and from the top.
  var STAND = 150, TOP = 163;

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }

  // ---------- The two branches, right and left of the window. The one on the right is the bird's own.
  // wood and air scroll with the page, wood behind it and air in front. twigs and sky are the same two, but fixed on the screen: for the branches and what sits on them.
  var wood = document.createElement('div'), air = document.createElement('div'), twigs = document.createElement('div'), sky = document.createElement('div'), bird = document.createElement('div'), bush = null, branches = [], view = { w: 0, h: 0 }, edge = 330;
  wood.className = 'trip-trees'; air.className = 'trip'; bird.className = 'trip__bird'; bird.hidden = true;
  twigs.className = 'trip-trees trip--still'; sky.className = 'trip trip--still';
  [wood, twigs, air, sky].forEach(function (l) { l.setAttribute('aria-hidden', 'true'); });
  sky.appendChild(bird); document.body.append(wood, twigs, air, sky);
  var near = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); near.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  function grow(name, kind, w, h) {
    var t = { el: document.createElement('div'), pic: name === 'bush' ? new Image(w, h) : document.createElement('canvas'), bend: 0, speed: 0, gust: 0, leaves: [] };
    t.el.className = 'trip-tree' + kind;
    if (name === 'bush') { t.pic.loading = 'lazy'; t.pic.alt = ''; t.pic.src = '/assets/trip/bush.webp'; }
    else {
      var sheet = new Image(); sheet.src = '/assets/trip/leaves-' + name + '.webp';
      where = where || fetch('/assets/trip/leaves.json').then(function (r) { return r.json(); });
      Promise.all([where, sheet.decode()]).then(function (all) {
        var d = all[0][name]; t.wood = d.wood; t.shade = d.shade; t.sheet = sheet;
        // to: which way a leaf points. In a leaf's own time (beat) it swings faster or slower than the others.
        t.leaves = d.leaves.map(function (l, i) { var x = l.b[4] + l.b[6] / 2 - l.x, y = l.b[5] + l.b[7] / 2 - l.y, far = Math.hypot(x, y) || 1; return { d: l, ax: x / far, ay: y / far, to: Math.atan2(y, x), a: 0, v: 0, size: 1, back: 0, beat: 0.85 + (i * 0.37 % 1) * 0.4, off: i * 1.7 }; });
        paint(t);
      }, function () {});
    }
    t.el.appendChild(t.pic); (name === 'bush' ? wood : twigs).appendChild(t.el); near.observe(t.el);
    return t;
  }
  var where = null;
  // One branch: first all the shadows on the wall, then the leaves, each turned about the place where it hangs, and the wood on top.
  function paint(t) {
    if (!t.sheet || !t.s) return;
    var k = t.s * Math.min(2.4, devicePixelRatio || 1), w = Math.round(340 * k), h = Math.round(300 * k), g = t.g || (t.g = t.pic.getContext('2d'));
    if (t.pic.width !== w || t.pic.height !== h) { t.pic.width = w; t.pic.height = h; }
    function piece(q) { g.drawImage(t.sheet, q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[7]); }
    function leaf(l, q, x, y) {
      if (l.size <= 0) return;
      if (!l.a && !l.v && l.size === 1) { piece(q); return; }
      g.save(); g.translate(x, y); g.rotate(l.a + l.to); g.scale(l.size, l.size * (1 - 0.5 * Math.min(1, Math.abs(l.v) * 0.075))); g.rotate(-l.to); g.translate(-x, -y); piece(q); g.restore(); // fast, it turns its edge to you
    }
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, 340, 300);
    piece(t.shade); t.leaves.forEach(function (l) { leaf(l, l.d.s, l.d.x + l.d.sx, l.d.y + l.d.sy); });
    t.leaves.forEach(function (l) { leaf(l, l.d.b, l.d.x, l.d.y); }); piece(t.wood);
  }
  // Every leaf is a small spring. After a gust they flutter for a moment, each at its own pace. True while something moves.
  function rustle(t, dt) {
    var busy = t.gust > 0.02, now_ = performance.now() / 1000;
    t.gust *= Math.exp(-1.9 * dt);
    t.leaves.forEach(function (l) {
      if (l.back) { l.back -= dt; if (l.back <= 0) l.back = 0; busy = true; return; } // it fell off, and a new one comes later
      if (l.size < 1) { l.size = Math.min(1, l.size + dt / 1.7); busy = true; }
      var w = 13 * l.beat, n = Math.max(1, Math.ceil(dt * 120)), h = dt / n;
      for (var i = 0; i < n; i++) { l.v += (-w * w * (l.a + 0.6 * l.a * l.a * l.a) - 3.4 * l.v + t.gust * 60 * (Math.sin(now_ * 21 * l.beat + l.off) + 0.6 * Math.sin(now_ * 33 + l.off * 2.3))) * h; l.a = clamp(l.a + l.v * h, -1.35, 1.35); }
      if (Math.abs(l.a) < 0.003 && Math.abs(l.v) < 0.03 && t.gust < 0.02) l.a = l.v = 0; else busy = true;
    });
    if (busy) paint(t); else if (t.busy) paint(t);
    t.busy = busy;
    return busy;
  }
  // A leaf that has come off: it slows down in the air, and then swings from side to side as it sinks, with its shadow on the wall behind it.
  function shed(t, l) {
    if (l.back || l.size < 1) return;
    var q = l.d.b, s = t.s, dpr = Math.min(2.4, devicePixelRatio || 1), left = t.right ? view.w - 340 * s : 0, top = t.y - TOP * s, x0 = left + (q[4] + q[6] / 2) * s, y0 = top + (q[5] + q[7] / 2) * s;
    var side = Math.random() < 0.5 ? -1 : 1, wide_ = 20 + Math.random() * 16, slow = 88 + Math.random() * 34, beat = 2.5 + Math.random() * 0.8, all = clamp((view.h + 40 - y0) / slow, 1.6, 6.5), N = Math.ceil(all * 24), v = 420, y = 0, frames = [[], []];
    for (var i = 0; i <= N; i++) {
      var u = i / 24, p = u * beat, start = smooth(u / 0.7), x = side * wide_ * Math.sin(p) * start, turn = l.a * 57.3 * (1 - start) + side * (38 * Math.cos(p) + 14 * Math.sin(p * 0.5)) * start, flat = 1 - 0.55 * start * Math.abs(Math.sin(p * 1.0 + 0.6));
      v += (slow * (1 + 0.55 * Math.cos(p * 2)) - v) * 0.16; y += v / 24;
      var see = clamp((all - u) / 0.35, 0, 1), far = 1 + 0.7 * start; // it drifts a little away from the wall
      frames[1].push({ transform: 'translate(' + (x0 + x).toFixed(1) + 'px,' + (y0 + y).toFixed(1) + 'px) rotate(' + turn.toFixed(1) + 'deg) scaleY(' + flat.toFixed(3) + ')', opacity: see });
      frames[0].push({ transform: 'translate(' + (x0 + x + l.d.sx * s * far).toFixed(1) + 'px,' + (y0 + y + l.d.sy * s * far).toFixed(1) + 'px) rotate(' + turn.toFixed(1) + 'deg) scaleY(' + flat.toFixed(3) + ')', opacity: see * 0.8 });
    }
    [l.d.s, q].forEach(function (r, i) {
      var c = document.createElement('canvas'), g; c.className = 'trip__leaf'; c.width = Math.ceil(r[6] * s * dpr); c.height = Math.ceil(r[7] * s * dpr); c.style.width = r[6] * s + 'px'; c.style.height = r[7] * s + 'px'; c.style.margin = -r[7] * s / 2 + 'px 0 0 ' + -r[6] * s / 2 + 'px';
      g = c.getContext('2d'); g.drawImage(t.sheet, r[0], r[1], r[2], r[3], 0, 0, c.width, c.height); (i ? sky : twigs).appendChild(c);
      c.animate(frames[i], { duration: all * 1000, fill: 'both' }).onfinish = function () { c.remove(); };
    });
    l.size = 0; l.a = l.v = 0; l.back = 6 + Math.random() * 3;
  }
  // The CV goes through the branch: x is its middle on the screen, half is half its width. What it touches is pushed down and aside, the rest follows in the wind behind it.
  function strike(t, x, half) {
    var left = t.right ? view.w - 340 * t.s : 0, hit = [];
    t.leaves.forEach(function (l) {
      var cx = left + (l.d.x + l.ax * l.d.l * 0.5) * t.s, dx = cx - x, off = Math.abs(dx) - half, hard = off < 6 ? 1 : Math.exp(-off / 90) * 0.62, fx = clamp(dx / half, -1, 1) * 0.55, fy = off < 6 ? 1 : 0.8;
      if (off < 6) hit.push(l);
      setTimeout(function () { l.v += (l.ax * fy - l.ay * fx) * (off < 6 ? 19 : 15) * hard + (Math.random() - 0.5) * 5 * hard; run(); }, Math.max(0, off) * 0.9);
    });
    t.gust = Math.max(t.gust, 0.85); shake(t, hit.length ? 19 : 9, true);
    var on = t.leaves.filter(function (l) { return l.size === 1 && !l.back; }).length;
    hit.sort(function () { return Math.random() - 0.5; }).slice(0, Math.min(2, on - 5)).forEach(function (l, i) { setTimeout(function () { shed(t, l); run(); }, 30 + i * 130); });
  }
  function plan() {
    if (!wide.matches) return;
    view.w = page.clientWidth; view.h = innerHeight;
    var gutter = board.getBoundingClientRect().left, s = clamp(gutter / 300, 0.55, 1.1), w = win.getBoundingClientRect(), k, folder = document.querySelector('.site-head [href*="Resume"]');
    if (!branches.length) branches = BRANCHES.map(function (name, i) { var t = grow(name, i ? '' : ' trip-tree--right', 340, 300); t.right = !i; return t; });
    branches.forEach(function (t, i) {
      t.s = s; t.x = t.right ? view.w - STAND * s : STAND * s; t.y = scrollY + (i ? w.top + w.height * 0.56 : w.bottom - 6); // on the screen, where it is beside the window when the page is at the top
      t.el.style.width = 340 * s + 'px'; t.el.style.height = 300 * s + 'px'; t.el.style.top = t.y - TOP * s + 'px'; t.pic.style.width = 340 * s + 'px'; t.pic.style.height = 300 * s + 'px'; paint(t);
    });
    // On a low screen its own branch hangs lower, so that its head doesn't cover the folder with the CV.
    if (folder && folder.offsetWidth) { branches[0].y = Math.min(view.h - 70, Math.max(branches[0].y, folder.getBoundingClientRect().bottom + post.size() * 0.6)); branches[0].el.style.top = branches[0].y - TOP * s + 'px'; }
    // The bush stands on the line above the last row of the page, left of the letter. The cats are drawn to its scale.
    if (!bush) bush = grow('bush', ' trip-tree--bush', 280, 220);
    if (letter.offsetWidth) edge = letter.getBoundingClientRect().left;
    k = clamp(Math.min((edge + 24) / 340, view.h * 0.62 / 620), 0.5, 0.95);
    bush.el.style.width = 280 * k + 'px'; bush.el.style.height = 220 * k + 'px'; bush.el.style.top = foot.getBoundingClientRect().top + scrollY - 220 * k + 'px';
    me.size = post.size();
    bird.style.width = bird.style.height = me.size + 'px';
    bush.s = k; bush.x = SEAT.x * k; bush.y = foot.getBoundingClientRect().top + scrollY - (220 - SEAT.y) * k; bush.size = me.size * 0.66;
    if (me.mode === 'sit') { if (me.on !== bush && branches.indexOf(me.on) < 0) me.on = branches[0]; me.x = me.on.x; me.y = me.on.y; }
  }
  function still(t) { return branches.indexOf(t) >= 0; }
  // How far down the screen a place is, or the bird.
  function high(s) { return s === me ? me.y - (me.fixed ? 0 : scrollY) : s.y - (still(s) ? 0 : scrollY); }
  // The bird goes over from the page to the screen, or back. It stays where it is while it does.
  function hang(fixed) { if (me.fixed === fixed) return; me.y += fixed ? -scrollY : scrollY; me.fixed = fixed; (fixed ? sky : air).appendChild(bird); }
  // A branch gives under the bird, springs back, and sometimes drops a leaf or a petal.
  function shake(t, push, drop) {
    t.speed += push;
    t.leaves.forEach(function (l) { l.v -= (l.ax * 0.8 + 0.35 * Math.sin(l.off * 3)) * push * 0.16; }); // they lag behind the wood
    if (!drop || Math.random() > 0.7) return;
    var low = t === bush, p = document.createElement('i'), x = t.x + (t.right || low ? -1 : 1) * (20 + Math.random() * 70) * t.s, y = t.y + (low ? 40 * t.s : 4), fall = low ? 84 * t.s : 130 + Math.random() * 190, turn = Math.random() * 360, w = 14 + Math.random() * 26, frames = [];
    p.className = 'trip__petal'; p.style.background = Math.random() < 0.5 ? (low ? '#f4f0e4' : '#eb96bb') : '#7fae3f'; (low ? air : sky).appendChild(p);
    for (var k = 0; k <= 8; k++) frames.push({ transform: 'translate(' + (x + Math.sin(k * 0.95 + turn) * w) + 'px,' + (y + fall * k / 8) + 'px) rotate(' + (turn + k * 50) + 'deg) rotateX(' + k * 70 + 'deg)', opacity: k > 6 ? (8 - k) / 2 : 1 });
    p.animate(frames, { duration: (low ? 1100 : 2100) + Math.random() * 1300 * (low ? 0.4 : 1), fill: 'both' }).onfinish = function () { p.remove(); };
  }
  function sway(dt) {
    var moving = false;
    branches.concat(bush || []).forEach(function (t) {
      if (t.sheet && rustle(t, dt)) moving = true;
      if (!t.speed && !t.bend) return;
      moving = true;
      t.speed += (-95 * t.bend - 5.2 * t.speed) * dt; t.bend += t.speed * dt;
      if (Math.abs(t.bend) < 0.01 && Math.abs(t.speed) < 0.05) t.bend = t.speed = 0;
      t.pic.style.transform = t.bend ? 'rotate(' + (t.right ? -t.bend : t.bend).toFixed(3) + 'deg)' : '';
    });
    return moving;
  }

  // ---------- The bird. The rows of its picture are the ones in letter.js, and it is drawn facing left. x and y are its feet, on the screen while
  // it is on a branch or on the way to one (fixed), otherwise on the page.
  function sound(name) { var ctx = window.BLR_ROOM && window.BLR_ROOM.speaker && window.BLR_ROOM.speaker(); if (ctx && window.BLR_SOUND && window.BLR_SOUND[name]) window.BLR_SOUND[name](ctx); }
  // Where it is: 'sit' on its branch, 'fly' on the way to the branch or the sill, 'sill' (window.js draws it), or 'post' (letter.js draws it).
  var LOOK = 0, COCK = 24, BLINK = 27, FLUFF = 29, FLY = 32, STEEP = 40;
  var me = { mode: 'off', x: 0, y: 0, vx: 0, vy: 0, size: 176, big: 1, face: 1, turn: 1, tilt: 0, beat: 0, high: 0, on: null, t: 0, head: 1, want: 1, idle: 'look', since: 0, until: 1, blink: 2, dip: 0, dv: 0, wait: 0, hop: 1, shy: 0, fixed: true };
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

  function now() { return performance.now() / 1000; }
  // The window is open and there is nobody on the sill: that is where it wants to be, unless somebody just tried to touch it.
  function asked() {
    if (!sill || me.shy > now() || page.classList.contains('blr-zoom') || !sill.wants()) return null;
    var p = sill.seat();
    return p.y > 0 && p.y < view.h ? { sill: true, x: p.x, y: p.y + scrollY, size: p.size } : null;
  }
  function sit(t, dt) {
    var cell, u, tilt = 0.5 * Math.sin(t * 0.9) + 0.3 * Math.sin(t * 2.3), own = me.on, to = own === bush ? box() : asked(), x = me.x, y = me.y, r = own.bend * Math.PI / 180, look = own === bush || !own.right ? -1 : 1;
    me.wait = to ? me.wait + dt : 0;
    if (me.wait > 0.35) { go(to); return; }
    // It lands facing the way it flew. A moment later it hops round to face the page.
    if (me.t > 0.6 && me.face !== look) { me.face = look; me.hop = 0; }
    if (me.hop < 1) { me.hop = Math.min(1, me.hop + dt * 4.6); y -= Math.sin(me.hop * Math.PI) * 11; if (me.hop === 1) { shake(own, own === bush ? 2 : 5); nod(1.4); } }
    // It goes with the branch when that moves.
    if (own === bush) x += Math.sin(r) * (220 - SEAT.y) * own.s; else y += Math.sin(r) * STAND * own.s;
    me.since += dt; me.until -= dt; me.blink -= dt; me.high = Math.max(0, me.high - dt * 5);
    me.dv += (-250 * me.dip - 16 * me.dv) * dt; me.dip += me.dv * dt;
    if (me.until < 0) {
      u = Math.random();
      if (me.idle === 'look' && u < 0.22) mind('cock', 0.8 + Math.random());
      else if (me.idle === 'look' && u < 0.32) { mind('fluff', 0.62); shake(own, own === bush ? 1.5 : 3); }
      else { mind('look', (0.9 + Math.random() * 2.6) * (own !== bush && scrollY > view.h * 0.5 ? 2.5 : 1)); me.want = Math.random() < 0.4 ? 3 + Math.random() * 3 : Math.random() * 2; if (Math.random() < 0.3) nod(1.3); } // calmer while somebody reads
    }
    if (me.idle === 'cock') cell = COCK + clamp(Math.floor(Math.min(me.since, me.until + 0.1) / 0.05), 0, 2);
    else if (me.idle === 'fluff') { u = Math.floor(me.since / 0.062); cell = FLUFF + [0, 1, 2, 1, 2, 1, 2, 1, 0, 0][clamp(u, 0, 9)]; tilt += (u % 2 ? 1.6 : -1.6) * (u > 0 && u < 8 ? 1 : 0); }
    else { me.head += clamp(me.want - me.head, -dt * 26, dt * 26); cell = LOOK + clamp(Math.round(me.head), 0, 7); }
    if (me.blink < 0) { if (cell < 2) cell = BLINK; if (me.blink < -0.11) me.blink = 1.8 + Math.random() * 3.4; }
    pose(cell, x, y, me.face * (tilt - me.dip * 62), 1 + 0.008 * Math.sin(t * 5.2) - me.dip * 0.34);
  }

  // The roof of the letter box, when it dares to go back there from the bush.
  function box() {
    var p = me.shy > now() || post.busy() ? null : post.perch();
    return p && p.y > 40 && p.y < view.h - 20 ? { post: true, x: p.x, y: p.y + scrollY, size: p.size } : null;
  }
  // Up from where it sits, and off.
  function go(on, fast) {
    if (me.on && me.on.pic) shake(me.on, me.on === bush ? 7 : fast ? 15 : 11, true);
    me.vx = (on.x < me.x ? -1 : 1) * (fast ? 420 : 260); me.vy = fast ? -460 : -330;
    fly(on, fast);
  }
  // Somebody tries to touch it, so it is off to the nearest place in sight: a branch, the bush, or the letter box. If there is none, it leaves for a moment.
  function flee() {
    var to = null, best = 1e9, p;
    me.shy = 0; p = me.on === bush ? box() : null; me.shy = now() + 7;
    branches.concat(bush, p || []).forEach(function (s) {
      var y = high(s), far = Math.hypot(s.x - me.x, y - high(me));
      if (s !== me.on && far > 60 && far < best && y > 60 && y < view.h - 10) { best = far; to = s; }
    });
    go(to || { gone: true, x: me.x < view.w / 2 ? -160 : view.w + 160, y: me.y - 330 }, true);
  }
  // One curve from where it is. It keeps its speed at first, and comes down onto its place from above. It reaches the sill and the letter box from the right, as it looks left there.
  function fly(on, fast) {
    if (!on.gone) hang(still(on));
    var x = me.x, y = me.y, T = clamp(Math.hypot(on.x - x, on.y - y) / (fast ? 720 : 560), 0.8, 1.6), from = on.post || on.sill || x > on.x ? 1 : -1;
    me.on = on; me.long = T; me.grow = [me.big, on.size ? on.size / me.size : 1];
    me.path = [{ x: x, y: y }, { x: x + clamp(me.vx * T / 3, -260, 260), y: y + clamp(me.vy * T / 3, -240, 240) }, { x: on.x + (on.gone ? 0 : from * 92), y: on.y - (on.gone ? 0 : 88) }, { x: on.x, y: on.y }];
    mode('fly'); run();
  }
  function flying(dt) {
    var u = clamp(me.t / me.long, 0, 1), e = 1 - Math.pow(1 - u, 1.75), m = 1 - e, p = me.path, ox = me.x, oy = me.y, down;
    me.x = m * m * m * p[0].x + 3 * m * m * e * p[1].x + 3 * m * e * e * p[2].x + e * e * e * p[3].x;
    me.y = m * m * m * p[0].y + 3 * m * m * e * p[1].y + 3 * m * e * e * p[2].y + e * e * e * p[3].y;
    if (dt) { me.vx = (me.x - ox) / dt; me.vy = (me.y - oy) / dt; }
    if ((u > 0.6 && (me.on.post || me.on.sill)) || (me.vx < -50 && u < 0.85)) me.face = 1; else if (me.vx > 50 && u < 0.85) me.face = -1;
    me.big = lerp(me.grow[0], me.grow[1], smooth(u));
    me.high = lerp(me.high, u < 0.35 ? 1 : 1 - smooth((u - 0.35) / 0.65), 1 - Math.exp(-dt * 12));
    down = Math.atan2(me.vy, Math.abs(me.vx) + 260) * 180 / Math.PI;
    me.tilt = lerp(me.tilt, u < 0.66 ? -me.face * clamp(down * 0.62, -24, 30) : 0, 1 - Math.exp(-dt * (u < 0.66 ? 7 : 14)));
    pose(u < 0.66 ? wings(dt, FLY, me.t < 0.35 ? 92 : 66) : wings(dt, STEEP, 78), me.x, me.y, me.tilt);
    if (u < 1) return;
    if (me.on.sill) { if (sill.take()) mode('sill'); else fly(branches[0]); return; }
    if (me.on.post) { mode('post'); post.take(); return; }
    if (me.on.gone) { mode('gone'); setTimeout(function () { if (me.mode !== 'gone') return; if (above()) arrive(); else { mode('post'); post.come(); } }, 2600); return; }
    rest(me.on, true); nod(2.6); shake(me.on, me.on === bush ? 8 : 16, true);
  }
  function rest(on, landed) {
    hang(still(on)); me.on = on; me.x = on.x; me.y = on.y; me.vx = me.vy = me.tilt = 0; me.hop = 1; me.big = on.size ? on.size / me.size : 1; if (!landed) me.face = me.turn = 1; me.want = me.head = 1; mode('sit'); mind('look', 1.2);
  }
  // Whether the letter is still below the screen. If not, that is where the bird is wanted.
  function above() { return letter.getBoundingClientRect().top > view.h * 0.96; }
  // Into the picture from the right, or from below when you come back up from the letter box.
  function arrive(below) {
    var on = asked() || branches[0];
    me.x = below ? Math.min(view.w - 70, on.x + 300) : view.w + 90; me.y = below ? view.h + 130 : Math.max(60, high(on) - 330); if (!me.fixed) me.y += scrollY;
    me.vx = -300; me.vy = below ? -620 : 60; me.high = me.face = me.turn = me.big = 1; me.tilt = 0;
    fly(on);
  }

  // ---------- Every frame, but only while the bird is here and in sight
  var last = 0, running = false;
  function tick(ms) {
    var t = ms / 1000, dt = Math.min(0.05, t - last), here = me.mode === 'sit' || me.mode === 'fly';
    last = t;
    if (!sway(dt) && (!here || (me.mode === 'sit' && (high(me) < -60 || high(me) > view.h + 160)))) { running = false; return; }
    requestAnimationFrame(tick);
    me.t += dt; me.turn += clamp(me.face - me.turn, -dt * 13, dt * 13);
    if (me.mode === 'sit') sit(t, dt); else if (me.mode === 'fly') flying(dt);
  }
  function run() { if (!running) { running = true; last = performance.now() / 1000; requestAnimationFrame(tick); } }

  var later = 0;
  addEventListener('scroll', function () {
    if (!wide.matches) return;
    if (me.mode === 'sit') run();
    if (!later) home();
  }, { passive: true });
  // You have left the letter, so the bird comes back up from there. If it is still busy with a letter there, it follows when that is done.
  function home() {
    later = 0;
    if ((me.mode !== 'post' && !(me.mode === 'sit' && me.on === bush)) || !above()) return;
    if (post.leave()) arrive(true); else later = setTimeout(home, 500);
  }
  addEventListener('pointermove', function (e) {
    if (me.mode !== 'sit' || me.idle === 'fluff' || e.pointerType === 'touch') return;
    var to = clamp(2.6 + me.face * (e.clientX - me.x) / 110, 0, 7);
    if (Math.abs(to - me.want) > 1.3) me.want = to;
  }, { passive: true });

  document.addEventListener('pointerdown', function (e) {
    if (me.mode !== 'sit' || Math.hypot(e.clientX - me.x - me.face * 6, e.clientY - high(me) + 42 * me.big) > 54 * me.big) return;
    var ctx = window.BLR_ROOM && window.BLR_ROOM.speaker && window.BLR_ROOM.speaker();
    if (ctx && window.BLR_SOUND) { window.BLR_SOUND.wings(ctx); window.BLR_SOUND.squawk(ctx); }
    flee();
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
      else if (above()) { rest(branches[0]); run(); }
      else { mode('post'); post.come(); }
    }, function () { me.mode = 'off'; });
  }
  window.BLR_TRIP = {
    // For the cats: how big the bush is drawn, and the line it stands on, in pixels down the page.
    bush: function () { return bush && wide.matches ? { k: bush.s, y: foot.getBoundingClientRect().top + scrollY } : null; },
    // The CV falls past at x, and is as wide as twice half. when(y) tells after how many milliseconds it passes a height on the screen. The bird jumps, and shakes its feathers.
    draught: function (x, half, when) {
      branches.forEach(function (t) {
        var ms = Math.abs(t.x - x) < 190 * t.s + half ? when(t.y - 8) : -1;
        if (ms > 0) setTimeout(function () { strike(t, x, half); sound('leaves'); if (me.mode === 'sit' && me.on === t && me.hop === 1) { me.hop = 0; nod(2.4); setTimeout(function () { if (me.mode === 'sit' && me.on === t) mind('fluff', 0.62); }, 620); } run(); }, ms);
      });
    },
    // For the letter box, when it wants the bird. True if it is in the bush there, and flies over by itself. If it is on its branch, or on the way, that is
    // where it sets off: the place on the screen. From here on it is the letter's bird.
    leave: function () {
      if (me.mode === 'off') return false;
      if ((me.mode === 'sit' || me.mode === 'fly') && (me.on === bush || me.on.post)) { me.shy = 0; var p = box(); if (p) { if (me.mode === 'sit') go(p); else if (!me.on.post) fly(p); return true; } }
      var from = me.mode === 'sit' || me.mode === 'fly' ? { x: me.x, y: high(me) } : false;
      if (from && me.mode === 'sit') { shake(me.on, 11, true); run(); }
      if (me.mode === 'sill' && sill) sill.give();
      mode('post');
      return from;
    },
    // Somebody tried to touch it on the sill or on the letter box. p is where it was, on the screen. False if it isn't this bird.
    flee: function (p) {
      if (me.mode !== 'sill' && me.mode !== 'post') return false;
      hang(false); me.x = p.x; me.y = p.y + scrollY; me.big = p.size / me.size; me.face = me.turn = 1; me.tilt = 0; me.high = 0; me.on = null;
      flee();
      return true;
    },
    // The window comes down, so from the sill at p to its own branch. False if this bird is not there, or the branch is not in sight.
    perch: function (p) {
      if (me.mode !== 'sill' || page.classList.contains('blr-zoom') || branches[0].y > view.h - 10) return false;
      hang(false); me.x = p.x; me.y = p.y + scrollY; me.big = p.size / me.size; me.face = me.turn = 1; me.tilt = 0; me.high = 0; me.on = null;
      go(branches[0], true);
      return true;
    },
    // For the window. Whether this bird comes to the sill, that the window is closing before it got there, and that it has fled over the trees.
    visit: function () { return (me.mode === 'sit' || me.mode === 'fly' || me.mode === 'gone') && (page.classList.contains('blr-zoom') || me.shy > now() || !!asked()); },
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
