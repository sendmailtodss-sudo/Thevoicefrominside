// Explicitly closed: Sites authentication is unavailable in the migration preview.
module.exports = function authUnavailable(_request, response) {
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('X-Robots-Tag', 'noindex, nofollow');
  response.setHeader('Content-Type', 'text/html; charset=utf-8');
  response.status(503).send('<!doctype html><html lang="no"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Innlogging utilgjengelig / Sign-in unavailable</title><main><h1>Innlogging er ikke tilgjengelig</h1><p>Innlogging og tjenester som krever konto er stengt i denne forhåndsvisningen.</p><h2 lang="en">Sign-in is unavailable</h2><p lang="en">Sign-in and account services are closed in this preview.</p><a href="/">Til forsiden / Home</a></main></html>');
};
