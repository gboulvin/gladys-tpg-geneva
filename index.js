// -----------------------------------------------------------------------------
// Entry point of the tpg Geneva integration: SDK wiring only. The logic lives
// in src/. Handlers are registered BEFORE connect().
// -----------------------------------------------------------------------------

import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { normalizeConfig } from './src/config.js';
import { buildDiscoveredDevices, createPoller } from './src/devices/index.js';
import { clearCache, getDepartures } from './src/service.js';
import { MESSAGES } from './src/i18n.js';
import { SCENE_ACTIONS } from './src/scenes.js';
import { WIDGETS, refreshWidgets } from './src/widgets.js';

const gladys = new GladysIntegration();
let config = normalizeConfig();

// Discovery: one device per configured stop.
gladys.onScanRequest(async () => {
  logger.info('onScanRequest -> publishing discovered devices');
  await gladys.publishDiscoveredDevices(await buildDiscoveredDevices(gladys, config));
});

// Polling: Gladys polls once a minute, the poller applies the user's interval.
const pollDevice = createPoller();
gladys.onPoll(async (device) => {
  if (!(await pollDevice(gladys, device, config))) {
    logger.debug(`onPoll skipped for ${device.external_id}`);
  }
});

// Configuration button: check the key and the first stop.
gladys.onAction('test_connection', async () => {
  if (!config.api_key || config.stop_codes.length === 0) {
    return MESSAGES.notConfigured;
  }
  const { stopName, departures } = await getDepartures(config, config.stop_codes[0], {
    force: true,
  });
  return {
    en: `tpg API OK: ${stopName}, ${departures.length} departure(s).`,
    fr: `API tpg OK : ${stopName}, ${departures.length} départ(s).`,
    de: `tpg-API OK: ${stopName}, ${departures.length} Abfahrt(en).`,
    es: `API de tpg OK: ${stopName}, ${departures.length} salida(s).`,
  };
});

for (const [actionKey, handler] of Object.entries(SCENE_ACTIONS)) {
  gladys.onSceneAction(actionKey, (fields) => handler(gladys, { fields, config }));
}

for (const [widgetKey, widget] of Object.entries(WIDGETS)) {
  gladys.onWidgetGet(widgetKey, (request) => widget.get(gladys, { ...request, config }));
  if (typeof widget.action === 'function') {
    gladys.onWidgetAction(widgetKey, (actionKey, params, { settings }) =>
      widget.action(gladys, { actionKey, params, settings, config }),
    );
  }
}

gladys.onConfigUpdated(async (newConfig) => {
  logger.info('onConfigUpdated -> new configuration received');
  config = normalizeConfig(newConfig);
  clearCache();
  await gladys.publishDiscoveredDevices(await buildDiscoveredDevices(gladys, config));
  refreshWidgets(gladys);
});

gladys.on('connected', async () => {
  try {
    config = normalizeConfig(await gladys.getConfig());
    await gladys.publishDiscoveredDevices(await buildDiscoveredDevices(gladys, config));
    refreshWidgets(gladys);
    await gladys.setConnectionStatus(true);
  } catch (err) {
    logger.error('Post-connection initialization failed', err);
    await gladys
      .setConnectionStatus(false, {
        en: 'Initialization failed, check the integration logs.',
        fr: "L'initialisation a échoué, consultez les logs de l'intégration.",
        de: 'Initialisierung fehlgeschlagen, prüfen Sie die Logs der Integration.',
        es: 'La inicialización falló, revise los registros de la integración.',
      })
      .catch(() => {});
  }
});

gladys.handleShutdown((signal) => {
  logger.info(`Received ${signal} -> graceful shutdown`);
});

logger.info('Starting the tpg Geneva integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});
