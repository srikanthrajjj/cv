// Rio (orange) and Koko (white), Srikanth's own cats, on the line above the last row of the home page. They have the whole width of it, a ball of wool and a felt mouse. They creep up on
// each other, box, chase the ball from one side to the other, carry the mouse about, and sit, wash and stretch in between.
// The parakeet lands on the floor near them when a visitor comes to the letter (letter.js). They stalk it, it gets away twice, and then it sits on
// the letter box until the letter is posted. While somebody writes they sit still. Touch one and it jumps and bolts.
// The first time they are seen a small bubble says who they are.
// Pictures: assets/trip/cat-ginger.avif, cat-white.avif, wool.webp and mouse.webp. cats.json says which picture is where, for every movement how far
// the cat has come at each picture, so that a paw on the ground stays where it is, and where its mouth is, so that it can carry the mouse.
document.addEventListener('DOMContentLoaded', function () {
  var trip = window.BLR_TRIP, wide = window.matchMedia('(min-width: 1360px)'), form = document.querySelector('.post__letter'), foot = document.querySelector('.foot'), box = document.querySelector('.post__box');
  if (!trip || !trip.bush || !foot || !box || !window.IntersectionObserver || !window.fetch) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // All distances are in centimetres from the right side of the bush, and x is the spot on the floor under the middle of the cat.
  // How far apart they box, how much floor and wall a picture needs around that spot, and where one goes to hide behind the bush.
  var APART = 33, SIDE = 44, UP = 53, DOWN = 5, HIDE = -21, NEAR = 50, REACH = 22;
  var unit = 3, dots = 1, left = 0, wide_ = 400, under = 250, back_ = null, home = null, cats = [], data = null, turns = 0, round = 0, shown = false, loop = 0, last = 0, ready = false, busy = false;

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function side(a, b) { return b < a ? -1 : 1; }
  // Such a big picture is unpacked once, beside the page, and kept like that. As an ordinary image the browser would unpack it again for the first drawing,
  // and hand all of it to the graphics card, with everything standing still. For the same reason the cats are drawn without the card (willReadFrequently).
  function unpack(src) {
    function plain() { var i = new Image(); i.src = src; return i.decode().then(function () { return i; }); }
    return window.createImageBitmap ? fetch(src).then(function (r) { return r.blob(); }).then(function (b) { return createImageBitmap(b); }).catch(plain) : plain();
  }
  // name: its pictures, called: its name.
  function cat(name, called, x, face) {
    var c = { called: called, el: document.createElement('canvas'), sheet: null, x: x, face: face, come: 0, pose: 'stand', plan: [], todo: [], now: null, t: 0, met: 0, frame: -1, dirty: true, has: null, deep: null, say: null, text: '', high: 0, near: false };
    c.el.className = 'cat'; c.pen = c.el.getContext('2d', { willReadFrequently: true }); c.ready = unpack('/assets/trip/cat-' + name + '.avif').then(function (pic) { c.sheet = pic; });
    cats.push(c);
    return c;
  }
  // How far above the line they stand. Behind the bush the floor is further away, and so a little higher up on the wall.
  function rise(x) { var k = Math.max(0, Math.min(1, (38 - x) / 34, (x + 86) / 34)); return 1.1 + 2 * k * k * (3 - 2 * k); }
  function other(c) { return cats[cats[0] === c ? 1 : 0]; }
  function writing() { return !!form && form.contains(document.activeElement); }
  // The last spot on the right where all of a cat is still on the page.
  function end() { return wide_ - 42; }

  // ---------- Playing one movement. Backwards (back) is the same thing undone: a cat that sat down gets up again.
  // The last picture of a movement is the first one of the next, so it is not shown twice.
  function draw(c, clip, i) {
    var k = clip.pic[i], p = data.pics[k], s = unit * dots / data.px;
    if (k === c.frame && c.face === c.drawn && !c.dirty) return;
    c.frame = k; c.drawn = c.face; c.dirty = false;
    c.pen.setTransform(1, 0, 0, 1, 0, 0); c.pen.clearRect(0, 0, c.el.width, c.el.height);
    c.pen.setTransform(c.face * s, 0, 0, s, SIDE * unit * dots, UP * unit * dots);
    c.pen.drawImage(c.sheet, p[0], p[1], p[2], p[3], p[4], p[5], p[2], p[3]);
  }
  function show(c) {
    var m = c.now, clip = data.clips[m ? m.clip : 'sit'], n = clip.pic.length, i = m ? Math.min(n - 1, Math.floor(c.t * clip.fps * m.rate)) : n - 1, come = 0, deep;
    if (m && m.back) i = n - 1 - i;
    if (m && clip.dx) come = (m.back ? (clip.go - clip.dx[i]) * m.back : clip.dx[i]) * m.k;
    c.come = c.face * come;
    draw(c, clip, i);
    // By the bush it goes behind it, and everywhere else in front of what stands along the wall.
    deep = c.x + c.come < 88;
    if (deep !== c.deep) { c.deep = deep; (deep ? back_ : home).prepend(c.el); }
    if (c.say) bubble(c);
    c.el.style.transform = 'translate(' + (left + (c.x + c.come - SIDE) * unit).toFixed(1) + 'px,' + (-rise(c.x + c.come) * unit).toFixed(1) + 'px)';
  }
  function lasts(m) { var clip = data.clips[m.clip]; return (clip.pic.length - (clip.loop ? 0 : 1)) / clip.fps / m.rate; }
  function done(c, m) {
    c.x += c.face * data.clips[m.clip].go * m.k * (m.back || 1);
    if (m.flip) c.face = -c.face;
    if (m.pose) c.pose = m.pose;
  }
  // back is 1 if it moves the way it looks all the same, and -1 if it really goes backwards. at, act: what happens so many seconds in.
  function step(clip, pose, o) { o = o || {}; return { clip: clip, pose: pose, k: o.k || 1, rate: o.rate || 1, back: o.back || 0, flip: o.flip || 0, wait: o.wait || 0, some: o.some || 0, at: o.at || 0, act: o.act || null }; }
  function many(n, clip, pose, o) { var a = []; while (n-- > 0) a.push(step(clip, pose, o)); return a; }

  // How it gets on its four feet again from whatever it is doing.
  function stand(c, quick) {
    var how = { sit: ['sit', -1, 1.3], crouch: ['duck', -1, 1.3], rear: ['down', 0, 1], back: ['over', 0, 1], walk: ['stop', 0, 1], run: ['brake', 0, 1] }[c.pose];
    return how ? [step(how[0], 'stand', { back: how[1], rate: how[2] * (quick || 1) })] : [];
  }
  function turn(rate) { return [step('turn', 'stand', { flip: 1, rate: rate }), step('turn', 'stand', { back: 1, rate: rate })]; }
  // So many whole strides, and each a little longer or shorter, that it ends up in the right place.
  function strides(d, ends, stride, half) {
    var best = null, n, k;
    for (n = 0; n < 40; n += half ? 0.5 : 1) { k = d / (ends + n * stride); if (!best || Math.abs(Math.log(k)) < Math.abs(Math.log(best.k))) best = { n: n, k: k }; }
    return best;
  }

  // ---------- The two toys. The ball rolls until it has lost its speed, and turns back at either end. The mouse slides, hops and gets carried.
  var wool = { x: 170, v: 0, turn: 0, r: 4.1, el: null, yarn: [] }, mouse = { x: 300, y: 0, v: 0, up: 0, face: -1, swing: 0, spin: 0, by: null, el: null }, DRAG = 78, YARN = 15;
  function edges() { return [34, wide_ - 9]; }
  function toy(o, src, w, h) {
    o.pic = new Image(); o.pic.src = src; o.w = w; o.h = h; o.el = document.createElement('canvas'); o.el.className = 'toy'; o.pen = o.el.getContext('2d'); home.appendChild(o.el);
    return o.pic.decode();
  }
  // Where the ball will come to rest if it goes off at this speed.
  function rests(x, v) {
    var e = edges(), t = x + v * Math.abs(v) / (2 * DRAG), n = 0;
    while ((t < e[0] || t > e[1]) && n++ < 9) t = t < e[0] ? 2 * e[0] - t : 2 * e[1] - t;
    return t;
  }
  function hitWool(c, speed) { wool.v = c.face * speed; run(); }
  function roll(dt) {
    var e = edges(), was = wool.x, i, d, gap = 2.1, p;
    if (wool.v) {
      wool.v = Math.abs(wool.v) < DRAG * dt ? 0 : wool.v - side(0, wool.v) * DRAG * dt; wool.x += wool.v * dt;
      if (wool.x < e[0]) { wool.x = 2 * e[0] - wool.x; wool.v = -wool.v; } else if (wool.x > e[1]) { wool.x = 2 * e[1] - wool.x; wool.v = -wool.v; }
      wool.turn += (wool.x - was) / wool.r;
    } else if (!wool.dirty) return;
    wool.dirty = false;
    // The loose end of the wool lies on the floor behind it. Each bit follows the one before, and where it is not pulled tight it curls.
    p = wool.yarn; if (!p.length) for (i = 0; i < YARN; i++) p.push(wool.x - 1 - i * 1.5);
    p[0] = wool.x - 1;
    for (i = 1; i < YARN; i++) { d = p[i] - p[i - 1]; if (Math.abs(d) > gap) p[i] = p[i - 1] + side(0, d) * gap; }
    var s = unit * dots, c = wool.pen, w = wool.w, at, q, u;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, wool.el.width, wool.el.height); c.setTransform(s, 0, 0, s, w / 2 * s, (wool.h - 2) * s);
    c.fillStyle = 'rgba(48,30,12,.26)'; c.beginPath(); c.ellipse(0.4, 0.1, 3.4, 0.75, 0, 0, 7); c.fill();
    c.strokeStyle = '#4d86b6'; c.lineWidth = 0.42; c.lineJoin = c.lineCap = 'round'; c.beginPath();
    for (i = 0; i < YARN; i++) {
      u = i ? Math.sqrt(Math.max(0, 1 - Math.pow((p[i] - p[i - 1]) / gap, 2))) : 0; q = p[i] - wool.x; at = -0.35 + (0.35 + 1.3 * u) * Math.sin(i * 1.9 + 0.6);
      if (i) c.quadraticCurveTo(q + 0.7 * u * Math.cos(i * 1.9), at - 0.3, q, at); else c.moveTo(q, -0.5);
    }
    c.stroke();
    c.save(); c.translate(0, -wool.r + 0.25); c.save(); c.rotate(wool.turn); c.drawImage(wool.pic, -5, -5, 10, 10); c.restore();
    // The light stays where it is while the ball turns.
    c.globalCompositeOperation = 'source-atop'; u = c.createRadialGradient(-1.6, -1.9, 0.4, -0.4, -0.4, 5); u.addColorStop(0, 'rgba(255,250,235,.34)'); u.addColorStop(0.42, 'rgba(255,250,235,0)'); u.addColorStop(0.62, 'rgba(20,34,58,.08)'); u.addColorStop(1, 'rgba(16,26,48,.62)');
    c.fillStyle = u; c.beginPath(); c.arc(0, 0, wool.r + 0.3, 0, 7); c.fill(); c.restore();
    wool.el.style.transform = 'translate(' + (left + (wool.x - w / 2) * unit).toFixed(1) + 'px,' + (-0.7 * unit).toFixed(1) + 'px)';
  }
  // Where the mouth of a cat is now.
  function mouth(c) { var q = data.mouth[c.frame] || [20, 20]; return { x: c.x + c.come + c.face * q[0], y: q[1] + rise(c.x + c.come) - 1.1 }; }
  function drop(c) { if (c.has) { c.has.by = null; c.has.v = c.face * 8; c.has.up = 0; c.has = null; } }
  function mice(dt) {
    var c = mouse.by, m, was = mouse.x, e = edges(), hang = 0, s = unit * dots, p = mouse.pen;
    if (c) {
      // Held by the scruff. It swings a little with every step.
      m = mouth(c); mouse.x = m.x + c.face * 0.6; mouse.y = Math.max(0, m.y - 4.2); mouse.face = c.face; hang = 0.5 * Math.min(1, mouse.y / 6);
      mouse.spin += ((hang - mouse.swing) * 130 - mouse.spin * 9 - ((mouse.x - was) / Math.max(dt, 0.004) - (mouse.speed || 0)) * mouse.face * 0.12) * dt; mouse.speed = (mouse.x - was) / Math.max(dt, 0.004);
      mouse.swing = clamp(mouse.swing + mouse.spin * dt, -0.5, 1.3);
    } else if (mouse.v || mouse.up || mouse.y || mouse.swing) {
      mouse.up -= 900 * dt; mouse.y += mouse.up * dt; mouse.speed = 0;
      if (mouse.y <= 0) { mouse.y = 0; mouse.up = mouse.up < -60 ? -mouse.up * 0.32 : 0; mouse.v = Math.abs(mouse.v) < 210 * dt ? 0 : mouse.v - side(0, mouse.v) * 210 * dt; mouse.swing *= 0.6; if (Math.abs(mouse.swing) < 0.02) mouse.swing = 0; }
      mouse.x += mouse.v * dt;
      if (mouse.x < e[0] || mouse.x > e[1]) { mouse.x = clamp(mouse.x, e[0], e[1]); mouse.v = -mouse.v * 0.5; }
    } else if (!mouse.dirty) return;
    mouse.dirty = false;
    p.setTransform(1, 0, 0, 1, 0, 0); p.clearRect(0, 0, mouse.el.width, mouse.el.height); p.setTransform(s, 0, 0, s, mouse.w / 2 * s, (mouse.h - 6) * s);
    if (mouse.y < 6) { p.fillStyle = 'rgba(48,30,12,' + (0.26 * (1 - mouse.y / 6)).toFixed(3) + ')'; p.beginPath(); p.ellipse(0, mouse.y + 0.1, 4.6, 0.7, 0, 0, 7); p.fill(); }
    // Its picture is 18 across, and its middle is 11.67 from the left and 6 from the top.
    p.scale(mouse.face, 1); p.translate(0, -4); p.rotate(mouse.swing); p.translate(0, 4); p.drawImage(mouse.pic, -11.67, -6, 18, 7);
    mouse.el.style.transform = 'translate(' + (left + (mouse.x - mouse.w / 2) * unit).toFixed(1) + 'px,' + ((-0.9 - mouse.y + 6 - 2) * unit).toFixed(1) + 'px)';
  }

  // ---------- Who they are. hello: 0 not said yet, 1 a bubble beside the two of them says it, 2 said.
  // Point at one of them and its name comes up over it.
  var hello = 0, told = 0, note = null;
  function introduce(dt) {
    if (hello > 1) return;
    // Somebody writes, so it can wait.
    if (busy) { hello = 0; tell(); return; }
    if (!hello) { if (cats.some(function (c) { return c.pose !== 'sit'; }) || home.getBoundingClientRect().top > innerHeight - 4) return; hello = 1; told = 0; tell(); }
    told += dt;
    if (told > 6) { hello = 2; tell(); }
  }
  // It has its own place on the wall, clear of both of them, and its arrow points their way.
  function tell() {
    note.classList.toggle('is-on', hello === 1);
    if (hello === 1) note.style.transform = 'translate(' + (left + (Math.max(cats[0].x, cats[1].x) + 27) * unit).toFixed(1) + 'px,' + (-17 * unit).toFixed(1) + 'px)';
  }
  // The bubble stays over its head, and inside the page. Other words come in once the old ones have gone.
  function bubble(c) {
    var text = c.near ? c.called : '', top = Math.max(17, -data.pics[c.frame][5] / data.px + rise(c.x + c.come)), half = c.half || 0, x, to;
    // Its head is in front of its middle.
    c.lean = c.lean === undefined ? c.face * 7 : c.lean + (c.face * 7 - c.lean) * 0.1; x = left + (c.x + c.come + c.lean) * unit;
    c.high = c.high ? c.high + (top - c.high) * 0.12 : top;
    if (text !== c.text) {
      c.text = text; c.say.classList.remove('is-on'); clearTimeout(c.later);
      if (text) c.later = setTimeout(function () { c.say.firstChild.textContent = text; c.half = c.say.firstChild.offsetWidth / 2; c.say.classList.add('is-on'); bubble(c); }, c.half && !reduce ? 200 : 0);
    }
    to = clamp(x, half + 14, left + wide_ * unit - half - 14);
    c.say.style.transform = 'translate(' + to.toFixed(1) + 'px,' + (-c.high * unit).toFixed(1) + 'px)';
    c.say.style.setProperty('--at', clamp(x - to, 16 - half, half - 16).toFixed(1) + 'px');
  }

  // ---------- What they can be told to do. Each gives back a row of movements.
  var acts = {
    walk: function (c, x, rate) {
      var up = stand(c), d = Math.abs(x - c.x), g = data.clips, s, o;
      if (d < 7) return up;
      if (side(c.x, x) !== c.face) up = up.concat(turn(1.15));
      s = strides(d, g.start.go + g.stop.go, g.walk.go, true); o = { k: s.k, rate: rate || (d > 150 ? 1.25 : 1) };
      up.push(step('start', 'walk', o));
      up = up.concat(many(Math.floor(s.n), 'walk', 'walk', o));
      if (s.n % 1) { var half = step('walk', 'walk', o); half.half = 1; up.push(half, step('stop2', 'stand', o)); }
      else up.push(step('stop', 'stand', o));
      return up;
    },
    // Runs to x. With over, it first runs that far out, throws itself round, and comes back.
    run: function (c, x, over) {
      var up = stand(c, 1.5), g = data.clips, to = over === undefined ? x : over, s;
      if (Math.abs(to - c.x) < 14) return up;
      if (side(c.x, to) !== c.face) up = up.concat(turn(1.9));
      if (over !== undefined) {
        s = strides(Math.abs(to - c.x), g.dash.go + g.skid.go, g.run.go);
        up.push(step('dash', 'run', { k: s.k })); up = up.concat(many(s.n, 'run', 'run', { k: s.k })); up.push(step('skid', 'run', { k: s.k, flip: 1 }));
        s = strides(Math.abs(x - over), g.brake.go + g.skid.go, g.run.go); up.push(step('skid', 'run', { k: s.k, back: 1 }));
      } else { s = strides(Math.abs(x - c.x), g.dash.go + g.brake.go, g.run.go); up.push(step('dash', 'run', { k: s.k })); }
      up = up.concat(many(s.n, 'run', 'run', { k: s.k })); up.push(step('brake', 'stand', { k: s.k }));
      return up;
    },
    // Creeps up on x from where it is: down on its belly, and a few slow steps, until one jump takes it to near.
    creep: function (c, x, near) {
      var g = data.clips, d = Math.abs(x - c.x) - (near || APART) - g.pounce.go, up = stand(c), s;
      if (side(c.x, x) !== c.face) up = up.concat(turn(1));
      if (d < 9) return up.concat(step('duck', 'crouch'));
      s = strides(d, g.duck.go + g.creep1.go + g.creep2.go, g.creep.go);
      return up.concat(step('duck', 'crouch', { k: s.k }), step('creep1', 'crouch', { k: s.k }), many(s.n, 'creep', 'crouch', { k: s.k }), step('creep2', 'crouch', { k: s.k }));
    },
    face: function (c, to) { return c.face === to ? [] : stand(c).concat(turn(1.1)); },
    // Turns to look at the other cat, or at a spot.
    watch: function (c, x) { return acts.face(c, side(c.x, x === undefined ? other(c).x : typeof x === 'function' ? x() : x)); },
    sit: function (c) { return c.pose === 'sit' ? [] : stand(c).concat(step('sit', 'sit')); },
    rest: function (c, n) { return acts.sit(c).concat(many(n || 1, 'rest', 'sit')); },
    stretch: function (c) { return stand(c).concat(step('stretch', 'stand')); },
    // Only a moment of sitting still, in seconds.
    pause: function (c, s) { var m = step('rest', 'sit'); m.some = s; return acts.sit(c).concat(m); },
    wiggle: function (c, rate) { return (c.pose === 'crouch' ? [] : stand(c).concat(step('duck', 'crouch', { rate: 1.4 }))).concat(step('wiggle', 'crouch', { rate: rate || 1 })); },
    pounce: function (c, x, near) { return [step('pounce', 'rear', { k: clamp((Math.abs(x - c.x) - (near || APART)) / data.clips.pounce.go, 0.5, 1.5) })]; },
    rear: function () { return [step('rear', 'rear')]; },
    box: function (c, n) { return many(n, 'box', 'rear'); },
    flop: function () { return [step('flop', 'back')]; },
    kick: function (c, n) { return many(n, 'back', 'back'); },
    up: function (c) { return stand(c); },
    // Startled: up on its feet at once, and into the air. From its back it only rolls over.
    fright: function (c) {
      var up = stand(c);
      up.forEach(function (m) { m.rate = 2.6; });
      return c.pose === 'back' ? up : up.concat(step('fright', 'stand'));
    },
    // Tells the other one that it has got this far.
    mark: function (c, n) { c.met = n; return []; },
    // Goes on with something until the other one has got that far.
    wait: function (c, n, clip) { return other(c).met >= n ? [] : [step(clip, c.pose, { wait: n })]; },

    // Goes after the ball where it will come to rest, and hits it on with a paw. n: how many more times.
    ball: function (c, n) {
      var at = rests(wool.x, wool.v), from = side(at, c.x), spot = at + from * REACH;
      if (spot < 24 || spot > end()) { from = -from; spot = at + from * REACH; }
      c.plan.unshift(['bat', n]);
      return Math.abs(spot - c.x) < 14 ? acts.face(c, -from) : (Math.abs(spot - c.x) > 60 || wool.v ? acts.run(c, spot) : acts.walk(c, spot, 1.2));
    },
    bat: function (c, n) {
      var d = (wool.x - c.x) * c.face, a;
      // Still rolling: it waits for it with its belly on the floor. Somewhere else after all: it goes there.
      if (Math.abs(wool.v) > 12) { c.plan.unshift(['bat', n]); a = c.pose === 'crouch' ? [] : stand(c).concat(step('duck', 'crouch', { rate: 1.5 })); return a.concat(step('wiggle', 'crouch', { rate: 1.6 })); }
      if (d < REACH - 11 || d > REACH + 11) { c.plan.unshift(['ball', n]); return []; }
      if (n > 1) c.plan.unshift(['ball', n - 1]);
      a = c.pose === 'crouch' ? [] : stand(c).concat(step('duck', 'crouch', { rate: 1.5 }));
      return a.concat(step('swat', 'crouch', { at: 0.24, act: function () { hitWool(c, 165 + Math.random() * 75); } }));
    },
    // Runs along with the other one, a little behind the ball.
    along: function (c) { var at = rests(wool.x, wool.v), o = other(c), s = side(at, c.x), x = clamp(at + s * 74, NEAR, end()); return Math.abs(x - o.x) < 50 ? [] : acts.run(c, x); },
    // Up to the mouse, and takes it in its mouth.
    fetch: function (c) {
      var s = side(mouse.x, c.x), x = mouse.x + s * 20;
      if (x < 24 || x > end()) { s = -s; x = mouse.x + s * 20; }
      c.plan.unshift(['take']);
      return Math.abs(x - c.x) < 7 ? acts.face(c, -s) : acts.walk(c, x).concat(-s === side(c.x, x) ? [] : turn(1.1));
    },
    take: function (c) { return stand(c).concat(step('pick', 'stand', { at: 0.5, act: function () { if (!mouse.by && Math.abs(mouse.x - c.x) < 34) { mouse.by = c; c.has = mouse; run(); } } })); },
    give: function (c) { return c.has ? stand(c).concat(step('pick', 'stand', { at: 0.5, act: function () { drop(c); } })) : []; },

    // After the parakeet: first slowly and with care, then as fast as it can. Every time it is a moment too late.
    hunt: function (c, slow) {
      if (!bird) return [];
      // Still in the air: down on its belly, until it lands.
      if (bird.air()) { c.plan.unshift(['hunt', slow]); return acts.wiggle(c, 2); }
      if (!bird.down()) return [];
      var x = (bird.x() - left) / unit, s = side(x, c.x), g = data.clips.pounce.go, d = Math.abs(x - c.x), from = x + s * (slow ? Math.min(d, 128) : g + 15), up;
      if (from < 20 || from > end()) { s = -s; from = x + s * (g + 15); }
      up = Math.abs(from - c.x) < 12 ? acts.face(c, -s) : slow ? acts.walk(c, from) : acts.run(c, from);
      c.plan = (slow ? [['creep', x, 15], ['wiggle', 1]] : [['wiggle', 2.4]]).concat([['leap', x]], c.plan);
      return up;
    },
    leap: function (c, x) {
      if (!bird || !bird.down()) return [];
      var m = acts.pounce(c, x, 15)[0];
      m.at = 0.06; m.act = function () { startle(c); };
      return [m];
    }
  };
  ['you', 'look', 'wash'].forEach(function (name) { acts[name] = function (c) { return acts.sit(c).concat(step(name === 'look' ? 'up' : name, 'sit')); }; });

  function next(c) {
    var a, n = 0;
    while (!c.todo.length && c.plan.length && n++ < 30) { a = c.plan.shift(); c.todo = acts[a[0]](c, a[1], a[2]) || []; }
    c.now = c.todo.shift() || null;
    // Nothing left to do: it sits there until the next round.
    if (!c.now && c.pose === 'sit') { c.now = step('rest', 'sit'); c.now.idle = 1; }
    else if (!c.now) { c.now = acts.sit(c)[0]; }
  }
  function move(c, dt) {
    var m, long, tries = 0;
    c.t += dt;
    while (tries++ < 9) {
      if (!c.now) { c.t = 0; next(c); if (!c.now) break; }
      m = c.now; long = m.some || lasts(m) * (m.half ? 0.5 : 1);
      if (m.act && c.t >= m.at / m.rate) { var act = m.act; m.act = null; act(); if (c.now !== m) continue; }
      // A cat that only sits and waits can jump up at any moment.
      if (m.wait && m.clip === 'rest' && other(c).met >= m.wait) { c.t = 0; next(c); continue; }
      if (c.t < long) break;
      c.t -= long;
      if (m.half) { c.x += c.face * data.clips[m.clip].go * m.k * 0.5; c.pose = m.pose; } else done(c, m);
      if (m.wait && other(c).met < m.wait) continue;
      next(c);
    }
    show(c);
  }

  // ---------- What they get up to. a is the one that starts it. Between two games they always have a while to themselves.
  var GAMES = {
    // One of them starts on the ball of wool, the other can only look on for so long.
    wool: function (a, b, n) {
      a.plan = [['watch', at(wool)], ['pause', 0.6], ['ball', 2], ['mark', n], ['ball', 1], ['mark', n + 1], ['along'], ['watch', at(wool)], ['rest', 1], ['wait', n + 2, 'rest'], ['along'], ['wait', n + 3, 'rest'], ['stretch'], ['sit']];
      b.plan = [['watch', at(wool)], ['rest', 1], ['wait', n, 'rest'], ['watch', at(wool)], ['pause', 0.2], ['wait', n + 1, 'rest'], ['ball', 2], ['mark', n + 2], ['ball', 1], ['mark', n + 3], ['sit'], ['you']];
    },
    // The mouse is a present, or so it seems. The other one runs off with it, from one side to the other.
    mouse: function (a, b, n) {
      var far = function () { return b.x < wide_ / 2 ? end() : NEAR; };
      a.plan = [['fetch'], ['bring', b], ['give'], ['mark', n], ['back', 34], ['sit'], ['you'], ['wait', n + 1, 'rest'], ['chase', far], ['mark', n + 2], ['sit'], ['rest', 1], ['wait', n + 3, 'rest']];
      b.plan = [['watch'], ['rest', 1], ['wait', n, 'rest'], ['watch', at(mouse)], ['fetch'], ['mark', n + 1], ['race', far], ['give'], ['mark', n + 3], ['back', 26], ['sit'], ['look'], ['wash']];
    },
    // a creeps up on b. They box, b goes down on its back and kicks, gets away, and they are off along the whole wall.
    spar: function (a, b, n) {
      var s = side(b.x, a.x), spot = b.x, from = clamp(spot + s * 118, NEAR - 20, end()), far = function () { return b.x < wide_ / 2 ? end() : NEAR; };
      if (Math.abs(from - spot) < 84) { s = -s; from = clamp(spot + s * 118, NEAR - 20, end()); }
      a.plan = [['walk', from], ['creep', spot], ['wiggle'], ['mark', n], ['pounce', spot], ['box', 2], ['mark', n + 1], ['box', 1], ['wait', n + 2, 'box'], ['chase', far], ['mark', n + 3], ['wait', n + 4, 'rest'], ['race', far], ['watch'], ['rest', 1], ['you']];
      b.plan = [['face', s], ['rest', 1], ['wait', n, 'rest'], ['pause', 0.1], ['rear'], ['box', 1], ['wait', n + 1, 'box'], ['flop'], ['kick', 2], ['mark', n + 2], ['race', far], ['pause', 0.5], ['mark', n + 4], ['chase', far], ['watch'], ['rest', 1], ['wash']];
    }
  };
  function at(o) { return function () { return o.x; }; }
  // Runs to a place that is only known when it gets there. chase stays behind the other one.
  acts.race = function (c, to) { return acts.run(c, to()); };
  acts.chase = function (c, to) { var x = to(); return [step('duck', 'crouch', { rate: 1.6 })].slice(0, c.pose === 'stand' ? 1 : 0).concat(acts.run(c, x + (x > c.x ? -1 : 1) * 78)); };
  acts.bring = function (c, o) { var s = side(o.x, c.x); return c.has ? acts.walk(c, clamp(o.x + s * 74, 24, end())) : []; };
  // A few steps away, to leave room.
  acts.back = function (c, d) { var x = c.x - c.face * d; return x < 20 || x > end() ? [] : acts.walk(c, x).concat(turn(1.1)); };
  var ORDER = ['wool', 'mouse', 'spar'], DOES = [['wash'], ['look'], ['you'], ['stretch'], ['wash'], ['rest', 2]];
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  // A while of nothing much: one washes, one looks about, one has a stretch and finds itself another place.
  function idle() {
    cats.forEach(function (c, i) { c.plan = [['rest', 1 + i], pick(DOES).slice(), ['rest', 1], i === turns % 2 ? ['stroll'] : ['rest', 2], pick(DOES).slice(), ['rest', 2]]; });
  }
  acts.stroll = function (c) {
    var o = other(c), x = clamp(o.x + side(o.x, c.x) * (110 + Math.random() * 120), NEAR, end());
    return Math.abs(x - c.x) < 40 || Math.abs(x - o.x) < 70 ? [] : acts.walk(c, x).concat(side(c.x, x) === side(x, o.x) ? [] : turn(1.1));
  };
  function play() {
    var a = cats[(turns >> 1) % 2], b = other(a), game = ORDER[(turns >> 1) % 3];
    if (turns++ % 2) idle(); else GAMES[game](a, b, ++round * 10);
  }
  // Forgets what it was going to do, but not halfway through turning round.
  function forget(c) { c.todo = c.now && c.now.flip ? c.todo.slice(0, 1) : []; c.plan = []; if (c.now) { c.now.wait = 0; c.now.act = null; } drop(c); }
  // Somebody starts to write: they finish what they are at and sit down where they are, and only make room if they are on top of each other.
  function settle() {
    var n = ++round * 10;
    if (bird && bird.down()) bird.up();
    cats.forEach(function (c, i) {
      forget(c);
      var o = other(c), near = i && Math.abs(o.x - c.x) < 62;
      c.plan = (near ? [['walk', clamp(o.x + (o.x > wide_ / 2 ? -96 : 96), NEAR, end())]] : c.x > end() + 6 || c.x < 24 ? [['walk', c.x < 24 ? NEAR : end()]] : []).concat([['sit'], ['rest', 1], ['mark', n], ['wait', n, 'rest']]);
    });
  }
  // Touched: up in the air, and away behind the bush or out of the picture, whichever is nearer. The other one looks to see what that was.
  function bolt(c) {
    hello = 2; tell(); c.near = false;
    var o = other(c), n = ++round * 10, hole = c.x < wide_ / 2 ? HIDE : wide_ + 48, seat = hole < 0 ? NEAR + 14 : end();
    // It is running already.
    if (c.now && /^(fright|dash|run|skid|brake)$/.test(c.now.clip)) return;
    // From where it is at this moment, and from what it is doing now.
    c.fled = n; drop(c); c.x += c.come; if (c.now && c.now.clip !== 'sit') c.pose = c.now.pose; c.todo = []; c.now = null; c.t = 0;
    c.plan = [['fright'], ['run', hole], ['face', hole < 0 ? 1 : -1], ['rest', 1], ['walk', seat], ['sit'], ['rest', 2], ['mark', n], ['wait', n, 'rest']];
    forget(o);
    o.plan = (Math.abs(o.x - seat) < 70 ? [['walk', clamp(seat + (hole < 0 ? 100 : -100), NEAR, end())]] : []).concat([['watch', function () { return hole; }], ['rest', 1], ['you'], ['rest', 1], ['mark', n], ['wait', n, 'rest']]);
  }

  // ---------- The parakeet. letter.js draws it. bird is what they know of it: is it down() on the floor or in the air() on its way there, and x() on the screen.
  // hop(x) sends it to another spot, and up() to the box.
  var bird = null, misses = 0;
  // It is off, and the cat has the air. The first time it only goes to the other side, the second time it has had enough.
  function startle(c) {
    var x = (bird.x() - left) / unit, to = x < wide_ / 2 ? wide_ - 96 : 120;
    if (++misses < 3 && !writing()) bird.hop(left + to * unit);
    else bird.up();
    hunting(c);
  }
  function hunting(c) {
    var o = other(c), n = ++round * 10;
    if (misses < 3) {
      // Both of them after it, and the other one is in front now.
      c.plan = [['up'], ['watch', birdAt], ['follow', o], ['wait', n, 'rest']];
      forget(o); o.plan = [['watch', birdAt], ['hunt']];
      return;
    }
    // Up there it is out of reach, so they sit under the box and look at it.
    forget(o); c.plan = [['up'], ['walk', clamp(under - 62, NEAR, end())], ['watch', at({ x: under })], ['look'], ['rest', 1], ['look'], ['mark', n], ['rest', 2], ['you']];
    o.plan = [['pause', 0.5], ['walk', clamp(under + 66, NEAR, end())], ['watch', at({ x: under })], ['look'], ['pause', 1.1], ['look'], ['rest', 1], ['wait', n, 'rest'], ['wash']];
    turns = 0;
  }
  // The nearest one goes after it, and the other one holds still and looks.
  function stalk() {
    var x = birdAt(), two = cats.slice().sort(function (p, q) { return Math.abs(p.x - x) - Math.abs(q.x - x); }), n = ++round * 10;
    forget(two[0]); forget(two[1]);
    two[0].plan = [['watch', birdAt], ['pause', 0.7], ['hunt', true]];
    two[1].plan = [['watch', birdAt], ['rest', 1], ['wait', n + 1, 'rest']];
  }
  function birdAt() { return bird ? (bird.x() - left) / unit : under; }
  acts.follow = function (c) { var x = birdAt(), s = side(x, c.x), to = clamp(x + s * 120, NEAR, end()); return Math.abs(to - c.x) < 20 ? [] : acts.run(c, to); };
  window.BLR_CATS = {
    // Whether they are here and have time for a bird. Not before they have been introduced.
    ready: function () { return !!data && shown && wide.matches && !reduce && !writing() && hello > 1; },
    // Where it should land, on the screen: a jump and a bit away from one of them, and not too close to the ends.
    spot: function () {
      var two = cats.slice().sort(function (a, b) { return a.x - b.x; }), x = clamp((two[1].x + two[0].x) / 2, 120, wide_ - 110), c = Math.abs(two[0].x - x) < Math.abs(two[1].x - x) ? two[0] : two[1];
      if (Math.abs(c.x - x) < 92) x = c.x + (c.x < wide_ / 2 ? 1 : -1) * 128;
      // Not on top of the ball.
      if (Math.abs(wool.x - x) < 26) x = wool.x + side(c.x, x) * 30;
      return { x: left + clamp(x, 100, wide_ - 70) * unit, y: home.getBoundingClientRect().top - 1.2 * unit, size: unit / 3 };
    },
    // One that is running away does that first. The hunt starts when it has calmed down (frame).
    landed: function (b) { if (data) { bird = b; misses = 1; if (!cats.some(function (c) { return c.met < (c.fled || 0); })) stalk(); } },
    // It has gone up to the box by itself, or away.
    gone: function () {
      if (!bird) return;
      bird = null;
      if (!writing()) cats.forEach(function (c, i) { forget(c); c.plan = [['watch', at({ x: under })], ['look'], ['rest', 1 + i]]; });
    }
  };

  function frame(t) {
    var dt = Math.min(0.05, (t - last) / 1000 || 0.016);
    last = t;
    if (writing() !== busy) { busy = !busy; if (busy) settle(); }
    introduce(dt);
    cats.forEach(function (c) { move(c, dt); });
    roll(dt); mice(dt);
    if (!busy && hello > 1 && cats.every(function (c) { return !c.plan.length && !c.todo.length && (!c.now || c.now.idle); })) { if (bird && bird.down()) stalk(); else play(); }
    loop = shown && wide.matches ? requestAnimationFrame(frame) : 0;
  }
  function size(el, w, h, down) {
    el.width = Math.round(w * unit * dots); el.height = Math.round(h * unit * dots);
    el.style.width = w * unit + 'px'; el.style.height = h * unit + 'px'; el.style.bottom = -down * unit + 'px';
  }
  function measure() {
    var bush = trip.bush(), r;
    if (!bush || !home || !data) return;
    unit = 3.3 * bush.k; left = 178 * bush.k; dots = Math.min(2, window.devicePixelRatio || 1); r = box.getBoundingClientRect();
    wide_ = (document.documentElement.clientWidth - left) / unit; under = (r.left + r.width * 0.45 - left) / unit;
    home.style.top = back_.style.top = bush.y + 'px';
    if (!wool.yarn.length) { wool.x = Math.max(150, under - 96); mouse.x = Math.min(under + 88, wide_ - 40); }
    wool.x = clamp(wool.x, 34, wide_ - 9); mouse.x = clamp(mouse.x, 34, wide_ - 9); wool.dirty = mouse.dirty = true;
    size(wool.el, wool.w, wool.h, 2); size(mouse.el, mouse.w, mouse.h, 2);
    cats.forEach(function (c) { if (c.x > end() && !(c.now && c.now.clip !== 'rest')) c.x = end(); size(c.el, SIDE * 2, UP + DOWN, DOWN); c.dirty = true; show(c); });
    roll(0); mice(0); tell();
  }
  // The licence of the cat model asks for a credit wherever the cats are (CC BY 4.0). It stands very small at the very bottom of the wall.
  function credit() {
    var p = document.createElement('p'), work = 'https://sketchfab.com/3d-models/3d-modelling-my-cat-fripouille-0ab14bf98e754f8d90fe1bf1c84ca66c', law = 'https://creativecommons.org/licenses/by/4.0/';
    p.className = 'foot__by';
    p.innerHTML = 'Cats made from <a href="' + work + '" target="_blank" rel="noopener">Fripouille</a> by Guillaume Bolis, <a href="' + law + '" target="_blank" rel="noopener">CC BY 4.0</a>, changed by me';
    foot.appendChild(p);
  }
  function layer(name, into, first) { var d = document.createElement('div'); d.className = name; into[first ? 'prepend' : 'appendChild'](d); return d; }
  function start() {
    var ginger, white;
    if (ready || !wide.matches || !trip.bush()) return;
    ready = true;
    // One layer behind the bush, and one in front of the wall and the letter box.
    back_ = layer('cats cats--back', document.querySelector('.trip-trees'), true); home = layer('cats', document.querySelector('.trip'), true);
    // Both come walking in from the left as soon as the wall is in the picture: Rio out of the bush, and Koko after him.
    ginger = cat('ginger', 'Rio', reduce ? NEAR : HIDE, 1); white = cat('white', 'Koko', reduce ? 128 : -112, 1);
    if (reduce) { ginger.pose = white.pose = 'sit'; white.face = -1; hello = 1; }
    cats.forEach(function (c) { c.say = layer('cats__say', home); c.say.setAttribute('aria-hidden', 'true'); c.say.appendChild(document.createElement('span')); });
    note = layer('cats__say cats__note', home); note.setAttribute('aria-hidden', 'true'); note.innerHTML = '<span>Meet my cats, <i></i>Rio and <i></i>Koko</span>';
    ginger.plan = [['walk', 128], ['watch', NEAR], ['rest', 1], ['look'], ['mark', 1], ['wait', 1, 'rest']];
    white.plan = [['walk', NEAR], ['rest', 1], ['you'], ['mark', 1], ['wait', 1, 'rest']];
    // They come in when their pictures are ready to be drawn.
    Promise.all([fetch('/assets/trip/cats.json').then(function (r) { return r.json(); }), ginger.ready, white.ready, toy(wool, '/assets/trip/wool.webp', 84, 14), toy(mouse, '/assets/trip/mouse.webp', 30, 26)])
      .then(function (r) { data = r[0]; measure(); home.classList.add('is-in'); back_.classList.add('is-in'); foot.classList.add('foot--cats'); credit(); run(); }, function () { home.remove(); back_.remove(); shown = false; });
  }
  function run() { if (shown && !reduce && !loop && data) { measure(); last = performance.now(); loop = requestAnimationFrame(frame); } }

  // The browser can report two moments at once, and only the last one is true now.
  new IntersectionObserver(function (es) { if (es[es.length - 1].isIntersecting) start(); }, { rootMargin: '1400px 0px' }).observe(foot);
  new IntersectionObserver(function (es) { shown = es[es.length - 1].isIntersecting; if (!shown && !reduce && hello < 2) hello = 0; if (!shown) return; start(); measure(); run(); }, { rootMargin: '120px 0px 0px' }).observe(foot);
  addEventListener('resize', function () { setTimeout(function () { measure(); run(); }, 260); });
  // The cat under the hand. y: how far above the line that is.
  function touched(e, y) { return y > -4 && y < 40 * unit ? cats.filter(function (c) { return Math.abs(e.clientX - left - (c.x + c.come) * unit) < 19 * unit; })[0] : null; }
  document.addEventListener('pointermove', function (e) {
    if (!shown || !data || !wide.matches || e.pointerType !== 'mouse') return;
    var hit = touched(e, home.getBoundingClientRect().top - e.clientY);
    cats.forEach(function (c) { var near = c === hit; if (near !== c.near) { c.near = near; bubble(c); } });
  }, { passive: true });
  document.addEventListener('pointerdown', function (e) {
    if (!shown || reduce || !data || !wide.matches || (e.target.closest && e.target.closest('a, button, input, textarea, form'))) return;
    var y = home.getBoundingClientRect().top - e.clientY, hit = touched(e, y);
    if (hit) bolt(hit);
    // The ball can be sent rolling as well.
    else if (Math.abs(e.clientX - left - wool.x * unit) < 9 * unit && y > -4 && y < 14 * unit) { wool.v = (e.clientX - left > wool.x * unit ? -1 : 1) * 190; run(); }
  }, { passive: true });
});
