// Read-only, dated historical aggregate snapshot. No event collection or DB writes.
const history = require('../lib/stats-history.json');
const {select} = require('../lib/stats-history-core.cjs');
module.exports = function stats(request, response) {
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('X-Robots-Tag', 'noindex');
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET');
    return response.status(405).json({error:'method_not_allowed'});
  }
  const period = new URL(request.url || '/api/stats', 'https://thevoicefrominside.dev').searchParams.get('days') || 'all';
  if(!['7','30','all'].includes(period))return response.status(400).json({error:'invalid_period'});
  try { return response.status(200).json(select(history,period)); }
  catch { return response.status(503).json({status:'unavailable',totals:null,error:'historical_data_invalid'}); }
};
