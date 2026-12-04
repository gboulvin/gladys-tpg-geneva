// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the manifest
// `config_schema`. Defaults MUST stay consistent with the manifest defaults.
// -----------------------------------------------------------------------------

export const DEFAULT_CONFIG = {
  // Minutes before departure at which the `departure_soon` scene trigger fires.
  alert_minutes: 5,
  // Seconds between two reads of a stop. Gladys polls at most once a minute:
  // slower intervals are applied by skipping polls (see createPoller).
  poll_frequency: 60,
};

// tpg stop codes are short upper-case codes (CVIN, MAIL, PLPA...).
const STOP_CODE = /^[A-Z0-9]{2,10}$/;

/**
 * Parse the free-text list of stops ("CVIN, MAIL;PLPA") into unique, upper-case
 * codes. Invalid entries are dropped: they would only produce failing requests.
 * @param {unknown} raw
 * @returns {string[]}
 */
export function parseStopCodes(raw) {
  const codes = String(raw ?? '')
    .split(/[\s,;]+/)
    .map((code) => code.trim().toUpperCase())
    .filter((code) => STOP_CODE.test(code));
  return [...new Set(codes)];
}

/**
 * Merge the user config with the defaults.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const number = (value, fallback) => {
    const parsed = Number(value ?? fallback);
    return Number.isFinite(parsed) ? parsed : fallback;
  };
  return {
    api_key: String(raw.api_key ?? '').trim(),
    stop_codes: parseStopCodes(raw.stop_codes),
    alert_minutes: number(raw.alert_minutes, DEFAULT_CONFIG.alert_minutes),
    poll_frequency: number(raw.poll_frequency, DEFAULT_CONFIG.poll_frequency),
  };
}
