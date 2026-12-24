// Plays the day on the About page. It goes by itself; scrolling, swiping or the arrow keys make it go faster, or back.
var day = document.querySelector('.day'), one = function (s) { return day.querySelector(s); }, all = function (s) { return [].slice.call(day.querySelectorAll(s)); };
var canvas = one('.day__view'), lines = all('.day__line'), stop = one('.day__stop'), again = one('.day__again'), loud = one('.day__sound'), hint = one('.day__hint'), img = one('.day__still img'), wall = one('.day__wall'), clock = one('.day__clock'), parts = all('.day__parts button'), score = one('[data-score]'), turn = score.previousElementSibling, yours = turn.textContent, move = score.textContent, paint = document.querySelector('.day-paint');
var HERE = new URL('.', import.meta.url).pathname; // where the film's files are; the address changes with every version (build.py)
var still = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(pointer: coarse)').matches, scene = null, PARTS = [], LENGTH = 1, clockAt = null, t = 0, life = 0, push = 0, playing = false, last = 0, frame = 0, hop = null, audio = null, waiting = 0, gone = false, fetched = false;

// Only the line that is shown can be reached with the Tab key.
function say(at) { lines.forEach(function (l) { var on = at >= +l.dataset.from && at < +l.dataset.to, a = l.firstLink === undefined ? l.firstLink = l.querySelector('a') : l.firstLink, n = on ? 0 : -1; l.classList.toggle('is-on', on); if (a && a.tabIndex !== n) a.tabIndex = n; }); }
// Without the film: the picture where he waves, and the first line.
function rest() { day.classList.remove('is-live'); if (!still) { day.querySelectorAll('source').forEach(function (s) { if (/start-tall/.test(s.srcset)) s.srcset = s.srcset.replace('start', 'wave'); }); img.src = img.src.replace('/start.', '/wave.'); } say(2); [stop, again, loud].forEach(function (b) { b.hidden = true; }); hint.remove(); }

// ---------- As sharp as the machine can manage. A phone starts with a little less: its screen is small, and it has to stay cool.
var changed = false, awful = 0, sharp = [Math.min(devicePixelRatio || 1, touch ? 1.5 : 2), 1.25, 1, 0.8].filter(function (v, i, a) { return !i || v < a[0]; }), level = 0, slow = 0, seen = 0, beat = 16, work = 0, eased = touch, half = false;
function fit() { changed = false; if (scene) scene.size(innerWidth, innerHeight, sharp[level]); }
function giveUp() { cancelAnimationFrame(frame); if (scene) scene.end(); scene = null; if (audio) audio.set(false); slideWall(-1); paint.classList.remove('is-on'); rest(); }
// How often this browser draws at all: some phones and laptops go down to 30 times a second to save power, and fewer pixels wouldn't change that.
function pulse() { var gaps = [], was = 0, id = requestAnimationFrame(function f(n) { if (was) gaps.push(n - was); was = n; id = requestAnimationFrame(f); }); return function () { cancelAnimationFrame(id); gaps.sort(function (a, b) { return a - b; }); if (gaps.length > 14) beat = Math.min(40, gaps[Math.floor(gaps.length * 0.2)]); }; }
// If frames take too long, it draws fewer pixels, unless it is the thinking that takes long and not the drawing. Next, shadows move every other frame (on a phone they
// always do). Then 30 pictures a second, all equally long: that looks smoother than 45 that come unevenly.
function watch(ms, spent) {
  if (ms > 250) { if (++awful > 12) giveUp(); return; } awful = Math.max(0, awful - 0.03); seen++; if (seen < 12) return; // the first ones are never fair
  slow = slow * 0.93 + ms * 0.07; work = work * 0.93 + spent * 0.07; if (seen < 40 || slow < Math.max(half ? 42 : scene.busy ? 34 : 23, beat * 1.3)) return; // while the next scene is being built a frame may take a little longer
  var least = sharp.length - 1;
  if (slow > 110 && level === least) { giveUp(); return; }
  if (level < least && (half || level < least - (touch ? 1 : 0) && work < slow * 0.5)) { level += slow > 45 && level < least - 1 ? 2 : 1; changed = true; }
  else if (!eased) { eased = true; scene.easy(true); }
  else half = true;
  seen = 0; slow = half ? 33 : 16;
}

// ---------- The clock: always in the same place. The sun goes over the arc by day, the moon by night.
var hand = clock.querySelector('b'), light = clock.querySelector('g'), sunny = clock.querySelector('.sun'), moony = clock.querySelector('.moon'), told = '';
function tell(h) {
  var m = Math.floor(h * 60 + 0.001), H = Math.floor(m / 60) % 24, text = (H % 12 || 12) + ':' + ('0' + m % 60).slice(-2) + (H < 12 ? ' am' : ' pm'); if (text !== told) hand.textContent = told = text;
  var night = h > 19.1, u = night ? 0.10 + (h - 19.1) / 9 : (h - 5.6) / 13.4, a = Math.PI * Math.min(1, Math.max(0, u)), low = Math.min(1, Math.sin(a) * 5); light.setAttribute('transform', 'translate(' + (48 - 40 * Math.cos(a)).toFixed(2) + ' ' + (34 - 26 * Math.sin(a)).toFixed(2) + ')'); light.style.opacity = low.toFixed(2); sunny.style.display = night ? 'none' : ''; moony.style.display = night ? '' : 'none';
}

// ---------- Between two scenes a wall passes by, and behind it the place changes.
var HALF = 0.75, back = false; // back: somebody chose the first part again, so a wall passes there too
function part(at) { var i = PARTS.length - 1; while (i > 0 && at < PARTS[i].from) i--; return i; }
function pass(at) { // where the wall is: -1 before it comes, 0 in the middle, 1 when it is gone
  var k = -1, i; for (i = back ? 0 : 1; i < PARTS.length; i++) { var q = (at - PARTS[i].from) / HALF; if (q > -1 && q < 1) k = q; } if (hop) k = Math.max(k, Math.min(0, hop.k)); return k;
}
var wide = 1.7, shownWall = null, inFront = false, body = day.closest('.room'); function slideWall(k) { var on = k > -1 && k < 1; if (on !== shownWall) { shownWall = on; wall.style.visibility = on ? 'visible' : 'hidden'; } var full = k > -0.52 && k < 0.52 && on; if (full !== inFront) { inFront = full; body.classList.toggle('is-wall', full); } if (on) wall.style.transform = 'translate3d(' + (((1 - k) / 2 * (1 + wide) - wide) * 100 / wide).toFixed(3) + '%, 0, 0)'; }

function show(real, dt) {
  if (changed) fit(); // right before drawing, or the screen would be empty for a moment
  var i = part(t), k = pass(t), was = performance.now(), ok = scene.draw(t, life, dt), spent = performance.now() - was; if (ok) canvas.style.visibility = ''; slideWall(ok || k !== -1 ? k : 0); tell(clockAt(t)); say(k > -0.8 && k < 0.8 ? -1 : t); watch(real, spent); if (!scene) return;
  parts.forEach(function (b, n) { var p = PARTS[n], f = Math.min(1, Math.max(0, (t - p.from) / (p.to - p.from))); b.style.setProperty('--done', f.toFixed(3)); if (n === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
  var g = i === 3 && ok ? scene.part().game : null, words = !g || !g.done && !g.count ? move : !g.done ? 'Rally ' + g.count : g.count ? 'A rally of ' + g.count + '. Good game.' : 'Good try.', head = g && g.done ? g.won ? 'You win.' : 'My point.' : yours; if (score.textContent !== words) score.textContent = words; if (turn.textContent !== head) turn.textContent = head; day.classList.toggle('is-game', i === 3 && t > PARTS[3].from + 4);
  if (i === 4 && !fetched) ahead(); paint.classList.toggle('is-on', t > LENGTH - 0.42 && !hop);
  if (audio) audio.mood(i, t - PARTS[i].from, playing);
}

// ---------- The end: he has painted the window of the home page. The film flies into the painting, and the home page begins right there,
// with the same painted city filling the screen; it turns into the real one and moves back out through the window (blr-paint in window.js).
function ahead() { // while he plays the piano, Chrome and Edge open the home page unseen, and other browsers fetch what it needs for that
  fetched = true; var night = document.documentElement.classList.contains('is-night') ? 'night' : 'day', from = '/assets/window/', rules;
  if (HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules')) { rules = document.createElement('script'); rules.type = 'speculationrules'; rules.textContent = JSON.stringify({ [navigator.connection && navigator.connection.saveData ? 'prefetch' : 'prerender']: [{ urls: ['/'], eagerness: 'immediate' }] }); document.head.appendChild(rules); }
  paint.classList.add('is-near'); ['frame', 'sash', 'cars-' + night, 'mask-near', 'mask-far'].forEach(function (n) { var i = new Image(); i.fetchPriority = 'low'; i.src = from + n + '.webp'; });
  var c = new Image(); c.fetchPriority = 'low'; c.sizes = '100vw'; c.srcset = from + 'city-' + night + '-1000.webp 1000w, ' + from + 'city-' + night + '.webp 2000w';
}
function comeIn() {
  if (gone) return; gone = true; play(false); cancelAnimationFrame(frame); if (audio) audio.set(false);
  try { sessionStorage.setItem('blr-paint', '1'); } catch (e) {} location.href = '/';
}
// Back from the home page with the browser's button: he is still painting, and it goes on when asked to.
addEventListener('pageshow', function (e) {
  if (!e.persisted || !scene) return; last = performance.now(); if (!gone) return;
  gone = false; try { sessionStorage.removeItem('blr-paint'); } catch (x) {} t = PARTS[4].from + 23; push = 0; hop = null; show(16, 0); again.hidden = stop.hidden = false; if (wanted) sound(true); frame = requestAnimationFrame(tick);
});
function tick(now) {
  frame = requestAnimationFrame(tick); if (half && now - last < 28) return; var real = now - last, dt = Math.min(0.05, real / 1000); last = now; if (document.hidden) return;
  // Somebody chose another part of the day: the wall comes first, then the place changes.
  if (hop) { hop.k += dt / HALF * 1.3; if (hop.k >= 0) { if (scene.ready(hop.to)) { t = hop.to; back = !t; hop = null; push = 0; } else hop.k = 0; } }
  push *= Math.exp(-2.6 * dt); if (Math.abs(push) < 0.01) push = 0;
  if (!playing && !push && !hop) { if (t > LENGTH - 0.42) play(true); else return; } // it never stops under the painting
  if (back && t > HALF) back = false;
  // The film waits while a visitor plays table tennis, thinks about the chess move or wants to open a project.
  var i = part(t), p = scene.part(t), held = playing && push < 0.25 && !!p && (p.holds && p.holds(t - PARTS[i].from) || day.querySelector('.day__line.is-on a:is(:hover, :focus-visible)')), pace = (playing && !held ? p && p.hurry && !push ? p.hurry(t - PARTS[i].from) : 1 : 0) + push, stuck = !!hop && hop.k === 0, to = stuck ? t : Math.max(0, Math.min(LENGTH, t + pace * dt)), j = part(to);
  // If the next place is not ready yet, the wall stays until it is.
  if (stuck || j !== i && !scene.ready(to)) { if (!hop) scene.want(to); if (j !== i) to = j > i ? PARTS[i].to - 0.001 : PARTS[i].from; slideWall(0); if ((waiting += dt) > 60) { giveUp(); return; } } else waiting = 0;
  t = to; life += (playing || hop ? 1 : Math.abs(pace)) * dt; show(real, playing ? dt : dt * Math.min(1, Math.abs(pace))); if (!scene) return; if (waiting) slideWall(0);
  if (!again.hidden) again.hidden = true; if (t >= LENGTH && !hop) comeIn();
}
function play(on) { playing = on; stop.textContent = on ? 'Pause' : 'Play'; if (audio && scene) audio.mood(part(t), t - PARTS[part(t)].from, on); }
// The sound is on from the start, unless somebody turned it off here before, or saves data. Where a browser first wants a click or a key, the first one anywhere turns it on.
var wanted = !(navigator.connection && navigator.connection.saveData), scrolls = hint.textContent; try { if (localStorage.getItem('day-quiet')) wanted = false; } catch (e) {}
async function listen() { if (audio) return; try { var made = await import('./sound.js'); if (!audio) { audio = made.sound(HERE); audio.change(heard); } } catch (e) {} }
function heard() { var is = !!audio && audio.heard, asks = !!audio && audio.on && !is; loud.textContent = is ? 'Sound off' : 'Sound on'; hint.textContent = (asks ? touch ? 'Tap for sound. ' : 'Click for sound. ' : '') + scrolls; }
function sound(on) { if (!audio || !scene) return; audio.set(on); audio.mood(part(t), t - PARTS[part(t)].from, playing); setTimeout(heard, 150); heard(); }
['pointerup', 'keydown', 'touchend'].forEach(function (n) { addEventListener(n, function (e) { if (wanted && scene && audio && !audio.heard && !gone && !loud.contains(e.target)) sound(true); }, { passive: true }); });
function shove(v) { if (!scene || hop || gone) return; push = Math.max(-13, Math.min(12, push + v)); hint.classList.remove('is-on'); }
function jump(to) { if (!scene || gone) return; scene.want(to); hop = { to: to, k: Math.max(-1, Math.min(0, pass(t))) }; push = 0; play(true); hint.classList.remove('is-on'); }

// Chrome can open this page before anybody has asked for it, without showing it (hello.js asks for that). Then the first scene is made ready,
// and the film waits for its visitor. The cord may have been pulled in the meantime, on the page they came from.
var moving = null, unseen = document.prerendering ? new Promise(function (go) { document.addEventListener('prerenderingchange', function () { try { var cord = sessionStorage.getItem('blr-night'); if (cord) document.documentElement.classList.toggle('is-night', cord === '1'); } catch (e) {} moving = arrived().then(function () { moving = null; }); go(); }, { once: true }); }) : null;
async function arrived() { await new Promise(function (go) { requestAnimationFrame(function () { requestAnimationFrame(go); }); setTimeout(go, 400); }); await window.wallMoved; }
async function start() {
  stop.hidden = true; var measured = pulse();
  try {
    // While the wall slides away the shapes are built. The graphics card is only asked for something when the wall is almost gone, or it would stutter.
    var there = unseen ? null : arrived(), clear = unseen ? null : Promise.race([there, new Promise(function (go) { requestAnimationFrame(function () { requestAnimationFrame(function () { setTimeout(go, 800); }); }); })]);
    var made = await import('./world.js'); LENGTH = made.LENGTH; PARTS = made.PARTS; clockAt = made.clockAt;
    scene = await made.world(canvas, { base: HERE, light: touch, clear: clear, gentle: function () { return !!document.prerendering; }, hold: function () { return moving; }, // called for before it was ready: the wall slides first
      font: function () { return document.fonts ? document.fonts.load('600 40px Geist').catch(function () {}) : null; } });
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); if (scene) giveUp(); });
    scene.listen(function (a, b, c, d) { if (audio) audio.hear(a, b, c, d); }); scene.jump(function (to) { t = to; if (!playing) play(true); });
    fit(); await scene.warm(); if (there) await there; scene.draw(0, 0); tell(clockAt(0));
    if (unseen) { measured(); await unseen; measured = pulse(); await arrived(); fit(); scene.draw(0, 0); }
  } catch (e) { measured(); scene = null; rest(); return; }
  measured(); await listen();
  performance.mark('day-live'); try { localStorage.setItem('day-seen', '1'); } catch (e) {} // the small one in the menu needn't call them any more (hello.js)
  day.classList.add('is-live'); stop.hidden = loud.hidden = false; play(true); if (wanted) sound(true); hint.classList.add('is-on'); setTimeout(function () { hint.classList.remove('is-on'); }, 7000);
  last = performance.now(); frame = requestAnimationFrame(tick);
  // The other scenes are built while the first one plays. If one can't be, the film stays where it is and says so with its picture.
  setTimeout(function () { if (scene) scene.rest().catch(function (e) { console.error(e); if (scene) giveUp(); }); }, 900);
}

if (touch) { hint.textContent = scrolls = 'Swipe to go faster, or back'; all('[data-touch]').forEach(function (e) { e.textContent = e.dataset.touch; }); move = score.textContent; }
stop.addEventListener('click', function () { if (!scene) { start(); return; } play(!playing); });
again.addEventListener('click', function () { jump(0); stop.hidden = false; again.hidden = true; stop.focus({ preventScroll: true }); });
parts.forEach(function (b, n) { b.addEventListener('click', function () { if (scene) jump(PARTS[n].from); }); });
loud.addEventListener('click', async function () { wanted = !(audio && audio.heard); try { if (wanted) localStorage.removeItem('day-quiet'); else localStorage.setItem('day-quiet', '1'); } catch (e) {} await listen(); sound(wanted); });
addEventListener('resize', function () { fit(); if (scene && !playing) scene.draw(t, life, 0); });
addEventListener('wheel', function (e) { if (e.ctrlKey) return; shove((e.deltaMode ? e.deltaY * 30 : e.deltaY) / 58); }, { passive: true });
// The pointer: where the bat is, what lies under it on the chess board, and a finger that swipes the film along.
function at(e) { return { x: e.clientX / innerWidth * 2 - 1, y: 1 - e.clientY / innerHeight * 2 }; }
var from = null, moved = 0, taken = false; canvas.addEventListener('pointerdown', function (e) { from = [e.clientX, e.clientY]; moved = 0; if (!scene) return; scene.point(at(e)); var p = scene.part(); taken = !!(p && p.take && p.take(at(e))); if (taken && !playing) play(true); }); // taken: a chess man
addEventListener('pointermove', function (e) {
  if (!scene) return; if (e.pointerType === 'mouse') scene.point(e.target === canvas ? at(e) : null); else if (from) scene.point(at(e)); var p = scene.part(); if (e.pointerType === 'mouse') canvas.style.cursor = p && p.over && p.over(at(e)) ? 'pointer' : '';
  if (!from) return; var dx = e.clientX - from[0], dy = e.clientY - from[1]; moved += Math.abs(dx) + Math.abs(dy); if (e.pointerType !== 'mouse' && !taken && !(day.classList.contains('is-game') && Math.abs(dx) > Math.abs(dy) * 0.7)) shove(-dy / 32); from = [e.clientX, e.clientY];
});
['pointerup', 'pointercancel'].forEach(function (n) { addEventListener(n, function (e) { var p = from && scene && scene.part(); if (p && taken) { if (moved >= 12) p.drop(at(e)); } else if (p && p.tap && moved < 12 && n === 'pointerup') p.tap(at(e)); from = null; taken = false; }); });
addEventListener('keydown', function (e) {
  if (e.metaKey || e.ctrlKey || e.altKey || !scene) return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { shove(2.2); e.preventDefault(); } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { shove(-3); e.preventDefault(); }
  else if (e.key === ' ' && t < LENGTH && !/BUTTON|A/.test(document.activeElement.tagName)) { play(!playing); e.preventDefault(); }
});

say(-1); if (still) { say(2); hint.remove(); stop.textContent = 'Play my day'; stop.hidden = false; }
else start();
