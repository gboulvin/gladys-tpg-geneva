// Shared fixtures: a stubbed tpg API, no network.
import { clearCache } from '../src/service.js';
import { resetAnnounced } from '../src/devices/stop.js';

export const config = {
  api_key: 'test-key',
  stop_codes: ['CVIN', 'MAIL'],
  alert_minutes: 5,
  poll_frequency: 60,
};

const body = (stopName, departures) => ({
  stop: { stopName },
  departures: departures.map(([line, destination, waitingTime], i) => ({
    departureCode: `${line}-${waitingTime}-${i}`,
    waitingTime,
    line: { lineCode: line, destinationName: destination },
  })),
});

/** Stub fetch; `answers` maps a stop code to [[line, destination, waiting], ...]. */
export function stubApi(t, answers = {}) {
  clearCache();
  resetAnnounced();
  const data = {
    CVIN: [
      ['12', 'Palettes', '3'],
      ['14', 'Bernex', '9'],
    ],
    MAIL: [['15', 'Nations', '12']],
    ...answers,
  };
  t.mock.method(globalThis, 'fetch', async (url) => {
    const code = new URL(url).searchParams.get('stopCode');
    return { ok: true, json: async () => body(`Stop ${code}`, data[code] ?? []) };
  });
  return data;
}
