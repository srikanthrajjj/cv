// The window in the hero: a white sliding window that opens onto the city.
// One number, --open (0 shut, 1 open), moves the sash. Traffic, sound and the parakeet follow it.
// Day, night and the weather come from room.js, which every page shares.
// See the full city takes you up to the open window, to look around and back.
// Reduced motion: no intro, a still street, and the sash and the camera move without sliding.
(function () {
  var root = document.querySelector('.blr');
  var room = window.BLR_ROOM;
  if (!root || !room) return;
  function el(name) { return document.querySelector('.blr' + name); }
  var page = document.documentElement, win = el('__win'), scene = el('__scene'), hit = el('__hit'), lift = el('__lift');
  var soundBtn = el('__sound'), hear = el('__hear'), cover = el('-cover');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PATH = '/assets/window/';

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function picture(name, first) { var i = new Image(); if (first) i.fetchPriority = 'high'; i.src = PATH + name + '.webp'; return i; }
  function loaded(i) { return !!(i && i.complete && i.naturalWidth); }
  function whenLoaded(i) {
    if (loaded(i)) return Promise.resolve();
    return new Promise(function (done) { i.addEventListener('load', done, { once: true }); i.addEventListener('error', done, { once: true }); });
  }

  // Loaded and decoded, so the first frame that uses it doesn't stall.
  function whenReady(i) {
    return whenLoaded(i).then(function () { return i.decode ? i.decode().catch(function () {}) : null; });
  }
  // The same for a picture that is drawn on a canvas. An ordinary image would be unpacked again for the first drawing, while everything waits.
  function whenFlat(i) {
    if (i.flat || !window.createImageBitmap || !window.fetch) return whenReady(i);
    return whenLoaded(i).then(function () { return fetch(i.src); }).then(function (r) { return r.blob(); }).then(function (b) { return createImageBitmap(b); }).then(function (b) { i.flat = b; }).catch(function () { return whenReady(i); });
  }

  // ---------- The city outside: by day, under cloud, or at night
  var cars = {}, crowd = {};
  function look() { return room.night ? 'night' : room.sky === 'clear' ? 'day' : 'cloud'; }
  // Shows the right city picture. Each one is only downloaded when it is first needed.
  function dress() {
    var name = look(), pic = scene.querySelector('[data-look="' + name + '"]');
    if (!pic.src) {
      pic.fetchPriority = 'high';
      pic.sizes = page.classList.contains('blr-intro') ? '100vw' : '(min-width: 1000px) 480px, 80vw';
      pic.srcset = PATH + 'city-' + name + '-1000.webp 1000w, ' + PATH + 'city-' + name + '.webp 2000w';
      pic.src = PATH + 'city-' + name + '.webp';
    }
    if (!cars[name]) { cars[name] = picture('cars-' + name, true); crowd[name] = picture('people-' + name); }
    whenLoaded(pic).then(function () {
      if (look() !== name) return;
      scene.querySelectorAll('.blr__city').forEach(function (c) { c.classList.toggle('is-on', c === pic); });
    });
    if (sound) sound.night = room.night;
    if (reduce) Promise.all([whenLoaded(cars[name]), whenLoaded(crowd[name])]).then(still, still);
    return pic;
  }
  room.onChange(dress);

  // ---------- The street: vehicles and the metro, drawn over the still city and cut away behind trees and buildings
  var street = el('__street'), sx = street.getContext('2d'), W = street.width, H = street.height;
  var layer = document.createElement('canvas'), lx = layer.getContext('2d');
  // Everything below is in units of a 1200 x 880 street. Up close it is drawn with more pixels than that.
  function detail(on) {
    var k = on ? clamp(out.shot.w * (window.devicePixelRatio || 1) / W, 1.3, 2.2) : 1;
    [street, layer].forEach(function (c) { c.width = W * k; c.height = H * k; c.getContext('2d').setTransform(k, 0, 0, k, 0, 0); });
    fine = k; traffic(time);
  }
  var fine = 1;
  // Pictures at twice the size, by name, once they have been fetched for the full view. They replace the small ones out there.
  var up = {};
  function art(name, small) { var big = up[name + '-2x']; return out && out.state !== 'going' && big && big.ready ? big : small; }
  layer.width = W; layer.height = H;
  var train = picture('train'), maskTrain = picture('mask-train'), maskFar = picture('mask-far', true), maskNear = picture('mask-near', true);
  var MAP = window.BLR_STREET, LOOP = 156;
  // at: metres across the road (a key in BLR_STREET.lanes). Traffic keeps left. speed is in metres a second.
  var lanes = [
    { at: '-8.4', dir: 1, speed: 6.6, who: ['auto', 'scooter', 'bus', 'auto2', 'hatch', 'scooter'] },
    { at: '-4', dir: 1, speed: 9.4, who: ['sedan', 'van', 'suv', 'hatch', 'sedan'] },
    { at: '4', dir: -1, speed: 8.8, who: ['suv', 'auto', 'sedan', 'van', 'hatch'] },
    { at: '8.4', dir: -1, speed: 6.2, who: ['auto2', 'bus', 'scooter', 'auto', 'hatch', 'auto'] }
  ];
  // Space each lane's vehicles unevenly around a loop longer than the visible road.
  lanes.forEach(function (lane) {
    var s = 0;
    lane.start = lane.who.map(function (w, i) { s += (w === 'bus' ? 15 : w === 'scooter' ? 7 : 9) + (i * 7919 % 11); return s; });
    var k = LOOP / Math.max(LOOP, s + 8);
    lane.start = lane.start.map(function (v) { return v * k; });
  });
  // Where a point s metres along a lane falls in the picture: x, y and its scale there.
  function spot(points, s) {
    var f = clamp((s + 60) / 4, 0, points.length - 1.001), i = Math.floor(f);
    return points[i].map(function (v, j) { return lerp(v, points[i + 1][j], f - i); });
  }
  function vehicle(lane, who, s, id) {
    var points = MAP.lanes[lane.at], p = spot(points, s), type = MAP.types[who];
    var view = clamp(Math.round((s + 48) / 12), 0, 8), ref = spot(points, view * 12 - 48), row = lane.dir > 0 ? 0 : 1;
    var k = p[2] * ref[3] / ref[2], foot = type.a[row * 9 + view];
    var x = p[0] * W - foot[0] * k, y = p[1] * H - foot[1] * k;
    if (out) {
      seenCars[id] = { x: x, y: y, w: type.w * k, h: type.h * k, t: time, who: who };
      if (honked && honked.id === id) y -= 5 * Math.abs(Math.sin((now() - honked.t) * 11)) * Math.max(0, 1 - (now() - honked.t) * 2);
    }
    var small = cars[look()], sheet = art('cars-' + look(), small), n = sheet === small ? 1 : 2;
    lx.drawImage(sheet.flat || sheet, view * type.w * n, (type.y + row * type.h) * n, type.w * n, type.h * n, x, y, type.w * k, type.h * k);
  }
  function drive(lane, t) {
    lane.who.forEach(function (who, i) {
      var s = lane.dir * ((lane.start[i] + t * lane.speed) % LOOP - LOOP / 2);
      if (Math.abs(s) < 59.5) vehicle(lane, who, s, lane.at + ':' + i);
    });
  }
  // ---------- The people: along both pavements, and between the gate and the steps of Vidhana Soudha. Pictures: people-*.webp, 6 people from 4 sides, 8 to a double step.
  // A place out there is given in metres along the road and across it, as in art/common.js. This gives x, y in the picture and how many pixels a metre is.
  var TILT = 0.08552, LENS = 3.27085, LEAN = 0.13963, GATE = -17.32;
  function there(s, t, up) {
    var x = s * Math.cos(LEAN) - t * Math.sin(LEAN), z = -100 + s * Math.sin(LEAN) + t * Math.cos(LEAN), y = up - 30;
    var deep = -y * Math.sin(TILT) - z * Math.cos(TILT);
    return { x: (x * LENS / 1.364 / deep + 1) / 2 * W, y: (1 - (y * Math.cos(TILT) - z * Math.sin(TILT)) * LENS / deep) / 2 * H, m: LENS / deep * H / 2 };
  }
  // way: the corners of their walk. The last one or the first one may be the top of the steps, 7 metres up.
  var STEPS = [-76.7, -85.1];
  var folk = [
    [0, 1.42, 6, [-58, -13], [58, -13]], [3, 1.3, 71, [58, -14.6], [-58, -14.6]], [2, 1.12, 34, [58, -13.4], [-58, -13.4]],
    [1, 1.18, 20, [-58, -14.4], [GATE - 5, -14.4], [GATE - 5, -85.1]], [4, 1.18, 21.2, [-58, -13.2], [GATE - 3.7, -13.2], [GATE - 3.7, -85.1]],
    [5, 1.16, 58, [GATE + 4, -85.1], [GATE + 4, -14.8], [58, -14.8]], [2, 1.08, 96, [58, -13.8], [GATE + 7, -13.8], [GATE + 7, -85.1]],
    [0, 1.34, 77, [GATE - 7.5, -85.1], [GATE - 7.5, -14], [-58, -14]], [3, 1.26, 44, [GATE + 0.5, -85.1], [GATE + 0.5, -13.6], [58, -13.6]], [1, 1.2, 118, [58, -14.2], [GATE + 1.8, -14.2], [GATE + 1.8, -85.1]],
    [5, 1.1, 108, [-58, -13.6], [GATE - 9, -13.6], [GATE - 9, -85.1]], [2, 1.12, 109, [-58, -14.6], [GATE - 10.3, -14.6], [GATE - 10.3, -85.1]], [4, 1.36, 128, [GATE + 9.5, -85.1], [GATE + 9.5, -13], [58, -13]],
    [4, 1.5, 12, [58, 12.9], [-58, 12.9]], [5, 1.14, 47, [-58, 14.4], [58, 14.4]], [0, 1.14, 45.6, [-58, 13.3], [58, 13.3]], [1, 1.22, 90, [58, 14.8], [-58, 14.8]], [3, 1.38, 80, [-58, 13], [58, 13]]
  ].map(function (f) {
    var way = f.slice(3), legs = [], long = 0;
    for (var i = 1; i < way.length; i++) { var d = Math.abs(way[i][0] - way[i - 1][0]) + Math.abs(way[i][1] - way[i - 1][1]); legs.push([way[i - 1], way[i], d]); long += d; }
    return { who: f[0], speed: f[1], start: f[2], legs: legs, long: long };
  });
  function walk(near, t) {
    var sheet = crowd[look()], seen = [];
    if (!sheet || !loaded(sheet)) return;
    folk.forEach(function (f) {
      if (f.legs[0][0][1] > 0 !== near) return;
      var gone = (f.start + t * f.speed) % (f.long + 6), d = gone, i = 0;
      if (gone >= f.long) return;
      while (d > f.legs[i][2]) d -= f.legs[i++][2];
      var a = f.legs[i][0], b = f.legs[i][1], u = d / f.legs[i][2], s = lerp(a[0], b[0], u), across = lerp(a[1], b[1], u);
      var side = b[0] > a[0] ? 0 : b[0] < a[0] ? 1 : b[1] < a[1] ? 2 : 3;
      seen.push({ who: f.who, side: side, step: Math.floor(gone / 1.62 * 8) % 8, s: s, t: across, up: 7.2 * clamp((STEPS[0] - across) / (STEPS[0] - STEPS[1]), 0, 1), show: clamp((across - STEPS[1]) / 1.6, 0, 1) });
    });
    seen.sort(function (a, b) { return a.t - b.t; });
    lx.imageSmoothingQuality = 'high';
    seen.forEach(function (p) {
      var at = there(p.s, p.t, p.up), k = at.m / 32.6;
      lx.globalAlpha = p.show;
      lx.drawImage(sheet.flat || sheet, ((p.side & 1) * 8 + p.step) * 112, (p.who * 2 + (p.side >> 1)) * 84, 112, 84, at.x - 30 * k, at.y - 74 * k, 112 * k, 84 * k);
    });
    lx.globalAlpha = 1;
  }
  // Draw one group on its own layer, rub out whatever stands in front of it, then add it to the street.
  function behind(name, mask, top, bottom, draw) {
    var h = bottom - top, n;
    mask = art(name, mask); n = (mask.naturalWidth || mask.width) / W;
    lx.globalCompositeOperation = 'source-over';
    lx.clearRect(0, top, W, h);
    draw();
    lx.globalCompositeOperation = 'destination-out';
    lx.drawImage(mask.flat || mask, 0, top * n, W * n, h * n, 0, top, W, h);
    sx.drawImage(layer, 0, top * fine, W * fine, h * fine, 0, top, W, h);
  }
  function traffic(t) {
    if (!loaded(cars[look()]) || !loaded(maskNear) || !loaded(maskFar)) return;
    sx.clearRect(0, 0, W, H);
    var turn = Math.floor(t / 34), u = (t % 34) / 21, T = MAP.train;
    if (u < 1 && loaded(train) && loaded(maskTrain)) {
      behind('mask-train', maskTrain, 330, 420, function () {
        var metro = art('train', train), h = (metro.naturalHeight || metro.height) / 3, row = { day: 0, cloud: 1, night: 2 }[look()], left = -T.w - 0.02;
        var x = turn % 2 ? lerp(1.02, left, u) : lerp(left, 1.02, u);
        lx.drawImage(metro, 0, h * row, metro.naturalWidth || metro.width, h, x * W, T.y * H, T.w * W, T.h * H);
      });
    }
    behind('mask-far', maskFar, 480, 880, function () { walk(false, t); drive(lanes[0], t); drive(lanes[1], t); });
    behind('mask-near', maskNear, 620, 880, function () { drive(lanes[2], t); drive(lanes[3], t); walk(true, t); });
  }

  // Rain, only when it is raining there.
  var rainCanvas = el('__rain'), rx = rainCanvas.getContext('2d'), drops = [], wet = false;
  for (var n = 0; n < 110; n++) drops.push({ x: Math.random() * 640, y: Math.random() * 440, size: 0.5 + Math.random() * 0.5 });
  function rain(dt) {
    if (room.sky !== 'rain' && !wet) return;
    rx.clearRect(0, 0, 600, 440);
    wet = room.sky === 'rain';
    if (!wet) return;
    rx.strokeStyle = 'rgba(225,235,246,.5)';
    rx.beginPath();
    drops.forEach(function (d) {
      d.y += 620 * d.size * dt; d.x -= 90 * d.size * dt;
      if (d.y > 450) { d.y = -20; d.x = Math.random() * 680; }
      rx.moveTo(d.x, d.y); rx.lineTo(d.x + 2.4 * d.size, d.y - 17 * d.size);
    });
    rx.stroke();
  }

  // ---------- On the sill: petals drifting in, and a parakeet that comes when the window opens.
  // Positions are in the artwork's own units: 0,0 is the middle of the sill, y goes up.
  var sill = el('__sill'), bx = sill.getContext('2d'), birdPic = picture('bird');
  var LEFT = -476, TOP = 425.4, WIDE = 952, TALL = 655.4, unit = 1;
  function X(x) { return (x - LEFT) * unit; }
  function Y(y) { return (TOP - y) * unit; }
  var petals = [];
  function drift(t, dt, open) {
    if (open > 0.4 && !room.night && petals.length < 7 && Math.random() < dt * 1.1) {
      petals.push({ x: lerp(-60, 330, Math.random()), y: 215, turn: Math.random() * 6, fall: 34 + Math.random() * 26, spin: 1 + Math.random() * 2, size: 4.2 + Math.random() * 2.6, hue: 326 + Math.random() * 22 });
    }
    petals = petals.filter(function (p) { return p.y > -225; });
    petals.forEach(function (p) {
      p.y -= p.fall * dt;
      p.x += (Math.sin(t * p.spin + p.turn) * 24 - 16) * dt;
      bx.save();
      bx.translate(X(p.x), Y(p.y));
      bx.rotate(p.turn + t * p.spin);
      bx.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(t * p.spin * 1.3 + p.turn)));
      bx.globalAlpha = clamp((p.y + 225) / 50, 0, 1);
      bx.fillStyle = 'hsl(' + p.hue + ' 80% 74%)';
      bx.beginPath(); bx.ellipse(0, 0, p.size * unit, p.size * 0.62 * unit, 0, 0, 6.2832); bx.fill();
      bx.restore();
    });
  }
  // The bird sheet is 4 by 4: pictures 0 to 7 turn its head, 8 to 15 are one wing beat.
  // DUCK and FLEE are the seconds it takes to crouch and to get away. ROOMY is how far the sash must stay up while it is there.
  // HOP is how long the sash waits when it only goes to its branch beside the window.
  var SEAT = { x: 222, y: -7, size: 1.02 }, DUCK = 0.16, FLEE = 0.86, ROOMY = 0.36, HOP = 0.42;
  var bird = { state: 'away', t: 0, head: 0, want: 0, next: 0, from: null, again: false };
  function drawBird(cell, x, y, size, alpha, squash) {
    var s = squash || 1; // Squashed towards its feet.
    bx.globalAlpha = alpha;
    bx.drawImage(birdPic, cell % 4 * 320, Math.floor(cell / 4) * 320, 320, 320, X(x - 95 * size), Y(y + (162.5 * s - 2.5) * size), 260 * size * unit, 260 * size * s * unit);
    bx.globalAlpha = 1;
  }
  function parakeet(t, dt) {
    if (bird.state === 'away' || !loaded(birdPic)) return;
    bird.t += dt;
    if (bird.state === 'off') { if (bird.t > HOP) gone(); return; }
    var flap = 8 + Math.floor(Math.max(0, bird.t) * 88) % 8, u, e;
    if (bird.state === 'in') {
      u = clamp(bird.t / 1.5, 0, 1);
      if (u < 1) {
        // In over the trees from the right, growing as it nears the sill.
        e = 1 - Math.pow(1 - u, 2.2);
        bird.from = { x: lerp(372, SEAT.x, e) - Math.sin(e * Math.PI) * 95, y: lerp(150, SEAT.y + 44, e) + Math.sin(e * Math.PI) * 34, size: lerp(0.07, SEAT.size, Math.pow(e, 1.9)) };
        drawBird(flap, bird.from.x, bird.from.y, bird.from.size, clamp(u * 9, 0, 1));
        return;
      }
      bird.state = 'sit'; bird.t = 0; bird.next = 0.5; bird.from = null;
      if (sound && !muted) sound.squawk(0.15);
    }
    if (bird.state === 'out') {
      var from = bird.from || { x: SEAT.x, y: SEAT.y + 44, size: SEAT.size }, duck = bird.from ? 0 : DUCK;
      if (bird.t < duck) {
        // It ducks, and looks where it is going.
        bird.head = Math.max(0, bird.head - dt * 60);
        drawBird(Math.round(bird.head), SEAT.x, SEAT.y, SEAT.size, 1, 1 - 0.13 * Math.sin(bird.t / duck * Math.PI / 2));
        return;
      }
      u = (bird.t - duck) / FLEE;
      if (u >= 1) { gone(); return; }
      if (u > 0.8 && waiting) shut(); // It is only a speck by now, and the sash starts slowly.
      // Up off the sill and away over the trees, wings going half as fast again, not in a very straight line.
      e = Math.pow(u, 1.3);
      var panic = (1 - u) * Math.min(1, u * 8);
      drawBird(8 + Math.floor(bird.t * 132) % 8, lerp(from.x, -250, e) + Math.sin(u * 13) * 9 * panic, lerp(from.y, 158, Math.sin(Math.pow(u, 0.8) * Math.PI / 2)) + Math.sin(u * 19) * 7 * panic, lerp(from.size, 0.06, Math.pow(e, 0.85)), clamp((1 - u) * 6, 0, 1));
      return;
    }
    if (bird.t > bird.next) {
      bird.want = Math.random() < 0.45 ? 5 + Math.random() * 2 : Math.random() * 4;
      bird.next = bird.t + 0.8 + Math.random() * 2.6;
    }
    bird.head += clamp(bird.want - bird.head, -dt * 17, dt * 17);
    var settle = Math.max(0, 1 - bird.t * 4) * 2, nod = Math.pow(Math.max(0, Math.sin(t * 1.7)), 12) * 0.9;
    drawBird(clamp(Math.round(bird.head), 0, 7), SEAT.x, SEAT.y - settle + nod, SEAT.size, 1);
  }
  function callBird() {
    if (reduce) { bird.state = 'sit'; return; }
    if (bird.state === 'out' || bird.state === 'off') bird.again = true; // It comes back once it has got away.
    else if (bird.state === 'away' && !(window.BLR_TRIP && window.BLR_TRIP.visit())) { bird.state = 'in'; bird.t = -0.75; }
  }
  // Frighten it off the sill. True while there is still a bird to wait for. On wide screens it goes to its branch beside the window (trip.js), and
  // where there is no branch it is away over the trees.
  function scareBird() {
    bird.again = false;
    if (window.BLR_TRIP) window.BLR_TRIP.shoo();
    if (bird.state === 'away' || bird.state === 'out' || bird.state === 'off') return bird.state !== 'away';
    if (reduce || !loaded(birdPic) || (bird.state === 'in' && bird.t < 0.3)) { bird.state = 'away'; if (window.BLR_TRIP) window.BLR_TRIP.back(); return false; }
    bird.state = bird.state === 'sit' && window.BLR_TRIP && window.BLR_TRIP.perch(window.BLR_SILL.seat()) ? 'off' : 'out'; bird.t = 0;
    if (sound && !muted) sound.flee();
    return true;
  }
  function gone() {
    bird.state = 'away'; bird.from = null;
    if (bird.again) callBird(); else if (window.BLR_TRIP) window.BLR_TRIP.back();
    if (waiting) shut();
  }
  // On wide screens the parakeet beside the window (trip.js) is the one that comes to the sill, so there is only ever one.
  window.BLR_SILL = {
    // Where its feet go, on the screen, and how big it is there.
    seat: function () {
      var r = sill.getBoundingClientRect();
      return { x: r.left + (SEAT.x + 2.5 - LEFT) / WIDE * r.width, y: r.top + (TOP - SEAT.y + 1) / TALL * r.height, size: 260 * SEAT.size * r.width / WIDE };
    },
    wants: function () { return isOpen && bird.state === 'away' && loaded(birdPic); },
    busy: function () { return bird.state !== 'away' && bird.state !== 'off'; },
    take: function () {
      if (!this.wants()) return false;
      bird.state = 'sit'; bird.t = 0; bird.next = 0.5; bird.head = bird.want = 1; bird.from = null;
      parakeet(0, 0);
      if (sound && !muted) sound.squawk(0.15);
      return true;
    },
    give: function () { if (bird.state !== 'sit') return null; bird.state = 'away'; return this.seat(); }
  };
  function sillFrame(t, dt) {
    var open = +getComputedStyle(win).getPropertyValue('--open') || 0;
    bx.clearRect(0, 0, sill.width, sill.height);
    drift(t, dt, open); parakeet(t, dt);
    // The bird has gone, so a sash that was held above it catches up with the hand.
    if (floor && bird.state === 'away') { floor = Math.max(0, floor - dt * 3.2); if (drag && drag.moved) pose(); }
  }

  // ---------- Street sound: starts when the window is lifted, because browsers only allow sound after a click
  var audio = null, sound = null, muted = false, isOpen = false, nextMetro = 0;
  function speaker() { return (audio = room.speaker()); }
  function volume(open, seconds) {
    if (sound) sound.level(muted || document.hidden ? 0 : open, seconds);
  }
  // Opening the speaker and making the sounds takes half a second. Before the trip to the full city it is done as soon as a hand comes
  // near the button, so it doesn't hold up the flight. Nothing can be heard until startSound.
  var made = null;
  function makeSound() { if (!made && speaker()) made = window.BLR_SOUND.street(audio, room.night); }
  function startSound() {
    if (sound || !speaker()) return;
    makeSound();
    sound = made; sound.night = room.night;
    sound.fill();
    setInterval(function () { if (isOpen && !muted && !document.hidden) sound.fill(); }, 2500);
  }
  // Under the window there is no mute: lowering the window is what makes it quiet.
  soundBtn.addEventListener('click', function () { hit.focus({ preventScroll: true }); set(false); });
  document.addEventListener('visibilitychange', function () { volume(isOpen ? 1 : 0, 0.4); });

  // ---------- Opening and closing: click the window, press Enter on it, or drag the handle.
  // Until someone does, .is-idle makes the sash lift a little by itself now and then, to show that it slides.
  var touched = false;
  function idle(on) { win.classList.toggle('is-idle', on && !touched); }
  // Stop hinting and carry on from wherever the sash is right now, so a click halfway through a lift doesn't make it jump.
  function takeOver() {
    var at = where();
    touched = true;
    if (win.classList.contains('is-idle')) hold(at, function () { idle(false); });
    return at;
  }
  function where() {
    var sash = el('__sash');
    return clamp(new DOMMatrix(getComputedStyle(sash).transform).m42 / (-0.9068 * sash.offsetHeight), 0, 1);
  }
  // Pin the sash where it is while a class changes, so what comes next starts from there.
  function hold(at, change) {
    win.classList.add('is-still');
    win.style.setProperty('--open', at.toFixed(4));
    change();
    void win.offsetWidth;
    win.classList.remove('is-still');
  }
  // Under a mouse it waits slightly open.
  win.addEventListener('pointerenter', function (e) {
    if (e.pointerType !== 'mouse' || !win.classList.contains('is-idle') || page.classList.contains('blr-intro')) return;
    hold(where(), function () { win.classList.add('is-near'); });
    win.style.removeProperty('--open');
  });
  win.addEventListener('pointerleave', function () { win.classList.remove('is-near'); });
  var waiting = 0, floor = 0, drag = null;
  function slide(open) {
    clearTimeout(waiting); waiting = 0;
    win.style.removeProperty('--open');
    win.classList.toggle('is-open', open);
    soundBtn.hidden = !open;
    hear.classList.toggle('is-off', open);
    volume(open ? 1 : 0, open ? 2.2 : 0.9);
  }
  function shut() { slide(false); }
  function set(open) {
    isOpen = open;
    takeOver();
    floor = 0;
    hit.setAttribute('aria-label', open ? 'Close the window' : 'Open the window and hear Bangalore');
    if (open) { startSound(); slide(true); callBird(); }
    else if (scareBird()) {
      // The sash slips a little, the bird takes fright, and the window only comes down once the sill is clear.
      win.style.setProperty('--open', clamp(where(), ROOMY, 0.94).toFixed(4));
      clearTimeout(waiting);
      waiting = setTimeout(shut, 1700); // In case the drawing is paused and nobody sees it go.
    } else shut();
    if (reduce) still();
  }
  // Nobody gets to touch the bird. It is off before the hand is there, and the window stays open. On wide screens it flies to its branch (trip.js).
  var poked = false;
  hit.addEventListener('pointerdown', function (e) {
    var p = window.BLR_SILL.seat(), k = p.size / 176;
    poked = !reduce && bird.state === 'sit' && Math.hypot(e.clientX - p.x - 6 * k, e.clientY - p.y + 42 * k) < 54 * k;
    if (!poked) return;
    if (sound && !muted) { sound.flee(); if (room.speaker()) window.BLR_SOUND.squawk(room.speaker()); }
    if (window.BLR_TRIP && window.BLR_TRIP.flee(p)) { bird.state = 'away'; return; }
    bird.state = 'out'; bird.t = 0;
    setTimeout(function () { if (isOpen && bird.state === 'away') callBird(); }, 5500);
  });
  hit.addEventListener('click', function () { if (poked) poked = false; else set(!isOpen); });
  // The words under the window do the same. They go once it's open, so the window itself gets the focus.
  hear.addEventListener('click', function () { hit.focus({ preventScroll: true }); set(true); });

  // The pane mirrors the room behind you, and the mirror image shifts a little as the mouse moves past.
  if (!reduce) root.closest('.hero').addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse' || drag) return;
    win.querySelector('.blr__glass i').style.translate = (0.5 - e.clientX / innerWidth) * 5 + '% ' + (0.5 - e.clientY / innerHeight) * 3 + '%';
  });

  function pose() {
    var at = Math.max(drag.at, floor);
    win.style.setProperty('--open', at.toFixed(4));
    volume(at, 0.08);
  }
  lift.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    lift.setPointerCapture(e.pointerId);
    drag = { y: e.clientY, from: isOpen ? 1 : 0, at: isOpen ? 1 : 0, reach: win.offsetHeight * 545 / 930, moved: false, lastT: e.timeStamp, lastY: e.clientY, speed: 0 };
  });
  lift.addEventListener('pointermove', function (e) {
    if (!drag || (!drag.moved && Math.abs(e.clientY - drag.y) < 4)) return;
    if (!drag.moved) { drag.from = takeOver(); startSound(); clearTimeout(waiting); waiting = 0; }
    drag.moved = true;
    win.classList.add('is-drag');
    var dt = e.timeStamp - drag.lastT;
    if (dt > 0) drag.speed = lerp(drag.speed, (drag.lastY - e.clientY) / dt, 0.5);
    drag.lastT = e.timeStamp; drag.lastY = e.clientY;
    drag.at = clamp(drag.from + (drag.y - e.clientY) / drag.reach, 0, 1);
    // Pulling it down scares the bird, and the sash stops above its head until it has gone.
    if (drag.at < 0.92 && scareBird()) floor = ROOMY;
    pose();
  });
  function drop(e) {
    var d = drag;
    if (!d) return;
    drag = null;
    win.classList.remove('is-drag');
    if (!d.moved) { if (e.type === 'pointerup') set(!isOpen); return; }
    void win.offsetWidth;
    // A quick flick wins. Otherwise it stays open once it is past 42% of the way up.
    var flick = e.timeStamp - d.lastT < 90 && Math.abs(d.speed) > 0.4;
    set(flick ? d.speed > 0 : d.at > 0.42);
  }
  lift.addEventListener('pointerup', drop);
  lift.addEventListener('pointercancel', drop);

  // ---------- Drawing: thirty frames a second, sixty while the bird hurries off, and only while the window is on screen
  var seen = true, flying = false, last = 0, looked = 0, time = 40;
  function still() { traffic(40); rain(0); sillFrame(1, 0); }
  function tick(t) {
    requestAnimationFrame(tick);
    if (!seen || document.hidden || flying || t - last < (bird.state === 'out' || bird.state === 'off' ? 14 : 30)) return;
    var dt = Math.min(0.08, (t - last) / 1000);
    last = t; time += dt;
    traffic(time); rain(dt); sillFrame(time, dt);
    if (sound && !muted && isOpen && time % 34 < 0.1 && time > nextMetro) { nextMetro = time + 5; sound.metro(6); }
  }
  function fit() {
    var w = Math.round(sill.clientWidth * Math.min(window.devicePixelRatio || 1, 2));
    if (w && w !== sill.width) { sill.width = w; sill.height = Math.round(w * TALL / WIDE); }
    unit = sill.width / WIDE;
    if (reduce) still();
  }
  new ResizeObserver(fit).observe(sill);
  new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; idle(seen); }).observe(win);

  // ---------- The camera. It moves between the window on the wall (the last frame) and a closer view (the first).
  // For the intro the closer view is through the open gap, with the city filling the screen.
  // With `through` it has gone out through the window: the frame is past the edges of the screen, and the city is `through` times
  // as big as it needs to be to fill it. winX, winY, cityX, cityY: where the middle of each is on the screen then.
  function camera(vw, through, winX, winY, cityX, cityY) {
    var r = win.getBoundingClientRect(), vh = innerHeight;
    // Boxes on screen for parts of the artwork, given in its own units (1200 x 930, sill at y 0).
    var u = r.width / 1200;
    function box(x0, x1, y0, y1) { return { cx: r.left + ((x0 + x1) / 2 + 600) * u, cy: r.top + (740 - (y0 + y1) / 2) * u, w: (x1 - x0) * u, h: (y1 - y0) * u }; }
    var gap = box(-396, 396, -6, 258), view = box(-402, 402, -12, 590), city = { w: view.h * 1.02 * 2000 / 1466, h: view.h * 1.02 };
    var cover = Math.max(vw / city.w, vh / city.h), mx = vw / 2, my = vh / 2;
    var near = cover * (through || 1.03), from = through ? view : gap;
    var k0 = through ? Math.max(vw / view.w, vh / view.h) * PAST : Math.max(vw / gap.w, vh / gap.h) * 1.03;
    // The window grows and shrinks about the one point that never moves.
    var fx = ((through ? winX : mx) - k0 * from.cx) / (1 - k0), fy = ((through ? winY : my) - k0 * from.cy) / (1 - k0);
    if (!through) { cityX = mx; cityY = my; }
    function hold(want, a, b, half) { return b - a > 2 * half ? (a + b) / 2 : clamp(want, b - half, a + half); }
    // How the scene sits inside the window when the window is k times its size and the city size times its own, around cx, cy.
    function inside(k, cx, cy, size) {
      var vx = fx + k * (view.cx - fx), vy = fy + k * (view.cy - fy);
      return 'translate(' + (cx - vx) / k + 'px,' + (cy - vy) / k + 'px) scale(' + size / k + ')';
    }
    // Going through, the city grows with the window at first. It slows down as the frame nears the edges of the screen, and the frame goes on past.
    var end = Math.log(k0), slow = Math.max(0, 2 * Math.log(near) - end);
    function trail(k) { var d = Math.log(k) - slow; return d <= 0 ? k : Math.exp(slow + d - d * d / (2 * (end - slow))); }
    // The window shrinks evenly into place. In the intro the city keeps its size until the glass has caught up with it, which makes it feel far away.
    var frames = [], inner = [], N = 60;
    for (var i = 0; i <= N; i++) {
      var q = i / N, p = q * q * q * (q * (q * 6 - 15) + 10), k = Math.pow(k0, 1 - p), z = smooth(p / 0.85);
      var size = i === N ? 1 : through ? trail(k) : Math.min(k, lerp(near, Math.min(near, k), smooth(p * 1.15 - 0.15)));
      var vx = fx + k * (view.cx - fx), vy = fy + k * (view.cy - fy), hw = k * view.w / 2, hh = k * view.h / 2;
      var cx = hold(lerp(cityX, vx, z), Math.max(0, vx - hw), Math.min(vw, vx + hw), city.w * size / 2);
      var cy = hold(lerp(cityY, vy, z), Math.max(0, vy - hh), Math.min(vh, vy + hh), city.h * size / 2);
      frames.push({ transform: 'translate(' + (1 - k) * (fx - r.left) + 'px,' + (1 - k) * (fy - r.top) + 'px) scale(' + k + ')' });
      inner.push({ transform: inside(k, cx, cy, size) });
    }
    return {
      r: r, vw: vw, vh: vh, w: city.w * near, h: city.h * near, openW: view.w * k0, openH: view.h * k0, frames: frames, inner: inner,
      // Out in the city: the window with its middle at x, y, and the city moved dx, dy from there.
      window: function (x, y) { return 'translate(' + (x - r.left - k0 * (view.cx - r.left)) + 'px,' + (y - r.top - k0 * (view.cy - r.top)) + 'px) scale(' + k0 + ')'; },
      city: function (dx, dy) { return 'translate(' + dx / k0 + 'px,' + dy / k0 + 'px) scale(' + near / k0 + ')'; }
    };
  }

  // ---------- See the full city: the sash goes up out of the way, the camera goes out through the window, and you can look around.
  // out.x and out.y are which way you are looking, from -1 to 1. The markers and the honking autos are in .blr-city, on top of the picture.
  var city = document.querySelector('.blr-city'), enterBtn = el('__enter'), THROUGH = 1.12, PAST = 1.4, OUT = 1900, out = null;
  function part(name) { return city.querySelector('.blr-city__' + name); }
  var beep = part('beep'), tip = part('tip'), spots = [].slice.call(city.querySelectorAll('.blr-city__spot'));
  // How far each thing can move to a side. The window is nearer, so it moves more, but its frame never comes back into view.
  function reach() {
    var s = out.shot;
    function side(open, city, screen) { var all = Math.max(1, (city - screen) / 2 - 1.5), frame = clamp(all * 1.3, 0, (open - screen) / 2 - 2); return [frame, all - frame]; }
    var x = side(s.openW, s.w, s.vw), y = side(s.openH, s.h, s.vh);
    return { winX: x[0], cityX: x[1], winY: y[0], cityY: y[1], x: x[0] + x[1], y: y[0] + y[1] };
  }
  // Where the window and the city are for the way you are looking now.
  function gaze() {
    var s = out.shot, m = reach(), x = s.vw / 2 - out.x * m.winX, y = s.vh / 2 - out.y * m.winY, dx = -out.x * m.cityX, dy = -out.y * m.cityY;
    return { x: x, y: y, dx: dx, dy: dy, cityX: x + dx, cityY: y + dy };
  }
  function shoot() { // measured with the window back in its place
    out.shot = camera(innerWidth, THROUGH, innerWidth / 2, innerHeight / 2, innerWidth / 2, innerHeight / 2);
    var g = gaze();
    return camera(innerWidth, THROUGH, g.x, g.y, g.cityX, g.cityY);
  }
  function lookFrom() { // the first look: at the dome on a tall screen, straight ahead on a wide one
    return { x: innerWidth < innerHeight ? -0.25 : 0, y: 0 };
  }
  // Lock the page without moving anything sideways when its scroll bar goes.
  function lock(on) {
    var bar = innerWidth - page.clientWidth;
    page.style.overflow = on ? 'hidden' : '';
    document.body.style.paddingRight = on && bar ? bar + 'px' : '';
  }
  function measureOut() {
    win.style.transform = scene.style.transform = '';
    out.shot = shoot();
  }
  // The window has small pictures. Larger ones are fetched when a hand comes near the button: the city first, then, once you mean to go,
  // the sharpest city and the vehicles, metro and cut-outs at twice the size (see `closer`).
  var sharp = false;
  function resize() {
    if (!sharp) return;
    scene.querySelectorAll('.blr__city').forEach(function (c) {
      var big = up['city-' + c.dataset.look + '-3000'], want = big && big.ready ? 3000 : 2000;
      if (want === 3000 && c.srcset.indexOf('3000w') < 0) c.srcset += ', ' + big.src + ' 3000w';
      c.sizes = Math.floor(want / (window.devicePixelRatio || 1)) + 'px';
    });
  }
  function sharpen() {
    var pic = scene.querySelector('[data-look="' + look() + '"]'), big = new Image();
    if (sharp || !pic.src) return;
    big.src = pic.src;
    whenReady(big).then(function () { if (!out) { sharp = true; resize(); } });
  }
  function closer() {
    var name = look(), dots = window.devicePixelRatio || 1, wide = Math.max(innerWidth, innerHeight * 2000 / 1466) * THROUGH * dots;
    var list = ['cars-' + name + '-2x', 'mask-near-2x', 'mask-far-2x', 'mask-train-2x', 'train-2x'];
    if (wide > 2050) list.unshift('city-' + name + '-3000');
    list.forEach(function (n) {
      if (up[n]) return;
      if (n.indexOf('city-') < 0 && window.createImageBitmap) {
        // These are drawn on the canvas, so they are unpacked in the background first. A drawing would have to wait for it.
        up[n] = {};
        fetch(PATH + n + '.webp').then(function (r) { return r.blob(); }).then(function (b) { return createImageBitmap(b); })
          .then(function (b) { b.ready = true; up[n] = b; }, function () {});
        return;
      }
      var i = up[n] = picture(n);
      // Not in the middle of the flight: a new picture there would make it stutter.
      whenReady(i).then(function () { i.ready = loaded(i); if (out && out.state === 'there') resize(); });
    });
  }
  // The first time the window grows, the browser has to unpack its pictures at each new size, and the zoom freezes while it does.
  // So a copy too small and faint to see is drawn at those sizes first, for a moment.
  var warmed = -1e9;
  function warm() {
    if (reduce || out || flying || document.hidden || performance.now() - warmed < 20000) return;
    warmed = performance.now();
    sharpen();
    var w = win.offsetWidth, h = win.offsetHeight, box = document.createElement('div');
    box.inert = true;
    box.setAttribute('aria-hidden', 'true');
    box.style.cssText = 'position:fixed;left:0;top:0;width:3px;height:3px;overflow:hidden;opacity:0.01;pointer-events:none';
    [1.5, 2.6, 4].forEach(function (k) {
      var copy = win.cloneNode(true);
      copy.style.cssText = 'position:absolute;left:' + -w * k / 2 + 'px;top:' + -h * k / 2 + 'px;width:' + w + 'px;height:' + h + 'px;transform-origin:0 0;transform:scale(' + k + ')';
      box.appendChild(copy);
    });
    document.body.appendChild(box);
    setTimeout(function () { box.remove(); }, 700);
  }
  function hand() { if (out) return; closer(); warm(); if (!muted) setTimeout(makeSound, 30); }
  enterBtn.addEventListener('pointerenter', hand);
  enterBtn.addEventListener('focus', hand);
  win.addEventListener('pointerenter', warm);
  if (matchMedia('(hover: none)').matches) setTimeout(warm, 3500); // a finger gives no warning
  function goOut() {
    if (out) return;
    var at = lookFrom();
    sharpen(); closer(); warmed = performance.now();
    out = { state: 'going', wasOpen: isOpen, x: at.x, y: at.y, wantX: at.x, wantY: at.y, shot: null };
    lock(true);
    page.classList.add('blr-zoom');
    var from = win.getBoundingClientRect();
    if (from.top < -from.height * 0.6 || from.bottom > innerHeight * 1.6) win.scrollIntoView({ block: 'center' });
    if (!isOpen) {
      isOpen = true; takeOver(); slide(true);
      setTimeout(function () { startSound(); volume(1, 2); }, 60); // making the sounds takes a moment, so the sash gets going first
    }
    touched = true; idle(false);
    floor = 0; scareBird();
    out.shot = shoot();
    detail(true);
    fly(out.shot, true, function () {
      out.state = 'there';
      page.classList.add('blr-there');
      city.hidden = false; tip.classList.remove('is-off');
      caption(); view(0); petals = []; sharp = true; resize();
      if (reduce) still();
      requestAnimationFrame(watch);
      part('exit').focus({ preventScroll: true });
      out.tip = setTimeout(function () { tip.classList.add('is-off'); }, 6500);
    });
  }
  function comeBack() {
    if (!out || out.state !== 'there') return;
    var stay = out.wasOpen;
    clearTimeout(out.tip);
    out.state = 'back';
    pick(null); beep.hidden = true; honked = null;
    city.hidden = true;
    page.classList.remove('blr-there');
    page.classList.add('blr-return');
    win.style.transform = scene.style.transform = '';
    fly(shoot(), false, function () {
      out = null;
      detail(false);
      page.classList.remove('blr-zoom', 'blr-return');
      lock(false);
      // Muted out there means quiet back here too, so the window comes down.
      if (stay && !muted) callBird(); else set(false);
      muted = false;
      enterBtn.focus({ preventScroll: true });
    });
  }
  function fly(shot, outward, then) {
    if (reduce) { then(); return; }
    var how = { duration: OUT, direction: outward ? 'reverse' : 'normal', fill: 'both' };
    var a = win.animate(shot.frames, how), b = scene.animate(shot.inner, how), done = false, wait = outward ? 420 : 0;
    function land() { if (done) return; done = true; then(); a.cancel(); b.cancel(); }
    a.onfinish = land;
    // On the way out the sash goes up first. That is also when the browser draws the window big enough to fly through.
    if (wait) { a.pause(); b.pause(); setTimeout(function () { requestAnimationFrame(function () { a.play(); b.play(); }); }, wait); }
    setTimeout(land, OUT + wait + 1200); // in case the tab went to sleep
  }
  function caption() {
    part('now span').textContent = room.clock() + (room.weather && ', ' + room.weather);
    part('light').textContent = room.night ? 'Day' : 'Night';
    part('mute').textContent = muted ? 'Unmute' : 'Mute';
  }
  function now() { return performance.now() / 1000; }
  function watch(t) {
    if (!out || out.state !== 'there') return;
    requestAnimationFrame(watch);
    view(clamp((t - looked) / 1000, 0.001, 0.05)); looked = t;
  }
  // Every frame while you are out there: ease towards where you want to look, and keep the markers on their buildings.
  function view(dt) {
    var k = reduce ? 1 : 1 - Math.exp(-dt * (out.held ? 26 : 3.4));
    out.x = lerp(out.x, out.wantX, dt ? k : 1); out.y = lerp(out.y, out.wantY, dt ? k : 1);
    var g = gaze(), m = [g.cityX, g.cityY], s = out.shot;
    win.style.transform = s.window(g.x, g.y);
    scene.style.transform = s.city(g.dx, g.dy);
    function put(e, x, y) { e.style.transform = 'translate(' + (m[0] + (x - 0.5) * s.w).toFixed(1) + 'px,' + (m[1] + (y - 0.5) * s.h).toFixed(1) + 'px)'; }
    spots.forEach(function (e) {
      put(e, +e.dataset.x, +e.dataset.y);
      // A note near the edge of the screen opens towards the middle.
      var x = m[0] + (+e.dataset.x - 0.5) * s.w;
      e.style.setProperty('--shift', clamp(s.vw / 2 - x, -(Math.max(0, x - s.vw + 136)), Math.max(0, 136 - x)).toFixed(1) + 'px');
    });
    if (honked) {
      var car = seenCars[honked.id];
      if (!car || now() - honked.t > 1.3) { honked = null; beep.hidden = true; }
      else { beep.hidden = false; put(beep, (car.x + car.w / 2) / W, car.y / H); }
    }
  }
  function pick(e) { spots.forEach(function (s) { s.classList.toggle('is-on', s === e); s.setAttribute('aria-expanded', s === e); }); }

  // Autos, buses and scooters answer when they are tapped. window.js remembers where each one was last drawn.
  var honked = null, seenCars = {};
  function carAt(x, y) {
    var g = gaze(), m = [g.cityX, g.cityY], s = out.shot, px = ((x - m[0]) / s.w + 0.5) * W, py = ((y - m[1]) / s.h + 0.5) * H, best = null;
    Object.keys(seenCars).forEach(function (id) {
      var c = seenCars[id];
      if (time - c.t < 0.2 && px > c.x - 5 && px < c.x + c.w + 5 && py > c.y - 5 && py < c.y + c.h + 5) best = id;
    });
    return best;
  }
  city.addEventListener('pointerdown', function (e) {
    if (e.target.closest('button') || !out) return;
    out.held = { id: e.pointerId, x: e.clientX, y: e.clientY, fromX: out.x, fromY: out.y, moved: false };
    city.setPointerCapture(e.pointerId);
  });
  city.addEventListener('pointermove', function (e) {
    if (!out || out.state !== 'there') return;
    var s = out.shot, h = out.held, m = reach();
    if (h && h.id === e.pointerId) {
      // Pull the city along.
      if (Math.hypot(e.clientX - h.x, e.clientY - h.y) > 6) { h.moved = true; tip.classList.add('is-off'); }
      if (!h.moved) return;
      out.wantX = clamp(h.fromX - (e.clientX - h.x) / Math.max(40, m.x), -1, 1);
      out.wantY = clamp(h.fromY - (e.clientY - h.y) / Math.max(40, m.y), -1, 1);
    } else if (e.pointerType === 'mouse' && !h) {
      city.classList.toggle('is-car', !e.target.closest('button') && !!carAt(e.clientX, e.clientY));
      if (reduce) return;
      out.wantX = clamp((e.clientX / s.vw - 0.5) * 2.2, -1, 1); out.wantY = clamp((e.clientY / s.vh - 0.5) * 2.2, -1, 1);
    }
  });
  function letGo(e) {
    var h = out && out.held;
    if (!h || h.id !== e.pointerId) return;
    out.held = null;
    if (h.moved || e.type !== 'pointerup') return;
    pick(null);
    var id = carAt(e.clientX, e.clientY);
    if (id) { honked = { id: id, t: now() }; tip.classList.add('is-off'); if (sound && !muted) sound.honk(clamp(e.clientX / innerWidth * 2 - 1, -0.8, 0.8), /bus|van/.test(seenCars[id].who)); }
  }
  city.addEventListener('pointerup', letGo);
  city.addEventListener('pointercancel', letGo);
  spots.forEach(function (s) { s.setAttribute('aria-expanded', 'false'); s.addEventListener('click', function () { pick(s.classList.contains('is-on') ? null : s); }); });
  // A marker reached with the Tab key comes into view.
  city.addEventListener('focusin', function (e) {
    if (!out || !e.target.dataset.x || !e.target.matches(':focus-visible')) return;
    var s = out.shot, m = reach();
    out.wantX = clamp((+e.target.dataset.x - 0.5) * s.w / m.x, -1, 1);
    out.wantY = clamp((+e.target.dataset.y - 0.5) * s.h / m.y, -1, 1);
  });
  document.addEventListener('keydown', function (e) {
    if (!out || out.state !== 'there') return;
    var step = { ArrowLeft: [-0.3, 0], ArrowRight: [0.3, 0], ArrowUp: [0, -0.4], ArrowDown: [0, 0.4] }[e.key];
    if (e.key === 'Escape') comeBack();
    else if (step) { e.preventDefault(); out.wantX = clamp(out.wantX + step[0], -1, 1); out.wantY = clamp(out.wantY + step[1], -1, 1); }
  });
  enterBtn.addEventListener('click', goOut);
  part('exit').addEventListener('click', comeBack);
  part('light').addEventListener('click', function () { document.querySelector('.cord').click(); }); // the same switch as the cord
  part('mute').addEventListener('click', function () { muted = !muted; volume(isOpen ? 1 : 0, 0.5); caption(); });
  room.onChange(function () { if (out) { caption(); closer(); } resize(); });
  addEventListener('resize', function () { if (out && out.state === 'there') { measureOut(); view(0); } });

  // ---------- The intro, once per visit: you start out over the city, then the camera backs in through the open window.
  // The page adds .blr-intro before its first paint (see room_gate in _source/build.py).
  // A soft copy of the city covers the screen until the real one has loaded. After 3 seconds it clears itself (blr-clear in site.css) and there is no intro.
  // At the end of the About film you come out of a painting of this city: the cover is that painting, and it turns into the real one while the camera already moves.
  var painted = page.classList.contains('blr-paint'), HOLD = painted ? 40 : 300, MOVE = painted ? 1700 : 2100;
  function leaveIntro() {
    page.classList.remove('blr-intro', 'blr-going', 'blr-landed', 'blr-paint'); room.dropIn();
    if (painted) dispatchEvent(new Event('resize')); // the scrollbar is back
    painted = false;
  }
  function intro(pic) {
    var done = false, moves = [];
    win.classList.add('is-still', 'is-open');
    function end() {
      if (done) return;
      done = true; flying = false;
      moves.forEach(function (m) { m.cancel(); });
      // Skipped before it began: the window is simply shut, with nothing sliding.
      if (!isOpen && !page.classList.contains('blr-going')) { win.classList.remove('is-open'); void win.offsetWidth; }
      leaveIntro();
      win.classList.remove('is-still');
      if (!isOpen) win.classList.remove('is-open');
      removeEventListener('keydown', skip); removeEventListener('wheel', skip); removeEventListener('touchmove', skip); removeEventListener('resize', end);
    }
    // Any key, scroll, swipe or click goes straight to the page. But whoever scrolled through the end of the About film is often still
    // scrolling when they get here: that doesn't count until the camera is on its way and there has been a short pause.
    var hush = painted ? Infinity : 0;
    function skip(e) {
      var n = performance.now();
      if (n < hush && (e.type !== 'keydown' || /^Arrow/.test(e.key))) { hush = Math.max(hush, n + 300); return; }
      end();
    }
    addEventListener('keydown', skip); addEventListener('wheel', skip, { passive: true }); addEventListener('touchmove', skip, { passive: true }); addEventListener('resize', end);
    cover.addEventListener('click', end);
    cover.addEventListener('animationend', end);
    if (getComputedStyle(cover).visibility === 'hidden') { end(); return; }
    // Opened unseen while the About film ends (see room_gate in _source/build.py): everything is made ready, and it begins when somebody is here.
    var here = !document.prerendering ? null : new Promise(function (go) { document.addEventListener('prerenderingchange', function () {
      if (!page.classList.contains('blr-intro')) { painted = false; end(); return; } // they came through the menu
      try { sessionStorage.setItem('blr', '1'); } catch (e) {} go();
    }, { once: true }); });

    Promise.all([pic, el('__frame'), el('__sash img')].map(whenReady).concat([cars[look()], crowd[look()], maskNear, maskFar].map(whenFlat))).then(function () { return here; }).then(function () {
      if (done) return;
      var shot = camera(page.clientWidth), r = shot.r;
      // The city didn't load, or the window sits too far down a small screen: skip it.
      if (!loaded(pic) || scrollY > 4 || r.top + r.height * 0.55 > innerHeight) { end(); return; }
      page.classList.add('blr-going');
      if (hush) hush = performance.now() + 900;
      traffic(time);
      var timing = { duration: MOVE, delay: HOLD, fill: 'both' };
      moves.push(win.animate(shot.frames, timing), scene.animate(shot.inner, timing));
      moves[0].onfinish = end;
      // Each step waits for the camera itself, not a timer, so a slow device stays in step.
      var steps = [
        [HOLD - 50, function () { flying = true; }],
        [HOLD + MOVE * 0.66, function () { page.classList.add('blr-landed'); room.dropIn(); }],
        // The sash slides shut as the camera settles.
        [HOLD + MOVE * 0.72, function () { flying = false; win.classList.remove('is-still'); void win.offsetWidth; if (!isOpen) win.classList.remove('is-open'); }]
      ];
      function follow() {
        if (done) return;
        while (steps.length && moves[0].currentTime >= steps[0][0]) steps.shift()[1]();
        requestAnimationFrame(follow);
      }
      // Hold the first frame still behind the cover until it has been painted, then lift the cover and go.
      moves.forEach(function (m) { m.pause(); m.currentTime = 0; });
      requestAnimationFrame(function () { requestAnimationFrame(function () { requestAnimationFrame(function () {
        if (done) return;
        cover.classList.add('is-clear');
        moves.forEach(function (m) { m.play(); });
        follow();
      }); }); });
    });
  }

  fit();
  var first = dress();
  if (page.classList.contains('blr-intro') && !reduce) {
    try { sessionStorage.setItem('blr', '1'); } catch (e) {}
    intro(first);
  } else leaveIntro();
  if (!reduce) requestAnimationFrame(tick);
  else [maskNear, maskFar, train, maskTrain, birdPic].forEach(function (i) { whenLoaded(i).then(still); });
})();
