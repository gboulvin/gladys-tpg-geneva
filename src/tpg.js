// -----------------------------------------------------------------------------
// Client of the tpg (Transports publics genevois) open-data API.
// Only the "next departures" endpoint is used. The API key goes in the query
// string, so it must never reach a log line or an error message.
// -----------------------------------------------------------------------------

export const TPG_BASE_URL = 'https://prod.ivtr-od.tpg.ch/v1';
const REQUEST_TIMEOUT_MS = 10_000;

/**
 * Convert the `waitingTime` of the API into minutes: "5" -> 5, "&lt;1" or
 * "<1" -> 0, "no_more" (end of service) and anything else -> null.
 * @param {unknown} waitingTime
 * @returns {number | null}
 */
export function parseWaitingTime(waitingTime) {
  const text = String(waitingTime ?? '').trim();
  if (/^(&lt;|<)\s*1$/.test(text)) {
    return 0;
  }
  return /^\d+$/.test(text) ? Number(text) : null;
}

/**
 * Normalize the answer of GetNextDepartures.
 * @returns {{ stopCode: string, stopName: string, departures: Array<{ id: string, line: string, destination: string, minutes: number, reliability: string }> }}
 */
export function parseDepartures(body, stopCode) {
  const departures = (Array.isArray(body?.departures) ? body.departures : [])
    .map((departure) => ({
      id: String(departure.departureCode ?? ''),
      line: String(departure.line?.lineCode ?? '?'),
      destination: String(departure.line?.destinationName ?? ''),
      minutes: parseWaitingTime(departure.waitingTime),
      reliability: String(departure.reliability ?? ''),
    }))
    .filter((departure) => departure.minutes !== null)
    .sort((a, b) => a.minutes - b.minutes);
  return { stopCode, stopName: String(body?.stop?.stopName ?? stopCode), departures };
}

/**
 * Fetch the next departures of a stop.
 * @param {{ apiKey: string, stopCode: string }} params
 */
export async function fetchDepartures({ apiKey, stopCode }) {
  if (!apiKey) {
    throw new Error('The tpg API key is not configured.');
  }
  const url = `${TPG_BASE_URL}/GetNextDepartures.json?key=${encodeURIComponent(apiKey)}&stopCode=${encodeURIComponent(stopCode)}`;
  let response;
  try {
    response = await fetch(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
  } catch (err) {
    // No `cause` on purpose: the original error may carry the URL, hence the key.
    // eslint-disable-next-line preserve-caught-error
    throw new Error(`tpg API unreachable (${err.name})`);
  }
  if (!response.ok) {
    throw new Error(`tpg API answered HTTP ${response.status} for stop ${stopCode}`);
  }
  return parseDepartures(await response.json(), stopCode);
}
