// Counts one opened page for /admin. assets/visit.js calls it.
// Kept: the day's numbers per country, town, page, source and kind of device, and the latest 100 visits for 90 days.
// Not kept, and not sent anywhere: internet addresses, names, or anything that tells two visitors apart.
var store = require('./_store');
var BOTS = /bot|crawl|spider|slurp|preview|headless|lighthouse|monitor|curl|wget|python|scrap|facebookexternalhit/i;
var KEEP = 400 * 86400;

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  function done(code) { res.statusCode = code; res.end(); }
  try {
    var h = req.headers, from = '', b;
    try { from = new URL(h.origin).host; } catch (e) {}
    if (req.method !== 'POST' || from !== h.host) return done(403); // only from the site itself
    if (!store.ready || process.env.VERCEL_ENV === 'preview' || BOTS.test(h['user-agent'] || 'bot')) return done(204);
    try { b = req.body; } catch (e) {}
    if (!b || typeof b !== 'object' || !/^\/(about|work\/[a-z0-9-]{1,40})?$/.test(b.page)) return done(400);

    var key = 'visits:' + store.day(), add = [];
    function one(field) { add.push(['HINCRBY', key, field, 1]); }
    if (b.cv) one('cv');
    else {
      var full = (await store.run([['HLEN', key]]))[0] > 800; // somebody is making things up: count, but don't fill the database
      one('views');
      if (!full) one('page:' + b.page);
      if (b.first) {
        var land = /^[A-Z]{2}$/.test(h['x-vercel-ip-country'] || '') ? h['x-vercel-ip-country'] : '??', town = '';
        try { town = decodeURIComponent(h['x-vercel-ip-city'] || '').replace(/[^\p{L}\p{M}\d .,'()-]/gu, '').slice(0, 60); } catch (e) {}
        var via = /^[a-z0-9.-]{1,60}$/.test(b.via) ? b.via : 'direct', on = /^(phone|tablet)$/.test(b.on) ? b.on : 'computer';
        one('people'); one('from:' + land); one('on:' + on);
        if (b.fresh) one('new');
        if (!full) { if (town) one('town:' + land + ':' + town); one('via:' + via); }
        add.push(['LPUSH', 'visits:last', JSON.stringify({ t: Date.now(), land: land, town: town, page: b.page, via: via, on: on, fresh: !!b.fresh })], ['LTRIM', 'visits:last', 0, 99], ['EXPIRE', 'visits:last', 90 * 86400]);
      }
    }
    add.push(['EXPIRE', key, KEEP]);
    await store.run(add);
  } catch (e) { console.error('visit not counted:', e.message); }
  if (!res.writableEnded) done(204);
};
