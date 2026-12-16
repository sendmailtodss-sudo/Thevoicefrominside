// Transactions and authentication take place at the first-party seller site.
// Only its published configuration and individual public listings are requested.
const closed = Object.freeze({
  contract: 'original-sales-v2', enabled: false, status: 'not_open', mode: null,
  reservationDays: 10, currency: 'NOK', termsVersion: null, shippingMinor: null,
  seller: null, inventory: 'one_physical_original', reproductionRightsIncluded: false
});

function configuredOrigin(value) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.origin === value && url.protocol === 'https:' && !url.port &&
      url.hostname.includes('.') && !/^[0-9.:\[\]]+$/.test(url.hostname) ? url.origin : null;
  } catch { return null; }
}

async function publicJson(origin, path, fetcher) {
  const response = await fetcher(origin + '/api/originals/' + path, {
    headers: {Accept: 'application/json'}, redirect: 'error', signal: AbortSignal.timeout(5000)
  });
  if (!response.ok || !/^application\/json\b/i.test(response.headers.get('Content-Type') || '')) return null;
  const reader = response.body.getReader(), parts = [];
  let length = 0;
  try {
    for (;;) {
      const {value,done} = await reader.read();
      if (done) break;
      length += value.length;
      if (length > 32768) { await reader.cancel(); return null; }
      parts.push(value);
    }
  } finally { reader.releaseLock(); }
  return JSON.parse(Buffer.concat(parts).toString('utf8'));
}

const work = /^artworks\/(work_[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$/i;

async function action(method, path, env, fetcher, host) {
  if (method !== 'GET' || path !== 'config' && !work.test(path))
    return [404,{error:{code:'not_found'}}];
  const origin = configuredOrigin(env.ORIGINALS_SELLER_ORIGIN);
  const unavailable = path === 'config' ? [200,closed] : [503,{error:{code:'not_open'}}];
  if (!origin || new URL(origin).host === host) return unavailable;
  try {
    const config = await publicJson(origin, 'config', fetcher);
    if (config?.contract !== closed.contract || config.reservationDays !== 10 ||
        config.enabled !== true || config.status !== 'ready' || config.mode !== 'live' ||
        config.currency !== 'NOK' || config.inventory !== closed.inventory ||
        config.reproductionRightsIncluded !== false || !config.seller?.name) return unavailable;
    const {parseConfig} = await import('../public/original-sale-core.mjs');
    const checked = parseConfig(config);
    if (!checked) return unavailable;
    if (path === 'config') return [200,{...checked, contract:closed.contract, reservationDays:10, checkoutOrigin:origin}];
    const result = await publicJson(origin,path,fetcher);
    const a = result?.artwork;
    if (!a || a.id !== work.exec(path)[1] || typeof a.title !== 'string' ||
        typeof a.artistName !== 'string' || !Number.isSafeInteger(a.priceMinor) ||
        a.priceMinor < 100 || a.priceMinor > 100000000 || a.currency !== 'NOK' ||
        !['available','reserved','sold','not_listed'].includes(a.status) || a.quantity !== 1 ||
        a.reproductionRightsIncluded !== false || a.ownershipClaim !== 'artist_declared')
      return [404,{error:{code:'not_found'}}];
    const {id,title,artistName,priceMinor,status} = a;
    return [200,{artwork:{id,title,artistName,priceMinor,status,currency:'NOK',quantity:1,
      offersAllowed:a.offersAllowed===true,ownershipClaim:'artist_declared',reproductionRightsIncluded:false}}];
  } catch { return unavailable; }
}

module.exports = async function galleryOriginals(req,res) {
  res.setHeader('Cache-Control','private, no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  const [status,data] = await action(req.method,req.query?.galleryPath,process.env,fetch,req.headers.host);
  res.status(status).json(data);
};
module.exports.action = action;
