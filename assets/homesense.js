// HomeSense case study: a phone that plays through the app by itself, and close-ups of single features.
// Everything is drawn for this site with sample data. Nothing here is the client's real app.
// Each [data-hs] gets a phone and a script from SHOWS. A script only moves on while it is on screen and not paused.
// With reduced motion it shows one still screen, and plays only if someone presses Play.
(function () {
  var hosts = document.querySelectorAll('[data-hs]');
  if (!hosts.length) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function each(list, fn) { Array.prototype.forEach.call(list, fn); }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

  // ---------------------------------------------------------------- icons and the home

  var SHAPES = {
    router: '<rect x="3.5" y="13.5" width="17" height="6" rx="2"/><path d="M8 13.5V7M16 13.5V7M7.5 16.5h.01M11 16.5h5.5"/>',
    tv: '<rect x="3.5" y="5" width="17" height="11.5" rx="2"/><path d="M8.5 20h7"/>',
    speaker: '<rect x="6.5" y="3.5" width="11" height="17" rx="3"/><circle cx="12" cy="14.5" r="2.8"/><path d="M12 7.5h.01"/>',
    lamp: '<path d="M8 4h8l3 8.5H5zM12 12.5V20M8.5 20h7"/>',
    printer: '<path d="M7 9V4h10v5M7 16.5H5A1.5 1.5 0 0 1 3.5 15v-4.5A1.5 1.5 0 0 1 5 9h14a1.5 1.5 0 0 1 1.5 1.5V15a1.5 1.5 0 0 1-1.5 1.5h-2"/><path d="M7 14h10v6H7z"/>',
    home: '<path d="M4 11l8-7 8 7v8.5a.5.5 0 0 1-.5.5h-15a.5.5 0 0 1-.5-.5zM9.5 20v-6h5v6"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5.2l3.3 2"/>',
    dials: '<path d="M4 8h9M17 8h3M4 16h3M11 16h9"/><circle cx="15" cy="8" r="2"/><circle cx="9" cy="16" r="2"/>',
    bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15zM10 21h4"/>',
    back: '<path d="M14.5 5.5L8 12l6.5 6.5"/>',
    next: '<path d="M9.5 5.5L16 12l-6.5 6.5"/>',
    tick: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    alert: '<path d="M12 4l9 15.5H3zM12 10v4.2M12 17h.01"/>',
    person: '<circle cx="12" cy="6" r="2.5"/><path d="M12 9.5v5M12 14.5l-3 6M12 14.5l3 6M8 12.5l4-2 4 2"/>',
    dog: '<path d="M3 8.5l2.5-3 2 2.5h7L17 6l1 3.5 3 1v2.5h-3L17 20h-2.5v-4.5H9V20H6.5V11z"/>',
    cat: '<path d="M6 20V8l1.5-3.5L10 7h4l2.5-2.5L18 8v12zM10 12h.01M14 12h.01M11 15h2"/>',
    curtain: '<path d="M3.5 4h17M5 4v16c3-1 5-6 5-16M19 4v16c-3-1-5-6-5-16"/>'
  };
  function icon(n) { return '<svg class="hx-i" viewBox="0 0 24 24" aria-hidden="true">' + SHAPES[n] + '</svg>'; }

  // The plan is 280 by 236. Each room has one device, and its signal runs to the router in the hallway.
  var ROUTER = [150, 120];
  var ROOMS = [
    { id: 'living', name: 'Living room', x: 0, y: 0, w: 160, h: 100, at: [22, 56], dev: 'Living room TV', icon: 'tv', bars: 4 },
    { id: 'kitchen', name: 'Kitchen', x: 160, y: 0, w: 120, h: 100, at: [262, 74], dev: 'Kitchen speaker', icon: 'speaker', bars: 4 },
    { id: 'hallway', name: 'Hallway', x: 0, y: 100, w: 280, h: 40, at: null, dev: 'Hallway router', icon: 'router', bars: 4 },
    { id: 'bedroom', name: 'Bedroom', x: 0, y: 140, w: 130, h: 96, at: [18, 172], dev: 'Bedroom lamp', icon: 'lamp', bars: 3 },
    { id: 'study', name: 'Study', x: 130, y: 140, w: 150, h: 96, at: [262, 214], dev: 'Study printer', icon: 'printer', bars: 3 }
  ];
  var BY = {};
  ROOMS.forEach(function (r) { BY[r.id] = r; });
  function the(id) { return 'the ' + BY[id].name.toLowerCase(); }
  // Sofa, rug, table, television. Kitchen worktop, hob, sink, table. Bed, wardrobe, lamp table. Desk, chair, shelves. Door swings.
  var FURNITURE = 'M52 74h62a5 5 0 0 1 5 5v14H47V79a5 5 0 0 1 5-5zM47 82h72M83 74v8M58 46h50v16H58zM14 36v40M18 36v40' +
    'M172 8h100v14H172zM250 22v52M272 22v52M250 74h22M180 11h8v8h-8zM194 11h8v8h-8zM222 11h16v8h-16zM192 50h30v22h-30zM198 44h18M198 78h18' +
    'M38 180h54v48H38zM38 194h54M43 183h20v8H43zM67 183h20v8H67zM10 164h16v16H10zM108 172h14v56h-14zM108 200h14' +
    'M196 210h52v16h-52zM214 200a8 8 0 0 1 16 0M142 172h10v52h-10zM142 189h10M142 206h10M254 204h16v20h-16z' +
    'M160 35a27 27 0 0 1 27 27M70 100a30 30 0 0 1 30-30M46 140a30 30 0 0 0 30 30M180 140a30 30 0 0 0 30 30';

  // The floor plan with its signals. A signal bends for movement in its own room, and a little for the hallway it crosses.
  var made = 0;
  function plan(p, host) {
    var id = 'hx' + (++made), want = {}, amp = {}, off = {}, grow = {}, full = {}, now = 0;
    var wired = ROOMS.filter(function (r) { return r.at; });
    ROOMS.forEach(function (r) { want[r.id] = amp[r.id] = 0; grow[r.id] = full[r.id] = 1; });
    host.classList.add('hx-plan');
    host.innerHTML = '<svg viewBox="0 0 280 236"><defs><radialGradient id="' + id + 'g"><stop offset="0" stop-color="#ffd21f" stop-opacity=".5"/><stop offset=".5" stop-color="#ffd21f" stop-opacity=".17"/><stop offset="1" stop-color="#ffd21f" stop-opacity="0"/></radialGradient>' +
      ROOMS.map(function (r) { return '<clipPath id="' + id + r.id + '"><rect x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '"/></clipPath>'; }).join('') + '</defs>' +
      '<rect class="hx-floor" x="1" y="1" width="278" height="234" rx="7"/>' +
      ROOMS.map(function (r) {
        return '<g class="hx-room" clip-path="url(#' + id + r.id + ')"><rect x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '"/><circle cx="' + (r.id === 'hallway' ? 84 : r.x + r.w / 2) + '" cy="' + (r.y + r.h / 2 + 4) + '" r="' + (r.id === 'hallway' ? 84 : 86) + '" fill="url(#' + id + 'g)"/></g>';
      }).join('') + '<path class="hx-things" d="' + FURNITURE + '"/>' +
      '<path class="hx-walls" d="M8 1h264a7 7 0 0 1 7 7v220a7 7 0 0 1-7 7H8a7 7 0 0 1-7-7V8a7 7 0 0 1 7-7zM160 1v34M160 62v38M1 100h69M100 100h92M222 100h57M1 140h45M76 140h104M210 140h69M130 140v95"/>' +
      wired.map(function (r) { return '<g class="hx-sig"><path/><path/><path/><circle cx="' + r.at[0] + '" cy="' + r.at[1] + '" r="3.6"/></g>'; }).join('') +
      '<g class="hx-hub"><circle cx="150" cy="120" r="9"/><circle cx="150" cy="120" r="5"/></g>' +
      ROOMS.map(function (r) { return '<text x="' + (r.x + (r.id === 'bedroom' ? 34 : 10)) + '" y="' + (r.id === 'hallway' ? 124 : r.id === 'kitchen' ? 38 : r.y + 18) + '">' + r.name + '</text>'; }).join('') + '</svg>';
    var glow = {}, sig = {};
    each(host.querySelectorAll('.hx-room'), function (g, i) { glow[ROOMS[i].id] = g; });
    each(host.querySelectorAll('.hx-sig'), function (g, i) { sig[wired[i].id] = { box: g, lines: g.querySelectorAll('path') }; });
    p.draw(host, function (dt) {
      now += dt;
      ROOMS.forEach(function (r) {
        amp[r.id] += (want[r.id] - amp[r.id]) * Math.min(1, dt * (want[r.id] > amp[r.id] ? 7 : 2.2));
        grow[r.id] += clamp(full[r.id] - grow[r.id], -dt * 9, dt * 2.6);
        glow[r.id].style.setProperty('--on', amp[r.id].toFixed(3));
      });
      wired.forEach(function (r) {
        var power = Math.max(amp[r.id], amp.hallway * 0.5), size = off[r.id] ? 0 : 0.9 + power * 6.5, end = grow[r.id];
        var dx = r.at[0] - ROUTER[0], dy = r.at[1] - ROUTER[1], len = Math.sqrt(dx * dx + dy * dy), n = Math.round(len / 3.4), d = '';
        for (var i = 0; i <= n; i++) {
          var k = i / n * end, a = k * len, w = size * Math.sin(Math.PI * k) * (Math.sin(a * 0.19 - now * 4.2) + power * 0.5 * Math.sin(a * 0.43 + now * 8));
          d += (i ? 'L' : 'M') + (ROUTER[0] + dx * k - dy / len * w).toFixed(1) + ' ' + (ROUTER[1] + dy * k + dx / len * w).toFixed(1);
        }
        each(sig[r.id].lines, function (l) { l.setAttribute('d', d); });
        sig[r.id].box.style.setProperty('--hot', power.toFixed(2));
        sig[r.id].box.classList.toggle('is-there', end > 0.98);
      });
    });
    return {
      stir: function (room, power) { ROOMS.forEach(function (r) { want[r.id] = r.id === room ? (power || 1) : 0; }); },
      calm: function () { ROOMS.forEach(function (r) { want[r.id] = 0; }); },
      hide: function () { ROOMS.forEach(function (r) { grow[r.id] = full[r.id] = 0; }); },
      find: function (room) { full[room] = 1; },
      lose: function (room) { off[room] = true; if (sig[room]) sig[room].box.classList.add('is-off'); }
    };
  }

  // The live signal, newest on the right. The dashed lines mark what a quiet home looks like.
  function trace(p, host, power) {
    var n = 100, line = [], phase = 0, rest = 0;
    function sample() {
      phase += 0.4;
      return 42 + (2 + power() * 25) * (Math.sin(phase * 2.1) * 0.55 + Math.sin(phase * 3.7 + 1) * 0.3 + (Math.random() - 0.5) * 0.4);
    }
    for (var i = 0; i < n; i++) line.push(sample());
    host.innerHTML = '<svg viewBox="0 0 270 84" preserveAspectRatio="none"><path class="hx-trace__band" d="M0 34h270M0 50h270"/><path class="hx-trace__glow"/><path/></svg>';
    var paths = host.querySelectorAll('path:not(.hx-trace__band)');
    p.draw(host, function (dt) {
      for (rest += Math.min(dt, 0.1) * 36; rest >= 1; rest--) { line.shift(); line.push(sample()); }
      var d = 'M' + line.map(function (y, i) { return ((i - rest) * 270 / (n - 2)).toFixed(1) + ' ' + y.toFixed(1); }).join('L');
      each(paths, function (l) { l.setAttribute('d', d); });
    });
  }

  // ---------------------------------------------------------------- the screens

  var LEVELS = ['Very low', 'Low', 'Balanced', 'High', 'Very high'];
  var MOVES = [['person', 'A person walking', 1], ['dog', 'A child or a large dog', 3], ['cat', 'A cat', 4], ['curtain', 'A curtain in a breeze', 5]];
  var DAYS = [['Today', [['kitchen', 'While you were away', '2:14 pm', 1], ['hallway', 'You left home', '8:10 am'], ['kitchen', 'About 12 minutes', '7:42 am'], ['bedroom', 'About 5 minutes', '7:05 am']]],
    ['Yesterday', [['living', 'About 40 minutes', '9:30 pm'], ['study', 'About 1 hour', '6:15 pm'], ['kitchen', 'About 10 minutes', '6:02 pm']]]];
  function top(title, back) { return '<div class="hx-top">' + (back ? '<span class="hx-back">' + icon('back') + '</span>' : '') + '<p class="hx-t">' + title + '</p></div>'; }
  function row(i, name, sub, end, cls) { return '<div class="hx-row ' + (cls || '') + '">' + icon(i) + '<span><b>' + name + '</b>' + sub + '</span>' + (end || '') + '</div>'; }
  function button(text, cls) { return '<div class="hx-btn ' + (cls || '') + '">' + text + '</div>'; }
  function bars(n) { return '<i class="hx-bars" data-n="' + n + '"><i></i><i></i><i></i><i></i></i>'; }
  function log(list) { return list.map(function (e) { return row(BY[e[0]].icon, BY[e[0]].name, e[1], '<time>' + e[2] + '</time>', e[3] ? 'is-new' : ''); }).join(''); }

  var SCREENS = {
    welcome: function () { return '<div class="hx-map"></div><div class="hx-mid"><p class="hx-t">Your Wi-Fi can feel movement</p><p>HomeSense uses the devices you already own. No cameras.</p></div>' + button('Find my devices'); },
    scan: function () { return '<p class="hx-t hx-count">Looking for devices</p><div class="hx-map"></div><div class="hx-rows"></div>' + button('Use these 5 devices', 'is-waiting'); },
    test: function () { return '<p class="hx-t">Now walk into a room</p><p class="hx-lead">HomeSense will tell you when it feels you.</p><div class="hx-map"></div>' + button('Skip the test', 'hx-btn--quiet'); },
    home: function () {
      return '<div class="hx-top"><p class="hx-t">Home</p><div class="hx-seg"><span>In</span><span class="is-on">Away</span></div></div><div class="hx-card"><b>All quiet</b><span>No movement since 8:10 am</span></div>' +
        '<div class="hx-map"></div><p class="hx-h">Earlier today</p><div class="hx-rows">' + log(DAYS[0][1].slice(1, 3)) + '</div>';
    },
    live: function () {
      return top('Movement in the kitchen', true) + '<p class="hx-lead">Started <span class="hx-since">3</span> seconds ago.</p><div class="hx-trace"></div>' +
        '<dl class="hx-facts"><div><dt>Where</dt><dd>Kitchen</dd></div><div><dt>Started</dt><dd>2:14 pm</dd></div><div><dt>Moves like</dt><dd>A person walking</dd></div></dl>' + button('That was me') + button('See the history', 'hx-btn--quiet');
    },
    history: function () {
      return top('History') + '<div class="hx-chips"><span class="is-on">All rooms</span><span>Living room</span><span>Kitchen</span><span>Hallway</span></div><div class="hx-day">' +
        [7.1, 7.7, 8.2, 14.2].map(function (h) { return '<i style="left:' + h / 24 * 100 + '%"></i>'; }).join('') + '<span>12 am</span><span>12 pm</span><span>12 am</span></div><div class="hx-log">' +
        DAYS.map(function (d) { return '<p class="hx-h">' + d[0] + '</p><div class="hx-rows">' + log(d[1]) + '</div>'; }).join('') + '</div>';
    },
    lock: function () {
      return '<div class="hx-lock"><p>Tuesday 22 December</p><strong>2:14</strong></div><div class="hx-push"><p class="hx-push__app">' + icon('home') + 'HomeSense<time>now</time></p><b>Movement in the kitchen</b><p class="hx-push__text"><span>Started at 2:14 pm.</span> <span>You are away, so nobody should be home.</span></p></div>';
    },
    settings: function () { return top('Settings') + '<div class="hx-rows">' + row('dials', 'Sensitivity', 'Balanced', icon('next')) + row('router', 'Devices', 'All 5 online', icon('next')) + row('bell', 'Notifications', 'On when you are away', icon('next')) + row('home', 'Setup', 'Add a device or a room', icon('next')) + '</div>'; },
    sense: function () {
      return top('Sensitivity', true) + '<div class="hx-sense"><p class="hx-sense__now"></p><div class="hx-slider"><i></i></div><p class="hx-sense__ends"><span>Fewer alerts</span><span>More alerts</span></p></div><p class="hx-h">This will alert you</p><div class="hx-rows hx-moves">' +
        MOVES.map(function (m) { return '<div class="hx-row">' + icon(m[0]) + '<span><b>' + m[1] + '</b></span><em></em></div>'; }).join('') + '</div>';
    },
    devices: function (s) {
      return top('Devices', true) + '<div class="hx-rows">' + ROOMS.map(function (r) { var bad = s.fault && r.id === 'study'; return row(r.icon, r.dev, bad ? 'Offline. Tap to fix' : 'Covers ' + the(r.id), bad ? icon('alert') : bars(r.bars), bad ? 'is-bad' : ''); }).join('') +
        '</div><p class="hx-h">Works with</p><div class="hx-rows">' + row('lamp', 'Lights', 'On when you come home', '<i class="hx-switch is-on"></i>') + row('speaker', 'Voice assistant', 'Ask if it is quiet', '<i class="hx-switch"></i>') + '</div>';
    },
    old: function () { return top('Home') + '<div class="hx-old">' + icon('alert') + '<b>Error</b><p>Something went wrong. Please try again later.</p></div>' + button('OK', 'hx-btn--quiet'); },
    error: function () {
      return top('Home') + '<div class="hx-fault"><b>The study isn\'t covered</b><p>The printer lost Wi-Fi at 1:50 pm.</p></div><div class="hx-still">' + icon('tick') + '<span>The other four rooms still work.</span></div>' +
        '<p class="hx-h">How to fix it</p><ol class="hx-steps"><li>Check the printer is switched on.</li><li>Move it closer to the router.</li></ol>' + button('Try again');
    },
    fixed: function () { return top('Home') + '<div class="hx-fault is-ok"><b>All five rooms are covered</b><p>The printer is back on your Wi-Fi.</p></div><div class="hx-map"></div>' + button('Done'); }
  };
  var TAB = { home: 0, live: 0, old: 0, error: 0, fixed: 0, history: 1, settings: 2, sense: 2, devices: 2 };

  // ---------------------------------------------------------------- the phone, its camera and the finger

  var W = 334, H = 698, INNER = 312;
  function phone(host) {
    host.innerHTML = '<div class="hx-phone"><i class="hx-key"></i><i class="hx-key"></i><i class="hx-key"></i><i class="hx-key"></i><div class="hx-screen">' +
      '<div class="hx-status"><span>2:14</span><i class="hx-cell"><i></i><i></i><i></i><i></i></i><svg viewBox="0 0 24 24"><path d="M3.5 10a12.5 12.5 0 0 1 17 0M7 13.7a7.5 7.5 0 0 1 10 0M10.5 17.3a2.5 2.5 0 0 1 3 0"/></svg><i class="hx-power"></i></div><i class="hx-island"></i>' +
      '<div class="hx-view"></div><div class="hx-bar">' + [['home', 'Home'], ['clock', 'History'], ['dials', 'Settings']].map(function (b) { return '<span>' + icon(b[0]) + b[1] + '</span>'; }).join('') + '</div><b class="hx-swipe"></b><i class="hx-touch"></i></div><i class="hx-glass"></i></div>';
    var body = host.querySelector('.hx-phone'), screen = host.querySelector('.hx-screen'), view = host.querySelector('.hx-view'), bar = host.querySelector('.hx-bar'), dot = host.querySelector('.hx-touch');
    var draws = [], waits = [], now = 0, aim = null, p;
    function put() {
      var w = host.clientWidth, h = host.clientHeight, zoom = Math.min(1.9, w * (w < 640 ? 0.95 : 0.6) / W), k = aim ? zoom * aim[1] : Math.min(1, (h - 48) / H), y = (h - H * k) / 2;
      if (aim) y = Math.min(30, Math.max(h - 30 - H * k, h / 2 - aim[0] * k));
      body.style.transform = 'translate(-50%, ' + y.toFixed(1) + 'px) scale(' + k.toFixed(4) + ')';
    }
    function find(q) { return typeof q === 'string' ? view.lastElementChild.querySelector(q) || bar.querySelector(q) : q; }
    p = {
      s: {},
      find: find,
      draw: function (el, fn) { draws.push({ el: el, fn: fn }); fn(0); },
      wait: function (ms) { return new Promise(function (done) { waits.push([now + ms, done]); }); },
      // One frame. Drawings whose screen is gone drop out.
      step: function (dt) {
        now += dt * 1000;
        waits = waits.filter(function (w) { if (w[0] > now) return true; w[1](); return false; });
        draws = draws.filter(function (d) { if (!d.el.isConnected) return false; d.fn(dt); return true; });
      },
      // Point the camera at a height on the phone (0 to 698). With nothing it steps back and shows the whole phone.
      look: function (y, zoom, jump) {
        aim = y ? [y, zoom || 1] : null;
        body.classList.toggle('is-cut', !!jump);
        put();
        if (jump) { void body.offsetWidth; body.classList.remove('is-cut'); }
      },
      // how: 'push' slides in from the right, 'back' from the left, nothing fades.
      screen: function (name, how) {
        var old = view.lastElementChild, next = document.createElement('div');
        each(view.querySelectorAll('.is-out'), function (o) { o.remove(); });
        next.className = 'hx-body hx-body--' + name + ' ' + (old ? 'in-' + (how || 'fade') : '');
        next.innerHTML = SCREENS[name](p.s);
        if (old) { old.classList.add('is-out', 'out-' + (how || 'fade')); p.wait(420).then(function () { old.remove(); }); }
        view.appendChild(next);
        bar.hidden = !(name in TAB);
        each(bar.children, function (b, i) { b.classList.toggle('is-on', TAB[name] === i); });
        var map = next.querySelector('.hx-map'), sig = next.querySelector('.hx-trace');
        p.map = map ? plan(p, map) : null;
        if (sig) trace(p, sig, function () { return 0.72 + 0.28 * Math.sin(now / 700); });
        if (name === 'sense') p.level(p.s.level || 3);
      },
      level: function (v) {
        p.s.level = v;
        find('.hx-sense__now').textContent = LEVELS[v - 1];
        find('.hx-slider').style.setProperty('--at', (v - 1) / 4);
        each(view.lastElementChild.querySelectorAll('.hx-moves .hx-row'), function (r, i) { var on = v >= MOVES[i][2]; r.classList.toggle('is-on', on); r.lastChild.textContent = on ? 'Yes' : 'No'; });
      },
      to: function (q, dx) {
        var r = find(q).getBoundingClientRect(), s = screen.getBoundingClientRect(), k = s.width / INNER;
        dot.style.left = ((r.left + r.width / 2 - s.left) / k + (dx || 0)).toFixed(1) + 'px';
        dot.style.top = ((r.top + r.height / 2 - s.top) / k).toFixed(1) + 'px';
      },
      tap: async function (q, dx) {
        p.to(q, dx);
        dot.classList.add('is-near');
        await p.wait(560);
        var t = find(q);
        dot.classList.add('is-down'); t.classList.add('is-pressed');
        await p.wait(150);
        dot.classList.remove('is-down', 'is-near'); t.classList.remove('is-pressed');
        await p.wait(90);
      },
      slide: async function (v) {
        dot.classList.add('is-near'); p.to('.hx-slider i');
        await p.wait(480);
        dot.classList.add('is-down');
        while (p.s.level !== v) { p.level(p.s.level + (v > p.s.level ? 1 : -1)); await p.wait(430); p.to('.hx-slider i'); }
        await p.wait(160);
        dot.classList.remove('is-down', 'is-near');
      },
      alert: function (room) {
        var c = find('.hx-card');
        c.classList.toggle('is-hot', !!room);
        c.innerHTML = room ? '<b>Movement in ' + the(room) + '</b><span>You are away. Tap to look closer.</span>' : '<b>All quiet</b><span>Last movement a moment ago</span>';
        if (room) p.map.stir(room); else p.map.calm();
      },
      say: function () {}, tag: function () {}
    };
    new ResizeObserver(put).observe(host);
    return p;
  }

  // ---------------------------------------------------------------- the scripts

  async function finds(p, gap) {
    var list = p.find('.hx-rows'), count = p.find('.hx-count'), n = 0;
    p.map.hide();
    await p.wait(700);
    for (var id of ['hallway', 'living', 'kitchen', 'bedroom', 'study']) {
      p.map.find(id);
      await p.wait(gap * 0.45);
      list.insertAdjacentHTML('beforeend', row(BY[id].icon, BY[id].dev, 'Covers ' + the(id), icon('tick'), 'is-found'));
      count.textContent = ++n === 1 ? '1 device found' : n + ' devices found';
      await p.wait(gap * 0.55);
    }
    p.find('.hx-btn').classList.remove('is-waiting');
  }
  function found(p) {
    ROOMS.forEach(function (r) { p.find('.hx-rows').insertAdjacentHTML('beforeend', row(r.icon, r.dev, 'Covers ' + the(r.id), icon('tick'))); });
    p.find('.hx-count').textContent = '5 devices found';
    p.find('.hx-btn').classList.remove('is-waiting');
  }
  async function count(p, secs) {
    for (var i = 0; i < secs; i++) { await p.wait(1000); var el = p.find('.hx-since'); if (el) el.textContent = +el.textContent + 1; }
  }

  var SHOWS = {
    // The whole app, from first setup to the settings, in under a minute.
    tour: {
      poster: function (p) { p.screen('home'); p.alert('kitchen'); p.say('Away mode', 'One look tells you if home is quiet while you are out.'); },
      play: async function (p) {
        p.s = { level: 3 };
        p.screen('welcome'); p.say('Setup', 'It starts with the devices already on your Wi-Fi.');
        await p.wait(2400); await p.tap('.hx-btn');
        p.screen('scan', 'push'); await finds(p, 640);
        await p.wait(900); await p.tap('.hx-btn');
        p.screen('test', 'push'); p.say('A quick test', 'You walk into a room and see it feel you, before you ever rely on it.');
        await p.wait(1500); p.map.stir('kitchen'); await p.wait(350);
        p.find('.hx-lead').innerHTML = '<b>Felt you in the kitchen.</b> It works.';
        var b = p.find('.hx-btn'); b.textContent = 'Go to my home'; b.classList.remove('hx-btn--quiet');
        await p.wait(2200); p.map.calm(); await p.tap('.hx-btn');
        p.screen('home'); p.say('Away mode', 'One look tells you if home is quiet while you are out.');
        await p.wait(2600); p.alert('kitchen'); p.say('Live motion', 'Something moves. You see where, and what usually moves like that.');
        await p.wait(2000); await p.tap('.hx-card');
        p.screen('live', 'push'); await count(p, 4); await p.tap('.hx-btn--quiet');
        p.screen('history', 'push'); p.say('History', 'One alert, next to what a normal day looks like.');
        await p.wait(1700); p.find('.hx-log').classList.add('is-up'); await p.wait(2000);
        await p.tap('.hx-bar span:nth-child(3)');
        p.screen('settings'); p.say('Settings', 'Everything you set once, away from what you check every day.');
        await p.wait(1000); await p.tap('.hx-row:nth-child(1)');
        p.screen('sense', 'push'); p.say('Sensitivity', 'Each level tells you what it will alert you to.');
        await p.wait(1100); await p.slide(4); await p.wait(700); await p.slide(2); await p.wait(700); await p.slide(3); await p.wait(700);
        await p.tap('.hx-back');
        p.screen('settings', 'back'); await p.wait(700); await p.tap('.hx-row:nth-child(2)');
        p.screen('devices', 'push'); p.say('Devices', 'What is connected, and which room it covers.');
        await p.wait(3200);
      }
    },
    // Someone walks through the home.
    walk: {
      poster: function (p) { p.screen('home'); p.alert('kitchen'); p.look(270, 0.9, true); },
      play: async function (p) {
        p.screen('home'); p.look(); await p.wait(1300);
        p.look(270, 0.9); await p.wait(1700);
        for (var id of ['hallway', 'kitchen', 'living', 'hallway', 'bedroom']) { p.alert(id); await p.wait(id === 'hallway' ? 1300 : 2300); }
        p.alert(); await p.wait(2600);
      }
    },
    // One alert, improved one answer at a time.
    words: {
      poster: function (p) { p.screen('lock'); p.look(318, 1, true); },
      play: async function (p) {
        p.screen('lock');
        var box = p.find('.hx-push'), title = box.querySelector('b'), parts = box.querySelectorAll('.hx-push__text span');
        title.textContent = 'Motion detected'; parts[0].hidden = parts[1].hidden = true; box.classList.add('is-away');
        p.look(); await p.wait(900); box.classList.remove('is-away'); await p.wait(900);
        p.look(318); p.tag('Where is it? When? Should I worry?'); await p.wait(2900);
        p.tag('Where'); title.innerHTML = '<mark>Movement in the kitchen</mark>'; await p.wait(2300);
        p.tag('When'); parts[0].hidden = false; parts[0].innerHTML = '<mark>Started at 2:14 pm.</mark>'; await p.wait(2300);
        p.tag('Should I worry?'); parts[1].hidden = false; parts[1].innerHTML = '<mark>You are away, so nobody should be home.</mark>'; await p.wait(3800);
        p.tag('');
      }
    },
    setup: {
      poster: function (p) { p.screen('scan'); found(p); p.look(270, 1, true); },
      play: async function (p) {
        p.screen('scan'); p.look(); p.map.hide(); await p.wait(1100);
        p.look(240, 0.9); await finds(p, 1050); p.look(430); await p.wait(2300);
        await p.tap('.hx-btn'); p.screen('test', 'push'); p.look(215); await p.wait(1600);
        for (var id of ['living', 'study']) { p.map.stir(id); p.find('.hx-lead').innerHTML = '<b>Felt you in ' + the(id) + '.</b> It works.'; await p.wait(2300); }
        p.map.calm(); await p.wait(1000);
      }
    },
    live: {
      poster: function (p) { p.screen('live'); p.look(270, 1, true); },
      play: async function (p) { p.screen('live'); p.look(); await p.wait(1300); p.look(225); await count(p, 5); p.look(430); await count(p, 3); }
    },
    history: {
      poster: function (p) { p.screen('history'); p.look(290, 1, true); },
      play: async function (p) {
        p.screen('history'); p.look(); await p.wait(1500); p.look(235); await p.wait(2800);
        p.look(400); await p.wait(900); p.find('.hx-log').classList.add('is-up'); await p.wait(3400);
      }
    },
    sense: {
      poster: function (p) { p.screen('sense'); p.look(284, 0.84, true); },
      play: async function (p) {
        p.s.level = 3; p.screen('sense'); p.look(); await p.wait(1300); p.look(284, 0.84); await p.wait(1700);
        await p.slide(5); await p.wait(1800); await p.slide(1); await p.wait(1800); await p.slide(3); await p.wait(1700);
      }
    },
    error: {
      poster: function (p) { p.screen('error'); p.look(274, 0.88, true); },
      play: async function (p) {
        p.screen('old'); p.look(); await p.wait(1200);
        p.look(258, 0.88); p.tag('Before'); await p.wait(3000);
        p.screen('error'); p.look(274, 0.88); p.tag('After'); await p.wait(4200);
        await p.tap('.hx-btn'); var b = p.find('.hx-btn'); b.textContent = 'Checking the printer'; b.classList.add('is-busy'); await p.wait(1700);
        p.screen('fixed'); p.look(274, 0.88); await p.wait(3200); p.tag('');
      }
    }
  };

  // ---------------------------------------------------------------- playing: only what is on screen moves

  var shows = [], raf = 0, last = 0;
  function frame(t) {
    var dt = Math.min(0.05, (t - last) / 1000), busy = false;
    last = t;
    shows.forEach(function (x) { if (x.seen && !x.held) { busy = true; x.p.step(dt); } });
    raf = busy ? requestAnimationFrame(frame) : 0;
  }
  function wake() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }

  each(hosts, function (host) {
    var box = host.parentNode, show = SHOWS[host.getAttribute('data-hs')], p = phone(host), x = { p: p, seen: false, held: reduce }, btn = box.querySelector('.hx-pause');
    var title = box.querySelector('.hx-say b'), text = box.querySelector('.hx-say p'), tag = box.querySelector('.hx-tag');
    if (title) p.say = function (a, b) {
      if (title.textContent === a) return;
      title.textContent = a; text.textContent = b;
      box.classList.remove('is-said'); void box.offsetWidth; box.classList.add('is-said');
    };
    if (tag) p.tag = function (t) { tag.textContent = t; tag.classList.toggle('is-on', !!t); };
    show.poster(p);
    for (var i = 0; i < 40; i++) p.step(0.05); // Settle the still picture.
    function sync() {
      box.classList.toggle('is-held', x.held || !x.seen);
      btn.setAttribute('aria-label', x.held ? 'Play the animation' : 'Pause the animation');
      btn.classList.toggle('is-play', x.held);
      wake();
    }
    btn.hidden = false;
    btn.addEventListener('click', function () { x.held = !x.held; if (!x.held) box.classList.add('is-asked'); sync(); });
    new IntersectionObserver(function (es) { x.seen = es[es.length - 1].isIntersecting; sync(); }, { threshold: 0.3 }).observe(host);
    shows.push(x);
    (async function () { for (;;) { await p.wait(300); await show.play(p); } })();
  });
})();
