import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { NEXT_DEPARTURES_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { config, stubApi } from './helpers.js';

const gladys = createFakeGladys();
const widget = WIDGETS[NEXT_DEPARTURES_WIDGET];
const get = (cfg = config) => widget.get(gladys, { settings: {}, language: 'en', config: cfg });

test('the content is valid and shows one row per stop', async (t) => {
  stubApi(t);
  const content = await get();
  assert.deepEqual(validateWidgetContent(content), []);
  const status = content.components.find((c) => c.type === 'status');
  assert.equal(status.items.length, 2);
  assert.equal(status.items[0].value.en, '12 → Palettes · 3 min');
});

test('a stop without departure and a failing stop still render', async (t) => {
  stubApi(t, { MAIL: [] });
  globalThis.fetch.mock.mockImplementationOnce(async () => ({ ok: false, status: 500 }));
  const content = await get();
  assert.deepEqual(validateWidgetContent(content), []);
  const rows = content.components[0].items;
  assert.equal(rows[0].value.en, 'Unavailable');
  assert.equal(rows[1].value.en, 'No departure announced.');
});

test('an unconfigured integration shows a hint', async () => {
  const content = await get({ ...config, api_key: '' });
  assert.deepEqual(validateWidgetContent(content), []);
  assert.equal(content.components[0].type, 'text');
});

test('the refresh button is handled and answers a toast', async (t) => {
  stubApi(t);
  const { action } = (await get()).components.find((c) => c.type === 'button');
  const toast = await widget.action(gladys, { actionKey: action.key, params: {}, config });
  assert.match(toast.en, /refreshed/);
  assert.equal(globalThis.fetch.mock.calls.length, 4, 'two reads for the content, two forced');
  await assert.rejects(widget.action(gladys, { actionKey: 'x', params: {}, config }), /Unknown/);
});

test('refreshWidgets nudges the widget', () => {
  const fresh = createFakeGladys();
  refreshWidgets(fresh);
  assert.deepEqual(fresh.fake.widgetRefreshes, [NEXT_DEPARTURES_WIDGET]);
});
