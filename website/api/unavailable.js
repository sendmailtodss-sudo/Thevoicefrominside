// Migration preview: do not accept platform identity headers or process writes.
module.exports = function unavailable(_request, response) {
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('X-Robots-Tag', 'noindex');
  response.status(503).json({ error: 'service_unavailable', message: 'This service is unavailable in the migration preview.' });
};
