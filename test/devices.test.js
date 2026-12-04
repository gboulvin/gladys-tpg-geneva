import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices, createPoller, findStopCode } from '../src/devices/index.js';
import { DEPARTURE_SOON_TRIGGER, deviceExternalId } from '../src/devices/stop.js';
import { config, stubApi } from './helpers.js';

test('one device per configured stop, named after the API', async (t) => {
  stubApi(t);
  const gladys = createFakeGladys();
  const devices = await buildDiscoveredDevices(gladys, config);
  assert.equal(devices.length, 2);
  assert.equal(devices[0].name, 'tpg Stop CVIN (CVIN)');
  assert.equal(devices[0].external_id, deviceExternalId(gladys, 'CVIN'));
});

test('discovery falls back to the bare code when the API is down', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => {
    throw new Error('down');
  });
  const [device] = await buildDiscoveredDevices(createFakeGladys(), {
    ...config,
    stop_codes: ['ZZZZ'],
  });
  assert.equal(device.name, 'tpg ZZZZ');
});

test('Gladys accepts the discovery payload and every feature has its columns', async (t) => {
  stubApi(t);
  const gladys = createFakeGladys();
  const devices = await buildDiscoveredDevices(gladys, config);
  await gladys.publishDiscoveredDevices(devices);
  assert.equal(gladys.fake.discoveredDevices.length, 2);
  for (const device of devices) {
    assert.ok(Object.values(DEVICE_POLL_FREQUENCIES).includes(device.poll_frequency));
    assert.equal(device.should_poll, true);
    for (const f of device.features) {
      assert.ok(f.name && Number.isFinite(f.min) && Number.isFinite(f.max) && f.min <= f.max);
      assert.equal(typeof f.read_only, 'boolean');
      assert.equal(typeof f.has_feedback, 'boolean');
    }
  }
});

test('the poll publishes the minutes and the line, and fires departure_soon once', async (t) => {
  stubApi(t);
  const gladys = createFakeGladys();
  const pollDevice = createPoller();
  const device = { external_id: deviceExternalId(gladys, 'CVIN') };
  assert.equal(await pollDevice(gladys, device, config), true);
  const id = (key) => `${device.external_id}:${key}`;
  assert.equal(gladys.fake.lastState(id('next_minutes')), 3);
  assert.equal(gladys.fake.lastState(id('following_minutes')), 9);
  assert.equal(gladys.fake.lastState(id('next_line')), '12 → Palettes');
  assert.equal(gladys.fake.sceneEvents.length, 1);
  assert.equal(gladys.fake.sceneEvents[0].key, DEPARTURE_SOON_TRIGGER);
  assert.deepEqual(gladys.fake.sceneEvents[0].data, {
    device: device.external_id,
    stop: 'Stop CVIN',
    line: '12',
    destination: 'Palettes',
    minutes: 3,
  });
  // Same departure, next poll: no second event.
  await pollDevice(gladys, device, { ...config, poll_frequency: 0 });
  assert.equal(gladys.fake.sceneEvents.length, 1);
});

test('no event when the next departure is above the threshold', async (t) => {
  stubApi(t);
  const gladys = createFakeGladys();
  await createPoller()(gladys, { external_id: deviceExternalId(gladys, 'MAIL') }, config);
  assert.equal(gladys.fake.sceneEvents.length, 0);
});

test('the poller ignores a device that is not a configured stop', async (t) => {
  stubApi(t);
  const gladys = createFakeGladys();
  assert.equal(findStopCode(gladys, config, { external_id: 'other' }), undefined);
  assert.equal(await createPoller()(gladys, { external_id: 'other' }, config), false);
});

test('the poller reads a stop at the refresh interval of the config', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  stubApi(t);
  const gladys = createFakeGladys();
  const pollDevice = createPoller();
  const device = { external_id: deviceExternalId(gladys, 'MAIL') };
  const everyThree = { ...config, poll_frequency: 180 };
  assert.equal(await pollDevice(gladys, device, everyThree), true);
  t.mock.timers.tick(DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
  assert.equal(await pollDevice(gladys, device, everyThree), false);
  t.mock.timers.tick(DEVICE_POLL_FREQUENCIES.EVERY_MINUTES * 2 - 50);
  assert.equal(await pollDevice(gladys, device, everyThree), true);
});

test('a failed read is retried at the next poll', async (t) => {
  stubApi(t);
  const gladys = createFakeGladys();
  const pollDevice = createPoller();
  const device = { external_id: deviceExternalId(gladys, 'MAIL') };
  globalThis.fetch.mock.mockImplementationOnce(async () => ({ ok: false, status: 500 }));
  await assert.rejects(pollDevice(gladys, device, config), /500/);
  assert.equal(await pollDevice(gladys, device, config), true);
});
