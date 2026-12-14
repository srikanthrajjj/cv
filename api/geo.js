// Returns only the visitor's country code, read from Vercel's own request headers.
// No IP address or city is stored or returned.
module.exports = function handler(req, res) {
  var country = String(req.headers['x-vercel-ip-country'] || '').toUpperCase().slice(0, 2);
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.statusCode = 200;
  res.end(JSON.stringify({ country: /^[A-Z]{2}$/.test(country) ? country : '' }));
};
