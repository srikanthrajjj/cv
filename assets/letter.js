// The end of every page: write a letter, put it in the red letter box, and the parakeet pulls it out again and flies up with it, to the window at the top of the page.
// On the home page it lands on the floor near the cats first (cats.js), and stays on the box from the moment they have chased it up there.
// Drag the letter to the box with a mouse, or press Post it. Either way the visitor's own email app opens with the letter in it.
// Without this file the letter is a plain form that opens the same email. Pictures are in assets/letter/.
(function () {
  var stage = document.querySelector('.post__stage');
  if (!stage || !stage.animate) return;
  function el(name) { return stage.querySelector('.post__' + name); }
  var form = el('letter'), sheet = el('sheet'), text = el('text'), box = el('box'), flap = el('flap'), layer = el('layer'), air = el('air'), bird = el('bird'), sent = el('sent'), starts = stage.querySelectorAll('[data-start]');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TO = form.getAttribute('action').slice(7), SUBJECT = form.elements.subject.value;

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
    at = { k: k, left: x + 29 * k, right: x + 291 * k, mouth: { x: x + 160 * k, y: y + 178 * k }, lip: y + 158 * k, perch: { x: x + 160 * k, y: y + 27 * k }, bird: 176 * k, line: text.clientWidth, font: getComputedStyle(text).font };
    bird.style.width = bird.style.height = at.bird + 'px';
  }

  // ---------- The parakeet. bird.webp is 8 across and 6 down, and it always faces left.
  // The rows: turning its head, reading along a line, bending down over an edge, habits, one wing beat, and one steep wing beat for close to the box.
  var LOOK = 0, READ = 8, BEND = 16, COCK = 24, BLINK = 27, BLINK_READ = 28, FLUFF = 29, FLY = 32, STEEP = 40;
  var pic = new Image();
  var me = { state: 'away', t: 0, side: 0, head: 0, want: 0, look: 0, lean: 0, line: 0, mode: 'look', since: 0, until: 0, blink: 2, dip: 0, dv: 0, beat: 0, x: 0, y: 0, tilt: 0, face: 1 }, back = 0, taken = 0, job = false;
  // The point of each row that x, y stands for: its feet, or where its feet would be under its body in the air.
  function anchor(cell) { return cell >= STEEP ? [0.381, 0.673] : cell >= FLY ? [0.335, 0.81] : [0.375, 0.619]; }
  function pose(cell, x, y, size, tilt, squash) {
    var a = anchor(cell);
    me.x = x; me.y = y; me.tilt = tilt || 0; me.cell = cell; me.size = size;
    bird.style.setProperty('--at', cell % 8 / 7 * 100 + '% ' + Math.floor(cell / 8) * 20 + '%');
    bird.style.setProperty('--ground', cell < FLY ? 0.4 : 0);
    bird.style.transform = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px) rotate(' + me.tilt.toFixed(2) + 'deg) scale(' + (size * me.face).toFixed(4) + ',' + (size * (squash || 1)).toFixed(4) + ') translate(' + -a[0] * at.bird + 'px,' + -a[1] * at.bird + 'px)';
  }
  // Where the tip of its beak is, in the air.
  function beak() {
    var a = anchor(me.cell), wave = Math.sin(me.cell % 8 / 8 * 6.2832), s = at.bird * me.size, steep = me.cell >= STEEP, r = me.tilt * Math.PI / 180;
    var x = ((steep ? 0.166 : 0.057) - a[0]) * s * me.face, y = ((steep ? 0.331 + 0.021 * wave : 0.561 + 0.034 * wave) - a[1]) * s;
    return { x: me.x + x * Math.cos(r) - y * Math.sin(r), y: me.y + x * Math.sin(r) + y * Math.cos(r) };
  }
  function wings(dt, row, perSecond) { me.beat = (me.beat + dt * perSecond) % 8; return row + Math.floor(me.beat); }
  function turn(state) { me.state = state; me.t = 0; me.face = me.turning = 1; bird.hidden = state === 'away'; bird.classList.toggle('is-coming', ['in', 'hop', 'carry', 'flee'].indexOf(state) >= 0); }
  // Its shadow on the wall is further away the further it is from the wall. far: from 0 to 1.
  function shadow(far, alpha) {
    ['--sx', '--sy', '--sb'].forEach(function (n, i) { bird.style.setProperty(n, [26, 38, 9][i] * far * at.k * (i || me.face > 0 ? 1 : -1) + 1 + 'px'); });
    bird.style.setProperty('--sa', alpha);
  }
  // It turns round in the air, so its picture is narrow for a moment, but never gone.
  function face(way, dt) { me.turning += clamp(way - me.turning, -dt * 14, dt * 14); me.face = Math.abs(me.turning) < 0.12 ? 0.12 * way : me.turning; }
  // On the home page the bird was on its branch until now (trip.js), so it comes from there. Otherwise it comes from the right, as it is drawn facing left.
  function comeDown() {
    var r = stage.getBoundingClientRect(), from = window.BLR_TRIP && window.BLR_TRIP.leave();
    if (from === true) return; // It is close by, in the bush, and lands here by itself.
    var g = me.goal = ground() || { x: at.perch.x, y: at.perch.y, size: 1 };
    me.fall = { x: Math.min(g.x + 400 * at.k, document.documentElement.clientWidth - r.left - 30), y: Math.min(-r.top - at.bird * 0.6, g.y - 340 * at.k) };
    if (from) me.fall = { x: from.x - r.left, y: from.y - r.top, seat: true };
    me.fall.long = clamp((g.y - me.fall.y) / 430, 1.3, 2.1);
    me.tilt = from ? 0 : -14; turn('in');
  }
  // The roof curves down on both sides.
  function roof(side) { return at.perch.y + 36 * at.k * Math.pow(Math.min(1, Math.abs(side / at.k) / 127), 2.4); }

  // On the roof. A bird holds its head still, then flicks it to the next thing, so nothing here ever starts over halfway.
  function mind(mode, forSeconds) { if (me.mode !== mode) { me.mode = mode; me.since = 0; } me.until = forSeconds; }
  function nod(size) { me.dv += size; }
  function walk(side) {
    side *= at.k;
    if (reduce || Math.abs(side - (me.path ? me.path.to : me.side)) < 5 * at.k) return;
    me.path = { from: me.side, to: side, t: 0, hops: Math.max(1, Math.round(Math.abs(side - me.side) / (15 * at.k))) };
  }
  function sit(t, dt) {
    var cell, tilt = 0.5 * Math.sin(t * 0.9) + 0.3 * Math.sin(t * 2.3), up = 0, w = me.path, u;
    me.since += dt; me.until -= dt; me.blink -= dt;
    me.dv += (-250 * me.dip - 16 * me.dv) * dt; me.dip += me.dv * dt;
    if (w) {
      // Sideways in small hops, as parakeets do.
      w.t += dt; u = Math.min(w.hops, w.t / 0.125);
      me.side = lerp(w.from, w.to, Math.min(1, (Math.floor(u) + smooth(u % 1)) / w.hops));
      up = Math.abs(Math.sin(u * Math.PI)) * 5 * at.k; tilt += Math.sin(u * Math.PI) * 2;
      if (u >= w.hops) { me.side = w.to; me.path = null; }
    }
    if (me.until < 0) {
      // Left alone, it finds something to do.
      u = Math.random();
      if (me.mode === 'look' && u < 0.2) mind('cock', 0.8 + Math.random());
      else if (me.mode === 'look' && u < 0.3) mind('fluff', 0.62);
      else { if (me.mode === 'look' && u > 0.8) walk(-40 + Math.random() * 60); mind('look', 0.9 + Math.random() * 2.6); me.want = Math.random() < 0.4 ? 3 + Math.random() * 3 : Math.random() * 2; }
    }
    me.lean = clamp(me.lean + (me.mode === 'read' ? 11 : -11) * dt, 0, 1);
    if (me.lean > 0) {
      // Reading: its beak follows the writing along the line, and flicks back when the next line starts.
      u = me.mode === 'read' ? 0.4 + caret() * 6.6 : me.line;
      me.line += clamp(u - me.line, -dt * 46, dt * 13);
      cell = me.lean < 1 ? BEND : READ + clamp(Math.round(me.line), 0, 7);
    } else if (me.mode === 'cock') cell = COCK + clamp(Math.floor(Math.min(me.since, me.until + 0.1) / 0.05), 0, 2);
    else if (me.mode === 'fluff') { u = Math.floor(me.since / 0.062); cell = FLUFF + [0, 1, 2, 1, 2, 1, 2, 1, 0, 0][clamp(u, 0, 9)]; tilt += (u % 2 ? 1.6 : -1.6) * (u > 0 && u < 8 ? 1 : 0); }
    else { me.head += clamp(me.want - me.head, -dt * 26, dt * 26); cell = LOOK + clamp(Math.round(me.head), 0, 7); }
    if (me.blink < 0) {
      if (cell < 2) cell = BLINK; else if (cell > READ + 2 && cell < READ + 7) cell = BLINK_READ;
      if (me.blink < -0.11) me.blink = 1.8 + Math.random() * 3.4;
    }
    // Breathing, and a nod that swings down and settles by itself.
    pose(cell, at.perch.x + me.side, roof(me.side) - up, 1, tilt - me.dip * 62, 1 + 0.008 * Math.sin(t * 5.2) - me.dip * 0.34);
  }

  function fly(t, dt) {
    var u, e, x, y, p, q, m;
    me.t += dt;
    if (me.state === 'in') {
      // Down from its branch, or from the top of the screen: a dive with its wings held out, then it brakes and lands.
      var g = me.goal;
      p = me.fall; u = clamp(me.t / p.long, 0, 1); e = 1 - Math.pow(1 - u, 1.6); m = 1 - e; q = (1 - smooth((u - 0.4) / 0.6)) * (p.seat ? smooth(u / 0.28) : 1); me.side = 0;
      x = m * m * m * p.x + 3 * m * m * e * (p.x - 30 * at.k) + 3 * m * e * e * (g.x + 100 * at.k) + e * e * e * g.x;
      y = m * m * m * p.y + 3 * m * m * e * lerp(p.y, g.y, 0.5) + 3 * m * e * e * (g.y - 84 * at.k) + e * e * e * g.y;
      shadow(q, 0.3 * smooth(q * 6));
      pose(u > 0.7 ? wings(dt, STEEP, 76) : u > 0.24 && u < 0.5 ? FLY + 2 : wings(dt, FLY, 64), x, y, lerp(p.seat && u < 0.4 ? 1 : g.size, 1.12, q), lerp(me.tilt, u < 0.6 ? -20 : u < 0.86 ? 6 : 0, 1 - Math.exp(-dt * 7)));
      if (u === 1) { if (g.floor) onFloor(); else landed(); }
    } else if (me.state === 'floor') forage(t, dt);
    else if (me.state === 'hop') cross(t, dt);
    else if (me.state === 'flee') {
      u = clamp(me.t / 0.95, 0, 1); e = Math.pow(u, 1.35); q = me.from;
      pose(wings(dt, u < 0.3 ? STEEP : FLY, 96), q.x - 250 * at.k * e, lerp(q.y, q.top, e), 1 + 0.15 * e, lerp(me.tilt, 15, 1 - Math.exp(-dt * 9)));
      if (u === 1) { dropIt(); turn('away'); back = t + 4; }
    } else if (me.state === 'sit') {
      if (job && me.t > 0.12) { job = false; me.path = null; turn('peek'); nod(2.4); }
      // The cats have come into the picture, and it has not been down there yet.
      else if (me.t > 1.6 && !done && ground()) hop(ground());
      else sit(t, dt);
    } else if (me.state === 'peek') {
      // The thud makes it jump. Then it leans over the edge of the roof to see what came.
      me.dv += (-250 * me.dip - 16 * me.dv) * dt; me.dip += me.dv * dt;
      u = smooth((me.t - 0.1) / 0.17);
      pose(u ? BEND + Math.round(u * 5) : LOOK + 1, at.perch.x + me.side, roof(me.side) - Math.sin(clamp(me.t / 0.12, 0, 1) * Math.PI) * 7 * at.k, 1, -me.dip * 40);
      if (me.t > 0.4) { me.from = { x: me.x, y: me.y }; turn('drop'); sound('wings'); }
    } else if (me.state === 'drop') {
      // Off the roof, round to the right, and down to the end of the letter that sticks out of the box.
      u = clamp(me.t / 0.54, 0, 1); e = smooth(u); m = 1 - e; p = grabPoint(0); q = me.from;
      x = m * m * q.x + 2 * m * e * (at.mouth.x + 172 * at.k) + e * e * p.x; y = m * m * q.y + 2 * m * e * (at.perch.y - 34 * at.k) + e * e * p.y;
      pose(wings(dt, STEEP, 74), x, y, 1, 7 * Math.sin(e * Math.PI));
      if (u === 1) turn('tug');
    } else if (me.state === 'tug') {
      // It takes the letter in its beak and pulls. It slips back twice, then the letter comes free.
      u = me.t; m = 0;
      if (u < 0.08) m = 0;
      else if (u < 0.28) m = 10 * Math.sin((u - 0.08) / 0.2 * Math.PI * 0.72);
      else if (u < 0.5) m = 6 + 10 * Math.sin((u - 0.28) / 0.22 * Math.PI * 0.72);
      else m = 13 + 30 * Math.pow((u - 0.5) / 0.13, 1.8);
      if (u >= 0.08 && !me.tugs) { me.tugs = 1; nudge(1); } else if (u >= 0.3 && me.tugs === 1) { me.tugs = 2; nudge(1.5); }
      p = grabPoint(m * at.k);
      pose(wings(dt, STEEP, 96), p.x, p.y, 1, m * 0.5 + (u > 0.12 && u < 0.5 ? Math.sin(u * 95) * 0.8 : 0));
      if (note) note.out = OUT * at.k + m * at.k;
      if (u >= 0.63) {
        me.tugs = 0; nudge(2.2); sound('paper'); if (note) free();
        lift();
        if (held && taken++ % 2 === 0) sound('chatter');
      }
    } else if (me.state === 'carry') climb(dt);
  }
  function landed() { me.side = 0; turn('sit'); nudge(1.2); nod(2.6); me.want = me.head = 1; mind(job ? 'look' : 'fluff', 0.62); }
  function dropIt() { if (held) held.root.remove(); held = null; }

  // ---------- Up to the window with the letter. It was pulling backwards, so it tumbles back a little when the letter lets go, and feels the weight.
  // Then it works its way up beside the box, leans into a wide turn over the roof, and is gone over the top of the screen, nearer all the time.
  function lift() {
    var r = stage.getBoundingClientRect(), k = at.k, q = { x: me.x, y: me.y }, top = -r.top - at.bird * 1.2 - 130 * k, high = q.y - top;
    var room = clamp(document.documentElement.clientWidth - r.left - at.bird * 0.62 - q.x, 24 * k, 118 * k), mid = { x: q.x + room, y: q.y - high * 0.3 }, end = { x: q.x - Math.min(460 * k, high * 0.62), y: top };
    // Two curves that run into each other where it is furthest to the right.
    me.up = [[q, { x: q.x + room * 0.55, y: q.y + 78 * k }, { x: mid.x, y: mid.y + high * 0.2 }, mid], [mid, { x: mid.x, y: mid.y - high * 0.3 }, { x: lerp(mid.x, end.x, 0.5), y: end.y + high * 0.26 }, end]];
    me.long = clamp(high / 320, 1.9, 2.8); me.path = null; me.was = q;
    turn('carry');
  }
  function climb(dt) {
    var u = clamp(me.t / me.long, 0, 1), e = lerp(u, u * u, 0.4), half = e < 0.42 ? 0 : 1, p = me.up[half], v = half ? (e - 0.42) / 0.58 : e / 0.42, m = 1 - v, x, y, nose;
    x = m * m * m * p[0].x + 3 * m * m * v * p[1].x + 3 * m * v * v * p[2].x + v * v * v * p[3].x; y = m * m * m * p[0].y + 3 * m * m * v * p[1].y + 3 * m * v * v * p[2].y + v * v * v * p[3].y;
    // Every beat lifts it a little, and between two beats the letter pulls it down again.
    y += Math.sin(me.beat / 8 * 6.2832) * 3.4 * at.k * smooth(me.t * 4);
    // Beside the box it nearly stands on its tail and beats hard. In the turn its nose follows the way it goes.
    nose = half ? clamp(Math.atan2(me.was.y - y, Math.max(1, me.was.x - x) + 5) * 57.3 * 0.42, 0, 26) : 6; me.was = { x: x, y: y };
    shadow(smooth(e * 2.4), 0.3 * smooth(e * 8) * (1 - 0.5 * e));
    pose(half && v > 0.16 ? wings(dt, FLY, 78) : wings(dt, STEEP, 92), x, y, lerp(1, 1.3, smooth(e)), lerp(me.tilt, nose, 1 - Math.exp(-dt * 6)));
    if (u === 1) { dropIt(); turn('away'); back = performance.now() / 1000 + 5; }
  }

  // ---------- On the floor, near the cats. It pecks about there and goes on doing so until one of them jumps. Then it is off, a moment before the paws are there.
  var SMALL = 0.66, been = false;
  // Where on the floor it could land, if the cats are here and nobody is busy with a letter. Only once in a visit.
  function ground() {
    var c = window.BLR_CATS, r, p;
    if (!c || been || job || hand || note || typing || document.activeElement === text || !c.ready()) return null;
    p = c.spot(); r = stage.getBoundingClientRect();
    return { x: p.x - r.left, y: p.y - r.top, size: SMALL * p.size, floor: true };
  }
  function onFloor() {
    var first = !been;
    been = true; me.goal.mid = me.goal.x; me.path = null; me.side = 0; me.lean = 0; me.want = me.head = 1; turn('floor'); me.face = me.way = me.goal.face || 1; nod(1.6); mind('look', 0.7);
    if (first) window.BLR_CATS.landed(visitor);
  }
  function forage(t, dt) {
    var g = me.goal, w = me.path, u, cell, up = 0, tilt = 0.5 * Math.sin(t * 0.9);
    // Somebody writes, or holds the letter: it goes up to see.
    if (job || hand || typing || document.activeElement === text || g.moved) { rise(); return; }
    me.since += dt; me.until -= dt; me.blink -= dt;
    me.dv += (-250 * me.dip - 16 * me.dv) * dt; me.dip += me.dv * dt;
    if (w) {
      w.t += dt; u = Math.min(w.hops, w.t / 0.13);
      g.x = lerp(w.from, w.to, Math.min(1, (Math.floor(u) + smooth(u % 1)) / w.hops)); up = Math.abs(Math.sin(u * Math.PI)) * 6 * at.k;
      if (u >= w.hops) me.path = null;
    }
    if (me.until < 0) {
      u = Math.random();
      if (me.mode === 'look' && u < 0.72) {
        // One or two small hops the way it looks, and then it pecks two or three times.
        if (Math.random() < 0.5) { w = 1 + Math.round(Math.random()); me.path = { from: g.x, to: clamp(g.x - me.way * w * 9 * at.k, g.mid - 30 * at.k, g.mid + 30 * at.k), t: 0, hops: w }; }
        mind('peck', 0.3 * (2 + Math.floor(Math.random() * 2)));
      } else { mind('look', 0.5 + Math.random() * 1.1); me.want = Math.random() < 0.5 ? 2 + Math.random() * 4 : Math.random() * 2; }
    }
    if (me.mode === 'peck') { u = Math.sin(Math.min(1, (me.since % 0.3) / 0.27) * Math.PI); cell = BEND + Math.round(3.4 * Math.pow(u, 0.7)); }
    else { me.head += clamp(me.want - me.head, -dt * 26, dt * 26); cell = LOOK + clamp(Math.round(me.head), 0, 7); if (me.blink < 0) { if (cell < 2) cell = BLINK; if (me.blink < -0.11) me.blink = 1.8 + Math.random() * 3.4; } }
    shadow(0, 0.3);
    pose(cell, g.x, g.y - up, g.size, me.way * (tilt - me.dip * 50), 1 + 0.008 * Math.sin(t * 5.2) - me.dip * 0.3);
  }
  // In the air between the floor and the box, or from one end of the floor to the other. It comes to the box from the right, as it looks left there.
  function hop(to) {
    var a = { x: me.x, y: me.y, size: me.size || 1 }, far = Math.hypot(to.x - a.x, to.y - a.y), way = to.x < a.x ? 1 : -1, end = to.floor ? way : 1, was = me.face, k = at.k;
    to.face = way; me.goal = to; me.path = null; turn('hop'); me.face = me.turning = was; me.way = way; me.tilt = 0;
    me.air = { from: a, long: clamp(far / 640, 0.85, 1.5), end: end, line: [a, { x: a.x - way * Math.min(150, far * 0.3) * k, y: a.y - (to.floor ? 190 : 120) * k }, { x: to.x + end * 96 * k, y: to.y - (to.floor ? 120 : 90) * k }, to] };
    sound('wings');
  }
  function cross(t, dt) {
    var g = me.goal, a = me.air, p = a.line, u = clamp(me.t / a.long, 0, 1), e = 1 - Math.pow(1 - u, 1.6), m = 1 - e, want = u > 0.62 ? a.end : me.way, x, y, high = smooth(u * 4) * (1 - smooth((u - 0.45) / 0.55)), climb;
    x = m * m * m * p[0].x + 3 * m * m * e * p[1].x + 3 * m * e * e * p[2].x + e * e * e * p[3].x; y = m * m * m * p[0].y + 3 * m * m * e * p[1].y + 3 * m * e * e * p[2].y + e * e * e * p[3].y;
    face(want, dt);
    climb = clamp((me.y - y) / Math.max(1, Math.hypot(x - me.x, y - me.y)) * 22, -18, 20);
    shadow(high, 0.3 * smooth(high * 3 + 0.2));
    pose(u < 0.3 || u > 0.68 ? wings(dt, STEEP, u < 0.3 ? 96 : 78) : wings(dt, FLY, 72), x, y, lerp(a.from.size, g.size, smooth(u)) * (1 + 0.1 * high), lerp(me.tilt, u > 0.7 ? 0 : climb * (me.face < 0 ? -1 : 1), 1 - Math.exp(-dt * 8)));
    if (u === 1) { if (g.floor) onFloor(); else landed(); }
  }
  // Up to its letter box, and the cats can look.
  function rise(chased) {
    hop({ x: at.perch.x, y: at.perch.y, size: 1 });
    if (!chased && window.BLR_CATS) window.BLR_CATS.gone();
  }
  // What the cats know about it. x is where it is, or where it is about to land, on the screen.
  var visitor = {
    down: function () { return me.state === 'floor'; },
    air: function () { return me.state === 'hop' && !!me.goal.floor; },
    x: function () { return stage.getBoundingClientRect().left + (me.goal && me.goal.floor ? me.goal.x : at.perch.x); },
    hop: function (x) { if (me.state !== 'floor') return; sound('squawk'); hop({ x: x - stage.getBoundingClientRect().left, y: me.goal.y, size: me.goal.size, floor: true }); run(); },
    up: function () { if (me.state !== 'floor') return; sound('squawk'); rise(true); run(); }
  };

  // Looking at the mouse, but only when it has moved far enough to be worth a turn of the head.
  document.addEventListener('pointermove', function (e) {
    if (me.state !== 'sit' || me.mode === 'read' || me.mode === 'fluff' || e.pointerType === 'touch') return;
    var r = stage.getBoundingClientRect(), to = clamp(2.6 + (e.clientX - r.left - at.perch.x - me.side) / 70, 0, 7);
    if (Math.abs(to - me.want) > 1.3 || me.mode !== 'look') me.want = to;
    mind('look', 2.5);
  }, { passive: true });

  // ---------- The clock for all of it. Runs only while there is something to see.
  var seen = false, atBox = false, last = 0, running = false;
  function tick(ms) {
    var t = ms / 1000, dt = Math.min(0.05, t - last);
    last = t;
    if (!seen && !hand && !note && !held && me.state !== 'hop') { running = false; return; }
    requestAnimationFrame(tick);
    if (back && t > back && atBox && me.state === 'away') { back = 0; comeDown(); }
    if (me.state !== 'away') fly(t, dt);
    if (hand) carry(dt);
    if (note) wait(dt);
    if (held) hang(dt);
  }
  function run() { if (!running && !reduce) { running = true; last = performance.now() / 1000; requestAnimationFrame(tick); } }

  // Nobody gets to touch it. On the home page it flies to the bush (trip.js), from the floor up to its box, anywhere else up and away. It comes back when it dares.
  document.addEventListener('pointerdown', function (e) {
    if ((me.state !== 'sit' && me.state !== 'floor') || reduce || hand || note || job || typing) return;
    var r = stage.getBoundingClientRect(), x = r.left + me.x, y = r.top + me.y;
    if (Math.hypot(e.clientX - x - 6 * at.k, e.clientY - y + 42 * at.k * me.size) > 54 * at.k * me.size) return;
    if (me.state === 'floor') { sound('squawk'); rise(); return; }
    sound('wings'); sound('squawk'); nudge(0.8);
    if (window.BLR_TRIP && window.BLR_TRIP.flee({ x: x, y: y, size: at.bird })) { turn('away'); back = 0; }
    else { me.from = { x: me.x, y: me.y, top: -r.top - at.bird }; turn('flee'); }
  }, { passive: true });

  // ---------- For trip.js, which has the same bird at the window on the home page
  window.BLR_POST = {
    // Where its feet go, on the screen.
    perch: function () { var r = stage.getBoundingClientRect(); return { x: r.left + at.perch.x, y: r.top + at.perch.y, size: at.bird }; },
    // It has landed on the roof.
    take: function () {
      back = 0; me.side = 0; me.path = null; me.head = me.want = 1; me.lean = me.dip = me.dv = 0;
      turn('sit'); nudge(1.2); nod(2.6); mind(job ? 'look' : 'fluff', 0.62); pose(LOOK + 1, at.perch.x, roof(0), 1); run();
    },
    size: function () { return at.bird; },
    busy: function () { return me.state !== 'away'; },
    // You are back at the window: the bird goes too, unless it is busy with a letter. It comes down again the next time.
    leave: function () {
      if (hand || note || held || job || typing || ['sit', 'in', 'floor', 'hop', 'away'].indexOf(me.state) < 0) return false;
      been = false; if (window.BLR_CATS) window.BLR_CATS.gone();
      turn('away'); back = 0.001; atBox = false; // The browser only tells us a moment later that the box is out of sight.
      return true;
    },
    // It has fled out of sight, and dares to come back in a moment.
    come: function () { back = performance.now() / 1000 + 2; run(); }
  };

  // ---------- The flap and the box itself
  function openFlap(v) { flap.style.backgroundPosition = '0 ' + Math.round(clamp(v, 0, 1) * 4) * 25 + '%'; }
  function nudge(size) {
    if (reduce) return;
    var f = [0, -1, 0.8, -0.5, 0.25, 0].map(function (v) { return { transform: 'rotate(' + v * size * 0.55 + 'deg) translateY(' + Math.abs(v) * size + 'px)' }; });
    box.animate(f, { duration: 420, easing: 'ease-out' });
  }

  // ---------- The letter in the hand. An Indian inland letter is one sheet that folds in three and becomes its own envelope.
  // So the sheet is copied into three panels: the bottom one folds up, then the top one folds down and shows the address on its back.
  // hand is the letter you hold or that is on its way to the box, note is the one that is in the box, and held is the one in the beak.
  var hand = null, note = null, held = null, OUT = 13;
  function copyOfSheet() {
    var c = sheet.cloneNode(true), words = document.createElement('div'), t = c.querySelector('.post__text');
    words.className = 'post__text post__text--copy'; words.textContent = text.value || text.placeholder;
    if (!text.value) words.classList.add('is-empty');
    t.parentNode.replaceChild(words, t);
    words.style.height = text.offsetHeight + 'px';
    c.removeAttribute('id');
    c.querySelectorAll('[id],[for]').forEach(function (n) { n.removeAttribute('id'); n.removeAttribute('for'); });
    c.querySelectorAll('button').forEach(function (n) { n.tabIndex = -1; });
    return c;
  }
  // x, y: where you took hold of it.
  function pickUp(x, y) {
    measure();
    var w = sheet.offsetWidth, h = sheet.offsetHeight / 3, root = document.createElement('div'), copy = copyOfSheet();
    root.className = 'post__fold'; root.setAttribute('aria-hidden', 'true');
    root.style.cssText = 'width:' + w + 'px;height:' + h + 'px;--w:' + w + 'px;--h:' + h + 'px';
    root.innerHTML = '<div class="post__shade"></div>' + ['mid', 'low', 'top'].map(function (n, i) {
      return '<div class="post__panel post__panel--' + n + '"><div class="post__face"></div>' + (i ? '<div class="post__back"></div>' : '') + '</div>';
    }).join('');
    root.querySelectorAll('.post__face').forEach(function (f, i) { var c = copy.cloneNode(true); c.style.top = -h * [1, 2, 0][i] + 'px'; f.appendChild(c); });
    root.querySelector('.post__panel--top .post__back').innerHTML = el('address').innerHTML;
    // It starts exactly as the sheet lies there now, also halfway through a hover.
    var now = new DOMMatrix(getComputedStyle(sheet).transform), cx = form.offsetLeft + w / 2, cy = form.offsetTop + h * 1.5, tilt = Math.atan2(now.b, now.a) * 180 / Math.PI;
    hand = {
      root: root, low: root.children[2], top: root.children[3], w: w, h: h, home: { x: cx, y: cy }, x: cx + now.e, y: cy + now.f, px: x, py: y, gx: x === undefined ? 0 : x - cx - now.e, gy: y === undefined ? 0 : y - cy - now.f,
      fold: 0, size: 1, tilt: tilt, tv: 0, lean: 0, lv: 0, bend: 0, bv: 0, vx: 0, vy: 0, lift: 0, t: 0, mode: x === undefined ? 'auto' : 'hold', wait: 2
    };
    hand.far = x === undefined ? 0 : Math.max(220, Math.hypot(x - at.mouth.x, y - at.mouth.y));
    draw(hand); layer.appendChild(root); sound('paper'); run();
  }
  function draw(h) {
    var a = 179.9 * smooth(h.fold / 0.58), b = 178.4 * smooth((h.fold - 0.4) / 0.6), rad = Math.PI / 180, s = h.root.style;
    var low = Math.min(179.9, a + h.bend * (1 - h.fold)), top = Math.min(178.4, b + h.bend * 0.7 * (1 - h.fold));
    h.low.style.transform = 'translateZ(0.4px) rotateX(' + low.toFixed(2) + 'deg)';
    h.top.style.transform = 'translateZ(1.6px) rotateX(' + (-top).toFixed(2) + 'deg)';
    s.setProperty('--dim', (0.2 * Math.sin(h.fold * Math.PI)).toFixed(3));
    // The shadow is as big as what is unfolded, and falls further away the higher the letter is held.
    s.setProperty('--down', (h.h * Math.max(0, Math.cos(low * rad))).toFixed(1) + 'px'); s.setProperty('--up', (h.h * Math.max(0, Math.cos(top * rad))).toFixed(1) + 'px');
    s.setProperty('--lift', h.lift.toFixed(3));
    s.transform = 'translate(' + (h.x - h.w / 2).toFixed(2) + 'px,' + (h.y - h.h / 2).toFixed(2) + 'px) perspective(1100px) rotateZ(' + h.tilt.toFixed(2) + 'deg) scale(' + h.size.toFixed(4) + ') rotateX(' + h.lean.toFixed(2) + 'deg)';
  }
  // How big the folded letter is in the hand, and in the mouth of the box.
  function small() { return 206 * at.k / hand.w; }
  function tiny(h) { return 150 * at.k / h.w; }
  function near() { return 1 - clamp((Math.hypot(hand.x - at.mouth.x, hand.y - at.mouth.y) - 40) / 150, 0, 1); }
  function spring(h, at, speed, to, pull, drag, dt) { h[speed] += ((to - h[at]) * pull - h[speed] * drag) * dt; h[at] += h[speed] * dt; }
  function carry(dt) {
    var h = hand, ox = h.x, oy = h.y;
    // The copy is on the page for two frames before the sheet under it goes, so there is never a gap.
    if (h.wait > 0) { h.wait -= 1; return; }
    if (!h.wait) { h.wait = -1; form.classList.add('is-lifted'); }
    h.t += dt;
    if (h.mode === 'hold' || h.mode === 'home') {
      var held = h.mode === 'hold', want = 0, k, soft, gx, gy, r, tx = h.home.x, ty = h.home.y;
      h.lift = lerp(h.lift, held ? 1 : 0, 1 - Math.exp(-dt * (held ? 13 : 8)));
      // Flat when you take it, folded by the time it is halfway to the box, and flat again if you go back.
      if (held) want = clamp((h.far - 50 - Math.hypot(h.px - at.mouth.x, h.py - at.mouth.y)) / (h.far * 0.5), 0, 1);
      h.fold += clamp((want - h.fold) * (1 - Math.exp(-dt * 13)), -dt * 3.4, dt * 3.4);
      if (!held && h.fold < 0.002) h.fold = 0;
      soft = smooth(h.fold);
      h.size = lerp(1 + 0.03 * h.lift, small(), soft);
      if (held) {
        // The spot you took hold of stays under your hand. As the letter folds away, that spot moves to its middle.
        r = h.tilt * Math.PI / 180; gx = h.gx * h.size * (1 - 0.7 * soft); gy = h.gy * h.size * (1 - soft);
        tx = h.px - (gx * Math.cos(r) - gy * Math.sin(r)); ty = h.py - (gx * Math.sin(r) + gy * Math.cos(r));
      }
      k = 1 - Math.exp(-dt * (held ? 34 : 9));
      h.x = lerp(h.x, tx, k); h.y = lerp(h.y, ty, k);
      h.vx = lerp(h.vx, (h.x - ox) / Math.max(dt, 0.001), 0.25); h.vy = lerp(h.vy, (h.y - oy) / Math.max(dt, 0.001), 0.25);
      // It hangs from the hand, so the heavy side drops and the whole sheet swings. The creases give a little when it moves.
      spring(h, 'tilt', 'tv', held ? clamp(-h.gx * 0.024, -4.5, 4.5) * (1 - 0.7 * soft) + clamp(h.vx * 0.011, -13, 13) : -1.6, held ? 120 : 90, held ? 12 : 17, dt);
      spring(h, 'lean', 'lv', held ? clamp(-h.vy * 0.013, -17, 17) : 0, 130, 14, dt);
      spring(h, 'bend', 'bv', held ? 7 + clamp(h.vy * 0.03, -20, 26) + Math.abs(clamp(h.vx * 0.012, -10, 10)) : 0, 150, held ? 9 : 16, dt);
      openFlap(held ? near() : 0);
      if (!held && h.fold === 0 && h.lift < 0.01 && Math.hypot(h.x - tx, h.y - ty) < 0.4 && Math.abs(h.tilt + 1.6) < 0.05 && Math.abs(h.bend) < 0.3) { putDown(); return; }
    } else if (h.mode === 'auto') {
      // Post it: the letter comes up off the page, folds itself, and is already on its way when the last fold closes.
      h.lift = smooth(h.t / 0.2); h.fold = clamp((h.t - 0.1) / 0.46, 0, 1);
      h.y -= 60 * dt * (1 - h.fold); h.size = lerp(1 + 0.03 * h.lift, small(), smooth(h.fold));
      spring(h, 'tilt', 'tv', 2.4, 60, 11, dt); spring(h, 'bend', 'bv', h.fold ? 0 : 16, 150, 10, dt);
      if (h.t > 0.5 && !h.hold) send();
    } else {
      // Over to the mouth in an arc, then up and in under the hood. The last bit doesn't go in.
      var u = smooth(h.t / 0.5), v = smooth((h.t - 0.45) / 0.26), s = tiny(h), below = at.lip + h.h * s * 0.36;
      h.fold = clamp(h.fold + dt * 3.4, 0, 1);
      h.lift = 1 - 0.75 * u; h.x = lerp(h.from.x, at.mouth.x, u); h.y = lerp(h.from.y, below, u) - Math.sin(u * Math.PI) * h.arc;
      h.size = lerp(h.from.size, s, u); h.tilt = lerp(h.from.tilt, 0, u) + 5 * Math.sin(u * Math.PI); h.lean = lerp(h.from.lean, 52, smooth((h.t - 0.26) / 0.25)); h.bend *= 1 - u;
      openFlap(u * 1.2);
      if (v > 0) { layer.classList.add('is-in'); layer.style.setProperty('--lip', at.lip + 'px'); h.lift = 0; h.y = lerp(below, slotted(h, 5 * at.k), v); }
      if (h.t >= 0.71) { posted(); return; }
    }
    draw(h);
  }
  // Where the middle of the letter is when its end sticks this far out of the box.
  function slotted(h, out) { return at.lip + out - h.h * h.size * 0.5 * Math.cos(h.lean * Math.PI / 180); }
  function putDown() {
    if (hand) hand.root.remove();
    hand = null;
    form.classList.remove('is-lifted');
    openFlap(0);
  }

  // ---------- The letter in the box, and then in the beak. GRIP is where the beak takes it: on its lower edge, right of the middle.
  var GRIP = 0.25;
  // Where the bird has to be to hold the letter there, when it has been pulled this far.
  function grabPoint(pulled) {
    var w = 150 * at.k, x = at.mouth.x + GRIP * w + pulled * 0.35, y = at.lip + OUT * at.k + pulled;
    return { x: x + (0.381 - 0.166) * at.bird, y: y + (0.673 - 0.331) * at.bird };
  }
  function free() {
    var b = beak(), h = note, s = h.size;
    // From here on it goes with the bird, and the box is free for the next one.
    dropIt(); held = h; note = null; air.insertBefore(h.root, bird);
    layer.classList.remove('is-in'); openFlap(0);
    h.long = Math.hypot(GRIP * h.w, h.h / 2) * s;
    h.weight = { x: b.x - GRIP * h.w * s, y: b.y - h.h / 2 * s, vx: 0, vy: 0 };
    h.hold = b; h.grown = 1; h.lift = 0.5;
  }
  function wait(dt) {
    // In the box: it bounces back out a little after the thud, and comes further when it is pulled.
    var h = note;
    if (me.state !== 'tug') spring(h, 'out', 'ov', h.in ? -60 * at.k : OUT * at.k, h.in ? 60 : 420, h.in ? 14 : 17, dt);
    h.lean = lerp(52, 22, smooth((h.out - OUT * at.k) / (44 * at.k)));
    h.x = at.mouth.x + Math.max(0, h.out - OUT * at.k) * 0.35; h.y = slotted(h, h.out);
    if (h.in && h.out < -40 * at.k) { h.root.remove(); note = null; layer.classList.remove('is-in'); openFlap(0); return; }
    draw(h);
  }
  function hang(dt) {
    // In the beak: it hangs from the corner and swings with everything the bird does, like any weight on a string.
    var h = held, b = beak(), n = 1 - Math.exp(-dt * 26), i, d, w = h.weight, rest;
    b = { x: lerp(h.hold.x, b.x, n), y: lerp(h.hold.y, b.y, n) };
    // The air under its wings goes along with it a good part of the way, or the letter would fly behind it like a flag.
    var ax = dt ? (b.x - h.hold.x) / dt * 0.72 : 0, ay = dt ? (b.y - h.hold.y) / dt * 0.72 : 0;
    h.hold = b; h.grown = me.size;
    for (i = 0; i < 4; i++) {
      d = dt / 4; w.vy += 7400 * at.k * d; w.vx += (ax - w.vx) * 12 * d; w.vy += (ay - w.vy) * 12 * d;
      var px = w.x, py = w.y; w.x += w.vx * d; w.y += w.vy * d;
      var dx = w.x - h.hold.x, dy = w.y - h.hold.y, l = Math.hypot(dx, dy) || 1; w.x = h.hold.x + dx / l * h.long * h.grown; w.y = h.hold.y + dy / l * h.long * h.grown;
      if (d > 0) { w.vx = (w.x - px) / d; w.vy = (w.y - py) / d; }
    }
    rest = Math.atan2(-h.h / 2, -GRIP * h.w);
    h.tilt = (Math.atan2(w.y - h.hold.y, w.x - h.hold.x) - rest) * 180 / Math.PI;
    h.lean = lerp(h.lean, 0, 1 - Math.exp(-dt * 12)); h.size = tiny(h) * h.grown; h.x = w.x; h.y = w.y;
    draw(h);
  }

  // ---------- Posting
  var done = false;
  function send() {
    hand.from = { x: hand.x, y: hand.y, size: hand.size, tilt: hand.tilt, lean: hand.lean }; hand.arc = Math.min(120, Math.abs(hand.x - at.mouth.x) * 0.3); hand.t = 0; hand.mode = 'post';
  }
  function post() {
    if (done) return;
    done = true;
    finish(); text.blur();
    var words = text.value.trim();
    if (reduce) { form.classList.add('is-gone'); thank(); mail(words); return; }
    // On a phone the box may be above the screen.
    var up = box.getBoundingClientRect().top < 40;
    if (up) scrollBy({ top: box.getBoundingClientRect().top - 90, behavior: 'smooth' });
    if (hand) send(); else { pickUp(); hand.hold = up; if (up) setTimeout(function () { if (hand) { hand.hold = false; } }, 650); }
    // Browsers only open another app shortly after a click, so this doesn't wait for a tab that has gone quiet.
    setTimeout(function () { mail(words); }, 4000);
  }
  function posted() {
    if (note) note.root.remove();
    note = hand; hand = null;
    note.out = 5 * at.k; note.ov = 0; note.lift = 0;
    form.classList.remove('is-lifted'); form.classList.add('is-gone');
    sound('drop'); nudge(3.2);
    // If the bird is out, it comes back for the letter.
    job = true;
    if (me.state === 'away' && pic.complete && pic.naturalWidth) { back = 0; comeDown(); } else if (me.state === 'away') { job = false; note.in = true; }
    setTimeout(thank, 1900);
  }
  function mail(words) {
    var a = document.createElement('a');
    a.href = 'mailto:' + TO + '?subject=' + encodeURIComponent(SUBJECT) + '&body=' + encodeURIComponent('Dear Srikanth,\n\n' + words + '\n');
    document.body.appendChild(a); a.click(); a.remove();
  }
  function thank() {
    var now = new Date(), clock = window.BLR_ROOM ? window.BLR_ROOM.clock() : '';
    el('mark-day').textContent = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric' }).format(now).toUpperCase();
    el('mark-time').textContent = clock.toUpperCase();
    el('plate').innerHTML = '<small>Last collected</small><b>' + clock + ' IST</b>';
    var tall = form.offsetHeight + 'px';
    form.hidden = true; sent.hidden = false;
    // On a phone or a tablet the letter's space closes slowly after the bird has gone, so the page doesn't jump under it.
    if (!reduce && getComputedStyle(stage).flexDirection !== 'row') sent.animate([{ minHeight: tall }, { minHeight: tall, offset: 0.75, easing: 'ease-in-out' }, { minHeight: 0 }], 3200);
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

  // ---------- Dragging, with a mouse or a pen, from anywhere on the letter. A finger scrolls the page instead, and uses the button.
  // While you are writing, the lines are for the cursor.
  // Starting the sound takes the browser a tenth of a second, so that happens on the press, before anything moves.
  stage.addEventListener('pointerdown', function () { if (!reduce && window.BLR_ROOM) window.BLR_ROOM.speaker(); }, { capture: true, once: true });
  var press = null;
  sheet.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'touch' || e.button || done || reduce || hand || note || e.target.closest('button') || (e.target === text && document.activeElement === text)) return;
    e.preventDefault(); // or the label would put the cursor in the letter
    press = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
    sheet.setPointerCapture(e.pointerId);
  });
  sheet.addEventListener('pointermove', function (e) {
    if (!press || e.pointerId !== press.id) return;
    if (!press.moved && Math.hypot(e.clientX - press.x, e.clientY - press.y) < 5) return;
    var r = stage.getBoundingClientRect();
    if (!press.moved) { press.moved = true; finish(); pickUp(press.x - r.left, press.y - r.top); stage.classList.add('is-dragging'); if (me.state === 'sit') { me.want = 0; mind('look', 1.5); } }
    if (hand) { hand.px = e.clientX - r.left; hand.py = e.clientY - r.top; }
  });
  function release(e) {
    if (!press || e.pointerId !== press.id) return;
    var p = press;
    press = null;
    stage.classList.remove('is-dragging');
    if (!p.moved) { if (e.type === 'pointerup') { text.focus(); text.setSelectionRange(text.value.length, text.value.length); } return; }
    if (!hand) return;
    var over = hand.px > at.left - 30 && hand.px < at.right + 30 && hand.py > at.perch.y - 60 && hand.py < at.mouth.y + 230 * at.k;
    if (e.type === 'pointerup' && over) post(); else hand.mode = 'home';
  }
  sheet.addEventListener('pointerup', release);
  sheet.addEventListener('pointercancel', release);

  // ---------- Writing. The three starters write a first line. They go once someone has written their own.
  var typing = 0, starter = '', whole = '', ruler = document.createElement('canvas').getContext('2d');
  function grow() { form.classList.toggle('is-own', !!text.value && text.value !== starter); }
  // How far along its line the writing is, from 0 to 1.
  function caret() {
    var x = 0;
    ruler.font = at.font;
    text.value.split('\n').pop().split(' ').forEach(function (w, i) {
      var wide = ruler.measureText(w).width;
      if (i) x += ruler.measureText(' ').width;
      if (x + wide > at.line && x) x = 0;
      x += wide;
    });
    return clamp(x / Math.max(1, at.line), 0, 1);
  }
  // The bird comes to the near end of the roof to read along, nods now and then, and cocks its head at a comma.
  function readAlong(letter) {
    if (me.state !== 'sit') return;
    if (me.mode !== 'read' && !(me.mode === 'cock' && me.until > 0.2)) walk(-46);
    if (letter === ',' || letter === '?') { mind('cock', 0.42); return; }
    if (me.mode === 'cock' && me.until > 0.1) return;
    mind('read', 2.2);
    if (letter === ' ' && Math.random() < 0.45) nod(1.1);
  }
  function finish() {
    if (!typing) return;
    clearTimeout(typing); typing = 0;
    text.value = starter = whole; grow();
  }
  function write(line) {
    var n = 0;
    clearTimeout(typing);
    whole = starter = line;
    if (reduce) { text.value = line; return; }
    text.value = starter = ''; grow();
    typing = setTimeout(function next() {
      n += 1; text.value = starter = line.slice(0, n);
      var c = line[n - 1];
      readAlong(c);
      // Not a machine: some letters come quicker than others, and there is a breath after a comma.
      if (n < line.length) { typing = setTimeout(next, 16 + Math.random() * 24 + (c === ' ' ? 14 : c === ',' ? 260 : 0)); return; }
      typing = 0;
      // It looks up at you, nods, and shakes its feathers.
      if (me.state === 'sit') { mind('look', 1.1); me.want = 4.4; nod(2); setTimeout(function () { nod(1.7); }, 330); setTimeout(function () { if (me.state === 'sit' && me.mode === 'look') mind('fluff', 0.62); }, 900); }
    }, me.state === 'sit' ? 180 : 0);
    if (me.state === 'sit') { mind('read', 2.2); walk(-46); }
  }
  text.addEventListener('input', function () {
    clearTimeout(typing); typing = 0; starter = ''; grow();
    readAlong(text.value.slice(-1));
  });
  text.addEventListener('focus', function () { if (me.state === 'sit') { mind('read', 4); walk(-46); } });
  starts.forEach(function (b) { b.addEventListener('click', function () { write(b.getAttribute('data-start')); }); });
  // A copy button for anyone without an email app.
  document.querySelectorAll('[data-copy]').forEach(function (b) {
    var label = b.textContent;
    b.addEventListener('click', function () {
      function say(words) { b.textContent = words; setTimeout(function () { b.textContent = label; }, 2200); }
      if (!navigator.clipboard) return say(TO);
      navigator.clipboard.writeText(TO).then(function () { say('Copied'); }, function () { say(TO); });
    });
  });

  // ---------- The bird comes when the box is on screen, and its pictures a little before that
  measure();
  addEventListener('resize', function () { measure(); if (me.goal) me.goal.moved = true; });
  if (window.ResizeObserver) new ResizeObserver(measure).observe(stage);
  var came = false;
  function fetchBird() { if (!pic.src) pic.src = '/assets/letter/bird.webp'; return pic.decode ? pic.decode().catch(function () {}) : Promise.resolve(); }
  new IntersectionObserver(function (es, watch) { if (es[es.length - 1].isIntersecting) { watch.disconnect(); fetchBird(); } }, { rootMargin: '1200px' }).observe(stage);
  if (reduce) { turn('sit'); pose(LOOK, at.perch.x, at.perch.y, 1); return; }
  new IntersectionObserver(function (es) {
    seen = es[es.length - 1].isIntersecting;
    if (seen) { measure(); run(); }
  }).observe(stage);
  new IntersectionObserver(function (es) {
    atBox = es[es.length - 1].isIntersecting;
    if (atBox && !came) { came = true; fetchBird().then(function () { if (me.state === 'away') { back = 0.001; run(); } }); }
  }, { threshold: 0.45 }).observe(box);
})();
