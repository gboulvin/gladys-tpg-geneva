import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fetchDepartures, parseDepartures, parseWaitingTime } from '../src/tpg.js';

const BODY = {
  stop: { stopCode: 'CVIN', stopName: 'Cornavin' },
  departures: [
    { departureCode: 2, waitingTime: '7', line: { lineCode: '14', destinationName: 'Bernex' } },
    {
      departureCode: 1,
      waitingTime: '&lt;1',
      line: { lineCode: '12', destinationName: 'Palettes' },
    },
    { departureCode: 3, waitingTime: 'no_more', line: { lineCode: '1', destinationName: 'X' } },
  ],
};

test('parseWaitingTime understands minutes, "<1" and end of service', () => {
  assert.equal(parseWaitingTime('5'), 5);
  assert.equal(parseWaitingTime('&lt;1'), 0);
  assert.equal(parseWaitingTime('<1'), 0);
  assert.equal(parseWaitingTime('no_more'), null);
});

test('parseDepartures sorts by waiting time and drops finished services', () => {
  const data = parseDepartures(BODY, 'CVIN');
  assert.equal(data.stopName, 'Cornavin');
  assert.deepEqual(
    data.departures.map((d) => [d.line, d.minutes]),
    [
      ['12', 0],
      ['14', 7],
    ],
  );
});

test('parseDepartures survives an empty body', () => {
  assert.deepEqual(parseDepartures({}, 'CVIN'), {
    stopCode: 'CVIN',
    stopName: 'CVIN',
    departures: [],
  });
});

test('fetchDepartures calls the API with the key and the stop, and parses the answer', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => ({ ok: true, json: async () => BODY }));
  const data = await fetchDepartures({ apiKey: 'k e y', stopCode: 'CVIN' });
  const url = globalThis.fetch.mock.calls[0].arguments[0];
  assert.match(url, /GetNextDepartures\.json\?key=k%20e%20y&stopCode=CVIN$/);
  assert.equal(data.departures.length, 2);
});

test('fetchDepartures errors never leak the API key', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => ({ ok: false, status: 403 }));
  await assert.rejects(fetchDepartures({ apiKey: 'SECRET', stopCode: 'CVIN' }), (err) => {
    assert.match(err.message, /403/);
    assert.ok(!err.message.includes('SECRET'));
    return true;
  });
  await assert.rejects(fetchDepartures({ apiKey: '', stopCode: 'CVIN' }), /not configured/);
});
