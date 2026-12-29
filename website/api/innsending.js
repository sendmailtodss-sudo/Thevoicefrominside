// Text submissions from former inmates. The text is sent as one e-mail to the project through Resend.
// Nothing is stored here and nothing from a submission is ever logged.
const {createHash, randomBytes} = require('node:crypto');

const TO = 'kontakt@thevoicefrominside.dev';
const FROM = 'Innsending <innsending@thevoicefrominside.dev>';
const ORIGINS = ['https://thevoicefrominside.dev', 'https://thevoicefrominside.vercel.app'];
const LIMITS = {nummer: 20, fengsel: 80, tittel: 120, tekst: 40000, svar: 200};
const MAX_BYTES = 200_000;
const WINDOW = 10 * 60 * 1000;

async function resend(message, key, idempotencyKey) {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(8000),
    headers: {Authorization: 'Bearer ' + key, 'Content-Type': 'application/json', 'Idempotency-Key': idempotencyKey},
    body: JSON.stringify(message)
  });
  const data = response.ok ? await response.json() : null;
  if (!data?.id) throw Error('not_sent');
}

function create({send = resend, env = process.env, now = Date.now, origins = ORIGINS} = {}) {
  // In memory only, so per server instance. Addresses are salted and hashed, and forgotten after ten minutes.
  const salt = randomBytes(16), hits = new Map();
  function limited(address) {
    const time = now();
    for (const [key, list] of hits) if (time - list[list.length - 1] >= WINDOW) hits.delete(key);
    const keys = [[createHash('sha256').update(salt).update(address).digest('hex'), 5], ['all', 20]];
    const lists = keys.map(([key]) => (hits.get(key) || []).filter(t => time - t < WINDOW));
    if (keys.some(([, max], i) => lists[i].length >= max)) return true;
    keys.forEach(([key], i) => hits.set(key, [...lists[i], time]));
    return false;
  }

  return async function innsending(req, res) {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex');
    const fail = (status, error) => res.status(status).json({error});
    const key = env.RESEND_API_KEY;
    // The page asks first, and only shows the form when mail can actually be sent.
    if (req.method === 'GET') return res.status(200).json({open: Boolean(key)});
    if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); return fail(405, 'method'); }
    if (!origins.includes(req.headers.origin) || !/^application\/json\b/i.test(req.headers['content-type'] || '')) return fail(403, 'origin');
    if (Number(req.headers['content-length']) > MAX_BYTES) return fail(413, 'too_large');
    let body;
    try { body = req.body; } catch { return fail(400, 'invalid'); }
    if (!body || typeof body !== 'object' || Array.isArray(body)) return fail(400, 'invalid');
    if (body.nettside) return fail(400, 'invalid'); // honeypot
    const post = {};
    for (const [name, max] of Object.entries(LIMITS)) {
      const value = body[name] ?? '';
      if (typeof value !== 'string') return fail(400, 'invalid');
      if (value.length > max) return fail(413, 'too_large'); // never cut someone's text
      post[name] = name === 'tekst' ? value.trim() : value.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim();
    }
    if (!post.tittel || !post.tekst || body.samtykke !== true) return fail(400, 'missing');
    if (typeof body.id !== 'string' || !/^[0-9a-f-]{36}$/i.test(body.id)) return fail(400, 'invalid');
    if (!key) return fail(503, 'closed');
    const address = String(req.headers['x-vercel-forwarded-for'] || req.headers['x-forwarded-for'] || 'local').split(',')[0].trim();
    if (limited(address)) return fail(429, 'limit');

    // A retry of the same submission gets the same receipt, and Resend sends it only once.
    const receipt = createHash('sha256').update(body.id).digest('hex').slice(0, 10).toUpperCase();
    const message = {
      from: FROM, to: [TO],
      subject: `Innsending ${receipt}: ${post.tittel}`,
      text: [
        `Kvitteringsnummer: ${receipt}`,
        `Innsattnummer: ${post.nummer || '(ikke oppgitt – anonym)'}`,
        `Fengsel: ${post.fengsel || '(ikke oppgitt)'}`,
        `Svaradresse: ${post.svar || '(ikke oppgitt)'}`,
        'Samtykke: Ja. Eget verk. Kan leses og publiseres på nettsiden, bare med innsattnummer eller anonymt. Kan trekkes tilbake.',
        `Språk på siden: ${['nb', 'en', 'zh-Hans'].includes(body.sprak) ? body.sprak : 'nb'}`,
        '', `Tittel: ${post.tittel}`, '', post.tekst
      ].join('\n')
    };
    if (/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(post.svar)) message.reply_to = post.svar;
    try { await send(message, key, 'innsending-' + body.id); }
    catch { return fail(502, 'not_sent'); }
    return res.status(201).json({kvittering: receipt});
  };
}

module.exports = create();
module.exports.create = create;
