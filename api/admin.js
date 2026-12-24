// The numbers behind /admin, only for the person with the password.
// The password is ADMIN_PASSWORD in the project's settings in Vercel, 12 characters or more. A new one signs everybody out.
var crypto = require('crypto'), store = require('./_store');
var PASS = process.env.ADMIN_PASSWORD || '', STAY = 30 * 86400, NAME = 'sg-admin', wrong = { at: 0, n: 0 };

function sign(text) { return crypto.createHmac('sha256', 'visitors of ' + PASS).update(text).digest('hex'); }
function same(a, b) { var h = function (x) { return crypto.createHash('sha256').update(String(x)).digest(); }; return crypto.timingSafeEqual(h(a), h(b)); }
function known(req) {
  var c = (req.headers.cookie || '').split(/; */).find(function (x) { return x.indexOf(NAME + '=') === 0; });
  if (!c) return false;
  var p = c.slice(NAME.length + 1).split('.');
  return p.length === 2 && +p[0] > Date.now() && same(p[1], sign(p[0]));
}
// 20 wrong passwords in a quarter of an hour, by anybody, and nobody can try for the rest of it.
async function tries(add) {
  var part = Math.floor(Date.now() / 9e5), key = 'visits:wrong:' + part;
  if (wrong.at !== part) wrong = { at: part, n: 0 };
  if (add) wrong.n++;
  if (!store.ready) return wrong.n;
  try { return +(await store.run(add ? [['INCR', key], ['EXPIRE', key, 1800]] : [['GET', key]]))[0] || 0; } catch (e) { return wrong.n; }
}

module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  function say(code, what) { res.statusCode = code; res.end(JSON.stringify(what)); }
  function keep(value, age) { res.setHeader('Set-Cookie', NAME + '=' + value + '; Path=/api/admin; HttpOnly; SameSite=Strict; Max-Age=' + age + (/^localhost(:|$)/.test(req.headers.host) ? '' : '; Secure')); }
  if (PASS.length < 12) return say(503, { need: 'setup' });

  if (req.method === 'POST') {
    var b; try { b = req.body; } catch (e) {}
    if (b && b.out) { keep('', 0); return say(200, {}); }
    if (await tries() >= 20) return say(429, { need: 'wait' });
    if (!b || typeof b.password !== 'string' || !same(b.password, PASS)) { await tries(true); return say(401, { need: 'password', wrong: true }); }
    var until = String(Date.now() + STAY * 1000);
    keep(until + '.' + sign(until), STAY);
    return say(200, {});
  }
  if (req.method !== 'GET') return say(405, {});
  if (!known(req)) return say(401, { need: 'password' });
  if (!store.ready) return say(200, { need: 'store' });

  try {
    var n = [1, 7, 30, 90].indexOf(+new URL(req.url, 'http://x').searchParams.get('days')) < 0 ? 7 : +new URL(req.url, 'http://x').searchParams.get('days');
    var days = []; for (var i = n - 1; i >= 0; i--) days.push(store.day(i));
    var got = await store.run(days.map(function (d) { return ['HGETALL', 'visits:' + d]; }).concat([['LRANGE', 'visits:last', 0, 99]]));
    var sum = {}, list = days.map(function (d, k) {
      var row = got[k] || [], day = {};
      for (var j = 0; j < row.length; j += 2) { day[row[j]] = +row[j + 1]; sum[row[j]] = (sum[row[j]] || 0) + +row[j + 1]; }
      return { day: d, people: day.people || 0, views: day.views || 0 };
    });
    function pick(kind) { return Object.keys(sum).filter(function (f) { return f.indexOf(kind + ':') === 0; }).map(function (f) { return [f.slice(kind.length + 1), sum[f]]; }).sort(function (a, b) { return b[1] - a[1]; }); }
    say(200, { days: list, people: sum.people || 0, fresh: sum.new || 0, views: sum.views || 0, cv: sum.cv || 0, from: pick('from'), town: pick('town'), via: pick('via'), page: pick('page'), on: pick('on'),
      last: got[n].map(function (x) { return JSON.parse(x); }).filter(function (v) { return new Date(v.t + 5.5 * 3600e3).toISOString().slice(0, 10) >= days[0]; }).slice(0, 40) });
  } catch (e) { console.error('admin:', e.message); say(502, { need: 'later' }); }
};
