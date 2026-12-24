// /admin: asks for the password, then shows who came by. The numbers come from api/admin.js; every word from outside is set as text, never as HTML.
(function () {
  var $ = function (s) { return document.querySelector(s); }, door = $('.ad__door'), all = $('.ad__all'), say = $('.ad__say'), days = 7, turn = 0, FEW = 12;
  var lands = window.Intl && Intl.DisplayNames ? new Intl.DisplayNames(['en'], { type: 'region' }) : null;
  var KNOWN = [[/(^|\.)linkedin\.|^lnkd\.in$/, 'LinkedIn'], [/(^|\.)google\./, 'Google'], [/(^|\.)bing\.com$/, 'Bing'], [/(^|\.)duckduckgo\.com$/, 'DuckDuckGo'], [/(^|\.)instagram\.com$/, 'Instagram'], [/(^|\.)facebook\.com$/, 'Facebook'], [/^t\.co$|(^|\.)x\.com$/, 'X'], [/(^|\.)whatsapp\.com$/, 'WhatsApp'], [/(^|\.)github\.com$/, 'GitHub'], [/(^|\.)mail\.|^com\.google\.android\.gm$/, 'Email']];
  var PAGES = { '/': 'Home', '/about': 'About me', '/work/homesense': 'HomeSense', '/work/team-roster': 'TeamOne', '/work/experts-roster': 'Experts Roster', '/work/travel': 'Travel and Expense', '/work/field-it': 'Field IT' }, ON = { computer: 'Computer', phone: 'Phone', tablet: 'Tablet' };
  function land(c) { if (c === '??') return 'Unknown'; try { return lands ? lands.of(c) : c; } catch (e) { return c; } }
  function via(v) { if (v === 'direct') return 'Typed in, or an app'; for (var i = 0; i < KNOWN.length; i++) if (KNOWN[i][0].test(v)) return KNOWN[i][1]; return v; }
  function page(p) { return PAGES[p] || p.replace('/work/', '').replace(/-/g, ' ').replace(/^./, function (c) { return c.toUpperCase(); }); }
  function el(tag, text, cls) { var e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; }
  function num(n) { return n.toLocaleString('en'); }
  function date(d, o) { return new Date(d).toLocaleDateString('en-GB', Object.assign({ timeZone: 'Asia/Kolkata' }, o || { day: 'numeric', month: 'short' })); }
  function own(on) { try { on ? localStorage.setItem('sg-owner', '1') : 0; } catch (e) {} }

  function bars(where, rows, under) {
    var box = $(where); box.textContent = '';
    if (!rows.length) { box.append(el('p', 'Nobody yet in these days.', 'none')); return; }
    var ul = el('ul', undefined, 'bars'), top = rows[0][1];
    rows.slice(0, 10).forEach(function (r) {
      var li = el('li'), p = el('p'), i = el('i');
      p.append(el('span', r[0]), el('b', num(r[1]))); i.style.width = Math.max(1, r[1] / top * 100) + '%'; li.append(p, i);
      if (under && under(r)) li.append(el('small', under(r)));
      ul.append(li);
    });
    box.append(ul);
    if (rows.length > 10) box.append(el('p', 'And ' + (rows.length - 10) + ' more', 'ad__tip'));
  }
  // Several addresses can be one source: www.linkedin.com and lnkd.in are both LinkedIn.
  function named(rows, name) { var by = {}; rows.forEach(function (r) { var k = name(r[0]); by[k] = (by[k] || 0) + r[1]; }); return Object.keys(by).map(function (k) { return [k, by[k]]; }).sort(function (a, b) { return b[1] - a[1]; }); }

  function columns(list) {
    var box = $('.cols'), tip = el('div', undefined, 'cols__tip'), most = Math.max.apply(0, list.map(function (d) { return d.people; })), at = -1;
    var step = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000].find(function (s) { return s * 3 >= most; }) || Math.ceil(most / 3), high = step * Math.max(1, Math.ceil(most / step));
    box.textContent = ''; tip.hidden = true;
    for (var n = step; n <= high; n += step) { var line = el('i'); line.dataset.n = num(n); line.style.bottom = n / high * 100 + '%'; box.append(line); }
    list.forEach(function (d) { var s = el('span'), b = el('b'); b.style.height = d.people / high * 100 + '%'; s.append(b); box.append(s); });
    box.append(tip);
    var cols = box.querySelectorAll('span');
    function point(k) {
      if (at >= 0) cols[at].classList.remove('is-on');
      at = k; tip.hidden = k < 0; if (k < 0) return;
      cols[k].classList.add('is-on'); tip.textContent = '';
      tip.append(el('b', num(list[k].people) + (list[k].people === 1 ? ' visitor' : ' visitors')), date(list[k].day, { weekday: 'short', day: 'numeric', month: 'short' }) + ', ' + num(list[k].views) + (list[k].views === 1 ? ' page' : ' pages'));
      var w = box.clientWidth, half = tip.offsetWidth / 2; tip.style.left = Math.min(w - half, Math.max(half, (k + 0.5) / list.length * w)) + 'px';
    }
    box.onpointermove = box.onpointerdown = function (e) { var r = box.getBoundingClientRect(); point(Math.min(list.length - 1, Math.max(0, Math.floor((e.clientX - r.left) / r.width * list.length)))); };
    box.onpointerleave = box.onblur = function () { point(-1); };
    box.onkeydown = function (e) { var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); point(at < 0 ? list.length - 1 : Math.min(list.length - 1, Math.max(0, at + d))); } };
    box.setAttribute('aria-label', 'Visitors per day, ' + date(list[0].day) + ' to ' + date(list[list.length - 1].day) + '. The most on one day: ' + most + '. The same numbers are in the table below.');
    $('.cols__days').replaceChildren(el('span', date(list[0].day)), el('span', 'Today'));
    $('.perday tbody').replaceChildren.apply($('.perday tbody'), list.slice().reverse().map(function (d) { var tr = el('tr'); tr.append(el('td', date(d.day, { weekday: 'short', day: 'numeric', month: 'short' })), el('td', num(d.people)), el('td', num(d.views))); return tr; }));
  }

  function draw(d) {
    var set = function (k, v, more) { $('[data-n="' + k + '"]').firstChild.nodeValue = num(v); if (more !== undefined) $('[data-n="' + k + '"] small').textContent = more; };
    set('people', d.people, d.fresh ? num(d.fresh) + ' for the first time' : ''); set('views', d.views, d.people ? (d.views / d.people).toFixed(1).replace('.0', '') + ' per visitor' : ''); set('lands', d.from.filter(function (r) { return r[0] !== '??'; }).length, ''); set('cv', d.cv, '');
    $('.chart').hidden = days === 1; if (days > 1) columns(d.days);
    bars('.from', d.from.map(function (r) { return [land(r[0]), r[1], r[0]]; }), function (r) { return d.town.filter(function (t) { return t[0].indexOf(r[2] + ':') === 0; }).slice(0, 4).map(function (t) { return t[0].slice(3) + ' ' + num(t[1]); }).join(', '); });
    bars('.via', named(d.via, via)); bars('.page', named(d.page, page)); bars('.on', named(d.on, function (o) { return ON[o] || o; }));
    var body = $('.last tbody'); body.textContent = ''; $('.last .none').hidden = !!d.last.length; $('.last table').hidden = !d.last.length;
    $('.more').hidden = d.last.length <= FEW;
    d.last.forEach(function (v, k) {
      var tr = el('tr'); tr.hidden = k >= FEW; [new Date(v.t).toLocaleString('en-GB', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true }), (v.town ? v.town + ', ' : '') + land(v.land), page(v.page), via(v.via), (ON[v.on] || v.on) + (v.fresh ? ', new' : '')].forEach(function (t) { tr.append(el('td', t)); });
      body.append(tr);
    });
  }

  function show(what) { // 'door', 'numbers', or a sentence about what is missing
    door.hidden = what !== 'door'; $('.ad__in').hidden = what === 'door'; all.hidden = $('.ad__days').hidden = what !== 'numbers'; $('.ad__out').hidden = what === 'door' || what === 'setup';
    $('.ad__miss').hidden = what === 'door' || what === 'numbers'; $('.ad__miss').querySelectorAll('[data-for]').forEach(function (p) { p.hidden = p.dataset.for !== what; });
    if (what === 'door') $('#pass').focus();
  }
  function load() {
    var mine = ++turn; all.classList.add('is-old');
    return fetch('/api/admin?days=' + days, { cache: 'no-store' }).then(function (r) { return r.json(); }).catch(function () { return { need: 'later' }; }).then(function (d) {
      if (mine !== turn) return;
      if (d.need === 'password') return show('door');
      if (d.need) { if (d.need !== 'setup' && d.need !== 'later') own(true); return show(d.need); }
      own(true); show('numbers'); draw(d); all.classList.remove('is-old');
    });
  }
  $('.ad__door form').addEventListener('submit', function (e) {
    e.preventDefault(); var pass = $('#pass'), go = this.querySelector('button'); if (!pass.value) return pass.focus();
    say.textContent = ''; go.disabled = true;
    fetch('/api/admin', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pass.value }) }).then(function (r) {
      if (r.ok) { pass.value = ''; return load(); }
      say.textContent = r.status === 401 ? 'That’s not the password.' : r.status === 429 ? 'Too many wrong tries. Wait a quarter of an hour.' : 'That didn’t work. Try again in a moment.'; pass.select();
    }).catch(function () { say.textContent = 'No connection. Try again in a moment.'; }).then(function () { go.disabled = false; });
  });
  $('.ad__out').addEventListener('click', function () { fetch('/api/admin', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"out":true}' }).then(function () { show('door'); }); });
  $('.ad__days').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; days = +b.value; this.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); load(); });
  $('.more').addEventListener('click', function () { this.hidden = true; document.querySelectorAll('.last tr[hidden]').forEach(function (tr) { tr.hidden = false; }); });
  load();
})();
