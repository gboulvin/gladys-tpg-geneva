import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { deviceExternalId } from '../src/devices/stop.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { config, stubApi } from './helpers.js';

const gladys = createFakeGladys();
const device = deviceExternalId(gladys, 'CVIN');

test('get_next_departure returns the next departure of the stop', async (t) => {
  stubApi(t);
  assert.deepEqual(await SCENE_ACTIONS.get_next_departure(gladys, { fields: { device }, config }), {
    found: true,
    minutes: 3,
    line: '12',
    destination: 'Palettes',
  });
});

test('get_next_departure filters on a line', async (t) => {
  stubApi(t);
  const out = await SCENE_ACTIONS.get_next_departure(gladys, {
    fields: { device, line: '14' },
    config,
  });
  assert.equal(out.minutes, 9);
});

test('get_next_departure reports "not found" instead of failing', async (t) => {
  stubApi(t);
  const out = await SCENE_ACTIONS.get_next_departure(gladys, {
    fields: { device, line: '99' },
    config,
  });
  assert.deepEqual(out, { found: false, minutes: -1, line: '', destination: '' });
});

test('get_next_departure rejects a device that is not a configured stop', async (t) => {
  stubApi(t);
  await assert.rejects(
    SCENE_ACTIONS.get_next_departure(gladys, { fields: { device: 'nope' }, config }),
    /not configured/,
  );
});
