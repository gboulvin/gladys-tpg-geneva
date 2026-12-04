import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, parseStopCodes, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults and no stop when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), { api_key: '', stop_codes: [], ...DEFAULT_CONFIG });
});

test('parseStopCodes splits, upper-cases, de-duplicates and drops invalid codes', () => {
  assert.deepEqual(parseStopCodes('cvin, MAIL;plpa  cvin !!'), ['CVIN', 'MAIL', 'PLPA']);
  assert.deepEqual(parseStopCodes(undefined), []);
});

test('normalizeConfig coerces numbers coming from a form and trims the key', () => {
  const config = normalizeConfig({ api_key: ' abc ', alert_minutes: '3', poll_frequency: '120' });
  assert.equal(config.api_key, 'abc');
  assert.equal(config.alert_minutes, 3);
  assert.equal(config.poll_frequency, 120);
});

test('normalizeConfig falls back to the default for a non-numeric value', () => {
  assert.equal(normalizeConfig({ poll_frequency: 'soon' }).poll_frequency, 60);
});
