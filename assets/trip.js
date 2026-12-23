// The way down the home page. A parakeet sits on a branch beside the window. When you scroll it comes along, and when you stop it settles on the
// nearest branch. At the end it lands on the letter box, and letter.js takes over: it is the same bird, with the same pictures.
// The branches are slim, with a few leaves and a blossom or two, from Bangalore's trees in the order they flower. Pictures are in assets/trip/, drawn 340 x 300.
// Only on wide screens, where the page has empty wall on both sides. Everywhere else the bird just comes to the letter box.
document.addEventListener('DOMContentLoaded', function () {
  var post = window.BLR_POST, win = document.querySelector('.blr__win'), board = document.querySelector('.board'), page = document.documentElement;
  if (!post || !win || !board || (navigator.connection && navigator.connection.saveData)) return;
  var sill = window.BLR_SILL;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, wide = matchMedia('(min-width: 1360px)');
  var TREES = [
    ['pink-trumpet', '#eb96bb'], ['golden-trumpet', '#efbd2c'], ['jacaranda', '#9484cd'], ['gulmohar', '#dd4a30'], ['mango', '#e9dfbe']
  ];
  // Where the bird stands in a branch's picture, from the wall and from the top.
  var STAND = 150, TOP = 163;

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }

  // ---------- The branches: one about every 400 px, left and right in turn, the first beside the window and the last above the letter box
  var wood = document.createElement('div'), air = document.createElement('div'), bird = document.createElement('div'), trees = [], spots = [], view = { w: 0, h: 0 };
  wood.className = 'trip-trees'; air.className = 'trip'; bird.className = 'trip__bird'; bird.hidden = true;
  wood.setAttribute('aria-hidden', 'true'); air.setAttribute('aria-hidden', 'true');
  air.appendChild(bird); document.body.append(wood, air);
  var near = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); near.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  function plan() {
    if (!wide.matches) return;
    view.w = page.clientWidth; view.h = innerHeight;
    var gutter = board.getBoundingClientRect().left, s = clamp(gutter / 300, 0.55, 1.1), roof = post.perch();
    var first = win.getBoundingClientRect().bottom + scrollY - 6, last = roof.y + scrollY, n = Math.max(1, Math.round((last - first) / 400)), i, t, right, y;
    for (i = trees.length; i < n; i++) {
      right = i % 2 === 0; t = { el: document.createElement('div'), pic: new Image(340, 300), color: TREES[i % 5][1], right: right, bend: 0, speed: 0 };
      t.el.className = 'trip-tree' + (right ? ' trip-tree--right' : '');
      t.pic.loading = 'lazy'; t.pic.alt = ''; t.pic.src = '/assets/trip/' + TREES[i % 5][0] + (right ? '-r' : '-l') + '.webp';
      t.el.appendChild(t.pic); wood.appendChild(t.el); trees.push(t); near.observe(t.el);
    }
    while (trees.length > n) trees.pop().el.remove();
    trees.forEach(function (t, i) {
      y = first + (last - first) * i / n;
      t.s = s; t.x = t.right ? view.w - STAND * s : STAND * s; t.y = y;
      t.el.style.width = 340 * s + 'px'; t.el.style.height = 300 * s + 'px'; t.el.style.top = y - TOP * s + 'px';
    });
    spots = trees.concat([{ post: true, x: roof.x, y: last }]);
    me.size = roof.size;
    // The name and the CV stay in the top corners of the screen. The bird doesn't sit in front of them.
    var cv = document.querySelector('.cv-spot--head .cv'), name = document.querySelector('.site-head .place') || document.querySelector('.site-head');
    busy = [cv && cv.getClientRects().length ? cv.getBoundingClientRect().bottom : 0, name ? Math.min(140, name.getBoundingClientRect().bottom) : 0];
    dim();
    if (me.mode === 'sit' && me.on) { if (spots.indexOf(me.on) < 0) lift(); else { me.x = me.on.x; me.y = me.on.y; } }
  }
  var busy = [0, 0];
  function covers(p) { return !p.post && p.y - scrollY - me.size * 0.58 < busy[p.right ? 0 : 1]; }
  // The branches fade before they pass behind the name, or the cord with its words.
  function dim() { trees.forEach(function (t) { var v = clamp((t.y - scrollY - (t.right ? 200 : 110)) / 80, 0, 1); if (v !== t.seen) { t.seen = v; t.pic.style.opacity = v; } }); }
  // A branch gives under the bird, springs back, and sometimes drops a leaf or a petal.
  function shake(t, push, drop) {
    if (t.post || t.sill) return;
    t.speed += push;
    if (drop && Math.random() < 0.7) {
      var p = document.createElement('i'), side = t.right ? -1 : 1, x = t.x + side * (20 + Math.random() * 70) * t.s, y = t.y + 4, fall = 130 + Math.random() * 190, turn = Math.random() * 360, w = 14 + Math.random() * 26, frames = [];
      p.className = 'trip__petal'; p.style.background = Math.random() < 0.5 ? t.color : '#7fae3f'; air.appendChild(p);
      for (var k = 0; k <= 8; k++) frames.push({ transform: 'translate(' + (x + Math.sin(k * 0.95 + turn) * w) + 'px,' + (y + fall * k / 8) + 'px) rotate(' + (turn + k * 50) + 'deg) rotateX(' + k * 70 + 'deg)', opacity: k > 6 ? (8 - k) / 2 : 1 });
      p.animate(frames, { duration: 2100 + Math.random() * 1300, fill: 'both' }).onfinish = (function (p) { return function () { p.remove(); }; })(p);
    }
  }
  function sway(dt) {
    trees.forEach(function (t) {
      if (!t.speed && !t.bend) return;
      t.speed += (-95 * t.bend - 5.2 * t.speed) * dt; t.bend += t.speed * dt;
      if (Math.abs(t.bend) < 0.01 && Math.abs(t.speed) < 0.05) t.bend = t.speed = 0;
      t.pic.style.transform = t.bend ? 'rotate(' + (t.right ? -t.bend : t.bend).toFixed(3) + 'deg)' : '';
    });
  }

  // ---------- The bird. The rows of its picture are the ones in letter.js, and it is drawn facing left.
  // On a branch and while it lands, x and y are on the page, so it scrolls with it. In the air they are on the screen.
  var LOOK = 0, COCK = 24, BLINK = 27, FLUFF = 29, FLY = 32, STEEP = 40;
  var me = { mode: 'off', x: 0, y: 0, vx: 0, vy: 0, size: 176, face: 1, turn: 1, tilt: 0, beat: 0, high: 0, on: null, t: 0, head: 1, want: 1, idle: 'look', since: 0, until: 1, blink: 2, dip: 0, dv: 0, glide: 0, big: 1 };
  function pose(cell, x, y, tilt, squash) {
    var a = cell >= STEEP ? [0.381, 0.673] : cell >= FLY ? [0.335, 0.81] : [0.375, 0.619], s = bird.style;
    s.setProperty('--at', cell % 8 / 7 * 100 + '% ' + Math.floor(cell / 8) * 20 + '%');
    // Its shadow on the wall is further away the higher it flies.
    s.setProperty('--sx', (me.turn < 0 ? -1 : 1) * (2 + 24 * me.high) + 'px'); s.setProperty('--sy', 3 + 34 * me.high + 'px'); s.setProperty('--sb', 2 + 8 * me.high + 'px');
    s.transform = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px) rotate(' + tilt.toFixed(2) + 'deg) scale(' + ((Math.abs(me.turn) < 0.08 ? 0.08 : me.turn) * me.big).toFixed(3) + ',' + ((squash || 1) * me.big).toFixed(4) + ') translate(' + (-a[0] * me.size).toFixed(2) + 'px,' + (-a[1] * me.size).toFixed(2) + 'px)';
  }
  function wings(dt, row, speed) { me.beat = (me.beat + dt * speed) % 8; return row + Math.floor(me.beat); }
  function mode(name) { me.mode = name; me.t = 0; bird.hidden = name === 'off' || name === 'post' || name === 'sill'; bird.classList.toggle('is-flying', name === 'fly'); }
  function nod(v) { me.dv += v; }
  function mind(name, seconds) { if (me.idle !== name) { me.idle = name; me.since = 0; } me.until = seconds; }

  // The window is open and there is nobody on the sill: that is where it wants to be, as long as you can see it.
  function asked() {
    if (!sill || page.classList.contains('blr-zoom') || !sill.wants()) return null;
    var p = sill.seat();
    return p.y > view.h * 0.15 && p.y < view.h * 0.86 ? { sill: true, x: p.x, y: p.y + scrollY, size: p.size } : null;
  }
  function sit(t, dt) {
    if (asked()) { me.wait = (me.wait || 0) + dt; if (me.wait > 0.35) { lift(); return; } } else me.wait = 0;
    var on = me.on, cell, u, tilt = 0.5 * Math.sin(t * 0.9) + 0.3 * Math.sin(t * 2.3), y = me.y, up = 0;
    me.since += dt; me.until -= dt; me.blink -= dt; me.high = Math.max(0, me.high - dt * 5);
    me.dv += (-250 * me.dip - 16 * me.dv) * dt; me.dip += me.dv * dt;
    // It lands facing the way it flew. A moment later it hops round to face the page.
    if (me.t > 0.5 && !on.post && me.face !== (on.right ? 1 : -1)) { me.face = on.right ? 1 : -1; me.hop = 0; }
    if (me.hop < 1) { me.hop = Math.min(1, me.hop + dt * 4.6); up = Math.sin(me.hop * Math.PI) * 11; if (me.hop === 1) { shake(on, 5); nod(1.4); } }
    if (me.until < 0) {
      u = Math.random();
      if (me.idle === 'look' && u < 0.22) mind('cock', 0.8 + Math.random());
      else if (me.idle === 'look' && u < 0.32) { mind('fluff', 0.62); shake(on, 3); }
      else { mind('look', 0.9 + Math.random() * 2.6); me.want = Math.random() < 0.4 ? 3 + Math.random() * 3 : Math.random() * 2; if (Math.random() < 0.3) nod(1.3); }
    }
    if (me.idle === 'cock') cell = COCK + clamp(Math.floor(Math.min(me.since, me.until + 0.1) / 0.05), 0, 2);
    else if (me.idle === 'fluff') { u = Math.floor(me.since / 0.062); cell = FLUFF + [0, 1, 2, 1, 2, 1, 2, 1, 0, 0][clamp(u, 0, 9)]; tilt += (u % 2 ? 1.6 : -1.6) * (u > 0 && u < 8 ? 1 : 0); }
    else { me.head += clamp(me.want - me.head, -dt * 26, dt * 26); cell = LOOK + clamp(Math.round(me.head), 0, 7); }
    if (me.blink < 0) { if (cell < 2) cell = BLINK; if (me.blink < -0.11) me.blink = 1.8 + Math.random() * 3.4; }
    if (!on.post) y += Math.sin(on.bend * Math.PI / 180) * STAND * on.s;
    pose(cell, me.x, y - up, me.face * (tilt - me.dip * 62), 1 + 0.008 * Math.sin(t * 5.2) - me.dip * 0.34);
  }

  // Up off the branch, into the room.
  function lift() {
    var y = me.y - scrollY;
    if (me.on) shake(me.on, 11, true);
    me.wait = 0;
    me.y = clamp(y, -110, view.h + 110); me.vx = (me.x < view.w / 2 ? 1 : -1) * 190; me.vy = -260; me.on = null; mode('fly');
  }
  // Where it wants to be in the air: a little above the middle of the screen, swinging from branch to branch across the page.
  function cruise(t) {
    var y = scrollY + view.h * 0.44, i = 0;
    while (i < spots.length - 2 && spots[i + 1].y < y) i++;
    var a = spots[i], b = spots[i + 1] || a, u = clamp((y - a.y) / Math.max(1, b.y - a.y), 0, 1);
    return { x: lerp(a.x, b.x, smooth(u)) + Math.sin(t * 1.7) * 26, y: view.h * 0.4 + Math.sin(t * 2.9) * 16 };
  }
  // The best place to sit now, in the part of the screen you look at. The open window and the letter box come first.
  function choose() {
    var best = asked(), low = 1e9;
    // On a low screen there may be nothing in sight at the end of the page. Then it goes to the nearest place, even if that is just off the screen.
    // It only sits in front of the name or the CV when there is no other place in sight.
    [[0.15, 0.86, 0], [0.03, 0.97, 0], [0.03, 0.97, 1], [-9, 9, 1]].forEach(function (band) {
      if (best) return;
      spots.forEach(function (p) {
        var y = p.y - scrollY, cost = Math.abs(y - view.h * 0.46) + Math.abs(p.x - me.x) * 0.12 - (p.post ? 2000 : 0);
        if (y > view.h * band[0] && y < view.h * band[1] && cost < low && !(p.post && !post.ready()) && (band[2] || !covers(p)) && (p.post || p.seen > 0.5 || band[0] < 0)) { low = cost; best = p; }
      });
    });
    return best;
  }
  function land(on) {
    var x = me.x, y = me.y + scrollY, away = Math.hypot(on.x - x, on.y - y), T = clamp(away / 640, 0.6, 1.35), from = on.post || on.sill ? 1 : x > on.x ? 1 : -1;
    me.on = on; me.at = scrollY; me.long = T; me.grow = [me.big, on.sill ? on.size / me.size : 1];
    // It keeps its speed at first, and comes down onto the branch from above. It reaches the letter box and the sill from the right, as it looks left there.
    me.path = [{ x: x, y: y }, { x: x + clamp(me.vx * T / 3, -260, 260), y: y + clamp(me.vy * T / 3, -200, 200) }, { x: on.x + from * 92, y: on.y - 88 }, { x: on.x, y: on.y }];
    mode('land');
  }
  function face(vx) { if (vx < -50) me.face = 1; else if (vx > 50) me.face = -1; }
  function steer(vx, vy, dt) {
    var down = Math.atan2(vy, Math.abs(vx) + 260) * 180 / Math.PI;
    me.tilt = lerp(me.tilt, -me.face * clamp(down * 0.62, -24, 30), 1 - Math.exp(-dt * 7));
  }
  function fly(t, dt) {
    var to = cruise(t), ax = (to.x - me.x) * 9 - me.vx * 4.6, ay = (to.y - me.y) * 12 - me.vy * 5.4, fast;
    me.vx = clamp(me.vx + ax * dt, -950, 950); me.vy = clamp(me.vy + ay * dt, -900, 900);
    me.x += me.vx * dt; me.y += me.vy * dt;
    me.high = Math.min(1, me.high + dt * 2.4);
    me.big = lerp(me.big, 1, 1 - Math.exp(-dt * 4));
    face(me.vx); steer(me.vx, me.vy + clamp(pace, -1500, 1500) * 0.7, dt);
    // Going down fast, it holds its wings out for a moment now and then.
    fast = pace > 700; me.glide -= dt;
    if (fast && me.glide < -0.5) me.glide = 0.2 + Math.random() * 0.25;
    pose(me.glide > 0 && fast ? FLY + 2 : wings(dt, FLY, me.t < 0.35 ? 92 : 66), me.x, me.y, me.tilt);
    if (t - stopped > 0.15 && me.t > 0.4) { var on = choose(); if (on) land(on); }
  }
  function down(t, dt) {
    var u = clamp(me.t / me.long, 0, 1), e = 1 - Math.pow(1 - u, 1.75), m = 1 - e, p = me.path, ox = me.x, oy = me.y;
    me.x = m * m * m * p[0].x + 3 * m * m * e * p[1].x + 3 * m * e * e * p[2].x + e * e * e * p[3].x;
    me.y = m * m * m * p[0].y + 3 * m * m * e * p[1].y + 3 * m * e * e * p[2].y + e * e * e * p[3].y;
    if (u > 0.03 && dt) { me.vx = (me.x - ox) / dt; me.vy = (me.y - oy) / dt; if (u < 0.8) face(me.vx); }
    if ((me.on.post || me.on.sill) && u > 0.6) me.face = 1;
    me.big = lerp(me.grow[0], me.grow[1], smooth(u));
    me.high = lerp(me.high, 1 - smooth((u - 0.35) / 0.65), 1 - Math.exp(-dt * 12));
    if (u < 0.66) steer(me.vx, me.vy, dt); else me.tilt = lerp(me.tilt, 0, 1 - Math.exp(-dt * 14));
    pose(u < 0.66 ? wings(dt, FLY, 66) : wings(dt, STEEP, 78), me.x, me.y, me.tilt);
    if (Math.abs(scrollY - me.at) > 70) { me.y -= scrollY; me.on = null; mode('fly'); return; }
    if (u < 1) return;
    if (me.on.post) { mode('post'); post.take(); return; }
    if (me.on.sill) { if (sill.take()) mode('sill'); else { me.y -= scrollY; me.on = null; mode('fly'); } return; }
    me.vx = me.vy = me.tilt = 0; me.at = scrollY; me.hop = 1; me.want = me.head = 1; mode('sit'); mind('look', 1.2); nod(2.6); shake(me.on, 18, true);
  }

  // ---------- Every frame, for as long as the bird is here and not on the sill or the letter box
  var last = 0, running = false, stopped = 0, pace = 0, was = 0;
  function tick(ms) {
    var t = ms / 1000, dt = Math.min(0.05, t - last);
    last = t;
    if (me.mode === 'off') { running = false; return; }
    sway(dt);
    if ((me.mode === 'post' || me.mode === 'sill') && trees.every(function (n) { return !n.bend && !n.speed; })) { running = false; return; }
    requestAnimationFrame(tick);
    pace = lerp(pace, dt ? (scrollY - was) / dt : 0, 0.2); was = scrollY;
    me.t += dt; me.turn += clamp(me.face - me.turn, -dt * 13, dt * 13);
    if (me.mode === 'sit') {
      var y = me.y - scrollY;
      if (Math.abs(scrollY - me.at) > 130 || y < 0 || y > view.h * 0.97 || (covers(me.on) && t - stopped > 0.3 && choose() !== me.on)) lift(); else sit(t, dt);
    }
    if (me.mode === 'fly') fly(t, dt); else if (me.mode === 'land') down(t, dt);
  }
  function run() { if (!running) { running = true; last = performance.now() / 1000; was = scrollY; requestAnimationFrame(tick); } }

  addEventListener('scroll', function () {
    stopped = performance.now() / 1000;
    dim();
    if (!later) leave();
  }, { passive: true });
  // You go on: it leaves the sill or the letter box and comes along again. If it is still busy there, it follows when that is done.
  var later = 0;
  function leave() {
    later = 0;
    var there = me.mode === 'post' ? post : me.mode === 'sill' ? sill : null, y, p;
    if (!there) return;
    y = there === post ? post.perch().y : sill.seat().y;
    if (page.classList.contains('blr-zoom') || (there === post ? y < view.h * 0.84 && y > -20 : y < view.h * 0.9 && y > view.h * 0.1)) return;
    p = there.give();
    if (!p) { later = setTimeout(leave, 500); return; }
    me.big = p.size ? p.size / me.size : 1; me.x = p.x; me.y = clamp(p.y, -110, view.h + 110); me.vx = -120; me.vy = -240; me.face = me.turn = 1; me.tilt = 0; me.high = 0; me.on = null; mode('fly'); run();
  }
  addEventListener('pointermove', function (e) {
    if (me.mode !== 'sit' || me.idle === 'fluff' || e.pointerType === 'touch') return;
    var to = clamp(2.6 + me.face * (e.clientX - me.x) / 110, 0, 7);
    if (Math.abs(to - me.want) > 1.3) me.want = to;
  }, { passive: true });

  function arrive() {
    var on = choose() || trees[0];
    me.x = view.w + 90; me.y = Math.max(60, on.y - scrollY - 330); me.vx = -300; me.vy = 60; me.high = 1; me.face = me.turn = me.big = 1;
    land(on); run();
  }
  function start() {
    plan();
    if (reduce || me.mode !== 'off') return;
    // The window was made wider while the bird is at the letter box: then it goes on from there.
    if (!post.ready()) { mode('post'); leave(); return; }
    if (sill && sill.busy()) { mode('sill'); leave(); return; }
    var pic = new Image(), first;
    pic.src = '/assets/letter/bird.webp';
    me.mode = 'wait';
    (pic.decode ? pic.decode() : Promise.resolve()).then(function () {
      if (me.mode !== 'wait') return;
      if (sill && sill.busy()) { mode('sill'); return; } // The window was opened while the picture was loading.
      bird.style.width = bird.style.height = me.size + 'px';
      // After the opening flight it comes in from the right. Otherwise it is already sitting there.
      first = choose() || trees[0];
      if (arriving || first.post || first.sill) { arrive(); return; }
      me.x = first.x; me.y = first.y; me.on = first; me.at = scrollY; me.high = 0; me.hop = 1; me.face = me.turn = first.right ? 1 : -1; mode('sit');
      run();
    }, function () { me.mode = 'off'; post.come(); });
  }
  function stop() { if (me.mode !== 'off') { var here = me.mode === 'post'; me.on = null; mode('off'); if (!here) post.come(); } }
  // Whether the bird is somewhere along the page, so the letter box should wait for it.
  window.BLR_TRIP = {
    out: function () { return me.mode !== 'off' && me.mode !== 'post'; },
    // For the window. Whether this bird comes to the sill, that the window is closing before it got there, and that it has fled over the trees.
    visit: function () { return (me.mode === 'sit' || me.mode === 'fly' || me.mode === 'land') && (page.classList.contains('blr-zoom') || !!asked()); },
    shoo: function () { if (me.mode === 'land' && me.on.sill) { me.y -= scrollY; me.on = null; mode('fly'); } },
    back: function () { setTimeout(function () { if (me.mode === 'sill' && !sill.busy()) arrive(); }, 900); }
  };

  var arriving = page.classList.contains('blr-intro');
  function begin() { if (wide.matches) start(); else stop(); }
  if (!arriving) begin();
  else {
    if (wide.matches && !reduce) me.mode = 'soon';
    new MutationObserver(function (m, watch) { if (page.classList.contains('blr-intro')) return; watch.disconnect(); if (me.mode === 'soon') me.mode = 'off'; begin(); }).observe(page, { attributes: true, attributeFilter: ['class'] });
  }
  wide.addEventListener('change', begin);
  new ResizeObserver(function () { if (!page.classList.contains('blr-zoom')) plan(); }).observe(document.getElementById('main') || document.body);
  addEventListener('resize', plan);
});
