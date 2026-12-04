// -----------------------------------------------------------------------------
// Departures service: one cached read per stop, shared by the poller, the
// scene action and the widget, so three surfaces never triple the API calls.
// -----------------------------------------------------------------------------

import { fetchDepartures } from './tpg.js';

const CACHE_TTL_MS = 30_000;
const cache = new Map();

/**
 * Departures of a stop, from the cache unless older than 30 s or `force`d.
 */
export async function getDepartures(config, stopCode, { force = false } = {}) {
  const cached = cache.get(stopCode);
  if (!force && cached && Date.now() - cached.at < CACHE_TTL_MS) {
    return cached.data;
  }
  const data = await fetchDepartures({ apiKey: config.api_key, stopCode });
  cache.set(stopCode, { at: Date.now(), data });
  return data;
}

export function clearCache() {
  cache.clear();
}

/** "12 → Palettes" */
export function describeDeparture(departure) {
  return departure.destination ? `${departure.line} → ${departure.destination}` : departure.line;
}
