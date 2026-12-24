// The place where the visits are kept: a small Redis database, connected to the project in Vercel, which also sets these two names.
// Vercel makes no address for a file whose name starts with "_".
var url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '';
var token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';

exports.ready = !!(url && token);

// Several commands in one go. Gives back their results in the same order.
exports.run = async function (commands) {
  var r = await fetch(url.replace(/\/$/, '') + '/pipeline', { method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, body: JSON.stringify(commands), signal: AbortSignal.timeout(6000) });
  if (!r.ok) throw new Error('The database answered ' + r.status);
  return (await r.json()).map(function (x) { if (x.error) throw new Error(x.error); return x.result; });
};

// The day in Bangalore, as 2026-12-24. back = how many days ago.
exports.day = function (back) { return new Date(Date.now() + 5.5 * 3600e3 - (back || 0) * 864e5).toISOString().slice(0, 10); };
