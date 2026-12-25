'use strict';

const metrics = ['pageviews', 'visits', 'shares'];
const dimensions = {
  channels: ['x', 'copy', 'telegram', 'facebook', 'native'],
  sources: ['direct', 'facebook', 'other'],
  directions: ['shared', 'art', 'story'],
  rooms: ['other', 'art', 'legal', 'book', 'diary', 'press', 'music']
};
const sourceFields = ['kind', 'rowCount', 'atomicSnapshot', 'sourceSha256'];
const definitionFields = ['visits', 'shares', 'missingDays', 'directions', 'currentMeasurement'];
const count = value => Number.isSafeInteger(value) && value >= 0;
const day = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
const counts = () => Object.fromEntries(metrics.map(key => [key, 0]));
const fields = (value, keys) => Object.fromEntries(keys.filter(key => Object.hasOwn(value ?? {}, key)).map(key => [key, value[key]]));

function publicDay(row) {
  if (!day(row.day) || !metrics.every(key => count(row[key]))) throw new Error('invalid_history');
  const result = {day: row.day, ...fields(row, metrics)};
  for (const [dimension, allowed] of Object.entries(dimensions)) {
    const values = fields(row[dimension], allowed);
    if (dimension === 'channels' || dimension === 'sources') {
      if (!Object.values(values).every(count)) throw new Error('invalid_count');
    } else {
      for (const [name, valuesForGroup] of Object.entries(values)) {
        if (!metrics.every(key => count(valuesForGroup?.[key]))) throw new Error('invalid_count');
        values[name] = fields(valuesForGroup, metrics);
      }
    }
    result[dimension] = values;
  }
  return result;
}

function select(history, period = 'all', now = Date.now()) {
  if (!['7', '30', 'all'].includes(period)) throw new Error('invalid_period');
  if (!Array.isArray(history.daily) || !Array.isArray(history.missingDays) || !history.missingDays.every(day)) throw new Error('invalid_history');
  // Historical bucket days were stored in UTC.
  const cutoff = period === 'all' ? '0000-00-00' : new Date(now - (Number(period) - 1) * 86400000).toISOString().slice(0, 10);
  const daily = history.daily.map(publicDay).filter(row => row.day >= cutoff);
  const totals = counts();
  const channels = {}, sources = {}, directions = {}, rooms = {};
  for (const row of daily) {
    for (const key of metrics) totals[key] += row[key];
    for (const [dimension, target] of Object.entries({channels, sources})) {
      for (const [name, value] of Object.entries(row[dimension])) target[name] = (target[name] || 0) + value;
    }
    for (const [dimension, target] of Object.entries({directions, rooms})) {
      for (const [name, value] of Object.entries(row[dimension])) {
        target[name] ??= counts();
        for (const key of metrics) target[name][key] += value[key];
      }
    }
  }
  if (!Object.values(totals).every(count)) throw new Error('invalid_total');
  const hasRows = daily.length > 0;
  const source = fields(history.source, sourceFields);
  if (source.kind !== 'historical_daily_aggregates' || !count(source.rowCount) ||
      typeof source.atomicSnapshot !== 'boolean' || !/^[a-f0-9]{64}$/.test(source.sourceSha256)) throw new Error('invalid_history_source');
  const metadata = fields(history, ['status', 'currentMeasurement', 'since', 'lastRecordedDay', 'snapshotRetrievedAt', 'updatedAt']);
  if (metadata.status !== 'historical_snapshot' || metadata.currentMeasurement !== 'disabled' ||
      !day(metadata.since) || !day(metadata.lastRecordedDay) || metadata.updatedAt !== null ||
      typeof metadata.snapshotRetrievedAt !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(metadata.snapshotRetrievedAt)) throw new Error('invalid_history_metadata');
  const definitions = fields(history.definitions, definitionFields);
  if (!Object.values(definitions).every(value => typeof value === 'string')) throw new Error('invalid_history_metadata');
  return {
    ...metadata, source, definitions, period, cutoff, hasRows, daily,
    totals: hasRows ? totals : null, channels, sources, directions, rooms,
    missingDays: history.missingDays.filter(day => day >= cutoff),
    shareMetrics: {legacyActions: hasRows ? totals.shares : null, copiedLinks: hasRows ? (channels.copy || 0) : null, shareButtonClicks: null, confirmedPublications: null}
  };
}

module.exports = {select};
