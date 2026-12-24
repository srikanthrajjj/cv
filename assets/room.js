// The room every page shares: Bangalore's time and weather under the name, the light cord, and a menu that stays in view.
// The cord switches between day and night on every page. Until it is pulled, Bangalore's clock decides (see room_gate in _source/build.py).
// Weather comes from Open-Meteo. If that fails, the sky is clear. The window in the hero (window.js) follows all of this through BLR_ROOM.
(function () {
  var cord = document.querySelector('.cord');
  if (!cord) return;
  var page = document.documentElement, hint = document.querySelector('.cord__hint'), placeTime = document.querySelector('.place__time'), placeSky = document.querySelector('.place__sky');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches, follow = [], audio = null;
  var room = window.BLR_ROOM = {
    night: page.classList.contains('is-night'), sky: 'clear', weather: '', // the head script has already set is-night
    clock: function () { return new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit' }).format(new Date()).toLowerCase(); },
    onChange: function (fn) { follow.push(fn); },
    speaker: speaker, dropIn: dropIn
  };
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function store(key, value) { try { return value === undefined ? sessionStorage.getItem(key) : sessionStorage.setItem(key, value); } catch (e) { return null; } }

  // ---------- Time, weather and night
  function say() {
    placeTime.textContent = room.clock() + ' IST';
    placeSky.textContent = room.weather;
  }
  function dress() {
    page.classList.toggle('is-night', room.night);
    hint.textContent = room.night ? 'Pull for day' : 'Pull for night';
    say();
    follow.forEach(function (fn) { fn(); });
  }
  setInterval(say, 15000);
  function forecast(now) {
    var code = now.weather_code, words = 'clear';
    if (code >= 51) { room.sky = 'rain'; words = 'raining'; }
    else if (code >= 45) { room.sky = 'cloud'; words = 'misty'; }
    else if (code === 3) { room.sky = 'cloud'; words = 'overcast'; }
    else if (code === 2) words = 'partly cloudy';
    room.weather = Math.round(now.temperature_2m) + '\u00b0C and ' + words;
  }
  // Asked once every quarter of an hour, not on every page.
  var kept = null;
  try { kept = JSON.parse(store('blr-sky')); } catch (e) {}
  if (kept && Date.now() - kept.at < 9e5) forecast(kept.now);
  else fetch('https://api.open-meteo.com/v1/forecast?latitude=12.97&longitude=77.59&current=temperature_2m,weather_code')
    .then(function (r) { return r.ok ? r.json() : Promise.reject(); })
    .then(function (d) { forecast(d.current); store('blr-sky', JSON.stringify({ at: Date.now(), now: d.current })); dress(); })
    .catch(function () {});
  // Coming back with the Back button: the light may have been switched on another page.
  addEventListener('pageshow', function (e) {
    var saved = store('blr-night');
    if (e.persisted && saved && room.night !== (saved === '1')) { room.night = !room.night; dress(); }
  });

  // ---------- The light cord: tap it, pull it down, or press Enter. It clicks once on the way down and once on the way up.
  // Browsers only allow sound after a click, so the speaker is made on the first pull.
  function speaker() {
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!audio && Ctx && window.BLR_SOUND) audio = new Ctx();
    if (audio && audio.state === 'suspended') audio.resume();
    return audio;
  }
  var tug = null, tugged = false;
  function click(up) { if (speaker()) window.BLR_SOUND.click(audio, up); }
  function flip() {
    room.night = !room.night;
    store('blr-night', room.night ? '1' : '0');
    cord.classList.add('is-used');
    dress();
  }
  // The bob is a weight on a rope. Gravity pulls it down, the rope only pulls back once it is taut, and air slows it.
  // So it drops in when the page appears, swings when it is let go sideways, and bounces when it is lifted and dropped.
  var TOP = -60, GRAVITY = 2600, STIFF = 1500; // the rope is tied 60px above the top of the page
  var rope = document.querySelectorAll('.cord__rope path'), bob = { x: 0, y: 0, vx: 0, vy: 0, lean: 0, spin: 0 }, length = 0, held = null, fallen = false;
  function measure() { length = parseFloat(getComputedStyle(cord).getPropertyValue('--drop')) - TOP; }
  function drawCord() {
    // A slack rope bows out to the side.
    var slack = Math.max(0, length - Math.hypot(bob.x, bob.y)), bow = Math.min(46, Math.sqrt(slack * length) * 0.55) * (bob.x > 0 ? -1 : 1);
    var d = 'M0 ' + TOP + 'Q' + (bob.x / 2 + bow).toFixed(2) + ' ' + (TOP + bob.y * 0.55).toFixed(2) + ' ' + bob.x.toFixed(2) + ' ' + (TOP + bob.y + 2).toFixed(2);
    rope[0].setAttribute('d', d); rope[1].setAttribute('d', d);
    cord.style.setProperty('--x', bob.x.toFixed(2) + 'px');
    cord.style.setProperty('--y', (TOP + bob.y).toFixed(2) + 'px');
    cord.style.setProperty('--lean', bob.lean.toFixed(4) + 'rad');
  }
  function swing(t, dt) {
    var steps = Math.max(1, Math.round(dt * 240)), h = dt / steps;
    for (var i = 0; i < steps; i++) {
      var far = Math.hypot(bob.x, bob.y) || 1, nx = bob.x / far, ny = bob.y / far, over = far - length;
      if (held) {
        var k = Math.min(1, h * 45), ox = bob.x, oy = bob.y;
        bob.x += (held.x - bob.x) * k; bob.y += (held.y - bob.y) * k;
        bob.vx = lerp(bob.vx, (bob.x - ox) / h, 0.2); bob.vy = lerp(bob.vy, (bob.y - oy) / h, 0.2);
      } else {
        var ax = 40 * Math.sin(t * 1.1) + 26 * Math.sin(t * 2.3 + 1) - 0.9 * bob.vx, ay = GRAVITY - 0.9 * bob.vy; // a light breeze, and air
        if (over > 0) { var pull = STIFF * over + 24 * (bob.vx * nx + bob.vy * ny); ax -= pull * nx; ay -= pull * ny; }
        bob.vx = clamp(bob.vx + ax * h, -1800, 1800); bob.vy = clamp(bob.vy + ay * h, -1800, 1800);
        bob.x += bob.vx * h; bob.y += bob.vy * h;
      }
      // The bob follows the rope a moment late.
      bob.spin += ((over > -3 ? -Math.atan2(bob.x, bob.y) : 0) - bob.lean) * 190 * h - bob.spin * 7 * h;
      bob.lean += bob.spin * h;
    }
    drawCord();
  }
  function rest() { measure(); bob.x = bob.vx = bob.vy = bob.lean = bob.spin = 0; bob.y = length; drawCord(); }
  var inside = false;
  try { inside = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (e) {}
  function dropIn() {
    if (fallen) return;
    fallen = true; rest();
    // Coming from another page of the site it is already hanging there.
    if (reduce) return;
    if (inside) bob.vx = 60; else { bob.x = innerWidth < 700 ? 8 : -14; bob.y = 8; } // to the left, because he looks out of the menu on the right
  }
  function pull() {
    click(false);
    if (reduce) { bob.y = length + 20; drawCord(); } else bob.vy += 900;
    setTimeout(function () { if (reduce) rest(); click(true); flip(); }, 140);
  }
  cord.addEventListener('pointerdown', function (e) {
    cord.setPointerCapture(e.pointerId);
    tug = { px: e.clientX, py: e.clientY, x: bob.x, y: bob.y, down: false, moved: false };
    tugged = false;
  });
  cord.addEventListener('pointermove', function (e) {
    // A mouse brushing past sets it swinging.
    if (!tug) { if (e.pointerType === 'mouse' && !reduce) bob.vx += clamp(e.movementX, -24, 24) * 5; return; }
    var dx = e.clientX - tug.px, dy = e.clientY - tug.py;
    if (Math.hypot(dx, dy) > 4) { tug.moved = true; cord.classList.add('is-held'); }
    if (!tug.moved) return;
    // Past its full length the rope gives a little, and the further it goes, the harder it pulls back.
    var x = tug.x + dx, y = Math.max(TOP * -0.5, tug.y + dy), far = Math.hypot(x, y), give = 44 * (1 - Math.exp(-Math.max(0, far - length) / 44)), k = far > length ? (length + give) / far : 1;
    held = { x: x * k, y: y * k };
    if (reduce) { bob.x = held.x; bob.y = held.y; drawCord(); }
    if (give > 20 && !tug.down) { tug.down = true; click(false); }
  });
  function letGo() {
    var t = tug;
    tug = held = null;
    cord.classList.remove('is-held');
    if (!t || !t.moved) return;
    tugged = true;
    setTimeout(function () { tugged = false; }, 0);
    if (reduce) rest();
    if (t.down) { click(true); flip(); }
  }
  cord.addEventListener('pointerup', letGo);
  cord.addEventListener('pointercancel', letGo);
  cord.addEventListener('click', function () { if (!tugged) pull(); });
  addEventListener('resize', function () { if (reduce) rest(); else measure(); });
  // The cord moves fast, so it is drawn every frame, but only while it is on screen. On a wide screen it always is.
  var wide = window.matchMedia('(min-width: 1360px)');
  var last = 0;
  function tick(t) {
    requestAnimationFrame(tick);
    if (fallen && !document.hidden && (scrollY < 420 || wide.matches)) swing(t / 1000, Math.min(0.05, (t - last) / 1000));
    last = t;
  }
  if (!reduce) requestAnimationFrame(tick);

  // ---------- The menu. On a wide screen the corners simply stay (see site.css). On the rest it becomes a pane of glass
  // at the bottom once you scroll, and makes way for the letter box and the footer.
  var head = document.querySelector('.site-head'), stuck = false, ending = false;
  function stick() {
    var on = !wide.matches && !ending && scrollY > (stuck ? 60 : 150);
    if (on !== stuck) { stuck = on; head.classList.toggle('is-stuck', on); }
  }
  addEventListener('scroll', stick, { passive: true });
  wide.addEventListener('change', stick);
  var shown = new Set(), end = new IntersectionObserver(function (es) {
    es.forEach(function (e) { shown[e.isIntersecting ? 'add' : 'delete'](e.target); });
    ending = shown.size > 0; stick();
  });
  document.querySelectorAll('.post__stage, .foot').forEach(function (part) { end.observe(part); });
  stick();
  // A picture as wide as the screen passes behind the corners: they step aside until it has gone.
  var bleed = document.querySelector('.ws'), passing = null;
  function guard() {
    if (passing) passing.disconnect();
    passing = new IntersectionObserver(function (es) { page.classList.toggle('is-over', es[es.length - 1].isIntersecting); }, { rootMargin: '0px 0px -' + Math.max(0, innerHeight - 190) + 'px 0px' });
    passing.observe(bleed);
  }
  if (bleed) { guard(); addEventListener('resize', guard); }

  dress();
  if (!document.querySelector('.blr')) dropIn(); // On the home page the window's intro decides when it drops.
})();
