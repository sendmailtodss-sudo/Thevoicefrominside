// Only links approved by the project owner belong in the deployment settings.
// No card details, amounts, payout instructions or return URLs come from the browser.
function stripe(value, mode) {
  if (typeof value !== 'string' || !/^https:\/\/buy\.stripe\.com\/(test_)?[a-zA-Z0-9]{8,100}$/.test(value)) return null;
  return value.includes('/test_') === (mode === 'test') ? value : null;
}

function links(env) {
  const mode = env.TVFI_PAYMENT_MODE;
  if (!['test', 'live'].includes(mode)) return {};
  if (mode === 'live' && env.VERCEL_ENV !== 'production') return {};
  const output = {};
  for (const purpose of ['project', 'gallery']) {
    const link = stripe(env['TVFI_SUPPORT_' + purpose.toUpperCase()], mode);
    if (link) output[purpose] = { url: link, mode };
  }
  // Shop sales require their own approved public collection and artist agreements.
  const domain = env.SHOPIFY_STORE_DOMAIN;
  const collection = env.TVFI_SHOP_COLLECTION;
  if (mode === 'live' && env.TVFI_SHOP_OPEN === 'yes' &&
      /^[a-z0-9][a-z0-9-]*\.myshopify\.com$/.test(domain || '') &&
      /^[a-z0-9][a-z0-9-]{0,100}$/.test(collection || '')) {
    output.shop = {url: 'https://' + domain + '/collections/' + collection, mode};
  }
  return output;
}

module.exports = function paymentLinks(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({error:'method_not_allowed'});
  }
  return res.status(200).json(links(process.env));
};
module.exports.links = links;
